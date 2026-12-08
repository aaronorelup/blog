"""Render cv/geom/grid/<song>.mp4: the input video with the registered fret grid (contract H) overlaid lightly.
usage: render_grid.py song"""
import sys, json, subprocess, time
import cv2, numpy as np
from geomlib import *

song = sys.argv[1]
d = json.load(open(f'{OUT}/{song}.json'))
path = f'{CLEAN}/{song}.mp4'
rate = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate',
                                '-of', 'csv=p=0', path]).decode().strip()
W, Hh = d['W'], d['H']
capo = d['capo_fret']
shots = {s['name']: s for s in d['shots']}
byi = {f['i']: f for f in d['frames']}
fs = max(0.4, W / 3200)
th = 1 if W < 2000 else 2
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{Hh}', '-r', rate, '-i', '-',
                       '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-threads', '2',
                       '-r', rate, f'{OUT}/grid/{song}.mp4'], stdin=subprocess.PIPE)
cap = cv2.VideoCapture(path)
t0 = time.time(); i = 0
while True:
    ok, im = cap.read()
    if not ok:
        break
    f = byi.get(i)
    if f is not None and f['H'] is not None:
        H = np.array(f['H']).reshape(3, 3)
        sh = shots[f['shot']]
        hi = min(19, sh['visible_wires'][1])
        over = im.copy()
        good = f['ok']
        cw = (0, 255, 255) if good else (0, 0, 255)
        cs = (255, 170, 0) if good else (0, 0, 200)
        Hi = np.linalg.inv(H)
        for n in range(0, hi + 1):
            p = apply_h(Hi, [[fx(n), -0.08], [fx(n), 1.08]]).astype(int)
            cv2.line(over, tuple(p[0]), tuple(p[1]), (0, 0, 255) if n == 0 else cw, th + (1 if n == 0 else 0), cv2.LINE_AA)
            q = apply_h(Hi, [[fx(n) - 0.01 * (n > 0), -0.2]])[0].astype(int)
            cv2.putText(over, 'N' if n == 0 else str(n), (int(q[0]) - 5, int(q[1])), cv2.FONT_HERSHEY_SIMPLEX, fs, cw, 1, cv2.LINE_AA)
        x0, x1 = fx(0), fx(hi) + 0.02
        for k in range(1, 7):
            p = apply_h(Hi, [[x0, sy(k)], [x1, sy(k)]]).astype(int)
            cv2.line(over, tuple(p[0]), tuple(p[1]), cs, th, cv2.LINE_AA)
            q = apply_h(Hi, [[x1 + 0.035, sy(k)]])[0].astype(int)
            cv2.putText(over, str(k), (int(q[0]) - 4, int(q[1]) + 4), cv2.FONT_HERSHEY_SIMPLEX, fs, cs, 1, cv2.LINE_AA)
        if capo:
            xc = fx(capo) - 0.3 * (fx(capo) - fx(capo - 1))
            p = apply_h(Hi, [[xc, -0.12], [xc, 1.12]]).astype(int)
            cv2.line(over, tuple(p[0]), tuple(p[1]), (255, 0, 255), th + 1, cv2.LINE_AA)
        im = cv2.addWeighted(over, 0.55, im, 0.45, 0)
        if not good:
            cv2.putText(im, 'not registered (interpolated)', (12, int(30 * fs * 2)), cv2.FONT_HERSHEY_SIMPLEX, fs * 1.2, (0, 0, 255), 1, cv2.LINE_AA)
    ff.stdin.write(im.tobytes())
    i += 1
ff.stdin.close(); ff.wait()
print(song, 'frames', i, 'time %.0fs' % (time.time() - t0))
