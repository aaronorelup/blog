# Audit of the held-out key `h2-rise` (*Rise*, Gareth Evans, D A D G B E + capo 4)

Audited 2026-12-08 by lane K's audit agent (`k-audit-steel`). This agent built neither the key, nor the check, nor the
repair. Nothing in `/home/user/gtv/truth/h2-rise/` or `/home/user/gtv/songs/h2-rise/` was changed.

**After the audit** (2026-12-08, lane K's finish agent): the two text fixes of item 6 and the nits are made, and the
decision on the four roll doubts is recorded, in [h2-rise.md, Final key (after the audit)](h2-rise.md#final-key-after-the-audit).
The final key is SHA-256 `e8021e842479...`, with the same notes as the key audited here. The training-set check owed
in item 7 is [h2-trainsets.md](h2-trainsets.md). For the public-record rule (the tab is sold), the bass pitches of the
roll controls, one open-string hypothesis, the strings at bar 57 and the derived chord names were taken out of this
record. No finding changed.

- **Key audited:** `h2-rise.truth.json`, SHA-256 `587cf71e1be4...` (640 notes, 131 taps), the repaired key that
  `h2-rise.md` describes in [Repairs](h2-rise.md#repairs). A snapshot is in the work folder
  (`out/h2-rise.truth.audited.json`). The variant `h2-rise.without-roll-doubts.json` (`19e13e31d520...`, 636 notes) was
  audited with it.
- **Work folder** (not in git): `/home/user/gtv/work/heldout-steel/audit/` (`bin/`, `logs/`, `out/`, `frames/`,
  `PROGRESS.md`). Every number below comes from a file named next to it. Scripts were copied from round 1's
  `heldout-closer/audit/bin/` and changed for this song, never edited in place there.
- **Runs** (`gtr-run`, lane notes2/heldout, 2 cores each):
  - r1899: FluidSynth render of the key and the time-0 test, 12 s;
  - r1909: tuning and capo, 1.4 s, after an 820 s wait for a slot;
  - r1913: the repair's `run_all.sh` again, from a copy, 38 s.
  - The other scripts each took a few seconds.

**No note transcriber was run at any step of this audit.** The evidence is:
- onset envelopes and peak picking on the raw recording, and the check's own SuperFlux and HFC onset lists;
- a FluidSynth rendering of the key;
- STFT energy at each note's own partials, at its key time;
- CQT pictures, frames of the video, and my eyes.

## Verdict

| item | result |
|---|---|
| 1. Files exist and match the schema (`gtr-eval check-truth`) | **PASS** |
| 2. The WAV's time 0 and the key's time 0 agree | **PASS** |
| 3. Tuning and capo | **PASS** |
| 4. 40 random notes heard at their partials | **PASS** |
| 5. No note transcriber's output was used | **PASS** |
| 6. The record states counts the files reproduce | **FAIL** (two numbers; everything else reproduces) |
| 7. Rights note and credit line present | **PASS** |
| 8. Nothing private in the repo record | **PASS** |

**The key is fit for scoring.** Two text fixes are needed (item 6). Neither changes a note time, pitch or `conf`:
- `h2-rise.truth.json`, `derivation.departures[0]`, ends "47 notes are not confirmed by a pitch rise: conf tab". The
  repaired key has **37** `tab` notes. Change "47" to "37 (conf from the independent check)".
- `h2-rise.md` (The key, Counts, "Timing figures", and Departures, "Chord notes struck apart") and the same key
  `departures` entry say **5** chord notes are struck apart from their event, one of them bar 57's downbeat (35 ms
  after the rest).
  - The files give **4**. In both builds the four notes of bar 57's downbeat share one time, 130.1188 s: Method 6's
    "early bump" step moved the lower three notes onto the top note's attack.
  - Measured here, the lower notes start about 20 ms before that time (item 4). That is inside 50 ms.
  - Fix: say 4, and that bar 57's downbeat sits on its top note, the lower notes about 20 ms earlier.

**The four roll doubts.** The repair left them for the audit (section [The roll notes](#the-roll-notes-the-8-moves-and-the-4-doubts)).
- No test here separates the two times for #46, #473 and #482. They stay as they are.
- #28 leans to its alternative time.
- Scoring with and without them, as the repair set up, covers all four.

## 1. Files and schema: PASS

- **`gtr-eval check-truth`** (0.12.1):
  - the key: **6,639 checks, 0 mismatches**: 640 notes (melody 341, bass 204, chord 95), 321 beats, 80 downbeats,
    104 chords, 131 taps;
  - the variant: **6,599 checks, 0 mismatches**, 636 notes (`out/check_truth_*.json`).
- **Schema against `capo.truth.json`**, my own script (`bin/schema_audit.py`, `out/schema_audit.json`,
  `logs/schema_audit.log`): all checks pass.
  - The same top-level keys and types, the same `source` keys, and every `derivation` key of capo's.
  - Every note has capo's 8 note keys. The extra keys are `legato` (12) and `unison` (3); `check-truth` ignores them.
  - Pitch = `tuning_midi[6 - string]` + capo + fret holds for 640 of 640 notes and for the 3 `unison` entries.
  - Notes are sorted and inside the audio. They last 0.112-2.000 s.
  - No duplicate (onset, pitch). **No overlap on a string**: the check's Problem 3 is fixed.
  - `conf` counts equal `derivation.conf_counts` (603 / 37 / 0).
  - Beats rise strictly, and the downbeats are every 4th beat from the 2nd (bar 1 is a pickup: first beat 0.139 s,
    first downbeat 0.755 s). The chords cover 0-189.781 s with no gap. Taps are sorted and inside the audio.
  - `scored_range` is [0, 189.78102]; `audio` is `h2-rise.wav`, 44,100 Hz, 2 channels.
- **Side files** against the JSON (`--no-ledger`, `out/side_*.json`):

  | file | result |
  |---|---|
  | `h2-rise.notes.csv` | onset and onset+offset F1 1.0; as a tab, 640 of 640 same string and fret |
  | `h2-rise.mid` | onset F1 1.0, onset+offset 0.972 |
  | `h2-rise.tab.txt` (`tab`, with or without `--ignore-time`) | 643 drawn heads (the 3 unisons drawn on both strings); 635 of the 640 notes matched, all 635 on the same string and fret. The 5 unmatched are rolled upper notes drawn on the grid, as the record says |
  | `h2-rise.beats.txt`, `h2-rise.chords.lab` | F 1.0; every chord score 1.0 |
  | `h2-rise.conf-levels.csv` | 640 rows equal to the JSON (onset, pitch, `conf`) |

- **The variant** equals the key in every field but `notes`, `what`, `title` and `derivation`. Its notes are the key's
  without #28, #46, #473 and #482 (`out/counts_h2.json`).
- **Audio and video** (`ffprobe`, `logs/ffprobe.log`). The SHA-256 prefixes equal the record's.

  | file | what it is |
  |---|---|
  | `h2-rise.wav` | PCM s16le, 44.1 kHz, stereo, 8,369,343 samples = 189.781 s |
  | `h2-rise.mono.wav` | the same length; equal to the mean of the stereo channels within 1 LSB |
  | `h2-rise.mp4` | H.264 1920x470, 9,490 frames, 50 fps; Opus audio |
  | `h2-rise.full.mp4` | H.264 1920x1080, otherwise the same |

  - The tags of both mp4s carry only encoder and handler names: no title, no URL, no description.
  - Frames of `h2-rise.mp4` at 0, 47, 95, 140 and 189.7 s show only the guitar and both hands: no tab strip, no logo,
    no banner (`frames/mp4_contact.png`). `h2-rise.full.mp4` shows the logo, the banner and the tab strip (same sheet).

## 2. Time 0: PASS

The key was rendered with FluidSynth (`tools/bin/notes2wav.py`, steel, program 25, on the key's own timeline, r1899).
The same onset envelope (log-mel flux, hop 128 = 2.9 ms) and the same peak picker were run on the rendering and on
`h2-rise.wav` (`bin/timezero.py`, `out/timezero_p25.json`).

| measure | result |
|---|---|
| whole-song cross-correlation of the two envelopes | recording **23.1 ms before** the rendering (correlation 0.64) |
| FluidSynth's own attack: rendering detections minus key onsets | median **+20.3 ms** (IQR +17.5..+23.2) |
| so the recording against the key's clock | **-2.8 ms** |
| per onset group (481 groups; 430 with a recording detection within 100 ms): nearest detection minus key onset | median **-2.9 ms** (one hop), IQR -5.8..-2.9, p10-p90 -8.7..0.0; **94.9 % within 50 ms**, 92.6 % within 30 ms |
| the same per quarter of the song | -2.9 / -2.9 / -2.9 / -2.9 ms |
| the cross-correlation in 17 windows of 20 s | -24.5 to -21.3 ms (median -23.4, IQR -24.0..-22.5); drift -0.6 ms per 100 s |
| a shift scan, -150 to +150 ms (share of groups with a recording detection within 25 ms) | flat at 0.81-0.83 from -24 to +16 ms, falling to 0.31 at -28 and 0.55 at +20: centred near -4 ms; 0.823 at 0 |
| recording minus rendering, per group | MAD 2.9 ms; 17 of 393 more than 30 ms from the median, 15 more than 50 ms |

**The groups that are off** (`logs/tz_outliers.log`):
- **8 are pairing slips.** The rendering's detection paired with the previous note of a roll or a quick figure
  (render minus key -32 to -52 ms), while the recording's detection is within 6 ms of the key.
- **2 are notes 35-41 ms after another note** (153.652 and 181.986 s). Both detectors pair them with that note's
  attack and have none of their own.
- **3 are soft bass notes with no detection of their own**, the nearest detection being the next note:
  - bar 5's and bar 13's downbeat basses (7.697 and 26.622 s);
  - bar 43's bass (97.152 s, one of the soft re-strikes of bars 43-47 the record names).

  Their own partials step at the key time (item 4: -23 and -21 ms with a 2048-point window, the same as lone notes).
- **The bar 11 roll bass and the bar 19 note** (21.867 s, 41.657 s): the recording's detection is 38-44 ms before
  the key time. The record and the check already list both.
  - The bar 11 bass's own partials step at the key time (-26 / -23 ms in the test of item 4, the lone-note bias).
    The detection is the click before it.
  - The bar 19 note is a re-strike of a ringing pitch. Its partials (all shared) dip about 50 ms before the key time
    and rise 40-45 ms before it (512-point window, `frames/ptrace_124_307_45.png`). Its attack is about 35-40 ms
    before the key time, where both of the check's detectors also put it. That is inside 50 ms, at the edge. It is one
    of the check's 7 detector suspects, which the record lists.
- **2 moved roll notes** (#268 at 82.937 s, #553 at 160.642 s): the envelope picker finds nothing at their new times.
  These soft middle plucks are what the check's HFC list catches (item 6 and the roll section).

**The WAV and the video** (`bin/wav_offset.py`, `out/wav_offset.json`; `logs/frame_map.log`):
- `h2-rise.wav` sample 0 = **22.992494 s of `audio.wav`**, the same at 1, 60, 120, 180 and 186 s (correlation
  0.9997-0.9999). That is the record's value.
- The audio of `h2-rise.mp4` and of `h2-rise.full.mp4`, decoded to 44.1 kHz, equals `h2-rise.wav` at offset 0
  (correlation 1.000 at 1, 95 and 186 s). It has the same length, 189.78102 s.
- Frames 1,000, 5,000 and 9,000 of `h2-rise.full.mp4` match `video.mkv` at 22.987 + 0.02 n s (mean grey-level
  difference 0.15-0.17, against 0.32 or more for the neighbouring frames). That is the record's frame mapping.

## 3. Tuning and capo: PASS

- **Stated:** the title card of `video.mkv` (frame at 15 s, `frames/mkv_title_15.png`) reads "Tuning DADGBE" and
  "Capo 4th Fret"; the archived description says the same. The key has `tuning_midi` 38 45 50 55 59 64 and `capo` 4.
- **Seen:** at 188 s of `h2-rise.mp4` (`frames/capo_zoom_188.png`) the capo sits behind a fret wire. The space next to
  it on the body side has the double inlay (fret 5), so the capo is on fret 4.
  - The wound strings (bronze) are the top four rows and the plain strings the bottom two: string 6 is the top edge of
    the neck, as the record says.
- **Heard, at the key's own note times** (`bin/tuning_capo.py`, r1909, `out/tuning_capo.json`). For each note I
  measured the power added at partials 1-6 of its pitch, against the pitch each other reading gives for the same
  string and fret. An alternative is compared only when its pitch class is not sounding in the key.

  | the key's reading against | key pitch louder |
  |---|---|
  | capo 3 (every pitch -1) | **93.4 %** (581 of 622); strings 1-5: 97.6-100 % |
  | capo 5 (+1) | **89.5 %** (557 of 622); strings 1-4: 98.6-100 % |
  | no capo (-4) | **93.2 %** (482 of 517) |
  | standard tuning on string 6 (E: +2) | 93.8 % (91 of 97) |
  | D A D G A D (string 2 as A: -2) | **96.4 %** (107 of 111) |
  | open D on string 1 (-2) | 100 % (32 of 32) |

  - Strings 5 and 6 are too low for that 4,096-point window: a semitone at the bass is 5-8 Hz.
  - With 16,384 points and partials 1-4 (`bin/s6_test.py`, `bin/sN_test.py`, `logs/s6_test.log`, `logs/sN_test.log`):
    - string 6: **117 of 117** against E (+2), 117 of 117 against -1 and 116 of 117 against +1;
    - string 5: 48 of 48 against each of -1 and +1;
    - string 4: 110 of 110 against +1 and 109 of 110 against -1.
- **Cents** (`out/tuning_capo.json`): the 530 level-S notes give a median of **+0.7 cents** (IQR -1.1..+3.3), measured
  at the peak of partials 1-4.
  - Per string: s1 -1.3, s3 -0.1, s2 +0.7, s5 +0.9, s4 +1.7, s6 +4.7.
  - Open strings -0.7, fretted notes +1.2.
  - The key's `tuning_offset_cents` is 0, the builder measured +0.5 and the check +2.6. These agree.

## 4. 40 random notes: PASS

- **The draw:** seed 51208, 40 notes (`bin/notes40.py`, `out/notes40.json`, picture `frames/notes40.png`). This seed
  differs from the builder's, the check's and the repair's.
  - The sample holds 38 `tab+audio` notes (S 35, C 3) and 2 `tab` notes (one N-noattack, one N-tap); 17 are in the
    strict heard set.
  - One is a roll doubt (#482). None is a moved note.
- **Own partials:** partials 1-8 of each note, leaving out any within 40 cents of a partial of another key note that
  sounds within 60 ms. For 4 notes no partial is free, and the shared ones are used.
- **Measures:**
  - the rise of those partials at the onset (1,024-point STFT);
  - an attack time: the largest 20 ms step of their level, 512-point STFT;
  - a margin: power after the onset at its free partials, against the louder free neighbour semitone.

**Every pitch is present at its time.**
- **40 of 40** meet "rise ≥ 3 dB and margin ≥ 0 dB (or not measurable)": 32 measured margins of +1.5 to +29.8 dB.
- The `tab+audio` rises are 7.0 to 34.8 dB.
- Both `tab` notes are present too:
  - #150, a re-struck ringing note: rise 4.4 dB, no clear step, margin +20.4 dB;
  - #243, struck with a slap: rise 14.1 dB on shared partials.

  `tab` means "not confirmed pitch-specifically" here, not "absent". That errs on the safe side for heard-only
  recall.

**Timing.**
- **37 notes have a clear step** (≥ 3 dB). Their median attack is **-12.7 ms** (the window's bias), p10-p90 -20.5 to
  +5.0 ms.
- **Three lie further out, and all three are on time** at a finer look (`bin/onset_fine.py`,
  `logs/onset_fine_a.log`, `frames/ptrace_outliers_a.png`). Lone notes give the bias of that test: -21 to -23 ms with
  2,048 points, -10 to -18 ms with 1,024.
  - #222 (67.878 s): all its partials and its chord's rise at 0 ms. The +41 ms step is a later swell.
  - #226 (69.033 s, a rolled-chord note): its free partials step at -27 / -24 ms, which is on time. The -59 ms step
    of the coarse test is the string-4 note of the same roll, 41 ms earlier, leaking into the 512-point band.
  - #258 (79.610 s, level C): a re-strike of a ringing pitch. Its partials dip and rise again at 0 ms.
- Two others have no clear step: #154 (re-struck) and #572 (only its 8th partial is free). Both have a rise of 7 dB or
  more at the key time.

**Extra notes looked at** (same scripts):
- **The time-0 outliers** (item 2) are on time at their partials.
- **The bar 57 downbeat** (#443-#446, 130.119 s; item 6):
  - the top note's free partials step at -21 / -12 ms, on time;
  - the two lower notes with free partials step at -45 / -31 and -41 / -34 ms, about 20 ms before the key time.
- **The check's 7 detector suspects** (`logs/suspects7.log`, `frames/ptrace_suspects.png`):
  - The string-6 beat-4 basses of bars 38 and 62 (87.249 and 143.674 s) are on their own pitch rise: the first on
    time, the second about 16 ms before it. The detectors' onsets 60-80 ms later are the touch clicks the check
    describes.
  - The bar 15 roll note (31.370 s) is on time.
- **Doubt, not a fault:** #482 (bar 62, a roll doubt) passes only on its partials 7 and 8. Those are also the bass's
  14th and 16th partials, so this sample does not show when #482 itself is struck (next section).

## The roll notes: the 8 moves and the 4 doubts

**The 8 moved notes**
- **The times reproduce.** The 8 times reproduce from the files. The check's HFC list (bias -20.4 ms removed) has an
  onset within 3.1 ms of all 8 new times, and its SuperFlux list one within 4.7 ms of 6 of them (not #216 or #544,
  none within 60 ms). These are the record's table values (`logs/moved_detectors.log`). The repair's parting times
  reproduce from its log: 5 rolls part 48-74 ms after the bass; lone attacks of the same bass pitch part before 100 ms
  in 1 of 12.
- **The check's level rule does not separate the times.** It gives S at the new time, but it gave S at the old time
  too (#323 C). Every partial is shared with the bass, so it cannot tell the two times apart.
- **My own test** (`bin/octrise.py`, `logs/octrise.log`, `out/octrise.json`) looks at the bass's partial 2, which is
  the octave note's fundamental (partial 4 for the double octave). It takes the steepest 15 ms rise in +25..+200 ms
  after the bass (1,024 points, so a step shows 6-12 ms early).
  - **Control:** lone attacks of the same bass with no octave note struck. The 28 lone attacks of that bass pitch give
    a median of 1.6 dB, p90 4.7 dB, max 7.2 dB.
  - **4 of the 8 step at their new time, beyond every control:**

    | # | bar | step | at | new time |
    |---|---|---|---|---|
    | 207 | 29 | +7.8 dB | +61 ms | +55 ms |
    | 268 | 37 | +9.4 dB | +78 ms | +82 ms |
    | 277 | 38 | +8.4 dB | +69 ms | +71 ms |
    | 324 | 45 | +14.4 dB (partial 8) | +122 ms | +142 ms |

    In bars 29 and 37 the traces show a notch then the rise: a finger touching the ringing string, then the pluck
    (`frames/rolltrace_a.png`).
  - The other 4 (#216, #323, #544, #553) show no step beyond the controls at either time.
- **Verdict on the moves: accepted.**
  - Nothing here points to the old times. Those were the bass attack, put there by a rule that fell back to the bass
    for octave notes.
  - Four moves are confirmed by a test the repair did not use.

**The 4 doubts** (`h2-rise.roll-doubts.json`; `frames/rolltrace_b.png`, `logs/octrise.log`)

| # | bar | key → alternative | what this audit found |
|---|---|---|---|
| 28 | 9 | 0 → +75 ms after the bass | **leans to the alternative**: partial 2 steps +8.8 dB at +57 ms and partial 4 +7.2 dB at +72 ms; the partial 2 minus partial 1 trace climbs at about +75 ms. Lone attacks of its bass's pitch reach a median of 4.3 dB and a p90 of 9.6 dB, so this alone is not proof. With the roll order (string 3 after string 4, at +35 ms) and an HFC onset 2.6 ms from the alternative, it matches the weaker of the 8 moves |
| 46 | 11 | 0 → +129 ms | not settled: no step beyond the controls at either time (1.8 dB at +165 ms). The even/odd partial ratio steps near the bass, which fits a pluck with the bass, or a sound of that string from the fretting hand at the chord change. A small notch in partial 2 minus partial 1 at about +125 ms fits a later pluck. Neither is decisive |
| 473 | 61 | +23 → +91 ms | not settled: 3.2 dB at +197 ms; a faint notch and rise near +85-90 ms by eye |
| 482 | 62 | 0 → +72 ms | not settled: 3.7 dB at +47 ms; a dip at +50 and a rise at +70 by eye, as in bar 69's moved note, but within the controls |

- I also looked at the picking hand frame by frame, at 50 fps, in bar 11 (`frames/rollvid/`). The fingers' strokes
  cannot be told apart at that rate and size, so the video does not settle the order either.
- **What to do:** keep the key as installed and score with and without the 4, as the repair set up. If one key is
  wanted for the freeze, #28 is the one with a case for moving it to 17.229 s. The other three have none either way.
  Either choice moves at most 4 of 640 notes (0.6 %).

## 5. No note transcriber: PASS

- **Names:** every script, log, JSON, Markdown and text file in `/home/user/gtv/work/heldout-steel/` (outside
  `audit/`, 424 files) was searched for any tool name, in any spelling. The names were Basic Pitch, Transkun, Riley /
  guitar-fl / guitar-gaps / gaps-paper, YourMT3 / MT3, Noise2Fret, the haze, the kit's `notes_guitar`, Onsets and
  Frames, piano_transcription, CREPE, pYIN, Omnizart, TabCNN, and `/home/user/notes`.
  - The only hits are the agents' own lines saying no transcriber was used.
  - Other hits: a Spotify link in the archived video description, and the never-publish scan tool
    (`/home/user/notes/tools/scan.sh`) named in `check1/PROGRESS.md`.
- **Imports:** across the 166 Python scripts (prepare, readers, builder, check, repair) the imports are:
  - `numpy`, `scipy`, `librosa`, `soundfile`, `PIL` and `matplotlib`, plus standard-library modules;
  - `pretty_midi`, for writing the MIDI side file;
  - the research's `gtr_common` writers;
  - the agents' own modules (`feat`, `events`, `cfeat`, `parse`).
- **Subprocesses:** the scripts call only `ffmpeg`, `ffprobe` and `fluidsynth`. The shell scripts run `gtr-eval`,
  `gtr-run` and Python.
- **Paths:** every absolute path in the scripts is under `work/heldout-steel/`, `songs/h2-rise/`, `truth/h2-rise/`,
  `truth/capo/` (the schema model), the research's `inputs/scripts/`, `gtr/env.sh` and two venvs.
- **The venvs:**
  - `venv-bp` (Python 3.10) has Basic Pitch installed. The check and repair used its interpreter for numpy 1.26.
  - `venv-torch` ran `build_truth_fix.py`, `validate.py` and `truth2events.py`.
  - The imports of every script run under either venv are the ones listed above. Nothing imports `basic_pitch`,
    `torch` or a model.
  - The 4 `.pyc` files are the agents' own modules (`cfeat` under 3.10 and 3.11, the reader's `parse`).
- **The `gtr-run` ledger** (`/home/user/gtr/ledger/runs.jsonl`, 1,906 runs when read; `logs/ledger_audit.log`):
  - 18 runs mention h2-rise or the work folder. None names a transcriber in its tool, label, command or inputs.
  - The kinds: ffmpeg, cursor, fluidsynth, numpy-scan, recheck, checks, repair, and this audit's r1899.
  - The runs whose inputs have the SHA-256 of an h2-rise media file are only r1756 and r1761 (ffmpeg on `video.mkv`)
    and r1830 and r1850 (the check's numpy scans).
- **No copy of the media elsewhere:** a search of the disk finds no file named for h2-rise outside `songs/`, `truth/`,
  the work folder and the repairs CSV's folder.

## 6. Counts in the record: FAIL (two numbers)

Recomputed from the files (`bin/counts_h2.py` → `out/counts_h2.json`, `logs/counts_h2.log`; first build =
`orig/h2-rise.truth.json`, `aa6a689e80ab...`).

**Wrong:**
1. **The repaired key's own text.** `derivation.departures[0]` of `h2-rise.truth.json` still says "47 notes are not
   confirmed by a pitch rise: conf tab". The key has **37** (`conf_counts` and the notes agree).
   - Fix: "37 notes are not confirmed by the independent check: conf tab" (the record's Counts section may keep 47:
     it describes the first build).
2. **"5 other chord notes struck 23-93 ms apart"** (`h2-rise.md`, Counts "Timing figures" and Departures; the same
   list in `derivation.departures`). The files give **4**: bars 5, 13, 17 and 25 at pos 0 (93, 52, 46 and 23 ms).
   - Bar 57's downbeat is one time, 130.1188 s, in both builds. `key/logs/stats.log` counted its split before the
     "early bump" step (`key/logs/refine2.log`) moved its lower three notes by 35 ms onto the top note's attack.
   - The recording has the lower notes about 20 ms before the top note (item 4). That is inside 50 ms, so no time
     needs to change.
   - Fix: say 4, and add one line on bar 57.

**Nits:**
- "**74 string-slap (55 with fretted notes, 19 X only)**": 56 X events carry a pitched note in the tab. One of them,
  bar 54 pos 3, carries only a slide target, and the builder counted it as X only. Say "55 with plucked notes, 1 with
  a slide target, 18 X only". "The arrow sign (56 X chords)" is right.
- The Repairs self-check table says the tab side file has "635 of 635 matched". It is 635 of the 640 notes matched,
  all on the same string and fret, as "The key" says.
- `h2-rise.md` line 7 ("the independent check and the audit come after it"), "Not done here: ... its audit" and "The
  audit settles them" should point at this record.

**Reproduced exactly, Repairs:**
- **Notes and `conf`:**
  - 640 notes, `conf` 603 / 37 / 0 (was 593 / 47 / 0);
  - 44 `conf` changes:
    - 27 `tab` → `tab+audio` (S 21, C 5, L 1);
    - 17 `tab+audio` → `tab` (N-tap 13, N-noattack 4).
- **Levels:** `h2-rise.conf-levels.csv` gives S 530, C 65, L 8, N-noattack 8, N-tap 29. The strict heard set is 297
  (S 289 + L 8). The level matches `conf` on every row.
  - `check1.json` gives 603 / 37 with S 529 and C 66 (#323 was C at its old time).
- **Re-timed notes:** exactly the record's 8, before and after: +55, +65, +82, +71, +62, +78, +61 and +82 ms.
- **Offsets:** exactly 5 changed:
  - #211, #272, #321 and #549 now end 10 ms before the new attacks;
  - #579 ends at 168.7004 s (was 169.799); #580, on the same string, starts at 168.7104 s.
- **Unchanged:** pitch, string, fret, voice and note order for every index; beats, downbeats, chords, taps, key,
  tempo, tuning, capo and cents.
- **`h2-rise-repairs.csv`:** 57 rows (retime 8, offset 5, conf 44), with the same `conf` and level splits.
- **The roll doubts and the variant:** the variant lacks exactly #28, #46, #473 and #482 (636 notes, 599 / 37). The
  doubts' times and alternatives are as in the record's table.
- **Detector rows** (`bin/timing_repro.py`, `logs/timing_repro.log`, from the check's own onset lists):
  - first build: 465 plucked groups, SuperFlux 0.959 / 0.935, HFC 0.974 / 0.948;
  - repaired: 472 groups, **0.956 / 0.932** and **0.975 / 0.949**;
  - the same 7 suspects.
- **The whole repair, run again** (r1913, `repair_copy/`: the repair's `bin/` copied, its own folder path changed,
  `install.sh` left out):
  - `run_all.sh` gives `h2-rise.truth.json` with **SHA-256 `587cf71e1be4...`**, and all 8 side files byte-identical to
    the installed ones;
  - the check's full rule gives the installed `conf` on all 640 notes, with 0 unmoved level changes;
  - `validate.py` gives 0.900 of 510 (first build 0.913 of 503), early 0, late 5.

**Reproduced, first build ("The key"):**
- **Notes:** 640 (melody 341, bass 204, chord 95).
  - Per string: s1 86, s2 152, s3 127, s4 110, s5 48, s6 117.
  - Legato: p 9, slide 2, h 1.
  - 3 unisons.
- **The 47 `tab` notes** are in 30 bars, at most 3 per bar: 21 inside X chords, 19 string-6 basses, 7 others.
- **Range:** first note 0.435 s, last onset 186.607 s.
- **Rolls:** 27 rolled chords (the tab's arpeggio marks), spread 52-192 ms (median 128 ms), 52 upper notes more than
  20 ms after their bass. After the repair the spread figures are the same and the count is 59.
- **Beats and form:** 321 beats, 80 downbeats, tempo 102.34, Eb minor.
  - Bar lengths 2.043-2.577 s (median 2.363); bar 28 2.113 s, bar 36 2.043 s.
  - **13 downbeats** come 129-273 ms before the drift-corrected cursor pulse: bars 27, 29, 30, 35, 37, 38, 45, 59, 61,
    62, 67, 69 and 70, from `key/out/bar_starts.json` and the lag line (`logs/downbeat_pulse.log`).
- **Chords:** 104 segments, 11 labels; the 5 most common cover 81 segments, as the record says.
- **Taps:** 131.
  - 74 `string-slap`.
  - 57 `thump`: 39 on events with notes (35 within 10 ms of the first note, 4 after it) and 18 over a rest or tie.
- **The readers:** `read-A.json` and `read-B.json` agree on **777 of 777** note heads (bar, position, string, fret,
  X); 134 X each.
  - A has 459 events.
  - B has 455 events: 441 with notes plus 14 mark-only events.

## 7. Rights note and credit line: PASS

- **`h2-rise.md`, "Source and credit" and "Rights note":**
  - the source: the archive.org item and file;
  - the licence as stated: none. The mirror's `info.json` has `license: None` (checked:
    `video.info.json`, id `LREp7OrLsw0`, upload date 2016-08-25, uploader Gareth Evans). The YouTube original is under
    the standard licence;
  - that it is a major-label composition;
  - the tab's terms: free when the video was made (the archived description says so), sold today; no account made,
    nothing bought; no reuse terms for the tab images; counts only on the site and in the film;
  - the credit line, and when it must be shown.
- **The key JSON:** `source.license` and `source.attribution` carry the same licence and credit line, in the same form
  as `capo.truth.json`. The licence adds that the tab is sold, so counts only may be shown.
- **`video.mkv`:** its MD5 prefix `4d095aa2959f` equals the record's.
- **Open item, as for *Closer*, not part of this item:** `h2-rise.md` lines 65-67 say the key builder would check the
  GuitarSet, GAPS, Leduc and GOAT track lists. Neither "The key" nor "Repairs" reports that check. The argument given
  (a 2016 YouTube pop cover) makes a leak unlikely, but the check is still owed. (Done since:
  [h2-trainsets.md](h2-trainsets.md).)

## 8. Nothing private in the repo record: PASS

- **The never-publish scan** (`/home/user/notes/tools/scan.sh`: the hashes in `src/data/never-publish.json` and the
  private host and signed-link patterns) finds **0 hits** in `h2-rise.md` and `h2-rise-check.md`. This record was
  scanned the same way after writing.
- **Links and hosts:**
  - The only URL in the two records is the public archive.org item. The player's public site is named, with its
    public lesson path.
  - A search for tokens, keys, session links, signed-link parameters, personal paths and e-mail addresses finds
    nothing.
  - The only file paths are the research box's `/home/user/gtv/` and `/home/user/gtr/` folders. This record adds
    `/home/user/notes/tools/`, for the scan tool.
- **The sold tab:**
  - The records give counts, places (index, time, bar, string) and a few single notes named as examples, as round 1's
    *Closer* records do (taken out after the audit, see the note at the top). They give no tab line and no note list.
  - The per-note files are off git: the work folder, the truth folder, and `/home/user/gtv/heldout/h2-rise/`.
  - `notes/.gitignore` has `heldout/*.csv` and `heldout/*.json`.
- **Not yet committed:** `h2-rise.md` and `h2-rise-check.md` are untracked in the working tree. The orchestrator
  commits.
