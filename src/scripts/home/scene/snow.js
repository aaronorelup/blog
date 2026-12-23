// The falling snow, in place of the petals: round flakes, each a little quad turned to face the camera
// (shaders/flakes.glsl), placed here every frame. The disc is only an alpha mask with a soft edge, a third of its radius, so a near flake reads as a soft, slightly out-of-focus flake rather than a crisp dot,
// and its rim is never darker than what is behind it. Depth comes from size and pace: most flakes small, a few larger,
// nearer ones bigger on screen; a flake that comes near a camera is held to about 14 px on a 910 px tall window (the
// cap scales with the window's shorter side and the lens), and none is drawn under 4.5 px, by day or night (smaller,
// they read in a still as dust on the screen). At night, while the camera is out in the garden, the flakes its lens
// sees at no more than about 6 px (the sky behind the house, and the strip of it over a phone's card, are mostly
// these) leave the sky for columns of their own in front of the house (on a phone, half of them, in the strip of lawn
// under the card; the rest go): a field of the smallest pale points evenly spread on the navy sky read in a still as
// stars, so at night the sky keeps only its larger flakes and the snow falls past the lawn, the trees and the house
// (on a wide window as many flakes as by day). Every column falls at a pace set by how near it comes to the stops'
// cameras, so a near flake drifts down at about 40 px/s and a far one at about 20. A slow sway on top, gentler near the camera. Kept outdoors: over the house a flake falls only to the roof, so
// none drifts through the ceiling; none fall in the camera's lane up the path, none in a column that passes within a
// few metres of a camera, and fewer in the columns behind the garden card.
// Nothing is ever seen through a card: every frame each flake is placed on the screen, and as it comes near the card
// of the stop the visitor is at (or the day/night switch, or the panel open over the garden) it shrinks to nothing
// before it reaches the edge, so it slips behind the card's glass rather than showing through it as a grey speck
// behind the text, and none straddles an edge. The cards' places are measured once per stop and window size. On a
// tall, narrow window (a phone) the garden card covers all but a strip of sky above it and a strip of lawn below: the
// flakes there are fewer, most of them small, the sky's columns falling only as far as the card's top edge and the
// lawn's starting just behind its bottom edge, so a little snow comes out from under the card and falls past the
// snowman. White by day, a moonlit #9197C2 at night ('flake', palette.js): the same snow as the cards' caps, a step
// over the snow lying in the garden. The quality tier sets how many fall (set); with reduced motion none do, and the
// scene then draws only when the camera moves, as with the petals.
import { layout } from './gl.js';
import { lookAt, multiply, perspective } from './math.js';

// mulberry32: the same snow every visit, so the pictures can be judged
function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// where a camera puts a point on its window: [x, y] from -1 to 1, and whether it is in front
const V = new Float32Array(16), P = new Float32Array(16);
function lens(cam, out = new Float32Array(16)) {
  return multiply(out, perspective(P, cam.fov, cam.aspect, 0.1, 400), lookAt(V, cam.position, cam.target));
}
const spot = [0, 0, 0];
function project(m, x, y, z) {
  const w = m[3] * x + m[7] * y + m[11] * z + m[15];
  spot[0] = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w; spot[1] = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w; spot[2] = w;
  return spot;
}

const TOP = 12;
const CAP = 14 / 910;          // the largest flake, as a share of the window's height
const LEAST = 4.5 / 14;        // the smallest a flake is drawn, against CAP (4.5 px on a 910 px window), by day
const LEAST_NIGHT = 4.5 / 14;  // and at night (4.5 px), when most of the flakes held to it go
const DISC = 0.92;             // the disc's share of its quad (shaders/flakes.glsl draws it, its soft edge a third of its radius)
// the roof's height at (x, z): eaves at 3.9 on the rectangle |x| <= 8, |z| <= 6.8, the ridge at 7.0 (scripts/tools/tea-house/house.js)
const roofY = (x, z) => 3.9 + 3.1 * Math.min(1, (6.8 - Math.abs(z)) / 6.8, (8 - Math.abs(x)) / 6.8);
// the stops' cameras on the ground plane (waypoints.js), with the way each looks: the garden (and the phone's
// garden) look up the path toward -z, the gate looks out toward +z, the rooms look out of their windows
const CAMS = [[0, 19, -1], [0, 21, -1], [0.6, -1.2, 1], [-1.4, 2.4, 0], [-2.43, 1.93, 0], [1.1, 1.4, 0]];

// On a tall window: the height at which each column in front of the garden's portrait lens passes behind an edge of
// the garden card (waypoints.js garden.portrait; the card measured where it stands, or its usual place on a
// phone), 'top' or 'bottom'. null: not in front of it.
function cardEdge(s, which) {
  const m = lens({ fov: 60, aspect: innerWidth / innerHeight, position: [0, 3.4, 21], target: [0, 2.8, 3] });
  let top = 0.16, bottom = 0.775;
  try {
    const r = s.cards?.[0]?.el.querySelector('.home-card')?.getBoundingClientRect();
    if (r && r.height > 0 && r.top / innerHeight > 0.02 && r.bottom / innerHeight < 0.98) {
      top = r.top / innerHeight; bottom = r.bottom / innerHeight;
    }
  } catch { /* the usual place */ }
  const want = which === 'top' ? 1 - 2 * (top + 0.02) : 1 - 2 * (bottom - 0.02);
  return (x, z) => {
    if (project(m, x, 6, z)[2] < 0.1 || Math.abs(spot[0]) > 1.15) return null;
    let lo = -2, hi = 40;
    for (let k = 0; k < 28; k++) {
      const mid = (lo + hi) / 2;
      if (project(m, x, mid, z)[1] < want) lo = mid; else hi = mid;
    }
    return lo;
  };
}

// how near this column of air comes to any stop's camera that looks its way (on the ground plane)
function nearest(x, z) {
  let d = Infinity;
  for (const [cx, cz, look] of CAMS) {
    if (look && (z - cz) * look < 0.5) continue;           // behind that camera
    d = Math.min(d, Math.hypot(x - cx, z - cz));
  }
  return d;
}

export function buildSnow(s) {
  const narrow = innerWidth < 640, max = s.petalMax = narrow ? 96 : 300;
  const tall = innerWidth / innerHeight < 0.9;
  const skyEdge = tall ? cardEdge(s, 'top') : null, lawnEdge = tall ? cardEdge(s, 'bottom') : null;
  const { gl } = s.view, data = new Float32Array(max * 4);      // where each flake is and its width; none until update places it
  s.view.snow = { data, ...layout(gl, data, 16, [[0, 4, gl.FLOAT, false, 0]], { every: 1, usage: gl.DYNAMIC_DRAW }) };
  const r = rng(7), rn = rng(8);        // rn: the night columns' own random, so the day's flakes keep their places
  s.petalSeeds = [];
  // the garden's lens (waypoints.js garden, or its portrait), and the night's floor per metre from it
  const gardenCam = tall ? [0, 3.4, 21] : [0, 3.1, 19];
  const gT = Math.tan(((tall ? 60 : 46) * Math.PI) / 360);
  const gardenFloor = (2 * gT * CAP * Math.min(1, innerWidth / innerHeight) / DISC) * LEAST_NIGHT;
  for (let i = 0; i < max; i++) {
    let x, z, near, floor = null, top = TOP;
    const lawn = narrow && i % 5 === 2;
    for (;;) {
      floor = null; top = TOP;
      x = -20 + r() * 40; z = -16 + r() * 33;
      // a quarter of them in a band just outside the walls, so every window of the house has snow going past it
      if (i % 4 === 0 && !lawn) do { x = -13 + r() * 26; z = -11 + r() * 22; } while (Math.abs(x) < 8.7 && Math.abs(z) < 7.5);
      // a phone's tall, narrow garden view sees only a sliver of the garden: two in five fall in front of its lens,
      // where their fall shows in the strip of sky above its card, and one in five in the near lawn under it
      else if (narrow && i % 5 < 2) { z = 6 + r() * 6.5; x = (r() * 2 - 1) * 0.3 * (21 - z); }
      else if (lawn) { z = 12.6 + r() * 2.3; x = (r() * 2 - 1) * 0.28 * (21 - z); }
      // on a wide window a third fall in the front garden, between the garden's lens and the house: the near and
      // middle distance, where size and pace give the snow its depth
      else if (!narrow && i % 3 === 1) { x = -13 + r() * 26; z = 7.8 + r() * 10; }
      if (Math.abs(x) < 0.45 && z > 7.5) continue;           // the camera's own lane up the path
      near = nearest(x, z);
      if (near < 4) continue;                                // a column that would brush a camera
      // the columns that pass behind the garden card on a wide window: one in three kept (the rest would spend
      // their whole fall hidden behind it)
      if (!narrow && z < 18 && Math.abs(x) < 0.28 * (19 - z) && r() > 0.33) continue;
      // a tall window: a column of the sky strip falls only a little past the card's top edge, one of the lawn
      // strip starts a little behind its bottom edge; one whose fall would all be hidden is not kept
      if (lawn) {
        const e = lawnEdge?.(x, z);
        if (e == null || e < 0.4) continue;
        top = e + 0.35;
      } else if (skyEdge) {
        const e = skyEdge(x, z);
        if (e !== null && e > TOP - 1.2) continue;
        if (e !== null) floor = e - 0.3;
      }
      break;
    }
    // over the house (and its eaves, with room for the sway) a flake falls only as far as the roof
    const over = Math.abs(x) < 8.7 && Math.abs(z) < 7.5;
    floor = Math.max(floor ?? -0.05, over ? roofY(Math.min(Math.abs(x), 8), Math.min(Math.abs(z), 6.8)) + 0.35 : -0.05);
    // pace: about 40 px/s on screen where the column comes nearest a camera (6 m or less), easing to 20 px/s at 25 m,
    // at the garden's lens (1072 px focal length on a 910 px window); the lawn strip's near flakes a little slower
    const px = 40 - 20 * Math.min(1, Math.max(0, (near - 6) / 19));
    const big = r(), y0 = r() * 40;
    // most small, a few large (m); on a phone most of them at the smallest size, a few near ones larger
    const size = narrow ? 0.05 + 0.13 * big ** 4 + r() * 0.01 : 0.075 + 0.12 * big * big * big + r() * 0.015;
    // far: seen from the garden's lens (where the sky shows most) half way up its fall, it would be drawn no larger
    // than a little over the night's floor (a small pale point), decided once so none pops in or out as it falls
    // (on a phone, whose flakes are all drawn small, the smaller half of them). At night, while the camera is out in
    // the garden, these leave the sky (update): each has a second column of its own in front of the house (on a
    // phone, one in two of them, in the strip of lawn under the card; the rest go), where it falls past the lawn, the
    // trees and the house as a soft flake, so the night keeps its snow but the sky over the roof keeps only the larger
    // flakes (its small pale points read in a still as a field of stars)
    // (on a phone the strip of sky over its card, whose flakes are all drawn small, keeps only the few largest)
    const strip = narrow && i % 4 !== 0 && i % 5 < 2;
    const far = size < 1.3 * gardenFloor * Math.hypot(x, (floor + top) / 2 - gardenCam[1], z - gardenCam[2])
      || (tall && size < 0.058) || (strip && size < 0.1);
    let night = null;
    if (far && (!tall || i % 2 === 0)) {
      for (let k = 0; k < 60 && !night; k++) {
        let nx, nz, ntop = TOP;
        if (tall) {
          // (none right of x 0.5: there the mound on the right, nearer the lens, hides all of the fall but a thin
          // band under the card, where the flakes read in a still as a row of dots)
          nz = 12.6 + rn() * 2.3; nx = (rn() * 2 - 1) * 0.28 * (21 - nz);
          const e = lawnEdge?.(nx, nz);
          if (e == null || e < 0.4 || nx > 0.5) continue;
          ntop = e + 0.35;
        } else {
          nx = -12 + rn() * 24; nz = 8 + rn() * 9.5;
          if (Math.abs(nx) < 0.45 || (nz < 18 && Math.abs(nx) < 0.28 * (19 - nz))) continue;   // the lane, the card
        }
        const nn = nearest(nx, nz);
        if (nn < 4) continue;
        const npx = 40 - 20 * Math.min(1, Math.max(0, (nn - 6) / 19));
        night = { x: nx, z: nz, floor: -0.05, range: ntop + 0.05,
          fall: Math.min(tall ? 0.32 : 0.5, (npx * nn) / 1072) * (0.8 + 0.2 * rn()) };
      }
    }
    s.petalSeeds.push({
      x, z, floor, range: top - floor, far, night,
      y: y0,
      size,
      fall: Math.min(lawn ? 0.32 : 0.5, (px * near) / 1072) * (0.8 + 0.2 * r()),
      sway: Math.min(0.32, 0.03 + 0.028 * near) * (0.6 + 0.4 * r()),
      phase: r() * 6.28, freq: 0.25 + r() * 0.25, drift: r() * 6.28,
    });
  }
}

// The rectangles no flake may show through, in CSS px: the card of the stop the visitor is at (or flying to) while it
// shows, the day/night switch, and the panel (#panel-card, the .ov-card) while it is open over the garden. The stop
// cards are measured at rest and kept per stop until the window changes size.
function masks(s) {
  const W = innerWidth, H = innerHeight;
  const m = s.snowMask || (s.snowMask = { w: 0, h: 0, cards: [], toggle: undefined });
  if (m.w !== W || m.h !== H) { m.w = W; m.h = H; m.cards = []; m.toggle = undefined; }
  const out = [];
  const i = s.stopIdx ?? 0, sec = s.cards?.[i]?.el;
  if (sec && !(parseFloat(sec._o) <= 0.05)) {
    let r = m.cards[i];
    if (!r) {
      const b = sec.querySelector('.home-card')?.getBoundingClientRect();
      if (b && b.width > 0) {
        r = { l: b.left, t: b.top, r: b.right, b: b.bottom };
        if (sec._o === '1.000' && !sec._s) m.cards[i] = r;      // at rest: keep it
      }
    }
    if (r) out.push(r);
  }
  if (m.toggle === undefined) {
    const b = document.querySelector('.mode-toggle')?.getBoundingClientRect();
    m.toggle = b && b.width > 0 ? { l: b.left, t: b.top, r: b.right, b: b.bottom } : null;
  }
  if (m.toggle) out.push(m.toggle);
  // the panel open over the garden (the ledger, a post): measured every frame while it is up, as it grows open and
  // shrinks closed, and dropped when it has gone
  if (s.panelUp) {
    const b = document.getElementById('panel-card')?.getBoundingClientRect();
    if (b && b.width > 0) out.push({ l: b.left, t: b.top, r: b.right, b: b.bottom });
  }
  return out;
}

export function updateSnow(s, time) {
  const { gl, snow } = s.view, cam = s.camera;
  // the most a flake may measure at distance 1 m, from the lens: CAP of the window's shorter side, whatever its size
  const tanH = Math.tan((cam.fov * Math.PI) / 360);
  const m = Math.min(1, Math.max(0, s.mix || 0));       // 0 by day, 1 at night (view.js paint)
  const k = (2 * tanH * CAP * Math.min(1, cam.aspect)) / DISC, least = k * (LEAST + (LEAST_NIGHT - LEAST) * m);
  const [cx, cy, cz] = cam.position;
  // how far out in the garden the camera is (1 at the garden's stop, z 19 or a phone's 21; 0 from the threshold, 8.6,
  // in): the far flakes move to their night columns only there, so the windows of the house keep theirs at night
  const q = m * Math.min(1, Math.max(0, (cz - 10) / 5));
  const W = innerWidth, H = innerHeight, rects = s.motion === 'exit' ? [] : masks(s);
  const pxPerM = (DISC * H) / (4 * tanH);              // a flake's on-screen radius per metre of size, at 1 m
  const seen = rects.length ? lens(cam) : null;
  const n = s.petalCount ?? s.petalSeeds.length;
  for (let i = 0; i < n; i++) {
    const p = s.petalSeeds[i];
    // a far flake in the garden at night: shrinks to nothing in its own column as the night comes on, then grows in
    // its night column (or, with none, stays gone), so it never slides across or pops
    let col = p, g = 1;
    if (p.far && q > 0) {
      if (q < 0.5) g = 1 - 2 * q;
      else if (p.night) { col = p.night; g = 2 * q - 1; }
      else g = 0;
    }
    const y = col.floor + col.range - ((p.y + time * col.fall) % col.range);
    // a slow wander and a gentle sway on top of it: no two flakes keep step
    const sx = Math.sin(time * p.freq + p.phase) * p.sway + Math.sin(time * 0.11 + p.drift) * p.sway * 0.6;
    const sz = Math.cos(time * p.freq * 0.8 + p.phase) * p.sway * 0.5;
    const x = col.x + sx, z = col.z + sz;
    const dist = Math.hypot(x - cx, y - cy, z - cz);
    const own = Math.min(p.size, k * dist);
    let size = Math.max(least * dist, own);
    size *= g;
    if (rects.length) {
      if (project(seen, x, y, z)[2] > 0.1) {
        const px = ((spot[0] + 1) / 2) * W, py = ((1 - spot[1]) / 2) * H, rad = (size * pxPerM) / dist;
        for (const q of rects) {
          // how far the flake's centre is outside the card (a little margin round it, more above for its snow cap)
          const dx = Math.max(q.l - 6 - px, 0, px - q.r - 6), dy = Math.max(q.t - 12 - py, 0, py - q.b - 6);
          const g = Math.min(1, Math.hypot(dx, dy) / (rad + 6));
          if (g < 1) size *= g;
        }
      }
    }
    snow.data[i * 4] = x; snow.data[i * 4 + 1] = y; snow.data[i * 4 + 2] = z; snow.data[i * 4 + 3] = size;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, snow.buffer);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, snow.data, 0, n * 4);
}
