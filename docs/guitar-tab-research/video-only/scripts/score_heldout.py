"""Score the held-out run once: every method, every song, keys from R2 into memory only."""
import os, sys, json, copy, numpy as np
os.environ["VO_KEY_PREFIX"] = "handoff/video-tab/2026-12-08-heldout/"
sys.path.insert(0, "tools")
import score
B0 = "ho/"
W = json.load(open(B0 + "windows.json")); W5 = json.load(open(B0 + "windows_l5.json"))
ANON = json.load(open(B0 + "anon.json"))
SONGS = ["h2-rise", "h2-footprints", "h2-hurt"]
out = {"ladder": {}, "l5_windows": {}, "full": {}, "cv_onsets": {}, "cv_l6": {}, "variant_h2_rise": {}}


def shift_clip(A, a, b, song, method):
    A = copy.deepcopy(A)
    for n in A.get("notes", []):
        n["onset"] = float(n["onset"]) + a
        for f in ("string", "fret"):
            try: n[f] = None if n.get(f) is None else int(n[f])
            except Exception: n[f] = None
    for e in A.get("events", []) or []:
        e["time"] = float(e["time"]) + a
    A.update(song=song, method=method, window=[a, b])
    return A


def slim(r):
    m = r.get("on_matched", {})
    return {"n_att": r["n_att"], "n_key": r["n_key"], "event_f1": r["timing_events"]["f1"], "tab_f1": r["tab_exact"]["f1"],
            "string_acc": m.get("string_acc"), "fret_acc": m.get("fret_acc"), "fret_within2": m.get("fret_within2"),
            "pitch_acc": m.get("pitch_acc"), "str_given_pitch": m.get("string_acc_given_right_pitch"),
            "n_right_pitch": m.get("n_right_pitch"), "fret_err_hist": m.get("fret_err_hist"), "string_err_hist": m.get("string_err_hist"),
            "shift_both": r.get("shift_invariant", {}).get("both"), "time_shift": r.get("time_shift"),
            "technique": r.get("technique"), "doubt": r.get("doubt")}


# vision ladder
for s in SONGS:
    a, b = W[s]
    for L in ["L0", "L1", "L2", "L3", "L4", "L5", "L6"]:
        p = f"{B0}sealed/V/{s}/{L}.json"
        if not os.path.exists(p):
            continue
        A = shift_clip(json.load(open(p)), a, b, s, "V")
        out["ladder"][f"{s}|{L}"] = slim(score.score_with_time_shift(A))
# L5 windows: ladder window (V L5) and V5d windows, against B, F (and F-stringfix for h2-rise)
def methods_for(s):
    m = {"B": f"{B0}attempts/B/{s}.L5.json", "F": f"{B0}attempts/F/{s}.L5.json"}
    if os.path.exists(f"{B0}attempts/F/{s}.L5.stringfix.json"):
        m["F_stringfix"] = f"{B0}attempts/F/{s}.L5.stringfix.json"
    return m
for s in SONGS:
    wins = [("ladder", W[s], f"{B0}sealed/V/{s}/L5.json")]
    inv = {v: k for k, v in ANON.items()}
    sid = inv.get(s, s)
    for k, (a, b) in enumerate(W5[s]):
        wins.append((f"w{k+1}", [a, b], f"{B0}attempts/V5d/{sid}-w{k+1}/L5.json"))
    for name, (a, b), vp in wins:
        row = {}
        if os.path.exists(vp):
            row["V"] = slim(score.score(shift_clip(json.load(open(vp)), a, b, s, "V")))
        for M, p in methods_for(s).items():
            X = json.load(open(p)); X["window"] = [a, b]; row[M] = slim(score.score(X))
        out["l5_windows"][f"{s}|{name}"] = row
    for M, p in methods_for(s).items():
        out["full"][f"{s}|{M}"] = slim(score.score(json.load(open(p))))
# CV onsets with chance
rng = np.random.default_rng(12345)
for s in SONGS:
    A = json.load(open(f"{B0}attempts/CV/{s}.L0-onsets.json")); r = score.score(A)
    K = score.load_key(s); T = max(n["offset"] for n in K["notes"]); n = len(A["notes"])
    ch = [score.score({"song": s, "notes": [{"onset": float(x), "string": None, "fret": None} for x in np.sort(rng.uniform(0, T, n))]})["timing_events"]["f1"] for _ in range(100)]
    out["cv_onsets"][s] = {"event_f1": r["timing_events"]["f1"], "chance_mean_100": float(np.mean(ch))}
# CV L6
from scipy.stats import rankdata
def auc(pos, neg):
    if len(pos) == 0 or len(neg) == 0: return None
    allv = np.concatenate([pos, neg]); rk = rankdata(allv)
    return float((rk[:len(pos)].sum() - len(pos) * (len(pos) + 1) / 2) / (len(pos) * len(neg)))
for s in SONGS:
    K = score.load_key(s); key = K["notes"]
    Fz = json.load(open(f"{B0}attempts/CV/{s}.L6-features.json"))["notes"]
    wrong = np.array([not any(abs(k["onset"] - n["onset"]) <= 0.05 and k["pitch"] == n["pitch"] for k in key) for n in Fz])
    sup = np.array([n["support"] for n in Fz], float); pz = np.array([0.0 if n["pz"] is None else n["pz"] for n in Fz])
    row = {"n": len(Fz), "wrong": int(wrong.sum()), "auc_audio": auc(-sup[wrong], -sup[~wrong]),
           "auc_audio_video": auc((-sup + 0.1 * pz)[wrong], (-sup + 0.1 * pz)[~wrong])}
    for v in ("a", "av"):
        row[v] = slim(score.score(json.load(open(f"{B0}attempts/CV/{s}.L6-{v}.json"))))
    out["cv_l6"][s] = row
# h2-rise variant key (second, as round 2 does)
sys.path.insert(0, os.path.expanduser("~/.claude/bin"))
from getkey import getkey
import boto3
s3 = boto3.client("s3", endpoint_url=getkey("R2_ENDPOINT"), aws_access_key_id=getkey("R2_ACCESS_KEY_ID"),
                  aws_secret_access_key=getkey("R2_SECRET_ACCESS_KEY"), region_name="auto")
KV = json.loads(s3.get_object(Bucket=getkey("R2_BUCKET"), Key="handoff/video-tab/2026-12-08-heldout/h2-rise/h2-rise.without-roll-doubts.json")["Body"].read())
taps = KV.get("taps") or []
if isinstance(taps, str):
    import ast; taps = ast.literal_eval(taps)
KV["taps"] = taps
for M, p in methods_for("h2-rise").items():
    out["variant_h2_rise"][f"full|{M}"] = slim(score.score(json.load(open(p)), key_override=KV))
for name, (a, b), vp in [("ladder", W["h2-rise"], f"{B0}sealed/V/h2-rise/L5.json")] + [(f"w{k+1}", w, f"{B0}attempts/V5d/h2-rise-w{k+1}/L5.json") for k, w in enumerate(W5["h2-rise"])]:
    if os.path.exists(vp):
        out["variant_h2_rise"][f"{name}|V"] = slim(score.score(shift_clip(json.load(open(vp)), a, b, "h2-rise", "V"), key_override=KV))
    for M, p in methods_for("h2-rise").items():
        X = json.load(open(p)); X["window"] = [a, b]
        out["variant_h2_rise"][f"{name}|{M}"] = slim(score.score(X, key_override=KV))
json.dump(out, open(B0 + "scores/heldout_all.json", "w"), indent=1)
print("written", {k: len(v) for k, v in out.items()})
