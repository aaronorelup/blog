# NOTES round 2: state log

Plan: `PLAN.md`. Newest entry last.

## 2026-12-08 05:15-05:50 UTC: start

- Aaron's direction in this session's chat (quoted in PLAN.md): clean the audio of slaps and ringing, Opus with the
  pitfalls told in advance, the haze worked on properly (annealed, a length per note), aim for 95 to 98 on average,
  another post and film.
- The box restarted overnight; every working folder survived (/home/user/notes, /home/user/gtv, /home/user/gtr).
  Superseded film joins and render backups deleted (3.5 GB); 16 GB free.
- Claude weekly window 44 % used at 05:16 UTC; resets 2026-12-09 11:00 UTC. Experiments first, the film after the reset.
- **AO-112 claimed** on main as a text-only draft (6b148fba, `src/content/posts/guitar-notes-round-two.md`), so the id
  cannot collide as AO-110 did.
- Projects page: work "Getting every note, round two" (take #627), step "Notes round two: toward 95 to 98".
- Workflow `notes2-heldout-keys` (wf_4c36ad4e-da3): lane K, three new songs (slots steel / nylon / other, slugs h2-*).
- Workflow `notes2-design` (wf_09d874dc-dff): designs for lanes C, H, J, O with pilots, then BUILD.md and a critic.

## 2026-12-08 06:55-07:10 UTC: designs in, build launched

- Design workflow done (6 agents, 1.9 M subagent tokens, 90 min): `design-{C,H,J,O}.md`, `BUILD.md` (synthesis),
  `CRITIC.md` (32 changes applied, 10 open items). Pilot folders under `/home/user/notes/runs/round2/design-*/`.
- Pilot headlines: C: cleaned audio helps gaps-paper inside the vote (+0.005 to +0.022 on three slap-dense crops) and
  hurts fl; time-gated slap removal fails even with the key's taps. H: the annealed schedule spreads the decisions as
  Aaron asked but needs a real end-of-note rule; the fixed decay rings 1.24-1.48x too loud on standard. J: a per-note
  judge trained across songs does not beat the vote yet (+0.0006); its use is the doubt list. O: Opus must be right on
  more than 64 % of band notes to gain; round 1's comparable edits were right on 32 %.
- The lead's decisions on the critic's ten items are in `BUILD.md` (section before "Briefing a builder").
- Weekly window 48 % at 06:35 UTC. Build T0 about 07:10 UTC; due times in `BUILD.md` from T0.
- 07:00 UTC build launched (T0), six workflows, each unit a builder plus an independent checker; shared brief
  `/home/user/notes/runs/round2/BRIEF.md`, hand-off markers in `/home/user/notes/runs/round2/markers/`:
  `notes2-s0` wf_72884d67-3ff, `notes2-c` (C-A, C-C) wf_7177aa9b-580, `notes2-cb` wf_4cb8efc1-34f,
  `notes2-h` (H-A, H-B) wf_de670ad6-fe3, `notes2-j` (J-A, J-B, J-C) wf_5894719c-78d, `notes2-o` (O-A, O-K, O-B, O-C)
  wf_10867698-070. X (the pick and the freeze draft) is launched by the directing session once P2-P6 are in.

## 2026-12-08 09:05 UTC: checkpoint T+2:00

- Weekly window 60 % at 08:56 UTC (48 % at 06:35). No stop line crossed; no STOP file. Most of the rise is lane K's
  answer-key work (2.07 M output tokens over 18 agents); the five build workflows together about 1.4 M so far.
  Forecast to the freeze about 74 to 80 %, under `dev-84`. Next reading at 10:45.
- Markers due by now, all in and passed by their checkers: `s0-base`, `s0-all`, `c-views` (V1 to V4 and V0s), `ring`
  v1.1, `c-cols-v1` v1.1 (26 columns), `j-harness`. Early: `j-arms` passed, `o-harness` passed (O-K), `h-cols-v1`
  (H-A U3 v0) delivered, its checker running.
- First numbers: J's harness reproduces vote5+filters (mean 0.9166 by the CLI). H: the annealed schedule spreads the
  decisions (at most 10 % a step) and ranks better (AUC up on all six songs), and the per-note length rule (H2) takes
  ringing re-strikes from 595 back to 249, but H2 does not beat grid 2's crude gate (leave one song out 0.7629 against
  0.7736) and is level with round 1's haze; see `results/H-haze2.md`.
- Disk 9.1 GB free; running jobs C-A V4 gaps-paper, H-A checks, H-B priors. Nothing stuck in the gtr-run ledger.

## 2026-12-08 10:45 UTC: checkpoint T+3:45

- Weekly window 69 % at 10:44 UTC (60 % at 08:56): about 5 % an hour, even after lane K's main work ended. The window
  on this box from 08:56 to 10:45: 1.29 M output tokens, 25.8 M cache writes, 294 M cache reads; the burn follows the
  number of agents running and their context sizes more than their output. No line crossed, no STOP file.
- At this rate `dev-84` is crossed about 13:45 UTC, before P4 (14:30) and P6 (16:45). Priority when the window is
  short, in order: (1) lane O's Opus batches and P5/P6 (Aaron's ask), (2) P2/P3 (cleaning), (3) P4 (haze v2),
  (4) X and the freeze draft. Arm A3 is cut unless the window is under 75 % when A2 ends (E1). Lane R and the
  held-out runs wait for the reset (2026-12-09 11:00 UTC) if needed; the freeze is committed before any h2 run either
  way. The post and film were already after the reset.
- Markers: `c-screen` 10:13 (due 10:15), `cands-v2` 10:30 (due 10:45), `c-cols-v2` 10:33 passed, `h-cols-v2a` 10:32,
  `h-cols-v2` 10:33 passed, `h-cols-v1` passed at 09:43 after one fix round (failed at 09:09, two items). `c-v5` due
  11:00. Checks of `c-screen` and `cands-v2` running.
- Lane K: all three keys built, checked, repaired and audited (workflow wf_4c36ad4e-da3, 21 agents, 8.3 M subagent
  tokens). Audits: h2-rise and h2-footprints fit for scoring with text fixes (h2-footprints' record named notes; it
  is held back until fixed); h2-hurt fails item 4 (two added notes not in the recording, to delete). Finishing
  workflow `notes2-k-finish` (wf_566e9229-11b): a fixer and an independent verifier per song, and the A7 training-set
  check. The h2 records are committed only after their verifier passes.
- Disk 9.5 GB free. Ledger: nothing stuck.

## 2026-12-08 11:25 UTC: lane K finished

- Workflow `notes2-k-finish` (wf_566e9229-11b, 7 agents, 2.1 M subagent tokens): each audit applied by a fixer and
  passed by an independent verifier on the first round. Final keys (SHA-256): h2-rise e8021e842479... (640 notes;
  text-only changes; primary key, the without-roll-doubts variant d8e1082868be... (636) is the sensitivity row),
  h2-footprints 4ebbd9bb0bd3... (278; records only; note content moved off git), h2-hurt 7622ebed1025... (335; two
  added notes not in the recording deleted, one ghost note to conf tab; boats' key confirmed untouched).
- A7 (`notes/heldout/h2-trainsets.md`): none of h2-rise, h2-footprints, h2-hurt or closer is in a public training
  list of any tool round 2 scores (GAPS, the Leduc set, GuitarSet, Slakh, MAESTRO, MedleyDB-Pitch, MusicNet and
  others). h2-footprints is Evan Handyside's own piece, not Shorter's standard, and was posted after every tool.
- The h2 records are committed now; experiment lanes still never open them before the freeze.

## 2026-12-08 11:35 UTC: C-B done, P4 in early

- C-B (wf_4cb8efc1-34f) finished, every item passed by its checker: `ring` v1.1, `c-cols-v1` v1.2, `c-cols-v2` v2.1
  (8,615 rows, 74 columns; v2's 64 columns unchanged cell for cell). No V6: ring-subtracted audio as a model input
  loses found notes on two of three pilot crops. Key-side AUCs (record only): view means beat the recording (gaps
  0.804 against 0.792, gaps-paper 0.777 against 0.760; five songs of six), the delayed control V0s is flat (0.757);
  fl's rise from the recording to its cleaned views is the strongest new signal (0.62 on all six songs).
- Lead's decision: no column file v2.2 for V5 (Demucs). `c-v5` was only starting at 11:20; J's `j-for-o` (12:15) and
  lane O already build on v2.1, and a late change of inputs would cost a re-run and its check. C-C uses V5's tool
  runs directly in P2/P3 if `c-v5` is in by its own due time.
- Lane H's `H.csv` is on cands v2 for all six songs.
- `p4` marker at 11:04 (due 14:30): P4, the haze v2 refiner, nested LOSO mean 0.916526 against vote5+filters
  0.916510. Not eligible (needs 0.9224). Its checker runs next.

## 2026-12-08 12:00 UTC: lane H finished; lane O's audit fixed and its runner restarted

- Lane H (wf_de670ad6-fe3, 6 agents, 2.05 M subagent tokens) finished; `p4` v2 passed its checker at 11:46 (v1 failed
  one item, a miscount of key notes no tool has, fixed in the record; P4's lists unchanged). P4 nested LOSO 0.916526
  against vote5+filters 0.916510: equal to the vote on five songs, two notes added on closer (one right). Not
  eligible. The best option per song (oracle) beats the vote by only +0.0005 to +0.0034. Of the 179 key notes no
  tool has (10/68/31/61/5/4), every arm with the dev24 prior finds 0; arms without it find 3 to 8 among many wrong
  adds. H0 reproduces round 1 exactly on round 1's inputs; cents from the audio adds +0.0063 on tuning.
- Lane O: the runner reported that the boats cost check (M r1 b1: 406 s, $1.75, strace 0) was audited VOID only by a
  false positive: an ellipsis Opus wrote in LEARNED.md ("44.93, 45.52, ..., 49.04") read as `..`, resolved to
  /home/user/o2. Left alone, every batch with an ellipsis would be void and its LEARNED.md not carried. The lead
  stopped the O workflow (no batch was running), fixed `audit_o.py` (one regex: `..` followed by `.` is text;
  SHA-256 d9dbd796... to 4ca30ebb...), added seven tests (19 of 19 pass; the O-K-passed audit fails exactly the four
  ellipsis tests), re-audited boats b1 (CLEAN, 0 violations), wrote marker `o-audit-fix`, and resumed the workflow
  from cache (O-A, O-K replayed) with a new O-B brief: check the fix, keep boats b1, four sessions at a time, record
  the deviation; O-C's checker re-checks the fix. Known gap kept as it was: relative paths with an inner `..` are
  not resolved by the pattern audit; the strace guard covers them.

## 2026-12-08 12:20 UTC: checkpoint T+5:15

- Weekly window 77 % at 12:04 UTC (`allowed_warning`, past 75 %): about 6 % an hour. Lead's changes (BUILD.md, before
  "The stop file"): Opus batches first and stopped only at `all-88` (no `opus-85`); A3 cut (marker `a3-cut`); X, the
  freeze, the held-out runs and lane R after the reset (2026-12-09 11:00 UTC). Builders already running (C-C, J-C)
  finish and are checked.
- Markers since 10:45, all passed: `c-screen` (11:49), `c-v5` (11:49), `c-views` re-check, `cands-v2`, `j-for-o`
  (11:29), `p5` (11:29), `p4` v2. `p2`, `p3` in at 11:57, check running.
- Lane O: O-B's check failed the lead's audit fix v1 (11:50): the lookahead let a dot-run folder climb out
  (`.../../../o2-x/answer.json`), and a relative climb with an inner `..` (`x/../../o2-x`) was caught by neither
  version nor by strace (its hits grep matches absolute paths only). Fix v2 (marker `o-audit-fix` v2, 12:16): O-B's
  candidate regex (the whole dot run resolved against the folder) and a new rule resolving every relative token with
  an inner `..`; 30 of 30 tests; on every real transcript (round 1's nine and boats b1) old and new agree except two
  VOID to CLEAN, both voided only by an ellipsis (round 1's n3-standard-res-1 among them); none newly VOID. No Opus
  batch has run since boats b1; O-B checks v2 before its first batch.
- Disk 8.6 GB free.

## 2026-12-08 12:50 UTC: lane C finished

- Correction to the 09:05 entry: `c-views` had no checker pass then; C-A's checker passed `c-views`, `c-screen` and
  `c-v5` at 12:12.
- Lane C (wf_7177aa9b-580, 4 agents, 1.26 M subagent tokens): C-A (views V0s, V1-V4, V5 Demucs; 108 tool outputs;
  `c-screen` and `c-v5` late, 10:58 and 11:49) and C-C passed their checkers (`p2`, `p3` v2 checked 12:43).
- P2 (vote5+filters, each tool's input chosen leave-one-song-out): nested mean 0.9167 (+0.0002 over P0, -0.0007
  under P1; 3 songs up, 3 down). Not eligible. dev24 guard passes. P3 (fusion on the chosen view means): 0.9157, and
  fails the dev24 guard (fusion -0.0051).
- Aaron's question (cleaning before the guitar models): it helps some tools alone (gaps on V4 +0.0066 against its
  control -0.0003; gaps-paper only as an extra look averaged with the recording, +0.0033; fl V0+V3 +0.0083 on all six
  songs, no control run; Basic Pitch +0.02 to +0.03), hurts Transkun on V3 (-0.0203), and inside the vote it hardly
  moves anything: the switches chosen on five songs gain +0.0014 on them and about 0 on the sixth. From P0 to P2 it
  finds 11 more notes (missed at slaps 115 to 100) and invents 11 more (slap ghosts 105 to 116).

## 2026-12-08 12:45 UTC: Opus batches running; audit v3

- O-B passed audit fix v2 at 12:19 and started the batches: 18 attempt folders by 12:40 (M r1 on capo, tuning,
  standard, closer, september; A0 begun), four at a time. Audits under v2: 13 of 14 CLEAN.
- O-B's request (12:34): closer M r1 b2 was VOID only because the claude CLI saved a 43 KB tool output of that very
  session to `/root/.claude/projects/<attempt slug>/<its session id>/tool-results/` and the model Read it. Lead's
  fix v3 (marker `o-audit-fix` v3, 12:44): that exact file, Read only, own session id, counts as inside; everything
  else under `/root/.claude` stays VOID. 38 of 38 tests. On all 28 real transcripts, none newly VOID; closer b2
  CLEAN under v3. O-B re-audits every batch under v3. The LEARNED.md leak scan is unchanged: closer b1's notes were
  not carried because they used the words "Key" (the musical key) and "truth".

## 2026-12-08 12:55 UTC: lane J finished

- Lane J (wf_5894719c-78d, 6 agents, 1.92 M subagent tokens): J-A, J-B, J-C each passed their checker
  (`j-results.checked` about 12:50). cands v2: 8,615 rows, recall 0.9664 (v1 0.9628), ceiling F1 0.9827.
- P5 (J-for-O): 0.9166, +0.0001 over P0, -0.0008 under P1; not eligible. Best mean of any lane J pipeline: J3-free
  0.9194 (+0.0029 over P0, +0.0020 over P1, beats P1 on 4 songs), under the +0.005 bar. Frozen model J1r.
- J-R, the recall-first row Aaron's "no missing notes" asks for: recall 0.9503, precision 0.7235, F1 0.8186; it saves
  194 missed notes for 1,359 more invented (about 7 wrong notes per note saved).
- Where the remaining errors are (P5's waterfall): 0.9166; every timing pair fixed 0.9310; no invented note at a
  slap 0.9401; no invented note at all 0.9574. 145 key notes have no candidate (71 of them have a same-pitch
  candidate 50-150 ms away).
- Options for the person (review curves, key standing in for the person): checking the first 2 / 5 / 10 / 20 % of
  notes in the judge's order gives 0.9220 / 0.9283 / 0.9352 / 0.9449 (random order 0.9169 / 0.9176 / 0.9195 /
  0.9218). In the first 20 % of spots, a one-candidate spot's keep-or-drop always covers the answer; spots with
  several candidates have the right one among the first 1 / 2 / 3 options 0.667 / 0.902 / 0.957.

## 2026-12-08 13:05 UTC: checkpoint T+6:00

- Weekly window 81 % at 12:59 UTC (80 % at 12:44): about 4.4 % an hour now that only lane O works. Forecast:
  `dev-84` about 13:40 (no development unit is running then), `all-88` about 14:35. Batches cut by `all-88` run after
  the reset, before the freeze.
- Lane O: O-B passed audit v3 at 12:51. 33 attempt folders at 13:00 (M r1 on all six songs, A0 on all six, M r2
  begun); cost per batch from the transcripts $0.54 to $2.31. Every batch under the 6-dollar cap.
- Disk: the file-access watch writes 50 to 80 MB of log per batch (1.3 GB in /home/user/o2-guard so far); free space
  fell from 8.6 to 7.0 GB in 45 minutes. The lead deleted an unused 8.3 GB clone of the OMAPS piano dataset in its
  own scratchpad (nothing in round 2 refers to it): 16 GB free.

## 2026-12-08 13:50 UTC: checkpoint T+6:45

- Weekly window 83 % at 13:45 UTC (82 % at 13:17): about 2 % an hour. No line crossed.
- Lane O: 70 attempt folders: M r1, r2, r3 nearly complete on all six songs, A0 complete, A2 begun (A3 cut). 66
  finished batches cost $93.14 (from the transcripts). Audits at run time: 64 CLEAN, 2 VOID (boats r1 b1 and closer
  r1 b2, both cleared by the lead's audit v2 and v3 and admitted).
- O-B's request (2) at 13:13: strace's default 32-character string limit cut an argv string (`python3 .../mk.py
  /home/user/o2/o2-M-standard-r2-b2` logged as `"/home/user/o2/o2-M-standard-r2-b"...`), so run_o.sh's own-folder
  exemption missed it and the batch was not kept. The lead checked the trace: strace prints file names in full, and
  all 40,235 openat lines of that batch stay inside its own folder. Lead's ruling (marker `o-strace-ruling`): a cut
  execve argv string that is a prefix of the attempt's own folder, with the audit CLEAN and no opened path outside
  the folder, is not a hit; run_o.sh unchanged. Only ids longer than 18 characters can be hit this way.
- Disk 14 GB free.

## 2026-12-08 14:35 UTC: lane O finished; every development lane done; STOP dev-84

- Lane O (wf_10867698-070): O-B ran all planned batches: 81 batches, all kept after the lead's audit v2 and v3 and
  the strace ruling (81 of 81 CLEAN under v3, 0 hits under the ruling), $114.33 at list prices (design estimate
  $115-135). A3 cut. Every unit passed its checker (`p6.checked` 14:27).
- P6 (P5 plus Opus's decisions on the 776 doubtful notes, rule chosen leave-one-song-out: override 0.2-0.6 on every
  song): **0.9205** (capo 0.9507, tuning 0.8329, standard 0.9281, closer 0.8976, september 0.9725, boats 0.9412;
  e5364-e5369). The best nested mean of round 2: +0.0039 over P5, +0.0031 over P1, beats P1 on 4 of 6 songs; not
  eligible (needs +0.005). Invents 303 (P5 291), misses 361 (P5 394). Repeats' range under the rule 0.0006.
- Opus against the judge on the same doubtful notes: 0.7101 against 0.6817 right (McNemar p 0.109); inside
  0.2-0.6 0.7158 against 0.6674 (p 0.047); on capo the other way (0.6533 against 0.8000). Brier 0.1903 against
  0.2179. "The pitfalls checklist helps" is not shown: A0 (no checklist) 0.7213 on the core band, above every M
  repeat (0.6956 / 0.6838 / 0.7026). A2 (judge's probability hidden) 0.6440, level with the judge. Options: one
  candidate spots right at the first / second option 0.727 / 0.994; several candidates 0.447 / 0.663 / 0.812 at 1/2/3.
- Every development lane is done (C, H, J, O); no round 2 pipeline is eligible under BUILD.md's rule, so the pick
  rule falls back to P1 unless X finds otherwise. X, the freeze, the held-out runs and lane R start after the reset
  (2026-12-09 11:00 UTC); remove the STOP file then.
- Weekly window 85 % at 14:26 UTC: `dev-84` crossed; STOP written (`dev-84`). Nothing is running.

## 2026-12-08 15:55 UTC: Aaron raises the limit to 98 %

- Aaron (about 15:50 UTC) allowed the round to go on up to 98 % of the weekly window. The STOP file (`dev-84`) is
  removed; the directing session writes `all-96` at 96 % (BUILD.md, "Aaron's word"). Estimate: X and the freeze about
  3 %, the held-out runs with P6 about 6 to 8 %; lane R's runs and the post and film after the reset if needed.
- Workflow `notes2-x` (wf_60e1a194-9e8): X (pick, table, frozen versions, the draft `frozen-rules-2.json`,
  `run_heldout.sh`, lane O's held-out brief) and R-prep (lane R's `degrade.py` and `recipes.json`, frozen now and not
  tuned on any result), each with an independent checker. The directing session lands the freeze on origin/main after
  X-K passes, then the held-out runs start.

## 2026-12-08 16:55 UTC: the freeze is on main; held-out runs launched

- X (wf_60e1a194-9e8, 6 agents, 1.38 M subagent tokens): R-prep passed its checker (`r-recipes.checked` 16:21);
  X failed its first check (two fitted templates P4 reads and the rule text not listed), fixed, passed
  (`x-pick.checked` v2). **The pick is P1 (fusion+filters)**: no round 2 pipeline is eligible; the rule's own LOSO
  number chooses P1 on all six folds, 0.9174. Fallback P1.
- The lead checked the draft (scan clean, 25 random files' SHA-256 equal, BUILD.md SHA-256 equal) and landed it:
  `docs/guitar-tab-research/notes/round2/frozen-rules-2.json` on origin/main, commit cc7a2f08 at 16:46:44 UTC
  (`npm run check` 0 errors, build, 475 tests pass); version.json shows cc7a2f0 on main at 16:49. `r2lib.guard_slug`
  now allows h2-* slugs. A copy is on this branch beside the round's records.
- Workflow `notes2-heldout` (wf_485e9dc2-dba): the HO runner makes every no-Opus list per song from X/frozen
  (key-free), the O runner makes P6 (M three times, audit v3, strace ruling, rule 0.2-0.6 / 0.5) as each song's lists
  land, then one scoring pass and an independent checker. Weekly window 86 % at 16:39 UTC; `all-96` at 96 %.

## 2026-12-08 17:00 UTC: ruling on P6 for the held-out songs

- The held-out O runner found (16:55, before running anything on an h2 song) that the frozen lane O harness accepts
  only the six development songs: `stage_o.sh` refuses any other slug and `build_o.py`'s key-free audit hook allows
  only the six songs' files. As frozen, P6 could not run on a held-out song; X's checker had tested the procedure on
  boats only. Default would have been the frozen fallback, P6 = P5.
- Lead's ruling (marker `ho-p6-ruling`, "shim"): run P6 with Opus through glue only: a shim that adds the slug to
  `build_o.py`'s allowlist (olib.SONGS stays six, band.json and key/letters.json byte-identical), and copies of
  `run_o.sh` and `stage_o.sh` with three changes (admit the three h2 slugs, call the copy, stop on `all-96`). No
  method, setting or threshold changes; recorded with diffs and SHA-256 before the first batch as a deviation found
  after the freeze and before any held-out score was seen; the HO checker verifies it. Caveat kept as on the
  development songs: attempt folder ids carry the slug (Hurt is a well-known song).
- 17:05 UTC: the held-out O runner applied the shim with exactly the three changes, and set a default the lead lets
  stand (no `ho-p6-ruling.2`): held-out ids are 21-24 characters, so a cut-argv strace hit can occur; a batch admitted
  under `o-strace-ruling` (all four conditions, by code) enters P6's combination of the three repeats, while each
  repeat's own score stays as `run_o.sh` made it (not rescored, as "scored once" requires); the record names any such
  batch. Admission is decided from the strace and the audit, never from a score.

## 2026-12-08 17:40 UTC: held-out checkpoint

- Weekly window 87 % at 17:37 UTC (86 % at 16:39). No line crossed.
- HO runner: `ho-lists-h2-rise` at 17:29; h2-footprints' tools and views running (r2138-r2144, all exit 0). Its glue
  (`HO/glue/gluelib.py`): four frozen files (lane C's `views.py`, `post_tool.py`, `cclib.py`, shared `ring.py`)
  refuse every h2-* slug unconditionally, beside the freeze's guard; the glue runs each frozen file from X/frozen after
  checking its SHA-256 against frozen-rules-2.json and replaces only those four `raise SystemExit` lines by a call to
  the frozen `r2lib.guard_slug` (same line count). No method, setting or threshold changes. Same kind of deviation as
  lane O's shim (ruling `ho-p6-ruling`): found after the freeze, before any held-out score; the HO checker verifies it.
- P6: the O runner's shim is recorded in `results/heldout.md` part 2 before any batch; three h2-rise batches started,
  none finished yet. Disk 13 GB free.

## 2026-12-08 18:25 UTC: held-out checkpoint

- Weekly window 88 % at 18:17 UTC. No line crossed.
- Lists: `ho-lists-h2-rise` 17:29, `ho-lists-h2-footprints` 17:58, `ho-lists-h2-hurt` 18:17 (64 HO jobs since 17:40,
  all exit 0). P6: `ho-p6-h2-rise` 17:48, `ho-p6-h2-footprints` 18:04; h2-hurt's three repeats running. 17 held-out
  Opus batches finished, all CLEAN under audit v3, $19.89. Nothing scored yet except each repeat by run_o.sh.
- Disk 13 GB free.

## 2026-12-08 18:55 UTC: the held-out songs are scored

- Workflow `notes2-heldout` (wf_485e9dc2-dba, 4 agents, 1.26 M subagent tokens) finished; `ho-scores.checked` (all seven
  items pass). Lists: 19 per song from X/frozen plus P6; 79.3 slot-minutes; P6 18 Opus batches, all kept, $20.10.
- **The pick (P1, fusion+filters, named in advance): 0.9516** on the three new songs (h2-rise 0.9367, h2-footprints
  0.9751, h2-hurt 0.9431; e5415, e5458, e5478); P 0.9453, R 0.9581, 77 invented and 57 missed of 1,253 key notes.
  On h2-rise's without-roll-doubts key 0.9350 (mean 0.9511). Pick minus P0 +0.0050 [-0.0013, +0.0109].
- **P6 (Opus): 0.9472**, 0.0045 under the pick [-0.0102, +0.0007], level with P5 (0.9475). On the doubtful band Opus
  was right 0.630 against the judge's 0.640 (n 189, p 0.88); on development it was 0.710 against 0.682. Opus's edge
  did not carry to new songs.
- Every row except Basic Pitch scored higher on the new songs than on development (P1 0.9174 to 0.9516), as in round 1
  (0.9005 to 0.9343): these songs are easier; the order changed (P6 led P1 on development, trails here).
- ORACLE (the key stands in for a person): candidates' ceiling 0.9926; checking 10 % / 20 % of notes in the judge's
  doubt order lifts P5 from 0.9475 to 0.9665 / 0.9738 (Opus's order on P6: 0.9677 / 0.9740; random at 20 % about 0.951).
- The directing session added the checker's four notes to `results/heldout.md`. Next: lane R if the window allows,
  then the post and film.

## 2026-12-08 19:35 UTC: lane R checkpoint

- The session's rate-limit event at 19:23 UTC reads the weekly window at 0 % ("allowed", no warning), resets
  2026-12-09 11:00 UTC as before; 88 % was read at 18:17. Recorded as read; the next readings will show whether the
  window was reset early.
- Lane R (wf_4d18b9ed-b11): R0 done on all three songs (samples equal to the input; its lists are checked against the
  held-out lists by the checker), R1 running; 45 jobs, all exit 0. Disk 12 GB free.

## 2026-12-08 19:40 UTC: Aaron reset the weekly limit; the app build session starts

- Aaron reset his weekly Claude limit (about 19:35 UTC; the 19:23 reading of 0 % was this) and asked for the guitar tab
  app to be built and deployed live on aaronorelup.com before the window resets naturally (about 4 a.m. CT), by a
  sub-session on Fable 5.2 (effort xhigh) using Opus 5.5 subagents, with a Command Center project and review harness as
  the only channel for anything that needs him.
- Handoff bundle (the picked pipeline P1, the three Riley checkpoints, the model code, the frozen round-2 folder, the env
  list, `P1-RUN.md`) uploaded to R2: `handoff/guitar-tab-app/2026-12-08/notes-p1-bundle.tar.gz` (273 MB, SHA-256
  4f733c6b...).
- Build session: session_01UUo1x1dKLhiHACQ3J9wyop ("Guitar tab app v1: build and deploy live"), source this repo's
  research/guitar-notes branch, brief with Aaron's requirements (solo fingerstyle video to the tab actually played,
  tuning/capo form, edit and re-layout, doubt-ordered review, a corrected steady-tempo version, honest failure display,
  in-app feedback with screenshots, accounts with per-account limits and no IPs, invite-only first, users own their
  work with a development licence and an opt-in to showcase, pay-as-you-go compute, never the Claude subscription).
- This session keeps round 2: lane R, then the AO-112 post and film, now that the window allows them today.

## 2026-12-08 20:25 UTC: the window really reset; the post starts

- Weekly window 1 % at 19:42, 2 % at 19:57, 3 % at 20:13 UTC (resets 2026-12-09 11:00 UTC): Aaron's reset is real, so
  the post and film need not wait for tomorrow. The app build session (Aaron's priority) shares the window; this
  session keeps its own use lean.
- Lane R: R0, R1, R4, R5 done on all three songs, R7 running, R9 last; 107 jobs, all exit 0.
- Workflow `notes2-post` (wf_0737ab8c-155): AO-112 written in the landing clone (branch post/ao112-round2 from main),
  an independent fact-check of every number against these records and a WRITING.md reading, fix rounds; draft: true.
  The worse-audio section waits for `r-runs.checked`; the film slot stays a placeholder until the film exists.

## 2026-12-08 20:50 UTC: lane R finished (worse recordings)

- Lane R (wf_4d18b9ed-b11, 2 agents, 0.52 M subagent tokens): core recipes R0, R1, R4, R5, R7, R9 on the three
  held-out songs, 146 runs (110.4 slot-minutes), every list scored once (e5498-e5527); `r-runs.checked` (seven items
  pass; R0 byte-identical to the held-out lists; R9 remade twice equal, lag 0). Non-core R2, R3, R6, R8 not run.
- The pick (P1) on worse copies, three-song mean (drop from 0.9516): MP3 64k 0.9541 (+0.0024), small room 0.9433
  (-0.0084), pink noise 20 dB 0.9333 (-0.0183), phone video (room + noise + MP3) 0.9160 (-0.0357), narrowband phone line
  0.9110 (-0.0407). Mean over the five 0.9315. P1 stays ahead of P0 on four of five. Missed notes carry the drop
  (recall -0.047 to -0.072 on noise, phone line, phone video); invented notes grow only on the phone line (octave and
  ring) and in the small room (slaps).

## 2026-12-08 21:05 UTC: checkpoint

- Lane R done (entry above). The post workflow and the film-plan workflow are running.
- App build session (session_01UUo1x1dKLhiHACQ3J9wyop): running, its work filed as guitar-tab-app / the-app (take #633),
  $81.5 at list prices by 20:59, porting the note finder. Asked it for its review harness link for Aaron.

## 2026-12-08 21:30 UTC: Aaron's OK to publish AO-112

- Aaron, about 21:28 UTC, gave his OK to publish AO-112 (and said such posts are pre-approved). So AO-112 is published (draft: false) once its fact-check and reading pass, and the film is added to it when
  it is done (voice, render and checks proceed without a stop for review). Anything for him to look at goes on the
  Projects page (guitar-tab-app, work getting-every-note-round-two, take #627).

## 2026-12-08 21:40 UTC: the film's plan and script done; production started

- Workflow `notes2-film-plan` (wf_6d1bd961-87d, 7 agents, 2.23 M subagent tokens): `FILM-PLAN-2.md` (9 chapters, about
  9:14, 775 words, three small new kit items) and `FILM-SCRIPT-2.md` (three fact-check rounds, 14 errors fixed; the
  last round left six small fixes, applied first in production). The lead took the plan's defaults on its twelve
  decisions (Footprints a card only; Rise and Hurt 4 s with credits; ch02 Steal My Girl 30.5-35.1 s; two decimals for
  development numbers; no costs on screen).
- Workflow `notes2-film-make` (wf_3d7f8fb8-d8c): script fixes, kit items and narration, nine chapters built and
  rendered each with its own verifier, join and master, whole-film QC on three lenses with fix rounds, web files and
  the final check. Aaron asked for the post's link when it is live and a notice when the film is.

## 2026-12-08 21:40 UTC: a new study, tabs from the video alone

- Aaron asked (about 21:35 UTC) for a new session, Opus 5.5 xhigh, to test how much tab information a silent video
  gives, spoon-feeding information rung by rung and scoring each rung in ways that show shifted-but-impressive work
  (string and fret accuracy, error histograms, shift-invariant scores, hand position, technique), and whether video
  helps the audio pipeline (string and fret choice beyond a pitch-only layout, technique flags such as right-hand taps
  and the left hand over the fretboard).
- Handoff in R2: `handoff/video-tab/2026-12-08/` (740 MB): the six development songs' cropped videos with the audio
  stream removed (the crops cut away the players' on-screen tabs), their keys (string and fret), the audio pipeline's
  note lists for the later rungs, setups. The three h2 songs are held back as that study's own final test.
- Session: session_01UUo1x3CWAMqcCAuseQuMWJ ("Tabs from the video alone"), records on a new branch research/video-only.

## 2026-12-08 22:00 UTC: AO-112 is live

- Workflow `notes2-post` (wf_0737ab8c-155, 9 agents, 2.75 M subagent tokens): written, three fact-check and reading
  rounds; the lead fixed the last round's 7 fact and 12 reading items (among them: the judge's row stated as a tie, the
  gap a person's check closes stated as two fifths and three fifths, the false-alarm sessions "at first thrown out and
  then kept", the filters explained once, the research link narrowed to round2/results/) and added two bar charts.
- Published on Aaron's OK: main ffa257ae, deployed 21:56 UTC (version.json shows it; /ledger/guitar-notes-round-two/
  answers 200). `npm run check` 0 errors (--strict on the post 0), build, 475 tests pass; e2e post, cards and ledger
  specs: desktop all pass (33), the phone projects cannot launch on this box (its browser build is missing), as before.
- Not yet in the post: the film (in production), the card's picture and loop (from the film), credits.cost (measured
  with the film, as round 1's costs.md).

## 2026-12-08 23:27 UTC: held-out songs handed to the video-only study

- The video-only study (its own session, branch research/video-only) froze its methods at 831c2a52 (pushed 23:24:20
  UTC) and asked for the three held-out songs. The lead checked the commit on origin before answering.
- Handed over in R2 (private), `handoff/video-tab/2026-12-08-heldout/`, 28 files, 397.5 MiB, rclone check 0
  differences: per song the silent cut the round-2 tools got (frames checked: no tab, title or caption), the keys the
  held-out scores of record used (hashes equal) plus h2-rise's variant-fold key, P1 (byte-equal to the list of record)
  and the five raw single-tool lists from the frozen held-out run, and the setups from the lane K records. Nothing of it
  in git.

## 2026-12-09 02:20 UTC: the film is live

- The round-2 film (9:12, nine chapters, captions) passed its per-chapter checks and the whole-film picture, sound and
  story checks with no blocking finding, and is at the top of AO-112 (main 55e565a6, version.json confirmed).
- Before landing: an independent review fixed the film sentence (the judge's notes are never played) and three alt texts;
  three narration moments were transcribed again with four methods and no word is missing (1:46.8 "its slaps" is the
  one worth a listen); the round's cost was measured and recounted independently to the cent (`costs.md`).
- AO-112's "What it cost" section and credits now carry the measured figures: about $1,300 at list prices, the film $255.
