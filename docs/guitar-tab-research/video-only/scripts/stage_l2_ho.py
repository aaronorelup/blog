import json, os, subprocess, glob, shutil, sys
W = json.load(open("ho/windows.json"))
songs = sys.argv[1:] or list(W)
for s in songs:
    a, b = W[s]; d = f"ho/stage/V/{s}/L2"; os.makedirs(d, exist_ok=True)
    refs = sorted(glob.glob(f"ho/cv/geom/ref/{s}_ref*.png")) or sorted(glob.glob(f"ho/cv/geom/ref/{s}*.png"))
    for r in refs: shutil.copy(r, f"{d}/{os.path.basename(r)}")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(a), "-i", f"ho/cv/geom/grid/{s}.mp4", "-t", str(b - a), "-an",
                    "-c:v", "libx264", "-crf", "18", "-preset", "fast", f"{d}/clip_grid.mp4"], check=True)
    g = json.load(open(f"ho/cv/geom/{s}.json")); fps = g["fps"]
    i0 = round(a * fps); i1 = round(b * fps)
    fr = [{"clip_frame": f["i"] - i0, "t": round(f["i"] / fps - a, 4), "ok": f.get("ok"), "H": f.get("H")}
          for f in g["frames"] if i0 <= f["i"] < i1]
    json.dump({"fps": fps, "capo_fret_from_nut": g.get("capo_fret"),
               "about": "H maps clip image pixels (x, y, 1) to canonical fretboard coordinates: x = 2*(1 - 2**(-n/12)) for fret wire n counted from the NUT (not the capo), so fret n from the nut = -12*log2(1 - x/2); y = 0 on string 6 and y = 1 on string 1, so string = 6 - 5*y. Made automatically from the video; it can be off by a little in places, worst where the hand covers the neck.",
               "frames": fr}, open(f"{d}/geometry.json", "w"))
    print(s, "refs", [os.path.basename(r) for r in refs], "frames", len(fr))
