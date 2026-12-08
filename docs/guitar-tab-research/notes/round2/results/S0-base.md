# NOTES round 2, unit S0: the shared base (builder's record)

Unit S0 of `../BUILD.md`, built 2026-12-08 07:00-07:20 UTC by the S0 builder. Everything lives under
`/home/user/notes/runs/round2/shared/` (scripts in `shared/bin/`) and `/home/user/notes/runs/round2/cands/<S>/`. Six
development songs: capo, tuning, standard, closer, september, boats. No `h2-*` file was listed, opened or run.
Markers: `s0-base` 07:07:02 (rewritten 07:17:29, see "Deviations"), `s0-all` (this record's time).

## Runs (gtr-run lane notes2/S0)

| run | what | cores | wall s |
|---|---|---|---|
| r1787 | `facts.py`: songs.json, facts | 2 | 28.5 |
| r1788 | `confident.py`, six songs | nolock | 4.3 |
| r1790 | round 1's `methods.py` into `ref/` (E7ROOT=shared/ref) | nolock | 8.6 |
| r1791 | `confident.py` again (r2lib reads sorted as e1lib): output byte-identical to r1788 | nolock | 4.4 |
| r1792 | `hits.py`, six songs | 2 | 222.5 |
| r1794 | `cands.py` v1, six songs | 2 | 9.4 |
| r1796 | `candrecall.py` (key side, gtr-eval) | nolock | 7.7 |
| r1803 | `score_ref.sh`: 108 reproduced lists scored | nolock | 233.0 |
| r1807 | `facts.py` again (no timing field; same values) | 2 | 5.0 |
| r1810 | `cands.py` v1 again (keeps the recall; cands.csv byte-identical) | 2 | 10.3 |

Slot time: 4.6 slot-minutes of 20.

## songs.json and facts

From the song records (`video/songs.json` slots capo, tuning, standard; `notes/heldout/<slug>.md`); length from the
WAV header; cents = 100 x `librosa.estimate_tuning` on the mono WAV at 22,050 Hz (librosa 0.11.0). No key value.

| song | strings | tuning (MIDI) | capo | range | length s | cents |
|---|---|---|---|---|---|---|
| capo | steel | 40 45 50 55 59 64 | 3 | 43-84 | 227.921 | +3.0 |
| tuning | nylon | 38 43 48 53 57 60 | 0 | 38-80 | 187.371 | -10.0 |
| standard | steel | 40 45 50 55 59 64 | 0 | 40-84 | 177.001 | +3.0 |
| closer | steel | 40 45 50 55 57 62 | 1 | 41-82 | 246.301 | +1.0 |
| september | nylon | 38 43 50 55 59 62 | 2 | 40-82 | 153.530 | +5.0 |
| boats | nylon | 40 45 50 55 59 64 | 0 | 40-84 | 67.094 | 0.0 |

## hits

`hits/<S>.csv` time,strength,top10: v-03 (HPSS default on the stereo WAV, `onset_detect` defaults on the mean of the
percussive channels), strength = the onset envelope at the hit's frame, top10 = the ceil(10 %) strongest.

| | capo | tuning | standard | closer | september | boats |
|---|---|---|---|---|---|---|
| hits | 910 | 759 | 505 | 1028 | 548 | 308 |
| top10 | 91 | 76 | 51 | 103 | 55 | 31 |
| top10's lowest strength | 11.918 | 6.267 | 11.855 | 14.728 | 6.986 | 7.173 |

Capo, tuning, standard: times equal round 1's v-03 `taps.txt` (910 / 759 / 505 hits, largest difference 0.0 s).

## confident notes

`confident/<S>.csv` onset,offset,pitch,support,conf,tier. Vote notes = round 1's vote5 inside the range rule; conf =
the mean roll's onset output at the pitch, maximum within +-50 ms. conf5 = all five tools and not a ghost suspect
(12, 19 or 24 above a five-tool note that started 0 to 1.0 s earlier); conf3 = the other 3-of-5 notes with conf >=
0.5 (ghost suspects with conf >= 0.5 land here).

| | capo | tuning | standard | closer | september | boats |
|---|---|---|---|---|---|---|
| vote5 notes in range | 826 | 559 | 640 | 1132 | 414 | 231 |
| five-tool notes | 712 | 413 | 475 | 804 | 334 | 188 |
| ghost suspects | 70 | 33 | 21 | 72 | 43 | 29 |
| conf5 | 642 | 380 | 454 | 732 | 291 | 159 |
| conf3 | 150 | 123 | 117 | 282 | 114 | 48 |

Design H2.3's set = rows with conf >= 0.5; design C5's set = tier conf5.

## ref: round 1's frozen methods reproduced

`methods.py` SHA-256 `2bd06913...c1d753c`, `e1lib.py` `be6dd9a4...a4cf5`, `fuse_decode.py` `5248df4b...52e2`,
`filters.py` `62076d2e...f1e`: equal to `../../frozen-rules.json`. Run with E7ROOT=`shared/ref` on links to round 1's
tool outputs: 18 lists a song, 108 CSVs, every one byte-identical to round 1's `methods/` CSVs.

Scored by `score.sh` (gtr-eval 0.12.1, fold `ref`):

| method | capo | tuning | standard | closer | september | boats | mean | eval ids |
|---|---|---|---|---|---|---|---|---|
| vote5+filters (P0) | 0.9567 | 0.8256 | 0.9249 | 0.8917 | 0.9627 | 0.9374 | 0.9165 | e3715 e3733 e3751 e3769 e3787 e3805 |
| fusion+filters (P1) | 0.9385 | 0.8470 | 0.9160 | 0.8893 | 0.9713 | 0.9425 | 0.9174 | e3701 e3721 e3739 e3757 e3775 e3793 |
| vote3+filters | 0.9572 | 0.8123 | 0.9209 | 0.8860 | 0.9639 | 0.9322 | 0.9121 | e3713 e3731 e3749 e3767 e3785 e3803 |
| gate+filters | 0.9542 | 0.8299 | 0.8955 | 0.8812 | 0.9653 | 0.9396 | 0.9109 | e3709 e3727 e3745 e3763 e3781 e3799 |
| gaps-paper | 0.9536 | 0.8217 | 0.8955 | 0.8812 | 0.9626 | 0.9420 | 0.9094 | e3707 e3725 e3743 e3761 e3779 e3797 |
| gaps-paper+filters | 0.9542 | 0.8217 | 0.8955 | 0.8812 | 0.9626 | 0.9420 | 0.9095 | e3706 e3724 e3742 e3760 e3778 e3796 |
| fl+filters | 0.9204 | 0.7976 | 0.8917 | 0.8598 | 0.9594 | 0.8967 | 0.8876 | e3697 e3719 e3737 e3755 e3773 e3791 |
| gaps+filters | 0.9303 | 0.8299 | 0.8901 | 0.8408 | 0.9653 | 0.9396 | 0.8993 | e3705 e3723 e3741 e3759 e3777 e3795 |
| transkun+filters | 0.8992 | 0.7862 | 0.8679 | 0.8200 | 0.8721 | 0.8577 | 0.8505 | e3711 e3729 e3747 e3765 e3783 e3801 |
| bp+filters | 0.7129 | 0.6275 | 0.6667 | 0.7429 | 0.7069 | 0.6623 | 0.6865 | e3693 e3717 e3735 e3753 e3771 e3789 |
| fl | 0.9199 | 0.7976 | 0.8917 | 0.8598 | 0.9594 | 0.8967 | 0.8875 | e3698 e3720 e3738 e3756 e3774 e3792 |
| gaps | 0.9189 | 0.8299 | 0.8787 | 0.8368 | 0.9653 | 0.9396 | 0.8949 | e3708 e3726 e3744 e3762 e3780 e3798 |
| transkun | 0.8959 | 0.7849 | 0.8659 | 0.8200 | 0.8710 | 0.8577 | 0.8492 | e3712 e3730 e3748 e3766 e3784 e3802 |
| bp | 0.7087 | 0.6275 | 0.6636 | 0.7429 | 0.7029 | 0.6623 | 0.6846 | e3694 e3718 e3736 e3754 e3772 e3790 |
| vote5 | 0.9567 | 0.8256 | 0.9249 | 0.8917 | 0.9627 | 0.9374 | 0.9165 | e3716 e3734 e3752 e3770 e3788 e3806 |
| fusion | 0.9379 | 0.8470 | 0.9133 | 0.8877 | 0.9713 | 0.9425 | 0.9166 | e3702 e3722 e3740 e3758 e3776 e3794 |

## kinds.py on vote5+filters (design C's baseline)

| song | invented: timing, slap, ring, octave, other | missed: timing, slap, ring, tab, other | slap and ring (inv / missed) |
|---|---|---|---|
| capo | 0, 21, 2, 2, 16 | 0, 11, 0, 2, 17 | 13 / 0 |
| tuning | 30, 0, 30, 0, 9 | 30, 0, 8, 33, 67 | 0 / 0 |
| standard | 6, 24, 0, 0, 0 | 6, 48, 0, 8, 7 | 11 / 1 |
| closer | 7, 60, 15, 24, 9 | 7, 56, 10, 19, 40 | 26 / 8 |
| september | 3, 0, 10, 0, 1 | 3, 0, 2, 8, 4 | 0 / 0 |
| boats | 1, 0, 1, 2, 10 | 1, 0, 0, 3, 11 | 0 / 0 |
| total | 47, 105, 58, 28, 45 | 47, 115, 20, 73, 146 | 50 / 9 |

Equal to design C's totals. kinds.py's found, estimated and key counts equal gtr-eval's on all 114 lists scored (no
warning in `scores.jsonl`).

## cands v1

`cands/<S>/cands.csv` cand_id,onset,offset,pitch,n5,tools; pools fl, gaps, gaps-paper, transkun, bp, lo05 (mean roll
decoded at 0.05), all @V0. Rows, onsets, offsets, pitches and member tools equal J's pilot `cand_u5lo05.csv` on every
row of every song (`lo` written as `lo05@V0`). Recall = the table scored as a list by gtr-eval (lane S0, method
cands-v1).

| | capo | tuning | standard | closer | september | boats |
|---|---|---|---|---|---|---|
| rows | 1647 | 1098 | 1358 | 2027 | 727 | 478 |
| n5 = 0 / 1 / 2 / 3 / 4 / 5 | 95 / 654 / 72 / 27 / 87 / 712 | 88 / 379 / 72 / 52 / 94 / 413 | 110 / 529 / 79 / 57 / 108 / 475 | 171 / 593 / 132 / 100 / 227 / 804 | 21 / 280 / 12 / 12 / 68 / 334 | 15 / 209 / 23 / 21 / 22 / 188 |
| cand_id collisions | 0 | 0 | 1 | 0 | 0 | 0 |
| found / key | 808 / 815 | 565 / 628 | 652 / 679 | 1097 / 1149 | 412 / 417 | 228 / 232 |
| recall | 0.9914 | 0.8997 | 0.9602 | 0.9547 | 0.9880 | 0.9828 |
| eval id | e3687 | e3688 | e3689 | e3690 | e3691 | e3692 |

The one collision: `standard:57:140081` (onset 140.083564; `standard:57:140080` is taken by the row before it).

## Checks run by the builder

- strace (`openat`, `stat`) of `cands.py boats`, `confident.py boats` and `facts.py`: 0 paths under `/home/user/gtv/truth/`,
  0 `h2-` paths.
- `r2lib.guard_slug('h2-x')` refuses (no `frozen-rules-2.json` on origin/main).
- `table.py` on a scratch copy: joins a good column file; refuses a wrong `cands_sha256`, `key_free` not true,
  `settings_chosen_on` for capo containing capo, ids in another order, and a column without the lane's prefix.
- `loso.py`: synthetic inner scores choose by the mean over the other songs and send a tie within 0.0001 to the
  earlier option; inner scores that hold the scored song are refused. On P0 against P1 (fold ref) the choices are
  fusion+filters for capo, standard, closer and vote5+filters for tuning, september, boats (boats: 0.912340 against
  0.912404, a tie), nested mean 0.9116.

## Deviations

- `confident/`: the two tiers in one file, one tier a row; conf5 also holds five-tool notes with conf < 0.5 (C5's set
  has no roll condition), so H's set is "conf >= 0.5", not "tier conf3".
- `hits/<S>.json` has a timing field (`seconds`), so it differs on a rerun; the CSV does not.
- `s0-base` was rewritten at 07:17:29: an strace check re-ran `facts.py`, whose JSON then carried a different timing
  field; the field was removed and facts rerun (r1807, values unchanged), and `cands.py` was changed to keep the
  key-side recall when `cands.csv` is unchanged (r1810, `cands.csv` byte-identical).
- `tools/<S>/V0/` links are not made by S0 (lane C's folder); `r2lib.view_tool_paths(S, 'V0', tool)` returns round 1's
  paths.
