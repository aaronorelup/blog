# Tabs from the video alone: results

Study run 2026-12-08/09 by a Claude Code session started by the NOTES research session at Aaron's request ("try a
bunch of methods of creating tablature from the video only ... slowly spoon feed it more information analyzing the
results at each step"). The ladder, methods and scoring were declared before any score (LADDER.md); the masking of the
videos is in SANITIZE.md; the methods frozen for the held-out songs are in FROZEN.md; the independent checks are in
CHECKS.md. Numbers and counts only: no note, string or fret of any key appears here.

All numbers below are after the scorer fix that the independent checkers asked for (CHECKS.md).

## 1. What a silent video gives, rung by rung (vision agents, six development songs)

One blind Opus 5.5 agent per song, on a fixed 20-second window, climbing the ladder; each answer sealed before the
next rung's inputs appeared. Mean over the six songs:

| Rung | adds | event timing F1 | exact tab F1 | tab F1 after one best time shift | string right (on timed notes) | fret right | fret within 2 | pitch right |
|---|---|---|---|---|---|---|---|---|
| L0 | silent video | 0.44 | 0.21 | 0.38 | 0.70 | 0.54 | 0.82 | 0.41 |
| L1 | + tuning and capo | 0.44 | 0.25 | 0.42 | 0.74 | 0.57 | 0.84 | 0.48 |
| L2 | + fret grid | 0.44 | 0.25 | 0.43 | 0.74 | 0.62 | 0.84 | 0.52 |
| L3 | + audio onset times | 0.92 | 0.52 | 0.54 | 0.86 | 0.67 | 0.90 | 0.61 |
| L4 | + notes per onset | 0.94 | 0.53 | 0.55 | 0.83 | 0.66 | 0.90 | 0.60 |
| L5 | + audio pitches | 0.94 | 0.88 | 0.89 | 0.98 | 0.97 | 0.98 | 0.98 |
| L6 | + all audio tools | 0.94 | 0.88 | 0.89 | 0.98 | 0.97 | 0.98 | 0.98 |

Exact tab F1 per song (in brackets: after the single best global time shift, when one helped):

| Song | L0 | L1 | L2 | L3 | L4 | L5 | L6 |
|---|---|---|---|---|---|---|---|
| boats | 0.26 (0.36) | 0.26 (0.36) | 0.26 (0.36) | 0.55 | 0.62 | 0.96 | 0.94 |
| capo | 0.00 (0.36) | 0.00 (0.35) | 0.00 (0.35) | 0.50 | 0.44 | 0.91 | 0.91 |
| closer | 0.05 (0.08) | 0.08 (0.10) | 0.11 (0.15) | 0.35 (0.36) | 0.41 | 0.82 | 0.81 |
| september | 0.42 (0.44) | 0.60 (0.62) | 0.60 (0.62) | 0.64 | 0.63 | 0.92 | 0.93 |
| standard | 0.16 (0.51) | 0.17 (0.54) | 0.19 (0.52) | 0.59 | 0.60 | 0.85 (0.86) | 0.85 (0.87) |
| tuning | 0.34 (0.53) | 0.36 (0.55) | 0.36 (0.55) | 0.51 (0.60) | 0.51 (0.59) | 0.81 (0.88) | 0.80 (0.87) |

What each rung adds, plainly:
- **L0, the silent video alone, gives a real but rough tab.** On the notes it times right, the agent names the right
  string 70 % of the time (september 100 %, boats 91 %, tuning 90 %) and the right fret 54 %; 82 % of frets are within
  2. It finds about half the notes. The best method on silent video was the agents' own: stabilise the neck and watch
  each string blur or get pushed sideways at the pluck (a "string kymograph").
- **The impressive-but-shifted case is real, in time, not in frets.** Capo scored 0.00 exact at L0 because every
  onset was 0.12 s early; one global shift lifts it to 0.36 with strings 85 % right. Visual onsets came 0.03 to 0.12 s
  early on four songs (the finger moves before the string sounds). There was no constant fret or string offset: the
  fret-error histogram has no tall bar besides 0 (at L1, 92 of 143 at 0, then +2: 15, +1: 9, -1: 5).
- **L1, the tuning and capo, helps a little** (frets, by making chord shapes make musical sense: september 0.42 to 0.60).
- **L2, the fret grid, adds almost nothing for the agents:** every agent had already built its own grid from the frets
  and inlays, and they agreed with the supplied one to about 0.1 fret.
- **L3, the onset times, is the first big step** (tab 0.25 to 0.52): timing goes from 0.44 to 0.92 and missed notes
  get filled in.
- **L4, the counts, adds nothing measurable.**
- **L5, the pitches, is the second big step** (0.53 to 0.88): now the video only chooses string and fret, and does it
  very well (section 2).
- **L6 adds no tab accuracy**, but it is where technique and doubt flags come from (section 3).

## 2. The key question: given the audio's notes, does the video choose string and fret better than a layout from the pitches alone?

Yes, by a wide margin. "String right" is measured only on notes whose pitch was right, so audio errors do not count.

**23 twenty-second windows** (the 6 ladder windows at L5 plus 17 more windows, each read by a fresh blind agent given
everything up to L5 at once):

| Method | mean string right | note-weighted | min over windows | mean exact tab F1 | wrong-string notes |
|---|---|---|---|---|---|
| B, pitch-only layout (Viterbi, least hand movement) | 0.84 | 0.84 | 0.39 | 0.74 | 235 |
| F, B plus video hand position from computer vision | 0.90 | 0.90 | 0.69 | 0.80 | 143 |
| V, vision agent | 0.98 | 0.98 | 0.90 | 0.89 | 28 |

V beats B on 17 windows, ties on 5 (first-position passages where every pitch has one sensible place) and loses on 1
(by 0.001). V beats F on 17, ties on 5, loses on 1. F beats B on 16 and ties on 7. The video removes about 9 out of 10
of the string mistakes the pitch-only layout makes. The gain is largest where the arrangement moves up the neck:
closer windows 0.39-0.64 (B) against 0.90-1.00 (V).

**Whole songs, computer-vision fusion only** (the vision agent was run on windows, not whole songs):

| Song | B string right | F string right | B tab F1 | F tab F1 |
|---|---|---|---|---|
| boats | 1.000 | 1.000 | 0.942 | 0.942 |
| capo | 0.805 | 0.885 | 0.747 | 0.826 |
| closer | 0.609 | 0.778 | 0.455 | 0.640 |
| september | 0.757 | 0.805 | 0.722 | 0.773 |
| standard | 0.924 | 0.948 | 0.818 | 0.848 |
| tuning | 0.975 | 0.979 | 0.826 | 0.829 |
| mean | 0.845 | 0.899 | 0.752 | 0.810 |

Why it works: the box the video puts the fretting hand in (its lowest fingertip's fret, -1 to +4) holds the true fret
for 88-100 % of fretted notes on every song (boats 100, capo 94, closer 88, september 100, standard 100, tuning 100).
A single fingertip landing on the exact string-and-fret cell is weaker (48-74 %), so the hand position carries most of
the information for computer vision, while the vision agents also read which string vibrates.

## 3. Techniques and doubtful notes

Vision agents at L6 (six ladder windows; techniques are scored only where the key marks them):
- **Doubtful notes**: 30 notes flagged, 25 of them really wrong (83 %), against a base rate of 13 % wrong notes in the
  audio's list. Per song: capo 6 of 7, closer 7 of 9, standard 3 of 4, tuning 7 of 7, boats 2 of 2, september 0 of 1.
- **String slaps**: capo 13 of 13 found, all at the right time and labelled right; standard 6 flagged, all 6 real hits
  (4 labelled string-slap correctly). **Body thumps were never flagged** (0 of 31 in the windows).
- **Hammer-ons and pull-offs**, on the songs whose key marks them (boats, closer, september): 7 of 18 found, 4 false
  flags. On capo, standard and tuning the keys mark no legato at all, so the agents' 21 flags there cannot be judged.
- **Natural harmonics** (closer, 13 in the window): not flagged at L6; one closer agent called the 12th-fret notes
  right-hand taps, and two fresh L5 agents called them harmonics.

Computer vision at L6 (whole songs):
- Most wrong audio notes sit on percussive hits (capo 47 of 74, standard 43 of 50, closer 77 of 145): the audio
  detector hears a pitch in a thump. Picking-hand motion at the note adds a little to the audio tools' own agreement
  as a "doubtful" score (AUC capo 0.903 to 0.935, closer 0.778 to 0.805, standard 0.907 to 0.916) and hurts on the songs
  without percussion (boats 0.815 to 0.699, september 0.595 to 0.535, tuning 0.703 to 0.661).
- Percussive hits from motion alone: precision 0.13-0.43, recall 0.07-0.15. Hammer-ons and pull-offs from motion
  alone: no better than chance.

## 4. Video-only onsets from computer vision

Peaks of frame-difference energy in the picking-hand box (MediaPipe), +60 ms, against chance (uniform random onsets,
same count): capo 0.49 (chance 0.30), closer 0.49 (0.29), standard 0.46 (0.26), september 0.30 (0.25), tuning 0.31
(0.26), boats 0.20 (0.23, below chance). Close-up camera: about twice chance. Wide shot: barely above chance. The vision
agents did better on wide shots by watching the strings rather than the hand (event F1 0.93 on september at L0).

## 5. Cost

Each ladder agent used 0.33-0.46 M tokens over seven rungs, most of it at L0 (building its tools); each fresh L5
window agent 0.20-0.29 M tokens for 20 seconds of music and 20-45 minutes. A whole 3-minute song at L5 would be about
9 windows, 2-2.5 M tokens. The computer-vision fusion costs no tokens: MediaPipe on every frame took about 5-10 minutes
per song on 1 CPU core; the geometry agent took about 25 minutes per song once (it anchors each camera shot by eye).

## 6. Held-out songs

See section 7 (filled in after the single held-out run).
