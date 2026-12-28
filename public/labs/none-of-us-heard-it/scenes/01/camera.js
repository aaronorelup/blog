// Where we look from. A shot is a rectangle of the wall (middle x, y, width, height), a slant (ex, ey) and a slow drift; between two shots the camera flies.
import { CW, ANCH } from './house.js';
const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; }, mix = (a, b, x) => a + (b - a) * x, X = (c) => (c + .5 - 19.5) * CW, Y = (r) => ANCH - r - .5;
const HX = X(10), HY = Y(11), KEYS = ['x', 'y', 'w', 'h', 'ex', 'ey', 'roll'];
export const SKY = { x: 0, y: 9.9, w: 45, h: 19.4, ex: 0, ey: 0, sky: 1 };      // over the roof
export function cameras(N, W, size) {
  const T = (b, q = 1) => N.bars[b] + (q - 1) * (N.bars[b + 1] - N.bars[b]) / 4, shots = [];
  const shot = (t, d, s) => shots.push({ t, d, x: 0, y: 0, w: 46, h: 26, ex: 0, ey: 0, roll: 0, dx: 0, dy: 0, dw: 0, dex: 0, ...s });
  const WIDE = { w: 45, h: 26 }, WORD = { w: 42, h: 18.5 }, near = (c, r, m = {}) => ({ x: X(c), y: Y(r), w: 5.0 * CW, h: 3.05, keys: [c, r], ...m });
  shot(-1, 0, { ...WIDE, ex: .10, dex: -.02 }); shot(T(3), 5, { ...WORD, ex: -.12, dex: .012 }); shot(T(7), .5, near(28, 3, { dex: .06, ex: -.15 }));
  shot(T(9) - .12, .35, { ...WIDE, ey: -.10, ex: .12, dex: -.03 }); shot(T(11), 2.5, { ...WORD, ex: -.2, dex: .02 }); shot(T(13), .4, near(6, 3, { ex: .15, dex: -.06 })); shot(T(14), .35, near(31, 14, { ex: -.15, dex: .06 })); shot(T(15), .4, { ...WORD, ex: .22, dex: -.03 });
  shot(T(17), .5, { ...WIDE, x: -1, ex: -.10, ey: -.14, dex: .02 }); shot(T(21), .3, near(24, 17, { ex: .1, dy: 3.2, ey: -.25 })); shot(T(24, 3), .15, { ...WORD, h: 22 });
  shot(T(25), .3, { ...WORD, ex: .15, dex: -.03 }); shot(T(27), .4, { ...WIDE, ex: -.12, dex: .03 }); shot(T(29), .35, near(33, 2, { ex: .2, dex: -.06 })); shot(T(30), .35, near(4, 16, { ex: -.2, dex: .06 })); shot(T(31), .4, { ...WIDE, ex: .15, dex: -.04 });
  shot(T(33), 1.4, { x: X(14), y: Y(17), w: 13, h: 6.8, dx: 1.0, ex: .3, keys: [14, 17] }); shot(T(34) - .3, 1.3, { ...WIDE, ex: .22, dex: -.05 }); shot(T(37), 1.2, { x: X(26), y: Y(3), w: 13, h: 6.8, dx: -1.0, ex: -.3, keys: [26, 3] }); shot(T(38) - .3, 1.2, { ...WORD, ex: -.22, dex: .05 });
  shot(T(41), .5, { ...WIDE, x: -1, ex: .12, ey: -.16, dex: -.02 }); shot(T(45), .3, near(28, 18, { ey: -.3, dy: 4.2, ex: -.1 })); shot(T(47), .35, { ...WORD, ex: -.25, dex: .05 }); shot(T(49), .35, near(5, 15, { ey: .25, dy: 3.4 })); shot(T(50, 4.9), .3, { ...WORD, dw: -.8 });
  shot(T(52, 2), .5, { x: HX, y: HY, w: 1.5 * CW, h: 1.5, home: 1, ex: -.12, dex: .05 }); shot(T(54, 2), .85, { ...WORD, h: 17 });
  shot(T(56, 3.4), .12, { ...WIDE, ex: .06 }); shot(T(57, 2) - .02, .06, { ...WORD, ex: -.32, ey: -.12, dex: .08 }); shot(T(57, 3.4), .10, { ...WIDE, ex: .26, ey: -.18 }); shot(T(58, 2) - .02, .06, { ...WORD, ex: .30, dex: -.05 }); shot(T(60, 2.4), .2, { ...WIDE, ex: -.34, ey: -.2, dex: .05 }); shot(T(60, 3.8), .12, { ...WORD, ex: 0 });
  shot(T(61, 2) - .02, .06, { ...WIDE, ex: .38, ey: -.24, dex: -.07 }); shot(T(63, 2) - .02, .06, { ...WORD, ex: -.36, dex: .08 }); shot(T(64, 3.8), .12, { ...WORD, ex: 0, dw: -2.5 });
  shot(T(65), .25, { ...WIDE, ex: -.50, ey: -.2, dex: .20 }); shot(T(67), .25, near(32, 7, { ex: .15, dex: -.1 })); shot(T(68), .25, { ...WIDE, ex: .48, ey: -.2, dex: -.14 }); shot(T(71), .3, { ...WORD, ex: 0, dw: -.5 });
  shot(T(73), .25, { ...WORD, ex: .16, dex: -.05 }); shot(T(77), .7, { ...WORD, ex: -.44, ey: -.26, dex: .10 });
  shot(T(80, 3.5), 1.2, { ...SKY, dw: -.2 });
  shot(T(84, 3.6), .7, { ...WORD, ex: .42, ey: -.16, dex: -.13 }); shot(T(87), .3, near(30, 3, { ex: -.15, dex: .08 })); shot(T(88), .3, near(4, 14, { ex: .15, dex: -.08 })); shot(T(89), .3, { ...WORD, ex: -.45, ey: -.2, dex: .16 }); shot(T(91), .3, near(25, 18, { ey: -.25, dy: 1.333 }));
  shot(T(92, 4.5), .3, { ...WIDE, x: -1, ey: -.14 }); shot(T(94), .3, { ...WIDE, x: -1, ex: .2, ey: -.1, dex: -.05 }); shot(T(97), .25, { ...WORD, ex: -.38, ey: -.14, dex: .12 }); shot(T(99), .3, { ...WORD, ex: .12, w: 41, h: 17, dw: -.6 });
  shot(T(100, 2), 1.8, { ...WIDE, ey: -.06 }); shot(T(102, 3), 2.1, { ...WORD, w: 43.5, ex: 0, dw: -.25 }); shot(T(104, 4), 2.7, { x: HX, y: HY, w: 1.55 * CW, h: 1.5, home: 1, dw: -.07 });
  const pose = (s, t, o) => { const a = Math.max(0, t - s.t); o.x = s.x + s.dx * a; o.y = s.y + s.dy * a; o.w = s.w + s.dw * a; o.h = s.h * (s.w + s.dw * a) / s.w; o.ex = s.ex + s.dex * a; o.ey = s.ey; o.roll = s.roll; return o; }, p0 = {}, p1 = {};
  // a close-up is a keyboard: five windows by three, the low notes in blue
  const BELL = [[0, 1], [1, -1], [-1, 0], [0, -1], [1, 1], [-2, 1], [2, 0]], BASS = [[-1, 1], [2, -1], [-2, -1], [2, 1], [1, 0], [-1, -1], [-2, 0], [0, 0]];
  const bells = [...new Set(N.parts.bell.map((n) => n[2]))].sort((a, b) => a - b), basses = [...new Set(N.parts.sub.map((n) => n[2]))].sort((a, b) => a - b), by = (part, list, k) => N.parts[part].filter((n) => list.indexOf(n[2]) % 8 === k), lists = { bell: BELL.map((_, k) => N.parts.bell.concat(N.parts.bell_cruise).filter((n) => bells.indexOf(n[2]) === k || bells.indexOf(n[2] + 12) === k).sort((a, b) => a[0] - b[0])), sub: BASS.map((_, k) => by('sub', basses, k)) };
  // from one rectangle to another: the size grows by the same factor every moment, and the middle moves with the size, so that nothing slides out of the picture
  const fly = (a, b, e, o) => { const w = Math.exp(mix(Math.log(a.w), Math.log(b.w), e)), h = Math.exp(mix(Math.log(a.h), Math.log(b.h), e)), far = Math.abs(Math.log(b.w / a.w)) > .25, g = far ? (w - a.w) / (b.w - a.w) : e, x = mix(a.x, b.x, g), y = mix(a.y, b.y, g); for (const k of ['ex', 'ey', 'roll']) o[k] = mix(a[k], b[k], e); o.x = x; o.y = y; o.w = w; o.h = h; };
  const find = (L, t) => { let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; L[m][0] <= t ? a = m + 1 : b = m; } return L[a - 1]; };
  const BOARD = Array(15).fill(null); for (const [L, n, blue] of [[BASS, 'sub', true], [BELL, 'bell', false]]) L.forEach(([x, y], k) => { BOARD[(x + 5) % 5 + 5 * ((y + 3) % 3)] = { blue, list: lists[n][k], hit: 0 }; });
  const cam = (t, f, o) => {
    let i = 0; while (i < shots.length - 1 && shots[i + 1].t <= t) i++; const s = shots[i], q = shots[i - 1]; pose(s, t, p1); o.keys = null;
    if (q && t < s.t + s.d) { pose(q, t, p0); const e = ease((t - s.t) / s.d); fly(p0, p1, e, p1); o.keys = (e < .5 ? q : s).keys; } else o.keys = s.keys;
    for (const k of KEYS) o[k] = p1[k];
    if (f.enter < 1) {                                                         // out of her television, out of her window, until the whole house is seen
      const sf = f.safe, u = Math.max(size.w / .365, size.h / .56), all = { x: 0, y: 0, w: 45, h: 26, ex: .10 - .2 * f.enter, ey: 0, roll: 0 }, z = { x: HX - .213 + (sf.x + sf.w / 2 - size.w / 2) / u, y: HY + .01 - (sf.y + sf.h / 2 - size.h / 2) / u, w: sf.w / u, h: sf.h / u, ex: 0, ey: 0, roll: 0 };      // it begins inside the left pane of her window
      fly(all, o, ease((f.enter - .46) / .14), all); fly(z, all, ease((f.enter - .05) / .33), o); if (f.enter < .55) o.keys = null;
    }
    if (f.exit > 0) {                                                          // the next song is coming: to her window, wherever the music stands
      const a = f.safe.w / f.safe.h, w = Math.min(1.5 * a, 1.42 * CW) * (1.06 - .12 * f.exit); if (f.exit > .10) o.keys = null; fly(o, { x: HX, y: HY, w, h: Math.max(w / a, a < 1 ? 0 : 1.4 * (1.06 - .12 * f.exit)), ex: 0, ey: 0, roll: 0 }, ease((f.exit - .03) / .22), o);
    }
    if (o.keys) { const [c0, r0] = o.keys, dr = Math.round((s.dy ?? 0) * Math.max(0, t - s.t)); for (const k of BOARD) if (k) { const n = find(k.list, t); k.hit = n ? n[3] * Math.min(1.1, (t < n[0] + n[1] ? .75 : .75 * Math.exp(-(t - n[0] - n[1]) / .25)) + .45 * Math.exp(-(t - n[0]) / .1)) : 0; } o.kx = 50 - c0; o.ky = 120 - r0 + dr; }
    return o;
  };
  cam.board = BOARD;
  cam.tv = (enter, eye, sf, size) => {                                         // the last picture first fills the window, then it is a television in her room
    const h = 2 * eye.position.z * Math.tan(16 * Math.PI / 180), w = h * size.w / size.h, cx = eye.position.x + (size.w / 2 - sf.x - sf.w / 2) / size.w * w, cy = eye.position.y - (size.h / 2 - sf.y - sf.h / 2) / size.h * h, pw = .75 * CW, ph = .65, fx = X(10), fy = Y(11) + .5 - .49;
    const full = { x: (cx - fx) / pw + .5, y: (fy - cy) / ph + .5, w: w / pw, h: h / ph }, e = ease((enter - .04) / .16), a = size.w / size.h, th = Math.min(.46, .60 / a * pw / ph), end = { x: .56, y: .50, w: th * a * ph / pw, h: th }; const o = {}; for (const k of 'xywh') o[k] = mix(full[k], end[k], e); return o;
  };
  return cam;
}
