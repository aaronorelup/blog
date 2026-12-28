# Cuts a painting into parts that stand in front of each other, so the room leans without tearing.
#
#   <ComfyUI's python> scripts/music/relief.py <work dir> <room> [<room> ...] [--sam] [--geo]
#
# <work dir>/<room>/0.png is the painting, 1.png the same picture without its front things, and so on until the last,
# which is the bare room. relief/<room>.json says what is taken away at each step. SAM 3.1 finds the things, the next picture
# is what was behind them, MoGe-2 measures how near everything is. Out come <room>.png (all parts on one sheet) and
# <room>.json (where each part goes and how near it is), and look.png: the room leant all the way to each side.
# --sam and --geo run those models again; otherwise what they said last time is read back. Laptop only.
import base64
import json
import os
import sys

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
COMFY = os.environ.get('COMFY') or os.path.join(os.path.dirname(sys.executable), '..', 'ComfyUI')      # the folder with comfy/ and models/
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
FLAGS = {a for a in sys.argv[1:] if a.startswith('--')}
WORK, ROOMS = os.path.abspath(ARGS[0]), ARGS[1:]
sys.argv = sys.argv[:1]


class Eyes:
    """The two models, loaded when something is asked of them."""
    sam = moge = None

    def ready(self):
        if not os.environ.get('GPU'): raise SystemExit('This needs the graphics card: take a lease and set GPU=1.')
        if COMFY not in sys.path:
            sys.path.insert(0, COMFY)
            os.chdir(COMFY)

    def find(self, picture, ask):
        import torch
        self.ready()
        from comfy_extras.nodes_sam3 import SAM3_Detect
        if not self.sam:
            import comfy.sd
            self.sam = comfy.sd.load_checkpoint_guess_config(os.path.join(COMFY, 'models/checkpoints/sam3.1_multiplex_fp16.safetensors'), output_vae=False, output_clip=True)[:2]
        model, clip = self.sam
        h, w = picture.shape[:2]
        x0, y0, x1, y1 = box(ask.get('in', [0, 0, 100, 100]), w, h)
        t = torch.from_numpy(picture[y0:y1, x0:x1, ::-1].astype(np.float32) / 255)[None]
        points = lambda name: json.dumps([{'x': x * w / 100 - x0, 'y': y * h / 100 - y0} for x, y in ask[name]]) if name in ask else None
        with torch.inference_mode():
            cond = clip.encode_from_tokens_scheduled(clip.tokenize(ask['find'])) if 'find' in ask else None
            around = None
            if 'box' in ask:
                a, b, c, d = box(ask['box'], w, h)
                around = {'x': a - x0, 'y': b - y0, 'width': c - a, 'height': d - b}
            m = SAM3_Detect.execute(model, t, cond, around, points('on'), points('off'), ask.get('sure', .4), 2, False).args[0]
        out = np.zeros((h, w), np.uint8)
        out[y0:y1, x0:x1] = (m.reshape(-1, y1 - y0, x1 - x0).amax(0).cpu().numpy() > .5) * 255
        return out

    def near(self, picture):
        """1 / distance."""
        import torch
        self.ready()
        from comfy_extras.nodes_moge import LoadMoGeModel, MoGeInference
        if self.sam:        # the card has room for one of them
            import comfy.model_management as memory
            self.sam = None; memory.unload_all_models(); memory.soft_empty_cache()
        with torch.inference_mode():
            self.moge = self.moge or LoadMoGeModel.execute('moge_2_vitl_normal_fp16.safetensors').args[0]
            small = cv2.resize(picture, (1344, round(1344 * picture.shape[0] / picture.shape[1])), interpolation=cv2.INTER_AREA)
            d = MoGeInference.execute(self.moge, torch.from_numpy(small[..., ::-1].astype(np.float32) / 255)[None], 9, 0., 1, True, False, 3).args[0]['depth'][0]
        d = 1 / d.cpu().float().numpy()
        d[~np.isfinite(d)] = 0
        return d.astype(np.float32)


eyes = Eyes()
def mask_of(picture, one, file):
    """What one line of the plan picks out: a drawn shape, or what SAM finds (kept, and asked again only when the line changes)."""
    h, w = picture.shape[:2]
    if 'shape' in one:
        out = np.zeros((h, w), np.uint8)
        cv2.fillPoly(out, [np.round(np.array(one['shape'], np.float32) * [w / 100, h / 100]).astype(np.int32)], 255)
        return out
    if '--sam' in FLAGS or not os.path.exists(file) or json.dumps(one) != open(file + '.txt').read():
        cv2.imwrite(file, eyes.find(picture.astype(np.uint8), one)); open(file + '.txt', 'w').write(json.dumps(one))
    return cv2.imread(file, 0)


def sunk(z, deep):
    """An open box in a front: its back wall lies `k` further away, its sides, floor and ceiling run back to it."""
    h, w = z.shape
    for d in deep:
        a, b, c, e = (v * s / 100 for v, s in zip(d['at'], (w, h, w, h))); p, q, r, t = (v * s / 100 for v, s in zip(d['back'], (w, h, w, h)))
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); xx += .5; yy += .5
        inside = (xx > a) & (xx < c) & (yy > b) & (yy < e)
        ring = ((np.abs(xx - a) < 1.6) | (np.abs(xx - c) < 1.6)) & (yy > b) & (yy < e)
        A = np.stack([np.ones(ring.sum()), xx[ring] / w, yy[ring] / h], -1)
        k = np.linalg.lstsq(A, z[ring], rcond=None)[0]
        back = np.clip(np.minimum.reduce([(xx - a) / max(p - a, .5), (c - xx) / max(c - r, .5), (yy - b) / max(q - b, .5), (e - yy) / max(e - t, .5)]), 0, 1)
        z = np.where(inside, k[0] + k[1] * xx / w + k[2] * yy / h + d['k'] * back, z).astype(np.float32)
    return z


def gentle(z, x0, y0, x1, y1):
    """No slope so steep that the picture would fold over itself at the furthest lean."""
    ny, nx = z.shape
    sx, sy = 15 * (x1 - x0) / (nx - 1), 8 * (y1 - y0) / (ny - 1)
    def under(z):
        z = z.copy()
        for i in range(1, nx): z[:, i] = np.minimum(z[:, i], z[:, i - 1] + sx)
        for i in range(nx - 2, -1, -1): z[:, i] = np.minimum(z[:, i], z[:, i + 1] + sx)
        for i in range(1, ny): z[i] = np.minimum(z[i], z[i - 1] + sy)
        for i in range(ny - 2, -1, -1): z[i] = np.minimum(z[i], z[i + 1] + sy)
        return z
    return (under(z) - under(-z)) / 2


soft = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
disc = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
grow = lambda m, r: cv2.dilate(m, disc(r)) if r > 0 else m
shrink = lambda m, r: cv2.erode(m, disc(r), borderValue=255) if r > 0 else m
step = lambda lo, hi, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - lo) / (hi - lo), 0, 1))


def box(percent, w, h):
    x0, y0, x1, y1 = percent
    return round(x0 * w / 100), round(y0 * h / 100), round(x1 * w / 100), round(y1 * h / 100)


def within(ask, shape):
    out = np.zeros(shape, np.uint8)
    for b in ask.get('only', [[0, 0, 100, 100]]): x0, y0, x1, y1 = box(b, shape[1], shape[0]); out[y0:y1, x0:x1] = 255
    return out


def spread(values, known):
    """Fills what is not known from what is, smoothly, from the edges inwards."""
    v, k = (values * known[..., None] if values.ndim == 3 else values * known).astype(np.float32), known.astype(np.float32)
    if min(k.shape) <= 2:
        s = k.sum()
        return np.broadcast_to(v.reshape(-1, *v.shape[2:]).sum(0) / max(s, 1e-6), values.shape).astype(np.float32).copy()
    size = ((k.shape[1] + 1) // 2, (k.shape[0] + 1) // 2)
    sv, sk = cv2.resize(v, size, interpolation=cv2.INTER_AREA), cv2.resize(k, size, interpolation=cv2.INTER_AREA)
    kk = np.maximum(sk, 1e-6)
    low = spread(sv / (kk[..., None] if v.ndim == 3 else kk), np.minimum(1, sk * 4))
    up = cv2.resize(low, (k.shape[1], k.shape[0]), interpolation=cv2.INTER_LINEAR)
    kf = k[..., None] if v.ndim == 3 else k
    return v + up * (1 - kf)


def register(plate, picture, free):
    """The plate was painted anew and sits a pixel off here and there: bends it back, by what both show."""
    h, w = picture.shape[:2]
    a, b = (cv2.cvtColor(p.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32) for p in (picture, plate))
    bw, bh = 256, 192
    win = cv2.createHanningWindow((bw, bh), cv2.CV_32F)
    at, off, sure = [], [], []
    for y in range(0, h - bh + 1, 96):
        for x in range(0, w - bw + 1, 128):
            if free[y:y + bh, x:x + bw].mean() < .8: continue
            (dx, dy), c = cv2.phaseCorrelate(a[y:y + bh, x:x + bw], b[y:y + bh, x:x + bw], win)
            if c > .25 and abs(dx) < 8 and abs(dy) < 8:
                at.append(((x + bw / 2) / w, (y + bh / 2) / h)); off.append((dx, dy)); sure.append(c)
    if len(at) < 12: return plate
    at, off, sure = np.array(at), np.array(off), np.array(sure)
    terms = lambda x, y: np.stack([np.ones_like(x), x, y, x * y, x * x, y * y], -1)
    A = terms(at[:, 0], at[:, 1])
    for _ in range(5):
        k = np.linalg.lstsq(A * sure[:, None], off * sure[:, None], rcond=None)[0]
        miss = np.linalg.norm(A @ k - off, axis=1)
        sure = sure * (miss < max(.8, 2.5 * np.median(miss)))
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = terms(xx / w, yy / h) @ k
    bend = lambda p, d: cv2.remap(p, (xx + d[..., 0]).astype(np.float32), (yy + d[..., 1]).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    near = bend(plate, d)
    # Then the small things: an edge that was drawn a few pixels lower than it was.
    grey = lambda p: cv2.cvtColor(np.clip(p, 0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY)
    flow = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM).calc(grey(picture), grey(near + soft(spread(picture - near, free), 25)), None)
    good = free * (np.abs(flow).max(-1) < 9)
    flow = spread(soft(flow * good[..., None], 6) / np.maximum(soft(good, 6), 1e-3)[..., None], (soft(good, 6) > .3).astype(np.float32))
    return bend(plate, d + soft(flow, 4))


def carry(diff, top):
    """At most `top` of a colour difference, without changing its hue."""
    return diff * np.minimum(1, top / np.maximum(np.abs(diff).max(-1), 1e-3))[..., None]


def lift(picture, plate, masks, asks):
    """Takes the masked things off the picture. Returns the picture behind them and each thing's (alpha, colour)."""
    free = np.ones(picture.shape[:2], np.float32)
    for m, ask in zip(masks, asks): free[grow(m, ask.get('reach', 0) + 8) > 0] = 0
    plate = register(plate, picture, free)
    # What the plate painted lighter or darker than the picture, over broad areas.
    tone = soft(spread(carry(picture - plate, 150), free), 12)
    apart = np.abs(soft(picture - plate - tone, 1.2)).max(-1)
    fine = lambda p: p - soft(p, 9)
    drawn = np.abs(soft(fine(picture) - fine(plate), .9)).max(-1)
    wholes = []
    for m, ask in zip(masks, asks):
        if ask.get('reach'):    # what is too thin to be found: cords, steam, the lines of something turning
            extra = ((drawn > ask.get('over', 16)) & (apart > 14) & (grow(m, ask['reach']) > 0) & (within(ask, m.shape) > 0)).astype(np.uint8) * 255
            for other in masks:
                if other is not m: extra[grow(other, 3) > 0] = 0
            n, labels, stats, _ = cv2.connectedComponentsWithStats(extra, connectivity=8)
            keep = np.zeros(n, bool); keep[1:] = stats[1:, cv2.CC_STAT_AREA] >= ask.get('crumb', 60)
            m = np.maximum(m, keep[labels].astype(np.uint8) * 255)
        wholes.append(m)
    taken = np.maximum.reduce([grow(m, 7) for m in wholes])
    known = (taken == 0).astype(np.float32)
    # Shadow and lamplight run on under the thing: the difference at its rim is carried inwards.
    rim = soft(carry(picture - plate, 150) * known[..., None], 3) / np.maximum(soft(known, 3), 1e-3)[..., None]
    fill = plate + soft(spread(rim, known), 3)
    t = soft(taken.astype(np.float32) / 255, 1.2)[..., None]
    behind = np.clip(np.where(taken[..., None] > 0, fill * np.minimum(1, t * 1.6) + picture * (1 - np.minimum(1, t * 1.6)), picture), 0, 255)
    apart = soft(np.abs(picture - fill).max(-1), .7)
    things = []
    for m, ask in zip(wholes, asks):
        f = m.astype(np.float32) / 255
        a = np.maximum(step(.25, .75, soft(f, 1.1)), step(9, 26, apart) * step(0, .6, soft(grow(m, 3).astype(np.float32) / 255, 1)))
        if ask.get('gaps'):     # lattice, rungs, wires: what looks like the wall is the wall
            gap = (cv2.blur(apart, (5, 5)) < ask['gaps']).astype(np.uint8)
            gap = cv2.morphologyEx(gap, cv2.MORPH_OPEN, disc(2))
            a = a * (1 - soft(gap.astype(np.float32), 1))
        for other, o in zip(wholes, asks):    # where two of them meet, the one named first is in front
            if o is ask: break
            a = a * (1 - step(.3, .7, soft(other.astype(np.float32) / 255, 1)))
        a[a < .02] = 0
        colour = np.clip((picture - (1 - a[..., None]) * behind) / np.maximum(a, .12)[..., None], 0, 255)
        things.append((a, colour))
    return behind, things


def same_scale(d, to, free):
    """MoGe measures each picture on its own: brings one onto the other's scale by what both show."""
    f = (free > 0) & (d > 0) & (to > 0)
    x, y = d[f][::17], to[f][::17]
    keep = np.ones(len(x), bool)
    for _ in range(6):
        k = np.polyfit(x[keep], y[keep], 1)
        miss = np.abs(np.polyval(k, x) - y)
        keep = miss < max(1e-5, 2.5 * np.median(miss[keep]))
    return np.maximum(0, np.polyval(k, d)).astype(np.float32)


def sheet(parts, wide):
    """Puts every part on one sheet, the bare room on top, the rest on shelves under it."""
    y = parts[0]['pixels'].shape[0] + 8
    x = shelf = 0
    parts[0]['at'] = (0, 0)
    for p in sorted(parts[1:], key=lambda p: -p['pixels'].shape[0]):
        h, w = p['pixels'].shape[:2]
        if x + w > wide: x, y, shelf = 0, y + shelf + 8, 0
        p['at'] = (x, y); x += w + 8; shelf = max(shelf, h)
    high = y + shelf
    out = np.zeros((high, wide, 4), np.uint8)
    known = np.zeros((high, wide), np.float32)
    for p in parts:
        (x, y), (h, w) = p['at'], p['pixels'].shape[:2]
        out[y:y + h, x:x + w] = p['pixels']
        known[y:y + h, x:x + w] = 1
    rgb = spread(out[..., :3].astype(np.float32), known)      # no black between the parts for the codec to smear
    out[..., :3] = np.clip(rgb, 0, 255)
    return out


def make(room):
    plan, folder = json.load(open(os.path.join(HERE, 'relief', room + '.json'), encoding='utf8')), os.path.join(WORK, room)
    kept = lambda name: os.path.join(folder, name)
    os.makedirs(kept('parts'), exist_ok=True)
    first = cv2.imread(kept('0.png'))
    W = 2688 if first.shape[1] / first.shape[0] > 1.9 else 2048
    H = round(W * first.shape[0] / first.shape[1])
    load = lambda i: cv2.resize(cv2.imread(kept(f'{i}.png')), (W, H), interpolation=cv2.INTER_AREA).astype(np.float32)
    pictures, lifted, removed = [load(0)], [], [np.zeros((H, W), np.uint8)]
    steps, seen = plan['steps'], []
    for i, asks in enumerate(steps):
        masks = []
        for ask in asks:
            m = None
            for j, one in enumerate(ask['is']):
                got = mask_of(pictures[i], one, kept(f"parts/mask-{i}-{ask['name']}-{j}.png"))
                m = got if m is None else (np.where(got > 0, 0, m).astype(np.uint8) if one.get('not') else np.maximum(m, got))
            m = np.minimum(m, within(ask, m.shape))
            for other in masks: m[grow(other, 2) > 0] = 0      # what was named first keeps what they share
            if ask.get('solid'): m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, disc(ask['solid']))
            n, labels, stats, _ = cv2.connectedComponentsWithStats(m)
            m = np.where((stats[:, cv2.CC_STAT_AREA] > 90)[labels] & (labels > 0), 255, 0).astype(np.uint8)
            if not m.any(): print(f"  {room}: nothing found for {ask['name']}")
            masks.append(m)
        behind, things = lift(pictures[i], load(i + 1), masks, asks)
        lifted.append(things); pictures.append(behind)
        removed.append(np.maximum(removed[-1], np.maximum.reduce([(a > .01).astype(np.uint8) * 255 for a, _ in things])))
        cv2.imwrite(kept(f'parts/behind-{i + 1}.jpg'), behind)
        show = pictures[i] * .35
        for k, (a, _) in enumerate(things): show += a[..., None] * (pictures[i] * .5 + np.array([[255, 80, 80], [80, 255, 80], [80, 80, 255], [255, 255, 60], [255, 60, 255], [60, 255, 255], [255, 255, 255]][k % 7]) * .25)
        seen.append(cv2.resize(show, None, fx=.45, fy=.45, interpolation=cv2.INTER_AREA)); seen.append(cv2.resize(behind, None, fx=.45, fy=.45, interpolation=cv2.INTER_AREA))
    cv2.imwrite(kept('steps.jpg'), np.vstack([np.hstack(seen[i:i + 2]) for i in range(0, len(seen), 2)]), [cv2.IMWRITE_JPEG_QUALITY, 90])
    near = []
    for i, p in enumerate(pictures):
        file = kept(f'parts/near-{i}.npy')
        if '--geo' in FLAGS or '--sam' in FLAGS or not os.path.exists(file): np.save(file, eyes.near(p))
        near.append(np.load(file))
    gh, gw = near[0].shape
    small = lambda a: cv2.resize(a, (gw, gh), interpolation=cv2.INTER_AREA)
    for i in range(1, len(near)): near[i] = same_scale(near[i], near[0], small(255 - grow(removed[i], 6)) > 250)

    bare = near[-1]
    wall = plan.get('wall', [5, 20, 95, 50]); x0, y0, x1, y1 = box(wall, gw, gh); far = float(np.median(bare[y0:y1, x0:x1]))
    front = float(np.median(bare[-6:, gw // 6:-gw // 6])) if 'front' not in plan else None
    if front is None: a, b, i = plan['front']; front = float(near[i][round(b * gh / 100), round(a * gw / 100)])
    def z_of(d):
        z = np.minimum(plan.get('gain', 1) * (d - far) / (front - far), 1.3)
        return np.where(z < 0, z * plan.get('beyond', .3), z).astype(np.float32)

    wide = W > 2100
    scale = (2000 if wide else 1400) / W
    size = (round(W * scale), round(H * scale))
    parts = []
    ground = soft(z_of(bare), 5)
    if 'floor' in plan:     # an upright wall and a level floor: straight lines stay straight
        rows = (np.arange(gh) + .5) / gh * 100
        ground = np.repeat(np.clip((rows - plan['floor']) / (100 - plan['floor']), 0, None)[:, None], gw, 1).astype(np.float32) * float(np.median(ground[-4:]))
    ground = sunk(ground, plan.get('deep', []))      # an open lift: what is inside lies behind the wall
    base = pictures[-1]
    alpha = np.ones((H, W), np.float32)
    for hole in plan.get('holes', []):      # a window: what is outside lies behind the wall
        m = None
        for j, one in enumerate(hole['is']):
            got = mask_of(base, one, kept(f"parts/hole-{hole['name']}-{j}.png"))
            m = got if m is None else (np.where(got > 0, 0, m).astype(np.uint8) if one.get('not') else np.maximum(m, got))
        m = shrink(m, 1)
        inner = shrink(m, 3).astype(np.float32) / 255
        r = 60
        mirrored = base.copy()
        ys, xs = np.where(inner > 0)
        n, labels = cv2.connectedComponents((inner > 0).astype(np.uint8))
        out, a, gap = np.zeros_like(base), np.zeros((H, W), np.float32), np.full((H, W), np.inf, np.float32)
        for c in range(1, n):
            ys, xs = np.where(labels == c)
            if len(ys) < 900: continue
            a0, a1, b0, b1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            patch, k = base[b0:b1, a0:a1], (labels[b0:b1, a0:a1] == c).astype(np.float32)
            patch = spread(patch, k)
            pad = [min(r, b0), min(r, H - b1), min(r, a0), min(r, W - a1)]
            big = cv2.copyMakeBorder(patch, *pad, cv2.BORDER_REFLECT_101)
            reg = np.s_[b0 - pad[0]:b1 + pad[1], a0 - pad[2]:a1 + pad[3]]
            off = cv2.distanceTransform((labels[reg] != c).astype(np.uint8), cv2.DIST_L2, 5)
            new = off < gap[reg]        # between two panes the nearer one goes on
            out[reg] = np.where(new[..., None], big, out[reg]); gap[reg] = np.minimum(gap[reg], off); a[reg] = 1
            # its own panes keep their own pixels
        out = np.where(inner[..., None] > 0, base, out)
        alpha = np.minimum(alpha, 1 - soft(m.astype(np.float32) / 255, .8))
        parts.append({'name': hole['name'], 'a': a, 'colour': out, 'z': np.full((gh, gw), hole['z'], np.float32), 'hop': 0})
    parts.append({'name': 'room', 'a': alpha, 'colour': base, 'z': ground, 'hop': 0, 'whole': True})
    for i in range(len(steps) - 1, -1, -1):
        for (a, colour), ask in reversed(list(zip(lifted[i], steps[i]))):
            groups = [a]
            if ask.get('each'):     # many of one kind, every one at its own place in the air
                n, labels, stats, _ = cv2.connectedComponentsWithStats((a > .02).astype(np.uint8))
                groups = [a * (labels == c) for c in range(1, n) if stats[c, cv2.CC_STAT_AREA] > 150]
            for g, one in enumerate(groups):
                inside = shrink((small(one) > .9).astype(np.uint8) * 255, ask.get('core', 2))
                if inside.sum() < 255 * 12: inside = (small(one) > .5).astype(np.uint8) * 255
                if not inside.any(): continue
                z = z_of(near[i])
                k = inside > 0
                mid = float(np.median(z[k]))
                lo, hi = np.percentile(z[k], [2, 98]); z = np.clip(z, lo, hi)
                z = soft(spread(z, k.astype(np.float32)), ask.get('smooth', 3))
                stiff = np.full((gh, gw), mid, np.float32)
                if ask.get('fit'):      # a tilted sheet; without it a thing stands upright
                    yy, xx = np.nonzero(k); A = np.stack([np.ones_like(xx), xx / gw, yy / gh], -1).astype(np.float32)
                    c = np.linalg.lstsq(A, z[k], rcond=None)[0]
                    yy, xx = np.mgrid[0:gh, 0:gw]; stiff = (c[0] + c[1] * xx / gw + c[2] * yy / gh).astype(np.float32)
                detail = (z - stiff) * ask.get('round', 1)      # round 0: stiff as a board
                z = mid + (stiff - mid) * ask.get('tilt', 1) + detail
                z = z + ask.get('nearer', 0)
                if ask.get('each') and ask.get('scatter'): z = z + ask['scatter'] * (((g * 7 + 3) % 11) / 10 - .5)
                if 'z' in ask: z = z - mid + ask['z']
                if 'ramp' in ask:       # a long thing that comes towards us from one end to the other
                    (ax, ay, za), (bx, by, zb) = ask['ramp']; yy, xx = np.mgrid[0:gh, 0:gw]
                    dx, dy = (bx - ax) * gw / 100, (by - ay) * gh / 100
                    z = za + (zb - za) * np.clip(((xx - ax * gw / 100) * dx + (yy - ay * gh / 100) * dy) / (dx * dx + dy * dy), 0, 1).astype(np.float32) + detail
                z = sunk(z.astype(np.float32), ask.get('deep', []))
                parts.append({'name': ask['name'], 'a': one, 'colour': colour, 'z': z, 'hop': ask.get('hop', 1)})

    # Things cut by the frame go on a little outside it, mirrored, so nothing ends in the air.
    P = 120
    for p in parts:
        if p.get('whole'):
            rgb = cv2.resize(p['colour'], size, interpolation=cv2.INTER_AREA); al = cv2.resize(p['a'], size, interpolation=cv2.INTER_AREA)
            p['rest'] = (0, 0, 1, 1)
        else:
            a = p['a'].astype(np.float32)
            touch = [a[:3].max() > .5, a[-3:].max() > .5, a[:, :3].max() > .5, a[:, -3:].max() > .5]
            pad = [P if t else 0 for t in touch]
            a = cv2.copyMakeBorder(a, *pad, cv2.BORDER_REFLECT_101); rgb = cv2.copyMakeBorder(p['colour'], *pad, cv2.BORDER_REFLECT_101)
            ys, xs = np.where(a > .02)
            u = 1 / scale; m = round(5 * u)
            snap = lambda lo, hi, top: (max(0, lo - m), min(top, hi + m))
            x0, x1 = snap(xs.min(), xs.max() + 1, a.shape[1]); y0, y1 = snap(ys.min(), ys.max() + 1, a.shape[0])
            a, rgb = a[y0:y1, x0:x1], rgb[y0:y1, x0:x1]
            rgb = spread(rgb, (a > .5).astype(np.float32)) * (a[..., None] <= .3) + rgb * (a[..., None] > .3)
            s = (max(2, round((x1 - x0) * scale)), max(2, round((y1 - y0) * scale)))
            rgb, al = cv2.resize(rgb.astype(np.float32), s, interpolation=cv2.INTER_AREA), cv2.resize(a, s, interpolation=cv2.INTER_AREA)
            p['rest'] = ((x0 - pad[2]) / W, (y0 - pad[0]) / H, (x1 - pad[2]) / W, (y1 - pad[0]) / H)
        p['pixels'] = np.dstack([np.clip(rgb, 0, 255), np.clip(al * 255, 0, 255)]).round().astype(np.uint8)
    parts.sort(key=lambda p: not p.get('whole'))   # the sheet starts with the bare room; the drawing order is in the list
    atlas = sheet(parts, size[0])
    order = sorted(parts, key=lambda p: 0 if p['name'] in [h['name'] for h in plan.get('holes', [])] else 1 if p.get('whole') else 2)
    high, broad = atlas.shape[:2]
    listing = []
    for p in order:
        x0, y0, x1, y1 = p['rest']; cell = 28 / W if not p.get('whole') else 32 / W
        nx, ny = max(2, min(96, round((x1 - x0) / cell) + 1)), max(2, min(64, round((y1 - y0) / (cell * W / H)) + 1))
        gx, gy = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny))
        z = cv2.remap(p['z'].astype(np.float32), (gx * gw - .5).astype(np.float32), (gy * gh - .5).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        z = gentle(z, x0, y0, x1, y1)
        lo, hi = float(z.min()), float(z.max())
        q = np.zeros(z.shape, np.uint8) if hi - lo < 1e-4 else np.round((z - lo) / (hi - lo) * 255).astype(np.uint8)
        (ax, ay), (ph, pw) = p['at'], p['pixels'].shape[:2]
        r = lambda v: round(v, 5)
        listing.append({'name': p['name'], 'rest': [r(v) for v in p['rest']], 'at': [r(ax / broad), r(ay / high), r((ax + pw) / broad), r((ay + ph) / high)],
                        'n': [nx, ny], 'z': [r(lo), r(hi)], 'near': base64.b64encode(q.tobytes()).decode(), **({'hop': 1} if p['hop'] else {})})
        p['grid'] = z
    cv2.imwrite(kept(f'{room}.png'), atlas)
    json.dump({'ratio': round(W / H, 4), 'pivot': plan.get('pivot', 0), 'parts': listing}, open(kept(f'{room}.json'), 'w'), separators=(',', ':'))
    look(room, order, plan, pictures[0], size)
    print(f"{room}: {len(parts)} parts, sheet {broad}x{high}", ' '.join(f"{p['name']} {p['z'].min():.2f}..{p['z'].max():.2f}" if p.get('whole') else f"{p['name']} {float(np.median(p['grid'])):.2f}" for p in order)[:900], flush=True)


def look(room, order, plan, flat, size, lean=(.036, .05)):
    """The room at rest against the painting, and leant to each side, the way the page draws it."""
    w, h = size
    def draw(lx, ly):
        out = np.zeros((h, w, 3), np.float32)
        gy, gx = np.mgrid[0:h, 0:w].astype(np.float32); u, v = (gx + .5) / w, (gy + .5) / h
        for p in order:
            x0, y0, x1, y1 = p['rest']; z = p['grid']; ny, nx = z.shape; ph, pw = p['pixels'].shape[:2]
            s, t = u.copy(), v.copy()
            for _ in range(8):
                zz = cv2.remap(z, ((s - x0) / (x1 - x0) * (nx - 1)).astype(np.float32), ((t - y0) / (y1 - y0) * (ny - 1)).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) - plan.get('pivot', 0)
                s, t = u + lx * zz, v + ly * zz
            border = cv2.BORDER_REFLECT_101 if p.get('whole') else cv2.BORDER_CONSTANT
            got = cv2.remap(p['pixels'].astype(np.float32), ((s - x0) / (x1 - x0) * pw - .5).astype(np.float32), ((t - y0) / (y1 - y0) * ph - .5).astype(np.float32), cv2.INTER_LINEAR, borderMode=border)
            a = got[..., 3:] / 255
            out = out * (1 - a) + got[..., :3] * a
        return out
    X, Y = lean
    rest = draw(0, 0)
    off = np.abs(rest - cv2.resize(flat, (w, h), interpolation=cv2.INTER_AREA)).max(-1)
    shots = [draw(X, 0), draw(-X, 0), draw(X * .7, Y * 1.2), draw(-X * .7, -Y * 1.2)]
    for i, s in enumerate(shots): cv2.imwrite(os.path.join(WORK, room, f'lean-{i}.png'), s)
    cv2.imwrite(os.path.join(WORK, room, 'look.jpg'), np.vstack(shots[:2]), [cv2.IMWRITE_JPEG_QUALITY, 92])
    cv2.imwrite(os.path.join(WORK, room, 'off.png'), np.clip(off * 6, 0, 255))
    print(f'  {room} at rest: {off.mean():.2f} from the painting, {100 * (off > 24).mean():.2f}% over 24', flush=True)


for name in ROOMS:
    try: make(name)
    except Exception as e:
        import traceback; traceback.print_exc(); print(f'{name}: {e}')
