// What no visitor can see is not baked: a triangle is kept when any point of it is in sight from anywhere the camera
// goes (camera.js: every stop, wide and tall, the curves between them, and each flight out through the torii), or when
// it is much of a wall or a roof, which must still stop the sun (shadow maps read the same file).
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { WAYPOINTS } from '../../../src/scripts/home/scene/waypoints.js';
import { curve } from '../../../src/scripts/home/scene/math.js';
import { Bvh } from './bvh.js';

const EYES = { wide: [], tall: [] };
for (const [kind, eyes] of Object.entries(EYES)) {
  const at = curve(WAYPOINTS.map((w) => (kind === 'tall' ? w.portrait : w).pos)), p = [0, 0, 0];
  for (let i = -1; i <= 76; i++) { at(i / 75, p); eyes.push([...p]); }
  // the camera leans after the pointer (camera.js place), up to .15 m aside and .09 up or down
  for (const w of WAYPOINTS) { const [x, y, z] = (kind === 'tall' ? w.portrait : w).pos; for (const a of [0, 1.57, 3.14, 4.71]) for (const up of [-0.09, 0.09]) eyes.push([x + Math.cos(a) * 0.15, y + up, z + Math.sin(a) * 0.15]); }
  for (const w of WAYPOINTS) {
    const [x, y, z] = (kind === 'tall' ? w.portrait : w).pos;
    for (let t = 0.15; t < 1; t += 0.17) eyes.push([x * (1 - t), y + (2.9 - y) * t, z + (40 - z) * t]);
  }
}

const CACHE = fileURLToPath(new URL('../../../node_modules/.cache/tea-house/', import.meta.url));

// geo: collect()'s lists, before their faces are split; 1 for each triangle to keep. kinds: whose windows; among: more
// that stands in the way (the world, for the winter's props). Kept by what it was asked, so a second bake of the same
// shapes does not look again.
export async function seen(geo, { kinds = ['wide', 'tall'], among } = {}) {
  const eyes = kinds.flatMap((k) => EYES[k]);
  const key = createHash('sha256').update(JSON.stringify([geo.pos, eyes, among && [among.pos, among.tris.length]])).update(readFileSync(fileURLToPath(import.meta.url))).digest('hex').slice(0, 16), file = `${CACHE}${key}`;
  if (existsSync(file)) return readFileSync(file);
  const kept = new Uint8Array(new SharedArrayBuffer(geo.tris.length)), of = 4;
  await Promise.all(Array.from({ length: of }, (_, part) => new Promise((ok, no) => {
    new Worker(fileURLToPath(import.meta.url), { workerData: { geo, among, eyes, kept, part, of } }).once('message', ok).once('error', no);
  })));
  mkdirSync(CACHE, { recursive: true });
  writeFileSync(file, kept);
  return kept;
}

function look({ geo, among, eyes, kept, part, of }) {
  // a prop's drawn line is only ever seen from inside: it hides nothing
  const solid = geo.tris.filter((t) => t.mat !== 'xink'), n0 = geo.pos.length / 3;
  const bvh = among ? new Bvh(geo.pos.concat(among.pos), solid.concat(among.tris.map((t) => ({ a: t.a + n0, b: t.b + n0, c: t.c + n0 })))) : new Bvh(geo.pos, solid), P = geo.pos, o = [0, 0, 0], d = [0, 0, 0];
  let last = 0;
  const sees = (t) => {
    const [A, B, C] = [t.a, t.b, t.c].map((i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]);
    const u = B.map((v, k) => v - A[k]), v = C.map((q, k) => q - A[k]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], area = Math.hypot(...n) / 2;
    if (area > 1.2) return true;
    const grid = Math.min(9, 2 + Math.ceil(Math.sqrt(area) * 7));
    const spots = [];
    for (let i = 0; i < grid; i++) for (let j = 0; j < grid - i; j++) spots.push([(i + 1 / 3) / grid, (j + 1 / 3) / grid]);
    if (area > 0.004 || t.mat === 'xink') spots.push([0.015, 0.015], [0.97, 0.015], [0.015, 0.97], [0.49, 0.015], [0.015, 0.49], [0.49, 0.49]);   // a corner that peeps out
    for (const [a, b] of spots) {
      for (let k = 0; k < 3; k++) o[k] = A[k] + u[k] * a + v[k] * b + (n[k] / area / 2) * 0.004;
      for (let e = 0; e < eyes.length; e++) {
        const E = eyes[(e + last) % eyes.length];         // start from the eye that saw the last one
        for (let k = 0; k < 3; k++) d[k] = E[k] - o[k];
        if (d[0] * n[0] + d[1] * n[1] + d[2] * n[2] <= 0) continue;
        const len = Math.hypot(...d);
        for (let k = 0; k < 3; k++) d[k] /= len;
        if (bvh.walk(o, d, len, true).tri < 0) { last = (e + last) % eyes.length; return true; }
      }
    }
    return false;
  };
  for (let i = part; i < geo.tris.length; i += of) kept[i] = +sees(geo.tris[i]);
}

if (!isMainThread && workerData?.kept) { look(workerData); parentPort.postMessage('done'); }
