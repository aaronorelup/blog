// The door of the tea house. The paper screens slide apart as you arrive, and the room stands there in the morning light:
// five stacks of glass with their figures on top, and the title in ink on the plain wall.
import { clamp01, easeIO, easeOut, lerp, smooth, span } from '../core/clock.js';
import { createWalk } from '../core/walk.js';

const COME_IN = 1.5;                              // seconds the doors take, once the room is drawn

export function create(ctx, el, sec) {
  const { rig, house } = ctx;
  let age = ctx.reduced || window.scrollY > 40 ? 99 : -0.35;
  const near = ctx.phone ? { ...rig.stops.row, fov: 53, cy: 0.475 } : { pos: [-3.2, 4.1, 33], look: [-0.9, 3.55, 0], fov: 24, fit: 25.5 };
  // the camera comes in from further off while the doors open. here: where it is on that way
  const far = [near.pos[0] * 2.6, near.pos[1] + 1.4, near.pos[2] + 9], here = { ...near, pos: [...near.pos] };
  let coming = false;
  // a window narrower than 16 to 9 gives the title the room it needs to stay on one line, clear of the figures under it
  const tight = () => clamp01((1.78 - ctx.camera.aspect) / 0.45);
  const note = { get x() { return lerp(0.2, 0.11, tight()); }, get y() { return lerp(0.115, 0.07, tight()); }, get w() { return lerp(0.36, 0.47, tight()); }, depth: 40, order: -4 };
  const walk = createWalk(ctx, el, sec, [{ cam: () => (coming ? here : near), note }], { to: () => rig.stops.row, arc: false });
  const branch = house.prop('branch', { w: 8.6, pivot: [1, 0], sway: 0.012, order: 12 });
  return {
    stops: walk.stops,
    enter() { if (age > 0) age = 99; },
    leave() { walk.leave(); branch.show = 0; },
    update(t, dt, u) {
      age += Math.min(dt, 0.05);
      const k = clamp01(age / COME_IN), e = easeOut(age / (COME_IN + 1.2));
      near.pos.forEach((v, i) => { here.pos[i] = lerp(far[i], v, e); });
      coming = e < 1; walk.update(u); coming = false;
      if (k < 1) { ctx.doors.k = 1 - easeIO(k); for (const n of walk.notes) if (n) n.on = n.on && age > COME_IN * 0.55; }
      const out = smooth(span(u, 0.25, sec.screens));
      branch.show = 1 - out; branch.x = 13.2; branch.y = 10.6; branch.z = 4;
    },
    dispose() { walk.dispose(); branch.drop(); },
  };
}
