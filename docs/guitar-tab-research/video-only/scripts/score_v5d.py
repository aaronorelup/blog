import sys, json, os, glob; sys.path.insert(0, "tools"); import score
W5 = json.load(open("tools/windows_l5.json"))
def run(wid):
    song, k = wid.rsplit("-w", 1); a, b = W5[song][int(k) - 1]
    p = f"attempts/V5d/{wid}/L5.json"
    if not os.path.exists(p): return None
    A = json.load(open(p))
    for n in A.get("notes", []):
        n["onset"] = float(n["onset"]) + a
        for f in ("string", "fret"):
            try: n[f] = None if n.get(f) is None else int(n[f])
            except Exception: n[f] = None
    for e in A.get("events", []) or []: e["time"] = float(e["time"]) + a
    A.update(song=song, rung="L5", method="V5d", window=[a, b])
    os.makedirs("sealed/V5d", exist_ok=True); json.dump(A, open(f"sealed/V5d/{wid}.json", "w"))
    out = {"V5d": score.score(A)}
    for M in ("B", "F"):
        X = json.load(open(f"attempts/{M}/{song}.L5.json")); X["window"] = [a, b]; out[M] = score.score(X)
    json.dump(out, open(f"scores/V5d.{wid}.json", "w"))
    f = lambda r: (r["on_matched"].get("string_acc_given_right_pitch"), r["tab_exact"]["f1"], r["on_matched"].get("n_right_pitch"))
    print(f"{wid:14s} " + "  ".join(f"{M} str|p {f(out[M])[0]:.3f} tab {f(out[M])[1]:.3f}" for M in ("B", "F", "V5d")) + f"  n={f(out['V5d'])[2]}")
for wid in sys.argv[1:]: run(wid)
