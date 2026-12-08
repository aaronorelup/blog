# Fretboard geometry (cv/geom)

Per-frame registration of the guitar fretboard in six silent videos, from pixels only.

## Outputs

| file | what |
|---|---|
| `<song>.json` | per frame `{i, t, ok, q, H, Hp, shot}` plus `shots` (reference frame, string-fan constant `phi`, approximation matrix `A`) and `capo_fret` |
| `qa/<song>_NN_<tag>_f<frame>.jpg` | 10 frames spread over the video (`sample`), the 2 lowest-q ok frames (`lowq`) and one not-ok frame (`notok`), grid drawn from the contract `H` |
| `qa/<song>_stats.json` | ok fraction and the measured error against detected wires / strings |
| `ref/<song>_ref.png` (`ref/boats_<shot>_ref.png`) | clean reference frame with nut, capo, wires 1-15 and strings 1-6 numbered; `_ref_zoom.png` is an enlarged crop for the wide shots |
| `grid/<song>.mp4` | whole video with the grid overlaid (H.264 crf 20, same size and fps, no audio). Red grid + "not registered" = frame with ok=false |
| `QA.md` | per-song checks, worst cases, numbering anchors, error estimates |
| `config.json`, `refs/*.json` | tracking configuration and the per-shot reference registrations |

### Coordinates

Canonical x = 2(1 - 2^(-n/12)) for fret wire n from the nut (nut 0, 12th fret 1); canonical y = 0 on string 6,
1 on string 1, string k at (6-k)/5.

Two mappings are stored per frame:

* `H` (contract): 3x3 row-major homography image px -> canonical (x, y). Use `p = H @ [u, v, 1]; x, y = p[:2] / p[2]`.
* `Hp` (exact model, recommended where string accuracy matters): 3x3 homography image px -> (x, yt) on the fretboard
  plane, then **y = yt / (1 + phi * x)** with `phi` from `shots[...]` (per shot; 0.17 classical, ~0.23 steel-string).
  Real strings fan out (the string span grows ~17-23 % from nut to 12th fret), which no single homography can
  represent; `H = A @ Hp` is the best compromise (fret error <= 0.04 fret, string error up to ~0.3 string spacing at the
  ends of the neck, rms ~0.1). With `Hp` + `phi` both are exact to the measurement noise (see QA.md).

```python
import json, numpy as np
d = json.load(open('capo.json')); phi = {s['name']: s['phi'] for s in d['shots']}
f = d['frames'][1234]
def to_canon(f, u, v):
    q = np.array(f['Hp']).reshape(3, 3) @ [u, v, 1.0]; x, yt = q[:2] / q[2]
    return x, yt / (1 + phi[f['shot']] * x)
fret_cell = lambda x: int(np.floor(-12 * np.log2(1 - x / 2))) + 1   # cell n lies between wires n-1 and n
string = lambda y: 6 - int(np.clip(np.round(y * 5), 0, 5))
```

`ok`: the frame was registered (ECC correlation above threshold, no jump, enough of the neck visible) or lies between
two registered frames at the tracking stride. Frames that were not registered keep an `H` interpolated between the
nearest registered frames (gap <= 1 s) or copied from the nearest one, with `ok: false`; boats close-up shots B and D
have `H: null`. `q` in 0..1 = ECC correlation rescaled x visible fraction of the neck template.

## Method

1. **Reference per camera shot** (`scripts/ref_fit.py`, `scripts/profile.py`, `scripts/gridcrop.py`,
   `scripts/shot_init.py`). On one frame per shot I read a few anchor points by eye on zoomed, gridded crops
   (wire n on string 6 / string 1) and located the fret wires by brightness profiles along the neck; the numbering
   comes from the nut where it is visible, otherwise from the inlay pattern (see QA.md). From those anchors a rough
   model is fitted and then refined automatically by `snap_grid` (geomlib): the neck is rectified, bright vertical
   lines (wires) are detected per string gap and bright horizontal lines (strings) per fret cell, and the model
   (plane homography + string-fan constant phi) is refitted by robust least squares to the 12-TET wire positions and
   the six string lines (point-to-line residuals, soft-L1). Boats shots C, E, F were initialised from shot A by SIFT
   + RANSAC and then snapped.
2. **Tracking** (`scripts/track.py`): a rectified template of the fretboard plane is cut from the reference frame;
   a first pass (every ~5th frame) collects aligned rectified frames and their per-pixel median gives a clean
   template without hands. The full pass aligns every frame (stride 1 or 2) to that fixed template with masked ECC
   (`cv2.findTransformECCWithMask`, homography), initialised from the previous frame, forwards and backwards from the
   reference frame. Hands are masked (skin colour gated by brightness, plus bright-blob opening for pale fingers on the
   close-ups), black mask rectangles are masked, and the search is limited to a region around the predicted neck.
   For september each ECC result is additionally snapped to the detected wires and strings (`snap`); for capo
   ECC is restarted from the reference alignment whenever its correlation drops below 0.88 (`reinit_below`), which
   removed a wrong-optimum lock of the string pattern. September frames whose nut bar is found more than 0.3 fret
   from the registered nut are set not ok (`scripts/nutflag.py`). Frames fail on low correlation, jumps or too little
   visible neck.
3. **Post-processing** (`scripts/postproc.py`): fills the stride frames and short gaps by interpolating the neck
   corners, computes `H = A @ Hp`, measures the error on a frame every ~2 s by detecting wires and strings
   independently in the image and comparing them with the registered grid, and draws the QA and reference images.
4. **Overlay video** (`scripts/render_grid.py`).

## How to run

```
cd cv/geom/scripts
python3 ref_fit.py capo main 125 '[[1823,223,2,6],[1823,360,2,1],[972,220,12,6],[972,369,12,1],[1337,221,7,6],[1337,365,7,1]]' 2 19 3 0.2 1
python3 track.py capo            # stride from --stride; wide shots: SKIN_YMIN=120 python3 track.py tuning --stride 2
python3 postproc.py capo         # same SKIN_YMIN as tracking
python3 render_grid.py capo
```

The anchor lists used for every shot are stored in `refs/<song>_<shot>.json` (`anchors`). `config.json` holds the
per-song tracking settings (downscale, stride, template scale, masks, snap, shots).
Python 3.13, OpenCV 5.1, numpy, scipy; 3 CPU cores shared with other jobs.

## Time per song (wall clock, machine shared with other jobs)

| song | anchoring (my time) | tracking run(s) | post + QA | overlay video |
|---|---|---|---|---|
| capo | ~6 min | 650 s, 848 s, 426 s (discarded: drift, see QA.md), final 324 s | ~90 s | ~3 min |
| closer | ~3 min | 662 s (stride 2) | 89 s | 219 s |
| standard | ~4 min | 505 s (stride 2) | ~90 s | 443 s |
| september | ~10 min (profiles, capo/nut counting) | 360 s, final 643 s (with grid snap) | ~60 s + 60 s nut check | 360 s |
| tuning | ~6 min | final 420 s (stride 2); a 719 s run with grid snap was discarded | ~200 s | ~5 min |
| boats | ~12 min (shot A; C, E, F by SIFT in 1 min) | 108 s (all shots) | ~60 s | 53 s |

Total about 75 minutes of wall clock, most of it tracking runs in parallel on 3 cores of a busy machine.
For capo the delivered run also restarts ECC from the reference alignment when the correlation drops below 0.88
(`reinit_below` in config.json); see QA.md.
