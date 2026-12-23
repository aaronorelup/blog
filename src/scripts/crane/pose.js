// Where every point of the sheet is: foldAt(t) from the flat page (0) to the crane (1), beatAt(deg) with its wings
// held that many degrees below straight up, both from the solver's baked poses (fold-data.js). corners(points) lays
// them out as triangles with one normal a panel, which is what the renderers draw.
import { AXES, BEATS, FOLDS, PANEL, POINTS, POSES, REST, STEP, TRI, UV } from './fold-data.js';
import { fromRows } from './math.js';

const N = POINTS * 3;
export const REST_DEG = 40 + 12 * REST;
export const CORNERS = TRI.length;
export const upright = fromRows(AXES); // the finished crane: head +x, up +y, the page's top right corner (a wing) +z

function unpack() {
  const bytes = atob(POSES), keys = [];
  let at = 0;
  const next = () => {
    let u = 0, s = 0, b;
    do { b = bytes.charCodeAt(at++); u |= (b & 127) << s; s += 7; } while (b & 128);
    return u & 1 ? -(u + 1) / 2 : u / 2;
  };
  const last = [new Int32Array(N), new Int32Array(N)];
  for (let f = 0; f < FOLDS + BEATS; f++) {
    const p = new Int32Array(N), [p1, p2] = last;
    for (let c = 0; c < 3; c++) {
      for (let i = 0; i < POINTS; i++) {
        const k = i * 3 + c;
        p[k] = next() + Math.round(p1[k] + 0.6 * (p1[k] - (f > 1 ? p2[k] : p1[k])));
      }
    }
    last[1] = p1; last[0] = p;
    keys.push(Float32Array.from(p, (v) => v * STEP));
  }
  return keys;
}
let keys = null;
const at = () => (keys ??= unpack());

function between(first, count, x, out) {
  const k = at(), i = Math.min(count - 2, Math.max(0, Math.floor(x))), t = x - i;
  const p = (j) => k[first + Math.min(count - 1, Math.max(0, j))];
  const a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2), t2 = t * t, t3 = t2 * t;
  for (let n = 0; n < N; n++) {
    out[n] = 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t2 + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t3);
  }
  return out;
}
export const foldAt = (t, out = new Float32Array(N)) => between(0, FOLDS, t * (FOLDS - 1), out);
export const beatAt = (deg, out = new Float32Array(N)) => between(FOLDS, BEATS, Math.min(BEATS - 1, Math.max(0, (deg - 40) / 12)), out);

// The page's own coordinates (0..1, y down) of each corner, once.
export const uvs = () => Float32Array.from(TRI.flatMap((v) => [(UV[v * 2] + 1) / 2, (1 - UV[v * 2 + 1]) / 2]));

const sums = new Float32Array((Math.max(...PANEL) + 1) * 3);
export function corners(points, pos, normal) {
  sums.fill(0);
  for (let t = 0; t < TRI.length; t += 3) {
    const a = TRI[t] * 3, b = TRI[t + 1] * 3, c = TRI[t + 2] * 3, s = PANEL[t / 3] * 3;
    const ux = points[b] - points[a], uy = points[b + 1] - points[a + 1], uz = points[b + 2] - points[a + 2];
    const vx = points[c] - points[a], vy = points[c + 1] - points[a + 1], vz = points[c + 2] - points[a + 2];
    sums[s] += uy * vz - uz * vy; sums[s + 1] += uz * vx - ux * vz; sums[s + 2] += ux * vy - uy * vx;
    for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) pos[(t + k) * 3 + j] = points[TRI[t + k] * 3 + j];
  }
  for (let i = 0; i < TRI.length; i++) {
    const s = PANEL[Math.floor(i / 3)] * 3, l = Math.hypot(sums[s], sums[s + 1], sums[s + 2]) || 1;
    for (let j = 0; j < 3; j++) normal[i * 3 + j] = sums[s + j] / l;
  }
}
