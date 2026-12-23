// The light that never moves, ray traced once at bake time and kept in the vertices, so the browser adds it up for
// nothing: sky (how much of the sky reaches a point, through the windows and the paper too, bounced around the rooms),
// lamp (the night's lanterns, with real shadows and the light that spills out over the garden) and ao (the dark of a
// corner). The sun and the moon are not here: they move with the day/night switch, so the browser shadow-maps them.
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { Bvh } from './bvh.js';

const RAYS = +process.env.BAKE_RAYS || 256, BOUNCES = 4;   // BAKE_RAYS=48 for a quick look; commit only a full bake
// how much light each thing gives back; paper lets part of it through instead
const ALBEDO = { grass: 0.35, roof: 0.35, tatami: 0.62, wall: 0.6, ceil: 0.6, paper: 0.8, cream: 0.8, woodDark: 0.3, beam: 0.4, iron: 0.15 };

// Directions over the hemisphere round +z, cosine weighted, the same for every point: no noise, only smooth change.
const FAN = Array.from({ length: RAYS }, (_, i) => {
  const r = Math.sqrt((i + 0.5) / RAYS), a = i * 2.399963229728653;
  return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)];
});

// What each corner sees, one core each: the sky, the lamps, and which triangle every other ray meets.
function trace({ geo, solids, lamps, from, out, part, of }) {
  const n = geo.mat.length, { pos, nor } = geo, bvh = new Bvh(pos, geo.tris, solids), { hitTri, hitU, hitV, sky, lamp, ao } = out;
  const o = [0, 0, 0], d = [0, 0, 0];
  for (let i = from + part; i < n; i += of) {
    const N = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]], [T, B] = basis(N);
    const off = out.paper[i] ? 0.06 : 0.012;      // a window's paper is judged from before its lattice, whose bars lie on its corners
    for (let k = 0; k < 3; k++) o[k] = pos[i * 3 + k] + N[k] * off;
    let up = 0, near = 0;
    for (let r = 0, q = (i - from) * RAYS; r < RAYS; r++, q++) {
      const f = FAN[r];
      for (let k = 0; k < 3; k++) d[k] = T[k] * f[0] + B[k] * f[1] + N[k] * f[2];
      const hit = bvh.first(o, d, 1e3);
      hitTri[q] = hit.tri;
      if (hit.tri < 0) { up += (d[1] > 0 ? 0.55 + 0.45 * d[1] : 0.18) * hit.through; near += 1; }
      else { hitU[q] = hit.u; hitV[q] = hit.v; near += Math.min(1, hit.t / 0.9) ** 0.7; }
    }
    sky[i] = up / RAYS; ao[i] = near / RAYS;
    for (const L of lamps) lamp[i] += fromLamp(bvh, o, N, L, out.paper[i]);
  }
}

// geo: collect()'s lists. solids: extra balls that stop light but are never drawn here (the trees' crowns, which the
// browser grows), [x, y, z, r, opacity]. lamps: lamps.js. from: light only the vertices from here on, among the rest.
export async function light(geo, { solids = [], lamps = [], from = 0 }) {
  geo = { ...geo, tris: geo.tris.filter((t) => t.mat !== 'xink') };        // a prop's drawn line stops no light
  const n = geo.mat.length, tris = geo.tris, rays = (n - from) * RAYS, shared = (T, l) => new T(new SharedArrayBuffer(l * T.BYTES_PER_ELEMENT));
  const out = { hitTri: shared(Int32Array, rays), hitU: shared(Float32Array, rays), hitV: shared(Float32Array, rays),
    sky: shared(Float32Array, n), lamp: shared(Float32Array, n), ao: shared(Float32Array, n), paper: shared(Uint8Array, n) };
  const { hitTri, hitU, hitV, sky: sky0, lamp: lamp0, ao, paper } = out, alb = new Float32Array(n);
  for (const t of tris) for (const i of [t.a, t.b, t.c]) { paper[i] = +(t.mat === 'shoji'); alb[i] = ALBEDO[t.mat] ?? 0.5; }
  const of = Math.min(4, availableParallelism());
  await Promise.all(Array.from({ length: of }, (_, part) => new Promise((ok, no) => {
    new Worker(fileURLToPath(import.meta.url), { workerData: { geo, solids, lamps, from, out, part, of } }).once('message', ok).once('error', no);
  })));

  // behind: what is taken to be on a window's far side where that side was never baked (cull.js: nobody sees it), day
  // outside and no lamp
  const twin = facing(geo, paper, from), alone = (i) => twin[i] === i && geo.flags[i] & 16;
  const gather = (first, behind) => {
    const far = (E, i) => (alone(i) ? behind : E[twin[i]]);
    let B = new Float32Array(n);
    const E = Float32Array.from(first);
    const give = () => { for (let i = 0; i < n; i++) B[i] = paper[i] ? 0.42 * E[i] + 0.45 * far(E, i) : alb[i] * E[i]; };
    for (let b = 0; b < BOUNCES; b++) {
      give();
      const next = new Float32Array(n);
      for (let i = from; i < n; i++) {
        let s = 0;
        for (let r = 0, q = (i - from) * RAYS; r < RAYS; r++, q++) {
          const t = tris[hitTri[q]];
          if (t) s += B[t.a] * (1 - hitU[q] - hitV[q]) + B[t.b] * hitU[q] + B[t.c] * hitV[q];
        }
        next[i] = first[i] + s / RAYS;
      }
      E.set(next.subarray(from), from);
    }
    // paper is seen by the light in it as much as by the light on it
    const out = Float32Array.from(E);
    for (let i = from; i < n; i++) if (paper[i]) out[i] = 0.5 * E[i] + 0.62 * far(E, i);
    return out;
  };
  return { sky: gather(sky0, 0.5), lamp: gather(lamp0, 0), ao };
}

function fromLamp(bvh, o, N, L, isPaper) {
  let sum = 0;
  const S = 12;
  for (let s = 0; s < S; s++) {
    // points over the lantern's own ball, so its shadows are soft
    const y = 1 - (2 * (s + 0.5)) / S, r = Math.sqrt(1 - y * y), a = s * 2.399963;
    const p = [L.pos[0] + L.size * r * Math.cos(a), L.pos[1] + L.size * y, L.pos[2] + L.size * r * Math.sin(a)];
    const v = [p[0] - o[0], p[1] - o[1], p[2] - o[2]], len = Math.hypot(...v);
    if (len > L.reach) continue;
    const c = (v[0] * N[0] + v[1] * N[1] + v[2] * N[2]) / len;
    if (c <= 0) continue;
    const open = bvh.open(o, v.map((x) => x / len), len - 0.02, L.skip);
    if (open) sum += (open * c * L.power * (1 - (len / L.reach) ** 4) ** 2) / (0.35 + len ** 1.6);
  }
  return (sum / S) * (isPaper ? 1.15 : 1);
}

// each paper vertex's partner on the other face of its panel
function facing(geo, paper, from) {
  const cells = new Map(), twin = new Int32Array(paper.length).map((_, i) => i), { pos, nor } = geo;
  const key = (x, y, z) => `${Math.round(x * 20)},${Math.round(y * 20)},${Math.round(z * 20)}`;
  for (let i = 0; i < paper.length; i++) if (paper[i]) {
    const k = key(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push(i);
  }
  for (let i = from; i < paper.length; i++) if (paper[i]) {
    const q = [0, 1, 2].map((k) => pos[i * 3 + k] - nor[i * 3 + k] * 0.05);
    let best = 0.12;
    for (let c = 0; c < 27; c++) {
      const at = cells.get(key(q[0] + ((c % 3) - 1) * 0.05, q[1] + ((Math.floor(c / 3) % 3) - 1) * 0.05, q[2] + (Math.floor(c / 9) - 1) * 0.05));
      for (const j of at || []) {
        if (nor[i * 3] * nor[j * 3] + nor[i * 3 + 1] * nor[j * 3 + 1] + nor[i * 3 + 2] * nor[j * 3 + 2] > -0.9) continue;
        const e = Math.hypot(pos[j * 3] - q[0], pos[j * 3 + 1] - q[1], pos[j * 3 + 2] - q[2]);
        if (e < best) { best = e; twin[i] = j; }
      }
    }
  }
  return twin;
}

function basis([x, y, z]) {
  const s = z >= 0 ? 1 : -1, a = -1 / (s + z), b = x * y * a;
  return [[1 + s * x * x * a, s * b, -s * x], [b, s + y * y * a, -y]];
}

if (!isMainThread && workerData?.out) { trace(workerData); parentPort.postMessage('done'); }
