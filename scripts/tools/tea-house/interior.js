// Inside the tea house: the low tea table laid for two with its iron kettle, the cat asleep on the near cushion, the
// tokonoma cut into the right-hand wall with its hanging painting and a cut branch, the writing desk (the ledger), a low
// bookcase under the back windows, and the bonsai. Leaves and blossom are grown in the browser (plants.js POTS, SPRAYS).
import {
  BoxGeometry, CatmullRomCurve3, CircleGeometry, ConeGeometry, CylinderGeometry, LatheGeometry,
  SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from 'three';
import { M, group, merge, part, tag } from './kit.js';

const box = (w, h, d, x, y, z, rot) => ({ geo: new BoxGeometry(w, h, d), pos: [x, y, z], rot });
const lathe = (pts, seg = 14) => new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), seg);
const flat = [-Math.PI / 2, 0, 0];
export const twig = (pts, r, seg = 8, round = 5) => new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), seg, r, round, false);

export function buildInterior() {
  return group(teaTable(), cushions(), cat(), tokonoma(), desk(), bookcase(), bonsai(), tallVase());
}

function teaTable() {
  const cup = (x, z, mat, ry = 0) => group(
    part(lathe([[0, 0], [0.075, 0], [0.082, 0.025], [0.12, 0.09], [0.128, 0.17], [0.112, 0.168], [0.1, 0.1]], 14), mat, [x, 0.822, z], [0, ry, 0]),
    part(new CircleGeometry(0.112, 14), M.tea, [x, 0.972, z], flat, 0));
  const dango = (x, z, ry) => {
    const g = group(...[M.petal, M.porcelain, M.leaf].map((m, i) => part(new SphereGeometry(0.052, 9, 7), m, [0, 0, i * 0.092 - 0.09])),
      part(new CylinderGeometry(0.008, 0.008, 0.42, 4), M.wood, [0, 0, 0.05], [Math.PI / 2, 0, 0], 0));
    g.position.set(x, 0.885, z); g.rotation.y = ry;
    return g;
  };
  const g = group(
    tag(part(new BoxGeometry(2.5, 0.16, 1.7), M.wood, [0, 0.72, 0]), { tess: 0.45 }),
    tag(merge([box(2.2, 0.1, 0.08, 0, 0.59, 0.66), box(2.2, 0.1, 0.08, 0, 0.59, -0.66), box(0.08, 0.1, 1.3, 1.05, 0.59, 0), box(0.08, 0.1, 1.3, -1.05, 0.59, 0)], M.woodDark, 0), { tess: 0.8 }),
    merge([[-1.05, -0.65], [1.05, -0.65], [-1.05, 0.65], [1.05, 0.65]].map(([x, z]) => box(0.18, 0.72, 0.18, x, 0.36, z)), M.woodDark),
    tag(part(new BoxGeometry(1.5, 0.02, 1.0), M.cushion, [0.15, 0.81, 0], null, 0), { tess: 0.35 }),
    tag(merge([box(1.5, 0.004, 0.05, 0.15, 0.822, 0.44), box(1.5, 0.004, 0.05, 0.15, 0.822, -0.44)], M.paper, 0), { tess: 0.35 }),
    // the kettle: cast iron, squat, on a wooden trivet
    part(new CylinderGeometry(0.27, 0.27, 0.03, 16), M.woodDark, [0.3, 0.835, 0], null, 0),
    part(lathe([[0, 0], [0.2, 0], [0.285, 0.06], [0.325, 0.17], [0.3, 0.27], [0.2, 0.345], [0.12, 0.36], [0, 0.36]], 18), M.iron, [0.3, 0.85, 0]),
    part(lathe([[0.135, 0], [0.125, 0.03], [0.05, 0.05], [0.03, 0.06], [0.042, 0.09], [0, 0.105]], 14), M.iron, [0.3, 1.205, 0], null, 0),
    part(new TorusGeometry(0.235, 0.02, 6, 18, Math.PI), M.iron, [0.3, 1.16, 0], [0, 0.25, 0]),
    part(twig([[0.27, 0.1, 0], [0.37, 0.16, 0], [0.42, 0.27, 0], [0.5, 0.33, 0]], 0.038, 8, 7), M.iron, [0.3, 0.86, 0], [0, -0.25, 0]),
    cup(-0.62, -0.3, M.glaze), cup(-0.78, 0.22, M.porcelain),
    part(lathe([[0, 0], [0.13, 0], [0.24, 0.03], [0.25, 0.045], [0.13, 0.02], [0, 0.018]], 18), M.porcelain, [-0.12, 0.822, 0.52]),
    dango(-0.17, 0.5, 0.7), dango(-0.06, 0.55, 0.9));
  g.position.set(-4.1, 0.36, -3.3);
  return g;
}

// zabuton: rounded corners, a soft swell and a tuft in the middle, like stuffed cotton
function zabuton(w, t) {
  const n = 12, g = new BoxGeometry(w, t, w, n, 2, n), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / (w / 2), v = p.getZ(i) / (w / 2), q = Math.max(Math.abs(u), Math.abs(v));
    const pinch = 1 - 0.09 * (Math.abs(u) * Math.abs(v)) ** 4 - 0.035 * (1 - Math.min(Math.abs(u), Math.abs(v)) ** 2) * q ** 6;
    const swell = Math.max(0.12, 1 - q ** 5) * (1 - 0.35 * Math.exp(-(u * u + v * v) * 60));
    p.setXYZ(i, p.getX(i) * pinch, p.getY(i) * swell, p.getZ(i) * pinch);
  }
  g.computeVertexNormals();
  return g;
}

function cushions() {
  return group(
    merge([{ geo: zabuton(1.16, 0.24), pos: [-4.1, 0.475, -1.7], rot: [0, 0.2, 0] }, { geo: zabuton(1.16, 0.24), pos: [-4.1, 0.475, -4.35], rot: [0, -0.15, 0] }], M.cushion),
    part(zabuton(1.0, 0.2), M.cushion2, [-2.95, 0.455, 2.3], [0, 0.12, 0]));
}

// curled up asleep on the cushion, facing the visitor, its tail round its paws; the shader breathes it (cat*)
function cat() {
  const blob = (r, sx, sy, sz, x, y, z, rot) => { const geo = new SphereGeometry(r, 14, 10); geo.scale(sx, sy, sz); return { geo, pos: [x, y, z], rot }; };
  const ear = (s) => ({ geo: new ConeGeometry(0.052, 0.09, 4), pos: [0.235 + s * 0.012, 0.29, 0.165 + s * 0.072], rot: [s * 0.32, 0.6, -0.16] });
  const g = group(
    merge([blob(0.29, 1.1, 0.72, 0.92, -0.03, 0.17, -0.02), blob(0.135, 1, 0.86, 1.04, 0.24, 0.185, 0.165), ear(-1), ear(1)], M.catCream),
    merge([blob(0.2, 0.95, 0.5, 0.85, -0.1, 0.275, -0.06), blob(0.075, 0.7, 0.42, 0.75, 0.225, 0.285, 0.11)], M.catOrange, 0),
    part(twig([[-0.3, 0.1, 0.1], [-0.2, 0.08, 0.28], [0.02, 0.07, 0.34], [0.18, 0.07, 0.31]], 0.045, 10, 7), M.catOrange),
    merge([blob(0.052, 1.3, 0.75, 1, 0.33, 0.05, 0.2), blob(0.052, 1.3, 0.75, 1, 0.3, 0.05, 0.08)], M.catCream, 0),
    // two closed eyes and a nose, on the side of the face toward the room
    merge([[-0.045, 0.35], [0.055, 0.31]].map(([dz, dx]) => ({ geo: new TorusGeometry(0.02, 0.0045, 4, 8, Math.PI), pos: [dx + 0.012, 0.2, 0.178 + dz], rot: [Math.PI, Math.PI / 2 - 0.35, 0] })), M.catDark, 0),
    part(new SphereGeometry(0.013, 6, 5), M.nose, [0.372, 0.172, 0.192], null, 0));
  g.position.set(-4.08, 0.545, -1.68);
  g.rotation.y = -0.75;
  g.scale.setScalar(1.12);
  return tag(g, { tint: 0 });
}

// a recess cut into the right-hand wall, centred on it; winter/alcove.js hangs its fir on the head beam and lays snow
// on the painted peaks, so the beam, the painting and the peaks stay where they are
function tokonoma() {
  const aH = 3.3, aW = 1.55, kz = aW / 1.73, aTop = aH - 0.15, aMid = (0.72 + aH - 0.17) / 2, aInner = aTop - 0.42, dy = aMid - 1.80;
  const frame = tag(merge([
    // head, sill and posts share one x-depth and one z-extent so the frame mitres cleanly
    box(0.36, 0.34, aW * 2 + 0.36, 6.26, aH, 0), box(0.36, 0.34, aW * 2 + 0.36, 6.26, 0.55, 0),
    box(0.36, aH - 0.89, 0.36, 6.26, aMid, -aW), box(0.36, aH - 0.89, 0.36, 6.26, aMid, aW),
  ], M.beam), { tess: 0.7 });
  return group(
    tag(merge([
      box(0.09, aInner, aW * 2 - 0.26, 7.32, (0.42 + aTop) / 2, 0),
      // the jambs overlap the wall both ways so no two faces share a plane
      box(1.2, aInner, 0.32, 6.75, (0.42 + aTop) / 2, -aW), box(1.2, aInner, 0.32, 6.75, (0.42 + aTop) / 2, aW), box(1.2, 0.08, aW * 2 + 0.04, 6.75, aH - 0.19, 0),
    ], M.cream), { tess: 0.35, tint: 0 }),
    tag(part(new BoxGeometry(1.06, 0.12, aW * 2 - 0.26), M.wood, [6.83, 0.48, 0]), { tess: 0.35 }), frame,
    // the hanging painting: mounted paper, sumi mountains, a vermilion sun, the painter's seal
    part(new BoxGeometry(0.07, 1.62, 2.0), M.woodDark, [7.24, 1.9 + dy, 0.1 * kz]),
    tag(part(new BoxGeometry(0.04, 1.4, 1.78), M.paper, [7.19, 1.9 + dy, 0.1 * kz], null, 0), { tess: 0.4 }),
    part(new ConeGeometry(0.58, 0.72, 4), M.mtnNear, [7.06, 1.62 + dy, 0.16 * kz], [0, Math.PI / 4, 0]),
    part(new ConeGeometry(0.34, 0.44, 4), M.mtnFar, [7.06, 1.48 + dy, 0.82 * kz], [0, Math.PI / 4, 0]),
    part(new CircleGeometry(0.2, 24), M.verm, [7.15, 2.3 + dy, -0.42 * kz], [0, -Math.PI / 2, 0], 0),
    merge([box(0.01, 0.09, 0.07, 7.165, 1.38 + dy, -0.64 * kz)], M.verm, 0),
    // a cut branch in a glazed jar
    part(lathe([[0, 0], [0.13, 0], [0.2, 0.12], [0.19, 0.26], [0.08, 0.4], [0.075, 0.46], [0.1, 0.5], [0.08, 0.49]], 14), M.glaze, [6.85, 0.54, -1.0 * kz]),
    merge([{ geo: twig([[0, 0, 0], [0.0, 0.25, 0.02], [-0.07, 0.42, -0.1], [-0.07, 0.62, -0.1]], 0.014) },
      { geo: twig([[0, 0.12, 0.02], [-0.04, 0.4, 0.1], [-0.12, 0.66, 0.2], [-0.12, 0.8, 0.2]], 0.012) },
      { geo: twig([[-0.02, 0.28, 0.06], [-0.03, 0.34, 0.2], [-0.05, 0.42, 0.25]], 0.009) }].map((i) => ({ ...i, pos: [6.85, 0.95, -1.0 * kz] })), M.trunk, 0));
}

// the ledger's desk: the book, a brush on its rest, an inkstone, a sheaf of paper under a stone
function desk() {
  const g = group(
    tag(part(new BoxGeometry(1.9, 0.14, 1.0), M.woodDark, [0, 0.5, 0]), { tess: 0.4 }),
    merge([-0.78, 0.78].map((x) => box(0.16, 0.65, 0.85, x, 0.115, 0)), M.wood),
    part(new BoxGeometry(1.4, 0.16, 0.05), M.wood, [0, 0.33, -0.38], null, 0),
    tag(group(
      part(new BoxGeometry(0.72, 0.1, 0.52), M.paper, [-0.2, 0.62, 0.05], [0, 0.12, 0], 0),
      part(new BoxGeometry(0.78, 0.035, 0.56), M.wall, [-0.2, 0.69, 0.05], [0, 0.12, 0]),
      part(new BoxGeometry(0.78, 0.02, 0.56), M.wall, [-0.2, 0.58, 0.05], [0, 0.12, 0]),
      part(new BoxGeometry(0.3, 0.006, 0.13), M.paper, [-0.2, 0.71, 0.0], [0, 0.12, 0], 0),
      part(new BoxGeometry(0.035, 0.006, 0.7), M.verm, [0.03, 0.63, 0.06], [0, 0.12, 0], 0)), { tint: 1 }),
    // the inkstone, its well wet
    part(new BoxGeometry(0.22, 0.05, 0.34), M.iron, [0.66, 0.595, 0.2], [0, -0.06, 0]), part(new CircleGeometry(0.075, 14), M.catDark, [0.66, 0.622, 0.24], flat, 0),
    // the brush across its rest
    part(new BoxGeometry(0.05, 0.05, 0.16), M.glaze, [0.42, 0.595, -0.2], [0, 0.2, 0], 0),
    part(new CylinderGeometry(0.016, 0.018, 0.42, 8), M.wood, [0.52, 0.633, -0.22], [0, 0.2, Math.PI / 2]),
    part(new ConeGeometry(0.02, 0.11, 8), M.catDark, [0.262, 0.633, -0.167], [0, 0.2, Math.PI / 2], 0));
  g.position.set(-4.14, 0.56, 2.14);
  g.rotation.y = 1.57;
  return g;
}

function bookcase() {
  const x0 = 1.0, w = 2.9, h = 0.86, z = -4.83, d = 0.42, y = 0.36, books = {}, add = (m, i) => (books[m] ||= []).push(i);
  const kinds = ['cushion', 'cushion2', 'cream', 'leafDark', 'wall', 'indigo', 'glaze', 'paper', 'verm', 'wood'];
  let s = 7;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (const [a, b, floor, room] of [[0.06, 1.36, 0.06, 0.36], [1.54, 2.2, 0.06, 0.36], [0.06, 0.78, 0.48, 0.32], [1.54, 2.84, 0.48, 0.32]]) {
    for (let x = a; x < b;) {
      const t = 0.045 + r() * 0.05, bh = room * (0.72 + 0.26 * r());
      if (x + t > b) break;
      add(kinds[Math.floor(r() * kinds.length)], box(t - 0.006, bh, 0.24 + r() * 0.08, x0 + x + t / 2, y + floor + bh / 2, z + 0.05, [0, 0, r() > 0.93 ? 0.12 : 0]));
      x += t;
    }
  }
  const shelf = tag(merge([
    box(w, 0.05, d, x0 + w / 2, y + 0.035, z), box(w + 0.08, 0.05, d + 0.04, x0 + w / 2, y + h, z), box(w - 0.04, 0.035, d - 0.02, x0 + w / 2, y + 0.45, z),
    ...[0.02, w / 2, w - 0.02].map((q) => box(0.05, h, d, x0 + q, y + h / 2, z)), box(w, h, 0.03, x0 + w / 2, y + h / 2, z - d / 2 + 0.03),
  ], M.wood), { tess: 0.7 });
  const top = y + h + 0.025;
  return group(shelf, ...Object.entries(books).map(([m, items]) => merge(items, M[m], 0)),
    // tins and a jar on the shelves, and on top a daruma that watches the room
    merge([{ geo: new CylinderGeometry(0.09, 0.09, 0.2, 12), pos: [x0 + 0.98, y + 0.57, z + 0.04] }, { geo: new CylinderGeometry(0.09, 0.09, 0.2, 12), pos: [x0 + 1.2, y + 0.57, z + 0.04] }], M.glaze),
    part(lathe([[0, 0], [0.12, 0], [0.17, 0.1], [0.13, 0.22], [0.07, 0.25], [0, 0.25]], 12), M.clay, [x0 + 2.55, y + 0.06, z + 0.02]),
    part(lathe([[0, 0], [0.11, 0.005], [0.17, 0.07], [0.185, 0.16], [0.15, 0.27], [0.08, 0.33], [0, 0.345]], 16), M.verm, [x0 + 2.3, top, z + 0.03]),
    part(new SphereGeometry(0.115, 12, 8), M.porcelain, [x0 + 2.3 - 0.01, top + 0.2, z + 0.125], [0, 0, 0], 0),
    merge([-1, 1].map((q) => ({ geo: new SphereGeometry(0.024, 7, 5), pos: [x0 + 2.29 + q * 0.045, top + 0.215, z + 0.228] })), M.catDark, 0),
    merge([-1, 1].map((q) => box(0.06, 0.018, 0.02, x0 + 2.29 + q * 0.05, top + 0.262, z + 0.215, [0, 0, q * 0.4])), M.catDark, 0),
    // a few books lying flat beside it
    part(new BoxGeometry(0.42, 0.06, 0.3), M.cushion, [x0 + 0.5, top + 0.03, z], [0, 0.1, 0]), part(new BoxGeometry(0.38, 0.05, 0.27), M.cream, [x0 + 0.5, top + 0.085, z], [0, -0.12, 0]),
    part(new BoxGeometry(0.33, 0.045, 0.25), M.cushion2, [x0 + 0.51, top + 0.132, z], [0, 0.22, 0]));
}

function bonsai() {
  const g = group(
    merge([box(0.9, 0.08, 0.9, 0, 0.66, 0), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => box(0.1, 0.64, 0.1, a * 0.36, 0.32, b * 0.36)), box(0.72, 0.05, 0.72, 0, 0.2, 0)], M.woodDark),
    part(lathe([[0, 0], [0.24, 0], [0.33, 0.05], [0.36, 0.2], [0.33, 0.2], [0.3, 0.16], [0, 0.16]], 16), M.cushion, [0, 0.7, 0]),
    part(new CircleGeometry(0.31, 14), M.leafDark, [0, 0.872, 0], flat, 0),
    part(twig([[0.05, 0, 0], [-0.08, 0.2, 0.02], [0.06, 0.42, 0], [0.0, 0.64, -0.02], [0.06, 0.95, -0.05]], 0.055, 12, 7), M.trunk, [0, 0.86, 0]),
    merge([{ geo: twig([[0.03, 0.42, 0], [0.14, 0.56, 0], [0.18, 0.62, 0]], 0.03) }, { geo: twig([[0, 0.3, 0.01], [-0.2, 0.42, 0.06], [-0.32, 0.5, 0.08]], 0.028) }].map((i) => ({ ...i, pos: [0, 0.86, 0] })), M.trunk, 0));
  g.position.set(5.3, 0.36, 4.3);
  return g;
}

// a tall jar by the back wall with a bough of sakura in it
function tallVase() {
  const g = group(
    part(lathe([[0, 0], [0.14, 0], [0.21, 0.16], [0.215, 0.32], [0.13, 0.5], [0.085, 0.58], [0.12, 0.65], [0.1, 0.64]], 16), M.indigo),
    merge([{ geo: twig([[0, 0.3, 0], [-0.04, 0.75, 0], [-0.2, 1.05, -0.02], [-0.32, 1.35, -0.02]], 0.02) },
      { geo: twig([[0, 0.4, 0], [0.05, 0.9, 0.02], [0.02, 1.2, 0], [0.12, 1.58, 0]], 0.018) },
      { geo: twig([[-0.02, 0.7, 0], [-0.3, 0.86, 0.06], [-0.55, 1.05, 0.08]], 0.013) }, { geo: twig([[0.04, 0.85, 0.01], [0.24, 1.02, 0.08], [0.4, 1.22, 0.1]], 0.013) }], M.trunk, 0));
  g.position.set(-0.3, 0.36, -4.6);
  return g;
}
