"""Per-frame motion signals of the picking hand, from the video and the MediaPipe landmarks only.
Out: cv/sig/<song>.npz with t, lm_speed (max fingertip speed, hand-size units per second), diff (mean abs frame
difference inside the picking-hand box), diff_tips (same inside small boxes around each fingertip), pick_ok.
Picking hand = the detected hand whose mean x is smaller (all six videos have the headstock on the right).
"""
import sys, json, cv2, numpy as np
song = sys.argv[1]
d = json.load(open(f"cv/hands/{song}.json"))
fps = d["fps"]; F = d["frames"]
N = len(F)
TIPS = [4, 8, 12, 16, 20]
pick = [None] * N; fret = [None] * N
for k, f in enumerate(F):
    hs = sorted(f["hands"], key=lambda h: np.mean([p[0] for p in h["pts"]]))
    if len(hs) == 2:
        pick[k], fret[k] = np.array(hs[0]["pts"]), np.array(hs[1]["pts"])
    elif len(hs) == 1:
        h = np.array(hs[0]["pts"])
        # one hand: decide by x relative to frame centre
        if h[:, 0].mean() < d["W"] * 0.5:
            pick[k] = h
        else:
            fret[k] = h
cap = cv2.VideoCapture(f"clean/{song}.mp4")
prev = None
lm_speed = np.zeros(N); diff = np.zeros(N); diff_tips = np.zeros(N); ok = np.zeros(N, bool)
S = 0.5  # downscale
for k in range(N):
    r, img = cap.read()
    if not r:
        break
    g = cv2.cvtColor(cv2.resize(img, None, fx=S, fy=S, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32)
    if prev is not None and fret[k] is not None:
        P = fret[k][:, :2] * S
        x0, y0 = P.min(0); x1, y1 = P.max(0)
        w, h = x1 - x0, y1 - y0
        x0 = int(max(0, x0 - 0.3 * w)); x1 = int(min(g.shape[1], x1 + 0.3 * w))
        y0 = int(max(0, y0 - 0.3 * h)); y1 = int(min(g.shape[0], y1 + 0.3 * h))
        if x1 > x0 + 4 and y1 > y0 + 4:
            diff[k] = np.abs(g[y0:y1, x0:x1] - prev[y0:y1, x0:x1]).mean()
            ok[k] = True
        scale = np.linalg.norm(fret[k][0, :2] - fret[k][9, :2]) * S + 1e-6
        rr = int(max(3, 0.25 * scale))
        acc = []
        for t in TIPS:
            cx, cy = (fret[k][t, :2] * S).astype(int)
            a0, a1 = max(0, cy - rr), min(g.shape[0], cy + rr); b0, b1 = max(0, cx - rr), min(g.shape[1], cx + rr)
            if a1 > a0 and b1 > b0:
                acc.append(np.abs(g[a0:a1, b0:b1] - prev[a0:a1, b0:b1]).mean())
        diff_tips[k] = max(acc) if acc else 0
        if k > 0 and fret[k - 1] is not None:
            sp = np.linalg.norm(fret[k][TIPS, :2] - fret[k - 1][TIPS, :2], axis=1) / (scale / S)
            lm_speed[k] = sp.max() * fps
    prev = g
t = np.array([f["t"] for f in F])
np.savez(f"cv/sig/{song}.fret.npz", t=t, lm_speed=lm_speed, diff=diff, diff_tips=diff_tips, ok=ok, fps=fps)
print("done", song, N, ok.mean())
