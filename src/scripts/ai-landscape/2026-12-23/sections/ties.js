// Who needs whom: a garden pond at night. Five mossy islets, a figure on each with a paper lantern in its colour, and a red
// paper bridge for everything one of them gets from another. This file is the walk past them: where the camera stands, the
// clocks of what happens at each stop, and what can be touched. The things themselves are in ties/.
import { Plane, Raycaster, Vector2, Vector3 } from 'three';
import { clamp01, damp, smooth, span } from '../core/clock.js';
import { createTouch } from '../core/touch.js';
import { createWalk } from '../core/walk.js';
import { createBridges, readTies } from './ties/bridges.js';
import { createIslets, layOut } from './ties/islets.js';
import { createKit, TOP } from './ties/kit.js';
import { createPond } from './ties/pond.js';
import { createWords } from './ties/words.js';

// Where the words of each stop stand in the window, and how much of it they take (h, more in a narrow window)
const NOTES = [{ x: 0.06, y: 0.1, w: 0.3, h: 0.26 }, { x: 0.665, y: 0.07, w: 0.275, h: 0.3 }, { x: 0.06, y: 0.12, w: 0.3, h: 0.2 }, { x: 0.735, y: 0.1, w: 0.215, h: 0.34 }];
const DONE = 99;                                    // a clock at its end
const STIR = 1.5;                                   // where the last stop's clock goes back to when the water is stirred
const HOLD = 7;                                     // seconds that a pressed figure keeps only its own bridges lit

// High in front, high from the left, low by the broken bridge, then down at the water in front of Grok. from, to: the way in
// and out. cx keeps the figures clear of the page's own marks at the right edge, and in a narrow window fit keeps them there and
// off the words. (A phone, upright, looks along the bridges, so all of it fits the narrow window above the words)
function views(rig, phone) {
  if (phone) return {
    from: rig.orbit(-104, 74, 50, [1.6, 0, -1.1], { fov: 31, cy: 0.36 }), to: rig.orbit(6, 26, 2.4, [1.6, -0.4, 3.2], { fov: 30, cy: 0.33 }),
    cams: [
      rig.orbit(-80, 58, 42, [1.6, 0, -1.1], { fov: 33, cy: 0.36 }), rig.orbit(-6, 56, 28, [0.6, 0.8, -2.0], { fov: 30, cy: 0.35 }),
      rig.orbit(-34, 46, 18.5, [-3.85, 0.8, 4.8], { fov: 30, cy: 0.35 }), rig.orbit(9, 34, 3.3, [-0.9, 0.85, -0.4], { fov: 30, cy: 0.315 }),
    ],
  };
  return {
    from: rig.orbit(20, 34, 26, [1.2, 0.4, -1.4], { fov: 36, fit: 39, cx: 0.53, cyd: 0.58 }), to: rig.orbit(-24, 8.6, 0.95, [1.7, -0.5, 4.2], { fov: 34, fit: 11.2, cx: 0.5, cyd: 0.46 }),
    cams: [
      rig.orbit(0, 24.6, 17.6, [1.2, 0.4, -0.4], { fov: 36, fit: 39, cx: 0.53, cyd: 0.575 }), rig.orbit(-42, 20.2, 9.6, [-0.1, 0.7, -2.2], { fov: 34, fit: 28.4, cx: 0.449, cyd: 0.665 }),
      rig.orbit(16, 15.8, 4.0, [-3.8, 1.2, 5.0], { fov: 34, fit: 17.4, cx: 0.478, cyd: 0.66 }), rig.orbit(-18, 13.2, 1.6, [-0.4, 0.9, 2.6], { fov: 34, fit: 17, cx: 0.445, cyd: 0.41 }),
    ],
  };
}

// The words hang at the depth where the mouse moves them least (asked for again whenever the window has changed)
function noteAt(rig, { x, y, w }, cam) {
  return {
    order: 15, x, y, w,
    get depth() {
      const c = rig.pose(cam), q = (c.cx - (x + w / 2)) * rig.camera.aspect * 2 * Math.tan((c.fov * Math.PI) / 360);
      return c.pos.distanceTo(c.look) / (1 + q * q);
    },
  };
}

export function create(ctx, el, sec) {
  const { rig, row, studio, house, renderer, scene, phone, reduced: still } = ctx;
  ctx.hush?.();
  const isles = layOut(phone), { ties, names } = readTies(el, isles), grokAt = isles.findIndex((c) => c.id === 'xai'), grok = isles[grokAt];
  const claudeAt = isles.findIndex((c) => c.id === 'anthropic');
  const face = { x: grok.sx + 0.36, z: grok.sz + 0.12 }, deepAt = new Vector3(face.x, -2.2, face.z);      // who looks back at Grok, and where in the water
  const kit = createKit(ctx, isles), pond = createPond(ctx, kit, isles, face), { ring } = pond;
  const islets = createIslets(ctx, kit, isles, ties, face), bridges = createBridges(ctx, kit, ties, ring), { thinks } = bridges;
  const { cams, from, to } = views(rig, phone), words = createWords(ctx, kit, { ties, names, isles, cams, deepAt });
  const walk = createWalk(ctx, el, sec, cams.map((cam, k) => ({ cam, note: noteAt(rig, NOTES[k], cam), night: 1 })), { doors: [true, true], set: 'pond', from, to });

  // The frame, as every part reads it. f: how far the walk is, between the places j and jn (e of the way). stop: the one you
  // are at, or -1. focus: the figure whose bridges alone are lit, or -1. The clocks: age of the first stop, ageS of the broken
  // bridge, age2 and age4 of the second and the last stop. swap: how much it is Claude who looks back from the water
  const START = { dt: 0, f: 0, j: 0, jn: 1, e: 0, stop: -1, fresh: false, out: 0, focus: -1, age: 0, ageS: 0, age2: 0, age4: 0, swap: 0 };
  // (at the third stop both bridges join the same two, so there a figure lights only the one that starts from it)
  const now = { ...START, holds: (t) => t.from === now.focus || (t.to === now.focus && walk.i !== 2) };
  let first = true, held = -1, heldFor = 0, stirred = 0, seen = false, own = false, live = false, lastRing = 0;

  // ---- things to touch. A pressed figure keeps only its own bridges lit for a while. Where only one starts from it, its light
  // sets off again too
  const touch = createTouch(ctx, el), pool0 = new Vector3(), spotAt = new Vector3();
  // at the last stop Grok and his reflection stir the water instead: for a moment it is his own face, then Claude's again
  // (in reduced motion nothing comes back by itself: a press shows his own reflection, the next one Claude's)
  const stir = () => {
    grok.hop = 1; if (still) own = !own; else if (now.age4 > 1) { now.age4 = Math.min(now.age4, STIR); stirred = 1; }
    ring(pool0.x, pool0.z, 1.7); ring(grok.x - 1.6, grok.z + grok.r + 0.9, 1.2);
  };
  const tap = (i) => {
    const c = isles[i], s = walk.i; if (c === grok && s === 3) { stir(); return; }
    ring(c.x, c.z + c.r * 0.6, 1); c.hop = 1;
    if (s === 3) { if (thinks) bridges.send(thinks, now.f); return; }
    held = held === i ? -1 : i; heldFor = 0;
    if (s === 2 && held === i) { const t = starting(i); if (t) bridges.send(t, now.f); }
  };
  const starting = (i) => ties.find((t) => t.at[2] && t.from === i);
  const says = isles.map((c, i) => {
    const all = `Light only the bridges of ${names[i]}`, t = starting(i), one = t ? `Light only this bridge: ${names[t.from]} ${t.words} ${names[t.to]}` : all;
    return [all, all, one, i === grokAt ? `Stir the water under ${names[i]}` : `Send ${names[i]}'s light over the bridge to ${names[grokAt]}`];
  });
  const spots = isles.map((c, i) => touch.spot({ at: () => spotAt.set(c.sx, TOP + c.tall * 0.5, c.sz), w: c.tall * 0.95, h: c.tall * 1.05, label: says[i][0], tap: () => tap(i) }));
  const pool = touch.spot({ at: () => deepAt, w: 3.0, h: 2.8, label: 'Stir the reflection in the water', tap: stir });
  const was = isles.map(() => 0), hover = (i) => spots[i].hover;
  // which figures a stop is about: only those can be touched there
  const about = cams.map((_, s) => isles.map((c, i) => ties.some((t) => t.at[s] && (t.from === i || t.to === i))));

  // the mouse leaves ripples on the water, and so does a press
  const ray = new Raycaster(), ndc = new Vector2(), hit = new Vector3(), lastHit = new Vector3(99, 0, 99), sea = new Plane(new Vector3(0, 1, 0), 0);
  const under = (x, y) => { ndc.set(x, -y); ray.setFromCamera(ndc, ctx.camera); return ray.ray.intersectPlane(sea, hit) && hit.length() < 34 ? hit : null; };
  // (where the press itself was: a finger does not move ctx.input)
  const press = (e) => { if (live && !still && under((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)) ring(hit.x, hit.z, 1.3); };
  window.addEventListener('pointerdown', press, { passive: true });

  // both kinds of program (for the screen and for the mirror) are built ahead, while the reader is still a section away
  const old = renderer.getRenderTarget();
  renderer.setRenderTarget(pond.target); renderer.compile(kit.group, ctx.camera, scene); renderer.setRenderTarget(old);

  // The clocks run while their stop is near, and stand at their end when a reader lands behind them
  function clocks(dt, u) {
    const { f } = now;
    if (u < 0.04 && !first) now.age = 0;                                 // (back to the way in: only behind the shut doors)
    if (walk.i === 0 || u > walk.at[0]) now.age += dt * (f > 0.12 ? 5 : 1);
    if (still || (first && f > 0.6)) now.age = DONE;
    // (going back, the broken bridge sinks with the scroll before it is gone)
    now.ageS = f <= 1.15 ? 0 : (first && f > 2.4) || (still && f > 1.55) ? DONE : now.ageS > 0 || walk.i === 2 || f > 2.1 ? now.ageS + dt : 0;
    now.age2 = f > 0.55 && f < 1.6 && (walk.i === 1 || now.age2 > 0) ? now.age2 + dt : 0; if (still && f > 0.8 && f < 1.4) now.age2 = DONE;
    now.age4 = f > 2.6 && (now.age4 > 0 || (walk.i === 3 && (!thinks || thinks.grow > 1.15))) ? now.age4 + dt : 0;
    if (f > 2.8 && (still || u > walk.at[3] + 0.2)) now.age4 = Math.max(now.age4, 9);
    first = false; stirred = damp(stirred, 0, 1.6, dt);
  }

  // Who can be touched, and whose bridges are lit: those of the figure under the mouse, or of the one you pressed
  function touched(dt) {
    const s = walk.i; let focus = -1;
    for (let i = 0; i < isles.length; i++) {
      const c = isles[i], q = spots[i]; q.on = s >= 0 && about[s][i] && !(still && s === 3 && i === claudeAt); if (s >= 0) q.label(says[i][s]);
      if (q.hover > 0.5 && was[i] < 0.5) ring(c.x, c.z + c.r * 0.7, 0.8);
      was[i] = q.hover; if (q.hover > 0.4 && q.on) focus = i;
    }
    // the reflection can be touched from when it is first seen, also while it is stirred
    seen = s === 3 && (seen || now.swap > 0.6); pool.on = seen; if (s !== 3) own = false;
    if (focus < 0 && !still) heldFor += dt;
    if (walk.fresh || heldFor > HOLD) { held = -1; heldFor = 0; }
    now.focus = s < 0 ? -1 : focus < 0 ? held : focus;
  }

  // The last stop: the mind has crossed, the water stirs, and it is Claude who looks back at Grok
  function lookBack(dt) {
    const { f } = now, claude = now.age4 > 2.5 && f > 2.6 && !own ? 1 : 0, before = now.swap;
    now.swap = Math.min(span(f, 2.5, 3), still ? claude : clamp01(before + (claude ? dt / 1.0 : -dt / 0.3)));      // (going back it goes with the scroll)
    if (now.swap > 0.02 && before <= 0.02 && !still) { stirred = Math.max(stirred, 0.6); ring(pool0.x, pool0.z, 1.5); ring(pool0.x + 0.8, pool0.z + 0.5, 0.9); }
    // where on the water the eye finds the reflection. It lies calm there, but for a stir
    const eye = ctx.camera.position;
    pool0.set(eye.x - face.x, 0, eye.z - face.z).multiplyScalar(2.1 / (2.1 + Math.max(0.5, eye.y))); pool0.x += face.x; pool0.z += face.z;
    pond.calm.z = smooth(span(f, 2.6, 3)) * (0.55 + 0.45 * smooth(span(now.age4, 3.0, 4.4))) - 2.4 * stirred;
  }

  const quiet = () => { kit.group.visible = false; studio.ground.visible = studio.cyc.visible = true; words.leave(); live = false; };
  return {
    stops: walk.stops,
    leave() { walk.leave(); touch.leave(); quiet(); bridges.leave(); Object.assign(now, START); held = -1; heldFor = stirred = 0; first = true; seen = own = false; },
    update(time, dt, u) {
      walk.update(u);
      const f = walk.f;
      now.dt = dt; now.f = f; now.j = Math.min(3, Math.floor(f)); now.jn = Math.min(3, now.j + 1); now.e = smooth(f - now.j);
      now.stop = walk.i; now.fresh = walk.fresh; now.out = smooth(span(u, sec.screens - 0.5, sec.screens - 0.1));
      house.at('pond', { night: 1, show: 0.005 });                         // the set gives its hour. Its wall and floor stand aside for this pond
      kit.group.visible = live = true; studio.ground.visible = studio.cyc.visible = false;
      for (const tw of row.towers) { tw.show = 0; tw.lid.show = 0; }
      rig.yaw = 0.085; rig.pitch = f > 2.5 ? 0.022 : 0.04;                 // down at the water the camera keeps above it
      if (phone) pond.words.set(-1, 0.68, 2, 2); else { const k = Math.round(f), n = NOTES[k]; pond.words.set(n.x, n.y, n.x + n.w, n.y + Math.max(n.h, walk.notes[k].h)); }

      clocks(dt, u); touched(dt);
      bridges.update(now); lookBack(dt); islets.update(now, hover); pond.update(now); kit.place();
      words.update(now);
      if (!still && !phone && ctx.input.moved && ctx.time - lastRing > 0.11 && under(ctx.input.tx, ctx.input.ty) && hit.distanceTo(lastHit) > 0.55) { ring(hit.x, hit.z, 0.34); lastHit.copy(hit); lastRing = ctx.time; }
      touch.update(dt);
    },
    dispose() { quiet(); walk.dispose(); touch.dispose(); window.removeEventListener('pointerdown', press); words.dispose(); kit.dispose(); },
  };
}
