// What the finger draws round the people in the choruses: a bath, a boat, a television. Same kind of stroke as in letters.js:
// ~ in front = a soft curve through the points, o = a ring round x,y with this radius (in people heights, so it stays round). x from -1 to 1 = as wide as the people stand, y = 0 the ground, 1 = up to the chest.
const DRAW = {
  bath: ['~-1.06,.98 -1.13,1.08 -1.07,1.17 -1,1.10 -.5,1.03 0,1.02 .5,1.04 1,1.11 1.08,1.18 1.14,1.09 1.07,.99', '~-1.03,1.02 -.99,.62 -.86,.28 -.60,.12 0,.08 .60,.11 .87,.29 .98,.62 1.03,1.02', '~-.68,.14 -.80,.04 -.74,-.06 -.62,-.02 -.60,.08', '~.68,.14 .80,.04 .74,-.06 .62,-.02 .60,.08',
    '~1.10,1.22 1.12,1.60 1.05,1.80 .93,1.78 .88,1.62', '1.03,1.42 1.21,1.42', 'o.88,1.42,.026','o-.83,1.36,.050', 'o-1.08,1.62,.036', 'o.70,1.24,.034', 'o-.70,1.86,.026', 'o.02,1.30,.03'],
  boat: ['~-1.30,.95 -1.12,.45 -.88,.16 -.4,.10 .4,.10 .86,.15 1.08,.45 1.24,1.02', '~-1.30,.95 -.6,.80 0,.76 .6,.81 1.24,1.02', '-.99,.86 -.99,2.62', '~-.96,2.52 -.72,2.05 -.52,1.55 -.46,1.22 -.96,1.16', '-1.02,2.40 -1.32,1.24 -1.03,1.20', '~-.99,2.62 -.88,2.72 -.80,2.62 -.68,2.68', 'o-.45,.42,.042', 'o.0,.40,.042', 'o.45,.42,.042',
    '~-1.62,.06 -1.48,.16 -1.34,.02 -1.18,.14 -1.02,-.01 -.86,.10 -.7,-.03 -.54,.08 -.36,-.04 -.18,.07 0,-.05 .18,.07 .36,-.04 .54,.08 .7,-.03 .86,.10 1.02,-.01 1.18,.14 1.34,.02 1.48,.16'],
  // this one is measured in the hole itself: -1 to 1 across and up
  tv: ['~-.90,.60 -.925,.3 -.93,0 -.925,-.35 -.90,-.62 -.85,-.74 -.72,-.775 -.3,-.79 .2,-.785 .7,-.775 .85,-.74 .905,-.62 .925,-.3 .935,0 .925,.35 .905,.62 .85,.75 .7,.785 .3,.80 -.2,.79 -.7,.785 -.85,.74 -.90,.60 -.91,.50', '~.70,.64 .725,.2 .725,-.2 .70,-.64', 'o.83,.36,.070', '.83,.36 .85,.46', 'o.83,.02,.070', '.83,.02 .80,.12', '.77,-.26 .89,-.26', '.77,-.36 .89,-.36', '.77,-.46 .89,-.46', '-.62,-.78 -.68,-.94', '.62,-.78 .68,-.94'],
};
const made = {};
export function doodle(name) {
  return made[name] ??= DRAW[name].map((s) => { if (s[0] === 'o') { const [x, y, r] = s.slice(1).split(',').map(Number); return Array.from({ length: 19 }, (_, i) => { const w = i / 17 * 6.283 - 1.2, q = r * (1 + .10 * Math.sin(w * 2 + x * 9) - (i > 16 ? .08 : 0)); return [x, y, Math.cos(w) * q, Math.sin(w) * q]; }); } const soft = s[0] === '~', p = s.replace('~', '').split(' ').map((x) => x.split(',').map(Number)), o = [], n = soft ? 8 : 6, at = (i) => p[Math.max(0, Math.min(p.length - 1, i))];
    for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < n; j++) { const u = j / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; o.push([0, 1].map((x) => soft ? .5 * (2 * b[x] + (c[x] - a[x]) * u + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * u * u + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * u ** 3) : b[x] + (c[x] - b[x]) * u)); }
    o.push(p.at(-1)); return o; });
}
// the strokes as one path, `on` of them drawn (0 to 1); `map` puts a point on the screen; `shake(i)` moves point i a little
export function trace(name, on, map, shake) {
  const D = doodle(name), all = D.reduce((s, q) => s + q.length + 4, 0); let left = all * on, i = 0; const path = new Path2D();
  for (const s of D) { if (left <= 1) break; const n = Math.min(s.length, Math.floor(left)); left -= s.length + 4; for (let j = 0; j < n; j++, i++) { const [x, y] = map(...s[j]), [a, b] = shake(s[0].length > 2 ? i - j : i); j ? path.lineTo(x + a, y + b) : path.moveTo(x + a, y + b); } }
  return path;
}
