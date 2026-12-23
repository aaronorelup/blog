// What you pay: the five stacks move apart until each stands over its own column, on a plinth as tall as its price. The
// scroll walks four tills: free, about $20, $100 and up, and the small print. The tabs do the same.
import { damp, easeIO, smooth, span } from '../core/clock.js';
import { $, $$, announce, rove, setBeat } from '../core/dom.js';
import { createPodium } from '../scene/podium.js';
import { place as plate } from './opening.js';

const IN = 0.3, STEP = 0.46, HEIGHTS = [0.62, 0.96, 1.2, 0];
export const at = (i) => IN + STEP * (i + 0.5);
// The five over five columns of 19 percent of the window: 4.2 units apart in a view 22.1 wide (desk.css sets the columns)
export const COLUMNS = { pos: [0, 4.2, 31], look: [0, 2.1, 0], fov: 24, fit: 22.1, cyd: 0.5, cy: 0.24 };
export const columns = (ctx, foot) => {
  if (ctx.phone) return { ...COLUMNS, fit: 20.4, cy: foot - 0.38 };
  // `foot`: where the floor under the stacks is to stand, as a share of the window's height
  const tall = 22.1 / ctx.camera.aspect;
  return { ...COLUMNS, pos: [0, 4.2, 22.1 / ctx.camera.aspect / (2 * Math.tan((12 * Math.PI) / 180))], cyd: foot - 2.1 / tall };
};

// How low the floor may stand (a share of the window) so that the tallest text under the stacks starts below it
export const clear = (list, lo, hi) => Math.max(lo, Math.min(hi, Math.min(...[...list.children].map((li) => list.offsetTop + li.offsetTop)) / window.innerHeight - 0.02));

export function create(ctx, el, sec) {
  const { rig, row, studio } = ctx;
  const podium = createPodium(ctx);
  const tabs = $$('.ail-tabs button', el), group = $('.ail-tabs', el), cols = $('.ail-cols', el);
  const five = ctx.data.order.map((id) => ctx.data.p[id]);
  const st = { i: -2, foot: 0.68, want: 0.675 };
  function turn(i) {
    if (i === st.i) return;
    st.i = i;
    setBeat(el, i < 0 ? '' : `s${i}`);
    const n = Math.max(0, i);
    if (i >= 0 && !ctx.phone) st.want = clear(cols, 0.575, 0.675);
    tabs.forEach((b, k) => { b.setAttribute('aria-selected', String(k === n)); b.tabIndex = k === n ? 0 : -1; });
    podium.set(five.map((p) => {
      const plan = n < 3 && p.plans[n];
      return plan ? { h: HEIGHTS[n], big: plan[0], small: ctx.phone ? '' : plan[1], dim: false } : { h: 0, big: '', small: '', dim: n < 3 };
    }));
    if (i >= 0) announce(tabs[i].textContent);
  }
  const onTab = (e) => { const b = e.target.closest('.ail-tabs button'); if (b) ctx.scrollTo(sec.id, at(Number(b.dataset.page))); };
  el.addEventListener('click', onTab);
  const unrove = rove(group, 'button');

  return {
    stops: tabs.map((_, i) => at(i) / sec.screens),
    enter() { st.i = -2; },
    leave() { podium.hide(); turn(-1); for (const tw of row.towers) tw.lid.size = 1.1; },
    update(t, dt, u) {
      const k = easeIO(span(u, 0, 0.3)) * (1 - easeIO(span(u, sec.screens - 0.3, sec.screens - 0.02)));
      turn(u < 0.16 || u > sec.screens - 0.2 ? -1 : Math.max(0, Math.min(3, Math.floor((u - IN) / STEP))));
      // the small print is long: its papers stand taller, so the row moves up a little
      st.foot = damp(st.foot, st.want, 6, ctx.reduced ? 9 : dt);
      rig.mix(rig.stops.row, columns(ctx, st.foot), k);
      rig.yaw = 0.02; rig.pitch = 0.01;
      for (const tw of row.towers) { tw.char.scale = 1 - smooth(span(k, 0, 0.5)); if (tw.char.scale < 0.02) tw.char.show = 0; plate(tw.lid, 0.8, 0.56); }
      podium.update(dt, smooth(k), ctx.reduced);
      for (const b of studio.bays) b.show = 1 - smooth(span(k, 0, 0.6));
    },
    dispose() { el.removeEventListener('click', onTab); unrove(); podium.dispose(); for (const tw of row.towers) tw.lid.size = 1.1; },
  };
}
