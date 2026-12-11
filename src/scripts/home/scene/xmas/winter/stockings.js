// Three stockings hung from the rail under the writing desk's window, over the pink plaster, the way a picture book
// hangs them from a mantel: each on its own short cord from the rail, at its own height and lean, one a little
// smaller, the last one turned the other way, so they read as three stockings hung by hand rather than a row of
// letters. Gold with a paper cuff (nearest the andon), paper with a vermilion cuff, and vermilion with a paper cuff:
// colours that keep their warmth by lamplight at night (the gold is lit, so it dims rather than glows).
// On a tall, narrow window the desk's card covers the wall under the sill (the stockings would ghost through it
// behind the paragraph); only the window above the card shows, so there they hang from the window's head rail,
// against the snowy view, a little smaller.
import { CylinderGeometry, ExtrudeGeometry, Group, Shape, TorusGeometry } from 'three';

// a stocking's outline, its toe to the left (or, mirrored, to the right)
function boot(m) {
  const s = new Shape();
  const P = (x, y) => [m * x, y];
  s.moveTo(...P(-0.11, 0));
  s.lineTo(...P(0.11, 0));
  s.lineTo(...P(0.11, -0.43));
  s.quadraticCurveTo(...P(0.11, -0.62), ...P(-0.07, -0.62));
  s.lineTo(...P(-0.23, -0.62));
  s.quadraticCurveTo(...P(-0.35, -0.62), ...P(-0.35, -0.52));
  s.quadraticCurveTo(...P(-0.35, -0.42), ...P(-0.23, -0.42));
  s.lineTo(...P(-0.11, -0.42));
  s.closePath();
  const g = new ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025,
    bevelSegments: 1, curveSegments: 3 });
  g.translate(0, 0, -0.02);
  return g;
}

function cuff() {
  const s = new Shape(), w = 0.15, t = 0.035, b = -0.13;
  s.moveTo(-w + t, t); s.lineTo(w - t, t); s.quadraticCurveTo(w, t, w, 0); s.lineTo(w, b + t);
  s.quadraticCurveTo(w, b, w - t, b); s.lineTo(-w + t, b); s.quadraticCurveTo(-w, b, -w, b + t); s.lineTo(-w, 0);
  s.quadraticCurveTo(-w, t, -w + t, t);
  const g = new ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false, curveSegments: 3 });
  g.translate(0, 0, -0.035);
  return g;
}

export function buildStockings({ M, part, merge }, mats, { portrait } = {}) {
  const g = new Group();
  // the window above the desk spans z 1.04 to 3.12 and y 1.8 to 3.3 on the left wall (world/house.js): under its
  // sill, the rail at y 1.72, or (portrait) its head rail, centred in the phone's view of it
  const [rail, z0, size] = portrait ? [3.33, 1.92, 0.7] : [1.72, 2.18, 0.8];
  const cords = [];
  // [along the wall, how far below the rail its cuff hangs, lean, size, mirrored, body, cuff]
  // (the gold one hangs nearest the andon, at +z, where its light on the wall is brightest, and the vermilion one
  // furthest, in the dim: lit by the lamp, each then keeps its own value at night, the brightest where the wall is
  // brightest, instead of a far gold that looked lit from within and two tans the same value)
  [[0.52, 0.07, 0.07, 1, 1, mats.goldLit, M.paper], [0.0, 0.16, -0.05, 0.84, 1, M.paper, M.verm],
    [-0.46, 0.1, -0.1, 0.94, -1, M.verm, M.paper]].forEach(([dz, drop, tilt, k, m, body, band]) => {
    const z = z0 + dz * (portrait ? 0.9 : 1), y = rail - drop * size;
    const st = new Group();
    st.add(part(boot(m), body, [0, -0.09, 0]));
    st.add(part(cuff(), band, [0, 0, 0.012]));
    // a little loop of cord at the cuff's top corner, and the cord up to the rail
    st.add(merge([{ geo: new TorusGeometry(0.03, 0.009, 4, 10), pos: [m * 0.09, 0.06, 0] }], M.woodDark, 0));
    // the shape faces +z: turned to face into the room (+x)
    st.position.set(-6.2, y, z);
    st.rotation.set(0, Math.PI / 2, tilt);
    st.scale.setScalar(size * k);
    g.add(st);
    // the cord, from the loop's top (where the lean takes it) up to the rail
    const lx = m * 0.09 * size * k, ly = 0.09 * size * k;
    const top = [y + ly * Math.cos(tilt) + lx * Math.sin(tilt), z - (lx * Math.cos(tilt) - ly * Math.sin(tilt))];
    const len = rail + 0.02 - top[0];
    if (len > 0.01) cords.push({ geo: new CylinderGeometry(0.007, 0.007, len, 4), pos: [-6.19, top[0] + len / 2, top[1]] });
  });
  if (cords.length) g.add(merge(cords, M.woodDark, 0));
  return g;
}
