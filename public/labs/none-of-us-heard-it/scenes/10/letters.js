// A child's own alphabet, drawn as strokes, so that a finger can really write it. One unit is the height of a small letter; y goes up from the line.
// width | stroke | stroke ...   a stroke is "x,y x,y ...": ~ in front = a soft curve through the points, without = straight, one point = a dot
const ABC = {
  a: '.95|~.85,.8 .6,1 .25,.95 .05,.5 .25,.05 .6,.1 .85,.5|.86,1.02 .86,0', b: '.92|.1,1.75 .1,0|~.1,.6 .35,.98 .75,.9 .9,.5 .7,.05 .3,.02 .1,.3', c: '.88|~.85,.8 .55,1 .2,.85 .05,.5 .2,.12 .55,0 .87,.2',
  d: '.95|~.82,.75 .55,1 .2,.9 .05,.5 .2,.08 .55,.02 .82,.35|.86,1.75 .86,0', e: '.92|~.08,.5 .5,.5 .88,.58 .75,.92 .45,1 .12,.8 .05,.45 .25,.08 .6,0 .9,.2', f: '.68|~.75,1.6 .5,1.75 .3,1.5 .28,.8 .28,0|0,1 .65,1',
  g: '.95|~.82,.8 .55,1 .2,.92 .05,.55 .2,.12 .55,.08 .82,.4|~.86,1 .87,.4 .84,-.3 .6,-.62 .25,-.6 .05,-.4', h: '.9|.1,1.75 .1,0|~.1,.55 .35,.95 .65,.95 .8,.65 .82,0', i: '.26|.12,1 .12,0|.13,1.42', j: '.45|~.35,1 .35,0 .3,-.5 .05,-.6|.35,1.42',
  k: '.84|.1,1.75 .1,0|.75,1 .12,.42|.3,.6 .82,0', l: '.32|~.12,1.75 .12,.9 .13,.2 .32,0', m: '1.25|.1,1 .1,0|~.1,.6 .3,.98 .55,.9 .62,.5 .62,0|~.62,.6 .82,.98 1.07,.9 1.14,.5 1.14,0', n: '.92|.1,1 .1,0|~.1,.55 .35,.97 .65,.95 .81,.65 .83,0',
  o: '1|~.5,1 .18,.88 .05,.5 .2,.1 .5,0 .82,.12 .95,.5 .8,.9 .44,1.02', p: '.95|.1,1 .1,-.65|~.1,.65 .35,.98 .75,.9 .9,.5 .7,.05 .3,.02 .1,.3', q: '.95|~.82,.8 .55,1 .2,.92 .05,.55 .2,.12 .55,.08 .82,.4|.86,1 .86,-.65', r: '.62|.1,1 .1,0|~.1,.5 .3,.9 .62,.95',
  s: '.84|~.75,.85 .5,1 .18,.9 .15,.65 .5,.5 .8,.33 .7,.06 .4,0 .06,.15', t: '.72|~.32,1.5 .32,.8 .34,.2 .5,.0 .72,.12|0,1 .7,1', u: '.92|~.08,1 .1,.35 .3,.02 .6,.08 .8,.5|.82,1 .84,0', v: '.84|.05,1 .42,0 .8,1', w: '1.16|.05,1 .3,0 .58,.8 .86,0 1.12,1', x: '.8|.05,1 .75,0|.75,1 .05,0',
  y: '.86|.05,1 .43,.1|.82,1 .25,-.65', z: '.85|.05,1 .75,1 .05,0 .8,0',
  A: '1.12|0,0 .55,1.75 1.1,0|.2,.6 .9,.6', B: '1.05|.1,1.75 .1,0|~.1,1.72 .6,1.7 .85,1.35 .6,.95 .1,.92|~.15,.92 .75,.88 1,.45 .7,.03 .1,.02', C: '1.15|~1.1,1.4 .75,1.75 .3,1.55 .05,.9 .25,.2 .7,0 1.1,.3', D: '1.15|.1,1.75 .1,0|~.1,1.73 .7,1.6 1.1,.9 .75,.15 .1,.02',
  E: '1|1,1.75 .1,1.75 .1,0 1,0|.1,.9 .8,.92', G: '1.2|~1.1,1.45 .75,1.75 .3,1.55 .05,.9 .25,.2 .7,0 1.1,.25 1.12,.75|.65,.8 1.17,.8', H: '1.1|.1,1.75 .1,0|1,1.75 1,0|.1,.9 1,.92', I: '.7|.35,1.75 .35,0|.05,1.75 .65,1.75|.05,0 .65,0', K: '1.05|.1,1.75 .1,0|.95,1.75 .12,.75|.35,.95 1.05,0', L: '.95|.1,1.75 .1,0 .95,0',
  M: '1.4|.05,0 .2,1.75 .7,.7 1.2,1.75 1.35,0', O: '1.25|~.6,1.75 .2,1.5 .05,.85 .2,.2 .6,0 1.02,.2 1.18,.9 1,1.5 .52,1.78', P: '1|.1,1.75 .1,0|~.1,1.72 .7,1.7 .95,1.3 .65,.85 .1,.82', R: '1.08|.1,1.75 .1,0|~.1,1.72 .7,1.7 .95,1.3 .65,.85 .1,.82|.45,.82 1.05,0', S: '1.02|~1,1.45 .65,1.75 .2,1.6 .15,1.15 .55,.92 .95,.6 .85,.12 .45,0 .05,.25',
  T: '1.2|.6,1.75 .6,0|0,1.75 1.2,1.75', W: '1.6|0,1.75 .4,0 .8,1.3 1.2,0 1.6,1.75', Y: '1.08|0,1.75 .5,.9 1.05,1.75|.5,.9 .5,0',
  "'": '.2|.14,1.8 .06,1.4', ',': '.2|.12,.08 .0,-.32', '.': '.2|.08,.03', '?': '.85|~.05,1.4 .35,1.75 .8,1.6 .8,1.2 .45,.85 .42,.5|.42,.03', '!': '.3|.15,1.8 .12,.5|.11,.03', '-': '.5|0,.55 .5,.6',
};
const GAP = .24, SPACE = .62;
const glyphs = {};
for (const [k, s] of Object.entries(ABC)) {
  const [w, ...st] = s.split('|');
  glyphs[k] = { w: +w, strokes: st.map((q) => {
    const soft = q[0] === '~', p = q.replace('~', '').split(' ').map((x) => x.split(',').map(Number)); if (p.length === 1) return [p[0], [p[0][0] + .03, p[0][1] - .02]];
    const o = [], n = soft ? 7 : 5, at = (i) => p[Math.max(0, Math.min(p.length - 1, i))];
    for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < n; j++) { const u = j / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; o.push([0, 1].map((x) => soft ? .5 * (2 * b[x] + (c[x] - a[x]) * u + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * u * u + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * u ** 3) : b[x] + (c[x] - b[x]) * u)); }
    o.push(p.at(-1)); return o;
  }) };
}
const wide = (word) => [...word].reduce((s, c) => s + (glyphs[c]?.w ?? .8) + GAP, -GAP);

// words of one line in rows no wider than `most` (in letter heights)
function rows(words, most) {
  const R = [[]]; let x = 0;
  for (const q of words) { const w = wide(q.word); if (x && x + SPACE + w > most) { R.push([]); x = 0; } R.at(-1).push(q); x += (x ? SPACE : 0) + w; q.w = w; }
  return R.map((r) => ({ r, w: r.reduce((s, q) => s + q.w + SPACE, -SPACE) }));
}
// even rows: the narrowest width that needs no more rows than `n`
function even(words, n) { let lo = Math.max(...words.map((q) => wide(q.word))), hi = 200; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; rows(words, m).length <= n ? hi = m : lo = m; } return rows(words, hi); }

const LEAD = 2.75;          // from row to row
// lines: [{ words: [{ word, from, to }], big, slant }] -> everything placed round (cx, cy) in pixels, never wider than W nor higher than H, letters at most `em` high
export function place(lines, { cx, cy, W, H, em }, random) {
  let best = null;
  for (let n = 1; n <= 5; n++) {
    const L = lines.map((l) => even(l.words, Math.min(n, l.words.length))), w = Math.max(...L.map((r, i) => Math.max(...r.map((q) => q.w)) * lines[i].big)), h = L.reduce((s, r, i) => s + r.length * LEAD * lines[i].big, 0) - .7;
    const e = Math.min(em, W / w, H / h); if (!best || e > best.e * 1.04) best = { e, L, h };
  }
  const { e, L, h } = best, words = []; let y = cy - h * e / 2;
  lines.forEach((l, i) => { const k = e * l.big; for (const row of L[i]) {
    y += 1.98 * k; let x = cx - row.w * k / 2 + (l.shift ?? 0) * W; const tilt = (l.slant ?? 0) + (random() - .5) * .022;
    for (const q of row.r) {
      const strokes = [], base = (random() - .5) * .14, x0 = x;
      for (const c of q.word) {
        const g = glyphs[c]; if (!g) { x += .8 * k; continue; }
        const s = 1 + (random() - .5) * .13, a = (random() - .5) * .14, dy = base + (random() - .5) * .10;
        for (const st of g.strokes) strokes.push(st.map(([u, v]) => { const px = x + ((u - g.w / 2) * Math.cos(a) + v * Math.sin(a) * .8 + g.w / 2) * k, py = y - (v * s + dy) * k; return [px, py + (px - cx) * tilt]; }));
        x += (g.w + GAP) * k;
      }
      x += (SPACE - GAP) * k;
      const lens = strokes.map((s) => s.reduce((t, p, j) => j ? t + Math.hypot(p[0] - s[j - 1][0], p[1] - s[j - 1][1]) : 0, 0)), all = lens.reduce((a, b) => a + b, 0), path = new Path2D();
      for (const s of strokes) { path.moveTo(...s[0]); for (let j = 1; j < s.length; j++) path.lineTo(...s[j]); }
      words.push({ ...q, line: i, k, strokes, lens, all, path, x0, x1: x - SPACE * k, y });
    }
    y += (LEAD - 1.98) * k;
  } });
  return { words, em: e, top: cy - h * e / 2, bottom: cy + h * e / 2, left: Math.min(...words.map((q) => q.x0)), right: Math.max(...words.map((q) => q.x1)) };
}
// the part of a word that is written when `on` of it is sung, and where the finger is
export function part(q, on) {
  let left = q.all * on; const path = new Path2D(); let pen = q.strokes[0][0];
  for (let i = 0; i < q.strokes.length; i++) {
    const s = q.strokes[i]; if (left <= 0) break; path.moveTo(...s[0]); pen = s[0]; let l = left; left -= q.lens[i];
    for (let j = 1; j < s.length && l > 0; j++) { const d = Math.hypot(s[j][0] - s[j - 1][0], s[j][1] - s[j - 1][1]), u = Math.min(1, l / (d || 1)); pen = [s[j - 1][0] + (s[j][0] - s[j - 1][0]) * u, s[j - 1][1] + (s[j][1] - s[j - 1][1]) * u]; path.lineTo(...pen); l -= d; }
  }
  return { path, pen };
}
