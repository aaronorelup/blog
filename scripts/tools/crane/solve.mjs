// Folds the crease pattern in space: the sheet's points move until every edge has its own length again (bars) and
// every crease has the angle this moment asks of it (hinges), a little at a time, so the paper bends the way it must
// between the flat page and the crane. solve() answers the points at each step of the fold, then with the wings held
// at each angle of a beat, and how far the edges stretched.
import { HEAD_CORNER, HEAD_CREASE, Pab, Pbc, Pcd, Pda, SHAPE, pattern } from './pattern.mjs';

export const FRAMES = 150, SEEN = 15;   // SEEN poses kept a frame
const STEPS = 60, PASSES = 16;   // steps a frame, passes over the bars and hinges a step
const CREASED = 170;   // how far a crease closes: short of 180, so the layers lie apart
const OPEN = 50;       // the body opens this much as the wings come down
const WINGS = 96;      // how far below straight up the fold leaves the wings, then the angles of a beat
export const BEAT = [40, 52, 64, 76, 88, 100, 112, 124, 136], REST = BEAT.indexOf(88);
// When each move runs, as shares of the fold: the square base, a petal fold for each wing, the legs narrowed, the neck
// and tail folded up inside, the head, the wings.
const WHEN = {
  base: [0, 0.17], petalA: [0.17, 0.31], petalC: [0.23, 0.37], narrow: [0.38, 0.49], reverse: [0.5, 0.72],
  head: [0.74, 0.86], wings: [0.84, 1],
};

export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a) => { const l = Math.sqrt(dot(a, a)); return a.map((x) => x / l); };
const rad = (deg) => (deg * Math.PI) / 180;
// how far a move is at time t, eased, 0 to 1
const done = (move, t) => {
  const [a, b] = WHEN[move], x = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

// The angle in degrees a hinge should have at time t with the wings `wings` degrees down: 0 flat, valleys positive.
function angleAt({ tag, sign, half }, t, wings) {
  const base = done('base', t), petal = done(half, t), reverse = done('reverse', t), open = done('wings', t) * OPEN;
  switch (tag) {
    case 'base': return -(CREASED - open) * base;
    case 'mid': return -CREASED * base * (1 - petal);
    case 'spine': return (CREASED - open) * base;
    case 'spineNeck': case 'spineTail': return CREASED * (base - 2 * reverse);
    case 'spineHead': return CREASED * (base - 2 * reverse + 2 * done('head', t));
    case 'petal': return -CREASED * petal;
    case 'petalup': return (CREASED - open * 0.5) * petal;
    case 'narrow': return sign * CREASED * done('narrow', t);
    case 'neck': case 'tail': return sign * CREASED * reverse;
    case 'head': return sign * CREASED * done('head', t);
    case 'wingdown': return sign * wings * done('wings', t);
    default: return 0;   // inside a flat panel
  }
}

// Every edge as a bar with its length, and every edge two triangles share as a hinge a-b with c and d across it.
function edgesOf({ points: V, triangles, creases }) {
  const found = new Map(), bars = [], hinges = [];
  for (const t of triangles) {
    t.forEach((a, i) => {
      const b = t[(i + 1) % 3], key = `${Math.min(a, b)} ${Math.max(a, b)}`;
      if (!found.has(key)) found.set(key, []);
      found.get(key).push({ a, b, c: t[(i + 2) % 3] });
    });
  }
  const holds = ({ a, b }, p) => {
    const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y), t = ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / l / l;
    return Math.abs((p[0] - a[0]) * y - (p[1] - a[1]) * x) / l < 1e-6 && t > 0 && t < 1;
  };
  for (const [{ a, b, c }, other] of found.values()) {
    bars.push([a, b, Math.hypot(V[a][0] - V[b][0], V[a][1] - V[b][1])]);
    if (!other) continue;
    const mid = [(V[a][0] + V[b][0]) / 2, (V[a][1] + V[b][1]) / 2], crease = creases.find((q) => holds(q, mid));
    hinges.push({ a, b, c, d: other.c, tag: crease?.tag, sign: crease?.sign, half: mid[0] + mid[1] > 0 ? 'petalA' : 'petalC', angle: 0, want: 0 });
  }
  return { bars, hinges };
}

export function solve() {
  const sheet = pattern(), V = sheet.points, { bars, hinges } = edgesOf(sheet);
  const P = V.map((v) => [v[0], v[1], 0]), before = P.map((p) => [...p]);
  const at = (p) => V.findIndex((v) => Math.hypot(v[0] - p[0], v[1] - p[1]) < 1e-6);
  const beak = at(HEAD_CORNER), nape = at(HEAD_CREASE), [ab, bc, cd, da] = [Pab, Pbc, Pcd, Pda].map(at);
  let held = null;   // while the head folds: the way its corner pointed and the way it turns

  // Turns the four points of a hinge toward its angle, at most 0.02 a pass; the angle is followed past 180 degrees.
  function bend(h, stiff) {
    const a = P[h.a], b = P[h.b], c = P[h.c], d = P[h.d], e = sub(b, a), l = Math.sqrt(dot(e, e));
    if (l < 1e-6) return;
    const n1 = cross(e, sub(c, a)), n2 = cross(sub(d, a), e), s1 = dot(n1, n1), s2 = dot(n2, n2);
    if (s1 < 1e-12 || s2 < 1e-12) return;
    let angle = -Math.atan2(dot(cross(n1, n2), [e[0] / l, e[1] / l, e[2] / l]), dot(n1, n2));
    while (angle - h.angle > Math.PI) angle -= 2 * Math.PI;
    while (angle - h.angle < -Math.PI) angle += 2 * Math.PI;
    h.angle = angle;
    const gc = n1.map((x) => (x * l) / s1), gd = n2.map((x) => (x * l) / s2);   // which way each point opens it
    const uc = dot(sub(c, a), e) / l / l, ud = dot(sub(d, a), e) / l / l;
    const ga = gc.map((x, i) => -(1 - uc) * x - (1 - ud) * gd[i]), gb = gc.map((x, i) => -uc * x - ud * gd[i]);
    const [wa, wb, wc, wd] = [ga, gb, gc, gd].map((g) => dot(g, g));
    let push = ((rad(h.want) - angle) * stiff) / (wa + wb + wc + wd);
    const most = Math.abs(push) * Math.sqrt(Math.max(wa, wb, wc, wd));
    if (most > 0.02) push *= 0.02 / most;
    for (let i = 0; i < 3; i++) { a[i] += push * ga[i]; b[i] += push * gb[i]; c[i] += push * gc[i]; d[i] += push * gd[i]; }
  }
  function pull([i, j, length]) {
    if (held && (i === beak || j === beak)) return;
    const a = P[i], b = P[j], e = sub(b, a), l = Math.sqrt(dot(e, e)), f = ((l - length) / l) * 0.5;
    for (let n = 0; n < 3; n++) { a[n] += e[n] * f; b[n] -= e[n] * f; }
  }

  // The hinges alone leave the head twisted half way, so its corner is led round the nape by hand, from up along the
  // neck to forward and down (the body points from the tail's petal points to the head's), and let go there.
  function hold() {
    const neck = sub(P[beak], P[nape]), along = unit(neck);
    const body = unit(sub(P[ab].map((x, i) => x + P[bc][i]), P[cd].map((x, i) => x + P[da][i])));
    const lean = dot(body, along);
    held = { along, forward: unit(body.map((x, i) => x - along[i] * lean)), length: Math.sqrt(dot(neck, neck)) };
  }
  function lead(t) {
    const a = rad(done('head', t) * (SHAPE.neck + SHAPE.head)), c = Math.cos(a), s = Math.sin(a);
    for (let i = 0; i < 3; i++) P[beak][i] = P[nape][i] + held.length * (c * held.along[i] + s * held.forward[i]);
    before[beak] = [...P[beak]];
  }
  const led = (h) => [h.a, h.b, h.c, h.d].includes(beak);
  function letGo(t) {
    held = null;
    for (const h of hinges) if (led(h)) h.angle = rad(angleAt(h, t, WINGS));
  }

  // One step: every point goes on as it was going, a little slower, then the bars and hinges have their passes.
  function step(t, wings) {
    for (const h of hinges) h.want = angleAt(h, t, wings);
    P.forEach((p, i) => {
      for (let n = 0; n < 3; n++) { const v = (p[n] - before[i][n]) * 0.9; before[i][n] = p[n]; p[n] += v; }
    });
    for (let pass = 0; pass < PASSES; pass++) {
      if (held) lead(t);
      for (const h of hinges) if (!held || !led(h)) bend(h, h.tag ? 0.12 : 0.25);
      for (const b of bars) pull(b);
      for (let i = bars.length - 1; i >= 0; i--) pull(bars[i]);
    }
  }
  const settle = (steps, wings) => { for (let i = 0; i < steps; i++) step(1, wings); };
  const pose = () => P.map((p) => [...p]);

  const folds = [pose()], beats = [];
  for (let frame = 0; frame < FRAMES; frame++) {
    for (let n = 1; n <= STEPS; n++) {
      const t = (frame + n / STEPS) / FRAMES;
      if (!held && t >= WHEN.head[0] && t < WHEN.head[1]) hold();
      if (held && t >= WHEN.head[1]) letGo(t);
      step(t, WINGS);
      if (n % (STEPS / SEEN) === 0) folds.push(pose());
    }
  }
  settle(300, WINGS);
  folds.push(pose());

  let wings = WINGS;
  const move = (to) => {
    while (Math.abs(wings - to) > 0.01) { wings += Math.sign(to - wings) * Math.min(2, Math.abs(to - wings)); settle(14, wings); }
    settle(60, wings);
  };
  move(BEAT[0]);
  for (const deg of BEAT) { move(deg); beats.push(pose()); }

  // how far any edge is from its own length at most, as a share of it
  const stretch = (poses) => poses.reduce((most, p) => bars.reduce((m, [i, j, length]) => {
    const e = sub(p[i], p[j]);
    return Math.max(m, Math.abs(Math.sqrt(dot(e, e)) / length - 1));
  }, most), 0);
  return { ...sheet, folds, beats, stretch: { folding: stretch(folds), crane: stretch([folds.at(-1), ...beats]) } };
}
