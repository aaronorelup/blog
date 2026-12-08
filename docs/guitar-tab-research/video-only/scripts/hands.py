import sys, json, cv2, numpy as np, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
vid, out = sys.argv[1], sys.argv[2]
step = int(sys.argv[3]) if len(sys.argv) > 3 else 1
opts = vision.HandLandmarkerOptions(base_options=BaseOptions(model_asset_path="models/hand_landmarker.task"),
        running_mode=vision.RunningMode.VIDEO, num_hands=2, min_hand_detection_confidence=0.3,
        min_hand_presence_confidence=0.3, min_tracking_confidence=0.3)
lm = vision.HandLandmarker.create_from_options(opts)
cap = cv2.VideoCapture(vid); fps = cap.get(cv2.CAP_PROP_FPS); W = cap.get(3); H = cap.get(4)
i = 0; rows = []
while True:
    ok, f = cap.read()
    if not ok: break
    if i % step == 0:
        t = i / fps
        img = mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(f, cv2.COLOR_BGR2RGB))
        r = lm.detect_for_video(img, int(round(t * 1000)))
        hs = []
        for k, l in enumerate(r.hand_landmarks):
            pts = [[p.x * W, p.y * H, p.z] for p in l]
            hs.append({"label": r.handedness[k][0].category_name, "score": r.handedness[k][0].score,
                       "pts": np.round(np.array(pts), 2).tolist()})
        rows.append({"i": i, "t": round(t, 4), "hands": hs})
    i += 1
json.dump({"video": vid, "fps": fps, "W": W, "H": H, "frames": rows}, open(out, "w"))
print("done", vid, len(rows))
