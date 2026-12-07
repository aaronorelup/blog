# FILM QC: picture (AO-110, "Getting the notes played")

Checked 2026-12-07 by agent notes-film-qc-picture, on `/home/user/gtv/render/guitar-notes-played.mp4` (the web copy,
220,952,853 bytes, 944.4 s, 28,332 frames, 1920x1080, 30 fps, moov before mdat) against the raw join
`film/j1/film_raw.mp4` (same video stream: 1,696,821 b/s, 28,332 frames), `film/j1/captions.vtt` (204 cues) and
`film/j1/chapters.vtt` (11 chapters). Work folder: `/home/user/gtv/work/notes-film-qc-picture/` (PROGRESS.md, logs,
sheets/, joins/, full/, zoom/, cards/, stills/, loop/). Lens: picture only (sound and words are the other checkers').
Model: AO-082's `FILM-QC-picture.1.md` and `FILM-QC-picture.md`, adapted. Nothing under `ch*/` or `film/` was edited
or rendered; the render lock was not touched.

**Verdict: FAIL. 2 BLOCKING, 3 NIT.** Problem 1 is a one-cell fix in the post (the film is right). Problem 2 is six
chapter cards that leave the screen before their sentence can be read; it needs those chapters rendered again.
Everything else in the picture is clean: no leak, no bad join, nothing in the caption band, verdict colours and shapes
the same in every chapter.

## What was done

| Check | How | Result |
|---|---|---|
| A frame every 4 s | frames n = 0, 120, 240 ... (237 frames, gtr-run **r1615**, 2 cores), 15 contact sheets `sheets/s00-s14.jpg`, 16 frames each, labelled with film time, chapter and chapter time | all 15 looked at; then 60 full-res frames (`full/`) of every data screen, footage shot and card |
| Chapter joins | 10 joins x 5 frames (N-12, N-2, N-1, N, N+15; N = round(start x 30)), `joins/`, `sheets/joins0-2.jpg` (**r1618**); then the fraction of lit pixels for N-20 .. N+19 at every join (`joinlum.log`) | all 10 clean: content fades out by N-7, empty bench N-7 .. N+12, next chapter fades in from N+13. No flash, no jump, no black. ch03 and ch08: the source line pops in at N (NIT 2) |
| Frozen / black | freezedetect n=-60dB d=2 + blackdetect d=0.5 pix_th=0.10, whole film (**r1617**, `detect.log`, exit 0) | black: none. Freezes 11; 3 s or more: 2, both ch06 (683.97 s 7.63 s, 692.30 s 3.67 s), and neither is a real hold: legend chips light every 1 to 2 s and the key's playhead sweeps (below -60 dB). 9 of 2.0-2.7 s: held charts while the voice talks |
| True static | changed pixels per frame at 30 fps, 480x270, step > 6 grey (**r1624**, `static.npy`) | runs of 2.5 s or more: 3. Over 3 s: 2, both ch08 (NIT 1) |
| Empty bench | 4 s frames with < 0.3 % lit pixels (`framestats.log`), each measured at 30 fps (`dips.log`) | 7 dips of 0.23-0.77 s (399.9, 727.93, 730.9, 759.97, 808.27, 811.83, 823.9 s): joins and designed scene dips |
| Caption band (bottom 150 px) while a cue is on | rows 880-1079 at 4 fps, whole film, per-row counts of pixels > 110 and > 140 (**r1620**, `band.npz`, `band.log`, `bandan.py` against the 204 cue times) | nothing brighter than 140 grey in rows 930-1079 in any of 3,778 frames: no chip, label, number, verdict colour or footage enters the band. The only ink there is the quiet source lines (#8E8375, about 133 grey; tops at 940-1023 px), as PRODUCTION 2.4 designs. Lowest bright content: footage wells ending at 918-921 px (ch01 2:17-2:21, ch05 8:38-8:44, ch07 12:56-13:01) |
| Text at frame edges, overlaps | ink within 72 px of any edge on every 4 s frame; every full-res frame by eye | no text cut off; nearest ink 78 px from the left (ch05 9:16, a chart row). No overlapping text found |
| Type legibility | full-res frames of every table and chart (ch02 2:28, 3:50; ch04 6:52, 7:56, 8:12, 8:20; ch05 8:55, 9:20, 10:10, 10:44; ch06 11:08, 11:20, 11:46, 12:04; ch07 12:36, 13:14; ch08 13:48, 14:08, 14:38; ch09 15:25; ch10 credits) | labels 22-26 px, mono numbers 24-40 px, italic 32-40 px; source lines 20 px (texture, as designed). Credits roll at 124 px/s, each line about 7 s on screen, last line held 942-944.4 s. Chapter cards: see problem 2 |
| Verdict colours and shapes | every verdict view (ch01 s4, ch02 s2/s4, ch03 s4, ch04 s5, ch05 s2/s4, ch06 s4, ch07 s4, ch08 s5 chips) and every delta chart (ch04 s6, ch06 s5, ch08 s6) | found = sky blue solid, missed = lamp gold dashed outline, made up = terracotta hatched, the key = ink on cream paper, everywhere; legends name all three in words; "?" badge the same in ch05 and ch06; delta charts: up sky blue, down terracotta in all three. ch04's extra "below 0.5: not a note" is grey and named |
| Numbers on screen against the records | every number on the cards, charts and tables, recomputed: dev songs from `notes/runs/e1/e1.json` counts (F1 = 2f/(2f+m+i)), held-out from `notes/runs/e7/scores.json` counts, riley-rolls.md, e2 `conf/sweep.json`, e3 `score.json` x 7, e4-haze.md, e5 diag, moments.json, frozen-rules.json (hash and commit) | all match, including Imagine 89.5 and 94.0 and Closer 89.6. One cell disagrees with the post (problem 1) |
| AO-110 mark | top right of every 4 s frame (ink in x 1736-1832, y 36-64) | on every frame except 0.0 s (the static first frame; it fades in by 1.0 s, and the card's eyebrow reads AO-110) and the empty-bench dips at 728 and 808 s and the last frame |
| Never shown | every footage crop at full res (0:40, 0:55, 1:48, 1:51, 1:54, 2:19, 4:22, 4:45, 5:53, 13:01, 13:36, 13:40, 14:38) and every sheet; `grep` of all chapter HTML for media sources | footage only from the allowed cuts (capo 1920x556, standard 1920x648, tuning video, closer 1280x400, september, boats): no tab strip, banner, tab page, PDF or `*.full.mp4`. No held-out key drawn or played: Closer is footage plus counts with "ANSWER KEY NOT SHOWN · ITS TAB IS SOLD"; September and Boats are footage only. No AO-078, none of Aaron's recordings, no private link or host (the only links are archive.org and intellimusica.com credit lines, as in the post). People on screen: Gareth Evans (hands), Evan Handyside, Pete Lumb, all credited |
| Title cards for their hold | lit pixels of each chapter's opening 10 s at 30 fps (`cards.py`, `cards.log`) | film card fully on 0-4.0 s; ch04 7.3 s; ch03 3.1 s; ch01, 02, 05, 06, 07, 08: 1.1-1.8 s (problem 2) |
| Web pictures | poster, 11 chapter stills, card loop picked and looked at at their shown sizes (`stills/poster_55.0.png` 1280x720, `stills/picks_132.png` at 132 px, `loop/sheet_432.png` at 380 px); each checked settled (brightness of its text regions against 0.5 and 1 s either side) | below |

## Problems

1. **BLOCKING: ch08-new-songs, film 13:51.5-14:17.9 (831.5-857.9 s), chapter +23.0 to +49.4 s. Film and post disagree
   on one cell.** The film's held-out table shows the averaged output on Three Little Boats as **94.2**; the post's table
   (`/home/user/land/src/content/posts/guitar-notes-played.md` line 97) says **94.3**, and so does FILM-SCRIPT ch08 s4.
   From the counts in `/home/user/notes/runs/e7/scores.json` (boats fusion+filters: 213 found, 19 missed,
   7 invented, of 232 key notes): F1 = 2 x 213 / (2 x 213 + 19 + 7) = 0.942478, so **94.2 is right**. 94.3 is a double rounding of e7-heldout.md's 0.9425. The
   untried checkpoint's 94.2 on the same song (0.941964) and the film's "+0.05" stay right. Evidence:
   `full/t848.png`, `zoom/t848_half.png`.
   Fix (no render): in the post's table, line 97, change `| 94.3 |` to `| 94.2 |`; same in FILM-SCRIPT.md ch08 s4
   ("88.9 / 97.1 / 94.3 / 93.4" to "88.9 / 97.1 / 94.2 / 93.4"). The film stays as it is.

2. **BLOCKING: six chapter cards leave before they can be read.** Each card carries the chapter title, the chapter's
   finding as a 16-25 word italic sentence (PRODUCTION 2.3: reading text) and a stamp. Measured fully on
   (`cards.log`, lit pixels within 97 % of the card's peak; visible above 50 % about 0.8 s longer):

   | chapter | film time fully on | chapter time | fully on | italic words |
   |---|---|---|---|---|
   | ch01-recordings | 1:24.3-1:26.0 | +1.2 to +2.9 s | 1.73 s | 20 |
   | ch02-going-wrong | 3:07.7-3:09.4 | +1.2 to +2.9 s | 1.77 s | 18 |
   | ch05-vote | 8:23.1-8:24.9 | +1.4 to +3.2 s | 1.80 s | 21 |
   | ch06-opus-blind | 10:52.0-10:53.1 | +1.4 to +2.5 s | 1.13 s | 25 |
   | ch07-guitar-limits | 12:09.6-12:10.7 | +1.4 to +2.6 s | 1.20 s | 16 |
   | ch08-new-songs | 13:29.9-13:31.6 | +1.4 to +3.1 s | 1.73 s | 18 |

   In that time a viewer reads the title and the stamp's number, not the sentence, which is the chapter's finding.
   The same film gives ch04's card 7.3 s and its title card 4.0 s; AO-082's cards were held under their first line
   (its ch02 s1 ran 9.4 s, `/home/user/gtv/production/chapters/ch02-the-job/data/timing.json`). The 1.5 s hold came from
   the brief, and ch06's own review noted it ("short to read 25 words", `ch06-opus-blind/qc/review.md` line 44). The
   finding is also spoken later in each chapter, so nothing is lost, but the card itself reads as a flash.
   Frames: `cards/sheet0.png`, `cards/sheet1.png`.
   Fix: in each of the six chapters' `project/build.py`, lengthen the s1 card so it is fully on for at least 4.5 s
   (for example ch06 line 28 `s1 = (0.0, 3.0)` to `(0.0, 6.5)`; the others the same way), render those six chapters
   again, then join, master and build the captions and chapters again (every later cue and chapter start moves). About
   +3.5 s a chapter, +21 s on the film. ch03's card (4:54.7-4:57.7, 3.07 s, 20 words) is short too; lengthen it by
   1.5 s if ch03 renders again.

3. **NIT: ch08-new-songs, film 14:18.3-14:22.9 (858.27 s, 4.63 s) and 14:26.1-14:29.4 (866.13 s, 3.23 s), chapter +49.8
   and +57.6 s.** Before the Closer window the footage well is a still frame with no push, and nothing else moves while
   the voice talks (zero changed pixels, `static.npy`, r1624): PRODUCTION 2.6, nothing static over 3 s, footage wells
   get a slow push. Frames: `zoom/static_runs.png`. Fix if ch08 renders again: the well's 3 % push from the start of s5.

4. **NIT: joins into ch03 (4:53.267) and ch08 (13:28.500).** The chapter's 2-3 line source line is on at full strength
   from frame N (bottom band 4.9 % and 3.2 % lit at N, then unchanged), so it pops onto the empty bench 0.43 s before
   the card fades in. Every other join fades in from an empty bench. Evidence: `joinlum.log` j03, j08;
   `full/t293.267.png`. Fix if they render again: give the source line the card's entrance cue.

5. **NIT: the nylon song's chip letter changes between chapters.** "A" (A soft collision of breath) in ch03 s5 (6:16-6:30)
   and ch04 s6 (8:12-8:20); "N" in ch05 s3 (9:20) and ch06 s5 (12:04), where ch05's "A" now means "average of three"
   right after ch04 used it for the song. ch06 also orders the songs S, I, N where the others use S, A/N, I. Each chart
   has its legend, so it reads, but a viewer comparing charts has to re-learn the letters. Evidence: `full/t380.png`,
   `full/t492.png`, `full/t560.png`, `full/t724.png`. Fix if ch03 or ch04 renders again: N for the nylon song there.

## Not problems (seen and left)

- ch06 10:43-10:51 (683.97 s, freezedetect 7.63 s) and 10:52-10:56 (692.30 s, 3.67 s): legend chips light in turn and
  the key's playhead sweeps; the longest truly static run is 2.53 s (688.87 s).
- ch03 5:25.5-5:25.8 (325.5 s): the trajectory runs back from step 12 to step 1 in 0.3 s. Designed (`ch03-diffusion/
  project/build.py` line 135, "back to step 1" on "a few notes, from the first step"), then the run plays again.
- ch04 7:13.0-7:19 (433-439 s, round 1's silent hold): the wall's colour falls in its first 0.4 s (warm pixels 49 % to
  0.9 %, 433.0-433.4 s) and the rest of the 6 s is faint thinning with the counter ticking (5,271 to 993). Opacity is
  the candidate's weight, which halves fast in the first updates, so the picture is true to the data. Never static.
- ch06 11:02-11:10: the attempt's residual still keeps its own matplotlib red and blue (swatches #B0172B, #1F63AB),
  outside the brand palette; it is the attempt's own file, shown whole, and the film's chips name both colours.
- Source lines of 3-4 lines start as high as 940 px (ch06 s4, ch07 s4), inside the caption band; quiet grey texture
  for a paused viewer, as PRODUCTION 2.4 designs and AO-082 accepted.
- 0:00.0: the first frame (the finished title card, `static_first`) has no top-right AO-110 mark; the mark fades in by
  1.0 s and the card's eyebrow reads AO-110. The poster is another frame anyway.
- ch05 10:00.0 (600-610 s): the NOW PLAYING pill cross-fades over the row's meta line; mid-fade the meta's tail shows
  at low opacity for a few frames, settled by 10:12.

## The web pictures (EMBED.md 2.2, 2.3, 2.5)

Looked at at their shown sizes; every one is a settled frame (text regions unchanged 0.5 s either side).

- **Poster: 55.0 s** (ch00 s3, chapter +55.0 s), 1280x720, `stills/poster_55.0.png`. Steal My Girl: a fretting hand and
  the capo on a steel-string neck, with "THE JOB · Which notes were played?" and its GIVEN / WANTED / NOT HERE lines and
  the lower third "Steal My Girl · Gareth Evans · steel · capo 3". All text fully on from 53.4 s to 56.6 s (ratios 1.000
  at +-0.5 and +-1 s); only the footage moves. Says what the film is: a guitar and the question of its notes.
- **Chapter stills, 320x180, shown 132 px wide** (`stills/picks_132.png`, `stills/final/pickNN_*.png`):

  | # | chapter | at (s) | what it shows |
  |---|---|---|---|
  | 01 | ch00 Getting the notes played | 33.0 | Steal My Girl footage, hands on the neck, "Which notes were played?" |
  | 02 | ch01 Six recordings, six keys | 88.5 | six footage wells, built on and held back |
  | 03 | ch02 Where the notes go wrong | 192.0 | the key on cream paper over two tool rows |
  | 04 | ch03 Diffusion, taken literally | 312.5 | Noise2Fret's two rows: the blue noise wall over the sparse belief |
  | 05 | ch04 Every note, then fewer | 414.0 | the terracotta wall of 5,271 candidates over the sound picture |
  | 06 | ch05 Five tools vote | 512.0 | the key and five tool rows and the vote |
  | 07 | ch06 Opus picks blind | 660.0 | the picture Opus saw: six lists over the sound |
  | 08 | ch07 What a guitar can't play | 753.5 | the hatched bar of 159 made-up notes, all parts lit |
  | 09 | ch08 Three new songs | 818.0 | three footage wells: Closer, September, Three Little Boats |
  | 10 | ch09 What the app should run | 926.0 | the three cards, all lit |
  | 11 | ch10 Credits | 933.0 | the credit roll |

  ch09 and ch10 have only text to show; at 132 px they read as their layout, which is all those chapters have.
- **Card loop: 432.0-435.0 s** (ch04 s4, chapter +41.0 to +44.0 s), 3 s, `loop/sheet_432.png` at 380 px: 1 s of the full
  terracotta wall, its collapse at 433.0-433.4 s, then the spectrogram's own lines with the counter falling
  5,271 -> 2,096. Reads at 380 px; the restart from thin to full wall reads as a repeat.
  Alt (94 characters): "A wall of orange note candidates over a guitar recording's spectrogram fades away in one round".

## Runs

gtr-run, 2 cores each: r1615 (frames every 4 s, 43.8 s), r1617 (freezedetect + blackdetect, 68.2 s), r1618 (join
frames, 24.0 s), r1620 (caption band scan, 44.0 s), r1624 (per-frame motion, 65.5 s). Light probes outside gtr-run:
`cards.py`, `dips.py`, `joinlum.py`, frame grabs and the stills.
