// Meta's toy: let Muse run an errand. The blue ribbon of the room's sky lies on the floor as a road: past the stack, once
// around in a loop, up to a house in a cloud. Touch Muse, or the note over it that shows what is wanted, and off it goes,
// upside down through the loop, and comes home with the thing, which lands on the stack. Four errands, never the same twice
// in a row. The first one it runs by itself.
// At the first stop a price tag drops onto the stack, with the word the section's own price list has for its first price.
import { BufferGeometry, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, Vector3 } from 'three';
import { backOut, clamp01, easeIO, easeOut, lerp, smooth, span } from '../core/clock.js';
import { $$ } from '../core/dom.js';
import { WALL } from '../scene/world.js';
import { world } from '../worlds/index.js';
import { createFloors } from './_floors.js';
import { createKit, preset, wings } from './_kit.js';

const BLUE = { glass: '#2E86D2', rim: '#DCEEFF', glow: '#2E86D2' };
const UP = new Vector3(0, 1, 0);
const RIB = 0.62;                                   // how wide the ribbon is
// banks of paper cloud along the foot of the sky, so that it ends in cloud and not in a line. The large one stands before the
// painted watch, which the floor would cut in half: x, how far before the wall, how wide, turned round, tint
const SKY = [[-14.5, 0.9, 6, 1, '#DCE8F5'], [17.5, 1.6, 8, 1, '#DCE8F5'], [3.2, 1, 7.5, 1, '#E6EFF9'], [10.7, 1, 11, -1, '#F1F6FC'], [14.8, 4.2, 6.2, 1, '#FFFFFF'], [-15.5, 4.7, 7, -1, '#FFFFFF']];
// the errand, in seconds: a nod, down the road, up into the loop, a moment upside down, down, up to the door, inside, home, the throw
const T = { go: 0.42, loop: 1.2, top: 1.85, fall: 2.3, out: 2.72, door: 3.55, back: 4.5, home: 6.35, land: 7.0 };

// A phone's own way through a room: three views, a little lower in the window than the room's own, so the figure on the stack
// clears the title. The same times as core/walk.js: rest, move, rest
export const phoneWalk = (rig, views, from, to) => (u) => {
  const [a, b, c] = views;
  if (u < 0.95) rig.mix(from, a, easeIO(span(u, 0, 0.9)));
  else if (u < 1.6) rig.mix(a, b, smooth(span(u, 1.05, 1.5)));
  else if (u < 2.25) rig.mix(b, c, smooth(span(u, 1.7, 2.15)));
  else rig.mix(c, to, easeIO(span(u, 2.3, 3.1)));
};

export function create({ ctx, el, inst, tower, x, touch, cam }) {
  const what = createFloors({ ctx, el, inst, tower, x, touch, own: true }), phone = ctx.phone, own = world('meta'), art = own.art;
  // right and forward on the floor as the last stop sees them, so the road lies the same way in every window
  const view = phone ? ctx.rig.orbit(-18, 27, 7.2, [x + 0.1, 2.5, 0], { cy: 0.355 }) : cam();
  const room = (at0, kind, cy, more) => ({ ...ctx.rig.world(at0, kind), cy, ...more }), stand = phone && phoneWalk(ctx.rig, [room(x, 'enter', 0.35), room(x, 'open', 0.285, { pos: [x - 0.1, 3, 31] }), view], room(0, 'enter', 0.27), room(x, 'enter', 0.27));
  const F = new Vector3(view.pos[0] - view.look[0], 0, view.pos[2] - view.look[2]).normalize(), R = new Vector3().crossVectors(UP, F);
  const at = (r, f, h = 0, out = new Vector3()) => out.set(x, h, 0).addScaledVector(R, r).addScaledVector(F, f);
  const kit = createKit(ctx, () => view);
  wings(ctx, inst);

  const L = phone
    ? { home: [-1.35, 2.7], via: [[-0.7, 3.5], [0.2, 3.35]], loop: [1.1, 2.6], rad: 0.78, turn: 0.5, drift: 0.6, on: [[2.0, 1.3, 0.35], [1.9, -0.8, 1.8]], house: [1.3, -2.6, 3.35], hw: 2.0, size: 1.15, item: 0.72 }
    : { home: [-2.75, 2.35], via: [[-1.3, 3.25], [0.7, 3.0]], loop: [2.85, 2.0], rad: 1.2, turn: 0.52, drift: 0.85, on: [[5.1, 0.5, 0.12], [6.2, -1.7, 0.7]], house: [5.6, -4.4, 1.5], hw: 3.5, size: 1.62, item: 0.92 };

  // ---- the road: points, the way up from it, and how far along each one is
  const P = [], N = [], S = [], len = [0];
  const heading = at(Math.cos(L.turn), -Math.sin(L.turn)).sub(at(0, 0)).normalize(), across = new Vector3().crossVectors(UP, heading);
  const curve = (pts, first) => {
    const c = pts.map((p) => at(...p)), n = 16, v = (i) => c[Math.max(0, Math.min(c.length - 1, i))];
    for (let i = 0; i < c.length - 1; i++) for (let k = first && !i ? 0 : 1; k <= n; k++) {
      const t = k / n, a = v(i - 1), b = v(i), d = v(i + 1), e = v(i + 2);
      const q = (m) => 0.5 * (2 * b[m] + (d[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * t * t + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * t * t * t);
      P.push(new Vector3(q('x'), q('y'), q('z')));
    }
  };
  const h2 = [Math.cos(L.turn), -Math.sin(L.turn)], s2 = [-Math.sin(L.turn), -Math.cos(L.turn)];      // the loop's own two directions, as right and forward
  curve([L.home, ...L.via, [L.loop[0] - h2[0] * L.rad * 0.9, L.loop[1] - h2[1] * L.rad * 0.9], L.loop], true);
  const i0 = P.length - 1, turns = 56;
  for (let k = 1; k <= turns; k++) {
    const a = (k / turns) * 2 * Math.PI;
    P.push(at(...L.loop).addScaledVector(heading, Math.sin(a) * L.rad).addScaledVector(across, L.drift * smooth(k / turns)).setY(L.rad * (1 - Math.cos(a))));
  }
  const i1 = P.length - 1, o = [L.loop[0] + s2[0] * L.drift, L.loop[1] + s2[1] * L.drift];
  curve([o, [o[0] + h2[0] * L.rad * 1.1, o[1] + h2[1] * L.rad * 1.1, 0.02], ...L.on, L.house], false);
  const n = P.length, v = new Vector3(), w = new Vector3();
  for (let i = 0; i < n; i++) {
    v.subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]).normalize();
    const side = i > i0 && i < i1 ? across.clone() : new Vector3().crossVectors(UP, v).normalize();
    S.push(side); N.push(new Vector3().crossVectors(v, side).normalize());
    if (i) len.push(len[i - 1] + P[i].distanceTo(P[i - 1]));
  }
  for (const p of P) p.y += 0.03;
  const whole = len[n - 1], sA = len[i0] / whole, sTop = len[Math.round((i0 + i1) / 2)] / whole, sB = len[i1] / whole;
  // where a share of the road is: into p, and the way up there into q
  const along = (s, p, q) => {
    const d = clamp01(s) * whole; let i = 0;
    while (i < n - 2 && len[i + 1] < d) i++;
    const t = (d - len[i]) / Math.max(1e-5, len[i + 1] - len[i]);
    p.lerpVectors(P[i], P[i + 1], t); q.lerpVectors(N[i], N[i + 1], t).normalize();
  };
  const pos = [], nor = [], idx = [];
  for (let i = 0; i < n; i++) {
    for (const k of [-0.5, 0.5]) { v.copy(P[i]).addScaledVector(S[i], k * RIB); pos.push(v.x, v.y, v.z); nor.push(N[i].x, N[i].y, N[i].z); }
    if (i) { const a = 2 * i - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
  const paper = ctx.mats.core(BLUE, { side: 1 }); paper.side = DoubleSide;
  const road = new Mesh(geo, paper), roll = new Mesh(new CylinderGeometry(1, 1, RIB, 28), paper);      // what is not laid yet is still on the roll
  road.frustumCulled = roll.frustumCulled = false; road.visible = roll.visible = false;
  // a line of dashes down its middle, so that it is a road at first sight. ends: how far along each of them is over
  const dash = { on: 0.3, off: 0.26, half: 0.035, parts: 4 }, ends = [], line = new BufferGeometry(), lineAt = [], lineIdx = [];
  for (let d = 0.34; d + dash.on < whole - 0.4; d += dash.on + dash.off) {
    for (let j = 0; j <= dash.parts; j++) {
      const s = (d + (dash.on * j) / dash.parts) / whole; along(s, v, w);
      let i = 0; while (i < n - 2 && len[i + 1] < s * whole) i++;
      v.addScaledVector(w, 0.012);
      for (const k of [-dash.half, dash.half]) lineAt.push(v.x + S[i].x * k, v.y + S[i].y * k, v.z + S[i].z * k);
      if (j) { const a = lineAt.length / 3 - 4; lineIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    ends.push(d + dash.on);
  }
  line.setAttribute('position', new Float32BufferAttribute(lineAt, 3)); line.setIndex(lineIdx); line.computeVertexNormals();
  const white = ctx.mats.paper(null, { side: 1, plain: true, tint: '#F3F8FF' }), dashes = new Mesh(line, white);
  dashes.frustumCulled = false; dashes.visible = false;
  ctx.scene.add(road, roll, dashes);

  // ---- the sky's foot: banks of cloud cut from the room's own paper cloud (art.fore) with its ribbon left out, and its left end
  // laid behind the right one, where the ribbon was
  const banks = SKY.map(([bx, out, wide, way, tint], k) => {
    const z = WALL.radius - WALL.behind - Math.sqrt(WALL.radius * WALL.radius - bx * bx) + out, mesh = kit.piece(null, { order: -6.9 + k * 0.02, pivot: [0.5, 1], tint }), shade = kit.shade('#5D7FA6');
    mesh.rotation.y = -Math.asin(bx / WALL.radius); shade.rotation.z = mesh.rotation.y;      // along the curved wall, or its ends would stand in it
    shade.renderOrder = -6.96; shade.position.set(x + bx, 0.02, z + 0.5); shade.scale.set(wide * 1.15, wide * 0.2, 1);
    return { mesh, shade, x: x + bx, z, wide, way };
  });
  if (art.fore) ctx.textures.load(art.fore).then((tex) => {
    if (!tex || !banks[0].mesh.parent) return;
    const near = (a, b, cx, cy, r) => Math.hypot(a - cx, b - cy) < r, tall = 352 / 499;      // in the picture's own 1500 by 499
    const front = kit.cut(tex, (r, g, b, u0, v0) => {
      const a = u0 * 1500, c = v0 * 499;
      return c < 352 && (a < 790 || near(a, c, 745, 135, 125) || near(a, c, 893, 205, 69) || near(a, c, 820, 290, 88)) ? 1.6 - (b - r) * 10 : 0;
    }).image;
    const map = kit.paper(1180, 352, (g, a, b) => {
      const img = ctx.textures.picture(tex), cw = (330 / 1500) * img.width, ch = tall * img.height;
      g.save(); g.translate(a, 0); g.scale(-1, 1); g.drawImage(img, 0, 0, cw, ch, 0, 0, 330, b); g.restore();
      g.shadowColor = 'rgba(60,85,120,.45)'; g.shadowBlur = 16; g.shadowOffsetX = 5; g.globalCompositeOperation = 'source-over';
      g.drawImage(front, 0, 0, front.width, ch, 0, 0, 1500, b);
      g.shadowColor = 'transparent'; g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, 0, a, b);
    });
    for (const q of banks) q.mesh.material.uniforms.uMap.value = map;
  });

  // ---- the pieces
  const file = (name, mesh, then) => kit.file(name).then((t) => { if (t && mesh.parent) { mesh.material.uniforms.uMap.value = t; mesh.userData.r = t.image.height / t.image.width; if (then) then(t); } });
  const muse = kit.piece(null, { order: 7 }), museShade = kit.shade('#1C2B33');
  let ready = false;
  ctx.textures.load(ctx.quality.name === 'high' ? art.hero : art.heroSmall || art.hero).then((t) => { if (t && muse.parent) { muse.material.uniforms.uMap.value = t; ready = true; } });
  const house = kit.piece(null, { order: 5, pivot: [0.633, 0.86] }), houseShade = kit.shade('#1C2B33'), light = kit.glow('#FFC24A', 5.5), loopShade = kit.shade('#1C2B33');
  file('windows-5', house);
  const things = [1, 2, 3, 4].map((k) => { const mesh = kit.piece(null, { order: 7.2, pivot: [0.5, 0.96] }); file(`errand-${k}`, mesh); return { mesh, how: 'home', t: 0, from: new Vector3() }; });
  // the note over it: a speech bubble cut from white paper
  const bubble = kit.piece(kit.paper(440, 360, (g) => {
    g.shadowColor = 'rgba(28,43,51,.34)'; g.shadowBlur = 16; g.shadowOffsetY = 9; g.fillStyle = '#FFFDF8';
    g.beginPath(); g.moveTo(66, 24); g.lineTo(374, 20); g.quadraticCurveTo(418, 22, 416, 66); g.lineTo(412, 214); g.quadraticCurveTo(410, 256, 368, 256); g.lineTo(158, 260); g.quadraticCurveTo(120, 296, 62, 326); g.quadraticCurveTo(92, 292, 98, 260); g.lineTo(68, 259); g.quadraticCurveTo(26, 258, 26, 214); g.lineTo(24, 66); g.quadraticCurveTo(24, 26, 66, 24); g.closePath(); g.fill();
  }), { order: 8 }), wish = things.map((_, k) => { const m = kit.piece(null, { order: 8.2 }); file(`errand-${k + 1}`, m); return m; });
  const bits = kit.bits(['#2E86D2', '#FFFFFF', '#F2B9C6', '#F0C25A', '#9CC9F2'], 24);
  const slot = [[-0.82, 0.3], [-0.02, -0.5], [0.8, 0.28], [0.02, 0.62]].map(([r, f]) => at(phone ? r * 0.85 : r, f));

  // the price tag of the first stop, hung over the front edge of the stack
  const tag = new Group(); ctx.scene.add(tag);
  const wood = kit.piece(null, { order: 9, pivot: [0.5, 0.04], parent: tag }), ink = kit.piece(null, { order: 9.1, parent: tag });
  file('shop-1', wood);
  const word = $$('[data-beat="s1"] *', el).find((m) => !m.children.length && !m.closest('ol') && m.textContent.trim())?.textContent.trim() || '';
  const free = $$('[data-beat="s1"] *', el).map((m) => (m.children.length ? '' : m.textContent.trim())).find((t) => /^free$/i.test(t)) || word;
  document.fonts.load('400 100px "Instrument Serif"').catch(() => {}).then(() => {
    if (!ink.parent) return;
    ink.material.uniforms.uMap.value = kit.paper(512, 256, (g, a, b) => { g.font = '400 210px "Instrument Serif"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3A1E0C'; g.fillText(free, a / 2, b / 2 + 8, a - 20); });
  });
  const swing = { a: 0.5, v: 0, last: 0 };

  // ---- state
  let run = -1, k = 0, begun = false, wait = 0, idle = 0, hop = 9, again = false, inside = 9;
  const given = preset(ctx);
  if (given != null) { for (let i = 0; i < given; i++) { things[i % 4].how = 'down'; things[i % 4].t = 9; } k = given; begun = true; }
  const full = () => things.every((th) => th.how === 'down');
  const start = () => {
    if (run >= 0) { again = true; return; }
    if (full()) things.forEach((th, i) => { th.how = 'off'; th.t = -0.09 * i; });      // the stack is full: they pop off and it starts over
    hop = 0;
    if (ctx.reduced) { const th = things[k % 4]; th.how = 'down'; th.t = 9; k++; return; }
    run = 0; inside = 9;
  };
  const finish = () => { if (run < 0) return; const th = things[k % 4]; th.how = 'down'; th.t = 9; k++; run = -1; again = false; };
  // how far along the road at a second of the errand
  const where = (t) => {
    if (t < T.go) return 0;
    if (t < T.loop) return sA * Math.pow((t - T.go) / (T.loop - T.go), 1.5);
    if (t < T.top) return lerp(sA, sTop, easeOut((t - T.loop) / (T.top - T.loop)));
    if (t < T.fall) return sTop + 0.004 * Math.sin((t - T.top) * 24);
    if (t < T.out) return lerp(sTop, sB, Math.pow((t - T.fall) / (T.out - T.fall), 1.8));
    if (t < T.door) return lerp(sB, 1, 1 - Math.pow(1 - (t - T.out) / (T.door - T.out), 1.5));
    if (t < T.back) return 1;
    return 1 - easeIO((t - T.back) / (T.home - T.back)) * 0.35 - smooth((t - T.back) / (T.home - T.back)) * 0.65;
  };

  const p = new Vector3(), q = new Vector3(), r = new Vector3(), foot = new Vector3(), homeAt = at(L.home[0], L.home[1], 0.03), spotAt = new Vector3();
  const spot = touch.spot({ at: () => spotAt, w: L.size * 2, h: L.size * 2.1, label: 'Send Muse on an errand', tap: () => { begun = true; start(); } });
  const turnOf = (up) => Math.atan2(-up.dot(r.setFromMatrixColumn(ctx.camera.matrixWorld, 0)), up.dot(r.setFromMatrixColumn(ctx.camera.matrixWorld, 1)));
  const face = (mesh, turn = 0) => { mesh.quaternion.copy(ctx.camera.quaternion); if (turn) mesh.rotateZ(turn); };
  let string = null, hookY = 0;
  const foreShade = kit.shade('#1C2B33');

  return {
    update(dt, on, near, u) {
      const c = tower.char, open = inst.open > 0.999, time = ctx.time, still = ctx.reduced;
      if (phone) { stand(u); c.step = 1.8; }
      what.update(dt, u);
      if (u > 2.4) c.t = 1 - easeIO(span(u, 2.42, 2.78));      // back on the stack before the room closes around it
      // the portrait hangs from the sky on a string, as the other things up there do, and turns a little in the air. On a phone it
      // hangs beside the figure, smaller, and is drawn up before the road takes the window
      const pic = inst.parts.portrait;
      if (pic && !string) {
        string = new Mesh(new CylinderGeometry(0.022, 0.022, 16, 6), ctx.mats.paper(null, { side: 1, plain: true, tint: '#FFFFFF' })); string.position.set(0, own.portrait.h / 2 + 7.9, 0.02); string.renderOrder = -7.1; pic.add(string);
        if (phone) { pic.position.set(3.3, 5.1, -21.4); pic.rotation.y = -0.1; pic.scale.setScalar(2.4 / own.portrait.h); }
        hookY = pic.position.y;
      }
      if (pic) pic.position.y = hookY + (phone ? 7 * easeIO(span(u, 1.62, 2.0)) : 0);
      if (pic && !still) pic.rotation.z = 0.012 * Math.sin(time * 0.6);

      // the clouds stand still and breathe, each at its own pace
      for (let i = 0; i < banks.length; i++) {
        const q = banks[i], drift = still ? 0 : 0.16 * Math.sin(time * 0.23 + i * 1.9);
        q.mesh.position.set(q.x + drift, still ? 0 : -0.05 + 0.05 * Math.sin(time * 0.31 + i), q.z); q.mesh.scale.set(q.wide * q.way, q.wide * 0.2983, 1);
        kit.show(q.mesh, inst.open > 0.02 ? 1 : 0); kit.show(q.shade, q.mesh.visible ? 0.2 : 0);
      }
      // the bank of cloud with the loop of ribbon is for the first stop: it drifts off before the names of the floors come
      const fore = inst.parts.fore, away = easeIO(span(u, 1.0, 1.5));
      if (fore) {
        fore.visible = !phone && away < 1 && !!fore.material.uniforms.uMap.value;
        fore.position.x = own.fore.x + 10 * away + (still ? 0 : 0.06 * Math.sin(time * 0.4));
        foreShade.position.set(x + fore.position.x, 0.02, own.fore.z - 0.15); foreShade.scale.set(own.fore.w * 1.1, 0.9, 1); kit.show(foreShade, fore.visible ? 0.22 : 0);
      }

      // ---- the price tag
      const hung = smooth(span(u, 0.6, 0.86)) * (1 - smooth(span(u, 1.04, 1.34)));
      tag.visible = hung > 0.01 && inst.open > 0.6;
      if (tag.visible) {
        if (!still) { swing.v += (-30 * Math.sin(swing.a) - 1.5 * swing.v - (hung - swing.last) / Math.max(dt, 0.004) * 1.6 + ctx.input.x * 0.5) * dt; swing.a += swing.v * dt; } else swing.a = 0;
        tag.position.set(x + (phone ? 0.35 : 0.42) + (1 - hung) * 3.2, tower.height + 0.05 + (1 - hung) * 4, 1.32);
        tag.rotation.z = swing.a;                                // flat along the front of the stack
        const tw = phone ? 1.3 : 1.42, th = tw * (wood.userData.r || 1.48);
        wood.scale.set(tw, th, 1); kit.show(wood, 1);
        ink.scale.set(tw * 0.8, tw * 0.4, 1); ink.position.set(0, -th * 0.655, 0.01); kit.show(ink, 1);
      } else { swing.a = 0.5; swing.v = 0; }
      swing.last = hung;

      // ---- the road and the house in the cloud
      const laid = smooth(span(near, 0.12, 0.92));
      road.visible = near > 0.12 && open; roll.visible = road.visible && laid < 0.995;
      if (road.visible) {
        const i = Math.max(1, Math.min(n - 1, Math.ceil(laid * (n - 1))));
        geo.setDrawRange(0, i * 6);
        let done = 0; while (done < ends.length && ends[done] <= len[i]) done++;
        dashes.visible = done > 0; line.setDrawRange(0, done * dash.parts * 6);
        if (roll.visible) { const rad = (0.07 + 0.24 * Math.sqrt(1 - laid)) * smooth(laid / 0.05); roll.scale.set(rad, 1, rad); roll.quaternion.setFromUnitVectors(UP, S[i]); roll.position.copy(P[i]).addScaledVector(N[i], rad); }
        loopShade.position.copy(at(L.loop[0], L.loop[1], 0.02, v)); loopShade.scale.set(L.rad * 2.6, 0.9, 1); kit.show(loopShade, 0.2 * smooth(span(laid, 0.5, 0.8)));
      } else { kit.show(loopShade, 0); dashes.visible = false; }
      const up = open ? backOut(span(near, 0.55, 0.98), 1.6) : 0;
      inside += dt;
      const bump = still ? 0 : Math.exp(-3.2 * inside) * Math.sin(inside * 21) * 0.09, busy = run > T.door && run < T.back ? 1 : 0;
      at(L.house[0], L.house[1], L.house[2] + (still ? 0 : 0.05 * Math.sin(time * 0.9)), v);
      house.position.copy(v); face(house, busy && !still ? 0.05 * Math.sin(time * 19) : 0);
      house.scale.set(L.hw * up * (1 + bump), L.hw * (house.userData.r || 0.74) * up * (1 - bump), 1);
      kit.show(house, up > 0.01 ? 1 : 0);
      houseShade.position.set(v.x, 0.02, v.z); houseShade.scale.set(L.hw * 0.95, 0.9, 1); kit.show(houseShade, phone ? 0 : 0.16 * up);
      light.position.copy(house.position).addScaledVector(kit.pose.r, -L.hw * 0.31).addScaledVector(kit.pose.u, L.hw * 0.33); face(light); light.scale.setScalar(L.hw * (0.42 + 0.12 * busy));
      kit.show(light, up * (0.28 + busy * 0.5 * (still ? 1 : 0.7 + 0.3 * Math.sin(time * 13))));

      // ---- the errand
      if (on && near > 0.96) { wait += dt; if (!begun && wait > 1.25) { begun = true; start(); } } else wait = 0;
      if (near < 0.03) { finish(); if (!on) hop = 9; }
      hop += dt; idle = run < 0 ? idle + dt : 0;
      if (run >= 0) {
        const was = run; run += dt;
        if (was < T.door && run >= T.door) inside = 0;
        if (was < T.back && run >= T.back) inside = 0;
        const th = things[k % 4];
        if (run >= T.back && th.how !== 'throw') { th.how = 'held'; }
        if (run >= T.home && th.how === 'held') { th.how = 'throw'; th.t = 0; th.from.copy(th.mesh.position); hop = 0; }
        if (run >= T.land) { th.how = 'down'; th.t = 0; bits.burst(v.copy(slot[k % 4]).setY(tower.height + 0.5), 1); k++; run = -1; if (again) { again = false; start(); } }
      } else if (on && !still && idle > 5.5 && hop > 5.5) hop = 0;                       // it asks again

      // ---- Muse: on the stack and in front of it it is the row's own figure, from the last stop on it is this one
      const mine = open && ready;
      if (mine) c.show = 0;
      kit.show(muse, mine ? 1 : 0);
      if (mine) {
        const s = run >= 0 ? where(run) : 0;
        along(s, foot, q);
        let size = L.size * (s > 0.9 ? lerp(1, 0.5, span(s, 0.9, 1)) : 1);
        if (run > T.door && run < T.back) size *= 1 - smooth(span(run, T.door, T.door + 0.12)) * (1 - smooth(span(run, T.back - 0.1, T.back)));
        const moving = run > T.go && run < T.home && !(run > T.top && run < T.fall) ? 1 : 0, step = whole * s * 5.2;
        const jump = still ? 0 : Math.abs(Math.sin(clamp01(hop / 0.62) * Math.PI * 2)) * (hop < 0.31 ? 0.34 : 0.14) * (hop < 0.62 ? 1 : 0);
        const lift = (moving ? Math.abs(Math.sin(step)) * 0.09 : 0) + jump + spot.hover * 0.05;
        let turn = turnOf(q) + (moving ? Math.sin(step) * 0.13 : run > T.top && run < T.fall ? 0.16 * Math.sin(run * 24) : still ? 0 : 0.03 * Math.sin(time * 1.3));
        const breath = still ? 0 : 0.018 * Math.sin(time * 2.5), press = hop < 0.09 && !still ? 0.12 : 0;
        p.copy(foot).addScaledVector(q, size * 0.472 + lift);
        // the way from the figure's place in the row to its place here, and back when the reader goes on
        const base = c.mesh.position, e = easeIO(near);
        const wide = lerp(c.mesh.scale.x, size, e);
        p.lerpVectors(base, p, e); p.y += Math.sin(Math.PI * e) * (u > 2.3 ? 1.5 : 0.5) + Math.sin(Math.PI * c.t) * 0.85 * (1 - e) + (near < 0.02 ? jump : 0);
        turn = lerp(-ctx.input.x * 0.07, Math.atan2(Math.sin(turn), Math.cos(turn)), e);
        muse.position.copy(p); face(muse, turn);
        muse.scale.set(wide * (1 + press - breath * e), wide * (1 - press + breath), 1);
        const low = lerp(c.t, clamp01(1 - foot.y * 0.8), e);
        museShade.position.set(p.x, lerp(0.035, 0.05, e), p.z + 0.05); museShade.scale.set(wide * 1.3, wide * 0.4, 1);
        kit.show(museShade, 0.24 * low * clamp01(1 - lift));
        // what it carries rides on its head
        const th = things[k % 4];
        if (run >= T.back && th.how === 'held') {
          const g = L.item * lerp(0.35, 0.86, smooth(span(run, T.back, T.back + 0.5)));
          th.mesh.position.copy(p).addScaledVector(q, size * 0.44 + Math.abs(Math.sin(step + 0.5)) * 0.07); face(th.mesh, turn + Math.sin(step - 0.7) * 0.06);
          th.mesh.scale.set(g, g * (th.mesh.userData.r || 1), 1); kit.show(th.mesh, near);
        }
      } else kit.show(museShade, 0);

      // ---- what it brought: thrown onto the stack, standing there, and off again when the stack is full
      for (let i = 0; i < things.length; i++) {
        const th = things[i], m = th.mesh, lid = tower.height + 0.01;
        if (th.how === 'home') { kit.show(m, 0); continue; }
        if (th.how === 'held') { if (run < T.back) kit.show(m, 0); continue; }
        th.t += dt;
        let g = L.item, y = lid, sx = 1, sy = 1, turn = 0;
        v.copy(slot[i]);
        if (th.how === 'throw') {
          const e = clamp01((run - T.home) / (T.land - T.home));
          v.lerpVectors(th.from, p.copy(slot[i]).setY(lid), e); y = v.y + Math.sin(Math.PI * e) * 1.5; g *= lerp(0.86, 1, e); turn = Math.sin(e * Math.PI) * 0.7;
        } else if (th.how === 'down') { const s = still ? 0 : Math.exp(-7 * th.t) * Math.cos(th.t * 24) * 0.2; sx = 1 + s; sy = 1 - s; }
        else {
          const e = clamp01(th.t / 0.5); y = lid + Math.sin(Math.min(1, e * 1.2) * Math.PI) * 0.7; g *= 1 - smooth(span(e, 0.45, 1)); turn = e * 2;
          if (e >= 1) { th.how = i === k % 4 && run >= T.back ? 'held' : 'home'; }
        }
        g *= backOut(span(near, 0.25 + i * 0.08, 0.6 + i * 0.08), 1.6);
        m.position.set(v.x, y, v.z); face(m, turn); m.scale.set(g * sx, g * sy * (m.userData.r || 1), 1);
        kit.show(m, open && g > 0.02 ? 1 : 0);
      }

      // ---- the note: what is wanted next
      const ask = run < 0 && open && near > 0.5 ? backOut(clamp01((idle - 0.25) / 0.45), 1.8) * smooth(span(near, 0.6, 0.95)) : 0;
      const bw = L.size * 1.06 * (1 + 0.09 * spot.hover) * ask, tilt = still ? 0 : 0.035 * Math.sin(time * 1.7);
      v.copy(homeAt).addScaledVector(kit.pose.r, L.size * 0.86).addScaledVector(kit.pose.u, L.size * 1.36 + (still ? 0 : 0.03 * Math.sin(time * 2.1))).addScaledVector(F, 0.3);
      bubble.position.copy(v); face(bubble, tilt); bubble.scale.set(bw, bw * 0.818, 1); kit.show(bubble, ask > 0.02 ? 1 : 0);
      for (let i = 0; i < wish.length; i++) {
        const m = wish[i], o = i === k % 4 && ask > 0.05 ? 1 : 0, h = bw * 0.47;
        if (o) { m.position.copy(v).addScaledVector(kit.pose.u, bw * 0.095).addScaledVector(F, 0.02); face(m, tilt * 2); m.scale.set(h / (m.userData.r || 1), h, 1); }
        kit.show(m, o);
      }
      bits.update(dt, near);
      spotAt.copy(homeAt).addScaledVector(kit.pose.r, L.size * 0.4).addScaledVector(kit.pose.u, L.size * 0.85);
      spot.on = on && near > 0.6;
    },
    leave() { what.leave(); finish(); kit.hide(); tag.visible = road.visible = roll.visible = dashes.visible = false; bits.update(9, 0); },
    dispose() { what.dispose(); kit.dispose(); for (const m of [road, roll, dashes, tag]) m.removeFromParent(); geo.dispose(); line.dispose(); roll.geometry.dispose(); paper.dispose(); white.dispose(); if (string) { string.removeFromParent(); string.geometry.dispose(); string.material.dispose(); } },
  };
}
