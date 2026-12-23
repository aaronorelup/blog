// The traditional crane's crease pattern, found by folding it flat: each face of the sheet carries the map that puts it
// in the folded crane, and a fold cuts the faces it crosses and leaves a crease in each. pattern() answers the points,
// the triangles, each triangle's flat panel and the creases (1 valley, -1 mountain from the print side, 0 flat again
// in the finished crane) to solve.mjs. The sheet runs -1 to 1, y up, print side up; the folded crane has the sheet's
// centre at 0,0, its four corners down at y = √2 and the head's side at +x.
const { SQRT2, SQRT1_2 } = Math;
const TINY = 1e-7;
const rad = (deg) => (deg * Math.PI) / 180;

// The crane's proportions: where the neck and tail leave the body and how far each leans from level, the head's
// length and lean, the line the wings fold down on, and the angle that narrows the legs. Lengths in sheet units.
export const SHAPE = { neckAt: 0.43, neck: 57, tailAt: 0.43, tail: 47, headLen: 0.27, head: 14, wingsAt: 0.2, narrow: 11.25 };

// The corners (A and C become the wings, B the head, D the tail), the edges' middles, and the points on the middle
// lines that the petal folds turn on.
const O = [0, 0], A = [1, 1], B = [-1, 1], C = [-1, -1], D = [1, -1];
const Mab = [0, 1], Mbc = [-1, 0], Mcd = [0, -1], Mda = [1, 0];
const k = 2 - SQRT2;
export const Pab = [0, k], Pbc = [-k, 0], Pcd = [0, -k], Pda = [k, 0];
const along = (corner, t) => [corner[0] * t, corner[1] * t];
export const HEAD_CORNER = B, HEAD_CREASE = along(B, (SQRT2 - SHAPE.headLen) / SQRT2);

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];

// Flat maps [a, b, c, d, e, f]: x' = ax + cy + e, y' = bx + dy + f.
const apply = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
const compose = (m, n) => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];
function mirror(p, q) {
  const [x, y] = sub(q, p), l = x * x + y * y, c = (x * x - y * y) / l, s = (2 * x * y) / l;
  return [c, s, s, -c, p[0] - c * p[0] - s * p[1], p[1] - s * p[0] + c * p[1]];
}
const beyond = (m, p, q) => compose(m, mirror(p, q));   // the face across the crease p-q from a face mapped by m
const faceDown = (m) => m[0] * m[3] - m[1] * m[2] > 0;   // the folded crane's y runs down: a face still print up is mirrored

function foldCrane() {
  let faces = [];
  const creases = [];
  const crease = (a, b, sign, tag) => creases.push({ a, b, sign, tag });
  const face = (tag, poly, m) => { faces.push({ ...tag, poly, m }); return m; };

  // The bird base, one half at a time: h 1 is the front (wing A), -1 the back (wing C). X is the half's wing corner,
  // Pr and Pl its petal points on the head's and the tail's side, Mr and Ml the edge middles there.
  function half(h, X, Pr, Pl, Mr, Ml, top) {
    face({ part: 'top', h }, [O, Pr, Pl], top);
    const wing = beyond(top, Pr, Pl);
    face({ part: 'wing', h }, [Pr, X, Pl], wing);
    face({ part: 'wing', h }, [Pr, Mr, X], beyond(wing, X, Pr));
    face({ part: 'wing', h }, [Pl, Ml, X], beyond(wing, X, Pl));
    const right = face({ part: 'leg', side: 1, h }, [O, B, Pr], beyond(top, O, Pr));
    const left = face({ part: 'leg', side: -1, h }, [O, D, Pl], beyond(top, O, Pl));
    face({ part: 'leg', side: 1, h }, [B, Mr, Pr], beyond(right, B, Pr));
    face({ part: 'leg', side: -1, h }, [D, Ml, Pl], beyond(left, D, Pl));
    crease(O, Pr, -1, 'base'); crease(O, Pl, -1, 'base');
    crease(Pr, Pl, 1, 'petalup');
    crease(X, Pr, -1, 'petal'); crease(X, Pl, -1, 'petal'); crease(B, Pr, -1, 'petal'); crease(D, Pl, -1, 'petal');
    crease(Mr, Pr, 0, 'mid'); crease(Ml, Pl, 0, 'mid');
    return right;
  }
  const front = half(1, A, Pab, Pda, Mab, Mda, [-SQRT1_2, SQRT1_2, SQRT1_2, SQRT1_2, 0, 0]);
  half(-1, C, Pbc, Pcd, Mbc, Mcd, beyond(beyond(front, O, B), O, Pbc));

  // Folds the faces that pass test(f) along p-q in the folded crane. What lies on `side` of the line moves, toward the
  // front (1) or the back (-1) as toward(f) says; a leg that moves in the neck's fold is marked for the head's.
  function fold(tag, test, p, q, side, toward) {
    const flip = mirror(p, q), out = [];
    const moved = (f, poly) => ({ ...f, poly, m: compose(flip, f.m), neck: f.neck || tag === 'neck' });
    for (const f of faces) {
      const d = f.poly.map((v) => side * cross(sub(q, p), sub(apply(f.m, v), p)));
      if (!test(f) || d.every((x) => x < TINY)) { out.push(f); continue; }
      if (d.every((x) => x > -TINY)) { out.push(moved(f, f.poly)); continue; }
      const stays = [], goes = [], cut = [];
      f.poly.forEach((a, i) => {
        const j = (i + 1) % f.poly.length, b = f.poly[j];
        if (d[i] >= -TINY) goes.push(a);
        if (d[i] <= TINY) stays.push(a);
        if (Math.abs(d[i]) <= TINY) cut.push(a);
        if ((d[i] > TINY && d[j] < -TINY) || (d[i] < -TINY && d[j] > TINY)) {
          const t = d[i] / (d[i] - d[j]), c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
          stays.push(c); goes.push(c); cut.push(c);
        }
      });
      crease(cut[0], cut[1], (faceDown(f.m) ? -1 : 1) * toward(f), tag);
      out.push({ ...f, poly: stays }, moved(f, goes));
    }
    faces = out;
  }

  const { neckAt, neck, tailAt, tail, headLen, head, wingsAt, narrow } = SHAPE;
  // the outer edges to the centre line, front and back, both sides
  for (const h of [1, -1]) {
    for (const side of [1, -1]) {
      fold('narrow', (f) => f.h === h && (f.part !== 'leg' || f.side === side),
        [0, SQRT2], [side * Math.tan(rad(narrow)), SQRT2 - 1], side, () => h);
    }
  }
  // the neck and the tail, each folded up inside the body
  for (const [tag, side, at, lean] of [['neck', 1, neckAt, neck], ['tail', -1, tailAt, tail]]) {
    const a = rad((90 - lean) / 2);
    fold(tag, (f) => f.part === 'leg' && f.side === side, [0, at], [side * Math.cos(a), at + Math.sin(a)], side, (f) => -f.h);
  }
  // the head, folded down inside the neck
  const upTo = SQRT2 - neckAt - headLen, nape = [Math.cos(rad(neck)) * upTo, neckAt - Math.sin(rad(neck)) * upTo];
  const brow = rad((head - neck) / 2);
  fold('head', (f) => f.neck, nape, [nape[0] + Math.cos(brow), nape[1] + Math.sin(brow)], -1, (f) => -f.h);
  // the wings, each down its own side
  for (const h of [1, -1]) fold('wingdown', (f) => f.part === 'wing' && f.h === h, [0, wingsAt], [1, wingsAt], -1, () => h);

  // the back, the neck, the head and the tail share one line from corner to corner; each fold inside turned it over
  const neckEnd = along(B, neckAt / SQRT2), tailEnd = along(D, tailAt / SQRT2);
  crease(O, neckEnd, 1, 'spine'); crease(neckEnd, HEAD_CREASE, -1, 'spineNeck'); crease(HEAD_CREASE, B, 1, 'spineHead');
  crease(O, tailEnd, 1, 'spine'); crease(tailEnd, D, -1, 'spineTail');
  return { faces, creases };
}

// A panel (convex, some of its points in the middle of an edge) as the triangles furthest from slivers.
function triangulate(V, ids) {
  const far = (p, q) => (V[p][0] - V[q][0]) ** 2 + (V[p][1] - V[q][1]) ** 2;
  const sliver = (a, b, c) => {
    const area = cross(sub(V[b], V[a]), sub(V[c], V[a]));
    return area < TINY ? 1e6 : (far(a, b) + far(b, c) + far(c, a)) / area;
  };
  const memo = new Map();
  const best = (i, j) => {
    if (j - i < 2) return [0, []];
    const key = `${i} ${j}`;
    if (memo.has(key)) return memo.get(key);
    let least = [Infinity, []];
    for (let q = i + 1; q < j; q++) {
      const [a, left] = best(i, q), [b, right] = best(q, j), score = a + b + sliver(ids[i], ids[q], ids[j]);
      if (score < least[0]) least = [score, [...left, ...right, [ids[i], ids[q], ids[j]]]];
    }
    memo.set(key, least);
    return least;
  };
  return best(0, ids.length - 1)[1];
}

export function pattern() {
  const { faces, creases } = foldCrane(), points = [];
  const at = (p) => {
    const i = points.findIndex((v) => Math.hypot(v[0] - p[0], v[1] - p[1]) < 1e-6);
    return i < 0 ? points.push([...p]) - 1 : i;
  };
  const outlines = faces.map((f) => f.poly.map(at)).map((ids) => ids.filter((v, i) => v !== ids[(i + 1) % ids.length]));
  for (const c of creases) { at(c.a); at(c.b); }

  // every point that lies on a panel's edge joins its outline, or the paper would tear there; all run anticlockwise
  const triangles = [], panelOf = [];
  outlines.forEach((ids, panel) => {
    const outline = [];
    ids.forEach((a, i) => {
      const edge = sub(points[ids[(i + 1) % ids.length]], points[a]), l = Math.hypot(...edge);
      const on = points.map((v, j) => {
        const to = sub(v, points[a]);
        return { j, t: (to[0] * edge[0] + to[1] * edge[1]) / l / l, off: Math.abs(cross(edge, to)) / l };
      }).filter((o) => o.off < 1e-6 && o.t > 1e-6 && o.t < 1 - 1e-6).sort((x, y) => x.t - y.t);
      outline.push(a, ...on.map((o) => o.j));
    });
    const area = outline.reduce((s, a, i) => s + cross(points[a], points[outline[(i + 1) % outline.length]]), 0);
    if (area < 0) outline.reverse();
    for (const t of triangulate(points, outline)) { triangles.push(t); panelOf.push(panel); }
  });
  return { points, triangles, panelOf, creases };
}
