// Grok's toy: a team that is very easy to grow. The floor of the hangar has five places marked out. Touch the next empty one,
// or the big orb, and a new coworker hops out of it, its desk stands up in that place, its own job comes on, and one cord runs
// from the desk to the one computer they all work on. The first ones come by themselves, five is the whole team. A swelling
// runs down every cord to the computer now and then, and a light on its screen stands for each of them.
// At the first stop the five stand in front of the stack, and go back into the big one when the reader goes on.
import { CatmullRomCurve3, CylinderGeometry, Mesh, SphereGeometry, TubeGeometry, Vector3 } from 'three';
import { backOut, clamp01, easeIO, easeOut, lerp, smooth, span } from '../core/clock.js';
import { world } from '../worlds/index.js';
import { createFloors } from './_floors.js';
import { createKit, phoneWalk, preset, wings } from './_kit.js';

const UP = new Vector3(0, 1, 0), ORANGE = { glass: '#E8501F', rim: '#FFC9A8', glow: '#FF7A3C' };
const LINE = [[-2.7, 1.5, 0.74], [-1.5, 2.25, 0.62], [-0.1, 2.5, 0.8], [1.35, 2.2, 0.66], [2.55, 1.45, 0.72]];      // the team at the first stop: x, z, how large
const SEATED = 0.62, CORD = [0.9, 1.6];             // seconds after the touch: it has landed, and its cord runs
const FIRST = [[0, 0.3], [1, 1.5], [2, 2.7]];       // the ones that come by themselves, and when
// the picture of a desk with its chair: the part from the desk top down, how tall that is for its width, and where its top is
const DESK = { crop: [0, 0.4, 1, 1], tall: (0.6 * 415) / 472, top: (0.54 * 415) / 472 };

export function create({ ctx, el, inst, tower, x, touch, cam }) {
  const what = createFloors({ ctx, el, inst, tower, x, touch, own: true }), phone = ctx.phone, still = ctx.reduced, own = world('xai');
  const view = phone ? ctx.rig.orbit(10, 26.8, 7.4, [x, 1.75, 0.6], { cy: 0.372 }) : cam();
  const room = (at0, kind, cy, more) => ({ ...ctx.rig.world(at0, kind), cy, ...more }), stand = phone && phoneWalk(ctx.rig, [room(x, 'enter', 0.35), room(x, 'open', 0.285, { pos: [x - 0.1, 3, 31] }), view], room(4.2, 'enter', 0.27), ctx.rig.stops.row);
  const F = new Vector3(view.pos[0] - view.look[0], 0, view.pos[2] - view.look[2]).normalize(), R = new Vector3().crossVectors(UP, F), yaw = Math.atan2(F.x, F.z);
  const at = (r, f, h = 0, out = new Vector3()) => out.set(x, h, 0).addScaledVector(R, r).addScaledVector(F, f);
  const kit = createKit(ctx, () => view);
  wings(ctx, inst);

  // where they sit, right and forward of the stack as the last stop sees it. The computer stands at the back, so that nobody
  // hides it, and the first three make the front of the team
  const L = phone
    ? { k: 0.62, lift: 0.2, pc: [0, 1.75], cw: 1.5, seats: [[-1.56, 2.5], [1.56, 2.5], [0, 5.0], [1.6, 4.7], [-1.6, 4.7]] }
    : { k: 1, lift: 0.95, pc: [5.0, -2.2], cw: 2.3, seats: [[2.25, 2.3], [7.8, 2.4], [4.45, 3.75], [7.4, -2.0], [2.95, -2.2]] };
  const DW = 1.95 * L.k, TOP = DW * DESK.top, layer = (f) => 6 + (f + 4) * 0.1;      // cut-outs are painted from the back to the front

  // the hangar's steel panels have seams, and one of them would cross the words like a strike-out: a soft patch of the wall's
  // own light lies over them there. [stop, middle of it in the window, how large in windows, where in the walk it is needed]
  const veils = phone ? [] : [[0, 0.19, 0.34, 0.42, 0.62, 0.9], [1, 0.115, 0.27, 0.42, 0.62, 1.6], [2, 0.15, 0.25, 0.44, 0.6, 2.4]].map(([k, sx, sy, sw, sh, u]) => ({ k, sx, sy, sw, sh, u, mesh: kit.piece(ctx.textures.soft(), { order: -7.6, mask: true, tint: '#C9C0BC' }) }));
  const lay = () => {
    for (const q of veils) {
      const p = ctx.rig.pose(own.cams[q.k](ctx.rig, x)), f = p.look.clone().sub(p.pos).normalize(), r = new Vector3().crossVectors(f, UP).normalize(), up = new Vector3().crossVectors(r, f);
      const tall = 2 * Math.tan((p.fov * Math.PI) / 360), wide = (tall * window.innerWidth) / window.innerHeight;
      const d = f.addScaledVector(r, (q.sx - p.cx) * wide).addScaledVector(up, (p.cy - q.sy) * tall);
      const ox = p.pos.x - x, oz = p.pos.z - 12, a = d.x * d.x + d.z * d.z, b = ox * d.x + oz * d.z, far = (-b + Math.sqrt(b * b - a * (ox * ox + oz * oz - 33.4 * 33.4))) / a;      // where that line of sight meets the curved wall
      q.mesh.position.copy(p.pos).addScaledVector(d, far); q.mesh.lookAt(p.pos); q.mesh.scale.set(q.sw * wide * far, q.sh * tall * far, 1);
    }
  };
  lay();

  // the dawn comes in by the open door and lies on the floor before it
  const dawn = kit.piece(kit.paper(512, 768, (g, w, h) => {
    const fall = g.createLinearGradient(0, 0, 0, h); fall.addColorStop(0, 'rgba(0,0,0,0)'); fall.addColorStop(0.16, 'rgba(0,0,0,.9)'); fall.addColorStop(0.5, 'rgba(0,0,0,.6)'); fall.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = 'rgb(255,213,165)'; g.globalAlpha = 0.07;
    for (const [a, b] of [[0.31, 0.59], [0.64, 0.92]]) for (let i = 0; i < 28; i++) { const e = 0.04 - i * 0.003; g.beginPath(); g.moveTo((a - e) * w, 0); g.lineTo((b + e) * w, 0); g.lineTo((b + e - 0.26) * w, h); g.lineTo((a - e - 0.26) * w, h); g.closePath(); g.fill(); }      // soft edges: the same shape many times, each a little smaller
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.fillStyle = fall; g.fillRect(0, 0, w, h);
  }), { order: -6.45 });
  dawn.rotation.x = -Math.PI / 2; dawn.position.set(x + 6.2, 0.018, -10.4); dawn.scale.set(12, 17, 1);

  // ---- what they are made of
  const made = [], geos = [], mats = [];
  const keep = (list, m) => { list.push(m); return m; };
  const ball = keep(geos, new SphereGeometry(0.5, 32, 24)), foot = keep(geos, new CylinderGeometry(0.5, 0.5, 1, 20)), cordMat = keep(mats, ctx.mats.core(ORANGE, { side: 1 }));
  const solid = (geo, mat) => { const m = new Mesh(geo, mat); m.frustumCulled = false; m.visible = false; ctx.scene.add(m); made.push(m); return m; };
  const load = (name, mesh) => kit.file(name).then((t) => { if (t && mesh.parent) { mesh.material.uniforms.uMap.value = t; mesh.userData.r = t.image.height / t.image.width; } });

  const orbs = LINE.map(() => { const mat = keep(mats, ctx.mats.orb({ side: 1 })); mat.uniforms.uBody.value.set('#0B0B0D'); return { mesh: solid(ball, mat), shade: kit.shade('#14110F'), blink: 1 + Math.random() * 3 }; });

  // the one computer they share, with a light on its screen for each of them
  const back = layer(L.pc[1]), pcAt = at(...L.pc), pc = kit.piece(null, { order: back, pivot: [0.5, 0.95] }), pcShade = kit.shade('#14110F'), glow = kit.glow('#FF8A50', back + 0.004);
  load('layer-compute', pc);
  const lights = L.seats.map(() => kit.glow('#FF6A30', back + 0.006));
  const socket = solid(foot, cordMat);

  // a place on the floor for a coworker, painted there before it comes
  const place = kit.paper(512, 320, (g, w, h) => {
    g.strokeStyle = '#E8501F'; g.lineWidth = 13; g.lineCap = 'butt'; g.setLineDash([44, 26]);
    g.beginPath(); g.roundRect(16, 16, w - 32, h - 32, 34); g.stroke();
  });
  const desks = L.seats.map(([r, f], k) => {
    const foot0 = at(r, f), bay = kit.piece(place, { order: -6.42 }); bay.rotation.set(-Math.PI / 2, 0, yaw); bay.position.copy(foot0).setY(0.022).addScaledVector(F, -0.12 * L.k); bay.scale.set(2.35 * L.k, 1.5 * L.k, 1);
    const table = kit.piece(null, { order: layer(f), pivot: [0.5, 0.94], crop: DESK.crop }); load('windows-6', table);
    const job = kit.piece(null, { order: layer(f) + 0.01, pivot: [0.5, 0.94] }); load(`desks-${k + 1}`, job);
    const shade = kit.shade('#14110F'); shade.rotation.z = yaw; shade.position.copy(foot0).setY(0.026); shade.scale.set(DW * 1.5, 1.15 * L.k, 1);
    // its cord: from the computer over the floor to the back of the desk, with a little slack in it
    const a = pcAt.clone().setY(0.05).addScaledVector(F, 0.16), b = at(r + 0.1 * DW, f - 0.7 * L.k, 0.05), way = b.clone().sub(a), off = new Vector3().crossVectors(UP, way).normalize(), far = way.length();
    const p = (t, s) => a.clone().addScaledVector(way, t).addScaledVector(off, s);
    const bend = (k % 2 ? -1 : 1) * Math.min(0.5, far * 0.13), pts = [a, p(0.2, bend * 0.9), p(0.42, bend * 0.5)];
    if (k < 2 && !phone) { const c = p(0.56, -bend * 0.1), q = 0.27; for (let i = 0; i <= 7; i++) { const t = (i / 7) * Math.PI * 1.9 - 0.6; pts.push(c.clone().addScaledVector(way, (Math.sin(t) * q) / far).addScaledVector(off, (1 - Math.cos(t)) * q * Math.sign(bend)).setY(0.05 + 0.03 * (i > 3))); } }
    pts.push(p(0.78, -bend * 0.6), b, at(r + 0.18 * DW, f - 0.62 * L.k, TOP * 0.4), at(r + 0.2 * DW, f - 0.55 * L.k, TOP * 0.95));      // and up behind it
    const curve = new CatmullRomCurve3(pts), geo = keep(geos, new TubeGeometry(curve, 90, phone ? 0.036 : 0.05, 6, false));
    const cord = solid(geo, cordMat), bead = solid(ball, cordMat);
    return { foot: foot0, bay, table, job, shade, cord, bead, path: curve.getSpacedPoints(70), t: -1, seat: at(r - 0.18 * DW, f - 0.78 * L.k, TOP + 0.24 * L.k), stand: at(r + 0.22 * DW, f + 0.03, TOP - 0.05 * L.k), geo };
  });

  // a round paper button over the next empty place: one more
  const plus = kit.piece(kit.paper(256, 256, (g) => {
    g.shadowColor = 'rgba(30,16,6,.4)'; g.shadowBlur = 14; g.shadowOffsetY = 8; g.fillStyle = '#E8501F'; g.beginPath(); g.arc(128, 122, 100, 0, 7); g.fill();
    g.shadowColor = 'transparent'; g.fillStyle = '#FFF8EE'; g.fillRect(116, 68, 24, 108); g.fillRect(74, 110, 108, 24);
  }), { order: 9 }), plusShade = kit.shade('#14110F');

  // ---- state
  const CAR = own.props[0].x; let shadeOf, hung = false;
  let n = 0, wait = 0, since = 9, cheer = 9;
  const given = preset(ctx);
  if (given != null) { n = Math.min(5, given); for (let k = 0; k < n; k++) desks[k].t = 20 + k * 1.3; }
  const hire = () => {
    if (n >= 5) { cheer = 0; since = 0; return; }
    desks[n].t = still ? 20 + n : 0; n++; since = 0;
    if (n === 5) boss.label('The whole team hops');
  };
  const mine = () => { wait = 9; hire(); };         // after a touch the rest come only when they are asked for
  const nextAt = new Vector3(), bossAt = new Vector3();
  const next = touch.spot({ at: () => nextAt, w: 2.3 * L.k, h: 2.1 * L.k, label: 'Add a coworker', tap: mine });
  const boss = touch.spot({ at: () => bossAt, w: phone ? 1.7 : 2.3, h: phone ? 1.7 : 2.4, label: 'Have Grok call another coworker', tap: mine });
  if (n === 5) boss.label('The whole team hops');

  const v = new Vector3(), w = new Vector3(), mid = new Vector3(), look = new Vector3();
  const face = (mesh, turn = 0) => { mesh.quaternion.copy(ctx.camera.quaternion); if (turn) mesh.rotateZ(turn); };
  const put = (o, p, size, sx, sy, seen) => {
    o.mesh.visible = seen && size > 0.02;
    if (!o.mesh.visible) return;
    o.mesh.position.copy(p); o.mesh.scale.set(size * sx, size * sy, size * sx); o.mesh.lookAt(ctx.camera.position);
  };

  return {
    update(dt, on, near, u) {
      const c = tower.char, time = ctx.time, open = inst.open > 0.55, from = c.mesh.position;
      if (phone) { stand(u); c.step = 1.8; c.t *= 1 - smooth(span(u, 1.7, 2.1)); }      // on a phone the big one goes back up on the stack: the floor is the team's
      what.update(dt, u);
      // on a phone the board he hangs on lies under the title: there he hangs on the other side, smaller
      const pic = inst.parts.portrait;
      if (phone && pic && !hung) { hung = true; pic.position.set(3.38, 5.1, -21.5); pic.rotation.y = -0.1; pic.scale.setScalar(2.3 / own.portrait.h); }
      // the car drives off when the reader goes on from the first stop: it would stand behind the words of the floors
      const car = inst.parts.props[0], off = 9 * easeIO(span(u, 1.0, 1.5));
      if (car) { if (shadeOf === undefined && car.visible) shadeOf = inst.group.children.find((m) => m !== car && m.position.y < 0.05 && Math.abs(m.position.x - CAR) < 0.01 && Math.abs(m.position.z - car.position.z - 0.08) < 0.01) || null; car.position.x = CAR + off; if (shadeOf) shadeOf.position.x = CAR + off; }
      if (!phone) c.step = lerp(2.7, 2.42, easeIO(near));
      if (kit.look()) lay();
      for (const q of veils) kit.show(q.mesh, 0.93 * smooth(1.5 - Math.abs(u - q.u) / 0.4));
      kit.show(dawn, inst.open > 0.02 ? 0.74 + (still ? 0 : 0.06 * Math.sin(time * 0.5)) : 0);
      since += dt; cheer += dt;
      if (since < 0.4 && !still) c.scale = 1 - 0.09 * Math.sin((since / 0.4) * Math.PI * 2) * (1 - since / 0.4);
      else c.scale = 1 + 0.03 * Math.max(boss.hover, next.hover);

      // ---- at the last stop: who has been hired
      if (on && near > 0.96) {
        const was = wait; wait += dt;
        if (given == null) for (const [k, s] of FIRST) if (was < s && wait >= s && n === k) hire();
      }
      const here = smooth(span(near, 0.25, 0.9)), there = open && near > 0.02;
      let flash = 0, live = 0;
      for (let k = 0; k < 5; k++) {
        const d = desks[k], o = orbs[k];
        if (d.t >= 0) d.t += dt;
        const t = d.t, up = t < 0 ? 0 : backOut(span(t, 0.2, 0.62), 1.7) * here;
        // the place on the floor: the next one is the one that asks
        const asks = k === n && !still ? 0.16 * Math.sin(time * 3) : 0;
        kit.show(d.bay, there ? smooth(span(near, 0.35 + k * 0.05, 0.7 + k * 0.05)) * (k < n ? 0.5 : (k === n ? 0.84 : 0.55) + asks) : 0);
        const tb = d.table; tb.position.copy(d.foot); face(tb); tb.scale.set(DW * (0.6 + 0.4 * up), DW * DESK.tall * up, 1); kit.show(tb, there && up > 0.01 ? 1 : 0);
        const m = d.job, on1 = t < 0 ? 0 : backOut(span(t, 0.66, 0.98), 2) * here, jw = 1.0 * L.k;
        m.position.copy(d.stand); m.position.y *= Math.min(1.1, up); face(m, still ? 0 : 0.012 * Math.sin(time * 1.1 + k * 2)); m.scale.set(jw * (0.5 + 0.5 * on1), jw * (m.userData.r || 0.92) * on1, 1); kit.show(m, there && on1 > 0.01 ? 1 : 0);
        kit.show(d.shade, there ? 0.32 * clamp01(up) : 0);
        // the cord, and what runs along it
        const run = t < 0 ? 0 : easeIO(span(t, CORD[0], CORD[1])) * here;
        d.cord.visible = there && run > 0.01; d.geo.setDrawRange(0, Math.ceil(90 * run) * 36);
        const beat = t > CORD[1] ? ((t - CORD[1]) / 2.6 + k * 0.17) % 1 : 1, go = span(beat, 0, 0.42);
        d.bead.visible = there && here > 0.95 && !still && go > 0 && go < 1;
        if (d.bead.visible) { const i = (1 - go) * 69, j = Math.floor(i); d.bead.position.lerpVectors(d.path[j], d.path[Math.min(70, j + 1)], i - j); d.bead.scale.setScalar(0.25 * L.k); }
        if (t > CORD[1]) { live++; if (!still) flash = Math.max(flash, 1 - span(beat, 0.42, 0.62) - (beat < 0.42 ? 1 : 0)); }

        // ---- the coworker itself: in the line-up of the first stop, or at its desk
        const lx = LINE[k][0], lz = LINE[k][1], ls = LINE[k][2], came = smooth(span(u, 0.42 + k * 0.045, 0.7 + k * 0.045)), gone = smooth(span(u, 1.04 + k * 0.03, 1.3 + k * 0.03)), out = came * (1 - gone);
        let seen = false, s = 0, sx = 1, sy = 1, floor = 0;
        if (u < 1.5) {
          const wave = still ? 9 : (time * 0.9 - k * 0.16) % 4.2, hop = wave > 0 && wave < 0.42 ? Math.sin((wave / 0.42) * Math.PI) : 0;
          v.set(x + lx * (phone ? 0.68 : 1), 0, lz);
          s = ls * lerp(0.45, 1, out) * (phone ? 0.8 : 1); v.y = s / 2 + 0.02;
          v.lerpVectors(w.copy(from), v, out); v.y += Math.sin(Math.PI * out) * 1.3 + hop * 0.24 * out;
          const land = still ? 0 : Math.exp(-9 * Math.abs(wave - 0.45)) * 0.1; sx = 1 + land; sy = 1 - land;
          seen = open && out > 0.03; floor = smooth(span(out, 0.75, 1)) * (1 - hop * 0.6);
          look.set(ctx.input.x * 0.36, -ctx.input.y * 0.24 + 0.02, 1);
        } else if (t >= 0) {
          const e = clamp01(t / SEATED);
          s = 0.92 * L.k * lerp(0.35, 1, easeOut(e)) * here; mid.copy(d.seat); mid.y *= lerp(0.35, 1, here); v.lerpVectors(w.copy(from), mid, smooth(e)); v.y += Math.sin(Math.PI * e) * 2.1;
          const land = t > SEATED ? Math.exp(-7 * (t - SEATED)) * Math.cos((t - SEATED) * 22) * 0.2 : -0.12 * Math.sin(Math.PI * e);
          const type = still || t < 1.7 ? 0 : (Math.sin(time * 0.8 + k * 1.9) > 0.1 ? Math.abs(Math.sin(time * 9 + k)) * 0.035 : 0), jump = still ? 0 : cheer - k * 0.09;
          v.y += type + (jump > 0 && jump < 0.9 ? Math.abs(Math.sin((jump / 0.45) * Math.PI)) * (jump < 0.45 ? 0.55 : 0.25) : 0);
          sx = 1 + land; sy = 1 - land; seen = there;
          const busy = Math.sin(time * 0.31 + k * 2.4) > 0.55 || jump < 1 ? 0 : 1;
          look.set(lerp(ctx.input.x * 0.36, 0.42, busy), lerp(-ctx.input.y * 0.24, -0.14, busy), 1);
        }
        put(o, v, s, sx, sy, seen);
        if (seen) {
          o.blink -= dt; if (o.blink < -0.13) o.blink = 2 + ((time * 7.3 + k * 3.1) % 3.4);
          const m2 = o.mesh.material.uniforms; m2.uBlink.value = o.blink < 0 && !still ? 0.08 : 1; m2.uLook.value.lerp(look.normalize(), still ? 1 : 1 - Math.exp(-6 * dt));
        }
        o.shade.position.set(v.x, 0.03, v.z + 0.05); o.shade.scale.set(s * 1.5, s * 0.5, 1); kit.show(o.shade, seen ? 0.3 * floor : 0);
      }

      // ---- the one computer
      const drop = there ? backOut(span(near, 0.45, 0.95), 1.5) : 0, cw = L.cw, ch = cw * (pc.userData.r || 1.26), bump = still ? 0 : 0.025 * flash;
      pc.position.copy(pcAt); face(pc); pc.scale.set(cw * (0.7 + 0.3 * drop) * (1 + bump), ch * drop * (1 - bump), 1); kit.show(pc, drop > 0.01 ? 1 : 0);
      pcShade.position.copy(pcAt).setY(0.025).addScaledVector(F, 0.1); pcShade.scale.set(cw * 1.6, cw * 0.55, 1); kit.show(pcShade, 0.36 * clamp01(drop));
      mid.copy(pcAt).addScaledVector(kit.pose.u, ch * 0.73).addScaledVector(F, 0.03);
      glow.position.copy(mid); face(glow); glow.scale.set(cw * 1.5, cw * 1.2, 1); kit.show(glow, live ? (0.16 + 0.34 * flash) * here : 0);
      for (let k = 0; k < 5; k++) {
        const l = lights[k], o = desks[k].t > CORD[1] ? backOut(span(desks[k].t, CORD[1], CORD[1] + 0.3), 2) * here : 0;
        l.position.copy(mid).addScaledVector(kit.pose.r, (k - 2) * cw * 0.093); face(l); l.scale.setScalar(cw * 0.15 * o); kit.show(l, o > 0.02 ? 1 : 0);
      }
      socket.visible = there && live > 0 && drop > 0.5; if (socket.visible) { socket.position.copy(pcAt).addScaledVector(F, 0.16).setY(0.05); socket.scale.set(0.3, 0.1, 0.3); }

      // ---- the button over the next empty place
      const ask = on && near > 0.9 && n < 5 && (wait > 3.4 || given != null) ? 1 : 0, spare = desks[Math.min(4, n)].foot;
      plus.userData.k = lerp(plus.userData.k || 0, ask, still ? 1 : 1 - Math.exp(-7 * dt));
      const pk = plus.userData.k, ps = 1.05 * L.k * pk * (1 + 0.16 * next.hover + (still ? 0 : 0.04 * Math.sin(time * 3))), rise = still ? 0 : 0.07 * Math.sin(time * 2.2);
      nextAt.copy(spare).addScaledVector(kit.pose.u, L.lift);
      plus.position.copy(nextAt).addScaledVector(kit.pose.u, rise * L.k); face(plus, still ? 0 : 0.05 * Math.sin(time * 1.3)); plus.scale.set(ps, ps, 1); kit.show(plus, pk > 0.02 ? 1 : 0);
      plusShade.position.copy(spare).setY(0.03); plusShade.scale.set(1.1 * L.k, 0.5 * L.k, 1); kit.show(plusShade, 0.3 * pk * (1 - rise * 3));
      bossAt.copy(from);
      boss.on = on && near > 0.6 && !(still && n > 4); next.on = ask > 0;
    },
    leave() { what.leave(); kit.hide(); for (const m of made) m.visible = false; },
    dispose() { what.dispose(); kit.dispose(); for (const m of made) m.removeFromParent(); for (const g of geos) g.dispose(); for (const m of mats) m.dispose(); },
  };
}
