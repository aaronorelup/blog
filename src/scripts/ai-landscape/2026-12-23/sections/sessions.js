// Where the work happens, told as one night on the roof terrace. A session is a sky lantern, a gold string is who can see
// it. The same lanterns go through all seven stops: one is lit, three burn over the laptop and go out with its lid, five
// fly at the cloud, three windows each hold their own, an agent holds a handful and loses one, one leads a whole tree,
// and the last one is started with four slips of paper.
// The lanterns (body, light around them, their light on the boards, their mirror in the boards) are drawn in three calls
// and all the strings in one, by the shaders at the foot of this file.
import { AddEquation, BufferGeometry, CanvasTexture, Color, CustomBlending, CylinderGeometry, DoubleSide, DynamicDrawUsage, Float32BufferAttribute, Group, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, Points, ShaderMaterial, SRGBColorSpace, Vector2, Vector3 } from 'three';
import { backOut, clamp01, damp, easeIO, easeOut, lerp, smooth, span } from '../core/clock.js';
import { $$ } from '../core/dom.js';
import { createTouch } from '../core/touch.js';
import { createWalk } from '../core/walk.js';
import { art } from '../worlds/_default.js';
import { world } from '../worlds/index.js';

const STOPS = 7, MANY = 17, START = 17, MORE = 18, ALL = 24;      // lanterns 0 to 16 take part in the story, one is started at the end, the rest are sent up by hand
const RIM = 0.45;                                                  // from a lantern's middle down to its rim, in its own height
const TAU = Math.PI * 2;

// layout{
// Where everything stands, on a wide window and on a phone (P). Lanterns: [x, y, z, height]
export const layout = (P) => {
  const home = P ? { x: -1.6, z: 1, w: 3.7 } : { x: -8, z: 1, w: 4 };
  const cloud = P ? { x: 0.9, y: 9.8, z: -3, w: 5.6 } : { x: 7.9, y: 7.6, z: -3, w: 7.8 };
  const win = P ? [{ x: 0.7, z: 1.4, w: 2.5 }, { x: 3.4, z: 1, w: 2.4 }, { x: 6.0, z: 0.6, w: 2.3 }] : [{ x: 0.8, z: 1.8, w: 3 }, { x: 4.4, z: 1.1, w: 3 }, { x: 7.9, z: 0.4, w: 2.9 }];
  // the two agents: one close by, one further down the terrace, each with its spool (a step to the side: spool) between them
  const duet = P ? { x: 6.4, z: 2, w: 2.7, spool: 1.75 } : { x: 6.3, z: 3, w: 3, spool: 2.0 }, dot = P ? { x: 10.1, z: 1, w: 2.1, spool: 1.46 } : { x: 12, z: -1, w: 2.5, spool: -1.8 };
  const root = [P ? 2 : 2.9, P ? 4.0 : 4.35, 1, 2.4], base = { x: root[0], z: 1.1, w: P ? 2.5 : 2.4 };      // the lead, and the laptop it goes up from
  const h = (dx, y, z, s) => [home.x + dx, y, home.z + z, s], c = (dx, dy, z, s) => [cloud.x + dx, cloud.y + dy, cloud.z + z, s];
  const at = Array.from({ length: 7 }, () => []);
  at[0] = [[2.2, P ? 3.7 : 4.15, 1, P ? 2.15 : 1.95], [-0.5, 5.5, -3, 1.25], [4.85, 4.7, -1.6, 1.3], [6.3, 3.5, -2.4, 1.1], [4.7, 7.1, -5, 1.0], [-2.0, 3.7, -5, 1.0], [7.4, 6.2, -5.5, 1.1], [1.0, 7.9, -7, 1.0]];
  if (P) { at[0][2] = [4.1, 6.0, -2.4, 1.1]; at[0][4] = [1.1, 6.5, -5, 1]; at[0][3] = [4.3, 2.7, -2.4, 1]; at[0][5] = [-0.6, 2.9, -5, 1.05]; at[0][7] = [1.0, 4.6, -7, 0.9]; }
  const three = [h(-1.75, 4.45, 0.2, 1), h(-0.55, 5.0, -0.3, 1.08), h(0.75, 4.4, 0.3, 1)];
  const five = P ? [c(-2.2, 2.1, 0.5, 1), c(0, 2.85, -0.5, 1.1), c(2.1, 2.0, 0.4, 1), c(-3.0, -0.6, 1, 0.95), c(2.8, -1.9, 1.2, 0.95)] : [c(-3.9, 1.7, 0.6, 1.3), c(-1.7, 3.1, -0.4, 1.35), c(2.2, 2.95, 0.2, 1.35), c(4.5, 0.9, 0.6, 1.3), c(-4.5, -1.7, 1, 1.2)];
  at[1] = [...three, ...five]; at[2] = [...three, ...five];
  const w = win.map((q) => q.x);
  at[3] = P ? [[w[0] - 1.0, 4.3, 1.4, 0.95], [w[0] + 0.1, 5.6, 1, 0.95], [w[2] + 0.7, 4.4, 0.3, 0.95], [(w[0] + w[1]) / 2 + 0.1, 4.4, 1, 0.95], [w[1] + 0.1, 5.8, 0.6, 0.95], [w[1] + 1.1, 4.5, 0.6, 0.95], [w[2] - 0.2, 5.7, 0.3, 0.95], [w[2] + 0.5, 7.85, 0, 0.95]]
    : [[-0.5, 4.9, 1.8, 1.12], [0.9, 6.1, 1.3, 1.1], [8.9, 4.9, 0, 1.1], [2.6, 5.0, 1.4, 1.12], [4.1, 6.3, 0.8, 1.1], [5.7, 5.1, 0.8, 1.1], [7.4, 6.1, 0, 1.1], [10.9, 5.2, 0, 1.2]];
  const dx = duet.x, ox = dot.x;
  at[4] = P ? [[dx - 1.1, 4.7, 1.8, 0.95], [dx + 0.1, 6.0, 1.4, 1.05], [dx + 1.3, 4.7, 1.4, 0.95], null, [ox - 0.6, 5.0, 0.7, 0.9], [ox + 0.4, 5.9, 0.4, 0.9], [ox + 1.1, 4.8, 0.6, 0.9], [dx + 2.3, 6.2, 1.2, 1]]
    : [[6.4, 4.5, 2, 1.05], [7.75, 5.35, 2, 1.2], [9.0, 4.2, 2, 1.05], null, [9.95, 5.3, -1.4, 1.05], [11.15, 6.2, -1.4, 1.1], [12.3, 5.0, -1.4, 1.05], [8.8, 5.6, 1.4, 1.15]];
  // the tree: the lead, four it sends up, three from each of those
  const kids = P ? [1, 2, 7, 3].map((i, k) => [i, root[0] - 3.3 + k * 2.2, 7.4 + (k % 2 ? 0.7 : 0), 0.6 * (k % 2 ? -1 : 1), 1.05]) : [1, 2, 7, 3].map((i, k) => [i, root[0] - 5.1 + k * 3.5, 7.2 + [0, 0.8, 0.65, -0.1][k], [-0.9, -0.3, 0.3, 0.8][k], 1.4]);
  const tiny = [4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16], leaf = {};
  at[5][0] = root;
  kids.forEach(([i, x, y, z, s], k) => { at[5][i] = [x, y, z, s]; for (let q = 0; q < 3; q++) { const j = tiny[k * 3 + q]; leaf[j] = i; at[5][j] = [x + (q - 1) * (P ? 0.64 : 1.08), y + (P ? 1.9 : 2.2) + (q === 1 ? 0.6 : 0) + 0.15 * ((k * 7 + q * 3) % 3), z + (q - 1) * 0.5, P ? 0.56 : 0.72]; } });
  // at the end they are all somewhere up there
  at[6] = P ? [[-4.2, 4.8, -7, 1.2], [-3.0, 6.2, -9, 1.0], [5.2, 6.0, -8, 1.1], [6.6, 9.2, -10, 1.0], null, null, null, [1.3, 5.0, -11, 0.95]] : [[-14.2, 7.6, -7, 1.35], [-4.6, 8.6, -9, 1.1], [-17.2, 5.6, -8, 1.2], [-9.6, 9.6, -10, 1.0], null, null, null, [-5.6, 5.4, -9, 1.15]];
  const start = { x: P ? 0 : -6, z: 2, s: P ? 1.9 : 2.1, y: P ? 3.7 : 3.75 };
  // where the camera stands: [degrees around, how far, how high, what it looks at, where that sits in the window]
  const cams = P ? [
    [-6, 21, 1.4, [1.6, 3.2, 0], { fit: 6.4, cy: 0.31 }], [10, 24, 2.4, [home.x, 2.9, 1], { fit: 6.0, cy: 0.32 }], [-4, 44, 8.5, [-0.2, 7.0, 0], { fit: 8.8, cy: 0.4 }],
    [-10, 30, 1.6, [3.3, 3.9, 0.6], { fit: 9, cy: 0.33 }], [12, 30, 1.7, [8.3, 3.9, 1], { fit: 8.8, cy: 0.33 }], [-6, 40, 1.8, [root[0], 5.4, 0], { fit: 9.4, cy: 0.38 }], [8, 24, 2, [start.x, 2.5, 2], { fit: 5.5, cy: 0.32 }],
  ] : [
    [-7, 13.9, 1.15, [2.0, 2.65, 1], { cx: 0.66, cyd: 0.53 }],
    [13, 15.2, 2.0, [home.x, 2.75, 1], { cx: 0.33, cyd: 0.51 }],
    [-6, 31, 4.4, [-0.3, 4.8, -1], { cx: 0.5, cyd: 0.5 }],
    [-19, 21.5, 1.3, [4.9, 3.4, 1], { cx: 0.655, cyd: 0.5 }],
    [17, 18.5, 0.6, [8.4, 3.3, 1], { cx: 0.32, cyd: 0.5 }],
    [-31, 31, 1.4, [2.9, 5.55, 0], { cx: 0.665, cyd: 0.5 }],
    [24, 14.4, 0.8, [-6, 2.6, 2], { cx: 0.32, cyd: 0.52 }],
  ];
  // the words stand almost as far away as what they talk about, so the pointer never slides one over the other
  const notes = [{ x: 0.075, y: 0.2, w: 0.28, depth: 13 }, { x: 0.635, y: 0.2, w: 0.27, depth: 14 }, { x: 0.085, y: 0.15, w: 0.27, depth: 26 }, { x: 0.065, y: 0.17, w: 0.255, depth: 18.5 }, { x: 0.635, y: 0.105, w: 0.29, depth: 17 }, { x: 0.065, y: 0.19, w: 0.26, depth: 27 }, { x: 0.63, y: 0.16, w: 0.29, depth: 13 }];
  // the lost one drifts away over the roofs, to here
  const lost = P ? { to: [10.35, 8.25, -1] } : { to: [15.8, 2.75, -7] };
  return { home, cloud, win, duet, dot, root, base, at, leaf, kids: [1, 2, 7, 3], cams, notes, start, lost };
};
// }layout

const SEES = [[0, 1, 3], [3, 4, 5], [6, 2]];                      // which lanterns each window shows: one is in two of them, one in none
const HELD = [[0, 1, 2], [4, 5, 6]];                               // which the two agents hold. The one that gets lost was Claude's
const LOST = 7, FORGOT = 1;
const JOBS = [['built-3', 1.3], ['hear-1', 0.72], ['show-2', 0.86], ['show-4', 0.7], ['chest-4', 0.62], ['obj-context', 0.7]];      // one lantern, one job: what hangs under the first few
// the three windows' screens in their pictures: left, top, right, bottom in shares, and their foot
const SCREEN = [[0.155, 0.091, 0.847, 0.596, 0.952], [0.061, 0.23, 0.937, 0.911, 0.947], [0.081, 0.122, 0.921, 0.875, 0.94]];
const SLIPS = ['#F6E8C6', '#F2B5A8', '#EDC765', '#C3D0A4'];

export function create(ctx, el, sec) {
  const { rig, row, studio, house, mats, textures } = ctx, P = ctx.phone;
  const L = layout(P);
  const cam = (k) => { const [az, r, y, look, more] = L.cams[k]; return rig.orbit(az, r, y, look, more); };
  const walk = createWalk(ctx, el, sec, L.cams.map((_, k) => ({ cam: () => cam(k), note: { order: 20, night: 1, ...L.notes[k] }, night: 1, set: 'sky' })), {
    doors: [true, true], set: 'sky', reach: 0.25,      // the words are out before the lanterns set off across them
    from: () => (P ? cam(0) : rig.orbit(-20, 18, 0.7, [2.0, 2.9, 1], { cx: 0.66, cyd: 0.53 })),
    to: () => (P ? cam(6) : rig.orbit(18, 17, 1.0, [-4.6, 5.2, 2], { cx: 0.36, cyd: 0.54 })),
  });

  const group = new Group(); group.visible = false; ctx.scene.add(group);
  const drops = [];                                                // what to let go of at the end
  const keep = (x) => { drops.push(x); return x; };
  const mesh = (geo, mat, order) => { const m = new Mesh(geo, mat); m.renderOrder = order; m.frustumCulled = false; group.add(m); drops.push(mat); return m; };
  const field = createField(ctx, group, 128), strings = createStrings(group, 48);
  keep(field); keep(strings);

  // ---- the sky goes on above the picture, and a few stars of our own
  {
    const arc = 1.1, geo = keep(new CylinderGeometry(40, 40, 16, 40, 1, true, Math.PI - arc, arc * 2)), mat = mats.plate([0.2, 1, 0.6, -0.05]);
    const m = mesh(geo, mat, -9.7); m.position.set(0, 19.3 + 8, 19);
    mat.uniforms.uFootY.value.set(-1, -0.5); mat.uniforms.uMix.value = 1;
    textures.load(art('house', ctx.quality.small ? 'sky-s' : 'sky')).then((t) => { mat.uniforms.uDay.value = mat.uniforms.uDusk.value = t; });
  }
  const stars = (() => {
    const n = P ? 60 : 130, pos = new Float32Array(n * 3), ph = new Float32Array(n), rnd = seeded(77);
    for (let i = 0; i < n; i++) { const a = (rnd() - 0.5) * 1.7, r = 38.4; pos[i * 3] = r * Math.sin(a); pos[i * 3 + 1] = 6.5 + rnd() * 21; pos[i * 3 + 2] = 19 - r * Math.cos(a); ph[i] = rnd() * TAU; }
    const g = keep(new BufferGeometry()); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aPh', new Float32BufferAttribute(ph, 1));
    const m = new Points(g, keep(mats.dust('#FFE9BE', 0.85, { side: -1 }))); m.material.uniforms.uDrift.value = 0; m.renderOrder = -9.4; m.frustumCulled = false; group.add(m);
    return m;
  })();

  // ---- things that stand on the boards: a cut-out, its soft shadow, its mirror in the polish
  const flat = keep(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), quad = keep(new PlaneGeometry(1, 1));
  function stand(name, foot, { order = 6, wide = 1, self = false } = {}) {
    const p = house.prop(name, { pivot: [0.5, foot], order });
    p.foot = foot; p.light = 1; p.self = self; p.fold = 1;
    p.shade = mesh(flat, mats.paper(textures.soft(true), { side: -1, blended: true, mask: true, tint: '#03050C', self: true, opacity: 0 }), -5);
    p.twin = mesh(quad, mats.paper(null, { side: -1, blended: true, depthTest: false, opacity: 0 }), -6);
    p.wide = wide;
    // it folds down flat on the boards like a page of a pop-up book, and up again
    p.up = (k, x, y, z, w) => { p.fold = k; p.show = k > 0.02 ? 1 : 0; p.x = x; p.y = y; p.z = z; p.w = w; if (p.ok) { const i = p.mesh.material.uniforms.uMap.value.image; p.ratio = (i.height / i.width) * Math.max(0.001, k); } };
    p.settle = () => {
      const on = p.ok && p.show > 0.01; p.shade.visible = p.twin.visible = on;
      p.mesh.material.uniforms.uSelf.value = p.self ? 1 : 0;
      if (p.self) p.mesh.material.uniforms.uTint.value.setRGB(p.light, p.light * 0.93, p.light * 0.84);
      if (!on) return;
      const lift = Math.max(0, p.y), h = p.w * p.ratio;
      p.shade.position.set(p.x, 0.012, p.z + 0.04); p.shade.scale.set(p.w * 1.35 * wide, p.w * 0.42, 1); p.shade.scale.z = p.w * 0.42; p.shade.material.uniforms.uOpacity.value = 0.62 * Math.min(1, p.fold) / (1 + lift * 2.4);
      const u = p.twin.material.uniforms; u.uMap.value = p.mesh.material.uniforms.uMap.value; u.uOpacity.value = 0.13 * Math.min(1, p.fold);
      p.twin.position.set(p.x, -lift - h * (p.foot - 0.5), p.z); p.twin.quaternion.copy(ctx.camera.quaternion); p.twin.scale.set(p.w, -h, 1);
    };
    return p;
  }
  const desk = stand('windows-6', 0.954, { order: 6 });
  const chest = stand('chest-1', 0.97, { order: 5 }), photos = house.prop('chest-3', { pivot: [0.5, 0.95], order: 5.1 });
  const panes = [stand('windows-1', SCREEN[0][4], { order: 7, self: true }), stand('windows-3', SCREEN[1][4], { order: 7, self: true }), stand('windows-4', SCREEN[2][4], { order: 7, self: true })];
  const figs = [stand(world('anthropic').art.hero, 0.888, { order: 12, wide: 0.7 }), stand(world('openai').art.hero, 0.975, { order: 12, wide: 0.8 })];
  const spools = [0, 1].map(() => stand('lanterns-5', 0.95, { order: 13, wide: 0.7 }));
  const sky = house.prop('windows-5', { order: 4 });
  const jobs = JOBS.map(([name, w]) => { const p = house.prop(name, { pivot: [0.5, 0.03], order: 16, sway: 0.03 }); p.size = w; return p; });
  const props = [desk, chest, ...panes, ...figs, ...spools];

  // the laptop on the desk, in two pieces, so its lid can close
  const lap = createLaptop(ctx, group, drops);
  // what each window lists: a small lantern and a line for every session it shows
  const lists = [];
  const list = (n, dark, w = 640, h = 460) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const t = keep(new CanvasTexture(c)); t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4;
    const kinds = Array.isArray(n) ? n : [];
    lists.push((pics) => {
      const g = c.getContext('2d'), step = h / 3.05;
      g.clearRect(0, 0, w, h);
      kinds.forEach((i, r) => {
        const y = step * (r + 0.52), pic = pics[i % 3], ph = step * 0.86, pw = (ph * pic.width) / pic.height;
        g.drawImage(pic, 78 - pw / 2, y - ph / 2, pw, ph);
        g.fillStyle = dark ? '#6FBF5A' : '#B98A4E'; g.beginPath(); g.roundRect(160, y - 26, [330, 250, 380][r], 20, 10); g.fill();
        g.fillStyle = dark ? '#4B6B45' : '#DCC08C'; g.beginPath(); g.roundRect(160, y + 12, [230, 340, 200][r], 14, 7); g.fill();
      });
      t.needsUpdate = true;
    });
    return t;
  };
  const sheets = SEES.map((ids, k) => mesh(quad, mats.paper(list(ids, k === 2), { side: -1, blended: true, self: true }), 7.2));
  lap.list(list(SEES[0], false));
  field.pictures.then((pics) => { if (pics) for (const f of lists) f(pics); });

  // clouds cut out of the sky picture itself: its two banks, each joined to its own mirror
  const clouds = (P ? [[0, 0.2, -2.3, 1.4, 8, 6], [1, 2.6, -0.8, -3.2, 9, 3], [0, -3, -1.1, -5, 7, 2.9]] : [[0, 0.2, -2.75, 1.4, 10.6, 6], [1, 4.2, -1.0, -3.2, 12, 3], [0, -4.6, -1.5, -4.6, 9, 2.9], [1, -11.5, -2.2, -9, 11, 2.8]])
    .map(([bank, dx, dy, dz, w, order]) => { const m = mesh(quad, mats.paper(null, { side: -1, blended: true, self: true }), order); return { m, bank, x: L.cloud.x + dx, y: L.cloud.y + dy, z: L.cloud.z + dz, w, ratio: 0.28 }; });
  textures.load(art('house', ctx.quality.small ? 'sky-s' : 'sky')).then((t) => {
    if (!t || ended) return;
    const pic = textures.picture(t), banks = [cloudPaper(pic, 0, 0.3, 0.5, 0.79, 0.68, 0.78, true), cloudPaper(pic, 0.66, 1, 0.55, 0.765, 0.69, 0.755, false)];
    for (const c of clouds) { const b = banks[c.bank]; c.m.material.uniforms.uMap.value = b; c.ratio = b.image.height / b.image.width; }
    drops.push(...banks);
  });

  // the four slips that start a session
  const slipWords = $$('[data-stop]', el)[6] ? $$('.ail-names li', $$('[data-stop]', el)[6]).map((n) => n.textContent) : [];
  const slips = SLIPS.map((c, k) => { const t = keep(slipPaper(slipWords[k] || '', c)); return { m: mesh(quad, mats.paper(t, { side: -1, blended: true, self: true }), 17 + k * 0.1), k, x: 0, y: 0, z: 0, k0: 0 }; });

  // ---- the state of the night
  const now = Array.from({ length: ALL }, (_, i) => ({ x: 0, y: -9, z: 0, s: 1, lit: 0, show: 0, tint: 0, dent: 0, halo: 1, roll: 0, kind: i === START ? 0 : i % 3, seed: (i * 2.399) % TAU, lag: (i * 0.618) % 1, hot: 0, key: 0 }));
  const A = {}, B = {};
  const ages = new Array(STOPS).fill(0), near = new Array(STOPS).fill(0);
  const flame = [1, 1, 1], lift = [1, 1, 1], glad = [0, 0, 0, 0], sel = [0, 0, 0, 0];
  let ended = false, lid = 1, lidHand = -1, lidWant = 1, picked = -1, pickedFor = 0, gone = 0, pulled = -1, lost = 1, slipped = 1.4, answered = 0, wave = 99, leaving = -1, sent = 0;
  const up = Array.from({ length: ALL - MORE }, () => ({ t: 99, x: 0, z: 0, s: 1 }));
  const dim = ctx.reduced ? 0 : 1;

  function under(i, d, out) { const o = now[i]; return out.set(o.x, o.y - o.s * 0.5 - d, o.z + 0.1); }
  function over(i, d, out) { const o = now[i]; return out.set(o.x, o.y + o.s * 0.5 + d, o.z + 0.1); }

  // ---- names on slips of paper, in the scene. On a phone they are the list itself, each name pinned to its thing
  const tags = [], stopEls = $$('[data-stop]', el);
  const tag = (k, n, at, { w = 0.2, on = () => 1, align = 'center', rest = null } = {}) => {
    const li = stopEls[k] && $$('.ail-names li', stopEls[k])[n];
    if (!li) return;
    if (P) { const pin = ctx.labels.pin(li, at, { ax: 0.5, ay: 0.5 }); pin.on = false; li.style.opacity = '0'; tags.push({ pin, li, k, on, lit: false }); return; }
    const note = ctx.ink.note([{ t: li.dataset.words, face: 'tag' }], { w, slip: '#FBF1DA', tone: ['#1B1713'], accent: ['#B4532A'], night: 0, order: 24, plane: 'face', align, at: rest ? () => rest : at }).hang(() => cam(k));      // rest: how far away it is hung for, which sets its size
    tags.push({ note, k, at, on, lines: null });
  };
  const v = new Vector3(), point = new Vector3(), right = new Vector3(), upw = new Vector3(), fwd = new Vector3();
  const view = new Vector2(), spot3 = Array.from({ length: 16 }, () => new Vector3());
  tag(1, 0, () => spot3[0].set(L.home.x, L.home.w * 0.266, L.home.z + 0.12));
  tag(2, 0, () => spot3[0].set(L.home.x, L.home.w * 0.266, L.home.z + 0.12));
  tag(2, 1, () => spot3[1].set(L.cloud.x + 0.15, L.cloud.y - L.cloud.w * 0.39, L.cloud.z + 2.4));
  L.win.forEach((q, i) => tag(3, i, () => spot3[2 + i].set(q.x, -0.24, q.z + 0.5), { on: () => ages[3] > 0.3 + i * 0.25 }));
  const still3 = (a) => new Vector3(a[0], a[1], a[2]);
  tag(3, 3, () => under(LOST, 0.42, spot3[5]), { on: () => ages[3] > 1.4, rest: still3(L.at[3][LOST]) });
  tag(4, 0, () => spot3[6].set(L.duet.x - 0.1, -0.24, L.duet.z + 0.5));
  tag(4, 1, () => spot3[7].set(L.dot.x, -0.24, L.dot.z + 0.5));
  tag(4, 2, () => over(FORGOT, 0.22, spot3[8]), { w: 0.3, on: () => ages[4] > 1.1 && answered <= 0, rest: still3(L.at[4][FORGOT]) });
  tag(4, 3, () => (P ? under(LOST, 0.75, spot3[9]) : over(LOST, 0.46, spot3[9])), { w: 0.155, on: () => gone > 0.8 && pulled < 0, rest: still3(L.lost.to) });      // above it, so its loose string shows
  tag(5, 0, () => (P ? spot3[10].set(L.root[0] + 1.9, L.root[1] - 0.75, L.root[2] + 0.4) : spot3[10].copy(now[0]).addScaledVector(right, 1.35)), { align: P ? 'center' : 'left', on: () => ages[5] > 0.4, rest: still3(L.root) });
  tag(5, 1, () => under(LOST, 0.36, spot3[11]), { on: () => ages[5] > 1.7, rest: still3(L.at[5][LOST]) });

  // the far lanterns of the first and the last stop: a whole city's worth, on their way up
  const FAR = P ? 26 : 54;
  const far = (() => { const rnd = seeded(41); return Array.from({ length: FAR }, (_, i) => ({ a: (rnd() - 0.5) * 1.5, r: 24 + rnd() * 13, y: 3 + rnd() * 15, s: 0.55 + rnd() * 0.6, v: 0.10 + rnd() * 0.14, seed: rnd() * TAU, wait: rnd() * 3.4, kind: i % 3, q: 1 })).sort((p, q) => q.r - p.r); })();

  // ---- things to touch
  const touch = createTouch(ctx, el);
  const spots = {
    first: touch.spot({ at: () => v.set(now[0].x, now[0].y - 0.4, now[0].z), w: 2, h: 3, label: 'Send up another lantern', tap: () => send() }),
    lid: touch.spot({ at: () => v.set(L.home.x - 0.6, L.home.w * 0.43 + 0.7, L.home.z), w: 2.4, h: 1.9, label: 'Close or open the laptop', tap: () => { lidHand = lidWant > 0.5 ? 0 : 1; ages[1] = 0.01; } }),
    win: L.win.map((q, i) => touch.spot({ at: () => v.set(q.x, q.w * 0.36, q.z), w: q.w, h: q.w * 0.8, label: `Show what the ${['desktop app', 'browser', 'terminal'][i]} can see`, tap: () => { picked = i; pickedFor = 7; } })).concat(touch.spot({ at: () => v.set(now[LOST].x, now[LOST].y, now[LOST].z), w: 1.4, h: 1.7, label: 'Show the one with no window', tap: () => { picked = 3; pickedFor = 7; } })),
    lost: touch.spot({ at: () => v.set(now[LOST].x, now[LOST].y, now[LOST].z), w: 1.6, h: 1.8, label: 'Pull the lost lantern back', tap: () => { if (gone > 0.05 && pulled < 0) { pulled = 0; lost = gone; } } }),
    forgot: touch.spot({ at: () => v.set(now[FORGOT].x, now[FORGOT].y, now[FORGOT].z), w: 1.4, h: 1.5, label: 'Answer the lantern that is waiting', tap: () => { answered = 9; } }),
    lead: touch.spot({ at: () => v.set(now[0].x, now[0].y, now[0].z), w: 2.4, h: 2.7, label: 'Send a job up the tree', tap: () => { wave = 0; } }),
    start: touch.spot({ at: () => v.set(now[START].x, now[START].y, now[START].z), w: 2.2, h: 2.4, label: 'Start another one', tap: () => { if (ages[6] > 5.2 && leaving < 0) leaving = 0; } }),
  };
  function send() { const u = up[sent++ % up.length]; u.t = dim ? 0 : 5.6; u.x = 0.2 + ((sent * 2.7) % 7.4); u.z = -0.5 - ((sent * 1.7) % 3); u.s = 1 + ((sent * 0.37) % 0.5); }

  // ---- where a lantern is, and how it burns, at one stop
  function pose(k, i, o) {
    const at = L.at[k][i];
    o.lit = 1; o.show = 1; o.tint = 0; o.dent = 0; o.halo = 1;
    if (!at) {
      // it has no part in this stop: it waits, unseen, where it was or where it will come from
      const alt = L.at[k - 1]?.[i] || L.at[k + 1]?.[i] || L.root;
      o.x = k === 4 || k === 6 ? L.root[0] : alt[0]; o.y = k === 4 ? L.root[1] : alt[1]; o.z = alt[2]; o.s = alt[3] * 0.8; o.show = 0; o.tint = 0;
      return o;
    }
    o.x = at[0]; o.y = at[1]; o.z = at[2]; o.s = at[3];
    const t = ages[k];
    if (k === 0) {
      if (i === 0) { o.lit = smooth(span(t, 0.35, 1.2)); o.dent = 1 - o.lit; o.y = lerp(at[3] * 0.47, at[1], easeIO(span(t, 1.0, 3.8))); } else { const r = easeOut(span(t, 2.0 + i * 0.24, 6 + i * 0.24)); o.y = lerp(0.6, at[1], r); o.show = smooth(r * 5); }
    } else if (k === 1 || k === 2) {
      if (i < 3) {
        const u = easeIO(lift[i]), side = FELL[i][0];
        o.lit = flame[i]; o.dent = 1 - smooth(flame[i]);
        o.y = lerp(0.47, at[1], u); o.x = lerp(L.home.x + side * (P ? 0.8 : 1), at[0], u); o.z = lerp(L.home.z + FELL[i][1], at[2], u);
      } else if (k === 2 && dim) { const a = ctx.time * 0.16 + i * 1.3; o.x += 0.3 * Math.sin(a); o.y += 0.28 * Math.cos(a * 1.3); }
    } else if (k === 3) {
      let best = 0; for (let w = 0; w < 3; w++) if (SEES[w].includes(i)) best = Math.max(best, glad[w]);
      if (i === LOST) best = glad[3];
      const any = Math.max(glad[0], glad[1], glad[2], glad[3]);
      o.lit = 1 - 0.36 * any + 0.5 * best; o.halo = 0.9 - 0.5 * any + 1.1 * best; o.s *= 1 + 0.07 * best;
    } else if (k === 4) {
      if (i === FORGOT) { const b = dim ? 0.5 + 0.5 * Math.sin(ctx.time * 5.2) : 1; o.lit = answered > 0 ? 1.15 : 0.32 + 0.95 * smooth(b); o.halo = answered > 0 ? 1.5 : 0.3 + 1.5 * b; }
      if (i === LOST) { const e = gone; o.x = lerp(at[0], L.lost.to[0], e); o.y = lerp(at[1], L.lost.to[1], e) + (P ? 0.35 : -0.45) * Math.sin(Math.PI * e); o.z = lerp(at[2], L.lost.to[2], e); o.tint = 1; o.lit = 1 - 0.28 * e; }
    } else if (k === 5) {
      const kid = L.kids.indexOf(i);
      let g = 1, from = null;
      if (i === 0) { o.lit = 0.6 + 0.5 * smooth(span(t, 0.1, 0.9)); o.halo = 1.25; } else if (kid >= 0) { g = easeIO(span(t, 0.5 + kid * 0.16, 2.0 + kid * 0.16)); from = L.root; } else { const p = L.leaf[i], q = L.kids.indexOf(p); g = easeIO(span(t, 1.9 + q * 0.16 + (i % 3) * 0.12, 3.2 + q * 0.16 + (i % 3) * 0.12)); from = L.at[5][p]; }
      if (from) { o.x = lerp(from[0], at[0], g); o.y = lerp(from[1] + from[3] * 0.4, at[1], g); o.z = lerp(from[2], at[2], g); o.show = smooth(g * 6); }
      if (i === LOST || L.leaf[i] === LOST) o.tint = 1;
      const d = i === 0 ? 0 : kid >= 0 ? 1 : 2, w = wave - d * 0.55; if (w > 0 && w < 1.2) { const b = Math.sin((Math.PI * w) / 1.2); o.lit += 0.35 * b; o.halo += 1.3 * b; o.s *= 1 + 0.1 * b; }
    } else if (k === 6) { o.lit = 0.9; o.halo = 0.8; if (i === LOST) o.tint = 1; }
    return o;
  }

  const hook = (o, out, dx = 0) => out.set(o.x + dx * o.s + Math.sin(o.roll) * RIM * o.s, o.y - RIM * o.s, o.z);
  const p1 = new Vector3(), p2 = new Vector3();
  const line = (a, b, drawn, bright, show, o = {}) => { if (show > 0.01 && drawn > 0.002) strings.add(a, b, drawn, bright, show, o.w ?? 0.045, o.bow ?? 0, o.sag ?? 0, o.kind ?? 0, o.seed ?? 0, o.pulse ?? 0); };
  const FELL = [[-3.1, 0.3], [-1.45, 1.5], [2.55, 0.9]], HANG = [-2.04, -0.68, 0.68, 2.04], REST = P ? HANG : [-2.78, -1.42, 1.42, 2.78], CORD = [0.62, 1.16, 1.16, 0.62], AGENTS = [L.duet, L.dot];
  const loose = { w: 0.04, bow: 0.5, sag: 0, kind: 0, seed: 3, pulse: 0 }, tie = { w: 0.035, bow: 0, sag: 0, kind: 1, seed: 0, pulse: 0 }, gold = { w: 0.045, bow: 0, sag: 0, kind: 0, seed: 0, pulse: 0 };

  const LIGHTS = [[0, 0, 0, 6.2, 1.25], [L.home.x, 3.6, 3.6, 5.4, 1.15], [L.cloud.x - 1, 2.0, 1.5, 9, 0.8], [L.win[1].x, 3.4, 6, 8.5, 1.05], [(L.duet.x + L.dot.x) / 2, 3.2, 6.4, 8.5, 1.35], [L.root[0], 2.2, 3.4, 8, 1.2], [L.start.x, 0, 4, 5.6, 1.2]];
  // a lantern under the pointer
  const hot = (i, s) => { const h = s.hover, o = now[i]; o.s *= 1 + 0.06 * h; o.halo += 0.7 * h; if (o.lit > 0.5) o.lit += 0.15 * h; };
  // the one warm light of the room at stop k: at the first and the last stop it goes up with the lantern
  const lx = (k) => (k === 0 ? now[0].x : k === 6 ? now[START].x : LIGHTS[k][0]), ly = (k) => (k === 0 ? now[0].y - 0.6 : k === 6 ? Math.max(1.2, now[START].y - 0.9) : LIGHTS[k][1]);
  const lk = (k) => (k === 0 ? 0.3 + 0.95 * now[0].lit : k === 1 ? 0.22 + 0.95 * lid : k === 6 ? 0.42 + 0.8 * clamp01(now[START].lit) : LIGHTS[k][4]);
  const screen = (p, out) => { out.copy(p).applyMatrix4(ctx.camera.matrixWorldInverse).applyMatrix4(ctx.camera.projectionMatrix); out.x = out.x * 0.5 + 0.5; out.y = 0.5 - out.y * 0.5; return out; };      // where a point is in the window, 0 to 1 from the top left
  const seen = Array.from({ length: ALL }, () => new Vector3()), wordsAt = new Vector3();
  const beam = { x: 0, y: 0, z: 0, r: 6, k: 1 };
  const order = Array.from({ length: ALL }, (_, i) => i);

  return {
    stops: walk.stops,
    leave() { walk.leave(); touch.leave(); group.visible = false; for (const q of tags) { if (q.pin) { q.pin.on = q.lit = false; q.li.style.opacity = '0'; } else q.note.on = false; } ages.fill(0); picked = -1; gone = 0; pulled = -1; slipped = 1.4; answered = 0; leaving = -1; lidHand = -1; wave = 99; for (const q of up) q.t = 99; },
    update(t, dt, u) {
      walk.update(u);
      const f = walk.f, still = ctx.reduced;
      group.visible = true;
      for (const tw of row.towers) { tw.show = 0; tw.lid.show = 0; tw.char.show = 0; }
      // the clock of every stop: it starts when its words are lit, is wound back from the stop before, and has run out from the stop after
      for (let k = 0; k < STOPS; k++) {
        near[k] = smooth(1 - Math.abs(f - k) * 1.5);
        if (f <= k - 0.98) ages[k] = 0; else if (f >= k + 0.98) ages[k] = Math.max(ages[k], 60);
        if (ages[k] > 0 || walk.i === k) ages[k] += dt;
        if (still) ages[k] = 60;
      }
      const cq = ctx.camera.quaternion;
      right.set(1, 0, 0).applyQuaternion(cq); upw.set(0, 1, 0).applyQuaternion(cq); fwd.set(0, 0, 1).applyQuaternion(cq);

      // ---- the laptop at home. It closes and opens by itself, or by hand. Seen from the cloud it closes once and stays so
      if (f < 1.4) { const c = ages[1] % 11.5; lidWant = lidHand >= 0 ? lidHand : ages[1] < 0.02 || still ? 1 : c < 2.3 || c > 6.3 ? 1 : 0; if (lidHand >= 0 && ages[1] > 9 && !still) { lidHand = -1; ages[1] = 0.01; } } else { lidHand = -1; lidWant = ages[2] > 1.0 ? 0 : 1; }
      lid = still ? lidWant : damp(lid, lidWant, 4.2, dt); if (Math.abs(lid - lidWant) < 0.002) lid = lidWant;
      for (let i = 0; i < 3; i++) {
        flame[i] = still ? lidWant : damp(flame[i], lid > 0.35 + i * 0.12 ? 1 : 0, lid > 0.5 ? 2.6 : 5, dt);
        const to = flame[i] > 0.4 ? 1 : 0; lift[i] = still ? to : clamp01(lift[i] + (to ? dt / 2.2 : -dt / 1.5));
      }
      const hs = foldUp(span(f, 0.3, 0.66) * (1 - span(f, 2.22, 2.62))), H = L.home;
      desk.up(hs, H.x, 0, H.z, H.w); chest.up(P ? 0 : hs, H.x + 3.9, 0, H.z - 0.9, 1.7);
      photos.show = chest.show; photos.x = chest.x; photos.z = chest.z + 0.05; photos.w = 1.15 * Math.min(1, hs); photos.y = chest.w * chest.ratio * 0.945;
      lap.set(H.x - 0.16 * H.w, H.w * 0.432 * hs, H.z + 0.1, H.w * 0.5, lid, hs, spots.lid.hover);

      // ---- the cloud, with a light in its window
      const C = L.cloud, cs = f > 1.02 && f < 2.86 ? 1 : 0, off = easeIO(span(f, 2.06, 2.86)) + 1 - easeOut(span(f, 1.12, 1.8)), offX = 15 * off, offY = 5.5 * off;
      sky.show = cs; sky.x = C.x + offX; sky.y = C.y + offY + 0.12 * Math.sin(ctx.time * 0.4) * dim; sky.z = C.z; sky.w = C.w;
      sky.mesh.material.uniforms.uSelf.value = 1; sky.mesh.material.uniforms.uTint.value.setRGB(0.86, 0.82, 0.84);
      clouds.forEach((c, i) => {
        c.m.visible = cs > 0.01 && !!c.m.material.uniforms.uMap.value; if (!c.m.visible) return;
        c.m.position.set(c.x + offX * (i === 0 ? 1 : i === 3 ? -1.4 : 1.15) + 0.35 * Math.sin(ctx.time * 0.12 + i * 2) * dim, c.y + offY * (i === 0 ? 1 : 0.7), c.z); c.m.quaternion.copy(cq); c.m.scale.set(c.w * (i % 2 ? -1 : 1), c.w * c.ratio, 1);
        c.m.material.uniforms.uOpacity.value = cs * 0.98;
      });

      // ---- the windows. The one you touch, or each in turn, shows what it can see
      if (pickedFor > 0) { pickedFor -= dt; if (pickedFor <= 0) picked = -1; }
      let look = -1; for (let i = 0; i < 4; i++) if (spots.win[i].over && spots.win[i].on) look = i;
      if (look < 0) look = picked;
      if (near[3] < 0.05) look = -1; else if (look < 0 && ages[3] > 2.6 && !still) { const c = (ages[3] - 2.6) % 13, q = Math.floor(c / 2.6); look = q < 4 && c % 2.6 < 2.2 ? q : -1; }
      for (let i = 0; i < 4; i++) glad[i] = still ? (look === i ? 1 : 0) : damp(glad[i], look === i ? 1 : 0, 6, dt);
      const any = Math.max(glad[0], glad[1], glad[2], glad[3]);
      L.win.forEach((w, i) => {
        const base = i === 0 && f > 4, q = base ? L.base : w;                 // the laptop comes back under the tree
        const p = panes[i], k = foldUp(base ? span(f, 4.4, 4.78) * (1 - span(f, 5.2, 5.5)) : span(f, 2.5 + i * 0.09, 2.78 + i * 0.09) * (1 - span(f, 3.1 + i * 0.05, 3.34 + i * 0.05)));
        p.up(k, q.x, 0.05 + 0.1 * glad[i], q.z, q.w * (1 + 0.035 * glad[i]));
        p.light = base ? 1.02 : 0.92 - 0.3 * any + 0.42 * glad[i];
        const m = sheets[i], S = SCREEN[i], h = p.w * p.ratio, sx = (S[0] + S[2]) / 2 - 0.5, sy = S[4] - (S[1] + S[3]) / 2, sw = (S[2] - S[0]) * p.w, sh = (S[3] - S[1]) * h;
        m.visible = p.ok && p.show > 0.02; if (!m.visible) return;
        const wide = Math.min(sw * 0.94, (sh / Math.max(0.05, k)) * 0.94 * (640 / 460));
        m.position.set(p.x, p.y, p.z).addScaledVector(right, sx * p.w - (sw - wide) * 0.36).addScaledVector(upw, sy * h - (i === 2 ? h * 0.05 : 0)).addScaledVector(fwd, 0.01);
        m.quaternion.copy(cq); m.scale.set(wide, ((wide * 460) / 640) * k, 1); m.material.uniforms.uOpacity.value = 1; m.material.uniforms.uTint.value.setScalar(Math.min(1.1, p.light));
      });

      // ---- the agents, each with a spool of string
      if (answered > 0) answered -= dt;
      if (pulled >= 0) { pulled = still ? 3 : pulled + dt; gone = lost * (1 - easeIO(span(pulled, 0.45, 2.1))); if (pulled > 8) { pulled = -1; slipped = ages[4]; } } else gone = still ? 1 : ages[4] > slipped ? 1 - Math.exp(-(ages[4] - slipped) / 1.7) : 0;
      AGENTS.forEach((q, i) => {
        const p = figs[i], k = span(f, 3.44 + i * 0.12, 3.8 + i * 0.12) * (1 - span(f, 4.1 + i * 0.06, 4.4 + i * 0.06)), hop = Math.sin(Math.PI * Math.min(1, k * 1.1)) * 0.5;
        p.up(foldUp(k) * (1 + 0.012 * Math.sin(ctx.time * 2.2 + i) * dim), q.x, hop, q.z, q.w); p.turn = 0.03 * Math.sin(ctx.time * 0.9 + i * 2) * dim;
        spools[i].up(foldUp(k), q.x + q.spool, 0, q.z + 0.45, P ? 1.1 : 1.25);
      });

      // ---- the lanterns: between two stops each goes its own way, a moment after the last
      const j = Math.min(STOPS - 2, Math.floor(f)), seg = f - j;
      for (let i = 0; i < MANY; i++) {
        const o = now[i], e = smooth(clamp01(seg * 1.3 - 0.3 * o.lag));
        pose(j, i, A); pose(j + 1, i, B);
        const far2 = Math.abs(A.x - B.x) + Math.abs(A.y - B.y);
        o.x = lerp(A.x, B.x, e); o.y = lerp(A.y, B.y, e) + Math.sin(Math.PI * e) * Math.min(1.4, far2 * 0.08); o.z = lerp(A.z, B.z, e); o.s = lerp(A.s, B.s, e);
        o.lit = lerp(A.lit, B.lit, e); o.show = lerp(A.show, B.show, e); o.tint = lerp(A.tint, B.tint, e); o.dent = lerp(A.dent, B.dent, e); o.halo = lerp(A.halo, B.halo, e);
        const free = (0.35 + 0.65 * clamp01(o.lit)) * dim * (o.y < 1.2 && o.dent > 0.5 ? 0 : 1);
        o.x += 0.07 * o.s * Math.sin(ctx.time * 0.62 + o.seed) * free; o.y += 0.09 * o.s * Math.sin(ctx.time * 0.83 + o.seed * 1.7) * free; o.roll = 0.05 * Math.sin(ctx.time * 0.7 + o.seed) * free + (o.dent > 0.5 && o.y < 1 ? 0.16 * (i ? -1 : 1) : 0);
      }
      if (near[0] > 0.5) hot(0, spots.first); if (near[3] > 0.5) hot(LOST, spots.win[3]); if (near[4] > 0.5) { hot(LOST, spots.lost); hot(FORGOT, spots.forgot); } if (near[5] > 0.5) hot(0, spots.lead);
      if (wave < 9) wave += dt;

      // the ones sent up by hand
      up.forEach((q, n) => { const o = now[MORE + n]; if (q.t > 14) { o.show = 0; return; } q.t += dt * dim; const r = easeIO(span(q.t, 0.5, 11)); o.x = q.x + 0.3 * Math.sin(q.t * 0.6 + n); o.z = q.z - 6 * r; o.s = q.s; o.y = 0.47 * q.s + 11 * r; o.lit = smooth(span(q.t, 0, 0.6)); o.dent = 1 - o.lit; o.show = smooth(q.t * 5) * (1 - smooth(span(q.t, 10, 13))) * smooth(near[0] * 1.5); o.halo = 1; o.roll = 0.04 * Math.sin(q.t + n); });

      // ---- the last one: four slips are tied to it, then it lights and goes up
      const S = L.start, a6 = ages[6], so = now[START], ss = near[6];
      if (leaving >= 0) { leaving += dt; if (leaving > 1.5) { leaving = -1; ages[6] = 0.02; } }
      const away = leaving >= 0 ? easeIO(span(leaving, 0, 1.4)) : 0, light = smooth(span(a6, 2.7, 3.5)), rise = easeIO(span(a6, 3.1, 5.4));
      so.s = S.s * (1 + 0.04 * spots.start.hover); so.x = S.x + 0.05 * Math.sin(ctx.time * 0.6) * rise * dim; so.z = S.z; so.y = lerp(S.s * 0.47, S.y, rise) + 0.07 * Math.sin(ctx.time * 0.8) * rise * dim + away * 6;
      so.lit = light * 1.05; so.dent = 1 - light; so.show = smooth(ss * 1.4) * smooth(span(a6, 0, 0.35)) * (1 - smooth(span(leaving, 1.1, 1.45))); so.halo = 1.1 + 0.6 * spots.start.hover; so.roll = 0.03 * Math.sin(ctx.time * 0.7) * rise * dim;
      const g6 = P ? 0.86 : 1;
      slips.forEach((q) => {
        const k = q.k, t0 = 0.3 + k * 0.52, inn = easeOut(span(a6, t0, t0 + 0.75)), tied = smooth(span(a6, t0 + 0.55, t0 + 0.95));
        const side = k - 1.5, rest = REST[k] * g6, hang = HANG[k] * g6, len = CORD[k] * g6, hh = 0.31 * g6;
        const rim = so.y - RIM * so.s, air = rim - len - hh, y = Math.max(hh + 0.04, air), hung = smooth(span(air, -0.3, 0.9));
        const d = lerp(rest, hang, hung) + (1 - inn) * 5.5 + 0.04 * Math.sin(ctx.time * 0.9 + k) * hung * dim;
        q.x = S.x + d * right.x + 0.5 * fwd.x; q.y = y + (1 - inn) * 2.4 + Math.sin(Math.PI * inn) * 0.5; q.z = S.z + d * right.z + 0.5 * fwd.z;      // side by side as you see them
        const m = q.m; m.visible = ss > 0.02 && inn > 0.01; if (!m.visible) return;
        m.position.set(q.x, q.y, q.z); m.quaternion.copy(cq); m.rotateZ((1 - inn) * -1.6 + (0.05 * Math.sin(ctx.time * 0.8 + k * 1.4) * hung * dim) + side * 0.03 * (1 - hung)); m.scale.set(1.24 * g6, 0.62 * g6, 1);
        m.material.uniforms.uOpacity.value = smooth(ss * 1.4) * smooth(inn * 3) * so.show; const w = 0.62 + 0.42 * light; m.material.uniforms.uTint.value.setRGB(w, w * 0.96, w * 0.9);
        hook(so, p1, side * 0.13); p2.set(q.x, q.y + hh * 0.72, q.z); tie.sag = 0.18 * (1 - hung); tie.seed = k; line(p1, p2, tied, 1, smooth(ss * 1.4) * so.show, tie);
      });

      // ---- the jobs that hang under the first few
      const js = smooth(near[0] * 1.5 - 0.3);
      jobs.forEach((p, i) => {
        const o = now[i], grown = js * easeOut(span(ages[0], i ? 2.4 + i * 0.24 : 1.5, i ? 3.2 + i * 0.24 : 2.1)), size = p.size * (i ? o.s * 0.8 : 1) * grown;
        p.show = grown > 0.03 ? 1 : 0; if (!p.show) return;
        hook(o, p1); p.x = o.x; p.z = o.z + 0.05; p.w = size; const drop = i ? 0.22 : 0.4; p.y = p1.y - drop;
        p.mesh.material.uniforms.uSelf.value = 1; p.mesh.material.uniforms.uTint.value.setRGB(0.95, 0.84, 0.7);
        for (let d = -1; d < 2; d += 2) { hook(o, p1, d * 0.16); p2.set(p.x + d * size * 0.12, p.y - 0.02, p.z); tie.sag = 0; tie.seed = i; line(p1, p2, 1, 1, p.show, tie); }
      });

      // ---- the strings: who can see what
      const w3 = smooth(near[3] * 1.3 - 0.2);
      if (w3 > 0.01) SEES.forEach((ids, w) => ids.forEach((i, n) => {
        const q = L.win[w], p = panes[w]; p1.set(q.x + (n - (ids.length - 1) / 2) * q.w * 0.22, p.y + p.w * p.ratio * (SCREEN[w][4] - 0.05), q.z); hook(now[i], p2);
        gold.seed = i + w * 3; gold.pulse = -glad[w]; gold.bow = 0.12 * (n - 1); gold.w = 0.05 + 0.02 * glad[w];
        line(p1, p2, easeIO(span(ages[3], 0.35 + w * 0.35 + n * 0.14, 1.35 + w * 0.35 + n * 0.14)), 1 - 0.45 * any + 0.95 * glad[w], w3, gold);
      }));
      const w4 = smooth(near[4] * 1.3 - 0.2);
      if (w4 > 0.01) {
        HELD.forEach((ids, a) => ids.forEach((i, n) => {
          const s = spools[a]; p1.set(s.x - s.w * 0.19, s.w * 0.7, s.z); hook(now[i], p2);
          const hurt = i === FORGOT && answered <= 0; gold.seed = i; gold.pulse = hurt ? -0.9 : 0; gold.bow = 0.16 * (n - 1); gold.w = 0.05;
          line(p1, p2, easeIO(span(ages[4], 0.3 + n * 0.16 + a * 0.3, 1.3 + n * 0.16 + a * 0.3)), hurt ? 1.35 : 0.95, w4, gold);
        }));
        // the lost one: its string lets go of the spool and trails after it, until you throw it a new one
        const s = spools[0], off = pulled >= 0 ? 0 : smooth(span(gone, 0, 0.1)); hook(now[LOST], p2);
        if (pulled < 0) { p1.set(s.x - s.w * 0.19, s.w * 0.7, s.z); v.set(p2.x - 1.0 - 0.35 * Math.sin(ctx.time * 0.8) * dim, p2.y - 1.7, p2.z); p1.lerp(v, easeOut(off)); loose.bow = 0.3 * off + 0.22 * Math.sin(ctx.time * 1.1) * off * dim; line(p1, p2, easeIO(span(ages[4], 0.6, 1.4)), 0.9 - 0.35 * off, w4, loose); }
        else { p1.set(s.x - s.w * 0.19, s.w * 0.7, s.z); gold.seed = 9; gold.pulse = 1; gold.bow = 0.5 * (1 - span(pulled, 0, 0.6)); gold.w = 0.055; line(p1, p2, easeOut(span(pulled, 0, 0.5)), 1.5, w4, gold); }
      }
      const w5 = smooth(near[5] * 1.3 - 0.2);
      if (w5 > 0.01) {
        const p = panes[0]; p1.set(L.base.x, p.y + p.w * p.ratio * (SCREEN[0][4] - 0.05), L.base.z); hook(now[0], p2);
        gold.seed = 0; gold.pulse = 0.8; gold.bow = 0.1; gold.w = 0.07; line(p1, p2, easeIO(span(ages[5], 0.1, 0.7)), 1.2, w5 * p.show, gold);
      }
      if (w5 > 0.01) for (let i = 1; i < MANY; i++) {
        const kid = L.kids.includes(i), from = now[kid ? 0 : L.leaf[i]], o = now[i]; if (!from || o.show < 0.05) continue;
        hook(o, p2); p1.set(from.x + (o.x - from.x) * 0.07, from.y + from.s * 0.44, from.z);
        const d = wave - (kid ? 0.1 : 0.65), b = d > 0 && d < 1 ? Math.sin(Math.PI * d) : 0;
        gold.seed = i; gold.pulse = Math.max(kid ? 0.55 : 0.3, b); gold.bow = 0.06 * (o.x - from.x); gold.w = kid ? 0.07 : 0.045;
        line(p1, p2, 1, 0.95 + 0.9 * b, w5 * o.show, gold);
      }

      // ---- draw them, the far ones first, and keep the city's lanterns off the words
      const w0 = near[0], w6 = near[6], crowd = Math.max(w0, w6 * 0.75);
      if (crowd > 0.02) {
        const first = w0 >= w6, note = walk.notes[first ? 0 : 6], n = L.notes[first ? 0 : 6];
        if (note) screen(note.group.position, wordsAt);
        for (let i = 0; i < ALL; i++) if (now[i].show > 0.05) { screen(now[i], seen[i]); seen[i].z = 0.62 * now[i].s * ctx.camera.projectionMatrix.elements[5] * 0.5 / Math.max(1, v.subVectors(ctx.camera.position, now[i]).dot(fwd)); } else seen[i].z = -1;
        // the last lantern hangs with its four slips: nothing passes behind them
        const slot = seen[START]; if (!first) { v.set(S.x, S.y - 1.15, S.z); screen(v, slot); slot.z = 2.35 * ctx.camera.projectionMatrix.elements[5] * 0.5 / Math.max(1, point.subVectors(ctx.camera.position, v).dot(fwd)); }
        for (const q of far) {
          const at0 = first ? easeOut(span(ages[0], 2.6 + q.wait, 8.5 + q.wait)) : 1, climb = dim ? (q.y + ctx.time * q.v) % 17 : q.y, y = 2.6 + climb * (0.12 + 0.88 * at0), a = q.a + 0.012 * Math.sin(ctx.time * 0.2 + q.seed) * dim;
          const ends = smooth(climb / 1.6) * (1 - smooth((climb - 15) / 2)) * smooth(at0 * 8);
          if (ends < 0.02) continue;
          v.set(q.r * Math.sin(a), y, 19 - q.r * Math.cos(a)); screen(v, point);
          const sx = point.x, sy = point.y;
          if (sx < -0.08 || sx > 1.08 || sy < -0.12) continue;
          let clear = P ? smooth((sy - 0.1) / 0.03) : smooth((0.955 - sx) / 0.02) * smooth(Math.max((sx - 0.115) / 0.02, (sy - 0.1) / 0.03));      // off the page's own corner and rail
          if (note) { const dx = Math.max(wordsAt.x - 0.03 - sx, sx - wordsAt.x - n.w - 0.02), dy = Math.max(wordsAt.y - 0.05 - sy, sy - wordsAt.y - note.h - 0.05); clear *= smooth(Math.max(dx * 1.9, dy) / 0.05); }
          for (let i = 0; i < ALL && clear > 0.01; i++) if (seen[i].z > 0) clear *= smooth((Math.hypot((seen[i].x - sx) * ctx.camera.aspect, seen[i].y - sy) - seen[i].z - 0.02) / 0.05);
          field.add(v.x, v.y, v.z, q.s, 0.86, crowd * clear * ends, q.kind, 0, 0.05 * Math.sin(ctx.time * 0.7 + q.seed) * dim, q.seed, 0, 0.75);
        }
      }
      // the light in the cloud's window, on the laptop's screen, and the sparks it feeds its lanterns with
      if (cs > 0.02) { v.set(sky.x, sky.y, sky.z).addScaledVector(right, -0.159 * C.w).addScaledVector(upw, 0).addScaledVector(fwd, 0.1); field.add(v.x, v.y, v.z, C.w * 0.3, 1, cs, -1, 0, 0, 2, 0, 0.75); }
      if (hs > 0.02 && lid > 0.05) {
        field.add(lap.eye.x, lap.eye.y, lap.eye.z + 0.3, H.w * 0.62, 1, hs * lid, -1, 0, 0, 5, 0, 0.5);
        if (dim) for (let n = 0; n < 9; n++) { const q = (ctx.time * 0.34 + n / 9) % 1, o = now[n % 3]; field.add(lerp(lap.eye.x, o.x, q) + 0.16 * Math.sin(q * 9 + n), lerp(lap.eye.y + 0.2, o.y - o.s * 0.42, q), lerp(lap.eye.z, o.z, q), 0.17, 1, hs * Math.sin(Math.PI * q) * smooth(lid * 2 - 1) * o.lit * near[1], -1, 0, 0, n, 0, 1); }
      }
      for (let i = 0; i < ALL; i++) { const o = now[i]; o.key = point.set(o.x, o.y, o.z).sub(ctx.camera.position).dot(fwd); }
      for (let a = 1; a < ALL; a++) { const x = order[a]; let b = a - 1; while (b >= 0 && now[order[b]].key > now[x].key) { order[b + 1] = order[b]; b--; } order[b + 1] = x; }
      for (const i of order) { const o = now[i]; if (o.show > 0.01) field.add(o.x, o.y, o.z, o.s, o.lit, o.show, o.kind, o.tint, o.roll, o.seed, o.dent, o.halo); }
      ctx.renderer.getDrawingBufferSize(view); field.draw(); strings.draw(dim ? ctx.time : 0, view.x, view.y, ctx.renderer.getPixelRatio() * 0.8);

      // ---- one warm light in the room: it goes where the scene is
      const la = LIGHTS[j], lb = LIGHTS[j + 1], le = smooth(seg);
      beam.x = lerp(lx(j), lx(j + 1), le); beam.y = lerp(ly(j), ly(j + 1), le); beam.z = lerp(j === 0 ? 2.6 : la[2], lb[2], le); beam.r = lerp(la[3], lb[3], le); beam.k = lerp(lk(j), lk(j + 1), le);
      const G = studio.glow; G.pos.set(beam.x, beam.y, beam.z); G.radius = beam.r; G.color.set('#FFB765'); G.amount = beam.k; G.cap = 2;

      for (const p of props) p.settle();
      stars.material.uniforms.uPx.value = ctx.renderer.getPixelRatio() * window.innerHeight * 0.17;

      // ---- the names, and what can be touched
      for (const q of tags) {
        const on = walk.i === q.k && !!q.on();
        if (q.pin) { q.pin.on = on; if (on !== q.lit) { q.lit = on; q.li.style.opacity = on ? '1' : '0'; } continue; }
        q.note.on = on;
        if (!q.note.on && !q.note.group.visible) continue;
        q.note.move(q.at());
        if (q.lines !== q.note.lines) { q.lines = q.note.lines; for (const l of q.lines) { l.mesh.material.depthTest = false; if (l.slip) { l.slip[1].material.uniforms.uSelf.value = 1; for (const m of l.slip) m.material.depthTest = false; } } }      // a strip of paper by lamplight, not by the moon, and never cut by the boards
      }
      const i = walk.i;
      spots.first.on = i === 0 && ages[0] > 3; spots.lid.on = i === 1; for (const s of spots.win) s.on = i === 3 && ages[3] > 1;
      spots.lost.on = i === 4 && gone > 0.2 && pulled < 0; spots.forgot.on = i === 4 && ages[4] > 1.2; spots.lead.on = i === 5 && ages[5] > 3 && !still; spots.start.on = i === 6 && a6 > 5.2 && !still;
      touch.update(dt);
    },
    dispose() {
      ended = true; walk.dispose(); touch.dispose(); for (const q of tags) { (q.note || q.pin).drop(); if (q.li) q.li.style.opacity = q.li.style.visibility = ''; }
      for (const p of [...props, photos, sky, ...jobs]) p.drop();
      for (const d of drops) d.dispose();
      ctx.scene.remove(group);
    },
  };
}

// 0..1 to how far a cut-out stands up: a little too far, then back
function foldUp(k) { return k <= 0 ? 0 : k >= 1 ? 1 : backOut(k); }
function seeded(n) { let s = n; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

// ---- the laptop: its lower half as it is, and its lid on a hinge. The picture is 451 by 396, its lid ends at 254
function createLaptop(ctx, group, drops) {
  const { mats, textures } = ctx, W = 451, H = 396, HINGE = 254, FOOT = 377;
  const piece = (x0, y0, x1, y1, oy, order, mat, uv = true) => {
    const g = new PlaneGeometry(1, 1), p = g.attributes.position, t = g.attributes.uv;
    for (let i = 0; i < 4; i++) { const px = p.getX(i) < 0 ? x0 : x1, py = p.getY(i) > 0 ? y0 : y1; p.setXYZ(i, (px - W / 2) / W, (oy - py) / W, 0); if (uv) t.setXY(i, px / W, 1 - py / H); }
    const m = new Mesh(g, mat); m.renderOrder = order; m.frustumCulled = false; drops.push(g, mat);
    return m;
  };
  const all = new Group(), top = new Group(); all.add(top); group.add(all); top.position.y = (FOOT - HINGE) / W;
  const deck = piece(0, 249, W, H, FOOT, 8, mats.paper(null, { side: -1, blended: true }));
  const lid = piece(40, 8, 411, 256, HINGE, 8.2, mats.paper(null, { side: -1, blended: true }));
  const glass = piece(70, 36, 382, 236, HINGE, 8.3, mats.paper(null, { side: -1, blended: true, plain: true, self: true, tint: '#FFF0C4', soft: 0.03 }), false);
  const page = piece(84, 44, 360, 232, HINGE, 8.4, mats.paper(null, { side: -1, blended: true, self: true }), false);
  // the outside of the lid, drawn: the same wood, a paper inlay and a round seal
  const c = document.createElement('canvas'); c.width = 768; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#D98F35'; g.beginPath(); g.roundRect(4, 4, 760, 504, 46); g.fill(); g.strokeStyle = '#F3BC6A'; g.lineWidth = 7; g.stroke();
  g.fillStyle = '#E8AC55'; g.beginPath(); g.roundRect(34, 34, 700, 444, 30); g.fill(); g.strokeStyle = 'rgba(120,64,12,.35)'; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#F7E7C4'; g.beginPath(); g.arc(384, 256, 62, 0, TAU); g.fill(); g.strokeStyle = 'rgba(120,64,12,.4)'; g.lineWidth = 5; g.stroke();
  const back = new CanvasTexture(c); back.colorSpace = SRGBColorSpace; back.generateMipmaps = true; back.minFilter = LinearMipmapLinearFilter; back.anisotropy = 4; drops.push(back);
  const cover = piece(48, 14, 403, 256, HINGE, 8.5, mats.paper(back, { side: -1, blended: true }), false);
  all.add(deck); top.add(lid, glass, page, cover);
  textures.load(art('house', 'windows-1')).then((t) => { deck.material.uniforms.uMap.value = lid.material.uniforms.uMap.value = t; });
  const eye = new Vector3(), up = new Vector3();
  return {
    eye, list(t) { page.material.uniforms.uMap.value = t; },
    set(x, y, z, w, open, show, hover) {
      all.visible = show > 0.02 && !!deck.material.uniforms.uMap.value; if (!all.visible) return;
      all.position.set(x, y, z); all.quaternion.copy(ctx.camera.quaternion); all.scale.setScalar(w * (1 + 0.03 * hover)); all.scale.y *= show; show = 1;
      const a = (1 - open) * 2.06 + 0.1 * hover * open; top.rotation.x = a;
      const seen = a < Math.PI / 2; lid.visible = glass.visible = page.visible = seen; cover.visible = !seen;
      deck.material.uniforms.uOpacity.value = lid.material.uniforms.uOpacity.value = cover.material.uniforms.uOpacity.value = show;
      const on = smooth(open * 1.8 - 0.8); glass.material.uniforms.uOpacity.value = show * on; page.material.uniforms.uOpacity.value = show * on;
      up.set(0, 1, 0).applyQuaternion(all.quaternion); eye.copy(all.position).addScaledVector(up, w * 0.53);
    },
  };
}

// ---- pictures made here: a bank of clouds out of the sky, and a slip of paper with one word on it
function finish(c) { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4; return t; }
function cloudPaper(image, x0, x1, y0, y1, fade0, fade1, before) {
  const W = Math.round((x1 - x0) * image.width), H = Math.round((y1 - y0) * image.height), c = document.createElement('canvas'), half = document.createElement('canvas');
  half.width = W; half.height = H; const h = half.getContext('2d', { willReadFrequently: true }); h.drawImage(image, -Math.round(x0 * image.width), -Math.round(y0 * image.height), image.width, image.height);
  const px = h.getImageData(0, 0, W, H), d = px.data;
  for (let x = 0; x < W; x++) {      // the night is blue, a cloud is not: from its gold edge down it is all cloud
    let in1 = 0;
    for (let y = 0; y < H; y++) { const i = (y * W + x) * 4, k = smooth((d[i] - d[i + 2] + 36) / 22); in1 = Math.max(in1, k); d[i + 3] = 255 * in1 * (1 - smooth((y0 + (y / H) * (y1 - y0) - fade0) / (fade1 - fade0))); }
  }
  h.putImageData(px, 0, 0);
  c.width = W * 2; c.height = H; const g = c.getContext('2d');
  g.drawImage(half, before ? W : 0, 0); g.translate(before ? W : W * 2, 0); g.scale(-1, 1); g.drawImage(half, 0, 0);
  return finish(c);
}
function slipPaper(word, colour) {
  const W = 640, H = 320, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), rnd = seeded(word.length * 77 + 5);
  g.shadowColor = 'rgba(4,8,24,.5)'; g.shadowBlur = 16; g.shadowOffsetY = 8; g.fillStyle = colour; g.beginPath(); g.roundRect(18, 14, W - 36, H - 40, 12); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.stroke();
  g.strokeStyle = 'rgba(120,70,20,.4)'; g.lineWidth = 3; g.strokeRect(36, 32, W - 72, H - 76);
  g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(110,70,30,.06)'; g.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 26, 1.5); }
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(70,34,10,.55)'; g.beginPath(); g.arc(W / 2, 46, 11, 0, TAU); g.fill();
  g.fillStyle = '#1B1713'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = '400 142px "Instrument Serif"';
  const k = Math.min(1, (W - 110) / g.measureText(word).width); g.font = `400 ${142 * k}px "Instrument Serif"`; g.fillText(word, W / 2, 206);
  return finish(c);
}

// ---- the lanterns, drawn together
const ENC = 'vec3 enc(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }\nfloat h1(float n) { return fract(sin(n * 91.7) * 437.5); }\nfloat ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }\nfloat vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float a = h1(dot(i, vec2(1.0, 57.0))), b = h1(dot(i + vec2(1.0, 0.0), vec2(1.0, 57.0))), c = h1(dot(i + vec2(0.0, 1.0), vec2(1.0, 57.0))), d = h1(dot(i + vec2(1.0, 1.0), vec2(1.0, 57.0))); return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }\n';
const FLAME = 'uniform float uTime;\nfloat breath(float s) { return 1.0 + 0.045 * sin(uTime * 2.1 + s * 7.0) + 0.03 * sin(uTime * 5.3 + s * 13.0); }\nvec3 hue(float t) { return mix(vec3(1.0, 0.60, 0.24), vec3(0.36, 0.95, 0.74), t); }\n';
const PLANKS = 'vec3 plank(vec2 p) { float r = p.y / 1.7 + 0.3, id = floor(r), f = abs(fract(r) - 0.5) * 1.7; float g = vn(vec2(p.x * 0.55 + id * 7.0, p.y * 9.0)); return vec3(1.0, 0.8, 0.62) * (0.8 + 0.4 * h1(id * 0.45)) * (0.72 + 0.56 * g) * (1.0 - 0.7 * smoothstep(0.79, 0.84, f)); }\n';
const IN = 'attribute vec4 iPos; attribute vec4 iLook; attribute vec4 iMore;\nvarying vec2 vQ; varying vec4 vLook; varying vec4 vMore; varying vec3 vW;\n';
const OUT = 'varying vec2 vQ; varying vec4 vLook; varying vec4 vMore; varying vec3 vW;\n';

function createField(ctx, group, max) {
  const attr = () => new InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(DynamicDrawUsage);
  const pos = attr(), look = attr(), more = attr(), uniforms = { uTime: { value: 0 }, uAtlas: { value: null }, uCold: { value: new Color(0.30, 0.33, 0.46) } };
  const plane = new PlaneGeometry(1, 1), made = [];
  const layer = (vertexShader, fragmentShader, order, depthTest) => {
    const g = new InstancedBufferGeometry(); g.index = plane.index; g.setAttribute('position', plane.attributes.position); g.setAttribute('iPos', pos); g.setAttribute('iLook', look); g.setAttribute('iMore', more);
    const mat = new ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthWrite: false, depthTest, side: DoubleSide, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor });
    const m = new Mesh(g, mat); m.renderOrder = order; m.frustumCulled = false; group.add(m); made.push(g, mat); return g;
  };
  const body = layer(`${IN}
    void main() {
      vQ = position.xy * 3.0; vLook = iLook; vMore = iMore;
      vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
      float c = cos(iMore.x), s = sin(iMore.x); vec2 q = mat2(c, s, -s, c) * vQ * iPos.w;
      vW = iPos.xyz + R * q.x + U * q.y; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
    }`, `${ENC}${FLAME}uniform sampler2D uAtlas; uniform vec3 uCold;\n${OUT}
    void main() {
      float lit = vLook.x, kind = vLook.z, tint = vLook.w, fl = breath(vMore.y), a = 0.0, on = clamp(lit, 0.0, 1.0);
      vec3 col = vec3(0.0);
      if (kind > -0.5) {
        vec2 c = clamp(vQ + 0.5, 0.004, 0.996);
        float in1 = step(abs(vQ.x), 0.5) * step(abs(vQ.y), 0.5);
        vec4 t = texture2D(uAtlas, vec2((c.x + kind) * 0.25, c.y)), d = texture2D(uAtlas, vec2((c.x + 3.0) * 0.25, c.y));
        float low = exp(-c.y * 2.5), l = dot(t.rgb, vec3(0.3, 0.55, 0.15));
        vec3 hot = t.rgb * mix(vec3(0.92, 0.66, 0.50), vec3(1.30, 1.02, 0.70), low) * 1.12 + vec3(1.0, 0.44, 0.11) * (0.10 + 0.36 * low);
        vec3 jade = vec3(0.42, 1.0, 0.80) * (l * 1.02 + 0.04) + vec3(0.75, 1.0, 0.8) * 0.42 * low;
        hot = mix(hot, jade, tint) * fl * mix(0.5, 1.0, on) * max(1.0, lit);
        vec3 cold = mix(vec3(l) * (1.0 - 0.5 * clamp((t.r - t.b) * 1.5, 0.0, 1.0)), d.rgb, vMore.z) * uCold;
        a = mix(t.a, d.a, vMore.z) * in1;
        col = enc(mix(cold, hot, smoothstep(0.0, 0.85, on)));
      }
      vec2 h = (vQ - vec2(0.0, kind > -0.5 ? -0.12 : 0.0)) * vec2(1.04, 0.94); float r2 = dot(h, h), edge = smoothstep(1.5, 0.45, length(vQ));
      float glow = kind > -0.5 ? 0.44 * exp(-r2 * 4.4) + 0.19 * exp(-r2 * 1.1) : 0.95 * exp(-r2 * 24.0) + 0.34 * exp(-r2 * 4.6);
      glow = glow * edge * lit * fl * vMore.w; glow = max(0.0, glow + (ign(gl_FragCoord.xy) - 0.5) / 255.0 * step(0.001, glow));
      gl_FragColor = vec4(col * a + hue(tint) * glow * (1.0 - 0.6 * a), a) * vLook.y;
    }`, 15, true);
  // the light a lantern lays on the boards under it
  const pool = layer(`${IN}
    void main() {
      float h = max(0.0, iPos.y - iPos.w * 0.5), r = iPos.w * 1.5 + h * 0.85; vLook = iLook; vMore = iMore; vMore.x = max(0.0, 1.0 / (1.0 + h * h * 0.16 / max(0.2, iPos.w * iPos.w)) - 0.03) * step(-0.5, iLook.z);
      vQ = position.xy * 2.0; vW = vec3(iPos.x + vQ.x * r * 1.25, 0.008, iPos.z + vQ.y * r); gl_Position = vMore.x * iLook.x * iLook.y < 0.002 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(vW, 1.0);      // too high to light them: nothing is drawn
    }`, `${ENC}${FLAME}${PLANKS}${OUT}
    void main() {
      float r = length(vQ); float k = pow(1.0 - smoothstep(0.0, 1.0, r), 2.0) * vLook.x * vLook.y * vMore.x * breath(vMore.y) * min(1.3, vMore.w);
      if (k < 0.002) discard;
      gl_FragColor = vec4(hue(vLook.w) * plank(vW.xz) * k * 0.62, 0.0);
    }`, -7, true);
  // and its mirror in their polish: long and soft, broken by the seams
  const twin = layer(`${IN}
    void main() {
      vQ = position.xy * 2.0; vLook = iLook; vMore = iMore; float h = max(0.0, iPos.y - 0.4 * iPos.w); vMore.x = exp(-h * 0.13);
      vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); float tall = iPos.w * (1.15 + 0.12 * h);
      vW = vec3(iPos.x, -iPos.y - tall * 0.1, iPos.z) + R * vQ.x * iPos.w * 0.9 + vec3(0.0, vQ.y * tall, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
    }`, `${ENC}${FLAME}${PLANKS}${OUT}
    void main() {
      vec3 d = vW - cameraPosition; float t = -cameraPosition.y / min(-0.001, d.y); vec3 p = cameraPosition + d * t; float look = 1.0 - clamp(-normalize(d).y, 0.0, 1.0);
      float k = exp(-(vQ.x * vQ.x * 7.0 + vQ.y * vQ.y * 3.0)) * smoothstep(1.0, 0.6, abs(vQ.y)) * smoothstep(1.0, 0.7, abs(vQ.x));
      k *= (0.12 + 0.62 * pow(look, 5.0)) * vMore.x * vLook.x * vLook.y * min(1.4, vMore.w) * breath(vMore.y) * step(-0.5, vLook.z);
      if (k < 0.002) discard;
      gl_FragColor = vec4(mix(hue(vLook.w), vec3(1.0, 0.85, 0.6), 0.25) * plank(p.xz) * k * 0.8, 0.0);
    }`, -5.5, false);

  // the four lantern pictures side by side, each standing on the foot of its square
  const load = (n) => ctx.textures.load(art('house', `lanterns-${n}`));
  let atlas = null, gone = false;
  const pictures = Promise.all([1, 2, 3, 4].map(load)).then((all) => {
    if (gone || all.some((t) => !t)) return null;
    const S = 512, c = document.createElement('canvas'); c.width = S * 4; c.height = S; const g = c.getContext('2d');
    const warm = (g, w, h) => { g.globalCompositeOperation = 'source-atop'; const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, 'rgba(255,176,84,.42)'); l.addColorStop(1, 'rgba(255,196,60,.72)'); g.fillStyle = l; g.fillRect(0, 0, w, h); };
    const crop = all.map((t) => { const image = ctx.textures.picture(t); const q = document.createElement('canvas'), m = 16; q.width = image.width - m * 2; q.height = image.height - m * 2; q.getContext('2d').drawImage(image, -m, -m); return q; });
    crop.forEach((q, k) => { const h = S * 0.94, w = (h * q.width) / q.height; g.drawImage(q, k * S + (S - w) / 2, S * 0.03, w, h); });
    atlas = finish(c); uniforms.uAtlas.value = atlas;
    crop.forEach((q) => warm(q.getContext('2d'), q.width, q.height));
    return crop;
  });
  let n = 0;
  return {
    pictures,
    add(x, y, z, s, lit, show, kind, tint, roll, seed, dent, halo) { if (n >= max || show < 0.01) return; if (kind >= 0) { s *= 0.25 + 0.75 * show; show = clamp01(show * 5); } pos.setXYZW(n, x, y, z, s); look.setXYZW(n, lit, show, kind, tint); more.setXYZW(n, roll, seed, dent, halo); n++; },
    draw() { uniforms.uTime.value = ctx.reduced ? 0 : ctx.time; body.instanceCount = pool.instanceCount = twin.instanceCount = uniforms.uAtlas.value ? n : 0; pos.needsUpdate = look.needsUpdate = more.needsUpdate = true; n = 0; },
    dispose() { gone = true; for (const m of made) m.dispose(); plane.dispose(); if (atlas) atlas.dispose(); },
  };
}

// ---- the strings, drawn together: a twisted cord that always faces you, never thinner than a hair on the screen. pulse:
// a bead of light that runs along it, up to the lantern, or down from it when it is negative
function createStrings(group, max) {
  const SEG = 30, geo = new InstancedBufferGeometry(), p = new Float32Array((SEG + 1) * 6), idx = [];
  for (let i = 0; i <= SEG; i++) { p.set([i / SEG, -1, 0, i / SEG, 1, 0], i * 6); if (i < SEG) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  geo.setAttribute('position', new Float32BufferAttribute(p, 3)); geo.setIndex(idx);
  const attr = (name) => { const a = new InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(DynamicDrawUsage); geo.setAttribute(name, a); return a; };
  const a0 = attr('iA'), b0 = attr('iB'), c0 = attr('iC'), d0 = attr('iD');
  const uniforms = { uTime: { value: 0 }, uView: { value: new Vector2(1, 1) }, uThin: { value: 1 } };
  const mat = new ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, side: DoubleSide, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; attribute vec4 iD;
    uniform vec2 uView; uniform float uTime; uniform float uThin;
    varying float vS; varying float vT; varying float vHalf; varying float vLong; varying vec4 vC; varying vec4 vD;
    vec3 at(float t) { vec3 p = mix(iA.xyz, iB.xyz, t); float k = 4.0 * t * (1.0 - t); p.x += (iC.x + 0.035 * sin(uTime * 1.1 + iD.x * 2.0 + t * 4.0)) * k; p.y -= iC.y * k; return p; }
    void main() {
      float t = position.x * iB.w; vec4 a = projectionMatrix * viewMatrix * vec4(at(t), 1.0), b = projectionMatrix * viewMatrix * vec4(at(t + 0.01), 1.0);
      vec2 d = (b.xy / b.w - a.xy / a.w) * uView; d = d / max(length(d), 1e-5);
      vHalf = max(iA.w * 0.5 * projectionMatrix[1][1] * uView.y * 0.5 / a.w, uThin);
      float wide = vHalf * 5.0 + 2.0;
      vS = position.y * wide / vHalf; vT = t; vLong = t * distance(iA.xyz, iB.xyz) / max(iA.w, 0.01); vC = iC; vD = iD;
      gl_Position = a + vec4(vec2(-d.y, d.x) * position.y * wide / uView * 2.0 * a.w, 0.0, 0.0);
    }`,
    fragmentShader: `uniform float uTime; varying float vS; varying float vT; varying float vHalf; varying float vLong; varying vec4 vC; varying vec4 vD;
    void main() {
      float s = abs(vS), px = 1.0 / vHalf, core = 1.0 - smoothstep(1.0 - px * 0.6, 1.0 + px * 0.9, s), b = vC.z;
      float twist = mix(0.0, sin(vLong * 2.4 + vS * 2.2), smoothstep(1.6, 3.2, vHalf));
      vec3 gold = mix(vec3(0.72, 0.44, 0.13), vec3(1.0, 0.86, 0.50), clamp(0.55 + 0.4 * twist - 0.4 * vS, 0.0, 1.0)), twine = mix(vec3(0.42, 0.13, 0.09), vec3(0.86, 0.38, 0.26), clamp(0.5 + 0.35 * twist - 0.35 * vS, 0.0, 1.0));
      vec3 col = mix(gold, twine, vC.w);
      float bead = 0.0; if (abs(vD.y) > 0.01) { float q = fract((uTime * 0.42 + vD.x * 0.37) - (vD.y > 0.0 ? vT : 1.0 - vT)); bead = exp(-q * 9.0) * smoothstep(0.0, 0.05, q) * 1.35 * abs(vD.y); }
      float k = clamp(b, 0.0, 1.0); col = col * mix(0.4, 1.0, k) * (1.0 + 0.25 * max(0.0, b - 1.0)) + vec3(1.0, 0.8, 0.45) * bead * 0.6;
      float halo = exp(-s * s * 0.22) * (0.10 * max(0.0, b - 0.3) + 0.55 * bead) * (1.0 - vC.w) * smoothstep(5.0, 3.0, s);
      float a = core * mix(0.42, 1.0, k);
      gl_FragColor = vec4(col * a + vec3(1.0, 0.66, 0.28) * halo * (1.0 - core), a) * vD.z;
    }`,
  });
  const m = new Mesh(geo, mat); m.renderOrder = 14; m.frustumCulled = false; group.add(m);
  let n = 0;
  return {
    add(a, b, drawn, bright, show, w, bow, sag, kind, seed, pulse) { if (n >= max) return; a0.setXYZW(n, a.x, a.y, a.z, w); b0.setXYZW(n, b.x, b.y, b.z, drawn); c0.setXYZW(n, bow, sag, bright, kind); d0.setXYZW(n, seed, pulse, show, 0); n++; },
    draw(time = 0, w = 1, h = 1, thin = 1) { uniforms.uTime.value = time; uniforms.uView.value.set(w, h); uniforms.uThin.value = thin; geo.instanceCount = n; a0.needsUpdate = b0.needsUpdate = c0.needsUpdate = d0.needsUpdate = true; n = 0; },
    dispose() { geo.dispose(); mat.dispose(); },
  };
}
