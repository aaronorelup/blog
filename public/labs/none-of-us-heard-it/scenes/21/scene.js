// Song 21, Ba'd Bakkeer. Empty shoes walk the melody over a floor that is the scale: one stone = one semitone, home (D) just inside the gate, C over the threshold.
// World: x = semitones over D, y = up, z = away from us; three.js gets (x, y, -z). GEO is the camera the courtyard was painted for (work/layout.py): change neither without the other.
export const arrives = 'own';
const GEO = { W: 1920, H: 1088, F: 1470, U0: 913, CX: 6.44, CY: 7.74, CZ: -24, R0: 392 }, LAMP = [4.4, 8.4, 4];     // measured from the stripes of the picture (work/fit.py)
const STAIR = [13.4, 14.23, 15.08, 16.19, 17.2, 18.14, 19.17, 20.16, 21.2], RISE = [.68, 1.5, 2.4, 3.3, 4.2, 4.95, 5.7, 6.45, 7.13], LANE = { ney: -2.15, oud: -.1, qanun: 2.6, violin: 5.4 }, UP = { ney: -1.6, oud: -.9, qanun: .1, violin: .9 }, LONG = { oud: 2.3, qanun: 2.0, violin: 2.6 }, SHOES = ['oud', 'qanun', 'violin'], ORDER = ['qanun', 'violin', 'oud'];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, ramp = (t, a, b) => ease((t - a) / (b - a));
const stepY = (x) => { let y = 0; for (let i = 0; i < 9 && x > STAIR[i]; i++) y = RISE[i]; return y; }, depth = (who, x) => mix(LANE[who], UP[who], clamp((x - 11.6) / 1.4));      // the stairs are narrower than the yard
const px = (x, y, z) => { const d = z - GEO.CZ; return [GEO.U0 + GEO.F * (x - GEO.CX) / d, GEO.R0 + GEO.F * (GEO.CY - y) / d]; };

export default async function scene({ root, kit, size, safe, song, signal }) {
  const [N, S] = await Promise.all([kit.notes(), kit.json('steps.json')]);
  const { THREE, renderer } = await kit.three({ antialias: true });
  await Promise.all([kit.font('Tin', 'rakkas-ar.woff2'), kit.font('TinL', 'rakkas-la.woff2')]);
  const DARK = S.light, BACK = S.back, T = S.t0, OUT = N.sections.at(-1)[0] - 1.752, HOME = T[7];          // power fails, light comes back, start of each part, everybody is out, they come home

  // ---------------------------------------------------------------- who stands where: every note is one footfall
  const walks = {};
  for (const [who, raw] of Object.entries(S.steps)) {
    const lane = LANE[who], A = [], fold = (x) => { while (x < -5.6) x += 12; return x; };                     // two low notes would be far down the lane: they are stepped an octave higher
    const cuts = who === 'oud' ? [[-1, OUT + .5], [OUT + .5, 999]] : [[-1, 143.6], [143.6, OUT + .5], [OUT + .5, 999]];
    for (const [a, b] of cuts) {
      const L = raw.filter((e) => e[0] >= a && e[0] < b); if (!L.length) continue;
      const seg = []; let first = true;
      for (const [t, d, x, x1, v, sec, fl, gr] of L) {
        const q = { t, d, x: fold(x), x1: fold(x1), v, fl, gr: gr ? fold(gr[0]) : null };
        if (seg.length && t - seg.at(-1).t < .045) { seg[seg.length - 1] = { ...q, t: seg.at(-1).t }; continue; }
        seg.push(q);
      }
      if (b === OUT + .5) for (const q of seg) { const o = ramp(q.t, OUT - 3.6, OUT - .75); q.x = mix(q.x, -13 + .1 * q.x, o); q.x1 = mix(q.x1, -13 + .1 * q.x1, o); }        // the dance goes out through the gate
      const f = seg[0], from = -11.8;
      if (!(who === 'oud' && a < 0)) { const n = Math.max(3, Math.round((f.x - from) / 2.3)), dt = who === 'violin' ? .24 : .17; for (let k = n; k > 0; k--) A.push({ t: f.t - k * dt, d: dt, x: mix(f.x, from, k / n), v: .4, fl: '', walk: 1 }); }
      else A.push({ t: -2, d: 1, x: 0, v: .3, fl: '', walk: 1 }, { t: -1, d: 1, x: 0, v: .3, fl: '', walk: 1 });
      A.push(...seg);
      if (b !== OUT + .5 && !(who === 'oud')) { const l = seg.at(-1), n = Math.max(3, Math.round((l.x + 11.8) / 1.9)); for (let k = 1; k <= n + 1; k++) A.push({ t: l.t + l.d + k * .34, d: .3, x: mix(l.x1, from, Math.min(1, k / n)), v: .35, fl: '', walk: 1 }); }
      if (b === 999 && who === 'oud') { const l = seg.at(-1); A.push({ t: l.t + 1.25, d: .3, x: l.x1, v: .3, fl: '', walk: 1 }); }                                                // one foot out, one foot in; then the other comes in too, and stays
    }
    for (const q of A) q.x1 ??= q.x;
    let dir = -1;
    A.forEach((q, i) => {                                                         // which way the toes point: where the next steps lead, and never turning for a single note
      let s = 0, w = 0; for (let k = 1; k <= 5 && A[i + k]; k++) { const g = Math.exp(-k / 3); s += g * (A[i + k].x - q.x); w += g; }
      const m = w ? s / w : 0; if (m < -.9) dir = -1; else if (m > .9) dir = 1; q.dir = dir;
      const p = A[i - 1]; q.fly = clamp((p ? q.t - p.t : .3) * .92, .05, who === 'violin' ? .42 : .27); q.side = i & 1 ? 1 : -1;
    });
    const F = [A.filter((q, i) => !(i & 1)), A.filter((q, i) => i & 1)];                                                                      // each foot has its own way
    A.forEach((q, i) => {                                                         // after a leap the other foot comes along, without a sound
      const p = A[i - 1], n = A[i + 1]; if (!p || Math.abs(q.x - p.x1) < 5 || q.walk) return; const t = q.t + .2; if (n && n.t - n.fly - t < .02) return;
      const s = Math.sign(p.x1 - q.x); F[(i - 1) & 1].push({ ...q, t, d: .1, x: q.x + 1.6 * s, x1: q.x + 1.6 * s, fl: '', gr: null, v: .25, side: p.side, fly: .24 });
    });
    for (const L of F) L.sort((a, b) => a.t - b.t); walks[who] = { A, F, lane };
  }
  const at = (A, t) => { let a = 0, b = A.length; while (a < b) { const m = (a + b) >> 1; if (A[m].t <= t) a = m + 1; else b = m; } return a - 1; };
  const SPREAD = .47, YAW = 1.12;
  // where a foot stands after step q, and t seconds into it
  function stand(who, q, t, o) {
    const ph = q.dir * YAW, age = t - q.t, sl = q.x1 !== q.x ? ease(clamp(age / Math.max(.08, q.d))) : 0, x = mix(q.x, q.x1, sl);
    o.x = x + q.side * SPREAD * Math.cos(ph) * .45; o.z = depth(who, x) + q.side * SPREAD * Math.sin(ph); o.on = x; o.y = stepY(x); o.yaw = ph; o.pitch = 0; o.roll = 0;
    if (q.fl.includes('v') && age > .35) { const k = ramp(age, .35, .9) * (1 - ramp(age, q.d - .1, q.d + .2)); o.pitch = k * .07 * Math.sin(age * 34); }                          // vibrato: it rocks
    if (q.fl.includes('r') && age < q.d) o.yaw += .16 * Math.sin(age * 75);                                                                                                    // trill: the heel twists
    if (q.fl.includes('t') && age < q.d) o.pitch += .06 * Math.max(0, Math.sin(age * 90));
    o.pitch -= .10 * q.v * Math.exp(-age * 22) * Math.cos(age * 60);
  }
  const _a = {}, _b = {};
  function pose(who, t, foot, o) {                                                // foot 0 / 1. Returns false when nobody is there
    const A = walks[who].F[foot], i = at(A, t), q = A[i], n = A[i + 1]; if (!q) return false;
    stand(who, q, t, _a); Object.assign(o, _a, { step: q, fly: 0 });
    if (n && t > n.t - n.fly) { const u0 = clamp((t - (n.t - n.fly)) / n.fly); stand(who, n, n.t, _b); const u = who === 'violin' ? ease(u0) : ease(u0) * .6 + u0 * .4, dx = Math.abs(_b.x - _a.x), up = Math.max(_a.y, _b.y) - mix(_a.y, _b.y, u);
      o.x = mix(_a.x, _b.x, u); o.z = mix(_a.z, _b.z, u); o.yaw = mix(_a.yaw, _b.yaw, u); o.fly = u0;
      const h = who === 'violin' && _b.y === _a.y ? .05 : Math.min(1.7, .3 + .13 * dx + (who === 'qanun' ? .12 : 0)); let arc = 4 * u0 * (1 - u0);
      if (n.gr !== null && n.gr !== undefined && n.fly > .14) arc *= .55 + .45 * Math.abs(Math.cos(u0 * 7));                                                                     // grace note: the toe tips the neighbour first
      o.y = mix(_a.y, _b.y, u) + Math.max(0, up) * Math.sin(Math.PI * u0) + h * arc; o.pitch = who === 'violin' && _b.y === _a.y ? .1 * arc : mix(.55, -.3, u0) * Math.min(1, arc * 1.6); }
    if (o.x < -11.2) return false;
    return true;
  }

  // ---------------------------------------------------------------- the camera: worked out once for the whole song, then looked up
  const FPS = 8, LEN = Math.ceil(song.duration * FPS) + 2, camX = new Float32Array(LEN), camR = new Float32Array(LEN), camT = new Float32Array(LEN), o0 = {};
  const refrain = (t) => (t >= T[1] && t < T[2]) || (t >= T[3] && t < T[4]) || (t >= T[5] && t < T[6]) || t >= HOME;
  {
    const X = new Float32Array(LEN), R = new Float32Array(LEN), Q = new Float32Array(LEN);
    for (let i = 0; i < LEN; i++) {
      const t = i / FPS; let lo = 99, hi = -99, sum = 0, w = 0;
      for (const who of SHOES) for (let f = 0; f < 2; f++) if (pose(who, t, f, o0) && o0.x > (who === 'oud' ? -8.4 : -6)) { const k = who === 'oud' ? 1.5 : 1; lo = Math.min(lo, o0.x); hi = Math.max(hi, o0.x); sum += k * o0.x; w += k; }
      const c = w ? (sum / w * .55 + (lo + hi) / 2 * .45) : 3, span = w ? hi - lo : 6;
      const z = refrain(t + 1.9) || refrain(t - 2.1) || t > T[7] - 10.5; Q[i] = z ? 3.1 : clamp(c, 0, 17);
      if (t < 3.2) { X[i] = 5.5; R[i] = 27.5; } else if (t < T[0]) { X[i] = c * .7 + 1.2; R[i] = mix(15, 17.5, ramp(t, 20, 30)); }
      else if (z) { X[i] = t > T[5] - 2 && t < T[6] ? 6.5 : 5.6; R[i] = 27.5; } else if (t >= T[4] && t < T[5]) { X[i] = c * .7 + 1.4; R[i] = clamp(span + 7.5, 17.5, 23); }
      else if (t >= T[6]) { X[i] = c * .6 + 2; R[i] = clamp(span + 11, 18, 23); } else { X[i] = c * .75 + 1; R[i] = clamp(span + 9, 16.5, 21); }
      if (t > 214) { X[i] = 5.6; R[i] = mix(27.5, 29, ramp(t, 214, 226)); if (t > 224) Q[i] = 2.4; }
    }
    const sm = (I, O, sec) => { const n = Math.ceil(sec * 2.5 * FPS); for (let i = 0; i < LEN; i++) { let s = 0, w = 0; for (let k = -n; k <= n; k++) { const g = Math.exp(-.5 * (k / FPS / sec) ** 2); s += g * I[clamp(i + k, 0, LEN - 1)]; w += g; } O[i] = s / w; } };
    sm(X, camX, 1.1); sm(R, camR, 1.1); sm(Q, camT, 1.1);
  }
  const look = (L, t) => { const x = clamp(t * FPS, 0, LEN - 1.001), i = Math.floor(x); return mix(L[i], L[i + 1], x - i); };

  // ---------------------------------------------------------------- light
  const drone = (t) => { const L = N.now('low-string-drone', t); let a = 0; for (const n of L) a = Math.max(a, n.v * ramp(n.age, 0, .5) * (1 - ramp(n.age, n.d - .8, n.d))); return a; };
  function light(t) {
    const flick = t > DARK && t < DARK + .9 ? (t < DARK + .1 ? .25 : t < DARK + .22 ? .8 : t < DARK + .5 ? .12 : t < DARK + .58 ? .4 : 0) : 0;
    let lamp = t < DARK ? 1 : t < BACK ? flick : 1; if (t >= BACK) lamp *= mix(1.55, 1, ramp(t, BACK, BACK + 1.2)) * (t < BACK + .06 ? .6 : 1);
    const dawn = ramp(t, 207, 229.5), off = ramp(t, 214.5, 215.6); lamp *= 1 - off; lamp *= .88 + .30 * drone(t);                    // the low string is the lamp's glow
    const moon = ramp(t, DARK, DARK + 2.4) * (1 - ramp(t, BACK - .02, BACK + .3)) + .0 * dawn;
    return { lamp, moon, dawn };
  }
  const swing = (t) => .1 * Math.sin(t * 1.31) + .05 * Math.sin(t * 2.17 + 1);

  // ---------------------------------------------------------------- the pictures
  const cam = new THREE.PerspectiveCamera(); cam.position.set(GEO.CX, GEO.CY, -GEO.CZ); cam.updateMatrixWorld(); cam.updateProjectionMatrix = () => {};
  const five = []; for (const n of ['yard.webp', 'moon.webp', 'dawn.webp', 'floor-l.webp', 'floor-r.webp']) { five.push(await kit.texture(n)); await kit.breathe(); } const [yard, moonT, dawnT, floorL, floorR] = five;       // by lamp, by moon, at sunrise; and the lower half of the first twice as sharp, in two pieces
  for (const q of [yard, moonT, dawnT]) { q.wrapS = q.wrapT = THREE.MirroredRepeatWrapping; q.minFilter = THREE.LinearFilter; q.generateMipmaps = false; } for (const q of [floorL, floorR]) { q.minFilter = THREE.LinearFilter; q.generateMipmaps = false; }
  const rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });                                             // what the floor receives: R shadow of the lamp, G wet, B shadow of the sky, A the crack between two stones
  const isTall = () => size.w / size.h < .9, wc = document.createElement('canvas'), wg = wc.getContext('2d'), words = new THREE.CanvasTexture(wc); words.colorSpace = THREE.NoColorSpace; words.generateMipmaps = true; words.minFilter = THREE.LinearMipmapLinearFilter; words.anisotropy = 4;
  const U = {
    tN: { value: yard }, tM: { value: moonT }, tD: { value: dawnT }, tL: { value: floorL }, tR: { value: floorR }, tP: { value: rt.texture }, tx: { value: new THREE.Vector2() }, tW: { value: words }, view: { value: new THREE.Vector4() }, geo: { value: new THREE.Vector4(GEO.W, GEO.H, GEO.F, GEO.R0) }, eye: { value: new THREE.Vector3(GEO.CX, GEO.CY, GEO.CZ) },
    lum: { value: new THREE.Vector4() }, wall: { value: new THREE.Vector4() }, box: { value: Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, 0, 0)) }, lev: { value: new Float32Array(10) }, dim: { value: 0 }, tint: { value: new THREE.Color() }, sway: { value: new THREE.Vector2() }, tin: { value: 0 }, sun: { value: 0 }, ring: { value: new THREE.Vector2() }, lampAt: { value: new THREE.Vector3() },
  };
  let shown = '';
  function fit() {                                                                  // the words lie on a piece of the back wall: a broad one, on a phone a high one
    rt.setSize(Math.round(size.px * .75), Math.round(size.py * .75)); U.tx.value.set(1.1 / rt.width, 1.1 / rt.height); const tall = isTall(); wc.width = tall ? 1024 : 1280; wc.height = tall ? 660 : 432; shown = ''; words.dispose(); words.needsUpdate = true;
    if (tall) U.wall.value.set(-1.35, 9.45, 2.05, 8.42); else U.wall.value.set(-1.25, 12.55, 3.9, 8.5);
  }
  fit();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `varying vec2 q; uniform sampler2D tN, tM, tD, tL, tR, tP, tW; uniform vec4 view, geo, lum, wall, box[10]; uniform vec3 eye, tint, lampAt; const float u0 = ${GEO.U0.toFixed(1)}, wL = -1.4, wR = 14.45, wT = 8.57; uniform vec2 sway, ring, tx; uniform float lev[10], dim, tin, sun;
      float l(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
      void main(){
        vec2 p = view.xy + vec2(q.x * .5 + .5, .5 - q.y * .5) * view.zw;                                  // in pixels of the painted courtyard
        float d = geo.z * eye.y / max(p.y - geo.w, .01), x = eye.x + (p.x - u0) * d / geo.z, z = clamp(d + eye.z, -20., 12.); x = clamp(x, -30., 40.); vec2 uv = p / geo.xy;
        if (p.y > geo.y - 2.) { d = geo.z * eye.y / (p.y - geo.w); x = eye.x + (p.x - u0) * d / geo.z; float zb = geo.z * eye.y / (geo.y - 2. - geo.w), zz = zb + (zb - d); d = zz; uv = vec2((u0 + geo.z * (x - eye.x) / d) / geo.x, (geo.w + geo.z * eye.y / d) / geo.y); }     // the floor goes on below the painted edge
        float tea = smoothstep(52., 44., abs(p.x - 900.)) * smoothstep(688., 693., p.y) * smoothstep(746., 738., p.y); uv.x += tea * ring.x * sin(floor((p.x - 853.) / 13.) * 2.4 + ring.y * 95.) * 1.5 / geo.x;     // six tea glasses on a tray
        vec3 n = texture2D(tN, vec2(uv.x, 1. - uv.y)).rgb; float g = l(n); vec3 fine = vec3(1.); float glint = 1. + tea * ring.x * smoothstep(.06, .30, g) * 2.2;
        vec2 fy = vec2(uv.y * geo.y, 1. - (uv.y * geo.y - 540.) / 548.); if (fy.x > 540. && fy.x < 1087.) { vec3 h = uv.x < .5 ? texture2D(tL, vec2(uv.x * 2., fy.y)).rgb : texture2D(tR, vec2(uv.x * 2. - 1., fy.y)).rgb; fine = mix(vec3(1.), clamp((h + .02) / (n + .02), .5, 2.), smoothstep(540., 556., fy.x)); } n *= fine;
        vec2 mq = q * .5 + .5; vec4 m = .25 * (texture2D(tP, mq + vec2(tx.x, tx.y * .4)) + texture2D(tP, mq + vec2(-tx.x, -tx.y * .4)) + texture2D(tP, mq + vec2(-tx.x * .4, tx.y)) + texture2D(tP, mq + vec2(tx.x * .4, -tx.y)));
        float w12 = 36. / geo.z, X = eye.x + (p.x - u0) * (12. - eye.z) / geo.z, Y = eye.y - (p.y - geo.w) * (12. - eye.z) / geo.z, onwall = step(wL, X) * step(X, wR) * step(0., Y) * step(Y, wT);
        float sky = smoothstep(.0, .02, n.b - n.g * 1.05) * step(wT, Y);
        vec3 P3 = Y > 0. && p.y < geo.w + geo.z * eye.y / (12. - eye.z) ? vec3(X, Y, 12.) : vec3(x, 0., z); vec3 dl = P3 - lampAt; float pool = 2.1 / (1. + dot(dl, dl) / 230.); float el = dl.y / length(dl.xz), full = smoothstep(-.72, -1.0, el); vec2 sp = vec2(atan(dl.x, dl.z) * 7. + sway.x * .45, el * 8. + sway.y * .3); sp.x += .5 * mod(floor(sp.y), 2.); vec2 sc = abs(fract(sp) - .5); float star = smoothstep(.16, .10, min(sc.x + sc.y, max(sc.x, sc.y) * 1.42)) * tin * (1. - full) * min(1., lum.x * 1.2) * (1. - sky);
        vec3 lampc = n * lum.x * pool * (1. - tin * .55 * (1. - full)) + n * vec3(1.25, .95, .5) * lum.x * star * 1.9;
        vec3 moonc = vec3(0.), dawnc = vec3(0.); if (lum.y > .001) moonc = texture2D(tM, vec2(uv.x, 1. - uv.y)).rgb * fine * vec3(1.85, 1.72, 1.6); if (lum.z > .001) dawnc = texture2D(tD, vec2(uv.x, 1. - uv.y)).rgb * fine * mix(vec3(.30, .38, .62), vec3(1.), lum.z);
        vec3 c = lampc * (1. - m.r * .82) + moonc * lum.y * (1. - m.b * .8) + dawnc * (1. - m.b * .78) * lum.z; c *= glint;
        if (Y < 0. || p.y > geo.w + geo.z * eye.y / (12. - eye.z)) c *= 1. - .75 * exp(-max(0., 6.6 - z) * 2.2) * step(z, 6.8) * smoothstep(-9.6, -9.1, x) * smoothstep(-1.7, -2.2, x);     // the gate stands on the ground
        c = mix(c, n * .35, sky * (1. - lum.z) * lum.x * .3);
        float wet = smoothstep(.0, .5, m.g), rim = smoothstep(.05, .3, m.g) * smoothstep(.95, .5, m.g); c *= 1. - wet * .58; c += (rim * .03 + wet * .006 + smoothstep(.55, .97, m.g) * (.03 + .085 * smoothstep(.12, .02, g)) * l(fine) * l(fine)) * (vec3(1.2, .85, .42) * lum.x * pool * .6 + vec3(.5, .75, 1.3) * lum.y + vec3(1., .85, .7) * lum.z);                   // wet stone is darker, and shines at its edge
        c += m.a * vec3(1., .62, .18) * 1.1;
        vec2 wv = vec2((X - wall.x) / (wall.y - wall.x), (Y - wall.z) / (wall.w - wall.z)) + sway * .004;
        if (Y > 0. && X > wL && (Y < wT || X > wR)) { vec2 fw = smoothstep(vec2(-.16), vec2(.10), wv) * smoothstep(vec2(1.16), vec2(.90), wv); float k = smoothstep(1.4, 4.2, Y) * dim * mix(1., fw.x * fw.y, sun); vec2 fr = smoothstep(vec2(-.06), vec2(.03), wv) * smoothstep(vec2(1.06), vec2(.97), wv); c = mix(c, c * .16 * (1. - star * (1. - fr.x * fr.y)) + n * vec3(1.1, .8, .4) * star * lum.x * .55 * (1. - fr.x * fr.y), k); }
        if (onwall > .5) {
          if (wv.x > 0. && wv.x < 1. && wv.y > 0. && wv.y < 1.) { float a = texture2D(tW, wv).r, s = 0.; for (int i = 0; i < 10; i++) { vec4 b = box[i]; if (wv.x > b.x && wv.x < b.y && wv.y > b.z && wv.y < b.w) s = max(s, lev[i]); } c += a * s * tint * (.75 + .5 * g / .18 * .25); } }
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` }));
  quad.frustumCulled = false; const back = new THREE.Scene(); back.add(quad);

  // ---------------------------------------------------------------- shoes
  const world = new THREE.Scene(), lampLight = new THREE.PointLight(0xffc98a, 1, 0, 1), sky = new THREE.HemisphereLight(0x8fb0ff, 0x4a3a2a, 1), sunL = new THREE.DirectionalLight(0xffb890, 1); world.add(lampLight, sky, sunL, sunL.target);
  // what polished leather mirrors: a warm lamp above, a dark yard round it
  const room = new THREE.Scene(), pmrem = new THREE.PMREMGenerator(renderer), wallOf = (c, k, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); room.add(m); return m; };
  wallOf([.30, .36, .20], .35, 20, 12, 20, 0, 4, 0); wallOf([1, .72, .36], 14, 3.2, .2, 3.2, 1, 9, 0); wallOf([.9, .7, .45], .30, 18, .2, 18, 0, -1.6, 0); wallOf([1, .75, .4], 2.2, .2, 5, 6, -9, 4, 3); wallOf([.55, .7, 1], .9, 6, 4, .2, 4, 6, 9.5);
  const mirror = pmrem.fromScene(room, .03).texture; pmrem.dispose(); room.traverse((m) => { m.geometry?.dispose(); m.material?.dispose(); });

  // a plain shoe out of rings, toe to +z, length 1, the ball of the foot on 0,0,0. It stands in until the real ones are there
  function plain(kind) {
    const P = [], I = [], C = [], n = 28, m = 18, heel = kind === 'qanun' ? .24 : 0, col = { oud: [.30, .13, .05], qanun: [.72, .45, .13], violin: [.62, .55, .42] }[kind];
    for (let i = 0; i <= n; i++) { const s = i / n, w = .165 * Math.pow(Math.sin(Math.PI * clamp(.06 + s * .9)), .45) * (1 + .22 * Math.sin((s - .15) * 4.2)), y0 = heel * Math.pow(clamp(1 - s / .62), 1.4), h = (s < .5 ? mix(kind === 'oud' ? .07 : .22, .24, s / .5) : .24 * Math.sqrt(clamp(1 - ((s - .5) / .52) ** 2)) + .035);
      for (let j = 0; j <= m; j++) { const a = j / m * Math.PI * 2, c = Math.cos(a), u = Math.sin(a), dip = s < .52 && u > .3 ? (kind === 'oud' ? .8 : .7) * (u - .3) * Math.sin(Math.PI * clamp(s / .52)) : 0; P.push(c * w, y0 + (u > 0 ? .03 + h * u * (1 - dip) : .03 + .03 * u), s - .62); const k = u < -.05 ? .3 : dip > .15 ? .22 : 1; C.push(...col.map((v) => v * k)); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    if (heel) { const b = P.length / 3; for (const [y, r] of [[0, .035], [heel, .075]]) for (let j = 0; j < 8; j++) { const a = j / 8 * 6.283; P.push(Math.cos(a) * r, y, -.56 + Math.sin(a) * r); C.push(.2, .1, .04); } for (let j = 0; j < 8; j++) I.push(b + j, b + 8 + j, b + (j + 1) % 8, b + (j + 1) % 8, b + 8 + j, b + 8 + (j + 1) % 8); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  // the real ones lie side by side in one model, each length 1 and toe to +z, two units apart (work/shoes3d.py)
  const real = await kit.model('shoes.glb'); let leather = null; const cut = {};
  await kit.breathe(); real.scene.updateMatrixWorld(true); real.scene.traverse((q) => { if (!q.isMesh) return; const g = new THREE.BufferGeometry(); g.setIndex(q.geometry.index); for (const k of ['position', 'normal', 'uv']) { const a = q.geometry.attributes[k], n = a.itemSize, f = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) for (let j = 0; j < n; j++) f[i * n + j] = a[['getX', 'getY', 'getZ'][j]](i); g.setAttribute(k, new THREE.BufferAttribute(f, n)); }
    g.applyMatrix4(q.matrixWorld); const P = g.attributes.position, I = g.index; leather = q.material.map; ORDER.forEach((who, k) => { const J = []; for (let i = 0; i < I.count; i += 3) if (Math.round(P.getX(I.getX(i)) / 2) === k) J.push(I.getX(i), I.getX(i + 1), I.getX(i + 2)); if (J.length) { const h = g.clone(); h.setIndex(J); h.translate(-2 * k, 0, 0); cut[who] = h; } }); });
  await kit.breathe(); const feet = []; for (const who of SHOES) { const g = cut[who] ?? plain(who), mat = cut[who] ? new THREE.MeshStandardMaterial({ map: leather, envMap: mirror, color: new THREE.Color(...{ qanun: [1.65, 1.16, .54], violin: [1.15, 1.12, 1.05], oud: [1.55, 1.38, 1.25] }[who]), roughness: { qanun: .36, violin: .24, oud: .5 }[who], metalness: { qanun: .6, violin: 0, oud: 0 }[who], side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, metalness: 0, side: THREE.DoubleSide }); for (let f = 0; f < 2; f++) { const m = new THREE.Mesh(g, mat); m.rotation.order = 'YXZ'; m.frustumCulled = false; m.layers.enable(1); world.add(m); feet.push({ who, f, m, o: {} }); } }

  // sunflower seed shells: every deep stroke of the drum shakes them off the floor, and they come down somewhere else
  const rnd = kit.random(21), hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }, SHELLS = 110;
  const shell = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4).scale(.055, .022, .11), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .9 }), SHELLS), spots = Array.from({ length: SHELLS }, () => { let x = mix(-3, 12, rnd()), z = mix(-2.6, 10.5, rnd() ** .8); if (z > 7 && (x > 9 || (x > 4 && x < 8))) z -= 7; return [x, z, rnd(), rnd()]; }); shell.frustumCulled = false; world.add(shell);
  spots.forEach((s, i) => shell.setColorAt(i, new THREE.Color(s[2] > .45 ? 0x15120f : 0xb9a67e)));
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
  function shells(t) {
    const h = N.last('frame-drum-dum', t), n = h ? h.i + 1 : 0, age = h ? t - h.t : 9;
    for (let i = 0; i < SHELLS; i++) { const [x, z, a, b] = spots[i], v0 = h ? h.v * (1.1 + 4.2 * a * a) : 0, fl = 2 * v0 / 16, u = clamp(age / Math.max(.01, fl)), at0 = (k, c) => (hash(i + c, k) - .5), dx = mix(at0(n - 1, 1), at0(n, 1), u) * .5, dz = mix(at0(n - 1, 7), at0(n, 7), u) * .5;
      _p.set(x + dx, .03 + (u < 1 ? v0 * age - 8 * age * age : 0), -(z + dz)); _e.set(u < 1 ? u * 6.28 * Math.round(1 + 2 * a) : 0, mix(at0(n - 1, 3), at0(n, 3), u) * 6.28, u < 1 ? (1 - u) * u * 5 * b : 0); _m.compose(_p, _q.setFromEuler(_e), _s); shell.setMatrixAt(i, _m); }
    shell.instanceMatrix.needsUpdate = true;
  }

  // shadows: the same shoes pressed flat onto the stone under them, seen from the light
  const shade = (chan) => new THREE.ShaderMaterial({ uniforms: { L: { value: new THREE.Vector4() }, k: { value: 1 } }, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquationAlpha: THREE.MaxEquation, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: `uniform vec4 L; void main(){ vec4 c = modelMatrix * vec4(0., 0., 0., 1.); float py = 0.; ${STAIR.map((x, i) => `if (c.x > ${x.toFixed(2)}) py = ${RISE[i].toFixed(2)};`).join(' ')} vec3 w = (modelMatrix * vec4(position, 1.)).xyz; w.y = max(w.y, py); vec3 r = L.w > .5 ? w - L.xyz : -L.xyz; w += r * (w.y - py) / max(.05, -r.y); w.y = py; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
    fragmentShader: `uniform float k; void main(){ gl_FragColor = ${chan === 'r' ? 'vec4(k, 0., 0., 0.)' : 'vec4(0., 0., k, 0.)'}; }` });
  const shR = shade('r'), shB = shade('b');
  // flat things on the floor: wet footprints (G) and the light in the crack between two stones (A)
  const flat = new THREE.Scene(), addMax = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquationAlpha: THREE.MaxEquation, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide };
  const pg = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), prints = [], cracks = [];
  const printShape = `float e(vec2 p, vec2 c, vec2 r){ p = (p - c) / r; return 1. - dot(p, p); } float foot(vec2 p){ float a = max(e(p, vec2(.01, -.33), vec2(.16, .15)), e(p, vec2(.02, .15), vec2(.23, .17))); a = max(a, e(p, vec2(.09, -.08), vec2(.12, .27))); a = max(a, e(p, vec2(-.16, .40), vec2(.085, .085))); a = max(a, e(p, vec2(-.03, .425), vec2(.06, .065))); a = max(a, e(p, vec2(.07, .405), vec2(.052, .058))); a = max(a, e(p, vec2(.155, .37), vec2(.047, .052))); return max(a, e(p, vec2(.225, .32), vec2(.04, .046))); }`;
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(pg, new THREE.ShaderMaterial({ ...addMax, uniforms: { k: { value: 0 }, s: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 v; uniform float k, s; ${printShape} void main(){ vec2 p = v; p.x *= s; float a = smoothstep((1. - k) * .7, .35 + (1. - k) * .7, foot(p)); gl_FragColor = vec4(0., a * min(1., k * 2.), 0., 0.); }` })); m.frustumCulled = false; flat.add(m); prints.push(m); }
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(pg, new THREE.ShaderMaterial({ ...addMax, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 v; uniform float k; void main(){ float a = exp(-v.x * v.x * 500.) + .30 * exp(-v.x * v.x * 34.); a *= smoothstep(.5, .15, abs(v.y)); gl_FragColor = vec4(0., 0., 0., a * k); }` })); m.frustumCulled = false; flat.add(m); cracks.push(m); }

  // ---------------------------------------------------------------- the gate, and what is behind it while we arrive
  const gate = new THREE.Group(); gate.position.set(-2.1, .06, -6.7); const gateT = await kit.texture('gate.webp'), wood = new THREE.MeshStandardMaterial({ map: gateT, roughness: .85, envMap: mirror, envMapIntensity: .15 }), edge = new THREE.MeshStandardMaterial({ color: 0x552316, roughness: .9, emissive: 0x240c07 }), leaf = new THREE.Mesh(new THREE.BoxGeometry(7.2, 8.0, .3), [edge, edge, edge, edge, wood, wood]); leaf.position.set(-3.6, 4.0, 0); gate.add(leaf); world.add(gate);
  const lampT = await kit.texture('lamp.webp'), hang = new THREE.Group(), tin = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.2), new THREE.MeshBasicMaterial({ map: lampT, transparent: true, depthWrite: false })), offU = { value: 0 }; tin.material.onBeforeCompile = (h) => { h.uniforms.off = offU; h.fragmentShader = 'uniform float off;\n' + h.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, min(diffuseColor.rgb, vec3(.16, .15, .13)), off);'); }; tin.position.y = -.6; tin.scale.setScalar(1.7); tin.position.y *= 1.7;
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; uniform float k; void main(){ float r = length(v); gl_FragColor = vec4(vec3(1., .62, .25) * k * (.10 * exp(-r * r * 9.) + .5 * exp(-r * r * 120.)) * smoothstep(1., .6, r), 1.); }' })); halo.position.set(0, -1.55, .1);
  const cable = new THREE.Mesh(new THREE.BoxGeometry(.05, 9, .05), new THREE.MeshBasicMaterial({ color: 0x0a0808 })); cable.position.y = 4.4; hang.add(cable, tin, halo); world.add(hang);
  // the house keys on their nail in the gatepost: they shake with every jingle of the riq
  const keyT = await kit.texture('keys.webp'), keys = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.12, 10, 10).translate(0, -.98, 0), new THREE.MeshBasicMaterial({ map: keyT, transparent: true, depthWrite: false, alphaTest: .02 })), keyU = { value: new THREE.Vector3() }; keys.position.set(-1.72, 4.9, -6.55); keys.frustumCulled = false; world.add(keys);
  keys.material.onBeforeCompile = (h) => { h.uniforms.shake = keyU; h.vertexShader = 'uniform vec3 shake;\n' + h.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position; float kd = clamp((-.35 - position.y) / 1.5, 0., 1.); transformed.x += kd * (shake.x + shake.y * sin(position.x * 9. + shake.z)); transformed.y += kd * abs(shake.y) * .5 * sin(position.x * 14. + shake.z * 1.3);'); };
  const old = kit.before(), oldPlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: old.texture, toneMapped: false })); oldPlane.frustumCulled = false; world.add(oldPlane);

  // ---------------------------------------------------------------- the words the lamp throws on the wall
  function lay(l, tall) {                                                           // draws one line, gives every word its box. Boxes: first the Arabic words, then the English, piece by piece
    const key = `${l.text} ${tall}`; if (shown === key) return; shown = key; const W = wc.width, H = wc.height, g = wg; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
    for (const b of U.box.value) b.set(0, 0, 0, 0); const ar = l.words.map((w) => w.word); let k = 0;
    const put = (list, y, px, font, rtl, top, bottom) => { g.font = `${px}px ${font}`; g.direction = rtl ? 'rtl' : 'ltr'; const sp = g.measureText(' ').width * (rtl ? 1.1 : 1), ws = list.map((w) => g.measureText(w).width), all = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1), f = Math.min(1, W * .97 / all); g.save(); g.translate(W / 2, y); g.scale(f, f); let x = -all / 2; const order = rtl ? [...list.keys()].reverse() : [...list.keys()]; g.textAlign = 'left';
      for (const i of order) { g.fillText(list[i], x, 0); const a = (W / 2 + (x - sp * .5) * f) / W, b = (W / 2 + (x + ws[i] + sp * .5) * f) / W; U.box.value[k + i].set(a, b, 1 - bottom, 1 - top); x += ws[i] + sp; } g.restore(); k += list.length; };
    const en = l.en.split(/(?<=[.,]) (?:– )?/), split = EN[l.text] ?? [l.en];
    if (!tall) { put(ar, H * .555, 214, 'Tin', true, 0, .74); lay.en = k; put(split, H * .93, 88, 'TinL', false, .74, 1); }
    else { const two = ar.length > 2, c = two ? 2 : ar.length; put(ar.slice(0, c), H * .285, 178, 'Tin', true, 0, two ? .385 : .66); if (two) put(ar.slice(c), H * .605, 178, 'Tin', true, .385, .70); lay.en = k; put(split.slice(0, 1), H * .81, 98, 'TinL', false, .70, .85); if (split.length > 1) put(split.slice(1), H * .965, 98, 'TinL', false, .85, 1); }
    words.needsUpdate = true;
  }
  const EN = { 'بعد بكّير، يلّا': ["It's still early.", "Come on, let's go."], 'بعد بكّير، والليل طويل': ["It's still early,", 'and the night is long.'], 'بعد بكّير، خلّيك': ["It's still early.", 'Stay.'], 'يلّا، يلّا': ["Let's go,", "let's go"], 'يلّا': ["Let's go"] };
  function wordsAt(t, lt) {
    const lev = U.lev.value; lev.fill(0); const nx = N.lines.find((m) => m.words[0][0] > t), cur = N.line(t, 1.2), l = nx && nx.words[0][0] - t < .5 && !(cur && t < cur.to && cur.text.startsWith('يلّا')) ? N.line(nx.words[0][0] + .01, 0) : cur;
    if (l) {
      lay(l, isTall()); const a = N.lines[l.i - 1], n = N.lines[l.i + 1], dance = l.text === 'يلّا، يلّا' || l.text === 'يلّا', on0 = dance && a && a.text.startsWith('يلّا') && l.from - a.words.at(-1)[1] < .1, on1 = dance && n && n.text.startsWith('يلّا') && n.words[0][0] - l.to < .1, end = n ? Math.min(l.to + 1.1, n.words[0][0] - .5) : song.duration + 1;
      const vis = (on0 ? 1 : ramp(t, l.from - .5, l.from - .1)) * (on1 ? 1 : 1 - ramp(t, Math.max(l.to - .1, end - .35), Math.max(l.to + .02, end))), two = l.words.length === 2, piece = [];
      l.words.forEach((w, i) => { const age = t - w.from, b = vis * (dance ? .22 + (age >= 0 ? 1.5 * Math.exp(-age * 2.6) : 0) + (on0 && age < 0 ? .5 * Math.exp(-(age + .93) * 2.6) : 0) : age >= 0 ? .95 + .9 * Math.exp(-age * 3) : .2); lev[i] = b; const j = two || l.words.length === 1 ? i : i < 2 ? 0 : 1; if (piece[j] === undefined || i === 0) { piece[j] = b; lev[lay.en + j] = b; } });
    }
    let dim = 0; for (const m of N.lines) { const a = m.words[0][0], b = m.words.at(-1)[1]; dim = Math.max(dim, ramp(t, a - .9, a - .3) * (1 - ramp(t, b + 1.0, b + 1.8))); }
    U.dim.value = dim * mix(1, .8, lt.dawn); U.tin.value = mix(.35, 1, dim); const c = U.tint.value, sun = lt.moon > .5 ? 0 : (1 - Math.min(1, lt.lamp)) * ramp(t, 207, 215); c.setRGB(1.05, .78, .38).multiplyScalar(lt.lamp); c.r += .42 * lt.moon + 1.5 * sun; c.g += .62 * lt.moon + 1.08 * sun; c.b += 1.0 * lt.moon + .52 * sun; U.sun.value = lt.dawn;
  }

  // ---------------------------------------------------------------- the window onto the painted courtyard, in its pixels: [left, top, width, height]
  function frame(t, sf, inside) {
    const w = size.w, h = size.h, tall = isTall(), unit = GEO.F / 26, foot = px(0, 0, LANE.ney - 1.45)[1] + 2; let s, x;
    if (tall) { s = Math.max(w / 600, sf.h / (foot - 2)); x = look(camT, t); } else { x = look(camX, t); s = Math.max(sf.w / (look(camR, t) * unit), w / GEO.W); }
    const cx = px(x, 0, 2)[0], W = w / s, H = h / s, l = clamp(cx - (sf.x + sf.w / 2) / s, 0, GEO.W - W), top = Math.max(foot - (sf.y + sf.h) / s, 0); return [l, top, W, H];
  }
  function lens(v) { const sx = size.w / v[2], sy = size.h / v[3], w = size.w, h = size.h, F = GEO.F, m = cam.projectionMatrix, n = 2, f = 90; m.set(2 * sx * F / w, 0, -(2 * sx / w * (GEO.U0 - v[0]) - 1), 0, 0, 2 * sy * F / h, -(1 - 2 * sy / h * (GEO.R0 - v[1])), 0, 0, 0, -(f + n) / (f - n), -2 * f * n / (f - n), 0, 0, -1, 0); cam.projectionMatrixInverse.copy(m).invert(); U.view.value.set(v[0], v[1], v[2], v[3]); }


  const _c = new THREE.Color(), o = {}, black = new THREE.Color(0, 0, 0);
  function draw(f) {
    const t = clamp(f.t, 0, song.duration), lt = light(t), sw = swing(t), e = f.enter; let v = frame(t, f.safe, f.inside);
    // arrival
    const V0 = (() => { const a = px(-9.1, 7.9, 6.7), b = px(-2.65, .3, 6.7), asp = size.w / size.h, W = Math.min(b[0] - a[0], (b[1] - a[1]) * asp), H = W / asp; return [(a[0] + b[0]) / 2 - W / 2, (a[1] + b[1]) / 2 - H / 2, W, H]; })();
    let th = 0; const knock = N.hit('frame-drum-dum', t, .16), last = N.last('frame-drum-dum', t);
    if (last) th = .10 * last.v * Math.exp(-last.age * 3.2) * Math.sin(last.age * 17);
    if (e < 1) { const p = clamp((e - .04) / .30), g = Math.pow(p, 1.5); th += (1 - g) * 1.86 + (p > 0 && p < 1 ? .06 * knock : 0); const u = ease((e - .37) / .22), W = V0[2] * Math.pow(v[2] / V0[2], u), k = (W - V0[2]) / (v[2] - V0[2]); v = [mix(V0[0], v[0], k), mix(V0[1], v[1], k), W, mix(V0[3], v[3], k)]; }
    gate.rotation.y = th; oldPlane.visible = e < .6; if (oldPlane.visible) { const d = 6.95 - GEO.CZ, k = d / GEO.F; oldPlane.scale.set(V0[2] * k * 1.002, V0[3] * k * 1.002, 1); oldPlane.position.set(GEO.CX + (V0[0] + V0[2] / 2 - GEO.U0) * k, GEO.CY - (V0[1] + V0[3] / 2 - GEO.R0) * k, -6.95); }
    lens(v); wordsAt(t, lt); U.lum.value.set(lt.lamp, lt.moon, lt.dawn, 0); U.sway.value.set(sw * 2, Math.sin(t * .9) * .5);
    // lights
    const lx = LAMP[0] + sw * 6, ly = LAMP[1], lz = LAMP[2] + 1.5 * Math.sin(t * .9) * .3; U.lampAt.value.set(lx, ly, lz); lampLight.position.set(lx, ly + 1, -lz); lampLight.intensity = 34 * lt.lamp; sky.color.setRGB(mix(1, .36, lt.moon), mix(.85, .56, lt.moon), mix(.7, 1.1, Math.max(lt.moon, lt.dawn * .6))); sky.intensity = .55 + .5 * lt.moon + 1.5 * lt.dawn; sunL.intensity = 1.6 * lt.moon + 3 * lt.dawn; sunL.color.setRGB(mix(.45, 1, lt.dawn), mix(.62, .72, lt.dawn), mix(1, .5, lt.dawn));
    const sx = lt.dawn > .01 ? -1 : -.75, sy = lt.dawn > .01 ? .34 : 1.1, sz = .35; sunL.position.set(sx * 20 + 5, sy * 20, sz * 20);
    // shoes
    for (const q of feet) { const ok = pose(q.who, t, q.f, q.o); q.m.visible = ok && e > .345; if (!ok) continue; const s = LONG[q.who], a = q.o, up = a.pitch > 0 ? Math.sin(a.pitch) * .38 * s : Math.sin(-a.pitch) * .62 * s; q.m.position.set(a.x, a.y + up, -a.z); q.m.rotation.set(a.pitch, a.yaw, 0); q.m.scale.set((q.f ? -1 : 1) * s, s, s); }
    for (const q of feet) q.m.material.envMapIntensity = 0.9 * lt.lamp + .22 * lt.moon + 1.1 * lt.dawn;
    hang.position.set(LAMP[0] + sw * 1.2, LAMP[1] + 1.9, -LAMP[2]); hang.rotation.z = -sw * .9; offU.value = 1 - Math.min(1, lt.lamp); tin.material.color.setRGB(1, 1, 1).multiplyScalar(mix(.35 + 1.4 * lt.dawn, 1, Math.min(1, lt.lamp))); halo.material.uniforms.k.value = lt.lamp * (.75 + 1.3 * drone(t)); halo.visible = lt.lamp > .01;
    shells(t); shell.visible = keys.visible = hang.visible = e > .345;                 // until the gate is shut there is only the picture before, and the gate
    { const h = N.last('riq', t), a = h ? h.v * Math.exp(-h.age * 6) : 0; keyU.value.set(.05 * Math.sin(t * 1.9) + .10 * a * Math.sin(t * 23), .16 * a, t * 60); keys.rotation.z = .05 * Math.sin(t * 1.9 + .6) + .10 * a * Math.sin(t * 19); keys.material.color.setRGB(1, 1, 1).multiplyScalar(0).add(_c.setRGB(.62, .54, .42).multiplyScalar(lt.lamp * (1 + 1.6 * a))).add(_c.setRGB(.10, .15, .26).multiplyScalar(lt.moon * (1 + 1.6 * a))).add(_c.setRGB(1, .82, .68).multiplyScalar(lt.dawn)); }
    { const h = N.last('frame-drum-tak', t); U.ring.value.set(h ? h.v * Math.exp(-h.age * 7) : 0, h ? h.age : 0); }
    // what lies on the floor
    const ny = walks.ney.A, i0 = at(ny, t); prints.forEach((m, k) => { const q = ny[i0 - k], age = q ? t - q.t : 99, dry = 1 - age / 4.6 - Math.max(0, k - 2) * .13; m.visible = dry > 0 && q.x > -10; for (let j = 0; j < k && m.visible; j++) { const n = ny[i0 - j]; if (n.side === q.side ? Math.abs(n.x - q.x) < 1.7 : Math.abs(n.x - q.x) < .4 && j < k - 1) m.visible = false; } if (!m.visible) return; stand('ney', q, q.t, o); m.position.set(o.on - .25 * q.side * q.dir, stepY(o.on) + .01, -(depth('ney', o.on) + q.side * .62)); m.rotation.y = q.dir * .78 + Math.PI; m.scale.set(2.7, 1, 2.35); m.material.uniforms.k.value = dry * Math.min(1, .7 + q.v * .5); m.material.uniforms.s.value = q.side; });
    let c = 0; for (const who of ['oud', 'qanun', 'violin', 'ney']) for (const n of N.now(who, t - .0)) { if (c >= 8) break; const xx = (n.pitch - { oud: 50, qanun: 62, violin: 62, ney: 74 }[who]), fr = xx - Math.floor(xx); if (fr < .25 || fr > .72) continue; let x = xx; while (x < -5.6) x += 12; const m = cracks[c++], ln = Math.floor(x) + .5; m.visible = true; m.position.set(ln, Math.min(stepY(ln - .1), stepY(ln + .1)) + .01, -depth(who, ln)); m.scale.set(1.6, 1, ln > 13 ? 3.6 : 5); m.material.uniforms.k.value = n.v * ramp(n.age, 0, .06) * mix(1, .55, ramp(n.age, .1, 1.2)) * (1 - ramp(n.age, n.d - .25, n.d)); }
    for (; c < 8; c++) cracks[c].visible = false;
    // draw
    renderer.setRenderTarget(rt); renderer.setClearColor(black, 0); renderer.autoClear = true; renderer.clear(); renderer.autoClear = false; renderer.render(flat, cam); cam.layers.set(1);
    if (lt.lamp > .02) { shR.uniforms.L.value.set(lx, ly + 1.5, -lz, 1); shR.uniforms.k.value = 1; world.overrideMaterial = shR; renderer.render(world, cam); }
    if (lt.moon + lt.dawn > .02) { shB.uniforms.L.value.set(sx, sy, sz, 0); shB.uniforms.k.value = Math.min(1, lt.moon + lt.dawn); world.overrideMaterial = shB; renderer.render(world, cam); }
    world.overrideMaterial = null; cam.layers.set(0); renderer.setRenderTarget(null); renderer.clear(); renderer.render(back, cam); renderer.render(world, cam);
  }
  await kit.warm(renderer, world, cam); await kit.warm(renderer, back, cam);
  return { draw, size: fit, end() { rt.dispose(); } };
}
