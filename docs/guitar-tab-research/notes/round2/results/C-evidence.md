# Round 2, unit C-B: lane C's per-candidate columns and the one ring model

Builder C-B of NOTES round 2, 2026-12-08. Binding: `../BUILD.md` (row C-B, critic items A4 and E3), `../design-C.md`
(C4, C5). Work folder `/home/user/notes/runs/round2/` (outside git). Numbers only; no key, tab or audio here. Nothing of
an `h2-*` song was listed, opened or run.

## What was delivered

| file | what |
|---|---|
| `shared/bin/ring.py` | the one ring model for lanes C and H (design C5, "ringsub v2"); library and CLI (`model`, `resynth`) |
| `C/out/<S>/ringmodel.npz` (+ `meta_json` inside) | both passes' fitted rings per song: one row per (confident note, partial, bin) with amplitude, tau, keep and end times; per-pitch tau for lane H (`pitch_tau_s`, `pitch_partial_tau_s`) |
| `C/bin/evidence.py` | the column builder (design C4 + C5) |
| `cands/<S>/C.csv`, `C.json` | lane C's columns keyed by `cand_id`, one row per `cands.csv` row, same order; sidecar with each column's exact meaning, the inputs' SHA-256, `key_free: true`, `settings_chosen_on: fixed` for every song |
| `C/bin/ringsub_check.sh`, `C/out/ringsub-check/` | the crop check of ringsub v2 as a model input (critic E3) |
| `C/bin/cdiag.py`, `C/out/cdiag_<version>.json` | key side, measuring only: each column's AUC, real against invented |
| `C/bin/ring_film.py`, `film/C/ring/` | film data: ring taken away and left, three-strip picture data |

## The ring model (`ring.py`)

- **Input, key-free:** the mono recording, `facts/<S>.json` (cents offset, from the audio), `songs.json` (tuning,
  capo), round 1's `vote5+filters` from `shared/ref/<S>/methods/` (byte-identical to round 1's).
- **Fit:** STFT 4096 / hop 441 (100 frames a second). Per confident note, partials k f0 under 6 kHz (up to 20), the peak
  searched within 40 cents of k f0 in the 30-130 ms after the onset, 3 bins a partial. Per bin: the log magnitude from
  50 ms after the onset, 90 ms moving median, then its running minimum, a line over 0.6 s or to the note's end;
  tau = -1 / slope in [0.05, 8] s. The ring runs from 80 ms after the onset to the first of: the same pitch again (any
  vote note), the next confident note on the same string (round 1's strings-filter rule assigns strings), the 40 dB
  fall, 5 s. Amplitude at most 1.5 x the envelope at the keep point.
- **Two passes** (critic A4: the second pass takes the vote's notes, never J's): pass 1 = vote notes all five tools
  share, minus ghost suspects (12, 19 or 24 above a confident note started 0-1 s before); pass 2 = every vote note,
  minus pass 1's ring products (ring_explained >= 0.5 and attack_resid_db < 3 dB).
- **Deviation from design C5, declared before any score:** the design's envelope is the moving median alone. On
  standard's pass 1 that left 20 % of the bins with no decay (a later note's attack in the same bin raises the median);
  with the running minimum after the median, 8 %. Those bins take the median tau of their note's decaying bins. Chosen
  on the fit statistics only (key-free); every setting is fixed in the code (`ring.PARAMS`).

| song | vote notes | pass 1 confident (ghost suspects out) | pass 2 confident (ring products out) | pass 2 rows | tau median, all bins / partial 1, s | ring length median, s |
|---|---|---|---|---|---|---|
| capo | 826 | 642 (70) | 825 (1) | 47,967 | 0.26 / 0.28 | 0.62 |
| tuning | 559 | 380 (33) | 516 (43) | 30,780 | 0.31 / 0.43 | 1.47 |
| standard | 640 | 454 (21) | 635 (5) | 37,929 | 0.40 / 0.36 | 0.80 |
| closer | 1,132 | 732 (72) | 1,122 (10) | 60,534 | 0.27 / 0.33 | 0.35 |
| september | 414 | 291 (43) | 404 (10) | 22,665 | 0.28 / 0.43 | 1.14 |
| boats | 231 | 159 (29) | 228 (3) | 13,434 | 0.23 / 0.36 | 1.13 |

For lane H (H3's d_p): `pitch_tau_s[p]` is pass 2's amplitude time constant per MIDI pitch (median over the notes
within 2 semitones of each note's median over partials 1-3; the song median where there are fewer than 3);
`ring.decay_per_frame(model, hop_s)` gives exp(-hop_s / tau) per pitch.

## Ringsub v2 as a model input: the crop check (critic E3)

`ring.py resynth`, pass 1 (five-tool set), beta 1.0, keep 0.12 s, floor 0.1, on the whole song, cut to the pilot's
crops; gaps-paper (round 1's command) on each; scored by the pilot's `errs.py --crop` (onsets 1 s inside the crop).
Run r1808 (2 cores, 292 s).

| crop | gaps-paper F1, recording -> ringsub v2 | found | invented: timing, slap, ring, octave, other | missed: timing, slap, ring, tab, other |
|---|---|---|---|---|
| standard 40-100 | 0.8676 -> 0.8819 (+0.0143) | 177 -> 183 | 2,19,0,0,0 -> 2,18,2,0,0 | 2,21,0,2,8 -> 2,16,0,2,7 |
| closer 70-130 | 0.8165 -> 0.8021 (-0.0144) | 227 -> 225 | 4,28,7,13,6 -> 5,29,11,12,8 | 4,22,1,10,7 -> 5,24,1,11,5 |
| tuning 25-85 | 0.8131 -> 0.8082 (-0.0049) | 161 -> 158 | 15,0,11,0,2 -> 11,0,9,2,4 | 15,0,3,9,19 -> 11,0,3,9,26 |

The pilot's ringsub (beta 1.5) lost 23 found notes on closer and 23 on tuning; v2 loses 2 and 3. **It loses found notes
on two crops of three, so it does not become a view V6** (BUILD.md's condition). Ring removal as a model input stays a
report; the ring model enters as evidence (below).

## The columns, cands v1

Marker `c-cols-v1` at 07:51 UTC (due 09:30). No screen view was complete on all six songs then (gaps-paper on V2 had
landed on four), so v1 carries the original's columns, the percussive share and the ring model's:
`c_has_<t>@V0` for the five tools, `c_on_<t>@V0` and `c_fr_<t>@V0` for fl, gaps and gaps-paper, `c_perc_share`,
`c_ring_explained`, `c_attack_resid_db`, `c_ghost_of` (pass 2), the same three from pass 1 (`_p1`) and
`c_attack_raw_db` (the attack rise on the recording itself: the control for what the ring model adds). 19 columns;
1,647 / 1,098 / 1,358 / 2,027 / 727 / 478 rows (capo / tuning / standard / closer / september / boats), the rows of
cands v1. `shared/bin/table.py` joins all six. Exact meanings in each `C.json`.

**What the columns know** (`cdiag.py`, key side, measuring only: AUC of real against invented, label = a key note of
the pitch within 50 ms; "disputed" = candidates two to four of the five tools have: 186 / 218 / 244 / 459 / 92 / 66, of
them 97 / 147 / 160 / 289 / 80 / 38 real). Mean of the six songs, then the disputed AUC per song:

| column | all | disputed | disputed per song (capo, tuning, standard, closer, september, boats) |
|---|---|---|---|
| `c_on_gaps@V0` | 0.956 | 0.792 | 0.788, 0.684, 0.810, 0.703, 0.908, 0.860 |
| `c_on_gaps-paper@V0` | 0.959 | 0.760 | 0.803, 0.643, 0.719, 0.817, 0.721, 0.854 |
| `c_on_fl@V0` | 0.955 | 0.728 | 0.734, 0.606, 0.768, 0.705, 0.867, 0.689 |
| `c_attack_resid_db_p1` | 0.755 | 0.566 | 0.519, 0.482, 0.513, 0.624, 0.526, 0.729 |
| `c_attack_raw_db` (control) | 0.766 | 0.557 | 0.454, 0.530, 0.580, 0.639, 0.470, 0.666 |
| `c_attack_resid_db` | 0.752 | 0.549 | 0.494, 0.451, 0.519, 0.587, 0.510, 0.735 |
| `c_ring_explained` (higher = invented) | 0.308 | 0.477 | 0.542, 0.527, 0.421, 0.428, 0.578, 0.367 |
| `c_ring_explained_p1` | 0.346 | 0.463 | 0.516, 0.537, 0.404, 0.430, 0.525, 0.368 |
| `c_perc_share` (higher = invented) | 0.476 | 0.424 | 0.251, 0.496, 0.506, 0.476, 0.382, 0.435 |

The ring model's columns separate real from invented over all candidates (0.69 for "less explained by a ring" and
0.75 for the residual rise), but among the disputed ones they add little and not on every song: the residual rise
beats the raw rise on three songs of six (pass 2 minus raw: capo +0.040, september +0.041, boats +0.069; tuning
-0.079, standard -0.061, closer -0.053). It is evidence for lane J to weigh, not a filter; J's information checks decide.

Both v1 items passed their checker at 07:57 (`ring.checked`: every saved row of both passes of all six songs
reproduced by independent code, max relative difference 9.9e-06; `c-cols-v1.checked`: 5,700 cells of 50 random
candidates a song recomputed, 0 differ; strace of an evidence job: 0 truth paths). The checker's one note (lane H's
`pitch_tau_s` was NaN outside each song's played range, against its own description) is fixed in **v1.1** (07:58,
run r1852): every pitch 0-127 has a value (outside the played range, the nearer end's); the fit and every row are
unchanged. The same run found gaps-paper on V2 complete on all six songs and added its columns (26 in all).

| column (v1.1) | all | disputed | disputed per song |
|---|---|---|---|
| `c_on_gaps-paper@V0` | 0.959 | 0.760 | 0.803, 0.643, 0.719, 0.817, 0.721, 0.854 |
| `c_on_gaps-paper@V2` | 0.957 | 0.749 | 0.797, 0.645, 0.750, 0.767, 0.668, 0.866 |
| `c_on_gaps-paper@mean` (V0 + V2) | 0.962 | 0.769 | 0.815, 0.650, 0.765, 0.819, 0.694, 0.872 |

The mean of the original and the HPSS view ranks the disputed candidates better than the original on five songs of
six (september is the exception, -0.028), as the pilot found on crops; the HPSS view alone does not (three of six).

**v1.2** (09:16, run r1900): gaps-paper finished on every screen view, so its columns on V0s, V1, V3 and V4 joined
(40 columns; the mean is now over V0, V1, V2, V3, V4; V0s, the half-hop-delayed original with nothing removed, is the
control and stays out of the mean). gaps-paper's onset roll, disputed candidates:

| view | all | disputed | disputed per song (capo, tuning, standard, closer, september, boats) |
|---|---|---|---|
| V0 the recording | 0.959 | 0.760 | 0.803, 0.643, 0.719, 0.817, 0.721, 0.854 |
| V0s control (delayed, nothing removed) | 0.960 | 0.757 | 0.806, 0.639, 0.720, 0.818, 0.708, 0.852 |
| V1 psub-m2 | 0.962 | 0.771 | 0.797, 0.723, 0.738, 0.782, 0.711, 0.877 |
| V2 hpss-m1 | 0.957 | 0.749 | 0.797, 0.645, 0.750, 0.767, 0.668, 0.866 |
| V3 decaysub | 0.961 | 0.774 | 0.845, 0.622, 0.763, 0.830, 0.757, 0.827 |
| V4 psub-m1-6db | 0.962 | 0.767 | 0.803, 0.681, 0.732, 0.817, 0.700, 0.869 |
| mean of V0-V4 | 0.964 | 0.777 | 0.821, 0.669, 0.769, 0.828, 0.708, 0.865 |

The control moves the disputed AUC by -0.002 on the mean, so the views' gains are the cleaning, not the half-hop
shift. The mean of the five views beats the recording on five songs of six (september -0.013); no single view does
on every song.

## The columns, cands v2

PLACEHOLDER_V2

## Runs (gtr-run, lane notes2/C, 2 cores each)

PLACEHOLDER_RUNS

## Deviations from BUILD.md

PLACEHOLDER_DEV
