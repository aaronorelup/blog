# NOTES round 2, lane H: the haze, version 2 (part 1, unit H-A; part 2, unit H-B)

Unit H-A of `../BUILD.md`, built 2026-12-08 07:00-09:00 UTC by the H-A builder; lane H continues with H-B (part 2) from
`/home/user/notes/runs/round2/H/HANDOFF.md`. Code and runs: `/home/user/notes/runs/round2/H/` (`bin/`, `out/`, `logs/`).
Scores of record: gtr-eval 0.12.1 `notes` through S0's `shared/bin/score.sh` (onset F1 at 50 ms and 50 cents, one to
one; eval ids below; kinds by S0's `kinds.py`). Choices leave-one-song-out over the six development songs by S0's
`loso.choose` (declared order: lam, end threshold, theta ascending; ties within 0.0001 to the earliest). No `h2-*` file
was listed, opened or run by this unit; one process listing showed another lane's gtr-run label naming an `h2-` song
(a name only; nothing was done with it).

## In short

- **Aaron's first point, the first step deciding almost everything: answered.** Round 1's haze, rerun on six songs
  (H0), decides 92.0 to 94.5 % of all candidates in its first round (removes 94.7 to 97.4 %). The annealed schedule
  (H1, H2) decides at most 10.0 % in any step, half by step 7 to 9 and nine tenths by step 23 to 35, on every song.
  Spread out, the order of removal ranks right candidates above wrong ones better on all six songs (AUC, H2 against
  H0: 0.972 / 0.903 / 0.943 / 0.927 / 0.938 / 0.981 against 0.959 / 0.844 / 0.913 / 0.923 / 0.908 / 0.940).
- **But spread decisions alone choose worse** (H1, mean 0.7159 against H0's 0.7702): spread over many steps, round 1's
  "a note ends the ringing of its pitch once its weight reaches 0.3" lets weak re-strikes take a ringing note's
  energy. Invented notes of the kind "the same pitch still ringing" rise from 249 (H0, six songs) to 595 (H1); tuning
  alone 59 to 257.
- **Aaron's second point, a length per note: built (H2).** Each standing note chooses its end (2 s, one of the next
  six onsets, or where the guitar models' frame roll falls) by playing it against the recording; after its end it
  dies away in 30 ms; and a later note of the same pitch ends a ringing one only if "re-struck" fits the recording
  better than "still ringing". Ringing re-strikes invented: 595 to 249 (H1 to H2), F1 0.7159 to **0.7629** (+0.047),
  better than H1 on every song. Against round 1's haze (H0, 0.7702) it is level: -0.0073 on the mean, higher on
  september (+0.006), lower on the other five by 0.004 to 0.017.
- **H2 does not beat grid 2's gate**, the design's baseline (the crude rule "only a clear attack, partials rising 1.5
  times, ends a ringing note", H1g). Whole songs, leave one song out: H1g **0.7736** against H2's 0.7629 (-0.0107 for
  H2; H2 higher only on september and boats, by 0.005), and H1g is also above round 1's haze (+0.0034). Ringing
  re-strikes invented: H1g 178, H2 249. On the six 30 s segments the two are level (0.7926 against 0.7969). So the
  annealed schedule with the crude attack gate is the best haze of this unit; the two-hypothesis test as built lets
  more ghosts through on the nylon song (tuning: 71 against 45) and loses recall there (0.551 against 0.594).
- **None of this is near the tools** (gaps-paper 0.9094, vote5+filters 0.9165, fusion+filters 0.9174 on the same
  songs): the haze alone stays a weak transcriber, as the design said. Its use is the per-note evidence: **U3 v0**,
  `cands/<S>/H.csv` on cands v1, delivered (marker `h-cols-v1`, 08:44:38 UTC). Its final weight alone separates right
  from wrong candidates with AUC 0.80 to 0.91 per song.

## In short, part 2 (unit H-B, 2026-12-08 08:53-11:30 UTC)

- **The rolls prior is the haze's one large step.** H4 (H3o plus a prior per candidate from the rolls and votes of fl,
  gaps and Transkun, fitted on GuitarSet dev24 only, no gaps-paper or Basic Pitch input) reaches **0.8564** leave one
  song out, +0.0935 over H2 (0.7629) and +0.1008 over H3o. Every fold chose gamma 1, beta 0.5 and the lowest final
  threshold, 0.05: precision 0.966, recall 0.772 on the mean. Invented notes fall from 671 (H2, six songs) to 129;
  ringing re-strikes from 249 to 23. Still below every tool (gaps-paper 0.9094).
- **Templates for every pitch did not help.** Pooled per-song templates with a decay fitted on the model's own tail
  window (H3o) 0.7556, with ring.py's decay (H3, BUILD.md's) 0.7429, against H2's round-1 templates 0.7629. ring.py's
  time constants (fitted 50-650 ms after the onset) are 2 to 3.5 times shorter than the decay over the frames the
  model's tail covers (0.3-1.2 s), measured key-free before either arm ran; so H4 on was built on H3o.
- **The add step and residual onsets add nothing.** H5 (forward gain with explaining away, tau_add chosen per fold)
  0.8570 against H4's 0.8564. Its adds do not survive the next drops; the 18 to 132 residual-onset candidates a song
  never stand at the end. **Key notes found that no tool has: 0 of 179** in every arm with the prior (H4, H5, U1, U2,
  U2rp, P4) and in the two arms whose lists keep the tools' notes (H0-refine, U2r); without the prior H3 6, H3o 5,
  H3f 8 (H-A: H0-flat 6, H1 7, H1g 8, H2 3). (`p4` v1 said "0 in every H-B arm": its count left out H3, H3o and H3f.)
- **As a refiner, the haze cannot beat vote5+filters.** U2 (the haze on the candidate table) 0.8570: precision 0.93 to
  0.99, but recall 0.64 to 0.88 (vote5+filters: 0.78 to 0.96); the drops at end threshold 0.5 (the one setting H2's
  folds chose) remove real notes the tools found. U2r (vote5+filters on, the rest only through adds): the nested choice keeps
  vote5+filters unchanged on every song. U2rp (the starts protected from drops, so the final weight decides): 2 notes
  added on closer, 1 right. **P4 = 0.916526** (nested over every option of every arm built), vote5+filters 0.916510,
  fusion+filters 0.9174: **not eligible** (the rule needs 0.9224). Its frozen version (fit on six) is U2rp keeping every
  vote5+filters note and adding any other candidate standing at final weight 0.3 or more.
- **Aaron's first point holds for every new arm:** no step decides more than 10.0 % of the candidates; half are decided
  by step 7, nine tenths by step 22 to 27; the removal order ranks right above wrong better with the prior (AUC
  0.930-0.992 for H4, against H2's 0.903-0.981).
- **Aaron's second point, lengths:** the fitted note ends score lower than vote5+filters' own offsets on offset F1 on
  five of six songs (a weak measure: the keys' offsets are the tabs' note values).
- **Delivered:** `h-cols-v1` fixed (the forward-gain solver; checker passed), `h-cols-v2a` (10:32:36 UTC) and `h-cols-v2`
  = U3 v1 from H4's model (10:33:06 UTC), both on cands v2; `p4` (11:04:47 UTC). U3 v1's final weight separates right
  from wrong candidates on cands v2 with AUC 0.930 / 0.816 / 0.880 / 0.830 / 0.911 / 0.905 (v2a, H2's model: 0.912 /
  0.790 / 0.854 / 0.830 / 0.884 / 0.881).
- **Corrected after the check of `p4` v1** (`p4.failed`, 11:35:25 UTC; text only, `p4` v2 at 11:38:22 UTC): key notes
  found that no tool has (above and in "Part 2: adds and notes no tool has"), the H3f row of the errors-by-kind table
  (R 0.7246, P 0.7726) and H4's grid at gamma 0, beta 0.5 (P 0.971). P4's lists, `loso.json` and the frozen recipe are
  unchanged.

## Runs (gtr-run lane notes2/H)

| run | what | cores | wall s | slot wait s |
|---|---|---|---|---|
| r1801 | templates for closer, september, boats (round 1's `learn.py`, key-free); H2 smoke test (capo segment) | 2 | 148.1 | 0 |
| r1823, r1825, r1826, r1827 | ring-margin smoke tests on the capo, tuning, standard segments (light, no slot) | 1 thread, nolock | 20-28 each | |
| r1846 | `evidence.py` smoke test on capo into scratch (light, no slot) | 1 thread, nolock | 18.0 | |
| r1866 | the lane's one chain: H2 smoke on three segments; H0 (six songs whole + segments); H1 (6-point grid, whole; 2 points on segments); H1g on segments; H2 (whole, 6 points on capo and 4 elsewhere; 2 points on segments); U3 v0 | 2 | 4,424.3 | 1,191.4 |
| r1873 | chain C: H1g on six whole songs, lam 0.3 and 1.0 at end threshold 0.5 | 2 | 343.6 | 83.3 |

Slot time: **81.9 slot-minutes** (r1801 2.5, r1866 73.7, r1873 5.7) against the unit's 60 (+37 %, under the "by
half" line); the debug runs used one thread outside the slots for about 2 minutes. CPU 6,705 s in r1866; peak RSS
1.3 GB. The label of r1866 names H0 only: the chain was merged into one slot acquisition after a 20-minute wait (see
"Deviations").

## What was built

- **H2.0** (`bin/common.py`): six songs, no key at run time. Tuning, capo and cents from S0's `shared/facts/<S>.json`
  (cents from the audio: capo +3, tuning -10, standard +3, closer +1, september +5, boats 0); tool notes and rolls
  from S0's `r2lib` (round 1's frozen outputs); percussive onsets = S0's `shared/hits/<S>.csv` (all rows; identical to
  round 1's v-03 taps on capo, 910 of 910). Round 1's learned templates for capo, tuning, standard; the same recipe
  (`bin/learn.py`) for closer (976 confident notes, 13 pitches fitted), september (387, 15), boats (200, 14). The six
  30 s segments: round 1's film segments (capo 12.76 s, tuning 25.0 s, standard 0.0 s) and 30.0 s for closer,
  september, boats (declared before any score).
- **H0** (`bin/haze.py`): round 1's haze unchanged apart from the inputs above; flat and refine starts, lam 0.1 and 0.3.
- **H1** (`bin/anneal.py --arm H1`): the design pilot's schedule (60 steps, ramp 40, one damped update a step, at most
  10 % of the standing set dropped a step, attack ranked under the cap, strings rule from step 20, round 1's add test
  from step 45), round 1's tail rule.
- **H1g** (`--arm H1g`): H1 + grid 2's gate (a candidate ends a ringing note only with partials rising 1.5 times).
- **H2** (`--arm H2`): H1 + a length per note + the ringing-or-re-struck test (`bin/model.py`: `_choose_end`,
  `_ring_test`). Ends: every 5 steps from step 20, each standing note with weight >= 0.3 takes the end among {2 s,
  the next 6 onset clusters, the frame where the mean frame roll of fl and gaps-paper at its pitch falls under 0.3}
  that minimises D(V | Vhat) over its tail frames; after the end a release with a 30 ms time constant. Ringing or
  re-struck: every 5 steps from step 5, for each standing note j inside the sustain of the previous standing note k of
  its pitch, D over j's attack and 1 s after it under "k rings on, j absent" against "k ends at j (then its release),
  j present at its best gain"; j ends k only if the second fits better (margin 0; see "Deviations").
- **U3 v0** (`bin/evidence.py`): below.

Final code SHA-256 (first 16): `common.py` 45439aab40fc1b7d, `model.py` e229e5861d4dea2f, `haze.py` 78aae89e1aa8f8d7,
`anneal.py` e2b878df667cf869 (edited during r1866 only to add the budget switches `H/skip-<arm>` and `H/grid-<arm>`,
read at process start; no rule changed), `learn.py` d4388f1578181915, `evidence.py` 128726ed2b69b013, `emit.py`
a356c44baab62102, `score_h.py` a3653ec5ac2ce036. Key-free: `common.py`, `model.py`, `haze.py`, `anneal.py`, `learn.py`,
`evidence.py`, `emit.py` never open `/home/user/gtv/truth/`; keys are read only by `score_h.py`, `report.py`,
`segloso.py` (labels and scores) and S0's `score.sh`.

## H0: round 1's haze on six songs

| arm | capo | tuning | standard | closer | september | boats | mean |
|---|---|---|---|---|---|---|---|
| H0 flat | 0.8547 (e3993) | 0.6592 (e3995) | 0.7453 (e3997) | 0.7530 (e4000) | 0.8035 (e4002) | 0.8056 (e4003) | **0.7702** |
| H0 refine | 0.9572 (e4006) | 0.8159 (e4008) | 0.9138 (e4010) | 0.8849 (e4012) | 0.9523 (e4014) | 0.9302 (e4016) | **0.9090** |
| round 1 flat (three songs) | 0.8532 | 0.6516 | 0.7433 | | | | |
| round 1 refine (three songs) | 0.9572 | 0.8142 | 0.9145 | | | | |

LOSO choices: flat lam 0.3 for every fold, theta 0.50 (0.55 on tuning and boats); refine lam 0.1, keep 0, add 0.95
(0.90 on boats): round 1's own choices. **Reproduction check (within 0.005 of round 1):** capo flat +0.0015, standard
flat +0.0020, capo refine 0.0000, tuning refine +0.0017, standard refine -0.0007 pass; **tuning flat +0.0076 does not**.
The inputs changed by design (H2.0): the cents offset from the audio (-10 against the key's -9 that round 1 read) and
round 1's frozen tool lists from `r2lib` (the fl and gaps lists round 1's haze read are other copies of the same runs,
onsets within about 1 ms). Not isolated (it is higher, not lower).

**Isolated by H-A's checker** (`markers/h-cols-v1.failed`, 09:09 UTC; `haze.py` unchanged, inputs swapped, scored by
the gtr-eval CLI at round 1's own choice, lam 0.3, theta 0.55): cents -9 (round 1's, from the key) with round 1's tool
copies gives **0.651643** (347 of 437), round 1 exactly; cents -9 with S0's copies 0.652256 (+0.0007); cents -10 (from
the audio, as built) with round 1's copies 0.657944 (+0.0063). So the haze code reproduces round 1 exactly on round 1's
inputs, and the +0.0076 is the key-free cents offset (H2.0, by design) plus +0.0007 to +0.0013 from the tool copies.
No code change can move the number of record without reading the key's cents; the checker cannot waive the 0.005 band,
so **accepting "exact on round 1's inputs" as the H0 check is the directing session's decision** (H-B, 2026-12-08).

## Aaron's first point: share decided per step

A candidate's decision step is its last removal if it never came back. At each song's LOSO choice (H0: flat lam 0.3;
for H0 a step is a round of 20 updates):

| song | candidates | H0: decided in round 1 (removed) | H1: largest step, steps to 50 % / 90 % | H2: largest step, steps to 50 % / 90 % |
|---|---|---|---|---|
| capo | 37,976 | 94.5 % (96.1 %) | 10.0 %, 7 / 26 | 10.0 %, 7 / 23 |
| tuning | 30,731 | 92.4 % (97.4 %) | 10.0 %, 7 / 23 | 10.0 %, 7 / 23 |
| standard | 24,556 | 92.0 % (95.2 %) | 10.0 %, 9 / 28 | 10.0 %, 7 / 24 |
| closer | 37,764 | 92.4 % (94.7 %) | 10.0 %, 9 / 35 | 10.0 %, 7 / 26 |
| september | 19,997 | 93.1 % (96.5 %) | 10.0 %, 8 / 25 | 10.0 %, 7 / 23 |
| boats | 10,655 | 93.5 % (96.0 %) | 10.0 %, 7 / 26 | 10.0 %, 7 / 23 |

Labels (a key note of the candidate's pitch within 50 ms; record only): right candidates removed in round 1 (H0) or
in steps 1-19 (H1, H2): capo 70 / 31 / 28, tuning 233 / 112 / 114, standard 129 / 39 / 64, closer 178 / 89 / 102,
september 82 / 36 / 37, boats 33 / 3 / 9. Removal-order AUC (right against wrong, standing last, final weight as the
tie-break):

| arm | capo | tuning | standard | closer | september | boats |
|---|---|---|---|---|---|---|
| H0 flat | 0.959 | 0.844 | 0.913 | 0.923 | 0.908 | 0.940 |
| H1 | 0.969 | 0.901 | 0.946 | 0.931 | 0.939 | 0.983 |
| H2 | 0.972 | 0.903 | 0.943 | 0.927 | 0.938 | 0.981 |

The candidates cover 811 / 590 / 662 / 1,141 / 416 / 231 of the 815 / 628 / 679 / 1,149 / 417 / 232 key notes. Runs
took 64 to 180 steps (after the ramp, drops trickle a few a step, so the stop rule of three quiet steps often waits).

## Scores, leave one song out (whole songs)

| arm | capo | tuning | standard | closer | september | boats | mean |
|---|---|---|---|---|---|---|---|
| H0 flat | 0.8547 (e3993) | 0.6592 (e3995) | 0.7453 (e3997) | 0.7530 (e4000) | 0.8035 (e4002) | 0.8056 (e4003) | **0.7702** |
| H1 | 0.8200 (e4060) | 0.5422 (e4061) | 0.7143 (e4062) | 0.7105 (e4063) | 0.7434 (e4064) | 0.7648 (e4065) | **0.7159** |
| H2 | 0.8503 (e4083) | 0.6449 (e4084) | 0.7388 (e4085) | 0.7453 (e4086) | 0.8097 (e4087) | 0.7883 (e4088) | **0.7629** |
| gaps-paper (S0 ref) | 0.9536 | 0.8217 | 0.8955 | 0.8812 | 0.9626 | 0.9420 | 0.9094 |
| vote5+filters (S0 ref) | 0.9567 | 0.8256 | 0.9249 | 0.8917 | 0.9627 | 0.9374 | 0.9165 |
| fusion+filters (S0 ref) | 0.9385 | 0.8470 | 0.9160 | 0.8893 | 0.9713 | 0.9425 | 0.9174 |

Choices: H1 lam 0.3 / end threshold 0.5 / theta 0.60 (capo, tuning), lam 0.3 / 0.15 / 0.60 (standard, closer, boats),
lam 1.0 / 0.15 / 0.45 (september). H2: lam 0.3 / end threshold 0.5 for every fold, theta 0.60 (0.55 on standard),
chosen among the four settings run on all six songs. ORACLE (best option on the song itself): H2 0.8532 / 0.6643 /
0.7520 / 0.7453 / 0.8150 / 0.7883.

Errors by kind (S0's classifier) at those choices:

| arm | song | P | R | found | missed | invented: timing, slap, ring, octave, other |
|---|---|---|---|---|---|---|
| H0 flat | capo | 0.8367 | 0.8736 | 712 | 103 | 139: 3, 50, 32, 6, 48 |
| H0 flat | tuning | 0.8000 | 0.5605 | 352 | 276 | 88: 10, 0, 59, 4, 15 |
| H0 flat | standard | 0.7326 | 0.7585 | 515 | 164 | 188: 14, 87, 44, 26, 17 |
| H0 flat | closer | 0.7498 | 0.7563 | 869 | 280 | 290: 5, 98, 81, 49, 57 |
| H0 flat | september | 0.8403 | 0.7698 | 321 | 96 | 61: 1, 0, 23, 15, 22 |
| H0 flat | boats | 0.8700 | 0.7500 | 174 | 58 | 26: 3, 0, 10, 0, 13 |
| H1 | capo | 0.7805 | 0.8638 | 704 | 111 | 198: 5, 56, 79, 10, 48 |
| H1 | tuning | 0.5143 | 0.5732 | 360 | 268 | 340: 27, 0, 257, 17, 39 |
| H1 | standard | 0.7296 | 0.6996 | 475 | 204 | 176: 12, 74, 49, 27, 14 |
| H1 | closer | 0.7422 | 0.6815 | 783 | 366 | 272: 5, 80, 113, 27, 47 |
| H1 | september | 0.7146 | 0.7746 | 323 | 94 | 129: 8, 4, 84, 9, 24 |
| H1 | boats | 0.8519 | 0.6940 | 161 | 71 | 28: 2, 0, 13, 0, 13 |
| H2 | capo | 0.8503 | 0.8503 | 693 | 122 | 122: 4, 42, 40, 2, 34 |
| H2 | tuning | 0.7775 | 0.5510 | 346 | 282 | 99: 15, 0, 71, 4, 9 |
| H2 | standard | 0.7382 | 0.7393 | 502 | 177 | 178: 14, 66, 42, 37, 19 |
| H2 | closer | 0.8100 | 0.6902 | 793 | 356 | 186: 6, 58, 67, 30, 25 |
| H2 | september | 0.8661 | 0.7602 | 317 | 100 | 49: 2, 0, 19, 4, 24 |
| H2 | boats | 0.8255 | 0.7543 | 175 | 57 | 37: 3, 0, 10, 4, 20 |

Ringing re-strikes invented, six songs: H0 249, H1 595, H2 249. H2's precision is the highest of the three on four
songs (capo 0.8503, standard 0.7382, closer 0.8100, september 0.8661; H0 is higher on tuning and boats); its recall
stays the nylon songs' limit (tuning 0.551), as in round 1. Not measured in this unit: the pilot's tail ratio before and after, recall of real
repeated notes, offset F1 (H-B may add them from the saved `offset` and `tail_end`).

## H1g, H2 and the rest on the six 30 s segments

Two settings ran on every segment (lam 0.3 and 1.0 at end threshold 0.5); leave one segment out over them and theta
(in-process F1, r2lib's matching = gtr-eval's; `out/segloso.json`):

| arm | capo | tuning | standard | closer | september | boats | mean |
|---|---|---|---|---|---|---|---|
| H0 flat (lam 0.1, 0.3) | 0.8792 | 0.6458 | 0.8494 | 0.7444 | 0.7703 | 0.7665 | 0.7759 |
| H1 | 0.8778 | 0.5714 | 0.8421 | 0.7029 | 0.7665 | 0.7658 | 0.7544 |
| H1g (grid 2's gate) | 0.9014 | 0.6738 | 0.9048 | 0.7023 | 0.8082 | 0.7652 | 0.7926 |
| H2 | 0.9055 | 0.6632 | 0.8916 | 0.7529 | 0.8000 | 0.7686 | **0.7969** |

H1g at the pilot's setting reproduces the pilot's grid 2 (capo 0.885, tuning 0.693 at lam 0.3, theta 0.5; standard
0.884 against the pilot's 0.871, the key crop now from S0's `load_key`). **The ring-margin smoke test** (H2, lam 0.3,
end threshold 0.5, best theta per segment, so an oracle): margin 1 (the design's lam x mass_j) 0.877 / 0.681 / 0.897
(capo / tuning / standard); margin 0.3 on capo 0.901; margin 0 0.918 / 0.680 / 0.892. Margin 1 missed real re-plucks
on capo (18 of 102 key notes, most of them repeated notes with clear attacks); margin 0 went into every run of record.

## H1g on whole songs

Run after r1866 came in under the budget line (r1873), at the pilot's grid 2 setting: lam 0.3 and 1.0 at end
threshold 0.5 (two settings, against H2's four).

| arm | capo | tuning | standard | closer | september | boats | mean |
|---|---|---|---|---|---|---|---|
| H1g | 0.8554 (e4111) | 0.6920 (e4112) | 0.7486 (e4113) | 0.7583 (e4114) | 0.8043 (e4115) | 0.7830 (e4116) | **0.7736** |
| H2 | 0.8503 (e4083) | 0.6449 (e4084) | 0.7388 (e4085) | 0.7453 (e4086) | 0.8097 (e4087) | 0.7883 (e4088) | **0.7629** |
| H0 flat | 0.8547 (e3993) | 0.6592 (e3995) | 0.7453 (e3997) | 0.7530 (e4000) | 0.8035 (e4002) | 0.8056 (e4003) | **0.7702** |

Choices: lam 0.3, end threshold 0.5 for every fold; theta 0.55 (standard 0.35, september 0.50).

| arm | song | P | R | found | missed | invented: timing, slap, ring, octave, other |
|---|---|---|---|---|---|---|
| H1g | capo | 0.8402 | 0.8712 | 710 | 105 | 135: 2, 62, 21, 8, 42 |
| H1g | tuning | 0.8289 | 0.5939 | 373 | 255 | 77: 11, 0, 45, 6, 15 |
| H1g | standard | 0.7268 | 0.7717 | 524 | 155 | 197: 15, 102, 19, 33, 28 |
| H1g | closer | 0.7948 | 0.7250 | 833 | 316 | 215: 5, 86, 43, 44, 37 |
| H1g | september | 0.8102 | 0.7986 | 333 | 84 | 78: 3, 5, 34, 7, 29 |
| H1g | boats | 0.7731 | 0.7931 | 184 | 48 | 54: 3, 0, 16, 3, 32 |

Decisions per step as H1 and H2 (largest step 10.0 %, half by step 7, nine tenths by step 23 to 25); removal-order
AUC 0.971 / 0.906 / 0.947 / 0.931 / 0.939 / 0.981. **The gate H2 had to beat is not beaten** (H2 -0.0107 on the
mean, lower on four songs). Where H2 loses: tuning (-0.047: 282 missed against 255, ring ghosts 71 against 45) and
closer (-0.013). A reading, not tested: the fitted "re-struck" gain lets a ghost explain the ringing energy as well as
the earlier note does, and at margin 0 a tie goes to "re-struck"; the attack gate asks for evidence the ringing note
cannot give. An H2 test that also asks for an attack (j ends k only if it fits better and jump >= 1.5) is the obvious
next arm.

## U3 v0: evidence per candidate for lane J

`cands/<S>/H.csv` + `H.json` on cands v1 (marker `h-cols-v1`, 08:44:38 UTC), from H2's model at the setting each
song's own fold chose without it: lam 0.3, end threshold 0.5 for every fold (`settings_chosen_on` lists the other five
songs for each). The final model is rebuilt exactly from the run's saved state (gains, cuts, ends, percussive and
background activations). A candidate is matched to the haze candidate of its pitch nearest in onset within 30 ms; an
unmatched one is evaluated at gain 0 (its forward gain only). Columns: `h_standing`, `h_w_final`, `h_death_step`,
`h_dkl_remove` (standing), `h_dkl_add` (not standing), `h_explained_by_ringing`, `h_jump`, `h_end_s` (standing),
`h_tail_fit` (standing), `h_perc_near` (top-10 % hits within 50 ms); their meanings are in each `H.json`. All six
files pass `shared/bin/table.py`'s checks.

| song | rows | matched | unmatched (gain 0) | standing | CPU s |
|---|---|---|---|---|---|
| capo | 1,647 | 1,458 | 189 | 800 | 7.6 |
| tuning | 1,098 | 871 | 227 | 415 | 4.9 |
| standard | 1,358 | 1,144 | 214 | 557 | 5.5 |
| closer | 2,027 | 1,857 | 170 | 930 | 7.7 |
| september | 727 | 634 | 93 | 343 | 3.8 |
| boats | 478 | 420 | 58 | 203 | 2.9 |

A report, key side (labels = gtr-eval's one-to-one match of the candidates to the key): AUC of each column for right
against wrong candidates (rows with a value):

| song | h_standing | h_w_final | h_dkl_remove | h_dkl_add | h_explained_by_ringing | h_jump | h_tail_fit | h_perc_near |
|---|---|---|---|---|---|---|---|---|
| capo | 0.877 | 0.913 | 0.724 | 0.676 | 0.150 | 0.822 | 0.480 | 0.493 |
| tuning | 0.796 | 0.802 | 0.512 | 0.663 | 0.287 | 0.821 | 0.445 | 0.505 |
| standard | 0.839 | 0.851 | 0.565 | 0.635 | 0.289 | 0.767 | 0.542 | 0.499 |
| closer | 0.818 | 0.834 | 0.652 | 0.601 | 0.276 | 0.714 | 0.485 | 0.476 |
| september | 0.871 | 0.882 | 0.542 | 0.702 | 0.248 | 0.775 | 0.705 | 0.497 |
| boats | 0.861 | 0.881 | 0.766 | 0.643 | 0.205 | 0.754 | 0.478 | 0.526 |

(`h_explained_by_ringing` below 0.5: a candidate whose gain the ringing notes take is more often wrong, as intended.)
Whether these add to what the votes and rolls already say is lane J's ablation (G5).

## For the film

`/home/user/notes/runs/round2/film/H/` with `assets.json` (64 entries): every segment run with every step (H0 with
round 1's weights every 2 updates of its first round; H1, H1g, H2 with each step's weights and standing sets; H2 also
each step's note ends), 18 MB. Data only; no audio clips were made in this unit (the model's sound per step can be
rebuilt from `steps.npz` and the recording's CQT; H-B or the film session).

## Deviations from BUILD.md, and why

1. **One slot acquisition.** The first job waited 19.9 minutes for a slot (07:10-07:30) behind other lanes; the H0
   chain and H1, H1g, H2, U3 were merged into one gtr-run job (r1866) so the lane did not re-enter the queue. Its label
   names H0 only. U3 was to wait inside the slot for H2's choices (written by `score_h.py` outside it); they were ready
   before the segment runs ended, so it did not wait.
2. **Budget cuts made while it ran** (projected 110 slot-minutes against 60 at 07:52): H1g whole songs cut (then run
   afterwards as chain C, once r1866 came in at 74 slot-minutes); H2 whole songs cut from 6 to 4 grid points (lam 0.3
   and 1.0 at end thresholds 0.15 and 0.5) from tuning on, capo having all 6 (its two extra points are not options);
   segments run at 2 points per annealed arm (lam 0.3 and 1.0 at end threshold 0.5), not 6.
3. **Ring margin 0, not 1** (H2.2's "by the margin lam x mass_j"), chosen after the three-segment smoke test above, on
   development keys, like the pilot's jump threshold. Also from the smoke tests: j's gain under "re-struck" is fitted
   (Newton) instead of taken from the current fit, which under "still ringing" is near 0 and could never win (the
   first version, in r1801, reached 0.838 on the capo segment at its best theta, 21 of 102 key notes missed).
4. **Natural end 2 s** (round 1's tail), not 3 s; the end options do not yet include the string assignment (H2.6, H-B).
5. **U3 v0 from H2's model on every-pitch candidates** (U1-style), not the U2 union model (that is U3 v1, H-B).
6. **H0 tuning flat** outside the 0.005 reproduction check (+0.0076), above.

## For consumers

- Lane J: `cands/<S>/H.csv` on cands v1 now; H-B writes the v2 file from the same H2 runs (`HANDOFF.md`).
- H-B: settings chosen at H2 by every fold: lam 0.3, end threshold 0.5 (one distinct setting), so from H3 on each song
  runs at that one setting. H1g (the attack gate) chose the same setting and scored higher than H2; H-B's arms may be
  worth building on H1g's tail rule as well as H2's (`--arm H1g` in `anneal.py`), as BUILD.md lets every built arm
  stay in P4's nested choice.

## Part 2 (unit H-B): what was built

Code in `/home/user/notes/runs/round2/H/bin/`; H-A's files are unchanged except `evidence.py` (one import, below).

- **The checker's fix (`fgain.py`).** H-A's checker failed `h-cols-v1` on `h_dkl_add` and `h_explained_by_ringing`:
  `model._forward_gain` started Newton at 0.1 x max((V - X0) / w), which tiny template weights make 1e9 to 1e25, and
  did not converge. `fgain.py` finds the maximum of the concave forward gain inside a bracket (0, sum V / (sum w +
  lam)] by a safeguarded Newton (bisection whenever Newton leaves the bracket). `evidence.py`, `evidence2.py` and
  `anneal2.py` import it; `model.py` is unchanged. U3 v0 was rerun on the saved H2 runs (r1902, no haze rerun) and
  `h-cols-v1` rewritten (v0.1, 09:17:19 UTC); the checker passed it (`h-cols-v1.checked`, every row of both columns
  now agrees). Item 1 of the same failure (H0 tuning flat +0.0076) has no code fix; see the H0 section.
- **H3, templates for every pitch (`learn2.py`).** (1) Round 1's per-pitch learner with S0's confident notes (tiers
  conf5 and conf3: 792 / 503 / 571 / 1,014 / 405 / 207 notes) instead of round 1's fl-and-gaps-paper agreement; pitches
  with 4 or more confident notes are fitted (10 / 13 / 15 / 13 / 16 / 14 pitches). (2) A pooled source-and-filter
  template for every pitch: the fitted templates read at their partials 1-30 are decomposed in the log domain into a
  partial-by-time shape per register (strings 6-5, 4-3, 2-1) plus a smooth body response over frequency (12 knots),
  by alternating weighted least squares; every pitch's template is rebuilt from them through the CQT's measured response
  to one sinusoid. (3) A fitted pitch keeps its own fit shrunk toward the pooled one, weight n / (n + 8). (4) A decay
  per pitch, two versions: `pooled-<S>.npz` with ring.py's fitted decays (BUILD.md's H3), `pooledo-<S>.npz` with a
  decay fitted on the frames the model's tail covers (below).
- **The decay: ring.py's taus do not fit the model's tail.** ring.py (checked at 08:03) fits each partial's decay from
  50 to 650 ms after the onset; the model's tail starts 300 ms after the onset and lasts up to 2 s. Measured key-free
  before any H3 run, on confident notes with no note of the same pitch or octave in the next 1.3 s: the CQT magnitude
  at the fundamental (plus half the octave) from 0.3 to 1.2 s decays with a median time constant of 0.72 s (capo),
  1.18 s (tuning), 0.75 s (standard), against ring.py's 0.28 / 0.33 / 0.41 s for the same notes (round 1's
  FluidSynth decay, median over the pitches: 0.84 s steel, 1.01 s nylon). Song medians of the own fit: 0.70 / 1.05 / 0.67 / 0.50 / 0.85 / 0.52 s; of ring.py over the
  played range: 0.26 / 0.34 / 0.54 / 0.27 / 0.40 / 0.32 s. So both were run: **H3** (ring.py's decay, as BUILD.md
  says) and **H3o** (own decay), both in the nested choice; H4 and later build on H3o, decided on that key-free
  measurement before either was scored. A third, diagnostic version after P4 was delivered, **H3f** (pooled templates
  with round 1's decay, `mk_pooledf.py`), separates the two changes.
- **H4, the rolls prior (`prior.py`).** pi_k = logistic(c0 + c1 roll + c2 votes + c3 frame): roll = mean onset roll of
  fl and gaps at the pitch (max within +-3 frames), votes = how many of fl, gaps and Transkun have the note within 50
  ms, frame = mean frame roll of fl and gaps over the next 50 ms. **No gaps-paper or Basic Pitch input** (critic A6).
  Fitted on GuitarSet dev24 only (24 clips, 154,170 candidates built like the haze's: every pitch 40-84 at every onset
  cluster of fl, gaps, Transkun and flux onsets; 3,640 labelled right by a truth note within 50 ms): c0 -6.406,
  c1 5.103 (roll), c2 1.006 (votes), c3 3.424 (frame); AUC in sample 0.996 (r1887, 9 s). In the haze: sparsity
  lam_k = lam(n) ((1 - pi_k) / mean(1 - pi))^gamma, rank weight x attack x pi_k^beta, and a warm start a_k(0)
  proportional to 0.05 + pi_k when gamma or beta > 0. gamma x beta in {0, 0.5, 1}^2, the full 3 x 3 (gamma = beta = 0
  is H3o itself).
- **H5, the add step (`anneal2.py`).** From step 20, every 5 steps: a candidate not standing (attack required, at
  most twice) comes back at its best gain if its forward gain per unit mass, computed with every standing note allowed
  to ring on to its natural end (explaining away), exceeds tau_add; at most 2 % of the standing set per add step;
  round 1's add test is off. Residual onsets: after a 20-update fit with every start candidate on, where the harmonic
  onset function of the positive residual at a pitch peaks above its 99.9th percentile over the song, the residual
  holds at least 50 % of the recording under the pitch's attack template over 40 ms, and no candidate of that pitch is
  within 30 ms, a new candidate starts at gain 0 and can enter only through the add step. tau_add in {0.1, 0.2, 0.4},
  set from the key-free spread of U3 v0's `h_dkl_add` (its 90th percentile is 0.14 to 0.30 by song) before any run.
- **U2 and U2r, the refiner (P4's arms).** U2: candidates = the rows of the candidate table in range (cands v1, pinned
  as `H/cands_v1/`: the five tools at any vote count plus the mean roll decoded at 0.05, the design's U2 pools), plus
  residual onsets; flat start or the prior's warm start. U2r: vote5+filters (S0's `ref/`, its own onsets) on, every
  other table row and residual onset at gain 0, reachable only through adds; its thresholds are keep:add (a start kept
  at final weight >= keep, keep -1 = every vote5+filters note; another candidate kept at >= add, 9 = never), so its
  first option, every vote5+filters note and no add, is vote5+filters itself. Both at lam 0.3 and end threshold 0.5,
  H2's tails, pooled templates with the own decay.
- **The nested choice (`score2.py`).** Every new arm's options are its settings by (lam, end threshold, gamma, beta,
  tau_add) and the final threshold (0.05 to 0.95; H-A's arms keep 0.20 to 0.95); one LOSO choice per song on the other
  five songs' own runs (S0's `loso.choose`). **P4** is one nested choice among every option of every arm built
  (H0-H5, U2, U2r, U2rp; 3,552 options): the arm, its setting and its threshold are all chosen for each song on the
  other five. Fit on six (the frozen version) = the option with the best six-song mean. **U1** (the haze alone, a
  report) is the same nested choice among the every-pitch arms only (H0 flat, H1, H1g, H2, H3, H3o, H4, H5; 490
  options).
- **U2rp** (added after U2r's first song showed why U2r cannot edit: its drops remove starts, and a removed start
  cannot be kept by any keep threshold): U2r with `--protect-starts`, no vote5+filters note dropped during the run,
  the keep threshold deciding each start on its final weight. Same grid as U2r. In the nested choice like every arm.

## Part 2 (unit H-B): runs and budget (gtr-run lane notes2/H)

| run | what | cores | wall s | slot wait s |
|---|---|---|---|---|
| r1881, r1885 | H3 template learner test on boats (r1881 stopped on a scalar bug, fixed) | 2 | 13.1, 25.9 | 16.0, 46.9 |
| r1887 | H4 prior fitted on GuitarSet dev24 | 2 | 9.5 | 0 |
| r1890 | smoke test: `anneal2.py` reproduces H-A's H2 capo segment run (weights within 1.2e-7, standing sets equal) | 2 | 15.1 | 0 |
| r1894, r1895, r1901, r1906 | debug: U2r, H5 and residual-onset paths on boats; the fixed forward gain; `evidence2.py` on boats (outputs to scratch) | 1 thread, nolock | 16.1, 12.7, 8.2, 3.1 | |
| r1902 | U3 v0 rerun with the fixed forward gain, six songs (the `h-cols-v1` fix) | 1 thread, nolock | 40.4 | |
| r1914 | chain 1: H3 templates for six songs; H3o and H4's 3 x 3 grid; H3 (ring.py's decay) | 2 | 2,897.6 | 117.4 |
| r1939 | chain 2: U2r, U2, H5, the film segments (H4, H5); the cands-v2 hook ran inside it: `h-cols-v2a`, `h-cols-v2` | 2 | 2,867.9 | 0 |
| r1948 | chain 4: H5 on standard (skipped in chain 2, see Deviations); U2rp | 2 | 913.6 | 24.4 |
| r1952 | chain 5: H3f (diagnostic) | 2 | 358.6 | 556.7 |
| r1965, r1966 | after the check of `p4` v1: `report2.py` with the no-tool count over every arm (r1965 stopped at once on the wrong interpreter, no output) | 1 thread, nolock | 0.2, 4.8 | |

**Slot time: 118.4 slot-minutes** (r1914 48.3, r1939 47.8, r1948 15.2, r1952 6.0, the four small runs 1.1) against
the unit's 120; the nolock runs used one thread for 85 s in all. The grid was counted before launch (critic G2, 09:07
UTC): templates 5, H3o and H4's nine points at H2's measured 7 slot-minutes a point for six songs 62, H3 7, H5 21,
U2 and U2r 35, evidence 5: about 137 slot-minutes, under 180 (the 120 by half), so H4 kept its full 3 x 3 grid. Measured,
an H4 point took about 4.5 slot-minutes for six songs (the prior's runs stop at step 64). Dollars were not measured;
the builder's estimate is inside the unit's $50 with its checker. H1s, H3b, H3c and H6 were not built (BUILD.md's cut
list, items 2 and 3): the budget was spent by 11:20, and none of them addresses the limit the runs show (the drops'
recall loss).

## Part 2: scores, leave one song out (whole songs)

Every list re-scored through `shared/bin/score.sh` (gtr-eval 0.12.1; eval ids); the in-process F1 equals the CLI's to
6 decimals on every list.

| arm | capo | tuning | standard | closer | september | boats | mean |
|---|---|---|---|---|---|---|---|
| H2 (H-A, the base) | 0.8503 e4083 | 0.6449 e4084 | 0.7388 e4085 | 0.7453 e4086 | 0.8097 e4087 | 0.7883 e4088 | 0.7629 |
| H3 (pooled templates, ring.py's decay) | 0.8323 e4539 | 0.6336 e4540 | 0.7447 e4541 | 0.6741 e4542 | 0.8072 e4543 | 0.7658 e4544 | 0.7429 |
| H3o (pooled templates, own decay) | 0.8553 e4545 | 0.6720 e4546 | 0.7305 e4547 | 0.7017 e4548 | 0.8083 e4549 | 0.7657 e4550 | 0.7556 |
| H3f (pooled templates, round 1's decay; diagnostic) | 0.8304 e5049 | 0.6780 e5050 | 0.7150 e5051 | 0.7070 e5052 | 0.7892 e5053 | 0.7494 e5054 | 0.7448 |
| **H4** (H3o + the rolls prior) | 0.9232 e4551 | 0.7612 e4552 | 0.8595 e4553 | 0.8002 e4554 | 0.9031 e4555 | 0.8910 e4556 | **0.8564** |
| H5 (H4 + add step, residual onsets) | 0.9246 e4727 | 0.7643 e4729 | 0.8567 e4731 | 0.8022 e4734 | 0.9031 e4735 | 0.8910 e4738 | 0.8570 |
| U1 (nested over H0 flat-H5; report) | 0.9246 e4815 | 0.7643 e4818 | 0.8567 e4819 | 0.8022 e4822 | 0.9031 e4824 | 0.8910 e4825 | 0.8570 |
| U2 (the candidate table) | 0.9225 e4557 | 0.7654 e4558 | 0.8560 e4559 | 0.8022 e4560 | 0.9074 e4561 | 0.8884 e4562 | 0.8570 |
| U2r (vote5+filters + adds) | 0.9567 e4563 | 0.8256 e4564 | 0.9249 e4565 | 0.8917 e4566 | 0.9627 e4567 | 0.9374 e4568 | 0.9165 |
| U2rp (U2r, starts protected) | 0.9567 e4740 | 0.8256 e4744 | 0.9249 e4746 | 0.8918 e4749 | 0.9627 e4750 | 0.9374 e4752 | 0.9165 |
| **P4** (nested over every arm) | 0.9567 e4755 | 0.8256 e4756 | 0.9249 e4760 | 0.8918 e4761 | 0.9627 e4765 | 0.9374 e4767 | **0.916526** |
| gaps-paper (S0 ref) | 0.9536 | 0.8217 | 0.8955 | 0.8812 | 0.9626 | 0.9420 | 0.9094 |
| vote5+filters, P0 (S0 ref) | 0.9567 | 0.8256 | 0.9249 | 0.8917 | 0.9627 | 0.9374 | 0.916510 |
| fusion+filters, P1 (S0 ref) | 0.9385 | 0.8470 | 0.9160 | 0.8893 | 0.9713 | 0.9425 | 0.9174 |

Choices (`out/<arm>/loso.json`): H3, H3o, H3f at lam 0.3, end threshold 0.5, theta 0.50 to 0.60. H4: gamma 1, beta 0.5,
theta 0.05 for every fold. H5: gamma 1, beta 0.5 and theta 0.05 for every fold, tau_add 0.4 (capo, closer), 0.2
(tuning, september, boats), 0.1 (standard). U2: gamma 1, beta 0.5, theta 0.05, round 1's add test (tau_add 0.2 on
tuning). U2r: every vote5+filters note, no add (keep -1, add never), every fold. U2rp: gamma 1, beta 0.5, tau_add 0.2,
every vote5+filters note plus any other candidate standing at final weight 0.3 or more (keep -1, add 0.3), every fold
but standard (U2r's first option, tied within 0.0001 on the other five). **P4** follows U2rp and U2r: on five songs
U2rp's -1:0.3, on standard U2r's -1:9; its lists equal vote5+filters on five songs and add 2 notes on closer (1
right). **P4 fit on six:** U2rp, gamma 1, beta 0.5, tau_add 0.2, keep -1, add 0.3 (six-song mean 0.916662);
recipe in `out/P4/loso.json` ("frozen"); fallback P1 (BUILD.md rule 5). ORACLE (the best of P4's 3,552 options on the
song itself): +0.0005 / +0.0034 / +0.0008 / +0.0021 / +0.0012 / +0.0020 over vote5+filters, so even a choice made on
the song's own key gains at most 0.0034 from the haze.

**H4's grid** (six-song mean F1 at theta 0.05; best common theta when it is not 0.05; precision and recall at 0.05):

| gamma \ beta | 0 | 0.5 | 1 |
|---|---|---|---|
| 0 | 0.7607 at theta 0.55 (H3o) | 0.8357 (P 0.971, R 0.737) | 0.8308 (P 0.973, R 0.729) |
| 0.5 | 0.7990 at theta 0.60 | 0.8548 (P 0.968, R 0.768) | 0.8495 (P 0.970, R 0.759) |
| 1 | 0.8041 at theta 0.60 | **0.8564** (P 0.966, R 0.772) | 0.8517 (P 0.969, R 0.763) |

The prior works through both entries (six-song means at one common threshold, against H3o's 0.7607): the sparsity
weight alone (beta 0) +0.04, the rank and warm start alone (gamma 0) +0.075, both +0.096. With beta > 0 the final threshold no longer matters (the best is the lowest, 0.05): what stands
at the end is kept, and the precision is 0.97.

**Errors by kind** (S0's `kinds.py`, six songs summed, at the LOSO choices):

| arm | invented: ring, timing, slap, octave, other | missed: timing, slap, ring, tab, other | P (mean) | R (mean) |
|---|---|---|---|---|
| H2 | 249, 44, 166, 81, 131 | 44, 279, 63, 146, 562 | 0.8113 | 0.7242 |
| H3 | 313, 32, 225, 107, 221 | 32, 317, 61, 149, 561 | 0.7629 | 0.7261 |
| H3o | 245, 31, 234, 104, 219 | 31, 302, 59, 145, 523 | 0.7835 | 0.7330 |
| H3f | 254, 34, 272, 113, 212 | 34, 289, 64, 148, 545 | 0.7726 | 0.7246 |
| H4 | 23, 18, 53, 15, 20 | 18, 280, 61, 138, 439 | 0.9661 | 0.7720 |
| H5 | 23, 16, 52, 15, 20 | 16, 281, 62, 138, 436 | 0.9669 | 0.7725 |
| U2 | 23, 21, 50, 15, 18 | 21, 281, 59, 133, 439 | 0.9665 | 0.7726 |
| U2r | 58, 47, 105, 28, 45 | 47, 115, 20, 73, 146 | 0.9307 | 0.9036 |
| U2rp, P4 | 58, 47, 105, 28, 46 | 47, 114, 20, 73, 146 | 0.9306 | 0.9037 |

U2r's counts are vote5+filters' (S0's baseline totals). The prior cuts the haze's invented notes to a fifth (671 to
129 against H2) but leaves its missed notes near 940: the haze alone still misses 2.3 times as many notes as the vote
(about 940 against 401), most of them "other" (not timing, slap, ring or tab).

**Templates, read from H3, H3o, H3f** (the same tails and setting): the pooled per-song templates are worse than round
1's learned ones at round 1's decay (H3f 0.7448 against H2 0.7629, -0.018, lower on five songs); the decay fitted on
the model's tail window is better than round 1's with the pooled templates (H3o 0.7556 against H3f, +0.011) and
ring.py's is worse (H3 0.7429). So of the design's H3, the decay per song helps a little and the pooling of templates
across pitches hurts; the prior (H4) is built on H3o and carries that -0.007 against H2's templates.

## Part 2: Aaron's two points on the new arms

**Share decided per step** (at each song's LOSO run; a candidate's decision step = its last removal, never back):

| arm | max share decided in one step | steps to 50 % / 90 % decided | removal-order AUC (right above wrong), per song |
|---|---|---|---|
| H2 (H-A) | 0.100 | 7 / 23-26 | 0.972 / 0.903 / 0.943 / 0.927 / 0.938 / 0.981 |
| H3 | 0.100 | 7-8 / 23-27 | 0.969 / 0.907 / 0.947 / 0.917 / 0.935 / 0.980 |
| H3o | 0.100 | 7 / 23-27 | 0.973 / 0.906 / 0.948 / 0.919 / 0.936 / 0.980 |
| H4 | 0.100 | 7 / 22-23 | 0.990 / 0.930 / 0.975 / 0.959 / 0.966 / 0.992 |
| H5 | 0.100 | 7 / 22-23 | 0.991 / 0.931 / 0.976 / 0.960 / 0.966 / 0.992 |
| U2 | 0.074-0.092 | fewer than half of the candidates are ever removed | 0.966 / 0.912 / 0.947 / 0.899 / 0.965 / 0.958 |
| U2r | 0.028-0.037 | (the same) | 0.963 / 0.889 / 0.941 / 0.896 / 0.965 / 0.930 |
| U2rp | 0.007-0.038 | (the same) | 0.977 / 0.905 / 0.958 / 0.926 / 0.986 / 0.973 |

Every annealed arm keeps the cap (10 % of the standing set per step); on the candidate table (U2, U2r, U2rp) no step
decides even that. The prior makes the removal order better on every song (H4 against H3o: +0.012 to +0.040).

**A length per note.** Recall of real repeated notes (key notes re-plucking a pitch whose key note started 50 ms to
1.5 s before and still sounds; 117 on the six songs) and offset F1 (mir_eval, onsets 50 ms, offsets within 20 % of the
key note or 50 ms; weak, since the keys' offsets are the tabs' note values), on the LOSO lists:

| arm | re-plucks found, per song | total | offset F1 per song |
|---|---|---|---|
| H0 flat | 11/17 6/12 3/4 31/67 16/17 0/0 | 67 (0.573) | 0.234 0.210 0.333 0.310 0.313 0.144 |
| H1 | 14/17 6/12 3/4 26/67 15/17 0/0 | 64 (0.547) | 0.214 0.142 0.314 0.275 0.272 0.133 |
| H1g | 12/17 6/12 3/4 31/67 10/17 0/0 | 62 (0.530) | 0.259 0.254 0.343 0.282 0.360 0.162 |
| H2 | 11/17 6/12 3/4 27/67 14/17 0/0 | 61 (0.521) | 0.239 0.242 0.327 0.160 0.337 0.266 |
| H3o | 14/17 6/12 3/4 25/67 14/17 0/0 | 62 (0.530) | 0.254 0.250 0.334 0.143 0.364 0.274 |
| H4 | 15/17 6/12 3/4 23/67 14/17 0/0 | 61 (0.521) | 0.277 0.316 0.391 0.189 0.435 0.313 |
| H5 | 15/17 6/12 3/4 24/67 14/17 0/0 | 62 (0.530) | 0.277 0.312 0.392 0.192 0.435 0.313 |
| U2rp, P4 (vote5+filters' notes, the haze's ends) | 17/17 8/12 3/4 47/67 15/17 0/0 | 90 (0.769) | 0.285 0.376 0.426 0.216 0.498 0.367 |
| vote5+filters (its own offsets) | the same 90 | 90 (0.769) | 0.522 0.381 0.599 0.463 0.392 0.462 |

The haze alone finds about half of the real re-plucks whatever its tail rule (H2's test 61, H0's attack rule 67). On
the same notes, the haze's fitted ends score below the tools' own offsets on five songs (above on september): the
end of a note is not yet something the haze measures better than the guitar models. (U2r's and U2rp's lists hold the
same notes; their ends differ because U2rp's starts all stay in the fit to the end.)

## Part 2: adds and notes no tool has

At each song's LOSO run: candidates standing at the end that were off at the start or brought back by an add, right
(a key note of the pitch within 50 ms) or wrong; and the residual-onset candidates.

| arm | adds standing, right / wrong, per song | residual-onset candidates; standing right / wrong |
|---|---|---|
| H3o (round 1's add test) | 0/10, 2/36, 1/22, 13/95, 0/2, 0/1 | (none built) |
| H4 (round 1's add test) | 0/0, 0/0, 0/0, 3/1, 0/0, 0/0 | (none built) |
| H5 (the add step) | 0/0, 0/0, 0/0, 2/0, 0/0, 0/0 | 28, 23, 132, 62, 51, 18; 0 / 0 |
| U2 | 0/1, 2/0, 1/0, 3/1, 0/0, 0/0 | 215, 90, 252, 180, 258, 86; 0 / 0 |
| U2r (no prior) | 2/30, 2/6, 6/24, 12/21, 1/9, 0/15 | 222, 121, 284, 193, 272, 98; 0 / 12 |
| U2rp | 0/0, 0/0, 6/17, 1/1, 0/0, 0/0 | the same; 0 / 1 |

**Key notes found that no tool on the original audio has** (no note of the pitch within 50 ms in fl, gaps,
gaps-paper, Transkun or Basic Pitch; 10 / 68 / 31 / 61 / 5 / 4, 179 in all), at each arm's LOSO list, matched one to
one: **0 in every arm with the prior** (H4, H5, U1, U2, U2rp, P4) and in the two arms whose lists keep the tools' notes
(H0-refine; U2r, whose nested choice keeps vote5+filters unchanged); without the prior the haze alone finds a few:
H3 6, H3o 5, H3f 8, and H-A's H0-flat 6, H1 7, H1g 8, H2 3. With the prior, an add that no tool supports has a rank
weight of pi^0.5, so it is dropped again at the next step; without it (U2r) the adds that stand are four fifths wrong
(23 right, 105 wrong over six songs). H5's add step finds no note the tools missed.

| arm | capo (10) | tuning (68) | standard (31) | closer (61) | september (5) | boats (4) | of 179 |
|---|---|---|---|---|---|---|---|
| H0-flat (H-A) | 0 | 1 | 1 | 4 | 0 | 0 | 6 |
| H0-refine (H-A) | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| H1 (H-A) | 2 | 2 | 1 | 1 | 1 | 0 | 7 |
| H1g (H-A) | 2 | 2 | 1 | 3 | 0 | 0 | 8 |
| H2 (H-A) | 0 | 1 | 1 | 1 | 0 | 0 | 3 |
| H3 | 2 | 1 | 1 | 2 | 0 | 0 | 6 |
| H3o | 1 | 1 | 1 | 1 | 1 | 0 | 5 |
| H3f | 3 | 1 | 1 | 3 | 0 | 0 | 8 |
| H4, H5, U1, U2, U2r, U2rp, P4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

(`out/report2.md`, r1966. `p4` v1 said "0 in every H-B arm": `report2.py` then counted only H2, H4, H5, U2, U2r, U2rp
and P4, and H3, H3o, H3f were left out; it now counts every arm.)

## Part 2: U3 v1 and the v2 files for lane J

- `h-cols-v2a` (10:32:36 UTC): `cands/<S>/H.csv` on cands v2 (marker `cands-v2`, 10:30:51) from H2's model, H-A's
  recipe with the fixed forward gain; a copy is kept in `H/out/v2a/<S>/`. Rows 1,955 / 1,373 / 1,657 / 2,229 / 849 /
  552; matched to a haze candidate 1,603 / 976 / 1,232 / 1,942 / 669 / 448.
- `h-cols-v2` (10:33:06 UTC): **U3 v1**, the same ten columns from H4's model (`evidence2.py`), each song at the setting
  its own fold chose without it (gamma 1, beta 0.5 for every fold; `settings_chosen_on` = the other five songs). Matched
  1,602 / 974 / 1,235 / 1,938 / 666 / 447; standing 740 / 420 / 533 / 864 / 348 / 190. All six files pass
  `shared/bin/table.py`. The forward gain (`h_dkl_add`) uses the scalar lam 0.3, not the prior's per-candidate lam.
- **Separation** (AUC of `h_w_final` for right against wrong rows of cands v2; key side, record only): U3 v1 0.930 /
  0.816 / 0.880 / 0.830 / 0.911 / 0.905, v2a 0.912 / 0.790 / 0.854 / 0.830 / 0.884 / 0.881. Whether J gains from
  either is J's ablation (J2h).
- Both were made inside chain 2 between two songs (the hook `v2hook.sh`), 2 minutes after `cands-v2` appeared.

## Part 2: for the film

`film/H/assets.json` now holds 76 entries (H-A's 64 kept): the six 30 s segments run at H4's chosen setting (gamma 1,
beta 0.5) and at H5's (with tau_add 0.2 and residual onsets), every step, each step's note ends (`tail_end_steps`), the
prior per candidate (`prior_pi`), the residual-onset flag (`resid`), the starting set (`start_on`), 22 MB in all.
With the prior, the wall of candidates thins in 64 steps (no step above 10 %) to a set whose precision on the whole
songs is 0.97. Data only; no audio was made.

## Part 2: deviations from BUILD.md, and why

1. **H3's decay.** BUILD.md: d_p from ring.py's fitted decays. Run as H3; but ring.py's time constants are fitted 50 to
   650 ms after the onset, where the model's tail covers 0.3 to 2 s, and measured key-free (before any H3 run) they
   are 2 to 3.5 times shorter than the recording's decay over that window. So H3o (decay fitted on the tail window,
   `learn2.py`) was built too and H4 on was built on it, decided before either was scored. Both stay in P4's and U1's
   nested choice.
2. **H3's pooled template** is estimated from the per-pitch fitted templates (log-domain alternating least squares of
   a register-by-partial-by-time source and a smooth body response, then rebuilt through the measured CQT response),
   not by multiplicative updates of the source-filter parameters against the confident notes as the design wrote.
3. **H5's add step**: the explaining-away test is one forward gain computed with every standing note ringing to its
   natural end (no cuts, no fitted ends), not a per-note extension of the octave, twelfth and two octaves below. Its
   rank under the prior (pi^beta) is the arm's own (H4's) rule.
4. **U2 and U2r on cands v1** (the five tools at any vote count plus the lo05 pool: the design's U2 candidates), pinned
   as `H/cands_v1/` because J-B replaced `cands.csv` with v2 during the runs. P4's frozen recipe therefore needs only
   the five tools on the original audio, not lane C's views.
5. **U2rp** is an arm the design does not list (U2r with the starts protected from drops), added after U2r's first song
   showed that U2r's keep threshold cannot act on starts the drops already removed. It is in the nested choice like
   every arm; it is what P4 picks on five songs.
6. **The final threshold grid** of the new arms starts at 0.05 (H-A's arms: 0.20), extended after capo's H4 curve
   peaked at the grid's edge; chosen leave one song out like the rest.
7. **H5 on standard ran in chain 4, not chain 2**: the cands-v2 hook's loop variable was not local, and the chain's
   H5 iteration meant for standard ran boats (a second time, identical); fixed in `v2hook.sh`, standard run in r1948.
8. **The `h-cols-v1` fix ran outside a slot** (r1902, one thread, 40 s, `--nolock`), so lane J had the corrected v1
   columns at once instead of after a slot wait; chain 1 held the lane's slot then.
9. **Not built:** H1s, H3b, H3c, H6 (cut list items 2 and 3; budget), and C+ (no cleaned audio was frozen by lane C).
   **Not measured here:** the tail ratio before and after H2 (H-A's open item).
10. **H0's tuning-flat reproduction** stays outside 0.005: the checker's isolation and the decision it needs are in the
    H0 section above.

## Part 2: for consumers

- **X:** P4 = `H/out/P4/<S>/notes.csv` with `source.json`, `H/out/P4/loso.json` (per song the choice, the songs it was
  chosen on, the record line and eval id; `fit_on_six` and the frozen recipe: `learn2.py`, `anneal2.py ... --arm U2rp
  --cands union-r --resid --tm pooledo --protect-starts --grid 0.3:0.5:1:0.5:0.2`, `emit2.py <run> -1:0.3`). Marker
  `p4` (v1 11:04:47 UTC; v2 11:38:22 UTC, the record's text fix only, every listed file unchanged). P4 is not eligible (0.916526 against the 0.9224 it needs). U1 (report) = `H/out/U1/`.
- **Lane J:** `cands/<S>/H.csv` is U3 v1 on cands v2 (`h-cols-v2`); the v2 file from H2's model is in
  `H/out/v2a/<S>/` if J wants the ablation.
- **The round-1 handoff copies** (`/home/user/gtv/notes/<S>/haze2-<arm>/`) are written for P4 and U1.
