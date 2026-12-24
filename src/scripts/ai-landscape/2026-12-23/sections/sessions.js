// Where the work happens, told as one night on the roof terrace: a session is a sky lantern, a gold string is who can see
// it, and the same lanterns go through all seven stops. This file is the walk, the clocks, the names and what you can
// touch; what is drawn is in sessions/, and layout.js there says where everything stands.
import { Group, Mesh, Vector3 } from 'three';
import { clamp01, lerp, smooth } from '../core/clock.js';
import { $$ } from '../core/dom.js';
import { createTouch } from '../core/touch.js';
import { createWalk } from '../core/walk.js';
import { createBoards } from './sessions/boards.js';
import { createField, createStrings } from './sessions/draw.js';
import { createLanterns, unlit } from './sessions/lanterns.js';
import { FORGOT, LOST, START, STOPS, WIDE, layout } from './sessions/layout.js';
import { createSky } from './sessions/sky.js';

export function create(ctx, el, sec) {
  const { rig, row } = ctx, P = ctx.phone, L = layout(P);
  // in a window narrower than WIDE the camera stands further off, and the words with it, so the lanterns stay in the picture and beside the words
  const back = () => (P ? 1 : Math.max(1, WIDE / ctx.camera.aspect));
  const cam = (k) => { const [az, r, y, look, more] = L.cams[k]; return rig.orbit(az, r * back(), y, look, more); };
  const words = (k) => ({ order: 20, night: 1, ...L.notes[k], get depth() { return L.notes[k].depth * back(); } });
  const walk = createWalk(ctx, el, sec, L.cams.map((_, k) => ({ cam: () => cam(k), note: words(k), night: 1, set: 'sky' })), {
    doors: [true, true], set: 'sky', reach: 0.25,      // the words are out before the lanterns set off across them
    from: () => (P ? cam(0) : rig.orbit(-20, 18, 0.7, [2.0, 2.9, 1], { cx: 0.66, cyd: 0.53 })),
    to: () => (P ? cam(6) : rig.orbit(18, 17, 1.0, [-4.6, 5.2, 2], { cx: 0.36, cyd: 0.54 })),
  });
  const group = new Group(); group.visible = false; ctx.scene.add(group);
  const rows = $$('[data-stop]', el).map((stop) => $$('.ail-names li', stop));      // the names in the scene, stop by stop

  // the state of the night, which every part reads
  const s = {
    ctx, P, L, group, walk, spots: null,
    f: 0, j: 0, seg: 0,                                        // how far along the walk: 2.4 is on the way from stop 2 to 3. j the stop before, seg the way from it
    ages: new Array(STOPS).fill(0), near: new Array(STOPS).fill(0),      // the clock of every stop, and how near it is
    still: ctx.reduced, dim: ctx.reduced ? 0 : 1,              // no movement: things jump to where they end
    right: new Vector3(), up: new Vector3(), fwd: new Vector3(),         // the camera's own axes
    now: unlit(),                                              // every lantern
    lid: 1, flame: [1, 1, 1], lift: [1, 1, 1],                 // the laptop's lid, and how its three lanterns burn and stand
    glad: [0, 0, 0, 0], any: 0,                                // how much each window shows what it sees, and the most of them
    gone: 0, pulled: -1, answered: 0,                          // the lost lantern's way out, seconds since you pulled it, seconds an answer still holds
    wave: 99,                                                  // seconds since a job was sent up the tree
    // what a part makes in the group, let go of together
    own() {
      const drops = [], keep = (x) => { drops.push(x); return x; };
      const mesh = (geo, mat, order) => { const m = new Mesh(geo, keep(mat)); m.renderOrder = order; m.frustumCulled = false; group.add(m); return m; };
      return { keep, mesh, dispose() { for (const d of drops) d.dispose(); } };
    },
  };
  const { ages, near, now, right, up, fwd } = s;
  const field = s.field = createField(ctx, group, 128), strings = s.strings = createStrings(ctx, group, 48);
  const sky = createSky(s), boards = createBoards(s), lanterns = createLanterns(s, (rows[6] || []).map((li) => li.textContent));
  const names = createNames(s, cam, rows);

  const touch = createTouch(ctx, el), v = new Vector3();
  const on = (i, w, h, label, tap) => touch.spot({ at: () => v.copy(now[i]), w, h, label, tap });      // a lantern you can touch
  const spots = s.spots = {
    first: touch.spot({ at: () => v.set(now[0].x, now[0].y - 0.4, now[0].z), w: 2, h: 3, label: 'Send up another lantern', tap: lanterns.send }),
    lid: touch.spot({ at: () => v.set(L.home.x - 0.6, L.home.w * 0.43 + 0.7, L.home.z), w: 2.4, h: 1.9, label: 'Close or open the laptop', tap: boards.turnLid }),
    win: [
      ...L.win.map((q, i) => touch.spot({ at: () => v.set(q.x, q.w * 0.36, q.z), w: q.w, h: q.w * 0.8, label: `Show what the ${['desktop app', 'browser', 'terminal'][i]} can see`, tap: () => boards.pick(i) })),
      on(LOST, 1.4, 1.7, 'Show the one with no window', () => boards.pick(3)),
    ],
    lost: on(LOST, 1.6, 1.8, 'Pull the lost lantern back', boards.pull),
    forgot: on(FORGOT, 1.4, 1.5, 'Answer the lantern that is waiting', () => { s.answered = 9; }),
    lead: on(0, 2.4, 2.7, 'Send a job up the tree', () => { s.wave = 0; }),
    start: on(START, 2.2, 2.4, 'Start another one', lanterns.again),
  };
  function touchable() {
    const { i } = walk;
    spots.first.on = i === 0 && ages[0] > 3;
    spots.lid.on = i === 1 || (i === 2 && ages[2] > 2);       // from the cloud too: it lights the three at home, the five go on whatever you do
    for (const q of spots.win) q.on = i === 3 && ages[3] > 1;
    spots.lost.on = i === 4 && s.gone > 0.2 && s.pulled < 0;
    spots.forgot.on = i === 4 && ages[4] > 1.2 && s.answered <= 0;
    spots.lead.on = i === 5 && ages[5] > 3 && !s.still;
    spots.start.on = i === 6 && ages[6] > 5.2 && !s.still;
  }

  // The clock of every stop: it starts when its words are lit, is wound back from the stop before, and has run out from the stop after
  function clocks(dt) {
    const f = s.f = walk.f;
    s.j = Math.min(STOPS - 2, Math.floor(f)); s.seg = f - s.j;
    for (let k = 0; k < STOPS; k++) {
      near[k] = smooth(1 - Math.abs(f - k) * 1.5);
      if (f <= k - 0.98) ages[k] = 0; else if (f >= k + 0.98) ages[k] = Math.max(ages[k], 60);
      if (ages[k] > 0 || walk.i === k) ages[k] += dt;
      if (s.still) ages[k] = 60;
    }
    const turn = ctx.camera.quaternion;
    right.set(1, 0, 0).applyQuaternion(turn); up.set(0, 1, 0).applyQuaternion(turn); fwd.set(0, 0, 1).applyQuaternion(turn);
  }

  // How far the pointer may swing the camera: at the low stops only so far that it stays above the boards
  let shape = 0;
  const swing = [];
  function above() {
    if (shape !== ctx.camera.aspect) {
      shape = ctx.camera.aspect;
      L.cams.forEach((_, k) => { const { pos, look } = rig.pose(cam(k)); swing[k] = Math.max(0, (pos.y - 0.25) / pos.distanceTo(look)); });
    }
    rig.pitch = Math.min(rig.pitch, lerp(swing[s.j], swing[s.j + 1], s.seg));
  }

  // One warm light in the room: it goes where the scene is. At the first and the last stop it goes up with the lantern
  const lx = (k) => (k === 0 ? now[0].x : k === 6 ? now[START].x : L.lights[k][0]);
  const ly = (k) => (k === 0 ? now[0].y - 0.6 : k === 6 ? Math.max(1.2, now[START].y - 0.9) : L.lights[k][1]);
  const lk = (k) => (k === 0 ? 0.3 + 0.95 * now[0].lit : k === 1 ? 0.22 + 0.95 * s.lid : k === 6 ? 0.42 + 0.8 * clamp01(now[START].lit) : L.lights[k][4]);
  function room() {
    const { j } = s, e = smooth(s.seg), a = L.lights[j], b = L.lights[j + 1], { glow } = ctx.studio;
    glow.pos.set(lerp(lx(j), lx(j + 1), e), lerp(ly(j), ly(j + 1), e), lerp(j === 0 ? 2.6 : a[2], b[2], e));
    glow.radius = lerp(a[3], b[3], e); glow.amount = lerp(lk(j), lk(j + 1), e); glow.color.set('#FFB765'); glow.cap = 2;
  }

  return {
    stops: walk.stops,
    update(t, dt, u) {
      walk.update(u);
      group.visible = true;
      for (const tw of row.towers) { tw.show = 0; tw.lid.show = 0; tw.char.show = 0; }
      clocks(dt); above();
      sky.update();
      boards.update(dt);
      lanterns.update(dt);
      // the strings and the lights, in the order they are laid down
      boards.strings(); lanterns.tree(); strings.draw();
      sky.light(); boards.light(); lanterns.light(); field.draw();
      room();
      boards.settle();
      names.update();
      touchable(); touch.update(dt);
    },
    leave() {
      walk.leave(); touch.leave(); names.leave(); boards.leave(); lanterns.leave();
      group.visible = false; ages.fill(0);
    },
    dispose() {
      walk.dispose(); touch.dispose(); names.dispose();
      for (const part of [lanterns, boards, sky, strings, field]) part.dispose();
      ctx.scene.remove(group);
    },
  };
}

// The names on slips of paper, in the scene. On a phone they are the list itself, each name pinned to its thing
function createNames(s, cam, rows) {
  const { ctx, P, L, walk, ages, now, right } = s, names = [];
  const under = (i, d) => (out) => out.set(now[i].x, now[i].y - now[i].s * 0.5 - d, now[i].z + 0.1);
  const over = (i, d) => (out) => out.set(now[i].x, now[i].y + now[i].s * 0.5 + d, now[i].z + 0.1);
  const fixed = (x, y, z) => (out) => out.set(x, y, z);
  // name n of stop k stands at `where`, while on() is true. rest: the place it is hung for, which sets its size, when it rides on something
  const name = (k, n, where, { w = 0.2, on = () => true, align = 'center', rest = null } = {}) => {
    const li = rows[k] && rows[k][n], point = new Vector3(), at = () => where(point);
    if (!li) return;
    if (P) {
      const pin = ctx.labels.pin(li, at, { ax: 0.5, ay: 0.5 }); pin.on = false; li.style.opacity = '0';
      names.push({ pin, li, k, on, lit: false });
      return;
    }
    const place = rest && new Vector3(...rest.slice(0, 3));
    const paper = { w, slip: '#FBF1DA', tone: ['#1B1713'], accent: ['#B4532A'], night: 0, order: 24, plane: 'face', align, at: rest ? () => place : at };
    const note = ctx.ink.note([{ t: li.dataset.words, face: 'tag' }], paper).hang(() => cam(k));
    names.push({ note, k, at, on, lines: null });
  };
  const { home, cloud, win, duet, dot, root } = L;
  const onDesk = fixed(home.x, home.w * 0.266, home.z + 0.12);
  name(1, 0, onDesk);
  name(2, 0, onDesk);
  name(2, 1, fixed(cloud.x + 0.15, cloud.y - cloud.w * 0.39, cloud.z + 2.4));
  win.forEach((q, i) => name(3, i, fixed(q.x, -0.24, q.z + 0.5), { on: () => ages[3] > 0.3 + i * 0.25 }));
  name(3, 3, under(LOST, 0.42), { on: () => ages[3] > 1.4, rest: L.at[3][LOST] });
  name(4, 0, fixed(duet.x - 0.1, -0.24, duet.z + 0.5));
  name(4, 1, fixed(dot.x, -0.24, dot.z + 0.5));
  name(4, 2, over(FORGOT, 0.22), { w: 0.3, on: () => ages[4] > 1.1 && s.answered <= 0, rest: L.at[4][FORGOT] });
  name(4, 3, over(LOST, P ? 0.72 : 0.46), { w: 0.155, on: () => s.gone > 0.8 && s.pulled < 0, rest: L.lost });      // above it, so its loose string shows
  name(5, 0, P ? fixed(root[0] + 1.9, root[1] - 0.75, root[2] + 0.4) : (out) => out.copy(now[0]).addScaledVector(right, 1.35), { align: P ? 'center' : 'left', on: () => ages[5] > 0.4, rest: root });
  name(5, 1, under(LOST, 0.36), { on: () => ages[5] > 1.7, rest: L.at[5][LOST] });

  // a strip of paper by lamplight, not by the moon, and never cut by the boards
  const lamplit = (lines) => {
    for (const l of lines) {
      l.mesh.material.depthTest = false;
      if (l.slip) { l.slip[1].material.uniforms.uSelf.value = 1; for (const m of l.slip) m.material.depthTest = false; }
    }
  };
  return {
    update() {
      for (const q of names) {
        const on = walk.i === q.k && q.on();
        if (q.pin) { q.pin.on = on; if (on !== q.lit) { q.lit = on; q.li.style.opacity = on ? '1' : '0'; } continue; }
        q.note.on = on;
        if (!on && !q.note.group.visible) continue;
        q.note.move(q.at());
        if (q.lines !== q.note.lines) { q.lines = q.note.lines; lamplit(q.lines); }
      }
    },
    leave() { for (const q of names) { if (q.pin) { q.pin.on = q.lit = false; q.li.style.opacity = '0'; } else q.note.on = false; } },
    dispose() { for (const q of names) { (q.note || q.pin).drop(); if (q.li) q.li.style.opacity = q.li.style.visibility = ''; } },
  };
}
