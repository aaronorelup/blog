"""Fit the reference registration of one camera shot from eye-picked anchors + automatic grid snap.
usage: ref_fit.py song shot_name frame anchors_json wire_lo wire_hi capo|none [phi0] [fit_phi 0/1] [Sx Sy]
anchors_json: [[u, v, wire, string], ...] picked by eye (wire 0 = nut)"""
import sys, json, os, cv2, numpy as np
from geomlib import *
song, shot, fi = sys.argv[1], sys.argv[2], int(sys.argv[3])
anch = json.loads(sys.argv[4]); lo, hi = int(sys.argv[5]), int(sys.argv[6])
capo = None if sys.argv[7] == 'none' else int(sys.argv[7])
phi0 = float(sys.argv[8]) if len(sys.argv) > 8 else 0.2
fitphi = (sys.argv[9] == '1') if len(sys.argv) > 9 else True
Sx, Sy = (int(sys.argv[10]), int(sys.argv[11])) if len(sys.argv) > 11 else (600, 200)
wires = list(range(lo, hi + 1))
xr = (fx(lo) - 0.04, fx(hi) + 0.03); yr = (-0.3, 1.3)
im = read_frame(f'{CLEAN}/{song}.mp4', fi)
ip = [[a[0], a[1]] for a in anch]; cp = [[fx(a[2]), sy(a[3]) * (1 + phi0 * fx(a[2]))] for a in anch]
Hp0 = fit_h_pts(ip, cp)
Hp, phi, st = snap_grid(im, Hp0, phi0, wires, xr, yr, Sx=Sx, Sy=Sy, iters=4, fit_phi=fitphi, return_obs=True)
obs = st.pop('obs', None)
print(shot, 'phi=%.3f' % phi, st)
os.makedirs(f'{OUT}/refs', exist_ok=True)
json.dump({'song': song, 'shot': shot, 'frame': fi, 'Hp': (Hp / Hp[2, 2]).tolist(), 'phi': phi, 'wires': [lo, hi],
           'capo': capo, 'anchors': anch, 'stats': st}, open(f'{OUT}/refs/{song}_{shot}.json', 'w'), indent=1)
o = draw_grid(im, Hp0, phi0, wires, capo)
cv2.imwrite(f'{OUT}/tmp/ref0_{song}_{shot}.jpg', o)
o = draw_grid(im, Hp, phi, wires, capo)
if obs is not None:
    for p, w, inl in zip(obs[0], obs[2], obs[4]):
        cv2.circle(o, tuple(int(t) for t in p), 2, ((0, 255, 0) if w else (255, 255, 0)) if inl else (0, 0, 255), -1)
cv2.imwrite(f'{OUT}/tmp/ref_{song}_{shot}.jpg', o)
