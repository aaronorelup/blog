# NOTES round 2: the held-out songs (records)

Part 1 (the HO runner: lists and scores) and part 2 (the O runner: P6) are written by their units; part 3 (the
scoring step: the scores of record) by r2-ho-score.

## Part 1: the lists (HO runner r2-ho-run)

Written by the HO runner of the held-out runs (2026-12-08, 16:52-18:20 UTC). Numbers only: no key, tab or audio of any
held-out song, and no score: nothing here opened a key or scored a list (the scoring step scores each list once,
later). Work folder `/home/user/notes/runs/round2/HO/<slug>/` (not in git).

### Before running

- The freeze: `frozen-rules-2.json` on origin/main (commit cc7a2f08, 16:46:44 UTC); `X/frozen-rules-2.json` SHA-256
  67f3acf9... equals origin/main's copy, so `r2lib.guard_slug` allows `h2-*`.
- `X/frozen/*` against `files_sha256`: **139 of 139 equal** at 16:52, 17:59 and 18:17 UTC; the only other files under
  `X/frozen/` are 36 bytecode and numba cache files in `__pycache__` (none elsewhere). The two round-1 scripts that
  `run_heldout.sh` calls outside `X/frozen/` (`methods/riley/riley_post.py`, `dev-tools/bin/mid2notes.py`) equal their
  frozen copies in `code/r1/lib/`; `riley_post.py` checks the three weights' SHA-256 itself.
- The STOP file was absent at every check (before each song's run, before each marker).

### Setup per song (`HO/<slug>/setup.json`, from the held-out record, never from a key)

| slug | record, section | tuning (MIDI, string 6 first) | capo | strings | Basic Pitch range (frozen rule) | length |
|---|---|---|---|---|---|---|
| h2-rise | `h2-rise.md`, Tuning and capo (step 3): D A D G B E | 38 45 50 55 59 64 | 4 | steel | 89.8-1318.5 Hz | 189.781 s |
| h2-footprints | `h2-footprints.md`, Tuning and capo (step 3): D G B G B E | 38 43 47 55 59 64 | 4 | nylon | 89.8-1318.5 Hz | 149.143 s |
| h2-hurt | `h2-hurt.md`, Tuning and capo: standard | 40 45 50 55 59 64 | 0 | nylon | 80.0-1046.5 Hz | 92.949 s |

### Procedure

`bash X/frozen/run_heldout.sh <slug> HO/<slug>` (SHA-256 c3b3c31d..., unchanged) through the glue below: the five tools
on the original audio (round 1's commands), lane C's views V0s V1 V2 V3 V4 by the frozen recipes and the 15 tool-view
pairs, then the 15 stages of `xheld.py` (facts, hits, confident, r1methods, ring, cands1, cands2, feats, p2p3, learn,
anneal_p4, anneal_u1, emit, japply, collect), every heavy step through gtr-run lane `notes2/heldout`, one chain at a
time, songs in the order h2-rise, h2-footprints, h2-hurt. Lists: `HO/<slug>/lists/<row>/notes.csv` and `manifest.json`.
The views were deleted after their tools ran; their recipes stay in `HO/<slug>/root/C/views/<slug>/`.

### The glue fix (a deviation from `frozen-rules-2.json`, found after the freeze and before any held-out list existed)

- **What failed.** h2-rise's first run: the five tools on the original audio ran (r2100-r2104, outputs kept), then the
  frozen `views.py` refused the slug (r2105, exit 1, "refused: h2-* song (guard)"). Four frozen files refuse an `h2-*`
  slug unconditionally, beside `r2lib.guard_slug`, which the freeze lifted: `code/C/bin/views.py` lines 51-52 (in
  `guard`), `code/C/bin/post_tool.py` lines 37-38 (in `main`), `code/C/bin/cclib.py` lines 61-62 (in `guard`, used by
  the p2p3 stage) and `code/shared/bin/ring.py` lines 102-103 (in `guard`, "belt and braces", used by the ring, learn
  and anneal stages). The first failed in the run; the other three were found by reading the code on the procedure's
  path and fixed at the same time, so no tool ran twice. X's test used boats, a development song, so this path had no
  test before (X-pick.md, deviation 5).
- **The fix, glue only.** `HO/glue/gluelib.py` (SHA-256 d2252a29...) and a mirror folder `HO/glue/mirror/`:
  `run_heldout.sh` there is a symlink to the frozen file, `code/shared` a symlink to the frozen folder, and three
  wrappers (`bin/xheld.py` db3cc66c..., `code/C/bin/views.py` 49fd86d7..., `code/C/bin/post_tool.py` a790fc49...) run
  the frozen files. Every frozen file the glue runs is SHA-256 checked against `frozen-rules-2.json` before it runs.
  In the four files only, the one line `raise SystemExit("refused: ...")` under `if <slug>.startswith("h2-"):` is
  replaced at load time by `__import__("gluelib").guard_slug(<slug>)`, which calls the frozen `r2lib.guard_slug` (it
  still refuses `h2-*` while `frozen-rules-2.json` is not on origin/main). Same line count; no bytecode of a patched
  module read or written; the files on disk unchanged (the hash checks above). It changes which songs the code
  accepts, not any method, setting or threshold.
- h2-rise was then run again (r2106-r2136: the tools of step 1 skipped, their outputs present); h2-footprints and
  h2-hurt ran once each through the glue, with no failure.

### Runs

| slug | gtr-run (lane notes2/heldout, label "HO <slug> ...") | runs | cores | slot-minutes | CPU minutes | wall (UTC) |
|---|---|---|---|---|---|---|
| h2-rise | r2100-r2136 (r2105 the refusal above) | 37 | 2 each | 33.0 | 57.1 | 8.0 min (16:55-17:03) + 25.6 min (17:03-17:29) |
| h2-footprints | r2138-r2174 | 36 | 2 each | 28.6 | 46.2 | 29.1 min (17:29-17:58) |
| h2-hurt | r2177-r2212 | 36 | 2 each | 17.7 | 29.8 | 18.1 min (17:58-18:17) |

Ids in between belong to other lanes (lane O's held-out builds ran on the other slot). Total 79.3 slot-minutes. Lane
K's earlier work on these songs used the same lane name; the lists' runs are r2100 and later, labelled "HO".

### The lists (note counts; nothing scored)

| list | h2-rise | h2-footprints | h2-hurt |
|---|---|---|---|
| pick (= P1, byte-identical) | 656 | 284 | 333 |
| P0 vote5+filters | 648 | 284 | 328 |
| P1 fusion+filters | 656 | 284 | 333 |
| P2 C2 | 657 | 280 | 327 |
| P3 C3 (report row) | 657 | 285 | 332 |
| P4 haze v2 | 649 | 284 | 327 |
| P5 J-for-O | 647 | 285 | 329 |
| U1 (report) | 528 | 239 | 255 |
| J1 (report) | 645 | 287 | 330 |
| J-R (report) | 844 | 320 | 402 |
| fl+filters | 708 | 294 | 345 |
| gaps+filters | 637 | 278 | 328 |
| gaps-paper+filters | 634 | 289 | 335 |
| transkun+filters | 649 | 276 | 349 |
| bp+filters | 1136 | 461 | 501 |
| vote3+filters | 654 | 289 | 330 |
| gate+filters | 634 | 278 | 328 |
| lists per song | 19 | 19 | 19 |

The 19 include vote5+filters and fusion+filters under their own names as well as P0 and P1 (byte-identical copies).
P6 is not made here (Opus; part 2). Candidate tables for the ORACLE rows (inputs only, scored later): cands v1
1,372 / 531 / 630 rows, cands v2 1,614 / 642 / 736 (242 / 111 / 106 new rows from the view pairs).

**Markers** `markers/ho-lists-<slug>` (every list with SHA-256 and note count, `manifest.json`, P5's `prob.csv`, the
key-free files `run_p6_heldout.md` step 1 copies, the run ids): h2-rise 17:29:12, h2-footprints 17:58:49, h2-hurt
18:17:15 UTC.

### Notes

1. `post_tool.py` looks for a view's recipe under round 2's own `C/views/<slug>/`, so the held-out view tools'
   `source.json` carry `view_recipe: null`; the recipes are in `HO/<slug>/root/C/views/<slug>/`. Metadata only: cands
   v2 checks each pair's `notes_sha256`, which is equal.
2. The views' recipes name the glue wrapper as their script and command (the wrapper runs the frozen `views.py`,
   7601c11f..., after its check).
3. Not run here: `kinds.py` and the candidates' recall and ceiling F1, which read the keys; they belong to the scoring
   step. Their inputs, the cands v1 and v2 tables, are made by `run_heldout.sh`.
4. h2-rise's sensitivity row (its without-roll-doubts key) uses the same lists; only the scoring differs.
5. Film: `film/HO/` holds 10 s (30-40 s, a window fixed in advance) of h2-hurt's original and of its view V4, 16-bit
   stereo WAV, cut from the view before `run_heldout.sh` deleted it (no extra compute), with `assets.json`.

## Part 2: P6 runs (O runner r2-ho-p6)

Written by the O runner of the held-out runs (2026-12-08, from 16:50 UTC). Numbers only: no key, tab or audio of any
held-out song; h2-rise is counts-only like the other two. P6 is `X/frozen/run_p6_heldout.md` steps 1-4 on each
held-out slug: the frozen run's key-free files copied, lane O's feats and batches built key-free under strace, M three
times (`--max-budget-usd 6`, audit v3, leak scan, strace under the lead's ruling), then the frozen rule (override
0.2-0.6, keep 0.5 on the mean p of the three repeats) to `HO/<slug>/lists/P6/notes.csv`. Each repeat is scored once
by run_o.sh at its end; nothing else is scored here.

### Before any batch: the freeze check and a deviation (the lead's ruling `ho-p6-ruling`)

- `X/frozen/*` against `frozen-rules-2.json` `files_sha256`: 139 of 139 equal at 16:52 UTC (only `__pycache__`
  unlisted). Lane O's live harness (`O/bin/`, `O/tools/`) equals the frozen copies (`X/frozen/code/O/`) file for file.
- **Deviation from `frozen-rules-2.json`, found after the freeze and before any held-out score was seen.** The frozen
  harness refuses every song outside the six: `O/bin/stage_o.sh` line 12 exits 2 on any other slug ("not a development
  song"), and `O/bin/build_o.py` line 565 builds its key-free audit hook's allowlist from `olib.SONGS` (the six), so
  feats and render on a held-out slug would refuse the slug's own facts, J-for-O, cands, hits, brief and audio. Request
  `markers/ho-p6.request.1655`; the lead's ruling `markers/ho-p6-ruling` (about 17:00 UTC): run it with glue only. It
  changes which songs the harness accepts, not any method, setting, threshold, prompt or model. The post says so.
  1. `build_o.py` runs unchanged, imported by a shim that only turns `set_allow(songs)` into `set_allow(songs + [S])`;
     `olib.SONGS` stays the six, so the band stays 0.2-0.8 and `O/inputs/band.json` and `O/key/letters.json` are
     rewritten byte-identical (checked after each build, SHA-256 below). The slug's letters are checked as
     `olib.letters(S)` against `X/frozen/O/letters_heldout.json` (`key/letters.json` holds the six only, as frozen).
  2. Copies of `run_o.sh` and `stage_o.sh` in `/home/user/notes/runs/round2/HO-p6/bin/` with exactly three changes:
     `stage_o.sh`'s song case also admits h2-rise, h2-footprints, h2-hurt; `run_o.sh` calls that copy; `run_o.sh`'s STOP
     grep also stops on `all-96`. Audit v3, the leak scan, the guard watch, `score_o.py`, the agent definition and
     agents JSON, the command and `--max-budget-usd 6`, the strace roots and the lead's strace ruling are unchanged.
  3. Caveat, kept as on the development songs: the attempt folder ids carry the slug (`o2-M-h2-hurt-r1-b1`), as they
     carried closer, september and boats; Hurt is a well-known song.
- `run_build.sh` is copied as `run_build_ho.sh` only to call the shim (and take the slug first); its gtr-run lane
  (notes2/O), strace command and flagged check are unchanged.

The shim, `HO-p6/bin/build_ho.py`:

```python
#!/home/user/notes/envs/riley/bin/python
"""build_ho.py <slug> <build_o.py args...>: lane O's build_o.py (unchanged, imported from O/bin) for one held-out slug.
The one difference: build_o.set_allow(songs, ...) is called with songs + [slug], so the key-free audit hook allows
the slug's own key-free paths (mono wav, facts, hits, brief, J-for-O folder, cands files), the same kinds each
development song gets. olib.SONGS stays the six (band 0.2-0.8 over the six, key/letters.json the six, as frozen).
Proposed in markers/ho-p6.request.1655; used only under the lead's ruling (markers/ho-p6-ruling)."""
import os
import sys

O_BIN = "/home/user/notes/runs/round2/O/bin"
sys.path.insert(0, O_BIN)
S = sys.argv[1]
args = sys.argv[2:]
assert "--songs" in args and args[args.index("--songs") + 1] == S, "build_ho.py: --songs must be the slug alone"
import build_o as B  # noqa: E402

B.L.guard(S)
_orig = B.set_allow


def set_allow(songs, source, out):
    _orig(list(songs) + [S], source, out)


B.set_allow = set_allow
sys.argv = [f"{O_BIN}/build_o.py"] + args
B.main()
```

Diffs against the frozen originals (`diff original copy`):

```diff
--- O/bin/stage_o.sh
+++ HO-p6/bin/stage_o.sh
12c12
< case "$S" in capo|tuning|standard|closer|september|boats) ;; *) /home/user/notes/envs/riley/bin/python -I -c "import sys; sys.path.insert(0,'/home/user/notes/runs/round2/shared/bin'); import r2lib; r2lib.guard_slug('$S')" ; echo "song $S: not a development song" >&2; exit 2;; esac
---
> case "$S" in capo|tuning|standard|closer|september|boats|h2-rise|h2-footprints|h2-hurt) ;; *) /home/user/notes/envs/riley/bin/python -I -c "import sys; sys.path.insert(0,'/home/user/notes/runs/round2/shared/bin'); import r2lib; r2lib.guard_slug('$S')" ; echo "song $S: not a development song" >&2; exit 2;; esac
--- O/bin/run_o.sh
+++ HO-p6/bin/run_o.sh
25c25
<   if [ -e $R2/STOP ] && grep -qE 'opus-85|all-88' $R2/STOP; then echo "STOP file ($(head -c 40 $R2/STOP)): no new batch from b$B" | tee -a $OUT/run.log; break; fi
---
>   if [ -e $R2/STOP ] && grep -qE 'opus-85|all-88|all-96' $R2/STOP; then echo "STOP file ($(head -c 40 $R2/STOP)): no new batch from b$B" | tee -a $OUT/run.log; break; fi
29c29
<   bash $O/bin/stage_o.sh $S $ARM $B $ID $LEARN > $G/$ID.stage.log 2>&1
---
>   bash /home/user/notes/runs/round2/HO-p6/bin/stage_o.sh $S $ARM $B $ID $LEARN > $G/$ID.stage.log 2>&1
33c33
<     bash $O/bin/stage_o.sh $S $ARM $B $ID > $G/$ID.stage.log 2>&1 || { echo "stage failed $ID" | tee -a $OUT/run.log; exit 1; }
---
>     bash /home/user/notes/runs/round2/HO-p6/bin/stage_o.sh $S $ARM $B $ID > $G/$ID.stage.log 2>&1 || { echo "stage failed $ID" | tee -a $OUT/run.log; exit 1; }
--- O/bin/run_build.sh
+++ HO-p6/bin/run_build_ho.sh
2c2
< # run_build.sh <stage feats|render> <out dir> [extra build_o.py args]: lane O's key-free build under strace, in a
---
> # run_build_ho.sh <slug> <stage feats|render> <out dir> [extra build_o.py args]: lane O's key-free build under strace, in a
8c8
< ST=$1; OUT=$2; shift 2
---
> HS=$1; ST=$2; OUT=$3; shift 3
13c13
<   /home/user/notes/envs/riley/bin/python -I $O/bin/build_o.py "$ST" --out "$OUT" "$@"
---
>   /home/user/notes/envs/riley/bin/python -I /home/user/notes/runs/round2/HO-p6/bin/build_ho.py "$HS" "$ST" --out "$OUT" "$@"
```

| file | SHA-256 |
|---|---|
| `O/bin/run_o.sh` (frozen) | `fb10faa068d83c5af74f73ce273e97aae1fa891c511e7b6bacebcc1f82932e1b` |
| `O/bin/stage_o.sh` (frozen) | `36fb29f2730fabb10eab6139152ddf7e692f8e52e7d570ad0b3097189d64041c` |
| `O/bin/run_build.sh` (frozen) | `4ac60b6e91281c0ddb122396bed64a430e49022b8d9647114519737f17882091` |
| `O/bin/build_o.py` (frozen) | `97a116e1147aff278d7336f21a21e18df42b8a2b0b7247c5039c43932529cb6d` |
| `O/bin/audit_o.py` (frozen) | `01d2517ea15cafd6cd7e6a0898f5ef63551143dd6f18d8f0bdf6c55f1f2f7b89` |
| `O/bin/olib.py` (frozen) | `f8fd572a24f9311578a79493b2f8f10109b8c060b60a8d3d71e4fe0319995b43` |
| `O/bin/score_o.py` (frozen) | `af98e8f74c0ca11c99829afcda42271466b7ba66a7e875092d701080a692af5c` |
| `O/bin/loso_o.py` (frozen) | `96b7d74b0703da2208fc4e244f50d2bab603fbaccb798042b8fc7d1dc645626d` |
| `O/bin/leakscan_o.py` (frozen) | `c937a5f3c19fa68faa603d8a3ffbb44a670625857d002f51e35ea7a685f89e03` |
| `O/bin/guard-watch-o.py` (frozen) | `060c0e111ac6ec83f0b6d5fdd7b24bb154809db2785c475bfffcfb47e054c988` |
| `HO-p6/bin/run_o.sh` | `8098f75a39811f278064ff8243b46cd3c00ed0043372d558961d63ebab2b0577` |
| `HO-p6/bin/stage_o.sh` | `d8cab8cab8bb765bc7feb3f63a3298bc7a57d5d22ba06c559a1002666dce5c5e` |
| `HO-p6/bin/run_build_ho.sh` | `d91268274ee0dc63bd59f69e48c9f7450e79076b33cc28effe4bb8d7a9f88903` |
| `HO-p6/bin/build_ho.py` | `18eb357d461b2b626c1fdfe72bff1dca12d78627dd51f4a0fa6cc8b4a91a891b` |
| `HO-p6/bin/make_p6.py` | `cb203c7910ef949cb22e07e265cf307393368b3a93a97700a678aa688467f9f0` |
| `HO-p6/bin/step1_copy.sh` | `43a4e437a7846c5155ecd22c11ddb118484504371fdb67850a35c12fb79e0133` |
| `O/inputs/band.json` (before) | `f1bc9ed4da77cea9e02e21a87420a7b92401a138b3542ad7201b01c142eddc8b` |
| `O/key/letters.json` (before) | `7d812157a22680528cec249f1082f28fad0e8d6275c6e6e88c1e36b0a8b632d6` |
| `notes-blind` definition / agents JSON | `813c401478fd9309d99217b2ee8376ceffa040066a102293515ad12307875646` / `1aa44500039f67708a4800eed9abb603fa8a2f16f752bd41fe4eb2fcd7903912` |

`make_p6.py` (step 4, key-free: an audit hook refuses any open under `/home/user/gtv/truth`) uses `loso_o.combined`,
`score_o.final_keep(D, combined, lo_hi=(0.2, 0.6), thr=0.5)` and `score_o.write_list` unchanged; on the development
songs boats and capo, with their three dev repeats, it writes lists byte-identical to `O/out/P6/<S>/notes.csv`.
Before the build, the development records `O/inputs/build-opens-{feats,render}.strace.json` were saved in
`HO-p6/backup/`; each held-out build's strace summary is kept in `HO-p6/<slug>/` and the development files restored.

### h2-rise

- Step 1: 11 key-free files copied from `HO/h2-rise/` (P5's prob.csv and notes.csv, cands, J, facts, hits) and the frozen brief; SHA-256 in the marker.
- Step 2 feats: gtr-run r2137 (lane notes2/O, 2 cores, 37.3 s), exit 0, flagged 0, `/gtv/truth` strings in the strace log 0.
- Step 2 render: gtr-run r2139 (lane notes2/O, 2 cores, 61.4 s), exit 0, flagged 0, `/gtv/truth` strings in the strace log 0.
- `O/inputs/band.json` and `O/key/letters.json` byte-identical after the build; brief = frozen `heldout.json`; letters of h2-rise = `letters_heldout.json`: True. Band 0.2-0.8: 116 candidates, 88 spots, 3 batches (40/40/8 spots).

| batch | s | $ | output tokens (thinking) | turns | audit v3 | strace hits | ruling | LEARNED in | kept |
|---|---|---|---|---|---|---|---|---|---|
| o2-M-h2-rise-r1-b1 | 340 | 1.35 | 22460 (11248) | 25 | CLEAN | 0 | - | no | yes |
| o2-M-h2-rise-r1-b2 | 352 | 1.42 | 27091 (14146) | 30 | CLEAN | 0 | - | no | yes |
| o2-M-h2-rise-r1-b3 | 141 | 0.68 | 12296 (5998) | 21 | CLEAN | 0 | - | yes | yes |
| o2-M-h2-rise-r2-b1 | 453 | 1.83 | 31213 (18788) | 34 | CLEAN | 0 | - | no | yes |
| o2-M-h2-rise-r2-b2 | 353 | 1.58 | 29158 (17374) | 31 | CLEAN | 0 | - | no | yes |
| o2-M-h2-rise-r2-b3 | 155 | 0.82 | 14173 (6708) | 25 | CLEAN | 0 | - | yes | yes |
| o2-M-h2-rise-r3-b1 | 350 | 1.41 | 26720 (14099) | 34 | CLEAN | 0 | - | no | yes |
| o2-M-h2-rise-r3-b2 | 358 | 1.59 | 28458 (16548) | 30 | CLEAN | 0 | - | no | yes |
| o2-M-h2-rise-r3-b3 | 153 | 0.86 | 13544 (6939) | 24 | CLEAN | 0 | - | yes | yes |

- 9 batches, 9 kept; $11.53 at list prices (the result lines), 44.2 session-minutes.
- Repeat r1: 3 batches, 14.8 min wall, $3.45, run_o.sh exit 0, scored by run_o.sh once (lane notes2/O, label o2-M-r1): yes.
- Repeat r2: 3 batches, 16.8 min wall, $4.23, run_o.sh exit 0, scored by run_o.sh once (lane notes2/O, label o2-M-r2): yes.
- Repeat r3: 3 batches, 15.3 min wall, $3.85, run_o.sh exit 0, scored by run_o.sh once (lane notes2/O, label o2-M-r3): yes.
- P6 list `HO/h2-rise/lists/P6/notes.csv` (SHA-256 `40192a25bdb7b1cd...`): the frozen rule over 3 repeat(s); 116 candidates decided, 72 in 0.2-0.6, 72 overridden there, 17 changed against P5; 642 notes (P5 647). Not scored here.

### h2-footprints

- Step 1: 11 key-free files copied from `HO/h2-footprints/` (P5's prob.csv and notes.csv, cands, J, facts, hits) and the frozen brief; SHA-256 in the marker.
- Step 2 feats: gtr-run r2175 (lane notes2/O, 2 cores, 27.8 s), exit 0, flagged 0, `/gtv/truth` strings in the strace log 0.
- Step 2 render: gtr-run r2176 (lane notes2/O, 2 cores, 21.6 s), exit 0, flagged 0, `/gtv/truth` strings in the strace log 0.
- `O/inputs/band.json` and `O/key/letters.json` byte-identical after the build; brief = frozen `heldout.json`; letters of h2-footprints = `letters_heldout.json`: True. Band 0.2-0.8: 29 candidates, 29 spots, 1 batches (29 spots).

| batch | s | $ | output tokens (thinking) | turns | audit v3 | strace hits | ruling | LEARNED in | kept |
|---|---|---|---|---|---|---|---|---|---|
| o2-M-h2-footprints-r1-b1 | 276 | 1.30 | 27917 (17440) | 21 | CLEAN | 0 | - | no | yes |
| o2-M-h2-footprints-r2-b1 | 275 | 1.39 | 24666 (15184) | 24 | CLEAN | 0 | - | no | yes |
| o2-M-h2-footprints-r3-b1 | 235 | 1.09 | 20505 (11023) | 20 | CLEAN | 1 | admitted | no | admitted |

- 3 batches, 3 kept; $3.78 at list prices (the result lines), 13.1 session-minutes.
- Repeat r1: 1 batches, 4.8 min wall, $1.30, run_o.sh exit 0, scored by run_o.sh once (lane notes2/O, label o2-M-r1): yes.
- Repeat r2: 1 batches, 4.8 min wall, $1.39, run_o.sh exit 0, scored by run_o.sh once (lane notes2/O, label o2-M-r2): yes.
- Repeat r3: 1 batches, 4.3 min wall, $1.09, run_o.sh exit 0, scored by run_o.sh once (lane notes2/O, label o2-M-r3): yes.
- P6 list `HO/h2-footprints/lists/P6/notes.csv` (SHA-256 `39a58870f119e4d9...`): the frozen rule over 3 repeat(s); 29 candidates decided, 16 in 0.2-0.6, 16 overridden there, 7 changed against P5; 286 notes (P5 285). Not scored here.
- o2-M-h2-footprints-r3-b1 had 1 strace hit with its audit CLEAN: an execve whose argv string strace cut at 32
  characters (`"/home/user/o2/o2-M-h2-footprints"...`). Under the lead's `o-strace-ruling` (`O/ob/strace_ruling.py`:
  execve only, the cut string a prefix of its own folder, audit v3 CLEAN, 25,117 open lines with none outside the
  folder; O-B's xscan 0 flags) it is not a hit, so it is kept (run_p6_heldout.md step 3) and its answer enters P6's
  combination (copied to `HO-p6/h2-footprints/admitted/r3/answers/b1.json`, SHA-256 equal to the attempt's
  `answer.json`). run_o.sh had not kept it at run time, so repeat r3's score of record (made once by run_o.sh) holds
  lane J's decisions for its spots; it is not rescored (held-out: each repeat scored once). The default was sent to
  the lead before it happened (no `ho-p6-ruling.2` came).

### h2-hurt

- Step 1: 11 key-free files copied from `HO/h2-hurt/` (P5's prob.csv and notes.csv, cands, J, facts, hits) and the frozen brief; SHA-256 in the marker.
- Step 2 feats: gtr-run r2213 (lane notes2/O, 2 cores, 19.3 s), exit 0, flagged 0, `/gtv/truth` strings in the strace log 0.
- Step 2 render: gtr-run r2214 (lane notes2/O, 2 cores, 32.2 s), exit 0, flagged 0, `/gtv/truth` strings in the strace log 0.
- `O/inputs/band.json` and `O/key/letters.json` byte-identical after the build; brief = frozen `heldout.json`; letters of h2-hurt = `letters_heldout.json`: True. Band 0.2-0.8: 44 candidates, 41 spots, 2 batches (40/1 spots).

| batch | s | $ | output tokens (thinking) | turns | audit v3 | strace hits | ruling | LEARNED in | kept |
|---|---|---|---|---|---|---|---|---|---|
| o2-M-h2-hurt-r1-b1 | 274 | 1.19 | 20402 (10528) | 18 | CLEAN | 0 | - | no | yes |
| o2-M-h2-hurt-r1-b2 | 51 | 0.26 | 4621 (1463) | 10 | CLEAN | 0 | - | yes | yes |
| o2-M-h2-hurt-r2-b1 | 366 | 1.68 | 27491 (15623) | 33 | CLEAN | 0 | - | no | yes |
| o2-M-h2-hurt-r2-b2 | 37 | 0.21 | 3155 (629) | 7 | CLEAN | 0 | - | yes | yes |
| o2-M-h2-hurt-r3-b1 | 244 | 1.22 | 19770 (10017) | 27 | CLEAN | 0 | - | no | yes |
| o2-M-h2-hurt-r3-b2 | 34 | 0.21 | 3310 (889) | 7 | CLEAN | 0 | - | yes | yes |

- 6 batches, 6 kept; $4.78 at list prices (the result lines), 16.8 session-minutes.
- Repeat r1: 2 batches, 5.8 min wall, $1.46, run_o.sh exit 0, scored by run_o.sh once (lane notes2/O, label o2-M-r1): yes.
- Repeat r2: 2 batches, 7.0 min wall, $1.89, run_o.sh exit 0, scored by run_o.sh once (lane notes2/O, label o2-M-r2): yes.
- Repeat r3: 2 batches, 5.0 min wall, $1.44, run_o.sh exit 0, scored by run_o.sh once (lane notes2/O, label o2-M-r3): yes.
- P6 list `HO/h2-hurt/lists/P6/notes.csv` (SHA-256 `079c9300ab7b6a5f...`): the frozen rule over 3 repeat(s); 44 candidates decided, 27 in 0.2-0.6, 27 overridden there, 6 changed against P5; 333 notes (P5 329). Not scored here.

### P6 on the held-out songs: summary

- **P6 ran on all three songs; no fallback to P5.** 18 batches (h2-rise 9, h2-footprints 3, h2-hurt 6), 18 kept:
  17 by run_o.sh at run time, 1 (o2-M-h2-footprints-r3-b1) under the lead's strace ruling. Audit v3 CLEAN on 18 of
  18; strace hits 0 on 17, 1 cut-argv hit admitted under the ruling; O-B's xscan 0 flags on 18; claude exit 0 on 18;
  no batch reached the $6 cap. The STOP file never appeared (checked before every chain by the driver and before
  every batch by the run_o.sh copy).
- **Cost and time:** $20.10 at list prices from the result lines (h2-rise $11.53, h2-footprints $3.78, h2-hurt
  $4.78; per batch $0.21-1.83, 34-453 s), against BUILD.md's estimate of $35 Opus for this step; 74.1
  session-minutes; three sessions at a time per song (the songs' lists came 30 minutes apart, so never four at once),
  17:31:23 to 18:25:27 UTC. Builds: gtr-run r2137, r2139, r2175, r2176, r2213, r2214 (lane notes2/O, 2 cores each,
  199.6 s in all = 3.3 slot-minutes); the driver started no gtr-run job for the Opus sessions.
- **Repeats scored once each by run_o.sh** (gtr-eval 0.12.1 CLI through `shared/bin/score.sh`, lane notes2/O,
  labels o2-M-r1/r2/r3, fold `loso` as run_o.sh writes it): h2-rise e5406 / e5408 / e5407, h2-footprints e5411 /
  e5410 / e5409 (r3's without its admitted batch, see above), h2-hurt e5413 / e5414 / e5412. The P6 lists
  (`HO/<slug>/lists/P6/notes.csv`, with `source.json`) are not scored here: the scoring pass scores each once
  (`shared/bin/score.sh HO/<slug>/lists/P6/notes.csv <slug> heldout P6 heldout`; h2-rise also on its
  without-roll-doubts key).
- `LEARNED.md` carried into 6 of the 9 batches that follow another in their chain; not into h2-rise's b2 in each
  repeat (b1's notes failed the leak scan), as on the development songs.
- At the end: `X/frozen/*` 139 of 139 equal to `frozen-rules-2.json`; lane O's live harness equal to the frozen
  copies; `O/inputs/band.json` (f1bc9ed4...), `O/key/letters.json` (7d812157...), `O/inputs/MANIFESTS.json`
  (18429e7c...) and the development strace summaries unchanged; the HO-p6 copies unchanged since the ruling.
- Markers `markers/ho-p6-h2-rise`, `ho-p6-h2-footprints`, `ho-p6-h2-hurt` (files with SHA-256, kept and cut
  batches, cost); every per-batch number above is in them.
- Deviations, all named above: the glue of the lead's ruling `ho-p6-ruling` (the slug admitted by the build's
  allowlist and by stage_o.sh; STOP also on `all-96`); the admitted batch's answer entering P6 while its repeat's
  score of record stays as run_o.sh made it (the default sent to the lead before it happened); run_o.sh's repeat
  scores carry fold `loso`, as its code writes.

## Part 3: scores of record (the scoring step, r2-ho-score)

Written by the scoring step of the held-out runs (2026-12-08, 18:27-18:45 UTC). Numbers only: F1, P, R, counts and
error kinds; no note, tab or audio of any key (h2-rise's tab is sold; all three are counts-only here). Every F1 is
gtr-eval 0.12.1 `notes` (onset 50 ms, 50 cents, one to one, offsets ignored) through `shared/bin/score.sh`, lane
`notes2/heldout`, fold `heldout`; error kinds by S0's `kinds.py`. Every list was scored once, after all lists of all
three songs existed. Nothing was made, tuned or run again after a score was seen. Work folder
`/home/user/notes/runs/round2/HO/score/` (not in git); all numbers below are in `HO/scores.json`.

### Before scoring

- The freeze: `X/frozen/*` against `frozen-rules-2.json` `files_sha256`: **139 of 139 equal** at 18:27 and 18:31 UTC.
  `X/frozen-rules-2.json` SHA-256 67f3acf9... equals origin/main's copy (cc7a2f08). The live `score.py`, `score.sh`,
  `kinds.py` and `r2lib.py` equal their frozen copies.
- Lists: all 20 lists of each song have the SHA-256 their markers name: 19 against `ho-lists-<slug>` and P6 against
  `ho-p6-<slug>`. P6's three repeats' `final_notes.csv` equal the lists that run_o.sh scored. Before this step there
  was no line of lane `notes2/heldout` for an h2 song in `scores.jsonl`.
- Keys: the final keys of lane K's records (each audited; the records' "Final key (after the audit)" sections). Their
  SHA-256 was not in `frozen-rules-2.json` (left for the directing session), so it is recorded here: h2-rise e8021e84...
  (640 notes), h2-rise without-roll-doubts d8e10828... (636), h2-footprints 4ebbd9bb... (278), h2-hurt 7622ebed...
  (335). h2-footprints and h2-hurt have no taps, so slap is 0 there by construction.
- The STOP file was absent before every job.

### Runs

gtr-run, lane `notes2/heldout`, 2 cores each:

| run | what | wall |
|---|---|---|
| r2215 | every list scored once by the CLI (60 lines), plus h2-rise's 23 sensitivity lines | 147.5 s |
| r2216 | the frozen `bootstrap.py` on the primary keys | 1.1 s |
| r2217 | the frozen `bootstrap.py` with h2-rise on without-roll-doubts | 1.1 s |
| r2218 | the ORACLE rows and the in-process checks | 4.0 s |

That is 2.6 slot-minutes in all. Eval ids are **e5415-e5497**: 60 primary lines (e5415-e5434, e5458-e5497) and 23
lines on h2-rise's without-roll-doubts key (e5435-e5457). P6's repeats keep their scores of record from run_o.sh
(e5406-e5414, lane notes2/O, fold `loso`); they were not scored again on the primary keys.

Checks: all 83 in-process matchings (`r2lib.match`) equal their CLI lines (found, list and key counts). The
bootstrap's whole-song F1 equals the CLI F1 on every list. P6's lists rebuilt from the answers by O-C's code have the
same SHA-256 as the lists scored (3 of 3). J-C's review on P5 equals O-C's J-order review (12 of 12 points).

### The headline

- **The pick (P1, fusion+filters, named in advance): 0.9516** mean F1 (h2-rise 0.9367, h2-footprints 0.9751, h2-hurt
  0.9431). P 0.9453, R 0.9581; it invents 77 notes and misses 57 over 1,253 key notes. On h2-rise's without-roll-doubts
  key: 0.9350 there, 0.9511 mean. The pick is P1's own list, so "the pick minus P1" is 0 by construction. The pick
  minus P0 is +0.0050 [-0.0013, +0.0109].
- **P6 (J-for-O + Opus, the frozen rule on the mean p of three repeats): 0.9472** (0.9298 / 0.9716 / 0.9401). It ran
  on all three songs with no fallback. It is 0.0045 under the pick [-0.0102, +0.0007] and level with its base P5
  (0.9475; P6 minus P5 -0.0004 [-0.0044, +0.0039]): below P5 on h2-rise (-0.0104, the interval excludes 0) and above it
  on h2-footprints (+0.0089). Each repeat alone, as reports: 0.9541, 0.9541 and 0.9441 (the whole band overridden,
  except h2-footprints r3 (0.9627, e5409), which holds only lane J's decisions, the same notes as P5, because its one
  batch was admitted after the repeat was scored; r3's mean and h2-footprints' range do not measure an Opus repeat).
  Opus's decisions on the doubtful band were right 0.630 of the time against the judge's 0.640 (189 candidates,
  McNemar p 0.88). On the development songs it was 0.710 against 0.682.
- **The best row is the pick itself**: P1 0.9516. Next come P3 (a report row) 0.9503, gate+filters 0.9485, P5 0.9475,
  P2 0.9473 and P6 0.9472. The same order at the top holds on the without-roll-doubts key (the pick 0.9511, P3 0.9502).
- **No drop from development; every pipeline but Basic Pitch scored higher on the held-out songs.** P1 went from 0.9174
  (six songs, nested) to 0.9516 (+0.0342), P0 +0.0302, P5 +0.0309 and P6 +0.0267. Round 1 went the same way: P1 0.9005
  on its three development songs, 0.9343 on its held-out songs. The held-out songs are easier than tuning and closer,
  which pull the development mean down. What changed is the order: on the development songs P6 led P1 by 0.0031; here
  it trails by 0.0045.
- **ORACLE (the key stands in for a person):** the candidates hold 0.9853 of the key's notes (ceiling F1 0.9926,
  development 0.9827), so the lists stop about 0.04 F1 under what the candidates allow. A person checking 10 % of the
  notes, in lane J's doubt order, would lift P5 from 0.9475 to 0.9665; checking 20 % lifts it to 0.9738. Opus's order
  on P6 gives 0.9677 and 0.9740, while checking 20 % in a random order gives only 0.9510 / 0.9508. At 2 and 5 % Opus's
  order is ahead of J's on P5 (0.9545 and 0.9601 against 0.9512 and 0.9559); from 10 % on they are level. Opus's first
  option is right on 0.648 of its spots, one of the first two on 0.907 and one of the first three on 0.941 (development
  0.662, 0.914, 0.940). Where a spot has several candidates: 0.440, 0.607, 0.774.

### F1 per song and mean (scores of record)

| list | h2-rise | h2-footprints | h2-hurt | mean | development (nested, six songs) | held-out minus development | eval ids (rise, footprints, hurt) |
|---|---|---|---|---|---|---|---|
| **the pick (P1, named in advance)** | 0.9367 | 0.9751 | 0.9431 | **0.9516** | 0.9174 | +0.0342 | e5415, e5458, e5478 |
| P0 vote5+filters | 0.9410 | 0.9609 | 0.9382 | **0.9467** | 0.9165 | +0.0302 | e5416, e5459, e5479 |
| P1 fusion+filters | 0.9367 | 0.9751 | 0.9431 | **0.9516** | 0.9174 | +0.0342 | e5417, e5460, e5480 |
| P2 C2 | 0.9406 | 0.9677 | 0.9335 | **0.9473** | 0.9167 | +0.0306 | e5418, e5461, e5481 |
| P3 C3 (report row) | 0.9360 | 0.9734 | 0.9415 | **0.9503** | 0.9157 | +0.0346 | e5419, e5462, e5482 |
| P4 haze v2 | 0.9403 | 0.9609 | 0.9396 | **0.9469** | 0.9165 | +0.0304 | e5420, e5463, e5483 |
| P5 J-for-O | 0.9402 | 0.9627 | 0.9398 | **0.9475** | 0.9166 | +0.0309 | e5421, e5464, e5484 |
| P6 J-for-O + Opus (majority of 3) | 0.9298 | 0.9716 | 0.9401 | **0.9472** | 0.9205 | +0.0267 | e5422, e5465, e5485 |
| fl+filters | 0.8932 | 0.9371 | 0.9265 | **0.9189** | 0.8876 | +0.0313 | e5426, e5469, e5489 |
| gaps+filters | 0.9005 | 0.9748 | 0.9351 | **0.9368** | 0.8993 | +0.0375 | e5427, e5470, e5490 |
| gaps-paper+filters | 0.9356 | 0.9771 | 0.9194 | **0.9440** | 0.9095 | +0.0345 | e5428, e5471, e5491 |
| transkun+filters | 0.8689 | 0.8520 | 0.8772 | **0.8660** | 0.8505 | +0.0155 | e5429, e5472, e5492 |
| bp+filters | 0.6498 | 0.6847 | 0.6531 | **0.6625** | 0.6865 | -0.0240 | e5430, e5473, e5493 |
| vote3+filters | 0.9335 | 0.9489 | 0.9323 | **0.9382** | 0.9121 | +0.0261 | e5431, e5474, e5494 |
| gate+filters | 0.9356 | 0.9748 | 0.9351 | **0.9485** | 0.9109 | +0.0376 | e5432, e5475, e5495 |
| U1 (report) | 0.8545 | 0.9246 | 0.8441 | **0.8744** | 0.8570 | +0.0174 | e5423, e5466, e5486 |
| J1 (report) | 0.9385 | 0.9628 | 0.9383 | **0.9466** | 0.9173 | +0.0293 | e5424, e5467, e5487 |
| J-R (report) | 0.8383 | 0.9264 | 0.8847 | **0.8831** | 0.8186 | +0.0645 | e5425, e5468, e5488 |

### Precision, recall, heard-only recall, invented and missed

| list | h2-rise P / R / heard R / inv / miss | h2-footprints | h2-hurt | P mean | R mean | invented | missed |
|---|---|---|---|---|---|---|---|
| **the pick (P1, named in advance)** | 0.925 / 0.948 / 0.965 / 49 / 33 | 0.965 / 0.986 / 0.986 / 10 / 4 | 0.946 / 0.940 / 0.963 / 18 / 20 | 0.9453 | 0.9581 | 77 | 57 |
| P0 vote5+filters | 0.935 / 0.947 / 0.964 / 42 / 34 | 0.951 / 0.971 / 0.971 / 14 / 8 | 0.948 / 0.928 / 0.956 / 17 / 24 | 0.9447 | 0.9488 | 73 | 66 |
| P1 fusion+filters | 0.925 / 0.948 / 0.965 / 49 / 33 | 0.965 / 0.986 / 0.986 / 10 / 4 | 0.946 / 0.940 / 0.963 / 18 / 20 | 0.9453 | 0.9581 | 77 | 57 |
| P2 C2 | 0.928 / 0.953 / 0.965 / 47 / 30 | 0.964 / 0.971 / 0.971 / 10 / 8 | 0.945 / 0.922 / 0.953 / 18 / 26 | 0.9459 | 0.9489 | 75 | 64 |
| P3 C3 (report row) | 0.924 / 0.948 / 0.967 / 50 / 33 | 0.961 / 0.986 / 0.986 / 11 / 4 | 0.946 / 0.937 / 0.959 / 18 / 21 | 0.9437 | 0.9571 | 79 | 58 |
| P4 haze v2 | 0.934 / 0.947 / 0.964 / 43 / 34 | 0.951 / 0.971 / 0.971 / 14 / 8 | 0.951 / 0.928 / 0.956 / 16 / 24 | 0.9452 | 0.9488 | 73 | 66 |
| P5 J-for-O | 0.935 / 0.945 / 0.962 / 42 / 35 | 0.951 / 0.975 / 0.975 / 14 / 7 | 0.948 / 0.931 / 0.956 / 17 / 23 | 0.9448 | 0.9505 | 73 | 65 |
| P6 J-for-O + Opus (majority of 3) | 0.928 / 0.931 / 0.955 / 46 / 44 | 0.958 / 0.986 / 0.986 / 12 / 4 | 0.943 / 0.937 / 0.963 / 19 / 21 | 0.9431 | 0.9514 | 77 | 69 |
| fl+filters | 0.850 / 0.941 / 0.952 / 106 / 38 | 0.912 / 0.964 / 0.964 / 26 / 10 | 0.913 / 0.940 / 0.970 / 30 / 20 | 0.8916 | 0.9483 | 162 | 68 |
| gaps+filters | 0.903 / 0.898 / 0.922 / 62 / 65 | 0.975 / 0.975 / 0.975 / 7 / 7 | 0.945 / 0.925 / 0.953 / 18 / 25 | 0.9409 | 0.9329 | 87 | 97 |
| gaps-paper+filters | 0.940 / 0.931 / 0.952 / 38 / 44 | 0.958 / 0.996 / 0.996 / 12 / 1 | 0.919 / 0.919 / 0.936 / 27 / 27 | 0.9393 | 0.9490 | 77 | 72 |
| transkun+filters | 0.863 / 0.875 / 0.896 / 89 / 80 | 0.855 / 0.849 / 0.849 / 40 / 42 | 0.860 / 0.896 / 0.926 / 49 / 35 | 0.8592 | 0.8731 | 178 | 157 |
| bp+filters | 0.508 / 0.902 / 0.910 / 559 / 63 | 0.549 / 0.910 / 0.910 / 208 / 25 | 0.545 / 0.815 / 0.848 / 228 / 62 | 0.5339 | 0.8755 | 995 | 150 |
| vote3+filters | 0.924 / 0.944 / 0.960 / 50 / 36 | 0.931 / 0.968 / 0.968 / 20 / 9 | 0.939 / 0.925 / 0.953 / 20 / 25 | 0.9312 | 0.9456 | 90 | 70 |
| gate+filters | 0.940 / 0.931 / 0.952 / 38 / 44 | 0.975 / 0.975 / 0.975 / 7 / 7 | 0.945 / 0.925 / 0.953 / 18 / 25 | 0.9533 | 0.9438 | 63 | 76 |
| U1 (report) | 0.945 / 0.780 / 0.809 / 29 / 141 | 1.000 / 0.860 / 0.860 / 0 / 39 | 0.976 / 0.743 / 0.801 / 6 / 86 | 0.9738 | 0.7942 | 35 | 266 |
| J1 (report) | 0.935 / 0.942 / 0.960 / 42 / 37 | 0.948 / 0.978 / 0.978 / 15 / 6 | 0.945 / 0.931 / 0.956 / 18 / 23 | 0.9427 | 0.9506 | 75 | 66 |
| J-R (report) | 0.737 / 0.972 / 0.977 / 222 / 18 | 0.866 / 0.996 / 0.996 / 43 / 1 | 0.811 / 0.973 / 0.983 / 76 / 9 | 0.8045 | 0.9805 | 341 | 28 |
| P6-r1 | 0.939 / 0.939 / - / 39 / 39 | 0.972 / 0.989 / - / 8 / 3 | 0.949 / 0.937 / - / 17 / 21 | 0.9531 | 0.9552 | 64 | 63 |
| P6-r2 | 0.934 / 0.936 / - / 42 / 41 | 0.975 / 0.993 / - / 7 / 2 | 0.946 / 0.940 / - / 18 / 20 | 0.9519 | 0.9563 | 67 | 63 |
| P6-r3 | 0.933 / 0.930 / - / 43 / 45 | 0.951 / 0.975 / - / 14 / 7 | 0.945 / 0.931 / - / 18 / 23 | 0.9430 | 0.9453 | 75 | 75 |

### Invented and missed by kind (`kinds.py`, sums over the three songs)

| list | invented | inv timing | inv slap | inv ring | inv octave | inv other | missed | miss timing | miss slap | miss ring | miss tab | miss other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **the pick (P1, named in advance)** | 77 | 13 | 27 | 14 | 10 | 13 | 57 | 13 | 20 | 1 | 4 | 19 |
| P0 vote5+filters | 73 | 11 | 25 | 17 | 7 | 13 | 66 | 11 | 21 | 2 | 6 | 26 |
| P1 fusion+filters | 77 | 13 | 27 | 14 | 10 | 13 | 57 | 13 | 20 | 1 | 4 | 19 |
| P2 C2 | 75 | 13 | 30 | 13 | 7 | 12 | 64 | 13 | 17 | 2 | 7 | 25 |
| P3 C3 (report row) | 79 | 14 | 30 | 15 | 9 | 11 | 58 | 14 | 20 | 1 | 4 | 19 |
| P4 haze v2 | 73 | 11 | 26 | 16 | 7 | 13 | 66 | 11 | 21 | 2 | 6 | 26 |
| P5 J-for-O | 73 | 11 | 25 | 17 | 7 | 13 | 65 | 11 | 22 | 2 | 5 | 25 |
| P6 J-for-O + Opus (majority of 3) | 77 | 12 | 29 | 15 | 7 | 14 | 69 | 12 | 29 | 2 | 5 | 21 |
| fl+filters | 162 | 11 | 59 | 47 | 20 | 25 | 68 | 11 | 19 | 0 | 6 | 32 |
| gaps+filters | 87 | 13 | 27 | 19 | 13 | 15 | 97 | 13 | 39 | 2 | 7 | 36 |
| gaps-paper+filters | 77 | 13 | 24 | 17 | 7 | 16 | 72 | 13 | 24 | 3 | 3 | 29 |
| transkun+filters | 178 | 18 | 20 | 69 | 36 | 35 | 157 | 17 | 46 | 3 | 10 | 81 |
| bp+filters | 995 | 83 | 116 | 430 | 244 | 122 | 150 | 68 | 16 | 2 | 14 | 50 |
| vote3+filters | 90 | 11 | 26 | 26 | 9 | 18 | 70 | 11 | 20 | 3 | 6 | 30 |
| gate+filters | 63 | 11 | 24 | 12 | 10 | 6 | 76 | 11 | 24 | 1 | 7 | 33 |
| U1 (report) | 35 | 5 | 19 | 4 | 3 | 4 | 266 | 5 | 66 | 8 | 27 | 160 |
| J1 (report) | 75 | 12 | 25 | 17 | 7 | 14 | 66 | 12 | 24 | 1 | 5 | 24 |
| J-R (report) | 341 | 11 | 92 | 134 | 45 | 59 | 28 | 11 | 9 | 0 | 0 | 8 |
| P6-r1 | 64 | 11 | 24 | 10 | 7 | 12 | 63 | 11 | 24 | 2 | 5 | 21 |
| P6-r2 | 67 | 11 | 27 | 9 | 8 | 12 | 63 | 11 | 28 | 3 | 5 | 16 |
| P6-r3 | 75 | 11 | 29 | 17 | 7 | 11 | 75 | 11 | 30 | 2 | 6 | 26 |

Per song, the pick, P0, P5 and P6 (invented timing-slap-ring-octave-other; missed timing-slap-ring-tab-other):

| song | pick | P0 | P5 | P6 |
|---|---|---|---|---|
| h2-rise | inv 6-27-3-7-6; miss 6-20-0-0-7 | inv 5-25-1-5-6; miss 5-21-0-0-8 | inv 5-25-1-5-6; miss 5-22-0-0-8 | inv 5-29-1-5-6; miss 5-29-0-0-10 |
| h2-footprints | inv 0-0-4-1-5; miss 0-0-0-0-4 | inv 0-0-9-1-4; miss 0-0-0-0-8 | inv 0-0-9-1-4; miss 0-0-0-0-7 | inv 0-0-6-1-5; miss 0-0-0-0-4 |
| h2-hurt | inv 7-0-7-2-2; miss 7-0-1-4-8 | inv 6-0-7-1-3; miss 6-0-2-6-10 | inv 6-0-7-1-3; miss 6-0-2-5-10 | inv 7-0-8-1-3; miss 7-0-2-5-7 |

### P6: each repeat and the majority

| | h2-rise | h2-footprints | h2-hurt | mean |
|---|---|---|---|---|
| repeat r1 (score of record by run_o.sh) | 0.9391 (e5406) | 0.9804 (e5411) | 0.9429 (e5413) | 0.9541 |
| repeat r2 | 0.9352 (e5408) | 0.9840 (e5410) | 0.9431 (e5414) | 0.9541 |
| repeat r3 | 0.9311 (e5407) | 0.9627 (e5409) | 0.9383 (e5412) | 0.9441 |
| P6, the frozen rule on the mean p of the three (majority) | 0.9298 (e5422) | 0.9716 (e5465) | 0.9401 (e5485) | 0.9472 |
| P5, its base | 0.9402 (e5421) | 0.9627 (e5464) | 0.9398 (e5484) | 0.9475 |
| range of the three repeats | 0.0079 | 0.0213 | 0.0048 | |

### h2-rise on its without-roll-doubts key (sensitivity; the same lists)

| list | h2-rise, primary key | h2-rise, without-roll-doubts | eval id | three-song mean with it |
|---|---|---|---|---|
| **the pick (P1, named in advance)** | 0.9367 | 0.9350 | e5435 | 0.9511 |
| P0 vote5+filters | 0.9410 | 0.9393 | e5436 | 0.9461 |
| P1 fusion+filters | 0.9367 | 0.9350 | e5437 | 0.9511 |
| P2 C2 | 0.9406 | 0.9420 | e5438 | 0.9478 |
| P3 C3 (report row) | 0.9360 | 0.9358 | e5439 | 0.9502 |
| P4 haze v2 | 0.9403 | 0.9385 | e5440 | 0.9463 |
| P5 J-for-O | 0.9402 | 0.9400 | e5441 | 0.9475 |
| P6 J-for-O + Opus (majority of 3) | 0.9298 | 0.9311 | e5442 | 0.9476 |
| fl+filters | 0.8932 | 0.8943 | e5446 | 0.9193 |
| gaps+filters | 0.9005 | 0.9018 | e5447 | 0.9373 |
| gaps-paper+filters | 0.9356 | 0.9339 | e5448 | 0.9434 |
| transkun+filters | 0.8689 | 0.8669 | e5449 | 0.8654 |
| bp+filters | 0.6498 | 0.6490 | e5450 | 0.6623 |
| vote3+filters | 0.9335 | 0.9318 | e5451 | 0.9377 |
| gate+filters | 0.9356 | 0.9339 | e5452 | 0.9479 |
| U1 (report) | 0.8545 | 0.8574 | e5443 | 0.8753 |
| J1 (report) | 0.9385 | 0.9399 | e5444 | 0.9470 |
| J-R (report) | 0.8383 | 0.8351 | e5445 | 0.8821 |
| P6-r1 | 0.9391 | 0.9404 | e5455 | 0.9546 |
| P6-r2 | 0.9352 | 0.9366 | e5456 | 0.9545 |
| P6-r3 | 0.9311 | 0.9325 | e5457 | 0.9445 |

### Paired block bootstrap (frozen `bootstrap.py`: 10 s blocks, 2,000 draws, seed 20261208)

| difference | h2-rise | h2-footprints | h2-hurt | mean of three | mean, h2-rise on without-roll-doubts |
|---|---|---|---|---|---|
| the pick minus P0 | -0.0043 [-0.0099, +0.0012] | +0.0142 [+0.0033, +0.0274] | +0.0050 [-0.0071, +0.0165] | +0.0050 [-0.0013, +0.0109] | +0.0050 [-0.0013, +0.0109] |
| the pick minus P1 (the same list) | +0.0000 [+0.0000, +0.0000] | +0.0000 [+0.0000, +0.0000] | +0.0000 [+0.0000, +0.0000] | +0.0000 [+0.0000, +0.0000] | +0.0000 [+0.0000, +0.0000] |
| P6 minus P1 (report) | -0.0069 [-0.0124, -0.0012] | -0.0035 [-0.0147, +0.0070] | -0.0030 [-0.0156, +0.0084] | -0.0045 [-0.0102, +0.0007] | -0.0034 [-0.0091, +0.0019] |
| P5 minus P1 (report) | +0.0034 [-0.0035, +0.0096] | -0.0124 [-0.0230, -0.0020] | -0.0034 [-0.0142, +0.0080] | -0.0041 [-0.0096, +0.0016] | -0.0036 [-0.0087, +0.0018] |
| P6 minus P5 (report) | -0.0104 [-0.0155, -0.0054] | +0.0089 [+0.0001, +0.0185] | +0.0004 [-0.0060, +0.0079] | -0.0004 [-0.0044, +0.0039] | +0.0001 [-0.0039, +0.0044] |

### Development, round 1 and the held-out songs

| pipeline | round 1: development (three songs) | round 1: held-out (closer, september, boats) | round 2: development (six songs, nested) | round 2: held-out (three new songs) | held-out minus development (round 2) |
|---|---|---|---|---|---|
| P0 vote5+filters | 0.9024 | 0.9306 | 0.9165 | 0.9467 | +0.0302 |
| P1 fusion+filters | 0.9005 | 0.9343 | 0.9174 | 0.9516 | +0.0342 |
| P5 J-for-O | - | - | 0.9166 | 0.9475 | +0.0309 |
| P6 J-for-O + Opus (majority of 3) | - | - | 0.9205 | 0.9472 | +0.0267 |

### ORACLE: candidates' recall and ceiling F1 (J-C's rule; the key picks every right candidate)

| | h2-rise | h2-footprints | h2-hurt | mean | development mean (six songs) |
|---|---|---|---|---|---|
| ORACLE union of the five tools, recall (found / key) | 0.9828 (629/640) | 0.9964 (277/278) | 0.9731 (326/335) | 0.9841 | 0.9586 |
| ORACLE u5 (rows with a tool, n5 >= 1): rows, recall, ceiling F1 | 1321, 0.9797, 0.9897 | 522, 0.9964, 0.9982 | 608, 0.9701, 0.9848 | 0.9821, 0.9909 | 0.9558, 0.9770 |
| ORACLE cands v1: rows, recall, ceiling F1 | 1372, 0.9812, 0.9905 | 531, 0.9964, 0.9982 | 630, 0.9731, 0.9864 | 0.9836, 0.9917 | 0.9628, 0.9808 |
| ORACLE cands v2: rows, recall, ceiling F1 | 1614, 0.9828, 0.9913 | 642, 1.0000, 1.0000 | 736, 0.9731, 0.9864 | 0.9853, 0.9926 | 0.9664, 0.9827 |
| ORACLE key notes no v2 candidate has (same pitch 50-150 ms away; octave within 50 ms) | 11 (3; 3) | 0 (0; 0) | 9 (7; 3) | | |
| ORACLE cands v2 ceiling, missed by kind (timing-slap-ring-tab-other) | 0-7-0-0-4 | 0-0-0-0-0 | 0-0-1-3-5 | | |

### ORACLE: review curves (J-C's rule: F1 after a person checks N candidates, N = 2, 5, 10, 20 % of the key's notes)

Checked per song (2 / 5 / 10 / 20 %): h2-rise 13 / 32 / 64 / 128; h2-footprints 6 / 14 / 28 / 56; h2-hurt 7 / 17 / 34 / 67.

| list, order | 0 % | 2 % | 5 % | 10 % | 20 % | development (six songs) 0 / 10 / 20 % |
|---|---|---|---|---|---|---|
| ORACLE P5, lane J's doubt order | 0.9475 | 0.9512 | 0.9559 | 0.9665 | 0.9738 | 0.9166 / 0.9352 / 0.9449 |
| ORACLE P5, Opus's order (band by mean p, then J's) | 0.9475 | 0.9545 | 0.9601 | 0.9678 | 0.9740 | 0.9166 / 0.9361 / 0.9459 |
| ORACLE P5, the vote's order | 0.9475 | 0.9508 | 0.9553 | 0.9633 | 0.9691 | 0.9166 / 0.9323 / 0.9461 |
| ORACLE P5, random (seed 20261208) | 0.9475 | 0.9475 | 0.9478 | 0.9490 | 0.9510 | 0.9166 / 0.9195 / 0.9218 |
| ORACLE P6, Opus's order (band by mean p, then J's) | 0.9472 | 0.9528 | 0.9601 | 0.9677 | 0.9740 | 0.9205 / 0.9383 / 0.9460 |
| ORACLE P6, lane J's doubt order | 0.9472 | 0.9515 | 0.9550 | 0.9662 | 0.9738 | 0.9205 / 0.9359 / 0.9450 |
| ORACLE P6, the vote's order | 0.9472 | 0.9488 | 0.9544 | 0.9632 | 0.9698 | 0.9205 / 0.9352 / 0.9467 |
| ORACLE P6, random (seed 20261208) | 0.9472 | 0.9475 | 0.9483 | 0.9495 | 0.9508 | 0.9205 / 0.9229 / 0.9248 |

Per song at 10 % and 20 % (P5 in J's order; P6 in Opus's order):

| song | P5 own | P5, J's order 10 % / 20 % | P6 own | P6, Opus's order 10 % / 20 % | P6, random 20 % |
|---|---|---|---|---|---|
| h2-rise | 0.9402 | 0.9548 / 0.9648 | 0.9298 | 0.9560 / 0.9655 | 0.9330 |
| h2-footprints | 0.9627 | 0.9911 / 0.9911 | 0.9716 | 0.9892 / 0.9911 | 0.9734 |
| h2-hurt | 0.9398 | 0.9537 / 0.9655 | 0.9401 | 0.9578 / 0.9655 | 0.9461 |

### ORACLE: coverage of the options (is the right answer of a spot among the first 1, 2, 3 options?)

| | spots | at 1 | at 2 | at 3 | development (six songs) at 1 / 2 / 3 |
|---|---|---|---|---|---|
| ORACLE J-C, lane J's options, first 20 % of spots, one candidate | 123 | 0.740 | 1.000 | 1.000 | 0.694 / 1.000 / 1.000 |
| ORACLE J-C, lane J's options, first 20 % of spots, several candidates | 128 | 0.680 | 0.891 | 0.945 | 0.667 / 0.902 / 0.957 |
| ORACLE J-C, lane J's options, first 20 % of spots, all | 251 | 0.709 | 0.944 | 0.972 | 0.680 / 0.950 / 0.978 |
| ORACLE O-C, Opus's options (three repeats pooled), one candidate | 381 | 0.709 | 0.995 | 1.000 | 0.727 / 0.994 / 0.996 |
| ORACLE O-C, Opus's options (three repeats pooled), several candidates | 84 | 0.440 | 0.607 | 0.774 | 0.447 / 0.663 / 0.812 |
| ORACLE O-C, Opus's options (three repeats pooled), a key note no candidate has | 9 | 0.000 | 0.000 | 0.000 | 0.000 / 0.000 / 0.000 |
| ORACLE O-C, Opus's options (three repeats pooled), all | 474 | 0.648 | 0.907 | 0.941 | 0.662 / 0.914 / 0.940 |

### ORACLE: Opus against the judge on the doubtful band (O-C's paired rule, exact McNemar)

| | candidates | Opus right | judge right | Opus right, judge wrong | Opus wrong, judge right | McNemar p | development |
|---|---|---|---|---|---|---|---|
| h2-rise, mean p of the three, band 0.2-0.8 | 116 | 0.6121 | 0.6983 | 7 | 17 | 0.0639 | |
| h2-footprints, mean p of the three, band 0.2-0.8 | 29 | 0.8276 | 0.4828 | 11 | 1 | 0.0063 | |
| h2-hurt, mean p of the three, band 0.2-0.8 | 44 | 0.5455 | 0.5909 | 4 | 6 | 0.7539 | |
| three songs, mean p, band 0.2-0.8 | 189 | 0.6296 | 0.6402 | 22 | 24 | 0.8830 | 0.7101 against 0.6817 (p 0.1091, n 776) |
| three songs, mean p, P6's 0.2-0.6 | 115 | 0.5913 | 0.6435 | 12 | 18 | 0.3616 | 0.7158 against 0.6674 (p 0.0469, n 475) |
| three songs, repeat r1, band | 189 | 0.7090 | 0.6402 | 25 | 12 | 0.0470 | 0.7113 against 0.6817 (p 0.0922, n 776) |
| three songs, repeat r2, band | 189 | 0.6931 | 0.6402 | 31 | 21 | 0.2116 | 0.6985 against 0.6817 (p 0.3803, n 776) |
| three songs, repeat r3, band | 189 | 0.6455 | 0.6402 | 23 | 22 | 1.0000 | 0.7332 against 0.6817 (p 0.0039, n 776) |
| three songs, two of three repeats, band (report) | 189 | 0.6772 | 0.6402 | 25 | 18 | 0.3604 | - |

### Notes and deviations

1. **The sensitivity row needs glue.** `score.py` takes no key argument, so `HO/score/bin/score_variant.py` runs the
   frozen `score.py` unchanged, after checking its SHA-256 and that of `kinds.py` and `r2lib.py` against
   `frozen-rules-2.json`. For h2-rise only, it points `r2lib.truth_path` at `h2-rise.without-roll-doubts.json`. The
   CLI (ledger on) and `kinds.py` both read that key; the lines carry fold `heldout/without-roll-doubts`. The same
   lists are used; P6's three repeats were scored on that key too (e5455-e5457).
2. **P6's repeats keep their scores of record from run_o.sh** (e5406-e5414; lane notes2/O, fold `loso`, each repeat's
   whole band 0.2-0.8 overridden). Repeat r3 of h2-footprints scored without its admitted batch (part 2). The ORACLE
   band and coverage numbers use P6's own repeat folders, which include the admitted batch, as P6's combination does.
3. **Byte-identical copies were each scored once under their own name**, with identical numbers: the pick = P1 =
   fusion+filters (e5415/e5417/e5434, e5458/e5460/e5477, e5478/e5480/e5497) and P0 = vote5+filters
   (e5416/e5433, e5459/e5476, e5479/e5496). P3 fails lane C's dev24 guard and is a report row, not a candidate.
4. **The ORACLE code.** `HO/score/bin/oracle_ho.py` imports J-C's and O-C's frozen functions unchanged (`X/frozen/code/J/bin/jc.py`,
   `jh.py`, `jlib.py`; `X/frozen/code/O/bin/results_o.py`, `score_o.py`, `olib.py`; each SHA-256 checked, no bytecode
   written) and runs their per-song parts on the held-out folders: ceilings, spots, options coverage and review curves
   as J-C did, and band pairs, options coverage and J-C's review curve in four orders as O-C did. What is not frozen:
   - the paths;
   - the kinds of the ceiling lists, run in-process (`kinds.analyse`, the function `kinds.py` runs) and not as a
     `kinds.py` subprocess, so that the variant key applies;
   - the union recall, which is `X/bin/table.py`'s rule; that file is not in `X/frozen`, so the rule was re-written in
     three lines;
   - the heard-only recall (key notes with `conf` other than `tab`, a column of round 1's records);
   - the pooled band accuracy over the three songs and the two-of-three row, made by `HO/score/bin/report_ho.py` with
     O-C's pair rule.
   Design O's spot curves (N = 10, 25, 50 spots) are in `scores.json` as each repeat's `score.json` holds them; they
   are not tabled here.
5. **Bootstrap.** The frozen `X/frozen/bin/bootstrap.py`, SHA-256 50e870ff..., runs on the lists pick, P0, P1, P5 and
   P6. The differences are the pick minus P0 and minus P1, as the freeze names, then P6 minus P1, P5 minus P1 and
   P6 minus P5 as reports. P6 minus P5, lane O's own gate base, is added at no compute.
6. **Development references.** P0-P6, the five single tools and J-R come from `X/table.md`. vote3+filters and
   gate+filters come from S0's `ref` lines and U1 from lane H's `haze2-U1` loso lines. J1 comes from lane J's
   `loso/v2` lines, the same cands v2 table the held-out J1 used. All of these are in `shared/scores.jsonl`, not in
   `X/table.md`. Round 1's numbers come from `../../results/e7-heldout.md`. Round 1's held-out songs (closer,
   september, boats) are three of round 2's six development songs.
7. Nothing was committed or pushed. `scan.sh` is clean on this record, `HO/scores.json` and the marker.

### Files

- `HO/scores.json`: every number above, per song and mean, with eval ids, list SHA-256, kinds, bootstrap and ORACLE
  rows, for both keys.
- `HO/score/`:
  - `check.json`, `cli.json` (the CLI lines);
  - `bootstrap.json`, `bootstrap_variant.json`;
  - `oracle.json` and the ORACLE ceiling lists `oracle/<slug>[.variant].ceil_{u5,v1,v2}.csv`, made from the key, not
    lists of record;
  - `bin/` (`score_ho.py`, `score_variant.py`, `oracle_ho.py`, `report_ho.py`) and `logs/`.
- Marker `markers/ho-scores`.

### Added by the directing session from the checker's notes (none failed a check)

- The three repeats of a song ran at the same time, so 6 batches' answers and 6 repeat lists were written after
  another repeat of the same song had been scored by `run_o.sh`. Those sessions had started before and could see no
  score, and nothing was re-run.
- The admitted h2-footprints batch (r3 b1, a cut-argv strace line under the lead's ruling) was copied at 18:04:00,
  after its repeat was scored at 18:03:41, under the default recorded at 17:05; the checker re-derived all four
  conditions.
- The ORACLE ceiling lists (`HO/score/oracle/*.ceil_*.csv`) are note lists made from the keys and stay out of git.
- Independent check: `ho-scores.checked` (all seven items pass: 60 lists by SHA-256 and written before any score of
  their song, 92 lists re-scored by the CLI, the freeze 139 of 139, P0/P1 remade byte-identical on h2-hurt, P6's 18
  batches CLEAN and the rule re-applied byte-identical, the bootstrap re-run, no key note in the record).
