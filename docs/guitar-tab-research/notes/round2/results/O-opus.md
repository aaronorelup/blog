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

### Batches

| batch | s | $ | output tokens (thinking) | turns | audit | strace hits | kept |
|---|---|---|---|---|---|---|---|
| o2-M-boats-r1-b1 | 406 | 1.749 | 30,669 (17,659) | 34 | VOID (O-K-passed, ellipsis only); CLEAN (fixed) | 0 | yes, admitted as the lead's item (2) |

- boats M r1 (one batch, 37 band notes): final F1 **0.945770** (eval **e5183**, label o2-M-r1) against lane J's
  0.937365; band accuracy Opus 0.7568, lane J 0.6486 (28 and 24 of 37; Opus right where lane J was wrong 7, the
  reverse 3, McNemar p 0.344). Superseded: e5175 (o2-M-r1, lane J's decisions only, 0.937365, while b1 read VOID)
  and e5176 (the earlier runner's o2-M-r1-rev, 0.945770, not of record).
- Stop rules after the first batch: $1.75 and 6.8 minutes, under $3 and 25 minutes, so batches stay at 40 spots; under
  12 minutes and $3, so four sessions at a time from here (the lead's decision 10).
