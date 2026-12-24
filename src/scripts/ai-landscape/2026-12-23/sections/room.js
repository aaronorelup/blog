// One company's room. It opens around its stack as a growing hole in the tea house (the iris), the picture of who runs it
// hangs on its wall, and its words are ink on that wall. Three places: who it is, what you get (the nine floors come apart
// and each says its name), how to use it, with one thing to touch (toys/<id>.js).
import { Vector3 } from 'three';
import { easeIO, smooth, span } from '../core/clock.js';
import { $$ } from '../core/dom.js';
import { createTouch } from '../core/touch.js';
import { createWalk } from '../core/walk.js';
import { FLOOR } from '../scene/stack.js';
import { HOURS } from '../scene/studio.js';
import { world } from '../worlds/index.js';

const OPEN = [0.26, 0.82];                          // screens over which the room opens
const TOYS = import.meta.glob('../toys/*.js', { eager: true });

export function create(ctx, el, sec) {
  const { rig, row, studio, house } = ctx;
  const id = el.dataset.world, cfg = world(id), order = ctx.data.order, n = order.indexOf(id);
  const tower = row.tower(id), before = n ? row.tower(order[n - 1]) : null, last = n === order.length - 1;
  const inst = ctx.worlds.mount(cfg, tower);
  const x = tower.x;
  const lamp = new Vector3();
  const dark = cfg.theme.chrome === 'dark', tone = [dark ? '#F8F4EA' : cfg.theme.ink], accent = [cfg.ink2 || (dark ? '#F5C76A' : cfg.theme.line)];

  // three places to stand. A room's file may move any of them (cfg.cams) and its words (cfg.notes)
  const cams = (at) => [
    rig.orbit(-3, 18.6, 3.0, [at + 0.9, 2.95, 0], { cx: 0.6 }),
    rig.orbit(-9, 18.4, 3.6, [at + 0.2, 2.72, 0], { cx: 0.52 }),
    rig.orbit(17, 15.2, 2.3, [at + 0.2, 2.2, 0], { cx: 0.62 }),
  ];
  const cam = (k, at = x) => (ctx.phone ? { ...rig.world(at, k === 1 ? 'open' : 'enter'), cy: k ? 0.27 : 0.35 } : { ...cams(at)[k], ...(cfg.cams?.[k]?.(rig, at) || {}) });
  const spec = (k) => ({ x: 0.085, y: 0.3, w: k === 1 ? 0.2 : 0.27, depth: 17, side: 1, order: 4, tone, accent, night: 0, ...(cfg.notes?.[k] || {}) });
  const walk = createWalk(ctx, el, sec, [0, 1, 2].map((k) => ({ cam: () => cam(k), note: spec(k), night: 1 })), {
    from: () => (before ? cam(2, before.x) : rig.stops.row),
    to: () => (last ? rig.stops.row : cam(2)),
  });

  // what stands on each floor, named beside it
  const v = new Vector3(), upward = new Vector3();
  const beside = (k) => v.set(x + FLOOR.w / 2 + 0.12, tower.floors[k].y, (FLOOR.w / 2) * (cfg.names || 1));      // names: -1, at the back corner, for a room seen from the right
  const label = (li) => [{ t: `*${li.children[0].textContent}* ${li.children[1].textContent}`, face: 'tag', rule: 0.03 }];
  const names = ctx.phone ? [] : $$('.ail-has li', el).map((li, k) => ctx.ink.note(label(li), { w: 0.36, side: 1, order: 5, slip: '#FBF5E6', tone: ['#1B1713'], accent: [cfg.tag || (dark ? '#1F5FBF' : accent[0])], night: 0, at: () => beside(k) }));
  const touch = createTouch(ctx, el);
  const toy = TOYS[`../toys/${id}.js`]?.create({ ctx, el, inst, tower, x, touch, cam: () => cam(2), tone, accent }) || null;

  return {
    stops: walk.stops,
    leave() { walk.leave(); touch.leave(); for (const note of names) note.on = false; if (toy && toy.leave) toy.leave(); },
    update(t, dt, u) {
      walk.update(u);
      const end = sec.screens, open = easeIO(span(u, ...OPEN)) * (1 - smooth(span(u, end - (last ? 0.5 : 0.3), end - (last ? 0.24 : 0.02))));
      inst.open = open;
      for (const tw of row.towers) { if (tw !== tower) tw.side = -1; tw.char.from = tw.char.to = 'top'; tw.lid.show = 1; }
      studio.lamp.set(...HOURS.hero).lerp(lamp.set(...cfg.hour.lamp), open);
      studio.roomX = x;
      tower.lid.show = 1 - smooth(open / 0.08);
      const c = tower.char, down = easeIO(walk.to(0, 0.1, 0.9)), up = u > walk.at[2] ? 1 - easeIO(span(u, end - 0.45, end - 0.1)) : 1;
      c.from = 'top'; c.to = 'front'; c.t = down * up; c.step = 2.7;
      tower.open = 0.92 * smooth(walk.to(0, 0.2, 1)) * (1 - smooth(walk.to(1, 0.1, 0.9)));
      house.at('tea', { night: 1 });
      if (last) ctx.doors.k = Math.max(ctx.doors.k, span(u, end - 0.24, end - 0.02));       // the last room leaves through the doors
      // the names, one floor after the other from the top down
      names.forEach((note, k) => {
        const was = note.on;
        note.on = walk.i === 1 && tower.open > 0.5 + k * 0.045;
        if (note.on && !was) note.hang(() => cam(1));
        if (note.on) note.group.position.copy(beside(k)).addScaledVector(upward.setFromMatrixColumn(ctx.camera.matrixWorld, 1), (note.h / 2) * note.H);
      });
      // toy.update(dt, on: you are at the last stop, near: 0..1 around it, u)
      if (toy) toy.update(dt, walk.i === 2, smooth(1 - Math.abs(walk.f - 2) * 1.6) * (u > walk.at[2] ? 1 - smooth(span(u, walk.at[2] + 0.25, end - 0.25)) : 1), u);
      touch.update(dt);
    },
    dispose() { walk.dispose(); touch.dispose(); for (const note of names) note.drop(); if (toy && toy.dispose) toy.dispose(); ctx.worlds.unmount(id); },
  };
}
