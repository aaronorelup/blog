"""Seal rung answer and release the next rung's inputs to a vision agent folder.
usage: release.py <song> <answered_rung>  (e.g. capo L0 -> seals L0.json, copies stage/V/capo/L1 into the folder)"""
import sys, os, json, shutil, hashlib, time
song, done = sys.argv[1], sys.argv[2]
order = ["L0", "L1", "L2", "L3", "L4", "L5", "L6"]
B0 = os.environ.get("VO_BASE", ""); F = f"{B0}attempts/V/{song}"; S = f"{B0}sealed/V/{song}"; os.makedirs(S, exist_ok=True)
src = f"{F}/{done}.json"
raw = open(src, "rb").read(); json.loads(raw)
shutil.copy(src, f"{S}/{done}.json")
if os.path.exists(f"{F}/{done}.md"): shutil.copy(f"{F}/{done}.md", f"{S}/{done}.md")
with open(f"{B0}sealed/V/LOG.tsv", "a") as f:
    f.write(f"{time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}\t{song}\t{done}\t{hashlib.sha256(raw).hexdigest()}\n")
nxt = order[order.index(done) + 1] if done != "L6" else None
if nxt:
    st = f"{B0}stage/V/{song}/{nxt}"
    if not os.path.isdir(st): sys.exit(f"no staged inputs for {nxt}")
    shutil.copytree(st, f"{F}/{nxt}")
    print("released", nxt, sorted(os.listdir(f"{F}/{nxt}")))
else:
    print("sealed final")
