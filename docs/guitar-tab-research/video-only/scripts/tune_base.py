import sys, json, itertools, numpy as np
from multiprocessing import Pool
sys.path.insert(0, "tools"); import layout, score
S = json.load(open("stash/setups.json"))
SONGS = ["boats", "capo", "closer", "september", "standard", "tuning"]
NOTES = {s: layout.read_notes_csv(f"stash/{s}/P1.notes.csv") for s in SONGS}
def run1(arg):
    s, kw = arg
    res = layout.layout(NOTES[s], S[s]["tuning"], S[s]["capo"], **kw)
    r = score.score({"song": s, "notes": res}); m = r["on_matched"]
    return s, m["string_acc_given_right_pitch"], r["tab_exact"]["f1"]
if __name__ == "__main__":
    with Pool(4) as pool:
        for lam, ob, lp in itertools.product([0.5, 1.0, 2.0], [0.0, 0.3, 0.6], [0.0, 0.03, 0.1]):
            kw = dict(lam=lam, open_bonus=ob, low_pref=lp)
            out = pool.map(run1, [(s, kw) for s in SONGS])
            d = {s: (a, t) for s, a, t in out}
            print(json.dumps({"kw": kw, "mean": round(float(np.mean([d[s][0] for s in SONGS])), 4),
                              "per_song": {s: round(v[0], 3) for s, v in d.items()}}), flush=True)
