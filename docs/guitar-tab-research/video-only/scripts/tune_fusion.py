import sys, json, itertools, numpy as np
from multiprocessing import Pool
sys.path.insert(0, "tools"); import fusion, layout, score
S = json.load(open("stash/setups.json"))
SONGS = ["boats", "capo", "closer", "september", "standard", "tuning"]
NOTES = {s: layout.read_notes_csv(f"stash/{s}/P1.notes.csv") for s in SONGS}
def run1(arg):
    s, params, lam = arg
    res = fusion.run(s, NOTES[s], S[s]["tuning"], S[s]["capo"], params, lam=lam)
    r = score.score({"song": s, "notes": res}); m = r["on_matched"]
    return s, m["string_acc_given_right_pitch"], r["tab_exact"]["f1"]
def evalp(params, lam=1.0, pool=None):
    out = pool.map(run1, [(s, params, lam) for s in SONGS])
    d = {s: (a, t) for s, a, t in out}
    return float(np.mean([d[s][0] for s in SONGS])), d
if __name__ == "__main__":
    grid = json.loads(sys.argv[1])
    with Pool(4) as pool:
        for params in grid:
            lam = params.pop("lam", 1.0)
            m, d = evalp(params, lam, pool)
            print(json.dumps({"params": params, "lam": lam, "mean_str_given_pitch": round(m, 4),
                              "per_song": {s: round(v[0], 3) for s, v in d.items()},
                              "tab": {s: round(v[1], 3) for s, v in d.items()}}), flush=True)
