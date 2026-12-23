// The door of the tea house. The paper screens slide apart as you arrive, and the room stands there in the morning light:
// five stacks of glass with their figures on top, and the title in ink on the plain wall.
import { clamp01, easeIO, easeOut, smooth, span } from '../core/clock.js';
import { createWalk } from '../core/walk.js';

const COME_IN = 1.5;                              // seconds the doors take, once the room is drawn

export function create(ctx, el, sec) {
  const { rig, row, house, studio } = ctx;
  let age = ctx.reduced || window.scrollY > 40 ? 99 : -0.35;
  const near = ctx.phone ? { pos: [-0.6, 4.4, 33], look: [-0.1, 2.0, 0], fov: 24, fit: 22.6, cy: 0.42 } : { pos: [-3.2, 4.1, 33], look: [-0.9, 3.55, 0], fov: 24, fit: 25.5 };
  const far = { ...near, pos: [near.pos[0] * 2.6, near.pos[1] + 1.4, near.pos[2] + 9] };
  const walk = createWalk(ctx, el, sec, [{ cam: () => near, note: { x: 0.2, y: 0.115, w: 0.36, depth: 40, order: -4 } }], { to: () => rig.stops.row, arc: false });
  const branch = house.prop('branch', { w: 8.6, pivot: [1, 0], sway: 0.012, order: 12 });
  return {
    stops: walk.stops,
    enter() { if (age > 0) age = 99; },
    leave() { walk.leave(); branch.show = 0; },
    update(t, dt, u) {
      age += Math.min(dt, 0.05);
      const k = clamp01(age / COME_IN);
      walk.update(u);
      if (k < 1) { rig.mix(far, near, easeOut(age / (COME_IN + 1.2))); ctx.doors.k = 1 - easeIO(k); for (const n of walk.notes) if (n) n.on = age > COME_IN * 0.55; } else if (age < COME_IN + 1.2) rig.mix(far, near, easeOut(age / (COME_IN + 1.2)));
      const out = smooth(span(u, 0.25, sec.screens));
      branch.show = 1 - out; branch.x = 13.2; branch.y = 10.6; branch.z = 4;
      for (const [i, tw] of row.towers.entries()) tw.char.t = 1 * (i >= 0);
      studio.warmth = 0.3;
    },
    dispose() { walk.dispose(); branch.drop(); },
  };
}
