// Everything soft, as cut-outs for puffs.glsl: the crowns, the clipped bushes, the plants in the house, the wood round
// the garden, the clouds. Each ball of plants.js becomes a scatter of puffs over its skin, lit by where they sit on the
// whole crown. One buffer, 12 floats a puff; the clouds come last and are drawn without an outline.
import { CROWN, FAR_WOODS, MOUNDS, POTS, SHRUBS, SPRAYS, TREES, crownOf } from './plants.js';

const [BLOSSOM, SPRAY, LEAF, BUSH, WOODS, CLOUD] = [0, 1, 2, 3, 4, 5];
export const ROWS = 6;
export const PUFFS = `#define ROWS ${ROWS}\n#define CLOUD ${CLOUD}`;
// a row's colours: lit, middle, low
export const PUFF_KEYS = [['petalLit', 'petal', 'petalLow'], ['petalLit', 'petal', 'petalLow'], ['grassTip', 'leaf', 'leafDark'], ['grass', 'grassDark', 'leafDark'],
  ['hillNear', 'hillBack', 'leafDark'], ['cloud', 'cloud', 'cloudLow']];

export const CLOUDS = [[-70, 30, -125, 2.4], [98, 40, -140, 2.4], [-16, 52, -175, 3.0], [-115, 40, -95, 2.6], [110, 46, -120, 2.7], [8, 66, -200, 3.2],
  [135, 28, -55, 2.2], [-145, 42, 40, 2.5], [40, 32, 130, 2.3], [-60, 46, 150, 2.6], [155, 34, 95, 2.2],
  // a low bank due west, in the strip of sky the ledger's window frames
  [-104, 13, -14, 2.1], [-118, 15, 26, 2.4], [-92, 11, 44, 1.9], [-132, 17, -46, 2.5], [-88, 12, -52, 2.0], [-124, 12, 62, 2.2]];
const PUFFY = [[0, 0, 0, 1], [1.5, -0.25, 0.2, 0.78], [-1.55, -0.3, -0.15, 0.72], [0.7, 0.55, -0.3, 0.66], [-0.75, 0.4, 0.3, 0.6], [2.6, -0.5, 0, 0.5], [-2.7, -0.45, 0.1, 0.46]];

export function buildFoliage({ snow = false } = {}) {
  const out = [];
  let seed = 5;
  const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // n puffs over the ball [x, y, z, R], size against R; within: the other balls of its crown, which hide what is in them
  const ball = ([x, y, z, R], n, size, kind, { within = [], mid = [x, y, z], flat = 1, lamp = 0, base = -0.55 } = {}) => {
    const turn = r() * 6.28;
    out.push(x, y, z, R * 0.92 * flat, 0, 0.4, 0, 0.55, kind, turn, lamp, 0);        // the dark inside
    for (let i = 0; i < n; i++) {
      const h = 1 - (i + 0.5) / n * (1 - base), a = turn + i * 2.39996 + r() * 0.5, c = Math.sqrt(1 - h * h), R1 = R * (0.8 + 0.14 * r());
      const px = x + Math.cos(a) * c * R1, py = y + h * R1 * flat, pz = z + Math.sin(a) * c * R1;
      if (within.some((b) => (px - b[0]) ** 2 + (py - b[1]) ** 2 + (pz - b[2]) ** 2 < (b[3] * 0.62) ** 2)) continue;
      const dx = px - mid[0] * 0.45 - x * 0.55, dy = py - mid[1] * 0.45 - y * 0.55, dz = pz - mid[2] * 0.45 - z * 0.55, l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      out.push(px, py, pz, R * size * (0.82 + 0.36 * r()), dx / l, dy / l, dz / l, 1 - 0.3 * Math.max(0, -h), kind, r() * 6.28, lamp, snow && kind !== SPRAY ? 1 : 0);
    }
  };
  TREES.forEach((t, i) => {
    const balls = crownOf(t), green = i === TREES.length - 1, mid = [t[0], 2.9 * t[2], t[1]];
    balls.forEach((b, k) => ball(b, i < 2 ? 34 : 22, i < 2 ? 0.36 : 0.44, green ? LEAF : BLOSSOM, { within: balls.filter((_, j) => j !== k), mid, flat: 0.86 }));
  });
  MOUNDS.forEach(([x, z, R]) => ball([x, -0.5, z, R], 34, 0.27, BUSH, { base: 0.25, flat: 0.95 }));
  SHRUBS.forEach(([x, z, R]) => ball([x, R * 0.5, z, R], 26, 0.32, BUSH, { base: -0.3 }));
  POTS.forEach(([x, y, z, R]) => ball([x, y, z, R], 16, 0.4, BUSH, { lamp: 0.8 }));
  SPRAYS.forEach(([x, y, z, R]) => ball([x, y, z, R], 9, 0.5, SPRAY, { lamp: 0.7 }));
  FAR_WOODS.forEach(([x, z, R]) => { ball([x, R * 0.55, z, R], 9, 0.55, WOODS, { base: -0.2 }); });
  const outlined = out.length / 12;
  // nearest the garden's gate first, so what is behind costs only its depth
  const order = Array.from({ length: outlined }, (_, i) => i * 12).sort((a, b) => out[b + 2] - out[a + 2]);
  const near = new Float32Array(out.length + CLOUDS.length * PUFFY.length * 12);
  order.forEach((from, i) => { for (let k = 0; k < 12; k++) near[i * 12 + k] = out[from + k]; });
  out.length = 0;
  CLOUDS.forEach(([x, y, z, s], n) => PUFFY.forEach(([px, py, pz, ps]) => {
    const R = ps * s * 3.3;
    out.push(x + px * s * 3.1, y + py * s * 2.4 + Math.sin(n) * 1.2, z + pz * s * 3.1, R, 0, py, 0, 1, CLOUD, r() * 6.28, 0, 0);
  }));
  near.set(out, outlined * 12);
  return { data: near, outlined, count: near.length / 12 };
}
