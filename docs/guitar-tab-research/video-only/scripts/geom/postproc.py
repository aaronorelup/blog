"""Turn the raw tracking result into cv/geom/<song>.json, measure the registration error against detected
fret wires / strings, and draw the QA and reference images.

usage: postproc.py song            (SKIN_YMIN env as used for tracking)
"""
import sys, json, os, time, warnings
import cv2, numpy as np
from geomlib import *

warnings.simplefilter('ignore')
song = sys.argv[1]
cfg = json.load(open(f'{OUT}/config.json'))[song]
path = f'{CLEAN}/{song}.mp4'
cap = cv2.VideoCapture(path)
fps = cap.get(cv2.CAP_PROP_FPS); N = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
Wimg = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)); Himg = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
cap.release()
raw = np.load(f'{OUT}/tmp/raw_{song}.npy', allow_pickle=True)
capo = cfg.get('capo')
cc_thr = cfg.get('cc_thr', 0.5)

refs = {}
for sh in cfg['shots']:
    if sh.get('skip'):
        refs[sh['ref']] = {'frame': None, 'Hp': None, 'phi': None, 'wires': [0, 19], 'start': sh['start'], 'end': sh['end'],
                           'ok_shot': False, 'A': np.eye(3), 'A_err_fret': None, 'A_err_str': None, 'A_range': None, 'skip': True}
        continue
    r = json.load(open(f"{OUT}/refs/{song}_{sh['ref']}.json"))
    r['start'] = sh['start']; r['end'] = sh['end']; r['ok_shot'] = sh.get('ok', True)
    refs[sh['ref']] = r


def fitA(phi, n0, n1):
    """fixed homography (x, yt) -> (x, y) approximating the string fan y = yt/(1+phi*x) over frets n0..n1,
    errors weighted in fret units (x) and string units (y)"""
    from scipy.optimize import least_squares
    if phi == 0:
        return np.eye(3)
    xs = fx(np.linspace(n0, n1, 40)); ys = np.linspace(-0.05, 1.05, 12)
    X, Y = np.meshgrid(xs, ys); can = np.c_[X.ravel(), Y.ravel()]
    pl = np.c_[can[:, 0], can[:, 1] * (1 + phi * can[:, 0])]
    dfx = np.tile(np.gradient(xs), len(ys))

    def res(p):
        A = np.append(p, 1).reshape(3, 3); q = apply_h(A, pl)
        return np.r_[(q[:, 0] - can[:, 0]) / dfx, (q[:, 1] - can[:, 1]) / 0.2]
    s = least_squares(res, np.eye(3).ravel()[:8], x_scale='jac')
    r = res(s.x); n = len(can)
    return np.append(s.x, 1).reshape(3, 3), float(np.abs(r[:n]).max()), float(np.abs(r[n:]).max())


for name, r in refs.items():
    if r.get('skip'):
        continue
    n0 = max(r['wires'][0], capo or 0); n1 = min(15, r['wires'][1])
    r['A'], r['A_err_fret'], r['A_err_str'] = fitA(r['phi'], n0, n1)
    r['A_range'] = [n0, n1]

# --- per-frame table -------------------------------------------------------------------------------
rec = {}
for i, shot, Hp, cc, vf, good in raw:
    rec[int(i)] = dict(shot=shot, Hp=np.array(Hp, float), cc=float(cc), vf=float(vf), good=bool(good))


def corners(Hp, r):
    xa, xb = fx(max(r['wires'][0], 0)), fx(min(r['wires'][1], 15))
    pl = np.array([[xa, 0], [xa, 1], [xb, 0], [xb, 1]], float)
    return model_inv(Hp, 0.0, pl), pl


def from_corners(c, pl):
    return cv2.getPerspectiveTransform(c.astype(np.float32), pl.astype(np.float32)).astype(np.float64)


frames = []
shot_of = {}
for name, r in refs.items():
    for i in range(r['start'], min(r['end'], N)):
        shot_of[i] = name
gap_max = int(round(fps * 1.0))
for name, r in refs.items():
    idx = [i for i in range(r['start'], min(r['end'], N))]
    goods = [i for i in idx if i in rec and rec[i]['good']]
    gset = set(goods)
    gl = np.array(goods)
    for i in idx:
        e = {'i': i, 't': round(i / fps, 4), 'ok': False, 'q': 0.0, 'H': None, 'Hp': None, 'shot': name}
        if not r['ok_shot'] or len(gl) == 0:
            frames.append(e); continue
        if i in gset:
            Hp = rec[i]['Hp']; q = float(np.clip((rec[i]['cc'] - cc_thr) / (0.97 - cc_thr), 0, 1) * np.clip(rec[i]['vf'] / 0.5, 0, 1))
            ok = True
        else:
            k = np.searchsorted(gl, i)
            lo = gl[k - 1] if k > 0 else None; hi = gl[k] if k < len(gl) else None
            if lo is not None and hi is not None and hi - lo <= gap_max:
                c0, pl = corners(rec[lo]['Hp'], r); c1, _ = corners(rec[hi]['Hp'], r)
                w = (i - lo) / (hi - lo)
                Hp = from_corners((1 - w) * c0 + w * c1, pl)
                qa = float(np.clip((rec[lo]['cc'] - cc_thr) / (0.97 - cc_thr), 0, 1) * np.clip(rec[lo]['vf'] / 0.5, 0, 1))
                qb = float(np.clip((rec[hi]['cc'] - cc_thr) / (0.97 - cc_thr), 0, 1) * np.clip(rec[hi]['vf'] / 0.5, 0, 1))
                # frames skipped by the stride (not tracked) between two good neighbours count as ok
                ok = (i not in rec) and hi - lo <= cfg.get('stride', 1)
                q = min(qa, qb) * (1.0 if ok else 0.3)
            else:
                nb = lo if (hi is None or (lo is not None and i - lo <= hi - i)) else hi
                Hp = rec[nb]['Hp']; q = 0.0; ok = False
        Hp = Hp / Hp[2, 2]
        H = r['A'] @ Hp; H = H / H[2, 2]
        e.update(ok=bool(ok), q=round(q, 3), H=[float('%.9g' % v) for v in H.ravel()], Hp=[float('%.9g' % v) for v in Hp.ravel()])
        frames.append(e)
frames.sort(key=lambda e: e['i'])

out = {'song': song, 'fps': fps, 'W': Wimg, 'H': Himg, 'capo_fret': capo,
       'model': 'H maps image px -> canonical (x, y). Exact model also given: Hp maps image px -> (x, yt) on the '
                'fretboard plane; y = yt / (1 + phi*x) with phi per shot (string fan). H = A @ Hp, the best pure '
                'homography; see QA.md for its extra error.',
       'shots': [{'name': n, 'start': r['start'], 'end': r['end'], 'ref_frame': r['frame'], 'phi': r['phi'],
                  'A': r['A'].ravel().tolist(), 'H_approx_max_err_fret': round(r['A_err_fret'], 3) if r['A_err_fret'] is not None else None,
                  'H_approx_max_err_string': round(r['A_err_str'], 3) if r['A_err_str'] is not None else None, 'H_approx_fret_range': r['A_range'],
                  'visible_wires': r['wires'], 'registered': r['ok_shot']} for n, r in refs.items()],
       'frames': frames}
json.dump(out, open(f'{OUT}/{song}.json', 'w'), separators=(',', ':'))
nok = sum(f['ok'] for f in frames)
print(f'{song}: {len(frames)} frames, ok {nok} ({nok / len(frames):.3f})')

# --- error measurement against detected wires / strings ----------------------------------------------
byi = {f['i']: f for f in frames}
samp = [f['i'] for f in frames if f['ok'] and f['i'] in rec][::max(1, int(round(fps * 2 / cfg.get('stride', 1))))]
ew_m, es_m, ew_h, es_h, nwd, per = [], [], [], [], [], []
capv = cv2.VideoCapture(path)
for i in samp:
    capv.set(cv2.CAP_PROP_POS_FRAMES, i); okr, im = capv.read()
    if not okr:
        continue
    f = byi[i]; r = refs[f['shot']]
    Hp = np.array(f['Hp']).reshape(3, 3); H = np.array(f['H']).reshape(3, 3)
    lo, hi = r['wires'][0], min(r['wires'][1], 19)
    xr = (fx(lo) - 0.04, fx(hi) + 0.03); yr = (-0.3, 1.3)
    ip, cp, isw, kinds = detect_grid(im, Hp, r['phi'], list(range(lo, hi + 1)), xr, yr, cfg.get('qS', [500, 150])[0], cfg.get('qS', [500, 150])[1],
                                     min_resp=cfg.get('min_resp', 6.0), search=0.45)
    if len(ip) == 0:
        continue
    cm = model_fwd(Hp, r['phi'], ip); ch = apply_h(H, ip)
    wn = np.array([k[1] for k in kinds], float)
    ew = fret_of_x(cm[isw, 0]) - wn[isw]; ewh = fret_of_x(ch[isw, 0]) - wn[isw]
    es = (cm[~isw, 1] - cp[~isw, 1]) / 0.2; esh = (ch[~isw, 1] - cp[~isw, 1]) / 0.2
    ew_m += list(ew); es_m += list(es); ew_h += list(ewh); es_h += list(esh); nwd.append(len(set(wn[isw])))
    per.append((i, float(np.median(np.abs(ew))) if len(ew) else np.nan, float(np.median(np.abs(es))) if len(es) else np.nan, len(set(wn[isw]))))
capv.release()


def st(a):
    a = np.abs(np.array(a))
    return {'n': int(len(a)), 'median': round(float(np.median(a)), 3) if len(a) else None,
            'p90': round(float(np.percentile(a, 90)), 3) if len(a) else None}


err = {'frames_checked': len(per), 'wire_err_fret_exact': st(ew_m), 'string_err_exact': st(es_m),
       'wire_err_fret_H': st(ew_h), 'string_err_H': st(es_h), 'mean_wires_detected': round(float(np.mean(nwd)), 1) if nwd else 0,
       'worst_frames': sorted([p for p in per if np.isfinite(p[1])], key=lambda p: -p[1])[:5]}
stats = {'song': song, 'frames': len(frames), 'ok': nok, 'ok_frac': round(nok / len(frames), 4), 'err': err,
         'shots': [{'name': n, 'phi': r['phi'], 'H_approx_max_err_fret': r['A_err_fret'], 'H_approx_max_err_string': r['A_err_str'], 'registered': r['ok_shot']} for n, r in refs.items()]}
json.dump(stats, open(f'{OUT}/qa/{song}_stats.json', 'w'), indent=1)
print(json.dumps(err))

# --- QA images ------------------------------------------------------------------------------------
os.makedirs(f'{OUT}/qa', exist_ok=True); os.makedirs(f'{OUT}/ref', exist_ok=True)
for fn in os.listdir(f'{OUT}/qa'):
    if fn.startswith(song + '_') and fn.endswith('.jpg'):
        os.remove(f'{OUT}/qa/{fn}')
okf = [f for f in frames if f['ok']]
pick = [okf[int(k)] for k in np.linspace(0, len(okf) - 1, 10)] if okf else []
worst = sorted([f for f in okf if f['i'] in rec], key=lambda f: f['q'])[:2]
bad = [f for f in frames if not f['ok'] and f['H'] is not None]
pick += worst + ([bad[len(bad) // 2]] if bad else [])
fs = max(0.5, Wimg / 2400)
capv = cv2.VideoCapture(path)
for j, f in enumerate(pick):
    capv.set(cv2.CAP_PROP_POS_FRAMES, f['i']); okr, im = capv.read()
    if not okr:
        continue
    H = np.array(f['H']).reshape(3, 3); r = refs[f['shot']]
    o = draw_grid(im, H, 0.0, range(0, 16), capo, thick=max(1, int(Wimg / 1300)), font=fs * 0.9)
    tag = 'sample' if j < 10 else ('lowq' if j < 12 else 'notok')
    cv2.putText(o, f"{song} frame {f['i']} t={f['t']:.2f}s ok={f['ok']} q={f['q']:.2f} shot={f['shot']} [{tag}]",
                (20, int(40 * fs * 1.5)), cv2.FONT_HERSHEY_SIMPLEX, fs * 1.2, (0, 0, 255), max(2, int(2 * fs)), cv2.LINE_AA)
    cv2.imwrite(f"{OUT}/qa/{song}_{j:02d}_{tag}_f{f['i']}.jpg", o, [cv2.IMWRITE_JPEG_QUALITY, 88])

# --- reference images (one per shot) ---------------------------------------------------------------
for n, r in refs.items():
    if r.get('skip'):
        continue
    f = byi.get(r['frame'])
    if f is None or f['H'] is None:
        continue
    capv.set(cv2.CAP_PROP_POS_FRAMES, r['frame']); okr, im = capv.read()
    H = np.array(f['H']).reshape(3, 3)
    th = max(2, int(Wimg / 900))
    o = draw_grid(im, H, 0.0, range(0, 16), capo, thick=th, font=fs * 1.1, color_s=(255, 160, 0))
    cv2.putText(o, f"{song} reference frame {r['frame']} (t={r['frame'] / fps:.2f}s), shot '{n}': nut (red), wires 1-15 (yellow, numbered), strings 1-6 (blue)"
                + (f", capo on fret {capo}" if capo else ''), (20, int(45 * fs * 1.5)), cv2.FONT_HERSHEY_SIMPLEX, fs * 1.0, (0, 0, 255), max(2, int(2 * fs)), cv2.LINE_AA)
    suffix = '' if len(refs) == 1 else f'_{n}'
    cv2.imwrite(f'{OUT}/ref/{song}{suffix}_ref.png', o)
    # zoomed crop of the neck for wide shots
    pts = model_inv(np.array(f['Hp']).reshape(3, 3), r['phi'], [[fx(max(r['wires'][0], 0)) - 0.08, -0.6], [fx(max(r['wires'][0], 0)) - 0.08, 1.6],
                                                                [fx(min(r['wires'][1], 19)) + 0.05, -0.6], [fx(min(r['wires'][1], 19)) + 0.05, 1.6]])
    x0, y0 = np.maximum(pts.min(0).astype(int) - 20, 0); x1, y1 = np.minimum(pts.max(0).astype(int) + 20, [Wimg, Himg])
    if (x1 - x0) < 0.7 * Wimg or (y1 - y0) < 0.5 * Himg:
        z = 1800.0 / max(1, (x1 - x0))
        crop = cv2.resize(im[y0:y1, x0:x1], None, fx=z, fy=z, interpolation=cv2.INTER_CUBIC)
        Hz = H @ np.linalg.inv(np.array([[z, 0, -x0 * z], [0, z, -y0 * z], [0, 0, 1]]))
        oz = draw_grid(crop, Hz, 0.0, range(0, 16), capo, thick=2, font=0.8, color_s=(255, 160, 0))
        cv2.imwrite(f'{OUT}/ref/{song}{suffix}_ref_zoom.png', oz)
capv.release()
print('qa/ref written')
