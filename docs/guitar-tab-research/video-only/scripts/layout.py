"""Pitch-only tab layout (baseline B) and video-informed layout (fusion F).

Events = notes whose onsets lie within 35 ms of the event's first note. The fretting hand's position h (the fret of
the index finger, 1..MAXH) is the hidden state. For a given h, each event takes its cheapest string assignment
(distinct strings, fret = pitch - open - capo in 0..MAXF), and the Viterbi path over h minimises
local cost + LAMBDA * |h_t - h_{t-1}| (movement cost shrinks a little after a long gap).

video_cost(event_time, h, assignment) can be supplied by the fusion method.
"""
import itertools, math, json, csv, sys
import numpy as np

MAXF = 19
MAXH = 15


def events_from_notes(notes, gap=0.035):
    notes = sorted(notes, key=lambda n: n["onset"])
    ev, cur = [], []
    for n in notes:
        if cur and n["onset"] - cur[0]["onset"] > gap:
            ev.append(cur); cur = []
        cur.append(n)
    if cur:
        ev.append(cur)
    return ev


def candidates(pitch, tuning, capo):
    out = []
    for s in range(1, 7):
        f = pitch - tuning[6 - s] - capo
        if 0 <= f <= MAXF:
            out.append((s, f))
    return out


def fret_cost(f, h):
    """cost of fretting fret f (>0) with the hand at h (index on fret h, pinky on h+3)."""
    if f == 0:
        return 0.0
    if h <= f <= h + 3:
        return 0.0
    if f == h + 4 or f == h - 1:
        return 1.0
    return 4.0 + abs(f - (h + 1.5))


def assignments(ev, tuning, capo, limit=400):
    """all ways to put the event's notes on distinct strings (pitches that cannot be played are dropped)."""
    cands = [candidates(n["pitch"], tuning, capo) for n in ev]
    idx = [i for i, c in enumerate(cands) if c]
    if not idx:
        return [], []
    combos = []
    for choice in itertools.product(*[cands[i] for i in idx]):
        strings = [c[0] for c in choice]
        if len(set(strings)) < len(strings):
            continue
        combos.append(choice)
        if len(combos) >= limit:
            break
    if not combos:  # more notes than free strings: keep the best single-string choices
        combos = [tuple(cands[i][0] for i in idx)]
    return idx, combos


def layout(notes, tuning, capo, video_cost=None, lam=1.0, open_bonus=0.3, low_pref=0.03, mu=1.0):
    ev = events_from_notes(notes)
    H = list(range(1, MAXH + 1))
    E = len(ev)
    local = np.zeros((E, len(H)))
    best_assign = [[None] * len(H) for _ in range(E)]
    meta = []
    for e, notes_e in enumerate(ev):
        idx, combos = assignments(notes_e, tuning, capo)
        meta.append(idx)
        t = notes_e[0]["onset"]
        for hi, h in enumerate(H):
            bc, ba = 1e9, None
            for c in combos:
                fr = [f for s, f in c if f > 0]
                cost = sum(fret_cost(f, h) for s, f in c)
                if fr:
                    span = max(fr) - min(fr)
                    cost += max(0, span - 3) * 1.5
                cost -= open_bonus * sum(1 for s, f in c if f == 0)
                cost += low_pref * h
                if video_cost is not None:
                    cost += mu * video_cost(t, h, c, notes_e, idx)
                if cost < bc:
                    bc, ba = cost, c
            local[e, hi] = bc
            best_assign[e][hi] = ba
    # Viterbi over h
    D = np.zeros((E, len(H))); B = np.zeros((E, len(H)), dtype=int)
    D[0] = local[0]
    Harr = np.array(H)
    for e in range(1, E):
        dt = ev[e][0]["onset"] - ev[e - 1][0]["onset"]
        w = lam / (1.0 + 0.5 * max(0.0, dt - 0.5))
        trans = D[e - 1][None, :] + w * np.abs(Harr[:, None] - Harr[None, :])  # [to, from]
        B[e] = np.argmin(trans, axis=1)
        D[e] = local[e] + trans[np.arange(len(H)), B[e]]
    path = [int(np.argmin(D[-1]))]
    for e in range(E - 1, 0, -1):
        path.append(int(B[e][path[-1]]))
    path = path[::-1]
    out = []
    for e, hi in enumerate(path):
        a = best_assign[e][hi]
        idx = meta[e]
        for k, n in enumerate(ev[e]):
            o = dict(n)
            if a is not None and k in idx:
                s, f = a[idx.index(k)]
                o["string"], o["fret"] = s, f
            else:
                o["string"], o["fret"] = None, None
            o["h"] = H[hi]
            out.append(o)
    return out


def read_notes_csv(p):
    return [{"onset": float(r["onset"]), "offset": float(r["offset"]), "pitch": int(round(float(r["pitch"])))}
            for r in csv.DictReader(open(p))]


if __name__ == "__main__":
    song, notes_csv, setups, out = sys.argv[1:5]
    S = json.load(open(setups))[song]
    notes = read_notes_csv(notes_csv)
    res = layout(notes, S["tuning"], S["capo"])
    json.dump({"song": song, "rung": "L5", "method": "B-pitch-only-viterbi", "notes": res}, open(out, "w"))
