"""Initialise a new camera shot's reference from an already registered shot of the same guitar:
SIFT matches inside the fretboard region (+headstock/body margin), RANSAC homography, then grid snap.
usage: shot_init.py song src_shot new_shot new_frame wire_lo wire_hi [capo|none]"""
import sys, json, cv2, numpy as np
from geomlib import *
song, src, new, fi = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
lo, hi = int(sys.argv[5]), int(sys.argv[6]); capo = None if len(sys.argv) < 8 or sys.argv[7] == 'none' else int(sys.argv[7])
r = json.load(open(f'{OUT}/refs/{song}_{src}.json'))
A = read_frame(f'{CLEAN}/{song}.mp4', r['frame']); B = read_frame(f'{CLEAN}/{song}.mp4', fi)
Hp = np.array(r['Hp']); phi = r['phi']
# mask: fretboard region extended
poly = model_inv(Hp, phi, [[-0.25, -0.5], [-0.25, 1.5], [fx(19) + 0.25, 1.6], [fx(19) + 0.25, -0.6]]).astype(np.int32)
mA = np.zeros(A.shape[:2], np.uint8); cv2.fillPoly(mA, [poly], 255)
sift = cv2.SIFT_create(4000)
kA, dA = sift.detectAndCompute(cv2.cvtColor(A, cv2.COLOR_BGR2GRAY), mA)
kB, dB = sift.detectAndCompute(cv2.cvtColor(B, cv2.COLOR_BGR2GRAY), None)
m = cv2.BFMatcher().knnMatch(dA, dB, k=2)
good = [a for a, b in m if a.distance < 0.8 * b.distance]
pa = np.float32([kA[g.queryIdx].pt for g in good]); pb = np.float32([kB[g.trainIdx].pt for g in good])
G, inl = cv2.findHomography(pa, pb, cv2.RANSAC, 6.0)
print('matches', len(good), 'inliers', int(inl.sum()) if inl is not None else 0)
Hp0 = Hp @ np.linalg.inv(G)
wires = list(range(lo, hi + 1))
xr = (fx(lo) - 0.04, fx(hi) + 0.03); yr = (-0.3, 1.3)
Hp1, phi1, st = snap_grid(B, Hp0, phi, wires, xr, yr, Sx=500, Sy=120, iters=4, fit_phi=False, return_obs=True)
obs = st.pop('obs', None)
print(new, st)
json.dump({'song': song, 'shot': new, 'frame': fi, 'Hp': (Hp1 / Hp1[2, 2]).tolist(), 'phi': phi, 'wires': [lo, hi],
           'capo': capo, 'anchors': f'from shot {src} via SIFT', 'stats': st}, open(f'{OUT}/refs/{song}_{new}.json', 'w'), indent=1)
cv2.imwrite(f'{OUT}/tmp/ref0_{song}_{new}.jpg', draw_grid(B, Hp0, phi, wires, capo))
cv2.imwrite(f'{OUT}/tmp/ref_{song}_{new}.jpg', draw_grid(B, Hp1, phi, wires, capo))
