# NOTES round 2: the held-out songs (records)

Part 1 (the HO runner: lists and scores) and part 2 (the O runner: P6) are written by their units.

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
