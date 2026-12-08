# QA of the fretboard registration

## How it was checked (all songs)

1. **Numbering**: on every reference frame (one per camera shot) I located the wires by eye on zoomed, gridded crops and
   by brightness profiles along the neck, and fixed the wire numbers from the nut (where visible) and/or the inlay
   pattern; the automatic 12-TET fit then had to agree with every visible wire (fit residual 0.1-0.5 px).
   The QA images in `qa/` (10 frames spread over each video + the 2 lowest-q frames + one not-ok frame) were all
   looked at; the inlay dots / capo / nut fall in the right cells on all of them unless noted below.
2. **String side**: in all six videos the rectified neck shows exactly six string lines at y = 0, 0.2 ... 1.0 and none
   outside. The wound strings are on the y = 0 side (steel guitars: strings 6-3 bright and thick, 2-1 thin; nylon
   guitars: wound basses 6-4 bright, nylon trebles 3-1 dim), and that side is the upper edge of the neck, toward
   the player's face. So string 6 = y 0 is verified on every song.
3. **Error numbers**: on one ok frame every ~2 s, fret wires (per string gap) and strings (per fret cell) were detected
   again in the image, independently of the tracker, within +-0.45 cell of the registered grid, and compared with
   it. "Wire error" = |detected wire - registered wire| in fret units (local fret spacing); "string error" = in string
   spacings. Both for the exact model (`Hp` + `phi`) and for the contract `H`. These numbers measure the visible part of
   the neck around the hand; wires under the fingers cannot be measured, and an error larger than ~0.45 cell would
   not be detected at all (the QA images and the checks below cover that case).
4. **Contract H vs exact model**: the strings fan out along the neck (span grows by 1+phi from nut to 12th fret,
   phi 0.23 on the steel-string guitars, 0.17 assumed on the nylon ones), which no homography can represent. The
   stored `H` is the best compromise over frets (capo or nut)..15: at most 0.03-0.04 fret of extra wire error, but up
   to 0.2-0.36 string spacing of extra string error at the two ends of that range (rms ~0.1). Use `Hp` and `phi` (see
   README) when the string matters; the measured numbers below show the difference.

## Per song

| song | frames ok | wire err exact (median / p90, fret) | wire err H | string err exact (median / p90, string) | string err H | checked frames |
|---|---|---|---|---|---|---|
| capo | 1.000 | 0.006 / 0.021 | 0.006 / 0.031 | 0.023 / 0.057 | 0.072 / 0.198 | 114 |
| closer | 0.992 | 0.006 / 0.055 | 0.009 / 0.086 | 0.021 / 0.062 | 0.091 / 0.243 | 123 |
| standard | 0.989 | 0.007 / 0.016 | 0.008 / 0.039 | 0.020 / 0.055 | 0.069 / 0.224 | 88 |
| september | 0.873 | 0.009 / 0.028 | 0.010 / 0.042 | 0.015 / 0.046 | 0.052 / 0.141 | 77 |
| tuning | 0.962 | 0.038 / 0.110 | 0.038 / 0.111 | 0.070 / 0.151 | 0.093 / 0.217 | 91 |
| boats | 0.909 | 0.009 / 0.026 | 0.008 / 0.024 | 0.021 / 0.073 | 0.060 / 0.172 | 31 |

### capo (1920x556, 25 fps)
- **Anchor**: the nut is off-screen to the right (wire 1 would be at x~1938). Numbering from the inlays: dots in the
  cells capo, +2, +4, +6, +9 with a double dot at +2 and a triple dot at +9, i.e. 3, 5 (double), 7, 9, 12 (triple),
  then 15 and 17; the same guitar pattern is seen in standard where the nut is visible. Fret spacing from the wire right
  of the capo to the triple-dot wire also follows 12-TET for wires 2..12 (ratio 0.59 measured, 0.595 expected).
  **capo_fret = 3** (the capo sits between wires 2 and 3, against wire 3).
- **Problem found and fixed**: the guitar moves up and down by ~130 px during the take. In the first three runs the ECC
  tracker, initialised from the previous frame, got stuck for stretches of up to ~20 s in a wrong optimum where the
  frets were right but the string pattern was rotated by up to two strings at the body end (QA frame 1865/1877 of
  those runs; string error p90 0.24-0.32). The final run restarts ECC from the reference alignment whenever the
  correlation drops below 0.88 and keeps the better solution; all QA frames now show strings on the strings and
  the measured string error dropped to p90 0.06. Every frame passed the checks (ok = 1.000); the lowest-q frames
  (picking arm over the neck) are still aligned on the QA images.
- **Error at the fretting hand**: wires 0.006 median / 0.02 p90 fret; strings 0.02 / 0.06 string spacing with `Hp`+`phi`
  (`H`: 0.07 / 0.20).

### closer (1280x400, 50 fps, tracked every 2nd frame, interpolated in between)
- **Anchor**: same inlay pattern (3, 5 double, 7, 9, 12 triple) and 12-TET spacing; the nut becomes visible at the
  right edge around t = 200 s when the guitar shifts left and agrees with the grid. **capo_fret = 1** (the capo is in
  the first cell, against wire 1; the nut is just right of it, off-screen for most of the video).
- Not ok: 0.8 %, mostly when the picking arm sweeps over the neck (t ~ 51-62 s); lowest-q ok frames (2570, 3066) are
  still correctly aligned on the QA images.
- **Error**: wires median 0.006 fret, 90 % below 0.06 fret; strings 0.02 / 0.06 string spacing (exact model).
  With `H`: strings 0.09 / 0.24.

### standard (1920x648, 50 fps, every 2nd frame tracked)
- **Anchor**: nut visible at the right edge (bone nut, red line in the reference); inlays 5 (double), 7, 9,
  12 (triple), 15, 17 fall in the right cells. No capo. A black mask rectangle top right never covers the neck.
- Not ok: 1.1 %, picking arm over the neck.
- **Error**: wires 0.007 / 0.016 fret; strings 0.02 / 0.055 string (exact). `H`: strings 0.07 / 0.22.

### september (1920x1080, 29.97 fps, nylon guitar with capo, player moves)
- **Anchor**: nut visible (bone bar at the headstock); wires counted from it along the neck with brightness
  profiles: 18 wires with monotonically shrinking spacing, wire 12 at the body join (12-fret classical).
  **capo_fret = 2** (capo between wires 1 and 2, against wire 2). No inlays on this fretboard.
- **Worst cases / known problem**: when the player turns the neck toward the camera the nut end of the grid can lag
  behind by 0.5-1 fret while the high frets stay right (seen at e.g. frames 2250-2290 and ~3750). A nut check (the
  bright nut bar is searched along the neck on every frame) found 13 % of frames with the nut more than 0.3 fret off;
  those 568 frames are set `ok: false` (offsets in `qa/september_nutcheck.json`). Frames where the nut bar is not
  clearly visible could not be checked this way.
- Black title box over the neck at the start (frame 0..~70) and a text overlay at the end: the visible part still
  registers.
- **Error** (ok frames): wires 0.009 / 0.028 fret, strings 0.015 / 0.046 string (exact), `H` strings 0.05 / 0.14.
  The detector sees mostly frets 9-18 here (the hand hides the low frets), so for the low frets I estimate
  +-0.15 fret on ok frames from the nut check (median nut offset 0.06 fret).

### tuning (2304x1296, 30 fps, every 2nd frame tracked, nylon guitar, no capo)
- **Anchor**: nut visible at the right edge; 19 wires counted from it by brightness profiles, spacing monotonic,
  wire 12 at the body join. No inlays.
- Black before 2.5 s and after 183 s: those frames are `ok: false`.
- Not ok: 3.8 % (the black head/tail, the picking arm over the neck). The fretting hand sits at the nut in much of this take, so the nut check used on september is unreliable here (fingers read as the nut bar; 7 of 8 frames it flagged were correct on inspection) and was not applied. A second tracking run with per-frame grid snapping lost the neck more often and was discarded; the delivered result is the plain ECC run. Wire errors are larger than on the close-ups because the fret wires are only 2-3 px wide at this distance and the guitar turns during the take.
- **Error**: wires 0.04 median / 0.11 p90 fret, strings 0.07 / 0.15 string (exact); `H` strings 0.09 / 0.22.

### boats (1920x1080, 25 fps, classical guitar, six camera shots)
- Shots (cuts found by frame differencing): A 0-1136 (wide), B 1137-1235 (close-up of the head and low frets),
  C 1236-1366 (wide), D 1367-1417 (close-up of the high frets over the body), E 1418-1466 (wide), F 1467-1676 (wide,
  other angle, fades to black at the end).
- **Anchor**: nut visible in every wide shot (start of the slotted headstock), wire 12 at the body join; wires counted
  with brightness profiles in shot A. C, E and F were registered from A by SIFT + RANSAC and then snapped to their own
  wires and strings; their reference images (`ref/boats_<shot>_ref.png`) were checked by eye.
- B and D (close-ups, 150 frames = 9 %) are **not registered**: `ok: false`, `H: null`.
- Wide shots: wires 0.009 / 0.026 fret, strings 0.02 / 0.07 string (exact), `H` strings 0.06 / 0.17. The neck is
  small in these shots (string spacing ~15 px), so a 0.1-string error is ~1.5 px.

## Honest error estimate at the fretting hand (ok frames)

| song | fret (wire position) | string |
|---|---|---|
| capo | +-0.03 fret | +-0.06 string (Hp+phi), +-0.2 (H) |
| closer | +-0.05 fret (p90) | +-0.06 string with Hp+phi, +-0.25 with H |
| standard | +-0.03 fret | +-0.06 string (Hp+phi), +-0.22 (H) |
| september | +-0.05 fret at frets 7-15, +-0.15 fret near the capo | +-0.05 (Hp+phi), +-0.15 (H) |
| tuning | +-0.1 fret (p90 0.11); occasional worse frames (e.g. ~3566, the grid skewed by ~0.3-0.5 fret at the high frets) | +-0.15 string (Hp+phi), +-0.22 (H) |
| boats (A, C, E, F) | +-0.05 fret | +-0.08 (Hp+phi), +-0.17 (H) |

An off-by-one numbering error was looked for on every song and every shot (reference images, QA images, nut / capo /
inlay positions) and not found.
