"""Check the nut end of each registered frame: find the bright nut bar along the neck (canonical x in [-0.15, 0.08],
string band y 0.2..0.8) and measure its offset from x=0 in frets. Frames whose nut is off by more than LIMIT frets
are set ok=false (q=0) in <song>.json; offsets are saved in qa/<song>_nutcheck.json.
usage: nutflag.py song [limit_frets=0.3] [--dry]"""
import sys, json, cv2, numpy as np
from geomlib import *
song = sys.argv[1]; LIM = float(sys.argv[2]) if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else 0.3
dry = '--dry' in sys.argv
d = json.load(open(f'{OUT}/{song}.json')); phi = {s['name']: s['phi'] for s in d['shots']}
cap = cv2.VideoCapture(f'{CLEAN}/{song}.mp4')
Sx, Sy = 1000, 60; xr = (-0.15, 0.08); yr = (0.2, 0.8)
nut_w = 0.11  # canonical length nut..wire1 = one fret at the nut
offs = {}
i = 0
fr = {f['i']: f for f in d['frames']}
while True:
    ok, im = cap.read()
    if not ok:
        break
    f = fr.get(i)
    if f is not None and f['Hp'] is not None:
        g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
        r = rectify_model(g, np.array(f['Hp']).reshape(3, 3), phi[f['shot']], xr, yr, Sx, Sy).astype(np.float32)
        # sk = rectify_model(skin_mask(im), np.array(f['Hp']).reshape(3, 3), phi[f['shot']], xr, yr, Sx, Sy)
        pass  # no skin masking at the nut (bone nut is skin-coloured)
        with np.errstate(all='ignore'):
            prof = np.nanmedian(r, 0)
        if np.isfinite(prof).mean() > 0.8:
            prof = np.nan_to_num(prof, nan=np.nanmedian(prof))
            sm = cv2.GaussianBlur(prof.reshape(1, -1), (0, 0), 4).ravel()
            # bright bar: brightness minus the darker of the two sides 20 px away
            resp = sm - np.maximum(np.roll(sm, 20), np.roll(sm, -20))
            resp[:20] = -1e9; resp[-20:] = -1e9
            j = int(np.argmax(resp))
            x = xr[0] + j / Sx
            offs[i] = [round((x + 0.008) / nut_w, 3), round(float(resp[j]), 1)]
    i += 1
a = np.array([v[0] for v in offs.values()]); s = np.array([v[1] for v in offs.values()])
strong = s > 15
print(song, 'checked', len(a), 'strong', int(strong.sum()), 'median |off| %.3f' % np.median(np.abs(a[strong])),
      'frac |off|>%.2f: %.3f' % (LIM, (np.abs(a[strong]) > LIM).mean()))
json.dump(offs, open(f'{OUT}/qa/{song}_nutcheck.json', 'w'))
if not dry:
    n = 0
    for k, (o, sc) in offs.items():
        if sc > 15 and abs(o) > LIM and fr[k]['ok']:
            fr[k]['ok'] = False; fr[k]['q'] = 0.0; n += 1
    d['nutcheck'] = f'frames whose nut bar was found more than {LIM} fret from the registered nut were set ok=false ({n} frames)'
    json.dump(d, open(f'{OUT}/{song}.json', 'w'), separators=(',', ':'))
    print('flagged', n)
