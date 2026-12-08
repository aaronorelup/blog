import sys, cv2, numpy as np, json
from geomlib import *
song = sys.argv[1]; raw = np.load(f'{OUT}/tmp/raw_{song}{sys.argv[2] if len(sys.argv)>2 else ""}.npy', allow_pickle=True)
frames = [int(x) for x in sys.argv[3].split(',')]
d = {int(r[0]): r for r in raw}
ims = []
for f in frames:
    r = d[f]; ref = json.load(open(f'{OUT}/refs/{song}_{r[1]}.json'))
    im = read_frame(f'{CLEAN}/{song}.mp4', f)
    o = draw_grid(im, r[2], ref['phi'], range(ref['wires'][0], ref['wires'][1] + 1), ref['capo'])
    cv2.putText(o, f'{f} cc={r[3]:.2f} vf={r[4]:.2f} ok={r[5]}', (20, 40), 0, 1, (0, 0, 255), 2)
    ims.append(o)
cv2.imwrite(f'{OUT}/tmp/qq_{song}.jpg', cv2.vconcat(ims))
