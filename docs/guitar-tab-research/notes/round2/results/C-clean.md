# NOTES round 2, lane C, unit C-C: does cleaning the audio help the guitar models? (P2, P3)

Written by the C-C builder of NOTES round 2 (2026-12-08). Numbers only: no key, tab or audio. Every F1 is gtr-eval 0.12.1 `notes` (onset 50 ms, 50 cents, one to one) through `shared/bin/score.sh`, eval ids in `shared/scores.jsonl` (lane C). Nothing of an `h2-` song was listed, opened or run. Work folder `/home/user/notes/runs/round2/C/` (`bin/cclib.py`, `bin/methods.py`, `bin/dev24.py`, `bin/cc_report.py`, `out/c2/`, `out/P2/`, `out/P3/`, `out/dev24/`).

## In short

- **Aaron's question, tool by tool** (six development songs, change in the six-song mean onset F1 against the same
  tool on the recording; "control" = the same tool on the recording delayed by half a hop and shifted back, V0s, or
  averaged with the recording, V0+V0s: a second look with nothing removed; "helps" only where a cleaned input beats its
  control's change, the lead's decision 1):
  - **gaps-paper**: every single cleaned view loses (V1 -0.0080, V2 -0.0156, V3 -0.0040, V4 -0.0009, V5 -0.0016; V0s
    -0.0002). The mean of its rolls over the recording and three cleaned views (V0+V2+V1+V3) gains **+0.0033** (4 songs
    up, 2 down; control V0+V0s -0.0003): **helps, as an extra look averaged with the recording, never as a replacement**.
  - **fl**: the ring push-down V3 gains +0.0064 alone and **+0.0083 averaged with the recording (V0+V3, 6 of 6 songs
    up)**; the percussive view V4 loses 0.0023. No control was run for fl (V0s is for gaps-paper and gaps only), so
    "a second look" is not ruled out for fl.
  - **gaps**: the percussive part 6 dB down (V4) **+0.0066** (5 up, 0 down; control V0s -0.0003), Demucs without
    drums (V5) +0.0020, the four-view mean +0.0083 (control V0+V0s +0.0000): **helps**. Taking the percussive part
    away entirely (V1, V2) or the ring push-down (V3) loses (-0.0006, -0.0051, -0.0087).
  - **Transkun** on V3 (the only view run for it, by the declared extension rule): **-0.0203**, 0 of 6 songs up:
    **hurts**.
  - **Basic Pitch**: every cleaned view gains alone, +0.020 to **+0.034** (V2, the HPSS harmonic part; no control
    run), but it stays the weakest tool (0.72 at best).
- **Inside the vote** (vote5+filters, one tool switched, the other four on the recording): **no single switch moves
  the six-song mean by more than +0.0014** (gaps-paper's four-view mean, 4 songs up, 2 down; control +0.0000). fl V0+V3
  +0.0009, Basic Pitch V4 +0.0006, gaps' four-view mean +0.0004, Transkun V3 -0.0011. The vote absorbs nearly all of
  what cleaning changes in one tool. Inside fusion+filters the best switch is gaps-paper V0+V3, +0.0009.
- **P2** (each tool's input chosen leave-one-song-out, nested): **0.9167**, +0.0002 over P0 (0.9165), **-0.0007 under
  P1** (0.9174), 3 songs up and 3 down against P1. Against P0: tuning +0.0086, september +0.0036, closer +0.0010;
  capo -0.0058, boats -0.0044, standard -0.0018. **Not eligible** by the pick rule (needs +0.005 over P1).
- **P3** (fusion+filters on the view means C2 chose, fold by fold): **0.9157**, -0.0017 under P1, 1 song up and 5
  down: **not eligible**.
- **What cleaning does to the errors** (P0 -> P2, six songs): found 3519 -> 3530, missed at slaps 115 -> 100; invented
  283 -> 294, slap ghosts 105 -> 116, ring 58 -> 53. It brings back notes hidden under the slaps and brings out
  shaken-string ghosts in about equal numbers, as the pilot saw; the vote keeps both kinds about as often.
- **Each tool's switch along C2's greedy path** (critic B3; means over the six folds): on each fold's five training
  songs the switches add +0.0014 (gaps-paper), +0.0007 (fl), +0.0005 (gaps), +0.0002 (Basic Pitch), Transkun never
  moves (fit on all six, in-sample: 0.9194, +0.0029 over P0); on the fold's own left-out song they add +0.0000,
  -0.0002, -0.0004 and +0.0008. The training gains do not carry to the left-out song.
- **The frozen version** (fit on all six): gaps-paper V0+V2+V1+V3, fl V0+V3, gaps V4, Transkun V0, Basic Pitch V3.
- **dev24 guard** (those inputs on GuitarSet dev24, macro mean F1 over 24 clips, gtr-run r1995): **P2 passes** (fl
  +0.0004, gaps +0.0034, vote5 and vote5+filters +0.0021; recorded only: gaps-paper +0.0024, Basic Pitch +0.0096).
  **P3 fails** (fusion -0.0051, fusion+filters -0.0052): its frozen version should not be frozen.

## Deviations from BUILD.md and the design, and why

- **The control mean V0+V0s** was added beside design C2's four roll means (declared in `out/c2/declared.json` before
  any screen output was scored): decision 1 asks every view's gain beside V0s's, and a two-view mean's control is the
  recording averaged with its own half-hop shift.
- **Roll means** are decoded from the float16 rolls C-A keeps (boats V2 alone: 218 notes against the run's 217, onsets
  within 0.04 ms); a single view always uses the run's own notes. V0s's rolls are on the delayed axis (C-A's npz moves
  only `frame_times`) and are moved 0.580 frames earlier by linear interpolation before averaging (checked: the
  decoded V0s rolls put onsets at -0.2 / -0.0 ms against V0s's shifted notes on boats / standard, +5.8 ms unshifted).
- **Inputs:** C2 ran on the screen as it landed (c-screen v1-partial at 10:13, complete v3 at 11:49) and on V5
  (c-v5 v1, 11:49); the final choice at 11:56 used every option on all six songs, with Transkun on V3 added by the
  declared extension rule (one gtr-run job after C-A's chain ended at 11:38).
- **The dev24 guard ran after the lists** (lane C's chain was C-A's until 11:38): the lists and markers `p2`, `p3`
  were written at 11:57; the guard (r1995, 12:00-12:33) was added to `loso.json` and `source.json` and the markers
  rewritten (v2) at 12:33.
- **Rows not built:** each tool alone +filters on the views (time; the raw rows answer the question, and P0, P1 and the
  single tools +filters are S0's `ref` rows).
- **For C-A's checker:** a remade float32 mono view never equals its recipe's file SHA-256 (libsndfile writes a PEAK
  chunk with a time stamp into float WAVs); the samples are equal (boats V3: max difference 0) and the stereo PCM 24
  files are SHA-equal (V3, six songs, in C-C's extension run).

## Inputs used

- Options per tool (`out/c2/options.json`, 2026-12-08T11:55:38Z): gaps-paper: V0, V0s, V1, V2, V3, V4, V5, V0+V0s, V0+V1, V0+V4, V0+V3, V0+V2+V1+V3; fl: V0, V3, V4, V0+V4, V0+V3; gaps: V0, V0s, V1, V2, V3, V4, V5, V0+V0s, V0+V1, V0+V4, V0+V3, V0+V2+V1+V3; transkun: V0, V3; bp: V0, V1, V2, V3, V4.
- Rules declared before any screen output was scored: `out/c2/declared.json`.

## P2 and P3, nested leave-one-song-out

| pipeline | capo | tuning | standard | closer | september | boats | mean | steel | nylon | change vs P1 | songs up / down vs P1 | change vs P0 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| P0 vote5+filters (S0 ref) | 0.9567 | 0.8256 | 0.9249 | 0.8917 | 0.9627 | 0.9374 | 0.9165 | 0.9245 | 0.9086 | -0.0009 | 3 / 3 | +0.0000 |
| P1 fusion+filters (S0 ref) | 0.9385 | 0.8470 | 0.9160 | 0.8893 | 0.9713 | 0.9425 | 0.9174 | 0.9146 | 0.9202 | +0.0000 | 0 / 0 | +0.0009 |
| P2 vote5+filters, inputs chosen LOSO | 0.9509 | 0.8342 | 0.9231 | 0.8927 | 0.9663 | 0.9330 | 0.9167 | 0.9222 | 0.9112 | -0.0007 | 3 / 3 | +0.0002 |
| P3 fusion+filters on C2's view means | 0.9375 | 0.8441 | 0.9190 | 0.8829 | 0.9688 | 0.9422 | 0.9157 | 0.9131 | 0.9184 | -0.0017 | 1 / 5 | -0.0008 |

Eval ids: P2 capo e5228; P2 tuning e5226; P2 standard e5227; P2 closer e5230; P2 september e5229; P2 boats e5231; P3 capo e5240; P3 tuning e5239; P3 standard e5238; P3 closer e5243; P3 september e5241; P3 boats e5242. P0 and P1: S0's `ref` lines (e3715/e3701, e3733/e3721, e3751/e3739, e3769/e3757, e3787/e3775, e3805/e3793).

Each song's inputs, chosen on the other five (the order of choice: gaps-paper, fl, gaps, Transkun, Basic Pitch):

| song | gaps-paper | fl | gaps | Transkun | Basic Pitch |
|---|---|---|---|---|---|
| capo | V0+V2+V1+V3 | V0+V3 | V0 | V0 | V4 |
| tuning | V0+V2+V1+V3 | V0+V3 | V5 | V0 | V3 |
| standard | V0s | V0+V3 | V4 | V0 | V3 |
| closer | V0+V2+V1+V3 | V0+V3 | V4 | V0 | V3 |
| september | V0+V2+V1+V3 | V0+V3 | V4 | V0 | V3 |
| boats | V0+V2+V1+V3 | V0 | V4 | V0 | V3 |
| fit-on-six | V0+V2+V1+V3 | V0+V3 | V4 | V0 | V3 |

Fit on all six (the frozen version): in-sample mean P2 0.9194, P3 0.9161 (in-sample, a report).

**Invented and missed notes by kind, six songs (kinds.py through score.sh)**

| list | invented timing | slap | ring | octave | other | missed timing | slap | ring | tab | other | found | invented | missed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| P0 | 47 | 105 | 58 | 28 | 45 | 47 | 115 | 20 | 73 | 146 | 3519 | 283 | 401 |
| P2 | 47 | 116 | 53 | 29 | 49 | 47 | 100 | 21 | 73 | 149 | 3530 | 294 | 390 |
| P1 | 56 | 159 | 79 | 36 | 43 | 56 | 93 | 18 | 52 | 121 | 3580 | 373 | 340 |
| P3 | 56 | 174 | 70 | 36 | 51 | 56 | 89 | 17 | 54 | 129 | 3575 | 387 | 345 |

Per song, slap kind (invented / missed): capo P0 21/11 P2 26/11; tuning P0 0/0 P2 0/0; standard P0 24/48 P2 26/43; closer P0 60/56 P2 64/46; september P0 0/0 P2 0/0; boats P0 0/0 P2 0/0.

Per song, ring + octave invented: capo P0 4 P2 4; tuning P0 30 P2 26; standard P0 0 P2 1; closer P0 39 P2 39; september P0 10 P2 9; boats P0 3 P2 3.

## C2's greedy path: each tool's switch, fold by fold

Train gain = the change in the mean vote5+filters F1 over the fold's five training songs when that tool moves from V0 to its chosen input (the tools before it already moved); held-out gain = the same change on the fold's own song (a report). A gain from one tool is that tool's, not cleaning's in general.

| fold (held-out song) | gaps-paper: choice, train gain, held-out gain | fl: choice, train gain, held-out gain | gaps: choice, train gain, held-out gain | transkun: choice, train gain, held-out gain | bp: choice, train gain, held-out gain |
|---|---|---|---|---|---|
| capo | V0+V2+V1+V3, +0.0029, -0.0057 | V0+V3, +0.0011, -0.0013 | V0, +0.0000, +0.0000 | V0, +0.0000, +0.0000 | V4, +0.0006, +0.0012 |
| tuning | V0+V2+V1+V3, +0.0006, +0.0058 | V0+V3, +0.0004, +0.0024 | V5, +0.0004, +0.0000 | V0, +0.0000, +0.0000 | V3, +0.0003, +0.0004 |
| standard | V0s, +0.0002, -0.0007 | V0+V3, +0.0013, -0.0033 | V4, +0.0010, +0.0011 | V0, +0.0000, +0.0000 | V3, +0.0001, +0.0010 |
| closer | V0+V2+V1+V3, +0.0014, +0.0016 | V0+V3, +0.0009, +0.0000 | V4, +0.0009, -0.0014 | V0, +0.0000, +0.0000 | V3, +0.0002, +0.0007 |
| september | V0+V2+V1+V3, +0.0015, +0.0012 | V0+V3, +0.0007, +0.0012 | V4, +0.0006, +0.0000 | V0, +0.0000, +0.0000 | V3, +0.0001, +0.0012 |
| boats | V0+V2+V1+V3, +0.0021, -0.0020 | V0, +0.0000, +0.0000 | V4, +0.0004, -0.0023 | V0, +0.0000, +0.0000 | V3, +0.0001, +0.0000 |
| fit-on-six | V0+V2+V1+V3, +0.0014 | V0+V3, +0.0007 | V4, +0.0005 | V0, +0.0000 | V3, +0.0003 |

Per tool over the six folds: folds that moved it to a cleaned input (to the V0s control); mean train gain; mean held-out gain:

- gaps-paper: 5 of 6 (1); train +0.0014; held-out +0.0000.
- fl: 5 of 6 (0); train +0.0007; held-out -0.0002.
- gaps: 5 of 6 (0); train +0.0005; held-out -0.0004.
- transkun: 0 of 6 (0); train +0.0000; held-out +0.0000.
- bp: 6 of 6 (0); train +0.0002; held-out +0.0008.

Extension rule (`out/c2/declared.json`): views among the chosen inputs of the six folds and the fit-on-six choice {'V1': 6, 'V2': 6, 'V3': 18, 'V4': 6, 'V5': 1} -> V3; fl had it from the screen; Transkun was run on it for the six songs (r1978, 2 cores, 826.41 s) and added to its options before the final choice.

## Aaron's question, tool by tool

**Each tool alone (its raw notes) on each input**

Change vs V0 = against the same tool on the recording; control = V0s for a single view, V0+V0s for a roll mean (the same tool on the recording shifted half a hop: a second look with nothing removed).

| input | capo | tuning | standard | closer | september | boats | mean | steel | nylon | change vs V0 | songs up / down vs V0 | change vs its control |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| gaps-paper @ V0 | 0.9536 | 0.8217 | 0.8955 | 0.8812 | 0.9626 | 0.9420 | 0.9094 | 0.9101 | 0.9087 | +0.0000 | 0 / 0 | |
| gaps-paper @ V0s | 0.9535 | 0.8203 | 0.8938 | 0.8818 | 0.9614 | 0.9443 | 0.9092 | 0.9097 | 0.9087 | -0.0002 | 2 / 4 | +0.0000 |
| gaps-paper @ V1 | 0.8912 | 0.8399 | 0.9044 | 0.8713 | 0.9567 | 0.9451 | 0.9014 | 0.8889 | 0.9139 | -0.0080 | 3 / 3 | -0.0078 |
| gaps-paper @ V2 | 0.9007 | 0.8237 | 0.8981 | 0.8607 | 0.9487 | 0.9310 | 0.8938 | 0.8865 | 0.9011 | -0.0156 | 2 / 4 | -0.0154 |
| gaps-paper @ V3 | 0.9531 | 0.8088 | 0.8952 | 0.8868 | 0.9603 | 0.9283 | 0.9054 | 0.9117 | 0.8991 | -0.0040 | 1 / 5 | -0.0038 |
| gaps-paper @ V4 | 0.9287 | 0.8343 | 0.9009 | 0.8789 | 0.9639 | 0.9446 | 0.9085 | 0.9028 | 0.9143 | -0.0009 | 4 / 2 | -0.0007 |
| gaps-paper @ V5 | 0.9444 | 0.8217 | 0.8958 | 0.8824 | 0.9626 | 0.9399 | 0.9078 | 0.9075 | 0.9080 | -0.0016 | 2 / 2 | -0.0014 |
| gaps-paper @ V0+V0s | 0.9535 | 0.8207 | 0.8950 | 0.8809 | 0.9626 | 0.9420 | 0.9091 | 0.9098 | 0.9084 | -0.0003 | 0 / 4 | |
| gaps-paper @ V0+V1 | 0.9278 | 0.8391 | 0.9077 | 0.8832 | 0.9653 | 0.9446 | 0.9113 | 0.9062 | 0.9163 | +0.0019 | 5 / 1 | +0.0022 |
| gaps-paper @ V0+V4 | 0.9430 | 0.8259 | 0.8978 | 0.8846 | 0.9639 | 0.9422 | 0.9096 | 0.9085 | 0.9107 | +0.0002 | 5 / 1 | +0.0005 |
| gaps-paper @ V0+V3 | 0.9595 | 0.8138 | 0.8985 | 0.8840 | 0.9639 | 0.9303 | 0.9083 | 0.9140 | 0.9027 | -0.0011 | 4 / 2 | -0.0008 |
| gaps-paper @ V0+V2+V1+V3 | 0.9407 | 0.8310 | 0.9098 | 0.8911 | 0.9639 | 0.9401 | 0.9128 | 0.9138 | 0.9117 | +0.0033 | 4 / 2 | +0.0036 |
| fl @ V0 | 0.9199 | 0.7976 | 0.8917 | 0.8598 | 0.9594 | 0.8967 | 0.8875 | 0.8905 | 0.8846 | +0.0000 | 0 / 0 | |
| fl @ V3 | 0.9406 | 0.7948 | 0.8951 | 0.8698 | 0.9560 | 0.9071 | 0.8939 | 0.9018 | 0.8860 | +0.0064 | 4 / 2 | |
| fl @ V4 | 0.9188 | 0.7993 | 0.8876 | 0.8586 | 0.9548 | 0.8921 | 0.8852 | 0.8883 | 0.8821 | -0.0023 | 1 / 5 | |
| fl @ V0+V4 | 0.9182 | 0.8020 | 0.8883 | 0.8618 | 0.9559 | 0.8884 | 0.8858 | 0.8894 | 0.8821 | -0.0018 | 2 / 4 | |
| fl @ V0+V3 | 0.9386 | 0.8041 | 0.8930 | 0.8673 | 0.9626 | 0.9091 | 0.8958 | 0.8996 | 0.8919 | +0.0083 | 6 / 0 | |
| gaps @ V0 | 0.9189 | 0.8299 | 0.8787 | 0.8368 | 0.9653 | 0.9396 | 0.8949 | 0.8781 | 0.9116 | +0.0000 | 0 / 0 | |
| gaps @ V0s | 0.9205 | 0.8296 | 0.8789 | 0.8345 | 0.9641 | 0.9396 | 0.8945 | 0.8780 | 0.9111 | -0.0003 | 2 / 3 | +0.0000 |
| gaps @ V1 | 0.9050 | 0.8360 | 0.8890 | 0.8336 | 0.9617 | 0.9401 | 0.8943 | 0.8759 | 0.9126 | -0.0006 | 3 / 3 | -0.0003 |
| gaps @ V2 | 0.9044 | 0.8283 | 0.8860 | 0.8314 | 0.9554 | 0.9330 | 0.8897 | 0.8739 | 0.9056 | -0.0051 | 1 / 5 | -0.0048 |
| gaps @ V3 | 0.9366 | 0.8308 | 0.8519 | 0.8112 | 0.9628 | 0.9234 | 0.8861 | 0.8666 | 0.9057 | -0.0087 | 2 / 4 | -0.0084 |
| gaps @ V4 | 0.9287 | 0.8337 | 0.8975 | 0.8428 | 0.9664 | 0.9396 | 0.9015 | 0.8897 | 0.9133 | +0.0066 | 5 / 0 | +0.0069 |
| gaps @ V5 | 0.9273 | 0.8299 | 0.8817 | 0.8371 | 0.9653 | 0.9396 | 0.8968 | 0.8820 | 0.9116 | +0.0020 | 3 / 0 | +0.0023 |
| gaps @ V0+V0s | 0.9189 | 0.8305 | 0.8789 | 0.8351 | 0.9664 | 0.9396 | 0.8949 | 0.8776 | 0.9122 | +0.0000 | 3 / 1 | |
| gaps @ V0+V1 | 0.9149 | 0.8347 | 0.8928 | 0.8457 | 0.9665 | 0.9354 | 0.8983 | 0.8845 | 0.9122 | +0.0035 | 4 / 2 | +0.0034 |
| gaps @ V0+V4 | 0.9274 | 0.8289 | 0.8877 | 0.8447 | 0.9664 | 0.9396 | 0.8991 | 0.8866 | 0.9116 | +0.0043 | 4 / 1 | +0.0042 |
| gaps @ V0+V3 | 0.9306 | 0.8322 | 0.8741 | 0.8356 | 0.9652 | 0.9327 | 0.8951 | 0.8801 | 0.9101 | +0.0002 | 2 / 4 | +0.0002 |
| gaps @ V0+V2+V1+V3 | 0.9298 | 0.8362 | 0.9012 | 0.8502 | 0.9665 | 0.9351 | 0.9032 | 0.8937 | 0.9126 | +0.0083 | 5 / 1 | +0.0083 |
| transkun @ V0 | 0.8959 | 0.7849 | 0.8659 | 0.8200 | 0.8710 | 0.8577 | 0.8492 | 0.8606 | 0.8379 | +0.0000 | 0 / 0 | |
| transkun @ V3 | 0.8959 | 0.7608 | 0.8583 | 0.7856 | 0.8654 | 0.8073 | 0.8289 | 0.8466 | 0.8112 | -0.0203 | 0 / 6 | |
| bp @ V0 | 0.7087 | 0.6275 | 0.6636 | 0.7429 | 0.7029 | 0.6623 | 0.6846 | 0.7050 | 0.6642 | +0.0000 | 0 / 0 | |
| bp @ V1 | 0.7719 | 0.6415 | 0.6722 | 0.7692 | 0.7683 | 0.6689 | 0.7153 | 0.7378 | 0.6929 | +0.0307 | 6 / 0 | |
| bp @ V2 | 0.7957 | 0.6265 | 0.6791 | 0.7818 | 0.7510 | 0.6780 | 0.7187 | 0.7522 | 0.6852 | +0.0341 | 5 / 1 | |
| bp @ V3 | 0.7129 | 0.6445 | 0.6866 | 0.7613 | 0.7316 | 0.7023 | 0.7065 | 0.7203 | 0.6928 | +0.0219 | 6 / 0 | |
| bp @ V4 | 0.7353 | 0.6396 | 0.6835 | 0.7697 | 0.7453 | 0.6545 | 0.7047 | 0.7295 | 0.6798 | +0.0200 | 5 / 1 | |

**Inside the vote: vote5+filters with one tool switched, the other four on V0**

Change vs V0 = against round 1's vote5+filters (P0).

| input | capo | tuning | standard | closer | september | boats | mean | steel | nylon | change vs V0 | songs up / down vs V0 | change vs its control |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| gaps-paper @ V0 | 0.9567 | 0.8256 | 0.9249 | 0.8917 | 0.9627 | 0.9374 | 0.9165 | 0.9245 | 0.9086 | +0.0000 | 0 / 0 | |
| gaps-paper @ V0s | 0.9562 | 0.8249 | 0.9242 | 0.8927 | 0.9615 | 0.9397 | 0.9165 | 0.9244 | 0.9087 | +0.0000 | 2 / 4 | +0.0000 |
| gaps-paper @ V1 | 0.9429 | 0.8312 | 0.9271 | 0.8881 | 0.9627 | 0.9376 | 0.9150 | 0.9194 | 0.9105 | -0.0016 | 3 / 2 | -0.0016 |
| gaps-paper @ V2 | 0.9464 | 0.8321 | 0.9297 | 0.8930 | 0.9589 | 0.9353 | 0.9159 | 0.9230 | 0.9088 | -0.0006 | 3 / 3 | -0.0006 |
| gaps-paper @ V3 | 0.9562 | 0.8253 | 0.9240 | 0.8899 | 0.9628 | 0.9310 | 0.9149 | 0.9234 | 0.9064 | -0.0016 | 1 / 5 | -0.0017 |
| gaps-paper @ V4 | 0.9492 | 0.8309 | 0.9253 | 0.8910 | 0.9627 | 0.9376 | 0.9161 | 0.9218 | 0.9104 | -0.0004 | 3 / 2 | -0.0004 |
| gaps-paper @ V5 | 0.9538 | 0.8256 | 0.9265 | 0.8919 | 0.9627 | 0.9353 | 0.9160 | 0.9241 | 0.9079 | -0.0005 | 2 / 2 | -0.0006 |
| gaps-paper @ V0+V0s | 0.9562 | 0.8256 | 0.9256 | 0.8917 | 0.9627 | 0.9374 | 0.9165 | 0.9245 | 0.9086 | +0.0000 | 1 / 1 | |
| gaps-paper @ V0+V1 | 0.9475 | 0.8312 | 0.9291 | 0.8931 | 0.9639 | 0.9376 | 0.9171 | 0.9232 | 0.9109 | +0.0006 | 5 / 1 | +0.0006 |
| gaps-paper @ V0+V4 | 0.9532 | 0.8290 | 0.9252 | 0.8922 | 0.9627 | 0.9376 | 0.9167 | 0.9235 | 0.9098 | +0.0001 | 4 / 1 | +0.0001 |
| gaps-paper @ V0+V3 | 0.9562 | 0.8236 | 0.9255 | 0.8883 | 0.9627 | 0.9330 | 0.9149 | 0.9233 | 0.9065 | -0.0016 | 1 / 4 | -0.0016 |
| gaps-paper @ V0+V2+V1+V3 | 0.9510 | 0.8314 | 0.9326 | 0.8934 | 0.9639 | 0.9353 | 0.9179 | 0.9257 | 0.9102 | +0.0014 | 4 / 2 | +0.0014 |
| fl @ V0 | 0.9567 | 0.8256 | 0.9249 | 0.8917 | 0.9627 | 0.9374 | 0.9165 | 0.9245 | 0.9086 | +0.0000 | 0 / 0 | |
| fl @ V3 | 0.9561 | 0.8301 | 0.9216 | 0.8900 | 0.9638 | 0.9409 | 0.9171 | 0.9225 | 0.9116 | +0.0006 | 3 / 3 | |
| fl @ V4 | 0.9556 | 0.8270 | 0.9211 | 0.8909 | 0.9639 | 0.9374 | 0.9160 | 0.9225 | 0.9094 | -0.0005 | 2 / 3 | |
| fl @ V0+V4 | 0.9549 | 0.8280 | 0.9211 | 0.8923 | 0.9627 | 0.9374 | 0.9161 | 0.9228 | 0.9094 | -0.0004 | 2 / 2 | |
| fl @ V0+V3 | 0.9555 | 0.8287 | 0.9217 | 0.8912 | 0.9639 | 0.9435 | 0.9174 | 0.9228 | 0.9120 | +0.0009 | 3 / 3 | |
| gaps @ V0 | 0.9567 | 0.8256 | 0.9249 | 0.8917 | 0.9627 | 0.9374 | 0.9165 | 0.9245 | 0.9086 | +0.0000 | 0 / 0 | |
| gaps @ V0s | 0.9573 | 0.8256 | 0.9242 | 0.8904 | 0.9627 | 0.9374 | 0.9163 | 0.9240 | 0.9086 | -0.0002 | 1 / 2 | +0.0000 |
| gaps @ V1 | 0.9544 | 0.8276 | 0.9223 | 0.8878 | 0.9627 | 0.9353 | 0.9150 | 0.9215 | 0.9085 | -0.0015 | 1 / 4 | -0.0013 |
| gaps @ V2 | 0.9549 | 0.8240 | 0.9196 | 0.8919 | 0.9627 | 0.9310 | 0.9140 | 0.9221 | 0.9059 | -0.0025 | 1 / 4 | -0.0022 |
| gaps @ V3 | 0.9614 | 0.8247 | 0.9210 | 0.8914 | 0.9627 | 0.9351 | 0.9160 | 0.9246 | 0.9075 | -0.0005 | 1 / 4 | -0.0002 |
| gaps @ V4 | 0.9573 | 0.8293 | 0.9252 | 0.8910 | 0.9627 | 0.9351 | 0.9168 | 0.9245 | 0.9090 | +0.0002 | 3 / 2 | +0.0005 |
| gaps @ V5 | 0.9573 | 0.8256 | 0.9258 | 0.8917 | 0.9627 | 0.9374 | 0.9167 | 0.9249 | 0.9086 | +0.0002 | 2 / 0 | +0.0005 |
| gaps @ V0+V0s | 0.9567 | 0.8256 | 0.9242 | 0.8913 | 0.9627 | 0.9374 | 0.9163 | 0.9241 | 0.9086 | -0.0002 | 0 / 2 | |
| gaps @ V0+V1 | 0.9545 | 0.8289 | 0.9220 | 0.8921 | 0.9627 | 0.9330 | 0.9155 | 0.9229 | 0.9082 | -0.0010 | 2 / 3 | -0.0008 |
| gaps @ V0+V4 | 0.9585 | 0.8256 | 0.9227 | 0.8920 | 0.9627 | 0.9351 | 0.9161 | 0.9244 | 0.9078 | -0.0004 | 2 / 2 | -0.0002 |
| gaps @ V0+V3 | 0.9585 | 0.8257 | 0.9260 | 0.8925 | 0.9627 | 0.9351 | 0.9167 | 0.9257 | 0.9078 | +0.0002 | 4 / 1 | +0.0004 |
| gaps @ V0+V2+V1+V3 | 0.9573 | 0.8290 | 0.9270 | 0.8924 | 0.9627 | 0.9330 | 0.9169 | 0.9256 | 0.9082 | +0.0004 | 4 / 1 | +0.0006 |
| transkun @ V0 | 0.9567 | 0.8256 | 0.9249 | 0.8917 | 0.9627 | 0.9374 | 0.9165 | 0.9245 | 0.9086 | +0.0000 | 0 / 0 | |
| transkun @ V3 | 0.9560 | 0.8248 | 0.9232 | 0.8897 | 0.9639 | 0.9351 | 0.9154 | 0.9230 | 0.9079 | -0.0011 | 1 / 5 | |
| bp @ V0 | 0.9567 | 0.8256 | 0.9249 | 0.8917 | 0.9627 | 0.9374 | 0.9165 | 0.9245 | 0.9086 | +0.0000 | 0 / 0 | |
| bp @ V1 | 0.9556 | 0.8287 | 0.9221 | 0.8908 | 0.9627 | 0.9330 | 0.9155 | 0.9229 | 0.9081 | -0.0010 | 1 / 4 | |
| bp @ V2 | 0.9574 | 0.8237 | 0.9265 | 0.8926 | 0.9626 | 0.9330 | 0.9160 | 0.9255 | 0.9065 | -0.0005 | 3 / 3 | |
| bp @ V3 | 0.9562 | 0.8260 | 0.9259 | 0.8919 | 0.9627 | 0.9374 | 0.9167 | 0.9247 | 0.9087 | +0.0002 | 3 / 1 | |
| bp @ V4 | 0.9568 | 0.8280 | 0.9259 | 0.8917 | 0.9627 | 0.9374 | 0.9171 | 0.9248 | 0.9094 | +0.0006 | 3 / 0 | |

**Inside the fusion: fusion+filters with one checkpoint's rolls switched**

Change vs V0 = against round 1's fusion+filters (P1).

| input | capo | tuning | standard | closer | september | boats | mean | steel | nylon | change vs V0 | songs up / down vs V0 | change vs its control |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| gaps-paper @ V0 | 0.9385 | 0.8470 | 0.9160 | 0.8893 | 0.9713 | 0.9425 | 0.9174 | 0.9146 | 0.9202 | +0.0000 | 0 / 0 | |
| gaps-paper @ V0s | 0.9379 | 0.8486 | 0.9167 | 0.8905 | 0.9701 | 0.9381 | 0.9170 | 0.9150 | 0.9189 | -0.0005 | 3 / 3 | +0.0000 |
| gaps-paper @ V1 | 0.9325 | 0.8460 | 0.9155 | 0.8804 | 0.9701 | 0.9448 | 0.9149 | 0.9095 | 0.9203 | -0.0025 | 1 / 5 | -0.0020 |
| gaps-paper @ V2 | 0.9352 | 0.8417 | 0.9193 | 0.8832 | 0.9688 | 0.9446 | 0.9154 | 0.9125 | 0.9184 | -0.0020 | 2 / 4 | -0.0015 |
| gaps-paper @ V3 | 0.9422 | 0.8340 | 0.9202 | 0.8911 | 0.9701 | 0.9422 | 0.9166 | 0.9178 | 0.9154 | -0.0008 | 3 / 3 | -0.0003 |
| gaps-paper @ V4 | 0.9363 | 0.8493 | 0.9150 | 0.8822 | 0.9689 | 0.9427 | 0.9157 | 0.9112 | 0.9203 | -0.0017 | 2 / 4 | -0.0012 |
| gaps-paper @ V5 | 0.9370 | 0.8460 | 0.9153 | 0.8879 | 0.9713 | 0.9425 | 0.9167 | 0.9134 | 0.9199 | -0.0007 | 0 / 4 | -0.0003 |
| gaps-paper @ V0+V0s | 0.9379 | 0.8470 | 0.9167 | 0.8893 | 0.9701 | 0.9404 | 0.9169 | 0.9146 | 0.9191 | -0.0005 | 1 / 3 | |
| gaps-paper @ V0+V1 | 0.9352 | 0.8483 | 0.9169 | 0.8840 | 0.9701 | 0.9427 | 0.9162 | 0.9120 | 0.9204 | -0.0012 | 3 / 3 | -0.0007 |
| gaps-paper @ V0+V4 | 0.9362 | 0.8470 | 0.9139 | 0.8828 | 0.9701 | 0.9425 | 0.9154 | 0.9110 | 0.9199 | -0.0020 | 0 / 4 | -0.0014 |
| gaps-paper @ V0+V3 | 0.9409 | 0.8430 | 0.9202 | 0.8902 | 0.9713 | 0.9446 | 0.9184 | 0.9171 | 0.9196 | +0.0009 | 4 / 1 | +0.0015 |
| gaps-paper @ V0+V2+V1+V3 | 0.9364 | 0.8455 | 0.9173 | 0.8851 | 0.9701 | 0.9448 | 0.9166 | 0.9130 | 0.9202 | -0.0009 | 2 / 4 | -0.0003 |
| fl @ V0 | 0.9385 | 0.8470 | 0.9160 | 0.8893 | 0.9713 | 0.9425 | 0.9174 | 0.9146 | 0.9202 | +0.0000 | 0 / 0 | |
| fl @ V3 | 0.9406 | 0.8441 | 0.9175 | 0.8908 | 0.9676 | 0.9422 | 0.9171 | 0.9163 | 0.9180 | -0.0003 | 3 / 3 | |
| fl @ V4 | 0.9387 | 0.8470 | 0.9178 | 0.8875 | 0.9690 | 0.9422 | 0.9170 | 0.9147 | 0.9194 | -0.0004 | 2 / 3 | |
| fl @ V0+V4 | 0.9386 | 0.8460 | 0.9175 | 0.8865 | 0.9701 | 0.9422 | 0.9168 | 0.9142 | 0.9195 | -0.0006 | 2 / 4 | |
| fl @ V0+V3 | 0.9408 | 0.8465 | 0.9172 | 0.8899 | 0.9688 | 0.9422 | 0.9176 | 0.9160 | 0.9192 | +0.0002 | 3 / 3 | |
| gaps @ V0 | 0.9385 | 0.8470 | 0.9160 | 0.8893 | 0.9713 | 0.9425 | 0.9174 | 0.9146 | 0.9202 | +0.0000 | 0 / 0 | |
| gaps @ V0s | 0.9384 | 0.8432 | 0.9167 | 0.8908 | 0.9701 | 0.9446 | 0.9173 | 0.9153 | 0.9193 | -0.0001 | 3 / 3 | +0.0000 |
| gaps @ V1 | 0.9339 | 0.8456 | 0.9109 | 0.8783 | 0.9665 | 0.9451 | 0.9134 | 0.9077 | 0.9191 | -0.0040 | 1 / 5 | -0.0039 |
| gaps @ V2 | 0.9451 | 0.8381 | 0.9210 | 0.8863 | 0.9677 | 0.9404 | 0.9164 | 0.9175 | 0.9154 | -0.0010 | 2 / 4 | -0.0009 |
| gaps @ V3 | 0.9527 | 0.8369 | 0.9102 | 0.8910 | 0.9713 | 0.9401 | 0.9170 | 0.9180 | 0.9161 | -0.0004 | 2 / 3 | -0.0003 |
| gaps @ V4 | 0.9383 | 0.8430 | 0.9157 | 0.8831 | 0.9689 | 0.9422 | 0.9152 | 0.9124 | 0.9180 | -0.0022 | 0 / 6 | -0.0021 |
| gaps @ V5 | 0.9419 | 0.8470 | 0.9160 | 0.8867 | 0.9713 | 0.9425 | 0.9176 | 0.9149 | 0.9202 | +0.0001 | 1 / 1 | +0.0002 |
| gaps @ V0+V0s | 0.9385 | 0.8458 | 0.9167 | 0.8900 | 0.9701 | 0.9446 | 0.9176 | 0.9151 | 0.9202 | +0.0002 | 3 / 2 | |
| gaps @ V0+V1 | 0.9396 | 0.8458 | 0.9157 | 0.8843 | 0.9677 | 0.9425 | 0.9159 | 0.9132 | 0.9187 | -0.0015 | 1 / 4 | -0.0017 |
| gaps @ V0+V4 | 0.9379 | 0.8436 | 0.9170 | 0.8864 | 0.9689 | 0.9422 | 0.9160 | 0.9138 | 0.9183 | -0.0014 | 1 / 5 | -0.0016 |
| gaps @ V0+V3 | 0.9487 | 0.8412 | 0.9162 | 0.8897 | 0.9713 | 0.9401 | 0.9179 | 0.9182 | 0.9176 | +0.0004 | 3 / 2 | +0.0003 |
| gaps @ V0+V2+V1+V3 | 0.9492 | 0.8396 | 0.9167 | 0.8874 | 0.9665 | 0.9401 | 0.9166 | 0.9177 | 0.9154 | -0.0008 | 2 / 4 | -0.0010 |

**The answer, per tool** (six-song means; 'helps' only where a cleaned input beats V0 and beats its control's change):

- **gaps-paper**: alone: best cleaned input V0+V2+V1+V3 +0.0033; its control -0.0003, margin +0.0036 (controls: V0s -0.0002, V0+V0s -0.0003) -> helps; inside vote5+filters: best cleaned input V0+V2+V1+V3 +0.0014; its control +0.0000, margin +0.0014 (controls: V0s +0.0000, V0+V0s +0.0000) -> helps; inside fusion+filters: best cleaned input V0+V3 +0.0009; its control -0.0005, margin +0.0015 (controls: V0s -0.0005, V0+V0s -0.0005) -> helps.
- **fl**: alone: best cleaned input V0+V3 +0.0083 (controls: none run) -> beats V0, no control run for this tool; inside vote5+filters: best cleaned input V0+V3 +0.0009 (controls: none run) -> beats V0, no control run for this tool; inside fusion+filters: best cleaned input V0+V3 +0.0002 (controls: none run) -> beats V0, no control run for this tool.
- **gaps**: alone: best cleaned input V0+V2+V1+V3 +0.0083; its control +0.0000, margin +0.0083 (controls: V0s -0.0003, V0+V0s +0.0000) -> helps; inside vote5+filters: best cleaned input V0+V2+V1+V3 +0.0004; its control -0.0002, margin +0.0006 (controls: V0s -0.0002, V0+V0s -0.0002) -> helps; inside fusion+filters: best cleaned input V0+V3 +0.0004; its control +0.0002, margin +0.0003 (controls: V0s -0.0001, V0+V0s +0.0002) -> helps.
- **transkun**: alone: best cleaned input V3 -0.0203 (controls: none run) -> does not beat V0; inside vote5+filters: best cleaned input V3 -0.0011 (controls: none run) -> does not beat V0.
- **bp**: alone: best cleaned input V2 +0.0341 (controls: none run) -> beats V0, no control run for this tool; inside vote5+filters: best cleaned input V4 +0.0006 (controls: none run) -> beats V0, no control run for this tool.

## dev24 guard (frozen inputs, GuitarSet dev24, macro mean F1 over 24 clips)

Frozen inputs: {'gaps-paper': 'V0+V2+V1+V3', 'fl': 'V0+V3', 'gaps': 'V4', 'transkun': 'V0', 'bp': 'V3'}. Gate: a drop of more than 0.005 fails (fl, gaps, vote5, vote5+filters for P2; fl, gaps, fusion, fusion+filters for P3); gaps-paper and Basic Pitch recorded only.

| row | V0 | frozen inputs | change | gates | passes |
|---|---|---|---|---|---|
| gaps-paper | 0.9146 | 0.9169 | +0.0024 | no |  |
| fl | 0.8957 | 0.8962 | +0.0004 | yes | yes |
| gaps | 0.8660 | 0.8694 | +0.0034 | yes | yes |
| bp | 0.7443 | 0.7539 | +0.0096 | no |  |
| vote5 | 0.9053 | 0.9073 | +0.0021 | yes | yes |
| vote5+filters | 0.9053 | 0.9073 | +0.0021 | yes | yes |
| fusion | 0.9097 | 0.9047 | -0.0051 | yes | NO |
| fusion+filters | 0.9098 | 0.9047 | -0.0052 | yes | NO |

P2's guard: pass; P3's guard: FAIL.

## Runs (gtr-run, lane notes2/C)

- r1978: C-C extension V3 transkun capo tuning standard closer september boats (2 cores, 826.41 s wall, exit 0)
- r1995: C-C dev24 guard: views V1-V4 of the 24 clips, gaps-paper on V1 V2 V3, fl on V3, gaps on V4, Basic Pitch on V3 (2 cores, 2075.3 s wall, exit 0)

Slot-minutes used by C-C: 48.4.

