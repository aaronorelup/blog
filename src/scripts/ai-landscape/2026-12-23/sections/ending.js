// The end: the opening backwards. The camera goes up until the five lids and the title on the floor are the poster
// again, and the last words come in under it.
import { Vector3 } from 'three';
import { easeIO, lerp, smooth, span } from '../core/clock.js';
import { $, setBeat } from '../core/dom.js';
import { HOURS } from '../scene/studio.js';
import { FLOOR_VIEW } from './changes.js';
import { LID, ground, place, pose, print } from './opening.js';

export function create(ctx, el) {
  const { rig, row, studio } = ctx;
  const ruler = $('.ail-print span', el);
  const st = { type: null, laid: false, g: null };
  const v = new Vector3();
  const layout = () => { st.g = ground(ctx); st.type = print(ctx, ruler, st.g, st.type); st.laid = true; };
  const onResize = () => { st.laid = false; };
  window.addEventListener('resize', onResize);

  return {
    stops: [1],
    enter() { st.laid = false; },
    leave() { for (const tw of row.towers) tw.lid.size = 1.1; setBeat(el, ''); },
    update(t, dt, u) {
      if (!st.laid) layout();
      const p = span(u, 0, 0.55);
      const e = 1 - easeIO(p);                                  // 1 the three-quarter row, 0 the poster from above
      const top = pose(ctx, e, st.g);
      rig.mix(FLOOR_VIEW, top, smooth(span(p, 0, 0.5)));
      rig.yaw = 0.06 * smooth(span(e, 0.3, 0.9));
      rig.pitch = 0.025 * smooth(span(e, 0.3, 0.9));
      studio.lamp.set(...HOURS.noon).lerp(v.set(...HOURS.hero), smooth(e));
      studio.ink = smooth(span(p, 0.3, 0.75));
      for (const b of studio.bays) b.show = 0;
      const flat = easeIO(span(p, 0.3, 0.9));
      for (const tw of row.towers) {
        const wide = lerp(1.1, LID.flat, flat);
        place(tw.lid, wide, Math.max(0.97 * (1 - flat), 0.5 * wide * Math.sin(top.tilt) * smooth(span(p, 0.1, 0.4)) + (flat < 1 ? 0.03 : 0)));
        tw.char.show = 0;                                       // a cut-out seen from above reads as lying down
      }
      setBeat(el, p > (ctx.reduced ? 0.5 : 0.8) ? 'words' : '');
    },
    dispose() {
      window.removeEventListener('resize', onResize);
      for (const tw of row.towers) tw.lid.size = 1.1;
      const ink = studio.ground.material.uniforms.uInk;
      if (st.type) { if (ink.value === st.type.texture) ink.value = null; st.type.texture.dispose(); }
    },
  };
}
