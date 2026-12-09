# Independent checks of the dev-song scores

Run 2026-12-08 about 23:25 UTC as one workflow: for each of four domains, two checkers wrote their own scoring code
from the written definitions alone (no access to the study's scorer, scores or numbers), one using optimal one-to-one
matching and one greedy matching; then a third agent compared the three sets row by row and read all the code.
Keys were read from R2 into memory only. Rows: `checks/rows_<domain><checker>.json` (numbers only).

| Domain | Rows | Rows where the study disagreed with both checkers (> 0.03) | Study scorer at fault |
|---|---|---|---|
| A, vision ladder (6 songs x 7 rungs) | 252 | 6 | yes, all 6 |
| B, string choice given the pitches (L5) | 60 | 0 (15 small differences, all from the same matching rule) | the matching rule |
| C, video-only onsets | 6 (+6 chance rows the study had not computed) | 0 | no; chance rows were missing |
| D, techniques, percussion, doubt (L6) | 40 | 1 | yes |

What the checkers found wrong in `scripts/score.py`, and what was changed (`scripts/score_v1_before_check.py` is the
old version):

1. **Note matching** maximised the number of pairs first and only then preferred pairs agreeing on string and fret, so
   it could give up an exact pair to gain two worse ones. Now greedy by preference (string and fret, string, fret,
   neither; then smaller time gap), as written. tab F1 now counts the exact pairs of that matching.
2. **Best time shift**: ties went to the most negative shift; now to the smallest |shift|, scanned in whole 10 ms steps.
3. **"Wrong note" for the doubt score** depended on the matching; now a plain test: no key note within 50 ms with the
   same pitch.
4. Event matching is now global nearest-first with an inclusive 50 ms bound (no value changed); technique hits are
   matched on their own (no value changed).
5. The chance baseline for video-only onsets was missing. From the reconcile agent (1000 draws of uniform random onsets,
   same count): boats 0.232, capo 0.303, closer 0.294, september 0.248, standard 0.264, tuning 0.264.

After the fix the study's 358 numbers agree with the greedy checker on every row within 0.005, and with the optimal-
matching checker within 0.03 (14 rows differ by more than 0.005, all from optimal against greedy pairing in tied
chords). 47 numbers changed in all; the largest: standard L4 tab F1 after the best time shift 0.565 to 0.595, tuning
L5 and L6 string accuracy 0.967 to 1.000, closer L6 base rate of wrong notes 0.186 to 0.155. No conclusion changed.

## Second check: the held-out run and the 17 extra development windows

Run 2026-12-09 about 00:30 UTC, the same way (two checkers per domain with their own code, one reconcile agent).

| Domain | Rows | Disagreements beyond tolerance | Verdict |
|---|---|---|---|
| HA, held-out vision ladder (3 songs x 7 rungs) | 126 | 0 | the reconcile agent's own scorer reproduced all 126 to 1e-9 |
| HB, held-out string choice (9 windows + whole songs) | 74 | 0 | two whole-song rows differ by 0.0004 between greedy and pair-count-first matching |
| HC, held-out video-only onsets | 3 (+3 chance) | 0 | chance rows were in the score file but not exported to the check |
| HD, held-out flags and doubt | 20 | 1 | percussive precision of an attempt that reported no events was 0.0; it is undefined. Fixed: the scorer now reports null |
| E, 17 development L5 windows | 102 | 2 | not a bug but ties: in chords, "string right given the right pitch" could move by up to 0.07 depending on which of several equally good pairings the matcher picks (closer w1 and w3, layout B) |

Because of the ties in domain E, the write-up now measures string choice with a tie-free pitch-first pairing (each note
paired with the nearest key note of the same pitch within 50 ms). Every method scores a little lower under it; the win,
tie and loss counts between the methods are unchanged (RESULTS.md section 2).

### Third check: the pitch-first measure

One more independent agent wrote its own code for the pitch-first measure from the definition alone (without reading my
scorer or my numbers) and computed all 99 rows that use it: dev L5 windows for B, F and V, held-out windows for B, F,
F_stringfix and V, and the whole-song rows. All 99 agree with mine to within 1e-9. It also tried the four places where
the definition leaves a choice (window end open or closed, the attempt's own pitch field or the pitch implied by
string and fret, the order of candidates tied on time, the 50 ms edge): none of them changes any row.
