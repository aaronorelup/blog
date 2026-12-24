// The camera rig (SPEC 4.2): the mouse orbit with its deliberate weight, and the phone framing. A section calls rig.to(),
// rig.mix() or rig.arc() every frame with the stop it wants. The rig adds the pointer, eases, and frames.
import { PerspectiveCamera, Vector3 } from 'three';
import { lerp } from '../core/clock.js';

const RAD = Math.PI / 180;
// Positions are world units. `fit` is a width that must stay in frame: on a narrow screen the camera backs off.
// `cy` is where the subject's centre sits on a phone, as a fraction of the height from the top.
export const STOPS = {
  row: { pos: [-0.5, 2.2, 31], look: [-0.5, 1.9, 0], fov: 24, fit: 24.4 },
};
// an upright phone sees the row along its length, near to far: from the front the five would be tiny over a bare floor
const UPRIGHT = { row: { pos: [-20, 8, 15], look: [-2.6, 1.5, 0], fov: 50, cy: 0.46 } };

export function createRig(ctx) {
  const camera = new PerspectiveCamera(24, 1, 0.5, 700);
  const want = { pos: new Vector3(0, 2.2, 31), look: new Vector3(0, 1.9, 0), fov: 24, fit: 0, cx: 0.5, cy: 0.5 };
  const cur = { pos: want.pos.clone(), look: want.look.clone(), fov: 24, dist: 1, cx: 0.5, cy: 0.5 };
  const off = new Vector3(), right = new Vector3(), a = new Vector3(), b = new Vector3();
  const UP = new Vector3(0, 1, 0);
  const size = { w: 1, h: 1 };
  let first = true;
  let t = 0;

  const read = (stop, out) => {
    out.pos.set(...stop.pos); out.look.set(...stop.look);
    out.fov = stop.fov || 24; out.fit = stop.fit || 0; out.cx = stop.cx ?? 0.5;
    out.cy = ctx.phone ? stop.cy ?? 0.5 : stop.cyd ?? 0.5;        // a phone moves the subject up, to leave room for the sheet. `cyd` does it on a desktop
    return out;
  };
  const A = { pos: new Vector3(), look: new Vector3() }, B = { pos: new Vector3(), look: new Vector3() };

  const rig = {
    camera, stops: ctx.phone ? UPRIGHT : STOPS, cur,
    yaw: 0.08, pitch: 0.035,                    // how far the pointer may swing it, in radians
    nudge: 0,                                   // -1..1, from the guide
    phone: ctx.phone,

    // The two stops of a world for a stack at x. On a phone the stack is centred in the top 55 percent.
    world(x, kind) {
      const open = kind === 'open';
      // a phone stands further back than the 1.45 of the first plan: the open stack and the chrome must fit in 55 percent
      if (rig.phone) return open ? { pos: [x - 0.5, 3.0, 31], look: [x, 2.7, 0], fov: 24, cy: 0.335 } : { pos: [x - 0.4, 2.3, 23.6], look: [x, 1.95, 0], fov: 24, cy: 0.335 };
      // the open stop looks a little above the stack's middle: the tabs, the top floor and what stands on it clear the chrome
      return open ? { pos: [x - 1.6, 3.2, 17.6], look: [x + 1.05, 3.0, 0], fov: 24 } : { pos: [x - 0.9, 2.4, 13.5], look: [x + 0.5, 2.2, 0], fov: 24 };
    },
    to(stop) { read(stop, want); },
    // Where the camera rests at a stop in this window, with no pointer: ink is hung by it (scene/ink.js)
    pose(stop) {
      const s = read(stop, { pos: new Vector3(), look: new Vector3() });
      if (s.fit) { off.subVectors(s.pos, s.look); const d = Math.max(off.length(), s.fit / (2 * Math.tan(s.fov * RAD / 2) * camera.aspect)); s.pos.copy(s.look).addScaledVector(off.normalize(), d); }
      return s;
    },
    // Around a middle: az degrees to the right of the front, r away, y up, looking at `look`. Two of these are joined by an arc
    orbit(az, r, y, look = [0, y, 0], more = {}) { return { pos: [look[0] + r * Math.sin(az * RAD), y, look[2] + r * Math.cos(az * RAD)], look, fov: 24, polar: [az, r], ...more }; },
    arc(from, to, e) {
      if (!from.polar || !to.polar) { rig.mix(from, to, e); return; }
      const m = (p, q) => lerp(p, q, e), look = from.look.map((v, k) => m(v, to.look[k]));
      rig.mix(from, to, e);
      const az = m(from.polar[0], to.polar[0]) * RAD, r = m(from.polar[1], to.polar[1]);
      want.pos.set(look[0] + r * Math.sin(az), m(from.pos[1], to.pos[1]), look[2] + r * Math.cos(az));
    },
    // Between two stops. `e` is already eased by the caller (easeIO for a scrubbed move).
    mix(from, to, e) {
      read(from, A); read(to, B);
      want.pos.lerpVectors(A.pos, B.pos, e); want.look.lerpVectors(A.look, B.look, e);
      want.fov = lerp(A.fov, B.fov, e); want.fit = lerp(A.fit, B.fit, e); want.cx = lerp(A.cx, B.cx, e); want.cy = lerp(A.cy, B.cy, e);
    },
    reset() { rig.yaw = 0.08; rig.pitch = 0.035; },
    // Jump to the wanted pose with no easing (first frame, reduced motion, a cut).
    cut() { first = true; },
    resize(w, h) { size.w = w; size.h = h; camera.aspect = w / h; },

    update(dt, input) {
      t += dt;
      const p = a.copy(want.pos), l = b.copy(want.look);
      let fov = want.fov;
      // a width that must stay in frame decides the distance on a narrow screen
      off.subVectors(p, l);
      let dist = off.length();
      if (want.fit) dist = Math.max(dist, want.fit / (2 * Math.tan(fov * RAD / 2) * camera.aspect));
      off.normalize();
      // the pointer orbits the camera around what it looks at. Touch and idle get a slow sway instead
      const quiet = ctx.reduced ? 0 : 1;
      const yaw = (input.touch ? Math.sin(t * 0.44) * 0.012 : input.x * rig.yaw + Math.sin(t * 0.44) * 0.008) * quiet;
      const pitch = (input.touch ? 0 : -input.y * rig.pitch) * quiet;
      if (off.y < 0.995) {
        off.applyAxisAngle(UP, yaw);
        right.crossVectors(UP, off).normalize();
        off.applyAxisAngle(right, -pitch);
      }
      p.copy(l).addScaledVector(off, dist);
      // a push against the end of a stop's scroll is felt: the camera gives a little and comes back
      if (rig.nudge) { p.y -= rig.nudge * dist * 0.02; l.y -= rig.nudge * dist * 0.014; }

      const k = first || ctx.reduced ? 1 : 1 - Math.exp(-9 * dt);
      first = false;
      cur.pos.lerp(p, k); cur.look.lerp(l, k);
      cur.fov += (fov - cur.fov) * k; cur.cx += (want.cx - cur.cx) * k; cur.cy += (want.cy - cur.cy) * k;
      camera.position.copy(cur.pos);
      camera.up.set(0, 1, 0);
      if (Math.abs(cur.pos.x - cur.look.x) + Math.abs(cur.pos.z - cur.look.z) < 1.2) camera.up.set(0, 0, -1);   // looking straight down
      camera.lookAt(cur.look);
      camera.fov = cur.fov;
      if (Math.abs(cur.cx - 0.5) + Math.abs(cur.cy - 0.5) > 0.002) camera.setViewOffset(size.w, size.h, (0.5 - cur.cx) * size.w, (0.5 - cur.cy) * size.h, size.w, size.h);
      else if (camera.view && camera.view.enabled) camera.clearViewOffset();
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      cur.dist = cur.pos.distanceTo(cur.look);
    },
  };
  return rig;
}
