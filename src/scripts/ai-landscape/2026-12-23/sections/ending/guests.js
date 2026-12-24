// The five guests. They hop down from their stacks and sit at the table, one at a time steps up onto it, and on the way to
// the evening they go home. Their stacks answer: the one that is forward, or whose evening it is, lights up floor by floor.
import { Mesh, SphereGeometry, Vector3 } from 'three';
import { clamp01, damp, easeIO, lerp, smooth, span } from '../../core/clock.js';
import { world } from '../../worlds/index.js';
import { createBin } from './paint.js';
import { GUEST, SEAT, seatAt, T } from './plan.js';

export function createGuests(ctx, room) {
  const bin = createBin(ctx), { keep } = bin;
  const list = ctx.data.order.map((id, i) => {
    const plan = GUEST[id], cfg = world(id), size = cfg.character.size;
    const g = {
      i, x: seatAt(i), dx: plan.dx || 0, y: plan.y, w: size * plan.k, top: size * 1.6,      // top: its width on its stack
      tower: ctx.row.tower(id), foot: new Vector3(), orb: null, prop: null, ratio: 0, blink: 2,
      sit: 0, out: 0, o: 0,           // 0 to 1: down at the table, up on it, and the same step eased
      run: 0,                         // 0 to 1: how far its scroll is rolled out (scrolls.js)
      lit: 0,                         // 0 to 1: its stack is lit
      eve: 0, level: 0,               // 0 to 1: by the evening's light, and the floor that light is at, or was when it left
      has: false, first: true,        // its thing is on the table, and it is being made right now (things.js)
    };
    if (cfg.character.kind === 'orb3d') {
      g.orb = new Mesh(keep(new SphereGeometry(0.5, 48, 32)), keep(ctx.mats.orb()));
      g.orb.renderOrder = 7; room.add(g.orb);
    } else g.prop = ctx.house.prop(cfg.art.hero, { w: g.w, pivot: plan.pivot, order: 7 });
    g.shade = bin.soft({ flat: true, order: 4.5 }); room.add(g.shade);
    return g;
  });

  // where it stands, how large, and drawn there. hover: 0 to 1, the mouse is on it. lamp: 1 when the evening light is on its stack
  function draw(g, now, hover, lamp) {
    const { i, o, foot, tower: tw } = g, { f, still, time } = now;
    const back = easeIO(smooth(span(f, 0.1 + i * 0.075, 0.6 + i * 0.075))), s = easeIO(g.sit), down = s * (1 - back);
    const arc = Math.sin(Math.PI * s) * (back > 0 ? 0 : 1) + Math.sin(Math.PI * back);
    const joy = lamp && !still ? 0.34 * Math.abs(Math.sin(Math.PI * clamp01(now.inside / 0.55))) : 0;
    const side = i === 4 ? -1.02 : -0.85;                      // it steps up beside its thing, not in front of it
    foot.x = lerp(tw.x + tw.shift, g.x + lerp(g.dx, side, o), down);
    foot.y = lerp(tw.height, lerp(g.y, T.top + 0.014, o), down) + 1.5 * arc + 0.62 * Math.sin(Math.PI * o) + 0.2 * hover * (1 - o) + joy * back;
    foot.z = lerp(0.2, lerp(SEAT, 8.5, o), down);
    const w = lerp(g.top, g.w * (1 + 0.08 * o), down);
    // it gathers itself before a hop and gives a little when it lands
    const flying = Math.min(1, arc + Math.sin(Math.PI * o) + joy), squash = still ? 1 : 1 + 0.09 * flying + Math.sin(time * 2.5 + i) * 0.012;
    if (g.orb) {
      const m = g.orb, u = m.material.uniforms, wide = w / Math.sqrt(squash);
      m.scale.set(wide, w * squash, wide); m.position.copy(foot); m.position.y += (w * squash) / 2; m.lookAt(ctx.camera.position);
      g.blink -= now.dt; if (g.blink < -0.13) g.blink = 2.4 + ((ctx.time * 7.3) % 3);
      u.uBlink.value = g.blink < 0 && !still ? 0.08 : 1;
      u.uLook.value.set(ctx.input.x * 0.36, -ctx.input.y * 0.24 + 0.02, 1).normalize();
    } else if (g.prop.ok) {
      const p = g.prop;
      if (!g.ratio) g.ratio = p.ratio;
      p.show = 1; p.x = foot.x; p.y = foot.y; p.z = foot.z; p.w = w / Math.sqrt(squash); p.ratio = g.ratio * Math.pow(squash, 1.5);
      p.turn = still ? 0 : 0.05 * hover * Math.sin(time * 7) - ctx.input.x * 0.05 + (o > 0.98 ? 0.035 * Math.sin(time * 3.1) : 0);
      p.mesh.material.uniforms.uTint.value.setScalar(1 - 0.34 * now.lamp * (1 - g.lit));
    }
    g.shade.position.set(foot.x, T.top + 0.02, foot.z + 0.1); g.shade.scale.set(w * 1.15, w * 0.4, 1);
    g.shade.material.uniforms.uOpacity.value = 0.5 * smooth(span(g.out, 0.72, 1)) * down;
  }

  // its stack comes a little apart and lights up: by day all of it, from the top down, in the evening the floor the light is at
  function light(g, now, to, lamp, near) {
    const tw = g.tower, { bye, level } = now;
    g.lit = now.still ? Math.max(to, lamp) : damp(g.lit, Math.max(to, lamp), 3.2, now.dt);
    // (the evening's light fades where it was: it does not go out in one frame)
    g.eve = now.still ? lamp : damp(g.eve, lamp, 3.2, now.dt); if (lamp) g.level = level;
    tw.open = lerp(0.5, 0.2, bye) * smooth(g.lit);
    tw.dim = (1 - g.lit) * lerp(0.1 * near, 0.26 * now.lamp, bye);
    for (let k = 0; k < 9; k++) {
      const day = g.lit * (0.32 + 0.5 * Math.max(0, 1 - Math.abs(now.age * 7 - 2 - k) / 2.2));
      const eve = g.eve * (0.3 * clamp01(g.level - k + 1) + 0.55 * Math.max(0, 1 - Math.abs(g.level - k) / 1.15));
      tw.floors[k].lit = lerp(day, eve, bye);
    }
  }

  return {
    list,
    enter() { for (const g of list) { g.sit = g.out = g.lit = g.eve = g.run = 0; g.has = false; g.first = true; } },
    // near: 0 to 1, the camera leans to the one that is forward
    update(now, spots, near) {
      const { f, still, dt, pick, age } = now;
      for (const g of list) {
        const { i, tower: tw } = g, lamp = now.bright === i ? 1 : 0, to = pick === i && (age > 0.18 || still) ? 1 : 0;
        tw.char.show = 0; tw.lid.show = f > 0.62 ? 1 : 0;      // no plates behind the guests, and none left over from the room before
        if (now.u < 0.35) tw.lid.k = 0;
        g.sit = still ? 1 : clamp01((now.came - 0.1 - i * 0.17) / 0.8);
        g.out = still ? to : clamp01(g.out + (to ? dt / 0.62 : -dt / 0.55));
        g.o = easeIO(g.out) * (1 - smooth(span(f, 0, 0.12)));
        if ((pick === i && now.e > 0) || now.all) g.has = true;
        draw(g, now, spots[i].hover, lamp);
        light(g, now, to, lamp, near);
      }
    },
    dispose() { for (const g of list) if (g.prop) g.prop.drop(); bin.dispose(); },
  };
}
