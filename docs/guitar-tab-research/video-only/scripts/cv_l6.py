"""CV at L6: doubt flags, hammer-on/pull-off flags and percussive events from the video motion signals.

Per P1 note:
  support = how many of the 5 single audio tools have the same pitch within 50 ms (0..5)
  pz      = max z-score of the picking-hand motion signal in [t - 0.12, t + 0.01] s (motion comes before the sound)
  fz      = the same for the fretting-hand motion signal
Flags (thresholds fixed before scoring on the held-out songs; chosen on the dev songs):
  doubt (audio only):  support <= 1
  doubt (video only):  pz < Z_DOUBT
  doubt (audio+video): support == 0, or support <= 2 and pz < Z_DOUBT
  legato h/p: single-note event, pz < Z_LEG, fz >= Z_FRET, a note on the same string (layout) started within 0.6 s
              before; h if its pitch is higher than that note's, p if lower
Percussive events: picking-hand motion peaks (z >= Z_EV) with no P1 onset within 80 ms -> kind "thump".
"""
import sys, json, csv, numpy as np
sys.path.insert(0, "tools")
import layout, cv_onsets
from scipy.ndimage import median_filter

TOOLS = ["fl", "gaps", "gaps-paper", "bp", "transkun"]
PARAMS = dict(Z_DOUBT=1.0, Z_LEG=1.0, Z_FRET=1.5, Z_EV=3.0)


def zsig(path, sig="diff"):
    z = np.load(path); s = z[sig].astype(float); fps = float(z["fps"])
    win = int(fps * 2) | 1
    med = median_filter(s, size=win, mode="nearest")
    mad = median_filter(np.abs(s - med), size=win, mode="nearest") + 1e-6
    zz = (s - med) / mad
    zz[~z["ok"]] = np.nan
    return z["t"], zz


def window_max(t, zz, a, b):
    i, j = np.searchsorted(t, [a, b])
    seg = zz[i:max(j, i + 1)]
    return float(np.nanmax(seg)) if seg.size and not np.all(np.isnan(seg)) else np.nan


def features(song, notes):
    tp, zp = zsig(f"cv/sig/{song}.npz")
    tf, zf = zsig(f"cv/sig/{song}.fret.npz")
    other = {}
    for tl in TOOLS:
        other[tl] = [(float(r["onset"]), int(round(float(r["pitch"])))) for r in csv.DictReader(open(f"stash/{song}/{tl}.notes.csv"))]
    for n in notes:
        t = n["onset"]
        n["support"] = sum(1 for tl in TOOLS if any(abs(t - o) <= 0.05 and p == n["pitch"] for o, p in other[tl]))
        n["pz"] = window_max(tp, zp, t - 0.12, t + 0.01)
        n["fz"] = window_max(tf, zf, t - 0.12, t + 0.01)
    return notes


def flags(song, notes, variant="av", p=None):
    P = dict(PARAMS); P.update(p or {})
    notes = sorted(notes, key=lambda n: n["onset"])
    ev = layout.events_from_notes(notes)
    single = {id(e[0]) for e in ev if len(e) == 1}
    last_on_string = {}
    out = []
    for n in notes:
        o = dict(n); o["tech"] = []
        pz = n["pz"] if not np.isnan(n["pz"]) else 99.0
        fz = n["fz"] if not np.isnan(n["fz"]) else -99.0
        if variant == "a":
            o["doubt"] = n["support"] <= 1
        elif variant == "v":
            o["doubt"] = pz < P["Z_DOUBT"]
        else:
            o["doubt"] = n["support"] == 0 or (n["support"] <= 2 and pz < P["Z_DOUBT"])
        s = n.get("string")
        if s is not None and id(n) in single and pz < P["Z_LEG"] and fz >= P["Z_FRET"]:
            prev = last_on_string.get(s)
            if prev is not None and n["onset"] - prev["onset"] <= 0.6 and prev["pitch"] != n["pitch"]:
                o["tech"] = ["h"] if n["pitch"] > prev["pitch"] else ["p"]
        if s is not None:
            last_on_string[s] = n
        out.append(o)
    # percussive events
    t_on, zsc = cv_onsets.onsets(song, k=P["Z_EV"], lag=0.06, sig="diff")
    p1 = np.array(sorted(n["onset"] for n in notes))
    evs = []
    for t in t_on:
        j = np.searchsorted(p1, t)
        near = [abs(t - p1[k]) for k in (j - 1, j) if 0 <= k < len(p1)]
        if not near or min(near) > 0.08:
            evs.append({"time": float(t), "kind": "thump"})
    return out, evs
