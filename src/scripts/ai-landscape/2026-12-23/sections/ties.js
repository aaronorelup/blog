// Who needs whom: a garden pond at night. Five mossy islets, a figure on each with a paper lantern in its colour, and
// a red paper bridge for everything one of them gets from another. A bridge arrives as a roll of planks that unrolls over
// its arch, then its railings stand up behind it. A small light walks each bridge from the one who gets something to the
// one it gets it from, the way the sentence reads: Claude, rents computers, Grok. And what it went for comes back over the
// same bridge: a computer, a mind (a glowing bulb). What one gives away itself (a mind, money for a share) goes with the light.
// The water is a real mirror: the garden is drawn a second time from under the surface (layer MIRROR), and the ripples
// bend that picture. The shore is the house's own pond picture, cut out of its sky and stood around the water.
import { AdditiveBlending, BufferGeometry, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, HalfFloatType, Matrix4, Mesh, PerspectiveCamera, Plane, PlaneGeometry, Points, Quaternion, Raycaster, ShaderMaterial, SphereGeometry, Vector2, Vector3, Vector4, WebGLRenderTarget } from 'three';
import { backOut, clamp01, damp, easeIO, lerp, smooth, span } from '../core/clock.js';
import { $$ } from '../core/dom.js';
import { createTouch } from '../core/touch.js';
import { createWalk } from '../core/walk.js';
import { art } from '../worlds/_default.js';
import { world } from '../worlds/index.js';

const MIRROR = 3;                                   // the layer the water sees
const TOP = 0.56;                                   // how high the moss of an islet stands over the water
const PI = Math.PI;

// The five islets: where, how wide, the colour of the lantern and of the light it throws, where its pole stands (degrees,
// 0 toward the viewer), how tall the figure is and where its feet are in its picture (a share of the picture from its foot).
// fx, fz: where the figure stands if not in the middle (Grok steps forward, so the bridges that land behind him are seen).
// tag: how far around the stone its name moves at the first stop, out of the way of the bridges. dim: his lantern hangs right over the red planks, so it burns lower
const ISLES = [
  { id: 'anthropic', x: -5.2, z: -6.6, r: 2.25, lamp: '#FF8A55', light: '#FF9A62', pole: 215, tall: 2.9, foot: 0.112, tag: -1.2 },
  { id: 'openai', x: -9.6, z: 6.4, r: 2.2, lamp: '#FFF1D6', light: '#FFDDA0', pole: 295, tall: 2.75, foot: 0.03 },
  { id: 'google', x: 6.8, z: -6.6, r: 2.15, lamp: '#FFFFFF', light: '#A9C4FF', pole: 130, tall: 2.6, foot: 0.02 },
  { id: 'meta', x: 12.3, z: 5.4, r: 2.15, lamp: '#2F86FF', light: '#5B9DFF', pole: 120, tall: 2.7, foot: 0.03 },
  { id: 'xai', x: 1.4, z: 3.8, r: 2.9, lamp: '#FFF4E2', light: '#FFD9A8', pole: 172, tall: 2.35, foot: 0, fx: 0.6, fz: 0.75, dim: 0.55 },
];
const at5 = (id) => ISLES.findIndex((c) => c.id === id);

// How each bridge runs. off, bow: how far beside the straight line it starts and swings (the pairs with two bridges run side
// by side). high: its arch. away: the stops where it would stand in the way, so it rolls itself up. say: where its slip
// hangs at each stop: [how far along, how high over the planks, how far to the right as you see it in window heights,
// what holds it up: nothing, 1 a stick on the planks, 2 a stick in the water (the gap of the broken one)]
const RUNS = {
  'anthropic xai rents-computers-from': { off: 0.95, bow: 0.95, high: 1.5, away: [2, 3], say: [[0.58, 0.15, -0.165], [0.45, 1.65, 0, 1]] },
  'google xai rents-computers-from': { off: 0, bow: 0.5, high: 1.5, away: [2, 3], say: [[0.76, 0.05, 0.17], [0.6, 1.6, 0.06, 1]] },
  'google anthropic owns-part-of': { off: 0, bow: -0.6, high: 1.7, away: [3], say: [[0.5, 1.5, 0, 1], [0.5, 1.6, 0, 1]] },
  'xai anthropic thinks-with': { off: 0.95, bow: 0.95, high: 1.5, away: [1, 2], say: [[0.46, 0.35, 0.115], null, null, [0.5, 1.5, 0, 1]] },
  'openai xai runs-inside': { off: -0.95, bow: -0.95, high: 1.95, away: [1, 3], say: [[0.3, 1.2, -0.08], null, [0.42, 1.55, 0, 1]] },
  'meta google rents-computers-from': { off: 0, bow: 0.4, high: 1.45, away: [1, 2, 3], say: [[0.5, 1.4, 0.05]] },
  'xai openai sues': { off: -0.95, bow: -0.95, high: 0.95, broken: true, away: [0, 1, 3], say: [null, null, [0.5, 0.05, 0, 2]] },
};
// What crosses a bridge: its picture, how wide, and which way (1 with the light, -1 back to the one who went for it)
const GIFTS = { 'rents-computers-from': ['obj-gpu', 0.66, -1], 'owns-part-of': ['shop-3', 0.8, 1], 'thinks-with': ['hearb-2', 0.78, -1], 'runs-inside': ['hearb-2', 0.78, 1] };
const PACE = 1.55, REST = 0.7;                      // how fast a light walks, and how long it waits at the other side

// ---------------------------------------------------------------- shaders
const NOISE = /* glsl */ `
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }`;
const LIGHT = /* glsl */ `
uniform float uTime; uniform vec3 uMoon; uniform vec3 uLampP[5]; uniform vec3 uLampC[5]; uniform vec3 uHaze;
vec3 lamps(vec3 w, vec3 n, float wrap) {
  vec3 l = vec3(0.0);
  for (int i = 0; i < 5; i++) { vec3 d = uLampP[i] - w; float q = dot(d, d); l += uLampC[i] * (max(dot(n, d) * inversesqrt(q + 0.01), 0.0) * (1.0 - wrap) + wrap) / (1.0 + q * 0.22); }
  return l;
}
vec3 haze(vec3 c, vec3 w) { float r = length(w.xz); return mix(c, uHaze, 0.72 * smoothstep(18.0, 62.0, r)); }`;
const GRAIN = /* glsl */ `
float fibre(vec3 w) { return 0.62 * vn(vec2(w.x + w.z * 0.7, w.y * 1.3 + w.z * 0.6) * 6.0) + 0.38 * vn(vec2(w.x - w.z, w.y + w.x * 0.4) * 21.0); }`;

// Everything solid: rock, moss, poles, pads, bridges. Its own colour is on its corners. Moon from behind, lanterns near, and
// a cut edge that catches the light
const SOLID = /* glsl */ `${NOISE}${LIGHT}${GRAIN}
uniform float uLit; uniform float uSelf; uniform float uWalk; uniform float uWalkK; uniform float uWay; uniform float uLen; uniform vec3 uWarm;
varying vec3 vN; varying vec3 vW; varying vec3 vC; varying float vT;
void main() {
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vW);
  float g = fibre(vW);
  vec3 base = vC * (0.8 + 0.4 * g);
  if (vC.g > vC.r * 1.05) {
    // moss: small cushions, each round and lit on its own, darker in between
    vec2 q = vW.xz * 5.2 + vn(vW.xz * 2.3) * 1.5, c = floor(q), best = vec2(0.0); float near = 9.0;
    for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 o = c + vec2(float(i), float(j)), k = o + 0.2 + 0.6 * vec2(hash(o), hash(o + 5.1)) - q; float d = dot(k, k); if (d < near) { near = d; best = k; } }
    N = normalize(N + vec3(-best.x, 0.0, -best.y) * 0.42 * step(0.2, N.y)); base *= mix(1.12, 0.72, smoothstep(0.02, 0.6, near)) * (0.55 + 0.85 * vn(vW.xz * 1.3 + 4.0)) * (0.66 + 0.68 * vn(mod(vW.xz * 31.0, 61.0)));
    base = mix(base, base * vec3(1.35, 1.12, 0.6), vn(vW.xz * 0.9) * 0.75);
  }
  float sky = N.y * 0.5 + 0.5, moon = max(dot(N, uMoon) * 0.55 + 0.45, 0.0);
  vec3 light = mix(vec3(0.035, 0.055, 0.12), vec3(0.12, 0.17, 0.33), sky) + vec3(0.36, 0.42, 0.62) * moon * moon * 0.9;
  light += lamps(vW, N, 0.3);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * (0.4 + moon);
  vec3 col = base * light;
  col = mix(col * vec3(0.23, 0.27, 0.45), col + base * uSelf * (0.55 + 0.45 * sky + 0.2 * moon), uLit);
  col += (base * 0.8 + 0.012) * vec3(0.5, 0.65, 1.0) * rim * mix(0.12, 0.4, uLit);
  if (uWalkK > 0.0) {
    // the light that walks: bright on the planks under it, and a warm trail behind it
    float d = (vT - uWalk) * uLen * uWay, near = exp(-d * d * 0.9), tail = d < 0.0 ? exp(d * 0.55) : 0.0;
    col += (base * 1.5 + 0.03) * uWarm * (near * 1.25 + tail * 0.4) * uWalkK * uLit;
  }
  // very bright keeps its hue: red stays red
  float top = max(col.r, max(col.g, col.b)); if (top > 0.62) col *= (0.62 + 0.38 * (1.0 - exp((0.62 - top) / 0.55))) / top;
  gl_FragColor = vec4(haze(col, vW), 1.0);
  #include <colorspace_fragment>
}`;
const STILL = /* glsl */ `
attribute vec3 color; varying vec3 vN; varying vec3 vW; varying vec3 vC; varying float vT;
void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * normal; vC = color; vT = 0.0; gl_Position = projectionMatrix * viewMatrix * w; }`;

// A bridge. Each corner knows its place along the bridge (aP.x) and its offset from there: aP.y along, aQ.x up, aQ.y across.
// uGrow 0..1 is how much is laid. What is not laid yet is wound up in a roll that sits on the end of the laid part.
const SPAN = /* glsl */ `
attribute vec3 color; attribute vec4 aP; attribute vec3 aQ;
uniform vec3 uA; uniform vec3 uB; uniform vec3 uForm; uniform float uGrow; uniform float uIn; uniform float uBreak; uniform float uSink; uniform float uTime;
varying vec3 vN; varying vec3 vW; varying vec3 vC; varying float vT;
vec3 spine(float t) { vec3 d = uB - uA; vec2 s = normalize(vec2(-d.z, d.x)); float k = sin(3.14159265 * clamp(t, 0.0, 1.0)); vec3 p = mix(uA, uB, t); p.xz += s * uForm.x * k; p.y += uForm.y * pow(max(k, 0.0), 1.35); return p; }
void frame(float t, out vec3 P, out vec3 T, out vec3 N, out vec3 B) { P = spine(t); T = normalize(spine(min(t + 0.012, 1.0)) - spine(max(t - 0.012, 0.0))); B = normalize(cross(T, vec3(0.0, 1.0, 0.0))); N = cross(B, T); }
void main() {
  float t = aP.x, kind = aP.z, rnd = aP.w, F = min(uGrow, 1.0), L = uForm.z, up = aQ.x, rise = 1.0;
  vec3 P, T, N, B;
  if (t <= F || uGrow >= 1.0) {
    frame(t, P, T, N, B);
    if (kind > 0.5 && uGrow < 1.3) { float k = clamp((uGrow - t) / 0.2, 0.0, 1.0); rise = 1.0 - pow(1.0 - k, 3.0) + 0.14 * sin(k * 3.14159); }
  } else {
    vec3 T0, N0; frame(F, P, T0, N0, B);
    float th = 0.17, d = (t - F) * L, r0 = sqrt((1.0 - F) * L * th / 3.14159 + 0.03), r = sqrt(max(r0 * r0 - d * th / 3.14159, 0.004)), a = (r0 - r) * 6.28318 / th;
    P = P + N0 * r0 + r * (sin(a) * T0 - cos(a) * N0); T = cos(a) * T0 + sin(a) * N0; N = -sin(a) * T0 + cos(a) * N0;
    rise = 0.03;
  }
  float w = 1.0;
  if (kind > 0.5) up *= rise;
  vec3 U = kind > 0.5 ? normalize(mix(N, vec3(0.0, 1.0, 0.0), 0.85 * min(rise, 1.0))) : N;
  float side = aQ.y, along = aP.y;
  if (uBreak >= 0.0) {
    // the broken one: its middle gives way, falls and floats. The ends that are left sag toward the gap
    float hurt = smoothstep(0.0, 0.35, uBreak);
    if (aQ.z > 0.0) {
      float q = max(uBreak - (aQ.z - 1.0) * 0.55, 0.0), h = P.y - 0.05, tl = sqrt(max(h, 0.01) / 4.2), k = clamp(q / tl, 0.0, 1.0), land = smoothstep(0.82, 1.0, k);
      float a = (rnd - 0.5) * 3.2 * smoothstep(0.0, 1.0, k), b = sin(k * 3.14159) * (rnd - 0.35) * 2.2, later = clamp(q - tl, 0.0, 6.0);
      P.y = max(P.y - 4.2 * q * q, 0.045 + 0.02 * sin(uTime * 1.3 + rnd * 20.0)); P.xz += B.xz * (rnd - 0.5) * (0.9 * k + 0.12 * later) + T.xz * (fract(rnd * 7.3) - 0.5) * (0.5 * k + 0.08 * later);
      vec3 flatT = normalize(vec3(T.x, T.y * (1.0 - land), T.z)), T1 = flatT * cos(a) + B * sin(a), B1 = B * cos(a) - flatT * sin(a), N1 = normalize(cross(B1, T1));
      T = normalize(T1 * cos(b) + N1 * sin(b)); N = normalize(N1 * cos(b) - T1 * sin(b)); B = B1; U = N; up *= 1.0 - 0.93 * land; side *= 1.0 - 0.25 * land * step(0.5, kind);
    } else {
      float e = min(abs(t - 0.43), abs(t - 0.60)) * L, s = exp(-e * 1.5) * hurt;
      P.y -= 0.34 * s; P.xz += B.xz * 0.1 * s * (t < 0.5 ? 1.0 : -1.0);
      if (kind > 1.5) along *= hurt;             // splinters show only once it is broken
    }
  } else if (kind > 1.5) along = 0.0;
  vec3 p = P + (T * along + U * up + B * side);
  p = mix(spine(0.0), p, uIn); p.y -= uSink * (3.6 + 0.5 * sin(t * 9.0));
  vW = p; vN = T * normal.x + U * normal.y + B * normal.z; vC = color; vT = t;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;

// Cut-outs: the figures, the lotus, the reeds, the painted shore. uKey cuts a thing out of the night sky it was painted on
const CUTV = /* glsl */ `varying vec2 vUv; varying vec3 vW; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const CUTF = /* glsl */ `${NOISE}${LIGHT}
uniform sampler2D uMap; uniform vec4 uCrop; uniform float uKey; uniform float uOpacity; uniform float uLit; uniform float uSoft; uniform vec3 uTint; uniform float uGlow; uniform float uFoot;
varying vec2 vUv; varying vec3 vW;
void main() {
  vec2 uv = uCrop.xy + vUv * uCrop.zw;
  vec4 t = texture2D(uMap, uv); float a = t.a;
  if (uKey > 0.5) {
    vec3 s = pow(t.rgb, vec3(0.4545));
    a = max(smoothstep(-0.015, 0.045, max(s.r, s.g) - s.b), smoothstep(0.02, 0.06, 0.17 - s.b) * (1.0 - smoothstep(0.42, 0.5, uv.y)));
    a *= smoothstep(0.0, uSoft, vUv.x) * smoothstep(0.0, uSoft, 1.0 - vUv.x);
  }
  a *= uOpacity; if (a < 0.01) discard;
  vec3 near = lamps(vW, vec3(0.0, 1.0, 0.0), 1.0);
  vec3 dim = t.rgb * (vec3(0.13, 0.17, 0.32) + near * 0.3), lit = t.rgb * (uTint + near * 0.16);
  vec3 col = mix(dim, lit, uLit) + t.rgb * uGlow * smoothstep(0.35, 0.8, max(t.r, t.g));
  if (uFoot > 0.0) col = mix(uHaze * 0.9, col, smoothstep(0.0, uFoot, vUv.y) * 0.5 + 0.5);
  gl_FragColor = vec4(uKey > 0.5 ? haze(col, vW) : col, a);
  #include <colorspace_fragment>
}`;
// a glow in the air
const HALOF = /* glsl */ `uniform vec3 uColor; uniform float uAmt; varying vec2 vUv; varying vec3 vW;
void main() { float d = length(vUv - 0.5) * 2.0, a = max(1.0 - d, 0.0); a = (a * a * a * 0.8 + pow(a, 9.0) * 0.6) * smoothstep(0.0, 0.6, vW.y); gl_FragColor = vec4(uColor * uAmt * a, 1.0);
  #include <colorspace_fragment>
}`;
// paper lanterns, lit from inside: ribs around them, a dark cap and foot
const LAMPV = /* glsl */ `attribute vec3 color; attribute float aId; attribute vec4 aHang; uniform float uTime; varying vec3 vN; varying vec3 vW; varying vec3 vC; varying float vId; varying vec3 vL;
void main() { vec3 p = position; vL = p - aHang.xyz; float s = sin(uTime * 0.8 + aId * 1.7) * 0.05 * aHang.w; p.x += -vL.y * s; p.z += -vL.y * s * 0.6; vId = aId; vC = color; vW = p; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`;
const LAMPF = /* glsl */ `${NOISE} uniform float uTime; uniform float uOn[5]; varying vec3 vN; varying vec3 vW; varying vec3 vC; varying float vId; varying vec3 vL;
void main() {
  int id = int(vId + 0.5); float on = id == 0 ? uOn[0] : id == 1 ? uOn[1] : id == 2 ? uOn[2] : id == 3 ? uOn[3] : uOn[4];
  vec3 V = normalize(cameraPosition - vW); float f = max(dot(normalize(vN), V), 0.0);
  float y = vL.y + 0.62, rib = smoothstep(0.0, 0.22, abs(fract(y * 11.0) - 0.5) * 2.0);
  vec3 c = vC;
  if (id == 2) { float a = atan(vL.z, vL.x) / 6.28318 + 0.5; a = fract(a * 1.0 + 0.1) * 4.0; vec3 y4 = vec3(0.96, 0.56, 0.02), r4 = vec3(0.80, 0.07, 0.05), b4 = vec3(0.06, 0.26, 0.95), g4 = vec3(0.04, 0.44, 0.13); c = a < 1.0 ? y4 : a < 2.0 ? r4 : a < 3.0 ? b4 : g4; }
  if (id == 4) c = mix(vec3(0.012), c, 1.0 - rib * 0.93);
  float body = smoothstep(-0.44, -0.40, vL.y + 0.02) * 1.0;
  vec3 col = c * (0.35 + 0.95 * f) * (id == 4 ? 1.0 : 0.72 + 0.28 * rib) + (id == 4 ? vec3(0.0) : mix(c, vec3(1.0, 0.86, 0.6), 0.55) * pow(f, 5.0) * 0.55);
  col *= 0.9 + 0.12 * vn(vL.xy * 9.0) + 0.04 * sin(uTime * 2.1 + vId * 2.0);
  gl_FragColor = vec4(col * mix(0.10, 1.0, on) * 1.15, 1.0);
  #include <colorspace_fragment>
}`;

// The pond itself
const WATERV = /* glsl */ `uniform mat4 uMat; varying vec3 vW; varying vec4 vR; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vR = uMat * w; gl_Position = projectionMatrix * viewMatrix * w; }`;
const WATERF = /* glsl */ `${NOISE}${LIGHT}
uniform sampler2D uRefl; uniform vec3 uStone[5]; uniform vec4 uRing[8]; uniform vec3 uCalm; uniform float uMist;
varying vec3 vW; varying vec4 vR;
float hgt(vec2 p, float t) { return vn(vec2(p.x * 0.42 + t * 0.22, p.y * 1.25 - t * 0.3)) * 0.62 + vn(vec2(p.x * 1.1 - t * 0.35, p.y * 3.1 + t * 0.4)) * 0.26; }
void main() {
  vec2 P = vW.xz; float t = uTime, far = length(cameraPosition - vW), e = 0.05 + far * 0.004;
  float h0 = hgt(P, t); vec2 n = vec2(hgt(P + vec2(e, 0.0), t) - h0, hgt(P + vec2(0.0, e), t) - h0) / e;
  n *= 0.16 * (1.0 - 0.55 * smoothstep(20.0, 60.0, far));
  // the water lies still wherever the eye finds what stands at uCalm in it, from any height and distance
  vec2 g0 = uCalm.xy - cameraPosition.xz, q0 = P - cameraPosition.xz; float D = length(g0), al = max(dot(q0, g0) / D, 0.1);
  float calm = 1.0 - 0.88 * uCalm.z * (1.0 - smoothstep(1.7, 4.4, length(vec2((q0.x * g0.y - q0.y * g0.x) / al, cameraPosition.y * (D - al) / al - 2.1))));
  n *= calm;
  // every stone has slow rings around it, and stands in its own shade
  float edge = 9.0; vec2 toward = vec2(0.0);
  for (int i = 0; i < 5; i++) { vec2 d = P - uStone[i].xy; float r = length(d), q = r - uStone[i].z * (1.0 + 0.035 * sin(atan(d.y, d.x) * 5.0 + float(i))); if (q < edge) edge = q; if (q > -0.2 && q < 4.0) n += (d / r) * sin(q * 5.2 - t * 1.5) * exp(-max(q, 0.0) * 1.05) * 0.055 * calm; }
  // rings from a touch or a splash
  float crest = 0.0;
  for (int i = 0; i < 8; i++) { vec4 g = uRing[i]; if (g.w <= 0.0) continue; float a = t - g.z; if (a < 0.0 || a > 4.0) continue; vec2 d = P - g.xy; float r = length(d) + 0.001, q = (r - a * 1.55) * 2.6, k = exp(-q * q) * exp(-a * 0.95) * g.w; n += (d / r) * k * sin(q * 2.2 + 0.6) * 0.34; crest += k; }
  vec3 N = normalize(vec3(-n.x, 1.0, -n.y)), V = normalize(cameraPosition - vW);
  float F = 0.30 + 0.70 * pow(1.0 - max(dot(N, V), 0.0), 2.6);
  F = mix(F, min(1.0, F * 1.7 + 0.12), min(1.0, max(1.0 - calm, 0.0) * 1.35));
  vec2 uv = vR.xy / vR.w, push = vec2(n.x * 0.10, n.y * 0.24) * (0.35 + 9.0 / (9.0 + far)); push.y = -abs(push.y) * 0.4 + push.y * 0.6;
  float smear = 0.0045 * calm;
  vec3 r = texture2D(uRefl, uv + push).rgb * 0.44 + texture2D(uRefl, uv + push * 1.35 + vec2(0.0, smear)).rgb * 0.28 + texture2D(uRefl, uv + push * 0.7 - vec2(0.0, smear)).rgb * 0.28;
  vec3 deep = mix(vec3(0.0026, 0.0078, 0.021), vec3(0.005, 0.0155, 0.040), h0);
  vec3 col = deep + r * F * 1.12;
  // paper ripples: long soft lines that catch the sky
  float line = smoothstep(0.60, 0.72, h0) * (1.0 - smoothstep(26.0, 60.0, far));
  col += vec3(0.010, 0.019, 0.045) * line * calm;
  vec3 Rr = reflect(-V, N); col += vec3(1.0, 0.82, 0.5) * pow(max(dot(Rr, uMoon), 0.0), 260.0) * 0.5;
  // the lanterns glow into the water around their stones
  vec3 sc = vec3(0.0); for (int i = 0; i < 5; i++) { vec2 d = P - uLampP[i].xz; sc += uLampC[i] / (1.0 + dot(d, d) * 0.16); }
  col += sc * vec3(0.012, 0.016, 0.022);
  col *= 1.0 - 0.5 * exp(-max(edge, 0.0) * 4.0);
  col += (sc * 0.05 + vec3(0.03, 0.045, 0.085)) * (smoothstep(0.02, 0.07, edge) - smoothstep(0.09, 0.17, edge));
  col += (vec3(0.05, 0.075, 0.14) + sc * 0.03) * crest * crest * 1.4;
  // mist lies on the far water and drifts
  float m = vn(P * vec2(0.055, 0.13) + vec2(t * 0.03, 0.0)) * 0.65 + vn(P * vec2(0.15, 0.32) - vec2(t * 0.045, 0.0)) * 0.35, away = smoothstep(9.0, 40.0, length(P - vec2(1.0, 0.0)));
  col = mix(col, uHaze, clamp((smoothstep(0.42, 0.85, m) * 0.36 + 0.5 * away * away) * uMist * smoothstep(-0.2, 2.5, edge), 0.0, 0.92));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (hash(gl_FragCoord.xy) - 0.5) / 255.0 * 1.6;
}`;
// the night over it, and the hills as cut paper
const SKYF = /* glsl */ `${NOISE} uniform float uTime; uniform vec3 uHaze; uniform vec3 uMoon; varying vec3 vW;
void main() {
  vec3 d = normalize(vW); float up = max(d.y, 0.0);
  vec3 c = mix(uHaze * 1.05, vec3(0.0048, 0.0125, 0.042), smoothstep(0.0, 0.34, up)); c = mix(c, vec3(0.0022, 0.0048, 0.02), smoothstep(0.3, 0.9, up));
  c += vec3(0.10, 0.085, 0.06) * pow(max(dot(d, uMoon), 0.0), 26.0) * 0.55;
  c *= 0.94 + 0.12 * vn(vec2(atan(d.x, -d.z) * 90.0, d.y * 160.0));
  vec2 g = vec2(atan(d.x, -d.z) * 34.0, d.y * 40.0), i = floor(g), f = fract(g) - 0.5; float h = hash(i), s = hash(i + 7.3);
  vec2 o = (vec2(hash(i + 1.7), hash(i + 4.1)) - 0.5) * 0.7; float r = length(f - o);
  c += vec3(0.95, 0.9, 0.78) * step(0.80, h) * smoothstep(0.055 * (0.5 + s), 0.0, r) * (0.55 + 0.45 * sin(uTime * (0.6 + s) + h * 60.0)) * smoothstep(0.05, 0.2, up) * 0.85;
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (hash(gl_FragCoord.xy) - 0.5) / 255.0 * 1.6;
}`;
const HILLF = /* glsl */ `${NOISE} uniform vec3 uHaze; varying vec3 vC; varying vec3 vW; varying float vT; varying vec3 vN;
void main() { float g = vn(vW.xy * vec2(1.3, 1.6)) * 0.5 + vn(vW.xy * 6.0) * 0.5; vec3 c = vC * (0.86 + 0.28 * g); c = mix(uHaze, c, smoothstep(-0.5, vN.x, vW.y)); c += vec3(0.05, 0.07, 0.12) * smoothstep(0.5, 0.0, vT) * 0.35; gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;
const HILLV = /* glsl */ `attribute vec3 color; varying vec3 vC; varying vec3 vW; varying float vT; varying vec3 vN; void main() { vC = color; vW = position; vT = uv.y; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;
const MISTF = /* glsl */ `${NOISE} uniform float uTime; uniform vec3 uHaze; uniform float uAmt; uniform float uSeed; varying vec2 vUv; varying vec3 vW;
void main() { float m = vn(vec2(vUv.x * 7.0 + uSeed - uTime * 0.035, vUv.y * 2.2)) * 0.6 + vn(vec2(vUv.x * 17.0 + uSeed * 3.0 - uTime * 0.06, vUv.y * 4.5)) * 0.4;
  float a = smoothstep(0.18, 0.8, m) * smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.3, 1.0, vUv.y)) * smoothstep(0.0, 0.2, vUv.x) * smoothstep(0.0, 0.2, 1.0 - vUv.x);
  gl_FragColor = vec4(uHaze * 1.25, a * uAmt);
  #include <colorspace_fragment>
}`;
// the part of the window where words stand (left, top, right, bottom): nothing small drifts across it
const CLEAR = /* glsl */ `uniform vec4 uClear; float offWords(vec4 p) { vec2 q = vec2(0.5 + 0.5 * p.x / p.w, 0.5 - 0.5 * p.y / p.w), a = smoothstep(uClear.xy - 0.03, uClear.xy, q) * (1.0 - smoothstep(uClear.zw, uClear.zw + 0.03, q)); return 1.0 - a.x * a.y; }`;
const FLYV = /* glsl */ `${CLEAR} attribute float aPh; uniform float uTime; uniform float uPx; varying float vA;
void main() { vec3 p = position; p.x += sin(uTime * 0.21 + aPh * 3.0) * 1.3 + sin(uTime * 0.53 + aPh) * 0.4; p.y += sin(uTime * 0.34 + aPh * 2.0) * 0.45; p.z += cos(uTime * 0.18 + aPh * 5.0) * 1.2;
  vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; vA = pow(0.5 + 0.5 * sin(uTime * (0.7 + fract(aPh) * 0.9) + aPh * 9.0), 3.0) * offWords(gl_Position); gl_PointSize = uPx * (0.7 + fract(aPh * 7.0) * 0.6) / max(-mv.z, 0.5); }`;
const FLYF = /* glsl */ `varying float vA; void main() { float d = length(gl_PointCoord - 0.5) * 2.0, a = max(1.0 - d, 0.0); gl_FragColor = vec4(vec3(1.0, 0.78, 0.26) * (a * a * 0.55 + pow(a, 8.0) * 1.6) * vA, 1.0);
  #include <colorspace_fragment>
}`;

// cherry petals: each falls, turning, then lies on the water a while and drifts
const PETALV = /* glsl */ `${CLEAR} attribute vec4 aAt; attribute vec2 aPh; uniform float uTime; varying vec3 vW; varying float vA; varying vec2 vUv;
void main() { float span = 34.0, a = mod(uTime + aPh.x * span, span), top = 7.0, fall = 13.0, k = clamp(a / fall, 0.0, 1.0), air = 1.0 - smoothstep(0.96, 1.0, k);
  vec3 c = vec3(aAt.x + sin(a * 0.9 + aPh.y) * 0.5 * air + 0.05 * a, mix(0.022, top * (1.0 - k) + 0.05, air), aAt.y + cos(a * 0.7 + aPh.y * 2.0) * 0.35 * air + 0.03 * a);
  float y = aPh.y * 3.0 + a * 0.12 + air * a * 0.7, tip = air * (0.9 + 0.5 * sin(a * 1.9 + aPh.y)), cy = cos(y), sy = sin(y), cx = cos(tip), sx = sin(tip);
  vec3 q = vec3(position.x, 0.0, position.z); q = vec3(q.x, -q.z * sx, q.z * cx); q = vec3(q.x * cy + q.z * sy, q.y, -q.x * sy + q.z * cy);
  vW = c + q; vUv = position.xz / 0.15; vA = smoothstep(0.0, 1.5, a) * (1.0 - smoothstep(span - 3.0, span, a)) * smoothstep(7.0, 9.0, distance(vW, cameraPosition)); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); vA *= offWords(gl_Position); }`;
const PETALF = /* glsl */ `${NOISE}${LIGHT} varying float vA; varying vec2 vUv;
varying vec3 vW;
void main() { vec2 p = vUv; float r = length(p * vec2(1.35, 1.0)) - 0.86 + 0.22 * smoothstep(0.35, 0.0, abs(p.x)) * step(0.4, p.y); if (r > 0.0 || vA < 0.02) discard;
  vec3 c = mix(vec3(0.90, 0.46, 0.50), vec3(0.74, 0.17, 0.25), smoothstep(0.2, -0.9, p.y)); gl_FragColor = vec4(haze(c * (vec3(0.50, 0.50, 0.58) + lamps(vW, vec3(0.0, 1.0, 0.0), 0.7) * 0.7), vW), vA);
  #include <colorspace_fragment>
}`;

// ---------------------------------------------------------------- shapes
const random = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const c1 = new Color(), v1 = new Vector3(), v2 = new Vector3(), v3 = new Vector3(), v4 = new Vector3();

// A heap of triangles with colours, that becomes one mesh. extra: more attributes by name and size
function heap(extra = {}) {
  const pos = [], nor = [], col = [], more = Object.fromEntries(Object.keys(extra).map((k) => [k, []]));
  const h = {
    pos, nor, col, more,
    tri(a, b, c, colour, put, n = null) {
      let m = n; if (!m) { v1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); v2.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]); v1.cross(v2).normalize(); m = [v1.x, v1.y, v1.z]; m = [m, m, m]; }
      c1.set(colour); const cc = Array.isArray(colour) ? colour : null;
      [a, b, c].forEach((p, k) => { pos.push(...p); nor.push(...m[k]); if (cc) { c1.set(cc[k]); } col.push(c1.r, c1.g, c1.b); if (put) for (const [key, val] of Object.entries(put)) more[key].push(...val); });
    },
    // any three.js shape, moved by a matrix
    add(geo, matrix, colour, put) {
      const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal, q = new Matrix4().extractRotation(matrix);
      for (let i = 0; i < p.count; i++) {
        v3.fromBufferAttribute(p, i).applyMatrix4(matrix); v4.fromBufferAttribute(n, i).applyMatrix4(q).normalize();
        pos.push(v3.x, v3.y, v3.z); nor.push(v4.x, v4.y, v4.z);
        c1.set(typeof colour === 'function' ? colour(v3) : colour); col.push(c1.r, c1.g, c1.b);
        if (put) for (const [key, val] of Object.entries(put)) more[key].push(...val);
      }
      if (g !== geo) g.dispose(); geo.dispose();
    },
    done() {
      const g = new BufferGeometry();
      g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3));
      for (const [k, size] of Object.entries(extra)) g.setAttribute(k, new Float32BufferAttribute(more[k], size));
      return g;
    },
  };
  return h;
}
const mat = (x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), ry).multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), rx)).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), rz)), new Vector3(sx, sy, sz));

// A stone cut from thick paper: rings of a rough outline, each a little out of the last, with flat faces
function stone(h, x, z, r, tall, rnd, tones) {
  const n = 17, rough = Array.from({ length: n }, () => 0.93 + rnd() * 0.13), rings = [[1.0, -0.5], [1.06, -0.04], [1.03, tall * 0.42], [0.95, tall * 0.86], [0.86, tall]];
  const pts = rings.map(([k, y], j) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI + 0.13 * j, q = r * k * rough[i] * (0.985 + rnd() * 0.03); return [x + q * Math.sin(a), y + (j ? (rnd() - 0.5) * 0.05 : 0), z + q * Math.cos(a)]; }));
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) { const a = pts[j][i], b = pts[j][(i + 1) % n], c = pts[j + 1][(i + 1) % n], d = pts[j + 1][i], t = tones[Math.min(tones.length - 1, j)]; h.tri(a, b, c, t); h.tri(a, c, d, t); }
  const last = pts.at(-1); for (let i = 0; i < n; i++) h.tri(last[i], last[(i + 1) % n], [x, tall + 0.01, z], tones.at(-1));
}
// Moss: a low cushion with a scalloped edge, darker where it turns down
function moss(h, x, z, r, y0, y1, rnd, light, dark, lobes = 11) {
  const n = 66, ph = rnd() * 9, out = (a) => r * (1 + 0.045 * Math.abs(Math.sin(a * lobes * 0.5 + ph)) + 0.05 * Math.sin(a * 2 + ph) + 0.03 * Math.sin(a * 3 - ph));
  const rings = [[1.0, y0 - 0.03], [1.02, y0 + (y1 - y0) * 0.45], [0.94, y0 + (y1 - y0) * 0.86], [0.78, y1], [0.4, y1 + 0.025], [0, y1 + 0.035]];
  const P = rings.map(([k, y]) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI, q = out(a) * k; return [x + q * Math.sin(a), y, z + q * Math.cos(a)]; }));
  const N = [[0.95, 0.1], [0.85, 0.5], [0.5, 0.86], [0.12, 0.99], [0, 1], [0, 1]], tone = [dark, dark, light, light, light, light];
  const nn = (j, i) => { const a = (i / n) * 2 * PI; return [N[j][0] * Math.sin(a), N[j][1], N[j][0] * Math.cos(a)]; };
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; h.tri(P[j][i], P[j][k], P[j + 1][k], [tone[j], tone[j], tone[j + 1]], null, [nn(j, i), nn(j, k), nn(j + 1, k)]); h.tri(P[j][i], P[j + 1][k], P[j + 1][i], [tone[j], tone[j + 1], tone[j + 1]], null, [nn(j, i), nn(j + 1, k), nn(j + 1, i)]); }
}
// A bush of paper: a few round cushions
function bush(h, x, y, z, s, rnd, light, dark) {
  for (let k = 0; k < 5; k++) { const a = rnd() * 6.28, d = (k ? 0.55 : 0) * s, q = s * (k ? 0.45 + rnd() * 0.3 : 0.75); h.add(new SphereGeometry(1, 14, 8, 0, 2 * PI, 0, PI * 0.55), mat(x + d * Math.sin(a), y, z + d * Math.cos(a), q, q * 0.82, q), (p) => (p.y - y > q * 0.42 ? light : dark)); }
}
// A tuft of grass: blades cut from paper, bent outward
function tuft(h, x, y, z, s, rnd) {
  for (let k = 0; k < 7; k++) {
    const a = rnd() * 6.28, l = s * (0.6 + rnd() * 0.6), out = l * (0.25 + rnd() * 0.5), w = 0.022 + 0.02 * rnd(), cx = Math.cos(a) * w, cz = -Math.sin(a) * w, mx = x + Math.sin(a) * out * 0.35, mz = z + Math.cos(a) * out * 0.35, c = k % 2 ? '#9BB84E' : '#6F9A3A';
    const A = [x - cx, y, z - cz], B = [x + cx, y, z + cz], C = [mx + cx * 0.8, y + l * 0.6, mz + cz * 0.8], D = [mx - cx * 0.8, y + l * 0.6, mz - cz * 0.8], tip = [x + Math.sin(a) * out, y + l, z + Math.cos(a) * out];
    h.tri(A, B, C, ['#3F5E24', '#3F5E24', c]); h.tri(A, C, D, ['#3F5E24', c, c]); h.tri(D, C, tip, c);
  }
}
// A paper flower on a short stem: five petals and a gold middle
function flower(h, x, y, z, s, rnd, colour, deep) {
  const t0 = rnd() * 6.28, lean = rnd() * 6.28, tx = Math.sin(lean) * 0.4, tz = Math.cos(lean) * 0.4, up = y + 0.1 + rnd() * 0.12, at = (a, r, lift) => { const px = Math.sin(a) * r, pz = Math.cos(a) * r; return [x + px, up + lift - (px * tx + pz * tz), z + pz]; };
  h.tri([x - 0.014, y, z], [x + 0.014, y, z], [x, up, z], '#6F9A3A'); h.tri([x, y, z - 0.014], [x, y, z + 0.014], [x, up, z], '#5C8432');
  for (let k = 0; k < 5; k++) { const a = t0 + k * 1.2566, c = [x, up, z]; h.tri(c, at(a - 0.5, s * 0.72, 0.02), at(a - 0.2, s, 0.045), [deep, colour, colour]); h.tri(c, at(a - 0.2, s, 0.045), at(a + 0.2, s, 0.045), [deep, colour, colour]); h.tri(c, at(a + 0.2, s, 0.045), at(a + 0.5, s * 0.72, 0.02), [deep, colour, colour]); }
  for (let k = 0; k < 6; k++) h.tri([x, up + 0.05, z], at(k * 1.0472, s * 0.26, 0.022), at((k + 1) * 1.0472, s * 0.26, 0.022), '#F2B43E');
}
// A lily pad: a flat round leaf with a slit
function pad(h, x, z, r, turn, colour, edge) {
  const n = 22, y = 0.035, open = 0.34;
  for (let i = 0; i < n; i++) {
    const a = turn + open / 2 + ((2 * PI - open) * i) / n, b = turn + open / 2 + ((2 * PI - open) * (i + 1)) / n, p = (q, k, yy) => [x + r * k * Math.sin(q), yy, z + r * k * Math.cos(q)];
    h.tri(p(a, 0.86, y), p(b, 0.86, y), [x, y - 0.004, z], [colour, colour, edge]);
    h.tri(p(a, 1, y + 0.035), p(b, 1, y + 0.035), p(b, 0.86, y), [edge, edge, colour]); h.tri(p(a, 1, y + 0.035), p(b, 0.86, y), p(a, 0.86, y), [edge, colour, colour]);
  }
}

// One bridge, laid out along its own length: planks, two beams under them, two rails on posts, a gold knob on the end posts
function spanGeometry(L, broken, rnd) {
  const h = heap({ aP: 4, aQ: 3 }), W = 0.6, gap = (t) => broken && t > 0.44 && t < 0.59;
  const P = broken ? { deck: ['#A29C90', '#8F897E', '#B0AA9D'], beam: '#6E6A62', rail: '#8C877C', post: '#7D786E', knob: '#8F8A80', foot: '#7A756B' } : { deck: ['#D8382A', '#C82F23', '#E2483A'], beam: '#8E1C16', rail: '#E0402F', post: '#C22B20', knob: '#F0B43C', foot: '#A3271D' };
  // a block at t: x along, y up, z across, all from the block's own place on the spine. long: every corner follows the curve itself
  const block = (t0, t1, y0, y1, z0, z1, colour, kind, long = false, tip = 1) => {
    const mid = (t0 + t1) / 2, fall = gap(mid) ? 1 + rnd() : 0, r = rnd();
    const corner = (i, j, k) => { const t = i ? t1 : t0, tc = long && !fall ? t : mid; return { p: [tc, (t - tc) * L, kind, r], q: [j ? y1 : y0, k ? z1 : z0, fall] }; };
    const face = (a, b, c, d, n) => { for (const [x, y, z] of [[a, b, c], [a, c, d]]) for (const v of [x, y, z]) { h.pos.push(0, 0, 0); h.nor.push(...n); c1.set(colour); h.col.push(c1.r, c1.g, c1.b); h.more.aP.push(...v.p); h.more.aQ.push(...v.q); } };
    const q = (i, j, k) => corner(i, j, k);
    face(q(0, 1, 0), q(1, 1, 0), q(1, 1, 1), q(0, 1, 1), [0, 1, 0]); face(q(0, 0, 0), q(0, 0, 1), q(1, 0, 1), q(1, 0, 0), [0, -1, 0]);
    face(q(0, 0, 1), q(0, 1, 1), q(1, 1, 1), q(1, 0, 1), [0, 0, 1]); face(q(0, 0, 0), q(1, 0, 0), q(1, 1, 0), q(0, 1, 0), [0, 0, -1]);
    if (tip) { face(q(0, 0, 0), q(0, 1, 0), q(0, 1, 1), q(0, 0, 1), [-1, 0, 0]); face(q(1, 0, 0), q(1, 0, 1), q(1, 1, 1), q(1, 1, 0), [1, 0, 0]); }
  };
  const n = Math.round(L / 0.29);
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, s = (rnd() - 0.5) * 0.05; block(a + 0.05 / n, b - 0.05 / n, -0.045, 0.045 + rnd() * 0.012, -W + s, W + s, P.deck[Math.floor(rnd() * 3)], 0); }
  const m = Math.max(24, n);
  for (let i = 0; i < m; i++) {
    const a = i / m, b = (i + 1) / m, end = i === 0 || i === m - 1 || gap(a + 0.5 / m) || gap(a - 0.5 / m) || gap(a + 1.5 / m);
    for (const s of [-1, 1]) {
      block(a, b, -0.24, -0.045, s * 0.46 - 0.05, s * 0.46 + 0.05, P.beam, 1, true, end);
      if (a > 0.015 && b < 0.985) { block(a, b, 0.7, 0.785, s * W - 0.055, s * W + 0.055, P.rail, 1, true, end); block(a, b, 0.37, 0.425, s * W - 0.03, s * W + 0.03, P.rail, 1, true, end); }
    }
  }
  const posts = Math.max(3, Math.round(L / 1.35)), half = 0.05 / L;
  for (let i = 1; i < posts; i++) { const t = i / posts; if (gap(t)) continue; for (const s of [-1, 1]) block(t - half, t + half, 0, 0.72, s * W - 0.045, s * W + 0.045, P.post, 1); }
  // the four end posts, each on a block, with its knob
  const ball = new SphereGeometry(1, 10, 7).toNonIndexed(), bp = ball.attributes.position;
  for (const t of [0.09 / L, 1 - 0.09 / L]) for (const s of [-1, 1]) {
    const e = 0.095 / L;
    block(t - e, t + e, 0.0, 0.98, s * W - 0.095, s * W + 0.095, P.rail, 1); block(t - e * 1.7, t + e * 1.7, -0.06, 0.17, s * W - 0.16, s * W + 0.16, P.foot, 1); block(t - e * 1.25, t + e * 1.25, 0.9, 1.0, s * W - 0.12, s * W + 0.12, P.knob, 1);
    c1.set(P.knob); for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i), pin = y > 0.55 ? 1 + (y - 0.55) * 0.55 : 1; h.pos.push(0, 0, 0); h.nor.push(x, y, z); h.col.push(c1.r, c1.g, c1.b); h.more.aP.push(t, x * 0.115, 1, 0.5); h.more.aQ.push(1.1 + y * 0.115 * pin, s * W + z * 0.115, 0); }
  }
  ball.dispose();
  // splinters at both ends of the gap: pale fresh wood
  if (broken) for (const [t, d] of [[0.44, 1], [0.59, -1]]) for (let k = 0; k < 7; k++) {
    const z = -W + 0.09 + (k * (2 * W - 0.18)) / 6, l = d * (0.16 + rnd() * 0.3), w = 0.08;
    for (const [n, y] of [[[0, 1, 0], 0.045], [[0, -1, 0], -0.045]]) for (const [x, q] of [[0, z - w], [0, z + w], [l, z + (rnd() - 0.5) * 0.08]]) { h.pos.push(0, 0, 0); h.nor.push(...n); c1.set('#E3C393'); h.col.push(c1.r, c1.g, c1.b); h.more.aP.push(t, x, 2, 0.5); h.more.aQ.push(x ? 0 : y, q, 0); }
  }
  const g = h.done(); g.computeBoundingSphere(); return g;
}

// ---------------------------------------------------------------- the scene
export function create(ctx, el, sec) {
  const { rig, row, studio, house, textures, renderer, scene } = ctx, phone = ctx.phone, low = !!ctx.quality.small;
  ctx.hush?.();
  const uTime = ctx.mats.shared.uTime, drop = [], group = new Group();
  group.visible = false; scene.add(group);
  const own = (o) => { drop.push(o); return o; };
  const MOON = new Vector3(0.07, 0.181, -0.978).normalize();
  const U = {
    uTime, uMoon: { value: MOON }, uHaze: { value: new Color('#17294E') },
    uLampP: { value: ISLES.map(() => new Vector3()) }, uLampC: { value: ISLES.map(() => new Vector3()) },
  };
  const put = (geo, material, { order = 0, mirror = true, parent = group } = {}) => { const m = new Mesh(own(geo), own(material)); m.renderOrder = order; m.frustumCulled = false; if (mirror) m.layers.enable(MIRROR); parent.add(m); return m; };
  const shader = (vertexShader, fragmentShader, uniforms, more = {}) => new ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...U, ...uniforms }, ...more });
  const solid = (vertexShader, uniforms = {}, more = {}) => shader(vertexShader, SOLID, { uLit: { value: 1 }, uSelf: { value: 0 }, uWalk: { value: -9 }, uWalkK: { value: 0 }, uWay: { value: 1 }, uLen: { value: 1 }, uWarm: { value: new Color('#FFC46B') }, ...uniforms }, { side: DoubleSide, ...more });

  // ---- the ties, read from the page: who, what, whom, and the few words for the slip
  const lists = $$('.ail-ties', el).map((ul) => $$('li', ul).map((li) => ({ key: `${li.dataset.from} ${li.dataset.to} ${li.dataset.kind}`, li })));
  const ties = [];
  lists.forEach((list, s) => list.forEach(({ key, li }) => {
    let t = ties.find((x) => x.key === key);
    if (!t) { t = { key, from: at5(li.dataset.from), to: at5(li.dataset.to), words: li.querySelector('span').textContent.trim(), run: RUNS[key] || { off: 0, bow: 0.3, high: 1.4, away: [], say: [] }, gift: GIFTS[li.dataset.kind] || null, at: [], grow: 0, lit: 0, clock: 0, fade: 0 }; ties.push(t); }
    t.at[s] = true;
  }));
  const names = []; for (const li of $$('.ail-ties li', el)) { const b = $$('b', li); names[at5(li.dataset.from)] ||= b[0].textContent; names[at5(li.dataset.to)] ||= b[1].textContent; }

  // ---- sky, moon, hills, the painted shore
  put(new SphereGeometry(150, 40, 20), shader(CUTV, SKYF, {}, { side: DoubleSide, depthWrite: false }), { order: -30 });
  const pond = textures.load(art('house', 'pond'));
  const crop = (x0, y0, x1, y1) => new Vector4(x0 / 1672, 1 - y1 / 941, (x1 - x0) / 1672, (y1 - y0) / 941);
  const cutMat = (map, uniforms = {}, more = {}) => {
    const m = shader(CUTV, CUTF, { uMap: { value: null }, uCrop: { value: new Vector4(0, 0, 1, 1) }, uKey: { value: 0 }, uOpacity: { value: 1 }, uLit: { value: 1 }, uSoft: { value: 0.02 }, uTint: { value: new Color(1, 1, 1) }, uGlow: { value: 0 }, uFoot: { value: 0 }, ...uniforms }, { transparent: true, depthWrite: false, side: DoubleSide, ...more });
    m.visible = false; map.then((t) => { if (t) { m.uniforms.uMap.value = t; m.visible = true; } });
    return m;
  };
  const quad = () => new PlaneGeometry(1, 1).translate(0, 0.5, 0);
  // the moon with its clouds: the light of the picture over its sky, added to this one
  const moon = put(new PlaneGeometry(1, 1), new ShaderMaterial({ vertexShader: CUTV, uniforms: { uMap: { value: null }, uCrop: { value: crop(0, 12, 520, 262) } }, transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending, side: DoubleSide,
    fragmentShader: /* glsl */ `uniform sampler2D uMap; uniform vec4 uCrop; varying vec2 vUv; void main() { vec3 t = max(texture2D(uMap, uCrop.xy + vUv * uCrop.zw).rgb - vec3(0.0024, 0.0085, 0.031), 0.0); vec2 e = smoothstep(vec2(0.0), vec2(0.12), vUv) * smoothstep(vec2(0.0), vec2(0.12), 1.0 - vUv); gl_FragColor = vec4(t * e.x * e.y * 1.1, 1.0);
      #include <colorspace_fragment>
    }` }), { order: -29 });
  pond.then((t) => { moon.material.uniforms.uMap.value = t; });
  moon.position.copy(MOON).multiplyScalar(140); moon.scale.set(46, 46 * (250 / 520), 1); moon.lookAt(0, 0, 0);
  // hills: strips of paper around the pond, each with its cut edge
  for (const [R, high, tone, seed, base] of [[66, 9.5, '#172850', 3.1, 3.4], [56, 6.6, '#15264A', 8.4, 2.4], [47, 3.9, '#122238', 5.2, 1.7]]) {
    const pos = [], uv = [], col = [], nor = [], n = 150, ridge = (a) => base + high * (0.32 * (1 + Math.sin(a * 3.1 + seed)) * 0.5 + 0.4 * (1 + Math.sin(a * 5.3 + seed * 2)) * 0.5 + 0.16 * (1 + Math.sin(a * 11.7 + seed * 3)) * 0.5);
    c1.set(tone);
    for (let i = 0; i < n; i++) { const a = -2.3 + (4.6 * i) / n, b = -2.3 + (4.6 * (i + 1)) / n, p = (q, y) => [R * Math.sin(q), y, -R * Math.cos(q)], ya = ridge(a), yb = ridge(b);
      for (const [q, y, top] of [[a, -0.3, ya], [b, -0.3, yb], [b, yb, yb], [a, -0.3, ya], [b, yb, yb], [a, ya, ya]]) { pos.push(...p(q, y)); uv.push(0, top - y); nor.push(top * 0.75, 0, 0); col.push(c1.r, c1.g, c1.b); } }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3));
    put(g, shader(HILLV, HILLF, {}, { side: DoubleSide }), { order: -28 + (66 - R) / 100 });
  }
  // the picture's own trees and stones, cut out and stood on the far bank: [picture part, degrees, distance, width, mirrored]
  const bank = (part, deg, R, w, flip = false, lit = 0.62, y = -0.12) => {
    const c = crop(...part), tall = (w * (part[3] - part[1])) / (part[2] - part[0]); if (flip) { c.x += c.z; c.z = -c.z; }
    const m = put(quad(), cutMat(pond, { uCrop: { value: c }, uKey: { value: 1 }, uSoft: { value: 0.1 }, uLit: { value: lit }, uFoot: { value: 0.3 } }), { order: -20 - R / 100 });
    const a = (deg * PI) / 180; m.position.set(R * Math.sin(a), y, -R * Math.cos(a)); m.scale.set(w, tall, 1); m.rotation.y = -a; return m;
  };
  const LOW = [430, 486, 1180, 618], TEMPLE = [1150, 104, 1672, 619], PINE = [0, 250, 500, 619];
  for (const [d, f] of [[-124, 1], [-92, 0], [-60, 1], [-29, 0], [2, 1], [60, 0], [92, 1], [124, 0]]) bank(LOW, d, 41, 25, !!f, 0.5);
  bank(TEMPLE, 19, 38, 15.5, false, 0.85);
  bank(PINE, 100, 37, 13, true, 0.7); bank(PINE, 126, 36, 14, false, 0.7); bank(PINE, -88, 37, 14, false, 0.7);

  // ---- the islets, the pads, the lantern poles: one shape
  const rnd = random(4711), land = heap(), ROCK = ['#4C4038', '#6B5A4A', '#8A7359', '#B0946F', '#A58B69'], GREEN = ['#6E8A35', '#33471E'];
  for (const c of ISLES) {
    stone(land, c.x, c.z, c.r, 0.46, rnd, ROCK); moss(land, c.x, c.z, c.r * 0.9, 0.4, TOP - 0.03, rnd, GREEN[0], GREEN[1]);
    for (let k = 0; k < 3; k++) { const a = rnd() * 6.28, q = c.r + 0.32 + rnd() * 0.5, s = 0.2 + rnd() * 0.24; stone(land, c.x + q * Math.sin(a), c.z + q * Math.cos(a), s, 0.1 + s * 0.35, rnd, ROCK.slice(1)); }
    const p = ((phone && c.id === 'openai' ? 158 : c.pole) * PI) / 180, px = c.x + Math.sin(p) * c.r * 0.66, pz = c.z + Math.cos(p) * c.r * 0.66;
    c.px = px; c.pz = pz; c.high = c.tall + 1.55;
    bush(land, px + 0.15, TOP - 0.06, pz + 0.12, 0.36, rnd, '#7C9A3C', '#33481F');
    // a bamboo pole with a bent arm. The lantern hangs from its tip, a little toward the middle of the islet
    const segs = 6, hx = c.x + Math.sin(p) * c.r * 0.40, hz = c.z + Math.cos(p) * c.r * 0.40;
    for (let k = 0; k < segs; k++) { const h0 = TOP + ((c.high - TOP) * k) / segs, l = (c.high - TOP) / segs; land.add(new CylinderGeometry(0.05, 0.056, l * 0.96, 8), mat(px, h0 + l / 2, pz), '#8C7440'); land.add(new CylinderGeometry(0.066, 0.066, 0.045, 8), mat(px, h0 + l, pz), '#C2A45C'); }
    const len = Math.hypot(hx - px, hz - pz) + 0.24; land.add(new CylinderGeometry(0.036, 0.042, len, 8), mat((px + hx) / 2, c.high - 0.06, (pz + hz) / 2, 1, 1, 1, PI / 2 - 0.05, Math.atan2(hx - px, hz - pz)), '#A88B4C');
    land.add(new CylinderGeometry(0.01, 0.01, 0.42, 5), mat(hx, c.high - 0.28, hz), '#D9C08A');
    c.lx = hx; c.lz = hz; c.ly = c.high - 0.95;
  }
  // a flat landing stone under each end of each bridge, half in the moss and half in the water
  ties.forEach((t, n) => {
    const a = ISLES[t.from], b = ISLES[t.to], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, o = t.run.off, ea = Math.sqrt((a.r * 0.8) ** 2 - o * o), eb = Math.sqrt((b.r * 0.8) ** 2 - o * o);
    t.a = new Vector3(a.x + ux * ea - uz * o, TOP + 0.05, a.z + uz * ea + ux * o); t.b = new Vector3(b.x - ux * eb - uz * o, TOP + 0.05, b.z - uz * eb + ux * o);
    [[t.a, 1], [t.b, -1]].forEach(([p, way], q) => stone(land, p.x + ux * 0.09 * way, p.z + uz * 0.09 * way, 1.0, 0.575 + 0.008 * ((n * 2 + q) % 5), rnd, ['#4C4038', '#6B5A4A', '#8A7359', '#A08763', '#9A835F']));
  });
  // grass and paper flowers on the moss, away from the bridges, the pole and the figure's feet
  if (!low) ISLES.forEach((c) => {
    const free = (x, z, room) => Math.hypot(x - c.x - (c.fx || 0), z - c.z - (c.fz || 0)) > c.tall * 0.4 + room && Math.hypot(x - c.px, z - c.pz) > 0.3 && ties.every((t) => Math.hypot(x - t.a.x, z - t.a.z) > 0.95 && Math.hypot(x - t.b.x, z - t.b.z) > 0.95);
    for (let k = 0, made = 0; k < 90 && made < 15; k++) {
      const a = rnd() * 6.28, q = c.r * (0.42 + rnd() * 0.42), x = c.x + Math.sin(a) * q, z = c.z + Math.cos(a) * q; if (!free(x, z, 0.12)) continue;
      if (made++ % 3 === 0) tuft(land, x, TOP - 0.05, z, 0.26 + rnd() * 0.16, rnd); else flower(land, x, TOP - 0.03, z, 0.085 + rnd() * 0.05, rnd, k % 2 ? '#F7EFE0' : '#F3A9B4', k % 2 ? '#E9C9A8' : '#C9486A');
    }
  });
  const PADS = [[-5.0, 8.4, 5], [6.5, 8.3, 6], [-13.4, -5.6, 5], [1.0, -9.9, 6], [11.6, -3.0, 4], [17.2, 8.2, 5], [-8.8, -2.4, 4], [8.6, 0.9, 4], [-12.6, 5.0, 3], [-0.6, -2.4, 3]];
  for (const [x, z, n] of PADS) for (let k = 0; k < n; k++) { const a = rnd() * 6.28, d = k ? 0.5 + rnd() * 1.25 : 0; pad(land, x + d * Math.sin(a), z + d * 0.8 * Math.cos(a), 0.26 + rnd() * 0.34, rnd() * 6.28, k % 2 ? '#4B7A3A' : '#3C6633', '#9DBB57'); }
  put(land.done(), solid(STILL));

  // ---- the lanterns in their colours
  const lampHeap = heap({ aId: 1, aHang: 4 });
  ISLES.forEach((c, i) => {
    const hang = [c.lx, c.ly + 0.62, c.lz, 1], tag = { aId: [i], aHang: hang };
    lampHeap.add(new SphereGeometry(1, 26, 18), mat(c.lx, c.ly, c.lz, 0.44, 0.5, 0.44), c.lamp, tag);
    lampHeap.add(new CylinderGeometry(0.2, 0.2, 0.07, 14), mat(c.lx, c.ly + 0.49, c.lz), '#20130A', { aId: [i], aHang: hang });
    lampHeap.add(new CylinderGeometry(0.2, 0.2, 0.07, 14), mat(c.lx, c.ly - 0.49, c.lz), '#20130A', { aId: [i], aHang: hang });
    U.uLampP.value[i].set(c.lx, c.ly - 0.1, c.lz);
  });
  const uOn = { value: ISLES.map(() => 1) };
  put(lampHeap.done(), shader(LAMPV, LAMPF, { uOn }));
  const halo = (size, colour, order = 4) => { const m = put(new PlaneGeometry(size, size), shader(CUTV, HALOF, { uColor: { value: new Color(colour) }, uAmt: { value: 0.5 } }, { transparent: true, depthWrite: false, blending: AdditiveBlending }), { order }); return m; };
  ISLES.forEach((c) => { c.halo = halo(4.6, c.light); c.halo.position.set(c.lx, c.ly, c.lz); });

  // ---- cut-outs that stand in the pond. They turn to the camera but stay upright, so the water mirrors them well
  const cuts = [];
  const cut = (url, { x = 0, y = 0, z = 0, w = 1, lit = 0.8, lean = 0.3, sway = 0, order = 5, foot = 0, glow = 0, mirror = true, map = null } = {}) => {
    const m = put(new PlaneGeometry(1, 1).translate(0, 0.5 - foot, 0), cutMat(map || textures.load(url), { uLit: { value: lit }, uGlow: { value: glow } }), { order, mirror });
    const c = { m, x, y, z, w, lean, sway, ratio: 1, show: 1, turn: 0, u: m.material.uniforms, squash: 1 };
    (map || textures.load(url)).then((t) => { if (t) c.ratio = t.image.height / t.image.width; });
    cuts.push(c); return c;
  };
  const H = (n) => art('house', n);
  // lotus on some of the pads, reeds in the corners, paper lanterns adrift
  for (const [x, z, w] of [[-5.0, 8.5, 1.25], [6.4, 8.4, 1.5], [-13.5, -5.5, 1.4], [0.9, -9.8, 1.5], [17.2, 8.3, 1.3], [8.7, 1.0, 0.95], [-8.8, -2.3, 1.15]]) cut(H('pond-4'), { x, y: 0.02, z, w, lit: 0.72, foot: 0.09 });
  for (const [x, z, w] of [[-12.6, 7.6, 1.8], [-11.9, 9.0, 1.4], [16.4, 6.4, 1.9], [15.6, 8.0, 1.4], [-7.9, -8.4, 1.6], [4.4, -8.3, 1.5], [5.2, -9.2, 1.15]]) cut(H('pond-5'), { x, y: -0.1, z, w, lit: 0.42, sway: 0.02, foot: 0.01 });
  const rafts = [[phone ? -10 : -7.6, phone ? 10 : 11.2, 1.0], [8.9, 6.4, 1.05], [-1.9, -11.8, 1.2], [-11.4, -5.6, 1.1], [14.8, 0.2, 1.0], [-5.4, -17, 1.3], [5.5, -19, 1.4], [12, -16, 1.3]].map(([x, z, w], k) => {
    const c = cut(H('pond-3'), { x, y: 0, z, w, lit: 1, foot: 0.07, glow: 0.55 }); c.x0 = x; c.z0 = z; c.ph = k * 1.9; c.halo = halo(3.0 * w, '#FFB55A', 4); return c;
  });

  // paper lanterns that rise over the far bank, one after another
  const risers = low ? [] : [[-3, 31, 1.5], [12, 27, 1.15], [20, 33, 1.5], [82, 28, 1.1], [71, 34, 1.6], [92, 30, 1.25], [108, 34, 1.6], [4, 36, 1.3], [-13, 35, 1.2]].map(([deg, R, w], k) => {
    const a = (deg * PI) / 180, c = cut(H(k % 2 ? 'lanterns-1' : 'lanterns-2'), { x: R * Math.sin(a), z: -R * Math.cos(a), w, lit: 1, lean: 0, order: -5, glow: 0.4 }); c.x0 = c.x; c.ph = k / 9; c.halo = halo(3.4 * w, '#FF9E45', -5.1); return c;
  });

  // the five figures. Grok is the round one: a real ball whose eyes follow you
  ISLES.forEach((c, i) => {
    c.sx = c.x + (c.fx || 0); c.sz = c.z + (c.fz || 0);                 // where it stands
    if (c.id === 'xai') {
      const skin = own(ctx.mats.orb({ side: 0 })); skin.fragmentShader = skin.fragmentShader.replace(/float strip = [^;]*;/, 'float strip = 0.0;');      // its window gloss would run across the eyes from the side
      const m = new Mesh(own(new SphereGeometry(0.5, 48, 32)), skin); m.layers.enable(MIRROR); m.frustumCulled = false; group.add(m); c.ball = m; c.blink = 2;
    } else c.fig = cut(world(c.id).art.hero, { x: c.x, y: TOP, z: c.z, w: c.tall, lit: 1, lean: 0.25, foot: c.foot, order: 6 });
    c.shade = put(new PlaneGeometry(1, 1).rotateX(-PI / 2), ctx.mats.paper(textures.soft(true), { side: 0, blended: true, mask: true, self: true, tint: '#04070C', opacity: c.id === 'xai' ? 0.95 : 0.7 }), { order: 3, mirror: false });
    c.shade.position.set(c.sx, TOP + 0.03, c.sz + 0.05); c.shade.scale.set(c.tall * 1.0, 1, c.tall * (c.id === 'xai' ? 0.95 : 0.6));
    c.lit = 1; c.hop = 0; c.was = 0; c1.set(c.light); c.warm = new Vector3(c1.r, c1.g, c1.b); c.index = i;
  });
  // the last stop: who looks back at Grok from the water. Only the mirror draws this one, a little higher than he stands (so
  // lower in the water) and over the stone's own reflection, so all of it is seen
  const grok = ISLES[at5('xai')], inside = cut(world('anthropic').art.hero, { x: grok.sx + 0.36, y: TOP + 0.34, z: grok.sz + 0.12, w: 3.05, lit: 1, lean: 0.25, foot: 0.112, order: 7 });
  inside.m.layers.set(MIRROR); inside.m.material.depthTest = false;
  // the second stop: the computers, on Grok's stone. The ones he lends cross the bridges
  const racks = [[-1.75, 0.7, 0.95], [-1.05, 1.55, 0.9], [-1.45, -0.25, 0.95]].map(([x, z, w], k) => {
    const c = cut(H('obj-gpu'), { x: grok.x + x, z: grok.z + z, w, lit: 1, order: 6, foot: 0.02, glow: 0.35 }); c.k = k;
    c.shade = put(new PlaneGeometry(1, 1).rotateX(-PI / 2), ctx.mats.paper(textures.soft(true), { side: 0, blended: true, mask: true, self: true, tint: '#04070C', opacity: 0 }), { order: 3.1, mirror: false }); c.shade.position.set(c.x, TOP + 0.075, c.z); c.shade.scale.set(w * 1.5, 1, w * 1.1); return c;
  });

  // ---- the bridges
  const spine = (t, s, out) => { const k = Math.sin(PI * clamp01(s)), dx = t.b.x - t.a.x, dz = t.b.z - t.a.z, l = Math.hypot(dx, dz); out.lerpVectors(t.a, t.b, s); out.x += (-dz / l) * t.run.bow * k; out.z += (dx / l) * t.run.bow * k; out.y += t.run.high * Math.pow(Math.max(k, 0), 1.35); return out; };
  ties.forEach((t, n) => {
    let len = 0; spine(t, 0, v1); for (let i = 1; i <= 30; i++) { spine(t, i / 30, v2); len += v1.distanceTo(v2); v1.copy(v2); }
    t.len = len;
    t.mesh = put(spanGeometry(len, !!t.run.broken, random(97 + n * 31)), solid(SPAN, { uA: { value: t.a }, uB: { value: t.b }, uForm: { value: new Vector3(t.run.bow, t.run.high, len) }, uGrow: { value: 0 }, uIn: { value: 1 }, uBreak: { value: -1 }, uSink: { value: 0 }, uLen: { value: len }, uSelf: { value: t.run.broken ? 0.2 : 0.36 } }));
    t.mesh.visible = false; t.u = t.mesh.material.uniforms;
    // the light that walks it: a small paper lantern with a glow around it
    t.light = halo(2.1, t.run.broken ? '#FF7A4A' : '#FFC25E', 8); t.core = halo(0.5, '#FFF0CC', 9); t.light.visible = t.core.visible = false;
    if (t.gift) t.thing = cut(H(t.gift[0]), { w: t.gift[1], lit: 1, glow: 0.45, order: 9.5, foot: 0.02 });
    t.on = 0; t.pos = new Vector3(); t.say = t.run.say.find(Boolean);
    // its slip: the words, and a point at the end that shows which way it goes
    if (!phone) {
      t.note = ctx.ink.note([{ t: t.words, face: 'tag', size: 0.0305 }], { w: 0.3, slip: t.run.broken ? '#D5D2CB' : '#FBF5E6', tone: ['#1B1713'], night: 0, plane: 'face', align: 'center', order: 14, at: () => t.pos });
      const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([0, 0.5, 0, 0, -0.5, 0, 0.52, 0, 0], 3)); g.setAttribute('uv', new Float32BufferAttribute([0, 0, 0, 0, 0, 0], 2)); g.setAttribute('normal', new Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
      t.tip = new Mesh(own(g), own(ctx.mats.paper(null, { side: 0, blended: true, plain: true, self: true, tint: t.run.broken ? '#D5D2CB' : '#FBF5E6', opacity: 0 }))); t.tip.renderOrder = 13.99; t.tip.frustumCulled = false; t.note.group.add(t.tip);
      // at the closer stops it is a flag: a thin stick stands on the planks and holds it up
      t.stick = put(new PlaneGeometry(1, 1).translate(0, 0.5, 0), ctx.mats.paper(null, { side: 0, blended: true, plain: true, self: true, tint: t.run.broken ? '#B9B4AA' : '#E3CB95', opacity: 0, depthTest: false }), { order: 13.9, mirror: false }); t.stick.matrixAutoUpdate = false; t.stick.visible = false;
    }
  });
  const sues = ties.find((t) => t.run.broken);
  const tags = phone ? [] : ISLES.map((c, i) => ctx.ink.note([{ t: names[i] || '', face: 'label', size: 0.036 }], { w: 0.2, tone: ['#FFF3D6'], night: 0, plane: 'face', align: 'center', order: 13, depthTest: false, at: () => c.tagAt }));
  ISLES.forEach((c) => { c.tagAt = new Vector3(c.x, 0.1, c.z + c.r + 0.25); });
  // and one more, down in the water, beside the face that looks back
  const deepAt = new Vector3(inside.x, -2.2, inside.z), deep = phone ? null : ctx.ink.note([{ t: names[at5('anthropic')] || '', face: 'label', size: 0.036 }], { w: 0.2, tone: ['#FFB48A'], night: 0, plane: 'face', align: 'center', order: 13, depthTest: false, at: () => deepAt });

  // ---- fireflies and mist
  const uClear = { value: new Vector4(0, 0, 0, 0) };
  const flies = (() => {
    const n = low ? 40 : 90, pos = [], ph = [], r = random(77); for (let i = 0; i < n; i++) { const a = r() * 6.28, d = 3 + r() * 19; pos.push(d * Math.sin(a), 0.5 + r() * r() * 4.2, d * 0.75 * Math.cos(a) - 2); ph.push(r() * 6.28); }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aPh', new Float32BufferAttribute(ph, 1));
    const p = new Points(own(g), own(shader(FLYV, FLYF, { uPx: { value: 1 }, uClear }, { transparent: true, depthWrite: false, blending: AdditiveBlending }))); p.frustumCulled = false; p.renderOrder = 9; group.add(p); return p;
  })();
  if (!low) {
    const n = 60, pos = [], at = [], ph = [], r = random(313);
    for (let i = 0; i < n; i++) { const a = r() * 6.28, d = 2 + r() * 14, x = d * Math.sin(a) + 3.5, z = d * 0.85 * Math.cos(a) - 0.5, p = [r(), r() * 6.28], s = 0.11 + r() * 0.05; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { pos.push(u * s, 0, v * s); at.push(x, z, 0, 0); ph.push(...p); } }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aAt', new Float32BufferAttribute(at, 4)); g.setAttribute('aPh', new Float32BufferAttribute(ph, 2));
    put(g, shader(PETALV, PETALF, { uClear }, { side: DoubleSide, transparent: true, depthWrite: false }), { order: 7, mirror: false });
  }
  const mists = [[-34, 33, 60, 8, 0.75], [20, 34, 66, 6, 0.42], [-8, 36, 60, 5, 0.5], [75, 32, 50, 8, 0.6]].map(([deg, R, w, h, amt], k) => { const a = (deg * PI) / 180, m = put(quad(), shader(CUTV, MISTF, { uAmt: { value: amt }, uSeed: { value: k * 5.7 } }, { transparent: true, depthWrite: false, side: DoubleSide }), { order: -10 + k * 0.1 }); m.position.set(R * Math.sin(a), -0.2, -R * Math.cos(a)); m.scale.set(w, h, 1); m.rotation.y = -a; return m; });

  // ---- the water, and the picture it mirrors
  const rings = Array.from({ length: 8 }, () => new Vector4(0, 0, -99, 0)); let ringAt = 0;
  const ring = (x, z, amp) => { if (ctx.reduced) return; rings[ringAt].set(x, z, uTime.value, amp); ringAt = (ringAt + 1) % 8; };
  const target = own(new WebGLRenderTarget(8, 8, { type: HalfFloatType, samples: 0 }));
  const uMat = { value: new Matrix4() }, uCalm = { value: new Vector3(inside.x, inside.z, 0) }, pool0 = new Vector3(), uMist = { value: 1 };
  const water = put(new PlaneGeometry(190, 190).rotateX(-PI / 2), shader(WATERV, WATERF, { uRefl: { value: target.texture }, uMat, uStone: { value: ISLES.map((c) => new Vector3(c.x, c.z, c.r * 1.03)) }, uRing: { value: rings }, uCalm, uMist }), { order: -15, mirror: false });
  const eye = new PerspectiveCamera(); eye.layers.set(MIRROR); eye.matrixWorldAutoUpdate = true;
  const turn = new Matrix4(), look = new Vector3(), clip = new Vector4(), q4 = new Vector4(), plane = new Plane(), size = new Vector2(), UP = new Vector3(0, 1, 0), ground = new Vector3(0, 0.01, 0);
  let drawing = false;
  water.onBeforeRender = (r, s, camera) => {
    if (drawing || camera !== ctx.camera || camera.position.y < 0.05) return;
    drawing = true;
    r.getDrawingBufferSize(size); const k = Math.min(low || phone ? 0.42 : 0.55, 1150 / size.x), w = Math.round(size.x * k), h = Math.round(size.y * k); if (target.width !== w || target.height !== h) target.setSize(w, h);
    // the camera's own mirror image under the water. Its picture is mirrored left to right, so the shift of the window (cx) is too
    turn.extractRotation(camera.matrixWorld); look.set(0, 0, -1).applyMatrix4(turn).add(camera.position); look.y *= -1;
    eye.position.set(camera.position.x, -camera.position.y, camera.position.z); eye.up.set(0, 1, 0).applyMatrix4(turn); eye.up.y *= -1; eye.lookAt(look);
    eye.near = camera.near; eye.far = camera.far; eye.updateMatrixWorld(); eye.projectionMatrix.copy(camera.projectionMatrix); eye.projectionMatrix.elements[8] *= -1;
    uMat.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
    // nothing under the surface is mirrored: the near plane lies on the water
    plane.setFromNormalAndCoplanarPoint(UP, ground).applyMatrix4(eye.matrixWorldInverse); clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const e = eye.projectionMatrix.elements; q4.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); clip.multiplyScalar(2 / clip.dot(q4));
    e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w; eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    const old = r.getRenderTarget(), auto = s.matrixWorldAutoUpdate; s.matrixWorldAutoUpdate = false;
    r.setRenderTarget(target); r.render(s, eye); r.setRenderTarget(old); s.matrixWorldAutoUpdate = auto;
    drawing = false;
  };

  // ---- where to stand: high in front, high from the left, low by the broken bridge, then down at the water in front of Grok
  const CAMS = phone ? [
    // upright: seen along the bridges, so all of it fits the narrow window above the words
    rig.orbit(-80, 58, 42, [1.6, 0, -1.1], { fov: 33, cy: 0.36 }), rig.orbit(-6, 56, 28, [0.6, 0.8, -2.0], { fov: 30, cy: 0.35 }), rig.orbit(-34, 46, 18.5, [-3.85, 0.8, 4.8], { fov: 30, cy: 0.35 }), rig.orbit(9, 34, 3.3, [-0.9, 0.85, -0.4], { fov: 30, cy: 0.315 }),
  ] : [
    rig.orbit(0, 24.6, 17.6, [1.2, 0.4, -0.4], { fov: 36, cx: 0.53, cyd: 0.575 }),
    rig.orbit(-42, 20.2, 9.6, [-0.1, 0.7, -2.2], { fov: 34, cx: 0.49, cyd: 0.645 }),
    rig.orbit(16, 15.8, 4.0, [-3.8, 1.2, 5.0], { fov: 34, cx: 0.52, cyd: 0.66 }),
    rig.orbit(-18, 13.2, 1.6, [-0.4, 0.9, 2.6], { fov: 34, cx: 0.445, cyd: 0.41 }),
  ];
  const HIGH = phone ? rig.orbit(-104, 74, 50, [1.6, 0, -1.1], { fov: 31, cy: 0.36 }) : rig.orbit(20, 34, 26, [1.2, 0.4, -1.4], { fov: 36, cx: 0.53, cyd: 0.58 });
  const AWAY = phone ? rig.orbit(6, 26, 2.4, [1.6, -0.4, 3.2], { fov: 30, cy: 0.33 }) : rig.orbit(-24, 8.6, 0.95, [1.7, -0.5, 4.2], { fov: 34, cx: 0.5, cyd: 0.46 });
  // where the words stand, and how much of the window they take (h). The depth is the one where the mouse moves them least
  const NOTES = [{ x: 0.06, y: 0.1, w: 0.3, h: 0.26 }, { x: 0.665, y: 0.07, w: 0.275, h: 0.3 }, { x: 0.06, y: 0.12, w: 0.3, h: 0.2 }, { x: 0.735, y: 0.1, w: 0.215, h: 0.34 }].map((n, k) => {
    const c = CAMS[k], far = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), q = ((c.cx ?? 0.5) - (n.x + n.w / 2)) * (window.innerWidth / window.innerHeight) * 2 * Math.tan((c.fov * PI) / 360);
    return { ...n, depth: far / (1 + q * q) };
  });
  const walk = createWalk(ctx, el, sec, CAMS.map((cam, k) => ({ cam, note: { order: 15, x: NOTES[k].x, y: NOTES[k].y, w: NOTES[k].w, depth: NOTES[k].depth }, night: 1 })), { doors: [true, true], set: 'pond', from: HIGH, to: AWAY });

  // ---- things to touch: a figure keeps only its own bridges lit
  const touch = createTouch(ctx, el);
  let held = -1;
  // at the last stop Grok and his reflection stir the water instead: it goes blank, settles, and shows Claude again
  const stir = () => { grok.hop = 1; if (age4 > 1 && !ctx.reduced) { age4 = Math.min(age4, STIR); stirred = 1; } ring(pool0.x, pool0.z, 1.7); ring(grok.x - 1.6, grok.z + grok.r + 0.9, 1.2); };
  const stirSay = `Stir the water under ${names[grok.index]}`;
  const spots = ISLES.map((c, i) => touch.spot({ at: () => v4.set(c.sx, TOP + c.tall * 0.5, c.sz), w: c.tall * 0.95, h: c.tall * 1.05, label: c.say = `Light only the bridges of ${names[i]}`, tap: () => { if (c === grok && walk.i === 3) { stir(); return; } held = held === i ? -1 : i; ring(c.x, c.z + c.r * 0.6, 1); c.hop = 1; } }));
  const pool = touch.spot({ at: () => deepAt, w: 3.0, h: 2.8, label: 'Stir the reflection in the water', tap: stir });
  // which figures a stop is about: only those can be touched there
  const about = [0, 1, 2, 3].map((s) => ISLES.map((c, i) => ties.some((t) => t.at[s] && (t.from === i || t.to === i))));
  // the mouse leaves ripples on the water
  const ray = new Raycaster(), ndc = new Vector2(), hit = new Vector3(), lastHit = new Vector3(99, 0, 99), sea = new Plane(UP, 0); let lastRing = 0, live = false;
  const under = () => { ndc.set(ctx.input.tx, -ctx.input.ty); ray.setFromCamera(ndc, ctx.camera); return ray.ray.intersectPlane(sea, hit) && hit.length() < 34 ? hit : null; };
  const press = () => { if (live && !ctx.reduced && under()) ring(hit.x, hit.z, 1.3); };
  window.addEventListener('pointerdown', press, { passive: true });

  const STIR = 1.5;
  let age = 0, ageS = 0, broke = -1, splash = 0, age2 = 0, age4 = 0, first = true, swap = 0, stirred = 0;
  const litIn = (t, s) => (t.at[s] ? 1 : 0), warmth = new Vector3(), across = new Vector3(), upward = new Vector3(), facing = new Vector3();
  function place(c) {
    const cx = ctx.camera.position, dx = cx.x - c.x, dz = cx.z - c.z, m = c.m;
    m.position.set(c.x, c.y, c.z); m.scale.set(c.w, c.w * c.ratio * c.squash, 1);
    m.rotation.set(-Math.atan2(cx.y - c.y, Math.hypot(dx, dz)) * c.lean, Math.atan2(dx, dz), c.turn + (ctx.reduced ? 0 : c.sway * Math.sin(ctx.time * 0.8 + c.x)), 'YXZ');
    m.visible = c.show > 0.01 && c.u.uMap.value != null; c.u.uOpacity.value = c.show;
  }
  // a note stands at a point (moved to the right by `shift`), as large as it was made for, whatever the camera does
  const toward = new Vector3(), side = new Vector3(), above = new Vector3(), HANG = [0.5, 1.4, 0];
  function stick(note, point, tall, shift) {
    const far = Math.max(1, v3.subVectors(point, ctx.camera.position).dot(toward)) * tall, k = far / (note.H || 1);
    note.group.scale.setScalar(k); note.group.position.copy(point).addScaledVector(above, (note.h / 2) * far).addScaledVector(side, shift * far); return note.H;
  }
  // both kinds of program (for the screen and for the mirror) are built ahead, while the reader is still a section away
  if (renderer.compileAsync) { group.visible = true; const old = renderer.getRenderTarget(); renderer.setRenderTarget(target); renderer.compileAsync(group, ctx.camera, scene).catch(() => {}); renderer.setRenderTarget(old); renderer.compileAsync(group, ctx.camera, scene).catch(() => {}); group.visible = false; }

  // how much of a point of the screen is free of words (the same rule the petals follow in their shader)
  const clamp03 = (v) => Math.min(3, Math.max(0, v));
  const inside1 = (v, lo, hi) => smooth((v - lo) / 0.05 + 1) * (1 - smooth((v - hi) / 0.05));
  const free = (p) => { const x = 0.5 + 0.5 * p.x, y = 0.5 - 0.5 * p.y, c = uClear.value; return (1 - inside1(x, c.x, c.z) * inside1(y, c.y, c.w)) * (phone ? smooth(span(y, 0.1, 0.16)) : 1); };      // (on a phone the title bar is words too)
  const thinks = ties.find((t) => t.key === 'xai anthropic thinks-with'), rents = ties.filter((t) => t.at[1] && t.gift && t.gift[2] < 0), works = ties.find((t) => t.key === 'openai xai runs-inside');
  const legOf = (t, f) => t.len / (t === thinks && f > 2.5 ? 2.3 : PACE);           // seconds from one side to the other

  const quiet = () => { group.visible = false; studio.ground.visible = true; studio.cyc.visible = true; for (const t of ties) if (t.note) t.note.on = false; for (const n of tags) n.on = false; if (deep) deep.on = false; live = false; };
  return {
    stops: walk.stops,
    leave() { walk.leave(); touch.leave(); quiet(); held = -1; first = true; age = 0; ageS = 0; broke = -1; age2 = 0; age4 = 0; swap = 0; stirred = 0; for (const t of ties) { t.grow = 0; t.lit = 0; t.clock = 0; t.fade = 0; } },
    update(time, dt, u) {
      walk.update(u);
      const f = walk.f, T = ctx.time, still = ctx.reduced, out = smooth(span(u, sec.screens - 0.5, sec.screens - 0.1));
      house.at('pond', { night: 1, show: 0.005 });                         // the set gives its hour. Its wall and floor stand aside for this pond
      group.visible = true; studio.ground.visible = false; studio.cyc.visible = false; live = true;
      for (const tw of row.towers) { tw.show = 0; tw.lid.show = 0; }
      rig.yaw = 0.085; rig.pitch = f > 2.5 ? 0.022 : 0.04;                 // down at the water the camera keeps above it
      moon.material.visible = !!moon.material.uniforms.uMap.value;
      if (phone) uClear.value.set(-1, 0.68, 2, 2); else { const n = NOTES[clamp03(Math.round(f))]; uClear.value.set(n.x, n.y, n.x + n.w, n.y + n.h); }

      // ---- time
      const deepIn = f > 0.6;
      if (u < 0.12 && !first) { age = 0; }
      if (walk.i === 0 || u > walk.at[0]) age += dt * (f > 0.12 ? 5 : 1);
      if (first && deepIn) age = 99;
      if (still) age = 99;
      ageS = f <= 1.15 ? 0 : (first && f > 2.4) || (still && f > 1.55) ? 99 : ageS > 0 || walk.i === 2 || f > 2.1 ? ageS + dt : 0;      // (going back, the broken bridge sinks with the scroll before it is gone)
      age2 = f > 0.55 && f < 1.6 ? (walk.i === 1 || age2 > 0 ? age2 + dt : 0) : 0; if (still && f > 0.8 && f < 1.4) age2 = 99;
      age4 = f > 2.6 ? (age4 > 0 || (walk.i === 3 && (!thinks || thinks.grow > 1.15)) ? age4 + dt : 0) : 0; if (f > 2.8 && (still || u > walk.at[3] + 0.2)) age4 = Math.max(age4, 9);
      first = false; stirred = damp(stirred, 0, 1.6, dt);

      // ---- who is lit. The stop's own bridges, or those of the figure you touch
      let focus = -1;
      for (let i = 0; i < 5; i++) {
        const c = ISLES[i], q = spots[i]; q.on = walk.i >= 0 && about[walk.i][i]; q.label(i === grok.index && walk.i === 3 ? stirSay : c.say);
        if (q.hover > 0.5 && c.was < 0.5) ring(c.x, c.z + c.r * 0.7, 0.8); c.was = q.hover; if (q.hover > 0.4 && q.on) focus = i;
      }
      pool.on = walk.i === 3 && swap > 0.6;
      if (walk.fresh) held = -1;
      if (focus < 0) focus = held; if (walk.i < 0) focus = -1;
      const j = Math.min(3, Math.floor(f)), jn = Math.min(3, j + 1), e = smooth(f - j);
      for (let n = 0; n < ties.length; n++) {
        const t = ties[n], own1 = lerp(litIn(t, j), litIn(t, jn), e), want = focus >= 0 ? (t.from === focus || t.to === focus ? 1 : 0) : own1;
        t.lit = still ? want : damp(t.lit, want, 5, dt);
        // it is laid: one after another at the first stop, the broken one when you get to it
        if (t === sues) t.grow = ageS > 0 ? clamp01((ageS - 0.15) / 1.25) * 1.3 : 0; else t.grow = clamp01((age - 0.25 - n * 0.34) / 1.3) * 1.3;
        const laid = lerp(t.run.away.includes(j) && (t !== sues || j === 3) ? 0 : 1, t.run.away.includes(jn) ? 0 : 1, clamp01((f - j - 0.12) / 0.76));
        if (t === sues) { const up = f < 2 ? clamp01((f - 1.15) / 0.6) : laid; t.u.uSink.value = (1 - up) * (1 - up); if (up < 0.01) t.grow = 0; } else t.grow = Math.min(t.grow, 1.3 * laid);
        const g = t.grow;
        t.mesh.visible = g > 0.001;
        t.u.uGrow.value = g < 0.001 ? 0 : g >= 1.3 ? 1.3 : easeIO(Math.min(1, g / 1.05)) * 0.6 + 0.4 * Math.min(1, g / 1.05) + Math.max(0, g - 1.05) * 1.2; t.u.uIn.value = smooth(g / 0.08);
        t.u.uLit.value = t.lit;

        // ---- what crosses it. The light sets out from the one who gets something. If it went to fetch, the thing comes back
        const on = t.lit * smooth(span(g, 1.1, 1.3)) * (1 - out), way = t.gift ? t.gift[2] : 0, leg = legOf(t, f), round = way < 0 ? 2 * leg + 2 * REST + 0.6 : leg + 1.6; t.on = on;
        if (g < 1.15) { t.clock = f > 2.5 && t === thinks ? leg * 1.42 + REST : 0; t.fade = 0; } else { t.clock += dt; t.fade = damp(t.fade, 1, 6, dt); }
        const now = still ? (way < 0 ? 1.5 * leg + REST : 0.5 * leg) : t.clock % round, back = way < 0 && now > leg + REST * 0.5, q = back ? (now - leg - REST) / leg : now / leg;
        let s = back ? 1 - clamp01(q) : clamp01(q), k = smooth(span(q, 0, 0.07)) * (1 - smooth(span(q, 0.94, 1.02)));
        if (t === sues) { s = Math.min(s, 0.36 + 0.02 * Math.sin(T * 5)); k = smooth(span(q, 0, 0.08)) * (1 - smooth(span(q, 0.8, 0.95))) * (q > 0.36 ? 0.55 + 0.45 * Math.sin(T * 13) * Math.sin(T * 7.3) : 1); }
        t.k = k * on * (still ? 1 : t.fade);
        t.u.uWalk.value = s; t.u.uWalkK.value = t.k; t.u.uWay.value = back ? -1 : 1;
        const holds = t.k > 0.01 && (back || way > 0);
        t.light.visible = t.k > 0.01; t.core.visible = t.light.visible && !holds;
        if (t.thing) t.thing.show = holds ? t.k : 0;
        if (t.light.visible) {
          spine(t, s, v1); const hop = still ? 0 : 0.07 * Math.abs(Math.sin(T * 5 + n));
          if (holds) { const h = t.thing; h.x = v1.x; h.z = v1.z; h.y = v1.y + 0.08 + hop; h.w = t.gift[1] * lerp(1.4, 1, smooth(f)); h.turn = still ? 0 : 0.05 * Math.sin(T * 5 + n); }
          v1.y += 0.52 + hop;
          t.light.position.copy(v1); t.core.position.copy(v1); t.light.quaternion.copy(ctx.camera.quaternion); t.core.quaternion.copy(ctx.camera.quaternion);
          t.light.material.uniforms.uAmt.value = (holds ? 0.6 : 0.75) * t.k; t.core.material.uniforms.uAmt.value = 2.2 * t.k;
        }
      }
      // what a stop is about is already on its way when you arrive
      if (walk.fresh && !still) {
        if (walk.i === 1) for (let n = 0; n < rents.length; n++) { rents[n].clock = legOf(rents[n], f) * (1.06 + 0.16 * n) + REST; rents[n].fade = 0; }
        if (walk.i === 2 && works) { works.clock = 0.1; works.fade = 0; }
        if (walk.i === 3 && thinks) { const near = legOf(thinks, 3) * 1.42 + REST; if (thinks.clock < near) { thinks.clock = near; thinks.fade = 0; } }
      }
      // the broken bridge gives way once it is laid
      if (sues) {
        const since = ageS - 1.75; sues.u.uBreak.value = ageS > 90 ? 9 : since > 0 ? since : -1;
        if (since > 0 && broke < 0) { broke = 0; splash = 0; } if (since <= 0) broke = -1;
        if (broke >= 0 && ageS < 90) { broke += dt; while (splash < 4 && broke > 0.62 + splash * 0.16) { spine(sues, 0.46 + splash * 0.035, v1); ring(v1.x, v1.z, 1.25); splash++; } }
      }

      // ---- the last stop: the mind has crossed, the water stirs, and it is Claude who looks back at Grok
      const claudeIn = age4 > 2.5 && f > 2.6 ? 1 : 0, was3 = swap; swap = still ? claudeIn : clamp01(swap + (claudeIn ? dt / 1.0 : -dt / 0.3)); if (f < 2.6) swap = 0;
      if (swap > 0.02 && was3 <= 0.02 && !still) { stirred = Math.max(stirred, 0.6); ring(pool0.x, pool0.z, 1.5); ring(pool0.x + 0.8, pool0.z + 0.5, 0.9); }
      v2.set(inside.x, 0, inside.z); pool0.copy(ctx.camera.position).sub(v2).setY(0).multiplyScalar(2.1 / (2.1 + Math.max(0.5, ctx.camera.position.y))).add(v2);      // where on the water the eye finds the reflection
      uCalm.value.z = smooth(span(f, 2.6, 3)) * (0.55 + 0.45 * smooth(span(age4, 3.0, 4.4))) - 2.4 * stirred;
      inside.show = smooth(span(swap, 0.35, 0.65));

      // ---- the islets: lanterns, figures
      for (let i = 0; i < 5; i++) {
        const c = ISLES[i], h = spots[i].hover; let lit = 0;
        for (let n = 0; n < ties.length; n++) { const t = ties[n]; if (t.from === i || t.to === i) lit = Math.max(lit, t.lit * (t.grow > 0.2 || t === sues ? 1 : 0)); }
        if (f < 0.5) lit = Math.max(lit, focus < 0 ? 1 : 0);
        if (focus === i) lit = 1;
        c.lit = still ? lit : damp(c.lit, lit, 5, dt);
        const breath = still ? 1 : 1 + 0.05 * Math.sin(T * 1.9 + i * 2) + 0.025 * Math.sin(T * 4.7 + i);
        uOn.value[i] = c.lit; warmth.copy(c.warm).multiplyScalar((0.08 + 1.9 * c.lit) * (c.dim || 1) * breath * (1 + 0.35 * h)); U.uLampC.value[i].copy(warmth);
        c.halo.material.uniforms.uAmt.value = (0.02 + 0.24 * c.lit) * (c.dim || 1) * breath * (1 + 0.5 * h); c.halo.quaternion.copy(ctx.camera.quaternion);
        c.hop = Math.max(0, c.hop - dt * 1.8);
        const up = still ? 0 : 0.10 * smooth(h) + 0.38 * Math.sin(PI * c.hop) * (c.hop > 0 ? 1 : 0), breathe = still ? 0 : Math.sin(T * 1.9 + i) * 0.012;
        if (c.fig) { c.fig.y = TOP + up + (c.id === 'google' ? 0.16 + (still ? 0 : 0.07 * Math.sin(T * 1.2)) : 0); c.fig.squash = 1 + breathe; c.fig.u.uLit.value = 0.1 + 0.9 * c.lit; c.fig.turn = -ctx.input.x * 0.05; c.fig.w = c.tall * (1 + 0.05 * h); if (c.id === 'google' && !phone) c.fig.show = 1 - smooth(span(f, 2.45, 2.85)); }      // at the last stop it would peep out from behind Grok
        if (c.ball) {
          const d = c.tall * (1 + 0.05 * h); c.ball.position.set(c.sx, TOP + d * 0.5 - 0.05 + up, c.sz); c.ball.scale.set(d, d * (1 + breathe), d); v1.copy(ctx.camera.position); c.ball.lookAt(v1);
          c.blink -= dt; if (c.blink < -0.13) c.blink = 2.6 + ((T * 7.3) % 3.2); const o = c.ball.material.uniforms, down = still ? 0 : smooth(span(age4, 2.6, 3.1)) * (1 - smooth(span(age4, 5.4, 6.2)));      // he looks down at who is there
          o.uBlink.value = c.blink < 0 && !still ? 0.08 : 1; o.uLook.value.set(ctx.input.x * 0.36 * (1 - down), lerp(-ctx.input.y * 0.24 + 0.02, -0.42, down), 1).normalize();
          if (swap > 0.5) c.ball.layers.disable(MIRROR); else c.ball.layers.enable(MIRROR);
        }
      }

      // ---- the computers land on Grok's stone
      for (const c of racks) { const k = span(age2, 0.2 + c.k * 0.26, 0.7 + c.k * 0.26), gone = 1 - smooth(span(f, 1.12, 1.5)); c.show = smooth(k * 4) * gone; c.y = TOP + 0.03 + (1 - backOut(k, 0.6)) * 2.6; c.squash = 1 - 0.08 * Math.sin(PI * span(age2, 0.65 + c.k * 0.26, 0.9 + c.k * 0.26)); c.shade.visible = c.show > 0.01; c.shade.material.uniforms.uOpacity.value = 0.85 * smooth(k) * gone; }
      for (const c of rafts) { if (!still) { c.x = c.x0 + 0.9 * Math.sin(T * 0.05 + c.ph); c.z = c.z0 + 0.5 * Math.cos(T * 0.043 + c.ph); c.y = 0.02 * Math.sin(T * 0.9 + c.ph); c.turn = 0.02 * Math.sin(T * 0.7 + c.ph); } c.halo.position.set(c.x, 0.55 * c.w, c.z); c.halo.quaternion.copy(ctx.camera.quaternion); c.halo.material.uniforms.uAmt.value = 0.42 + (still ? 0 : 0.04 * Math.sin(T * 2.3 + c.ph)); }
      for (const c of risers) { const k = still ? 0.3 + 0.5 * c.ph : (T / 95 + c.ph) % 1; c.y = 2.2 + 15 * k; c.x = c.x0 + 1.4 * Math.sin(k * 5 + c.ph * 9); c.halo.position.set(c.x, c.y + 0.6 * c.w, c.z); c.show = smooth(span(k, 0, 0.12)) * (1 - smooth(span(k, 0.8, 1))) * free(v1.copy(c.halo.position).project(ctx.camera)); c.halo.quaternion.copy(ctx.camera.quaternion); c.halo.material.uniforms.uAmt.value = 0.38 * c.show; }
      for (const c of cuts) place(c);
      flies.visible = !still; flies.material.uniforms.uPx.value = renderer.getPixelRatio() * window.innerHeight * 0.26;

      // ---- the words on the bridges and the names. They keep one size on the screen wherever the camera goes
      const s = walk.i;
      if (!phone) {
        const view = ctx.camera, tall = 2 * Math.tan((view.fov * PI) / 360); toward.set(0, 0, -1).applyQuaternion(view.quaternion); side.setFromMatrixColumn(view.matrixWorld, 0); above.setFromMatrixColumn(view.matrixWorld, 1);
        for (let n = 0; n < ties.length; n++) {
          const t = ties[n], was = t.note.on; t.note.on = still ? t.lit > 0.55 && t.grow > 1 : s >= 0 && Math.abs(f - s) < 0.3 && t.lit > 0.55 && t.grow > 1.0; if (t.note.on && !was) t.note.hang(CAMS[Math.max(0, s)]);
          t.stick.visible = false;
          if (!t.note.on && !t.note.group.visible) continue;
          const say = t.run.say, a = say[j] || say[jn] || t.say || HANG, b = say[jn] || a, along = lerp(a[0], b[0], e), shift = lerp(a[2], b[2], e);
          spine(t, along, t.pos); upward.copy(t.pos); t.pos.y += lerp(a[1], b[1], e);
          const H = stick(t.note, t.pos, tall, shift), l = t.note.lines[0]; if (!l || !l.slip) continue;
          if (l.mesh.material.depthTest) { l.slip[1].material.uniforms.uSelf.value = 1; l.mesh.material.depthTest = l.slip[0].material.depthTest = l.slip[1].material.depthTest = t.tip.material.depthTest = false; }      // paper in its own light, never cut by a railing
          // the point at the end of the slip, on the side the light walks to
          v2.subVectors(t.b, t.a); const right = v2.dot(side) > 0, k = l.slip[1].scale.x / H, h = l.h * 0.86, x0 = l.x - l.w / 2, o = l.slip[1].material.uniforms.uOpacity.value;
          t.tip.position.set((right ? x0 + k - 0.0004 : x0 + 0.0004) * H, -(l.y - l.h * 0.02) * H, -0.0045); t.tip.scale.set((right ? 1 : -1) * h * H, h * H, 1); t.tip.material.uniforms.uOpacity.value = o * (right ? smooth(span(k / l.w, 0.8, 1)) : 1);
          const flag = say[s < 0 ? j : s];
          if (flag && flag[3]) {
            const far = Math.max(1, v3.subVectors(t.pos, view.position).dot(toward)) * tall;
            if (flag[3] === 2) upward.y = 0.02; else upward.y += 0.04; v1.copy(upward); upward.subVectors(t.pos, v1).addScaledVector(side, shift * far); across.copy(side).multiplyScalar(0.0034 * far); facing.copy(toward).negate();
            t.stick.visible = true; t.stick.matrix.makeBasis(across, upward, facing).setPosition(v1); t.stick.matrixWorldNeedsUpdate = true; t.stick.material.uniforms.uOpacity.value = o;
          }
        }
        for (let i = 0; i < 5; i++) {
          const c = ISLES[i], n = tags[i], was = n.on; n.on = s >= 0 && Math.abs(f - s) < 0.22 && c.lit > 0.5 && (s > 0 || age > 0.2); if (n.on && !was) n.hang(CAMS[s]);
          if (n.on || n.group.visible) { v1.subVectors(view.position, v2.set(c.x, 0, c.z)).setY(0).normalize(); if (s < 1 && c.tag) v1.applyAxisAngle(UP, c.tag); c.tagAt.set(c.x, 0.2, c.z).addScaledVector(v1, c.r + 0.1); stick(n, c.tagAt, tall, 0); }
        }
        const was = deep.on; deep.on = s === 3 && swap > 0.7; if (deep.on && !was) deep.hang(CAMS[3]); if (deep.on || deep.group.visible) stick(deep, deepAt, tall, 0.185);
      }
      // ripples where the mouse goes
      if (!still && !phone && ctx.input.moved && T - lastRing > 0.11 && under() && hit.distanceTo(lastHit) > 0.55) { ring(hit.x, hit.z, 0.34); lastHit.copy(hit); lastRing = T; }
      touch.update(dt);
    },
    dispose() {
      quiet(); walk.dispose(); touch.dispose(); window.removeEventListener('pointerdown', press);
      for (const t of ties) if (t.note) t.note.drop(); for (const n of tags) n.drop(); if (deep) deep.drop();
      scene.remove(group); for (const o of drop) o.dispose();
    },
  };
}
