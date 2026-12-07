# FILM-QC: story lens (AO-110, the NOTES film)

Checker `notes-film-qc-story`, 2026-12-07. Film: `/home/user/gtv/render/guitar-notes-played.mp4` (944.4 s, 11
chapters), raw join `film/j1/film_raw.mp4`, captions `film/j1/captions.vtt` (204 cues: 171 spoken + 33 bracketed),
chapters `film/j1/chapters.vtt`. Post: `/home/user/land/src/content/posts/guitar-notes-played.md`. Model for this
check: AO-082's `/home/user/gtv/production/FILM-QC-story.md` and `.1.md`. Review only: nothing under `ch*/` or `film/`
was changed. Evidence: `/home/user/gtv/work/notes-film-qc-story/` (`numbers.md` = the number ledger, `cap_NN.txt` and
`vo_NN.txt` per chapter, `caps.log`, `script_vs_vo.log`, `sync/sync.json` + `sync.log`, `listen.txt`,
`e7_values.txt`, `dev_values.txt`, `frames/f<film seconds>.jpg`, `edge/ch05s2_edges.jpg`, `neverpublish.log`,
`strings/` = every string and number in each chapter's `data/*.json`). Runs: r1634 (108 frames, ffmpeg, 2 cores),
r1638 (caption timing, python, 2 cores), r1639-r1641 (window recounts with `moments.py`'s own `counts()`, no slot).

**Verdict: FAIL on one BLOCKING item, and it is in the post, not the film.** The film itself has nothing BLOCKING:
every number on screen and spoken matches its record (45 ledger rows, over 250 values), the captions are the
narration word for word and in time, the 33 bracketed cues name the right sound, never-publish 0 hits, no leak, the
credits are complete. The post's held-out table gives the averaged output 94.3 on Three Little Boats where the film
(and the counts) give 94.2. Fixing that one cell in the post makes this a PASS. 15 NITs.

## 1. The argument, end to end

- **The question** is quoted at 0:05 (ch00 l01, Aaron's words, DIRECTION.md l.31, dated 2026-11-27 as the file's
  heading) with AO-087's own sentence (three-ai-experiments.md l.138). ch00 l05-l06 sets the two readings, and the
  closing card (0:57-1:23) maps them to chapters 3, 4 and 5-8. The answer comes in ch08 and ch09 (13:28-15:29): the
  vote 93.1, the averaged output 93.4, the best single tool 92.9; run the five tools and vote or average, show the
  notes few tools heard, let the person fix single notes; diffusion did not help, either way.
- **Chapter to chapter:** ch01 (the songs, the key, the score) -> ch02 opens on "Those four" (ch01's four made-up
  notes, still drawn on guitar-fl's row) -> ch03 and ch04 are the two readings in the order ch00 promised (ch04 opens
  "By its intent, the question...") -> ch05 the vote, ending "The room to improve is in single notes" -> ch06 asks
  whether Opus can pick without the answer -> ch07 the guitar's limits and slaps -> ch08 the frozen held-out test ->
  ch09 what the app should run -> credits. One film; each chapter ends where the next one starts.
- **Terms introduced once, before use:** tab (ch00 l03), capo, tuning, onset (ch00 l04), the synthesized guitar and the
  key (ch01 l04), the score (ch01 l06-l07), guitar-fl (ch01 l05), guitar-gaps and Riley (ch02 l02), the untried
  checkpoint (ch02 l03), Transkun and Basic Pitch (ch05 l01), the vote (ch05 l02), the averaged output (ch05 l05),
  the question mark (ch05 l06). The colour key is said before the window in every chapter that shows verdicts (ch01,
  ch02, ch03, ch04, ch05 twice, ch06, ch07; ch07 "Blue found, orange made up": no miss in that window). Exceptions,
  all on screen only: NIT 5 and NIT 7 below.
- **Opus named the same way:** ch00 card meta and ch00 s4 eyebrow "Claude Opus 5.5 agents"; ch06 voice "Claude Opus",
  ch06 s3 "Claude Opus 5.5 (claude-opus-5-5)"; credits "a team of Claude Opus 5.5 agents"; post "Opus 5.5",
  "Claude Opus 5.5 agents". Consistent.
- **Claims against the records, for meaning:** every narration line was read against its record (FILM-SCRIPT's
  record column, then the record itself): e.g. "more than a third of guitar-gaps' misses were heard by no guitar
  model" = e1 bucket C (no roll above 0.1 in any of the three), 42 of 111; "nearly all on Imagine" = e1 In short
  (+0.027-0.029 of the gain on standard); "Most often the hit wakes a string still sounding, and three to five tools
  report it" = e6 In short (13 of 21, 17 of 29; 3 to 5 of five tools); "for guitar only Noise2Fret has been released"
  = e2 and STATE 01:50-03:35; "the averaged output ... is not called the winner" = e7 What it says; "both beat every
  single tool on average, by a little" = e7 (+0.002, +0.006 on the mean). All hold. Two places a viewer could read
  more than the records say: NIT 6 (chronology of ch06 against ch08's "Then") and NIT 10 ("chosen in advance" on the
  development chart).
- **Held-out songs (option A):** Closer is heard as its recording only (ch01 s2 2.5 s, ch08 s5 4.6 s) with the
  scorer's counts; no note of the key or of any tool is drawn or played for any held-out song; ch08 l05 says why
  ("the key's tab is sold"). ch08 and ch09 show scores and recall rates only.

## 2. Numbers

The ledger is `/home/user/gtv/work/notes-film-qc-story/numbers.md`: 45 rows, every chapter, every number on screen
(frames read at full size) and every number spoken, each against its record and recomputed from counts where counts
exist (F1 = 2 found / (2 found + missed + made up), so 4-place stored values cannot round twice):

- Held-out (e7 `scores.json`, `e7_values.txt`): vote 89.171 / 96.270 / 93.737, mean 93.059; averaged output 88.927 /
  97.129 / **94.248** / 93.435; untried checkpoint 88.120 / 96.261 / 94.196 / 92.859; guitar-fl 85.978 / 95.943 /
  89.669 / 90.530; deltas +1.05 / +0.01 / -0.46 and +0.81 / +0.87 / +0.05; oracles 93.3 and 94.7 / 98.8 / 98.3. The
  film shows all of these right, including 94.2 (ch08 s4, 14:16.5, f0856.5). The post shows 94.3 (BLOCKING 1).
- Development (`dev_values.txt`): single tools from the sweep's counts at the default thresholds (Imagine checkpoint
  89.550 -> 89.5 in ch02, ch03, ch04 and ch05, as settled), votes, fusion and oracles from e1.json's counts (vote
  90.243, fusion 90.049, per-bar 92.360 with Imagine 94.047 -> 94.0 as settled, note oracle 95.904).
- Windows: all 26 on-screen window counts recounted with `moments.py`'s own `counts()` from the keys and the lists
  (r1641), plus ch06's window 8 (vote 6/8/1 with 5 misses "?", Opus's final notes 11/3/2 with 2 misses "?"; r1639,
  r1640): all equal moments.json and the screen.
- ch06: every bar = the seven attempts' `score.json` f1 (repeat run 81.448 -> 81.4; 4.1 = 85.590 - 81.448); the
  disputed-note table = `disagree/w8.csv` row for row; the three quotes = window 8 of the attempt's answer, verbatim;
  B = vote, D = averaged output (`mapping-hard.json`).
- Other records: e2 (60.1 / 38.3 / 39.4, 4.6-27 s, -0.5 / +0.5), contact_sheet.json (12,579 -> 259, 235 -> 258),
  film.json and e4 (5,271, 197 ... 201, 94 ... 104, 85.3 / 65.2 / 74.3, 95.72 / 81.23 / 92.09 -> 95.72 / 81.42 /
  91.45), e5 (0 of 11,087, 0 of 159, 49 / 51 / 1 / 58 with per-song splits summing to 38 / 84 / 37), e6 (96, none,
  0.13 / 0.13 / -0.04 from the checker's unscaled column), frozen-rules.json (8 code files, 3 models, methods.py
  SHA-256, commit 3b18c251 exists in git), versions in the credits (frozen-rules tools, eval venv mir_eval 0.8.2,
  `hyperframes@0.9.91`).
- One value in small type disagrees with a record: the Noise2Fret weights' licence (NIT 3).

## 3. Captions

- **Words:** the 68 narration lines of FILM-SCRIPT.md equal the voiced `vo/lNN.txt` once the voice stage's respellings
  are undone (`script_vs_vo.log`: 68 lines, 0 differ), and the spoken caption words equal the voiced words in all 11
  chapters (`caps.log`: 159, 144, 155, 151, 192, 241, 116, 127, 171, 63, 20 words, all equal). The captions keep the
  script's spellings (AO-087, guitar-fl, Noise2Fret, Transkun). Names spelt right: Transkun, Noise2Fret, Xavier
  Riley, Basic Pitch (Spotify's), Gareth Evans, Evan Handyside, Pete Lumb; James Franklin and Culture Vannin are on
  screen and in the credits only, spelt as the post.
- **Timing** (`sync/sync.json`, r1638): each of the 68 lines found in `film_raw.mp4` by cross-correlation of its own
  wav (placement within 0-10 ms of root.json, correlation 0.92-1.00); speech starts 0.00-0.12 s after the cue that
  carries its first word, on every line; the last cue of each line ends 0.4-1.6 s after the speech (ch02 l02's
  measured -0.38 s is a breath in the take's tail past its placed 8.54 s, not a word: "London." ends at 8.2 s of the
  take). In time. Four spoken cues stay on screen after the voice into the next window's first moment (NIT 9).
- **Bracketed cues** (`listen.txt`, from each chapter's `film/listen/<ch>/listen.json`): 33 cues on the 33
  non-bed listening windows, each naming the file that plays (rec-*.wav = "The recording: <song>", *-key.wav = "The
  answer key's notes", s34-fl = guitar-fl, s2-gp / s4-gp = the untried checkpoint, s4-n2f = Noise2Fret, s5-row0 /
  s5-row7 = the start / the end, s2-vote / w-vote = the vote, s4-gaps = guitar-gaps, s4-avg = the averaged output,
  w-opus = Opus's pick, s5-rec = Closer). Song names right; tool named right. The two ch00 bed swells (1.4 s, 1.7 s)
  are under the 3 s rule. Wording: NIT 1, NIT 2.
- **Form (EMBED 2.4, PRODUCTION 2.8):** WEBVTT first, UTF-8 (pure ASCII), LF only, cues numbered 1-204, hours always
  written, in order, no overlaps, every cue 1.0-7.0 s and every spoken cue at least 1.2 s, at most 2 lines of at most
  42 characters, no spoken cue under four words, nothing to escape, no `-->` in text. Caption-free stretches over 5 s:
  0:00-0:05.3 (silent title hold), the chapter-card holds at 1:22.0, 3:05.3, 8:19.4 and 13:26.3, and 7:13.2-7:19.0
  (ch04's silent 6 s hold while round 1 animates). None hides speech or a window.
- **chapters.vtt:** 11 chapters, 0 to 944.4 s, each ending where the next starts, the last at the film's end; titles
  1 to 5 words, equal to the chapter cards, no semicolon or dash.

## 4. Privacy and records

- **Never-publish** (EMBED 2.4 snippet, run from `/home/user/land`, read only): captions.vtt (10,813 keys),
  chapters.vtt, all 11 chapter `script.md`, and every string of every chapter's `data/*.json` (402,811 keys in all):
  **0 hits** (`neverpublish.log`).
- **Hosts and links on screen:** only goliathguitartutorials.com, intellimusica.com, archive.org/details/gareth-
  evans_202101 (public, as the post) and aaronorelup.com. No R2 path, no private host, no key. "Aaron" only in the
  quoted question and the source line under it.
- **Never shown:** no tab page, tab strip or banner (Steal My Girl, Imagine and Closer are crops below their tab;
  frames 0:56, 1:53, 13:38, 14:38 read); no `*.full.mp4`; no recording of Aaron's; nothing of AO-078; no held-out key
  drawn, played or named note by note (Closer: counts only). The one picture an attempt saw (ch06 s2) is of a
  development song.
- **Credits** (15:29-15:44): the six recordings word for word as the post's details list (players Gareth Evans, Evan
  Handyside, Pete Lumb; arranger James Franklin; Culture Vannin, Wikimedia Commons, CC BY 3.0), the tools (Riley et
  al.'s three checkpoints, Transkun 2.0.1, Basic Pitch 0.4.0, Noise2Fret, GuitarSet, gtr-eval, mir_eval, FluidSynth
  and FluidR3_GM, HyperFrames, the fonts), the voice (ElevenLabs "Mike") and the makers. No tab strip is shown, so no
  alphaTab credit is needed. Complete, apart from NIT 3's licence word.

## 5. The film against the post

Same results and the same story: the vote 93.1 against 92.9, averaged output 93.4 and not called the winner, the
untried checkpoint 95.4 against 92.0, Noise2Fret 38 to 60 against 80 to 95 and blocked piano models, every note then
fewer 85 / 65 / 74, filters that remove no real note, slaps that fool three to five tools, Opus better only on nylon
with a spread of 4.1, 93.3 for per-bar picks against 95-99 found by some tool. The dev table, the held-out table
(but one cell) and the credits agree. Differences: BLOCKING 1 (94.3), and post-side wording in NIT 11-14.

## 6. Problems

**BLOCKING 1 · the post's held-out table against ch08 s4 · film 13:50.4-14:17.4 (ch08 21.9-48.9 s), frame
`frames/f0856.5.jpg`.** The post (`guitar-notes-played.md` l.97) gives "the three guitar models' output averaged ...
94.3" on Three Little Boats; the film's table, from the counts, gives 94.2: `scores.json` boats fusion+filters 213
found, 19 missed, 7 invented = 0.942478 (e7-heldout.md's 0.9425 rounds twice to 94.3). The two tables sit on the same
page. Fix: in the post, l.97, 94.3 -> 94.2. Since the untried checkpoint's row then also reads 94.2, the sentence
"The averaged output was ahead of the best single tool on all three" can add "(by 0.05 on Three Little Boats)", as
the film's delta line does. The ch08 builder found this and used 94.2 (ch08 PROGRESS.md l.21-22).

**NIT 1 · cue 106 "[The end]" · film 7:55.5-8:00.0 (ch04 84.5-89.0 s).** Out of context in a caption track it reads
as the end of the film, at the halfway mark. Fix: in `film/listen_words.json` give ch04's s5-row7 its own words,
"[The end: the last row, played back]" (36 characters), and re-merge captions.vtt (or edit the one cue).

**NIT 2 · bracket wording not uniform · cues 133 and 171 "[The recording]" (9:59.2, ch05 97.5 s; 12:56.9, ch07 48.7
s), 136 "[The averaged output]" (10:15.5), 135 "[Guitar-gaps' notes, played back]" against 40 "[guitar-fl's notes,
played back]".** Every other recording cue names its song; every other note list says "notes, played back"; one tool
name is capitalised and the other not. Fix: in `listen_words.json` add ch05 and ch07 entries: "[The recording: A
soft collision of breath]" (two lines), "[The recording: Steal My Girl]", "[The averaged output, played back]",
"[guitar-gaps' notes, played back]"; re-merge.

**NIT 3 · Noise2Fret's licence · ch03 s2 film 4:58.2-5:08.7 (ch03 4.9-15.5 s, frame `f0307.3.jpg`) and the credits
(15:35, `f0935.4.jpg`).** The lower third says "MIT · four released checkpoints", the source line "weights: MIT,
released with the paper", the credits "(MIT)". The repository's LICENSE is MIT (code), but STATE.md l.32 records the
checkpoints as Zenodo record 23361924 under CC BY 4.0. Fix: ch03 build.py source line "code MIT; weights CC BY 4.0
(Zenodo)" or drop the licence words there and in ch10's roll line.

**NIT 4 · ch04 s6b legend · film 8:13.8-8:21.7 (ch04 102.7-110.7 s), `f0501.0.jpg`.** The legend reads "-> DOWN" while
Imagine's fall is drawn right to left; ch06 s5 was fixed to "<- DOWN" and ch08 s6 reads "<- BEHIND IT". Fix: the same
legend patch in ch04's build.py.

**NIT 5 · two different "votes of three tools" · ch03 s5 film 6:10.2-6:31.0 (ch03 76.9-97.8 s, `f0389.7.jpg`)
against ch04 s6b (8:13.8) and ch07 (12:08-13:01).** ch03's on-screen note "Added to a vote of three tools" is e2's
vote of guitar-fl, guitar-gaps and Transkun (its source line says so); ch04 and ch07's "vote of three tools" is
guitar-fl, the untried checkpoint and Transkun. Both come before ch05 introduces the vote. Fix: ch03 note "added to a
vote of guitar-fl, guitar-gaps and Transkun". (ch04 s6b also names Transkun on screen before ch05 l01 introduces it;
on screen only, leave.)

**NIT 6 · ch08 l01 "Then the rules were frozen" · film 13:33.7 (ch08 5.2 s).** It follows ch06 (Opus) and ch07, but
the Opus test ran on 2026-12-07 (e3-blind.md), ten days after the freeze (frozen-rules.json 2026-11-27T05:55Z) and
the held-out run. A viewer can read Opus's result as part of what was frozen; it was not (it is not in
frozen-rules.json). Fix, no re-voice: a small line in ch06 s5's footer, "run on 2026-12-07, after the new-song test;
not part of the frozen rules".

**NIT 7 · ch03 l01 "Taken literally, that means a diffusion model" · film 4:54.8 (ch03 1.5 s).** "That" points back
to the question asked 4.5 minutes earlier; the card ("Diffusion, taken literally") carries it. Leave, or when ch03
is next voiced: "Taken literally, the question means a diffusion model".

**NIT 8 (picture lens, in passing) · NOW PLAYING over the tag line · ch05 s2 film 9:07.2 and 9:12.2 (ch05 45.5 and
50.5 s), `edge/ch05s2_edges.jpg`.** At each window edge the pill crossfades over "gaps-paper 12,200 it · defaults" for
about 0.3 s, the overlap ch02's review fixed in ch02 only (its PATCH_SR). Fix: the same patch in ch05 (s2 and s4).

**NIT 9 · spoken cues held into windows · cue 119 (9:02.2-9:02.6, ch05 40.5 s, 0.42 s), 132 (9:59.0, 0.14 s), 170
(12:56.8, 0.04 s), 152 (11:31.7, 0.003 s).** The voice ends before each window (sound lens); only the text stays up
while the key starts. ch04, ch06 and ch08 clamp such cues 0.05 s before the window. Fix: the same clamp in the merge
(or ch05's and ch07's build.py), cue 119 end 00:09:02.110.

**NIT 10 · ch05 s3 "The vote · 3 of 5 · chosen in advance" on the first three songs · film 9:18.2-9:34.6 (ch05
56.5-72.9 s), `f0573.7.jpg`.** The vote and its k were chosen on these songs (e1-votes.md); "in advance" is true of
the new songs only (ch08). Fix: "3 of 5 · the method reported" in ch05's build.py (ch05 s5 has the same sub-label).

**NIT 11 (post) · "Used to clean up the best vote, it changed it by less than one point".** The refined vote is the
2-of-3 vote of guitar-fl, the untried checkpoint and Transkun (dev mean 89.7), not the best vote (the 3-of-5, 90.2);
the film says "a vote of three tools" (ch04 s6b). Fix: "Used to clean up a vote of three tools".

**NIT 12 (post) · "Opus 5.5 picking blind didn't beat the vote."** The film's ch06 card shows +5.8 on the nylon song
and the post's own sentence says it did better there. Fix: "didn't reliably beat the vote".

**NIT 13 (post) · two wordings the film and the script review moved away from.** "How it was run": "answer keys were
built from the players' tabs" (Three Little Boats' key is James Franklin's sheet; the film and the post's own first
section say "the arrangement's own tab"); "The songs": "Three songs to build and tune on" (the review keeps "tuning"
for the guitar; the film says "built and adjusted on"). Fix: "from the arrangements' tabs"; "to build and adjust on".

**NIT 14 (post) · names.** The post never says guitar-fl or guitar-gaps, which the film names throughout; its
held-out table calls guitar-fl "the older guitar model from the last post", and its development table heads the
columns "capo, steel / D G C F A C, nylon / standard, steel" where the film names the songs. Fix: "guitar-fl (the
last post's best on the capo song)" in that row; song names as column heads (Steal My Girl, A soft collision of
breath, Imagine).

**NIT 15 · FILM-SCRIPT.md ch08 s4 (public repo, docs) still gives the averaged output 94.3 on Three Little Boats**
(l.393, and ch08's brief.json). The film shows 94.2. Fix: 94.2 in the script and the brief, with the note that
e7-heldout.md's 0.9425 rounds twice.

## 7. Picks offered (for the embed)

Poster: 0:03.5 (the title card with 93.1; the film's own first frame). Hover loop: 7:13.2-7:19.0, ch04's silent round
1 (every candidate fading). Chapter stills (film seconds): 56.0, 113.1, 247.5, 309.5, 485.0, 620.4, 706.2, 793.0,
856.5, 928.8, 931.4; alts in the structured result.
