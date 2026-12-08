"""Scorer-side analysis: how well do audio support and video motion rank wrong P1 notes and legato notes? (AUC)"""
import sys, json, numpy as np
sys.path.insert(0, "tools"); import score, layout, cv_l6
def auc(pos, neg):
    pos = np.asarray(pos, float); neg = np.asarray(neg, float)
    pos = pos[~np.isnan(pos)]; neg = neg[~np.isnan(neg)]
    if not len(pos) or not len(neg): return None
    allv = np.concatenate([pos, neg]); r = allv.argsort().argsort() + 1.0
    # average ranks for ties
    from scipy.stats import rankdata
    r = rankdata(allv)
    return float((r[:len(pos)].sum() - len(pos) * (len(pos) + 1) / 2) / (len(pos) * len(neg)))
songs = sys.argv[1:] or ["boats", "capo", "closer", "september", "standard", "tuning"]
res = {}
for s in songs:
    K = score.load_key(s); key = K["notes"]
    notes = layout.read_notes_csv(f"stash/{s}/P1.notes.csv")
    notes = cv_l6.features(s, notes)
    kt = np.array([k["onset"] for k in key])
    wrong = []; leg = []
    for n in notes:
        m = [k for k in key if abs(k["onset"] - n["onset"]) <= 0.05 and k["pitch"] == n["pitch"]]
        wrong.append(not m)
        leg.append(bool(m) and any(k.get("legato") in ("h", "p") for k in m))
    wrong = np.array(wrong); leg = np.array(leg)
    sup = np.array([n["support"] for n in notes], float); pz = np.array([n["pz"] for n in notes]); fz = np.array([n["fz"] for n in notes])
    r = {"n": len(notes), "wrong": int(wrong.sum()), "legato": int(leg.sum()),
         "auc_wrong_lowsupport": auc(-sup[wrong], -sup[~wrong]),
         "auc_wrong_lowpick": auc(-pz[wrong], -pz[~wrong]),
         "auc_wrong_combo": auc((-sup - 0.3 * np.nan_to_num(pz, nan=0))[wrong], (-sup - 0.3 * np.nan_to_num(pz, nan=0))[~wrong]),
         "auc_legato_lowpick": auc(-pz[leg], -pz[~leg & ~wrong]) if leg.any() else None,
         "auc_legato_fretmotion": auc(fz[leg], fz[~leg & ~wrong]) if leg.any() else None}
    res[s] = r
    print(s, {k: (round(v, 3) if isinstance(v, float) else v) for k, v in r.items()})
json.dump(res, open("scores/analysis_l6.json", "w"), indent=1)
