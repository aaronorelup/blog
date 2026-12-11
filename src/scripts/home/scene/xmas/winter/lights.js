// A string of lights on the building: along the front eave from just outside either edge of the garden card out
// toward the house's corners, two shallow swags a side, ten small bulbs a side (twenty in all, the left run mostly
// behind the near sakura, as a string on a real house goes behind a tree; about a dozen show from the garden). None
// between the runs: the middle of the eave sits behind the garden card, where bulbs would only show through it as dots
// between its lines. A thin wire in the scene's own ink, hung from small hooks and sagging in shallow swags between
// them, every hook level with the head beam's top edge as the garden's lens sees it (so the wire never climbs past the
// beam into the grey band of eave above it, and each run's end rests on the beam's top line at its hook rather than
// stopping in the air), and from it small bulbs shaped like chochin, the round
// paper lanterns of the house (a body a little taller than wide, on a dark socket up to the wire), two in three of the house's own
// lamp paper and every third vermilion: by day the lamp paper is a cream that stands out from the brown beam behind
// them by value (the gold and the vermilion alone sank into the wood like knots), so they read as small bulbs with a
// thin ink line round each, a third of the scene's weight, big enough to read as a string of lights from the garden;
// at night they glow by their own flat colour, warm gold and coral, every one steady. No light is added for them and
// nothing twinkles.
// On a tall, narrow window the garden card spans the eave, and only a hand's width of it shows at each side of the
// card: on the left, a short end of the string with two bulbs, so the house has its lights there too; none on the
// right, where the rail's dots stand.
import { CatmullRomCurve3, CylinderGeometry, Group, SphereGeometry, TubeGeometry, Vector3 } from 'three';
import { shell, squash } from './util.js';

const HOOKS = [3.35, 5.1, 6.85];                      // where the wire is hung, from the card's edge outward (|x|)
// just in front of the eave (world/house.js: eave y 3.9, z 6.8), at the height that the garden's lens (and the
// phone's, a hair lower) sees level with the head beam's top front edge (y 3.85, z 5.4): any higher and the wire
// shows in the eave's grey band over the beam
const Y = 3.765, Z = 6.86;
const SAG = 0.07, PER = 5;                            // each swag's sag (shallow), and its bulbs
const BR = 0.058, BH = 1.3;                           // a bulb's radius and its height against its width
// the phone: the strip of eave its window shows left of the garden card (camera.js garden.portrait: x -3.77 to -3.33
// at the eave), one short swag past the window's edge and two bulbs on it
const PHONE = { hooks: [3.34, 3.98], at: [0.17, 0.5] };

export function buildLights({ M, merge }, mats, { portrait } = {}) {
  const g = new Group();
  const byMat = [[], []], inks = [], wire = [];
  let n = 0;
  // one swag of wire from |x| a to b on the given side, and its bulbs at the fractions us along it
  const swag = (side, a, b, us) => {
    const at = (u) => new Vector3(side * (a + (b - a) * u), Y - SAG * 4 * u * (1 - u), Z + 0.02 * Math.sin(Math.PI * u));
    const pts = [];
    for (let i = 0; i <= 8; i++) pts.push(at(i / 8));
    wire.push({ geo: new TubeGeometry(new CatmullRomCurve3(pts), 10, 0.011, 3, false) });
    // a small hook at each end, on the beam's top line
    for (const x of [a, b]) wire.push({ geo: new SphereGeometry(0.019, 6, 4), pos: [side * x, Y, Z] });
    for (const u of us) {
      const p = at(u), y = p.y - 0.022 - BR * BH;
      const bulb = () => squash(new SphereGeometry(BR, 6, 4), 1, BH, 1);
      byMat[n++ % 3 === 2 ? 1 : 0].push({ geo: bulb(), pos: [p.x, y, p.z] });
      inks.push({ geo: shell(bulb(), 0.009), pos: [p.x, y, p.z] });
      // its socket: a short dark collar from the wire down onto the bulb's top, so each bulb hangs from the string
      const top = y + BR * BH * 0.9, len = p.y - top;
      wire.push({ geo: new CylinderGeometry(BR * 0.5, BR * 0.55, len, 6, 1), pos: [p.x, top + len / 2, p.z] });
    }
  };
  if (portrait) swag(-1, PHONE.hooks[0], PHONE.hooks[1], PHONE.at);
  else {
    const us = Array.from({ length: PER }, (_, j) => (j + 0.5) / PER);
    [-1, 1].forEach((side) => { for (let k = 0; k < HOOKS.length - 1; k++) swag(side, HOOKS[k], HOOKS[k + 1], us); });
  }
  g.add(merge(byMat[0], M.lampPaper, 0), merge(byMat[1], mats.berry, 0), merge([...inks, ...wire], mats.ink, 0));
  return g;
}
