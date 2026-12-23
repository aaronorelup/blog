// Where each crane hangs, pure: twenty-five threads in two rings round one (THREADS), forty places on each, filled a
// row at a time so the early ones are spread out, and drawn closer together as the string fills. Units are half the
// side of the sheet a crane was folded from. seen(p, cam) is where a point falls in the view (gl.js does the same).
import { THOUSAND } from '../../data/cranes.js';

export const COUNT = 25;
const RANKS = THOUSAND / COUNT, GOLD = 0.618034;
const ring = (count, r, from) => Array.from({ length: count }, (_, i) => { const a = ((i + from) / count) * 2 * Math.PI; return { x: Math.sin(a) * r, z: Math.cos(a) * r, r }; });
export const THREADS = [{ x: 0, z: 0, r: 0 }, ...ring(8, 1.55, 0), ...ring(16, 2.95, 0.5)]
  .map((t, i) => ({ ...t, low: ((i * GOLD + 0.35) % 1) * 2.4, yaw: ((i * GOLD * 3 + 0.05) % 1) * 2 * Math.PI }));

// Its place on the string of a thousand it belongs to, 1 to 1000, and the thread and row of that place.
export const placeOf = (n) => ((n - 1) % THOUSAND) + 1;
export function slotOf(n) {
  const i = (n - 1) % THOUSAND, k = i % COUNT;
  return { thread: k ? ((k * 7) % (COUNT - 1)) + 1 : 0, rank: Math.floor(i / COUNT) };
}
export const pitchOf = (hung) => Math.min(1.25, 17 / Math.ceil(Math.max(1, hung) / COUNT));

// hung: how many places are taken. The box the camera should hold, and the height the threads come down from.
export function sizeOf(hung) {
  const rows = Math.min(RANKS, Math.ceil(Math.max(1, hung) / COUNT));
  const high = (rows - 1) * pitchOf(hung) + 3.2;
  return { wide: 3.7, low: -0.9, high, top: high + 9 };
}

export function crane(n, hung) {
  const { thread, rank } = slotOf(n), t = THREADS[thread];
  return { thread, y: t.low + rank * pitchOf(hung), yaw: t.yaw + rank * 0.14 };
}

// The camera that holds that box in a view w by h, its middle at (cx, cy) of the view and kept clear of `clear` px.
export function camera(box, w, h, { cx = 0.5, cy = 0.5, room = [w, h] } = {}) {
  const f = 3.4, tall = (box.high - box.low) / 2;
  const far = f * Math.max(tall * (h / room[1]), box.wide * (h / room[0])) + box.wide;
  return { x: 0, y: (box.high + box.low) / 2, z: far, f, aspect: w / h, sx: cx * 2 - 1, sy: 1 - cy * 2 };
}
export function seen([x, y, z], cam) {
  const d = cam.z - z;
  return { x: ((x - cam.x) * cam.f) / cam.aspect / d + cam.sx, y: ((y - cam.y) * cam.f) / d + cam.sy, near: cam.f / d };
}
