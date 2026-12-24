// The evening. Two lanterns at the ends of the table come on, and in an upright window more of them stand along the way to
// it. One stack at a time is lit: a glow behind it, and a spark that goes down its floors. The ways out lie on the table.
import { Float32BufferAttribute, Mesh, PlaneGeometry, Shape, ShapeGeometry, Vector2, Vector3 } from 'three';
import { clamp01, damp, lerp, smooth, span } from '../../core/clock.js';
import { $$ } from '../../core/dom.js';
import { createBin, lightsEnd } from './paint.js';
import { INK, RED } from './plan.js';
import { onFront, SLIP, write } from './scrolls.js';

// where the lanterns stand, x and z: the two at the table, then those along the way, nearer and nearer
const SIDES = [[-8.75, 8.2], [8.75, 8.2]];
const WAY = { phone: [[4.7, 27], [-5.3, 41], [2.8, 57]], window: [[-5.3, 41], [-1.4, 52]] };
// the outline of the lantern in the picture of the one that floats on the pond (718 by 730), and the point it stands on
const CUT = [
  [155, 165], [188, 144], [237, 104], [276, 104], [317, 132], [320, 88], [350, 45], [398, 32], [448, 58], [476, 128],
  [534, 104], [596, 124], [596, 168], [570, 200], [568, 464], [580, 470], [578, 500], [506, 562], [500, 592], [462, 592],
  [462, 566], [224, 566], [224, 586], [186, 586], [182, 560], [173, 536], [188, 520], [188, 206], [157, 202],
], WIDE = 718, HIGH = 730, STAND = [380, 588];

export function createEvening(ctx, el, room, guests, views) {
  const { house, studio, phone } = ctx, bin = createBin(ctx), { keep } = bin;
  const v = new Vector3(), v2 = new Vector3();

  // ---- the lanterns, each with a halo behind it and a pool of light on the floor
  const lanternShape = () => {
    const geo = new ShapeGeometry(new Shape(CUT.map(([x, y]) => new Vector2(x / WIDE, 1 - y / HIGH)))), at = geo.attributes.position, uv = [];
    for (let k = 0; k < at.count; k++) uv.push(at.getX(k), at.getY(k));
    geo.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    return geo.translate(-STAND[0] / WIDE, -(1 - STAND[1] / HIGH), 0);
  };
  const lamps = [...SIDES, ...WAY[phone ? 'phone' : 'window']].map(([x, z], k) => {
    const p = house.prop('pond-3', { w: 3.1, order: 7 + k * 0.1 }), far = k > 1;
    p.y = 0.02; p.z = z;
    p.mesh.geometry.dispose(); p.mesh.geometry = lanternShape(); p.mesh.material.uniforms.uSelf.value = 1;
    // the halo of one that stands alone on the way is not cut off by the floor, or a line would run across its light
    const halo = bin.soft({ tint: '#FFB04E', self: true, order: 6.4 + k * 0.1, depthTest: !far });
    const pool = bin.soft({ tint: '#FFB65C', self: true, order: -6.4, flat: true });
    halo.scale.set(9, 7.5, 1); halo.position.set(x, 1.1, z - 0.1);
    pool.scale.set(far ? 11 : 8, far ? 15 : 6.5, 1); pool.position.set(x, 0.03, z + 0.4);
    room.add(halo, pool);
    return { p, halo, pool, x, z, k, far, away: false };
  });

  // in an upright window the lamplight runs out softly toward the words, not at an edge
  const dark = { side: 0, blended: true, mask: true, self: true, tint: '#4B332C', opacity: 0 };
  const dusk = new Mesh(keep(new PlaneGeometry(160, 1)), keep(ctx.mats.paper(keep(lightsEnd()), dark)));
  dusk.rotation.x = -Math.PI / 2; dusk.renderOrder = -6.7; dusk.visible = false; room.add(dusk);

  // ---- the light on one stack: a glow behind each, so that one fades while the next comes up, and the spark
  const auras = guests.map((g, i) => { const m = bin.soft({ tint: '#FFB352', self: true, order: -1 - i * 0.01 }); m.scale.set(8.4, 7.6, 1); room.add(m); return m; });
  const spark = bin.soft({ tint: '#FFF0BE', self: true, order: 6.9 }); spark.scale.setScalar(1.05); room.add(spark);
  let lampX = 0;

  // ---- the ways out, on slips of paper on the table's front, with the real links laid over them. In an upright window the
  // table is too small for that, and the links are slips of their own at the foot of it (12-ending.astro)
  const ways = phone ? [] : $$('.ail-ways a', el).map((a) => {
    const w = { ...write(ctx, a.textContent, 'tag', a.matches('.ail-ways__home') ? 0.044 : 0.026, onFront(0, 0.74), { ...SLIP, tone: [INK] }), a, over: false, hover: 0, box: [0, 0, 0, 0] };
    const on = () => { w.over = true; }, off = () => { w.over = false; };
    w.hears = [['pointerenter', on], ['focus', on], ['pointerleave', off], ['blur', off]];
    for (const [e, f] of w.hears) a.addEventListener(e, f);
    w.note.hang(() => views.door);
    return w;
  });
  const wipe = (w) => { w.box.fill(0); w.a.removeAttribute('style'); };
  function lay(w) {
    const l = w.note.lines[0], a = l.w * w.note.H * 0.5 + 0.04, b = l.h * w.note.H * 0.62, { box, at } = w;
    const p = ctx.labels.project(v2.set(at.x - a, at.y + b, at.z)), x = p.x, y = p.y;
    const q = ctx.labels.project(v2.set(at.x + a, at.y - b, at.z)), wide = q.x - x, high = q.y - y;
    if (Math.abs(x - box[0]) + Math.abs(y - box[1]) + Math.abs(wide - box[2]) + Math.abs(high - box[3]) <= 0.8) return;
    box[0] = x; box[1] = y; box[2] = wide; box[3] = high;
    const s = w.a.style;
    s.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; s.width = `${wide.toFixed(1)}px`; s.height = `${high.toFixed(1)}px`;
  }

  function shine(l, now, night) {
    const { still, time, f } = now, { k, far, p, halo, pool } = l;
    const flick = still ? 1 : 1 + 0.035 * Math.sin(time * 3.3 + k * 2) + 0.02 * Math.sin(time * 7.7 + k * 3);
    const on = smooth(span(night, 0.25 + k * 0.1, 0.8 + k * 0.05));
    // by day the two stand just outside the picture, farther where the camera goes to the ends of the table or the window is very wide.
    // The ones along the way wait until the camera has passed them
    const x = far ? l.x : l.x * lerp(1.27 + 0.3 * views.tight + 0.8 * Math.max(0, views.shape() - 2.1), 1, smooth(span(f, 0.05, 0.6)));
    const passed = far && views.tall && !l.away ? smooth((ctx.camera.position.z - l.z - 10) / 16) : 0;
    const there = far ? passed * (phone ? 1 : smooth(span(f, 0.3, 0.8))) : 1;
    p.show = there; p.x = halo.position.x = pool.position.x = x;
    halo.visible = pool.visible = there * on > 0.005;
    p.mesh.material.uniforms.uTint.value.setRGB(lerp(0.62, 1.04, on), lerp(0.58, 1.02, on), lerp(0.52, 1.0, on));
    halo.quaternion.copy(ctx.camera.quaternion);
    halo.material.uniforms.uOpacity.value = 0.3 * on * flick * there;
    pool.material.uniforms.uOpacity.value = (far ? 0.5 : 0.34) * on * flick * there;
  }

  return {
    fit() {
      // a tablet shows less floor at its foot: the second on the way stands farther in, and the last would be cut off under the links
      // A short phone has its words where the two nearest would stand
      const short = phone && !views.tablet && views.shape() > 0.52;
      if (phone) { lamps[3].x = views.tablet ? -4.2 : -5.3; lamps[3].away = short; lamps[4].away = short || views.tablet; }
      // the dark is whole (43 percent along the sheet) where a phone's words begin
      const long = phone ? Math.min(104, Math.max(24, (views.floorAt(0.72) - 14) / 0.43)) : 104;
      dusk.scale.y = long; dusk.position.set(0, 0.012, 14 + long / 2);
      if (views.tall) { for (const w of ways) wipe(w); return; }
      const gap = 0.6, wide = (w) => w.note.lines[0].w * w.note.H;
      for (const w of ways) w.note.set(w.rows(Math.min(1, views.shape() / 1.18)));
      let x = -(ways.reduce((a, w) => a + wide(w), 0) + gap * (ways.length - 1)) / 2;
      for (const w of ways) { w.at.x = x + wide(w) / 2; x += wide(w) + gap; w.note.hang(); }
    },
    update(now) {
      const { still, dt, level } = now, night = house.night;
      for (const l of lamps) shine(l, now, night);
      const d = views.tall ? smooth(span(night, 0.35, 0.9)) : 0;
      dusk.material.uniforms.uOpacity.value = d; dusk.visible = d > 0.005;

      // the lamplight leans to the stack whose turn it is, a glow stands behind it and the spark goes down its floors
      const g = guests[Math.max(0, now.bright)], tw = g.tower, k = now.lamp * g.lit;
      lampX = still ? tw.x : damp(lampX, now.bright < 0 ? 0 : tw.x, 3, dt);
      studio.glow.amount = 1; studio.glow.radius = 7.5; studio.glow.cap = 0.62; studio.glow.color.set('#FFB765');
      studio.glow.pos.set(0.55 * lampX * now.lamp, 4.4, 7.2);
      for (let i = 0; i < auras.length; i++) {
        const a = auras[i], o = now.lamp * guests[i].eve;
        a.visible = o > 0.01; a.position.set(guests[i].tower.x, 2.3, -1.6); a.material.uniforms.uOpacity.value = 0.6 * o;
      }
      spark.visible = k > 0.01;
      spark.position.set(tw.x - 1.08, lerp(tw.height, 0, clamp01((level + 0.5) / 9)), 1.42); spark.quaternion.copy(ctx.camera.quaternion);
      spark.material.uniforms.uOpacity.value = k * smooth(span(level, -0.6, 0)) * (1 - smooth(span(level, 7.4, 8.4)));

      for (const w of ways) {
        w.note.on = now.home === 1 && !views.tall;
        if (!w.note.group.visible) continue;
        w.hover += ((w.over ? 1 : 0) - w.hover) * (still ? 1 : 1 - Math.exp(-12 * dt));
        w.note.spec.tone[0] = w.hover > 0.5 ? RED : INK;
        v.copy(w.at); v.y += 0.03 * w.hover; w.note.move(v);
        if (!views.tall) lay(w);                               // (still fading as the window turns upright: there the links stand by themselves)
      }
    },
    leave() { for (const w of ways) w.note.on = false; },
    dispose() {
      for (const w of ways) { w.note.drop(); wipe(w); for (const [e, f] of w.hears) w.a.removeEventListener(e, f); }
      for (const l of lamps) l.p.drop();
      bin.dispose();
    },
  };
}
