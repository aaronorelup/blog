// How it hears you, by lamplight. First four things are cut into tiles and each stack takes the kinds it can read
// (hearing/things.js). Then a long low table comes in (table.js): a voice that reads aloud is a long chain with Claude
// running from step to step, and one that hears you is a short, warm loop on the same table (players.js, message.js).
import { Color, Vector3 } from 'three';
import { clamp01, damp, easeIO, lerp, smooth, span } from '../core/clock.js';
import { createTouch } from '../core/touch.js';
import { createWalk } from '../core/walk.js';
import { createMessage } from './hearing/message.js';
import { createPlayers } from './hearing/players.js';
import { createTable } from './hearing/table.js';
import { createThings } from './hearing/things.js';

export function create(ctx, el, sec) {
  const { rig, studio, phone } = ctx;

  // ---- three places to stand: the five from the front, down the long table from its near end, then close and from above
  // (a tall phone has room to spare above the words: there the table stands a little lower, nearer to them. The five stay
  // where they are, or the top edge of the wall comes into view)
  const low = (by) => by * span(1 / ctx.camera.aspect, 1.78, 2.16);
  const cams = phone ? [
    () => rig.orbit(-5, 40, 7, [0, 5.0, 0], { cy: 0.36, fit: 14.6 }),
    () => rig.orbit(-13, 34, 4.6, [0, 2.1, 0], { cy: 0.38 + low(0.05), fit: 7.3 }),
    () => rig.orbit(-4, 32, 6.2, [0, 2.0, 0], { cy: 0.38 + low(0.035), fit: 7.3 }),
  ] : [
    () => rig.orbit(-11, 25.6, 5.4, [0, 4.55, 0], { cyd: 0.5, fit: 22.6 }),
    () => rig.orbit(-25, 16.4, 1.75, [0.35, 1.72, 0], { cx: 0.675, cyd: 0.6, fit: 14.6 }),
    () => rig.orbit(-9.5, 15.2, 2.95, [0.35, 1.85, 0], { cx: 0.655, cyd: 0.595, fit: 13.7 }),
  ];
  // The words hang about as far off as the things, so the pointer moves them together and they never run into each other
  // (in a narrower window the first words take more of its width, or their last line would hang behind the five)
  const thin = () => clamp01((2.11 - window.innerWidth / window.innerHeight) / 0.51);
  const firstX = () => lerp(0.106, 0.055, thin()), firstW = () => lerp(0.283, 0.365, thin());
  const notes = [
    { x: firstX(), y: 0.105, w: firstW(), depth: 22.5 },
    { x: 0.085, y: 0.13, w: 0.235, depth: 14.5 },
    { x: 0.093, y: 0.1, w: 0.226, depth: 14.5 },
  ];
  const seam = () => rig.stops.row;
  // (reach: the words go before the camera has turned far, so they never slide under the page's own title)
  const walk = createWalk(ctx, el, sec, cams.map((cam, k) => ({ cam, note: notes[k], night: 1 })), { from: seam, to: seam, reach: 0.19 });
  if (walk.notes[0]) Object.defineProperties(walk.notes[0].spec, { x: { get: firstX }, w: { get: firstW } });      // read again when the window changes

  // ---- what stands in it
  const touch = createTouch(ctx, el);
  const things = createThings(ctx, el, touch, cams[0]);
  const table = createTable(ctx);
  const players = createPlayers(ctx, el, touch, table);
  const message = createMessage(ctx, players, table, cams);

  // ---- where the reader is, read once a frame and handed to every part
  const now = {
    u: 0, at0: walk.at[0], f: 0, at: -1,             // screens into the section, its first stop, the walk's own f and i
    still: ctx.reduced, time: 0,
    inn: 0, a: 0, m: 0, out: 0,                      // 0..1: arriving, to the table, from the chain to the loop, leaving
    gone: 0, far: 0, first: 0,                       // the stacks have left, how far off the table is, the light of the first stop
    asked: false, chain: false, loop: false, ready: false,      // you are at the things, at the chain, at the loop, at either table stop
  };
  const AWAY = phone ? 16 : 24;
  function read(u) {
    const { at } = walk;
    now.u = u; now.f = walk.f; now.at = walk.i; now.time = now.still ? 1.3 : ctx.time;
    now.inn = smooth(span(u, 0.08, at[0] - 0.08)); now.a = walk.to(0); now.m = smooth(walk.to(1, 0.06, 0.94));
    now.out = span(u, at[2] + 0.17, sec.screens - 0.03);
    // one push: the five leave to the left as the table comes in from the right, and at the end the other way
    now.gone = Math.min(easeIO(span(now.a, 0.02, 0.76)), 1 - easeIO(span(now.out, 0, 0.72))); now.far = (1 - now.gone) * AWAY;
    now.first = now.inn * (1 - smooth(span(now.a, 0.3, 0.8)));
    now.asked = walk.i === 0; now.chain = walk.i === 1; now.loop = walk.i === 2; now.ready = now.chain || now.loop;
  }

  // ---- one lamp for all of it: wide over the things, then close, wherever the work on the table is
  const glow = new Vector3(3.4, 6.6, 3), want = new Vector3(), warm = new Color('#FFD09A');
  function lamplight(dt) {
    const { gone, first, out, m } = now, near = smooth(span(gone, 0.25, 0.85)), ease = now.still ? 99 : 7;
    want.set(things.lampX(now.asked), phone ? 6.4 : 6.3, 3.4).lerp(message.work, near);
    glow.x = damp(glow.x, want.x, ease, dt); glow.y = damp(glow.y, want.y, ease, dt); glow.z = damp(glow.z, want.z, ease, dt);
    studio.glow.pos.copy(glow); studio.glow.color.copy(warm); studio.glow.cap = 0.6;
    studio.glow.radius = lerp(7.5, lerp(2.7, 4.6, m), near);
    studio.glow.amount = lerp(1.35 * first, lerp(1.85, 1.55 + 0.25 * players.turn.beat, m), near) * (1 - smooth(span(out, 0.3, 0.8)) * 0.6);
  }

  function clearTable() { table.hide(); players.hide(); message.hide(); }

  return {
    stops: walk.stops,
    enter() { things.enter(); },
    leave() { walk.leave(); touch.leave(); clearTable(); things.hide(); players.leave(); },
    update(t, dt, u) {
      walk.update(u);
      read(u);
      things.update(now, dt);
      players.tick(now, dt);
      if (now.gone > 0.002) { table.update(now); players.update(now, dt); message.update(now, dt); } else if (table.group.visible) clearTable();
      lamplight(dt);
      touch.update(dt);
    },
    dispose() {
      clearTable(); things.hide();
      walk.dispose(); touch.dispose();
      message.dispose(); players.dispose(); table.dispose(); things.dispose();
    },
  };
}
