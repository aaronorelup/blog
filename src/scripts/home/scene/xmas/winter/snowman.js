// A yukidaruma, the two-ball snowman of a Japanese garden, on the right of the stepping stones in front of the stone
// lantern, turned to the visitor: coal eyes and a little coal smile in the scene's own ink (near black, so they read
// on the white head as coal, not freckles), a carrot nose in the palette's vermilion turned off to his right (screen
// left from the garden), so from the garden's lens it shows its side as a little cone rather than a dot end on, a
// vermilion scarf with its end lying down his front, twig arms and a little slate bucket for a hat (the roof's slate,
// so it reads as a hat and not as the tree's flowerpot), tipped back, sitting on the snow he was rolled from (his ink
// line shows all round him, the bottom too). About 0.7 of the lantern's height (1.3 m with his hat). The scarf is the
// palette's vermilion as a flat colour, so it stays red at night (a muted brick, not a glow); the nose is lit, so it
// never glows.
// On a tall, narrow window the garden card covers the house and the lawn behind it, and only the strip of lawn under
// the card shows: there he stands in that strip, right of the stones (the tree on their left), facing the phone's
// lens, smaller than the tree, his hat clear of the card's lower edge, with lawn between him and the stone beside him
// (his snow lies off to his right and back, away from it).
import { BoxGeometry, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry, SphereGeometry, TorusGeometry } from 'three';
import { drift } from './util.js';

// a closed shape turned inside out (its triangles wound the other way), so the scene's ink shader (winter.js mats.ink,
// drawn on back faces) draws its outer faces: a solid in the outline's own near-black, with no new material
function inward(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const key of ['position', 'normal']) {
    const a = g.attributes[key];
    for (let i = 0; i < a.count; i += 3) {
      const x = a.getX(i + 1), y = a.getY(i + 1), z = a.getZ(i + 1);
      a.setXYZ(i + 1, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2));
      a.setXYZ(i + 2, x, y, z);
    }
  }
  return g;
}

export function buildSnowman({ M, part, merge }, mats, { portrait } = {}) {
  const g = new Group();
  const scarf = mats.ribbon;               // the palette's vermilion, flat: red by day, a muted brick red at night
  // where he stands, his turn, and the azimuth of the lens that sees him, in his own frame (world + his turn)
  const [x, z, ry, lx, lz] = portrait ? [0.82, 14.2, Math.atan2(-0.82, 21 - 14.2), 0, 21] : [4.3, 11.6, -0.45, 0, 19];
  // the snow he was rolled from: a low patch lying off to his left and behind him (on a phone off to his right and
  // back, away from the stone beside him), its outline wandering and tapering, thinner on the other side, no line of
  // its own, its lip toward the lens; and the rest of him set on it, a hair clear of its top, so his own outline shows
  // at his base
  const patch = drift(0.52, 0.075, 3, { tail: portrait ? -0.77 : Math.PI * 1.2, stretch: 1.35, off: 0.25, thin: 0.45,
    segs: 40, lens: Math.atan2(lz - z, lx - x) + ry });
  g.add(merge([{ geo: patch }], mats.snow, 0));
  const man = new Group();
  man.position.y = patch.userData.at(0, 0) + 0.075;          // his lower ball's foot (0.07 under his origin) just clear
  g.add(man);
  const head = [0, 0.83, 0], R = 0.25;
  man.add(merge([
    { geo: new SphereGeometry(0.37, 12, 8), pos: [0, 0.3, 0] },
    { geo: new SphereGeometry(R, 11, 7), pos: head },
  ], mats.snow));
  // a point on the head's face (+z): sx, sy across and up, as fractions of the radius
  const onHead = (sx, sy, out = 1) => {
    const v = [sx, sy, Math.sqrt(Math.max(0, 1 - sx * sx - sy * sy))];
    return [head[0] + v[0] * R * out, head[1] + v[1] * R * out, head[2] + v[2] * R * out];
  };
  // coal: two eyes, and a smile of five small stones in an upturned arc under the nose, in the outline's ink
  man.add(merge([
    { geo: inward(new IcosahedronGeometry(0.034, 0)), pos: onHead(-0.36, 0.22, 0.99) },
    { geo: inward(new IcosahedronGeometry(0.034, 0)), pos: onHead(0.36, 0.22, 0.99) },
    ...[-0.3, -0.15, 0, 0.15, 0.3].map(sx => ({ geo: inward(new IcosahedronGeometry(0.019, 0)), pos: onHead(sx, -0.37 + 0.6 * sx * sx, 0.995) })),
  ], mats.ink, 0));
  // the carrot: from the middle of his face, turned NOSE radians off to his right
  const NOSE = -0.5, nose = new ConeGeometry(0.04, 0.17, 7);
  nose.rotateX(Math.PI / 2);
  nose.rotateY(NOSE);
  const fy = -0.08, fc = Math.sqrt(1 - fy * fy);
  const base = [head[0] + R * fc * Math.sin(NOSE), head[1] + R * fy, head[2] + R * fc * Math.cos(NOSE)];
  man.add(part(nose, M.verm, [base[0] + 0.075 * Math.sin(NOSE), base[1], base[2] + 0.075 * Math.cos(NOSE)], null, 0));
  // the scarf at the neck (outlined), and its end lying down the belly from under it (no line: a shell there cut
  // into the belly like a crack)
  man.add(merge([{ geo: new TorusGeometry(0.215, 0.058, 6, 14), pos: [0, 0.63, 0], rot: [Math.PI / 2, 0, 0] }], scarf));
  man.add(merge([{ geo: new BoxGeometry(0.1, 0.3, 0.045), pos: [0.12, 0.5, 0.285], rot: [-0.64, 0, 0.15] }], scarf, 0));
  // twig arms, with the scene's ink line
  man.add(merge([
    { geo: new CylinderGeometry(0.015, 0.022, 0.48, 5), pos: [-0.5, 0.56, 0], rot: [0, 0, 1.05] },
    { geo: new CylinderGeometry(0.01, 0.013, 0.14, 4), pos: [-0.66, 0.74, 0], rot: [0, 0, 0.2] },
    { geo: new CylinderGeometry(0.015, 0.022, 0.48, 5), pos: [0.5, 0.58, 0], rot: [0, 0, -1.15] },
    { geo: new CylinderGeometry(0.01, 0.013, 0.14, 4), pos: [0.67, 0.73, 0], rot: [0, 0, -0.3] },
  ], M.trunk));
  // the bucket upside down, its wide rim on his head, tipped back, in the roof's slate; and its darker hoop (the
  // ridge's)
  man.add(part(new CylinderGeometry(0.105, 0.13, 0.15, 11), M.roof, [0, 1.11, -0.04], [-0.24, 0, 0.08]));
  man.add(part(new CylinderGeometry(0.127, 0.127, 0.022, 11), M.roofRidge, [0, 1.075, -0.03], [-0.24, 0, 0.08], 0));
  // in the garden, facing the visitor on the path; on a phone, in the lawn under the card right of the stones and a
  // step back from the lens, clear of the stone beside him (lawn showing between them) and short of the mound on the
  // right (which stands nearer the lens and would hide his feet), facing its lens (0, 21), smaller (the tree stands
  // half again his height, and his hat clears the card's lower edge)
  g.position.set(x, 0, z);
  g.rotation.y = ry;
  if (portrait) g.scale.setScalar(0.6);
  return g;
}
