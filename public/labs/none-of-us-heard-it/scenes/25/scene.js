// Song 25, South Is Behind You. Black lake water seen from a boat: my own head in it, and a goose that is a pair of hands. README.md says how it is made.
import * as G from './shaders.js';
export const arrives = 'own';
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, ramp = (t, a, b) => ease((t - a) / (b - a));
const keys = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mix(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K.at(-1)[1]; };
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export default async function scene({ kit, size, safe }) {
  const [N, F, H, list] = await Promise.all([kit.notes(), kit.json('flight.json'), kit.json('hand.json'), kit.json('media.json')]);
  const { THREE: T, renderer } = await kit.three(), tex = async (f) => { if (!list[f]) return null; const x = await kit.texture(f); x.colorSpace = T.NoColorSpace; x.needsUpdate = true; return x; };
  renderer.autoClear = false; renderer.outputColorSpace = T.LinearSRGBColorSpace;
  const none = new T.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); none.needsUpdate = true;
  const [tSky, tCloud, tLamp, tStar, tBack, tEyes, tRim, tOn, tOff, tSkin] = await Promise.all(['sky.webp', 'cloud.webp', 'face-lamp.webp', 'face-star.webp', 'head-back.webp', 'eyes.webp', 'rim.webp', 'lamp-on.webp', 'lamp-off.webp', 'hands.webp'].map(tex)); if (tCloud) { tCloud.wrapS = tCloud.wrapT = T.MirroredRepeatWrapping; } if (tSky) tSky.wrapS = tSky.wrapT = T.MirroredRepeatWrapping;
  const before = kit.before();

  // ---- paper: a tile of 512 with four noises (tooth, flat strokes, blots, big blots)
  const paper = await (async () => {
    const n = 512, r = kit.random(25), out = new Uint8Array(n * n * 4), at = (a, m, x, y) => a[((y % m + m) % m) * m + ((x % m + m) % m)];
    const soft = (m) => { const a = Float32Array.from({ length: m * m }, () => r()), k = n / m; return (x, y) => { const u = x / k, v = y / k, i = Math.floor(u), j = Math.floor(v), f = ease(u - i), g = ease(v - j); return mix(mix(at(a, m, i, j), at(a, m, i + 1, j), f), mix(at(a, m, i, j + 1), at(a, m, i + 1, j + 1), f), g); }; };
    const fine = Float32Array.from({ length: n * n }, () => r()), m4 = soft(256), m2 = soft(128), b1 = soft(32), b2 = soft(16), c1 = soft(8), c2 = soft(4), s = Float32Array.from({ length: n * n }, () => r()); await kit.breathe();
    for (let y = 0; y < n; y++) { if (y % 90 === 89) await kit.breathe(); let run = 0; const L = 34; for (let x = -L; x < n; x++) { run = run * .90 + s[y * n + ((x + n) % n)] * .10; if (x >= 0) { const i = (y * n + x) * 4; out[i + 1] = 255 * clamp((run - .5) * 2.6 + .5 + (m2(x, y) - .5) * .5); out[i] = 255 * clamp(fine[y * n + x] * .35 + m4(x, y) * .65); out[i + 2] = 255 * clamp((b1(x, y) * .65 + b2(x, y) * .35 - .5) * 1.5 + .5); out[i + 3] = 255 * clamp((c1(x, y) * .6 + c2(x, y) * .4 - .5) * 1.5 + .5); } } }
    const x = new T.DataTexture(out, n, n); x.wrapS = x.wrapT = T.RepeatWrapping; x.magFilter = T.LinearFilter; x.minFilter = T.LinearMipmapLinearFilter; x.generateMipmaps = true; x.needsUpdate = true; return x;
  })();

  // ---- cameras in css pixels, y down
  const cam = new T.OrthographicCamera(0, 1, 0, 1, 1, 100000); cam.position.z = 50000;
  const world = new T.Scene(), birds = new T.Scene(), rings = new T.Scene(), sheet = new T.Scene(), things = new T.Scene(), plane = new T.PlaneGeometry(1, 1), full = new T.PlaneGeometry(2, 2);
  const mat = (vertexShader, fragmentShader, uniforms = {}, more = {}) => new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms, side: T.DoubleSide, depthTest: false, depthWrite: false, ...more }), u = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
  const v2 = () => new T.Vector2(), add = (s, g, m, o) => { const x = new T.Mesh(g, m); x.frustumCulled = false; x.renderOrder = o; s.add(x); return x; };
  const sky = add(world, full, mat(G.fullVertex, G.skyFragment, u({ tSky: tSky ?? none, tCloud: tCloud ?? none, haveSky: tSky ? 1 : 0, haveCloud: tCloud ? 1 : 0, win: v2(), mid: v2(), U: 1, stars: 1, cloudEdge: 0, cloudDrift: 0, cloudLight: .5, brass: 0, moon: 0, moonUp: 0, moonAt: v2(), turn: 0, t: 0, far: 0 })), 0);
  const head = add(world, plane, mat(G.flatVertex, G.headFragment, u({ tA: tLamp ?? none, tB: tStar ?? none, tC: tBack ?? none, tE: tEyes ?? none, look: new T.Vector4(), lamp: 1, star: 0, back: 0, flicker: 1 }), { transparent: true, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor }), 1);

  // ---- hands
  await kit.breathe();
  const handGeometry = (J, most) => {
    const g = new T.InstancedBufferGeometry(), i16 = (k, s = J.scale) => new T.BufferAttribute(Float32Array.from(new Int16Array(bytes(J[k]).buffer), (x) => x * s), 3), i8 = (k) => new T.BufferAttribute(Float32Array.from(new Int8Array(bytes(J[k]).buffer), (x) => x / 127), 3);
    g.setAttribute('position', i16('p')); g.setAttribute('d', i16('d')); g.setAttribute('e', i16('e')); g.setAttribute('r', i16('r')); g.setAttribute('n0', i8('n0')); g.setAttribute('n1', i8('n1')); g.setAttribute('finger', new T.BufferAttribute(Float32Array.from(bytes(J.f)), 1)); g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(J.tri).buffer), 1));
    for (const k of 'ABCDE') { const a = new T.InstancedBufferAttribute(new Float32Array(most * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute('i' + k, a); } g.instanceCount = 0; return g;
  };
  const skin = { tSkin: { value: tSkin ?? none }, haveSkin: { value: tSkin ? 1 : 0 } }, handMat = (more) => mat(G.handVertex, G.handFragment, skin, more), solid = { depthTest: true, depthWrite: true };
  const smoke = add(birds, handGeometry(H.light, 16), handMat({ transparent: true, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor }), 2);
  const many = add(birds, handGeometry(H.light, 100), handMat(solid), 3), her = add(birds, handGeometry(H.full, 2), handMat(solid), 4);
  await kit.breathe();
  // one bird = two hands. o: x y size turn flap[2] tilt z curl[2][4] thumb[2] heat light ghost lag lx ly seed
  const putBird = (g, i, o) => { const a = g.attributes; for (const s of [0, 1]) { const k = i * 2 + s, c = o.curl[s] ?? o.curl[0]; a.iA.setXYZW(k, o.x, o.y, o.size, o.turn); a.iB.setXYZW(k, s ? -1 : 1, o.flap[s], o.tilt, o.z ?? 0); a.iC.setXYZW(k, c[0], c[1], c[2], c[3]); a.iD.setXYZW(k, o.thumb[s], o.heat, o.light, o.ghost ?? 0); a.iE.setXYZW(k, o.lag ?? 0, o.lx ?? .5, o.ly ?? .7, (o.seed ?? 0) + s * .37); } };
  const sent = (g, n) => { g.instanceCount = n * 2; for (const k of 'ABCDE') g.attributes['i' + k].needsUpdate = true; };

  // ---- rings
  const RMAX = 320, ringGeo = new T.InstancedBufferGeometry(); ringGeo.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3)); ringGeo.setIndex([0, 1, 2, 2, 1, 3]);
  for (const k of ['iA', 'iB']) { const a = new T.InstancedBufferAttribute(new Float32Array(RMAX * 4), 4); a.setUsage(T.DynamicDrawUsage); ringGeo.setAttribute(k, a); }
  add(rings, ringGeo, mat(G.ringVertex, G.ringFragment, {}, { transparent: true, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor }), 0);
  const wt = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }), bt = new T.WebGLRenderTarget(4, 4, { depthBuffer: true, samples: 4 }), rt = new T.WebGLRenderTarget(4, 4, { depthBuffer: false, type: T.HalfFloatType }); for (const x of [wt, bt, rt]) { x.texture.colorSpace = T.NoColorSpace; x.texture.generateMipmaps = false; }
  const S = add(sheet, full, mat(G.fullVertex, G.sheetFragment, u({ tWorld: wt.texture, tBirds: bt.texture, tRings: rt.texture, tPaper: paper, tBefore: before.texture, win: v2(), mid: v2(), px: v2(), beforeSize: v2().set(before.w, before.h), U: 1, t: 0, heave: 0, tear: 0, tearT: 0, enter: 1, boil: v2(), fade: 1, night: 1, glow: new T.Vector3(), silver: new T.Vector3(), herd: new T.Vector3(0, 300, 0), holes: Array.from({ length: 10 }, () => new T.Vector4()) })), 0);
  const thing = (t, o) => add(things, plane, mat(G.flatVertex, G.thingFragment, u({ map: t ?? none, have: t ? 1 : 0, warm: 1, cold: .4, flame: 0, at: v2(), lit: new T.Vector3() }), { transparent: true }), o), rim = thing(tRim, 0), lamp = thing(tOn, 1), out = thing(tOff, 1);

  // ---- the map. Up is ahead of the boat, down is behind it. Near things keep their place, far things are drawn close to the edge
  let L = { cx: 0, cy: 0, RX: 1, RY: 1, U: 1 };
  const place = (f) => { const s = f?.safe ?? safe, RY = .445 * s.h, RX = Math.min(.485 * s.w, 1.86 * RY); L = { cx: s.x + s.w / 2, cy: s.y + s.h * .485, RX, RY, U: Math.min(.485 * s.h, RX * 1.12) / 470, s }; };
  const near = (d) => d <= 27 ? .93 * Math.log(1 + d / 1.1) / Math.log(1 + 27 / 1.1) : .93 + .07 * (1 - Math.exp(-Math.log(d / 27) / 1.4));
  const at = (x, y) => { const d = Math.hypot(x, y) + 1e-6, m = near(d); return [x / d * m, -y / d * m]; };      // -1..1 in the ellipse
  const sizeOf = (d) => 560 * (1 + Math.max(0, d - 2.6) / 9) ** -.47;
  const cub = (A, x) => { const i = clamp(Math.floor(x), 1, A.length - 3), f = clamp(x - i, 0, 1), a = A[i - 1], b = A[i], c = A[i + 1], d = A[i + 2]; return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); };
  const goose = (t) => { const i = t / F.step; return [cub(F.x, i), cub(F.y, i), cub(F.z, i), cub(F.shift, i)]; };

  // ---- how a pair of hands beats. One wingbeat: the thumb strikes and the wings go down, the fingers snap and they come up
  const DOWN = .56, beat = (x) => x < DOWN ? Math.cos(PI * ease(Math.pow(x / DOWN, .72))) : -Math.cos(PI * (x - DOWN) / (1 - DOWN));
  const snap = (age, wait) => age < .5 && age >= 0 ? -Math.exp(-age / .09) * 1. : 0, hook = (wait) => wait < .09 ? ease(1 - wait / .09) * .75 : 0;
  function wings(t) {
    const b = N.last('her-left/beat', t), n = N.next('her-left/beat', t), o = { flap: [0, 0], thumb: [0, 0], curl: [[0, 0, 0, 0], [0, 0, 0, 0]], lag: 0, on: 0 }; let ang = .12, lag = 0, up = 0;
    if (b && b.age < b.d) { const x = b.age / b.d, A = .55 + .5 * b.v; ang = beat(x) * A * .56 + .14; lag = (x < DOWN ? .55 * Math.sin(PI * x / DOWN) : -.5 * Math.sin(PI * (x - DOWN) / (1 - DOWN))) * A; up = x > DOWN ? Math.sin(PI * (x - DOWN) / (1 - DOWN)) : 0; o.on = 1; }
    else { const since = b ? b.age - b.d : 9; ang = mix(.12, .72, n ? ease(1 - n.wait / .16) : 0); if (since < .3 && b) ang = mix((.55 + .5 * b.v) * .56 + .14, ang, ease(since / .3)); }
    const p = N.last('her-push', t), q = N.last('her-push/dead', t), s = p && (!q || p.t > q.t) ? p : q, w = Math.min(N.next('her-push', t)?.wait ?? 9, N.next('her-push/dead', t)?.wait ?? 9), pl = N.last('her-pull', t), pw = N.next('her-pull', t)?.wait ?? 9;
    const strike = (s ? s.v * Math.exp(-s.age / .10) * 1.25 : 0) - (w < .08 ? ease(1 - w / .08) * .6 : 0), pull = (pl ? snap(pl.age) * (.55 + .45 * pl.v) : 0) + hook(pw), g = N.last('her-push/glide', t), h = N.last('her-hang', t), gl = Math.max(g && g.age < g.d ? ease(g.age / .5) * ease((g.d - g.age) / .2) : 0, h && h.age < h.d ? ease(h.age / .8) * ease((h.d - h.age) / 1.5) : 0), tr = gl * .30 * Math.sin(2 * PI * 4.3 * t);
    for (const k of [0, 1]) { o.flap[k] = ang; o.thumb[k] = strike * (k ? .8 : 1); const c = up * .34 + (o.on ? 0 : -.05); o.curl[k] = [c + pull * 1. + (k ? 0 : tr), c + pull * .85, c * 1.1 + pull * .5, c * 1.2 + pull * .3]; }
    const c = N.last('her-calls', t), cw = N.next('her-calls', t)?.wait ?? 9;                      // a call: the two hands shut like a beak, a short one, then they tear open
    if (cw < .20) { const k = ease(1 - cw / .20) * (cw < .1 ? .75 + .25 * Math.cos((.1 - cw) / .1 * 2 * PI) : 1); for (const i of [0, 1]) o.flap[i] = mix(o.flap[i], 1.02, k); }
    if (c && c.age < .8) { const k = Math.exp(-c.age / .22) * (1 - ease((c.age - .4) / .4)); for (const i of [0, 1]) { o.flap[i] = mix(o.flap[i], -.08, clamp(k * 1.6)); for (let j = 0; j < 4; j++) o.curl[i][j] -= k * .8; o.thumb[i] -= k; } }
    o.shut = cw < .20 ? 1 : 0; o.lag = lag; return o;
  }
  function heroAt(t) {
    const [x, y, z, sh] = goose(t), a = goose(t - .06), b = goose(t + .06), d = Math.hypot(x, y, z - 1.05), p = at(x, y), pa = at(a[0], a[1]), pb = at(b[0], b[1]), w = wings(t);
    const hx = (pb[0] - pa[0]) * L.RX, hy = (pb[1] - pa[1]) * L.RY, a2 = goose(t - .35), b2 = goose(t + .35), v1 = [x - a2[0], y - a2[1]], v3 = [b2[0] - x, b2[1] - y], cr = (v1[0] * v3[1] - v1[1] * v3[0]) / (.35 ** 3) / Math.max(4, Math.hypot(v1[0], v1[1]) / .35), bank = clamp(Math.atan(cr / 9.8) * .55, -.55, .55);
    for (const k of [0, 1]) { const q = w.flap[k] + (k ? -.5 : .5) * bank; w.flap[k] = w.shut > .02 ? q : clamp(q, -.50, .78); }      // never edge-on: one always sees two hands
    const size = sizeOf(d) * L.U, turn = Math.atan2(hx, -hy), low = size * (.36 + .16 * Math.abs(Math.sin(turn))), y0 = L.cy + p[1] * L.RY, over = y0 - low, soft = size * .22;      // she never goes over the upper edge: hands cut in half are no hands
    return { ...w, x: L.cx + p[0] * L.RX, y: low + .5 * (over + Math.sqrt(over * over + soft * soft)), size, turn, tilt: .42 * clamp(d / 30) , d, heat: clamp(.5 - .5 * sh * 1.05), seed: .2 };
  }
  // ---- the forty-eight. They fly the whole song long, straight south; the first of them is over us at F.TF
  const C = 337.5, B = F.flock.map((b, i) => ({ ...b, i, off: .085 * b.skein - .35 * b.y / C, E: Float32Array.from(b.beats, (q) => q[1]), T0: Float32Array.from(b.beats, (q) => q[0]), jit: Math.sin(i * 12.9898) * .5 }));
  const lagY = (b, t) => { let y = b.y + F.fast * (F.TF - t), te = t; for (let k = 0; k < 3; k++) { te = t - Math.hypot(b.x, y, b.z) / C; y = b.y + F.fast * (F.TF - te); } return [y, te]; };
  const skX = [0, -1, 1], flockY = (y) => { const a = Math.abs(y), m = a < 27 ? near(a) : .93 - .13 * ramp(Math.log(a), Math.log(40), Math.log(330)) * (y > 0 ? 1 : -1.2) + .0; return y > 0 ? -m : m; };
  function flockAt(b, t) {
    const [y, te] = lagY(b, t), lead = y - b.y + [0, 0, 0][b.skein], ly = y - (b.y - [0, 13, 25][b.skein]) + [0, 13, 25][b.skein], d = Math.hypot(y, b.z - 1), size = 520 * (1 + Math.max(0, d - 4) / 9) ** -.76 * (d > 300 ? (d / 300) ** -.25 : 1), far = clamp((d - 6) / 70);
    // far away: three letters V at the upper edge. Near: they come apart over the whole window
    const Y0 = flockY(ly), step = mix(265, size * 1.0, ease(far)), x = skX[b.skein] * mix(430, 560, far) + b.side * b.rank * step + b.jit * 16, Yown = flockY(y), v = -b.rank * size * .55 / 470 * (y > 0 ? 1 : .75);
    const yy = mix(Yown, Y0 + v, ease(far * 1.6 - .3));
    const ph = (te - b.off) * 4 - Math.floor(F.phase0 ?? 0), k = Math.floor(ph), fr = ph - k; let lo = 0, hi = b.T0.length; while (lo < hi) { const m = (lo + hi) >> 1; if (b.T0[m] <= t + .02) lo = m + 1; else hi = m; } const e = lo && t - b.T0[lo - 1] < .3 ? b.E[lo - 1] : .35;
    const A = (.45 + .55 * e) * mix(.52, .85, far), f = beat(fr) * A + .12, snapK = -Math.exp(-Math.max(0, fr - DOWN) * .25 / .06) * (fr > DOWN ? 1 : 0) * e;
    return { sung: lo ? e * Math.exp(-(t - b.T0[lo - 1]) / .13) : 0, x: L.cx + x * L.U * Math.min(1.25, L.RX / L.U / 700), y: L.cy + yy * L.RY, size: size * L.U, turn: PI + (b.side * .05 + b.jit * .05) * (1 - far), flap: [f, f], tilt: -.42 * far, curl: [[snapK * .5 + .1 * (fr > DOWN), snapK * .32, snapK * .2, snapK * .12]], thumb: [e * Math.exp(-fr * .25 / .08), e * Math.exp(-fr * .25 / .08)], lag: (fr < DOWN ? .5 : -.45) * Math.sin(PI * (fr < DOWN ? fr / DOWN : (fr - DOWN) / (1 - DOWN))) * A, heat: clamp(.5 - .5 * (y / Math.max(1, Math.hypot(y, b.z + 3)))), d, seed: b.i * .61, z: 0 };
  }

  // ---- everything that prints a ring, sorted by time.  x y in the ellipse, s = how near
  const R = [], ring = (t, x, y, o) => R.push({ t, x, y, s: 1, bend: 12, cold: .7, warm: 0, dot: 0, width: 8, speed: 95, life: 1.8, rain: 0, ...o });
  for (const [t, x, y, i, v] of F.drops) {
    const d = Math.hypot(x, y), q = clamp(Math.log(d / 2.2) / Math.log(320)), r = .20 + 1.05 * q, s = (1.25 - .8 * q) * (.75 + .5 * v) * (1 + .45 * ramp(t, 131, 153)), e = [x / d * r, -y / d * r * 1.12];
    ring(t, e[0], e[1], { s, rain: 1, wide: 1, ...[{ width: 13, cold: .82, warm: .08, bend: 24, life: 1.9, dot: .9 }, { width: 16, cold: .06, warm: .95, bend: 28, life: 1.2, speed: 130, dot: .8 }, { width: 12, cold: .62, warm: 0, bend: 20, life: 2.4, speed: 78, dot: .7 }, { width: 4.5, cold: 1., warm: .3, bend: 8, life: .9, speed: 60, dot: 1.6 }][i] });
  }
  const heat = (sh) => clamp(.5 - .5 * sh), herRing = (t, o) => { const [x, y, z, sh] = goose(t), e = at(x, y), d = Math.hypot(x, y, z), s = sizeOf(d) / 470, h = heat(sh); const last = t > F.TF ? 1.15 : 0; ring(t, e[0], e[1], { s: .35 + s + last * .7, cold: .75 * (1 - h) + .1, warm: .9 * h, out: sizeOf(d) * .46, her: 1, ...o, bend: o.bend * (.15 + s + last * .25), life: o.life * (1 + last * .4) }); };
  for (const [t, , , v] of N.parts['her-push']) herRing(t, { bend: 30 * v, width: 12, speed: 210, life: 1.3 });
  for (const [t, , , v] of N.parts['her-push/dead']) herRing(t, { bend: 12 * v, width: 8, speed: 150, life: .7 });
  for (const [t, , , v] of N.parts['her-pull']) herRing(t, { bend: 11 * v, width: 5, speed: 260, life: .6 });
  for (const [t, , , v] of N.parts['her-calls']) for (const k of [0, .10, .22]) herRing(t + k, { bend: 34 * v, width: 15, speed: 420, life: 1.9 });
  for (const [t] of N.parts['far-calls']) { const [y] = lagY(B[0], t); ring(t, (Math.sin(t * 77) * .5), flockY(y), { bend: 9, width: 7, speed: 330, life: 2.1, cold: .55, s: .9 }); }
  for (const [t, , , v] of N.parts['far-song']) { const [y] = lagY(B[0], t); ring(t, Math.sin(t * 313) * .55, flockY(y), { bend: 3 * v, width: 4, speed: 80, life: .8, cold: .45, s: .7 }); }
  // ---- what the far ones sing stands in the stars before they come: each voice lights one, from the point of the V outwards. She tries it with four notes, and gets four stars
  const vee = (t, rank, side, o) => ring(t, side * (.0365 * rank + .006 * Math.sin(rank * 9.1 + side)), .80 - .064 * rank + .021 * Math.sin(rank * 5.3 + side * 2), { wide: 1, bend: 0, speed: 0, width: 11, dot: 2.4, hold: 2.2, life: 4.2, cold: .95, ...o });
  { let j = 0, was = -9; for (const [t, , , v] of N.parts['far-song']) if (t < 128.4) { if (t - was > 2) j = 0; was = t; const n = j++ % 48, r = Math.ceil(n / 2), q = n % 2 ? 1 : -1, life = t > 118 ? 2.9 : 4.4; vee(t, r, q, { width: 7 + 5 * v + 4.5 * Math.abs(Math.sin(n * 7.3)), life }); if (r) for (const k of [.36, .68]) vee(t + .05, r - k, q, { width: 3.7, dot: 1.3, life: life * .7 }); } }
  N.parts['her-push'].filter((n) => n[0] > 108 && n[0] < 117).forEach(([t, d, , v], j) => { vee(t, j, 1, { cold: .05, warm: 1, width: 14 + 5 * v, life: 4.2 }); if (j % 4) for (const k of [.3, .5, .7]) vee(t, j - k, 1, { cold: .05, warm: 1, width: 5, life: 3.8 }); });
  for (const [t, d] of N.parts['her-left/beat']) if (t > 49.4 && t < 51.6) { const [x, y] = goose(t + d * .5), e = at(x, y); for (const k of [-.13, .13]) ring(t + d * .5, e[0], e[1] + k * 1.8, { bend: 26, width: 8, speed: 120, life: 1.5, cold: .9, dot: 1.2 }); }
  for (const b of B) for (let i = 0; i < b.T0.length; i++) if (b.E[i] > .45) { const t = b.T0[i], y = lagY(b, t)[0]; if (Math.abs(y) < 60) R.push({ t, bird: b, s: .5 + 1.1 / (1 + Math.abs(y) / 12), bend: 26 * b.E[i] / (1 + Math.abs(y) / 16), cold: y > 0 ? .7 : .05, warm: y > 0 ? 0 : .8, dot: 0, width: 9, speed: 230, life: .9, rain: 0 }); }
  R.sort((a, b) => a.t - b.t); const RT = Float64Array.from(R, (r) => r.t), firstAfter = (t) => { let a = 0, b = RT.length; while (a < b) { const m = (a + b) >> 1; if (RT[m] <= t) a = m + 1; else b = m; } return a; };
  // ---- clouds: each new chord of the strings pushes them a step further over the sky
  const onsets = (p, a, b) => [...new Set(N.parts[p].filter((n) => n[0] >= a && n[0] < b).map((n) => Math.round(n[0] * 20) / 20))], steps = (Q, t, w = 1.1) => Q.length ? Q.reduce((s, q) => s + ease((t - q) / w), 0) / Q.length : 0;
  const O1 = onsets('wind-gathering', 40, 96), O2 = onsets('wind-gathering', 100, 129), O3 = onsets('wind-strings', 125, 156.5), LONE = F.drops.filter((q) => q[0] > F.front - 6.5 && q[0] < F.front - .3 && Math.hypot(q[1], q[2]) < 3.4);
  const swell = (part, t, up, down) => N.now(part, t).reduce((s, n) => s + n.v * (1 - Math.exp(-n.age / up)) * (down ? Math.exp(-n.age / down) : 1), 0);
  const boat = (t) => { const s = Math.sin, k = (t0, A, P, tau) => { const q = Math.max(t - t0, 0); return A * (1 - Math.exp(-q / .5)) * Math.exp(-q / tau) * s(2 * PI * q / P); }; return { yaw: 3.2 * s(2 * PI * t / 23) + 1.8 * s(2 * PI * t / 9.1 + 1) + k(F.TF, 9, 7.5, 7), roll: 1.3 * s(2 * PI * t / 3.7 + .5) + .7 * s(2 * PI * t / 5.3) + k(97.8, 3, 2.9, 3.5) + k(F.TF - .3, 15, 2.75, 8) + k(F.home + .3, 3.5, 2.9, 4), pitch: .8 * s(2 * PI * t / 4.3) + .5 * s(2 * PI * t / 6.1 + 2) + k(F.TF + .1, 7, 3.5, 7.5) }; };

  // ---- my eyes. They follow her, a third of a second at a time; they shut when something brushes me
  const blinks = [27.05, 50.45, 95.2, 97.7]; for (let q = 3.1; q < F.TF; q += 2.9 + 3.1 * Math.abs(Math.sin(q * 7.7))) if (q < 156 || q > 158) blinks.push(q);
  const gaze = (t) => {      // 0 straight at you, 1 left, 2 right, 3 up, 4 down
    if (t > 151.95 || [36.3, 46.3, 55.3, 106.9, 109.9, 118.2, 124.6, 129.6, 140.7, 146.4].some((q) => t > q + .25 && t < q + 1.9)) return 3; if (t > 95.3 && t < 97.0) return 4; if (t > 97 && t < 99) return 0; if (t > 99 && t < 103) return 3;
    const [x, y, z] = goose(t), d = Math.hypot(x, y, z); if (t < 12 || d > 75 || (t > 100)) return 0; const p = at(x, y); return Math.abs(p[0]) * 1.5 > Math.abs(p[1]) ? (p[0] < 0 ? 1 : 2) : p[1] < 0 ? 3 : 4; };
  function look(t, o) { const q = .36, k = Math.floor(t / q), a = gaze((k - 1) * q), b = gaze(k * q), x = a === b ? 1 : ease((t - k * q) / .10); let shut = t > F.TF - .1 ? ramp(t, F.TF - .1, F.TF + .05) : 0; for (const c of blinks) { const e = Math.abs(t - c - .08); if (e < .15) shut = Math.max(shut, ease((.15 - e) / .06)); } o.set(a, b, x, shut); }

  function draw(f) {
    const t = f.t, w = size.w, h = size.h; place(f); const { cx, cy, RX, RY, U } = L, s = L.s, b = boat(t);
    cam.right = w; cam.bottom = h; cam.updateProjectionMatrix();
    const wide = Math.max(1, Math.round(size.px * Math.min(1, 2000 / size.px))), tall = Math.max(1, Math.round(size.py * wide / size.px)); if (wt.width !== wide || wt.height !== tall) { wt.setSize(wide, tall); bt.setSize(wide, tall); rt.setSize(Math.round(wide / 2), Math.round(tall / 2)); }
    // ---- the light
    const lampOn = t < 93.665 ? 1 : keys([[93.665, 1], [93.8, .74], [94.2, .74], [94.36, .5], [94.76, .5], [94.9, .25], [F.lamp, .2], [F.lamp + .1, 0]], t), dark = ramp(t, F.lamp, F.lamp + 4), flick = 1 + .05 * Math.sin(t * 9.1) * Math.sin(t * 5.3) + .03 * Math.sin(t * 23), born = ramp(t, .2, 5);
    const glass = ramp(t, 156.0, 156.35) * (1 - ramp(t, 157.35, 157.6)), tear = t < F.TF - .25 ? 0 : keys([[F.TF - .25, 0], [F.TF + .35, .6], [F.TF + 1.4, 1], [F.TF + 2.4, .8], [F.TF + 4.6, .22], [F.TF + 8.5, 0]], t), back = ramp(t, F.TF + 1.3, F.TF + 2.3), moonUp = ramp(t, F.TF + 1.6, F.TF + 6);
    const low = swell('wind-low', t, .35, 4), rock = t > F.TF ? Math.exp(-(t - F.TF) / 7) : 0, heave = (.20 + .55 * clamp(low) + .9 * rock * ramp(t, F.TF, F.TF + 1.5)) * (1 - .96 * glass);
    // ---- sky
    const q = sky.material.uniforms, c1 = steps(O1, t, 2.2) * (1 - ramp(t, 95.3, 101)), c2 = steps(O2, t, 3), c3 = steps(O3, t, 1.0), clear = ramp(t, F.TF + 1, F.TF + 9);
    q.win.value.set(w, h); q.mid.value.set(cx + b.roll * 5 * U, cy + b.pitch * 4 * U); q.U.value = U; q.t.value = t; const turn = b.yaw * .011 + .0034 * Math.max(0, t - 166), m0 = [-.60 * RX / U, -.60 * RY / U], ct = Math.cos(turn), st = Math.sin(turn); q.turn.value = turn; q.far.value = clamp(N.now('far-song', t).reduce((a, n) => a + n.v * Math.exp(-n.age / .18), 0) * .7, 0, .9) * dark; q.stars.value = (.46 + .60 * dark) * born * (1 + .4 * clear * 0);
    q.cloudEdge.value = Math.max(c1 * .50, c2 * .26 + c3 * .74) * (1 - .84 * clear) * (1 - ramp(t, 168, 184)); q.cloudDrift.value = t * .010 + c1 * .6 + c2 * .5 + c3 * 2.2 + clear * 1.4; q.cloudLight.value = .46 + .10 * swell('wind-strings', t, .3, 1.6) * .35 + .07 * swell('wind-choir', t, .5) + .5 * moonUp; q.brass.value = clamp(swell('wind-brass', t, .12, 1.4) * .3, 0, 1.1) * (1 - glass); q.moon.value = moonUp; q.moonUp.value = moonUp; q.moonAt.value.set(ct * m0[0] + st * m0[1], -st * m0[0] + ct * m0[1]);
    // ---- the head
    const hh = 830 * U, hw = hh; head.scale.set(hw, -hh, 1); head.position.set(cx + b.roll * 3.2 * U + f.pointer[0] * 5 * U, cy + 62 * U + b.pitch * 3 * U + f.pointer[1] * 3 * U, -40000); head.rotation.z = b.roll * .0035; const hu = head.material.uniforms; hu.lamp.value = lampOn * born * (1 - back); hu.star.value = (.16 + 1.06 * dark) * born * (1 - back); hu.back.value = back; hu.flicker.value = flick; look(t, hu.look.value);
    // ---- birds
    const lampDir = (o) => { const dx = cx + RX * .92 - o.x, dy = cy + RY * .9 - o.y, n = Math.hypot(dx, dy) + 1; o.lx = mix(.35, dx / n, lampOn); o.ly = mix(.65, dy / n, lampOn); return o; };
    const me = lampDir(heroAt(t)), dim = 1 - .13 * ramp(t, F.lamp, F.lamp + .3) * (1 - ramp(t, 103, 108)); me.light = dim * ramp(t, 1.5, 8) * mix(1, .85, dark); me.heat = mix(me.heat, clamp(me.heat * .6 + .4), lampOn); me.z = 30000; putBird(her.geometry, 0, me); sent(her.geometry, 1);
    let n = 0; for (const k of [1, 2, 3, 4]) { const o = lampDir(heroAt(t - k * .15)); o.light = me.light * .8 * (1 - k / 5) * clamp(Math.hypot(o.x - me.x, o.y - me.y) / (me.size * .10 * k + 1) - .15); o.ghost = 1; o.z = -100; putBird(smoke.geometry, n++, o); } sent(smoke.geometry, n);
    n = 0; const fl = .55 + .45 * ramp(t, 125, 150); for (const v of B) { const o = flockAt(v, t); if (o.y > h + o.size || o.d > 3200 || o.size < 2) continue; o.light = fl * (.82 + .25 * (1 - o.heat) + .42 * o.sung) * ramp(t, 20, 36); o.z = (40 - v.rank * 3 + v.skein) * 400 - 8000; o.lx = .35; o.ly = .65; putBird(many.geometry, n++, o); } sent(many.geometry, n);
    // ---- rings
    const rA = ringGeo.attributes.iA, rB = ringGeo.attributes.iB, duck = 1 - .95 * glass; let m = 0;
    for (let i = firstAfter(t) - 1; i >= 0 && m < RMAX && RT[i] > t - 4.5; i--) { const r = R[i], age = t - r.t; if (age > r.life) continue; let x = r.x, y = r.y; if (r.bird || r.her) { const o = r.at ??= {}; if (o.U !== U || o.cx !== cx) { const p = r.her ? heroAt(r.t) : flockAt(r.bird, r.t); Object.assign(o, { U, cx, x: p.x, y: p.y }); } x = o.x; y = o.y; } else if (r.wide) { x = cx + x * s.w * .5; y = cy + y * s.h * .5; } else { x = cx + x * RX; y = cy + y * RY; }
      const k = 1 - age / r.life, g = k * k * (r.rain ? duck : 1), z = r.s * U, rad = (3 + r.speed * age * (1 - .18 * age)) * z, seen = r.out ? ramp(rad, r.out * U * .55, r.out * U) : 1; rA.setXYZW(m, x, y, rad, r.width * z * (r.hold ? .82 : .8 + .5 * age)); rB.setXYZW(m, r.bend * g * r.s, seen * r.cold * Math.pow(k, 1.3) * (r.rain ? duck : 1), seen * r.warm * Math.pow(k, 1.3) * (r.rain ? duck : 1), r.dot * Math.exp(-age / (r.hold ?? .07))); m++; }
    ringGeo.instanceCount = m; rA.needsUpdate = rB.needsUpdate = true;
    // ---- the sheet
    const e = S.material.uniforms; e.win.value.set(w, h); e.mid.value.set(cx, cy); e.U.value = U; e.t.value = t; e.heave.value = heave * (1 + .5 * rock); e.night.value = (.70 + .32 * dark + .5 * moonUp) * born; e.glow.value.set(s.x + s.w - Math.min(230 * U, s.w * .2), s.y + s.h - 330 * U, lampOn * flick * born); e.silver.value.set(q.mid.value.x + q.moonAt.value.x * U, q.mid.value.y + q.moonAt.value.y * U, moonUp * (.75 + .55 * N.hit('her-push', t, .22) + .35 * N.hit('her-pull', t, .12)) * (1 - tear)); const come = ramp(t, 129.6, 155.5); e.herd.value.set((.18 + .9 * come) * (t > 129.5 ? 1 : 0) * (.45 + .75 * N.hit('flock-wings/dead', t, .13)) * (1 - ramp(t, F.TF + 1, F.TF + 3)) * (1 - glass), 120 + 620 * come, t * 4 * 2 * PI * .5); e.tear.value = tear; e.tearT.value = t - F.TF; e.enter.value = f.enter; const bo = Math.floor(t * 8); e.boil.value.set((bo * .618) % 1, (bo * .381) % 1); e.fade.value = 1 - .9 * ramp(t, 208.5, 211.8);
    if (f.enter < 1) { const hs = e.holes.value; let k = 0; for (const [t0, x, y] of LONE) { const a = t - t0, d = Math.hypot(x, y), g = a > 0 ? 780 * (1 - Math.exp(-a / 2.4)) * ease(f.enter * 8) : 0; if (k < 8) hs[k++].set(cx + x / d * RX * .52, cy - y / d * RY * .55, g, a > 0 ? Math.exp(-a / 1.2) : 0); } while (k < 9) hs[k++].z = 0; const x = clamp((f.enter - .17) / .70); hs[9].set(cx, cy, 1900 * x * x * (RX / U / 800 + .35), 1 - x); }
    renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(rings, cam);
    renderer.setRenderTarget(wt); renderer.clear(); renderer.render(world, cam);
    renderer.setRenderTarget(bt); renderer.clear(); renderer.render(birds, cam);
    renderer.setRenderTarget(null); renderer.render(sheet, cam);
    // ---- the boat's rim, and the lamp that stands on it
    const rh = Math.max(w * 1.05 / 12.26, h - (s.y + s.h) + 96 * U), rest = s.y + s.h - 92 * U + b.pitch * 3 * U, top = f.enter < 1 ? mix(h + 400 * U, rest, ramp(f.enter, .06, .72)) : rest; rim.visible = !!tRim; lamp.visible = !!tOn && lampOn > 0; out.visible = !!tOff && t > 93.6; rim.renderOrder = 0; out.renderOrder = 1; lamp.renderOrder = 2; if (tOn) lamp.material.uniforms.have.value = clamp(lampOn * 2.2); rim.scale.set(Math.max(w * 1.05, rh * 9), -rh, 1); rim.position.set(w / 2, top + rh / 2, 0); rim.rotation.z = b.roll * .0022; const ru = rim.material.uniforms, lu = lamp.material.uniforms, ou = out.material.uniforms, inn = f.enter < 1 ? ramp(f.enter, .55, .95) : 1; ru.warm.value = 1.15 * lampOn * flick * born * inn; ru.cold.value = (.20 + .50 * dark + .8 * moonUp) * born * inn;
    const lh = 350 * U, lx = s.x + s.w - Math.min(230 * U, s.w * .2), tilt = b.roll * .0022; for (const o of [lamp, out]) { o.scale.set(lh * .875, -lh, 1); o.position.set(lx, top + 34 * U - lh / 2 + (lx - w / 2) * Math.sin(tilt), 1); o.rotation.z = tilt + b.roll * .003; } lu.warm.value = lampOn * flick * born * inn; lu.cold.value = 0; ou.warm.value = 0; ou.cold.value = (1 - lampOn) * (.9 + .7 * moonUp) * inn;
    renderer.render(things, cam);
  }
  place(); await kit.warm(renderer, world, cam, wt); await kit.warm(renderer, birds, cam, bt); await kit.warm(renderer, rings, cam, rt); await kit.warm(renderer, sheet, cam); await kit.warm(renderer, things, cam);
  return { draw, size() {}, end() { wt.dispose(); bt.dispose(); rt.dispose(); paper.dispose(); none.dispose(); } };
}
