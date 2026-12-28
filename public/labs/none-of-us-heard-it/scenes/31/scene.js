// Wrong on Purpose: a packed dance floor seen from the ceiling. README.md says how it is put together.
import * as G from './glsl.js';
export const arrives = 'own';
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, x) => a + (b - a) * x, hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
// cloth: ground, print, line, hat. The first 16 are the room as it is, the second 16 the room in her colour
const WARM = ['#d8391f,#f6e4bf,#4a1513,#efaa2a', '#efa826,#c9301e,#5b2417,#f6e4bf', '#f29fb5,#8c1c2c,#fbeed2,#d8391f', '#e96a28,#f8e8c8,#6b2316,#f29fb5', '#f5e3bd,#d8391f,#2a1512,#e96a28', '#931f31,#f2a2b6,#efa826,#f5e3bd', '#d94f6a,#ffe3b0,#6a1530,#f7c96b', '#f27a5c,#fbeed2,#7d1a27,#efa826', '#f5e3bd,#e99a22,#6e3420,#931f31', '#f3a9ba,#e2492b,#fff3dc,#f5e3bd', '#cf7f1b,#fbeed2,#38160f,#f27a5c', '#c22b22,#f0ab2c,#2b1010,#f5e3bd', '#f7c96b,#a3291f,#fff3dc,#7c3d22', '#ffc98a,#c2381f,#fff3dc,#d94f6a', '#e8875f,#5e1a20,#f9e6b8,#c22b22', '#fbeed2,#c9301e,#e99a22,#efa826'];
const BLUE = ['#1c3fe0,#f6ecd6,#0c1a6e,#2b56f2', '#2f68ff,#0f1f86,#ffffff,#1c3fe0', '#1530b4,#77a6ff,#f7d65a,#f6ecd6', '#2450ee,#f7f0de,#0a154f,#1530b4', '#f6ecd6,#1c3fe0,#0c1a6e,#2f68ff', '#12268f,#4c86ff,#f6ecd6,#2450ee', '#3b78ff,#10227f,#f6ecd6,#12268f', '#1c3fe0,#f29fb5,#f6ecd6,#1530b4'];
const HER = [.11, .25, .92], HER2 = [.93, .33, .13], WHITE = [.97, .93, .85], BLUES = [[.16, .34, .95], [.10, .22, .78], [.30, .52, 1], [.13, .28, .90]], SKIN = [.52, .33, .225];
// where the band stands on its red boards. A wide window, a phone
const PLACE = {
  wide: { singer: [0, 868], horns: [[-765, 952], [-665, 962], [-565, 952], [-460, 962], [-345, 954]], tenorg: [-205, 945], rhythmg: [245, 945], bass: [110, 1012], drums: [10, 1185], congas: [-185, 1172], talk: [-335, 1178], shekere: [-468, 1186], sticks: [-592, 1190], piano: [620, 888], key: 430, dancers: [[330, 1105], [238, 1180], [405, 1185]],
    props: [['rug', -300, 1158, 790, .012], ['rug', 640, 985, 640, -.02], ['rug', 20, 935, 400, 1.6], ['amp', -205, 1322, 92, .04], ['amp', 118, 1330, 92, -.05], ['amp', 250, 1300, 84, .08], ['monitor', -96, 826, 62, 3.10], ['monitor', 104, 826, 62, 3.2], ['mic', 6, 838, 34, 2.3], ['coil', 330, 1010, 42, .4], ['case', -800, 1130, 104, 1.45], ['case', 540, 1215, 108, .3], ['crate', 820, 1190, 58, .2], ['crate', -700, 1290, 58, -.1], ['towel', -120, 1262, 32, .5], ['stool', 380, 1290, 40, 0], ['neck', 742, 1180, 13, 0], ['neck', 726, 1204, 13, 0], ['beer', 384, 1284, 22, 0], ['coil', -872, 1010, 40, 2], ['mic', -716, 852, 30, 2.6], ['mic', -512, 856, 30, 2.2], ['cloth', 560, 1330, 50, .7]] },
  tall: { singer: [0, 922], horns: [[-500, 1150], [-415, 1160], [-330, 1150], [-245, 1160], [-150, 1152]], tenorg: [-270, 985], rhythmg: [330, 990], bass: [-20, 1085], drums: [40, 1350], congas: [-145, 1345], talk: [-285, 1350], shekere: [-405, 1352], sticks: [-300, 1490], piano: [285, 1160], key: 400, dancers: [[-385, 960], [-490, 965], [160, 1010]],
    props: [['rug', -210, 1370, 640, .02], ['rug', 300, 1250, 560, -.03], ['rug', 0, 985, 380, .02], ['amp', 250, 1490, 92, .1], ['amp', 380, 1470, 84, -.1], ['monitor', -92, 884, 58, 3.1], ['monitor', 100, 884, 58, 3.2], ['mic', 6, 892, 32, 2.3], ['case', -480, 1255, 100, 1.4], ['crate', 460, 1370, 56, .2], ['coil', 420, 1040, 40, 1], ['towel', 150, 1460, 30, .4], ['crate', -500, 1500, 56, 0], ['stool', 100, 1500, 38, 0]] },
};

export default async function scene({ root, kit, size, safe, song, signal }) {
  const [N, atlas, wide, tall] = await Promise.all([kit.notes(), kit.json('atlas.json'), kit.json('crowd-wide.json'), kit.json('crowd-tall.json')]);
  const { THREE, renderer } = await kit.three({ alpha: false }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.autoClear = false;
  const data = (t) => { t.colorSpace = THREE.NoColorSpace; t.dispose(); t.needsUpdate = true; return t; };       // the kit has it as a picture; here it is numbers
  const [tAtlas, tBand, tBoards, tWax, mapWide, mapTall] = await Promise.all(['crowd.webp', 'band.webp', 'floor.webp', 'wax.webp', 'holes-wide.webp', 'holes-tall.webp'].map(async (f) => data(await kit.texture(f))));
  for (const t of [tAtlas, tBand, tBoards, tWax]) { t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; }
  for (const t of [mapWide, mapTall]) { t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; }
  const before = kit.before(), tBefore = data(before.texture);

  // ---- small textures made here: the colours of the cloth, the keys of the piano
  const pal = new Uint8Array(4 * 32 * 4).fill(255), put = (row, s) => s.split(',').forEach((h, i) => hex(h).forEach((v, j) => { pal[(row * 4 + i) * 4 + j] = Math.round(v * 255); }));
  WARM.forEach((s, i) => { put(i, s); put(16 + i, BLUE[i % 8]); });
  const small = (a, w, h, f) => { const t = new THREE.DataTexture(a, w, h, f); t.colorSpace = THREE.NoColorSpace; t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };
  const tPal = small(pal, 4, 32, THREE.RGBAFormat), keys = new Uint8Array(64), tKeys = small(keys, 64, 1, THREE.RedFormat);

  // ---- what is the same for all four shaders
  const U = { uCam: new THREE.Vector4(), uView: new THREE.Vector4(), uT: 0, uLamp: new THREE.Vector4() }, shared = { uLamp: { value: U.uLamp }, uCam: { value: U.uCam }, uView: { value: U.uView }, uT: { value: 0 }, uAtlas: { value: tAtlas }, uWax: { value: tWax }, uAtlasSize: { value: new THREE.Vector2(...atlas.size) }, uPal: { value: tPal }, uFig: { value: 1 } };
  const material = (vertexShader, fragmentShader, own, blend = true) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader, uniforms: { ...shared, ...own }, depthTest: false, depthWrite: false, transparent: blend, side: THREE.DoubleSide, ...(blend ? { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation } : { blending: THREE.NoBlending }) });
  const full = new THREE.BufferGeometry(); full.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 3, -1, -1, 3]), 2)); const ANYWHERE = new THREE.Sphere(new THREE.Vector3(), 1e6); full.boundingSphere = ANYWHERE;          // two numbers a point: three.js would look for a third to measure them
  const quad = (count) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2)); g.setIndex([0, 2, 1, 1, 2, 3]); g.instanceCount = count; g.boundingSphere = ANYWHERE; return g; };
  const attr = (g, name, n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return a; };
  const stage = new THREE.Scene(), camera = new THREE.Camera(), add = (g, m, order) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; stage.add(o); return o; };

  const v4 = () => new THREE.Vector4(), v3s = () => [0, 1, 2].map(() => new THREE.Vector3());
  const F = { uBoards: { value: tBoards }, uMap: { value: mapWide }, uMapBox: { value: v4() }, uRoom: { value: v4() }, uStage: { value: v4() }, uBar: { value: v4() }, uCut: { value: v4() }, uOpen: { value: new Float32Array(24) }, uWord: { value: new Float32Array(6) }, uGap: { value: new THREE.Vector2() }, uVoid: { value: 0 }, uFill: { value: 0 }, uSnap: { value: 0 } };
  add(full, material(G.flat, G.floor, F, false), 0);
  const P = { uDrop: { value: 0 }, uSnap: { value: 0 }, uMsA: { value: 1 }, uMsB: { value: 1 }, uWa: { value: 0 }, uWb: { value: 0 }, uStep: { value: v4() }, uTurn: { value: v4() }, uHer: { value: v4() }, uBob: { value: v4() }, uGA: { value: v3s() }, uGB: { value: v3s() }, uShA: { value: v4() }, uShB: { value: v4() }, uOpen: F.uOpen, uKeys: { value: tKeys }, uLane: { value: v4() }, uWave: { value: new THREE.Vector2() }, uWaveAt: { value: v4() }, uHats: { value: 1 } };
  const MAX = Math.max(wide.n, tall.n), pg = quad(MAX), A = Object.fromEntries(['aA', 'aB', 'aT', 'aH', 'aRect', 'aFix', 'aRnd'].map((k) => [k, attr(pg, k, MAX)]));
  for (const [i, order] of [[0, 1], [1, 3]]) add(pg, material(G.peopleV, G.peopleF, { ...P, uPass: { value: i } }), order);
  const HATS = 1100, hg = quad(HATS), H = Object.fromEntries(['aA', 'aB', 'aT', 'aRect', 'aFix', 'aRnd'].map((k) => [k, attr(hg, k, HATS)])), hatU = { uFall: { value: new THREE.Vector2(194.0, .85) }, uHats: { value: 1 } }, hats = add(hg, material(G.hatsV, G.peopleF, hatU), 5);
  const THINGS = 700, tg = quad(0), Q = Object.fromEntries(['aP', 'aQ', 'aC', 'aRect'].map((k) => [k, attr(tg, k, THINGS)])), things = add(tg, material(G.thingsV, G.thingsF, { uBand: { value: tBand }, uLit: { value: 1 } }), 4);
  const D = { uBefore: { value: tBefore }, uDoor: { value: v4() }, uWedge: { value: v4() }, uHatR: { value: v4() }, uHatP: { value: v4() }, uOld: { value: 0 }, uGlow: { value: 1 }, uFeet: { value: new Float32Array(6) }, uShade: { value: 0 }, uHatC: { value: new THREE.Vector3(...HER) } }, door = add(full, material(G.flat, G.door, D), 9);

  // ---- the song: when does what happen
  const bars = N.bars, line = (text, near) => N.lines.filter((l) => l.text.toLowerCase().startsWith(text.toLowerCase())).sort((a, b) => Math.abs(a.words[0][0] - near) - Math.abs(b.words[0][0] - near))[0].words.map((w) => w[0]);
  const bar = (i) => bars[i], bassOf = (i) => N.parts.bass.filter((n) => n[0] > bar(i) - .03 && n[0] < bar(i + 1) - .03).map((n) => n[0]);
  // the bass stops: a hole
  const gaps = []; for (let i = 2; i < bars.length - 2; i++) { const b = bassOf(i); if (b.length && b[0] - bar(i) > 1.2 && ![[86.3, 98], [100.8, 112], [bar(71) - .1, 999]].some(([p, q]) => b[0] > p && bar(i) < q)) gaps.push({ i, from: bar(i), to: b[0] }); }
  const step = (at, to, o = {}) => ({ at, to, spread: .3, dur: .7, base: 'ring', ...o });
  // a line that is sung: it starts forming `lead` before its first word; k < 1 pulls the later words closer, so that all of it stands while it is still being sung
  const say = (text, near, to, lead, k = .5, o = {}) => { const w = line(text, near); return step(w[0] - lead, to, { words: w.map((x) => w[0] + (x - w[0]) * k), lead, dur: .52, ...o }); }, under = { base: 'under' };
  const SHOW = [
    step(-9, 'idle', { dur: .01, spread: 0 }),
    say('I told', 88, 'story', .6, .7), step(90.1, 'p-lorry', { spread: .25, dur: .7 }), step(97.5, 'idle', { spread: 1, dur: 1 }),
    say('Lost the', 102, 'middle', .7, .7), step(104.0, 'p-fiddle', { spread: .25, dur: .7 }), step(111.4, 'idle', { spread: 1, dur: 1 }),
    step(bar(71), 'ring', { words: bassOf(71), any: true, lead: 0, dur: 1.1 }),
    say('She sold', 173, 'lorry', .95), step(175.2, 'p-lorry', { spread: .3, dur: .7 }),
    say('Got a', 178, 'fiddle', .85), say('You filled', 180, 'filled', .38), say('We spilled', 182, 'gin', .68), step(184.7, 'idle', { spread: .8, dur: 1.2 }),
    say('Then got', 188, 'holes', .4, 1, { dur: .35, letters: true }),
    step(191.45, 'jump', { spread: .5, dur: .5 }), step(193.75, 'under', { spread: .9, dur: .9 }),
    say('Got a', 196, 'fiddle', .85, .5, under), step(198.45, 'under', { dur: .7 }), say('We spilled', 200, 'gin', .85, .5, under), step(202.9, 'under', { dur: .65 }),
    say('Got it', 205, 'wrong', .85, .5, under), step(207.5, 'under', { dur: .65 }), say('She sold', 209, 'lorry', .85, .5, under), step(211.8, 'p-lorry', { spread: .2, dur: .7, base: 'under' }),
    say('Got a', 214, 'fiddle', .85, .5, under), step(216.2, 'p-fiddle', { spread: .2, dur: .7, base: 'under' }), say('We spilled', 218, 'gin', .85, .5, under), step(220.7, 'p-gin', { spread: .2, dur: .7, base: 'under' }),
    say('Got it', 223, 'wrong', .85, .5, under), step(225.6, 'under', { dur: .6 }), say('Got it', 227.4, 'wrong', .75, .5, under), step(230.1, 'under', { dur: .6 }), say('Got it', 232, 'wrong', .75, .5, under), step(236.55, 'idle', { spread: .25, dur: .6 }),
    say('She sold', 245, 'lorry', 1.05), step(247.65, 'ring', { spread: .4, dur: .8 }), say('Got a', 250, 'fiddle', 1.0, .45),
  ];
  const lettersAt = line('Then got', 188.4), wordsOf = { story: line('I told', 88), middle: line('Lost the', 102), filled: line('You filled', 180) };

  // ---- the two floor plans: a wide window and a phone
  const bytes = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
  const FIG = Object.keys(atlas.at).filter((k) => /^[am]\d/.test(k)), HAT = Object.keys(atlas.at).filter((k) => /^h\d/.test(k)), rect = (k) => { const [x, y, w, h] = atlas.at[k]; return [x / atlas.size[0], 1 - y / atlas.size[1], w / atlas.size[0], -h / atlas.size[1]]; }, dims = (k) => [atlas.at[k][2] / atlas.unit * 78, atlas.at[k][3] / atlas.unit * 78];
  const plan = (J, name) => {
    const n = J.n, rnd = kit.random(31), W = { name, J, n, place: PLACE[name], fig: J.fig, full: {}, part: {}, steps: [], map: name === 'wide' ? mapWide : mapTall };
    for (const [k, v] of Object.entries(J.full)) W.full[k] = { xy: bytes(v.xy, Int16Array), w: bytes(v.w, Uint8Array) };
    for (const [k, v] of Object.entries(J.part)) W.part[k] = { i: bytes(v.i, Uint16Array), xy: bytes(v.xy, Int16Array), w: bytes(v.w, Uint8Array) };
    const R = W.R = new Float32Array(n * 4).map(() => rnd()), xy = W.full.idle.xy; W.fix = {}; for (const k of ['aH', 'aRect', 'aFix']) W.fix[k] = new Float32Array(n * 4); W.fix.aRnd = R;
    // friends come in the same cloth
    const groups = Array.from({ length: Math.round(n / 36) }, () => { const i = Math.floor(rnd() * n); return [xy[i * 2], xy[i * 2 + 1], Math.floor(rnd() * 16), Math.floor(rnd() * 16)]; });
    for (let i = 0; i < n; i++) {
      const x = xy[i * 2], y = xy[i * 2 + 1]; let g = groups[Math.floor(rnd() * groups.length)]; if (rnd() < .84) { let best = 1e9; for (const q of groups) { const d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < best) { best = d; g = q; } } }
      const k = FIG[Math.floor(rnd() * FIG.length)]; W.fix.aRect.set(rect(k), i * 4); W.fix.aFix.set([...dims(k), g[2], g[3]], i * 4); W.fix.aH.set([W.full.holes.xy[i * 2] - x, W.full.holes.xy[i * 2 + 1] - y, W.full.holes.w[i], x < 0 ? -1 : 1], i * 4);
    }
    const [cx, cy] = J.box;
    W.step = (s) => {                                                                 // one step of the show: where everybody is, when each one starts
      if (W.steps[s]) return W.steps[s]; const S = SHOW[s], a = new Float32Array(n * 4), t = new Float32Array(n * 2), key = S.to === 'under' ? 'idle' : W.full[S.to] ? S.to : S.base === 'under' ? 'idle' : S.base, f = W.full[key], state = S.to === 'jump' ? -2 : S.to === 'under' || (S.base === 'under' && !W.full[S.to]) ? -1 : 0, faces = key === 'ring';
      const when = (w, r) => S.words ? (S.any ? S.words[Math.floor(r * S.words.length)] : S.words[Math.min(w, S.words.length - 1)] - S.lead + r * .12) : S.at + r * S.spread;
      const L = J.letters; for (let i = 0; i < n; i++) { const x = f.xy[i * 2], y = f.xy[i * 2 + 1], r = R[i * 4 + 2]; a[i * 4] = x; a[i * 4 + 1] = y; a[i * 4 + 2] = faces ? Math.atan2(cx - x, y - cy) + (R[i * 4] - .5) * .9 : R[i * 4 + 1] * TAU; a[i * 4 + 3] = state; t[i * 2] = when(S.letters ? L[f.w[i]].word : W.full[S.to] ? f.w[i] : Math.floor(r * 4), r); t[i * 2 + 1] = S.dur * (.8 + .4 * R[i * 4]); if (state < 0 && !W.full[S.to]) t[i * 2] = S.at + r * .3; }
      const p = W.part[S.to]; if (p) for (let j = 0; j < p.i.length; j++) { const i = p.i[j], r = R[i * 4 + 2]; a[i * 4] = p.xy[j * 2]; a[i * 4 + 1] = p.xy[j * 2 + 1]; a[i * 4 + 2] = (R[i * 4 + 1] - .5) * (S.to[1] === '-' ? 1.2 : .5); a[i * 4 + 3] = 1; t[i * 2] = when(p.w[j], r); }
      const group = new Float32Array(n); if (p) for (let j = 0; j < p.i.length; j++) if (p.w[j] >= 8) group[p.i[j]] = S.to === 'p-lorry' ? p.w[j] - 7 : S.to === 'p-fiddle' ? 3 : 4;
      return (W.steps[s] = { a, t, group });
    };
    return W;
  };
  const plans = { wide: plan(wide, 'wide'), tall: plan(tall, 'tall') }; let W = null, shown = -1;
  await kit.breathe();

  // ---- the camera: [second, what to see, how wide, how high, how far turned]. It glides from one to the next
  const views = (W) => {
    const J = W.J, [bx, by, bw, bh] = J.box, B = W.place, T = W.name === 'tall', all = (z = 1, r = 0, dy = 0, dx = 0) => [bx + dx, by + dy, bw * (T ? 1 : 1.035) / z, bh / z, r], at = (p, w, h, r, dx = 0, dy = 0) => [p[0] + dx, p[1] + dy, T ? w * .72 : w, T ? w * .72 : h, r], [, , , ry] = J.room; void ry;
    const spot = (x, y, w, h, r) => [bx + x * bw / 2, by + y * bh / 2, T ? w * .75 : w, T ? w * .9 : h, r];
    const both = T ? [bx, by - 110, 900, 1490, 0] : [bx + 20, by - 140, 2700, 1150, 0];                  // the floor and the bar: the question and the answer
    return [[0, ...spot(-.5, .1, 820, 420, -38)], [2.9, ...spot(-.5, .1, 820, 420, -38)], [9.8, ...spot(-.25, .35, 900, 470, -64)], [11.6, ...at(B.talk, 640, 330, -150)], [18.6, ...at(B.drums, 640, 330, -186, -110)], [23.6, ...spot(.35, .3, 900, 460, -140)], [25.6, ...at(B.talk, 560, 300, -170)], [32, ...at(B.talk, 640, 320, -196)], [36, ...at(B.congas, 560, 290, -168)], [39.6, ...spot(.1, .5, 1000, 520, -118)],
      [42, ...at(B.piano, 720, 330, -8, 0, 40)], [48.4, ...at(B.piano, 760, 400, 9, -40)], [51.3, ...spot(.4, .2, 860, 450, 48)], [54, ...at(B.shekere, 620, 320, 160)], [58, ...at(B.congas, 640, 330, 188)], [60.8, ...spot(-.1, .3, 940, 480, 150)], [63, ...at(B.horns[2], 640, 330, 178, 0, -40)], [70, ...at(B.horns[2], 700, 370, 194, 0, -40)], [72.4, ...at(B.sticks, 560, 290, 172)], [76.8, ...at(B.horns[2], 740, 390, 168, 0, -40)], [81, ...spot(0, .5, 1100, 560, 96)], [86.3, ...all(1)],
      [90, ...all(1.03)], [97, ...all(1.06)], [101, ...all(1)], [104, ...all(1.03)], [111, ...all(1.06)], [116, ...spot(.3, .3, 1000, 520, 34)], [119, ...at(B.bass, 700, 360, 176)], [122.6, ...at(B.piano, 820, 430, 14, -30)], [126, ...at(B.piano, 720, 310, -6, 0, 44)], [131.6, ...at(B.piano, 720, 330, 5, 0, 44)], [135, ...at(B.piano, 720, 300, 12, 0, 44)], [138, ...at(B.talk, 640, 330, 164)], [142, ...at(B.horns[2], 700, 370, 184, 0, -40)], [145.6, ...at(B.drums, 600, 310, 200, -40)], [148, ...at(B.piano, 760, 400, 13, -20, 10)],
      [154.5, ...at(B.piano, 720, 340, -9, 0, 40)], [158.5, ...at(B.piano, 760, 420, -16, -90, -60)], [162, ...spot(.32, .42, 1120, 600, -21)], [167.5, ...all(1.03, -3)], [170.4, ...both], [177.0, ...both], [178.0, ...all(1)], [182, ...all(1)], [184.2, ...all(1.03)], [187.0, ...spot(0, .05, 1000, 440, 11)], [188.3, ...all(1)], [191.6, ...all(1.02)], [193.6, ...all(.97)], [196, ...all(1)], [205, ...all(1)], [207.6, ...all(1.04, 2)], [209.4, ...all(1)],
      [213, ...all(1.04, -2)], [214.2, ...all(1)], [217.4, ...all(1.04, 2)], [218.6, ...all(1)], [222, ...all(1.05, -2)], [223, ...all(1)], [232, ...all(1)], [236.5, ...all(1.05)], [239, ...at(B.drums, 700, 360, 168, -100)], [242.4, ...at(B.horns[2], 740, 390, 184, 0, -40)], [244.6, ...all(1.1, 20)], [245.5, ...all(1)], [247.4, ...all(1.03)], [250, ...all(1)], [251.4, ...all(1.03)], [262, ...all(1.03)]];
  };
  for (const W of Object.values(plans)) {
    W.views = views(W); W.view = (t) => { const V = W.views; let i = 0; while (i < V.length - 2 && V[i + 1][0] <= t) i++; const a = V[i], b = V[i + 1], u = ease((t - a[0]) / (b[0] - a[0])); return [mix(a[1], b[1], u), mix(a[2], b[2], u), a[3] * (b[3] / a[3]) ** u, a[4] * (b[4] / a[4]) ** u, mix(a[5], b[5], u) * Math.PI / 180]; };
    // which letter opens at which gap: one that is in sight, not one of the last ones; and only a piece of it, sawn off somewhere
    const L = W.J.letters, big = L.map((l, i) => i).filter((i) => L[i].word >= 3), last = [], r = kit.random(7); W.gaps = gaps.map((g) => { const [x, y, w, h] = W.view(g.from + .6); let best = -1, score = 1e9; for (const i of big) { const b = L[i].box, d = Math.hypot(((b[0] + b[2]) / 2 - x) / w, ((b[1] + b[3]) / 2 - y) / h) + (last.includes(i) ? 9 : 0) + r() * .2; if (d < score) { score = d; best = i; } } last.push(best); if (last.length > 4) last.shift(); const b = L[best].box, a = r() * TAU, n = [Math.cos(a), Math.sin(a)]; return { ...g, letter: best, cut: [best, ...n, ((b[0] + b[2]) / 2) * n[0] + ((b[1] + b[3]) / 2) * n[1] + 26 + r() * 40] }; });
  }

  // ---- hands: where is this hand at this second, between the skin it has struck and the one it will strike
  const seq = (...L) => L.flatMap(([part, at]) => N.parts[part].map((n, i) => ({ t: n[0], v: n[3], at: typeof at === 'function' ? at(n, i) : at }))).sort((a, b) => a.t - b.t);
  const alternate = (E) => { const o = [[], []]; let h = 0, was = -9; for (const e of E) { h = e.t - was < .5 ? 1 - h : 1; was = e.t; o[h].push(e); } return o; };
  const hand = (E, t, rest, up = 14) => {
    let a = 0, b = E.length; while (a < b) { const m = (a + b) >> 1; if (E[m].t <= t) a = m + 1; else b = m; } const p = E[a - 1], q = E[a], since = p ? t - p.t : 9, till = q ? q.t - t : 9; rest ??= (p ?? q).at; const idle = p ? ease((since - .5) / .7) : 1, from = p ? [mix(p.at[0], rest[0], idle), mix(p.at[1], rest[1], idle)] : rest;
    if (!q) return { x: from[0], y: from[1], up: 0 }; const span = Math.min(p ? q.t - p.t : 1, 1), u = ease(clamp(1 - till / span)); return { x: mix(from[0], q.at[0], u), y: mix(from[1], q.at[1], u), up: Math.sin(Math.PI * clamp(Math.min(since, till) / Math.max(.09, span) * 1.2)) * Math.min(1, span * 3.2) * up };
  };

  // ---- the list of loose things for this picture
  let m = 0; const thing = (type, x, y, w, h, rot = 0, c = [1, 1, 1], o = {}) => { if (m >= THINGS) return; const i = m++ * 4; Q.aP.array.set([x, y, w, h], i); Q.aQ.array.set([rot, type, o.p ?? 0, o.shadow ?? 7], i); Q.aC.array.set([...c, o.a ?? 1], i); if (o.rect) Q.aRect.array.set(o.rect, i); };
  const band = atlas.band, paint = (k, x, y, w, rot = 0, o = {}) => { const [bx, by, bw, bh] = band.at[k]; thing(0, x, y, w * (o.sx ?? 1), w * bh / bw * (o.sy ?? 1), rot, o.c ?? [1, 1, 1], { ...o, rect: [bx / band.size[0], 1 - by / band.size[1], bw / band.size[0], -bh / band.size[1]] }); };
  const person = (k, x, y, tall, rot, c, o = {}) => { const [, , w, h] = atlas.at[k]; const s = tall / (h - 20); thing(4, x, y, w * s, h * s, rot, c, { ...o, rect: rect(k) }); };
  const limb = (x0, y0, x1, y1, w0, c, o = {}) => { const w1 = o.w1 ?? w0; thing(1, (x0 + x1) / 2, (y0 + y1) / 2, Math.hypot(x1 - x0, y1 - y0) + (w0 + w1) / 2, Math.max(w0, w1), Math.atan2(y1 - y0, x1 - x0), c, { p: w1 / w0, ...o }); };
  // an arm bends at the elbow and ends in a hand; open: fingers spread (1) or closed round something (0)
  const arm = (sx, sy, hx, hy, side, o = {}) => { const l = o.l ?? 27, d = Math.max(1, Math.hypot(hx - sx, hy - sy)), k = Math.min(d, 2 * l - 1), h = Math.sqrt(l * l - k * k / 4) * side, ux = (hx - sx) / d, uy = (hy - sy) / d, ex = sx + ux * k / 2 - uy * h, ey = sy + uy * k / 2 + ux * h, qx = sx + ux * k, qy = sy + uy * k, sh = 5 + (o.up ?? 0) * .7; limb(sx, sy, ex, ey, 14, SKIN, { w1: 11, shadow: 5 }); limb(ex, ey, qx, qy, 11, SKIN, { w1: 8, shadow: sh }); const a = o.a ?? Math.atan2(qy - ey, qx - ex), f = o.open ?? 1; thing(5, qx + Math.cos(a) * 5, qy + Math.sin(a) * 5, 26, 26, a, [.57, .365, .25], { p: side * (1 + f), shadow: sh }); return [qx, qy]; };
  const skin = (x, y, d, c, hit) => { thing(2, x, y, d, d, 0, c, { p: 1, shadow: 10 }); if (hit > .03) thing(2, x, y, d * (.86 - .5 * (1 - hit)), d * (.86 - .5 * (1 - hit)), 0, [1, .97, .88], { shadow: 0, a: hit * .85 }); };

  // everything that is struck needs its place once
  for (const W of Object.values(plans)) {
    const B = W.place, [dx, dy] = B.drums, [cx, cy] = B.congas, [kx, ky] = B.piano, K = B.key, D = (W.drum = { snare: [dx - 38, dy - 46], hat: [dx - 82, dy - 28], tom1: [dx + 4, dy - 88], tom2: [dx + 58, dy - 52], crash: [dx - 58, dy - 104], ride: [dx + 72, dy - 104], kick: [dx + 8, dy - 78], seat: [dx, dy + 14], conga: [cx - 26, cy - 58], tumba: [cx + 34, cy - 60], csit: [cx, cy + 8] });
    W.left = seq(['snare/snare', D.snare], ['snare/side', D.snare], ['toms/tom1', D.tom1], ['toms/tom2', D.tom2]); W.right = seq(['hats/hat', D.hat], ['hats/ohat', D.hat], ['crash/crash', D.crash]);
    W.cong = alternate(seq(['congas/conga', D.conga], ['congas/conga_mute', (n, i) => [D.conga[0] + (i % 2 ? 9 : -9), D.conga[1] + 11]], ['congas/tumba', D.tumba]));
    W.talkHits = seq(['talking-drum', [B.talk[0] + 34, B.talk[1] - 44]]);
    // the piano: 21 white keys from C3 to B5
    const white = [0, 2, 4, 5, 7, 9, 11], P0 = 48, kw = K * .92 / 21; W.key = (p) => { const o = Math.floor((p - P0) / 12), s = (p - P0) % 12, i = white.indexOf(s), wx = i >= 0 ? o * 7 + i + .5 : o * 7 + white.filter((q) => q < s).length; return { x: kx - K * .46 + wx * kw, black: i < 0 }; }; W.kw = kw;
    // both hands stay near each other: of a chord the lower notes are for the left one, a single note is for the right one
    const chords = []; for (const n of N.parts['electric-piano'].slice().sort((p, q) => p[0] - q[0])) { const c = chords.at(-1); if (c && n[0] - c.t < .045) c.p.push(n[2]); else chords.push({ t: n[0], p: [n[2]] }); }
    const over = (P) => [P.reduce((s, p) => s + W.key(p).x, 0) / P.length, ky + (P.some((p) => W.key(p).black) ? 44 : 60)]; W.pl = []; W.pr = [];
    for (const c of chords) { c.p.sort((p, q) => p - q); const k = c.p.length >> 1, r = over(c.p.slice(k)), l = k ? over(c.p.slice(0, k)) : [r[0] - 62, ky + 68]; if (r[0] - l[0] < 34) l[0] = r[0] - 34; W.pl.push({ t: c.t, at: l }); W.pr.push({ t: c.t, at: r }); }
  }
  const side = (part, t, over = .12) => { const n = N.last(part, t); if (!n) return 0; const c = n.i, u = 1 - (1 - clamp(n.age / over)) ** 3; return mix(c % 2 ? 1 : -1, c % 2 ? -1 : 1, u) * Math.exp(-Math.max(0, n.age - .5) * 1.5); };
  const turn = (part, t) => { const n = N.last(part, t); if (!n) return [0, 1]; const k = Math.floor(n.i / 4); return [k, n.i % 4 === 0 ? clamp(n.age / .28) : 1]; };

  // where she is
  const HERPATH = (W) => { const B = W.place, [bx, by, bw, bh] = W.J.box, T = W.name === 'tall', low = [bx, by + bh / 2 - (T ? 30 : 62)], pn = [B.piano[0] - B.key * .5 - 30, B.piano[1] - 30], c = W.J.letters.filter((l) => l.c === 'O' && l.word >= 3)[0].box, hole = [(c[0] + c[2]) / 2, c[1] + 40]; return { hole, keys: [[0, B.singer], [39.8, B.singer], [42, pn], [49.5, pn], [52, B.singer], [82, B.singer], [86.4, low], [112.5, low], [117, B.singer], [121, B.singer], [123.5, pn], [161, pn], [166, [bx, by]], [171.8, [bx, by]], [172.9, low], [184.6, low], [186.6, [bx, by + (T ? 95 : 14)]], [190.35, [bx, by + (T ? 95 : 14)]], [190.95, hole], [194, hole], [195.6, low], [236.6, low], [239, B.singer], [243, B.singer], [245.2, low], [262, low]] }; };
  for (const W of Object.values(plans)) { const h = HERPATH(W); W.hole = h.hole; W.her = (t) => { let i = 0; while (i < h.keys.length - 2 && h.keys[i + 1][0] <= t) i++; const a = h.keys[i], b = h.keys[i + 1], u = ease((t - a[0]) / (b[0] - a[0])); return { x: mix(a[1][0], b[1][0], u), y: mix(a[1][1], b[1][1], u), walk: Math.sin(Math.PI * u) * (Math.hypot(a[1][0] - b[1][0], a[1][1] - b[1][1]) > 30 ? 1 : 0), dir: Math.atan2(b[1][0] - a[1][0], a[1][1] - b[1][1]) }; }; }

  // ---- hats: everybody's hat flies up, enough of them spell what the room has understood
  const setHats = (W) => {
    const p = W.part.lorry, F = W.full.holes.xy, rnd = kit.random(5), w = line('She sold', 191.5), names = HAT.length ? HAT : [FIG[0]]; let j = 0;
    const one = (i, to, start, dur, wild) => { const k = names[Math.floor(rnd() * names.length)], a = j++ * 4; H.aA.array.set([F[i * 2], F[i * 2 + 1], rnd() * TAU, 0], a); H.aB.array.set([...to, (rnd() - .5) * .8, 0], a); H.aT.array.set([start, dur, W.J.ms.lorry * 1.22, 1], a); H.aRect.array.set(rect(k), a); H.aFix.array.set([...dims(k), Math.floor(rnd() * 16), 0], a); H.aRnd.array.set([rnd(), rnd(), rnd(), wild ? 2 : rnd()], a); };
    for (let q = 0; q < p.i.length && j < HATS - 260; q++) one(p.i[q], [p.xy[q * 2], p.xy[q * 2 + 1]], [191.60, 191.63, 191.85, 191.95][p.w[q]] + rnd() * .1, .5 + rnd() * .12, false);
    const [bx, by, bw] = W.J.box; for (let q = 0; q < 200; q++) { let i = Math.floor(rnd() * W.n), n = 0; while ((Math.abs(F[i * 2] - bx) > bw * .6 || Math.abs(F[i * 2 + 1] - by) > bw * .5) && n++ < 50) i = Math.floor(rnd() * W.n); one(i, [bx + (F[i * 2] - bx) * 1.25, by + (F[i * 2 + 1] - by) * 1.25], 191.62 + rnd() * .10, .48 + rnd() * .28, true); } hg.instanceCount = j; for (const a of Object.values(H)) a.needsUpdate = true;
  };
  const choose = () => {                                                               // wide or tall, by the free part of the window
    const w = safe.w / safe.h > 1.1 ? plans.wide : plans.tall; if (w === W) return; W = w; shown = -1; pg.instanceCount = W.n; for (const [k, a] of Object.entries(W.fix)) { A[k].array.set(a); A[k].needsUpdate = true; } setHats(W);
    const J = W.J; F.uMap.value = W.map; F.uMapBox.value.set(...J.map); F.uRoom.value.set(...J.room); F.uRoom.value.w += 700; F.uBar.value.set(...J.solid[0]); F.uStage.value.set(...J.solid[1]); F.uStage.value.w += 700; shared.uFig.value = W.fig;
  };
  const upload = (s) => { if (s === shown) return; const a = W.step(Math.max(0, s - 1)), b = W.step(s), n = W.n; A.aA.array.set(a.a); A.aB.array.set(b.a); const T = A.aT.array; for (let i = 0; i < n; i++) { T[i * 4] = b.t[i * 2]; T[i * 4 + 1] = b.t[i * 2 + 1]; T[i * 4 + 2] = a.group[i]; T[i * 4 + 3] = b.group[i]; } for (const k of ['aA', 'aB', 'aT']) A[k].needsUpdate = true; shown = s; };
  const groupsAt = (key, t, V, S) => { const g = W.J.groups[key]; if (!g) return; if (key === 'p-lorry') { const a = N.count('trumpet-1', t) * .5 - .5 * (1 - clamp((N.last('trumpet-1', t)?.age ?? 9) / .2)); g.forEach((q, i) => V[i + 1].set(q[0], q[1], a)); } else if (key === 'p-fiddle') { const s = side('tenor-sax', t, .22) * 60 * (W.name === 'tall' ? .5 : 1); S.x = g[0][0] * s; S.y = g[0][1] * s; } else { const u = (t * 1.1) % 1; S.z = 30 * u; S.w = 46 * u; } };

  choose(); for (let i = 0; i < SHOW.length; i++) { W.step(i); if (i % 5 === 4) await kit.breathe(); }          // all formations now, so that no picture has to wait for one
  await kit.breathe(); await kit.warm(renderer, stage, camera);

  return {
    size() {},
    draw(f) {
      const t = f.t, k = size.k, s_ = f.safe; safe = s_; choose(); shared.uT.value = t;
      // ---- camera
      const kick = N.hit('kick/kick', t, .16), v = W.view(t), z = Math.min(s_.w / v[2], s_.h / v[3]) * (1 + .010 * kick) * k, sway = Math.sin(t * .23) * .012; U.uCam.set(v[0] + f.pointer[0] * 10 / (z / k), v[1] + f.pointer[1] * 8 / (z / k), z, v[4] + sway * (Math.abs(v[4]) > .04 ? 1 : 0)); U.uView.set((s_.x + s_.w / 2) * k, (s_.y + s_.h / 2) * k, size.px, size.py);
      // ---- the show
      let s = 0; while (s < SHOW.length - 1 && SHOW[s + 1].at <= t) s++; upload(s); const S = SHOW[s], S0 = SHOW[Math.max(0, s - 1)];
      P.uMsA.value = W.J.ms[S0.to] ?? 1; P.uMsB.value = W.J.ms[S.to] ?? 1; P.uWa.value = S0.to === 'idle' ? 1 : 0; P.uWb.value = S.to === 'idle' ? 1 : 0; P.uShA.value.set(0, 0, 0, 0); P.uShB.value.set(0, 0, 0, 0); groupsAt(S0.to, t, P.uGA.value, P.uShA.value); groupsAt(S.to, t, P.uGB.value, P.uShB.value);
      { const L = [[0, 1], [85.6, 1], [87.2, .16], [112.5, .16], [114.5, 1], [163, 1], [167, .3], [171, .12], [190, .12], [191.6, 0], [237, 0], [238.4, 1], [243.6, 1], [245.4, .12], [262, .12]]; let i = 0; while (i < L.length - 2 && L[i + 1][0] <= t) i++; const hi = N.last('bell/agogo_hi', t), lo = N.last('bell/agogo_lo', t), b = !hi ? lo : !lo ? hi : hi.age < lo.age ? hi : lo; U.uLamp.set(mix(L[i][1], L[i + 1][1], clamp((t - L[i][0]) / (L[i + 1][0] - L[i][0]))), b ? Math.exp(-b.age / .22) : 0, b ? b.i + (b === lo ? .5 : 0) : 0, t * .62); }
      { const lorry = S.to === 'p-lorry', T = W.name === 'tall' ? .6 : 1; P.uBob.value.set((lorry ? 13 : 4) * kick * T, lorry ? .013 * side('bass', t, .3) : S.to === 'p-gin' ? .05 * Math.sin(t * 2.75) : 0, W.J.box[0], lorry ? 0 : 1); }
      P.uDrop.value = kick; P.uSnap.value = N.hit('snare/snare', t, .08); P.uStep.value.set(side('tenor-guitar', t), side('rhythm-guitar', t), 0, 0); P.uTurn.value.set(...turn('tenor-guitar', t), ...turn('rhythm-guitar', t));
      const gone = t > 191.66 && t < 194.05; P.uHats.value = gone ? 0 : 1; hats.visible = t > 191.4 && t < 195.4;
      // ---- holes
      const open = F.uOpen.value; open.fill(0); F.uCut.value.set(-1, 0, 0, 0); F.uFill.value = 0; const L = W.J.letters;
      if (S.to === 'idle' || S0.to === 'idle') for (const g of W.gaps) if (t > g.from - .05 && t < g.to + .12) { open[g.letter] = ease((t - g.from + .04) / .16) * (1 - ease((t - g.to + .05) / .14)); F.uCut.value.set(...g.cut); }
      if (t > 188 && t < 193) { L.forEach((l, i) => { open[i] = ease((t - lettersAt[l.word] + .10) / .2); }); F.uCut.value.x = -1; }
      const v0 = clamp((t - 191.75) / .55), v1 = clamp((236.95 - t) / .22); F.uVoid.value = t > 191.75 && t < 236.95 ? 1400 * (t < 200 ? v0 * v0 : v1) : 0; F.uFill.value = 0;
      const gw = wordsOf[S.to] ?? null, gi = ['story', 'middle', 'filled'].indexOf(S.to); F.uGap.value.set(Math.max(0, gi), gi >= 0 ? 1 - ease((t - gw.at(-1) - 1.5) / .4) : 0); if (gw) gw.forEach((w, i) => { F.uWord.value[i] = ease((t - w + .12) / .2); });
      // ---- waves: the horns push, the toms and the talking drum too
      const horn = N.last('tenor-sax', t), B = W.place; P.uWave.value.set(horn ? horn.v * Math.exp(-horn.age / .9) : 0, horn ? horn.age : 9); P.uWaveAt.value.set(B.horns[2][0], B.horns[2][1], 620, 520);
      keys.fill(0); for (const n of N.now('electric-piano', t)) { const q = W.key(n.pitch).x, i = Math.round((q - (B.piano[0] - B.key / 2)) / B.key * 63); for (const [d, a] of [[0, 1], [-1, .6], [1, .6]]) keys[clamp(i + d, 0, 63)] = Math.max(keys[clamp(i + d, 0, 63)], 255 * a * n.v * Math.exp(-n.age / .5)); } tKeys.needsUpdate = true; P.uLane.value.set(B.piano[0] - B.key / 2, B.piano[0] + B.key / 2, B.piano[1] - 460, B.piano[1] - 120);
      // ---- band
      m = 0; const inView = (x, y, r) => Math.hypot(x - v[0], y - v[1]) < r + Math.max(v[2], v[3], size.w / (z / k), size.h / (z / k)) * .75, low = W.J.solid[1][1];
      if (t < 191.9 || t > 194) { if (v[1] + Math.hypot(size.w, size.h) / (z / k) * .6 > low) this.band(t, B, kick); this.bar(t, k); }
      this.her(t, k); tg.instanceCount = m; for (const a of Object.values(Q)) { a.needsUpdate = true; }
      // ---- the door
      this.door(t, f, k); renderer.setRenderTarget(null); renderer.render(stage, camera);
    },
    band(t, B, kick) {
      const late = t > 194; const hit = (p, f = .12) => N.hit(p, t, f), D = W.drum, on = (p) => { const n = N.last(p, t); return n && n.age < Math.max(.14, n.d ?? 0) ? n : null; }, buzz = (h) => 1 + .035 * h * Math.sin(t * 90);
      for (const [k, x, y, w, r] of B.props) paint(k, x, y, w * (k === 'amp' ? buzz(hit(x < 0 ? 'tenor-guitar' : x < 200 ? 'bass' : 'rhythm-guitar', .1)) : 1), r, k === 'rug' ? { shadow: 3, c: [.80, .74, .74] } : { shadow: 8 });
      // three who dance for the band: steps with the rhythm guitar, a turn on the claves
      B.dancers.forEach(([x, y], i) => { const s = side('rhythm-guitar', t), c = N.last('sticks/claves', t), n = c ? c.i + i : i, u = c ? ease(c.age / .22) : 1, h = (q) => ((Math.sin(q * 12.9898) * 43758.5453) % 1 + 1) % 1, a = mix(h(n - 1), h(n), u) * 1.7 - .85; person(['a2', 'a7', 'a9'][i], x + s * 9 * (i % 2 ? -1 : 1), y - 4 * kick, 86 * (1 - .05 * kick), Math.PI + a, late ? BLUES[i + 1] : WHITE, { shadow: 11, p: late ? 0 : [2, 6, 11][i] }); });
      const sit = (at, k, r = 0) => person(k, at[0], at[1] + 8, 82, r, late ? BLUES[(seat++) % 4] : WHITE, { shadow: 9 }); let seat = 0;
      // horns: the bell lifts while it sounds, the fingers change with every note
      const HP = ['trumpet-1', 'trumpet-2', 'alto-sax', 'tenor-sax', 'bari-sax'], HN = ['trumpet', 'trumpet', 'alto', 'tenor', 'bari'], HB = ['b3', 'b5', 'b0', 'b4', 'b7'];
      HP.forEach((p, i) => {
        const [x, y] = B.horns[i], n = on(p), l = N.last(p, t), h = n ? .55 + .45 * Math.exp(-n.age / .2) : l ? .4 * Math.exp(-(l.age - (l.d ?? .1)) / .3) : 0, r = (i % 2 ? .05 : -.05) + side(p, t, .14) * .07, f = l ? (l.pitch % 3) * 3 : 0, yy = y - 6 * h;
        if (i < 2) { paint('trumpet', x + r * 50, yy - 58 - 5 * h, 84 * (1 + .05 * h), -Math.PI / 2 + r, { shadow: 9 + 6 * h }); arm(x - 21, yy - 5, x - 9 + r * 40, yy - 50 - 4 * h, -1, { a: -.2, open: 0 }); arm(x + 21, yy - 5, x + 10 + r * 40, yy - 58 - 4 * h - f * .5, 1, { a: Math.PI + .4, open: .3 }); }
        else { const w = [42, 48, 58][i - 2] * (1 + .05 * h), wh = w * band.at[HN[i]][3] / band.at[HN[i]][2], q = [2.9, 2.85, 2.8][i - 2] - r - .16 * h, lx = -w * .44, ly = -wh * [.40, .41, .24][i - 2], gx = x + 1 - (Math.cos(q) * lx - Math.sin(q) * ly), gy = yy - 38 - (Math.sin(q) * lx + Math.cos(q) * ly); paint(HN[i], gx, gy, w, q, { shadow: 8 + 5 * h }); arm(x - 21, yy - 5, gx + 2 + f * .4, gy + 18 - f, -1, { a: -.35, open: .5 }); arm(x + 21, yy - 5, gx + w * .30, gy - 2 + f, 1, { a: Math.PI + .7, open: .5, l: 29 }); }
        if (n) for (let k = 0; k < 3; k++) { const u = ((n.age * 2.2 + k / 3) % 1), a = -Math.PI / 2 + r, bx = i < 2 ? x + r * 90 : x - 34 - i * 2, by = i < 2 ? yy - 104 : yy - 84 - i * 5; thing(6, bx + Math.cos(a) * 26 * u, by + Math.sin(a) * 26 * u, 22 + 34 * u, 22 + 34 * u, a, [1, .90, .62], { shadow: 0, a: (1 - u) * .55 * h }); }
        sit([x, yy], HB[i], r);
      });
      // guitars and bass: one hand picks, the other one is where the note is
      for (const [p, q, nm, body, w, lo, hi] of [['tenor-guitar', B.tenorg, 'guitar1', 'b10', 122, 50, 74], ['rhythm-guitar', B.rhythmg, 'guitar2', 'b3', 122, 54, 80], ['bass', B.bass, 'bassg', 'b5', 142, 28, 52]]) {
        const s = side(p, t), n = N.last(p, t), h = n ? Math.exp(-n.age / .12) : 0, x = q[0] + s * 5, y = q[1], r = Math.PI + .16 + s * .05, gx = x - (nm === 'bassg' ? 26 : 18), gy = y - 42, u = n ? clamp((n.pitch - lo) / (hi - lo)) : .4, c = Math.cos(r), sn = Math.sin(r), neck = mix(w * .40, w * .12, u);
        paint(nm, gx, gy, w * buzz(h * .3), r, { shadow: 10 }); arm(x - 21, y - 5, gx + c * neck - 2, gy + sn * neck + 7, -1, { a: -1.5, open: .7, l: 31 }); const st = n ? (n.i % 2 ? 1 : -1) * Math.exp(-n.age / .09) : 0; arm(x + 22, y - 5, gx - c * w * .20 + 3, gy - sn * w * .2 + 8 + st * 7, 1, { a: Math.PI + .9, open: .6 }); sit([x, y], body, s * .07);
      }
      // drums
      const kk = 1 + .06 * kick, dr = (nm, at, w, h, f = .8) => { paint(nm, ...at, w * (1 - .03 * h), 0, { shadow: 10 }); if (h > .03) thing(2, ...at, w * f * (.55 + .4 * h), w * f * (.55 + .4 * h), 0, [1, .98, .90], { shadow: 0, a: h * .8 }); };
      paint('kick', ...D.kick, 54 * kk, Math.PI / 2, { sy: 1.95, shadow: 11 }); dr('tom', D.tom2, 66, hit('toms/tom2', .2)); dr('tom', D.tom1, 52, hit('toms/tom1', .2)); dr('snare', D.snare, 50, Math.min(1, hit('snare/snare') + hit('snare/side')));
      const cy = (nm, at, w, h, sd = 1) => { const tilt = .06 * h * Math.sin(t * 34); paint(nm, ...at, w, h * .2 * Math.sin(t * 21), { sx: 1 - Math.abs(tilt), sy: 1 + tilt * .4, shadow: 13 + 7 * h * sd }); if (h > .03) thing(6, ...at, w * 1.1, w * 1.1, t * 3, [1, .96, .74], { shadow: 0, a: h * .7, p: 1 }); };
      cy('hihat', D.hat, 46, Math.max(hit('hats/hat', .07), hit('hats/ohat', .3))); cy('cymbal', D.crash, 68, hit('crash/crash', .9)); cy('cymbal', D.ride, 60, 0);
      const l = hand(W.left, t, [D.seat[0] - 26, D.seat[1] - 38]), r = hand(W.right, t, [D.seat[0] + 24, D.seat[1] - 40]);
      const sticked = (sx, sy, h, sd) => { const a = Math.atan2(h.y - sy, h.x - sx), R = 36, hx = h.x - Math.cos(a) * R, hy = h.y - Math.sin(a) * R + h.up * .6, tx = h.x - Math.cos(a) * h.up * .5, ty = h.y + h.up * .9, b = Math.atan2(ty - hy, tx - hx), d = Math.min(Math.hypot(hx - sx, hy - sy), 52), [ax, ay] = [sx + Math.cos(Math.atan2(hy - sy, hx - sx)) * d, sy + Math.sin(Math.atan2(hy - sy, hx - sx)) * d]; paint('stick1', (ax + tx) / 2, (ay + ty) / 2, 44, b + .61, { shadow: 6 + h.up * .6 }); arm(sx, sy, hx, hy, sd, { a: b, open: 0, up: h.up }); };
      sticked(D.seat[0] - 22, D.seat[1] - 6, l, -1); sticked(D.seat[0] + 22, D.seat[1] - 6, r, 1); sit(D.seat, 'b3');
      // congas: flat hands
      dr('conga', D.conga, 56, Math.max(hit('congas/conga'), .5 * hit('congas/conga_mute')), .74); dr('tumba', D.tumba, 66, hit('congas/tumba'), .74);
      W.cong.forEach((E, i) => { const h = hand(E, t, [D.csit[0] + (i ? 22 : -22), D.csit[1] - 34]); arm(D.csit[0] + (i ? 22 : -22), D.csit[1] - 6, h.x - 2, h.y + 8 + h.up * .8, i ? 1 : -1, { a: -Math.PI / 2 + (i ? -.25 : .25), up: h.up }); }); sit(D.csit, 'b0');
      // talking drum: the pitch is how hard it is squeezed
      { const [x, y] = B.talk, n = N.last('talking-drum', t), sq = n ? mix(1, 1.30 - (n.pitch - 50) / 12 * .62, Math.exp(-Math.max(0, n.age - .15) * 2)) : 1, h = hit('talking-drum'); paint('talk', x - 4, y - 50, 84, -.10, { sy: sq, shadow: 10 }); if (h > .03) thing(6, x + 44, y - 55, 40, 40, 0, [1, .93, .7], { shadow: 0, a: h * .9 }); arm(x - 21, y - 6, x - 8, y - 46 + 9 * (1 - sq), -1, { a: -1.2, open: .4 }); const q = hand(W.talkHits, t, [x + 58, y - 24]); sticked(x + 22, y - 6, { ...q, x: q.x + 6 }, 1); sit([x, y], 'b4'); }
      // shekere, claves and bell
      { const [x, y] = B.shekere, s = side('shekere/cabasa', t, .09), h = hit('shekere/cabasa', .06), gx = x + s * 11, gy = y - 56; paint('gourd', gx, gy, 54 * (1 + .05 * h), Math.PI + s * .24, { shadow: 11 + 3 * h }); arm(x - 21, y - 6, gx - 20, gy - 4, -1, { a: -.6, open: .8, l: 30 }); arm(x + 21, y - 6, gx + 6, gy + 26, 1, { a: -2.2, open: 0 }); sit([x, y], 'b5', s * .06); }
      { const [x, y] = B.sticks, n = N.last('sticks/claves', t), c = n ? 1 - Math.exp(-n.age / .10) : 1, q = Math.min(1, (N.next('sticks/claves', t)?.wait ?? 1) / .1), g = 9 * c * q, bh = Math.max(hit('bell/agogo_hi'), hit('bell/agogo_lo')), ringing = (N.last('bell/agogo_hi', t)?.age ?? 9) < 4 || (N.last('bell/agogo_lo', t)?.age ?? 9) < 4; paint('clave1', x - 8 - g, y - 58, 44, -.05, { shadow: 6 + g }); paint('clave2', x + 9 + g, y - 60 - g, 44, -.95, { shadow: 8 + g }); if (n && n.age < .12) thing(6, x + 2, y - 60, 40, 40, 0, [1, .95, .8], { shadow: 0, a: .9 - n.age * 7 }); paint('bell', x + 58, y - 38, 44 * (1 + .06 * bh), .3 + bh * .15); if (ringing && bh > .03) thing(6, x + 58, y - 46, 60, 60, 1, [1, .95, .75], { shadow: 0, a: bh * .8 }); arm(x - 21, y - 6, x - 24 - g, y - 52, -1, { a: -.4, open: 0 }); arm(x + 21, y - 6, x + 20 + g, y - 46 - g, 1, { a: -2, open: 0 }); sit([x, y], 'b7'); }
      // piano
      { const [x, y] = B.piano, K = B.key, kw = W.kw, down = new Map(N.now('electric-piano', t).map((n) => [n.pitch, n])); paint('piano', x, y, K + 26, 0, { shadow: 14 }); const ky = y + 40; thing(3, x, ky, K * .93, 54, 0, [.05, .04, .05], { p: 3, shadow: 0 });
        for (let p = 48; p < 84; p++) { const q = W.key(p); if (!q.black) { const n = down.get(p), h = n ? .45 + .55 * Math.exp(-n.age / .3) : 0; thing(3, q.x, ky + (n ? 3 : 0), kw - 1.4, 50, 0, n ? [mix(.97, .11, h), mix(.94, .25, h), mix(.86, .92, h)] : [.97, .94, .86], { p: 2, shadow: 0 }); } }
        for (let p = 48; p < 84; p++) { const q = W.key(p); if (q.black) { const n = down.get(p); thing(3, q.x, ky - 9 + (n ? 3 : 0), kw * .62, 31, 0, n ? [.13, .30, 1] : [.09, .07, .08], { p: 2, shadow: n ? 1 : 3 }); } }
        const sy = y + 122, H2 = [W.pl, W.pr].map((E) => hand(E, t, null, 8)), px = x + clamp(((H2[0].x + H2[1].x) / 2 - x) * .9, -K * .4, K * .4), tilt = (px - x) / K * .35; paint('stool', px - tilt * 30, sy + 16, 46); H2.forEach((h, i) => { const sd = i ? 1 : -1; arm(px + sd * 21, sy - 6, h.x, h.y + 12 + h.up, sd, { a: -Math.PI / 2 - sd * .12, up: h.up, l: Math.max(33, Math.hypot(h.x - px - sd * 21, h.y - sy + 8) / 1.94) }); }); sit([px, sy], 'b10', tilt + side('electric-piano', t) * .04); }
    },
    bar(t) {
      const J = W.J, [x0, , x1, y1] = J.solid[0], y0 = J.solid[0][1], T = W.name === 'tall', wx = Math.min(x1, J.room[2]) - Math.max(x0, J.room[0]); void wx; const v = U.uCam; if ((v.y - size.py / v.z) > y1 + 60 && Math.abs(v.w) < .3) return;
      const rnd = W.barRnd ??= (() => { const r = kit.random(11), top = T ? J.solid[0][3] - 128 : y1 - 140, rest = J.caps.say.map(() => [mix(x0 + 30, x1 - 30, r()), top + 16 + r() * (T ? 96 : 106), r() * TAU, Math.floor(r() * 5), r()]); const G = Array.from({ length: T ? 12 : 20 }, (_, i) => [mix(x0 + 30, x1 - 30, (i + .3 + r() * .4) / (T ? 12 : 20)), y1 - (T ? 22 : 24) - (r() < .5 ? 0 : 4) - r() * 6, Math.floor(r() * 6), r() * TAU]); return { rest, G }; })();
      const CAP = [[.85, .16, .12], [.94, .70, .18], [.95, .91, .80], [.13, .46, .30], [.93, .45, .16]], when = { say: [line('What did', 171.4), 173.1], lorry: [line('What lorry', 176.3), 178.2] };
      const spread = (key, i) => { const [w, off] = when[key], q = J.caps[key][i]; if (!q) return 0; return ease((t - w[Math.min(q[2], w.length - 1)] + .42 - rnd.rest[i][4] * .10) / .34) * (1 - ease((t - off - rnd.rest[i][4] * .3) / .5)); };
      const tidy = Math.max(ease((t - 170.3) / .5) * (1 - ease((t - 173.3) / .6)), ease((t - 175.3) / .5) * (1 - ease((t - 178.4) / .6)));
      for (const [x, y, k, a] of rnd.G) { const j = N.hit('kick/kick', t, .1) * 2; const nm = ['beer', 'lime', 'ashtray', 'peanuts', 'neck', 'neck2'][k], up = tidy * (T ? 0 : 4); paint(nm, x, y + up - j, k > 3 ? 17 : 30, a, { shadow: 8 }); if (0) { thing(2, x, y + up - j, 27, 27, 0, k < 3 ? [.93, .70, .22] : k === 3 ? [.55, .58, .55] : [.20, .42, .26], { p: 1, shadow: 8 }); thing(2, x, y + up - j, 19, 19, 0, k < 3 ? [.99, .95, .84] : [.75, .82, .8], { shadow: 0 }); } }
      const d = T ? 11.5 : 17.5; rnd.rest.forEach(([x, y, a, c], i) => { const s = spread('say', i), l = spread('lorry', i), p = s > 0 ? J.caps.say[i] : J.caps.lorry[i], u = Math.max(s, l); const q = p ?? [x, y]; const yy = u > 0 || tidy === 0 ? y : mix(y, T ? y1 - 14 - (i % 3) * 4 : y1 - 16 - (i % 3) * 4, tidy); thing(2, mix(x, q[0], u), mix(yy, q[1], u) - Math.sin(Math.PI * u) * 14, d, d, a + u * 4, u > .5 ? CAP[(Math.floor(i / 9) + 2) % 3 === 0 ? 1 : 2] : CAP[c], { p: 3, shadow: 3 + 10 * Math.sin(Math.PI * u) }); });
    },
    her(t) {
      const h = W.her(t), sing = N.line(t, .5, 'her'), voice = sing ? sing.words.reduce((a, w) => Math.max(a, w.on > 0 && w.on < 1 ? 1 : 0), 0) : 0, jump = clamp((t - 190.35) / .6), under = t > 190.95 && t < 194.4; P.uHer.value.set(h.x, h.y, t > 86 && t < 190 || t > 196 ? 52 : 62, 0); if (under) { P.uHer.value.z = 0; return; }
      const alive = N.hit('kick/kick', t, .16), sw = side('tenor-guitar', t, .2), after = t > 194, big = (t > 190.35 && t < 191 ? 1 + Math.sin(jump * Math.PI) * .7 - jump * .55 : after ? ease((t - 194.4) / .7) : 1) * (1 - .06 * alive) * W.fig * 118, a = h.walk > .05 ? h.dir * Math.min(1, h.walk * 3) : sw * .10; if (big < 2) return;
      const said = sing ? sing.words.filter((w) => w.on > 0).length : 0, whirl = t > 167.4 && t < 171.4 || t > 247.6 && t < 249.5;            // alone on the floor she whirls
      const pose = t > 190.3 && t < 191 ? 's8' : whirl ? 's7' : voice || (t > 187 && t < 190.3) ? (said % 3 === 2 ? 's4' : 's2') : h.walk > .1 ? 's3' : 's0', dark = t > 190.6 && t < 191 ? 1 - ease((t - 190.7) / .25) : 1, tall = (atlas.at[pose][3] - 20) / (atlas.at.s0[3] - 20) * (pose > 's5' ? 1.39 : 1), spin = whirl ? (t - (t < 200 ? 167.4 : 247.6)) * 2.62 : 0;
      person(pose, h.x + sw * 4, h.y, big * tall * (1 + .10 * voice), a + spin, (after ? HER2 : HER).map((q) => q * (after ? 1 : dark)), { shadow: 12, p: -1 });
    },
    door(t, f, k) {
      const H = size.py, w = size.px, shutAt = 251.33, tallW = W.name === 'tall'; let open, old = 0, glow = 1;
      if (f.enter < 1) { const e = f.enter; open = ease((e - .10) / .52) ** 1.6; old = (1 - ease(e / .34)) * .92 + .08 * (1 - ease((e - .3) / .3)); glow = ease(e / .12); }
      else if (t < 6) open = ease((t - 2.86) / 1.25) ** 1.4; else if (t > shutAt - .5) open = 1 - clamp((t - shutAt + .16) / .30) ** 1.5; else open = 1;
      door.visible = open < 1 || old > 0; if (!door.visible) return; const shut = t > shutAt ? Math.exp(-(t - shutAt - .14) / .05) : 0; void shut;
      const lean = tallW ? .30 : .16; D.uDoor.value.set(w * (tallW ? .16 : .20), (f.safe.y + f.safe.h * .5) * k, H * lean, .36); const phi = open > 0 ? .36 + (Math.PI + .4 - .36) * open : .36; D.uWedge.value.set(phi, open > 0 ? .36 + (Math.PI + .4 - .36) * open ** 1.35 : .36, open > 0 ? clamp(open * 18) : 0, open > 0 ? 1 - open : 0);
      const kick = N.hit('kick/kick', t, .2), end = t > shutAt; D.uOld.value = old; D.uGlow.value = glow * (1 - clamp(open * 3)) * (.80 + .20 * kick) * (end ? 1 : 1);
      const ft = D.uFeet.value; for (let i = 0; i < 6; i++) { const g = i % 2 ? 'rhythm-guitar' : 'tenor-guitar'; ft[i] = -.85 + i * .34 + side(g, t, .16) * .09 + .05 * Math.sin(t * .7 + i * 2); }
      const hat = Object.keys(atlas.at).includes('h0') ? 'h0' : FIG[0]; D.uHatR.value.set(...rect(hat)); if (end && open < .3) { const u = clamp((t - shutAt + .05) / .55), sz = Math.min(H * .2, w * .3); D.uHatP.value.set(D.uDoor.value.x + mix(.05, tallW ? .42 : .21, 1 - (1 - u) ** 3) * w, D.uDoor.value.y + H * .035 * u + (1 - u) * 0, sz * (1 + .35 * Math.sin(Math.PI * u)), .001 + 1.2 + 3.2 * (1 - (1 - u) ** 2) + kick * .05); } else D.uHatP.value.set(0, 0, 1, 0);
    },
    end() { stage.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); tPal.dispose(); tKeys.dispose(); },
  };
}
