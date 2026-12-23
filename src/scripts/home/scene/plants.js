// Where everything that grows stands, as plain numbers: the browser grows the leaves from them (foliage.js), and the
// baker (scripts/tools/tea-house/) the trunks and the shade under the crowns, so the two can never disagree.
// CROWN is one tree's crown at size 1, as balls [x, y, z, r]: a wide, low sakura, its boughs held out level.
export const TREES = [   // x, z, size, turn; the last is the green one
  [-5.4, 10.5, 1.0, 0.4], [5.8, 13.0, 1.2, 2.9], [-14.4, 6.6, 1.3, 1.2], [-16.8, -1.6, 1.15, 4.1],
  [-10.6, -9.4, 1.05, 2.2], [-16.0, 11.0, 1.2, 5.3], [-11.4, 12.6, 1.0, 0.9], [-8.5, 17.5, 0.9, 3.3],
];
export const CROWN = [
  [0, 3.75, 0, 1.28], [-1.45, 3.15, 0.35, 1.0], [1.35, 3.3, -0.3, 0.95], [0.3, 3.1, 1.2, 0.85], [-0.2, 3.25, -1.25, 0.88],
];
export const MOUNDS = Array.from({ length: 7 }, (_, i) => {   // clipped bushes on the lawn: x, z, r (its middle at y -0.5)
  const a = i * 1.4, r = 6 + (i % 3) * 2.2, x = Math.cos(a) * r * 1.3;
  let z = 8 + Math.sin(a) * r;
  if (Math.abs(x) < 9 && z < 8) z = 8 + Math.abs(z - 8);      // never inside the house
  return [x, z, 1.1 + (i % 2) * 0.5];
});
export const SHRUBS = [[-9.4, 9.6, 0.9], [-12.4, -5.0, 0.7], [-10.2, -1.8, 0.8], [-15.6, 6.4, 0.65], [-9.6, -6.6, 0.75], [-17.8, 1.0, 0.8]];
export const POTS = [   // small green things in the house: x, y, z, r
  [1.72, 1.42, 4.5, 0.2], [5.47, 1.98, 4.3, 0.36], [4.98, 1.8, 4.38, 0.27], [5.32, 2.28, 4.24, 0.24],
];
export const SPRAYS = [   // cut blossom in vases: x, y, z, r
  [6.78, 1.5, -1.02, 0.12], [6.72, 1.72, -0.72, 0.1], [6.8, 1.33, -0.66, 0.08],
  [-0.62, 1.72, -4.62, 0.19], [-0.2, 1.95, -4.6, 0.17], [-0.85, 1.42, -4.52, 0.13], [0.12, 1.6, -4.5, 0.14],
];
export const FAR_WOODS = Array.from({ length: 30 }, (_, i) => {   // the edge of the wood round the garden: x, z, r
  const a = -2.75 + i * 0.083 + Math.sin(i * 12.9) * 0.02, d = 44 + 7 * Math.sin(i * 2.3);
  return [Math.cos(a) * d * 1.1 + 6, Math.sin(a) * d + 6, 3.1 + 1.3 * Math.sin(i * 4.1)];
});
export const POND = { x: -3.55, z: 9.3, rx: 1.75, rz: 2.05 };
export const STONES = Array.from({ length: 9 }, (_, i) => [Math.sin(i * 0.8) * 0.5, 6.5 + i * 1.9]);
export const LANTERNS = [[3.2, 8.2, 1], [-9.6, 5.4, 0.88]];

// a tree's crown in the world
export const crownOf = ([x, z, s, turn]) => CROWN.map(([cx, cy, cz, r]) => [
  x + (cx * Math.cos(turn) + cz * Math.sin(turn)) * s, cy * s, z + (cz * Math.cos(turn) - cx * Math.sin(turn)) * s, r * s]);
