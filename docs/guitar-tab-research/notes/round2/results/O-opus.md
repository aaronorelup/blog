# NOTES round 2, lane O: Opus with the checklist (records)

## Part 1: the harness (unit O-A, builder's record)

Unit O-A of `../BUILD.md`, built 2026-12-08 07:00-08:25 UTC by the O-A builder, on lane J's design pilot (arm
hgbs_small, its leave-one-song-out probabilities and thresholds, `design-J/out/<S>/`), as BUILD.md's hand-off table
says until J-for-O exists. Everything lives in `/home/user/notes/runs/round2/O/` (`README.md` there lists every file
and the rebuild and run commands). **No Opus attempt was run** and nothing with Opus in it was scored. No `h2-*` file
was listed, opened or run; every script calls `r2lib.guard_slug` and the staging script refuses an `h2-*` slug (tested).
Marker: `o-harness`.

### Runs (gtr-run lane notes2/O)

| run | what | cores | wall s |
|---|---|---|---|
| r1809 | `build_o.py feats`, boats, into scratch (debug) | 2 | 26.8 |
| r1817 | `feats`, six songs, under strace (superseded: onsets and p written to 3 decimals) | 2 | 195.7 |
| r1822 | `feats`, six songs, under strace (superseded: ring step before the slope limit) | 2 | 144.1 |
| r1833 | `render` debug, boats (failed at once: scratch lacked the other songs' tables) | nolock | 0.1 |
| r1834 | `render` debug, boats, arms M and A2, into scratch | nolock | 25.4 |
| r1854 | **`feats`, six songs, under strace** (the inputs of record) | 2 | 191.3 |
| r1859 | **`render`, six songs, five arms, under strace** (the inputs of record) | 2 | 855.9 |

Slot time: 23.6 slot-minutes (plus 0.4 without a slot), against 20 for builder and checker together: 18 % over, under
the line of 30. The render is the cost (about 1,390 spot pictures at 0.6 s under strace). O-K's byte-identical rebuild
should cover one or two songs (boats: about 1.5 slot-minutes for both stages), not six.

### What an attempt gets

Per song and arm, batch folders `inputs/<S>/<arm>/b<n>/` (TASK.md, `song/` facts, overview, every candidate, hits,
partial levels, clear examples; `spots/` table and pictures; `audio/batch.wav`; `tools/`), a manifest per batch
(`b<n>.manifest.json`, sha256 of every file; index `inputs/MANIFESTS.json`, sha256 `65e8acad...10ad`) and
`batches.json`. Band, then doubtful candidates / spots / batches:

| song | M (0.2-0.8) | A0 | A2 | A3 | A1 (0.3-0.7) |
|---|---|---|---|---|---|
| capo | 97 / 87 / 3 | 60 / 53 / 2 | 60 / 53 / 2 | 60 / 53 / 2 | 60 / 53 / 2 |
| tuning | 135 / 129 / 4 | 78 / 77 / 2 | same | same | same |
| standard | 170 / 123 / 4 | 97 / 81 / 3 | same | same | same |
| closer | 267 / 209 / 6 | 146 / 130 / 4 | same | same | same |
| september | 46 / 45 / 2 | 21 / 20 / 1 | same | same | same |
| boats | 37 / 34 / 1 | 20 / 19 / 1 | same | same | same |
| six songs | 752 / 627 / 20 | 422 / 380 / 13 | | | |

The band holds 752 candidates, under the lead's cap of 978 (decision 3; `inputs/band.json`); the counts equal design
O's P1 (752 candidates, 627 spots, 20 batches). 72 batch folders, 371 MB. Arms: M = checklist, the judge's
probability, pictures, `LEARNED.md` carried; A0 = no checklist (84 lines of task against M's 140); A2 = the judge's
probability and decision hidden (notes of three lists or more stand in as the sure notes; the clear examples stay,
without p); A3 = M on the core band, no carry-over (run_o.sh never carries for A3); A1 = no pictures.

### Key-free build

- **strace** (`inputs/build-opens-feats.strace.json`, `inputs/build-opens-render.strace.json`): under /home/user the
  feats stage opened the six mono WAVs, lane J's pilot features and probabilities (12 files), S0's facts and hits,
  S0's shared bin, lane O's bin and tools and `key/letters.json` (written): 36 paths, none flagged. The render opened
  the six `key/brief/<S>.json`, the template, the tools, S0's hits and bin: 24 paths, none flagged. No key, score or
  label file. The audit hook's own lists: `inputs/<S>/build-opens-*.json`.
- **Leak scan** (`bin/leakscan_o.py`, round 1's words plus brief, cand_id and the lane names): 0 hits on all 72 folders.
- **Brief, leave one song out** (`bin/brief_numbers.py --selftest S`): with S's key changed (every third note dropped,
  onsets +0.2 s, every other pitch +1), S's brief is byte-identical (capo `ea8bd41f...7270`, boats `c90c3fd6...b584`)
  and another song's brief changes. Every brief is built from the other five songs and round 1's attempts on them.
- **The template** (`bin/TASK.template.md`, sha256 `35ea9548...`) holds no number derived from a key: every such number
  is a field filled from `key/brief/<S>.json`. `bin/TASK.digits.json` accounts for every number in it (rule
  constants, partial numbers, the answer-format example marked as invented, the brief fields).

### The brief numbers (six-song span of what the tasks say)

From the other five songs' band candidates; each task gives its own song's range and count.

| sign | share played, range over the other songs (5 or more such notes) |
|---|---|
| a hit within 60 ms | 7-9 to 54-68 in 100 |
| the same pitch still ringing | 11-28 to 46 in 100 |
| 12, 19 or 24 above a sounding note, or 12 below | 35-47 to 58-71 in 100 |
| one list only | 0 in 100 (13 to 19 such notes, pooled) |
| three lists or more | 28-54 to 61-81 in 100 |
| a rise of 12 dB or more at the fundamental | 20-42 to 63-76 in 100 |
| lane J right in the band | 54-62 to 68-70 in 100 |
| a quarter of the played band notes sat more than | 25-28 dB under the song's loudest moment |

Item 3's figure is the best single list's (gaps-paper's) invented notes that sit 12, 19 or 24 above a sounding key
note or 12 below one, of all its invented notes; each task lists the other five songs': capo 18 of 42, standard 23 of
45, closer 96 of 160 (steel); tuning 51 of 79, september 3 of 13, boats 3 of 5 (nylon). Round 1's single-note edit
verdicts by class, without the attempts on the song itself: range 8 of 8 right (6 on capo's task, 2 on standard's),
ghost 3 of 3 (none on tuning's), re-strike 1 of 3, knock 0 of 2, moves 2 of 2 additions / 0 of 2 removals (none on
tuning's), a repeat among the reasons 4 of 14, a rise alone 0 of 5. Classes: `bin/r1_edit_classes.json`.

### Tests

| test | result |
|---|---|
| helpers on synthetic tones (`tests/test_tools.py`) | 9 of 9: no re-pluck step 0.0 dB (attack -0.6); re-pluck step 18.5 dB; octave partial excess -0.1 dB; a real D4 over a ringing D3 excess 10.6 dB; click 42.4 dB above 2 kHz, ringing note step 0.0 dB; fit places / refuses |
| audit on made-up transcripts (`tests/test_audit.py`) | 12 of 12: clean is CLEAN; another attempt under /home/user/o2 (path, `../`, Glob), the attempts' root, /home/user/o2-guard, /home/user/e3-guard, a round-1 attempt, the brief, a key, a web fetch, a tool outside the six are VOID |
| strace hit filter of `run_o.sh` | the own folder, the agents JSON and the launch lines pass; another batch (b10 against b1), o2-guard, the brief, a round-1 attempt are hits |
| J-for-O adapter on a mock table (`tests/test_jforo.py`) | 6 of 6 (pools from cands.csv, lo05 as one list, n5, lane C's columns joined only when C.json's cands_sha256 is the table's) |
| staging (`dryrun/stage-test.json`) | 51 files = manifest, no links, leak scan clean, helpers run in the folder; a carried LEARNED.md is copied and hashed; one holding a key word is refused (exit 3); an h2 slug (exit 1) and an existing id are refused |
| end to end with a stand-in for `claude` (no model) on september, arm M | 2 batches: strace hits 0, audit CLEAN, LEARNED.md carried from b1 to b2, 46 of 46 decided, final 0.962696 = lane J |

### The run command

`run_o.sh` is round 1's `run_attempt.sh` for batches. Its `claude -p` command differs from round 1's in one place:
`--max-budget-usd 6` (the lead's decision 5); the agents file is the same path. The notes-blind definition and agents
JSON are checked before every batch: sha256 `813c4014...5646` and `1aa44500...3912`, as now. `timeout 5400` as round 1.

### Dry runs with fake answers (gtr-eval 0.12.1 CLI, `--no-ledger`: not of record, no eval ids)

| song | lane J (pilot) | all the judge's decisions | all right | design O's P1 ceiling |
|---|---|---|---|---|
| capo | 0.9541 | 0.954106 | 0.973668 | 0.9737 |
| tuning | 0.8278 | 0.827815 | 0.875103 | 0.8751 |
| standard | 0.9167 | 0.916730 | 0.954858 | 0.9549 |
| closer | 0.8866 | 0.886634 | 0.927240 | 0.9272 |
| september | 0.9627 | 0.962696 | 0.979592 | 0.9796 |
| boats | 0.9357 | 0.935698 | 0.964912 | 0.9649 |
| mean | 0.9139 | 0.9139 | 0.9459 | 0.9459 |

`loso_o.py` on the same answers (three identical repeats): all-judge chooses "never" on every song (P6 = 0.9139,
gate not passed); all-right chooses 0.2-0.8 on every song (P6 = 0.9459, gain 0.0319, gate passed). Band accuracy of
the all-judge answers equals lane J's on every song (0.6495 / 0.5407 / 0.6824 / 0.6442 / 0.6957 / 0.6216), paired
counts 0 / 0.

Options and review curves, all-judge answers (options: the judge's pattern, then its least sure candidate flipped):
coverage at 1 / 2 of one-candidate spots 320 / 499 of 499, of the other spots 35 / 59 of 128. Review curve, six-song
mean F1 after checking N spots in the answers' order: 0.9171 / 0.9211 / 0.9267 at N = 10 / 25 / 50; lane J's order
(N candidates): 0.9202 / 0.9267 / 0.9314 (design O's P4: 0.9203 / 0.9272 / 0.9321). Checked by hand on boats b1 with
code apart from the scorer: F1 after its first 10 spots 0.9404 (scorer 0.9404); one-candidate spots 31 by count, of
which one has a key note no candidate holds within 50 ms and so counts with the other spots (30 + 4, as the scorer).

### Deviations from BUILD.md and design O

1. Built on lane J's pilot (BUILD.md's hand-off table). O-B rebuilds with `--source jforo` (README); at this run's
   speed the feats stage is about 3 slot-minutes and the render about 14.
2. Item 3's figure counts the best list's invented notes in an octave relation by round 1 E1's relation rule, not by
   `kinds.py`'s exclusive kind, which puts timing and ring first (tuning: 51 of 79 by relation, 1 of 79 by kinds.py;
   both are in the brief).
3. "One list only" counts the six letters an attempt sees (the five tools and the low-threshold decode), so it is rare
   (13 such band notes at most); the task gives the pooled count when fewer than two songs have five.
4. Item 5 also gives the "rise of 12 dB or more" sign (design O's P3 sign); its threshold is P3's, its count the
   brief's. Item 9 is left out of A2's task, with every judge column.
5. The arms A1 and A3 were built too (one render); whether they run is the lead's decisions and the cut list.
6. The answer-format example of design O is kept and marked as invented.
7. Slot time 23.6 against 20 (above).

### For O-K and O-B

- O-K: rebuild boats into scratch (`bin/run_build.sh feats <scratch>` then `render <scratch> --songs boats`; the
  render needs every song's `feats.csv` in the scratch folder for the band check) and compare with
  `inputs/boats/`; the brief self-test; the dry-run numbers (`bin/dryrun_o.py --out <scratch>`).
- O-B: after J-for-O, rebuild (feats, brief, self-test, render), rerun `dryrun_o.py` (all-judge must equal J-for-O's
  F1 on every song), then boats first as the cost and time check.
- The rule's choice for a song uses other songs' bands from J models that saw that song (the lead's decision 7);
  O-C says so.

## Part 3: the Opus runs (unit O-B, runner's record)

Written by the O-B runner from 11:47 UTC (this run replaces an earlier O-B runner the lead stopped; everything that
runner left in `O/ob/`, `/home/user/o2*/` and `O/out/` is reused, nothing done twice). Every batch is `bin/run_o.sh`
as O-K passed it, with the fixed `bin/audit_o.py` (below); nothing else in the harness changed.

### Rebuild from J-for-O (earlier runner, checked here)

- Built from the `j-for-o` marker v2 (11:29:44Z, marker SHA-256 `090ca9a4…eab864`, `ob/built-from.json`), before
  `j-for-o.checked` existed. Runs (gtr-run lane notes2/O): feats six songs **r1963**, 2 cores, 154.3 s (71 opens under
  /home/user, none flagged); render boats **r1964**, 2 cores, 43.8 s (14 opens); render the other five **r1976**, 2
  cores, 786.7 s (22 opens, none flagged). 16.4 slot-minutes in all.
- Brief numbers for six songs; self-test on boats and capo: with the song's own key changed its brief stays
  byte-identical (boats `61b5015b…`, capo `e8a261db…`) and another song's brief changes.
- Band 0.2-0.8 (the lead's cap 978, no step needed): 776 notes, 119 / 129 / 161 / 295 / 35 / 37 (capo, tuning,
  standard, closer, september, boats).

| arm | band | notes | spots | batches (capo / tuning / standard / closer / september / boats) |
|---|---|---|---|---|
| M | 0.2-0.8 | 776 | 641 | 3 / 4 / 3 / 7 / 1 / 1 = 19 |
| A0, A2 (also A1, A3 built) | 0.3-0.7 | 427 | 377 | 2 / 2 / 2 / 4 / 1 / 1 = 12 each |

- 67 batch manifests, `inputs/MANIFESTS.json` `18429e7c…a96cee59d`, `inputs/band.json` `f1bc9ed4…2eddc8b`.
- Dry runs (`dryrun_o.py --out O/dryrun-jforo`, `--no-ledger`): all-judge F1 equals J-for-O's on 6 of 6 songs,
  0.956839 / 0.825000 / 0.923543 / 0.892888 / 0.963855 / 0.937365 (mean 0.9166); all-right (the band ceiling)
  0.975490 / 0.873866 / 0.953328 / 0.929329 / 0.978365 / 0.962963 (mean 0.9456). `loso_o.py`: all-judge "never" on
  every song (gate not passed), all-right 0.2-0.8 on every song (gain 0.029, gate passed).
- Frozen for the runs (SHA-256): `TASK.template.md` `35ea9548…`, `TASK.digits.json` `94e9b5df…`, helpers `_lib.py`
  `e0b20ef2…`, `env.py` `5da31a3e…`, `ring.py` `0597c6dc…`, `ghost.py` `adb1447c…`, `hit.py` `93570e14…`, `fit.py`
  `038e3f51…`, `examples.py` `2aa2460a…`; `run_o.sh` `fb10faa0…`, `stage_o.sh` `36fb29f2…`, `leakscan_o.py`
  `c937a5f3…`, `guard-watch-o.py` `060c0e11…`, `audit_o.py` `4ca30ebb…` (fixed); the `notes-blind` definition
  `813c4014…5646` and agents JSON `1aa44500…3912`. Of the 42 files O-K passed, 26 are byte-identical; the 16 others
  are the audit and its tests (below) and the inputs and briefs rebuilt from J-for-O.

### Deviation from what O-K passed: the audit's ellipsis rule (the lead's fix, two versions)

- Why: boats M r1 b1 read VOID only because Opus wrote "44.93, 45.52, ..., 49.04" into `LEARNED.md`; the `..` of the
  ellipsis resolved to `/home/user/o2`, which O-A's copy of the audit forbids (critic F3).
- `bin/audit_o.py`: `d9dbd796…5fd592` (O-K passed) -> fix 1 `4ca30ebb…f4d1a9` (lead, 11:46:14Z) -> fix 2
  `ef04a139…e3e676` (lead, 12:16:53Z; checked by O-B 12:19:10Z) -> **fix 3 `01d2517e…2f7b89`** (lead, 12:44:39Z;
  checked by O-B, `o-audit-fix.checked` 12:51:33Z). Batches that ended from 12:19 to 12:44 were audited with fix 2,
  later ones with fix 3; every finished batch was re-audited with fix 3 (below).
  - Fix 1, one regex (line 57): `\.\.(?:/…)?` -> `\.\.(?!\.)(?:/…)?`, a `..` followed by another `.` is text. Its
    tests 19 of 19; the O-K-passed audit 15 of 19 (fails exactly the 4 ellipsis cases). **Failed by O-B**
    (`o-audit-fix.failed.1150`, 11:50:11Z): it lets a real escape through, a directory named with three or more
    dots, then a climb (`mkdir ... && cat .../../../o2-<other>/answer.json`): VOID under the O-K-passed audit, CLEAN
    under fix 1, 4 of 4 forms. And `run_o.sh`'s strace check matches only absolute `/home/user/…` strings (strace
    writes relative paths as given) and the guard watch does not cover `/home/user/o2`, so a relative climb into
    another attempt's folder (`x/../../o2-…`) was caught by none of the three in any version.
  - Fix 2: the dot run is resolved whole (`\.{2,}(?:/…)?`, O-B's candidate: `...` and `.../x` are inside,
    `.../../..` climbs), and every relative token with an inner `..` component is joined to the folder and classified
    (new `rel_dotdot`). `tests/test_audit.py` `6aa4c874…` -> `331b764f…`: 30 of 30 on fix 2; the 12 O-K-passed tests
    pass on it too. O-B's probe of 19 forms (`O/ob/audit-check/probe2.out`): no form is VOID under the O-K-passed
    audit and CLEAN under fix 2 except the intended text cases (an ellipsis, `.../x`); fix 2 newly voids the name
    climbs (5 forms). Regression on every real transcript (`regression.out`): round 1's 7 attempts and 2 harness
    dummies and boats b1 agree between the O-K-passed audit and fix 2 except n3-standard-res-1 and boats b1, both
    VOID to CLEAN by an ellipsis alone; boats b1 under fix 2: CLEAN, 66 calls, 0 violations, strace hits 0.
  - Left open in every version, not caused by either fix: a climb through the shell's own folder (`$PWD/..`,
    `$(pwd)/..`) or a path built at run time is not seen by the pattern audit, and `run_o.sh`'s strace grep drops
    lines that start with the attempt's own folder (`/home/user/o2/<id>/../o2-<other>`). O-B covers it with a
    read-only runner check, `O/ob/xscan.py`: every path of the attempt's strace normalised (relative ones from the
    attempt folder) against the same roots and exemptions as `run_o.sh`; self-test 3 of 3 planted escapes flagged,
    boats b1 0 flags. It does not change `run_o.sh`'s keep decision; a flag holds new chains and goes to the lead.
  - Fix 3, at O-B's request (`o-audit-fix.request.1234`): o2-M-closer-r1-b2 read VOID only because the claude CLI
    saved one of its long tool outputs (43.1 KB) under `/root/.claude/projects/<the attempt folder>/<its own session
    id>/tool-results/` and told the model to Read it. Fix 3 counts exactly that Read as inside (Read only, one init
    session id, one file name after normalisation). Tests 38 of 38; O-B's 19-form probe equal to fix 2's; O-B's 10
    probes of the exemption (`probe_v3.out`): only that Read is CLEAN; another session id, another attempt's folder, a
    deeper path, a climb out, the session transcript, two init ids, a Bash cat of the same file, a Glob or Grep over
    it stay VOID.
  - Re-audit of every finished batch with fix 3 at 12:51 (`ob/reaudit.py`): 21 of 21 CLEAN, strace hits 0, xscan 0
    flags. o2-M-closer-r1-b2 admitted as boats b1 was (its `LEARNED.md` not carried: b3 had started); the new chains
    held 1.7 minutes (12:50:05 to 12:51:45) until fix 3 was checked.
- No main batch started before fix 2 was checked (the first at 12:19:22).
- The leak scan of a carried `LEARNED.md` is unchanged: closer M r1 b1's failed it on "Key" (the musical key) and
  "truth" ("not yet checked against the truth"), so b2 started without it, as `run_o.sh` is built to do.
- Round 1, for the record only: under its own `audit_e3.py`, 0 of its 7 Opus attempts read VOID by the same ellipsis
  rule (that audit lists the attempts' root `/home/user/e3` itself as outside, not forbidden); under O-A's copy as
  O-K passed it, 1 of 7 would have (n3-standard-res-1, "p@t p@t ..." in a heredoc). Round 1's numbers are not
  changed.

### The strace ruling (lead, marker `o-strace-ruling`, 13:46:17Z)

- At O-B's request (`o-audit-fix.request.1313`): o2-M-standard-r2-b2 had strace hits 1 with its audit CLEAN. The hit
  was `execve(python3 …/mk.py /home/user/o2/o2-M-standard-r2-b2)` written by strace (default 32-character string
  limit) as `"/home/user/o2/o2-M-standard-r2-b"...`, so `run_o.sh`'s own-folder exemption missed it. Ruling: a cut
  execve argv string that is a prefix of the attempt's own folder, with the audit CLEAN and every opened path inside
  the folder, is not a hit; `run_o.sh` unchanged. Only ids longer than 18 characters can be hit this way.
- O-B's own code (`O/ob/strace_ruling.py`): 1 hit, an execve line, the string cut and a prefix of the own folder,
  audit fix 3 CLEAN, 40,364 open lines with none outside the folder: admitted, and its chain rescored (below). No
  other batch has a strace hit.

### The runs (driver `O/ob/driver2.py`, four sessions at a time, 12:19:22 to 14:02:58)

- Order as BUILD.md: boats first (11:35, the earlier runner), then M repeat 1, A0, M repeat 2, M repeat 3, A2; A3 cut
  by the lead (marker `a3-cut`, window 77 % at 12:04, decision 4). Every chain is `bin/run_o.sh <S> <arm> <k>`
  unchanged; the driver checks before each chain the STOP file, `j-for-o.checked` (12:07:09Z, on the same `j-for-o`
  the inputs were built from), the audit's SHA-256 against the newest `o-audit-fix` and O-B's check of it, and 22
  frozen harness files (`ob/frozen.json`). The STOP file never appeared. New chains held once, 1.7 minutes, while
  fix 3 was checked.
- Stop rules (design O): after the first batch, $1.75 and 6.8 minutes (under $3 and 25 minutes): batches stay at 40
  spots, and four sessions at a time (the lead's decision 10). After M's first repeat, Opus's band accuracy was below
  lane J's by more than 0.05 on 1 of 6 songs (capo, 0.6387 against 0.7227), not five: M repeat 3 ran.
- **81 batches run, 81 kept, 0 failed, 0 cut by a stop rule; A3 (12 batches) cut by the lead.** Audited at run time
  by the version on disk then (1 by the O-K-passed audit, 14 by fix 2, 66 by fix 3): 79 CLEAN, 2 VOID (boats r1 b1,
  the ellipsis; closer r1 b2, the CLI's own saved output); 1 strace hit (standard r2 b2, the cut argv). All 81 CLEAN
  under fix 3 at the end (`ob/reaudit.py`, 14:05), strace 0 hits under the ruling, O-B's `xscan` 0 flags on all 81.
  claude exit 0 on all 81; no batch reached the $6 cap.
- `LEARNED.md` carried into 37 of the 51 batches that follow another in their chain. Not carried into 14: 12 because
  the previous batch's notes failed the leak scan on a word of its list (`key` / `Key` / `KEY` in 9, mostly the
  musical key, 2 of them with `truth`; `truth` alone 2; `Mapping` 1; M capo r1 b2 and b3, tuning r1 b3,
  closer r1 b2 and b4, capo r2 b2, capo r3 b2, tuning r3 b2, closer r3 b2, b3 and b4, A2 closer b3), and 2 after a batch run_o.sh had not kept (closer r1 b3,
  standard r2 b3). The leak scan is unchanged (the lead, fix 3); O-C may want the carry rate beside item 11.
- **Cost and time:** $114.33 at list prices from the transcripts' result lines (per batch $0.54-2.31, 99-622 s;
  2,136,515 output tokens), against BUILD.md's Opus estimate of $115-135 for O-B. 399 session-minutes; M done by 13:50:34 (due
  16:00), A2 by 14:02:58. No gtr-run slot used by the runs; the rebuild used 16.4 slot-minutes (above).
- **Scores of record** (gtr-eval 0.12.1 CLI through `shared/bin/score.sh`, lane notes2/O, labels o2-<arm>-r<k>).
  Superseded and kept in each chain's `superseded/`: boats M r1 e5175 (b1 not kept, 0.937365), e5176 (the earlier
  runner's o2-M-r1-rev, `O/out-reviewed/`, not of record); standard M r2 e5348 (b2 not kept, 0.917983). A0 and A2 decide the core band
  0.3-0.7 only, so their final F1 is not comparable with M's; the paired comparison on the same candidates is O-C's.
  P6 (the override rule, LOSO, majority of three) is O-C's and was not run here.

### Batches

| batch | s | $ | output tokens (thinking) | turns | audit at run (version) | fix 3 re-audit | strace hits | LEARNED in | kept |
|---|---|---|---|---|---|---|---|---|---|
| o2-M-capo-r1-b1 | 507 | 1.51 | 27,469 (14,468) | 40 | CLEAN (fix 2) | CLEAN | 0 | no | yes |
| o2-M-capo-r1-b2 | 622 | 2.04 | 40,223 (25,041) | 36 | CLEAN (fix 2) | CLEAN | 0 | no | yes |
| o2-M-capo-r1-b3 | 220 | 1.18 | 20,709 (10,696) | 29 | CLEAN (fix 2) | CLEAN | 0 | no | yes |
| o2-M-tuning-r1-b1 | 571 | 2.17 | 40,912 (26,886) | 40 | CLEAN (fix 2) | CLEAN | 0 | no | yes |
| o2-M-tuning-r1-b2 | 325 | 1.52 | 31,640 (17,276) | 32 | CLEAN (fix 2) | CLEAN | 0 | yes | yes |
| o2-M-tuning-r1-b3 | 289 | 1.19 | 22,920 (12,857) | 19 | CLEAN (fix 2) | CLEAN | 0 | no | yes |
| o2-M-tuning-r1-b4 | 99 | 0.54 | 7,811 (2,759) | 20 | CLEAN (fix 2) | CLEAN | 0 | yes | yes |
| o2-M-standard-r1-b1 | 519 | 1.86 | 34,207 (16,956) | 37 | CLEAN (fix 2) | CLEAN | 0 | no | yes |
| o2-M-standard-r1-b2 | 325 | 1.41 | 27,462 (13,067) | 32 | CLEAN (fix 2) | CLEAN | 0 | yes | yes |
| o2-M-standard-r1-b3 | 372 | 1.56 | 34,480 (19,725) | 31 | CLEAN (fix 2) | CLEAN | 0 | yes | yes |
| o2-M-closer-r1-b1 | 427 | 1.74 | 31,581 (19,430) | 34 | CLEAN (fix 2) | CLEAN | 0 | no | yes |
| o2-M-closer-r1-b2 | 392 | 1.64 | 28,704 (17,061) | 31 | VOID (fix 2) | CLEAN | 0 | no | admitted (fix 3 re-audit) |
| o2-M-closer-r1-b3 | 299 | 1.37 | 26,056 (13,775) | 31 | CLEAN (fix 2) | CLEAN | 0 | no | yes |
| o2-M-closer-r1-b4 | 394 | 1.87 | 36,166 (23,873) | 32 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-closer-r1-b5 | 232 | 1.21 | 21,731 (11,937) | 22 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-closer-r1-b6 | 207 | 1.17 | 19,953 (8,817) | 31 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-closer-r1-b7 | 249 | 1.24 | 23,561 (13,342) | 20 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-september-r1-b1 | 229 | 1.16 | 23,352 (12,273) | 19 | CLEAN (fix 2) | CLEAN | 0 | no | yes |
| o2-M-boats-r1-b1 | 406 | 1.75 | 30,669 (17,659) | 34 | VOID (O-K-passed) | CLEAN | 0 | no | admitted (fix 1/2/3 re-audit) |
| o2-M-capo-r2-b1 | 280 | 1.40 | 26,519 (14,986) | 24 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-capo-r2-b2 | 313 | 1.68 | 28,567 (14,910) | 41 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-capo-r2-b3 | 198 | 1.02 | 18,454 (8,199) | 28 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-tuning-r2-b1 | 276 | 1.58 | 27,817 (15,025) | 41 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-tuning-r2-b2 | 370 | 2.05 | 35,727 (19,340) | 48 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-tuning-r2-b3 | 223 | 1.07 | 22,563 (12,911) | 21 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-tuning-r2-b4 | 115 | 0.67 | 10,695 (4,591) | 24 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-standard-r2-b1 | 282 | 1.36 | 26,669 (12,600) | 35 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-standard-r2-b2 | 322 | 1.67 | 29,491 (16,736) | 37 | CLEAN (fix 3) | CLEAN | 1 | yes | admitted (o-strace-ruling) |
| o2-M-standard-r2-b3 | 333 | 1.67 | 31,703 (18,019) | 31 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-closer-r2-b1 | 347 | 1.41 | 31,111 (18,358) | 27 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-closer-r2-b2 | 169 | 0.75 | 18,253 (10,068) | 12 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-closer-r2-b3 | 276 | 1.27 | 26,836 (16,787) | 27 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-closer-r2-b4 | 265 | 1.37 | 25,909 (16,036) | 21 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-closer-r2-b5 | 227 | 1.14 | 20,588 (11,499) | 27 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-closer-r2-b6 | 196 | 0.98 | 19,208 (10,929) | 15 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-closer-r2-b7 | 384 | 1.30 | 23,084 (12,983) | 30 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-september-r2-b1 | 195 | 0.98 | 19,149 (9,097) | 22 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-boats-r2-b1 | 476 | 2.22 | 47,060 (31,954) | 34 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-capo-r3-b1 | 336 | 1.53 | 28,477 (16,724) | 24 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-capo-r3-b2 | 407 | 2.07 | 36,234 (22,384) | 42 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-capo-r3-b3 | 232 | 1.07 | 23,997 (14,183) | 17 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-tuning-r3-b1 | 253 | 1.51 | 25,336 (12,527) | 52 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-tuning-r3-b2 | 422 | 1.59 | 31,600 (17,829) | 33 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-tuning-r3-b3 | 266 | 1.21 | 27,121 (15,466) | 24 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-tuning-r3-b4 | 146 | 0.76 | 12,976 (6,277) | 24 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-standard-r3-b1 | 393 | 1.87 | 35,038 (19,711) | 37 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-standard-r3-b2 | 312 | 1.71 | 28,850 (12,781) | 42 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-standard-r3-b3 | 341 | 1.72 | 31,428 (14,230) | 43 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-closer-r3-b1 | 249 | 1.58 | 25,770 (12,692) | 47 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-closer-r3-b2 | 359 | 1.77 | 30,164 (17,139) | 38 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-closer-r3-b3 | 306 | 1.43 | 28,472 (16,761) | 25 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-closer-r3-b4 | 388 | 2.01 | 34,859 (20,591) | 40 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-closer-r3-b5 | 159 | 0.97 | 15,322 (6,836) | 22 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-closer-r3-b6 | 231 | 1.23 | 20,049 (9,260) | 33 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-closer-r3-b7 | 240 | 1.18 | 20,647 (10,664) | 24 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-M-september-r3-b1 | 210 | 1.20 | 20,582 (11,837) | 16 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-M-boats-r3-b1 | 280 | 1.44 | 26,371 (13,822) | 32 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-A0-capo-r1-b1 | 236 | 1.19 | 23,456 (12,784) | 23 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-A0-capo-r1-b2 | 211 | 1.11 | 20,713 (8,788) | 27 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-A0-tuning-r1-b1 | 246 | 1.25 | 26,962 (16,097) | 29 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-A0-tuning-r1-b2 | 214 | 1.16 | 22,145 (12,351) | 28 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-A0-standard-r1-b1 | 366 | 2.05 | 38,027 (20,313) | 58 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-A0-standard-r1-b2 | 259 | 1.33 | 25,404 (13,637) | 40 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-A0-closer-r1-b1 | 419 | 2.31 | 37,330 (20,094) | 60 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-A0-closer-r1-b2 | 265 | 1.26 | 28,082 (16,299) | 18 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-A0-closer-r1-b3 | 289 | 1.34 | 25,869 (14,738) | 21 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-A0-closer-r1-b4 | 159 | 0.82 | 14,677 (6,785) | 23 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-A0-september-r1-b1 | 139 | 0.67 | 14,250 (6,265) | 16 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-A0-boats-r1-b1 | 256 | 1.22 | 24,515 (15,602) | 26 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-A2-capo-r1-b1 | 246 | 1.04 | 22,491 (13,032) | 21 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-A2-capo-r1-b2 | 271 | 1.38 | 23,582 (12,932) | 30 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-A2-tuning-r1-b1 | 358 | 2.03 | 32,262 (18,512) | 51 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-A2-tuning-r1-b2 | 311 | 1.73 | 31,244 (16,793) | 51 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-A2-standard-r1-b1 | 355 | 1.70 | 31,028 (17,677) | 37 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-A2-standard-r1-b2 | 345 | 1.57 | 29,893 (17,276) | 37 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-A2-closer-r1-b1 | 335 | 1.67 | 31,062 (17,441) | 38 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-A2-closer-r1-b2 | 267 | 1.55 | 26,321 (12,697) | 50 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-A2-closer-r1-b3 | 275 | 1.20 | 24,348 (13,215) | 22 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-A2-closer-r1-b4 | 125 | 0.63 | 11,817 (5,135) | 12 | CLEAN (fix 3) | CLEAN | 0 | yes | yes |
| o2-A2-september-r1-b1 | 273 | 1.19 | 24,874 (14,997) | 22 | CLEAN (fix 3) | CLEAN | 0 | no | yes |
| o2-A2-boats-r1-b1 | 244 | 1.39 | 23,861 (13,121) | 38 | CLEAN (fix 3) | CLEAN | 0 | no | yes |

| arm | repeat | song | batches (kept) | min | $ | final F1 | eval id | band acc Opus / J | Opus right, J wrong / reverse (McNemar p) | decided / band |
|---|---|---|---|---|---|---|---|---|---|---|
| M | r1 | capo | 3 (3) | 22.5 | 4.73 | 0.951116 | e5336 | 0.6387 / 0.7227 | 10 / 20 (0.0987) | 119 / 119 |
| M | r1 | tuning | 4 (4) | 21.4 | 5.42 | 0.830157 | e5335 | 0.5736 / 0.5271 | 21 / 15 (0.405) | 129 / 129 |
| M | r1 | standard | 3 (3) | 20.3 | 4.83 | 0.924829 | e5334 | 0.7391 / 0.7391 | 16 / 16 (1) | 161 / 161 |
| M | r1 | closer | 7 (7) | 36.7 | 10.23 | 0.899781 | e5341 | 0.7661 / 0.7085 | 36 / 19 (0.03) | 295 / 295 |
| M | r1 | september | 1 (1) | 3.8 | 1.16 | 0.971360 | e5337 | 0.8286 / 0.6571 | 7 / 1 (0.0703) | 35 / 35 |
| M | r1 | boats | 1 (1) | 6.8 | 1.75 | 0.945770 | e5183 | 0.7568 / 0.6486 | 7 / 3 (0.344) | 37 / 37 |
| M | r2 | capo | 3 (3) | 13.2 | 4.11 | 0.949970 | e5345 | 0.6218 / 0.7227 | 13 / 25 (0.073) | 119 / 119 |
| M | r2 | tuning | 4 (4) | 16.4 | 5.37 | 0.841674 | e5346 | 0.6589 / 0.5271 | 26 / 9 (0.006) | 129 / 129 |
| M | r2 | standard | 3 (3) | 15.6 | 4.70 | 0.916793 | e5358 | 0.6708 / 0.7391 | 13 / 24 (0.0989) | 161 / 161 |
| M | r2 | closer | 7 (7) | 31.1 | 8.21 | 0.898475 | e5350 | 0.7458 / 0.7085 | 35 / 24 (0.193) | 295 / 295 |
| M | r2 | september | 1 (1) | 3.2 | 0.98 | 0.971360 | e5347 | 0.8286 / 0.6571 | 7 / 1 (0.0703) | 35 / 35 |
| M | r2 | boats | 1 (1) | 7.9 | 2.22 | 0.942184 | e5349 | 0.7027 / 0.6486 | 6 / 4 (0.754) | 37 / 37 |
| M | r3 | capo | 3 (3) | 16.2 | 4.67 | 0.954217 | e5353 | 0.6807 / 0.7227 | 17 / 22 (0.522) | 119 / 119 |
| M | r3 | tuning | 4 (4) | 18.1 | 5.07 | 0.839770 | e5351 | 0.6667 / 0.5271 | 32 / 14 (0.0114) | 129 / 129 |
| M | r3 | standard | 3 (3) | 17.4 | 5.30 | 0.929985 | e5355 | 0.7826 / 0.7391 | 18 / 11 (0.265) | 161 / 161 |
| M | r3 | closer | 7 (7) | 32.2 | 10.16 | 0.898906 | e5356 | 0.7593 / 0.7085 | 34 / 19 (0.0534) | 295 / 295 |
| M | r3 | september | 1 (1) | 3.5 | 1.20 | 0.972521 | e5352 | 0.8571 / 0.6571 | 7 / 0 (0.0156) | 35 / 35 |
| M | r3 | boats | 1 (1) | 4.7 | 1.44 | 0.932755 | e5354 | 0.5946 / 0.6486 | 4 / 6 (0.754) | 37 / 37 |
| A0 | r1 | capo | 2 (2) | 7.5 | 2.31 | 0.953069 | e5338 | 0.5373 / 0.6418 | 9 / 16 (0.23) | 67 / 67 |
| A0 | r1 | tuning | 2 (2) | 7.7 | 2.40 | 0.839506 | e5339 | 0.6957 / 0.4783 | 22 / 7 (0.0081) | 69 / 69 |
| A0 | r1 | standard | 2 (2) | 10.4 | 3.38 | 0.931402 | e5344 | 0.8211 / 0.7263 | 17 / 8 (0.108) | 95 / 95 |
| A0 | r1 | closer | 4 (4) | 18.9 | 5.72 | 0.896853 | e5343 | 0.7389 / 0.6752 | 28 / 18 (0.184) | 157 / 157 |
| A0 | r1 | september | 1 (1) | 2.3 | 0.67 | 0.968825 | e5340 | 0.8235 / 0.5882 | 4 / 0 (0.125) | 17 / 17 |
| A0 | r1 | boats | 1 (1) | 4.3 | 1.22 | 0.946004 | e5342 | 0.7273 / 0.5455 | 7 / 3 (0.344) | 22 / 22 |
| A2 | r1 | capo | 2 (2) | 8.6 | 2.42 | 0.956522 | e5357 | 0.6269 / 0.6418 | 11 / 12 (1) | 67 / 67 |
| A2 | r1 | tuning | 2 (2) | 11.2 | 3.75 | 0.832787 | e5359 | 0.5652 / 0.4783 | 19 / 13 (0.377) | 69 / 69 |
| A2 | r1 | standard | 2 (2) | 11.7 | 3.27 | 0.924254 | e5363 | 0.7474 / 0.7263 | 14 / 12 (0.845) | 95 / 95 |
| A2 | r1 | closer | 4 (4) | 16.7 | 5.05 | 0.889279 | e5360 | 0.6242 / 0.6752 | 30 / 38 (0.396) | 157 / 157 |
| A2 | r1 | september | 1 (1) | 4.5 | 1.19 | 0.965186 | e5361 | 0.6471 / 0.5882 | 3 / 2 (1) | 17 / 17 |
| A2 | r1 | boats | 1 (1) | 4.1 | 1.39 | 0.941935 | e5362 | 0.6364 / 0.5455 | 4 / 2 (0.688) | 22 / 22 |

| arm, repeat | six-song mean F1 | lane J's mean | band acc pooled Opus / J | batches | $ | session-min |
|---|---|---|---|---|---|---|
| M r1 | 0.9205 | 0.9166 | 0.7113 / 0.6817 (776 notes) | 19 | 28.13 | 111 |
| M r2 | 0.9201 | 0.9166 | 0.6985 / 0.6817 (776 notes) | 19 | 25.59 | 87 |
| M r3 | 0.9214 | 0.9166 | 0.7332 / 0.6817 (776 notes) | 19 | 27.84 | 92 |
| A0 r1 | 0.9226 | 0.9166 | 0.7213 / 0.6394 (427 notes) | 12 | 15.71 | 51 |
| A2 r1 | 0.9183 | 0.9166 | 0.6440 / 0.6394 (427 notes) | 12 | 17.07 | 57 |

Total: 81 batches, 81 kept, $114.33 at list prices, 399 session-minutes; per batch 99-622 s and $0.54-2.31; output tokens 2,136,515; claude exit not 0: none

## Part 4: the results and P6 (unit O-C, builder's record)

Written 2026-12-08 14:05-14:20 UTC by the O-C builder from O-B's 81 kept batches (marker `o-runs` v1) and J-for-O
(`j-for-o` v2, checked 12:07:09Z). No Opus attempt was run here and nothing of an `h2-*` song was listed, opened or
run. The STOP file was checked before each job and never existed. `loso_o.py` (`96b7d74b…`), `score_o.py`
(`af98e8f7…`) and `olib.py` (`f8fd572a…`) are the files O-K passed, unchanged. New: `O/bin/results_o.py`
(`b3f4bd58…`, every table below) and `O/bin/film_o.py` (`3821d60a…`, film data). Marker: `p6`.

### Runs (gtr-run lane notes2/O)

| run | what | cores | wall s |
|---|---|---|---|
| r2001 | **`loso_o.py --record --arms-cmp A0,A2`**: P6's lists, `loso.json`, CLI scores e5364-e5369 | nolock | 13.4 |
| r2002, r2003 | `results_o.py` (superseded: r2002 averaged per-song review values already rounded, 0.0001 off J-C's at one point; r2003 before the two report sections) | nolock | 8.2, 7.6 |
| r2004 | **`results_o.py`** of record: `O/out/results_o.json` | nolock | 7.7 |
| r2005 | `film_o.py`: `film/O/` | nolock | 2.1 |

Before r2001, one trial of `loso_o.py` into scratch with `--no-ledger` (not in the ledger): the same choices and F1.
Slot time 0 slot-minutes (light jobs, 39 s of wall time in all) against the unit's 5.

### P6: the override rule chosen leave-one-song-out

- **The object** (critic O-C 1, the lead's decision 2): for each candidate of lane J's band (J-for-O's LOSO p in
  0.2-0.8; 776 candidates, all decided by all three M repeats), the mean of the three repeats' p, kept at 0.5. The
  options, in order: never (lane J's list), then Opus's decision inside [lo, hi) for lo 0.2, 0.3, 0.4 and hi 0.6,
  0.7, 0.8. For song S the option with the best mean F1 over the other five songs (in-process matching, gtr-eval's);
  ties within 0.0001 to the earliest. Outside the chosen part, lane J's decision; then lane J's clean-up and round 1's
  range and strings filters when a note was added (`score_o.final_keep`).
- **Chosen: 0.2-0.6 on every song**, and 0.2-0.6 on all six (the rule a freeze would take). Mean F1 over the other
  five, never / 0.2-0.6 / the next best: capo 0.90853 / 0.91447 / 0.91423 (0.2-0.7), tuning 0.93490 / 0.93803 /
  0.93716 (0.2-0.8), standard 0.91519 / 0.91900 / 0.91888 (0.2-0.7), closer 0.92132 / 0.92509 / 0.92475 (0.2-0.7),
  september 0.90713 / 0.91011 / 0.90972 (0.2-0.7), boats 0.91243 / 0.91638 / 0.91640 (0.2-0.7: higher by 0.00002, so
  the tie rule took 0.2-0.6); all six 0.91658 / 0.92051 / 0.92018.
- **Second-order nesting (the lead's decision 7):** lane J's probabilities of the other five songs, and so their bands
  and the M runs on them, come from J models trained with song S's labels, so P6's choice for S is nested only to the
  first order; the held-out songs are the clean test.

| song | band | band acc J / Opus (mean of three) | Opus right, J wrong / reverse (McNemar p) | P5 F1 (eval) | **P6 F1 (eval)** | P6 - P5 | P0 | P1 |
|---|---|---|---|---|---|---|---|---|
| capo | 119 | 0.7227 / 0.6387 | 13 / 23 (0.133) | 0.956839 (e5061) | **0.950721** (e5364) | -0.0061 | 0.956734 | 0.938507 |
| tuning | 129 | 0.5271 / 0.5969 | 20 / 11 (0.150) | 0.825000 (e5062) | **0.832922** (e5365) | +0.0079 | 0.825611 | 0.846964 |
| standard | 161 | 0.7391 / 0.7453 | 17 / 16 (1) | 0.923543 (e5063) | **0.928085** (e5366) | +0.0045 | 0.924943 | 0.915985 |
| closer | 295 | 0.7085 / 0.7559 | 35 / 21 (0.081) | 0.892888 (e5064) | **0.897638** (e5367) | +0.0048 | 0.891714 | 0.889270 |
| september | 35 | 0.6571 / 0.8571 | 7 / 0 (0.016) | 0.963855 (e5065) | **0.972521** (e5368) | +0.0087 | 0.962696 | 0.971292 |
| boats | 37 | 0.6486 / 0.6757 | 5 / 4 (1) | 0.937365 (e5066) | **0.941176** (e5369) | +0.0038 | 0.937365 | 0.942478 |
| **six songs** | 776 | 0.6817 / 0.7101 | 97 / 75 (0.109) | 0.9166 | **0.9205** | **+0.0039** | 0.9165 | 0.9174 |

P0 (vote5+filters) and P1 (fusion+filters): S0's CLI lines of `shared/scores.jsonl` (e3715 … e3805, e3701 … e3793).
P6, CLI (gtr-eval 0.12.1 through `shared/bin/score.sh`, lane notes2/O, method P6, fold loso), P / R / found / missed /
invented: capo 0.9317 / 0.9706 / 791 / 24 / 58; tuning 0.8620 / 0.8057 / 506 / 122 / 81; standard 0.9548 / 0.9028 /
613 / 66 / 29; closer 0.9024 / 0.8930 / 1,026 / 123 / 111; september 0.9690 / 0.9760 / 407 / 10 / 13; boats 0.9515 /
0.9310 / 216 / 16 / 11.

By kind, six songs (shared `kinds.py`): P5 invented 291 (timing 53, slap 105, ring 57, octave 28, other 48), missed
394 (timing 53, slap 114, ring 18, tab 68, other 141); **P6 invented 303** (54, 110, 57, 28, 54), **missed 361** (54,
106, 20, 62, 119). P6 finds 33 more key notes than P5 and invents 12 more.

Inside P6's part of the band (lane J's p 0.2-0.6, 475 candidates): Opus's mean of three right where lane J was wrong
73 times, the reverse 50 (McNemar p 0.047), 0.7158 against 0.6674. On capo the same part went the other way: 7 / 18
(p 0.043), 0.6533 against 0.8000; that is the song that sinks the gate.

**The gate** (BUILD rule 1 for a stage on its base, design O's declared rule): P6 - P5 = +0.0039, under 0.005: fails;
larger than the repeats' range (0.0006 under P6's choice): yes; no song below P5 by more than 0.005: fails (capo
-0.0061). **Not passed.** BUILD's eligibility, for X: P6 - P1 = +0.0031 (under 0.005), P6 beats P1 on 4 of 6 songs
(capo, standard, closer, september), no song lower than both P0 and P1 by more than 0.005: **not eligible**. P6 - P0 =
+0.0040. As design O declared, M is not frozen as a stage; its options are reported as the person's helper only. The
fallback named for P6 is P5.

### Band accuracy against lane J (paired, the same 776 candidates; per song and repeat in Part 3's table)

| decisions | Opus / J | Opus right, J wrong / reverse | McNemar p |
|---|---|---|---|
| M r1 | 0.7113 / 0.6817 | 97 / 74 | 0.092 |
| M r2 | 0.6985 / 0.6817 | 100 / 87 | 0.380 |
| M r3 | 0.7332 / 0.6817 | 112 / 72 | 0.0039 |
| **mean of three (P6's object)** | **0.7101 / 0.6817** | 97 / 75 | 0.109 |
| mean of three, P6's part (0.2-0.6) | 0.7158 / 0.6674 (475) | 73 / 50 | 0.047 |

By lane J's p, six songs (candidates, of them played; band accuracy J / mean of three / r1 / r2 / r3):

| J's p | candidates | played | J | mean of three | r1 | r2 | r3 |
|---|---|---|---|---|---|---|---|
| 0.2-0.3 | 172 | 45 | 0.7384 | 0.7674 | 0.7442 | 0.7267 | 0.8023 |
| 0.3-0.4 | 114 | 43 | 0.6930 | 0.7193 | 0.7105 | 0.7456 | 0.7456 |
| 0.4-0.5 | 99 | 43 | 0.6061 | 0.6667 | 0.6768 | 0.6465 | 0.6566 |
| 0.5-0.6 | 90 | 58 | 0.5667 | 0.6667 | 0.7000 | 0.7000 | 0.6778 |
| 0.6-0.7 | 124 | 80 | 0.6694 | 0.6774 | 0.6935 | 0.6452 | 0.7177 |
| 0.7-0.8 | 177 | 128 | 0.7288 | 0.7175 | 0.7175 | 0.7062 | 0.7401 |

By the key's kind of candidate (shared kinds order; right = kept if played, dropped if not), J / mean of three, and
how many each kept: played 397: 287 / 298 right (kept 287 / 298); at a slap 184: 107 / 112 (kept 77 / 72); a ringing
re-strike 86: 61 / 68 (kept 25 / 18); octave or twelfth 43: 33 / 37 (kept 10 / 6); timing 10: 8 / 9; other 56: 33 / 27
(kept 23 / 29).

Calibration on the band: Brier score lane J 0.2179, mean of three 0.1903 (r1 0.1984, r2 0.2019, r3 0.1911). Share
played by the mean of three's p: 0-0.2 0.124 (105), 0.2-0.4 0.215 (158), 0.4-0.6 0.589 (168), 0.6-0.8 0.713 (247),
0.8-1 0.765 (98).

### The repeats

- **F1 per song** (CLI, each repeat's whole band overridden; eval ids in Part 3), range / SD: capo 0.0042 / 0.0022,
  tuning 0.0115 / 0.0062, standard 0.0132 / 0.0066, closer 0.0013 / 0.0007, september 0.0012 / 0.0007, boats 0.0130 /
  0.0067. Six-song means 0.9205 / 0.9201 / 0.9214, **range 0.0013**. Under P6's choice (0.2-0.6) each repeat alone:
  0.9207 / 0.9213 / 0.9211, **range 0.0006**; their mean of three, P6, 0.9205, is under every single repeat there by
  0.0002 to 0.0008.
- **Agreement** on the 776 decisions: pairwise 0.858 (r1-r2), 0.878 (r1-r3), 0.849 (r2-r3); Cohen's kappa 0.704 /
  0.747 / 0.683; Fleiss' kappa 0.711; all three agree on 615 (0.793). Fleiss per song: capo 0.785, tuning 0.596,
  standard 0.670, closer 0.743, september 0.912, boats 0.565.
- The mean p at 0.5 and the two-of-three vote differ on 51 candidates (6 / 15 / 9 / 14 / 1 / 6). Report only: the
  two-of-three vote would give 0.9215 at 0.2-0.6 and 0.9216 on the whole band (in-process); the mean p gives 0.9205
  and 0.9198. It is not the object BUILD fixed (critic O-C 1), it is read after the scores, and it is not a candidate.

### A0 and A2 against M (core band 0.3-0.7: 427 candidates, each decided by A0, A2 and the three M repeats)

| arm (one run) | band acc | vs M r1: arm right, M wrong / reverse (p) | vs M r2 | vs M r3 | vs mean of three | vs lane J |
|---|---|---|---|---|---|---|
| A0, no checklist | 0.7213 | 38 / 27 (0.215) | 50 / 34 (0.101) | 41 / 33 (0.416) | 46 / 30 (0.085) | 87 / 52 (0.0038) |
| A2, judge hidden | 0.6440 | 38 / 60 (0.033) | 35 / 52 (0.086) | 34 / 59 (0.012) | 38 / 55 (0.097) | 81 / 79 (0.937) |

On the same 427: M r1 0.6956, M r2 0.6838, M r3 0.7026 (range 0.0187), mean of three 0.6838, lane J 0.6393 (273;
Part 3's table rounds it to 0.6394). Per song A0 / M r1, r2, r3 / J: capo 0.537 / 0.537, 0.507, 0.567 / 0.642;
tuning 0.696 / 0.594, 0.710, 0.638 / 0.478; standard 0.821 / 0.768, 0.684, 0.800 / 0.726; closer 0.739 / 0.752,
0.732, 0.752 / 0.675; september 0.824 / 0.824 each / 0.588; boats 0.727 / 0.682, 0.682, 0.455 / 0.545. A2 per song:
0.627, 0.565, 0.747, 0.624, 0.647, 0.636.

- **"The checklist helps": not shown** (critic O-C 2: only if A0 is below every M repeat by more than M's range). A0,
  without the checklist, was above every M repeat on the same candidates, by 0.019 to 0.038, none of the three paired
  differences significant (p 0.10 to 0.42); one A0 run.
- **A2** (the judge's probability and decision hidden) is below every M repeat by more than M's range (0.6440 against
  0.6651) and level with lane J on the same candidates (81 / 79, p 0.94): Opus alone is about as right as the judge
  there; with the judge's probability shown (M) it is above both.
- F1 with overrides on the core band only (six-song mean; in-process, equal to the CLI on the arms' own lists on all
  12 within 0.0001): A0 0.9226, A2 0.9183, M r1 0.9203, M r2 0.9204, M r3 0.9193, mean of three 0.9189, lane J 0.9166.

### Options for a person: coverage (ORACLE-type: the key stands in for the person)

A spot's right answer is the key-matched pattern of its candidates plus any key note no candidate has within 50 ms of
the spot (it can be covered only by an `add` option). Spots of one candidate (keep and drop cover them by
construction, critic O-C 3) apart from the rest. Pooled over six songs; covered among the first 1 / 2 / 3 options:

| options of | one candidate | several candidates | a key note no candidate has |
|---|---|---|---|
| M r1 (641 spots) | 521: 0.714 / 0.992 / 0.994 | 103: 0.485 / 0.689 / 0.767 | 17: 0 / 0 / 0 |
| M r2 | 521: 0.714 / 0.998 / 1 | 103: 0.388 / 0.670 / 0.835 | 17: 0 / 0 / 0 |
| M r3 | 521: 0.752 / 0.990 / 0.994 | 103: 0.466 / 0.631 / 0.835 | 17: 0 / 0 / 0 |
| M, three repeats | 1,563: 0.727 / 0.994 / 0.996 | 309: 0.447 / 0.663 / 0.812 | 51: 0 / 0 / 0 |
| A0 (377 core spots) | 328: 0.732 / 1 / 1 | 39: 0.462 / 0.692 / 0.872 | 10: 0 / 0 / 0 |
| A2 | 328: 0.643 / 1 / 1 | 39: 0.385 / 0.641 / 0.769 | 10: 0 / 0 / 0 |

At two options 10 of the 1,563 one-candidate spots are not covered; on 27 of them Opus offered a single option. 39 of 1,923 M spots carried an `add` option; none matched a key note no candidate has. Beside lane J's
coverage (J-C's record, spots grouped by J's own rule, so not the same spots): band spots of several candidates 0.622
/ 0.886 / 0.952, of one 0.662 / 1 / 1.

### Review curves (ORACLE-type: the key stands in for the person)

J-C's definition, so the rows sit beside P5's: from the final list a person checks the first N candidates of an order
(N = 2, 5, 10, 20 % of the key's notes), each set to its label, and an unchecked kept candidate of the same pitch within
60 ms of a confirmed one is dropped. Orders: **Opus's** (the band's candidates by |mean of three p - 0.5|, ties by J's
`doubt_rank`, then the rest in J's order), lane J's (`doubt_rank`), **the vote's** (two- and three-tool candidates
first, `jh.vote_order`) and **random** (seed 20261208). Six-song mean F1:

| list | order | 0 % | 2 % | 5 % | 10 % | 20 % |
|---|---|---|---|---|---|---|
| P5 | Opus's | 0.9166 | 0.9214 | 0.9281 | **0.9361** | **0.9459** |
| P5 | lane J's | 0.9166 | 0.9220 | 0.9283 | 0.9352 | 0.9449 |
| P5 | the vote's | 0.9166 | 0.9209 | 0.9241 | 0.9323 | 0.9461 |
| P5 | random | 0.9166 | 0.9169 | 0.9176 | 0.9195 | 0.9218 |
| P6 | Opus's | 0.9205 | 0.9248 | 0.9311 | **0.9383** | 0.9460 |
| P6 | lane J's | 0.9205 | 0.9248 | 0.9299 | 0.9359 | 0.9450 |
| P6 | the vote's | 0.9205 | 0.9243 | 0.9272 | 0.9352 | 0.9467 |
| P6 | random | 0.9205 | 0.9208 | 0.9212 | 0.9229 | 0.9248 |

P5's rows of lane J's, the vote's and random order equal J-C's record. On P5's list at 10 %, Opus's / J's / the vote's
/ random: capo 0.9707 / 0.9684 / 0.9731 / 0.9598, tuning 0.8555 / 0.8510 / 0.8401 / 0.8303, standard 0.9422 / 0.9392
/ 0.9431 / 0.9235, closer 0.9111 / 0.9093 / 0.9089 / 0.8977, september 0.9784 / 0.9784 / 0.9760 / 0.9663, boats
0.9588 / 0.9651 / 0.9526 / 0.9394: Opus's order is ahead of J's on four songs, level on one, behind on boats; the
vote's order is ahead at 20 %. All three are far ahead of random.

Design O's own curves (each repeat's `score.json`: N spots a song in the repeat's order from its own list, against N
candidates of the other orders from lane J's list, so the starting lists differ): six-song mean at N = 10 / 25 / 50:
r1 0.9232 / 0.9281 / 0.9321, r2 0.9248 / 0.9288 / 0.9328, r3 0.9260 / 0.9300 / 0.9335; lane J's order 0.9228 / 0.9276
/ 0.9323; two- and three-list candidates first (six lists) 0.9181 / 0.9215 / 0.9248; random 0.9167 / 0.9176 / 0.9189.
Spots Opus asked a person about: 291 / 314 / 302; F1 after checking all of them 0.9329 / 0.9339 / 0.9335.

### LEARNED.md (a report, not a test)

Band accuracy of M's batches, Opus / lane J on the same candidates: first batches of a chain (18 batches, 777
candidates) 0.713 / 0.687 (+0.026); later batches that got the previous `LEARNED.md` (26, 947) 0.738 / 0.687
(+0.051); later batches that did not (13, 604) 0.679 / 0.666 (+0.013). Song and stretch differ between the groups
(the carry failed on the leak scan's word list, mostly on capo, tuning and closer; Part 3), so this does not show
that the carry helps.

### Deviations from BUILD.md and design O

1. `loso_o.py` ran unchanged. Its `--arms-cmp` compares an arm with M's mean of three only; the critic's comparison
   with every M repeat, the per-repeat band accuracy and the pooled tables are in the new `results_o.py`.
2. Coverage groups are structural (one candidate, several, a key note no candidate has). `score_o.py` moves a
   one-candidate spot to "the rest" when its options add a note, so its groups differ from repeat to repeat; its own
   numbers stay in each `score.json`.
3. The review curves use J-C's definition and N, so they sit beside P5's; design O's spot curves are given too.
4. P6's lists are scored under lane `notes2/O` (as O-B's chains), not `O`.
5. Round 1 handoff copies: `/home/user/gtv/notes/<S>/o2-P6/` (`notes.csv`, `source.json`, `options.csv` of the three
   repeats with a `repeat` column), not design O's `o-M`.
6. Film data (`film/O/`, BUILD's film section, not in O-C's row): `assets.json`, `repeat_ticks.csv` (capo, standard,
   tuning: each repeat's p, the mean, P6's keep, lane J's p and keep, played), `review_curves.json`, `numbers.json`
   (per song; minutes and dollars per chain), `example_spot.json` with the spot's picture and a 2 s clip (standard,
   B3 at 66.05 s, all three repeats keep it against lane J, played), `learned_lines.md`. No renders.

### Files

- `O/out/P6/<S>/notes.csv` and `source.json`, `O/out/P6/loso.json` (SHA-256 in marker `p6`).
- `O/out/results_o.json` (every number of this part), `O/bin/results_o.py`, `O/bin/film_o.py`.
- `/home/user/gtv/notes/<S>/o2-P6/`, `/home/user/notes/runs/round2/film/O/`.

### For X and O-C's checker

- X: P6 is not eligible and lane O's gate is not passed; the fallback named for P6 is P5. Fit on all six: 0.2-0.6.
- Checker: the rule re-derived from the answers by own code; the six P6 lists re-scored by the CLI; every attempt's
  audit (81 CLEAN under fix 3) and strace (0 hits under `o-strace-ruling`) in Part 3; coverage counted by hand on two
  batches.
