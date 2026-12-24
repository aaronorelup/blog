// The lanterns of the story: where each one is at every stop and on the way between two, what hangs under them, the ones
// you send up by hand, the tree they make, and the last one, which is started with four slips of paper.
import { PlaneGeometry, Vector3 } from 'three';
import { clamp01, easeIO, easeOut, lerp, smooth, span } from '../../core/clock.js';
import { hook, RIM } from './draw.js';
import { ALL, FORGOT, JOBS, LOST, MANY, MORE, SEES, START } from './layout.js';
import { slipPaper } from './paper.js';

const SLIPS = ['#F6E8C6', '#F2B5A8', '#EDC765', '#C3D0A4'];

// the lanterns as they start out: unseen. lit: how it burns, dent: how crumpled, tint: jade, halo: how strong its light is
export const unlit = () => Array.from({ length: ALL }, (_, i) => (
  { x: 0, y: -9, z: 0, s: 1, lit: 0, show: 0, tint: 0, dent: 0, halo: 1, roll: 0, kind: i === START ? 0 : i % 3, seed: (i * 2.399) % (Math.PI * 2), lag: (i * 0.618) % 1, key: 0 }));

// words: what the four slips say
export function createLanterns(s, words) {
  const { ctx, P, L, field, strings, now, ages, near, flame, lift, glad, right, fwd, dim } = s, { mats, house, camera } = ctx;
  const { keep, mesh, dispose } = s.own();
  const quad = keep(new PlaneGeometry(1, 1));
  const jobs = JOBS.map(([name, w]) => { const p = house.prop(name, { pivot: [0.5, 0.03], order: 16, sway: 0.03 }); p.size = w; return p; });
  const slips = SLIPS.map((c, k) => mesh(quad, mats.paper(keep(slipPaper(words[k] || '', c)), { side: -1, blended: true, self: true }), 17 + k * 0.1));
  const sent = Array.from({ length: ALL - MORE }, () => ({ t: 99, x: 0, z: 0, s: 1 }));
  const A = {}, B = {}, p1 = new Vector3(), p2 = new Vector3(), point = new Vector3(), order = now.map((_, i) => i);
  const tie = { w: 0.035, bow: 0, sag: 0, kind: 1, seed: 0, pulse: 0 }, gold = { w: 0.045, bow: 0, sag: 0, kind: 0, seed: 0, pulse: 0 };
  let sends = 0, leaving = -1;

  // ---- what lantern i does at each stop. o comes in standing at its place there, lit. t: seconds since the words of the stop came on
  const three = (o, i, at) => {
    if (i > 2) return;
    const [dx, dz] = L.fell[i], u = easeIO(lift[i]);
    o.lit = flame[i]; o.dent = 1 - smooth(flame[i]);
    o.y = lerp(0.47, at[1], u); o.x = lerp(L.home.x + dx, at[0], u); o.z = lerp(L.home.z + dz, at[2], u);
  };
  const DOES = [
    // the first is lit and rises, the others follow
    (o, i, at, t) => {
      if (i === 0) { o.lit = smooth(span(t, 0.35, 1.2)); o.dent = 1 - o.lit; o.y = lerp(at[3] * 0.47, at[1], easeIO(span(t, 1.0, 3.8))); return; }
      const r = easeOut(span(t, 2.0 + i * 0.24, 6 + i * 0.24));
      o.y = lerp(0.6, at[1], r); o.show = smooth(r * 5);
    },
    three,
    // the three stay down with the lid, the five go on drifting around the cloud
    (o, i, at) => {
      three(o, i, at);
      if (i > 2 && dim) { const a = ctx.time * 0.16 + i * 1.3; o.x += 0.3 * Math.sin(a); o.y += 0.28 * Math.cos(a * 1.3); }
    },
    // bright when its window is the one that shows
    (o, i) => {
      let best = i === LOST ? glad[3] : 0;
      for (let w = 0; w < 3; w++) if (SEES[w].includes(i)) best = Math.max(best, glad[w]);
      o.lit = 1 - 0.36 * s.any + 0.5 * best; o.halo = 0.9 - 0.5 * s.any + 1.1 * best; o.s *= 1 + 0.07 * best;
    },
    // one blinks until it is answered, one drifts off over the roofs
    (o, i, at) => {
      if (i === FORGOT) {
        const b = dim ? 0.5 + 0.5 * Math.sin(ctx.time * 5.2) : 1, done = s.answered > 0;
        o.lit = done ? 1.15 : 0.32 + 0.95 * smooth(b); o.halo = done ? 1.5 : 0.3 + 1.5 * b;
      }
      if (i === LOST) {
        const e = s.gone, [x, y, z] = L.lost;
        o.x = lerp(at[0], x, e); o.y = lerp(at[1], y, e) + (P ? 0.35 : -0.45) * Math.sin(Math.PI * e); o.z = lerp(at[2], z, e); o.tint = 1; o.lit = 1 - 0.28 * e;
      }
    },
    // the tree: the lead lights, sends up four, and each of those sends up three. A job runs up it as a wave of light
    (o, i, at, t) => {
      const kid = L.kids.indexOf(i), parent = kid >= 0 ? 0 : L.leaf[i];
      if (i === 0) { o.lit = 0.6 + 0.5 * smooth(span(t, 0.1, 0.9)); o.halo = 1.25; } else {
        const q = L.kids.indexOf(parent), t0 = kid >= 0 ? 0.5 + kid * 0.16 : 1.9 + q * 0.16 + (i % 3) * 0.12, t1 = kid >= 0 ? 2.0 + kid * 0.16 : 3.2 + q * 0.16 + (i % 3) * 0.12;
        const g = easeIO(span(t, t0, t1)), from = L.at[5][parent];
        o.x = lerp(from[0], at[0], g); o.y = lerp(from[1] + from[3] * 0.4, at[1], g); o.z = lerp(from[2], at[2], g); o.show = smooth(g * 6);
      }
      if (i === LOST || parent === LOST) o.tint = 1;
      const w = s.wave - (i === 0 ? 0 : kid >= 0 ? 1 : 2) * 0.55;
      if (w > 0 && w < 1.2) { const b = Math.sin((Math.PI * w) / 1.2); o.lit += 0.18 * b; o.halo += 1.3 * b; o.s *= 1 + 0.1 * b; }
    },
    (o, i) => { o.lit = 0.9; o.halo = 0.8; if (i === LOST) o.tint = 1; },
  ];
  function pose(k, i, o) {
    const at = L.at[k][i];
    o.lit = 1; o.show = 1; o.tint = 0; o.dent = 0; o.halo = 1;
    if (at) { o.x = at[0]; o.y = at[1]; o.z = at[2]; o.s = at[3]; DOES[k](o, i, at, ages[k]); return; }
    // it has no part in this stop: it waits, unseen, where it was or where it will come from
    const alt = L.at[k - 1]?.[i] || L.at[k + 1]?.[i] || L.root;
    o.x = k === 4 || k === 6 ? L.root[0] : alt[0]; o.y = k === 4 ? L.root[1] : alt[1]; o.z = alt[2]; o.s = alt[3] * 0.8; o.show = 0;
  }

  // between two stops each goes its own way, a moment after the last. Then it hangs in the air and breathes
  function move() {
    const { j, seg } = s;
    for (let i = 0; i < MANY; i++) {
      const o = now[i], e = smooth(clamp01(seg * 1.3 - 0.3 * o.lag));
      pose(j, i, A); pose(j + 1, i, B);
      const way = Math.abs(A.x - B.x) + Math.abs(A.y - B.y);
      o.x = lerp(A.x, B.x, e); o.y = lerp(A.y, B.y, e) + Math.sin(Math.PI * e) * Math.min(1.4, way * 0.08); o.z = lerp(A.z, B.z, e); o.s = lerp(A.s, B.s, e);
      o.lit = lerp(A.lit, B.lit, e); o.show = lerp(A.show, B.show, e); o.tint = lerp(A.tint, B.tint, e); o.dent = lerp(A.dent, B.dent, e); o.halo = lerp(A.halo, B.halo, e);
      const free = (0.35 + 0.65 * clamp01(o.lit)) * dim * (o.y < 1.2 && o.dent > 0.5 ? 0 : 1);
      o.x += 0.07 * o.s * Math.sin(ctx.time * 0.62 + o.seed) * free; o.y += 0.09 * o.s * Math.sin(ctx.time * 0.83 + o.seed * 1.7) * free;
      o.roll = 0.05 * Math.sin(ctx.time * 0.7 + o.seed) * free + (o.dent > 0.5 && o.y < 1 ? 0.16 * (i ? -1 : 1) : 0);
    }
  }
  // a lantern under the pointer
  function warm(i, { hover }) { const o = now[i]; o.s *= 1 + 0.06 * hover; o.halo += 0.7 * hover; if (o.lit > 0.5) o.lit += 0.15 * hover; }
  function hovered() {
    const { spots } = s;
    if (near[0] > 0.5) warm(0, spots.first);
    if (near[3] > 0.5) warm(LOST, spots.win[3]);
    if (near[4] > 0.5) { warm(LOST, spots.lost); warm(FORGOT, spots.forgot); }
    if (near[5] > 0.5) warm(0, spots.lead);
  }
  // the ones sent up by hand
  function rise(dt) {
    sent.forEach((q, n) => {
      const o = now[MORE + n];
      if (q.t > 14) { o.show = 0; return; }
      q.t += dt * dim;
      const r = easeIO(span(q.t, 0.5, 11));
      o.x = q.x + 0.3 * Math.sin(q.t * 0.6 + n); o.y = 0.47 * q.s + 11 * r; o.z = q.z - 6 * r; o.s = q.s; o.halo = 1; o.roll = 0.04 * Math.sin(q.t + n);
      o.lit = smooth(span(q.t, 0, 0.6)); o.dent = 1 - o.lit; o.show = smooth(q.t * 5) * (1 - smooth(span(q.t, 10, 13))) * smooth(near[0] * 1.5);
    });
  }

  // the last one: four slips are tied to it, then it lights and goes up with them
  function start(dt) {
    const S = L.start, o = now[START], { hover } = s.spots.start, ss = near[6];
    if (leaving >= 0) { leaving += dt; if (leaving > 1.5) { leaving = -1; ages[6] = 0.02; } }
    const t = ages[6], away = leaving >= 0 ? easeIO(span(leaving, 0, 1.4)) : 0, light = smooth(span(t, 2.7, 3.5)), up = easeIO(span(t, 3.1, 5.4));
    o.s = S.s * (1 + 0.04 * hover); o.z = S.z; o.x = S.x + 0.05 * Math.sin(ctx.time * 0.6) * up * dim;
    o.y = lerp(S.s * 0.47, S.y, up) + 0.07 * Math.sin(ctx.time * 0.8) * up * dim + away * 6;
    o.lit = light * 1.05; o.dent = 1 - light; o.halo = 1.1 + 0.6 * hover; o.roll = 0.03 * Math.sin(ctx.time * 0.7) * up * dim;
    o.show = smooth(ss * 1.4) * smooth(span(t, 0, 0.35)) * (1 - smooth(span(leaving, 1.1, 1.45)));
    const { rest, hang, cord, k: g } = L.slips, half = 0.31 * g, rim = o.y - RIM * o.s, glow = 0.62 + 0.42 * light, seen = smooth(ss * 1.4);
    slips.forEach((m, k) => {
      const t0 = 0.3 + k * 0.52, inn = easeOut(span(t, t0, t0 + 0.75)), tied = smooth(span(t, t0 + 0.55, t0 + 0.95)), side = k - 1.5;
      m.visible = ss > 0.02 && inn > 0.01;
      if (!m.visible) return;
      // it lies on the boards until the lantern has gone up a cord's length. The four are side by side as you see them
      const air = rim - cord[k] * g - half, hung = smooth(span(air, -0.3, 0.9));
      const d = lerp(rest[k] * g, hang[k] * g, hung) + (1 - inn) * 5.5 + 0.04 * Math.sin(ctx.time * 0.9 + k) * hung * dim;
      m.position.set(S.x + d * right.x + 0.5 * fwd.x, Math.max(half + 0.04, air) + (1 - inn) * 2.4 + Math.sin(Math.PI * inn) * 0.5, S.z + d * right.z + 0.5 * fwd.z);
      m.quaternion.copy(camera.quaternion); m.scale.set(1.24 * g, 0.62 * g, 1);
      m.rotateZ((1 - inn) * -1.6 + (0.05 * Math.sin(ctx.time * 0.8 + k * 1.4) * hung * dim) + side * 0.03 * (1 - hung));
      m.material.uniforms.uOpacity.value = seen * smooth(inn * 3) * o.show; m.material.uniforms.uTint.value.setRGB(glow, glow * 0.96, glow * 0.9);
      hook(o, p1, side * 0.13); p2.copy(m.position); p2.y += half * 0.72;
      tie.sag = 0.18 * (1 - hung); tie.seed = k;
      strings.add(p1, p2, tied, 1, seen * o.show, tie);
    });
  }
  // the jobs that hang under the first few
  function hung() {
    const k = smooth(near[0] * 1.5 - 0.3);
    jobs.forEach((p, i) => {
      const o = now[i], grown = k * easeOut(span(ages[0], i ? 2.4 + i * 0.24 : 1.5, i ? 3.2 + i * 0.24 : 2.1)), size = p.size * (i ? o.s * 0.8 : 1) * grown;
      p.show = grown > 0.03 ? 1 : 0;
      if (!p.show) return;
      hook(o, p1); p.x = o.x; p.y = p1.y - (i ? 0.22 : 0.4); p.z = o.z + 0.05; p.w = size;
      p.mesh.material.uniforms.uSelf.value = 1; p.mesh.material.uniforms.uTint.value.setRGB(0.95, 0.84, 0.7);
      tie.sag = 0; tie.seed = i;
      for (let d = -1; d < 2; d += 2) { hook(o, p1, d * 0.16); p2.set(p.x + d * size * 0.12, p.y - 0.02, p.z); strings.add(p1, p2, 1, 1, p.show, tie); }
    });
  }

  return {
    update(dt) {
      move(); hovered();
      if (s.wave < 9) s.wave += dt;
      rise(dt); start(dt); hung();
    },
    // the strings of the tree, from the rim of each lantern to the crown of the one that sent it up
    tree() {
      const show = smooth(near[5] * 1.3 - 0.2);
      if (show > 0.01) for (let i = 1; i < MANY; i++) {
        const kid = L.kids.includes(i), from = now[kid ? 0 : L.leaf[i]], o = now[i];
        if (!from || o.show < 0.05) continue;
        hook(o, p2); p1.set(from.x + (o.x - from.x) * 0.07, from.y + from.s * 0.44, from.z);
        const d = s.wave - (kid ? 0.1 : 0.65), b = d > 0 && d < 1 ? Math.sin(Math.PI * d) : 0;
        gold.seed = i; gold.pulse = Math.max(kid ? 0.55 : 0.3, b); gold.bow = 0.06 * (o.x - from.x); gold.w = kid ? 0.07 : 0.045;
        strings.add(p1, p2, 1, 0.95 + 0.9 * b, show * o.show, gold);
      }
    },
    // laid down from the far ones to the near ones
    light() {
      for (const o of now) o.key = point.set(o.x, o.y, o.z).sub(camera.position).dot(fwd);
      for (let a = 1; a < ALL; a++) { const x = order[a]; let b = a - 1; while (b >= 0 && now[order[b]].key > now[x].key) { order[b + 1] = order[b]; b--; } order[b + 1] = x; }
      for (const i of order) if (now[i].show > 0.01) field.lantern(now[i]);
    },
    // what a touch does
    send() {
      const q = sent[sends++ % sent.length];
      // the first goes up between the big one and its neighbour, the next ones all over the picture
      q.t = dim ? 0 : 5.6; q.x = P ? -0.9 + ((sends * 2.7 - 1.5) % 5) : 0.2 + ((sends * 2.7 - 1.9) % 7.4); q.z = -0.5 - ((sends * 1.7) % 3); q.s = 1 + ((sends * 0.37) % 0.5);
    },
    again() { if (ages[6] > 5.2 && leaving < 0) leaving = 0; },
    leave() { leaving = -1; s.wave = 99; for (const q of sent) q.t = 99; },
    dispose() { for (const p of jobs) p.drop(); dispose(); },
  };
}
