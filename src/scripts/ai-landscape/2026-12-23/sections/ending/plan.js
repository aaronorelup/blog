// The measures of the last scene and its two places: at the low table, where the camera leans to whoever has stepped
// forward, and back at the door, where the page began (sections/opening.js).
import { Vector3 } from 'three';
import { clamp01, lerp } from '../../core/clock.js';

// the table: its ends, its top, its back and front edge. FACE is the panel under its top. The five sit behind it at SEAT
export const T = { x: 7.5, top: 1.5, back: 7.7, front: 9.6 }, FACE = T.front - 0.14, SEAT = 6.95;
export const seatAt = (i) => (i - 2) * 2.78;

// each guest: how large it is at the table (k), how high it sits, where its foot and its middle are in its picture, the
// colour of its scroll and of its cup, and where the cup stands: by day in the gap to its left, in the evening before the
// gap beside its stack (a place in the row, brought forward to the table as that camera sees it)
export const GUEST = {
  anthropic: { k: 1.95, y: 1.08, pivot: [0.42, 0.885], tone: ['#C9613F'], cup: '#C4664A', at: [-6.79, -6.3] },
  openai: { k: 1.9, y: 0.86, pivot: [0.5, 0.975], tone: ['#C08A1E'], cup: '#EFE4CB', at: [-4.15, -2.1] },
  google: { k: 2.05, y: 1.02, pivot: [0.5, 0.97], tone: ['#D55F74', '#E0B027', '#29A07A', '#378AFF'], cup: '#7DAE97', at: [-1.51, 2.1] },
  meta: { k: 1.95, y: 0.88, dx: 0.12, pivot: [0.5, 0.965], tone: ['#2B67BF'], cup: '#6C8DC4', at: [1.19, 6.3] },
  xai: { k: 1.72, y: 0.98, dx: 0.28, tone: ['#2A2623'], cup: '#5B5450', at: [3.9, 9.95] },
};

// the scroll under a guest: how wide it is, where it starts on the table, how long it lies there and how far it hangs
export const ROLL = { w: 3.1, z: 8.3, lie: T.front + 0.02 - 8.3, hang: T.top - 0.1 }, LONG = ROLL.lie + ROLL.hang;
export const GOLD = '#E9B65C', INK = '#1B1713', RED = '#B4532A';

// the same chance every time
export const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

export function createViews(ctx) {
  const { phone, rig } = ctx, shape = () => window.innerWidth / window.innerHeight;
  const lean = { x: 0, k: 0 };
  const stop = { pos: [0, 0, 0], look: [0, 0, 0], fov: 24, fit: 0, cx: 0.5, cyd: 0.5, cy: 0.36, polar: [0, 0] };
  let wide = 0, high = 0, stale = 0;

  const views = {
    lean, shape,
    live: false,          // the camera leans only while it is being moved: words are hung by the place at rest
    tight: 0,             // 1 on an upright tablet, where the camera goes from one guest to the next, closer
    tall: false,          // an upright window
    tablet: false,        // a phone's page, but wide: its words are larger and stand higher (12-ending.astro)
    // the place at the table (one object, written afresh)
    table() {
      const x = views.live ? lean.x : 0, k = views.live ? lean.k : 0;
      const az = phone ? -9 : -9.6 + x * 0.95, r = phone ? 23 : 23.4 - 0.9 * k, y = phone ? 4.2 : 4.7 - 0.3 * k;
      const lx = phone ? x * 0.985 + 0.2 : 0.1 + x * (0.09 + 0.84 * views.tight * k), ly = phone ? 1.95 : 2.42, lz = phone ? 7 : 5;
      const a = (az * Math.PI) / 180;
      stop.look[0] = lx; stop.look[1] = ly; stop.look[2] = lz;
      stop.pos[0] = lx + r * Math.sin(a); stop.pos[1] = y; stop.pos[2] = lz + r * Math.cos(a);
      stop.fit = phone ? 0 : ((20.8 * r) / 23.4) * (1 - 0.5 * views.tight * k);
      stop.cy = views.tablet ? 0.46 : 0.36; stop.cyd = views.tall ? 0.58 : 0.5;
      stop.polar[0] = az; stop.polar[1] = r;
      return stop;
    },
    // the door, as an orbit. In a narrower window it stands back until both lanterns are in the picture (measure)
    door: phone
      ? { pos: [-0.6, 4.4, 33], look: [-0.1, 2.0, 0], fov: 24, fit: 22.6, cy: 0.42, polar: [-0.87, 33] }
      : { pos: [-3.2, 4.1, 33], look: [-0.9, 3.55, 0], fov: 24, fit: 25.5, polar: [-3.99, 33.08] },
    // how far in from the left the title at the table starts
    titleX: () => lerp(0.165, 0.085, clamp01((2.05 - shape()) / 0.45)) - 0.03 * clamp01(views.tight * 5),
    // read the window. True once a new one has come to rest: words are drawn again then, not at every step of its edge (as in scene/ink.js)
    // (or at once: a section that has just been entered)
    measure(atOnce) {
      if (wide !== window.innerWidth || high !== window.innerHeight) {
        stale = atOnce ? -1e9 : performance.now();
        wide = window.innerWidth; high = window.innerHeight;
        read();
        if (!phone) views.door.fit = lerp(25.5, 29.6, clamp01((shape() - 1) / 0.6));
      }
      if (!stale || performance.now() - stale < 100) return false;
      stale = 0;
      return true;
    },
    // a point of the window at a stop, `depth` in front of its camera
    inWindow(at, x, y, depth, out) {
      const p = rig.pose(at), a = new Vector3().subVectors(p.look, p.pos).normalize();
      const r = new Vector3().crossVectors(a, new Vector3(0, 1, 0)).normalize(), u = new Vector3().crossVectors(r, a);
      const H = 2 * depth * Math.tan((12 * Math.PI) / 180);
      return out.copy(p.pos).addScaledVector(a, depth).addScaledVector(r, (x - p.cx) * H * ctx.camera.aspect).addScaledVector(u, (p.cy - y) * H);
    },
    // how far front the floor is where the camera at the door sees it, `y` down the window
    floorAt(y) {
      const p = rig.pose(views.door), away = Math.hypot(p.pos.x - p.look.x, p.pos.z - p.look.z);
      const down = Math.atan2(p.pos.y - p.look.y, away) + Math.atan((y - p.cy) * 2 * Math.tan((12 * Math.PI) / 180));
      return p.pos.z - p.pos.y / Math.tan(Math.max(0.02, down));
    },
  };
  function read() {
    views.tight = clamp01((1.5 - shape()) / 0.7); views.tall = phone || shape() <= 1; views.tablet = phone && window.innerWidth >= 600;
  }
  read();
  return views;
}
