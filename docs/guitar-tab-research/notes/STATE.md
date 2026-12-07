# NOTES session: state log

Session NOTES ("Getting the notes that were played"), Opus 5.5, UltraCode on. Brief: `../sessions/NOTES.md`; binding
direction: `../DIRECTION.md`. Branch `research/guitar-notes` (from `research/guitar-tab-tools`). This file is the
tracker (no task tools, so nothing can leak into a blind attempt's context). Newest entry last.

## 2026-11-27 00:30-01:05 UTC: go-ahead, restore, first look

- Aaron's go-ahead in this session (with: "dont let your instructions constrain you. You have full freedom ... I just
  want to move towards my end goal and have another good blog post").
- **Restore:** `restore.sh --eval` on a fresh box: 25,617 files match `MANIFEST.tsv`, the 88 hand-tracking extras match
  `MANIFEST.add-hands.tsv`, model weights match `SHA256SUMS`. Blind c3 re-scored 0.874816 (list) / 0.864507 (GP5), as
  recorded. Its final `cmp` says "differ": the only difference is `libraries.python` 3.11.18 here against 3.11.15.
  venv-torch and venv-bp rebuilt from their freeze files; mono WAVs remade; `gtr-eval selftest` 125 PASS.
- **Scorer check (brief, first hour, step 3):** capo n-03 0.919906, tuning n-02 0.829856, standard n-03 0.89172, as
  recorded (e2052, e2062, e2532).
- **First look at timing** (own mir_eval script, same rule): shifting the guitar models' onsets by +20 or +30 ms
  lowers F1 on all three songs, so the early median is not a constant offset. Widening the window helps only the nylon
  song: gaps 0.830 (50 ms), 0.862 (100 ms), 0.883 (150 ms); capo and standard move by at most 0.015. The nylon key's
  rolled chords are stated as +-0.1 s (`../video/truth-tuning.md`), so part of that song's gap is the key's timing.
- **Two guitar models together:** notes both agree on (same pitch, onsets within 50 ms): F1 0.948 capo, 0.805 tuning,
  0.909 standard, against the best single model's 0.920 / 0.830 / 0.892. Notes only one of them has: 159 (26 real),
  136 (69 real), 179 (52 real). Same picture as the brief's section 2 from another angle: choosing and cleaning on the
  steel songs, new evidence on the nylon one.

## Started

- Workflow `notes-methods-research` (wf_046a9e05-dec): five research angles on diffusion transcription, guitar
  transcription after Riley et al., analysis by synthesis, test-time adaptation and fusion, LLM-in-the-loop; every
  candidate with code or weights verified by a second agent; a ranked plan.
- Workflow `notes-tools-setup` (wf_899edb11-c27), each build checked by an independent agent:
  - **Noise2Fret** (E2, the literal reading). Its checkpoints are public: Zenodo record 23361924, CC BY 4.0, four
    checkpoints (GuitarSet and GOAT, each with and without the playability losses). The repository has no single-file
    inference, so an agent is writing one, with a constraint mask hook and a saved denoising trajectory for the film.
  - **Riley models with their frame outputs** (needed for E1 weights and E4): onset, offset, frame and velocity rolls
    saved per song.
  - **A GuitarSet development set** (CC BY 4.0; six players the Riley models never saw; 24 excerpts of 30 s) and a
    scorer, so rules are tuned there and on leave-one-song-out, never on a held-out song.
- Working folder outside git: `/home/user/notes/` (methods, dev set, runs). The brief's handoff folder for LOOP is
  `/home/user/gtv/notes/<S>/<method>/notes.csv`.

## 2026-11-27 01:05-01:50 UTC: lane H, joints with LOOP, the reviewed brief

- **Lane H started** (workflow `notes-heldout-keys`, wf_8ce83282-775): per song fetch, two independent tab reads,
  timing, an independent check that sets `conf`, repair, audit. Slots: `closer` (Gareth Evans, E A D G A D, capo 1),
  `september` (Evan Handyside, Open G, capo 2), `newplayer` (first choice Culture Vannin / Pete Lumb, "Three Little
  Boats", CC BY 3.0; fallback Gareth Evans's "Stitches", capo 1, which would be said not to be a new player). One rule
  beyond AO-082: **no note transcriber's output is used to build, time or check a held-out key**, so the keys lean toward
  no tool that will be scored on them. Keys stay out of git (`/home/user/gtv/truth/<slug>/`); only their records
  (method, counts, checks, rights notes) are in `notes/heldout/`.
- **LOOP agreed** (two messages, 01:00 and 01:16 UTC): NOTES builds the held-out keys; LOOP audits each key it uses.
  LOOP runs on its own fresh box, so each passed key goes to R2 under `workbench/guitar-tab-app/heldout/<slug>/`
  (`songs/<slug>/` with the video, `truth/<slug>/`) with a manifest, and its SHA-256 lines here and in LOOP's STATE.md.
  LOOP publishes `hand_window.csv` (t, lo, hi, conf, lost; 30 rows a second; frets from the capo; open strings always
  allowed) on `research/guitar-tab-loop` at `docs/guitar-tab-research/loop/hand/<S>/` and in R2 under
  `workbench/guitar-tab-app/loop/hand/<S>/` when its E1 passes.
- **The reviewed brief** (c608fa84 on `research/guitar-tab-tools`) replaces the draft read at 00:55. What changed for
  this session: ids N-E0 to N-E8; every Opus run scored against a key is a blind attempt under a harness-limited agent
  definition approved by Aaron; held-out keys move only through private R2; a refused repository's code is recorded,
  never re-typed; LOOP's Opus-checked `hand_window.csv` is the only hand filter that may be frozen; the post is made in
  a `/home/user/land` worktree.
- **Checked against it:** the Noise2Fret runner (`/home/user/notes/methods/n2f/n2f_infer.py`) imports the repository's
  own modules; the only change to the repository's code is a one-line path fix in a copy of `midi_to_numpy.py` for the
  reference run. Nothing was refused, nothing re-typed.
- **First-hour steps done:** `venv-api` rebuilt; `tools/kit/notes_guitar.sh` on `songs/capo/capo.mono.wav`: 883
  notes, onset F1 0.919906 (as recorded), 283 s wall on 2 cores with other agents running (gtr-run r1320).
- **Blind agent definition** written for checkpoint 1: `~/.claude/agents/notes-blind.md` (tools Bash, Read, Write,
  Edit, Glob, Grep; model opus; works only in its folder). Not used until Aaron's yes and a dummy run proves the limit.
- **Checkpoint 1 sent to Aaron in the session chat** (01:08 UTC): the two readings of his question, the held-out picks,
  no pod for now, and one question: a GPU for N-E8 up to $10, which the reviewed brief only allows if an N-E2 model
  comes within 0.03 of guitar-fl on the segments or adds to the vote. The agent definition goes in the next message.

## 2026-11-27 01:50-03:35 UTC: tools built and checked; lane N part 1 started

- **Workflow `notes-tools-setup` done** (wf_899edb11-c27; 6 agents, a builder and an independent checker per tool; the
  checkers fixed what they found). Files outside git, in `/home/user/notes/`:
  - **Noise2Fret runner** (`methods/n2f/n2f_infer.py`, README there): all four released checkpoints, one file of any
    length, constraint mask, saved denoising trajectory. Features and sampler match the repository's own pipeline
    exactly. Finding: the GuitarSet checkpoints learned a target where class 20 means "not played", and the repository's
    metric counts those as correct notes (89.8 % of what it scores); decoded as notes, `gs_laux` reaches note F 0.589 on
    GuitarSet's held-out player (GOAT checkpoints 0.45-0.50), far below the guitar models. With an oracle pitch mask it
    assigns strings well (note F 0.799, precision 0.990). CPU: 0.02-0.10 s per second of audio at 1 step.
  - **Riley rolls** (`methods/riley/riley_post.py`): fl and gaps with the onset, offset, frame and velocity rolls saved,
    equal to the package's own output. The checker found a third public checkpoint on the same Hugging Face repo,
    `guitar-gaps-paper-version-12200_iterations.pth`: dev F1 0.915 against fl 0.896 and gaps 0.866 (whether it saw
    GuitarSet is unknown, so the three songs are its fair test). Velocity carries no information (92-104 on every note).
  - **GuitarSet dev set** (`dev/`, CC BY 4.0): 24 clips of up to 30 s, 4 per player, 2860 notes; truth CSVs; scorer
    `tools/score_notes.py` (mir_eval, 50 ms, 50 cents; checked against an independent matcher on 240 cases). Truth onsets
    sit 3-5 ms after the attacks.
- **Workflow `notes-methods-research`** (wf_046a9e05-dec) in its verify phase: about 40 candidates checked by a second
  agent each (diffusion: Noise2Fret, D3RM and DiffRoll have public weights; guitar: gaps-paper, FretNet fold 0, SynthTab
  TabCNNx4, Guitab, YourMT3+ local weights; test-time: TAPS pitch-shift ensembling).
- **Lane N part 1 started** (workflow `notes-lane-n1`, wf_b68182bd-1ab): N-E0 rescore and time shifts; the three Riley
  checkpoints on the three songs with rolls, threshold choice only by leave-one-song-out and on the dev set; N-E2
  Noise2Fret on the three songs (alone, with fl's onsets, masked, as a re-scorer, as a voter; trajectory for the film);
  Transkun and Basic Pitch on the dev set for the vote weights. A checker per job.
- Checkpoint 1's second message (the blind agent definition) sent. No answer from Aaron yet on it or the GPU.

## 2026-11-27 03:35-04:40 UTC: part 1 results, part 2 started, the weekly limit

- **Lane N part 1 done** (wf_b68182bd-1ab, a checker per job; records in `results/`):
  - **N-E0** (`e0-rescore.md`): every step-2 run rescores to its record (0.000000); anchors 0.919906 / 0.829856 /
    0.891720. No time shift lifts every tool on the tuning song by 0.02 (only YourMT3+ gains 0.021), so the key's early
    onsets need no re-timing; 33 timing suspects on the tuning song are listed for an ear check, outside git. The brief's
    first-look table reproduces within 0.005.
  - **Riley rolls** (`riley-rolls.md`): the third checkpoint `gaps-paper` scores **0.954 / 0.822 / 0.8955** (fl 0.920 /
    0.798 / 0.892, gaps 0.919 / 0.830 / 0.879). The gain is precision: it invents 42 notes on capo (fl 102), 45 on
    standard (fl 104), 28 and 44 of them at slaps. Default thresholds hold under leave-one-song-out and dev24 choice.
  - **N-E2 Noise2Fret** (`e2-noise2fret.md`): runs in 5-27 s a song on 2 cores, scores at best 0.60 / 0.38 / 0.39, adds
    at most +0.005 to the vote. Every gate missed, so **no GPU (N-E8) is asked for**. Its trajectory: `p_xt` opens as
    every note and thins, but that is noise read through the head; what the model believes (`p_x0`) is sparse from step 1.
  - **Dev tools** (`dev-tools.md`): on dev24 gaps-paper 0.915, fl 0.896, gaps 0.866, Transkun 0.771, Basic Pitch 0.744; no
    vote beats gaps-paper there.
- **Methods survey done** (wf_046a9e05-dec, 94 agents): its ranked plan puts gaps-paper first, roll fusion with
  per-register thresholds second, the masked analysis-by-synthesis haze third; literal diffusion (D3RM, DiffRoll) only
  for one honest number and the picture.
- **A permission refusal** ("Undermining Oversight") stopped a part-2 launch that included downloading and running
  outside code and weights (DiffRoll, D3RM with a NATTEN build, the unlicensed Harmonica reproduction whose weights need
  unsafe unpickling, Guitab). Not worked around; asked Aaron. Relaunched with local code and data only.
- **Lane N part 2 started** (wf_c2e67ee4-2b0): N-E1 votes, picks and roll fusion; N-E4 the haze; N-E6 slaps; N-E5 range,
  strings and assisted hand filters (LOOP's `hand_window.csv` not published yet). A checker per job.
- **Weekly limit** (LOOP's message, 04:31 UTC): the account's weekly window read 68 % at 04:27 UTC, about $700 left for both
  sessions until it resets around 2026-12-02 11:00 UTC; overage is off, so 100 % stops both. This session so far, measured
  from its transcripts at list prices (Opus 5.5: $4 in, $20 out, $5 cache write, $0.20 cache read): about $420
  (survey $131, lane H $164, tools $61, part 1 $42, main $13). From here: no new fan-outs, lane H finishes its audits,
  frozen rules and held-out runs scripted, the film small. Proposed split for Aaron: NOTES about $250 more, LOOP the rest.

## 2026-11-27 04:45 UTC: LOOP's hand window, first use (N-E5)

- LOOP published the hand-reach windows (L-E1 passed its check; `research/guitar-tab-loop` at ff2469f1). SHA-256:
  capo `059da17e...0624`, tuning `744051af...6ede`, standard `1ca9118c...d637`, `hand_filter.py` `b210f11b...0626`
  (full lines in `/home/user/notes/hand/SHA256SUMS`). Called unchanged on four tools' whole-song notes (onset F1 before
  and after; found notes before = after in all 12 runs):

| tool | capo | tuning | standard |
|---|---|---|---|
| gaps-paper | 0.9536 -> 0.9542 | 0.8217 -> 0.8217 | 0.8955 -> 0.8955 |
| fl | 0.9199 -> 0.9204 | 0.7960 -> 0.7960 | 0.8917 -> 0.8917 |
| gaps | 0.9189 -> 0.9303 | 0.8299 -> 0.8299 | 0.8787 -> 0.8914 |
| Transkun | 0.8959 -> 0.8992 | 0.7849 -> 0.7862 | 0.8659 -> 0.8679 |

- So the filter costs no found note on any song and removes only a few invented ones (gaps's stray MIDI-108 notes above
  all). It is free to keep as a default stage; it does not meet the brief's "20 % of the vote's invented notes" bar for
  gaps-paper. The E5 job reports the full table with the vote.

## 2026-11-27 04:50 UTC: held-out key closer passed, archived

- `closer` (Gareth Evans, *Closer*, E A D G A D, capo 1): built, checked, repaired, audited (`heldout/closer-audit.md`:
  7 PASS, 1 FAIL that was a wrong count in the record, "58 bars" for 45, fixed in `closer.md`). 1,149 notes; `conf`
  1,074 tab+audio, 74 tab, 1 audio. No note transcriber was used to build, time or check it.
- Archived to private R2 at `workbench/guitar-tab-app/heldout/closer/` (`songs/closer/` with the video, `truth/closer/`,
  `MANIFEST.sha256`, 44 files, 362 MiB; `rclone check` 0 differences). SHA-256:
  - `closer.truth.json` 4c91534f5c5c8ec3cbefab7e8d91efb9585b4b05afe7fefd33cad9636eafe28e
  - `closer.mono.wav` 7657f0d9918488560d92cae96c09ce823e48654799d06a0f0f4116c02fe93ddc
  - `video.mkv` 98ecf9028e71a800876e18e652addd883c0588b2f1a2694d04e832cbe6170cfd
  - `MANIFEST.sha256` 2915620e51d761fd4a82bc6452244252e67e859be9745692bfe4e8de39aabd5a

## 2026-11-27 05:15 UTC: held-out key september passed, archived

- `september` (Evan Handyside, *Wake Me Up When September Ends*, open G D G D G B D, capo 2): built, checked, repaired,
  audited (`heldout/september-audit.md`: 7 PASS, 1 FAIL on three counts in the record, fixed in `september.md`). No note
  transcriber was used to build, time or check it.
- Archived to private R2 at `workbench/guitar-tab-app/heldout/september/` (`songs/september/` with the video,
  `truth/september/`, `MANIFEST.sha256`, 16 files; `rclone check` 0 differences). SHA-256:
  - `september.truth.json` 8bba0443bdcbbb8269ebd186d62ad5dfcb0b71d216309b2142799d7b32c9da5d
  - `september.mono.wav` 31b7e69707c1cce0f76fa6ebdc28c7c09c401bde6a566d41913d94213609bd52
  - `video.mp4` d9b8107e7bd96d74a65e6cbe68bd705e19b7db419806ba32b7b42d4134983863
  - `MANIFEST.sha256` e647574d2f14accc670d229aff384c04c1d66ca2a56320f4e202ba91f4b40691

## 2026-11-27 05:30 UTC: held-out key boats passed, archived; lane H done

- `boats` (slot newplayer: Culture Vannin's Manx lesson "Three Little Boats", played by Pete Lumb, arranged by James
  Franklin, nylon, standard tuning, no capo; video CC BY on Wikimedia Commons): built, checked, repaired, audited
  (`heldout/boats-audit.md`: 7 PASS, 1 FAIL on a stale SHA-256 in the record, fixed in `boats.md`). 232 notes. No note
  transcriber was used to build, time or check it. A new player for the post, but a short lesson piece.
- Archived to private R2 at `workbench/guitar-tab-app/heldout/boats/` (21 files; `rclone check` 0 differences). SHA-256:
  - `boats.truth.json` 5bdcbfad3ea92a54ae3d0a80cb73e3790ecdf4f7d48f6da9c5ec1ead2f2b9b26
  - `boats.mono.wav` 7cd121a4dedde0a7d60d797fd9b13538b684a982ab833c9f1a2f41b2cd3e185b
  - `video.webm` 80c2bbb27387af3ad2faa2e0df8f3c0e0ddab775003e48ebe430273dc18f732d
  - `MANIFEST.sha256` c873e8a44262c8142b746c046fd370fddececb8b97970080ec9105d5a0f3e062
- **Lane H done** (wf_8ce83282-775, 21 agents, measured about $170 at list prices). Three held-out keys: closer
  (E A D G A D capo 1, steel), september (open G capo 2, nylon), boats (standard, nylon, a new player). Open item every
  audit names: the check that no tested model trained on these videos (GuitarSet, GAPS, Leduc, GOAT track lists) is not
  done; all three are a YouTube-mirror arrangement, a Vimeo video and a Commons lesson, so it is unlikely, not proven.

## 2026-11-27 05:55 UTC: part 2 done, rules frozen (before any held-out score)

- **Part 2 done** (wf_c2e67ee4-2b0, a checker per job; records in `results/`):
  - **N-E1** (`e1-votes.md`): the best non-oracle methods are plain votes, about +0.013 over gaps-paper on the mean
    (4-of-7 vote 0.9559 / 0.8313 / 0.9222; 3-of-5 vote 0.9567 / 0.8256 / 0.9249), nearly all of it on the standard
    song. Roll fusion (mean, 0.275) is best on the nylon song (0.847). The per-bar pick (an oracle) reaches 0.924 over
    all seven lists, the note-level oracle 0.973: single-note corrections are worth more than bar picks. dev24 shows no
    vote gain over gaps-paper.
  - **N-E4 the haze** (`e4-haze.md`): runs in about a CPU minute a song and gives the film's centre (every allowed pitch
    at every onset, 25,000 to 38,000 candidates, round 1 removes 95-97 %), but it fails its calibration, scores 0.853 /
    0.652 / 0.743 from a flat start, and as a refiner of the vote adds +0.000 / +0.002 / -0.006. Not a stage.
  - **N-E5 filters** (`e5-filters.md`): range, strings and LOOP's hand window lose 0 of 11,087 found notes but remove
    none of the vote's 159 invented notes; free, kept as a stage, not by the brief's 20 % rule.
  - **N-E6 slaps** (`e6-slaps.md`): no per-note test reaches half the slap oracle's gain on gaps-paper or the votes; most
    slap notes are a ringing pitch re-triggered by the hit, which three to five tools all report. Not a stage.
- **Frozen** (`frozen-rules.json`, committed now, before any held-out score): primary `vote5+filters` (3-of-5 vote of fl,
  gaps, gaps-paper, Transkun, Basic Pitch with range, median onset, then range and strings filters), with rows for
  vote3, fusion, the string-type gate, and each tool alone, each with and without filters; oracles beside. Code and
  weights by SHA-256; `methods.py` reproduces every development number (vote5 0.9567 / 0.8256 / 0.9249, fusion+filters
  0.9385 / 0.8470 / 0.9160). No hand window exists for the held-out songs, so LOOP's hand filter is not applied there.
- **N-E7 started:** the five tools run on closer, september and boats (`/home/user/notes/runs/e7/`), key-free.

## 2026-11-27 07:08-07:30 UTC: N-E7 held-out result; the weekly limit at 85 %

- The box restarted at 07:08 UTC mid-run (closer's last three tools); `run_tools.sh` resumed them.
- **N-E7** (`results/e7-heldout.md`; frozen code re-hashed first, 0 mismatches; scored once with gtr-eval, ledger
  e3544-e3598). Onset F1 closer / september / boats, mean:
  - frozen primary vote5+filters 0.8917 / 0.9627 / 0.9374, **0.9306**;
  - roll fusion+filters 0.8893 / 0.9713 / 0.9425, **0.9343** (best row; frozen as a row, so not claimed as the winner);
  - gaps-paper alone 0.8812 / 0.9626 / 0.9420, 0.9286 (the best single tool); fl 0.9053; gaps 0.9139.
  - per-bar pick ORACLE 0.9334; union of the five finds 0.947 / 0.988 / 0.983 of the key.
  So both frozen combinations beat every single tool on the held-out mean (+0.002 and +0.006); the vote's gain lives on
  the steel song. Not checked by a second agent (budget).
- **Weekly limit:** LOOP read 0.85 at 06:51 UTC (0.72 at 05:02; about $30-35 per 1 % for both sessions), 12-15 % left
  until about 2026-12-02 11:00 UTC; both sessions leave at least 5 % for Aaron's other agents. This session runs no more
  agents now. The film (lane F) waits for the reset unless Aaron says otherwise; the blind Opus picks (N-E3) wait for his
  yes and the budget.

## 2026-12-07 15:20-16:10 UTC: resumed after the weekly reset; Aaron's answers

- Aaron, in this session's chat (2026-12-07): "Yes and yes and the usage reset" (to: write the draft post now; use the
  blind agent definition), then "okay, you have my permission to continue and push it live when done." That is his OK
  in his own words to publish this session's post when it is done. The blocked downloads (DiffRoll, D3RM, Harmonica,
  Guitab) were not approved: skipped, as recommended.
- Weekly window 0.18 used at 15:24 UTC (resets 2026-12-09 11:00 UTC). The box restarted; every file survived.
- **Blind harness proved:** a dummy `notes-blind` agent listed its tools as Bash, Read, Write, Edit, Glob, Grep (plus
  the hand-back), no web, agent, task or MCP tools, and stayed in `/home/user/e3/dummy/`. The session's old task list
  (four checker tasks, no key names) was deleted before any attempt.
- N-E3 harness being built (wf_6f7841fb-683, a builder and a checker): key-free inputs on the three 30 s segments,
  scorer, audit, file-access watch.
- **Draft post** AO-110 "Getting the notes played in a fingerstyle guitar video" in the `/home/user/land` worktree
  (branch `post/guitar-notes` from origin/main, `src/content/posts/guitar-notes-played.md`, draft, `npm run check`
  clean). Film and the N-E3 paragraph to come; LOOP planned a 12 to 15 minute film, this one aims the same.

## 2026-12-07 16:10-17:40 UTC: N-E3 done; film script reviewed; voice and kit under way

- **N-E3** (`results/e3-blind.md`): seven blind attempts, fresh `claude -p` sessions with the `notes-blind` definition
  and only the six tools, on the 8 hard windows per song (chosen from the lists alone). All audits clean; strace 0 hits.
  Opus 5.5 lost to the vote on the steel songs (capo -0.058 with pictures, -0.013 with residuals; standard -0.021 and
  +0.005) and gained on the nylon one (+0.009 pictures, +0.058 and +0.016 with residuals). Two runs of one arm differ by
  as much as the gain, so by the brief's rule "Opus picks" is not an app method: the user picks. Every attempt took 1 to
  3 minutes.
- **Film script** (`film/FILM-SCRIPT.md`, c680bb4a): written from the records, fact-checked (21 findings) and read as a
  viewer (37), 52 fixed in full; held-out song shown by counts only (option A: no note of the sold tab drawn or heard).
  The post draft got the eight edits the review listed.
- Workflow `notes-film-voice-kit` (wf_19a0ac96-f62): the narration (every line but ch06) and three new kit components
  (stacked rows, the haze view, the Noise2Fret trajectory view), each checked.

## 2026-12-07 17:40-23:30 UTC: the film made, checked twice, published as AO-111

- **Published.** AO-111 "Getting the notes played in a fingerstyle guitar video" is live at
  aaronorelup.com/ledger/guitar-notes-played/ (main b87a98b9, deployed 23:28 UTC), with the film (15:57, 11 chapters,
  captions in the player) at the top and the card's still and loop. The id: the hand-position post (LOOP) published as
  AO-110 at 19:40 UTC, first; this post claimed AO-111 with a text-only draft on main (f23eb79e) and the whole film was
  rendered again with the AO-111 mark. The post links the hand-position post where its hand window is used.
- **The film**: 11 chapters built with AO-082's kit, narrated (ElevenLabs "Mike", 68 lines), joined sample-exactly.
  Whole-film QC round 1 (picture, sound, story; `film/qc/FILM-QC-*.1.md`) found 3 BLOCKING (the post's 94.3, six
  chapter cards on screen 1.1-1.8 s, licence labels); all fixed chapter by chapter, each fix re-rendered and reviewed.
  Round 2 (`film/qc/FILM-QC-*.md`) confirmed every fix and found GuitarSet's licence on the credits and a post sentence on
  the nylon songs; both fixed. Three Little Boats' "CC BY 3.0" stays on screen: it is the attribution that footage's
  licence requires. The final check (`film/qc/FINAL-CHECK-*.md`) passed the film and found two post problems (the held-out
  tabs are not "mostly sold": only Closer's is; the cost split counted new film agents as research), both fixed.
- **The master** is `film/master_plain.py` (in the production folder, not in git): one plain gain and a peak limiter at
  48 kHz, -16.0 LUFS, -2.1 dBTP after the AAC 256k encode, LRA 5.1. The kit's loudnorm had fallen back to dynamic mode
  and swelled lines after quiet stretches by 2 to 4 dB; a 4x-oversampled limiter made the encode add an 11 ms burst.
- **Cost** (`costs.md`): 213 agents, 11.2 million output tokens, 2.5 billion cache reads, about $958 at list prices
  (film about $403), measured just before publishing; 5,894 ElevenLabs credits; no graphics card.
- **Filed**: studio library run 20261207-232700-vm-b9b797 (the film #108675, poster, card still and loop, stills sheet,
  narration); Projects page guitar-tab-app, work getting-the-notes-that-were-played, take first-take.
- Left as NITs: video bitrate peaks up to 10.9 Mbit/s over 2 s at 7:09 (EMBED's guide is about 6); the opening title
  card holds its headline 4 s (round 1 accepted it); narration wording NITs 6 and 7 (the voice was not re-recorded); the
  post's main read is about 1,400 words, a little over the deep-dive guide.
