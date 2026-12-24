// Stop 4: a tea tin for each plan he pays for, with its tag. The light goes to whichever is best this week: that tin glows, and
// its figure grows up out of it with the lid on its head.
import { Group, Mesh, PlaneGeometry, Vector3 } from 'three';
import { backOut, clamp01, lerp, smooth, span } from '../../core/clock.js';
import { art } from '../../worlds/_default.js';
import { world } from '../../worlds/index.js';
import { boards, drawer, lip, texture, tinParts } from './paint.js';
import { TOP } from './kit.js';

const COLOR = { anthropic: [228, 130, 92], openai: [255, 240, 206], google: [92, 140, 214], meta: [60, 110, 200], xai: [74, 72, 80] };
const W = 2.6, STEP = 3.3;                           // how wide a tin is, and how high the phone's back row stands
// where they stand: side by side on the counter, and on a phone two of them on a small chest behind the other two
const ROW = [[-1.5, 0, 0.1], [1.15, 0, -0.35], [3.8, 0, 0.1], [6.5, 0, -0.35]];
const TWO_ROWS = [[0.95, 0, 0.45], [3.65, 0, 0.35], [0.95, STEP, -1.55], [3.65, STEP, -1.6]];
const TURNS = [0, 2, 1, 3];                          // the order the light goes in: never straight from one Claude tin to the other
const high = (px) => ((286.75 - px) * W) / 283;      // how high over its foot a row of the tin's picture stands

// the small chest of drawers behind the front row
function chest(kit, tins) {
  const w = 5.9, x = 2.3;
  kit.slab(tins, drawer(), w, STEP - 0.2, w / 1.24, 4, x, TOP + (STEP - 0.2) / 2, -0.75);
  kit.slab(tins, lip(), w + 0.2, 0.22, 0.4, 1, x, TOP + STEP - 0.1, -0.7);
  kit.slab(tins, boards(), w + 0.2, 1.9, 0.4, 0.6, x, TOP + STEP, -1.65).rotation.x = -Math.PI / 2;
  kit.contact(tins, x, TOP + 0.013, -0.6, w * 1.35, 1.6, 0.9);
}

// plans: [{ id, name, price, every }]
export function createTins(ctx, kit, touch, plans) {
  const { phone, reduced, textures } = ctx, idle = reduced ? 0 : 1, tins = kit.group();
  const geo = kit.keep(new PlaneGeometry(1, 1).translate(0, 0.425, 0)), drawn = {}, v = new Vector3();
  // the pictures of a tin, drawn once for each color
  const pictures = (id) => (drawn[id] ||= textures.load(art('house', 'shop-4'))
    .then((t) => (t && !kit.gone ? tinParts(textures.picture(t), COLOR[id]).map((c) => kit.keep(texture(c))) : null)));

  const mine = plans.map(({ id, name, price, every }, k) => {
    const [x, up, z] = (phone ? TWO_ROWS : ROW)[k], y = TOP + up, o = 5 + k * 0.1;
    const g = new Group(), lid = new Group();
    // back to front: its inside, its body, its lid
    const parts = [0, 0.04, 0.06].map((d) => {
      const m = new Mesh(geo, kit.keep(ctx.mats.paper(null, { side: -1, blended: true })));
      m.scale.set(W, (W * 620) / 566, 1); m.renderOrder = o + d; m.visible = false;
      return m;
    });
    lid.position.y = high(80); parts[2].position.y = -high(80); lid.add(parts[2]);
    g.add(parts[0], parts[1], lid); tins.add(g);
    pictures(id).then((maps) => { if (maps && !kit.gone) maps.forEach((map, i) => { parts[i].material.uniforms.uMap.value = map; parts[i].visible = true; }); });
    const tag = kit.tag(tins, 0.49 * W, o + 0.07, { swing: 0.5 });
    kit.paint(tag, { id, big: price, name: every });
    // each tin has a figure of its own, so one can close while the other of the same company opens
    const fig = ctx.house.prop(world(id).art.hero, { w: 1.5, pivot: [0.5, 1], order: o + 0.02 });
    // on: how open it is. land: how far it has come down
    const s = { id, x, y, z, g, lid, parts, tag, fig, shade: kit.contact(tins, x, y + 0.014, z + 0.12, 3.4, 1.5, 0.85), on: 0, land: 0, at: new Vector3(x, y + 1.4, z) };
    const twins = plans.filter((p) => p.id === id), which = twins.length > 1 ? ['first ', 'second ', 'third '][twins.indexOf(plans[k])] : '';
    const label = `Open the ${which}${name} tin, ${price} ${every}`;
    s.spot = touch.spot({ at: () => s.at, w: 2.2, h: 2.7, label, tap() { pick(k, 6); kit.press(tag, 3); } });
    return s;
  });
  if (phone) chest(kit, tins);

  // one light, and it walks from tin to tin: a bloom behind the best one and a pool on the wood under it
  const bloom = kit.light(tins, 9.5, 9.5, 4.4), pool = kit.light(tins, 5.6, 3.1, 1.5); pool.rotation.x = -Math.PI / 2;
  const best = { p: new Vector3(mine[0].x, TOP, 0.1), lit: 0, i: 0, n: 0, wait: 3 };

  // which tin is the best one now, for how many seconds
  function pick(k, wait) { best.i = k; best.n = TURNS.indexOf(k); best.wait = wait; }
  // it changes by itself, and under a mouse it stays. A tin that was pressed before the light came up opens with it
  function choose(age, on, dt, time) {
    if (on) { best.wait -= dt; if (best.wait < 0 && !reduced) pick(TURNS[(best.n + 1) % 4], 3); } else if (age < 0.4) pick(0, 3);
    for (let k = 0; k < mine.length; k++) if (on && mine[k].spot.hover > 0.5) { if (best.i !== k) pick(k, 5); else best.wait = Math.max(best.wait, 2); }
    const to = mine[best.i], p = best.p;
    best.lit += ((on ? 1 : 0) - best.lit) * (reduced ? 1 : 1 - Math.exp(-4 * dt));
    if (to) p.lerp(v.set(to.x, to.y, to.z), reduced ? 1 : 1 - Math.exp(-6 * dt));
    const flick = best.lit * (reduced ? 1 : 0.94 + 0.06 * Math.sin(time * 2.3)), up = clamp01((p.y - TOP) / STEP);
    bloom.position.set(p.x, p.y + 2.4, p.z - (phone ? 0.42 : 0.75)); bloom.quaternion.copy(ctx.camera.quaternion); bloom.material.opacity = 0.95 * flick;
    pool.position.set(p.x, p.y + 0.02, p.z + lerp(0.3, 0.05, up)); pool.scale.y = lerp(3.1, 1.3, up); pool.material.opacity = 0.7 * flick;
  }

  // all closed and dark, for when nobody sees them: the next arrival starts afresh
  function shut() { best.lit = 0; for (const s of mine) s.on = s.land = 0; }

  return {
    shut,
    // age: seconds since the tins began to come down, once `go` says so. here: you stand at this stop
    update(f, age, go, here, dt, time) {
      tins.visible = f > 2.02;
      if (!tins.visible) { shut(); return; }
      const on = age > 1.5 && go, glow = ctx.studio.glow, near = smooth(span(f, 2.5, 3));
      choose(age, on, dt, time);
      for (let k = 0; k < mine.length; k++) {
        const s = mine[k], t = s.tag, was = s.land, fall = reduced ? +go : clamp01((age - 0.1 - k * 0.16) / 0.36);
        s.land = fall;
        if (fall === 1 && was < 1) t.v += k % 2 ? 1.8 : -1.8;
        s.on += ((on && best.i === k ? 1 : 0) - s.on) * (reduced ? 1 : 1 - Math.exp(-6 * dt));
        const lit = s.on, y = s.y + 6 * (1 - fall * fall) + 0.14 * Math.sin(Math.PI * clamp01(lit)) * (best.i === k ? 1 : 0);
        const tint = 0.9 - 0.18 * best.lit + (s.id === 'openai' ? 0.4 : 0.68) * lit;
        s.g.visible = fall > 0; s.g.position.set(s.x, y, s.z); s.g.quaternion.copy(ctx.camera.quaternion);
        for (const m of s.parts) m.material.uniforms.uTint.value.setScalar(tint);
        s.shade.visible = fall > 0.02; s.shade.material.uniforms.uOpacity.value = 0.85 * fall * fall;
        t.g.position.set(s.x, y + high(105), s.z + 0.1); t.g.quaternion.copy(ctx.camera.quaternion); t.g.visible = fall > 0;
        t.base = 0.98 - 0.18 * best.lit; t.lit = lit * 1.5 + 0.7 * t.touched;
        s.spot.on = here && fall === 1;
        // its figure grows up out of the tin and lifts the lid on its head
        const p = s.fig, out = backOut(clamp01(lit), 1.3), size = lerp(0.6, 1.62, out);
        const foot = lerp(0.4, 1.12, out) + (reduced ? 0 : 0.05 * lit * Math.sin(time * 2.2)), lift = Math.max(0, foot + size * p.ratio - high(76));
        s.lid.position.y = high(80) + lift; s.lid.rotation.z = -0.13 * smooth(lift) + (reduced ? 0 : 0.025 * lit * Math.sin(time * 1.7 + 1));
        p.show = lit > 0.02 ? 1 : 0; p.w = size; p.x = s.x; p.z = s.z; p.y = y + foot; p.turn = 0.05 * idle * Math.sin(time * 1.7) * lit;
        p.mesh.material.uniforms.uTint.value.setScalar(lerp(0.8, 1.35, lit));
      }
      // the lamp of the shop walks with that light
      glow.pos.lerp(v.set(best.p.x, best.p.y + 2.7, 3.4), near * smooth(age - 1.4));
      glow.radius = lerp(glow.radius, 5.4, near * smooth(age - 1.2)); glow.amount += 0.1 * near;
    },
    dispose() { for (const s of mine) s.fig.drop(); },
  };
}
