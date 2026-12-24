// The seven things and their seven drawers, each with its name on the front. At the opening all seven stand out in a row.
// Then only the one you are at is out: it jumps out of its drawer when you come, and back in when you go.
import { BoxGeometry, Group, Mesh, Vector3 } from 'three';
import { clamp01, easeOut, lerp, smooth, span } from '../../core/clock.js';
import { frontArt, sheet } from './drawings.js';
import { S, T, WARM, X, Z } from './kit.js';

// w how wide on the bench, big how wide at its own stop, foot the empty part of its picture under it, dz how far it steps forward
const THINGS = [null,
  { w: 3.35, big: 3.9, foot: 0, dz: 0.6 },      // the notebook is built by hand (knowledge.js)
  { w: 2.8, big: 3.3, foot: 0.03, dz: -0.7, art: 'obj-repos' },
  { w: 3.0, big: 3.5, foot: 0.05, dz: -0.6, art: 'obj-skills' },
  { w: 2.85, big: 3.3, foot: 0.033, dz: 0.2, art: 'obj-secrets' },
  { w: 2.25, big: 2.95, foot: 0.03, dz: -0.5, art: 'obj-gpu' },
  { w: 2.45, big: 3.0, foot: 0.022, dz: 0.1, art: 'obj-storage' },
  { w: 3.1, big: 4.7, foot: 0.022, dz: -0.9, art: 'obj-feedback' }];
const DRAWER = { w: 3.84, h: 1.72, d: 2.3 }, PULL = -0.5, OUT = 1.75;      // PULL: where its handle is. OUT: how far one slides out
export const STEP5 = 0.75;                                                // the wooden step under the computer

// names: [name, where it is kept] of each, from the page. go(k): walk to thing k
export function createThings(ctx, kit, bench, touch, names, go) {
  const { mats, phone, reduced } = ctx;
  const { keep, tex, dark, quad, shade, glow, still } = kit;
  const { room, board, wood, brass } = bench;

  // ---- the drawers
  const night = keep(mats.paper(null, { side: -1, plain: true, tint: '#2A170D' }));
  const drawers = names.map(([name, where], j) => {
    const g = new Group(), { w, h, d } = DRAWER, x = X(j + 1), y = T - 0.6 - 0.98;
    g.position.set(x, y, -7.25); room.add(g);
    const face = keep(mats.paper(tex(sheet(1024, 460, frontArt(name, where, 101 + j * 7))), { side: -1 }));
    const panel = new Mesh(keep(new BoxGeometry(w, h, 0.2)), [wood.side, wood.side, wood.front, wood.under, face, wood.side]);
    panel.position.z = 0.1; g.add(panel);
    // its two sides and its bottom
    for (const [bw, bh, bd, bx, by, bz] of [
      [0.12, h - 0.6, d, -w / 2 + 0.16, -0.12, -d / 2], [0.12, h - 0.6, d, w / 2 - 0.16, -0.12, -d / 2], [w - 0.4, 0.08, d, 0, -h / 2 + 0.24, -d / 2],
    ]) { const b = board(bw, bh, bd, 0, 0, 0, { all: wood.under }); b.position.set(bx, by, bz); g.add(b); }
    const pull = new Mesh(bench.knob, brass); pull.rotation.z = Math.PI; pull.position.set(0, PULL, 0.24); g.add(pull);
    for (const sx of [-0.24, 0.24]) { const s = new Mesh(bench.stud, brass); s.position.set(sx, PULL, 0.22); g.add(s); }
    // the dark behind an open one, and the shade around it
    const hole = new Mesh(quad, night); hole.scale.set(w - 0.06, h - 0.02, 1); hole.position.set(x, y, -7.246); room.add(hole);
    const dim = new Mesh(quad, dark(0.4)); dim.scale.set(w * 1.12, h * 1.3, 1); dim.position.set(x, y - 0.12, -7.235); dim.renderOrder = 2.05; room.add(dim);
    return { g, face, open: 0 };
  });

  // ---- the things, and where each is now
  const things = THINGS.map((d) => (d && d.art ? kit.prop(d.art, d.w, [0.5, 1 - d.foot]) : null));
  const P = Array.from({ length: 8 }, () => ({ x: 0, y: T, z: Z, w: 1, near: 0, show: 0 }));
  const base = (k) => (phone ? (k - 4) * 1.84 : X(k));                       // where it stands at the opening (a phone pulls the row together)
  const rowZ = (k) => (phone ? Z + (k % 2 ? 1.15 : -0.6) : Z);

  // at the opening you can touch each of them to go there
  const spots = names.map(([name], j) => {
    const k = j + 1, v = new Vector3();
    return touch.spot({ at: () => v.set(P[k].x, T + 1.2, P[k].z), w: phone ? 1.7 : 3.3, h: phone ? 2.6 : 4.6, label: `Go to ${name}`, tap: () => go(k) });
  });

  // hovers: how far the mouse is over each thing at its own stop, 0 to 1
  function update(now, hovers) {
    const { f, dt, time, began, open } = now, near5 = now.near(5), go1 = smooth(span(f, 0, 1));
    for (let k = 1; k < 8; k++) {
      const q = P[k], d = THINGS[k], dr = drawers[k - 1], w = 1 - smooth(Math.abs(f - k)), wait = 0.15 + k * 0.13;
      // how far out it is: in the row, or at its own stop. A strong computer waits for its turn (now.relay)
      const first = k === 1 && f < 1 ? 1 : 1 - smooth(span(f, 0.04 + 0.03 * k, 0.42 + 0.03 * k));
      const mine = smooth(span(1 - Math.abs(f - k), 0.42, 0.86)) * (k === 5 ? now.relay : 1);
      const out = Math.min(Math.max(first, mine), clamp01((began - wait - 0.15) / 0.62));
      const hov = spots[k - 1].hover * open, point = hovers[k], sm = phone ? lerp(0.7, 0.9, go1) : 1;
      const since = began - wait - 0.77, bump = since > 0 && since < 3 ? 0.22 * Math.exp(-since * 6) * Math.abs(Math.sin(since * 11)) : 0;
      // the drawer opens before it, shuts after it, and stays ajar at its stop
      const past = 1 - smooth(span(out, 0.72, 1));
      const ajar = Math.max(0.8 * hov, smooth(span(out, 0, 0.08)) * past, smooth((began - wait) / 0.2) * past * (f < 0.5 ? 1 : 0), 0.34 * smooth(span(w, 0.55, 1)));
      dr.open = reduced ? ajar : dr.open + (ajar - dr.open) * (1 - Math.exp(-14 * dt)); dr.g.position.z = -7.25 + OUT * dr.open;
      dr.face.uniforms.uTint.value.setScalar(lerp(1, lerp(0.6, 1, w), go1));      // the one you are at is the one you can read

      const e = easeOut(out), rx = lerp(base(k), S(k), go1), rz = lerp(rowZ(k), Z + d.dz * w, go1), up = k === 5 ? STEP5 * near5 : 0;
      q.near = w;
      q.w = lerp(0.4, 1, e) * lerp(d.w * sm, d.big * (phone ? 0.92 : 1), w) * (1 + 0.05 * hov + 0.035 * point);
      q.x = lerp(X(k), rx, e);
      q.z = lerp(Math.max(-6.5, dr.g.position.z - 0.75), rz, smooth(span(out, 0.35, 1)));
      q.y = lerp(T - 1.8, T + up, e) + (k === 5 ? 0.8 : 1.5) * 4 * out * (1 - out) + bump + 0.28 * hov + 0.14 * point;
      q.show = out > 0.35 || (out > 0.01 && dr.open > 0.4) ? 1 : 0;      // out of the drawer, never through its front
      if (k > 1) {
        const p = things[k];
        p.show = q.show; p.x = q.x; p.y = q.y; p.z = q.z; p.w = q.w;
        p.turn = still * (0.03 * hov + 0.018 * point) * Math.sin(time * 6) + 0.16 * Math.sin(out * Math.PI) * (k % 2 ? 1 : -1);
      }
      shade(q.x, q.z, q.w, 0.5 * smooth(span(out, 0.8, 1)), T + up);
      if (point > 0.02) glow(q.x, q.y + 0.6 * q.w, q.z - 0.3, q.w * 2.1, 0.5 * point, WARM, 4.55);
    }
    for (const s of spots) s.on = now.at === 0 && began > 1.2;
  }

  return { P, things, update };
}
