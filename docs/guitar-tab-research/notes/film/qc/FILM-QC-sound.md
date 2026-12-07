# FILM-QC-sound, round 2: the NOTES film (AO-110, join j2) through the sound lens

Checked 2026-12-07 by agent notes-film-qc2-sound on the web copy `/home/user/gtv/render/guitar-notes-played.mp4`
(byte-identical to `film/j2/film.mp4` (`cmp`): 957.7 s, 1920x1080 30 fps, AAC-LC 48 kHz stereo, 219.8 kb/s read), with
`film/j2/film_raw.mp4` (video copy + FLAC) as the pre-master reference. Round 1: `FILM-QC-sound.1.md` (its scripts were
reused, patched for the split l01 parts and the new window times). Work folder: `/home/user/gtv/work/notes-film-qc2-sound/`
(`scripts/`, `out/`, `out2/`, `captions/`, `sync/`, `np/`, `frames/`). Chapter starts = each chapter.mp4's frame count / 30
(`offsets.json`), identical to `film/j2/chapters.vtt`: 0, 83.1, 188.767, 292.9, 390.667, 501.333, 653.4, 733.967, 816.967,
915.633, 942.7 s. Placements read from each chapter's `project/index.html` + `compositions/*.html`: 73 voice placements
(68 lines; l01 is two parts in ch01, ch05, ch06, ch07, ch08) and 36 music placements (`out/placements.json`). Each part was
located in the voice stage's `vo/l01.wav` by cross-correlation and its words and voice span taken from there.
No listening (no audio output on this box): every judgement is a measurement named with its file.
Heavy runs through gtr-run, lane `notes/film-qc2-sound`, 2 cores each: r1677, r1678 (r1676 failed on a relative path,
exit 2, rerun as r1678), r1679 to r1682, r1684 to r1687, r1689, r1690, r1692 to r1694. Light probes ran without it: the
raw's loudnorm measurement (`loudnorm_raw.json`), `edgesrc.txt`, `captions/`, `out2/sentences.csv`, `out2/w610.txt`,
`edgebed.txt`, `stray.txt`, `leadin.txt`.

## Verdict: FAIL on one BLOCKING item that is not a sound fault (shared with picture and story); the sound itself passes (4 NIT)

Through the sound lens nothing is wrong or embarrassing on the live page: I -16.0 LUFS, TP -2.3 dBTP, LRA 5.1; no
clipping, no click at any line edge or l01 split point, no dropout, no stray sound; sync sample-exact at all 10 joins and
inside every chapter; every line present in full and in order; every bed at its declared 0.25; every line 1.80 to 2.57 dB
over its chapter's windows (6.10); every listening window heard alone and in sync with its roll, mark and footage; every
caption is the script word for word, starts within -0.12 to +0.21 s of its speech and never sits over a window. Closer is
heard only as its recording. All five round-1 findings are fixed or unchanged-and-still-NIT (section 0).

The one BLOCKING is the never-shown list's "any licence label": "CC BY 3.0" (Three Little Boats footage) in ch01 and ch08
and on the credits, and "GuitarSet (CC BY 4.0)" on the credits, all on screen in j2. The picture lens (problem 1) and the
story lens (BLOCKING 1) already report it; I list it once so this report's verdict follows the brief's rule. It closes with
the lead's decision, not with a sound fix.

## 0. Round-1 sound findings, checked on j2

| round 1 | status on j2 | evidence |
|---|---|---|
| NIT 1, the master is loudnorm's dynamic mode | **not changed** (no fix was asked; finish.py is unchanged). Raw j2 I -17.48, TP -2.33: `"normalization_type": "dynamic"` again. Still NIT 1 below; one new place: ch05 l01b's first 0.2 s after the card pause | `loudnorm_raw.json`, `gaincurve.csv` (r1679), `drift.txt` (r1680) |
| NIT 2, line-final cues linger, three run into a window | **window part fixed**: 0 spoken cues over any window; the 13 cues that end next to a window end 0.02 to 0.10 s before it (cue 119 at 9:04.878, window 9:04.928; cue 132 10:01.733 / 10:01.783; cue 171 13:05.247 / 13:05.297); every bracketed cue starts on its window. **Lingering not changed**: line-final cues still stay up to 1.58 s after the voice (NIT 2 below) | `captions/captions.txt`, `captions/spoken.csv` |
| NIT 3, two unscripted silences | **not changed**: 6:07.3-6:10.6 (ch03 74.4-77.7, 3.28 s) and 14:00.3-14:04.4 (ch08 23.4-27.4, 4.06 s) | `ebur.log` (r1677), `silences.txt` |
| NIT 4, chapter changes silent 3.4-6.7 s | **fixed as asked**: the first word is 1.5 s into every chapter (0.8 s in ch10); silence across each join is now 3.02 to 4.08 s (tail of the chapter before + 1.5 s). The card's reading time now sits inside l01 (the accepted 4.8-6.1 s pauses, section 1) | `out/lines.csv`, `silences.txt` |
| NIT 5, web copy carried the 192k AAC | **fixed**: the web copy is join.py's 256k delivery file (`cmp` identical to `film/j2/film.mp4`; 219.8 kb/s read, as j1's 256k file read 222), faststart (ftyp, moov, free, mdat), two streams, no subtitle stream | `probe.txt` |

## 1. Whole film

- **ffmpeg ebur128 on the web copy** (`ebur.log`, r1677): **I -16.0 LUFS, true peak -2.3 dBTP, LRA 5.1 LU** (low -20.1,
  high -15.0). Own K-weighting -15.99 (`out/summary.txt`, r1678). Inside PRODUCTION 2.7 (-16, at most -1.5 dBTP after
  AAC, LRA under 8).
- **Per minute** (`out/minutes.csv`): 16 minutes from -16.52 (minute 13, which holds the ch07 -> ch08 change and ch08's
  card pause) to -15.46 LUFS (minutes 8 and 12).
- **Clipping** (`out/summary.txt`, astats in `ebur.log`): 0 samples at or over 0.9 full scale, highest 0.7642 (-2.34 dBFS,
  0:41.5, ch00 l04); 0 flat tops (3+ equal samples above 0.5); astats flat factor 0. Placed voice files: 0 samples at or
  over 0.999 in all 73 (`edgesrc.txt`).
- **Mastering** (`loudnorm_raw.json`, `gaincurve.csv` r1679, `drift.txt` r1680): web over raw +0.86 to +1.54 dB at the
  11 probes; per 0.2 s block median +1.50 dB, 1st-99th percentile +0.89 to +1.77. Dynamic, as in round 1 (NIT 1).
- **Narration per line** (`out/lines.csv`, `out2/linelev.csv` r1681, `out2/sentences.csv`): all 68 lines -16.07 (ch00 l02)
  to -15.15 LUFS (ch04 l04), the split l01 measured over both parts' voice spans: ch01 -15.54, ch05 -15.38, ch06 -15.46,
  ch07 -15.31, ch08 -15.45. Chapter medians: ch00 -15.75, ch01 -15.47, ch02 -15.44, ch03 -15.43, ch04 -15.45, ch05 -15.47,
  ch06 -15.44, ch07 -15.48, ch08 -15.45, ch09 -15.47, ch10 -15.34. ch00 rides about 0.3 dB under the rest (the dynamic
  master: chapter gain 1.145-1.152 against 1.176-1.197 elsewhere, `drift.txt`), as in round 1.
- **Measured per part**, the split shows each l01's own sentence-to-sentence level, unchanged from round 1 (the parts are
  the same samples as `vo/l01.wav`, `presence.txt`) but now heard 4.8-6.1 s apart: l01a ch01 -14.09, ch05 -13.65, ch06
  -16.08, ch07 -14.55, ch08 -14.65; l01b ch01 -17.02, ch05 -15.68, ch06 -15.24, ch07 -15.54, ch08 -15.60. The film's 132
  sentences of 1.5 s or more spread -17.78 (p1) to -13.49 (p99), p5 -17.01, median -15.39, p95 -14.23; all ten parts are
  inside it. ch01 l01b is the one worth a note (NIT 4).
- **The 10 joins** (`out/joins.csv`; last line before against first line after, l01 measured whole): 1:23.1 +0.08 dB,
  3:08.8 -0.10, 4:52.9 -0.16, 6:30.7 -0.04, 8:21.3 -0.14, 10:53.4 -0.06, 12:14.0 +0.06, 13:37.0 +0.08, 15:15.6 -0.10,
  15:42.7 -0.04. Every |jump| under 0.2 dB. Measured against the first sentence only (l01a): +1.53 (ch01), +1.59 (ch05),
  -0.68 (ch06), +0.82 (ch07), +0.87 (ch08): sentence level, same as round 1's heard order. Every join falls in silence:
  largest sample step within 10 ms of each join 0.0000, largest step within 1 s at most 0.0152 (ch10's first line).
- **No dropouts, no stray sound**: every 10 ms block where a placed source (times its gain) is above -40 dBFS has the film
  within 10 dB of it, 0 of 64,221 short (`dropout.txt`, r1686). The 138.5 s covered by no placement never rise above -60
  (loudest -96.3 dBFS, `stray.txt`). ch08's lead-in footage (14:30.9-14:48.9) carries no Closer sound: Closer at picture
  time in the film minus the voice, correlation -0.004 (`leadin.txt`).
- **Silences over 3 s** (silencedetect -50 dB, `ebur.log` r1677, `silences.txt`): seventeen.

| film | chapter time | what | scripted? |
|---|---|---|---|
| 0:00.0-0:05.4 (5.40 s) | ch00 0-5.4 | title card, quote card's lead-in | yes (unchanged) |
| 1:21.6-1:24.6 (3.04 s) | ch00 81.6 -> ch01 1.5 | ch00 tail + card, l01a at 1.5 s | yes: card, first word at 1.5 s |
| 1:27.7-1:32.7 (5.04 s) | ch01 4.6-9.6 | l01a "Six recordings of solo fingerstyle guitar." -> l01b | accepted card pause |
| 3:07.3-3:10.3 (3.03 s) | ch01 104.2 -> ch02 1.6 | tail + card | yes |
| 6:07.3-6:10.6 (3.28 s) | ch03 74.4-77.7 | after l05 "Seven of nineteen found." | no: NIT 3 (unchanged) |
| 6:28.8-6:32.2 (3.40 s) | ch03 95.9 -> ch04 1.6 | tail + card | yes |
| 7:12.5-7:18.6 (6.11 s) | ch04 41.9-48.0 | round 1's updates animate | yes: "HOLD 6.0 s ... silent" |
| 8:18.8-8:22.8 (4.08 s) | ch04 108.1 -> ch05 1.5 | tail + card | yes |
| 8:24.5-8:30.6 (6.13 s) | ch05 3.2-9.3 | l01a "Five note finders:" -> l01b | accepted card pause (the longest; voice to voice 6.05 s) |
| 10:51.9-10:54.9 (3.05 s) | ch05 150.5 -> ch06 1.5 | tail + card | yes |
| 10:57.6-11:03.3 (5.70 s) | ch06 4.3-10.0 | l01a "Can Claude Opus pick without the answer?" -> l01b | accepted card pause |
| 12:17.6-12:22.5 (4.84 s) | ch07 3.7-8.5 | l01a "A guitar cannot play everything:" -> l01b | accepted card pause |
| 13:34.4-13:38.5 (4.07 s) | ch07 80.5 -> ch08 1.6 | tail + card | yes |
| 13:40.4-13:45.9 (5.50 s) | ch08 3.4-8.9 | l01a "Then the rules were frozen:" -> Closer's bed | accepted card pause |
| 14:00.3-14:04.4 (4.06 s) | ch08 23.4-27.4 | rules card after l02 | no: NIT 3 (unchanged) |
| 15:14.2-15:17.2 (3.02 s) | ch08 97.2 -> ch09 1.5 | tail + card | yes |
| 15:53.0-15:57.7 (4.67 s) | ch10 10.3-15.0 | the roll finishes | yes: "HOLD 4.0 s ... silent" |

  The five card pauses measure 4.84 to 6.13 s, as described ("5-6 s"); ch05's is 0.13 s over.

## 2. Sync

- **Sound against the film at the frame-count starts** (`drift.txt`, r1680): each chapter.mp4's audio cross-correlated
  with the web copy at its start, middle and end (8 s probes, +-1.5 s search): 33 of 33 probes lag -0.08 to +0.08 ms (at
  most 4 samples, the AAC re-encode), correlation 0.9984 to 1.0000. Drift at the joins: 0. ch07's chapter.mp4 (written
  21:22:37, one minute before the join) is the one in j2.
- **Picture against the chapters** (`vframe.txt`, r1690): the film's frame equals chapter.mp4's frame at offset 0 frames
  (mean difference 0.000) in ch01, ch02, ch03, ch05, ch06, ch07, ch08 (twice: the moving lead-in at 60 s and the window at
  72.5 s) and ch10.
- **Web copy against film_raw** (`drift.txt`): lag 0.00 ms at 11 probes from 0:10 to 15:35.

## 3. PRODUCTION 6.10 on the joined film

- **Voice against the windows** (`out/windows.csv`, `out2/w610.txt`): 33 un-ducked windows, 2.5 s (ch01 wells) or 4.35
  to 4.95 s, voice overlap 0.00 s for all 33. Line minus window, every line (l01 whole) against every window of its
  chapter: ch01 1.89-2.57 dB, ch02 1.89-2.46, ch03 1.94-2.42, ch04 1.83-2.44, ch05 1.96-2.32, ch06 1.80-2.13, ch07
  1.93-2.26, ch08 2.10-2.31. All inside 1.5-3. Every window asset -19.0 to -19.2 LUFS (`musicsrc.txt`, r1685).
- **Voice edges** (`out/edges.csv`, `edgesrc.txt`, `edgebed.txt`): the 73 placed files start and end on sample 0; their
  largest edge step times 0.71 is 0.0070 (ch03 l05); the l01 parts 0.0001 to 0.0068 (ch01 l01a start, its voice 15 ms in).
  Every split was cut in silence: 10 ms RMS at the cut -80 (ch01), -71 (ch05), -64 (ch06), -66 (ch07), -74 dBFS (ch08)
  (`vo/l01.wav` read around `file_off`). In the film, 11 edges step over 0.008: ch01 l01a start 1:24.6 (0.0084, the voice
  itself), ch03 l05 start (0.0084, same as round 1), 6 under a bed whose own step explains them (`edgebed.txt`: ch00 l03
  start/end 0.0251/0.0217 against the bed's 0.0384/0.0334; ch02 l06 end, l07 start 0.0099/0.0128 against 0.0138/0.0184;
  **ch08 l01b start 13:46.5 0.0155 against Closer's bed at 1.0, 0.0223, and l01b end 13:53.6 0.0292 against the bed
  ramping, 0.0401**), and 3 where the next line's voice starts inside the earlier file's silent tail (ch04 l01 end 6:42.8,
  ch06 l05 end 12:03.2, **ch07 l01b end 12:29.2**: l01b's last 300 ms -65.5 dBFS). No click.
- **Beds under the voice** (`under.txt` r1684, `bedlag.txt` r1687): ch00 Steal My Girl 0:27.4-0:54.7 at **0.249** of the
  voice (R2 0.999, lag 0); ch02 A soft collision of breath 4:37.3-4:50.5 at **0.254** (lag -2 samples); ch08 Closer
  13:47.0-13:53.2 (now under l01b) at **0.258** (lag -2 samples). Bed against its own full-level stretch: 0.415/1.685 and
  0.422/1.708 = 0.246-0.247. Declared 0.25. ch08's duck lands 0.04 s before l01b's first word (13:46.93 / 13:46.97) and
  comes back 0.05 s after its last (13:53.29 / 13:53.34); Closer then plays alone at full level 2.8 s (13:53.7-13:56.5,
  the fix's design), fades by 13:56.9, about 1 s of silence, l02.

## 4. Listening windows

- **Heard alone**: every window plays with no narration (section 3); the shortest voice-to-voice gap anywhere is 0.495 s
  (ch06 l01b -> l02, 11:11.5; `out/overlaps.csv`), so no line runs into another.
- **Sync against the timelines the rolls and cursors are drawn from** (`sync/sync_film.txt`, r1689, kit `sync_check.py` on
  the web copy at film time, all 35 windows and the ch00 bed; ch06-ch08 window times now read from each chapter's
  `data/plan.json` / `build-log.json`): synthesized windows +3.2 to +8.1 ms (ch01 2:24.6 +5.0, 2:43.1 +3.7; ch02 3:38.7
  +5.0, 3:44.1 +5.2, 4:24.6 +5.4, 4:29.8 +3.9; ch03 5:53.9 +4.8, 5:59.3 +3.3; ch04 7:44.4 +3.7, 7:49.8 +4.5, 7:55.2
  +4.5; ch05 9:04.9 +6.4, 9:10.2 +6.2, 9:15.5 +5.6, 10:07.3 +8.1, 10:12.8 +6.3, 10:18.3 +8.0; ch06 11:37.5 +6.9, 11:42.4
  +7.7, 11:47.3 +6.3; ch07 13:10.8 +3.2, 13:16.3 +4.2); recording windows -27.5 to +1.7 ms (ch00 bed 0:25.8 -18.4 and
  0:55.1 -24.9; ch01 wells 1:37.1 +1.3, 1:40.3 -27.5; ch01 2:19.2 -16.8; ch02 4:19.4 +1.7; ch03 5:48.5 -18.0; ch05 10:01.8
  -22.4; ch07 13:05.3 -17.4), the source recordings' own reading (key onsets against real attacks), as in round 1.
  Held-back songs against their own recordings' onsets, never their keys: ch01 Closer 1:48.8, September 1:52.0, Boats
  1:55.2 and ch08 Closer 14:48.9 all 0.0 ms. Every value within 3 ms of round 1's.
- **ch08's moving Closer footage against the sound** (`footsync.txt` r1692, `footmatch.txt` r1693): the well's motion
  matches its asset (`closer-54.37.mp4`, picture time = song time) at -33 ms (one film frame) at 14:33 and 14:41
  (correlation 0.97, 0.95); in the window (14:48.9-14:53.5) the film frame matches the asset at 0 to +1 asset frame
  (0-20 ms) at +0.5, +1.5, +2.5 and +3.5 s, while the sound is closer.wav at 72.6 s (offset 0.0 ms, `recsrc.txt`). Hands
  and sound agree within a frame.
- **NOW PLAYING marks and rolls** (`np/sheet-*.jpg`, r1694: frames 0.25 s before and after each window's start and end,
  looked at for ch01, ch05, ch06, ch07, ch08): the mark (or ch08's pill, replacing the tag) is off at -0.25 s, on at
  +0.25 s, on at end -0.25 s, off by end +0.35 s; the roll cursor sweeps from the window's first to its last second; the
  ch01 wells light the well whose recording plays (Imagine, A soft collision of breath, Closer, September, Boats in
  order).

## 5. Every narration line, in full and in order

- `presence.txt` (r1682): script.md, voice.json and the placements list the same lines in the same order in all 11
  chapters (68 lines; l01 as two consecutive parts in five chapters). Each placed file is found in the web copy at its
  placement, lag 0.00 to -0.02 ms, correlation 0.934 to 1.000 (lowest where the next line or a bed plays over the file's
  silent tail: ch04 l01 0.934, ch08 l01b 0.948 under Closer), gain over the placement 1.558 to 1.688 (the master), first
  and last voiced second at the gain of the whole line: no line cut, faded or missing.
- **The l01 parts**: each part equals `vo/l01.wav` sample for sample away from its 30 ms edges (max difference 0.000000)
  at [0, cut] and [cut, end]; the parts meet exactly (no gap, no overlap). Not placed: ch05 12.160-13.003 s of
  `vo/l01.wav` (peak -42.9 dBFS) and ch08 9.205-9.567 s (peak -36.8 dBFS), both starting 0.35 s after `voice_to_s`: the
  breath-and-room tail those two chapters cut from every line, as in round 1. No word is lost.
- Other placed files against the voice stage: as round 1 (edge fades on ch03 l02, ch04 l05, ch06 l02; 10 ms pads on
  ch00 l04, ch01 l02; ch02, ch05, ch08 cut 0.35 s after the voice).

## 6. Captions (`film/j2/captions.vtt`, 206 cues)

- **Format** (`captions/captions.txt`): numbered 1-206 in order, none overlapping, every cue 1 to 7 s, at most 2 lines of
  at most 44 characters, escapes clean. No cue spans a chapter join; the nearest is cue 160 (ch06 l06), ending 0.08 s
  before 12:14.0.
- **Text**: the 173 spoken cues joined per line equal the script line exactly for all 68 lines (l01's cues joined across
  its two parts).
- **Start against the speech** (`captions/cuestart.csv`): every spoken cue starts -0.12 to +0.21 s from the heard onset of
  its words; the largest is cue 163 (12:26.7, ch07 l01b "nothing out of the hand's reach.", +0.21 s), then cue 186 (+0.18).
  None leads or lags by 0.3 s. The split parts: each l01a cue starts -0.06 to -0.01 s from the voice and ends 0.29 to
  0.41 s after it, so no caption sits over the silent card pause; each l01b cue starts -0.04 to +0.09 s from the voice.
- **End against the speech** (`captions/spoken.csv`): mid-line cues hand over to the next at a sentence pause. Line-final
  cues stay up to 1.58 s after the voice (NIT 2). 0 spoken cues over a listening window.
- **Bracketed cues**: 33, one per window, each starting on its window and ending at its end, no speech under any
  (`captions/captions.txt`); no window without one.

## 7. Never shown, in the sound

- `recsrc.txt` (r1685): every recording window and bed is the named song's own recording at the named seconds (asset
  against `songs/<song>/<song>.wav`: offset 0.0 ms, correlation 0.980 to 1.000). Closer is heard only as its recording
  (1:48.8 well, 13:45.9 bed from 30.0 s, 14:48.9 window from 72.6 s; the lead-in footage is silent); September and Three
  Little Boats only as theirs (1:52.0, 1:55.2). Every synthesized window is drawn from Steal My Girl, Imagine or A soft
  collision of breath notes. No sound of the key or of a tool for any held-back song; nothing of Aaron's own recordings or
  of AO-078.
- Stereo: synthesized windows L/R identical; recordings carry their own image (balance -1.72 to +2.42 dB, L/R correlation
  0.68 to 1.00). Nothing out of phase.

## BLOCKING

1. **Licence labels on screen (outside the sound lens; the same item as FILM-QC-picture problem 1 and FILM-QC-story
   BLOCKING 1).** The brief's never-shown list includes "any licence label", and these are in j2:
   - about 1:55.2-1:57.8 (ch01 32.1-34.7 s), the Three Little Boats lower third: "Pete Lumb · nylon · standard · no capo ·
     **video CC BY 3.0**, Culture Vannin" (`frames/f116.0-bottom.png`; `ch01-recordings/project/compositions/ch01-lt5.html`).
   - ch01's source line under the wells: "... Culture Vannin 2019, Wikimedia Commons, **CC BY 3.0**, cut and cropped"
     (same frame; `ch01-wells.html`).
   - 13:46.5-13:57 (ch08 s2): the source line "... Wikimedia Commons, **CC BY 3.0**, cut and cropped"
     (`frames/f830.0-bottom.png`; `ch08-new-songs/project/compositions/s2c.html`).
   - The credits, 15:46-15:53 (ch10 3-11 s): "... via Wikimedia Commons, **CC BY 3.0**." and "**GuitarSet (CC BY 4.0)**: 24
     clips by six players, for choosing thresholds" (`frames/f948.png`, `f951.png`).

   ch10's fix kept them on purpose ("they credit people's work", `ch10-credits/PROGRESS.md`). GuitarSet is a dataset the
   film neither shows nor plays, so it is the kind of label Aaron's rule takes out. The four Three Little Boats labels are
   the footage's own licence, whose terms ask for it to be named with the reused clip, and the post carries the same
   words. Smallest fix: remove "(CC BY 4.0)" after GuitarSet in `ch10-credits/project/build.py` and either (a) write the
   Three Little Boats "CC BY 3.0" down as the one accepted exception, or (b) remove it from ch01 `build.py` (lt5 meta and
   the source line), ch08 `build.py` (s2 source line) and ch10. Either way ch10 is re-rendered (and ch01 and ch08 for
   (b), lengths unchanged), then joined and mastered again. For the sound: none of these chapters' timings would move, so
   every number above carries over if the lengths stay the same. Re-run `drift.py` and the caption merge after the join.

## NIT

1. **The master is still loudnorm's dynamic mode, not a plain gain** (round-1 NIT 1, unchanged). Raw j2 I -17.48 LUFS, TP
   -2.33 dBTP; finish.py asks for linear at TP -2.5, which +1.48 dB cannot meet, so loudnorm rides the gain (median
   +1.50 dB, 1st-99th percentile +0.89 to +1.77). Where it shows: 0:25.8 (ch00 25.8 s, Steal My Girl's first second at
   full level +3.95 dB, settled by 0:26.4), 4:36.8 (ch02 88.0 s, the bed's quiet fade-in, up to +4.16 dB on a -44 dBFS
   block), 4:52.0-4:52.2 (ch02's bed fade-out, +2.4/+2.8), 7:18.6 (ch04 l05's first 0.2 s, +2.38), **8:30.6 (ch05 9.3 s,
   l01b's first 0.2 s after the 6.1 s card pause, +2.21; new place, same cause)**, 11:47.2-11:47.8 (ch06 Opus's window
   +2.5 to +3.1 dB, as round 1). The opening chapter rides about 0.3 dB under the rest. Every delivery number and every
   6.10 check still passes on the web copy. Evidence: `loudnorm_raw.json`, `gaincurve.csv` (r1679), `drift.txt` (r1680),
   `out2/linelev.csv` (r1681). Fix only if the film is mastered again: in `kit/tools/finish.py`, a plain gain with a
   limiter before the AAC encode (e.g. `volume=1.48dB,alimiter=limit=0.70:level=false`), video stream-copied.
2. **Line-final captions still linger after the voice** (round-1 NIT 2, second half, unchanged). 35 cues stay over 0.6 s
   after the last voiced frame, 10 over 1.0 s: cue 203 (15:33.3-15:37.3, ch09 l02 "so the person can fix single notes.")
   1.58 s; cue 12 (0:50.7-0:56.2, ch00 l04) 1.52; cue 92 (ch04 l02) 1.20; cue 5 (ch00 l02) 1.19; cue 149 (ch06 l03) 1.15;
   cue 83 (ch03 l06) 1.09; cue 160 (12:10.7-12:13.9, ch06 l06) 1.06, up to 0.08 s before the chapter change; cue 187 (ch08
   l04) 1.04; cue 68 (ch03 l01) 1.03; cue 99 (ch04 l05) 1.02. The words are right, nothing else is said meanwhile, and none
   reaches a window, so it reads as an ordinary hold. Evidence: `captions/spoken.csv`. Fix, captions only, no render: in
   `merge_cues.py` end each line-final cue at min(next cue start, the line's last voiced frame + 0.3 s), then rebuild
   `film/j2/captions.vtt`.
3. **Two unscripted silences inside chapters** (round-1 NIT 3, unchanged): 6:07.3-6:10.6 (ch03 74.4-77.7, 3.28 s after l05
   while the verdict pass holds) and 14:00.3-14:04.4 (ch08 23.4-27.4, 4.06 s on the rules card after l02). Reading time on
   a full screen. Evidence: `ebur.log`, `silences.txt`. Fix only on a re-render: start ch03 l06 / ch08 l03 about 2 s earlier.
4. **ch01's l01b, now heard on its own, is the line's quiet half, close to the wells that follow.** "Every method was built
   and adjusted on these three." (1:32.7-1:36.4, ch01 9.6-13.3 s) measures -17.02 LUFS, 2.9 dB under l01a's "Six
   recordings of solo fingerstyle guitar." (-14.09) five seconds before it, and 0.6 to 0.8 dB over the five 2.5 s wells
   that start 0.7 s after it (-17.63 to -17.83). The samples are the voice stage's own (round 1 played them as one line),
   the line measured whole is -15.54 and 1.89-2.57 dB over the windows (6.10 holds), and the sentence is inside the film's
   sentence spread (p5 -17.01). The pause makes the drop easier to hear, nothing more. The other parts sit -13.65 to
   -16.08 (ch05's "Five note finders:" the loudest, -13.65, 1.6 dB over ch04's last line across the join). Evidence:
   `out/lines.csv`, `out2/linelev.csv` (r1681), `out2/sentences.csv`. Fix: none needed; on any re-render of ch01, place
   `vo-l01b` at `data-volume` 0.85 instead of 0.71 (+1.6 dB, to about -15.4).

## Not done

- No listening by ear (no audio output on this box); every judgement is a measurement named with its file.
- NOW PLAYING sheets were looked at for ch01, ch05, ch06, ch07, ch08; those for ch02, ch03, ch04 are in `np/` and their
  windows are covered by the sync numbers in section 4 (their chapters' timings did not change except by the card hold).
- The never-publish hash check was not run again (the lead ran it on j2's captions.vtt and chapters.vtt: 0 hits); the
  caption text is the script word for word.
- Nothing under `ch*/` or `film/` was changed except this report; the render lock was not touched; nothing committed.
