"""Shared geometry helpers for the fretboard registration.

Canonical fretboard coordinates: x = 2*(1 - 2**(-n/12)) for fret wire n counted from the nut
(nut x=0, 12th fret x=1); y = 0 on string 6 (thickest), y = 1 on string 1 (thinnest).

Exact model ("plane + fan"): Hp (3x3) maps image px -> (x, yt) on the fretboard plane, with x the exact
canonical x; strings fan out along the neck, so canonical y = yt / (1 + phi*x), phi a per-guitar constant
(string span grows by a factor 1+phi between nut and 12th fret). The contract's H is the best pure
homography approximation of that model over the fretboard (see best_h).
"""
import cv2
import numpy as np

CLEAN = '/tmp/claude-0/s/835134185895/scratchpad/clean'
OUT = '/tmp/claude-0/s/835134185895/scratchpad/cv/geom'


def fx(n):
    """canonical x of fret wire n (n may be float)"""
    return 2.0 * (1.0 - 2.0 ** (-np.asarray(n, float) / 12.0))


def fret_of_x(x):
    """inverse of fx: fractional fret-wire number at canonical x"""
    x = np.minimum(np.asarray(x, float), 1.999)
    return -12.0 * np.log2(1.0 - x / 2.0)


def sy(k):
    """canonical y of string k (1..6)"""
    return (6 - np.asarray(k, float)) / 5.0


def apply_h(H, pts):
    pts = np.asarray(pts, float).reshape(-1, 2)
    p = np.c_[pts, np.ones(len(pts))] @ np.asarray(H, float).T
    return p[:, :2] / p[:, 2:3]


def model_fwd(Hp, phi, pts):
    q = apply_h(Hp, pts)
    return np.c_[q[:, 0], q[:, 1] / (1.0 + phi * q[:, 0])]


def model_inv(Hp, phi, can):
    can = np.asarray(can, float).reshape(-1, 2)
    q = np.c_[can[:, 0], can[:, 1] * (1.0 + phi * can[:, 0])]
    return apply_h(np.linalg.inv(Hp), q)


def canon_to_rect(xr, yr, Sx, Sy):
    return np.array([[Sx, 0, -xr[0] * Sx], [0, Sy, -yr[0] * Sy], [0, 0, 1.0]])


def rect_maps(Hp, phi, xr, yr, Sx, Sy):
    W = int(round((xr[1] - xr[0]) * Sx)); Hh = int(round((yr[1] - yr[0]) * Sy))
    u = xr[0] + (np.arange(W) + 0.0) / Sx
    v = yr[0] + (np.arange(Hh) + 0.0) / Sy
    U, V = np.meshgrid(u, v)
    Yt = V * (1.0 + phi * U)
    Hi = np.linalg.inv(Hp)
    den = Hi[2, 0] * U + Hi[2, 1] * Yt + Hi[2, 2]
    mx = (Hi[0, 0] * U + Hi[0, 1] * Yt + Hi[0, 2]) / den
    my = (Hi[1, 0] * U + Hi[1, 1] * Yt + Hi[1, 2]) / den
    return mx.astype(np.float32), my.astype(np.float32)


def rectify_model(img, Hp, phi, xr, yr, Sx, Sy, border=0):
    mx, my = rect_maps(Hp, phi, xr, yr, Sx, Sy)
    return cv2.remap(img, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=border)


def fit_h_pts(img_pts, canon_pts):
    G, _ = cv2.findHomography(np.asarray(img_pts, np.float64), np.asarray(canon_pts, np.float64), 0)
    return G / G[2, 2]


def tophat_x(g, d):
    g = g.astype(np.float32)
    return g - np.maximum(np.roll(g, d, axis=1), np.roll(g, -d, axis=1))


def tophat_y(g, d):
    g = g.astype(np.float32)
    return g - np.maximum(np.roll(g, d, axis=0), np.roll(g, -d, axis=0))


import os
SKIN_YMIN = int(os.environ.get('SKIN_YMIN', '40'))


def skin_mask(bgr, dil=9):
    """rough skin detector (YCrCb), dilated. SKIN_YMIN (env) excludes dark skin-coloured wood"""
    ycc = cv2.cvtColor(bgr, cv2.COLOR_BGR2YCrCb)
    m = cv2.inRange(ycc, (SKIN_YMIN, 136, 77), (255, 180, 130))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    return cv2.dilate(m, np.ones((dil, dil), np.uint8)) if dil else m


def fit_model(Hp0, phi0, img_pts, can_pts, isw, Sx, Sy, scale=2.0, fit_phi=False):
    """robust point-to-line fit of (Hp, phi): wire observations constrain canonical x, string observations
    canonical y. Residuals in rectified pixels. Returns (Hp, phi, residuals)."""
    from scipy.optimize import least_squares
    Hp0 = np.asarray(Hp0, float) / Hp0[2, 2]
    p0 = Hp0.ravel()[:8]
    if fit_phi:
        p0 = np.append(p0, phi0)
    X = np.c_[img_pts, np.ones(len(img_pts))]
    tx = can_pts[:, 0]; ty = can_pts[:, 1]

    def res(p):
        Hm = np.append(p[:8], 1.0).reshape(3, 3)
        ph = p[8] if fit_phi else phi0
        q = X @ Hm.T
        x = q[:, 0] / q[:, 2]; yt = q[:, 1] / q[:, 2]
        return np.where(isw, (x - tx) * Sx, (yt / (1 + ph * x) - ty) * Sy)
    sol = least_squares(res, p0, loss='soft_l1', f_scale=scale, x_scale='jac', max_nfev=300)
    ph = sol.x[8] if fit_phi else phi0
    return np.append(sol.x[:8], 1.0).reshape(3, 3), float(ph), res(sol.x)


def _peak(prof, i0, i1, min_resp):
    if i0 < 1 or i1 > len(prof) - 1 or i1 - i0 < 3:
        return None
    seg = prof[i0:i1]
    if np.isnan(seg).mean() > 0.25:
        return None
    j = int(np.nanargmax(seg)); pk = seg[j]
    if not np.isfinite(pk) or pk < min_resp or j == 0 or j == len(seg) - 1:
        return None
    a, c0, b = prof[i0 + j - 1], pk, prof[i0 + j + 1]
    den = a - 2 * c0 + b
    off = 0.5 * (a - b) / den if (np.isfinite(den) and den < 0) else 0.0
    return i0 + j + float(np.clip(off, -0.5, 0.5)), float(pk)


def detect_grid(img, Hp, phi, wires, xr, yr, Sx, Sy, min_resp=4.0, search=0.3, extra_mask=None, d_wire=None, d_str=None):
    """detect fret wires per string-gap band and strings per fret cell in the rectified neck.
    Returns img_pts, can_pts (targets: wire x / string y), isw, kinds"""
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY) if img.ndim == 3 else img
    mx, my = rect_maps(Hp, phi, xr, yr, Sx, Sy)
    rect = cv2.remap(g, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    valid = (mx >= 0) & (my >= 0) & (mx < g.shape[1] - 1) & (my < g.shape[0] - 1)
    bad = np.zeros(g.shape, np.uint8)
    if img.ndim == 3:
        bad |= skin_mask(img)
    if extra_mask is not None:
        bad |= extra_mask
    valid &= cv2.remap(bad, mx, my, cv2.INTER_NEAREST, borderMode=cv2.BORDER_CONSTANT, borderValue=255) == 0
    dw = d_wire or max(2, int(round(0.007 * Sx)))
    ds = d_str or max(2, int(round(0.05 * Sy)))
    Rx = tophat_x(rect, dw); Rx[~valid] = np.nan
    Ry = tophat_y(rect, ds); Ry[~valid] = np.nan
    rect_pts, can_pts, isw, kinds = [], [], [], []
    with np.errstate(all='ignore'):
        import warnings
        warnings.simplefilter('ignore')
        for b in range(5):
            v0 = int((0.2 * b + 0.05 - yr[0]) * Sy); v1 = int((0.2 * b + 0.15 - yr[0]) * Sy)
            band = Rx[v0:v1]
            cnt = np.sum(np.isfinite(band), 0)
            prof = np.nanmedian(band, 0)
            prof = np.where(cnt >= 0.6 * (v1 - v0), prof, np.nan)
            vc = 0.2 * b + 0.1
            for n in wires:
                w = (fx(1) - fx(0)) if n == 0 else min(fx(n) - fx(n - 1), fx(n + 1) - fx(n))
                r = _peak(prof, int((fx(n) - search * w - xr[0]) * Sx), int((fx(n) + search * w - xr[0]) * Sx) + 1, min_resp)
                if r is None:
                    continue
                rect_pts.append([r[0], (vc - yr[0]) * Sy]); can_pts.append([fx(n), vc]); isw.append(True); kinds.append(('w', n, b, r[1]))
        ws = sorted(wires)
        for i in range(len(ws) - 1):
            if ws[i + 1] - ws[i] != 1:
                continue
            xa, xb = fx(ws[i]), fx(ws[i + 1])
            ua = int((xa - xr[0]) * Sx + 0.2 * (xb - xa) * Sx); ub = int((xb - xr[0]) * Sx - 0.2 * (xb - xa) * Sx)
            if ua < 0 or ub > Ry.shape[1] or ub - ua < 3:
                continue
            blk = Ry[:, ua:ub]
            cnt = np.sum(np.isfinite(blk), 1)
            prof = np.nanmedian(blk, 1)
            prof = np.where(cnt >= 0.6 * (ub - ua), prof, np.nan)
            uc = (ua + ub) / 2.0
            for k in range(1, 7):
                r = _peak(prof, int((sy(k) - search * 0.2 - yr[0]) * Sy), int((sy(k) + search * 0.2 - yr[0]) * Sy) + 1, min_resp)
                if r is None:
                    continue
                rect_pts.append([uc, r[0]]); can_pts.append([uc / Sx + xr[0], sy(k)]); isw.append(False); kinds.append(('s', k, ws[i + 1], r[1]))
    if not rect_pts:
        return np.zeros((0, 2)), np.zeros((0, 2)), np.zeros(0, bool), []
    rect_pts = np.array(rect_pts)
    # rect px -> image px through the maps (bilinear lookup)
    ip = np.c_[cv2.remap(mx, rect_pts[:, 0:1].astype(np.float32), rect_pts[:, 1:2].astype(np.float32), cv2.INTER_LINEAR).ravel(),
               cv2.remap(my, rect_pts[:, 0:1].astype(np.float32), rect_pts[:, 1:2].astype(np.float32), cv2.INTER_LINEAR).ravel()]
    return ip, np.array(can_pts), np.array(isw), kinds


def snap_grid(img, Hp, phi, wires, xr, yr, Sx=600, Sy=200, iters=3, scale=2.0, fit_phi=False, min_resp=4.0,
              search=0.3, extra_mask=None, min_w=6, min_s=4, return_obs=False):
    stats = {'fail': False}
    for it in range(iters):
        ip, cp, isw, kinds = detect_grid(img, Hp, phi, wires, xr, yr, Sx, Sy, min_resp=min_resp,
                                         search=search if it == 0 else min(search, 0.25), extra_mask=extra_mask)
        nw, ns = int(isw.sum()), int((~isw).sum())
        stats.update(n_w=nw, n_s=ns)
        if nw < min_w or ns < min_s or len(set(k[1] for k in kinds if k[0] == 'w')) < 3:
            stats['fail'] = True
            break
        Hp, phi, r = fit_model(Hp, phi, ip, cp, isw, Sx, Sy, scale=scale, fit_phi=fit_phi)
        Hp = Hp / Hp[2, 2]
        inl = np.abs(r) < 3 * scale
        stats.update(inl=int(inl.sum()), n=len(inl),
                     res_w=float(np.median(np.abs(r[inl & isw]))) if (inl & isw).any() else 99.0,
                     res_s=float(np.median(np.abs(r[inl & ~isw]))) if (inl & ~isw).any() else 99.0,
                     wires_seen=sorted(set(k[1] for k, i in zip(kinds, inl) if k[0] == 'w' and i)))
        if return_obs:
            stats['obs'] = (ip, cp, isw, kinds, inl)
    return Hp, phi, stats


def best_h(Hp, phi, xr=(0.0, 1.35), yr=(-0.1, 1.1), wx=None, wy=5.0):
    """best pure homography (image->canonical) approximating the plane+fan model over the region,
    with errors weighted ~ fret units in x and string units in y"""
    if phi == 0:
        return Hp / Hp[2, 2]
    xs = fx(np.linspace(fret_of_x(max(xr[0], 0.0)), fret_of_x(xr[1]), 25))
    ys = np.linspace(yr[0], yr[1], 9)
    X, Y = np.meshgrid(xs, ys)
    can = np.c_[X.ravel(), Y.ravel()]
    ip = model_inv(Hp, phi, can)
    # weights: x error in local fret units, y error in string units
    from scipy.optimize import least_squares
    dfx = np.gradient(xs)  # local spacing ~ one fret
    dfx = np.tile(dfx, len(ys))
    Hh0 = fit_h_pts(ip, can)
    Xh = np.c_[ip, np.ones(len(ip))]

    def res(p):
        Hm = np.append(p, 1.0).reshape(3, 3)
        q = Xh @ Hm.T
        q = q[:, :2] / q[:, 2:3]
        return np.r_[(q[:, 0] - can[:, 0]) / dfx, (q[:, 1] - can[:, 1]) / 0.2]
    sol = least_squares(res, Hh0.ravel()[:8], x_scale='jac')
    return np.append(sol.x, 1.0).reshape(3, 3)


def draw_grid(img, Hp, phi, wires=range(0, 16), capo=None, alpha=1.0, thick=1, label=True, font=0.5,
              color_w=(0, 255, 255), color_s=(255, 140, 0), color_nut=(0, 0, 255), color_capo=(255, 0, 255),
              str_labels=True, ext=0.06, x_far=None, nseg=20, label_every=1):
    """draw fret wires and strings mapped back to the image (exact model; strings drawn as polylines)"""
    over = img.copy()
    ws = list(wires)
    xmax = fx(max(ws)) if x_far is None else x_far
    xmin = fx(min(ws))
    for n in ws:
        p = model_inv(Hp, phi, [[fx(n), -ext], [fx(n), 1 + ext]]).astype(int)
        col = color_nut if n == 0 else color_w
        cv2.line(over, tuple(p[0]), tuple(p[1]), col, thick + (1 if n == 0 else 0), cv2.LINE_AA)
        if label and (n % label_every == 0 or n == 0):
            q = model_inv(Hp, phi, [[fx(n), -ext - 0.15]])[0].astype(int)
            cv2.putText(over, 'nut' if n == 0 else str(n), (int(q[0]) - 6, int(q[1])), cv2.FONT_HERSHEY_SIMPLEX, font, col, max(1, thick), cv2.LINE_AA)
    xs = np.linspace(xmin - 0.02, xmax + 0.02, nseg)
    for k in range(1, 7):
        p = model_inv(Hp, phi, np.c_[xs, np.full_like(xs, sy(k))]).astype(np.int32)
        cv2.polylines(over, [p.reshape(-1, 1, 2)], False, color_s, thick, cv2.LINE_AA)
        if str_labels:
            q = model_inv(Hp, phi, [[xmax + 0.06, sy(k)]])[0].astype(int)
            cv2.putText(over, str(k), (int(q[0]) - 4, int(q[1]) + 4), cv2.FONT_HERSHEY_SIMPLEX, font * 0.9, color_s, max(1, thick), cv2.LINE_AA)
    if capo is not None:
        xc = fx(capo) - 0.3 * (fx(capo) - fx(capo - 1))
        p = model_inv(Hp, phi, [[xc, -0.15], [xc, 1.15]]).astype(int)
        cv2.line(over, tuple(p[0]), tuple(p[1]), color_capo, thick + 2, cv2.LINE_AA)
        if label:
            q = model_inv(Hp, phi, [[xc, 1.4]])[0].astype(int)
            cv2.putText(over, 'capo %d' % capo, (int(q[0]) - 20, int(q[1]) + 6), cv2.FONT_HERSHEY_SIMPLEX, font, color_capo, max(1, thick), cv2.LINE_AA)
    if alpha < 1.0:
        return cv2.addWeighted(over, alpha, img, 1 - alpha, 0)
    return over


def read_frame(path, i):
    cap = cv2.VideoCapture(path)
    cap.set(cv2.CAP_PROP_POS_FRAMES, i)
    ok, im = cap.read()
    cap.release()
    return im if ok else None
