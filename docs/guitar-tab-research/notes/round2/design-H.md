# Lane H design: the haze, version 2

Written 2026-12-08 by the design-H agent of NOTES round 2. Binding: `PLAN.md` here, round 1's records in `../`. Pilot
code, runs and numbers: `/home/user/notes/runs/round2/design-H/` (`bin/anneal.py`, `bin/tails.py`, `bin/grid1.sh`,
`bin/grid2.sh`, `out/<S>.seg30/<run>/{steps.npz,meta.json}`, `out/pilot-curves.json`, `out/<S>.seg30/tails.json`).
Nothing was installed or downloaded. No `h2-` song's audio, video, tab or key was opened or run on; two directory
listings were filtered to drop `h2-` names, and one process listing showed other lanes' command lines naming them
(names only).

## In short

- **What to build.** The round-1 haze (every allowed pitch at every onset, volumes fitted so the notes' sound matches
  the recording, unsupported notes removed) rebuilt around Aaron's two points: decisions spread over many small steps,
  and a length per note. Plus templates learned per song for every pitch, the guitar models' rolls as a prior and a
  warm start, a real add step, and string-aware note ends. Used three ways: alone, as a refiner of the best list, and
  as per-note evidence for lane J (the change in fit when a note is removed or added).
- **Pilot, the annealed schedule** (round 1's three 30 s segments, round 1's templates and candidates; only the
  schedule changed): no step decides more than 10 % of the candidates (round 1's first round decided 94.5 to 97.3 %);
  half are decided by step 7 to 9, nine tenths by step 22 to 30. At lam 0.3 and end threshold 0.15 more right
  candidates are still standing at the end (105 / 86 / 120 of 110 / 111 / 126, against round 1's 97 / 74 / 112), and
  the order of removal ranks right candidates above wrong ones better (AUC 0.992 / 0.914 / 0.962 against 0.965 /
  0.845 / 0.943).
- **But the schedule alone does not choose better.** Onset F1 with the settings chosen on the other two segments:
  0.882 / 0.561 / 0.837 (mean 0.760) against round 1's 0.877 / 0.649 / 0.864 (0.797). It wins on the steel capo
  segment and loses on the nylon one. The reason is in the errors: on the nylon segment its invented notes are 27
  re-strikes of a note still ringing (round 1: 7). Round 1's rule that lets a candidate cut the ringing tail of its
  pitch once its weight reaches 0.3 is a length decision, and spread over many steps it lets weak re-strikes take the
  ringing energy. So the length of a note is not an extra: the annealed schedule needs it. The crudest fix (a
  candidate may end a ringing note only with a clear attack, partials rising 1.5 times) gives **0.901 / 0.632 / 0.887,
  mean 0.807**, above round 1 on both steel segments (+0.024, +0.023) and still below on the nylon one (-0.017, where
  the loss is missed notes, not the schedule). Ringing re-strikes invented: 4 / 6 / 1. A pilot on three segments, the
  threshold tried after seeing the errors: a direction, not a result.
- **Pilot, note length.** With round 1's fixed (FluidSynth) decay, the model over-predicts the recording in a note's
  own tail bins on the standard song: median 1.24 to 1.48 times the recording from 0.3 to 2 s after the onset, and 10
  to 17 % of notes above twice the recording (the same with the key's own notes as the candidates). On capo and the
  nylon song the median fits (0.91 to 1.05). A decay learned per song and an end per note are both needed.
- **Expected gain, honestly.** Alone: from 0.749 (round 1, mean of the old three songs) to about 0.80 to 0.85, still
  below every guitar model. As a refiner: +0.000 to +0.010 over the best frozen method; about one chance in four of
  clearing the +0.005 gate. As evidence for lane J: the most likely use, +0.002 to +0.010 in J's leave-one-song-out
  score if J's other features do not already carry it. The haze will not reach 95 by itself.
- **Compute:** about 2 to 4 CPU minutes a song per condition; the whole grid about 4 to 5 CPU hours (2 to 3 hours on
  one 2-core slot), no new packages, no downloads.
- **For the film:** the wall of candidates thinning over 60 to 80 small steps with a strip of "share decided this
  step" under it (round 1: one bar of 96 %), notes drawn with their fitted lengths, the model's sound and the leftover
  sound per step, and a note removed or added with the residual lighting up.

## What round 1 showed (the evidence this design builds on)

From `../results/e4-haze.md` and its runs (`/home/user/notes/runs/e4/`):

| finding | numbers | what v2 does about it |
|---|---|---|
| One round decides almost everything | round 1 removed 95-97 % of candidates (whole songs 36,525 / 29,909 / 23,438), among them 71 / 237 / 130 with a key note; on the nylon song that is most of its missing recall | annealed schedule with a per-step cap (H2.1) |
| Templates matter most | flat haze 0.458 mean with FluidSynth templates, 0.749 learned; only 10 to 12 pitches a song had 4+ confident notes, the rest borrowed or kept FluidSynth | templates for every pitch, pooled across pitches (H2.3) |
| Ringing re-strikes are the main invented kind | invented at the chosen threshold: capo 51 of 142, tuning 69 of 90, standard 74 of 185 the same pitch as a key note still sounding; the attack rule was worth 0.04 | note length and a ringing-or-re-struck test (H2.2) |
| Notes have no length | tail = one FluidSynth decay per pitch, the same for every song, cut only by the next established candidate of the same pitch | decay per song, end per note, string-aware ends (H2.2, H2.6) |
| The add test is poorly aimed | round 2 of the flat haze added 460 / 1,146 / 606 candidates, 6 / 45 / 18 with a key note; LOSO chose "add nothing" for the refiner | forward gain with explaining-away, residual onsets (H2.5) |
| Weighted start helps a little | +0.018 mean over flat; multiplicative updates forget the start | rolls as a per-candidate prior in the objective, not only a start (H2.4) |
| Strings rule adds nothing at onsets | 0.749 vs 0.755 flat, 0.895 refine | kept inside the cap; strings used for note ends (H2.6) |
| A missing heard note is seen | key's residual lower on 93 / 97 / 84 % of bars where a tool misses a heard note | the basis of the add step and of J's evidence |
| Per-note evidence separates 1-tool notes | capo segment: median share 0.84 for right 1-tool notes, 0.48 for wrong | evidence file for J (H2.7) |
| Fitted gains favour more notes | calibration failed: equal bars are coin flips, supersets always explain a little more | per-note removal cost and prior; no whole-list residual comparisons |

## The pilot

### What was run

`bin/anneal.py` keeps round 1's candidates (`haze.build`), learned templates (`/home/user/notes/runs/e4/templates/
learned-<S>.npz`), model (`model.py`), onset refinement and duplicate merge, and the weight (a candidate's share of the
recording's energy under its template). Only the schedule changes:

- step n = 1, 2, ...: one multiplicative update of every gain, damped: a <- a (g / (m + lam))^0.5, g the
  template-weighted fit term and m the template's mass (round 1 used exponent 1 and 20 updates a round);
- the sparsity lam and the drop threshold rise linearly from 0 to their end values over the first 40 steps;
- rank = weight x attack, where attack is 1 if the candidate's partials rise at its onset (round 1's jump >= 1) and
  0.01 if not: round 1's attack rule, ranked instead of applied at once;
- drop the lowest-ranked standing candidates under the threshold, at most 10 % of those standing in one step; the
  strings rule's drops share the same budget, from step 20;
- round 1's add test from step 45, every 5 steps, at most 10 % of the standing count;
- stop after step 60 once 3 steps pass with no change (at most 180); one final fit of 20 full updates gives the
  weights; the answer is the candidates whose final weight is at least theta.

Every step's weights and standing set, each candidate's last drop step and first step under weight 0.01 are saved in
`steps.npz` (the film). The key is read only to label candidates "right" (a key note of that pitch within 50 ms) for
the record and to score (the fast mir_eval copy, `common.f1_fast`, which equals gtr-eval to 4 decimals in round 1's
checker). Like round 1, the pilot still takes tuning, capo and the cents offset from the key file (H2.0 removes
that). Commands (from `/home/user/notes/runs/round2/design-H/bin`, `source /home/user/gtr/env.sh`,
`NUMBA_CACHE_DIR=../.numba`):

```
gtr-run --lane notes2/design-H --tool haze2-anneal --label "..." -- /home/user/notes/venv/bin/python anneal.py capo --seg            # r1754
gtr-run ... -- /home/user/notes/venv/bin/python anneal.py <S> --seg --gamma -1                                                       # r1755 capo, r1757 tuning, r1758 standard
gtr-run ... -- ./grid1.sh    # anneal.py <S> --seg --gamma -1 --theta-drop {0.3,0.5} --lam {0.3,1.0}                                # r1762 (12 runs)
gtr-run ... -- ./grid2.sh    # the same at theta-drop 0.5 with --cut-jump {1.5,2.0}                                                  # r1766
gtr-run --lane notes2/design-H --tool haze2-tails ... -- bash -c "python tails.py capo; ...tuning; ...standard"                       # r1763
```

CPU: 10.7 to 14.7 CPU s per 30 s segment on 2 cores (setup about 5 s of it); grid 1 169 CPU s for 12 runs (r1762, it
waited 627 s for a slot); grid 2 150 CPU s for 12 runs (r1766, waited 185 s). Reports: `bin/pilot_report.py <tags>`
(LOSO over the segments, kinds), `out/pilot-curves.json`.

### Decisions per step

Share of all candidates removed in one step, and how many steps until half and nine tenths are removed (lam 0.3,
end threshold 0.15; segments capo 12.76 s, tuning 25.0 s, standard 0.0 s, 5,271 / 5,347 / 4,195 candidates):

| schedule | capo: largest step, steps to 50 %, 90 % | tuning | standard |
|---|---|---|---|
| round 1 (20 updates, then the cut) | 96.3 %, 1, 1 | 97.3 %, 1, 1 | 94.5 %, 1, 1 |
| annealed, attack as a soft factor (r1754) | 9.0 %, 11, 40 | | |
| annealed, attack ranked under the cap (r1755, r1757, r1758) | 10.0 %, 9, 29 | 10.0 %, 7, 26 | 10.0 %, 9, 30 |
| the same ending at threshold 0.5 (grid 1) | 10.0 %, 7, 22 | 10.0 %, 7, 22 | 10.0 %, 7, 22 |

In the first version (r1754) the strings rule still came all at once at step 40 (228 drops, 37 % of the standing set);
from r1755 it shares the cap. Right candidates removed before step 20 (r1755, r1757, r1758): 0 of 110 (capo), 13 of
111 (tuning, 9 of them in steps 3 and 4; 9 of the 25 it removes in all have no attack by round 1's rule), 5 of 126
(standard, steps 1 to 3, all without an attack).

**Right candidates still standing at the end** (out of 110 / 111 / 126 right candidates; all candidates cover 100 /
93.4 / 100 % of the key's notes): round 1 97 / 74 / 112; annealed (lam 0.3, end 0.15) 105 / 86 / 120. Ranking every
candidate by the step it was last removed (standing ones last, final weight as the tie-break), the area under the ROC
curve for right against wrong: round 1 0.965 / 0.845 / 0.943, annealed 0.992 / 0.914 / 0.962. Among the 500 best-ranked
only: round 1 0.965 / 0.939 / 0.980, annealed 0.962 / 0.859 / 0.970. The early decisions are better, the last hard
ones are not.

### Scores

Onset F1 on the 30 s segments. "LOSO" here: the schedule's settings and the final theta (0.20 to 0.95) are chosen on
the other two segments, a pilot-sized version of the six-song rule. "Oracle": the best theta on the segment itself.

| schedule | capo | tuning | standard | mean |
|---|---|---|---|---|
| round 1, LOSO over its lam 0.1 and 0.3 runs | 0.877 | 0.649 | 0.864 | 0.797 |
| annealed, LOSO over 5 settings | **0.882** | 0.561 | 0.837 | 0.760 |
| round 1 lam 0.3, theta 0.5 / oracle | 0.874 / 0.885 | 0.684 / 0.684 | 0.855 / 0.872 | |
| annealed lam 0.3, end 0.15, theta 0.5 / oracle | 0.832 / 0.883 | 0.578 / 0.596 | 0.810 / 0.843 | |
| annealed lam 0.3, end 0.5 | 0.822 / 0.932 | 0.559 / 0.599 | 0.803 / 0.847 | |
| annealed lam 1.0, end 0.3 | 0.900 / 0.915 | 0.535 / 0.554 | 0.833 / 0.833 | |
| annealed lam 1.0, end 0.5 | 0.910 / 0.922 | 0.550 / 0.557 | 0.845 / 0.845 | |

Invented notes by kind (pilot classifier: same pitch as a key note still sounding; octave, twelfth or two octaves of a
sounding note; fifth or fourth; other), and missed notes. Round 1: its lam 0.3 run at theta 0.55 / 0.6 / 0.55;
annealed: lam 0.3, end 0.5 (the LOSO choice on every segment) at theta 0.6 / 0.7 / 0.7.

| | capo: missed; ringing, octave, fifth, other | tuning | standard |
|---|---|---|---|
| round 1 | 13; 3, 0, 4, 5 | 46; 7, 1, 0, 6 | 17; 10, 5, 1, 1 |
| annealed | 5; 8, 1, 3, 9 | 51; **27**, 1, 3, 4 | 20; 15, 4, 0, 2 |

### Grid 2: ringing notes cut only by a clear attack

The simplest stand-in for H2.2's ringing-or-re-struck test: a candidate may end the ringing tail of its pitch only if
its weight has reached 0.3 (round 1's rule) **and** its partials rise at least 1.5 (or 2.0) times across its onset.
Grid 2 (r1766, 12 runs, 150 CPU s): lam 0.3 or 1.0, end threshold 0.5, jump 1.5 or 2.0, three segments.

| schedule | capo | tuning | standard | mean |
|---|---|---|---|---|
| round 1, LOSO (from above) | 0.877 | 0.649 | 0.864 | 0.797 |
| annealed, LOSO over grid 1's 5 settings (from above) | 0.882 | 0.561 | 0.837 | 0.760 |
| **annealed + cut only by a clear attack, LOSO over all 9 settings** | **0.901** | 0.632 | **0.887** | **0.807** |
| round 1 lam 0.3, theta 0.5 (no choice made) | 0.874 | 0.684 | 0.855 | 0.804 |
| annealed + cut at jump 1.5, lam 0.3, theta 0.5 (no choice made) | 0.885 | 0.693 | 0.871 | 0.816 |
| the same, oracle theta | 0.955 | 0.702 | 0.905 | |

LOSO picks the jump-1.5 runs on every segment (lam 0.3 for capo and standard, lam 1.0 for tuning). Invented notes of the
"same pitch still ringing" kind at that choice: 4 / 6 / 1 (round 1: 3 / 7 / 10; grid 1: 8 / 27 / 15); missed 6 / 51 /
23 (round 1: 13 / 46 / 17). Removal-order AUC 0.993 / 0.921 / 0.962 (top 500: 0.972 / 0.895 / 0.969). Right
candidates standing at the end: 96 / 71 / 111, now fewer than round 1 on tuning: the nylon segment's problem is
recall, and it is not the schedule's.

Read with care: the jump thresholds were tried after seeing grid 1's errors on these same segments, and "LOSO" over
three segments of three songs is a small sample. The pilot says three things, not more: (1) the schedule can spread the
decisions as Aaron asked at no loss; (2) spread out, it needs a real decision about where a note ends; (3) even the
crude version of that decision gives +0.010 on the segment mean, +0.024 and +0.023 on the steel segments.

### Note length: does the model ring where the recording has stopped?

`bin/tails.py` (r1763): round 1's standing notes (weight >= 0.5) and, separately, the key's notes as the only
candidates, gains refitted (40 updates); for each note the model's sum over its 12 strongest tail bins divided by the
recording's, in three windows after the onset. Above 1: the model rings louder than the recording there.

| segment, notes | 0.3-0.6 s: median, share over 2x | 0.6-1.0 s | 1.0-2.0 s |
|---|---|---|---|
| capo, haze's right notes (89) | 0.91, 0 % | 0.99, 6 % | 0.93, 0 % |
| capo, key notes (100) | 0.92, 1 % | 1.01, 5 % | 0.98, 0 % |
| tuning, haze's right notes (65) | 0.95, 0 % | 1.00, 2 % | 0.99, 0 % |
| tuning, key notes (106) | 0.96, 2 % | 1.05, 2 % | 1.02, 0 % |
| standard, haze's right notes (108) | **1.24, 15 %** | **1.26, 10 %** | **1.36, 17 %** |
| standard, key notes (124) | **1.26, 16 %** | **1.37, 14 %** | **1.48, 17 %** |

On the standard song the one decay per pitch is too slow for this guitar and a sixth of the notes are damped well
before the model lets them stop. On capo and the nylon song the median shape fits, with a few damped notes. Note: the
gains are fitted per note, so this measures the shape over time, not the level.

## What to build: haze v2, part by part

Code: `/home/user/notes/runs/round2/H/bin/` (round 1's `common.py`, `model.py`, `learn.py`, `calib.py`, `haze.py`
copied, then extended; the pilot's `anneal.py`). gtr-run lane `notes2/H`. All numpy, scipy, librosa, numba and
mir_eval in `/home/user/notes/venv` (already there).

### H2.0 Six songs, no key facts in the method

Round 1 ran on three songs and read the tuning offset (cents) and the downbeats from the key file (the checker's
note). v2 runs on all six development songs and reads only what the app would have:

- tuning and capo: written once per song into `H/facts/<S>.json` from the song records (the user's input in the app),
  not read from the key at run time;
- tuning offset in cents: estimated from the audio (`librosa.estimate_tuning` on the recording, checked against the
  key's stated offset only in the record: capo +2, tuning -9, standard +6, closer -2, september +5, boats 0);
- percussive onsets: the v-03 recipe (`/home/user/gtv/work/exp-voices/scripts/hpss_perc.py`, HPSS then default
  onsets) run on all six songs, so the same rule everywhere (round 1 had it for three); lane C's slap detector as an
  arm if lane C freezes one first;
- bars are not used by the method (round 1 used the key's downbeats only for its per-bar analysis).

### H2.1 The annealed schedule (Aaron's first point)

As in the pilot (above), with these fixed in advance and not fitted: 60 steps, ramp 40, one damped update per step
(exponent 0.5), cap 10 % of the standing set per step, the attack rule ranked under the cap, the strings rule from step
20 under the same cap. Fitted leave-one-song-out: the end sparsity lam (0.3, 1.0), the end threshold (0.15, 0.3, 0.5)
and the final theta. One slower arm (cap 5 %, ramp 80, exponent 0.3) measures whether slower still helps.

Measured on every run: share of all candidates decided per step (a candidate's decision step is its last change of
state, so a removal undone by an add is not counted as decided), the largest step, steps to 50 % and 90 %, right
candidates removed per step (labels, record only), and the AUC of the removal order. The goal for the schedule itself:
no step above 10 %, and at least as many right candidates standing at the end of the ramp as the candidates cover.

### H2.2 A length per note (Aaron's second point)

A candidate k (pitch p, onset frame t_k) sounds as:

- its attack: the event template W_p (80 ms before to 300 ms after the onset), gain a_k;
- its sustain: gain b_k times the tail spectrum S_p decaying by d_p each frame, with d_p learned per song per pitch
  (H2.3), from the end of the attack to its end e_k;
- its release: after e_k the sustain falls by a fixed 30 ms time constant (a hand damping a string), not fitted.

e_k is chosen per note from a short list: the natural end (3 s), the onset frame of each of the next 6 onset clusters
within 3 s (players damp at the next attack), the frame where the mean frame roll of fl and gaps-paper at that pitch
falls under 0.3 (warm start from the rolls, H2.4), and the next note on the same string once strings are assigned
(H2.6). The choice minimises D(V | Vhat) over the note's tail frames with everything else fixed (a numba kernel; about
6 options x 250 frames x 40 bins per note, well under a second for 2,000 standing notes). Ends are updated every 5
steps from step 20 for standing candidates with weight >= 0.3.

**Ringing or re-struck.** Round 1's rule (a later candidate of the same pitch ends a ringing note once its weight
reaches 0.3) goes. In its place a two-hypothesis test, every 5 steps: for a standing candidate j inside the ringing
time of an earlier note k of the same pitch (or, with strings, the same string), compare the local fit of "k rings on
(its fitted end), j absent" with "j present, k ends at t_j", plus the sparsity cost of j's gain; j may end k's tail
only if the second wins by the margin lam x mass_j. This is the decision the pilot shows to matter: spread over many
steps, round 1's rule let 27 re-strike ghosts stand on the nylon segment, and even the crude gate of grid 2 (cut only
with partials rising 1.5 times) took them to 6 and the segment mean from 0.760 to 0.807. The two-hypothesis test is
that gate done properly; grid 2's gate is the baseline it must beat.

Output offset per note: e_k plus the release, or where the modelled sustain falls under 10 % of its start, whichever
comes first. Measured: onset F1; invented notes of the kind "the same pitch still ringing"; recall of real repeated
notes (a longer sustain could swallow a real re-strike: the guard is the attack evidence); the pilot's tail ratio
before and after (median, share over 2x); offset F1 against the key (mir_eval, offset ratio 0.2) reported but marked
weak, because the keys' offsets are the tabs' note values, not measured damping.

### H2.3 Templates learned per song, for every pitch

- **Confident notes:** the 3-of-5 vote notes (fl, gaps, gaps-paper, Transkun, Basic Pitch) whose mean onset roll is
  at least 0.5, onsets refined to the harmonic onset peak (+-40 ms). Round 1 used fl and gaps-paper agreeing at 0.6 or
  more (753 / 364 / 528 notes). No key is read.
- **Pooled template** (source and filter): W_p(tau, f) = sum over partials n of s_r(n, tau) h(f_n) K(f - f_n), with
  f_n = n f0 sqrt(1 + B n^2). s_r: partial amplitudes over time for 3 registers (strings 6-5, 4-3, 2-1 by pitch); h: a
  smooth body response over the 234 bins (12 knots in log frequency); K: the CQT's response to one sinusoid, measured
  once by passing a sine through `common.cqt`. Fitted by multiplicative updates against the confident notes with the
  gains, alternating as round 1's `learn.py` does. Every pitch then has a song-specific template.
- **Per-pitch correction:** a pitch with 4 or more confident notes gets round 1's per-pitch update on top, shrunk toward
  the pooled template (weight n / (n + 8)).
- **Decay per song:** d_p from the sustain of the confident notes (per register, smooth over pitch). This is H2.2's
  decay; the pilot shows the standard song needs it.
- **Inharmonicity, an arm:** B = 0 against B fitted per register (0 to 1e-3, from the peak positions of partials 8 to
  30 in confident notes). At 36 bins an octave (33 cents a bin) inside a +-2-bin mask, B = 1e-4 moves partial 20 by 35
  cents (one bin) and partial 30 by 78 cents, so a gain is expected only from the upper partials: small, said now.
- **Self-training, an arm:** after one full haze pass, refit the templates from the haze's own kept notes with weight
  >= 0.8 and 3 or more tools, then run again. Risk: it confirms its own errors; measured as the change per song.

### H2.4 The guitar models' rolls as a prior and a warm start

Round 1's weighted start set initial gains only (+0.018), which the updates soon forget. v2 puts the rolls into the
objective:

- **Prior per candidate:** pi_k = logistic(c0 + c1 roll_k + c2 votes_k + c3 frame_k), where roll_k is the mean onset
  roll of fl, gaps and gaps-paper at the pitch (max within +-3 frames; round 1's `roll`), votes_k the number of the five
  tools with the note within 50 ms, frame_k the mean frame roll over the next 50 ms. The coefficients are fitted on
  GuitarSet dev24 (is there a GuitarSet note there?), which is outside the six songs, so no song is fitted on itself.
  dev24's rolls and tool notes exist (`/home/user/notes/dev/runs/`).
- **Where it enters:** each candidate's sparsity lam_k = lam(n) x ((1 - pi_k) / mean(1 - pi))^gamma, and its rank
  weight x attack x pi_k^beta. gamma and beta in {0, 0.5, 1}, chosen LOSO; gamma = beta = 0 is the haze without
  rolls.
- **Warm start:** a_k at step 0 proportional to 0.05 + pi_k; ends e_k from the frame roll (H2.2).
- **Onset times:** a pitch a tool named takes the tools' median onset, refined to the harmonic onset peak; the
  distribution of onset errors against the key is reported, because the nylon key sits about 30 ms after every tool.

### H2.5 A proper add step

- **Forward gain:** for a candidate not standing, g_k = max over a >= 0 of [D(V | Vhat) - D(V | Vhat + a w_k)] -
  lam_k a, by 5 Newton steps on a (one-dimensional and convex), over the candidate's attack and 1 s of sustain. This is
  the forward step of a forward-backward greedy selection (FoBa, T. Zhang 2011), the removal cost being the backward
  step; matching pursuit and Klapuri's estimate-and-cancel multi-pitch analysis are the same idea in transcription.
- **Explaining away:** before g_k is taken, the standing notes that could make k's partials (the same pitch, an octave,
  twelfth or two octaves below, still within their end) may extend their ends; if that removes the gain, k is not added.
  Round 1's adds were mostly fifths and octaves of real notes.
- **Rule:** every 5 steps from step 20, add the candidates with g_k / mass_k above tau_add (LOSO), at most 2 % of the
  standing set per add step, each candidate at most twice, attack required.
- **New onsets from the residual:** a harmonic onset function of the positive residual (V - Vhat)+ per pitch; where
  it peaks and no candidate is within 30 ms, a new candidate. This is the only way the haze can find a note no tool and
  no flux onset saw (pilot: the candidates cover 93.4 % of the nylon segment's key notes).
- Measured: adds right and wrong (labels, record only), recall at the chosen theta, and key notes found that none of
  the five tools has (the count the union of the tools cannot give).

### H2.6 Strings and the hand

- The strings rule (notes at one onset on distinct strings, frets capo to 20) inside the per-step cap, as piloted.
- **String assignment:** per onset, the standing notes get strings by a small Viterbi over hand positions (a 5-fret
  window, open strings free, a cost per position change, wider stretches allowed at a cost so the capo song's tapping is
  not ruled out). A note holds its string until its end; a new note on that string ends it (H2.2). A candidate whose
  every playable string is held by a note the fit keeps ringing pays twice the sparsity.
- LOOP's hand windows exist only for capo, tuning and standard: an extra arm on those three, reported apart, not in the
  six-song LOSO.
- Expected direct gain small (round 1: the strings rule +0.000); its use is to make note ends physical.

### H2.7 The three uses

- **U1, alone.** Candidates: every allowed pitch (range rule) at every onset cluster (tool onsets, spectral flux,
  residual onsets). Variants: flat (no tool evidence but onset times), and with the prior (H2.4).
- **U2, refiner of the best list.** Candidates: the union of the five tools' notes at any vote count, roll peaks over
  0.05 at any pitch, and the adds. Prior from votes and rolls. Compared with the frozen round-1 methods vote5+filters
  and fusion+filters. Also "refine the frozen primary": vote5+filters on, every other candidate only through the add
  step (round 1's refine start, rebuilt on v2's model).
- **U3, evidence per note for lane J (and O).** J sends its candidate list; the haze fits the U2 model with every J
  candidate present (a J candidate not among the haze's own goes in at gain 0) and writes one row per J candidate:

`/home/user/notes/runs/round2/H/<S>/evidence.csv`:

| column | meaning |
|---|---|
| `cand_id`, `onset`, `pitch` | J's id and note; matched to a haze candidate of that pitch within 30 ms |
| `standing` | 1 if standing at the end of the U2 run |
| `w_final` | its share of the recording's energy under its template (0..1) |
| `death_step` | step it was last removed (-1 standing); `lam_at_death` the sparsity then |
| `dkl_remove` | rise of D(V \| Vhat) when only it is removed, per unit of its predicted mass (standing notes) |
| `dkl_add` | forward gain g_k per unit mass (notes not standing) |
| `explained_by_ringing` | share of its gain that disappears when ringing notes of the same pitch, octave, twelfth or two octaves below may extend |
| `jump` | the attack evidence (round 1's) |
| `end_s`, `tail_fit` | fitted end; model over recording in its tail bins 0.3-1 s |
| `string`, `fret`, `hand_cost` | assignment (blank if none) |
| `perc_near` | a percussive onset within 50 ms |

No column reads the key, so J can use them in any fold. Aaron's idea in plain form: play the notes picked, compare with
the recording, and see how much worse the match gets without each note (or better with it). For lane O: the same
numbers per disputed note, and the pictures (model, recording, residual) of a window.

## Experiment arms

All on the six development songs, whole songs, scored with gtr-eval 0.12.1; the six 30 s film segments as a
by-product.

| arm | what changes | compared with | kept if |
|---|---|---|---|
| H0 | round 1's haze rerun on six songs with H2.0 (flat and refine) | | baseline |
| H1 | H0 + annealed schedule (H2.1) | H0 | report; needed by the film |
| H1s | H1 slower (cap 5 %, ramp 80, exponent 0.3) | H1 | report |
| H2 | H1 + length per note and the ringing-or-re-struck test (H2.2) | H1 | invented "ringing" kind falls, F1 not lower |
| H3 | H2 + pooled per-song templates and decay (H2.3) | H2 | LOSO mean higher |
| H3b | H3 + inharmonicity fitted | H3 | LOSO mean higher by 0.002 |
| H3c | H3 + self-training pass | H3 | LOSO mean higher, no song lower by 0.01 |
| H4 | H3 + rolls prior and warm start (H2.4) | H3 | LOSO mean higher |
| H5 | H4 + add step and residual onsets (H2.5) | H4 | recall up at equal precision |
| H6 | H5 + string assignment, string-aware ends, hand cost (H2.6) | H5 | LOSO mean not lower |
| U1 | the best of H1-H6 from every-pitch candidates | gaps-paper | report (no gate) |
| U2 | the best of H1-H6 from union candidates | vote5+filters, fusion+filters | nested LOSO mean +0.005, no song below by 0.005 |
| U2r | vote5+filters on, everything else only through adds | vote5+filters | same gate |
| U3 | evidence file for J | J without the haze columns | J's LOSO +0.003 (J runs this ablation) |
| C+ | U2 on lane C's cleaned audio, if C freezes one | U2 | LOSO mean higher |

## Scoring

- **Score:** gtr-eval 0.12.1 `notes --no-ledger`, onset F1 at 50 ms and 50 cents, one-to-one; precision, recall and
  heard-only recall beside it; missed and invented counts, invented split by kind (round 2's shared classifier if the
  main session publishes one, else the pilot's: same pitch still ringing, octave or twelfth of a sounding note, at a
  slap, other).
- **Leave one song out over the six:** for each song, every fitted choice (end lam, end threshold, final theta, gamma,
  beta, tau_add) is chosen on the other five by mean F1 and applied to it. **Nested** for the arm: the arm too is chosen
  on the other five, so the reported "haze v2" number includes choosing among arms (round 1's checker: the headline
  condition was chosen on all three songs).
- **Beside it:** gaps-paper, vote5+filters, fusion+filters (frozen `methods.py`, rerun into `H/<S>/ref/` for the
  three old songs; `e7/<S>/methods/` for the other three), H0, the candidates' recall ceiling per song, and right
  candidates standing after the ramp.
- **GuitarSet dev24:** fits the prior (H2.4) entirely off the six songs; a secondary check of U1 and U2 on its 24 clips
  (templates learned per 30 s clip are thin, so report only).
- **Per-step measures** on the six whole songs and segments: share decided per step, steps to 50 % and 90 %, AUC of
  the removal order.

## Expected gain, and why

- **The schedule alone:** none on the score (pilot: 0.760 against 0.797 over three segments), but a better removal
  order (AUC +0.02 to +0.07). With the crude attack-gated tail cut: +0.010 on the segment mean (0.807), +0.02 on steel.
  It is what makes the decisions visible and reversible, and it makes the death step a usable per-note number for J.
- **Length and decay (H2, H3):** the haze's largest invented kind is the same pitch still ringing (round 1 whole songs:
  51 / 69 / 74 of 142 / 90 / 185). If half of those go and recall holds, U1's precision rises 0.05 to 0.10, F1 about
  +0.03 to +0.05. The standard song's tails (a sixth of notes over 2x) say where to look first.
- **Templates for every pitch (H3):** round 1's biggest single step was learned templates (+0.29 mean flat). Pooling
  gives the 30 or so pitches a song that had none a song-specific template; most of them are rare notes, so +0.01 to
  +0.03 for U1, more on the nylon songs if the bass fits better.
- **Prior (H4):** U1 near the tools, about 0.85 to 0.88 on the old three songs; not above them.
- **U2 refiner:** +0.000 to +0.010 over the best frozen method. Round 1's oracle threshold reached only +0.004; the new
  model and the union candidates give it more to work with. About one chance in four of passing the +0.005 gate.
- **U3 for J:** the likeliest place the haze matters. The union of the tools finds 0.947 to 0.988 of the key notes on
  the round-1 held-out songs; the gain is in choosing per note, and the haze's per-note fit is evidence the tools'
  votes do not contain. +0.002 to +0.010 to J, if J's other features do not already carry it.
- None of this alone reaches 95. The round's 95 needs J's per-note choices; the haze's part is per-note evidence,
  lengths, and the few notes no tool has.

## Compute

| job | per song (2 cores) | grid |
|---|---|---|
| pilot, 30 s segment, one run | 10.7-14.7 CPU s | |
| H2.0 facts, tuning offset, percussive onsets | about 1 min | 6 min |
| templates: round 1's per pitch | 31-43 CPU s | |
| templates: pooled (H2.3) | 1-2 CPU min | 12 min |
| one haze run, whole song (U1, about 25,000 to 50,000 candidates) | 2-3 CPU min | |
| one haze run, whole song (U2, about 3,000 to 6,000 candidates) | 1-2 CPU min | |
| evidence fit for J | about 1 CPU min | |
| arms H0-H6, U1, U2, U2r with the fitted settings (about 16 runs a song) | | 4-5 CPU h |
| prior fit on dev24 | | minutes |

About 2.5 hours on one 2-core slot for the grid, plus slot waits (the pilot waited up to 10 minutes). Memory under 1 GB a
run. Disk: whole-song step states as float16 only for the arms of record (each 10-40 MB), segments in full: under
1.5 GB in all. Nothing to install or download. Agent time: about a working day for one builder, plus a checker.

## Risks

- **The core limit stays.** Fitted gains let extra notes explain a little more (round 1's calibration); the weight is
  relative, so precision depends on the templates. The nylon songs show it most (pilot: 0.55 to 0.70 on the nylon
  segment, every schedule, oracle thresholds included; missed notes are most of it).
- **Order of building.** The pilot shows the annealed schedule without length control does worse on the nylon segment:
  H2 has to come right after H1, and H1 should not be judged alone.
- **More freedom, fewer repeated notes.** Longer sustains and fitted ends can swallow real re-strikes; the attack test
  guards it, and repeated-note recall is measured.
- **Choosing among many arms on six songs.** Nested LOSO reports what the choice costs; arm order and gates are set
  here, before any run.
- **Timing conventions.** The nylon key sits about 30 ms after the tools; the onset refinement can move notes across
  the 50 ms edge. Reported as the onset error distribution per song.
- **Shared CPU** with lanes C, J and O: slot waits; heavy grids queued through gtr-run.
- **J may not gain.** The haze features may say what the votes and rolls already say. J's ablation decides.
- **Six songs, two guitars mostly** (steel by Gareth Evans, nylon). Templates learned per song are the guard for new
  guitars; the held-out score will say.

## For the film

- **The wall, thinning slowly.** Per step: pitch by time over the recording's CQT, each candidate a bar whose opacity
  is its weight and whose length is its fitted end; under it a strip chart of the share decided at that step (round 1:
  one bar of 96 %; v2: a low ridge under 10 %) and the count still standing. 60 to 80 steps at 4 to 6 per second is
  10 to 20 s of film.
- **Side by side:** round 1's schedule and v2's on the same segment and candidates; the round-1 cut in one frame
  against the slow fade.
- **A note's length:** one damped note on the standard segment, the model ringing on at twice the recording (pilot:
  a sixth of that song's notes), then the same note with its fitted end.
- **Sounds:** (1) what the haze hears at a step: the model's spectrogram with the recording's phase, inverted
  (`librosa.icqt`, seconds of CPU); (2) what is still unexplained: the positive residual with the recording's phase,
  which should thin to slaps and missed notes as the steps go; (3) the kept notes played by FluidSynth at their fitted
  lengths (round 1 played every note for 1.2 s).
- **One note removed, one added:** the residual lighting up at the partials of a removed right note, and going dark
  where a missing note is added: Aaron's "play the notes you picked and compare" as a picture.
- **Rights, as round 1:** segments from capo, tuning, standard (round 1's film segments) and boats (CC BY); no note of
  Closer's sold tab drawn or heard (counts only); no h2 song before the freeze.

## Order to build

1. **H2.0 and H0:** facts files, tuning offset from audio, percussive onsets for six songs, tool lists and rolls, the
   frozen methods' lists, round 1's templates learned on the three new songs, round 1's haze rerun on six. Check:
   H0 reproduces round 1's flat and refine numbers on capo, tuning and standard within 0.005 (the tuning offset now
   comes from audio).
2. **H1:** the pilot's schedule on six songs and six segments; per-step measures.
3. **H2:** length per note and the ringing-or-re-struck test (start from grid 2's result).
4. **U3 v0:** the evidence file from H2's model, handed to lane J early, so J can build with it.
5. **H3:** pooled templates and per-song decay; the inharmonicity and self-training arms.
6. **H4:** the prior fitted on dev24; U2's union candidates.
7. **H5:** the add step and residual onsets.
8. **H6:** strings, hand, string-aware ends.
9. **Final:** nested LOSO over the arms, U1 / U2 / U2r numbers, U3 v1 for J, the film's segment runs with every step
   saved, the results file `results/H-haze2.md`, the handoff `/home/user/gtv/notes/<S>/haze2-<arm>/notes.csv`
   (onset, offset, pitch, support, conf), and a checker agent who rescores every number of record.
