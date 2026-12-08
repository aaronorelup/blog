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

PLACEHOLDER_V1

## The columns, cands v2

PLACEHOLDER_V2

## Runs (gtr-run, lane notes2/C, 2 cores each)

PLACEHOLDER_RUNS

## Deviations from BUILD.md

PLACEHOLDER_DEV
