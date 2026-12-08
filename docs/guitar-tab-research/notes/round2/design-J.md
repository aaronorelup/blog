# Round 2, lane J: judge every note (design)

Written 2026-12-08 by the design-J agent of the NOTES session, round 2. Binding: `PLAN.md` here, `../../DIRECTION.md`,
round 1's records (`../STATE.md`, `../results/`, `../frozen-rules.json`). Pilot work folder, with every script, table,
probability file and log: `/home/user/notes/runs/round2/design-J/` (`bin/`, `out/`, `logs/`). Only numbers are here;
no key, tab or audio. Nothing under `h2-*` was read, listed or run (one `ls` of `/home/user/gtv/songs/` and
`/home/user/gtv/truth/` early on showed the names of two `h2-*` folders; nothing in them was opened).

## In short

- **The idea.** Some tool finds 95 to 99 of every 100 real notes, but the vote keeps only about 90 of
  them (mean recall 0.903 on the six songs) and invents a few more. So: gather every candidate note, describe each one with all the evidence
  we have, and learn keep or drop note by note, leave-one-song-out (LOSO) over the six development songs.
- **The pilot built exactly that from round 1's saved outputs, and it does not beat the vote.** Candidates: the five
  tools' notes plus the mean roll decoded at 0.10 (6,916 candidates on the six songs, recall 0.958, ceiling F1 0.978).
  Features: 105 per candidate (which tools have it and how strongly, the three models' roll values, octave, twelfth
  and ringing relations, same-pitch neighbours, chord size, the fretboard, onset strength and rise at its partials in
  the audio). Models: boosted trees and logistic regression, threshold chosen by an inner LOSO. Result on the six-song
  mean (onset F1): **vote5+filters 0.9165, fusion+filters 0.9174; best free learned model 0.9158, best vote-anchored
  learned model 0.9172** (+0.0006 over the vote). Thirteen arms, all within -0.007 to +0.001 of the vote.
- **Why it fails.** The same features, fitted inside one song (five time blocks, the song's own key: an ORACLE-type
  check), reach **0.9314** (+0.015 over the vote). So the evidence is there, but the rules learned on five songs do not
  carry to the sixth. And most of the vote's remaining mistakes are ones the five tools agree on (97 invented notes
  that all five tools report; slap re-triggers and re-strikes) or notes no tool has near the right time. Presence and
  roll features cannot separate those, and round 1's weighted votes found the same.
- **What J should be in round 2:** the place where new evidence (lane C's cleaned views, lane H's per-note fit, a few
  targeted attack features) and more candidates (lower thresholds, C's views, H's adds) become one decision per note,
  under a fixed nested-LOSO harness with a gate: J replaces the vote only if it beats it by 0.005 on the six-song mean
  and loses no song by more than 0.005. If it does not, the vote stays primary and J ships the **doubt list**: every
  candidate ranked by how unsure we are, with its alternatives, for lane O and for the person.
- **The person.** Checking the most doubtful 10 % of the notes (about 65 per song) lifts the mean from 0.917 to
  **0.935**; letting the model learn from those answers lifts it to **0.938**; checking 20 % reaches **0.946**. The
  model's order and the plain vote's order (two or three tools first) are equally good at finding the mistakes today.
- **Expected gain, plainly:** J on round 1's evidence alone: +0.000 to +0.001. J with C's and H's evidence: my estimate
  +0.003 to +0.010 on the six-song mean, if that evidence carries across songs (the within-song check below tells
  first). J will not reach 95 on its own: even with no invented note at all and every timing pair fixed, the vote's
  candidates cap the six-song mean at 0.955, and 117 of the vote's 401 missed notes are tab-only key notes.
- **Compute:** about 2.5 CPU minutes for candidates and features of all six songs, about 5 minutes per model arm with
  the nested LOSO in both decision modes, under 2 hours of one 2-core slot for the whole lane. No install, no download (scikit-learn 1.9.1 is
  in the riley env).

## What round 1 says (the evidence this design starts from)

| finding | where | what it means for J |
|---|---|---|
| The note-level oracle over the seven lists is 0.973; the per-bar oracle 0.924; the vote 0.902 (three songs) | `e1-votes.md` | the room is in single notes, not bars |
| Union of the five tools finds 0.947 / 0.988 / 0.983 of the key on closer, september, boats | `e7-heldout.md` | candidates with high recall exist |
| Weighted votes (precision weights, naive Bayes), anchor rules and key-free per-bar picks: none beats the plain 3-of-5 vote | `e1-votes.md` | learning from presence alone does not help |
| On the nylon song 42 of gaps's 111 misses have no roll evidence at all; 55 of its 101 invented notes are an octave or twelfth of a ringing note | `e1-votes.md`, step 0 | presence cannot find those; physics and audio evidence must |
| Slap notes in the vote are shared by 3 to 5 tools; most re-trigger a ringing pitch; audio features fitted on one steel song drop 102 to 156 played notes on the other | `e6-slaps.md` | raw audio scales do not transfer between songs: normalise per song |
| 33 tuning-song notes: two or three tools put the note 50 to 150 ms from the key, together | `e0-rescore.md` | part of the gap is timing (rolled chords timed as one in the key) |
| Lane C pilot: a cleaned view's onset roll ranks real above invented among the disputed notes at AUC 0.61 to 0.79 | `round2/design-C.md` | new evidence for exactly J's decision |
| Lane H round 1: on the capo segment, a note's share of the fit is 0.84 for right one-tool notes and 0.48 for wrong ones | `round2/design-H.md` | new evidence per note |

Literature: deciding among candidate note events with a trained classifier is an established step in transcription
(Valero-Mas, Benetos and Iñesta, "A supervised classification approach for note tracking in polyphonic piano
transcription", Journal of New Music Research, 2018); combining several systems' outputs with a learned second stage
is stacked generalisation (Wolpert, Neural Networks, 1992); the model is gradient boosted trees (Friedman, Annals of
Statistics, 2001; scikit-learn's histogram version). None of this guarantees transfer across six songs, which is what
the pilot tests.

## The pilot

All on the six development songs (capo, tuning, standard, closer, september, boats), whole songs, from round 1's
saved tool outputs (`/home/user/notes/runs/e7/_test/<S>/` for capo, tuning, standard and `/home/user/notes/runs/e7/<S>/`
for closer, september, boats, the layout e7's `methods.py` reads). Scored with gtr-eval 0.12.1's matching in process
(`e1lib.match`: onset 50 ms, 50 cents, one to one, offsets ignored). Picking the candidates with three or more tools
reproduces vote5's F1 on every song (within 0.0004 on closer, exactly elsewhere), so the harness is the same as round 1's.

### Runs

| run | command (from `/home/user/notes/runs/round2/design-J/`, riley env python `-I`) | wall, cores |
|---|---|---|
| r1771 | `gtr-run --lane notes2/design-J --tool lane-j-cands -- python bin/cands.py capo tuning standard closer september boats` | 134 s, 2 |
| (not in gtr-run) | `python bin/loso.py --arms hgb --out out/test_hgb.json` (the first arm, run as a test) | 228 s, 2 threads |
| r1773 | `gtr-run ... --tool lane-j-loso -- python bin/loso.py --arms lr,lr_small,lr_votefeats --out out/loso_lr.json` | 40 s, 2 |
| r1774 | `gtr-run ... --tool lane-j-loso -- python bin/loso.py --arms hgb_votefeats,hgbs_small,hgbm_small,hgb_noaudio --out out/loso_trees.json` | 505 s, 2 |
| r1775 | `gtr-run ... --tool lane-j-flip -- python bin/flip.py --arms hgb,hgbs_small,lr_small` | 485 s, 2 |
| r1778 | `gtr-run ... --tool lane-j-active -- python bin/active.py` | 134 s, 2 |
| r1779 | `gtr-run ... --tool lane-j-addfeat -- python bin/addfeat.py <six songs>` | 6 s, 2 |
| r1782 | `gtr-run ... --tool lane-j-flip -- python bin/flip.py --variant u5lo10x --arms hgbs_smallx,hgbm_smallx,hgbs_small` | 402 s, 2 |

Diagnostics (`bin/diag1.py` to `diag5.py`, `snap.py`, `pseudo.py`, `within.py`, `featauc.py`) took seconds each and
ran outside gtr-run. Outputs: `out/<S>/cand_<pool>.csv`, `out/<S>/feats_u5lo10[x].csv`, `out/<S>/prob_*.npy`,
`out/*.json`.

### Candidates: recall and size

Pools are clustered with round 1's rule (`e1lib.cluster`: same MIDI pitch, onsets within 50 ms of the cluster's
first), then the range rule. `lo` = the mean of the three guitar models' rolls (gaps shifted 0.75 frames, round 1's
fusion) decoded by the package's decoder at a lower onset threshold; `pk` = local peaks of that mean onset roll.

| pool | capo | tuning | standard | closer | september | boats | mean recall | candidates |
|---|---|---|---|---|---|---|---|---|
| u5: the five tools | 0.988 | 0.882 | 0.950 | 0.944 | 0.988 | 0.983 | 0.956 | 6,833 |
| u5 + lo at 0.20 | 0.988 | 0.882 | 0.950 | 0.944 | 0.988 | 0.983 | 0.956 | 6,837 |
| **u5 + lo at 0.10** (the pilot's table) | 0.988 | 0.889 | 0.951 | 0.948 | 0.988 | 0.983 | **0.958** | 6,916 |
| u5 + lo at 0.05 | 0.991 | 0.900 | 0.960 | 0.955 | 0.988 | 0.983 | 0.963 | 7,335 |
| u5 + lo 0.10 + roll peaks at 0.05 | 0.991 | 0.900 | 0.960 | 0.955 | 0.988 | 0.983 | 0.963 | 7,341 |
| ceiling F1 (keep exactly the right candidates, u5 + lo 0.10) | 0.994 | 0.941 | 0.975 | 0.973 | 0.994 | 0.991 | **0.978** | |

The 158 key notes no candidate has (u5 + lo 0.05): 75 have a candidate of the same pitch 50 to 150 ms away (45 on
the tuning song), 23 an octave away, 6 a semitone away, 54 nothing; 63 of the 158 are tab-only key notes and 42 sit
within 80 ms of a key slap. Lowering the threshold to 0.05 buys 0.5 points of recall for 6 % more candidates.

### Features (105 per candidate in the table, plus two within-song percentiles at fit time; all key-free; `bin/jlib.py`)

- **Tools:** per tool, present or not, its onset minus the candidate's, its note length, velocity (Transkun) or
  amplitude (Basic Pitch), the Riley models' own onset value; the count of the five (`n5`) and of the three guitar
  models.
- **Rolls:** per guitar model and for their mean, the largest onset value within 50 ms, the frame value 80 to 30 ms
  before (already sounding?) and 20 to 150 ms after (does it sound?), the largest offset value just before (a release,
  so a re-strike).
- **Relations:** for intervals -1, +1, +-7, +-12, +19, +24 semitones: the mean roll's onset and frame value there, a
  candidate with three or more tools there at the same time, and a ringing note there (a strong candidate before and
  the frame still on); gap to the previous and next candidate of the same pitch and their tool counts; candidates and
  strong candidates within 50 ms (chord size); the strongest semitone neighbour.
- **Fretboard:** how many strings can play it (frets 0 to 20 from the capo), the lowest fret, open string or not.
- **Audio** (CQT, 1 bin a semitone, 11.6 ms hop): rise in dB at partials 1 to 4 (60 ms after against 70 to 20 ms
  before), level at the fundamental, broadband and percussive onset strength, percussive share (HPSS); each also as a
  percentile within the song (round 1 E6: raw audio scales do not transfer).
- **Targeted attack features** (`bin/addfeat.py`, second pass): rise at the partials minus rise at bins between them
  (a pluck is harmonic, a slap is broadband), rise at the fundamental minus the broadband rise, the fundamental's
  level 150 to 30 ms before against the song's 90th percentile for that bin.

### Models and scores

Every fitted choice is LOSO: for the song scored, the model is fitted on the other five; its threshold (or its two
flip thresholds) is chosen by an inner LOSO over those five (out-of-fold probabilities, best mean F1), then the model
is refitted on the five and applied once to the sixth. Rows are weighted so each training song counts the same.
Kept candidates of one pitch within 60 ms keep only the most probable (`nms`). Model settings were fixed before the
first run and not tuned: `hgb` (boosted trees, learning rate 0.05, 250 rounds, 15 leaves, at least 40 rows a leaf,
L2 1.0), `hgbs` (120 rounds, depth 3, 60 rows a leaf, L2 3.0), `hgbm` (`hgbs` with monotone constraints: more tools,
a higher onset roll and a more harmonic attack only raise the probability; a louder pitch before only lowers it), `lr`
(median fill with missing flags, standardised, C 0.3). `_small` = 47 chosen features, `_votefeats` = the tool flags,
`n5` and pitch only.

**Free threshold** (keep when p >= t):

| arm | capo | tuning | standard | closer | september | boats | mean |
|---|---|---|---|---|---|---|---|
| vote5+filters (round 1's frozen primary) | 0.9567 | 0.8256 | **0.9249** | **0.8917** | 0.9627 | 0.9374 | 0.9165 |
| fusion+filters (the averaged rolls) | 0.9385 | **0.8470** | 0.9160 | 0.8893 | **0.9713** | **0.9425** | **0.9174** |
| gaps-paper alone | 0.9536 | 0.8217 | 0.8955 | 0.8812 | 0.9626 | 0.9420 | 0.9094 |
| hgb, all 105 features | 0.9485 | 0.8252 | 0.9135 | 0.8893 | 0.9612 | 0.9328 | 0.9117 |
| hgb without audio | 0.9546 | 0.8365 | 0.9112 | 0.8872 | 0.9677 | 0.9376 | 0.9158 |
| hgbs_small | 0.9541 | 0.8278 | 0.9167 | 0.8866 | 0.9627 | 0.9357 | 0.9139 |
| hgbm_small | 0.9478 | 0.8298 | 0.9176 | 0.8879 | 0.9663 | 0.9357 | 0.9142 |
| hgb_votefeats (a learned vote) | 0.9451 | 0.8307 | 0.9092 | 0.8887 | 0.9663 | 0.9198 | 0.9100 |
| lr, all | 0.9501 | 0.8329 | 0.9017 | 0.8790 | 0.9649 | 0.9298 | 0.9098 |
| lr_small | 0.9530 | 0.8257 | 0.9197 | 0.8864 | 0.9677 | 0.9348 | 0.9145 |
| lr_votefeats | 0.9525 | 0.8263 | 0.9155 | 0.8847 | 0.9664 | 0.9369 | 0.9137 |

The chosen thresholds move between 0.225 and 0.55 from fold to fold. With the best threshold for each song picked by
looking at its key (not a result), the all-feature model would score 0.9618 / 0.8356 / 0.9169 / 0.8906 / 0.9678 /
0.9399: still below the vote on standard and closer.

**Anchored on the vote** (keep a vote note when p >= a, add a dropped candidate when p >= b; a and b by inner LOSO):

| arm | capo | tuning | standard | closer | september | boats | mean | notes flipped (drop / add, six songs) |
|---|---|---|---|---|---|---|---|---|
| vote (n5 >= 3 on the candidates, no filters) | | | | | | | 0.9166 | |
| hgb | 0.9540 | 0.8243 | 0.9242 | 0.8932 | 0.9626 | 0.9432 | 0.9169 | 29 / 17 |
| **hgbs_small** | 0.9563 | 0.8294 | 0.9248 | 0.8927 | 0.9627 | 0.9374 | **0.9172** | 6 / 23 |
| lr_small | 0.9569 | 0.8237 | 0.9233 | 0.8891 | 0.9627 | 0.9351 | 0.9151 | 6 / 31 |
| hgbs_small + attack features | 0.9557 | 0.8249 | 0.9256 | 0.8926 | 0.9627 | 0.9371 | 0.9164 | |
| hgbm_small + attack features | 0.9557 | 0.8285 | 0.9258 | 0.8928 | 0.9627 | 0.9351 | 0.9167 | |

The inner LOSO learns to flip almost nothing: flips that help one song hurt another.

### Why: four checks

1. **Ranking is better, deciding is not.** Among the disputed candidates (two to four tools), the all-feature model
   ranks real above invented better than the tool count on five of six songs (AUC: capo 0.894 vs 0.817, tuning 0.679
   vs 0.662, standard 0.818 vs 0.824, closer 0.825 vs 0.780, september 0.940 vs 0.758, boats 0.808 vs 0.779). But 0.8 is
   far from what flipping a note needs, and the vote's costliest mistakes are not in that zone.
2. **The vote's mistakes are mostly ones the tools agree on, or no tool has.** The vote keeps 97 candidates that all
   five tools report and the key does not have (tuning 33, closer 40), and drops 227 real notes that at most two tools
   report. Its 684 edits (missed + invented) on the six songs, by kind (`bin/diag5.py`; "timing pair" = an invented note
   and a missed key note of the same pitch 50 to 150 ms apart; slap = within 50 ms of a key slap for invented, 80 ms for
   missed; re-strike = same pitch as a key note started more than 150 ms before and still sounding):

| | capo | tuning | standard | closer | september | boats | six songs |
|---|---|---|---|---|---|---|---|
| invented: timing pair | 0 | 30 | 6 | 7 | 3 | 1 | 47 |
| invented: at a slap | 21 | 0 | 24 | 60 | 0 | 0 | 105 |
| invented: re-strike of a ringing note | 2 | 30 | 0 | 15 | 10 | 1 | 58 |
| invented: octave or twelfth of a sounding note | 2 | 0 | 0 | 24 | 0 | 2 | 28 |
| invented: other | 16 | 9 | 0 | 9 | 1 | 10 | 45 |
| missed: timing pair | 0 | 30 | 6 | 7 | 3 | 1 | 47 |
| missed: tab-only key note | 8 | 40 | 31 | 26 | 9 | 3 | 117 |
| missed: at a slap | 5 | 0 | 25 | 50 | 0 | 0 | 80 |
| missed: other | 17 | 68 | 7 | 49 | 5 | 11 | 157 |

   What the target needs, worked from this table: fixing every timing pair gives a six-song mean of 0.929; also
   removing every invented note at a slap, 0.938; also every other invented note (perfect precision), 0.955. Above
   0.955 every point must come from finding notes the vote misses.
3. **The evidence is there inside a song.** Fitting `hgbs_small` on four fifths of a song and scoring the fifth (five
   time blocks, the song's own key; an ORACLE-type check, `bin/within.py`): 0.9759 / 0.8629 / 0.9297 / 0.8987 / 0.9760
   / 0.9451, mean **0.9314**, +0.015 over the vote. Across songs: 0.9139 to 0.9172. Six songs are too few for the
   rules to transfer; the songs differ (steel with slaps, nylon, harmonics, rolled chords timed as one in a key).
4. **Key-free adaptation does not close it.** A per-song model fitted on the song's own confident candidates (all five
   tools = a note, at most one = not), cross-fitted over time blocks (`bin/pseudo.py`), ranks the disputed candidates
   no better than the LOSO model (AUC 0.69 to 0.91) and catches 1 of the 97 five-tool invented notes. Snapping rolled
   chords to one onset (`bin/snap.py`) lowers every song (W = 50 ms: mean 0.9142; LOSO picks W = 0).

Single-feature AUCs (`bin/featauc.py`) for the decision that costs most, "which of the vote's notes are invented":
the mean onset roll 0.63 to 0.89 on every song; the new attack harmonicity 0.57 to 0.88, above 0.5 on every song;
the fundamental's level before the attack 0.22 to 0.57 (louder before = more often invented, a ringing pitch, on four
songs). The first two point the same way on all six songs, but they are too weak to flip notes, and among the dropped
candidates the attack feature turns direction on three songs.

### The person in the loop (pilot)

A person checks N candidates and says right or wrong (the key stands in for the person). The model is `hgbs_small`
fitted on the other five songs.

| notes checked (share of the key's notes; per song 5 to 230) | 0 | 2 % | 5 % | 10 % | 20 % |
|---|---|---|---|---|---|
| anchored model, most doubtful first (answers applied) | 0.9172 | 0.9213 | 0.9265 | 0.9346 | 0.9460 |
| the vote, two- and three-tool notes first (answers applied) | 0.9166 | 0.9209 | 0.9246 | 0.9326 | 0.9457 |
| free model at 0.5, most doubtful first (answers applied) | 0.9147 | 0.9204 | 0.9264 | 0.9351 | |
| same, and the model refitted with the answers (two rounds) | 0.9147 | 0.9210 | 0.9279 | 0.9377 | |

The doubt band of the all-feature model (0.2 <= p < 0.8) holds 566 candidates on the six songs (35 to 168 a song);
if a person settled all of them the mean would be 0.941.

## The design

### J1. Candidates (the shared candidate table)

Pools, all clustered with round 1's rule (same pitch, onsets within 50 ms of the first), then the range rule:
- the five tools on the original audio (round 1 outputs; the held-out songs get them from the frozen `run_tools.sh`);
- the mean of the three guitar models' rolls decoded at onset threshold 0.05 (pilot: +0.5 points of recall, +6 %);
- lane C's cleaned views: the five tools' notes on each view (`/home/user/gtv/notes/<S>/c-<view>/...`), as more pools,
  each candidate keeping which view and tool reported it;
- lane H's adds (H's U2 adds, written as notes);
- each candidate gets an id stable across reruns: `<S>:<pitch>:<onset in ms rounded to 10>`.

Measured per pool and in total: recall against each key, candidates per key note, and the ceiling F1. Rule for a
pool: kept if it raises the six-song recall by at least 0.002 for at most 10 % more candidates.

The candidate table is J's first deliverable, written early so C and H can attach their evidence to J's ids
(`/home/user/notes/runs/round2/J/<S>/cands.csv`: `cand_id,onset,offset,pitch,tools`, where `tools` lists
`tool@view` with `|`). The onset of a candidate is the median of its five-tool members (else of its other members).

### J2. Evidence per candidate

Feature groups, each an arm, all key-free:
- **G0 tools:** the pilot's presence, timing, length, velocity and the Riley models' own values.
- **G1 rolls:** the pilot's roll values (three models and their mean).
- **G2 context:** relations to other candidates and rolls (octave, twelfth, two octaves, fifth, semitone; ringing;
  same-pitch neighbours; chord size; fretboard; a strings-rule count: how many strong candidates sound at once on
  distinct strings, from round 1's `filters.py`).
- **G3 audio:** the pilot's partial rises and flux, the attack harmonicity, the level before; each also as a
  percentile within the song; plus the inter-tool onset spread of the cluster.
- **G4 lane C:** per view and tool, `has_<t>@<v>`, `on_<t>@<v>`, `fr_<t>@<v>`, the mean over views, the change from the
  original, `perc_share`, and the ring model's unexplained attack energy (C's `evidence.csv`, C4 and C5).
- **G5 lane H:** `standing`, `w_final`, `death_step`, `dkl_remove`, `dkl_add`, `explained_by_ringing`, `jump`,
  `tail_fit`, `hand_cost`, `perc_near` (H's `evidence.csv`, U3).
- **G6 song-relative:** every roll and audio value also as its distance from the song's own five-tool notes in the same
  register (median and spread), the key-free way of making a value mean the same thing in every song.

The **information check** runs before any LOSO arm: for each group added, the within-song score (five time blocks,
the song's key, ORACLE-type, as in the pilot) and the single-feature AUCs on the two decisions (the vote's kept notes,
the vote's dropped candidates). A group that adds nothing within songs is dropped without a LOSO run. A group that adds
within songs but not across them is the six-songs problem; it is reported, not tuned around.

### J3. The keep or drop model

- **Model:** `hgbs` (boosted trees, depth 3, 120 rounds, learning rate 0.05, at least 60 rows a leaf, L2 3.0), with
  `lr` (standardised logistic regression, C 0.3) as the control and `hgbm` (monotone in the tool count, the onset roll
  and the attack harmonicity) as the variant. Settings fixed now; never tuned on the songs.
- **Rows:** every candidate of the five training songs, each song weighted the same.
- **Decision, main:** anchored on the vote. Keep a vote note when p >= a; add a candidate the vote dropped when
  p >= b; one note per pitch within 60 ms; then round 1's range and strings filters. **Control:** a free threshold
  (keep when p >= t).
- **Fitting, nested LOSO:** outer fold = the song scored; inner LOSO over the other five chooses a and b (or t) from a
  fixed grid (a in 0, 0.05 ... 0.4; b in 0.6 ... 0.95, or never) by the best mean F1 of their out-of-fold
  probabilities; the model is refitted on the five and applied once. The choice among arms is itself made on the six
  songs' LOSO scores, so the winner's number is optimistic; the gate below and the held-out songs are the test.
- **GuitarSet dev24 as extra rows (arm J3d):** dev-tools.md says fl and gaps probably did not train on GuitarSet,
  gaps-paper's training set is unknown (the GAPS paper trained one version with GuitarSet's training split) and Basic
  Pitch's package ships a GuitarSet loader. So dev24 rows are used only with the features that do not come from
  gaps-paper or Basic Pitch (the arm drops those columns everywhere), weighted as one song in total, and kept only if
  that arm beats the same arm without dev24 by LOSO. Its rolls exist (`/home/user/notes/dev/runs/riley-*`,
  `/home/user/notes/methods/riley/checker/gaps-paper/`), as do Transkun and Basic Pitch on all 24 clips.

Arms (each scored on all six songs, both decision modes):

| arm | features | what it tests |
|---|---|---|
| J-vote | none (n5 >= 3) | the reproduction of vote5 inside J's harness |
| J0 | G0 | a learned vote (pilot: 0.9100 free) |
| J1 | G0-G3 (the pilot's `small` plus attack features) | round 1's evidence (pilot: 0.9164 to 0.9172 anchored) |
| J1r | J1 + G6 | does making values song-relative help transfer |
| J2c | J1 + G4 | lane C's evidence |
| J2h | J1 + G5 | lane H's evidence |
| **J3** | J1 + G4 + G5 + G6 | everything (the candidate primary) |
| J3d | J3 without gaps-paper and Basic Pitch columns, + dev24 rows | more training data |
| J3-cands | J3 on the u5 pool only | how much the extra candidates matter |

**Gate (fixed now):** an arm becomes round 2's J method only if its nested-LOSO six-song mean beats vote5+filters by
at least 0.005 and no song drops by more than 0.005. The best arm that passes is named in `frozen-rules-2.json`. If no
arm passes, the vote (or what lanes C and H make primary) stays, and J's output is the doubt list only.

### J4. The doubt list and the person

Every candidate gets its probability and a doubt score `|p - boundary|` (the boundary is a for vote notes, b for the
others). The doubt list groups candidates by bar and time and, for each doubtful spot, shows the first choice and the
alternatives:
- keep or drop this candidate;
- the other candidates at the same time a semitone, an octave or a twelfth away (pitch alternatives);
- the same pitch 50 to 150 ms away (timing alternatives: the tuning song's rolled chords);
- each alternative as a short synthesised note over the recording's bar, to compare by ear.

Measured on the six songs (the key stands in for the person): the F1 after checking the first 2, 5, 10 and 20 % of
the list (applied only, and applied plus refit), against the same budget spent in the vote's order; and the coverage:
the share of J's mistakes inside the first N spots, and how often the right note is among the alternatives shown.
Lane O gets the list, the evidence per candidate, and the probabilities as its starting point.

### J5. The ceiling

Per song: keep exactly the candidates that match the key (pilot: 0.978 with u5 + lo 0.10), for each pool; and the
within-song ORACLE-type score for each feature set (pilot: 0.931 for J1). The three numbers per arm, ceiling, within
song and LOSO, say where the loss is: candidates, evidence, or transfer.

## Inputs and outputs

| what | path | format |
|---|---|---|
| tool notes (in) | `/home/user/notes/runs/e7/_test/<S>/` (capo, tuning, standard), `/home/user/notes/runs/e7/<S>/` (closer, september, boats): `riley-<fl,gaps,gaps-paper>/<S>.notes.csv` and `.npz`, `transkun/notes.csv` (+ the MIDI for velocity), `bp-hint/notes.csv` (+ `<S>_basic_pitch.csv` for amplitude) | round 1's |
| audio (in) | `/home/user/gtv/songs/<S>/<S>.mono.wav` | |
| C evidence (in) | `/home/user/gtv/notes/<S>/c-evidence/evidence.csv` | C4/C5 columns, keyed by J's `cand_id` |
| H evidence (in) | `/home/user/notes/runs/round2/H/<S>/evidence.csv` | U3 columns, keyed by `cand_id` |
| candidates (out) | `/home/user/notes/runs/round2/J/<S>/cands.csv` | `cand_id,onset,offset,pitch,tools` |
| features (out) | `/home/user/notes/runs/round2/J/<S>/feats.csv` | `cand_id,onset,offset,pitch,` then one column a feature |
| probabilities (out) | `/home/user/notes/runs/round2/J/<S>/<arm>/prob.csv` | `cand_id,onset,offset,pitch,support,conf,kept,doubt_rank` (conf = p, support = tools of the five) |
| notes (out) | `/home/user/notes/runs/round2/J/<S>/<arm>/notes.csv` | round 1's `onset,offset,pitch,support,conf` |
| doubt list (out) | `/home/user/notes/runs/round2/J/<S>/<arm>/doubt.csv` | `rank,cand_id,onset,pitch,p,choice,alt_kind,alt_cand_id,alt_pitch,alt_onset` |
| scores (out) | `/home/user/notes/runs/round2/J/scores.json`, `tables.md` | per arm, song and fold: F1, P, R, found, missed, invented by kind, a, b, flips, review curve |
| handoff (out) | `/home/user/gtv/notes/<S>/j-<arm>/notes.csv` with `source.json` | round 1's handoff form |
| frozen model (out, at the freeze) | `/home/user/notes/runs/round2/J/frozen/<arm>.joblib`, its SHA-256 in `frozen-rules-2.json` | fitted on all six songs; a and b chosen by LOSO over the six |

## How it is scored

- gtr-eval 0.12.1 `notes` (onset F1 x 100, 50 ms, 50 cents, one to one), whole songs, the six development songs, every
  arm's notes re-scored with the gtr-eval CLI at the end (the in-process matcher is for fitting and tables, as in
  round 1). Missed and invented beside every F1; invented split into the plan's kinds (re-strike or ghost of a ringing
  note, octave or twelfth of a sounding note, at a slap, other) plus timing pairs.
- Every number is nested LOSO as above. dev24 enters only as training rows in J3d.
- Compared with vote5+filters and fusion+filters on the same six songs (0.9165 and 0.9174 on the mean) and with the
  best primary lanes C and H produce.
- The held-out songs: the frozen J arm runs once, after `frozen-rules-2.json` is committed, as every other method.

## Expected gain, and why

- **J1 (round 1's evidence):** +0.000 to +0.001 on the six-song mean (pilot, thirteen arms). It stays as the control.
- **J2c, J2h:** the only route to a real gain, because they bring information the five tools' outputs lack: C's views
  rank the disputed notes at AUC 0.61 to 0.79 on its crops, H's fit separated right and wrong one-tool notes in round 1.
  If the J1 model's within-song advantage (+0.015) is partly evidence that does not depend on the song, a third of it
  carrying across would be +0.005. My estimate for J3: **+0.003 to +0.010** on the six-song mean, most on closer and
  standard (slaps) and the tuning song (re-strikes, timing), about zero on september and boats.
- **Candidates:** lower thresholds and C's views lift the ceiling (pilot: recall 0.958 to 0.963 with lo 0.05); a found
  note is worth only what J can tell from the extra invented ones, so expect a fraction of it.
- **95 on average is out of J's reach on these candidates:** the error table caps the vote's notes at 0.955 with
  perfect precision; 117 of the missed notes are tab-only key notes; 47 timing pairs are a key convention. The person
  checking 10 to 20 % of the notes (0.935 to 0.946 in the pilot) is the larger lever J provides.

## Compute

| step | cost (pilot, 2 cores) | when |
|---|---|---|
| candidates and features, six songs | 134 s (r1771) | once, again when C or H evidence lands |
| one model arm, nested LOSO, both decision modes | about 5 min (r1774: 2 min an arm free; r1775: 2.7 min an arm anchored) | 9 arms: about 45 min |
| information checks (within-song, AUCs) | seconds | per feature group |
| review curves and refit | 134 s (r1778) | per kept arm |
| dev24 features and arm | about 2 min | once |
| held-out songs, after the freeze | seconds per song (the tools' runs are shared with every lane) | once |

Total under 2 hours of one 2-core slot; disk under 200 MB. No new package; scikit-learn 1.9.1 and librosa 0.11.0 are
in `/home/user/notes/envs/riley`.

## Risks

- **Six songs.** The pilot's main finding: rules learned on five songs do not carry to the sixth. Nested LOSO keeps the
  scores honest, the anchored decision keeps the losses small (the worst anchored arm lost 0.0015 on the mean), and the
  gate stops an arm that only won on paper. The arm chosen among nine is still chosen on these six songs.
- **The keys teach conventions.** 117 tab-only key notes and 47 timing pairs: a model can learn the key's habits (a
  rolled chord timed as one) rather than the recording. Those are reported by kind, so a gain from them is visible.
- **New evidence may not be ready.** C and H write their evidence for J's candidate ids; if one is late, J runs J1, J2c
  or J2h with what exists, and the freeze waits for no one.
- **dev24 leakage.** Handled by dropping gaps-paper and Basic Pitch columns in J3d; still not fingerstyle, no slaps, no
  capo.
- **The held-out songs.** One steel song with slaps, one nylon, one other: if they are unlike all six, the learned flips
  may misfire. The anchored mode flips few notes (pilot: 29 to 46 over six songs), which limits the harm.
- **Leakage inside J.** No feature reads a key; labels exist only inside the fitter and the scorer; C's and H's columns
  are key-free by their designs. The checker re-derives the candidate table and one arm's features from scratch.

## What it gives the film

- **The candidate cloud:** a piano roll of every candidate of a 10 s window, each a dot coloured by how many tools have
  it (one to five) and sized by J's probability; the key's notes as outlines (development songs only). Then the vote's
  line at three tools, and J's decision.
- **The disputed band:** the same window, only the candidates with two to four tools, each with its evidence as small
  bars (tools, roll, attack harmonicity, C's views, H's fit) and its fate.
- **"Inside one song, the clues work":** three bars per song, the vote, J across songs, J within the song (0.917, 0.917,
  0.931 on the mean). The plainest picture of why six songs are not enough.
- **The error waterfall:** the vote's 684 edits split by kind, and how far 95 is from each kind.
- **The person's curve:** F1 against notes checked (0, 2, 5, 10, 20 %), the "options for the human" Aaron asked for.
- **Sounds:** an invented slap re-trigger beside a real re-pluck, and a doubtful spot played with each alternative.
  Only from recordings the film is allowed to use: round 1's film rules apply (`../film/FILM-SCRIPT.md`); Aaron's own
  recordings are never heard or shown.

## Build order

1. **J1 candidate table** for the six songs, with the lo 0.05 pool and stable `cand_id`s; hand the path to C and H the
   same hour (their evidence is keyed to it). Pilot code: `/home/user/notes/runs/round2/design-J/bin/jlib.py`, `cands.py`.
2. **J harness:** nested LOSO, both decision modes, the reproduction of vote5 (`J-vote`), the gtr-eval CLI re-score, the
   kinds table, the review curve (pilot: `loso.py`, `flip.py`, `active.py`).
3. **G0 to G3 and G6**, the information checks, arms J0, J1, J1r.
4. **G4 and G5** as C and H deliver; arms J2c, J2h, J3, J3-cands; the information check first for each.
5. **J3d** (dev24).
6. **Gate, doubt lists, O handoff:** the arm that passes (or none), its doubt lists and evidence to lane O, the review
   and coverage numbers.
7. **Freeze:** the fitted model, the code and a, b by SHA-256 into `frozen-rules-2.json`, before any held-out score.
8. **Film assets** from the development songs: the cloud, the disputed band, the three-bar chart, the waterfall, the
   person's curve.
