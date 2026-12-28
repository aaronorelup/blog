// The Second Orchestra, seen by a frog: only what moves can be seen. README.md says how it is made; SCENE.md explains the kit.
export const arrives = 'own';
const PEN = [.80, .86, .78], AMBER = [1.16, 1.03, .84], COLD = [.95, 1.06, .92];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

export default async function scene({ root, kit, size, safe, song, signal }) {
  const N = await kit.notes(), { THREE, renderer } = await kit.three({ alpha: false });
  const S = {}; for (const n of ['people', 'things', 'far']) S[n] = await kit.sheet(n);
  const HAS = (n) => Object.values(S).some((q) => { try { return !!q.at(n); } catch { return false; } });
  const before = kit.before(), final = await kit.texture('final.webp');
  renderer.autoClear = false; renderer.sortObjects = false; THREE.ColorManagement.enabled = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  before.texture.colorSpace = THREE.NoColorSpace;   // the paintings stay as the kit loads them (decoded, so darker and harder: all tones here are set for that)

  // ================================================================ the notes, as movements
  const L = (p) => N.parts[p] ?? [], merge = (...ps) => ps.flatMap((p) => L(p)).sort((a, b) => a[0] - b[0]);
  const upTo = (A, t) => { let a = 0, b = A.length; while (a < b) { const m = (a + b) >> 1; if (A[m][0] <= t) a = m + 1; else b = m; } return a; };      // how many have come
  // how much something moves because of these notes: strong at the stroke, gone soon after; and a little before it, when the arm goes up
  const moves = (A, t, fall = .3, rise = .1) => { let i = upTo(A, t), e = 0; const n = A[i]; if (n) e += n[3] * Math.exp((t - n[0]) / rise) * .8; for (let k = 0; k < 14 && --i >= 0; k++) { const x = (t - A[i][0]) / (fall * (1 + 1.3 * Math.min(1.6, A[i][1]))); if (t - A[i][0] > 6) break; e += A[i][3] * Math.exp(-x); } return 1 - Math.exp(-2.9 * e); };
  const hit = (A, t, fall) => { const i = upTo(A, t) - 1; return i < 0 ? 0 : A[i][3] * Math.exp((A[i][0] - t) / fall); };
  const M = N.sections.find((s) => s[1] === 'p1')[0], at = (name) => N.sections.find((s) => s[1] === name)[0], LAST = at('last'), CODA = at('coda');
  const gongs = L('gong'), beat = 60 / 137;

  // how far away the orchestra sits. It comes closer whenever nobody can see it: in the holes, and in the noise of the gong
  const WAY = [[0, 7.7], [at('c1'), 7.2], [at('c2'), 6.8], [at('c3'), 6.4], [at('c3') + 2.1, 6.05], [at('c4'), 5.8], [at('c5'), 5.55], [at('c5') + 3.9, 5.25], [at('c6'), 5.05], [at('c7'), 4.85], [at('c8'), 4.65], [at('c8') + 5.2, 4.4], [at('c9'), 4.2], [at('c10'), 4.0], [at('c11'), 3.8], [at('c12'), 3.62], [at('c12') + 6.55, 3.45], [at('c13'), 3.32], [at('c13') + 6.1, 3.15], [at('c14'), 3.0], [M + 1.2, 2.9], [at('p2') + .8, 6.0], [at('p3') + .3, 5.6], [at('p4') + .3, 4.9], [at('p5') + .3, 4.2], [CODA + .3, 2.9]];
  const way = (t) => { let i = 0; while (i + 1 < WAY.length && WAY[i + 1][0] <= t) i++; return i ? mix(WAY[i - 1][1], WAY[i][1], ease((t - WAY[i][0]) / .45)) : WAY[0][1]; };
  // a gong shakes everything, and what is shaken can be seen for a moment, even what holds still
  const SHAKE = gongs.map((g) => [g[0], Math.abs(g[0] - M) < .1 ? [1, .55] : Math.abs(g[0] - LAST) < .1 ? [0, 1] : g[0] < 30 ? [.95, .8] : [.42 * g[3], .3]]).concat(L('ugal').filter((n) => n[0] > 22 && n[0] < 33.4 && n[3] > .75).filter((n, i, A) => { let k = 0, was = -9; for (; k <= i; k++) if (A[k][0] - was > .45) was = A[k][0]; return was === n[0]; }).map((n) => [n[0], [.62 * n[3], .16 + .3 * n[1]]])).sort((a, b) => a[0] - b[0]);
  const shake = (t) => { let e = 0; for (const [a, [v, f]] of SHAKE) if (t >= a && t < a + 6 * f) e = Math.max(e, v * Math.exp(-(t - a) / f) * clamp((t - a) / .03)); return e; };
  const finale = (t) => t < LAST ? 0 : ease((t - LAST) / .12) * (1 - ease((t - LAST - 4.2) / 4.6)) * (.9 + .1 * Math.cos((t - LAST) * 2 * Math.PI * 2.1) * Math.exp(-(t - LAST) / 3));

  // ================================================================ hands
  // a track is a list of [second, x, y, strength]; hand() is where that hand is now, and how much it moves
  const hand = (A, t, lift) => {
    const n = upTo(A, t), a = A[n - 1], b = A[n]; if (!a && !b) return null;
    const da = a ? t - a[0] : 9, db = b ? b[0] - t : 9, all = da + db; let x, y, up;
    if (a && b && all < .7) { const u = ease(da / all * 1.1); x = mix(a[1], b[1], u); y = mix(a[2], b[2], u); up = Math.sin(Math.PI * da / all) * Math.min(1, all / .3); }
    else { const u = b ? ease((.42 - db) / .3) : 0, p = a ?? b, q = b ?? a; x = mix(p[1], q[1], a ? u : 1); y = mix(p[2], q[2], a ? u : 1); up = (a ? .4 * ease(da / .14) * (1 - u) : .4 * (1 - u)) + (b ? Math.sin(Math.PI * clamp((.42 - db) / .42)) : 0); }
    const v = (a ? a[3] * Math.exp(-da / .22) : 0) + (b ? b[3] * Math.exp(-Math.max(0, db - .05) / .1) : 0); return { x, y: y + up * lift, vis: 1 - Math.exp(-2.6 * v), up };
  };
  const PITCH = (p) => [...new Set(L(p).map((n) => n[2]))].sort((a, b) => a - b), keyOf = (p) => { const Q = PITCH(p); return (n) => Q.indexOf(n[2]); };
  // where the keys lie on the painted instrument, 0..1 of its width and height (from below)
  const G = S.things.at('gangsa'), KEYS = Array.from({ length: 10 }, (_, k) => ({ x: (53 + k * 66) / 700, y: 1 - (86 + k * 2) / 330, h: (160 - k * 4) / 330, w: 58 / 700 }));

  // ================================================================ who sits where: metres from the middle, height of the floor, metres behind the front row
  // the painted people: how tall the piece is and how high above the floor it begins (some are cut out of the last picture, only head and shoulders)
  const FACE = { ugal: [.90, .10], asker: [.96, .04], fat: [.86, .05], girl: [.74, .02], drummer: [.88, .0], lanang: [.88, .0], 'sis-a': [.78, .20], 'sis-b': [.72, .26], boy: [.76, .20], elder: [.64, .30], uncle: [.80, .0], niece: [.52, .40], kid: [.50, .42], cousin: [.52, .36], aunt: [.48, .38], bowl: [.66, .28], young: [.44, .42], twin: [.92, .04] };
  const P = [], who = (o) => { P.push(o); return o; };
  const bronze = (part, face, x, y, z, o = {}) => {                    // somebody behind a row of keys
    const k = keyOf(part), W = o.w ?? 1.25, H = W * G.h / G.w, notes = L(part), flip = o.flip ?? false, low = PITCH(part).length < 10 ? Math.floor((10 - PITCH(part).length) / 2) : 0, kx = (i) => (KEYS[i].x - .5) * W * (flip ? -1 : 1), ky = (i) => KEYS[i].y * H;
    const key = notes.map((n) => k(n) + low); return who({ kind: 'bronze', part, notes, key, face, x, y, z, W, H, kx, ky, flip, right: notes.map((n, i) => [n[0], kx(key[i]), ky(key[i]), n[3]]), left: notes.map((n, i) => [n[0] + n[1], kx(key[i]), ky(key[i]) - .02, n[3] * .5]).sort((a, b) => a[0] - b[0]) });
  };
  // back row first: whoever sits in front is drawn later
  bronze('jegogan', 'bowl', -2.35, 1.62, 1.9, { w: 1.5, flip: true }); bronze('penyacah', 'twin', 2.35, 1.62, 1.9, { w: 1.3 });
  bronze('calung', 'aunt', -3.45, .98, 1.1, { w: 1.25 });
  who({ kind: 'gongs', face: 'uncle', x: 3.55, y: .80, z: 1.1, notes: merge('kempur_klentong/kempur', 'kempur_klentong/klentong'), two: [L('kempur_klentong/kempur'), L('kempur_klentong/klentong')] });
  const POT = 'e2 u2 a2 i3 o3 e3 u3 a3 i4 o4 e4 u4'.split(' '), pots = PITCH('reyong'), potX = (i) => (i - 5.5) * .285;
  const potHits = POT.map((_, i) => merge('reyong', 'reyong/rim').filter((n) => pots.indexOf(n[2]) === i || (pots.indexOf(n[2]) < 0 && i > 9)));
  for (let q = 0; q < 4; q++) {                                         // four people, three pots each, two sticks each
    const mine = [0, 1, 2].flatMap((j) => potHits[q * 3 + j].map((n) => [n[0], potX(q * 3 + j), .22, n[3]])).sort((a, b) => a[0] - b[0] || a[1] - b[1]), two = [[], []];
    for (const n of mine) { const [l, r] = two.map((h) => h.at(-1)?.[0] ?? -9), s = Math.abs(l - r) < .02 ? 0 : l < r ? 0 : 1; two[s].push(n); }
    who({ kind: 'reyong', face: ['asker', 'kid', 'young', 'cousin'][q], x: potX(q * 3 + 1), y: 1.55, z: 1.5, notes: mine, two, first: q * 3, flip: q % 2 === 1 });
  }
  bronze('kantilan_polos', 'boy', -.72, .86, .8, { w: .98 }); bronze('kantilan_sangsih', 'niece', .72, .86, .8, { w: .98, flip: true });
  bronze('pemade_polos', 'sis-a', -1.98, .86, .7); bronze('pemade_sangsih', 'sis-b', 1.98, .86, .7, { flip: true });
  who({ kind: 'beat', face: 'fat', x: -1.66, y: .40, z: .35, notes: L('kempli') });
  who({ kind: 'cymbals', face: 'girl', x: 1.66, y: .44, z: .35, notes: merge('cengceng/tick', 'cengceng/hit', 'cengceng/open', 'cengceng/choke') });
  who({ kind: 'drum', face: 'drummer', x: -.98, y: .16, z: 0, a: merge('kendang_wadon/D', 'kendang_wadon/d'), b: L('kendang_wadon/k') });
  who({ kind: 'drum', face: HAS('lanang') ? 'lanang' : 'drummer', x: .98, y: .16, z: 0, flip: !HAS('lanang'), a: merge('kendang_lanang/T', 'kendang_lanang/t'), b: L('kendang_lanang/p') });
  bronze('ugal', 'ugal', 0, .16, -.05, { w: 1.2 });
  const LEADER = P.find((p) => p.part === 'ugal'), POLOS = P.find((p) => p.part === 'pemade_polos'), ASKER = P.find((p) => p.face === 'asker'); for (const p of P) if (p.kind === 'drum') p.notes = [...p.a, ...p.b].sort((a, b) => a[0] - b[0]);
  const everybody = merge('pemade_polos', 'pemade_sangsih', 'reyong', 'cengceng/hit', 'kendang_wadon/D');

  // ================================================================ the first orchestra: the frogs. x, distance, width in metres
  const SMALL = HAS('paddy-sac') ? 'paddy' : 'kaloula', call = (n) => [n[0], n[1], n[2], n[3]], F = [
    { is: 'toad', x: -.70, d: 4.3, w: .55, notes: L('frogs_hook/E').map(call) },
    { is: 'toad', x: 1.0, d: 3.7, w: .62, flip: true, notes: L('frogs_hook/U').map(call) },
    { is: SMALL, x: -.36, d: 2.65, w: .37, flip: true, notes: L('frogs_pair/a').map(call), sac: 1.1 },
    { is: SMALL, x: .36, d: 2.65, w: .37, notes: L('frogs_pair/b').map(call), sac: 1.1 },
    { is: 'toad', x: -1.46, d: 2.05, w: 1.02, notes: L('frogs_hook/O').map(call), sac: 1.1 },
    { is: 'kaloula', x: 1.50, d: 2.0, w: .88, notes: merge('frogs_gong', 'frogs_pair/bark').map(call), sac: 1.12, slow: true }];
  // the throat: where it hangs on the body (0..1 of it), where it is held itself, and how wide it is when it is full, against the body; look: which way the painting faces
  const SAC = { toad: { look: 1, at: [.892, .735], hold: [.27, .72], w: .418 }, kaloula: { look: -1, at: [.197, .711], hold: [.70, .82], w: .646 }, paddy: { look: -1, at: [.186, .778], hold: [.58, .816], w: .514 } };
  const strays = L('frogs_strays'), rnd = kit.random(20), STR = strays.map(() => Math.floor(rnd() * 7)), PLACE = Array.from({ length: 7 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (1.2 + 3.4 * rnd()), d: 4.2 + 5 * rnd(), w: .26 + .12 * rnd() }));
  const throat = (A, t, slow) => { let i = upTo(A, t), e = 0; const up = slow ? .16 : .07, down = slow ? .55 : .2, n = A[i]; if (n && n[0] - t < up) e += n[3] * ease(1 - (n[0] - t) / up); for (let k = 0; k < 5 && --i >= 0; k++) { const x = t - A[i][0]; if (x > 5 * down) break; e += A[i][3] * Math.exp(-Math.pow(x / down, 1.6)); } return 1 - Math.exp(-1.7 * e); };
  // rings: [second, x, distance, strength, how far it runs, speed]
  const rings = []; for (const f of F) for (const n of f.notes) rings.push([n[0], f.x + SAC[f.is].look * (f.flip ? -1 : 1) * f.w * .3, f.d - .06, n[3] * (f.slow ? 1 : .6), f.slow ? 3.4 : 1.1 * f.w + .5, f.slow ? 1.1 : .8]);
  rings.push([M, 0, 3, 1.5, 7, 1.25], [M + .22, 0, 3, 1.1, 7, 1.25], [M + .5, 0, 3, .8, 7, 1.25], [LAST, 0, 3, 1.2, 7, 1.2], [LAST + .25, 0, 3, .9, 7, 1.2]); rings.sort((a, b) => a[0] - b[0]);

  // rain: how many of the drops thrown for the whole song fall now; then the single drops from the roof, each where you hear it
  const RATE = 70, drops = Array.from({ length: Math.ceil(N.length * RATE) }, (_, i) => { const d = 1.25 + 9 * Math.pow(rnd(), 1.7); return [i / RATE + rnd() / RATE, (rnd() - .5) * 2.6 * d, d, rnd()]; });
  const wet = (t) => { const K = [[0, .95], [3, .85], [9, .5], [15, .2], [22, .02], [1e9, .02]]; let i = 0; while (K[i + 1][0] < t) i++; return mix(K[i][1], K[i + 1][1], (t - K[i][0]) / (K[i + 1][0] - K[i][0])); };
  const drips = L('weather').filter((n) => n[0] > 12).map((n) => { const d = 1.4 + 5 * Math.pow(rnd(), 1.6); return [n[0], (rnd() - .5) * 2.2 * d, d, n[3]]; });
  const RICE = Array.from({ length: 46 }, (_, i) => { const d = i < 9 ? 1.0 + .3 * rnd() : 2.4 + 7 * Math.pow(rnd(), 1.3), side = i % 2 ? 1 : -1; return { x: side * d * (i < 9 ? .92 + .3 * rnd() : .28 + .8 * rnd()), d, h: i < 9 ? .5 + .25 * rnd() : .42 + .2 * rnd(), flip: rnd() > .5, p: rnd() * 7, on: i }; }).sort((a, b) => b.d - a.d);
  const twitch = drips.map((_, i) => Math.floor(rnd() * RICE.length)), DOTS = Array.from({ length: 90 }, () => { const d = 6 + 26 * rnd(); return { x: (rnd() - .5) * 2.3 * d, d, p: rnd() * 9, q: 1.4 + 2.2 * rnd() }; });

  // ================================================================ one kind of thing: a flat piece somewhere in the room
  const U = { uView: { value: new THREE.Vector4() }, uEye: { value: new THREE.Vector4() }, uWin: { value: new THREE.Vector2() }, uT: { value: 0 }, uShore: { value: 0 }, uK: { value: 1 }, uAll: { value: 1 }, uA: { value: S.people.texture }, uB: { value: S.things.texture }, uC: { value: S.far.texture }, uD: { value: final } };
  const NOISE = `float h1(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
    float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }`;
  const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 aPos; attribute vec2 aSize; attribute vec4 aUv, aRot, aCol, aFx; varying vec2 vQ, vUv; varying vec4 vCol, vFx, vBox; uniform vec4 uView, uEye; uniform vec2 uWin;
      void main(){ vQ = position.xy; vCol = aCol; vFx = aFx; vBox = aUv; vUv = aUv.xy + aUv.zw * position.xy; vec3 p = aPos;
        if (aFx.x > 6.5 && aFx.x < 7.5) { gl_Position = vec4(vQ * 2. - 1., 0., 1.); return; }
        if (aFx.x > 7.5 && aFx.x < 8.5) p += vec3(vQ.x * 2. - 1., 0., vQ.y * 2. - 1.) * aSize.x;
        else { vec2 q = (vQ - aRot.yz) * aSize; q.x += aRot.w * q.y; float c = cos(aRot.x), s = sin(aRot.x); p.xy += vec2(c * q.x - s * q.y, s * q.x + c * q.y); }
        p -= vec3(uEye.x, uEye.y, 0.); float c = cos(uEye.z), s = sin(uEye.z); p.xz = vec2(c * p.x - s * p.z, s * p.x + c * p.z);
        float w = max(p.z, -10.); vec2 o = vec2(uView.x * w + uView.z * p.x, uView.y * w - uView.z * p.y);
        gl_Position = vec4(o.x / uWin.x * 2. - w, w - o.y / uWin.y * 2., w - .5, w); }`,
    fragmentShader: `precision highp float; varying vec2 vQ, vUv; varying vec4 vCol, vFx, vBox; uniform sampler2D uA, uB, uC, uD; uniform float uT, uShore, uK, uAll; uniform vec2 uWin; ${NOISE}
      void main(){ float k = vFx.x, vis = vCol.a; vec4 o = vec4(0.);
        if (k < 2.5) {                                                                   // a painted piece. The less it moves, the more ink runs over it: only the brightest strokes are left, then none
          vec2 uv = vUv; if (vFx.y > 0.) uv.x += vBox.z * vFx.y * sin(vQ.y * 34. + uT * 5. + ns(vec2(vQ.y * 9., uT)) * 5.);
          vec4 t = k < .5 ? texture2D(uA, uv) : k < 1.5 ? texture2D(uB, uv) : texture2D(uC, uv); if (t.a < .004) discard;
          float l = clamp(dot(t.rgb, vec3(.3, .59, .11)) * (2.3 + 1.2 * vFx.z), 0., 1.), n = ns(vQ * vec2(23., 31.) + vFx.w * 17.) * .6 + ns(vQ * vec2(71., 93.)) * .4;
          float g = smoothstep(0., .42, vis * 1.5 - (1. - l) * 1.12 + (n - .5) * .3 * (1. - vis));
          o = vec4(mix(vec3(dot(t.rgb, vec3(.3, .59, .11))), t.rgb, .66) * vCol.rgb * g * (1.5 + .9 * vFx.z) , 1.) * t.a; if (vFx.y > 0.) o *= .5 * smoothstep(1., .25, vQ.y); }
        else if (k < 7.5 && k > 6.5) {                                                    // the last picture
          if (vUv.y < 0.) discard; vec3 t = texture2D(uD, vUv).rgb; t = pow(t, vec3(.60)); float l = clamp(dot(t, vec3(.3, .59, .11)) * 1.9, 0., 1.), n = ns(vQ * vec2(61., 37.)) * .6 + ns(vQ * vec2(210., 130.)) * .4;
          float g = smoothstep(0., .42, vis * 1.5 - (1. - l) * 1.12 + (n - .5) * .3 * (1. - vis)); o = vec4(t * g * 1.28, g); }
        else if (k < 3.5) { vec2 q = abs(vQ - .5) * 2.; float b = smoothstep(1., .55, q.x) * smoothstep(1., .7, q.y); o = vec4(vCol.rgb * vis * b * (.55 + .6 * ns(vQ * vec2(9., 40.))), 0.); }   // a key that rings
        else if (k < 4.5) { float r = length(vQ - .5) * 2.; o = vec4(vCol.rgb * vis * pow(max(0., 1. - r), 2.2), 0.); }                         // light
        else if (k < 5.5) { o = vec4(vCol.rgb * vis * smoothstep(0., .5, vQ.y) * smoothstep(1., .6, vQ.y) * smoothstep(.5, .1, abs(vQ.x - .5)), 0.); }      // rain
        else if (k < 8.5 && k > 7.5) { float up = uWin.y - gl_FragCoord.y / uK - uShore; if (up < 0.) discard; vec2 q = vQ * 2. - 1.; float r = length(q), e = vFx.y, w = max(fwidth(r), 1e-4), line = 1. - smoothstep(.5, 1.7, abs(r - e) / w / vFx.z), a = atan(q.y, q.x);        // a ring on the water, one line of the pen
          float r2 = e * vFx.w; line += .5 * (1. - smoothstep(.5, 1.5, abs(r - r2) / w / vFx.z)) * step(.02, r2); float broken = .25 + .75 * smoothstep(.2, .75, ns(vec2(a * 5., e * 5.)) + vis * .25); o = vec4(vCol.rgb * vis * line * broken, 0.); }
        gl_FragColor = o * uAll; }` });
  const quads = (most) => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    const A = {}; for (const [n, k] of [['aPos', 3], ['aSize', 2], ['aUv', 4], ['aRot', 4], ['aCol', 4], ['aFx', 4]]) { A[n] = new THREE.InstancedBufferAttribute(new Float32Array(most * k), k); A[n].setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, A[n]); }
    const m = new THREE.Mesh(g, mat), sc = new THREE.Scene(); m.frustumCulled = false; sc.add(m); let n = 0;
    return { scene: sc, start() { n = 0; }, done() { g.instanceCount = n; for (const a of Object.values(A)) a.needsUpdate = true; },
      put(kind, x, y, d, w, h, col, vis, o = {}) { if (n >= most || (vis < .004 && !o.dark)) return; const i = n++; A.aPos.setXYZ(i, x, y, d); A.aSize.setXY(i, w, h); const u = o.uv; if (u) A.aUv.setXYZW(i, u[0], u[1], u[2], u[3]); else A.aUv.setXYZW(i, 0, 0, 1, 1); A.aRot.setXYZW(i, o.turn ?? 0, o.px ?? .5, o.py ?? 0, o.lean ?? 0); A.aCol.setXYZW(i, col[0], col[1], col[2], vis); A.aFx.setXYZW(i, kind, o.a ?? 0, o.b ?? 0, o.c ?? 0); } };
  };
  const KIND = { people: 0, things: 1, far: 2 }, UV = {}; for (const [s, q] of Object.entries(S)) { const W = q.texture, J = await kit.json(`media/${s}.json`); for (const [n, p] of Object.entries(J.pieces)) UV[n] = { s: KIND[s], w: p[2], h: p[3], uv: [p[0] / J.size[0], 1 - (p[1] + p[3]) / J.size[1], p[2] / J.size[0], p[3] / J.size[1]] }; }
  const piece = (layer, name, x, y, d, tall, col, vis, o = {}) => { const q = UV[name], u = q.uv; layer.put(q.s, x, y, d, tall * q.w / q.h, tall, col, vis, { dark: true, ...o, uv: o.flip ? [u[0] + u[2], o.over ? u[1] + u[3] : u[1], -u[2], o.over ? -u[3] : u[3]] : o.over ? [u[0], u[1] + u[3], u[2], -u[3]] : u }); };

  // ---- the last step: air, water, and what is left of the scene before
  const air = quads(420), water = quads(420), near = quads(260), cam = new THREE.Camera();
  const target = new THREE.WebGLRenderTarget(16, 16, { depthBuffer: false }); target.texture.colorSpace = THREE.NoColorSpace;
  const V = { uAir: { value: target.texture }, uOld: { value: before.texture }, uIn: { value: 1 }, uWin: U.uWin, uView: U.uView, uEye: U.uEye, uT: U.uT, uShore: U.uShore, uWaves: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uOldBox: { value: new THREE.Vector4(1, 1, 0, 0) } };
  const post = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: V, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `precision highp float; varying vec2 vP; uniform sampler2D uAir, uOld; uniform float uIn, uT, uShore; uniform vec2 uWin; uniform vec4 uView, uEye, uOldBox; uniform vec4 uWaves[6]; ${NOISE}
      void main(){ vec2 p = vec2(vP.x, 1. - vP.y) * uWin; vec3 c;
        if (p.y < uShore) c = texture2D(uAir, vP).rgb;
        else { float below = p.y - uView.y, d = uView.z * uEye.y / max(below, 1.), x = (p.x - uView.x) / uView.z * d; vec2 s = vec2(0.);
          s.x += (ns(vec2(x * 2.2 + uT * .25, d * 5. - uT * .5)) - .5) * .9 + (ns(vec2(x * 7., d * 17. + uT * 1.1)) - .5) * .6; s.y = (ns(vec2(x * 1.7, d * 9. + uT * .7)) - .5) * 1.6;
          for (int i = 0; i < 6; i++) { vec4 w = uWaves[i]; if (w.w > .003) { vec2 q = vec2(x, d) - w.xy; float r = length(q) + 1e-3, z = (r - w.z) * 9.; s += q / r * cos(z * 1.7) * exp(-z * z * .22) * w.w * 3.2; } }
          float dy = p.y - uShore; vec2 m = vec2(p.x + s.x * (3. + dy * .07) , uShore - dy * (1. + s.y * .10) - 2.); vec2 a = vec2(m.x / uWin.x, 1. - m.y / uWin.y), up = vec2(0., (2. + dy * .05) / uWin.y);
          c = (texture2D(uAir, a).rgb * .5 + texture2D(uAir, a + up).rgb * .25 + texture2D(uAir, a + up * 2.3).rgb * .25);
          float dash = ns(vec2(x * 3. + uT * .15, d * d * 1.4 + below * .16 - uT * .4)); c *= (.16 + .78 * smoothstep(.34, .66, dash + s.y * .12)) * mix(.95, .4, clamp(dy / (uWin.y * .4), 0., 1.)); }
        if (uIn < 1.) { c *= smoothstep(.06, .34, uIn); vec3 o = texture2D(uOld, (vP - .5) * uOldBox.xy + .5).rgb; float l = dot(o, vec3(.3, .59, .11)), v = 1. - uIn * 1.25, n = ns(p * .11) * .5 + ns(p * .031) * .5, g = smoothstep(0., .3, v * 1.45 - (1. - l) * 1.1 + (n - .5) * .5 * uIn); if (uIn < .02) g = mix(1., g, uIn / .02); c = max(c, o * g); }
        gl_FragColor = vec4(c + (h1(p + fract(uT) * 71.) - .5) / 255., 1.); }` })); post.frustumCulled = false; const last = new THREE.Scene(); last.add(post);

  const fine = new THREE.Vector4(); let rise = 0, turnOld = null, turned = 0;                                       // the only thing not made from the second: whoever turns the head sees what holds still
  function draw(f) {
    const t = f.t, s = f.safe, W = size.w, H = size.h, D = way(t), sh = shake(t), fin = finale(t);
    if (turnOld) turned = Math.min(1, turned * .93 + Math.hypot(f.pointer[0] - turnOld[0], f.pointer[1] - turnOld[1]) * 2.2); turnOld = [...f.pointer];
    const seen = clamp(Math.max(sh, turned * .85, fin * .9)), all = (v) => clamp(Math.max(v, seen));
    const flat = s.w / s.h > 1, focal = flat ? Math.min(s.h * 1.16, s.w * .62) : Math.min(s.h * .95, s.w * .92), jolt = sh * Math.sin(t * 61) * 4;
    U.uView.value.set(s.x + s.w / 2, s.y + s.h * (flat ? .60 : .62) + jolt, focal, 0); const drift = (flat ? .15 : .05) * Math.sin((t - 40) * 2 * Math.PI / 47) * ease((t - 40) / 6) * (1 - ease((t - 148) / 12)); U.uEye.value.set(f.pointer[0] * .12 + drift, .55, f.pointer[0] * .13, 0); U.uWin.value.set(W, H); U.uT.value = t;
    U.uK.value = size.k; U.uShore.value = U.uView.value.y + focal * .55 / Math.max(D - .1, 1); V.uIn.value = f.enter; U.uAll.value = ease(clamp(f.enter / .07)); const ow = before.w / before.h, nw = W / H; V.uOldBox.value.set(nw > ow ? 1 : nw / ow, nw > ow ? ow / nw : 1, 0, 0);
    const wide = clamp(s.w / s.h / 1.9, .8, 1.3); rise = f.enter < .2 ? 1 - ease(f.enter / .2) : 0; const arr = f.enter < 1 ? Math.sin(Math.PI * clamp(f.enter)) : 0;
    air.start(); water.start(); near.start();

    // ---------------- the roof, the gong and the players
    const over = t > CODA - .2, flare = moves(everybody, t, .35) * (t < at('c1') ? 1 : .45), gone = over ? 0 : 1;
    if (over) { const ia = final.userData.w / final.userData.h, k = flat ? Math.max(W / ia, H) : Math.max(W / ia, (s.y + s.h) * 1.09), fw = k * ia, x0 = s.x + s.w / 2 - fw / 2, y0 = 0; fine.set(clamp(-x0 / fw, 0, Math.max(0, 1 - W / fw)), -y0 / k, W / fw, H / k); } else fine.set(0, 0, 1, 1);
    const front = ease((t - at('ugal') + .75) / .5) * (1 - ease((t - at('c1') + .05) / .35));          // she steps forward for her solo
    const duo = ease((t - at('p2') - .5) / .6) * (1 - ease((t - at('p3') + .1) / .35));                // later the two of them: polos alone, half a melody
    const order = duo > .01 ? [...P.filter((p) => p !== LEADER && p !== POLOS), POLOS, LEADER] : P;
    const eyes = over ? Math.max(fin, turned * .8) : 0;
    // the forest never comes closer. The rain moves its leaves, a gong makes all of it tremble
    const ring0 = hit(gongs, t, 2.2), leaves = clamp(Math.max(seen * .95 * (1 - fin), over ? 0 : .52 * hit(gongs, t, 3.4), wet(t) * .42, arr * .30));
    if (leaves > .03) { const nt = flat ? 10.4 : 15, nw = nt * UV.night.w / UV.night.h * .925; for (const side of [-1, 1, 0]) piece(air, 'night', side * nw, -.157 * nt, 14, nt * (1 + .06 * side * side), [.78, .82, .74], leaves, { c: Math.floor(t * 11) % 50 + side * 3, dark: false }); }
    if (gone) { const rw = 9.7; piece(air, 'roof', 0, .1, D + 2.6, rw * UV.roof.h / UV.roof.w, AMBER, all(flare * .5 + .12 * ring0), { b: .8 }); }
    { let sw = 0, ring = 0; for (const g of gongs) if (g[0] <= t && t - g[0] < 14) { const a = t - g[0]; sw += g[3] * Math.exp(-a / 4.2) * Math.sin(a * 2 * Math.PI * .46); ring = Math.max(ring, g[3] * Math.exp(-a / 4.4) * clamp(a / .02)); }
      const big = Math.abs(t - M) < 4 ? 1 : 0, close = big ? ease((t - M + .1) / .3) * (1 - ease((t - M - 2.2) / .5)) : 0, R = mix(mix(.62, .85, clamp((11.6 - D) / 8.6)), 1.35, close), gd = mix(D + 2.2, 3.1, close), up = Math.max(s.y + s.h * .20, U.uView.value.y - 3.05 / (D + 2.6) * focal - .9 * R / gd * focal), hang = .55 + (U.uView.value.y - up) / focal * gd, gy = mix(hang, .55 + (U.uView.value.y - s.y - s.h * .30) / focal * gd, close);
      ring *= 1 - .92 * eyes; const glow = 1 - Math.exp(-2.6 * ring), beatg = .88 + .12 * Math.cos(t * 2 * Math.PI * 2.2); if (gone || (ring > .02 && eyes < .7)) { piece(air, 'gong', sw * .06, gy + R * 1.89, gd, R / .346 * (1 + .02 * sw), AMBER, over ? glow * beatg * (1 - eyes) : all(glow * beatg), { px: .5, py: 1, turn: sw * .035, b: ring * .8 }); air.put(4, 0, gy, gd, 5 * R, 5 * R, [.5, .33, .14], ring * .5, { py: .5 }); } }
    for (const p of order) if (gone || p === ASKER) {
      const go = p === LEADER ? Math.max(front, duo) : p === POLOS ? duo : 0, d = over && p === ASKER ? D - .1 : mix(D + p.z, p === POLOS ? 3.2 : mix(4.4, 2.85, duo), go), own = moves(p.notes, t, .34), here = all(own * .92), n = hit(p.notes, t, .09), nod = -.016 * n, X = p.kind === 'reyong' ? p.x + (over ? .55 : 0) : p.x * wide * (1 - .42 * go), [tall, low] = FACE[p.face], alone = over && p === ASKER, base = alone ? .16 : mix(p.y, .16, go), fy = base + low + nod;
      if (over && p === ASKER && eyes > .05) continue; if (t < 21 && !turned) continue;
      if (p.kind === 'bronze') {
        const h = hand(p.right, t, .2), l = hand(p.left, t, .05);
        piece(air, p.face, X + (h ? h.x * .05 : 0), fy, d, tall, AMBER, here * .95, { flip: p.flip, b: n * .8, lean: h ? -h.x * .06 : 0 });
        piece(air, 'gangsa', X, base, d - .05, p.H, AMBER, all(own * mix(.66, .92, go)), { flip: p.flip, b: n * .3 });
        const c = upTo(p.notes, t); for (let i = c - 1; i >= 0 && i > c - 7; i--) { const q = p.notes[i], a = t - q[0], off = a - q[1]; if (a > 3) break; const e = q[3] * Math.exp(-a / .8) * (off > 0 ? Math.exp(-off / .05) : 1); if (e < .02) continue; const k = p.key[i], K = KEYS[k]; air.put(3, X + p.kx(k), base + p.ky(k) + .004 * Math.sin(a * 190) * e, d - .06, K.w * p.W * 1.08, K.h * p.H * 1.04, [1.5, 1.06, .5], e * 1.25, { py: .5 }); air.put(4, X + p.kx(k), base + p.ky(k), d - .06, .55, .5, [1, .62, .25], e * .42, { py: .5 }); }
        if (l) arm(air, X + .27, base + .40, X + l.x, base + l.y + .03, d - .07, Math.max(all(l.vis * .8), here * .5), .8, true); if (h) arm(air, X - .27, base + .40, X + h.x, base + h.y + .05, d - .08, Math.max(all(h.vis), here * .55), 1);
      } else if (p.kind === 'reyong') {
        const mine = p.two.map((h) => hand(h, t, .16)); piece(air, p.face, X, fy - .3, d, tall * 1.25, AMBER, 0, { flip: p.flip }); piece(air, p.face, X, fy, d, tall, AMBER, here * .9, { flip: p.flip, b: n * .7 });
        for (let j = 0; j < 3; j++) { const i = p.first + j, e = hit(potHits[i], t, .22), v = moves(potHits[i], t, .4); piece(air, 'pot', potX(i) + X - p.x, base, d - .05, .19, AMBER, all(alone ? Math.max(v, .66) : v), { b: e }); if (e > .02) air.put(4, potX(i) + X - p.x, base + .13, d - .06, .5, .4, [1, .64, .28], e * .7, { py: .5 }); }
        mine.forEach((h, j) => h && arm(air, X + (j ? .24 : -.24), base + .42, h.x + X - p.x, base + h.y, d - .07, all(h.vis), .8, j === 1));
      } else if (p.kind === 'drum') {
        const a = hit(p.a, t, .1), b = hit(p.b, t, .08), side = p.flip ? 1 : -1; piece(air, p.face, X, fy, d, tall, AMBER, here, { flip: p.flip, b: n, turn: side * (a - b) * .02 });
        air.put(4, X + side * .42, p.y + .36, d - .02, .7, .6, [1, .7, .36], a * .8, { py: .5 }); air.put(4, X - side * .34, p.y + .46, d - .02, .5, .44, [1, .8, .5], b * .7, { py: .5 });
      } else if (p.kind === 'cymbals') {
        piece(air, p.face, X, fy, d, tall * (1 + .02 * n), AMBER, here, { b: n }); air.put(4, X, p.y + .38, d - .02, .8, .7, [1.1, .85, .45], n * .9, { py: .5 });
      } else if (p.kind === 'gongs') {                                    // the two small gongs hang beside him
        piece(air, p.face, X, fy, d, tall, AMBER, here * .9, { flip: p.flip, b: n * .7 }); p.two.forEach((A, j) => { const e = hit(A, t, .9), g = A[upTo(A, t) - 1], a = g ? t - g[0] : 9, R = j ? .17 : .23, gx = X + (j ? -.62 : -1.12), top = p.y + 1.35; piece(air, 'gong', gx, top, d - .1, R * 2 / .692, AMBER, all(e * 1.1), { py: 1, turn: .16 * e * Math.sin(a * 5.2), b: e * .8 }); air.put(4, gx, top - R * 1.9, d - .1, 1.5, 1.4, [.7, .45, .2], e * .7, { py: .5 }); });
      } else { piece(air, p.face, X, fy, d, tall, AMBER, here * .85, { b: n * .6 }); air.put(4, X + .3, p.y + .3, d - .02, .4, .34, [1, .7, .4], n * .7, { py: .5 }); }
    }

    // ---------------- rings on the water
    let wn = 0; const waves = V.uWaves.value; waves.forEach((w) => w.set(0, 0, 0, 0));
    const hiss = Math.max(wet(t), arr * .8); let i = upTo(drops, t);
    for (let k = 0; k < 110 && --i >= 0; k++) { const q = drops[i], a = t - q[0]; if (a > 1.1) break; if (q[3] > hiss) continue; const R = .05 + .34 * a; water.put(8, q[1], 0, q[2], R * 1.2, 0, PEN, .8 * Math.pow(1 - a / 1.1, 1.6), { a: 1 / 1.2, b: 1.1, c: .55 }); if (a < .1) near.put(4, q[1], 0, q[2], .05, .16, PEN, 1 - a / .1, { py: .3 }); }
    i = upTo(drops, t + .16); for (let k = 0; k < 14 && --i >= 0; k++) { const q = drops[i], a = q[0] - t; if (a < 0) break; if (q[3] > hiss) continue; near.put(5, q[1], a * 9, q[2], .012 * Math.sqrt(q[2]), .42, PEN, .5); }
    i = upTo(drips, t); for (let k = 0; k < 40 && --i >= 0; k++) { const q = drips[i], a = t - q[0]; if (a > 1.9) break; const R = .05 + .42 * a; water.put(8, q[1], 0, q[2], R * 1.2, 0, PEN, (.35 + .65 * q[3]) * Math.pow(1 - a / 1.9, 1.5), { a: 1 / 1.2, b: 1.3, c: .6 }); if (a < .14) near.put(4, q[1], 0, q[2], .07, .26, PEN, 1.2 * (1 - a / .14), { py: .3 }); }
    i = upTo(rings, t); for (let k = 0; k < 60 && --i >= 0; k++) { const q = rings[i], a = t - q[0], far = q[4] / q[5]; if (a > 6.5) break; if (a > far) continue; const r = .1 + a * q[5], v = q[3] * Math.pow(1 - a / far, 1.3); water.put(8, q[1], 0, q[2], r * 1.12, 0, PEN, v * .9, { a: 1 / 1.12, b: 1.7, c: a > .25 ? 1 - .22 / r : 0 }); if (q[4] > 3 && wn < 6) waves[wn++].set(q[1], q[2], r, clamp(v)); }

    if (eyes > .004) water.put(7, 0, 0, 1, 1, 1, [1, 1, 1], eyes, { uv: [fine.x, 1 - fine.y - fine.w, fine.z, fine.w] });
    // ---------------- the frogs
    const field = t < M ? clamp((t - 2) / 7) * (t > 150 ? .6 : 1) : 0;
    for (const o of DOTS) { const v = Math.pow(Math.max(0, Math.sin(t * o.q * 2 + o.p)), 6) * field; if (v > .02 && o.d > D * .0 + 5.5 && (Math.abs(o.x) > 3.2 * clamp(12 / D, .3, 1) || o.d < D)) near.put(4, o.x, .04, o.d, .03 * Math.sqrt(o.d) + .12, .03 * Math.sqrt(o.d) + .09, COLD, v * .9, { py: .4 }); }
    for (const o of RICE) if (o.d > 1.5) blade(o, t, seen);
    { const i0 = upTo(strays, t); const last7 = new Array(7).fill(0); for (let k = i0; k >= 0 && k > i0 - 8; k--) { const n = strays[k]; if (!n) continue; const a = t - n[0]; const v = a < 0 ? ease(1 + a / .07) * (a > -.07) : Math.exp(-Math.pow(a / .2, 1.5)); last7[STR[k]] = Math.max(last7[STR[k]], v * (.4 + n[3])); } PLACE.forEach((q, j) => frog({ is: SMALL, x: q.x, d: q.d, w: q.w, flip: q.x < 0 }, clamp(last7[j]), clamp(last7[j]), seen)); }
    const breath = (t, o) => (t < M + .1 ? 1 : 0) * clamp((t - 1.5) / 6) * (o.d < 2.3 ? .52 : .40) * (.86 + .14 * Math.sin(t * 9.5 + o.x * 7));
    const louder = .86 + .14 * clamp((t - 40) / 110);
    for (const o of F) { if (t > at('p2') + .2 && seen < .02) break; const th = t < M + .3 ? throat(o.notes, t, o.slow) : 0, v = t < M + 2.5 ? moves(o.notes, t, o.slow ? 1.3 : 1.0, .14) : 0; frog({ ...o, x: o.x * mix(1, wide, .75), w: o.w * louder }, th, Math.max(v * .95, th * .9, breath(t, o)), seen); }
    for (const o of RICE) if (o.d <= 1.5) blade(o, t, seen);

    air.done(); water.done(); near.done();
    renderer.setRenderTarget(target); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(air.scene, cam); renderer.setRenderTarget(null); renderer.clear(); renderer.render(last, cam); renderer.render(water.scene, cam); renderer.render(near.scene, cam);
  }
  // an arm from the elbow to where the hammer strikes
  const TIP = [.935, .97], ELB = [.03, .42], A0 = UV.arm;
  function arm(layer, ex, ey, hx, hy, d, vis, len, mirror) {
    const w = A0.w / A0.h, vx = (TIP[0] - ELB[0]) * w, vy = (1 - TIP[1]) - ELB[1], L0 = Math.hypot(vx, vy), dx = (hx - ex) * (mirror ? -1 : 1), dy = hy - ey, L1 = Math.max(.12, Math.hypot(dx, dy)), k = L1 / L0, u = A0.uv, turn = Math.atan2(dy, dx) - Math.atan2(vy, vx);
    layer.put(A0.s, ex, ey, d, k * w, k, AMBER, vis, { uv: mirror ? [u[0] + u[2], u[1], -u[2], u[3]] : u, px: mirror ? 1 - ELB[0] : ELB[0], py: ELB[1], turn: mirror ? -turn : turn, dark: vis > .25, b: vis * .6 });
  }
  function frog(o, th, v, seen) {
    const q = UV[o.is], z = UV[o.is + '-sac'], c = SAC[o.is], tall = o.w * q.h / q.w, vis = clamp(Math.max(v, seen)), beat = 1 + .015 * th, f = o.flip, high = o.w * c.w * z.h / z.w * (o.sac ?? 1) * mix(.12, 1.06, Math.pow(th, .8)), sx = o.x + ((f ? 1 - c.at[0] : c.at[0]) - .5) * o.w, sy = tall * beat * c.at[1], px = f ? 1 - c.hold[0] : c.hold[0], sv = clamp(v * 1.1 + th * .35);
    if (!rise) { piece(near, o.is, o.x, .0, o.d, tall * .8, COLD, vis * .8, { flip: f, over: true, py: 1, a: .02, dark: false }); if (th > .02) piece(near, o.is + '-sac', sx, -sy * .8, o.d, high * .8, COLD, sv * .8, { flip: f, over: true, px, py: 1 - c.hold[1], a: .02, dark: false }); }
    piece(near, o.is, o.x, -.02 - rise * tall * 1.3, o.d, tall * beat, COLD, vis, { flip: f, b: .45 + th * .5 });
    if (th > .02 && !rise) piece(near, o.is + '-sac', sx, sy, o.d - .01, high, COLD, sv, { flip: f, px, py: c.hold[1], b: .1 + .25 * th, dark: th > .1 });
  }
  function blade(o, t, seen) {
    let e = 0, i = upTo(drips, t); for (let k = 0; k < 14 && --i >= 0; k++) { const a = t - drips[i][0]; if (a > 1.6) break; if (twitch[i] === o.on) e += Math.exp(-a / .45) * Math.cos(a * 17) * (.4 + drips[i][3]); }
    const r = wet(t), sway = .05 * e + r * .025 * Math.sin(t * 13 + o.p * 9), vis = clamp(Math.abs(e) * .75 + r * (.35 + .3 * Math.sin(t * 7 + o.p * 5))); piece(near, 'rice', o.x, -.03 - rise * o.h * 1.4, o.d, o.h, COLD, clamp(Math.max(vis * .8, seen * .8)), { flip: o.flip, lean: sway, dark: false });
  }
  const fit = () => target.setSize(size.px, size.py); fit();
  await kit.warm(renderer, air.scene, cam, target); await kit.warm(renderer, last, cam);
  return { draw, size: fit, end() { target.dispose(); } };
}
