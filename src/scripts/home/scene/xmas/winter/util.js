// The winter's shared shapes: a seeded random (the same winter every visit, so it can be judged), the soft snow
// "drape" (a cap laid over the top of a sphere or a cone, its lower edge hanging in rounded lobes like snow that has
// settled and begun to droop), a patch of snow lying on the ground with a shaded lip (drift), a scalloped fir tier and
// a five-point star. Everything is built at the world's origin; the props place it.
import { BufferGeometry, ConeGeometry, ExtrudeGeometry, Float32BufferAttribute, Shape } from 'three';

// mulberry32: the same scene every visit, so the pictures can be judged
export function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 0..1 around the rim: rounded lobes (snow hanging over an edge), each a little different
export function lobes(n, seed) {
  const r = rng(seed), ph = r() * Math.PI * 2, amp = [];
  for (let k = 0; k < n; k++) amp.push(0.55 + r() * 0.45);
  return (phi) => {
    const x = ((phi + ph) / (Math.PI * 2)) * n;
    const k = Math.floor(x), f = x - k;
    return Math.pow(Math.sin(Math.PI * f), 0.8) * amp[((k % n) + n) % n];
  };
}

// A cap draped from the top of a surface down to a wavy rim. at(t, phi) is the surface point at "depth" t (0 = the
// top) and azimuth phi; edge(phi) is how deep the rim reaches there. A pole vertex, then rows of rings.
export function drape(at, edge, segs = 12, rows = 3, phi0 = 0) {
  const pos = [], idx = [];
  pos.push(...at(0, 0));
  for (let i = 1; i <= rows; i++) {
    for (let j = 0; j < segs; j++) {
      const phi = phi0 + (j / segs) * Math.PI * 2;
      pos.push(...at(edge(phi) * (i / rows), phi));
    }
  }
  const ring = (i, j) => 1 + (i - 1) * segs + (j % segs);
  for (let j = 0; j < segs; j++) idx.push(0, ring(1, j + 1), ring(1, j));
  for (let i = 1; i < rows; i++) {
    for (let j = 0; j < segs; j++) {
      const a = ring(i, j), b = ring(i, j + 1), c = ring(i + 1, j), d = ring(i + 1, j + 1);
      idx.push(a, b, d, a, d, c);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// snow lying on top of a ball of radius R (a canopy, a mound): from the pole down to th0, the lobes hanging to th0+amp
export function sphereCap(R, th0, amp, seed, { segs = 12, rows = 3, lift = 0.04, n = 5 } = {}) {
  const r = R * (1 + lift), w = lobes(n, seed);
  return drape(
    (t, phi) => [r * Math.sin(t) * Math.cos(phi), r * Math.cos(t), r * Math.sin(t) * Math.sin(phi)],
    (phi) => th0 + amp * w(phi), segs, rows);
}

// Snow lying on top of one of the scene's low-poly balls (a canopy, a mound, a shrub: SphereGeometry(R, W, H)), laid
// on the ball's own flat facets so none of them pokes through it however thin it is: its vertices are the ball's grid
// (every meridian and ring of the ball, each split in sub) placed on the facet they fall in (not on the round sphere,
// which bulges past a flat facet between its corners), lifted by lift along the radius, and its rim, from the pole
// down to edge(psi) (the lobes), is the rings clamped to it. Its normals are the ball's (radial), so it shades as the
// ball does. It is merged with no ink of its own: the lift stays under the ink's width (0.035), so the ball's own line
// rims the snow along the silhouette, and no shell of an open sheet can show past it.
export function facetCap(R, W, H, edge, { lift = 0.014, sub = 2 } = {}) {
  const cols = W * sub, dpsi = (Math.PI * 2) / cols, dth = Math.PI / (H * sub);
  const step = (Math.PI * 2) / W, psi0 = ((Math.PI % step) + step) % step;   // where three's SphereGeometry puts its meridians
  const bth = Math.PI / H;
  const ball = (i, j) => {                                                       // the ball's own vertex (ring i, meridian j)
    const th = i * bth, ps = psi0 + j * step, sn = Math.sin(th);
    return [R * sn * Math.cos(ps), R * Math.cos(th), R * sn * Math.sin(ps)];
  };
  const rims = [];
  for (let j = 0; j < cols; j++) rims.push(edge(psi0 + j * dpsi));
  const rows = Math.ceil(Math.max(...rims) / dth);
  const pos = [], nor = [], idx = [];
  const put = (th, psi) => {
    // the facet (ring band, meridian gap) this point is in, and where it falls on it (bilinear on its four corners)
    const ti = Math.min(th / bth, H - 1e-6), i0 = Math.floor(ti), fi = ti - i0;
    const tj = (((psi - psi0) / step) % W + W) % W, j0 = Math.floor(tj), fj = tj - j0;
    const a = ball(i0, j0), b = ball(i0, j0 + 1), c = ball(i0 + 1, j0), d = ball(i0 + 1, j0 + 1);
    const p = [0, 1, 2].map(k => (1 - fi) * ((1 - fj) * a[k] + fj * b[k]) + fi * ((1 - fj) * c[k] + fj * d[k]));
    const l = Math.hypot(p[0], p[1], p[2]) || 1, n = [p[0] / l, p[1] / l, p[2] / l];
    pos.push(p[0] + n[0] * lift, p[1] + n[1] * lift, p[2] + n[2] * lift); nor.push(...n);
  };
  put(0, 0);
  for (let i = 1; i <= rows; i++) for (let j = 0; j < cols; j++) put(Math.min(i * dth, rims[j]), psi0 + j * dpsi);
  const at = (i, j) => 1 + (i - 1) * cols + (j % cols);
  for (let j = 0; j < cols; j++) idx.push(0, at(1, j + 1), at(1, j));
  for (let i = 1; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const a = at(i, j), b = at(i, j + 1), c = at(i + 1, j), d = at(i + 1, j + 1);
      idx.push(a, b, d, a, d, c);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

// the rim of a cap: th0 deep, the lobes adding up to amp; turned shallow toward the direction psiAway (by k), so a
// ball seen from below shows no band of snow across its face, only snow on its crown
export const rimOf = (th0, amp, seed, n = 5, psiAway = null, k = 0) => {
  const w = lobes(n, seed);
  return (psi) => (th0 + amp * w(psi)) * (psiAway === null ? 1 : 1 - k * Math.max(0, Math.cos(psi - psiAway)) ** 2);
};

// snow lying on a cone (a fir tier) of base radius R and height h, apex at y = h: down to slant fraction t0 (+amp).
// With segs equal to the cone's own and phi0 = 'cone', its meridians lie over the cone's (three's ConeGeometry puts
// them at 90 degrees less every step), so its faces lie over the cone's facets
export function coneCap(R, h, t0, amp, seed, { segs = 14, rows = 2, lift = 0.035, n = 7, phi0 = 0 } = {}) {
  if (phi0 === 'cone') { const st = (Math.PI * 2) / segs; phi0 = (((Math.PI / 2) % st) + st) % st; }
  const w = lobes(n, seed), s = Math.hypot(R, h), nx = h / s, ny = R / s;
  return drape(
    (t, phi) => {
      const c = Math.cos(phi), sn = Math.sin(phi), r = R * t;
      return [r * c + lift * nx * c, h * (1 - t) + lift * ny, r * sn + lift * nx * sn];
    },
    (phi) => t0 + amp * w(phi), segs, rows, phi0);
}

// a fir tier: a closed cone whose skirt is cut into points, the way a picture book draws a fir's boughs (every other
// rim point tucks up by droop; tucked() says which, by where the point is)
const tucked = (x, z, segs) => Math.round(((Math.atan2(z, x) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * segs) % 2 === 1;
export function firTier(R, h, segs, droop) {
  const g = new ConeGeometry(R, h, segs, 1, false);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (y > -h / 2 + 1e-4 || Math.hypot(x, z) < R * 0.5) continue;        // only the rim of the skirt
    if (tucked(x, z, segs)) p.setY(i, y + droop);
  }
  g.translate(0, h / 2, 0);
  g.computeVertexNormals();
  return g;
}

// Snow lying on a cone's facets (a fir tier, a painted peak): three's ConeGeometry(R, h, segs) set on its base (apex at
// y = h), rimY(m) the height of its rim point m (firTier's skirt tucks every other one up; read it off the tier's own
// geometry, so the two can never disagree). The snow covers the cone
// from its apex down to a lower edge that hangs in rounded drips: edge(psi) is how far down it reaches at azimuth psi,
// as a fraction of the cone's height from the apex, measured level (every column stops at the same height for the
// same edge value, tucked or not), so the drips run across the facets' seams instead of following the skirt's points.
// Each facet is split into sub columns and every vertex lies on its facet (the facets are flat triangles from the
// apex), so none pokes through however thin it is; lifted by lift along the cone's normal, inside its ink shell.
// from (0 to 1, as a share of the way to the edge) leaves the tip bare: the snow starts that far down instead.
export function facetConeCap(R, h, segs, edge, { rimY = () => 0, sub = 4, rows = 4, lift = 0.012, from = 0 } = {}) {
  const rims = [];
  for (let m = 0; m < segs; m++) {
    const th = (m / segs) * Math.PI * 2;
    rims.push({ x: R * Math.sin(th), z: R * Math.cos(th), y: rimY(m) });
  }
  const s = Math.hypot(R, h), nx = h / s, ny = R / s;
  const cols = segs * sub, pos = [], idx = [];
  const col = (c) => {
    const m = Math.floor(c / sub) % segs, u = (c % sub) / sub, a = rims[m], b = rims[(m + 1) % segs];
    const x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u, y = a.y + (b.y - a.y) * u;
    return { x, z, y, psi: Math.atan2(z, x) };
  };
  const C = [];
  for (let c = 0; c < cols; c++) C.push(col(c));
  pos.push(0, h + lift / ny, 0);
  for (let i = 1; i <= rows; i++) {
    for (const p of C) {
      // the fraction along this column at which it reaches the height an untucked column reaches at edge(psi)
      const t = Math.min(0.97, ((edge(p.psi) * h) / (h - p.y)) * (from + (1 - from) * (from ? (i - 1) / (rows - 1) : i / rows)));
      const c = Math.cos(p.psi), sn = Math.sin(p.psi);
      pos.push(p.x * t + lift * nx * c, h + (p.y - h) * t + lift * ny, p.z * t + lift * nx * sn);
    }
  }
  const ring = (i, j) => 1 + (i - 1) * cols + (j % cols);
  if (!from) for (let j = 0; j < cols; j++) idx.push(0, ring(1, j), ring(1, j + 1));   // with a bare tip, the pole is unused
  for (let i = 1; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const a = ring(i, j), b = ring(i, j + 1), c = ring(i + 1, j), d = ring(i + 1, j + 1);
      idx.push(a, d, b, a, c, d);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// a snow edge's depth round a cone: t0 between the drips, each of the n drips a rounded tongue hanging amp further
// (each a little different, their places seeded), so a tier's lower edge reads as snow that has begun to slide
export function drips(t0, amp, n, seed) {
  const r = rng(seed), ph = r() * Math.PI * 2, a = [], w = [];
  for (let k = 0; k < n; k++) { a.push(0.55 + r() * 0.45); w.push(0.55 + r() * 0.3); }
  return (psi) => {
    const x = (((psi + ph) / (Math.PI * 2)) % 1 + 1) % 1 * n, k = Math.floor(x), f = x - k;
    // a rounded tongue over the middle w of each slot, the edge level between them
    const c = Math.abs(f - 0.5) / (w[k] / 2);
    return t0 + (c < 1 ? amp * a[k] * Math.sqrt(1 - c * c) : 0);
  };
}

// A thin ink line for a small prop (a bulb, a bow, a mug's rim): a copy of its geometry pushed out along its (welded)
// normals by w, drawn back-faced in the scene's own outline colour (winter.js mats.ink), a third of the scene's weight
export function shell(geo, w = 0.012) {
  const h = geo.index ? geo.toNonIndexed() : geo.clone();
  if (!h.attributes.normal) h.computeVertexNormals();
  const p = h.attributes.position, n = h.attributes.normal, bins = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = Math.round(p.getX(i) * 4096) + ',' + Math.round(p.getY(i) * 4096) + ',' + Math.round(p.getZ(i) * 4096);
    let b = bins.get(k);
    if (!b) { b = [0, 0, 0, []]; bins.set(k, b); }
    b[0] += n.getX(i); b[1] += n.getY(i); b[2] += n.getZ(i); b[3].push(i);
  }
  bins.forEach(([x, y, z, at]) => {
    const l = Math.hypot(x, y, z);
    if (l < 1e-4) return;
    for (const i of at) p.setXYZ(i, p.getX(i) + (x / l) * w, p.getY(i) + (y / l) * w, p.getZ(i) + (z / l) * w);
  });
  p.needsUpdate = true;
  return h;
}

export function star(ro, ri, depth) {
  const sh = new Shape();
  for (let k = 0; k < 10; k++) {
    const a = Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? ri : ro;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (k) sh.lineTo(x, y); else sh.moveTo(x, y);
  }
  sh.closePath();
  const g = new ExtrudeGeometry(sh, { depth, bevelEnabled: false });
  g.translate(0, 0, -depth / 2);
  return g;
}

// a box with its own non-uniform size baked in (merge() only scales uniformly)
export const squash = (geo, sx, sy, sz) => { geo.scale(sx, sy, sz); return geo; };

// A patch of snow lying on the ground (or on a stone's top), built at the foot of the prop it lies round (the
// origin), its rim at y = 0: low, its top near level and its edge rolling down to nothing over the outer part, so it
// reads as a layer lying there rather than a dome or a disc. Its outline wanders by five waves of different lengths
// (the shortest a slight raggedness, as melting snow's edge has), so no two lobes are alike; it reaches further toward tail (a tongue, stretch times as long), and on the side the
// prop shelters from the wind (lee) it draws in and lies thinner (by thin); its middle sits off the prop, off x R
// toward tail. clip keeps every rim point within that distance of the origin (a stone's edge). Azimuths are
// atan2(z, x), in the prop's own frame.
// lens (the azimuth, in that frame, toward the camera that sees it most): on that side the snow has a lip, the soft
// shaded edge of a layer with some thickness. Its top lies near level out to the lip and the lip rolls down from
// there to the lawn in a rounded front, a band lip x R deep facing the lens that narrows to nothing toward the sides
// (the back rolls off to nothing as before). The lip is the same snow, its normals turned to face the ground, so the
// rig's own light shades it (the hemisphere's warm ground colour and no key light): about #E6DFD6 under a #F5F0EB top
// by day, #575971 under #6B7093 at night, a lit top and a shaded lip with no new colour or material. Without a lens
// there is no lip. No dabs lie apart from it (at the garden's lens they read as litter, not snow).
export function drift(R, h, seed, { tail = 0, stretch = 1.3, lee = null, thin = 0.5, off = 0.2, wob = 0.22,
  clip = Infinity, segs = 32, lens = null, lip = 0.18 } = {}) {
  const r = rng(seed), ph = [0, 0, 0, 0, 0].map(() => r() * 6.28);
  const near = (a, b) => Math.max(0, Math.cos(a - b));
  const lee0 = lee ?? tail + Math.PI;
  const outline = (phi) => R * (1 + wob * (0.5 * Math.sin(2 * phi + ph[0]) + 0.3 * Math.sin(3 * phi + ph[1])
    + 0.2 * Math.sin(5 * phi + ph[2]) + 0.12 * Math.sin(7 * phi + ph[3]) + 0.07 * Math.sin(9 * phi + ph[4])))
    * (1 + (stretch - 1) * near(phi, tail) ** 2) * (1 - 0.35 * thin * near(phi, lee0) ** 2);
  const height = (phi) => h * (1 - thin * near(phi, lee0) ** 2);
  // how far round toward the lens this azimuth is (1 facing it, 0 from the sides back), and so the lip's depth
  // (a share of the way out) and the height the top keeps at the lip's inner edge (a share of the full height)
  const face = (phi) => (lens === null ? 0 : near(phi, lens) ** 1.3);
  const lipW = (phi) => lip * face(phi), lipH = (phi) => 0.78 * Math.min(1, face(phi) * 1.6);
  // the top's profile out to the lip's edge (t 0 to 1): level to a third of the way, then rolling down to the height
  // the lip starts at (to nothing where there is no lip) with no step; the lip: a quarter round from there to the rim
  const roll = (t) => 1 - Math.cos(Math.min(1, Math.max(0, (t - 0.3) / 0.7)) * Math.PI / 2) ** 1.4;
  const topY = (phi, t) => height(phi) * (1 - (1 - lipH(phi)) * roll(t));
  const lipY = (phi, u) => height(phi) * lipH(phi) * Math.sqrt(Math.max(0, 1 - u * u));
  const S = [0, 0.32, 0.6, 0.8, 0.93, 1], U = [0, 0.5, 0.82, 1];
  const top = { pos: [], idx: [] }, rim = { pos: [], nor: [], idx: [] };
  const cx = Math.cos(tail) * off * R, cz = Math.sin(tail) * off * R;
  const put = (o, phi, s, y) => {
    let x = cx + Math.cos(phi) * outline(phi) * s, z = cz + Math.sin(phi) * outline(phi) * s;
    const d = Math.hypot(x, z);
    if (d > clip) { x *= clip / d; z *= clip / d; }
    o.pos.push(x, y, z);
  };
  const n = segs;
  top.pos.push(cx, height(0), cz);
  for (let i = 1; i < S.length; i++) {
    for (let j = 0; j < n; j++) {
      const phi = (j / n) * Math.PI * 2, sb = 1 - lipW(phi);
      put(top, phi, S[i] * sb, topY(phi, S[i]) + (i === S.length - 1 && sb >= 1 ? 0 : 0.002));
    }
  }
  const at = (i, j) => 1 + (i - 1) * n + (j % n);
  for (let j = 0; j < n; j++) top.idx.push(0, at(1, j + 1), at(1, j));
  for (let i = 1; i < S.length - 1; i++) {
    for (let j = 0; j < n; j++) top.idx.push(at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i, j), at(i + 1, j + 1), at(i + 1, j));
  }
  // the lip: its own rings from the top's edge to the rim, only over the azimuths that have one
  if (lens !== null) {
    const cols = [];
    for (let j = 0; j <= n; j++) if (lipW((j / n) * Math.PI * 2) > 0.004 || lipW(((j - 1) / n) * Math.PI * 2) > 0.004 || lipW(((j + 1) / n) * Math.PI * 2) > 0.004) cols.push(j);
    const base = (k) => k * U.length;
    cols.forEach((j, k) => {
      const phi = (j / n) * Math.PI * 2, sb = 1 - lipW(phi);
      for (const u of U) {
        put(rim, phi, sb + (1 - sb) * u, u === 1 ? -0.004 : lipY(phi, u) + 0.002);
        rim.nor.push(0, -1, 0);
      }
    });
    for (let k = 0; k < cols.length - 1; k++) {
      if (cols[k + 1] !== cols[k] + 1) continue;
      for (let i = 0; i < U.length - 1; i++) {
        const a = base(k) + i, b = base(k + 1) + i;
        rim.idx.push(a, b, b + 1, a, b + 1, a + 1);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(top.pos, 3));
  g.setIndex(top.idx);
  g.computeVertexNormals();
  let out = g;
  if (rim.idx.length) {
    // one geometry: the top (its own smooth normals) and the lip (facing down), so it merges as one prop
    const tn = g.attributes.normal.array, k0 = top.pos.length / 3;
    out = new BufferGeometry();
    out.setAttribute('position', new Float32BufferAttribute([...top.pos, ...rim.pos], 3));
    out.setAttribute('normal', new Float32BufferAttribute([...tn, ...rim.nor], 3));
    out.setIndex([...top.idx, ...rim.idx.map(v => v + k0)]);
    g.dispose();
  }
  // the height of its top at (x, z) of the prop's frame (0 off it), so a thing set on it can sit in it
  out.userData.at = (x, z) => {
    const dx = x - cx, dz = z - cz, phi = Math.atan2(dz, dx), s = Math.hypot(dx, dz) / outline(phi), sb = 1 - lipW(phi);
    if (s >= 1) return 0;
    return s <= sb ? topY(phi, s / sb) : lipY(phi, (s - sb) / (1 - sb));
  };
  return out;
}
