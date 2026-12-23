// What is inside: the five stacks step aside for one plain stack whose nine parts carry their names on their own edges.
// A request drops through it as a thread, one part at a time. The part being read opens, lights and shows what it does.
import { Vector3 } from 'three';
import { easeIO, lerp, smooth, span } from '../core/clock.js';
import { $$, announce, setBeat } from '../core/dom.js';
import { createTower, FLOOR } from '../scene/stack.js';
import { HOURS } from '../scene/studio.js';
import { owner } from '../worlds/index.js';

const N = 9, LEAD = 0.42, STEP = 0.27, END = LEAD + N * STEP;      // screens: the first part, each part, the last one done
const HEAD = 0.42, GAP = 0.42;                                     // seconds the thread takes to a new part. How far the stack opens around it
const GREYS = ['#C9CDD5', '#B6BBC4', '#A3A8B2', '#9096A0', '#7D838E', '#6A707B', '#585D68', '#464B55', '#353942'];
const LAMP = [-0.3, 0.62, -0.55];
// the camera walks half round the stack while the request goes down it
const FROM = { az: -20, r: 15.4, up: 1.7 }, TO = { az: -9, r: 13.6, up: 0.4 };
const RAD = Math.PI / 180;

export function create(ctx, el, sec) {
  const { rig, row, studio, thread, prims, print, input } = ctx;
  const names = ctx.data.parts;
  const sp = createTower(ctx, { id: 'specimen', owner: owner('house'), cells: Array.from({ length: N }, () => ({ s: 'solid', g: [] })), ownerOf: owner });
  sp.group.visible = false;
  ctx.scene.add(sp.group);
  sp.floors.forEach((f, k) => ctx.mats.setOwner(f.mat, { glass: GREYS[k], rim: '#FFFFFF', glow: '#FFFFFF' }));
  // (each name in ink on the three pale parts and in paper on the dark ones)
  const faces = print.faces(sp, { dx: 0.24, tone: (k) => (k < 4 ? '#0C0D10' : '#F8F9FB') });
  faces.set(names);
  const doors = prims.doors(sp, 3);
  const cores = prims.cores(sp, 4, [['house', 'released'], ['house', 'released'], ['house', 'released']], { ring: 0.55, radius: 0.078, ghost: true });
  const lamps = prims.lamps(sp, 6, ['yes', 'yes', 'yes'], { flat: true });
  const things = [{ i: 0, set: doors, k: 0 }, { i: 4, set: cores, k: 0 }, { i: 6, set: lamps, k: 0 }].filter((x) => x.set);
  const helpers = [-1, 1].map((dir) => ({ dir, line: ctx.createThread({ max: 4, radius: 0.014 }), to: new Vector3() }));
  const pts = Array.from({ length: N + 2 }, () => new Vector3());
  const raise = new Array(N).fill(0);
  const items = $$('.ail-parts > li', el);
  const v = new Vector3();
  const st = { a: -2, head: 0, from: 0, to: 0, t: 1 };
  const yOf = (k) => sp.floors[k].y + raise[k];

  const pick = (e) => {
    if (ctx.clock.current !== sec || e.target.closest('a, button, summary, header, nav, dialog, aside')) return;
    const hit = row.pick(e.clientX, e.clientY, sp);
    if (hit) ctx.scrollTo(sec.id, LEAD + STEP * (hit.i + 0.5));
  };
  window.addEventListener('click', pick);

  return {
    stops: [0.25, ...Array.from({ length: N }, (_, k) => LEAD + STEP * (k + 0.5)), END + 0.2].map((u) => u / sec.screens),
    enter() { st.a = -2; },
    leave() {
      sp.group.visible = false;
      for (const h of helpers) { h.line.show = 0; h.line.update(); }
      for (const th of things) { th.k = 0; th.set.show = 0; th.set.update(); }
      st.a = -2; st.head = 0; st.to = 0; st.t = 1;
      ctx.canvas.style.cursor = '';
    },
    update(t, dt, u) {
      const back = smooth(span(u, sec.screens - 0.36, sec.screens - 0.05));
      const away = smooth(span(u, 0, 0.26)) * (1 - back);
      const there = smooth(span(away, 0.3, 0.9));
      const i = Math.max(0, Math.min(N - 1, Math.floor((u - LEAD) / STEP)));
      const a = u >= LEAD && u < END ? i : -1;
      if (a !== st.a) {
        st.a = a;
        const beat = a >= 0 ? items[a].dataset.beat : '';
        setBeat(el, beat);
        if (a >= 0) announce(`${names[a]}. ${items[a].children[2].textContent}`);
      }
      if (a < 0) setBeat(el, u >= END ? 'end' : '');

      // where the request is on its way down: 0 over the lid, 1 at the lid, 2 the first part
      const want = u < LEAD ? smooth(span(u, 0.24, LEAD)) : 2 + i;
      if (u < LEAD) { st.head = want; st.to = want; st.t = 1; } else if (want !== st.to) { st.from = st.head; st.to = want; st.t = 0; }
      if (st.t < 1) { st.t = ctx.reduced ? 1 : Math.min(1, st.t + dt / HEAD); st.head = lerp(st.from, st.to, easeIO(st.t)); }
      const pf = st.head - 2;

      // the five slide out to the sides, the middle one gives its place to the plain stack
      for (const tw of row.towers) {
        const side = Math.sign(tw.x);
        tw.shift = side * 20 * away * away;
        if (side) continue;
        tw.show = 1 - there; tw.lid.show = 1 - smooth(span(away, 0, 0.35)); tw.char.scale = 1 - smooth(span(away, 0, 0.4));
      }
      for (const b of studio.bays) b.show = 1 - smooth(span(away, 0, 0.5));
      sp.reset(); sp.show = there;
      const shut = 1 - smooth(span(u, END, END + 0.16));
      let sum = 0;
      for (let k = N - 2; k >= 0; k--) { sum += GAP * (1 - smooth(Math.abs(pf - (k + 0.5)) - 0.5)) * there * shut; raise[k] = sum; }
      const quick = ctx.reduced ? 1 : 1 - Math.exp(-dt / 0.08);
      sp.floors.forEach((f, k) => {
        f.raise = raise[k];
        if (k === a) f.lit = 0.24; else if (a >= 0) f.dim = 0.2;
        f.slide = 0;
      });
      sp.apply(dt);
      faces.show = there; faces.only = a; faces.update();
      doors.open = Math.min(2, Math.floor(span(u, LEAD, LEAD + STEP) * 3));
      cores.spin = ctx.reduced ? 0 : ctx.time * 0.6; cores.night = 0.05;
      for (const th of things) { th.k += ((th.i === a ? 1 : 0) - th.k) * quick; th.set.show = there * th.k; th.set.update(dt); }

      const topY = yOf(0) + FLOOR.h / 2;
      const cast = studio.casters[5];
      cast.x = 0; cast.z = 0; cast.h = topY; cast.gap = (topY - N * FLOOR.h) / (N - 1); cast.amt = there; cast.color.set('#8C929C');
      pts[0].set(0, topY + (ctx.phone ? 0.75 : 2.2), 0); pts[1].set(0, topY + 0.3, 0);
      for (let k = 0; k < N; k++) pts[k + 2].set(0, Math.max(0.02, yOf(k)), 0);
      const drawn = there * smooth(span(u, 0.22, 0.3)) * (1 - smooth(span(u, END, END + 0.12)));
      thread.points = pts; thread.at(ctx.reduced ? N + 1 : st.head); thread.show = drawn;
      // the helpers: two lines leave the stack, one to each side
      const out = a === 7 ? easeIO(span(u, LEAD + 7 * STEP + 0.04, LEAD + 7 * STEP + 0.16)) : 0;
      for (const h of helpers) {
        h.line.points = [pts[9], h.to.set(h.dir * 3.6, pts[9].y, 0)];
        h.line.at(out); h.line.show = out > 0 ? drawn : 0; h.line.update();
      }

      const y = pf <= 0 ? yOf(0) : lerp(yOf(Math.floor(pf)), yOf(Math.min(N - 1, Math.floor(pf) + 1)), pf - Math.floor(pf));
      const p = span(pf, 0, N - 1), az = lerp(FROM.az, TO.az, p) * RAD, r = lerp(FROM.r, TO.r, p);
      // it looks at the part being read, but never so far up or down that the rest of the stack leaves the window
      const look = lerp(2.0, y, 0.42);
      const stop = { pos: [r * Math.sin(az), look + lerp(FROM.up, TO.up, p) + 0.5, r * Math.cos(az)], look: [0, look, 0], fov: 24, cx: 0.5, cy: 0.48, fit: 5.6 };
      const w = easeIO(span(u, 0.02, LEAD - 0.06)) * (1 - easeIO(span(u, sec.screens - 0.42, sec.screens - 0.02)));
      rig.mix(rig.stops.row, stop, w);
      rig.yaw = 0.05; rig.pitch = 0.02;
      studio.lamp.set(...HOURS.hero).lerp(v.set(...LAMP), w);
      if (!input.touch && input.moved) ctx.canvas.style.cursor = there > 0.9 && row.pick(input.px, input.py, sp) ? 'pointer' : '';
    },
    dispose() {
      window.removeEventListener('click', pick);
      faces.dispose();
      for (const th of things) th.set.dispose();
      for (const h of helpers) h.line.dispose();
      sp.dispose();
    },
  };
}
