# Held-out song `h2-hurt`: *Hurt* (Nine Inch Nails, after Johnny Cash), AcousticTrench, standard tuning, no capo

Round 2 of the NOTES research, lane K (new held-out songs), slot `other`, agent `k-fetch-other`, 2026-12-08. This first
part of the record covers **choose, fetch and prepare**: why this song, the files, the cut, the time base, the tuning
and capo checks, the rights note and the credit line, and notes on the tab for the key builder. The key itself
(readings, timing, `conf`, check, audit) is added below by the agents that build it. Work folder (not in git):
`/home/user/gtv/work/heldout-other/` (`PROGRESS.md`, `bin/`, `logs/`, `frames/`, `checks/`, `tab/`, `dl/`). Every
number below comes from a file named next to it. **No note transcriber was run on this recording, in any step**: the
checks use only the raw audio (RMS, librosa onset strength, CQT and chroma, CQT level at a note's pitch at a known
time) and the picture.

**Status:** fetched and prepared; **key built** 2026-12-08 by agent `k-build-other` (section **The key** at the end:
two readings compared, every note timed to the recording, `conf`, self-checks). `gtr-eval check-truth`: 3413 checks, 0
mismatches. **Checked** by `k-check-other` (`h2-hurt-check.md`) and **repaired** 2026-12-08 by `k-repair-other`
(section **Repairs** at the end): 337 notes, `check-truth` 3493 checks, 0 mismatches, SHA-256 `85e3d9b1adae...`. **Audited**
by `k-audit-other` ([h2-hurt-audit.md](h2-hurt-audit.md)) and **finished** 2026-12-08 by `k-finish-other` from the audit
(section **Final key (after the audit)** at the end): two notes deleted and one `conf` changed, **335 notes**,
`check-truth` 3473 checks, 0 mismatches, SHA-256 `7622ebed1025...`. Training-set check:
[h2-trainsets.md](h2-trainsets.md).

**Public-record rule for this key** (applied 2026-12-08 by `k-finish-other` to this record, `h2-hurt-check.md` and
`h2-hurt-audit.md`): the tab is free but the song is copyrighted, so these records name at most 10 single notes each and
never a run of the key. Notes are given by index, time, bar, voice or string instead of pitch, fret or frequency.
The wording before that pass is kept off git in the work folder (`audit-fix/before/`).

## Why this song

The slot asks for a solo fingerstyle recording by a player who is not Gareth Evans or Evan Handyside, with a tab that
can be had legally without an account, ideally under an open licence, a new player being best (Pete Lumb of Culture
Vannin only as a last resort).

- **Chosen: *Hurt*, played and arranged by AcousticTrench** ("Trench"), his video "Johnny Cash - Hurt Cover (NIN)
  Fingerstyle" (YouTube id `8LU-kq19V3Y`, 2017-02-27), from the Internet Archive's mirror of his channel. **A new
  player** (none of the six development songs and none of the other round-2 songs is his), **his own tab, free on his
  site with no account** (a Guitar Pro PDF with notation, TAB and rhythm), **made three days after the video**
  (the PDF's creation date is 2017-03-02), so it should be a transcription of this very performance.
- **What it adds to the held-out set:** a third player and a nylon-string classical guitar (the Guitar Pro track is
  "N-Gt", and the picture shows a slotted classical headstock), standard tuning with no capo (the other two new songs
  both use a capo on fret 4), a slow piece (crotchet = 92, slowing to 74 and 50 at the end) with rolled chords
  ("let ring throughout"), slides and a few ghost and tied notes, filmed in close-ups of the fretting hand at the nut
  and wide shots of both hands.
- **Not an open licence.** No openly licensed candidate was workable: Wikimedia Commons answered HTTP 429 again (the
  two Culture Vannin lessons on Commons are both Pete Lumb, and the Three Little Boats one is round 1's `boats`); the
  fallback, Pete Lumb's *The Sea Invocation*, was fetched in the background (its Commons record came, the video got
  429 with `retry-after: 600`) and was stopped once this song was settled. The rights here are those of Gareth Evans'
  songs: a third-party archive.org mirror of a YouTube channel, a free tab by the player (see Rights note).

Looked at and not taken (archive.org mirrors of fingerstyle channels whose video titles name a tab;
`dl/*.meta.json`, descriptions and thumbnails under `dl/`):

| player | what the "TAB" is | verdict |
|---|---|---|
| Kenta Yago (`Kenta-Yago-Youtube-Archive-2024-11-14`, 31 "TAB" videos, originals in DADGAD, CGCGCD, CGDGAD + capo 4) | tabs sold (dlmarket, his shop, Gumroad); nothing on screen | no free tab |
| Tam Lu Music (anime covers "【Tabs】", 1080p) | tabs posted on Facebook | needs a sign-in |
| Eduardo Arantes ("(TABS)" videos, 1080p) | Google Drive links in the descriptions | all six links answer 404 |
| Eddie van der Meer ("+ Tab" videos) | a link to his site's tab page (not followed); the mirror holds only 144p copies of those videos | no |
| Bob Cox (R Cox Music, public-domain mark) | lesson videos explaining arrangements | not a performance |
| AcousticTrench, *Counting Stars* (`1pKdwyW7exk`, 167 s, free GP tab, capo 4) | one static shot of the picking hand at the soundhole for the whole video: the fretting hand and the capo are never seen | second choice |
| AcousticTrench, *Heathens* (2160p, 150 s, free GP tab) | not opened further once *Hurt* checked out | not needed |
| AcousticTrench, *Tale As Old As Time*, *Mad World*, *See You Again*, *Careless Whisper*, *The Last Of Us* | his site: "Guitar Tabs/Sheet Music have unfortunately been removed due to copyright complaints" | no tab |

## Source and credit

- *Hurt* (Trent Reznor, Nine Inch Nails, 1994; after Johnny Cash's 2002 recording), solo fingerstyle arrangement, tab
  and performance by **AcousticTrench** (YouTube channel AcousticTrench; acoustictrench.com). Nylon-string classical
  guitar, played with the fingers; standard tuning, no capo. His dog Maple lies next to him in the video.
- Video: his YouTube upload "Johnny Cash - Hurt Cover (NIN) Fingerstyle" (id `8LU-kq19V3Y`, uploaded 2017-02-27: "Yesterday
  was Johnny Cash's birthday so I wanted to pay tribute to one of the greatest covers, Johnny Cash's version of Nine
  Inch Nails Hurt."), via the Internet Archive item `AcousticTrench-Youtube-Archive` ("Archive of the Youtube Channel
  Acoustic Trench", added 2023-06-29, collection `opensource_movies`, a third-party upload):
  https://archive.org/details/AcousticTrench-Youtube-Archive , file
  `Johnny Cash - Hurt Cover (NIN) Fingerstyle [8LU-kq19V3Y].mp4` (with its `.description` and `.info.json`, the
  yt-dlp records of the YouTube page).
- Tab: "Johnny Cash - Hurt [NIN] (Arranged by AcousticTrench)", the PDF linked from https://www.acoustictrench.com/hurt.html
  ("Please consider a donation to support my work and help keep this site going! Any amount is appreciated."), the page
  linked from his "Guitar Tabs" page. One page made with Guitar Pro (2017-03-02; no text layer, the glyphs are paths):
  "Hurt, Arranged by AcousticTrenh [sic], NIN/Johnny Cash", "Standard tuning", crotchet = 92, track "N-Gt", 31 bars of
  4/4, notation and TAB with rhythm, "let ring throughout", rolled-chord marks, a rall. to crotchet = 74 and then 50 in
  bars 29-31. The page also shows the same sheet as a PNG (checked side by side). No login, no purchase.
- **Credit line:** "Hurt (Nine Inch Nails / Johnny Cash), fingerstyle arrangement, tab and performance by AcousticTrench
  (acoustictrench.com). Video from his YouTube channel, via the Internet Archive."

## Rights note

- **Video: no licence stated.** The archive.org item states none; the YouTube original carries the standard YouTube
  licence (`license` empty in the `.info.json`). The item is a third-party mirror, not uploaded by the player, the same
  situation as the Gareth Evans songs (`../../video/candidates-archives.md`).
- **Composition:** "Hurt" by Trent Reznor, a copyrighted song. **Arrangement:** AcousticTrench's own.
- **Tab's terms:** a free download on his site, no account; no licence stated on the PDF or the page; a donation
  button; not sold anywhere that was found. He has taken down several other tabs after copyright complaints, so this
  one may also disappear; the PDF as downloaded is kept with the files. Fine for research and for scoring. The film
  and the post never show his tab page (PLAN rule). The tab is not sold, so the "counts only" rule for sold tabs does
  not strictly apply, but the arrangement is of a copyrighted song: showing the tab sheet or long runs of the key is
  better settled with a word with him first.
- **Training-set check (for the key builder to confirm):** GuitarSet, GOAT, GAPS and the Leduc set are recordings made
  for those datasets or classical repertoire; a 2017 YouTube cover is unlikely to be in any of them. The lane's check
  is recorded in [h2-trainsets.md](h2-trainsets.md).

## Files

All under `/home/user/gtv/songs/h2-hurt/` (not in git). SHA-256 prefixes from `sha256sum`.

| file | what |
|---|---|
| `video.mp4` | the download as served by archive.org: 20,390,478 bytes (MD5 `45a03bb2070b...` = the item's file list; SHA-256 `8522f8b792f9...`). H.264 High 1920x1080, 30 fps, 2788 frames, 92.933 s, about 1.5 Mb/s (YouTube format 137); AAC LC 44.1 kHz stereo 128 kb/s, 92.996 s; plus an embedded cover-art PNG stream (1280x720), not used |
| `video.description`, `video.info.json`, `archive_item_meta.json` | the YouTube description and yt-dlp record as mirrored, and the archive item's metadata with this video's file entries |
| `audio.wav` | the whole audio of `video.mp4`, 44.1 kHz 16-bit stereo, 4,101,120 samples = 92.996 s (`8bc824367d97...`): the reference for the time base |
| `tab_source/acoustictrench_-_hurt_-_johnny_cash__nin_.pdf` | **the tab source** as downloaded (385,583 bytes, `3c8c3b669354...`); with `hurt-johnny-cash-nin_orig.png` (the same sheet as the page shows it, `a6baf037eba8...`), `acoustictrench_hurt.html` (the tab page) and `acoustictrench_tabs.html` (his list of tabs). 200 dpi page and system crops in the work folder's `tab/` |
| `h2-hurt.mp4` | what the tools and any blind run get: the cut below, full frame 1920x1080 (nothing to hide: no title, caption, logo, tab or end card in any shot), x264 crf 16 (preset medium, GOP 60 = 2 s, yuv420p), AAC copied, metadata and the cover-art stream stripped. 2788 frames, 92.933 s video; audio 92.949 s; 57,785,216 bytes (`db7e343ff32f...`). gtr-run r1776 |
| `h2-hurt.full.mp4` | the same file (a copy): with nothing to crop, the uncropped cut is identical. Same bytes (`db7e343ff32f...`) |
| `h2-hurt.wav`, `h2-hurt.mono.wav` | from `h2-hurt.mp4`: 44.1 kHz 16-bit, stereo and mono. 4,099,072 samples = 92.949 s (`54b2e4696b8c...`, `937f1cf1a881...`) |

Scripts (`/home/user/gtv/work/heldout-other/bin/`): `encode.sh` (the cut, run as gtr-run r1776), `overview.py` (RMS
and onsets of the raw audio), `xcorr_offset.py`, `frame_match.py`, `tuning_check.py` and `pitch_at.py` (copied unchanged from round 1's
`heldout-newplayer/bin/`), `commons_fetch_sea.sh` (the stopped fallback fetch).

## The cut

The video is one performance from start to end, in five shots (scene cuts at 15.53, 42.87, 53.07 and 75.30 s,
`logs/scenes.txt`; contact sheets `frames/sheet_all.jpg` every 3 s, `sheet_start.jpg`, `sheet_end.jpg`):

- 0-15.53 s: wide shot: the dog on the left, the player's body at the top, the neck and the slotted headstock
  towards the lower right, both hands in view; 15.53-42.87 s: close-up of the fretting hand from the nut to about
  fret 5, the picking hand at the soundhole in the upper left; 42.87-53.07 s: the wide shot; 53.07-75.30 s: the
  close-up; 75.30-92.93 s: the wide shot, the dog lifting its head and putting a paw on his arm (from about 81 s).
  After the last attacks (about 82.5 s) he takes the picking hand off the strings and strokes the dog while the last
  chord rings (frames at 84-90 s, `frames/sheet_end.jpg`).
- Picture: fades in from black over the first 0.4 s; fades to black over the last seconds (darkening from about
  90 s, black at the end).
- Sound (`logs/overview_audio.txt`): digital silence for 0-0.30 s, then an editor's fade-in of room noise (-106 dB at
  0.3 s to -62 dB at 2.0-2.5 s); **first note 2.89-2.95 s** (the first bass note, onset strength 4.5); playing to the last
  attacks at about 82.3-82.5 s; then the last chord rings and the whole mix fades out (-28 dB at 83.5 s, -46 dB at
  88 s, -100 dB at 92.0 s) to digital silence from 92.30 s. Two small onsets in the ring-out, 86.85 s (0.42) and
  87.20 s (0.54), come while he strokes the dog: probably not notes; the key builder decides by ear and spectrogram.
- No talking anywhere. No title, caption, logo, tab strip or end card in any shot.
- **Played range = the whole video:** `ffmpeg -i video.mp4 -t 92.9333` (2788 frames). Nothing is cut away, so no box
  and no crop.

**Time base:** **`h2-hurt.wav` sample 0 = `audio.wav` sample 0 = `video.mp4` time 0.000 s.** The cut
  starts at the first frame and the first audio sample of the download and copies the AAC audio, so the two decodes
  are the same samples: `h2-hurt.wav` is **bit-identical** to the first 4,099,072 samples of `audio.wav` (the 2,048
  samples after it are digital zeros), checked over the whole file, and the sample-exact cross-correlation of 5 s
  pieces at 1, 20, 45 and 70 s gives offset 0 with correlation 1.000000 (`logs/timebase.log`; a fifth piece at 85 s,
  inside the sustained last chord, locks onto a period of the ring, -0.18 s, correlation 0.990, and is not used).
  So `t_h2-hurt = t_audio.wav = t_video.mp4`. **Video:** `h2-hurt.mp4` frame n = `video.mp4` frame n at n/30 s,
  checked at frames 60, 1000, 2000 and 2700 (mean grey-level difference 0.13-0.19 against 0.53-4.67 for the
  neighbours, `logs/frame_match.log`). Picture and sound start together in the source (both streams start at pts 0);
  no audio-video offset was measured beyond that.

## Tuning and capo

**Standard tuning, no capo**: `tuning_midi` 40 45 50 55 59 64, `capo` 0. Tuning offset about **-5 cents**
(`librosa.estimate_tuning`, bars 1-8: -5 c; their halves -7 c; `logs/tuning_check_audio.txt`). Confirmed four ways:

1. **Stated by the tab:** "Standard tuning" printed under the title, no capo mark; the notation over the TAB agrees
   (the written pitches over the TAB's frets are those of standard tuning with no capo).
2. **Chroma at all 12 shifts** (`bin/tuning_check.py`, the archive scout's method: mean CQT chroma of the window against
   the pitch classes of 68 notes of bars 1-8, read off the tab by eye for this check only,
   `checks/tab_notes_for_check.txt`):
   - bars 1-8 (2.8-23.6 s): **shift 0 0.837**; capo 1 (+1) 0.324, capo 2 (+2) 0.609, one semitone flat (-1) 0.306;
     the only close score is +5, 0.843, the fourth-related profile the scouts met before (A minor against the
     E-minor-like set of the same notes);
   - first half (2.8-13.2 s): 0 0.819, +1 0.321, +2 0.615, +5 0.860; second half (13.2-23.6 s): **0 0.850**, +1 0.328,
     +2 0.602, +5 0.823.
   - +5 (a capo on fret 5) is ruled out by the bass: the bass-register profile of bars 1-8 is strongest (**0 dB**) at
     the pitch standard tuning gives the tab's most frequent bass note, and -18, -24 and -12 dB one, two and five
     semitones above it, where a capo on fret 1, 2 or 5 would put that note.
3. **Per-note pitch at known times** (`bin/pitch_at.py`, `logs/pitch_at.txt`; CQT level 80-300 ms after the attack at
   the expected pitch and one and two semitones either side): the bass note of bar 1 (2.949 s) **+22.4 dB** over its
   neighbours, bar 3's (8.226 s) +23.1 dB, bar 2's (5.560 s) +22.0 dB and bar 4's (10.913 s) +26.9 dB, an inner note of
   bar 1 (3.280 s) +12.0 dB, the melody note of bar 3 beat 4 (10.199 s) +11.7 dB. Two picks by eye landed off their
   notes and are not counted (10.199 s first tried as bar 4's bass, which is that melody note; 13.160 s as bar 5's
   bass, +1.1 dB only).
4. **A frame shows no capo:** in the close-up (24.0 s) the nut, the first four fret wires and the strings between them
   are clear, with nothing across the neck (`frames/nut_full_24.0.png`, zoom `frames/nut_zoom_24.0.png`); the wide
   shot at 45.0 s shows the nut and the slotted headstock, no capo (`frames/nut_zoom_45.0.png`).

## Notes for the key builder

- 31 bars of 4/4, crotchet = 92, rall. from bar 29 to crotchet = 74 (bar 30) and 50 (bar 31); no repeat signs, no
  pickup. At 92 one bar is 2.61 s: bar 1 from 2.95 s, bar 2 from about 5.56 s, bar 3 from 8.23 s, bar 4 from about
  10.9 s (from the onsets in `logs/onsets_0-26.txt` and the pitch checks); 31 bars at the written tempi fill about
  83 s, which matches the first note at 2.9 s and the last attacks at about 82.5 s, so the tab looks like one pass of
  the whole performance. Not counted bar by bar here.
- Marks to settle: rolled chords (wavy arpeggio lines on most chords), slides in on string 2 (bars 6, 8, 12) and a
  slide out (bar 14), a slur on string 2 (bar 8), ties, a vibrato mark (bar 14), and **notes in parentheses**: tied
  notes in bars 2 and 10, and from bar 17 on, bracketed inner voices on strings 2-3 between the bass notes,
  drawn as parenthesised noteheads in the notation too (ghost or held notes: whether each is re-struck is a question for
  the recording). Bar 15 is a bass line alone, on string 6.
- The tab marks no slaps, thumps or taps. The dog is next to the guitar all through; unpitched noises (the dog moving,
  the hand on the dog in the ring-out) are possible and are not notes.
- No cursor and no on-screen tab: bar times come from the audio (onset strength, CQT) and the picture.

## The key

Built 2026-12-08 by agent `k-build-other` (lane K, round 2). Work folder (not in git):
`/home/user/gtv/work/heldout-other/key/` (`bin/`, `feat/`, `out/`, `logs/`, `frames/`, `check/`); the steps are logged in
the parent folder's `PROGRESS.md`. `bin/run_all.sh` runs everything again, from the two readings to the last check, in
about 2 minutes. Scripts copied from round 1 (the boats and september keys) say so in their first line.

**No note transcriber** (the Riley guitar models, Transkun, Basic Pitch, YourMT3, Noise2Fret, the haze, the kit's notes
tools) was run on this recording to build, time or check the key, and nothing under `/home/user/notes/runs/` was read.
The evidence is the raw audio only: a 2.9 ms envelope of the band above 1.5 kHz (attack candidates), spectral flux,
CQT and STFT levels at each note's own partials, chroma, FluidSynth renderings of the key itself, and my eyes on
partial-level pictures.

### Files

| file | what |
|---|---|
| `/home/user/gtv/truth/h2-hurt/h2-hurt.truth.json` | the key, in the schema of `capo.truth.json`. SHA-256 `39b08b7adcd8...` (`logs/installed.sha256`): the first build. The file at this path is now the final key (**Final key (after the audit)**) |
| `h2-hurt.notes.csv`, `.beats.txt`, `.chords.lab`, `.mid`, `.tab.txt` | the same key as side files (scored against the JSON in Checks) |
| `h2-hurt.tab-merged.json` | the merged reading: reader A's file, reader B's per-note flags and a `merge` block |
| `h2-hurt.wav` | a link to `/home/user/gtv/songs/h2-hurt/h2-hurt.wav` |
| work folder `out/overrides.csv` | the 23 onsets set by eye, each with its reason and the picture it was read from |
| work folder `out/added.csv` | the 3 notes heard but not in the tab, with the reason for each |
| work folder `out/conf.json`, `out/final.json` | per-note evidence for `conf`, and every note with how its onset was found |

### Source and credit

As in **Source and credit** above. The truth file's `source` carries the credit line and the rights note's facts.

### Tuning and capo

Standard tuning, no capo, `tuning_offset_cents` -5, as the fetch found four ways (**Tuning and
capo** above). Pitch = open string + fret. The key confirms it note by note: 285 of the 326 written notes are heard at
their pitch at their onset (`conf`, below), and the departure scans found no written note sounding at another pitch.
The highest-fretted note (bar 14) steps up 25 dB at its own partials.

### Method

1. **The two readings, compared** (`bin/compare_readers.py`, `logs/compare.log`). Reader A and reader B (each from the PDF
   alone, without the other's files) agree on **329 of 329 notes** (bar, position, string, fret), on all 196 events and
   their durations, on the same 53 ghost flags, and on every mark once named alike: 45 rolls (A `roll`, B `arpeggio`),
   6 pull-offs with the same origin and target notes, 4 slides in from below, 1 slide out downwards and 1 vibrato
   (bar 14: B puts it on the note, A on the event). **Nothing to settle.** The readers' shared doubts, settled
   from the tab: the brackets are Guitar Pro ghost notes, not ties (the bar crop `read-A/img/bar02.png` shows the
   bracketed noteheads in the notation staff too and no tie arc anywhere); the slides on string 2 land on the same note
   either way; the roll direction and the clipped tempo mark are not printed and are left to the recording. Merged
   reading: `out/h2-hurt.tab-merged.json` (`bin/merge.py`).
2. **Form as played:** the 31 bars once, as written. 196 events, 329 written notes (`bin/events.py`). The event DP
   placed all 196 events in order, the first note at 2.94 s and the last onset at 82.56 s; nothing was added or left
   out.
3. **The onset convention: the physical attack**, as the round-1 boats key: the half-rise of the attack on the 2.9 ms
   envelope of the band above 1.5 kHz (`bin/attack_env.py`, `bin/attacks.py`). Measured on this recording
   (`logs/calib_offsets.log`): the DP's 1 kHz+ flux peak sits a median **27.5 ms after** a clear attack (IQR 16-30,
   66 events); the steepest rise of a note's own partials (93 ms window, `bin/pon.py`) 10.2 ms after (13 clear single
   notes); the largest 46 ms step of its own partials 4.3 ms before (IQR -10 to +10, 17 notes).
4. **Event DP** (`bin/align.py`, after round 1's): the 196 events onto 1 kHz+ flux peaks, scored by peak strength and
   the pitch evidence of each event's notes, with the written rhythm as the tempo model (crotchet = 92, the printed
   rall. to 74 over bar 29 and to 50 over bar 30); a rolled event absorbs the flux peaks of its next 300 ms; a second
   run uses the first run's local tempo. 196 of 196 matched. Bar starts: 2.97, 5.54, 8.21, 10.74 ... 79.49, 82.32 s
   (`logs/align2.log`); the bars last 2.3-2.9 s (rubato), slowing at the end as written.
5. **Every note on its own attack** (`bin/refine.py`):
   - Single notes and the lowest note of a chord: the steepest rise of the note's own partials (those clear of every
     pitch attacking nearby), snapped to an attack candidate within 20 ms; with no pitch evidence, the attack nearest
     the flux peak - 26 ms. Two later passes check each against the largest 46 ms step of its own partials: 12 moved
     28-124 ms, where the DP's flux peak was a touch, a damping or a left-hand sound before the pluck; and 4 single
     notes moved to the strongest attack 12-50 ms before their onset (bar 8 pos 1.5: the HF attack at 22.306 s, its
     8192-point trace rising from 22.30 s, `frames/p_22.png`).
   - **Rolled chords note by note.** A DP over a 2 ms grid places each note above the lowest on its own 46 ms partial
     step (partials 150 Hz - 2.5 kHz clear of the harmonics of the notes attacking within 60 ms), a note before the one
     below it costing 6 dB. **The rolls go upward**, lowest string first: of 101 pairs of neighbouring strings, 89 are
     later, 6 earlier and 6 together (the refine stage's count; in the final event list, `out/final.json`, it is
     87 / 8 / 5 of 100, as the audit found). A roll lasts a median **92 ms** (IQR 60-136 ms), up to 265 ms in the last chord
     (and 338 ms where a ghost note sounds late, Departures).
   - Pull-off targets (6): the steepest rise of target-minus-origin salience (round 1's rule).
   - **By eye.** Every one of the 45 rolled chords was looked at in partial-level pictures (93 ms window, each note's
     own partials with its key onset, `frames/rp_*.png`), and every note flagged by the own-step check
     (`bin/check_steps.py`, `frames/f_*.png`). **23 onsets were set by eye** (`out/overrides.csv`, each with its reason):
     8 re-plucks of a ringing string where the DP sat on the finger's contact and the note's partials dip and rise
     20-90 ms later (string 3 in bars 3, 5, 6, 10, 11 and 13, two notes of bar 16 pos 3); 4 notes whose own rise
     lies well before or after the DP's peak (the bass of bar 2, two notes of bar 26 pos 2, and a bar 30 melody note
     whose earlier rise is a harmonic of the bass an octave below); 2 octave notes with no partial of their own (over the
     bass in bar 16 pos 3 and in bar 21 pos 2), placed in the upward roll; the slow last roll (82.290, 82.410 and
     82.555 s); the bar 15 ghost bass note (below); a bass note with no pitch rise, on its only attack (bar 20 pos 3);
     and 4 notes pinned where the roll DP swung between two answers (bar 5 pos 0, bar 13 pos 1).
   - How each onset was found (`logs/refine.log`, `out/final.json`): roll or chord DP 122, own partials snapped to an
     attack 68, an attack near the flux peak 52, own partials alone 26, own 46 ms step 10, by eye 23, flux peak -
     26 ms 16, strongest attack before the pitch step 4, pull-off salience 5, added 3.
6. **`conf`** (`bin/conf.py`, `out/conf.json`): `tab+audio` when at its onset (a) round 1's rule passes (the note's CQT
   rise >= 3 dB less a lower note's share, and its fundamental jumps >= 2 dB in a 23 or 46 ms STFT), or (b) the dB mean
   of its own clear partials steps >= 6 dB in a 46 ms window, or (c) a pull-off target's salience jumps >= 10 dB (round
   1), or (d) for notes of MIDI 48 and below, an unshared partial 3-6 rises >= 10 dB (the boats rule: this recording has
   little energy below about 100 Hz). Calibration: **0.874 of the written notes pass at their onsets, 0.066 at the same
   pitch 0.2 s away**; rule (d) alone 0.62 against 0.10 on the 79 low notes. `tab` = written, not confirmed that way;
   `audio` = heard, not written.
7. **The other fields** (`bin/finalize.py`, `bin/build_hurt.py`): unison pairs and added notes (Departures); offsets
   let ring ("let ring throughout" is printed) to the next onset on the same string - 10 ms, at most where the note's
   CQT band falls 25 dB, at most 6 s (**estimates**); voices by round 1's rule (highest of strings 1-3 melody, lowest
   of 4-6 bass, the rest chord; added notes chord); **beats from the written rhythm**: quarter beats of the 31 bars of
   4/4, each interpolated by eighth position between the events' first plucked onsets (exact where an event stands on
   the beat, a rolled chord's beat on its first note), downbeats = beat 1; chords derived from the notes per half bar
   (no chord names on the page; chord work is left out, DIRECTION.md); key by Krumhansl-Kessler; taps none (the page
   marks no slap, thump or percussive note, and no stroke was heard).

### Counts

- **329 notes**: 326 of the 329 written (3 unison partners folded in) and 3 added. **`conf`: `tab+audio` 285, `tab` 41,
  `audio` 3.** By voice: bass 131, melody 122, chord 76.
- **Ghost notes:** all 53 kept and marked `"ghost": true`; 44 are heard at their onset, 9 are not (the soft inner
  pairs of bars 17, 19, 23, 27 and 29).
- **The 41 `tab` notes:** 17 are bass notes struck again while their string still rings (strings 5 and 6,
  mostly in bars 16-28), 9 are the ghost notes above, and 15 are chord or melody notes whose partials are all shared
  with a lower note sounding at the same time (an octave over the bass in 6 chords, one note over two lower notes) or
  notes struck again while their string still rings (string 4 four times, string 2 twice).
- 6 pull-off targets (`"legato": "p"`), 3 unison notes (`"unison"`), a bar 14 note with `"vibrato"` and
  `"slide_out": "down"`, a bar 13 note with `"slide_in": "below"`.
- **124 beats, 31 downbeats**, `tempo_bpm` 90.81 (the median beat: the crotchet = 92 of the page, played with rubato),
  key A minor (second C major), 46 chord segments, 0 taps. `scored_range` [0, 92.949] s (the whole file).

### Departures from the tab

- **Notes heard, not written (`conf: "audio"`, 3), all left-hand sounds:** the fretting hand changes a string that
  is still ringing, and that string sounds its new pitch before the right hand plucks it. **Two of the three were
  deleted after the audit** (not in the recording; **Final key** below): the final key keeps only the first.
  - **Bar 5 to 6, string 3 at 15.985 s:** the finger leaves the string (the note of bar 5 pos 3.5); the string's lower
    pitch, which the chord plucks 150 ms later, comes back to the level of a pluck while the fretted note falls
    (`frames/p_15.png`).
  - **Bar 15 to 16, string 3 at 41.800 s:** a finger lands on string 3 over its ringing note during the bass
    line of bar 15; the builder heard the new pitch rise 23-30 dB, as loud as its pluck in the next chord 670 ms later
    (`frames/lh_41.png`). **Deleted after the audit.**
  - **Bar 29 pos 3, string 3 at 78.765 s:** the fingers leave the ghost pair together with the bass; the builder heard
    string 3 sound at once, as loud as its written ghost pluck at pos 3.5 (`frames/lh_78.png`). **Deleted after the
    audit.**
- **Left-hand sounds heard and not added.** `bin/lefthand.py` looks between every two notes on one string for the
  second note's pitch stepping up early: 93 places step >= 8 dB, 42 of them >= 10 dB within 8 dB of the later pluck's
  level (`logs/lefthand_final.log`). Most fall at chord changes, where several strings change at once and the
  partials are shared, and the ones looked at were not clear: at 26.33 s the bass candidate is a string-2 note an
  octave above it (they share its frequency), at 28.95 s the bass rise comes with a string-3 pluck. Only the three above
  were clear enough to add. A tool that reports a pitch at a chord change, 0.2-0.7 s before the next bar's pluck, may be
  hearing one of these.
- **Bar 12 pos 1.5, the string-1 ghost note sounds one eighth late**, at 33.222 s with the bass of pos 2.0, not with
  the two notes written with it (32.88-32.94 s). Kept as written, at the time heard.
- **Bar 15 pos 3.5, the ghost bass note (a pull-off on string 6)** sounds at 42.150 s, on the eighth, heard by its
  harmonics 2 to 5 (+39 to +41 dB; its fundamental hardly sounds in this recording). The salience rule had put it at
  42.43 s, on the next chord's bass.
- **Unisons:** in bars 6, 8 and 12 pos 3.5 the tab writes one pitch twice (on string 2, slid into from below, and on
  string 1). They sound as one note: no glide on string 2 is seen, the pitch appears at once (`frames/s_18.png`). Each
  pair is one note on string 1 with `"unison"` giving string 2's fret and `"slide_in": "below"` (the round-1 closer
  key's rule), so a tool can reach full recall. (The repair split the bar 8 and bar 12 pairs: **Repairs**, Problem 3.)
- **Bar 13 pos 2.5, the slide on string 3** while that string still rings the same pitch from pos 1.0: heard as a fresh
  attack (it steps up 12.7 dB), not as a glide. (The repair keyed it as a slide: **Repairs**, Problem 3.)
- **No written note is played at another pitch** (the check found one: **Repairs**, Problem 4) as far as the scans reach
  (`bin/extras.py`, `bin/lefthand.py`: the strong onsets no key note explains are touches, dampings, leakage from a
  pluck a semitone away, or the left-hand sounds above). **Form:** none; the 31 bars are played once, in order.

### Checks

| check | result | file (work folder `key/`) |
|---|---|---|
| `gtr-eval check-truth` 0.12.1 | **3413 checks, 0 mismatches** | `logs/checktruth.json` |
| side files against the JSON (`gtr-eval`, `--no-ledger`) | `notes.csv` onset and onset+offset F1 1.0; `.mid` onset 1.0, onset+offset 1.0; `beats.txt` beats and downbeats F 1.0; `chords.lab` root and majmin 1.0; `.tab.txt` (`tab --ignore-time`) 328 of 329 matched by order, all 328 on the same string and fret (an added note drawn at its heard time falls out of order) | `logs/side_*.json` |
| key rendered with FluidSynth (`notes2wav.py`) against the recording, chroma cosine over 2.8-83.5 s | nylon (program 24) **0.829**, per 10 s 0.799-0.883; the same rendering one bar (2.655 s) late 0.438. Steel (25) 0.836, shifted 0.486 | `check/render_nylon.json`, `render_steel.json` |
| the AO-082 checker's onset detector (librosa mel flux, hop 256) on the recording | **0.937 of the 286 key onset events have a detection within 50 ms**; detection minus key median **+18.5 ms** (p10-p90 -23.8 to +31.9: the key marks the physical attack, the detector a later envelope peak, as on boats, +14.1 ms). Missed: 18 onsets: 11 ghost notes, 5 bass notes struck again while their string rings, one string-4 note (59.916 s) and the added left-hand sound at 15.985 s (a left-hand sound makes no transient). The detector on the rendering against the detector on the recording: F 0.795 (P 0.919, R 0.701) | `check/render_nylon.json` |
| each note's own 46 ms partial step at its onset | >= 6 dB for 238 notes, >= 3 dB for 288. 19 notes have a larger step 25-100 ms away; each was looked at (`frames/f_*.png`, `rp_*.png`): the larger step belongs to another note sharing the partials (an octave below, the bass an octave under bar 30's melody note, the note just before the final one), or the note is a re-pluck whose own rise is small; 10 of them are by-eye onsets | `logs/steps_final.log` |
| `conf` calibration | 0.874 at the onsets, 0.066 at the same pitch 0.2 s away (Method 6) | `out/conf.json` |

No transcription model was run against this key (the lane rule: the key will score them).

### What remains uncertain

- **The 41 `tab` notes:** their onsets come from an attack or a flux peak, not from their own pitch. Two kinds: bass
  strings struck again while ringing, and soft ghost or inner notes. Some may not have been plucked at all.
- **Octave and shared notes inside chords:** an octave over the bass (10 chords, and bar 21) or a note whose partials
  are all a lower note's harmonics has no partial of its own; it is placed in the upward roll by the DP or by eye and
  may be off by up to about 50 ms, or struck with the note below.
- **Chord bases after a touch or a left-hand change** (bar 2's bass among them): the attack and the note's own pitch rise
  can be 20-50 ms apart; the key takes the attack or a point between.
- **Left-hand sounds not added** (above): tools may report them; they are not in the key.
- **Roll order:** upward by default; where a note's own partials could not tell, the default decided.
- **The onset convention:** the physical attack, as boats; models trained on GuitarSet mark about this point, the
  AO-082 detector about 18 ms later.
- **Offsets** are a rule, not measured: read onset+offset scores with care.
- **Noises with no note:** touches and dampings before many chords; after 83 s only the ring-out and the dog
  (fetch record); none is a note or a tap.
- **Not yet checked or audited** by an agent that did not build the key. (Since checked, repaired and audited: see
  **Repairs**, [h2-hurt-audit.md](h2-hurt-audit.md) and **Final key (after the audit)**.)

## Repairs

Done 2026-12-08 by lane K's repair agent (`k-repair-other`) after the independent check (`h2-hurt-check.md`; per note
`/home/user/gtv/work/heldout-other/check1.json`). Work folder (not in git): `/home/user/gtv/work/heldout-other/fix/`
(`bin/`, `logs/`, `out/`, `frames/`, `check/`); the first build's truth files are kept in `../orig/` (SHA-256
`39b08b7adcd8...`). **Repaired `h2-hurt.truth.json`: SHA-256 `85e3d9b1adae...`** (`fix/logs/installed.sha256`); every
check below ran on its notes (the self-checks on `5b8f62aaea09...`, which differs only in the derivation text).

- **Scripts.** `fix/bin/rebuild.sh` runs the repair from the builder's final event list (`key/out/final.json`, unchanged)
  to the installed key: `moves.py` (every change, each with its evidence), `build_fix.py` (the builder's `build_hurt.py`
  with the repair's changes marked `REPAIR`), `check-truth`, the side files and a diff against the first build
  (`fix/logs/diff_repair.txt`). `fix/bin/selfcheck.sh` runs the builder's self-checks on the repaired key;
  `fix/bin/evidence.sh` writes the traces behind every decision (`fix/logs/bar8.log`, `onsets.log`, `slides.log`,
  `recheck.log`, `unison2.log`, `pass2_followup*.log`).
- **Per-note file:** `fix/out/repairs.csv`, 27 rows: every note moved, changed or added, and every `conf` the repair set
  against the check, before and after, with the evidence. (Its "before" column shows the first build's note with the
  check's `conf`.)
- **No note transcriber was used.** Times and pitches come from the raw audio only: the builder's HF attack candidates
  (`key/feat/attacks.npz`), own-partial levels in 23, 46 and 93 ms STFT windows against the semitone neighbours
  (`fix/bin/lv.py`), zero-phase band envelopes (`benv.py`), the frequency of the strongest peak in a band (`ptrack.py`),
  CQT pictures with the key drawn on (`pic.py`, `pass2.py`) and my eyes.

| | first build | the check proposed | repaired |
|---|---|---|---|
| notes | 329 | 335 | **337** |
| `conf` tab+audio / tab / audio | 285 / 41 / 3 | 284 / 42 / 3 (+6 added as `audio`) | **289 / 38 / 10** |
| `gtr-eval check-truth` 0.12.1 | 3413 checks, 0 mismatches | | **3493 checks, 0 mismatches** (`fix/logs/checktruth.json`) |
| `tuning_offset_cents` | -5 (librosa) | -0.3 measured | **-1** (measured, `fix/logs/tuning.log`) |

Scored against the repaired key with `gtr-eval notes` (`--no-ledger`): the first build's notes give onset F1 **0.949**
(316 of 337 matched; `fix/logs/firstbuild_vs_repaired.json`), so the repair changes about 5 notes in 100; the check's
as-played list (`check1/out/asplayed_notes.csv`) gives **0.994** (334 matched; `fix/logs/check_asplayed_vs_repaired.json`):
the three differences are the two slide arrivals the repair added (Problem 3) and bar 22 pos 1.5 (#216), moved in the second pass.

### Problem 1, bar 7 pos 3.5 and the bar 8 downbeat: fixed (5 notes)

| # (first build) | note | before s | after s | evidence (`fix/logs/bar8.log`) |
|---|---|---|---|---|
| 56 | bar 7 pos 3.5, string 1 | 20.745 | **21.089** | own partials (46 ms) -72 -> -43 dB at 21.08-21.12 against neighbours -79 -> -57; the HF attack 21.089 (33 dB). 20.745 is a click: the note and its neighbours rise alike |
| 58 | bar 8 downbeat, bass (string 5) | 21.088 | **21.354** | its fundamental band and partials 7, 9 rise 21.33-21.37 (band half-way 21.346); attack 21.354 (19.5 dB) |
| 57 | bar 8 downbeat, string 3 | 21.081 | **21.354** | partials 3, 5, 7 (23 ms) -62 -> -41 dB at 21.348-21.368, neighbours -65 -> -45; struck with the bass on one attack |
| 59 | bar 8 downbeat, string 2 | 21.088 | **21.411** | partials 3, 5 (23 ms) -57 -> -42 dB at 21.40-21.44; attack 21.411 |
| 60 | bar 8 downbeat, string 1 | 21.328 | **21.473** | partials 1-3 (23 ms) -35 -> -27 dB at 21.472-21.496 over the two lower notes that share them; HF step 21.471-21.474 (5 dB, under the builder's attack threshold). 21.328 is the roll's first click |

The times are the builder's attack candidates (its onset convention), 0-4 ms from the check's. The bar 8 downbeat, its
beat and chord boundary move from 21.081 to 21.354 s with them.

### Problem 2, two onsets 57-74 ms off: fixed

- **#85, the bar 11 downbeat bass, 29.231 -> 29.289.** Its fundamental (93 ms) dips to -63 dB at 29.252 (the thumb on
  the ringing string) and rises to -15 dB by 29.36; its fundamental band rises 29.30-29.33. Its thumb stroke makes no HF
  attack of its own, so it takes the chord's (29.290, #86). The downbeat moves with it.
- **#328, the last roll's top note, 82.555 -> 82.481, `tab+audio`.** Its fundamental band dips at 82.464 and rises
  -37 -> -12 dB by 82.51 (half-way 82.478); HF step 82.479-82.482; nothing new at 82.555 (`fix/logs/onsets.log`).

### Problem 3, slides keyed as played: fixed, and two more notes than the check proposed

The pluck is a note of its own at the pitch it sounds (`conf: "audio"`, `"slide_start": true`, the voice of its target),
and the written note is keyed at its arrival with `"legato": "slide"` (round 1's september rule). **An arrival's time is
where the sounding pitch first comes within 50 cents of the written note** (`fix/logs/slides.log`).

| where | pluck (added, `audio`) | written note at its arrival (`tab+audio`) | evidence |
|---|---|---|---|
| bar 13 pos 2.5 (#112) | string 3, one fret below, at 36.245 | at **36.340** (was 36.245) | partial 3 (23 ms) reads the pluck's pitch (-20..0 c) to 36.330 and the written pitch (-46/-5 c) at 36.335-36.340; partial 4 the same; the written pitch +11 dB over its neighbours from 36.35 |
| bar 15 pos 0 (#126) | string 6, two frets below, at 39.782 | at **39.915** (was 39.782) | bass fundamental (46 ms) two semitones low (+36..+49 c) 39.84-39.88, one semitone low 39.89-39.91, the written pitch (-22 c) at 39.92 |
| bar 15 pos 3 (#130) | string 6, two frets below, at **41.831** | at **41.890** (was 41.8005) | the ringing bass is damped at 41.82-41.83; the pluck is the HF attack 41.831 (21 dB), not 41.800 (the first build's left-hand sound #129, deleted after the audit); fundamental (93 ms) two semitones low (-33..+29 c) 41.82-41.85, one semitone low 41.86-41.88, the written pitch from 41.89 |
| bar 8 pos 3.5 (#68) | string 2, two frets below, at 23.586 | at **23.750** (new) | the pluck's partials 1-4 (46 ms) 10 dB over their neighbours 23.58-23.70; the band of the semitone between peaks 23.73-23.74; the written pitch's band dips to -43.8 dB at 23.715 and rises to -29.8 dB by 23.80, **7 dB over the string-1 note alone** |
| bar 12 pos 3.5 (#107) | string 2, two frets below, at 34.206 | at **34.365** (new) | the pluck 11 dB over its neighbours to 34.31; the band of the semitone between peaks 34.34-34.36; the written pitch's band dips to -45.9 dB at 34.335 and rises to -29.7 dB by 34.41, **9 dB over the string-1 note alone** (`fix/logs/unison2.log`) |

- **Where the repair departs from the check.** The check left the two string-2 arrivals out (a weaker candidate, a
  re-sounding of a pitch already ringing on string 1) and kept the unison. That pitch's fundamental band says otherwise:
  in both bars the arrival makes it louder than the pluck did, after a dip, 160 ms after it, so a tool that hears the
  recording is likely to report a second note of that pitch there. Both arrivals are now the written string-2 notes
  (`tab+audio`, `"legato": "slide"`, `"slide_in": "below"`), and the `"unison"` field is gone from the two string-1
  notes. **Bar 6 keeps its unison** (#51): there the band rises once and no lower pluck sounds
  (`fix/logs/unison2.log`).
- The other string-6 notes of bar 15 start 50-60 cents flat for about 30 ms and then settle (`fix/logs/slides.log`);
  within the scorer's 50 cents for most of their start, so they stay single notes, as the check advised.
- In `.tab.txt` a slide's pluck is drawn at the written place and its arrival one cell (a 16th) later.

### Problem 4, bar 10 pos 1.5 played two frets higher than written: fixed

#80: the played pitch and fret (string 3, two frets above the written one), onset 27.582, `conf: "audio"`, the written
note under `"written"`. The played pitch's partials 1, 3, 5 (46 ms) -56 -> -34 dB at 27.576-27.612 against neighbours
-59 -> -43; the written pitch, ringing from 27.30, falls to -44 dB and rises only with its neighbours; HF attack 27.582
(`fix/logs/onsets.log`).

### Problem 5, missing plucked sounds: fixed (6 added, as the check proposed)

The five slide starts above and **the string-4 note struck again at 24.561** (`audio`, voice chord): its partials dip
to -64 dB at 24.548 and rise to -44 dB by 24.61 (neighbours -59 -> -50), the fundamental (93 ms) -41.5 -> -23 dB, on the
HF attack 24.561 (18 dB; the check: 24.565). It sounds 85 ms before the bar 9 pos 1 chord.
**The weaker candidates, looked at and not added:** a bass candidate at 70.86 (all bass bands rise and decay together
with the bass pluck at 70.851: a broadband burst, not a pitch; `fix/logs/recheck.log`); a left-hand candidate at 20.66
(fundamental only, no attack); a candidate at 7.457 (its rise is matched by its neighbours). The two string-2 slide
arrivals were added (Problem 3).

### Problem 6, `conf`: the check's, with 4 departures; every changed note re-checked

Every note starts from the check's `conf`; the 24 notes the repair moved, changed or added take the repair's re-check.
Of the check's 13 changes, 10 are taken (#115, #178 and #82 are not). The departures, each looked at in pictures and band
envelopes:

| # | note | key | check | repaired | why |
|---|---|---|---|---|---|
| 115 | bass, bar 14 downbeat, 37.052 | tab+audio | tab | **tab+audio** | its partials 7, 9, 11 (46 ms) -72.5 -> -58.9 dB at 37.05-37.08 with their neighbours flat; its fundamental band rises 20 dB by 37.10. The check read the strongest bass peak, a body sound a few semitones lower after the previous bass note is damped, and put the note at ~37.15. It is plucked at the key time (`fix/logs/recheck.log`) |
| 178 | ghost note, bar 19 pos 2.5 | tab | tab+audio (at ~52.03) | **tab**, moved to 52.021 | 51.974 sat on 10 ms-periodic HF bumps of the ringing bass, not a pluck; 52.021 is the first real attack before the pair's upper note. Its partials 5, 7, 9 rise only with their neighbours and its fundamental (93 ms) by 2.6 dB: not confirmed |
| 82 | string 4, bar 10 pos 2, 27.989 | tab+audio | tab | **tab+audio** | its fundamental band (zero-phase) rises 15 dB at 27.93-28.08 (half-way 27.983) while the bands just outside it stay flat at -55 dB; the check measured it in a window whose neighbours share its main lobe |
| 88 | string 4, bar 11 pos 0.5, 29.620 | tab | tab | **tab+audio** | struck again while string 4 rings: its fundamental band dips at 29.632 and rises 18 dB, the bands outside it +3 dB (second pass) |

The moved notes are all heard at their new times except #178. **Counts: 289 `tab+audio`, 38 `tab`, 10 `audio`.**

### Problem 7, the tuning offset: fixed

`tuning_offset_cents` -1: the median over 101 isolated `tab+audio` notes of their partials' deviation (0.25 s windows
from 60 ms after the onset) is **-1.0 cents** (IQR -2.7 to +0.5; `fix/bin/tuning.py`, `fix/logs/tuning.log`); the check
-0.3, librosa -6. No note changes at a 50-cent tolerance.

### The check's doubts

- **#238, the bar 24 downbeat bass, 63.552 -> 63.477: moved.** Its fundamental (93 ms) dips at 63.476 and rises
  -49 -> -16 dB by 63.52 (its band half-way 63.494); 63.477 (16 dB) is the only attack before the two notes above it at
  63.523. The old time was 75 ms after the sound and after the notes above it in an upward roll.
- **#178: moved, `tab`** (above). **#115/#116: kept** (above): the roll's four notes rise at 37.06-37.08, about 37.09,
  at 37.14 and at 37.20, each within 20 ms of the key.
- **Roll spacing.** Bar 1 (3.4955, 3.5975, 3.6995): the second note rises 3.60-3.62 on the attack 3.588, the third
  3.68-3.70; the first rings and is not re-struck (`tab`). Bar 11 pos 1: the lowest at 29.88-29.92 (attack 29.904), the
  next at 29.99-30.01 (attack 29.990), and the top note's partials 1, 3, 5 rise 4.5 dB at 30.09-30.11 with a partial it
  shares with the lowest +10 dB. Even spacing, measured: all kept.

### Second pass (fresh eyes)

`fix/bin/pass2.py` draws, for 30 random notes the repair had not touched and 10 of the notes it had, a CQT crop with the
key onset and the note's partials marked, and the level of its partials 1-6 against its semitone neighbours.
- **Run 1** (seed 20261208, on the first repaired key; `fix/frames/p2a_0-4.png`, `fix/out/pass2a.json`): **all 40 on
  their sound.** 27 of the 30 random notes have their own largest partial step within 25 ms of the key; the other three:
  a string-4 note (+32 ms, within the window), a string-5 note whose earlier step is the bass below it, and a `tab` bass
  note with no rise. Their `conf`
  matches the pictures (28 heard, 2 `tab` with no rise). The 10 moved notes are heard at their new times; the slide
  arrivals show the line moving from the lower pitch to the written one at the arrival.
- **Follow-up looks on run 1** found three faults the check had not named:
  - **bar 9 pos 0.5 (#70), 24.285 -> 24.320.** Keyed on a flux peak - 26 ms with no attack or pitch evidence; no HF
    attack anywhere in 24.2-24.4 (a soft thumb note); its fundamental band rises 14 dB at 24.32-24.39 (half-way 24.347),
    and a small bump at 24.26-24.28 is the finger landing on the ringing string. The new time takes off the band method's
    bias (below). `fix/frames/z_bar9.png`.
  - the two string-2 slide arrivals (Problem 3);
  - #82's `conf` (Problem 6).
- **Scans of the whole key** for the same faults (`fix/logs/f0scan.log`, `fluxnotes.log`, `dipscan.log`): the 20 notes
  whose first-build onset came from a flux peak alone (`fix/frames/flux_0-1.png`), and every note's fundamental for a dip
  and rise after its key onset. **Calibration first:** on 64 notes keyed within 5 ms of a strong HF attack, the band
  envelope's half-way point lies a median +17 ms after the key (MIDI 52 and below +28 ms, p90 +48; above it +10 ms, p90 +36;
  `fix/logs/dipscan_calib.log`), so only offsets well past that were looked at.
- **Run 2** (seed 20261209, on the second-pass key; `fix/frames/p2b_0-4.png`, `fix/out/pass2b.json`): 25 of 30 random
  notes within 25 ms; the five others are a `tab` bass note with no rise, two notes at +32 and +28 ms inside the window, the
  ghost note of bar 23 (61.165, +34 ms after the band bias: kept) and #88 (bar 11, kept at its time, now heard).
  The 10 moved notes are on their sound. With the dip scan it found **two more onsets on a contact click**:
  - **bar 22 pos 1.5 (#216), 59.209 -> 59.265, `tab+audio`:** 59.209 is a 12 dB click; its fundamental band rises
    -41 -> -20 dB at 59.25-59.32 (half-way 59.278, 59.25 after the bias) and its partials 3, 5, 7 rise 7.5 dB at
    59.28-59.32 with their neighbours flat (`fix/frames/z_224.png`);
  - **bar 8 pos 1.5 (#63), 22.306 -> 22.353:** struck again while string 3 rings; its band dips at 22.312 (the
    finger on the string) and rises -37 -> -15 dB (half-way 22.36), on the release attack 22.353. The first build had
    moved it onto the contact click at 22.306 (22 dB), 47 ms before its sound (`fix/frames/z_63.png`).
- **Looked at and kept:** the bar 29 ghost note at 77.717, the bar 9 pos 1 top note (24.726, `tab`, rises 25-30 ms
  after), bar 28's string-4 note (75.625: its partials rise at the key, its fundamental 40 ms later), the bar 22 bass
  (58.950, `tab`: damped, not struck again), #55 (bar 7, 19.428: rises 20-40 ms later), and the scan's flags on notes
  whose band holds a partial of a note just before (octaves over a lower note, and the note over the string-4
  re-strike). `fix/logs/pass2_followup*.log`,
  `fix/frames/z_*.png`.

### Fields that follow the changes (`fix/logs/diff_repair.txt`)

- **Offsets** (let ring, the builder's rule) change for 17 of the first build's notes, mostly the moved ones and the
  notes before them on their strings. A slide's pluck ends 10 ms before its arrival on the same string. The two string-1
  notes of bars 8 and 12 no longer stop at the next note on string 2.
- **Beats and downbeats:** 7 of 124 beats (six by more than 1 ms; one, 35.8881 -> 35.8880, by 0.1 ms) and 3 of 31
  downbeats move (21.081 -> 21.354, 29.231 -> 29.289, 63.523 -> 63.477). A slide's beat is its pluck (the arrival is
  legato); bar 7's beats 3 and 4 follow its moved pos 3.5.
- **Chords:** 5 boundary times move (the three moved downbeats, bar 7's half-bar 19.919 -> 20.057 s with its beat 3, and
  35.888 s by 0.1 ms), which changes the start or end of 9 of the 46 segments (counted by code:
  `audit-fix/bin/chord_bounds.py`, `audit-fix/logs/chord_bounds.log`, as the audit found); every label is as before (a
  slide's pluck and an arrival on a pitch already plucked on another string are left out of the derived chords). Tempo
  90.81 bpm and key A minor as before.
- **Side files** rewritten and scored against the JSON: `notes.csv` onset and onset+offset F1 1.0; `.mid` onset 1.0,
  onset+offset 0.994; `beats.txt` beats and downbeats F 1.0; `chords.lab` 1.0; `.tab.txt` 336 of 337 matched by order, all
  on the same string and fret (the string-4 re-strike, drawn at its heard time, falls out of order) (`fix/logs/side_*.json`).

### Self-checks after the repair

| check | after the repair (first build) | file (work folder `fix/`) |
|---|---|---|
| `gtr-eval check-truth` 0.12.1 | **3493 checks, 0 mismatches** (3413, 0) | `logs/checktruth.json` |
| side files against the JSON | `notes.csv` 1.0 / 1.0; `.mid` 1.0 / 0.994; beats and downbeats F 1.0; chords 1.0; `.tab.txt` 336 of 337 by order, all on the same string and fret | `logs/side_*.json` |
| FluidSynth rendering of the key against the recording, chroma cosine over 2.8-83.5 s | nylon **0.838**, one bar late 0.443 (0.829, 0.438); steel 0.841 / 0.494 (0.836 / 0.486) | `check/render_*.json` |
| the AO-082 onset detector (librosa mel flux) on the recording | **0.942 of the 294 key onset events** have a detection within 50 ms (0.937 of 286); detection minus key median +17.9 ms (+18.5); 17 missed (18): soft ghost and bass re-plucks, the left-hand sound at 15.985, and a string-4 note at 59.916; 51.974 is no longer missed (the ghost note moved to 52.021). The detector on the rendering against it on the recording: F 0.802 (0.795) | `check/render_nylon.json` |
| each note's own 46 ms partial step at its onset (the builder's `check_steps.py`) | >= 6 dB for 246 of 337 notes (238 of 329), >= 3 dB for 292 (288). Flagged (a larger step 25-100 ms away): 22 (19). Gone: #63, #178, #328 (moved onto their step). New: the two slide arrivals of bars 8 and 15 (their larger step is the pluck, as for september's slides), and three thumb notes, #70, #85 and #238, whose upper partials step at the finger's contact (#70 24.252, #85 29.231) or at a later attack in the roll (#238 63.549) while the fundamental, which those partials leave out, rises at the key; the sixth is the bar 24 note at 63.523 s, flagged because the bass under it moved (the audit) | `logs/steps_fix.log` |
| attacks and flux peaks no key onset explains (`extras.py`) | 151 (154) | `logs/extras_fix.log` |
| left-hand candidates (`lefthand.py`) | 89 (93) | `logs/lefthand_fix.log` |
| tuning, note by note | -0.9 cents over 98 notes (IQR -2.6 to +0.5) | `logs/tuning_fixed.log` |

The self-checks ran once on the final key (`gtr-run` r1907, 36 s; an earlier run, r1898, was on the first repaired key).

### What remains uncertain after the repair

- **Soft thumb notes and contact clicks.** Notes struck by the thumb's flesh make no HF attack, and fingers landing on a
  ringing string make a click before the pluck. The repair moved the five such notes it found more than about 45 ms off
  (#70, #85, #238, #216, #63). Others sit 25-40 ms from their sound by the band measure (75.625, 61.165, 29.620
  and 19.428 s): inside the 50 ms window, but a tool that marks the pitch rise may
  land near its edge.
- **The 38 `tab` notes** are as the check set them (with the departures above). A fundamental dip-and-rise test the
  repair tried on them (`fix/logs/dipscan_final.log`) suggests some 12 may be heard; it is not calibrated against a null,
  so no `conf` was changed on it.
- **Slide arrival times** are where the pitch comes within 50 cents; a tool that keys a slide's target where its energy
  peaks would mark it 10-40 ms later. The other string-6 notes of bar 15 start 50-60 cents flat for about 30 ms.
- **Bar 6's unison** stays one note; if string 2 was slid there too, its glide is hidden under the string-1 note.
- **Three thumb notes (#70, #85, #238)** are keyed where their fundamental rises; the builder's own-step measure, which
  uses only the partials above 150 Hz, prefers the contact 58-72 ms away (#70, #85) or a later attack in the roll (#238).
  The check proposed the same times for #85 and #238. #70 (bar 9) also sounds briefly at 24.25-24.28 when the
  finger lands on the ringing string; a tool that reports that sound will be 60 ms from the key.
- **Offsets** remain a rule, not measured.
- Not re-run: the check's own scripts on the repaired key (its feature cache was deleted). The audit came after
  ([h2-hurt-audit.md](h2-hurt-audit.md)); what it changed is in the next section.

## Final key (after the audit)

Done 2026-12-08 by lane K's finish agent (`k-finish-other`), from the audit ([h2-hurt-audit.md](h2-hurt-audit.md)) and
the lane lead's decisions on it. This agent built, checked, repaired and audited nothing of the key before. Work folder
(not in git): `/home/user/gtv/work/heldout-other/audit-fix/` (`bin/`, `logs/`, `out/`, `prev/`), with the steps and run
ids in `../FINISH.md`. **No note transcriber was run.**

| | audited key | **final key** |
|---|---|---|
| `h2-hurt.truth.json` SHA-256 | `85e3d9b1adae79f17b598ffcde2b99e879a08c49d23bd38930d41418b301d4fe` | **`7622ebed10252f1623be2fe4c617c018c10de838cdbcc19890a4622df89ac87a`** |
| notes | 337 | **335** (bass 133, melody 123, chord 79) |
| `conf` tab+audio / tab / audio | 289 / 38 / 10 | **288 / 39 / 8** (= `derivation.conf_counts`) |
| `gtr-eval check-truth` 0.12.1 | 3493 checks, 0 mismatches | **3473 checks, 0 mismatches** (`audit-fix/logs/checktruth.json`) |
| beats, downbeats, chords, tempo, key, tuning offset | 124, 31, 46, 90.81 bpm, A minor, -1 cent | unchanged |

**What changed since the audit, and why** (`audit-fix/out/changes.csv`; an exact note-by-note diff in
`audit-fix/logs/exact_diff.txt`; indices are the audited key's, 0-based):

1. **Deleted #136 (41.800 s) and #322 (78.765 s)**, both `conf: "audio"`: two of the three left-hand sounds the first
   build added (Departures). The audit found neither pitch in the recording (its item 4). Before deleting them, this
   agent ran its own test at the notes' partials (`audit-fix/bin/lh_peaks.py`, gtr-run r1933,
   `audit-fix/logs/lh_peaks.log`): in a 120-180 ms span after the onset against the same span before it, does each
   partial that no other sounding note shares show a new spectral peak of its own (not the flank of a neighbour's)?
   - #136: one free partial, and no peak of its own there (+6 dB, while the semitone below rises +26 dB): **not shown**.
   - #322: four free partials; one shows a new peak, at +27 cents, and the semitone above shows one at two partials:
     **not shown**.
   - The controls are shown: the left-hand sound the key keeps (#40, at 1 of its 2 free partials, +29 dB), the
     played-pitch note #83 (3 of 3), the re-strike #73 (3 of 3) and the ghost pluck at 79.110 s (2 of 2). Nulls: 6 of 107
     random times where nothing of the pitch is played pass the test.
   - Two earlier versions (r1931, 93 ms frames; r1932, a stricter peak shape) could not separate a semitone at the low
     partials and failed the control #40; they also said "not shown" for both notes (`audit-fix/logs/lh_energy.log`,
     `lh_peaks_v1.log`).
2. **#261 (66.471 s; #260 in the final key): `conf` `tab+audio` -> `tab`.** The ghost note an octave over the bass
   struck at 66.152 s: all its partials are the bass's, and the check accepted it by eye after its own tests failed. The
   key's other octave notes over the bass are `tab` for this reason (the audit's suggestion). Onset and pitch unchanged.
3. **What follows from them:** the builder's offset rule (let ring), run again, gives #131 (39.522 s) the end 42.468 s
   (was 41.790, the deleted note's onset less 10 ms) and #321 (78.455 s; #320 now) the end 79.100 s (was 78.755). No
   other note changes. The chords, derived again from the notes, are the same 46 segments and labels; `.beats.txt` and
   `.chords.lab` are byte for byte as before.
4. **Text in the key:** `derivation.notes` now says one left-hand sound (the first build added three; two deleted after
   the audit), `derivation.conf` names the #261 change and `what` both. The `.tab.txt` header no longer speaks of three
   left-hand sounds and of unisons: it names the two added notes drawn at their heard times (one left-hand sound, one
   re-strike) and the one unison (bar 6).
5. **Side files**, rewritten by the same build and scored against the JSON (`--no-ledger`,
   `audit-fix/logs/side_*.json`): `notes.csv` onset and onset+offset F1 1.0; `.mid` onset 1.0, onset+offset 0.994
   (333 of 335); `beats.txt` beats and downbeats F 1.0; `chords.lab` 1.0; `.tab.txt` (`tab --ignore-time`) 334 of 335
   matched by order, all on the same string and fret (the re-strike, drawn at its heard time, falls out of order).

**How it was built.** `audit-fix/bin/rebuild_af.sh` (gtr-run r1936): `finish_moves.py` applies the three decisions to the
repair's event list (`fix/out/final_fix.json`, unchanged); `build_af.py` (the repair's `build_fix.py`, changes marked
`AUDIT-FIX`) writes the key folder; then check-truth, the side files and the diffs. First, the same build with only its
output folder changed rebuilt the audited key byte for byte from that event list (r1934,
`audit-fix/logs/build_fix_repro.log`), so the final key comes from the pipeline the audit checked. The audited key's
seven files are kept with their SHA-256 in `audit-fix/prev/` (`SHA256SUMS.txt`); the new ones are in
`audit-fix/logs/installed.sha256`.

**What it is worth.** The two deleted notes capped a tool that hears the recording exactly at 335 of 337 key notes
(the audit); that cap is gone.

**Also done after the audit:**
- The record's one wrong count (the audit's item 6): "9 segment boundaries move" now reads 5 boundary times that change
  9 of the 46 segments, confirmed by code; and the audit's three nits are answered where they stand (Method 5, Fields
  that follow the changes, Self-checks after the repair).
- The public-record rule (top of this record) was applied to this record, `h2-hurt-check.md` and `h2-hurt-audit.md`.
- `key/bin/build.py`, an unedited copy of round 1's boats builder that writes to `/home/user/gtv/truth/boats/`, was
  moved to `key/bin/attic/build.py.round1-unused` and not run. `/home/user/gtv/truth/boats/` was never written by it:
  `boats.truth.json` is `5bdcbfad3ea92a54...`, the key that `frozen-rules.json`, `boats.md` and `boats-audit.md` name;
  the other seven build files match round 1's repair list (`heldout-newplayer/fix1/logs/installed.sha256`) and the two
  readings round 1's copies; every file dates from 2026-11-27, before the copy was made (2026-12-08 07:06); no
  `gtr-run` ledger line names the copy (`audit-fix/bin/boats_check.sh`, `audit-fix/logs/boats_check.log`).
- Training-set check: [h2-trainsets.md](h2-trainsets.md).
