"""Sample the brightness profile along a line in a frame (between strings) to locate fret wires.
usage: profile.py song frame x0 y0 x1 y1 [halfwidth]"""
import sys, cv2, numpy as np
from geomlib import *
from scipy.signal import find_peaks
song, fi = sys.argv[1], int(sys.argv[2]); x0, y0, x1, y1 = map(float, sys.argv[3:7]); hw = int(sys.argv[7]) if len(sys.argv) > 7 else 2
im = read_frame(f'{CLEAN}/{song}.mp4', fi); g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
L = int(np.hypot(x1 - x0, y1 - y0)); d = np.array([x1 - x0, y1 - y0]) / L; nrm = np.array([-d[1], d[0]])
t = np.arange(L)
prof = np.zeros(L)
for o in range(-hw, hw + 1):
    xs = x0 + d[0] * t + nrm[0] * o; ys = y0 + d[1] * t + nrm[1] * o
    prof += cv2.remap(g, xs.astype(np.float32).reshape(1, -1), ys.astype(np.float32).reshape(1, -1), cv2.INTER_LINEAR).ravel()
prof /= (2 * hw + 1)
bg = np.maximum(np.roll(prof, 3), np.roll(prof, -3))
th = prof - bg
pk, pr = find_peaks(th, height=5, distance=6)
for p in pk:
    print(p, round(x0 + d[0] * p, 1), round(y0 + d[1] * p, 1), round(th[p], 1))
