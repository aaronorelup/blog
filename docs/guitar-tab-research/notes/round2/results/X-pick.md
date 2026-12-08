# NOTES round 2, unit X: the pick and the freeze draft

Written by the X builder of NOTES round 2 (2026-12-08, about 15:00-16:30 UTC). Numbers only: no key, tab or audio.
Every F1 is gtr-eval 0.12.1 `notes` (onset 50 ms, 50 cents, one to one) from `shared/scores.jsonl` (the CLI's lines,
latest per lane, method, fold and song). Nothing of an `h2-` song was listed, opened or run: the three held-out slugs
appear by name only. Work folder `/home/user/notes/runs/round2/X/`. Inputs and the versions used: markers `s0-all`
v1, `p2` v2, `p3` v2, `p4` v2, `p5` v2, `j-for-o` v2, `j-results` v2, `p6` v1, `o-audit-fix` v3, `o-strace-ruling`,
each with its `.checked`.

## The pick

- **Pick: P1, fusion+filters** (rule 3: no pipeline is eligible). Fallback named with it: P1 (P5 only for P6).
- **The rule's own LOSO number: 0.9174** (the rule applied to the other five songs chose P1 on all six folds: capo
  0.9385, tuning 0.8470, standard 0.9160, closer 0.8893, september 0.9713, boats 0.9425).
- A9 (the lead's decision 7): for P5 and P6 the other songs' numbers come from J models trained with the scored song's
  labels, so wherever they could be chosen the rule's own LOSO number is a little optimistic; the held-out songs are
  the clean test.

| id | mean | over P1 | beats P1 on | floor (not below both P0 and P1 by 0.005) | eligible |
|---|---|---|---|---|---|
| P0 vote5+filters | 0.9165 | -0.0009 | 3 of 6 | yes | round 1 |
| P1 fusion+filters | 0.9174 | 0 | - | yes | the pick (rule 3) |
| P2 C2 | 0.9167 | -0.0007 | 3 of 6 | yes | no: gain, B1 |
| P3 C3 | 0.9157 | -0.0017 | 1 of 6 | no (closer 0.8829) | no: gain, floor, B1; fails C's dev24 guard |
| P4 haze v2 | 0.9165 | -0.0009 | 3 of 6 | yes | no: gain, B1 |
| P5 J-for-O | 0.9166 | -0.0008 | 3 of 6 | yes | no: gain, B1 |
| P6 J-for-O + Opus | 0.9205 | +0.0031 | 4 of 6 | yes | no: gain under 0.005; lane O's gate over P5 not passed (+0.0039, capo -0.0061) |

## X/table.md, headline rows

| row | capo | tuning | standard | closer | september | boats | mean |
|---|---|---|---|---|---|---|---|
| P0 | 0.9567 | 0.8256 | 0.9249 | 0.8917 | 0.9627 | 0.9374 | 0.9165 |
| P1 | 0.9385 | 0.8470 | 0.9160 | 0.8893 | 0.9713 | 0.9425 | 0.9174 |
| P6 | 0.9507 | 0.8329 | 0.9281 | 0.8976 | 0.9725 | 0.9412 | 0.9205 |
| gaps-paper+filters | 0.9542 | 0.8217 | 0.8955 | 0.8812 | 0.9626 | 0.9420 | 0.9095 |
| J-R (report) | 0.7716 | 0.8332 | 0.8052 | 0.7718 | 0.8653 | 0.8643 | 0.8186 |
| union of five tools, recall | 0.9877 | 0.8917 | 0.9543 | 0.9469 | 0.9880 | 0.9828 | 0.9586 |
| cands v2 ceiling F1 | 0.9963 | 0.9533 | 0.9812 | 0.9778 | 0.9940 | 0.9935 | 0.9827 |

Paired block bootstrap (`X/bin/bootstrap.py`, 10 s blocks, 2,000 draws, seed 20261208), mean over six songs:
P6 - P1 +0.0031 [-0.0016, +0.0071]; P6 - P0 +0.0040 [+0.0008, +0.0074]; P1 - P0 +0.0009 [-0.0040, +0.0067];
P2 - P1 -0.0007 [-0.0067, +0.0046]; P5 - P1 -0.0008 [-0.0062, +0.0034]. Every P0-P6 list's in-process counts equal
its CLI line (42 of 42). Sums over six songs: P1 invents 373 (slap 159) and misses 340; P0 283 and 401; P6 303 and
361.

## Frozen versions and the held-out procedure

- `X/pipelines.json`: P0-P6, commands, files with SHA-256, fitted settings per song, the checked marker, the frozen
  version (P2 and P3 inputs gaps-paper V0+V2+V1+V3, fl V0+V3, gaps V4, Transkun V0, Basic Pitch V3; P4 U2rp lam 0.3,
  td 0.5, gamma 1, beta 0.5, tau_add 0.2, keep:add -1:0.3; P5 J1r a 0.25, b 0.65; P6 override 0.2-0.6, keep 0.5, mean
  p of three repeats). **P3 is flagged**: it fails lane C's dev24 guard (fusion -0.0051, fusion+filters -0.0052), so
  by design C it is reported and not frozen as a candidate; it runs on the held-out songs as a report row only.
- `X/frozen/`: 137 files (code of every lane as run, models, settings, view recipes, lane O's harness, lane R's
  recipes), SHA-256 in the draft. `X/frozen/run_heldout.sh <slug> <work>` makes 19 lists (P0-P5, the pick, U1, J1, J-R, round 1's seven
  other rows and two aliases) and scores nothing; it calls `r2lib.guard_slug` first.
- Test on boats into scratch, three times (gtr-run r2007-r2024, r2025-r2039, and r2042-r2056 on the final code, 2 cores
  each): the 19 lists byte-identical between the runs; P0, P1 and the seven round-1 rows, P2 (= `C/out/P2-six`), P3 (= `C/out/P3-six`), P4, U1, cands v1,
  cands v2, J.csv, hits, confident notes and the templates byte-identical to the frozen files; the ring model's arrays
  equal (its metadata names the scratch path). P5, J1 and J-R on boats had no fit-on-six list before: the freeze-time
  output is `X/repro/boats/lists/`.
- Lane O's held-out inputs: brief `X/frozen/O/brief/heldout.json` (SHA-256 d52ddcbb...) from the six development
  songs (gtr-run r2040, 2 cores); letters by lane O's own seed rule (`O2 letters <slug> 2026-12-08`), development
  letters reproduced 6 of 6; steps in `X/frozen/run_p6_heldout.md`.
- Draft `X/frozen-rules-2.json`, written by `X/bin/freeze_draft.py` at 2026-12-08T16:21:51Z, with lane
  R's `recipes.json` (4b6327d7...), `degrade.py` (1150f8b6...) and `run_r.sh` from marker `r-recipes` v1, checked at
  16:21 UTC. The held-out slugs h2-rise, h2-footprints, h2-hurt are listed by name only; their keys' SHA-256 are left
  for the directing session; h2-rise is scored on its primary key plus a sensitivity row on its without-roll-doubts
  variant.
- Draft v2 (2026-12-08T16:40:35Z, marker `x-pick` v2), the checker's two items on v1, no list changed: (2) round 1's
  from-scratch templates `notes/runs/e4/templates/fs-nylon.npz` (8d3b34ee...) and `fs-steel.npz` (3559e8f3...), read at
  run time by lane H's `learn2.py` (the learn stage of P4 and U1), are listed by SHA-256 under `methods.P4.model_files`
  and copied byte-identical to `X/frozen/e4/templates/` (`X/frozen/` now 139 files); (2b) `pick.rule_text` holds the
  rule's text verbatim (rules 1-5) and the lead's decision 9, with BUILD.md's SHA-256 (f92d5dba...). Every other field
  of the draft is unchanged from v1.

## Deviations

1. The tool stage of `run_heldout.sh` was tested by linking boats' existing tool outputs (`--reuse-tools`) and by a
   dry run of every tool command (`--dry-tools`), not by re-running the tools: C-A's checker already showed the
   tools and views remake byte for byte (marker `c-screen.checked`, `c-views.checked`).
2. One held-out brief serves all three slugs (nothing in it depends on the held-out song); it is built by lane O's
   `brief()` for a song that is none of the six.
3. In the rule's own LOSO, "beats P1 on at least 4" is applied to five songs as 4 of 5; lane O's stage gate on five
   songs uses the repeats' range over those five.
4. The stage gate (rule 1's last sentence) is applied to P6 over P5 only; no other pipeline adds a stage to another
   eligible one.
5. Two tables in the lanes' code hold the six songs only: `ring.py`'s own SETUP and lane J's song list (`feats.py`
   asserts the slug is in it). `xheld.py` adds the held-out slug to both before running the unchanged code; boats, a
   development song, cannot exercise that branch, so a held-out slug's first run is its first test.

Run ids: r2006 (bootstrap, 2 cores, 6 s), r2007-r2024, r2025-r2039 and r2042-r2056 (boats test, 2 cores), r2040
(lane O brief); lane notes2/X total 7.0 slot-minutes.
