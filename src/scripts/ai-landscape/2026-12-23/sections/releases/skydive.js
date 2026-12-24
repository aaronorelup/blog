// Skydive: a mouse pointer under a paper parachute. It comes down among the strips of the second stop and clicks them for
// you, one after the other, and waits beside the one it opened. While you touch something yourself it keeps out of your way.
import { BufferGeometry, Color, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, Mesh, Shape, Vector3 } from 'three';
import { clamp01, damp, easeOut, lerp, smooth } from '../../core/clock.js';
import { shaped, TAN } from './grove.js';
import { WASHI } from './paper.js';
import { chuteFrag, chuteVert, TALL, tickFrag, tickVert } from './shaders.js';

export const GORES = 8;                                // the panels of the cloth, and its cords
// In heights of the window: its cloth, how high that hangs over the pointer, how tall it is
const CLOTH = 0.06, RIG = 0.1, DOME = 0.047, LOW = 1.36, FAR = 11.5;
const TAU = 2 * Math.PI, CREAM = new Color('#FFF6E2'), RED = new Color('#CC4527'), DARK = new Color('#1C120D');

// the cloth: gores of cream and red, each a little rounder than the next cord
function cloth() {
  const P = [], U = [], K = [], I = [], A1 = 8, T1 = 10;
  for (let g = 0; g < GORES; g++) {
    const at = P.length / 3, c = g % 2 ? RED : CREAM;
    for (let i = 0; i <= T1; i++) for (let k = 0; k <= A1; k++) {
      const w = (i / T1) * LOW, belly = Math.sin((Math.PI * k) / A1), az = ((g + k / A1) / GORES) * TAU;
      const rad = (CLOTH * Math.sin(w) * (1 + 0.07 * belly * (i / T1))) / Math.sin(LOW);
      const y = DOME * ((Math.cos(w) - Math.cos(LOW)) / (1 - Math.cos(LOW)) + 0.17 * belly * Math.pow(i / T1, 5));
      P.push(rad * Math.cos(az), y, rad * Math.sin(az)); U.push(k / A1, i / T1); K.push(c.r, c.g, c.b);
      if (i && k) { const b = at + i * (A1 + 1) + k; I.push(b, b - 1, b - A1 - 2, b, b - A1 - 2, b - A1 - 1); }
    }
  }
  const g = shaped(new BufferGeometry(), { position: [P, 3], uv: [U, 2], aCol: [K, 3] }, I); g.computeVertexNormals();
  return g;
}
// the pointer: dark card, on a wider piece of cream card. Its tip is where the cords meet
function pointer() {
  const k = 0.00155, shape = new Shape();
  shape.moveTo(0, 0); for (const [x, y] of [[0, 44], [11, 34], [18, 50], [27, 46], [20, 31], [34, 30]]) shape.lineTo(x * k, -y * k);
  shape.closePath();
  const rim = { depth: 3 * k, bevelEnabled: true, bevelSize: 4.2 * k, bevelThickness: 1.4 * k, bevelSegments: 2 };
  return [[CREAM, rim, -1.5 * k], [DARK, { depth: 8 * k, bevelEnabled: false }, -4 * k]].map(([c, options, z]) => {
    const g = new ExtrudeGeometry(shape, options), n = g.attributes.position.count, tint = new Float32Array(n * 3), uv = g.attributes.uv;
    for (let i = 0; i < n; i++) { tint.set([c.r, c.g, c.b], i * 3); uv.setXY(i, 0.5, -1); }
    g.setAttribute('aCol', new Float32BufferAttribute(tint, 3));
    return [g, z];
  });
}
// the click: short strokes round the tip
function strokes() {
  const P = [], I = [];
  for (let n = 0; n < 9; n++) {
    const a = (n / 9) * 6.2832 + 0.35, c = Math.cos(a), s = Math.sin(a), b = n * 4;
    for (const [rad, w] of [[0.62, -1], [0.62, 1], [1, 1], [1, -1]]) P.push(c * rad - s * w * 0.045, s * rad + c * w * 0.045, 0);
    I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  return shaped(new BufferGeometry(), { position: [P, 3] }, I);
}

// low(): the window is too narrow for words beside the last strip, so they stand under it. edge(): how far right an open strip may reach
export function createSkydive(ctx, { root, paints, cords, low, edge }) {
  const { rig, phone, camera } = ctx, still = ctx.reduced;
  // [x, y] of the window: where it waits, and where it comes down first
  const HOME = phone ? [0.87, 0.74] : [0.815, 0.8], COME = phone ? [0.8, 0.7] : [0.462, 0.7], size = phone ? 0.74 : 1;
  const mat = paints.make(chuteVert, chuteFrag, {}, { side: DoubleSide });
  const group = new Group(), sail = new Group(), arrow = new Group(), dome = new Mesh(cloth(), mat);
  group.visible = false; root.add(group); group.add(sail, arrow);
  dome.position.y = RIG; dome.frustumCulled = false; sail.add(dome);
  for (const [g, z] of pointer()) { const m = new Mesh(g, mat); m.position.z = z; m.frustumCulled = false; arrow.add(m); }
  const ink = { uInk: { value: new Color() }, uA: { value: 0 } };
  const tick = new Mesh(strokes(), paints.make(tickVert, tickFrag, ink, { transparent: true, depthTest: false, depthWrite: false }));
  tick.renderOrder = 30; tick.frustumCulled = false; tick.visible = false; root.add(tick);

  // where it is in the window and how far away, how fast it goes, and how long ago it clicked (press)
  const c = { x: 0, y: -1, d: FAR, vx: 0, vy: 0, lean: 0, spin: 0, press: 9, down: false };
  const want = { x: 0, y: 0, d: FAR }, v = new Vector3(), a = new Vector3(), b = new Vector3();
  // from shares of the window, d away, to the world
  const spotAt = (x, y, d, out) => out.set((x - rig.cur.cx) * 2 * TAN * camera.aspect * d, (rig.cur.cy - y) * 2 * TAN * d, -d).applyMatrix4(camera.matrixWorld);
  const within = (x, k) => Math.max(-k, Math.min(k, x));

  // where it wants to be. to: the strip it is after. open: that strip is turned round. early: it has not clicked anything yet
  function aim(on, to, open, early) {
    const bob = 0.012 * Math.sin(ctx.time * 0.9);
    want.x = HOME[0]; want.y = (!phone && low() ? 0.47 : HOME[1]) + (still ? 0 : bob); want.d = FAR;
    if (!on) { want.x = c.x + 0.02; want.y = -0.4; return; }
    if (still) return;
    if (!c.down) { want.x = COME[0]; want.y = COME[1]; if (c.y > COME[1] - 0.1) c.down = true; return; }
    if (!to) { if (early) { want.x = COME[0]; want.y = COME[1] + bob; } return; }
    if (!open) {
      // onto the strip, under its name, so the name stays in sight
      v.copy(to.live).project(camera); const h = to.h / (2 * TAN * camera.position.distanceTo(to.live));
      want.x = 0.5 + v.x / 2 + (0.2 * h) / TALL / camera.aspect; want.y = 0.5 - v.y / 2 + Math.max(0.29 * h, 0.13 * size);
    } else if (to.near > 0.12) {
      want.x = to.edge + (phone ? -0.005 : 0.014); want.y = phone ? 0.685 : 0.8; want.d = Math.min(FAR, to.close - 0.25);
      if (phone) want.x = Math.min(0.9, want.x); else if (low()) want.x = Math.min(edge() - 0.015, want.x);
    } else { want.x = c.x; want.y = c.y; }
  }
  // it falls slowly: it has a parachute
  function glide(dt, wind) {
    const step = Math.min(dt, 0.033), w = 4.3;
    c.vx = within(c.vx + (w * w * (want.x - c.x) - 1.75 * w * c.vx) * step, 0.7);
    c.vy = Math.max(-0.8, Math.min(c.down ? 0.8 : 0.42, c.vy + (w * w * (want.y - c.y) - 1.75 * w * c.vy) * step));
    c.x += c.vx * step; c.y += c.vy * step; c.d = damp(c.d, want.d, 5, dt); c.press += dt;
    c.lean = damp(c.lean, within(c.vx * 1.15, 0.5) + wind * 0.09 + 0.05 * Math.sin(ctx.time * 1.1), 5, dt); c.spin += dt * (0.22 + 0.9 * Math.abs(c.vx));
  }
  function draw() {
    const s = 2 * TAN * c.d * size, push = c.press < 0.34 ? Math.sin((c.press / 0.34) * Math.PI) : 0, k = clamp01((c.press - 0.08) / 0.5);
    group.visible = true; spotAt(c.x, c.y, c.d, group.position); group.quaternion.copy(camera.quaternion); group.scale.setScalar(s);
    sail.rotation.set(0.2, 0, -c.lean - 0.06); dome.rotation.y = c.spin;
    arrow.rotation.set(0, still ? 0 : 0.16 * Math.sin(ctx.time * 0.8), c.lean * 0.45); arrow.scale.setScalar(1 - 0.2 * push);
    tick.visible = c.press > 0.08 && k < 1;
    if (tick.visible) { tick.scale.setScalar(s * lerp(0.012, 0.05, easeOut(k))); ink.uA.value = 1 - smooth((k - 0.45) / 0.55); }
    // its cords, from the hem of the cloth to the tip
    group.updateMatrixWorld();
    a.set(0, 0, 0).applyMatrix4(group.matrixWorld);
    for (let n = 0; n < GORES; n++) {
      const az = (n / GORES) * TAU;
      cords.rope(a, b.set(CLOTH * Math.cos(az), 0, CLOTH * Math.sin(az)).applyMatrix4(dome.matrixWorld), 0.0009 * s);
    }
  }
  const hide = () => { group.visible = tick.visible = false; c.down = false; };

  return {
    click(p) {
      c.press = 0; p.vz -= 0.5;
      ink.uInk.value.set(WASHI[p.co][2]); spotAt(c.x, c.y, c.d - 0.05, tick.position); tick.quaternion.copy(camera.quaternion);
    },
    update(dt, wind, on, to, open, early) {
      if (!on && (still || c.y < -0.24)) { hide(); c.x = COME[0]; c.y = -0.28; c.vx = c.vy = 0; c.press = 9; return; }
      aim(on, to, open, early);
      if (still) { c.x = want.x; c.y = want.y; c.d = want.d; } else glide(dt, wind);
      draw();
    },
    leave() { hide(); c.y = -1; },
    dispose() { dome.geometry.dispose(); tick.geometry.dispose(); for (const m of arrow.children) m.geometry.dispose(); },
  };
}
