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
