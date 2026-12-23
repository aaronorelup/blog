// Snow resting on things, one lit material ('snow'):
//   the roof: a blanket on its front that stops short of the eave along an uneven, natural line and short of both
//             hip lines by a wandering margin, so the grey roof shows round it (below it in irregular lobes, along the
//             sloped edges as a band); its skirt along the eave shaded as its lip; and a low loaf of snow lying along
//             the ridge cap, its edges hanging a little down the cap's faces, so a sliver of the ridge's grey shows
//             between it and the slope and the roof keeps its ridge line
//   caps on the stone lanterns (following the lantern's own roof, a dome of snow on top), the torii's top beam, the
//             court wall's coping, its returns and its gate, and the tops of the neighbours' roofs beyond the wall
//             (inside their ink line, each ridge tile snow-capped)
//   a cap of snow on the stepping stones: lying on the stone's top, rising a little in the middle, off to one side
//             so an uneven crescent of stone shows on the other; on the two neighbours in front of the house, none on
//             the next two (the big one under the garden card among them), one more further down for the phone
//   drifts where snow gathers against things: two drifts banked against the front of the deck on each side of the
//             genkan, of different lengths and heights with gaps between, tapering into the grass at their ends; a
//             patch at the right lantern's foot and at the two front trunks, each lying off to one side of what it
//             gathered against with a wandering, tapering outline (util.js drift), never a disc centred on its prop,
//             and no dabs apart from them; each drift's front, toward the garden's lens, is its lip, shaded by the
//             rig (a lit top over a shaded edge, so it has thickness). And nowhere else: the lawn stays green (the far
//             lantern on the left has none: one more patch there only repeated the tree's)
//   a thin crest of snow along the top of the two back hills, which the tea room's windows look out on
// Where things stand comes from garden.js, hills.js and plants.js; the roof's planes repeat house.js.
import { BoxGeometry, BufferGeometry, CapsuleGeometry, ConeGeometry, Float32BufferAttribute, Group, SphereGeometry } from 'three';
import { LANTERNS, TREES } from '../../../../src/scripts/home/scene/plants.js';
import { NEIGHBOURS } from '../garden.js';
import { HILLS, hillPoints } from '../hills.js';
import { drift, rng, squash } from './util.js';

const TRUNKS = TREES.slice(0, 2);

// The roof's blanket (house.js roof: eaves x 8, z 6.8 at y 3.9, every face rising 3.1, the ridge along x):
// on the front a strip of snow from an uneven line above the eave up to the ridge, with a short skirt down to the
// roof along that line, so the edge has a thickness. The line wanders by three waves of different lengths, gentle
// enough that no lobe steps. The snow lies lift deep in the middle. (The hips and the back face away from every
// stop's camera, so they carry no snow: from the garden the roof is its front face alone, the hips seen edge on.)
// It stops short of each hip line, by a margin that wanders up the slope (about 0.3 to 0.55 m), so the grey roof
// shows along both sloped edges as it does along the eave: the snow lies on the roof as a layer with a roof round it,
// not a sheet pulled over the whole house. It thins over its last half metre toward each of those edges. Its skirt
// along the eave is its lip, its normals turned down and out toward the garden so the rig shades it (util.js drift):
// a shaded edge under the lit snow, the snow's thickness. (Not straight down, as the ground's lips are: the skirt
// sits above the house's lamps, and facing them it caught their light at night as a warm band.)
function blanket(ex, ez, h, lift) {
  const rr = ex - ez, cols = 48, k = [6, 11, 17];
  const e0 = [-ex, 0, ez], e1 = [ex, 0, ez], r0 = [-rr, h, 0], r1 = [rr, h, 0], out = [0, 0, 1];
  const pos = [], skirt = [];
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const tri = (a, b, c, want, to = pos) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const ok = n[0] * want[0] + n[1] * want[1] + n[2] * want[2] >= 0;
    (ok ? [a, b, c] : [a, c, b]).forEach(p => to.push(p[0], p[1], p[2]));
  };
  // the margin left bare along each hip at height v up the slope (m): two slow waves each side, different
  const mL = (v) => 0.42 + 0.09 * Math.sin(5.3 * v + 1.1) + 0.04 * Math.sin(11.7 * v + 0.3);
  const mR = (v) => 0.42 + 0.09 * Math.sin(4.7 * v + 2.2) + 0.04 * Math.sin(12.9 * v + 1.9);
  const width = (v) => 2 * ex * (1 - v) + 2 * rr * v;
  // a point of the snow at (w, 0 to 1 across what the margins leave, v up the slope), lifted: full depth in the
  // middle, thin toward the hips
  const at = (w, v) => {
    const W = width(v), uL = mL(v) / W, uR = 1 - mR(v) / W, u = uL + (uR - uL) * w;
    const p = lerp(lerp(e0, e1, u), lerp(r0, r1, u), v);
    const d = Math.min(u - uL, uR - u) * W;                               // how far in from the nearer bare margin (m)
    const t = Math.min(1, d / 0.5);
    p[1] += 0.012 + (lift - 0.012) * t * t * (3 - 2 * t);
    return { p, ground: lerp(lerp(e0, e1, u), lerp(r0, r1, u), v)[1] };
  };
  const v0 = (u) => 0.115 + 0.045 * Math.sin(k[0] * Math.PI * u) + 0.024 * Math.sin(k[1] * Math.PI * u)
    + 0.01 * Math.sin(k[2] * Math.PI * u);
  const rows = [0, 0.17, 0.34, 0.5, 0.67, 0.84, 1];
  for (let i = 0; i < cols; i++) {
    const wa = i / cols, wb = (i + 1) / cols;
    // rows up the slope, so the margins wander and the thinning follows them all the way to the ridge
    for (let j = 0; j < rows.length - 1; j++) {
      const va = (w) => v0(w) + (1 - v0(w)) * rows[j], vb = (w) => v0(w) + (1 - v0(w)) * rows[j + 1];
      const a = at(wa, va(wa)).p, b = at(wb, va(wb)).p, c = at(wb, vb(wb)).p, d = at(wa, vb(wa)).p;
      tri(a, b, c, [0, 1, 0]);
      tri(a, c, d, [0, 1, 0]);
    }
    const A = at(wa, v0(wa)), B = at(wb, v0(wb)), a = A.p, b = B.p;
    const a2 = [a[0], A.ground - 0.02, a[2]], b2 = [b[0], B.ground - 0.02, b[2]];
    tri(a, a2, b2, out, skirt);
    tri(a, b2, b, out, skirt);
  }
  const top = new BufferGeometry();
  top.setAttribute('position', new Float32BufferAttribute(pos, 3));
  top.computeVertexNormals();
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute([...pos, ...skirt], 3));
  geo.setAttribute('normal', new Float32BufferAttribute([...top.attributes.normal.array, ...skirt.map((_, i) => [0, -0.6, 0.8][i % 3])], 3));
  top.dispose();
  return geo;
}

// The ridge (house.js: a cap box 2.9 x 0.34 x 0.6, y 6.87 to 7.21, z within +-0.3, on the ridge line |x| <= 1.2
// at y 7.0): one sheet of snow lying along the top of the box, a soft, low crest that never runs quite level, its
// edges hanging a little way down the box's faces in shallow drips and over its ends. The box's own face shows below
// it, between it and the snow on the slope: a sliver of the ridge's grey along the top of the roof, so the roof keeps
// its ridge line and reads as a roof under snow rather than one white slab. It has no underside (nothing that faces
// down to catch the house's lamplight at night).
function ridgeLoaf() {
  const nx = 40, nz = 12, X = 1.48, Z = 0.36;
  const sm = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
  const pos = [], idx = [];
  for (let i = 0; i <= nx; i++) {
    const x = -X + (2 * X * i) / nx, along = 1 - sm(1.18, X, Math.abs(x));
    const crest = 0.1 + 0.018 * Math.sin(2.3 * x + 0.7) + 0.01 * Math.sin(5.1 * x + 2.0);    // over the box's top, 7.21
    const hang = 0.18 + 0.025 * Math.sin(7.3 * x + 0.5) + 0.018 * Math.sin(15.1 * x + 1.3);  // down its faces
    for (let j = 0; j <= nz; j++) {
      const z = -Z + (2 * Z * j) / nz, q = Math.min(1, Math.abs(z) / Z);
      const over = crest * along * Math.pow(Math.max(0, 1 - q * q), 0.55);
      const drop = hang * Math.max(sm(0.3, Z, Math.abs(z)), sm(1.4, X, Math.abs(x)));
      pos.push(x, 7.21 + over - drop, z);
    }
  }
  const at = (i, j) => i * (nz + 1) + j;
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < nz; j++) idx.push(at(i, j), at(i, j + 1), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j));
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// A drift of snow banked against the front of the deck (house.js: its face at z 5.9, its top at y 0.3), from x0
// to x1: high against the deck and sloping down to the lawn in a rounded profile, its height and its reach wandering
// along it by slow waves of different lengths, its ends drawn out into long tapers that thin into the grass (no round
// pill ends), and higher toward the end at hi (+1 its right end, -1 its left: the corner of the house, under the
// eave's corner, where more gathers). Its front, the part that rolls down toward the garden, is its lip: the same
// snow with its normals turned to the ground, so the rig's light shades it (util.js drift), a lit top over a shaded
// front. Its back lies just inside the deck's face, its front edge just under the lawn, so neither edge shows a seam.
function bank(x0, x1, seed, { H = 0.22, D = 0.5, hi = 0 } = {}) {
  const r = rng(seed), a = [0, 0, 0, 0].map(() => r() * 6.28);
  const NX = Math.max(10, Math.round((x1 - x0) * 7)), T = [0, 0.25, 0.48, 0.66], LIP = [0.66, 0.8, 0.92, 1];
  const Z0 = 5.9, BACK = 0.06;
  const sm = (t) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };
  const top = [], lip = [], nor = [];
  const col = (i) => {
    const u = i / NX, x = x0 + (x1 - x0) * u;
    const e = sm(u / 0.3) * sm((1 - u) / 0.3);                            // long tapers at both ends
    const lean = hi === 0 ? 1 : 0.78 + 0.4 * (hi > 0 ? u : 1 - u);
    const d = D * (0.82 + 0.12 * Math.sin(2 * Math.PI * 1.1 * u + a[0]) + 0.07 * Math.sin(2 * Math.PI * 2.9 * u + a[1])) * Math.pow(e, 0.6);
    const h = H * lean * (0.84 + 0.1 * Math.sin(2 * Math.PI * 0.9 * u + a[2]) + 0.06 * Math.sin(2 * Math.PI * 3.3 * u + a[3])) * e;
    const at = (t) => [x, h * Math.pow(1 - t * t, 0.75) - 0.02 * t * t, Z0 - BACK + (d + BACK) * t];
    return { top: T.map(at), lip: LIP.map(at) };
  };
  const cols = [];
  for (let i = 0; i <= NX; i++) cols.push(col(i));
  // the top as one smooth sheet (shared vertices, so it shades round), the lip as its own facing the ground
  const idx = [], at = (i, j) => i * T.length + j;
  cols.forEach(c => c.top.forEach(p => top.push(...p)));
  for (let i = 0; i < NX; i++) {
    for (let j = 0; j < T.length - 1; j++) idx.push(at(i, j), at(i, j + 1), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j));
  }
  for (let i = 0; i < NX; i++) {
    for (let j = 0; j < LIP.length - 1; j++) {
      const p = cols[i].lip[j], q = cols[i].lip[j + 1], s = cols[i + 1].lip[j], t = cols[i + 1].lip[j + 1];
      lip.push(...p, ...q, ...s, ...q, ...t, ...s);
      for (let k = 0; k < 6; k++) nor.push(0, -0.3, 0.95);
    }
  }
  const tg = new BufferGeometry();
  tg.setAttribute('position', new Float32BufferAttribute(top, 3));
  tg.setIndex(idx);
  tg.computeVertexNormals();
  const flat = tg.toNonIndexed();
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute([...flat.attributes.position.array, ...lip], 3));
  g.setAttribute('normal', new Float32BufferAttribute([...flat.attributes.normal.array, ...nor], 3));
  tg.dispose(); flat.dispose();
  return g;
}

// a roll of snow lying along x (or z), flattened to a soft log: length L, radius rad, its height flat x rad, its ends
// rounded
function roll(L, rad, flat, alongZ, radial = 6, ends = 2) {
  const g = new CapsuleGeometry(rad, Math.max(0.01, L - rad * 2), ends, radial);
  g.scale(1, 1, flat);
  g.rotateX(Math.PI / 2);                      // lies along z, flattened in y
  if (!alongZ) g.rotateY(Math.PI / 2);
  return g;
}

export function buildCaps({ merge }, mats) {
  const g = new Group();
  const items = [], far = [], roofs = [], roofInk = [], INK = 0.05;
  const add = (geo, pos, rot) => items.push({ geo, pos, rot });

  // the roof (its snow thinning at the hips), and the ridge's loaf
  add(blanket(8, 6.8, 3.1, 0.09), [0, 3.9, 0]);
  add(ridgeLoaf());

  // the stone lanterns: a smaller pyramid of snow on each cap, and a low dome at its peak (a dome, with no underside
  // for the lantern's own light to catch at night)
  LANTERNS.forEach(([x, z, s]) => {
    const yc = 1.81 * s + 0.07 - 0.175 * s;
    add(new ConeGeometry(0.6 * s, 0.35 * s, 4), [x, yc, z], [0, Math.PI / 4, 0]);
    add(squash(new SphereGeometry(0.16 * s, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2), 1, 0.8, 1), [x, 1.81 * s + 0.02, z]);
  });

  // torii: the kasagi (top beam)
  add(roll(7.3, 0.2, 0.55), [0, 5.09, 22]);

  // the court: along the coping of the west wall, its two returns, and the gate's lintel; thick enough to show over
  // the coping's tiles through the desk's and the tea room's windows
  add(roll(44.4, 0.31, 0.55, true), [-20.5, 3.05, 0]);
  add(roll(16.2, 0.31, 0.55), [-12.5, 3.05, 22]);
  add(roll(16.2, 0.31, 0.55), [-12.5, 3.05, -22]);
  add(roll(3.8, 0.24, 0.55, true), [-19.88, 3.6, -8]);

  // the neighbours' roofs beyond the wall (garden.js: a four-sided cone w x 0.86 wide and w x 0.52 high, apex
  // at hgt + 0.51 w, a ridge tile box on top): the top of each hip under snow, lifted clear of the roof's ink shell
  // (so the two never fight over the same depth, 50 m away, as a stippled line) and drawn with an even line of its
  // own, which carries the slopes on up to the ridge; and a small cap of snow on the ridge tile, so it sits in the snow
  NEIGHBOURS.forEach(([x, z, w, hgt, ry]) => {
    const k = 0.62, apex = hgt + w * 0.51;
    const R = w * 0.86 * k, H = w * 0.52 * k, th = Math.atan2(H, R * Math.SQRT1_2), base = apex + 0.065 - H;
    roofs.push({ geo: new ConeGeometry(R, H, 4), pos: [x, base + H / 2, z], rot: [0, ry + Math.PI / 4, 0] });
    // its line: the same cone with every face moved out by INK (the shell's welded normals taper to nothing toward
    // the apex, a line too thin to draw that far off), back-faced, so only the rim beyond the snow's outline shows
    const R2 = R + INK / (Math.sin(th) * Math.SQRT1_2), H2 = H + INK / Math.cos(th);
    roofInk.push({ geo: new ConeGeometry(R2, H2, 4), pos: [x, base + H2 / 2, z], rot: [0, ry + Math.PI / 4, 0] });
    far.push({ geo: new BoxGeometry(w * 0.3 + 0.08, 0.36, 0.52), pos: [x, hgt + w * 0.5 + 0.02, z], rot: [0, ry, 0] });
  });

  // the stepping stones (octagons r 0.55, apothem 0.51, top at y 0.13): snow over most of the top, rising a little in
  // the middle (snow sitting on the stone, not a decal on it), its outline lumpy, kept inside the stone's edge, and
  // lying off to one side (a different side on each), so an uneven crescent of stone shows on the other, the snow
  // thinning toward it; on the two nearest the house, none on the next two (the big one under the garden card among
  // them: a small patch on the third read as a puddle at night), and one further down the path (the phone's). No ink:
  // the stone's own line rims it
  // (the one further down, stone 4, is the phone's: there the snowman stands just right of it, so its snow lies to the
  // back left, well off centre, and the bare stone shows on the side toward him, never an even rim round a white top)
  const stone = (i) => [Math.sin(i * 0.8) * 0.5, 0.131, 6.5 + i * 1.9];
  [[0, 0.44, 0.1, 0.2, 0.12], [1, 0.42, 0.09, 2.6, 0.12], [4, 0.4, 0.09, 0.35, 0.3]].forEach(([i, R, h, bare, off], n) => {
    const [x, y, z] = stone(i);
    far.push({ geo: drift(R, h, 300 + n, { tail: bare + Math.PI, lee: bare, stretch: 1.12, off, thin: 0.5, wob: 0.2,
      clip: 0.49, segs: 24 }), pos: [x, y, z] });
  });

  // drifts: banked against the front of the deck either side of the genkan, two on each side of different lengths
  // and heights with gaps between (at the shoji's middle post, x +-4.2, and on the right behind the lantern, which
  // stands in front of the deck at about x 3.7 from the garden), each higher toward the house's corner; and the
  // patches at the right lantern's foot and the front trunks, each with its lip toward the garden's lens (0, 19). No
  // ink of their own (a low dome's line only showed as black whiskers either side of a lantern's post), and no dabs
  // apart from them (at the garden's lens they read as litter)
  far.push({ geo: bank(-6.95, -4.45, 41, { H: 0.25, D: 0.52, hi: -1 }) }, { geo: bank(-3.95, -2.65, 42, { H: 0.15, D: 0.4 }) },
    { geo: bank(2.65, 3.3, 43, { H: 0.11, D: 0.32 }) }, { geo: bank(4.45, 6.95, 44, { H: 0.24, D: 0.5, hi: 1 }) });
  const lensAz = (x, z) => Math.atan2(19 - z, -x);
  // the right lantern's: a tongue running off to the right and back, thin on the left where the post shelters it
  far.push({ geo: drift(0.6, 0.15, 51, { tail: -0.35, stretch: 1.55, off: 0.3, thin: 0.55, segs: 40, lens: lensAz(LANTERNS[0][0], LANTERNS[0][1]) }),
    pos: [LANTERNS[0][0], 0, LANTERNS[0][1]] });
  // the two front trunks': the left one's running back toward the house (behind the bush), the right one's toward
  // the path
  far.push({ geo: drift(0.8, 0.12, 53, { tail: -1.9, stretch: 1.45, off: 0.3, thin: 0.5, segs: 36, lens: lensAz(TRUNKS[0][0], TRUNKS[0][1]) }),
    pos: [TRUNKS[0][0], 0, TRUNKS[0][1]] });
  far.push({ geo: drift(0.95, 0.13, 55, { tail: 2.75, stretch: 1.5, off: 0.32, thin: 0.55, segs: 44, lens: lensAz(TRUNKS[1][0], TRUNKS[1][1]) }),
    pos: [TRUNKS[1][0], 0, TRUNKS[1][1]] });

  // the far hills: a thin crest of snow along the top of the two back ones, which the tea room's windows look out on
  // (and the desk's), just inside the hill's own outline (hills.js), deepest at the top, its lower edge uneven. The hill
  // on the garden's right, seen against the clouds from there, has none (white on white blurred its outline).
  HILLS.slice(0, 2).forEach(([x, z, w, ht, , seed], i) => {
    const r = rng(7 + i * 2), pos = [], nor = [], pts = hillPoints(w, ht, seed), low = pts.map(([px, py], k) => {
      const f = 1 - 0.075 * Math.pow(Math.sin((k / (pts.length - 1)) * Math.PI), 0.7) * (0.6 + 0.8 * r());
      return [px * f, py * f];
    });
    for (let k = 0; k < pts.length - 1; k++) for (const p of [low[k], pts[k], pts[k + 1], low[k], pts[k + 1], low[k + 1]]) { pos.push(p[0], p[1], 0); nor.push(0, 0, 1); }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new Float32BufferAttribute(nor, 3));
    far.push({ geo, pos: [x, 0, z + 0.08] });
  });

  g.add(merge(items, mats.snow), merge(roofs, mats.snow, 0), merge(roofInk, mats.ink, 0), merge(far, mats.snow, 0));
  return g;
}
