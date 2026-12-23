// Who needs whom: night again, and the five are tied together. Each step of the scroll runs one or two cords out of the
// stack that reaches to the one it needs, with the words of the tie hung on the cord. The last step lights them all.
import { Vector3 } from 'three';
import { easeIO, smooth, span } from '../core/clock.js';
import { $$, announce, setBeat } from '../core/dom.js';
import { createPodium } from '../scene/podium.js';
import { ROW_X } from '../scene/row.js';

const IN = 0.42, STEP = 0.42, TIGHT = 3.5 / 4.2;
const VIEW = { pos: [0, 4.6, 32], look: [0, 3.3, 0], fov: 24, fit: 25, cyd: 0.46 };
const PHONE = { pos: [0, 4.4, 34], look: [0, 3.2, 0], fov: 24, fit: 19.6, cy: 0.27 };
// each owner's colour as a line on the dark, lifted where its glass is too dark to show at night
const NIGHT = { anthropic: '#E08A6C', openai: '#F3F3F3', google: '#5C9EFF', meta: '#3D8BEA', xai: '#FFFFFF' };

export function create(ctx, el, sec) {
  const { rig, row, studio, prims, labels } = ctx;
  const root = document.documentElement, order = ctx.data.order;
  const podium = createPodium(ctx);
  const steps = $$('.ail-ties__steps > li', el), dots = $$('.ail-dots li', el), last = steps.length - 1;
  const seen = {};
  const cords = $$('.ail-tag', el).map((tag) => {
    const [a, b] = tag.dataset.tie.split(' '), pair = [a, b].sort().join(), nth = seen[pair] = (seen[pair] ?? -1) + 1;
    const ia = order.indexOf(a), ib = order.indexOf(b), dir = Math.sign(ib - ia), far = Math.abs(ib - ia);
    const x = { tag, step: Number(tag.dataset.step), ia, ib, dir, nth, from: new Vector3(), to: new Vector3(), at: new Vector3(), out: 0, run: 0, lift: (1.5 + far * 1.02) * (nth ? 0.42 : 1.12) };
    x.cord = prims.cord(x.from, x.to, { color: NIGHT[a], lift: x.lift, radius: ctx.phone ? 0.06 : 0.036, bead: ctx.phone ? 0.17 : 0.13 });
    x.cord.show = 0; x.cord.update();
    x.pin = labels.pin(tag, x.at, { ax: 0.5, ay: 0.5 });
    tag.style.opacity = '0';
    return x;
  });
  const st = { i: -2 };
  function turn(i) {
    if (i === st.i) return;
    st.i = i;
    setBeat(el, i < 0 ? '' : steps[i].dataset.beat);
    dots.forEach((d, n) => d.classList.toggle('is-now', n === i));
    for (const x of cords) if (x.step === i) { x.out = 0; x.run = 0; }
    if (i >= 0) announce(steps[i].querySelector('h3').textContent);
  }
  const night = (on) => { if (on !== (root.dataset.chrome === 'dark')) { if (on) root.dataset.chrome = 'dark'; else delete root.dataset.chrome; } };

  return {
    stops: steps.map((_, i) => (IN + STEP * (i + 0.5)) / sec.screens),
    enter() { st.i = -2; podium.set(order.map((id) => ({ h: 0.62, big: ctx.data.p[id].name, small: '' }))); },
    leave() { podium.hide(); night(false); turn(-1); for (const x of cords) { x.cord.show = 0; x.cord.update(); x.tag.style.opacity = '0'; } },
    update(t, dt, u) {
      const k = easeIO(span(u, 0, 0.36)) * (1 - easeIO(span(u, sec.screens - 0.34, sec.screens - 0.02)));
      const dark = smooth(span(u, 0.08, 0.36)) * (1 - smooth(span(u, sec.screens - 0.36, sec.screens - 0.12)));
      turn(u < IN - 0.12 || u > sec.screens - 0.3 ? -1 : Math.max(0, Math.min(last, Math.floor((u - IN) / STEP))));
      rig.mix(rig.stops.row, ctx.phone ? PHONE : VIEW, k);
      rig.yaw = 0.04; rig.pitch = 0.015;
      studio.dark = 0.999 * dark; studio.roomX = 0;
      studio.glow.amount = 0.46 * dark; studio.glow.radius = 19; studio.glow.color.set('#9EA6B8'); studio.glow.pos.set(0, 3.5, 7);
      night(dark > 0.4);
      for (const b of studio.bays) b.show = 1 - smooth(span(k, 0, 0.6));
      const now = st.i, busy = new Set();
      for (const x of cords) if (x.step === now) { busy.add(x.ia); busy.add(x.ib); }
      row.towers.forEach((tw, n) => {
        tw.shift = ROW_X[n] * (TIGHT - 1) * k;
        tw.char.scale = 1 - smooth(span(k, 0, 0.5)); if (tw.char.scale < 0.02) tw.char.show = 0;
        const on = now === last || busy.has(n);
        for (const f of tw.floors) f.lit = dark * (on ? 0.42 : 0.12);
        tw.lid.show = k > 0.5 ? 0 : 1;
      });
      podium.update(dt, smooth(k), ctx.reduced);
      for (const x of cords) {
        const mine = x.step === now, all = now === last;
        x.out = ctx.reduced ? 1 : Math.min(1, x.out + (mine || all ? dt / 0.9 : 0));
        const a = row.towers[x.ia], b = row.towers[x.ib], side = 0.34 + x.nth * 0.4;
        x.from.set(a.x + a.shift + x.dir * side, a.lift + a.height + 0.03, 0.3 - x.nth * 0.5);
        x.to.set(b.x + b.shift - x.dir * side, b.lift + b.height + 0.03, 0.3 - x.nth * 0.5);
        x.cord.lift = x.lift;
        x.cord.draw = x.out;
        x.run = x.out >= 1 ? (x.run + dt / 2.2) % 1 : 0;
        x.cord.bead = !(mine || all) || x.out < 1 ? null : ctx.reduced ? 1 : x.run;
        x.cord.show = dark * (mine ? 1 : all ? 0.8 : 0);
        x.cord.update();
        x.at.addVectors(x.from, x.to).multiplyScalar(0.5); x.at.y += x.lift / 2;
        x.tag.style.opacity = (mine ? dark * smooth(span(x.out, 0.5, 1)) : 0).toFixed(3);
      }
    },
    dispose() { podium.dispose(); for (const x of cords) { x.cord.dispose(); x.pin.drop(); x.tag.style.opacity = ''; } },
  };
}
