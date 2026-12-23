// The small things that live in the garden, as plain buffers the shaders move by themselves: grass at the path's edges
// (grass.glsl), and what drifts (drift.glsl): petals, the lamps' halos, fireflies, the kettle's steam.
import { LANTERNS, MOUNDS, POND } from './plants.js';

function random(seed) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

// tufts [x, z, height, turn]: thick along the path, the pond and the bushes, thin on the open lawn; shuffled, so any
// first part of them is an even, thinner lawn
export function buildGrass(max, pond) {
  const r = random(11), out = [];
  while (out.length < max * 4) {
    const z = 5.8 + r() * 15.5, x = (r() * 2 - 1) * (4 + (21.5 - z) * 0.75), mid = 0.4 * Math.sin((z - 6.5) * 0.42), side = Math.abs(x - mid) - 1.34;
    if (side < 0.02) continue;
    const q = Math.hypot((x - POND.x) / (POND.rx + 0.3), (z - POND.z) / (POND.rz + 0.3));
    if (pond && q < 1.02) continue;
    if (Math.hypot(x, z - 19) < 1.6) continue;                    // the camera's own feet
    const near = Math.max(Math.exp(-side * 2.6), pond ? Math.exp(-Math.abs(q - 1) * 7) : 0, ...MOUNDS.map(([a, b, R]) => Math.exp(-Math.abs(Math.hypot(x - a, z - b) - R) * 4) * 0.8));
    if (r() > 0.09 + near) continue;
    out.push(x, z, (0.1 + 0.13 * r()) * (0.75 + 0.5 * near), r() * 6.28);
  }
  return new Float32Array(out);
}

// eight floats each: where, half width; kind, phase, pace, sway. The petals first, so the tier can draw fewer of them.
export function buildDrift(petals, { winter = false } = {}) {
  const r = random(23), out = [];
  for (let i = 0; i < petals; i++) {
    let x = -15 + r() * 30, z = -6 + r() * 27;
    if (Math.abs(x) < 9 && z < 7.6) z = 7.8 + r() * 13;            // outdoors only: past the open bay, never through the ceiling
    out.push(x, r() * 11, z, 0.038 + 0.022 * r(), 0, r() * 6.28, 0.22 + r() * 0.3, 0.4 + r() * 1.1);
  }
  const lights = [];
  const halo = (x, y, z, R, k) => lights.push(x, y, z, R, 1, r() * 6.28, k, 0);
  halo(0, 3.05, 0, 1.5, 0.5); halo(-5.42, 0.95, 4.26, 1.15, 0.42); halo(6.9, 1.02, 1.15, 0.6, 0.5);
  for (const [x, z, s] of LANTERNS) halo(x, 1.15 * s, z, 1.7 * s, 0.5);
  if (!winter) for (let i = 0; i < 26; i++) {
    const a = r() * 6.28, near = i % 2 ? [POND.x, POND.z, 3.2] : [2.5, 11, 6];
    lights.push(near[0] + Math.cos(a) * near[2] * r(), 0.4 + r() * 1.5, near[1] + Math.sin(a) * near[2] * r(), 0.055, 2, r() * 6.28, 0.5 + r() * 0.6, 0.5 + r() * 0.8);
  }
  const steam = [];
  for (let i = 0; i < 7; i++) steam.push(-3.316, 1.57, -3.176, 0.13, 3, i / 7, 0.21, 0);
  return { data: new Float32Array([...out, ...lights, ...steam]), petals, lights: lights.length / 8, steam: 7 };
}
