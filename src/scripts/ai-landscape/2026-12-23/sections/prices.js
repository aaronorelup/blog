// The tea merchant's shop: what it costs. A wooden tag is always a plan, coins and the long receipt are always the price by the
// token. Four stops, one file each in prices/: the five tags on the rail, the till, the scales, the tea tins. The prices and the
// four plans are read from the lists in sections/08-prices.astro.
import { Mesh, NoColorSpace, Vector3 } from 'three';
import { lerp, smooth, span } from '../core/clock.js';
import { $$ } from '../core/dom.js';
import { createTouch } from '../core/touch.js';
import { createWalk } from '../core/walk.js';
import { createKit, SCALES, TOP, WEST } from './prices/kit.js';
import { gloom, texture } from './prices/paint.js';
import { createRail } from './prices/rail.js';
import { createScales } from './prices/scales.js';
import { createTill } from './prices/till.js';
import { createTins } from './prices/tins.js';

// where the words hang on a desktop
const WORDS = [
  { x: 0.178, y: 0.7, w: 0.52, depth: 20 }, { x: 0.075, y: 0.125, w: 0.44, depth: 24 },
  { x: 0.075, y: 0.096, w: 0.3, depth: 16 }, { x: 0.075, y: 0.17, w: 0.24, depth: 24 },
];
// the lamps leave a corner of each picture in the dark, and the words stand there: its middle and its reach, in shares of
// the window, and how dark it is
const CORNER = [[0.36, 1.16, 1.9, 1.5, 0.88], [0.04, 0.02, 1.35, 1.5, 0.86], [0.02, 0.12, 1.3, 1.7, 0.86], [0, 0.1, 1.2, 1.6, 0.88]];
// the lamp of the shop: where it hangs at each stop, and how far it reaches
const LAMP = [new Vector3(-8.8, 12.6, -14.3), new Vector3(1.5, 6.2, 4.4), new Vector3(SCALES - 0.4, 7.2, 4.6), new Vector3(2.2, 6.2, 5)];
const REACH = [10.5, 10, 8, 9];
// the arrivals: where along the walk each one starts, and how it plays back when you scroll up again: from this second on, this fast
// (the second is not used: the till keeps its own time)
const FROM = [0, 0.55, 1.62, 2.3], CAP = [1.7, 0, 6, 1.1], BACK = [2.6, 1, 9, 2.4];

// the places to stand: up at the hooks, over the counter, close to the scales, and low in front of the tins. fit: in a window
// narrower than about 16 to 9 (the tins: 2 to 1) the camera backs off, or the lamp and the plan's tag are cut off at the edge
// and the first tin stands on the words
const views = ({ orbit }, phone) => (phone
  ? [
    orbit(14, 70, 9, [-9.4, 12.2, -19.4], { cy: 0.24 }),
    orbit(12, 47, 18, [1.9 + WEST, 3.0, 1], { cy: 0.345 }),
    orbit(14, 29, 8, [SCALES + 0.1, 5.2, 0], { cy: 0.3 }),
    orbit(-8, 37, 9, [2.3, 6.2, 0], { cy: 0.375 }),
  ]
  : [
    orbit(9, 25.6, 8.3, [-9.2, 12.5, -19.6], { cx: 0.475, cyd: 0.472, fit: 20 }),
    orbit(14, 22, 7.8, [0.4 + WEST, 2.2, 0.6], { cx: 0.57, cyd: 0.56, fit: 17.6 }),
    orbit(26, 13.7, 6.5, [SCALES, 4.6, 0], { cx: 0.635, cyd: 0.555 }),
    orbit(-12, 18.1, 6.3, [2.5, 4.3, 0], { cx: 0.66, cyd: 0.585, fit: 15.3 }),
  ]);

// what the lists of the page say: a row of three prices for each company, the plans he pays for, and a few words for buttons
function read(el) {
  const text = (box, sel) => box.querySelector(sel)?.textContent.trim() || '';
  return {
    rows: $$('.ail-prices tbody tr', el).map((r) => ({
      id: r.dataset.co, name: r.children[0].textContent.trim(), cells: [...r.children].slice(1).map((c) => [text(c, 'b'), text(c, 'i')]),
    })),
    plans: $$('.ail-mine li', el).map((li) => ({ id: li.dataset.co, name: text(li, 'span'), price: text(li, 'b'), every: text(li, 'i') })),
    job: text(el, '.ail-job'), flat: text(el, '.ail-flat'), others: text(el, '.ail-others'),
  };
}

export function create(ctx, el, sec) {
  const { rig, row, studio, mats, phone } = ctx;
  const cams = views(rig, phone), page = read(el), touch = createTouch(ctx, el), kit = createKit(ctx);
  const ink = { tone: ['#FFF1D2', '#FFF1D2'], accent: ['#FFC65E', '#FFC65E'], night: 1 };
  const places = cams.map((c, k) => ({ cam: () => c, note: { ...WORDS[k], ...ink }, night: 1 }));
  const walk = createWalk(ctx, el, sec, places, { doors: [true, true], set: 'shop' });

  // the dark corner behind the words of each stop. It rides with them
  const dim = phone ? null : kit.keep(texture(gloom()));
  if (dim) dim.colorSpace = NoColorSpace;
  const dusk = walk.notes.map((note) => {
    if (!note) return null;
    const m = new Mesh(kit.flat, kit.keep(mats.paper(dim, { side: -1, blended: true, mask: true, tint: '#1C0A03', opacity: 0, depthTest: false })));
    m.renderOrder = 2.6; m.frustumCulled = false; note.group.add(m);
    return m;
  });

  const age = [0, 0, 0, 0], go = [false, false, false, false];      // for each stop: seconds into its arrival, and has it begun
  const [, twenty] = page.rows[0].cells, claude = page.plans[0];
  const shop = kit.group();
  const rail = createRail(ctx, kit, touch, page.rows);
  kit.counter(shop);
  const till = createTill(ctx, kit, touch, { price: twenty[0], every: page.flat, from: rail.first, ask: page.job });
  const again = () => { age[2] = 0.3; };
  const scales = createScales(ctx, kit, touch, { price: claude.price, every: claude.every, label: page.others, cam: cams[2], again });
  const tins = createTins(ctx, kit, touch, page.plans);

  // an arrival starts a little before its stop, plays out while you are there, and is over when you come from below (all but the
  // last: the tins are the first thing you see then)
  function arrive(f, u, dt) {
    for (let k = 0; k < 4; k++) {
      go[k] = k ? f > FROM[k] : u > 0.2;
      if (!go[k]) age[k] = ctx.reduced ? 0 : Math.max(0, Math.min(age[k], CAP[k]) - dt * BACK[k]);
      else if (ctx.reduced || (f > k + 0.45 && k < 3)) age[k] = Math.max(age[k], 40);
      else age[k] += dt;
    }
  }
  // the lamp of the shop follows you (and at the end it stands with the best tin: tins.js)
  function light(f) {
    const j = Math.min(2, Math.floor(f)), glow = studio.glow;
    glow.cap = 1; glow.color.set('#FFC88C'); glow.pos.lerpVectors(LAMP[j], LAMP[j + 1], smooth(f - j));
    glow.radius = lerp(REACH[j], REACH[j + 1], smooth(f - j)); glow.amount = 0.95;
  }
  function shade() {
    for (let k = 0; k < dusk.length; k++) {
      const m = dusk[k], note = walk.notes[k], c = CORNER[k];
      if (!m || !note.H) continue;
      m.position.set((c[0] - WORDS[k].x) * note.W, -(c[1] - WORDS[k].y) * note.H, -0.3); m.scale.set(c[2] * note.W, c[3] * note.H, 1);
      m.material.uniforms.uOpacity.value = c[4] * note.k;
    }
  }

  return {
    stops: walk.stops,
    enter() { if (sec.u > walk.at[0] + 0.3) age[0] = 99; },
    update(t, dt, u) {
      walk.update(u);
      const { f, i } = walk, time = ctx.time, now = Math.min(dt, 0.05);
      // on a phone the first stop's words need the floor: the counter waits under it, with the till on top. In a wide window the
      // till would still be in the picture at the scales, so it goes down behind the counter before that
      const rise = phone ? -(TOP + 4.2) * (1 - smooth(span(f, 0.12, 0.5))) : 0, sunk = rise - 4.2 * smooth(span(f, 1.8, 1.97));
      kit.all.visible = true; shop.position.y = rise; till.group.position.y = sunk;
      for (const tw of row.towers) tw.show = 0;
      arrive(f, u, now); light(f);
      rail.update(f, age[0], i === 0, time);
      till.update(f, i === 1, now, time, sunk);
      scales.update(f, age[2], i === 2, now, time);
      tins.update(f, age[3], go[3], i === 3, now, time);
      kit.sway(now, time); shade(); touch.update(dt);
    },
    leave() { walk.leave(); touch.leave(); till.reset(); scales.quiet(); tins.shut(); age.fill(0); kit.all.visible = false; },
    dispose() { walk.dispose(); touch.dispose(); for (const part of [rail, till, scales, tins, kit]) part.dispose(); },
  };
}
