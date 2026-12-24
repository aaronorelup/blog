// The end, in the room of the beginning. First a low table is laid, the five hop down from their stacks and sit at it like
// guests. One after the other steps up, a scroll says what it is for and the thing it is good for stays at its place, so in
// the end the table itself says five different jobs. Then the camera draws back to where the page began: it is evening, the
// lanterns come on, the ways out lie on the table, and one stack at a time lights up from its top floor down.
import { Group, Vector3 } from 'three';
import { clamp01, damp, lerp, smooth } from '../core/clock.js';
import { $$ } from '../core/dom.js';
import { createTouch } from '../core/touch.js';
import { createWalk } from '../core/walk.js';
import { createEvening } from './ending/evening.js';
import { createGuests } from './ending/guests.js';
import { createViews } from './ending/plan.js';
import { createScrolls } from './ending/scrolls.js';
import { createTable } from './ending/table.js';
import { createThings } from './ending/things.js';

const STEP = 5.4, HELD = 16;            // seconds each one stands forward by itself, and how long a touch holds one there
const LIT = 5.2, STAY = 15.6;           // in the evening: seconds the light takes down one stack, and how long it stays with the one you touch
const SCROLLED = 0.2;                   // with no movement, on a phone: screens of scroll from one to the next

export function create(ctx, el, sec) {
  const { phone, reduced: still } = ctx;
  const room = new Group(); room.visible = false; ctx.scene.add(room);
  const names = $$('.ail-picks li', el).map((li) => ({ li, name: li.children[0].textContent, what: li.children[1].textContent, when: li.children[2].textContent }));

  // ---- the two places: at the table, and back at the door
  const views = createViews(ctx), { lean } = views;
  const paper = { depth: 40, order: 9.6, depthTest: false };
  const walk = createWalk(ctx, el, sec, [
    { cam: views.table, note: { x: views.titleX(), y: 0.125, w: 0.43, ...paper }, night: 0 },
    { cam: () => views.door, note: { x: 0.2, y: 0.115, w: 0.33, ...paper }, night: 1 },
  ], { doors: [true, false], set: 'tea' });

  // ---- what stands there
  const table = createTable(ctx, room);
  const guests = createGuests(ctx, room), five = guests.list;
  const things = createThings(ctx, room, five);
  const scrolls = createScrolls(ctx, room, five, names, views);
  const evening = createEvening(ctx, el, room, five, views);

  // This frame, for every part. at: the stop (-1 between), f: 0 at the table, 1 at the door, bye: the same, eased,
  // came: seconds since the five arrived, pick: who is forward (-1 nobody), age: for how long, e: how long it has stood there,
  // bright: whose stack is lit in the evening, inside: seconds into it, level: the floor the light is at, lamp: how far on it is
  const now = {
    still, all: still && !phone,        // all: with no movement a desktop has the five scrolls open side by side
    u: 0, dt: 0, time: 0, at: -1, f: 0, bye: 0, home: 0, came: 0, pick: -1, age: 0, e: 0, bright: -1, inside: 0, level: 0, lamp: 0,
  };
  let tour = 0, held = -1, heldFor = 0, from = 0, scrolled = 0;       // at the table: seconds into the round, and the one a touch holds there
  let glowFor = 0, chosen = -1, chosenFor = 0;                        // in the evening: the same for the light

  // ---- touch: at the table one comes forward, in the evening the light goes to its stack
  const touch = createTouch(ctx, el), point = new Vector3();
  const says = (i) => `${names[i].name}: ${names[i].what}. ${names[i].when}`;
  function call(i) {
    if (phone && now.pick === i) held = (i + 1) % 5;                  // a phone shows one: a tap on it calls the next
    else if (held !== i) { held = i; if (now.pick === i) { five[i].first = true; now.age = 0.62; } }      // already forward: it makes its thing again
    else { held = -1; tour = (i + 1) * STEP; }                        // and again: it goes back
    heldFor = 0;
  }
  function light(i) {
    if (still) { chosen = now.bright === i ? (i + 1) % 5 : i; return; }        // with no movement the one that is lit hands the light on
    chosen = chosen === i ? -1 : i; chosenFor = 0;
    glowFor = chosen < 0 ? ((i + 1) % 5) * LIT : i * LIT;
  }
  const spots = five.map((g, i) => touch.spot({
    at: () => (now.f < 0.5 ? point.set(g.x, phone ? 1.84 : 1.6, 8.2) : point.set(g.tower.x, 2.75, 0.6)),
    w: 2.35, h: phone ? 2.4 : 2.7, label: says(i),
    tap: () => (now.f > 0.5 ? light(i) : call(i)),
  }));

  // who is forward: each in turn, or the one you touched
  function turn(u, dt) {
    // (on the way back they keep their seats until the doors are shut)
    now.came = u > walk.at[0] + 0.25 || still ? 99 : u > 0.3 ? now.came + dt : u > 0.04 ? now.came : 0;
    let who = -1;
    if (now.at !== 0) { held = -1; tour = 0; from = sec.u; } else if (now.came > 2.1) {
      if (still) {
        // nothing changes by itself: a phone shows the next one as the reader scrolls on, whichever way
        const k = phone ? Math.min(4, Math.floor(Math.abs(sec.u - from) / SCROLLED)) : -1;
        if (k !== scrolled) { scrolled = k; held = -1; }
        who = held >= 0 ? held : k;
      } else {
        if (held < 0) tour += dt; else { heldFor += dt; if (heldFor > HELD) { tour = (held + 1) * STEP; held = -1; } }
        const k = Math.floor(tour / STEP) % (phone ? 5 : 6);          // on a desktop the sixth turn is nobody's: the whole table
        who = held >= 0 ? held : k < 5 ? k : -1;
      }
    }
    if (who === now.pick) now.age += dt; else {
      now.pick = who; now.age = 0;
      if (who >= 0) { five[who].first = !five[who].has; names.forEach((n, i) => n.li.classList.toggle('is-now', i === who)); }
      if (phone) spots.forEach((s, i) => s.label(i === who ? `Next: ${says((i + 1) % 5)}` : says(i)));
    }
    if (still) now.age = 9;                                             // with no movement it has long been there
    now.e = still ? 9 : now.age - 0.62;
  }

  // whose stack is lit: the light goes down one, floor by floor, then down the next. Touch one and it stays there
  function shine(dt) {
    if (now.home) {
      glowFor += dt;
      if (chosen >= 0 && !still) { chosenFor += dt; if (chosenFor > STAY) { chosen = -1; glowFor = (now.bright + 1) * LIT; } }
      now.bright = chosen >= 0 ? chosen : still ? 0 : Math.floor(glowFor / LIT) % 5;
    } else { glowFor = 0; chosen = -1; now.bright = -1; }
    now.inside = still ? 0.9 : glowFor % LIT; now.level = (now.inside - 0.4) * 1.75;
    now.lamp = still ? now.home : damp(now.lamp, now.home, 2.6, dt);
  }

  // a new window: the words, the cups and the lanterns find their places in it
  let hungX = 0, hungK = 0, hung = null;
  function fit(atOnce = false) {
    if (!views.measure(atOnce)) return;
    const [title, last] = walk.notes;
    if (title) { title.spec.x = views.titleX(); title.hang(); }
    if (last) { last.spec.y = lerp(0.115, 0.2, clamp01((1.15 - views.shape()) / 0.3)); last.hang(); }      // under the edge of the ceiling, not across it
    table.fit(views); scrolls.fit(); evening.fit();
  }

  return {
    stops: walk.stops,
    enter() {
      tour = 0; held = -1; from = sec.u; chosen = -1; glowFor = 0; lean.x = 0; lean.k = 0;
      now.came = 0; now.pick = -1; now.age = 0; now.lamp = 0;
      guests.enter();
      fit(true);
      if (phone) spots.forEach((s, i) => s.label(says(i)));
      for (const n of names) n.li.classList.remove('is-now');
    },
    leave() { things.leave(); scrolls.leave(); evening.leave(); walk.leave(); touch.leave(); room.visible = false; },
    update(t, dt, u) {
      room.visible = true;
      views.live = true; walk.update(u);
      // in a narrow window the camera goes so close that the title has to come along (also when a new window has hung it anew)
      const title = walk.notes[0];
      if (views.tight && title && (title.pose !== hung || Math.abs(lean.x - hungX) + Math.abs(lean.k - hungK) > 1e-3)) { title.hang(); hung = title.pose; hungX = lean.x; hungK = lean.k; }
      views.live = false;

      now.u = u; now.dt = dt; now.time = still ? 0 : ctx.time;
      now.at = walk.i; now.f = walk.f; now.bye = smooth(walk.f); now.home = walk.i === 1 ? 1 : 0;
      turn(u, dt); shine(dt);
      const near = now.pick >= 0 ? five[now.pick] : null, rate = still ? 99 : 2.1;
      lean.x = damp(lean.x, near ? near.x : phone ? lean.x : 0, rate, dt); lean.k = damp(lean.k, near ? 1 : 0, rate, dt);

      guests.update(now, spots, lean.k);
      things.update(now);
      fit();
      scrolls.update(now, spots);
      evening.update(now);
      table.update(now, five);

      for (const s of spots) {
        const seen = Math.abs(s.at().project(ctx.camera).x) < 1.5;        // where the camera goes from one to the next, the far ones are out of the picture
        s.on = seen && ((now.at === 0 && now.came > 1.6) || now.home === 1); s.h = now.f > 0.5 ? 3.2 : phone ? 2.4 : 2.7;
      }
      touch.update(dt);
    },
    dispose() {
      for (const n of names) n.li.classList.remove('is-now');
      for (const part of [walk, touch, table, guests, things, scrolls, evening]) part.dispose();
      room.removeFromParent();
    },
  };
}
