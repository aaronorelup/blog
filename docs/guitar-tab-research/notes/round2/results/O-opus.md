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
