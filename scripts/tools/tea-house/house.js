// The tea house: the raised floor with its sunken genkan and the shoes left there, tatami, plaster walls, the shoji as
// real sliding windows (some slid open to the garden), posts and beams, a battened wooden ceiling, one hipped roof with
// its tiled hips and rafters, and the short curtain over the bay. The tatami's mats and borders, the grain and the
// tiles are drawn by the shader (materials.js pat); winter/caps.js lays its snow on these same planes.
import { BoxGeometry, BufferGeometry, CylinderGeometry, Float32BufferAttribute, PlaneGeometry, SphereGeometry } from 'three';
import { M, group, merge, part, tag } from './kit.js';

const W = 6.4, D = 5.2, H = 3.1;
const box = (w, h, d, x, y, z, rot) => ({ geo: new BoxGeometry(w, h, d), pos: [x, y, z], rot });
const QUARTER = [0, Math.PI / 2, 0];

export function buildHouse() {
  return group(...floors(), ...genkan(), ...walls(), ...shoji(), ...frame(), ...ceiling(), ...roof(), noren());
}

const PX = W + 0.6, PZ = D + 0.7;            // the platform's half extents
const GX = 2.4, GZ = 3.3;                    // the genkan's mouth: |x| < GX, z > GZ

function floors() {
  const TX = W - 0.1, TZ = D - 0.1;
  return [
    tag(merge([
      box(PX - GX, 0.5, PZ * 2, -(GX + PX) / 2, 0.05, 0), box(PX - GX, 0.5, PZ * 2, (GX + PX) / 2, 0.05, 0),
      box(GX * 2, 0.5, PZ + GZ, 0, 0.05, (GZ - PZ) / 2),
    ], M.plank), { tess: 1.1 }),
    tag(merge([
      box(TX - GX, 0.06, TZ * 2, -(GX + TX) / 2, 0.33, 0), box(TX - GX, 0.06, TZ * 2, (GX + TX) / 2, 0.33, 0),
      box(GX * 2, 0.06, TZ + GZ, 0, 0.33, (GZ - TZ) / 2),
    ], M.tatami, 0), { tess: 0.5, tint: 0 }),
  ];
}

function genkan() {
  const shoe = (x, z, ry) => {
    const s = group(
      part(new BoxGeometry(0.2, 0.05, 0.52), M.woodDark, [0, 0.125, 0], null, 0),
      part(new BoxGeometry(0.21, 0.13, 0.3), M.cushion, [0, 0.19, -0.1]),
      part(new BoxGeometry(0.12, 0.02, 0.16), M.paper, [0, 0.262, -0.13], null, 0));
    s.position.set(x, 0, z); s.rotation.y = ry;
    return s;
  };
  return [
    tag(part(new BoxGeometry(GX * 2, 0.1, PZ - GZ), M.tataki, [0, 0.05, (GZ + PZ) / 2], null, 0), { tess: 0.45 }),
    // the step you sit on to unlace, and the flat stone before it
    tag(merge([
      box(GX * 2 + 0.3, 0.42, 0.26, 0, 0.21, GZ), box(0.26, 0.42, PZ - GZ, -GX - 0.02, 0.21, (GZ + PZ) / 2),
      box(0.26, 0.42, PZ - GZ, GX + 0.02, 0.21, (GZ + PZ) / 2),
    ], M.beam), { tess: 0.9 }),
    tag(part(new BoxGeometry(1.5, 0.12, 0.5), M.stone, [0.2, 0.14, 3.72]), { tess: 0.6 }),
    shoe(-1.46, 4.42, 0.12), shoe(-1.10, 4.48, -0.08),
    // the shoe cabinet, with two sliding doors and a small green thing on top
    merge([box(0.92, 0.86, 0.42, 1.72, 0.53, 4.5), box(1.02, 0.08, 0.5, 1.72, 1.0, 4.5)], M.wood),
    merge([box(0.4, 0.62, 0.02, 1.5, 0.53, 4.72), box(0.4, 0.62, 0.02, 1.94, 0.53, 4.72)], M.paper, 0),
    merge([
      ...[1.31, 1.5, 1.69, 1.75, 1.94, 2.13].map((x) => box(0.025, 0.66, 0.03, x, 0.53, 4.73)),
      ...[0.21, 0.42, 0.64, 0.85].map((y) => box(0.86, 0.025, 0.03, 1.72, y, 4.73)),
    ], M.woodDark, 0),
    part(new CylinderGeometry(0.15, 0.11, 0.2, 12), M.glaze, [1.72, 1.14, 4.5]),
    part(new CylinderGeometry(0.02, 0.03, 0.2, 5), M.trunk, [1.72, 1.3, 4.5], null, 0),
  ];
}

function walls() {
  return [
    tag(merge([
      box(W * 2, 1.5, 0.18, 0, 1.05, -D), box(D * 2, 1.5, 0.18, -W, 1.05, 0, QUARTER),
      box(3.55, 1.5, 0.18, W, 1.05, -3.425, QUARTER), box(3.55, 1.5, 0.18, W, 1.05, 3.425, QUARTER),
      // nothing above the alcove's opening: the otoshigake and the frieze already close it
    ], M.wall), { tess: 0.55, tint: 0 }),
    // the board that runs round the foot of the walls
    tag(merge([
      box(W * 2 - 0.2, 0.13, 0.06, 0, 0.425, -D + 0.11), box(D * 2 - 0.2, 0.13, 0.06, -W + 0.11, 0.425, 0, QUARTER),
      box(3.3, 0.13, 0.06, W - 0.11, 0.425, -3.43, QUARTER), box(3.3, 0.13, 0.06, W - 0.11, 0.425, 3.43, QUARTER),
    ], M.woodDark, 0), { tess: 1 }),
  ];
}

// each run is a track of leaves, some slid open to the garden
function shoji() {
  const boards = [], bars = [], rails = [];
  const run = (cx, cy, cz, ry, len, ph, n, open) => {
    const s = Math.sin(ry), c = Math.cos(ry), rot = [0, ry, 0];
    const at = (lx, ly, dz) => [cx + lx * c + dz * s, cy + ly, cz - lx * s + dz * c];
    const bar = (w, h, d, lx, ly, dz) => bars.push({ geo: new BoxGeometry(w, h, d), pos: at(lx, ly, dz), rot });
    const pw = len / n;
    for (let i = 0; i < n; i++) {
      if (open.includes(i)) continue;
      const lx = -len / 2 + pw * (i + 0.5);
      // a leaf beside an opening has been slid into the outer track
      const dz = (open.includes(i + 1) || open.includes(i - 1)) ? 0.075 : -0.045;
      const lw = pw + 0.12;                  // leaves overlap so no daylight slips between them
      boards.push({ geo: new BoxGeometry(lw, ph, 0.04), pos: at(lx, 0, dz), rot });
      // stiles overhang the leaf's edge a hair, so the wood wins the edge instead of z-fighting
      bar(0.09, ph + 0.004, 0.11, lx - lw / 2 + 0.039, 0, dz);
      bar(0.09, ph + 0.004, 0.11, lx + lw / 2 - 0.039, 0, dz);
      const cols = Math.max(2, Math.round(lw / 0.5)), rows = Math.max(2, Math.round(ph / 0.45));
      for (let j = 1; j < cols; j++) bar(0.035, ph, 0.08, lx - lw / 2 + j * (lw / cols), 0, dz);
      for (let k = 1; k < rows; k++) bar(lw + 0.012, 0.035, 0.084, lx, -ph / 2 + k * (ph / rows), dz);
    }
    rails.push({ geo: new BoxGeometry(len, 0.17, 0.3), pos: at(0, ph / 2 + 0.085, 0), rot });
    rails.push({ geo: new BoxGeometry(len, 0.15, 0.3), pos: at(0, -ph / 2 - 0.075, 0), rot });
  };
  run(0, 2.55, -D, 0, W * 2, 1.5, 6, [1, 4]);                    // back wall: two windows open
  run(-W, 2.55, 0, Math.PI / 2, D * 2, 1.5, 5, [1, 3]);          // left wall: two open
  run(W, 2.55, -3.425, Math.PI / 2, 3.4, 1.5, 2, []);            // right wall, flanking the alcove
  run(W, 2.55, 3.425, Math.PI / 2, 3.4, 1.5, 2, []);
  run(-4.4, 1.805, D, 0, 3.6, 2.94, 2, []);                      // front, either side of the open bay
  run(4.4, 1.805, D, 0, 3.6, 2.94, 2, []);
  return [
    tag(merge(boards, M.shoji, 0), { tess: 0.6, tint: 0 }), tag(merge(bars, M.woodDark, 0), { tess: 1.2 }),
    tag(merge(rails, M.beam), { tess: 0.9 }),
  ];
}

function frame() {
  return [
    tag(merge([[-W, -D], [W, -D], [-W, D], [W, D], [-2.4, D], [2.4, D]].map(([x, z]) => box(0.34, H + 0.5, 0.34, x, (H + 0.5) / 2, z)), M.beam), { tess: 0.9 }),
    tag(merge([box(W * 2 + 0.9, 0.4, 0.4, 0, H + 0.55, D), box(W * 2 + 0.9, 0.4, 0.4, 0, H + 0.55, -D)], M.beam), { tess: 0.9 }),
    // the frieze between the shoji and the ceiling
    tag(merge([
      box(W * 2, 0.69, 0.22, 0, 3.645, -D), box(D * 2, 0.69, 0.22, -W, 3.645, 0, QUARTER), box(D * 2, 0.69, 0.22, W, 3.645, 0, QUARTER),
      box(3.6, 0.69, 0.22, -4.4, 3.645, D), box(3.6, 0.69, 0.22, 4.4, 3.645, D),
    ], M.beam, 0), { tess: 0.8 }),
  ];
}

// boards, with thin battens across them
function ceiling() {
  const battens = [];
  for (let z = -4.6; z < 5; z += 0.92) battens.push(box(W * 2 - 0.2, 0.06, 0.07, 0, 3.97, z));
  return [
    tag(part(new BoxGeometry(W * 2 + 1.0, 0.12, D * 2 + 1.0), M.ceil, [0, 4.06, 0], null, 0), { tess: 0.75 }),
    tag(merge(battens, M.woodDark, 0), { tess: 1.3 }),
  ];
}

export const ROOF = { w: W * 2 + 3.2, d: D * 2 + 3.2, h: 3.1, y: H + 0.80 };

function roof() {
  const { w, d, h, y } = ROOF, x = w / 2, z = d / 2, r = x - z;
  const slopes = [[[-x, 0, z], [x, 0, z], [r, h, 0], [-r, h, 0]], [[x, 0, -z], [-x, 0, -z], [-r, h, 0], [r, h, 0]],
    [[-x, 0, -z], [-x, 0, z], [-r, h, 0]], [[x, 0, z], [x, 0, -z], [r, h, 0]]];
  const tri = (faces) => {
    const pos = faces.flatMap((f) => (f.length === 4 ? [f[0], f[1], f[2], f[0], f[2], f[3]] : f)).flat();
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return g;
  };
  // a line of tiles down each hip, its end turned up at the corner
  const hip = (sx, sz) => {
    const a = [sx * r, h, 0], b = [sx * x, 0, sz * z], len = Math.hypot(b[0] - a[0], h, b[2]);
    const geo = new BoxGeometry(0.2, 0.16, len);
    return { geo, pos: [(a[0] + b[0]) / 2, y + h / 2 + 0.05, b[2] / 2], rot: [Math.asin(h / len) * 1, Math.atan2(b[0] - a[0], b[2]), 0, 'YXZ'] };
  };
  const rafters = [];
  for (let i = -9; i <= 9; i++) rafters.push(box(0.09, 0.1, 1.5, i * 0.86, y - 0.05, 6.0));
  return [
    tag(part(tri(slopes), M.roof, [0, y, 0]), { tess: 1.6, tint: 0 }),
    tag(part(tri([[[-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z]]]), M.plank, [0, y - 0.004, 0], null, 0), { tess: 1.6 }),
    tag(merge([[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => hip(a, b)), M.roofRidge), { tess: 1.6 }),
    tag(merge([box(w - d + 0.5, 0.34, 0.6, 0, y + h + 0.04, 0)], M.roofRidge), { tess: 1.6 }),
    // the eave's edge: a dark fascia, and the round ends of the tiles along the front
    tag(merge([
      box(w + 0.04, 0.14, 0.08, 0, y + 0.01, z), box(w + 0.04, 0.14, 0.08, 0, y + 0.01, -z),
      box(d + 0.04, 0.14, 0.08, x, y + 0.01, 0, QUARTER), box(d + 0.04, 0.14, 0.08, -x, y + 0.01, 0, QUARTER),
    ], M.roofRidge), { tess: 1.6 }),
    tag(merge(rafters, M.beam, 0), { tess: 1.6 }),
  ];
}

// the short curtain over the bay, in five strips; it hangs clear of the camera's way in, and moves in the wind
function noren() {
  const top = 3.42, len = 0.5, w = 4.3 / 5;
  const items = Array.from({ length: 5 }, (_, i) => ({ geo: new PlaneGeometry(w - 0.03, len, 4, 3), pos: [(i - 2) * w, top - len / 2, 5.24] }));
  const back = items.map(({ pos }) => ({ geo: new PlaneGeometry(w - 0.03, len, 4, 3), pos: [pos[0], pos[1], pos[2] - 0.012], rot: [0, Math.PI, 0] }));
  const rod = part(new CylinderGeometry(0.022, 0.022, 4.5, 6), M.woodDark, [0, top + 0.01, 5.24], [0, 0, Math.PI / 2], 0);
  const knobs = merge([-2.25, 2.25].map((x) => ({ geo: new SphereGeometry(0.035, 6, 5), pos: [x, top + 0.01, 5.24] })), M.woodDark, 0);
  return tag(group(tag(merge([...items, ...back], M.indigo, 0), { sway: (x, y) => ((top - y) / len) ** 1.5, tint: 0 }), rod, knobs), { set: 'noren' });
}
