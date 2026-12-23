// The Christmas tree, in the front garden on the left of the stepping stones (left of the garden card, its star clear
// of the sakura above it, and framed in the open bay, right of the gate's card, when you look back out on the way
// out): a slender picture-book fir of four pointed tiers set in a wooden tub with a vermilion rim, the way a Japanese
// garden keeps a potted pine; snow resting on each tier from under the boughs of the one above down to a soft edge
// that hangs in rounded drips across its facets, the green showing below; round baubles in gold and vermilion, a
// handful of small warm bulbs (each with a thin line round it, so by day it reads as a bulb, not a flake caught in the
// boughs), a gold star, and three presents wrapped in the garden's colours with gold ribbons and bows, in snow lying
// off to the tub's front left. The star, the baubles and the bulbs are flat colour, so at night they glow by their colour;
// the ribbons are lit, so they dim with the boxes at night (a present is not a lamp). Nothing else is lit by them.
// The tiers are the fir's own lit green ('xfir', palette.js), which keeps a readable dark green at night.
// From the gate it stands between the card's right edge and the bay's post, its whole outline in view with a little
// air either side, its star clear of the card's corner.
// On a tall, narrow window the garden card covers everything but a strip of lawn under it: there the tree, smaller
// but still taller than the snowman, stands in that strip left of the stones (the snowman on their right, so the
// stones run between them), its presents beside it rather than in front, and its star under the card's lower edge.
import { BoxGeometry, CylinderGeometry, Group, SphereGeometry, TorusGeometry } from 'three';
import { drift, drips, facetConeCap, firTier, rng, shell, squash, star } from './util.js';

const K = 0.68;                 // the tiers' size against the first design's, so the whole tree stands about 2.7 m
const SLIM = 0.84;              // and their spread: a slender fir, so the gate sees all of it between card and post
const TUB = 0.5;               // the tub's height: the lowest tier spreads just above its rim
const SEGS = 14;
// [base y, radius, height] of each tier, bottom up
const TIERS = [[0.32, 1.05, 1.36], [0.94, 0.98, 1.2], [1.52, 0.76, 1.05], [2.08, 0.52, 0.92]]
  .map(([y, R, h]) => [TUB + 0.02 + (y - 0.32) * K, R * K * SLIM, h * K]);
const DROOP = (k) => (0.13 - k * 0.02) * K;
// how far down each tier (from its apex, as a share of its height) the tier above hides it
const HID = TIERS.map(([y, , h], k) => (k < 3 ? (y + h - TIERS[k + 1][0]) / h : 0));

// a present: box, ribbon both ways and a bow of two loops and a knot, in lit gold; at (x, y, z), turned by ry, as if
// put down by hand (winter/gifts.js sets a few more on a phone's floor). k < 1 draws it k times as large and shrinks
// it back: the same box with its ribbon and bow k times as fine, for one seen close up. Its line is the scene's own
// outline (kit.part), baked at the scene's full width when the statics are merged; or, given line (a width in
// metres), a finer line of the same ink colour drawn on its own shell (util.js shell, index.js mats.ink), for the
// small boxes a phone sees close (at the scene's full width the line was a fifth of the box, a black tray round it).
// The boxes' colours: the red and the slate boxes give off a little of their own colour at night (mats.giftRed,
// mats.giftSlate, palette.js), so they keep it (the scarf's muted brick, the cushions' night slate) instead of going
// black into their own line; the pink box is the scene's own lit petal, which reads at night as it is
export function present({ part, merge }, mats, [x, y, z], W, H, D, ry, box, k = 1, line = 0) {
  const p = new Group(), w = W / k, h = H / k, d = D / k;
  if (line) {
    p.add(part(new BoxGeometry(w, h, d), box, [0, h / 2, 0], null, 0));
    p.add(merge([{ geo: shell(new BoxGeometry(w, h, d), (line * Math.sqrt(3)) / k), pos: [0, h / 2, 0] }], mats.ink, 0));
  } else p.add(part(new BoxGeometry(w, h, d), box, [0, h / 2, 0]));
  const loop = (s) => {
    const l = new TorusGeometry(0.05, 0.017, 3, 8);
    l.scale(1, 0.62, 1);
    return { geo: l, pos: [s * 0.048, h + 0.03, 0], rot: [0, 0, s * 0.5] };
  };
  p.add(merge([
    { geo: new BoxGeometry(w + 0.012, h + 0.012, 0.055), pos: [0, h / 2, 0] },
    { geo: new BoxGeometry(0.055, h + 0.012, d + 0.012), pos: [0, h / 2, 0] },
    loop(-1), loop(1),
    { geo: squash(new SphereGeometry(0.026, 5, 3), 1, 0.8, 1), pos: [0, h + 0.018, 0] },
  ], mats.goldLit, 0));
  p.position.set(x, y, z);
  p.rotation.y = ry;
  p.scale.setScalar(k);
  return p;
}

export function buildTree(kit, mats, { portrait } = {}) {
  const { M, part, merge } = kit;
  const g = new Group();
  const tx = 0, tz = 0;
  const r = rng(23);

  // the tub: a staved bucket of the garden's wood with a vermilion band round its rim (a tree's stand, not a pail),
  // a dark hoop low down, and the trunk rising out of it
  g.add(part(new CylinderGeometry(0.36, 0.29, TUB, 12), M.wood, [tx, TUB / 2, tz]));
  g.add(merge([{ geo: new CylinderGeometry(0.372, 0.369, 0.085, 12), pos: [tx, TUB - 0.05, tz] }], M.verm, 0));
  g.add(merge([{ geo: new CylinderGeometry(0.318, 0.318, 0.045, 12), pos: [tx, TUB * 0.22, tz] }], M.woodDark, 0));
  g.add(part(new CylinderGeometry(0.1, 0.13, 0.2, 7), M.trunk, [tx, TUB + 0.05, tz], null, 0));
  const tiers = TIERS.map(([, R, h], k) => firTier(R, h, SEGS, DROOP(k)));
  const rims = tiers.map((t) => Array.from({ length: SEGS }, (_, m) => t.attributes.position.getY(SEGS + 1 + m)));
  g.add(merge(TIERS.map(([y], k) => ({ geo: tiers[k], pos: [tx, y, tz], rot: [0, k * 0.7, 0] })), mats.fir));

  // snow on each tier: from its apex (under the tier above, so no green shows between them) down to a lower edge
  // that hangs in rounded drips, level round the tier and running across its facets; the deepest drips reach a little
  // past halfway down the part of the tier that shows, the rest of it green. The top tier's tip is left green under the
  // star, so the tree keeps its point against a pale wall or shoji behind it (from the gate, the court wall's coping). Laid on the tier's own facets (its rim
  // heights read off the tier itself) and thin, with no ink of its own: the tier's line rims it at the silhouette
  g.add(merge(TIERS.map(([y, R, h], k) => {
    const f = HID[k], vis = 1 - f;
    const edge = k === 3 ? drips(0.3, 0.26, 5, 63) : drips(f + 0.26 * vis, 0.3 * vis, k === 2 ? 6 : 7, 60 + k);
    return { geo: facetConeCap(R, h, SEGS, edge, { rimY: (m) => rims[k][m], sub: 3, rows: 3, from: k === 3 ? 0.45 : 0 }), pos: [tx, y, tz], rot: [0, k * 0.7, 0] };
  }), mats.snow, 0));
  // the snow it stands in: not a round skirt about the tub but a drift lying off to its front left, where the presents
  // were set down, its outline wandering and tapering to a tongue, thinner behind the tub on the right, no dabs
  // lying apart from it; no ink of its own (its line made it a plate); a lit top and a shaded lip toward the lens
  // (util.js drift)
  // (on a phone the presents stand to its right, toward the stones, and the drift runs that way)
  // (its lip faces the garden's lens: the tub stands at (-3.03, 9.12) on a wide window, its lens at (0, 19); on a
  // phone at (-1.1, 14.9), its lens at (0, 21))
  const lens = portrait ? Math.atan2(21 - 14.9, 1.1) : Math.atan2(19 - 9.12, 3.03);
  const patch = drift(1.0, 0.11, 9, portrait ? { tail: -0.4, stretch: 1.4, off: 0.32, lee: 2.5, thin: 0.5, segs: 48, lens }
    : { tail: 2.25, stretch: 1.4, off: 0.32, lee: -0.75, thin: 0.5, segs: 48, lens });
  g.add(merge([{ geo: patch, pos: [tx, 0, tz] }], mats.snow, 0));

  // baubles and bulbs sit on a tier's skirt: tier k, slant fraction t, azimuth phi
  const on = (k, t, phi, lift) => {
    const [y, R, h] = TIERS[k], s = Math.hypot(R, h);
    const rr = R * t + lift * h / s;
    return [tx + rr * Math.cos(phi), y + h * (1 - t) + lift * R / s, tz + rr * Math.sin(phi)];
  };
  const balls = [[], []], bulbs = [], rings = [];
  let n = 0;
  [[6, 0.9], [5, 0.88], [4, 0.86], [3, 0.82]].forEach(([count, t], k) => {
    for (let i = 0; i < count; i++) {
      const phi = ((i + 0.5 + (k % 2) * 0.5) / count) * Math.PI * 2 + r() * 0.3;
      balls[n++ % 2].push({ geo: new SphereGeometry(0.064 - k * 0.005, 7, 4), pos: on(k, t + (r() - 0.5) * 0.06, phi, 0.05) });
      // a bulb between each pair, a little higher, warm white, with a thin line round it
      if (i % 2 === 0) {
        const pos = on(k, t - 0.12, phi + Math.PI / count, 0.04);
        bulbs.push({ geo: new SphereGeometry(0.038, 6, 4), pos });
        rings.push({ geo: shell(new SphereGeometry(0.038, 6, 4), 0.008), pos });
      }
    }
  });
  g.add(merge(balls[0], mats.gold, 0));
  g.add(merge(balls[1], mats.berry, 0));
  g.add(merge(bulbs, M.lampGlow, 0), merge(rings, mats.ink, 0));

  // the star, turned to the garden
  const [ty, , th] = TIERS[3];
  g.add(part(star(0.22, 0.095, 0.06), mats.gold, [tx, ty + th + 0.13, tz], [0, 0.3, 0]));

  // in the garden in front of the tub and to its left (clear of the garden card, and of the bay's post from the
  // gate), the tub's front left in view between them; on a phone beside it, toward the stones, where the window's
  // lower edge leaves them in view
  const spots = portrait
    ? [[0.66, 0.1, 0.42, 0.32, 0.38, 0.35, mats.giftRed], [1.02, -0.3, 0.32, 0.25, 0.32, -0.5, mats.giftSlate],
      [0.52, -0.62, 0.27, 0.22, 0.27, 0.25, M.petal]]
    : [[-0.5, 0.72, 0.42, 0.32, 0.38, 0.35, mats.giftRed], [-0.1, 1.14, 0.32, 0.25, 0.32, -0.5, mats.giftSlate],
      [0.5, 0.52, 0.27, 0.22, 0.27, 0.25, M.petal]];
  // each set in the snow: its foot 2 cm under the lowest of the snow's top round its corners, so no gap shows under
  // it anywhere and it sinks a little where the snow lies deeper
  for (const [dx, dz, w, h, d, ry, box] of spots) {
    let y = Infinity;
    for (const [u, v] of [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const cx = (u * w) / 2, cz = (v * d) / 2;
      y = Math.min(y, patch.userData.at(dx + cx * Math.cos(ry) + cz * Math.sin(ry), dz - cx * Math.sin(ry) + cz * Math.cos(ry)));
    }
    g.add(present(kit, mats, [tx + dx, Math.max(0, y - 0.02), tz + dz], w, h, d, ry, box));
  }
  if (portrait) { g.position.set(-1.1, 0, 14.9); g.scale.setScalar(0.44); }
  else g.position.set(-3.03, 0, 9.12);
  return g;
}
