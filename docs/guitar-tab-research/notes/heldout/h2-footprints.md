# Held-out slot `nylon` (round 2): *Footprints*, Evan Handyside — slug `h2-footprints`

Lane K of NOTES round 2, 2026-12-08. Two parts: **choose, fetch and prepare** (agent `k-fetch-nylon`: the choice, the
files, the cut, the time base, the tuning and capo checks, the rights note and the credit line; kept as written, up to
"For the key builder") and **the key** (agent `k-build-nylon`: two readings of the tab compared, every note timed to the
recording, `conf`, self-checks; from "Method (the key)" on). Work folder (not in git): `/home/user/gtv/work/heldout-nylon/`
(`PROGRESS.md`; fetch: `bin/`, `logs/`, `frames/`, `tab/`, `dl/`; readings: `read-A*`, `read-B*`; key: `key/bin/`,
`key/out/`, `key/check/`, `key/logs/`, `key/frames/`). Every number below comes from a file named next to it. **No note
transcriber was run on this recording, in either part**: only onset strength (spectral flux), CQT and STFT energy and
spectral peakness at a note's partials at known times, chroma, FluidSynth renderings of the key itself, frame statistics
and pictures. The tab's terms forbid sharing it (Rights note), so this record gives **counts and times only**: no
string-and-fret content of the tab or the key.

**Status:** key built 2026-12-08 (about 07:30 UTC; 314 notes), checked independently the same morning
(`h2-footprints-check.md`: not passed yet), **repaired** (agent `k-repair-nylon`, about 09:00 UTC; section Repairs) and
**audited** (agent `k-audit-nylon`; [`h2-footprints-audit.md`](h2-footprints-audit.md): the key is fit for scoring, and
the record's fixes it asked for are done, section [Final key (after the audit)](#final-key-after-the-audit)). Training-set
check: [`h2-trainsets.md`](h2-trainsets.md). `/home/user/gtv/truth/h2-footprints/h2-footprints.truth.json`, **278 notes**,
`gtr-eval check-truth` 0.12.1 **2953 checks, 0 mismatches**. The 36 written notes the recording does not play are left out.

## The choice

The slot asks for a nylon-string piece by Evan Handyside with a free tab, other than *A soft collision of breath* (dev
song `tuning`) and *September* (round-1 held-out). The scouts' downloads `handyside-supergirl/` and
`handyside-brutalist/` are no longer on the box (only `handyside-softcollision/` is), so the whole "Free TABs" category
was listed again from the site's public WordPress REST API (`/wp-json/wp/v2/posts?categories=822`, 12 posts; work folder
`dl/free_posts.json`). Each post's video is the Vimeo id in its `og:video` tag. 360p previews and the tabs of five were
fetched and looked at (`dl/preview/`, sheets and spectrogram pictures; `dl/tabs/`).

| post (date) | video | tuning, capo (post) | tab | verdict |
|---|---|---|---|---|
| **Footprints** (original, 2026-12-06) | Vimeo 1253121246, 2304x1296, 155 s | **D G B G B E, capo 4** | 2 pages, 12/6/26 | **chosen** |
| Supergirl Suite (Claudia Sarne, arr.; 2026-06-23) | Vimeo 1203837536, 2304x1296, 142 s | D G C F A C, no capo | 2 pages, 6/28/26 | backup: same tuning as dev song `tuning` |
| The Brutalist Theme (Daniel Blumberg, arr.; 2025-01-21) | Vimeo 1048292273, 1920x1080, 106 s | standard, no capo | 1 page | short; mostly rolled chords |
| Can't Help Falling in Love (Elvis, arr.; 2026-03-02) | Vimeo 1169308898, 2304x1296, 127 s | D G C F A D | 2 pages | a very famous melody (a model may know it) |
| ALIEN EARTH: Wendy (Jeff Russo, arr.; 2025-10-06) | Vimeo 1124831121, 2304x1296, 100 s | D G C F A D | 1 page | short |
| six older posts (Bone Temple, Father Lost at Sea, Last of Us, Did This Really Happen, Interstellar, and September) | 63-104 s | standard | | too short, or used |

**Why Footprints:**
- **New tuning and capo together.** D G B G B E with a capo on fret 4: none of the six dev songs (round 1's six keys) uses
  it. Strings 6, 5 and 4 differ from standard (4 is tuned down a minor third, to B2), and the capo is higher than in
  any of the six (the highest there: Steal My Girl, 3).
- **Unknown to every model.** An original posted two days before this fetch (published 2026-12-06 22:42 UTC; tab dated
  12/6/26). No training set and no model can hold it.
- **A clean key is likely.** The cleanest handwriting of the five tabs (digits well apart, two pages, the form in the
  post: "You'll repeat the verse and chorus sections 2x each"), a static camera with the nut, the capo and both hands in
  view, and a dry-looking recording (below).
- **It tests what round 2 is about.** The melody is pairs of plucks of the same pitch on strings 1 and 2
  and thirds and sixths plucked together over long open bass notes: re-strikes of ringing notes and dyads, the pitfalls
  behind missed notes ("we don't have any missing notes at all", PLAN.md).
- **Against it:** the tab's footer forbids sharing (Rights note): its contents and the key's contents stay off every
  public page, counts only, like a sold tab. And the piece is slow and repetitive (about 2 notes a second), so it may
  score higher than the dense songs. Supergirl Suite is the backup if the orchestrator wants a denser piece.

## Source and credit

- *Footprints*, an original by **Evan Handyside** (Intellimusica, "Uncommon ideas for the practicing guitarist"),
  composed, played and tabbed by him; the post's short story is by Evan and Jennifer Handyside. Nylon-string cutaway
  guitar, D G B G B E tuning, capo 4. The post says the recording is released as a single on the streaming services.
- Video: Vimeo 1253121246, title "Footprints", uploader Evan Handyside, fetched through `player.vimeo.com` (the player
  page with the post as referer answers; its `/config` endpoint answers "PrivacyError").
- Post and tab: intellimusica.com, post "Footprints \\ Original by Evan Handyside | ambient fingerstyle guitar + TAB"
  (WordPress post 52022, published 2026-12-06, modified 2026-12-07, category "Free TABs"); the tab is a 2-page
  handwritten PDF, `Footprints_eh.pdf`, dated 12/6/26 on both pages.
- **Credit line:** "Footprints, composed and played by Evan Handyside, intellimusica.com".

## Rights note

- **Licence as stated: none.** The site footer reads "Copyright © 2026 Intellimusica". Vimeo shows no licence (all
  rights reserved by default); the player config has the video hidden from vimeo.com and embeddable anywhere
  (`privacy` "disable", `embed_permission` "public"; `vimeo_meta.json`, signed links dropped).
- **The tab's terms (new on this tab; the round-1 Handyside PDFs carry no such line):** the footer of both pages reads
  "© Intellimusica — Evan Handyside. All rights reserved. For personal use only. Please do not share, copy,
  redistribute, or reproduce this arrangement." So: the PDF stays on the box (never in git, never shown), the key built
  from it stays under `/home/user/gtv/truth/` (off git), and public records give counts only, as for a sold tab
  (PLAN.md, "held-out key contents of sold tabs (counts only)"). Showing the tab or the key's notes in the film or the
  post needs Evan Handyside's word.
- **The tab is not sold**: it is in the "Free TABs" category. Evan's other tabs are "Premium" (paid) and were not
  touched.
- **Tab access.** The site runs the Leaky Paywall plugin: the logged-out page shows the Vimeo embed and "Subscribe to
  read the full story at Intellimusica" (today this is true of all five candidates, The Brutalist included). The post
  text, the tuning sentence and the PDF link came from the public REST API, and the PDF is a public upload under
  `wp-content/uploads/2026/12/` (HTTP 200 without a login). No account was made and nothing was bought.
- **The composition is his own** (no third-party song in it). The post's story is personal (a dedication to his wife):
  any public use keeps to the music and the credit line and does not retell it.
- **Training sets:** none can hold it (posted 2026-12-06).

## Files

| file | what |
|---|---|
| `/home/user/gtv/songs/h2-footprints/video.mp4` | the download: the Vimeo HLS 2304x1296 video rendition and its one audio rendition ("Original"), joined by stream copy (no re-encode; `bin/hls_get.sh`, `bin/hls_fetch.py`). H.264 2304x1296, 30 fps, 155.133 s, 4654 frames; AAC 48 kHz stereo, 155.136 s; both streams start at 0; decodes clean. SHA-256 `ac99a646e49d...` |
| `Footprints_eh.pdf` | the tab as downloaded (995,111 bytes, 2 pages, no text layer; SHA-256 `0d3b4aa0cd0c...`); pages at 300 dpi in the work folder `tab/page-1.png`, `tab/page-2.png`, system crops `tab/p1_sys*.png`, `tab/p2_sys*.png` |
| `post.json`, `post.txt`, `page.logged-out.html`, `vimeo_meta.json` | the post from the REST API (whole), its musical part as text, the page as a logged-out visitor sees it, the player config summary |
| `h2-footprints.mp4` | what the tools and any blind run get: the cut below, full frame 2304x1296, **a black box (x 244, y 514, w 1068, h 282) over the title on the cut's first 111 frames**, x264 crf 16 (preset medium, GOP 60, yuv420p), AAC audio copied, metadata stripped |
| `h2-footprints.full.mp4` | the same cut, no box (the title shows on its first 111 frames) |
| `h2-footprints.wav`, `h2-footprints.mono.wav` | from `h2-footprints.mp4`: 44.1 kHz 16-bit, stereo and mono |
| `/home/user/gtv/truth/h2-footprints/` | **the key** (schema of `capo.truth.json`): `h2-footprints.truth.json`, `.notes.csv`, `.beats.txt`, `.chords.lab`, `.mid`, `.tab.txt`, `.tab-merged.json` (the merged reading), `.side-events.json` (repair: the written notes not played, the left hand's early sounding of 26 kept notes, three pitchless clicks; not notes of the key), and a link `h2-footprints.wav`; SHA-256 of each in the work folder `fix1/logs/installed.sha256` (the first build's: `key/logs/installed.sha256`, files in `orig/`). Off git (the tab's terms) |
| work folder `read-A.json`, `read-B.json` (+ `.md`, `read-A/`, `read-B/`) | the two independent readings of the tab |
| work folder `key/` | the key's scripts (`key/bin/run_all.sh` runs everything from the readings to the last check), intermediate alignments (`key/out/align1.json` ... `refine6.json`), checks (`key/check/`), logs and pictures (`key/frames/`) |

**The cut (step 2).** One static camera, one take; no talking, no lesson part, no caption during the playing (frame
differences: no cut anywhere before the end card, `logs/framediff.txt`; contact sheets `frames/start_sheet.jpg`,
`frames/every_sheet.jpg`, `frames/end_sheet.jpg`).
- **Title:** a dark card fading up from black over 0.3-1.5 s, the picture fading in over 2.3-3.7 s (mean luma about
  38 -> 137), and the title "Footprints / evan handyside" (white and green text, x 255-1301, y 523-788 in 2304x1296,
  `logs/title_mask_full.npy`) written in from about 0.5 s and shown on every frame to frame 149 (4.967 s); frame 150 (5.000 s) is clean (title pixels differ from a clean frame by 104.6
  on frame 149 and 5.3 on frame 150). The music starts under it: the room noise fades in over 0.2-1.5 s (-94 to -56
  dBFS) and the **first pluck is at 1.643 s** (onset strength 4.3, level -56 -> -23 dBFS; `logs/env_start.txt`).
  A crop cannot remove the title without the guitar (the title's bottom row, 788, is the top edge of the guitar's upper
  bout), so `h2-footprints.mp4` covers it with a black box on those frames, as for `september`.
- **End card:** the last pluck is at 144.64 s; it rings out to about -62 dBFS by 150 s; the fade to the card ("Guitar
  TAB and website: intellimusica.com") starts on frame 4513 (150.433 s); the audio is faded to digital silence at about
  152.6 s (`logs/env_end.txt`).
- **Played range kept:** frames 39 to 4512 of `video.mp4`, **1.3000 s to 150.4333 s** (149.133 s, 4474 frames): the
  whole performance (verse 2x, chorus 2x, end), 0.34 s of room noise before the first pluck and the ring-out of the last
  notes.
- **Time base:** `h2-footprints.wav` sample 0 = **1.300000 s** of the `video.mp4` audio: cross-correlation of 3 s
  windows at 5, 70 and 140 s of the cut gives the same lag in all three (57,330 samples at 44.1 kHz, normalised peak
  1.0000; `bin/xcorr.py`, `logs/xcorr.txt`). `h2-footprints.mp4` frame 0 = `video.mp4` frame 39 (1.3000 s): mean abs
  difference 0.01 against 2.6-3.7 for the neighbouring frames; its last frame (4473) = frame 4512: 0.44 against 0.63
  and 1.00 for frames 4511 and 4513, the scene being nearly still there (`bin/cut_check.py`, `logs/cut_check.txt`).
  So **time t in the cut = t + 1.3 s in `video.mp4`** (to within one sample); the first pluck is at about 0.343 s of the
  cut and the last at about 143.34 s. Audio 149.1427 s (6,577,191 samples at 44.1 kHz), video 149.1333 s (4474 frames,
  30 fps). The source's A/V offset is not measured (both streams start at 0): recorded as 0. The box: in
  `h2-footprints.mp4` frames 0-110 none of the 53,609 title pixels is left bright or title-green (frames 0, 55, 110
  checked; 46,893-47,326 of them are in `h2-footprints.full.mp4`); frame 111 is clean (21 bright pixels of the scene
  itself, 16 in the unboxed file; `frames/cut_box_n100.jpg`). Encode: `bin/encode.sh`, gtr-run r1770 (2 cores, 1013 s
  wall); wavs: `bin/wavs_timebase.sh`.

## Tuning and capo (step 3)

**D2 G2 B2 G3 B3 E4 (`tuning_midi` 38 43 47 55 59 64), capo on fret 4.** Confirmed four ways:
1. **Stated** in the post ("played in an alternate tuning, from low to high: D G B G B E. You'll then place a capo on the
   4th fret.") and on the tab, page 2 ("TUNING: D G B G B E   CAPO 4TH FRET", with the six letters written on the
   strings).
2. **Chroma at all 12 shifts** (`bin/tuning_check.py`, `logs/tuning_check_1.5-34.json`; librosa CQT chroma, mean over
   1.5-34 s of `video.mp4` = verse pass 1, against the pitch classes of its 68 notes read off page 1 systems 1-4 for this
   check only): cosine **0.896 as stated**; the other 11 shifts 0.369-0.777 (no capo 0.528, capo 2 0.670, capo 3 0.369,
   capo 5 0.581). The same frets in standard tuning + capo 4: 0.803; open G (D G D G B D) + capo 4: 0.753; standard
   without a capo: 0.442. Chroma alone cannot fully settle the low strings (most notes are on strings 1-2, which are
   standard), so check 3 does.
3. **Each retuned string, open where the piece plays it, sounds the stated pitch** (`bin/tuning_check.py`,
   `bin/bass_rise.py`; CQT 36 bins per octave, level 60-400 ms after the onset against 150-20 ms before; ten bass onsets
   in all, their times in the work folder's `logs/tuning_check_1.5-34.json` and `logs/bass_rise_64-132.json`):
   - **strings 5 and 4**: the stated pitch rises +12.3 to +14.4 dB at each onset, and every other candidate falls
     (standard tuning + capo 4: -3.9 to -10.8 dB; no capo: -1.1 to -6.8 dB; for string 5, three more candidates lower
     still).
   - **string 6**: the stated pitch is the loudest low pitch after each onset, rising +7.8 to +8.2 dB; standard tuning +
     capo 4 -2.7 to -4.9 dB, no capo 0.0 to -2.5 dB.
4. **A frame shows the capo on fret 4** (`frames/capo_t30.png`, 2x crop of x 1650-2304, y 700-1100 at 30.0 s of
   `video.mp4`; the same at 100 s, `capo_t100.png`): three fret wires between the nut and the capo bar, which sits
   just behind the fourth. The nut and the headstock are in frame all through.

`tuning_offset_cents` **+2**: `librosa.estimate_tuning` over the cut, +2.0 c (four 30 s windows +2 to +3 c,
`logs/tuning_offset.txt`). In the key: `tuning_midi` [38, 43, 47, 55, 59, 64], `capo` 4, `tuning_offset_cents` +2.

## For the key builder

- **The form** (post): verse 2x, chorus 2x, end; tab page 1 systems 1-4 = verse, systems 5-6 and page 2 systems 1-2 =
  chorus (repeat signs), page 2 systems 3-4 = end. In `video.mp4` time, estimates from the bass only: verse about
  1.64-66.9 s, chorus from 66.94 s, end about 130-145 s; last pluck 144.64 s. Subtract 1.3 s (the time
  base) for the cut.
- **Not settled here, worth a look against the tab** (heard rises at known onsets, `logs/tuning_check_1.5-34.json`,
  `logs/bass_rise_64-132.json`): at 15.380 s a low pitch rises +14.0 dB while the bass rings on; at 70.391 s another
  rises +13.0 dB just before a bass note (70.455 s); at 101.802 s another rises +10.6 dB. Each may be a bass note the tab
  does not write, a fret buzz or a body sound. *Settled in the key (Departures): all three are broadband hand noises 64-120 ms before a
  pluck, not notes.*
- **The sound:** a close, dry recording: after the last pluck the 2-8 kHz band falls 30 dB in 0.8 s (-43.5 dBFS at
  144.7 s, -73.5 at 145.5 s) while the strings' 300-1500 Hz band decays about 13 dB per second (`logs/tail_decay.txt`);
  no long reverb tail, no pad or second instrument seen in the spectrogram pictures (`dl/preview/spec_fp_*.png`,
  `frames/spec_56-82.png`). "Ambient" in the post's title most likely names the style, not an effect.
- The camera: one static front view, 2304x1296; the picking hand at the soundhole, the fretting hand, the capo and the
  nut on the right (the nut at x about 2130); the guitar moves a little with the player.

## Method (the key)

Agent `k-build-nylon`, 2026-12-08. Scripts in the work folder's `key/bin/`; `key/bin/run_all.sh` runs everything from the
two readings to the last self-check again (gtr-run r1819, 2 cores, 84 s; features once with `key/bin/feats_all.sh`, r1784,
2 cores, 15 s). Python: the research's `venv-torch` (librosa 0.11), used only for onset strength, CQT, STFT and pictures.
Round 1's september scripts were copied and adapted, never edited in place.

1. **The two readings** (`read-A.json`, `read-B.json`; each reader worked from the PDF's own 300 dpi scans, without the
   other's files, the audio, the video or any transcriber). Compared note by note (`key/bin/merge.py`): **172 of 172 notes
   agree**, the same 154 events in the same order on the same strings, no technique mark in either, event x positions
   within 13 px (median 1). Nothing to settle between the readers. Reader A's two digit doubts (a retraced digit on
   string 2, page 2 line 3; a heavy digit on string 1, page 2 line 4) were settled from the tab first: enlarged beside the
   clear digits of the same line (`key/frames/doubts_tab.png`) each has the shape both readers gave it. Then the sound
   agrees: the first sounds as written (its pitch's spectral peak 39.5 dB above its surroundings after the onset, the
   pitch a semitone below 9.6 dB; `key/check/departures.json`), and at the second the written pitch begins at the onset
   in a fine spectrogram (`key/frames/fs_136.8.png`). Merged reading: `h2-footprints.tab-merged.json`.
2. **Form as played = as written**: verse 2x, chorus 2x, end: **278 events, 314 notes**. Seen in the loudest bass pitch
   per 0.5 s (`key/bin/lowmap.py`: the verse's two bass blocks twice, the chorus's bass pattern twice, the end block),
   then in the alignment: sections start at 0.360, 33.164, 65.654, 97.059 and 128.493 s. No section added or left out.
3. **Rhythm reading** (the tab has none; `key/bin/events.py`): every tab event is one eighth note and the last event of a
   15-event line a quarter, so every line but the last is two 4/4 measures with its bass note on beat 1. Measured: line 1
   takes 16 eighths in 8.31 s; over the piece the aligned spacing per eighth is median 0.499 s (p5-p95 0.441-0.563).
   Used as the DP's tempo model and for the beats.
4. **Event alignment** (`key/bin/align.py`, round 1's `align4.py` with this rhythm, an eighth of 0.52 s, and pinched
   dyads): a global DP of the 278 events onto 1 kHz+ spectral-flux peaks; match score = peak strength + pitch evidence (the
   CQT rise of the note less the share of a plucked lower string whose harmonic it is, and the 23 ms STFT jump of its
   fundamental); costs for unexplained peaks, skipped events and tempo. **All 278 events matched**, none skipped; the
   lowest note's evidence is >= 3 dB at 245.
5. **Attack checks** (round 1's "early" fault: onsets 30-120 ms before the attack). What the recording does, seen in
   waveform pictures (`key/frames/wz1.png`, `wz3.png`, `wz4.png`): the main 1 kHz+ flux peak sits about 19 ms after the
   waveform attack; many plucks have a smaller **finger-contact peak 30-45 ms before** the main one; and **hand noises
   0.1-0.2 s before** many plucks (left-hand moves, broadband, no pitch: a low spectral peakness) sometimes carry the
   stronger flux peak. Three rules, each computed from the audio, never from a list typed by hand:
   - `refine3.py`: where a stronger peak follows within 15-65 ms and the note's attack (the steepest rise of its
     harmonics in an 11.6 ms STFT, `attack.py`) lies after the DP's peak, the DP sat on the contact peak: **10 events moved
     +29 to +41 ms** to the main peak.
   - `pkonset.py` + `pkfix.py`, for every note whose pitch is new on its string: the time its pitch begins = the steepest
     rise of the spectral peakness of its resolved partials (4096-point STFT; peakness = level at the partial minus the
     level halfway to the neighbouring semitones, so a broadband noise does not count). A melody note more than 60 ms
     before that time (against the median offset) moves to the flux peak there, or, with none, to that time + the
     offset: **9 notes moved +41 to +168 ms** in two passes (6 onto a flux peak, 3 with none). Bass notes are left to the
     DP: their attacks are sharp in the waveform and the 4096-point peakness of their high harmonics is not reliable
     (`key/frames/wz6.png`).
   - `lvonset.py` + `lvfix.py`, for re-plucks of a pitch still ringing (peakness cannot show their start): where the
     level of the note's partials jumps >= 10 dB more than 60 ms after the key onset, at a flux peak: **2 notes moved +105
     and +110 ms** (`key/frames/qc_e13.png`).
   - All 21 moves are later; none earlier. The two dyad notes of an event share one onset (pinched; no roll was seen).
6. **conf**: `tab+audio` when, at its onset, the note's identity step P (long-window rise of its resolved unique
   partials) is >= 4 dB, or its CQT rise less a lower string's share R >= 3 dB with a fundamental jump J >= 2 dB
   (`evidence.py`, round 1's rule), or, for a pitch new on its string, its spectral peakness after the onset is >= 10 dB
   and >= 6 dB above the peakness before (`peakness.py`). Calibration (`key/check/calib.json`): **0.955 of the onsets pass;
   the same pitches 0.2 s later 0.010, 0.25 s earlier 0.115** (the hand noises and the left hand's soft pre-sounding of the
   next pitch sit there). Round 1's rule alone: 0.939 / 0.006 / 0.108. `tab` = in the tab, not confirmed that way;
   `audio` = heard, not in the tab (none).
7. **The rest of the fields** (`key/bin/build.py`, round 1's rules): offsets let ring to the next onset on the same string
   - 10 ms, at most where the note's CQT band falls 25 dB under its peak, at most 6 s (estimates); voice by string (the
   capo rule); beats from the rhythm reading (beat k = eighth 2k, interpolated between events, exact on an event,
   extrapolated after the last); downbeats = beat 1 of each measure; chords derived per half bar and key by
   Krumhansl-Kessler (chord naming is left out of the research for now, DIRECTION.md); **no taps** (the tab marks no slap
   or thump and none was found; the hand noises are not percussive hits on the body or strings).

## Counts

- **After the repair: 278 notes** in 270 events (8 dyads): melody 234, bass 36, chord 8. **conf: tab+audio 278, tab 0,
  audio 0.** The first build had 314 notes in 278 events (36 dyads; melody 242, bass 36, chord 36; tab+audio 300, tab 14):
  the repair left out 36 written notes the recording does not play (Repairs). Whole piece scored: `scored_range`
  [0, 149.142653] s; first onset 0.360 s, last 143.360 s.
- By string: s1 144, s2 98, s4 12, s5 20, s6 4 (none on string 3). By fret: 0 86, 2 88, 3 88, 5 16. Sounding range
  31 semitones.
- **The first build's 14 `tab` notes** (13 string-2 notes under a string-1 note in a dyad, 1 soft first note of a
  same-string pair at 6.200 s) are among the 36 the repair left out as not played. No `tab` note is left.
- **144 beats, 36 downbeats** (36 measures of 4/4), tempo **60.09 bpm** (median beat 0.998 s, IQR 0.975-1.025, range
  0.929-1.170 s; the last line slows; the first build's IQR was 0.975-1.027, one beat having moved in the repair); 71
  chord segments; a key estimate (Krumhansl-Kessler, in the truth JSON), a derived judgement.
- **21 events moved** from the DP's time by the builder (all later): 10 off the finger-contact peak (+29 to +41 ms), 9 off a
  hand noise to where their pitch begins (+41 to +168 ms), 2 re-plucks off a hand noise (+105, +110 ms). 5 of the 9 were
  notes that are not played (6.200, 30.632, 55.045, 78.906 and 134.101 s); **all five are now left out** (Repairs; each is
  in `written_not_played`, none is in the key). Of the other four, two (98.650 and 106.365 s) lost the string-2 note of
  their dyad in the repair and two (7.175 and 19.499 s) are kept whole. No move starts or ends within 10 ms of 94.633 s.
  (Counted from the files by `finish/bin/counts_finish.py`, gtr-run r1921, `finish/out/counts_finish.json`.) **10 more
  moved by the repair** (+14 to +46 ms, Repairs). All are in the truth's `derivation.moved` (31 entries) and
  `key/logs/refine3.log`, `pkfix1.log`, `pkfix2.log`, `lvfix.log`.

## Departures from the tab

- **After the repair: 36 written notes are not played** and are left out of the key (Repairs; the first build kept them):
  28 string-2 notes under the melody in the six dyad runs (the string is plucked on at most two of the six dyads of a run,
  never the first, and rings on) and 8 melody notes (7 first notes of a pair one fret lower, where the previous pitch rings
  on until the second note is plucked, and 1 repeat of a ringing pitch that is not plucked again). Their slots are listed in
  `h2-footprints.side-events.json` (`written_not_played`).
- **No note played at another pitch than written, as far as these checks reach** (the first build's words: "None in the
  notes"). Every written note was compared at its onset with the pitches one
  and two semitones away on the same string (`key/bin/departures.py`): no flag except two where the "alternative" is the
  other note of the same dyad. 65 notes could not be tested that way (all their partials are shared with a ringing bass
  string; most are string-2 notes); the alignment's pitch evidence and the pictures found nothing wrong
  there either.
- **No note heard that the tab does not write.** The strong 1 kHz+ flux peaks (>= 0.4) that carry no key note number 35
  (`key/bin/extras.py`, `key/logs/extras.log`): every one sits 64-192 ms before a key onset, and the energy that rises after
  it is the next note's pitch: hand noises, or the left hand sounding the next pitch softly before the right hand plucks
  it (What remains uncertain).
- **The fetch part's three flags** (15.380, 70.391 and 101.802 s of `video.mp4` = 14.08, 69.09 and 100.50 s of the cut):
  each is such a hand noise, 120, 64 and 87 ms before a pluck; the low band rises with the broadband burst and no low
  note follows (`key/frames/z_13.5.png`, `z_68.6.png`, `pl_68.5.png`).
- **Form, tuning, capo**: as written and stated.

## Checks

| check | result | file (work folder) |
|---|---|---|
| `gtr-eval check-truth` 0.12.1 | **3313 checks, 0 mismatches** | `key/logs/checktruth.json` |
| side files against the JSON (`gtr-eval`, `--no-ledger`) | `notes.csv` and `.mid` onset and onset+offset F1 1.0; `beats.txt` beats and downbeats F 1.0; `.tab.txt` `tab --ignore-time` 314 of 314 matched, 1.0 same string and fret | `key/logs/side_*.json` |
| the build run again from the readings (`run_all.sh`, r1819) | the same notes and beats as the first build | `key/out/truth_before_rerun.json` |
| key rendered with FluidSynth (`notes2wav.py`, FluidR3_GM) against the recording, chroma cosine | nylon (program 24) **0.814** over 0.3-144.5 s, per 10 s 0.745-0.883; the same rendering one measure (3.99 s) late 0.549. Steel (25) 0.791, shifted 0.502 | `key/check/render_nylon.json`, `render_steel.json` |
| key onsets against the recording's attacks | the attack of each event (`attack.py`: steepest rise of its harmonics, 11.6 ms STFT) is a median **17.7 ms** before the key onset (IQR 14.7-20.2) over the 131 events with a clear attack (rise >= 6 dB): round 1's convention (17.0 ms in september). **None of them is more than 45 ms after its attack**; 2 soft notes sit 5-6 ms before theirs | `key/check/renderonsets.json` |
| the rendering's onsets against the key | the same 1 kHz+ flux on the rendering finds a peak within 80 ms of all 278 events, a median 29.0 ms after the key (p10-p90 23.2-29.1: the nylon sample's own latency, no outlier) | `key/check/renderonsets.json` |
| the AO-082 checker's onset detector (mel flux) on the recording | **0.921 of the 278 events have a detection within 50 ms**; detections a median 11.6 ms before the key. Of the 22 misses, 18 are plucks where it fires on the finger-contact peak 52-58 ms early and its 46 ms wait drops the main peak; 4 are soft notes moved to where their pitch begins, where it fires on the hand noise 92-134 ms before. A SuperFlux-style detector (lag 2, max filter): 0.914 within 50 ms, 0.910 within 30 ms, median -5.8 ms; its 24 misses are soft first notes of pairs and string-2 dyad notes | `key/check/render_nylon.json`, `key/check/sfcheck.json` |
| detector on the rendering against the detector on the recording | F 0.749 (P 0.889, R 0.647: the recording's 382 detections include the contact peaks and hand noises); rendering later by a median 29 ms | `key/check/render_nylon.json` |
| early or late onsets after the moves | `pkonset.py` and `lvonset.py` run again on the final key: no melody note left more than 60 ms before where its pitch begins. Kept after a look: a string-2 note at 37.901 s flagged late (harmonics of the ringing bass fall on its partials, which fools the peakness; the level rises at the key onset), a bass note at 89.269 s (the waveform attack is sharp 14 ms before the key), and the level-only flags of the moved soft notes (a broadband noise raises a level, not a peak) | `key/logs/pkonset6.log`, `lvonset6.log`, `key/frames/qc_*.png`, `wz*.png` |
| per-note energy at the partials (the conf rule) and its calibration | first build: method 6, 0.955 at the onsets, 0.010 and 0.115 at the control times. The check showed it too loose (it passed 25 notes that are not played); after the repair `conf` comes from the check's rules and looks and the repair's re-check (Repairs) | `key/check/calib.json`; `fix1/` |
| ten notes by hand, first build (the middle of each tenth of the note list: CQT tile around the onset and the video frame; after the repair see Repairs, second look) | 9 of 10 show their pitch's line starting or brightening at the onset (rise 7.2-22.1 dB); the tenth (a string-2 dyad note, `tab`) shows no new start. The fretting hand is near the capo for every note; the string under each finger cannot be resolved at this size | `key/check/tencheck.jpg`, `tencheck.json` |

No transcription model was run against this key (the lane rule: the key will score them).

## What remains uncertain

- **The 36 notes left out** (Repairs). A re-pluck that adds less than about 5 dB to a string still ringing cannot be seen,
  so a very soft re-pluck could hide in a few of the 28 string-2 slots; no tool could find one either. At the 7 melody
  slots left out, the written pitch's 1st partial stays 16-25 dB under the pluck that follows (its 2nd 7-23 dB), but its
  3rd-5th partials can come within a few dB of it (at 134.101 s the 3rd is 2 dB under), most likely the string touched by a
  finger while the left hand changes fret. A tool may report something there. Where the line falls between these traces
  and the two left-hand soundings the repair kept (94.633 s, 1st partial 0.7 dB under the next pluck; 125.945 s, 10.3 dB
  under) is a judgement.
- **Two named doubts among the left-out slots** (the audit's item 4; both stay left out, and the audit agrees):
  - **13.148 s** (first build #31, the melody repeat not plucked again). The written pitch's 4th, 5th, 9th and 11th
    partials rise 11-15 dB, 10-14 dB over the semitone neighbours, about as much as at the soft re-pluck kept at 7.697 s,
    and a short high line starts there; the audit's partial rule passes on 4 partials. Against a pluck: no SuperFlux
    peak lies within 200 ms, and the attack step is 2.6 dB (12.1 dB at 7.697 s): most likely a finger touching the
    ringing string. A tool that keys on upper-partial rises may report a note there.
  - **44.414 s** (first build #95, a string-2 note under the melody, at a strong melody pluck). One partial the written
    pitch shares with the ringing bass jumps about 40 dB at that pluck, and the audit's partial rule passes on 3
    partials. Against a pluck: the written pitch's 1st and 2nd partials do not rise (-0.1 and -1.8 dB in long windows),
    and its 3rd and 4th rise less than their semitone neighbours. A tool that keys on that shared partial may report the
    note.
  - Evidence: the audit's `audit/out/heard.json` (`slots`), `audit/logs/longrise.log`, `audit/frames/zoom_13.148.png`,
    `zoom_44.414.png`.
- **Notes the left hand sounds before the right hand plucks them: 26** (the check's 23 and the repair's 3; listed with
  both times in `h2-footprints.side-events.json`, `left_hand_presounding`). A pull-off from the fret above or a hammer-on
  from below sounds the pitch 114-281 ms before the pluck. In 5 of them the early sounding is as strong as the pluck
  (within 2 dB at the 2nd and 3rd partials); in the repair's 3 the pluck shows mostly in the 4th-6th partials. The key marks the pluck. A tool
  that reports the early sounding is charged with an extra note and a miss. (The first build's three onsets placed where
  a pitch begins with no flux peak, 30.632, 55.045 and 78.906 s, were notes that are not played: left out.)
- **Contact peaks.** Detectors that fire on the finger-contact peak are 52-58 ms early against this key on the louder
  plucks. One note (83.946 s) sits on a broad flux plateau where contact and pluck cannot be told apart (+-30 ms).
- **The onset convention**: the key marks the 1 kHz+ flux peak, about 18 ms after the attack (round 1's); models trained
  on GuitarSet mark 20-30 ms earlier than such keys (AO-082).
- **Beats, measures and tempo** are the builder's reading (the tab has no rhythm); the chords and the key are derived.
  **Offsets** are a rule, not measured: use onset metrics.
- **No video truth file** was written (not asked for this slot).
- **Checked, repaired and audited** ([`h2-footprints-audit.md`](h2-footprints-audit.md): fit for scoring; what it left
  open is in this section). The training-set check is [`h2-trainsets.md`](h2-trainsets.md).

## Repairs

Done 2026-12-08 (about 08:35-09:15 UTC) by agent `k-repair-nylon` (lane K, NOTES round 2) after the independent check
(`h2-footprints-check.md`, verdict "not passed yet"; per-note verdicts in the work folder's `check1.json`). It did not build
the key or run the check. Work folder `fix1/` (`bin/`, `logs/`, `out/`, `frames/`, `c1/`, `check/`, `PROGRESS.md`); the first
build's files are in `orig/` (truth SHA-256 `4aa575ef9dfa...`, `orig/SHA256SUMS.txt`). Repaired
`h2-footprints.truth.json`: SHA-256 `4ebbd9bb0bd3...` (`fix1/logs/installed.sha256`); every check below ran on that file.
- **No note transcriber was run.** Times and verdicts come from the raw audio only: STFT levels of single partials
  (1024-, 2048-, 4096- and 8192-point windows), their rise against the semitone neighbours, onset strength (the check's
  SuperFlux peaks, the builder's 1 kHz+ flux peaks), CQT and spectrogram pictures, and my eyes. Scripts are my own
  (`fix1/bin/hr.py`, `repluck.py`, `slots.py`, `slot8k.py`, `conv.py`, `moves.py`, `pass2.py` and picture tools), plus
  copies of the builder's `build.py` and of the check's scripts. No original was edited.
- **How the key was rebuilt.** `fix1/bin/rebuild.sh install` runs `mkrepairs.py` (every decision, by the builder's event
  and string, in `fix1/out/repairs.json`) and `build_fix.py` (the builder's `build.py`, changes marked `FIX1`) on the
  builder's unchanged final events (`key/out/refine6.json`). So offsets, voices, beats, chords and side files follow by
  the builder's own rules. Three rule changes: a note in the drop list is left out; an event left with no note carries no
  beat (its beat is interpolated from the played events around it); `conf` comes from the decisions, not from the
  builder's evidence rule. Then `check-truth`, the side-file checks and a diff against the first build
  (`fix1/logs/diff_repair.txt`).
- **Per-note file.** Every note the repair left out, moved or decided on against the check, with its evidence:
  `fix1/out/h2-footprints-repairs.csv` (52 rows; work folder only, it holds strings and frets).

| check's problem | the check asked | done |
|---|---|---|
| 1. 39 written notes not in the recording | leave them out (or keep them as `tab` and score twice) | **36 left out**: 35 of the check's 39 plus 1 it had heard; 4 of its 39 kept as heard |
| 2. one note 197 ms late (102.510 s) | move to 102.313 | **not moved**: it is plucked at the key; the pull-off before it is listed as an early sounding |
| 3. one note 46 ms early (25.554 s) | move to 25.600 | **moved to 25.600** |
| 4. 11 onsets 20-35 ms early (doubts) | move to SuperFlux + 8.7 ms, or name them | **9 events moved** (+14 to +35 ms); the 19.499 s note **not moved** (plucked at the key) |
| 5. 23 notes sounded early by the left hand | record the count | **26 listed** with both times in `h2-footprints.side-events.json` |
| 6. record counts; taps | update; none needed | done; no taps; the three strong pitchless clicks listed in the side file |

### Problem 1: 36 written notes left out

The target is the notes as played (lane rule): a written note the recording does not sound is left out and recorded as
a departure, not kept as `tab`. I re-checked all 39 of the check's notes, and the moved notes, with my own measures:
- **An upper-partial re-pluck test** (`repluck.py`). A re-pluck of a string that still rings shows best in its 4th-8th
  partials, which have decayed most. Score U = the second largest rise of the note's unshared partials over its semitone
  neighbours (sustained levels, 23 ms STFT). Calibrated on 1,398 null samples (each melody pitch at every key event that
  does not hold it): U >= 5 in 1.1 % of the nulls, against 225 of the check's 275 heard notes and 4 of its 39.
- **The written pitch's level between its slot and the next pluck of that pitch** (`slot8k.py`, 8192-point STFT,
  which separates the 1st partials a semitone apart): its rise, the semitone below's rise, and its level against the
  pluck that follows.
- **Pictures** of every one of the 12 melody slots and of the dyads in doubt (`fix1/frames/md_*.png`, `fs_*.png`,
  `ls_*.png`, `ls9_a.png`, `ls9_b.png`, `e_*.png`).

**Agreed with the check: 35 notes left out.**
- **27 string-2 notes under the melody** (22 repeat the pitch ringing on that string, 5 follow another pitch on it). U is
  3.8 or less for all 27; no picture shows a new start.
- **7 melody notes, each the first of a pair one fret lower** (6.200, 22.465, 30.632, 46.945, 55.045, 78.906, 134.101 s).
  The written pitch's 1st partial stays 16-25 dB under the pluck that follows, its 2nd 7-23 dB. The string's earlier pitch
  rings on until that pluck (`ls9_a.png`, `ls9_b.png`).
- **1 melody repeat not plucked again** (13.148 s). Nothing new starts in any partial (`ls_154.png`, lower panel).

**Kept against the check: 4 notes heard** (`conf` `tab+audio`, at their first-build times):
- **56.558 s** (first build #119). The pitch the string held before stops 0.1-0.25 s earlier. The written pitch's 3rd-5th
  partials start sharply at the SuperFlux peak 56.552 s: 4th +23 dB, 5th +28 dB, +9 and +25 dB over the semitone
  neighbours; U 16.6. The check looked at the 1st-3rd partials, where a soft hammer-on at about 56.28-56.40 s and a ringing
  bass harmonic hide the pluck (`ls_119.png`, `fs_119.png`, `e_119.png`).
- **71.581 s** (#154), a repeat of a ringing pitch. A soft re-pluck: its 6th partial starts at the SuperFlux peak
  71.576 s (+18.7 dB, +20.8 dB over the neighbours), its 3rd +7.7 dB; U 7.5. 8 of the 102 re-plucks the check heard score
  under 8 (`ls_154.png`, upper panel).
- **94.633 s** (#206) and **125.945 s** (#280), first notes of a pair one fret lower. The left hand sounds the written
  pitch at the slot, and its 1st partial starts there in the 8192-point view (`ls9_b.png`):
  - At 94.633 s the 1st partial rises 21.7 dB (the semitone below 7.3 dB) to 0.7 dB under the pluck that follows (2nd
    partial 4.5 dB, 3rd 2.6 dB under).
  - At 125.945 s it rises 17.5 dB (9.3 dB) to 10.3 dB under (2nd 10.8 dB, 3rd 2.7 dB under). Its 4th and 5th partials
    start at the SuperFlux peak 125.933 s.
  - What the check read there as the earlier pitch ringing on at full level is the bass, plucked 1.5 s before:
    harmonics of the ringing bass fall on the earlier pitch's partials. At 125.945 s the earlier pitch's own upper
    partials stop at the slot (`fs_280b.png`, `e_280.png`).
  - At the other seven melody slots no such start shows, whichever bass rings, and I agree with the check there.

**Left out against the check: 1 note** (9.178 s, first build #17). This is the string-2 note of the first dyad of the
first run; it was moved with its dyad, so I re-checked it.
- The written pitch's band holds only harmonics of the ringing bass.
- Its 2nd partial reaches 11 dB. Each of the 8 plucked string-2 notes under the melody reaches 25-39 dB there, and the
  next dyad (9.69 s) 37 dB. In the 8192-point view its 1st and 2nd partials rise 4 and 7 dB (the semitone below 6 dB),
  15 and 26 dB under that next pluck (`fix1/logs/firstdyads.txt`).
- The check's two rules pass at 9.178 s but fail at the convention time (9.205 s). The likely cause: a partial of the melody
  note plucked with it falls on one of the written pitch's partials.
- In the other five runs the check found the first dyad's string-2 note not played, and so do I: none of their 1st-3rd
  partials rises more than 7 dB (`fix1/bin/firstdyads.py`, `logs/firstdyads.txt`; pictures `ls_16.png`, `e_16.png`).

**The 36, by kind:** 22 string-2 notes repeating the ringing pitch, 6 string-2 notes after another pitch (the first dyad of
each of the six runs), 7 melody notes whose pitch change does not sound until the next pluck, 1 melody repeat. 22 were
`tab+audio` in the first build and 14 `tab`. Their slots are in the truth folder's `h2-footprints.side-events.json`
(`written_not_played`) and the truth's `derivation`.

**What followed:**
- **Offsets.** 16 offsets changed. 13 notes before a left-out one now ring to the next pluck on their string, at most
  until their band falls 25 dB (the builder's rule); 3 follow a moved note.
- **Beats.** One beat moved with a moved note (127.4601 to 127.4744 s); no beat sat on a left-out slot.
- **Chords.** Three of the 71 derived chord labels changed. Tempo 60.09 bpm and the derived key did not change.
- **Effect.** Scored against the first build, the repaired key gets precision 1.0, recall 0.885 and F1 0.939: that was
  the cap the 36 put on a perfect note finder (`fix1/logs/cap_repaired_vs_first.json`).

### Problem 2: 102.510 s (first build #227) is plucked at the key; not moved

- **Two soundings.** The pitch first sounds by a pull-off at about 102.27 s, 238 ms early (the check's numbers: 2nd and
  3rd partials +25 and +30 dB). Then the right hand plucks it. At the SuperFlux peak 102.499 s (strength 0.53) its 5th and
  6th partials jump +28.8 and +22.2 dB, +29.0 and +27.2 dB over the neighbours (U 27.2). That is as much as at the next
  pluck of the same pitch (102.98 s: +32 and +22 dB). Bright lines start at the key time in the 2048-point view
  (`fix1/frames/ls_227_42_hi.png`, `e_227_42.png`).
- **Why the check missed it.** It looked at the 2nd and 3rd partials. They were already sounding from the pull-off, so
  they only dip and come back at the pluck.
- **The key's convention fits.** My estimate (below) is 102.508 s, and the builder's 1 kHz+ peak within 5 ms is the key's
  own 102.5103 s. The key marks the pluck, as it does for the other notes the left hand sounds first (problem 5). The
  pull-off is in the side file.

### Problem 3: 25.554 s moved to 25.600 s (first build #54)

- The steepest rise of the note's own partials is at 25.567 s and the SuperFlux peak at 25.591 s (0.33). By the
  convention measured below, the estimate is 25.5957 s.
- The builder's 1 kHz+ peak at 25.6000 s lies within 5 ms, so the note moved there (+46.4 ms), the check's suggestion.

### Problem 4: 9 events moved; 19.499 s kept

**The key's onset convention, measured** (`fix1/bin/conv.py`; 240 notes the check heard on time, none moved or doubted,
each with a clear rise):
- the key = the steepest 23 ms rise of the note's unshared partials **+ 24.4 ms** (IQR 21.5-27.3);
- the key = the SuperFlux peak **+ 8.7 ms** (IQR 5.8-8.7).

A moved note goes to the mean of those two estimates. If the builder's 1 kHz+ peak list has a peak within 5 ms of it,
the note goes to the peak instead (round 1's september rule).

| first build # | repaired # | before (s) | after (s) | shift ms | steepest rise (s) | SuperFlux (strength) | on a 1 kHz+ peak |
|---|---|---|---|---|---|---|---|
| 54 | 47 | 25.5536 | 25.6000 | +46.4 | 25.5669 | 25.5913 (0.33) | yes |
| 1 | 1 | 0.9056 | 0.9344 | +28.8 | 0.9098 | 0.9259 (0.33) | no |
| 18 | 16 | 9.1777 | 9.2047 | +27.0 | 9.1784 | 9.1980 (0.86) | no |
| 86 | 77 | 41.9062 | 41.9413 | +35.1 | 41.9171 | 41.9323 (0.39) | no |
| 99 | 86 | 45.8942 | 45.9175 | +23.3 | 45.8955 | 45.9117 (0.53) | yes |
| 114 | 100 | 54.0502 | 54.0789 | +28.7 | 54.0542 | 54.0706 (0.11) | no |
| 124 | 109 | 59.0193 | 59.0425 | +23.2 | 59.0126 | 59.0338 (0.43) | yes |
| 192 | 166 | 87.8295 | 87.8527 | +23.2 | 87.8255 | 87.8469 (1.05) | yes |
| 212 | 185 | 97.5586 | 97.5917 | +33.1 | 97.5685 | 97.5819 (0.19) | no |
| 283 | 248 | 127.4601 | 127.4744 | +14.3 | 127.4439 | 127.4717 (0.33) | no |

- **The moves.** The first row is problem 3. The other nine are the check's problem-4 events. Its three dyads lost their
  string-2 notes (problem 1), so each moved as one note. My times are within 3 ms of the check's suggestions for eight of
  the nine and 6 ms before it for 127.4744 s.
- **Two of them start slowly** (0.934 and 87.853 s). The pitch builds up over 60-90 ms (finger noise, or the left hand
  sounding it). The key now sits at the top of the rise, on the pluck's flux peak, as the convention asks
  (`fix1/frames/e_m1.png`).
- **19.499 s (first build #42): not moved.** The pitch first sounds by a pull-off at about 19.27 s (2nd and 3rd partials
  +16.6 dB). It is then plucked at the SuperFlux peak 19.490 s, where its 5th and 6th partials jump +14.7 and +11.3 dB,
  +16.2 and +23.6 dB over the neighbours. My estimate, 19.4973 s, lands on the key's own 1 kHz+ peak, 19.4990 s
  (`ls_227_42_hi.png`). The check's alternative (19.325 s) is the pull-off, which is now in the side file.

### Problem 5: 26 notes sounded first by the left hand

- **The list.** The check's 23 notes, plus 19.499 and 102.510 s (problems 2 and 4) and 56.558 s (problem 1, a weak
  hammer-on). Each is listed in `h2-footprints.side-events.json` (`left_hand_presounding`) with its key time, the time
  of the early sounding, how it is made and the step at the 2nd and 3rd partials.
- **The key marks the pluck.** The early sounding comes 114-281 ms before it. A tool that reports the early sounding is
  charged with an extra note and a miss; the scorer can sort such extras by this list.

### Problem 6: counts updated; no taps

- Counts, Departures, Checks and What remains uncertain above are updated.
- **Taps.** Still none. The strongest clicks (31.489, 62.978 and 95.457 s) carry no pitch; they are listed in the side
  file (`pitchless_clicks`) as known non-note events.

### conf

- **Every kept note is `tab+audio`: 278 of 278.** 274 the check heard (one of its 275, 9.178 s, is left out). Four more I
  heard (problem 1). The moved notes were re-checked at their new times by the check's own scripts, below.
- **Counts: 278 notes** in 270 events: melody 234, bass 36, chord 8. `tab+audio` 278, `tab` 0, `audio` 0. Before the
  repair: 314 notes, 300 / 14 / 0; the check's count was 275 / 39 / 0.

### Checks after the repair

| check | first build | repaired | file (work folder) |
|---|---|---|---|
| `gtr-eval check-truth` 0.12.1 | 3313 checks, 0 mismatches | **2953 checks, 0 mismatches** | `fix1/logs/checktruth_installed.json` |
| side files against the JSON | 1.0 | `notes.csv` and `.mid` onset and onset+offset F1 1.0; beats and downbeats F 1.0; `tab.txt` 278 of 278 on the same string and fret | `fix1/logs/side_*.json` |
| the check's own scripts, copies, run again on the repaired key (`fix1/c1/`, gtr-run r1891, 2 cores, 119 s; looks carried to the new indices, `c1/bin/remap_looks.py`) | 275 heard, 39 not, 2 onsets wrong, 11 doubts | **278 of 278 heard** (132 by all three rules, 105 by round 1's two rules, 41 by a look), **no onset wrong, no doubt**, no drop | `fix1/c1/out/check_repaired.json` |
| round 1's two rules both pass (null rate 0.001) | 0.809 | **0.903** | same |
| a SuperFlux peak within 50 ms / 30 ms of the note | 0.987 / 0.984 | **1.000 / 1.000**; median 8.7 ms before the key (p10-p90 2.9-11.6) | same |
| tuning from the rising partials (506 partials of 225 notes) | +1.3 c | +1.4 c (IQR -0.6 to +3.0 c); the key's +2 c holds | `fix1/c1/logs/cents.log` |
| the builder's self-checks (its scripts, gtr-run r1893, 2 cores, 33 s): FluidSynth render (nylon) against the recording, chroma | 0.814 (one measure late 0.549) | **0.815** (0.542) | `fix1/check/render_nylon.json` |
| key onset minus the attack (131 clear attacks) | median 17.7 ms; 2 events before their attack | median **18.2 ms**; **none before its attack**, none more than 45 ms after | `fix1/check/renderonsets.json` |
| the AO-082 checker's detector (mel flux) / a SuperFlux-style detector, events with a detection within 50 ms | 0.921 / 0.914 | **0.930 / 0.926**; all 19 mel misses fire on the finger-contact peak 52-58 ms early, none on a hand noise (4 before) | `fix1/check/sfcheck.json` |
| my upper-partial re-pluck test, nulls | U >= 5: 0.011 | 0.014 (the nulls are drawn at the repaired key's events) | `fix1/logs/repluck_repaired.log` |

### Second look with fresh eyes

- **What I looked at.** 30 random notes of the repaired key (seed 20261208, drawn before the last three decisions and
  found again by string and time), the 10 moved ones, and the 6 decided against the check (`fix1/bin/pass2.py`). Each one is a CQT panel, 36 bins per octave, hop 2.9 ms, +-0.35 s, with its harmonics
  marked (`fix1/frames/p2_01.png` to `p2_06.png`). My verdict per panel is in `fix1/out/pass2.json`.
- **All 46 agree with their `conf` and sit on their pluck** (or on the left-hand sounding at the slot, for 94.633 and
  125.945 s) by the key's convention.
  - **Several show the left hand sounding the pitch before the pluck.** All are in the side list but one, just under the
    check's 12 dB cut (34.57 s, before the 34.778 s note, mostly a broadband hand noise).
  - **The two slow starts** (0.934 and 87.853 s) are drawn again with single partials (`e_m1.png`). The key is at the
    top of the rise, on the flux peak.

### Left for the audit

- **Where the line falls among the left-out slots.** Between the two left-hand soundings kept (0.7 and 10.3 dB under the
  next pluck) and the seven melody slots left out (16-25 dB under at the 1st partial; 3rd-5th partials sometimes close),
  the line is a judgement. 125.945 s is the nearest case.
- **The re-pluck test.** Soft re-plucks show only in the upper partials, and the semitone neighbours share every
  broadband transient. 71.581 s (U 7.5) is the weakest note kept on it.
- **Some bass harmonics coincide with melody partials.** Harmonics of a ringing bass string fall on partials of a pitch
  used in the melody and under it, so in parts of the piece a ringing bass can pass for a note ringing on. Both the
  check and the first build read some notes that way.

## Final key (after the audit)

Done 2026-12-08 by agent `k-finish-nylon` (lane K, NOTES round 2) from the audit
([`h2-footprints-audit.md`](h2-footprints-audit.md): the key fit for scoring; items 6 and 8 failed on this record's
wording only). It did not build, check, repair or audit the key. Work folder `finish/` (`bin/counts_finish.py`, `out/`,
`logs/`, `before/`), with `FINISH.md` beside it. No note transcriber was run, and no audio was read.

- **The key did not change.** `/home/user/gtv/truth/h2-footprints/h2-footprints.truth.json`, SHA-256
  `4ebbd9bb0bd39d130a1f8fb06397e6f77d40c07368402feb4174cbaaeed491b3`, **278 notes** in 270 events (melody 234, bass 36,
  chord 8). **conf: `tab+audio` 278, `tab` 0, `audio` 0**, equal to `derivation.conf_counts`. All eight files of the truth
  folder still match `fix1/logs/installed.sha256`, so no side file needed to be made again. `gtr-eval check-truth` 0.12.1
  run again on it: **2953 checks, 0 mismatches** (gtr-run r1924, `finish/out/check_truth_final.json`).
- **What changed: the records only.**
  - **Counts, the builder's moves** (audit item 6, wrong sentence): all five unplayed notes the builder moved are left
    out, and no move touches 94.633 s. Counted from the files (r1921, `finish/out/counts_finish.json`).
  - **Counts, beats** (item 6, stale number): the IQR is the repaired key's 0.975-1.025.
  - **Status and What remains uncertain** (item 6, stale lines): they point to the audit and to the training-set check.
  - **Tab content** (item 8): tuning check 3, For the key builder, Counts, Departures, Checks and Repairs now give counts,
    times and indices only. Taken out: open strings at stated times and in named systems, pitch names of key notes and of
    the candidates around them, numbered harmonic relations (between the bass and string-2 pitches, and between the two
    notes of a dyad), the sounding range's two pitch names (now a span), and the derived key's name. The same was done to
    one passage of `h2-footprints-check.md` (an unfretted string at three stated times) and four places in
    `h2-footprints-audit.md` that restated such content. The full wording is kept off git in `finish/detail.md`, with
    copies of the three records as audited (`finish/before/`, SHA-256 in `SHA256SUMS.txt`) and their diffs
    (`finish/out/*.diff`).
  - **Named doubts** (the audit's item 4): the left-out slots at 13.148 and 44.414 s are now named in What remains
    uncertain, with why a tool may report a note there. They stay left out of the key.
- **Why.** The tab's terms forbid sharing it, so this record keeps to the rule of a sold tab (counts, times, bar numbers
  and note indices). The audit found the key sound and its numbers reproduced, except one wrong sentence, one stale number
  and two stale lines. None of its findings asked for a note to change.
