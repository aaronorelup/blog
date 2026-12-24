// The words on the table. A name and a slip for each guest hang on its front. When one steps forward, a scroll of washi
// rolls out from under its feet and drops over the edge, with its name, its job and when to open it.
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, Mesh, Vector3 } from 'three';
import { easeIO, lerp, smooth, span } from '../../core/clock.js';
import { createBin, roundness, washi } from './paint.js';
import { FACE, GOLD, GUEST, INK, LONG, RED, ROLL, T } from './plan.js';

// where the cloth may bend, along its length: on the table, close together over the edge, and down
const ROWS = [0, 0.4, 0.8, ROLL.lie - 0.02, ROLL.lie, ROLL.lie + 0.02, ROLL.lie + 0.5, ROLL.lie + 1, LONG];
export const PLATE = { plane: 'wall', align: 'center', night: 0, w: 0.6, order: 5.5 }, SLIP = { ...PLATE, slip: '#FBF5E6' };
export const onFront = (x, y) => new Vector3(x, y, FACE + 0.03);

// a note of one line that keeps its place and can be set again at k times its size
export function write(ctx, t, face, size, at, spec) {
  const n = { at, rows: (k) => [{ t, face, size: size * k, gap: 0 }] };
  n.note = ctx.ink.note(n.rows(1), { ...spec, at: () => at });
  return n;
}

export function createScrolls(ctx, room, guests, names, views) {
  const { mats, phone } = ctx, bin = createBin(ctx), { keep } = bin, v = new Vector3();
  const narrow = ctx.reduced && !phone ? 0.8 : 1;        // with no movement all five lie open side by side, a little narrower

  // ---- the scrolls
  const tube = keep(new CylinderGeometry(1, 1, 1, 20).rotateZ(Math.PI / 2)), light = keep(roundness());
  const paperRoll = keep(mats.paper(light, { side: 0, tint: '#FFF6E2' })), rodMat = keep(mats.paper(light, { side: 0, tint: '#7A4A2C' }));
  const scrolls = guests.map((g) => {
    const geo = keep(new BufferGeometry()), idx = [], w = ROLL.w * narrow;
    geo.setAttribute('position', new Float32BufferAttribute(new Float32Array(ROWS.length * 6), 3));
    geo.setAttribute('uv', new Float32BufferAttribute(new Float32Array(ROWS.length * 4), 2));
    for (let j = 0; j < ROWS.length - 1; j++) { const a = j * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    geo.setIndex(idx);
    const sheet = keep(washi(GUEST[ctx.data.order[g.i]].tone, 50 + g.i, phone));
    const cloth = new Mesh(geo, keep(mats.paper(sheet, { side: 0 }))), roll = new Mesh(tube, paperRoll), rod = new Mesh(tube, rodMat);
    cloth.frustumCulled = false; cloth.scale.x = w;
    const veil = bin.soft({ round: false, tint: '#140903', order: 5.3 }); veil.position.z = FACE + 0.014;      // its shadow on the wood
    const group = new Group(); group.position.x = g.x; group.visible = false; group.add(cloth, roll, rod, veil); room.add(group);
    return { group, geo, roll, rod, veil, w, drawn: -1 };
  });

  // draw a scroll with `s` of its length rolled out
  function unroll(q, s) {
    const on = s > 0.03;
    if (q.group.visible !== on) q.group.visible = on;
    if (!on || Math.abs(q.drawn - s) < 1e-4) return;
    q.drawn = s;
    const p = q.geo.attributes.position, uv = q.geo.attributes.uv, base = T.top + 0.012;
    for (let j = 0; j < ROWS.length; j++) {
      const d = Math.min(ROWS[j], s), y = base - Math.max(0, d - ROLL.lie), z = ROLL.z + Math.min(d, ROLL.lie), t = 1 - d / LONG;
      p.setXYZ(j * 2, -0.5, y, z); p.setXYZ(j * 2 + 1, 0.5, y, z); uv.setXY(j * 2, 0, t); uv.setXY(j * 2 + 1, 1, t);
    }
    p.needsUpdate = uv.needsUpdate = true;
    // what is still rolled up rides at its end, over the edge and down
    const r = lerp(0.17, 0.052, Math.sqrt(s / LONG)) * smooth(s / 0.25), a = (Math.PI / 2) * smooth(span(s, ROLL.lie - 0.12, ROLL.lie + 0.12));
    const h = Math.max(0, s - ROLL.lie), y = base - h + r * Math.cos(a), z = ROLL.z + Math.min(s, ROLL.lie) + r * Math.sin(a);
    q.roll.position.set(0, y, z); q.roll.scale.set(q.w + 0.02, r, r);
    q.rod.position.set(0, y, z); q.rod.scale.set(q.w + 0.26, 0.036, 0.036);
    q.veil.position.y = T.top - h / 2 - 0.06; q.veil.scale.set(q.w * 1.14, h * 1.2 + 0.05, 1);
    q.veil.material.uniforms.uOpacity.value = 0.5 * smooth(h / 0.8);
  }

  // ---- the words: name and slip on the table's front, and what is on each scroll. A phone has the name and the answer
  // below the picture, so there only the job is on the scroll
  const labels = phone ? [] : names.map((n, i) => ({
    name: write(ctx, n.name, 'label', 0.0265, onFront(guests[i].x, 1.0), { ...PLATE, tone: [GOLD] }),
    what: write(ctx, n.what, 'tag', 0.0248, onFront(guests[i].x, 0.66), { ...SLIP, tone: [INK] }),
  }));
  const says = names.map((n, i) => {
    const at = new Vector3(guests[i].x, phone ? T.top - 0.42 : T.top - ROLL.hang / 2 + 0.11, ROLL.z + ROLL.lie + 0.03);
    // k: the window's size. w: the width of a line. q: how much smaller a long answer is written
    const rows = (k, w, q = 1) => (phone ? [{ t: n.what, face: 'title', size: 0.068 * q, gap: 0, tone: [RED], w }] : [
      { t: n.name, face: 'label', size: 0.0225 * k, gap: 0.24, tone: ['#6B5138'] },
      { t: n.what, face: 'title', size: 0.0335 * k * Math.sqrt(q), gap: 0.24, tone: [RED] },
      { t: n.when, face: 'voice', size: 0.0285 * k * q, gap: 0, w },
    ]);
    return { at, rows, note: ctx.ink.note(rows(1, 0.2), { ...PLATE, order: 5.9, at: () => at }) };
  });
  for (const l of labels) { l.name.note.hang(views.table); l.what.note.hang(views.table); }
  for (const s of says) s.note.hang(views.table);

  return {
    // the table is as wide as the window, so in a narrower window its words are smaller
    fit() {
      const k = Math.max(0.36, Math.min(1, views.shape() / 2.05)) * lerp(1, 1.35, views.tight);
      for (const l of labels) { l.name.note.set(l.name.rows(k)); l.what.note.set(l.what.rows(k)); }
      // a long answer is written a little smaller, so it stays inside the border: the job on one line, the answer on two
      const size = phone ? 1 : k * (narrow < 1 ? 0.8 : 1), least = phone ? 0.7 : 0.75, lines = phone ? 1 : 4;
      for (const { note, rows } of says) {
        note.hang();                                           // (its W is the width of this window, not of the last one)
        for (let q = 1; q > least; q -= 0.07) {
          note.set(rows(size, (ROLL.w * narrow - 0.5) / note.W, q));
          if (note.lines.length <= lines) break;
        }
      }
    },
    update(now, spots) {
      const { pick, still, dt } = now, here = now.at === 0;
      for (const g of guests) {
        // rolled out once its guest stands, rolled up again when its words are wiped
        const { i } = g, said = says[i].note, open = (pick === i && now.age > 0.45) || (now.all && here);
        if (still) g.run = open ? 1 : 0;
        else if (open) g.run = Math.min(1, g.run + dt / 0.95);
        else if (said.k <= 0.05) g.run = Math.max(0, g.run - dt / 0.5);
        unroll(scrolls[i], LONG * easeIO(g.run));
        said.on = g.run > 0.9 && (pick === i || now.all) && here;
        if (said.group.visible) said.move(says[i].at);
      }
      for (let i = 0; i < labels.length; i++) {
        const { name, what } = labels[i], lift = spots[i].hover;
        name.note.on = what.note.on = guests[i].run < 0.97 && here && now.came > 0.75 + i * 0.17;
        if (!what.note.group.visible) continue;
        v.copy(what.at); v.y += 0.022 * lift; what.note.move(v); name.note.move(name.at);
        what.note.spec.tone[0] = pick === i || lift > 0.5 ? RED : INK;
      }
    },
    leave() { for (const l of labels) l.name.note.on = l.what.note.on = false; for (const s of says) s.note.on = false; },
    dispose() {
      for (const l of labels) { l.name.note.drop(); l.what.note.drop(); }
      for (const s of says) s.note.drop();
      bin.dispose();
    },
  };
}
