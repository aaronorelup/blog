// What each guest is good for, as a thing it puts on the table: a castle, a kite that is another one every time you say
// something, a lamp that comes on, a present, a team of robots. Large beside it when it steps forward, then small at its
// place. The first time each arrives in its own way, and again when you touch the one that stands there.
import { Vector3 } from 'three';
import { backOut, clamp01, easeOut, lerp, smooth, span } from '../../core/clock.js';
import { createBin } from './paint.js';
import { T } from './plan.js';

const FAR = 9.05, NEAR = 8.45;                    // how far front a thing stands: small at the table's edge, large beside its guest
const TURN = 0.62;                                // seconds a kite stays before it is another one
const KNOTS = 15;

export function createThings(ctx, room, guests) {
  const bin = createBin(ctx);
  const stand = (name, w, { order = 7.3, pivot = [0.5, 0.965], small = 0.5 } = {}) => ({ p: ctx.house.prop(name, { w, pivot, order }), w, small, ratio: 0 });
  const castle = stand('built-1', 2.1, { small: 0.38 }), bulb = stand('hearb-2', 1.12, { small: 0.6 }), gift = stand('errand-4', 1.4);
  const kites = [1, 2, 3, 4].map((n) => stand(`kite-${n}`, n === 4 ? 0.98 : 1.0, { pivot: [0.5, n === 4 ? 0.3 : 0.5], small: 0.62 }));
  const robots = [0, 1, 2].map((q) => stand('show-5', 0.8, { order: 7.3 + q * 0.02, small: 0.62 }));
  const all = [castle, ...kites, bulb, gift, ...robots];
  const glow = bin.soft({ tint: '#FFD873', self: true, order: 7.1 }); room.add(glow);
  const string = ctx.createThread({ color: '#8A5A2E', radius: 0.013, max: 16 });
  string.points = Array.from({ length: KNOTS }, () => new Vector3()); string.head = 1;
  let now = null;

  const making = (i) => guests[i].first && now.pick === i;
  const pop = (i, after, takes) => (making(i) ? backOut(clamp01((now.e - after) / takes), 1.5) : 1);
  // Thing `s` of guest `i`: grow, its height, and how far to the right (x), up (y) and front (z) it stands, each from small to large. broad: its width
  function show(s, i, grow, x0, x1, y0, y1, z0 = FAR, z1 = NEAR, broad = 1) {
    const p = s.p, g = guests[i];
    if (!p.ok) return;
    if (!s.ratio) s.ratio = p.ratio;
    const away = 1 - smooth(span(now.f, 0.03 + i * 0.05, 0.25 + i * 0.05)), k = lerp(s.small, 1, g.o) * away;
    if (!g.has || k < 0.02 || grow < 0.02) return;
    p.show = 1; p.x = g.x + lerp(x0, x1, g.o); p.y = T.top + 0.014 + lerp(y0, y1, g.o); p.z = lerp(z0, z1, g.o);
    p.w = s.w * k * Math.max(0.02, broad); p.ratio = (s.ratio * grow) / Math.max(0.02, broad);
  }

  function drawCastle() {
    const k = pop(0, 0, 0.75);
    show(castle, 0, k, 0.58, 0.98, 0, 0, FAR, NEAR, 0.7 + 0.3 * Math.min(1, k));
  }
  // every time you say something it is another one. When it is put down, the last one rests on the table
  function drawKite() {
    const g = guests[1], { e, still, time } = now, on = now.pick === 1 && !still;
    const q = Math.floor((e - 0.5) / TURN), since = e - 0.5 - q * TURN;
    const n = !on ? 4 : Math.min(4, Math.max(0, g.first ? 1 + Math.max(0, q) : q + 1)), k = kites[(3 + n) % 4];
    const turning = on && q >= (g.first ? 1 : 0) && q < 4 && since < 0.3;
    const broad = turning ? Math.max(0.03, Math.abs(Math.cos(Math.PI * (0.5 + since / 0.6)))) : 1;
    const rise = making(1) ? easeOut(clamp01(e / 0.6)) : 1, wob = still ? 0 : Math.sin(time * 2.1);
    show(k, 1, 1, 0.68, 0.95 + 0.06 * wob, 0.42, 0.35 + 1.0 * rise + (still ? 0 : 0.07 * Math.sin(time * 1.4)), FAR, NEAR, broad);
    k.p.turn = lerp(0.34, 0.12 + 0.07 * wob, g.o);
    // its string, from the guest's hand
    const hx = g.foot.x + g.w * 0.4, hy = g.foot.y + g.w * 0.3, kx = k.p.x, ky = k.p.y - 0.45;
    string.show = g.has && k.p.ok ? 0.9 * smooth(span(g.o, 0.7, 1)) * smooth(span(g.first ? e : 1, 0.05, 0.4)) : 0;
    if (string.show) for (let j = 0; j < KNOTS; j++) {
      const s = j / (KNOTS - 1);
      string.points[j].set(lerp(hx, kx, s), lerp(hy, ky, s) - 0.5 * Math.sin(Math.PI * s) * (1 - 0.35 * s), 8.6);
    }
    string.update();
  }
  function drawBulb() {
    const g = guests[2], k = pop(2, 0, 0.6), s = lerp(0.5, 1, g.o) * (1 - smooth(span(now.f, 0.1, 0.3)));
    const warm = (!bulb.p.ok ? 0 : making(2) ? smooth(span(now.e, 0.6, 1.3)) : g.has ? 1 : 0) * (now.still ? 1 : 0.9 + 0.1 * Math.sin(now.time * 3));
    show(bulb, 2, k, 0.64, 0.95, 0, 0, FAR, NEAR, k);
    bulb.p.mesh.material.uniforms.uTint.value.setScalar(0.62 + 0.42 * warm);
    glow.position.set(bulb.p.x, T.top + lerp(0.6, 1.0, g.o), bulb.p.z - 0.04); glow.scale.setScalar(4.4 * s + 0.01);
    glow.material.uniforms.uOpacity.value = 0.75 * warm * s; glow.quaternion.copy(ctx.camera.quaternion);
  }
  // it falls from above and bounces once
  function drawGift() {
    const falls = making(3), k = falls ? clamp01(now.e / 0.55) : 1, drop = 1 - Math.pow(k, 2.2);
    const hop = falls && k === 1 ? 0.3 * Math.abs(Math.sin(clamp01((now.e - 0.55) / 0.4) * Math.PI)) : 0;
    show(gift, 3, 1, 0.6, 0.98, 0, 3.4 * drop + hop);
    gift.p.turn = -0.25 * drop;
  }
  function drawRobots() {
    for (let q = 0; q < 3; q++) {
      const k = pop(4, q * 0.3, 0.5), hop = now.still ? 0 : (now.pick === 4 ? 0.1 : 0.035) * Math.max(0, Math.sin(now.time * 5.2 - q * 1.25));
      show(robots[q], 4, k, 0.62 + q * 0.4, 0.4 + q * 0.54, hop, hop, FAR + (q % 2) * 0.12, 8.3 + (q % 2) * 0.42 + q * 0.05, 0.6 + 0.4 * Math.min(1, k));
    }
  }

  return {
    update(frame) { now = frame; drawCastle(); drawKite(); drawBulb(); drawGift(); drawRobots(); },
    leave() { string.show = 0; string.update(); },
    dispose() { for (const s of all) s.p.drop(); string.dispose(); bin.dispose(); },
  };
}
