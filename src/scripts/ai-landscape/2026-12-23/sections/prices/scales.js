// Stop 3: a pair of scales. The plan's tag stands in one pan, and a coin falls into the other for every time that plan was used
// up. One coin lies beside them: when you go on it rolls ahead of you to the tins of stop 4.
import {
  CylinderGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, SphereGeometry, TorusGeometry, Vector3,
} from 'three';
import { clamp01, lerp, smooth, span } from '../../core/clock.js';
import { coinFace, coinSide, rnd, texture } from './paint.js';
import { SCALES, TAU, TOP } from './kit.js';

const MINE = 25, OTHERS = 42;                        // a coin is one month of the plan: 20 to 30 of them, and more than 40
const ARM = 1.85, HANG = 2.45, PIVOT = 3.75;         // half the beam, how far the pans hang under it, how high it sits
const PAID = 1.25;                                   // the coin on the counter is this much bigger
const LINKS = 34;                                    // in each of a pan's three chains

// where coin k comes to rest: [tower, how many lie under it]. Seven small towers, the middle one the tallest
function place(k) {
  if (k < 21) return [k % 7, Math.floor(k / 7)];
  if (k < MINE) return [0, k - 18];
  if (k >= 39) return [0, 9 + k - 39];
  const n = k - MINE;
  return n % 7 ? [n % 7, 3 + Math.floor(n / 7)] : [0, 7 + Math.floor(n / 7)];
}
// when it lands: one alone and the scales are level, then his 20 to 30, a breath, and what others measured this month
const due = (k) => (k === 0 ? 0.6 : k < MINE ? 1.35 + 1.95 * Math.pow((k - 1) / 24, 0.62) : 4.5 + (k - MINE) * 0.07);

// price: the plan in the pan, like '$200'. every: 'a month'. label: the button's words. again(): start this stop over. cam: its camera
export function createScales(ctx, kit, touch, { price, every, label, cam, again }) {
  const { phone } = ctx, idle = ctx.reduced ? 0 : 1, scales = kit.group();
  scales.position.set(SCALES, TOP, 0);
  const dummy = new Object3D();

  // ---- the scales themselves
  kit.solid(scales, kit.turned([
    [1.05, 0], [1.05, 0.08], [0.98, 0.14], [0.82, 0.18], [0.5, 0.24], [0.2, 0.4], [0.12, 0.62], [0.17, 0.78], [0.1, 0.94], [0.085, 3.1],
    [0.16, 3.26], [0.1, 3.42], [0.1, 3.7],
  ]));
  kit.contact(scales, 0, 0.012, 0.1, 3.6, 2.6, 0.8);
  const beam = new Group(); beam.position.y = PIVOT; scales.add(beam);
  kit.solid(beam, kit.tube([
    [-ARM, 0, 0], [-1.5, 0.13, 0], [-0.95, 0.02, 0], [-0.4, 0.1, 0], [0, 0.2, 0], [0.4, 0.1, 0], [0.95, 0.02, 0], [1.5, 0.13, 0], [ARM, 0, 0],
  ], 0.07));
  kit.solid(beam, new SphereGeometry(0.2, 28, 20), 0, 0.12, 0);
  kit.solid(beam, kit.turned([[0.09, 0.3], [0.13, 0.36], [0.06, 0.44], [0.1, 0.54], [0, 0.78]]));
  for (const d of [-1, 1]) kit.solid(beam, new TorusGeometry(0.1, 0.035, 10, 24), d * ARM, -0.06, 0);

  const bowl = kit.turned([
    [0, -0.24], [0.46, -0.22], [0.86, -0.12], [1.05, 0.03], [1.1, 0.05], [1.1, 0.09], [1.03, 0.08], [0.82, -0.06], [0.45, -0.15], [0, -0.17],
  ], 64);
  const link = kit.keep(new TorusGeometry(0.042, 0.013, 6, 12)), a = new Vector3(), b = new Vector3();
  const pans = [-1, 1].map((d) => {
    const g = new Group(); scales.add(g);
    kit.solid(g, bowl, 0, -HANG, 0);
    const chain = kit.keep(new InstancedMesh(link, kit.brass, LINKS * 3)); chain.frustumCulled = false;
    for (let c = 0; c < 3; c++) {
      const th = -Math.PI / 2 + (c * TAU) / 3;
      a.set(0, -0.14, 0); b.set(Math.cos(th) * 1.05, -HANG + 0.07, Math.sin(th) * 1.05);
      for (let k = 0; k < LINKS; k++) {
        dummy.position.lerpVectors(a, b, (k + 0.5) / LINKS); dummy.lookAt(b); dummy.rotateY(Math.PI / 2); dummy.rotateX(k % 2 ? Math.PI / 2 : 0);
        dummy.scale.set(1.25, 0.8, 1); dummy.updateMatrix(); chain.setMatrixAt(c * LINKS + k, dummy.matrix);
      }
    }
    g.add(chain);
    return { d, g };
  });
  const worth = kit.tag(scales, 1.18, 7, { swing: 0.4 });
  worth.base = 1.3; kit.paint(worth, { id: 'anthropic', big: price, name: every });

  // ---- the coins
  const coinGeo = kit.keep(new CylinderGeometry(0.315, 0.315, 0.125, 44));
  const coinMats = [{ map: kit.keep(texture(coinSide())) }, { map: kit.keep(texture(coinFace(price))) }, { color: '#8A5A14' }]
    .map((m) => kit.keep(new MeshBasicMaterial(m)));
  const coins = kit.keep(new InstancedMesh(coinGeo, coinMats, OTHERS)); coins.frustumCulled = false; pans[1].g.add(coins);
  const rest = Array.from({ length: OTHERS }, (_, k) => {
    const [i, up] = place(k), th = (i / 6) * TAU + 0.3, r = i ? 0.64 : 0;
    return {
      x: Math.cos(th) * r + 0.05 * (rnd() - 0.5), z: Math.sin(th) * r + 0.05 * (rnd() - 0.5), y: -HANG - (i ? 0.06 : 0.12) + 0.06 + up * 0.128,
      turn: rnd() * TAU, tilt: 0.05 * (rnd() - 0.5),
    };
  });
  // the small paper signs over the pile. They stand at `heap`
  const heap = new Vector3(SCALES + 2.4, TOP + 4.1, 0.3);
  const says = (phone ? [] : [['20 to 30×', '#1B1713'], ['over 40×', '#A02A18']]).map(([word, ink]) => {
    const spec = { w: 0.24, align: 'center', order: 14, night: 0, slip: '#F6E7C4', tone: [ink], at: () => heap };
    return ctx.ink.note([{ t: word, face: 'display', size: 0.066 }], spec).hang(cam);
  });
  const gold = kit.light(scales, 5.6, 5.6, 4.3);

  // ---- the coin on the counter. It stands up, rolls to the tins and lies down there
  const paid = new Group(), spin = new Mesh(coinGeo, coinMats), from = SCALES - 1.95, to = phone ? 2.3 : -0.15;
  spin.scale.setScalar(PAID); paid.add(spin); kit.all.add(paid);
  const under = kit.contact(kit.all, 0, TOP + 0.016, 1.12, 1, 0.5, 0.7);

  // n: how many coins lie in the pan. tilt, v: how far the beam leans, and the speed of it. off: 1 to 0, the coins fly off again
  // the way they came, and then it all starts over. more: it has been asked for once, and may be again at any time
  const pile = { n: 0, tilt: -0.2, v: 0, off: 0, more: false }, panAt = new Vector3();
  const pan = touch.spot({ at: () => panAt, w: 2.2, h: 2.4, label, tap() { if (!pile.off) { pile.off = 1; pile.more = true; } } });

  function weigh(age, here, dt, time) {
    if (pile.off) { pile.off = Math.max(0, pile.off - dt / 0.5); if (!pile.off) { again(); age = 0; } }
    const past = age - 0.2, over = age >= 40, stay = pile.off ? smooth(pile.off) : 1;
    let n = over && !pile.off ? OTHERS : 0;
    for (let k = 0; k < OTHERS; k++) {
      const q = rest[k], s = Math.min(stay, over ? 1 : clamp01((past - due(k)) / 0.42 + 1)), out = 1 - s;
      if (s >= 1) n = Math.max(n, k + 1);
      dummy.position.set(q.x + out * (phone ? 0.5 : 2.3), q.y + (1 - s * s) * 4.4, q.z + out * 2.6);
      dummy.rotation.set(q.tilt + out * 2.4, q.turn, q.tilt * 0.7 + out * 1.7); dummy.scale.setScalar(s > 0 ? 1 : 0.0001);
      dummy.updateMatrix(); coins.setMatrixAt(k, dummy.matrix);
    }
    coins.instanceMatrix.needsUpdate = true;
    // each coin gives the beam a push, and it finds its new balance like a spring
    if (n > pile.n && !ctx.reduced && age < 40) pile.v += n < 2 ? 0.9 : 0.14;
    pile.n = n;
    const want = n === 0 ? -0.2 : 0.44 * (1 - Math.exp(-(n - 1) / 11));
    if (ctx.reduced) { pile.tilt = want; pile.v = 0; } else { pile.v += (-(pile.tilt - want) * 42 - 4.2 * pile.v) * dt; pile.tilt += pile.v * dt; }
    if (pile.tilt > 0.48) { pile.tilt = 0.48; pile.v *= -0.3; }
    beam.rotation.z = -pile.tilt;
    for (const p of pans) {
      p.g.position.set(p.d * ARM * Math.cos(pile.tilt), PIVOT - p.d * ARM * Math.sin(pile.tilt), 0.0);
      p.g.rotation.z = p.d * 0.05 * pile.v * 0.4 + 0.012 * idle * Math.sin(time * 1.3 + p.d); p.g.rotation.y = 0.33;
    }
    // what rides with the pans: the tag, the button, the sign and the glow behind the gold
    const l = pans[0].g.position, r = pans[1].g.position;
    worth.g.position.set(l.x + 0.06, l.y - HANG + 1.46, 0.12); worth.g.quaternion.copy(ctx.camera.quaternion);
    heap.set(SCALES + r.x - 0.3, TOP + r.y + 1.3, 0.3); panAt.set(SCALES + r.x, TOP + r.y - HANG + 0.5, 0);
    coinMats[0].color.setScalar(1 + 0.18 * pan.hover); coinMats[1].color.setScalar(1 + 0.18 * pan.hover);
    for (let k = 0; k < says.length; k++) {
      const note = says[k];
      note.on = here && (k ? n >= OTHERS : n >= MINE && n < OTHERS);
      if (!note.group.visible && !note.on) continue;
      if (note.on) note.move(heap);                                                                       // wiped, it stays where it was
      for (const line of note.lines) if (line.slip) line.slip[1].material.uniforms.uSelf.value = 1;        // the strip keeps its paper color at night
    }
    gold.position.set(r.x, r.y - HANG + 0.7, -1.1); gold.quaternion.copy(ctx.camera.quaternion);
    gold.material.opacity = 0.34 * smooth((n - 8) / 34) + 0.2 * pan.hover;
  }

  function rollOn(f) {
    paid.visible = under.visible = f > 1.05;
    if (!paid.visible) return;
    const x = lerp(from, to, smooth(span(f, 2.08, 2.9))), up = smooth(span(f, 2.02, 2.12)) * (1 - smooth(span(f, 2.86, 2.97)));
    paid.position.set(x, TOP + 0.02 + PAID * lerp(0.0625, 0.315, Math.sin(up * Math.PI * 0.5)), 1.05); paid.rotation.x = up * Math.PI * 0.5;
    spin.rotation.y = 0.5 + (to - x) / (0.315 * PAID);
    under.position.x = x + 0.06; under.scale.set(1.15, lerp(1.1, 0.5, up), 1);
  }

  const quiet = () => { pile.off = 0; for (const note of says) note.on = false; };
  return {
    quiet,
    // age: seconds since the first coin was due. here: you stand at this stop
    update(f, age, here, dt, time) {
      scales.visible = f > 1.05 && f < 2.95;
      if (scales.visible) weigh(age, here, dt, time); else quiet();
      if (!here) pile.more = false;
      pan.on = here && !ctx.reduced && (pile.more || pile.n >= MINE);
      rollOn(f);
    },
    dispose() { for (const note of says) note.drop(); },
  };
}
