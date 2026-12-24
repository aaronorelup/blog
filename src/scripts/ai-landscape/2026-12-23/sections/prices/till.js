// Stop 2: the till, whose receipt never ends, beside one tag that never changes. The plan's tag leaves the rail of stop 1
// behind the first tag, flies down with you and lands on its little brass stand.
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Group, Mesh, MeshBasicMaterial, SphereGeometry, Vector3 } from 'three';
import { clamp01, easeOut, lerp, smooth, span } from '../../core/clock.js';
import { paperRoll, texture } from './paint.js';
import { TAU, TOP, WEST } from './kit.js';

const TILL = { x: 2.2, z: -0.5, w: 3.5 };
const N = 640, HALF = 0.56, FOLD = 1.5;              // the receipt: its steps, half its width, how much of it one print of its picture is
const RATE = 1.37;                                   // dollars for each length of paper

// the way the paper takes: out of the till, along the counter, over its edge and away over the floor
const WAY = [
  [1.15, 4.4, -1.55], [0.7, 4.75, -1.5], [0.1, 4.5, -1.25], [-0.4, 3.5, -0.92], [-1.0, 2.76, -0.62], [-2.0, 2.68, -0.5], [-3.6, 2.68, -0.55],
  [-5.0, 2.68, -0.3], [-5.75, 2.68, 0.45], [-5.95, 2.67, 1.3], [-5.98, 2.5, 1.86], [-5.98, 1.9, 2.02], [-5.96, 0.95, 2.1], [-5.9, 0.25, 2.4],
  [-5.6, 0.06, 3.15], [-4.6, 0.05, 4.1], [-2.8, 0.05, 4.5], [-0.8, 0.05, 4.1], [1.2, 0.05, 3.6], [3.2, 0.05, 3.7], [4.8, 0.05, 4.7],
  [5.2, 0.05, 6.4], [4.0, 0.05, 8.2], [1.6, 0.05, 9.6], [-1.4, 0.05, 10.8], [-4.2, 0.05, 12.6], [-6.4, 0.05, 15.4],
];

// the receipt: a folded strip and its shadow. Returns print(L): the paper that is out is L long
function createReceipt(ctx, kit, till) {
  const curve = new CatmullRomCurve3(WAY.map((p) => new Vector3(ctx.phone && p[0] < 0 ? p[0] * 0.3 : p[0], p[1], p[2])), false, 'centripetal');
  const way = curve.getSpacedPoints(N), step = curve.getLength() / N, across = [], face = [];
  for (let i = 0; i <= N; i++) {
    const t = new Vector3().subVectors(way[Math.min(N, i + 6)], way[Math.max(0, i - 6)]), w = new Vector3(-t.z, 0, t.x).normalize();
    across.push(w); face.push(new Vector3().crossVectors(t.normalize(), w).normalize());
  }
  for (const f of face) if (f.y < -0.2) f.negate();

  const idx = [];
  for (let i = 0; i < N; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  const strip = (mat, uv) => {
    const g = kit.keep(new BufferGeometry()), pos = new Float32Array((N + 1) * 6);
    g.setAttribute('position', new BufferAttribute(pos, 3)); if (uv) g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new Mesh(g, kit.keep(mat));
    m.frustumCulled = false; till.add(m);
    return { g, m, pos };
  };
  const uv = new Float32Array((N + 1) * 4);
  const roll = strip(ctx.mats.paper(kit.keep(texture(paperRoll(), true)), { side: -1, tint: '#FFFFFF' }), uv);
  roll.m.material.uniforms.uTint.value.setScalar(1.2);
  const cast = strip(new MeshBasicMaterial({ color: '#1C0A02', transparent: true, opacity: 0.42, depthWrite: false, side: 2 }));
  cast.m.renderOrder = 1;

  // the two edges of the strip at vertex i: h to each side of a point
  const edge = (pos, i, x, y, z, w, h) => {
    const j = i * 6;
    pos[j] = x - w.x * h; pos[j + 1] = y; pos[j + 2] = z - w.z * h;
    pos[j + 3] = x + w.x * h; pos[j + 4] = y; pos[j + 5] = z + w.z * h;
  };
  let drawn = -1;
  return function print(L) {
    if (Math.abs(L - drawn) < 0.0005) return;
    drawn = L;
    const n = Math.min(N, Math.ceil(L / step));
    for (let i = 0; i <= n; i++) {
      const s = Math.min(i * step, L), f = Math.min(N - 0.001, s / step), a = Math.floor(f), k = f - a, left = L - s;
      const p = way[a], q = way[a + 1], w = across[a], e = face[a], x = lerp(p.x, q.x, k), y = lerp(p.y, q.y, k), z = lerp(p.z, q.z, k);
      // it stands up in zigzag folds where it lies flat, and its free end curls
      const fold = Math.abs(((left / FOLD) % 1) * 2 - 1) - 0.5, flat = Math.min(1, e.y * e.y + 0.25);
      const lift = 0.02 + 0.09 * (fold + 0.5) * flat * smooth(s / 2) + 0.5 * Math.pow(clamp01(1 - left / 0.7), 2) * flat;
      edge(roll.pos, i, x + e.x * lift, y + e.y * lift, z + e.z * lift, w, HALF);
      edge(cast.pos, i, x + 0.1 * flat, Math.max(0.006, y - 0.045 * flat), z - 0.1, w, HALF * 1.1);
      uv[i * 4] = 1; uv[i * 4 + 1] = left / FOLD; uv[i * 4 + 2] = 0; uv[i * 4 + 3] = left / FOLD;
    }
    roll.g.setDrawRange(0, n * 6); roll.g.attributes.position.needsUpdate = roll.g.attributes.uv.needsUpdate = true;
    cast.g.setDrawRange(0, n * 6); cast.g.attributes.position.needsUpdate = true;
  };
}

// price: the plan on the stand, like '$20'. every: 'a month'. from: where on the rail the plan's tag starts. ask: the button's words
export function createTill(ctx, kit, touch, { price, every, from, ask }) {
  const { house, phone } = ctx, idle = ctx.reduced ? 0 : 1, STAND = phone ? 4.5 : 5.7;
  const till = kit.group();
  till.position.x = WEST;

  const register = house.prop('shop-6', { w: TILL.w, pivot: [0.5, 0.95], order: 5 });
  // its little window, where the sum runs
  const meter = document.createElement('canvas'); meter.width = 392; meter.height = 120;
  const g = meter.getContext('2d'), sum = kit.keep(texture(meter));
  const digits = new Mesh(kit.flat, kit.keep(ctx.mats.paper(sum, { side: 0, blended: true, self: true })));
  digits.position.set(-0.042, 0.654, 0.01); digits.scale.set(0.452, 0.128, 1); digits.renderOrder = 5.2; register.mesh.add(digits);
  kit.contact(till, TILL.x, TOP + 0.012, TILL.z + 0.1, TILL.w * 1.4, 1.5, 0.95);
  let shown = '';
  function count(v) {
    const t = `$${v.toFixed(2)}`;
    if (t === shown) return;
    shown = t;
    g.fillStyle = '#1B1310'; g.fillRect(0, 0, 392, 120);
    g.font = '400 112px "League Gothic"'; g.textAlign = 'right'; g.textBaseline = 'middle';
    g.shadowColor = '#FF9A3C'; g.shadowBlur = 16; g.fillStyle = '#FFD08A'; g.fillText(t, 372, 68); g.shadowBlur = 0;
    sum.needsUpdate = true;
  }
  const print = createReceipt(ctx, kit, till);

  // the stand, and the plan
  const stand = new Group(); stand.position.set(STAND, TOP, -0.2); till.add(stand);
  kit.solid(stand, kit.turned([[0.7, 0], [0.7, 0.05], [0.62, 0.11], [0.3, 0.16], [0.1, 0.26], [0.05, 0.4]]));
  kit.solid(stand, kit.tube([[0, 0.1, 0], [0, 1.4, 0], [0, 2.7, 0], [0.08, 3.25, 0], [0.42, 3.5, 0.06], [0.74, 3.32, 0.1], [0.78, 3.08, 0.12]], 0.05));
  kit.solid(stand, new SphereGeometry(0.09, 20, 14), 0.78, 3.05, 0.12);
  kit.contact(till, STAND + 0.2, TOP + 0.012, 0.0, 2.6, 1.5, 0.7);
  const plan = kit.tag(kit.all, 1.86, 7), end = new Vector3(STAND + WEST + 0.78, TOP + 3.12, 0.04), calm = kit.light(till, 6.4, 6.4, 4.3);
  calm.position.set(STAND + 0.8, TOP + 1.9, -0.5);
  kit.paint(plan, { big: price, name: every });

  // t: how long the till has run. extra: the paper you asked for on top, got: how much of it is out. pass: the sum has just passed the plan
  const job = { t: 0, extra: 0, got: 0, shake: 0, pass: 0, tick: 0, last: 0 }, asks = parseFloat(price.slice(1));
  const tillAt = new Vector3(TILL.x + WEST, TOP + 1.9, 0), planAt = new Vector3(STAND + WEST + 0.78, TOP + 1.7, 0);
  const ring = touch.spot({ at: () => tillAt, w: 3.2, h: 3.6, label: ask, tap() { job.extra += 5; job.shake = 1; } });
  const still = touch.spot({ at: () => planAt, w: 1.8, h: 2.2, label: `Nudge the tag: ${price} ${every}`, tap() { kit.press(plan, -3); } });

  return {
    group: till,
    reset() { job.t = job.extra = job.got = 0; },
    // here: you stand at this stop. rise: how far the till is let down (0 and less)
    update(f, here, dt, time, rise) {
      till.visible = f > 0.05 && f < 2;
      // the receipt runs on. The scroll brings its first part, then it never stops, and scrolling up winds the paper back in
      if (here) job.t += dt; else if (f < 0.45) job.t = job.extra = job.got = 0;
      job.got += (job.extra - job.got) * (ctx.reduced ? 1 : 1 - Math.exp(-3 * dt));
      const wound = smooth(span(f, 0.45, 0.95));
      const run = smooth(span(f, 0.42, 1)) * 9 + (15 * easeOut(job.t / 4.6) + 0.42 * Math.max(0, job.t - 1) + job.got) * wound;
      const L = ctx.reduced && f > 0.9 ? 27 + job.got : run, dollars = L * RATE;
      if (till.visible) {
        print(L);
        job.tick -= dt;
        if (job.tick < 0 || ctx.reduced) { job.tick = 0.07; count(dollars); }
        if (job.last < asks && dollars >= asks && here && idle) { job.pass = 1; plan.v += 0.9; }
        job.last = dollars; job.pass *= Math.exp(-1.6 * dt); job.shake *= Math.exp(-5 * dt);
        const busy = idle * (0.0035 * smooth((4.6 - job.t) / 2) * (here ? 1 : 0.4) + 0.02 * job.shake);
        register.show = 1; register.x = TILL.x + WEST; register.y = TOP + rise; register.z = TILL.z;
        register.turn = busy * Math.sin(time * 41); register.w = TILL.w * (1 + 0.02 * ring.hover);
        register.mesh.material.uniforms.uTint.value.setScalar(1.2 + 0.35 * Math.max(ring.hover, job.shake));
        const near = Math.max(still.hover, plan.touched);
        plan.lit = 0.25 + near + 1.6 * job.pass;
        if (still.hover > 0.3 && !plan.near) plan.v += 2.2;
        plan.near = still.hover > 0.3;
        calm.quaternion.copy(ctx.camera.quaternion); calm.material.opacity = wound * (0.16 + 0.2 * near + 0.4 * job.pass);
      }
      // the plan on its way from the rail to the stand
      plan.g.visible = f > 0.06 && f < 2;
      if (plan.g.visible) {
        const e = smooth(span(f, 0.1, 0.88)), arc = Math.sin(Math.PI * e);
        plan.g.position.lerpVectors(from, end, e); plan.g.position.y += rise * e + 0.8 * arc; plan.g.position.z += 5 * arc;
        plan.g.quaternion.copy(ctx.camera.quaternion);
        plan.w = lerp(2.3, 1.86, e); plan.lean = 0.42 * Math.sin(TAU * e) * (1 - e * 0.4); plan.order = e < 0.12 ? 5.9 : 7;
      }
      ring.on = here; still.on = here && f > 0.88;                 // (once the tag hangs on its stand)
    },
    dispose() { register.drop(); },
  };
}
