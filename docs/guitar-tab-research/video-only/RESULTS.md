# Tabs from the video alone: results

Study run 2026-12-08/09 by a Claude Code session started by the NOTES research session at Aaron's request ("try a
bunch of methods of creating tablature from the video only ... slowly spoon feed it more information analyzing the
results at each step"). The ladder, methods and scoring were declared before any score (LADDER.md); the masking of the
videos is in SANITIZE.md; the methods frozen for the held-out songs are in FROZEN.md; the independent checks are in
CHECKS.md. Numbers and counts only: no note, string or fret of any key appears here.

All numbers below are after the scorer fix that the independent checkers asked for (CHECKS.md). A few figures were
added on 2026-12-09 for the film and the post (note recall and precision at L0, the doubt flags' catch rate, slaps on
the other songs, held-out note-weighted shares), each computed from the score files in this folder.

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

A note counts as right in time when it starts within 50 ms (0.05 s) of the real one (LADDER.md); exact tab also needs
the same string and fret.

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
  string 70 % of the time (september 100 %, boats 91 %, tuning 90 %) and the right fret 54 %; 82 % of frets are within 2.
  It catches about 4 in 10 notes at the right moment (note recall 0.39), and about half of what it marks is not a real note (precision 0.46); event timing F1 0.44. Fully right in time, string and fret: 69 of 417 notes (0.17 pooled), which the exact tab F1 of 0.21 rounds up because the agents marked fewer notes than there were. The best method on silent video was the agents' own: stabilise the neck and watch
  each string blur or get pushed sideways at the pluck (a "string kymograph").
- **The impressive-but-shifted case is real, in time, not in frets.** Capo scored 0.00 exact at L0 because every
  onset was 0.12 s early; one global shift lifts it to 0.36 with strings 85 % right. Visual onsets came 0.03 to 0.12 s
  early on four songs (the finger moves before the string sounds), and on two of the three held-out songs (0.09 and 0.14 s): six of nine. There was no constant fret or string offset: the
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

Yes, by a wide margin. "String right" is measured only on notes whose pitch was right, so audio errors do not count:
each note of a method is paired with the nearest key note of the same pitch within 50 ms, and we ask whether the string
is the same. (The checkers showed that the first version of this measure, which reused the general note matching,
could move by up to 0.07 in chords where several pairings tie; this pitch-first version has no ties. Rankings and
win counts are the same under both.)

**23 twenty-second windows** (the 6 ladder windows at L5 plus 17 more windows, each read by a fresh blind agent given
everything up to L5 at once):

| Method | mean string right | note-weighted | min over windows | mean exact tab F1 | wrong-string notes (of about 1530) |
|---|---|---|---|---|---|
| B, pitch-only layout (Viterbi, least hand movement) | 0.82 | 0.80 | 0.33 | 0.74 | 300 |
| F, B plus video hand position from computer vision | 0.89 | 0.88 | 0.59 | 0.80 | 177 |
| V, vision agent | 0.98 | 0.98 | 0.88 | 0.89 | 36 |

V beats B on 17 windows, ties on 5 (first-position passages where every pitch has one sensible place) and loses on 1
(by 0.001). V beats F on 17, ties on 5, loses on 1. F beats B on 16 and ties on 7. The video removes about 9 out of 10
of the string mistakes the pitch-only layout makes. The gain is largest where the arrangement moves up the neck:
closer windows 0.33-0.67 (B) against 0.88-0.99 (V).

**Whole songs, computer-vision fusion only** (the vision agent was run on windows, not whole songs):

| Song | B string right | F string right | B tab F1 | F tab F1 |
|---|---|---|---|---|
| boats | 1.000 | 1.000 | 0.942 | 0.942 |
| capo | 0.796 | 0.880 | 0.747 | 0.826 |
| closer | 0.512 | 0.720 | 0.455 | 0.640 |
| september | 0.744 | 0.796 | 0.722 | 0.773 |
| standard | 0.893 | 0.925 | 0.818 | 0.848 |
| tuning | 0.975 | 0.979 | 0.826 | 0.829 |
| mean | 0.820 | 0.883 | 0.752 | 0.810 |

Why it works: the box the video puts the fretting hand in (its lowest fingertip's fret, -1 to +4) holds the true fret
for 88-100 % of fretted notes on every song (boats 100, capo 94, closer 88, september 100, standard 100, tuning 100).
A single fingertip landing on the exact string-and-fret cell is weaker (48-74 %), so the hand position carries most of
the information for computer vision, while the vision agents also read which string vibrates.

## 3. Techniques and doubtful notes

Vision agents at L6 (six ladder windows; techniques are scored only where the key marks them):
- **Doubtful notes**: 30 notes flagged, 25 of them really wrong (83 %), against a base rate of 13 % wrong notes in the
  audio's list. The flags caught 25 of the 58 wrong notes (43 %): usually right when they fire, but they miss more than
  half. Per song: capo 6 of 7, closer 7 of 9, standard 3 of 4, tuning 7 of 7, boats 2 of 2, september 0 of 1.
- **String slaps**: capo 13 of 13 found, all at the right time and labelled right; standard 6 flagged, all 6 real hits
  (4 labelled string-slap correctly). String slaps on the other songs: 4 of 16 found (closer 0 of 5, standard 4 of 11). **Body thumps were never flagged** (0 of 31 in the windows).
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

## 6. Held-out songs (h2-rise, h2-footprints, h2-hurt), run once with the frozen methods

Handed over after the freeze (commit 831c2a5). Every method was run once, unchanged; the deviations, all recorded
before any held-out score, are in FROZEN.md: the delivered geometry put h2-rise's string lines one string too high
(found by the h2-rise vision agent and confirmed on the QA frames; F is reported as delivered and with the string
fixed), the geometry agent had to add an optical-flow tracker for h2-hurt's handheld shots, and the folder names
carried the song titles (the h2-hurt agent said the title biased its L0 chord reading; the later window agents for
h2-footprints and h2-hurt got neutral names).

The ladder on the held-out songs (vision agents, mean of three songs, 20-second windows):

| Rung | event timing F1 | exact tab F1 | after best time shift | string right | fret right | fret within 2 |
|---|---|---|---|---|---|---|
| L0 | 0.47 | 0.15 | 0.32 | 0.56 | 0.45 | 0.79 |
| L1 | 0.49 | 0.16 | 0.31 | 0.58 | 0.41 | 0.79 |
| L2 | 0.49 | 0.22 | 0.38 | 0.58 | 0.49 | 0.81 |
| L3 | 0.95 | 0.51 | 0.51 | 0.83 | 0.61 | 0.88 |
| L4 | 0.95 | 0.51 | 0.51 | 0.78 | 0.60 | 0.84 |
| L5 | 0.95 | 0.94 | 0.94 | 0.99 | 0.98 | 0.99 |
| L6 | 0.95 | 0.93 | 0.93 | 0.99 | 0.98 | 0.99 |

Per song, exact tab F1 at L0 / L3 / L5: h2-rise 0.10 (0.55 after its 0.09 s shift) / 0.73 / 0.93; h2-footprints 0.30
(strings 100 % right on timed notes) / 0.51 / 0.96; h2-hurt 0.05 / 0.30 / 0.93. The same pattern as the development
songs: the silent video alone gives strings and rough frets, onsets double it, pitches finish it.

String choice given the pitches (string right, pitch-first, as above), 9 held-out windows (ladder window plus two
more per song):

| | pitch-only layout B | fusion F | vision agent V |
|---|---|---|---|
| h2-rise, 3 windows | 0.71, 0.80, 0.74 | 0.85, 0.95, 0.87 (string-fixed 0.86, 0.93, 0.91) | 0.99, 1.00, 0.99 |
| h2-footprints, 3 windows | 1.00, 1.00, 1.00 | 1.00, 1.00, 1.00 | 1.00, 1.00, 1.00 |
| h2-hurt, 3 windows | 0.97, 0.97, 1.00 | 0.86, 0.92, 1.00 | 0.99, 0.97, 1.00 |
| mean of 9 | 0.91 | 0.94 | 0.99 |
| note-weighted (share of notes on the right string) | 0.90 | 0.93 | 0.99 |
| wrong-string notes (of about 537) | 56 | 39 | 5 |

Of the layout's 56 wrong-string notes, 52 were on h2-rise (19, 15 and 18 in its three windows); the vision agent left 2 there.

Whole songs (string right, then tab F1): h2-rise B 0.74 / 0.69, F 0.90 / 0.84, F string-fixed 0.92 / 0.87;
h2-footprints B = F = 1.00 / 0.98; h2-hurt B 0.99 / 0.93, F 0.94 / 0.89. The h2-rise variant key without the
roll-order doubts gives the same picture.

So on the held-out songs: the vision agent again beats or ties the pitch-only layout on every window; it only has
room to help where the arrangement moves up the neck (h2-rise). The computer-vision fusion helps on h2-rise (+0.16 over
the whole song) and hurts on h2-hurt (-0.05), whose handheld, steep, cut-up camera views put the fingertips in the wrong cells
(only 52 % of frames had a usable fretting hand). The fusion needs a steady, frontal view; the vision agent coped
with both.

Held-out flags at L6: doubtful notes 9 of 10 really wrong (base rates 5-14 %), catching 9 of the 18 wrong notes; hammer-ons, pull-offs and slides
0 of 8 found; percussive hits 0 of 21 flagged on h2-rise. Video-only CV onsets: h2-rise 0.54 (chance 0.26),
h2-footprints 0.30 (0.21), h2-hurt 0.36 (0.27). CV doubt AUC with video motion: h2-rise 0.798 to 0.813,
h2-footprints 0.832 to 0.850, h2-hurt 0.725 to 0.720.

## 7. What the video is good for in the app, and what not

Good for:
1. **Choosing string and fret for the audio's notes.** This is the clear win. Given the pitches, a vision agent picks
   the right string 98-99 % of the time where a least-movement layout gets 82-91 %, and removes about 9 in 10 of the
   layout's string mistakes (dev 300 to 36, held-out 56 to 5). It matters most where the player moves up the neck (closer, capo, september, h2-rise);
   in first-position passages there is nothing to choose and all methods tie.
2. **Flagging doubtful notes.** The vision agents' "doubt" flags were right 34 of 40 times (85 %) across both sets,
   against 5-22 % base rates. Many wrong audio notes are percussive hits heard as pitches, and the video sees the hand
   hit the guitar.
3. **String slaps, sometimes**: capo 13 of 13 and standard 6 flags all real, but none of h2-rise's 8 were flagged,
   so this is not reliable yet.
4. **Hand position** for cheap computer vision: the fretting-hand box holds the true fret 88-100 % of the time on
   steady frontal shots. Fused with the layout it adds 6 points of string accuracy on the development songs' mean
   (21 on closer) and 16 on h2-rise at zero token cost, but it costs 5 points on h2-hurt's handheld views.

Not good for:
1. **A tab from the silent video alone.** About half the notes, exact tab F1 0.15-0.25 (0.3-0.4 after fixing one
   timing offset). Strings are often right, frets often not; fingers resting on strings look like fingers pressing.
2. **Timing.** Visual onsets come 0.03-0.14 s early; the audio's onsets are far better.
3. **Body thumps** (0 of 44 flagged in the windows), **harmonics** (mostly read as taps or fretted notes),
   **hammer-ons, pull-offs and slides** (7 of 26 found across both sets where the keys mark them, plus false flags).
4. **Computer-vision fusion on handheld or steep views** (h2-hurt) and wherever the geometry is off by a string
   (h2-rise): the automatic geometry needs a check.
5. **Cost at scale**: a vision agent costs about 0.2-0.3 M tokens per 20 seconds.

## 8. Next experiment

Run the vision agent only where it can matter: let the cheap pitch-only layout and the fusion run on the whole song,
send the vision agent the windows where they disagree or where the layout leaves first position, and measure how much
of the 98-99 % accuracy that keeps for a fraction of the tokens. Second: make the geometry check automatic (the
string-line offset on h2-rise was visible on the QA frames) and give the agent the audio's percussive onsets so it can
label thumps and slaps instead of finding them blind.
