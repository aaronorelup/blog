// The four things (a letter, a photograph, a sound, a strip of film), cut into tiles. The tiles fly into the glass of the
// stacks that take that kind and bounce off the others, and each stack has four places that show what it takes. Afterwards
// a string of pieces runs from one thing at a time. Touch a thing and it is cut again, over the stacks that take it.
import { BoxGeometry, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from 'three';
import { clamp01, damp, easeIO, lerp, smooth, span, win } from '../../core/clock.js';
import { $$ } from '../../core/dom.js';
import { FLOOR } from '../../scene/stack.js';
import { art } from '../../worlds/_default.js';
import { createKeep, gild, letterArt, rand, sheet, slotArt } from './drawings.js';
import { FLY, SPREAD, tileFrag, tileVert } from './shaders.js';

// their picture, the part of it that is paper (left, top, right, bottom in shares), how it is cut
const THINGS = [
  { box: [0, 0, 1, 1] },                                // the letter is written here (letterArt) and cut at its words
  { name: 'hear-2', box: [0.037, 0.036, 0.963, 0.964], cut: [6, 6] },
  { name: 'hear-3', box: [0.037, 0.037, 0.963, 0.963], cut: [6, 6] },
  { name: 'hear-4', box: [0.045, 0.034, 0.955, 0.964], cut: [5, 6] },
];
const RATIO = [471 / 373, 459 / 449, 455 / 451, 477 / 369];
const START = [0.35, 0.85, 1.35, 1.85], ALL = 3.9;   // when each thing is cut, and when everything has landed
const TURN = 3.6, STRING = 9;                        // seconds each thing sends its string, pieces on it for each stack
const FACE = FLOOR.w / 2 + 0.045;                    // just in front of a stack's glass
const NAMES = ['words', 'picture', 'sound', 'video'];

export function createThings(ctx, el, touch, cam) {
  const { row, mats, textures, phone } = ctx, order = ctx.data.order, keep = createKeep();
  // which kinds each stack takes, read from the page's own list
  const lines = $$('.ail-kinds li', el), takes = lines.map((li) => (li.dataset.takes || '').split(' '));
  // the letter carries the first words of this stop
  const said = $$('[data-stop]', el)[0];
  const words = (face) => { const n = said && said.querySelector(`[data-ink="${face}"]`); return n ? n.dataset.words || n.textContent : ''; };
  const letter = letterArt(`${words('title')} ${words('voice').split('.')[0]}.`);

  // how tall they are and where they hang
  const H = phone ? 2.75 : 2.3;
  const X = phone ? [-4.95, -1.65, 1.65, 4.95] : [-0.55, 2.3, 5.2, 7.95];
  const Y = phone ? [8.0, 8.0, 8.0, 8.0] : [7.6, 7.85, 7.55, 7.85];
  const Z = [0.5, 0, 0.4, -0.1], RISE = phone ? 7.4 : 6.5, MID = phone ? 0 : 3.4;      // (how far up they go to be out of sight, and their middle)
  // a stack's four places: two above its mark, two below
  const S = phone ? 1.06 : 0.82, SX = phone ? 0.58 : 0.49, SY = phone ? [1.98, 0.7] : [2.245, 0.555];
  const placeX = (k) => (k % 2 ? 1 : -1) * SX, placeY = (k) => SY[k < 2 ? 0 : 1];
  const uTx = { value: [0, 0, 0, 0, 0] }, uKeep = { value: 1 };      // shared by the four: where the stacks are, and 0 when the tiles are gone
  const box = keep(new BoxGeometry(1, 1, 1));

  // every tile of thing k: at rest, on its way to each of the five, and on the string
  function tiles(k, W) {
    const th = THINGS[k], [l, t, r, b] = th.box, dice = rand(1009 + k * 317);
    const cell = [], from = [], to = [], rnd = [], mode = [];
    const [nx, ny] = th.cut || [0, 0], grid = Array.from({ length: nx * ny }, (_, i) => [(i % nx) / nx, Math.floor(i / nx) / ny, 1 / nx, 1 / ny]);
    const parts = k ? grid : letter.cells;
    // (on the string a small piece of film is a dark speck: there it goes by the frame, and the dog runs)
    const strung = k === 3 ? [0, 1, 2].map((i) => [0, i / 3, 1, 1 / 3]) : parts;
    // one tile: a part of the picture, what it does (0 rests in the picture, 1 is taken, 2 is refused, 3 is on the string), for which stack
    const add = ([x, y, w, h], m, tower, phase, size = 1) => {
      const ox = (x + w / 2 - 0.5) * W, oy = (0.5 - y - h / 2) * H, f = S / H, string = m === 3 ? 0 : 1;
      cell.push(l + x * (r - l), 1 - t - (y + h) * (b - t), w * (r - l), h * (b - t));
      from.push(ox * (string || 0.25), oy * (string || 0.2), w * W * size, h * H * size);
      to.push(placeX(k) + ox * f * string, placeY(k) + oy * f * string, tower, f);
      rnd.push(SPREAD * (0.5 * dice() + 0.5 * (y + h / 2)) + tower * 0.05, dice(), dice() < 0.5 ? -1 : 1, dice());
      mode.push(m, phase);
    };
    for (const p of parts) add(p, 0, 0, 0);
    order.forEach((id, tower) => {
      const yes = takes[k].includes(id);
      // (the letter hangs beside the words: what flies left from it goes down first, or it would cross them)
      for (const p of parts) add(p, yes ? 1 : 2, tower, !k && !tower && !phone ? 1.8 : 0);
      if (yes) for (let i = 0; i < STRING; i++) add(strung[(i * 7 + tower * 3) % strung.length], 3, tower, (i + tower * 0.31) / STRING, k === 3 ? 0.6 : 1);
    });
    const geo = keep(new InstancedBufferGeometry());
    geo.index = box.index;
    for (const n of ['position', 'normal', 'uv']) geo.setAttribute(n, box.attributes[n]);
    const each = [['aCell', cell, 4], ['aFrom', from, 4], ['aTo', to, 4], ['aRnd', rnd, 4], ['aMode', mode, 2]];
    for (const [n, list, size] of each) geo.setAttribute(n, new InstancedBufferAttribute(new Float32Array(list), size));
    geo.instanceCount = mode.length / 2;
    return geo;
  }

  const things = THINGS.map((th, k) => {
    const W = H / RATIO[k];
    const u = {
      ...mats.shared, uMap: { value: k ? null : keep.picture(letter.canvas) },
      uAt: { value: new Vector3() }, uSize: { value: 1 }, uTurn: { value: 0 }, uCut: { value: 0 }, uHover: { value: 0 },
      uAge: { value: -1 }, uStream: { value: 0 }, uLit: { value: 0 },
      uTx, uKeep, uFace: { value: FACE }, uLow: { value: phone ? 4.4 : 3.6 },
    };
    const mat = keep(new ShaderMaterial({ vertexShader: tileVert, fragmentShader: tileFrag, uniforms: u }));
    const mesh = new Mesh(tiles(k, W), mat);
    mesh.frustumCulled = false; mesh.visible = false;
    ctx.scene.add(mesh);
    const thing = { k, mesh, u: mat.uniforms, ok: !k, start: START[k], pos: mat.uniforms.uAt.value, foot: new Vector3(), lit: 0 };
    if (k) textures.load(art('house', th.name)).then((m) => { if (m) { mat.uniforms.uMap.value = m; thing.ok = true; } });
    thing.spot = touch.spot({ at: () => thing.pos, w: W * 1.05, h: H * 1.05, label: `Cut up the ${NAMES[k]} again`, tap: () => again(thing) });
    // its name, on a slip under it
    const at = () => thing.foot.set(X[k], Y[k] - H / 2 - 0.34, Z[k] + 0.3);
    const spec = { w: 0.2, slip: '#FBF5E6', tone: ['#1B1713'], night: 0, plane: 'face', align: 'center', order: 14, at };
    thing.slip = phone || !lines[k] ? null : ctx.ink.note([{ t: lines[k].children[0].textContent, face: 'tag' }], spec).hang(cam);
    return thing;
  });

  // four empty places on every stack, filled as the tiles land. The ones that stay empty are what it does not take
  const slotMat = keep(mats.paper(keep.picture(sheet(160, 160, slotArt)), { side: -1, blended: true, self: true, opacity: 0 }));
  const slotGeo = keep(new PlaneGeometry(S, S));
  const slots = row.towers.flatMap((tw) => THINGS.map((_, k) => {
    const m = new Mesh(slotGeo, slotMat);
    m.userData.of = takes[k].includes(tw.id) ? k : -1;
    m.position.set(placeX(k), placeY(k), FACE - 0.03); m.renderOrder = 2;
    tw.group.add(m);
    return m;
  }));

  let T = 0;                                         // seconds since you came to them
  let pin = -1, pinFor = 0, held = false;            // the one you touch, and for how much longer it is shown
  let cur = -1;                                      // the one that sends its string now
  const dim = [0, 0, 0, 0, 0], lit = [0, 0, 0, 0, 0];
  let full = 1;                                      // 0 when the four places on every stack are gone
  const LEAVE = phone ? 18 : 22, WIDE = phone ? 2.78 : 4.2;      // how far the stacks go, how far apart they stand

  function again(thing) {
    if (!ctx.reduced) thing.start = T;
    pin = thing.k; pinFor = 4;
  }
  // before you they wait, once you have passed they finish quickly
  function keepTime({ u, at0, still, asked }, dt) {
    if (u < at0 * 0.42) { T = 0; for (const th of things) th.start = START[th.k]; }
    else if (u > at0 + 0.3 && T < ALL) T = T ? T + dt * 4 : 99;
    else if (asked || T > 0) T += dt;
    if (still && u > at0 * 0.42) T = 99;
    pinFor -= dt;
    for (const th of things) if (th.spot.hover > 0.35) { pin = th.k; pinFor = Math.max(pinFor, 0.25); }
    held = pinFor > 0 && asked;
    cur = held ? pin : T > ALL ? Math.floor((T - ALL) / TURN + 3) % 4 : -1;
  }

  function moveStacks({ still, time, inn, out, gone, first }, dt) {
    row.towers.forEach((tw, i) => {
      let hit = 0, no = 0;
      for (const th of things) {
        const landing = win(T - th.start, FLY * 0.8, FLY + SPREAD, 0.3);
        if (takes[th.k].includes(order[i])) hit += landing; else no += landing;
      }
      // (a stack that is offered what it does not take shakes its head)
      const shake = still ? 0 : 0.05 * Math.min(1, no) * Math.sin(T * 38);
      tw.shift = ((i - 2) * WIDE - tw.x) * inn * (1 - Math.min(1, out * 1.4)) - LEAVE * gone + shake;
      tw.show = gone > 0.995 ? 0 : 1;
      uTx.value[i] = tw.x + tw.shift;
      const takesIt = cur >= 0 && takes[cur].includes(order[i]);
      dim[i] = damp(dim[i], held && !takesIt ? 0.62 : 0, 7, dt);
      lit[i] = damp(lit[i], first * (takesIt ? (held ? 0.5 : 0.16) : 0), 6, dt);
      tw.dim = dim[i];
      if (phone) tw.lid.show = 1 - inn * full;        // (there the four pictures are larger and cover its plate)
      for (const f of tw.floors) f.lit = clamp01(lit[i] * (0.8 + 0.2 * Math.sin(time * 3 + f.i * 0.5)) + 0.3 * Math.min(1, hit) * first);
      tw.char.scale = 1 + 0.07 * lit[i] * (1 + Math.sin(time * 5 + i));
    });
    for (const s of slots) {
      const k = s.userData.of;
      s.visible = inn > 0.02 && full > 0 && (k < 0 || T - things[k].start < FLY + SPREAD || uKeep.value < full);
    }
    slotMat.uniforms.uOpacity.value = 0.85 * inn * full;
  }

  function moveThing(th, { still, time, inn, a, asked }, dt) {
    const { k, u, spot } = th, h = spot.hover, side = k % 2 ? 1 : -1, age = T - th.start;
    const on = smooth(span(inn, 0.16 + k * 0.1, 0.66 + k * 0.1)) * (1 - easeIO(span(a, 0.04 + 0.05 * k, 0.5 + 0.05 * k)));
    th.mesh.visible = th.ok && (on > 0.002 || (inn > 0.002 && uKeep.value > 0));
    const bob = still ? 0 : Math.sin(time * 0.8 + k * 1.7), drift = still ? 0 : 0.05 * Math.sin(time * 0.5 + k);
    th.pos.set(X[k] + drift, Y[k] + 0.08 * bob + (1 - on) * RISE + h * 0.12, Z[k]);
    u.uTurn.value = -side * 0.035 + (still ? 0 : 0.018 * Math.sin(time * 0.6 + k * 2)) + (1 - on) * 0.3 * side;
    const pop = age > 0 && age < 0.6 ? Math.sin((age / 0.6) * Math.PI) : 0;
    u.uSize.value = (0.9 + 0.1 * on) * (1 + 0.05 * pop + 0.04 * h) * (on > 0.002 ? 1 : 0.0001);
    u.uCut.value = smooth(span(age, -0.25, 0.1)); u.uHover.value = Math.max(h, 0.55 * pop); u.uAge.value = age;
    u.uStream.value = still ? 0 : damp(u.uStream.value, cur === k && asked && age > FLY + SPREAD ? 1 : 0, 4, dt);
    th.lit = damp(th.lit, cur === k && asked ? (held ? 1 : 0.55) : held ? -0.35 : 0, 6, dt);
    u.uLit.value = th.lit;
    spot.on = asked && on > 0.9;
    if (!th.slip) return;
    th.slip.on = asked && T > 0.1 + k * 0.2;
    if (!th.slip.group.visible && !th.slip.on) return;
    th.slip.move(th.foot.set(th.pos.x, th.pos.y - H / 2 - 0.36, Z[k] + 0.3));
    gild(th.slip, Math.max(h, 0.9 * clamp01(th.lit)));
  }

  return {
    // (a touch that was cut short is over)
    enter() { if (T < ALL) T = 0; pinFor = 0; for (const th of things) th.start = START[th.k]; },
    update(now, dt) {
      keepTime(now, dt);
      full = now.out > 0 ? 0 : 1 - smooth(span(now.a, 0.6, 0.72));
      uKeep.value = full * smooth(span(now.inn, 0.36, 0.56));      // on the way back up the pieces go before they wait again (keepTime)
      moveStacks(now, dt);
      for (const th of things) moveThing(th, now, dt);
    },
    // where the lamplight hangs over them: it leans to the one whose turn it is
    lampX: (asked) => (cur >= 0 && asked ? lerp(MID, X[cur], 0.5) : MID),
    hide() {
      for (const th of things) { th.mesh.visible = false; if (th.slip) th.slip.on = false; }
      for (const m of slots) m.visible = false;
    },
    dispose() {
      for (const th of things) { ctx.scene.remove(th.mesh); if (th.slip) th.slip.drop(); }
      for (const m of slots) m.removeFromParent();
      keep.free();
    },
  };
}
