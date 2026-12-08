# Held-out song `h2-rise`: *Rise* (Katy Perry), Gareth Evans, D A D G B E (drop D) + capo 4

Round 2 of the NOTES research, lane K (new held-out songs), slot `steel`, 2026-12-08. This first part of the record
covers **choose, fetch and prepare**: why this song, the files, the cut, the time base, the tuning and capo checks,
the rights note and the credit line, and notes on the tab for the key builder. The key itself (the two readings
compared, the timing, `conf`, the self-checks) is in [The key](#the-key) at the end, added the same day by the key
builder. The independent check is [h2-rise-check.md](h2-rise-check.md), the repairs after it are in [Repairs](#repairs),
the audit is [h2-rise-audit.md](h2-rise-audit.md), and the key as finished after the audit is in
[Final key (after the audit)](#final-key-after-the-audit).
Work folder (not in git): `/home/user/gtv/work/heldout-steel/` (`PROGRESS.md`, `bin/`, `logs/`, `frames/`, `checks/`,
`meta/`, `dl/`). Every number below comes from a file named next to it. **No note transcriber was run on this
recording, in any step**: the checks use only the raw audio (RMS, librosa onset strength, CQT and chroma, CQT energy
at a note's pitch at a known time), FluidSynth renders of tab notes read by eye, the playback cursor and the picture.

## Why this song

The slot asks for a steel-string fingerstyle song by Gareth Evans from the Internet Archive item
`gareth-evans_202101`, with an on-screen tab and cursor, preferably with slaps or thumps, and preferably a tuning or
capo not used by the six round-1 songs (standard + capo 3, standard, D G C F A C, E A D G A D + capo 1, open G + capo
2, standard). The item's file list (`meta/files.json`, 3,842 files) has 25 "tabs on screen" videos; the descriptions
of the twelve candidates not yet used were read (`meta/desc/`).

- **Chosen: *Rise*** (his "Rise - Katy Perry | Free Guitar Tabs", YouTube id `LREp7OrLsw0`, 2016-08-25). **Drop D
  tuning and capo on fret 4: neither the tuning nor the capo fret is in any of the six songs.** Its legend has all three
  percussive marks of his style: thumb slaps on the strings (XX), wrist thumps into the body ((o)) and a slap (S); the
  tab draws X slaps in bars 17-80 and (o) thumps on almost every bar from bar 24 on, and his site rates it
  "Challenging" because of the "wrist thump all through the song". 1080p at 50 fps (the cursor moves every frame),
  VP9 + Opus, 235 s, one static camera, his Fylde Falstaff steel-string, the same set-up as *Steal My Girl* and *Closer*.
- Considered and not taken: *Flashlight* (drop D + capo 3, 1080p25, thumps, taps and pinch harmonics; capo 3 is
  *Steal My Girl*'s, and the video calls itself a "trial concept"), *Love Yourself* (drop D + capo 2, thumb slaps
  only), *Faded* (drop D + capo 4, no percussion in its legend, 720p), *You Raise Me Up* (drop D + capo 1, no
  percussion in its legend), *Dance Monkey* and *Demons* (drop D, 23.976 fps: the frame rate of the *Human* video that
  ran about 70 cents flat), *Stitches* (standard + capo 1, round 1's fallback: a tuning already used).

## Source and credit

- *Rise* (Katy Perry, 2016), solo fingerstyle arrangement, tab and performance by **Gareth Evans**
  (goliathguitartutorials.com, "Goliath Guitar Tutorials"). Steel-string acoustic (his description: Fylde Falstaff,
  Elixir HD Light strings, a WoodenK capo), D A D G B E tuning, capo on fret 4.
- Video: his YouTube upload "Rise - Katy Perry | Free Guitar Tabs" (YouTube id LREp7OrLsw0, 2016-08-25), via the
  Internet Archive item `gareth-evans_202101` ("Gareth Evans Youtube Channel", an archive of his channel, collections
  mirrortube and social-media-video): https://archive.org/details/gareth-evans_202101 , file
  `20160825_Rise - Katy Perry _ Free Guitar Tabs_LREp7OrLsw0_[1920x1080].mkv` (with its `.description`,
  `.info.json` and `.webp`).
- The tab is his Guitar Pro tab drawn on screen under the hands, with rhythm, bar numbers, a moving blue cursor and a
  yellow bar highlight.
- **Credit line:** "Rise (Katy Perry), fingerstyle arrangement, tab and performance by Gareth Evans
  (goliathguitartutorials.com). Video from his YouTube channel, via the Internet Archive."

## Rights note

- **Licence as stated: none.** The archive item states no licence and is a third-party mirror, not his own upload;
  the mirror's `info.json` has `license: None`. The YouTube original carries the standard YouTube licence.
- **The composition is a major-label song** (Katy Perry, 2016); the arrangement, its voicings, slaps and thumps are
  his. A model may know the song's key and chords, not this arrangement.
- **The tab's terms.** When the video was made the tab was free ("Download the Free Tabs and watch Guitar lesson (100%
  Free)" in the description). Today his lesson page (goliathguitartutorials.com/lessons/rise; the old
  `rise-tabs.html` link redirects there) shows "Tuning DADGBE", "Capo 4th fret", level "Challenging", asks for a free
  account to watch the lesson, and links one shop, "Buy printable tabs on MyMusicSheet": "Rise - Katy Perry
  Fingerstyle Acoustic Guitar TAB | Gareth Evans", 4 pages, PDF, $8.00 (page copies in the work folder's `dl/site/`).
  **The tab is sold.** No account was made and nothing was bought: **the key will be read off the video's own tab
  strip**, as for *Steal My Girl*, *Imagine* and *Closer*. No reuse terms are stated anywhere for the tab images.
- Same standing as the round-1 picks by the same player (`../../video/SONGS.md`, "Rights in one paragraph"; `closer.md`):
  fine for research and for scoring; before the film or the post shows his tab or his video, the credit line goes with
  it, and a word with him settles anything more. Because the tab is sold, the site and the film show this key's
  **counts only**, never its notes (PLAN.md, "Rules carried over").
- **Training-set check (not done in this step):** GuitarSet and GOAT are recordings made for those datasets and GAPS
  and the Leduc set are classical repertoire, so a 2016 YouTube pop-cover video is unlikely to be in any of them; the
  key builder checks their track lists. Neither the key builder nor the repair reported that check (the audit, item 7).
  It now has its own record: [h2-trainsets.md](h2-trainsets.md).

## Files

All under `/home/user/gtv/songs/h2-rise/` (not in git). SHA-256 prefixes from `sha256sum`.

| file | what |
|---|---|
| `video.mkv` | the download, 95,443,083 bytes, MD5 `4d095aa2959f...` = the archive's MD5 (SHA-256 `a692bbc6b807...`). VP9 1920x1080, 50 fps (video pts 0.007 + 0.02 k), 235.241 s; Opus 48 kHz stereo (first packet pts -0.007). Metadata carries the YouTube title, URL and description |
| `video.description`, `video.info.json`, `video.thumb.webp` | the archive's copies of the YouTube description, the yt-dlp metadata and the thumbnail (as downloaded) |
| `audio.wav` | the whole audio of `video.mkv`, 44.1 kHz 16-bit stereo, 10,373,633 samples = 235.230 s (`09b83e6eaf23...`): the reference for the time base |
| `tab_pages/page_01.png` ... `page_21.png`, `tab_pages/pages.json`, `tab.png` | **the tab source**: the on-screen tab strip (rows 743-1079, 1920x337), one frame per screen of 4 bars, 81 bars on 21 screens (the last screen holds bar 81 only), with the screen times (video.mkv time, +-0.25 s); `tab.png` = the 21 screens stacked (`787368480fc1...`). gtr-run r1756 |
| `h2-rise.mp4` | what the tools and any blind run get: the cut below, **cropped to 1920x470 from row 176** (the GoliathGuitar logo at the top right, rows 13-166, the banner from row 648 and the tab strip from row 743 gone; nothing else is laid over the picture), x264 crf 16 (preset medium, GOP 100 = 2 s, yuv420p), Opus audio copied, metadata stripped. 9,490 frames, 189.80 s (`e8559c6f83fd...`). gtr-run r1761 |
| `h2-rise.full.mp4` | the same cut, uncropped 1920x1080 (logo, banner and tab strip visible) (`f61f92fc8a21...`) |
| `h2-rise.wav`, `h2-rise.mono.wav` | from `h2-rise.mp4`: 44.1 kHz 16-bit, stereo and mono, 8,369,343 samples = 189.781 s (`d99a868c13a2...`, `33aa8a153744...`) |

Scripts (`/home/user/gtv/work/heldout-steel/bin/`): copied from round 1's `heldout-closer/bin/` (never edited in
place there): `encode.sh` (rewritten for this cut), `tab_pages.py`, `synth_check.py`, `chroma_match.py`,
`string_test.py`, `xcorr_offset.py`, `frame_match.py`, `rms.py`, `fine_rms.py`, `cursor_track.py` and the rest; new:
`yavg_parse.py`, `rows_logo.py`, `tuning_onsets.py`; `fetch.sh` is the archive scout's.

## The cut (step 2)

One static close-up from the soundhole to just past the capo, one take: no scene change above 0.08 between 10.45 and
230.43 s (`logs/scenes.txt`). No talking, no lesson part, no caption over the hands. Two overlays sit on the picture
all through: the "GoliathGuitar tutorials.com" logo in the top right corner (rows 13-166, x 1415-1900; the same rows in
frames at 21, 60, 120, 180, 205 and 211 s, `bin/rows_logo.py`) and the banner (Elixir, Subscribe, Free Tabs & Lesson,
patreon, Extras) across rows 648-742, with the tab strip below it from row 743. Contact sheets `frames/sheet_5s.jpg`
(original), `frames/h2-rise_mp4_sheet.jpg` (the cropped cut).

- **Before the performance:** the GoliathGuitar logo animation (0-4.5 s), an Elixir strings card (4.5-10.45 s), then
  the black **title card** "Rise - Katy Perry, Fingerstyle Solo Guitar, Arranged and Tabbed by Gareth Evans" with the
  legend (10.45-19.79 s, `frames/full_15.png`), a fade to black (19.79-20.17 s) and a fade in of the playing shot
  (20.43-20.81 s) (`logs/yavg_14.txt`, read with `bin/yavg_parse.py`). The audio is digital silence until 19.9 s,
  room noise from about 20.6 s, **first pluck at 23.41 s** of `audio.wav` (`bin/fine_rms.py`).
- **End:** the last two attacks are bar 80's last note at about 209.30 s and the final chord (bar 81) at about 209.60 s
  (settled by the key builder: the first reading of this line took the 209.30 s attack for the final chord); the picking hand leaves the strings at 209.65-209.87 s
  (the picture darkens a little, `frames/end_204_211.jpg`) while the fretting hand holds the chord and it rings down to
  about -38 dBFS. The performance audio is **cut at 212.825 s** (-83 dBFS at 212.83), the end screen's music fades in
  from 212.84 s, and the picture's transition to the end screen ("Part 1 Rise Guitar Lesson", YouTube cards) starts on
  the frame at **212.787 s** (`logs/yavg_203.txt`). The last clean playing frame is 212.767 s.
- **Played range = the whole performance:** `ffmpeg -ss 23.0 -t 189.78 -i video.mkv` (`bin/encode.sh`): 0.41 s of room
  noise before the first pluck, all 81 bars, the ring-out of the final chord to 0.045 s before the recording's own cut,
  and nothing of the end screen (the cut's last frame is the last frame of the playing shot,
  `frames/full_last.png`).

**Time base** (`bin/xcorr_offset.py`, `logs/timebase.log`; `bin/frame_match.py`, `logs/frame_match.log`):
- **`h2-rise.wav` sample 0 = 22.992494 s of `audio.wav`** (sample-exact cross-correlation of 5 s pieces at 1, 60, 120
  and 180 s of the cut: the same value, 1,013,969 samples, at all four, correlation 0.9997-0.9998). `audio.wav` sample 0
  is the first decoded sample of `video.mkv` (its pts after the Opus pre-skip, about 0.000 s), so `t_h2-rise =
  t_audio.wav - 22.9925` and, to within 1 ms, `t_h2-rise = t_video.mkv - 22.9925`. The same kind of offset as round 1's
  `closer.wav` (13.9925 s for `-ss 14.0`).
- **Video:** `h2-rise.mp4` frame 0 and frame 1 both show `video.mkv`'s frame at 23.007 s (the encoder doubled the first
  frame, as for `closer.mp4`); frame n (n >= 1) = `video.mkv` frame 22.987 + 0.02 n s, checked at frames 1, 2, 50, 5000
  and 9489 (mean grey-level difference 0.11-0.19 against 0.28 or more for the neighbours). Last frame (9489) = 212.767 s.
  So the picture at time t of `h2-rise.mp4` was filmed at `video.mkv` 22.987 + t while the sound at t is 22.9925 + t: an
  audio-video offset of 5.5 ms (a quarter of a frame), recorded as 0.
- Onsets of `h2-rise.wav` (librosa onset detection on the raw audio, `bin/tuning_onsets.py`, `logs/tuning_offset.log`):
  first 0.441 s; bar 80's last note at 186.305 s and the final chord (bar 81) at 186.607 s (the key builder found both
  of the chord's pitches rising 12.5 dB at 186.607 s and nothing of them at 186.305 s) and a weak bump in the ring-out at 189.231 s (onset strength 2.0 against a median of 3.6 at
  onsets; RMS shows a smooth decay there).

## Tuning and capo (step 3)

**D A D G B E (drop D), capo on fret 4**: `tuning_midi` 38 45 50 55 59 64 (string 6 to 1), `capo` 4, sounding open
strings F#2 C#3 F#3 B3 D#4 G#4. Tuning offset about **0 cents** (`librosa.estimate_tuning` on `h2-rise.mono.wav`: +0.0
on the whole file and in each of the first three minutes, -5.0 on the last 9 s (the end of bar 80 and the final chord's ring-out); `logs/tuning_offset.log`).
Confirmed four ways:

1. **Stated** in four places: the description ("Tuning DADGBE", "The capo is on the 4th fret"); the title card's legend
   ("Tuning DADGBE", "Capo 4th Fret", `frames/full_15.png`); the tab itself ("Capo. fret 4" over bar 1,
   `tab_pages/page_01.png`); his lesson page ("Tuning DADGBE", "Capo 4th fret").
2. **Chroma at all 12 shifts**, two screens with fretted notes on all six strings, read off the tab by eye (string,
   fret, x position; `checks/spec_p03.json`, `checks/spec_p04.json`):
   - The archive scout's method (`bin/chroma_match.py`, mean CQT chroma of the window against the tab's pitch classes;
     `checks/chroma_match.txt`): bars 9-12 (40.3-49.55 s of `video.mkv`, 33 notes) **shift 0 0.904**, -1 0.338, +1
     0.333, no capo (-4) 0.543, next best 0.543; bars 13-16 (49.55-59.05 s, 35 notes) **shift 0 0.892**, -1 0.410, +1
     0.418, no capo (-4) 0.622, next best 0.685 (+4).
   - The AO-082 selector's method (`bin/synth_check.py`: the tab notes timed by the blue cursor, rendered with
     FluidSynth steel guitar, frame-by-frame chroma cosine, best lag within +-0.46 s), the stated tuning against no
     capo, capo 3 and 5, standard tuning with capo 4, 2 or none, D A D G A D with capo 4 and all 11 other shifts
     (`checks/p03/result.json`, `checks/p04/result.json`, `logs/synth_check_p03.log`, `logs/synth_check_p04.log`;
     gtr-run r1765, r1769):

     | reading | bars 9-12 frame / bar-mean cosine | bars 13-16 frame / bar-mean cosine |
     |---|---|---|
     | **D A D G B E, capo 4 (as stated)** | **0.899 / 0.969** (lag +0.02 s) | **0.884 / 0.956** (lag +0.05 s) |
     | same, no capo (= shift -4) | 0.340 / 0.353 | 0.378 / 0.407 |
     | same, capo 3 (= shift -1) | 0.264 / 0.283 | 0.352 / 0.367 |
     | same, capo 5 (= shift +1) | 0.324 / 0.340 | 0.387 / 0.423 |
     | standard tuning, capo 4 | 0.690 / 0.732 (bars 11-12: 0.568, 0.420 against 0.957, 0.983) | 0.410 / 0.411 (string 6 sounds all through this screen) |
     | standard tuning, capo 2 (string 6 the same pitch, the rest a tone lower) | 0.496 / 0.558 | 0.825 / 0.924 (at the edge lag -0.46 s) |
     | D A D G A D, capo 4 | 0.871 / 0.957 (at the edge lag -0.46 s) | 0.862 / 0.952 |
     | best other shift | 0.465 / 0.498 (-5) | 0.475 / 0.507 (+5) |

     The capo (4, not 3 or 5, and not none) and string 6 at D (not E) are clear on both screens. Strings 1 and 2 carry
     few notes on these screens, so D A D G A D comes close on chroma; the per-note test (3, below) settles them.
     Screens 3 and 4 run from the page turns at 40.3 s and 49.62 s (`checks/spec_p03.json`, `spec_p04.json`): a
     first run of screen 4 from 49.55 s caught the last frames of screen 3's cursor and timed bars 13-15 at zero length
     (kept as `logs/synth_check_p04_badstart.log`, not used); gtr-run r1769.
3. **Per-note pitch at known times** (`bin/string_test.py`, `checks/string_test.txt`; CQT level 40-240 ms after each
   cursor time plus the page's lag, at the pitch each tuning gives), bars 9-12 and 13-16:
   - string 6 sounds as a D string with the capo, not an E: each string-6 note's drop-D pitch is louder than the pitch
     a whole tone higher (standard tuning) at **8 of 8 notes in bars 9-12, median +19.4 dB**, and at **16 of 16 in bars
     13-16, median +21.4 dB** (drop D, not standard);
   - strings 1 and 2 sound as B and E strings, not as the A and D of D A D G A D: 7 of 7 notes, median +21.4 dB, and 6
     of 6, median +31.1 dB (the one close case, +1.0 dB, is a pull-off target on string 2 right after another string-2
     note);
   - against everything a semitone higher (capo 5) or lower (capo 3): strings 3-5 in bars 9-12, 18 of 18 notes, median
     +17.1 and +16.3 dB; strings 3-4 in bars 13-16, 13 of 13, median +11.2 and +12.7 dB.
4. **Frames**: at 211.0 s of `video.mkv` (188.0 s of the cut) the fretting hand holds the final chord high on the neck
   and the low frets are clear (`frames/full_211.png`, zoom `frames/nut_zoom_211.png`). The wooden capo sits right
   behind a fret wire with one more wire beyond it before the picture's right edge (the nut is out of frame). The
   inlays count the frets: a **double dot in the space right next to the capo's wire (fret 5)**, single dots two and
   four spaces further (frets 7 and 9), the top dot of the triple at 12, single dots at 15 and 17 (Fylde pattern, as
   on *Closer*'s guitar): the capo is in the fourth fret space, **capo on fret 4**. The same frame shows the tab's fret
   numbers are counted from the capo: the final chord is held 4 frets higher on the neck than its tab numbers. Not
   mirrored: string 6 is the top edge of the neck, the capo and nut are on the right.

## The tab (for the key builder)

- **81 bars in 4/4**, 4 bars per screen, 21 screens; screen n holds bars 4n-3 to 4n, and screen 21 holds bar 81 only
  (bars 82-84 are empty). Screen start times in `video.mkv` time (`tab_pages/pages.json`; subtract 22.9925 for the
  cut): 1 20.8, 2 30.8, 3 40.3, 4 49.55, 5 59.05, 6 68.3, 7 77.8, 8 87.3, 9 96.8, 10 106.05, 11 115.55, 12 124.8,
  13 134.3, 14 143.8, 15 153.05, 16 162.55, 17 171.8, 18 181.3, 19 190.8, 20 200.3, 21 209.55. A screen lasts 9.41 s
  on average (screens 2-20), so the cursor runs at about 102 bpm; no tempo is written. All 81 bar numbers were checked
  in order on the stacked screens (`frames/tab_1_7.png`, `tab_8_14.png`, `tab_15_21.png`); the automatic split needed
  no fixing.
- Bar 1 is three quarter rests and an eighth pickup (one note: the first pluck; staff lines of every screen at rows
  94, 120, 146, 171, 197 and 222 of the page image, string 1 at the top); "let ring throughout" is
  written over bar 1. Sections as labelled: bars 1-16 unlabelled (intro and verse), **Bridge 1** bar 17, **Chorus 1**
  bar 25, **Verse 2** bar 41, **Bridge 2** bar 49, **Chorus 2** bar 57 to the end; double bar lines after bars 16, 24, 40,
  48 and 56 (the one after bar 56 was found by both readers). The bars are written out (no repeat signs seen). Bar 81 is the final chord, two notes.
- Marks seen on the tab: P pull-off (bars 5, 9, 13, 32, 45, 52, 64, 72, 75), H hammer-on (bar 67), sl. slide (bars 54
  and 76), X on strings 5-6 or on string 6 alone (60 and 14 X events in both readings; this line first said "5-6 or
  4-6"; the legend's "XX = percussive thumb slap", bars 17-80; the round-1 keys mark these as taps, kind `string-slap`,
  not notes), (o) wrist thump (written above the staff, from bar 24 to bar 79; taps, kind
  `thump`), wavy arpeggio lines before many chords, ties and let-ring arcs, triplets (bars 16, 18, 20, 48, 50, 52),
  and **an upward arrow** (a Guitar Pro stroke mark) before most chords that carry X slaps and some others. The legend
  has no entry for the arrow.
- **The legend disagrees with itself on "S".** The description says "'sl' = Slide", "'S' = Slap"; the title card says
  "'S' = Slide" and lists no slap other than the thumb slap. No letter S was seen on the tab; the slides are written
  "sl.". The key builder settles from the recording what the arrows and X chords sound like.
- Fret numbers are counted from the capo, so sounding pitch = `tuning_midi[6 - string]` + 4 + fret.
- Fret digits are about 20 px tall at 1080p (as on the *Steal My Girl* strip): read them at full size.
- The cursor is drawn every frame at 50 fps. As on the round-1 Gareth Evans songs, the cursor is probably not locked
  to the playing (the synth check's best lag was +0.02 s on bars 9-12 and +0.05 s on bars 13-16; not measured
  further), so it can seed an alignment, not replace one. At a page turn the old screen's cursor stays drawn for a
  few frames (screen 4 turns at 49.60 s, not at the 49.55 s in `pages.json`): a cursor tracker must drop those frames.

## Prepare checks

- Crop: `frames/crop_205.png` (one frame) and the contact sheet of the whole cut (`frames/h2-rise_mp4_sheet.jpg`): no
  logo, banner, tab or caption; both hands, the soundhole, the neck from about fret 20 to the capo in every frame.
- No note transcriber was run on this recording. The scorer (`gtr-eval check-truth`) is for the key, not run here.

## The key

Built 2026-12-08 by lane K's key builder (slot `steel`). Truth: `/home/user/gtv/truth/h2-rise/h2-rise.truth.json`
(SHA-256 `aa6a689e80ab...`), in the schema of AO-082's `capo.truth.json`. Scripts, logs and outputs:
`/home/user/gtv/work/heldout-steel/key/` (`bin/`, `logs/`, `out/`, `frames/`; progress in the work folder's
`PROGRESS.md`). Round 1's *Closer* key scripts were the model (`heldout-closer/key/bin/`: `compare_readers.py`,
`cursor_track.py`, `bar_fit.py`, `page_lag.py`, `align_dp.py`, `refine.py`, `build_truth.py`, `feat.py`, `validate.py`,
`synth_check.py`, `pitch_check.py`, `tuning.py`, `handcheck.py`), copied and changed, never edited in place. New for this
song: `refine2.py` (rolled chords, hammer/pull/slide targets, early bumps), `salplot.py`, `unmatched.py`, `stats.py`.
**No note transcriber was run on this recording, in any step**: the evidence is the tab, its playback cursor, a librosa
onset envelope and `onset_detect` on the raw audio, STFT/CQT energy at the tab's own pitches, chroma, FluidSynth renders
of the key, and eyes on CQT pictures.

### Source and credit

- The notes, strings and frets come from Gareth Evans' own Guitar Pro tab, drawn on screen under the hands in the video
  (Source and credit, above): 81 bars on 21 screens, read twice independently from the picture (`read-A.json`,
  `read-B.json` in the work folder, by readers who saw neither the audio nor each other's reading). The times come
  from this recording. Credit line as above. **The tab is sold today**, so the site and the film may show this key's
  counts only; this record gives counts and places, not the notes.

### Files

| file (`/home/user/gtv/truth/h2-rise/`) | what |
|---|---|
| `h2-rise.truth.json` | the key; `h2-rise.wav` is a symlink next to it (as for `capo` and `closer`) |
| `h2-rise.notes.csv`, `.beats.txt`, `.chords.lab`, `.mid`, `.tab.txt` | side files, written by the same build (`key/bin/build_truth.py out/aligned2.json 0 - /home/user/gtv/truth/h2-rise`) |
| `h2-rise.tab-merged.json` | the merged reading: reader A's bars plus a `merge` block (SHA-256 `0caa39984fd2...`) |
| `read-A.json`, `read-B.json` | the two readings, copied from the work folder (SHA-256 `9bbd3d46b461...`, `4122d1e6f07f...`; their notes `read-A.md`, `read-B.md` there) |

Two optional note keys go beyond `capo.truth.json`'s notes (`check-truth` ignores extra keys): `"legato": "p"`, `"h"` or
`"slide"` on the 12 hammer-on, pull-off and slide targets, and `"unison"` on the 3 notes that stand for two strings
(Counts). No GP5 was written.

### Tuning and capo

- `tuning_midi` 38 45 50 55 59 64 (D A D G B E), `capo` 4: as stated four ways and checked four ways above. Sounding
  pitch = `tuning_midi[6 - string]` + 4 + fret.
- `tuning_offset_cents` **0** (`key/bin/tuning.py`, `key/logs/tuning.log`): the spectral peak of the harmonic nearest
  650 Hz, 60 ms after the onset, of 523 confirmed notes: median +0.5 cents (IQR -1.4 to +2.2), per string -0.7 to +1.1,
  string 6 +4.6; `librosa.estimate_tuning` on the whole file -3.0 at 0.001 resolution (+0.0 at its default, step 3).

### Method

1. **The two readings, compared** (`key/bin/compare_readers.py` -> `key/out/compare.json`, `key/logs/compare.log`).
   **777 of 777 note heads agree** on bar, position, string, fret and X, and on every other per-note field: the tied
   length, the tie flag, the kind of legato (9 pull-off, 1 hammer-on and 2 slide targets), the slide-out of bar 74 and
   the event marks (A's `arrow-up` = B's `stroke-up`). The 18 events with no notes agree too: an (o) over a rest in bars
   24 and 56 (4) and an (o) over a hidden tied beat at pos 1.5 in 14 bars (A keeps all 18 as events with no notes, B
   the first 4 as rests with a mark). The only differences are conventions: in 18 tied events A keeps the written event
   length and puts the tied length on the note, B puts it on the event too. **Nothing had to be settled.** The doubts
   both readers raised (the arrow sign, the dotted-16th figure of bars 5, 9, 13 and 45, the pickup of bar 1, the
   slide-out of bar 74, fretted notes inside X chords) are taken up below where the recording can answer them. The
   merged file is reader A plus a `merge` block.
2. **Bar times from the cursor** (`key/bin/cursor_track.py`: the blue Guitar Pro cursor on every one of the 11,727
   frames of `video.mkv`, decoded from 0 so frame k is at 0.007 + 0.02 k s, gtr-run r1783, 63 s, 2 cores;
   `key/bin/bar_fit.py` -> `key/out/bar_starts.json`, `key/logs/bar_fit.log`). 21 screens (the cursor jumping back),
   frames with two blended cursors dropped; a bar starts where the cursor crosses its bar line (reader A's x positions)
   or, for the first bar of a screen, on the screen's first cursor frame. The cursor runs at a constant **2.3459 s per
   bar (102.31 bpm)**, t(bar 1) = 21.315 s of `video.mkv` (-1.677 s of the cut: bar 1 is a pickup); residuals within
   +-71 ms (the screens' first frames scatter as much).
3. **The cursor is not locked to the playing.** The lag that best fits each screen's events to the audio
   (`key/bin/page_lag.py` -> `key/out/lag_fit.json`, `key/logs/page_lag.log`: mean pitch rise of the plucked notes plus
   the onset envelope, lags -0.6 to +1.6 s) grows from +0.09 s on screen 1 to +0.61 s on screen 21: **the playing runs
   0.3 % slower than the cursor**, lag(t) = 0.0875 + 0.002955 t s, **21 of 21 screens within 80 ms** of the line. Cursor
   plus line = the seed of every event.
4. **Event alignment** (`key/bin/align_dp.py 0.25 10` -> `key/out/aligned_dp_L10.json`): round 1's monotonic DP over the
   459 events (441 with notes, 18 with only an (o)), each within +-0.25 s of its seed, node score = the mean rise of its
   plucked pitches (46 ms STFT harmonic salience, harmonics 1-6) + 4 x the onset envelope; hammer/pull-only events weigh
   the envelope 1, events with no pitched note use the envelope alone; tempo penalty 10 log(gap / written gap)^2.
5. **Every event and tap on its attack** (`key/bin/refine.py` -> `key/out/aligned.json`, `key/logs/refine.log`): round 1's
   rules (the envelope peak within +-90 ms where the event's pitches rise, `rise_to` + 2 x envelope; a chord note on its
   own attack when it rises >= 6 dB there and >= 4 dB more than at the event's; X slaps on the largest peak within
   50 ms; (o) thumps on the peak with the largest low-band 21-108 Hz rise of >= 6 dB, found for 55 of 57), with one
   change: **an event with an X slap and fretted notes (55 events, the arrowed brush chords) takes its largest envelope
   peak as its attack.** Round 1's rule had put bars 74 and 76 pos 2 on a bump 58-64 ms after the slap, where the
   fretted note was still ringing (`key/frames/look_b76_77.png`).
6. **Rolled chords, legato targets, an early bump** (`key/bin/refine2.py` -> `key/out/aligned2.json`,
   `key/logs/refine2.log`, `key/logs/rolls.log`), new for this song:
   - **Rolled chords.** The 27 chords with the tab's wavy arpeggio sign are slow upward rolls: the top notes come
     50-190 ms after the bass, each string with its own small envelope peak (`key/frames/look_b28_30.png`,
     `sal_b71.png`, `sal_b77.png`). Most upper notes are octaves, fifths or twelfths of the bass, so their pitch rises
     at the bass attack too (its partials) and a pitch test there cannot tell them apart. So the notes are taken in
     rising pitch order: the lowest on the envelope peak in [attack - 120 ms, attack + 30 ms] where its `rise_to` is
     largest; each upper note on a later peak than the bass's (envelope >= 0.12, up to 250 ms after the attack and
     before the next event; an upper note may share the previous upper note's peak) where its `rise_to` is largest, if
     that is >= 2.5 dB; else on whichever of those peaks, the previous note's or the event attack has the largest rise.
     Three earlier versions of this rule were each wrong on a chord seen by eye (a pitch test at the bass attack kept
     the bar 61 top note 192 ms early; a low envelope floor put a bar 71 note on a bump 302 ms late; letting the
     second note share the bass's peak undid bars 61 and 71), and are not used.
   - **Hammer-on, pull-off and slide targets** alone in their event (9): the steepest rise of (target - origin)
     salience **on harmonics 3-8 only** (two pitches a semitone apart share their low harmonics' bins in 46 ms windows,
     which blurred the step: bar 13's pull-off sat 93 ms late), after the origin's own onset, snapped to an envelope
     peak within 25 ms (`key/frames/legato_hi.png`). The 3 pull-offs across a bar line (bars 33, 65, 73) land on a
     plucked downbeat and keep its attack.
   - **Early bump** (round 1's capo fault): an event whose attack is a small bump with a peak >= 2.5 x larger 23-60 ms
     later where one of its pitches rises >= 6 dB more moves there: bar 57's downbeat (35 ms; its four notes then
     share one time, see Departures).
7. **Truth fields** (`key/bin/build_truth.py`, after round 1's): pitch = tuning + capo + fret; X notes are taps
   (`string-slap`), not notes; tie continuations are not notes; an (o) over a rest or a tied beat is a tap only.
   **Unison pairs are one note** (round 1 *Closer* repair, Problem 2): at the downbeats of bars 33, 65 and 73 a
   pull-off target on string 2 and a plucked string-3 note sound the same pitch at the same time; kept is the higher
   string, the other is recorded in `"unison"`. Offsets: let ring to the next attack on the same string (pitched or X) - 10 ms, at most
   2.0 s (**estimates**). Voice by round 1's rule. Beats: the quarter-note positions of the tab interpolated between
   event times; bar 1 is a pickup, so its first three beats and its downbeat fall before the file starts and are left
   out (the first beat is bar 1 beat 4 at 0.139 s, the first downbeat bar 2 at 0.755 s). Chords derived from the notes
   per half bar (no chord names in the tab), key by Krumhansl-Kessler. `conf`: `tab+audio` = the note's pitch or its
   octave rises >= 3 dB at the onset (the larger of `rise` and `rise_to`); `tab` = not confirmed that way; `audio` =
   heard, not in the tab (none).

### Counts

- **The whole performance**: `scored_range` [0, 189.781] s, bars 1-81, first note 0.435 s (bar 1 pos 3.5), last onset
  186.607 s (the final chord, bar 81, ringing to the end of the file).
- **640 notes** from the tab's 643 pitched note heads (3 unison pairs): melody 341, bass 204, chord 95; per string
  s1 86, s2 152, s3 127, s4 110, s5 48, s6 117; 12 legato targets (p 9, slide 2, h 1). **`conf`: 593 tab+audio,
  47 tab, 0 audio.** The 47 `tab` notes are in 30 bars, none with more than 3: 21 are fretted notes inside X-slap
  chords (mostly an open or fretted string still ringing from before the slap), 19 are string-6 bass notes struck
  again while they ring (the quarter-note pedals of bars 11, 15, 43 and 47, the pos-3 bass of the rolled chorus bars,
  downbeats under a thump), 7 are single re-struck, rolled or pulled-off notes.
- **Timing figures**: 27 rolled chords, spread 52-192 ms (median 128 ms), 52 notes more than 20 ms after their bass;
  4 other chord notes struck 23-93 ms apart from their event (bars 5, 13, 17 and 25, pos 0; bar 57's downbeat is one
  time, see Departures; this line first said 5); 9 legato targets timed on their own step.
- 321 beats, 80 downbeats (bars 2-81), tempo 102.34 bpm, 4/4, key Eb minor (second: F# major); bar lengths
  2.043-2.577 s (median 2.363).
- 104 chord segments, derived (11 labels; the 5 most common cover 81 segments).
- **131 taps**: 74 `string-slap` (the X events: 56 with a pitched note in the tab, 55 of them with plucked notes and 1,
  bar 54 pos 3, with only a slide target; 18 X only; this line first said 55 and 19) and 57 `thump` ((o): 39 on events with
  notes, 35 of them within 10 ms of the first note and 4 after it; 18 over a rest or a tied beat).
- `gtr-eval check-truth`: **6,639 checks, 0 mismatches** (`key/out/check_truth.json`).
- Side files scored against the JSON (`--no-ledger`, `key/out/eval/side_*.json`): `notes.csv` onset and onset+offset F1
  1.0; `.mid` onset 1.0 (onset+offset 0.972: same-pitch notes overlapping on different strings); `beats.txt` 1.0;
  `chords.lab` 1.0; `.tab.txt` (drawn on a 16th grid, both strings of the unisons drawn) 635 of 640 notes matched with
  the same string and fret, the 5 others are rolled upper notes too far from their drawn column.

### Departures from the tab

The recording follows the 81 written-out bars in order, with no repeat or cut. **No note was added and none dropped**:
no attack in the recording needed a note the tab does not have, and no tab note was shown to be absent (the 47 `tab`
notes are unconfirmed, not disproved). The departures are in timing:

- **Rolled chords**: the arpeggio sign means a slow roll here, bass first, the top note up to 192 ms later (Method 6).
- **Downbeats ahead of the pulse**: 13 downbeats, mostly the rolled chorus chords (bars 27, 29, 30, 35, 37, 38, 45,
  59, 61, 62, 67, 69, 70), come 129-273 ms before the drift-corrected cursor pulse; the bar before is short and the bar
  after long (bar 28 2.11 s, bar 36 2.04 s against a median of 2.36 s). Seen by eye in bar 29 (`key/frames/look_b28_30.png`:
  nothing is struck at the grid time, the bass starts 0.23 s before it). The key and its beats follow the attacks.
- **Chord notes struck apart** from their written event: 4 (bar 5 pos 0 the bass 93 ms before the melody note, bar 13
  pos 0 one note 52 ms after the bass, bar 17 pos 0 one note 46 ms before the rest, bar 25 pos 0 one note 23 ms before
  the rest).
  - **Bar 57's downbeat is one time**, 130.1188 s, for its four notes, in the first build and in the repaired key. The
    early-bump step (Method 6) moved the lower three 35 ms onto the top note's attack.
  - In the recording the lower notes start about 20 ms before that time (the audit, item 4). That is inside 50 ms, so
    no time changes.
  - This list first said 5, with bar 57 as the fifth: that count (`key/logs/stats.log`) was taken before the early-bump
    step.
- **The X slaps often leave the open strings ringing**: the open string rises >= 6 dB at 27 of the 60 slaps on string
  5 and at 35 of the 74 on string 6 (`key/logs/stats.log`). Kept as `string-slap` taps, not notes, as in the round-1 keys:
  a note finder that writes those open pitches at a slap is "at a slap" in the invented-note kinds of PLAN.md.
- **The arrow sign** (56 X chords): a brushed stroke; the slap and the fretted notes share one attack within the
  envelope's resolution.
- **Not added as notes** (`key/logs/unmatched_final.log`: 7 onset detections more than 50 ms from every note and tap):
  a short blip 0.25-0.30 s after a string-2 note in bars 4 and 8 (6.38 and 15.72 s; its pitch rises 13.8 dB and is
  gone within 0.1 s, the finger leaving the string, `key/frames/sal_b08.png`) and a similar attack in bar 42 (95.88 s);
  a click with no pitch in bar 69 (159.10 s, no low-band rise, so not an unwritten thump); squeaks with only a high
  band rising (13.13 and 78.80 s); the ring-out bump at 189.22 s.

How departures were looked for, without a transcriber: the onset detections far from every note and tap, each profiled
by envelope, low-band and broadband rise and the pitches rising there (above); per-bar chroma of the key's rendering
against the recording (Checks); and CQT pictures of every spot a check flagged.

### Checks

| check | result | file (`key/`) |
|---|---|---|
| onset detector (librosa `onset_detect`, mel flux, hop 256) on `h2-rise.wav` vs the key's events | events with an attack: **0.956 within 50 ms** (450); hammer/pull-only 0.667 (9, no attack to detect); median detection minus key -5.8 ms; per 10 s 0.81 (100-110 s: soft bass re-strikes of bars 43-47) to 1.00 | `logs/validate_final.log` |
| early fault (AO-082 capo): a peak 30-160 ms later, >= 1.8 x the envelope, with >= 2 dB gain of a pitch | **1**: bar 11 pos 0 (gain 2.2 dB only; the roll's notes rise in steps at 21.83-21.93 s, `frames/sal_b11.png`) | same |
| late check: a peak 25-80 ms earlier, >= 1.5 x | 5, all single low notes or the bar 11 roll, 29-41 ms: a click 20-35 ms before the bass pitch rises (bar 45 pos 3, `frames/sal_b45p3.png`); inside 50 ms either way | same |
| FluidSynth renders of the key (FluidR3_GM, program 25 steel and 24 nylon, `tools/bin/notes2wav.py`, gtr-run r1786), the same detector on render and recording, 472 key onset times | render detection within 50 ms of the key time 0.985 / 0.989 (median +17 ms, FluidSynth's attack); recording 0.900; where both detect, recording minus render -23.2 ms median; **bias removed, 10 of 424 / 6 of 425 more than 30 ms apart, 4 / 1 more than 50 ms**; the times more than 30 ms apart: the roll notes of bars 11, 35, 45 and 77, the split notes of bars 13 and 17 pos 0, bar 13 pos 3, bar 19 pos 1.5 and bar 45 pos 3 (the click cases above) | `logs/synth_check_p25.log`, `_p24.log` (renders deleted; `notes2wav.py <truth> <wav> --program 25 --duration 189.781` remakes them) |
| the same renders, CQT chroma | frame cosine 0.858 / 0.818; bar-mean cosine **0.924** / 0.890, against 0.416 / 0.386 with every pitch a semitone down (capo 3) and 0.455 / 0.423 up (capo 5); a shift fits better only in bars 24 and 56, which hold X slaps and no notes | `out/synth_check_p25.json`, `_p24.json` |
| per-note pitch at the partials (8192-point FFT from onset + 30 ms, harmonics 1-8 within +-30 cents, against the louder free neighbour semitone) | own pitch >= 3 dB above its neighbours for **92.5 %** of the 640 notes (median +13.2 dB): `tab+audio` 93.1 %, `tab` 85.1 %; strings 1-4 95-100 %, string 5 94 %, string 6 70 % (a semitone is about 5 Hz at the lowest notes). 10 notes have a neighbour louder, 6 of them on string 6; the largest: a rolled string-2 note in bar 67 (-5.0 dB) and bar 76's slide target (-3.7 dB, the origin pitch still in the window) | `logs/pitch_check.log`, `out/pitch_check.json` |
| 20 random notes (seed 20261208), CQT slices | each shows its pitch at its line by eye; `rise_to` >= 3 dB for 14 (the others: re-struck ringing notes, a slide target, notes inside X chords), pitch margin +4.2 to +23.1 dB | `frames/handcheck_spec.png`, `out/handcheck.json` |
| alignment stability: DP penalty 20 or 40, window +-0.30 s, each run through `refine.py` and `refine2.py` | penalty 20: 7 of 774 note and tap times change (bars 9, 43, 61); penalty 40: 21 (it pulls the anticipated downbeats back to the grid, as AO-082's penalty did); +-0.30 s: 4 (bar 33, where a thump and the X chord after it swap peaks). Every changed spot was looked at; the key's choice is the one where the pitches start (`frames/look_stab3.png`, `look_b33.png`, `look_b28_30.png`) | `logs/stability.log` |
| schema | 0 overlaps on one string; notes 0.112-2.000 s long; beats strictly rising; no same-pitch pair within 50 ms after the unison merge | |

### What remains uncertain

- **Offsets** are a let-ring rule, not measured: score onsets; onset+offset only as a hint.
- **The 47 `tab` notes** have no 3 dB rise at their onset. 21 sit inside X-slap chords, where the slap's broadband
  burst and the ringing strings hide a re-struck fretted note; 19 are string-6 bass notes struck again while they
  ring, and 7 are re-struck, rolled or pulled-off notes. Whether each one is struck cannot be told from the sound;
  none was shown to be absent.
- **Roll timing** is the least sure part of the key: an upper note's pitch is mostly a partial of the bass, so its
  time comes from the order of the roll and the envelope peaks. Within a roll two notes may share a peak or sit one
  peak apart (20-40 ms); bar 11's roll rises in steps at 21.83-21.93 s and is the most doubtful.
- **Single low notes after a click** (bars 11, 13, 45): the key sits on the pitch rise, 29-41 ms after a click; a note
  finder may put them on the click. Inside 50 ms either way.
- **The open strings after X slaps** (Departures): kept as taps; a note finder that writes them is wrong by this key.
- **Unisons**: in bars 33, 65 and 73 the key has one note for two strings (the pull-off target on string 2 and the
  plucked string-3 note, the same pitch).
- **Voices, chords and key are derived** by rule, not given by the tab. **Taps**: kinds follow the legend; the arrow
  sign has no tap of its own.
- **Not done here**: the independent check by an agent that did not build the key ([h2-rise-check.md](h2-rise-check.md)),
  and the audit ([h2-rise-audit.md](h2-rise-audit.md)).

## Repairs

Done 2026-12-08 by lane K's repair agent (`k-repair-steel`), after the independent check (`h2-rise-check.md`). That agent
built neither the key nor the check. Work folder `/home/user/gtv/work/heldout-steel/repair/` (`bin/`, `logs/`, `out/`,
`frames/`; progress in the work folder's `PROGRESS.md`). The first build is kept in `/home/user/gtv/work/heldout-steel/orig/`
(SHA-256 `aa6a689e80ab...`, with `SHA256SUMS`). Repaired `h2-rise.truth.json`: SHA-256 **`587cf71e1be4...`**
(`repair/logs/installed.sha256`). Every changed note, before and after, with its reason, is in
`/home/user/gtv/heldout/h2-rise/h2-rise-repairs.csv`: 57 rows (8 `retime`, 5 `offset`, 44 `conf`). It is per-note data
of a sold tab, so it stays with the key outside git. The whole repair runs again from `repair/bin/run_all.sh` (gtr-run
r1877, 2 cores, 32 s; it gives the same SHA-256), then `bin/install.sh`.

**No note transcriber was run.** The evidence is:
- the check's own measures and detector outputs (its scripts copied into `repair/bin/`, never edited in place; its
  SuperFlux and HFC onset lists);
- STFT magnitudes at a note's own partials and at its roll bass's partials, 1024-point windows in 2 ms steps
  (`bin/diverge.py`, `ppnotch.py`, `octstep.py`, the check's `ppic.py`);
- the 2-10 kHz click flux, CQT pictures (`bin/zoompic.py`, the check's `look.py`, `rollpic.py`) and my eyes.

The builder's `build_truth.py` was copied as `bin/build_truth_fix.py` and changed only where the repair needed it.

**In one line:** 640 notes (unchanged); `conf` **603 `tab+audio`, 37 `tab`, 0 `audio`** (was 593 / 47 / 0); 8 roll
notes re-timed by +55 to +82 ms; 5 let-ring offsets follow.
- Unchanged: pitches, strings, frets and voices of all notes, the note order (index i is the same note in both builds),
  the 131 taps, the 321 beats, the 80 downbeats, the 104 chord segments, key, tempo, tuning, `h2-rise.wav`,
  `h2-rise.tab.txt` and `h2-rise.tab-merged.json`.
- `derivation` (`onsets`, `conf`, `conf_counts`, `unison`, new `repair`) says what changed.
- **New side files** in `/home/user/gtv/truth/h2-rise/`:
  - `h2-rise.conf-levels.csv`: per note its `conf`, the check's level and `strict_heard`;
  - `h2-rise.roll-doubts.json`: 4 roll notes whose time is in doubt, with their alternative times (Problem 1);
  - `h2-rise.without-roll-doubts.json`: the key without those 4 notes (636 notes, same schema), to score with and
    without them.

### Problem 1, roll notes struck after the key time: 8 moved; 3 doubts kept, and 1 more found

- **Moved, the check's 8 "likely" ones**, each to the check's proposed onset (its own pluck click + 17 ms, the offset
  measured on the roll basses). Times from `repair/out/moves.json`; detectors from the check's onset lists; "parts" from
  `repair/logs/diverge.log` (below):

  | # | bar | string | before s | after s | shift | HFC / SuperFlux at the new time (bias removed) | the check's pitch flux after the old time | the note's fundamental parts from the bass's, from the new time |
  |---|---|---|---|---|---|---|---|---|
  | 207 | 29 | 5 | 64.058 | 64.113 | +55 ms | 0 / 0 ms | +44 ms | -7 ms |
  | 216 | 30 | 5 | 66.508 | 66.573 | +65 ms | +1 / none within 60 ms | +52 ms | +9 ms |
  | 268 | 37 | 5 | 82.855 | 82.937 | +82 ms | -1 / +5 ms | +72 ms | -14 ms |
  | 277 | 38 | 5 | 85.287 | 85.358 | +71 ms | -2 / +1 ms | +60 ms | -21 ms |
  | 323 | 45 | 4 | 101.796 | 101.858 | +62 ms | -1 / +2 ms | +54 ms | (see below) |
  | 324 | 45 | 3 | 101.860 | 101.938 | +78 ms | 0 / +3 ms | +74 ms | (see below) |
  | 544 | 69 | 5 | 158.163 | 158.224 | +61 ms | -3 / none within 60 ms | +52 ms | no 3 dB parting; beating from about -20 ms |
  | 553 | 70 | 5 | 160.560 | 160.642 | +82 ms | -1 / +2 ms | +78 ms | -24 ms |

- **My own re-check of the times** (all pictures in `repair/frames/`):
  - **Where the note joins the bass.** Each moved note is an octave or a double octave of its roll's bass, so its
    fundamental is one of the bass's partials. While only the bass string sounds, the bass's fundamental and that
    partial rise and fall together. When a second string starts on it, the two traces part: a notch, a step or beating
    (`bin/diverge.py`: parting = the first time after +16 ms where their difference moves 3 dB from its value at
    +4..+16 ms and stays 6 ms).
    - Reference: lone attacks of the same bass pitch (no note of the octave sounding): **1 of 12** part before 100 ms.
    - The 6 chorus rolls moved (bars 29, 30, 37, 38, 69, 70): 5 of them part **48-74 ms after the bass**, that is
      **-24 to +9 ms from the new time**, never at the old one. In bar 69 the traces do not move 3 dB apart, but
      beating starts about 20 ms before the new time (`pass2_moved_zoom.png`, `pp_b69.png`). In bar 29 the note's fundamental drops
      12 dB at +50 ms and comes back, the bass's does not: the finger touching the ringing string, then the pluck
      (`ppnotch.png`).
  - **Bar 45** (`pp_b45.png`): the string-3 note is two octaves above the bass. Its own partials (the bass's 4th and
    8th) rise 0-20 ms before the new time, by 8-9 dB, and not at the old time. The string-4 note's partials bump at
    the new time; the click and the three detectors sit there.
  - **What did not show:** the step of the octave partials over the odd partials of the bass (the check's test,
    redone in `bin/octstep.py`): -1.9 to +1.6 dB at the new times. Controls (bass strokes alone while the octave string
    rings) reach 0.8-2.3 dB. The string is ringing when it is struck again, so the pluck changes the phase of its sound
    more than its level.
  - **The roll order:** in each roll the clicks come one per string, in string order (bass, this string, the next
    string up); the new times fill the click no note explained.
- **Re-checked with the check's rule at the new time** (`bin/recheck_all.sh` on the staged key, gtr-run r1872, 2 cores,
  12 s; `bin/make_recheck.py` applies the check's tap rule and eye overrides): **all 8 are S**, so `tab+audio` (#323 was
  C at its old time). None is in the strict heard set: every partial is shared with the bass, so the neighbour test is
  not measurable (as before).
- **Offsets:** the let-ring offset of the note before each one on its string now ends 10 ms before the new attack: #211,
  #272, #549 (string 5) and #321 (string 3). The moved notes' own offsets are unchanged.
- **Detectors at the new times:** HFC within 3 ms for all 8 (bias removed), SuperFlux within 5 ms for 6, the builder's
  `onset_detect` (hop 256) for 1. These middle plucks are soft. At the old times all three detectors fire, on the bass.
- **Kept, with their alternative time** in `h2-rise.roll-doubts.json`:

  | # | bar | string | key s | alternative s | for the alternative | against |
  |---|---|---|---|---|---|---|
  | 28 | 9 | 3 | 17.154 | 17.229 (+75 ms) | the key puts it on the bass attack, before the string-4 note of the same roll (+35 ms). The roll's clicks come at about 0, +28, +75 and +130 ms, and nothing explains the +75 one. HFC -3 ms | its own pitch flux peaks +14 ms after the key time. No SuperFlux onset within 40 ms of the alternative |
  | 46 | 11 | 3 | 21.867 | 21.996 (+129 ms) | the key puts it on the bass attack, before the string-4 note (+64 ms). Clicks at about 0, +61 and +129 ms. HFC +2 ms | pitch flux +48 ms. No SuperFlux onset within 60 ms |
  | 473 | 61 | 5 | 139.326 | 139.393 (+67 ms; +91 ms after the bass) | **found here, not in the check.** It is the same chorus roll as bars 29, 30, 37, 38, 62, 69 and 70. Here the key has this note on the thump's click (+23 ms), and nothing explains a click at +91 ms. HFC +2 ms. Its fundamental parts from the bass's at +52 ms | the key time is on a click. Its own pitch flux peaks 42 ms before the key time. No SuperFlux onset within 60 ms |
  | 482 | 62 | 5 | 141.723 | 141.795 (+72 ms) | the chorus pattern, and nothing explains the middle click. HFC 0 ms | pitch flux 14 ms before the key time. SuperFlux +64 ms. The traces part already at +26 ms |

  - Why these are not moved: for the 8, the clicks, the detectors, the note's own pitch flux and the parting of the
    traces all point the same way. For these 4, the pitch evidence does not. In bars 9 and 11 the roll order speaks for
    the alternative: an upward roll does not strike string 3 before string 4.
  - The audit settles them ([h2-rise-audit.md](h2-rise-audit.md); the decision is in
    [Final key (after the audit)](#final-key-after-the-audit)). Until then, score with the key and with `h2-rise.without-roll-doubts.json` (4 notes, 0.6 %
    of the key; `check-truth` 6,599 checks, 0 mismatches).
- **Not moved, inside 50 ms:** the check's four rolls whose upper note may come 14-46 ms after the lower string
  (bars 47, 53, 75 and 77).

### Problem 2, `conf`: fixed (taken from the check)

- Every note's `conf` is now the check's verdict (`check1.json`): S, L, C → `tab+audio`; N → `tab`.
- The 8 moved notes were judged again at their new time (Problem 1): all S.
- **44 notes change**, the same 44 the check lists:
  - **27 `tab` → `tab+audio`:** 21 S, 5 C, 1 L;
  - **17 `tab+audio` → `tab`:** 13 N-tap (struck with a slap or thump, no pitch-specific test possible), 4 N-noattack.
- **Levels in `h2-rise.conf-levels.csv`:** S 530, C 65, L 8, N-noattack 8, N-tap 29. The file has index, onset,
  pitch, string, fret, conf, level, `strict_heard` and source; it is off git, next to the key.
- **The strict heard set is 297 notes** (`strict_heard` = 1): S with the neighbour test measured, or L. C is not
  pitch-specific: the check's null test passes 61 % of ringing pitches.
- The check's full rule, run again on the installed key (round 1's levels plus its tap rule and its 10 eye overrides),
  gives its `conf` on **all 640 notes**. No unmoved note changed level (`repair/logs/recheck_final_levels.log`).

### Problem 3, the bar 73 unison note running past the next note on its string: fixed

- #579 now ends at **168.700 s** (was 169.799 s), 10 ms before the next string-2 attack (#580 at 168.710 s).
- The rule, now in `build_truth_fix.py` and `derivation.unison`: a unison note's offset is the longer let-ring of its
  two strings, but never past the next attack on the string it is filed under, minus 10 ms. The other two unisons
  (bars 33 and 65) were already inside it and did not change.
- Overlaps on one string: 1 → **0**.

### Self-checks after the repair

All from `repair/bin/checks.sh`, run on the first build and on the repaired key (gtr-run r1874, 2 cores, 38 s; again in
r1877). Summaries: `repair/logs/checks_orig.out`, `checks_final.out`.

| check | first build | repaired |
|---|---|---|
| `gtr-eval check-truth` 0.12.1 | 6,639 checks, 0 mismatches | **6,639 checks, 0 mismatches** (640 notes; ledgered: `repair/out/check_truth_installed.json`); the variant without the 4 doubts: 6,599, 0 |
| the check's schema script (copied) | 1 overlap on one string (#579) | **0**; pitch rule, duplicates, ranges (0.112-2.000 s), `notes.csv`, `beats.txt`, `chords.lab` clean |
| side files against the JSON | csv 1.0 / 1.0; mid 1.0 (onset+offset 0.972); tab 635 of the 640 notes matched, all on the same string and fret; beats, downbeats, chords 1.0 | the same |
| the check's SuperFlux: plucked onset groups within 50 / 30 ms | 0.959 / 0.935 (465 groups) | 0.956 / 0.932 (472: the moved notes are groups of their own now, two with no SuperFlux onset) |
| the check's HFC: the same | 0.974 / 0.948 | **0.975 / 0.949** |
| groups where both detectors are 30-150 ms off on one side | 7 | the same 7, none a moved note (3 string-6 strokes, 2 notes of the bar 15 roll, single notes in bars 19 and 31; not in the check's problems) |
| the builder's `validate.py` (librosa `onset_detect`) on the key's own onset groups | 0.913 of 503; early 0, late 5 | 0.900 of 510 (the moved notes, 1 of 8 detected); early 0, late 5 |
| the check's rule against the key's `conf` | 44 disagree | **0** |

### Second pass (fresh eyes)

- **What was looked at:**
  - 30 random notes (seed 81208, `repair/out/pass2_sample.json`);
  - the 8 moved notes;
  - the 2 offsets that changed most (#579, and #321 before the moved string-3 note of bar 45).
- **How:** the check's `look.py` (CQT ±400 ms with the key drawn on it, the comb salience and SuperFlux;
  `repair/frames/pass2_rand_a.png`, `_b`, `_c`, `pass2_moved.png`), and for the moved notes `bin/zoompic.py`: a CQT
  ±200 ms at 1.45 ms steps, the note's and the bass's fundamental traces and the clicks (`pass2_moved_zoom.png`).
  Verdicts per note: `repair/out/pass2.json`.
- **Random 30:**
  - levels S 25, C 4, L 1; all `tab+audio`;
  - 28 show their pitch starting at the key line, with an attack there;
  - #32 (bar 9) and #301 (bar 41) are re-strikes of a pitch still ringing: the line runs on and no start shows by eye
    at this scale, but the per-partial rise passes (5.7 and 9.0 dB);
  - two notes noted, kept:
    - #472, bar 61's roll bass: it rises over -10 to +30 ms, with the thump at +23 ms;
    - #439, a soft bass re-strike: SuperFlux -6 ms, pitch flux +48 ms.
  - No change.
- **The 8 moved notes:**
  - At these resolutions the CQT cannot tell the note from its bass's partial: the bass starts 55-82 ms earlier on
    the same frequency, so the line is bright from the old time on. Only the double-octave note of bar 45 (#324)
    clearly starts at its new time.
  - The traces show the second string joining **-24 to +9 ms from the new time** (#207, 216, 268, 277, 553), beating
    from about -20 ms (#544), and a bump at the new time (#323). None joins at the old time.
- **The 2 offsets:**
  - #579 stops at the next string-2 attack;
  - #321's let-ring ends 10 ms before the string-3 note of bar 45 starts again at its new time.

### What remains uncertain after the repair

- **The 4 roll doubts** (`h2-rise.roll-doubts.json`): score with and without them until the audit settles them (the
  audit: [h2-rise-audit.md](h2-rise-audit.md); the decision: [Final key (after the audit)](#final-key-after-the-audit)).
- **The 8 moved notes' times** rest on these, which agree:
  - the clicks and their string order;
  - HFC and SuperFlux;
  - the check's pitch flux;
  - the moment the note's fundamental parts from the bass's.

  The level step at the octave partials does not show. If the audit rejects a move, `h2-rise-repairs.csv` has the
  first build's time.
- **`tab+audio` includes 65 C notes**, heard but not pitch-specifically; use `strict_heard` (297) for a strict heard
  set.
- **The check's other doubts stand:**
  - the open strings at the X slaps (kept as taps);
  - the 40 missing-note candidates and the 52 weak unexplained onsets;
  - the four rolls inside 50 ms;
  - the estimated offsets.
- **Not re-checked here:** the tab readings, beats, downbeats and chords. None of them changed.
- Runs: gtr-run r1869 (the first staged re-check; it stopped because numpy 2's float32 is not JSON, and was run again
  under the check's numpy 1.26 venv as r1872), r1872, r1874, r1877.

## Final key (after the audit)

Done 2026-12-08 by lane K's finish agent (`k-finish-steel`), after the audit ([h2-rise-audit.md](h2-rise-audit.md)).
That agent built none of the key, the check, the repair or the audit. Work folder
`/home/user/gtv/work/heldout-steel/audit-fix/` (`bin/`, `logs/`, `out/`, `prev/`); its account is
`/home/user/gtv/work/heldout-steel/FINISH.md`. No note transcriber was run and nothing was measured again: this step
changed text only.

**The final key**
- `/home/user/gtv/truth/h2-rise/h2-rise.truth.json`, SHA-256
  **`e8021e8424794274de171ed893d9dcbcd165df4b59c6803bb3bf59da64bb701a`** (`audit-fix/logs/installed.sha256`). Its notes
  are the audited key's (`587cf71e1be4...`); only the `derivation` text differs (below).
- **640 notes** (melody 341, bass 204, chord 95), 131 taps (74 `string-slap`, 57 `thump`), 321 beats, 80 downbeats,
  104 chord segments.
- **`conf`: 603 `tab+audio`, 37 `tab`, 0 `audio`.** Levels: S 530, C 65, L 8, N-noattack 8, N-tap 29. Strict heard set
  297 (`h2-rise.conf-levels.csv`).
- Rolls: 27, spread 52-192 ms (median 128 ms), 59 upper notes more than 20 ms after their bass (52 in the first build).
- `gtr-eval check-truth` 0.12.1: **6,639 checks, 0 mismatches** (`audit-fix/out/check_truth_installed.json`).

**Primary key and sensitivity row** (lane K's lead decided this after the audit)
- **Primary:** this key as installed, with the 4 roll doubts (#28, #46, #473 and #482) at their key times.
- **Sensitivity row at the freeze:** `h2-rise.without-roll-doubts.json`, the same key without those 4 notes: 636 notes,
  `conf` 599 / 37 / 0, SHA-256 `d8e1082868be...`, `check-truth` 6,599 checks, 0 mismatches.
- **#28 is not moved.** The audit found it leans to its alternative time (+75 ms), but its step (+8.8 dB) is inside
  its controls' p90 (9.6 dB), so it is not proof. The sensitivity row covers all four doubts.
- The 8 roll moves of the repair stand: the audit accepted them.

**What changed since the audit, and why**
- **Text only.** No note, time, `conf`, tap, beat, downbeat or chord changed:
  - every field but `derivation` is equal in the key and in the variant (`audit-fix/bin/compare_fin.py`,
    `logs/compare_fin.log`);
  - `notes.csv`, `.beats.txt`, `.chords.lab`, `.mid`, `.tab.txt` and `.conf-levels.csv` came out byte-identical.
- `derivation.departures[0]` said 47 notes are `conf` `tab`. That was the first build's count; this key has **37**, as
  the audit found (item 6). Fixed.
- `derivation.departures[3]` listed 5 chord notes struck apart from their event. The files give **4** (bars 5, 13, 17
  and 25, pos 0). It now also says why bar 57's downbeat is one time (130.1188 s in both builds; the recording's lower
  notes lead by about 20 ms, inside 50 ms). Fixed, as in [Departures](#departures-from-the-tab).
- `derivation.taps` said X slaps on "strings 5-6 or 4-6". Both readings have X on strings 5-6 at 60 events and on
  string 6 alone at 14. Fixed; found by the comparison below, not by the audit.
- A new field, `derivation.audit`, says what the audit found, what changed after it and the primary/sensitivity
  decision. The variant copies the key's `derivation`, so it carries the same text.
- `h2-rise.roll-doubts.json` said "The audit settles them". It now says what the audit found and the decision (its
  notes are unchanged; new SHA-256 `f42cb9faf4e5...`).
- **Every number in the key's text fields was compared with the key by code** (`audit-fix/bin/derivation_numbers.py`;
  `logs/derivation_numbers_prev.log`, `logs/derivation_numbers_fin.log`). It checks 41 claims against the key, the
  merged reading, the first build, the doubt list and the builder's cursor and lag fits, and prints 6 more facts for
  the record.
  - The audited key: 4 of 41 fail (the three texts above, and bar 57 being one time).
  - The final key: 0 of 41 fail.
  - One figure agrees only to rounding: the 13 downbeats ahead of the cursor pulse come out 130-273 ms by this code,
    129-273 ms in the text. The audit reproduced 129.
- **How:** the repair's `build_truth_fix.py` and `make_variants.py` were copied as `audit-fix/bin/build_truth_fin.py`
  and `make_variants_fin.py` and changed only in their text. They were run on the repair's own final inputs
  (`bin/run_fin.sh`, gtr-run r1927), then installed with `bin/install_fin.sh`. The audited files are kept in
  `audit-fix/prev/` with `SHA256SUMS` (key `587cf71e1be4...`, variant `19e13e31d520...`).

**The records**
- Fixed in this record:
  - the counts of chord notes struck apart and of X events (56 with a pitched note in the tab, 18 without; bar 54 pos 3
    carries only a slide target);
  - "635 of 640" in the self-check table;
  - pointers to the check, the audit and the training-set check ([h2-trainsets.md](h2-trainsets.md)).
- **Public-record rule.** The tab is sold, so the records give counts, times, bar numbers and note indices. They name
  no pitch, note name, fret, string-and-fret pair, open string at a time, or octave relation that gives a pitch. Taken
  out under that rule:
  - here: the pitches and frets in the tuning checks, the pickup and the final chord; the unison pitch; the bass
    pitches of the `tab` notes; the open-string pitches at the slaps; the derived chord names; one open string at a bar;
  - in [h2-rise-check.md](h2-rise-check.md): the open strings named at two slap times and three bars;
  - in [h2-rise-audit.md](h2-rise-audit.md): the bass pitches of the roll controls, one open-string hypothesis, the
    strings at bar 57 and the derived chord names.

  Beyond these, the check record is unchanged, and the audit record gained only a note at its head, a pointer in its
  item 7 and a remark in its item 8.
