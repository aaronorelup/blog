// Just Got Here. She draws everyone who isn't you on the paper tablecloth, and the bit she never drew on turns out to be exactly your shape.
// media/ink.json holds every pen stroke with the second it is drawn (work/build.py makes it from the drawings and the notes). gl.js holds the shaders. README.md explains.
import * as GL from './gl.js';
export const arrives = 'own';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, x) => a + (b - a) * x, step = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * x * (x * (x * 6 - 15) + 10); };
const TURN = 192.55, UNROLL = 193.08, CUPS = 194.4, HUNDRED = 129.6, SITS = 132.25;

export default async function scene({ root, kit, size, safe }) {
  const N = await kit.notes(), I = await kit.json('media/ink.json'), { THREE, renderer } = await kit.three({ antialias: false });
  renderer.autoClear = false;
  const [tPaper, tCup, tPen, tS, tH] = await Promise.all(['paper.webp', 'cup.webp', 'pen.webp', 'shade.webp', 'himshade.webp'].map((f) => kit.texture(f)));
  const figs = I.figs, names = I.names, him = I.him, [CX, CY, CR] = I.cup;

  // ---------- the pen strokes ----------
  const H = I.head, raw = Uint8Array.from(atob(I.points), (c) => c.charCodeAt(0)), P = new Int16Array(raw.buffer), sum = (a) => { let x = 0; return a.map((v) => (x += v)); }; H.t0 = sum(H.t0); H.u = sum(H.u);
  const nS = H.n.length, segs = H.n.reduce((a, n) => a + n - 1, 0), aP = new Float32Array(segs * 4), aT = new Float32Array(segs * 4), aK = new Float32Array(segs * 2), pens = [];
  for (let i = 0, k = 0, o = 0; i < nS; i++) {
    const n = H.n[i], t0 = H.t0[i] / 100, d = Math.max(.01, H.t1[i] / 100), X = [], L = [0]; let x = 0, y = 0;
    for (let j = 0; j < n; j++) { x += P[o++]; y += P[o++]; X.push(x / 12, y / 12); if (j) L.push(L[j - 1] + Math.hypot(X[2 * j] - X[2 * j - 2], X[2 * j + 1] - X[2 * j - 1])); }
    const all = L[n - 1] || 1; for (let j = 1; j < n; j++, k++) { aP.set([X[2 * j - 2], X[2 * j - 1], X[2 * j], X[2 * j + 1]], k * 4); aT.set([t0 + d * L[j - 1] / all, d * (L[j] - L[j - 1]) / all, H.w[i] / 10, H.u[i] / 10], k * 4); aK.set([H.s[i] % 4 + (H.s[i] >= 8 ? 8 : 0), H.f[i]], k * 2); }
    if ((H.s[i] >> 2) & 1) { const f = figs[H.f[i]]; pens.push({ t0, t1: t0 + d, X: X.map((v, j) => H.f[i] ? (j & 1 ? v + f[1] : v * f[3] + f[0]) : v), L }); }
  }
  pens.sort((a, b) => a.t0 - b.t0);
  const quad = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), geo = (attributes, count) => { const g = count === undefined ? new THREE.BufferGeometry() : new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(quad, 2)); g.setIndex([0, 1, 2, 2, 1, 3]); for (const [k, a, n] of attributes ?? []) g.setAttribute(k, new THREE.InstancedBufferAttribute(a, n)); if (count !== undefined) g.instanceCount = count; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9); return g; };
  const U = { V: { value: new THREE.Vector3(0, 0, 1) }, VI: { value: new THREE.Vector3(0, 0, 1) }, O: { value: new THREE.Vector2() }, Z: { value: new THREE.Vector2(1, 1) }, T: { value: 0 }, dpr: { value: 1 }, side: { value: 0 }, amb: { value: new THREE.Color(1, 1, 1) }, E: { value: 1 } };
  const mat = (g, uniforms, more = {}) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: g.vertex, fragmentShader: g.fragment, uniforms: { ...U, ...uniforms }, depthTest: false, depthWrite: false, side: THREE.DoubleSide, ...more });
  const scenes = { ink: new THREE.Scene(), light: new THREE.Scene(), main: new THREE.Scene() }, cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), add = (s, g, m, order = 0) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; scenes[s].add(o); return o; };
  const COUNT = figs.length, tf = new Float32Array(COUNT * 2 * 4), tFig = new THREE.DataTexture(tf, COUNT, 2, THREE.RGBAFormat, THREE.FloatType);
  add('ink', geo([['aP', aP, 4], ['aT', aT, 4], ['aK', aK, 2]], segs), mat(GL.ink, { tFig: { value: tFig } }, { transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }));
  const target = (w, h, mips) => new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: mips, minFilter: mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const inkT = target(size.px, size.py, true), lightT = target(Math.ceil(size.w / 3), Math.ceil(size.h / 3), false);

  // ---------- the door: light and the shadows of who comes in ----------
  const B0 = [0, 1, 2, 3].map(() => new THREE.Vector4()), B1 = [0, 1, 2, 3].map(() => new THREE.Vector4()); add('light', geo(), mat(GL.beams, { B0: { value: B0 }, B1: { value: B1 } }));
  const MOST = 8, sA = new Float32Array(MOST * 4), sB = new Float32Array(MOST * 4), sC = new Float32Array(MOST * 4), sG = geo([['aA', sA, 4], ['aB', sB, 4], ['aC', sC, 4]], 0), mult = { transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor };
  add('light', sG, mat(GL.shadow, { tS: { value: tS } }, mult), 1);
  const hA = new Float32Array(12), hB = new Float32Array(12), hC = new Float32Array(12).fill(0), hG = geo([['aA', hA, 4], ['aB', hB, 4], ['aC', hC, 4]], 0); hC.set([0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1]); add('light', hG, mat(GL.shadow, { tS: { value: tH } }, mult), 2);
  const doors = I.chimes.map((c, i) => { let k = figs.findIndex((f, j) => j && Math.abs(f[4] - c) < .02), next = I.chimes[i + 1] ?? 1e3; const f = k > 0 ? figs[k] : null, him_ = Math.abs(c - HUNDRED) < .1; if (him_ || c > 190) return { c, x: 0, y: 20, hold: him_ ? 54 : 5.4, k: -1, w: him_ ? .20 : .26 }; if (f && k === names['a coat just like yours']) return { c, x: -60, y: 60, hold: 2.6, k, w: .24, coat: 1 }; const near = f ?? figs.filter((g) => g[5] < c + .4 && g[5] > 0).at(-1) ?? [0, 0, 1]; return { c, x: near[0], y: near[1] - near[2] * .45, hold: Math.min(2.0, Math.max(.32, next - c - .7)), k, w: next - c < 1 ? .10 : .15 }; });
  for (const c of I.bangs) { const k = figs.findIndex((f, j) => j && Math.abs(f[4] - c) < .02), s = I.snap.filter((q) => q[0] < c + 1).at(-1), q = k > 0 ? figs[k] : [s[1], s[2], s[3]]; doors.push({ c, x: q[0], y: q[1] - q[2] * .45, hold: k > 0 ? .55 : .14, k, w: .19, fast: 1 }); } // drop 1: it bangs on every clap
  const dir = [.862, .507], far = 1550;

  // ---------- the table ----------
  const uR = { value: new THREE.Vector4(1, 0, 0, 0) }, old = kit.before(), base = { tOld: { value: old.texture } }; add('main', geo(), mat(GL.back, { ...base, R: uR, wood: { value: 0 }, edge: { value: 0 } }), 0); const backM = scenes.main.children[0].material;
  const g = new THREE.PlaneGeometry(1, 1, 120, 84), pos = g.attributes.position, flat = new Float32Array(pos.count * 2); for (let i = 0; i < pos.count; i++) flat.set([pos.getX(i) * 3400, 20 - pos.getY(i) * 2260], i * 2); const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(flat, 2)); cg.setIndex(g.index); cg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
  const uCloth = { ...base, tPaper: { value: tPaper }, tInk: { value: inkT.texture }, tLight: { value: lightT.texture }, R: uR, C: { value: new THREE.Vector2() }, hop: { value: 0 }, bleed: { value: 0 }, pale: { value: 1 }, bulge: { value: 0 }, sweat: { value: 0 }, lamp: { value: new THREE.Color() }, cup: { value: new THREE.Vector4(CX, CY, CR, 0) } };
  const clothM = add('main', cg, mat(GL.cloth, uCloth, { depthTest: true, depthWrite: true }), 1);
  // spilled sugar
  const GR = 230, rnd = kit.random(5), aG = new Float32Array(GR * 4), aH = new Float32Array(GR * 2), grain = []; for (let i = 0; i < GR; i++) { const a = rnd() * 6.283, r = Math.pow(rnd(), 1.6), pile = rnd() < .55; grain.push({ x: (pile ? 520 : 625) + Math.cos(a) * r * (pile ? 58 : 230), y: (pile ? -72 : -14) + Math.sin(a) * r * (pile ? 30 : 58), r: 1.7 + rnd() * 1.9, s: rnd(), when: Math.floor(3 + rnd() * 10.4), a: rnd() * 1.1 - .2 }); aH.set([rnd(), rnd() * 6.283], i * 2); }
  const sugarG = geo([['aG', aG, 4], ['aH', aH, 2]], GR), sugarM = add('main', sugarG, mat(GL.sugar, {}, { transparent: true }), 2);
  const taps = [...N.parts['08-table/fingers'].map((n) => [n[0], 1]), ...N.parts['01-kick'].map((n) => [n[0], .75 * n[3]]), ...N.parts['02-snare-clap'].map((n) => [n[0], .4 * n[3]])].filter((q) => q[0] < 130).sort((a, b) => a[0] - b[0]), tapAt = taps.map((q) => q[0]); const last = (L, t) => { let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; if (L[m] <= t) a = m + 1; else b = m; } return a - 1; }, hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  // cup and pen
  const uCup = { tCup: { value: tCup }, at: { value: new THREE.Vector4(CX, CY, 0, 230) }, turn: { value: 0 }, cold: { value: 0 }, hot: { value: 1 }, door: { value: 0 }, beat: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, slosh: { value: new THREE.Vector2() } }; const cupM = add('main', geo(), mat(GL.cup, uCup, { transparent: true }), 5);
  const uPen = { tPen: { value: tPen }, at: { value: new THREE.Vector4(0, 0, 0, 400) }, tip: { value: new THREE.Vector3(.0605, .0900, 0) }, lift: { value: 0 } }, penS = add('main', geo(), mat(GL.pen, { ...uPen, isShadow: { value: 1 } }, { transparent: true }), 6), penM = add('main', geo(), mat(GL.pen, { ...uPen, isShadow: { value: 0 } }, { transparent: true }), 7);

  // ---------- where we look: [second, middle of what counts x, the same when there is room beside it, y, least width, height] ----------
  const at = (n, dx = 0, dy = 0) => [figs[names[n]][0] + dx, figs[names[n]][1] + dy], shots = [[-9, 620, 650, -70, 540, 560], [9.4, 1010, 800, 20, 420, 600]];
  const shot = (t, n, wx, dy = 0, h = 640, w = 430) => { const q = figs[names[n]]; shots.push([t, q[0], wx, q[1] + (180 - q[2]) / 2 + dy, w, Math.max(h, q[2] + 240)]); };
  shot(12.6, 'a man with a suitcase', 470, -20); shot(15.8, 'a girl with your laugh', 480); shot(19, 'a dog on his own', 600, 0, 600); shot(22.2, 'the wind and a scarf', 640); shot(25.4, 'two kids and a kite', 840); shot(28.6, 'the five-fifteen train', 900); shot(31.8, 'a boy holding flowers', -120, -10, 700); shot(35, 'the wind again', -160, 0, 700);
  shots.push([38.2, 0, 0, -245, 480, 760], [42.3, 0, 0, -258, 450, 700, 2.4], [45.5, 0, 0, -278, 430, 630, 2.4], [48.6, 0, 0, -304, 410, 555, 2.2]); I.snap.forEach(([t, x, y, h], i) => { const q = I.snap[i - 1], near = q && t - q[0] < 1.3 && Math.abs(x - q[1]) < 260 ? q : 0; shots.push(near ? [t, (x + q[1]) / 2, (x + q[1]) / 2, (y + q[2]) / 2 - h / 2 + 30, 170 + Math.max(170, Math.abs(x - q[1])) + 40, h + 270 + Math.abs(y - q[2]), .34] : [Math.max(51.14, t), x, x, y - h / 2 + 30, 320, h + 270, .34]); });     // when one comes right after the other, both are in view
  shots.push([76.1, 0, -40, 20, 660, 960, .8]); shot(76.75, 'the dog and his man', -560, 0, 680); shots.at(-1)[6] = .75; shot(79.8, 'the kids and their mum', -800, 0, 680); shot(83, 'the boy and his girl', -700, 0, 680); shot(86.2, "somebody's someone", -900, 0, 700);
  shots.push([89.3, 'round'], [113.35, -335, -190, 96, 830, 830, .6]); shot(118.2, 'the last of the trains', -520, -30, 700); shot(121.4, 'the man with the broom', 1060, 0, 700); shots.push([124.6, -385, -120, -188, 630, 950], [HUNDRED + .1, 0, 0, 10, 560, 960], [SITS - .5, 0, 0, 6, 400, 740], [134.35, 0, 0, -60, 640, 560, .22], [137.55, 0, 0, 10, 640, 700], [140.7, 0, 60, 10, 470, 860], [147.1, -210, -170, -40, 720, 850], [159.8, 0, 0, 10, 470, 800]);
  shots.push([160.5, 215, 190, 90, 600, 800], [163.6, 215, 190, -90, 600, 780], [166.9, -215, -170, 80, 600, 800], [170, 440, 300, 120, 680, 860], [173.2, 0, 0, 60, 460, 860], [179.6, 60, 60, -10, 620, 850], [182.8, 215, 60, -10, 760, 880], [185.7, 0, 0, -10, 640, 900], [187.9, -430, -60, 0, 760, 940], [190.75, 255, 0, 0, 780, 960], [193, -70, 0, 0, 970, 900]);
  const view = (t, f) => {
    let i = 0; while (i < shots.length - 1 && shots[i + 1][0] <= t) i++; const s = f.safe, one = (q, since) => { if (q[1] === 'round') { const P = I.path, x = clamp((t - P[0][0]) / .2, 0, P.length - 1.001), j = Math.floor(x), v = [1, 2, 3].map((k) => mix(P[j][k], P[j + 1][k], x - j)); q = [0, v[0], v[0], v[1], v[2] * .62, v[2]]; since = 0; } const k = Math.min(s.w / q[4], s.h / q[5]) * (1 + .010 * Math.min(8, since)), more = clamp((s.w / k - q[4]) / 520); const ox = s.x + s.w / 2, oy = s.y + s.h / 2; return [clamp(mix(q[1], q[2], more), Math.min(0, -1685 + ox / k), Math.max(0, 1685 - (size.w - ox) / k)), clamp(q[3], Math.min(0, -1100 + oy / k), Math.max(-215, 1140 - (size.h - oy) / k)), k]; };
    const b = one(shots[i], t - shots[i][0]), T = i ? step(0, shots[i][6] ?? 1.15, t - shots[i][0]) : 1; if (T >= 1) return b; const a = one(shots[i - 1], t - shots[i - 1][0]); return [mix(a[0], b[0], T), mix(a[1], b[1], T), Math.exp(mix(Math.log(a[2]), Math.log(b[2]), T))];
  };

  // ---------- the strangers: who turns round when, once he is there ----------
  const claps = N.parts['02-snare-clap'].map((n) => n[0]).filter((t) => t > 134.3 && t < 159), dist = figs.map((f, i) => [Math.hypot(f[0], f[1] - 60), i]).filter(([, i]) => i && figs[i][5] > 0 && i !== him[0]).sort((a, b) => a[0] - b[0]), turnAt = new Float32Array(COUNT).fill(1e9); dist.forEach(([, i], j) => { const f = figs[i], looks = f[6] * f[3]; if (looks * f[0] > 0) turnAt[i] = claps[Math.min(claps.length - 1, Math.floor(j / dist.length * Math.min(claps.length, 30)))]; });
  const chord = (t) => { let x = 0; for (const n of [N.last('14-chords', t)]) if (n) x = n.v * Math.exp(-n.age / .26) * clamp(n.age / .03); return x; };
  const tired = [[0, 1.0, .965, .895], [38, 1.0, .95, .86], [76, .93, .86, .79], [112, .78, .735, .73], [118, .60, .585, .635], [129, .52, .53, .61], [134.36, .47, .48, .575], [134.46, 1.03, 1.01, .955], [185, 1.0, .96, .885], [193.5, .97, .95, .92], [209, .90, .87, .84]], colour = (t) => { let i = 0; while (i < tired.length - 2 && tired[i + 1][0] <= t) i++; const a = tired[i], b = tired[i + 1], x = clamp((t - a[0]) / (b[0] - a[0])); return [1, 2, 3].map((k) => mix(a[k], b[k], x)); };

  function set(f) {
    const t = f.t, e = clamp(f.enter), [vx, vy, vk] = view(t, f), kick = N.last('01-kick', t), kh = kick ? kick.v * Math.exp(-kick.age / .075) * clamp(kick.age / .012) : 0, s = f.safe;
    const punch = 1 + kh * (.022 * step(134.3, 134.4, t) * (1 - step(159, 160, t)) + .016 * step(51.1, 51.2, t) * (1 - step(75.9, 76, t))); U.V.value.set(vx, vy, vk * punch); U.VI.value.set(vx, vy - 230 * (1 - step(.20, .37, e)), vk * punch * mix(.66, 1, step(.20, .37, e))); U.O.value.set(s.x + s.w / 2 + f.pointer[0] * -5, s.y + s.h / 2 + f.pointer[1] * -4 + kh * 3.2); U.Z.value.set(size.w, size.h); U.dpr.value = size.k; U.T.value = t; U.E.value = e;
    const side = t >= UNROLL ? 1 : 0; U.side.value = side; const am = colour(t); U.amb.value.setRGB(...am);
    uCloth.lamp.value.setRGB(...(t > 100 && t < 134.4 ? [.34, .25, .12].map((v) => v * clamp((t - 100) / 14) * (1 - step(134.34, 134.46, t))) : [0, 0, 0]));
    // the cloth is turned over
    const peel = step(TURN, UNROLL, t), roll = 1 - Math.pow(1 - clamp((t - UNROLL) / 1.25), 1.9); uCloth.R.value.set(.968, .25, side ? mix(-1500, 2350, roll) : mix(2350, -2750, peel), t > TURN && t < 194.5 ? 1 : 0); backM.uniforms.wood.value = t > TURN - 1 && e >= 1 ? 1 : 0; backM.uniforms.edge.value = 1 - ((mix(1330, -1100, 1 - Math.pow(1 - clamp(e / .36), 2.2)) - vy) * vk + U.O.value.y) / size.h;
    uCloth.hop.value = kh * 9; const on = e < 1 ? step(.76, .84, e) : 1; uCloth.bulge.value = e < 1 ? step(.30, .56, e) * (1 - step(.76, .95, e)) : 0;
    // ink: bleeds with the wobbling chords, dries between them
    uCloth.bleed.value = clamp(chord(t) * (t < 134 ? .85 : .7) + .10 * step(51, 60, t)); uCloth.pale.value = 1 - .42 * step(134.4, 146, t) + .10 * step(185, 188, t);

    // everybody
    const alive = step(134.3, 135, t) * (1 - step(185.6, 187, t)), kb = kick && kick.age < .30 ? 4 * (kick.age / .30) * (1 - kick.age / .30) * kick.v : 0;
    const land = kick ? Math.exp(-kick.age / .05) * kick.v : 0;
    for (let i = 0; i < COUNT; i++) {
      const q = figs[i]; let x = q[0], y = q[1], sx = i ? q[3] : 1, sy = 1, r = 0, a = 1;
      if (i && i !== him[0] && q[5] > 0) { const T = t - turnAt[i]; if (T > 0) sx *= Math.cos(Math.PI * step(0, .32, T)); if (alive) { const me = (i * 7) % 3; y -= alive * kb * [8, 24, 34][me]; sy = 1 + alive * (.10 * kb - .13 * land); sx *= 1 + alive * .09 * land; r = alive * .07 * Math.sin((N.beat(t) + me) * Math.PI) * (me - 1); } }
      if (i === him[0]) { y -= alive * kb * 12; }
      tf.set([x, y, sx, r], i * 4); tf.set([sy, a, 0, 0], (COUNT + i) * 4);
    }
    I.yous.forEach(([i, t0, big], j) => { // each "you" of the drop is written big beside him and thrown into its place
      const a = t - t0; if (a < 0 || a > 1.2) return; const T = Math.pow(clamp((a - .26) / .17), 2.2), q = figs[i], side = t0 > 146.9 || j % 2 ? 1 : -1, at = [side * (212 + 10 * (j % 3)), -190 + 105 * (j * 2 % 3) + 12 * (j % 4)], hit = a > .43 ? Math.exp(-(a - .43) / .07) : 0, k = mix(big, 1, T) * (1 + .35 * hit), arc = Math.sin(T * Math.PI) * -30;
      tf.set([mix(at[0], q[0], T), mix(at[1], q[1], T) + arc, k, (1 - T) * side * -.09], i * 4); tf[(COUNT + i) * 4] = k;
    });
    for (const [i, t0, t1, tx, ty, sc, c, own, tilt] of I.give) { // what changes hands: flies over, turning once
      const T = step(t0, t1, t), laugh = i === names.laugh; if (T <= 0 && laugh) continue; if (T <= 0) { tf.copyWithin(i * 4, own * 4, own * 4 + 4); tf.copyWithin((COUNT + i) * 4, (COUNT + own) * 4, (COUNT + own) * 4 + 4); continue; }
      const q = figs[own], sx = q[3] * (turnAt[own] < 1e8 && !laugh ? -1 : 1), k = mix(1, sc, T), from = [q[0] + c[0] * sx, q[1] + c[1]], px = mix(from[0], tx, T), py = mix(from[1], ty, T) - Math.sin(T * Math.PI) * 70 - (T >= 1 ? alive * kb * 12 : 0), r = Math.sin(T * Math.PI) * -.5 + tilt * T + alive * T * .05 * Math.sin(N.beat(t) * Math.PI); const cx = c[0] * sx * k, cy = c[1] * k, co = Math.cos(r), si = Math.sin(r);
      tf.set([px - (cx * co - cy * si), py - (cx * si + cy * co), sx * k, r], i * 4); tf.set([k, 1, i === names.flowers ? -T : T, 0], (COUNT + i) * 4); // his now: strong ink
    }
    tFig.needsUpdate = true;

    // the door
    let nb = 0, ns = 0, nh = 0; for (const b of B1) b.set(0, 0, 0, 0); let glow = 0;
    for (const d of doors) {
      const a = t - d.c; if (a < 0 || a > d.hold + 1.4) continue; const open = step(0, d.fast ? .16 : .42, a), shut = step(d.hold, d.hold + (d.hold > 20 ? 1.4 : d.fast ? .45 : .75), a); let lo = -d.w + 2 * d.w * shut * 1.06, hi = -d.w + 2 * d.w * open; const big = d.hold > 20 ? mix(1, .50, step(134.9, 138, t)) : 1, wide = d.hold > 20 ? step(134.34, 134.50, t) * (1 - step(135.4, 139.5, t)) : 0; lo -= .75 * wide; hi += 1.25 * wide; if (hi <= lo) continue;
      if (nb < 4) { B0[nb].set(d.x - dir[0] * far, d.y - dir[1] * far, dir[0], dir[1]); B1[nb].set(lo, hi, (1 - .5 * shut) * big, 0); nb++; } glow = Math.max(glow, open * (1 - shut) * big);
      if (d.k > 0) { const q = figs[d.k], coat = d.coat, inn = step(.05, Math.min(.85, d.hold * .8), a), out = coat ? step(2.35, 3.1, a) : step(d.hold - .1, d.hold + .7, a), away = (1 - inn) * -520 + out * 460; let x = q[0], y = q[1], h = q[2]; if (coat) { x = 34; y = him[1] + 14; h = him[2] * .93; } const cell = h / q[9] * 1; ns = put(ns, x + dir[0] * away, y + dir[1] * away * .9, h, q, (1 - out) * step(0, .3, a), .05 + .22 * (1 - inn) + .22 * out, (1 - inn) * .55 + out * .3, cell); }
    }
    function put(n, x, y, h, q, strong, soft, lean, cell) { if (n >= MOST) return n; const [NC, NR, pad] = I.sheet; sA.set([x, y, -dir[0] * lean, -dir[1] * lean * .5], n * 4); sB.set([cell * q[3], cell * pad, strong, soft], n * 4); sC.set([q[7], q[8], 1 / NC, 1 / NR], n * 4); return n + 1; }
    sG.instanceCount = ns; for (const k of ['aA', 'aB', 'aC']) sG.attributes[k].needsUpdate = true;
    // the hundredth: one step at every footstep, into the gap, and stays
    const cell = him[2] / him[4], pad = 40 / 512; const hs = (x, y, lean, strong, soft, m = 1, k = 1, c = 0) => { hC.set([c, 0, .5, 1], nh * 4); hA.set([x, y, -dir[0] * lean, -dir[1] * lean * .5], nh * 4); hB.set([cell * m * k, cell * k * pad, strong, soft], nh * 4); nh++; };
    if (t > HUNDRED && t < UNROLL + .2) { const steps = N.parts['07-room/feet'].map((n) => n[0]).filter((x) => x > HUNDRED), S = [...steps, SITS - .32], g = S.reduce((x, c) => x + step(c - .22, c + .18, t), 0) / S.length, off = (1 - g) * -760, sits = step(SITS - .5, SITS + .02, t); hs(dir[0] * off, him[1] + dir[1] * off - Math.sin(g * S.length * Math.PI) ** 2 * 7 - alive * kb * 12, (1 - sits) * .42, -mix(.55, 1, sits) * step(HUNDRED + .1, HUNDRED + .8, t) * (1 - .42 * step(134.4, 137, t)) * (1 - .25 * step(176, 183, t)), mix(.22, .035, sits)); }
    if (t > 198.4) { const a = t - 198.7, off = (x) => x + a * 175; if (a > 0) hs(-520 + dir[0] * off(-190), 330 + dir[1] * (off(-190) - 300) * .3 - Math.abs(Math.sin(a * 5.2)) * 8, .35, step(0, .5, a), .08, 1, him[4] / him[5], 1); }     // two of them, arm in arm
    hG.instanceCount = nh; for (const k of ['aA', 'aB', 'aC']) hG.attributes[k].needsUpdate = true;

    // the cup: rattles with her knee, hops with the kick, rings from the heart
    const leg = N.last('10-bass-legs', t), gr = N.last('15-bass-growl', t), rat = (leg ? leg.v * Math.exp(-leg.age / .13) : 0) + (gr ? .7 * gr.v * Math.exp(-gr.age / .15) : 0), away = t > TURN - .55 ? step(TURN - .55, TURN, t) * (1 - step(CUPS - .42, CUPS, t)) : 0, inn = e < 1 ? 1 - step(.74, .80, e) : 0, z = kh * 16 + (away + inn) * 900 + Math.exp(-Math.max(0, t - CUPS) / .05) * (t > CUPS ? 10 : 0);
    const wig = Math.sin(t * 92) * rat; uCup.at.value.set(CX + wig * 2.6 + away * 900 + inn * 260, CY + Math.cos(t * 81) * rat * 1.8 - away * 500 - inn * 380, z, 230); cupM.visible = e >= .70; uCup.turn.value = wig * .012 + (t > CUPS - 1 ? .5 : 0); uCloth.cup.value.set(CX, CY, away + inn > .985 ? 0 : CR * (1 + (away + inn) * .8), away + inn); uCup.slosh.value.set(wig * .5, Math.cos(t * 60) * rat * .5);
    uCup.cold.value = step(150, 194, t); uCup.hot.value = 1 - step(4, 70, t); uCup.door.value = glow; const bt = [N.last('06-heart/lub', t), N.last('06-heart/dub', t), kick, N.last('16-sub', t)]; bt.forEach((n, i) => uCup.beat.value[i].set(n ? n.age : 9, n ? [1, .75, .7, .5][i] * n.v : 0, 0, 0));

    // sugar: jumps with every finger-tap, goes with the broom
    const b0 = N.count('07-room/broom', t), bn = N.last('07-room/broom', t), ti = last(tapAt, t), tap = taps[ti];
    for (let i = 0; i < GR; i++) { const q = grain[i], at = (k) => [q.x + (hash(i, k) - .5) * 15, q.y + (hash(i, k + .5) - .5) * 11]; let x = q.x, y = q.y, z = 0; if (tap) { const v = tap[1] * (.35 + .65 * hash(i, ti + .2)), D = .10 + .17 * v, a = (t - tap[0]) / D, p0 = at(ti - 1), p1 = at(ti), k = clamp(a); x = mix(p0[0], p1[0], k); y = mix(p0[1], p1[1], k); z = a < 1 ? 4 * a * (1 - a) * 34 * v : 0; }
      if (b0 >= 1) { const moved = Math.min(b0, q.when) - 1, now = bn && b0 <= q.when ? step(0, .5, bn.age) : 1; x += (moved + now) * 9; y += (moved + now) * 5; if (b0 >= q.when) { const g = b0 > q.when ? 1 : 1 - Math.pow(1 - clamp(bn.age / .62), 2); x += g * (1500 + 500 * q.s) * Math.cos(q.a); y += g * 1500 * Math.sin(q.a); } }
      aG.set([x, y, z + inn * 600, e < .8 ? 0 : q.r], i * 4); }
    sugarG.attributes.aG.needsUpdate = true; sugarM.visible = t < 130 && on > .5;

    // the pen
    let lo = 0, hi = pens.length; while (lo < hi) { const m = (lo + hi) >> 1; if (pens[m].t0 <= t) lo = m + 1; else hi = m; } const A = pens[lo - 1], B = pens[lo], point = (p, d) => { const L = p.L; let j = 1; while (j < L.length - 1 && L[j] < d) j++; const k = clamp((d - L[j - 1]) / Math.max(.001, L[j] - L[j - 1])); return [mix(p.X[2 * j - 2], p.X[2 * j], k), mix(p.X[2 * j - 1], p.X[2 * j + 1], k)]; };
    const rest = [CX - 250, CY + 330]; let px, py, lift = 0; if (!A) { [px, py] = rest; } else if (t < A.t1) [px, py] = point(A, (t - A.t0) / (A.t1 - A.t0) * A.L.at(-1)); else { const a = point(A, 1e9), gap = B ? B.t0 - A.t1 : 9, b = B ? point(B, 0) : rest; if (gap < 1.3) { const k = step(A.t1, B.t0, t); px = mix(a[0], b[0], k); py = mix(a[1], b[1], k); lift = Math.sin(k * Math.PI) * clamp(gap / .3); } else { const down = step(A.t1, A.t1 + .7, t), up = B ? step(B.t0 - .6, B.t0, t) : 0, r = A.t1 < 30 ? [a[0] + 120, a[1] + 70] : A.t1 < 40 ? [-80, 60] : [-800, 405]; px = mix(mix(a[0], r[0], down), b[0], up); py = mix(mix(a[1], r[1], down), b[1], up); lift = Math.max(Math.sin(down * Math.PI), Math.sin(up * Math.PI)) * .8; } }
    const lies = A && t >= A.t1 && (B ? B.t0 - A.t1 > 1.3 : true) ? step(A.t1, A.t1 + .7, t) * (B ? 1 - step(B.t0 - .6, B.t0, t) : 1) : 0, hopP = kh * 26 * lies; uPen.at.value.set(px + away * 700, py + away * 900 - hopP * .5, .10 * Math.sin(t * 1.7) * (1 - lies) + lies * .32 + (px - vx) * .00008 + hopP * .004, 300 * clamp(s.w / vk / 900, .62, 1)); uPen.lift.value = clamp(lift + (away + inn) * 6 + hopP * .03 + (1 - lies) * .10, 0, 8); penM.visible = penS.visible = e >= .8 && t < TURN + .2;
  }
  function shoot(f) {
    set(f); const was = inkT.width; if (was !== size.px || inkT.height !== size.py) { inkT.setSize(size.px, size.py); lightT.setSize(Math.ceil(size.w / 3), Math.ceil(size.h / 3)); }
    renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(inkT); renderer.clear(); renderer.render(scenes.ink, cam); renderer.setRenderTarget(lightT); renderer.render(scenes.light, cam); renderer.setRenderTarget(null); renderer.clear(); renderer.render(scenes.main, cam);
  }
  await kit.warm(renderer, scenes.ink, cam, inkT); await kit.warm(renderer, scenes.light, cam, lightT); await kit.warm(renderer, scenes.main, cam);
  return { draw: shoot, size() {}, end() { inkT.dispose(); lightT.dispose(); tFig.dispose(); scenes.ink.children[0].geometry.dispose(); cg.dispose(); g.dispose(); } };
}
