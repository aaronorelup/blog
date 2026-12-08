"""Fusion F: the pitch-only layout (layout.py) plus a video cost from the CV hand map (cv/map/<song>.npz).

video cost for an event at time t, hand position h (index-finger fret, counted from the capo) and string assignment c:
  W_H    * max(0, |h - h_video| - 1)                       h_video = cell of the lowest fretting fingertip over the board
  W_NOTE * sum over fretted notes of min over fingertips of min(4, (dn)^2 + (ds/0.6)^2)
  W_OPEN * number of open notes whose string has a fretting fingertip pressed on it (|ds| < 0.35, 0.5 < n < 15)
fingertip positions are the median over frames in [t - 0.06, t + 0.02] s.
"""
import json, sys, numpy as np
sys.path.insert(0, "tools")
import layout

P = dict(W_H=0.5, W_NOTE=0.6, W_OPEN=0.4, mu=1.0, win=(-0.06, 0.02), SIG_S=0.6, OFF=0.35, CAP=4.0)


class VideoCost:
    def __init__(self, song, capo, params=None):
        self.p = dict(P); self.p.update(params or {})
        z = np.load(f"cv/map/{song}.npz")
        self.t = z["t"]; self.tips = z["fret_tips"]; self.ok = z["fret_ok"] & z["geom_ok"]
        self.capo = capo
        self.cache = {}

    def tips_at(self, t):
        key = round(t, 3)
        if key in self.cache:
            return self.cache[key]
        a, b = np.searchsorted(self.t, [t + self.p["win"][0], t + self.p["win"][1]])
        sel = [k for k in range(a, max(b, a + 1)) if k < len(self.t) and self.ok[k]]
        res = None
        if sel:
            T = self.tips[sel][:, 1:5]  # index, middle, ring, pinky
            res = np.nanmedian(T, axis=0)
            if np.all(np.isnan(res)):
                res = None
        self.cache[key] = res
        return res

    def __call__(self, t, h, c, notes_e, idx):
        T = self.tips_at(t)
        if T is None:
            return 0.0
        p = self.p
        n = T[:, 0] - self.capo; s = T[:, 1]  # fret from capo
        valid = ~np.isnan(n)
        if not valid.any():
            return 0.0
        n = n[valid]; s = s[valid]
        on_board = (n > -self.capo + 0.3) & (n < 15) & (s > 0.4) & (s < 6.6)
        cost = 0.0
        if on_board.any():
            hv = int(np.ceil(np.min(n[on_board])))
            cost += p["W_H"] * max(0, abs(h - max(hv, 1)) - 1)
        for (st, f) in c:
            if f > 0:
                dn = n - (f - p["OFF"]); ds = (s - st) / p["SIG_S"]
                cost += p["W_NOTE"] * float(np.min(np.minimum(p["CAP"], dn ** 2 + ds ** 2)))
            else:
                pressed = on_board & (np.abs(s - st) < 0.35)
                if pressed.any():
                    cost += p["W_OPEN"]
        return cost


def run(song, notes, tuning, capo, params=None, lam=1.0):
    vc = VideoCost(song, capo, params)
    return layout.layout(notes, tuning, capo, video_cost=vc, lam=lam, mu=vc.p["mu"])


if __name__ == "__main__":
    song, notes_csv, setups, out = sys.argv[1:5]
    S = json.load(open(setups))[song]
    notes = layout.read_notes_csv(notes_csv)
    res = run(song, notes, S["tuning"], S["capo"])
    json.dump({"song": song, "rung": "L5", "method": "F-cv-fusion", "notes": res}, open(out, "w"))
