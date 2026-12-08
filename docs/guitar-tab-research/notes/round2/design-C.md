# Round 2, lane C: clean the audio before the note finders (design)

Written 2026-12-08 by the design-C agent of the NOTES session, round 2. Binding: `PLAN.md` here, `../../DIRECTION.md`,
round 1's records (`../STATE.md`, `../results/`, `../frozen-rules.json`). Pilot work folder, with every script, cleaned
crop, roll, note list and log: `/home/user/notes/runs/round2/design-C/` (`bin/`, `audio/`, `rolls/`, `out/`, `logs/`).
Only numbers are here; no key, tab or audio. Nothing under `h2-*` was read, listed or run.

## In short

- **Aaron's ask for this lane:** take the slaps out, take the ringing out, and run the note finders again on cleaner
  audio.
- **Where cleaning can win.** Of the frozen vote's 684 edits over the six development songs (missed + invented), 220
  are at a slap or thump: 105 invented notes and 115 missed ones. Another 86 invented notes are a re-strike, or an octave
  or twelfth, of a note still ringing, and 20 missed notes are re-plucks of a ringing pitch. The rest are timing pairs
  (94, mostly the tuning song's key), tab-only key notes (73) and other (191).
- **What round 1 already showed.** Replacing the recording with its HPSS harmonic part lowered guitar-fl by 0.005 on
  capo and 0.016 on standard; Demucs's guitar stem raised guitar-gaps by 0.003 on the tuning song; Basic Pitch (without
  its range hint) on the HPSS harmonic part gained 0.094 on capo. E6: most slap notes are a ringing string shaken by the
  hit, and the time of the hit is not where the problem is.
- **Pilot: two guitar models (gaps-paper, fl) on three 60 s crops** (standard and closer, steel with slaps; tuning,
  nylon), seven cleaned versions ("views"). The two models react in opposite ways. Removing the percussive part helps
  gaps-paper on standard and tuning (+0.014 to +0.022) and hurts it on closer (-0.010 to -0.023); it hurts fl on every
  crop (-0.002 to -0.027). Removing it only at the key's own taps (an ORACLE gate) is worse than removing it everywhere
  (closer -0.068 gaps-paper, -0.118 fl): many taps fall on real notes. Taking away the ringing of confident notes removes 38 %
  of closer's invented notes but loses 10 % of the found ones (-0.018; -0.063 on tuning). The gentle ring push-down
  moves each model by at most 0.007 either way.
- **What holds on all three crops: gaps-paper on a cleaned view inside round 1's vote.** The 3-of-5 vote with
  gaps-paper run on the HPSS harmonic part instead of the recording: **+0.012 / +0.005 / +0.022** (standard / closer /
  tuning); with gaps-paper's rolls averaged over the recording and the margin-2 view: **+0.018 / +0.005 / +0.013**. The
  other four tools stay on the recording. The vote keeps the hidden notes the clean view brings back and drops most of
  the ghosts it brings out. Adding the cleaned gaps-paper as a sixth voter instead is never more than 0.0001 better
  than replacing it (-0.012 to +0.020 against round 1's vote, depending on k).
- **Evidence for lane J.** For the candidates two to four of the five tools share, the best cleaned view's onset roll
  ranks real above invented notes better than the original's on all six model-crop pairs (AUC +0.03 to +0.15 for
  gaps-paper, +0.01 to +0.05 for fl), but it is a different view each time; the plain mean over the views is at least
  as good as the original on all six (+0.001 to +0.098).
- **What to build:** the views of all six songs (V1 margin-2 percussive removal, V2 HPSS harmonic, V3 ring push-down,
  V4 percussive -6 dB, V5 Demucs without drums); the GAPS-family models (gaps-paper, gaps) and Basic Pitch on all of
  them, fl and Transkun only where the screen says; then (1) **per-tool view inside the frozen vote and fusion, chosen
  leave-one-song-out** (the main arm, and Aaron's question asked literally), (2) per-checkpoint roll means over views,
  (3) **per-note evidence for lane J** from every view plus a note-model ring fit shared with lane H. Time-gated slap
  removal is dropped.
- **Expected gain:** on vote5 or fusion, +0.005 to +0.02 on the songs with slaps or many ghosts and about 0 on the clean
  nylon songs: +0.004 to +0.010 on the six-song mean. The pilot crops were picked where the slaps are, so the whole-song
  gain will be smaller than the crops'. Up to about +0.01 more through lane J. Lane C alone will not reach 95.
- **Compute:** one view costs about 50 minutes of one 2-core slot for the five tools on the six songs (23 minutes for
  the two GAPS checkpoints, 2 for Basic Pitch). The plan is about 5.5 slot-hours, 3 to 4 hours of wall time on the
  shared box.

## What Aaron asked (this lane)

"if we know that the issue is that there's slaps and it screws up the guitar models, then perhaps there's a way that we
clean up the audio to not have any of those slaps. Or we also know that the ringing can cause issues. If we can remove
the ringings in some way to improve the performance of the model, then that's what we should do." (2026-12-08,
`PLAN.md`.) The round's goal is a held-out mean of 95 or more, with no missing notes and as few wrong ones as possible.

## Where the mistakes are now (the six development songs)

`bin/errs.py` (mir_eval matching as gtr-eval 0.12.1: onset 50 ms, pitch 50 cents, one to one) on round 1's whole-song
note lists (`/home/user/notes/runs/e7/_test/<S>/methods/` for capo, tuning, standard; `/home/user/notes/runs/e7/<S>/methods/`
for closer, september, boats). Each invented note gets one kind, in this order: **timing** (an unmatched key note of
the same pitch within 150 ms), **slap** (within 50 ms of a key tap), **ring** (the same pitch still sounding from a key
note that started more than 50 ms earlier), **octave** (12, 19 or 24 above, or 12 below, a key note sounding then),
**other**. Each missed note: timing, **slap** (within 80 ms of a key tap), **ring** (a re-pluck of a pitch still
sounding), **tab** (key `conf` = tab), other. Output: `out/baseline_errs.jsonl`.

The frozen primary, vote5+filters:

| song | F1 | found / key | invented: timing, slap, ring, octave, other | missed: timing, slap, ring, tab, other |
|---|---|---|---|---|
| capo (steel) | 0.9567 | 785 / 815 | 0, 21, 2, 2, 16 | 0, 11, 0, 2, 17 |
| tuning (nylon) | 0.8256 | 490 / 628 | 30, 0, 30, 0, 9 | 30, 0, 8, 33, 67 |
| standard (steel) | 0.9249 | 610 / 679 | 6, 24, 0, 0, 0 | 6, 48, 0, 8, 7 |
| closer (steel) | 0.8917 | 1017 / 1149 | 7, 60, 15, 24, 9 | 7, 56, 10, 19, 40 |
| september (nylon) | 0.9627 | 400 / 417 | 3, 0, 10, 0, 1 | 3, 0, 2, 8, 4 |
| boats (nylon) | 0.9374 | 217 / 232 | 1, 0, 1, 2, 10 | 1, 0, 0, 3, 11 |
| **total** | mean 0.9165 | | 47, 105, 58, 28, 45 | 47, 115, 20, 73, 146 |

gaps-paper alone invents 28 / 39 / 75 notes at slaps on capo / standard / closer and misses 13 / 60 / 54 there; fl
invents 59 / 77 / 122 at slaps. Roll fusion+filters (six-song mean 0.9174) has the same pattern with more slap ghosts
(47 / 37 / 75) and fewer misses.

What the slap notes are (`bin/union.py`, `out/union.jsonl`): of the vote's invented notes at taps, 13 of 21 (capo),
13 of 29 (standard) and 26 of 61 (closer) repeat a pitch that is still ringing, and 2, 7 and 12 are an octave or
twelfth of one. Of the key notes near taps that the vote misses, 4 / 30 / 35 (capo / standard / closer) are found by
at least one of the five tools. The union of the five finds all but 10 / 68 / 31 / 61 / 5 / 4 key notes (capo / tuning
/ standard / closer / september / boats): 179 key notes no tool finds.

So on the steel songs the slaps cost about as many missed notes as invented ones; on the nylon songs the ringing is
the main kind of invented note that is not a timing question.

## What round 1 already knows about cleaning

| run (round 1, step 2) | what | onset F1, original -> cleaned |
|---|---|---|
| n-03-sep07 | guitar-fl on the librosa HPSS harmonic part (kernel 31, margin 1, n_fft 2048, hop 512), whole song | capo 0.9199 -> 0.9145 (P 0.884 -> 0.864, R 0.958 -> 0.971); standard 0.8917 -> 0.8758 |
| n-02-sep01 | guitar-gaps on the htdemucs_6s guitar stem | tuning 0.8299 -> 0.8329 |
| sep-07 | Basic Pitch (no range hint) on the HPSS harmonic part | capo 0.689 -> 0.783; standard 0.664 -> 0.685; tuning 0.626 -> 0.625 |
| sep-01 / 02 / 03 | Basic Pitch on Demucs guitar / other stems | -0.006 to +0.011 |

From `/home/user/gtv/experiments/<S>/<run>/result.json`. E6 (`../results/e6-slaps.md`): the HPSS percussive onset
detector (v-03) fires on nearly every pluck; the Demucs drums detector (v-04) is precise on capo (0.96) and misses most
thumps on standard; even the key's own taps as a gate give a slap test only 0.37 / 0.13 / 0.04 of the oracle's gain on
gaps-paper / vote3 / vote5; most slap notes are a ringing string re-triggered by the hit. E4 (`e4-haze.md`): templates
fitted to the recording "hear a missing note" in 84-97 % of the bars where a tool missed a heard note, but did not refine
the vote. Literature behind the cleanups: median-filter HPSS (Fitzgerald, DAFx 2010) and its margin / residual
extension (Driedger, Müller, Disch, ISMIR 2014); spectral subtraction (Boll, IEEE TASSP 1979); iterative estimation and
cancellation of detected notes (Klapuri, IEEE TSAP 2003); Hybrid Transformer Demucs (Rouard, Massa, Défossez, ICASSP
2023); WPE dereverberation (Nakatani et al., IEEE TASLP 2010).

## The pilot

**Set-up.** Three 60 s crops of the mono recordings: standard 40-100 s (steel, 93 key taps, 210 key notes scored),
closer 70-130 s (steel, 103 taps, 271 notes), tuning 25-85 s (nylon, no taps, 207 notes). The steel crops were chosen
where the taps are dense (standard has none before 37 s). Scored on key notes and estimates with onsets 1 s inside the
crop (`errs.py --crop`). The original crop reproduces the whole-song gaps-paper in that window exactly (standard
0.8676, 177 found of 198 estimates; tuning 0.8131, 161 of 189), so cropping costs nothing. Two guitar models at their
default thresholds: gaps-paper (the best single tool) and fl (the one most fooled by slaps).

**The views** (all key-free except the one marked ORACLE). Each is a gain on the STFT of the mono recording,
resynthesised with the recording's own phase.

| view | what | script |
|---|---|---|
| orig | the crop | `bin/clean.py` |
| hpss-m1 | X (1 - M_p): librosa HPSS percussive soft mask, median filters 31 frames x 31 bins, power 2, margin 1, n_fft 2048, hop 512 (= the harmonic part, round 1's setting) | `bin/clean.py` |
| psub-m2 | the same with percussive margin 2: only clearly percussive bins go, harmonic and residual stay | `bin/clean.py` |
| psub-m1-6db | X (1 - 0.5 M_p), margin 1: the percussive part 6 dB down | `bin/clean.py` |
| gate-det | hpss-m1's removal only within -20 / +60 ms of a detected hit (E6's `events.csv`, conf >= 0.35, fitted on capo; 69 events) | `bin/clean.py --events` |
| gate-key | the same at the key's taps: ORACLE | `bin/clean.py --oracle-taps` |
| decaysub | model-free ring push-down: per bin, the ring predicted from at least 30 ms earlier (a decaying peak hold, decay time 1.2 s at 100 Hz falling as f^-0.6, kept within 0.1-2.5 s) is pushed down to -10 dB; rises pass (STFT 4096 / hop 441) | `bin/decaysub.py` |
| ringsub | note-model ring subtraction: for the vote's notes that four or five tools share (not an octave, twelfth or double octave above another started within 1 s), each partial's three bins get a decay fitted from the recording (90 ms moving median of the log magnitude, line fit over 0.6 s); the fitted ring from 80 ms after the onset until the same pitch starts again or 4 s is subtracted at 1.5 times, floor -20 dB | `bin/ringsub.py` |

Commands (venv `/home/user/notes/envs/riley`; the scripts are in the pilot folder's `bin/`):

```
python -I bin/clean.py standard 40 100 audio --events /home/user/gtv/notes/standard/slaps/events.csv --cut 0.35 --oracle-taps
python -I bin/clean.py closer 70 130 audio --oracle-taps ; python -I bin/clean.py tuning 25 85 audio
python -I bin/decaysub.py audio/<crop>.orig.wav audio/<crop>
python -I bin/ringsub.py audio/<crop>.orig.wav <t0> <round-1 vote5.csv of the song> audio/<crop> --beta 1.5 --min-support 4 --ignore-offsets
gtr-run --lane notes2/design-C --tool riley-<ckpt> --label "..." -- /home/user/notes/envs/riley/bin/python -I \
  /home/user/notes/methods/riley/riley_post.py <crop views>.wav --checkpoint <ckpt> --threads 2 --out-dir rolls/<ckpt>
python -I bin/errs.py --crop <t0> <t1> <song> <notes.csv> ...   # and bin/gain.py, bin/evid.py, bin/tta.py, bin/vote_crop.py
```

Runs (all lane notes2/design-C, 2 cores): r1759 gaps-paper on 11 crops of standard and closer (453 s wall, 660 CPU s),
r1760 gaps-paper on 3 ring crops (132 s), r1764 gaps-paper on 5 tuning crops (219 s), r1767 fl on the 11 crops (343 s,
after waiting 1,173 s for a slot), r1772 fl on 6 more crops (214 s). The cleanups: 13-37 s for the six HPSS views of a
crop (under a load of 7 to 12), 2 s for decaysub, 4-10 s for ringsub.

**A. Each view as the model's input** (F1 change against orig; in brackets found / estimates on orig):

| view | gaps-paper standard (177 / 198) | gaps-paper closer (227 / 285) | gaps-paper tuning (161 / 189) | fl standard (196 / 232) | fl closer (230 / 300) | fl tuning (156 / 184) |
|---|---|---|---|---|---|---|
| orig F1 | 0.8676 | 0.8165 | 0.8131 | 0.8869 | 0.8056 | 0.7980 |
| hpss-m1 | **+0.022** | -0.023 | **+0.022** | -0.019 | -0.014 | -0.002 |
| psub-m2 | +0.014 | -0.010 | +0.022 | -0.027 | -0.024 | -0.005 |
| psub-m1-6db | +0.010 | -0.002 | | -0.013 | -0.011 | |
| decaysub | +0.004 | +0.003 | -0.004 | -0.007 | +0.002 | +0.003 |
| gate-det | -0.008 | | | -0.072 | | |
| gate-key (ORACLE) | +0.016 | -0.068 | | -0.113 | -0.118 | |
| ringsub | | -0.018 | -0.063 | | | |

Invented and missed notes at slaps on the steel crops (orig -> view):

| view | gaps-paper standard | gaps-paper closer | fl standard | fl closer |
|---|---|---|---|---|
| hpss-m1 | invented 19 -> 11, missed 21 -> 16 | 28 -> 39, 22 -> 19 | 26 -> 37, 8 -> 7 | 41 -> 39, 16 -> 24 |
| psub-m2 | 19 -> 24, 21 -> 12 | 28 -> 41, 22 -> 10 | 26 -> 46, 8 -> 3 | 41 -> 53, 16 -> 15 |
| decaysub | 19 -> 13, 21 -> 26 | 28 -> 22, 22 -> 23 | 26 -> 21, 8 -> 14 | 41 -> 31, 16 -> 21 |

- **Removing the percussive part brings back notes hidden under the slaps** (gaps-paper's misses at slaps fall by up to
  12 a crop) **and brings out ghosts of the shaken strings** (margin-2 view: invented at slaps up by 5 to 20 for both
  models on both steel crops). For gaps-paper, the GAPS model trained on classical guitar with no slaps, the first wins on standard and the
  nylon crop. For fl, which already finds most of the hidden notes (8 and 16 missed at slaps), only the second is left.
- **The time gate fails for both models, the key's own taps included.** Gareth Evans often thumps and plucks a bass note
  at the same instant, and no mask takes one away and leaves the other: with the oracle gate gaps-paper finds 25 and fl
  40 fewer key notes on closer. The abrupt gain change it makes also creates new ghosts in ringing notes (fl on standard:
  ring ghosts 7 -> 42). This matches E6.
- **Ring removal as an input:** decaysub trades found notes for fewer ghosts in about equal numbers (gaps-paper on
  closer: invented 58 -> 49, found 227 -> 222). ringsub removes the right things (closer: invented 58 -> 36, slap
  ghosts 28 -> 16, octave ghosts 13 -> 7) but the model then misses real notes whose sustain was taken (found 227 -> 204;
  tuning 161 -> 138). The note-model ring subtraction is not a model input in this form.

**B. gaps-paper's rolls averaged over views** (`bin/tta.py`, then the package's own decoder at the default
thresholds, `riley_post.py --from-npz`; nothing fitted):

| views averaged | gaps-paper standard | closer | tuning | fl standard | closer | tuning |
|---|---|---|---|---|---|---|
| orig alone | 0.8676 | 0.8165 | 0.8131 | 0.8869 | 0.8056 | 0.7980 |
| orig + psub-m2 | 0.8937 | 0.8175 | **0.8296** | 0.8673 | 0.8021 | **0.7990** |
| orig + psub-m2 + decaysub | 0.8949 | 0.8157 | 0.8150 | | | |
| orig + hpss-m1 + psub-m2 (+ decaysub for gaps-paper, and for fl on tuning) | **0.8971** | 0.8187 | 0.8271 | 0.8756 | **0.8092** | 0.7896 |
| orig + psub-m1-6db (+ decaysub for gaps-paper) | 0.8747 | **0.8208** | | 0.8764 | 0.8084 | |

For gaps-paper the mean of orig and psub-m2 gains +0.026 / +0.001 / +0.017 and finds 8, 6 and 7 more key notes: never
a loss. For fl it loses 0.020 on standard. So view sets are a per-model choice.

**C. Inside round 1's vote** (`bin/vote_crop.py`: the 3-of-5 vote of fl, gaps, gaps-paper, Transkun and Basic Pitch,
median onset, no filters; the other tools are round 1's whole-song lists cut to the crop):

| gaps-paper's input in the vote | standard | closer | tuning |
|---|---|---|---|
| orig (round 1's vote) | 0.9167 (187 / 198) | 0.8231 (221 / 266) | 0.8247 (160 / 181) |
| hpss-m1 | 0.9291 (+0.012) | 0.8281 (+0.005) | **0.8462 (+0.022)** |
| psub-m2 | 0.9272 (+0.011) | 0.8250 (+0.002) | 0.8418 (+0.017) |
| mean of orig + psub-m2 rolls | 0.9343 (+0.018) | 0.8278 (+0.005) | 0.8376 (+0.013) |
| mean of orig + hpss-m1 + psub-m2 + decaysub rolls | **0.9366 (+0.020)** | 0.8229 (+0.000) | 0.8359 (+0.011) |
| mean of orig + psub-m2, and fl on decaysub | 0.9193 (+0.003) | 0.8272 (+0.004) | 0.8477 (+0.023) |
| instead: gaps-paper on psub-m2 as a sixth voter, k 3 / k 4 | 0.9052 / 0.9082 | 0.8237 / 0.8173 | 0.8416 / 0.8198 |

The vote keeps what the cleaned gaps-paper brings back (standard +5, closer +5, tuning +5 found) and other tools'
disagreement removes most of the extra ghosts, so even closer, where gaps-paper alone lost 0.023 on hpss-m1, gains.
A sixth voter is never better than the replacement by more than 0.0001 (with hpss-m1 on closer, k 3: 0.8282 against
0.8281): at k 3 it adds the ghosts as votes, at k 4 it loses notes.

**D. Evidence for lane J.** Candidates = clusters of the five tools' whole-song notes (round 1, original audio; 50 ms,
same pitch) in the crop; the label comes from the key, for measuring only. The value: the model's largest onset-roll
value at the pitch within 50 ms, on each view (`bin/evid.py`). AUC, real against invented (0.5 = no use), for the
candidates that two to four of the five tools have (the ones a vote or a judge must decide):

| roll | gp standard (81, 51 real) | gp closer (134, 78) | gp tuning (70, 46) | fl standard | fl closer | fl tuning |
|---|---|---|---|---|---|---|
| orig | 0.613 | 0.756 | 0.676 | 0.788 | 0.723 | 0.617 |
| hpss-m1 | **0.766** | 0.697 | 0.668 | **0.841** | 0.698 | 0.607 |
| psub-m2 | 0.708 | 0.727 | **0.738** | 0.824 | 0.724 | 0.600 |
| psub-m1-6db | | | | 0.835 | **0.737** | |
| decaysub | 0.639 | **0.785** | 0.666 | 0.797 | 0.722 | **0.665** |
| mean of the views run | 0.711 | 0.761 | 0.689 | 0.837 | 0.728 | 0.618 |

At the key's taps only (gaps-paper, 64 candidates on standard, 82 on closer): orig 0.643 / 0.740, hpss-m1 0.840 / 0.710,
decaysub 0.658 / 0.779. Over all candidates, the change "psub-m2 minus orig" in gaps-paper's roll alone has an AUC of
0.774 (standard), 0.629 (closer) and 0.832 (tuning): a note whose roll rises when the percussive part goes is likely
real. The useful view changes with the song and the model, so J should get all of them and learn the weights LOSO.

**E. What a view adds to the candidate pool** (`bin/gain.py`): the percussive views find 6 to 12 key notes per crop
that gaps-paper misses on the original, nearly all at slaps, but only 0 to 2 that none of the five tools found on the
original. Cleaning helps choose; it does not raise the union ceiling.

## What to build

Everything key-free, deterministic, per song. Six development songs (capo, tuning, standard, closer, september,
boats); GuitarSet dev24 as a guard and as extra fitting data.

**C1. The views.** One script, `views.py <song> <view>`, writes the view of the whole song from
`/home/user/gtv/songs/<S>/<S>.wav` (stereo; the gain is computed on the mono mix and applied to both channels, so the
mono view equals the mean of the stereo view's channels, the Riley models get mono and Transkun and Basic Pitch get
stereo as in round 1) plus a recipe JSON (parameters, SHA-256 of input and output, seconds).

| id | view | why |
|---|---|---|
| V0 | orig | round 1's outputs are reused, not re-run |
| V1 | psub-m2 | best partner in gaps-paper's roll mean; most recall at slaps |
| V2 | hpss-m1 | best single replacement for gaps-paper in the vote; best judge at slaps on standard for both models |
| V3 | decaysub | the only view that never cost more than 0.007; best judge on closer (gaps-paper) and tuning (fl) |
| V4 | psub-m1-6db | the mildest percussive view; best fl judge on closer |
| V5 | demucs-nodrums: recording minus htdemucs_6s's drums stem | a learned separator instead of median filters; round 1's v-04 drums stem was precise on capo |
| V6 | ringsub v2 | evidence only (C5); a model input only if a crop check passes |

A small HPSS sweep on crops (one 60 s crop per song, gaps-paper only, inside the vote as in table C): percussive margin
{1, 1.5, 2, 3} x median kernels {17, 31} x n_fft {2048, 4096}, chosen LOSO on the crop means. If the best is within
0.003 of the pilot's settings, keep the pilot's.

Not built: time-gated slap removal (it fails with the key's own taps), WPE dereverberation (these are close-miked
recordings and the ringing is the strings; it belongs to lane R's room-reverb probe), frequency-band slap filters (the
slap and the pluck share the bands; nothing suggests a split helps, and each extra view costs about 50 slot-minutes).

**C2. Per-tool view inside the frozen methods (the main arm).** For each of the five tools, the input it runs on: one
view or a roll mean over a declared view set (Riley checkpoints only: {V0+V1}, {V0+V2+V1+V3}, {V0+V4}, {V0+V3}),
chosen LOSO: for each development song, the choice with the best mean F1 of **vote5+filters** over the other five songs,
the tools chosen one at a time in round 1's reliability order (gaps-paper, fl, gaps, Transkun, Basic Pitch) with the
others fixed, ties to orig. Then vote5+filters and fusion+filters exactly as frozen in round 1 (`e1lib`, `filters.py`,
`fuse_decode.py`), on those inputs. This answers Aaron's question as he asked it, and the pilot says it is where the
gain is. Reported beside it: each tool alone on each view (table A for the six whole songs).

**C3. Per-checkpoint roll means outside the vote.** gaps-paper (and gaps) decoded from the mean of its rolls over the
view set C2 chose, at the default threshold; and round 1's fusion (mean over the three checkpoints, threshold 0.275) on
the per-checkpoint view means. Reported as rows; the fusion row competes with C2's vote for the lane's frozen method.

**C4. Evidence for lane J.** For every candidate J proposes (J owns the candidate list; C reads it): for each view v and
tool t, `has_<t>@<v>` (a note of that pitch within 50 ms); for the Riley tools `on_<t>@<v>` (largest onset roll within
50 ms) and `fr_<t>@<v>` (frame roll 30-80 ms after); the mean over views; the change `on_<t>@V1 - on_<t>@V0`;
`perc_share` (the HPSS percussive mask averaged over the candidate's partial bins, -20 to +40 ms); and C5's ring
features.

**C5. The ring model (ringsub v2), as evidence.** The pilot's ring subtraction removes the right things but the models
then lose real notes, so its main use is a number per candidate. v2:
- confident notes = round 1 vote notes that all five tools share, minus ghost suspects (an octave, twelfth or two
  octaves above another confident note started up to 1 s before);
- per partial (inharmonicity searched within 40 cents), per bin, a decay fitted from the recording (moving-median
  envelope); the ring lasts until the same pitch starts again, another confident note on the same string starts (round
  1's strings filter assigns strings), or it has fallen 40 dB;
- per candidate: `ring_explained` (the share of its partials' energy in the 60 ms after its onset that the predicted ring
  of earlier notes explains), `attack_resid_db` (the rise at its partials in the residual, 0-60 ms against -60 to -10
  ms), `ghost_of` (the interval, 0, 12, 19 or 24, to the confident note whose ring explains it most, or none);
- iterate once: the notes J or the vote keeps after the first pass become the confident set of the second;
- write the fitted rings (`ringmodel.npz`: note, partial, bin, amplitude, decay time) for lane H, whose haze v2 needs a
  length per note and templates learned from the recording: one ring model for both lanes, not two;
- one crop check as a model input (beta 1.0, keep 0.12 s, five-tool confident set only); it becomes a view only if it
  loses no found notes on the three pilot crops.

**C6. Demucs without drums (V5).** `demucs -n htdemucs_6s` (demucs 4.1.0 in `/home/user/gtv/tools/venv-torch`). Its
weights are not on the box now: `adefossez/HTDemucs-6s` `5c90dfd2.safetensors`, 54,885,744 bytes, from the Hugging Face
hub (round 1's source-separation record: code MIT; the author says the weights' licence is not stated and is likely
non-commercial for the 6-source model). The view = recording minus the drums stem; bass, guitar, piano and other stay
(on solo guitar they all carry guitar). Fallback without a download: the fine-tuned `guitar_htdemucs_6s.pt` already on
the box (330 MB, round 1's sep-03). About 0.8 s per second of audio on 2 cores (round 1: 144 s for standard, 185 s for
capo). Screened like V1-V4; dropped if it does not beat V2 for gaps-paper in the vote on the LOSO mean.

## Inputs and outputs

Work folder `/home/user/notes/runs/round2/C/` (outside git):

| path | what |
|---|---|
| `bin/` | `views.py`, `decaysub.py`, `ringsub.py`, `run_view.sh` (the tools on one view of one song through gtr-run; skips what exists), `tta.py`, `methods.py` (C2, C3), `evidence.py` (C4, C5), `errs.py`, `score.py` (gtr-eval CLI for every number of record) |
| `views/<S>/<view>.wav`, `<view>.mono.wav`, `<view>.json` | the view (stereo PCM 24-bit and mono float32, 44.1 kHz) and its recipe; deleted after the tools have run (the recipe remakes it bit for bit in about a minute) |
| `out/<S>/<view>/<tool>/notes.csv` | onset,offset,pitch,velocity,string,fret,conf (round 1's CSV); Riley tools also `<S>.npz` rolls, saved float16 with `np.savez_compressed` (round 1's float32 npz is 32 MB for closer) |
| `out/<S>/orig/<tool>/` | links to round 1's outputs (`/home/user/notes/runs/e7/_test/<S>/`, `/home/user/notes/runs/e7/<S>/`), not re-run |
| `out/<S>/methods/<method>.csv` | onset,offset,pitch,support,conf for every C2 and C3 method, and the `+filters` versions with round 1's frozen filters |
| `out/<S>/evidence.csv` | C4 and C5: onset,offset,pitch,support,conf (J's candidate), then the feature columns named above; `evidence.schema.json` describes each |
| `out/<S>/ringmodel.npz` | C5's fitted rings, for lane H |
| `scores.json`, `tables.md` | every score, every LOSO choice, every breakdown |

Handoff (round 1's form): `/home/user/gtv/notes/<S>/c-<method>/notes.csv` and
`/home/user/gtv/notes/<S>/c-evidence/evidence.csv`, each with a `source.json`.

## How it is scored

- Scorer of record: gtr-eval 0.12.1 `notes` (onset F1 at 50 ms and 50 cents, one to one); every whole-song number is
  re-scored with the CLI. The in-process breakdown (`errs.py`) gives invented notes by kind (timing, slap, ring, octave,
  other), missed notes by kind, and found notes lost against the original.
- Per tool and per method: F1 on each of the six songs, the six-song mean, the steel mean (capo, standard, closer) and
  the nylon mean (tuning, september, boats), and the change against the same method on the original audio.
- **LOSO for every choice:** the view or view set per tool (C2), the HPSS setting, J's weights on C4 features. For song S
  the choice is the best mean over the other five songs; ties go to the plainest (orig first, then fewer views).
  GuitarSet dev24 (24 clips, no slaps, standard tuning) is a guard: a choice that lowers gaps-paper or vote5 on dev24 by
  more than 0.005 is reported and not frozen. dev24 may also be pooled into J's fit.
- **Selection rule, declared before any whole-song view run:** the lane's candidate for freezing is the C2 or C3 method
  with the higher six-song LOSO mean, if it beats its round-1 counterpart (vote5+filters 0.9165, fusion+filters 0.9174)
  on the mean, loses no more than 0.005 on any song, and passes the dev24 guard. Otherwise C freezes no method and
  hands only evidence to J. The per-tool tables are reported whatever they show, because they answer Aaron's question.
- The pilot crops belong to development songs; the pilot chose only the list of views and view sets above, which is now
  fixed.

## Expected gain and why

- **In the vote:** gaps-paper on a cleaned view gained +0.005 to +0.022 inside vote5 on all three crops. The steel crops
  were picked where the slaps are dense, and standard's first 37 s and capo's few slap misses dilute it over whole songs;
  september and boats have little left for cleaning to fix. Expect **+0.005 to +0.02 on standard, closer and tuning,
  0 to +0.005 on capo, about 0 on september and boats: +0.004 to +0.010 on the six-song mean**, from C2.
- **Through lane J:** the disputed candidates are where the score is lost, and the mean over cleaned views ranks them
  at least as well as the original on all six model-crop pairs, much better on standard (+0.05 to +0.10). The slap edits are 220 of the vote's 684; fixing a third of them
  is about +0.02 on standard and closer and +0.007 on capo (about +0.008 on the six-song mean).
- **Ringing:** the ring model removes octave and ring ghosts (closer: 13 -> 7 octave), at a cost in found notes that a
  judge avoids by using it as a feature. The tuning song's 30 ring ghosts and 30 timing pairs are mostly the key's
  rolled-chord timing (round 1, N-E0), so little is expected there.
- **Not expected:** new notes that no tool finds (the views add 0 to 2 per crop beyond the union). The 179 key notes no
  tool finds stay a problem for lanes H and J (lower thresholds, haze adds).

## Compute

Round 1's measured wall seconds per song on one 2-core slot (gtr-run ledger: r1330-r1342 for the first three songs,
r1562-r1574 for the other three; Transkun and Basic Pitch on capo, tuning, standard from N-E1's table):

| song (s of audio) | fl | gaps | gaps-paper | Transkun | Basic Pitch |
|---|---|---|---|---|---|
| capo (227.9) | 155 | 140 | 170 | 160-185 | 11-15 |
| tuning (187.4) | 139 | 111 | 169 | 160-185 | 11-15 |
| standard (177.0) | 120 | 108 | 102 | 160-185 | 11-15 |
| closer (246.3) | 134 | 131 | 167 | 197 | 39 |
| september (153.5) | 108 | 103 | 87 | 104 | 9 |
| boats (67.1) | 38 | 39 | 40 | 52 | 7 |
| **six songs (1,059 s)** | **694** | **632** | **735** | **about 860** | **about 95** |

One view for all five tools on the six songs: about 50 slot-minutes; gaps-paper and gaps: 23; Basic Pitch: 2. The
pilot ran the Riley models at 0.52 to 0.83 s per second of audio under a load of 7 to 12 (round 1: 0.55 to 0.75).

| step | what runs | slot time |
|---|---|---|
| views V1-V4, six songs | HPSS and decaysub scripts | about 10 min CPU |
| HPSS sweep on crops | gaps-paper, 16 settings x 6 crops of 60 s, vote on crops | about 60 min (8 settings if the box is busy) |
| screen | gaps-paper and gaps on V1-V4; Basic Pitch on V1-V4; fl on V3 and V4 | about 125 min |
| V5 Demucs | separation (14 min) + gaps-paper and gaps (23 min) | about 40 min |
| C5 ring model | fits and features, all songs; one crop check as input | about 10 min |
| fl and Transkun on the view C2 picks most for them, if any | | up to 40 min |
| dev24 guard | gaps-paper, gaps and Basic Pitch on the chosen views (654 s of audio) | about 30 min |
| methods, evidence, scoring | votes, decoding, features, gtr-eval | about 15 min |
| **total** | | **about 5.5 slot-hours; 3 to 4 hours of wall time with two slots on a shared box** |

Disk: a view of the six songs is 190 MB mono float32 plus 280 MB stereo 24-bit; float16 compressed rolls about 8 MB a
tool and song. Peak under 2.5 GB if each view is deleted after its tools run; keep 3 GB free on /. Nothing to install
for V1-V4 and C5 (librosa, numpy, scipy in `/home/user/notes/envs/riley`). V5 needs the 55 MB Demucs weights (or uses
the fine-tune already on the box).

## Risks

- **The models are trained on natural recordings, and they disagree about cleaned ones.** fl loses on every percussive
  view; gaps-paper gains on two crops of three. A tool-by-tool LOSO choice inside the vote is the protection; a
  one-view-for-all rule would fail.
- **Slaps and plucks at the same instant.** No mask separates a thump from a bass note struck with it (the oracle gate
  shows it). Percussive views bring out shaken-string ghosts as well as hidden notes; the vote and J must decide those.
- **Song dependence and six songs.** The best view differs by crop and model. With four view sets, five tools and an
  HPSS setting the LOSO choices can still overfit; the declared list, the order of choice and the dev24 guard limit it.
  Only three songs have slaps.
- **The pilot crops were picked where the slaps are**, and the pilot itself chose the view list on development songs.
  The held-out songs decide.
- **Compute contention.** Lanes H, J and K share the four cores; the fl pilot waited 20 minutes for a slot. fl and
  Transkun run on views only where the screen says.
- **The ring model depends on the notes it starts from.** A wrong confident note subtracts real energy; a ghost that all
  five tools share is kept and its "sustain" removed. It is evidence weighed by J, not a filter.
- **Nylon songs.** Percussive views helped gaps-paper on the one nylon crop (+0.022) and cost fl 0.002 to 0.005; nylon
  plucks look percussive (E6: every detector fires on them). The six-song LOSO and dev24 decide.
- **New held-out songs.** If none of lane K's songs has slaps, lane C's gain there is the nylon and ringing part only.

## For the film

- **Pictures.** The three-strip spectrogram (recording / what was taken away / what is left) for the slap removal and
  for the ring removal, on a few seconds of capo or standard (`out/closer_ring_80-88.png` is the pilot's version on
  closer, for the team only). One bar's piano roll on the recording and on the cleaned view: the hidden bass note under
  a slap appears, and a shaken-string ghost appears with it; then the vote keeps the first and drops the second. The
  two models side by side, one helped and one hurt by the same cleaning. Bars of invented notes by kind (slap, ring,
  octave) and of missed notes at slaps, before and after.
- **Sounds.** The percussive part alone (the player's slaps as a drum track), the cleaned guitar, the ring-removed
  residual (only attacks: it sounds plucked and dry), and an A/B of one slap bar.
- **The story the numbers tell.** Cleaning the audio and handing it back to the same model helps one model and hurts
  another; letting the cleaned version be one voice among several is what held on every song in the pilot.
- Rules: capo and standard material can be shown and heard as in AO-111. Closer, september and boats are shown by counts
  only unless the film session decides otherwise; nothing of the new held-out songs.

## Order of work

1. `views.py`, `run_view.sh`, `errs.py`, `score.py`; check that V0's path reproduces round 1 (one tool on one song re-run,
   F1 equal to 6 decimals) and that a whole-song view equals the pilot's crop of it away from the crop's edges.
2. C5's ring features and the C4 evidence on the original view first, so lane J can start; `ringmodel.npz` to lane H.
3. The HPSS sweep on crops; fix V1 and V2's settings.
4. The screen: gaps-paper, gaps and Basic Pitch on V1-V4; fl on V3 and V4. Add their columns to `evidence.csv` as each
   finishes.
5. V5 (Demucs) screen.
6. C2 and C3 with the LOSO tables; fl and Transkun on a view only if C2 would pick one for them from the screen's
   crops.
7. dev24 guard; tables; `results/c-clean.md` (round 2) with a checker's section, the handoff, and the files to hash
   for `frozen-rules-2.json`.

## Pilot files

`/home/user/notes/runs/round2/design-C/`: `bin/clean.py`, `decaysub.py`, `ringsub.py`, `errs.py`, `gain.py`,
`evid.py`, `tta.py`, `vote_crop.py`, `union.py`, `spec_pic.py`, `show.py`; `audio/` (the crops and views, 60 s each,
with `*.clean.json`, `*.ringsub.json`, `*.decaysub.json`); `rolls/gaps-paper*/`, `rolls/fl*/` (notes and rolls per
view); `out/baseline_errs.jsonl`, `out/union.jsonl`, `out/pilot_*.jsonl`, `out/closer_ring_80-88.png`; `logs/`.
