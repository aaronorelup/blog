// What passes between the five: 6 the boxes for big files (storage), 7 the notice board where they meet (headquarters).
import { Group, Vector3 } from 'three';
import { clamp01, easeIO, easeOut, lerp, smooth } from '../../core/clock.js';
import { noteArt, sheet } from './drawings.js';
import { AMBER, arc, hump, PALE, pop, RED, set, T, Z } from './kit.js';

const NEVER = 99;                                    // seconds since something you have not asked for
// a small knock: it swings out and comes to rest. s: seconds since
const knock = (s, fast, wide) => (s > 0 ? Math.exp(-s * fast) * Math.sin(s * wide) : 0);

// ---- 6: pictures and film go in, and one comes out for each
// the files of the big pile: which picture, how wide, where from the boxes, how it leans
const PILE = [
  { name: 'hear-2', w: 1.95, x: -5.3, z: -1.2, turn: -0.06 }, { name: 'hear-4', w: 1.55, x: -6.75, z: -0.3, turn: 0.05 },
  { name: 'chest-4', w: 1.5, x: -4.2, z: 0.4, turn: 0 }, { name: 'hear-2', w: 1.3, x: -5.8, z: 1.2, turn: 0.08 }];
const AWAY = 0.35;                                   // seconds it takes to put the last file away
export function createStorage(ctx, { kit, things: { P, things }, five: { figs, hand }, touch, now }) {
  const { prop, shade, still, PX, SMALL } = kit;
  const pile = PILE.map((f) => prop(f.name, f.w)), going = PILE.map((f) => prop(f.name, f.w * 0.62, [0.5, 0.5]));
  const out = ['hear-2', 'chest-4', 'hear-4', 'hear-2', 'chest-4'].map((name) => prop(name, 0.8, [0.5, 0.5]));
  // the files asked for later: seconds since each of them asked, how wide the file was they had, and how long they have had one
  const asked = new Array(5).fill(NEVER), old = new Array(5).fill(0), has = new Array(5).fill(-1);
  let who = 0, quiet = NEVER;                        // who asked last, and how long ago
  function fetch(step) { who = (who + step) % 5; old[who] = has[who] > 0 ? out[who].w : 0; asked[who] = quiet = 0; }
  const mid = new Vector3(), mouth = new Vector3(), a = new Vector3(), c = new Vector3();
  const spot = touch.spot({ at: () => mid.set(P[6].x, T + 1.9, P[6].z + 0.4), w: 3.0, h: 3.8, label: 'Fetch a file', tap: () => fetch(1) });

  return {
    spot,
    update() {
      const near = now.near(6), A = now.age[6] * near, q = P[6];
      let gulp = 0;                                  // the boxes, each time something goes in or out
      spot.on = now.at === 6 && !ctx.reduced;        // with reduced motion everybody has a file, and keeps it
      things[6].turn = 0;                            // full boxes: they do not lean when they jump
      if (near <= 0.01) { asked.fill(NEVER); quiet = NEVER; return; }
      if (now.at === 6) { quiet += now.dt; for (let i = 0; i < 5; i++) asked[i] += now.dt; }
      if (still && A > 6.5 && quiet > 4.4) fetch(2);      // left alone, one of them asks for a file every few seconds
      mouth.set(q.x, q.y + 0.86 * q.w, q.z + 0.12);
      for (let i = 0; i < 4; i++) {
        const { w, x, z, turn } = PILE[i], grow = pop(A - 0.05 - i * 0.12, 0.45);
        a.set(q.x + x * PX, T, Z + z); set(pile[i], a, near * (grow > 0 ? 1 : 0), w * SMALL * grow, turn); shade(a.x, a.z, w * SMALL, 0.42 * near * clamp01(grow));
        const s = A - 0.8 - i * 0.42, fly = clamp01(s / 0.95), e = easeIO(fly);
        // low on a desktop: the words are over it
        if (s > 0 && fly < 1) { a.y = T + 0.5 * w; arc(c, a, mouth, e, ctx.phone ? 2.0 : 0.3); set(going[i], c, near, w * SMALL * lerp(0.95, 0.3, e), turn + 2.2 * e); }
        gulp += knock(s - 0.95, 5, 16);
      }
      for (let i = 0; i < 5; i++) {
        const g = figs[i], later = asked[i] < 90, s = later ? asked[i] - (old[i] ? AWAY : 0) : A - 2.9 - i * 0.3, e = easeIO(clamp01(s / 1.0)), side = 0.1 * (i % 2 ? 1 : -1);
        if (later && s <= 0) set(out[i], out[i], near, old[i] * Math.max(0.01, -s / AWAY), side);      // done with the last one: away, where it is
        if (s > 0) { hand(g, a, i === 0 ? 0.66 : 0.6, 0.5); a.z += 0.4; arc(c, mouth, a, e, 1.7); set(out[i], c, near, 0.86 * SMALL * lerp(0.35, 1, e), side + 2.4 * (1 - e)); }
        has[i] = s; gulp += knock(s, 5, 16);
        g.lift += 0.3 * near * hump((s - 0.9) / 0.6);
      }
      things[6].w = q.w * (1 + 0.05 * gulp); things[6].turn = 0.03 * gulp;
    },
    leave() { asked.fill(NEVER); has.fill(-1); quiet = NEVER; who = 0; },
  };
}

// ---- 7: a note from each, my answer in the middle, and strings between them
// where a note is pinned on the board, how wide it is, what is on it, whose it is (-1 is mine), when it comes, how it hangs
const MINE = -1, PAPER = ['#D97757', '#F0B62E', '#5C93E6', '#D9C6A2', '#8E8A86'];
const NOTES = [
  { x: -0.86, y: 3.05, w: 1.25, kind: 'long', who: 0, when: 0.5, turn: 0.05 }, { x: 0.62, y: 2.78, w: 1.1, who: 1, when: 1.35, turn: -0.06 },
  { x: -0.98, y: 1.72, w: 1.05, who: 2, when: 2.2, turn: -0.04 }, { x: 0.98, y: 1.62, w: 1.0, who: 3, when: 3.7, turn: 0.07 },
  { x: 0.0, y: 2.02, w: 1.12, kind: 'tick', who: MINE, when: 2.95, turn: -0.02 },
  // the ones you ask for, over the old notes at the top
  { x: 0.2, y: 3.35, w: 0.9, who: 4, turn: 0.1 }, { x: -1.0, y: 3.62, w: 0.82, who: 2, turn: -0.09 }, { x: 1.08, y: 3.52, w: 0.86, who: 3, turn: 0.06 },
];
const FIRST = 5, MORE = NOTES.length - FIRST;        // the first of those, and how many
const STAYS = 9, FALL = 0.7;                         // seconds one of them stays, and takes to fall off
const STRINGS = [[0, 1], [0, 2], [1, 3], [1, 4], [5, 1], [6, 0], [7, 1]];
export function createBoard(ctx, { kit, things: { P }, five: { figs, hand }, touch, now }) {
  const { tex, cut, cord, glow, still, R, U, F } = kit;
  const hang = new Group(); kit.place(hang);
  const notes = NOTES.map((n, i) => cut(tex(sheet(300, 300, noteArt(n.who === MINE ? '#FBF2DE' : PAPER[n.who], n.kind))), n.w, 1, [0.5, 0.12], 5.2 + i * 0.01));      // each over the ones before it
  const red = STRINGS.map(([i, j]) => {
    const p = NOTES[i], q = NOTES[j], sag = Math.min(p.y, q.y) + Math.abs(p.y - q.y) * 0.36 - 0.1;
    return cord([[p.x, p.y - 0.02, 0.24], [(p.x + q.x) / 2, sag, 0.27], [q.x, q.y - 0.02, 0.24]], { r: 0.022, own: RED, seg: 30, parent: hang });
  });
  const since = new Array(MORE).fill(NEVER);         // seconds since you asked for each of the others. Under 0: the last one makes room first
  const moves = (s) => s < 1.2 || (s > STAYS - 0.3 && s < NEVER);      // on its way up, or coming down
  let next = 0;
  const mid = new Vector3(), a = new Vector3(), b = new Vector3(), c = new Vector3();
  const spot = touch.spot({
    at: () => mid.set(P[7].x, T + 2.6, P[7].z + 0.4), w: 4.4, h: 4.6, label: 'Pin another note',
    tap() {
      for (let n = 0; n < MORE && moves(since[next]); n++) next = (next + 1) % MORE;
      if (moves(since[next])) return;                // all of them are on the move
      since[next] = ctx.reduced ? 2 : since[next] < 90 ? -0.25 : 0; next = (next + 1) % MORE;
    },
  });

  return {
    spot,
    update() {
      const near = now.near(7), A = now.age[7] * near, q = P[7], sc = q.w / 4.7, time = now.time;
      spot.on = now.at === 7 && !(ctx.reduced && since[next] < 90);      // with reduced motion they stay up, until there is no more room
      hang.position.set(q.x, q.y, q.z); hang.quaternion.copy(ctx.camera.quaternion); hang.scale.setScalar(sc);
      if (near < 0.01) { since.fill(NEVER); next = 0; for (const cable of red) cable.set(0); return; }
      if (still && now.at === 7) for (let j = 0; j < MORE; j++) if (since[j] < 90) since[j] = since[j] > STAYS + FALL ? NEVER : since[j] + now.dt;
      for (let i = 0; i < NOTES.length; i++) {
        const n = NOTES[i], extra = i >= FIRST, s = extra ? (since[i - FIRST] < 90 ? since[i - FIRST] : 0) : A - n.when;
        if (s === 0 || (s < 0 && !extra)) continue;
        a.copy(q).addScaledVector(R, n.x * sc).addScaledVector(U, n.y * sc).addScaledVector(F, 0.16);
        if (s < 0) { set(notes[i], a, near, n.w * sc * (-s / 0.25), n.turn); continue; }
        if (n.who === MINE) b.copy(ctx.camera.position).lerp(a, 0.45).addScaledVector(U, -1.6).addScaledVector(R, -0.6);
        else { hand(figs[n.who], b, 0.3, 0.7); b.z += 0.5; }
        const e = easeIO(clamp01(s / 0.7)), off = extra ? clamp01((s - STAYS) / FALL) : 0;
        arc(c, b, a, e, n.who === MINE ? 0.2 : 0.8); c.y -= 2.4 * off * off;
        const turn = n.turn + 0.5 * (1 - e) + 0.1 * knock(s - 0.7, 6, 18) + still * 0.012 * Math.sin(time * 1.3 + i) + 0.7 * off * Math.sign(n.turn);
        set(notes[i], c, near * smooth(s / 0.12) * (1 - smooth((off - 0.4) / 0.6)), n.w * sc * lerp(n.who === MINE ? 1.3 : 0.8, 1, e), turn);
        if (n.who !== MINE) figs[n.who].lift += 0.35 * near * hump(s / 0.6);
      }
      for (let i = 0; i < red.length; i++) {
        const j = STRINGS[i][0] - FIRST;
        if (j < 0) { red[i].set(near * easeOut(clamp01((A - NOTES[STRINGS[i][1]].when - 0.7) / 0.5))); continue; }
        const s = since[j] < 90 ? since[j] : 0;      // it is tied once the note hangs, and let go before it falls
        red[i].set(near * (s < 0 ? -s / 0.25 : easeOut(clamp01((s - 0.7) / 0.5)) * (1 - clamp01((s - STAYS + 0.3) / 0.3))));
      }
      // they go on talking: a light runs along the strings, one after the other
      if (still && near > 0.97 && A > 5.2) {
        hang.updateMatrixWorld();
        const s = (A - 5.2) / 1.15, j = Math.floor(s), run = (s - j) / 0.8;
        if (run < 1) {
          red[j % 4].path.getPoint(easeIO(run), a).applyMatrix4(hang.matrixWorld);
          const k = near * smooth(run / 0.15) * smooth((1 - run) / 0.15);
          glow(a.x, a.y, a.z + 0.1, 0.7, 0.85 * k, AMBER, 5.6); glow(a.x, a.y, a.z + 0.11, 0.34, k, PALE, 5.61);
        }
      }
    },
    leave() { since.fill(NEVER); next = 0; },
  };
}
