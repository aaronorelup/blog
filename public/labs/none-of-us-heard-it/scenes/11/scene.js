// "I'll Be Up a While": the light under your bedroom door while somebody is still up. That line is the one held note of the song.
// In summer the note becomes a flute and moves: the line becomes a road in the shape of the flute's tune, inside the wallpaper of the same room.
export const arrives = 'own';
const PW = 2048, PH = 1152, LY = 903, LX0 = 737, LX1 = 1247;                       // the room picture's own pixels; where the light under the door lies in it
const D = 1.5;                                                                     // one pixel of the printed strips is this many pixels of the big window
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const path = (P, t) => { if (t <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (t < P[i][0]) return mix(P[i - 1][1], P[i][1], ss(P[i - 1][0], P[i][0], t)); return P.at(-1)[1]; };

const glide = (P, t, c) => { if (t <= P[0][0]) return P[0][c]; if (t >= P.at(-1)[0]) return P.at(-1)[c]; let i = 1; while (P[i][0] < t) i++; const m = (j) => j <= 0 || j >= P.length - 1 ? 0 : (P[j + 1][c] - P[j - 1][c]) / (P[j + 1][0] - P[j - 1][0]), h = P[i][0] - P[i - 1][0], u = (t - P[i - 1][0]) / h, v = u * u, w = v * u; return (2 * w - 3 * v + 1) * P[i - 1][c] + (w - 2 * v + u) * h * m(i - 1) + (3 * v - 2 * w) * P[i][c] + (w - v) * h * m(i); };

// where you look from your pillow: second, the place in the room picture that is in the middle (in a wide window, in a narrow one), how close, how low the line lies
const LOOK = [[0, 992, 992, 1.5, .80], [9, 960, 760, 1.3, .82], [24, 985, 650, 1.08, .84], [31, 992, 900, 1, .845], [46, 992, 880, 1, .845], [52.6, 992, 600, 1, .845], [55, 992, 700, 1, .845], [57.2, 992, 1380, 1, .845], [62, 1010, 1330, 1.01, .85], [74, 1040, 1060, 1.52, .80], [82.5, 1075, 1085, 1.56, .80], [93, 760, 600, 1.32, .905], [103, 880, 760, 1.14, .87], [117, 992, 992, 1.2, .845],
  [171, 992, 992, 1.2, .845], [173.6, 985, 620, 1.02, .845], [178, 960, 800, 1.02, .845], [197, 700, 630, 1.36, .915], [201, 680, 615, 1.4, .915], [207, 760, 640, 1.34, .91], [215, 1010, 1240, 1.2, .895], [222, 1000, 992, 1.06, .855], [225.4, 992, 690, 1, .845], [229.6, 996, 650, 1, .845], [236.5, 1006, 1090, 1.02, .85], [240, 1015, 1120, 1.04, .85]];

export default async function scene({ root, kit, size, safe, song, signal }) {
  const N = await kit.notes(), { THREE, renderer } = await kit.three({ antialias: true }); renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const raw = (t) => { t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; };
  const tex = async (f) => raw(await kit.texture(f));
  const tA = await tex('room.webp'), tB = await tex('asleep.webp'), tC = await tex('door.webp'), tW = await tex('lights.webp'), far = await tex('far.webp'), near = await tex('near.webp'), sheet = await kit.sheet('print'); raw(sheet.texture);
  const has = (n) => 'c-' + n;
  const before = kit.before(), tP = raw(before.texture);
  const bar = N.bars, B = (b, k = 0) => N.beats[N.beats.findIndex((x) => x >= bar[b] - .01) + k];                       // second of a bar and a beat

  // ------------------------------------------------------------------ what happens when
  const T = { grow: [B(24, 1), bar[25]], open: [bar[25] - .1, bar[25] + 2.2], shut: [B(32, 3), bar[33] - .1], shrink: [bar[33], bar[33] + 2.2], guitarSleeps: B(38, 1) + 1.9, bassSleeps: B(24, 4), door: N.parts.hum.at(-1)[0] - .1 };
  const LIDS = [[bar[21] - .2, 4], [bar[21], 1.5], [bar[21] + 2.2, .20], [bar[21] + 4.2, .8], [bar[22] + .6, .9], [bar[22] + 3, .05], [bar[23] - .2, .5], [bar[23] + 1.2, .5], [bar[23] + 4.6, 0], [bar[33], 0], [bar[33] + 3.2, 1.1], [bar[34] + 1, 1.6], [bar[34] + 1.2, 4], [B(38, 1) + .1, 4], [B(38, 1) + .3, 1.4], [B(38, 1) + 1.6, 0], [B(38, 1) + 2.1, 0], [B(38, 1) + 4.6, 1.5], [B(38, 1) + 4.8, 4]];                 // how far your eyes are open; 4 = quite
  const warm = (t) => path([[0, 0], [bar[5], .25], [bar[11], .75], [bar[13], .9], [bar[33], .8], [bar[36], 1]], t);
  const top = Math.max(...Array.from({ length: 2400 }, (_, i) => N.level('glass', i / 10)));
  const glass = (t) => Math.pow(cl(N.level('glass', t) / top), .55);

  // ---- her feet: where she stands behind the door follows the pitch she hums, low on the left, high on the right. In between she is busy elsewhere
  const place = (p) => (p - 58.5) / 17, walk = [];
  { const H = N.parts.hum, go = [];
    for (let i = 0; i < H.length; i++) go.push([H[i][0], place(H[i][2]), H[i][0] + H[i][1]]);
    for (const [k, x] of [[0, .3], [1, .72], [2, .5], [3, .86], [4, .9], [5, .84], [6, .25]]) { const q = N.parts.kitchen[k]; go.push([q[0] - .1, x, q[0] + .9]); }
    go.sort((a, b) => a[0] - b[0]); let at = -.6, end = -9;
    for (const [t, x, e] of go) {
      if (t - end > 4) { const side = end > 0 ? (at < .5 ? -.45 : 1.45) : x < .5 ? -.45 : 1.45; if (end > 0) walk.push([end + .5, at], [end + 2.4, side]); walk.push([t - 2, side], [t - .15, x]); }      // she goes out the way she came in
      else walk.push([Math.max(end - 5, t - .12), at, 1], [t + .16, x]);
      at = x; end = Math.max(e, t); walk.push([t + .17, x]);
    }
    walk.push([end + 1.4, at], [end + 3.6, 1.45]); walk.sort((a, b) => a[0] - b[0]); }
  const her = (t) => path(walk, t);

  // ---- the bicycle: the back wheel turns exactly as fast as its freewheel ticks (18 teeth), and the road passes under it without slipping
  const TK = N.parts.freewheel, R = 69, PER = 2 * Math.PI * R / 18;
  const ticks = (t) => { if (t <= TK[0][0]) return (t - TK[0][0]) * 7; const i = N.count('freewheel', t) - 1; if (i >= TK.length - 1) return TK.length - 1; return i + (t - TK[i][0]) / (TK[i + 1][0] - TK[i][0]); };
  const X = (t) => ticks(t) * PER, XA = -4200, XE = X(240) + 5200, ST = 20, HN = Math.ceil((XE - XA) / ST) + 1;
  let H = new Float32Array(HN);                                                    // height of the road: the flute's tune, 15 pixels to a semitone, the held A is 0
  { const F = N.parts.flute; let j = 0; for (let i = 0; i < HN; i++) { const x = XA + i * ST; while (j < F.length - 1 && X(F[j + 1][0]) <= x) j++; H[i] = x < X(F[1][0]) ? 0 : (F[j][2] - 69) * 15; }
    for (let k = 0; k < 3; k++) { const G = H.slice(); for (let i = 0; i < HN; i++) { let s = 0, n = 0; for (let o = -4; o <= 4; o++) { s += G[cl(i + o, 0, HN - 1)]; n++; } H[i] = s / n; } } }
  const hill = (x) => { const u = cl((x - XA) / ST, 0, HN - 1.001), i = Math.floor(u); return mix(H[i], H[i + 1], u - i); };

  // ------------------------------------------------------------------ the printed world. Units: pixels of the big window; 0,0 is the bicycle's place on the flat road; y up
  const U = { t: { value: 0 }, dusk: { value: 0 }, cut: { value: 1600 }, wind: { value: 0 }, nod: { value: 0 } };
  const PRINT = `uniform float dusk; vec3 ink(vec3 c){ vec3 n = pow(c, vec3(1.15)) * vec3(.20,.29,.46) + vec3(.012,.018,.045); return mix(c, n, dusk); }`;
  const CARVED = `uniform float cut; float h1(float n){ return fract(sin(n * 12.9898) * 43758.5453); } float n1(float x){ float i = floor(x), f = x - i; f = f * f * (3. - 2. * f); return mix(h1(i), h1(i + 1.), f); }
    void carve(vec2 w){ float line = floor(w.y / 7.); if (w.y < -cut + 90. * n1(w.x * .011 + line * 5.7) + 60. * n1(w.x * .0031) - 60.) discard; }`;         // the meadow ends in strokes of the knife, like the edge of a printed motif
  const strip = (map, low) => new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: { map: { value: map }, dusk: U.dusk, cut: U.cut },
    vertexShader: `varying vec2 q, w; void main(){ q = uv; w = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform sampler2D map; varying vec2 q, w; ${PRINT} ${CARVED} void main(){ ${low ? 'carve(w);' : ''} vec4 c = texture2D(map, vec2(q.x, clamp(q.y, .004, .996))); if (c.a < .02) discard; gl_FragColor = vec4(ink(c.rgb), c.a); }` });
  for (const m of [far, near]) { m.wrapS = m === far ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping; m.generateMipmaps = true; m.minFilter = THREE.LinearMipmapLinearFilter; m.needsUpdate = true; }
  function ribbon(up, down, vu, vd, wide, mat) {                                    // a strip that lies along the road: up and down are heights over the road for every x
    const P = [], V = [], I = []; for (let i = 0; i < HN; i++) { const x = XA + i * ST; P.push(x, up(H[i]), 0, x, down(H[i]), 0); V.push(x / wide, vu, x / wide, vd); if (i) I.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(V, 2)); g.setIndex(I); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m; }
  const flat = (r, g, b, kind = '') => new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: { dusk: U.dusk, cut: U.cut, c: { value: new THREE.Vector3(r, g, b) } }, vertexShader: `varying vec2 w; void main(){ w = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`, fragmentShader: `uniform vec3 c; varying vec2 w; ${PRINT} ${CARVED} void main(){ ${kind === 'low' ? 'carve(w);' : ''} gl_FragColor = vec4(${kind === 'light' ? 'mix(c, vec3(1., .91, .70), dusk)' : 'ink(c)'}, 1.); }` });
  const paper = new THREE.Vector3(.984, .961, .835), world = new THREE.Group(), summer = new THREE.Scene(); summer.add(world);
  const add = (m, o) => { m.renderOrder = o; world.add(m); return m; };
  const FW = 1310 * D, NW = 1170 * D, fh = 182 * D, nh = 332 * D;
  add(ribbon((h) => fh * .97 + h * .5, (h) => h - 2, 1, .02, FW, strip(far, false)), 1);
  add(ribbon((h) => h + 20, (h) => h - 66, 1, 0, FW, flat(paper.x, paper.y, paper.z, 'light')), 3);
  add(ribbon((h) => h - 8, (h) => h * .35 - nh, 1, 0, NW, strip(near, true)), 5);
  add(ribbon((h) => h * .35 - nh + 2, () => -1500, 1, 0, FW, flat(.05, .32, .2, 'low')), 5);

  // things off the sheet: one material, one mesh each, or many flowers in one mesh
  const [SW, SH] = [sheet.texture.userData.w || 1, sheet.texture.userData.h || 1], J = await kit.json('media/print.json');
  const thing = (o = {}) => new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: { map: { value: sheet.texture }, dusk: U.dusk, lean: { value: 0 }, grow: { value: 1 }, tall: { value: 1 } },
    vertexShader: `varying vec2 q; uniform float lean, grow, tall; void main(){ q = uv; vec3 p = position; p.y *= grow; p.x *= 2. - grow; p.x += lean * p.y * p.y / tall; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform sampler2D map; varying vec2 q; ${PRINT} void main(){ vec4 c = texture2D(map, q); if (c.a < .02) discard; gl_FragColor = vec4(ink(c.rgb), c.a); }` });
  const put = (name, tall, o) => { const m = sheet.plane(has(name), 1, thing()), q = sheet.at(has(name)), k = tall / q.tall; m.scale.set(k, k, 1); m.material.uniforms.tall.value = q.tall; m.frustumCulled = false; return add(m, o); };
  // many things of the sheet in one mesh. L: { name, x, y, tall, i }; the shader says how they move
  function many(L, o, uniforms, move) {
    const P = [], V = [], A = [], I = []; L.forEach((f, i) => { const q = J.pieces[has(f.name)], w = f.tall * q[2] / q[3]; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { P.push(f.x, f.y, 0); V.push((q[0] + a * q[2]) / J.size[0], 1 - (q[1] + (1 - b) * q[3]) / J.size[1]); A.push((a - .5) * w, b * f.tall, f.i ?? 0, f.tall); } I.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i + 2, 4 * i + 1, 4 * i + 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(V, 2)); g.setAttribute('a', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: { map: { value: sheet.texture }, dusk: U.dusk, t: U.t, ...uniforms },
      vertexShader: `attribute vec4 a; varying vec2 q; uniform float t; ${move} void main(){ q = uv; vec3 p = position; p.xy += move(a, position.x); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
      fragmentShader: `uniform sampler2D map; varying vec2 q; ${PRINT} void main(){ vec4 c = texture2D(map, q); if (c.a < .02) discard; gl_FragColor = vec4(ink(c.rgb), c.a); }` })); m.frustumCulled = false; return add(m, o); }
  { const L = []; for (let i = -2; i < 14; i++) for (const [a, h, y] of [[.36, 330, 60], [.83, 170, 150]]) { const x = (i + a) * FW; if (x > XA && x < XE) L.push({ name: 'tree', x, y: y + hill(x) * .75, tall: h, i: x % 6.28 }); }
    many(L, 2, { nod: U.nod, wind: U.wind }, `uniform float nod, wind; vec2 move(vec4 a, float x){ float g = 1. - nod, l = (.02 + .10 * wind) * sin(t * .9 + a.z); return vec2(a.x * (2. - g) + l * a.y * a.y / a.w, a.y * g); }`); }
  // six voices: six people in their nightclothes, again and again along the road as a pattern does it. Each comes up behind the road on its first note and leans into every note after it
  const who = ['female7', 'female1', 'male1', 'female8', 'female3', 'male3'].map((w) => 'garden/' + w), SING = { up: { value: new Float32Array(6) }, on: { value: new Float32Array(6) }, way: { value: new Float32Array(6) } };
  { const L = [], order = [3, 1, 0, 4, 2, 5], tall = [300, 290, 330, 210, 290, 330]; for (let c = 0; c < 5; c++) for (let i = 0; i < 6; i++) { const x = 6900 + c * 2520 + i * 420 + [0, 30, -20, 10, -30, 20][i], p = order[i]; L.push({ name: 'p' + p, x, y: hill(x) + 14, tall: tall[p], i }); }
    many(L, 2.5, SING, `uniform float up[6], on[6], way[6]; vec2 move(vec4 a, float x){ int i = int(a.z + .5); float u = up[i], o = on[i]; vec2 p = vec2(a.x * (1. - .03 * o), a.y * (1. + .045 * o)); p.x += way[i] * a.y * a.y / a.w; p.y -= (1. - u) * a.w * 1.25; return p; }`); }
  const cyc = put('cyclist', 345, 4);
  // the sun: every note of the vibraphone prints one more ring around it. At dusk it is the moon
  const SUN = { t: U.t, dusk: U.dusk, rings: { value: [0, 0, 0, 0].map(() => new THREE.Vector2(9, 0)) } }, sun = add(new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: SUN,
    vertexShader: `varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec2 q; uniform vec2 rings[4]; ${PRINT} void main(){ float r = length(q), an = atan(q.y, q.x); float rough = .010 * sin(an * 9. + 2. * sin(an * 5.)) + .008 * sin(an * 31. + 3. * sin(an * 7.)); float a = smoothstep(1.02, .99, r + rough); vec3 c = mix(vec3(.96, .80, .16), vec3(1., .95, .80), dusk);
      for (int i = 0; i < 4; i++) a = max(a, smoothstep(rings[i].y, rings[i].y * .6, abs(r + rough - rings[i].x)) * step(.004, rings[i].y)); if (a < .01) discard; gl_FragColor = vec4(c, a); }` })), .5);
  // flowers: one for every note of the two guitars, where you can see it when it sounds. Low notes stand in front
  let flowers = null;
  function sow() {
    if (flowers) { world.remove(flowers); flowers.geometry.dispose(); }
    const rnd = kit.random(11), L = []; let gold = .1; for (const [part, kind, h0] of [['sunL', 'poppy', 150], ['sunR', 'daisy', 120]]) for (const [t, d, p, v] of N.parts[part]) {
      const z = zoom(t + .4), w = lay.w / (lay.S * z), left = -lay.bx / (lay.S * z), depth = cl((p - 42) / 34), off = mix(t < bar[28] ? 455 : 330, 85, depth) + rnd() * 30;       // how far below the road its foot is
      const x = X(t) + left + w * (.05 + .9 * (gold = (gold + .381966) % 1)); L.push({ t, kind, x, off, tall: h0 * mix(1.45, .7, depth) * (.85 + .3 * rnd()) * (.8 + v * .6), r: rnd() }); }
    L.sort((a, b) => a.off - b.off); const P = [], V = [], A = [], I = [];
    L.forEach((f, i) => { const q = J.pieces[has(f.kind)], w = f.tall * q[2] / q[3], h = hill(f.x), y = h * mix(1, .35, f.off / nh) - f.off; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { P.push(f.x, y, 0); V.push((q[0] + (f.r > .5 ? a : 1 - a) * q[2]) / J.size[0], 1 - (q[1] + (1 - b) * q[3]) / J.size[1]); A.push((a - .5) * w, b * f.tall, f.t, f.r); } I.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i + 2, 4 * i + 1, 4 * i + 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(V, 2)); g.setAttribute('a', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
    flowers = new THREE.Mesh(g, bloom); flowers.frustumCulled = false; add(flowers, 6);
  }
  const bloom = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: { map: { value: sheet.texture }, dusk: U.dusk, t: U.t, wind: U.wind },
    vertexShader: `attribute vec4 a; varying vec2 q; uniform float t, wind; void main(){ q = uv; float u = t - a.z, g = u < 0. ? 0. : 1. - exp(-u * 9.) * cos(u * 13.); vec3 p = position; p.x += a.x * min(g, 1.2) + (.03 + .12 * wind) * a.y * g * sin(t * 1.1 + a.w * 6.3 + position.x * .002); p.y += a.y * g; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform sampler2D map; varying vec2 q; ${PRINT} void main(){ vec4 c = texture2D(map, q); if (c.a < .02) discard; gl_FragColor = vec4(ink(c.rgb), c.a); }` });

  const VB = N.parts.vibes, first = who.map((w) => N.parts[w][0][0]);
  // spokes that turn, drawn over the wheels
  const spokes = [0, 1].map(() => { const P = []; for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), w = 1.1; P.push(-s * w, c * w, 0, s * w, -c * w, 0, c * 60 - s * w, s * 60 + c * w, 0, c * 60 - s * w, s * 60 + c * w, 0, s * w, -c * w, 0, c * 60 + s * w, s * 60 - c * w, 0); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const m = new THREE.Mesh(g, flat(1, .97, .86)); m.frustumCulled = false; return add(m, 4.1); });
  const WHEEL = [[-114, 69], [109, 69]];                                              // the two hubs, seen from the middle of the cyclist's foot

  // ------------------------------------------------------------------ the room, one shader over the whole window: it leaves a hole in the shape of an opening eye where summer is
  const quad = new THREE.PlaneGeometry(2, 2), over = new THREE.Scene(), cam0 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), cam = new THREE.OrthographicCamera(0, 1, 1, 0, -10, 10);
  const E = { win: { value: new THREE.Vector2() }, map: { value: new THREE.Vector3() }, t: U.t, tA: { value: tA }, tB: { value: tB }, tC: { value: tC }, tW: { value: tW }, sleep: { value: new THREE.Vector2() }, door: { value: 0 }, beam: { value: new THREE.Vector2() }, gain: { value: 1 }, glow: { value: 1 }, warm: { value: 0 }, ext: { value: new THREE.Vector2() }, ly: { value: 0 }, feet: { value: new THREE.Vector4() }, hole: { value: 0 }, breath: { value: 0 }, lids: { value: 9 }, ripple: { value: [0, 0].map(() => new THREE.Vector2(99, 0)) }, meet: { value: new THREE.Vector2() }, boards: { value: [0, 0, 0].map(() => new THREE.Vector2()) }, pluck: { value: new THREE.Vector2() }, bright: { value: 1 }, safe: { value: new THREE.Vector4() }, str: { value: 0 } };
  const HOLE = `float lid(vec2 s, float ly, float hole, vec2 win){ float u = (s.x - win.x * .5) / win.x * 2.; return hole * (1. - .42 * u * u) - abs(s.y - ly); }`;
  const room = new THREE.Mesh(quad, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: E,
    vertexShader: `varying vec2 s; uniform vec2 win; void main(){ s = vec2(position.x * .5 + .5, .5 - position.y * .5) * win; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: `varying vec2 s; uniform vec2 win, ext, pluck; uniform vec3 map; uniform vec4 feet; uniform sampler2D tA, tB, tC, tW; uniform vec2 boards[3], ripple[2], meet, sleep, beam; uniform float door; uniform vec4 safe; uniform float t, gain, glow, warm, ly, hole, breath, bright, lids, str; ${HOLE}
      float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float lum(sampler2D m, vec2 p){ float v = texture2D(m, vec2(p.x / ${PW}., 1. - p.y / ${PH}.)).g; return v * v; }                    // the pictures hold the square root
      float foot(vec2 fl, float d, float x0){ float x = x0 + (x0 - 992.) * .35 * d, w = 22. * (1. + 1.5 * d), e = 5. + 60. * d; return smoothstep(w + e, w - e * .6, abs(fl.x - x)); }
      float vn(vec2 p){ vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
      float hill(float u){ return .015 + .15 * smoothstep(.30, -.02, u) * (1. + .12 * sin(u * 17.)) + .15 * smoothstep(.86, 1.04, u) * (1. + .10 * sin(u * 23. + 1.)); }
      void main(){
        float open = lid(s, ly, hole, win); if (hole > 0. && open > 26.) discard;
        vec2 o = s, p = (s - map.xy) / map.z;
        // a glass of water on the floor in front of the door. The line of light bends in it, trembles with every bass note, and comes to rest when her hum meets it
        vec2 g = p - vec2(1098., 966.); float v = -g.y / 128., hw = mix(25., 32., clamp(v, 0., 1.)), nx = g.x / hw, rd = sqrt(max(0., 1. - nx * nx)), tr = 0., in0 = 0., in1 = 0.;
        if (abs(nx) < 3. && v > -1. && v < 1.2) {
          for (int i = 0; i < 2; i++) tr += ripple[i].y * sin(sqrt(nx * nx + .03) * 8. - ripple[i].x * 17.) * exp(-ripple[i].x * 1.2) * min(1., ripple[i].x * 9.);
          tr += meet.x * sin(sqrt(nx * nx + .03) * 6. - meet.y);
          in0 = smoothstep(1.02, .97, abs(nx)) * smoothstep(-.047 * rd - .008, -.047 * rd + .004, v) * smoothstep(1. + .055 * rd + .008, 1. + .055 * rd - .004, v); in1 = in0 * smoothstep(.70 - .045 * rd + .02 * tr + .008, .70 - .045 * rd + .02 * tr - .004, v);
          vec2 bent = vec2(-g.x * 1.9, g.y - 9. + 15. * nx * nx + 9. * tr * (1. - .4 * nx * nx)); g = mix(g + vec2(nx * nx * nx * 7., 0.), bent, step(.5, in1) * smoothstep(0., .3, gain)); if (in0 > .5) { p = g + vec2(1098., 966.); o = p * map.z + map.xy; }
        }
        vec2 q = p;
        q.y += breath * smoothstep(520., 200., p.x) * smoothstep(300., 380., p.y) * smoothstep(900., 700., p.y) * 5.;                          // the bed breathes
        vec2 c = clamp(vec2(${PW}. - abs(abs(q.x) - ${PW}.), abs(q.y)), vec2(2.), vec2(${PW - 2}., ${PH - 2}.)); float past = max(max(-q.x, q.x - ${PW}.), 0.); float L = lum(tA, c), z = smoothstep(790., 730., p.x) * sleep.x + max(smoothstep(1300., 1360., p.x), smoothstep(1192., 1210., p.x) * smoothstep(735., 765., p.y)) * sleep.y;
        if (z > 0.) L = mix(L, lum(tB, c), z);                                                                                                 // who has fallen asleep
        if (door > 0.) {                                                                                                                       // the door opens: the crack grows, the wedge on the floor grows with it, and slower than both the light goes over the room
          float dn = max(p.y - 900., 0.) / 264., xl = 737. + 210. * dn, wd = 27. + 208. * dn, q = (p.x - xl) / wd, o = mix(-.2, 1.35, door);
          float amb = smoothstep(0., .6, door * 1.6 - distance(p, vec2(750., 700.)) / 1300.), ray = smoothstep(o + .04 + .10 * dn, o - .04, q);
          L = mix(L, lum(tC, c), mix(amb, ray, smoothstep(-.6, -.2, q) * smoothstep(1.7, 1.25, q))); }
        L *= smoothstep(-60., 150., p.x) * smoothstep(${PW + 260}., ${PW - 40}., p.x) * smoothstep(-700., 60., p.y) * smoothstep(${PH + 60}., ${PH - 60}., p.y);
        L = max(0., L - .028) * 1.03;
        // the light on the floor, and her shadow in it
        float sh = 0.; if (p.y > ${LY - 6}.) { float k = (p.y - 793.) / 112., d = 1. - 1. / max(k, 1.); vec2 fl = vec2(992. + (p.x - 992.) / max(k, 1.), d); float st = .85 - .5 * d; sh = max(foot(fl, d, feet.x) * feet.z, foot(fl, d, feet.y) * feet.w) * st; }
        float li = mix(mix(.58, 1.25, glow), 1.05, door);
        float bd = 0.; if (p.y > ${LY - 6}.) { float k = (p.y - 793.) / 112., fx = 992. + (p.x - 992.) / max(k, 1.); for (int i = 0; i < 3; i++) bd += boards[i].y * smoothstep(21., 17., abs(fx - boards[i].x)) * exp(-(p.y - ${LY}.) / 130.); }       // the floorboards are the marimba: one note, one board
        L *= li * (1. - sh) * (1. + 1.6 * bd);
        L *= exp(-past / 42.) * smoothstep(${PH + 60}., ${PH - 60}., q.y);                                                      // beyond its edge the picture goes on in a mirror and loses itself in the dark
        vec3 cold = vec3(.74, .88, 1.06), hot = vec3(1.12, .86, .58); vec3 tint = mix(cold, hot, warm);
        vec3 col = pow(L, .80) * 1.66 * tint * gain;
        col += tint * gain * L * 1.2 * (pluck.x * smoothstep(330., 60., distance(p, vec2(400., 640.))) + pluck.y * smoothstep(520., 60., distance(p, vec2(1600., 560.))));
        if (lids < 4.) col *= smoothstep(-10., 90., lid(s, ly, lids * win.y, win));                                                             // your own eyes, getting heavy
        if (beam.y > .001) {                                                                                                                    // headlights: the shape of a window goes over the wallpaper
          vec2 b = p - vec2(beam.x, 330.); b.x += b.y * .16; float m = smoothstep(200., 176., abs(b.x)) * smoothstep(262., 232., abs(b.y)) * (1. - .85 * smoothstep(13., 5., abs(b.x))) * (1. - .85 * smoothstep(12., 5., abs(b.y + 60.)));
          vec3 wl = texture2D(tW, vec2(c.x / ${PW}., 1. - c.y / ${PH}.)).rgb; col = col * (1. + .5 * beam.y) + wl * beam.y * (m + .10 * exp(-dot(b, b) / 260000.)); }
        col = mix(col, .62 + mix(.24, .46, door) * (1. - exp(-(col - .62) / mix(.42, .36, door))), step(.62, col));                                                              // nothing but the line itself may be white, until the door opens
        // the line itself
        float w = 3.2 * map.z / 1.08 * mix(1., 1.5, in1), dx = max(max(ext.x - o.x, o.x - ext.y), 0.), dy = abs(o.y - ly); float dist = length(vec2(dx, dy));
        float f1 = (1. - smoothstep(17., 27., abs(p.x - feet.x))) * feet.z, f2 = (1. - smoothstep(17., 27., abs(p.x - feet.y))) * feet.w; float block = 1. - .97 * clamp(f1 + f2, 0., 1.);
        float road = smoothstep(4., 140., ext.y - ${LX1}. * map.z - map.x); block *= 1. - .985 * sleep.y * (1. - road) * smoothstep(1196., 1212., p.x); float core = smoothstep(w + 1.2, w - 1.2, dy) * smoothstep(3., 0., dx) * block; vec3 lc = mix(vec3(.86, .95, 1.), vec3(1., .93, .76), warm);
        col += (lc * core * (.55 + .6 * glow) + tint * (.20 * exp(-dist / 9.) + .055 * exp(-dist / 60.)) * (.3 + glow) * mix(1., block, .6)) * bright;
        if (v > -1. && v < 1.2 && abs(nx) < 3.) {                                                                                               // the glass itself: its edges, the rim, the skin of the water, and the light it throws on the floor
          float lit = gain * li, e1 = exp(-pow((abs(nx) - .95) / .055, 2.)), sk = (v - .70) / .047, el = sqrt(nx * nx * 1.06 + sk * sk), rim = sqrt(nx * nx * 1.02 + pow((v - 1.) / .052, 2.));
          float ringed = .5 + .5 * sin(el * 15. - ripple[0].x * 15.); float wave = clamp(ripple[0].y * exp(-ripple[0].x * .9) + meet.x * .8, 0., 1.);
          col = mix(col, col * .82 + tint * .02 * lit, in0) + in1 * (tint * .035 * lit * (1.2 - v) + col * .25);
          col += lc * lit * (in0 * e1 * mix(.34, .10, smoothstep(.0, .9, v)) + smoothstep(.13, .0, abs(rim - 1.)) * (.10 + .16 * smoothstep(.2, 1., abs(nx))) + smoothstep(1.02, .96, el) * (.05 + .30 * smoothstep(.80, .98, el) + .34 * wave * ringed) + in0 * smoothstep(.07, .0, abs(v - .015)) * .28);
          float fy = -v, fw = 1.1 + fy * .9; col += tint * lit * .20 * smoothstep(-.02, .08, fy) * exp(-fy * 3.2) * smoothstep(fw, fw * .3, abs(g.x / 26.)) * (1. - in0) * (1. + .5 * tr); col *= 1. - .35 * (1. - in0) * smoothstep(-.02, .06, fy) * exp(-fy * 5.) * smoothstep(.5, .9, abs(nx) / fw) * smoothstep(1.6, 1.1, abs(nx) / fw); }
        // your own blanket, over which you look: it rises and sinks once in every bar, and more as long as the strings play
        { float u = (s.x - safe.x) / safe.z, h = safe.w * hill(u) * mix(.55, 1., smoothstep(.8, 1.6, safe.z / safe.w)), up = safe.w * .014 * breath, top = safe.y + safe.w - h - up, dn = (s.y - top) / safe.w;
          if (dn > -.01) {
            vec2 c1 = vec2(u * safe.z / safe.w, dn); float side = c1.x - .5 * safe.z / safe.w, run = side / (.55 + 1.9 * dn) * 2.6, a = smoothstep(-.0012, .0012, dn) * (1. - road);           // the folds run together towards your feet, in the middle
            float n0 = vn(vec2(run * 1.6, dn * 2.5)), n1 = vn(vec2(run * 1.6 + .10, dn * 2.5)), m0 = vn(vec2(run * 4.7 + n0 * 2., dn * 6. + 9.)), m1 = vn(vec2(run * 4.7 + .16 + n0 * 2., dn * 6. + 9.));
            float slope = ((n1 - n0) * 5.2 + (m1 - m0) * 1.7) * -sign(side), rib = .72 + .28 * smoothstep(.15, .5, abs(fract(run * 21. + n0 * 3.) - .5)), near = exp(-abs(u - .5) * 1.7);
            float edge = exp(-max(dn, 0.) * 70.) * .85 + exp(-max(dn, 0.) * 16.) * .22, light = (edge + max(0., slope) * exp(-max(dn, 0.) * 6.) * .8) * near * rib * (.34 + 1.05 * str + .12 * breath);
            col = mix(col, tint * light * gain * li * .5 * (lids < 4. ? smoothstep(-10., 90., lid(s, ly, lids * win.y, win)) : 1.), a); } }
        col += (hash(floor(s * .75) + floor(t * 9.) * 17.) - .5) * (.012 + .05 * sqrt(col.g)) ;                                                 // the grain of a mezzotint, alive like the dark when you look into it
        float a = hole > 0. ? 1. - smoothstep(-16., 26., open) : 1.;
        gl_FragColor = vec4(max(col, 0.), a); }` })); room.renderOrder = 10; over.add(room);

  // the strings: [x0,y0,x1,y1] in the room picture, thickest first
  const STR = [...[0, 1, 2, 3, 4, 5].map((i) => [i < 2 ? 366 : 394, i < 2 ? 639 + 6 * i : 622 + 6.4 * i, 527, 552 + 5.6 * i]), ...[3, 2, 1, 0].map((i) => [1494 + 5.6 * i, 597 - 2.4 * i, 1689 + 4 * i, 214 + 3 * i])];
  const SU = { win: E.win, map: E.map, amp: { value: new Float32Array(10) }, tint: { value: new THREE.Vector3() }, t: U.t };
  { const P = [], A = [], I = []; STR.forEach(([a, b, c, d], i) => { const l = Math.hypot(c - a, d - b), nx = -(d - b) / l, ny = (c - a) / l, n = 12; for (let k = 0; k <= n; k++) { const u = k / n, o = P.length / 3; for (const s of [-1, 1]) { P.push(mix(a, c, u), mix(b, d, u), 0); A.push(nx * s, ny * s, u, i); } if (k) I.push(o - 2, o - 1, o, o, o - 1, o + 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: SU,
      vertexShader: `attribute vec4 a; uniform vec2 win; uniform vec3 map; uniform float amp[10]; varying float e, v, u; void main(){ v = amp[int(a.w + .5)]; u = a.z; e = sign(a.x + a.y * .001) ; float w = 1.6 + v * 4.2 * sin(3.1416 * a.z) * (a.w > 5.5 ? 1.7 : 1.); vec2 p = (position.xy + a.xy * w) * map.z + map.xy; gl_Position = vec4(p.x / win.x * 2. - 1., 1. - p.y / win.y * 2., 0., 1.); }`,
      fragmentShader: `varying float e, v, u; uniform vec3 tint; void main(){ float k = abs(e), rim = mix(1., smoothstep(.2, .95, k), min(1., v * 1.4 * sin(3.1416 * u))); gl_FragColor = vec4(tint * v * (.18 + .75 * rim) * smoothstep(0., .06, u) * smoothstep(1., .94, u), 1.); }` })); m.frustumCulled = false; m.renderOrder = 11; over.add(m); var strings = m; }

  // ------------------------------------------------------------------ the arrival: a door closes on the scene before until only its light is left underneath
  const AU = { win: E.win, was: { value: tP }, a: { value: 0 }, ly: { value: 0 }, hole: { value: 0 }, t: U.t };
  const arrival = new THREE.Mesh(quad, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: AU,
    vertexShader: `varying vec2 s; uniform vec2 win; void main(){ s = vec2(position.x * .5 + .5, .5 - position.y * .5) * win; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: `varying vec2 s; uniform vec2 win; uniform sampler2D was; uniform float a, ly, hole, t; ${HOLE}
      float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      vec3 at(vec2 u){ return texture2D(was, vec2(u.x, 1. - u.y)).rgb; }
      void main(){
        float open = lid(s, ly, hole, win); if (hole > 0. && open > 26.) discard;
        vec2 u = s / win; float k = a / .36; k = clamp(k, 0., 1.); k = k * k * (3. - 2. * k); float th = (1. - k) * 2.35, c = cos(th), sn = sin(th), Dp = 1.25;
        float dv = c * Dp - (u.x - .5) * sn, w = dv > .001 ? u.x * Dp / dv : 9., z = Dp / (Dp + min(w, 1.) * sn), hy = win.y * .42, yb = hy + (ly - 3. - hy) * z, on = step(0., w) * step(w, 1.);
        float shut = smoothstep(.75, 1., k);
        vec3 col = at(u);
        float fl = smoothstep(ly - 4., ly + 30., s.y); vec3 spill = at(vec2(u.x, .55)) * .55 + at(vec2(u.x, .3)) * .3; col = mix(col, spill * exp(-(s.y - ly) / (win.y * .10)) * .6, fl * smoothstep(0., .7, k));               // the floor in front of the door
        if (on > .5 && s.y < yb + 1.) {                                                                                                         // the door: four panels, dark, a little light along its open edge
          vec2 d = vec2(w, (s.y - hy) / z / win.y + .42); float gr = hash(floor(vec2(d.x * 900., d.y * 60.))) * .3 + .7; vec3 room = at(vec2(.5, .5)) * .3 + .08;
          vec2 pn = abs(vec2(fract(d.x * 2.) - .5, d.y < .40 ? (d.y - .12) / .5 : (d.y - .62) / .30)); float e = max(pn.x - .33, pn.y - .5); float bev = smoothstep(.02, .0, abs(e)) ;
          vec3 wood = room * (.10 + .10 * bev) * gr * (1. - shut * .9); wood += room * 1.6 * smoothstep(.985, 1., w) * (1. - shut); col = mix(col, wood, smoothstep(yb + 1., yb - 1., s.y)); }
        float line = smoothstep(4.6, 2.2, abs(s.y - ly)); vec3 lc = at(vec2(u.x, .5)) * .5 + at(vec2(u.x, .25)) * .25 + at(vec2(u.x, .75)) * .25; lc = lc / max(.25, max(lc.r, max(lc.g, lc.b))) ; lc = mix(lc, vec3(1., .97, .88), smoothstep(.34, .55, a));
        float d2 = abs(s.y - ly); col += lc * (line + .22 * exp(-d2 / 10.) + .07 * exp(-d2 / 70.)) * smoothstep(.55, .95, k);
        col *= 1.; col += (hash(floor(s * .75) + floor(t * 9.)) - .5) * .02 * shut;
        gl_FragColor = vec4(max(col, 0.), hole > 0. ? 1. - smoothstep(-16., 26., open) : 1.); }` })); arrival.renderOrder = 20; over.add(arrival);

  // ------------------------------------------------------------------ where things are in this window
  const lay = { S: 1, w: 1, h: 1, bx: 0, ly: 0, m: [0, 0, 1] };
  function layout(s, t = 0) {
    const w = size.w, h = size.h, tallish = cl((1.25 - s.w / s.h) / .5); lay.w = w; lay.h = h;
    lay.S = Math.max(.5, Math.min(1.15, s.h / 966)) * mix(1, .82, tallish); lay.bx = s.x + s.w * .34;
    const pw = Math.max(s.w * .92, s.h / .88 * (PW / PH)) * mix(1, .80, tallish) * mix(glide(LOOK, t, 3), 1 + (glide(LOOK, t, 3) - 1) * .5, tallish), k = pw / PW; lay.ly = s.y + s.h * glide(LOOK, t, 4);
    const narrow = cl((1700 - s.w / k) / 700), c = mix(glide(LOOK, t, 1), glide(LOOK, t, 2), narrow); lay.m = [s.x + s.w / 2 - c * k, lay.ly - LY * k, k];
  }
  const zoom = (t) => path([[bar[29] - .6, 1], [bar[30], .5], [B(32, 1), .5], [B(32, 4), 1]], t);
  function sized() { layout(safe, 0); E.win.value.set(size.w, size.h); cam.right = size.w; cam.top = size.h; cam.updateProjectionMatrix(); sow(); }
  sized();

  function draw(f) {
    const t = f.t; layout(f.safe ?? safe, t); U.t.value = t; const S = lay.S, W = size.w, h = size.h;
    const hole = t < 147 ? ss(T.open[0], T.open[1], t) : 1 - ss(T.shut[0], T.shut[1], t), full = h * 1.9, ar = f.enter < 1;
    renderer.setRenderTarget(null); renderer.setClearColor(0, 1); renderer.clear();
    let bikeY = lay.ly;
    // ---- summer
    if (hole > 0) {
      const z = zoom(t), x = X(t), hy = hill(x), k = S * z, dusk = ss(bar[32] - 1.5, B(32, 4), t); U.dusk.value = dusk;
      const base = mix(lay.ly, (f.safe ?? safe).y + (f.safe ?? safe).h * mix(.68, .62, 1 - z), Math.min(ss(T.open[0] + .4, T.open[1] + 3, t), 1 - ss(B(32, 1), T.shut[1] - .3, t))) + hy * .35 * k; bikeY = base - hy * k;
      const n = paper; renderer.setClearColor(new THREE.Color(mix(n.x, .21, dusk), mix(n.y, .30, dusk), mix(n.z, .43, dusk)), 1); renderer.clear();
      const come = 1 - ss(bar[25] - .5, bar[25] + 3.4, t), slope = Math.atan2(hill(x + 70) - hill(x - 70), 140);
      cyc.position.set(x - come * 900, hill(x - come * 900) - 6, 0); cyc.rotation.z = slope; const a = -ticks(t) / 18 * 2 * Math.PI;
      spokes.forEach((m, i) => { const [wx, wy] = WHEEL[i], c = Math.cos(slope), q = Math.sin(slope); m.position.set(cyc.position.x + wx * c - wy * q, cyc.position.y + wx * q + wy * c, 0); m.rotation.z = a + i; });
      const b = N.last('bass', t); U.nod.value = b ? Math.exp(-b.age * 2.6) * Math.sin(b.age * 10) * .09 : 0; U.wind.value = N.level('strings', t);
      who.forEach((w, i) => { const q = N.last(w, t), on = q ? ss(0, .25, q.age) * (1 - ss(q.d - .1, q.d + .5, q.age)) : 0, u = t - first[i]; SING.on.value[i] = on; SING.up.value[i] = u < 0 ? 0 : 1 - Math.exp(-u * 4) * Math.cos(u * 6); SING.way.value[i] = q ? .13 * (q.i % 2 ? 1 : -1) * Math.sin(ss(0, .8, q.age) * 1.57) * on : 0; });
      const far1 = ss(1, .5, z), sr = mix(92, 60, far1); sun.position.set(x + mix((W * mix(.72, .77, cl((W - 400) / 800)) - lay.bx) / k, 760, far1) - (t - 147) * 3, mix(470, 300, far1) - dusk * 60, 0); sun.scale.set(sr, sr, 1);
      for (let i = 0; i < 4; i++) { const n = VB[VB.findLastIndex((v) => v[0] <= t) - i], age = n ? t - n[0] : 99; SUN.rings.value[i].set(1 + 1.9 * (1 - Math.exp(-age * 1.1)), n ? .11 * Math.exp(-age * .75) : 0); }
      const row = mix(800, 2400, ss(.52, .96, z)); U.cut.value = row / 2;
      const up = Math.ceil((base / k + 200) / row), down = Math.ceil(((h - base) / k) / row);
      for (let r = up; r >= -down; r--) { if (z > .97 && r) continue; world.scale.set(k, k, 1); world.position.set(lay.bx - (x + (r & 1 ? 1130 : 0)) * k, h - base + r * row * k, 0); renderer.render(summer, cam); }
    }
    // ---- the room
    const dark = Math.max(ss(T.grow[0], T.grow[1] - .4, t) * (t < 150 ? 1 : 0), t > 150 ? 1 - ss(T.shrink[0], T.shrink[1] + 2.5, t) : 0), eyes = Math.pow(ss(.6, 13, t), 1.2);
    room.visible = strings.visible = hole < 1 || t < T.open[0] || t > T.shut[0];
    if (room.visible) {
      const [mx, my, mk] = lay.m; E.map.value.set(mx, my, mk); E.ly.value = lay.ly; E.hole.value = hole > 0 ? hole * full : 0; E.gain.value = (1 - dark) * eyes; E.glow.value = glass(t); E.warm.value = warm(t);
      const g = t < 150 ? ss(T.grow[0], T.grow[1], t) : 1 - ss(T.shrink[0], T.shrink[1], t); E.ext.value.set(mix(mx + LX0 * mk, -40, g), mix(mx + LX1 * mk, W + 40, g)); E.bright.value = ss(0, 1.2, t); E.lids.value = path(LIDS, t);
      for (let i = 0; i < 2; i++) { const n = N.parts.bass[N.count('bass', t) - 1 - i]; E.ripple.value[i].set(n ? t - n[0] : 99, n ? Math.min(1, n[3] * 2.2) : 0); }
      { const a = N.parts.hum.at(-1)[0], u = t - a; E.meet.value.set(u < 0 ? 0 : ss(0, .6, u) * Math.exp(-u / 2.6), u < 0 ? 0 : 34 * (1 - Math.exp(-u / 2.4))); }
      for (let i = 0; i < 3; i++) { const n = N.parts.marimba[N.count('marimba', t) - 1 - i], age = n ? t - n[0] : 99; E.boards.value[i].set(LX0 + place(n ? n[2] : 60) * (LX1 - LX0), n ? Math.min(1, age / .03) * Math.exp(-age / .7) : 0); }
      const x1 = LX0 + her(t) * (LX1 - LX0), x2 = LX0 + her(t - .13) * (LX1 - LX0), vis = (x) => ss(LX0 - 60, LX0 + 10, x) * (1 - ss(LX1 - 10, LX1 + 60, x)) * (1 - dark); E.feet.value.set(x1 + 31, x2 - 31, vis(x1 + 31), vis(x2 - 31));
      const sv = f.safe ?? safe, br = N.bar(t), be = N.beat(t) - N.beat(bar[br]), bl = br + 1 < bar.length ? N.beat(bar[br + 1]) - N.beat(bar[br]) : 5; E.safe.value.set(sv.x, sv.y, sv.w, sv.h); E.str.value = N.level('strings', t);
      E.breath.value = (.5 - .5 * Math.cos(2 * Math.PI * be / bl)) * (.8 + 2.2 * E.str.value);
      E.sleep.value.set(t > T.guitarSleeps ? 1 : 0, t > T.bassSleeps ? 1 : 0); E.door.value = ss(T.door, T.door + 5.5, t);
      const c0 = t < 100 ? VB[0][0] : VB.find((v) => v[0] > 171)[0], car = (t - c0 + 1.3) / 6.4; E.beam.value.set(mix(-150, 2250, Math.pow(cl(car), 1.25)), car > 0 && car < 1 ? (t < 100 ? 1 : .42) * ss(0, .12, car) * (1 - ss(.75, 1, car)) * (.62 + .75 * N.hit('vibes', t, .5) / .56) : 0);
      E.pluck.value.set(Math.min(1, 1.6 * N.hit('guitar', t, .5)), Math.min(1, 1.3 * N.hit('bass', t, .8)));
      const A = SU.amp.value; A.fill(0); for (const q of N.now('guitar', t)) { const i = cl([40, 45, 50, 55, 59, 64].filter((o) => o <= q.pitch).length - 1, 0, 5); A[i] = Math.max(A[i], Math.min(1.1, q.v * 2.9) * Math.exp(-q.age * 1.5)); }
      for (const q of N.now('bass', t)) { const i = 6 + cl([28, 33, 38, 43].filter((o) => o <= q.pitch).length - 1, 0, 3); A[i] = Math.max(A[i], Math.min(1.1, q.v * 2) * Math.exp(-q.age * .9)); }
      const wa = E.warm.value, l = E.gain.value * (.6 + .5 * E.glow.value) * ss(.25, 1.1, E.lids.value); SU.tint.value.set(mix(.8, 1.05, wa) * l, mix(.92, .9, wa) * l, mix(1.05, .66, wa) * l);
    }
    arrival.visible = ar; if (ar) { AU.a.value = f.enter; AU.ly.value = hole > .5 ? bikeY : lay.ly; AU.hole.value = f.enter < .42 ? 0 : Math.pow(ss(.42, .94, f.enter), 1.4) * full; }
    if (room.visible || ar) renderer.render(over, cam0);
  }
  await kit.warm(renderer, summer, cam); await kit.warm(renderer, over, cam0);
  return { draw, size: sized, end() {} };
}
