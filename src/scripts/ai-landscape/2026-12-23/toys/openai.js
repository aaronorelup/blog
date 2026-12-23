// The toy of ChatGPT's room: quick back and forth. The figure flies a kite high on the right, and three things to say stand on
// sticks on your side of the room. Say one: the words fly over and the kite has changed before you know it. It turns yellow, it
// has stripes, it has glasses, in any order. Say it again and it is undone.
import { Vector3 } from 'three';
import { backOut, clamp01, damp, easeIO, easeOut, lerp, smooth, span } from '../core/clock.js';
import { createFloors } from './_floors.js';
import { createKit, front, greeting, wings } from './_kit.js';

const SAY = ['Make it yellow', 'Add stripes', 'Give it glasses'];

export function create({ ctx, el, inst, tower, x, touch, cam }) {
  const what = createFloors({ ctx, el, inst, tower, x, touch }), kit = createKit(ctx, cam), phone = ctx.phone;
  wings(ctx, inst);
  const L = phone
    ? { kite: [0.71, 0.2], depth: 21, w: 1.65, foot: [[0.29, 0.63], [0.7, 0.685], [0.33, 0.76]], tall: [0.36, 0.26, 0.26], h: 0.235 }
    : { kite: [0.875, 0.215], depth: 14, w: 1.9, foot: [[0.1, 0.93], [0.203, 0.985], [0.302, 0.925]], tall: [1.55, 0.72, 1.4], h: 0.56 };
  let live = true;

  // the kite, from the same cut-out pictures: two papers, the stripes off the third, the glasses, the bow and the tail off the fourth.
  // Everything turns round the crossing of its two sticks, and is measured in widths of the kite
  const kite = new Vector3(), home = new Vector3(), W = L.w;
  const part = (order, pivot, w, h) => { const m = kit.piece(null, { order, pivot }); m.userData.size = [w, h]; return m; };
  const plain = part(8, [184 / 369, 165 / 457], 368 / 334, 457 / 334), yellow = part(8.01, [184 / 369, 165 / 457], 369 / 334, 457 / 334);
  const stripes = part(8.02, [186 / 373, 167 / 461], 373 / 338, 461 / 338), face = part(8.03, [125 / 252, 110.3 / 560], 252 / 224, 560 / 224);
  const back = kit.piece(ctx.textures.soft(), { order: 7.8, mask: true, tint: '#1B1713' });
  const tail = kit.piece(null, { order: 7.9, pivot: [126 / 252, 0], crop: [0, 293 / 560, 1, 1], grid: [1, 14] }), rest = tail.geometry.attributes.position.array.slice();
  const put = (mesh, map) => { mesh.material.uniforms.uMap.value = map; };
  const dark = (r, g, b) => 1 - smooth((Math.max(r, g, b) - 0.3) / 0.3);
  kit.file('kite-1').then((t) => put(plain, t)); kit.file('kite-2').then((t) => put(yellow, t));
  kit.file('kite-3').then((t) => { if (t && live) put(stripes, kit.cut(t, (r, g, b, u, v) => (v > 0.33 && v < 0.69 ? dark(r, g, b) : 0))); });
  kit.file('kite-4').then((t) => { if (!t || !live) return; put(tail, t); put(face, kit.cut(t, (r, g, b, u, v) => ((v > 0.226 && v < 0.331) || (v > 0.378 && v < 0.456) ? dark(r, g, b) : 0))); });

  // its string, held by the figure
  const line = ctx.createThread({ color: '#2A2622', radius: phone ? 0.016 : 0.011, head: false });
  line.points = Array.from({ length: 21 }, () => new Vector3());
  const bits = kit.bits(['#F5C21B', '#1B1713', '#FFFFFF', '#E2A60C'], 22);

  // the speech bubbles: white paper with black words, and black paper with white words once it is said
  const bubble = (text, said) => {
    const font = '400 92px "Instrument Serif"', m = document.createElement('canvas').getContext('2d'); m.font = font;
    const w = Math.ceil(m.measureText(text).width) + 116, h = 212;
    return { ratio: w / h, map: kit.paper(w, h, (g) => {
      g.shadowColor = 'rgba(20,16,12,.38)'; g.shadowBlur = 12; g.shadowOffsetY = 6; g.fillStyle = said ? '#1B1713' : '#FFFFFF';
      g.beginPath(); g.roundRect(14, 10, w - 28, 146, 60); g.fill();
      g.beginPath(); g.moveTo(66, 140); g.quadraticCurveTo(62, 178, 36, 194); g.quadraticCurveTo(92, 190, 122, 150); g.closePath(); g.fill();
      g.shadowColor = 'transparent'; g.fillStyle = said ? '#1B1713' : '#FFFFFF'; g.beginPath(); g.roundRect(14, 10, w - 28, 146, 60); g.fill();
      g.lineWidth = 3; g.strokeStyle = said ? 'rgba(255,255,255,.12)' : 'rgba(27,23,19,.16)'; g.stroke();
      g.fillStyle = said ? '#FFFFFF' : '#1B1713'; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, 84);
    }) };
  };
  const says = SAY.map((text, k) => {
    const off = bubble(text, false), on = bubble(text, true);
    const s = { k, in: false, ratio: off.ratio, foot: new Vector3(), mid: new Vector3(), jump: 0, press: 9, done: false, fly: -1, from: new Vector3() };
    s.stick = kit.piece(null, { order: 9, plain: true, tint: '#B98A55', pivot: [0.5, 1] }); s.off = kit.piece(off.map, { order: 9.2, pivot: [0.5, 0.76] }); s.on = kit.piece(on.map, { order: 9.2, pivot: [0.5, 0.76] });
    s.shade = kit.shade('#1B1713'); s.word = kit.piece(on.map, { order: 9.4 });                 // its words on their way to the kite
    s.spot = touch.spot({ at: () => s.mid, w: L.h * (212 / 146) * off.ratio * 0.88, h: L.h, label: text, tap: () => { script.touched(); say(s, !s.in); } });
    return s;
  });

  const set = (m, w, h, turn, roll) => { m.position.copy(kite); m.quaternion.copy(kit.pose.q); m.rotateY(turn); m.rotateZ(roll); m.scale.set(w, h, 1); };
  // the greeting: capable, and very fast. In the chat window on the wall you ask and it answers, and every answer flies out and
  // lands on the floor as a finished thing: a picture, a program, a chart, a letter, a search, a film, a page
  const hall = createKit(ctx, front(ctx, inst.cfg, x), tower), ROWS = 6, BEAT = 1.1, LAND = 0.62, WIDE = phone ? [0.066, 0.086, 0.05, 0.078, 0.072, 0.06] : [0.078, 0.095, 0.062, 0.088, 0.084, 0.07];
  const blank = (mine) => hall.paper(300, 110, (g, w, h) => {
    g.shadowColor = 'rgba(20,16,12,.28)'; g.shadowBlur = 8; g.shadowOffsetY = 4; g.fillStyle = mine ? '#1B1713' : '#FFFFFF'; g.beginPath(); g.roundRect(10, 8, w - 20, h - 24, 34); g.fill();
    g.shadowColor = 'transparent'; g.fillStyle = mine ? 'rgba(255,255,255,.82)' : 'rgba(27,23,19,.42)'; g.fillRect(44, 34, mine ? 170 : 206, 8); g.fillRect(44, 56, mine ? 108 : 150, 8);
  });
  const looks = [blank(true), blank(false)], chat = Array.from({ length: ROWS }, (_, k) => hall.piece(looks[k % 2], { order: -6 }));
  const MADE = ['desks-2', 'windows-4', 'desks-4', 'desks-5', 'desks-1', 'desks-3', 'windows-3'].map((name) => { const m = { map: null, ratio: 1 }; hall.file(name).then((map) => { if (map) { m.map = map; m.ratio = map.image.height / map.image.width; } }); return m; });
  const SPOTS = phone ? [] : [[0.735, 0.935], [0.832, 0.965], [0.786, 0.815], [0.925, 0.94], [0.884, 0.805]];
  const things = SPOTS.map((at, k) => ({ k, mesh: hall.piece(null, { order: 6 + at[1], pivot: [0.5, 0.97] }), shade: hall.shade('#1B1713'), foot: hall.ground(at[0], at[1], new Vector3()) }));
  const post = hall.piece(looks[1], { order: 7.4 }), door = new Vector3(), way = new Vector3();
  let seen = 0;
  function greet(dt, g, still) {
    if (g < 0.01) { if (seen) { seen = 0; hall.hide(); } return; }
    seen += dt * (seen > 9 ? 0.55 : 1);                                                        // quick at first, then a calmer pace that goes on
    if (hall.look()) SPOTS.forEach((at, k) => hall.ground(at[0], at[1], things[k].foot));
    const t = Math.max(0, seen - 0.25) / BEAT, b = Math.floor(t), q = (t - b) * BEAT;           // a beat: you ask, it answers, the thing lands
    const n = still ? ROWS - 1 : seen < 0.25 ? -1 : 2 * b + (q > 0.4 ? 1 : 0), f = still ? 1 : clamp01((q > 0.4 ? q - 0.4 : q) / 0.2);
    chat.forEach((m, k) => {
      const row = (((n - k) % ROWS) + ROWS) % ROWS, at = row + easeOut(f);                      // row 0 is the newest, at the foot of the window
      const w = WIDE[k], mine = k % 2 === 0, x0 = mine ? 0.727 - w / 2 : 0.59 + w / 2;
      // (on a phone the window is behind the figure: there the talk runs on the open floor under the stack)
      const wide = phone ? (m.quaternion.copy(hall.pose.q), hall.at(mine ? 0.86 - w * 2.2 : 0.14 + w * 2.2, 0.73 - at * 0.047, 9.5, m.position), 9.5 * hall.pose.t * hall.pose.a * 4.4) : hall.wall(m, x0, 0.462 - at * 0.062, 0.3), pop = row === 0 ? backOut(f, 2) : 1;
      m.scale.set(w * wide * pop, (phone ? 0.02 : 0.062 * 0.474) * wide * pop, 1);
      hall.show(m, n - row >= 0 ? g * (1 - smooth((at - 4.2) / 0.8)) : 0);
    });
    // where the answers leave the window
    hall.at(0.66, 0.37, 24, door);
    let flying = -1;
    for (const one of things) {
      // the newest beat that brings something to this place, and how long ago it landed there
      const j = still ? one.k : b - ((((b - one.k) % 5) + 5) % 5), age = still ? 9 : j < 0 ? -9 : (b - j) * BEAT + q - LAND, before = j - 5;
      const landed = age >= 0 ? j : before, since = age >= 0 ? age : age + 5 * BEAT;
      if (age < 0 && age > -0.24 && j >= 0) flying = one.k;
      const made = landed >= 0 ? MADE[landed % MADE.length] : null;
      const pop = landed < 0 ? 0 : backOut(clamp01(since / 0.34), 2.4) * (age < 0 ? 1 - smooth((age + 0.16) / 0.14) : 1), land = Math.sin(Math.PI * span(since, 0.02, 0.2)) * (landed < 0 ? 0 : 1);
      if (made) { one.mesh.material.uniforms.uMap.value = made.map; const w = 1.42 * pop * g; one.mesh.scale.set(Math.max(0.001, w * (1 + 0.1 * land)), Math.max(0.001, w * made.ratio * (1 - 0.14 * land)), 1); }
      one.mesh.position.copy(one.foot); one.mesh.quaternion.copy(hall.pose.q); one.mesh.rotateZ((one.k % 2 ? -1 : 1) * 0.025); hall.show(one.mesh, made && made.map && pop * g > 0.12 ? 1 : 0);
      one.shade.position.copy(one.foot).setY(0.03); one.shade.scale.set(2.0 * pop, 0.5, 1); hall.show(one.shade, pop * g > 0.12 ? 0.3 * g * clamp01(pop) : 0);
    }
    if (flying >= 0) {
      const e = clamp01((q - LAND + 0.24) / 0.24), to = things[flying].foot;
      way.lerpVectors(door, to, 0.5).addScaledVector(hall.pose.u, 1.6);
      post.position.copy(door).multiplyScalar((1 - e) * (1 - e)).addScaledVector(way, 2 * e * (1 - e)).addScaledVector(to, e * e).addScaledVector(hall.pose.u, 0.5 * e);
      post.quaternion.copy(hall.pose.q); post.rotateZ(-0.7 * e); post.scale.set(1.15 - 0.3 * e, 0.42 - 0.1 * e, 1);
    }
    hall.show(post, flying >= 0 ? g : 0);
  }

  let jolt = 9, side = 1, amp = 0;
  const a = new Vector3(), b = new Vector3(), hand = new Vector3();
  let hug = 1;                                                                                  // a squarer window has less room beside the stack: smaller words there
  const place = () => { hug = phone ? 1 : Math.min(1, kit.pose.a / 2.1); for (const s of says) { s.spot.w = L.h * hug * (212 / 146) * s.ratio * 0.88; s.spot.h = L.h * hug; } kit.at(L.kite[0], L.kite[1], L.depth, home); for (const s of says) kit.ground(L.foot[s.k][0], L.foot[s.k][1], s.foot); };
  place();
  function say(s, into, still = false) {
    s.in = into; s.press = still ? 9 : 0; s.spot.label(into ? `Undo: ${SAY[s.k]}` : SAY[s.k]); s.spot.el.setAttribute('aria-pressed', String(into));
    if (still || ctx.reduced) { s.done = into; s.fly = -1; return; }
    s.fly = 0; s.from.copy(s.mid);
  }
  for (const s of says) s.spot.el.setAttribute('aria-pressed', 'false');
  const script = kit.script({ first: 1.5, gap: 2.0, next: (still) => { const s = says.find((q) => !q.in); if (!s) return false; say(s, true, still); return true; } });
  const cloth = [plain, yellow, stripes, face], LEAN = [0.04, -0.03, 0.03];
  const [first, second, third] = says;
  const STAND = (el.dataset.stops || '').trim().split(/\s+/).map(parseFloat)[2] || 2.25;
  let shown = false;
  const clear = () => { shown = false; line.show = 0; line.update(); kit.hide(); };

  return {
    update(dt, on, near, u) {
      what.update(dt, u);
      script.tick(dt, on);
      greet(dt, greeting(u), ctx.reduced);
      for (const s of says) s.spot.on = on && near > 0.6;
      // the figure hops over the stack to the other side, to hold the string: straight up at the left first, clear of the open floors, then on the lid, and down again on the right
      if (!phone) {
        const c = tower.char, over = u > STAND ? 1 : span(u, STAND - 0.44, STAND - 0.05);
        if (over > 0) { c.from = 'top'; if (over < 0.5) { c.to = 'front'; c.t = 1 - easeIO(over * 2); c.step = 2.7 * smooth(clamp01(c.t / 0.2)) / Math.max(c.t, 0.02); } else { c.to = 'beside'; if (over < 1) c.t = easeIO(over * 2 - 1); } }
      }
      if (near < 0.004) { if (shown) clear(); if (!on) return; }
      shown = true;
      if (kit.look()) place();
      const still = ctx.reduced, time = still ? 0 : ctx.time, age = still ? 9 : script.age;
      jolt += dt;
      const kick = still ? 0 : Math.exp(-jolt * 5) * Math.cos(jolt * 17), rise = smooth(near * 1.1), up = Math.min(rise, still ? 1 : easeOut(span(age, 0, 1.25)));
      // what you said flies over to the kite, and it is done the moment it gets there
      for (const s of says) {
        if (s.fly < 0) continue;
        s.fly += dt / 0.24;
        if (s.fly >= 1) { s.fly = -1; s.done = s.in; jolt = 0; side = -side; bits.burst(a.copy(kite).addScaledVector(kit.pose.f, -0.3), 1); }
      }
      near = clamp01((rise - 0.14) * 12);                                                                // paper, never half there: on the way in and out it rises and sinks
      const sky = near * clamp01(up * 12 - 0.6);                                                 // the kite and its string, from the moment it leaves the floor
      const yel = first.done, str = second.done, gla = third.done;

      // the kite rides the wind. What you say is on it in the same frame, and it jumps a little
      kite.copy(home).addScaledVector(kit.pose.r, Math.sin(time * 0.8) * 0.13 * W / 2 + (1 - up) * -0.9).addScaledVector(kit.pose.u, Math.sin(time * 1.27) * 0.1 * W / 2 + (1 - up) * -3.6 + 0.16 * kick);
      const roll = Math.sin(time * 0.8 + 0.7) * 0.07 + 0.1 + (1 - up) * 0.9 + kick * 0.16 * side, turn = Math.sin(time * 0.57) * 0.22 + kick * 0.3;
      const size = W * (0.35 + 0.65 * up) * (1 + 0.13 * kick);
      for (const m of cloth) set(m, m.userData.size[0] * size, m.userData.size[1] * size, turn, roll);
      kit.show(plain, yel ? 0 : sky); kit.show(yellow, yel ? sky : 0); kit.show(stripes, str ? sky : 0); kit.show(face, gla ? sky : 0);
      set(back, 1.35 * size, 1.6 * size, turn, roll); back.position.addScaledVector(kit.pose.f, 1.2).addScaledVector(kit.pose.u, -0.35).addScaledVector(kit.pose.r, 0.18); kit.show(back, 0.2 * sky);
      // the tail comes with the glasses, and never hangs still
      set(tail, 0.86 * 1.125 * size, 0.86 * 1.19 * size, turn, roll); a.set(0, -0.815 * size, 0).applyQuaternion(tail.quaternion); tail.position.add(a);
      if (gla) {
        amp = damp(amp, 0.05 + 0.13 * Math.abs(kick), 6, dt);
        const pos = tail.geometry.attributes.position, p = pos.array;
        for (let i = 0; i < pos.count; i++) p[i * 3] = rest[i * 3] + Math.sin(time * 2.6 + rest[i * 3 + 1] * 7) * amp * -rest[i * 3 + 1] * 1.6;
        pos.needsUpdate = true;
      }
      kit.show(tail, gla ? sky : 0);
      bits.update(dt, near);

      // the figure holds the string, and is as quick as the kite
      const c = tower.char;
      c.scale = (phone ? lerp(c.scale, 0.68, rise) : lerp(1, 1.1, rise)) * (1 + 0.05 * Math.max(0, kick));
      if (phone) c.step = lerp(c.step, 1.42, rise);
      hand.copy(c.pos).addScaledVector(kit.pose.r, c.size * (phone ? 0.62 : 0.73)).addScaledVector(kit.pose.u, c.size * -0.12);
      const n = line.points.length - 1;
      a.set(-0.29 * size, -0.34 * size, 0).applyQuaternion(plain.quaternion).add(kite); b.lerpVectors(hand, a, 0.5).addScaledVector(kit.pose.u, -0.5 - 0.12 * Math.sin(time * 0.9) + 0.4 * Math.abs(kick)).addScaledVector(kit.pose.r, phone ? 0 : 0.35);
      for (let i = 0; i <= n; i++) { const e = i / n; line.points[i].copy(hand).multiplyScalar((1 - e) * (1 - e)).addScaledVector(b, 2 * e * (1 - e)).addScaledVector(a, e * e); }
      line.head = 1; line.show = near * smooth(up * 4 - 1); line.update();

      for (const s of says) {
        s.press += dt;
        const inn = Math.min(rise, still ? 1 : easeOut(span(age, 0.35 + s.k * 0.13, 0.9 + s.k * 0.13))), dip = still ? 0 : Math.exp(-s.press * 9) * Math.cos(s.press * 20);
        s.jump = still ? 0 : damp(s.jump, s.spot.hover, 14, dt);
        const tall = L.tall[s.k] * inn * (1 - 0.16 * dip) + 0.1 * s.jump, lean = Math.sin(time * 1.1 + s.k * 2.1) * 0.022 + LEAN[s.k] + dip * 0.07;
        s.stick.position.copy(s.foot); s.stick.quaternion.copy(kit.pose.q); s.stick.rotateZ(lean); s.stick.scale.set(phone ? 0.03 : 0.045, tall, 1);
        a.set(0, tall, 0).applyQuaternion(s.stick.quaternion).add(s.foot);
        const h = L.h * hug * (212 / 146) * (0.4 + 0.6 * inn) * (1 + 0.06 * s.jump + 0.12 * dip);
        const m = s.in ? s.on : s.off; m.position.copy(a).addScaledVector(kit.pose.f, -0.03); m.quaternion.copy(s.stick.quaternion); m.scale.set(h * s.ratio, h, 1);
        s.mid.copy(a).addScaledVector(kit.pose.u, L.h * hug * 0.52);
        s.shade.position.copy(s.foot).setY(0.03); s.shade.scale.set(1.0, 0.24, 1);
        kit.show(s.stick, inn > 0.02 ? near : 0); kit.show(s.shade, 0.3 * inn * near); kit.show(s.off, s.in ? 0 : near * clamp01(inn * 4)); kit.show(s.on, s.in ? near * clamp01(inn * 4) : 0);
        if (s.fly >= 0) {
          const e = s.fly, z = h * lerp(0.95, 0.4, e);
          b.lerpVectors(s.from, kite, 0.5).addScaledVector(kit.pose.u, 1.7).addScaledVector(kit.pose.f, -1.2);
          s.word.position.copy(s.from).multiplyScalar((1 - e) * (1 - e)).addScaledVector(b, 2 * e * (1 - e)).addScaledVector(kite, e * e); s.word.quaternion.copy(kit.pose.q); s.word.rotateZ(0.35 * (1 - e)); s.word.scale.set(z * s.ratio, z, 1);
        }
        kit.show(s.word, s.fly >= 0 ? near : 0);
      }
    },
    leave() { what.leave(); script.reset(); clear(); hall.hide(); seen = 0; for (const s of says) { say(s, false, true); s.spot.on = false; } jolt = 9; },
    dispose() { live = false; what.dispose(); line.dispose(); hall.dispose(); kit.dispose(); },
  };
}
