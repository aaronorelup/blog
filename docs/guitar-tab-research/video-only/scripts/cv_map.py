"""Map MediaPipe landmarks of both hands into fretboard coordinates with the per-frame homography.
Out: cv/map/<song>.npz
  t[N]; geom_ok[N]; fret_tips[N,5,2] and pick_tips[N,5,2] = (fret_float from the NUT, string_float) for landmarks
  4,8,12,16,20 (NaN where missing); fret_mcp[N,4,2] for 5,9,13,17; fret_ok[N], pick_ok[N].
fret_float n: fret wire n at n (cell n spans n-1..n). string_float: 1 = thinnest .. 6 = thickest.
The fretting hand is the hand whose palm centre is nearer the nut (smaller canonical x)."""
import sys, json, numpy as np

TIPS = [4, 8, 12, 16, 20]
MCP = [5, 9, 13, 17]


def canon_to_fs(xy):
    x = np.clip(xy[..., 0], -0.5, 1.95)
    n = -12 * np.log2(1 - x / 2)
    s = 6 - 5 * xy[..., 1]
    return np.stack([n, s], -1)


def apply_H(H, pts, phi=None):
    p = np.concatenate([pts, np.ones((len(pts), 1))], 1) @ np.asarray(H).reshape(3, 3).T
    q = p[:, :2] / p[:, 2:3]
    if phi is not None:  # exact string fan: y = yt / (1 + phi * x)
        q[:, 1] = q[:, 1] / (1 + phi * q[:, 0])
    return q


def main(song):
    d = json.load(open(f"cv/hands/{song}.json"))
    g = json.load(open(f"cv/geom/{song}.json"))
    gf = {f["i"]: f for f in g["frames"]}
    gi = np.array(sorted(gf))
    PHI = {sh["name"]: sh.get("phi") for sh in g.get("shots", [])}
    EXACT = "--approx" not in sys.argv
    F = d["frames"]; N = len(F)
    out = {k: np.full((N, 5, 2), np.nan) for k in ("fret_tips", "pick_tips")}
    out["fret_mcp"] = np.full((N, 4, 2), np.nan)
    out["fret_wrist"] = np.full((N, 2), np.nan)
    geom_ok = np.zeros(N, bool); fret_ok = np.zeros(N, bool); pick_ok = np.zeros(N, bool)
    for k, f in enumerate(F):
        i = f["i"]
        j = gi[np.argmin(np.abs(gi - i))]
        G = gf[int(j)]
        if G.get("H") is None or abs(int(j) - i) > 3:
            continue
        geom_ok[k] = bool(G.get("ok", True))
        H = G["H"]
        phi = None
        if EXACT and G.get("Hp") is not None and PHI.get(G.get("shot")) is not None:
            H = G["Hp"]; phi = PHI[G["shot"]]
        hs = []
        for h in f["hands"]:
            P = np.array(h["pts"])[:, :2]
            C = apply_H(H, P, phi)
            hs.append((C[[0, 5, 9, 13, 17]].mean(0)[0], P, C))
        if not hs:
            continue
        hs.sort(key=lambda z: z[0])
        fret_h = pick_h = None
        if len(hs) >= 2:
            fret_h, pick_h = hs[0], hs[-1]
        else:
            # one hand: fretting if its palm is over the neck (canonical x < 1.25)
            if hs[0][0] < 1.25:
                fret_h = hs[0]
            else:
                pick_h = hs[0]
        if fret_h is not None:
            out["fret_tips"][k] = canon_to_fs(fret_h[2][TIPS]); out["fret_mcp"][k] = canon_to_fs(fret_h[2][MCP])
            out["fret_wrist"][k] = canon_to_fs(fret_h[2][0]); fret_ok[k] = True
        if pick_h is not None:
            out["pick_tips"][k] = canon_to_fs(pick_h[2][TIPS]); pick_ok[k] = True
    t = np.array([f["t"] for f in F])
    np.savez(f"cv/map/{song}.npz", t=t, geom_ok=geom_ok, fret_ok=fret_ok, pick_ok=pick_ok, fps=d["fps"], **out)
    print(song, "geom_ok %.3f fret_ok %.3f pick_ok %.3f" % (geom_ok.mean(), fret_ok.mean(), pick_ok.mean()))


if __name__ == "__main__":
    main(sys.argv[1])
