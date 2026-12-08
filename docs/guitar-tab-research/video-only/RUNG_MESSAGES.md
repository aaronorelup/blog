# What each vision agent was told at each rung

L0 is the brief in `scripts/vbrief.txt` (FOLDER and SONG filled in). Each later message was sent only after the
previous answer was copied to a sealed folder and its sha256 logged; the new rung's files were copied into the agent's
folder at the same moment.

**L1.** Step L1. Your L0 answer is sealed: do not edit L0.json. New in your folder: L1/setup.json (the instrument,
its tuning and capo). Revise your tab in light of it and write L1.json (same format, "rung": "L1") and L1.md (5 to 15
lines: what you changed and why). Same rules as before: only your folder, no pretrained models, at most about 120
images this step; reuse your scratch tools freely. Reply with a three-line summary and stop.

**L2.** Step L2. Your L1 answer is sealed: do not edit L1.json. New in your folder, L2/: fretboard geometry made
automatically from the video (by a separate tool that never heard the audio). *_ref*.png: reference frames with the
nut, the capo (if any), fret wires 1-15 and strings 1-6 drawn and numbered. clip_grid.mp4: your clip with that fret
and string grid drawn on every frame. geometry.json: for code, a per-frame homography H (clip frame index) from image
pixels to fretboard coordinates; its "about" field gives the formulas. The registration is good but can be off by a
little where the hand covers the neck; trust your eyes where they disagree. Revise your tab and write L2.json and
L2.md. Same rules as before. Reply with a three-line summary and stop.

**L3.** Step L3. Your L2 answer is sealed: do not edit L2.json. New in your folder: L3/onsets.csv, the clip times at
which an automatic audio note detector heard notes start, merged so that notes within 35 ms count as one time. No
pitches, no counts. The detector is good but not perfect: a few times may be missing or extra. Revise your tab (you
may move, add or drop notes; snapping your onsets to these times where they match is sensible) and write L3.json and
L3.md. Same rules as before. Reply with a three-line summary and stop.

**L4.** Step L4. Your L3 answer is sealed: do not edit L3.json. New in your folder: L4/onsets_count.csv, the same
audio onset times with how many notes the audio detector heard start at each one (same detector, so good but not
perfect). Revise your tab and write L4.json and L4.md. Same rules as before. Reply with a three-line summary and stop.

**L5.** Step L5. Your L4 answer is sealed: do not edit L4.json. New in your folder: L5/notes.csv, the notes the audio
detector heard: onset, offset, MIDI pitch and its name (clip time). The pitches are good but not perfect. Your main job
now is to choose the string and fret for each of these notes, using what you see. Write L5.json with one entry per
notes.csv row: copy its onset, add "pitch", and give string and fret so that tuning + capo + fret equals that pitch
where you believe the pitch; if the video convinces you a row is wrong you may change it, drop it or add a note, and
say so in L5.md. Same rules as before. Reply with a three-line summary and stop.

**L6.** Step L6, the last. Your L5 answer is sealed: do not edit L5.json. New in your folder, L6/: the note lists of
all six audio detectors, each with onset, offset, MIDI pitch, and where available support and confidence. Write your
final L6.json: every note you believe was played with string, fret and pitch, technique flags where the video shows
them, percussive events (thump, string-slap, body-slap, fretboard-tap, snap), and "doubt": true on any note the video
makes you doubt. Keep the P1 notes unless you are sure one is wrong; mark doubtful ones rather than dropping them.
L6.md: what the video added at this step and, looking back, what the video was and was not good for. Same rules as
before. Reply with a three-line summary and stop.

(The L6 message to boats did not yet spell out what thump and string-slap mean; from standard on it did:
"thump = hand or wrist hits the body, string-slap = thumb or hand slaps the strings".)
