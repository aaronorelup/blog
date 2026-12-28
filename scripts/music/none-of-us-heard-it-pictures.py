# Makes every picture of None of Us Heard It that isn't a scene, out of the scenes' own stills: the cover, the share
# picture, the icon and the room on the music page, a wall with all 34 pictures on it.
#
#   python scripts/music/none-of-us-heard-it-pictures.py <folder with NN/media/still.webp> <work dir>
#   npm run music:press -- --room gallery <work dir>/gallery-whole.png --parts <work dir>
#
# A scene that has no still yet gets a plain card with its title. The room comes with its parts, as relief.py would cut
# them (docs/MUSIC.md): nothing has to be found in the picture, because every frame was put there.
import base64
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
PAGE = os.path.join(ROOT, 'public/labs/none-of-us-heard-it')
STILLS, WORK = sys.argv[1], sys.argv[2]
text = open(os.path.join(PAGE, 'set.js'), encoding='utf8').read()
SONGS = json.loads(text[text.index('export default') + 14:].strip().rstrip(';'))['songs']
missing = []


def still(song, k):
    file = os.path.join(STILLS, song['nn'], 'media/still.webp')
    if os.path.exists(file): return Image.open(file).convert('RGB')
    missing.append(song['nn'])
    im = Image.new('HSV', (1600, 900), (k * 97 % 256, 120, 70 + k * 53 % 110)).convert('RGB')
    font = ImageFont.truetype('arial.ttf' if os.name == 'nt' else 'DejaVuSans.ttf', 110)
    ImageDraw.Draw(im).multiline_text((800, 450), song['title'].replace(' (', '\n('), fill='#ffffff', font=font, anchor='mm', align='center')
    return im


def fit(im, w, h):
    """The middle of a picture, in this size."""
    k = max(w / im.width, h / im.height)
    im = im.resize((max(w, round(im.width * k)), max(h, round(im.height * k))), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


def rows(size, counts):
    """All pictures edge to edge, in the order of the set."""
    out, k, (w, h) = Image.new('RGB', size), 0, size
    for r, n in enumerate(counts):
        y0, y1 = round(r * h / len(counts)), round((r + 1) * h / len(counts))
        for c in range(n):
            x0, x1 = round(c * w / n), round((c + 1) * w / n)
            out.paste(fit(PICTURES[k], x1 - x0, y1 - y0), (x0, y0)); k += 1
    assert k == len(PICTURES)
    return out


def icon():
    """Too small for 34: the four whose colours lie furthest apart."""
    small = [np.asarray(fit(p, 64, 64), np.float32) for p in PICTURES]
    colour = np.array([np.median(s.reshape(-1, 3), 0) for s in small])
    apart = np.linalg.norm(colour[:, None] - colour[None], axis=-1)
    four = list(np.unravel_index(apart.argmax(), apart.shape))
    while len(four) < 4: four.append(int(apart[:, four].min(1).argmax()))
    out = Image.new('RGB', (96, 96))
    for i, k in enumerate(sorted(four)): out.paste(fit(PICTURES[k], 48, 48), (i % 2 * 48, i // 2 * 48))
    return out


# ---- the room ----
W, H, SHEET = 2800, 1200, 2000
FLOOR = 1062                                                      # where the wall ends
LEFT, TOP, UNIT, GAP = 1092, 74, (199, 112), 26                   # the wall is divided 8 by 8; a large picture takes four places
LARGE = [(3, 0), (6, 0), (0, 1), (4, 2), (2, 3), (6, 3), (0, 4), (4, 5), (1, 6), (6, 6)]
WARM = np.array([1, .83, .6])                                          # the colour of the light


def blur(a, r):
    return np.asarray(Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255


def grain(seed, *scales):
    """Paper: soft spots of several sizes, about 0, about 1 strong."""
    rng, out = np.random.default_rng(seed), np.zeros((H, W), np.float32)
    for (w, h), much in scales:
        n = rng.normal(size=(H // h + 2, W // w + 2)).astype(np.float32)
        out += much * np.asarray(Image.fromarray(n).resize((W, H), Image.BICUBIC))
    return out


def places():
    """Where each song hangs: the ten the set plays longest are large, and both sizes keep the order of the set."""
    taken = {(x + i, y + j) for x, y in LARGE for i in (0, 1) for j in (0, 1)}
    small = [(x, y) for y in range(8) for x in range(8) if (x, y) not in taken]
    long = sorted(sorted(range(len(SONGS)), key=lambda k: SONGS[k]['at'] - SONGS[k]['end'])[:len(LARGE)])
    out = {}
    for k in range(len(SONGS)):
        n = 2 if k in long else 1
        x, y = (LARGE[long.index(k)] if n == 2 else small.pop(0))
        out[k] = (LEFT + x * UNIT[0], TOP + y * UNIT[1], n * UNIT[0] - GAP, n * UNIT[1] - GAP, n)
    return out


def bare():
    """The empty room: a wall, a skirting board and a wooden floor, lit from above where the pictures hang."""
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    light = np.exp(-((x - 1880) / 980) ** 2 - ((y - 380) / 760) ** 2)
    paper = 1 + .05 * grain(1, ((90, 60), .6), ((26, 18), .5), ((5, 5), .55), ((2, 2), .5))
    wall = np.array([52, 40, 58], np.float32) * (.72 + .1 * light[..., None]) + 62 * light[..., None] * WARM
    room = wall * paper[..., None]
    # The boards run towards us, to a point behind the wall.
    ahead = np.maximum(y - 560, 1) / (H - 560)
    across = (x - 1500) / ahead / 150
    board = np.floor(across)
    tone = .84 + .3 * ((np.sin(board * 127.1) * 43758.5) % 1)
    seam = np.clip(np.minimum(across - board, 1 - across + board) * 150 * ahead / 2.2, 0, 1)
    wood = np.array([74, 45, 32], np.float32) * tone[..., None] * (1 + .10 * grain(2, ((140, 3), .9), ((40, 2), .6)))[..., None]
    fall = np.exp(-((x - 1880) / 900) ** 2) * np.exp(-(y - FLOOR) / 160)
    wood = (wood * (.5 + .62 * fall[..., None]) + 46 * fall[..., None] * WARM) * (.45 + .55 * seam[..., None])
    room = np.where((y >= FLOOR)[..., None], wood, room)
    for y0, y1, k in ((FLOOR - 30, FLOOR - 27, 1.5), (FLOOR - 27, FLOOR - 4, 1.12), (FLOOR - 4, FLOOR + 5, .4), (0, 11, 1.7), (11, 15, .5)): room[y0:y1] *= k
    return np.clip(room, 0, 255)


def framed(k, w, h):
    """A picture in its frame, with the light from above on it."""
    edge = 9
    out = Image.new('RGB', (w, h), '#1d1416'); d = ImageDraw.Draw(out)
    d.rectangle((2, 2, w - 3, h - 3), fill='#d9c39b'); d.line((2, 2, w - 3, 2), fill='#fbeac6', width=2); d.line((2, h - 3, w - 3, h - 3), fill='#8f7650', width=2)
    d.rectangle((edge - 2, edge - 2, w - edge + 1, h - edge + 1), fill='#2a1c17')
    pic = np.asarray(fit(PICTURES[k], w - 2 * edge, h - 2 * edge), np.float32)
    down = np.linspace(1.04, .93, pic.shape[0])[:, None, None]
    lip = 1 - .45 * np.exp(-np.arange(pic.shape[0]) / 3.5)[:, None, None]     # the frame's shadow on it
    out.paste(Image.fromarray(np.clip(pic * down * lip, 0, 255).astype(np.uint8)), (edge, edge))
    return out


def room():
    wall, hung = bare(), places()
    near, wide = np.zeros((H, W), np.float32), np.zeros((H, W), np.float32)
    for x, y, w, h, n in hung.values():
        near[y + 4:y + h + 7, x + 1:x + w - 1] = 1
        wide[y + 14:y + h + 12 + 7 * n, x - 2:x + w + 2] = 1
    wall *= (1 - .5 * blur(near, 4))[..., None] * (1 - .5 * blur(wide, 13))[..., None]
    empty = Image.fromarray(np.clip(wall, 0, 255).astype(np.uint8))
    whole, parts = empty.copy(), []
    for k, (x, y, w, h, n) in hung.items():
        card = framed(k, w, h); whole.paste(card, (x, y))
        parts.append({'name': 'picture ' + SONGS[k]['nn'], 'card': card, 'rest': (x, y, x + w, y + h), 'z': (.17 if n == 2 else .1) + .012 * (k * 5 % 4)})
    # The floor shines a little: what hangs above it, upside down and soft.
    y0, high = FLOOR + 5, H - FLOOR - 5
    shine = whole.crop((0, FLOOR - 560, W, FLOOR - 30)).transpose(Image.FLIP_TOP_BOTTOM).resize((W, high)).filter(ImageFilter.GaussianBlur(16))
    fade = np.linspace(.2, .03, high)[:, None, None]
    for im in (whole, empty):
        a = np.asarray(im, np.float32).copy(); a[y0:] += np.asarray(shine, np.float32) * fade
        im.paste(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)))
    whole.save(os.path.join(WORK, 'gallery-whole.png'))

    s, m = SHEET / W, 4                                           # the sheet of parts: the empty room, and the pictures under it
    base = empty.resize((SHEET, round(H * s)), Image.LANCZOS)
    x, y, shelf, cells = 0, base.height + 8, 0, []
    for p in sorted(parts, key=lambda p: -p['card'].height):
        w, h = round(p['card'].width * s), round(p['card'].height * s)
        if x + w + 2 * m > SHEET: x, y, shelf = 0, y + shelf, 0
        cells.append((p, x, y, w, h)); x += w + 2 * m; shelf = max(shelf, h + 2 * m)
    high = y + shelf
    colour, alpha = Image.new('RGB', (SHEET, high), '#1d1416'), Image.new('L', (SHEET, high), 0)
    colour.paste(base, (0, 0)); alpha.paste(255, (0, 0, SHEET, base.height + 4))
    r = lambda v: [round(float(a), 5) for a in v]
    steps = np.clip((np.linspace(0, 1, 37) * H - FLOOR) / (H - FLOOR), 0, None) * .95
    grid = np.repeat(np.round(steps / .95 * 255).astype(np.uint8)[:, None], 85, 1)
    listing = {'room': {'name': 'room', 'rest': [0, 0, 1, 1], 'at': r((0, 0, 1, base.height / high)), 'n': [85, 37], 'z': [0, .95], 'near': base64.b64encode(grid.tobytes()).decode()}}
    for p, x, y, w, h in cells:
        colour.paste(p['card'].resize((w, h), Image.LANCZOS), (x + m, y + m)); alpha.paste(255, (x + m, y + m, x + m + w, y + m + h))
        x0, y0, x1, y1 = p['rest']; u, v = m * (x1 - x0) / w, m * (y1 - y0) / h
        listing[p['name']] = {'name': p['name'], 'rest': r(((x0 - u) / W, (y0 - v) / H, (x1 + u) / W, (y1 + v) / H)), 'at': r((x / SHEET, y / high, (x + w + 2 * m) / SHEET, (y + h + 2 * m) / high)),
                              'n': [3, 3], 'z': [p['z'], p['z']], 'near': base64.b64encode(bytes(9)).decode(), 'hop': 1}
    colour.putalpha(alpha); colour.save(os.path.join(WORK, 'gallery.png'))
    json.dump({'ratio': round(W / H, 4), 'pivot': 0, 'parts': [listing['room'], *(listing[p['name']] for p in parts)]}, open(os.path.join(WORK, 'gallery.json'), 'w'), separators=(',', ':'))


os.makedirs(WORK, exist_ok=True)
PICTURES = [still(s, k) for k, s in enumerate(SONGS)]
rows((1200, 1200), [4, 4, 4, 5, 5, 4, 4, 4]).save(os.path.join(PAGE, 'cover.webp'), quality=82, method=6)
rows((1200, 630), [7, 7, 6, 7, 7]).save(os.path.join(PAGE, 'share.jpg'), quality=84, optimize=True)
icon().save(os.path.join(PAGE, 'icon.webp'), quality=88, method=6)
room()
print(f'cover, share picture, icon and room: {len(PICTURES) - len(missing)} stills' + (f", a plain card for {' '.join(missing)}" if missing else ''))
