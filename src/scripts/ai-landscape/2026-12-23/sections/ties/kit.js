// What every part of the pond is made with: the makers of its meshes, glows and cut-outs, which share one light, and below
// them the shapes cut from thick paper (stones, moss, grass, flowers, lily pads).
import { AdditiveBlending, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, Matrix4, Mesh, PlaneGeometry, Quaternion, ShaderMaterial, SphereGeometry, Vector3, Vector4 } from 'three';
import { CUTF, CUTV, HALOF, SOLID } from './shaders.js';

export const MIRROR = 3;                            // the layer the water sees
export const TOP = 0.56;                            // how high the moss of an islet stands over the water
const PI = Math.PI;

// islets: the five of islets.js, whose lanterns light everything here
export function createKit(ctx, islets) {
  const group = new Group(), drop = [], cuts = [];
  group.visible = false; ctx.scene.add(group);
  const U = {
    uTime: ctx.mats.shared.uTime, uMoon: { value: new Vector3(0.07, 0.181, -0.978).normalize() }, uHaze: { value: new Color('#17294E') },
    uLampP: { value: islets.map(() => new Vector3()) }, uLampC: { value: islets.map(() => new Vector3()) },
  };
  const own = (o) => { drop.push(o); return o; };
  const put = (geo, material, { order = 0, mirror = true } = {}) => {
    const m = new Mesh(own(geo), own(material));
    m.renderOrder = order; m.frustumCulled = false; if (mirror) m.layers.enable(MIRROR);
    group.add(m); return m;
  };
  const shader = (vertexShader, fragmentShader, uniforms, more = {}) => new ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...U, ...uniforms }, ...more });
  // paper with its colours on its corners, in the light of the moon and the lanterns
  const solid = (vertexShader, uniforms = {}) => shader(vertexShader, SOLID, {
    uLit: { value: 1 }, uSelf: { value: 0 }, uWalk: { value: -9 }, uWalkK: { value: 0 }, uWay: { value: 1 }, uLen: { value: 1 }, uWarm: { value: new Color('#FFC46B') }, ...uniforms,
  }, { side: DoubleSide });
  // a picture, or a part of one, seen once it is loaded
  const cutMat = (map, uniforms = {}) => {
    const m = shader(CUTV, CUTF, {
      uMap: { value: null }, uCrop: { value: new Vector4(0, 0, 1, 1) }, uKey: { value: 0 }, uOpacity: { value: 1 }, uLit: { value: 1 }, uSoft: { value: 0.02 },
      uTint: { value: new Color(1, 1, 1) }, uGlow: { value: 0 }, uFoot: { value: 0 }, ...uniforms,
    }, { transparent: true, depthWrite: false, side: DoubleSide });
    m.visible = false; map.then((t) => { if (t) { m.uniforms.uMap.value = t; m.visible = true; } });
    return m;
  };
  const halo = (size, tone, order = 4) => {
    const air = shader(CUTV, HALOF, { uColor: { value: new Color(tone) }, uAmt: { value: 0.5 } }, { transparent: true, depthWrite: false, blending: AdditiveBlending });
    return put(new PlaneGeometry(size, size), air, { order });
  };
  // a soft shadow lying on the moss
  const shade = (opacity, order) => {
    const dark = ctx.mats.paper(ctx.textures.soft(true), { side: 0, blended: true, mask: true, self: true, tint: '#04070C', opacity });
    return put(new PlaneGeometry(1, 1).rotateX(-PI / 2), dark, { order, mirror: false });
  };
  // A cut-out that stands in the pond. It turns to the camera but stays upright, so the water mirrors it well. Its x, y, z, w,
  // show, turn and squash are set by whoever made it, and place() puts them all where they are once a frame
  const cut = (url, { x = 0, y = 0, z = 0, w = 1, lit = 0.8, lean = 0.3, sway = 0, order = 5, foot = 0, glow = 0 } = {}) => {
    const map = ctx.textures.load(url), m = put(new PlaneGeometry(1, 1).translate(0, 0.5 - foot, 0), cutMat(map, { uLit: { value: lit }, uGlow: { value: glow } }), { order });
    const c = { m, x, y, z, w, lean, sway, ratio: 1, show: 1, turn: 0, u: m.material.uniforms, squash: 1 };
    map.then((t) => { if (t) c.ratio = t.image.height / t.image.width; });
    cuts.push(c); return c;
  };
  return {
    group, U, own, put, shader, solid, cutMat, halo, shade, cut,
    quad: () => new PlaneGeometry(1, 1).translate(0, 0.5, 0),
    place() {
      const eye = ctx.camera.position;
      for (const c of cuts) {
        const dx = eye.x - c.x, dz = eye.z - c.z, m = c.m;
        m.position.set(c.x, c.y, c.z); m.scale.set(c.w, c.w * c.ratio * c.squash, 1);
        m.rotation.set(-Math.atan2(eye.y - c.y, Math.hypot(dx, dz)) * c.lean, Math.atan2(dx, dz), c.turn + (ctx.reduced ? 0 : c.sway * Math.sin(ctx.time * 0.8 + c.x)), 'YXZ');
        m.visible = c.show > 0.01 && c.u.uMap.value != null; c.u.uOpacity.value = c.show;
      }
    },
    dispose() { ctx.scene.remove(group); for (const o of drop) o.dispose(); },
  };
}

// ---------------------------------------------------------------- shapes
export const random = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const colour = new Color(), a1 = new Vector3(), b1 = new Vector3(), UP = new Vector3(0, 1, 0), RIGHT = new Vector3(1, 0, 0), FRONT = new Vector3(0, 0, 1);

// A geometry from plain lists: { position: [list, 3], aP: [list, 4], ... }
export function shape(lists) {
  const g = new BufferGeometry();
  for (const [name, [list, size]] of Object.entries(lists)) g.setAttribute(name, new Float32BufferAttribute(list, size));
  return g;
}

// A heap of triangles with colours, that becomes one mesh. extra: more attributes by name and size
export function heap(extra = {}) {
  const pos = [], nor = [], col = [], more = Object.fromEntries(Object.keys(extra).map((k) => [k, []]));
  const also = (put) => { if (put) for (const [key, val] of Object.entries(put)) more[key].push(...val); };
  const paint = (c) => { colour.set(c); col.push(colour.r, colour.g, colour.b); };
  return {
    // one corner as it is
    corner(p, n, c, put) { pos.push(...p); nor.push(...n); paint(c); also(put); },
    // three corners, with one colour or one each, and flat unless normals are given
    tri(a, b, c, tone, put, normals = null) {
      let n = normals;
      if (!n) { a1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); b1.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]); a1.cross(b1).normalize(); const m = [a1.x, a1.y, a1.z]; n = [m, m, m]; }
      [a, b, c].forEach((p, k) => { pos.push(...p); nor.push(...n[k]); paint(Array.isArray(tone) ? tone[k] : tone); also(put); });
    },
    // any three.js shape, moved by a matrix. tone: a colour, or a function of the corner that gives one
    add(geo, matrix, tone, put) {
      const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal, q = new Matrix4().extractRotation(matrix);
      for (let i = 0; i < p.count; i++) {
        a1.fromBufferAttribute(p, i).applyMatrix4(matrix); b1.fromBufferAttribute(n, i).applyMatrix4(q).normalize();
        pos.push(a1.x, a1.y, a1.z); nor.push(b1.x, b1.y, b1.z); paint(typeof tone === 'function' ? tone(a1) : tone); also(put);
      }
      if (g !== geo) g.dispose(); geo.dispose();
    },
    done: () => shape({ position: [pos, 3], normal: [nor, 3], color: [col, 3], ...Object.fromEntries(Object.entries(extra).map(([k, size]) => [k, [more[k], size]])) }),
  };
}

// Where a shape stands, how large, and how it is turned: around y, then x, then z
export function mat(x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
  const turn = (axis, angle) => new Quaternion().setFromAxisAngle(axis, angle);
  return new Matrix4().compose(new Vector3(x, y, z), turn(UP, ry).multiply(turn(RIGHT, rx)).multiply(turn(FRONT, rz)), new Vector3(sx, sy, sz));
}

// A stone cut from thick paper: rings of a rough outline, each a little out of the last, with flat faces
export function stone(h, x, z, r, tall, rnd, tones) {
  const n = 17, rough = Array.from({ length: n }, () => 0.93 + rnd() * 0.13);
  const rings = [[1.0, -0.5], [1.06, -0.04], [1.03, tall * 0.42], [0.95, tall * 0.86], [0.86, tall]];
  const pts = rings.map(([k, y], j) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * PI + 0.13 * j, q = r * k * rough[i] * (0.985 + rnd() * 0.03);
    return [x + q * Math.sin(a), y + (j ? (rnd() - 0.5) * 0.05 : 0), z + q * Math.cos(a)];
  }));
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) {
    const a = pts[j][i], b = pts[j][(i + 1) % n], c = pts[j + 1][(i + 1) % n], d = pts[j + 1][i], t = tones[Math.min(tones.length - 1, j)];
    h.tri(a, b, c, t); h.tri(a, c, d, t);
  }
  const last = pts.at(-1);
  for (let i = 0; i < n; i++) h.tri(last[i], last[(i + 1) % n], [x, tall + 0.01, z], tones.at(-1));
}

// Moss: a low cushion with a scalloped edge, darker where it turns down
export function moss(h, x, z, r, y0, y1, rnd, light, dark) {
  const n = 66, lobes = 11, ph = rnd() * 9;
  const out = (a) => r * (1 + 0.045 * Math.abs(Math.sin(a * lobes * 0.5 + ph)) + 0.05 * Math.sin(a * 2 + ph) + 0.03 * Math.sin(a * 3 - ph));
  const rings = [[1.0, y0 - 0.03], [1.02, y0 + (y1 - y0) * 0.45], [0.94, y0 + (y1 - y0) * 0.86], [0.78, y1], [0.4, y1 + 0.025], [0, y1 + 0.035]];
  const P = rings.map(([k, y]) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI, q = out(a) * k; return [x + q * Math.sin(a), y, z + q * Math.cos(a)]; }));
  const N = [[0.95, 0.1], [0.85, 0.5], [0.5, 0.86], [0.12, 0.99], [0, 1], [0, 1]], tone = [dark, dark, light, light, light, light];
  const nn = (j, i) => { const a = (i / n) * 2 * PI; return [N[j][0] * Math.sin(a), N[j][1], N[j][0] * Math.cos(a)]; };
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    h.tri(P[j][i], P[j][k], P[j + 1][k], [tone[j], tone[j], tone[j + 1]], null, [nn(j, i), nn(j, k), nn(j + 1, k)]);
    h.tri(P[j][i], P[j + 1][k], P[j + 1][i], [tone[j], tone[j + 1], tone[j + 1]], null, [nn(j, i), nn(j + 1, k), nn(j + 1, i)]);
  }
}

// A bush of paper: a few round cushions
export function bush(h, x, y, z, s, rnd, light, dark) {
  for (let k = 0; k < 5; k++) {
    const a = rnd() * 6.28, d = (k ? 0.55 : 0) * s, q = s * (k ? 0.45 + rnd() * 0.3 : 0.75);
    h.add(new SphereGeometry(1, 14, 8, 0, 2 * PI, 0, PI * 0.55), mat(x + d * Math.sin(a), y, z + d * Math.cos(a), q, q * 0.82, q), (p) => (p.y - y > q * 0.42 ? light : dark));
  }
}

// A tuft of grass: blades cut from paper, bent outward
export function tuft(h, x, y, z, s, rnd) {
  const dark = '#3F5E24';
  for (let k = 0; k < 7; k++) {
    const a = rnd() * 6.28, l = s * (0.6 + rnd() * 0.6), out = l * (0.25 + rnd() * 0.5), w = 0.022 + 0.02 * rnd(), c = k % 2 ? '#9BB84E' : '#6F9A3A';
    const cx = Math.cos(a) * w, cz = -Math.sin(a) * w, mx = x + Math.sin(a) * out * 0.35, mz = z + Math.cos(a) * out * 0.35;
    const A = [x - cx, y, z - cz], B = [x + cx, y, z + cz], tip = [x + Math.sin(a) * out, y + l, z + Math.cos(a) * out];
    const C = [mx + cx * 0.8, y + l * 0.6, mz + cz * 0.8], D = [mx - cx * 0.8, y + l * 0.6, mz - cz * 0.8];
    h.tri(A, B, C, [dark, dark, c]); h.tri(A, C, D, [dark, c, c]); h.tri(D, C, tip, c);
  }
}

// A paper flower on a short stem: five petals and a gold middle
export function flower(h, x, y, z, s, rnd, tone, deep) {
  const t0 = rnd() * 6.28, lean = rnd() * 6.28, tx = Math.sin(lean) * 0.4, tz = Math.cos(lean) * 0.4, up = y + 0.1 + rnd() * 0.12;
  const at = (a, r, lift) => { const px = Math.sin(a) * r, pz = Math.cos(a) * r; return [x + px, up + lift - (px * tx + pz * tz), z + pz]; };
  h.tri([x - 0.014, y, z], [x + 0.014, y, z], [x, up, z], '#6F9A3A'); h.tri([x, y, z - 0.014], [x, y, z + 0.014], [x, up, z], '#5C8432');
  for (let k = 0; k < 5; k++) {
    const a = t0 + k * 1.2566, c = [x, up, z], tones = [deep, tone, tone];
    h.tri(c, at(a - 0.5, s * 0.72, 0.02), at(a - 0.2, s, 0.045), tones);
    h.tri(c, at(a - 0.2, s, 0.045), at(a + 0.2, s, 0.045), tones);
    h.tri(c, at(a + 0.2, s, 0.045), at(a + 0.5, s * 0.72, 0.02), tones);
  }
  for (let k = 0; k < 6; k++) h.tri([x, up + 0.05, z], at(k * 1.0472, s * 0.26, 0.022), at((k + 1) * 1.0472, s * 0.26, 0.022), '#F2B43E');
}

// A lily pad: a flat round leaf with a slit
export function pad(h, x, z, r, turn, tone, edge) {
  const n = 22, y = 0.035, open = 0.34, p = (q, k, yy) => [x + r * k * Math.sin(q), yy, z + r * k * Math.cos(q)];
  for (let i = 0; i < n; i++) {
    const a = turn + open / 2 + ((2 * PI - open) * i) / n, b = turn + open / 2 + ((2 * PI - open) * (i + 1)) / n;
    h.tri(p(a, 0.86, y), p(b, 0.86, y), [x, y - 0.004, z], [tone, tone, edge]);
    h.tri(p(a, 1, y + 0.035), p(b, 1, y + 0.035), p(b, 0.86, y), [edge, edge, tone]);
    h.tri(p(a, 1, y + 0.035), p(b, 0.86, y), p(a, 0.86, y), [edge, tone, tone]);
  }
}
