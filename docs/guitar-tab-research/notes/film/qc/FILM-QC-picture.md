# FILM QC: picture, round 2 (AO-110, "Getting the notes played")

Checked 2026-12-07 by agent film-qc2-picture, on `/home/user/gtv/render/guitar-notes-played.mp4` (the web copy, byte-identical
to `film/j2/film.mp4`: 236,745,992 bytes, 957.7 s, 28,731 frames, 1920x1080, 30 fps), with `film/j2/captions.vtt`
(206 cues) and `film/j2/chapters.vtt` (11 chapters). The first check is `FILM-QC-picture.1.md`. Work folder:
`/home/user/gtv/work/notes-film-qc2-picture/` (PROGRESS.md, logs, sheets/, joins/, full/, zoom/, closer/, stills/, loop/).
Lens: picture only. Nothing under `ch*/` or `film/` was edited or rendered except this report; the render lock was not
touched. All times are film time, with chapter time in brackets.

**Verdict: FAIL. 1 BLOCKING, 2 NIT.** Every round-1 picture finding is fixed except NIT 5 (the nylon chip letter, which the
lead accepted). The one BLOCKING is a decision more than a defect: "CC BY 3.0" and "CC BY 4.0" are still on screen in
ch01, ch08 and ch10. The brief lists any licence label as BLOCKING and says CC BY was removed, but the ch10 fix kept them
on purpose, and the post prints the same words. The lead can close it by recording that decision, with no render, or by
removing them. Everything else in the picture is clean: no leak, no bad join, nothing in the caption band, cards held
long enough, verdict colours the same in every chapter, and the numbers match the records and the post.

## The first check's problems

| # | Was | Now | Evidence |
|---|---|---|---|
| 1 | BLOCKING: ch08 table Boats averaged output 94.2 against the post's 94.3 | FIXED. Post line 101 reads `94.2`; FILM-SCRIPT ch08 s4 reads `94.2`; the film still shows 94.2 (0.942478). The whole new-songs table (6 rows) and the first-three-songs table (7 rows) match the post cell by cell | `full/` frames at 14:08-14:28; post lines 100-121 |
| 2 | BLOCKING: six chapter cards on 1.1-1.8 s | FIXED. Round 1's own `cards.py` on j2 (gtr-run **r1666**, `cards.log`), plateau within 97 % of peak: ch01 6.77 s (needs 116/18 = 6.44), ch02 6.30 (5.94), ch03 7.17 (5.50), ch04 7.30 (5.56), ch05 6.80 (6.50), ch06 7.73 (7.50), ch07 5.80 (5.33), ch08 6.53 (6.17). All eight are long enough. The card texts are unchanged | `cards.log`, `zoom/cards_sheet.jpg` |
| 3 | NIT: ch08 Closer well still for 4.63 s and 3.23 s | FIXED. s5 is moving lead-in footage from 14:30.8 (ch08 +53.8). Frames at 1 fps (r1674) show hands and fretboard moving. No still run in ch08 | `zoom/closer_sheet.jpg`, `static2.npz` (r1675) |
| 4 | NIT: ch03 and ch08 source lines popped in at the join | FIXED. At frame N the bottom band is 0.00 % lit at both joins (`joinlum.log`, r1671). ch03's and ch08's source lines now enter with the card | `sheets/joins0-2.jpg` |
| 5 | NIT: the nylon song's chip letter "A" in ch03 s5 and ch04 s6, "N" in ch05 and ch06 | NOT CHANGED. ch04's "A" is an accepted judgement call. ch03 s5 (6:12-6:28, ch03 +79 to +95) also still reads "A". Each chart's legend names its letters | `sheets/s05.jpg`, `s06.jpg`, `zoom/t496_legend.png` |

## What was done (full pass again)

| Check | How | Result |
|---|---|---|
| A frame every 4 s | n = 0, 120, 240 ... (240 frames, gtr-run **r1664**, 2 cores); 15 contact sheets `sheets/s00-s14.jpg`, labelled with film and chapter time | all 15 looked at; then about 40 full-resolution frames (`full/`, `zoom/`) of every card, footage crop, table and chart that changed or sits near an edge or the band |
| Chapter joins | 10 joins x 5 frames (N-12, N-2, N-1, N, N+15; N = round(start x 30)), `joins/`, `sheets/joins0-2.jpg` (**r1669**); lit-pixel fraction N-20 .. N+19 at every join (`joinlum.log`, **r1671**) | all 10 clean. Content is gone by N-8 or N-9 and the bench is empty to N+15. The next chapter fades in from N+16 (ch09 from N+6, ch10 from N+8, both unchanged). No flash, jump or black |
| Chapter renders in the film | decoded frames, chapter.mp4 frame k against film frame round(start x 30) + k: ch01, 03, 05, 06, 07 (k 324, 2000), 08 (k 1800, 2400), 10 | identical md5 in every case. The film carries the current renders, ch07 r1659 included (card 2 enters 1.7 s after card 1, `zoom/ch07_cards.jpg`) |
| Frozen / black | freezedetect n=-60dB d=2 + blackdetect d=0.5 pix_th=0.10, whole film (**r1662**, `detect.log`, exit 0) | black: none. 13 freezes. 11 are 2.0-2.7 s (held charts while the voice talks). Two are 3 s or more, both ch06: 11:29.9 (+36.5) for 7.4 s, while the legend chips light in turn, and 11:37.6 (+44.2) for 4.1 s, while the key's playhead sweeps the window. Neither is a real hold |
| True still runs | per-frame change (>6 grey) at 30 fps (**r1661**, `static.npy`). Because it is fooled by keyframe noise, a second measure: change >16 grey against the frame 0.5 s earlier (**r1675**, `static2.npz`), then full-resolution diffs across every candidate run (`fullstill.py`) | no still run over 3 s. The candidates of 2.5-4.8 s (ch01 +22.5, +71.1; ch03 +50.5; ch04 +10.6 to +89.3) all move at full resolution: the 2 % push, with edges shifting 2 px left and 2 px right over 4.5 s. The longest true still is ch06 11:34.6-11:37.2 (+41.2), 2.6 s, under the 3 s rule (round 1: 2.53 s) |
| Caption band (bottom 150 px) while a cue is on | rows 880-1079 at 4 fps, whole film (**r1663**, `band.npz`, `band.log`, `bandan.py` against the 206 j2 cues) | no chip, label, number, verdict colour or footage enters rows 930-1079. The only ink there is the quiet source lines (tops 940-1020 px). Their brightest pixel is 141 grey, x264 noise on the #8E8375 text: 45 of 3,831 frames have 1 to 4 such pixels. Lowest bright content: footage wells at 918-921 px (ch01 2:20, ch05 8:43, ch07 13:06) and ch06's ADDED / REMOVED chips at 910 px |
| Captions (shape) | parse of `film/j2/captions.vtt` against each chapter's `captions.vtt` offset by its start | the 173 spoken cues match the chapter files exactly (times within 2 ms, same text). Cues are 1.56-6.24 s long, 2 lines at most, no line over 44 characters. None overlaps another, none crosses a chapter start, no raw `& < >`, LF line endings. The 33 bracketed cues sit in their windows, and no spoken cue overlaps one |
| Text at frame edges, overlaps | ink within 72 px of an edge on every 4 s frame; every full-resolution frame by eye | nothing cut off. The leftmost ink is 78 px from the left edge (ch05 9:20, a chart row). The only ink in the bottom 36 px is the third line of the 3-line source lines (to 1,064 px), whole and readable. One transient overlap: NIT 2 |
| Chapter cards | round 1's method (above). The film's title card also measured by part opacity at full resolution | chapter cards: see round-1 #2. Film title card: NIT 3 |
| Verdict colours and shapes | every verdict view and delta chart on the sheets, and the full frames `t560`, `t600`, `t712`, `t886`, `zoom/delta_legends.png` | found is sky blue solid, missed is lamp gold dashed, made up is terracotta hatched, and the key is ink on cream, in every chapter. Delta charts: up is blue and down is terracotta in ch04 s6b ("→ UP ← DOWN", fixed), ch06 s5 ("→ UP ← DOWN") and ch08 s6 ("→ AHEAD OF IT ← BEHIND IT") |
| Numbers on screen | every number on the tables against the post (lines 100-121) and the settled records | all match: Imagine checkpoint 89.5, Imagine per-bar 94.0, Closer per-bar 89.6, Boats averaged 94.2, the new-songs table (93.1 / 93.4 / 92.9 / 90.5 / 93.3) and the first-three-songs table, ch05's "best tool in the last post" named per song (92.0 guitar-fl, 83.0 guitar-gaps, 89.2 guitar-fl) |
| AO-110 mark | top right of every 4 s frame (ink in x 1736-1832, y 36-64) | on every frame except 0:00.0 (the static first frame; the card's eyebrow reads AO-110) and 15:16.0, the empty bench at the ch09 join. The last frames are an empty bench after a 0.3 s fade (957.2-957.5 s) |
| Never shown | every footage source in all compositions (`grep src=`): 21 cuts, all from the allowed songs. The Closer assets are 1280x400 and 1120x330 crops (`ffprobe`). ch08's new lead-in `closer-54.37.mp4` at 1 fps, 32 frames (**r1674**), plus a full-resolution frame and a source frame (`zoom/closer_fret.png`, `closer_src_10.png`); `grep` of every composition for tab.png, tab_pages, .pdf, full.mp4, AO-078, hosts and links | no tab strip, banner, tab page, PDF or `*.full.mp4`. No key note drawn or played for Closer: only counts, under "ANSWER KEY NOT SHOWN · ITS TAB IS SOLD". The red and green tint on Closer's strings is in the source video (string moiré), not an overlay. No AO-078, no recording of Aaron's. The only hosts on screen are goliathguitartutorials.com, intellimusica.com, archive.org and aaronorelup.com. A `/home/user/...` path sits in ch03-traj's data object but is never drawn |
| Licence words | `grep -iE "licen|MIT|OFL|CC BY|creative commons|apache|GPL|BSD|MPL|CC0"` over every chapter's index.html and compositions; frames | no MIT, OFL, Apache or "licence" anywhere: ch03 and ch10's removals hold (`full/t304.png`, `t948.png`, `t952.png`). "CC BY 3.0" and "CC BY 4.0" remain: problem 1 |

## Problems

1. **BLOCKING (by this check's rule; closes with a decision): "CC BY" licence labels are still on screen in three
   chapters.** The brief says CC BY was removed in ch03 and ch10, and it lists any licence label as BLOCKING. On screen in j2:
   - ch01-recordings, 1:55.0-1:58.5 (ch01 +31.9 to +35.4): the Three Little Boats lower third reads "Pete Lumb · nylon ·
     standard · no capo · **video CC BY 3.0**, Culture Vannin" in 26 px mono (`full/t116.png`). Under it, 1:32.5-2:04.3
     (ch01 +9.4 to +41.2), the source line reads "... Culture Vannin 2019, Wikimedia Commons, **CC BY 3.0**, cut and cropped".
   - ch08-new-songs, 13:46.5-13:56.9 (ch08 +9.5 to +19.9): the s2 source line reads "... Wikimedia Commons, **CC BY 3.0**,
     cut and cropped".
   - ch10-credits, about 15:43.7-15:54.7 (ch10 +1 to +12): the roll reads "... via Wikimedia Commons, **CC BY 3.0**." and
     "GuitarSet (**CC BY 4.0**): 24 clips by six players" (`full/t948.png`, `t952.png`).

   These were kept on purpose, not missed. The ch10 fix's brief said to keep the recordings' and the dataset's
   attributions (`ch10-credits/project/build.py` line 66: "The recordings' and GuitarSet's licences stay: they credit
   people's work"), and the post prints the same words at line 86 ("via Wikimedia Commons, CC BY 3.0"). Aaron's standing
   rule covers licence notes about models. These lines credit a recording and a dataset. So the film and the post agree
   today, but the film does not match this round's brief.
   Smallest fix, one of:
   (a) No render: the lead records that recording and dataset attributions stay (as the ch10 fix brief said), and this
       finding closes.
   (b) Remove them: `ch01-recordings/project/build.py` line 176 (lt5 meta: "video CC BY 3.0, Culture Vannin" to
       "video: Culture Vannin") and line 233 (drop ", CC BY 3.0"); `ch08-new-songs/project/build.py` line 210 (drop
       ", CC BY 3.0"); `ch10-credits/project/build.py` (add the Boats line and line 99's "GuitarSet (CC BY 4.0)" to
       NO_LICENCE). Then render ch01, ch08 and ch10 again (lengths unchanged), join, master, and remove ", CC BY 3.0" from
       post line 86 so the two still agree.

2. **NIT: ch06-opus-blind, NOW PLAYING crosses over the row's tag line at each window edge.** 11:37.2-11:37.6 (+43.8 to
   +44.2, the key row: "nylon · D G C F A C"), 11:42.1-11:42.4 (+48.7 to +49.0, the vote: "3 of 5 tools · median onset"),
   11:47.0-11:47.3 (+53.6 to +53.9, Opus's pick: "the averaged output + 2 edits") and 11:51.5-11:51.7 (+58.1 to +58.3, the
   pick going out). For 7 to 11 frames each time, the pill fades in on top of the half-faded tag line, and the line's tail
   shows beside it ("NOW PLAYING median onset", "NOW PLAYING tput + 2 edits"). This is the same pattern that ch02 and ch05
   fixed (ch05 story NIT 8). ch06's s4 never got the patch. It is a 0.3 s cross-fade, so it is not blocking. Evidence:
   `zoom/ch06_pills_30fps.png` (every frame), `zoom/pills_other.png`. Fix if ch06 renders again: in
   `ch06-opus-blind/project/build.py` line 222, pass the s4 `stackrows` build ch05's NOW PLAYING patch
   (`ch05-vote/project/build.py` lines 91-94: `now = clamp(2*lit - 1)`, `tag = clamp(1 - 2*lit)`), so one goes out before
   the other comes in.

3. **NIT: the film's title card (ch00-opening, 0:00.0-0:04.07) holds its 121-character sentence 4.07 s; chars/18 asks
   6.72 s.** The title, italic and stamp are fully on 0.00-4.07 s and above 50 % to 4.20 s (part opacity at full
   resolution). The sentence is "On three new songs, a vote of five note finders scored 93.1 out of 100; the best one alone,
   92.9. Diffusion did not help." (`full/t1.png`). It is the brief's 4.0 s silent hold (`ch00-opening/script.md` s1), which
   round 1 counted as long enough. It is not one of the chapter cards fixed for P2, and ch00 did not change. A viewer who
   presses play reads the title and the 93.1 stamp. The sentence is also the post's takeaway, printed just above the film
   (post lines 15 and 28-29), and ch08's card repeats it for 6.5 s. Fix only if ch00 renders again for another reason: s1
   hold 4.0 s to 6.8 s in `ch00-opening/project/build.py`. That adds 2.8 s and moves every later cue and chapter start.

## Not problems (seen and left)

- Accepted judgement calls, all seen and no worse than described: the silent card pauses in ch01, ch05, ch06, ch07 and
  ch08 (the card is fully on throughout); ch02's l01 over its card; ch08 s5's tag "Closer · bars 29-31 · 72.6-77.2 s" over
  the lead-in footage from 14:30.8 (ch08 +53.8); ch03 s2's mono footer; ch04's nylon chip "A".
- ch03 5:36-5:48 (+43 to +55): the "Noise2Fret, its best setting" roll is empty, with its legend lighting in turn, until the
  listening windows fill it (5:48.5). It is the same in j1. It moves (the push), and it is the set-up for the windows.
- ch06 11:29.9 and 11:37.6 freezedetect events: legend chips light in turn and the key's playhead sweeps (below -60 dB).
- ch05 NOW PLAYING: the pill and the tag line are never on together at any of the 7 window edges (`zoom/pill/pills.png`).
  The fix is in.
- Source lines of 3-4 lines start as high as 940-960 px (ch06 s3/s4, ch07 s4), inside the band: quiet texture, as
  PRODUCTION 2.4 designs and both rounds accepted.
- ch06 11:02-11:10: the attempt's residual image keeps its own matplotlib red and blue. It is the attempt's file, shown
  whole, as in round 1.
- ch08 s6 uses "S" for September while ch06 s5 uses "S" for Steal My Girl. They are different charts, and each legend names
  its letters (the same family as round-1 NIT 5).
- 0:00.0: the first frame has no top-right AO-110 mark. The card's eyebrow reads AO-110, and the poster is another frame.

## The web pictures (EMBED.md 2.2, 2.3, 2.5), on j2

All times are chapter-relative. Each picture was looked at at its shown size and checked for settledness: changed pixels
against ±0.5 s and ±1 s (`picks.py`). Text regions were unchanged in every pick. Only footage, playheads and the slow push
move.

- **Poster: ch00-opening +55.0 s** (film 55.0, unchanged from round 1), 1280x720, `stills/poster_55.0.png`. Steal My
  Girl: a fretting hand and the capo on a steel-string neck, with "THE JOB · Which notes were played?", the GIVEN / WANTED /
  NOT HERE lines and the lower third "Steal My Girl · Gareth Evans · steel · capo 3". The text band (y 730-1060) has 0
  changed pixels at ±0.5 and ±1 s. Only the footage moves.
- **Chapter stills, 320x180, shown 132 px wide** (`stills/picks_132.png`, `stills/picks_132_x2.png`, `stills/final/NN_*.png`):

  | # | chapter (label = chapters.vtt) | at (chapter s) | film s | what it shows |
  |---|---|---|---|---|
  | 01 | Getting the notes played | 33.0 | 33.0 | Steal My Girl footage, hands on the neck, "Which notes were played?" |
  | 02 | Six recordings, six keys | 38.4 | 121.5 | the six footage wells, built on and held back (capo and tuning chips) |
  | 03 | Where the notes go wrong | 39.2 | 228.0 | the key on cream paper over guitar-fl's and the untried checkpoint's rows |
  | 04 | Diffusion, taken literally | 19.2 | 312.1 | Noise2Fret at step 1: the blue noise wall over the sparse belief |
  | 05 | Every note, then fewer | 23.0 | 413.7 | the orange wall of 5,271 candidates over the sound picture |
  | 06 | Five tools vote | 13.4 | 514.7 | the key and five tool rows and the vote, Imagine bars 21-23 |
  | 07 | Opus picks blind | 15.6 | 669.0 | the picture Opus saw: six lists over the sound, and what each attempt got |
  | 08 | What a guitar can't play | 27.5 | 761.5 | the hatched bar of 159 made-up notes in three parts (49 / 51 / 58) |
  | 09 | Three new songs | 17.0 | 834.0 | three footage wells: Closer, September, Three Little Boats |
  | 10 | What the app should run | 24.4 | 940.0 | the three cards (run, show, let the person fix) and the diffusion chip |
  | 11 | Credits | 13.3 | 956.0 | the credits' rest frame: "a team of Claude Opus 5.5 agents, for aaronorelup.com" |

  Changed from round 1: ch01 (the wells are lit and still, where round 1's time is now under the card), ch05 (+13.4, as
  ch05's review said), ch06, ch07 and ch08 (moved with the longer cards), and ch10 (the settled rest frame, not the moving
  roll). ch09 and ch10 have only text to show. At 132 px they read as their layout.
- **Card loop: ch04-every-note +40.8 to +43.8 s** (film 431.47-434.47), 3 s, `loop/sheet_380.png` at 380 px. 1.0 s of the
  full terracotta wall (warm pixels 9.2-9.4 %), then its collapse at +41.8 to +42.1 (to 0.2 %), then the spectrogram's own
  lines with the counter falling 5,271 to about 2,100. The collapse is 0.2 s earlier in chapter time than round 1 measured
  on j1, so the loop starts 0.2 s earlier to keep 1 s of wall. Alt (94 characters): "A wall of orange note candidates over
  a guitar recording's spectrogram fades away in one round".

## Runs

gtr-run, 2 cores each: r1661 (per-frame change, 59.7 s), r1662 (freezedetect + blackdetect, 60.0 s), r1663 (caption
band, 39.9 s), r1664 (frames every 4 s, 40.6 s), r1666 (card holds, 11.6 s), r1669 (join frames, 18.5 s), r1671 (join
lit fractions, 4.5 s), r1674 (Closer lead-in at 1 fps, 3.2 s), r1675 (change against 0.5 s earlier, 61.4 s). Light probes
outside gtr-run: `grab.sh` frame grabs, `picks.py`, `scan.py`, `fullstill.py`, the pill strips and the composition greps.
