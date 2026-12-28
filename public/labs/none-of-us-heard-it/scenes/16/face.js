// Her smile goes: two pictures of her that differ only in the face, and which place in one belongs to which place in the other.
// Both are bent to where the face is halfway and then mixed, so the mouth closes instead of fading.  [laughing x, y, not laughing x, y] in her box (HER)
const P = [[628, 428, 625, 432], [590, 446, 589, 447], [617, 471, 620, 474], [643, 446, 642, 448], [653, 437, 652, 443], [661, 441, 660, 446], [684, 420, 684, 424], [710, 440, 709, 440], [684, 458, 682, 466], [712, 421, 707, 421], [722, 450, 723, 455],
  [627, 451, 626, 455], [682, 442, 680, 446], [646, 471, 648, 478], [665, 467, 662, 475], [639, 466, 639, 478], [676, 463, 673, 474],
  [632, 507, 633, 516], [690, 497, 686, 507], [645, 492, 645, 506], [662, 487, 662, 501], [678, 490, 678, 503], [645, 514, 645, 508], [662, 517, 662, 504], [678, 511, 678, 506],
  [665, 558, 660, 549], [632, 545, 634, 538], [700, 535, 696, 534], [612, 500, 614, 502], [710, 495, 710, 497], [598, 505, 602, 505], [605, 545, 609, 545], [727, 500, 729, 500], [722, 530, 720, 530],
  ...[[650, 393], [620, 402], [690, 402], [650, 414], [560, 360], [620, 362], [700, 362], [790, 400], [790, 500], [790, 600], [715, 600], [650, 600], [690, 594], [590, 600], [560, 540], [560, 450], [575, 490], [745, 460], [740, 510], [715, 575], [640, 578], [610, 560]].map(([x, y]) => [x, y, x, y])];
export const FACE = { x: 540, y: 350, w: 272, h: 272 }; const N = 68;
export function faceMap(THREE) {
  const m = P.map((p) => [(p[0] + p[2]) / 200, (p[1] + p[3]) / 200]), n = m.length, U = (r2) => (r2 < 1e-12 ? 0 : r2 * Math.log(r2));
  // thin plate through all points, once for x and once for y
  const M = Array.from({ length: n + 3 }, (_, i) => { const r = new Array(n + 5).fill(0);
    if (i < n) { for (let j = 0; j < n; j++) r[j] = U((m[i][0] - m[j][0]) ** 2 + (m[i][1] - m[j][1]) ** 2); r[i] += .0004; r[n] = 1; r[n + 1] = m[i][0]; r[n + 2] = m[i][1]; r[n + 3] = P[i][0] - P[i][2]; r[n + 4] = P[i][1] - P[i][3]; }
    else for (let j = 0; j < n; j++) r[j] = i === n ? 1 : m[j][i - n - 1]; return r; });
  for (let c = 0; c < n + 3; c++) { let b = c; for (let r = c + 1; r < n + 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[b][c])) b = r; [M[c], M[b]] = [M[b], M[c]];
    for (let r = 0; r < n + 3; r++) if (r !== c) { const f = M[r][c] / M[c][c]; if (f) for (let k = c; k < n + 5; k++) M[r][k] -= f * M[c][k]; } }
  const w = M.map((r, i) => [r[n + 3] / r[i], r[n + 4] / r[i]]), out = new Uint16Array(N * N * 2), half = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (FACE.x + (i + .5) * FACE.w / N) / 100, y = (FACE.y + (j + .5) * FACE.h / N) / 100, e = Math.min(1, Math.min(i, j, N - 1 - i, N - 1 - j) / 5), d = [0, 0];
    for (const c of [0, 1]) { let s = w[n][c] + w[n + 1][c] * x + w[n + 2][c] * y; for (let q = 0; q < n; q++) s += w[q][c] * U((x - m[q][0]) ** 2 + (y - m[q][1]) ** 2); d[c] = s * e; }
    out[(j * N + i) * 2] = half(d[0]); out[(j * N + i) * 2 + 1] = half(d[1]); }
  const T = new THREE.DataTexture(out, N, N, THREE.RGFormat, THREE.HalfFloatType); T.minFilter = T.magFilter = THREE.LinearFilter; T.needsUpdate = true; return T;
}
