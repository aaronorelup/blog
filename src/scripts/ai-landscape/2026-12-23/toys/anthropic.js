// The toy of Claude's room: hand it over well. Four paper tags hang over the stack: which model, how hard it thinks, where it
// runs, and the prompt. Touch one: it lets go of its string, slides into its own floor and the floor lights up, a spark runs
// down the cord, and the thing being built grows: a crumpled ball, a hut, a house, a castle town. Touch a tag in the stack to
// take it out again.
import { Group, Vector3 } from 'three';
import { SKY } from '../../../../components/ai-landscape/2026-12-23/data/story.js';
import { backOut, clamp01, damp, easeIO, easeOut, lerp, smooth, span } from '../core/clock.js';
import { FLOOR } from '../scene/stack.js';
import { createFloors } from './_floors.js';
import { createKit, front, greeting, wings } from './_kit.js';

const FLOORS = [4, 3, 6, 0];                        // the floor each tag belongs to: Model, Harness (it holds the thinking), Compute, Interface
const FLY = 0.8, SPARK = 0.45, GROW = FLY + SPARK;  // seconds of one hand-over
const BUILT = [null, 'built-4', 'built-2', 'built-3', 'built-1'], RATIO = [0, 185 / 203, 259 / 334, 401 / 560, 477 / 560];

export function create({ ctx, el, inst, tower, x, touch, cam }) {
  const what = createFloors({ ctx, el, inst, tower, x, touch }), kit = createKit(ctx, cam), phone = ctx.phone;
  wings(ctx, inst);
  // the figure's picture has a wide empty foot, so it stood in the air above its own shadow: let it down, once
  const skin = tower.char.mesh.geometry;
  if (!skin.userData.sat) { skin.userData.sat = true; skin.translate(0, -0.085, 0); }
  const L = phone
    ? { hang: [0.15, 0.385, 0.62, 0.85], at: [0.13, 0.155, 0.13, 0.155], depth: 21, tag: 0.9, slot: 0.72, plot: [0.5, 0.745], size: [0, 0.46, 0.92, 1.4, 1.7] }
    : { hang: [0.572, 0.663, 0.754, 0.845], at: [0.2, 0.25, 0.19, 0.24], depth: 14.6, tag: 1.12, slot: 0.8, plot: [0.825, 0.885], size: [0, 0.95, 1.9, 3.0, 4.0] };

  // the tags
  const paper = (word) => kit.paper(480, 330, (g, w, h) => {
    const shape = () => { g.beginPath(); g.moveTo(96, 14); g.lineTo(w - 96, 14); g.lineTo(w - 18, 92); g.lineTo(w - 18, h - 24); g.lineTo(18, h - 24); g.lineTo(18, 92); g.closePath(); };
    g.shadowColor = 'rgba(60,30,12,.45)'; g.shadowBlur = 14; g.shadowOffsetY = 8;
    g.fillStyle = '#F7E2BC'; shape(); g.fill();
    g.shadowColor = 'transparent';
    g.lineWidth = 3; g.strokeStyle = 'rgba(140,84,40,.35)'; shape(); g.stroke();
    g.fillStyle = '#D97757'; g.beginPath(); g.arc(w / 2, 62, 30, 0, 7); g.fill();
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(w / 2, 62, 13, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#2A1A10'; g.font = '400 118px "Instrument Serif"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, w / 2, 200);
  });
  const tags = SKY.prompt.map((word, k) => {
    const t = { word, k, in: false, p: 0, hover: 0, back: 0, anchor: new Vector3(), pos: new Vector3(), home: new Vector3(), rig: new Group(), swing: 0 };
    t.string = kit.piece(null, { order: 7, plain: true, tint: '#7A5636', pivot: [0.5, 0], parent: t.rig });
    ctx.scene.add(t.rig);
    t.mesh = kit.piece(paper(word), { order: 8 + k * 0.01, pivot: [0.5, 0.19] });       // it turns round its hole
    t.spot = touch.spot({ at: () => t.mid, w: L.tag, h: L.tag * 0.7, label: `Hand it over: ${word}`, tap: () => { script.touched(); hand(t, !t.in); } });
    t.mid = new Vector3();
    return t;
  });

  // what is being built, the cord to it and the spark on the cord
  const plot = new Vector3(), shade = kit.shade('#5A3A1E'), glow = kit.glow('#FFC867', 4);
  const built = BUILT.map((name) => {
    if (!name) return null;
    const mesh = kit.piece(null, { order: 6, pivot: [0.5, 0.985] });
    kit.file(name).then((map) => { mesh.material.uniforms.uMap.value = map; });
    return mesh;
  });
  const cord = ctx.createThread({ color: '#2B211A', radius: phone ? 0.03 : 0.024, head: false });
  const spark = kit.glow('#FF9A5C', 9), bits = kit.bits(['#D97757', '#F1C27B', '#F7EBD3', '#8FA66B', '#7DA0C4'], 30);
  // paper birds that come once the town stands
  const wing = kit.paper(128, 64, (g) => { g.fillStyle = '#FFFDF6'; g.strokeStyle = 'rgba(90,58,30,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(64, 40); g.lineTo(4, 8); g.lineTo(46, 52); g.lineTo(64, 60); g.lineTo(82, 52); g.lineTo(124, 8); g.closePath(); g.fill(); g.stroke(); });
  const birds = Array.from({ length: 5 }, () => kit.piece(wing, { order: 7 }));

  let level = 0, last = 0, pop = 9, flock = 0, long = 1;
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  function place() {
    kit.ground(L.plot[0], L.plot[1], plot);
    for (const t of tags) { kit.at(L.hang[t.k], -0.05, L.depth, t.anchor); kit.at(L.hang[t.k], L.at[t.k], L.depth, t.home); }
    const from = a.set(x + FLOOR.w / 2 - 0.1, 0.05, FLOOR.w / 2 - 0.2), pts = [];
    for (let i = 0; i <= 22; i++) { const s = i / 22; pts.push(new Vector3().lerpVectors(from, plot, s).add(b.set(0, 0, Math.sin(s * Math.PI * 2) * (phone ? 0.12 : 0.34)))); }
    cord.points = pts; long = 0; for (let i = 1; i < pts.length; i++) long += pts[i].distanceTo(pts[i - 1]);
  }
  place();

  // the greeting: running a team of agents. Small ones of the figure on the stack line up beside it, and hop one after the other
  const hall = createKit(ctx, front(ctx, inst.cfg, x), tower);
  const TEAM = phone ? [[0.16, 0.575], [0.4, 0.6], [0.66, 0.58], [0.86, 0.62], [0.24, 0.69], [0.56, 0.7]] : [[0.668, 0.9], [0.732, 0.835], [0.786, 0.93], [0.842, 0.86], [0.905, 0.945]];
  const team = TEAM.map((at) => ({ mesh: hall.piece(null, { order: 6 + at[1], pivot: [0.5, 0.96] }), shade: hall.shade('#5A3A1E'), foot: hall.ground(at[0], at[1], new Vector3()) }));
  let seen = 0;
  function greet(dt, g, time, still) {
    if (g < 0.01) { if (seen) { seen = 0; hall.hide(); } return; }
    seen += dt;
    if (hall.look()) TEAM.forEach((at, k) => hall.ground(at[0], at[1], team[k].foot));
    const map = tower.char.mesh.material.uniforms.uMap.value, size = phone ? 0.52 : 1.02;
    team.forEach((one, k) => {
      const pop = still ? 1 : backOut(span(seen, 0.35 + k * 0.17, 0.85 + k * 0.17), 2) * g, turn = (time * 0.75 - k * 0.24) % 2.4, hop = still || turn < 0 ? 0 : Math.max(0, Math.sin(Math.PI * span(turn, 0, 0.36))), land = still || turn < 0 ? 0 : Math.max(0, Math.sin(Math.PI * span(turn, 0.36, 0.52)));
      one.mesh.material.uniforms.uMap.value = map;
      one.mesh.position.copy(one.foot).addScaledVector(hall.pose.u, 0.3 * hop); one.mesh.quaternion.copy(hall.pose.q); one.mesh.rotateZ(Math.sin(time * 1.4 + k * 2) * 0.04);
      one.mesh.scale.set(size * pop * (1 + 0.07 * land - 0.04 * hop), Math.max(0.001, size * pop * (1 - 0.09 * land + 0.06 * hop)), 1); hall.show(one.mesh, pop > 0.02 ? 1 : 0);
      one.shade.position.copy(one.foot).setY(0.03); one.shade.scale.set(size * 1.2 * pop * (1 - 0.25 * hop), size * 0.34, 1); hall.show(one.shade, 0.28 * pop * (1 - 0.4 * hop));
    });
  }

  function hand(t, into, still = false) {
    if (t.in === into) return;
    t.in = into; t.spot.label(into ? `Take it out: ${t.word}` : `Hand it over: ${t.word}`);
    if (still) { t.p = into ? GROW : 0; t.back = 0; }
  }
  const script = kit.script({ first: 0.9, gap: 2.4, next: (still) => { const t = tags.find((q) => !q.in); if (!t) return false; hand(t, true, still); return true; } });

  let shown = false;
  const clear = () => { shown = false; cord.show = 0; cord.update(); kit.hide(); for (const t of tags) t.spot.on = false; };

  return {
    update(dt, on, near, u) {
      what.update(dt, u);
      script.tick(dt, on);
      greet(dt, greeting(u), ctx.reduced ? 0 : ctx.time, ctx.reduced);
      if (near < 0.004) { if (shown) clear(); if (!on) return; }
      shown = true;
      if (kit.look()) place();
      const time = ctx.reduced ? 0 : ctx.time, still = ctx.reduced;
      tower.open = Math.max(tower.open, 0.2 * near);
      if (phone) { tower.char.step = lerp(tower.char.step, 1.42, near); tower.char.scale = lerp(tower.char.scale, 0.62, near); }
      // on the way in and out things come down, stand up and lie down: they are paper, never half there
      const rise = smooth(near * 1.1), flat = clamp01(near * 14);

      // the tags: swinging on their strings, on their way, or in the stack
      let count = 0;
      for (const t of tags) {
        t.p = still ? (t.in ? GROW : 0) : t.in ? Math.min(GROW + 1, t.p + dt) : Math.max(0, Math.min(t.p, FLY) - dt * 1.5);
        const f = tower.floors[FLOORS[t.k]], e = easeIO(t.p / FLY), away = clamp01(t.p / 0.18);
        if (t.p >= GROW || (t.in && still)) count++;
        t.swing = Math.sin(time * 1.25 + t.k * 1.9) * 0.05 * (1 - t.spot.hover) + Math.sin(script.age * 7 + t.k) * 0.12 * Math.exp(-script.age * 1.6);
        t.rig.position.copy(t.anchor).addScaledVector(kit.pose.u, (1 - rise) * (1 - easeIO(t.p / FLY)) * 2.6); t.rig.quaternion.copy(kit.pose.q); t.rig.rotateZ(t.swing);
        const len = t.anchor.distanceTo(t.home), pull = 1 - 0.8 * easeOut(away);
        t.string.scale.set(0.022, len * pull, 1); kit.show(t.string, flat);
        a.set(0, -len, 0).applyQuaternion(t.rig.quaternion).add(t.rig.position);                // where it hangs
        const w = L.tag * L.slot;
        // where it goes: into its own floor from the right, like a bookmark, with its word still to be read
        c.set(x + FLOOR.w / 2 - 0.06, f.y, phone ? FLOOR.w / 2 : -FLOOR.w / 2 + 0.1).addScaledVector(kit.pose.r, w * (phone ? 0.1 : 0.3 + 0.12 * (t.k % 2))).addScaledVector(kit.pose.u, w * 0.215 + (t.k === 1 ? 0.15 : t.k === 0 ? -0.1 : 0));      // (two of them go in one under the other: a little apart)
        b.lerpVectors(a, c, 0.45).addScaledVector(kit.pose.u, 0.9).addScaledVector(kit.pose.f, -1.2);
        t.pos.copy(a).multiplyScalar((1 - e) * (1 - e)).addScaledVector(b, 2 * e * (1 - e)).addScaledVector(c, e * e);
        const size = L.tag * lerp(1 + 0.1 * t.spot.hover, L.slot * (1 + 0.12 * t.spot.hover) * (0.2 + 0.8 * rise), e);
        t.mesh.position.copy(t.pos); t.mesh.quaternion.copy(kit.pose.q); t.mesh.rotateZ(t.swing * (1 - e) - Math.sin(e * Math.PI) * 0.5);
        t.mesh.scale.set(size, size * 330 / 480, 1);
        kit.show(t.mesh, flat);
        t.mid.copy(t.pos).addScaledVector(kit.pose.u, -size * 0.2);
        t.spot.w = size; t.spot.h = size * 0.66; t.spot.on = on && near > 0.6;
        // the floor takes it, and lights up
        const hit = t.p - FLY;
        if (hit > -0.05) f.lit = Math.max(f.lit || 0, near * (0.75 + 0.25 * Math.exp(-Math.max(0, hit) * 3)));
      }

      // it is built: the old one folds away, the new one springs up in a flurry of paper
      if (count !== level) { last = level; level = count; pop = still ? 9 : 0; if (level > last && on) bits.burst(a.copy(plot).addScaledVector(kit.pose.u, 0.4 * L.size[level]).addScaledVector(kit.pose.f, -0.5), 0.7 + 0.35 * level); }
      pop += dt;
      const gone = clamp01(pop / 0.13), up = pop < 0.1 ? 0 : backOut((pop - 0.1) / 0.55, 2.1), settle = pop > 0.65 ? 1 : up;
      built.forEach((mesh, k) => {
        if (!mesh) return;
        const s = (k === level ? settle : k === last && gone < 1 ? 1 - gone : 0) * rise;
        mesh.position.copy(plot); mesh.quaternion.copy(kit.pose.q);
        const breathe = k === level ? 1 + Math.sin(time * 1.6) * 0.006 : 1, w = L.size[k];
        mesh.scale.set(w * (0.55 + 0.45 * s), Math.max(0.001, w * RATIO[k] * s * breathe), 1);
        kit.show(mesh, s > 0.01 ? flat : 0);
      });
      const wide = lerp(L.size[last], L.size[level], smooth(pop / 0.4));
      shade.position.copy(plot).setY(0.03); shade.scale.set(wide * 1.25, wide * 0.42, 1); kit.show(shade, wide > 0.1 ? 0.34 * near : 0);
      glow.position.copy(plot).addScaledVector(kit.pose.u, L.size[level] * 0.42).addScaledVector(kit.pose.f, 0.6); glow.quaternion.copy(kit.pose.q);
      glow.scale.setScalar(L.size[level] * 1.9); kit.show(glow, near * (level === 4 ? 0.5 * smooth(pop / 1.2) : 0.3 * Math.exp(-pop * 2.5) * (level > 0 ? 1 : 0)));
      bits.update(dt, near);

      // the cord lies down as you arrive, and carries a spark for every tag that goes in
      const laid = still ? 1 : easeIO(span(script.age, 0.1, 0.9));
      const reach = 1 - (0.4 * wide) / long;                                              // it ends at the foot of what stands there
      cord.head = laid * reach; cord.show = phone ? 0 : near * (on ? 1 : near);      // (on a phone what is built stands in front of the stack, right where it would lie)
      cord.update();
      let run = -1;
      for (const t of tags) if (t.in && t.p > FLY && t.p < GROW) run = (t.p - FLY) / SPARK;
      if (run >= 0) { const at = run * reach * (cord.points.length - 1), i = Math.min(cord.points.length - 2, Math.floor(at)); spark.position.lerpVectors(cord.points[i], cord.points[i + 1], at - i); spark.position.y += 0.1; spark.quaternion.copy(kit.pose.q); spark.scale.setScalar(phone ? 0.7 : 1.25); }
      kit.show(spark, run >= 0 ? near : 0);

      flock = still ? (level === 4 ? 1 : 0) : damp(flock, level === 4 && pop > 0.5 ? 1 : 0, 1.4, dt);
      birds.forEach((m, k) => {
        const s = time * (0.42 + k * 0.03) + k * 1.31, w = L.size[4];
        m.position.copy(plot).addScaledVector(kit.pose.u, w * (0.78 + 0.1 * Math.sin(s * 1.7 + k))).addScaledVector(kit.pose.r, Math.cos(s) * w * 0.52 * (1.5 - 0.5 * flock)).addScaledVector(kit.pose.f, Math.sin(s) * w * 0.3);
        m.quaternion.copy(kit.pose.q); m.rotateZ(-Math.sin(s) * 0.25);
        const z = w * 0.085 * (1 - 0.25 * Math.sin(s)); m.scale.set(z, z * 0.5 * (0.35 + 0.65 * Math.abs(Math.sin(time * 5.2 + k * 2))), 1);
        kit.show(m, near * flock);
      });
    },
    leave() { what.leave(); script.reset(); clear(); hall.hide(); seen = 0; for (const t of tags) hand(t, false, true); level = last = 0; pop = 9; flock = 0; },
    dispose() { what.dispose(); cord.dispose(); for (const t of tags) t.rig.removeFromParent(); hall.dispose(); kit.dispose(); },
  };
}
