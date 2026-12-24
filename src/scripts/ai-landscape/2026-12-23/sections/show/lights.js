// The light of the show: the spotlight that swings from winner to winner, the two beams that wander over the opening and the
// bow, the dusk over the rest of the stage while an act is on, and a soft dark behind the words where the whole stage is lit.
import { AdditiveBlending, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from 'three';
import { clamp01, easeIO, lerp, smooth, span } from '../../core/clock.js';

const SEG = 12;                                                      // pieces along a beam
const beamVert = 'attribute vec2 aQ; varying vec2 vQ; void main() { vQ = aQ; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }';
const beamFrag = `varying vec2 vQ; uniform float uA; uniform vec3 uColor; uniform float uTime;
  void main() {
    float x = abs(vQ.x), core = (0.5 + 0.5 * exp(-x * x * 2.4)) * (1.0 - smoothstep(0.86, 1.0, x));
    float haze = 0.86 + 0.14 * sin(vQ.x * 5.0 + vQ.y * 9.0 + uTime * 0.5) * sin(vQ.y * 21.0 - uTime * 0.7 + vQ.x * 3.0);
    gl_FragColor = vec4(uColor, core * haze * mix(1.0, 0.42, vQ.y) * (1.0 - smoothstep(0.86, 1.0, vQ.y)) * uA);
  }`;
const duskVert = 'varying vec3 vP; void main() { vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }';
const wallFrag = `varying vec3 vP; uniform float uA;
  void main() { gl_FragColor = vec4(0.02, 0.02, 0.07, uA * smoothstep(-0.4, 3.0, vP.y)); }`;
// over the boards, with a hole where the spotlight falls and its pool of light in it
const boardsFrag = `varying vec3 vP; uniform float uA; uniform vec3 uAt; uniform float uR; uniform float uGlow;
  void main() {
    float d = length((vP.xz - uAt.xz) * vec2(1.0, 1.5)) / uR, pool = 1.0 - smoothstep(0.62, 1.0, d);
    float back = smoothstep(-12.0, -7.0, vP.z);
    vec3 c = mix(vec3(0.03, 0.02, 0.06), vec3(1.0, 0.74, 0.4), pool);
    gl_FragColor = vec4(c, mix(uA * smoothstep(0.7, 1.7, d) * back, uGlow * (0.6 + 0.4 * (1.0 - d)), pool));
  }`;

// One beam of dusty light, a strip that always turns its flat side to the camera
function createBeam({ scene, camera, mats }) {
  const pos = new Float32Array((SEG + 1) * 6), q = [], idx = [];
  for (let i = 0; i <= SEG; i++) { q.push(-1, i / SEG, 1, i / SEG); if (i < SEG) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(pos, 3)); geo.setAttribute('aQ', new Float32BufferAttribute(q, 2)); geo.setIndex(idx);
  const mat = new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending,
    uniforms: { uA: { value: 0 }, uColor: { value: new Color('#FFB964') }, uTime: mats.shared.uTime },
    vertexShader: beamVert, fragmentShader: beamFrag,
  });
  const mesh = new Mesh(geo, mat); mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 4; scene.add(mesh);
  const from = new Vector3(), to = new Vector3(), side = new Vector3(), v = new Vector3();
  return {
    from, to,
    // w0, w1: half its width at the lamp and on the boards
    set(amount, w0, w1) {
      mesh.visible = amount > 0.004; mat.uniforms.uA.value = amount;
      if (!mesh.visible) return;
      side.copy(to).sub(from).cross(v.copy(camera.position).sub(to)).normalize();
      const a = geo.attributes.position;
      for (let i = 0; i <= SEG; i++) {
        const k = i / SEG, w = lerp(w0, w1, k);
        for (let s = 0; s < 2; s++) { v.lerpVectors(from, to, k).addScaledVector(side, (s ? 1 : -1) * w); a.setXYZ(i * 2 + s, v.x, v.y, v.z); }
      }
      a.needsUpdate = true;
    },
    dispose() { scene.remove(mesh); geo.dispose(); mat.dispose(); },
  };
}

export function createLights(ctx, plan, acts) {
  const { scene, camera, studio, house, mats, phone } = ctx, { put } = plan, { END, winAt } = acts;
  const spot = createBeam(ctx), sweeps = [createBeam(ctx), createBeam(ctx)], lit = new Vector3();
  const dusk = [wallFrag, boardsFrag].map((fragmentShader, flat) => {
    const m = new Mesh(new PlaneGeometry(1, 1, flat ? 1 : 3), new ShaderMaterial({
      transparent: true, depthWrite: false, vertexShader: duskVert, fragmentShader,
      uniforms: { uA: { value: 0 }, uAt: { value: new Vector3() }, uR: { value: 5 }, uGlow: { value: 0 } },
    }));
    if (flat) { m.rotation.x = -Math.PI / 2; m.scale.set(90, 120, 1); m.position.set(0, 0.012, 36); m.renderOrder = -6.8; }
    else {
      m.scale.set(80, 40, 1); m.position.set(0, 19.6, -12); m.renderOrder = -6.9;
      // its two ends bend forward: the wall is round, and in a very wide window its sides would stand before a flat one, undimmed
      const p = m.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i); if (Math.abs(x) < 0.4) p.setX(i, Math.sign(x) * 0.3); else p.setZ(i, 26); }
    }
    m.visible = false; m.frustumCulled = false; scene.add(m);
    return m;
  });
  const pool = dusk[1].material.uniforms;
  const veil = phone ? null : new Mesh(new PlaneGeometry(1, 1), mats.paper(ctx.textures.soft(true), { side: 0, blended: true, mask: true, self: true, tint: '#05040E', opacity: 0 }));
  if (veil) { veil.renderOrder = -6; veil.visible = false; veil.frustumCulled = false; scene.add(veil); }
  const lamps = house.sets.stage.lanterns, full = lamps.map((l) => l.k);      // the set's own lanterns, turned down for an act

  return {
    update(m) {
      const { A, B, j, q, e, f, T, still, here, now, bye, last, down } = m;
      // it swings from winner to winner, and over the row on its way. In the opening and at the bow it is the whole stage that is lit
      const wa = winAt(j) < 0 ? 0 : A.front, wb = winAt(j + 1) < 0 ? 0 : B.front;
      const roam = Math.sin(Math.PI * q) * (j > 0 && j < END - 1 ? (Math.sign(wa) === Math.sign(wb) ? 0.92 : 0.3) : 0);
      const sx = lerp(lerp(wa, wb, easeIO(q)), lerp(A.row, B.row, e), roam), sz = lerp(lerp(A.z, B.z, easeIO(q)), 1.4, roam), sm = lerp(A.m, B.m, easeIO(q));
      const flare = 1 + 0.35 * Math.exp(-3.2 * now) * clamp01(now * 9) * (here > 0 && here < END ? 1 : 0);
      lit.set(sx, lerp(3.4, 2.9, down), lerp(1.5, sz - 1.2, down));
      const g = studio.glow;
      g.pos.copy(lit); g.color.set('#FFE2B4'); g.cap = 0.9; g.lamp = 0.65 * down;
      g.amount = lerp(lerp(0.75, 1.0, m.bowing * (1 - bye)), 1.02 * flare, down); g.radius = lerp(12.5, 5.6 * sm, down);
      lamps.forEach((l, i) => { l.k = full[i] * lerp(lerp(1.15, 1.7, m.bowing), 0.62, down); });
      spot.from.set(sx * 0.84, 13 * sm, sz + 1); spot.to.set(sx, 0, sz); spot.set(0.34 * down * flare, 0.12, 3.0 * sm);
      for (const d of dusk) { d.visible = down > 0.004; d.material.uniforms.uA.value = 0.5 * down; }
      pool.uAt.value.set(sx, 0, sz + 0.2); pool.uR.value = 4.3 * sm; pool.uGlow.value = 0.34 * down * flare;
      // two warm beams wander over the opening. At the bow they stand to the sides, one over each half of the row, and leave the words in peace
      sweeps.forEach((s, i) => {
        const d = i ? 1 : -1, on = (1 - down) * (1 - bye * 0.4), sw = still * Math.sin(T * 0.45 + i * 2.4);
        s.from.set(d * lerp(9, 11, last), 16, plan.Z + 2);
        s.to.set(d * lerp(1.5 + 2.6 * sw - 4, 5.6 + 1.3 * sw, last), 0, lerp(plan.Z + 1.6, 1.5, f < 1 ? smooth(span(m.open, 0.3, 0.7)) : 1));
        s.set(0.2 * on, 0.4, 3.0);
      });
      if (veil) {
        const o = Math.max(0.5 * (1 - smooth(span(f, 0, 0.7))) * smooth(span(m.open, 0.5, 1)), 0.72 * last * (1 - bye)), p = f < 1 ? put[0] : put[END];
        veil.visible = o > 0.01;
        if (veil.visible) { veil.position.copy(p.veil); veil.quaternion.copy(camera.quaternion); veil.scale.set(p.big * 1.12, p.big * 0.62, 1); veil.material.uniforms.uOpacity.value = o; }
      }
    },
    leave() {
      spot.set(0); for (const s of sweeps) s.set(0);
      for (const d of dusk) d.visible = false;
      if (veil) veil.visible = false;
      lamps.forEach((l, i) => { l.k = full[i]; });
    },
    dispose() {
      spot.dispose(); for (const s of sweeps) s.dispose();
      for (const d of [...dusk, ...(veil ? [veil] : [])]) { scene.remove(d); d.geometry.dispose(); d.material.dispose(); }
    },
  };
}
