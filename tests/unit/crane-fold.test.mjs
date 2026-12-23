// The crane a post folds into, as geometry in plain node (src/scripts/crane/: fold-data.js as pose.js reads it, and
// flight.js; src/data/cranes.js): the flat sheet is the whole square once, its creases can fold flat, the paper never
// stretches further than the solver said (scripts/tools/crane/, whose crease pattern the baked file still matches),
// the fold and the wingbeat start and end where they should, and the flight has no jump and ends out of the window.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PAPERS, PLAIN, paperOf } from '../../src/data/cranes.js';
import { TOPIC_KEYS } from '../../src/data/taxonomy.js';
import { AXES, BEATS, CREASES, FOLDS, PANEL, POINTS, STEP, TRI, UV } from '../../src/scripts/crane/fold-data.js';
import { FLY_S, FOLD_S, REST_S, flying, folding } from '../../src/scripts/crane/flight.js';
import { mat3 } from '../../src/scripts/crane/math.js';
import { fill } from '../../src/scripts/crane/patterns.js';
import { CORNERS, REST_DEG, beatAt, corners, foldAt, upright, uvs } from '../../src/scripts/crane/pose.js';
import { pattern } from '../../scripts/tools/crane/pattern.mjs';

// What bake.mjs prints: how far an edge is from its own length at most. Rounding to STEP moves an end by half a step
// on each axis, which is a lot of a very short edge.
const FOLDING = 0.405, CRANE = 0.085, ROUNDING = Math.sqrt(3) * STEP;

const range = (n) => Array.from({ length: n }, (_, i) => i);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const threes = (list) => range(list.length / 3).map((i) => Array.from(list.slice(i * 3, i * 3 + 3)));
const furthest = (a, b) => Math.max(...range(a.length).map((i) => Math.abs(a[i] - b[i])));

const SHEET = range(POINTS).map((i) => [UV[i * 2], UV[i * 2 + 1], 0]);
const TRIANGLES = threes(TRI);
const twice = (P, [a, b, c]) => cross(sub(P[b], P[a]), sub(P[c], P[a]));   // twice the area, as a vector
const area = (P, t) => Math.hypot(...twice(P, t)) / 2;
const total = (P) => TRIANGLES.reduce((s, t) => s + area(P, t), 0);
const point = (x, y) => SHEET.findIndex((p) => Math.hypot(p[0] - x, p[1] - y) < 3e-4);

// each edge once, with the panels on its two sides (one side on the sheet's border)
const EDGES = [...TRIANGLES.reduce((edges, t, i) => {
  t.forEach((a, k) => {
    const b = t[(k + 1) % 3], key = [a, b].sort((x, y) => x - y).join();
    edges.set(key, { ends: [a, b], length: Math.hypot(...sub(SHEET[a], SHEET[b])), panels: [...(edges.get(key)?.panels ?? []), PANEL[i]] });
  });
  return edges;
}, new Map()).values()];

const fold = (i) => [`fold ${i}`, threes(foldAt(i / (FOLDS - 1)))];
const FOLD_POSES = range(FOLDS).map(fold);
const CRANE_POSES = [FOLD_POSES.at(-1), ...range(25).map((i) => [`wings at ${40 + i * 4}`, threes(beatAt(40 + i * 4))])];

test('the baked sheet is the tool\'s crease pattern: points, triangles, panels and creases', () => {
  const { points, triangles, panelOf, creases } = pattern(), four = (v) => +v.toFixed(4);
  assert.deepEqual(UV, points.flat().map(four));
  assert.deepEqual(TRI, triangles.flat());
  assert.deepEqual(PANEL, panelOf);
  assert.deepEqual(CREASES, creases.filter((c) => c.sign).map((c) => [...[...c.a, ...c.b].map(four), c.sign]));
  assert.equal(UV.length, POINTS * 2);
  assert.equal(CORNERS, TRI.length);
});

test('flat, the triangles cover the whole square, each part of it once, print side up', () => {
  for (const t of TRIANGLES) assert.ok(twice(SHEET, t)[2] > 0, `triangle ${t} runs clockwise or has no area`);
  assert.ok(Math.abs(total(SHEET) - 4) < 1e-3, `area ${total(SHEET)}`);
  const border = EDGES.filter((e) => e.panels.length === 1);
  assert.ok(EDGES.every((e) => e.panels.length <= 2), 'an edge has three triangles');
  assert.ok(Math.abs(border.reduce((s, e) => s + e.length, 0) - 8) < 1e-3, 'the border is the square\'s');
  for (const { ends: [a, b] } of border) {
    assert.ok([0, 1].some((k) => Math.abs(SHEET[a][k]) === 1 && SHEET[a][k] === SHEET[b][k]), `${a}-${b} is a hole in the sheet`);
  }
  // the page's own coordinates: 0 to 1, y down, corner to corner
  const page = uvs(), first = TRI.indexOf(point(-1, 1));
  assert.equal(page.length, TRI.length * 2);
  assert.deepEqual([Math.min(...page), Math.max(...page)], [0, 1]);
  assert.deepEqual([...page.slice(first * 2, first * 2 + 2)], [0, 0], 'the head is the page\'s top left corner');
});

test('every crease runs along the edges of two panels, and only what the petal folds flatten again parts two without one', () => {
  const on = ({ ends }) => {
    const mid = SHEET[ends[0]].map((x, k) => (x + SHEET[ends[1]][k]) / 2);
    return CREASES.some(([ax, ay, bx, by]) => {
      const l = Math.hypot(bx - ax, by - ay), t = ((mid[0] - ax) * (bx - ax) + (mid[1] - ay) * (by - ay)) / l;
      return t > 0 && t < l && Math.abs((mid[0] - ax) * (by - ay) - (mid[1] - ay) * (bx - ax)) / l < 3e-4;
    });
  };
  const creased = EDGES.filter(on), length = CREASES.reduce((s, [a, b, c, d]) => s + Math.hypot(c - a, d - b), 0);
  assert.ok(Math.abs(creased.reduce((s, e) => s + e.length, 0) - length) < 5e-3, 'a crease leaves the edges');
  for (const e of creased) assert.ok(e.panels.length === 2 && e.panels[0] !== e.panels[1], `${e.ends} is creased inside a panel`);
  for (const e of EDGES.filter((x) => x.panels.length === 2 && x.panels[0] !== x.panels[1] && !on(x))) {
    assert.ok([0, 1].some((k) => e.ends.every((i) => SHEET[i][k] === 0)), `${e.ends} parts two panels with no crease`);
  }
});

test('Maekawa and Kawasaki hold at every point inside the sheet where creases meet', () => {
  const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 3e-4, meets = [];
  for (const p of CREASES.flatMap(([a, b, c, d]) => [[a, b], [c, d]])) {
    if (Math.max(...p.map(Math.abs)) < 1 && !meets.some((q) => same(p, q))) meets.push(p);
  }
  assert.equal(meets.length, 54);
  for (const p of meets) {
    const rays = [];   // the creases that leave p; one that passes through leaves it both ways
    for (const [ax, ay, bx, by, sign] of CREASES) {
      const a = [ax, ay], b = [bx, by], l = Math.hypot(bx - ax, by - ay);
      const off = Math.abs((p[0] - ax) * (by - ay) - (p[1] - ay) * (bx - ax)) / l, t = ((p[0] - ax) * (bx - ax) + (p[1] - ay) * (by - ay)) / l;
      if (off > 3e-4 || t < -3e-4 || t > l + 3e-4) continue;
      for (const end of [a, b]) if (!same(p, end)) rays.push({ at: (Math.atan2(end[1] - p[1], end[0] - p[0]) * 180) / Math.PI, sign });
    }
    rays.sort((x, y) => x.at - y.at);
    assert.equal(rays.length % 2, 0, `${p}: ${rays.length} creases`);
    assert.equal(Math.abs(rays.reduce((s, r) => s + r.sign, 0)), 2, `${p}: mountains and valleys differ by two`);
    const gaps = rays.map((r, i) => (rays[(i + 1) % rays.length].at - r.at + 360) % 360);
    const every2nd = gaps.reduce((s, g, i) => s + (i % 2 ? g : 0), 0);
    assert.ok(Math.abs(every2nd - 180) < 0.05, `${p}: every second angle adds up to ${every2nd}`);
  }
});

test('the paper keeps its size: no edge or triangle further off than the solver left it, and little more between poses', () => {
  const off = (P, e) => Math.abs(Math.hypot(...sub(P[e.ends[0]], P[e.ends[1]])) - e.length);
  const hold = (poses, stretch) => {
    for (const [name, P] of poses) {
      for (const e of EDGES) assert.ok(off(P, e) <= stretch * e.length + ROUNDING, `${name}: edge ${e.ends} is off by ${off(P, e)} of ${e.length}`);
      assert.ok(Math.abs(total(P) / 4 - 1) < 0.025, `${name}: the whole sheet is ${total(P) / 4} of itself`);
    }
  };
  hold(FOLD_POSES, FOLDING);
  hold(CRANE_POSES, CRANE);
  for (const [name, P] of CRANE_POSES) {
    for (const t of TRIANGLES) assert.ok(Math.abs(area(P, t) / area(SHEET, t) - 1) < 0.12, `${name}: triangle ${t} has ${area(P, t) / area(SHEET, t)} of its area`);
    const mean = EDGES.reduce((s, e) => s + off(P, e) / e.length, 0) / EDGES.length;
    assert.ok(mean < 0.011, `${name}: edges are off by ${mean} on average`);
  }
  // pose.js curves from pose to pose, and a straight way across a wide swing would shorten the paper: the baker keeps
  // the poses close where the neck and the tail snap up.
  for (const i of range(FOLDS - 1)) {
    for (const part of [0.25, 0.5, 0.75]) {
      const [name, P] = fold(i + part), share = total(P) / 4;
      assert.ok(share > 0.96 && share < 1.04, `${name}: the whole sheet is ${share} of itself`);
    }
  }
});

test('the fold starts as the flat page and ends as the crane the wingbeat takes up', () => {
  assert.ok(furthest(foldAt(0), SHEET.flat()) <= STEP / 2 + 5e-5, 'the first pose is the flat sheet');
  assert.ok(furthest(foldAt(1), beatAt(96)) < STEP, 'the last pose is the crane with its wings 96 degrees down');
  assert.deepEqual(beatAt(0), beatAt(40));
  assert.deepEqual(beatAt(200), beatAt(40 + 12 * (BEATS - 1)));
  for (const [i, a] of AXES.entries()) for (const [j, b] of AXES.entries()) assert.ok(Math.abs(dot(a, b) - (i === j)) < 1e-4, 'three axes at right angles');
  assert.ok(dot(cross(AXES[0], AXES[1]), AXES[2]) > 0, 'and not a mirror image');
});

test('turned upright the crane has its head at +x, its tail at -x, a wing on each side, and beats them down', () => {
  const m = mat3(upright), stand = (P) => P.map((p) => [0, 1, 2].map((r) => m[r] * p[0] + m[3 + r] * p[1] + m[6 + r] * p[2]));
  const [right, head, left, tail] = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([x, y]) => point(x, y));
  const rest = stand(threes(beatAt(REST_DEG)));
  assert.ok(rest[head][0] > 0.5 && rest[tail][0] < -0.5, `head ${rest[head]}, tail ${rest[tail]}`);
  assert.ok(rest[right][2] > 0.5 && rest[left][2] < -0.5, `wings ${rest[right]} and ${rest[left]}`);
  const tips = range(BEATS).map((i) => stand(threes(beatAt(40 + 12 * i)))).map((P) => [P[right][1], P[left][1]]);
  tips.slice(1).forEach((tip, i) => tip.forEach((y, k) => assert.ok(y < tips[i][k] - 0.05, `beat ${i + 1}, wing ${k}: ${y} after ${tips[i][k]}`)));
  // what the renderers draw: every corner in place, one unit normal a panel
  const flat = foldAt(0), pos = new Float32Array(CORNERS * 3), normal = new Float32Array(CORNERS * 3);
  corners(flat, pos, normal);
  assert.deepEqual(threes(pos), TRI.map((v) => Array.from(flat.slice(v * 3, v * 3 + 3))));
  assert.deepEqual(new Set(normal), new Set([0, 1]));
  corners(beatAt(REST_DEG), pos, normal);
  for (const n of threes(normal)) assert.ok(Math.abs(Math.hypot(...n) - 1) < 1e-5, 'a panel has no normal');
});

// The sheet is at most 340 px wide, or 78% of a phone; the reader may have it anywhere in the window.
const VIEWS = { desktop: [1280, 800], wide: [2560, 1440], phone: [390, 844], 'small phone': [360, 640], 'phone on its side': [844, 390] };
const FLIGHTS = Object.entries(VIEWS).flatMap(([name, [w, h]]) => [0.1, 0.5, 0.9].map((y) => ({
  name: `${name}, sheet at ${y}`, view: { w, h }, box: { x: w / 2, y: h * y, half: Math.min(340, 0.78 * w) / 2 },
})));
const placed = (s) => {
  const m = mat3(s.turn), P = threes(s.wings === undefined ? foldAt(s.fold) : beatAt(s.wings));
  return P.map((p) => s.at.map((x, r) => x + s.size * (m[r] * p[0] + m[3 + r] * p[1] + m[6 + r] * p[2])));
};

test('the fold begins exactly over the sheet on the page, with no shadow', () => {
  for (const { name, box } of FLIGHTS) {
    const s = folding(0, box), P = placed(s);
    P.forEach((p, i) => assert.ok(furthest(p, [box.x + SHEET[i][0] * box.half, -box.y + SHEET[i][1] * box.half, 0]) < 0.1, `${name}: point ${i} at ${p}`));
    assert.deepEqual([s.fold, s.worn, s.shade, s.ink], [0, 0, 0, 0], name);
    assert.equal(folding(FOLD_S, box).fold, 1, name);
  }
});

test('from the first frame to the last every number is finite and nothing jumps, the two joins included', () => {
  const RATE = 240, ends = FOLD_S + REST_S + FLY_S;
  for (const { name, view, box } of FLIGHTS) {
    const at = (t) => (t < FOLD_S ? folding(t, box) : flying(t - FOLD_S, box, view));
    const times = [...range(Math.ceil(ends * RATE)).map((i) => i / RATE), ends];
    for (const join of [FOLD_S, FOLD_S + REST_S]) times.push(join - 1e-9, join);
    let before = null;
    for (const t of times.sort((a, b) => a - b)) {
      const s = at(t), when = `${name}, ${t.toFixed(3)} s`;
      const numbers = [...s.at, ...s.turn, s.size, s.worn, s.shade, s.ink, s.wings ?? s.fold];
      assert.ok(numbers.every(Number.isFinite), `${when}: ${numbers}`);
      assert.ok(Math.abs(Math.hypot(...s.turn) - 1) < 1e-6, `${when}: the turn is not a turn`);
      if (before) {
        const turned = (360 / Math.PI) * Math.acos(Math.min(1, Math.abs(dot(s.turn, before.turn))));
        assert.ok(Math.hypot(...sub(s.at, before.at)) < 10, `${when}: moves ${sub(s.at, before.at)}`);
        assert.ok(turned < 1, `${when}: turns ${turned} degrees`);
        assert.ok(Math.abs(s.size - before.size) < 0.5, `${when}: size ${before.size} to ${s.size}`);
        for (const k of ['worn', 'shade', 'ink']) assert.ok(Math.abs(s[k] - before[k]) < 0.03, `${when}: ${k} ${before[k]} to ${s[k]}`);
        if (s.wings !== undefined && before.wings !== undefined) assert.ok(Math.abs(s.wings - before.wings) < 3, `${when}: wings ${before.wings} to ${s.wings}`);
      }
      before = s;
    }
    // the fold hands over the crane it ends as: the same place, and every point within two px
    const last = folding(FOLD_S, box), first = flying(0, box, view), there = placed(first);
    assert.ok(furthest(last.at, first.at) < 1e-9, `${name}: the flight starts elsewhere`);
    placed(last).forEach((p, i) => assert.ok(Math.hypot(...sub(p, there[i])) < 2, `${name}: point ${i} jumps at the join`));
  }
});

test('the flight ends with the whole crane past the top of the window', () => {
  for (const { name, view, box } of FLIGHTS) {
    const over = REST_S + FLY_S, end = range(over * 60 + 1).map((i) => flying(i / 60, box, view)).find((s) => s.done);
    assert.equal(flying(over, box, view).done, true, name);
    assert.equal(flying(REST_S + 1, box, view).done, false, name);
    assert.ok(end.ink < 0.01, `${name}: its shadow is still there, ${end.ink}`);
    // as gl.js looks at it, from 1500 px over the middle of the window
    const onScreen = ([, y, z]) => (y + view.h / 2) / (1 - z / 1500) - view.h / 2;
    for (const p of placed(end)) assert.ok(onScreen(p) > 0, `${name}: ${p} is still in sight, at ${onScreen(p)}`);
  }
});

test('every topic has its own paper, a pattern that draws, and any other topic the plain one', () => {
  assert.deepEqual(Object.keys(PAPERS).sort(), [...TOPIC_KEYS].sort());
  for (const topic of TOPIC_KEYS) assert.equal(paperOf(topic), PAPERS[topic]);
  for (const topic of [undefined, '', 'cooking']) assert.equal(paperOf(topic), PLAIN);
  assert.equal(new Set(Object.values(PAPERS).map((p) => p.pattern)).size, TOPIC_KEYS.length, 'two topics share a pattern');
  for (const paper of [...Object.values(PAPERS), PLAIN]) {
    assert.match(paper.ground, /^#[0-9a-f]{6}$/);
    assert.match(paper.line, /^#[0-9a-f]{6}$/);
    let strokes = 0;
    const ctx = new Proxy({}, { get: (_, k) => (...args) => {
      assert.ok(args.every((a) => typeof a !== 'number' || Number.isFinite(a)), `${paper.pattern}: ${String(k)}(${args})`);
      if (k === 'fill' || k === 'stroke') strokes++;
    }, set: () => true });
    fill(ctx, paper, 400, 40);
    assert.ok(strokes > 0, `${paper.pattern} draws nothing`);
  }
});
