// The house: the paper tea house every part of the page outside the five company rooms stands in. A set is one picture in two
// lights (day and lamplight, the same drawing, faded one into the other) on the inside of a curved wall, paper screens
// that carry the wall on to both sides, a floor in the set's own colour, and the lanterns that light the glass, the floor
// and the cut-outs at night. A section asks for a set and an hour every frame:
//   ctx.house.at('tea', { night: 0.4 })            the set, and how far into the evening
//   ctx.house.blend('tea', 'pond', k)               between two sets
// Everything here stands outside an open iris, so a company's room still opens out of it.
import { BufferGeometry, CanvasTexture, Color, CylinderGeometry, Float32BufferAttribute, Group, LinearMipmapLinearFilter, Mesh, PlaneGeometry, Points, SRGBColorSpace, Vector3 } from 'three';
import { damp, smooth } from '../core/clock.js';
import { art } from '../worlds/_default.js';

// The curved wall: its radius, how far behind the stacks it stands, and how wide the picture hangs on it
const R = 40, BEHIND = 21, WIDE = 40, TALL = (WIDE * 941) / 1672, ARC = WIDE / R;
// The sets. at: how far up the picture the floor's front edge is (a share of its height from the bottom, the part under it is
// under the floor). melt: how high the picture fades into the floor. floor: its colour in the sun and under a lantern. lanterns: where they hang in the picture (shares from its top
// left), how far in front of the wall, how far their light reaches, its colour and strength. mats: 1 for a floor of its own. kind: 0 tatami, 1 boards, 2 water, 3 moss and sand (edge: its second colour). gloss: how well the floor mirrors
export const SETS = {
  tea: {
    foot: 0.118, floor: ['#D8BE86', '#C79A58'], dust: '#FFF0CF', screens: true, mats: 1, gloss: 0.42, melt: 1.9,
    lanterns: [{ x: 0.874, y: 0.19, z: 3.2, r: 7.2, c: '#FFB45E', k: 1.15 }, { x: 0.939, y: 0.265, z: 3.2, r: 5.5, c: '#FFA648', k: 0.7 }, { x: 0.04, y: 0.5, z: 1.5, r: 6.5, c: '#FFBE78', k: 0.75 }],
  },
  // these stand in one light only (a section asks for them with night 1 or 0): one picture each
  sky: {        // the roof terrace under the night sky, where sessions fly
    foot: 0.142, floor: ['#6B4532', '#7A4E36'], dust: '#FFE2A8', kind: 1, mats: 1, gloss: 0.5, melt: 0.3,
    lanterns: [{ x: 0.5, y: 0.84, z: 7, r: 9, c: '#FFAE5A', k: 0.7 }, { x: 0.07, y: 0.72, z: 5, r: 8, c: '#FFB868', k: 0.45 }, { x: 0.93, y: 0.76, z: 5, r: 8, c: '#FFB868', k: 0.45 }],
  },
  stage: {      // the paper theatre
    foot: 0.03, floor: ['#7A3A16', '#8A441A'], dust: '#FFD9A0', kind: 1, mats: 1, gloss: 0.8, melt: 1.3,
    lanterns: [{ x: 0.5, y: 0.42, z: 9, r: 10, c: '#FFC27A', k: 1.1 }, { x: 0.25, y: 0.86, z: 12, r: 7, c: '#FFB25A', k: 0.55 }, { x: 0.75, y: 0.86, z: 12, r: 7, c: '#FFB25A', k: 0.55 }],
  },
  shop: {       // the tea merchant's
    foot: 0.118, floor: ['#5A2F16', '#6B3A1B'], dust: '#FFD9A0', kind: 1, mats: 1, gloss: 0.6, melt: 0.5,
    lanterns: [{ x: 0.873, y: 0.19, z: 3.4, r: 9, c: '#FFB45E', k: 1.2 }, { x: 0.94, y: 0.27, z: 3.4, r: 7, c: '#FFA648', k: 0.8 }, { x: 0.18, y: 0.55, z: 8, r: 9, c: '#FFB86A', k: 0.55 }],
  },
  pond: {       // the night garden
    foot: 0.012, floor: ['#0E1A31', '#0F1B34'], dust: '#FFE9A0', kind: 2, mats: 1, gloss: 1.7, melt: 1.6,
    lanterns: [{ x: 0.884, y: 0.47, z: 4, r: 9, c: '#FFB45E', k: 1.1 }, { x: 0.144, y: 0.15, z: 6, r: 14, c: '#BFD0FF', k: 0.5 }],
  },
  bamboo: {     // the grove at sunrise
    foot: 0.012, floor: ['#C9B57A', '#C9B57A'], edge: '#A9A95E', dust: '#FFF6D8', kind: 3, mats: 1, gloss: 0.12, melt: 0.9, lanterns: [],
  },
  bench: {      // the workshop in the morning
    foot: 0.078, floor: ['#D9B982', '#D9B982'], dust: '#FFF0CF', mats: 1, gloss: 0.4, melt: 0.5, lanterns: [],
  },
};

export function createHouse(ctx) {
  const { scene, mats, textures } = ctx;
  const sh = mats.shared;
  const built = new Map();
  const small = ctx.quality.small ? '-s' : '';
  const want = { a: 'tea', b: null, k: 0, night: 0, show: 1 };
  const now = { night: 0 };
  const c1 = new Color(), c2 = new Color(), v = new Vector3();

  // a sheet of paper screens in the picture's own wood, by day and lit from behind at night
  let sheets = null;
  function screens() {
    if (sheets) return sheets;
    const make = (night) => {
      const W = 768, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d');
      const wall = g.createLinearGradient(0, 0, 0, H);
      if (night) { wall.addColorStop(0, '#6B4A2A'); wall.addColorStop(0.45, '#C98B4A'); wall.addColorStop(1, '#E7B36C'); } else { wall.addColorStop(0, '#EADFC6'); wall.addColorStop(1, '#F7EEDB'); }
      g.fillStyle = wall; g.fillRect(0, 0, W, H);
      const wood = night ? '#4A2F18' : '#C4935A', lit = night ? '#7A5028' : '#DDB07A', shade = night ? 'rgba(20,10,4,.45)' : 'rgba(110,80,40,.28)';
      const bar = (x, y, w, h) => { g.fillStyle = shade; g.fillRect(x + 4, y + 6, w, h); g.fillStyle = wood; g.fillRect(x, y, w, h); g.fillStyle = lit; g.fillRect(x, y, w > h ? w : 3, w > h ? 3 : h); };
      for (let p = 0; p < 2; p++) {
        const x0 = p * W / 2;
        for (let k = 1; k < 3; k++) bar(x0 + (k * W) / 6 - 4, 0, 8, H);
        for (let k = 1; k < 8; k++) bar(x0, (k * H) / 8 - 4, W / 2, 8);
        bar(x0, 0, 20, H); bar(x0 + W / 2 - 20, 0, 20, H);
      }
      bar(0, 0, W, 30); bar(0, H - 64, W, 64);
      const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4;
      return t;
    };
    sheets = [make(false), make(true)];
    return sheets;
  }
  const place = (name, x, y, z = 0, out = v) => { const set = SETS[name] || name, a = (x - 0.5) * ARC, r = R - z; return out.set(r * Math.sin(a), (1 - y - set.foot) * TALL, R - BEHIND - r * Math.cos(a)); };

  function build(name) {
    const set = SETS[name], group = new Group();
    const inst = { name, set, group, mats: [], ready: false, settled: false };
    // a piece of the curved wall from angle arc0 to arc1 (0 is straight behind the stacks, right is positive), h tall from y
    const wall = (arc0, arc1, h, y, crop) => {
      const geo = new CylinderGeometry(R, R, h, Math.max(4, Math.round((arc1 - arc0) * 48)), 1, true, Math.PI - arc1, arc1 - arc0);
      const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
      const mat = mats.plate(crop), mesh = new Mesh(geo, mat);
      mesh.position.set(0, y + h / 2, R - BEHIND);
      mesh.renderOrder = -9.6; mesh.frustumCulled = false;
      mat.uniforms.uFootY.value.set(0, set.melt || 0.9);
      group.add(mesh); inst.mats.push(mat);
      return mat;
    };
    const main = wall(-ARC / 2, ARC / 2, TALL, -set.foot * TALL, [0, 0, 1, 1]);
    // the night picture loads after the day one, so the room stands as soon as it can
    const file = (light) => art('house', `${name}-${light}${small}`) || art('house', `${name}-${light}`) || art('house', `${name}${small}`) || art('house', name);
    const day = textures.load(file('day')).then((t) => { main.uniforms.uDay.value = t; if (!main.uniforms.uDusk.value) main.uniforms.uDusk.value = t; inst.ready = !!t; });
    const dusk = textures.load(file('night')).then((t) => { if (t) main.uniforms.uDusk.value = t; });
    Promise.all([day, dusk]).then(() => { inst.settled = true; if (!inst.ready) ctx.lost(`the picture of the ${name}`); });
    if (set.screens) {
      const [light, dark] = screens(), high = 15.5;
      for (const dir of [-1, 1]) {
        for (let k = 0; k < 4; k++) {
          const w = 0.29, a0 = dir * (ARC / 2 + k * w), a1 = dir * (ARC / 2 + (k + 1) * w);
          const m = wall(Math.min(a0, a1), Math.max(a0, a1), high, 0, [0, 0, 1, 1]);
          m.uniforms.uDay.value = light; m.uniforms.uDusk.value = dark; m.uniforms.uFootY.value.set(-1, -0.5);
        }
      }
      // the plain plaster above the screens and above the picture
      const side = ARC / 2 + 1.16, roof = TALL * (1 - set.foot);
      const plaster = [wall(-side, -ARC / 2, 18, high, [0.3, 0.9, 0.04, 0.03]), wall(ARC / 2, side, 18, high, [0.3, 0.9, 0.04, 0.03]), wall(-ARC / 2, ARC / 2, 14, roof, [0.3, 0.9, 0.04, 0.03])];
      for (const m of plaster) m.uniforms.uFootY.value.set(-1, -0.5);
      textures.load(file('day')).then((t) => { for (const m of plaster) { m.uniforms.uDay.value = t; if (!m.uniforms.uDusk.value) m.uniforms.uDusk.value = t; } });
      textures.load(file('night')).then((t) => { if (t) for (const m of plaster) m.uniforms.uDusk.value = t; });
    }
    // a set with no paper screens goes on to both sides as its own mirror picture
    if (!set.screens) {
      const more = 0.6 * ARC;
      for (const m of [wall(ARC / 2, ARC / 2 + more, TALL, -set.foot * TALL, [1, 0, -0.6, 1]), wall(-ARC / 2 - more, -ARC / 2, TALL, -set.foot * TALL, [0.6, 0, -0.6, 1])]) {
        textures.load(file('day')).then((t) => { m.uniforms.uDay.value = t; if (!m.uniforms.uDusk.value) m.uniforms.uDusk.value = t; });
        textures.load(file('night')).then((t) => { if (t) m.uniforms.uDusk.value = t; });
      }
    }
    scene.add(group);
    built.set(name, inst);
    return inst;
  }

  // motes: dust in the sun by day, fireflies by night
  let motes = null;
  if (!ctx.reduced) {
    const n = ctx.quality.small ? 50 : 130, pos = new Float32Array(n * 3), ph = new Float32Array(n);
    let seed = 991; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let i = 0; i < n; i++) { pos[i * 3] = (rnd() - 0.5) * 34; pos[i * 3 + 1] = 0.4 + rnd() * 10; pos[i * 3 + 2] = -14 + rnd() * 20; ph[i] = rnd() * 6.283; }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aPh', new Float32BufferAttribute(ph, 1));
    motes = new Points(g, mats.dust('#FFF0CF', 0.4, { side: -1 })); motes.frustumCulled = false; motes.renderOrder = 10; scene.add(motes);
  }

  // cut-outs that hang or stand in the room in front of its wall: ctx.house.prop('branch', { x, y, z, w })
  const props = new Set();

  const house = {
    sets: SETS, night: 0, name: 'tea', floor: new Color(SETS.tea.floor[0]), place, screens,
    reset() { want.a = 'tea'; want.b = null; want.k = 0; want.night = 0; want.show = 1; for (const p of props) p.show = 0; },
    at(name, { night = 0, show = 1 } = {}) { want.a = name; want.b = null; want.night = night; want.show = show; },
    // ask for a set before it is stood in, and whether what is asked for this frame has its pictures (or never will)
    need(name) { if (!built.has(name)) { ctx.hush(); build(name); } return built.get(name); },
    standing: () => want.show < 0.01 || (house.need(want.a).settled && (!want.b || house.need(want.b).settled)),
    blend(a, b, k, { night = want.night } = {}) { want.a = a; want.b = b; want.k = k; want.night = night; },
    // name: a picture of the house, or the url of any cut-out (a company's figure: world(id).art.hero). Sizes in world units. sway: how far it swings in the air (radians)
    prop(name, { x = 0, y = 0, z = 0, w = 1, sway = 0, order = 5, pivot = [0.5, 0.5], dim = 1, side = -1 } = {}) {
      const mesh = new Mesh(new PlaneGeometry(1, 1).translate(0.5 - pivot[0], pivot[1] - 0.5, 0), mats.paper(null, { side, blended: true }));      // side: 1 for a thing inside a company's room
      mesh.renderOrder = order; mesh.visible = false; scene.add(mesh);
      const p = { mesh, x, y, z, w, sway, show: 0, turn: 0, ratio: 1, ok: false, dim, drop() { props.delete(p); scene.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose(); } };
      textures.load(/[./]/.test(name) ? name : art('house', name)).then((t) => { if (t) { mesh.material.uniforms.uMap.value = t; p.ratio = t.image.height / t.image.width; p.ok = true; } });
      props.add(p);
      return p;
    },
    update(dt, studio) {
      now.night = ctx.reduced ? want.night : damp(now.night, want.night, 3.2, dt);
      const n = smooth(now.night); house.night = n; studio.nightNow = n;
      const a = SETS[want.a] || SETS.tea, b = want.b && SETS[want.b], k = b ? smooth(want.k) : 0, lead = k > 0.5 ? b : a;
      house.name = k > 0.5 ? want.b : want.a;
      const floor = (s, out) => out.set(s.floor[0]).lerp(c2.set(s.floor[1]), n);
      floor(a, house.floor); if (b) house.floor.lerp(floor(b, c1), k);
      for (const name of [want.a, want.b]) if (name) house.need(name);
      for (const inst of built.values()) {
        const o = (inst.name === want.a ? 1 - (b ? k : 0) : inst.name === want.b ? k : 0) * want.show;
        inst.group.visible = o > 0.01 && inst.ready;
        if (!inst.group.visible) continue;
        for (const m of inst.mats) { m.uniforms.uMix.value = n; m.uniforms.uShow.value = o; m.uniforms.uFloor.value.copy(house.floor); }
      }
      // the lanterns: they come up with the evening, each a moment after the last, and breathe a little
      const on = lead.lanterns || [];
      for (let i = 0; i < 3; i++) {
        const l = on[i], C = sh.uLantC.value[i], P = sh.uLantP.value[i];
        if (!l || !want.show) { C.setRGB(0, 0, 0); continue; }
        place(lead, l.x, l.y, l.z); P.set(v.x, v.y, v.z, l.r);
        const breath = ctx.reduced ? 1 : 1 + 0.05 * Math.sin(ctx.time * 1.7 + i * 2.1) + 0.03 * Math.sin(ctx.time * 4.1 + i);
        C.set(l.c).multiplyScalar(l.k * breath * smooth((now.night - 0.12 - i * 0.08) / 0.6) * (b ? Math.abs(1 - 2 * k) : 1));
      }
      if (motes) {
        motes.visible = want.show > 0.5 && ctx.quality.dust > 0;
        const u = motes.material.uniforms; u.uColor.value.set(lead.dust || '#FFF0CF').lerp(c1.set('#FFC95C'), n); u.uOpacity.value = 0.34 + 0.6 * n;
        u.uPx.value = ctx.renderer.getPixelRatio() * window.innerHeight * (0.2 + 0.12 * n);
      }
      for (const p of props) {
        p.mesh.visible = p.ok && p.show > 0.01;
        if (!p.mesh.visible) continue;
        p.mesh.position.set(p.x, p.y, p.z); p.mesh.scale.set(p.w, p.w * p.ratio, 1);
        p.mesh.quaternion.copy(ctx.camera.quaternion);
        p.mesh.rotateZ(p.turn + (ctx.reduced ? 0 : p.sway * Math.sin(ctx.time * 0.7 + p.x) + p.sway * 0.4 * ctx.input.x));
        p.mesh.material.uniforms.uOpacity.value = p.show;
      }
      const gu = studio.ground.material.uniforms, mix2 = (key) => (b ? a[key] * (1 - k) + b[key] * k : a[key]) || 0;
      gu.uMats.value = mix2('mats') * want.show; gu.uGloss.value = mix2('gloss'); gu.uKind.value = lead.kind || 0; gu.uEdgeCol.value.set(lead.edge || '#7C5B33');
    },
  };
  return house;
}
