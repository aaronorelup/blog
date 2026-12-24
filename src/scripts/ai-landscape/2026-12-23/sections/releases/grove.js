// The grove: where everything stands and hangs, the bamboo, the light through it and the petals on the wind. Places are
// given in shares of the window as it is seen from a stop, so the scene fits any window (createView turns them into the world).
import {
  AdditiveBlending, BufferGeometry, CanvasTexture, CatmullRomCurve3, DoubleSide, Float32BufferAttribute, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh,
  NoColorSpace, PlaneGeometry, RepeatWrapping, Vector3, Vector4,
} from 'three';
import { lerp } from '../../core/clock.js';
import { blurred } from '../../scene/textures.js';
import { sheet } from './paper.js';
import { beamFrag, beamVert, BOX, FAR, leafFrag, leafVert, NEAR, petalFrag, petalVert, stemFrag, stemVert, TALL } from './shaders.js';

export const TAN = Math.tan((12 * Math.PI) / 180);     // half the lens
export const UP = new Vector3(0, 1, 0);

// Where the strips hang, in the order of the list: [x of its middle, y of its top, height, 0 the near bough or 1 the far one].
// The far ones hang high. A near one hangs in a gap between them, or under them with only its cord in the gap, so the mouse
// can swing the camera all the way and no name is ever behind another strip
export const HANG = [
  [[0.772, 0.26, 0.64, 0], [0.864, 0.5, 0.41, 0], [0.578, 0.33, 0.57, 0], [0.48, 0.12, 0.355, 1],
    [0.431, 0.495, 0.41, 0], [0.383, 0.145, 0.335, 1], [0.673, 0.15, 0.36, 1], [0.912, 0.12, 0.35, 1]],
  [[0.199, 0.235, 0.68, 0], [0.389, 0.39, 0.51, 0], [0.3015, 0.125, 0.36, 1], [0.525, 0.495, 0.42, 0], [0.108, 0.5, 0.42, 0],
    [0.062, 0.135, 0.35, 1], [0.4765, 0.12, 0.36, 1], [0.5715, 0.145, 0.36, 1], [0.632, 0.205, 0.35, 1]],
];
export const HANG_PHONE = [
  [[0.365, 0.37, 0.33, 0], [0.587, 0.395, 0.29, 0], [0.15, 0.385, 0.285, 0], [0.25, 0.13, 0.212, 1],
    [0.8, 0.38, 0.285, 0], [0.895, 0.14, 0.205, 1], [0.47, 0.125, 0.212, 1], [0.69, 0.13, 0.212, 1]],
  [[0.39, 0.37, 0.33, 0], [0.61, 0.39, 0.29, 0], [0.287, 0.13, 0.212, 1], [0.82, 0.38, 0.285, 0], [0.18, 0.39, 0.285, 0],
    [0.08, 0.14, 0.2, 1], [0.5, 0.125, 0.212, 1], [0.713, 0.13, 0.212, 1], [0.92, 0.14, 0.2, 1]],
];
// The boughs of each stop, the near one then the far one: [x, y, distance from the camera]
const BOUGH = [
  [[[1.12, 0.12, 12.2], [1.0, 0.055, 12.5], [0.86, 0.03, 12.8], [0.7, 0.028, 13.0], [0.55, 0.042, 13.2], [0.415, 0.082, 13.4]],
    [[1.08, -0.02, 16.2], [0.93, 0.03, 16.1], [0.74, 0.05, 16.0], [0.56, 0.05, 15.9], [0.42, 0.075, 15.9], [0.305, 0.17, 16.0]]],
  [[[-0.1, 0.19, 11.6], [0.02, 0.105, 11.9], [0.16, 0.07, 12.2], [0.32, 0.042, 12.6], [0.47, 0.055, 12.9], [0.585, 0.13, 13.1]],
    [[-0.08, 0.02, 16.2], [0.07, 0.06, 16.1], [0.26, 0.05, 16.0], [0.46, 0.05, 16.0], [0.6, 0.09, 16.1], [0.7, 0.18, 16.2]]],
];
// The stalks: [x, distance, radius, gold]. The shafts of light: [x, y, distance, width]
const STALKS = [
  [[1.055, 12.2, 0.25, 0], [1.05, 17.0, 0.17, 1], [1.1, 17.8, 0.24, 0]],
  [[-0.045, 11.6, 0.25, 0], [0.016, 17.0, 0.19, 1], [-0.05, 17.6, 0.24, 0]],
];
const BEAMS = [
  [[0.36, 0.3, 14.6, 0.17], [0.56, 0.38, 14.8, 0.1], [0.74, 0.34, 15.0, 0.2]],
  [[0.3, 0.36, 14.2, 0.2], [0.52, 0.4, 14.4, 0.11], [0.74, 0.44, 14.6, 0.24]],
];
const RING = 0.92;                                     // from one ring of a bough to the next

// The window as it is seen from a stop. Call from(stop) first: the rest is told from there
//   put(x, y, d, out)     the point of the world at (x, y) of the window, d in front of the camera
//   depth, x, y (point)   how far in front a point is, and where it is in the window
export function createView(ctx) {
  const ahead = new Vector3(), right = new Vector3(), up = new Vector3(), q = new Vector3();
  let pose = null;
  const view = {
    ahead, right, up, eye: new Vector3(),
    from(stop) {
      pose = ctx.rig.pose(stop); view.eye.copy(pose.pos);
      ahead.subVectors(pose.look, pose.pos).normalize(); right.crossVectors(ahead, UP).normalize(); up.crossVectors(right, ahead);
    },
    put(x, y, d, out) {
      const h = 2 * d * TAN;
      return out.copy(pose.pos).addScaledVector(ahead, d).addScaledVector(right, (x - pose.cx) * h * ctx.camera.aspect).addScaledVector(up, -(y - pose.cy) * h);
    },
    depth: (point) => q.subVectors(point, pose.pos).dot(ahead),
    x(point) { const d = view.depth(point); return pose.cx + q.dot(right) / (2 * d * TAN * ctx.camera.aspect); },
    y(point) { const d = view.depth(point); return pose.cy - q.dot(up) / (2 * d * TAN); },
  };
  return view;
}

// The shade of leaves that moves over everything
export function drawShade(rnd) {
  const [c, g] = sheet(256, 256);
  g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
  blurred(g, 5, '#fff', () => {
    for (let i = 0; i < 34; i++) {
      const x = rnd() * 256, y = rnd() * 256, a = 0.9 + rnd() * 1.3, l = 26 + rnd() * 34;
      for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) {
        g.save(); g.translate(x + ox, y + oy); g.rotate(a); g.beginPath(); g.ellipse(0, 0, l, 4.5, 0, 0, 7); g.fill(); g.restore();
      }
    }
  });
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = NoColorSpace;
  return t;
}

// one leaf, folded along its middle: its foot at 0, its tip at y = 1
function leafShape() {
  const g = new BufferGeometry(), P = [], N = [], U = [], I = [], n = 7;
  for (let i = 0; i <= n; i++) {
    const t = i / n, w = 0.5 * 1.75 * Math.pow(t, 0.55) * Math.pow(1 - t, 0.85), z = -0.24 * t * t;
    for (const s of [-1, 0, 1]) { P.push(s * w, t, z + (s ? 0 : 0.18 * w)); N.push(s * 0.42, 0.2 * t, 1); U.push(0.5 + s * 0.5, t); }
    if (i) for (const k of [0, 1]) { const a = (i - 1) * 3 + k; I.push(a, a + 1, a + 4, a, a + 4, a + 3); }
  }
  return shaped(g, { position: [P, 3], normal: [N, 3], uv: [U, 2] }, I);
}
export function shaped(g, lists, index) {
  for (const [name, [list, n]] of Object.entries(lists)) g.setAttribute(name, new Float32BufferAttribute(list, n));
  g.setIndex(index);
  return g;
}

// The bamboo: stalks, boughs and leaves, grown for this window. bobs[g] is how far the boughs of stop g give just now
export function createBamboo(ctx, { root, paints, rnd, view, table }) {
  const { phone } = ctx;
  const bobs = [{ value: 0 }, { value: 0 }];
  const stemMats = bobs.map((uBob) => paints.make(stemVert, stemFrag, { uBob }));
  const leafMats = bobs.map((uBob) => paints.make(leafVert, leafFrag, { uBob }, { side: DoubleSide }));
  const leaf = leafShape(), groves = [null, null];
  const M = new Matrix4(), v = new Vector3(), n = new Vector3(), X = new Vector3(), Y = new Vector3(), Z = new Vector3();
  let wood, leaves, places;                             // of the grove that is growing now

  // is this point in front of a strip's writing?
  function covers(at) {
    const d = view.depth(at), x = view.x(at), y = view.y(at);
    if (phone && y < 0.09 && x > 0.4) return true;                              // (and the page's own line at the top of a phone)
    for (const [sx, sy, h, far] of places) {
      if (d < (far ? FAR : NEAR) && Math.abs(x - sx - 0.003) < h / TALL / ctx.camera.aspect / 2 + 0.026 && y > sy - 0.012 && y < sy + h) return true;
    }
    return false;
  }
  // one round stem through some points, r0 thick at its foot and r1 at its end. weight(t): how much of the bob it takes
  function stem(points, r0, r1, { spacing = 0, gold = 0, start = 0, weight }) {
    const { P, N, U, S, I } = wood, curve = new CatmullRomCurve3(points), len = curve.getLength(), thick = r0 > 0.05;
    const n1 = Math.max(3, Math.round(len / (thick ? 0.16 : 0.1))), m = thick ? 14 : 6, frames = curve.computeFrenetFrames(n1), first = P.length / 3;
    for (let i = 0; i <= n1; i++) {
      const t = i / n1, along = start + t * len, c = curve.getPointAt(t), d = spacing ? Math.abs(((along / spacing + 0.5) % 1) - 0.5) * spacing : 1;
      const rad = lerp(r0, r1, t) * (1 + (spacing ? 0.13 * Math.exp(-(d * d) / 0.0016) : 0));
      for (let j = 0; j <= m; j++) {
        const a = (j / m) * 6.28318; n.set(0, 0, 0).addScaledVector(frames.normals[i], Math.cos(a)).addScaledVector(frames.binormals[i], Math.sin(a));
        P.push(c.x + n.x * rad, c.y + n.y * rad, c.z + n.z * rad); N.push(n.x, n.y, n.z); U.push(j / m, t); S.push(along, spacing, gold, weight(t));
      }
      if (i) for (let j = 0; j < m; j++) { const b = first + (i - 1) * (m + 1) + j; I.push(b, b + m + 1, b + 1, b + 1, b + m + 1, b + m + 2); }
    }
    return curve;
  }
  // a twig with a fan of leaves at its end, unless something is written behind it
  function spray(from, dir, len, count, size, weight) {
    const mid = from.clone().addScaledVector(dir, len * 0.55), tip = from.clone().addScaledVector(dir, len); tip.y -= len * 0.22;
    for (let k = 1; k <= 4; k++) if (covers(v.copy(from).addScaledVector(dir, (len * k) / 4))) return;
    const way = [from.clone(), mid, tip], c = new CatmullRomCurve3(way), had = leaves.length;
    for (let k = 0; k < count; k++) {
      const t = count === 1 ? 1 : 0.45 + (0.55 * k) / (count - 1), at = c.getPointAt(t), side = k % 2 ? 1 : -1;
      v.set(side * (0.35 + 0.5 * rnd()) * (k === count - 1 ? 0.2 : 1), -0.55 - 0.5 * rnd(), (rnd() - 0.4) * 0.6);
      Y.copy(dir).multiplyScalar(0.8).add(v).normalize();
      Z.set((rnd() - 0.5) * 0.7, 0.35, 1); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y);
      const l = size * (0.75 + 0.5 * rnd()), w = l * (0.17 + 0.05 * rnd());
      if ([1, 0.75, 0.5, 0.25].some((s) => covers(v.copy(at).addScaledVector(Y, l * s)))) continue;
      M.makeBasis(X.clone().multiplyScalar(w), Y.clone().multiplyScalar(l), Z.clone().multiplyScalar(l)).setPosition(at);
      leaves.push([M.clone(), rnd(), rnd() * 6.28, weight]);
    }
    if (leaves.length > had) stem(way, 0.018, 0.006, { gold: 0.35, weight: () => weight });      // (no bare twigs)
  }
  // the stalks stand in the ground and go up out of the picture. In a narrower window the near one steps aside
  function stalks(g) {
    const aside = (g ? -0.19 : 0.19) * (1 - Math.min(1, ctx.camera.aspect / 2.08)), k2 = phone ? 0.7 : 1, foot = new Vector3();
    STALKS[g].forEach(([x, d, rad, gold], k) => {
      view.put(phone && k < 2 ? (g ? -0.16 + 0.09 * k : 1.16 - 0.09 * k) : x + (k ? 0 : aside), 0.6, d, foot);
      const lean = (g ? 1 : -1) * (0.12 + 0.1 * k), at = (dx, y) => new Vector3(foot.x + lean * dx, y, foot.z);
      stem([at(0, -0.1), at(0.4, 4), at(1.4, 8.6), at(2.6, 13)], rad * k2, rad * 0.8 * k2, { spacing: 1.55 + 0.2 * k, gold, start: k * 0.7, weight: () => 0 });
    });
  }
  // the boughs reach in over the strips. Each grows its leaves at its rings
  function bough(g, far) {
    const points = BOUGH[g][far].map(([x, y, d]) => view.put(phone ? (g ? x * 1.75 : 1 - (1 - x) * 1.75) : x, phone ? y * 0.4 + 0.082 : y, d, new Vector3()));
    const curve = stem(points, far ? 0.1 : 0.115, 0.026, { spacing: RING, weight: (t) => t * t }), len = curve.getLength();
    for (let k = 1; k <= Math.floor(len / RING) * 2; k++) {
      const t = (k * RING) / 2 / len; if (t > 0.995) break;
      const at = curve.getPointAt(t), along = curve.getTangentAt(t), end = t > 0.86, down = end || rnd() < 0.36;
      const dir = new Vector3((rnd() - 0.5) * 0.7, down ? -0.35 - 0.3 * rnd() : 0.45 + 0.5 * rnd(), far ? -0.5 + rnd() * 0.7 : (rnd() - 0.55) * 1.1);
      dir.addScaledVector(along, 0.75).normalize();
      spray(at, dir, 0.32 + 0.4 * rnd(), 3 + Math.floor(rnd() * 3), (far ? 0.78 : 0.72) * (end ? 1.15 : 1), t * t);
    }
    return curve;
  }
  function clear(g) { if (groves[g]) for (const m of groves[g]) { root.remove(m); m.geometry.dispose(); if (m.isInstancedMesh) m.dispose(); } groves[g] = null; }

  return {
    bobs,
    // grow the grove of stop g (the view stands there). Gives the curves of its two boughs, for the cords
    grow(g) {
      clear(g);
      rnd.start(41 + g * 1000);
      wood = { P: [], N: [], U: [], S: [], I: [] }; leaves = []; places = table[g];
      stalks(g);
      const curves = [bough(g, 0), bough(g, 1)];
      const stems = new Mesh(shaped(new BufferGeometry(), { position: [wood.P, 3], normal: [wood.N, 3], uv: [wood.U, 2], aStem: [wood.S, 4] }, wood.I), stemMats[g]);
      const fan = new InstancedMesh(leaf.clone(), leafMats[g], leaves.length), a = new Float32Array(leaves.length * 3);
      leaves.forEach(([m, tone, phase, weight], k) => { fan.setMatrixAt(k, m); a.set([tone, phase, weight], k * 3); });
      fan.geometry.setAttribute('aLeaf', new InstancedBufferAttribute(a, 3));
      stems.frustumCulled = fan.frustumCulled = false;
      root.add(stems, fan); groves[g] = [stems, fan];
      return curves;
    },
    dispose() { clear(0); clear(1); leaf.dispose(); },
  };
}

// The morning sun, in long soft shafts between the near strips and the far ones
export function createBeams(ctx, { root, paints, view }) {
  const flat = new PlaneGeometry(1, 1), M = new Matrix4(), back = new Vector3();
  const beams = BEAMS.map((list, g) => list.map((_, k) => {
    const m = new Mesh(flat, paints.make(beamVert, beamFrag, { uAt: { value: k + g * 3 } }, { transparent: true, depthWrite: false, blending: AdditiveBlending }));
    m.renderOrder = 8; m.frustumCulled = false; root.add(m);
    return m;
  }));
  return {
    lay(g) {
      M.makeBasis(view.right, view.up, back.copy(view.ahead).negate());
      beams[g].forEach((m, k) => {
        const [x, y, near, wide] = BEAMS[g][k], d = ctx.phone ? near + 5 : near, h = 2 * d * TAN;
        view.put(x, y, d, m.position); m.scale.set(wide * h * 1.9, h * 1.75, 1);
        m.quaternion.setFromRotationMatrix(M); m.rotateZ(0.52);
      });
    },
    dispose() { flat.dispose(); },
  };
}

// Petals and leaves on the wind. They keep off the words, and off the strips when they fly in front of them
export function createPetals(ctx, { root, paints, rnd, view, table }) {
  const n = ctx.reduced ? 0 : ctx.quality.small ? 60 : 190;
  const g = new PlaneGeometry(1, 1.25, 4, 4), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i) / 1.25 + 0.5, w = Math.pow(Math.sin(Math.PI * Math.min(1, 0.08 + y * 0.86)), 0.75);
    pos.setX(i, x * w); pos.setZ(i, 0.55 * x * x * w - 0.22 * (y - 0.5) * (y - 0.5));
  }
  g.computeVertexNormals();
  const at = new Float32Array(n * 3), dice = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { at.set([rnd() * BOX[0], rnd() * BOX[1], rnd() * BOX[2]], i * 3); dice.set([rnd(), rnd(), rnd(), rnd()], i * 4); }
  g.setAttribute('aAt', new InstancedBufferAttribute(at, 3)); g.setAttribute('aRnd', new InstancedBufferAttribute(dice, 4));
  const words = { value: new Vector4(9, 9, 9, 9) }, hang = { value: new Vector4(9, 9, 9, 9) };
  const m = new InstancedMesh(g, paints.make(petalVert, petalFrag, { uWords: words, uHang: hang }, { side: DoubleSide }), Math.max(1, n));
  m.count = n; m.frustumCulled = false; root.add(m);
  // of each stop: two corners of its words and two of its strips
  const corners = [0, 1].map(() => [0, 1, 2, 3].map(() => new Vector3())), a = new Vector3(), b = new Vector3();
  const box = (from, to, out) => { a.copy(from).project(ctx.camera); b.copy(to).project(ctx.camera); out.set(a.x, b.y, b.x, a.y); };
  return {
    lay(g1, [x0, y0, x1, y1]) {
      const [w0, w1, h0, h1] = corners[g1], xs = table[g1].map((p) => p[0]);
      view.put(x0, y0, 21, w0); view.put(x1, y1, 21, w1);
      view.put(Math.min(...xs) - 0.06, 0.1, 13, h0); view.put(Math.max(...xs) + 0.07, 0.95, 13, h1);
    },
    // where the words and the strips of stop g are in the window now
    update(g1) {
      const [w0, w1, h0, h1] = corners[g1];
      if (ctx.phone) words.value.set(-1.2, -1.2, 1.2, -0.52); else box(w0, w1, words.value);      // (on a phone the words are the foot of the page)
      box(h0, h1, hang.value);
    },
    dispose() { g.dispose(); m.dispose(); },
  };
}
