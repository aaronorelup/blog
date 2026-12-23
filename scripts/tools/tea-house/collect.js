// From a tree of parts (kit.js) to flat lists the ray tracer and the packer read: every triangle in world space, its
// vertices with their normal, their outline normal (welded: a box's corner has one, so the ink shell stays closed), the
// material, the sway and the flags byte (grain axis, tint, indoors). Large faces are split along their edges by one rule
// an edge, so two faces that share an edge split it alike and no crack opens.
import { BoxGeometry, Matrix3, PlaneGeometry, Vector3 } from 'three';

export const inHouse = (x, y, z) => y > 0.02 && y < 4.12 && (Math.abs(x) < 6.42 && Math.abs(z) < 5.24
  || x > 6 && x < 7.3 && Math.abs(z) < 1.5);

const lists = () => ({ pos: [], nor: [], hull: [], mat: [], flags: [], sway: [], tris: [] });   // tris: {a, b, c, ink, set, mat, mesh}

// keep(geo) says which triangles are worth having (cull.js); it sees the whole world first, before any face is split.
export async function collect(root, keep) {
  root.updateMatrixWorld(true);
  const meshes = [];
  root.traverse((o) => { if (o.isMesh) meshes.push(shape(o)); });
  let kept = null;
  if (keep) {
    const whole = lists();
    meshes.forEach((m, i) => { const base = whole.pos.length / 3; m.verts.forEach((v) => whole.pos.push(v[0], v[1], v[2])); m.faces.forEach(([a, b, c], f) => whole.tris.push({ a: base + a, b: base + b, c: base + c, mesh: i, f, mat: m.mat.name })); });
    kept = await keep(whole);
    whole.tris.forEach((t, i) => { if (!kept[i]) meshes[t.mesh].faces[t.f] = null; });
  }
  const out = lists();
  for (const m of meshes) addMesh(out, m);
  return out;
}

// a box or a flat sheet is cut into even cells to begin with; anything else is split along its long edges (split)
function cells(o) {
  const { geometry: g, userData: { tess } } = o, q = g.parameters, n = (l) => Math.max(1, Math.ceil(l / tess - 0.15));
  if (!(tess > 0) || (g.type !== 'BoxGeometry' && g.type !== 'PlaneGeometry')) return g;
  o.userData = { ...o.userData, tess: 0 };
  return g.type === 'BoxGeometry' ? new BoxGeometry(q.width, q.height, q.depth, n(q.width), n(q.height), n(q.depth))
    : new PlaneGeometry(q.width, q.height, n(q.width), n(q.height));
}

function shape(o) {
  const g = cells(o), v = new Vector3(), nm = new Matrix3().getNormalMatrix(o.matrixWorld);
  const P = g.attributes.position, N = g.attributes.normal, flip = o.matrixWorld.determinant() < 0 !== !!o.userData.inside;
  const verts = [], faces = [], side = o.userData.inside ? -1 : 1;
  for (let i = 0; i < P.count; i++) {
    const p = v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).toArray();
    verts.push([...p, ...v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize().multiplyScalar(side).toArray()]);
  }
  const n = g.index ? g.index.count : P.count, at = g.index ? (i) => g.index.getX(i) : (i) => i;
  for (let i = 0; i < n; i += 3) {
    const a = at(i), b = at(i + (flip ? 2 : 1)), c = at(i + (flip ? 1 : 2));
    if (area(verts[a], verts[b], verts[c]) > 1e-9) faces.push([a, b, c]);
  }
  // the outline's normals come from the whole shape, whatever of it is kept
  const hull = weld(verts);
  verts.forEach((p, i) => p.push(...hull[i]));
  g.computeBoundingBox();
  // the axis the mesh runs along, for the wood's grain: its longest side, in the world
  const s = g.boundingBox.getSize(new Vector3()).toArray(), long = s.indexOf(Math.max(...s));
  const dir = v.set(+(long === 0), +(long === 1), +(long === 2)).transformDirection(o.matrixWorld).toArray().map(Math.abs);
  const c = v.setFromMatrixPosition(o.matrixWorld);
  const tint = o.userData.tint ?? (Math.abs(Math.floor(Math.sin(c.x * 12.9898 + c.y * 78.233 + c.z * 37.719) * 43758.5453)) % 4);
  return { verts, faces, u: o.userData, mat: o.material, axis: dir.indexOf(Math.max(...dir)), tint };
}

function addMesh(out, { verts, faces, u, mat, axis, tint }) {
  faces = faces.filter(Boolean);
  if (!faces.length) return;
  if (u.tess) ({ verts, faces } = split(verts, faces, u.tess));
  const at = new Map(), put = (i) => {
    if (at.has(i)) return at.get(i);
    const p = verts[i], id = out.mat.length, l = Math.hypot(p[6], p[7], p[8]) || 1;
    out.pos.push(p[0], p[1], p[2]); out.nor.push(p[3], p[4], p[5]); out.hull.push(p[6] / l, p[7] / l, p[8] / l); out.mat.push(mat.id);
    out.flags.push(axis | (tint << 2) | (inHouse(p[0] + p[3] * 0.1, p[1] + p[4] * 0.1, p[2] + p[5] * 0.1) ? 16 : 0));
    out.sway.push(u.sway ? Math.max(0, Math.min(1, u.sway(p[0], p[1], p[2]))) : 0);
    at.set(i, id);
    return id;
  };
  for (const [a, b, c] of faces) out.tris.push({ a: put(a), b: put(b), c: put(c), ink: !!u.ink, set: u.set || '', mat: mat.name });
}

const area = (a, b, c) => {
  const x = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], y = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  return Math.hypot(x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]);
};

function split(verts, faces, max) {
  for (let pass = 0; pass < 10; pass++) {
    const mids = new Map(), next = [];
    let any = false;
    const mid = (i, j) => {
      const a = verts[i], b = verts[j];
      const most = typeof max === 'function' ? max((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2) : max;
      if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) <= most) return -1;
      const k = i < j ? `${i},${j}` : `${j},${i}`;
      if (!mids.has(k)) {
        const m = a.map((x, q) => (x + b[q]) / 2), l = Math.hypot(m[3], m[4], m[5]) || 1;
        m[3] /= l; m[4] /= l; m[5] /= l;
        mids.set(k, verts.push(m) - 1);
      }
      any = true;
      return mids.get(k);
    };
    for (const [a, b, c] of faces) {
      const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a), k = (ab >= 0) + (bc >= 0) + (ca >= 0);
      if (!k) next.push([a, b, c]);
      else if (k === 3) next.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]);
      else {
        // turn it so that the first split edge is a-b (and with two, the whole one is c-a)
        const [A, B, C, AB, BC] = k === 1 ? (ab >= 0 ? [a, b, c, ab] : bc >= 0 ? [b, c, a, bc] : [c, a, b, ca])
          : ca < 0 ? [a, b, c, ab, bc] : ab < 0 ? [b, c, a, bc, ca] : [c, a, b, ca, ab];
        if (k === 1) next.push([A, AB, C], [AB, B, C]);
        else next.push([AB, B, BC], [A, AB, BC], [A, BC, C]);
      }
    }
    faces = next;
    if (!any) break;
  }
  return { verts, faces };
}

function weld(verts) {
  const bins = new Map(), at = [];
  for (const p of verts) {
    const k = `${Math.round(p[0] * 2048)},${Math.round(p[1] * 2048)},${Math.round(p[2] * 2048)}`;
    let b = bins.get(k);
    if (!b) bins.set(k, b = { n: [0, 0, 0], seen: [] });
    // a face split in two triangles must not count twice: one vote a normal
    if (!b.seen.some((q) => q[0] * p[3] + q[1] * p[4] + q[2] * p[5] > 0.999)) {
      b.seen.push([p[3], p[4], p[5]]);
      b.n[0] += p[3]; b.n[1] += p[4]; b.n[2] += p[5];
    }
    at.push(b.n);
  }
  return verts.map((p, i) => { const n = at[i], l = Math.hypot(...n); return l < 1e-4 ? [p[3], p[4], p[5]] : n.map((x) => x / l); });
}
