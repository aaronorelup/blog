# Independent check of the held-out key `h2-footprints`

Checked 2026-12-08 by agent `k-check-nylon` (lane K, NOTES round 2), which did not build the key, with its own scripts.
Nothing in `/home/user/gtv/truth/h2-footprints/` was changed. Key checked: `h2-footprints.truth.json`, SHA-256
`4aa575ef9dfa...fa65c6f3e` (314 notes, 278 events). Per-note verdicts: `/home/user/gtv/work/heldout-nylon/check1.json`
(index, `conf_check`, verdict, evidence, suggested fixes). Scripts, logs, pictures: `/home/user/gtv/work/heldout-nylon/check1/`
(`bin/`, `logs/`, `out/`, `frames/`, `PROGRESS.md`). Every note that changes is in `check1/out/h2-footprints-check-fixes.csv`.
The tab's terms forbid sharing it, so this record gives counts, note indices and times only, never strings with frets
or pitches of key notes.

**No note transcriber was run.** Every test used the raw audio: SuperFlux and complex-domain onset detection, STFT and
CQT energy at each note's partials, new spectral peaks before and after an onset, narrow-band envelopes at single
partials, and pictures I looked at. The builder's record and scripts were read; none of its outputs were reused as
evidence. Heavy jobs: gtr-run r1855 (features, 2 cores, 37 s), r1863 (narrow-band rises with nulls, 2 cores, 75 s),
r1860 (pitch neighbours, 2 cores, 46 s).

**Verdict: not passed yet.** The schema, side files, tuning, form, pitches and bass hold up. But 39 written notes are not
in the recording (25 of them marked `tab+audio`), one note sits 197 ms after it starts, and one 46 ms before its pluck.
Kept as they are, the 39 cap a perfect note finder at F1 0.934 on this key.

## Counts

| | key | this check |
|---|---|---|
| notes | 314 | 275 heard at their onset, **39 not heard** (no wrong pitch among the heard; none missing found) |
| `conf` tab+audio / tab / audio | 300 / 14 / 0 | **275 / 39 / 0** (agree on 289; 25 `tab+audio` not confirmed; no `tab` heard) |
| onsets of heard notes | | 262 on the attack, **2 wrong** (#227 197 ms late, #54 46 ms early), **11 doubts** (20-35 ms early, or pull-off vs re-pluck) |
| `gtr-eval check-truth` 0.12.1 | 3313 checks, 0 mismatches | the same (`check1/logs/check_truth.json`) |
| side files | | all agree with the JSON (`check1/out/schema.json`, `bin/tabtxt.py`) |
| tuning | +2 c | +1.3 c (median of 509 partials of 229 notes, IQR -0.6 to +3.0); librosa +3.0 c |

How the 314 were judged (`check1/bin/verdicts.py`):
- **Round 1's two rules** (the september check's, recalibrated here on 2512 null samples: the note's pitch tested at 8
  other key events per note that hold no note of that pitch or one sharing its harmonics). New-partial peaks: key notes
  pass 0.901, nulls 0.012. Rise with specificity: key 0.818, nulls 0.021. **Both: key 0.809, nulls 0.001.**
- **A look at every note that fails either rule** (60), at every string-2 note under the melody, at every note the builder
  moved, and at the timing suspects: 77 notes in all (`check1/out/visual.tsv`, one line each with what was seen).
  The main picture is the narrow-band envelope of a single partial (a band a third of a semitone wide, so the written
  pitch and its neighbours a semitone away do not overlap) for h2 and h3 of the written pitch and of the string's
  previous pitch (`check1/bin/nbenv.py`, `nbwin.py`, `frames/nb_1.png` ... `nb_12.png`, `w_*.png`). A note counts as heard
  when its own partials rise about 10 dB or more at the onset and the semitone above does not rise as much.

## Problems, largest first

### 1. 39 written notes are not in the recording (25 of them marked `tab+audio`)

| group | notes | times (s); * = already `tab` in the key |
|---|---|---|
| string-2 note under the melody, repeating the pitch already ringing on that string | 22 | 10.223\*, 10.687, 11.192\*, 42.957\*, 43.444, 43.944\*, 44.414, 67.216\*, 67.709, 68.209, 74.472, 75.006, 75.430, 75.964\*, 76.428\*, 98.650\*, 99.091, 99.608\*, 106.365\*, 106.823, 107.323\*, 107.828 |
| string-2 note under the melody after another pitch on that string | 5 | 41.906\*, 66.206, 73.996\*, 97.559, 105.355 |
| melody note whose pitch change on its string never sounds | 10 | 6.200\*, 22.465, 30.632, 46.945, 55.045, 56.558, 78.906, 94.633, 125.945, 134.101 |
| melody repeat of a ringing pitch, not re-plucked | 2 | 13.148, 71.581 |

- **What the recording does.** In the dyad runs the player plucks the string-2 note on the first dyad or two and lets it
  ring under the moving melody: only 9 of the 36 chord-voice notes are plucked. Nine of the ten melody notes are the
  first note of a pair one fret lower than the pair before on the same string. There the previous pitch rings on, with
  its own harmonics, at nearly its full level until the second note of the pair is plucked.
  - At 30.632 (#64) the 8192-point spectra at 30.60, 30.75 and 30.88 s show the previous pitch and its harmonics as the
    strongest peaks and no peak at the written pitch; it appears only after the pluck of the next note at 31.09
    (`frames/l_29.png`, `w_64.png`, `f_pk1.png`).
  - The click 90-140 ms before several of them (30.543, 54.936, 78.814, 94.523, 133.976) changes nothing at the written
    pitch.
- **Evidence for all 39.** The narrow-band envelopes show no rise of the written pitch. Where something rises, the
  semitone above rises as much and falls back within 50-80 ms: that is the broadband transient of the string-1 pluck
  (#95, #165, #243; `frames/nl_2.png`).
  - Round 1's two rules both fail on 27 of the 39, and one of them fails on 10 more.
  - Two (#101, #116) pass both rules on a faint rise of the written pitch's 3rd partial (+11 to +12 dB in 186 ms
    windows). That partial stays 28 dB under the previous pitch, which rings on at full level
    (`check1/logs/bandlevels.txt`). I count them as not heard: a trace at most.
- **Why the builder's checks passed them.** Its `conf` rule accepts a 4 dB step of the note's unique partials in a long
  window, or a 3 dB CQT rise with a 2 dB jump of the fundamental. The pluck transient on the other string and the
  beating of a ringing string give that much. Its calibration tests the same pitches 0.2 s later and 0.25 s earlier, so
  it never asks whether the rise at the onset is new energy of that pitch.
  - Its "pitch begins" move (`pkfix.py`) shifted five of these notes (6.200, 30.632, 55.045, 78.906, 134.101) 75-122 ms
    later, to where a 93 ms peakness measure crossed its threshold. The pitch never begins there either: three of them
    have no flux peak at all at their new time.
- **Effect.** Every tool is charged 39 misses. Kept, they cap a perfect note finder at recall 275/314 = 0.876 and **F1
  0.934**, below the round's 95 target before any tool error. The builder's 14 `tab` notes alone cap it at 0.977.
- **Fix.**
  - By the lane's rule (the recording wins over the tab), remove the 39 (`check1.json` → `drop_recommended`, or the
    CSV). List them in the record's Departures as "written, not played": 27 string-2 notes under the melody in the dyad runs
    and 12 melody notes.
  - Let the previous note on the same string ring on to the next pluck (the builder's offset rule already does this
    once the note is gone).
  - If the orchestrator keeps round 1's choice (keep such notes as `tab`), the scorer must report every tool with and
    without them. `gtr-eval notes` has no `conf` filter, so that means a second key file without the `tab` notes.
  - Either way, set `conf` from `check1.json` (`conf_check`).

### 2. One note sits 197 ms after it starts (#227, 102.510 s)

- **What the recording does.** No pluck at the key. The written pitch starts at 102.27-102.30 s, by a pull-off as the
  previous pitch on the string falls 27 dB: h2 +25 dB, h3 +30 dB. At the click at 102.499 (SuperFlux 0.53) and at the
  key, the written pitch only dips and comes back to its earlier level (+7 dB at most). Pictures:
  `frames/w_e.png` (lower panel), `nb_3.png`; `logs/erise2.txt`.
- **Effect.** A tool that finds this note is charged with a miss and an extra note.
- **Fix.** Move it to **102.313** (the SuperFlux peak 102.304 + 8.7 ms, the key's own convention). Add the move to the
  truth's `derivation.moved`. 102.510 is not a beat.

### 3. One note 46 ms before its pluck (#54, 25.554 s)

- **What the recording does.** The key sits on the finger noise that builds up before a soft pluck. The note's pitch
  rises at 25.565-25.58 s (h1 +24 dB), and the SuperFlux peak of the pluck is at 25.591. Pictures:
  `frames/z_early.png`, `nb_11.png`.
- **Fix.** Move it to **25.600** (the SuperFlux peak + 8.7 ms).

### 4. Eleven onsets on the early side (doubts, all within 50 ms)

- **What.** Nine events (10 heard notes) sit 11-27 ms before the SuperFlux peak of their pluck, so 20-35 ms before the
  key's own convention.
  Over the 278 events the key is a median 8.7 ms after the SuperFlux peak, p10-p90 +2.9 to +11.6 ms. All nine are soft
  plucks preceded by a slow build-up of finger noise, and the key marks the first rise of the pitch.
  - Pictures: `frames/z_early.png`, `z_early2.png`, `nb_11.png`.
  - The suggested times are the SuperFlux peak + 8.7 ms:

  | notes | key (s) | suggested (s) | early by |
  |---|---|---|---|
  | #1 | 0.9056 | 0.9346 | 29 ms |
  | #17, #18 | 9.1777 | 9.2067 | 29 ms |
  | #86 (and #85, not heard) | 41.9062 | 41.941 | 35 ms |
  | #99 | 45.8942 | 45.9204 | 26 ms |
  | #114 | 54.0502 | 54.0793 | 29 ms |
  | #124 | 59.0193 | 59.0425 | 23 ms |
  | #192 | 87.8295 | 87.8556 | 26 ms |
  | #212 (and #211, not heard) | 97.5586 | 97.5906 | 32 ms |
  | #283 (a beat) | 127.4601 | 127.4804 | 20 ms |
- **#42 (19.499 s).** The note's pitch starts at about 19.29 s, when the previous note's finger is lifted (h2 +17 dB).
  The builder's DP had it there (19.3306). At the key there is only a weak rise (+10 dB) inside the beating of the
  ringing string. A tool will most likely find the earlier start. Suggested: 19.325 (SuperFlux peak 19.316 + 8.7 ms;
  `frames/w_206.png`).
- **Fix.** Low priority: all are inside 50 ms. Move them to the suggested times for one consistent convention, or
  leave them and name them in the record.

### 5. The left hand sounds the next pitch before 23 plucks (a known uncertainty; no fix needed)

- **What.** In 23 heard melody notes, the pitch first sounds 114-214 ms before the key. It comes from a pull-off from the
  fret above or a hammer-on from below; then the note is plucked at the key. The narrow-band h2/h3 step is >= 12 dB at
  both times (`check1/bin/erise2.py`, `logs/erise2.txt`). The notes: #3, 22, 29, 56, 75, 79, 90, 103, 104, 112, 126,
  142, 146, 149, 153, 157, 164, 202, 216, 223, 245, 258, 303.
- **In the key.** The key marks the pluck, as its record says. In #56, #79, #142, #146 and #153 the early sounding is as
  strong as the pluck (within 2 dB).
- **Effect.** A tool that reports the early sounding is charged with a miss and an extra note.
- **Fix.** Give the record's "What remains uncertain" this count, so the scorer can sort invented notes of this kind.

### 6. Small

- **The record's counts** of `conf` (300/14), its "13 of the 14 are string-2 dyad notes" paragraph and the Checks
  table's `conf` calibration need updating after problem 1.
- **Taps.** None are needed. The strongest clicks (SuperFlux >= 1.0 at 31.489, 62.978 and 95.457 s, 110-120 ms before
  a pluck) carry no pitch (`frames/z_31_95.png`). They are worth naming as known non-note events for the film.

## What holds up

- **Schema and side files** (`check1/bin/check_schema.py` → `out/schema.json`, `bin/tabtxt.py`).
  - Every key is present. The wav is 6,577,191 frames = 149.142653 s = `duration_s`.
  - No duplicates, no same-pitch pair within 30 ms, no overlap on one string. pitch = tuning + capo + fret for 314/314.
  - The beats rise strictly, with a downbeat every 4 beats. The chords cover 0-149.1427 s with no gap.
  - `notes.csv`, `beats.txt` and `chords.lab` are identical to the JSON. `.mid` onsets are within 2.3 ms.
  - `tab.txt` has the same (bar, string, fret) multiset in all 36 bars, and its bar times equal the downbeats within
    0.4 ms.
- **Pitches.** Every heard note sounds its written pitch: its harmonics are among the new spectral peaks within +-30 c.
  - The pitch-neighbour test (`bin/nbspec.py`) flags only 7 heard notes. In 6 of them the written pitch's own h1 is
    among the new peaks (`logs/neighbour_peaks.txt`). The 7th, #69, is a soft note whose h1 rises 10 dB
    (`frames/nl_69.png`).
  - The neighbour's rise is in the upper partials, lifted by the pluck transient.
  - No note is played at another pitch than written.
- **Tuning** (`check1/logs/cents.txt`). +1.3 c over 509 partials that rise at least 15 dB (IQR -0.6 to +3.0). By
  string: s1 +1.5, s2 +0.9, s4 -0.8, s5 +2.5, s6 -5.1 c (12 partials, IQR -19 to -1). The key's +2 c holds within
  3 c except string 6.
- **Timing of the heard notes.**
  - SuperFlux finds a detection within 50 ms of 0.986 of the 278 events (0.982 within 30 ms), a median 8.7 ms before
    the key (p10-p90 -11.6 to -2.9 ms).
  - The unique-partial onset (`bin/ponset.py`) of the 216 notes with a clear rise is a median 13.2 ms before the key;
    0.986 of them are within 30 ms.
  - **The builder's moves.** Its 10 contact-peak moves sit on the main flux peak. Its 2 re-pluck moves are right: the
    clicks at 31.489 and 95.457 carry no pitch, and the pitch rises at the later pluck (`frames/z_31_95.png`). Of its 9
    "pitch begins" moves, 3 are right (7.175, 98.650, 106.365), 1 is doubtful (19.499, problem 4) and 5 moved notes that
    are not played (problem 1).
- **Bass.** All 36 bass notes are heard on time. Re-plucks of a ringing open string show the thumb's damping dip, then
  +12 to +25 dB (`frames/nl_3.png`, `nb_6.png`).
- **Form.** The heard notes and the bass pattern fall where the 278-event form wants them: verse 2x, chorus 2x, end.
- **Notes heard but missing: none found.** 129 SuperFlux detections have no key onset within 50 ms (`logs/missing.txt`).
  - 104 lie 50-200 ms before a key onset: clicks, the left hand sounding the next pitch early (problem 5), or a brief
    sharpening of a note as its finger leaves the string, seen as a pitch a semitone above.
  - 9 lie 50-200 ms after a key onset; 16 are isolated and weak.
  - When a finger leaves string 2 before a string-1 note, the string does not sound until it is plucked: nothing rises at
    its partials (checked at three such places; `frames/w_ds4.png`).

## Doubts

- **Very soft re-plucks.** A re-pluck that adds less than about 5 dB to a string already ringing cannot be seen. A few of
  problem 1's 27 string-2 notes could hold one. Even so, no tool could find them.
- **The video.** One look at the fretting hand at 29.9-31.2 s (`frames/vid/sheet_g30.png`) shows the hand change shape
  between 30.45 and 30.70 s. At this size it cannot show which finger is on which string, so it settles nothing.
- **Not re-checked:** offsets (a rule in the key), the derived chords and key, and the beats beyond their onsets.

## Re-check after the repair

1. Apply problem 1 (remove the 39, or mark them as the orchestrator decides) and problems 2-3 (and 4 if wanted).
   Rebuild the side files and run `gtr-eval check-truth`.
2. Run `check1/bin/onsets.py`, `run_feats.sh` and `bin/nbnote.py` on the repaired key, then `bin/verdicts.py`, with
   `RETIME` and `visual.tsv` emptied of fixed notes. Expect no note judged `tab` other than any kept on purpose, and no
   event more than 11 ms before its SuperFlux peak.
3. Recount the record's `conf`, Departures and "What remains uncertain".
