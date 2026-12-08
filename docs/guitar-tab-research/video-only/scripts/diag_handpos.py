"""Diagnostic (scorer side): how often does the video's fretting-hand position contain the key's fret?
For each key fretted note: h_video = cell of the lowest fingertip over the board (median over -60..+20 ms).
hit if key fret (from capo) in [h_video - 1, h_video + 4]. Also: is some fingertip within 1 fret and 0.6 string of
the key cell (fingertip evidence)."""
import sys, json, numpy as np
sys.path.insert(0, "tools"); import score, fusion
S = json.load(open("stash/setups.json"))
out = {}
for s in ["boats", "capo", "closer", "september", "standard", "tuning"]:
    K = score.load_key(s); capo = K["capo"]
    vc = fusion.VideoCost(s, capo)
    box = tip = n = cov = 0
    for k in K["notes"]:
        if k["fret"] <= 0:
            continue
        n += 1
        T = vc.tips_at(k["onset"])
        if T is None:
            continue
        nn = T[:, 0] - capo; ss = T[:, 1]
        v = ~np.isnan(nn)
        ob = v & (nn > -capo + 0.3) & (nn < 15)
        if not ob.any():
            continue
        cov += 1
        hv = max(1, int(np.ceil(np.min(nn[ob]))))
        box += hv - 1 <= k["fret"] <= hv + 4
        d = np.abs(nn[v] - (k["fret"] - 0.35)) <= 1.0
        e = np.abs(ss[v] - k["string"]) <= 0.6
        tip += bool(np.any(d & e))
    out[s] = {"fretted": n, "covered": cov / n, "hand_box_hit": box / max(cov, 1), "fingertip_on_cell": tip / max(cov, 1)}
    print(s, {k: round(v, 3) if isinstance(v, float) else v for k, v in out[s].items()})
json.dump(out, open("scores/diag_handpos.json", "w"))
