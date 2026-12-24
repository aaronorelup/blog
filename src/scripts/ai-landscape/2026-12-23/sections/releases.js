// New since November, told the Tanabata way: every release is a strip of washi on a gold cord, its name on the front and what it is on the back.
// Touch one and it turns round and comes to you. Left alone they turn one after the other: the wind turns the new models, and among the new
// things to do Skydive's own pointer comes down on its parachute and clicks them for you. The mouse makes wind. Its parts are in releases/.
import { Group, Vector3 } from 'three';
import { clamp01, damp } from '../core/clock.js';
import { $$ } from '../core/dom.js';
import { createTouch } from '../core/touch.js';
import { createWalk } from '../core/walk.js';
import { createBamboo, createBeams, createPetals, createView, drawShade, HANG, HANG_PHONE } from './releases/grove.js';
import { createPaper } from './releases/paper.js';
import { createPaints } from './releases/shaders.js';
import { createSkydive, GORES } from './releases/skydive.js';
import { createCords, createStrips } from './releases/strips.js';

const DROP = 0.1;                                      // seconds between two strips arriving
const READ = [3.4, 2.7], SHOW = 3.9, LEAD = 1.3;       // seconds: before they start to turn by themselves, for each back, and for the parachute to get to the next one
const HOLD = 6.5;                                      // seconds a strip you pressed stays open once your mouse has left it
const BOTH = [0, 1];

// The same dice every time, so the grove is the same grove
function createDice(seed) {
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  rnd.start = (n) => { seed = n; };
  return rnd;
}

export function create(ctx, el, sec) {
  const { rig, row, scene, input, phone, clock } = ctx, still = ctx.reduced;
  // (on a phone it looks up, so the words at the foot stand on the plain morning sky)
  const cams = phone
    ? [rig.orbit(-7, 15, 1.6, [7.2, 6.7, 0], { cx: 0.5, cy: 0.33 }), rig.orbit(8, 14.4, 1.3, [-7.2, 6.4, 0], { cx: 0.5, cy: 0.33 })]
    : [rig.orbit(-15, 15.4, 1.7, [8, 4.35, 0], { cx: 0.665, cyd: 0.5 }), rig.orbit(19, 14, 1.5, [-8, 5.35, 0], { cx: 0.335, cyd: 0.5 })];
  // The words of the second stop are as wide as their title in any window, so they stay between the last strip and the page's
  // own rail. In a narrower window there is no room there, so they go under it, and the parachute waits over them
  const shape = () => window.innerWidth / window.innerHeight, low = () => shape() < 1.85;
  const words = {
    x: () => (low() ? 0.662 : 0.72 - 0.018 * clamp01((2.08 - shape()) / 0.48)),
    y: () => (low() ? 0.575 : 0.34),
    w: () => (0.403 / shape()) * Math.min(1, 0.72 + 0.28 * ((shape() - 1) / 0.6)),
  };
  const walk = createWalk(ctx, el, sec, [
    { cam: cams[0], note: { x: 0.095, y: 0.33, w: 0.215, depth: 21 }, night: 0 },
    { cam: cams[1], note: { x: words.x(), y: words.y(), w: words.w(), depth: 21 }, night: 0 },
  ], { doors: [true, true], set: 'bamboo' });
  if (walk.notes[1]) Object.defineProperties(walk.notes[1].spec, { x: { get: words.x }, y: { get: words.y }, w: { get: words.w } });      // (and after the window changes its shape)

  // ---- the things in it (they share one pair of dice: made in another order it is another grove)
  const touch = createTouch(ctx, el);
  const root = new Group(); root.visible = false; scene.add(root);
  const rnd = createDice(7), table = phone ? HANG_PHONE : HANG, view = createView(ctx);
  const paints = createPaints(ctx, drawShade(rnd)), shared = { root, paints, rnd, view, table };
  const items = $$('[data-stop]', el).flatMap((block, g) => $$('.ail-strips li', block).map((li, i) => {
    const said = (tag) => li.querySelector(tag).textContent.trim();
    return { li, g, i, name: said('b'), day: said('i'), line: said('span'), co: li.dataset.co };
  }));
  const right = (g) => (g ? words.x() - 0.035 : 0.952);      // how far an open strip may reach
  let picked = null, held = 0;                               // the strip you pressed, and how long you have left it alone
  const cords = createCords({ ...shared, most: items.length * 4 + GORES });
  const bamboo = createBamboo(ctx, shared);
  const strips = createStrips(ctx, {
    ...shared, items, cords, touch, bobs: bamboo.bobs, paper: createPaper(ctx, rnd),
    room: (g) => (phone ? [0.03, 0.97] : [g ? 0.02 : 0.335, right(g)]),
    near: () => clock.s > sec.s0 - 0.45 && clock.s < sec.s1 + 0.45,
    tap(p) { picked = picked === p ? null : p; held = 0; if (!still) p.vz -= 0.5; },      // (the paper gives under your finger)
  });
  const beams = createBeams(ctx, shared), petals = createPetals(ctx, shared);
  const skydive = createSkydive(ctx, { ...shared, cords, low, edge: () => right(1) });

  // Everything gets its place in this window, and again when the window changes its shape
  let laid = 0;
  function layout() {
    const { aspect } = ctx.camera;
    if (Math.abs(aspect - laid) < 0.0005) return;
    laid = aspect;
    for (const g of BOTH) {
      view.from(cams[g]);
      const boughs = bamboo.grow(g);
      petals.lay(g, g ? [words.x() - 0.02, words.y() - 0.04, 0.945, words.y() + 0.21] : [0.075, 0.3, 0.33, 0.55]);
      beams.lay(g);
      strips.hang(g, view, boughs, phone ? 1 : Math.min(1, aspect / 2.08));
    }
  }
  layout();

  // ---- what happens. here: seconds at this stop since its strips fell. lit: seconds at it. quiet: since you held a strip
  let stop = -1, here = 0, lit = 0, quiet = 0, turn = 0;
  const arrived = [-1, -1];

  // They fall one after the other once you are nearly there, the nearest first, and hang there from then on
  function arrive(dt) {
    for (const g of BOTH) {
      const past = walk.f > g + 0.6;
      if (arrived[g] >= 0) arrived[g] += dt;
      else if (past || (walk.i === g && (Math.abs(walk.f - g) < 0.2 || lit > 0.9))) {
        let all = true; for (const p of strips.groups[g]) if (!p.drawn) all = false;
        if (all) arrived[g] = still || past ? 99 : 0;
      }
      for (const p of strips.groups[g]) p.age = arrived[g] < 0 ? -1 : arrived[g] - (0.12 + p.i * DROP);
    }
  }

  // Whose turn is it? The one you touch, else one after the other: the wind turns the models, the parachute clicks the rest.
  // With reduced motion only a press turns one, and it stays turned until you press again
  const now = { p: null, next: null, open: false, over: null };      // the strip turned round, the one the parachute is after, has it clicked, the one under your pointer
  function choose(dt, i) {
    let over = null;
    for (const p of strips.all) { p.spot.on = i === p.g && p.age > 0.9; if (p.spot.on && p.spot.over && p.spot.hover > 0.35) over = p; }
    if (still) { show(picked, false); return; }
    if (picked) {
      held = over === picked ? 0 : held + dt;
      if (held > HOLD || (over && over !== picked)) picked = null;   // (a strip you left open goes back by itself, and makes room for the next one you touch)
    }
    const list = i >= 0 ? strips.groups[i] : null, lead = i === 1 ? LEAD : 0, each = SHOW + lead, yours = over || picked;
    if (yours) { turn = (yours.i + 1) * each; quiet = 0; } else if (i >= 0) quiet += dt;      // (they go on with the one after yours)
    const run = list && here > READ[i] && quiet > 1.4;
    if (run) turn += dt;
    const k = Math.floor(turn / each), part = turn % each;
    now.over = over; now.open = part >= lead && part < each - 0.45;
    now.next = run && lead ? list[(part < each - 0.5 ? k : k + 1) % list.length] : null;
    show(yours || (run && now.open ? list[k % list.length] : null), lead && !yours);
  }
  function show(p, clicked) {
    if (p === now.p) return;
    for (const x of [now.p, p]) if (x) { x.li.classList.toggle('is-on', x === p); x.spot.el.style.zIndex = x === p ? '2' : ''; }
    now.p = p;
    if (p && clicked) skydive.click(p);
  }

  // The wind: its own slow breath, and the one your mouse makes. While you walk from one grove to the other a wind of leaves
  // goes with you, and back again when you go back. Gives how far the mouse went since the last frame
  let wind = 0, gust = 0, drift = 0, lastX = null;
  function blow(dt) {
    if (still) return 0;
    let dx = 0;
    const at = input.tx || input.ty ? input.tx : null;      // (a mouse outside the window is put at 0, 0: its way out and its way in are no wind)
    if (lastX !== null && at !== null && input.moved) { dx = Math.max(-0.5, Math.min(0.5, at - lastX)); gust = Math.max(-2, Math.min(2, gust + dx * 1.7)); }
    lastX = at; gust *= Math.exp(-1.15 * dt);
    const s = ctx.time, rush = Math.sin(Math.PI * clamp01(walk.f)), { air } = paints;
    wind = damp(wind, 0.12 + 0.24 * Math.sin(s * 0.37) + 0.18 * Math.sin(s * 0.91 + 2) + gust + 0.3 * input.x - 0.9 * rush, 3.5, dt);
    drift += (0.75 + wind * 1.7) * dt;
    air.uDrift.value.x = drift - 11 * walk.f; air.uDrift.value.z += 0.12 * wind * dt; air.uRush.value = rush; air.uWind.value = wind;
    air.uShadeAt.value.set(0.012 * Math.sin(s * 0.8) + 0.02 * wind, 0.01 * Math.sin(s * 0.63 + 1));
    return dx;
  }
  // A strip your mouse goes past gets a push
  const v = new Vector3();
  function brush(p, dx) {
    v.copy(p.rest).project(ctx.camera);
    const a = (v.x - input.tx) * ctx.camera.aspect, b = v.y + input.ty;
    p.vx += dx * Math.exp(-(a * a + b * b) / 0.3) * 3.3;
  }
  // The bough gives a little as each strip lands
  function bend(g) {
    let bob = still ? 0 : 0.045 * Math.sin(ctx.time * 0.9 + g) + 0.03 * wind;
    for (const p of strips.groups[g]) if (p.age > 0 && p.age < 3) bob -= 0.12 * Math.exp(-p.age * 2.2) * Math.sin(p.age * 8.5);
    bamboo.bobs[g].value = bob;
  }

  return {
    stops: walk.stops,
    leave() {
      walk.leave(); touch.leave(); strips.leave(); skydive.leave(); root.visible = false;
      picked = now.p = null; stop = -1; here = lit = quiet = turn = gust = 0; arrived[0] = arrived[1] = -1; lastX = null;
    },
    update(t, dt, u) {
      walk.update(u);
      root.visible = true;
      for (const tw of row.towers) { tw.show = 0; tw.lid.show = 0; }
      layout();
      const { i } = walk;
      if (i !== stop) { stop = i; here = lit = quiet = turn = 0; picked = null; } else if (i >= 0) { lit += dt; if (arrived[i] >= 0) here += dt; }
      arrive(dt);
      choose(dt, i);
      const dx = blow(dt);
      petals.update(walk.f > 0.5 ? 1 : 0);
      cords.start();
      bend(0); bend(1);
      for (const p of strips.all) {
        const open = p === now.p;
        if (dx && p.spot.on) brush(p, dx);
        strips.swing(p, dt, wind, open, open && (p === picked || p.spot.over));
      }
      // the parachute: to the next strip, a click, then it waits beside it. While you touch something it keeps out of your way
      skydive.update(dt, wind, i === 1 && (still || here > 0.5), now.next, now.open, !turn && !now.over && !picked);
      cords.done();
      touch.update(dt);
    },
    dispose() {
      walk.dispose(); touch.dispose(); scene.remove(root);
      for (const part of [strips, cords, bamboo, beams, petals, skydive, paints]) part.dispose();
    },
  };
}
