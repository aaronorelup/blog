// Pick a job: the row closes up at the right and climbs onto plinths as tall as each company's place on that job's test,
// with the place and the score printed on them. The scroll walks the twelve jobs, a paper folder at the foot jumps to
// one. The stack to open is lit and its figure stands on its lid.
import { easeIO, lerp, smooth, span } from '../core/clock.js';
import { $, $$, announce, setBeat } from '../core/dom.js';
import { createPodium } from '../scene/podium.js';
import { ROW_X } from '../scene/row.js';
import { place as plate } from './opening.js';

const IN = 0.42, STEP = 0.32;                       // screens before the first job, and for each
const HEIGHTS = [0, 2.25, 1.7, 1.25, 0.82, 0.5];    // a plinth by place. 0: not on this test
const SQUEEZE = 3.3 / 4.2;
const VIEW = { pos: [0.9, 4.6, 28.2], look: [0, 3.2, 0], fov: 24, fit: 26.4, cx: 0.668 };
const PHONE = { pos: [0, 4.6, 34], look: [0, 3.4, 0], fov: 24, fit: 18.6, cy: 0.215 };
export const at = (i) => IN + STEP * (i + 0.5);
// On a short phone the row stands higher and a little smaller: between the bar and the job's name, which starts at
// 40svh less the folders (jobs.css). 7.2 is the first place with its figure on the lid, in world units.
function phone(h, w) {
  const foot = 0.4 * h - 62, unit = Math.min(w / PHONE.fit, (foot - 61) / 7.2);
  return { ...PHONE, fit: w / unit, cy: Math.min(PHONE.cy, (foot - PHONE.look[1] * unit) / h) };
}

export function create(ctx, el, sec) {
  const { rig, row, studio } = ctx;
  const jobs = ctx.data.jobs, order = ctx.data.order;
  const podium = createPodium(ctx);
  const tabs = $$('.ail-folders a', el), strip = $('.ail-folders', el);
  const st = { i: -1, up: row.towers.map(() => 0), dim: row.towers.map(() => 0) };

  function pick(i) {
    if (i === st.i) return;
    st.i = i;
    const job = jobs[i];
    setBeat(el, job.id);
    tabs.forEach((a, n) => a.setAttribute('aria-current', String(n === i)));
    if (ctx.phone) { const a = tabs[i]; strip.scrollTo({ left: a.offsetLeft - (strip.clientWidth - a.offsetWidth) / 2, behavior: ctx.reduced ? 'auto' : 'smooth' }); }
    podium.set(job.rank.map((r) => ({
      h: r ? HEIGHTS[r[0]] : 0,
      big: r ? `${r[0]}${['', 'st', 'nd', 'rd', 'th', 'th'][r[0]]}` : '',
      small: !r ? ctx.data.say.untested : ctx.phone ? '' : `${r[1]}: ${r[2]}`,
      card: !r,
    })));
    announce($('h3', $$('.ail-job', el)[i]).textContent);
  }
  const onClick = (e) => {
    const a = e.target.closest('.ail-folders a');
    if (!a || !el.contains(a)) return;
    e.preventDefault(); e.stopPropagation();
    ctx.scrollTo(sec.id, at(Number(a.dataset.job)));
  };
  el.addEventListener('click', onClick);

  return {
    stops: jobs.map((_, i) => at(i) / sec.screens),
    enter() { st.i = -1; },
    leave() { podium.hide(); for (const tw of row.towers) tw.lid.size = 1.1; st.i = -1; tabs.forEach((a) => a.removeAttribute('aria-current')); },
    update(t, dt, u) {
      const k = easeIO(span(u, 0, 0.36)) * (1 - easeIO(span(u, sec.screens - 0.4, sec.screens - 0.02)));
      const i = Math.max(0, Math.min(jobs.length - 1, Math.floor((u - IN) / STEP)));
      pick(i);
      const job = jobs[i];
      rig.mix(rig.stops.row, ctx.phone ? phone(ctx.clock.vh, window.innerWidth) : VIEW, k);
      rig.yaw = 0.04; rig.pitch = 0.015;
      const e = ctx.reduced ? 1 : 1 - Math.exp(-7 * dt);
      row.towers.forEach((tw, n) => {
        tw.shift = ROW_X[n] * (SQUEEZE - 1) * k;
        const best = order[n] === job.co;
        st.up[n] += ((best ? 1 : 0) - st.up[n]) * e;
        st.dim[n] += ((best || !job.co ? 0 : job.rank[n] ? 0.34 : 0.62) - st.dim[n]) * e;
        tw.dim = st.dim[n] * k;
        for (const f of tw.floors) f.lit = 0.16 * st.up[n] * k;
        // the figure of the one to open hops onto its lid under its mark. The others wait off stage
        const c = tw.char, on = st.up[n];
        c.from = 'floor'; c.to = 'top'; c.t = k; c.scale = lerp(1, smooth(span(on, 0.35, 1)), smooth(span(k, 0, 0.4)));
        c.show = c.scale > 0.02 ? 1 : 0;
        plate(tw.lid, 1.1, lerp(0.97, lerp(0.97, 2.5, smooth(on)), k));
      });
      podium.update(dt, smooth(k), ctx.reduced);
      for (const b of studio.bays) b.show = 1 - smooth(span(k, 0, 0.6));
    },
    dispose() { el.removeEventListener('click', onClick); podium.dispose(); for (const tw of row.towers) tw.lid.size = 1.1; },
  };
}
