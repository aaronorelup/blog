# FILM-QC-sound: the NOTES film (AO-110) through the sound lens

Checked 2026-12-07 by agent notes-film-qc-sound on the web copy `/home/user/gtv/render/guitar-notes-played.mp4`
(944.4 s, 1920x1080 30 fps, AAC-LC 48 kHz stereo), with `film/j1/film_raw.mp4` (video copy + FLAC) as the pre-master
reference. Model: AO-082's `/home/user/gtv/production/FILM-QC-sound.md` (and `.1.md`), every check of it done again here
plus captions and the never-shown sounds. Work folder, scripts and raw outputs: `/home/user/gtv/work/notes-film-qc-sound/`
(`scripts/`, `PROGRESS.md`). Chapter starts are each chapter.mp4's frame count / 30 (`offsets.json`; identical to
`film/j1/chapters.vtt`: 0, 83.1, 186.5, 293.267, 391.033, 501.7, 650.633, 728.167, 808.5, 902.333, 929.4 s). Placements
come from each chapter's `project/index.html` + `compositions/*.html` (68 narration lines, 36 music placements,
`out/placements.json`); voice spans from `voice.json` (`voice_from_s` / `voice_to_s`) and the placed files themselves.
No listening by ear (no audio output on this box): every judgement below is a measurement named with its file.
Heavy runs went through gtr-run, lane `notes/film-qc-sound`, 2 cores each: r1616, r1619, r1622 (r1621 failed on a
24-bit WAV read and was rerun as r1622), r1623, r1625 to r1633. Light probes (caption checks, file edges, the raw's
loudnorm measurement) ran without it.

## Verdict: PASS, nothing BLOCKING (5 NIT)

Nothing would be wrong or embarrassing on the live page through this lens. Sync is sample-exact at every join, every
line is present in full and in order, no clipping, no click, no dropout, no stray sound, every bed at its declared
gain, every window 1.69 to 2.54 dB under the voice and heard alone, truth before tool everywhere, every caption's text
is the script and every cue starts within 0.18 s of its speech. Closer is heard only as its recording.
The NITs: the master is loudnorm's dynamic mode, not a plain gain (NIT 1); line-final captions linger 0.3 to 1.6 s
after the voice, three of them 0.05 to 0.41 s into a listening window (NIT 2); two short unscripted silences inside
chapters (NIT 3); long silent chapter changes (NIT 4); the web copy's AAC is 192k, not join.py's 256k (NIT 5).

## 1. Whole film

- **ffmpeg ebur128 on the web copy** (`ebur.log`, r1616): **I -16.0 LUFS, true peak -2.3 dBTP, LRA 4.9 LU** (low
  -19.9, high -15.0). Own K-weighting -16.00 (`out/summary.txt`, r1622). Inside PRODUCTION 2.7 (-16, at most -1.5
  dBTP after AAC, LRA under 8).
- **Per minute** (`out/minutes.csv`): 16 minutes from -16.48 (min 1, which holds the 5.6 s ch00->ch01 silence) to
  -15.62 LUFS (min 8). No minute more than 0.5 LU off -16.
- **Clipping** (`out/summary.txt`): 0 samples at or over 0.99 full scale (0 over 0.9), highest 0.7697 (-2.27 dBFS, at
  2:29.5, ch01 l05); 0 flat tops (3+ equal samples above 0.5). Placed narration files: 0 samples at or over 0.999 in
  all 68 (`edgesrc.txt`).
- **Mastering** (`loudnorm_raw.json`, `gaincurve.csv` r1623, `drift.txt` r1619): the raw join measures I -17.48 LUFS,
  TP -2.39 dBTP. finish.py asks loudnorm for linear mode at TP -2.5; +1.48 dB of gain would put the peak at -0.91,
  so loudnorm fell back to dynamic mode. See NIT 1.
- **Narration per chapter** (`out/chapters.csv`, median of the lines' voice spans): ch00 -15.76, ch01 -15.49, ch02
  -15.48, ch03 -15.46, ch04 -15.48, ch05 -15.51, ch06 -15.50, ch07 -15.50, ch08 -15.47, ch09 -15.50, ch10 -15.37 LUFS;
  all 68 lines -16.10 to -15.18. ch00 sits about 0.3 dB under the rest because the dynamic master rides it about
  0.3 dB lower (NIT 1); nobody will hear it.
- **The 10 joins** (`out/joins.csv`, last line before vs first line after): 1:23.1 -0.14 dB, 3:06.5 -0.09, 4:53.3
  -0.18, 6:31.0 -0.04, 8:21.7 -0.26, 10:50.6 -0.20, 12:08.2 +0.08, 13:28.5 +0.19, 15:02.3 -0.11, 15:29.4 -0.03. Every
  |jump| under 0.3 dB. Every join falls in silence: largest sample step within 10 ms of each join 0.0000.
- **No dropouts, no stray sound**: every 10 ms block where a placed source (times its gain) is above -40 dBFS has the
  film within 10 dB of it, 0 of 64,209 short (`dropout.txt`, r1633). The 127 s of the film covered by no placement
  never rise above -60 (loudest -94.8, `stray.txt`).
- **Silences over 3 s** (silencedetect -50 dB, `ebur.log`): twelve.

| film | chapter time | what | scripted? |
|---|---|---|---|
| 0:00.0-0:05.4 | ch00 0-5.4 | title card, then the quote card's lead-in | yes: "HOLD 4.0 s: the finished title card; silence" (built 4.5 s + 0.9) |
| 1:21.6-1:27.2 (5.6 s) | ch00 81.6 -> ch01 4.1 | ch00 tail 1.5 s + ch01 card | card hold yes (1.5 s scripted, 4.1 s built): NIT 4 |
| 3:05.0-3:10.7 (5.6 s) | ch01 101.9 -> ch02 4.2 | tail 1.5 s + card | as above: NIT 4 |
| 6:07.7-6:10.9 (3.3 s) | ch03 74.4-77.7 | after l05 "Seven of nineteen found.", the verdict pass held before s5 | no: NIT 3 |
| 6:29.2-6:32.6 (3.4 s) | ch03 95.9 -> ch04 1.5 | tail 1.9 s + card | card hold yes |
| 7:12.9-7:19.0 (6.1 s) | ch04 41.9-48.0 | round 1's twenty updates animate | yes: "HOLD 6.0 s ... silent" |
| 8:19.1-8:25.9 (6.7 s) | ch04 108.1 -> ch05 4.2 | tail 2.6 s + card | card hold yes, length NIT 4 |
| 10:49.1-10:54.2 (5.2 s) | ch05 147.4 -> ch06 3.6 | tail 1.5 s + card | NIT 4 |
| 12:08.1-12:11.8 (3.7 s) | ch06 77.4 -> ch07 3.6 | card | card hold yes |
| 13:26.0-13:32.6 (6.6 s) | ch07 77.8 -> ch08 4.1 | tail 2.5 s + card, then the Closer bed | NIT 4 |
| 13:47.1-13:51.1 (4.0 s) | ch08 18.6-22.6 | the rules card after l02 "Each method ran once on each song." | no: NIT 3 |
| 15:39.7-15:44.4 (4.7 s) | ch10 10.4-15.0 | the roll finishes | yes: "HOLD 4.0 s: the roll finishes, silent" |

## 2. Sync

- **Sound against the film at the frame-count starts** (`drift.txt`, r1619): each chapter.mp4's audio cross-correlated
  with the web copy at its start, middle and end (8 s probes, +-1.5 s search): 33 of 33 probes lag -0.08 to +0.08 ms
  (at most 4 samples, the AAC re-encode), correlation 0.9983 to 0.9998. Drift at the joins: 0.
- **Picture against the chapters** (`vframe.txt`, r1632): the film's frame equals chapter.mp4's frame at offset 0
  frames (mean difference 0.000) in ch01, ch03, ch05, ch07, ch08, ch10, on moving rolls and cursors. So the film's
  sound-to-picture is each chapter's own.
- **Web copy against film_raw** (`drift.txt`): lag 0.00 ms at 11 probes from 0:10 to 15:35.

## 3. PRODUCTION 6.10 on the joined film (all 11 chapters)

- **Voice against the windows** (`out/windows.csv`: each line's voice span against each window's span heard alone, in
  the web copy): 33 un-ducked windows, every one 4.35 to 4.95 s (the ch01 wells 2.5 s, as planned), every one with
  no narration over it (voice overlap 0.00 s for all 33). Line minus window, over every line of the chapter: ch01
  1.73-2.54 dB, ch02 1.86-2.44, ch03 1.89-2.43, ch04 1.83-2.40, ch05 1.91-2.29, ch06 1.69-2.19, ch07 1.93-2.27,
  ch08 2.07-2.27. All inside 1.5-3. Every window asset measures -19.0 to -19.2 LUFS (`musicsrc.txt`, r1625).
- **Voice edges** (`out/edges.csv`, 136 edges; `edgesrc.txt`; `edgemusic.txt`): the 68 placed files start and end on
  sample 0; their largest step within 10 ms of an edge, times the 0.71 placement, is 0.0070 (ch03 l05). In the film,
  7 edges step over 0.01: 4 have a bed playing and the bed alone gives the step (ch00 l03 start 0:27.2 and end 0:40.7,
  bed steps x 0.25-0.3 x master = 0.023/0.024 against 0.024/0.021 measured; ch02 l07 start 4:43.9, 0.0131 = 0.0131;
  ch08 l01 end 13:42.9, the Closer bed ramping back to 1.0), and 3 are the next line's first word starting inside the
  earlier file's silent tail (ch04 l01 end 6:43.2, ch06 l05 end 11:57.4, ch07 l01 end 12:20.8; tails -54 to -66 dBFS;
  the voices themselves are 0.58 to 0.62 s apart, `out/overlaps.csv`). No click. Music windows start and end on 0 with
  10-20 ms fades (`musicsrc.txt`).
- **Beds under the voice** (`under.txt`, r1626: the web copy over each ducked stretch fitted to its placed sources, lag
  0): ch00 Steal My Girl recording 0:27.4-0:54.7 at **0.249** of the voice's gain (R2 0.998); ch02 A soft collision of
  breath 4:37.6-4:50.8 at **0.251** (R2 0.989); ch08 Closer 13:33.8-13:42.5 at **0.250** (R2 0.999). Declared 0.25 on
  -19.0/-19.1 LUFS assets: 12 dB under the voice, audible. Ramps 0.35 to 0.43 s; no gap over 1 s between lines inside
  any ducked stretch.

## 4. Listening windows

- **Heard alone**: every window plays with no narration (section 3); the shortest gap between two lines anywhere is
  0.505 s (`out/overlaps.csv`), so no line runs into another.
- **Truth first** in every group: ch01 recording, key, guitar-fl; ch02 key, checkpoint and recording, key, checkpoint;
  ch03 recording, key, Noise2Fret; ch04 key, row 0, last row; ch05 key, checkpoint, vote and recording, key,
  guitar-gaps, averaged output; ch06 key, vote, Opus's pick; ch07 recording, key, vote. ch08 plays only the Closer
  recording.
- **Sync against the timeline the rolls and cursors are drawn from** (`sync/sync_film.txt`, r1627, kit
  `sync_check.py` on the web copy at film time, all 35 windows and the ch00 bed): synthesized windows +3.3 to +8.4 ms
  (ch01 key 2:22.3 +5.0, fl 2:40.8 +3.7; ch02 3:39.0 +6.1, 3:44.4 +6.1, 4:24.9 +5.4, 4:30.1 +4.5; ch03 5:54.3 +4.8,
  5:59.7 +3.3; ch04 7:44.7 +5.3, 7:50.1 +4.9, 7:55.5 +5.0; ch05 9:02.2 +6.5, 9:07.5 +6.2, 9:12.8 +4.4, 10:04.5 +8.1,
  10:10.0 +6.3, 10:15.5 +7.5; ch06 11:31.7 +7.2, 11:36.6 +8.4, 11:41.5 +6.3; ch07 13:02.3 +3.6, 13:07.8 +4.5);
  recording windows -27.5 to +1.7 ms (ch00 bed 0:25.8 -18.4; ch01 wells 1:34.9 +1.3, 1:38.1 -27.5, 2:16.9 -16.8;
  ch02 4:19.7 +1.7; ch03 5:48.9 -18.2; ch05 9:59.0 -25.4; ch07 12:56.8 -17.4), which the source recordings read the
  same (the key's onsets against the real attacks; chapter QC sync.txt files). Held-back songs measured against their
  own recordings' onsets, never their keys: ch01 Closer 1:46.6, September 1:49.8, Boats 1:53.0 and ch08 Closer 14:35.6
  all 0.0 ms. Every value equals the chapter's own QC within 2 ms (the detector's hop is 5.3 ms), except the ch00 bed's
  1 s at full level after l04 (0:55.1): -24.9 ms on 2 of 3 onsets against the chapter's -12.9 on 2 of 2 (one more onset
  falls inside the span at film time; a real recording, not a placement shift: the drift probes read 0).
- **NOW PLAYING marks and rolls** (`np/sheet-*.jpg`, r1628: frames 0.25 s before and after each window's start and end,
  looked at for ch01, ch03, ch05, ch06): the mark is on the row being heard from +0.25 s and off by +0.35 s after the
  end; the roll cursor sweeps from the window's first to its last second; the ch01 wells light the well whose recording
  plays.

## 5. Every narration line, in full and in order

- `presence.txt` (r1629): script.md, voice.json and the placements list the same lines in the same order in all 11
  chapters (68 lines). Each placed file is found in the web copy at its placement, lag 0.00 to -0.02 ms, correlation
  0.93 to 1.00 (the lowest where a bed or the next line plays over the file's silent tail), gain over the placement
  1.55 to 1.69 (the master's gain), and the first and the last voiced second at the same gain as the whole line: no
  line cut, faded or missing. `data-duration` equals the file's length for all 68.
- The placed files are the voice stage's `vo/lNN.wav` (`assetdiff.txt`): the same samples, except edge fades of 1 to
  24 ms (ch03 l02, ch04 l05, ch06 l02), 10 ms of silence put in front (ch00 l04, ch01 l02; the captions follow it), and
  the ch02, ch05 and ch08 files cut 0.35 s after `voice_to_s` (what is cut starts 0.35 s after the voice and peaks at -34.7 dBFS at most: breath and room, `assetdiff.txt`).
- The three lines voice.json keeps above 5 % (ch02 l02, ch05 l01, ch10 l01) differ from the script only in how Scribe
  spells names (Reilly, Transcon, Lum, the domain); no word missing.

## 6. Captions (`film/j1/captions.vtt`, 204 cues)

- **Format** (`captions/captions.txt`): numbered 1-204 in order, none overlapping, every cue 1 to 7 s, at most 2 lines
  of at most 44 characters, escapes clean. never-publish hash check (EMBED 2.4) on captions.vtt and chapters.vtt: 0 hits.
- **Text**: the 171 spoken cues joined per line equal the script line exactly for all 68 lines.
- **Start against the speech** (`captions/cuestart.csv`): every spoken cue starts -0.12 to +0.175 s from the heard
  onset of its words (line starts against the file's first voiced 10 ms; sentence starts against the end of the pause
  before them). None leads or lags by 0.3 s.
- **End against the speech** (`captions/spoken.csv`): mid-line cues hand over to the next at most 0.47 s after the
  voice (a sentence pause). Line-final cues stay 0.31 to 1.58 s after the voice (median 0.64; 35 over 0.6 s, 11 over
  1.0 s), and three run into a listening window: NIT 2.
- **Bracketed cues**: 33, one per listening window, each inside its window with no speech under it; no window without
  one. Three start late because the cue before them runs on (NIT 2).

## 7. Never shown, in the sound

- `recsrc.txt` (r1630): every recording window and bed is the named song's own recording at the named seconds (asset
  against `songs/<song>/<song>.wav`: offset 0.0 ms, correlation 0.980 to 1.000). Closer is heard only as its recording
  (1:46.6 well, 13:32.6 bed, 14:35.6 window); September and Three Little Boats only as their recordings (1:49.8,
  1:53.0). Every synthesized window is drawn from Steal My Girl, Imagine or A soft collision of breath notes. No sound
  of the key or of a tool for any held-back song; nothing of Aaron's own recordings or of AO-078.
- Stereo: synthesized windows L/R identical (balance 0.00 dB); recordings carry their own image (balance -1.72 to
  +2.42 dB, L/R correlation 0.68 to 1.00). Nothing out of phase.

## NIT

1. **The master is loudnorm's dynamic mode, not a plain gain.** Whole film; clearest where sound starts after digital silence: 0:25.8 (ch00
   25.8 s, the Steal My Girl bed's first second at full level gets up to +3.9 dB against the film's median +1.5,
   settling by 0:27.0), 4:37.0 (ch02 90.5 s, the quiet start of the bed's fade-in, up to +5.0 dB, back to +1.6 within
   0.8 s), 7:19.0 (ch04 48.0 s, l05's first 0.2 s, +2.5 dB) and 11:41.5 (ch06 50.9 s, Opus's window starts 1.5 dB over
   the key and vote windows' gain and settles within 1.4 s; integrated +0.2 dB over them). The opening chapter rides about 0.3 dB under the rest (gain median +1.17 dB against +1.44 to +1.51).
   Evidence: `loudnorm_raw.json` (raw I -17.48, TP -2.39; `"normalization_type": "dynamic"` at TP -2.5),
   `gaincurve.csv` (r1623: gain per 0.2 s, median +1.48, 1st-99th percentile +0.86 to +1.74 dB), `drift.txt` (r1619:
   web vs raw +0.83 to +1.69 dB). Every delivery number and every 6.10 check above still passes on the web copy, so
   nothing needs to change. Smallest fix, only if the film is mastered again: in `kit/tools/finish.py`, limit the raw
   before the linear pass (e.g. `volume=1.48dB,alimiter=limit=0.70:level=false` then the same AAC encode and ebur128
   check) so the gain is one number; video stays stream-copied, no chapter re-render.
2. **Line-final captions linger, and three run into a listening window.** Cue 119 (8:58.8-9:02.6, ch05 l03 "the key,
   the checkpoint, then the vote.") stays 0.41 s into the s2 key window (9:02.2, ch05 40.5 s); cue 132 (9:53.7-9:59.2,
   ch05 l06) 0.135 s into the s4 recording window (9:59.0, ch05 97.3 s); cue 170 (ch07 l04, ends 12:56.9) 0.046 s into
   the s4 recording window (12:56.8, ch07 48.7 s); their bracketed cues 120, 133, 171 start that much late. Over the
   whole film every line-final cue stays 0.31 to 1.58 s after the voice (worst: cue 201, 15:20.0-15:24.0, ch09 l02,
   1.58 s; cue 12, 0:50.7-0:56.2, ch00 l04, 1.52 s). Cause: `hfkit.py vtt` ends a cue 0.25 s after its last word, and
   ElevenLabs' last word is stretched to the end of the file (voice.json `rules.edge_fix`). The words are right and
   nothing else is said meanwhile, so it reads as an ordinary caption hold. Evidence: `captions/spoken.csv`,
   `captions/captions.txt`. Smallest fix, captions only, no render: in `film/j1/captions.vtt` end cue 119 at
   00:09:02.165, cue 132 at 00:09:59.020, cue 170 at 00:12:56.827 and start cues 120, 133, 171 at those same times;
   for the lingering, have `merge_cues.py` end each line-final cue at min(next cue, the line's last voiced frame +
   0.3 s).
3. **Two unscripted silences inside chapters.** 6:07.7-6:10.9 (ch03 74.4-77.7 s, 3.3 s after l05 while the verdict
   pass holds; ch03 qc/review.md accepted it) and 13:47.1-13:51.1 (ch08 18.6-22.6 s, 4.0 s on the rules card after
   l02). Neither script asks for a pause there; both are reading time on a full screen. Evidence: `ebur.log`
   (silencedetect). Fix only on a re-render: start ch03 l06 / ch08 l03 about 2 s earlier.
4. **Chapter changes are silent for 3.4 to 6.7 s** where the scripts ask "HOLD 1.5 s: chapter card": the built cards
   run 3.0 to 3.6 s and the first sound comes 3.6 to 4.2 s in (ch01, ch02, ch05 to ch08), after a 1.5 to 2.6 s tail
   of the chapter before. Longest: 8:19.1-8:25.9 (ch04 -> ch05, 6.7 s) and 13:26.0-13:32.6 (ch07 -> ch08, 6.6 s).
   Evidence: `ebur.log`, `out/lines.csv`. A title card with a sentence to read is on screen, so it is pacing, not a
   fault. Fix: none needed; on any re-render, a 1.5 s card hold.
5. **The web copy's AAC is the 192k encode.** `render/guitar-notes-played.mp4` carries AAC at finish.py's default
   192 kb/s (168 kb/s read, `probe.txt`); EMBED 2.1 asks 192 to 256, and join.py's own delivery file
   `film/j1/film.mp4` is the 256k encode (222 kb/s read) of the same master: same video stream, I -16.0, TP -2.3, LRA
   4.9 (r1631), faststart, no subtitle stream. Either is fine to ship. Fix: none needed, or copy `film/j1/film.mp4` to
   the render path.

## Not done

- No listening by ear (no audio output on this box); every judgement above is a measurement named with its file.
- NOW PLAYING frames were looked at for ch01, ch03, ch05 and ch06; the sheets for ch02, ch04, ch07 and ch08 are in
  `np/`, and their windows are covered by the sync numbers in section 4.
