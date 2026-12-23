// The little 3D maths the cranes need: quaternions [w, x, y, z], easing, a seeded random. Pure; read by
// scripts/crane/ and scripts/cranes/.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export const mulq = (a, b) => [
  a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
  a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
];
export const turn = (axis, deg) => {
  const h = (deg * Math.PI) / 360, s = Math.sin(h) / Math.hypot(...axis);
  return [Math.cos(h), axis[0] * s, axis[1] * s, axis[2] * s];
};
export function slerp(a, b, t) {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const s = d < 0 ? -1 : 1;
  d *= s;
  const w = Math.acos(clamp(d, -1, 1)), k = Math.sin(w);
  const [u, v] = k < 1e-4 ? [1 - t, t] : [Math.sin((1 - t) * w) / k, Math.sin(t * w) / k];
  const q = a.map((x, i) => u * x + s * v * b[i]), l = Math.hypot(...q);
  return q.map((x) => x / l);
}
// Column-major 3x3 for a uniform.
export const mat3 = ([w, x, y, z]) => [
  1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y),
  2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x),
  2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y),
];
// The turn whose rows are these three axes: it takes the world onto them.
export function fromRows([a, b, c]) {
  const t = a[0] + b[1] + c[2];
  const q = t > 0 ? [1 + t, b[2] - c[1], c[0] - a[2], a[1] - b[0]].map((v, i) => (i ? -v : v))
    : a[0] > b[1] && a[0] > c[2] ? [c[1] - b[2], 1 + a[0] - b[1] - c[2], a[1] + b[0], a[2] + c[0]]
      : b[1] > c[2] ? [a[2] - c[0], a[1] + b[0], 1 + b[1] - a[0] - c[2], b[2] + c[1]]
        : [b[0] - a[1], a[2] + c[0], b[2] + c[1], 1 + c[2] - a[0] - b[1]];
  const l = Math.hypot(...q);
  return q.map((x) => x / l);
}
export function seeded(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h += 0x6d2b79f5; let t = Math.imul(h ^ (h >>> 15), 1 | h); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
