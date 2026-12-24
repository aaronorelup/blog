// The strips: every release a piece of washi on a gold cord. They drop on their cord and unroll, hang in the wind, and the
// one whose turn it is turns round and comes near enough to read. Each is a real button that follows it.
import { BoxGeometry, Color, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, Quaternion, Vector3 } from 'three';
import { clamp01, damp, easeOut, lerp, smooth } from '../../core/clock.js';
import { TAN, UP } from './grove.js';
import { WASHI } from './paper.js';
import { cordFrag, cordVert, HOLE, stripFrag, stripVert, TALL } from './shaders.js';

const UNROLL = 1.25;                                   // seconds for one to unroll
const CREAM = new Color('#FFF8E8');

// Every cord of the scene, drawn anew each frame: start(), then rope(from, to, how thick) for each piece, then done()
export function createCords({ root, paints, most }) {
  const mesh = new InstancedMesh(new CylinderGeometry(1, 1, 1, 7, 1, true).translate(0, 0.5, 0), paints.make(cordVert, cordFrag), most);
  mesh.frustumCulled = false; mesh.count = 0; root.add(mesh);
  const M = new Matrix4(), Q = new Quaternion(), along = new Vector3(), size = new Vector3();
  let n = 0;
  return {
    start() { n = 0; },
    rope(a, b, thick) {
      along.subVectors(b, a); const l = along.length();
      if (l < 1e-4) return;
      Q.setFromUnitVectors(UP, along.multiplyScalar(1 / l)); M.compose(a, Q, size.set(thick, l, thick)); mesh.setMatrixAt(n++, M);
    },
    done() { mesh.count = n; mesh.instanceMatrix.needsUpdate = true; },
    dispose() { mesh.geometry.dispose(); mesh.dispose(); },
  };
}

// items: what the page says of each ({ li, g, i, name, day, line, co }), g its stop and i its place in table[g].
// room(g): the left and right edge an open strip of stop g stays between. tap(p): it was pressed
export function createStrips(ctx, { items, table, room, root, paints, paper, cords, bobs, touch, rnd, near, tap }) {
  const { rig, input, phone } = ctx, still = ctx.reduced;
  // how large an open one is, and the top and the foot it stays between, in heights of the window
  const OPEN = phone ? 0.5 : 0.76, TOP = phone ? 0.115 : 0.1, FOOT = phone ? 0.65 : 0.96;
  const strips = items.map((item) => {
    const p = {
      ...item, group: new Group(), mesh: null, mat: null, drawn: false, spot: null, far: table[item.g][item.i % table[item.g].length][3], r: [rnd(), rnd(), rnd()],
      anchor: new Vector3(), rest: new Vector3(), bob: 0, w: 1, h: TALL, L: 1, face: 0,                 // where it hangs from, its middle at rest, its cord
      age: -1, sx: 0, vx: 0, sz: 0, vz: 0, yaw: 0, vy: 0, lag: 0, near: 0, up: 0,                      // its swing, how near it came, how much you hold it
      live: new Vector3(), hit: new Vector3(),                                                         // its middle now, and the middle of its button
      left: 0, right: 1, edge: 0, close: 0,                                                            // open: what it stays between, its right edge in the window, how far away it is
    };
    const edge = { value: new Color(WASHI[p.co][0]).lerp(CREAM, 0.35) };
    p.mat = paints.make(stripVert, stripFrag, {
      uFront: { value: null }, uBack: { value: null }, uEdge: edge, uH: { value: 1 }, uOpen: { value: 1 }, uFlex: { value: 0 }, uTwist: { value: 0 }, uUp: { value: 0 },
    });
    p.group.rotation.order = 'ZXY'; p.group.visible = false; root.add(p.group);
    return p;
  });
  const groups = [0, 1].map((g) => strips.filter((p) => p.g === g));
  // the far ones first, so the button of a near strip lies over that of a far one
  for (const p of [...strips].sort((a, b) => b.far - a.far)) p.spot = touch.spot({ at: () => p.hit, label: `${p.name}, ${p.day}. ${p.line}`, tap: () => tap(p) });

  // They are written ahead, one at a time, while the page rests, or at once when the reader is nearly there
  let gone = false;
  function write(p) {
    if (gone) return;
    const m = p.mat.uniforms;
    ctx.hush(400);
    m.uFront.value = paper.face(p, 0); m.uBack.value = paper.face(p, 1); p.drawn = true;
    ctx.renderer.initTexture(m.uFront.value); ctx.renderer.initTexture(m.uBack.value);
    if (strips.every((x) => x.drawn)) paper.done();
  }
  paper.ready.then(() => { for (const p of strips) ctx.ahead.build(() => write(p), near); });

  const A = new Vector3(), B = new Vector3(), C = new Vector3(), K = new Vector3(), O = new Vector3(), SIDES = [0.014, -0.014];
  const spring = (p, key, vel, to, w, z, dt) => { p[vel] += (w * w * (to - p[key]) - 2 * z * w * p[vel]) * dt; p[key] += p[vel] * dt; };

  // the wind on the paper: a wave of it goes from left to right through the grove
  function blow(p, dt, wind, wave, show) {
    const t = ctx.time, w0 = 1.9 - 0.25 * p.r[1], calm = 1 - 0.75 * p.near, step = Math.min(dt, 0.033), z = 0.16 + 0.5 * p.near;
    spring(p, 'sx', 'vx', (0.035 * wave + wind * 0.085) * calm * (phone ? 0.6 : 1), w0, z, step);
    spring(p, 'sz', 'vz', (0.05 * wave * (0.6 + p.r[2]) - Math.abs(wind) * 0.05) * calm, w0 * 1.1, z, step);
    const veer = (0.13 * Math.sin(t * 0.47 + p.r[0] * 9) + 0.1 * wave + wind * 0.12) * (1 - 0.85 * p.near) * (0.6 + 0.8 * p.r[1]);
    spring(p, 'yaw', 'vy', show * Math.PI + veer, 4.1, 0.46 + 0.18 * p.near, step);
    p.near = damp(p.near, show, show ? 4.6 : 3.2, dt);
    p.lag = damp(p.lag, -p.vy * 0.05, 7, dt);
  }
  // it comes nearer along the line you see it on, until it is large enough to read, and stays inside the window. Moves B, its head
  function approach(p, e, wide) {
    const cam = ctx.camera, { cx, cy } = rig.cur, want = OPEN + 0.025 * p.up, a2 = 2 * TAN * cam.aspect;
    C.copy(B); C.y -= p.h / 2; C.applyMatrix4(cam.matrixWorldInverse);
    const d = -C.z, d2 = Math.min(d, p.h / (2 * TAN * want)), half = want / 2, side = half / TALL / cam.aspect;
    const sx = Math.min(p.right - side, Math.max(p.left + side, cx + C.x / d / a2)), sy = Math.min(FOOT - half, Math.max(TOP + half, cy - C.y / d / (2 * TAN)));
    p.edge = sx + side; p.close = d2;
    const x2 = (sx - cx) * a2, y2 = (cy - sy) * 2 * TAN;
    if (wide) {
      // its button is all of it: where it hangs and where it came to
      K.copy(p.rest).applyMatrix4(cam.matrixWorldInverse); const dr = -K.z, x1 = K.x / dr, y1 = K.y / dr, h1 = p.h / 2 / dr, h2 = p.h / 2 / d2;
      const l = Math.min(x1 - h1 / TALL, x2 - h2 / TALL), r = Math.max(x1 + h1 / TALL, x2 + h2 / TALL), b = Math.min(y1 - h1, y2 - h2), t = Math.max(y1 + h1, y2 + h2);
      p.hit.set(((l + r) / 2) * dr, ((b + t) / 2) * dr, -dr).applyMatrix4(cam.matrixWorld); p.spot.w = (r - l) * dr; p.spot.h = (t - b) * dr;
    }
    C.set(x2 * d2, y2 * d2, -d2).applyMatrix4(cam.matrixWorld); C.y += p.h / 2;
    B.lerp(C, e);
  }
  // its cord: round the bough at A, down to the knot, and through the hole from both sides
  function tie(p) {
    const m = p.group.matrixWorld, s = p.w * p.group.scale.x;
    K.set(0, p.w * 0.17, 0).applyMatrix4(m); cords.rope(A, K, 0.0135);
    O.copy(K); O.y -= 0.05 * s; K.y += 0.05 * s; cords.rope(O, K, 0.034 * s + 0.006); K.y -= 0.05 * s;
    for (const side of SIDES) cords.rope(K, O.set(0, -HOLE[0] * p.w, side).applyMatrix4(m), 0.012);
  }
  return {
    all: strips, groups,
    // hang those of stop g on its boughs (the view stands there). scale: a narrower window hangs smaller strips, so the gaps stay
    hang(g, view, boughs, scale) {
      for (const p of groups[g]) {
        const [x, y, h] = table[g][p.i % table[g].length], bough = boughs[p.far];
        let best = 0, off = 9;                         // the place on its bough that lies over it
        for (let k = 0; k <= 160; k++) { const far = Math.abs(view.x(bough.getPointAt(k / 160, A)) - x); if (far < off) { off = far; best = k / 160; } }
        bough.getPointAt(best, p.anchor); p.bob = best * best;
        const d = view.depth(p.anchor);
        p.h = h * scale * 2 * d * TAN; p.w = p.h / TALL;
        p.L = Math.max(0.3, p.anchor.y - view.put(x, y + (h * (1 - scale)) / 2, d, A).y);
        p.rest.copy(p.anchor); p.rest.y -= p.L + p.h / 2;
        p.face = Math.atan2(view.eye.x - p.anchor.x, view.eye.z - p.anchor.z) + (p.r[0] - 0.5) * 0.22;
        [p.left, p.right] = room(g);
        if (p.mesh) { p.group.remove(p.mesh); p.mesh.geometry.dispose(); }
        // (its thickness is a sheet of card: enough to catch a line of light on its edge)
        p.mesh = new Mesh(new BoxGeometry(p.w, p.h, 0.014, 1, 56, 1), p.mat); p.mesh.frustumCulled = false; p.group.add(p.mesh);
        p.mat.uniforms.uH.value = p.h;
      }
    },
    // open: it is its turn, so it is turned round. mine: it is you who holds it
    swing(p, dt, wind, open, mine) {
      const m = p.mat.uniforms, show = open ? 1 : 0;
      p.group.visible = p.age >= 0 && p.drawn;
      if (!p.group.visible) return;
      p.hit.copy(p.rest); p.spot.w = p.w; p.spot.h = p.h;
      // the cord runs out, then the paper unrolls
      const fall = still ? 1 : clamp01(p.age / 0.55), bounce = 1 - Math.pow(1 - fall, 2.2) * Math.cos(fall * 7.2), out = still ? 1 : easeOut((p.age - 0.34) / UNROLL);
      const L = p.L * lerp(0.12, 1, bounce), t = ctx.time;
      m.uOpen.value = out >= 0.999 ? p.h * 1.01 : p.h * lerp(0.1, 1, out);
      p.group.scale.setScalar(still ? 1 : smooth(p.age / 0.16));
      let wave = 0;
      if (!still) {
        wave = 0.5 * Math.sin(t * 0.83 - p.anchor.x * 0.33) + 0.32 * Math.sin(t * 1.61 - p.anchor.x * 0.5 + p.r[1] * 2) + 0.2 * Math.sin(t * 2.7 + p.r[2] * 9);
        blow(p, dt, wind, wave, show);
        p.up = damp(p.up, mine ? 1 : 0, 9, dt);
      } else { p.yaw = show * Math.PI; p.near = show; p.up = p.spot.over ? 1 : 0; }      // (nothing turns, but the one under your mouse lights up)
      m.uTwist.value = p.lag; m.uFlex.value = 0.05 + p.sz * 1.1 + 0.05 * wave * (1 - p.near); m.uUp.value = p.up;
      // the head of the strip, at the end of its cord
      A.copy(p.anchor); A.y += bobs[p.g].value * p.bob;
      B.set(Math.sin(p.sx), 0, Math.sin(p.sz)).multiplyScalar(L).add(A); B.y = A.y - L * Math.cos(p.sx) * Math.cos(p.sz);
      const e = smooth(p.near);
      let face = p.face;
      if (e > 0.001) {
        // (a finger has no hover, so there the button is always as large as the strip)
        approach(p, e, mine || input.touch || input.idle < 1.4);
        face = lerp(face, Math.atan2(ctx.camera.position.x - B.x, ctx.camera.position.z - B.z), e);
      }
      p.group.position.copy(B); p.live.copy(B); p.live.y -= p.h / 2;
      const spin = still ? 0 : (1 - easeOut(p.age / 1.7)) * (p.r[0] < 0.5 ? -2.2 : 2.2);
      p.group.rotation.set(-p.sz * 1.25 * (1 - e), face + p.yaw + spin, p.sx * 1.25 * (1 - 0.8 * e));
      p.group.updateMatrixWorld();
      tie(p);
    },
    leave() {
      for (const p of strips) {
        p.age = -1; p.near = p.up = p.yaw = p.vy = p.sx = p.vx = p.sz = p.vz = p.lag = 0;
        p.li.classList.remove('is-on'); p.spot.el.style.zIndex = '';
      }
    },
    dispose() {
      gone = true;
      for (const p of strips) {
        if (p.mesh) p.mesh.geometry.dispose();
        if (p.drawn) { p.mat.uniforms.uFront.value.dispose(); p.mat.uniforms.uBack.value.dispose(); }
      }
    },
  };
}
