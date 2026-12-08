# NOTES round 2, lane J: judge every note (part 1, unit J-A: the harness and the first arms)

Unit J-A of `../BUILD.md`, built 2026-12-08 07:00-07:55 UTC by the J-A builder. Lane design: `../design-J.md`.
Six development songs: capo, tuning, standard, closer, september, boats. No `h2-*` file was listed, opened or run;
every script calls `r2lib.guard_slug`. No STOP file was present at any job start. Parts 2 and 3 (J-B, J-C) follow
below this part.

## Inputs

- Candidate table **cands v1** from S0 (`cands/<S>/cands.csv`, marker `s0-all` 07:19:05, passed by its checker:
  `s0-all.checked`): 7,335 rows; recall 0.9914 / 0.8997 / 0.9602 / 0.9547 / 0.9880 / 0.9828 (mean 0.9628); ceiling F1
  (keep exactly the matched candidates) 0.9957 / 0.9472 / 0.9797 / 0.9768 / 0.9940 / 0.9913 (mean 0.9808).
  SHA-256 (first 12): capo 9a54af4744f8, tuning 1284cadd1a1c, standard d23cde50303b, closer 7f37823a02f9, september
  d178aff44ff4, boats 3a8f375bde48.
- Round 1's five tool outputs and the three guitar models' rolls on the original audio (`r2lib.R1`), the mono WAVs.
- References of record: S0's `ref` scores (vote5+filters e3715 e3733 e3751 e3769 e3787 e3805; fusion+filters e3701
  e3721 e3739 e3757 e3775 e3793).

## Runs (gtr-run lane notes2/J)

| run | what | cores | wall s |
|---|---|---|---|
| r1793 | `feats.py` test on boats (a stand-in table made by lane J's own code; deleted, not of record) | 2 | 10.1 |
| r1804 | `feats.py`: `cands/<S>/J.csv` on cands v1, six songs | 2 | 117.6 |
| r1813 | `arms.py` test of J1 (scratch; same numbers as r1829, deleted) | 2 | 213.2 |
| r1821 | `infocheck.py`: information checks, v1 | 2 | 72.0 |
| r1829 | `arms.py`: J-vote, J0, J1, J1r, nested LOSO, both modes | 2 | 419.6 |
| r1836 | `arms.py`: controls J1-lr, J1-hgbm (reports) | 2 | 280.4 |
| r1841 | `rescore.py`: 66 lists through `shared/bin/score.sh` (gtr-eval CLI + kinds) | nolock | 189.6 |
| r1844 | self-check: `feats.py` on boats under `strace -f -e trace=openat` into scratch | 2 | 10.9 |

Slot time: 18.7 slot-minutes of 40. The self-check: 0 of 4,114 opened paths under `/home/user/gtv/truth/`; the
rebuilt `J.csv` is byte-identical to the delivered one.

## What was built

`/home/user/notes/runs/round2/J/bin/`:
- `jlib.py`: tool notes, rolls, the lo05 decode, members of each table row rebuilt by round 1's cluster rule (all
  7,335 rows matched a cluster exactly, same pitch, onset and tool set), features. Key-free.
- `feats.py`: `cands/<S>/J.csv` (cand_id + 153 `j_` columns, same rows and order as `cands.csv`) and `J.json`
  (cands_version v1, cands_sha256, groups, each column's meaning, script SHA-256, `key_free: true`,
  `settings_chosen_on`: fixed for every song).
- `jh.py`: the harness (load through `shared/bin/table.py`, the label step, decisions, models, nested LOSO, review).
- `arms.py`, `infocheck.py`, `rescore.py`.

Feature groups (design-J J2): **G0** tools, 32 columns (presence, onset offset, length, velocity per tool, the riley
models' own values, n5, lo05's value, max member conf, pitch and range); **G1** rolls, 18 (onset, frame before and
after, offset before, for fl, gaps, gaps-paper and their mean; two within-song percentiles); **G2** context, 44
(roll and strong candidates at -1, +1, +-7, +-12, +19, +24 semitones, ringing, same-pitch neighbours, chord size,
fretboard, and two strings-rule columns); **G3** audio, 28 (partial rises, level, flux, percussive share, the
pilot's attack features, within-song percentiles, the onset spread of the five tools); **G6** song-relative, 31
(every G1 and G3 raw value as a robust z against the song's own five-tool candidates in the same register, MIDI
< 52, 52-63, >= 64).

Arms: **J0** = G0 (32); **J1** = the pilot's `small` set plus its six attack features (53: G0-G3); **J1r** = J1 plus
the G6 version of J1's 14 roll and audio values (67). Controls (reports, not for J-for-O): **J1-lr** (J1's columns,
logistic regression C 0.3) and **J1-hgbm** (J1's columns, trees monotone in n5, the onset roll and the attack
harmonicity, falling in the level before).

## The harness

- **Model** `hgbs`: scikit-learn 1.9.1 `HistGradientBoostingClassifier`, learning rate 0.05, 120 rounds, depth 3, 60
  rows a leaf, L2 3.0, `random_state=0`, `early_stopping=False` (every tree model of lane J, the information check's
  too). Rows weighted so each training song counts the same.
- **Decisions**, each followed by the 60 ms rule (one kept candidate per pitch within 60 ms, the most probable) and
  round 1's range and strings filters (`filters.py`, gap 0.06, strength = p, then n5):
  - anchored (main, pipeline `<arm>`): keep a vote candidate (n5 >= 3) when p >= a, add another when p >= b;
    a in 0, 0.05 ... 0.40, b in never, 0.95 ... 0.60 (81 options, (0, never) first). In the 60 ms rule a vote
    candidate beats a non-vote one and two vote candidates are both kept, so (0, never) is the vote;
  - free (control, pipeline `<arm>-free`): keep when p >= t, t in 0.20 ... 0.80 by 0.025, 0.5 first, then outward.
- **Nested LOSO:** for the scored song, models fitted on four of the other five give out-of-fold probabilities of
  the fifth; the option with the best mean F1 over those five is chosen (ties within 0.0001 to the earliest declared
  option); the model refitted on the five is applied once. `loso.json` keeps, per song, the option, the five songs it
  was chosen on and each one's inner out-of-fold F1 (J-B chooses J-for-O on these, BUILD critic A1). Each fit's
  training songs are recorded and asserted to exclude the scored song.
- **J-vote:** the table's candidates with n5 >= 3, round 1's filters with round 1's strength (n5, max member conf).
- **Review curve:** from the final list, a person checks the first N candidates of an order (N = 2, 5, 10, 20 % of the
  key's notes; the key stands in for the person, ORACLE-type): each checked candidate set to its label, an unchecked
  kept candidate of the same pitch within 60 ms of a confirmed one dropped, nothing else changed. Orders: the model's
  (|p - boundary|, boundary a for vote candidates, b or 1 for the others), the vote's (two- and three-tool candidates
  first, then four, one, five and none; mean onset roll nearest 0.5 first), random (seed 20261208).
- Outputs: `J/out/<pipeline>/<S>/notes.csv` (support = n5, conf = p) with `source.json`, `J/out/<arm>/<S>/prob.csv`
  (cand_id, onset, offset, pitch, support, conf = p, kept, doubt_rank), `J/out/<pipeline>/loso.json`,
  `J/out/arms_v1.json`, `arms_v1-controls.json`, `scores_v1.json`, `info_v1.json`.

## J-vote: vote5+filters inside J

CLI F1 0.9567 / 0.8256 / 0.9249 / 0.8921 / 0.9627 / 0.9374, mean 0.9166 (e3937 e3938 e3939 e3940 e3941 e3944).
Equal to vote5+filters on five songs; on closer +0.0004 (1,131 notes against 1,132): one round-1 cluster (MIDI 46 at
78.10 s: fl, Transkun, Basic Pitch) starts at an earlier lo05 note in the table, so Basic Pitch's note, 47 ms after
fl's, falls 50 ms past the new cluster's first onset and the cluster has two tools. Invented by kind 47 / 104 / 58 /
28 / 45, missed 47 / 115 / 20 / 73 / 146 (vote5+filters: 47 / 105 / 58 / 28 / 45 and 47 / 115 / 20 / 73 / 146).

## Information checks (reports; nothing is dropped on them)

Within-song F1 (ORACLE-type: five time blocks of the song, fitted on four with the song's own key, free p >= 0.5 and
the filters; trees with 20 rows a leaf, `random_state=0`, `early_stopping=False`):

| feature set (columns) | capo | tuning | standard | closer | september | boats | mean |
|---|---|---|---|---|---|---|---|
| J-vote (nothing fitted) | 0.9567 | 0.8256 | 0.9249 | 0.8921 | 0.9627 | 0.9374 | 0.9166 |
| G0 (32) | 0.9704 | 0.8395 | 0.9240 | 0.8946 | 0.9666 | 0.9386 | 0.9223 |
| G0+G1 (50) | 0.9697 | 0.8431 | 0.9247 | 0.8957 | 0.9710 | 0.9425 | 0.9244 |
| G0+G1+G2 (94) | 0.9766 | 0.8552 | 0.9238 | 0.9008 | 0.9808 | 0.9432 | 0.9301 |
| G0+G1+G2+G3 (122) | 0.9803 | 0.8690 | 0.9247 | 0.9039 | 0.9772 | 0.9474 | 0.9337 |
| G0+G1+G2+G3+G6 (153) | 0.9790 | 0.8615 | 0.9270 | 0.9008 | 0.9784 | 0.9513 | 0.9330 |
| J1 (53) | 0.9772 | 0.8624 | 0.9289 | 0.8951 | 0.9771 | 0.9471 | 0.9313 |
| J1r (67) | 0.9753 | 0.8610 | 0.9300 | 0.8960 | 0.9771 | 0.9490 | 0.9314 |

Each of G1, G2 and G3 adds within songs (0.9223, 0.9244, 0.9301, 0.9337); G6 adds nothing within songs (0.9330
against 0.9337; J1r 0.9314 against J1 0.9313). J1's within-song mean equals the pilot's (0.9314).

Single-feature AUC per song (ORACLE-type), mean / min / max / songs above 0.5:
- among the vote's candidates (real against invented): the mean onset roll 0.794 / 0.632 / 0.894 / 6; lo05's value
  0.794 / 0.631 / 0.894 / 6; n5 0.772 / 0.630 / 0.895 / 6; attack harmonicity 0.711 / 0.572 / 0.876 / 6; its G6
  version 0.710 / 0.585 / 0.840 / 6; the level before 0.425 / 0.221 / 0.570 / 2; 49 of 153 columns point the same way
  on all six songs;
- among the other candidates (real against not): the mean onset roll 0.821 / 0.730 / 0.957 / 6; gaps-paper's onset
  roll 0.809 / 0.769 / 0.945 / 6; the five tools' onset spread 0.706 / 0.650 / 0.753 / 6; attack harmonicity 0.514 /
  0.394 / 0.722 / 3; 33 of 153 columns point the same way on all six songs;
- the strings-rule column `str_drop` is 1 on 14 of 7,335 candidates (none with n5 >= 3); AUC 0.500 and 0.498.

## Arms (nested LOSO, CLI scores of record)

| list | capo | tuning | standard | closer | september | boats | mean | minus vote5+f, mean / worst song | P | R | missed | invented |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| vote5+filters (S0 ref) | 0.9567 | 0.8256 | 0.9249 | 0.8917 | 0.9627 | 0.9374 | 0.9165 | | | | 401 | 283 |
| fusion+filters (S0 ref) | 0.9385 | 0.8470 | 0.9160 | 0.8893 | 0.9713 | 0.9425 | 0.9174 | +0.0009 / -0.0182 | | | 340 | 373 |
| J-vote | 0.9567 | 0.8256 | 0.9249 | 0.8921 | 0.9627 | 0.9374 | 0.9166 | +0.0001 / -0.0000 | 0.9308 | 0.9036 | 401 | 282 |
| J0 | 0.9574 | 0.8242 | 0.9241 | 0.8917 | 0.9627 | 0.9374 | 0.9162 | -0.0003 / -0.0014 | 0.9302 | 0.9035 | 401 | 285 |
| J1 | 0.9567 | 0.8278 | 0.9249 | 0.8907 | 0.9627 | 0.9330 | 0.9160 | -0.0005 / -0.0044 | 0.9297 | 0.9033 | 403 | 283 |
| J1r | 0.9562 | 0.8256 | 0.9269 | 0.8895 | 0.9627 | 0.9374 | 0.9164 | -0.0001 / -0.0022 | 0.9312 | 0.9029 | 405 | 282 |
| J1-lr | 0.9557 | 0.8238 | 0.9258 | 0.8914 | 0.9627 | 0.9374 | 0.9161 | -0.0004 / -0.0018 | 0.9285 | 0.9049 | 395 | 294 |
| J1-hgbm | 0.9567 | 0.8289 | 0.9269 | 0.8910 | 0.9627 | 0.9353 | 0.9169 | +0.0004 / -0.0021 | 0.9317 | 0.9034 | 405 | 274 |
| J0-free | 0.9563 | 0.8270 | 0.9223 | 0.8897 | 0.9700 | 0.9444 | 0.9183 | +0.0018 / -0.0026 | 0.9256 | 0.9118 | 375 | 313 |
| J1-free | 0.9463 | 0.8331 | 0.9159 | 0.8871 | 0.9651 | 0.9404 | 0.9147 | -0.0018 / -0.0104 | 0.9267 | 0.9039 | 392 | 325 |
| J1r-free | 0.9488 | 0.8332 | 0.9162 | 0.8889 | 0.9602 | 0.9422 | 0.9149 | -0.0016 / -0.0087 | 0.9262 | 0.9046 | 384 | 330 |
| J1-lr-free | 0.9462 | 0.8266 | 0.9178 | 0.8847 | 0.9654 | 0.9407 | 0.9135 | -0.0030 / -0.0105 | 0.9226 | 0.9057 | 386 | 344 |
| J1-hgbm-free | 0.9469 | 0.8313 | 0.9192 | 0.8881 | 0.9663 | 0.9407 | 0.9154 | -0.0011 / -0.0098 | 0.9295 | 0.9028 | 399 | 309 |

P and R are the six-song means. Eval ids (gtr-eval ledger), capo to boats:
- J0: e3946, e3949, e3951, e3952, e3953, e3954; J0-free: e3955, e3956, e3957, e3958, e3959, e3960
- J1: e3961, e3962, e3963, e3964, e3965, e3966; J1-free: e3967, e3968, e3969, e3970, e3971, e3972
- J1r: e3973, e3974, e3975, e3976, e3977, e3978; J1r-free: e3979, e3980, e3981, e3982, e3983, e3984
- J1-lr: e3985, e3986, e3987, e3988, e3989, e3990; J1-lr-free: e3991, e3992, e3994, e3996, e3998, e3999
- J1-hgbm: e4001, e4004, e4005, e4007, e4009, e4011; J1-hgbm-free: e4013, e4015, e4017, e4018, e4019, e4020

The CLI F1 of every list equals the harness's in-process F1 to 4 decimals.

Invented and missed by kind (shared `kinds.py`, six songs):

| list | invented: timing / slap / ring / octave / other | missed: timing / slap / ring / tab / other | slap and ring (invented / missed) |
|---|---|---|---|
| J-vote | 47 / 104 / 58 / 28 / 45 | 47 / 115 / 20 / 73 / 146 | 50 / 9 |
| J0 | 48 / 104 / 58 / 29 / 46 | 48 / 112 / 20 / 72 / 149 | 49 / 9 |
| J1 | 49 / 101 / 58 / 29 / 46 | 49 / 120 / 19 / 69 / 146 | 48 / 9 |
| J1r | 47 / 100 / 58 / 31 / 46 | 47 / 118 / 20 / 73 / 147 | 46 / 9 |
| J1-lr | 49 / 104 / 61 / 30 / 50 | 49 / 114 / 19 / 72 / 141 | 50 / 9 |
| J1-hgbm | 48 / 95 / 57 / 29 / 45 | 48 / 122 / 20 / 70 / 145 | 45 / 9 |
| J0-free | 51 / 120 / 63 / 36 / 43 | 51 / 110 / 17 / 64 / 133 | 56 / 9 |
| J1-free | 52 / 124 / 62 / 37 / 50 | 52 / 128 / 18 / 65 / 129 | 55 / 10 |
| J1r-free | 58 / 125 / 65 / 34 / 48 | 58 / 115 / 18 / 64 / 129 | 56 / 10 |
| J1-lr-free | 53 / 118 / 73 / 42 / 58 | 53 / 121 / 19 / 66 / 127 | 52 / 9 |
| J1-hgbm-free | 51 / 115 / 59 / 35 / 49 | 51 / 132 / 18 / 68 / 130 | 54 / 10 |

Options chosen by the inner LOSO (capo to boats; anchored as a / b) and the inner out-of-fold mean F1 they were
chosen on; candidates the anchored list drops from the vote / adds to it, six songs:

| arm | mode | options | inner mean | drop / add |
|---|---|---|---|---|
| J0 | anchored | 0/0.6, 0/0.7, 0.3/0.6, 0.25/0.6, 0/0.6, 0.3/0.75 | 0.9092, 0.9354, 0.9181, 0.9219, 0.9076, 0.9132 | 7 / 10 |
| J0 | free | 0.45, 0.45, 0.375, 0.4, 0.4, 0.375 | 0.9110, 0.9332, 0.9197, 0.9225, 0.9062, 0.9123 | |
| J1 | anchored | 0.3/never, 0.3/0.6, 0.2/0.75, 0.4/0.6, 0.25/never, 0.15/0.6 | 0.9096, 0.9355, 0.9172, 0.9233, 0.9076, 0.9137 | 15 / 14 |
| J1 | free | 0.35, 0.475, 0.45, 0.4, 0.475, 0.45 | 0.9097, 0.9349, 0.9161, 0.9234, 0.9049, 0.9107 | |
| J1r | anchored | 0.15/0.65, 0.4/never, 0.25/0.75, 0.4/0.6, 0.15/0.65, 0.1/0.65 | 0.9100, 0.9364, 0.9173, 0.9237, 0.9085, 0.9139 | 15 / 11 |
| J1r | free | 0.4, 0.5, 0.4, 0.4, 0.425, 0.45 | 0.9119, 0.9347, 0.9169, 0.9234, 0.9092, 0.9096 | |
| J1-lr | anchored | 0.2/0.6, 0.1/0.65, 0.15/0.75, 0/0.65, 0/0.85, 0/0.85 | 0.9096, 0.9356, 0.9161, 0.9223, 0.9077, 0.9127 | 0 / 18 |
| J1-lr | free | 0.4, 0.4, 0.325, 0.375, 0.35, 0.375 | 0.9064, 0.9328, 0.9111, 0.9163, 0.8985, 0.9078 | |
| J1-hgbm | anchored | 0.3/0.8, 0.35/0.65, 0.3/0.65, 0.4/0.6, 0.25/0.7, 0/0.6 | 0.9100, 0.9358, 0.9175, 0.9224, 0.9076, 0.9135 | 25 / 13 |
| J1-hgbm | free | 0.35, 0.5, 0.475, 0.425, 0.5, 0.4 | 0.9100, 0.9354, 0.9178, 0.9236, 0.9052, 0.9113 | |

The band 0.2 <= p < 0.8 (outer probabilities), capo to boats and total: J0 97, 124, 164, 249, 34, 35 (703); J1
118, 137, 149, 296, 38, 38 (776); J1r 116, 131, 165, 252, 37, 37 (738); J1-lr 113, 123, 145, 252, 44, 45 (722);
J1-hgbm 115, 138, 146, 283, 38, 38 (758). The cap of BUILD's lead decision F5 is 978.

**Against the gate (a report here; J-C applies it):** no arm beats vote5+filters by 0.005 on the mean. The highest
means are J0-free 0.9183 (+0.0018; below vote5+filters on capo, standard and closer, worst -0.0026 on standard) and
J1-hgbm 0.9169 (+0.0004). The anchored arms change 17 to 38 notes over six songs. Across songs J1 reaches 0.9160
anchored where within songs it reaches 0.9313: the pilot's finding (rules learned on five songs do not carry to the
sixth) holds on cands v1 with round 1's filters.

## The person (review curves, ORACLE-type; six-song mean F1)

N = 2, 5, 10, 20 % of the key's notes: per song 16 / 41 / 82 / 163 (capo), 13 / 31 / 63 / 126 (tuning), 14 / 34 / 68 /
136 (standard), 23 / 57 / 115 / 230 (closer), 8 / 21 / 42 / 83 (september), 5 / 12 / 23 / 46 (boats).

| order | list | 2 % | 5 % | 10 % | 20 % |
|---|---|---|---|---|---|
| model, most doubtful first | J0 anchored | 0.9218 | 0.9274 | 0.9355 | 0.9449 |
| the vote's order | J0 anchored | 0.9206 | 0.9240 | 0.9324 | 0.9461 |
| random (seed 20261208) | J0 anchored | 0.9172 | 0.9183 | 0.9208 | 0.9242 |
| model, most doubtful first | J1 anchored | 0.9220 | 0.9285 | 0.9355 | 0.9456 |
| the vote's order | J1 anchored | 0.9206 | 0.9245 | 0.9326 | 0.9459 |
| random (seed 20261208) | J1 anchored | 0.9169 | 0.9181 | 0.9205 | 0.9237 |
| model, most doubtful first | J1r anchored | 0.9216 | 0.9283 | 0.9352 | 0.9438 |
| the vote's order | J1r anchored | 0.9206 | 0.9245 | 0.9325 | 0.9460 |
| random (seed 20261208) | J1r anchored | 0.9175 | 0.9188 | 0.9213 | 0.9245 |
| model, most doubtful first | J1-hgbm anchored | 0.9221 | 0.9283 | 0.9356 | 0.9459 |
| the vote's order | J1-hgbm anchored | 0.9210 | 0.9248 | 0.9328 | 0.9460 |
| random (seed 20261208) | J1-hgbm anchored | 0.9178 | 0.9191 | 0.9215 | 0.9247 |
| the vote's order | J-vote | 0.9209 | 0.9246 | 0.9326 | 0.9461 |
| random (seed 20261208) | J-vote | 0.9175 | 0.9186 | 0.9211 | 0.9246 |

At 2 to 10 % the model's order is ahead of the vote's by 0.001 to 0.004; at 20 % the vote's order is level or
ahead by up to 0.002 (0.9438 to 0.9461). Both are far ahead of a random order.

## Deviations from BUILD.md and the design, and why

1. **Round 1's filters inside every J decision**, with the model's p as the strings filter's strength (n5 breaks
   ties); J-vote keeps round 1's strength (n5, max conf) so that it reproduces vote5+filters. The pilot had no
   filters in its arms.
2. **The 60 ms rule in the anchored mode never removes a vote candidate for a non-vote one and keeps two vote
   candidates**, so the option (0, never) is exactly the vote (the pilot let the more probable of two vote candidates
   win). The free mode keeps the pilot's rule.
3. **Option grids** as design-J J3 (a in 0 ... 0.40 by 0.05, b in 0.60 ... 0.95 by 0.05 or never; the pilot's flip
   grid was coarser); the free grid is the pilot's (0.20 ... 0.80 by 0.025). Ties to the earliest option, declared
   plainest first (the vote; t = 0.5).
4. **J0 = all of G0** (32 columns: presence, timing, length, velocity, the riley values). The design's table quotes
   the pilot's `votefeats` arm (n5, presence, pitch) as J0's reference number (0.9100 free); that arm is not run.
5. **J1 = the pilot's `small` set plus its attack features** (53), as the design's arm table says; the full G0-G3
   (122 columns) is measured in the information check only.
6. **Controls J1-lr and J1-hgbm were run** (reports, not candidates for J-for-O): the design names lr as the control
   and hgbm as the variant; they cost 4.7 slot-minutes.
7. The information checks are reports (BUILD critic A2): every group stays in the arms.

## For the consumers

- **J-B:** the harness and the v1 arms; `J/HANDOFF.md` (run folder) lists what to extend for cands v2, the C and H
  columns, J-for-O and the frozen fit (`jh.fit_six` is written, not run).
- **Lane O fallback** (BUILD: if J-for-O is not ready by T+5:30): `J/out/J1/<S>/prob.csv` (outer LOSO probabilities,
  anchored decision and doubt rank).
- Markers: `j-harness` and `j-arms`, both 07:47:06 UTC.

# Part 2, unit J-B: cands v2, the evidence arms and J-for-O (P5)

Unit J-B of `../BUILD.md`, built 2026-12-08 07:51-11:45 UTC by the J-B builder, from J-A's files and `J/HANDOFF.md`.
No `h2-*` file was listed, opened or run (every script calls `r2lib.guard_slug`; folder listings filter `h2-`). No
STOP file at any job start. J-A's checker passed both of J-A's markers (`j-harness.checked`, `j-arms.checked`
08:48), so nothing of J-A's needed a fix.

## Markers and times

| marker | due (UTC) | written (UTC) | what |
|---|---|---|---|
| `cands-v2` | 10:45 | 10:30:51 | `cands/<S>/cands.csv` and `cands.json` v2, six songs; lane J's `J.csv` on v2 followed at 10:46 (r1940, listed in `j-for-o`) |
| `j-for-o` | 12:15 | 11:29:44 | `J/out/J-for-O/<S>/prob.csv`, `band.json`, `loso.json`, `J/frozen/J-for-O.joblib` and `.json` |
| `p5` | 12:15 | 11:29:44 | `J/out/J-for-O/<S>/notes.csv` and `source.json`, `loso.json`, CLI scores |

## Inputs (versions used, late rule not needed)

- **cands v1**: S0's table (marker `s0-all`, checked), 7,335 rows, kept in `cands/<S>/v1/` with J-A's `J.csv`.
- **Lane C's view notes** for the v2 pools: every (tool, view) pair complete on all six songs by the 10:30 cutoff
  (`tools/<S>/<view>/<tool>/source.json` made at or before 10:30 with `notes_sha256` equal to its `notes.csv`): 14 pairs,
  gaps and gaps-paper on V0s, V1, V2, V3, V4; Basic Pitch on V1 to V4 (C-A runs r1806-r1843 per song, then batches
  r1864, r1870, r1880, r1897, r1908, r1912, r1916, r1918, r1920, r1922, r1923, r1925). fl on V3 and V4 landed at
  10:57 and V5 was not run by then: not in v2.
- **Lane C's columns**: `c-cols-v2` v2 (10:33:04, checked 10:34:44, 64 `c_` columns) for job B; `c-cols-v2` v2.1
  (10:58:30, checked 11:00:05, 74 `c_` columns: fl on V3 and V4 added, the 64 unchanged) for J2c and J3 of record
  (job C). No newer checked version existed at 11:45.
- **Lane H's columns**: `h-cols-v2` (U3 v1 from H4's model, 10:33:06, checked 10:40:35, 10 `h_` columns, each song's
  setting chosen by its own fold without it; `table.py`'s refusal rule applied). `h-cols-v2a` (H2's model) was not
  needed.
- Each arm run read a frozen copy of the checked files (`J/snap/v2-jch/`, `J/snap/v2-jch1/`, with `snap.json`
  holding the markers and SHA-256), taken only when the file's SHA-256 equalled its marker's and the `.checked`
  file was newer than the marker.

## Runs (gtr-run lane notes2/J)

| run | what | cores | wall s | slot wait s |
|---|---|---|---|---|
| r1940 | `feats.py`: `cands/<S>/J.csv` (153 `j_` columns) on cands v2 | 2 | 118.0 | 804 |
| r1949 | job B: `arms.py` J-vote, J0, J1, J1r, J2c, J2h, J3 on snapshot v2-jch (C v2, H v2), both modes, `--six` | 2 | 1021.1 | 620 |
| r1951 | `rescore.py`: 54 lists of job B (J-vote, J0, J1, J1r, J2h, both modes) | nolock | 116.8 | |
| r1955 | job C: `arms.py` J2c, J3 on snapshot v2-jch1 (C v2.1, H v2), both modes, `--six` | 2 | 512.7 | 333 |
| r1956 | `rescore.py`: J-for-O's six lists | nolock | 12.1 | |
| r1958 | `rescore.py`: J2c, J3 of job C, both modes (24 lists) | nolock | 48.8 | |
| r1961 | job D: `infocheck.py` on snapshot v2-jch1 (G4, G5) | 2 | 113.7 | 0 |

Slot time: 29.4 slot-minutes of 40. Outside gtr-run: `cands2.py` (1.2 s), `cands2_recall.py` (six CLI scores, about
40 s), `snap.py`, `jforo.py` (seconds each, no fit), and one smoke test of the new arm code on cands v1 with a
two-option grid (1 thread, 77 s, not of record; files deleted). Two queued jobs were withdrawn before they got a
slot (a J2c test on v1 at 07:58, J0-J1r on v2 alone at 10:46, replaced by job B once C's and H's v2 columns were
checked).

## Code added or changed (`/home/user/notes/runs/round2/J/bin/`)

- `cands2.py` (new, key-free): cands v2 append-only on v1 (below). `cands2_recall.py` (new, key side): the table's
  recall by the shared `score.py`, and a per-pool report. `go_cands2.sh`, `go_feats2.sh`, `jobB.sh`, `jobC.sh`,
  `jobD.sh`, `finish.sh`, `wait_until.sh`: the steps as run.
- `snap.py` (new): the frozen copies of checked column files.
- `jh.py`: `load()` joins any lanes on any root with `table.py`'s refusals (`_join`), reads a non-number as missing
  (none met), `lane_cols()` and `arm_cols()` (J2c = J1 + every `c_` column present on all six songs, J2h = J1 + every
  `h_` column, J3 = J1r + both), `lane_files()`. J-A's code paths unchanged (J-vote on v2 is byte-identical to v1's).
- `arms.py`: `--lanes`, `--modes`, `--six` (the frozen version per arm: option chosen by LOSO over the six songs on
  the five-song fits' out-of-fold probabilities, as `jh.fit_six`, model fitted on six, `<arm>/frozen.joblib` +
  `frozen.json`), arms J2c, J2h, J3, `--unit`; source.json gains `column_files` and `post`.
- `infocheck.py`: `--lanes`, sets by arm name (J2c, J2h, J3) or with `c` / `h` prefixes.
- `jforo.py` (new): the J-for-O choice, its files, the band with the cap, the frozen copy (no fit, no key).
- SHA-256 (first 12) at the runs of record: `jh.py` and `arms.py` as listed in the `j-for-o` marker; `jlib.py`
  5d6d8bb26df2 and `feats.py` cde40e76966a unchanged from J-A.

## cands v2 (BUILD.md "The candidate table")

Rule: every v1 row kept with its `cand_id`, onset, offset, pitch, `n5` and order (checked by code before the swap:
all 7,335); a view note joins the v1 row of its pitch whose onset is nearest within 50 ms (`tools` gains
`tool@view`); the rest are clustered by round 1's rule, then the range rule; a new row's onset and offset are its
members' medians, `n5` = 0, its id by the id rule with the v1 ids taken first (0 collisions). `tools` sorted by view
(V0, V0s, V1-V4) then tool.

| | capo | tuning | standard | closer | september | boats | six songs |
|---|---|---|---|---|---|---|---|
| rows v1 | 1,647 | 1,098 | 1,358 | 2,027 | 727 | 478 | 7,335 |
| new rows (view notes only) | 308 | 275 | 299 | 202 | 122 | 74 | 1,280 |
| rows v2 | 1,955 | 1,373 | 1,657 | 2,229 | 849 | 552 | 8,615 |
| v1 rows that gained a view member | 1,438 | 941 | 1,176 | 1,739 | 640 | 402 | 6,336 |
| recall v1 | 0.9914 | 0.8997 | 0.9602 | 0.9547 | 0.9880 | 0.9828 | 0.9628 |
| **recall v2** (CLI) | 0.9926 | 0.9108 | 0.9632 | 0.9565 | 0.9880 | 0.9871 | **0.9664** |
| key notes found, v1 to v2 | 808 to 809 | 565 to 572 | 652 to 654 | 1,097 to 1,099 | 412 | 228 to 229 | 3,762 to 3,775 |
| ceiling F1 v2 (v1) | 0.9963 (0.9957) | 0.9533 (0.9472) | 0.9812 (0.9797) | 0.9778 (0.9768) | 0.9940 (0.9940) | 0.9935 (0.9913) | 0.9827 (0.9808) |

Eval ids of the v2 recall (lane J, method `cands-v2`): e4529, e4531, e4532, e4534, e4536, e4537.
Per pool (v1 plus that pair alone; six-song mean recall, rows): bp@V2 0.9658, 8,001; bp@V1 0.9640, 7,810; bp@V4
0.9635, 7,612; gaps@V2 0.9633, 7,397; gaps@V1 0.9633, 7,395; bp@V3 0.9631, 7,650; gaps@V4 0.9630, 7,350;
gaps-paper@V1 0.9630, 7,376; gaps@V3, gaps-paper@V2, V3, V4 0.9628 (adds rows, no key note); gaps and gaps-paper on
V0s 0.9628, 7,335 (no new row). Design-J's pool rule (+0.002 recall for at most 10 % more rows) would keep only
bp@V2; per BUILD critic A2 it is a report and every pair stays (`J/out/cands_v2_report.json`).

## Arms on cands v2 (nested LOSO, gtr-eval CLI through `score.sh`)

All arms on the same table (cands v2, the same `cands_sha256` per song). Anchored = keep a vote candidate when
p >= a, add another when p >= b; free = keep when p >= t; both then the 60 ms rule and round 1's range and strings
filters. "Worst" = the largest drop below vote5+filters on one song (0 = never below).

| pipeline | capo | tuning | standard | closer | september | boats | mean | vs vote5+filters | worst | eval ids |
|---|---|---|---|---|---|---|---|---|---|---|
| vote5+filters (S0 ref) | 0.9567 | 0.8256 | 0.9249 | 0.8917 | 0.9627 | 0.9374 | 0.9165 | | | |
| fusion+filters (S0 ref) | 0.9385 | 0.8470 | 0.9160 | 0.8893 | 0.9713 | 0.9425 | 0.9174 | | | |
| J-vote (v2) | 0.9567 | 0.8256 | 0.9249 | 0.8921 | 0.9627 | 0.9374 | 0.9166 | +0.0001 | 0 | e4995-e5000 |
| J0 | 0.9574 | 0.8235 | 0.9235 | 0.8928 | 0.9627 | 0.9374 | 0.9162 | -0.0003 | 0.0021 | e5001-e5006 |
| J1 | 0.9569 | 0.8275 | 0.9282 | 0.8929 | 0.9627 | 0.9353 | 0.9173 | +0.0008 | 0.0021 | e5013-e5018 |
| J1r | 0.9549 | 0.8304 | 0.9297 | 0.8920 | 0.9627 | 0.9374 | 0.9178 | +0.0013 | 0.0018 | e5025-e5030 |
| J2c (C v2.1) | 0.9568 | 0.8265 | 0.9241 | 0.8915 | 0.9651 | 0.9353 | 0.9166 | +0.0001 | 0.0021 | e5079-e5084 |
| J2h | 0.9575 | 0.8268 | 0.9273 | 0.8888 | 0.9627 | 0.9374 | 0.9167 | +0.0002 | 0.0029 | e5037-e5042 |
| J3 (C v2.1) | 0.9574 | 0.8250 | 0.9291 | 0.8915 | 0.9639 | 0.9391 | 0.9177 | +0.0012 | 0.0006 | e5091-e5096 |
| J0-free | 0.9564 | 0.8238 | 0.9206 | 0.8903 | 0.9688 | 0.9391 | 0.9165 | -0.0000 | 0.0043 | e5007-e5012 |
| J1-free | 0.9519 | 0.8275 | 0.9204 | 0.8867 | 0.9674 | 0.9414 | 0.9159 | -0.0006 | 0.0050 | e5019-e5024 |
| J1r-free | 0.9517 | 0.8318 | 0.9164 | 0.8892 | 0.9639 | 0.9401 | 0.9155 | -0.0010 | 0.0085 | e5031-e5036 |
| J2c-free | 0.9540 | 0.8313 | 0.9228 | 0.8901 | 0.9651 | 0.9427 | 0.9177 | +0.0012 | 0.0027 | e5085-e5090 |
| J2h-free | 0.9553 | 0.8287 | 0.9254 | 0.8889 | 0.9675 | 0.9425 | 0.9181 | +0.0016 | 0.0028 | e5043-e5048 |
| J3-free | 0.9552 | 0.8322 | 0.9266 | 0.8899 | 0.9650 | 0.9474 | 0.9194 | +0.0029 | 0.0018 | e5097-e5102 |
| **J-for-O = P5** | 0.9568 | 0.8250 | 0.9235 | 0.8929 | 0.9639 | 0.9374 | **0.9166** | +0.0001 | 0.0014 | e5061-e5066 |

- J-vote on v2 is byte-identical to J-vote on v1 on all six songs (append-only keeps every v1 row's `n5`; new rows
  have `n5` = 0).
- In process, job B's J2c and J3 on C v2 (64 columns) were 0.9164 and 0.9170 anchored, 0.9165 and 0.9190 free
  (`J/out/v2/arms_v2.json`); the v2.1 rows above are the ones of record.
- No arm reaches design-J's gate (+0.005 over vote5+filters, no song below by more than 0.005); the best mean,
  J3-free, is +0.0029 with no song below by more than 0.0018. P5 is 0.0008 under fusion+filters, so it is not
  eligible under BUILD's pick rule (J-C states the gate formally).
- Anchored flips over six songs (drop / add): J0 8/10, J1 4/22, J1r 5/25, J2c 5/21, J2h 20/20, J3 8/33.

## Information checks for G4 (lane C) and G5 (lane H) (ORACLE-type reports: they read the keys; nothing is dropped)

Within-song F1 (five time blocks, the song's own key, free p >= 0.5 and the filters; `J/out/info_v2.json`, r1961):

| set (columns) | capo | tuning | standard | closer | september | boats | mean |
|---|---|---|---|---|---|---|---|
| J-vote | 0.9567 | 0.8256 | 0.9249 | 0.8921 | 0.9627 | 0.9374 | 0.9166 |
| J1 (53) | 0.9765 | 0.8629 | 0.9282 | 0.8956 | 0.9771 | 0.9471 | 0.9312 |
| J1r (67) | 0.9728 | 0.8641 | 0.9359 | 0.8966 | 0.9759 | 0.9490 | 0.9324 |
| J2c (127) | 0.9803 | 0.8550 | 0.9307 | 0.8998 | 0.9771 | 0.9451 | 0.9313 |
| J2h (63) | 0.9765 | 0.8610 | 0.9267 | 0.8950 | 0.9759 | 0.9404 | 0.9292 |
| J3 (151) | 0.9772 | 0.8518 | 0.9285 | 0.8972 | 0.9807 | 0.9515 | 0.9312 |
| G0-G3 (122) | 0.9790 | 0.8627 | 0.9327 | 0.8990 | 0.9760 | 0.9471 | 0.9327 |
| G0-G3 + C (196) | 0.9772 | 0.8569 | 0.9312 | 0.9028 | 0.9771 | 0.9492 | 0.9324 |
| G0-G3 + H (132) | 0.9790 | 0.8639 | 0.9314 | 0.8990 | 0.9771 | 0.9471 | 0.9329 |
| G0-G3 + C + H (206) | 0.9772 | 0.8620 | 0.9328 | 0.9061 | 0.9771 | 0.9518 | 0.9345 |

Lane C's and H's columns add at most 0.002 within songs (G0-G3 to all four groups: +0.0018, most on closer); across
songs they add 0.000 to +0.001 (J1 to J2c, J2h, J3 above). Single-feature AUCs (mean over six songs, songs above
0.5): among the vote's candidates (real against invented), the best of lane C is `c_on_gaps@V3` 0.808 (6 of 6),
above every lane J column (best `on_mean` 0.794); of lane H `h_w_final` 0.795 (6 of 6) and `h_standing` 0.735 (6 of
6). Among the dropped candidates (real against not), `c_on_gaps-paper@mean` 0.836 (6 of 6) against `on_mean` 0.839;
of lane H `h_death_step` 0.706 (6 of 6). Columns pointing the same way on all six songs: C 59 of 74 (kept), 54 of 74
(dropped); H 5 of 10, 2 of 10.

## J-for-O = P5

Per song S the arm is chosen among J0, J1, J1r, J2c, J2h, J3 (anchored) on its inner out-of-fold mean F1 over the
five other songs (models fitted on four, never S), ties within 0.0001 to the earliest; the list for S is that arm's
anchored decision for S.

| song | arm | option (a, b) | inner mean: J0 / J1 / J1r / J2c / J2h / J3 | flips drop / add | CLI F1 |
|---|---|---|---|---|---|
| capo | J2c | 0.25, 0.60 | 0.9097 / 0.9102 / 0.9113 / 0.9114 / 0.9111 / 0.9112 | 0 / 4 | 0.9568 |
| tuning | J3 | 0.40, 0.60 | 0.9354 / 0.9353 / 0.9360 / 0.9377 / 0.9354 / 0.9390 | 1 / 14 | 0.8250 |
| standard | J0 | 0.30, 0.65 | 0.9192 / 0.9173 / 0.9175 / 0.9176 / 0.9179 / 0.9179 | 1 / 3 | 0.9235 |
| closer | J1 | 0.30, 0.65 | 0.9228 / 0.9240 / 0.9237 / 0.9241 / 0.9241 / 0.9239 | 4 / 2 | 0.8929 |
| september | J3 | 0.25, 0.75 | 0.9075 / 0.9075 / 0.9088 / 0.9080 / 0.9076 / 0.9092 | 1 / 0 | 0.9639 |
| boats | J1r | 0.10, 0.65 | 0.9135 / 0.9137 / 0.9139 / 0.9137 / 0.9133 / 0.9136 | 0 / 0 | 0.9374 |

(Closer: J1 0.92401 against J2c 0.92405 and J2h 0.92407, within the 0.0001 tie, so the earlier J1.) **P5
six-song mean 0.9166** (CLI e5061-e5066; in process 0.91658), the same as vote5+filters to 0.0001 and 0.0008 under
fusion+filters. Found / invented / missed on boats 217 / 14 / 15, as the vote.

- **The band for lane O** (`J/out/J-for-O/band.json`): 0.2 <= p < 0.8 holds 776 candidates over the six songs (capo
  119, tuning 129, standard 161, closer 295, september 35, boats 37), under the 978 cap (BUILD lead decision 3), so
  lo and hi stay 0.2 and 0.8. The six `prob.csv` come from four arms (each song's chosen arm).
- **The frozen version** (`J/frozen/J-for-O.joblib`, `J-for-O.json`): for each arm the option chosen by LOSO over
  the six songs on its five-song fits' out-of-fold probabilities (`--six`, as `jh.fit_six`); the arm with the
  highest such mean, ties to the earliest: J0 0.9173 (a 0.35, b 0.65), J1 0.9176 (0.30, 0.60), **J1r 0.9192 (0.25,
  0.65)**, J2c 0.9191 (0.35, 0.60), J2h 0.9183 (0.40, 0.60), J3 0.9190 (0.25, 0.70). J1r (67 columns, lane J's own;
  no lane C or H input), fitted on all six songs, model SHA-256 be9b39ad3037; the held-out band is 0.2 to 0.8.
- The rule's choice moves between arms whose inner means differ by 0.0001 to 0.004, so P5 is the vote with a few
  flips; the six-song choice of the frozen arm is optimistic as BUILD's pick rule says (the six songs chose it).

## Deviations from BUILD.md and the design, and why

1. **V0s in the pools.** BUILD says v2 adds the tools on lane C's "cleaned views"; V0s (the original delayed by half
   a hop, lead decision 1) is one of C's views and an option in C2, so its gaps and gaps-paper notes are in v2. They
   add no row and no key note (every V0s note joins a v1 row); they only add `tool@V0s` to `tools`.
2. **A pair enters only if complete on all six songs by the cutoff**, so every song (and every held-out song after
   the freeze) gets the same candidate recipe. fl on V3, V4 (10:57) and V5 are not in v2.
3. **J2c and J3 of record use C v2.1** (checked 11:00, the checked `c-cols-v2` at the run); J0, J1, J1r, J2h were
   run once on the snapshot with C v2 (they read no `c_` column, so v2.1 changes nothing for them).
4. **The free mode was run for every arm** (a report, as in J-A), and J-vote again on v2 as the reproduction check.
5. **The frozen arm** is chosen among the arms by the six-song LOSO mean of each arm's frozen option, the fit-on-six
   analogue of the per-song choice; BUILD names the frozen model but not this rule.
6. **`cands-v2` lists the table only.** J's own `J.csv` on v2 was written at 10:46 (r1940, 804 s waiting for a slot)
   and is listed in `j-for-o`.

## For the consumers

- **Lane O (O-B):** `J/out/J-for-O/<S>/prob.csv` (cand_id, onset, offset, pitch, support = n5, conf = p, kept,
  doubt_rank), `source.json` (arm, option, `post`), `band.json` (0.2, 0.8; 776), `cands/<S>/cands.csv` v2; ready
  since 11:29:44. `olib.judge(S, 'jforo')` loads all six songs (776 band notes; C's and H's extra columns accepted).
- **X:** P5 lists `J/out/J-for-O/<S>/notes.csv`, `loso.json`; fit-on-six `J/frozen/`.
- **J-C:** `J/HANDOFF.md` (run folder).
