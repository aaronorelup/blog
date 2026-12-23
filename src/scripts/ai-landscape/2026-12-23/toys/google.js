// The toy of Gemini's room: what comes along with the subscription. A chest of drawers: pull one out and what is inside rises
// out of it. By itself it opens the second drawer first, which takes in photographs without end, then the third, which unrolls a
// film, then the first, with a lamp in it.
import { Mesh, PlaneGeometry, RepeatWrapping, Vector3 } from 'three';
import { backOut, clamp01, damp, easeIO, lerp, smooth, span } from '../core/clock.js';
import { createFloors } from './_floors.js';
import { createKit, front, greeting, wings } from './_kit.js';

const CHEST = [367, 390], PANEL = [[75, 77], [160, 77], [248, 79]];       // the picture of the chest, and the top and height of its three drawer fronts in it
const NAMES = ['Open the top drawer', 'Open the middle drawer', 'Open the bottom drawer'];

export function create({ ctx, el, inst, tower, x, touch, cam }) {
  const what = createFloors({ ctx, el, inst, tower, x, touch }), kit = createKit(ctx, cam), phone = ctx.phone;
  wings(ctx, inst);
  // the four footlights throw their colours back over the black floor (part of the room: they go with it)
  ['#F3B83A', '#E4574B', '#378AFF', '#29B585'].forEach((tint, k) => {
    const pool = new Mesh(new PlaneGeometry(1, 1), ctx.mats.paper(ctx.textures.halo(), { side: 1, blended: true, self: true, tint, opacity: 0.5 }));
    pool.rotation.x = -Math.PI / 2; pool.position.set(-3.2 + k * 3.1, 0.02 + k * 0.002, -0.6); pool.scale.set(6.4, 9.5, 1); pool.renderOrder = -6.7;
    inst.group.add(pool);
  });
  const L = phone
    ? { foot: [0.51, 0.765], w: 1.0, lamp: 0.44, box: [0.185, 0.53], reel: [0.81, 0.53], depth: 12.4, item: 0.6, slip: 0.155, from: [0.2, 0.05] }
    : { foot: [0.8, 0.92], w: 2.45, lamp: 0.95, box: [0.7, 0.235], reel: [0.88, 0.205], depth: 14.2, item: 1.42, slip: 0.36, from: [0.62, -0.16] };
  const H = (L.w * CHEST[1]) / CHEST[0], px = L.w / CHEST[0];
  let live = true;
  const load = (mesh, name) => kit.file(name).then((map) => { if (live) mesh.material.uniforms.uMap.value = map; });

  const foot = new Vector3(), mid = new Vector3(), a = new Vector3(), b = new Vector3(), c = new Vector3();
  const chest = kit.piece(null, { order: 6, pivot: [0.5, 0.955] }), shade = kit.shade('#000000');
  load(chest, 'chest-1');
  // an open drawer in two parts, so what rises out of it comes from between them: its inside and its front
  const drawers = PANEL.map(([top, high], k) => {
    const inside = kit.piece(null, { order: 6.1 + k * 0.3, pivot: [0.5, 0], crop: [17 / 354, 17 / 235, 336 / 354, 104 / 235] }), front = kit.piece(null, { order: 6.3 + k * 0.3, pivot: [0.5, 0], crop: [17 / 354, 102 / 235, 336 / 354, 217 / 235] });
    load(inside, 'chest-2'); load(front, 'chest-2');
    const d = { k, top, high, inside, front, in: false, t: 0, rise: 0, mouth: new Vector3(), at: new Vector3() };
    d.spot = touch.spot({ at: () => d.at, w: 265 * px, h: high * px * 0.95, label: NAMES[k], tap: () => { script.touched(); pull(d, !d.in); } });
    return d;
  });

  // what is inside
  const star = kit.piece(null, { order: 6.2, pivot: [0.5, 0.95] }), halo = kit.glow('#FFC24A', 5.5), beam = kit.glow('#FFE3A0', 9.5);
  const box = kit.piece(null, { order: 6.45 }), reel = kit.piece(null, { order: 7.45 }), hub = kit.piece(null, { order: 7.46 });
  load(star, 'chest-5'); load(box, 'chest-3');
  kit.file('chest-4').then((t) => { if (!t || !live) return; reel.material.uniforms.uMap.value = t; hub.material.uniforms.uMap.value = kit.cut(t, (r, g, bl, u, v) => (0.2 - Math.hypot(u - 0.5, (v - 0.5) * t.image.height / t.image.width)) * 90); });
  const round = [reel, hub];
  const photos = Array.from({ length: 11 }, (_, k) => { const m = kit.piece(null, { order: 6.4, tint: ['#FFFFFF', '#FFE2C4', '#D6E6FF', '#E4F2D4'][k % 4] }); load(m, 'hear-2'); return m; });
  const slips = [null, '20 TB of storage', 'YouTube Premium'].map((text) => { if (!text) return null; const s = kit.slip(text, { edge: '#1F5FBF' }); const m = kit.piece(s.map, { order: 8.9 }); m.userData.ratio = s.ratio; return m; });
  // the film: a ribbon from the drawer to the reel, running
  const film = kit.piece(kit.paper(512, 128, (g, w, h) => {
    g.fillStyle = '#15110E'; g.fillRect(0, 0, w, h);
    ['#E4574B', '#F3B83A', '#4C8DE8', '#4FAE6D'].forEach((col, i) => {
      const x0 = i * 128 + 9; g.fillStyle = col; g.fillRect(x0, 25, 110, 78); g.fillStyle = 'rgba(255,255,255,.8)';
      g.beginPath(); if (i % 2) { g.arc(x0 + 82, 48, 11, 0, 7); g.fill(); g.beginPath(); g.moveTo(x0, 103); g.lineTo(x0 + 40, 58); g.lineTo(x0 + 72, 103); } else { g.moveTo(x0 + 42, 42); g.lineTo(x0 + 42, 86); g.lineTo(x0 + 78, 64); } g.fill();
    });
    g.fillStyle = '#FBF5E6'; for (let i = 0; i < 16; i++) { g.fillRect(i * 32 + 9, 7, 14, 10); g.fillRect(i * 32 + 9, h - 17, 14, 10); }
  }), { order: 7.4, grid: [32, 1] });
  film.material.uniforms.uMap.value.wrapS = RepeatWrapping;
  const bits = kit.bits(['#F4B400', '#DB4437', '#4285F4', '#0F9D58', '#FFF3D6'], 30, 9);

  const spot = { box: new Vector3(), reel: new Vector3(), from: new Vector3() };
  const place = () => { kit.ground(L.foot[0], L.foot[1], foot); mid.copy(foot).addScaledVector(kit.pose.u, H * 0.955); kit.at(...L.box, L.depth, spot.box); kit.at(...L.reel, L.depth, spot.reel); kit.at(...L.from, L.depth - 1.5, spot.from); };
  place();
  const spotAt = (py, out) => out.copy(foot).addScaledVector(kit.pose.u, (CHEST[1] * 0.955 - py) * px);      // a height in the picture of the chest

  const [one, two, three] = drawers;
  const under = (m, at, rise, low) => {
    const s = backOut(span(rise, 0.72, 1), 1.5) * L.slip;
    m.position.copy(at).addScaledVector(kit.pose.u, -low).addScaledVector(kit.pose.f, -0.2); m.quaternion.copy(kit.pose.q); m.rotateZ(m === slips[1] ? -0.025 : 0.02);
    if (phone && m === slips[2]) m.position.addScaledVector(kit.pose.r, -0.12);                       // the narrow frame would cut its last letters
    m.scale.set(Math.max(0.001, s * m.userData.ratio), Math.max(0.001, s), 1);
    return rise > 0.73;
  };
  // the greeting: the one to think with. Ideas leave the star on the stack, small paper stars in its four colours, and the
  // lanterns on the wall breathe, here and at every stop
  const hall = createKit(ctx, front(ctx, inst.cfg, x), tower), TINTS = ['#F6C445', '#E8697C', '#5B9DFF', '#3CC398'];
  const shape = hall.paper(128, 128, (g) => { g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 6; g.shadowOffsetY = 3; g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(64, 8); g.quadraticCurveTo(70, 58, 120, 64); g.quadraticCurveTo(70, 70, 64, 120); g.quadraticCurveTo(58, 70, 8, 64); g.quadraticCurveTo(58, 58, 64, 8); g.fill(); });
  const ideas = Array.from({ length: 12 }, (_, k) => hall.piece(shape, { order: 7, tint: TINTS[k % 4], self: true }));
  const lanterns = phone ? [] : [[0.455, 0.139, '#4CFFB0', 0.17], [0.614, 0.091, '#5AAEFF', 0.17], [0.761, 0.026, '#FF7D8C', 0.18], [-0.099, 0.081, '#4CFFB0', 0.17]].map(([sx, sy, tint, w]) => {
    const m = hall.glow(tint, -7.6), wide = hall.wall(m, sx, sy, 0.3) * w; m.scale.set(wide, wide, 1); return m;
  });
  let seen = 0;
  function greet(dt, g, time, still) {
    lanterns.forEach((m, k) => hall.show(m, 0.26 + (still ? 0 : 0.2 * Math.sin(time * 1.15 - k * 1.25))));
    if (g < 0.01) { if (seen) { seen = 0; for (const m of ideas) m.visible = false; } return; }
    seen += dt; hall.look();
    const c = tower.char;
    ideas.forEach((m, k) => {
      const t = (seen * 0.2 - k / ideas.length), life = still ? (k + 0.5) / ideas.length : t < 0 ? -1 : t % 1, way = k * 2.4;
      if (life < 0) { m.visible = false; return; }
      m.position.copy(c.pos).addScaledVector(hall.pose.r, Math.sin(way + life * 2.4) * (0.35 + 1.5 * life)).addScaledVector(hall.pose.u, 0.25 + life * (phone ? 1.2 : 2.5)).addScaledVector(hall.pose.f, Math.cos(way) * 0.6 * life - 0.3);
      m.quaternion.copy(hall.pose.q); m.rotateZ(Math.sin(life * 5 + way) * 0.5);
      m.scale.setScalar((0.2 + 0.42 * smooth(life * 1.6)) * (1 + 0.12 * Math.sin(time * 4 + way))); hall.show(m, g * smooth(life / 0.12) * (1 - smooth((life - 0.62) / 0.38)));
    });
  }

  let shake = 9, spin = 0, run = 0, flow = 0;
  function pull(d, into, still = false) {
    d.in = into; d.spot.label(into ? NAMES[d.k].replace('Open', 'Close') : NAMES[d.k]);
    if (still) { d.t = d.rise = into ? 1 : 0; return; }
    shake = 0; if (into) bits.burst(a.copy(d.mouth).addScaledVector(kit.pose.f, -0.5), 1);
  }
  const script = kit.script({ first: 0.9, gap: 2.6, next: (still) => { const d = !two.in ? two : !three.in ? three : !one.in ? one : null; if (!d) return false; pull(d, true, still); return true; } });
  let shown = false;
  const STAND = (el.dataset.stops || '').trim().split(/\s+/).map(parseFloat)[2] || 2.25;            // where the third stop is

  return {
    update(dt, on, near, u) {
      what.update(dt, u);
      script.tick(dt, on);
      greet(dt, greeting(u), ctx.reduced ? 0 : ctx.time, ctx.reduced);
      if (phone && near > 0) { tower.char.step = lerp(tower.char.step, 1.42, near); tower.char.scale = lerp(tower.char.scale, 0.6, near); }
      if (inst.parts.fore) inst.parts.fore.position.y = inst.cfg.fore.y - 1.5 * (u > STAND || phone ? 1 : near);   // the footlights go down as you walk up to the chest, and stay down behind you (a phone has no room for them beside the stack)
      for (const d of drawers) d.spot.on = on && near > 0.6;
      if (near < 0.004) { if (shown) { shown = false; kit.hide(); } if (!on) return; }
      // on the way in and out the chest stands up and goes down, and its things go back in: they are paper, never half there
      const rise = smooth(near * 1.1), whole = near; near = clamp01((rise - 0.14) * 12);
      shown = true;
      if (kit.look()) place();
      const still = ctx.reduced, time = still ? 0 : ctx.time, q = kit.pose.q;
      shake += dt;
      const kick = still ? 0 : Math.exp(-shake * 6) * Math.cos(shake * 22), land = still ? 1 : backOut(span(script.age, 0, 0.5), 1.4);
      chest.position.copy(foot); chest.quaternion.copy(q); chest.rotateZ(kick * 0.02); chest.scale.set(L.w * (1 + 0.02 * kick) * (0.5 + 0.5 * rise), H * (0.85 + 0.15 * land) * (1 - 0.025 * kick) * rise, 1); kit.show(chest, near);
      shade.position.copy(foot).setY(0.03); shade.scale.set(L.w * 1.5, L.w * 0.42, 1); kit.show(shade, 0.6 * whole);

      for (const d of drawers) {
        d.t = still ? (d.in ? 1 : 0) : damp(d.t, d.in ? 1 : 0.16 * d.spot.hover, d.in ? 9 : 7, dt);
        d.rise = still ? d.t : clamp01(d.rise + (d.in ? dt / 1.15 : -dt / 0.4));
        const out = d.t * 34, wide = lerp(268, 300, d.t) * px, tall = lerp(d.high, 86, d.t) * px;
        spotAt(d.top - 2, a); spotAt(d.top + out, b);
        d.inside.position.copy(a).addScaledVector(kit.pose.f, -0.02); d.inside.quaternion.copy(q); d.inside.scale.set(wide, Math.max(0.001, (out + 3) * px), 1);
        d.front.position.copy(b).addScaledVector(kit.pose.f, -0.04); d.front.quaternion.copy(q); d.front.scale.set(wide, tall, 1);
        kit.show(d.inside, d.t > 0.01 && whole > 0.985 ? near : 0); kit.show(d.front, d.t > 0.01 && whole > 0.985 ? near : 0);
        d.mouth.copy(b).addScaledVector(kit.pose.f, -0.03); d.at.copy(b).addScaledVector(kit.pose.u, -tall / 2);
      }

      const away = whole > 0.985 ? 1 : 0.7 * span(whole, 0.6, 0.985);                                // (walking on, everything goes back in first)
      // the lamp climbs out and stands on top of the chest, and its light fills the corner
      const e1 = easeIO(Math.min(one.rise, away)), hop = Math.sin(e1 * Math.PI);
      spotAt(17, c); a.lerpVectors(one.mouth, c, e1).addScaledVector(kit.pose.u, hop * 0.9 * L.lamp - (1 - e1) * 0.5 * L.lamp);
      star.position.copy(a); star.quaternion.copy(q); star.rotateZ(Math.sin(time * 1.3) * 0.02 + hop * 0.25);
      const s1 = L.lamp * lerp(0.45, 1, e1); star.scale.set(s1, (s1 * 373) / 350, 1); star.renderOrder = e1 > 0.45 ? 8.2 : 6.2; kit.show(star, e1 > 0.01 ? near : 0);
      const lit = e1 * (0.92 + 0.08 * Math.sin(time * 3.1) * Math.sin(time * 1.7));
      halo.position.copy(a).addScaledVector(kit.pose.u, s1 * 0.55).addScaledVector(kit.pose.f, 0.7); halo.quaternion.copy(q); halo.scale.setScalar(L.lamp * 5.6); kit.show(halo, 0.62 * lit * near);
      beam.position.copy(a).addScaledVector(kit.pose.u, s1 * 0.6).addScaledVector(kit.pose.f, -0.1); beam.quaternion.copy(q); beam.scale.setScalar(L.lamp * 1.9); kit.show(beam, 0.28 * lit * near);

      // storage: a box of pictures rises, and photographs keep coming in from everywhere and go into the drawer
      const e2 = easeIO(Math.min(two.rise, away)), bob = Math.sin(time * 1.1) * 0.05;
      a.lerpVectors(two.mouth, spot.box, e2).addScaledVector(kit.pose.u, Math.sin(e2 * Math.PI) * 0.55 + bob * e2);
      const s2 = L.item * lerp(0.3, 1, e2); box.position.copy(a); box.quaternion.copy(q); box.rotateZ(Math.sin(time * 0.8) * 0.03 + (1 - e2) * 0.4); box.scale.set(s2, (s2 * 361) / 406, 1);
      box.renderOrder = e2 > 0.35 ? 8.4 : 6.45; kit.show(box, e2 > 0.01 ? near : 0);
      flow += still ? 0 : dt; let k = 0;
      for (const m of photos) {
        const t = (flow * 0.17 + k / photos.length) % 1, way = k * 2.4;
        a.copy(spot.from).addScaledVector(kit.pose.r, Math.sin(way) * (phone ? 0.3 : 1.5)).addScaledVector(kit.pose.u, Math.cos(way) * 0.3);
        b.lerpVectors(spot.from, two.mouth, 0.62).addScaledVector(kit.pose.r, (phone ? -0.3 : -1.2) + Math.sin(way * 1.7) * (phone ? 0.25 : 0.7)).addScaledVector(kit.pose.u, -0.5);
        const e = t * t * (1.6 - 0.6 * t);
        m.position.copy(a).multiplyScalar((1 - e) * (1 - e)).addScaledVector(b, 2 * e * (1 - e)).addScaledVector(two.mouth, e * e);
        m.quaternion.copy(q); m.rotateY(Math.sin(flow * 1.7 + way) * 0.7 * (1 - e)); m.rotateZ(Math.sin(flow * 1.1 + way) * 0.4 * (1 - e));
        const s = (phone ? 0.2 : 0.52) * lerp(1, 0.62, e); m.scale.set(s, (s * 493) / 483, 1);
        m.renderOrder = 6.4 + (e < 0.93 ? 2.2 : 0); kit.show(m, two.t > 0.5 && whole > 0.985 ? near * smooth(two.rise * 2 - 0.5) * smooth(t / 0.1) * (1 - smooth((t - 0.97) / 0.03)) : 0); k++;
      }

      // film: the reel climbs out with its ribbon behind it, and turns
      const e3 = easeIO(Math.min(three.rise, away));
      a.lerpVectors(three.mouth, spot.reel, e3).addScaledVector(kit.pose.u, -bob * e3).addScaledVector(kit.pose.r, Math.sin(e3 * Math.PI) * 0.5);
      spin += still ? 0 : dt * (0.7 + 5 * Math.sin(e3 * Math.PI)); const s3 = L.item * lerp(0.3, 0.98, e3);
      for (const m of round) { m.position.copy(a); m.quaternion.copy(q); m.scale.set(s3, (s3 * 366) / 361, 1); m.renderOrder = (e3 > 0.3 ? 8.6 : 7.05) + (m === hub ? 0.01 : 0); kit.show(m, e3 > 0.01 ? near : 0); }
      reel.rotateZ(-spin); hub.position.addScaledVector(kit.pose.f, -0.01);
      if (three.rise > 0.01) {
        run += still ? 0 : dt * 0.35;
        const pos = film.geometry.attributes.position, uv = film.geometry.attributes.uv, n = 33, half = (phone ? 0.06 : 0.15);
        b.copy(a).addScaledVector(kit.pose.r, s3 * 0.36); c.copy(three.mouth).addScaledVector(kit.pose.r, L.w * 0.28);      // off the reel's right side, down to the drawer
        for (let i = 0; i < n; i++) {
          const e = i / (n - 1), sway = Math.sin(e * 6 - time * 1.8) * 0.09 * Math.sin(e * Math.PI) + Math.sin(e * Math.PI) * (phone ? 0.12 : 0.62);
          const X = lerp(b.x, c.x, e) + kit.pose.r.x * sway, Y = lerp(b.y, c.y, e), Z = lerp(b.z, c.z, e) + kit.pose.r.z * sway;
          const w = half * (0.55 + 0.45 * Math.abs(Math.cos(e * 5 - time * 0.9)));
          pos.setXYZ(i, X - kit.pose.r.x * w, Y, Z - kit.pose.r.z * w); pos.setXYZ(i + n, X + kit.pose.r.x * w, Y, Z + kit.pose.r.z * w);
          uv.setX(i, e * 2.2 - run); uv.setX(i + n, e * 2.2 - run);
        }
        pos.needsUpdate = uv.needsUpdate = true;
      }
      kit.show(film, e3 > 0.02 ? near : 0);

      // what it is, on a slip under it
      kit.show(slips[1], under(slips[1], box.position, Math.min(two.rise, away), s2 * 0.72) ? near : 0);
      kit.show(slips[2], under(slips[2], reel.position, Math.min(three.rise, away), s3 * 0.72) ? near : 0);
      bits.update(dt, near);
    },
    leave() { what.leave(); script.reset(); shown = false; kit.hide(); hall.hide(); seen = 0; for (const d of drawers) { pull(d, false, true); d.spot.on = false; } },
    dispose() { live = false; what.dispose(); hall.dispose(); kit.dispose(); },
  };
}
