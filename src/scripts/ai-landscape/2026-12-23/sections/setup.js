// My setup, in the workshop in the morning: one long workbench with seven things on it, and the five figures standing behind
// it on their stacks, tied to it by one gold thread. Then the walk goes along the bench. At each stop one thing jumps out
// of its drawer, the figures come along, and the thing does its work for all of them. The parts are in setup/.
import { clamp01, smooth, span } from '../core/clock.js';
import { $$ } from '../core/dom.js';
import { createTouch } from '../core/touch.js';
import { createWalk } from '../core/walk.js';
import { createBench } from './setup/bench.js';
import { createFigures } from './setup/figures.js';
import { createKit, S, Z } from './setup/kit.js';
import { createNotebook, createRepos, createSkills } from './setup/knowledge.js';
import { createComputer, createSafe } from './setup/power.js';
import { createBoard, createStorage } from './setup/sharing.js';
import { createThings } from './setup/things.js';

const GATHER = 0.3;          // seconds in which what was handed out goes away, before it is handed out again
const PAUSE = 0.45;          // seconds without a scroll before the scene goes on by itself to the nearer stop

export function create(ctx, el, sec) {
  const { rig, row, phone, reduced } = ctx;

  // ---- eight places to stand: the whole bench, then each of the seven. fit: how much of the bench a narrower window still shows
  const at = (k, dx = 0) => S(k) + dx;
  const cams = phone ? [
    () => rig.orbit(-7, 40, 25, [0.1, 7.5, -10], { cy: 0.42, fit: 14.3 }),
    () => rig.orbit(-12, 30, 18, [at(1), 7.6, Z], { cy: 0.37, fit: 8.6 }),
    () => rig.orbit(14, 30, 15, [at(2, 1.0), 7.3, Z], { cy: 0.42, fit: 10 }),
    () => rig.orbit(-12, 30, 15, [at(3, -0.2), 7.7, Z], { cy: 0.42, fit: 9.8 }),
    () => rig.orbit(22, 30, 17, [at(4, 2.05), 7.2, Z], { cy: 0.42, fit: 9.8 }),
    () => rig.orbit(8, 30, 15.5, [at(5, -0.3), 7.7, Z], { cy: 0.42, fit: 9.7 }),
    () => rig.orbit(3, 30, 21, [at(6, -0.05), 7.0, Z], { cy: 0.42, fit: 10.3 }),
    () => rig.orbit(15, 30, 12.5, [at(7, 0.2), 8.2, Z], { cy: 0.365, fit: 9.4 }),
  ] : [
    () => rig.orbit(-15, 40, 14.6, [-0.2, 7.6, -9.6], { cyd: 0.6, fit: 35 }),
    () => rig.orbit(-16, 17.7, 13.0, [at(1), 6.95, Z], { cx: 0.41, cyd: 0.475, fit: 13.5 }),
    () => rig.orbit(20, 18.4, 10.4, [at(2), 7.0, Z], { cx: 0.385, cyd: 0.49, fit: 16.7 }),
    () => rig.orbit(-14, 18.5, 7.5, [at(3), 7.75, Z], { cx: 0.585, cyd: 0.445, fit: 13.9 }),
    () => rig.orbit(27, 20.2, 12.8, [at(4, 0.2), 7.0, Z], { cx: 0.235, cyd: 0.53, fit: 14.3 }),
    () => rig.orbit(11, 19.4, 6.9, [at(5), 7.75, Z], { cx: 0.585, cyd: 0.435, fit: 14.6 }),
    () => rig.orbit(-9, 16.4, 15.2, [at(6), 6.8, Z], { cx: 0.52, cyd: 0.48, fit: 16.4 }),
    () => rig.orbit(19, 19.6, 9.0, [at(7), 8.0, Z], { cx: 0.575, cyd: 0.405, fit: 15.4 }),
  ];
  const NOTE = { x: 0.06, y: 0.1, w: 0.27, depth: 14 };
  const notes = [
    { x: 0.325, y: 0.05, w: 0.345, depth: 26 }, { ...NOTE, x: 0.69, y: 0.07 }, { ...NOTE, x: 0.66, y: 0.08 }, { ...NOTE, y: 0.09 },
    { ...NOTE, x: 0.655, y: 0.055, w: 0.29 },
    { ...NOTE, y: 0.11, get w() { return Math.max(NOTE.w, 0.48 / ctx.camera.aspect); } }, NOTE, NOTE];      // wider in a narrow window, or its last line is behind the heads
  const far = phone ? () => rig.orbit(-4, 44, 20, [0, 7.8, -10], { cy: 0.42, fit: 15.5 }) : () => rig.orbit(-6, 44, 16, [0.2, 7.8, -9.6], { cyd: 0.56, fit: 40 });
  const walk = createWalk(ctx, el, sec, cams.map((cam, k) => ({ cam, note: notes[k], night: 0 })), { doors: [true, true], set: 'bench', from: far, to: far });

  // ---- the moment the scene is in, read by every part each frame
  const now = {
    f: 0, at: -1,                                    // where on the walk the scene is (2.4: on the way from stop 2 to 3), and the stop it is at
    time: 0, dt: 0,
    began: 0, tie: 0, open: 1,                       // seconds since you came in, and to the first stop. How much of the opening is left
    age: new Array(8).fill(0),                       // seconds since the walk came to each stop
    relay: 0,                                        // 0 the weak computer is out, 1 the strong one
    near: (k) => smooth(1.6 - Math.abs(now.f - k) * 2.6),
    // hand it all out again at stop k: what is out goes away first (stay goes to 0), then its time starts over at `from`
    again(k, from) { if (!reduced && call[k] <= 0) { call[k] = GATHER; starts[k] = from; } },
    away: (k) => call[k] > 0,
    stay: (k) => (now.away(k) ? smooth(call[k] / GATHER) : 1),
  };
  const call = new Array(8).fill(0), starts = new Array(8).fill(0);

  // ---- the workshop, and the seven things in the order of the walk
  const names = $$('.ail-kit li', el).map((li) => [$$('i', li)[0].textContent, $$('span', li)[0].textContent]);
  const touch = createTouch(ctx, el), kit = createKit(ctx), bench = createBench(ctx, kit);
  const things = createThings(ctx, kit, bench, touch, names, (k) => ctx.scrollTo('setup', walk.at[k]));
  const five = createFigures(ctx, kit);
  const shop = { kit, bench, things, five, touch, now, el };
  const stops = [
    createNotebook(ctx, shop), createRepos(ctx, shop), createSkills(ctx, shop), createSafe(ctx, shop),
    createComputer(ctx, shop), createStorage(ctx, shop), createBoard(ctx, shop)];
  const hovers = new Array(8).fill(0);

  // The scene follows the scroll. When that rests between two stops, the scene (not the camera) finishes the move to the
  // nearer one, so nothing is left hanging over its open drawer. It lets go again as soon as the scroll moves on
  let still = 0, settle = 0, short = 0;      // short: how far from the nearer stop the scroll was left
  function follow(dt) {
    still = ctx.clock.moving ? 0 : still + dt;
    settle = clamp01(settle + (still > PAUSE ? dt / 0.7 : -dt / 0.25));
    const near = Math.round(walk.f);
    if (still > PAUSE) short = near - walk.f;
    now.f = Math.min(7, Math.max(0, walk.f + short * smooth(settle)));
    now.at = walk.i < 0 && settle >= 1 && walk.f > 0 && walk.f < 7 ? near : walk.i;      // not at the doors
  }
  let active = false;
  function read(dt) {
    follow(dt);
    const { age } = now, f = now.f;
    if (!active) { active = true; bench.enter(); if (walk.f > 0.03) now.began = 99; }      // somebody who lands further on finds it all in place
    now.dt = dt; now.time = ctx.time;
    if (now.at >= 0 || now.began) now.began += dt;
    now.tie = now.at === 0 ? now.tie + dt : Math.abs(f) > 0.3 ? 0 : now.tie;
    for (let k = 1; k < 8; k++) {
      if (now.at === k) age[k] += dt; else if (Math.abs(f - k) > 0.72) age[k] = 0;
      if (call[k] > 0) { call[k] -= dt; if (call[k] <= 0) age[k] = starts[k]; }
      if (reduced) age[k] = 99;
      hovers[k] = stops[k - 1].spot ? stops[k - 1].spot.hover : 0;
    }
    if (reduced) { now.began = 99; if (f < 0.5) now.tie = 99; }
    now.open = 1 - smooth(span(f, 0.05, 0.7));
  }

  return {
    stops: walk.stops,
    update(t, dt, u) {
      for (const tw of row.towers) tw.show = 0;
      walk.update(u);
      read(dt);
      kit.begin();
      things.update(now, hovers);          // the drawers, and what jumps out of them
      five.walk(now);                      // where the five are
      for (const s of stops) s.update();   // what each thing does for them
      five.thread(now);
      bench.drift(now);
      five.draw(now.time);
      kit.end();
      touch.update(dt);
    },
    leave() {
      walk.leave(); touch.leave(); active = false; still = settle = 0;
      now.began = now.tie = 0; now.age.fill(0); call.fill(0);
      for (const part of [kit, bench, five, ...stops]) part.leave();
    },
    dispose() { walk.dispose(); touch.dispose(); kit.dispose(); },
  };
}
