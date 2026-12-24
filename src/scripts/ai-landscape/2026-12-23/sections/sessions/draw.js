// The lanterns and the strings of the scene, drawn by the graphics chip: every lantern (its body, the light around it, its
// light on the boards and its mirror in them) in three calls, every string in one. A part adds what it wants to see
// each frame, in the order it is laid down, and the section draws it all at the end.
import {
  AddEquation, Color, CustomBlending, DoubleSide, DynamicDrawUsage, Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh,
  OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, Vector2,
} from 'three';
import { clamp01 } from '../../core/clock.js';
import { art } from '../../worlds/_default.js';
import { lanternPictures } from './paper.js';

export const RIM = 0.45;                                            // from a lantern's middle down to its rim, in its own height
// the point of a lantern's rim where a string is tied, dx to the side
export const hook = (o, out, dx = 0) => out.set(o.x + dx * o.s + Math.sin(o.roll) * RIM * o.s, o.y - RIM * o.s, o.z);

const BLEND = { transparent: true, depthWrite: false, side: DoubleSide, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor };

// ---- shaders: the lanterns. iPos: where it is and its height. iLook: lit, shown, which picture (-1: a light with no lantern), jade.
// iMore: roll, seed, how crumpled, how strong its light is
const NOISE = `
  vec3 enc(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }
  float h1(float n) { return fract(sin(n * 91.7) * 437.5); }
  float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
  float vn(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    float a = h1(dot(i, vec2(1.0, 57.0))), b = h1(dot(i + vec2(1.0, 0.0), vec2(1.0, 57.0)));
    float c = h1(dot(i + vec2(0.0, 1.0), vec2(1.0, 57.0))), d = h1(dot(i + vec2(1.0, 1.0), vec2(1.0, 57.0)));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
`;
const FLAME = `
  uniform float uTime;
  float breath(float s) { return 1.0 + 0.045 * sin(uTime * 2.1 + s * 7.0) + 0.03 * sin(uTime * 5.3 + s * 13.0); }
  vec3 hue(float t) { return mix(vec3(1.0, 0.60, 0.24), vec3(0.36, 0.95, 0.74), t); }
`;
// the boards of the terrace, as the light on them shows them
const PLANKS = `
  vec3 plank(vec2 p) {
    float r = p.y / 1.7 + 0.3, id = floor(r), f = abs(fract(r) - 0.5) * 1.7;
    float g = vn(vec2(p.x * 0.55 + id * 7.0, p.y * 9.0));
    return vec3(1.0, 0.8, 0.62) * (0.8 + 0.4 * h1(id * 0.45)) * (0.72 + 0.56 * g) * (1.0 - 0.7 * smoothstep(0.79, 0.84, f));
  }
`;
const OUT = `
  varying vec2 vQ; varying vec4 vLook; varying vec4 vMore; varying vec3 vW;
`;
const IN = `
  attribute vec4 iPos; attribute vec4 iLook; attribute vec4 iMore;
  ${OUT}
`;
const BODY_VERT = `${IN}
  void main() {
    vQ = position.xy * 3.0; vLook = iLook; vMore = iMore;
    vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    float c = cos(iMore.x), s = sin(iMore.x);
    vec2 q = mat2(c, s, -s, c) * vQ * iPos.w;
    vW = iPos.xyz + R * q.x + U * q.y;
    gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
  }`;
const BODY_FRAG = `${NOISE}${FLAME}
  uniform sampler2D uAtlas; uniform vec3 uCold;
  ${OUT}
  void main() {
    float lit = vLook.x, kind = vLook.z, tint = vLook.w, fl = breath(vMore.y), a = 0.0, on = clamp(lit, 0.0, 1.0);
    vec3 col = vec3(0.0);
    if (kind > -0.5) {
      vec2 c = clamp(vQ + 0.5, 0.004, 0.996);
      float in1 = step(abs(vQ.x), 0.5) * step(abs(vQ.y), 0.5);
      vec4 t = texture2D(uAtlas, vec2((c.x + kind) * 0.25, c.y)), d = texture2D(uAtlas, vec2((c.x + 3.0) * 0.25, c.y));
      float low = exp(-c.y * 2.5), l = dot(t.rgb, vec3(0.3, 0.55, 0.15));
      vec3 hot = t.rgb * mix(vec3(0.92, 0.66, 0.50), vec3(1.30, 1.02, 0.70), low) * 1.12 + vec3(1.0, 0.44, 0.11) * (0.10 + 0.36 * low);
      vec3 jade = vec3(0.42, 1.0, 0.80) * (l * 1.02 + 0.04) + vec3(0.75, 1.0, 0.8) * 0.42 * low;
      hot = mix(hot, jade, tint) * fl * mix(0.5, 1.0, on) * max(1.0, lit);
      vec3 cold = mix(vec3(l) * (1.0 - 0.5 * clamp((t.r - t.b) * 1.5, 0.0, 1.0)), d.rgb, vMore.z) * uCold;
      a = mix(t.a, d.a, vMore.z) * in1;
      col = enc(mix(cold, hot, smoothstep(0.0, 0.85, on)));
    }
    vec2 h = (vQ - vec2(0.0, kind > -0.5 ? -0.12 : 0.0)) * vec2(1.04, 0.94);
    float r2 = dot(h, h), edge = 1.0 - smoothstep(0.45, 1.5, length(vQ));
    float glow = kind > -0.5 ? 0.44 * exp(-r2 * 4.4) + 0.19 * exp(-r2 * 1.1) : 0.95 * exp(-r2 * 24.0) + 0.34 * exp(-r2 * 4.6);
    glow = glow * edge * lit * fl * vMore.w;
    glow = max(0.0, glow + (ign(gl_FragCoord.xy) - 0.5) / 255.0 * step(0.001, glow));
    gl_FragColor = vec4(col * a + hue(tint) * glow * (1.0 - 0.6 * a), a) * vLook.y;
  }`;
// the light a lantern lays on the boards under it. Too high to light them: nothing is drawn
const POOL_VERT = `${IN}
  void main() {
    float h = max(0.0, iPos.y - iPos.w * 0.5), r = iPos.w * 1.5 + h * 0.85;
    vLook = iLook; vMore = iMore;
    vMore.x = max(0.0, 1.0 / (1.0 + h * h * 0.16 / max(0.2, iPos.w * iPos.w)) - 0.03) * step(-0.5, iLook.z);
    vQ = position.xy * 2.0; vW = vec3(iPos.x + vQ.x * r * 1.25, 0.008, iPos.z + vQ.y * r);
    gl_Position = vMore.x * iLook.x * iLook.y < 0.002 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(vW, 1.0);
  }`;
const POOL_FRAG = `${NOISE}${FLAME}${PLANKS}${OUT}
  void main() {
    float r = length(vQ);
    float k = pow(1.0 - smoothstep(0.0, 1.0, r), 2.0) * vLook.x * vLook.y * vMore.x * breath(vMore.y) * min(1.3, vMore.w);
    if (k < 0.002) discard;
    gl_FragColor = vec4(hue(vLook.w) * plank(vW.xz) * k * 0.62, 0.0);
  }`;
// and its mirror in their polish: long and soft, broken by the seams
const TWIN_VERT = `${IN}
  void main() {
    vQ = position.xy * 2.0; vLook = iLook; vMore = iMore;
    float h = max(0.0, iPos.y - 0.4 * iPos.w); vMore.x = exp(-h * 0.13);
    vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    float tall = iPos.w * (1.15 + 0.12 * h);
    vW = vec3(iPos.x, -iPos.y - tall * 0.1, iPos.z) + R * vQ.x * iPos.w * 0.9 + vec3(0.0, vQ.y * tall, 0.0);
    gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
  }`;
const TWIN_FRAG = `${NOISE}${FLAME}${PLANKS}${OUT}
  void main() {
    vec3 d = vW - cameraPosition;
    float t = -cameraPosition.y / min(-0.001, d.y);
    vec3 p = cameraPosition + d * t;
    float look = 1.0 - clamp(-normalize(d).y, 0.0, 1.0);
    float k = exp(-(vQ.x * vQ.x * 7.0 + vQ.y * vQ.y * 3.0)) * (1.0 - smoothstep(0.6, 1.0, abs(vQ.y))) * (1.0 - smoothstep(0.7, 1.0, abs(vQ.x)));
    k *= (0.12 + 0.62 * pow(look, 5.0)) * vMore.x * vLook.x * vLook.y * min(1.4, vMore.w) * breath(vMore.y) * step(-0.5, vLook.z);
    if (k < 0.002) discard;
    gl_FragColor = vec4(mix(hue(vLook.w), vec3(1.0, 0.85, 0.6), 0.25) * plank(p.xz) * k * 0.8, 0.0);
  }`;

// ---- shaders: the strings. A twisted cord that always faces you, never thinner than a hair on the screen
const STRING_VERT = `
  attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; attribute vec4 iD;
  uniform vec2 uView; uniform float uTime; uniform float uThin;
  varying float vS; varying float vT; varying float vHalf; varying float vLong; varying vec4 vC; varying vec4 vD;
  vec3 at(float t) {
    vec3 p = mix(iA.xyz, iB.xyz, t); float k = 4.0 * t * (1.0 - t);
    p.x += (iC.x + 0.035 * sin(uTime * 1.1 + iD.x * 2.0 + t * 4.0)) * k; p.y -= iC.y * k;
    return p;
  }
  void main() {
    float t = position.x * iB.w;
    vec4 a = projectionMatrix * viewMatrix * vec4(at(t), 1.0), b = projectionMatrix * viewMatrix * vec4(at(t + 0.01), 1.0);
    vec2 d = (b.xy / b.w - a.xy / a.w) * uView; d = d / max(length(d), 1e-5);
    vHalf = max(iA.w * 0.5 * projectionMatrix[1][1] * uView.y * 0.5 / a.w, uThin);
    float wide = vHalf * 5.0 + 2.0;
    vS = position.y * wide / vHalf; vT = t; vLong = t * distance(iA.xyz, iB.xyz) / max(iA.w, 0.01); vC = iC; vD = iD;
    gl_Position = a + vec4(vec2(-d.y, d.x) * position.y * wide / uView * 2.0 * a.w, 0.0, 0.0);
  }`;
const STRING_FRAG = `
  uniform float uTime;
  varying float vS; varying float vT; varying float vHalf; varying float vLong; varying vec4 vC; varying vec4 vD;
  void main() {
    float s = abs(vS), px = 1.0 / vHalf, core = 1.0 - smoothstep(1.0 - px * 0.6, 1.0 + px * 0.9, s), b = vC.z;
    float twist = mix(0.0, sin(vLong * 2.4 + vS * 2.2), smoothstep(1.6, 3.2, vHalf));
    vec3 gold = mix(vec3(0.72, 0.44, 0.13), vec3(1.0, 0.86, 0.50), clamp(0.55 + 0.4 * twist - 0.4 * vS, 0.0, 1.0));
    vec3 twine = mix(vec3(0.42, 0.13, 0.09), vec3(0.86, 0.38, 0.26), clamp(0.5 + 0.35 * twist - 0.35 * vS, 0.0, 1.0));
    vec3 col = mix(gold, twine, vC.w);
    float bead = 0.0;
    if (abs(vD.y) > 0.01) {
      float q = fract((uTime * 0.42 + vD.x * 0.37) - (vD.y > 0.0 ? vT : 1.0 - vT));
      bead = exp(-q * 9.0) * smoothstep(0.0, 0.05, q) * 1.35 * abs(vD.y);
    }
    float k = clamp(b, 0.0, 1.0);
    col = col * mix(0.4, 1.0, k) * (1.0 + 0.25 * max(0.0, b - 1.0)) + vec3(1.0, 0.8, 0.45) * bead * 0.6;
    float halo = exp(-s * s * 0.22) * (0.10 * max(0.0, b - 0.3) + 0.55 * bead) * (1.0 - vC.w) * (1.0 - smoothstep(3.0, 5.0, s));
    float a = core * mix(0.42, 1.0, k);
    gl_FragColor = vec4(col * a + vec3(1.0, 0.66, 0.28) * halo * (1.0 - core), a) * vD.z;
  }`;

// ---- the lanterns: at most `max` a frame. pictures: the lantern pictures for a list on a screen, once they are here
export function createField(ctx, group, max) {
  const attr = () => new InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(DynamicDrawUsage);
  const pos = attr(), look = attr(), more = attr();
  const uniforms = { uTime: { value: 0 }, uAtlas: { value: null }, uCold: { value: new Color(0.30, 0.33, 0.46) } };
  const plane = new PlaneGeometry(1, 1), made = [];
  const layer = (vertexShader, fragmentShader, order, depthTest) => {
    const g = new InstancedBufferGeometry();
    g.index = plane.index; g.setAttribute('position', plane.attributes.position);
    g.setAttribute('iPos', pos); g.setAttribute('iLook', look); g.setAttribute('iMore', more);
    const mat = new ShaderMaterial({ vertexShader, fragmentShader, uniforms, depthTest, ...BLEND });
    const m = new Mesh(g, mat); m.renderOrder = order; m.frustumCulled = false; group.add(m); made.push(g, mat);
    return g;
  };
  const layers = [layer(BODY_VERT, BODY_FRAG, 15, true), layer(POOL_VERT, POOL_FRAG, -7, true), layer(TWIN_VERT, TWIN_FRAG, -5.5, false)];

  let atlas = null, gone = false, n = 0;
  const pictures = Promise.all([1, 2, 3, 4].map((k) => ctx.textures.load(art('house', `lanterns-${k}`)))).then((all) => {
    if (gone || all.some((t) => !t)) return null;
    const drawn = lanternPictures(all.map((t) => ctx.textures.picture(t)));
    atlas = drawn.atlas; uniforms.uAtlas.value = atlas;
    return drawn.pictures;
  });
  const put = (x, y, z, s, lit, show, kind, tint, roll, seed, dent, halo) => {
    if (n >= max || show < 0.01) return;
    if (kind >= 0) { s *= 0.25 + 0.75 * show; show = clamp01(show * 5); }
    pos.setXYZW(n, x, y, z, s); look.setXYZW(n, lit, show, kind, tint); more.setXYZW(n, roll, seed, dent, halo); n++;
  };
  return {
    pictures,
    lantern(o) { put(o.x, o.y, o.z, o.s, o.lit, o.show, o.kind, o.tint, o.roll, o.seed, o.dent, o.halo); },
    // a light with no lantern: a window, a screen, a spark
    light(x, y, z, size, show, seed, halo) { put(x, y, z, size, 1, show, -1, 0, 0, seed, 0, halo); },
    draw() {
      uniforms.uTime.value = ctx.reduced ? 0 : ctx.time;
      for (const g of layers) g.instanceCount = uniforms.uAtlas.value ? n : 0;
      pos.needsUpdate = look.needsUpdate = more.needsUpdate = true;
      n = 0;
    },
    dispose() { gone = true; for (const m of made) m.dispose(); plane.dispose(); if (atlas) atlas.dispose(); },
  };
}

// ---- the strings, at most `max` a frame
export function createStrings(ctx, group, max) {
  const SEG = 30, geo = new InstancedBufferGeometry(), p = new Float32Array((SEG + 1) * 6), idx = [];
  for (let i = 0; i <= SEG; i++) {
    p.set([i / SEG, -1, 0, i / SEG, 1, 0], i * 6);
    if (i < SEG) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  geo.setAttribute('position', new Float32BufferAttribute(p, 3)); geo.setIndex(idx);
  const attr = (name) => { const a = new InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(DynamicDrawUsage); geo.setAttribute(name, a); return a; };
  const a0 = attr('iA'), b0 = attr('iB'), c0 = attr('iC'), d0 = attr('iD');
  const uniforms = { uTime: { value: 0 }, uView: { value: new Vector2(1, 1) }, uThin: { value: 1 } };
  const mat = new ShaderMaterial({ uniforms, vertexShader: STRING_VERT, fragmentShader: STRING_FRAG, ...BLEND });
  const m = new Mesh(geo, mat); m.renderOrder = 14; m.frustumCulled = false; group.add(m);
  let n = 0;
  return {
    // from a to b, as much of it as is drawn (0..1). o: w its thickness, bow and sag how it bends, kind 0 gold or 1 red twine,
    // pulse a bead of light that runs along it, up to the lantern, or down from it when it is negative
    add(a, b, drawn, bright, show, o) {
      if (n >= max || show <= 0.01 || drawn <= 0.002) return;
      a0.setXYZW(n, a.x, a.y, a.z, o.w); b0.setXYZW(n, b.x, b.y, b.z, drawn);
      c0.setXYZW(n, o.bow, o.sag, bright, o.kind); d0.setXYZW(n, o.seed, o.pulse, show, 0); n++;
    },
    draw() {
      ctx.renderer.getDrawingBufferSize(uniforms.uView.value);
      uniforms.uTime.value = ctx.reduced ? 0 : ctx.time; uniforms.uThin.value = ctx.renderer.getPixelRatio() * 0.8;
      geo.instanceCount = n;
      a0.needsUpdate = b0.needsUpdate = c0.needsUpdate = d0.needsUpdate = true;
      n = 0;
    },
    dispose() { geo.dispose(); mat.dispose(); },
  };
}
