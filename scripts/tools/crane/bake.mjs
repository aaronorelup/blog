// The crane's folding, solved and packed for the page: `node scripts/tools/crane/bake.mjs [file]` writes
// src/scripts/crane/fold-data.js, or the file named, in about 20 seconds and to the same bytes every run. pattern.mjs
// finds the creases, solve.mjs folds them. Here each pose is turned to lie as the one before it, the finished crane's
// axes are found, and every coordinate is written in whole steps as its miss from where the last two poses point,
// which scripts/crane/pose.js reads back.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { REST, SEEN, cross, dot, solve, sub, unit } from './solve.mjs';

const OUT = process.argv[2] ?? fileURLToPath(new URL('../../../src/scripts/crane/fold-data.js', import.meta.url));
const PER_UNIT = 1400;   // steps to half the sheet's side: an eighth of a px on a 340 px sheet
const EVERY = 3 * SEEN;  // the solver's poses to a baked one, and fewer where a point would move further than MOST:
const MOST = 0.42;       // pose.js curves between them, and the neck and tail snap up in a hundredth of the fold

const { points, triangles, panelOf, creases, folds, beats, stretch } = solve();

// The body holds still while the corners move: a point counts by how near the sheet's centre it is.
const weight = points.map((p) => Math.hypot(...p)).map((r) => (r < 0.62 ? 1 : r < 0.8 ? 0.15 : 0));
const total = weight.reduce((a, b) => a + b);
const centre = (P) => [0, 1, 2].map((k) => P.reduce((s, p, i) => s + weight[i] * p[k], 0) / total);
const rotate = ([w, ...q], p) => {
  const t = cross(q, p).map((x) => 2 * x), u = cross(q, t);
  return p.map((x, k) => x + w * t[k] + u[k]);
};
// P moved and turned onto R as closely as it goes (Horn's quaternion, by power iteration).
function align(P, R) {
  const a = centre(P), b = centre(R), S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  P.forEach((p, i) => {
    for (let u = 0; u < 3; u++) for (let v = 0; v < 3; v++) S[u][v] += weight[i] * (p[u] - a[u]) * (R[i][v] - b[v]);
  });
  const [[xx, xy, xz], [yx, yy, yz], [zx, zy, zz]] = S;
  const M = [
    [xx + yy + zz, yz - zy, zx - xz, xy - yx], [yz - zy, xx - yy - zz, xy + yx, zx + xz],
    [zx - xz, xy + yx, -xx + yy - zz, yz + zy], [xy - yx, zx + xz, yz + zy, -xx - yy + zz],
  ];
  let q = [1, 0, 0, 0];
  for (let i = 0; i < 400; i++) {
    const r = M.map((row, j) => row.reduce((s, x, n) => s + x * q[n], 0) + 20 * q[j]), l = Math.hypot(...r);
    q = r.map((x) => x / l);
  }
  return P.map((p) => rotate(q, sub(p, a)));
}

const turned = [folds[0]];
for (const P of folds.slice(1)) turned.push(align(P, turned.at(-1)));
const crane = turned.at(-1), flaps = beats.map((P) => align(P, crane));
const far = (P, Q) => Math.max(...P.map((p, i) => Math.hypot(...sub(p, Q[i]))));
const gone = [0];   // how much of the playing time has passed at each of the solver's poses, in baked poses
for (let i = 1; i < turned.length; i++) gone.push(gone[i - 1] + Math.max(i < turned.length - 1 ? 1 / EVERY : 0, far(turned[i], turned[i - 1]) / MOST));
const count = Math.round(gone.at(-1)), playing = Array.from({ length: count + 1 }, (_, k) => {
  const at = (k / count) * gone.at(-1), i = gone.findIndex((g) => g >= at - 1e-9);
  return turned[i];
});
const keys = [...playing, ...flaps];

// The finished crane's own axes: x to the head, y up, z to the wing at the page's top right corner.
const at = (x, y) => flaps[REST][points.findIndex((p) => Math.hypot(p[0] - x, p[1] - y) < 1e-6)];
const z = unit(sub(at(1, 1), at(-1, -1))), length = sub(at(-1, 1), at(1, -1)), along = dot(length, z);
const x = unit(length.map((v, i) => v - z[i] * along)), y = cross(z, x);

// Each number zigzag (0, -1, 1, -2, ...), then seven bits a byte.
const bytes = [], steps = keys.map((P) => P.map((p) => p.map((v) => Math.round(v * PER_UNIT))));
const put = (v) => {
  let u = v < 0 ? -2 * v - 1 : 2 * v;
  while (u > 127) { bytes.push((u & 127) | 128); u >>= 7; }
  bytes.push(u);
};
steps.forEach((P, f) => {
  for (let c = 0; c < 3; c++) {
    P.forEach((p, i) => {
      const p1 = f ? steps[f - 1][i][c] : 0, p2 = f > 1 ? steps[f - 2][i][c] : p1;
      put(p[c] - Math.round(p1 + 0.6 * (p1 - p2)));
    });
  }
});

const list = (v) => JSON.stringify(v).replace(/([[,]-?)0\./g, '$1.');
const round = (v, digits) => +v.toFixed(digits);
const counts = `STEP = ${1 / PER_UNIT}, POINTS = ${points.length}, FOLDS = ${keys.length - flaps.length}, BEATS = ${flaps.length}, REST = ${REST}`;
const js = `// Written by \`node scripts/tools/crane/bake.mjs\`, never by hand: the ${points.length} points of a real crane's crease
// pattern, its triangles and flat panels, and where every point is at each step of the fold and of a wingbeat.
export const ${counts};
export const UV = ${list(points.flat().map((v) => round(v, 4)))};
export const TRI = ${list(triangles.flat())};
export const PANEL = ${list(panelOf)};
export const CREASES = ${list(creases.filter((c) => c.sign).map((c) => [...c.a, ...c.b].map((v) => round(v, 4)).concat(c.sign)))};
export const AXES = ${list([x, y, z].map((axis) => axis.map((v) => round(v, 5))))};
export const POSES = '${Buffer.from(bytes).toString('base64')}';
`;
fs.writeFileSync(OUT, js);

const share = (v) => `${(v * 100).toFixed(1)}%`;
console.log(`${OUT}: ${js.length} bytes, ${zlib.gzipSync(js).length} gzipped`);
console.log(`edges stretch at most ${share(stretch.folding)} while folding, ${share(stretch.crane)} in the finished crane and its wingbeat`);
