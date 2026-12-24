// The five figures, each on a small pile of its own glass, and the gold thread that ties them to the bench. At the opening
// they stand behind it. Then they hop along it with you, and at every stop each has its own place.
import { CylinderGeometry, Group, Mesh, SphereGeometry, TorusGeometry } from 'three';
import { backOut, clamp01, easeIO, easeOut, lerp, smooth, span } from '../../core/clock.js';
import { FLOOR, slabGeometry } from '../../scene/stack.js';
import { ORDER, owner, world } from '../../worlds/index.js';
import { GOLD, PALE, RED, S, T, Z } from './kit.js';
import { STEP5 } from './things.js';

const SLAB = 0.8, PILE = (FLOOR.h + 0.05) * SLAB;      // a small floor of glass, and how much one adds to a pile
// Their pictures have different margins. w: picture width for a height of 1, foot: the empty part under it, cx: where its middle is
const FIT = {
  anthropic: { w: 1.2, foot: 0.112, cx: 0.4 }, openai: { w: 1.06, foot: 0.05, cx: 0.5 }, google: { w: 1.1, foot: 0.02, cx: 0.5 },
  meta: { w: 1.06, foot: 0.027, cx: 0.5 }, xai: { w: 1, foot: 0, cx: 0.5 },
};
// Where each is at each stop: x and z from the thing, the height of the stack under it, its own size
const ROW = [[-10.9, -11.9, 2.0, 2.5], [-6.4, -11.9, 2.25, 2.45], [2.45, -12.0, 2.5, 2.45], [6.95, -11.9, 2.25, 2.4], [11.5, -11.9, 2.0, 2.15]];
const AT = [null,
  [[-3.25, 1.3, 0, 1.75], [-2.85, -1.9, 1.25, 1.7], [-0.2, -2.9, 2.25, 1.6], [3.9, -2.1, 1.25, 1.65], [4.0, 0.9, 0, 1.5]],
  [[-4.8, 1.0, 0, 1.5], [2.2, 1.35, 0, 1.5], [5.4, 1.25, 0, 1.5], [3.6, -2.9, 1.5, 1.4], [6.5, -2.9, 1.0, 1.3]],
  [[-6.15, 1.2, 0, 1.35], [-3.8, 1.35, 0, 1.35], [-1.5, 1.4, 0, 1.35], [1.1, 1.35, 0, 1.35], [3.7, 1.2, 0, 1.2]],
  [[3.0, 1.6, 0, 1.35], [4.55, 1.65, 0, 1.35], [6.1, 1.65, 0, 1.35], [7.6, 1.6, 0, 1.35], [9.05, 1.5, 0, 1.2]],
  [[-7.1, 0.3, 0, 1.4], [-4.95, 0.3, 0, 1.4], [-2.8, 0.3, 0, 1.4], [2.55, 0.3, 0, 1.4], [4.7, 0.3, 0, 1.3]],
  [[-2.5, 1.6, 0, 1.4], [2.7, -2.1, 0.75, 1.5], [5.0, -1.3, 0.5, 1.5], [5.9, 0.7, 0, 1.4], [3.0, 1.4, 0, 1.25]],
  [[-5.3, 0.5, 0, 1.7], [3.4, 0.7, 0, 1.7], [-3.0, 1.5, 0, 1.45], [5.4, -1.0, 0.75, 1.55], [1.0, 1.9, 0, 1.2]]];
// a phone is narrow: there some of them stand higher, behind what they work with
const ATP = [null,
  [[-3.5, 1.2, 0, 1.75], [-3.4, -2.1, 1.75, 1.7], [-0.1, -2.9, 2.75, 1.7], [3.5, -2.1, 1.75, 1.65], [3.9, 0.8, 0, 1.5]],
  [[-3.9, 1.0, 0, 1.5], [2.35, 1.35, 0, 1.45], [5.35, 1.25, 0, 1.45], [3.3, -2.9, 1.75, 1.4], [6.2, -2.9, 1.25, 1.3]],
  [[-6.2, 1.2, 0, 1.28], [-3.6, 1.35, 0, 1.28], [-1.1, 1.4, 0, 1.28], [1.5, 1.35, 0, 1.28], [4.1, 1.2, 0, 1.15]],
  [[2.7, 2.0, 0, 1.35], [4.4, 2.05, 0, 1.35], [6.1, 2.0, 0, 1.35], [7.75, 1.9, 0, 1.35], [9.3, 1.8, 0, 1.2]],
  [[-6.85, 0.3, 0, 1.3], [-4.75, 0.3, 0, 1.3], [-2.7, 0.3, 0, 1.3], [2.55, 0.3, 0, 1.3], [4.6, 0.3, 0, 1.25]],
  [[-2.9, 1.9, 0, 1.4], [3.5, -2.1, 1.0, 1.5], [5.8, -1.6, 0.75, 1.45], [5.5, 0.9, 0, 1.35], [2.9, 1.6, 0, 1.25]],
  [[-5.4, 0.5, 0, 1.7], [4.3, 0.8, 0, 1.6], [-3.2, 1.7, 0, 1.45], [5.4, -1.2, 1.0, 1.55], [0.6, 1.9, 0, 1.2]]];

export function createFigures(ctx, kit) {
  const { mats, phone } = ctx;
  const { keep, place, shade, glow, cord, still, PX, SMALL } = kit;

  // ---- the five. lift, turn and dim: what the stop they are at does with them
  const figs = ORDER.map((id, i) => {
    const fit = FIT[id], orb = id === 'xai';
    const p = orb ? null : kit.prop(world(id).art.hero, 1, [fit.cx, 1 - fit.foot]);
    const ball = orb ? new Mesh(keep(new SphereGeometry(0.5, 48, 32)), keep(mats.orb({ side: -1 }))) : null;
    if (ball) { ball.visible = false; place(ball); }
    const mat = keep(mats.glass(owner(id), { halfH: FLOOR.h / 2, side: -1 }));
    const slabs = Array.from({ length: 11 }, () => { const m = new Mesh(slabGeometry(), mat); m.renderOrder = 4.4; m.visible = false; return place(m); });
    return { i, p, ball, fit, slabs, x: 0, y: T, z: Z, h: 0, s: 1, lift: 0, turn: 0, dim: 0, b: 0, pile: 0, show: 0 };
  });
  const hand = (g, out, side = 0, up = 0.5) => out.set(g.x + side * g.s, g.y + g.lift + up * g.s, g.z + 0.3);

  const ROWX = phone ? [-4.9, -2.45, 0, 2.45, 4.9] : ROW.map((q) => q[0]), ROWH = phone ? [2.0, 2.7, 3.2, 2.7, 2.0] : ROW.map((q) => q[2]);
  const ROWZ = phone ? ROW.map(() => -12.3) : ROW.map((q) => q[1]);
  // where figure i belongs at stop k. b: what it stands on
  function station(k, i, o) {
    if (!k) { o.x = ROWX[i]; o.z = ROWZ[i]; o.h = ROWH[i]; o.s = ROW[i][3] * (phone ? 0.75 : 1); o.b = 0; return; }
    const s = (phone ? ATP : AT)[k][i];
    o.x = S(k) + s[0] * PX; o.z = Z + s[1]; o.h = s[2]; o.s = s[3] * SMALL; o.b = k === 5 ? STEP5 : 0;
  }
  const s0 = {}, s1 = {};
  // behind the bench at first, then they hop along it with you
  function walk({ f, time, began }) {
    const j0 = Math.min(6, Math.floor(f)), e0 = f - j0;
    for (const g of figs) {
      const i = g.i, e = easeIO(span(e0, 0.03 * i, 0.82 + 0.045 * i));
      station(j0, i, s0); station(j0 + 1, i, s1);
      g.x = lerp(s0.x, s1.x, e); g.z = lerp(s0.z, s1.z, e); g.h = lerp(s0.h, s1.h, e); g.s = lerp(s0.s, s1.s, e); g.b = lerp(s0.b, s1.b, e);
      const up = clamp01((began - 0.9 - i * 0.12) / 0.6); g.s *= smooth(up / 0.25);
      g.pile = g.h * easeOut(up); g.y = T + g.b + g.pile; g.show = up > 0 ? 1 : 0; g.dim = 0;
      g.lift = 0.55 * Math.abs(Math.sin(e * Math.PI * 3)) * (e < 1 ? 1 : 0) + 2.2 * (1 - easeOut(up)) * (up > 0 ? 1 : 0)
        + still * 0.035 * Math.abs(Math.sin(time * 1.5 + i * 1.3));
      g.turn = still * 0.025 * Math.sin(time * 0.9 + i * 2.1) - 0.1 * Math.sin(e * Math.PI * 2) * (j0 ? 1 : 0.5);
    }
  }
  // the five and their glass, now that everybody knows where they are
  function draw(time) {
    for (const g of figs) {
      for (let k = 0; k < g.slabs.length; k++) {
        const m = g.slabs[k]; m.visible = g.show > 0 && g.pile > (k + 0.55) * PILE;
        if (m.visible) { m.position.set(g.x, T + (k + 0.5) * PILE, g.z); m.scale.set(SLAB * lerp(0.86, 1, clamp01(g.s / 2.2)), SLAB, SLAB * 0.8); }
      }
      shade(g.x, g.z, g.h > 0.3 ? 2.0 : g.s * 0.95, 0.42 * g.show * (g.h > 0.3 ? 1 : 1 - Math.min(0.7, g.lift)), T + g.b);
      const y = g.y + g.lift, k = 1 - g.dim;
      if (g.p) {
        g.p.show = g.show; g.p.x = g.x; g.p.y = y; g.p.z = g.z; g.p.w = g.s * g.fit.w; g.p.turn = g.turn;
        g.p.mesh.material.uniforms.uTint.value.setRGB(k, k * lerp(0.96, 1, k), k * lerp(0.92, 1, k));
      } else if ((g.ball.visible = g.show > 0)) {
        g.ball.position.set(g.x, y + g.s * 0.49, g.z); g.ball.scale.setScalar(g.s * 0.98); g.ball.lookAt(ctx.camera.position); g.ball.rotateZ(-g.turn);
        const u = g.ball.material.uniforms;
        u.uBlink.value = Math.sin(time * 0.9) > 0.985 && still ? 0.08 : 1 - 0.75 * g.dim;
        u.uLook.value.set(ctx.input.x * 0.36 * still, -ctx.input.y * 0.24 * still + 0.02 - 0.3 * g.dim, 1).normalize();
      }
    }
  }

  // ---- the gold thread: off its spool, past all seven, and up to each of the five
  const spool = phone ? null : kit.prop('lanterns-5', 1.9, [0.5, 0.96]);
  // on a phone it lies behind the things, so it never crosses them
  const THREAD = phone ? -10.2 : -6.99, wave = (x) => THREAD + 0.06 * Math.sin(x * 1.43), long = [];
  if (!phone) long.push([-15.95, T + 0.05, -8.6], [-15.45, T + 0.055, -8.2], [-14.95, T + 0.055, -7.45]);
  for (let i = 0; i <= 26; i++) { const x = -14.3 + (30.6 * i) / 26; long.push([x, T + 0.055, wave(x)]); }
  const over = phone ? null : [17.36, T - 1.25, -7.12];      // it hangs over the far end of the bench, with a tassel
  if (over) long.push([17.02, T + 0.055, -7.02], [17.28, T - 0.03, -7.04], [17.35, T - 0.4, -7.08], over);
  const line = cord(long, { r: phone ? 0.045 : 0.058, seg: 260 });
  const tassel = new Group(); tassel.visible = false; place(tassel);
  if (over) {
    const gold = keep(mats.core(GOLD, { side: -1 })); tassel.position.set(...over);
    const head = new Mesh(keep(new SphereGeometry(0.13, 16, 12)), gold), skirt = new Mesh(keep(new CylinderGeometry(0.09, 0.19, 0.62, 14)), gold);
    const knot = new Mesh(keep(new TorusGeometry(0.105, 0.028, 8, 20).rotateX(Math.PI / 2)), keep(mats.core(RED, { side: -1 })));
    head.position.y = -0.08; knot.position.y = -0.2; skirt.position.y = -0.5; tassel.add(head, knot, skirt);
  }
  const GAP = phone ? [-4.0, -2.2, 0.2, 2.2, 4.4] : [-11, -6.6, 2.2, 6.6, 11];      // between which things each goes up
  const strands = ROW.map((_, i) => {
    const gx = GAP[i], x = ROWX[i], z = ROWZ[i] + 0.98 * SLAB, y = T + ROWH[i] + 0.05, z0 = wave(gx);
    return cord([
      [gx, T + 0.055, z0], [gx + 0.1, T + 0.35, lerp(z0, z, 0.12)], [lerp(gx, x, 0.3), lerp(T, y, 0.45), lerp(z0, z, 0.4)],
      [lerp(gx, x, 0.72), lerp(T, y, 0.9), lerp(z0, z, 0.75)], [x, y, z], [x, y + 0.02, z - 0.35],
    ], { r: phone ? 0.04 : 0.058 });
  });
  const a = kit.R.clone();
  // open: how much of the opening is left. tie: seconds since the walk came to it
  function thread({ f, time, began, tie, open }) {
    line.set(easeIO(clamp01((began - 1.2) / 1.7)));
    if (over) {
      const k = clamp01((began - 2.85) / 0.35);
      tassel.visible = k > 0; tassel.scale.setScalar(Math.max(0.01, backOut(k, 1.6))); tassel.rotation.z = still * 0.07 * Math.sin(time * 1.2);
    }
    if (spool) {      // away at the notebook, where Claude stands in its place
      const w = Math.max(open, smooth(span(f, 1.4, 1.75))) * smooth((began - 0.15) / 0.2);
      spool.show = w > 0.02 ? 1 : 0; spool.x = -16.05; spool.z = -8.5; spool.y = T; spool.w = 1.9 * w;
      shade(-16.2, -8.5, 1.5 * w, 0.4 * spool.show);
    }
    for (let i = 0; i < 5; i++) {
      strands[i].set(open * easeIO(clamp01((tie - 1.6 - i * 0.16) / 0.95)));
      const go = (time * 0.32 + i * 0.27) % 1.6;      // a light runs up each
      if (still && go < 1 && tie > 3.4 && open > 0.6) { strands[i].path.getPoint(go, a); glow(a.x, a.y, a.z + 0.1, 0.75, 0.95 * open * smooth((tie - 3.4) / 0.4), PALE, 7); }
    }
  }

  return {
    figs, hand, walk, thread, draw,
    leave() {
      tassel.visible = false;
      for (const g of figs) { for (const m of g.slabs) m.visible = false; if (g.ball) g.ball.visible = false; }
    },
  };
}
