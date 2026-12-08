import sys, json, cv2, numpy as np
from geomlib import *
song, fi = sys.argv[1], int(sys.argv[2])
anch = json.loads(sys.argv[3])   # [[u,v,wire,string],...]
wires = list(range(int(sys.argv[4]), int(sys.argv[5]) + 1))
capo = int(sys.argv[6]) if len(sys.argv) > 6 and sys.argv[6] != 'none' else None
xr = (fx(wires[0]) - 0.05, fx(wires[-1]) + 0.03); yr = (-0.3, 1.3)
im = read_frame(f'{CLEAN}/{song}.mp4', fi)
ip = [[a[0], a[1]] for a in anch]; cp = [[fx(a[2]), sy(a[3])] for a in anch]
H0, _ = fit_h(ip, cp, ransac=0)
H, st = snap_grid(im, H0, wires, xr, yr, iters=3, return_obs=True)
obs = st.pop('obs', None)
print(st)
print(json.dumps((H / H[2, 2]).tolist()))
cv2.imwrite(f'{OUT}/tmp/snap0_{song}.jpg', draw_grid(im, H0, wires, capo))
o = draw_grid(im, H, wires, capo)
if obs is not None:
    for p, k, inl in zip(obs[0], obs[2], obs[3]):
        cv2.circle(o, tuple(int(t) for t in p), 3, (0, 255, 0) if inl else (0, 0, 255), -1)
cv2.imwrite(f'{OUT}/tmp/snap_{song}.jpg', o)
