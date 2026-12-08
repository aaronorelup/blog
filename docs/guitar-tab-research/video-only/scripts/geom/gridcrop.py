"""Crop a region of a video frame, upscale it and draw a labelled pixel grid, for reading anchor points by eye.
usage: gridcrop.py video frame_index x0 y0 x1 y1 scale out.jpg [step]"""
import sys, cv2
v, fi, x0, y0, x1, y1, s, out = sys.argv[1], int(sys.argv[2]), *map(int, sys.argv[3:7]), float(sys.argv[7]), sys.argv[8]
step = int(sys.argv[9]) if len(sys.argv) > 9 else 50
cap = cv2.VideoCapture(v); cap.set(cv2.CAP_PROP_POS_FRAMES, fi); ok, im = cap.read()
c = im[y0:y1, x0:x1].copy(); c = cv2.resize(c, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC)
for x in range((x0 // step + 1) * step, x1, step):
    X = int((x - x0) * s); cv2.line(c, (X, 0), (X, c.shape[0]), (0, 255, 255) if x % (2*step) == 0 else (0, 160, 160), 1)
    cv2.putText(c, str(x), (X + 2, 12), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (0, 255, 255), 1)
for y in range((y0 // step + 1) * step, y1, step):
    Y = int((y - y0) * s); cv2.line(c, (0, Y), (c.shape[1], Y), (255, 0, 255) if y % (2*step) == 0 else (160, 0, 160), 1)
    cv2.putText(c, str(y), (2, Y - 2), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (255, 0, 255), 1)
cv2.imwrite(out, c)
