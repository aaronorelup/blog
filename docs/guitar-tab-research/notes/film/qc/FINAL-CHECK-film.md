# FINAL CHECK: film (AO-111, "Getting the notes played", join j4)

Checked 2026-12-07 by agent final-check-film, lens = film, on the file that ships,
`/home/user/gtv/render/guitar-notes-played.mp4`: byte-identical to `film/j4/film.mp4` (`cmp`; its own inode, while
`j4/film.mp4` is hard-linked to `/home/user/gtv/library-notes/guitar-notes-played.mp4`), 236,580,777 bytes, 957.700 s,
28,731 frames. Compared against round 2's `film/j2/film.mp4` and against `film/j4/film_raw.mp4`.
Work folder: `/home/user/gtv/work/notes-film-final-film/` (scripts, logs, `marks/`, `card/`, `ch06/`, `ch10/`, `diffs/`,
`burst.txt`). Heavy runs through gtr-run, lane `notes/film-final`, listed at the end. Nothing under
`/home/user/gtv/production/notes-film/` or `/home/user/land` was edited or rendered except this report. No listening (no
audio output on this box): every sound judgement is a measurement named with its file.

## Verdict: PASS. 0 BLOCKING, 2 NIT

All five changes are in j4 and correct, and nothing else changed against j2. The picture differs from j2 in exactly three
places plus the corner mark: the opening card's eyebrow, ch06 s4's four window edges, and ch10's GuitarSet line. The
sound before mastering is sample-identical to j2's. The new master is one plain +1.500 dB gain with a limiter that works
on 2.13 s of the film. Delivery numbers: I -16.0 LUFS, true peak -2.4 dBTP after the AAC encode, LRA 5.1 LU. Sync is exact
to the sample. The captions and chapters are byte-identical to j2's. Both NITs can be left as they are: one AAC encoder
artefact of about 11 ms, and video peaks over EMBED's 6 Mbit/s guide, unchanged since j2.

## The five changes

| # | Change | Result on j4 | Evidence |
|---|---|---|---|
| 1 | ch06 s4: NOW PLAYING and tag line no longer crossfade | **Right.** Every frame at 30 fps across all six transitions (four window edges; two of them hand the pill from one row to the next). At each one, the tag line goes out over 4 frames and then the pill comes in over 5, or the reverse. The pill never sits beside a tag's tail (j2 shows it side by side on every edge). The pill is fully on from each window's first frame: key 11:37.51 (full from 11:37.50), vote 11:42.41 (11:42.40), Opus 11:47.31 (11:47.30). It stays full until 0.15 s before each window ends, then fades with the window's own sound fade-out (key: -34 dBFS at 11:41.71, -49 at 11:41.81, silent at 11:41.86), and it is gone at the window's end. That is the patch's ramp, `clamp(2*lit-1)` with lit falling over end+0.2 to end+0.5, the same design as ch05's fix. Nothing else in s4 changed: in s4 the only differences from j2 over 15 grey in a 4x4 cell are inside x 120-503, y 356-771, the three rows' tag/pill places (key row y 356-391 alone at the first edge, the Opus row y 732-771 alone at the last). | `ch06/e1_key_in.png`, `e2pre_key_out.png`, `e2_key_out_vote_in.png`, `e3pre_vote_out.png`, `e3_vote_out_opus_in.png`, `e4_opus_out.png` (j4 left, j2 right, every frame), r1737, r1738; `burst.txt` (r1747 envelope); `vdiff_an.txt` (r1740) |
| 2 | ch10: "GuitarSet (CC BY 4.0)" became "GuitarSet" | **Right.** The roll reads "GuitarSet: 24 clips by six players, for choosing thresholds". Every other line, the rest frame and the footer are as in j2. The picture differs from j2 only on that line, 15:45.77-15:52.90 (ch10 +3.07 to +10.20), from x 592 (just after "GuitarSet") to x 1451 (the end of j2's longer line), following the roll up the screen. Licence words in the film: only "CC BY 3.0", in the four Three Little Boats attributions (ch01 lower third and wells source line, ch08 s2 source line, ch10 roll). A grep of all 11 chapters' compositions finds no MIT, OFL, Apache, GPL, BSD, MPL, CC0, "licence" or other "CC BY". The one "MIT" hit is inside base64 data in ch03-traj and is never drawn. | `ch10/j4roll_28410.png`, `j4roll_28500.png`, `j2roll_28500.png`, `j4roll_28680.png` (r1739); `diffs/diff_28427.png` (r1741) |
| 3 | Master: `film/master_plain.py` | **Right.** The shipped audio is exactly that script's chain: `volume=1.500dB`, 192 kHz, `alimiter limit=0.7499` (-2.50 dBFS) attack 1 ms release 60 ms with latency compensation, back to 48 kHz, AAC 256k. A replica of that chain decodes md5-identical to the shipped audio (`8d5347ee…`), so the script's first try met both targets. ebur128 on the shipped file: **I -16.0 LUFS, true peak -2.4 dBTP, LRA 5.1 LU** (low -20.1, high -15.0); sample peak -2.40 dBFS, flat factor 0. Inside PRODUCTION 2.7 and 6.10 (-16, at most -1.5 dBTP after AAC, LRA under 8). Gain, clicks, sync and swells: section 2. | `ebur.log` (r1716), `chain.log` (r1721) |
| 4 | AO-111 mark | **Right.** The corner reads AO-111 on all 55 full-size crops, five per chapter at start+3 s, 1/4, 1/2, 3/4 and end-3 s (also 4x zooms at 11:33.67 and 15:53.93 beside j2's AO-110). The opening card's eyebrow reads AO-111 at 0:00.0 and 0:02.0 (j2: AO-110). Every one of the 28,731 frames was scanned: the corner carries the mark on 28,354 frames, and on all of them the last digit matches "1" (mean difference under 8 grey). No frame is closer to "0". On j2 all 28,357 marked frames read "0", so the scan tells the two apart. The mark is absent on 0:00.0-0:00.63, about 0.5 s either side of each chapter join (the empty bench) and on 15:57.23-15:57.67, the same frames as in j2. Three fade frames fall either side of the ink threshold, because "1" has less ink than "0". "AO-110" appears in no composition that is drawn: only in `ch00-opening/project/.hyperframes/` cache and check files. | `marks/j4corner_sheet.png` (r1727), `marks/zoomj4_sheet.png`, `zoomj2_sheet.png` (r1728), `card/eyej4_sheet.png`, `eyej2_sheet.png` (r1734), `markscan_j4.npz` (r1730), `markscan_j2.npz` (r1731) |
| 5 | Captions | **Identical to j2's, as expected.** `captions.vtt` md5 `06a57cf6…` is the same in j2, j3, j4 and `/home/user/land/public/media/guitar-notes-played/film/captions.vtt`. `chapters.vtt`, `film.vtt` and `captions.report.json` are byte-identical to j2's. ch08's `listen.json` now gives both Closer bed stretches the text "[The recording: Closer]" (ch08 8.9-9.95 s and 16.4-19.9 s). The second stretch is free of speech cues only from cue 180's end (13:54.253) to the bed's end (13:56.867): 2.61 s, under the 3 s bed minimum, so no cue is made. | `cmp`/`md5sum` (in the log of this check), `j4/listen/ch08-new-songs/listen.json` |

## 1. Nothing else changed in the picture

- **Every frame, j4 against j2** (`vdiff.py`, r1740, 2 cores, 1,116 s): both decoded at full size. Each frame is compared
  in 4x4-averaged luma cells (a cell counts when it changed by more than 10 grey) and in chroma, with the corner mark box
  (x 1680-1880, y 16-84) kept apart. Outside the mark box, only six runs of frames change by more than 15 grey in any cell:
  - 0:00.00-0:04.27 (ch00 +0 to +4.27): the eyebrow's last digit (at f30 and f120 the only cells over 20 grey outside
    the mark box are 11 cells at x 216-231, y 216-235), as the card fades in and holds;
  - the four ch06 s4 edges: 11:37.23-11:37.47, 11:41.73-11:42.37, 11:46.33-11:47.27 and 11:51.53-11:51.77 (change 1);
  - 15:45.77-15:52.90, the GuitarSet line (change 2).
- The other 188 short runs change by 3 to 15 grey per 4x4 cell, 10-12 in most (`vdiff_an.txt`). Sampled at f404, f635,
  f4694, f6135, f6748 and f11516, the only cells over 20 grey are the mark (`diffs/diff_*.png`, r1741). The rest is the
  re-render and re-encode. For example, at f635 (0:21.2) the cream card's bottom edge on row 749 reads 14 grey in j4 and
  69 in j2: the anti-aliased edge sits about a fifth of a pixel differently. Nothing appears, disappears, moves or changes
  colour. Moving content such as the s4 playheads, which sweep about 228 px/s, shows no change, so the frames were not
  rendered at a different time.
- **The film carries today's 11 renders** (`pk.log`, r1724). Frame counts are unchanged (2493, 3170, 3124, 2933, 3320, 4562,
  2417, 2490, 2960, 812 and 450 = 28,731). Every video packet of the shipped file equals the matching chapter.mp4 packet,
  except each GOP's IDR packet, which is 45 bytes longer: the in-band SPS/PPS the join's stream copy adds. The shipped
  file's video packets md5 (`7716408…`) equals `film_raw.mp4`'s.
- **Chapter renders against the previous ones** (`chapters.log`, r1722): each chapter.mp4's decoded audio md5 equals its
  `qc/ao111/chapter.pre.mp4`'s, and the frame counts are equal. `film_raw.mp4`'s decoded audio md5 (`15578696…`) is the
  same in j2, j3 and j4 (`ebur.log`, r1716), so the mix before mastering is sample-identical to round 2's.

## 2. The master, in detail

- **Gain against the raw join** (`chain.log`, r1721): before the AAC encode, the gain is exactly +1.500 dB everywhere
  except where the limiter works. That is 2.13 s in all, in 38 stretches of 3 to 153 ms. The largest reduction is 1.65 dB
  at 1:49.30 (ch01 +26.2, the Closer well's attack). 23 ms of the film is reduced by more than 1 dB and 83 ms by more than
  0.5 dB. The largest change between neighbouring 1 ms blocks is 1.08 dB, the limiter's 1 ms attack at that peak.
- **In 200 ms blocks after the encode** (`audio.log`, `gain200.csv`, r1717): 3,669 blocks over -50 dBFS, median +1.490 dB,
  p1 +1.416, max +1.528. None is more than 0.1 dB over the median. Fifteen are more than 0.1 dB under it: eight hold a
  limited peak, and the rest are within 0.16 dB (the AAC encode's own). For comparison, j2's dynamic master on the same
  blocks ran from +0.38 to +4.16 dB (p99 +1.77). The gain is flat apart from limiting.
- **No swell after the card pauses** (`audio.log`, `swell.json`, r1717): gain over raw in 50 ms blocks over the first
  second of each place, j4 against j2.

  | place | j4 | j2 |
  |---|---|---|
  | ch01 l01b, 1:32.7 | +1.42 to +1.50 dB | +1.59 falling to +1.12 |
  | ch05 l01b, 8:30.6 | +1.43 to +1.50 | **+2.60** falling to +1.50 |
  | ch06 l01b, 11:03.3 | +1.44 to +1.51 | **+2.24** to +1.42 |
  | ch07 l01b, 12:22.5 | +1.36 to +1.50 (the low end is a limited block) | +1.77 to +1.43 |
  | ch08 Closer bed after the pause, 13:45.9 | +1.49 to +1.50 | +1.96 to +1.53 |
  | ch08 l01b, 13:46.5 | +1.43 to +1.50 | +1.42 to +1.54 |
  | round 2's other places: 0:25.8, 4:36.8, 4:52.0, 7:18.6, 11:47.2 | +1.28 to +1.54 | up to **+4.61** |

  Round-2 sound NIT 1 is fixed.
- **Clicks** (`chain.log` r1721, `click.log` r1719, `burst.txt` r1742-r1746). The chain itself before the encode: the
  10 ms residual (chain minus 1.5 dB x raw), away from the limited stretches, is at most -68.9 dBFS, or 52.8 dB under the
  signal (median -115 dBFS). Next to the limited peaks it reaches -32.4 dBFS, which is the gain reduction itself, on
  peaks. Nothing in the gain or the limiter clicks. After the encode, the residual is codec noise: max -31.1 dBFS at 5:52.4,
  18 dB under a recording's attack. Against an AAC encode of raw x gain with no limiter, it sits at the same level (median
  difference 0.0 dB). The largest sample step in the film, 0.792 at 14:53.2, is the same in that reference and in the raw.
  One place stands out: NIT 2.
- **Sync, shipped against raw** (`audio.log`, r1717): lag 0 samples at 0:10, 0:30, 5:00, 7:58, 11:40, 15:00 and 15:45,
  correlation 0.9997 to 1.0000. The limiter's latency compensation and the AAC priming are both handled. The shipped audio
  is 832 samples (17 ms) longer than the raw, the AAC frame padding after 957.700 s, and silent.
- **Each chapter at its frame-count start** (`sync2.log`, r1723, whole decodes): 33 probes (start, middle and end of all 11
  chapters, 6 s each) lag **0 samples** against the shipped file and against `film_raw.mp4`, correlation 0.9996 to 1.0000.
  The film's join starts are frame count / 30: 0, 83.1, 188.767, 292.9, 390.667, 501.333, 653.4, 733.967, 816.967,
  915.633, 942.7, equal to `chapters.vtt`. (A first pass, r1722, decoded with input `-ss` and read +1 ms from ch01's end
  onward. That is a seek artefact of `-ss` on AAC; the whole decodes show 0.)
- **Silences over 3 s** (`ebur.log`, silencedetect -50 dB): the same 17 as round 2's table, at the same times to its 0.1 s
  and with durations within 0.03 s. The five card
  pauses measure 5.04, 6.14, 5.71, 4.84 and 5.50 s.

## 3. Captions and chapters (EMBED 2.4)

- Format (`vttcheck.py` on `j4/captions.vtt` and `j4/chapters.vtt`): UTF-8 without BOM, LF only, `WEBVTT` first.
  captions.vtt has 206 cues, numbered 1-206 in order, none overlapping, 1.562 to 6.241 s long, at most 2 lines of at most
  42 characters, no unescaped `& < >`, no `-->` in any text, and the last cue ends 15:53.502. chapters.vtt has 11 cues and
  ends 15:57.700, the film's duration.
- Never-publish (EMBED 2.4's snippet, run in `/home/user/land` at f23eb79e): **0 hits** on `film/j4/captions.vtt`,
  `film/j4/chapters.vtt` and the land copy of captions.vtt. A grep of both for the private host patterns,
  AO-078, AO-110, licence words and http finds nothing.
- Post block (the 2.1 "also" line): the eleven `data-t` values equal chapters.vtt to 0.01 s. The last, 15:42.70, is under
  957.7 s. The figcaption reads 15:57, which is 957.7 s rounded down. `8:21.33` and `15:15.63` sit 3.3 ms before their
  keyframes, but `<ao-shots>` seeks to t + 0.02 s (`src/elements/ao-shots/element.js`), so every chapter click lands on its
  keyframe.

## 4. Web delivery (EMBED 2.1)

| Check | Result |
|---|---|
| Size | 236,580,777 bytes, under 2 GiB and under the 1.9 GB aim |
| Container | boxes `ftyp` (32 bytes), `moov` (at byte 32, 827,985 bytes), `free`, `mdat`: **faststart** |
| Video | H.264 **High@4.0** (level 40), 1920x1080, yuv420p, 30/1 constant (28,731 frames), BT.709 primaries, transfer and matrix, TV range; average 1.75 Mbit/s (total 1.98) |
| Keyframes | 119. One lands **exactly at each of the 11 chapter starts** (0.0 ms off). Largest gap 8.333 s |
| Audio | AAC-LC, **48 kHz stereo**, 256k target, reads 219.7 kb/s (round 2's file read 219.8) |
| Streams | 2 (video, audio). **No subtitle stream**. Metadata: encoder and handler tags only |
| Peaks | over 6 Mbit/s in places: NIT 1 |

## BLOCKING

None.

## NIT

1. **Video peaks are over EMBED 2.1's guide of "peaks around 6 Mbit/s at most". This is unchanged since j2 and is not part
   of this round's changes.** The highest 1 s is 15.8 Mbit/s, 2 s 10.9 and 5 s 8.1, all at 7:09.6 (ch04 +39, the wall of
   5,271 candidates collapsing). Two-second windows go over 6 Mbit/s in seven stretches (0:25-0:42, 4:36, 5:08, 6:48-6:55,
   7:08-7:12, 11:03, 13:45-13:46). j2 has the same peaks to 0.01 Mbit/s (`vpk.csv`, `vpk_j2.csv`). The average is 1.75 Mbit/s,
   and on a progressive download the browser buffers well ahead, so a 2-5 s burst only matters on a connection between
   about 2 and 10 Mbit/s with an empty buffer, for example after a seek straight into 7:08. Smallest fix: none for this
   publish. If the film is encoded again for another reason, encode with EMBED's fallback `-maxrate 6M -bufsize 12M`.
2. **One AAC encoder artefact at 5:51.632 (ch03 +58.73, inside the Steal My Girl recording window, left channel), about
   11 ms.** At a pluck's attack, the shipped file carries a burst of 5-15 kHz content that is not in the mix: 62 samples off
   by more than 0.03 between 5:51.632 and 5:51.643, peak deviation about 0.12. In that window the residual's 5-10 kHz and
   10-15 kHz energy is -18.6 and -17.0 dB re the signal, about as strong as the guitar's own content in those bands (-18.0,
   -20.7). An AAC encode of the same raw x gain without the limiter has nothing there (-39.7 and -46.9 dB). The chain before
   the encode is clean (residual -105 dBFS). So this is the encoder's own decision for this input, not the limiter's. It is
   the only one in the film. Measured as content above 15 kHz that the file adds over the mix, the shipped file has 2 one-ms
   windows over 0.02 (0.046 and 0.044, both here) and the next worst is 0.010. j2, j4's dynamic version and the no-limiter
   reference have none over 0.009. It sits under a -18.5 dBFS pluck that masks much of it; whether it is heard as a faint
   tick could not be checked by ear. Evidence: `burst.txt` (r1743, r1744, r1746), `hfburst.py`. Smallest fix: none needed.
   If the film is mastered again for another reason, run `hfburst.py film_raw.mp4 <new file>` and expect 0 windows over
   0.02.

## Seen and left

- ch08's second Closer bed stretch (13:54.25-13:56.87, the recording at full level after l01b) has no bracketed cue, as
  briefed (change 5). The words of every spoken line are captioned, and the bed is named on screen by its source line.
- Round-2 picture NIT 3 (the title card's 4.07 s hold) is unchanged. It is not part of this round.
- The corner mark's absence around joins, the 188 sub-visible re-render runs and the three threshold frames are described
  in changes 4 and 1 above.

## Not done

- No listening by ear (no audio output on this box).
- The post's text, the "What it cost" section and the web pictures belong to the other lenses. Only the poster's corner was
  looked at here: it reads AO-111 (`web/poster_corner.png`). The post's film block markup was read for EMBED 2.1's
  data-t and figcaption line only.

## Runs

gtr-run, lane `notes/film-final`, 2 cores each unless marked nolock: r1716 (ebur128, silences, astats, md5s, 29.5 s),
r1717 (master against raw, swells, 20.8 s), r1719 (no-limiter AAC reference and residual compare, 49.3 s), r1721 (chain
replica, limiter, md5, 53.8 s), r1722 (chapter packets, frames, audio md5, -ss sync, 19.0 s), r1723 (sync from whole
decodes, 10.3 s), r1724 (nolock, packets), r1727 (corner crops, 13.6 s), r1728 (nolock, zooms), r1730 and r1731
(markscan j4 and j2, 42.5 s and 41.8 s), r1732 to r1734 (nolock, opening card), r1736 (nolock, s4 full frame), r1737
(s4 edges, 12.2 s), r1738 (nolock, s4 pill-out edges), r1739 (nolock, ch10 roll), r1740 (every frame j4 against j2,
1,116 s), r1741 to r1743 and r1745 to r1747 (nolock: diff images, transient, spectrum, window envelopes; r1745 failed on
an array length and was rerun as r1746), r1744 (HF bursts, 52.9 s). Two runs failed on my arguments and were rerun:
r1726 (crop order) and r1735 (argument order). Light probes outside gtr-run: ffprobe, `cmp`, `md5sum`, the box walk,
`vttcheck.py`, the never-publish snippet and the greps.
