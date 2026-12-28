// Song 24, "Where the Hat Was": a washing machine at four in the morning. README.md says how it is made.
// One turn of the drum = one bar. Every piece of washing lands on its own note. Every eight bars one thing changes, as in the song's score.
import { unpack, WIDE } from './cloth.js';
import * as S from './shaders.js';
export const arrives = 'own';
const BEAT = 60 / 135, T = 4 * BEAT, STOP = 270, BLANKET = 5 * BEAT;                       // the bass goes round in five beats, the rest in four
const bar = (b) => (b - 1) * T, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, q) => a + (b - a) * q;
const glide = (t, b, n = 8) => clamp((t - bar(b)) / (n * T));                              // 0 before bar b, 1 when the change is done
const LAND = { stab1: [158, .8], hat_open_1: [132, .86], hat_2: [146, .92], stab2: [140, .8], hat_3: [128, .9], stab3: [165, .82], hat_open_4: [150, .88], hat_4: [170, .92] };   // where each note lands: degrees clockwise from the top, distance

export default async function scene({ root, kit, size, safe, signal }) {
  const N = await kit.notes(), { THREE, renderer } = await kit.three({ antialias: true }), V2 = THREE.Vector2, V3 = THREE.Vector3, V4 = THREE.Vector4, C = await unpack(kit), W0 = (await unpack(kit, 'sheet')).sheet, old = kit.before();
  renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;      // the last shader writes finished colours itself
  const wash = await kit.sheet('wash'), plate = await kit.texture('plate.webp'), light = await kit.texture('light.webp'), suds = await kit.texture('foam.webp'), bare = await kit.texture('bare.webp'), hat = await kit.texture('asleep.webp'), awake = await kit.texture('awake.webp'), names = C.load.names;
  suds.wrapS = suds.wrapT = THREE.RepeatWrapping; plate.anisotropy = 8; wash.texture.anisotropy = 8; for (const x of [plate, wash.texture, suds]) x.needsUpdate = true;
  const junk = []; const keep = (x) => (junk.push(x), x);

  // ---- the washing ----
  const box = (n) => { const q = wash.at(n), [W, H] = [wash.texture.userData.w > 1 ? wash.texture.userData.w : 1024, wash.texture.userData.h > 1 ? wash.texture.userData.h : 1643]; return [q.x / W, 1 - q.y / H, q.w / W, q.h / H]; };
  const data = (a, w, h, type, f = THREE.RGBAFormat) => { const t = keep(new THREE.DataTexture(a, w, h, f, type)); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
  const lamp = new V3(.06, 1.30, .22), shade = { value: null }, sun = new THREE.PerspectiveCamera(96, 1, .1, 4); sun.position.copy(lamp); sun.up.set(0, 0, -1); sun.lookAt(0, -.5, -.62); sun.updateMatrixWorld(); sun.updateProjectionMatrix();
  const sunMatrix = new THREE.Matrix4().multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse), common = { uLamp: { value: lamp }, uSun: { value: sunMatrix }, uShade: shade, uOn: { value: 1 }, uRed: { value: 0 } };
  const LAST = { sock_green: 69.95, sock_white: 83.25, sock_plum: 97.40, hat: 155.77 };      // the moment the blanket lies over it for the last time (work/make/hide.py)
  const DOWN = { shirt3: .6925, hat: .125 };      // where in the turn it lands
  const KIND = { shirt1: 1, shirt2: 2, shirt3: 3, hat: 0, scarf: 7, sock_green: 0, sock_white: 4, sock_plum: 0, trousers: 5, blanket: 6 }, inner = new THREE.Scene(), cast = new THREE.Scene();
  function cloth(M, list) {
    const g = keep(new THREE.BufferGeometry()), id = new Float32Array(M.n * 3), uv = new Float32Array(M.n * 4), b = list.map((n) => box({ shirt1: 'shirt', shirt2: 'shirt', shirt3: 'shirt', sock_green: 'sock-green', sock_white: 'sock-white', sock_plum: 'sock-plum' }[n] ?? n));
    for (let i = 0; i < M.n; i++) { const k = M.part[i], q = b[k]; id[i * 3] = i; id[i * 3 + 1] = k; id[i * 3 + 2] = KIND[list[k]]; uv[i * 4] = q[0] + M.uv[i * 2] * q[2]; uv[i * 4 + 1] = q[1] - M.uv[i * 2 + 1] * q[3]; uv[i * 4 + 2] = M.uv[i * 2]; uv[i * 4 + 3] = M.uv[i * 2 + 1]; }
    g.setAttribute('position', new THREE.BufferAttribute(id, 3)); g.setAttribute('uvw', new THREE.BufferAttribute(uv, 4)); g.setIndex(new THREE.BufferAttribute(M.index, 1));
    const fill = (a) => { const o = Array.from({ length: 9 }, () => new V4(0, 0, 0, 1)); return { value: o }; }, u = { ...common, uPos: { value: data(M.pos, WIDE, M.rows * M.frames, THREE.FloatType) }, uNrm: { value: data(M.nrm, WIDE, M.rows * M.frames, THREE.UnsignedByteType) }, uMap: { value: wash.texture }, uRows: { value: M.rows }, uFrames: { value: M.frames }, uPh: { value: new Float32Array(9) }, uMove: fill(), uMid: fill() };
    const mat = keep(new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: S.clothV, fragmentShader: S.clothF, uniforms: u, side: THREE.DoubleSide, alphaToCoverage: true })), dark = keep(new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: S.clothV, fragmentShader: S.shadeF, uniforms: u, side: THREE.DoubleSide }));
    const m = new THREE.Mesh(g, mat), s = new THREE.Mesh(g, dark); m.frustumCulled = s.frustumCulled = false; inner.add(m); cast.add(s); return { M, u, m, s };
  }
  const load = cloth(C.load, names), red = cloth(C.blanket, ['blanket']);
  shade.value = keep(new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: true, depthTexture: keep(new THREE.DepthTexture(1024, 1024, THREE.UnsignedIntType)), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false })); const shadeRT = shade.value; shade.value = shadeRT.depthTexture; shade.value.compareFunction = THREE.LessEqualCompare; shade.value.minFilter = shade.value.magFilter = THREE.LinearFilter;

  // ---- the drum: its back is worked out per pixel, the four ribs are bodies ----
  const tri = keep(new THREE.BufferGeometry()); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const quad = (f, u, more = {}) => { const m = new THREE.Mesh(tri, keep(new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: S.quadV, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, ...more }))); m.frustumCulled = false; return m; };
  const drum = quad(S.drumF, { ...common, uLight: { value: light }, uTurn: { value: 0 }, uHalf: { value: 1 } }); drum.renderOrder = -10; inner.add(drum);
  const rib = keep(new THREE.BufferGeometry()); { const P = [], NN = [], I = [], na = 22, zs = [-1.05, -.02, .0]; for (let r = 0; r < 4; r++) for (let i = 0; i <= na; i++) { const d = (i / na - .5) * .72, e = Math.exp(-((d / .13) ** 2)), R = 1.125 - .17 * e, dR = .17 * e * 2 * d / .0169, a = -Math.PI / 2 + r * Math.PI / 2 + d; let nx = -Math.cos(a) - dR / R * Math.sin(a) * 1, ny = -Math.sin(a) + dR / R * Math.cos(a); const l = Math.hypot(nx, ny); for (const z of zs) { const RR = z === 0 ? R + .05 : R; P.push(Math.cos(a) * RR, Math.sin(a) * RR, z); NN.push(nx / l, ny / l, e); } if (i < na) for (let k = 0; k < 2; k++) { const o = (r * (na + 1) + i) * 3 + k; I.push(o, o + 1, o + 3, o + 1, o + 4, o + 3); } }
    rib.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); rib.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NN), 3)); rib.setIndex(I); }
  const ribs = new THREE.Mesh(rib, keep(new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: S.ribV, fragmentShader: S.ribF, uniforms: common, side: THREE.DoubleSide, alphaToCoverage: true }))); ribs.frustumCulled = false; inner.add(ribs);

  // ---- drops thrown up where something lands ----
  const DROPS = 26, HITS = 11, dg = keep(new THREE.BufferGeometry()), dp = new Float32Array(DROPS * HITS * 3), ran = kit.random(24); for (let i = 0; i < DROPS * HITS; i++) { dp[i * 3] = Math.floor(i / DROPS); dp[i * 3 + 1] = ran(); dp[i * 3 + 2] = ran(); }
  dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); const hits = Array.from({ length: HITS }, () => new V4(0, 0, 9, 0));
  const drops = new THREE.Points(dg, keep(new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: S.dropV, fragmentShader: S.dropF, uniforms: { ...common, uHit: { value: hits }, uPx: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))); drops.frustumCulled = false; drops.renderOrder = 5; inner.add(drops);

  // ---- the scene before: its last picture is a wet sheet that the drum takes in ----
  const outer = new THREE.Scene(), sheet = (() => {
    const g = keep(new THREE.BufferGeometry()), id = new Float32Array(W0.n * 3), uv = new Float32Array(W0.n * 4); for (let i = 0; i < W0.n; i++) { id[i * 3] = i; uv[i * 4 + 2] = W0.uv[i * 2]; uv[i * 4 + 3] = W0.uv[i * 2 + 1]; }
    g.setAttribute('position', new THREE.BufferAttribute(id, 3)); g.setAttribute('uvw', new THREE.BufferAttribute(uv, 4)); g.setIndex(new THREE.BufferAttribute(W0.index, 1));
    const u = { ...common, uPos: { value: data(W0.pos, WIDE, W0.rows * W0.frames, THREE.FloatType) }, uNrm: { value: data(W0.nrm, WIDE, W0.rows * W0.frames, THREE.UnsignedByteType) }, uRows: { value: W0.rows }, uFrames: { value: 999 }, uPh: { value: new Float32Array(9) }, uMove: { value: Array.from({ length: 9 }, () => new V4()) }, uMid: { value: Array.from({ length: 9 }, () => new V4()) }, uFit: { value: new V4(1, 1, 0, 0) }, uTilt: { value: 0 }, uTall: { value: 0 }, uTo: { value: new V4() }, uFrom: { value: new V3() }, uE: { value: 0 }, uOld: { value: old.texture } };
    const mat = (f, more) => keep(new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, defines: { SHEET: 1, ...more }, vertexShader: S.clothV, fragmentShader: f, uniforms: u, side: THREE.DoubleSide })), M = (m, sc, o = 0) => { const x = new THREE.Mesh(g, m); x.frustumCulled = false; x.renderOrder = o; sc.add(x); return x; };
    const shadow = mat(S.sheetF, { FLAT: 1 }); shadow.transparent = true; return { u, all: [M(mat(S.sheetF, { INNER: 1 }), inner), M(mat(S.sheetShadeF), cast), M(shadow, outer, 0), M(mat(S.sheetF), outer, 1)] };
  })();

  // ---- foam: how thick it stands where, in a small picture of its own ----
  const foamRT = keep(new THREE.WebGLRenderTarget(128, 128, { type: THREE.HalfFloatType, depthBuffer: false })), blobs = Array.from({ length: 30 }, () => new V4(0, 0, 1, 0)), foamU = { uBlob: { value: blobs }, uHit: { value: hits }, uLevel: { value: 0 }, uT: { value: 0 }, uAge: { value: 9 } }, foamScene = new THREE.Scene(); foamScene.add(quad(S.foamF, foamU));

  // ---- the display ----
  const dc = document.createElement('canvas'); dc.width = 256; dc.height = 144; const dx = dc.getContext('2d'), dt = keep(new THREE.CanvasTexture(dc)); dt.colorSpace = THREE.SRGBColorSpace; dt.generateMipmaps = false; dt.minFilter = THREE.LinearFilter; let shown = '';
  const SEG = { a: [.16, 0, .68, .1], b: [.88, .06, .12, .4], c: [.88, .54, .12, .4], d: [.16, .9, .68, .1], e: [0, .54, .12, .4], f: [0, .06, .12, .4], g: [.16, .45, .68, .1] }, ON = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
  function display(left) {
    const s = `${Math.floor(left / 60)}${String(left % 60).padStart(2, '0')}`; if (s === shown) return; shown = s; dx.fillStyle = '#010405'; dx.fillRect(0, 0, 256, 144);
    const w = 50, h = 92, y = 26; for (const [i, x] of [[0, 26], [1, 112], [2, 180]]) for (const [k, q] of Object.entries(SEG)) { const on = ON[+s[i]].includes(k); dx.fillStyle = on ? '#9ff5e6' : '#07201f'; dx.shadowColor = '#39d8c0'; dx.shadowBlur = on ? 13 : 0; dx.beginPath(); dx.roundRect(x + q[0] * w - y * 0 + (1 - q[1]) * 5, y + q[1] * h, q[2] * w, q[3] * h, 3); dx.fill(); }
    dx.fillStyle = '#9ff5e6'; dx.shadowBlur = 13; for (const q of [.27, .68]) dx.fillRect(92, y + q * h, 9, 9); dx.shadowBlur = 0; dt.needsUpdate = true;
  }

  // ---- everything together ----
  const eye = new THREE.PerspectiveCamera(); eye.position.set(0, 0, 5); eye.updateMatrixWorld(); const wide = eye.clone(), flat = new THREE.Camera();
  let RT = null; const last = new THREE.Scene(), fb = box('frame'), U = { ...common, uScene: { value: null }, uPlate: { value: plate }, uSheet: { value: wash.texture }, uFrame: { value: new V4(...fb) }, uDisplay: { value: dt }, uFoam: { value: foamRT.texture }, uSuds: { value: suds }, uBench: { value: hat }, uAwake: { value: awake }, uOpen: { value: 0 }, uClear: { value: 1 }, uNear: { value: new V3(.47, 0, 0) }, uMirror: { value: 0 }, uKnock: { value: new V4(.725, .085, 9, 1) }, uSize: { value: new V2() }, uC: { value: new V2() }, uR: { value: 1 }, uD: { value: new V4() }, uShake: { value: new V3() }, uT: { value: 0 }, uSlosh: { value: new V4() }, uHalf: { value: 1 }, uK: { value: 1 }, uGlow: { value: 1 } };
  last.add(quad(S.lastF, U));
  const L = { x: 0, y: 0, R: 1 };
  function place(f) {                                     // where the round window is: as large as the free part allows
    const s = f?.safe ?? safe, narrow = size.w < size.h * 1.1, i = narrow ? 0 : f?.inside ?? 0, W = size.w, room = i ? mix(s.w, Math.max(320, Math.min(s.w, W - W * .37)), i) : s.w;
    if (narrow) { L.R = Math.min(.47 * W, .4 * s.h); L.x = W / 2; L.y = s.y + s.h - L.R * 1.12; const w = L.R * .78; L.d = [W - w - 12, s.y + 12, w, w * .75]; const top = L.y - L.R * 1.42; if (L.d[1] + L.d[3] > top) L.d[1] = Math.max(6, top - L.d[3]); }
    else { L.R = Math.min(.475 * s.h, .31 * room); L.x = room / 2 - L.R * .2 * i; L.y = s.y + s.h * .5; const w = L.R * .5; L.d = [L.x + L.R * 1.325, L.y - L.R * 1.0, w, w * .766]; }
  }
  function build() {
    const px = Math.min(1600, Math.max(256, Math.round(L.R * 2.08 * size.k))); if (RT && RT.width === px) return; RT?.dispose();
    RT = new THREE.WebGLRenderTarget(px, px, { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); U.uScene.value = RT.texture;
  }
  const HALF = 1.04; eye.projectionMatrix.makePerspective(-HALF * .6, HALF * .6, HALF * .6, -HALF * .6, 3, 8); eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert(); drum.material.uniforms.uHalf.value = U.uHalf.value = HALF;
  place(); build();

  function draw(f) {
    const t = Math.min(f.t, STOP), on = f.t < STOP ? 1 : Math.exp(-(f.t - STOP) * 22), after = Math.max(0, f.t - STOP), turn = -2 * Math.PI * t / T;
    place(f); if (Math.abs(RT.width - Math.min(1600, L.R * 2.08 * size.k)) > 2 && !(f.inside > 0 && f.inside < 1)) build();
    common.uOn.value = on; common.uRed.value = ease(glide(f.t, 145)); drum.material.uniforms.uTurn.value = turn; ribs.rotation.z = turn;
    // the washing. A sound that lasts longer lies longer where it fell; the way up is then quicker
    const stay = (x, down, amount, g) => { const q = ((x - down) % 1 + 1) % 1; return down + mix(q, q ** g, amount); }, n60 = red.M.frames, b = ((stay((t % BLANKET) / BLANKET, .15, glide(t, 81), 1.35) + 1) % 1) * n60, rm = red.M.mid[Math.floor(b) % n60][0]; red.u.uPh.value[0] = b;
    names.forEach((n, i) => {
      let q = (t % T) / T; if (n === 'shirt2') q = (q - .0079 * glide(t, 25) + 1) % 1; if (n === 'shirt3') q = stay(q, DOWN.shirt3, glide(t, 73), 1.5); if (n === 'hat') q = stay(q, DOWN.hat, glide(t, 9), 1.2);
      const u = ((q + 1) % 1) * load.M.frames, m = load.u.uMove.value[i], c = load.u.uMid.value[i], a = load.M.mid[Math.floor(u) % load.M.frames][i]; load.u.uPh.value[i] = u; m.set(0, 0, 0, t < (LAST[n] ?? 999) ? 1 : 0);
      if (n === 'hat') { const w = .6 * ease((t - 155.41) / .36); m.x = (rm[0] - a[0]) * w; m.y = (rm[1] - a[1]) * w; } else if (LAST[n]) m.z = -.32 * ease(glide(t, { sock_green: 33, sock_white: 41, sock_plum: 49 }[n]));
      if (n === 'shirt2') m.z = .10 * ease(glide(t, 65)) - .36 * ease(glide(t, 105));
      c.w = n === 'shirt1' ? ease(glide(t, 97)) : n === 'shirt3' ? ease(glide(t, 113)) : n === 'shirt2' ? .3 * glide(t, 65) - .6 * glide(t, 105) : n === 'sock_green' ? 1.1 : n === 'sock_plum' ? .7 : 0;
    });
    const k = N.last('kick', t), hop = k ? .022 * (k.v ?? 1) * Math.sin(Math.min(1, k.age / .16) * Math.PI) * Math.exp(-k.age * 5) : 0; for (const x of [...load.u.uMove.value, red.u.uMove.value[0]]) x.y += hop; red.u.uMove.value[0].y = hop;      // the kick lifts the whole load a little
    // the arrival
    const e = f.enter ?? 1; U.uClear.value = e < 1 ? ease((e - .36) / .10) : 1; for (const m of sheet.all) m.visible = e < 1;
    if (e < 1) {
      const x = sheet.u, tall = size.h > size.w, q = e * (W0.frames - 1.001), i = Math.floor(q), a = W0.mid[i][0], c = W0.mid[Math.min(i + 1, W0.frames - 1)][0], z = rm, hide = ease((e - .80) / .13), k = [size.w / L.R, size.h / L.R]; x.uPh.value[0] = q; x.uE.value = e; x.uTall.value = tall ? 1 : 0;
      x.uFit.value.set((tall ? k[1] : k[0]) / 5.25, (tall ? k[0] : k[1]) / 2.49, (size.w / 2 - L.x) / L.R, (L.y - size.h / 2) / L.R); x.uTilt.value = tall ? (1 - ease((e - .3) / .25)) * Math.PI / 2 : 0; x.uFrom.value.set(mix(a[0], c[0], q - i), mix(a[1], c[1], q - i), mix(a[2], c[2], q - i)); x.uTo.value.set(z[0], z[1], -.40, hide);
      wide.projectionMatrix.makePerspective(-L.x / L.R * .3, (size.w - L.x) / L.R * .3, L.y / L.R * .3, (L.y - size.h) / L.R * .3, 1.5, 8); wide.projectionMatrixInverse.copy(wide.projectionMatrix).invert();
    }
    // what lands, throws drops
    let h = 0; for (const [p, [a, r]] of Object.entries(LAND)) { const x = N.last(p, t); if (x && x.age < .6 && h < HITS) hits[h++].set(Math.sin(a * Math.PI / 180) * r, Math.cos(a * Math.PI / 180) * r, x.age, x.v); }
    if (k && h < HITS) hits[h++].set(-.05, -.84, k.age, 1.1); const G = N.last('bass', t); if (G && G.pitch === 31 && h < HITS) hits[h++].set(.24, -.72, G.age, 1.25); while (h < HITS) hits[h++].set(0, 0, 9, 0); drops.material.uniforms.uPx.value = RT.width;
    // foam: one patch per echo, each five sixteenths later and five sixteenths of a turn further on; from bar 57 they cross to the other side
    const FB = t < bar(137) ? mix(.58, .76, glide(t, 121)) : mix(.76, .42, glide(t, 137)), over = ease(glide(t, 57)), E5 = 1.25 * BEAT; let n = 0;
    for (const p of ['stab1', 'stab2', 'stab3']) for (let i = 1; i <= 10; i++) { const x = N.last(p, t - i * E5), B = blobs[n++], a = x ? x.age : 9; if (a > 1.6) { B.set(0, 0, 1, 0); continue; } const w = (LAND[p][0] + i * 112.5 + a * 75) * Math.PI / 180, r = .52 + .09 * ((i * 7 + LAND[p][0]) % 4), q = mix(Math.sin(w), (i % 2 ? 1 : -1) * Math.max(.45, Math.abs(Math.sin(w))), over); B.set(q * r, Math.cos(w) * r - .08 * a, .20 + .10 * a + .10 * x.v, 2.3 * x.v * FB ** (i - 1) * clamp(a / .05) * Math.exp(-a / .42)); }
    foamU.uT.value = t; foamU.uLevel.value = (.56 * ease(glide(t, 121)) + .44 * ease(glide(t, 131, 6))) * (1 - ease(glide(t, 137, 6)));
    // slosh and shudder
    const age = k ? k.age : 9, x = N.last('kick', t - .001); foamU.uAge.value = age; { const c = N.last('clap', t); U.uKnock.value.z = c ? c.age + .012 : 9; } U.uBench.value = t < LAST.hat ? bare : hat; U.uOpen.value = ease((f.t - 271.15) / .24); U.uMirror.value = mix(.045 + .27 * ease(glide(t, 129, 16)), 1, 1 - on); U.uSlosh.value.set(age, turn, N.level('echo', t), on); { const y = N.last('hat_reflection', t), p = y && !after ? Math.exp(-y.age * 6) : 0; U.uMirror.value *= 1 + .45 * p; const near = ease(glide(t, 133, 20)) * .55 + .45 * ease((f.t - 268.5) / 5); U.uNear.value.set(mix(.47, .27, near), near, .012 * p); }          // the hat that comes back in the song is the one in the glass
    const jolt = after > 0 ? Math.exp(-after * 9) * 5 : 0, s = Math.exp(-age * 16) * (k?.v ?? 0) * on * (after ? 0 : 1); U.uShake.value.set(jolt * Math.sin(after * 60) * L.R / 450, (s * 3.2 + jolt * Math.cos(after * 47)) * L.R / 450, 0);
    U.uT.value = f.t; U.uSize.value.set(size.w, size.h); U.uC.value.set(L.x, L.y); U.uR.value = L.R; U.uD.value.set(...L.d); U.uK.value = size.k; display(Math.max(0, 300 - Math.floor(t + 1e-4)));
    // draw
    const cam = renderer; cam.setRenderTarget(shadeRT); cam.clear(); cam.render(cast, sun); cam.setRenderTarget(foamRT); cam.render(foamScene, flat); cam.setRenderTarget(RT); cam.clear(); cam.render(inner, eye); cam.setRenderTarget(null); cam.render(last, flat); if (e < 1) { cam.clearDepth(); cam.render(outer, wide); }
  }
  await kit.warm(renderer, cast, sun, shadeRT); await kit.warm(renderer, inner, eye, RT); await kit.warm(renderer, foamScene, flat, foamRT); await kit.warm(renderer, last, flat, null); await kit.warm(renderer, outer, wide, null);
  return { draw, size() { place(); build(); }, end() { RT?.dispose(); for (const x of junk) x.dispose(); } };
}
