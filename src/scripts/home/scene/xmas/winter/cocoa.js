// Hot chocolate where people sit. Every mug is the same: straight-sided, its ring handle turned side on to the lens
// that sees it, cocoa to the brim. On the tea table, a mug at each of two corners, beside the tea cups and clear of
// them and of the kettle: one vermilion, one slate (the cushions' blue), each under a low, round dollop of whipped
// cream. On the writing desk, a cream mug (the palette's paper, so it still reads against the dark desk by lamplight
// at night, its dark cocoa and pale marshmallows with it) at the desk's near end, well in from its edges and clear of
// the ledger's corner, its handle toward the lantern, with three small marshmallows floating on the cocoa. The cream
// and the marshmallows are small details with no ink of their own (a line round each only knotted them into a
// tangle). Each mug has a closed line of its own, a little under the scene's weight for its size and in the scene's
// own outline colour (winter.js mats.ink, the tea cups' near-black): down its sides and round its handle (an open
// tube, so nothing rises past the rim: the scene's closed shell rose above it into a black crescent behind the cocoa
// and a wedge down one side), and a thin ring at its lip and at its foot, so its outline closes round the front as
// the tea cups' does.
// The table (world/interior.js) is a group at (-4.1, 0.36, -3.3), its paper runner's top at local y 0.82, the kettle at
// local x 0.3 and the tea cups at (-0.62, -0.3) and (-0.78, 0.22); the desk's top is at y 1.13, spanning x -4.64 to
// -3.64 and z 1.19 to 3.09, its ledger reaching z 2.73. On a tall, narrow window the tea room's card covers the whole
// table (the mugs there would only ghost through it), so instead one mug with cream waits on a small round wooden
// tray on the tatami (y 0.36) in the strip of floor under the card, set down beside a seat, at cup size: the tray
// stands on a low foot just clear of the mat, so the whole of its line (a closed shell, round its front too) shows.
import { BoxGeometry, CircleGeometry, CylinderGeometry, Group, SphereGeometry, TorusGeometry } from 'three';
import { shell } from './util.js';

const TABLE = [-4.1, 0.36, -3.3], TOPY = 0.81;

// a ring of ink drawn as a solid (its faces turned inside out, so the back-faced ink material draws its outside):
// radius R round the y axis at height y, tube t
export function inkRing(R, t, y) {
  const g = new TorusGeometry(R, t, 3, 16);
  g.rotateX(Math.PI / 2);
  g.translate(0, y, 0);
  const ix = g.index.array;
  for (let i = 0; i < ix.length; i += 3) { const k = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = k; }
  return g;
}

// a mug standing at (x, y, z), its handle (local +x) turned by ry; cocoa to the brim (a disc on the body's top),
// topped with whipped cream or marshmallows. The handle is a whole ring sunk halfway into the body (an open arc's
// ends flared its ink into black spikes), with a line of its own a little thinner than the body's (a full-weight one
// made it a black blob). line is the side line's width at the mug's own scale: at full size it matches the tea cups'
// (their closed shell, pushed out along its welded rim normals, stands about 0.025 off their sides)
function mug({ M, part, merge }, mats, [x, y, z], ry, body, top, k = 1, line = 0.026) {
  const m = new Group();
  m.add(part(new CylinderGeometry(0.112, 0.112, 0.22, 12), body, [0, 0.11, 0], null, 0));
  m.add(merge([{ geo: new TorusGeometry(0.06, 0.019, 6, 16), pos: [0.12, 0.115, 0] }], body, 0));
  // the line: the sides (an open tube, so nothing rises past the rim), the handle's ring, and a thin ring at the lip
  // and at the foot, so it closes across the front
  m.add(merge([
    { geo: shell(new CylinderGeometry(0.112, 0.112, 0.22, 12, 1, true), line), pos: [0, 0.11, 0] },
    { geo: shell(new TorusGeometry(0.06, 0.019, 6, 16), line * 0.75), pos: [0.12, 0.115, 0] },
    { geo: inkRing(0.112 + line * 0.25, line * 0.4, 0.22) },
    { geo: inkRing(0.112 + line * 0.25, line * 0.45, line * 0.45) },
  ], mats.ink, 0));
  m.add(part(new CircleGeometry(0.094, 12), M.clay, [0, 0.2215, 0], [-Math.PI / 2, 0, 0], 0));
  if (top === 'cream') {
    const base = new SphereGeometry(0.082, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2);
    base.scale(1, 0.5, 1);
    const mid = new SphereGeometry(0.052, 9, 5);
    mid.scale(1, 0.62, 1);
    m.add(merge([
      { geo: base, pos: [0, 0.221, 0] },
      { geo: mid, pos: [0.006, 0.257, 0.004] },
      { geo: new SphereGeometry(0.022, 7, 4), pos: [0.01, 0.284, 0.008] },
    ], M.paper, 0));
  } else {
    m.add(merge([[-0.036, 0.018, 0.3], [0.034, 0.026, 1.2], [0.004, -0.04, 2.1]].map(([dx, dz, a]) => ({
      geo: new BoxGeometry(0.042, 0.032, 0.042), pos: [dx, 0.234, dz], rot: [0.08, a, 0.05],
    })), M.paper, 0));
  }
  m.position.set(x, y, z);
  m.rotation.y = ry;
  m.scale.setScalar(k);
  return m;
}

export function buildCocoa(kit, mats, { portrait } = {}) {
  const g = new Group();
  const { M, part } = kit;
  if (portrait) {
    // the phone's tea room: on a small round tray on the tatami under its card, the handle to the right in profile
    // (its lens looks along (-0.55, -0.84)). The tray stands on a low foot, so its line clears the mat all round
    const [tx, ty, tz] = [-0.42, 0.36, 0.28], foot = 0.016, TH = 0.035, top = ty + foot + TH;
    g.add(part(new CylinderGeometry(0.15, 0.15, foot, 14), M.woodDark, [tx, ty + foot / 2, tz], null, 0));
    g.add(part(new CylinderGeometry(0.2, 0.185, TH, 18), M.wood, [tx, ty + foot + TH / 2, tz], null, 0));
    g.add(kit.merge([{ geo: shell(new CylinderGeometry(0.2, 0.185, TH, 18), 0.014), pos: [tx, ty + foot + TH / 2, tz] }], mats.ink, 0));
    g.add(mug(kit, mats, [tx + 0.03, top, tz - 0.02], 0.58, M.verm, 'cream', 0.66, 0.03));
  } else {
    // from the tea room the table is seen corner on: the mugs go to its two free corners, their handles to the right
    // in profile (the tea room looks along (-0.51, -0.86): a handle at ry 0.4 to 0.6 is side on)
    g.add(mug(kit, mats, [TABLE[0] - 1.0, TABLE[1] + TOPY, TABLE[2] + 0.55], 0.6, M.verm, 'cream'));
    g.add(mug(kit, mats, [TABLE[0] + 1.0, TABLE[1] + TOPY, TABLE[2] - 0.36], 0.4, M.cushion, 'cream'));
  }
  // the desk (its lens looks along -x, so +z is to the left): at the near end, in from the edges (its handle a
  // hand's width from the desk's end, not on its edge line) and a hand's width from the ledger's corner, the handle
  // to the left toward the lantern and a little toward the lens, so it shows its ring
  g.add(mug(kit, mats, [-3.82, 1.13, 2.88], -0.93, M.paper, 'mallow', 0.64, 0.024));
  return g;
}
