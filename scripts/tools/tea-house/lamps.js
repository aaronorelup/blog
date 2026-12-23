// What lights the night, the way a tea house is lit: an andon (a paper floor lantern) by the writing desk, a chochin
// (a round paper one) in the middle of the room, a candle in the tokonoma, the two stone lanterns of the garden. Each
// is a glowing paper shade, and an entry of LAMPS that light.js throws its light from: pos, power, reach (m), and the
// size of the ball it shines from (the wider, the softer its shadows). hang: with a glow drawn round it (glows.js).
import { BoxGeometry, ConeGeometry, CylinderGeometry, PlaneGeometry, SphereGeometry, TorusGeometry } from 'three';
import { LANTERNS } from '../../../src/scripts/home/scene/plants.js';
import { M, group, merge, part, tag } from './kit.js';

export const LAMPS = [
  { pos: [-5.42, 1.12, 4.26], power: 3.4, reach: 12, size: 0.3 },          // the andon, at the head of its paper
  { pos: [0, 3.05, 0], power: 4.6, reach: 26, size: 0.45 },                // the chochin
  { pos: [6.78, 1.2, 1.15], power: 1.0, reach: 6, size: 0.05 },            // the candle
  ...LANTERNS.flatMap(([x, z, s]) => [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([dx, dz]) => (
    { pos: [x + dx * 0.46 * s, 1.15 * s, z + dz * 0.46 * s], power: 0.85, reach: 8, size: 0.12 }))),
];

export function buildLamps() {
  return group(tag(andon(-5.42, 0.36, 4.26), { set: 'andon' }), chochin(0, 3.05, 0), candle(6.9, 0.54, 1.15), ...LANTERNS.map(windows));
}

// four thin posts, paper on every side behind a light lattice, a lid with a handle
function andon(x, y, z) {
  const w = 0.44, h = 0.8, foot = 0.16;
  const post = (px, pz) => ({ geo: new BoxGeometry(0.045, h + foot + 0.06, 0.045), pos: [px * w / 2, (h + foot + 0.06) / 2, pz * w / 2] });
  const bar = (py, q) => [-1, 1].flatMap((s) => [
    { geo: new BoxGeometry(w, q, 0.02), pos: [0, py, s * (w / 2 - 0.012)] }, { geo: new BoxGeometry(0.02, q, w), pos: [s * (w / 2 - 0.012), py, 0] }]);
  const g = group(
    part(new BoxGeometry(w - 0.06, h, w - 0.06), M.lampPaper, [0, foot + h / 2, 0], null, 0),
    merge([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => post(a, b)), M.woodDark),
    merge([...bar(foot + h * 0.36, 0.016), ...bar(foot + h * 0.68, 0.016),
      ...[-1, 1].flatMap((s) => [{ geo: new BoxGeometry(0.016, h, 0.02), pos: [0, foot + h / 2, s * (w / 2 - 0.012)] },
        { geo: new BoxGeometry(0.02, h, 0.016), pos: [s * (w / 2 - 0.012), foot + h / 2, 0] }])], M.woodDark, 0),
    merge([
      { geo: new BoxGeometry(w + 0.12, 0.05, w + 0.12), pos: [0, 0.045, 0] }, { geo: new BoxGeometry(w + 0.05, 0.05, w + 0.05), pos: [0, foot, 0] },
      { geo: new BoxGeometry(w + 0.08, 0.05, w + 0.08), pos: [0, foot + h + 0.02, 0] },
    ], M.woodDark),
    part(new TorusGeometry(0.15, 0.014, 5, 12, Math.PI), M.woodDark, [0, foot + h + 0.04, 0], null, 0));
  g.position.set(x, y, z);
  return g;
}

// ribbed paper between two black rings, and its tassel
function chochin(x, y, z) {
  const ribs = [], R = 0.33, n = 9;
  const body = new SphereGeometry(R, 18, 18);
  const p = body.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / R, k = 0.965 + 0.035 * Math.cos(t * Math.PI * n);
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * 0.92, p.getZ(i) * k);
  }
  body.computeVertexNormals();
  for (const s of [-1, 1]) ribs.push({ geo: new CylinderGeometry(0.145, 0.145, 0.06, 14), pos: [0, s * 0.29, 0] });
  const g = group(part(body, M.lampPaper, null, null, 0), merge(ribs, M.woodDark),
    part(new CylinderGeometry(0.01, 0.01, 0.62, 4), M.woodDark, [0, 0.61, 0], null, 0),
    merge([{ geo: new CylinderGeometry(0.012, 0.012, 0.1, 4), pos: [0, -0.36, 0] }, { geo: new ConeGeometry(0.035, 0.16, 6), pos: [0, -0.46, 0] }], M.verm, 0));
  g.position.set(x, y, z);
  return g;
}

function candle(x, y, z) {
  const g = group(part(new CylinderGeometry(0.15, 0.19, 0.05, 12), M.iron, [0, 0.03, 0]),
    part(new CylinderGeometry(0.035, 0.04, 0.34, 8), M.porcelain, [0, 0.22, 0], null, 0), part(new ConeGeometry(0.042, 0.15, 8), M.flame, [0, 0.47, 0], null, 0));
  g.position.set(x, y, z);
  return g;
}

// the garden's lanterns glow through a paper window on each face of their box (garden.js)
function windows([x, z, s]) {
  const y = 1.15 * s, d = 0.355 * s, geo = () => new PlaneGeometry(0.42 * s, 0.3 * s);
  return merge([
    { geo: geo(), pos: [x, y, z + d] }, { geo: geo(), pos: [x, y, z - d], rot: [0, Math.PI, 0] },
    { geo: geo(), pos: [x + d, y, z], rot: [0, Math.PI / 2, 0] }, { geo: geo(), pos: [x - d, y, z], rot: [0, -Math.PI / 2, 0] },
  ], M.lampPaper, 0);
}
