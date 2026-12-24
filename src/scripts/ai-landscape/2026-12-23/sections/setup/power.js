// What lets the five do more: 4 the safe with a key for each (secrets), 5 a strong computer, and the weak one it replaces.
import { CircleGeometry, Mesh, Vector3 } from 'three';
import { clamp01, easeIO, lerp, smooth, span } from '../../core/clock.js';
import { $$ } from '../../core/dom.js';
import { art } from '../../worlds/_default.js';
import { ORDER } from '../../worlds/index.js';
import { cutKey, plateArt, sheet } from './drawings.js';
import { arc, dimTo, EMBER, HOT, hump, PALE, pop, S, set, T, WARM, win01, X, Z } from './kit.js';
import { STEP5 } from './things.js';

// ---- 4: one safe. A key for each, and the three machines a key opens, on a step with their names on its front
const RISE = 1.35;                                   // how high that step is
const WAG = [[0.02, 9], [0, 0], [0.03, 5]];          // how each machine moves when it is on: how far, how fast
export function createSafe(ctx, { kit, bench, things: { P }, five: { figs, hand }, touch, now, el }) {
  const { mats, textures, phone } = ctx, { keep, tex, cut, prop, shade, glow, dart, quad, still, PX, SMALL, R } = kit;
  const keyTex = tex(sheet(80, 168, () => {}));
  textures.load(art('house', 'obj-secrets')).then((t) => { if (t) { cutKey(keyTex.image, textures.picture(t)); keyTex.needsUpdate = true; } });
  const keys = ORDER.map(() => cut(keyTex, 0.5, 2.1, [0.5, 0.5]));
  const MX = phone ? [4.4, 6.8, 8.9] : [4.0, 6.4, 8.7], RX = phone ? 6.6 : 6.35;
  const machines = [['show2-2', 1.75], ['layer-compute', 1.8], ['show2-3', 0.85]].map(([name, wide], i) => {
    const w = wide * (phone ? 0.76 : 1);
    return { p: prop(name, w, [0.5, 0.965]), w, dx: MX[i] * PX };
  });
  const riser = bench.step((phone ? 6.8 : 7.1) * PX, RISE, 1.5);
  // their names, from the page: "A key lets an agent use Higgsfield, RunPod or ElevenLabs."
  const opens = ($$('[data-kit="secrets"] [data-ink="voice"]', el)[0]?.dataset.words?.match(/use (.+?), (.+?) or (.+?)\./) || []).slice(1);
  if (!phone) opens.forEach((name, i) => {
    const m = new Mesh(quad, keep(mats.paper(tex(sheet(640, 144, plateArt(name))), { side: -1, blended: true })));
    m.scale.set(2.05, 2.05 * 0.225, 1); m.position.set(machines[i].dx - RX, RISE / 2 - 0.37, 0.765); m.renderOrder = 2.4; riser.g.add(m);
  });
  const mid = new Vector3(), a = new Vector3(), b = new Vector3(), c = new Vector3();
  const spot = touch.spot({ at: () => mid.set(P[4].x, T + 1.7, P[4].z + 0.4), w: 3.2, h: 3.4, label: 'Hand out the keys', tap: () => now.again(4, 0.2) });

  return {
    spot,
    update() {
      const near = now.near(4), A = now.age[4] * near, stay = now.stay(4), out = near * stay, q = P[4], time = now.time;
      spot.on = now.at === 4 && !ctx.reduced;      // with reduced motion everybody has a key, and keeps it
      riser.rise(near, X(4) + RX * PX, Z - 1.6);
      if (near <= 0.01) return;
      glow(q.x - 0.45 * q.w * 0.5, q.y + 0.5 * q.w, q.z + 0.02, 3.4, 0.55 * near * win01(A, 0.2, 2.4), WARM, 5.1);
      for (let i = 0; i < 5; i++) {
        const g = figs[i], s = A - 0.5 - i * 0.16, e = easeIO(clamp01(s / 1.15));
        b.copy(q).addScaledVector(R, 0.11 * q.w).setY(q.y + 0.32 * q.w); b.z += 0.4; hand(g, a, 0.42, 0.62); a.z += 0.3;
        if (s > 0) { arc(c, b, a, e, 1.9 + 0.12 * i); set(keys[i], c, out, 0.44 * SMALL, 0.25 + 1.1 * Math.sin(e * Math.PI) + still * 0.08 * Math.sin(time * 2 + i)); }
        g.lift += 0.3 * near * hump((s - 1.05) / 0.6);
      }
      const top = riser.g.position.y + RISE / 2;
      for (let i = 0; i < 3; i++) {
        const m = machines[i], k = clamp01((A - 2.5 - i * 0.35) / 0.4) * stay;
        a.set(X(4) + m.dx, top, Z - 1.5);
        set(m.p, a, near, m.w * (1 + 0.08 * Math.sin(Math.PI * k)), still * k * WAG[i][0] * Math.sin(time * WAG[i][1])); dimTo(m.p, 0.15 + 0.85 * k);
        shade(a.x, a.z + 0.1, m.w * 0.8, 0.35 * near, top); glow(a.x, top + 0.9, a.z - 0.25, 3.6, 0.6 * k * near * (1 + still * 0.1 * Math.sin(time * 4 + i * 2)));
      }
      // every key opens every machine
      if (A > 4.4 && near > 0.97) for (let n = 0; n < 2; n++) {
        const s = (A - 4.4) / 1.3 + n * 0.5, j = Math.floor(s), m = machines[(j * 2 + n) % 3];
        hand(figs[(j * 2 + n * 3) % 5], b, 0.42, 0.62); a.set(X(4) + m.dx, top + 0.75, Z - 1.35); dart(b, a, s - j, 1.1, out);
      }
    },
    leave() { riser.g.visible = false; },
  };
}

// ---- 5: a weak computer runs two of them. A strong one runs them all
const WEAK = 3.1, AWAY = 3.6;                        // seconds the weak one is out when you come, and when it was asked back
export function createComputer(ctx, { kit, bench, things: { P, things }, five: { figs }, touch, now }) {
  const { mats, textures, phone, reduced } = ctx, { keep, place, prop, shade, glow, cord, still, PX, SMALL, R, U, F } = kit;
  // its fans: two round pieces of its picture that turn
  const fans = [[203.5, 171], [203.5, 317.5]].map(([cx, cy]) => {
    const r = 68, geo = keep(new CircleGeometry(r / 357, 40)), uv = geo.attributes.uv, p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) uv.setXY(i, cx / 357 + p.getX(i), 1 - (cy - p.getY(i) * 357) / 560);
    const m = new Mesh(geo, keep(mats.paper(null, { side: -1, blended: true }))); m.renderOrder = 5.01; m.visible = false; place(m);
    return { m, dx: cx / 357 - 0.5, dy: (560 - cy) / 357 };
  });
  textures.load(art('house', 'obj-gpu')).then((t) => { for (const f of fans) f.m.material.uniforms.uMap.value = t; });
  let spin = 0, speed = 0;

  // the small weak one, a screen for each of the five, and the step they stand on behind their screens
  const weak = prop('layer-compute', 1.7, [0.5, 0.955]);
  const screens = [1, 2, 3, 4, 5].map((n) => prop(`desks-${n}`, 1.3, [0.5, 0.94]));
  const DX = phone ? [-6.7, -4.6, -2.55, 2.7, 4.75] : [-6.9, -4.75, -2.6, 2.75, 4.9], DZ = 1.4, W = phone ? 1.2 : 1.3;
  const bed = bench.step(phone ? 13.2 * PX : 14.2, STEP5, 2.35), bedX = S(5) + (phone ? -1.0 * PX : -0.9);
  // the leads: over the edge of the step, and along it like a garland, each to the back of its own screen
  const leads = DX.map((dx, i) => {
    const x0 = S(5), d = Math.sign(dx), n = d < 0 ? 2 - i : i - 3, end = x0 + dx * PX, y = T + 0.6 - 0.15 * n;
    const pts = [
      [x0 + d * 1.0 * PX, T + STEP5 + 0.3, Z - 0.3], [x0 + d * (1.35 + 0.1 * n) * PX, T + STEP5 + 0.06, Z + 0.35],
      [x0 + d * (1.5 + 0.1 * n) * PX, T + STEP5 + 0.03, Z + 0.76], [x0 + d * (1.62 + 0.08 * n) * PX, y + 0.05, Z + 0.92],
    ];
    let from = x0 + d * 1.62 * PX;
    for (let q = 0; q <= n; q++) { const to = x0 + DX[d < 0 ? 2 - q : 3 + q] * PX; pts.push([(from + to) / 2, y - 0.13, Z + 0.94], [to, y, Z + 0.94]); from = to; }
    pts.push([end, T + 0.55, Z + DZ - 0.08]);
    return cord(pts, { r: 0.036, seg: 90 });
  });
  const power = [0, 0, 0, 0, 0];                     // how awake each of the five is
  let swap = 0;                                      // seconds the weak one still stays after it was asked back
  let held = false;                                  // with reduced motion it stays until you ask again
  const mid = new Vector3(), a = new Vector3(), b = new Vector3();
  const spot = touch.spot({
    at: () => mid.set(P[5].x, T + 2.3, P[5].z + 0.4), w: 2.9, h: 4.4, label: 'Try it on a weak computer',
    tap() { if (reduced) hold(!held); else swap = AWAY; },
  });
  function hold(on) { held = on; spot.label(on ? 'Back to the strong computer' : 'Try it on a weak computer'); }
  const start = reduced ? 1 : 0; now.relay = start;  // with reduced motion the strong one is there from the first frame

  return {
    spot,
    update() {
      const { dt, time } = now, near = now.near(5), age = now.age[5], A = age * near, q = P[5];
      spot.on = now.at === 5 && age > WEAK;          // at first the weak one is out by itself
      bed.rise(near, bedX, Z - 0.425);
      if (now.at === 5) swap = Math.max(0, swap - dt); else if (held) hold(false);
      // now.relay: 0 the weak one is out, 1 the strong one (things.js lets it out of its drawer)
      const strong = age > WEAK && swap <= 0 && !held ? 1 : 0;
      now.relay = reduced ? (held ? 0 : 1) : near < 0.01 ? 0 : clamp01(now.relay + (strong ? dt : -dt) / 1.1);
      const relay = now.relay, beat = smooth(span(relay, 0.55, 0.95)), load = beat * near;
      for (let i = 0; i < 5; i++) {
        if (near <= 0.01) { power[i] = 0; leads[i].set(0); continue; }
        const g = figs[i], awake = i < 2 ? A > 0.7 + i * 0.3 : strong && age > 3.9 + i * 0.16 && beat > 0.6, want = near >= 0.02 && awake ? 1 : 0;
        const k = power[i] = reduced ? want * near : power[i] + (want - power[i]) * (1 - Math.exp(-7 * dt)), u = leads[i].mesh.material.uniforms;
        a.set(S(5) + DX[i] * PX, T, Z + DZ);
        set(screens[i], a, near * smooth(A / 0.3 + 0.2), W, 0); dimTo(screens[i], 0.12 + 0.88 * k); shade(a.x, a.z, 0.85 * W, 0.36 * near);
        glow(a.x, T + 0.75, i < 4 ? a.z - 0.1 : Z - 0.5, 2.7, 0.5 * k * near, WARM);      // behind the dark ball, or it turns grey
        const run = (time * 0.55 + i * 0.37) % 1.35;
        if (still && k > 0.6 && run < 1) { leads[i].path.getPoint(run, b); glow(b.x, b.y, b.z + 0.06, 0.6, near * smooth((k - 0.6) / 0.3), PALE, 4.95); }
        leads[i].set(near * easeIO(clamp01((A - 0.25 - i * 0.08) / 0.7)));
        u.uActive.value = 0; u.uColor.value.setRGB(lerp(0.13, 0.76, k), lerp(0.09, 0.4, k), lerp(0.07, 0.05, k));
        g.dim = Math.max(g.dim, 0.5 * (1 - k) * near); g.turn += 0.17 * (1 - k) * near * (i % 2 ? 1 : -1);
        g.lift += 0.1 * k * near * Math.abs(Math.sin(time * 7 + i * 1.7)) * still;
      }

      // the small one struggles. Then it makes room for the strong one, and stays there, switched off, for you to compare
      const inn = near * smooth(A / 0.3), down = easeIO(clamp01(relay / 0.6));
      if (inn > 0.02) {
        const rise = reduced ? 1 : pop(A - 0.05, 0.45), hw = spot.hover * down, g = lerp(1, 0.55, down);
        const shake = still * (1 - smooth(relay * 6)) * smooth(A - 0.9), hot = shake * (0.6 + 0.4 * Math.sin(time * 6));
        a.x = S(5) + lerp(0.05, phone ? 0.05 : -0.05, down) + shake * 0.03 * Math.sin(time * 41);
        a.y = lerp(T + STEP5 * near, T, down) + 5.2 * down * (1 - down) + shake * 0.03 * Math.abs(Math.sin(time * 33));
        a.z = lerp(Z - 0.2, Z + (phone ? 1.45 : 1.35), down);
        const lean = shake * 0.022 * Math.sin(time * 37) - 0.1 * down + still * 0.05 * hw * Math.sin(time * 6);
        set(weak, a, near, lerp(2.5 * SMALL, phone ? 1.05 : 1.35, down) * rise * (1 + 0.06 * hw), lean);
        shade(a.x, a.z, weak.w * 0.85, 0.42 * inn * (1 - 0.7 * Math.sin(Math.PI * down)), down < 0.5 ? T + STEP5 * near : T);
        weak.mesh.material.uniforms.uTint.value.setRGB(g, g * (0.97 - 0.3 * hot), g * (0.95 - 0.42 * hot));
        glow(a.x, a.y + 1.9, a.z - 0.1, 4.2, 0.4 * hot * near, HOT);
      }

      // the fans of the strong one, idling at the opening
      speed += ((load > 0.1 ? 13 * load : 0.7 * now.open) - speed) * (1 - Math.exp(-1.6 * dt)); spin -= speed * dt * still;
      const tilt = things[5].turn, cos = Math.cos(tilt), sin = Math.sin(tilt);      // they lean with the case when it jumps
      for (const { m, dx, dy } of fans) {
        const u = m.material.uniforms, fy = dy - 0.03 * (560 / 357);
        m.visible = q.show > 0 && !!u.uMap.value; if (!m.visible) continue;
        m.position.copy(q).addScaledVector(R, (dx * cos - fy * sin) * q.w).addScaledVector(U, (dx * sin + fy * cos) * q.w).addScaledVector(F, 0.012);
        m.quaternion.copy(ctx.camera.quaternion); m.rotateZ(spin + tilt); m.scale.setScalar(q.w);
        u.uTint.value.copy(things[5].mesh.material.uniforms.uTint.value).multiplyScalar(1 + 0.22 * load);
      }
      glow(q.x, q.y + 0.95 * q.w, q.z + 0.03, 4.6, 0.42 * load, EMBER, 5.02);
    },
    leave() { now.relay = start; swap = 0; power.fill(0); if (held) hold(false); bed.g.visible = false; for (const f of fans) f.m.visible = false; },
  };
}
