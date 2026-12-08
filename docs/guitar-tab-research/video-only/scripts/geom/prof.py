import sys, time, json, numpy as np, cv2
sys.argv = ['track.py', 'capo']
exec(open('track.py').read().replace("if __name__ == '__main__':\n    main()", ''))
shot = Shot(cfg['shots'][0])
bgr = read_frame(path, shot.ref_frame); g, m = proc(bgr)
W = shot.W_from_Hp(shot.Hp_ref); build_template(shot, g, m, W)
print('T size', shot.T.shape)
frames = [b for _, b in iter_frames(list(range(200, 240)))]
t = time.time(); P = [proc(b) for b in frames]; print('proc', (time.time() - t) / 40)
for it, eps in [(60, 1e-5), (30, 1e-4), (15, 1e-3)]:
    t = time.time(); Wc = W.copy(); ccs = []
    for g2, m2 in P:
        crit = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, it, eps)
        cc, Wc = cv2.findTransformECCWithMask(shot.T, g2, shot.Tmask, m2, Wc.astype(np.float32), cv2.MOTION_HOMOGRAPHY, crit, 5)
        ccs.append(cc)
    print(it, eps, (time.time() - t) / 40, np.mean(ccs))
