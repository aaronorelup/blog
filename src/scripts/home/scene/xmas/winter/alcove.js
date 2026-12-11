// The tokonoma for winter (world/interior.js): snow on the two sumi mountains of the hanging painting, and a slim swag
// of fir along the alcove's head beam (the otoshigake, its room face at x 6.08, y 3.13 to 3.47, z within +-1.73),
// dressed like a mantel at Christmas: two drapes between three hooks, each drape one bough whose edge swells and
// tucks in soft, uneven scallops (so it has a single line round its outside, a bough's, not a hose's and not a chain
// of beads), in the same lit fir as the tree in the garden (one evergreen in the whole scene), with a light line
// (under half the scene's weight); all along its upper and lower edges small flattened sprigs of fir a step darker
// ('xclump', winter.js), each a long, pointed lozenge laid along the bough, uneven in size, spacing and turn, overlap
// it and each other, each with the same light line, so its outline is a ragged fir edge from hook to hook with no
// smooth stretch (round clumps read as cobbles, single cones as thorns, an even rhythm as rickrack); tied at each hook
// with a small filled vermilion bow (two loops, a knot, two tails), small gold and vermilion baubles hanging from it
// (each lined, its top tucked under the bough) and two warm bulbs on each drape, each with a thin line round it. The
// baubles and bulbs are flat colour, so at night the swag also reads by them; the bows are the scarf's muted
// vermilion, so they never glow; nothing moves.
// The painted snow is laid on each mountain's peak under its line, down to a jagged edge: in the garden's snow (white
// by day, moonlit at night), so the caps show plainly whiter than the scroll's paper round them rather than as peaks
// left blank.
// On a tall, narrow window the alcove's card covers the head beam, so the swag would only ghost through the card
// behind its heading (its bulbs as specks between the words at night): there it is left out.
import { BoxGeometry, Group, OctahedronGeometry, QuadraticBezierCurve3, SphereGeometry, TubeGeometry, Vector3 } from 'three';
import { facetConeCap, rng, shell, squash } from './util.js';

// a painted snowcap's lower edge: n jagged teeth round the peak, each its own depth
function jagged(t0, amp, n, seed) {
  const r = rng(seed), ph = r(), a = [];
  for (let k = 0; k < n; k++) a.push(0.45 + r() * 0.55);
  return (psi) => {
    const x = ((psi / (Math.PI * 2) + ph) % 1 + 1) % 1 * n, k = Math.floor(x), f = x - k;
    return t0 + amp * a[k] * (1 - Math.abs(2 * f - 1));
  };
}

export function buildAlcove({ M, merge }, mats, { portrait } = {}) {
  const g = new Group();
  // snow on the painted peaks: interior.js hangs them at dy = 0.125, kz = 1.55 / 1.73 (the painting faces -x); each
  // is a four-sided ConeGeometry turned 45 degrees, its base at its centre less half its height
  const dy = 0.125, kz = 1.55 / 1.73;
  g.add(merge([
    { geo: facetConeCap(0.58, 0.72, 4, jagged(0.22, 0.17, 13, 31), { sub: 8, rows: 2, lift: 0.006 }), pos: [7.06, 1.62 + dy - 0.36, 0.16 * kz], rot: [0, Math.PI / 4, 0] },
    { geo: facetConeCap(0.34, 0.44, 4, jagged(0.24, 0.16, 11, 37), { sub: 8, rows: 2, lift: 0.006 }), pos: [7.06, 1.48 + dy - 0.22, 0.82 * kz], rot: [0, Math.PI / 4, 0] },
  ], mats.snow, 0));
  if (portrait) return g;

  // the swag: each drape a tube along its curve whose radius swells and tucks in scallops of uneven length, flattened
  // against the beam, and clumps of darker fir along its edges
  const rand = rng(5);
  const x = 6.0, y = 3.38, sag = 0.24;
  const hooks = [-1.52, 0, 1.52];
  const bough = [], tips = [], red = [], gold = [], bows = [], inks = [], bulbs = [];
  for (let i = 0; i < 2; i++) {
    const a = new Vector3(x, y, hooks[i]), b = new Vector3(x, y, hooks[i + 1]);
    const c = new Vector3(x - 0.05, y - sag * 2, (a.z + b.z) / 2);
    const curve = new QuadraticBezierCurve3(a, c, b);
    const T = 32, RS = 5, base = 0.068;
    const tube = new TubeGeometry(curve, T, base, RS, false);
    // scallops: their lengths vary, so the edge never repeats like beads
    const marks = [0];
    while (marks[marks.length - 1] < 1) marks.push(marks[marks.length - 1] + 0.07 + rand() * 0.06);
    const bump = (u) => {
      let k = 0;
      while (marks[k + 1] < u) k++;
      const f = (u - marks[k]) / (marks[k + 1] - marks[k]);
      return Math.pow(Math.sin(Math.PI * Math.min(1, f)), 0.55);
    };
    const ph = rand() * 6.28;
    const p = tube.attributes.position, ctr = new Vector3(), v = new Vector3();
    for (let r = 0; r <= T; r++) {
      const u = r / T;
      curve.getPointAt(u, ctr);
      const end = Math.min(1, Math.min(u, 1 - u) / 0.06);
      for (let j = 0; j <= RS; j++) {
        const at = r * (RS + 1) + j, th = (j / RS) * Math.PI * 2;
        v.fromBufferAttribute(p, at).sub(ctr);
        const f = (0.62 + 0.5 * bump(u) + 0.1 * Math.sin(3 * th + ph + u * 9)) * (0.75 + 0.25 * end);
        v.multiplyScalar(f);
        v.x *= 0.6;                                                   // flatter to the beam
        p.setXYZ(at, ctr.x + v.x, ctr.y + v.y, ctr.z + v.z);
      }
    }
    tube.computeVertexNormals();
    bough.push({ geo: tube });
    inks.push({ geo: shell(tube, 0.013) });
    // sprigs of darker fir all along its upper and lower edges, each flattened against the beam and laid along the
    // bough, half over its edge and overlapping the next, so its outline swells and dips from end to end. No two
    // alike (their own seeded random): spaced unevenly, each up to a quarter larger or smaller, turned up to about 20
    // degrees either way off the bough, falling to either edge at random rather than turn and turn about,
    // and about one in six pushed further out and larger, breaking the silhouette, so the edge reads as a fir bough's,
    // not a sawtooth (in strict turns at one size it read as rickrack or a zipper)
    const rs = rng(71 + i), NC = 34;
    let side = 1;
    for (let k = 0; k < NC; k++) {
      const u = 0.03 + 0.94 * Math.min(1, Math.max(0, (k + 0.5 + (rs() - 0.5) * 0.9) / NC));
      const q = curve.getPointAt(u), tg = curve.getTangentAt(u);
      if (rs() < 0.72) side = -side;
      const up = side, ang = Math.atan2(tg.y, tg.z), kick = rs() < 0.17;
      const off = (0.048 + rs() * 0.028) * (kick ? 1.4 : 1), sz = 0.039 * (0.75 + 0.5 * rs()) * (kick ? 1.2 : 1);
      const make = () => squash(new OctahedronGeometry(sz * 1.15, 0), 0.45, 0.72, 1.35);
      const pos = [q.x - 0.035, q.y + up * off * Math.cos(ang), q.z - up * off * Math.sin(ang)];
      const rot = [-ang + (rs() - 0.5) * 0.7, 0, 0];
      tips.push({ geo: make(), pos, rot });
      inks.push({ geo: shell(make(), 0.009), pos, rot });
    }
    // small baubles hanging from the bough: vermilion at the low point, gold either side, each hung so its top tucks
    // under the bough's lower edge (it hangs from it, rather than floating below it as a dot), with the same thin line
    // as the bulbs, so it reads as a ball
    [[0.5, red, 0.05], [0.24, gold, 0.042], [0.76, gold, 0.042]].forEach(([f, list, rad]) => {
      const q = curve.getPoint(f), pos = [q.x - 0.045, q.y - 0.058 - rad, q.z];
      list.push({ geo: new SphereGeometry(rad, 8, 5), pos });
      inks.push({ geo: shell(new SphereGeometry(rad, 8, 5), 0.008), pos });
    });
    // two warm bulbs on each drape, on its room side
    [0.36, 0.64].forEach((f) => {
      const q = curve.getPoint(f), pos = [q.x - 0.1, q.y + 0.02, q.z];
      bulbs.push({ geo: new SphereGeometry(0.03, 6, 4), pos });
      inks.push({ geo: shell(new SphereGeometry(0.03, 6, 4), 0.007), pos });
    });
  }
  // a small filled bow at each hook, facing the room: two loops splayed up and out, a knot, two short tails, with a
  // thin ink line round each piece
  for (const z of hooks) {
    const bx = x - 0.12, by = y - 0.01;
    const pieces = [];
    [-1, 1].forEach((sd) => {
      pieces.push({ make: () => squash(new SphereGeometry(0.04, 9, 6), 0.45, 0.75, 1.45), pos: [bx, by + 0.012, z + sd * 0.052], rot: [-sd * 0.45, 0, 0] });
      pieces.push({ make: () => new BoxGeometry(0.012, 0.085, 0.026), pos: [bx + 0.005, by - 0.05, z + sd * 0.024], rot: [-sd * 0.32, 0, 0] });
    });
    pieces.push({ make: () => new SphereGeometry(0.024, 7, 5), pos: [bx - 0.012, by + 0.004, z] });
    for (const { make, pos, rot } of pieces) {
      bows.push({ geo: make(), pos, rot });
      inks.push({ geo: shell(make(), 0.008), pos, rot });
    }
  }
  g.add(merge(bough, mats.fir, 0), merge(tips, mats.clump, 0), merge(red, mats.berry, 0), merge(gold, mats.gold, 0),
    merge(bows, mats.ribbon, 0), merge(inks, mats.ink, 0), merge(bulbs, M.lampGlow, 0));
  return g;
}
