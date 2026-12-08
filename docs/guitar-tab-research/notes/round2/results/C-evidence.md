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
within 2 semitones of each note's median over partials 1-3; inside the played range the song median where there are
fewer than 3, outside it the nearer end's value, so every pitch 0-127 has one since ring v1.1);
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
unchanged (re-checked, passed at 08:03). The same run found gaps-paper on V2 complete on all six songs and added its
columns (26 in all).

| column (v1.1) | all | disputed | disputed per song |
|---|---|---|---|
| `c_on_gaps-paper@V0` | 0.959 | 0.760 | 0.803, 0.643, 0.719, 0.817, 0.721, 0.854 |
| `c_on_gaps-paper@V2` | 0.957 | 0.749 | 0.797, 0.645, 0.750, 0.767, 0.668, 0.866 |
| `c_on_gaps-paper@mean` (V0 + V2) | 0.962 | 0.769 | 0.815, 0.650, 0.765, 0.819, 0.694, 0.872 |

The mean of the original and the HPSS view ranks the disputed candidates better than the original on five songs of
six (september is the exception, -0.028), as the pilot found on crops; the HPSS view alone does not (three of six).

**v1.2** (09:16, run r1900): gaps-paper finished on every screen view, so its columns on V0s, V1, V3 and V4 joined
(39 columns; the mean is now over V0, V1, V2, V3, V4; V0s, the half-hop-delayed original with nothing removed, is the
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

Marker `c-cols-v2` at 10:33 UTC (due 11:30), run r1926, three minutes after `cands-v2` (8,615 rows: 1,955 / 1,373 /
1,657 / 2,229 / 849 / 552). Every tool@view pair complete on all six songs at 10:31: the five tools on V0; gaps and
gaps-paper on V0s, V1, V2, V3, V4; Basic Pitch on V1-V4. 64 `c_` columns: `c_has` for every pair, `c_on` and `c_fr` for
the Riley pairs, per-tool view means (V0 and the cleaned views V1-V4; V0s is the control and stays out), `c_on_<t>@V1-V0`
and `@mean-V0` for gaps and gaps-paper, and the audio columns of v1. The 7,335 v1 rows took their audio columns from
the cache of r1818 (the code is unchanged since v1.1); 1,280 new rows were computed. The v1 rows of v2 rebuild the v1.2
file byte for byte (`C/out/<S>/C.v1.2.csv`, SHA-256 equal to marker `c-cols-v1` v1.2). fl on V3 and V4 and the Demucs
view V5 had not run by then.

What the v2 columns know (the disputed set is v1's: new rows have n5 = 0):

| column | all | disputed | disputed per song (capo, tuning, standard, closer, september, boats) |
|---|---|---|---|
| `c_on_gaps@V0` | 0.961 | 0.792 | 0.788, 0.684, 0.810, 0.703, 0.908, 0.860 |
| `c_on_gaps@mean` (V0-V4) | 0.965 | 0.804 | 0.808, 0.712, 0.836, 0.711, 0.918, 0.841 |
| `c_on_gaps-paper@V0` | 0.965 | 0.760 | 0.803, 0.643, 0.719, 0.817, 0.721, 0.854 |
| `c_on_gaps-paper@mean` (V0-V4) | 0.969 | 0.777 | 0.821, 0.669, 0.769, 0.828, 0.708, 0.865 |
| `c_has_bp@V0` | 0.684 | 0.447 | 0.522, 0.564, 0.462, 0.500, 0.358, 0.278 |
| `c_has_bp@mean` (V0-V4) | 0.808 | 0.516 | 0.618, 0.621, 0.554, 0.569, 0.439, 0.297 |
| `c_on_gaps-paper@V1-V0` | 0.726 | 0.582 | 0.499, 0.695, 0.631, 0.470, 0.598, 0.599 |
| `c_on_gaps@V1-V0` | 0.463 | 0.456 | 0.453, 0.524, 0.530, 0.462, 0.356, 0.411 |

The view means of both GAPS checkpoints rank the disputed candidates better than the recording alone on five songs of
six each (gaps: not boats, -0.019; gaps-paper: not september, -0.013). "gaps-paper's roll rises when the percussive
part goes" (V1 minus V0) is evidence on four songs of six (0.58 mean), as the pilot found on crops (0.63-0.83); for
gaps it is not. Basic Pitch's presence on the views carries more than on the recording (0.52 against 0.45), little
either way.

**v2.1** (10:58, run r1946): fl finished on V3 and V4 on all six songs, so its columns joined (74 `c_` columns); every
one of v2's 64 columns is unchanged cell for cell. fl's onset roll on the disputed candidates: V0 0.728, V3 0.743, V4
0.730, mean 0.739; **its rise from the recording to the mean of its views (`c_on_fl@mean-V0`) is 0.62 on every song
(0.605 to 0.633)**, the steadiest single piece of lane C's evidence. The Demucs view V5 had not run by then and is in
no column file.

## Runs (gtr-run, lane notes2/C)

| run | what | cores | wall s |
|---|---|---|---|
| r1795 | test: ring model fit, standard (scratch) | 2 (slot) | 5.3 |
| r1802 | test: columns on lane J's pilot candidates, standard and boats (scratch) | 2 (slot) | 49.0 |
| r1808 | ringsub v2 crop check: resynth on three songs, gaps-paper on three 60 s crops | 2 (slot) | 292.1 |
| r1812 | test: HPSS around each candidate equals the whole-song HPSS (boats, max difference 0.0) | 2 (slot) | 23.0 |
| r1818 | `C.csv` on cands v1, six songs (ring model, percussive share, V0 columns) | 2 (slot) | 182.8 |
| r1831, r1832 | film: ring taken away and left, capo 30-40 and standard 40-50 | none (light) | 15.0, 10.8 |
| r1842, r1845 | v1 sidecars with the exact column meanings (`C.csv` byte-identical) | none (light, cached) | 35.2, 41.3 |
| r1852 | v1.1: `pitch_tau_s` filled; gaps-paper@V2 columns | none (light, cached) | 42.0 |
| r1900 | v1.2: gaps-paper on V0s, V1, V3, V4 | none (light, cached) | 42.2 |
| r1926 | v2 on cands v2 | none (light, cached) | 83.3 |
| r1946 | v2.1: fl on V3, V4 | none (light, cached) | 37.4 |

Slot time 552 s (9.2 slot-minutes) of the 15 budgeted; the light runs without a slot 308 s more. A queued rewrite
waited 22 minutes for a slot and was stopped before it started; it ran as r1842 without one. The checker's jobs are
its own.

## For the consumers

- Lane J (G4) and lane O: `cands/<S>/C.csv` is v2.1 on cands v2 (checked 11:00). v2's 64 columns are inside it
  unchanged; v1.2 on cands v1 is kept as `C/out/<S>/C.v1.2.csv`.
- Lane H (H3): `C/out/<S>/ringmodel.npz` of ring v1.1 (checked 08:03); `pitch_tau_s` and `ring.decay_per_frame`.
- V5 (Demucs) was still running at 11:20 and is in no column file. `evidence.py` adds it in about a minute (audio
  columns cached) once `c-v5` is out, if the directing session wants it; that would be a v2.2 and needs its check.

## Deviations from BUILD.md

- **Envelope of the decay fit:** moving median then running minimum, not the moving median alone (above; key-free,
  fixed before any score). Bins that fit no decay take their note's median tau.
- **Ring cuts and the candidate's own twin:** for a candidate's numbers, a ring cut within 50 ms of its onset by a note
  of the candidate's own pitch is treated as not cut, so a candidate's ring columns do not depend on whether the vote
  kept it. Not in the design; needed for the columns to mean the same for kept and dropped candidates.
- **Extra columns:** the pass 1 versions (`_p1`) beside pass 2's, and `c_attack_raw_db` (the control); `c_ghost_of`
  is -1 for "none" (an empty cell means missing in the column-file format).
- **Columns added as the screen landed:** v1 at 07:51 with the original's columns only (no view was complete on six
  songs), v1.1 and v1.2 as gaps-paper's views completed, v2 at 10:33 with every pair complete then, v2.1 at 10:58
  with fl's views. Each rewrite was re-checked and passed (v2.1 at 11:00).
- **No V6:** the crop check failed its condition (above).
