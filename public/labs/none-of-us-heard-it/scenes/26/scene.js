// Song 26, "Half of What's Left". Two old people in bed, a wall, and next door, in the dark, the thing that makes the music.
// World: one unit is a thousandth of the room's height, y = 0 is the floor, x = 0 the middle of the party wall, z towards us. README.md says the rest.
export const arrives = 'own';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const sec = (b) => .35 + b * .503968, beat = (t) => (t - .35) / .503968;
const CRASH = sec(276), LIFT = sec(292), LAST = sec(324), GO = sec(388), STOP = sec(420), WALL = 85, GAP = 760, BED = 874 / 1007;       // BED: units for one pixel of the painted bed
const tiltOf = (p) => p > 0 ? .87 * 2 ** (-(p - 41) / 6) : 0;                                                                         // the disc: an octave higher, a quarter of the tilt

export default async function scene({ kit, size, song, signal }) {
  const [N, M, BR] = await Promise.all([kit.notes(), kit.json('media/motion.json'), kit.json('media/bricks.json')]);
  const { THREE, renderer } = await kit.three({ antialias: true }); renderer.autoClear = false;
  const world = new THREE.Scene(), front = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 2, 200, 9000), flat = new THREE.OrthographicCamera(0, 1, 0, 1, -3000, 3000);
  const S = await kit.sheet('things'), tex = {}; for (const f of ['bed', 'fists', 'knock', 'sill', 'pillow', 'wall', 'paper', 'boards', 'stripes']) tex[f] = await kit.texture(f + '.webp'); const old = kit.before();
  for (const t of [...Object.values(tex), S.texture]) { t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; } old.texture.colorSpace = THREE.NoColorSpace; old.texture.needsUpdate = true;
  for (const k of ['paper', 'boards', 'stripes']) { tex[k].wrapS = THREE.RepeatWrapping; tex[k].wrapT = THREE.MirroredRepeatWrapping; }

  // ---- wax crayon: a grain that decides where the light takes and where the dark paper stays ----
  const R = kit.random(26), G = 256, gd = new Uint8Array(G * G * 4), g0 = new Float32Array(G * G); for (let i = 0; i < G * G; i++) g0[i] = R();
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const q = (a, b) => g0[((y + b + G) % G) * G + (x + a + G) % G], v = clamp(((q(0, 0) * 2 + q(1, 0) + q(0, 1) + q(1, 1) + q(0, 2) + q(1, -1)) / 7 - .5) * 1.9 + .5), i = (y * G + x) * 4; gd[i] = gd[i + 1] = gd[i + 2] = v * 255; gd[i + 3] = 255; }
  const grain = new THREE.DataTexture(gd, G, G); grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.magFilter = grain.minFilter = THREE.LinearFilter; grain.needsUpdate = true;
  const U = { uGrain: { value: grain }, uMoon: { value: new THREE.Vector4(700, 520, 760, 620) }, uNight: { value: 1 }, uNext: { value: 0 }, uLamp: { value: new THREE.Vector2(-820, 640) }, uHole: { value: 0 }, uSweep: { value: 0 }, uMoonI: { value: 1 }, uDim: { value: 0 } };
  const VS = `varying vec2 vUv; varying vec3 vW; varying vec3 vN; varying vec4 vC;
    #ifdef PIECE
    attribute vec4 piece;
    #endif
    void main(){ vUv = uv; vC = vec4(1.);
      #ifdef PIECE
      vUv = piece.xy + uv * piece.zw;
      #endif
      vec4 p = vec4(position, 1.); vec3 n = normal;
      #ifdef USE_INSTANCING
      p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
      #endif
      p = modelMatrix * p; vW = p.xyz; vN = normalize(mat3(modelMatrix) * n); gl_Position = projectionMatrix * viewMatrix * p; }`;
  const FS = `uniform sampler2D map, uGrain; uniform vec4 uMoon; uniform vec2 uLamp, uRep; uniform vec3 uCol; uniform float uNight, uNext, uHole, uSweep, uMoonI, uDim, uSelf, uAlpha, uRound; varying vec2 vUv; varying vec3 vW, vN; varying vec4 vC;
    void main(){ vec4 c = vec4(uCol, 1.);
      #ifdef MAP
      c = texture2D(map, vUv * uRep); c.rgb *= uCol;
      #endif
      c.a *= uAlpha; if (c.a < .02) discard;
      vec2 gp = vW.xy + vec2(vW.z * .7, vW.z * .4);
      float g = texture2D(uGrain, gp / 330.).r * .6 + texture2D(uGrain, gp / 97.).r * .4;
      #ifndef MAP
      c.rgb *= .86 + .28 * g;
      #endif
      float sh = uRound > 0. ? clamp(dot(normalize(vN), normalize(vec3(-.35, .62, .7))) * .75 + .35, 0., 1.) : 1.;
      vec3 dark, lit; float l;
      if (vW.x < 0.) {                                                   // next door: nothing, until the lamp comes on
        float d = length((vW.xy - uLamp) * vec2(.8, 1.));
        l = uNext * 2.1 - d / 900.; dark = c.rgb * mix(vec3(.022, .020, .026), vec3(.17, .21, .29), uDim); lit = c.rgb * vec3(1.08, .98, .80);
        l = min(l, uNext * 1.6);
      } else {                                                           // the bedroom: street light from the window, later the light through the hole
        float m = 1. - length((vW.xy - uMoon.xy) / uMoon.zw); l = uMoonI * (m * 1.25 + .42);
        vec2 h = vW.xy - vec2(60., 600.); float a = abs(h.y + h.x * .10) / (abs(h.x) + 140.); float w = uHole * (1.55 - length(h) / 1500. - a * 1.3 + uSweep * .22);
        dark = c.rgb * mix(vec3(.035, .045, .07), vec3(.30, .38, .50), uNight); lit = c.rgb * mix(vec3(.88, .96, 1.0), vec3(1.10, 1.0, .82), clamp(w * 1.4, 0., 1.)); l = max(l, w);
      }
      float s = smoothstep(.36, .60, l * (uRound > 0. ? mix(.45, 1.15, sh) : 1.) + (g - .5) * .62);
      c.rgb = mix(mix(dark, lit, s), c.rgb, uSelf);
      gl_FragColor = c; }`;
  const mats = []; const paint = (map, { col = [1, 1, 1], rep = [1, 1], self = 0, alpha = 1, clear = true, piece = false, round = 0, side = THREE.FrontSide } = {}) => {
    const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: clear, depthWrite: !clear, side, defines: { ...(map ? { MAP: 1 } : {}), ...(piece ? { PIECE: 1 } : {}) },
      uniforms: { ...U, map: { value: map }, uCol: { value: new THREE.Vector3(...col) }, uRep: { value: new THREE.Vector2(...rep) }, uSelf: { value: self }, uAlpha: { value: alpha }, uRound: { value: round } } }); mats.push(m); return m; };
  const box = (x0, x1, y0, y1, z, mat, order = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); m.renderOrder = order; world.add(m); return m; };
  const at = (n) => { const q = S.at(n), [W, H] = [S.texture.image.width, S.texture.image.height]; return q; };
  const SW = 1 / (await kit.json('media/things.json')).size[0], SH = 1 / (await kit.json('media/things.json')).size[1], uvOf = (n) => { const q = S.at(n); return [q.x * SW, 1 - (q.y + q.h) * SH, q.w * SW, q.h * SH]; };
  const thingMat = paint(S.texture, {}), thing = (n, tall, order, parent = world, mat = thingMat) => { const q = S.at(n), g = new THREE.PlaneGeometry(tall * q.w / q.h, tall); g.translate(0, tall / 2, 0); const [u, v, w, h] = uvOf(n), a = g.attributes.uv; for (let i = 0; i < 4; i++) a.setXY(i, u + a.getX(i) * w, v + a.getY(i) * h); const m = new THREE.Mesh(g, mat); m.renderOrder = order; parent.add(m); return m; };

  // ---- the stage ----
  const BACK = -420, FRONT = 330;
  box(WALL, 3400, 0, 2600, BACK, paint(tex.paper, { rep: [(3400 - WALL) / 400, 2600 / 218], clear: false }));
  box(-3600, -WALL, 0, 2600, BACK, paint(tex.stripes, { rep: [3500 / 400, 2600 / 640], clear: false }));
  box(-WALL - 30, WALL + 30, 0, 2600, BACK + 4, paint(tex.wall, { col: [.62, .55, .52], rep: [1.35, 2.6], clear: false })); tex.wall.wrapS = tex.wall.wrapT = THREE.RepeatWrapping; tex.wall.needsUpdate = true;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(7000, FRONT - BACK), paint(tex.boards, { rep: [7000 / 620, 1.6], clear: false })); floor.rotation.x = -Math.PI / 2; floor.position.set(-100, 0, (FRONT + BACK) / 2); world.add(floor);
  box(WALL, 3400, 0, 44, BACK + 8, paint(null, { col: [.16, .12, .10], clear: false })); box(-3600, -WALL, 0, 46, BACK + 8, paint(null, { col: [.93, .87, .78], clear: false })); box(-3600, 3400, -46, 0, FRONT, paint(null, { col: [.30, .20, .13], clear: false })); box(-3600, 3400, -2400, -46, FRONT, paint(null, { col: [.02, .03, .035], clear: false, self: 1 }));

  // ---- the wallpaper: one flower for every key of the piano, open while its note sounds ----
  const FL = []; for (let r = 0; r < 13; r++) for (let q = 0; q < 26; q++) FL.push([170 + q * 118 + (r % 2) * 59, 96 + r * 148]);
  const quad = new THREE.PlaneGeometry(1, 1), O = new THREE.Object3D(), many = (geo, mat, n, order) => { const m = new THREE.InstancedMesh(geo.clone(), mat, n); m.frustumCulled = false; m.renderOrder = order; m.geometry.setAttribute('piece', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); return m; };
  const sheetMat = paint(S.texture, { piece: true }), buds = many(quad, sheetMat, FL.length, 1), blooms = many(quad, paint(S.texture, { piece: true, self: .42 }), 240, 2); world.add(buds, blooms);
  const qb = uvOf('bud'), qo = uvOf('bloom'), bw = S.at('bud'), ow = S.at('bloom');
  FL.forEach(([x, y], i) => { if (y === 540 && x < 300) return; O.position.set(x, y, BACK + 3); O.rotation.set(0, 0, 0); O.scale.set(78 * bw.w / bw.h, 78, 1); O.updateMatrix(); buds.setMatrixAt(i, O.matrix); buds.geometry.attributes.piece.setXYZW(i, ...qb); });
  for (let i = 0; i < 240; i++) blooms.geometry.attributes.piece.setXYZW(i, ...qo);
  const wild = (t) => t < sec(84) ? 0 : t < sec(148) ? .7 : t < sec(180) ? .25 : t < sec(212) ? .85 : t < sec(228) ? .4 : t < CRASH ? 1 : t < LAST ? .2 : 1;
  // a key has its flower; in the choruses every octave above and beside it joins in
  const flowerOf = (p, n, w) => FL[clamp(6 - (p % 4) - Math.round(w * ((n * 7) % 5 - 2)), 1, 7) * 26 + clamp(Math.round((p - 36) / 4.2) + Math.round(w * ((n * 5) % 7 - 3)), 0, 23)];

  // ---- on the wall: plates that roll as the disc rolls, the clock, the lamp ----
  const plateMat = paint(S.texture, { side: THREE.DoubleSide }), plates = [[300, 742, 176], [505, 838, 128], [690, 726, 150]].map(([x, y, d], i) => { const p = new THREE.Group(), m = thing('plate', d, 5, p, plateMat); m.position.y = -d / 2; p.position.set(x, y, BACK + 40); world.add(p); const s = new THREE.Mesh(new THREE.CircleGeometry(d / 2, 32), paint(null, { col: [0, .05, .07], alpha: .45 })); s.position.set(x + 12, y - 14, BACK + 6); s.renderOrder = 4; world.add(s); return { p, d, s, i, x, y }; });
  const shelf = box(1240, 1420, 688, 704, BACK + 70, paint(null, { col: [.17, .13, .11], clear: false })), clock = thing('clock', 150, 6); clock.position.set(1330, 704, BACK + 80);
  const hands = [[7, 48], [9, 32]].map(([w, l]) => { const g = new THREE.PlaneGeometry(w, l); g.translate(0, l / 2 - 4, 0); const m = new THREE.Mesh(g, paint(null, { col: [.13, .11, .1] })); m.renderOrder = 7; m.position.set(1, 69.5, 3); clock.add(m); return m; });
  const lampG = new THREE.Group(), cord = new THREE.Mesh(new THREE.PlaneGeometry(5, 1500), paint(null, { col: [.08, .07, .07] })); lampG.position.set(960, 2300, -160); cord.position.y = -750; const shade = thing('lamp', 300, 6, lampG); shade.position.y = -1630; cord.renderOrder = 6; lampG.add(cord); world.add(lampG);

  // ---- the party wall: the painted bricks, three deep; the ones in the middle can be knocked out ----
  const D = 3, bricks = []; for (let z = 0; z < D; z++) BR.bricks.forEach(([x0, y0, x1, y1], i) => { const k = 1000 / BR.h, w = 2 * WALL / BR.w, r = kit.random(z * 100 + i + 1), cy = 1000 - (y0 + y1) / 2 * k; bricks.push({ x: ((x0 + x1) / 2 - BR.w / 2) * w, y: cy, z: -65 - z * 140, w: (x1 - x0) * w, h: (y1 - y0) * k, uv: [x0 / BR.w, 1 - y1 / BR.h, (x1 - x0) / BR.w, (y1 - y0) / BR.h], a: r(), b: r(), c: r(), d: r(), hole: cy > 330 && cy < 905 }); });
  for (let k = 1; k < 5; k++) BR.bricks.forEach(([x0, y0, x1, y1], i) => { const s = 1000 / BR.h, w = 2 * WALL / BR.w, cy = 1000 * k * .985 + 1000 - (y0 + y1) / 2 * s; if (cy < 2500 && k < 3) bricks.push({ x: ((x0 + x1) / 2 - BR.w / 2) * w, y: cy, z: -65, w: (x1 - x0) * w, h: (y1 - y0) * s, uv: [x0 / BR.w, 1 - y1 / BR.h, (x1 - x0) / BR.w, (y1 - y0) / BR.h], a: 0, b: 0, c: 0, d: 0, hole: false }); });
  const wall = many(new THREE.BoxGeometry(1, 1, 1), paint(tex.wall, { piece: true, clear: false, round: 0 }), bricks.length, .6); bricks.forEach((b, i) => wall.geometry.attributes.piece.setXYZW(i, ...b.uv)); world.add(wall);
  const HOLES = [16, 116, 196, 236, 256, 276, 420].map(sec), stopped = (from, t) => { for (const h of HOLES) if (from < h - .02 && t >= h) return 1 - smooth(h, h + .18, t); return 1; };
  const FISTS = [[], [], [], []]; N.parts.knocks.filter((n) => n[0] > LIFT - .1 && n[3] > .5).forEach((n, i) => FISTS[[0, 2, 1, 3][i % 4]].push(n));
  // which knock takes which brick: from the middle of the hole outwards
  const knocks = N.parts.knocks.filter((n) => n[0] > LIFT - .1), hole = bricks.filter((b) => b.hole).sort((p, q) => (Math.abs(p.y - 600) + p.a * 120 - p.z * .15) - (Math.abs(q.y - 600) + q.a * 120 - q.z * .15));
  hole.forEach((b, i) => { const k = i / hole.length, want = k < .5 ? mix(sec(306), LAST, k * 2) : mix(LAST + 1, sec(374), (k - .5) * 2); b.t = (knocks.find((n) => n[0] >= want) ?? knocks.at(-1))[0]; b.i = i; });
  const G9 = 2300, fallen = (b, t) => { const T = t - b.t, dir = b.i % 3 === 0 ? 1 : -1, vx = dir * (150 + 330 * b.b), vy = 120 + 260 * b.c, vz = 120 + 420 * b.d, y1 = 26 + (b.i % 5 === 0 ? 40 : 0), te = (vy + Math.sqrt(vy * vy + 2 * G9 * Math.max(0, b.y - y1))) / G9, s = Math.min(T, te); return [b.x + vx * s, b.y + vy * s - G9 * s * s / 2, Math.min(250, b.z + vz * s + 40), dir * s * (3 + 5 * b.a), T > te ? 1 : 0, te]; };

  // ---- the bed and who is in it ----
  const bed = new THREE.Group(); world.add(bed);
  // every pose is one painting on a grid, so that its soft parts can be pulled about. Parts: [middle x, y, reach x, y, kind] in pixels of the first bed painting;
  // kind 1 is a fist: everything to its left goes with it, and the sleeve behind it stretches
  const pose = (map, h, off, parts, w = 1007, ox = 0) => { const g = new THREE.PlaneGeometry(w * BED, h * BED, 56, 48); g.translate((w / 2 - ox) * BED, (832 + off - h / 2) * BED, 0); const m = new THREE.Mesh(g, paint(map)); m.renderOrder = 10; m.frustumCulled = false; m.visible = false; bed.add(m); const rest = g.attributes.position.array.slice(), soft = []; for (let j = 0; j < rest.length; j += 3) { const X = rest[j] / BED, Y = 832 - rest[j + 1] / BED; if (parts.some(([cx, cy, rx, ry, fist]) => Math.hypot((fist && X < cx ? 0 : X - cx) / rx, (Y - cy) / ry) < 1.55)) soft.push(j); } return { map, m, parts, rest, soft, push: parts.map(() => [0, 0, 0]) }; };
  const POSE = { sit: pose(tex.bed, 865, 0, [[250, 120, 118, 175], [488, 265, 118, 128], [872, 545, 120, 70]]),
    fists: pose(tex.fists, 980, 115, [[375, 15, 120, 105], [325, 262, 118, 100], [112, 2, 92, 52, 1], [92, 96, 100, 52, 1], [116, 308, 42, 30, 1], [142, 356, 46, 34, 1]]),
    knock: pose(tex.knock, 865, 0, [[246, 123, 118, 175], [484, 268, 118, 128], [872, 545, 120, 70], [-72, 290, 196, 150, 1]], 1197, 190),
    pillow: pose(tex.pillow, 865, 0, [[246, 123, 122, 175], [560, 260, 175, 180], [872, 545, 120, 70]]),
    sill: pose(tex.sill, 950, 85, [[400, 45, 112, 112], [375, 315, 108, 92]]) };
  POSE.knock.m.material.depthTest = false;                                 // his arm reaches over the front of the wall
  const EK = { knock: [[214, 121], [285, 120], [446, 276], [518, 279]], pillow: [[214, 122], [283, 121], [511, 282], [575, 283]] }, RAPS = N.parts.knocks.filter((n) => n[0] < LIFT - 1 && n[0] > 99 && (n[0] < 120 || n[0] > 142)).map((n) => n[0]), TURNS = [[99.16, 'knock'], [101.0, 'sit'], [119.31, 'knock'], [120.35, 'sit'], [sec(252), 'pillow'], [CRASH, 'sit'], [142.45, 'knock'], [144.6, 'sit'], [LIFT - .36, 'fists'], [GO + .6, 'sill'], [STOP + .05, 'sit']];
  const stick = thing('stick', 100, 9.5, bed); stick.geometry.translate(174, -21, 0); stick.scale.y = -1; stick.visible = false;
  const warp = (P, x, y) => { let dx = 0, dy = 0; const X = x / BED, Y = 832 - y / BED; P.parts.forEach(([cx, cy, rx, ry, fist], i) => { const q = P.push[i]; if (!q[0] && !q[1] && !q[2]) return; const d = Math.hypot((fist && X < cx ? 0 : X - cx) / rx, (Y - cy) / ry); if (d >= 1.55) return; const w = 1 - smooth(.72, 1.55, d); dx += w * (q[0] + (fist ? 0 : (Y - cy - ry) * -q[2] * BED)); dy += w * (q[1] + (X - cx) * -q[2] * BED * .6); }); return [dx, dy]; };
  const px = (x, y) => [x * BED, (832 - y) * BED], EY = [[218, 117.5, 25, 25], [288.5, 117, 23, 24], [449.5, 273.5, 22, 22], [525, 277, 21.5, 22]], glow = paint(null, { col: [.98, .965, .92] }), glowU = glow.uniforms.uSelf, pup = paint(null, { col: [.06, .05, .05], self: 1 });
  const eyes = EY.map(([x, y, rx, ry], i) => { const [ex, ey] = px(x, y), w = new THREE.Mesh(new THREE.CircleGeometry(1, 28), glow), p = new THREE.Mesh(new THREE.CircleGeometry(6.6 * BED, 20), pup), lid = thing('lid' + i, (ry * 2 + 8) * BED, 14, bed); w.scale.set((rx - 2.5) * BED, (ry - 2.5) * BED, 1); w.position.set(ex, ey, 1); w.renderOrder = 12; p.renderOrder = 13; lid.position.set(ex, 0, 3); lid.geometry.translate(0, -(ry * 2 + 8) * BED, 0); bed.add(w, p); return { ex, ey, rx: rx * BED, ry: ry * BED, w, p, lid, top: ey + (ry + 4) * BED }; });
  // the pupils of the pose with the fists; the whites are in the painting
  const [EF, ES] = [[[289, -6, 5, 9], [330, -1, 10, 9], [228, 283, 6, 8], [284, 290, 9, 9]], [[322, 20, 1.5, 7], [362, 26.5, 8, 11], [308, 317.5, 4.5, 9]]].map((list) => list.map(([x, y, rx, ry]) => { const [ex, ey] = px(x, y), p = new THREE.Mesh(new THREE.CircleGeometry(5.6 * BED, 18), pup); p.renderOrder = 13; bed.add(p); return { ex, ey, rx: rx * BED, ry: ry * BED, p }; }));
  // springs under the bed, one for each step of the bass
  const sc = document.createElement('canvas'); sc.width = 64; sc.height = 128; { const c = sc.getContext('2d'); c.strokeStyle = '#17130f'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(i % 2 ? 56 : 8, 6 + i * 14.5); c.stroke(); }
  const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.NoColorSpace; const springs = [...Array(9)].map((_, i) => { const g = new THREE.PlaneGeometry(46, 78); g.translate(0, -39, 0); const m = new THREE.Mesh(g, paint(st, { col: [2.4, 2.4, 2.4] })); m.position.set(150 + i * 66, 82 * 1.02, -4); m.renderOrder = 9; bed.add(m); return m; });

  // ---- the stool, the glass, his teeth ----
  const stoolG = new THREE.Group(); world.add(stoolG); const stool = thing('stool', 215, 20, stoolG); const glassG = new THREE.Group(); glassG.position.set(0, 196, 6); stoolG.add(glassG);
  const upper = thing('upper', 41, 22, glassG), lower = thing('lower', 51, 22, glassG), glass = thing('glass', 218, 24, glassG);

  // ---- next door: a steel disc with forty-four teeth, as tall as the room, in a bronze dish ----
  const RAD = 440, sh = new THREE.Shape(), T44 = 44; for (let i = 0; i < T44; i++) { const a = i / T44 * 2 * Math.PI, w = 2 * Math.PI / T44, h = i === 5 ? 6 : 26; for (const [f, q] of [[-.5, 0], [-.24, h], [.24, h], [.499, 0]]) sh[i || f > -.5 ? 'lineTo' : 'moveTo']((RAD + q - 26) * Math.cos(a + f * w), (RAD + q - 26) * Math.sin(a + f * w)); }
  const steelC = document.createElement('canvas'); steelC.width = steelC.height = 1024; { const c = steelC.getContext('2d'), r = kit.random(5); c.translate(512, 512); c.fillStyle = '#c3c6bb'; c.fillRect(-512, -512, 1024, 1024);
    for (let i = 0; i < 1500; i++) { const a = Math.floor(r() * 4) * Math.PI / 2 + (r() + r() + r() - 1.5) * .62, q = 90 + r() * 400; c.strokeStyle = `rgba(248,244,226,${.12 + r() * .3})`; c.lineWidth = 1.5 + r() * 4; c.beginPath(); c.arc(0, 0, q, a, a + .06 + r() * .22); c.stroke(); }                        // the sheen, four beams
    for (let i = 0; i < 1300; i++) { const a = Math.floor(r() * 4) * Math.PI / 2 + Math.PI / 4 + (r() + r() + r() - 1.5) * .6, q = 90 + r() * 400; c.strokeStyle = `rgba(58,72,80,${.10 + r() * .26})`; c.lineWidth = 1.5 + r() * 4; c.beginPath(); c.arc(0, 0, q, a, a + .05 + r() * .24); c.stroke(); }
    const ring = (q, w, col) => { for (let i = 0; i < 90; i++) { const a = r() * 6.3; c.strokeStyle = col; c.globalAlpha = .75; c.lineWidth = w * (.75 + r() * .4); c.beginPath(); c.arc(0, 0, q + (r() - .5) * 3, a, a + .3); c.stroke(); } c.globalAlpha = 1; }; ring(446, 10, '#1f2b31'); ring(268, 30, '#d9654c'); ring(250, 5, '#1f2b31'); ring(286, 5, '#1f2b31'); ring(150, 6, '#1f2b31');
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c.fillStyle = '#1f2b31'; c.beginPath(); c.arc(355 * Math.cos(a), 355 * Math.sin(a), 26, 0, 7); c.fill(); } c.fillStyle = '#c4902a'; c.beginPath(); c.arc(0, 0, 84, 0, 7); c.fill(); ring(84, 9, '#1f2b31'); c.fillStyle = '#1f2b31'; c.beginPath(); c.arc(0, 0, 24, 0, 7); c.fill(); }
  const steel = new THREE.CanvasTexture(steelC); steel.colorSpace = THREE.NoColorSpace; steel.anisotropy = 4;
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 46, bevelEnabled: false }); geo.translate(0, 0, -23); { const a = geo.attributes.uv, p = geo.attributes.position; for (let i = 0; i < p.count; i++) a.setXY(i, .5 + p.getX(i) / (2 * RAD), .5 + p.getY(i) / (2 * RAD)); }
  const wheel = new THREE.Mesh(geo, paint(steel, { clear: false, round: 1 })); wheel.matrixAutoUpdate = false; world.add(wheel); const wheelS = new THREE.Mesh(new THREE.CircleGeometry(RAD, 60), paint(null, { col: [.03, .03, .03], self: 1, alpha: .42, side: THREE.DoubleSide })); wheelS.matrixAutoUpdate = false; wheelS.frustumCulled = false; wheelS.renderOrder = 1; world.add(wheelS); const WX = -800, WZ = -60;
  // the bowl in two halves: the front one is always drawn over the disc, so that the disc sits in it
  const bowl = [[0, 8], [250, 14], [420, 34], [520, 70], [560, 104], [574, 104], [540, 60], [430, 14], [260, -8]].map(([x, y]) => new THREE.Vector2(x, y)), bronze = { col: [.80, .56, .22], clear: false, round: 1, side: THREE.DoubleSide }, dish = new THREE.Group(), half = (from, mat, order, cut = 0) => { const m = new THREE.Mesh(new THREE.LatheGeometry(bowl.slice(cut), 40, from, Math.PI), mat); m.renderOrder = order; dish.add(m); return m; };
  half(Math.PI / 2, paint(null, bronze), 0); half(-Math.PI / 2, paint(null, bronze), .5, 4).material.depthFunc = THREE.AlwaysDepth; dish.position.set(WX, 6, WZ); dish.scale.z = .62; world.add(dish);

  // the instruments against the far wall, each hops on its own notes; the same lamp as in the bedroom
  const playing = { piano: thing('piano', 420, 3), drum: thing('drum', 215, 3), bass: thing('bass', 500, 3) }, lampN = new THREE.Group(), shadeN = thing('lamp', 330, 3, lampN); shadeN.position.y = -1330; { const c = new THREE.Mesh(cord.geometry, cord.material); c.scale.y = .7; c.position.y = -525; c.renderOrder = 3; lampN.add(c); } world.add(lampN);

  // ---- dust ----
  const puffs = many(quad, paint(null, { col: [.93, .86, .76], alpha: .8 }), 90, 30); world.add(puffs);

  // ---- arriving: the last picture of the scene before is a brick wall, and somebody is behind it ----
  let cells = [], pic = null; const layCells = () => { if (pic) { front.remove(pic); pic.geometry.dispose(); } const bw_ = Math.max(120, size.w / 11), bh = bw_ * .46, cols = Math.ceil(size.w / bw_) + 1, rows = Math.ceil(size.h / bh), r = kit.random(9); cells = [];
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x0 = (i - (j % 2) * .5) * bw_, a = Math.max(0, x0), b = Math.min(size.w, x0 + bw_); if (b - a > 1) cells.push({ x0: a, x1: b, y0: j * bh, y1: Math.min(size.h, (j + 1) * bh), a: r(), b: r(), c: r() }); }
      pic = many(new THREE.BoxGeometry(1, 1, 1), new THREE.ShaderMaterial({ defines: { PIECE: 1 }, uniforms: { map: { value: old.texture } }, vertexShader: VS, fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec3 vN; void main(){ vec3 c = texture2D(map, vUv).rgb; if (vN.z < .5 && abs(vN.z) < .999) c = c * .45 + vec3(.18,.08,.06); gl_FragColor = vec4(c, 1.); }`, side: THREE.DoubleSide }), cells.length, 0);
      cells.forEach((c, i) => pic.geometry.attributes.piece.setXYZW(i, c.x0 / size.w, 1 - c.y1 / size.h, (c.x1 - c.x0) / size.w, (c.y1 - c.y0) / size.h)); front.add(pic); };
  layCells();
  // the knocks of the change: the polite one comes back again and again, then the hammering begins (in parts of the change)
  const HITS = [.105, .140, .175, .246, .281, .316, .351, .386, .421, .456, .474, .491, .509, .527, .544, .562, .60, ...N.parts.knocks.filter((n) => n[0] >= LIFT - .1 && n[0] < LIFT + 4.4).map((n) => .655 + (n[0] - 147.45) / 14.486)];

  // ---- what they do with their eyes: [second, his lids, hers, where they look] ----
  const LOOK = { us: [0, 0], wall: [-1, .1], glass: [-.75, -.8], pair: [.86, -.42, -.86, .40], up: [-.5, .9], down: [.2, -.9] };
  const EYES = [[0, 0, 0, 'us'], [8.42, 1, 0, 'us'], [8.6, 1, 1, 'us'], [9.5, 1, 1, 'wall'], [11.4, .5, 1, 'us'], [11.9, 0, .5, 'us'], [12.6, 0, 0, 'us'], [18.05, .45, 0, 'down'], [19.6, 0, 0, 'us'], [26.6, 1, 1, 'down'], [27.7, 1, 1, 'us'], [29, .35, .35, 'us'], [30.5, 0, 0, 'us'], [42.7, .6, .6, 'wall'], [50.75, .9, .9, 'wall'], [51.6, .3, .3, 'us'], [52.7, .6, .6, 'glass'],
    [58.82, 1, 1, 'wall'], [59.9, 1, 1, 'us'], [60.9, .7, .8, 'glass'], [63, .62, .8, 'pair'], [66.0, .4, .4, 'us'], [68.9, .7, .7, 'wall'], [74.94, 1, 1, 'us'], [76.5, .62, .55, 'glass'], [80.5, .55, .9, 'pair'], [83, .62, .55, 'wall'], [91.06, .8, .8, 'wall'], [95.1, .5, .5, 'us'], [99.14, 1, 1, 'us'], [101.2, .9, .9, 'pair'], [103.4, .6, .6, 'us'], [105.3, .7, .7, 'wall'], [107.19, 1, 1, 'us'], [109, .8, .8, 'wall'], [112.2, 1, 1, 'pair'], [115.2, 1, 1, 'glass'], [119.3, 1, 1, 'us'], [120.4, 1, 1, 'pair'], [123.3, 1, 1, 'us'], [127.4, 1, 1, 'wall'], [129.4, 1, 1, 'pair'], [133.4, 1, 1, 'us'], [139.46, 1, 1, 'us'],
    [141.4, 1, 1, 'wall'], [142.6, 1, 1, 'us'], [144.62, 1, 1, 'pair'], [146.72, 1, 1, 'wall'], [LAST, 1, 1, 'wall'], [GO + 9, .82, .8, 'wall'], [GO + 12, .7, .62, 'wall'], [STOP, 1, 1, 'us'], [213.2, 1, 1, 'us'], [214.7, .8, .5, 'us'], [215.4, .7, 0, 'us'], [216.9, .7, 0, 'wall'], [217.6, 0, 0, 'us']];
  const eyesAt = (t) => { let i = EYES.length - 1; while (i > 0 && EYES[i][0] > t) i--; const a = EYES[Math.max(0, i - 1)], b = EYES[i], k = smooth(0, .11, t - b[0]), kg = smooth(0, .16, t - b[0]); const g = [0, 1, 2, 3].map((n) => mix(LOOK[a[3]][n] ?? LOOK[a[3]][n - 2], LOOK[b[3]][n] ?? LOOK[b[3]][n - 2], kg)); return [mix(a[1], b[1], k), mix(a[2], b[2], k), g]; };

  // ---- the bed walks: at every note of the bass and the drums it is where the time left says ----
  const steps = []; for (const p of ['bass', 'kick', 'toms']) for (const n of N.parts[p]) if (n[0] < CRASH) steps.push(n[0]); steps.push(CRASH); steps.sort((a, b) => a - b);
  const where = (t) => WALL + GAP * clamp((276 - beat(t)) / 256), stepAt = (t) => { let a = 0, b = steps.length; while (a < b) { const m = (a + b) >> 1; if (steps[m] <= t) a = m + 1; else b = m; } return a - 1; };
  const bedAt = (t) => { const i = stepAt(t), to = i < 0 ? where(0) : where(steps[i]), from = i < 1 ? where(0) : where(steps[i - 1]); return i < 0 ? to : mix(from, to, smooth(0, .13, t - steps[i])); };
  const spin = (who, t) => { const m = M[who], x = clamp(t * M.fps, 0, m.p.length - 2), i = Math.floor(x), k = x - i; if (!m.p[i]) return null; const on = m.p[i + 1] && m.u[i + 1] >= m.u[i]; return { p: on ? mix(m.p[i], m.p[i + 1], k) : m.p[i], u: on ? mix(m.u[i], m.u[i + 1], k) : m.u[i] + k / M.fps * 440 * 2 ** ((m.p[i] - 69) / 12) / 44 }; };
  // how far the big disc has turned about itself: rolling without sliding
  const own = [0]; for (let i = 1; i < M.low.p.length; i++) own.push(own[i - 1] + (M.low.p[i] && M.low.u[i] > M.low.u[i - 1] ? (M.low.u[i] - M.low.u[i - 1]) * Math.sqrt(Math.max(0, 1 - tiltOf(M.low.p[i]) ** 2)) : 0));

  // ---- where we stand: the part of the world that has to be seen ----
  const shotAt = (t, narrow) => {
    const b = where(clamp(t, 10, CRASH)), K = [];
    const wide = (x0, x1, y0 = -30, y1 = 1012, left = .8) => [x0, x1, y0, y1, left], A = narrow ? wide(b - 190, b + 890) : wide(b - 470, b + 930, -20, 900, .42), P = narrow ? wide(-300, 640) : wide(-560, 960, -30, 1012, .75), Q = narrow ? wide(-735, 585, -30, 1012, .6) : wide(-1330, 720, -30, 1012, .5), Z = narrow ? wide(-190, 660, 250, 950) : wide(-360, 900, 210, 930, .55);
    const C0 = narrow ? wide(b - 120, b + 640, 150, 820) : wide(b - 190, b + 620, 160, 806, .62), FA = narrow ? wide(b - 60, b + 640, 330, 860) : wide(b - 170, b + 660, 205, 838, .55), HAM = narrow ? wide(-170, 700, 120, 900) : wide(-300, 1000, 60, 900, .72), REACH = narrow ? wide(b - 260, b + 620, 150, 900) : wide(-110, b + 640, 130, 890, .5);
    const RIM = narrow ? wide(-560, 440, 120, 940, .5) : wide(-760, 760, 170, 880, .5), NEAR = narrow ? wide(-260, 560, 230, 900) : wide(-520, 760, 190, 880, .5);
    // only the teeth, then up to his face; and slowly closer, for the choruses
    const TEETH = narrow ? wide(b - 170, b + 190, 150, 560) : wide(b - 170, b + 200, 128, 520, .42), near = (q, k) => { const [x0, x1, y0, y1, l] = q, mx = mix(x0, x1, narrow ? .5 : .42), my = mix(y0, y1, .55); return [mx + (x0 - mx) * k, mx + (x1 - mx) * k, my + (y0 - my) * k, my + (y1 - my) * k, l]; };
    const FACES = narrow ? wide(b + 95, b + 575, 395, 880) : wide(b + 90, b + 580, 366, 838, .5);                // the first nod they can't help
    const V = narrow ? A : wide(b - 300, b + 800, 40, 840, .5);
    const ks = [[0, TEETH], [sec(5), near(TEETH, .95)], [sec(12), C0], [sec(20), C0], [sec(36), V], [sec(39.5), V], [sec(43), TEETH], [sec(51), near(TEETH, .93)], [sec(54), C0], [sec(66), near(C0, .96)], [sec(70), V], [sec(82), V], [sec(85), A], [sec(92.5), near(A, .95)], [sec(95.5), FACES], [sec(104), near(FACES, .95)], [sec(108), near(A, .88)], [sec(115.4), FA], [sec(120), FA], [sec(126), A], [sec(146), near(A, .88)], [sec(149), C0], [sec(151), C0], [sec(153.5), TEETH], [sec(161), near(TEETH, .93)], [sec(163.5), C0], [sec(171), V], [sec(179), V], [sec(181.5), A], [sec(188), A], [sec(194), REACH], [sec(199), REACH], [sec(206), V], [sec(213), V], [sec(217), C0], [sec(226), V], [sec(229), A], [sec(233), A], [sec(235), REACH], [sec(238), REACH], [sec(245), A], [sec(254.5), A], [sec(256), REACH], [sec(258), REACH], [sec(262), A], [sec(272), V], [CRASH - .3, REACH], [CRASH + .6, REACH], [sec(289), FA], [LIFT - .1, FA], [LIFT + .8, HAM], [sec(299.5), HAM], [sec(305), P], [sec(309), P], [LAST + 1.5, Q], [sec(339), Q], [sec(341.5), RIM], [sec(354), RIM], [sec(357.5), Q], [sec(371), Q], [sec(374), NEAR], [sec(384), NEAR], [sec(389), Q], [GO + 11, Q], [STOP + .3, Q], [STOP + 1.2, Z], [230, Z]]; let i = ks.length - 1; while (i > 0 && ks[i][0] > t) i--; const a = ks[i], n = ks[Math.min(ks.length - 1, i + 1)], k = i === ks.length - 1 ? 0 : smooth(a[0], n[0], t); return a[1].map((v, j) => mix(v, n[1][j], k));
  };
  const place = (r, f) => { const s = f.safe, w = r[1] - r[0], h = r[3] - r[2], u = Math.max(w / s.w, h / s.h), W = u * s.w, H = u * s.h, cx = r[0] - (W - w) * r[4] + W / 2, cy = r[2] + (h >= w * s.h / s.w ? 0 : (h - H) * .15) + H / 2; return [cx - (s.x + s.w / 2 - size.w / 2) * u, cy + (s.y + s.h / 2 - size.h / 2) * u, u]; };

  const v3 = new THREE.Vector3(), m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), hit = (p, t, fade) => t < 0 ? 0 : N.hit(p, t, fade), hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  let wallStill = false;                                                   // the wall has not been touched since the last picture: nothing to work out
  function draw(f) {
    const narrow = f.safe.w / f.safe.h < 1.1, t = f.t, e = f.enter, lead = spin('lead', t), low = spin('low', t), after = t > CRASH;
    // light
    const up = after && low ? tiltOf(low.p) / .87 : 0, open = clamp(hole.reduce((n, b) => n + (t > b.t + .12 ? 1 : 0), 0) / hole.length * 1.15);
    U.uDim.value = smooth(214.6, 217, t); U.uLamp.value.y = mix(210, 640, smooth(.02, .34, up));
    U.uNext.value = t > 147 ? Math.min(1, Math.sqrt(up) * .98) * smooth(147.4, 150, t) * (t > GO ? mix(1, .9, smooth(GO, GO + 4, t)) : 1) : 0; U.uHole.value = smooth(.1, .75, open) * U.uNext.value; U.uSweep.value = low ? Math.sin(2 * Math.PI * low.u) * up : 0;
    const gone = smooth(GO + 5, STOP - 1, t) * (1 - smooth(213.9, 216.9, t) * .76); U.uNight.value = 1 - gone; U.uMoonI.value = mix(1, .0, smooth(0, .8, gone)); U.uMoon.value.set(mix(where(clamp(t, 10.4, CRASH)) + 390, 420, .25), 540, 720, 640);
    const rum = low && t < CRASH ? smooth(sec(240), CRASH, t) : 0, rp = low ? low.u * 2 * Math.PI : 0;
    const after0 = t > CRASH, turn = TURNS.findLast((q) => q[0] <= t), want = POSE[turn?.[1] ?? 'sit'], P = want.map.userData.here ? want : POSE.sit, pop = turn ? Math.exp(-(t - turn[0]) / .07) * (turn[1] === 'fists' ? 1 : turn[0] > STOP ? 0 : .55) : 0;
    // the bed
    const x = bedAt(t), sx = where(clamp(t, 10.4, CRASH)), i = stepAt(t), ha = i >= 0 ? t - steps[i] : 9, kick = !after ? hit('kick', t, .12) : 0, hop = kick > .05 ? Math.abs(Math.sin(Math.min(1, N.last('kick', t).age / .17) * Math.PI)) * (18 + 16 * smooth(sec(170), sec(240), t)) * N.last('kick', t).v : 0, crash = t >= CRASH ? Math.exp(-(t - CRASH) / .16) : 0;
    const bass = N.last('bass', t), sag = bass && t < bass.t + bass.d + .3 ? bass.v * Math.exp(-bass.age / .22) : 0;
    bed.position.set(x + Math.sin(rp) * rum * 5, hop - sag * 7 + Math.abs(Math.sin(rp)) * rum * 9, -120); bed.scale.set(1 - pop * .05, 1 + pop * .10, 1); bed.rotation.z = (i % 2 ? 1 : -1) * hop * .0006 + crash * Math.sin((t - CRASH) * 40) * .02;
    springs.forEach((s, j) => { const mine = bass && ((bass.pitch - 28) % 9 + 9) % 9 === j ? 1 : .25; s.scale.set(1 + sag * mine * .35, clamp((78 + hop - sag * 7) / 78 * (1 - sag * mine * .5), .3, 1.5), 1); });
    // their heads: they nod along long before they would admit it; in every hole of the music they stop
    const nod = (p) => { const n = N.last(p, t); return n && n.age < .42 ? Math.sin(Math.PI * Math.min(1, n.age / .42)) * (.6 + .4 * n.v) : 0; }, like = t < CRASH ? .30 * smooth(sec(88), sec(100), t) * (t < sec(116) ? 1 : 0) + .55 * smooth(sec(156), sec(170), t) * (t < sec(196) ? 1 : 0) + 1 * smooth(sec(214), sec(224), t) * (t < sec(256) ? 1 : 0) : smooth(LAST - 4, LAST + 2, t) * (t < STOP ? 1 : 0), nk = nod('kick'), ns = nod('snare'), breath = t < sec(16) || t > 217 ? Math.sin(t * 1.5) * 1.6 : 0, swing = after0 ? Math.sin(Math.PI * beat(t)) * like : 0;
    const push = P.push; push[0][0] = swing * 9; push[0][1] = -like * (nk * 24 + ns * 12) + breath; push[0][2] = like * (nk - ns) * .035 + swing * .06; push[1][0] = -swing * 8; push[1][1] = -like * (ns * 21 + nk * 13) - breath; push[1][2] = like * (ns - nk) * .04 + swing * .05; if (t > 145 && t < 147.2) { const a = Math.sin(Math.PI * smooth(145.3, 145.95, t)), b2 = Math.sin(Math.PI * smooth(145.85, 146.5, t)); push[0][1] -= a * 26; push[1][1] -= b2 * 24; push[0][2] += a * .05; push[1][2] -= b2 * .05; }
    if (t > 213.6) { const h = smooth(213.95, 214.2, t) * (1 - smooth(216.6, 217.4, t)); push[0][1] += h * (17 + 5 * smooth(214.25, 214.45, t) + Math.sin(t * 33) * 1.2); push[0][2] = -.05 * h; }
    // the polite knock: his face doesn't join in. On arrival he knocks at the scene before
    if (P === POSE.knock) { const now = e < 1 && t < LIFT ? e * 14.5 : t, L = e < 1 && t < LIFT ? HITS.map((h) => h * 14.5) : RAPS, l = L.findLast((h) => h <= now) ?? -9, n = L.find((h) => h > now) ?? 1e9, on = Math.max(1 - smooth(.03, .20, now - l), smooth(.07, 0, n - now)), near_ = Math.max(0, (x > WALL + 60 ? 80 : -2) - (x - 156)); push[3][0] = near_ + 26 * (1 - on); push[3][1] = 9 * (1 - on); push[2][1] = 0; stick.position.set(WALL + 3 - x + 32 * (1 - on), (832 - 275) * BED + push[3][1], -2); }
    stick.visible = P === POSE.knock && t < 110;
    if (P === POSE.sit || P === POSE.pillow) push[2][1] = t < CRASH ? like * hit('snare', t, .09) * 34 + hit('toms', t, .1) * 20 : 0;
    if (P === POSE.fists) FISTS.forEach((h, j) => { let i = 0, n = h.length; while (i < n) { const m = (i + n) >> 1; if (h[m][0] <= t) i = m + 1; else n = m; } const last = h[i - 1], next = h[i], reach = [76, 58, 80, 96][j], back = last ? 1 - smooth(.02, .17, t - last[0]) : 0, go = next ? smooth(.055, 0, next[0] - t) : 0, wind = next ? smooth(.30, .10, next[0] - t) * (1 - go) * (1 - back) : 0; push[2 + j][0] = -reach * Math.max(back, go) + wind * 20; push[2 + j][1] = wind * 16 - Math.max(back, go) * 6; });
    if (P === POSE.fists) { const h = N.last('knocks', t), k = h && h.v > .5 ? Math.exp(-h.age / .06) : 0; push[0][0] -= k * 10; push[1][0] -= k * 8; }
    // their eyes
    const [him, her, gz] = eyesAt(t), blink = (s) => { const c = 3.7 + s * 1.3, q = (t + s * 2.1) % c; return q < .13 ? Math.abs(q / .13 * 2 - 1) : 1; }, scare = t > sec(244) && t < CRASH ? smooth(sec(244), CRASH, t) : 0;
    if (t > GO && t < STOP && low) { const a = low.u * 2 * Math.PI; gz[0] = gz[2] = -.72 + .30 * Math.sin(a) * up; gz[1] = gz[3] = -.1 + .55 * Math.cos(a) * up; }
    glowU.value = gone;
    eyes.forEach((q, j) => { const o = clamp((j < 2 ? him * blink(0) : her * blink(1))), big = 1 + .10 * smooth(.95, 1, o) * (t > 8 ? 1 : 0), jt = scare * 3.4; q.w.visible = P !== POSE.fists; if (P === POSE.sill) q.w.visible = false; if (!q.w.visible) { q.p.visible = q.lid.visible = false; return; } const kn_ = P === POSE.knock ? EK.knock : P === POSE.pillow ? EK.pillow : null, [X_, Y_] = kn_ ? px(...kn_[j]) : [q.ex, q.ey], small = kn_ ? .93 : 1, [wx_, wy_] = warp(P, X_, Y_); q.w.position.set(X_ + wx_, Y_ + wy_, 1); q.lid.position.x = X_ + wx_; q.w.scale.set((q.rx - 2) * big * small, (q.ry - 2) * big * small, 1); q.p.position.set(X_ + wx_ + gz[j < 2 ? 0 : 2] * q.rx * .50 + jt * Math.sin(t * 61 + j * 2), Y_ + wy_ + gz[j < 2 ? 1 : 3] * q.ry * .46 + jt * Math.cos(t * 53 + j), 2); q.p.visible = o > .12; q.lid.position.y = q.top + 2 + wy_ + Y_ - q.ey; q.lid.scale.y = Math.max(.001, 1 - o * .97); q.lid.visible = o < .985; q.p.position.z = 2; });
    for (const q of Object.values(POSE)) q.m.visible = q === P; { const g = P.m.geometry.attributes.position; for (const j of P.soft) { const [dx, dy] = warp(P, P.rest[j], P.rest[j + 1]); g.array[j] = P.rest[j] + dx; g.array[j + 1] = P.rest[j + 1] + dy; } g.needsUpdate = true; }
    // up on their knees they look where the wheel is
    ES.forEach((q) => { q.p.visible = P === POSE.sill; if (!q.p.visible || !low) return; const [wx_, wy_] = warp(P, q.ex, q.ey), a = low.u * 2 * Math.PI; q.p.position.set(q.ex + wx_ + (-.45 + .55 * Math.sin(a) * up) * q.rx, q.ey + wy_ + (mix(-.8, .1, up) + .6 * Math.cos(a) * up) * q.ry, 2); });
    EF.forEach((q, j) => { q.p.visible = P === POSE.fists; if (!q.p.visible) return; const [wx_, wy_] = warp(P, q.ex, q.ey), a = low ? low.u * 2 * Math.PI : 0, see = U.uHole.value, gx = mix(-.8, -.45 + .5 * Math.sin(a), see), gy = mix(.1 + (j > 1 ? .4 : 0), .15 + .45 * Math.cos(a), see); q.p.position.set(q.ex + wx_ + gx * q.rx, q.ey + wy_ + gy * q.ry, 2); });
    // the glass with his teeth: they open as far as the disc is tilted and close once a turn
    const sing = lead ?? low, amp = sing ? Math.min(66, 62 * 2 ** (-(Math.max(48, sing.p) - 60) / 11)) : 0, ph = sing ? sing.u * 2 * Math.PI : 0, gape = sing ? amp * (.5 - .5 * Math.cos(ph)) + amp * .12 : 0, hatv = hit('cymbals/hat', t, .06);
    { const j = clamp((t - CRASH - .02) / .42); stoolG.position.set(sx - 14 + (after ? smooth(0, 1, j) * (158 - 84 * smooth(GO + .5, GO + .8, t) * (t < STOP ? 1 : 0)) : 0), hop * .35 + (after ? Math.sin(Math.PI * j) * 74 : 0), 130); } stoolG.rotation.z = sing ? Math.sin(ph) * .006 : 0; glassG.position.x = 4 + (sing ? Math.sin(ph) * 2.4 : 0); glassG.rotation.z = sing ? Math.cos(ph) * .012 : 0;
    upper.position.set(-1, 70 + gape * .92, 0); lower.position.set(-1, 27 + Math.min(12, gape * .16), 0); upper.rotation.z = sing ? Math.sin(ph) * .03 : 0; lower.rotation.z = -upper.rotation.z;
    // plates, clock, lamp
    plates.forEach((p, j) => { const q = rum ? low : j === 1 ? (N.now('dwindle_second', t).length ? lead : null) : j === 2 && t > GO ? low : lead, a = q ? Math.min(1.05, .8 * 2 ** (-(Math.max(50, q.p) - 60) / 9)) : 0, w = q ? q.u * 2 * Math.PI + j * 2 : 0, crooked = (t > CRASH ? (j - 1) * .3 + .12 : [-.16, .13, -.10][j] * smooth(sec(116), sec(244), t)) + Math.sin(rp + j * 2) * rum * .22; p.p.rotation.set(Math.sin(w) * a, Math.cos(w) * a, crooked + (q ? Math.sin(w) * a * .25 : 0)); { const T = j === 0 ? t - CRASH - .06 : 0; p.p.visible = p.s.visible = T < 1.2; if (T > 0) { p.p.position.set(p.x + 60 * T, p.y - 1150 * T * T, BACK + 40); p.p.rotation.set(T * 2, T * 3, crooked - T * 5); p.s.visible = false; } else p.p.position.set(p.x, p.y, BACK + 40); }
      p.s.scale.set(Math.cos(Math.cos(w) * a), Math.cos(Math.sin(w) * a), 1); });
    const sn = hit('snare', t, .09); clock.position.set(1330 + Math.sin(t * 90) * sn * 7, 704 + sn * 15, BACK + 80); clock.rotation.z = Math.sin(t * 75) * sn * .09; hands[0].rotation.z = -2 * Math.PI * clamp((t - CRASH) / 480 * 1 + 0) + 2 * Math.PI * clamp((CRASH - t) / 480); hands[1].rotation.z = -2 * Math.PI * (4 / 12) + clamp((CRASH - t) / 480) * .52;
    let sw = 0; for (const p of ['toms', 'cymbals/crash']) { let c = 0; for (let n = N.count(p, t) - 1; n >= 0 && c < 4; n--, c++) { const q = N.parts[p][n], a = t - q[0]; if (a > 7) break; sw += (n % 2 ? 1 : -1) * q[3] * .035 * Math.exp(-a / 2.2) * Math.sin(a * 3.1); } } lampG.rotation.z = sw + crash * .05 + Math.sin(rp * .5) * rum * .05;
    // flowers
    let k = 0; const lp = N.parts.piano; if (t > 214) { const o = smooth(214.29, 215.3, t) * (1 - .25 * smooth(216.8, 218.6, t)), s = 250 * o; if (o > .02) { O.position.set(306, 800 + s * .1, BACK + 6); O.rotation.set(0, 0, Math.sin(t * 5) * .03 * (1 - smooth(216, 217, t))); O.scale.set(s * ow.w / ow.h, s, 1); O.updateMatrix(); blooms.setMatrixAt(k++, O.matrix); } } for (let n = N.count('piano', t) - 1, c = 0; n >= 0 && c < 170; n--, c++) { const q = lp[n], a = t - q[0], w = wild(q[0]), keep = smooth(0, .07, a) * (1 - smooth(q[1], q[1] + .5 + w * 2, a)) * stopped(q[0], t); if (keep < .02) continue;
      for (let m = 0; m < 1 + Math.round(w * 3) && k < 240; m++) { const o = keep * smooth(m * .11, m * .11 + .1, a); if (o < .02) continue; const [fx, fy] = flowerOf(q[2], n + m * 13, m ? w * 1.5 : w), s = (104 + 110 * q[3]) * o * (1 + .3 * w) * (1 + .12 * Math.exp(-a / .08)); O.position.set(fx, fy + 22, BACK + 5 + k * .02); O.rotation.set(0, 0, (q[2] % 5 - 2) * .06 + Math.sin(a * 9 + m) * .12 * Math.exp(-a * 2)); O.scale.set(s * ow.w / ow.h, s, 1); O.updateMatrix(); blooms.setMatrixAt(k++, O.matrix); } } blooms.count = k; blooms.instanceMatrix.needsUpdate = true;
    // the wall
    const kn = hit('knocks', t, .07), loose = after ? N.count('knocks', t) - N.count('knocks', LIFT - .1) : 0; let pf = 0;
    const still_ = t < CRASH && kn < .01; if (!still_ || !wallStill) bricks.forEach((b, j) => { if (b.hole && t > b.t) { const [bx, by, bz, r, down, te] = fallen(b, t); O.position.set(bx, by, bz); O.rotation.set(down ? 0 : r * .7, down ? b.a * 3 : r * .4, down ? (b.a > .5 ? 0 : Math.PI) : r); if (pf < 80 && t - b.t < .7) for (let c = 0; c < 3; c++) { const T = t - b.t, d = 20 + 90 * T * (c + 1) * .5; O2.position.set(b.x + (c - 1) * d, b.y + d * .4 - T * T * 240, 60); O2.rotation.set(0, 0, c + b.a * 6); const q = 46 * (1 - T / .7) * (.6 + b.c); O2.scale.set(q, q * .7, 1); O2.updateMatrix(); puffs.setMatrixAt(pf++, O2.matrix); } }
      else { const l = b.hole && t > LIFT ? clamp(loose / 60) : 0, j2 = b.hole ? kn * (t > LIFT ? 1 : .2) : 0; O.position.set(b.x + (b.a - .5) * 16 * l - j2 * 4, b.y + (b.b - .5) * 6 * l, b.z + (b.c - .3) * 34 * l); O.rotation.set((b.d - .5) * .10 * l, 0, (b.a - .5) * .12 * l); }
      O.scale.set(b.w - .5, b.h - .5, 134); O.updateMatrix(); wall.setMatrixAt(j, O.matrix); }); if (!still_ || !wallStill) wall.instanceMatrix.needsUpdate = true; wallStill = still_;
    if (kn > .2 && t > CRASH) { const n = N.last('knocks', t); for (let c = 0; c < 5 && pf < 90; c++) { const T = n.age, y = [722, 453, 640, 414][n.i % 4], d = 30 + 160 * T; O2.position.set(WALL + 8 + d * Math.abs(Math.cos(c * 1.9)), y + d * Math.sin(c * 1.9), 40); O2.rotation.set(0, 0, c * 2); O2.scale.set(18 * kn, 13 * kn, 1); O2.updateMatrix(); puffs.setMatrixAt(pf++, O2.matrix); } }
    if (t > sec(212) && t < CRASH) for (let n = N.count('kick', t) - 1, c = 0; n >= 0 && c < 6; n--, c++) { const T = t - N.parts.kick[n][0]; if (T > 1.5 || pf > 84) break; for (let j = 0; j < 1 + Math.round(4 * smooth(sec(212), CRASH, t)); j++) { const v = Math.abs(Math.sin(n * 12.9 + j * 78.2) * 43758.5) % 1, q = (9 + 14 * v) * (1 - T / 1.5); O2.position.set(130 + 1500 * ((v * 7.3) % 1), 1130 - 420 * T * (.6 + v) - T * T * 200, -250 + 330 * v); O2.rotation.set(0, 0, v * 6 + T * 3); O2.scale.set(q, q * .7, 1); O2.updateMatrix(); puffs.setMatrixAt(pf++, O2.matrix); } }
    if (t >= CRASH && t < CRASH + 1.6) for (let c = 0; c < 26; c++) { const T = t - CRASH, r = (n) => (Math.sin(c * 12.9 + n * 78.2) * 43758.5) % 1, d = 260 * (1 - Math.exp(-T * 3)); O2.position.set(WALL + 6 + Math.abs(r(1)) * d, 60 + Math.abs(r(2)) * 760 - T * T * 90, 50); O2.rotation.set(0, 0, r(3) * 6); const q = 30 * (1 - T / 1.6) * (.4 + Math.abs(r(4))); O2.scale.set(q, q * .7, 1); O2.updateMatrix(); puffs.setMatrixAt(pf++, O2.matrix); }
    puffs.count = pf; puffs.instanceMatrix.needsUpdate = true;
    // the disc next door; on a narrow window it is smaller and closer to the hole
    const ws = narrow ? .78 : 1, wx = narrow ? -535 : WX; U.uLamp.value.x = wx;
    wheel.visible = dish.visible = t > 140; wheelS.visible = false; if (wheel.visible) { const s = low ? Math.min(.87, tiltOf(low.p)) : 0, al = Math.asin(s), a = low ? low.u * 2 * Math.PI + Math.PI * .5 : 0, j = clamp(t * M.fps, 0, own.length - 2), oi = Math.floor(j), sp = -2 * Math.PI * mix(own[oi], own[oi + 1], j - oi), R0 = RAD - 13;
      m1.makeRotationY(-a); m2.makeRotationX(-Math.PI / 2 + al); m1.multiply(m2); m2.makeRotationZ(a + sp); m1.multiply(m2); m2.makeScale(ws, ws, ws); m1.multiply(m2); wheel.matrix.copy(m1); wheel.matrix.setPosition(wx, 6 + (40 + 23 * Math.cos(al) + R0 * s) * ws, WZ); m2.makeScale(1, 1, .0001).setPosition(70, -28, BACK + 20); wheelS.matrix.copy(m2).multiply(wheel.matrix); wheelS.visible = U.uNext.value > .1; dish.position.x = wx; dish.scale.set(ws, ws, ws * .62); }
    // the band next door
    for (const m of [...Object.values(playing), lampN]) m.visible = U.uNext.value > 0; if (U.uNext.value > 0) { const pn = N.last('piano', t), hp = pn ? pn.v * Math.exp(-pn.age / .10) : 0, hb = bass ? bass.v * Math.exp(-bass.age / .12) : 0, hd = Math.max(hit('snare', t, .10), hit('toms', t, .12)), hk = hit('kick', t, .10);
      playing.piano.position.set(narrow ? -930 : -1330, hp * 16, BACK + 60); playing.piano.rotation.z = (pn ? (pn.pitch - 60) / 30 : 0) * hp * .03; playing.piano.scale.set(1 + hp * .02, 1 - hp * .03, 1);
      playing.drum.position.set(narrow ? -235 : -330, hd * 34, BACK + 130); playing.drum.scale.set(1 + hk * .06, 1 - hk * .12, 1); playing.bass.position.set(narrow ? -150 : -170, hb * 12, BACK + 70); playing.bass.rotation.z = hb * .07 * (bass && bass.pitch % 2 ? 1 : -1);
      lampN.position.set(wx, 2230, -230); lampN.rotation.z = low ? Math.sin(low.u * 2 * Math.PI) * .022 * up : 0; }
    // where we stand
    let [cx, cy, u] = place(shotAt(t, narrow), f); if (e < 1) { const c = place(narrow ? [x + 90, x + 600, 420, 800, .5] : [x - 30, x + 610, 400, 800, .5], f), k = smooth(.60, .98, e); cx = mix(c[0], cx, k); cy = mix(c[1], cy, k); u = Math.exp(mix(Math.log(c[2]), Math.log(u), k)); }
    const DZ = 2700, shake = kn * (after && t < LAST ? 3 : 0) + crash * 14, rx_ = Math.sin(rp) * rum * 6, ry_ = Math.cos(rp * 2) * rum * 4, ox = f.pointer[0] * 70, oy = f.pointer[1] * -30; cam.fov = 2 * Math.atan(size.h * u / 2 / DZ) * 180 / Math.PI; cam.aspect = size.w / size.h; cam.position.set(cx + ox + Math.sin(t * 97) * shake + rx_, cy + oy + Math.cos(t * 83) * shake + ry_, DZ); cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] = -ox / (size.w * u / 2); cam.projectionMatrix.elements[9] = -oy / (size.h * u / 2); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    renderer.setRenderTarget(null); renderer.setClearColor(0x050607); renderer.clear(); renderer.render(world, cam);
    if (e < 1) { flat.left = 0; flat.right = size.w; flat.top = size.h; flat.bottom = 0; flat.updateProjectionMatrix(); const n = cells.length, near0 = place(narrow ? [x + 90, x + 600, 420, 800, .5] : [x - 30, x + 610, 400, 800, .5], f), eye = (q) => { const z = 2700 / 2820; return [size.w / 2 + (x + q.ex - near0[0]) * z / near0[2], size.h / 2 - (q.ey - near0[1]) * z / near0[2]]; }, [ea, eb] = [eye(eyes[0]), eye(eyes[3])], far = (c, [ex, ey]) => Math.hypot(Math.max(0, c.x0 - ex, ex - c.x1) * .62, Math.max(0, c.y0 - ey, ey - c.y1));
      // the first hole is his eye, the second hers, then it spreads from both
      const ord = cells.map((c, i) => { const p = far(c, ea), q = far(c, eb); return [p === 0 ? -2 : q === 0 ? -1 : Math.min(p, q) + 20 + c.a * size.h * .16, i]; }).sort((p, q) => p[0] - q[0]);
      const last = HITS.reduce((a, q) => q <= e ? q : a, -1); ord.forEach(([, i], r) => { const c = cells[i], h = Math.min(HITS.length - 1, Math.floor((r / n) ** .62 * HITS.length)), T = (e - HITS[h]) * 14.5, w = c.x1 - c.x0, H = c.y1 - c.y0, near = T < 0 && last > 0 ? Math.exp(-(e - last) * 14.5 / .09) * Math.exp(-(h - HITS.indexOf(last)) / 3) : 0;
        if (T > 2.4) { pic.setMatrixAt(i, hidden); return; } const q = Math.max(0, T); O.position.set((c.x0 + c.x1) / 2 + (c.b - .5) * 260 * q, size.h - (c.y0 + c.y1) / 2 + 60 * q - 1500 * q * q * size.h / 1138, 200 + q * 500 + near * 40); O.rotation.set((c.c - .5) * 7 * q, (c.a - .5) * 4 * q, (c.b - .5) * 5 * q + near * (c.a - .5) * .06); const gapk = e > .1 ? 2.5 : 0; O.scale.set((w - gapk) * (1 + near * .03), (H - gapk) * (1 + near * .03), 46); O.updateMatrix(); pic.setMatrixAt(i, O.matrix); }); pic.instanceMatrix.needsUpdate = true; renderer.clearDepth(); renderer.render(front, flat); }
  }
  const O2 = new THREE.Object3D();
  await kit.warm(renderer, world, cam);
  return { draw, size() { layCells(); }, end() { world.traverse((o) => o.geometry?.dispose()); mats.forEach((m) => m.dispose()); [grain, st, steel].forEach((x) => x.dispose()); } };
}
