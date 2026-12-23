// A small wreath over the doorway, hung on the inside face of the front head beam (house.js: y 3.45 to 3.85, its
// room face at z 5.0), centred on the open bay: only the gate sees it, at the top of the doorway above its card, as
// you leave; from the garden the beam hides it. All of it, ink included, stays within the beam's height, so nothing
// pokes into the ceiling line above or hangs into the bay below. A fat ring of fir, the same lit fir as the tree
// beyond it in the garden, round a small open middle, drawn with a light line: about half the scene's weight round
// the outside and a hairline round the hole, so it reads as a wreath rather than a black life-ring. Tufts of fir a
// step darker ('xclump') break its outer edge all round (each with the same light line, so the outline turns leafy)
// and fleck its face; red berries, a filled bow at the bottom
// in the scarf's muted vermilion (two loops, a knot, two tails, a thin line round each), and six warm dots spaced
// evenly round it that glow steadily at night by their flat lamp-glow colour.
// On a tall, narrow window the gate's card covers the whole bay and the beam, so the wreath would sit right behind
// the card's heading: there it is left out (the card's own yuki-usagi is the gate's touch on a phone).
import { BoxGeometry, IcosahedronGeometry, SphereGeometry, TorusGeometry } from 'three';
import { rng, shell, squash } from './util.js';

export function buildWreath({ M, group, merge }, mats, { portrait } = {}) {
  if (portrait) return group();
  const c = [0, 3.636, 4.95], R = 0.106, T = 0.05;   // ink edge 0.172 out (tufts 0.19): 3.45 to 3.83
  const OUT = 0.016, IN = 0.004;                      // the line's width round the outside and round the hole
  const rand = rng(12);
  const tufts = [], tuftInk = [], red = [], glow = [];
  const at = (a, r, dz) => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2] + dz];
  // tufts poking out of the outer edge, all round but the bow's place at the bottom, each a little different
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + 0.75 + (i / 10) * (Math.PI * 2 - 1.5) + (rand() - 0.5) * 0.12;
    const make = () => squash(new IcosahedronGeometry(0.026 + rand() * 0.006, 0), 1, 1, 0.6);
    const pos = at(a, R + T - 0.004, -0.03), rot = [0, 0, rand() * 3];
    const geo = make();
    tufts.push({ geo, pos, rot });
    tuftInk.push({ geo: shell(geo.clone(), 0.008), pos, rot });
  }
  // and a few flecks on its face
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + rand() * 0.4;
    tufts.push({ geo: squash(new IcosahedronGeometry(0.017 + rand() * 0.005, 0), 1, 1, 0.5), pos: at(a, R + (rand() - 0.5) * 0.04, -0.072), rot: [0, 0, rand() * 3] });
  }
  [0.5, 1.3, 2.2, 2.9, 3.9, 5.6].forEach(a => red.push({ geo: new IcosahedronGeometry(0.016, 0), pos: at(a, R + 0.02, -0.08) }));
  for (let k = 0; k < 6; k++) glow.push({ geo: new SphereGeometry(0.016, 5, 3), pos: at(Math.PI / 6 + (k * Math.PI) / 3, R - 0.014, -0.08) });
  // the bow at the bottom of the ring: two filled loops, a knot and two short tails, all above the beam's lower edge
  const by = c[1] - R + 0.006;
  const pieces = [];
  [-1, 1].forEach(s => {
    pieces.push({ make: () => squash(new SphereGeometry(0.036, 9, 6), 1.5, 0.75, 0.45), pos: [c[0] + s * 0.05, by + 0.012, c[2] - 0.098], rot: [0, 0, s * 0.4] });
    pieces.push({ make: () => new BoxGeometry(0.022, 0.055, 0.012), pos: [c[0] + s * 0.026, by - 0.03, c[2] - 0.096], rot: [0, 0, s * 0.35] });
  });
  pieces.push({ make: () => new SphereGeometry(0.022, 7, 5), pos: [c[0], by + 0.004, c[2] - 0.11] });
  const bow = pieces.map(({ make, pos, rot }) => ({ geo: make(), pos, rot }));
  const inks = pieces.map(({ make, pos, rot }) => ({ geo: shell(make(), 0.007), pos, rot }));
  // the ring's line: a back-faced torus as wide as the ring plus OUT outside and IN inside it
  const ring = [c[0], c[1], c[2] - 0.02];
  inks.push({ geo: new TorusGeometry(R + (OUT - IN) / 2, T + (OUT + IN) / 2, 7, 24), pos: ring }, ...tuftInk);
  return group(
    merge([{ geo: new TorusGeometry(R, T, 7, 24), pos: ring }], mats.fir, 0),
    merge(tufts, mats.clump, 0), merge(red, mats.berry, 0), merge(bow, mats.ribbon, 0),
    merge(inks, mats.ink, 0), merge(glow, M.lampGlow, 0),
  );
}
