"""Prepare blind folders for V5d: a fresh vision agent given everything up to L5 at once, on one extra window."""
import json, os, subprocess, glob, shutil, csv, sys
W = json.load(open("ho/windows_l5.json")); S = json.load(open("ho/stash/setups.json"))
NAMES = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"]
nm = lambda m: f"{NAMES[m%12]}{m//12-1}"
songs = sys.argv[1:] or list(W)
for s in songs:
    g = json.load(open(f"ho/cv/geom/{s}.json")); fps = g["fps"]
    for k, (a, b) in enumerate(W[s]):
        d = f"ho/attempts/V5d/{s}-w{k+1}"; os.makedirs(d, exist_ok=True)
        for src, dst in ((f"ho/clean/{s}.mp4", "clip.mp4"), (f"ho/cv/geom/grid/{s}.mp4", "clip_grid.mp4")):
            subprocess.run(["ffmpeg","-v","error","-y","-ss",str(a),"-i",src,"-t",str(b-a),"-an","-c:v","libx264","-crf","16","-preset","fast",f"{d}/{dst}"],check=True)
        for r in sorted(glob.glob(f"ho/cv/geom/ref/{s}_*ref*.png")) or sorted(glob.glob(f"ho/cv/geom/ref/{s}*.png")):
            shutil.copy(r, d)
        st = S[s]
        json.dump({"instrument":"six-string guitar","strings_material":st["strings"],"tuning_midi_string6_to_string1":st["tuning"],
                   "tuning_names_string6_to_string1":[nm(m) for m in st["tuning"]],"capo_fret":st["capo"],
                   "note":"string 6 is the thickest, lowest string; string 1 the thinnest. Sounding pitch = tuning_midi[string 6..1] + capo_fret + fret (fret counted from the capo)."},
                  open(f"{d}/setup.json","w"), indent=1)
        i0, i1 = round(a*fps), round(b*fps)
        fr = [{"clip_frame": f["i"]-i0, "t": round(f["i"]/fps-a,4), "ok": f.get("ok"), "H": f.get("H")} for f in g["frames"] if i0 <= f["i"] < i1]
        json.dump({"fps": fps, "capo_fret_from_nut": g.get("capo_fret"),
                   "about": "H maps clip image pixels (x, y, 1) to canonical fretboard coordinates: x = 2*(1 - 2**(-n/12)) for fret wire n counted from the NUT (not the capo), so fret n from the nut = -12*log2(1 - x/2); y = 0 on string 6 and y = 1 on string 1, so string = 6 - 5*y. Made automatically from the video; it can be off by a little in places, worst where the hand covers the neck.",
                   "frames": fr}, open(f"{d}/geometry.json","w"))
        P = sorted([r for r in csv.DictReader(open(f"ho/stash/{s}/P1.notes.csv")) if a <= float(r["onset"]) < b], key=lambda r: float(r["onset"]))
        with open(f"{d}/notes.csv","w") as f:
            f.write("onset,offset,pitch_midi,pitch_name\n")
            for r in P:
                p = int(round(float(r["pitch"]))); f.write(f"{float(r['onset'])-a:.3f},{min(float(r['offset']),b)-a:.3f},{p},{nm(p)}\n")
        print(d, len(P), "notes", len(fr), "frames")
