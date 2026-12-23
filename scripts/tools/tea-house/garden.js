// The garden and the court: the ground, the stepping stones, the pond's rocks, every trunk, the stone lanterns, the
// torii at the garden's mouth, the walled court on the west (what the ledger's window looks out on), the neighbours'
// roofs beyond it, the hills and the mountain. What grows on them is the browser's (foliage.js, from plants.js).
import { BoxGeometry, BufferGeometry, ConeGeometry, CylinderGeometry, Float32BufferAttribute, IcosahedronGeometry, PlaneGeometry, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { LANTERNS, POND, STONES, TREES, crownOf } from '../../../src/scripts/home/scene/plants.js';
import { hill, HILLS } from './hills.js';
import { twig } from './interior.js';
import { M, group, merge, part, rng, tag } from './kit.js';

const box = (w, h, d, x, y, z, rot) => ({ geo: new BoxGeometry(w, h, d), pos: [x, y, z], rot });

export function buildGarden() {
  return group(ground(), stones(), pond(), ...TREES.map(trunk), ...LANTERNS.map(lantern), torii(), ...court(), ...neighbours(), ...far());
}

// one sheet, finer round the house and wherever a lamp stands; the path, the pond and the grass are the shader's
function ground() {
  const geo = new PlaneGeometry(144, 144, 12, 12);
  const near = (x, z) => {
    const lamp = Math.min(...LANTERNS.map(([a, b]) => Math.hypot(x - a, z - b)));
    const d = Math.hypot(Math.max(0, Math.abs(x) - 7), Math.max(0, Math.abs(z) - 6));
    return Math.min(0.4 + 0.3 * lamp, 0.55 + 0.36 * d);
  };
  return tag(part(geo, M.grass, [0, -0.02, 4], [-Math.PI / 2, 0, 0], 0), { tess: (x, y, z) => Math.max(0.62, near(x, z)), set: 'ground', tint: 0 });
}

// a flat stone with an uneven outline and a worn edge, its top at y 0.13 (winter/caps.js lays its snow there)
function slab(R, h, seed, n = 12) {
  const r = rng(seed), out = Array.from({ length: n }, (_, i) => R * (1 + 0.16 * r() + 0.05 * Math.sin(2 * i)));
  const pos = [], idx = [];
  [[1, 0], [1.03, h * 0.62], [0.9, h]].forEach(([k, y]) => out.forEach((q, i) => { const a = (i / n) * Math.PI * 2; pos.push(Math.cos(a) * q * k, y, Math.sin(a) * q * k); }));
  pos.push(0, h, 0);
  for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; idx.push(a, a + n, b, b, a + n, b + n); }
  for (let i = 0; i < n; i++) idx.push(2 * n + i, 3 * n, 2 * n + (i + 1) % n);
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  const f = g.toNonIndexed();              // cut stone: flat faces, its top one of them
  f.computeVertexNormals();
  return f;
}
const stones = () => tag(merge(STONES.map(([x, z], i) => ({ geo: slab(0.56, 0.13, 20 + i), pos: [x, 0, z], rot: [0, i * 0.4, 0] })), M.stone), { tess: 1 });

export function rock(r, seed, squash = 0.7) {
  const g = new IcosahedronGeometry(r, 1), p = g.attributes.position, v = new Vector3(), q = rng(seed), k = [q() * 6, q() * 6, q() * 6];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = 1 + 0.17 * Math.sin(v.x * 4 / r * 0.6 + k[0]) + 0.14 * Math.sin(v.z * 5 / r * 0.6 + k[1]) + 0.08 * Math.sin(v.y * 7 / r * 0.5 + k[2]);
    p.setXYZ(i, v.x * n, v.y * n * squash, v.z * n);
  }
  g.computeVertexNormals();
  return g;
}

// rocks round the water, bigger at the back, and a few lily pads on it; none of it in winter (the fir stands there)
function pond() {
  const r = rng(5), { x, z, rx, rz } = POND, rocks = [], dark = [], pads = [];
  for (let i = 0; i < 21; i++) {
    const a = (i / 21) * Math.PI * 2 + (r() - 0.5) * 0.14, back = 0.5 - 0.5 * Math.sin(a), R = 0.2 + 0.12 * r() + 0.13 * back * r();
    (i % 4 === 1 ? dark : rocks).push({ geo: rock(R, 40 + i), pos: [x + Math.cos(a) * (rx + 0.1), 0.03, z + Math.sin(a) * (rz + 0.1)], rot: [0, r() * 6, 0] });
  }
  for (const [px, pz, R, ry] of [[-0.95, -0.9, 0.24, 0.4], [-0.55, -1.25, 0.17, 2], [-1.15, -0.4, 0.15, 4], [0.85, 0.9, 0.2, 1.1], [1.08, 0.45, 0.13, 3]]) {
    pads.push({ geo: new CylinderGeometry(R, R, 0.012, 14, 1, false, 0.25, 5.8), pos: [x + px, 0.045, z + pz], rot: [0, ry, 0] });
  }
  return tag(group(merge(rocks, M.stone), merge(dark, M.stoneDark), merge(pads, M.leaf, 0),
    part(new SphereGeometry(0.055, 8, 6), M.petal, [x - 0.93, 0.09, z - 0.92], null, 0)), { set: 'pond' });
}

// a trunk that leans and forks, a bough under each ball of its crown
function trunk(tree, t) {
  const [x, z, s] = tree, r = rng(60 + t), crown = crownOf(tree), lean = [(r() - 0.5) * 0.5 * s, (r() - 0.5) * 0.4 * s];
  const fork = [x + lean[0], 2.0 * s, z + lean[1]], items = [];
  const limb = (pts, r0, r1, seg, round) => {
    const g = twig(pts, 1, seg, round), p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const u = Math.floor(i / (round + 1)) / seg, R = r0 + (r1 - r0) * u ** 0.8;
      p.setXYZ(i, p.getX(i) - n.getX(i) * (1 - R), p.getY(i) - n.getY(i) * (1 - R), p.getZ(i) - n.getZ(i) * (1 - R));
    }
    items.push({ geo: g });
  };
  limb([[x, -0.1, z], [x + lean[0] * 0.1, 0.55 * s, z], [x + lean[0] * 0.9, 1.3 * s, z + lean[1] * 0.5], fork], 0.4 * s, 0.24 * s, 8, 9);
  crown.forEach(([cx, cy, cz, R], i) => {
    if (i > 2 && t > 1) return;
    const mid = [(fork[0] + cx) / 2 + (r() - 0.5) * 0.3 * s, fork[1] + (cy - fork[1]) * 0.45, (fork[2] + cz) / 2 + (r() - 0.5) * 0.3 * s];
    limb([[fork[0], fork[1] - 0.12 * s, fork[2]], mid, [cx, cy - R * 0.1, cz]], (i ? 0.15 : 0.21) * s, 0.05 * s, 6, 6);
  });
  return tag(merge(items, M.trunk), { sway: (px, py) => Math.max(0, py / s - 1.6) * 0.16 });
}

function lantern([x, z, s]) {
  const at = (geo, y, rot) => ({ geo, pos: [x, y * s, z], rot }), q = [0, Math.PI / 4, 0];
  return group(
    merge([
      at(new CylinderGeometry(0.36 * s, 0.42 * s, 0.16 * s, 6), 0.08), at(new CylinderGeometry(0.17 * s, 0.24 * s, 0.68 * s, 10), 0.5),
      at(new CylinderGeometry(0.44 * s, 0.26 * s, 0.14 * s, 6), 0.87), at(new ConeGeometry(0.72 * s, 0.42 * s, 4), 1.6, q), at(new SphereGeometry(0.085 * s, 9, 7), 1.83),
    ], M.stone),
    merge([at(new TorusGeometry(0.185 * s, 0.03 * s, 5, 12), 0.5, [Math.PI / 2, 0, 0])], M.stoneDark, 0),
    // the box: a frame round its paper windows (lamps.js)
    merge([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => box(0.12 * s, 0.46 * s, 0.12 * s, x + a * 0.29 * s, 1.17 * s, z + b * 0.29 * s))
      .concat([box(0.7 * s, 0.08 * s, 0.7 * s, x, 0.965 * s, z), box(0.72 * s, 0.08 * s, 0.72 * s, x, 1.375 * s, z)]), M.stone));
}

// the gate at the garden's mouth: two leaning posts on dark feet, the tie beam, the tablet, the long lintel under its cap
function torii() {
  const z = 22, post = (s) => ({ geo: new CylinderGeometry(0.21, 0.27, 4.6, 14), pos: [s * 2.4, 2.3, z], rot: [0, 0, s * 0.02] });
  return group(
    tag(merge([post(-1), post(1), box(6.2, 0.32, 0.3, 0, 3.75, z), box(0.42, 0.62, 0.2, 0, 4.25, z), box(6.7, 0.24, 0.44, 0, 4.66, z)], M.verm), { tess: 1.5 }),
    tag(merge([box(7.3, 0.22, 0.6, 0, 4.92, z), ...[-1, 1].map((s) => box(0.62, 0.2, 0.6, s * 3.86, 5.0, z, [0, 0, s * 0.3]))], M.roofRidge), { tess: 1.5 }),
    merge([-1, 1].map((s) => ({ geo: new CylinderGeometry(0.3, 0.33, 0.5, 14), pos: [s * 2.42, 0.25, z] })), M.iron),
    merge([-1, 1].map((s) => box(0.1, 0.16, 0.36, s * 2.8, 3.75, z)), M.verm, 0));
}

function court() {
  const wallH = 2.7, wx = -20.5, gx = wx + 0.62, cream = [], roof = [], foot = [];
  for (let z = -20; z <= 20; z += 4) {
    cream.push(box(0.34, wallH, 4.0, wx, wallH / 2, z)); roof.push(box(0.72, 0.2, 4.06, wx, wallH + 0.1, z), box(0.62, 0.16, 0.24, wx, wallH + 0.28, z - 1.9));
    foot.push(box(0.4, 0.5, 4.0, wx, 0.25, z));
  }
  for (let i = 0; i < 4; i++) for (const z of [-22, 22]) {           // returns, so the court reads as enclosed
    cream.push(box(4.0, wallH, 0.34, wx + 2 + i * 4, wallH / 2, z)); roof.push(box(4.06, 0.2, 0.72, wx + 2 + i * 4, wallH + 0.1, z));
    foot.push(box(4.0, 0.5, 0.4, wx + 2 + i * 4, 0.25, z));
  }
  return [
    tag(merge(cream, M.cream, 0), { tess: 2.1, tint: 0 }), tag(merge(roof, M.roofRidge), { tess: 4.5 }), tag(merge(foot, M.stone, 0), { tess: 2.1 }),
    // the court's gate stands clear of the wall's face
    merge([box(0.5, 3.3, 0.5, gx, 1.65, -9.6), box(0.5, 3.3, 0.5, gx, 1.65, -6.4), box(0.62, 0.3, 3.9, gx, 3.35, -8.0)], M.beam),
    tag(part(new BoxGeometry(0.12, 2.9, 2.8), M.wood, [wx + 0.3, 1.45, -8]), { tess: 1.5 }),
  ];
}

export const NEIGHBOURS = [[-48, -16, 8.0, 3.4, 0.5], [-56, 8, 9.5, 4.0, -0.35], [-44, 26, 7.0, 3.0, 0.2],
  [-68, -4, 11.0, 4.6, 0.15], [-62, -34, 8.5, 3.6, -0.5], [-52, 44, 8.0, 3.4, 0.4]];
function neighbours() {
  const cream = [], roof = [], ridge = [], win = [];
  for (const [x, z, w, h, ry] of NEIGHBOURS) {
    cream.push(box(w, h, w * 0.7, x, h / 2, z, [0, ry, 0]));
    // a solid four-sided hip, so the roof never gaps at the ridge
    roof.push({ geo: new ConeGeometry(w * 0.86, w * 0.52, 4), pos: [x, h + w * 0.25, z], rot: [0, ry + Math.PI / 4, 0] });
    ridge.push(box(w * 0.3, 0.3, 0.46, x, h + w * 0.5, z, [0, ry, 0]));
    for (const u of [-0.22, 0.22]) win.push(box(0.1, h * 0.36, w * 0.2, x + Math.cos(ry) * w * 0.5 + Math.sin(ry) * u * w, h * 0.52, z - Math.sin(ry) * w * 0.5 + Math.cos(ry) * u * w, [0, ry, 0]));
  }
  return [merge(cream, M.cream, 0), merge(roof, M.roof), merge(ridge, M.roofRidge), merge(win, M.lampPaper, 0)].map((g) => tag(g, { set: 'far' }));
}

function far() {
  const out = HILLS.map(([x, z, w, h, mat, seed]) => part(hill(w, h, seed), M[mat], [x, 0, z], null, 0));
  // the mountain, right of the roof as the garden sees it, snow on its shoulders
  const [mx, mz, mw, mh] = [59, -150, 74, 50], side = (u) => (1 - u) ** 1.65, tri = (rows) => {
    const pos = [], idx = [], n = rows[0].length;
    rows.forEach((row) => row.forEach((p) => pos.push(p[0], p[1], 0)));
    for (let i = 0; i < n - 1; i++) idx.push(i, i + n, i + 1, i + 1, i + n, i + n + 1);
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  };
  const xs = Array.from({ length: 41 }, (_, i) => i / 20 - 1), top = (u) => mh * Math.min(0.94 + 0.012 * Math.sin(u * 90), side(Math.max(0, Math.abs(u) - 0.045)));
  out.push(part(tri([xs.map((u) => [u * mw, top(u)]), xs.map((u) => [u * mw, -1])]), M.ridge, [mx, 0, mz], null, 0));
  const caps = Array.from({ length: 41 }, (_, i) => (i / 20 - 1) * 0.29), low = (u, i) => Math.min(top(u), mh * (0.62 + 0.075 * ((i % 2) * 2 - 1) * (0.6 + 0.4 * Math.sin(i * 2.1))));
  out.push(part(tri([caps.map((u) => [u * mw, top(u) + 0.05]), caps.map((u, i) => [u * mw, low(u, i)])]), M.peak, [mx, 0, mz + 0.4], null, 0));
  return out.map((g) => tag(g, { set: 'far', tint: 0 }));
}
