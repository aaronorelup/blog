// The bridges: a red paper bridge for everything one of them gets from another. It arrives as a roll of planks that unrolls
// over its arch, then its railings stand up behind it. A small light walks each bridge from the one who gets something to the
// one it gets it from, the way the sentence reads: Claude, rents computers, Grok. And what it went for comes back over the same
// bridge: a computer, a mind (a glowing bulb). What one gives away itself (a mind, money for a share) goes with the light.
import { SphereGeometry, Vector3 } from 'three';
import { clamp01, damp, easeIO, lerp, smooth, span } from '../../core/clock.js';
import { $$ } from '../../core/dom.js';
import { art } from '../../worlds/_default.js';
import { heap, random, TOP } from './kit.js';
import { SPAN } from './shaders.js';

const PI = Math.PI;
// How each bridge runs. off, bow: how far beside the straight line it starts and swings (the pairs with two bridges run side
// by side). high: its arch. away: the stops where it would stand in the way, so it rolls itself up. say: where its slip
// hangs at each stop: [how far along, how high over the planks, how far to the right as you see it in window heights,
// what holds it up: nothing, 1 a stick on the planks, 2 a stick in the water (the gap of the broken one)]
const RUNS = {
  'anthropic xai rents-computers-from': { off: 0.95, bow: 0.95, high: 1.5, away: [2, 3], say: [[0.58, 0.15, -0.165], [0.45, 1.65, 0, 1]] },
  'google xai rents-computers-from': { off: 0, bow: 0.5, high: 1.5, away: [2, 3], say: [[0.76, 0.05, 0.17], [0.6, 1.6, 0.06, 1]] },
  'google anthropic owns-part-of': { off: 0, bow: -0.6, high: 1.7, away: [3], say: [[0.5, 1.5, 0, 1], [0.5, 1.6, 0, 1]] },
  'xai anthropic thinks-with': { off: 0.95, bow: 0.95, high: 1.5, away: [1, 2], say: [[0.46, 0.35, 0.115], null, null, [0.5, 1.5, 0, 1]] },
  'openai xai runs-inside': { off: -0.95, bow: -0.95, high: 1.95, away: [1, 3], say: [[0.3, 1.2, -0.08], null, [0.42, 1.55, 0, 1]] },
  'meta google rents-computers-from': { off: 0, bow: 0.4, high: 1.45, away: [1, 2, 3], say: [[0.5, 1.4, 0.05]] },
  'xai openai sues': { off: -0.95, bow: -0.95, high: 0.95, broken: true, away: [0, 1, 3], say: [null, null, [0.5, 0.05, 0, 2]] },
};
const PLAIN = { off: 0, bow: 0.3, high: 1.4, away: [], say: [] };
// What crosses a bridge: its picture, how wide, and which way (1 with the light, -1 back to the one who went for it)
const GIFTS = { 'rents-computers-from': ['obj-gpu', 0.66, -1], 'owns-part-of': ['shop-3', 0.8, 1], 'thinks-with': ['hearb-2', 0.78, -1], 'runs-inside': ['hearb-2', 0.78, 1] };
const PACE = 1.55, REST = 0.7;                      // how fast a light walks, and how long it waits at the other side

// The ties, read from the page: who, what, whom, the few words for the slip, and the ends of the bridge on the two islets.
// at: the stops that are about it. grow: how much of it stands (0 to 1.3). lit, and clock: how long its light has walked
export function readTies(el, isles) {
  const at5 = (id) => isles.findIndex((c) => c.id === id), ties = [], names = [];
  $$('.ail-ties', el).forEach((list, stop) => {
    for (const li of $$('li', list)) {
      const { from, to, kind } = li.dataset, key = `${from} ${to} ${kind}`, b = $$('b', li);
      names[at5(from)] ||= b[0].textContent; names[at5(to)] ||= b[1].textContent;
      let t = ties.find((x) => x.key === key);
      if (!t) { t = { key, kind, from: at5(from), to: at5(to), words: li.querySelector('span').textContent.trim(), run: RUNS[key] || PLAIN, at: [], grow: 0, lit: 0, clock: 0, fade: 0 }; ties.push(t); }
      t.at[stop] = true;
    }
  });
  for (const t of ties) {
    const a = isles[t.from], b = isles[t.to], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, o = t.run.off;
    const ea = Math.sqrt((a.r * 0.8) ** 2 - o * o), eb = Math.sqrt((b.r * 0.8) ** 2 - o * o);
    t.ux = ux; t.uz = uz;
    t.a = new Vector3(a.x + ux * ea - uz * o, TOP + 0.05, a.z + uz * ea + ux * o); t.b = new Vector3(b.x - ux * eb - uz * o, TOP + 0.05, b.z - uz * eb + ux * o);
  }
  return { ties, names };
}

// A point on the planks of a bridge, s of the way along (the same curve as in its shader)
export function spine(t, s, out) {
  const k = Math.sin(PI * clamp01(s)), dx = t.b.x - t.a.x, dz = t.b.z - t.a.z, l = Math.hypot(dx, dz);
  out.lerpVectors(t.a, t.b, s); out.x += (-dz / l) * t.run.bow * k; out.z += (dx / l) * t.run.bow * k; out.y += t.run.high * Math.pow(Math.max(k, 0), 1.35);
  return out;
}

export function createBridges(ctx, kit, ties, ring) {
  const still = ctx.reduced, { put, solid, halo, cut } = kit, at = new Vector3(), next = new Vector3();
  ties.forEach((t, n) => {
    let len = 0; spine(t, 0, at);
    for (let i = 1; i <= 30; i++) { spine(t, i / 30, next); len += at.distanceTo(next); at.copy(next); }
    t.len = len;
    t.mesh = put(bridge(len, !!t.run.broken, random(97 + n * 31)), solid(SPAN, {
      uA: { value: t.a }, uB: { value: t.b }, uForm: { value: new Vector3(t.run.bow, t.run.high, len) }, uGrow: { value: 0 }, uIn: { value: 1 }, uBreak: { value: -1 }, uSink: { value: 0 },
      uLen: { value: len }, uSelf: { value: t.run.broken ? 0.2 : 0.36 },
    }));
    t.mesh.visible = false; t.u = t.mesh.material.uniforms;
    // the light that walks it: a small paper lantern with a glow around it, and what it carries
    t.light = halo(2.1, t.run.broken ? '#FF7A4A' : '#FFC25E', 8); t.core = halo(0.5, '#FFF0CC', 9); t.light.visible = t.core.visible = false;
    t.gift = GIFTS[t.kind] || null;
    if (t.gift) t.thing = cut(art('house', t.gift[0]), { w: t.gift[1], lit: 1, glow: 0.45, order: 9.5, foot: 0.02 });
  });
  const sues = ties.find((t) => t.run.broken), thinks = ties.find((t) => t.kind === 'thinks-with'), works = ties.find((t) => t.kind === 'runs-inside');
  const rents = ties.filter((t) => t.at[1] && t.gift && t.gift[2] < 0);
  let broke = -1, splash = 0;

  const legOf = (t, f) => t.len / (t === thinks && f > 2.5 ? 2.3 : PACE);           // seconds from one side to the other
  const starts = (t, clock) => { t.clock = clock; t.fade = 0; };

  // How much of it stands: one after another at the first stop, the broken one when you get to it
  function lay(t, n, now) {
    const { f, j, jn, e, ageS } = now, own = lerp(t.at[j] ? 1 : 0, t.at[jn] ? 1 : 0, e), want = now.focus >= 0 ? (now.holds(t) ? 1 : 0) : own;
    t.lit = still ? want : damp(t.lit, want, 5, now.dt);
    if (t === sues) t.grow = ageS > 0 ? clamp01((ageS - 0.15) / 1.25) * 1.3 : 0; else t.grow = clamp01((now.age - 0.25 - n * 0.34) / 1.3) * 1.3;
    const laid = lerp(t.run.away.includes(j) && (t !== sues || j === 3) ? 0 : 1, t.run.away.includes(jn) ? 0 : 1, clamp01((f - j - 0.12) / 0.76));
    if (t === sues) { const up = f < 2 ? clamp01((f - 1.15) / 0.6) : laid; t.u.uSink.value = (1 - up) * (1 - up); if (up < 0.01) t.grow = 0; } else t.grow = Math.min(t.grow, 1.3 * laid);
    const g = t.grow, k = Math.min(1, g / 1.05);
    t.mesh.visible = g > 0.001;
    t.u.uGrow.value = g < 0.001 ? 0 : g >= 1.3 ? 1.3 : easeIO(k) * 0.6 + 0.4 * k + Math.max(0, g - 1.05) * 1.2; t.u.uIn.value = smooth(g / 0.08);
    t.u.uLit.value = t.lit;
  }

  // What crosses it. The light sets out from the one who gets something. If it went to fetch, the thing comes back
  function cross(t, n, now) {
    const { f } = now, T = ctx.time, on = t.lit * smooth(span(t.grow, 1.1, 1.3)) * (1 - now.out);
    const way = t.gift ? t.gift[2] : 0, leg = legOf(t, f), round = way < 0 ? 2 * leg + 2 * REST + 0.6 : leg + 1.6;
    if (t.grow < 1.15) starts(t, f > 2.5 && t === thinks ? leg * 1.42 + REST : 0); else { t.clock += now.dt; t.fade = damp(t.fade, 1, 6, now.dt); }
    const time = still ? (way < 0 ? 1.5 * leg + REST : 0.5 * leg) : t.clock % round, back = way < 0 && time > leg + REST * 0.5, q = back ? (time - leg - REST) / leg : time / leg;
    let s = back ? 1 - clamp01(q) : clamp01(q), k = smooth(span(q, 0, 0.07)) * (1 - smooth(span(q, 0.94, 1.02)));
    // over the broken one it comes as far as the break, and flickers out
    if (t === sues) {
      s = Math.min(s, still ? 0.36 : 0.36 + 0.02 * Math.sin(T * 5));
      k = smooth(span(q, 0, 0.08)) * (1 - smooth(span(q, 0.8, 0.95))) * (q > 0.36 && !still ? 0.55 + 0.45 * Math.sin(T * 13) * Math.sin(T * 7.3) : 1);
    }
    k *= on * (still ? 1 : t.fade);
    t.u.uWalk.value = s; t.u.uWalkK.value = k; t.u.uWay.value = back ? -1 : 1;
    const holds = k > 0.01 && (back || way > 0);
    t.light.visible = k > 0.01; t.core.visible = t.light.visible && !holds;
    if (t.thing) t.thing.show = holds ? k : 0;
    if (!t.light.visible) return;
    spine(t, s, at); const hop = still ? 0 : 0.07 * Math.abs(Math.sin(T * 5 + n));
    if (holds) { const h = t.thing; h.x = at.x; h.z = at.z; h.y = at.y + 0.08 + hop; h.w = t.gift[1] * lerp(1.4, 1, smooth(f)); h.turn = still ? 0 : 0.05 * Math.sin(T * 5 + n); }
    at.y += 0.52 + hop;
    t.light.position.copy(at); t.core.position.copy(at); t.light.quaternion.copy(ctx.camera.quaternion); t.core.quaternion.copy(ctx.camera.quaternion);
    t.light.material.uniforms.uAmt.value = (holds ? 0.6 : 0.75) * k; t.core.material.uniforms.uAmt.value = 2.2 * k;
  }

  return {
    thinks,
    // sends the light of a bridge off again at once. If it went to fetch something, that sets out on its way back
    send(t, f) { if (!still) starts(t, t.gift && t.gift[2] < 0 ? legOf(t, f) + REST : 0.1); },
    update(now) {
      for (let n = 0; n < ties.length; n++) { lay(ties[n], n, now); cross(ties[n], n, now); }
      // what a stop is about is already on its way when you arrive
      if (now.fresh && !still) {
        if (now.stop === 1) for (let n = 0; n < rents.length; n++) starts(rents[n], legOf(rents[n], now.f) * (1.06 + 0.16 * n) + REST);
        if (now.stop === 2 && works) starts(works, 0.1);
        if (now.stop === 3 && thinks) { const near = legOf(thinks, 3) * 1.42 + REST; if (thinks.clock < near) starts(thinks, near); }
      }
      // the broken bridge gives way once it is laid
      if (!sues) return;
      const since = now.ageS - 1.75; sues.u.uBreak.value = now.ageS > 90 ? 9 : since > 0 ? since : -1;
      if (since > 0 && broke < 0) { broke = 0; splash = 0; } if (since <= 0) broke = -1;
      if (broke < 0 || now.ageS >= 90) return;
      broke += now.dt;
      while (splash < 4 && broke > 0.62 + splash * 0.16) { spine(sues, 0.46 + splash * 0.035, at); ring(at.x, at.z, 1.25); splash++; }
    },
    leave() { broke = -1; for (const t of ties) { t.grow = 0; t.lit = 0; starts(t, 0); } },
  };
}

// One bridge, laid out along its own length: planks, two beams under them, two rails on posts, a gold knob on the end posts.
// Every corner keeps its place on the curve (aP: along the bridge, along the block, what it is, a random number) and its
// offset from there (aQ: up, across, whether it falls), and the shader puts it where it is. The position itself stays empty
const RED = { deck: ['#D8382A', '#C82F23', '#E2483A'], beam: '#8E1C16', rail: '#E0402F', post: '#C22B20', knob: '#F0B43C', foot: '#A3271D' };
const GREY = { deck: ['#A29C90', '#8F897E', '#B0AA9D'], beam: '#6E6A62', rail: '#8C877C', post: '#7D786E', knob: '#8F8A80', foot: '#7A756B' };
const NOWHERE = [0, 0, 0];
// the six sides of a block: its corners (along, up, across, 0 or 1 each) and which way it faces. The last two are its ends
const SIDES = [
  [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1], [0, 1, 0]], [[0, 0, 0], [0, 0, 1], [1, 0, 1], [1, 0, 0], [0, -1, 0]],
  [[0, 0, 1], [0, 1, 1], [1, 1, 1], [1, 0, 1], [0, 0, 1]], [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, -1]],
  [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1], [-1, 0, 0]], [[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0], [1, 0, 0]],
];
function bridge(L, broken, rnd) {
  const h = heap({ aP: 4, aQ: 3 }), W = 0.6, P = broken ? GREY : RED, gap = (t) => broken && t > 0.44 && t < 0.59;
  // a block from t0 to t1 along the bridge: y up, z across. long: every corner follows the curve itself
  const block = (t0, t1, y0, y1, z0, z1, tone, kind, long = false, ends = true) => {
    const mid = (t0 + t1) / 2, fall = gap(mid) ? 1 + rnd() : 0, r = rnd();
    for (const [a, b, c, d, n] of ends ? SIDES : SIDES.slice(0, 4)) for (const [i, j, k] of [a, b, c, a, c, d]) {
      const t = i ? t1 : t0, tc = long && !fall ? t : mid;
      h.corner(NOWHERE, n, tone, { aP: [tc, (t - tc) * L, kind, r], aQ: [j ? y1 : y0, k ? z1 : z0, fall] });
    }
  };
  const n = Math.round(L / 0.29), m = Math.max(24, n);
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, s = (rnd() - 0.5) * 0.05; block(a + 0.05 / n, b - 0.05 / n, -0.045, 0.045 + rnd() * 0.012, -W + s, W + s, P.deck[Math.floor(rnd() * 3)], 0); }
  for (let i = 0; i < m; i++) {
    const a = i / m, b = (i + 1) / m, end = i === 0 || i === m - 1 || gap(a + 0.5 / m) || gap(a - 0.5 / m) || gap(a + 1.5 / m);
    for (const s of [-1, 1]) {
      block(a, b, -0.24, -0.045, s * 0.46 - 0.05, s * 0.46 + 0.05, P.beam, 1, true, end);
      if (a <= 0.015 || b >= 0.985) continue;
      block(a, b, 0.7, 0.785, s * W - 0.055, s * W + 0.055, P.rail, 1, true, end); block(a, b, 0.37, 0.425, s * W - 0.03, s * W + 0.03, P.rail, 1, true, end);
    }
  }
  const posts = Math.max(3, Math.round(L / 1.35)), half = 0.05 / L;
  for (let i = 1; i < posts; i++) { const t = i / posts; if (!gap(t)) for (const s of [-1, 1]) block(t - half, t + half, 0, 0.72, s * W - 0.045, s * W + 0.045, P.post, 1); }
  // the four end posts, each on a block, with its knob: a ball drawn up to a point
  const ball = new SphereGeometry(1, 10, 7).toNonIndexed(), bp = ball.attributes.position, e = 0.095 / L;
  for (const t of [0.09 / L, 1 - 0.09 / L]) for (const s of [-1, 1]) {
    block(t - e, t + e, 0.0, 0.98, s * W - 0.095, s * W + 0.095, P.rail, 1);
    block(t - e * 1.7, t + e * 1.7, -0.06, 0.17, s * W - 0.16, s * W + 0.16, P.foot, 1); block(t - e * 1.25, t + e * 1.25, 0.9, 1.0, s * W - 0.12, s * W + 0.12, P.knob, 1);
    for (let i = 0; i < bp.count; i++) {
      const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i), pin = y > 0.55 ? 1 + (y - 0.55) * 0.55 : 1;
      h.corner(NOWHERE, [x, y, z], P.knob, { aP: [t, x * 0.115, 1, 0.5], aQ: [1.1 + y * 0.115 * pin, s * W + z * 0.115, 0] });
    }
  }
  ball.dispose();
  // splinters at both ends of the gap: pale fresh wood
  if (broken) for (const [t, d] of [[0.44, 1], [0.59, -1]]) for (let k = 0; k < 7; k++) {
    const z = -W + 0.09 + (k * (2 * W - 0.18)) / 6, l = d * (0.16 + rnd() * 0.3), w = 0.08;
    for (const up of [1, -1]) for (const [x, q] of [[0, z - w], [0, z + w], [l, z + (rnd() - 0.5) * 0.08]]) h.corner(NOWHERE, [0, up, 0], '#E3C393', { aP: [t, x, 2, 0.5], aQ: [x ? 0 : up * 0.045, q, 0] });
  }
  return h.done();
}
