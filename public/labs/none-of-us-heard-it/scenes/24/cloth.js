// Unpacks media/cloth.webp (made by work/make/pack.py): the washing's calculated movements, one closed loop per mesh, rounded once (Loop subdivision),
// then laid out as textures the vertex shader reads: positions (frame by frame) and normals with the light that reaches both sides.
export const WIDE = 2048;
export async function unpack(kit, file = 'cloth') {
  const J = await kit.json(`media/${file}.json`), p = await kit.picture(`${file}.webp`), c = new OffscreenCanvas(J.wide, J.high), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(p.image, 0, 0); const D = g.getImageData(0, 0, J.wide, J.high).data, W = J.wide, out = {}; c.width = c.height = 1;
  const un = (lo, hi, r, i, k) => { const z = D[((lo + r) * W + i) * 4 + k] | (D[((hi + r) * W + i) * 4 + k] << 8); return z & 1 ? -((z + 1) >> 1) : z >> 1; };
  for (const [name, I] of Object.entries(J.parts)) {
    const n = I.n, Q = [], F = new Int32Array(I.faces * 3), uv = new Float32Array(n * 2); let old = new Float32Array(n * 3);
    for (let f = 0; f < I.frames; f++) {
      const now = new Float32Array(n * 3);
      for (let k = 0; k < 3; k++) { let s = 0; for (let i = 0; i < n; i++) { s += un(I.pos[0], I.pos[1], f, i, k); now[i * 3 + k] = old[i * 3 + k] + s; } }
      Q.push(old = now); if (f % 12 === 11) await kit.breathe();
    }
    for (const q of Q) for (let i = 0; i < q.length; i++) q[i] /= J.step;
    for (let k = 0; k < 3; k++) { let s = 0; for (let i = 0; i < I.faces; i++) { s += un(I.faces_at[0], I.faces_at[1], (i / W) | 0, i % W, k); F[i * 3 + k] = s; } }
    for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) uv[i * 2 + k] = un(I.uv_at[0], I.uv_at[1], (i / W) | 0, i % W, k) / 2047;
    const A = [], af = I.ao ? I.frames >> 1 : 0; let a0 = new Int32Array(n * 2);
    for (let f = 0; f < af; f++) { const a = new Int32Array(n * 2); for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) a[i * 2 + k] = (a0[i * 2 + k] + D[((I.ao[0] + f) * W + i) * 4 + k]) & 255; A.push(a0 = a); }
    const part = new Uint8Array(n); if (I.at) for (let k = 0; k + 1 < I.at.length; k++) part.fill(k, I.at[k], I.at[k + 1]);
    await kit.breathe(); out[name] = await round(kit, n, F, uv, part, Q, A, I); await kit.breathe();
  }
  return out;
}
async function round(kit, n, F, uv, part, Q, A, I) {
  const E = new Map(), key = (a, b) => (a < b ? a * 65536 + b : b * 65536 + a), nf = F.length / 3;
  for (let f = 0; f < nf; f++) for (let k = 0; k < 3; k++) { const a = F[f * 3 + k], b = F[f * 3 + (k + 1) % 3], o = F[f * 3 + (k + 2) % 3], q = key(a, b), e = E.get(q); if (e) e.o.push(o); else E.set(q, { a, b, o: [o], id: n + E.size }); }
  const m = n + E.size, near = Array.from({ length: n }, () => []), rim = Array.from({ length: n }, () => []), S = [], from = new Int32Array(m + 1);
  for (const e of E.values()) { near[e.a].push(e.b); near[e.b].push(e.a); if (e.o.length === 1) { rim[e.a].push(e.b); rim[e.b].push(e.a); } }
  for (let i = 0; i < n; i++) {
    const r = rim[i], v = near[i];
    if (r.length === 2) S.push([[i, .75], [r[0], .125], [r[1], .125]]); else if (r.length || v.length < 3) S.push([[i, 1]]);
    else { const b = (v.length === 3 ? 3 / 16 : 3 / 8 / v.length) * .8; S.push([[i, 1 - b * v.length], ...v.map((x) => [x, b])]); }
  }
  for (const e of E.values()) S.push(e.o.length === 2 ? [[e.a, .375], [e.b, .375], [e.o[0], .125], [e.o[1], .125]] : [[e.a, .5], [e.b, .5]]);
  let q = 0; for (let i = 0; i < m; i++) { from[i] = q; q += S[i].length; } from[m] = q;
  const si = new Int32Array(q), sw = new Float32Array(q); q = 0; for (const s of S) for (const [i, w] of s) { si[q] = i; sw[q++] = w; }
  const G = new Uint32Array(nf * 12); q = 0;
  for (let f = 0; f < nf; f++) { const [a, b, c] = F.subarray(f * 3, f * 3 + 3), x = E.get(key(a, b)).id, y = E.get(key(b, c)).id, z = E.get(key(c, a)).id; for (const v of [a, x, z, x, b, y, z, y, c, x, y, z]) G[q++] = v; }
  const uv2 = new Float32Array(m * 2), part2 = new Float32Array(m); for (let i = 0; i < n; i++) part2[i] = part[i]; for (const e of E.values()) part2[e.id] = part[e.a];
  for (let i = 0; i < m; i++) for (const [j, w] of S[i]) { uv2[i * 2] += w * uv[j * 2]; uv2[i * 2 + 1] += w * uv[j * 2 + 1]; }      // the picture is rounded with the cloth, or its edges would wave
  const rows = Math.ceil(m / WIDE), frames = Q.length, P = new Float32Array(WIDE * rows * frames * 4), N = new Uint8Array(WIDE * rows * frames * 4), x = new Float32Array(m * 3), v = new Float32Array(m * 3), mid = [], parts = I.at ? I.at.length - 1 : 1;
  for (let f = 0; f < frames; f++) {
    if (f % 4 === 0) await kit.breathe();                               // in pieces: the scene before this one is playing
    const s = Q[f]; for (let i = 0; i < m; i++) { let a = 0, b = 0, c = 0; for (let j = from[i]; j < from[i + 1]; j++) { const w = sw[j], k = si[j] * 3; a += w * s[k]; b += w * s[k + 1]; c += w * s[k + 2]; } x[i * 3] = a; x[i * 3 + 1] = b; x[i * 3 + 2] = c; }
    v.fill(0);
    for (let j = 0; j < G.length; j += 3) {
      const a = G[j] * 3, b = G[j + 1] * 3, c = G[j + 2] * 3, ux = x[b] - x[a], uy = x[b + 1] - x[a + 1], uz = x[b + 2] - x[a + 2], wx = x[c] - x[a], wy = x[c + 1] - x[a + 1], wz = x[c + 2] - x[a + 2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
      v[a] += nx; v[a + 1] += ny; v[a + 2] += nz; v[b] += nx; v[b + 1] += ny; v[b + 2] += nz; v[c] += nx; v[c + 1] += ny; v[c + 2] += nz;
    }
    const o = f * rows * WIDE * 4, a0 = A[(f >> 1) % (A.length || 1)], a1 = A[((f + 1) >> 1) % (A.length || 1)], com = Array.from({ length: parts }, () => [0, 0, 0, 0]);
    for (let i = 0; i < m; i++) {
      const k = i * 3, l = Math.hypot(v[k], v[k + 1], v[k + 2]) || 1, j = o + i * 4, C = com[part2[i]]; P[j] = x[k]; P[j + 1] = x[k + 1]; P[j + 2] = x[k + 2]; C[0] += x[k]; C[1] += x[k + 1]; C[2] += x[k + 2]; C[3]++;
      let nx = v[k] / l, ny = v[k + 1] / l, nz = v[k + 2] / l; const q = Math.abs(nx) + Math.abs(ny) + Math.abs(nz); nx /= q; ny /= q; if (nz < 0) { const t = nx; nx = (1 - Math.abs(ny)) * (nx < 0 ? -1 : 1); ny = (1 - Math.abs(t)) * (ny < 0 ? -1 : 1); }
      N[j] = (nx * .5 + .5) * 255; N[j + 1] = (ny * .5 + .5) * 255;
      if (a0) { const e = S[i]; let p = 0, r = 0; const g = i < n ? 1 : 2; for (let h = 0; h < g; h++) { const w = e[h][0] * 2; p += (a0[w] + a1[w]) / 2 / g; r += (a0[w + 1] + a1[w + 1]) / 2 / g; } N[j + 2] = p * 4; N[j + 3] = r * 4; } else N[j + 2] = N[j + 3] = 255;
    }
    mid.push(com.map((c) => [c[0] / c[3], c[1] / c[3], c[2] / c[3]]));
  }
  return { n: m, frames, rows, index: G, uv: uv2, part: part2, pos: P, nrm: N, mid, names: I.pieces };
}
