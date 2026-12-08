# Round 2, lane R: worse recordings

Builder record, written 2026-12-08 16:15 UTC by R-prep. Numbers only. Binding: `../BUILD.md` ("Lane R: worse recordings",
"After the freeze", the lead's decisions and changes, Aaron's word of 14:40 UTC). Work folder
`/home/user/notes/runs/round2/R/`. Nothing of an h2-* song was listed, opened or run; the recipes were tested on
development audio only (boats, capo; the film window of standard). No note list was made or scored here.

## Part 1: the recipes, written before the freeze (R-prep)

**Status:** complete at 16:15 UTC. Recipes `R/recipes.json`, code `R/bin/degrade.py`, runner `R/bin/run_r.sh`, tests
`R/bin/test_r.py` (summary `R/out/test/summary.json`), film clips `R/bin/film_r.py` into `film/R/`. Marker
`markers/r-recipes`. Not tuned on any result: no copy was run through a tool or scored.

### Versions (the box)

| part | version |
|---|---|
| python (`/home/user/notes/envs/riley/bin/python -I`) | 3.11.18 |
| numpy / scipy / soundfile / libsndfile | 2.4.6 / 1.17.1 / 0.14.0 / 1.2.2 |
| ffmpeg (`/usr/bin/ffmpeg`) | 6.1.1-3ubuntu5 (BUILD names 6.1.1: the same release) |
| libmp3lame (`libmp3lame0`) | 3.100-6build1 |

### The recipes (`R/recipes.json`, as BUILD's table)

| id | core | recipe as made |
|---|---|---|
| R0 | yes | the original through the same read and write path (int16 read, PCM 16-bit write); mono: the song's own mono file through the same path |
| R1 | yes | float32 WAV -> ffmpeg libmp3lame CBR 64k, joint stereo, 2 ch, 44,100 Hz -> ffmpeg mp3float decode |
| R2 | | mean of channels -> resample_poly 1/2 (22,050 Hz) -> libmp3lame CBR 32k, mono -> decode -> resample_poly 2/1 -> the same signal on both channels |
| R3 | | resample_poly 160/441 (16 kHz) -> butter(4, [100, 7000], bandpass) sosfiltfilt -> resample_poly 441/160 |
| R4 | yes | resample_poly 80/441 (8 kHz) -> butter(4, [300, 3400], bandpass) sosfiltfilt -> PCM 16-bit -> ffmpeg pcm_mulaw (G.711) -> pcm_s16le -> resample_poly 441/80 |
| R5 | yes | impulse response: 1 at sample 0, zeros to sample 220 (5 ms), seeded Gaussian noise x exp(-6.91 t / 0.4), one-pole low-pass a = exp(-2 pi 8000 / 44100), tail scaled to DRR +3 dB, length 1.5 RT60; a different seed per channel; fftconvolve, cut to length, scaled to the input's peak |
| R6 | | the same, RT60 1.0 s, DRR -3 dB |
| R7 | yes | pink noise (1/f power from 20 Hz to 22,050 Hz, FFT-shaped seeded Gaussian), 20 dB below each channel's RMS over the song, independent per channel |
| R8 | | the same at 10 dB |
| R9 | yes | R5, then R7, then R1 (each stage with its own recipe's seed, float64 between stages) |

Seeds `numpy.random.default_rng(20261208 + n)`, per channel the generator's `spawn(2)` children. Every ffmpeg call:
`-nostdin -hide_banner -loglevel error -y -threads 1`, `-fflags +bitexact` on input and output, `-flags:a +bitexact` on
the coder, `-map_metadata -1` on encodes, no resampling or remixing inside ffmpeg. Output: stereo PCM 16-bit
(`floor(32768 x + 0.5)`, clipped to int16), the original's frame count; mono `floor((L + R) / 2 + 0.5)` of the written
channels (round 1's rule: equal to capo.mono.wav on 10,051,317 of 10,051,317 samples); `<out>.wav.json` with the
parameters, every step (ffmpeg arguments, MP3 and mu-law SHA-256, IR SHA-256, measured DRR and SNR, guard gains), the
lag, input and output SHA-256, versions. `degrade.py --verify <out>.wav.json` remakes a copy and compares.

**No time shift:** the lag is measured over the first 30 s on the channel mean, within +-0.5 s, by a cross-correlation
with the phase transform on Hann-windowed, mean-removed segments; a nonzero lag is trimmed (cut in front or zeros in
front), the copy cut or padded to length, the lag measured again on the written copy and required to be 0 (exit 1
otherwise). The plain cross-correlation's lag is recorded beside it.

### Tests on boats and capo (r2041, 2 cores, 228.5 s; every recipe run twice by the CLI)

| check | boats | capo |
|---|---|---|
| frames (stereo, mono) equal the original's, every recipe, both runs | 2,958,846: 10 of 10 | 10,051,317: 10 of 10 |
| the same SHA-256 twice (stereo and mono) | 10 of 10 | 10 of 10 |
| lag measured before the trim (phase transform) | 0 on 10 of 10 | 0 on 10 of 10 |
| lag after the trim | 0 on 20 of 20 | 0 on 20 of 20 |
| plain cross-correlation lag (information) | R5 1, R6 4, R9 1, others 0 | R9 1, others 0 |
| R0 samples equal the input, stereo / mono | yes / yes (files byte-identical too) | yes / yes (files not byte-identical, samples equal) |
| R1-R9 mono equals the rounded channel mean | 9 of 9 | 9 of 9 |
| MP3 decoded frames minus input frames (R1, R2, R9) | 0, 0, 0 | 0, 0, 0 |
| `--verify` remake (boats R9) | stereo and mono equal | |

Per copy (first run; SHA-256 first 12 hex; RMS dBFS input -> output; seconds a copy):

| song | id | stereo SHA-256 | mono SHA-256 | RMS dBFS | measured | clip guard gains | s |
|---|---|---|---|---|---|---|---|
| boats | R0 | 3d9bace14afa | 7cd121a4dedd | -17.825 -> -17.825 | | | 1.56 |
| boats | R1 | cd6fe2ec8181 | 87a62fc2ceae | -17.825 -> -18.268 | | | 2.68 |
| boats | R2 | f625eb54ae98 | b9d58e5b341c | -17.825 -> -18.264 | | | 2.26 |
| boats | R3 | 2417caa3aafa | 5c56611b449c | -17.825 -> -17.875 | | | 1.60 |
| boats | R4 | 7671ae435277 | 782a03a8c722 | -17.825 -> -22.090 | | | 1.92 |
| boats | R5 | f444ed5f34f6 | f5ffd2ca9422 | -17.825 -> -18.286 | DRR 3.0 / 3.0 dB, peak gain 0.6975 | | 2.31 |
| boats | R6 | 4841bd4d3e89 | 01123b30611a | -17.825 -> -18.156 | DRR -3.0 / -3.0 dB, peak gain 0.3940 | | 2.35 |
| boats | R7 | f9a25d975a1d | 0197a098edb5 | -17.825 -> -17.783 | SNR 20.0 / 20.0 dB | | 1.64 |
| boats | R8 | c1ba8df404cb | 599ef8e76de6 | -17.825 -> -17.400 | SNR 10.0 / 10.0 dB | | 2.10 |
| boats | R9 | 8c4773b85884 | 0b7f66499c15 | -17.825 -> -18.687 | DRR 3.0 dB, SNR 20.0 dB | | 3.97 |
| capo | R0 | 34b1e6536b48 | 9652131d938e | -14.234 -> -14.234 | | | 2.73 |
| capo | R1 | a56fe4040de0 | 81324cafa694 | -14.234 -> -16.802 | | final 0.7828 | 7.54 |
| capo | R2 | 0c603abd65e4 | a5620bbba13d | -14.234 -> -16.344 | | MP3 input 0.9471, final 0.8965 | 5.20 |
| capo | R3 | 79d4db2e6fbd | c5545977660a | -14.234 -> -16.487 | | final 0.8465 | 4.00 |
| capo | R4 | a04a6cfab719 | 6d9f2715cd73 | -14.234 -> -19.035 | | mu-law input 0.9329, final 0.9968 | 3.97 |
| capo | R5 | 83942e08dca4 | 5f61d87b7414 | -14.234 -> -17.436 | DRR 3.0 / 3.0 dB, peak gain 0.5249 | | 4.89 |
| capo | R6 | b85f92b68d8e | 2240646e1590 | -14.234 -> -16.543 | DRR -3.0 / -3.0 dB, peak gain 0.3264 | | 5.58 |
| capo | R7 | 8abea6182071 | 593ae701bae7 | -14.234 -> -14.686 | SNR 20.0 / 20.0 dB | final 0.9444 | 4.74 |
| capo | R8 | 7f0295b8141f | d1154679fd7f | -14.234 -> -15.245 | SNR 10.0 / 10.0 dB | final 0.8488 | 4.67 |
| capo | R9 | 77a52c8f8464 | 1598022ac22b | -14.234 -> -17.836 | DRR 3.0 dB, SNR 20.0 dB | | 12.04 |

The lag measurer on known shifts of boats copies (shifts 0, 1, -1, 1,105, -37, 300 samples): the phase transform finds
every shift exactly on R0, R4, R5 and R6 (24 of 24); the plain cross-correlation is off by 1 on R5 and by 4 on R6 (also
r2022, with -4,000 and 2 added, on R0, R2, R4, R5, R6: 40 of 40 exact).

Audio of the test copies was deleted after the checks; their JSONs stay in `R/out/test/<S>/<R>/{a,b}/`.

### Film (not scored)

`film/R/`: R0-R9 on standard 40-50 s (the recipe run on the 10 s window alone), stereo and mono 16-bit WAV with each
JSON, `assets.json`. Lag 0 before and after the trim on all 10. Made in r2041.

### Runs (lane notes2/R)

| run | cores | wall s | what |
|---|---|---|---|
| r2007 | 2 | 13.35 | first film clips with the plain cross-correlation as the rule (lags R5 -10, R6 -11, R9 -10 samples on the window): superseded |
| r2011 | 2 | 236.59 | tests v1: failed (capo R0 changed by the first clip guard, which scaled a -32,768 sample; the unwindowed phase transform missed shifts on boats R4) |
| r2022 | 2 | 32.55 | the measurer at known shifts after the fixes |
| r2041 | 2 | 228.54 | tests v2 (all pass) and the film clips |

Slot time 511 s (8.5 slot-minutes, budget 10).

### Deviations and choices where BUILD is silent

1. R0's mono is the song's own mono file, not the channel mean: boats.mono.wav differs from the rounded mean of boats.wav
   on 295,516 of 2,958,846 samples (by 1), so a channel mean would not reproduce the lists. R1-R9 use the rounded mean.
2. The lag rule measures with the phase transform on windowed segments, not the plain cross-correlation, which put the
   rooms' peak 1 to 11 samples off although their direct sound is at sample 0 by construction. The plain lag is
   recorded in each JSON.
3. A clip guard (not in BUILD): before a codec stage and before the write, a copy that would clip at 16 bits is scaled
   down as a whole just enough (gains above; none on boats; never on R0). Capo reaches full scale, so its R1, R2, R3,
   R4, R7 and R8 copies are 0.03 to 2.1 dB quieter rather than clipped.
4. R9 uses R5's impulse response and R7's noise (their own seeds), with no 16-bit write between stages.
5. R2 is written as stereo with both channels the decoded mono.
6. Pink noise is band-limited to 20 Hz and above; the SNR is per channel over the whole song.
7. The impulse response is 1.5 RT60 long (the envelope ends 90 dB down); its one-pole low-pass is causal on the tail
   only, so nothing appears before 5 ms (the zero-phase rule is kept for every filter on the audio).
8. Each copy's JSON is `<out wav>.json`.
9. `run_r.sh` calls the runner as `<runner> <slug> <song dir> <out dir>` (env `R_SLUG`, `R_RECIPE`, `R_SONG_DIR`,
   `R_OUT`); X's `run_heldout.sh` did not exist when this was written, so a runner with another signature needs a short
   adapter, recorded with the runs. Order: core recipes over every song first; a STOP line starting `all-` stops new
   copies; copy audio is deleted after its runner succeeds.

## Part 2: the runs on the held-out songs (r2-r-run, after the freeze)

Written 2026-12-08 20:55 UTC by the R runner. Numbers only: F1, P, R, counts and error kinds; no note, tab or audio
of any key (all three held-out keys are counts-only here). Every F1 is gtr-eval 0.12.1 `notes` (onset 50 ms, 50 cents,
one to one) through `shared/bin/score.sh`, lane `notes2/R`, fold `R/<recipe>`; error kinds by S0's `kinds.py`. Each
list was scored once, after every core list of every song existed; nothing was made, tuned or run again after a score
was seen. Work folder `/home/user/notes/runs/round2/R/` (not in git): copies' JSONs `R/out/<slug>/<R>/`, lists
`R/lists/<slug>/<R>/lists/`, all numbers in `R/out/scores.json`, marker `markers/r-runs`.

**Status:** the core set is complete: R0, R1, R4, R5, R7, R9 on h2-rise, h2-footprints and h2-hurt (18 copies; P0, P1
and the pick, which is P1 byte-identical, on each). The non-core R2, R3, R6 and R8 were not run: the weekly window is
near the 98 % line ("no extra runs"), and they would add about 80 slot-minutes. The STOP file was absent at every check
(run_r.sh before each copy, the adapter's stop check before each tool job, the scorer before scoring).

### Before running

- `X/frozen-rules-2.json` SHA-256 67f3acf9... (equal to origin/main's copy, commit cc7a2f08); `X/frozen/*` against
  `files_sha256`: **139 of 139 equal** at 18:54 UTC and again at 20:45 UTC (only `__pycache__` files unlisted).
- Lane R's frozen files: `degrade.py` 1150f8b6..., `recipes.json` 4b6327d7..., `run_r.sh` 123e869d...: the live
  `R/` copies and the `X/frozen/R/` copies equal `frozen-rules-2.json`. The chain ran `X/frozen/R/bin/run_r.sh`, which
  calls `R/bin/degrade.py` and `R/recipes.json` (equal). Every copy's JSON names both SHA-256 (checked by the scorer).
- The round-1 scripts outside `X/frozen/` on this path (`riley_post.py`, `mid2notes.py`, e1's `e1lib.py` and
  `fuse_decode.py`, e5's `filters.py`) equal their frozen copies in `code/r1/lib/`. The live `score.py`, `score.sh`,
  `kinds.py` and `r2lib.py` equal their frozen copies.

### Procedure: the runner adapter

`run_r.sh` calls its runner as `<runner> <slug> <song dir> <out dir>`; `run_heldout.sh` takes `<slug> <work>`, reads
its audio from `/home/user/gtv/songs/<slug>/` (its line 48) and also makes the views and P2-P5, which lane R does not
need: the pick is P1, whose parts are the five tools and round 1's fusion. So the adapter `R/bin/runner_p01.sh`
(SHA-256 0b5a8dcc...), as `run_r.sh`'s header and part 1's deviation 9 foresaw:

1. checks `run_heldout.sh` and `xheld.py` against `frozen-rules-2.json` and copies `HO/<slug>/setup.json` (the
   held-out record's tuning, capo, strings) into the work folder;
2. runs `run_heldout.sh`'s own lines 29-47 (settings, guard, Basic Pitch range), 49-50 and 54-68 (step 1: the five
   tools, round 1's commands), read from the frozen file, with three settings changed: `G` = the copy's folder in place
   of line 48, lane `notes2/R` (`XLANE`) and the label prefix "R <recipe>" (its `run()`, with the same stop check);
3. runs `xheld.py`'s stages `r1methods` and `collect`, as `run_heldout.sh`'s `st()`, through the HO glue's mirror
   wrapper (`HO/glue/mirror/bin/xheld.py`, the route the HO runner used; neither stage loads a patched file).

Basic Pitch's range came out as in the held-out runs: 89.8-1318.5 Hz (rise, footprints), 80.0-1046.5 Hz (hurt). The
chain `R/bin/chain_core.sh` (94a43d99...): R0 over the three songs, the R0 test, then R1, R4, R5, R7, R9, each recipe
over the three songs (h2-rise, h2-footprints, h2-hurt). Each copy's audio was deleted once its lists existed; its JSON
stays (`degrade.py --verify` remakes it). Disk 11 GB free at the end (lists and tool outputs 993 MB).

### The R0 test (the path): passed

R0's P0, P1 and pick are **byte-identical to the held-out lists on 3 of 3 songs** (h2-hurt first, alone, as the path
test; then h2-rise and h2-footprints). On h2-hurt all 12 list rows are equal, so are the five tools' note files; the
Riley rolls' arrays are equal (only the metadata string in the `.npz`, audio path and timings, differs). P0 SHA-256
cffe655c... / 4d1909bc... / 8b53fb28..., P1 dad548ca... / bc85afd5... / b6f1b962... (rise / footprints / hurt). So
R0's scores of record are the held-out ones (P0 e5416, e5459, e5479; P1 e5417, e5460, e5480; lane notes2/heldout),
not scored again.

### Runs (gtr-run, lane notes2/R, 2 cores each)

| copy | runs | slot-minutes |
|---|---|---|
| R0 h2-hurt (the path test) | r2222-r2229 | 4.28 |
| R0 h2-rise | r2230-r2238 (r2230 the first copy, see deviation 4) | 7.54 |
| R0 h2-footprints | r2239-r2246 | 6.41 |
| R1 rise / footprints / hurt | r2247-r2254 / r2255-r2262 / r2263-r2270 | 8.15 / 6.57 / 4.14 |
| R4 rise / footprints / hurt | r2271-r2278 / r2279-r2286 / r2287-r2294 | 7.63 / 6.60 / 4.28 |
| R5 rise / footprints / hurt | r2295-r2302 / r2303-r2310 / r2311-r2318 | 7.36 / 5.76 / 4.17 |
| R7 rise / footprints / hurt | r2319-r2326 / r2327-r2334 / r2335-r2342 | 8.14 / 6.76 / 4.26 |
| R9 rise / footprints / hurt | r2343-r2350 / r2351-r2358 / r2359-r2366 | 7.80 / 5.70 / 4.03 |
| scoring: 30 lists once (score.sh) | r2367 | 0.86 |

146 runs, all exit 0; **110.4 slot-minutes** (196.2 CPU minutes), wall 18:54-20:46 UTC. Eval ids **e5498-e5527**.
Each copy: degrade, fl, gaps, gaps-paper, Transkun, Basic Pitch, r1methods, collect.

### The drop table (F1; drop = minus R0)

| recipe | method | rise | footprints | hurt | mean | drop from R0 | P mean | R mean | invented | missed | eval ids (rise, footprints, hurt) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| R0 | P0 | 0.9410 | 0.9609 | 0.9382 | **0.9467** | +0.0000 | 0.9447 | 0.9488 | 73 | 66 | e5416, e5459, e5479 |
| R0 | P1 = the pick | 0.9367 | 0.9751 | 0.9431 | **0.9516** | +0.0000 | 0.9453 | 0.9581 | 77 | 57 | e5417, e5460, e5480 |
| R1 | P0 | 0.9374 | 0.9694 | 0.9422 | **0.9497** | +0.0030 | 0.9566 | 0.9430 | 60 | 75 | e5498, e5500, e5502 |
| R1 | P1 = the pick | 0.9402 | 0.9716 | 0.9504 | **0.9541** | +0.0024 | 0.9502 | 0.9581 | 68 | 58 | e5499, e5501, e5503 |
| R4 | P0 | 0.8752 | 0.9498 | 0.8938 | **0.9063** | -0.0404 | 0.9404 | 0.8759 | 74 | 173 | e5504, e5506, e5508 |
| R4 | P1 = the pick | 0.8740 | 0.9579 | 0.9009 | **0.9110** | -0.0407 | 0.9135 | 0.9096 | 123 | 127 | e5505, e5507, e5509 |
| R5 | P0 | 0.9335 | 0.9712 | 0.9353 | **0.9467** | +0.0000 | 0.9493 | 0.9441 | 69 | 75 | e5510, e5512, e5514 |
| R5 | P1 = the pick | 0.9287 | 0.9732 | 0.9279 | **0.9433** | -0.0084 | 0.9376 | 0.9492 | 90 | 66 | e5511, e5513, e5515 |
| R7 | P0 | 0.9348 | 0.9321 | 0.9054 | **0.9241** | -0.0226 | 0.9600 | 0.8916 | 55 | 124 | e5516, e5518, e5520 |
| R7 | P1 = the pick | 0.9328 | 0.9480 | 0.9193 | **0.9333** | -0.0183 | 0.9572 | 0.9112 | 61 | 105 | e5517, e5519, e5521 |
| R9 | P0 | 0.9259 | 0.9066 | 0.8896 | **0.9074** | -0.0393 | 0.9635 | 0.8586 | 49 | 161 | e5522, e5524, e5526 |
| R9 | P1 = the pick | 0.9203 | 0.9216 | 0.9060 | **0.9160** | -0.0357 | 0.9495 | 0.8864 | 76 | 128 | e5523, e5525, e5527 |

### Drop per song (F1 minus R0's)

| recipe | P0 rise | P0 footprints | P0 hurt | P1 rise | P1 footprints | P1 hurt |
|---|---|---|---|---|---|---|
| R1 | -0.0036 | +0.0085 | +0.0041 | +0.0034 | -0.0035 | +0.0073 |
| R4 | -0.0658 | -0.0110 | -0.0443 | -0.0627 | -0.0172 | -0.0422 |
| R5 | -0.0075 | +0.0104 | -0.0028 | -0.0080 | -0.0019 | -0.0152 |
| R7 | -0.0062 | -0.0288 | -0.0328 | -0.0039 | -0.0271 | -0.0239 |
| R9 | -0.0151 | -0.0542 | -0.0486 | -0.0164 | -0.0535 | -0.0372 |

### Invented and missed by kind (sums over the three songs; change against R0 in brackets)

| recipe | method | invented | inv timing | inv slap | inv ring | inv octave | inv other | missed | miss timing | miss slap | miss ring | miss tab | miss other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R0 | P0 | 73 | 11 | 25 | 17 | 7 | 13 | 66 | 11 | 21 | 2 | 6 | 26 |
| R0 | P1 | 77 | 13 | 27 | 14 | 10 | 13 | 57 | 13 | 20 | 1 | 4 | 19 |
| R1 | P0 | 60 (-13) | 11 (+0) | 24 (-1) | 13 (-4) | 5 (-2) | 7 (-6) | 75 (+9) | 11 (+0) | 22 (+1) | 2 (+0) | 5 (-1) | 35 (+9) |
| R1 | P1 | 68 (-9) | 11 (-2) | 26 (-1) | 17 (+3) | 6 (-4) | 8 (-5) | 58 (+1) | 11 (-2) | 20 (+0) | 2 (+1) | 4 (+0) | 21 (+2) |
| R4 | P0 | 74 (+1) | 7 (-4) | 18 (-7) | 28 (+11) | 16 (+9) | 5 (-8) | 173 (+107) | 7 (-4) | 50 (+29) | 1 (-1) | 9 (+3) | 106 (+80) |
| R4 | P1 | 123 (+46) | 17 (+4) | 24 (-3) | 33 (+19) | 34 (+24) | 15 (+2) | 127 (+70) | 17 (+4) | 39 (+19) | 1 (+0) | 5 (+1) | 65 (+46) |
| R5 | P0 | 69 (-4) | 11 (+0) | 23 (-2) | 17 (+0) | 10 (+3) | 8 (-5) | 75 (+9) | 11 (+0) | 26 (+5) | 2 (+0) | 7 (+1) | 29 (+3) |
| R5 | P1 | 90 (+13) | 12 (-1) | 35 (+8) | 19 (+5) | 14 (+4) | 10 (-3) | 66 (+9) | 12 (-1) | 21 (+1) | 2 (+1) | 7 (+3) | 24 (+5) |
| R7 | P0 | 55 (-18) | 10 (-1) | 28 (+3) | 12 (-5) | 2 (-5) | 3 (-10) | 124 (+58) | 10 (-1) | 24 (+3) | 2 (+0) | 18 (+12) | 70 (+44) |
| R7 | P1 | 61 (-16) | 9 (-4) | 28 (+1) | 12 (-2) | 7 (-3) | 5 (-8) | 105 (+48) | 9 (-4) | 24 (+4) | 2 (+1) | 13 (+9) | 57 (+38) |
| R9 | P0 | 49 (-24) | 6 (-5) | 26 (+1) | 11 (-6) | 3 (-4) | 3 (-10) | 161 (+95) | 6 (-5) | 32 (+11) | 3 (+1) | 22 (+16) | 98 (+72) |
| R9 | P1 | 76 (-1) | 7 (-6) | 42 (+15) | 16 (+2) | 7 (-3) | 4 (-9) | 128 (+71) | 7 (-6) | 22 (+2) | 3 (+2) | 17 (+13) | 79 (+60) |

### P and R per song

| recipe | method | rise P / R | footprints P / R | hurt P / R |
|---|---|---|---|---|
| R0 | P0 | 0.935 / 0.947 | 0.951 / 0.971 | 0.948 / 0.928 |
| R0 | P1 | 0.925 / 0.948 | 0.965 / 0.986 | 0.946 / 0.940 |
| R1 | P0 | 0.939 / 0.936 | 0.971 / 0.968 | 0.960 / 0.925 |
| R1 | P1 | 0.935 / 0.945 | 0.958 / 0.986 | 0.958 / 0.943 |
| R4 | P0 | 0.922 / 0.833 | 0.946 / 0.953 | 0.953 / 0.842 |
| R4 | P1 | 0.870 / 0.878 | 0.935 / 0.982 | 0.936 / 0.869 |
| R5 | P0 | 0.934 / 0.933 | 0.971 / 0.971 | 0.942 / 0.928 |
| R5 | P1 | 0.911 / 0.947 | 0.968 / 0.978 | 0.934 / 0.922 |
| R7 | P0 | 0.940 / 0.930 | 0.980 / 0.888 | 0.960 / 0.857 |
| R7 | P1 | 0.933 / 0.933 | 0.981 / 0.917 | 0.958 / 0.884 |
| R9 | P0 | 0.945 / 0.908 | 0.987 / 0.838 | 0.959 / 0.830 |
| R9 | P1 | 0.911 / 0.930 | 0.984 / 0.867 | 0.954 / 0.863 |


### The headline: how much the pick drops

- **The pick (P1, fusion+filters): 0.9516 on the held-out copies as they are (R0); 0.9315 on average over the five
  worse copies (R1, R4, R5, R7, R9), a mean drop of 0.0201.** MP3 at 64 kbps costs nothing (0.9541, +0.0024); a small
  room costs 0.0084 (0.9433); pink noise at 20 dB SNR 0.0183 (0.9333); a phone video (room, noise, MP3) 0.0357
  (0.9160); a narrowband phone line 0.0407 (0.9110), the worst.
- **P0 (vote5+filters) drops about as much:** 0.9467 on R0, 0.9268 over the five (mean drop 0.0198): MP3 +0.0030, room
  0.0000, noise -0.0226, phone video -0.0393, phone line -0.0404. The pick stays ahead of P0 on four of five (by 0.0044
  to 0.0093); in the small room P0 is ahead by 0.0034.
- **Worst song per recipe (P1):** the phone line hurts h2-rise most (-0.0627); noise and the phone video hurt
  h2-footprints most (-0.0271, -0.0535); h2-hurt loses 0.0422 on the phone line (its phone-line copy is 9.5 dB
  quieter than the original, against 3.9 and 2.7 dB for the other two).

### Which kind of error grows

- **Missed notes, nearly everywhere.** Recall carries the drop: for the pick, R falls 0.0485 (phone line), 0.0469
  (noise), 0.0717 (phone video), while P moves -0.0318, +0.0118, +0.0042. The growth is in kinds.py's "other" misses
  (not timing, slap, ring or tab): the pick +46 (phone line), +38 (noise), +60 (phone video) over R0's 19; then
  "tab" misses +9 (noise) and +13 (phone video) over R0's 4, and slap misses +19 on the phone line.
- **Invented notes grow only on the phone line and in the room.** Phone line: the pick invents +46 (octave +24, ring
  +19); P0 only +1. Small room: the pick invents +13 (slap +8, ring +5,
  octave +4), P0 -4; this is where P0 catches up. Under noise and the phone video both invent fewer notes (the pick -16
  and -1; P0 -18 and -24), though the pick's invented slaps grow +15 on the phone video.
- **MP3 64 kbps:** no kind grows by more than +9 (P0's "other" misses); the pick invents 9 fewer and misses 1 more.

### The copies (stereo and mono SHA-256 first 12 hex; lag before the trim (phase transform / plain); RMS dBFS)

| song | id | stereo SHA-256 | mono SHA-256 | lag | lag after | RMS in -> out | clip guard gains | s |
|---|---|---|---|---|---|---|---|---|
| rise | R0 | 879b5ca91da5 | 331556b96d30 | 0 / 0 | 0 | -15.294 -> -15.294 |  | 2.73 |
| footprints | R0 | ad9a2b1c5ae7 | d5ed9fababb5 | 0 / 0 | 0 | -16.000 -> -16.000 |  | 1.73 |
| hurt | R0 | 54b2e4696b8c | 937f1cf1a881 | 0 / 0 | 0 | -19.013 -> -19.013 |  | 2.19 |
| rise | R1 | ebfb14a8bc5c | d0653e534b63 | 0 / 0 | 0 | -15.294 -> -15.739 |  | 7.26 |
| footprints | R1 | 94b8a83d94e3 | ffbe8d0a0737 | 0 / 0 | 0 | -16.000 -> -16.444 |  | 5.52 |
| hurt | R1 | d426bd6cfe7e | ccb1f4af8f66 | 0 / 0 | 0 | -19.013 -> -19.457 |  | 3.39 |
| rise | R4 | 675a2f41faf7 | 07fa60d471dd | 0 / 0 | 0 | -15.294 -> -19.222 |  | 2.69 |
| footprints | R4 | 92442e11cd54 | da7572538697 | 0 / 0 | 0 | -16.000 -> -18.651 |  | 2.58 |
| hurt | R4 | cefcb2b542ac | ce2266ec6499 | 0 / 0 | 0 | -19.013 -> -28.527 |  | 2.55 |
| rise | R5 | 9bb52959864f | a54bcc7ff331 | 0 / 0 | 0 | -15.294 -> -17.336 |  | 4.47 |
| footprints | R5 | a81591634c9e | 8693a133fe59 | 0 / 3 | 0 | -16.000 -> -18.377 |  | 3.88 |
| hurt | R5 | b0739bcdb906 | b911530c207f | 0 / 2 | 0 | -19.013 -> -20.601 |  | 2.77 |
| rise | R7 | 7db28de466ce | 4115c0fe1db1 | 0 / 0 | 0 | -15.294 -> -15.251 |  | 4.17 |
| footprints | R7 | e7ef2a1e151e | 6606b4192e41 | 0 / 0 | 0 | -16.000 -> -15.957 |  | 3.74 |
| hurt | R7 | 6b27dff99356 | 8971472f56d6 | 0 / 0 | 0 | -19.013 -> -18.970 |  | 2.66 |
| rise | R9 | 9a0377ed4f8b | 26ccb93f12f4 | 0 / 0 | 0 | -15.294 -> -17.741 |  | 10.23 |
| footprints | R9 | 4484f7700926 | 4f7c7af97710 | 0 / 3 | 0 | -16.000 -> -18.783 |  | 7.38 |
| hurt | R9 | b2231634e5fa | 12535f991dab | 0 / 2 | 0 | -19.013 -> -21.004 |  | 5.11 |

All 18 copies: lag 0 samples before the trim (phase transform) and after it, frame counts equal (stereo and mono), no
clip guard acted (every gain 1.0). R5 and R9: DRR measured 3.0 / 3.0 dB, peak gains 0.5634 / 0.4747 / 0.6391 (rise /
footprints / hurt). R7 and R9: SNR measured 20.0 / 20.0 dB on every song. The plain cross-correlation's lag
(information only) is 3 and 2 samples on footprints and hurt for R5 and R9, 0 elsewhere, as on boats in part 1.

### Deviations and choices

1. **The runner adapter** (procedure above): `run_heldout.sh` cannot read a copy (its audio folder is fixed) and makes
   more than lane R needs, so its own lines run from the frozen file with the copy's folder, lane and label set
   differently, and `xheld.py`'s two stages run through the HO glue. No method, setting, threshold or recipe changes;
   the R0 test shows the path is exact.
2. **What runs:** P0, P1 and the pick only; BUILD's "the pick and its parts without Opus" is the five tools and
   fusion+filters, since the pick is P1. No views, no P2-P5, no Opus. Round 1's other rows (fl, gaps, gaps-paper,
   Transkun, Basic Pitch, vote3 and gate, each +filters) come out of the same `collect` stage and sit beside the lists,
   **unscored** (not asked; no extra runs).
3. **R0 not scored again:** its lists are the held-out lists (same SHA-256), so their scores of record stand.
4. **One stopped launch:** the chain's first launch (18:59 UTC) was stopped by the runner 10 s into R0 h2-rise's fl run,
   to relaunch it detached from the agent tool's 2-hour limit. That run left no ledger line and no output; the copy
   made in r2230 was made again in r2231 (the JSON kept is r2231's; R0's lists then passed the byte test). Log
   `R/logs/chain_core.killed-1859.log`.
5. **Non-core recipes not run** (R2, R3, R6, R8): the window, as the brief expected. `run_r.sh` resumes them as is
   (`R2 R3 R6 R8`, the done copies skip) if the directing session wants them after the reset.
6. The means are plain means of the three songs' F1 (as the held-out record); P and R means likewise; invented and
   missed are sums over the three songs.

### Files (SHA-256 first 16 hex)

| file | SHA-256 |
|---|---|
| `R/out/scores.json` (every row, drops, kinds) | d93648bf5836dbc6 |
| `R/out/check.json` (the freeze, copies, lists, the R0 test) | 11650e3713869931 |
| `R/out/cli.json` (the 30 score lines) | e3b9e816170018f4 |
| `R/out/runs.json` (the 146 ledger lines) | cdabd0d6b497042f |
| `R/logs/run_r.jsonl` (one line per copy) | 957b66888e3f5d62 |
| `R/bin/runner_p01.sh` (the adapter) | 0b5a8dccad3adac6 |
| `R/bin/chain_core.sh` (the chain) | 94a43d999f101bf5 |
| `R/bin/score_r.py` (check, cli, table; key side) | a9703acc29139a70 |
| `R/bin/r_report.py` (runs, marker, tables) | dce2c37aa415cf18 |
| `markers/r-runs` (54 lists with SHA-256 and eval ids, 18 copies' JSONs) | 05708ad6f734a901 |
