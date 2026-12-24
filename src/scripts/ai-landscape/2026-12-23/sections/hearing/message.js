// What travels between the players, and the light that goes with it. In the chain: a note over Claude's head, then the answer
// along the cord. In the loop: one quick warm light with a tail. Rings of sound, a glow behind whoever is at work, and the
// slips along the front of the table that say which step it is.
import { Mesh, PlaneGeometry, RingGeometry, Vector3 } from 'three';
import { clamp01, damp, easeIO, lerp, smooth, span, win } from '../../core/clock.js';
import { createKeep, face, gild, sheet, softLight, stripArt } from './drawings.js';
import { NEAR } from './players.js';
import { TOP } from './table.js';

const STEP_AT = [[0, 1, 2, 3], [0, 1, 3]];           // which place on the table each step of the two lists has (players.js, WHERE)
const PASTE = [[0.931, -0.453], [0.931, -0.147]];    // each slip sits a little left of its thing: the camera sees the front from the side

export function createMessage(ctx, players, table, cams) {
  const { house, mats, textures, phone } = ctx, keep = createKeep();
  const { turn, nodeX, bubble, pad, bulb, horn, ear, claude } = players, { act, lap4, poke } = turn;
  const pts = (n) => Array.from({ length: n }, () => new Vector3());

  // the note it wrote down, and the answer
  const urls = ['#7D7568', '#C2571F'].map((ink) => sheet(300, 120, stripArt(ink)).toDataURL());
  const [noted, answer] = urls.map((url) => house.prop(url, { w: 0.92, order: 9 }));
  // the lights and the rings
  const flat = keep(new PlaneGeometry(1, 1)), light = (tint, order) => softLight(ctx, keep, flat, tint, order);
  const halos = Array.from({ length: 4 }, () => light('#FFC56B', 5)), spark = light('#FFF3CF', 20), core = light('#FFFFFF', 20.1);
  const arc = keep(new RingGeometry(0.93, 1, 26, 1, -0.6, 1.2));
  const rings = Array.from({ length: 9 }, () => {
    const m = new Mesh(arc, keep(mats.paper(null, { side: -1, blended: true, plain: true, self: true, tint: '#FFC96E', opacity: 0 })));
    m.renderOrder = 9; m.visible = false;
    ctx.scene.add(m);
    return m;
  });
  // the cord down the chain, the way back that closes the loop, the light's tail
  const thread = (n, color, radius, max) => { const t = ctx.createThread({ color, radius, head: false, max }); t.points = pts(n); return t; };
  const cord = thread(46, '#E9AE58', 0.017, 48), back = thread(28, '#E9AE58', 0.017, 32), tail = thread(16, '#FFF0C4', 0.034, 20);
  const threads = [cord, back, tail], lights = [...halos, spark, core, ...rings];

  // the steps, on slips along the front of the table
  // (they are hung as if the table stood in its place: it may be far off when the window changes and they are drawn again)
  const slips = phone ? [] : players.steps.flatMap((list, s) => list.map((t, k) => {
    const node = STEP_AT[s][k], spot = new Vector3();
    const place = (far = 0) => spot.set(nodeX(node, s) * PASTE[s][0] + PASTE[s][1] + far, TOP - 0.41, table.front + 0.03);
    const note = ctx.ink.note([{ t, face: 'tag' }], { w: 0.22, slip: '#FBF5E6', tone: ['#1B1713'], night: 0, plane: 'wall', align: 'center', order: 5.5, at: place });
    return { s, k, node, place, lit: 0, note: note.hang(cams[1 + s]) };
  }));

  // The path of the message, over the tops of the four: 0..1 from you to the first, 1..2 to the bulb, 2..3 to the horn, 3..4 back to you
  const tops = pts(4), v = new Vector3(), next = new Vector3(), head = new Vector3(), work = new Vector3();
  function path(f, out) {
    const i = Math.min(3, Math.floor(f)), t = f - i, p = tops[i], q = tops[(i + 1) % 4], arch = 4 * t * (1 - t);
    out.lerpVectors(p, q, t);
    out.y += (i === 3 ? 0.8 : 0.3 * Math.min(2, p.distanceTo(q))) * arch; out.z += (i === 3 ? -0.5 : 0.5) * arch;
    return out;
  }
  const around = (x) => { const w = ((x % 3) + 3) % 3; return w < 2 ? w : 3 + (w - 2) * 0.9999; };      // the loop leaves the bulb out

  function cords({ a, m, out }) {
    tops[0].set(bubble.x + 0.25, bubble.y + 0.6, 0.3);
    tops[1].set(pad.x, TOP + lerp(1.66, 1.92, clamp01(ear.up)), 0.1);
    tops[2].set(lerp(bulb.x, horn.x + 0.35, easeIO(span(m, 0.1, 0.7))), lerp(TOP + 1.86, TOP + 2.02, m), 0.1);
    tops[3].set(horn.x + 0.35, TOP + 2.02, 0.1);
    const drawn = Math.min(smooth(span(a, 0.9, 1)), 1 - smooth(span(out, 0, 0.2)));
    for (let k = 0; k < 46; k++) path((k / 45) * 2.9999, cord.points[k]);
    cord.head = drawn; cord.show = 0.75 * drawn; cord.update();
    for (let k = 0; k < 28; k++) path(3 + (k / 27) * 0.9999, back.points[k]);
    back.head = smooth(span(m, 0.6, 1)); back.show = 0.75 * drawn * (m > 0.6 ? 1 : 0); back.update();
  }
  // what it wrote down, over Claude's head from the notepad to the bulb. Then the answer, from the bulb to the gramophone
  function papers({ still, time }) {
    const { c, busy } = turn, up = smooth(span(c, 2.35, 2.68)), down = smooth(span(c, 3.3, 3.62));
    head.set(claude.x - 0.06, claude.y + (phone ? 0.92 : 1.16), NEAR + 0.05);
    noted.show = still ? 0 : busy * win(c, 2.32, 3.5, 0.12);
    v.set(pad.x, TOP + 1.5, 0.5).lerp(head, up).lerp(next.set(bulb.x, TOP + 1.2, 0.4), down);
    noted.x = v.x; noted.y = v.y + 0.35 * Math.sin(Math.PI * up) + 0.3 * Math.sin(Math.PI * down); noted.z = v.z;
    noted.w = 0.88 * (1 - 0.55 * down); noted.turn = 0.16 * Math.sin(time * 7) * (1 - down);
    const h = span(c, 4.72, 5.35), g = easeIO(h);
    answer.show = still ? 0 : busy * smooth(h * 9) * (1 - smooth((h - 0.88) / 0.12));
    path(2 + g, v);
    answer.x = v.x; answer.y = v.y + 0.12; answer.z = 0.6;
    answer.w = 0.92 * (0.7 + 0.3 * Math.sin(Math.PI * Math.min(1, h * 1.02))); answer.turn = 0.28 - 0.56 * g + 0.08 * Math.sin(time * 6);
  }
  // around the loop a light runs, quick and warm, with a tail. Returns where it is
  function runner({ time }) {
    const f = turn.lap * 3, live = turn.live * smooth(turn.a * 3);
    for (let k = 0; k < 16; k++) path(around(f - 0.62 * (1 - k / 15)), tail.points[k]);
    tail.head = 1; tail.show = live; tail.update();
    path(around(f), v);
    face(ctx, spark, v.x, v.y, v.z + 0.1, 0.95 + 0.2 * Math.sin(time * 9), 0.9 * live);
    face(ctx, core, v.x, v.y, v.z + 0.12, 0.3, live);
    return v.x;
  }
  // rings from you to whatever listens, and out of the horn
  function sound({ still, time, m }) {
    const near = m > 0.5, you = Math.max(act[0], 0.8 * turn.live, turn.voice), speed = near ? 0.95 : 0.8, small = near ? 0.42 : 0.36, grow = near ? 1.15 : 0.72;
    for (let k = 0; k < 9; k++) {
      const mine = k < 4, n = mine ? 4 : 5, p = still ? (k % n) / n : (time * speed + (mine ? k : k - 4) / n) % 1, o = Math.sin(Math.PI * p) * 0.85;
      if (mine) face(ctx, rings[k], bubble.x + 0.62, bubble.y + 0.02, 0.4, 0.16 + 0.75 * p, o * you, -0.12);
      else face(ctx, rings[k], horn.x + 0.44, horn.y + 1.42, 0.3, small + grow * p, o * turn.sing, 0.5);
    }
  }
  // a glow behind whoever is at work: how far right of its middle, how high, how large, how strong
  const GLOW = [[bubble, 0, 0, 3.4, 0.6], [pad, 0, 1.0, 3.4, 0.6], [bulb, 0, 1.25, 4.2, 0.95], [horn, 0.45, 1.5, 3.4, 0.6]];
  function glows() {
    for (let k = 0; k < 4; k++) {
      const [p, right, high, size, strong] = GLOW[k], o = Math.max(act[k], turn.live * Math.max(0.55 * Math.min(1, lap4[k]), poke[k]));
      face(ctx, halos[k], p.x + right, k ? TOP + high : p.y, -0.6, size, o * strong);
    }
  }
  function nameSteps({ still, loop, ready, at, far }, dt) {
    for (const s of slips) {
      s.note.on = ready && at === s.s + 1 && (still || turn.a > 0.15 + s.k * 0.28);
      if (!s.note.on && !s.note.group.visible) continue;
      s.note.move(s.place(far));
      s.lit = damp(s.lit, s.s ? (loop ? Math.min(1, Math.max(lap4[s.node], 1.6 * poke[s.node])) : 0) : act[s.node], 9, dt);
      gild(s.note, s.lit);
    }
  }
  // the lamplight goes where the work is
  function follow({ still, chain, loop, f }, lightX) {
    if (f > 1.5) { work.set(lerp(-0.2, loop ? lightX : 0.2, 0.3), 2.3, 1.9); return; }
    const { c } = turn, k = smooth(span(c, 0.9, 1.5)) + smooth(span(c, 2.6, 3.5)) + smooth(span(c, 4.7, 5.4)) - 3 * smooth(span(c, 7.2, 7.95));
    const i = Math.min(3, Math.floor(k)), j = Math.min(3, i + 1);
    work.set(chain && !still ? lerp(nodeX(i, 0), nodeX(j, 0), k - i) : 0.2, 2.1, 1.9);
  }

  return {
    work,
    update(now, dt) {
      cords(now); papers(now);
      const lightX = runner(now);
      sound(now); glows(); nameSteps(now, dt); follow(now, lightX);
    },
    hide() {
      for (const m of lights) m.visible = false;
      for (const s of slips) s.note.on = false;
      for (const t of threads) if (t.show) { t.show = 0; t.update(); }
    },
    dispose() {
      for (const s of slips) s.note.drop();
      noted.drop(); answer.drop();
      ctx.scene.remove(...lights);
      for (const t of threads) t.dispose();
      for (const url of urls) textures.release(url);
      keep.free();
    },
  };
}
