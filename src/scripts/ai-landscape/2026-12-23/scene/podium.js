// The plinths: a paper box under each stack, as tall as its place in a test or its price, with the figure printed on its
// front. set(list) gives each of the five { h, big, small, dim }; update(dt, k) eases toward it and lifts the stacks.
// card: no plinth, a paper card with the line on it stands before the stack instead.
import { BoxGeometry, Mesh, PlaneGeometry } from 'three';
import { smooth, span } from '../core/clock.js';
import { block, FACE } from './print.js';

const RATE = 4.2, WIDE = 2.75, FRONT = { w: 2.5, h: 1.3, px: 220 };
// From TALL up the figure stands over its line, drawn full size from FULL up. Lower, both share one line that needs LOW
const TALL = 0.9, FULL = 1.36, LOW = 0.44;
const CARD = { w: 0.56, h: LOW, d: 0.02, z: 0.22 };   // the card, as parts of the plinth's box, and how far before the stack it stands
const SMALL_CARD = { ...CARD, w: 0.88, h: 1.24 };     // a phone: the line in two, as large as the stack is wide

export function createPodium(ctx) {
  const { mats, print, row, scene } = ctx, card = ctx.phone ? SMALL_CARD : CARD;
  const box = new BoxGeometry(WIDE, 1, WIDE).translate(0, 0.5, 0);
  const plate = new PlaneGeometry(FRONT.w, FRONT.h).translate(0, -FRONT.h / 2, 0);
  const tone = (tint) => mats.paper(null, { side: 0, plain: true, tint });
  const faces = [tone('#D5D9E1'), tone('#DDE1E8'), tone('#FFFFFF'), tone('#C9CDD5'), tone('#F6F7F9'), tone('#C9CDD5')];
  const steps = row.towers.map(() => {
    const mesh = new Mesh(box, faces);
    mesh.visible = false; mesh.frustumCulled = false;
    const s = print.sheet(FRONT.w * FRONT.px, FRONT.h * FRONT.px, true);
    const mark = new Mesh(plate, mats.paper(s.texture, { side: 0, tint: '#0C0D10', blended: true, mask: true, opacity: 0 }));
    mark.visible = false; mark.renderOrder = 5;
    scene.add(mesh, mark);
    return { mesh, mark, s, h: 0, want: 0, up: 0, card: false, key: '', next: '', ink: 0, big: '', small: '', dim: 0, tone: 1 };
  });
  function paint(st) {
    const { g, w } = st.s;
    g.fillStyle = '#000'; g.fillRect(0, 0, w, st.s.h);
    st.tall = st.want >= TALL;
    const h = st.s.h * (st.tall ? Math.min(1, st.want / FULL) : 1);
    if (st.card && ctx.phone) block(g, st.small, { x: w * 0.06, y: h * 0.09, w: w * 0.88, size: h * 0.44, lines: 2, lead: 0.96, weight: 600, align: 'center', fill: '#fff' });
    else if (st.tall) {
      if (st.big) block(g, st.big, { x: 0, y: h * 0.04, w, size: h * (st.small ? 0.62 : 0.78), min: 20, lines: 1, lead: 1, face: 'display', align: 'center', fill: '#fff' });
      if (st.small) block(g, st.small, { x: 0, y: h * 0.68, w, size: h * 0.215, min: 18, lines: 1, lead: 1, weight: 600, align: 'center', fill: '#fff' });
    } else {
      const line = (LOW / FRONT.h) * h;
      g.font = `400 ${line * 0.86}px ${FACE.display}`;
      if (!st.small) block(g, st.big, { x: 0, y: line * 0.02, w, size: line * 0.98, lines: 1, lead: 1, face: 'display', align: 'center', fill: '#fff' });
      const lead = st.big && st.small ? g.measureText(st.big).width + w * 0.05 : 0;
      if (st.big && st.small) block(g, st.big, { x: 0, y: line * 0.06, w, size: line * 0.86, lines: 1, lead: 1, face: 'display', fill: '#fff' });
      if (st.small) block(g, st.small, { x: lead, y: line * 0.2, w: w - lead, size: line * 0.56, min: 14, lines: 1, lead: 1, weight: 600, align: st.big ? 'left' : 'center', fill: '#fff' });
    }
    st.s.done();
    st.key = st.next;
  }
  const podium = {
    set(list) {
      list.forEach((x, i) => {
        const st = steps[i];
        st.want = x.h; st.card = !!x.card; st.big = x.big || ''; st.small = x.small || ''; st.dim = x.dim || 0;
        st.next = st.big || st.small ? `${st.big}|${st.small}|${st.want >= TALL ? Math.min(FULL, st.want) : 0}` : '';
      });
    },
    heights: () => steps.map((s) => s.h),
    // k: 0 the plinths are in the floor, 1 they stand
    update(dt, k, snap = false) {
      const e = snap ? 1 : 1 - Math.exp(-RATE * dt), quick = snap ? 1 : dt / 0.16;
      steps.forEach((st, i) => {
        const tw = row.towers[i];
        st.h += (st.want - st.h) * e;
        // a plinth sinks before its card stands up, and the other way round
        st.up += ((st.card && st.h < 0.06 ? 1 : 0) - st.up) * e;
        const flat = st.up > 0.02, h = flat ? card.h * st.up * k : st.h * k;
        const on = h > 0.01 && tw.show > 0.02;
        st.mesh.visible = on;
        // the figure leaves before it changes, so a number is never seen turning into another
        const same = st.key === st.next;
        st.ink = Math.max(0, Math.min(1, st.ink + (same ? quick : -quick)));
        if (!same && st.ink <= 0) paint(st);
        tw.lift = flat ? 0 : h;
        const room = smooth(st.tall ? span(h, Math.min(FULL, st.want) - 0.3, Math.min(FULL, st.want) - 0.04) : span(h, (flat ? card.h : LOW) - 0.2, flat ? card.h : LOW));
        st.mark.visible = on && room > 0.01 && st.ink > 0.01 && !!st.key;
        if (!on) return;
        const x = tw.x + tw.shift;
        const z = tw.z + (flat ? WIDE / 2 + card.z : 0), deep = flat ? card.d : 1;
        st.mesh.position.set(x, 0, z); st.mesh.scale.set(flat ? card.w : 1, h, deep);
        if (!st.mark.visible) return;
        st.mark.position.set(x, h - (flat ? 0 : 0.05), z + (WIDE * deep) / 2 + 0.012);
        st.mark.material.uniforms.uOpacity.value = st.ink * room * (st.dim ? 0.6 : 0.95);
      });
    },
    hide() { for (const s of steps) { s.mesh.visible = false; s.mark.visible = false; } },
    dispose() {
      for (const s of steps) { scene.remove(s.mesh, s.mark); s.mark.material.dispose(); s.s.texture.dispose(); }
      for (const m of faces) m.dispose();
      box.dispose(); plate.dispose();
    },
  };
  return podium;
}
