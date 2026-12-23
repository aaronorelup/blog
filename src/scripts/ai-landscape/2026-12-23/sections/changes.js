// What changed: the camera tips down to the empty floor in front of the row, and the last weeks lie on it as torn
// calendar sheets (HTML, changes.css).
import { easeIO, smooth, span } from '../core/clock.js';
import { setBeat } from '../core/dom.js';

export const FLOOR_VIEW = { pos: [0, 27, 25], look: [0, 0, 12.5], fov: 24, fit: 0 };

export function create(ctx, el, sec) {
  const { rig, row, studio } = ctx;
  return {
    stops: [0.62],
    leave() { setBeat(el, ''); },
    update(t, dt, u) {
      const k = easeIO(span(u, 0, 0.42));
      setBeat(el, u > 0.3 && u < sec.screens - 0.14 ? 'leaves' : '');
      rig.mix(rig.stops.row, FLOOR_VIEW, k);
      rig.yaw = 0.03; rig.pitch = 0.01;
      for (const b of studio.bays) b.show = 1 - smooth(span(k, 0, 0.6));
      for (const tw of row.towers) { tw.char.scale = 1 - smooth(span(k, 0.2, 0.6)); if (tw.char.scale < 0.02) tw.char.show = 0; }
    },
  };
}
