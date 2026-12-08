"""Video-only onset events from the picking-hand motion signal (cv/sig/<song>.npz).
peaks of the smoothed frame-difference energy inside the picking-hand box, normalised by a rolling median and MAD;
LAG seconds are added (the motion peak comes before the sound; LAG is fitted on the development songs)."""
import numpy as np
from scipy.signal import find_peaks
from scipy.ndimage import median_filter


def onsets(song, k=1.0, lag=0.08, min_gap=0.07, sig="diff", smooth=1):
    z = np.load(f"cv/sig/{song}.npz")
    t = z["t"]; fps = float(z["fps"]); s = z[sig].astype(float)
    if smooth > 1:
        s = np.convolve(s, np.ones(smooth) / smooth, mode="same")
    win = int(fps * 2) | 1
    med = median_filter(s, size=win, mode="nearest")
    mad = median_filter(np.abs(s - med), size=win, mode="nearest") + 1e-6
    zsc = (s - med) / mad
    pk, _ = find_peaks(zsc, height=k, distance=max(1, int(round(min_gap * fps))))
    pk = pk[z["ok"][pk]]
    return t[pk] + lag, zsc[pk]
