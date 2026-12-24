// The nine layers: a stack of glass in the colours of tea, pale at the top and dark at the bottom. Each floor in turn
// opens like a small stage with its paper object on it, the camera moves around in three acts, and on the way down the
// day turns into a lantern-lit night: the part you talk to is in the light, the part that does the work is below.
import { Vector3 } from 'three';
import { clamp01, easeIO, easeOut, lerp, smooth, span } from '../core/clock.js';
import { $$ } from '../core/dom.js';
import { createWalk } from '../core/walk.js';
import { createTower, FLOOR } from '../scene/stack.js';
import { SUN } from '../scene/studio.js';
import { owner } from '../worlds/index.js';

const N = 9, GAP = 1.42, M = 2;                      // M: the places before the first floor (someone asks the top for an app)
const TEA = ['#F6E9C4', '#F0D79A', '#E7C06D', '#DCA54A', '#CB8833', '#B26C26', '#91511E', '#6F3B19', '#4C2816'];
// where the camera stands for each floor: degrees around the stack, how far, how high over the floor
// (high floors are seen from about their own height, with the words on the wall. The low ones from above, with the words on the mats)
const VIEWS = [[-15, 13.2, 1.15], [-26, 12.6, 0.95], [-20, 12.8, 1.0], [-4, 12.2, 0.85], [-24, 11.8, 0.8], [24, 12.6, 2.3], [-31, 12.8, 2.2], [-22, 12.6, 2.3], [-12, 12.8, 2.4]];
const LATE = [-0.62, 0.42, -0.5];                    // where the lamp stands further down
// each floor's object: how wide it stands, how far right of the middle
const THINGS = [['layer-interface', 1.02], ['layer-voice', 1.12], ['layer-router', 1.42], ['layer-harness', 1.2], ['layer-model', 1.16], ['layer-tools', 1.42], ['layer-compute', 1.08], ['layer-delegation', 1.0], ['layer-memory', 0.98]];

export function create(ctx, el, sec) {
  const { rig, row, studio, house } = ctx;
  const sp = createTower(ctx, { id: 'specimen', owner: owner('house'), cells: Array.from({ length: N }, () => ({ s: 'solid', g: [] })), ownerOf: owner });
  sp.group.visible = false;
  ctx.scene.add(sp.group);
  sp.floors.forEach((f, k) => ctx.mats.setOwner(f.mat, { glass: TEA[k], rim: '#FFF4DA', glow: '#FFD894' }));
  sp.edge = 0;
  const base = (k) => FLOOR.h / 2 + (N - 1 - k) * (FLOOR.h + FLOOR.gap0);

  const cam = (k) => {
    const [az, r, up] = VIEWS[k], y = base(k);
    // (a phone looks from further off, with the stack over the words at its foot)
    return ctx.phone ? rig.orbit(az * 0.5, r * 1.5, y + up, [0, y + 0.35, 0], { cy: 0.32 }) : rig.orbit(az, r, y + up, [0, y + 0.62, 0], { cx: 0.655, cyd: 0.55 });
  };
  const note = { x: 0.1, y: 0.445, w: 0.255, depth: 12, skip: 'number' }, low = { ...note, y: 0.53 };
  // the words of a high floor stand beside its number, so all of them are on the wall. In a window too narrow for both they stand under it
  const wide = () => innerWidth / innerHeight > 1.55, besideX = () => 0.1 + 0.285 * (innerHeight / innerWidth);
  const high = { ...note, get x() { return wide() ? besideX() : note.x; }, get y() { return wide() ? 0.128 : note.y; }, get w() { return wide() ? Math.min(0.255, (innerWidth / innerHeight > 1.7 ? 0.49 : 0.47) - besideX()) : note.w; } };
  // the number is paint on the far wall: big, quiet, and slow to move
  const number = { x: 0.096, y: 0.1, w: 0.4, depth: 30, only: 'number', order: -5, depthTest: false, tone: ['#DDBB8C', '#474C82'] };
  const end = () => (ctx.phone ? rig.orbit(-8, 26, 3.4, [0, 1.6, 0], { cy: 0.3 }) : rig.orbit(-9, 17.5, 3.6, [0, 1.75, 0], { cx: 0.68, cyd: 0.55 }));
  // someone asks the very top for an app. Then where they are, and where it would be built
  const ask = () => (ctx.phone ? rig.orbit(-8, 22, 3.4, [0, 2.4, 0], { cy: 0.3 }) : rig.orbit(-17, 15.4, 3.7, [0.1, 2.75, 0], { cx: 0.64, cyd: 0.56 }));
  const wrong = () => (ctx.phone ? rig.orbit(8, 21, 2.7, [0, 1.8, 0], { cy: 0.3 }) : rig.orbit(-29, 13.8 * (1 + 0.6 * Math.max(0, 1.6 - ctx.camera.aspect)), 2.3, [0.1, 2.0, 0], { cx: 0.62 - 0.2 * clamp01(1.85 - ctx.camera.aspect), cyd: 0.55 }));
  const places = [{ cam: ask, note: { ...note, y: 0.22 }, night: 0 }, { cam: wrong, note: { ...note, y: 0.24 }, night: 0 }, ...VIEWS.map((_, k) => ({ cam: () => cam(k), note: k < 5 ? high : low, also: [number], night: [0, 0, 0.1, 0.24, 0.36, 0.74, 0.9, 1, 1][k] })), { cam: end, note: { ...note, y: 0.42, w: 0.36 }, night: 1 }];
  const seam = () => rig.stops.row;
  const walk = createWalk(ctx, el, sec, places, { from: seam, to: seam });

  const things = THINGS.map(([name, w]) => house.prop(name, { w, pivot: [0.5, 1], sway: 0, order: 6 }));
  const birds = [-1, 1].map((d) => ({ d, p: house.prop('layer-delegation', { w: 0.8, sway: 0.06, order: 6 }) }));
  const branch = house.prop('branch', { w: 7.4, pivot: [1, 0], sway: 0.012, order: 12 });
  // what is said, on strips of cut paper, and what comes out
  const spoken = Array.from({ length: 4 }, () => new Vector3());
  let asked = 0;                                     // seconds since you asked
  const said = ctx.phone ? [] : $$('.ail-said li', el).map((li, k) => ctx.ink.note([{ t: li.textContent, face: k < 2 ? 'voice' : 'tag', rule: k < 2 ? 0 : 0.03 }], { w: 0.3, slip: '#FBF5E6', tone: ['#1B1713'], accent: ['#B4532A'], night: 0, order: 14, at: () => mouth(k) }).hang(k < 2 ? ask : wrong));
  const ball = house.prop('built-4', { w: 1.05, order: 7 });
  function mouth(k) {
    const f = sp.floors, v = spoken[k];
    if (k === 0) { const e = easeOut(clamp01(asked / 1.3)); return v.set(lerp(-4.1, -1.35, e), lerp(5.6, 3.35, e) + 0.35 * Math.sin(Math.PI * e), 1.4); }
    if (k === 1) return v.set(0.5, 3.75 + 0.12 * easeOut(clamp01((asked - 1.9) / 0.5)), 1.3);
    return v.set(FLOOR.w / 2 + 0.12, f[k === 2 ? 1 : 4].y, FLOOR.w / 2);
  }
  const raise = new Array(N).fill(0), up = new Array(N).fill(0);
  const lamp = new Vector3();

  return {
    stops: walk.stops,
    leave() { walk.leave(); asked = 0; for (const note of said) note.on = false; sp.group.visible = false; },
    update(t, dt, u) {
      walk.update(u);
      const g = walk.f - M;                                                       // the floor we are on
      const end9 = smooth(span(g, 8.2, 9)), out = smooth(span(u, walk.at[N + M] + 0.2, sec.screens - 0.05));
      const here = smooth(span(u, 0.06, walk.at[0] * 0.8)) * (1 - out);
      // the five step aside for the one, and come back when it is done
      for (const tw of row.towers) {
        const side = Math.sign(tw.x) || 0;
        tw.shift = side * 26 * here * here; tw.show = side ? 1 : 1 - smooth(here * 1.6);
        tw.lid.show = here < 0.05 || side ? 1 : 0; tw.char.scale = side ? 1 : 1 - smooth(here * 2);
      }
      sp.reset(); sp.show = smooth(span(here, 0.35, 0.8));

      // the open floor: everything above it lifts, so its object has room to stand
      const f = Math.min(8, g);
      asked = walk.i === 0 ? asked + dt : walk.f > 0 ? 99 : asked;       // (once told, it stays told)
      if (ctx.reduced && asked) asked = 99;
      const wrongNow = walk.k(1), hears = walk.i === 0 ? span(asked, 1.2, 1.5) : 0;
      sp.open = 0.34 * wrongNow;
      let sum = 0;
      for (let k = N - 1; k >= 0; k--) {
        raise[k] = sum;
        up[k] = smooth(1 - Math.abs(f - k) * 1.25) * here * (1 - end9);
        sum += k > 0 ? GAP * up[k] : 0;
      }
      const beat = ctx.reduced ? 0 : ctx.time;
      sp.floors.forEach((fl, k) => { fl.raise = raise[k]; fl.lit = 0.34 * up[k] * (0.5 + 0.5 * studio.nightNow) + (k < 2 ? 0.5 * hears * (0.7 + 0.3 * Math.sin(beat * 9)) : 0) + (k === 4 ? 0.55 * wrongNow * (0.75 + 0.25 * Math.sin(beat * 2.2)) : 0); fl.dim = wrongNow * (k === 4 || k === 1 ? 0 : 0.45); });
      sp.apply(dt);
      const cast = studio.casters[5];
      cast.x = 0; cast.z = 0; cast.h = sp.floors[0].y + raise[0]; cast.gap = FLOOR.gap0 + sum / 9; cast.amt = sp.show; cast.color.set('#D9A54C');

      things.forEach((p, k) => {
        const o = smooth(span(up[k], 0.45, 0.95));
        p.show = o; p.x = 0; p.z = 0.35; p.y = sp.floors[k].y + raise[k] + FLOOR.h / 2 + 0.01 + (1 - o) * 0.16;
        p.w = THINGS[k][1] * (0.9 + 0.1 * o);
      });
      things[7].y += 0.32;
      for (const b of birds) { const o = smooth(span(up[7], 0.5, 1)); b.p.show = o; b.p.x = b.d * lerp(0.2, 1.75, easeIO(o)); b.p.y = things[7].y + 0.25 + 0.5 * o + (b.d > 0 ? 0.32 : 0) + (ctx.reduced ? 0 : 0.07 * Math.sin(ctx.time * 1.1 + b.d)); b.p.z = b.d > 0 ? -0.4 : 0.7; b.p.w = 0.62; }
      branch.show = smooth(span(here, 0.4, 1)) * (1 - smooth(span(g, 2.4, 3))) * 0.98;
      branch.x = 6.3; branch.y = 6.4; branch.z = 1.5;

      // what you said, and the ball it becomes
      said.forEach((note, k) => { note.on = k < 2 ? walk.i === 0 && asked > (k ? 1.9 : 0.35) : walk.i === 1; if (note.on || note.group.visible) note.move(mouth(k)); });
      const pop = walk.i === 1 ? 1 : easeOut(clamp01((asked - 2.7) / 0.45)), fall = clamp01((asked - 2.7) / 0.7);
      ball.show = here * smooth(pop) * (1 - smooth(span(walk.f, 1.05, 1.5)));
      ball.x = lerp(1.2, 2.55, easeOut(fall)); ball.y = 0.5 + 2.2 * (1 - fall) * (1 - fall) + 0.42 * Math.abs(Math.sin(fall * Math.PI * 1.5)) * (1 - fall); ball.z = 1.5; ball.turn = -2.4 * easeOut(fall);

      studio.lamp.set(...SUN).lerp(lamp.set(...LATE), smooth(span(g, 1, 4)));
    },
    dispose() { walk.dispose(); for (const p of things) p.drop(); for (const b of birds) b.p.drop(); branch.drop(); ball.drop(); for (const note of said) note.drop(); sp.dispose(); },
  };
}
