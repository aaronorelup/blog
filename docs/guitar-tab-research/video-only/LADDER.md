# Video-only tab study: the ladder, the methods and the scoring (declared before any score)

Written 2026-12-08 about 21:55 UTC, before any attempt was scored. Later changes are added under "Changes after
scoring started", never edited in place.

## Inputs at each rung (each rung adds one kind of information to the one before)

| Rung | Adds | Where it comes from |
|---|---|---|
| L0 | the silent video only (cropped cut, tab-free, masks checked by eye) | the handoff video, sanitized (see SANITIZE.md) |
| L1 | "a six-string guitar", its tuning (MIDI, string 6 first), capo fret, nylon or steel | setups.json |
| L2 | fretboard geometry: a reference frame per shot with nut, capo, frets 1-15 and strings 1-6 numbered, and the video with that grid drawn on it; for code, a per-frame homography to fretboard coordinates | made from the video alone by a geometry agent that never saw audio or keys |
| L3 | the onset times of the audio pipeline's notes, merged into distinct events (notes within 35 ms are one event), no pitch, no count | P1.notes.csv |
| L4 | how many notes start at each of those events | P1.notes.csv |
| L5 | the pitches: the audio pipeline's note list (onset, offset, MIDI pitch). The video now only has to choose string and fret | P1.notes.csv |
| L6 | everything else the audio side has: the five single tools' note lists with their support and confidence. The task adds: flag techniques, and flag notes the video says are doubtful | fl, gaps, gaps-paper, bp, transkun |

## Methods

- **V (vision agent)**: one Claude Opus 5.5 agent per song, on a fixed 20-second window of that song. It climbs the
  ladder: it writes its L0 answer, the answer is copied out and frozen, only then are the L1 inputs put in its folder,
  and so on to L6. It may cut, crop, zoom and difference frames with ffmpeg, numpy and OpenCV, but uses no pretrained
  model other than itself and no internet. It never sees keys, scores or other attempts.
- **CV (classical computer vision)**: MediaPipe hand landmarks (every frame) + the per-frame fretboard homography +
  motion of the picking-hand fingertips. No learned model of guitar. Runs on whole songs.
- **B (baseline, L5)**: pitch-only layout. Events of notes within 35 ms; a Viterbi path over the fretting hand's
  position (index-finger fret 1-15) that minimises stretch beyond a four-fret box, fret span, distance moved between
  events, with a small bonus for open strings. This is what the app could do today without the video.
- **F (fusion, L5 and L6)**: B plus a video cost from CV (hand position and fingertip-to-string evidence), and the
  vision agents' L5 answers as a second video source.

Windows (seconds, song time) for V and for the window rows of every other method: boats 20-40, capo 60-80,
closer 125-145, september 40-60, standard 30-50, tuning 40-60. Chosen from frame grids (closer's window holds visible
right-hand reaches over the fretboard), not from the keys.

## Scoring (scorer: scripts/score.py, keys read from R2 into memory only)

On every attempt, per song, in its window:
- timing alone: note-level onset F1 (50 ms), string and fret ignored;
- exact tab F1: onset within 50 ms, same string, same fret (fret counted from the capo);
- on the timing-matched pairs (assignment prefers same string, then same fret): string accuracy, fret accuracy,
  both, fret within 2 (hand position), hand-position accuracy on fretted notes, implied-pitch accuracy, and string
  accuracy among pairs whose implied pitch is right (the clean L5 measure);
- histograms of string error and fret error (a constant offset shows as one tall bar);
- shift-invariant: the best single global fret shift, string shift, and both, with the tab F1 after it;
- techniques where the key marks them: hammer-on, pull-off, slide, natural harmonic (on notes); thump, string slap,
  body slap, fretboard tap, snap (events, 70 ms);
- L6 doubt flags: precision of "doubtful" against notes that do not match a key note in time and pitch, and the base
  rate.

Development songs: boats, capo, closer, september, standard, tuning. Held-out (clean final test, run once after the
methods are frozen and committed): h2-rise, h2-footprints, h2-hurt.
