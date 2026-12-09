"""Scorer for the video-only tab study. Reads the answer keys from R2 into memory (never to disk).

Attempt format (JSON): {"song": "capo", "rung": "L0", "method": "...", "window": [t0, t1] (optional),
  "notes": [{"onset": s, "string": 1..6 (1 = high E) or null, "fret": int or null (counted from the capo),
             "tech": optional list of str ("h","p","slide","harmonic","tap"), "doubt": optional bool}],
  "events": optional [{"time": s, "kind": "thump"|"string-slap"|"body-slap"|"fretboard-tap"|"snap"}]}

Usage: python3 score.py attempt.json [more.json ...]  -> prints one JSON line per attempt
"""
import json, os, sys, math, io, collections
import numpy as np
from scipy.optimize import linear_sum_assignment

TOL = 0.05
_KEYS = {}
KEY_PREFIX = "handoff/video-tab/2026-12-08/"
HELD = {}  # held-out keys path prefix may be added later


def load_key(song):
    if song in _KEYS:
        return _KEYS[song]
    local = os.environ.get("VO_KEYS_DIR")
    if local:  # used only by independent checkers that fetched keys themselves
        d = json.load(open(os.path.join(local, f"{song}.truth.json")))
    else:
        sys.path.insert(0, os.path.expanduser("~/.claude/bin"))
        from getkey import getkey
        import boto3
        s3 = boto3.client("s3", endpoint_url=getkey("R2_ENDPOINT"), aws_access_key_id=getkey("R2_ACCESS_KEY_ID"),
                          aws_secret_access_key=getkey("R2_SECRET_ACCESS_KEY"), region_name="auto")
        prefix = os.environ.get("VO_KEY_PREFIX", KEY_PREFIX)
        obj = s3.get_object(Bucket=getkey("R2_BUCKET"), Key=f"{prefix}{song}/{song}.truth.json")
        d = json.loads(obj["Body"].read())
    taps = d.get("taps") or []
    if isinstance(taps, str):
        import ast
        taps = ast.literal_eval(taps)
    d["taps"] = taps
    _KEYS[song] = d
    return d


def key_tech(n):
    t = set()
    if n.get("legato") in ("h", "p", "slide"):
        t.add(n["legato"])
    if n.get("harmonic"):
        t.add("harmonic")
    return t


EPS = 1e-9


def match(att, key, use_pos=True, ds=0, df=0):
    """One-to-one pairs with |dt| <= TOL, chosen greedily by preference: pairs that agree on string and fret first,
    then on string only, then on fret only, then neither; within a tier, smaller |dt| first (fixed after the
    independent check of 2026-12-09: the earlier Hungarian version maximised the number of pairs first)."""
    if not att or not key:
        return []
    ta = np.array([a["onset"] for a in att]); tk = np.array([k["onset"] for k in key])
    order_k = np.argsort(tk, kind="stable"); tks = tk[order_k]
    cand = []
    for i, t in enumerate(ta):
        lo = np.searchsorted(tks, t - TOL - EPS); hi = np.searchsorted(tks, t + TOL + EPS, side="right")
        for jj in range(lo, hi):
            j = int(order_k[jj]); dt = abs(t - tk[j])
            if dt > TOL + EPS:
                continue
            tier = 0
            if use_pos:
                sa = att[i].get("string"); fa = att[i].get("fret")
                sa = None if sa is None else sa + ds
                fa = None if fa is None else fa + df
                same_s = sa is not None and sa == key[j]["string"]
                same_f = fa is not None and fa == key[j]["fret"]
                tier = 0 if (same_s and same_f) else 1 if same_s else 2 if same_f else 3
            cand.append((tier, dt, i, j))
    cand.sort()
    ua, uk, pairs = set(), set(), []
    for tier, dt, i, j in cand:
        if i in ua or j in uk:
            continue
        ua.add(i); uk.add(j); pairs.append((i, j))
    return pairs


def match_times(ta, tk, tol=TOL):
    """one-to-one, nearest first (global), inclusive tolerance; returns the number of matches"""
    cand = sorted((abs(a - b), i, j) for i, a in enumerate(ta) for j, b in enumerate(tk) if abs(a - b) <= tol + EPS)
    ua, uk, n = set(), set(), 0
    for d, i, j in cand:
        if i in ua or j in uk:
            continue
        ua.add(i); uk.add(j); n += 1
    return n


def string_acc_pitch_first(att, key, tuning, capo):
    """tie-free: each attempt note with an implied pitch is paired one-to-one (nearest first, 50 ms) with a key note of
    the SAME pitch; returns (fraction of those pairs on the same string, number of pairs)."""
    cand = []
    for i, a in enumerate(att):
        sa, fa = a.get("string"), a.get("fret")
        if sa is None or fa is None or not 1 <= sa <= 6:
            continue
        p = tuning[6 - sa] + capo + fa
        for j, k in enumerate(key):
            if k["pitch"] == p and abs(k["onset"] - a["onset"]) <= TOL + EPS:
                cand.append((abs(k["onset"] - a["onset"]), i, j))
    cand.sort(); ua, uk, same, n = set(), set(), 0, 0
    for d, i, j in cand:
        if i in ua or j in uk:
            continue
        ua.add(i); uk.add(j); n += 1; same += att[i]["string"] == key[j]["string"]
    return (same / n if n else None), n


def f1(tp, n_att, n_key):
    p = tp / n_att if n_att else None
    r = tp / n_key if n_key else 0.0
    return (2 * p * r / (p + r) if (p is not None and p + r) else 0.0), p, r


def tab_scores(att, key, ds=0, df=0):
    pairs = match(att, key, True, ds, df)
    exact = sum(1 for i, j in pairs if att[i].get("string") is not None and att[i]["string"] + ds == key[j]["string"]
                and att[i].get("fret") is not None and att[i]["fret"] + df == key[j]["fret"])
    F, P, R = f1(exact, len(att), len(key))
    return pairs, exact, F


def score(attempt, key_override=None):
    song = attempt["song"]
    K = key_override or load_key(song)
    tuning = K["tuning_midi"]; capo = K["capo"]
    w = attempt.get("window") or [-1e9, 1e9]
    key = [n for n in K["notes"] if w[0] <= n["onset"] < w[1]]
    att = [a for a in attempt["notes"] if w[0] <= a["onset"] < w[1]]
    out = {"song": song, "rung": attempt.get("rung"), "method": attempt.get("method"), "window": w,
           "n_key": len(key), "n_att": len(att)}
    # timing alone
    tp_pairs = match(att, key, use_pos=False)
    F, P, R = f1(len(tp_pairs), len(att), len(key))
    out["timing"] = {"f1": F, "p": P, "r": R, "matched": len(tp_pairs)}
    # event-level timing: notes within 35 ms are one event (both sides), greedy 1:1 match within 50 ms
    def evts(ts):
        ts = sorted(ts); ev = []
        for t in ts:
            if ev and t - ev[-1][0] <= 0.035 + EPS:
                continue
            ev.append([t])
        return [e[0] for e in ev]
    ek = evts([k["onset"] for k in key]); ea = evts([a["onset"] for a in att])
    hit = match_times(ea, ek)
    Fe, Pe, Re = f1(hit, len(ea), len(ek))
    out["timing_events"] = {"f1": Fe, "p": Pe, "r": Re, "n_key_events": len(ek), "n_att_events": len(ea)}
    # exact tab
    pairs, exact, Ft = tab_scores(att, key)
    out["tab_exact"] = {"f1": Ft, "tp": exact}
    has_pos = [(i, j) for i, j in pairs if att[i].get("string") is not None and att[i].get("fret") is not None]
    n = len(has_pos)
    if n:
        se = [att[i]["string"] - key[j]["string"] for i, j in has_pos]
        fe = [att[i]["fret"] - key[j]["fret"] for i, j in has_pos]
        out["on_matched"] = {
            "n": n,
            "string_acc": float(np.mean([e == 0 for e in se])),
            "fret_acc": float(np.mean([e == 0 for e in fe])),
            "both_acc": float(np.mean([a == 0 and b == 0 for a, b in zip(se, fe)])),
            "fret_within2": float(np.mean([abs(e) <= 2 for e in fe])),
            "string_within1": float(np.mean([abs(e) <= 1 for e in se])),
            "string_err_hist": dict(sorted(collections.Counter(se).items())),
            "fret_err_hist": dict(sorted(collections.Counter(fe).items())),
        }
        fretted = [(i, j) for i, j in has_pos if key[j]["fret"] > 0]
        if fretted:
            out["on_matched"]["hand_pos_acc_fretted"] = float(np.mean([abs(att[i]["fret"] - key[j]["fret"]) <= 2 for i, j in fretted]))
            out["on_matched"]["n_fretted"] = len(fretted)
        # implied pitch
        ip = [tuning[6 - att[i]["string"]] + capo + att[i]["fret"] if 1 <= att[i]["string"] <= 6 else None for i, j in has_pos]
        out["on_matched"]["pitch_acc"] = float(np.mean([p == key[j]["pitch"] for p, (i, j) in zip(ip, has_pos)]))
        same_pitch = [(i, j) for p, (i, j) in zip(ip, has_pos) if p == key[j]["pitch"]]
        if same_pitch:
            out["on_matched"]["string_acc_given_right_pitch"] = float(np.mean([att[i]["string"] == key[j]["string"] for i, j in same_pitch]))
            out["on_matched"]["n_right_pitch"] = len(same_pitch)
        sp, nsp = string_acc_pitch_first(att, key, tuning, capo)
        out["on_matched"]["string_acc_pitch_first"] = sp; out["on_matched"]["n_pitch_first"] = nsp
    # shift-invariant: best global fret shift, string shift, both
    if any(a.get("string") is not None for a in att):
        best = {}
        for name, rng in (("fret", [(0, d) for d in range(-12, 13)]), ("string", [(d, 0) for d in range(-5, 6)]),
                          ("both", [(s, d) for s in range(-5, 6) for d in range(-12, 13)])):
            bb = (-1, 0, 0)
            for s_, d_ in rng:
                _, ex, Fs = tab_scores(att, key, s_, d_)
                if Fs > bb[0] + 1e-12 or (abs(Fs - bb[0]) < 1e-12 and abs(s_) + abs(d_) < abs(bb[1]) + abs(bb[2])):
                    bb = (Fs, s_, d_)
            best[name] = {"f1": bb[0], "string_shift": bb[1], "fret_shift": bb[2]}
        out["shift_invariant"] = best
    # technique flags on notes
    tech = {}
    for t in ("h", "p", "slide", "harmonic"):
        kt = [j for j, k in enumerate(key) if t in key_tech(k)]
        at = [i for i, a in enumerate(att) if t in set(a.get("tech") or [])]
        if not kt and not at:
            continue
        hit = match_times([att[i]["onset"] for i in at], [key[j]["onset"] for j in kt])
        Ft_, Pt, Rt = f1(hit, len(at), len(kt))
        tech[t] = {"key": len(kt), "att": len(at), "hit": hit, "f1": Ft_, "p": Pt, "r": Rt}
    # taps (events)
    taps = [x for x in K["taps"] if w[0] <= x["time"] < w[1]]
    ev = [e for e in (attempt.get("events") or []) if w[0] <= e["time"] < w[1]]
    kinds = sorted({x["kind"] for x in taps} | {e["kind"] for e in ev})
    for kd in kinds + ["any-percussive"]:
        kt = [x["time"] for x in taps if kd == "any-percussive" or x["kind"] == kd]
        at = [e["time"] for e in ev if kd == "any-percussive" or e["kind"] == kd]
        if not kt and not at:
            continue
        hit = match_times(at, kt, 0.07)
        Ft_, Pt, Rt = f1(hit, len(at), len(kt))
        tech["event:" + kd] = {"key": len(kt), "att": len(at), "hit": hit, "f1": Ft_, "p": Pt, "r": Rt}
    if tech:
        out["technique"] = tech
    # doubtful-note flags: how many flagged notes have no timing+pitch match in the key
    if any("doubt" in a for a in att):
        right = set()
        for i, a in enumerate(att):
            p = a.get("pitch")
            if p is None and a.get("string") and a.get("fret") is not None and 1 <= a["string"] <= 6:
                p = tuning[6 - a["string"]] + capo + a["fret"]
            if p is not None and any(abs(k["onset"] - a["onset"]) <= TOL + EPS and k["pitch"] == p for k in key):
                right.add(i)
        flagged = [i for i, a in enumerate(att) if a.get("doubt")]
        wrong = [i for i in range(len(att)) if i not in right]
        out["doubt"] = {"flagged": len(flagged), "flagged_wrong": sum(1 for i in flagged if i not in right),
                        "base_wrong_rate": len(wrong) / len(att) if att else 0.0,
                        "precision": (sum(1 for i in flagged if i not in right) / len(flagged)) if flagged else None,
                        "recall_of_wrong": (sum(1 for i in flagged if i not in right) / len(wrong)) if wrong else None}
    return out


def score_with_time_shift(attempt, rng=0.3, step=0.01):
    """score() plus the best single global time shift d (by event F1) in [-rng, rng], ties to the smallest |d|
    (fixed after the independent check), and the scores after it."""
    import copy
    base = score(attempt)
    w = attempt.get("window") or [-1e9, 1e9]
    K = load_key(attempt["song"])
    key = sorted(k["onset"] for k in K["notes"] if w[0] <= k["onset"] < w[1])
    ek = []
    for t in key:
        if not ek or t - ek[-1] > 0.035 + EPS: ek.append(t)
    def evf(d):
        att = sorted(a["onset"] + d for a in attempt["notes"] if w[0] <= a["onset"] + d < w[1])
        ea = []
        for t in att:
            if not ea or t - ea[-1] > 0.035 + EPS: ea.append(t)
        return f1(match_times(ea, ek), len(ea), len(ek))[0]
    n = int(round(rng / step))
    cands = sorted(range(-n, n + 1), key=lambda k: (abs(k), k))
    best_f, best_k = evf(0.0), 0
    for k in cands:
        F = evf(k * step)
        if F > best_f + 1e-12:
            best_f, best_k = F, k
    d = round(best_k * step, 3)
    if best_k != 0:
        B = copy.deepcopy(attempt)
        for x in B["notes"]:
            x["onset"] += d
        for e in B.get("events") or []:
            e["time"] += d
        rs = score(B)
        base["time_shift"] = {"shift_s": d, "timing_events_f1": rs["timing_events"]["f1"],
                              "tab_f1": rs["tab_exact"]["f1"], "on_matched": {k: rs.get("on_matched", {}).get(k) for k in
                              ("n", "string_acc", "fret_acc", "fret_within2", "pitch_acc", "string_acc_given_right_pitch")},
                              "shift_invariant_both": rs.get("shift_invariant", {}).get("both")}
    else:
        base["time_shift"] = {"shift_s": 0.0}
    return base


if __name__ == "__main__":
    for p in sys.argv[1:]:
        a = json.load(open(p))
        print(json.dumps(score(a)))
