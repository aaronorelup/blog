import sys, json; sys.path.insert(0, "tools"); import score
import os; B0 = os.environ.get("VO_BASE", ""); W = json.load(open(os.environ.get("VO_WINDOWS", "tools/windows.json")))
def load_v(song, rung, base=None):
    base = base or f"{B0}sealed/V"
    a, b = W[song]
    A = json.load(open(f"{base}/{song}/{rung}.json"))
    for n in A.get("notes", []):
        n["onset"] = float(n["onset"]) + a
        for k in ("string", "fret"):
            if n.get(k) is not None:
                try: n[k] = int(n[k])
                except Exception: n[k] = None
    for e in A.get("events", []) or []:
        e["time"] = float(e["time"]) + a
    A["song"] = song; A["rung"] = rung; A["method"] = "V"; A["window"] = [a, b]
    return A
def line(r):
    m = r.get("on_matched", {}); si = r.get("shift_invariant", {}).get("both", {})
    f = lambda x: "-" if x is None else f"{x:.2f}"
    return (f"{r['song']:9s} {r['rung']} {r['method']:12s} n={r['n_att']:3d}/{r['n_key']:3d} evT={f(r['timing_events']['f1'])} "
            f"noteT={f(r['timing']['f1'])} tab={f(r['tab_exact']['f1'])} str={f(m.get('string_acc'))} fret={f(m.get('fret_acc'))} "
            f"f+-2={f(m.get('fret_within2'))} pitch={f(m.get('pitch_acc'))} str|p={f(m.get('string_acc_given_right_pitch'))} "
            f"shift={si.get('string_shift')},{si.get('fret_shift')}->{f(si.get('f1'))}" + (f" | dt={r['time_shift']['shift_s']:+.2f}s evT={f(r['time_shift']['timing_events_f1'])} tab={f(r['time_shift']['tab_f1'])} str={f(r['time_shift']['on_matched']['string_acc'])} fret={f(r['time_shift']['on_matched']['fret_acc'])}" if r.get('time_shift',{}).get('shift_s') else ""))
if __name__ == "__main__":
    song, rung = sys.argv[1], sys.argv[2]
    r = score.score_with_time_shift(load_v(song, rung))
    json.dump(r, open(f"{B0}scores/V.{song}.{rung}.json", "w"))
    print(line(r))
