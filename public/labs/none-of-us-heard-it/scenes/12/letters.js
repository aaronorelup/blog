// Capitals the way a house painter writes them: every letter is a few strokes of one wide brush. Heights 0..1, x to the right. 'c' in front: a bent stroke.
export const LETTERS = {
  A: [.74, [0, 0, .37, 1], [.37, 1, .74, 0], [.15, .33, .6, .33]], B: [.62, [.07, 1, .07, 0], ['c', .07, .96, .38, .97, .54, .76, .38, .54, .1, .53], ['c', .1, .53, .42, .53, .6, .28, .42, .04, .07, .04]],
  C: [.7, ['c', .67, .8, .44, .97, .18, .86, .07, .5, .18, .13, .45, .03, .69, .2]], D: [.7, [.07, 1, .07, 0], ['c', .07, .96, .36, .94, .61, .74, .63, .4, .44, .1, .07, .04]],
  E: [.58, [.07, 1, .07, 0], [.07, .95, .57, .95], [.07, .52, .48, .52], [.07, .05, .58, .05]], F: [.56, [.07, 1, .07, 0], [.07, .95, .56, .95], [.07, .5, .46, .5]],
  G: [.74, ['c', .67, .8, .44, .97, .18, .86, .07, .5, .18, .13, .44, .03, .68, .16], [.42, .43, .7, .43], [.67, .43, .67, .06]], H: [.7, [.07, 1, .07, 0], [.63, 1, .63, 0], [.07, .5, .63, .5]],
  I: [.16, [.08, 1, .08, 0]], K: [.68, [.07, 1, .07, 0], [.63, 1, .1, .42], [.24, .55, .67, 0]], L: [.54, [.07, 1, .07, 0], [.07, .05, .54, .05]],
  M: [.86, [.07, 0, .1, 1], [.1, 1, .43, .22], [.43, .22, .76, 1], [.76, 1, .8, 0]], N: [.7, [.07, 0, .07, 1], [.07, 1, .63, 0], [.63, 0, .63, 1]],
  O: [.76, ['c', .4, .97, .16, .85, .07, .5, .17, .13, .39, .03, .6, .14, .69, .5, .6, .86, .36, .97]], P: [.6, [.07, 1, .07, 0], ['c', .07, .96, .4, .96, .56, .74, .4, .47, .07, .46]],
  R: [.64, [.07, 1, .07, 0], ['c', .07, .96, .4, .96, .56, .74, .4, .48, .07, .47], [.3, .47, .63, 0]], S: [.6, ['c', .56, .83, .35, .97, .11, .88, .1, .66, .32, .52, .53, .37, .52, .13, .29, .03, .03, .16]],
  T: [.64, [0, .95, .64, .95], [.32, .95, .32, 0]], U: [.68, ['c', .07, 1, .07, .36, .16, .08, .34, .03, .53, .08, .61, .36, .61, 1]], V: [.7, [0, 1, .35, 0], [.35, 0, .7, 1]],
  W: [1, [0, 1, .25, 0], [.25, 0, .5, .8], [.5, .8, .75, 0], [.75, 0, 1, 1]], X: [.66, [0, 1, .66, 0], [.64, 1, 0, 0]], Y: [.68, [0, 1, .34, .47], [.68, 1, .34, .47], [.34, .5, .34, 0]], "'": [.12, [.07, 1, .04, .72]], ',': [.14, [.1, .08, .02, -.14]],
  '*': [1], '#': [1],                                                                                  // a splash of paint, a thumbprint: drawn by the shader
};
export const CELLS = Object.keys(LETTERS), COLS = 9, ROWS = Math.ceil(CELLS.length / COLS), CW = 224, CH = 288, TALL = 208, HALF = .088;        // the letter sheet, TALL = pixels of a letter of height 1
function bend(p) {                                                                                     // Catmull-Rom through the points
  const o = [], n = p.length / 2, P = (i) => { const k = Math.max(0, Math.min(n - 1, i)); return [p[2 * k], p[2 * k + 1]]; };
  for (let i = 0; i < n - 1; i++) for (let s = 0; s < 8; s++) { const t = s / 8, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); o.push([0, 1].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); }
  o.push(P(n - 1)); return o;
}
// all letters as ribbons for one draw into the letter sheet: position, [across -1..1 in half brushes, metres from the stroke's ends], [when, seed]
export function ribbons(rand) {
  const pos = [], a = [], idx = [], W = COLS * CW, H = ROWS * CH, wide = 1.7;
  CELLS.forEach((ch, cell) => {
    const [w, ...strokes] = LETTERS[ch], ox = (cell % COLS + .5) * CW - w * TALL / 2, oy = H - (Math.floor(cell / COLS) + .5) * CH - TALL / 2, lines = strokes.map((s) => s[0] === 'c' ? bend(s.slice(1)) : [0, .25, .5, .75, 1].map((q) => [s[0] + (s[2] - s[0]) * q, s[1] + (s[3] - s[1]) * q])), len = lines.map((l) => l.slice(1).reduce((m, p, i) => m + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0)), all = len.reduce((m, x) => m + x + .12, 0); let gone = 0;
    lines.forEach((l, n) => {
      const seed = rand(), ext = HALF * .75; let s = 0; const q = l.map((p) => [...p]), d0 = [l[1][0] - l[0][0], l[1][1] - l[0][1]], e = l.length - 1, d1 = [l[e][0] - l[e - 1][0], l[e][1] - l[e - 1][1]], h0 = Math.hypot(...d0), h1 = Math.hypot(...d1);
      q.unshift([l[0][0] - d0[0] / h0 * ext, l[0][1] - d0[1] / h0 * ext]); q.push([l[e][0] + d1[0] / h1 * ext, l[e][1] + d1[1] / h1 * ext]); const total = len[n] + 2 * ext;
      for (let i = 0; i < q.length; i++) {
        const A = q[Math.max(0, i - 1)], B = q[Math.min(q.length - 1, i + 1)], h = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = -(B[1] - A[1]) / h, ny = (B[0] - A[0]) / h; if (i) s += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
        const b = pos.length / 3; if (i) idx.push(b - 2, b - 1, b, b, b - 1, b + 1);
        for (const c of [-1, 1]) { pos.push(((ox + (q[i][0] + nx * c * HALF * wide) * TALL) / W) * 2 - 1, ((oy + (q[i][1] + ny * c * HALF * wide) * TALL) / H) * 2 - 1, 0); a.push(c * wide, s, total - s, (gone + s) / all); a.splice(a.length, 0); }
      }
      gone += len[n] + .12;
    });
  });
  return { pos: new Float32Array(pos), a: new Float32Array(a), idx };
}
// one row of writing: letters with their places, x from 0 to width in letter heights
export function row(words) {
  const out = []; let x = 0;
  words.forEach((w, k) => { if (k) x += .50; [...w.toUpperCase()].forEach((ch, i) => { const L = LETTERS[ch]; if (!L) return; if (i) x += .17; out.push({ cell: CELLS.indexOf(ch), x: x + L[0] / 2, word: k, i, n: w.length }); x += L[0]; }); });
  return { letters: out, width: x };
}
