// The photographer's hand: letters as strokes, scratched into the plate one after the other. No font file.
// Every letter: strokes of points on a grid (small letters 0..1 high, tall ones to 1.9, tails to -.8), and how wide it is.
const G = {
  a: [.92, [.72, .84, .46, 1, .14, .78, .08, .34, .3, .03, .56, .16, .74, .55], [.76, 1, .74, .3, .9, .02]],
  c: [.78, [.7, .82, .44, 1, .12, .74, .1, .3, .36, .02, .72, .2]],
  d: [.94, [.7, .84, .44, 1, .12, .76, .08, .32, .32, .02, .58, .18, .74, .5], [.8, 1.9, .77, .9, .76, .3, .9, .02]],
  e: [.8, [.1, .5, .4, .56, .68, .74, .5, 1, .2, .84, .08, .4, .32, .02, .72, .18]],
  f: [.62, [.68, 1.72, .5, 1.9, .3, 1.6, .28, .8, .24, -.02], [.04, .98, .6, 1.02]],
  g: [.92, [.72, .84, .46, 1, .14, .78, .1, .36, .32, .06, .56, .2, .74, .6], [.78, 1, .76, .1, .66, -.6, .36, -.8, .08, -.56]],
  h: [.88, [.16, 1.9, .13, .8, .1, 0], [.12, .6, .42, 1, .68, .82, .7, .3, .74, 0]],
  i: [.34, [.16, 1, .14, .3, .24, .02], [.17, 1.42, .2, 1.46]],
  k: [.82, [.16, 1.9, .13, .8, .1, 0], [.66, 1, .3, .62, .14, .5], [.3, .6, .5, .24, .76, .02]],
  l: [.36, [.18, 1.9, .14, .8, .14, .2, .3, .02]],
  m: [1.3, [.12, 1, .12, .4, .1, 0], [.12, .62, .36, 1, .58, .84, .6, .3, .6, 0], [.6, .62, .86, 1, 1.08, .82, 1.1, .3, 1.14, 0]],
  n: [.88, [.12, 1, .12, .4, .1, 0], [.12, .6, .42, 1, .68, .82, .7, .3, .74, 0]],
  o: [.88, [.5, 1, .18, .86, .08, .42, .3, .02, .62, .1, .8, .54, .66, .92, .44, 1]],
  r: [.62, [.12, 1, .12, .4, .1, 0], [.12, .6, .32, .94, .6, .96]],
  s: [.7, [.62, .86, .38, 1, .14, .8, .3, .56, .58, .4, .56, .1, .28, 0, .06, .16]],
  t: [.6, [.3, 1.6, .26, .7, .28, .14, .56, .06], [.04, 1.02, .56, 1.06]],
  u: [.9, [.12, 1, .1, .4, .28, .03, .56, .14, .72, .5], [.74, 1, .74, .3, .88, .02]],
  v: [.8, [.06, 1, .22, .5, .38, .02, .56, .5, .74, 1]],
  w: [1.14, [.06, 1, .16, .5, .3, .02, .44, .46, .56, .82, .66, .4, .8, .02, .96, .5, 1.08, 1]],
  y: [.86, [.1, 1, .16, .5, .4, .32, .66, .52, .74, 1], [.76, 1, .7, .1, .52, -.6, .26, -.76, .06, -.6]],
  S: [1.04, [.92, 1.6, .56, 1.9, .16, 1.62, .3, 1.14, .74, .86, .88, .4, .5, 0, .08, .24]],
  W: [1.6, [.06, 1.88, .22, .9, .42, .02, .62, .7, .8, 1.36, .94, .7, 1.12, .02, 1.32, .9, 1.5, 1.9]],
  T: [1.1, [.04, 1.8, .5, 1.86, 1.06, 1.84], [.56, 1.86, .52, .9, .5, 0]],
  I: [.42, [.2, 1.88, .19, .9, .18, 0]],
  Y: [1.06, [.06, 1.88, .3, 1.24, .52, .92], [1, 1.9, .74, 1.3, .46, .7, .3, 0]],
  '?': [.84, [.1, 1.5, .34, 1.9, .7, 1.66, .62, 1.16, .38, .9, .36, .5], [.36, .08, .4, .04]],
  '!': [.4, [.2, 1.88, .19, 1.1, .18, .5], [.17, .08, .21, .04]],
  "'": [.26, [.14, 1.86, .1, 1.52]], ',': [.34, [.16, .12, .14, -.14, .04, -.3]], '-': [.62, [.08, .56, .54, .6]], ' ': [.56],
};
function curve(p, n = 5) {                       // a soft line through the points
  const q = []; for (let i = 0; i < p.length; i += 2) q.push([p[i], p[i + 1]]); if (q.length < 3) return q; const o = [];
  for (let i = 0; i < q.length - 1; i++) { const a = q[i - 1] ?? q[i], b = q[i], c = q[i + 1], d = q[i + 2] ?? c; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } }
  o.push(q.at(-1)); return o;
}
export const wide = (text) => [...text].reduce((s, ch) => s + G[ch][0] + .1, 0);
/** One word ready to be drawn: strokes in letter heights, each with its length; the hand shakes a little, always the same way. */
export function word(text, rnd) {
  let x = 0; const S = [];
  for (const ch of text) {
    const [w, ...st] = G[ch], dy = (rnd() - .5) * .13, sl = (rnd() - .5) * .1, z = .95 + rnd() * .12;
    for (const s of st) { const p = curve(s).map(([a, b]) => [x + a * z + b * (.13 + sl) + (rnd() - .5) * .035, b * z + dy + (rnd() - .5) * .035]); let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); S.push({ p, l: Math.max(l, .06) }); }
    x += w + .1;
  }
  const all = S.reduce((s, q) => s + q.l, 0); let at = 0; for (const q of S) { q.from = at / all; at += q.l; q.to = at / all; } return { S, w: x };
}
/** draws a word up to `on` (0..1) with its base line at x, y; h: height of a small letter */
export function scratch(c, W, x, y, h, on, alpha = 1, dark = false) {
  if (on <= 0) return;
  for (const pass of [0, 1, 2]) {
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = pass === 0 ? (dark ? `rgba(250,247,238,${.5 * alpha})` : `rgba(12,10,9,${.62 * alpha})`) : dark ? `rgba(20,17,15,${alpha})` : pass === 1 ? `rgba(250,247,238,${alpha})` : `rgba(255,255,255,${.55 * alpha})`; c.lineWidth = h * (pass === 0 ? .36 : pass === 1 ? .135 : .05); const o = pass === 2 ? h * .075 : 0;
    c.beginPath();
    for (const s of W.S) {
      if (on <= s.from) break; const n = Math.max(1, Math.round((s.p.length - 1) * Math.min(1, (on - s.from) / (s.to - s.from)))); c.moveTo(x + s.p[0][0] * h + o, y - s.p[0][1] * h - o);
      for (let i = 1; i <= n; i++) c.lineTo(x + s.p[i][0] * h + o, y - s.p[i][1] * h - o);
    }
    c.stroke();
  }
}
