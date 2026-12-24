// The five mossy islets and who lives on them: stones, moss, grass and flowers, a bamboo pole with a paper lantern in the
// company's colour, and its figure. Also the computers that land on Grok's stone, and the one who looks back at Grok from the
// water at the last stop.
import { Color, CylinderGeometry, SphereGeometry, Vector3 } from 'three';
import { backOut, damp, lerp, smooth, span } from '../../core/clock.js';
import { art } from '../../worlds/_default.js';
import { world } from '../../worlds/index.js';
import { bush, flower, heap, mat, MIRROR, moss, pad, random, stone, TOP, tuft } from './kit.js';
import { LAMPF, LAMPV, STILL } from './shaders.js';

const PI = Math.PI;
// Where, how wide, the colour of the lantern and of the light it throws, where its pole stands (degrees, 0 toward the viewer),
// how tall the figure is and where its feet are in its picture (a share of the picture from its foot).
// fx, fz: where the figure stands if not in the middle (Grok steps forward, so the bridges that land behind him are seen).
// tag: how far around the stone its name moves at the first stop, out of the way of the bridges. dim: his lantern hangs right
// over the red planks, so it burns lower
const ISLES = [
  { id: 'anthropic', x: -5.2, z: -6.6, r: 2.25, lamp: '#FF8A55', light: '#FF9A62', pole: 215, tall: 2.9, foot: 0.112, tag: -1.2 },
  { id: 'openai', x: -9.6, z: 6.4, r: 2.2, lamp: '#FFF1D6', light: '#FFDDA0', pole: 295, tall: 2.75, foot: 0.03 },
  { id: 'google', x: 6.8, z: -6.6, r: 2.15, lamp: '#FFFFFF', light: '#A9C4FF', pole: 130, tall: 2.6, foot: 0.02 },
  { id: 'meta', x: 12.3, z: 5.4, r: 2.15, lamp: '#2F86FF', light: '#5B9DFF', pole: 120, tall: 2.7, foot: 0.03 },
  { id: 'xai', x: 1.4, z: 3.8, r: 2.9, lamp: '#FFF4E2', light: '#FFD9A8', pole: 172, tall: 2.35, foot: 0, fx: 0.6, fz: 0.75, dim: 0.55 },
];
const ROCK = ['#4C4038', '#6B5A4A', '#8A7359', '#B0946F', '#A58B69'], LANDING = ['#4C4038', '#6B5A4A', '#8A7359', '#A08763', '#9A835F'];
const PADS = [[-5.0, 8.4, 5], [6.5, 8.3, 6], [-13.4, -5.6, 5], [1.0, -9.9, 6], [11.6, -3.0, 4], [17.2, 8.2, 5], [-8.8, -2.4, 4], [8.6, 0.9, 4], [-12.6, 5.0, 3], [-0.6, -2.4, 3]];
const RACKS = [[-1.75, 0.7, 0.95], [-1.05, 1.55, 0.9], [-1.45, -0.25, 0.95]];                          // the computers: x, z from the middle of the stone, width

// The islets of this visit, with where everything on them stands: s the figure, p the pole, l the lantern
export function layOut(phone) {
  return ISLES.map((c) => {
    const a = ((phone && c.id === 'openai' ? 158 : c.pole) * PI) / 180, high = c.tall + 1.55;
    return {
      ...c, high, sx: c.x + (c.fx || 0), sz: c.z + (c.fz || 0),
      px: c.x + Math.sin(a) * c.r * 0.66, pz: c.z + Math.cos(a) * c.r * 0.66,
      lx: c.x + Math.sin(a) * c.r * 0.40, ly: high - 0.95, lz: c.z + Math.cos(a) * c.r * 0.40, lit: 1, hop: 0,
    };
  });
}

export function createIslets(ctx, kit, isles, ties, face) {
  const still = ctx.reduced, { U, own, put, shader, solid, halo, shade, cut } = kit;
  put(land(isles, ties, !ctx.quality.small), solid(STILL));

  // ---- the lanterns in their colours
  const uOn = { value: isles.map(() => 1) };
  put(lanterns(isles), shader(LAMPV, LAMPF, { uOn }));
  isles.forEach((c, i) => {
    U.uLampP.value[i].set(c.lx, c.ly - 0.1, c.lz);
    c.halo = halo(4.6, c.light); c.halo.position.set(c.lx, c.ly, c.lz);
    const w = new Color(c.light); c.warm = new Vector3(w.r, w.g, w.b);
  });

  // ---- the figures. Grok is the round one: a real ball whose eyes follow you
  for (const c of isles) {
    const round = c.id === 'xai';
    if (round) {
      const skin = own(ctx.mats.orb({ side: 0 }));
      skin.fragmentShader = skin.fragmentShader.replace(/float strip = [^;]*;/, 'float strip = 0.0;');      // its window gloss would run across the eyes from the side
      c.ball = put(new SphereGeometry(0.5, 48, 32), skin); c.blink = 2;
    } else c.fig = cut(world(c.id).art.hero, { x: c.x, y: TOP, z: c.z, w: c.tall, lit: 1, lean: 0.25, foot: c.foot, order: 6 });
    const s = shade(round ? 0.95 : 0.7, 3);
    s.position.set(c.sx, TOP + 0.03, c.sz + 0.05); s.scale.set(c.tall, 1, c.tall * (round ? 0.95 : 0.6));
  }
  // the last stop: who looks back at Grok from the water. Only the mirror draws this one, a little higher than he stands (so
  // lower in the water) and over the stone's own reflection, so all of it is seen
  const inside = cut(world('anthropic').art.hero, { x: face.x, y: TOP + 0.34, z: face.z, w: 3.05, lit: 1, lean: 0.25, foot: 0.112, order: 7 });
  inside.m.layers.set(MIRROR); inside.m.material.depthTest = false;
  // the second stop: the computers, on Grok's stone. The ones he lends cross the bridges
  const grok = isles.find((c) => c.id === 'xai');
  const racks = RACKS.map(([x, z, w], k) => {
    const c = cut(art('house', 'obj-gpu'), { x: grok.x + x, z: grok.z + z, w, lit: 1, order: 6, foot: 0.02, glow: 0.35 });
    c.at = 0.2 + k * 0.26;
    c.shade = shade(0, 3.1); c.shade.position.set(c.x, TOP + 0.075, c.z); c.shade.scale.set(w * 1.5, 1, w * 1.1); return c;
  });

  // a figure breathes, looks where the mouse is, lifts under it and hops when it is touched
  function live(c, i, now, h) {
    const T = ctx.time, up = still ? 0 : 0.10 * smooth(h) + 0.38 * Math.sin(PI * c.hop) * (c.hop > 0 ? 1 : 0), breathe = still ? 0 : Math.sin(T * 1.9 + i) * 0.012;
    if (c.fig) {
      const floats = c.id === 'google' ? 0.16 + (still ? 0 : 0.07 * Math.sin(T * 1.2)) : 0;
      c.fig.y = TOP + up + floats; c.fig.squash = 1 + breathe; c.fig.u.uLit.value = 0.1 + 0.9 * c.lit; c.fig.turn = -ctx.input.x * 0.05; c.fig.w = c.tall * (1 + 0.05 * h);
      if (c.id === 'google' && !ctx.phone) c.fig.show = 1 - smooth(span(now.f, 2.45, 2.85));      // at the last stop it would peep out from behind Grok
      return;
    }
    const d = c.tall * (1 + 0.05 * h), o = c.ball.material.uniforms;
    c.ball.position.set(c.sx, TOP + d * 0.5 - 0.05 + up, c.sz); c.ball.scale.set(d, d * (1 + breathe), d); c.ball.lookAt(ctx.camera.position);
    c.blink -= now.dt; if (c.blink < -0.13) c.blink = 2.6 + ((T * 7.3) % 3.2);
    o.uBlink.value = c.blink < 0 && !still ? 0.08 : 1;
    const down = still ? 0 : smooth(span(now.age4, 2.6, 3.1)) * (1 - smooth(span(now.age4, 5.4, 6.2)));      // he looks down at who is there
    o.uLook.value.set(ctx.input.x * 0.36 * (1 - down), lerp(-ctx.input.y * 0.24 + 0.02, -0.42, down), 1).normalize();
    if (now.swap > 0.5) c.ball.layers.disable(MIRROR); else c.ball.layers.enable(MIRROR);
  }

  return {
    // hover: how much the mouse is on figure i, 0 to 1
    update(now, hover) {
      const T = ctx.time, { f, dt } = now;
      inside.show = smooth(span(now.swap, 0.35, 0.65));
      for (let i = 0; i < isles.length; i++) {
        const c = isles[i], h = hover(i); let lit = 0;
        // (the broken bridge counts before it is laid, but only at its own stop)
        for (const t of ties) if (t.from === i || t.to === i) lit = Math.max(lit, t.lit * (t.grow > 0.2 || (t.run.broken && f > 1.15 && f < 2.85) ? 1 : 0));
        if (f < 0.5) lit = Math.max(lit, now.focus < 0 ? 1 : 0);
        if (now.focus === i) lit = 1;
        c.lit = still ? lit : damp(c.lit, lit, 5, dt);
        // its lantern flickers a little
        const breath = still ? 1 : 1 + 0.05 * Math.sin(T * 1.9 + i * 2) + 0.025 * Math.sin(T * 4.7 + i), glow = (c.dim || 1) * breath;
        uOn.value[i] = c.lit; U.uLampC.value[i].copy(c.warm).multiplyScalar((0.08 + 1.9 * c.lit) * glow * (1 + 0.35 * h));
        c.halo.material.uniforms.uAmt.value = (0.02 + 0.24 * c.lit) * glow * (1 + 0.5 * h); c.halo.quaternion.copy(ctx.camera.quaternion);
        c.hop = Math.max(0, c.hop - dt * 1.8);
        live(c, i, now, h);
      }
      // the computers land on Grok's stone, one after another, and go with the scroll to either side
      for (const c of racks) {
        const k = span(now.age2, c.at, c.at + 0.5), here = smooth(span(f, 0.56, 0.95)) * (1 - smooth(span(f, 1.12, 1.5)));
        c.show = smooth(k * 4) * here; c.y = TOP + 0.03 + (1 - backOut(k, 0.6)) * 2.6; c.squash = 1 - 0.08 * Math.sin(PI * span(now.age2, c.at + 0.45, c.at + 0.7));
        c.shade.visible = c.show > 0.01; c.shade.material.uniforms.uOpacity.value = 0.85 * smooth(k) * here;
      }
    },
  };
}

// Everything that stands still, as one shape: the islets with their poles, a landing stone under each end of each bridge,
// grass and flowers (`full`), and the lily pads. All of it is cast from one stream of numbers, so the order matters
function land(isles, ties, full) {
  const h = heap(), rnd = random(4711);
  for (const c of isles) {
    stone(h, c.x, c.z, c.r, 0.46, rnd, ROCK); moss(h, c.x, c.z, c.r * 0.9, 0.4, TOP - 0.03, rnd, '#6E8A35', '#33471E');
    for (let k = 0; k < 3; k++) { const a = rnd() * 6.28, q = c.r + 0.32 + rnd() * 0.5, s = 0.2 + rnd() * 0.24; stone(h, c.x + q * Math.sin(a), c.z + q * Math.cos(a), s, 0.1 + s * 0.35, rnd, ROCK.slice(1)); }
    bush(h, c.px + 0.15, TOP - 0.06, c.pz + 0.12, 0.36, rnd, '#7C9A3C', '#33481F');
    pole(h, c);
  }
  // a flat landing stone, half in the moss and half in the water
  ties.forEach((t, n) => [[t.a, 1], [t.b, -1]].forEach(([p, way], q) => stone(h, p.x + t.ux * 0.09 * way, p.z + t.uz * 0.09 * way, 1.0, 0.575 + 0.008 * ((n * 2 + q) % 5), rnd, LANDING)));
  // grass and paper flowers on the moss, away from the bridges, the pole and the figure's feet
  if (full) for (const c of isles) {
    const free = (x, z) => Math.hypot(x - c.sx, z - c.sz) > c.tall * 0.4 + 0.12 && Math.hypot(x - c.px, z - c.pz) > 0.3
      && ties.every((t) => Math.hypot(x - t.a.x, z - t.a.z) > 0.95 && Math.hypot(x - t.b.x, z - t.b.z) > 0.95);
    for (let k = 0, made = 0; k < 90 && made < 15; k++) {
      const a = rnd() * 6.28, q = c.r * (0.42 + rnd() * 0.42), x = c.x + Math.sin(a) * q, z = c.z + Math.cos(a) * q;
      if (!free(x, z)) continue;
      if (made++ % 3 === 0) tuft(h, x, TOP - 0.05, z, 0.26 + rnd() * 0.16, rnd);
      else flower(h, x, TOP - 0.03, z, 0.085 + rnd() * 0.05, rnd, k % 2 ? '#F7EFE0' : '#F3A9B4', k % 2 ? '#E9C9A8' : '#C9486A');
    }
  }
  for (const [x, z, n] of PADS) for (let k = 0; k < n; k++) {
    const a = rnd() * 6.28, d = k ? 0.5 + rnd() * 1.25 : 0;
    pad(h, x + d * Math.sin(a), z + d * 0.8 * Math.cos(a), 0.26 + rnd() * 0.34, rnd() * 6.28, k % 2 ? '#4B7A3A' : '#3C6633', '#9DBB57');
  }
  return h.done();
}

// A bamboo pole with a bent arm. The lantern hangs from its tip, a little toward the middle of the islet
function pole(h, c) {
  const segs = 6, l = (c.high - TOP) / segs, dx = c.lx - c.px, dz = c.lz - c.pz, arm = Math.hypot(dx, dz) + 0.24;
  for (let k = 0; k < segs; k++) {
    const foot = TOP + ((c.high - TOP) * k) / segs;
    h.add(new CylinderGeometry(0.05, 0.056, l * 0.96, 8), mat(c.px, foot + l / 2, c.pz), '#8C7440');
    h.add(new CylinderGeometry(0.066, 0.066, 0.045, 8), mat(c.px, foot + l, c.pz), '#C2A45C');
  }
  h.add(new CylinderGeometry(0.036, 0.042, arm, 8), mat((c.px + c.lx) / 2, c.high - 0.06, (c.pz + c.lz) / 2, 1, 1, 1, PI / 2 - 0.05, Math.atan2(dx, dz)), '#A88B4C');
  h.add(new CylinderGeometry(0.01, 0.01, 0.42, 5), mat(c.lx, c.high - 0.28, c.lz), '#D9C08A');
}

// The five lanterns as one shape: a round body with a dark cap and foot. aHang is the point it swings from
function lanterns(isles) {
  const h = heap({ aId: 1, aHang: 4 });
  isles.forEach((c, i) => {
    const put = { aId: [i], aHang: [c.lx, c.ly + 0.62, c.lz, 1] };
    h.add(new SphereGeometry(1, 26, 18), mat(c.lx, c.ly, c.lz, 0.44, 0.5, 0.44), c.lamp, put);
    for (const y of [0.49, -0.49]) h.add(new CylinderGeometry(0.2, 0.2, 0.07, 14), mat(c.lx, c.ly + y, c.lz), '#20130A', put);
  });
  return h.done();
}
