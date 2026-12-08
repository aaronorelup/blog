"""Measure, every Nth frame, the offset (in frets) of the detected low wires (nut..wire 3) from the registered grid,
with a wide search window. Used to find stretches where the nut end of a wide shot is mis-registered.
usage: nutcheck.py song N wires(comma) -> tmp/nutcheck_<song>.json"""
import sys, json, cv2, numpy as np, warnings
from geomlib import *
warnings.simplefilter('ignore')
song, N = sys.argv[1], int(sys.argv[2]); wires = [int(w) for w in sys.argv[3].split(',')]
d = json.load(open(f'{OUT}/{song}.json')); phi = {s['name']: s['phi'] for s in d['shots']}
cap = cv2.VideoCapture(f'{CLEAN}/{song}.mp4')
res = {}
for f in d['frames'][::N]:
    if f['Hp'] is None:
        continue
    cap.set(cv2.CAP_PROP_POS_FRAMES, f['i']); ok, im = cap.read()
    Hp = np.array(f['Hp']).reshape(3, 3)
    xr = (fx(min(wires)) - 0.08, fx(max(wires)) + 0.06)
    ip, cp, isw, kinds = detect_grid(im, Hp, phi[f['shot']], wires, xr, (-0.3, 1.3), 500, 120, min_resp=6.0, search=0.65)
    if isw.sum() < 3:
        continue
    cm = model_fwd(Hp, phi[f['shot']], ip[isw])
    off = fret_of_x(cm[:, 0]) - np.array([k[1] for k, w in zip(kinds, isw) if w])
    res[f['i']] = [float(np.median(off)), int(isw.sum())]
json.dump(res, open(f'{OUT}/tmp/nutcheck_{song}.json', 'w'))
a = np.array([v[0] for v in res.values()])
print(song, 'frames', len(a), 'median |off|', np.median(np.abs(a)).round(3), 'frac>0.25', (np.abs(a) > 0.25).mean().round(3))
bad = [k for k, v in res.items() if abs(v[0]) > 0.25]
print('bad frames', bad[:60])
