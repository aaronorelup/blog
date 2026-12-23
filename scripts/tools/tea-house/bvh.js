// A small bounding volume hierarchy over the world's triangles, and balls beside it for the crowns of the trees: the
// first thing a ray meets (first), and whether a lamp is seen from a point (open: 1, 0, or what leaves let by).
export class Bvh {
  constructor(pos, tris, balls = []) {
    this.balls = balls;
    const n = tris.length;
    this.n = n;
    const T = this.T = new Float64Array(n * 9);
    tris.forEach((t, i) => [t.a, t.b, t.c].forEach((v, j) => { for (let k = 0; k < 3; k++) T[i * 9 + j * 3 + k] = pos[v * 3 + k]; }));
    const lo = new Float64Array(n * 3), hi = new Float64Array(n * 3), mid = new Float64Array(n * 3);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
      const a = T[i * 9 + k], b = T[i * 9 + 3 + k], c = T[i * 9 + 6 + k];
      lo[i * 3 + k] = Math.min(a, b, c); hi[i * 3 + k] = Math.max(a, b, c); mid[i * 3 + k] = (lo[i * 3 + k] + hi[i * 3 + k]) / 2;
    }
    this.order = Int32Array.from({ length: n }, (_, i) => i);
    this.box = []; this.kid = [];                       // kid: [first child or -1, start, count]
    const build = (s, e) => {
      const id = this.kid.length, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], c = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
      for (let i = s; i < e; i++) for (let k = 0; k < 3; k++) {
        const q = this.order[i] * 3 + k;
        b[k] = Math.min(b[k], lo[q]); b[k + 3] = Math.max(b[k + 3], hi[q]);
        c[k] = Math.min(c[k], mid[q]); c[k + 3] = Math.max(c[k + 3], mid[q]);
      }
      this.box.push(b); this.kid.push([-1, s, e - s, -1]);
      if (e - s > 4) {
        const w = [c[3] - c[0], c[4] - c[1], c[5] - c[2]], ax = w.indexOf(Math.max(...w));
        if (w[ax] > 1e-6) {
          const part = Array.from(this.order.subarray(s, e)).sort((p, q) => mid[p * 3 + ax] - mid[q * 3 + ax]);
          this.order.set(part, s);
          const m = (s + e) >> 1, left = build(s, m), right = build(m, e);
          this.kid[id] = [left, s, 0, right];
        }
      }
      return id;
    };
    build(0, n);
    this.B = Float64Array.from(this.box.flat());
    this.K = Int32Array.from(this.kid.flat());
    this.stack = new Int32Array(128);
    this.hit = { tri: -1, t: 0, u: 0, v: 0, through: 1 };
  }

  walk(o, d, max, any) {
    const { B, K, T, order, stack, hit } = this, ix = 1 / d[0], iy = 1 / d[1], iz = 1 / d[2];
    let sp = 0, best = max;
    hit.tri = -1;
    stack[sp++] = 0;
    while (sp) {
      const id = stack[--sp], b = id * 6;
      const x0 = (B[b] - o[0]) * ix, x1 = (B[b + 3] - o[0]) * ix, y0 = (B[b + 1] - o[1]) * iy, y1 = (B[b + 4] - o[1]) * iy;
      const z0 = (B[b + 2] - o[2]) * iz, z1 = (B[b + 5] - o[2]) * iz;
      const near = Math.max(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), 0), far = Math.min(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), best);
      if (!(near <= far)) continue;
      const k = id * 4;
      if (K[k] >= 0) { stack[sp++] = K[k]; stack[sp++] = K[k + 3]; continue; }
      for (let i = K[k + 1], e = i + K[k + 2]; i < e; i++) {
        const q = order[i] * 9;
        const ax = T[q], ay = T[q + 1], az = T[q + 2], e1x = T[q + 3] - ax, e1y = T[q + 4] - ay, e1z = T[q + 5] - az;
        const e2x = T[q + 6] - ax, e2y = T[q + 7] - ay, e2z = T[q + 8] - az;
        const px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x;
        const det = e1x * px + e1y * py + e1z * pz;
        if (Math.abs(det) < 1e-12) continue;
        const inv = 1 / det, sx = o[0] - ax, sy = o[1] - ay, sz = o[2] - az, u = (sx * px + sy * py + sz * pz) * inv;
        if (u < 0 || u > 1) continue;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = (d[0] * qx + d[1] * qy + d[2] * qz) * inv;
        if (v < 0 || u + v > 1) continue;
        const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
        if (t > 1e-4 && t < best) {
          best = t; hit.tri = order[i]; hit.t = t; hit.u = u; hit.v = v;
          if (any) return hit;
        }
      }
    }
    return hit;
  }

  // what the leaves let by over the first len of the ray
  leaves(o, d, len) {
    let by = 1;
    for (const [x, y, z, r, op] of this.balls) {
      const cx = x - o[0], cy = y - o[1], cz = z - o[2], t = cx * d[0] + cy * d[1] + cz * d[2];
      if (t < 0 || t > len) continue;
      const miss = cx * cx + cy * cy + cz * cz - t * t;
      if (miss < r * r) by *= 1 - op * Math.min(1, 2 * (1 - Math.sqrt(miss) / r));
    }
    return by;
  }

  first(o, d, max) {
    const h = this.walk(o, d, max, false);
    h.through = h.tri < 0 ? this.leaves(o, d, max) : 1;
    return h;
  }

  open(o, d, len) { return this.walk(o, d, len, true).tri >= 0 ? 0 : this.leaves(o, d, len); }
}
