// While you are away: the lamp goes out as if a lid were shut, and all five stacks keep glowing on their plinths, each
// with the name of its agent and the cheapest price that gets it.
import { easeIO, smooth, span } from '../core/clock.js';
import { $, setBeat } from '../core/dom.js';
import { createPodium } from '../scene/podium.js';
import { place as plate } from './opening.js';
import { clear, columns } from './prices.js';

export function create(ctx, el, sec) {
  const { rig, row, studio } = ctx;
  const podium = createPodium(ctx);
  const root = document.documentElement;
  const list = ctx.data.order.map((id) => { const p = ctx.data.p[id]; return { h: 1.2, big: ctx.phone ? '' : p.agent, small: ctx.phone ? '' : p.price }; });
  const night = (on) => { if (on !== (root.dataset.chrome === 'dark')) { if (on) root.dataset.chrome = 'dark'; else delete root.dataset.chrome; } };
  let foot = 0.77;
  return {
    stops: [0.8 / sec.screens],
    enter() { podium.set(list); if (!ctx.phone) foot = clear($('.ail-cols', el), 0.6, 0.71); },
    leave() { podium.hide(); night(false); setBeat(el, ''); for (const tw of row.towers) tw.lid.size = 1.1; },
    update(t, dt, u) {
      const k = easeIO(span(u, 0, 0.34)) * (1 - easeIO(span(u, sec.screens - 0.3, sec.screens - 0.02)));
      const off = smooth(span(u, 0.26, 0.6)) * (1 - smooth(span(u, sec.screens - 0.42, sec.screens - 0.16)));
      setBeat(el, off > 0.6 ? 'agents' : '');
      rig.mix(rig.stops.row, columns(ctx, foot), k);
      rig.yaw = 0.02; rig.pitch = 0.01;
      studio.dark = 0.999 * off; studio.roomX = 0;
      studio.glow.amount = 0.42 * off; studio.glow.radius = 17; studio.glow.color.set('#A9B2C8'); studio.glow.pos.set(0, 3, 8);
      night(off > 0.4);
      row.towers.forEach((tw, n) => {
        tw.char.scale = 1 - smooth(span(k, 0, 0.5)); if (tw.char.scale < 0.02) tw.char.show = 0;
        plate(tw.lid, 0.8, 0.56);
        // each floor breathes in turn from the ground up: something in there is still at work
        tw.floors.forEach((f, i) => { f.lit = off * (0.34 + (ctx.reduced ? 0 : 0.26 * Math.max(0, Math.sin(ctx.time * 1.7 + i * 0.62 + n * 1.3)))); });
      });
      podium.update(dt, smooth(k), ctx.reduced);
      for (const b of studio.bays) b.show = 1 - smooth(span(k, 0, 0.6));
    },
    dispose() { podium.dispose(); for (const tw of row.towers) tw.lid.size = 1.1; },
  };
}
