// Presents on the floor, for a phone only. On a tall, narrow window (the portrait cameras of camera.js) the alcove's
// and the gate's cards cover all of their stop but a band of tatami under them, and what each stop has (the swag on
// the tokonoma's beam, the wreath over the doorway, the tree through the bay) sits behind the card. So in each of those
// bands a pair of presents waits, wrapped like the tree's (winter/tree.js) and lined with the scene's own outline:
//   on the way out, a slate box and a small vermilion one left on the mat by the step down to the genkan, on the shoe
//   cabinet's side, as if set down at the door to take along (their tops just under the gate card's lower edge, the
//   step's edge running behind them)
//   by the alcove, a vermilion box and a small pink one set square against the mat's dark border strip (the heri at
//   x 2.46, the one line on that open floor), side by side, as if put down neatly along it (the strip the alcove's card
//   leaves on a phone is open tatami 3 to 5 m ahead, no wall or shoji in it); the shoe cabinet hides the pink one from
//   the garden's lens and the vermilion one is a speck deep in the room behind the garden's card
// Each box's line closes all round it, along its foot too (gifts' y below), and is finer than the scene's (LINE). None is in sight at another stop. On a wide window
// there is nothing here: every stop's own things are in view.
import { Group } from 'three';
import { present } from './tree.js';

// their line: three fifths of the scene's (its shell moves each face out by 0.035 / sqrt 3 along a box's welded corner
// normals), so it weighs what the tatami's border and the step's edge beside them weigh
const LINE = 0.6 * 0.035 / Math.sqrt(3);

export function buildGifts(kit, mats, { portrait } = {}) {
  const g = new Group();
  if (!portrait) return g;
  // the tatami's top (world/house.js, y 0.36), and the boxes' feet just high enough over it that the flat bottom of
  // their outline (0.02 under the box: the scene's shell, 0.035 along each corner's diagonal) clears the mat by a few
  // mm: from above, that bottom is the line along each box's foot, closing its outline there in one clean, even band
  // (seated in the mat instead, the box showed its line only behind and above it, like a shadow set off it)
  const { M } = kit, y = 0.36 + LINE + 0.004;
  // [x, z, w, h, d, ry, box] (small, about a cup's size on the phone, so they sit in the band as a find rather than
  // fill it; their ribbon and bow drawn at that size, k)
  [[2.31, 1.2, 0.22, 0.17, 0.2, 0.0, mats.giftRed], [2.345, 1.5, 0.16, 0.13, 0.16, 0.04, M.petal],
    [0.95, 2.62, 0.27, 0.21, 0.25, -0.12, mats.giftSlate], [0.62, 2.48, 0.19, 0.15, 0.19, 0.3, mats.giftRed]]
    .forEach(([x, z, w, h, d, ry, box]) => g.add(present(kit, mats, [x, y, z], w, h, d, ry, box, 0.55, LINE)));
  return g;
}
