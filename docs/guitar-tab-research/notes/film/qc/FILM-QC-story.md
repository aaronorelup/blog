# FILM-QC: story lens, round 2 (AO-110, the NOTES film, join j2)

Checker `notes-film-qc2-story`, 2026-12-07. Film: `/home/user/gtv/render/guitar-notes-played.mp4` (957.7 s, byte-identical
to `film/j2/film.mp4`, `cmp`), raw join `film/j2/film_raw.mp4`, captions `film/j2/captions.vtt` (206 cues: 173 spoken +
33 bracketed), chapters `film/j2/chapters.vtt` (11). Post: `/home/user/land/src/content/posts/guitar-notes-played.md`,
read as it stood at 21:30 UTC (snapshot `post.2131.md` in the work folder; it was being edited while I checked: the film
paragraph and "What it cost" are new). Round 1: `FILM-QC-story.1.md`. Review only: nothing under `ch*/` or `film/` was
changed except this report; the render lock was not touched. Evidence: `/home/user/gtv/work/notes-film-qc2-story/`
(`numbers.md` = the ledger re-read on j2, `caps.log`, `cap_NN.txt`, `vo_NN.txt`, `sync/sync.json` + `sync.log`,
`listen.txt`, `frames/f<film seconds>.jpg`, `sheets/s01-s20.jpg` = a frame every 3 s, `sheet_chNN*.jpg`,
`edge/ch05s2_edges.jpg`, `strings/`, `bin/`). Runs (gtr-run, 2 cores each): r1665 (timing, script error, exit 1),
r1667 and r1668 (caption timing per voice part), r1670 (bracketed cues against the windows), r1672 (61 full frames),
r1673 (contact sheets every 3 s).

**Verdict: FAIL on two BLOCKING items, both small and neither needs a re-voice.** BLOCKING 1 is in the film: the credits
still show "GuitarSet (CC BY 4.0)", a licence label, although the round-2 brief says every CC BY label was removed (ch10,
15 s, re-render and re-join). BLOCKING 2 is one sentence in the post that contradicts the film's ch08 narration and the
post's own table. Everything else holds: all 18 round-1 story findings are fixed or were accepted, every number on screen
and spoken matches its record (45 ledger rows re-read on j2 frames), the captions are the narration word for word and in
time, the 33 bracketed cues name the right sound, never-publish 0 hits, no leak. 5 NITs.

## 0. Round-1 findings, checked on j2

| round 1 | status on j2 | evidence |
|---|---|---|
| BLOCKING 1, post 94.3 vs film 94.2 | **fixed**: post table l.101 "94.2", plus "(by 0.05 on Three Little Boats)" l.108 | post.2131.md; film 14:29.8 `frames/f0869.8.jpg` 94.2 |
| NIT 1 "[The end]" | **fixed**: "[Every candidate at once, played back]" 7:49.8, "[The last round's notes, played back]" 7:55.2 | `listen.txt` (ch04 s5-row0, s5-row7) |
| NIT 2 bracket wording | **fixed**: every recording cue names its song (11), every note list "..., played back", "guitar-gaps'" lower case, "[The averaged output's notes, played back]", "[Opus's pick, with its edits, played back]" | `listen.txt`, `cap_05.txt`, `cap_06.txt`, `cap_07.txt` |
| NIT 3 Noise2Fret "MIT" | **fixed**: ch03 s2 reads "Simionato and Bigo, ISMIR 2026 · four released checkpoints", no "weights: MIT"; credits "Noise2Fret: Simionato and Bigo, ISMIR 2026" | `frames/f0307.5.jpg`, `f0948.7.jpg` |
| NIT 4 ch04 legend "-> DOWN" | **fixed**: "-> UP  <- DOWN" | 8:20.6 `frames/f0500.6.jpg` |
| NIT 5 two "votes of three tools" | **fixed**: ch03 s5 note "Added to a vote of guitar-fl, guitar-gaps and Transkun, ..." | 6:29.3 `frames/f0389.3.jpg` |
| NIT 6 "Then the rules were frozen" chronology | not changed: accepted (voice not re-recorded) | |
| NIT 7 "that means a diffusion model" | not changed: accepted | |
| NIT 8 NOW PLAYING over the tag line, ch05 | **fixed**: at every s2 window edge the pill replaces the tag line, never on together | `edge/ch05s2_edges.jpg` (9:04.8-9:20.1) |
| NIT 9 spoken cues held into windows | **fixed**: no spoken cue overlaps any listening window; ch04-ch08 end 0.05 s before, ch01-ch02 0.02 s before | `bin/clamp.py` output |
| NIT 10 "chosen in advance" on the first three songs | **fixed**: "3 of 5 · median onset · filters" in ch05 s2, s3, s5 | 9:36.5 `frames/f0576.5.jpg`, 10:52.4 `f0652.4.jpg` |
| NIT 11 post "the best vote" | **fixed**: "Used to clean up a vote of three tools" | post l.52 |
| NIT 12 post "didn't beat the vote" | **fixed**: "didn't reliably beat the vote" | post l.63 |
| NIT 13 post "players' tabs", "tune on" | **fixed**: "the arrangements' tabs" (l.156), "to build and adjust" (l.72) | post |
| NIT 14 post names | **fixed**: "guitar-fl, the last post's best tool on two of its three songs" (l.103); dev table "best tool in the last post (guitar-fl, guitar-gaps, guitar-fl)" and song names as column heads (l.113-115) | post; film ch05 s3 9:36.5 agrees (92.0 guitar-fl, 83.0 guitar-gaps, 89.2 guitar-fl) |
| NIT 15 FILM-SCRIPT 94.3 | **fixed**: FILM-SCRIPT.md l.393 "94.2" (blog commit 6f2da6bd); ch08 brief.json has no 94.3 | grep |

## 1. The argument, end to end

- The story is the same film as round 1 and reads as one: the question (0:05) and its two readings (0:57-1:23) -> the six
  recordings and the score (ch01) -> where the notes go wrong (ch02) -> diffusion literally (ch03) and by its intent (ch04)
  -> the vote (ch05) -> Opus (ch06) -> the guitar's limits (ch07) -> the frozen new-song test (ch08) -> what the app
  should run (ch09) -> credits. Each chapter still ends where the next starts.
- The new card pauses: ch01, ch05, ch06, ch07 and ch08 now say l01's first sentence or clause on the card, hold 5-6 s
  silent, then go on with the next picture. Each second half lands on the picture it names: ch01 "Every method was built
  and adjusted on these three" over the BUILT ON row (1:32.7, sheets/s02-s03); ch05 "the three guitar models; Transkun,
  ..." as the five rows come in (8:30.6); ch06 "It got each song's eight most disputed stretches" over the picture Opus saw
  (11:03.7); ch07 "nothing outside its range, ..." as the three cards come in (12:22.6, card 2 on "no", 12:24); ch08
  "every method, setting and code file, ..." over the three new-song wells (13:47.0), with the rules file at 13:57.
  ch02's "Those four sit on slaps" over its card refers back 15 s to ch01's four made-up notes (accepted).
- Claims read against the records for meaning: the narration is byte-identical to round 1 (`vo_NN.txt`), so round 1's
  readings stand; the only changed on-screen sentence is ch03 s5's note, which is e2-noise2fret.md 4 word for word in
  meaning ("the 2-of-3 vote of fl, gaps and Transkun"). The ch04 counter's "204 standing" at 7:24 is round 5 of
  film.json's live_per_round [5271, 5271, 197, 248, 218, 204, 201, 201], not a stray number.

## 2. Numbers

Ledger: `/home/user/gtv/work/notes-film-qc2-story/numbers.md`, the 45 rows of round 1, each re-read on a j2 frame (or a
3 s contact sheet) at its new time, against the same exact values from counts (round 1's `e7_values.txt`,
`dev_values.txt`, r1639-r1641; the records did not change). Every on-screen value matches, including Imagine checkpoint
89.5, Imagine per-bar 94.0, Closer per-bar 89.6 (0.895869), Three Little Boats averaged output 94.2 (0.942478). Spoken
numbers: unchanged text, all match (round 1). The post's two tables against the counts: held-out 89.2 / 96.3 / 93.7 /
93.1, 88.9 / 97.1 / 94.2 / 93.4, 88.1 / 96.3 / 94.2 / 92.9, 86.0 / 95.9 / 89.7 / 90.5, 89.6 / 97.6 / 92.8 / 93.3, 94.7 /
98.8 / 98.3; development 92.0 / 83.0 / 89.2, 95.4 / 82.2 / 89.5, 95.7 / 82.6 / 92.5, 93.9 / 84.7 / 91.6, 60.1 / 38.3 / 39.4,
85.3 / 65.2 / 74.3, 97.0 / 86.0 / 94.0: all right, and all equal to the film. The post's other numbers: 1.2 and 0.2
(90.243 - 89.026, 93.059 - 92.859), "25,000 to 38,000 candidates a song" (e4-haze.md l.12: 24,622 to 38,006), "5 to 27
seconds" (4.6 to 27), "up to 5.8", "4.1", "1 to 3 minutes", "93.3", "95 to 99" (94.7 / 98.8 / 98.3), "42 of the best
tool's 111", "0.05" (94.248 - 94.196): all supported. "What it cost": no record found (NIT 3).

## 3. Captions

- **Words** (`caps.log`): the spoken caption words equal the voiced words in all 11 chapters (159, 144, 155, 151, 192,
  241, 116, 127, 171, 63, 20). The text changed from j1 only where l01 was split (a cue break at the split) and in the
  bracketed wording. Names: Transkun, Noise2Fret, Xavier Riley, Spotify's Basic Pitch, Gareth Evans, Evan Handyside,
  Pete Lumb spelt right; James Franklin and Culture Vannin on screen and in the credits only, spelt as the post. No
  respelling leaks ("Trans-kun", "Noise to Fret", "guitar F L", "A O zero": 0).
- **Timing** (`sync/sync.json`, r1668): all 73 placed voice parts (68 lines, five of them split in two) found in
  `film_raw.mp4` at -0.4 to +0.3 ms from their placement (correlation 0.92-1.00); speech starts -0.086 to +0.120 s from
  the start of the cue carrying its first word (the -0.086 is ch07 l01b's breath before "nothing", 12:22.5); the last cue of
  each part ends 0.30-1.60 s after its speech. Every word of the 65 parts whose word timings tokenise like the captions
  falls inside its own cue (0 outside; the other 8 lines, e.g. ch00 l01 with "A O zero eight seven", checked at line
  level). In time. No spoken cue overlaps a listening window (`bin/clamp.py`); four spoken cues share 0.05-1.4 s with a
  bed swell between lines (0:27.2, 0:54.8, 4:50.6, 13:53.4), seen and left.
- **Bracketed cues** (`listen.txt`, r1670): 33 cues on the 33 non-bed windows, each matched to its window to the
  millisecond, and the file that plays there found in the film at -0.3 to +0.3 ms: rec-*.wav / s*-rec / w-rec = "The
  recording: <song>" (Imagine, A soft collision of breath, Closer, Wake Me Up When September Ends, Three Little Boats,
  Steal My Girl: all the right song), *-key = the answer key, s34-fl = guitar-fl, s2-gp / s4-gp = the untried checkpoint,
  s4-n2f = Noise2Fret, s5-row0 = every candidate at once, s5-row7 = the last round, s2-vote / w-vote = the vote, s4-gaps =
  guitar-gaps, s4-avg = the averaged output, w-opus = Opus's pick. Beds without a cue: ch00 1.45 s and 1.70 s, ch02 1.70 s,
  ch08 1.05 s and **3.50 s** (NIT 2).
- **Form (EMBED 2.4, PRODUCTION 2.8):** WEBVTT first, pure ASCII, LF only, cues 1-206 in order, hours written, no
  overlaps, every cue 1.0-7.0 s and no spoken cue under 1.2 s, at most 2 lines of at most 42 characters, nothing to escape,
  no `-->` in text. One spoken cue is under four words: "Five note finders:" (8:22.8-8:24.8, ch05 1.5 s), the head of a
  split before a 5.8 s silent pause; it cannot be joined to the next words without captioning silence. Seen and left.
  Caption-free stretches over 5 s: 0:00-0:05.3 (title), 7:12.8-7:18.6 (ch04's silent round 1), and the card pauses
  8:24.8-8:30.6, 10:58.0-11:03.7, 13:40.7-13:47.0; none hides speech or a window.
- **chapters.vtt:** 11 chapters, starts 0, 83.1, 188.767, 292.9, 390.667, 501.333, 653.4, 733.967, 816.967, 915.633,
  942.7, each ending where the next starts, the last at 957.7 = the film's duration; the starts are the running sum of
  concat.txt's durations. Titles equal the chapter cards (ch09's heading for "What the app should run", "Credits").

## 4. Privacy and records

- **Never-publish** (EMBED 2.4 snippet, run from `/home/user/land`, read only): captions.vtt + chapters.vtt + the post,
  18,602 keys, 0 hits; every string of every chapter's `data/*.json`, every `project/compositions/*.html`, every
  `index.html` and `script.md` (101 files, 1,322,961 keys), 0 hits.
- **Never shown:** no tab page, tab strip, banner, PDF or `*.full.mp4` in any frame looked at (61 full frames and 320
  frames on the sheets); ch08 s5's new moving lead-in (14:30-14:45) shows hands and fretboard only. Closer: footage and
  counts only, "ANSWER KEY NOT SHOWN · ITS TAB IS SOLD" (14:45). No held-out key drawn or played. Nothing of AO-078, none
  of Aaron's recordings, no private host or key. Links on screen: goliathguitartutorials.com, intellimusica.com, the
  Internet Archive, aaronorelup.com.
- **Licence labels** (grep of every composition and the frames): MIT and OFL are gone everywhere. **CC BY remains in five
  places**: "GuitarSet (CC BY 4.0)" on the credit roll (BLOCKING 1), and the recording's "CC BY 3.0" for Three Little
  Boats in ch01's lower third ("video CC BY 3.0, Culture Vannin", 1:54-1:57), ch01's source line (1:33-2:03), ch08 s2's
  source line (13:45-13:57, `frames/f0836.0.jpg`) and the credit roll (`frames/f0944.7.jpg`).
- **Credits** (15:42.7-15:57.7): the six recordings word for word as the post's details list them (players Gareth Evans,
  Evan Handyside, Pete Lumb; arranger James Franklin; Culture Vannin, Wikimedia Commons), the tools (Riley et al.'s three
  checkpoints, Transkun 2.0.1, Basic Pitch 0.4.0, Noise2Fret, GuitarSet, gtr-eval 0.12.1, mir_eval 0.8.2, FluidSynth with
  FluidR3_GM, HyperFrames 0.9.91, the fonts), the voice (ElevenLabs "Mike") and the makers. Complete.

## 5. The film against the post

Same results, same names and the same story: the vote 93.1 against 92.9, the averaged output 93.4 and not called the
winner, the untried checkpoint 95.4 against 92.0, Noise2Fret 38 to 60 against 80 to 95, the blocked piano models, every
note then fewer 85 / 65 / 74 and less than a point on a vote of three tools, filters that remove no real note, slaps that
three to five tools report, Opus better only on nylon with two runs 4.1 apart, 93.3 for per-bar picks against 95-99 found
by some tool. Both tables and the details agree with the film. The new film paragraph is right ("just under 16 minutes":
15:57.7). Differences: BLOCKING 2, and post wording in NIT 1, NIT 3 and NIT 4.

## 6. Problems

**BLOCKING 1 · a licence label on the credit roll · film 15:45.7-15:53.7 (ch10 3.0-11.0 s), `frames/f0948.7.jpg`,
`frames/f0948.7_credits.png`.** The roll reads "GuitarSet (CC BY 4.0): 24 clips by six players, for choosing thresholds".
The round-2 brief says ch10's CC BY labels were removed and lists "any licence label" as never shown; ch10's fix kept it
on purpose (`ch10-credits/project/build.py` l.66: "The recordings' and GuitarSet's licences stay"). The film uses no
GuitarSet sound or picture, so nothing asks for the notice; it is a licence note on a dataset, the kind of label Aaron's
rule takes out. Smallest fix: in `ch10-credits/project/build.py` add `"GuitarSet (CC BY 4.0): 24 clips by six players, for
choosing thresholds": "GuitarSet: 24 clips by six players, for choosing thresholds"` to `NO_LICENCE` (l.69), change the
same string in the assert at l.99, and let the no-licence assert at l.125 refuse `CC BY` outside "The recordings"; the
line count is unchanged, so the roll, its speed and the 15.0 s stay. Render ch10 again (r1653 took 18.6 s), join j3
(video copy), master, and rebuild captions and chapters (unchanged: same durations).
*Decision for the lead, not a defect in my reading:* the other four CC BY labels are Three Little Boats' "CC BY 3.0"
(ch01 lower third lt5 and source line, ch08 s2 source line, the credit roll). That is the recording's own licence, whose
terms ask for the licence to be named with the reused footage, and the post's details carry the same "CC BY 3.0". I
recommend keeping them and recording them as the one exception to "no licence label". Taking them out would mean ch01,
ch08 and ch10 render again and the post's details line changes too.

**BLOCKING 2 · the post contradicts the film on the nylon songs · post l.107; film 14:54.6-15:01.6 (ch08 77.7-84.6 s),
cues "On the nylon songs it changed nothing on September," / "and lost half a point on Three Little Boats."** The post
says: "The vote helped on the steel song, where the tools disagree most, and did nothing on the clean nylon songs." The
record (e7-heldout.md, What it says) gives the vote against the best single tool as +0.0105 on Closer, +0.0001 on
September and **-0.0046 on Three Little Boats**; the post's own table two lines up shows 93.7 against 94.2, and the film
says it lost half a point. Fix (post only): "The vote helped on the steel song, where the tools disagree most. On the
nylon songs it changed nothing on September and lost half a point on Three Little Boats." (The film's ch08 s6, 15:14.8,
draws the same -0.46.)

**NIT 1 (post) · the preview takeaway reads as mixing all five tools · post l.15.** "Letting five note finders vote scored
93.1 out of 100 on three new songs, against 92.9 for the best one alone. Mixing their raw output scored 93.4." "Their"
points back to the five note finders; the averaged output is the mean of the three guitar models' rolls (film: "mean of 3
rolls"; post l.29, l.55-56). Fix: "... Averaging the three guitar models' output scored 93.4." (165 characters, limit
200).

**NIT 2 · Closer heard 3.5 s with no caption · film 13:53.4-13:56.9 (ch08 16.4-19.9 s), `frames/f0836.0.jpg`.** After
l01b ends, the Closer bed comes up to full level between lines; in j1 that gap was 0.95 s, the longer card hold made it
3.5 s. `listen_words.json` words ch08 "s2c-rec" as "" (a bed), so `listen_cues.py` gives it no cue although its own rule
captions a worded bed over 3 s. On screen the Closer well carries NOW PLAYING, so it reads; a captions-only viewer sees
nothing. Fix: `film/listen_words.json` ch08 `"s2c-rec": "[The recording: Closer]"` and merge the captions again (the
1.05 s swell at 13:45.9 stays uncaptioned under BED_MIN 3.0).

**NIT 3 (post) · "What it cost" has no record · post l.164-169.** "192 agents", "10.5 million tokens", "2.3 billion
tokens", "about $900", "about $350": no file under `/home/user/gtv/work`, `production/notes-film` or the research docs
holds these numbers (grep), and the section was being written while I checked. Fix: save the agent-metrics table the
numbers come from next to the research records (e.g. `docs/guitar-tab-research/notes/`), so the paragraph has one, and
check the five numbers against it.

**NIT 4 (post) · one name for the untried checkpoint · post l.18.** The preview point says "an untested checkpoint"; the
body, both tables and the film say "untried" / "never tried". Fix: "an untried checkpoint".

**NIT 5 · "Guitar-fl" capitalised in one cue · film 3:19.6 (ch02 10.8 s), cue "Guitar-fl and its sibling guitar-gaps".**
The tool's name is lower case on screen and in every other cue; the voice line starts the sentence with it. Fix if the
captions are merged again: `guitar-fl` (sentence-initial lower case, as the screen spells it), or leave.

## 7. Picks offered (for the embed)

Poster 55.0 s (ch00 s3: the Steal My Girl fretting hand and capo with "Which notes were played?" and GIVEN / WANTED / NOT
HERE; ch00 did not move). Hover loop 431.6-434.6 s (ch04's round 1: the full terracotta wall, its collapse, the counter
falling; round 1's 432.0 moved by -0.367 s). Chapter stills, re-timed to j2 (card holds moved them): 33.0, 93.5, 204.0,
312.1, 413.6, 514.8, 665.8, 762.0, 828.0, 939.3, 946.3 s.
