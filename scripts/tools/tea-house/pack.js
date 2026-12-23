// The world as one small file (src/scripts/home/scene/baked/*.bin); src/scripts/home/scene/unpack.js reads it back.
//   deflate-raw of: u32 head length, the head as JSON { n, idx, sets: [{ name, scale, start, ink, count }], back }, then
//   the streams one after another: x y z (16 bits, as the zigzagged step from the vertex back[k] places before, all low
//   bytes then all high ones), then a byte each, stepped the same way: shading normal (octahedral, 2), outline normal
//   less that one (2), material, flags, sway, sky, lamp; then the indices, each as how far it is below the next new
//   vertex (low bytes, high bytes). A set draws from start: its first ink indices wear the outline.
import { deflateRawSync } from 'node:zlib';
import { MATERIALS, PATTERNS } from '../../../src/scripts/home/scene/materials.js';

const oct = ([x, y, z]) => {
  const l = Math.abs(x) + Math.abs(y) + Math.abs(z);
  let a = x / l, b = y / l;
  if (z < 0) [a, b] = [(1 - Math.abs(b)) * (a < 0 ? -1 : 1), (1 - Math.abs(a)) * (b < 0 ? -1 : 1)];
  return [Math.round(a * 31) + 32, Math.round(b * 31) + 32];
};
const INDOORS = 22;          // eyes grow used to a room: what little sky comes in is kept on this curve, so it fills the steps
export const LAMP_MAX = 4;   // the brightest a lamp's light is kept (the shaders square it back)
const root = (v, steps) => Math.max(0, Math.min(steps, Math.round(Math.sqrt(Math.max(0, v)) * steps)));
// which of a vertex's flags its pattern reads (shaders/world.glsl): wood runs along its grain, and boards and stones differ
const FLAGS = MATERIALS.map(([, { flat, pat }]) => (flat ? 0 : PATTERNS[pat] === 'wood' ? 31 : PATTERNS[pat] === 'stone' ? 28 : 16));
const small = (bytes) => deflateRawSync(Uint8Array.from(bytes), { level: 9, memLevel: 9 }).length;

// geo and its light, from vertex from on; near things to 2 mm, a set that reaches out of the garden to 5
export function pack(geo, lit, from = 0) {
  const sets = new Map();
  for (const t of geo.tris) if (t.a >= from) {
    if (!sets.has(t.set)) sets.set(t.set, [[], []]);
    sets.get(t.set)[t.ink ? 0 : 1].push(t);
  }
  const cols = Array.from({ length: 12 }, () => []), seen = new Map(), idx = [], head = { n: 0, idx: 0, sets: [], back: [] };
  for (const [name, [inked, plain]] of [...sets].sort(([a], [b]) => (a < b ? -1 : 1))) {
    let reach = 0;
    for (const t of [...inked, ...plain]) for (const i of [t.a, t.b, t.c]) for (let k = 0; k < 3; k++) reach = Math.max(reach, Math.abs(geo.pos[i * 3 + k]));
    const scale = reach > 60 ? 0.0055 : 0.002, start = idx.length;
    if (reach / scale > 32000) throw new Error(`${name || 'main'} reaches ${reach} m, too far for its scale`);
    const put = (i, ink) => {
      const flat = MATERIALS[geo.mat[i]][1].flat;
      // the dark of a corner is worked into both lights: only what is close by, so a room keeps its own level
      const dark = Math.min(1, 0.35 + 0.65 * lit.ao[i] ** 0.8);
      const n = flat ? [32, 32] : oct(geo.nor.slice(i * 3, i * 3 + 3)), h = oct(geo.hull.slice(i * 3, i * 3 + 3));
      const row = [...[0, 1, 2].map((k) => Math.round(geo.pos[i * 3 + k] / scale)), ...n, ...(ink ? [h[0] - n[0], h[1] - n[1]] : [0, 0]),
        geo.mat[i], geo.flags[i] & FLAGS[geo.mat[i]], Math.round(geo.sway[i] * 63), ...(flat ? [0, 0] : [root((geo.flags[i] & 16 ? 1 - Math.exp(-INDOORS * lit.sky[i]) : lit.sky[i]) * dark, 63), root((lit.lamp[i] * dark) / LAMP_MAX, 95)])];
      const key = `${scale}|${row.join()}`;
      if (!seen.has(key)) { seen.set(key, seen.size); row.forEach((v, c) => cols[c].push(v)); }
      idx.push(seen.get(key));
    };
    for (const t of inked) for (const i of [t.a, t.b, t.c]) put(i, true);
    const ink = idx.length - start;
    for (const t of plain) for (const i of [t.a, t.b, t.c]) put(i, false);
    head.sets.push({ name, scale, start, ink, count: idx.length - start });
  }
  head.n = seen.size; head.idx = idx.length;
  if (head.n > 65535) throw new Error(`${head.n} vertices: more than an index can name; loosen a tess`);

  const zig = (d) => { d = (d << 16) >> 16; return d < 0 ? -2 * d - 1 : 2 * d; }, streams = [];
  cols.forEach((col, c) => {
    let best;
    for (const back of [1, 2, 3, 4]) {
      const z = col.map((v, i) => zig(v - (i >= back ? col[i - back] : 0)));
      const bytes = c < 3 ? [...z.map((v) => v & 255), ...z.map((v) => v >> 8)] : z.map((v) => v & 255), size = small(bytes);
      if (!best || size < best.size) best = { bytes, size, back };
    }
    head.back.push(best.back); streams.push(best.bytes);
  });
  let next = 0;
  const below = idx.map((v) => { const d = next - v; if (!d) next++; return d; });
  streams.push(below.map((v) => v & 255), below.map((v) => v >> 8));
  const h = Buffer.from(JSON.stringify(head)), len = Buffer.alloc(4);
  len.writeUInt32LE(h.length);
  return { bin: deflateRawSync(Buffer.concat([len, h, ...streams.map((s) => Uint8Array.from(s))]), { level: 9, memLevel: 9 }), head, sizes: streams.map((s) => (small(s) / 1024).toFixed(1)).join(' ') };
}
