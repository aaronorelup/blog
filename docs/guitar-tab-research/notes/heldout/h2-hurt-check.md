# Independent check of the held-out key `h2-hurt` (*Hurt*, AcousticTrench, nylon, standard tuning, no capo)

Checked 2026-12-08 by lane K's check agent (`k-check-other`), which did not build the key. Nothing in
`/home/user/gtv/truth/h2-hurt/` was changed. Key checked: `h2-hurt.truth.json`, SHA-256 `39b08b7adcd8...` (329 notes).
The per-note verdicts and the `conf` I set are in `/home/user/gtv/work/heldout-other/check1.json` (per note: `index`,
`verdict`, `conf`, `evidence`, and `proposed_onset` or `proposed` where I propose a fix; plus `missing_notes` and
`weaker_candidates`). Scripts, logs, outputs and pictures: `/home/user/gtv/work/heldout-other/check1/` (`bin/`, `logs/`,
`out/`, `frames/`, `PROGRESS.md`). Every number below comes from a file named next to it.

**After this check** (2026-12-08): the key was repaired (`h2-hurt.md`, Repairs), audited (`h2-hurt-audit.md`) and
finished (`h2-hurt.md`, Final key). Under the public-record rule for this key (`h2-hurt.md`, top), `k-finish-other`
replaced the pitches, frets and frequencies in this record by index, time, bar, voice or string; no number or verdict
changed. The wording before is kept off git.

**No note transcriber was run, in any step.** The evidence is my own: a 2-11 kHz attack envelope, STFT levels at each
note's own partials (23, 46 and 93 ms windows) against its semitone neighbours, long-window peak lists before and after a
time (65536-point FFT), the frequency of the strongest peak in a band over time, CQT and log-frequency spectrogram
pictures, and my eyes. Round 1's boats-check scripts (`heldout-newplayer/check1/bin/`) were copied and retargeted, never
edited in place; the new scripts say what they do in their first lines. The builder's record was read; its outputs
(`key/`) were not used as inputs (I opened `key/out/final.json` once to see how two bar-1 onsets were found; no value
from it is used). Nothing under `notes/round2/` beyond `PLAN.md` or under `notes/runs/` was read.

**Verdict.** The reading of the page holds: my own reading of all 31 bars from the PDF matches the key note for note
(string, fret, position, 53 ghost flags, 6 pull-offs, 5 slides). The tuning and most onsets hold. **But the key is not yet
the notes as played.** Four things move scores, the largest first:
- **one bar line is misplaced:** the last note of bar 7 and the four notes of the bar 8 downbeat sit 145-345 ms from
  their sounds (5 notes), and two more single notes (the bar 11 downbeat bass, the last roll's top note) are 57-74 ms
  off;
- **slides are keyed at the target pitch from the pluck:** at bar 13 the pluck sounds a semitone below the written note
  for ~100 ms, at bar 15 the bass sounds two semitones low for 70-100 ms (twice), and at bars 8 and 12 string 2 is
  plucked two frets below the written note and glides up to it;
- **one written note is played at another pitch:** bar 10 pos 1.5 is played two frets higher on its string;
- **6 plucked sounds are missing** (a string-4 re-strike and the 5 slide starts above).

A transcription that matched the recording exactly as this check reads it would score **onset F1 95.2** against the
current key (P 94.3, R 96.0; 13 key notes unmatched, 19 of its notes unmatched; `out/asplayed_vs_key.json`), so the
key as it stands would cap round 2's target (95-98) on this song. I would also change 13 `conf` values.

## Counts

| what | result | file |
|---|---|---|
| `gtr-eval check-truth` 0.12.1 | **3413 checks, 0 mismatches** | `out/check_truth.json` |
| my schema check | pitch = tuning + fret for 329/329; sorted; no duplicate (onset, pitch) or (onset, string); no overlap on one string; beats rise strictly, downbeat every 4th beat; 46 chord segments cover 0-92.95 s with no gap; `notes.csv` (329), `beats.txt` (124, 31 beat-1), `chords.lab` (46) equal the JSON. Shortest note #58 (20 ms, a result of Problem 1); 23 notes ring longer than 2 s (let ring) | `out/schema.json` |
| my reading of the page (300 dpi, all 8 systems) | = the key's `tab.txt` in every bar | `frames/sys*_*.png` |
| this check's `conf` | **tab+audio 284, tab 42, audio 3** (the key: 285 / 41 / 3); 13 changes (Problem 5) | `check1.json` |
| verdicts | ok 236, ok-weak 39 (by eye), not-confirmed 40, mistimed 7, mistimed-doubt 3, slide-in 3, wrong-pitch 1 | `check1.json` |
| round 1's rule (lw >= 3 or spec >= 4 or pres + step + attack) | passes 240 of 329 key notes; null: the same pitch 0.25 s away 0.148, the semitone neighbour at the onset 0.102 | `logs/verdict.log` |
| re-pluck test (dip-and-rise of the note's own partials >= 6 dB, >= 3 dB over the neighbours, an attack within 30 ms) | passes 135 key notes, null 0.018; adds 12 of the 89 the rule fails | `logs/repluck.log` |
| by eye (partial-level grids) | 36 of the 46 key `tab+audio` notes both tests fail are heard (mostly ghost notes and bass re-plucks: a dip as the finger lands, then a rise) | `frames/g_conf0-3.png` |
| onsets against my >= 10 dB attacks | 272 notes have one within 80 ms; key minus attack median +0.5 ms (p10 -16.7, p90 +32.2); 143 within 5 ms, 193 within 15 ms (rolls have several attacks each) | `logs/timing.log` |
| notes whose sound is > 50 ms from the key onset | **7** (Problem 1, 2); 3 more at 50-100 ms but less clear (Doubts) | `check1.json` |
| missing plucked sounds | **6** proposed (Problems 3, 4); 5 weaker candidates listed | `logs/pitchscan.log`, `logs/candlevel.log` |
| tuning | **-0.3 cents** median over 203 notes (IQR -2.2 to +1.5; partials 1-4 each within 1.1 c of 0); `librosa.estimate_tuning` -6; the key says -5 (Problem 6) | `logs/tuning.log` |

## Problems (largest first)

### 1. Bar 7 pos 3.5 and the bar 8 downbeat are misplaced (5 notes, 145-345 ms)

The key puts the last note of bar 7 on a click and the bar 8 roll on that note's sound.

| # | note | key s | sound s | evidence (`frames/t_2066.png`, `t_bar8z.png`, `t_2135.png`, `s_08.png`, `logs` of `bin/peaks.py`) |
|---|---|---|---|---|
| 56 | bar 7 pos 3.5, string 1 | 20.745 | **21.086** | 20.745 is a broadband click (2-11 kHz +40 dB for ~60 ms; the note's partials rise no more than their semitone neighbours). From the attack at 21.085 its harmonic series sounds (the fundamental +12 dB, partials 2-15 +32 to +53 dB, 21.12-21.27 against 20.85-21.05) and rings bright to ~21.3. Pos 3.5 of a 2.6 s bar from 18.756 falls at ~21.0 |
| 58 | bar 8 downbeat, bass (string 5) | 21.088 | **21.352** | its fundamental (93 ms window) and partials 7, 9 rise 21.345-21.37, with the attack at 21.352 (broadband +21.8 dB); the previous bass note still dominates the bass band until ~21.3 |
| 57 | bar 8 downbeat, string 3 | 21.081 | **21.355** | its free partials 3, 5, 7 rise 21.345-21.37; at 21.08-21.27 it is 30 dB under its later level |
| 59 | bar 8 downbeat, string 2 | 21.088 | **21.407** | its fundamental steps up at 21.40-21.42, with the attack at 21.407 (19.4 dB) |
| 60 | bar 8 downbeat, string 1 | 21.328 | **21.473** | 21.328 is the roll's first click (21.330); its partials 1-3 step up 8-10 dB at 21.47-21.48 with the attacks 21.473-21.505; my pitch scan finds an onset of its pitch at 21.476 |

- **Effect.** 5 misses and 5 invented notes for any tool that hears the recording, 1.5 % of the key each way. The bar 8
  downbeat (`downbeats[7]` = 21.081), its beat and the chord boundary are 0.27 s early with it, and #58's 20 ms offset
  comes from the same error.
- **How it was found.** Bar-by-bar log-frequency spectrograms with the key drawn on (`frames/s_bar01-31.png`), then
  partial traces with 23 ms windows. The builder's checks look 25-100 ms around each onset; here the sounds are 145-345 ms
  away, beyond that reach.
- **Fix.** Move the five onsets to the times above (the roll is upward: strings 5 and 3 together, then string 2, then
  string 1), move the bar 8 downbeat and its beats with them, and redo the offsets of these notes and of #56. `conf`
  stays `tab+audio` (heard at the new times). Then re-run check-truth and the render check.

### 2. Two more onsets are 57-74 ms off

| # | note | key s | sound s | evidence |
|---|---|---|---|---|
| 85 | bar 11 downbeat, bass (string 5) | 29.231 | **29.288** | 29.231 is before the first attack (29.248). Its fundamental dips at 29.25-29.28 (the thumb on the ringing string) and rises 29.29-29.33, with the attack at 29.288 where #86 is keyed (`t_2920.png`) |
| 328 | last roll, top note (string 3) | 82.555 | **82.481** | its fundamental rises from -35 to -13 dB at 82.465-82.52 at the attacks 82.481/82.488; nothing new at 82.555 (`t_8245.png`). The key has it as `tab` and set by eye |

- **Effect.** 2 misses and 2 invented notes at a 50 ms window.
- **Fix.** Move both, set #328 to `tab+audio`, and move the bar 11 downbeat (29.231) to 29.288.

### 3. Slides are keyed at the written pitch from the pluck; the pluck sounds another pitch

The written slide-in marks are played as audible slides from a lower fret, and the bass slides into two notes that
have no mark. Round 1's september key keyed slide targets at the arrival; this key keys the target at the pluck.

| where | key | as played | evidence |
|---|---|---|---|
| bar 13 pos 2.5 (#112, `slide_in`) | the written note at 36.245 | **one fret lower (string 3) at 36.245**, the written note arrives ~36.35 | the lower pitch at -3 c, +39.5 dB (its partials 2 and 3 +47, +41) in 36.26-36.33; the written pitch +11.5 dB only in 36.36-36.50; partial 2 reads -118, -109, -102, -131 c, then -5 c at +120 ms (`s_3620.png`, `logs/slidescan.log`). The pluck's level is 12.8 dB over the median key note |
| bar 15 pos 0 (#126) | the written note at 39.782 | **two frets lower (string 6) at 39.782**, the written note arrives ~39.90 | the bass peak sits two semitones low from 39.79 to 39.87 and glides through the semitone between to the written pitch by 39.92 (`bin/bandpeak.py`, `t_3978.png`); the lower pitch +19.6 dB in 39.80-39.86 |
| bar 15 pos 3 (#130) | the written note at 41.800 | **two frets lower at 41.800**, the written note arrives ~41.87 | the bass peak two semitones low at 41.82-41.84 although the written pitch rang before; the written pitch from ~41.90 |
| bar 8 pos 3.5 (#68, unison) | one note on string 1 at 23.586 | the string-1 note **and string 2 two frets lower** at 23.586; string 2 reaches the written pitch ~23.72-23.77 | the lower pitch's partials 1 and 2 +9.6 and +25.5 dB in 23.60-23.70; a glide trace a semitone above its partial 2; partial 1 at -197 c for 120 ms (`s_2360.png`, `t_2360.png`) |
| bar 12 pos 3.5 (#107, unison) | one note at 34.206 | the string-1 note **and string 2 two frets lower** at 34.206; string 2 reaches the written pitch ~34.37-34.40 | the lower pitch's partial 2 +25.4 dB, the semitone above it +19 in 34.22-34.34, the glide visible to ~34.38 (`s_3410.png`) |

- **The builder's record says the opposite** for the unisons ("no glide ... is seen, the pitch appears at
  once") and for bar 13 ("heard as a fresh ... attack, not as a glide"). In bars 8, 12 and 13 the glide is plain in
  long-window peak lists and in the 93 ms spectrogram. Bar 6's unison (#51) shows only a faint glide trace a semitone below
  its partial 2 after 18.47 s (+22.5 dB from -91 dB, against that partial at -28 dB) and the note rises at the key
  onset; I leave it as one note.
- **Effect.** As keyed, a tool that hears the bar 13 and bar 15 plucks is charged 1 miss and 1 invented note each (6
  errors), and the two string-2 plucks of bars 8 and 12 are invented notes (2 more).
- **Fix.** Key the slides as played, as round 1's september key did: at each pluck the sounding pitch (`audio`, the fret
  it implies: one or two frets below the written one), and the written note at its arrival with `"legato": "slide"`
  (#112 ~36.35, #126 ~39.90, #130 ~41.87). For the unisons keep the string-1 note at the pluck and add the string-2
  pluck; the string-2 arrival is a second sounding of a pitch already ringing, which a tool may or may not report:
  either add it as `audio` or list it in a mask.
- **A general tendency, not a fix:** most onsets of that string-6 note start about a semitone low for 40-60 ms before
  settling (`bin/bandpeak.py` on 9 of them; the other bass notes measured the same way start on pitch), so the player
  slides into them from one fret below. Only #126 and #130 stay low long enough (70-100 ms) to read as another note.

### 4. Bar 10 pos 1.5 is played two frets higher on string 3 than written

- **Evidence.** In 27.60-27.75 against 27.35-27.50: the played pitch's partials 1, 2 and 4 +17.7, +19.0 and +13.0 dB,
  the next written note (#81) +16.1, while the written pitch falls (its partial 2 -30 dB). The played pitch rises 23 dB
  at 27.582 (`cg_1.png`). Applied at the onset, round 1's rule passes the played pitch on every test (lw 8.2, pres 11.6,
  spec 6.3 dB) and fails the written one on every test (lw -20.6, spec -5.3) (`logs/altpitch.log`). Bars 4 and 6 at the
  same place sound the note as written.
- **The record says** "No written note was found played at another pitch". The key has #80 as `tab`, so it was seen as
  not heard, but not as replaced.
- **Fix.** Change #80 to the played pitch and fret (same string), onset 27.582, `conf` `audio`, and record it under
  Departures.

### 5. Six plucked sounds are missing (with the slide starts of Problem 3)

| time s | string | what | level vs the median key note | evidence |
|---|---|---|---|---|
| 24.565 | 4 | the written note #70 (24.285) struck again, 80 ms before the bar 9 chord (pos 1) | -5.8 dB | fundamental +10.6 dB, partials 3, 5 and 7 +17.6, +18.2 and +16.7 (24.57-24.64 against 24.40-24.54); own partials step 12 dB (`t_2440.png`, `cg_1.png`) |
| 23.586 | 2 | slide start, bar 8 | -2.2 dB | Problem 3 |
| 34.206 | 2 | slide start, bar 12 | -3.8 dB | Problem 3 |
| 36.245 | 3 | slide start, bar 13 | +12.8 dB | Problem 3 |
| 39.782 | 6 | slide start, bar 15 | -5.1 dB (fundamental +2.3 dB over the median bass note) | Problem 3 |
| 41.800 | 6 | slide start, bar 15 | -8.7 dB (fundamental +9.0 dB) | Problem 3 |

- For scale: the key's own added notes measure +1.0 (#40), -19.8 (#129) and -27.0 dB (#314) on the same scale
  (`logs/candlevel.log`); all six are louder than two of them.
- **How I found them.** `bin/pitchscan.py` lists every pitch 40-84 whose resolved partials rise >= 6 dB more than its
  semitone neighbours' where the key has no note of that pitch within 80 ms, dropping octave and twelfth artefacts of
  nearby key notes; 89 candidates, which I sorted by level and looked at (`logs/pitchscan.log`, `frames/cg_1.png`). The
  slide starts came from the spectrogram pass and `bin/slidescan.py`; the string-4 re-strike from the spectrogram pass and
  `bin/latescan.py` (#70's partials rise 23 dB again 316 ms after its onset, 8 dB more than their neighbours).
- **Weaker candidates, not proposed** (`check1.json` `weaker_candidates`): a string-6 sound at ~70.86 s in bar 26
  pos 3 (a bass peak decaying over 150 ms, fundamental -5.5 dB under the median bass note; not in the tab, worth a
  look); a left-hand sound at ~20.66 s (fundamental only, -20.8 dB, no attack); the two slide arrivals on string 2
  (Problem 3); a candidate at 7.457 s whose rise is matched by its neighbours.
- **Fix.** Add the six as `conf: "audio"` with the strings above, voice `chord` (the two string-6 plucks `bass`), then re-run
  check-truth.

### 6. `conf`: 13 changes

| # | time s | note | key | mine | why (`check1.json` has each note's numbers) |
|---|---|---|---|---|---|
| 70 | 24.285 | string 4 | tab | tab+audio | fundamental +20.7 dB, partial 3 +12 dB; the fundamental rises 24.29-24.33 |
| 55 | 19.428 | string 2 | tab | tab+audio | free partials 5-9 rise ~5 dB over flat neighbours; rule passes (LS) |
| 308 | 77.404 | string 6 | tab | tab+audio | dips at 77.40, rises 77.41-77.47; rule passes (L) |
| 323 | 80.308 | string 2 | tab | tab+audio | re-pluck: dips at 80.31, rises 80.33-80.37 |
| 178 | 51.974 | ghost note | tab | tab+audio | heard at ~52.03 (Doubts) |
| 328 | 82.555 | last roll, top note | tab | tab+audio | heard at 82.481 (Problem 2) |
| 82 | 27.989 | string 4 | tab+audio | tab | its fundamental falls steadily through the onset; every test fails |
| 110 | 35.174 | string 2 | tab+audio | tab | partials flat (the same pitch from bar 12 still rings) |
| 133, 184 | 42.478, 52.986 | octaves over the bass | tab+audio | tab | octave notes: only partials 8 and 10 free, no specific rise |
| 200, 230 | 55.896, 61.879 | ghost notes (string 3) | tab+audio | tab | own partials flat or decaying |
| 115 | 37.052 | bass, bar 14 downbeat | tab+audio | tab | its pitch sounds only from ~37.15 (Doubts) |

- **I agree with the key on the other 35 `tab` notes**, including 6 that round 1's rule passes by a small margin but my
  pictures do not support (#33, #72, #87, #97, #149, #205: octave notes and partials shared with a lower note).
- **I agree with 36 `tab+audio` notes that both my tests fail**, after looking at each (`frames/g_conf0-3.png`): ghost
  notes and bass re-plucks where the partials dip as the finger lands and rise 10-25 dB within 20-60 ms.
- The key's three `audio` notes are heard (#40 at 15.985, #129 at 41.800, #314 at 78.765; `frames/g_added.png`).
  (After this check, the audit found #129 and #314 not in the recording, and both were deleted: `h2-hurt.md`, Final
  key.)

### 7. Small: the tuning offset

The key's `tuning_offset_cents` -5 is `librosa.estimate_tuning`'s number. Measured note by note (partials 1-4 of 203
notes, 0.25 s windows from 60 ms after each onset), the recording sits at **-0.3 cents** (IQR -2.2 to +1.5; partial 1
+0.8, 2 -0.6, 3 -1.1, 4 -0.1). It changes no note at a 50-cent tolerance. **Fix:** set 0 (or -1), or keep -5 and say
which method gave it.

## Doubts (not counted as problems)

- **Three onsets 50-100 ms off, less clear:**
  - #178 (bar 19 pos 2.5 ghost note): its fundamental rises at ~52.03, +55 ms;
  - #238 (bar 24 downbeat bass): rises at ~63.50, 50 ms before the key and before the roll's two upper notes at 63.523;
  - #115/#116 (bar 14 downbeat, the bass and the note above it): the bass band at 37.05-37.13 peaks a few semitones
    below the bass note, and both notes rise only at ~37.15-37.18 (`t_3700.png`). Perhaps another slide into the bass
    note. I set #115 to `tab`.
- **Roll spacing.** Some rolls are keyed at exactly even spacing (bar 1: 3.4955, 3.5975, 3.6995; bar 11 pos 1: 29.897,
  30.001, 30.103), which looks like a default rather than three measured plucks. Where I could time them (bar 11 pos 1)
  the lower two notes sit on their rises, but the top note at 30.103 has no attack and its own rise is not clear; it
  may be with the middle one at ~30.0.
- **Octave notes** (an octave over a lower note) have no free partial and were judged by eye or left `tab`.
- **The bar 14 slide out** glides down several semitones over 38.9-39.15 s; a tool may report notes in
  the glide. Not a key error.
- **Not re-checked:** the cut, the time base and the rights note (fetch part of the record); offsets (a rule); voices,
  chords and key beyond the downbeats named above.

## How each part was checked

- **Page:** my own 300 dpi render of the PDF, 8 systems in halves (`frames/sys*_*.png`), read bar by bar from notation
  and TAB against the key's `tab.txt`.
- **Attacks** (`bin/attacks.py`): local maxima of the 4.4 ms slope of a 2-11 kHz envelope (5.8 ms window, 0.73 ms hop),
  >= 4 dB slope, >= 6 dB total rise; 2053 attacks, 849 >= 10 dB.
- **Per-note pitch:** round 1's measures and rule unchanged (`bin/notecheck2.py`, `lwcheck.py`, `verdict.py`), plus the
  re-pluck test (`bin/repluck.py`), then grids of partial traces for every note either test fails and for every note
  with a timing flag (`bin/grid.py`, `frames/g_*.png`).
- **Timing:** onsets against attacks (`bin/timing.py`); the largest own-partial rise within 0.4 s (`bin/latescan.py`,
  `bin/ownrise.py`); a spectrogram of every bar with the key drawn on (`bin/specpic.py`, `frames/s_bar*.png`); zooms
  (`bin/notepic.py`, `frames/t_*.png`).
- **Pitch at the start of notes:** `bin/slidescan.py` (partial 1 or 2, 46 ms windows from +30 to +160 ms),
  `bin/basstrack.py` and `bin/bandpeak.py` (the bass fundamental's peak every 10-15 ms, 93 ms windows), `bin/peaks.py`
  (65536-point peak lists of a window against an earlier one).
- **Missing notes:** `bin/pitchscan.py`, `bin/altpitch.py` (neighbouring pitches where a written note fails),
  `bin/candlevel.py` (levels against the median key note).
- **Ceiling:** `out/asplayed_notes.csv` (the key with every fix above applied, the six missing notes added) scored
  against the current key with `gtr-eval notes` (`--no-ledger`): onset F1 0.952 (`out/asplayed_vs_key.json`).
