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
  never stand at the end. **Key notes found that no tool has: 0 of 179** in every H-B arm (H2: 3).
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
