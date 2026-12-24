// Stop 1: the hook rail. A price tag for each company drops onto its painted hook, its figure pops up on top of the rail, and
// a paper lantern lights the corner.
import { Vector3 } from 'three';
import { backOut, clamp01 } from '../../core/clock.js';
import { art } from '../../worlds/_default.js';
import { world } from '../../worlds/index.js';
import { lanternFace } from './paint.js';

// the painted hooks we use, the one left over, and the heights of the rail and its hooks, in shares of the set's picture
const HOOKS = [0.1298, 0.1956, 0.2608, 0.3266, 0.3923], SPARE = 0.0646, RAIL = 0.1755, HOOK = 0.2285;

// rows: [{ id, name, cells: [[price, plan] × 3] }], one for each company
export function createRail(ctx, kit, touch, rows) {
  const { house, phone, textures } = ctx, idle = ctx.reduced ? 0 : 1;
  const rail = kit.group(), hook = [], sits = [];

  const priced = rows.map((r, k) => {
    const p = house.place('shop', HOOKS[k], HOOK, 0.42, new Vector3());
    hook.push(p); sits.push(house.place('shop', HOOKS[k], RAIL, 0.5, new Vector3()));
    const t = kit.tag(rail, 2.62, 6 + k * 0.01, { shadow: 0.36 });
    t.g.position.copy(p); t.g.rotation.y = -(HOOKS[k] - 0.5); t.base = 1.2;
    kit.paint(t, { id: r.id, big: r.cells[1][0], name: r.cells[1][1], low: r.cells[0][0], high: r.cells[2][0], plain: phone });
    t.at = new Vector3(p.x, p.y - 2.4, p.z);
    const label = `Take a closer look at ${r.name}: ${r.cells.map((c) => c.filter(Boolean).join(' ')).join(', ')}`;
    t.spot = touch.spot({ at: () => t.at, w: 2.3, h: 3.4, label, tap() { kit.press(t, t.a > 0 ? -3.2 : 3.2); } });
    return t;
  });
  const figs = ctx.data.order.map((id) => house.prop(world(id).art.hero, { w: 1.5, pivot: [0.5, 1], order: 6.5 }));

  // the sixth hook holds the lamp of this corner. On a phone that hook is out of the picture: two lanterns hang low from the
  // rail, in front of the bare wall. [where along the picture, how wide, how tall its picture is]
  const lamps = (phone ? [[0.1627, 3.3, 1890], [0.3595, 2.6, 1980]] : [[SPARE, 2.45, 980]]).map(([x, w, tall]) => {
    const at = house.place('shop', x, HOOK, phone ? 0.3 : 0.5, new Vector3()), low = (tall - 420) * (w / 674);
    const t = kit.tag(rail, w, 5.8, { swing: 0.8 }), shine = kit.light(rail, w * 4.9, w * 4.9, 2.8, true);
    t.base = 1.12; t.m.material.uniforms.uSelf.value = 1;
    t.g.position.copy(at); t.g.rotation.y = -(x - 0.5); shine.position.set(at.x, at.y - low, at.z);
    Promise.all([kit.wood, textures.load(art('house', 'lanterns-1'))]).then(([b, l]) => {
      if (!kit.gone && b && l) kit.dress(t, lanternFace(textures.picture(b), textures.picture(l), tall));
    });
    return { t, shine };
  });

  return {
    first: hook[0],
    // age: seconds since you came to this stop. here: you stand at it
    update(f, age, here, time) {
      rail.visible = f < 1.6;
      if (rail.visible) {
        const k = clamp01(age / 0.7) * (ctx.reduced ? 1 : 0.95 + 0.05 * Math.sin(time * 2.1));
        for (const l of lamps) { l.shine.quaternion.copy(ctx.camera.quaternion); l.shine.material.opacity = 0.62 * k; l.t.lit = 0.5 * k; }
      }
      // the tags drop onto the hooks one by one, swing out together, and a light runs along them once
      for (let k = 0; k < priced.length; k++) {
        const t = priced[k], s = age - 0.15 - k * 0.14, fall = clamp01(s / 0.34), was = t.land || 0, since = age - 1.6 - k * 0.2;
        const over = t.spot.hover > 0.3, h = Math.max(t.spot.hover, t.touched);
        t.land = fall; t.k = s > 0 ? 1 : 0; t.g.visible = s > 0;
        if (fall === 1 && was < 1 && age < 30) t.v += 0.85;
        t.g.position.copy(hook[k]); t.g.position.y += 5.4 * (1 - fall * fall);
        if (over && !t.near) t.v += 1.7;
        t.near = over;
        t.lit = Math.max(h, since > 0 ? 0.42 * Math.exp(-3.2 * since) : 0); t.out = h * 0.7;
        t.spot.on = here && s > 0.4;
        if (f >= 1.6) continue;
        // its figure, after it
        const p = figs[k], pop = clamp01((age - 0.85 - k * 0.12) / 0.42), at = sits[k];
        p.show = pop > 0 ? 1 : 0; p.w = 1.55 * (0.4 + 0.6 * backOut(pop, 1.6));
        p.x = at.x; p.z = at.z; p.y = at.y - 0.2 + 0.5 * Math.sin(Math.PI * pop) + 0.12 * h;
        p.turn = 0.06 * idle * Math.sin(time * 0.9 + k * 2) + t.a * 0.35;
        p.mesh.material.uniforms.uTint.value.setScalar(1.15 + 0.35 * h);
      }
    },
    dispose() { for (const p of figs) p.drop(); },
  };
}
