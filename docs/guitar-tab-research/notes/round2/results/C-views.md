# Round 2, unit C-A: the cleaned views and the screen (lane C)

Builder record, written 2026-12-08 11:49 UTC. Numbers only. Design: `../design-C.md` (C1, C6); binding: `../BUILD.md` (C-A row, the lead's decision 1). Work folder `/home/user/notes/runs/round2/C/` (`bin/`, `views/<S>/<V>.json` recipes, `logs/`, `out/`); tool outputs `/home/user/notes/runs/round2/tools/<S>/<view>/<tool>/` (notes.csv, float16 rolls `<S>.npz` for the Riley models, source.json). Every score below is gtr-eval 0.12.1 `notes` through `shared/bin/score.sh` (lane C, method `<tool>@<view>`, fold `screen`), eval ids in the last column. Nothing of an h2-* song was opened, listed or run.

**Status:** complete at 11:49 UTC: views V0s and V1-V5 of the six songs; the screen (96 tool outputs on V0s and V1-V4) and gaps-paper and gaps on V5 (12 more); markers c-views (07:11), c-screen (v1-partial 10:13, v2 10:58, v3 11:49 with V5 in the option lists), c-v5 (11:49)

## The views

| id | view | recipe | made by |
|---|---|---|---|
| V0 | the original | round 1's tool outputs, linked in `tools/<S>/V0/` | round 1 |
| V0s | the original delayed by 256 samples (zeros in front, nothing cut, the same 16-bit samples); every onset and offset of a tool run on it shifted back by 256 / 44,100 s; the rolls' `frame_times` put on the original's axis (the lead's decision 1: a cleaning-free control) | `views.py` | r1789, r1797 |
| V1 | psub-m2: X (1 - M_p), librosa HPSS percussive soft mask, kernel 31, power 2, margin (1, 2), STFT 2048 / hop 512 | `views.py` | r1789, r1797 |
| V2 | hpss-m1: the same with margin 1 (the HPSS harmonic part) | `views.py` | r1789, r1797 |
| V3 | decaysub: per bin, the ring predicted from 3 frames back (decaying peak hold, 1.2 s at 100 Hz falling as f^-0.6, within 0.1-2.5 s) pushed down to -10 dB, STFT 4096 / hop 441 | `views.py` | r1789, r1797 |
| V4 | psub-m1-6db: X (1 - 0.5 M_p), margin 1 | `views.py` | r1789, r1797 |
| V5 | demucs-nodrums: the recording minus htdemucs_6s's drums stem (demucs 4.1.0, `--shifts 0`, `--float32`, 2 threads; weights `adefossez/HTDemucs-6s` `5c90dfd2.safetensors` at revision 3c5ee475, SHA-256 `d2a1745f0744721f...`, run offline, in each recipe) | `views_demucs.py` | r1950, capo r1971 |

The gain is computed on the mono recording and applied to each channel (mono view float32, stereo PCM 24-bit; V0s keeps 16-bit). Each recipe `C/views/<S>/<V>.json` holds the parameters, the script's SHA-256 and the SHA-256 of input and output; `verify_view.py <recipe>` remakes a view and compares (a float WAV up to its PEAK chunk's write time, see the notes). View audio is deleted after its last tool ran; only the recipes are left in `C/views/`.

Check against the pilot: `views.py`'s code on the pilot crop reproduces the pilot's hpss-m1 crop to 2.4e-7 (max abs). A whole-song HPSS view equals a crop only when the crop starts on the 512-sample hop grid (then max abs diff 0 one second in from the edges); the pilot crops (40, 70, 25 s) start off the grid, so V1, V2 and V4 differ from them by about -32 dB RMS (standard, V2). V3 (hop 441, on the grid) equals the pilot's decaysub crops exactly from 5-10 s after the crop start.

## Each tool alone on each view (six songs)


**gaps-paper** (each tool alone, no filters; change against V0 in brackets)

| view | capo | tuning | standard | closer | september | boats | mean (6) | steel | nylon | invented / missed (6 songs) | invented slap, ring, octave | missed slap | eval ids |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| V0 original | 0.9536 | 0.8217 | 0.8955 | 0.8812 | 0.9626 | 0.9420 | 0.9094 | 0.9101 | 0.9087 | 344 / 418 | 142, 70, 49 | 127 | e3807 e3808 e3809 e3810 e3811 e3812 |
| V2 hpss-m1 | 0.9007 (-0.0529) | 0.8237 (+0.0021) | 0.8981 (+0.0026) | 0.8607 (-0.0205) | 0.9487 (-0.0140) | 0.9310 (-0.0110) | 0.8938 (-0.0156) | 0.8865 | 0.9011 | 422 / 485 | 215, 64, 43 | 116 | e3934 e3935 e3936 e4057 e4058 e3813 |
| V1 psub-m2 | 0.8912 (-0.0624) | 0.8399 (+0.0182) | 0.9044 (+0.0089) | 0.8713 (-0.0099) | 0.9567 (-0.0059) | 0.9451 (+0.0031) | 0.9014 (-0.0080) | 0.8889 | 0.9139 | 517 / 366 | 292, 66, 47 | 84 | e4059 e4066 e4067 e4068 e4069 e4070 |
| V0s original delayed 256 samples (control) | 0.9535 (-0.0001) | 0.8203 (-0.0014) | 0.8938 (-0.0017) | 0.8818 (+0.0006) | 0.9614 (-0.0012) | 0.9443 (+0.0024) | 0.9092 (-0.0002) | 0.9097 | 0.9087 | 347 / 418 | 142, 70, 50 | 130 | e4093 e4094 e4095 e4097 e4100 e4101 |
| V3 decaysub | 0.9531 (-0.0005) | 0.8088 (-0.0129) | 0.8952 (-0.0003) | 0.8868 (+0.0056) | 0.9603 (-0.0023) | 0.9283 (-0.0137) | 0.9054 (-0.0040) | 0.9117 | 0.8991 | 285 / 475 | 102, 57, 33 | 158 | e4219 e4220 e4221 e4222 e4223 e4224 |
| V4 psub-m1-6db | 0.9287 (-0.0249) | 0.8343 (+0.0126) | 0.9009 (+0.0054) | 0.8789 (-0.0023) | 0.9639 (+0.0013) | 0.9446 (+0.0026) | 0.9085 (-0.0009) | 0.9028 | 0.9143 | 415 / 380 | 222, 58, 48 | 94 | e4234 e4235 e4237 e4240 e4241 e4242 |
| V5 demucs-nodrums | 0.9444 (-0.0092) | 0.8217 (+0.0000) | 0.8958 (+0.0003) | 0.8824 (+0.0012) | 0.9626 (+0.0000) | 0.9399 (-0.0021) | 0.9078 (-0.0016) | 0.9075 | 0.9080 | 370 / 408 | 166, 70, 50 | 118 | e5055 e5056 e5057 e5058 e5059 e5060 |

**gaps** (each tool alone, no filters; change against V0 in brackets)

| view | capo | tuning | standard | closer | september | boats | mean (6) | steel | nylon | invented / missed (6 songs) | invented slap, ring, octave | missed slap | eval ids |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| V0 original | 0.9189 | 0.8299 | 0.8787 | 0.8368 | 0.9653 | 0.9396 | 0.8949 | 0.8781 | 0.9116 | 493 / 452 | 199, 105, 55 | 164 | e3814 e3815 e3816 e3817 e3818 e3819 |
| V2 hpss-m1 | 0.9044 (-0.0145) | 0.8283 (-0.0015) | 0.8860 (+0.0072) | 0.8314 (-0.0054) | 0.9554 (-0.0099) | 0.9330 (-0.0066) | 0.8897 (-0.0051) | 0.8739 | 0.9056 | 503 / 480 | 254, 89, 52 | 123 | e4263 e4264 e4265 e4266 e4267 e4268 |
| V1 psub-m2 | 0.9050 (-0.0138) | 0.8360 (+0.0061) | 0.8890 (+0.0103) | 0.8336 (-0.0032) | 0.9617 (-0.0035) | 0.9401 (+0.0005) | 0.8943 (-0.0006) | 0.8759 | 0.9126 | 587 / 391 | 308, 101, 57 | 101 | e4269 e4270 e4271 e4272 e4273 e4274 |
| V0s original delayed 256 samples (control) | 0.9205 (+0.0016) | 0.8296 (-0.0003) | 0.8789 (+0.0002) | 0.8345 (-0.0023) | 0.9641 (-0.0012) | 0.9396 (+0.0000) | 0.8945 (-0.0003) | 0.8780 | 0.9111 | 496 / 453 | 201, 105, 58 | 163 | e4275 e4276 e4277 e4278 e4279 e4280 |
| V3 decaysub | 0.9366 (+0.0178) | 0.8308 (+0.0010) | 0.8519 (-0.0268) | 0.8112 (-0.0256) | 0.9628 (-0.0025) | 0.9234 (-0.0162) | 0.8861 (-0.0087) | 0.8666 | 0.9057 | 356 / 616 | 126, 80, 50 | 268 | e4413 e4414 e4415 e4416 e4417 e4418 |
| V4 psub-m1-6db | 0.9287 (+0.0098) | 0.8337 (+0.0039) | 0.8975 (+0.0188) | 0.8428 (+0.0060) | 0.9664 (+0.0012) | 0.9396 (+0.0000) | 0.9015 (+0.0066) | 0.8897 | 0.9133 | 471 / 416 | 211, 97, 58 | 130 | e4503 e4504 e4505 e4506 e4507 e4508 |
| V5 demucs-nodrums | 0.9273 (+0.0085) | 0.8299 (+0.0000) | 0.8817 (+0.0030) | 0.8371 (+0.0003) | 0.9653 (+0.0000) | 0.9396 (+0.0000) | 0.8968 (+0.0020) | 0.8820 | 0.9116 | 482 / 444 | 201, 101, 53 | 155 | e5177 e5178 e5179 e5180 e5181 e5182 |

**bp** (each tool alone, no filters; change against V0 in brackets)

| view | capo | tuning | standard | closer | september | boats | mean (6) | steel | nylon | invented / missed (6 songs) | invented slap, ring, octave | missed slap | eval ids |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| V0 original | 0.7087 | 0.6275 | 0.6636 | 0.7429 | 0.7029 | 0.6623 | 0.6846 | 0.7050 | 0.6642 | 2333 / 597 | 473, 852, 541 | 105 | e3820 e3821 e3822 e3823 e3824 e3825 |
| V1 psub-m2 | 0.7719 (+0.0633) | 0.6415 (+0.0141) | 0.6722 (+0.0086) | 0.7692 (+0.0263) | 0.7683 (+0.0654) | 0.6689 (+0.0066) | 0.7153 (+0.0307) | 0.7378 | 0.6929 | 1928 / 590 | 359, 597, 529 | 102 | e4509 e4510 e4511 e4512 e4513 e4514 |
| V2 hpss-m1 | 0.7957 (+0.0870) | 0.6265 (-0.0009) | 0.6791 (+0.0155) | 0.7818 (+0.0389) | 0.7510 (+0.0482) | 0.6780 (+0.0158) | 0.7187 (+0.0341) | 0.7522 | 0.6852 | 1745 / 653 | 269, 468, 589 | 121 | e4515 e4516 e4517 e4518 e4519 e4520 |
| V3 decaysub | 0.7129 (+0.0042) | 0.6445 (+0.0170) | 0.6866 (+0.0230) | 0.7613 (+0.0184) | 0.7316 (+0.0287) | 0.7023 (+0.0400) | 0.7065 (+0.0219) | 0.7203 | 0.6928 | 2135 / 571 | 480, 725, 508 | 104 | e4521 e4522 e4523 e4524 e4525 e4526 |
| V4 psub-m1-6db | 0.7353 (+0.0266) | 0.6396 (+0.0121) | 0.6835 (+0.0199) | 0.7697 (+0.0269) | 0.7453 (+0.0424) | 0.6545 (-0.0077) | 0.7047 (+0.0200) | 0.7295 | 0.6798 | 2069 / 577 | 407, 704, 545 | 109 | e4527 e4528 e4530 e4533 e4535 e4538 |

**fl** (each tool alone, no filters; change against V0 in brackets)

| view | capo | tuning | standard | closer | september | boats | mean (6) | steel | nylon | invented / missed (6 songs) | invented slap, ring, octave | missed slap | eval ids |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| V0 original | 0.9199 | 0.7976 | 0.8917 | 0.8598 | 0.9594 | 0.8967 | 0.8875 | 0.8905 | 0.8846 | 554 / 393 | 258, 111, 45 | 86 | e3826 e3827 e3828 e3829 e3830 e3831 |
| V3 decaysub | 0.9406 (+0.0207) | 0.7948 (-0.0028) | 0.8951 (+0.0034) | 0.8698 (+0.0100) | 0.9560 (-0.0034) | 0.9071 (+0.0104) | 0.8939 (+0.0064) | 0.9018 | 0.8860 | 384 / 473 | 175, 64, 41 | 113 | e4569 e4570 e4571 e4572 e4573 e4574 |
| V4 psub-m1-6db | 0.9188 (-0.0011) | 0.7993 (+0.0017) | 0.8876 (-0.0041) | 0.8586 (-0.0012) | 0.9548 (-0.0047) | 0.8921 (-0.0046) | 0.8852 (-0.0023) | 0.8883 | 0.8821 | 560 / 401 | 274, 103, 47 | 83 | e4575 e4576 e4577 e4578 e4579 e4580 |

**transkun** (each tool alone, no filters; change against V0 in brackets)

| view | capo | tuning | standard | closer | september | boats | mean (6) | steel | nylon | invented / missed (6 songs) | invented slap, ring, octave | missed slap | eval ids |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| V0 original | 0.8959 | 0.7849 | 0.8659 | 0.8200 | 0.8710 | 0.8577 | 0.8492 | 0.8606 | 0.8379 | 545 / 646 | 85, 162, 120 | 225 | e3832 e3833 e3834 e3835 e3836 e3837 |

**Option lists** (exactly the views each tool was run on for all six songs, V0 first):

- gaps-paper: V0, V2, V1, V0s, V3, V4, V5
- gaps: V0, V2, V1, V0s, V3, V4, V5
- bp: V0, V1, V2, V3, V4
- fl: V0, V3, V4
- transkun: V0


## Against the control V0s (gaps-paper and gaps, the tools run on V0s)

Six-song mean F1 of each view minus V0s's, and the songs (of six) on which the view beats V0s. Each tool alone; inside the vote is C-C's question.

| tool | view | mean minus V0s | songs above V0s |
|---|---|---|---|
| gaps-paper | V0 | +0.0002 | 4 (capo, tuning, standard, september) |
| gaps-paper | V2 | -0.0154 | 2 (tuning, standard) |
| gaps-paper | V1 | -0.0078 | 3 (tuning, standard, boats) |
| gaps-paper | V3 | -0.0038 | 2 (standard, closer) |
| gaps-paper | V4 | -0.0007 | 4 (tuning, standard, september, boats) |
| gaps-paper | V5 | -0.0014 | 4 (tuning, standard, closer, september) |
| gaps | V0 | +0.0003 | 3 (tuning, closer, september) |
| gaps | V2 | -0.0048 | 1 (standard) |
| gaps | V1 | -0.0003 | 3 (tuning, standard, boats) |
| gaps | V3 | -0.0084 | 2 (capo, tuning) |
| gaps | V4 | +0.0069 | 5 (capo, tuning, standard, closer, september) |
| gaps | V5 | +0.0023 | 5 (capo, tuning, standard, closer, september) |

## Option lists for C-C

`C/out/options.json`: gaps-paper: V0, V2, V1, V0s, V3, V4, V5; gaps: V0, V2, V1, V0s, V3, V4, V5; bp: V0, V1, V2, V3, V4; fl: V0, V3, V4; transkun: V0.

## Runs (gtr-run, lane notes2/C, 2 cores each)

30 runs, 222.2 slot-minutes in all.

| tool | runs | slot-minutes | run ids |
|---|---|---|---|
| c-views | 2 | 4.3 | r1789 r1797 |
| riley-gaps-paper | 13 | 90.5 | r1799-r1953 |
| riley-gaps | 6 | 79.2 | r1908-r1967 |
| bp-hint | 4 | 4.2 | r1920-r1925 |
| riley-fl | 2 | 26.4 | r1938 r1945 |
| demucs-nodrums | 2 | 17.7 | r1950 r1971 |
| verify-view | 1 | 0.0 | r1977 |

## Deviations from BUILD.md and notes

- **Slot waits and slow runs.** From 07:08 to 08:16 the chain ran one gtr-run job per song, view and tool. Those jobs
  waited 0 to 1,100 s for a slot (closer V2 gaps-paper 1,100 s, tuning V1 gaps-paper 940 s) and ran at 1.6 to 3.2
  times round 1's wall for the same song and checkpoint (closer gaps-paper 531 s against 167 s; load 6 to 9 on 4 cores:
  several lanes' processes ran outside gtr-run's slots, one slot was held by H-A's H0 for over an hour). From 08:16
  (`screen2.sh`) the chain runs one gtr-run job per view and tool for every song still missing (`run_batch.sh`), the
  songs one after another inside it with round 1's command unchanged (only the input file changes), so the chain
  waits once per view and tool instead of once per song. Run times went back to round 1's (rtf 0.56 to 0.61).
- **Two lane C jobs at once.** C-B's jobs also run under lane `notes2/C` (for example `c-evidence` and `check-cb`
  while this chain held or waited for the other slot); C-A itself never ran two jobs at once.
- **V0s** keeps the original's length plus 256 samples (nothing cut), so a tool sees the whole song; on gaps-paper
  the shifted-back onsets lie within 1 ms of V0's (capo's first notes 0.345024 against 0.344574 s).
- **Pilot crops.** The pilot's HPSS crops start off the 512-sample hop grid, so the whole-song V1, V2 and V4 are not
  equal to them sample for sample (about -32 dB RMS apart on standard V2); they are equal to a crop that starts on the
  grid (max abs diff 0), and `views.py` on the pilot's crop reproduces the pilot's file to 2.4e-7.
- **Demucs weights.** This demucs 4.1.0 looks `htdemucs_6s` up on the Hugging Face hub first, so V5 used
  `adefossez/HTDemucs-6s` at revision `3c5ee475be622df764938de97e4281a7b07ffa58`, `5c90dfd2.safetensors`, 54,885,744
  bytes, SHA-256 `d2a1745f0744721f6b8ca5bf469b67c651ea5ed1b52998cab033b2158609d411` (cached in
  `/home/user/gtr/cache/hf/`). The legacy file downloaded first (`5c90dfd2-34c22ccb.th` in the torch cache, SHA-256
  `34c22ccb381c6f9f...`) was not used. `views_demucs.py` was then changed to run offline on that snapshot and check
  its SHA-256 before the run (no change to the audio path); tuning, standard, closer, september and boats were made by
  the changed script, and capo's V5 was made again by it (r1971) so all six recipes name the weights used. The two
  capo makes: stems and stereo view byte-identical; mono view identical except the write time (next item); so the
  tools run on the first make (r1953, r1967) saw the same samples. The first recipe is kept as `V5.first.json`.
- **Float WAVs carry their write time.** libsndfile writes a PEAK chunk with the time of writing into every float WAV,
  so the mono views (V1-V5, float32) never remake byte for byte, while every sample does; the stereo views (PCM
  24-bit) and V0s (16-bit) do. `views.py --verify` compares whole files and so reports the mono file as different;
  `C/bin/verify_view.py <recipe>` remakes the view and, for a float WAV, finds the write time that makes the remade
  file's SHA-256 equal to the recipe's (capo V5: equal except the write time, 11:05:34 UTC; gtr-run r1977), and prints
  the SHA-256 of the samples alone.
- **Film:** 10 s clips (stereo, 16-bit) of capo 30-40 s and standard 40-50 s for the original, every view and what
  each view took away, in `/home/user/notes/runs/round2/film/C/clips/`, listed in `film/C/assets.json`.
- **h2 guard:** a process listing at 07:15 UTC showed lane K's process names with an h2 slug (ffmpeg and a check
  script of lane K); nothing of it was opened, read or used, and later listings filter it out.

