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


def match(att, key, use_pos=True, ds=0, df=0):
    """Assignment between attempt and key notes with |dt| <= TOL. Among feasible pairs, prefer exact string+fret,
    then same string, then same fret, then smallest |dt|. Returns list of (i_att, j_key)."""
    if not att or not key:
        return []
    ta = np.array([a["onset"] for a in att]); tk = np.array([k["onset"] for k in key])
    order_k = np.argsort(tk); tks = tk[order_k]
    rows, cols, costs = [], [], []
    for i, t in enumerate(ta):
        lo = np.searchsorted(tks, t - TOL - 1e-9); hi = np.searchsorted(tks, t + TOL + 1e-9)
        for jj in range(lo, hi):
            j = order_k[jj]
            dt = abs(t - tk[j])
            c = dt / TOL * 0.1
            if use_pos:
                sa = att[i].get("string"); fa = att[i].get("fret")
                sa = None if sa is None else sa + ds
                fa = None if fa is None else fa + df
                same_s = sa is not None and sa == key[j]["string"]
                same_f = fa is not None and fa == key[j]["fret"]
                c += (0 if same_s else 1.0) + (0 if same_f else 0.6)
            rows.append(i); cols.append(j); costs.append(c)
    if not rows:
        return []
    # compress to a dense sub-problem on the involved indices (block-diagonal in time, but Hungarian is fine)
    ui = sorted(set(rows)); uj = sorted(set(cols))
    mi = {v: k for k, v in enumerate(ui)}; mj = {v: k for k, v in enumerate(uj)}
    BIG = 1e6
    pairs = []
    # split into connected time blocks to keep matrices small
    events = sorted(set(rows))
    # simple blocking: sort attempt indices by time, cut when gap > 2*TOL
    ai = sorted(ui, key=lambda i: ta[i])
    blocks, cur = [], [ai[0]]
    for a, b in zip(ai, ai[1:]):
        if ta[b] - ta[a] > 2 * TOL + 1e-9:
            blocks.append(cur); cur = []
        cur.append(b)
    blocks.append(cur)
    edge = collections.defaultdict(dict)
    for r, c_, w in zip(rows, cols, costs):
        edge[r][c_] = w
    for blk in blocks:
        js = sorted({j for i in blk for j in edge[i]})
        M = np.full((len(blk), len(js)), BIG)
        jm = {j: k for k, j in enumerate(js)}
        for bi, i in enumerate(blk):
            for j, w in edge[i].items():
                M[bi, jm[j]] = w
        r_, c_ = linear_sum_assignment(M)
        for a, b in zip(r_, c_):
            if M[a, b] < BIG:
                pairs.append((blk[a], js[b]))
    return pairs


def f1(tp, n_att, n_key):
    p = tp / n_att if n_att else 0.0
    r = tp / n_key if n_key else 0.0
    return (2 * p * r / (p + r) if p + r else 0.0), p, r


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
            if ev and t - ev[-1][0] <= 0.035:
                continue
            ev.append([t])
        return [e[0] for e in ev]
    ek = evts([k["onset"] for k in key]); ea = evts([a["onset"] for a in att])
    used = set(); hit = 0; ki = 0
    for t in ea:
        best = None
        for j, u in enumerate(ek):
            if j in used or abs(t - u) > TOL:
                continue
            if best is None or abs(t - u) < abs(t - ek[best]):
                best = j
        if best is not None:
            used.add(best); hit += 1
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
        hit = sum(1 for i, j in tp_pairs if t in set(att[i].get("tech") or []) and t in key_tech(key[j]))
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
        used = set(); hit = 0
        for t in sorted(at):
            c = [(abs(t - u), j) for j, u in enumerate(kt) if j not in used and abs(t - u) <= 0.07]
            if c:
                used.add(min(c)[1]); hit += 1
        Ft_, Pt, Rt = f1(hit, len(at), len(kt))
        tech["event:" + kd] = {"key": len(kt), "att": len(at), "hit": hit, "f1": Ft_, "p": Pt, "r": Rt}
    if tech:
        out["technique"] = tech
    # doubtful-note flags: how many flagged notes have no timing+pitch match in the key
    if any("doubt" in a for a in att):
        pm = match(att, key, use_pos=True)
        # a note is "right" if it matches a key note in time and its implied pitch equals the key pitch
        right = set()
        for i, j in pm:
            a = att[i]
            if a.get("pitch") is not None:
                if a["pitch"] == key[j]["pitch"]:
                    right.add(i)
            elif a.get("string") and a.get("fret") is not None:
                if tuning[6 - a["string"]] + capo + a["fret"] == key[j]["pitch"]:
                    right.add(i)
        flagged = [i for i, a in enumerate(att) if a.get("doubt")]
        wrong = [i for i in range(len(att)) if i not in right]
        out["doubt"] = {"flagged": len(flagged), "flagged_wrong": sum(1 for i in flagged if i not in right),
                        "base_wrong_rate": len(wrong) / len(att) if att else 0.0,
                        "precision": (sum(1 for i in flagged if i not in right) / len(flagged)) if flagged else None,
                        "recall_of_wrong": (sum(1 for i in flagged if i not in right) / len(wrong)) if wrong else None}
    return out


def score_with_time_shift(attempt, rng=0.3, step=0.01):
    """score() plus the best single global time shift (by event F1) in [-rng, rng], and the scores after it."""
    import copy
    base = score(attempt)
    w = attempt.get("window") or [-1e9, 1e9]
    best = (base["timing_events"]["f1"], 0.0)
    for d in np.arange(-rng, rng + 1e-9, step):
        B = copy.deepcopy(attempt)
        for n in B["notes"]:
            n["onset"] += d
        for e in B.get("events") or []:
            e["time"] += d
        K = load_key(attempt["song"])
        # cheap event-level timing only
        r = score(B)["timing_events"]["f1"] if False else None
        key = [k["onset"] for k in K["notes"] if w[0] <= k["onset"] < w[1]]
        att = [a["onset"] for a in B["notes"] if w[0] <= a["onset"] < w[1]]
        ek = []; ea = []
        for t in sorted(key):
            if not ek or t - ek[-1] > 0.035: ek.append(t)
        for t in sorted(att):
            if not ea or t - ea[-1] > 0.035: ea.append(t)
        used = set(); hit = 0
        for t in ea:
            c = [(abs(t - u), j) for j, u in enumerate(ek) if j not in used and abs(t - u) <= TOL]
            if c:
                used.add(min(c)[1]); hit += 1
        F = f1(hit, len(ea), len(ek))[0]
        if F > best[0] + 1e-9:
            best = (F, float(round(d, 3)))
    if best[1] != 0.0:
        B = copy.deepcopy(attempt)
        for n in B["notes"]:
            n["onset"] += best[1]
        for e in B.get("events") or []:
            e["time"] += best[1]
        rs = score(B)
        base["time_shift"] = {"shift_s": best[1], "timing_events_f1": rs["timing_events"]["f1"],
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
