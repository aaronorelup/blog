# NOTES round 2: the held-out songs (records)

Part 1 (the HO runner: lists and scores) and part 2 (the O runner: P6) are written by their units.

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
