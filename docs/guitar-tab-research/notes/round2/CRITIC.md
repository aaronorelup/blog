# NOTES round 2: the critic's read of the build plan

Written 2026-12-08 by the design critic of the NOTES session. Read: `PLAN.md`, `BUILD.md`, `design-C.md`,
`design-H.md`, `design-J.md`, `design-O.md` here; round 1's `../frozen-rules.json`, `../results/dev-tools.md`,
`e3-blind.md`, `e6-slaps.md`, `e7-heldout.md`; lane J's pilot code (`/home/user/notes/runs/round2/design-J/bin/loso.py`,
`jlib.py`), lane O's pilot P3 script, demucs 4.1.0's `separate.py` and `apply.py`. Nothing of an `h2-` song was opened:
one `ls` of `../heldout/` showed three `h2-` file names, nothing more.

Each problem: what it is, why it matters, the change. **Applied** = written into `BUILD.md`, marked "critic:".
**Lead** = needs the directing session's decision (list at the end).

## Verdict

The plan is sound where it matters most: one scorer, nested leave-one-song-out (LOSO) named for every pipeline, a pick
rule fixed before the held-out songs, the rule's own LOSO number, the h2 guard, strace on key-free code, and an honest
"95 is out of reach of any automatic pick". The problems below are mostly second-order leaks in how "nested" is done
for learned options, a few choices made on all six songs' keys that then choose for the scored song too, three
reproducibility or feasibility gaps (Demucs, the haze grid, the Opus clock), and expected gains stated more strongly
than the evidence. None needs a redesign.

## A. Leakage

**A1. "The other five songs' scores" are not clean for learned options.** `loso.py` chooses for song S on the other
five songs' F1. For a learned arm (lane J) those five F1 values are outer-fold scores from models trained on five
songs, S among them, so S's labels shape the choice made for S. Lane J's harness already has the clean numbers: its
inner LOSO fits on four songs (never S) to pick a and b, and their out-of-fold F1 is what the arm choice should use.
*Applied:* the shared LOSO rule and J-B say so. Options that fit nothing on keys (C's views, H's grid settings) may use
the other five songs' own runs.

**A2. "Kept if" gates decided on all six songs choose for each song.** H's arm table ("H3 kept if LOSO mean higher"),
C's "V5 dropped if it does not beat V2" and J's "a group that adds nothing within songs is dropped without a LOSO run"
are decisions made with every song's key, S's included; the surviving options then compete "nested" for S. *Applied:*
these gates become reports; every built option stays in the nested choice (J's arms are 5 minutes each; V5 runs
anyway).

**A3. Lane H's per-note columns can carry the scored song's key.** U3's columns (`h_standing`, `h_w_final`,
`h_death_step` ...) depend on lam, the end threshold and, from H4, gamma and beta, which are chosen on keys. If song S's
`H.csv` is made with settings chosen on all six songs, S's labels reach J's features for S and Opus's tables for S.
The sidecar's `key_free: true` does not catch it. *Applied:* each song's columns use the setting its own fold chose
without it; the sidecar lists, per song, the songs that chose it; `table.py` refuses a column whose list holds S.

**A4. Lane C's ring model iterates on "the notes J or the vote keeps".** J's kept notes would make C's columns depend
on J's model, and the columns are due before J exists. *Applied:* the second pass uses the vote's notes (key-free).

**A5. The Opus task text holds key-derived numbers from the scored songs.** The checklist hard-codes "55 of 101 on one
song" (tuning, from its key), "the three removals ... all right", "two moves, net zero", "4 times of 14", "0 of 5":
round 1's verdicts on capo, standard and tuning. `brief_numbers.py` is tested by "changing S's key leaves the brief
byte-identical", which a number in the template itself escapes. *Applied:* every key-derived number in `TASK.md` comes
from `brief/<S>.json` (other five songs, round 1's verdicts without S's attempts); O-K checks every digit of the
template.

**A6. GuitarSet overlap in lane H's prior.** H4 fits its prior on dev24 from the rolls of fl, gaps and gaps-paper and
the votes of all five tools. `dev-tools.md`: gaps-paper's training set is "unknown" (one GAPS version used GuitarSet's
training split) and Basic Pitch's is "probably not" held out. A prior fitted where gaps-paper may have seen the clips
over-trusts its roll on the songs. Lane J already handles this (J3d drops gaps-paper and Basic Pitch columns).
*Applied:* H4's prior uses the same restriction. Related (*lead*): C's dev24 guard measures gaps-paper and Basic Pitch
on clips they may have trained on, so it is biased toward rejecting a view; guard on fl, gaps and vote5, or keep and
record.

**A7. The held-out recordings against the tools' training sets.** gaps and gaps-paper were fine-tuned on GAPS
(classical guitar recordings from the web), Basic Pitch on several sets with GuitarSet. Nobody checks that a new
held-out recording is not in one of them; a nylon recording is the likeliest case. *Lead:* a lane K agent (not an
experiment agent) checks each new recording's source against GAPS's, GuitarSet's and Leduc's lists and records it in
`../heldout/` before the freeze.

**A8. Same players in development and held-out.** `PLAN.md` prefers Gareth Evans (capo, standard, closer are his
steel) and Evan Handyside (tuning and september, nylon) for two of the three new songs. That is not a label leak, but the held-out mean
then tests mostly new songs by the same players, guitars and rooms, which flatters anything fitted per player (J's
flips, O's base rates, C's view choice). *Applied:* the post reports each held-out song with "player also in the
development set: yes or no" and names the new-player song as the strictest test.

**A9. Second-order nesting in P6 and in the rule's own LOSO number.** For song S, O's override rule is chosen on the
other five songs' M runs; those runs used J-for-O bands from models trained with S. Fixing it would mean Opus runs per
fold. *Lead:* accept and say so in `results/O-opus.md` and `X/table.md`; the held-out songs are the clean test.

**A10. Design-time choices made on development keys.** The view list (three crops of standard, closer, tuning), lane
J's lo 0.05 pool and 0.2-0.8 band, H's schedule and its 1.5 attack gate (tried after seeing grid 1's errors on the same
segments), the checklist's wording. Each makes those songs' development numbers a little optimistic. Nothing to
change; *applied:* the post says that the development numbers include these.

**A11. Scaling across songs.** No design normalises over all six songs (lane J's logistic regression scales inside its
pipeline; percentiles are per song), but no rule forbids it. *Applied:* one line in the shared rules.

## B. Overfitting with six songs

**B1. The gates are inside the noise.** +0.005 on a six-song mean, when P0 and P1 differ by 0.018 to 0.021 on single
songs and round 1's held-out showed a 0.012 development gain shrinking to 0.002. The rule's own LOSO number is the right
guard and is kept. *Applied:* every table also gives the number of songs on which a pipeline beats P1, and a paired
block bootstrap interval (10 s blocks) for pick minus P1 and pick minus P0, development and held-out. *Lead (option):*
also require that the pick beats P1 on at least four of six songs.

**B2. Lane O's override grid is large.** lo and hi on a 0.05 grid within 0.2-0.8 and three keep thresholds is about
250 options chosen on five songs, from three noisy repeats. *Lead:* lo in {0.2, 0.3, 0.4}, hi in {0.6, 0.7, 0.8}, keep
at 0.5, plus "never": 10 options.

**B3. Lane C's per-tool choice.** About 10 inputs for each Riley tool, chosen one tool at a time. Nested LOSO reports
the cost honestly; nothing to change. *Applied:* C-C reports the gain of each tool's switch along the greedy path, so a
gain from one tool is not credited to "cleaning".

**B4. The override rule is chosen on one object and frozen as another.** O's design chooses it on "the mean over the
three repeats" while P6 is "the majority of three". *Applied:* chosen on the majority-of-three decisions (keep
threshold applied to the mean p of the three), the object that is scored and frozen.

## C. Claims of expected gain

**C1. "The designs' own estimates add up to about +0.01 to +0.02."** They do not add: P2-P6 are alternatives (one is
picked), and C's and H's evidence feeds both their own pipelines and J's. The only whole-song LOSO measurement of a new
method is J's pilot, +0.0006 over the vote across thirteen arms. *Applied:* rewritten.

**C2. The sources of the P-table estimates.** P2's +0.004 to +0.010 comes from three 60 s crops chosen where slaps are
dense, without filters, with only gaps-paper switched and the view list chosen on the same crops. P4's from round 1's
oracle threshold (+0.004) and three 30 s segments with a gate tried after seeing their errors. P5's from a guess that a
third of the within-song advantage carries (the pilot measured +0.0006). P6's needs Opus right on more than 64 % of
band notes, where round 1's comparable edits were right on 32 %. *Applied:* the table names the source of each.

**C3. "Checking J's or Opus's most doubtful 10 to 20 % of notes reached 0.935 to 0.946."** No Opus order has been
measured; and the vote's own order did as well as J's (0.933 against 0.935 at 10 %). *Applied:* corrected, and every
review curve gets the vote's order and a random order as baselines.

**C4. Coverage of the options.** Most band spots hold one candidate, so "the right answer is among the options" is
true by construction there (keep and drop). *Applied:* the post reports coverage for multi-candidate spots apart.

## D. Missing baselines

**D1.** `X/table.md` lists P0-P6 only. *Applied:* add the five single tools (+filters) with round 1's numbers
reproduced (gaps-paper mean 0.9094), the union of the five tools' recall, and the candidate table's ceiling F1, on the
six songs; S0's checker also reproduces the single tools.

**D2.** Lane J's band is meaningless if J-for-O is J-vote (no probabilities). *Applied:* J-for-O is chosen among the
probabilistic arms; J-vote stays the reproduction check and a baseline.

**D3.** A cleaning-free control for lane C. Averaging a model's rolls over two inputs, or giving one voter a different
input, can help through the ensemble alone (test-time augmentation), not through removing slaps. A control view (the
original delayed by half a hop, 256 samples, with the onsets shifted back) for gaps-paper and gaps separates "cleaning
helps" from "a second look helps": Aaron's question as asked. About 25 slot-minutes on C's chain. *Lead:* recommended;
if time is short, before V5.

## E. Missing ablations

**E1.** Lane O's `LEARNED.md` carry-over (the stretch-by-stretch loop of `DIRECTION.md`) is in every arm and never
measured. *Lead:* an arm A3 (M without carry-over, core band, one pass, about 13 batches, $17) after A0 if usage
allows.

**E2.** One run of A0 against three of M cannot show a small effect: round 1's two runs of one arm differed by 0.041
F1. *Applied:* "the checklist helps" is said only if A0's band accuracy is below every M repeat by more than M's range,
with the paired test on the same candidates; otherwise "not shown".

**E3.** Aaron asked for ring removal as a model input. The build dropped lane C's ringsub v2 crop check without listing
it among the changes. *Applied:* C-B runs it (three crops, gaps-paper, minutes) and reports it; it becomes a view only
if it loses no found note and C's chain is ahead of time.

## F. The Opus lane

**F1. The clock does not fit as ordered.** O-B has 3:45 (T+5:15 to T+9:00); M x 3 + A0 + A2 is about 86 batches, at
5-12 minutes three at a time 2.4 to 5.7 hours (design O: 4-5). The order "M1, A0, M2, A2, M3" also contradicts the cut
list, which cuts A2 before M3. *Applied:* order M1, A0, M2, M3, A2; P6 needs only M; A2 (a report) may finish after
O-C has computed P6.

**F2. Hits for Opus.** S0's shared hits are E6's v-03 recipe, which E6 found "fires within 50 ms of 820 of gaps-paper's
823 capo notes" (precision 0.28 / 0.41 against the taps). Staged as "every percussive hit", it marks nearly every
note. Lane O's pilot P3 used the song's top 10 % by percussive strength. *Applied:* `hits` carries a `top10` flag;
Opus's `hits.csv` and H's `h_perc_near` use it.

**F3. The audit's roots.** Round 1's strace check covered `/home/user/{gtv,notes,gtr,blog,land}` and another
attempt's folder under `/home/user/e3/`. *Applied:* O-K confirms the copied audit also covers other attempts under
`/home/user/o2/` and `/home/user/o2-guard/` (the h2 keys and records sit under `gtv` and `blog`, already covered).

**F4. `--max-budget-usd 6`.** A spend cap changes the run command Aaron approved, though not the definition. *Lead:*
recommended; record it in `frozen-rules-2.json` as the only difference from round 1's command and have O-K check it.

**F5. Band size.** J-for-O on v2 candidates with C's and H's evidence may put more or fewer notes in 0.2-0.8 than the
pilot's 752; the cost stop rules act per batch, not on the number of batches. *Lead:* cap the band at 1.3 x 752 over
the six songs, narrowing it symmetrically by 0.05 until it fits (key-free), declared now.

## G. Compute and disk

**G1. Demucs is not deterministic as called.** demucs 4.1.0's `--shifts` defaults to 1, and `apply_model` then shifts
the input by `random.randint(0, 0.5 s)`. V5 would not remake bit for bit, and the frozen V5 on the held-out songs would
not be the one scored on development. *Applied:* `--shifts 0`, threads fixed, and C-A's checker remakes V5 too; the
weights' SHA-256 go into the freeze.

**G2. Lane H's grid does not fit 180 slot-minutes as written.** lam (2) x end threshold (3) for each of H0-H6, gamma x
beta (9) at H4 and tau_add at H5 is several hundred whole-song runs at 1-3 CPU minutes. The design's "16 runs a song"
counts runs at fitted settings, not the runs that fit them. *Applied:* the 6-point grid runs at H1 and H2 only; from
H3 on, every song is run at each distinct setting a fold chose at H2 (so fold S's arm choice uses the others' runs at
S's own setting, A1-clean); gamma x beta 3 x 3 at H4, tau_add 3 values at H5; the builder counts runs before launch and
cuts H4 to its diagonal if the count passes the budget by half.

**G3. Lane J's trees.** scikit-learn's `HistGradientBoostingClassifier` turns early stopping on by itself above 10,000
training rows (`early_stopping='auto'`), holding out 10 % of rows. The pilot's five-song training sets were about 6,000
rows; v2 candidates or dev24 rows can cross the line, silently changing the "fixed" model between arms. *Applied:*
`early_stopping=False` everywhere.

**G4. Disk.** 13 GB free now (the plan says 14). Peaks: C 2.5 GB, H 1.5 GB, O staging up to 2 GB before deletion, view
rolls about 0.6 GB, J 0.2 GB: about 7 GB at worst, inside the 10 GB above the 3 GB floor. Fits.

**G5. Slots.** Lane C holds one slot from T0 to about T+4:00; everything else shares the other (about 280 to 300 of
315 slot-minutes before T+5:15, plus checkers' reruns). Tight but possible; the late rule covers it. Nothing to change.

## H. What Aaron asked that no lane delivered

**H1. "No missing notes at all."** Every pipeline and the pick maximise F1; none offers a recall-first answer. *Applied:*
J-C makes a frozen report row J-R (J-for-O's probabilities, free threshold chosen LOSO as the highest whose mean
recall over the other five songs is 0.95 or more), and its precision and recall are reported on the held-out songs
beside the pick.

**H2. Ring removal as a model input** (E3 above). Applied.

**H3. Everything else he asked has a lane:** cleaning (C), the haze with spread decisions and note lengths and the
"play the notes and compare" idea (H), Opus with the pitfalls and the options for a person (O), the person's curve (J,
O), worse recordings (R, a probe as he said "later"), the post and film.

## I. Smaller

- **cand_id collisions.** Two clusters of one pitch can round to the same 10 ms (medians, not first onsets). *Applied:*
  on a collision the later row's id takes the next free millisecond; the checker counts collisions.
- **Transkun on views.** C2 "picks" a view for Transkun only among views it ran on, and the screen runs none. *Applied:*
  each tool's options are exactly the views run for it on all six songs, declared before C-C starts.
- **The held-out brief.** O's `brief/<h2>.json` (from all six songs) and the letters are written and hashed into
  `frozen-rules-2.json` at the freeze. *Applied.*
- **A pick that cannot run.** If a stage of the pick fails on a held-out song (Opus limits, a crash), its fallback is
  named in advance: P5 for P6, P1 otherwise. *Applied.*
- **The ring kind** in `kinds.py` reads the key's offsets, which are the tabs' note values, not measured damping
  (design H says so): read the ring counts as approximate. No change.

## Changes applied to BUILD.md (each marked "critic:")

1. In short: expected gain rewritten (C1); the person's numbers corrected (C3).
2. Shared rules: LOSO for learned options uses inner out-of-fold scores (A1); "kept if" gates are reports (A2); no
   scaling across songs (A11); column sidecars list the songs each setting was chosen on (A3).
3. S0: `hits` with `top10` (F2); single tools reproduced (D1); cand_id collisions (I).
4. C-A: Demucs `--shifts 0`, V5 remade by the checker (G1); options per tool declared (I).
5. C-B: second ring pass on the vote's notes (A4); ringsub v2 crop check (E3).
6. C-C: V5 stays an option; per-tool switch gains reported (A2, B3).
7. H-A / H-B: U3 per-fold settings (A3); grid declared and counted (G2); prior without gaps-paper and Basic Pitch
   inputs (A6); arm gates as reports (A2).
8. J-A: `early_stopping=False` (G3); information checks report only (A2).
9. J-B: J-for-O among probabilistic arms, chosen on inner out-of-fold scores (A1, D2).
10. J-C: J-R recall-first row (H1); review curves against the vote's and a random order (C3).
11. O-A / O-K: no key-derived number in the template (A5); audit roots (F3); hits top10 (F2).
12. O-B: run order M1, A0, M2, M3, A2 (F1). O-C: override rule on the majority of three (B4); A0 claim rule (E2).
13. X: single tools, union and ceiling rows; songs won; bootstrap intervals (B1, D1); fallback named; held-out brief
    hashed; Demucs weights hashed (I, G1).
14. The pipeline table: the source of each estimate (C2).
15. The post: intervals, player overlap, coverage split, design-time choices (A8, A10, B1, C4).

## Needs the lead's decision

1. **D3** a cleaning-free control view for lane C (about 25 slot-minutes). Recommended.
2. **B2** a coarse override grid for lane O (10 options). Recommended.
3. **F5** a cap on lane O's band size. Recommended.
4. **E1** arm A3 (no `LEARNED.md` carry-over), about $17, if usage allows.
5. **F4** `--max-budget-usd 6` on the Opus runs. Recommended, recorded as the one command difference.
6. **A7** a lane K check of each new recording against GAPS, GuitarSet and Leduc. Recommended, before the freeze.
7. **A9** accept the second-order nesting in P6 and in the rule's own LOSO number, and say so in the records.
8. **A6** C's dev24 guard on gaps-paper and Basic Pitch (keep and record, or guard on fl, gaps and vote5 only).
9. **B1** optionally require the pick to beat P1 on at least four of six songs.
10. **F1** if the boats cost check passes, run four Opus sessions from the start rather than after it.
