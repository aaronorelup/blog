# Audit of the held-out key `h2-hurt` (*Hurt*, AcousticTrench, nylon, standard tuning, no capo)

Audited 2026-12-08 by lane K's audit agent (`k-audit-other`). This agent built neither the key, nor the check, nor the
repair. Nothing in `/home/user/gtv/truth/h2-hurt/` or `/home/user/gtv/songs/h2-hurt/` was changed.

- **Key audited:** `h2-hurt.truth.json`, SHA-256 `85e3d9b1adae...` (337 notes), the repaired key that `h2-hurt.md`
  describes in [Repairs](h2-hurt.md#repairs). A snapshot is in the work folder (`out/h2-hurt.truth.audited.json`).
- **Work folder** (not in git): `/home/user/gtv/work/heldout-other/audit/` (`bin/`, `logs/`, `out/`, `frames/`,
  `PROGRESS.md`). Every number below comes from a file named next to it.
  - Scripts copied from round 1's `heldout-closer/audit/bin/` say so in their first line and were changed only for this
    song. The others are my own code.
  - The builder's and the repair's own self-check scripts were run unchanged, with their outputs in my folder.
- **Runs** (`gtr-run`, lane notes2/heldout):
  - r1915: FluidSynth renderings of the key and the time-0 test, 2 cores, 9.6 s after an 88 s wait for a slot;
  - r1917: the 40 random notes, `--nolock` (a light job, 10.3 s).
  - The other scripts each took a few seconds.

**No note transcriber was run at any step of this audit.** The evidence is:
- onset envelopes and peak picking on the raw recording, and my own attack detector (a 2 kHz high-pass envelope);
- FluidSynth renderings of the key;
- STFT energy at each note's own partials and at the semitone neighbours' partials;
- zero-phase band envelopes, spectral peak lists and the strongest-peak frequency over time;
- CQT pictures, frames of the video, and my eyes.

Isolation: only `notes/round2/PLAN.md` was read under `notes/round2/`, and nothing under `notes/runs/round2/`.
Incidental: a `ps` listing (checking whether my job had a slot yet) printed other lanes' job labels. Nothing from it
was read or used.

**After this audit** (2026-12-08): the lane lead took the fix below (both notes deleted) and the suggestion on #261
(`tab`); the final key is `7622ebed1025...`, 335 notes, `conf` 288 / 39 / 8 (`h2-hurt.md`, Final key (after the
audit)). Item 6's wording is fixed in `h2-hurt.md`; item 5's loose end, `key/bin/build.py`, is now
`key/bin/attic/build.py.round1-unused`, and the boats key was never written by it; item 7's open training-set check is
[h2-trainsets.md](h2-trainsets.md). Under the public-record rule for this key (`h2-hurt.md`, top), `k-finish-other`
replaced the pitches, frets and frequencies in this record by index, time, bar, voice, string or partial number; no
number or verdict changed. The wording before is kept off git.

## Verdict

| item | result |
|---|---|
| 1. Files exist and match the schema (`gtr-eval check-truth`) | **PASS** |
| 2. The WAV's time 0 and the key's time 0 agree | **PASS** |
| 3. Tuning and capo | **PASS** |
| 4. 40 random notes heard at their partials | **FAIL** (one sampled note is not in the recording; a sweep of all 10 `audio` notes finds a second) |
| 5. No note transcriber's output was used | **PASS** |
| 6. The record states counts the files reproduce | **FAIL** (one number, text only) |
| 7. Rights note and credit line present | **PASS** |
| 8. Nothing private in the repo record | **PASS** |

**The key needs one small fix before the freeze** (item 4): two notes come out, and no other note changes. Note numbers
are indices in the audited key (0-based).
- **Delete #136**, string 3 at 41.800 s, `conf: "audio"`.
- **Delete #322**, string 3 at 78.765 s, `conf: "audio"`.

Both are left-hand sounds the first build added; the check and the repair kept them. In my tests neither pitch sounds at
that time, while the same tests confirm the key's other left-hand sound (#40) and the note played two frets above its
written one (#83).

After the fix:
- The key has **335 notes**, `conf` **289 / 38 / 8**.
- Re-run the builder's rule for the offsets. #131 (string 3, 39.522 s) now ends at 41.79 s, and #321 (ghost,
  string 3, 78.455 s) at 78.755 s; the rule decides their new ends.
- Then re-derive the chords, re-run `check-truth` and rewrite the side files.
- Update the text: "3 left-hand sounds" becomes 1 in `derivation.notes` and in `h2-hurt.md` (Departures, and the
  `.tab.txt` header).

What the fix is worth: a tool that hears this recording exactly would miss these two key notes, so they cap recall at
335 of 337 (99.4 %).

Item 6 is one wording fix in `h2-hurt.md` (below). Everything else the record states reproduces from the files.

## 1. Files and schema: PASS

- **`gtr-eval check-truth`** (0.12.1): **3,493 checks, 0 mismatches**, on the installed file and on the snapshot
  (`out/check_truth_installed.json`, `out/check_truth_snapshot.json`; the snapshot has a link to the WAV next to it).
  - Notes 337 (bass 133, chord 81, melody 123).
  - 124 beats, 31 downbeats, 46 chords, 0 taps.
- **Schema against `capo.truth.json`**, my own script (`bin/schema_audit.py`, `out/schema_audit.json`):
  - The same top-level keys and types.
  - Every `derivation` key of capo's is present.
  - `source` has capo's five keys plus `tab_url`, as the `tuning`, `september`, `boats` and `h2-footprints` keys do.
  - Every note has capo's 8 note keys. The extra keys: `ghost` 53, `legato` 11 (`p` 6, `slide` 5), `slide_start` 5,
    `slide_in` 3, `unison` 1, `written` 1, `slide_out` 1, `vibrato` 1. `check-truth` ignores them.
  - Pitch = `tuning_midi[6 - string]` + capo + fret holds for 337 of 337 notes, for the one `unison` entry and for the
    `written` entry of #83.
  - Notes are sorted and inside the audio, 0.049-5.544 s long. No duplicate (onset, pitch), and no overlap on a string.
  - `conf` counts equal `derivation.conf_counts` (289 / 38 / 10).
  - Beats rise strictly and the downbeats are every 4th beat. The chords cover 0-92.949 s with no gap.
    `scored_range` is [0, 92.949478], `audio` is `h2-hurt.wav`, 44,100 Hz, 2 channels.
  - **Slides:** each of the 5 `slide_start` plucks (`audio`) has exactly one arrival on the same string, at a higher
    fret, with `legato: "slide"`. Each pluck ends 10 ms before its arrival.
- **Side files** scored against the JSON (`--no-ledger`, `out/side_*.json`):

  | file | result |
  |---|---|
  | `h2-hurt.notes.csv` | onset and onset+offset F1 1.0 |
  | `h2-hurt.mid` | onset F1 1.0, onset+offset 0.994 (335 of 337) |
  | `h2-hurt.beats.txt` | beats and downbeats F 1.0 |
  | `h2-hurt.chords.lab` | root and majmin 1.0 |
  | `h2-hurt.tab.txt` (`tab --ignore-time`) | 336 of 337 matched by order, all on the same string and fret |
  | `h2-hurt.notes.csv` as a tab | 337 of 337 |
  | `h2-hurt.tab.txt` note heads | 337 (the bar 6 unison is drawn on string 1 only) |

- **Audio and video** (`ffprobe`, `bin/wav_check.py`, `out/wav_check.json`). The SHA-256 prefixes equal the record's.

  | file | what it is |
  |---|---|
  | `h2-hurt.wav` | PCM s16le, 44.1 kHz, stereo, 4,099,072 samples = 92.949 s |
  | `h2-hurt.mono.wav` | the same length; within 0.5 LSB of the mean of the stereo channels |
  | `h2-hurt.mp4` | H.264 1920x1080, 30 fps, 2,788 frames; AAC 44.1 kHz stereo |
  | `h2-hurt.full.mp4` | the same bytes as `h2-hurt.mp4` (nothing to crop, as the record says) |

  - The mp4 tags carry only the brand and encoder fields: no title, no URL, no description.
  - Frames of `h2-hurt.mp4` at 0.5, 8, 20, 30, 46, 60, 70, 80, 88 and 92.5 s show only the guitar, the hands and the
    dog: no tab, title, logo or end card (`frames/mp4_contact.png`).
- **Nit:** the `.tab.txt` header still speaks of "the three left-hand sounds the key adds (conf audio)" and of
  "Unisons". The key now has 10 `audio` notes and one unison.

## 2. Time 0: PASS

**The WAV and the video.**
- `h2-hurt.wav` equals the first 4,099,072 samples of `audio.wav` (the decode of `video.mp4`) sample for sample. The
  2,048 samples after them are zeros (`out/wav_check.json`).
- The audio of `h2-hurt.mp4`, decoded, equals `h2-hurt.wav` sample for sample (maximum difference 0).
- Frame n of `h2-hurt.mp4` matches frame n of `video.mp4` at n = 300, 1,500 and 2,600 (`bin/frame_check.py`,
  `logs/frame_check.log`). The mean grey-level difference is 0.19-0.21, against 0.46-1.65 for the neighbouring frames.

**The key against the recording.** I rendered the key with FluidSynth (`notes2wav.py`, nylon program 24 and steel 25, on
the key's own timeline, r1915). My renderings equal the repair's byte for byte. Two tests:

1. **The round-1 test** (`bin/timezero.py`, `out/timezero_p24.json`): the same log-mel onset envelope and peak picker
   on the rendering and on `h2-hurt.wav`.

   | measure | result |
   |---|---|
   | whole-song cross-correlation of the two envelopes | recording **4.3 ms before** the rendering (correlation 0.57; steel 4.6 ms) |
   | the same in 17 windows of 10 s | median -3.6 ms (IQR -4.5..-3.3), range -7.8 to -0.9; drift -0.4 ms per 100 s |
   | per onset group (309 groups): recording minus rendering | median **-2.9 ms**, MAD 8.7 ms, IQR -17.4..+2.9 (259 groups) |
   | nearest recording detection minus key onset | median +16.5 ms (IQR +4.5..+21.7); 95.3 % within 50 ms of the 274 with a detection within 100 ms |
   | the same per quarter of the song | +17.5 / +15.9 / +15.9 / +19.1 ms |

   - The detector peaks about 17 ms after an attack. The key marks the physical attack (the boats convention); the
     builder measured +18.5 ms for the same detector. So the shift scan's best shift (+22 ms) is the detector's own
     lag, not a clock error.
   - 24 groups lie more than 50 ms from the median (`logs/tz_outliers.log`). They are mostly roll notes 10-90 ms apart,
     where the detector pairs with a neighbouring note.
   - I looked at 7 of those notes at their own partials (item 4: #24, #74, #227, #261, #276, #277, #327). None is
     mistimed by more than 50 ms, or the note is an octave whose partials are all shared.
2. **My own physical-attack detector** (`bin/tz_attack.py`, `out/tz_attack_p24.json`). It uses an envelope above 2 kHz
   (3 ms frames, 1 ms hop); the attack is the half-rise point.
   - 232 of the 309 key onset groups have a recording attack within 60 ms. **Attack minus key: median -0.9 ms**
     (IQR -8.0..+5.2, MAD 6.9). 60 % are within 10 ms, 76 % within 20 ms and 96 % within 50 ms.
   - The same detector on the rendering gives +9.0 ms (MAD 1.2): FluidSynth's own attack.
   - Per quarter of the song, recording minus rendering is -8 / -10 / -8 / -4 ms: no drift.

The key's clock and the WAV's agree to within a few milliseconds, all through the song.

## 3. Tuning and capo: PASS

- **Stated:** the tab says "Standard tuning", with no capo mark. The key has `tuning_midi` 40 45 50 55 59 64 and
  `capo` 0.
- **Seen:** no capo in either shot (`frames/nut_pair.png`):
  - at 24 s (close-up), the white nut and the first fret wires are clear;
  - at 46 s (wide shot), the slotted classical headstock and the nut are clear.
- **Heard, at the key's own note times.**
  - **Short window** (`bin/tuning_capo.py`, `out/tuning_capo.json`): the power added at partials 1-6, 4,096 points, for
    the key's pitch against each other reading of the same string and fret. An alternative is compared only when its
    pitch class is not sounding. The key's pitch is louder:

    | alternative | key pitch louder |
    |---|---|
    | tuned a semitone down | 89.1 % (294 of 330) |
    | capo 1 | 78.2 % (262 of 335) |
    | capo 2 | 88.4 % (260 of 294) |
    | drop D | 94.3 % (33 of 35) |
    | D A D G A D (strings 1-2) | 98.6 % (70 of 71) |
    | open G (strings 1, 5, 6) | 80.0 % (76 of 95) |

    At 4,096 points the bins (10.8 Hz) cannot separate semitones below about 150 Hz: capo 1 scores 0.50 on string 4 and
    0.44 on string 5.
  - **Long window, string by string** (16,384 points, partials 1-4; `bin/s6_test.py`, `logs/s6s5_test.log`). Against
    one semitone up, one down and two down, the key's pitch is louder:

    | string | +1 | -1 | -2 | notes |
    |---|---|---|---|---|
    | 6 | 0.89 | 0.89 | 0.83 | 36 |
    | 5 | 0.98 | 1.00 | 0.98 | 45 |
    | 4 | 0.93 | 0.94 | 0.79 | 71 |
    | 3 | 0.95 | 0.94 | 0.92 | 94 |
    | 2 | 0.97 | 0.95 | 0.98 | 63 |
    | 1 | 1.00 | 1.00 | 0.96 | 28 |

- **Cents** (`out/tuning_capo.json`): peak frequency of partials 1-4, 30 ms after the onset.
  - Median over the 289 `tab+audio` notes: **-0.7 cents** (IQR -2.2..+1.3).
  - Per string from 1 to 6: -0.9, +0.4, -1.6, -1.5, +0.6, -0.2 cents. Open strings -1.8, fretted notes +0.2.
  - The repair's own measure, run again on the installed key: **-0.9 cents over 98 notes** (IQR -2.6..+0.5,
    `logs/repro_tuning.log`). The key's `tuning_offset_cents` is -1: these agree.

## 4. 40 random notes: FAIL (two `audio` notes are not in the recording)

Note numbers in this item are indices in the audited key (0-based). The repair record numbers notes by the first
build; where they differ, the first-build number is given as "first-build #".

**The draw:** seed 8,231, 40 notes (`bin/notes40.py`, r1917, `out/notes40.json`, picture `frames/notes40.png`). This
seed differs from the repair's two passes (20261208, 20261209). The sample holds 36 `tab+audio`, 1 `tab` and 3 `audio`
notes; 6 of them are ghost notes. The round-1 rule: own partials 1-8 free of the other notes sounding within 60 ms,
their rise at the onset, the largest 20 ms step, and a margin against the louder free semitone neighbour.

- **35 heard** (rise >= 3 dB, margin >= 0): 34 `tab+audio` (rises +3.7 to +32.8 dB) and the `tab` ghost note #156,
  which may be heard (safe for scoring).
- **1 present:** #40, the left-hand sound at 15.985 s. It has no pluck by definition, and a pitch-specific test confirms
  it (below).
- **4 not shown**, each looked at closer (`bin/trace_look.py`, `bin/bandrise.py`, `out/look40_*.json`,
  `out/bandrise40.json`, `frames/look_a.png`, `frames/look40_*.png`):
  - **#289** (ghost note, string 4, at 71.823 s): heard. Its partials 3 and 5 rise +27.7 and +22.4 dB, 21 dB more than the
    neighbours, 10-18 ms before the key (zero-phase bands).
  - **#137** (the bar 15 slide pluck at 41.831 s): heard. Its partials step +14.6 dB at -2 ms. The strongest peak at
    partial 2 reads the pluck's pitch (-13 cents) at 41.82 s, then glides through the semitone above to the written
    pitch by 41.86 s (`logs/audio_notes.log`). The margin fails because the upper neighbour is louder over the next
    100 ms, as a slide should be.
  - **#261** (ghost note, string 4, at 66.471 s, `tab+audio`): **doubt, not confirmed.**
    - It is the octave of the bass struck at 66.152 s, so every partial of it is a partial of the ringing bass.
    - Its fundamental rises +4 dB, its neighbours +11 dB.
    - The check set it `tab+audio` by eye, after its own automatic tests failed (`check1.json`, first-build #253). This
      key sets its other octaves over the bass to `tab` for exactly this reason.
    - **Suggested:** `tab`, for consistency. Onsets and pitches do not change.
  - **#136** (string 3 at 41.800 s, `audio`, a left-hand sound the builder added): **not in the recording.** See below.

**Timing.**
- 32 sampled notes have a clear step (>= 6 dB). Their attack lies a median +8.4 ms from the key (p10-p90 -26.8 to
  +44.5 ms).
- Three are more than 50 ms off on that measure, and on finer tests all are on time or undecidable:
  - #272 (a bass note): its own partials step at +9.7 ms (23 ms window), and its bands rise at -15 ms.
  - #202 (an octave over the bass): only partials 7-8 are free. Partial 5 rises at -8.7 ms.
  - #261: the octave above.
- No sampled note with a clear attack of its own lies more than 50 ms from it.

**The 16 notes the repair moved** (`logs/moved16.log`, `logs/bandrise_moved.log`):
- Heard at their new times:
  - the bar 8 roll: 21.089, 21.354 (two notes) and 21.411 s;
  - #63 (22.353 s), #72 (24.320 s, first-build #70) and #83 (27.582 s, first-build #80);
  - #88 (29.289 s, first-build #85), #224 (59.265 s, first-build #216) and #244 (63.477 s, first-build #238);
  - the arrivals #118 (36.340 s) and #133 (39.915 s).
- #186 (ghost note, 52.021 s, first-build #178, `tab`) shows no rise, as its `tab` says.
- The octave notes #60 (21.473 s) and #336 (the last roll's top note at 82.481 s, first-build #328) share every partial
  with a lower note. My tests cannot place them; the check and the repair agree on their times.
- **Doubt:** the bar 15 pos 3 slide arrival #138 (41.890 s, first-build #130). Partial 2 comes within 50 cents of the
  written pitch from 41.85 s
  (-38 cents at 41.85, -4 cents at 41.87, 46 ms windows), about 40 ms before the key. That is inside 50 ms, at its edge.

**All 10 `audio` notes, tested one by one** (`bin/audio_notes.sh`, `logs/audio_notes.log`). The tests:
- partials 1-4 of the note against both semitone neighbours, before and after (`bin/spanlev.py`, 180-200 ms spans,
  2^18-point zero-padded FFT);
- spectral peaks in the note's band (`bin/peaks_band.py`);
- level over time with 8,192-point windows (`bin/pitchlev.py`);
- the strongest peak over time (`bin/ftrack.py`).

| # | note | result |
|---|---|---|
| 40 | string 3, 15.985 (left-hand) | **heard**: its partial 3 rises 35 dB (neighbours 12-14), a peak there appears while the fretted note before it falls |
| 68 / 110 | string-2 slide plucks, 23.586 / 34.206 | **heard**: a peak at the pluck's pitch, then at the written pitch after the arrival |
| 73 | string-4 re-strike, 24.561 | **heard**, weakly: its partial 3 dips, then rises 18 dB, against neighbours' 7-8 |
| 83 | string 3, played two frets above the written note, 27.582 | **heard**: its partials 1-2 rise +19 / +23 dB while the written pitch falls 23 dB; peaks at its partials 1 and 3 appear |
| 117 | string-3 slide pluck, 36.245 | **heard**: peaks at its partials 1 and 3 in 36.25-36.33, then at the written pitch's |
| 132 / 137 | string-6 slide plucks, 39.782 / 41.831 | **heard** as the start of a glide to the written note. The pitch read at the pluck lies between two semitones and one semitone below it (see the doubts below) |
| **136** | **string 3, 41.800 (left-hand)** | **not in the recording** |
| **322** | **string 3, 78.765 (left-hand)** | **not in the recording** |

**#136, string 3 at 41.800 s:**
- The rise the builder saw is a broadband burst from the damping of the ringing bass and the slide pluck at
  41.82-41.83. In 8,192-point windows, the note's fundamental rises from about 2 to 21 dB. The semitone below rises from
  7 to 37 dB, the semitone above from -7 to 21 dB and the whole tone above from -4 to 20 dB.
- Then it falls back to about 3-5 dB by 42.0 s. The same pitch plucked in the next chord holds 33-36 dB from 42.48 s.
- Over 41.88-42.08 s the only peaks in the band around its fundamental are the ringing bass's second partial (a whole
  tone lower), one three semitones lower and a weak one a semitone lower. There is no peak at its fundamental, and none
  at its partial 3, even at a 4 dB threshold.
- In the next chord (42.50-42.70 s) the same test shows its partials 1 and 3.
- Its partial levels over 41.88-42.08 s rise +7 dB (partial 1) and +2 dB (partial 3), against the semitone below's
  +21 dB.

**#322, string 3 at 78.765 s:**
- Over 78.77-78.95 s the only peak in the band around its fundamental is a whole tone lower: the second partial of the
  bass struck at 78.780 s, where the ghost note an octave over that bass also still rings.
- Its partial 1 rises +13 to +20 dB. The semitone below rises +24 to +33 dB and the semitone above +7 to +10 dB: the
  rises fall off with distance from that lower peak, which is leakage from it, not this note.
- Its partial 2 rises with its neighbours (+15 dB, against +14 to +18 and +8 to +12). Its partial 3 rises 6-10 dB,
  less than the semitone above's 12.
- The written ghost note of the same pitch, plucked at 79.110 s, gives partials 1-2 at -33 / -37 dB, 26-38 dB above
  their level at 78.80-79.00 s.

**What the check and the repair saw.**
- The check's own automatic tests failed on both notes (first-build #129 and #314: "rule fail", lw -8.9 / -8.3,
  pres -9.5 / -8.7).
- Its alternative-pitch test found a semitone neighbour passing instead (`check1/logs/altpitch.log`, lines 12 and 44-45).
- It accepted both "by eye" on a fundamental trace alone (`check1.json`).
- The builder's evidence (`key/out/added.csv`, `key/frames/lh_41.png`) is the level of the note's own band, with no
  neighbour band beside it.
- The same tests confirm #40 and #83 above, so they do separate a real left-hand pitch from a burst.

**Fix:** delete #136 and #322 (see Verdict).

**Other doubts** (no change asked):
- The bar 15 slide plucks may sound a semitone above the key's pluck pitch. Partial 2 reads that pitch at
  39.86-39.88 s, after a brief reading near the key's at 39.84-39.85 s. The repair read the key's pitch +36..+49 cents
  with a 93 ms window. A tool may report the pitch a semitone up, 100 cents from the key's. This is already listed under
  "What remains uncertain".
- **Octave notes** share every partial with a lower note: #24 and #60 (over a string-3 note), #74, #202, #336 and #261
  (over the bass). They are not placeable by partials. Where a test was possible, #24's partial 2 rises after
  10.97 s, on time.

## 5. No note transcriber: PASS

- **Names:** every script, log, JSON, Markdown, CSV and text file in `/home/user/gtv/work/heldout-other/` (outside
  `audit/`) was searched for the tool names, in any spelling. The names: Basic Pitch, Transkun, Riley / guitar-fl /
  guitar-gaps / gaps-paper, YourMT3 / MT3, Noise2Fret, the kit's `notes_guitar`, Onsets and Frames,
  piano_transcription, CREPE, pYIN, Omnizart, TabCNN, the haze, `notes/runs`.
  - The only hits are the "no note transcriber (Basic Pitch, ...) was run" sentences inside `key/bin/build.py`,
    `build_hurt.py` and `fix/bin/build_fix.py`, and a "Purple Haze" video title in a scout's archive listing
    (`dl/at.meta.json`).
- **Imports**, parsed from all 98 Python scripts (readers, builder, check, repair):
  - `numpy`, `json`, `soundfile`, `matplotlib`, `librosa`, `scipy`, `PIL` and standard-library modules;
  - `pretty_midi` (the MIDI side file);
  - `mir_eval` (the onset F-measure in the builder's render check);
  - the research's `gtr_common` writers;
  - the agents' own modules (`common`, `pon`, `sal`, `reading`).
- **Subprocesses:** the Python scripts call only `ffmpeg` (2 places). The shell scripts run `gtr-eval`, `notes2wav.py`
  (FluidSynth) and Python.
- **Interpreters:**
  - The scripts name only `venv-torch` (Python 3.11) and the system Python 3.13 (reader B's bytecode).
  - There is no Python 3.10 bytecode anywhere in the folder. 3.10 is `venv-bp`, the Basic Pitch venv.
  - Nothing refers to `venv-bp`, `tools/kit`, `tools/models`, `/home/user/gtr/inputs` or `notes/runs`.
- **The `gtr-run` ledger** (`/home/user/gtr/ledger/runs.jsonl`, 1,918 runs when read):
  - Only r1776 (the ffmpeg cut), r1898 and r1907 (the repair's self-checks) and this audit's runs mention this song.
  - No run of a transcriber lists an `h2-hurt` file.
- **File names:** no file with "hurt" in its name exists under `/home/user/notes/runs/` (with `round2/` left
  unopened), or anywhere in `/home/user/gtv/` and `/home/user/gtr/` outside `songs/`, `truth/` and the work folder.
- **One loose end, not a fault.** `key/bin/build.py` is an unedited copy of round 1's boats builder, and its output
  folder is `/home/user/gtv/truth/boats/`.
  - It was not run: the boats key files date from 2026-11-27, and `boats.truth.json` is still `5bdcbfad3ea9...`, the
    hash its audit gives.
  - `check1/bin/sidefiles.py` and `cqtpic.py` also still name boats paths, read-only.
  - **Suggested:** delete `key/bin/build.py`, or retarget it, so that no rerun can overwrite the boats key.

## 6. Counts in the record: FAIL (one number)

Recomputed from the files (`bin/counts_h2.py` → `out/counts.json`; first build = `../orig/h2-hurt.truth.json`, SHA-256
`39b08b7adcd8...`). Note numbers in this item are first-build numbers, as in the record.

**Wrong:**
- `h2-hurt.md`, Repairs, "Fields that follow the changes", Chords: "9 segment boundaries move with the downbeats".
- The files give **5 boundary times** that move, which changes the start or end of **9 of the 46 segments**:
  - three move with the downbeats: 21.081 → 21.354, 29.231 → 29.289 and 63.523 → 63.477;
  - one is bar 7's half-bar, 19.919 → 20.057, which moves with its beat 3;
  - one is 35.8881 → 35.8880, by 0.1 ms.
- **Fix:** "9 of the 46 segments change a boundary: 5 boundary times move (the three moved downbeats, bar 7's half-bar
  19.919 → 20.057 s with its beat 3, and 35.888 s by 0.1 ms); every label is as before".

**Nits** (true as stated, worth a word):
- "7 of 124 beats" counts a beat moved by 0.1 ms (35.8881 → 35.8880). Six move by more than 1 ms.
- The self-check row on the own-step check lists 5 of the 6 new flags. The sixth is bar 24's note at 63.523 s,
  flagged because the bass under it moved.
- "of 101 pairs ..., 89 are later, 6 earlier and 6 together" comes from the refine stage (`key/logs/refine.log`). The
  final event list (`key/out/final.json`) gives 87 / 8 / 5 of 100. Without the ghost notes, the median roll of 92 ms
  (IQR 60-136) reproduces.

**Reproduced exactly, Repairs:**
- **Notes and `conf`:**
  - 329 → 337 notes; `conf` 289 / 38 / 10, equal to `derivation.conf_counts`. Voices: bass 133, melody 123, chord 81.
  - The check's file gives 284 / 42 / 3 on the 329 notes, 6 `missing_notes` and 5 `weaker_candidates`.
  - **13 `conf` changes by the check; 10 taken.** #82 and #115 stay `tab+audio`; #178 stays `tab`.
  - #88 becomes `tab+audio`.
  - Against the first build, matched notes change `conf` 13 times: `tab` → `tab+audio` 7, `tab+audio` → `tab` 5,
    `tab` → `audio` 1 (#80).
- **Moved and added:**
  - 16 matched notes move, at exactly the record's before and after times. These are Problems 1, 2 and 4, the three
    slide arrivals, #178, #238 and the second-pass #63, #70 and #216.
  - 8 notes are new: 5 slide plucks, 2 string-2 arrivals and the string-4 re-strike at 24.561 s.
  - Only #80 changes pitch, string or fret (two frets up, on string 3).
  - Unisons go from 3 to 1 (bar 6, 18.377 s).
  - `derivation.onsets`' "12 onsets moved" = 16, less #80 and the 3 slide arrivals.
- **Fields:**
  - Offsets change for 17 first-build notes (threshold 0.1 ms; `fix/logs/diff_repair.txt`).
  - 3 of 31 downbeats move, at the record's times.
  - The chord labels, the tempo (90.81 bpm) and the key (A minor) do not change.
- **Scores** (`out/firstbuild_vs_repaired.json`, `out/asplayed_vs_repaired.json`):
  - first build against the repaired key: onset F1 **0.949** (316 matched);
  - the check's as-played list: **0.994** (334 matched);
  - the check's as-played list against the first build: 0.952, the check's "95.2".
- `fix/out/repairs.csv` has **27 rows**. Both fresh-eyes passes have 30 random and 10 moved notes
  (`fix/out/pass2a.json`, `pass2b.json`).
- **Self-checks**, re-run from the files:
  - FluidSynth nylon chroma **0.838**, one bar late 0.443; steel 0.841 / 0.494.
  - The onset detector finds **0.942 of the 294** key events, +17.9 ms. It misses 17, among them 15.985 and 59.916 s.
    The rendering against the recording gives F 0.802 (`out/repro_render_*.json`).
  - Own-step check: >= 6 dB for **246**, >= 3 dB for **292**, **22** flagged; the log is identical to
    `fix/logs/steps_fix.log` (`logs/repro_steps.log`).
  - Tuning -0.9 cents over 98 notes.

**Reproduced, first build ("The key"):**
- 329 notes: bass 131, melody 122, chord 76; `conf` 285 / 41 / 3.
- 53 ghost notes, 44 `tab+audio` and 9 `tab`.
- The 41 `tab` notes: 17 bass re-plucks on strings 5-6, 9 ghost notes and 15 others (5 octaves over the bass, 4 on
  string 4, 2 on string 2, and 4 single others).
- 6 pull-offs and 3 unisons. A bar 14 note has `vibrato` and `slide_out`; a bar 13 note has `slide_in`.
- 124 beats, 31 downbeats, tempo 90.81 bpm, A minor, 46 chords, 0 taps, cents -5.
- First note 2.938 s, last onset 82.555 s. 23 overrides.
- "How each onset was found" sums to 329 and matches `key/out/final.json` category by category.

## 7. Rights note and credit line: PASS

- **`h2-hurt.md`, "Source and credit" and "Rights note":**
  - the source: the archive.org item and file, and the tab page;
  - the licence as stated: none on the mirror, the standard YouTube licence on the original, no licence on the free tab;
  - that the composition is copyrighted (Trent Reznor) and the arrangement is the player's;
  - no account made, nothing bought;
  - the credit line, and the advice to speak to the player before the tab sheet or long runs of the key are shown.
- **The key JSON:** `source.license` and `source.attribution` carry the same facts and the same credit line, in the form
  of `capo.truth.json`. `source.tab_url` names the tab page.
- **Open item, not part of this item:** `h2-hurt.md` line 87 leaves the training-set check (GuitarSet, GOAT, GAPS, the
  Leduc set) "for the key builder to confirm". Neither "The key" nor "Repairs" reports it. The argument given there
  makes a leak unlikely, but the check is still owed, as for round 1's `closer`.

## 8. Nothing private in the repo record: PASS

- **`notes/tools/scan.sh`** (the never-publish hashes and the private host and link patterns) finds **0 hits** in
  `h2-hurt.md`, `h2-hurt-check.md` and this record.
- **Links and hosts:**
  - The only URLs in the two records are the public archive.org item and the player's public tab page, both named as
    the source.
  - A search for signed-link fields, storage and worker hosts, session links, key-tool names, root paths and e-mail
    addresses finds nothing.
  - The only file paths are the research box's `/home/user/gtv/`, `/home/user/gtr/` and `/home/user/notes/` folders.
- **Never in the folder:** no audio, video, tab image, key CSV or JSON is in `notes/heldout/`. `notes/.gitignore`
  keeps `heldout/*.csv` and `heldout/*.json` out of git.
- The h2 records are untracked; this agent committed nothing.
