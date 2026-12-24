// The plan of the show: who wins each act and how tall that makes every stack, and where everything stands. Places are
// said in shares of the window at each stop and worked out in the world, again for every shape of window.
// A place is a number: 0 the opening, 1 to M the acts, END the bow.
import { Vector3 } from 'three';
import { clamp01 } from '../../core/clock.js';
import { $ } from '../../core/dom.js';
import { CLOSED, FLOOR, SEMI } from '../../scene/stack.js';

export const TAN = 2 * Math.tan((12 * Math.PI) / 180);               // the lens of every camera here, 24 degrees
export const N = 5;
export const LOFTY = CLOSED + (FLOOR.n - 1) * (SEMI - FLOOR.gap0);   // a stack that takes a deep breath: the winner's
const STEP = 0.46;                                                   // from one place to the next
const RISE = ['hard', 'talk'];                                       // what these shed rises, like bubbles and notes
const CLEAR = ['picture', 'video'];                                  // the wins the words call clear: these get confetti
// where the camera sits for each act: degrees around, how far, how high. (Past 13 degrees, and the pointer adds 3.5 more,
// the painted wall ends inside the window)
const SEATS = [
  [-10, 27, 1.5], [11, 26, 5.4], [-12.5, 27.5, 1.4], [6, 25.5, 7.4], [12.5, 27.5, 2.4],
  [-11, 26, 5.8], [-4, 28, 1.4], [12.5, 26, 4.6], [-12.5, 27, 1.5], [9, 25.5, 7.0],
];

// What each act is: who wins, how tall every stack stands, what everybody sent
export function readActs(ctx, blocks) {
  const { order, jobs, say } = ctx.data;
  const list = blocks.filter((b) => b.dataset.act).map((b) => {
    const id = b.dataset.act, job = jobs.find((j) => j.id === id), rank = job ? job.rank : order.map(() => null), win = order.indexOf(b.dataset.co);
    const score = (p) => { const r = rank.find((x) => x && x[0] === p); return r ? parseFloat(String(r[2]).replace(/,/g, '')) : 0; };
    const lowest = Math.max(...rank.map((r) => (r ? r[0] : 0)));
    // a win by a hair looks like one: the second stands nearly as tall
    const lead = clamp01(0.28 + 1.5 * ((score(1) - score(2)) / Math.max(1e-6, score(1) - score(lowest))));
    const tall = rank.map((r) => {
      if (!r) return -0.06;                                          // it did not take part: under the boards
      return r[0] === 1 ? LOFTY : LOFTY - STEP * (r[0] - 1) + (r[0] === 2 ? STEP * (1 - lead) : 0);
    });
    const sent = order.map((co) => { const li = $(`.ail-field [data-co='${co}']`, b); return li ? li.textContent : say.untested; });
    return {
      id, win, side: win < 2 ? -1 : 1, tall, sent, place: rank.map((r) => (r ? r[0] : 0)), out: rank.map((r) => !r), thing: b.dataset.thing,
      label: $("[data-ink='label']", b).textContent, clear: CLEAR.includes(id), rise: RISE.includes(id),
    };
  });
  const M = list.length, END = M + 1;
  return {
    list, M, END,
    winAt: (k) => (k > 0 && k < END ? list[k - 1].win : -1),
    tallAt: (k, t) => (k > 0 && k < END ? list[k - 1].tall[t] : CLOSED),
    // which of its winner's rosettes this act's is (its place on the stack), and how many that winner gets
    nth: list.map((a, i) => list.slice(0, i).filter((b) => b.win === a.win).length),
    won: list.map((a) => list.filter((b) => b.win === a.win).length),
  };
}

export function createPlan(ctx, acts) {
  const { rig, camera, phone } = ctx, { list, END } = acts;
  const Z = phone ? 9 : 6;                                           // how far out the front of the stage is
  const cams = [];
  // for each place: where the winner stands in front (front, z), the middle of the row, how large the figure and the thing
  // are (m, dm), where the thing hangs, the dark behind the words (veil, big), each stack (tx, tz, ty its turn), the scenery,
  // where confetti comes down (fall), and on a phone the empty floor beside the winner, for its slip (aside)
  const put = Array.from({ length: END + 1 }, () => ({
    front: 0, row: 0, gap: 3, z: 6, m: 1, dm: 1, hang: new Vector3(), veil: new Vector3(), big: 1,
    tx: new Float32Array(N), tz: new Float32Array(N), ty: new Float32Array(N),
    decor: [0, 1].map(() => ({ at: new Vector3(), h: 1, w: 1 })), fall: { x: 0, z: 2.5, m: 1, up: 1 }, aside: new Vector3(),
  }));
  const swag = [-1, 1].map(() => ({ a: new Vector3(), b: new Vector3(), low: new Vector3() }));      // the two strings of lanterns
  const drape = { half: 9, tall: 13, cy: 5, r: 2 };                  // the curtain: half its width, its height, where its crest is
  let shape = 0;

  const fr = new Vector3(), rt = new Vector3(), up = new Vector3(), eye = new Vector3(), v = new Vector3();
  const look = (c) => { eye.set(...c.pos); fr.set(...c.look).sub(eye).normalize(); rt.crossVectors(fr, up.set(0, 1, 0)).normalize(); up.crossVectors(rt, fr); };
  const toward = (c, wx, wy, out) => out.copy(fr).addScaledVector(rt, (wx - (c.cx ?? 0.5)) * TAN * shape).addScaledVector(up, -(wy - (phone ? c.cy : c.cyd)) * TAN);
  // the point at depth z that this camera sees at wx, wy of the window
  const ray = (c, wx, wy, z, out) => { look(c); toward(c, wx, wy, out); return out.multiplyScalar((z - eye.z) / out.z).add(eye); };
  // the point of the floor at depth z that it sees at wx
  const floorAt = (c, wx, z) => {
    look(c);
    const q = (wx - (c.cx ?? 0.5)) * TAN * shape, a = -eye.x * rt.x - eye.y * rt.y + (z - eye.z) * rt.z, b = -eye.x * fr.x - eye.y * fr.y + (z - eye.z) * fr.z;
    return (q * b - a) / (rt.x - q * fr.x);
  };
  // how deep on the floor the point is that it sees at wx, wy
  const deepAt = (c, wx, wy) => { look(c); toward(c, wx, wy, v); return eye.z + (v.z * -eye.y) / Math.min(-1e-3, v.y); };
  const sizeAt = (c, p) => { look(c); return TAN * v.copy(p).sub(eye).dot(fr); };                    // a window height at that point, in units

  const seat = (az, r, y, fit, base) => {
    const far = Math.max(r, fit / (TAN * shape));
    if (phone) return rig.orbit(az * 0.6, far, far * 0.17 + y * 0.5, [0, (base - 0.3) * TAN * far, 0], { cy: 0.3 });
    return rig.orbit(az, far, y * (far / r), [0, (base - 0.5) * TAN * far, 0], { cyd: 0.5 });
  };
  const seatAt = (k) => {
    if (k === 0) return seat(0, 28.5, 3.0, phone ? 14.4 : 25, phone ? 0.53 : 0.845);
    if (k === END) return seat(0, 25, 2.4, phone ? 14.4 : 22, phone ? 0.53 : 0.87);
    return seat(...SEATS[k - 1], phone ? 13.6 : 23.4, phone ? 0.485 : 0.872);
  };
  function layPlace(k) {
    const a = list[k - 1], p = put[k], s = a ? a.side : 0, c = cams[k] = seatAt(k);
    p.gap = phone ? 2.62 : k === 0 ? 4.1 : k === END ? 3.65 : 2.88;
    p.row = a && !phone ? floorAt(c, 0.5 - s * 0.138, 0) : 0;
    // in an act the row turns toward you, and each stack a little more, so none stands in front of its neighbour
    const turn = a ? Math.atan2(c.pos[0], c.pos[2]) * 0.8 : 0;
    for (let i = 0; i < N; i++) {
      const o = (i - 2) * p.gap;
      p.tx[i] = p.row + o * Math.cos(turn); p.tz[i] = -o * Math.sin(turn);
      p.ty[i] = a ? 0.62 * Math.atan2(c.pos[0] - p.tx[i], c.pos[2] - p.tz[i]) : 0;
    }
    const wx = 0.5 + s * (phone ? 0.185 : 0.3);
    p.z = a ? (phone ? deepAt(c, wx, 0.672) : Math.min(6.4, Math.max(2.6, deepAt(c, wx, 0.925)))) : Z;
    p.front = a ? floorAt(c, wx, p.z) : 0;
    if (a) ray(c, 0.5 + s * (phone ? 0.25 : 0.268), phone ? 0.105 : 0.1, phone ? 3 : p.z - 1, p.hang); else p.hang.set(0, 6, 0);
    // on a phone the figure in front and the thing above are a share of the window
    if (phone && a) { p.m = (0.225 * sizeAt(c, v.set(p.front, 0, p.z))) / 3.85; p.dm = (0.15 * sizeAt(c, p.hang)) / 2.6; }
    // confetti comes down behind the winner and the hanging thing, so it never crosses a sign, and on a phone behind the stacks
    // too, where the slips are close. In the window it is as large, as far from the middle and as high (up) as if it fell around
    // the winner: the floor back there is higher in the window, and on a phone the bits would fly behind the words of the bar
    if (a) {
      const F = p.fall, z = F.z = phone ? -3.5 : p.z - 3.85;
      F.x = floorAt(c, wx, z + 0.6); F.m = (p.m * sizeAt(c, v.set(F.x, 0, z + 0.6))) / sizeAt(c, v.set(p.front, 0, p.z + 0.6));
      const high = 7.7;                                              // where the bit that flies highest turns
      look(c); v.set(p.front, high * p.m, p.z + 0.6).sub(eye);
      F.up = ray(c, wx, (phone ? c.cy : c.cyd) - v.dot(up) / (v.dot(fr) * TAN), z + 0.6, v).y / (high * F.m);
      ray(c, 0.5 - s * 0.26, 0.585, p.z, p.aside);
    }
    // the scenery hangs across from the winner, over the stacks and well behind them. Which piece is the higher one alternates
    if (a) {
      p.decor.forEach((d, n) => {
        const low = (n + k) % 2;
        ray(c, 0.5 - s * (phone ? 0.09 + 0.235 * n : 0.272 + 0.112 * n), phone ? 0.115 + 0.03 * low : 0.105 + 0.04 * low, -7, d.at);
        d.h = (phone ? 0.088 : 0.17) * sizeAt(c, d.at); d.w = (phone ? 0.205 : 0.1) * shape * sizeAt(c, d.at);
      });
    }
    ray(c, 0.5, 0.2, -5, p.veil); p.big = sizeAt(c, p.veil);
  }
  const plan = {
    Z, cams, put, swag, drape, shape: 0,
    lay() {
      if (shape === camera.aspect) return;
      shape = plan.shape = camera.aspect;
      for (let k = 0; k <= END; k++) layPlace(k);
      const c = cams[0], z = Z + 1.5;
      drape.half = 0.5 * TAN * shape * (c.pos[2] - z);
      drape.tall = ray(c, 0.5, -0.16, z, v).y; drape.cy = ray(c, 0.5, phone ? 0.3 : 0.4, z, v).y;
      drape.r = Math.min(drape.half * 0.62, 0.235 * sizeAt(c, v));
      [-1, 1].forEach((d, i) => {
        const e = cams[END], w = swag[i];
        ray(e, 0.5 + d * 0.53, phone ? 0.07 : -0.03, 1.5, w.a);
        ray(e, 0.5 + d * (phone ? 0 : 0.07), phone ? 0.175 : -0.05, 1.5, w.b);
        ray(e, 0.5 + d * (phone ? 0.27 : 0.33), phone ? 0.175 : 0.2, 1.5, w.low);
      });
    },
    cam(k) { plan.lay(); return cams[k]; },
  };
  plan.lay();
  return plan;
}
