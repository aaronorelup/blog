// The house around the stage: the red curtain, the two strings of lanterns of the bow, and the guests in the row before you.
import { AdditiveBlending, Color, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, Vector3 } from 'three';
import { lerp, smooth, span } from '../../core/clock.js';
import { drawCrest, drawDark, drawGlow, drawGuest, drawLantern, picture } from './drawings.js';
import { TAN } from './plan.js';

// ---- the curtain: two leaves of red paper folded like a fan. Closed they fill the window, open they are pressed together at
// the sides, gathered in at the waist. Folds, hem, fringe and the footlights are worked out in the shader; the crest is a picture
const curtainVert = `uniform float uOpen, uAside, uHalf, uTall, uZ, uDir, uTime, uStill, uOut, uGather; varying vec4 vQ;
  void main() {
    float s = position.x, y = position.y, k = smoothstep(0.0, 1.0, uOpen * 1.14 - 0.14 * (1.0 - y));
    float waist = exp(-pow((y - 0.46) / 0.15, 2.0)), full = uHalf * uGather * (1.0 - 0.5 * waist) * (1.0 + 0.55 * smoothstep(0.5, 0.95, y));
    float shut = s * uHalf * 1.18, t = abs(fract(s * 11.0) * 2.0 - 1.0), go = sin(3.1416 * k);
    float x = mix(shut, uHalf * uOut - (1.0 - s) * full, k) + uAside * uHalf * 0.6;
    x += uStill * ((0.015 + 0.04 * k) * sin(uTime * 0.9 + s * 5.0) * (1.0 - y) + 0.14 * go * sin(y * 4.0 - uTime * 4.0 + s * 3.0) * (1.0 - y));
    vQ = vec4(s, y * uTall, shut, k);
    gl_Position = projectionMatrix * viewMatrix * vec4(uDir * x, y * uTall - 0.02, uZ + mix(0.17, 0.32, k) * (t * 2.0 - 1.0), 1.0);
  }`;
const curtainFrag = `uniform vec3 uRed, uDeep, uGold; uniform sampler2D uMap; uniform float uR, uCy, uTall; varying vec4 vQ;
  float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
  void main() {
    float f = fract(vQ.x * 11.0), t = abs(f * 2.0 - 1.0), lit = step(0.5, f), id = floor(vQ.x * 22.0), y = vQ.y;
    float shade = mix(mix(0.16, 0.4, t), mix(0.6, 1.0, t), lit) * (0.86 + 0.2 * h(vec2(id, 3.0)));
    shade *= mix(1.0, mix(0.7, 1.05, lit), vQ.w);
    vec3 col = mix(uDeep, uRed, shade) * (0.95 + 0.1 * h(floor(vQ.zy * 34.0)));
    col += uRed * 0.5 * smoothstep(0.955, 1.0, t);
    // the hem: a band of paper waves, a fine line over it, a fringe under it
    vec2 q = vec2(vQ.z * 1.7, (y - 0.42) / 0.5);
    float d = length(vec2(fract(q.x) - 0.5, q.y * 0.6));
    float ring = smoothstep(0.03, 0.05, abs(d - 0.44)) * smoothstep(0.03, 0.05, abs(d - 0.27)) * smoothstep(0.03, 0.05, abs(d - 0.12));
    float band = step(0.42, y) * step(y, 0.92), line = step(1.02, y) * step(y, 1.08);
    float fringe = step(y, 0.36) * step(0.3, fract(vQ.z * 8.0)) * step(0.05 + 0.08 * h(vec2(floor(vQ.z * 8.0), 1.0)), y);
    float gold = max(max(band, line), fringe);
    col = mix(col, uGold * mix(0.5, 1.0, max(ring, 1.0 - band)) * (0.3 + 0.8 * shade), gold);
    vec4 e = texture2D(uMap, vec2(vQ.z / uR, (y - uCy) / (2.0 * uR) + 0.5));
    col = mix(col, e.rgb * (0.42 + 0.75 * shade), e.a * step(vQ.z, uR));
    // light: the footlights from below, one soft pool on the crest, and the dark of the house above
    vec2 o = vec2(vQ.z, y - uCy) / (uR * 1.9);
    float foot = exp(-max(y, 0.0) / 1.7) * (0.8 + 0.3 * cos(vQ.z * 2.4)), pool = exp(-dot(o, o));
    col *= mix(0.62, 0.26, smoothstep(0.3, 1.0, y / uTall)) + vec3(1.0, 0.74, 0.48) * 0.95 * foot + vec3(1.0, 0.86, 0.66) * 0.62 * pool;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }`;

export function createCurtain(ctx, plan) {
  const { scene, phone, mats } = ctx, crest = picture(256, 512, drawCrest);
  const u = {
    uOpen: { value: 0 }, uAside: { value: 0 }, uHalf: { value: 1 }, uTall: { value: 1 }, uZ: { value: plan.Z + 1.5 },
    uTime: mats.shared.uTime, uStill: { value: ctx.reduced ? 0 : 1 }, uOut: { value: phone ? 1.17 : 1.4 }, uGather: { value: phone ? 0.27 : 0.24 },
    uRed: { value: new Color('#C4202B') }, uDeep: { value: new Color('#3E040B') }, uGold: { value: new Color('#EDB04A') },
    uMap: { value: crest }, uR: { value: 1 }, uCy: { value: 1 },
  };
  const geo = new PlaneGeometry(1, 1, 132, 20).translate(0.5, 0.5, 0);
  const leaves = [-1, 1].map((d) => {
    const m = new Mesh(geo, new ShaderMaterial({ transparent: true, side: DoubleSide, uniforms: { ...u, uDir: { value: d } }, vertexShader: curtainVert, fragmentShader: curtainFrag }));
    m.renderOrder = 24; m.frustumCulled = false; m.visible = false; scene.add(m);
    return m;
  });
  return {
    // m.open: 0 shut, 1 open. m.aside: the two leaves leave the window altogether, for the acts
    update(m) {
      const hung = m.u > 0.02 && m.aside < 0.99 && (phone || m.open < 0.999), d = plan.drape;
      for (const l of leaves) l.visible = hung;
      if (hung) { u.uOpen.value = m.open; u.uAside.value = m.aside; u.uHalf.value = d.half; u.uTall.value = d.tall; u.uR.value = d.r; u.uCy.value = d.cy; }
    },
    leave() { for (const l of leaves) l.visible = false; },
    dispose() { for (const l of leaves) { scene.remove(l); l.material.dispose(); } geo.dispose(); crest.dispose(); },
  };
}

// ---- the lanterns of the bow: two strings of them come down and light up one after the other
const KNOTS = 15;                                                    // points along one string
export function createLanterns(ctx, plan) {
  const { scene, camera, mats, phone, reduced } = ctx;
  const lampTex = picture(200, 300, drawLantern), glowTex = picture(128, 128, drawGlow);
  const hung = (geo, mat, order) => { const m = new Mesh(geo, mat); m.renderOrder = order; m.visible = false; m.frustumCulled = false; return m; };
  const swags = [-1, 1].map((d, n) => {
    const cord = ctx.createThread({ color: '#8A6234', radius: 0.018, head: false });
    cord.points = Array.from({ length: KNOTS }, () => new Vector3()); cord.head = 1;
    const lamps = (phone ? [0.2, 0.5, 0.8] : [0.32, 0.51, 0.69]).map((q, i) => {
      const m = hung(new PlaneGeometry(1, 1).translate(0, -0.5, 0), mats.paper(lampTex, { side: 0, blended: true, self: true }), 5.4);
      const glow = hung(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false }), 5.5);
      scene.add(m, glow);
      return { m, glow, q, i };
    });
    return { d, cord, line: plan.swag[n], lamps };
  });
  // a point of one string, q along it, `lift` higher while it comes down
  const onSwag = (w, d, q, lift, out) => {
    const s = 1 - q, sway = (reduced ? 0 : 0.05) * Math.sin(ctx.time * 0.8 + d) * Math.sin(Math.PI * q);
    return out.set(s * s * w.a.x + 2 * s * q * w.low.x + q * q * w.b.x, s * s * w.a.y + 2 * s * q * w.low.y + q * q * w.b.y + lift + sway, 1.5);
  };
  return {
    update(m) {
      const { last, T, still } = m, since = m.there[m.END];
      for (const { d, cord, line, lamps } of swags) {
        cord.show = last > 0.01 ? 1 : 0;
        if (last > 0.01) {
          const lift = (1 - last) * (phone ? 9 : 5) - 0.02;
          for (let i = 0; i < KNOTS; i++) onSwag(line, d, i / (KNOTS - 1), lift, cord.points[i]);
          for (const l of lamps) {
            const w = Math.abs(line.a.x - line.b.x) * (phone ? 0.17 : 0.105) * (1 - 0.1 * (l.i % 2)), on = smooth(span(since, 0.35 + l.i * 0.16, 0.75 + l.i * 0.16));
            onSwag(line, d, l.q, lift, l.m.position); l.m.position.z += 0.1; l.m.scale.set(w, w * 1.5, 1);
            l.m.quaternion.copy(camera.quaternion); l.m.rotateZ(still * 0.07 * Math.sin(T * 1.1 + l.i * 1.4 + d));
            l.m.material.uniforms.uTint.value.setScalar(lerp(0.42, 1, on)); l.m.visible = true;
            l.glow.position.copy(l.m.position); l.glow.position.y -= w * 0.7; l.glow.position.z += 0.05; l.glow.scale.setScalar(w * 5.5);
            l.glow.quaternion.copy(camera.quaternion); l.glow.material.opacity = on * (0.85 + 0.08 * still * Math.sin(T * 1.7 + l.i * 2)); l.glow.visible = on > 0.01;
          }
        } else for (const l of lamps) l.m.visible = l.glow.visible = false;
        cord.update();
      }
    },
    leave() { for (const s of swags) { s.cord.show = 0; s.cord.update(); for (const l of s.lamps) l.m.visible = l.glow.visible = false; } },
    dispose() {
      for (const s of swags) { s.cord.dispose(); for (const l of s.lamps) for (const m of [l.m, l.glow]) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); } }
      lampTex.dispose(); glowTex.dispose();
    },
  };
}

// ---- the row of guests before you. They ride with the camera, like people you sit behind
const GZ = 7;                                                        // how far before the camera they sit
// where each sits (a share of the window), which of the five it is, how large
const SEATED = [
  [0.015, 2, 1.12], [0.092, 3, 0.98], [0.148, 4, 0.78], [0.236, 0, 1.08], [0.342, 3, 1.14], [0.408, 1, 0.82], [0.505, 2, 1.05],
  [0.588, 3, 0.95], [0.642, 4, 0.76], [0.738, 0, 1.0], [0.81, 3, 1.12], [0.905, 1, 0.9], [0.978, 2, 1.1],
];
const SEATED_PHONE = [[0.0, 3, 1.05], [0.17, 0, 1], [0.35, 4, 0.86], [0.53, 2, 1.08], [0.73, 1, 0.94], [0.93, 3, 1.1]];

export function createGuests(ctx, plan) {
  const { rig, camera, mats, phone } = ctx;
  const group = new Group(); group.visible = false; group.position.z = -GZ; camera.add(group);
  const texs = [0, 1, 2, 3, 4].map((k) => picture(256, 256, drawGuest(k)));
  const heads = (phone ? SEATED_PHONE : SEATED).map(([x, k, s], i) => {
    const m = new Mesh(new PlaneGeometry(1, 1).translate(0, 0.5, 0), mats.paper(texs[k], { side: 0, blended: true, self: true }));
    m.renderOrder = 28 + (i % 2) * 0.1; m.material.depthTest = false; m.frustumCulled = false; group.add(m);
    return { m, x, s, i };
  });
  // on a phone the page's words stand under the row: the dark of the house there, and its soft upper edge
  const flat = (more, order) => {
    const m = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ ...more, toneMapped: false, transparent: true, depthTest: false, depthWrite: false }));
    m.renderOrder = order; m.frustumCulled = false; group.add(m);
    return m;
  };
  const pit = phone ? flat({ color: '#0E0916' }, 27) : null;
  if (phone) texs.push(picture(4, 128, drawDark));
  const fade = phone ? flat({ map: texs.at(-1) }, 28.5) : null;
  return {
    // since: seconds since paper was last thrown. They look, sway, and hop in their seats for a clear win
    update(m, since) {
      const { T, still } = m, h = GZ * TAN, w = h * plan.shape, cheer = still * Math.exp(-0.9 * since) * (since < 5 ? 1 : 0), high = lerp(0.108, 0.072, m.down);
      group.visible = true;
      group.position.x = (0.5 - rig.cur.cx) * w; group.position.y = -(0.5 - rig.cur.cy) * h;
      if (pit) { pit.position.set(0, -0.4 * h, -0.02); pit.scale.set(w * 1.3, 0.24 * h, 1); fade.position.set(0, -0.268 * h, 0.04); fade.scale.set(w * 1.3, 0.09 * h, 1); }
      for (const g of heads) {
        const s = h * (phone ? 0.115 : 0.15) * g.s, sit = phone ? -0.292 * h : -h / 2 - s * 0.8 + h * high * g.s;
        const y = sit + h * 0.022 * Math.abs(Math.sin(since * 7.5 + g.i * 1.9)) * cheer + still * h * 0.0018 * Math.sin(T * 0.9 + g.i * 2.2);
        g.m.position.set((g.x - 0.5) * w - ctx.input.x * w * 0.012, y, g.i % 2 ? 0.02 : 0); g.m.scale.set(s * 1.25, s, 1); g.m.rotation.z = still * 0.03 * Math.sin(T * 0.5 + g.i * 1.7);
      }
    },
    leave() { group.visible = false; },
    dispose() {
      for (const g of heads) { g.m.geometry.dispose(); g.m.material.dispose(); }
      for (const m of [pit, fade]) if (m) { m.geometry.dispose(); m.material.dispose(); }
      camera.remove(group); for (const t of texs) t.dispose();
    },
  };
}
