"""Track the fretboard plane through a video by ECC alignment against a clean rectified template of each
camera shot, then write cv/geom/<song>.json.

usage: track.py song [--stride N] [--test a:b]
Reads cv/geom/config.json (per-song shots, reference registrations in cv/geom/refs/).
"""
import sys, json, time, os, argparse, warnings
import cv2, numpy as np
from geomlib import *

warnings.simplefilter('ignore')
cv2.setNumThreads(1)

ap = argparse.ArgumentParser()
ap.add_argument('song'); ap.add_argument('--stride', type=int, default=1)
ap.add_argument('--test', default=None); ap.add_argument('--prestride', type=int, default=0)
args = ap.parse_args()
cfg_all = json.load(open(f'{OUT}/config.json'))
cfg = cfg_all[args.song]
path = f'{CLEAN}/{args.song}.mp4'
cap = cv2.VideoCapture(path)
fps = cap.get(cv2.CAP_PROP_FPS); N = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
Wimg = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)); Himg = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
ds = cfg.get('downscale', 1.0)          # process images at this scale
D = np.diag([ds, ds, 1.0])              # full-res px -> processing px
txr = cfg.get('txr'); tyr = cfg.get('tyr', [-0.15, 1.15])   # template region (canonical)
TSx, TSy = cfg.get('tS', [400, 120])
cc_thr = cfg.get('cc_thr', 0.6)
yt_margin = 0.45


def black_mask(bgr):
    g = bgr.max(2)
    m = (g < 10).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    return cv2.dilate(m, np.ones((7, 7), np.uint8))


def proc(bgr):
    if ds != 1.0:
        bgr = cv2.resize(bgr, None, fx=ds, fy=ds, interpolation=cv2.INTER_AREA)
    g = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    bad = skin_mask(bgr, dil=max(3, int(9 * ds) | 1)) | black_mask(bgr)
    if cfg.get('mask_blob'):
        # bright blobs (pale fingers the colour test misses): bright pixels surviving an opening that
        # removes thin fret wires, strings and inlay dots
        thr, k = cfg['mask_blob']
        bb = cv2.morphologyEx((g > thr).astype(np.uint8) * 255, cv2.MORPH_OPEN, np.ones((k, k), np.uint8))
        bad |= cv2.dilate(bb, np.ones((7, 7), np.uint8))
    return g, (bad == 0).astype(np.uint8) * 255


class Shot:
    def __init__(self, sh):
        ref = json.load(open(f"{OUT}/refs/{args.song}_{sh['ref']}.json"))
        self.name = sh['ref']; self.a = sh['start']; self.b = sh['end']
        self.Hp_ref = np.array(ref['Hp']); self.phi = ref['phi']; self.wires = ref['wires']; self.ref_frame = ref['frame']
        xr = sh.get('txr', txr) or [fx(ref['wires'][0]) - 0.03, fx(ref['wires'][1]) + 0.03]
        self.xr = xr
        # template in plane coords (x, yt): yt = y*(1+phi*x); rows cover yt range of the fretboard
        self.yr = [tyr[0] * (1 + self.phi * xr[1]) - 0.02, tyr[1] * (1 + self.phi * xr[1]) + 0.02]
        self.C = canon_to_rect(self.xr, self.yr, TSx, TSy)
        self.size = (int(round((xr[1] - xr[0]) * TSx)), int(round((self.yr[1] - self.yr[0]) * TSy)))
        u = xr[0] + np.arange(self.size[0]) / TSx; v = self.yr[0] + np.arange(self.size[1]) / TSy
        U, V = np.meshgrid(u, v)
        Y = V / (1 + self.phi * U)
        self.region = ((Y >= tyr[0]) & (Y <= tyr[1])).astype(np.uint8) * 255
        for poly in sh.get('exclude', []):   # canonical polygons to exclude from the template
            P = np.array([[(p[0] - xr[0]) * TSx, (p[1] * (1 + self.phi * p[0]) - self.yr[0]) * TSy] for p in poly], np.int32)
            cv2.fillPoly(self.region, [P], 0)
        self.T = None; self.Tmask = None; self.W_anchor = None
        self.span_ref = self.spans(self.Hp_ref)

    def spans(self, Hp):
        lo, hi = self.wires
        xm = fx((lo + min(hi, 15)) / 2.0)
        p = model_inv(Hp, self.phi, [[xm, 0], [xm, 1], [fx(lo + 1), 0.5], [fx(min(hi, 15)), 0.5]])
        return np.array([np.hypot(*(p[1] - p[0])), np.hypot(*(p[3] - p[2]))])

    def W_from_Hp(self, Hp):
        """template px -> processing px"""
        return D @ np.linalg.inv(Hp) @ np.linalg.inv(self.C)

    def Hp_from_W(self, W):
        return np.linalg.inv(self.C) @ np.linalg.inv(W) @ D

    def rectify(self, g, m, W):
        r = cv2.warpPerspective(g, W, self.size, flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP)
        rm = cv2.warpPerspective(m, W, self.size, flags=cv2.INTER_NEAREST | cv2.WARP_INVERSE_MAP, borderValue=0)
        return r, rm


def ecc(shot, g, m, W0, iters=40):
    crit = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, iters, 1e-4)
    try:
        cc, W = cv2.findTransformECCWithMask(shot.T, g, shot.Tmask, m, W0.astype(np.float32), cv2.MOTION_HOMOGRAPHY, crit, 5)
        return float(cc), W.astype(np.float64)
    except cv2.error:
        return -1.0, W0


def sane(W, Wprev, shot):
    """neck corners must not jump by more than a fraction of the image"""
    c = np.array([[0, 0], [shot.size[0], 0], [shot.size[0], shot.size[1]], [0, shot.size[1]]], float)
    p1 = apply_h(W, c); p0 = apply_h(Wprev, c)
    jump = np.max(np.hypot(*(p1 - p0).T)) / ds
    # template must not collapse/flip
    area = cv2.contourArea(p1.astype(np.float32))
    return jump, area


def iter_frames(idx):
    """yield (i, bgr) for the given frame indices (all ascending or all descending), efficiently"""
    if not idx:
        return
    cap = cv2.VideoCapture(path)
    if len(idx) == 1 or idx[1] > idx[0]:
        cap.set(cv2.CAP_PROP_POS_FRAMES, idx[0]); cur = idx[0]
        for i in idx:
            while cur < i:
                cap.grab(); cur += 1
            ok, bgr = cap.read(); cur += 1
            if not ok:
                break
            yield i, bgr
    else:
        want = set(idx); hi = idx[0]; lo = idx[-1]; B = 48
        end = hi
        while end >= lo:
            start = max(lo, end - B + 1)
            cap.set(cv2.CAP_PROP_POS_FRAMES, start)
            buf = []
            for j in range(start, end + 1):
                ok, bgr = cap.read()
                if not ok:
                    break
                if j in want:
                    buf.append((j, bgr))
            for j, bgr in reversed(buf):
                yield j, bgr
            end = start - 1
    cap.release()


def run_shot(shot, frames_idx, init_W, collect=None):
    """sequential tracking over frames_idx. returns dict i -> (W, cc, validfrac, good)"""
    out = {}
    snapped = 0
    Wgood = init_W.copy()
    area0 = None
    lost = 0
    for i, bgr in iter_frames(frames_idx):
        # crop a region of interest around the predicted neck (full-res coords), process at scale ds
        c = np.array([[0, 0], [shot.size[0], 0], [shot.size[0], shot.size[1]], [0, shot.size[1]]], float)
        p = apply_h(Wgood, c) / ds
        mg = cfg.get('roi_margin', 60)
        x0 = int(max(0, p[:, 0].min() - mg)); x1 = int(min(Wimg, p[:, 0].max() + mg))
        y0 = int(max(0, p[:, 1].min() - mg)); y1 = int(min(Himg, p[:, 1].max() + mg))
        if x1 - x0 < 50 or y1 - y0 < 30:
            x0, y0, x1, y1 = 0, 0, Wimg, Himg
        g, m = proc(bgr[y0:y1, x0:x1])
        Toff = np.array([[1, 0, x0 * ds], [0, 1, y0 * ds], [0, 0, 1.0]])
        cc, Wc = ecc(shot, g, m, np.linalg.inv(Toff) @ Wgood)
        reinit = False
        if cfg.get('reinit_below') and cc < cfg['reinit_below'] and getattr(shot, 'W_anchor', None) is not None:
            # escape a wrong local optimum: restart ECC from the reference alignment and keep the better one
            cc2, Wc2 = ecc(shot, g, m, np.linalg.inv(Toff) @ shot.W_anchor)
            if cc2 > cc + 0.02:
                cc, Wc, reinit = cc2, Wc2, cc2 > 0.85
        Wn = Toff @ Wc
        jump, area = sane(Wn, Wgood, shot)
        if area0 is None:
            area0 = area
        r, rm = shot.rectify(g, m, Wc)
        vf = float(((rm > 0) & (shot.Tmask > 0)).sum()) / max(1, float((shot.Tmask > 0).sum()))
        good = cc > cc_thr and (reinit or jump < cfg.get('max_jump', 60) * max(1, lost + 1)) and 0.6 * area0 < area < 1.6 * area0 and vf > cfg.get('min_vf', 0.25)
        if good and cfg.get('span_tol'):
            # fixed camera: the neck's size in the image must stay near the reference (guards against the
            # string pattern locking one string off, which squeezes the string span)
            sp = shot.spans(shot.Hp_from_W(Wn))
            if np.any(np.abs(sp / shot.span_ref - 1) > cfg['span_tol']):
                good = False
        if good and cfg.get('snap'):
            # grid snap: detect wires/strings near the ECC estimate and refit the 12-TET grid (fixes slow drift)
            Hp_e = shot.Hp_from_W(Wn)
            Toff_full = np.array([[1, 0, x0], [0, 1, y0], [0, 0, 1.0]])
            lo_w, hi_w = shot.wires
            xr_s = (fx(lo_w) - 0.04, fx(hi_w) + 0.03)
            try:
                Hs, _, sst = snap_grid(bgr[y0:y1, x0:x1], Hp_e @ Toff_full, shot.phi, list(range(lo_w, hi_w + 1)), xr_s, (-0.3, 1.3),
                                       Sx=cfg.get('snapS', [500, 150])[0], Sy=cfg.get('snapS', [500, 150])[1], iters=2,
                                       search=0.3, min_w=8, min_s=8, extra_mask=cv2.resize(255 - m, (x1 - x0, y1 - y0), interpolation=cv2.INTER_NEAREST))
            except Exception as ex:
                sst = {'fail': True}
            if not sst.get('fail') and sst.get('res_w', 99) < 2.0 and sst.get('res_s', 99) < 3.0:
                Hs = Hs @ np.linalg.inv(Toff_full)
                # accept if the correction is moderate (< 0.35 string / 0.35 fret at the neck centre)
                pc = np.array([[fx(f), y] for f in (lo_w + 1, (lo_w + hi_w) / 2, hi_w - 1) for y in (0.0, 1.0)])
                ie = model_inv(Hp_e, shot.phi, pc); qs = model_fwd(Hs, shot.phi, ie)
                dy = np.abs(qs[:, 1] - pc[:, 1]).max() / 0.2; dxf = np.abs(fret_of_x(qs[:, 0]) - fret_of_x(pc[:, 0])).max()
                if dy < 0.35 and dxf < 0.35:
                    Wn = shot.W_from_Hp(Hs); snapped += 1
        if good:
            Wgood = Wn; lost = 0
            if collect is not None:
                collect.append(np.where(rm > 0, r, 0).astype(np.uint8)); collect.append((rm > 0))
        else:
            lost += 1
        out[i] = (Wn if good else Wgood, cc, vf, bool(good))
    if cfg.get('snap'):
        print(f'  snapped {snapped}/{len(out)}', flush=True)
    return out


def build_template(shot, g, m, W):
    r, rm = shot.rectify(g, m, W)
    shot.T = r
    shot.Tmask = ((rm > 0) & (shot.region > 0)).astype(np.uint8) * 255


def main():
    t0 = time.time()
    shots = [Shot(s) for s in cfg['shots'] if not s.get('skip')]
    results = {}
    for shot in shots:
        a, b = shot.a, shot.b
        if args.test:
            ta, tb = map(int, args.test.split(':')); a, b = max(a, ta), min(b, tb)
            if a >= b:
                continue
        bgr = read_frame(path, shot.ref_frame)
        g, m = proc(bgr)
        W_ref = shot.W_from_Hp(shot.Hp_ref)
        build_template(shot, g, m, W_ref)
        # pass 1: coarse pass from the reference frame forwards and backwards, collect rectified frames
        pst = args.prestride or max(2, int(round(fps / 5)))
        coll = []
        fwd = list(range(shot.ref_frame, b, pst)); bwd = list(range(shot.ref_frame, a - 1, -pst))
        r1 = run_shot(shot, fwd, W_ref, collect=coll)
        r1b = run_shot(shot, bwd, W_ref, collect=coll)
        stack = np.array(coll[0::2], np.float32); msk = np.array(coll[1::2])
        sel = np.linspace(0, len(stack) - 1, min(len(stack), 80)).astype(int)
        S = np.where(msk[sel], stack[sel], np.nan)
        med = np.nanmedian(S, 0); cnt = np.sum(msk[sel], 0)
        shot.T = np.nan_to_num(med).astype(np.uint8)
        shot.Tmask = ((cnt >= max(3, 0.15 * len(sel))) & (shot.region > 0)).astype(np.uint8) * 255
        cv2.imwrite(f'{OUT}/tmp/template_{args.song}_{shot.name}.png', np.dstack([shot.T, shot.T, np.maximum(shot.T, 255 - shot.Tmask)]))
        # re-anchor the reference frame on the clean template
        cc, W_ref2 = ecc(shot, g, m, W_ref)
        shot.W_anchor = W_ref2
        print(f'[{args.song}/{shot.name}] prepass {len(r1)}+{len(r1b)} frames, ok {sum(v[3] for v in r1.values())}+{sum(v[3] for v in r1b.values())}, ref re-anchor cc={cc:.3f}', flush=True)
        # pass 2: full pass, forwards and backwards from the reference frame
        idx_f = [i for i in range(a, b) if (i - a) % args.stride == 0 and i >= shot.ref_frame]
        idx_b = [i for i in range(b - 1, a - 1, -1) if (i - a) % args.stride == 0 and i < shot.ref_frame]
        rf = run_shot(shot, idx_f, W_ref2)
        rb = run_shot(shot, idx_b, W_ref2) if idx_b else {}
        # backwards: reading backwards frame by frame is slow with seeking; acceptable for short spans
        res = {**rb, **rf}
        for i, (W, cc, vf, good) in res.items():
            results[i] = (shot, shot.Hp_from_W(W), cc, vf, good)
        print(f'[{args.song}/{shot.name}] {len(res)} frames, ok {sum(v[3] for v in res.values())} ({time.time() - t0:.0f}s)', flush=True)
    np.save(f'{OUT}/tmp/raw_{args.song}{"_test" if args.test else ""}.npy',
            np.array([(i, v[0].name, v[1], v[2], v[3], v[4]) for i, v in sorted(results.items())], dtype=object), allow_pickle=True)
    print('done', time.time() - t0)


if __name__ == '__main__':
    main()
