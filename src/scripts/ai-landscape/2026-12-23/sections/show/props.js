// What hangs over the stage and what falls on it: the thing each contest is about, on its string with its sign, the two
// cut-outs across from the winner, the bits of paper a contest sheds, and the confetti of a clear win.
import { Color, DoubleSide, InstancedBufferAttribute, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, ShaderMaterial, Vector3 } from 'three';
import { clamp01, lerp, smooth, span } from '../../core/clock.js';
import { drawBits, drawSign, picture } from './drawings.js';

// each thing: where its string is tied (shares of its picture) and how tall it hangs
const THING = {
  'show-1': [0.8, 0.02, 2.7], 'show-2': [0.33, 0.01, 2.4], 'show-3': [0.86, 0.02, 2.6], 'show-4': [0.62, 0.02, 2.4], 'show-5': [0.5, 0.01, 2.7], 'show-6': [0.5, 0.06, 2.7],
  'show2-1': [0.5, 0.01, 2.7], 'show2-2': [0.5, 0.1, 2.7], 'show2-3': [0.5, 0.01, 2.7], 'show2-4': [0.5, 0.02, 2.6],
};
// the scenery of each act: two cut-outs, what the contest is made of. With a third entry people choose between the two:
// how much of its light the one they leave keeps (a near tie keeps most of it)
const SCENERY = {
  code: ['windows-4', 'built-1'], documents: ['obj-repos', 'hear-1'], handoff: ['desks-5', 'errand-2'], research: ['desks-1', 'shop-3'], hard: ['desks-4', 'hearb-2'],
  write: ['hearb-1', 'hear-1', 0.8], picture: ['hear-2', 'desks-2', 0.42], video: ['hear-4', 'desks-3', 0.5], talk: ['hear-3', 'hearb-4'], now: ['windows-3', 'show2-5'],
};
const STRING = 13;                                                   // how long a thing's string is

export function createHangings(ctx, plan, acts) {
  const { scene, camera, house } = ctx, { list } = acts, { put } = plan;
  const things = list.map((a) => {
    const [hx, hy, tall] = THING[a.thing] || [0.5, 0, 2.4];
    const p = house.prop(a.thing, { pivot: [hx, hy], order: 7 }), sign = house.prop('-', { pivot: [0.5, 0], order: 7.4 }), tex = picture(400, 236, drawSign(a.label.toUpperCase()));
    sign.mesh.material.uniforms.uMap.value = tex; sign.ratio = 236 / 400; sign.ok = true;
    for (const m of [p, sign]) { m.mesh.material.uniforms.uSelf.value = 1; m.mesh.material.uniforms.uTint.value.set('#FFEFD6'); }
    return { p, sign, tex, hx, hy, tall, at: new Vector3() };
  });
  const cords = [0, 1].map(() => { const c = ctx.createThread({ color: '#D9AE62', radius: 0.013, head: false }); c.points = [new Vector3(), new Vector3()]; c.head = 1; return c; });
  // the scenery: on strings behind the stacks, each piece with a light of its own that comes up when the act is on
  const cordGeo = new PlaneGeometry(1, 1).translate(0, 0.5, 0), cordMat = new MeshBasicMaterial({ color: '#8A6436', transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false });
  const decor = list.map((a) => (SCENERY[a.id] || []).filter((x) => typeof x === 'string').map((name, n) => {
    const p = house.prop(name, { pivot: [0.5, 0], order: 2.5 + n * 0.1 }), cord = new Mesh(cordGeo, cordMat);
    p.mesh.material.uniforms.uSelf.value = 1; cord.renderOrder = 2.4; cord.visible = false; scene.add(cord);
    return { p, cord, n };
  }));
  const keeps = list.map((a) => (SCENERY[a.id] || [])[2] || 0);      // people choose between the two: what the other one keeps

  // d: 0 up in the dark, 1 down at its place. s: seconds since the act came to rest
  function hang(th, i, d, s, { T, still }) {
    const { hang: P, dm: big } = put[i + 1], tall = th.tall * big, w = tall / th.p.ratio, ax = P.x + (th.hx - 0.5) * w;
    const swing = still * (0.17 * list[i].side * Math.exp(-0.75 * s) * Math.sin(2.5 * s) + 0.012 * Math.sin(T * 1.1 + i)) - 0.03 * ctx.input.x;
    const drop = still * 0.32 * big * Math.exp(-2.8 * s) * Math.sin(8.5 * s), y = P.y - th.hy * tall - drop + (1 - d) * 7.5 * big;
    th.at.set(ax - Math.sin(-swing) * STRING * 0.35, y, P.z);
    const p = th.p; p.show = 1; p.w = w; p.x = th.at.x; p.y = th.at.y; p.z = P.z; p.turn = swing;
    const c = cords[i % 2]; c.show = 0.95; c.points[0].set(ax, y + STRING, P.z); c.points[1].copy(th.at);
    const S = th.sign; S.show = 1; S.w = 1.72 * big; S.z = P.z + 0.02; S.turn = swing * 1.25;
    const lx = (0.5 - th.hx) * w, ly = -(1 - th.hy) * tall + 0.16 * big;
    S.x = p.x + lx * Math.cos(swing) - ly * Math.sin(swing); S.y = p.y + lx * Math.sin(swing) + ly * Math.cos(swing);
  }
  // the scenery comes down a moment later, and its light goes up. Where people choose, one of the two comes forward
  function dress(i, far, s, { T, still }) {
    const pick = keeps[i] ? smooth(span(s, 1.0, 1.7)) : 0;
    for (const o of decor[i]) {
      if (!o.p.ok) continue;
      const D = put[i + 1].decor[o.n], in1 = smooth(span(far, 0.46 - 0.08 * o.n, 0.05)), glow = smooth(span(s, 0.1 + 0.28 * o.n, 0.75 + 0.28 * o.n)), best = o.n === 0 ? pick : -pick * (1 - keeps[i]);
      const h = Math.min(D.h, D.w * o.p.ratio) * (1 + 0.13 * best), tint = lerp(0.34, 0.8, glow) * (1 + (best > 0 ? 0.24 : 0.72) * best);
      const sw = still * ((o.n ? -0.09 : 0.09) * Math.exp(-0.7 * s) * Math.sin(2.1 * s + 0.4 * o.n) + 0.016 * Math.sin(T * 0.8 + o.n * 2.1 + i));
      const p = o.p; p.show = 1; p.w = h / p.ratio; p.x = D.at.x; p.y = D.at.y + (1 - in1) * D.h * 3.4 - 0.05 * h * best; p.z = D.at.z; p.turn = sw;
      p.mesh.material.uniforms.uTint.value.setRGB(tint, tint * 0.93, tint * 0.84);
      o.cord.visible = in1 > 0.01; o.cord.position.set(p.x, p.y - 0.02 * h, p.z - 0.02); o.cord.scale.set(D.h * 0.013, 14, 1); o.cord.quaternion.copy(camera.quaternion);
    }
  }
  return {
    things,
    update(m) {
      for (const c of cords) c.show = 0;
      things.forEach((th, i) => {
        const far = Math.abs(m.f - (i + 1)), d = smooth(span(far, 0.52, 0.02));
        for (const s of decor[i]) s.cord.visible = false;
        if (d < 0.003 || !th.p.ok) return;
        hang(th, i, d, m.there[i + 1], m); dress(i, far, m.there[i + 1], m);
      });
      for (const c of cords) c.update();
    },
    leave() { for (const l of decor) for (const d of l) d.cord.visible = false; for (const c of cords) { c.show = 0; c.update(); } },
    dispose() {
      for (const th of things) { th.p.drop(); th.sign.drop(); th.tex.dispose(); }
      for (const l of decor) for (const d of l) { d.p.drop(); scene.remove(d.cord); }
      for (const c of cords) c.dispose();
      cordGeo.dispose(); cordMat.dispose();
    },
  };
}

// ---- paper in the air
const PAPERS = ['#E8B94A', '#D8483C', '#F6E7C4', '#7FA8C9', '#8DAE7C', '#F0A35E'];
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const shedVert = `attribute float aCell; varying vec2 vUv;
  void main() {
    vUv = (vec2(mod(aCell, 8.0), 3.0 - floor(aCell / 8.0)) + 0.02 + 0.96 * uv) / vec2(8.0, 4.0);
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }`;
const shedFrag = `uniform sampler2D uMap; varying vec2 vUv;
  void main() {
    vec4 t = texture2D(uMap, vUv); if (t.a < 0.01) discard; gl_FragColor = vec4(t.rgb, t.a);
    #include <colorspace_fragment>
  }`;

export function createPapers(ctx, plan, acts, hangings) {
  const { scene, camera, phone, reduced } = ctx, { put } = plan, { list, END } = acts, dummy = new Object3D();
  // confetti: bits of paper that fly up from both sides of the winner and come down slowly
  const BITS = phone ? 50 : 96;
  const bits = new InstancedMesh(new PlaneGeometry(0.17, 0.1), new MeshBasicMaterial({ side: DoubleSide, toneMapped: false }), BITS);
  bits.visible = false; bits.frustumCulled = false; bits.renderOrder = 12; scene.add(bits);
  const paper = new Color();
  const fly = Array.from({ length: BITS }, (_, i) => { bits.setColorAt(i, paper.set(PAPERS[i % PAPERS.length]).multiplyScalar(0.92)); return { a: rnd(), b: rnd(), c: rnd(), d: rnd(), e: rnd() }; });
  const party = { t: 99, x: 0, z: 0, wide: 1, n: 0, m: 1, up: 1, k: 0 };      // the last throw: seconds ago, where, how wide, how many, their size, how high, at which place
  let was = 0;                                                       // the clock of the act one frame ago
  // what each contest sheds: braces, ticks, letters, bubbles. They come out from behind its thing, on the side away from the words
  const SHED = phone ? 9 : 15, shedTex = picture(1024, 512, drawBits(list.map((a) => a.id)));
  const cell = new InstancedBufferAttribute(new Float32Array(SHED), 1);
  const shed = new InstancedMesh(new PlaneGeometry(1, 1), new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, uniforms: { uMap: { value: shedTex } }, vertexShader: shedVert, fragmentShader: shedFrag,
  }), SHED);
  shed.geometry.setAttribute('aCell', cell); shed.visible = false; shed.frustumCulled = false; shed.renderOrder = 5; scene.add(shed);
  const drift = Array.from({ length: SHED }, () => ({ a: rnd(), b: rnd(), c: rnd(), d: rnd() }));
  let shedOf = -1;                                                   // the act whose bits it holds now

  function drawShed({ f, T, still, here, now }) {
    const act = list[here - 1], close = smooth(1.35 - 3.1 * Math.abs(f - here));
    shed.visible = !!act && now > 0.05 && close > 0.01;
    if (!shed.visible) return;
    if (shedOf !== here) { shedOf = here; for (let i = 0; i < SHED; i++) cell.array[i] = (here - 1) * 3 + (i % 3); cell.needsUpdate = true; }
    const { hang: P, dm: big } = put[here], { rise, side } = act, tall = hangings.things[here - 1].tall * big, y0 = P.y - tall * (rise ? 0.25 : 0.45), z0 = P.z - 0.35;
    for (let i = 0; i < SHED; i++) {
      const b = drift[i], turn = (reduced ? 3 : now) * (0.105 + 0.05 * b.a) - Math.pow(i / SHED, 1.35) * 0.95, life = turn - Math.floor(turn);
      const out = side * (rise ? 0.2 + 1.9 * b.d * life : (0.25 + 2.1 * b.d) * smooth(life * 2.4)) * big;
      const s = turn < 0 ? 0 : close * big * (0.52 + 0.3 * b.b) * smooth(life * 9) * (1 - smooth((life - 0.82) / 0.18));
      dummy.position.set(P.x + out + 0.2 * big * Math.sin(T * 0.9 * still + b.c * 6.3), rise ? y0 + life * 2.3 * big : lerp(y0, 0.35, life), z0 - 0.5 * b.c);
      dummy.quaternion.copy(camera.quaternion); dummy.rotateZ((rise ? 0.2 : 0.5) * Math.sin(T * (0.7 + b.a) * still + b.d * 6.3));
      dummy.scale.setScalar(Math.max(1e-4, s)); dummy.updateMatrix(); shed.setMatrixAt(i, dummy.matrix);
    }
    shed.instanceMatrix.needsUpdate = true;
  }
  function drawConfetti(f) {
    const near = clamp01(1.6 - 1.6 * Math.abs(f - party.k));
    bits.visible = party.t < 7.5 && near > 0.01;
    if (!bits.visible) return;
    for (let i = 0; i < BITS; i++) {
      // s: its own seconds in the air. drag: how far its throw has carried it. by: less far on the side of the stacks and the words
      const b = fly[i], s = Math.max(0, party.t - b.e * 0.25), side = i % 2 ? 1 : -1, drag = (1 - Math.exp(-2.1 * s)) / 2.1, by = party.k < END && side * party.x < 0 ? 0.45 : 1;
      const x = party.x + side * party.wide * (1.5 + b.d) * by + (by * side * -1 * (b.a * 3.4 - 1.2) * drag + Math.sin(s * (1.6 + b.b) + b.c * 6.3) * 0.28) * party.m;
      const y = (1.1 + (8 + 9 * b.b) * drag - (0.75 + 0.6 * b.c) * s) * party.m * party.up, air = y > 0.03, gone = i < party.n ? clamp01((7.2 - party.t) / 1.2) : 0;
      const spin = air ? s : (1.1 + (8 + 9 * b.b) * 0.476) / (0.75 + 0.6 * b.c);      // on the boards it lies still, as it landed
      dummy.position.set(x, Math.max(0.03, y), party.z + (b.c - 0.5) * 3.4 + 0.6);
      dummy.rotation.set(air ? spin * (2 + 3 * b.a) + b.b * 6 : -1.5, spin * (1 + 2 * b.c), air ? spin * 1.4 * side : b.a * 6);
      dummy.scale.setScalar(near * party.m * gone * clamp01(s * 6) * (0.75 + 0.5 * b.d)); dummy.updateMatrix(); bits.setMatrixAt(i, dummy.matrix);
    }
    bits.instanceMatrix.needsUpdate = true;
  }
  const papers = {
    party,
    // at the place k, n bits of paper
    throw(k, n) {
      if (reduced) return;
      const F = put[k].fall;
      party.t = 0; party.m = F.m; party.up = F.up; party.k = k; party.x = F.x; party.z = F.z; party.wide = k === END ? 5.5 : F.m; party.n = Math.min(BITS, n);
    },
    update(m) {
      const { here, now, dt } = m, act = list[here - 1];
      drawShed(m);
      if (act && act.clear && was <= 0.5 && now > 0.5) papers.throw(here, 80);
      if (here === END && was <= 1.5 && now > 1.5) papers.throw(here, BITS);
      was = now;
      party.t += dt;
      drawConfetti(m.f);
    },
    leave() { bits.visible = shed.visible = false; party.t = 99; was = 0; },
    dispose() { for (const m of [bits, shed]) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); m.dispose(); } shedTex.dispose(); },
  };
  return papers;
}
