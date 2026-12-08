# NOTES round 2: the build plan

Written 2026-12-08 by the synthesis designer of the NOTES session, from `PLAN.md` and the four lane designs here
(`design-C.md`, `design-H.md`, `design-J.md`, `design-O.md`). Binding for every builder and checker of round 2. The lane
designs keep the detail (formulas, pilot numbers, literature); **where this file and a design disagree, this file wins**
(the list of changes is at the end). Nothing under `h2-*` was read for this plan, including lane K's records in
`../heldout/`.

## In short

- **One build, one clock.** About 10 hours of wall time from T0 (when the directing session launches the build,
  expected about 07:00 UTC 2026-12-08), on the 4-core box's two gtr-run slots, and about 22 to 25 % of the weekly
  Claude window. 13 build units, each one builder agent and one independent checker. Then the freeze, the held-out runs
  and lane R: about 3 more hours and about 4 %. The rest of the 40 % allowed is reserve.
- **One candidate table for every lane.** Lane J owns `cands/<S>/cands.csv` (one row per candidate note, stable
  `cand_id`). Lanes C and H add columns to it as their own files keyed by `cand_id`; lane O reads the join. Every note
  list is round 1's CSV.
- **The critical path:** shared base and candidates v1 (T+1:15) -> C's screen and H's evidence (T+3:00 to T+4:45) ->
  J's frozen arm with its probabilities, "J-for-O" (T+5:15) -> Opus runs (to T+9:00) -> the pick and the freeze draft
  (T+10:30). Nobody waits past a due time: a late input is replaced by what exists, and the record says so.
- **Seven pipelines compete** on the six development songs, every choice inside each made leave-one-song-out (nested):
  vote5+filters, fusion+filters, C's vote on cleaned inputs, C's fusion on view means, the haze v2 refiner, J's
  judge, J plus Opus. **The pick** is the highest six-song mean among those that beat fusion+filters by 0.005 and lose
  no song by more than 0.005 to both round-1 combinations; otherwise fusion+filters. It is named in
  `frozen-rules-2.json` before any held-out song is touched.
- **What to expect, said now so nobody overclaims:** critic: the lanes' estimates do not add up: P2 to P6 are
  alternatives (one is picked) and C's and H's evidence feeds J too. The only whole-song leave-one-song-out measurement
  of a new method so far is J's pilot, +0.0006 over the vote across thirteen arms; the other estimates come from crops,
  segments or arithmetic (the pipeline table names each source). Expect the pick's development gain to be 0 to +0.01
  over 0.917, and P1 to be the pick if nothing clears the gate. 95 on average is out of reach of any automatic pick
  from these candidates (J: even with no invented note at all the vote's notes cap the mean at 0.955). The person route
  is measured in every lane that has one: checking J's most doubtful 10 to 20 % of notes reached 0.935 to 0.946 in J's
  pilot (critic: the vote's own order did as well, 0.933 at 10 %; Opus's order is not measured yet).

## Clock, slots and budget

- **CPU:** two gtr-run slots of 2 cores (`/home/user/gtr/bin/gtr-run`). Lane names `notes2/S0`, `notes2/C`, `notes2/H`,
  `notes2/J`, `notes2/O`, `notes2/X`, `notes2/heldout`, `notes2/R`. Each lane runs its heavy jobs as **one chain at a
  time** (never two slots at once), so a short job of another lane always gets a slot within one job's length. Lane C's
  chain is the longest (about 5 slot-hours); the other lanes together need about 6. Lane K's
  workflow is on the same box. Keep 3 GB free on / (14 GB now).
- **Claude usage:** at about $32 per 1 % of the weekly window (round 1's measure, list prices), the plan is about
  $700-800 (22 to 25 %) for the development build (the units' table below, plus the directing session) and about $115
  (4 %) for the freeze, held-out runs and lane R. Opus attempts are about $115-135 of the first. Lane K's workflow
  draws on the same window. The directing session reads `python3 ~/agent-kit/skills/usage-limits/usage.py` at T0,
  T+2:00, T+5:15, T+8:00 and before the freeze. **Lines:** no new development unit starts past 84 %; no Opus batch
  starts past 85 %; the freeze, held-out runs and lane R may run to 88 %, the plan's stop. Between lines, cut from the
  list at the end.
- **Checkpoints** (the directing session updates `STATE.md` and commits records after `scan.sh` at each): T+2:00,
  T+3:45, T+5:15, T+8:00, the freeze.

## Shared layout and formats

```
/home/user/notes/runs/round2/
  shared/
    bin/        r2lib.py (CSV io, round 1's cluster and range rules, gtr-eval 0.12.1's matching, guard_slug),
                kinds.py, score.sh, table.py, loso.py, hits.py, confident.py, ring.py (added by C-B)
    songs.json  the six songs: slug, stereo and mono wav, steel or nylon, tuning, capo, length (from the song records:
                docs/guitar-tab-research/video/songs.json and notes/heldout/{closer,september,boats}.md in the blog
                repo; never from /home/user/gtv/truth/, never an h2-* file)
    facts/<S>.json   the above plus the cents offset estimated from the audio (librosa.estimate_tuning)
    hits/<S>.csv     time,strength,top10: percussive onsets, E6's v-03 recipe, the same for every lane; critic:
                     top10 = 1 for the song's top 10 % by strength (key-free). v-03 fires at nearly every pluck
                     (E6: 820 of 823 gaps-paper notes on capo), so anything meaning "a hit" (Opus's hits.csv,
                     H's h_perc_near) uses the top10 rows, as lane O's pilot P3 did
    confident/<S>.csv  onset,offset,pitch,support,conf,tier (tier conf5: all five tools, not a ghost suspect;
                       tier conf3: 3-of-5 with mean onset roll >= 0.5)
    ref/<S>/methods/*.csv  round 1's frozen methods reproduced from round 1's tool outputs
    scores.jsonl     one line per scored list (appended under flock by score.sh only)
  tools/<S>/<view>/<tool>/   notes.csv and <S>.npz (float16 rolls); V0 = links to round 1's outputs
  cands/<S>/       cands.csv, cands.json, C.csv/.json, H.csv/.json, J.csv/.json
  C/ H/ J/ O/      each lane's bin/, out/, logs/ as its design says (except what moved here)
  X/               pipelines.json, table.md, pick.json, frozen/ (copies of every frozen file), repro/
  film/<lane>/     assets.json and the kept files
  heldout/         created only after the freeze commit
  R/               bin/degrade.py, recipes.json, out/ (degraded audio deleted after its runs)
```

Opus attempt folders stay where lane O's design puts them (`/home/user/o2/`, guard files `/home/user/o2-guard/`).

**The candidate table** `cands/<S>/cands.csv`, owned by lane J, written by S0 (v1) and J-B (v2):

| column | meaning |
|---|---|
| `cand_id` | `<S>:<pitch>:<onset in ms rounded to 10>`, e.g. `capo:52:12340`; unique (same-pitch clusters are 50 ms apart). critic: onsets are medians, so two clusters can round alike; on a collision the later row takes the next free millisecond (`capo:52:12341`), and S0's checker counts collisions |
| `onset`, `offset` | seconds, 6 decimals: median of the five-tool members (else of all members) |
| `pitch` | MIDI |
| `n5` | how many of the five tools on the original audio have it (0-5) |
| `tools` | every member as `tool@view`, joined with a vertical bar (`fl@V0\|gaps-paper@V0\|lo05@V0\|gaps-paper@V2`) |

Rows sorted by onset, then pitch. Clusters by round 1's rule (same MIDI pitch, onsets within 50 ms of the first), then
the range rule. **v1** = the five tools plus the mean roll decoded at 0.05 (`lo05`). **v2** = v1 plus the notes of the
tools lane C ran on cleaned views. **Append-only:** v2 keeps every v1 row, id and onset; a new note joins an existing
cluster of its pitch within 50 ms, else starts a row. `cands.json`: version, pools, counts, recall per song (key side),
SHA-256 of `cands.csv`.

**Column files** `cands/<S>/<lane>.csv`: first column `cand_id`, then the lane's columns, prefixed `c_` (lane C), `h_`
(H), `j_` (J's own features), one row per row of `cands.csv`, same order, empty = missing. Sidecar `<lane>.json`:
`cands_version`, `cands_sha256`, each column's meaning, the script and its SHA-256, `key_free: true`.
`shared/bin/table.py <S>` joins them and **refuses a column file whose `cands_sha256` is not the current table's**. No
lane writes another lane's file. critic: `key_free` is not enough when a column depends on a setting chosen on keys
(H's lam, end threshold, gamma, beta): song S's columns are made with the setting S's own fold chose without S, the
sidecar adds `settings_chosen_on` (per song, the songs that chose its setting, or `fixed` for a setting declared before
any score), and `table.py` refuses a column file whose list for S contains S.

**Note lists**, always round 1's CSV: tool outputs `onset,offset,pitch,velocity,string,fret,conf`; every method output
`onset,offset,pitch,support,conf` (support = tools or lists that have it, conf = the method's probability or roll),
at `<lane>/out/<pipeline>/<S>/notes.csv` with a `source.json` in round 1's form (method, label, fit, params for this
song, songs fitted on, made_by, record, SHA-256, `cands_version`). The round-1 handoff copies
(`/home/user/gtv/notes/<S>/<method>/`) are written once, at the end of each lane.

**Shared rules for every unit:**
- **Score of record:** `shared/bin/score.sh <notes.csv> <S> <lane> <method> <fold>` calls gtr-eval 0.12.1 `notes` (onset
  F1 at 50 ms and 50 cents, one to one) with a ledger id and appends to `scores.jsonl`: F1, P, R, found, missed,
  invented, the kinds below, eval id. In-process matching is for fitting and tables only.
- **One error-kind classifier** (`kinds.py`, from C's `errs.py`): an invented note is timing (an unmatched key note of
  the same pitch within 150 ms), else slap (within 50 ms of a key tap), else ring (same pitch as a key note started
  more than 50 ms earlier and still sounding), else octave (12, 19 or 24 above, or 12 below, a sounding key note), else
  other; a missed note is timing, slap (80 ms), ring (a re-pluck of a sounding pitch), tab (key `conf` = tab), other.
  The overlap "at a slap and a ringing pitch" is reported as its own count. The checker of S0 reproduces C's baseline
  totals (invented 47 / 105 / 58 / 28 / 45, missed 47 / 115 / 20 / 73 / 146).
- **LOSO:** `loso.py` chooses, for song S, the option with the best mean F1 over the other five; ties within 0.0001 go
  to the earliest option in the declared order (the plainest first). Every pipeline is nested: its arm too is chosen
  without S. Each pipeline writes `loso.json` (per song: the choices and the songs they were made on) and can also run
  "fit on all six" (the frozen version for the held-out songs).
  - critic: **learned options.** For an option fitted on keys (a J arm, an O rule), "the other five songs' F1" must come
    from fits that never saw S: the inner out-of-fold scores (models fitted on four of the five), which J's harness
    already computes to choose a and b. The outer scores of the other five songs come from models trained with S and
    never choose for S. Options that fit nothing on keys (C's views, H's grid settings) may use the other five songs'
    own runs.
  - critic: **"kept if" gates are reports.** A keep or drop decision made on all six songs (H's arm table, C's "V5
    dropped if it does not beat V2", J's "a group that adds nothing within songs is dropped") also chooses for the
    scored song. Every option built stays in the nested choice; the gates are reported beside it.
  - critic: **no scaling across songs.** A scaler, imputer, percentile or normaliser is fitted within one song
    (key-free) or inside the fold's training songs, never over all six.
- **Key-free methods:** code that turns a song's audio into a list never opens `/home/user/gtv/truth/`. Keys are read
  only by `kinds.py`, `score.sh` and the label step of a fitter. Each checker runs one method job under `strace -f -e
  trace=openat` and shows no truth path.
- **h2 guard:** `r2lib.guard_slug(S)` refuses any slug starting `h2-` unless `frozen-rules-2.json` exists on
  `origin/main`. Every builder script calls it. No agent of round 2 lists, opens or runs anything of an `h2-` song
  before then.
- **Records:** builders write numbers-only records into the blog repo's
  `docs/guitar-tab-research/notes/round2/results/<lane>.md`, run
  `/home/user/notes/tools/scan.sh` on them, and never commit or push; the directing session commits. Never audio,
  video, keys of sold tabs, private hosts.

## The build units

Each unit: one builder agent, then one checker agent who did not build it and re-derives the numbers named. Times are
from T0. "Slot-min" = minutes of one 2-core slot. $ = builder + checker at list prices (estimate).

| unit | starts | due | the builder delivers | the checker re-derives | slot-min | $ |
|---|---|---|---|---|---|---|
| **S0** shared base | T0 | T+0:30 base files; T+1:15 the rest | `shared/` (layout above), `songs.json`, facts, hits, confident notes, `ref/` reproduction, `kinds.py`, `score.sh`, `loso.py`, `table.py`, guard; **cands v1** for six songs (J's pilot `cands.py` with the lo 0.05 pool, into the table format) | vote5+filters and fusion+filters per song by the CLI equal round 1 to 4 decimals (means 0.9165, 0.9174); round 1's `methods.py` SHA-256 equals `../frozen-rules.json`; C's kinds totals; cands v1 recall per song from its own clustering code (0.991 / 0.900 / 0.960 / 0.955 / 0.988 / 0.983); `cand_id` unique; `hits` identical on a rerun; the facts carry no key value; critic: the single tools too (gaps-paper 0.9536 / 0.8217 / 0.8955 / 0.8812 / 0.9626 / 0.9420, mean 0.9094), `cand_id` collisions counted, `top10` = the top 10 % by strength | 20 | 35 |
| **C-A** views and screen | T0 | views T+0:30; screen T+3:15; V5 T+4:00 | `C/bin/views.py`, `run_view.sh`; V1 psub-m2, V2 hpss-m1, V3 decaysub, V4 psub-m1-6db with the pilot's settings, recipes with SHA-256; tools into `tools/<S>/<view>/`, in this order: gaps-paper on V2, V1, V3, V4; gaps on the same; Basic Pitch on V1-V4; fl on V3, V4; then V5 (Demucs without drums) with gaps-paper and gaps. Views deleted after their tools run. critic: V5 with `--shifts 0` and a fixed thread count (demucs 4.1.0's default `--shifts 1` shifts the input by a random amount, so V5 would not remake bit for bit), the weights' SHA-256 in the recipe; before C-C starts, write each tool's option list = exactly the views run for it on all six songs (Transkun: V0 only unless run on views for all six) | one view per kind remade from its recipe, SHA-256 equal, critic: V5 included; one tool re-run on V0 of one song equals round 1 to 6 decimals; gaps-paper on V2 of standard re-run, notes identical; a whole-song view equals the pilot's crop away from the crop edges; the per-tool table (each tool alone on each view, six songs) re-scored by the CLI | 215 | 45 |
| **C-B** evidence and ring model | T+1:15 | orig columns and ring T+2:30; v2 columns T+4:30 | `C/bin/evidence.py`, `shared/bin/ring.py` (design C5, one ring model for C and H); `cands/<S>/C.csv`: `c_has_<t>@<v>`, `c_on_<t>@<v>`, `c_fr_<t>@<v>`, view means, `c_on_<t>@V1 - @V0`, `c_perc_share`, `c_ring_explained`, `c_attack_resid_db`, `c_ghost_of`; columns added as screen views land; `C/out/<S>/ringmodel.npz`. critic: C5's second pass takes the vote's notes as its confident set, never J's decisions (key-free, and due before J exists); C5's crop check of ringsub v2 as a model input (beta 1.0, keep 0.12 s, gaps-paper on the three pilot crops, minutes) is run and reported, because Aaron asked for ring removal as an input; it becomes a view V6 only if it loses no found note on the three crops and lane C's chain is ahead of time | at T+2:30, on v1: 50 random candidates a song recomputed by independent code (roll lookup within 50 ms), 20 ring rows refitted; strace: no truth path; at T+4:30 only the SHA of the code and 20 rows of v2 | 15 | 35 |
| **C-C** cleaned-input methods | T+3:15 | T+6:00 | design C2 (per-tool input chosen LOSO inside vote5+filters, tools in round 1's reliability order) = **P2**; C3 (fusion on per-checkpoint view means) = **P3**; fl and Transkun on a view only where C2 picks one from the screen; dev24 guard; `results/C-clean.md` with Aaron's question answered per tool. critic: V5 stays an option whatever its screen shows (the screen is a report); the record gives the gain of each tool's switch along C2's greedy path, so a gain from one tool is not credited to cleaning in general | the LOSO choices from `scores.jsonl` by own code, the same per song; P2 and P3 lists re-scored by the CLI; dev24 guard numbers; invented and missed by kind before and after | 85 | 35 |
| **H-A** haze v2, part 1 | T0 | H0 T+1:00; H1 T+1:45; H2 T+2:30; U3 v0 T+3:00 | `H/bin/` from round 1 and the pilot; H2.0 on six songs (facts from S0, no key at run time); H0 (round 1's haze rerun); H1 annealed schedule; H2 length per note and the ring-or-re-struck test (grid 2's gate is the baseline it must beat); `cands/<S>/H.csv` (U3 columns `h_standing`, `h_w_final`, `h_death_step`, `h_dkl_remove`, `h_dkl_add`, `h_explained_by_ringing`, `h_jump`, `h_end_s`, `h_tail_fit`, `h_perc_near`) on cands v1; the six 30 s segments with every step saved. critic: U3 for song S runs at the setting S's own fold chose without S (sidecar `settings_chosen_on`); `h_perc_near` uses the `top10` hits; the grid of record is lam x end threshold (6 points) at H1 and H2 only, theta post hoc on the weights | H0 within 0.005 of round 1's flat and refine on capo, tuning, standard; share decided per step (max, steps to 50 % and 90 %) from `steps.npz`; `h_dkl_remove` for 30 candidates by an independent remove-and-refit; strace: no truth path | 60 | 40 |
| **H-B** haze v2, part 2 | T+3:00 | `H.csv` on v2 T+4:00 and T+4:30; P4 T+7:30; results T+8:00 | `H.csv` on cands v2 with H2's model first (T+4:00, so J has a v2 file to fall back on); H3 pooled templates and decay (d_p from `ring.py`'s fitted decays; own fit only if `ring.py` is not checked by T+3:00, and the record says which); H4 rolls prior fitted on GuitarSet dev24 only; U3 v1 (`H.csv` on cands v2 from H4's model, T+4:30); H5 add step and residual onsets; U2 and U2r, arm chosen nested = **P4**; U1 alone (report); `results/H-haze2.md`. H1s, H3b, H3c, H6 only if ahead at T+6:00. critic: (1) from H3 on, every song is run at each distinct setting any fold chose at H2 (usually one or two), so fold S compares arms on the other songs' runs at S's own setting; gamma x beta 3 x 3 at H4, tau_add 3 values at H5; the builder counts runs x measured run time before launch and, if that passes the 120 slot-minutes by half, cuts H4 to its diagonal and says so. (2) H4's prior, like J3d, takes no gaps-paper or Basic Pitch input (dev24 may be in their training: `../results/dev-tools.md`): rolls of fl and gaps, votes of fl, gaps and Transkun. (3) The arm table's "kept if" column is a report; P4's nested choice is among every arm built. (4) U3 v1 per song at its fold's setting, as U3 v0 | a fast pass at T+4:30 to T+4:45: the evidence code's SHA-256 and 30 rows of U3 v1 recomputed as H-A's checker did; at T+8:00: the nested LOSO from the per-run scores by own code; P4's lists re-scored by the CLI; the prior's fit reads only dev24; adds right and wrong, and key notes found that no tool has, recounted | 120 | 50 |
| **J-A** judge harness | T0 | harness T+2:00; arms T+3:00 | `J/bin/` from the pilot: nested LOSO in both decision modes, J-vote (vote5 inside J), CLI re-score, kinds, review curve; G0-G3 and G6 into `cands/<S>/J.csv`; information checks; arms J0, J1, J1r. critic: every `HistGradientBoostingClassifier` gets `early_stopping=False` (scikit-learn turns it on by itself above 10,000 training rows, which v2 candidates or dev24 rows can cross) and `random_state=0`; the information checks are reports, no feature group is dropped on them | J-vote equals vote5 per song within 0.0004; the features of one arm rebuilt from scratch for one song; one outer fold refitted with its labels checked to exclude the scored song | 40 | 35 |
| **J-B** evidence arms and J-for-O | T+3:00 | cands v2 T+3:45; J-for-O T+5:15 | **cands v2** and `J.csv` on it; information checks for G4 (C) and G5 (H); arms J2c, J2h, J3 on the columns checked by T+4:45; **J-for-O** = the arm chosen by nested LOSO among J-vote, J0, J1, J1r, J2c, J2h, J3 = **P5**; its LOSO probabilities `J/out/J-for-O/<S>/prob.csv` and fit-on-six model `J/frozen/`. critic: J-for-O is chosen among the probabilistic arms J0, J1, J1r, J2c, J2h, J3 only (lane O's band needs probabilities; J-vote stays the reproduction check and a baseline); for song S the arm is chosen on the inner out-of-fold F1 of the five other songs (fits on four, never S), not on their outer scores | (fast, T+5:15 to T+5:45, while O's cost-check batch runs) one song's fold refitted, probabilities equal within 1e-9; the band 0.2-0.8 recounted; the arm choice re-derived | 40 | 35 |
| **J-C** judge results | T+5:15 | T+8:00 | J3d and J3-cands (reports, not eligible); the gate (+0.005 over vote5+filters, no song below by 0.005); doubt lists; review curves and coverage; ceilings; `results/J-judge.md`. critic: (1) **J-R**, the recall-first row Aaron's "no missing notes" asks for: J-for-O's probabilities, free threshold chosen LOSO as the highest on the grid whose mean recall over the other five songs is 0.95 or more (the lowest if none reaches it); frozen as a report row, not eligible for the pick. (2) Every review curve beside two baselines: the vote's order (two- and three-tool notes first) and a random order (seed 20261208) | doubt-list coverage and review curves recomputed for two songs; P5 re-scored by the CLI; the gate re-derived | 20 | 30 |
| **O-A** Opus harness | T0 | T+3:00 | design O's harness on J's pilot files: `brief_numbers.py`, `hits` from S0, `build_o.py` (audit hook, strace), helpers with synthetic tests, `score_o.py`, `run_o.sh`, `loso_o.py`, the `TASK.md` template (the twelve-item checklist) frozen by SHA-256; two dry runs with fake answers. critic: the template holds no number derived from a key; every such number (item 3's "55 of 101 on one song", round 1's verdict counts in items 1, 3, 6 and 8) is filled from `brief/<S>.json`, i.e. from the other five songs and round 1's attempts on them; the staged `hits.csv` holds the `top10` rows only | **O-K, round 1's checker** (T+3:00 to T+4:30): strace rebuild into scratch byte-identical; leak scan; changing S's key leaves `brief/<S>.json` byte-identical; helpers' synthetic tests; the `notes-blind` definition and agents JSON SHA-256 (`813c4014...`, `1aa44500...`); the run command against round 1's `run_attempt.sh`; dry-run numbers (all-judge = J's F1, all-right = the band ceiling); critic: every digit in the template accounted for (a physical rule or a brief field); the copied audit and strace check flag other attempts under `/home/user/o2/` and `/home/user/o2-guard/` as round 1's flagged `/home/user/e3/` | 20 | 60 |
| **O-B** Opus runs | T+5:15 (needs O-K passed and J-for-O) | T+9:00 | batches rebuilt from J-for-O; boats first as the cost and time check; then M repeat 1, A0, M repeat 2, M repeat 3, A2 (critic: the cut list drops A2 before M repeat 3, so it runs last; P6 needs only M, and A2, a report, may finish after O-C has made P6; about 86 batches at 5-12 minutes, three at a time, is 2.4 to 5.7 hours against this unit's 3:45); three sessions at a time, four if the boats batch took under 12 minutes and $3. `--max-budget-usd 6` per batch only if the directing session agrees (a run flag, not the definition) | checked in O-C | 30 | 15 + Opus 115-135 |
| **O-C** Opus results | T+8:30 | T+9:45 | `loso_o.py`: the override rule LOSO = **P6** (J-for-O plus M, majority of three); band accuracy against J (paired), repeat spread, A0 and A2 against M, options coverage, review curves; `results/O-opus.md`. critic: (1) the override rule is chosen on the majority-of-three decisions (keep threshold on the mean p of the three), the object P6 scores and freezes, not on the mean of the repeats' scores. (2) "The checklist helps" is written only if A0's band accuracy is below every M repeat by more than M's range, with the paired test on the same candidates; otherwise "not shown" (one A0 run; round 1's two runs of one arm differed by 0.041). (3) Coverage reported apart for spots of one candidate (keep and drop cover everything by construction) and the rest. (4) Review curves beside the vote's order and a random order. (5) The record says that S's labels reach the other songs' J models and so their bands and M runs (second-order; the held-out songs are the clean test) | every attempt's audit clean and strace 0 hits; every final list re-scored by the CLI; the override rule re-derived; coverage counted by hand on two batches | 5 | 30 |
| **X** the pick and the freeze draft | T+8:45 | T+10:15 | `X/pipelines.json` (P0-P6: commands, files, fitted settings), `X/table.md` (per song, nested LOSO, P, R, kinds), `X/pick.json` (the rule below applied, the eligible set, the pick, the rule's own LOSO number), the draft `frozen-rules-2.json`, `X/frozen/run_heldout.sh`. critic: `X/table.md` also has the five single tools (+filters), the union of the five tools' recall, the candidate table's ceiling F1 and J-R; for each pipeline the songs on which it beats P1 (of six) and a paired block bootstrap interval (10 s blocks, 2,000 draws, seed 20261208) for it minus P1 and minus P0; `bootstrap.py` is frozen with the rest and run the same way on the held-out songs | the pick re-derived from `scores.jsonl` by own code; every SHA-256 in the draft; the frozen pick run twice from `X/frozen/` on boats in scratch, byte-identical, and equal to its fit-on-six output made at the freeze (Opus parts: the harness files' SHA only) | 15 | 30 |

Totals: about 690 slot-minutes (two slots give 1,200 in 10 hours); about $610 for the units with Opus, $700-800 with
the directing session. The design agents cost $6-11 each for 20-40 minutes; a builder of 2-4 hours is estimated at
$20-50.

## Run order and what each lane needs from the others

| from T0 | slot chain of lane C | the other slot | agents at work | hand-offs |
|---|---|---|---|---|
| 0:00-1:15 | views V1-V4; gaps-paper on V2, V1 | S0 (hits, cands v1 decode); H0 | S0, C-A, H-A, J-A, O-A | 0:30 S0 base files; 1:15 cands v1 and the shared lib |
| 1:15-3:15 | the rest of the screen | H1, H2; J-A arms; C-B features | + S0-K, C-B | 2:30 `C.csv` on v1 and `ring.py`; 3:00 `H.csv` on v1; 3:00 O harness to O-K |
| 3:15-5:15 | V5; C-C's fl and Transkun on views | J-B arms; H3, H4; C-B on v2 | + C-C, H-B, J-B, O-K, checkers | 3:45 cands v2; 4:00 `H.csv` on v2 (H2's model); 4:30 `C.csv` and `H.csv` (U3 v1) on v2, checked by 4:45; 5:15 J-for-O |
| 5:15-8:00 | C-C dev24 guard; then H-B's U2 grid | O rebuild (20 min); H5; J-C | O-B (Opus), C-C, H-B, J-C | 6:00 P2, P3; 7:30 P4; 8:00 J results |
| 8:00-10:30 | free | free | O-B, O-C, X, checkers | 9:00 O runs end; 9:45 P6; 10:15 the pick; 10:30 X-K |

| lane | needs | from | by |
|---|---|---|---|
| C-B | cands v1, shared lib, hits, confident notes | S0 | T+1:15 |
| C-B | screen tool outputs | C-A | as they land, all by T+3:15 |
| H-A | facts, hits, confident notes | S0 | T+0:30 |
| H-A | cands v1 | S0 | T+1:15 (U3 v0 at T+3:00) |
| H-B | `ring.py` checked | C-B | T+3:00, else its own decay fit |
| H-B | cands v2 | J-B | T+3:45 |
| J-B | `C.csv`, `H.csv` on v2, checked | C-B, H-B | T+4:45, else the latest checked file on v2 (H: H2's model, T+4:00) |
| J-B | screen notes for the v2 pools | C-A | T+3:30, else the views done by then |
| O-A | J's pilot files (`design-J/out/`) | exists | now |
| O-B | J-for-O probabilities and band; O-K passed | J-B, O-K | T+5:15; if J-for-O is not ready by T+5:30, O runs on J1 (J-A's arm) and P6 says so |
| X | every pipeline's nested lists and `loso.json` | C-C, H-B, J-B, O-C | T+9:45 |

**Late rule:** a consumer never waits past the "by" time; it uses the latest checked input and its record names the
version. A failed check sends the unit back to its builder and every consumer of that output re-runs once it passes.

## The pick for the held-out songs

**The pipelines** (each a complete recipe from the recording to a note list, scored nested LOSO on the six songs):

| id | pipeline | owner | round 1 or expected (six-song mean) | critic: where the estimate comes from |
|---|---|---|---|---|
| P0 | vote5+filters, code unchanged | S0 | 0.9165 | measured |
| P1 | fusion+filters, code unchanged | S0 | 0.9174 | measured |
| P2 | vote5+filters with each tool's input (view or view mean) chosen LOSO | C-C | +0.004 to +0.010 over P0 | three 60 s crops chosen where slaps are dense, no filters, only gaps-paper switched, the view list chosen on the same crops: optimistic |
| P3 | fusion+filters on per-checkpoint view means | C-C | not estimated (C's design: a row that competes with P2) | none |
| P4 | haze v2 refiner, U2 or U2r chosen nested | H-B | +0.000 to +0.010 | round 1's oracle threshold (+0.004) and three 30 s segments, the gate tried after seeing their errors |
| P5 | J-for-O: J's arm chosen nested, anchored on vote5 | J-B | +0.003 to +0.010 with C and H evidence | a guess; J's pilot measured +0.0006 with round 1's evidence |
| P6 | P5 with Opus's decisions in the band, override rule chosen LOSO, majority of three repeats | O-C | +0.000 to +0.008 over P5 | a guess; it needs Opus right on more than 64 % of band notes, where round 1's comparable edits were right on 32 % |

No other combination is added: each extra pipeline is one more chance to win on six songs by luck.

**The rule** (fixed now, applied by X once all lists are in, before any held-out song is touched):
1. A pipeline is **eligible** if its six-song mean beats P1 (fusion+filters) by 0.005 or more, and on no song is it
   lower than both P0 and P1 by more than 0.005 (P1 itself is 0.018 under P0 on capo and P0 is 0.021 under P1 on
   tuning; the floor is "not worse than both round-1 combinations"). A pipeline that adds a stage to another (P6 on
   P5) must also pass its own lane's gate over its base (lane O: +0.005, larger than the range of the three repeats,
   no song below by 0.005).
2. **The pick** is the eligible pipeline with the highest six-song mean. Two within 0.002 of each other: the one with
   fewer stages (no Opus before Opus; fewer lanes before more).
3. **If none is eligible, the pick is P1, fusion+filters:** it has the higher six-song mean of the two round-1
   combinations (0.9174 against 0.9165), it was the better one on round 1's held-out songs, and it needs three tools,
   not five.
4. X also reports **the rule's own LOSO number**: for each song, the rule applied to the other five songs' numbers and
   the chosen pipeline's score on that song. It is the honest development estimate of the whole selection; the
   winner's own six-song mean is optimistic. (critic: for P5 and P6 it is still a little optimistic, since the other
   songs' numbers come from J models trained with the song; say so beside it.)
5. critic: **the fallback is named with the pick.** If a stage of the pick cannot run on a held-out song (Opus limits
   or a crash), the frozen fallback is P5 for P6 and P1 for anything else, written in `frozen-rules-2.json` now, and
   the post says which ran.

**Frozen versions:** every pipeline is refitted on all six songs (thresholds, view choices, model, a and b, the
override rule, each chosen by LOSO over the six as its design says) and its files copied to `X/frozen/`.
`frozen-rules-2.json` lists, by SHA-256: round 1's five tool commands (unchanged), the view recipes, every method's
code, fitted settings and model files, the O harness (definition, template, helpers, builder), the pick and the rule
text, the held-out procedure and lane R's recipes. critic: also the Demucs weights, lane O's held-out brief JSON
(built from the six development songs) and the letters' seed for each held-out song, the run command with any flag
added since round 1, J-R's threshold and `bootstrap.py`. The directing session commits it (after X-K and `scan.sh`) before
the first run on any held-out song.

**Run once on each new held-out song** (all lists made first, then each scored once; nothing re-run after a score is
seen):
- the five tools on the original audio (round 1's commands) and on the views the frozen methods need;
- **the pick**, named in advance;
- P0 to P6 (P6 = M three times, each repeat scored, and the majority of three);
- round 1's other frozen rows: fl, gaps, gaps-paper, Transkun, Basic Pitch (each +filters), vote3+filters,
  gate+filters;
- reports, not candidates for anything: H's U1 (the haze alone), J1 (round 1's evidence only), critic: J-R (the
  recall-first row);
- critic: the paired block bootstrap intervals for the pick minus P1 and minus P0, per song and on the mean;
- ORACLE rows (the key stands in for a person or a perfect choice, labelled so): the candidates' recall and ceiling
  F1; J's doubt-list and Opus's options review curves (F1 after checking 2, 5, 10, 20 % of notes) and coverage.

## After the freeze

| step | who | time | cost |
|---|---|---|---|
| freeze commit | directing session | T+10:30 to T+11:00 | |
| held-out runs: tools, views, P0-P5 and the rows above | HO runner (+ checker re-scoring every list by the CLI) | about 1 hour, both slots | $35 |
| P6 on held-out: M three repeats, about 9 batches each | O runner, under round 1's harness | about 1.5 hours, three at a time | $35 Opus + $15 |
| scoring once, `results/heldout.md` | HO runner | 15 minutes | |
| lane R | R builder + checker, in parallel with P6 | about 2 hours | $30 |

Lane K's keys must be audited before scoring; the runs on audio do not need them.

## Lane R: worse recordings

After the freeze, the frozen pipelines run on degraded copies of each new held-out song, reported as the drop in score.
The recipes are written now, frozen in `frozen-rules-2.json` with `R/bin/degrade.py`, and not tuned on any result.

- **How a copy is made:** `R/bin/degrade.py <song stereo wav> <recipe> <out wav>`, from `R/recipes.json`. Every random
  part uses `numpy.random.default_rng(20261208 + recipe number)`; ffmpeg 6.1.1 (libmp3lame) with `-fflags +bitexact
  -flags:a +bitexact`; scipy filters zero-phase (`sosfiltfilt`); resampling with `resample_poly`. The mono file is the
  mean of the degraded channels, as round 1. A recipe JSON per copy holds the parameters and the SHA-256 of input and
  output; running it twice gives the same SHA-256 (the checker does).
- **No time shift:** each copy is cross-correlated with the original over its first 30 s; the lag must be 0 samples
  (MP3 decoding adds encoder delay if the LAME header is not honoured: the measured lag is trimmed and recorded). The
  keys stay valid only because of this.

| id | recipe | core |
|---|---|---|
| R0 | the original through the same read and write path (must reproduce the held-out lists exactly) | yes |
| R1 | MP3, LAME CBR 64 kbps joint stereo, 44.1 kHz, decoded back | yes |
| R2 | MP3, mono, 22,050 Hz, CBR 32 kbps | |
| R3 | phone, wideband: 16 kHz, band 100-7,000 Hz (4th-order Butterworth), back to 44.1 kHz | |
| R4 | phone, narrowband: 8 kHz, band 300-3,400 Hz, G.711 mu-law 8-bit, back to 44.1 kHz | yes |
| R5 | small room: synthetic impulse response, RT60 0.4 s, direct-to-reverberant +3 dB | yes |
| R6 | large room: RT60 1.0 s, direct-to-reverberant -3 dB | |
| R7 | pink noise at 20 dB SNR (RMS over the song, independent per channel) | yes |
| R8 | pink noise at 10 dB SNR | |
| R9 | phone video: R5, then R7, then R1 | yes |

The impulse response: 1 at sample 0 (the direct sound, so no onset moves), then seeded Gaussian noise from 5 ms with
an exp(-6.91 t / RT60) envelope and a one-pole low-pass at 8 kHz, scaled to the direct-to-reverberant ratio, a
different seed per channel; the output is cut to the original's length and scaled to its peak.

- **What runs:** P0, P1, the pick and its parts without Opus (lane C's views are made from the degraded audio by the
  same frozen recipes). Opus is not run on R (cost); if the pick is P6, R reports P5 and says so. Core recipes first
  (5 copies x 3 songs), the other four if time allows.
- **Reported:** per recipe and method, the six-number row (F1, drop from R0, P, R, missed and invented by kind), the
  mean over the three songs, and which kind of error grows.
- **Compute:** about 3.5 slot-seconds per second of audio a copy (the five tools plus views): about 35 slot-minutes a
  recipe for three songs of about 200 s; the core set about 3 slot-hours, 1.5 hours of wall time.
- **For the film only:** the same recipes on one 10 s window of capo or standard (not scored), so a viewer hears each
  degradation on a recording the film may play.

## What the film needs from each lane

Each lane writes `film/<lane>/assets.json` (id, what, song, window, files, made_by, how it may be shown under round 1's
film rules: drawn and played, played only, or counts only) and keeps the files there. Rules: notes of capo, standard
and tuning may be drawn and played (round 1's film segments); closer, september and boats by counts only for their
keys unless the film session decides otherwise from the records (Closer's tab is sold); nothing of a new held-out song
before its records are checked; never Aaron's own recordings, AO-078, tab pages, private links.

| lane | pictures (keep the data, not renders) | sounds (keep the WAV clips) |
|---|---|---|
| C | the three-strip spectrogram (recording, taken away, left) for slap removal and ring removal, a few seconds of capo or standard; one bar's piano roll on the recording and on a cleaned view (the hidden bass note under a slap appears, a shaken-string ghost with it), then the vote keeping the first and dropping the second; gaps-paper helped and fl hurt by the same cleaning; invented by kind before and after | the percussive part alone (the slaps as a drum track), the cleaned guitar, the ring-removed residual, an A/B of one slap bar. Views are deleted after their runs, so keep 10 s clips of the film windows |
| H | `steps.npz` of the six 30 s segments, every step (the wall of candidates thinning, each bar's opacity its weight, its length its fitted end); the "share decided per step" strip, round 1's one bar of 96 % against v2's low ridge; one damped note on standard ringing at twice the recording, then with its fitted end; a note removed and a note added with the residual lighting up | per step: the model's sound (inverted CQT with the recording's phase) and the unexplained residual; the kept notes by FluidSynth at their fitted lengths |
| J | the candidate cloud of a 10 s window (dots coloured by tool count, sized by probability; key outlines on dev songs that may be drawn); the disputed band with each note's evidence bars; three bars per song: vote, J across songs, J within the song (0.917 / 0.917 / 0.931 in the pilot); the error waterfall (684 edits by kind; 0.929, 0.938, 0.955 as each kind is fixed); the person's curve | an invented slap re-trigger beside a real re-pluck; a doubtful spot played with each alternative |
| O | the checklist as cards with round 1's verdict counts; one spot's two-panel picture with Opus's reason and its options; the song overview with the band spots lit and the batches walking through it; tick rows of the three repeats agreeing and differing; review curves, Opus's order against J's; a few `LEARNED.md` lines | a spot's second of audio, then the final list with and without the note (FluidSynth) |
| X, held-out, R | the pipelines' development table; the moment of the freeze (commit and time); the held-out table; R's drop chart | R's recipes on one capo or standard window |

## How the post reports results (AO-112, `draft: true` until Aaron says publish)

- **The headline** is the pick's mean on the three new held-out songs, "out of 100" with one decimal, said as "picked in
  advance" with the `frozen-rules-2.json` commit, beside round 1's two combinations run on the same songs and the
  target: plainly whether it reached 95, and if not, how far.
- **One table of every frozen method on the held-out songs** (per song and mean, recall, missed and invented by kind);
  **one table of the development numbers** marked "six development songs, leave one song out", with the rule's own LOSO
  number. A development number is never quoted as a held-out one.
- critic: **how sure:** the pick minus P1 and minus P0 with their bootstrap intervals; with three held-out songs a
  difference under about 0.01 is called within the noise unless its interval says otherwise. The development numbers
  are said to include design choices made on those songs (the view list, the candidate pool, the band, the haze's
  gate, the checklist's wording).
- critic: **who played them:** each held-out song with "player also in the development set: yes or no" (the
  development songs are Gareth Evans's steel, Evan Handyside's and Pete Lumb's nylon); a new player's song is named as
  the strictest test, and its number is given on its own beside the mean.
- **Aaron's questions, one answer each with its number:** does cleaning the audio help (per tool, and inside the vote);
  does the haze work with decisions spread out and a length per note (share decided per step, alone and as a refiner);
  does Opus do better with the pitfalls told (M against A0, and A2: does it add beyond the judge; the spread of three
  repeats); can we get to 95 (the ceilings: candidates, tab-only key notes, timing conventions).
- **The person:** review curves from J's doubt list and Opus's options on the held-out songs (the key standing in for
  the person, labelled as such), and how often the right note is among the options shown. critic: beside the vote's
  order and a random order; coverage given for spots of several candidates apart from one-candidate spots, where keep
  and drop cover the answer by construction.
- critic: **"No missing notes":** J-R's recall and precision beside the pick's, so Aaron sees what finding nearly every
  note costs in wrong ones.
- **Worse recordings:** lane R's drop table.
- **What it cost:** `costs-2.md` here, measured as round 1's `costs.md`. Every number names its source record; held-out
  keys of sold tabs appear as counts only.

## Cuts, in order, if time or usage runs short

| # | cut | saves |
|---|---|---|
| 0 | **Already cut:** C's HPSS sweep (the pilot's settings are fixed; the sweep's 60 slot-minutes sat on the path to J's evidence and C's own rule keeps the pilot's settings within 0.003) | wall |
| 1 | O's A1 (no pictures) | usage |
| 2 | H's extra arms H1s, H3b, H3c | wall |
| 3 | H6 (strings, hand, string-aware ends) and its LOOP arm | wall |
| 4 | C's V5 (Demucs) | wall |
| 5 | J3d and J3-cands (reports) | wall |
| 6 | cands v2: J stays on v1; C's views enter only as columns | wall |
| 7 | fl and Transkun on views (C2 chooses among the views run) | wall |
| 8 | H's U1 grid (U1 reported from the chosen arm only) | wall |
| 9 | C's dev24 guard reduced to gaps-paper | wall |
| 10 | lane R's non-core recipes, then R to R1, R4, R9 | wall |
| 11 | O's A2 (A0 stays longer: it answers Aaron's question directly) | usage |
| 12 | O's M repeat 3 (two repeats; the spread from two) | usage |
| 13 | O's A0 | usage |
| 14 | O's M to one repeat (then P6 cannot pass its gate and its options are reported as the person's helper only) | usage |

Never cut: a checker of anything that enters `frozen-rules-2.json`; the freeze before any held-out run; P0 and P1 on
the held-out songs; H1 and H2 (Aaron's two points, and cheap).

## Changes from the lane designs

1. Tools on cleaned views live in `tools/<S>/<view>/<tool>/`, shared, not in `C/out/`.
2. C's HPSS sweep is cut (above).
3. One error-kind classifier for all lanes: C's order (timing, slap, ring, octave, other).
4. C's and H's per-candidate evidence are the column files `cands/<S>/C.csv` and `H.csv` keyed by J's `cand_id`; the
   `/home/user/gtv/notes/<S>/` copies are written only at the end.
5. cands v2 = v1 + the tools on C's views. H's adds are not J's candidates this round; they compete through P4, and
   the key notes they find that no tool has are reported there.
6. J's eligible pipeline is fixed at T+5:15 (J-for-O = P5); J arms built later are reports. Lane O's base is that arm.
7. One ring model: `shared/bin/ring.py` (built by C-B); H3 takes its per-pitch decay from it.
8. The pick's gate is against fusion+filters (the fallback), with the per-song floor above.
9. H1s, H3b, H3c, H6 and C's C+ arm (U2 on cleaned audio) run only if ahead of time; O's A1 only if the budget allows.
10. Percussive hits, facts and confident notes are made once in `shared/` for every lane.
11. critic: the design critic's changes, each marked "critic:" above, with the reasons in `CRITIC.md` here (which also
    lists the open questions for the directing session). Among them, C5's ringsub v2 crop check, dropped here without a
    line in this list, is restored as a report.

## The lead's decisions on the critic's open items (2026-12-08 07:05 UTC)

Binding, like the rest of this file. Numbers refer to `CRITIC.md`.

1. **D3, yes.** C-A adds a cleaning-free control view **V0s** (the original delayed by half a hop, 256 samples, onsets
   shifted back by the same amount) for gaps-paper and gaps on all six songs, run right after V1 and before V3. It is an
   option in C2 like any view, and `results/C-clean.md` reports every view's gain beside V0s's, so "cleaning helps" is
   claimed only where a view beats V0s.
2. **B2, yes.** Lane O's override grid is lo in {0.2, 0.3, 0.4}, hi in {0.6, 0.7, 0.8}, keep threshold 0.5, plus
   "never": 10 options, in that order ("never" first as the plainest).
3. **F5, yes.** J-for-O's band is capped at 978 notes over the six songs (1.3 x 752): if it holds more, lo and hi move
   inward by 0.05 together until it fits. Key-free, declared now.
4. **E1, conditional.** Arm A3 (M without `LEARNED.md` carry-over, core band, one pass) runs only after A2, only if the
   weekly window reads under 75 % at that moment, and it is the first thing cut.
5. **F4, yes.** Every Opus batch runs with `--max-budget-usd 6`, the one difference from round 1's run command,
   recorded in `frozen-rules-2.json` and checked by O-K.
6. **A7, yes.** The directing session has a lane K agent (not an experiment agent) check each new recording's source
   against the GAPS, GuitarSet and Leduc lists before the freeze; the result goes into `../heldout/`.
7. **A9, accepted.** The second-order nesting in P6 and in the rule's own LOSO number stays; `results/O-opus.md` and
   `X/table.md` say so in one line each. The held-out songs are the clean test.
8. **A6:** C's dev24 guard gates on fl, gaps and vote5 only; gaps-paper's and Basic Pitch's dev24 numbers are recorded
   beside it and do not gate.
9. **B1, yes.** Eligibility (rule 1 of the pick) also needs the pipeline to beat P1 on at least four of the six songs.
10. **F1, yes.** If the boats batch took under 12 minutes and $3, lane O runs four sessions at a time from then on.

**The lead's changes of 2026-12-08 12:20 UTC (window 77 % at 12:04, about 6 % an hour).** (a) Lane O's Opus
batches have priority over every other unit: the directing session does not write `opus-85`; Opus batches stop only
at `all-88`. `dev-84` is written as before. (b) Arm A3 is cut (decision 4; marker `a3-cut`). (c) X (the pick and the
freeze draft), the freeze, the held-out runs and lane R move to after the weekly reset (2026-12-09 11:00 UTC); the
freeze is still committed before any `h2-*` run. (d) Lane O's audit: `audit_o.py` v2 (marker `o-audit-fix`): an
ellipsis is text, a dot-run or inner `..` that climbs out of the folder is a violation; v3 (12:44) adds one exact
exemption: a Read of the attempt's own saved tool output (the CLI's tool-results file of its own session); every
batch is audited by the latest version and re-audited under it.

**Aaron's word of 2026-12-08 about 15:50 UTC: "you can keep going till 98% of the usage limit".** So the round goes on
past 88 %: X with lane R's recipes, the freeze, the held-out runs and P6 on the held-out songs, in that order. The
STOP file is removed; the directing session writes `all-96` at 96 % (no new job, arm, view or batch; running ones
finish and record), leaving room under 98 % for work in flight. Lane R's runs and the post and film come after the
reset if the window does not allow them.

**The stop file.** The directing session reads the weekly window at each checkpoint. When a line is crossed it writes
`/home/user/notes/runs/round2/STOP` with the line's name (`dev-84`, `opus-85`, `all-88`). Every unit checks the file
before starting a new job, arm, view or Opus batch: `dev-84` stops new development jobs that are not already running
(finish and record what exists), `opus-85` stops new Opus batches, `all-88` stops everything new. A unit that stops
says so in its report and its record.

## Briefing a builder

Every brief names: this file and its unit's row, `PLAN.md`, the lane design, the inputs with their due times and the
late rule, the outputs and formats above, the gtr-run lane, the h2 guard, the key-free rule, its due time and its
budget (stop and report if it will pass either by half), no commits, and the report: paths, run ids with core counts,
numbers of record with eval ids, deviations from this plan and why. Every checker brief names what to re-derive (the
table above), that it must use its own code where the table says so, and that it reports pass or fail per item with
the numbers.
