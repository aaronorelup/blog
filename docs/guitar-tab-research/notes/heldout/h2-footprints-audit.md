# Audit of the held-out key `h2-footprints` (*Footprints*, Evan Handyside, D G B G B E + capo 4)

Audited 2026-12-08 by agent `k-audit-nylon` (lane K, NOTES round 2). This agent built neither the key, nor the check, nor
the repair. Nothing in `/home/user/gtv/truth/h2-footprints/` or `/home/user/gtv/songs/h2-footprints/` was changed.

- **Key audited:** `h2-footprints.truth.json`, SHA-256 `4ebbd9bb0bd3...` (278 notes), the repaired key that
  `h2-footprints.md` describes in [Repairs](h2-footprints.md#repairs). All eight files of the truth folder match the
  repair's `fix1/logs/installed.sha256`. A snapshot is in the work folder (`out/h2-footprints.truth.audited.json`). The
  first build (`orig/h2-footprints.truth.json`, `4aa575ef9dfa...`) was used only to check the record's "before" numbers.
- **Work folder** (not in git): `/home/user/gtv/work/heldout-nylon/audit/` (`bin/`, `logs/`, `out/`, `frames/`,
  `render/`, `PROGRESS.md`). Every number below comes from a file named next to it.
- **Runs** (`gtr-run`, lane notes2/heldout): r1910 (render and time 0, 13 s) and r1911 (partial rises of every key note,
  1,112 null samples and the 36 left-out slots, 27 s). Both slots were held by long runs of other lanes, so these two
  short jobs ran with `--nolock`; everything else ran in seconds.
- **Scripts:** `schema_audit.py`, `timezero.py`, `wav_offset.py` and `tuning_capo.py` are copies of the september
  audit's, adapted to this song (the first lines say so). `heard.py`, `rule_grid.py`, `notes40.py`, `pairslots.py`,
  `longrise.py`, `pics.py`, `zoom.py` and `counts_audit.py` are my own. No original was edited.
- The tab's terms forbid sharing it, so this record gives counts, note indices and times only.
- **After this audit** (agent `k-finish-nylon`): the record fixes that items 6 and 8 ask for are done in
  `h2-footprints.md`, section [Final key (after the audit)](h2-footprints.md#final-key-after-the-audit); the key did not
  change. Line numbers below are those of the record as audited (a copy: work folder `finish/before/`). Four places in
  this record that restated tab content (items 4, 6 and 8) were reworded the same way; the full wording is in
  `finish/detail.md`.

**No note transcriber was run at any step of this audit.** The evidence is: onset envelopes and peak picking on the raw
recording, FluidSynth renderings of the key, STFT levels of single partials of a known pitch at a known time against its
semitone neighbours, CQT and spectrogram pictures, video frames, and my eyes. The check's SuperFlux peak list
(`fix1/c1/out/onsets.npz`, an onset detector on the raw audio) was read for item 4.

## Verdict

| item | result |
|---|---|
| 1. Files exist and match the schema (`gtr-eval check-truth`) | **PASS** |
| 2. The WAV's time 0 and the key's time 0 agree | **PASS** |
| 3. Tuning and capo | **PASS** |
| 4. 40 random notes heard at their partials | **PASS** (two soft notes kept; two doubts among the left-out slots; none changes the key) |
| 5. No note transcriber's output was used | **PASS** |
| 6. The record states counts that the files reproduce | **FAIL** (one wrong sentence, one stale number, two stale lines) |
| 7. Rights note and credit line present | **PASS** |
| 8. Nothing private or forbidden in the repo record | **FAIL** (a few lines give tab content the record's own rule keeps out; nothing private) |

**The key is fit for scoring.** Both FAILs are fixes to `h2-footprints.md` only:
- Lines 250-251 (Counts): "5 of the 9 were notes that are not played, four of them now left out (the fifth, 94.633 s,
  is sounded at its slot by the left hand)". All five are left out, and no move ever touched 94.633 s. Fix: "5 of the 9
  were notes that are not played; all five are now left out".
- Line 247 (Counts): "IQR 0.975-1.027" is the first build's. The repaired beats give **0.975-1.025**.
- Lines 17 and 316 still say "not yet audited". Point them at this record.
- Lines 144-149, 162, 165-166, 288, 386, 392 and 522-523 name strings with frets or pitches of key notes at stated times
  (item 8 lists them). The record's header promises "counts and times only: no string-and-fret content of the tab or
  the key". Reword them as item 8 suggests.

## 1. Files and schema: PASS

- **`gtr-eval check-truth`** (0.12.1): **2,953 checks, 0 mismatches** on the installed file
  (`out/check_truth_installed.json`). Counts: notes 278 (melody 234, bass 36, chord 8), 144 beats, 36 downbeats, 71
  chords, 0 taps.
- **Schema against `capo.truth.json`** (`bin/schema_audit.py`, `out/schema_audit.json`, `logs/schema_audit.log`):
  - The top-level keys and their types are capo's. Every capo `derivation` key is present. Every note has capo's 8 note
    keys and no other key.
  - `source` has one key capo lacks: `tab_url`. The september key has it too, and `check-truth` ignores it.
  - Pitch = `tuning_midi[6 - string]` + capo + fret holds for all 278 notes. Strings 1, 2, 4, 5, 6; frets 0-5.
  - Notes are sorted and inside the audio. There is no duplicate (onset, pitch) and no overlap on a string. They last
    0.290-5.875 s.
  - `conf` is `tab+audio` for all 278. That equals `derivation.conf_counts` (278 / 0 / 0). My script flags this as a
    mismatch only because the derivation also lists the two zero counts: not a fault.
  - Beats rise strictly, and the downbeats are every 4th beat. The chords cover 0-149.142653 s with no gap. No taps.
  - `scored_range` is [0, 149.142653]. `audio` is `h2-footprints.wav`, 44,100 Hz, 2 channels.
  - `derivation.moved` has 31 entries, all later (+14.3 to +168.4 ms). 26 of the new times are key onsets. The other
    five are notes the repair left out.
  - `h2-footprints.side-events.json` holds 36 `written_not_played`, 26 `left_hand_presounding` and 3
    `pitchless_clicks`. Every one of the 26 key times is a key onset.
- **Side files** scored against the JSON (`--no-ledger`, `out/side_*.json`):

  | file | result |
  |---|---|
  | `h2-footprints.notes.csv` | onset and onset+offset F1 1.0 (278 of 278) |
  | `h2-footprints.mid` | onset and onset+offset F1 1.0; onsets within 2.3 ms (MIDI ticks) |
  | `h2-footprints.beats.txt` | beats F 1.0 (144), downbeats F 1.0 (36) |
  | `h2-footprints.tab.txt` (`tab --ignore-time`) | 278 of 278 matched, all the same string and fret |
  | `h2-footprints.notes.csv` as a tab | 278 of 278 the same string and fret |
  | `notes.csv`, `beats.txt`, `chords.lab` | equal the JSON row by row; `tab.txt` has 278 note heads |

- **Audio and video** (`ffprobe`):

  | file | what it is | SHA-256 prefix |
  |---|---|---|
  | `h2-footprints.wav` | PCM s16le, 44.1 kHz, stereo, 6,577,191 samples = 149.142653 s | `ad9a2b1c5ae7` |
  | `h2-footprints.mono.wav` | the same length; equal to the mean of the stereo channels within 0.5 LSB | `d5ed9fababb5` |
  | `h2-footprints.mp4` | H.264 2304x1296, 30 fps, 4,474 frames; AAC 48 kHz stereo, 149.143 s | `2468439b5493` |
  | `h2-footprints.full.mp4` | the same without the box | `1e7d08ad6d17` |
  | `video.mp4`, `Footprints_eh.pdf` | the download and the tab, as the record gives them | `ac99a646e49d`, `0d3b4aa0cd0c` |

  - The mp4 tags hold only encoder and handler names: no title, no URL, no description.
  - **Title box** (`frames/h2-footprints_f*.png`). In `h2-footprints.mp4` the title rectangle is all black on frames 0,
    55 and 110, with 0 near-white pixels. `h2-footprints.full.mp4` has 28,051-28,810 near-white pixels there on the
    same frames. Frame 111 is clean in both files (92-107 near-white pixels of the scene itself).
  - **Contact sheet** (`frames/mp4_contact.png`, frames 0, 111, 900, 1800, 2700, 3600, 4300 and 4473): only the player,
    the guitar and the room. No tab is ever on screen (the tab is a PDF). The end card is cut: the last frame is the
    player.
  - The black box instead of a crop is the september way. The record explains it: the title's bottom row is the top
    edge of the guitar.

## 2. Time 0: PASS

**The rendering.** I rendered the key with FluidSynth (`tools/bin/notes2wav.py`, nylon program 24 and steel program 25,
on the key's own timeline). The same onset envelope (log-mel flux, hop 128 = 2.9 ms) and the same peak picker then ran on
the rendering and on `h2-footprints.wav` (`bin/timezero.py`, r1910, `out/timezero_p24.json`, `_p25.json`).

| measure | result (nylon) |
|---|---|
| whole-song cross-correlation of the two envelopes | recording **28.5 ms before** the rendering (correlation 0.67) |
| FluidSynth's own attack: rendering detections minus key onsets | median **+17.4 ms** (all 270 groups) |
| so the recording against the key's clock | **-11.1 ms** (steel: -12.8 ms) |
| per onset group (270): nearest recording detection minus key onset | median **-11.6 ms**, IQR -14.5..-8.7, p10-p90 -16.6..-8.7; of the 264 with a detection within 100 ms, 99.6 % within 50 ms and 95.5 % within 30 ms |
| the same per quarter of the song | -11.6 / -11.6 / -11.6 / -11.6 ms |
| the cross-correlation in 13 windows of 20 s | -29.2 to -27.9 ms (median -28.5); drift +0.36 ms per 100 s |
| a shift scan, -150 to +150 ms | a flat top from -28 to +4 ms (0.92-0.97 of the groups have a recording onset within 25 ms; 0.922 at 0) |
| recording minus rendering, per group | MAD 2.9 ms; 2 of 264 more than 30 ms from the median, none more than 50 ms |

**Reading.** The constant -11.6 ms is the key's onset convention: the key marks the pluck's 1 kHz+ flux peak, and
this detector marks the earlier low-band rise. The september audit measured the same detector at -11.6 ms on september
and on the `tuning` key (both Evan Handyside's nylon keys). The offset does not drift and is the same in all four
quarters.

**The outliers** (`out/timezero_p24.json`, `pairs`):
- The two groups more than 30 ms from the median are 54.079 and 97.592 s. Both are soft notes the repair moved (+28.7
  and +33.1 ms) to the pluck after a slow build-up of finger noise; the detector fires on the build-up.
- Six groups have no recording detection within 100 ms: 7.175, 14.211, 21.542, 24.079, 77.938 and 105.355 s, all soft
  notes. All six are heard by item 4's measure: five pass its rule, and at 77.938 s the 1st and 2nd partials rise +18.5
  and +18.6 dB in long windows (22.5 and 16.6 dB over the semitone neighbours; `frames/zoom_77.938.png`).

**The WAV and the video** (`bin/wav_offset.py`, `out/wav_offset.json`):
- `h2-footprints.wav` sample 0 = **1.300000 s of the `video.mp4` audio** (decoded to 44.1 kHz), the same at 1, 40, 80,
  120 and 145 s (correlation 1.000). That is the record's time base (57,330 samples).
- The audio of `h2-footprints.mp4` and of `h2-footprints.full.mp4`, decoded to 44.1 kHz, equals `h2-footprints.wav` at
  offset 0 (correlation 1.000 at 1, 75 and 145 s), with the same length, 149.142653 s.
- The key's first onset is 0.360 s. The record's first pluck in the cut is about 0.343 s, 17 ms earlier: the same
  convention.

## 3. Tuning and capo: PASS

- **Stated:** `post.txt` reads "played in an alternate tuning, from low to high: D G B G B E. You'll then place a capo
  on the 4th fret". The key has `tuning_midi` 38 43 47 55 59 64 and `capo` 4.
- **Seen:** at 60 s and 120 s of `h2-footprints.mp4` (`frames/capo_zoom_60.png`, `capo_zoom_120.png`, a 2x crop of the
  neck) three fret wires lie between the nut and the capo bar, which sits just behind the fourth. The nut is in frame.
- **Heard, at the key's own note times** (`bin/tuning_capo.py`, `out/tuning_capo.json`). The power present at partials
  1-6 (+-30 c) in an 8,192-point frame from onset + 30 ms, for the key's pitch against the pitch another reading gives
  for the same string and fret. An alternative is compared only where neither its pitch class nor a pitch whose partials
  fall on its first two partials is sounding in the key.

  | the key's reading against | key pitch louder |
  |---|---|
  | capo 3 (every pitch -1) | **100 %** (224 of 224) |
  | capo 5 (+1) | **95.6 %** (215 of 225) |
  | capo 2 (-2) | **97.3 %** (214 of 220) |
  | no capo (-4) | **98.2 %** (216 of 220) |
  | standard tuning on string 6 / 5 (+2) | **100 %** (4 of 4, 20 of 20) |
  | string 4 at D (standard or open G, +3) | **100 %** (12 of 12) |
  | string 1 at D (open G, -2) | **95.5 %** (107 of 112) |

- **Cents:** 588 resolved partials (h1-h4, 150-3000 Hz, not shared with another sounding note) give a median of
  **+1.4 c** (IQR -0.3..+3.2); per string -1.5 to +2.0 c. The key's `tuning_offset_cents` is +2; the repair's own
  measure gives +1.4 c and librosa +2 to +3 c. These agree.

## 4. 40 random notes: PASS

**The draw** (`out/draw.json`): seed 61,208, 40 notes. That is a different seed from the repair's second look
(20,261,208). The sample holds 32 melody, 7 bass and 1 chord note. I added 16 named notes: the 10 moved by the repair,
the 4 kept against the check (56.558, 71.581, 94.633, 125.945 s) and the 2 kept at their time after a pull-off
(19.499, 102.510 s).

**The rule** (`bin/heard.py`, r1911, `out/heard.json`; `bin/rule_grid.py`, `logs/rule_grid.log`). Per partial h1-h12
below 6 kHz, not shared (40 c) with a partial of a note struck within 60 ms:
- **rise:** level over +25..+70 ms against -70..-25 ms (2,048-point STFT), and over +12..+45 against -45..-12 ms
  (1,024-point) for partials above 1.4 kHz, where soft re-plucks show;
- **contrast:** that rise minus the larger rise of the same partial of the two semitone neighbours (only above 700 Hz).

**Heard** = at least 3 partials with rise >= 6 dB and contrast >= 6 dB. Calibrated on 1,112 null samples (each key
note's pitch at 4 other key events at least 0.3 s from any note of that pitch class; 164 of them with the pitch still
ringing): **all 278 key notes pass 0.910; the nulls 0.007; the ringing nulls 0.006.** Bass notes pass less often,
because most of their partials lie below 700 Hz or are shared.

**The random 40** (`bin/notes40.py`, `out/notes40.json`, `logs/notes40.log`):
- **35 of 40 pass the rule.**
- **The other 5 are heard** in the pictures (`frames/rand40_a.png`, `rand40_b.png`, `fails_moved.png`) and in
  long-window rises (8,192-point, +60..+200 ms against -250..-110 ms; `bin/longrise.py`, `logs/longrise.log`):
  - #85 (45.395 s), #184 (97.059 s), #242 (124.459 s): bass notes. Each re-plucks a bass string that is still
    ringing. Its own partials step up at an attack 25-30 ms before the key (#85: 2nd partial +21.8 dB, 22.2 dB over the
    neighbours; `frames/zoom_45.3949.png`, `zoom_124.4592.png`).
  - #13 (7.697 s), **soft**: a melody re-pluck of a pitch still ringing. Only its 5th and 9th partials start at the key
    (+24.9 and +13.2 dB, 29.3 and 17.7 dB over the neighbours), with a short high line in the spectrogram
    (`frames/zoom_7.697.png`). A SuperFlux peak of 0.16 lies 6 ms before the key.
  - #61 (33.744 s), **soft**: a melody note over the ringing bass, whose harmonics cover its low partials. Its 1st, 6th
    and 7th partials rise +8.0, +12.2 and +12.1 dB in long windows (4.7, 8.4 and 6.1 dB over the neighbours), with a
    SuperFlux peak of 0.16 at +6 ms. The check heard it by a look ("soft"), and I agree (`frames/zoom_33.7439.png`).
- **Timing.** My attack measure (the steepest 20 ms rise of the summed partials above 700 Hz) gives, over all 261 key
  notes with a clear step (>= 6 dB), **key = attack + 23.6 ms** (IQR +20.7..+27.3). That is the repair's measured
  convention (steepest rise + 24.4 ms). Among the random 40, 31 of the 32 clear attacks lie within 25 ms of that. The other,
  #55 (29.634 s), is 40 ms off: there the sum catches a finger contact 64 ms before the key, while the pluck's 1st partial
  rises 30-10 ms before it.

**The named 16.**
- The 4 kept against the check pass the rule with 4-8 partials. The 2 kept after a pull-off pass with 4 and 6.
- **102.510 s** (`frames/zoom_102.510.png`): the earlier pitch on the string stops at about 102.32 s, and the written
  pitch sounds from there (the pull-off). At the key, new upper partials start: the 5th rises +21.0 dB (27.6 dB over the
  neighbours) and the 6th-8th rise 15-28 dB over them. A pluck at the key, as the repair says.
- **The 10 moved notes** are heard in the pictures, each at the top of its rise.
  - 7 pass the rule.
  - 25.600, 54.079 and 97.592 s pass only 1-2 partials. Their 1st partial rises 10-45 dB into the key
    (`frames/fails_moved.png`).
  - The two slow starts the record names (0.934 and 87.853 s) sit on the top of the rise. So do 25.600 and 41.941 s.

**Outside the key: the left-out slots.** I measured the 36 left-out slots in the same way (`out/heard.json`, `slots`;
`bin/pairslots.py`, `out/pairslots.json`; `frames/slots_pairs.png`). This is a look, not a verdict: the repair's choices
hold.
- **The dividing line.** The repair's line between the 2 kept and the 7 left-out "first of a pair" slots reproduces:
  the 1st partial sits 0.5 and 10.3 dB under the following pluck at the kept 94.633 and 125.945 s, and 17.3-24.5 dB
  under it at the seven left out (the record: 0.7, 10.3 and 16-25 dB). The 2nd partial reproduces within 1 dB, the 3rd within 4 dB.
- **Seven strong onsets.** At each of the seven, a strong onset with no key note near it (SuperFlux 0.44-0.86) lies
  8-137 ms before the slot. These are the clicks the check and the record name. Of the check's 280 SuperFlux peaks of
  0.3 or more, 244 lie within 50 ms of a key onset, 29 lie 50-300 ms before one (hand noises, left-hand early
  soundings), and these 7 are the rest. No strong onset is left unexplained, so no missing note was found.
- **Upper partials at five of the seven.** At 30.632, 46.945, 55.045, 78.906 and 134.101 s the written pitch's upper
  partials (4th-10th) rise with contrast, and my rule passes. This is the record's "a tool may report something there".
- **13.148 s, a doubt.** This is the melody repeat the check and the repair left out. Its 4th, 5th, 9th and 11th
  partials rise 11-15 dB (10-14 dB over the neighbours), about as much as at the kept 7.697 s (#13 above), and a short
  high line starts there (`frames/zoom_13.148.png`). But no SuperFlux peak lies within 200 ms, and the attack step is
  2.6 dB against 12.1 dB at 7.697 s. Likely a finger touching the ringing string, as the repair read it. Either call
  costs a tool little: neither is likely to be reported.
- **44.414 s, a doubt.** This is a string-2 slot under the melody. At the strong melody pluck there, one partial that
  the written pitch shares with the ringing bass jumps 40 dB (`frames/zoom_44.414.png`), but the written pitch's
  1st and 2nd partials do not rise (long windows -0.1 and -1.8 dB), and its 3rd and 4th rise less than their semitone
  neighbours (+8.1 and +9.4 dB, 3.8 and 6.2 dB under them). That is not the spectrum of a pluck; I agree it
  is not played. A tool that keys on that partial may report the note.

## 5. No note transcriber: PASS

- **Names.** I searched every script, log, JSON, Markdown, text, TSV, CSV, SHA and HTML file in
  `/home/user/gtv/work/heldout-nylon/` outside `audit/` (364 files) for transcriber names in any spelling: Basic Pitch,
  Transkun, YourMT3 / MT3, Noise2Fret, Riley / guitar-fl / gaps / gaps-paper, the haze, `notes_guitar`, Onsets and
  Frames, piano_transcription, CREPE, pYIN, Omnizart, TabCNN, Demucs, `venv-bp`, `/notes/envs`, `/notes/methods`,
  `/notes/runs`. The only hits are the key's own `no_transcriber` derivation string. `key/bin/build.py` and
  `fix1/bin/build_fix.py` write it, and the two truth copies hold it.
- **Imports** across the 145 Python scripts (fetch, readers, builder, check, repair):
  - `numpy`, `scipy`, `librosa`, `soundfile`, `PIL`, `matplotlib`, plus standard-library modules;
  - `pretty_midi`, for the MIDI side file;
  - `mir_eval`, in one script, for onset F-measure;
  - the research's `gtr_common` writers, which import only `csv` and `json`;
  - the agents' own modules (`common`, `attack`, `hr`, `conv`, `reading`, `nbnote_lib`).
- **Subprocesses:** `ffmpeg`, `ffprobe`, `curl` (the fetch), `gtr-eval` and `tools/bin/notes2wav.py` (FluidSynth).
- **Interpreters:** the research's `venv-torch` (the cached modules are cpython-311), the system `python3` and
  `gtr-eval`'s venv for `notes2wav.py`. No script calls the Basic Pitch venv (`venv-bp`).
- **The `gtr-run` ledger** (`/home/user/gtr/ledger/runs.jsonl`, 1,911 runs):
  - 12 runs before this audit name h2-footprints or this work folder: the encode (r1770), the key (r1784, r1819), the
    check (r1855, r1860, r1863) and the repair (r1875, r1876, r1882, r1884, r1891, r1893). None is a transcriber.
  - Of the 673 transcriber-like runs, none names h2-footprints or this work folder. The five that name an `h2-` song
    are lane K's runs on `h2-rise` (another slot) that use `venv-bp`'s Python for numpy work.
- **Elsewhere on the box:** no file named after the song exists outside its own folders and the blog records (I did not
  look inside `/home/user/notes/runs/round2/`). No script outside this work folder names it.

## 6. Counts in the record: FAIL (one wrong sentence, one stale number)

Recomputed from the files (`bin/counts_audit.py` → `out/counts_audit.json`, `logs/counts_audit.log`; the first build
is `orig/h2-footprints.truth.json`).

**Wrong:**
1. **Lines 250-251 (Counts):** "5 of the 9 were notes that are not played, four of them now left out (the fifth,
   94.633 s, is sounded at its slot by the left hand)".
   - The builder's 9 "pitch begins" moves (`derivation.moved`, the `pk:` entries) end at 6.1997, 7.175, 19.499,
     30.6323, 55.0448, 78.9057, 98.65, 106.3648 and 134.101 s.
   - The five not played are 6.200, 30.632, 55.045, 78.906 and 134.101 s (the check's list). **All five are left out**:
     none is in the key, and all five are in `written_not_played`.
   - 94.633 s was never moved: none of the 31 moves starts or ends within 10 ms of it.
   - Fix: "5 of the 9 were notes that are not played; all five are now left out (Repairs)".
2. **Line 247 (Counts):** "median beat 0.998 s, IQR 0.975-1.027". That is the first build's IQR. The repaired key gives
   **0.975-1.025** (p75 1.0246 s), because one beat moved. The median 0.998, the range 0.929-1.170 and the 60.09 bpm
   are right.

**Stale after this audit:** line 17 ("Not yet audited ... the orchestrator's call") and line 316 ("Checked and repaired;
not yet audited"). Point both at this record.

**Reproduced exactly:**
- **Notes:** 278 in 270 events (8 dyads; melody 234, bass 36, chord 8); `conf` 278 / 0 / 0.
  - The first build: 314 in 278 events (36 dyads; melody 242, bass 36, chord 36); 300 / 14 / 0.
  - By string s1 144, s2 98, s4 12, s5 20, s6 4; by fret 0 86, 2 88, 3 88, 5 16. The pitch range matches the record's.
  - First onset 0.360 s, last 143.360 s; `scored_range` [0, 149.142653].
- **The 36 left out:** they are exactly the first-build notes missing from the key, and exactly the
  `written_not_played` slots.
  - 22 were `tab+audio` and 14 `tab` in the first build. All 36 are on one string, 28 in the chord voice and 8 melody.
  - By kind: 22 repeats under the melody, 6 first dyads of a run, 7 first notes of a pair, 1 melody repeat.
  - They are the check's 39 less 56.558, 71.581, 94.633 and 125.945 s, plus the 9.178 s dyad note (`check1.json`).
  - The first build's 14 `tab` notes: 13 dyad notes under a string-1 note, plus 6.200 s. All 14 are left out.
- **Moves:** 31 in `derivation.moved`, all later.
  - The builder's 21: contact peak 10 (+29.0 to +40.6 ms); pitch begins 9 (+40.7 to +168.4; 6 on a flux peak, 3 with
    none); re-plucks 2 (+104.5, +110.3).
  - The repair's 10: +14.3 to +46.4 ms.
  - The Repairs table (before, after, shift, steepest rise, SuperFlux, strength, on a 1 kHz+ peak) equals
    `fix1/out/moves_est.json`. "Within 3 ms of the check's suggestions for eight of the nine and 6 ms before it for
    127.4744 s" holds.
  - The estimates for 19.499 and 102.510 s (19.4973 and 102.508 s) follow from that file. So does the convention: 240
    notes, +24.4 ms (IQR 21.5-27.3) and +8.7 ms (IQR 5.8-8.7), from `fix1/out/conv.json`.
- **What followed the repair:**
  - 16 offsets changed: 13 notes before a left-out one, 2 before a moved note and 1 moved note ("13 ... 3").
  - One beat moved, 127.4601 → 127.4744 s. No beat sits on a left-out slot.
  - 3 chord labels changed (71 segments, the same bounds). The derived key and its second choice reproduce.
  - The cap: P 1.0, R 0.885, F1 0.939 (`fix1/logs/cap_repaired_vs_first.json`).
- **Side events:** 26 left-hand early soundings (20 pull-offs, 6 hammer-ons) 114-281 ms before the key, every key time a
  key onset; 3 clicks at 31.489, 62.978 and 95.457 s.
- **The repair's numbers:**
  - The re-pluck test: U >= 5 in 1.1 % of 1,398 nulls, 225 of the check's 275 heard notes and 4 of its 39. With the
    repaired key the nulls give 0.014.
  - The first dyads (`fix1/logs/firstdyads.txt`): 9.178 s rises +4.2 / +7.4 dB at its 1st / 2nd partials, 15.2 / 25.8 dB
    under the next pluck. The other five rise at most 6.2 dB.
- **Checks after the repair:**
  - The check's scripts: 278 of 278 heard (132 / 105 / 41 by basis), no onset wrong or doubtful. Round 1's two rules
    0.903 (0.809 before). SuperFlux within 50 / 30 ms 1.000 / 1.000 (0.987 / 0.984 before), median 8.7 ms before the
    key, p10-p90 2.9-11.6 ms. Cents +1.4 c from 506 partials of 225 notes, IQR -0.6..+3.0.
  - The builder's self-checks: chroma 0.815 (one measure late 0.542). Key minus attack median 18.2 ms over 131 clear
    attacks, none before its attack, none more than 45 ms after. Mel detector 0.930, all 19 misses on the contact peak;
    SuperFlux-style detector 0.926 / 0.919 within 50 / 30 ms, median -5.8 ms.
  - `check-truth` 2,953 / 0.

## 7. Rights note and credit line: PASS

- **`h2-footprints.md`, "Source and credit" and "Rights note"** are present and match the files:
  - the post (`post.json`: WordPress post 52022, published 2026-12-06 22:42 UTC, categories include Free TABs);
  - the site footer ("Copyright © 2026 Intellimusica", `page.logged-out.html`);
  - the player summary (`vimeo_meta.json`: privacy "disable", embed "public", no signed link kept).
- **The tab's terms:** the footer of both pages of the tab, as rendered at 300 dpi (`frames/tab_footer_p1.png`,
  `_p2.png`), reads "© Intellimusica — Evan Handyside. All rights reserved. For personal use only. Please do not share,
  copy, redistribute, or reproduce this arrangement." That is the record's quote.
- **What follows from the terms:** the record keeps the tab and the key off git and gives counts only. The key and the
  tab are under `/home/user/gtv/` (not in the repo). `git status` shows only the Markdown records for this slot.
- **The credit line** "Footprints, composed and played by Evan Handyside, intellimusica.com" is in the record and in the
  key's `source.attribution`. `source.license` and `license_quote` give the same terms.
- No account and no purchase: the tab came from the public REST API and a public upload, as the record says.

## 8. Nothing private or forbidden in the repo record: FAIL (tab content; nothing private)

**Private items: none.**
- `/home/user/notes/tools/scan.sh` on `h2-footprints.md` and `h2-footprints-check.md`: 0 never-publish hits, no private
  host or link pattern.
- Neither file holds a URL. The hosts named (intellimusica.com, player.vimeo.com, a `wp-content/uploads/` path) are
  public.
- No audio, video, tab image or key file is in the repo. Only the Markdown records for this slot are untracked there.
- `h2-footprints-check.md` gives note indices, times and groups only.

**Tab content against the record's own rule.** The header (lines 10-12) says "this record gives counts and times only:
no string-and-fret content of the tab or the key". These lines give strings with frets or pitch names of key notes at
stated times:
- **Lines 144-149 (tuning check 3):** which open bass string the tab writes in which systems, the ten times where those
  strings are played open, and the pitch each sounds.
- **Line 162:** an open string named at the chorus's start time.
- **Lines 165-166:** name the pitch of a key bass note at its time (70.455 s), and the pitch of the bass ringing at
  15.380 s.
- **Line 288:** relates the pitch of a string-2 note at a stated time (37.901 s) to the ringing bass by a harmonic.
- **Lines 386, 392 and 522-523:** which numbered harmonics of the open bass fall on which partials of the written
  pitch. With the stated tuning that names the pitch, and so the fret, of the string-2 notes in question.

**Fix** (wording only; the evidence stays in the work folder's logs):
- **Lines 144-149:** "each retuned string, open where the piece plays it, sounds the stated pitch (+12.3 to +14.4 dB
  for strings 4 and 5, +7.8 to +8.2 dB for string 6; every alternative falls; times in `logs/bass_rise_*.json`)".
- **Lines 162 and 165-166:** drop the open string and the pitch names; at 70.391 s say "just before
  a bass note".
- **Lines 288, 386, 392 and 522-523:** say "harmonics of the ringing open bass fall on the written pitch's partials",
  without the harmonic numbers or the string.

Counts by string and fret (line 243) and "one fret lower" stay within counts and are not listed here.

## What this audit leaves open

- **The line between left out and kept** among the first-of-a-pair slots is a judgement, as the record says. The
  numbers behind it reproduce.
- **Two doubts the record does not name.** At 13.148 s, the upper partials rise like a very soft re-pluck. At 44.414 s,
  one shared partial jumps 40 dB at a melody pluck. Both are left out, and I agree. Either may draw an extra note from a
  tool.
- **Soft notes kept.** #13 (7.697 s) and #61 (33.744 s) are heard only in upper partials or long windows. A tool may
  miss them.
