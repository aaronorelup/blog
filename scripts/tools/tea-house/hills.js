// The hills round the garden, painted flat as half-discs with an uneven, wooded outline; winter/caps.js lays a crest
// of snow along the same outline. HILLS: x, z, half width, height, material, seed.
import { BufferGeometry, Float32BufferAttribute } from 'three';

export const HILLS = [[-22, -48, 26, 12, 'hillBack', 1], [-78, -30, 40, 18, 'hillBack', 2], [-62, 4, 34, 14, 'hillNear', 3],
  [18, -56, 32, 15, 'hillMid', 4], [-4, 62, 40, 16, 'hillFar', 5]];
const N = 44;

// the outline's k-th point, of N
export function outline(w, h, seed, k) {
  const th = (k / N) * Math.PI, wood = Math.abs(Math.sin(k * 1.7 + seed)) * 0.35 + Math.abs(Math.sin(k * 0.9 + seed * 2)) * 0.3;
  return [w * Math.cos(th), h * Math.sin(th) * (1 + 0.05 * Math.sin(3 * th + seed)) + Math.sin(th) * wood];
}
export const hillPoints = (w, h, seed) => Array.from({ length: N + 1 }, (_, k) => outline(w, h, seed, k));

export function hill(w, h, seed) {
  const pts = hillPoints(w, h, seed), pos = [], nor = [];
  for (let k = 0; k < N; k++) for (const p of [[0, 0], pts[k], pts[k + 1]]) { pos.push(p[0], p[1], 0); nor.push(0, 0, 1); }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  return g;
}
