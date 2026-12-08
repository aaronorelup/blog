import cv2, numpy as np, sys, subprocess, json
s, n = sys.argv[1], int(sys.argv[2]); vid = f"data/raw/{s}/{s}.video-noaudio.mp4"
cap = cv2.VideoCapture(vid); fps = cap.get(cv2.CAP_PROP_FPS); N = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
idx = np.linspace(5, N-5, n).astype(int); ims=[]
for i in idx:
    cap.set(cv2.CAP_PROP_POS_FRAMES, int(i)); ok, f = cap.read()
    f = cv2.resize(f, (480, int(480*f.shape[0]/f.shape[1])))
    cv2.putText(f, f"{i/fps:.1f}s", (5,20), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0,255,0), 2); ims.append(f)
rows=[np.hstack(ims[r*4:(r+1)*4]) for r in range(n//4)]
cv2.imwrite(f"frames/grid_{s}.jpg", np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 80])
