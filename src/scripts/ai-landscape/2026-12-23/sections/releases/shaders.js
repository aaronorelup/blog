// The shaders of the grove, and the materials made from them. The plants and the paper are lit by one morning sun behind
// them and the sky in front, under the moving shade of leaves. The section writes the wind into `air`, and all of them move.
import { ShaderMaterial, Vector2, Vector3 } from 'three';
import { COMMON } from '../../scene/shaders.js';

export const TALL = 3.3;                               // a strip: how much taller than wide
export const HOLE = [0.115, 0.046];                    // its hole: how far down and how wide, in widths of the strip
export const NEAR = 14, FAR = 16.7;                    // what is nearer than this may stand in front of a near strip, or of a far one
export const BOX = [40, 10, 17], AIR = [-20, 0.05, -9]; // the box of air the petals fly in: its size, and its corner
const vec3 = (list, n) => `vec3(${list.map((v) => v.toFixed(n)).join(',')})`;

const LIT = /* glsl */ `${COMMON}
const vec3 SUN = vec3(-0.56, 0.6, -0.57); const vec3 SKY = vec3(-0.42, 0.5, 0.76);
uniform sampler2D uShade; uniform vec2 uShadeAt;
float dapple(vec3 w) { return texture2D(uShade, vec2(w.x + w.z * 0.5, w.y + w.z * 0.35) * 0.1 + uShadeAt).r; }
vec3 evening(vec3 col, vec3 w) { float nh = nightAt(); return nh > 0.0 ? mix(col, col * (MOON * 1.5 + glowAt(w)), nh) : col; }
vec3 air(vec3 col, vec3 w) { return mix(col, vec3(0.93, 0.7, 0.52), 0.22 * smoothstep(15.5, 30.0, distance(w, cameraPosition))); }
`;

// ---- a strip of paper: rolled up, unrolling, bent by the wind
export const stripVert = /* glsl */ `
uniform float uH; uniform float uOpen; uniform float uFlex; uniform float uTwist;
varying vec3 vN; varying vec3 vW; varying vec2 vUv; varying float vSide;
void main() {
  vSide = normal.z; vUv = uv;
  float s = uH * 0.5 - position.y, f = min(s, uOpen), a = uFlex * f / uH;
  vec2 d = vec2(-cos(a), sin(a)), n = vec2(sin(a), cos(a));                    // along the paper and out of its front, as (y, z)
  vec2 c = vec2(-f, 0.5 * uFlex * f * f / uH);
  if (s > uOpen) {
    // the part still rolled up: a scroll that gets thinner as it gives its paper away
    float left = uH - uOpen, core = 0.0019, t = 0.0135 / 3.14159;
    float R = sqrt(core + t * left), r = sqrt(core + t * max(0.0, uH - s)), q = 2.0 * (R - r) / t;
    vec2 m = c + n * R;
    c = m - n * cos(q) * r + d * sin(q) * r;
    n = n * cos(q) - d * sin(q);
  }
  vec3 p = vec3(position.x, c + n * position.z), N = abs(normal.z) > 0.5 ? vec3(0.0, n * sign(normal.z)) : normal;
  float w = uTwist * pow(s / uH, 1.4), cw = cos(w), sw = sin(w);
  p.xz = vec2(p.x * cw + p.z * sw, p.z * cw - p.x * sw); N.xz = vec2(N.x * cw + N.z * sw, N.z * cw - N.x * sw);
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vW = wp.xyz; vN = normalize(mat3(modelMatrix) * N);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
export const stripFrag = /* glsl */ `${LIT}
uniform sampler2D uFront; uniform sampler2D uBack; uniform vec3 uEdge; uniform float uUp;
varying vec3 vN; varying vec3 vW; varying vec2 vUv; varying float vSide;
void main() {
  vec4 a = texture2D(uFront, vUv), b = texture2D(uBack, vUv), t = vSide > 0.5 ? a : vSide < -0.5 ? b : vec4(uEdge, 1.0);
  vec2 h = vec2(vUv.x - 0.5, (1.0 - vUv.y) * ${TALL.toFixed(1)} - ${HOLE[0].toFixed(3)});
  if (abs(vSide) > 0.5 && dot(h, h) < ${(HOLE[1] * HOLE[1]).toFixed(5)}) discard;
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
  float sky = 0.5 + 0.5 * dot(N, SKY), through = max(dot(-N, SUN), 0.0), edge = pow(1.0 - min(abs(dot(N, V)), 1.0), 2.0);
  vec3 col = t.rgb * (0.56 + 0.5 * sky) + t.rgb * vec3(1.0, 0.86, 0.62) * through * 0.2;
  col *= 1.0 - 0.2 * dapple(vW) * (1.0 - 0.6 * uUp);
  // gold leaf: every flake catches the sun at its own angle
  float gold = clamp((1.0 - t.a) * 2.0, 0.0, 1.0) * step(0.5, abs(vSide));
  if (gold > 0.01) {
    float k = fract(sin(dot(floor(vUv * vec2(14.0, 46.0)), vec2(12.9, 78.2))) * 43758.5);
    float g = pow(0.5 + 0.5 * sin(6.2832 * k + 16.0 * (N.x + V.x) + 9.0 * (N.y + V.y)), 6.0);
    col = mix(col, vec3(0.74, 0.44, 0.1) * (0.7 + 0.5 * sky) + vec3(1.0, 0.86, 0.5) * g * 0.75, gold);
  }
  col = mix(col, col * 0.8, edge) * (1.0 + 0.05 * uUp);
  gl_FragColor = vec4(evening(air(col, vW), vW), 1.0);
  #include <colorspace_fragment>
}`;

// ---- a stalk, a bough or a twig. aStem: how far along it, how far apart its rings are, gold or green, how much it bobs
export const stemVert = /* glsl */ `
attribute vec4 aStem; uniform float uBob;
varying vec3 vN; varying vec3 vW; varying vec4 vStem; varying vec2 vUv;
void main() {
  vStem = aStem; vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0); w.y += uBob * aStem.w;
  vW = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w;
}`;
export const stemFrag = /* glsl */ `${LIT}
varying vec3 vN; varying vec3 vW; varying vec4 vStem; varying vec2 vUv;
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
  float side = 0.5 + 0.5 * dot(N, normalize(vec3(-0.75, 0.3, 0.55))), rim = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0);
  vec3 deep = mix(vec3(0.055, 0.12, 0.012), vec3(0.3, 0.14, 0.018), vStem.z), pale = mix(vec3(0.33, 0.45, 0.075), vec3(0.8, 0.5, 0.12), vStem.z);
  vec3 col = mix(deep, pale, smoothstep(0.05, 0.95, side));
  col *= 0.93 + 0.16 * vnoise(vec2(vUv.x * 46.0, vStem.x * 1.6)) + 0.05 * vnoise(vec2(vUv.x * 130.0, vStem.x * 5.0));
  if (vStem.y > 0.0) {
    float d = (fract(vStem.x / vStem.y + 0.5) - 0.5) * vStem.y, w = 0.028;
    col = mix(col, vec3(0.83, 0.74, 0.42) * (0.55 + 0.5 * side), 1.0 - smoothstep(w, w * 1.5, abs(d)));
    col *= 1.0 - 0.42 * (1.0 - smoothstep(0.0, 0.016, abs(abs(d) - w * 1.4)));
    col = mix(col, vec3(0.75, 0.8, 0.6) * (0.5 + 0.5 * side), 0.34 * smoothstep(-0.2, -w * 1.5, d) * step(d, -w));
  }
  col += vec3(1.0, 0.72, 0.36) * rim * 0.16;
  col *= 1.0 - 0.18 * dapple(vW);
  gl_FragColor = vec4(evening(air(col, vW), vW), 1.0);
  #include <colorspace_fragment>
}`;

// ---- a leaf: folded along its middle, it bends with the wind from its foot. aLeaf: shade, phase, how much its bough bobs
export const leafVert = /* glsl */ `
attribute vec3 aLeaf; uniform float uBob; uniform float uWind; uniform float uTime;
varying vec3 vN; varying vec3 vW; varying vec3 vLeaf; varying vec2 vUv;
void main() {
  vUv = uv; vLeaf = aLeaf;
  mat4 m = modelMatrix * instanceMatrix;
  vec4 w = m * vec4(position, 1.0);
  float len = length(m[1].xyz), k = uv.y * uv.y * len;
  float beat = sin(uTime * (1.3 + aLeaf.x) + aLeaf.y) * 0.5 + sin(uTime * 2.9 + aLeaf.y * 3.0) * 0.22;
  w.x += k * (uWind * 0.3 + beat * (0.07 + 0.12 * abs(uWind))); w.y += k * (0.05 * beat - 0.05 * uWind * uWind); w.z += k * beat * 0.1;
  w.y += uBob * aLeaf.z;
  vN = normalize(normalize(m[0].xyz) * normal.x + normalize(m[1].xyz) * (normal.y - 0.25 * beat * uv.y) + normalize(m[2].xyz) * normal.z);
  vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`;
export const leafFrag = /* glsl */ `${LIT}
varying vec3 vN; varying vec3 vW; varying vec3 vLeaf; varying vec2 vUv;
void main() {
  vec3 V = normalize(cameraPosition - vW), N = normalize(vN); if (dot(N, V) < 0.0) N = -N;
  float sky = 0.5 + 0.5 * dot(N, SKY), through = 0.5 + 0.5 * dot(-N, SUN);
  vec3 base = mix(vec3(0.045, 0.13, 0.012), vec3(0.24, 0.35, 0.04), vLeaf.x);
  vec3 col = base * (0.42 + 0.8 * sky) + vec3(0.6, 0.62, 0.06) * through * through * (0.1 + 0.2 * vLeaf.x);
  col *= 0.86 + 0.24 * step(0.5, vUv.x);
  float rib = 1.0 - smoothstep(0.02, 0.09, abs(vUv.x - 0.5)), vein = vnoise(vec2(vUv.x * 26.0, vUv.y * 3.0 + vLeaf.y));
  col = mix(col, vec3(0.6, 0.64, 0.2), rib * 0.5 * (1.0 - vUv.y)) * (0.93 + 0.14 * vein);
  gl_FragColor = vec4(evening(air(col, vW), vW), 1.0);
  #include <colorspace_fragment>
}`;

// ---- petals and small leaves on the wind: each keeps its own path through a box of air and comes round again
export const petalVert = /* glsl */ `
attribute vec4 aRnd; attribute vec3 aAt;
uniform float uTime; uniform vec3 uDrift; uniform float uRush; uniform vec4 uWords; uniform vec4 uHang;
varying vec3 vN; varying vec3 vW; varying vec4 vRnd; varying vec2 vUv;
float clear(vec4 box, vec2 s) { vec2 d = max(box.xy - s, s - box.zw); return smoothstep(0.0, 0.07, max(d.x, d.y)); }
void main() {
  vUv = uv; vRnd = aRnd;
  float t = uTime, sp = 0.7 + 0.6 * aRnd.x;
  vec3 sway = vec3(sin(t * 0.9 + aRnd.y * 40.0) * 0.5, sin(t * 1.3 + aRnd.w * 30.0) * 0.18, cos(t * 0.7 + aRnd.z * 20.0) * 0.4);
  vec3 at = aAt + uDrift * sp + vec3(sway.x, -t * (0.16 + 0.12 * aRnd.z) + sway.y, sway.z);
  at = mod(at, ${vec3(BOX, 1)}) + ${vec3(AIR, 2)};
  float a = t * (0.8 + aRnd.x) + aRnd.y * 6.28 + uDrift.x * 0.5, b = t * (0.6 + 0.7 * aRnd.z) + aRnd.w * 6.28;
  mat3 ry = mat3(cos(a), 0.0, -sin(a), 0.0, 1.0, 0.0, sin(a), 0.0, cos(a)), rx = mat3(1.0, 0.0, 0.0, 0.0, cos(b), sin(b), 0.0, -sin(b), cos(b));
  float leaf = step(0.62, aRnd.w), size = (0.13 + 0.09 * aRnd.y) * mix(1.0, uRush, step(0.66, aRnd.x));      // (a third of them fly only while you walk)
  vec4 c = projectionMatrix * viewMatrix * vec4(at, 1.0); vec2 s = c.xy / max(c.w, 0.01);
  size *= clear(uWords, s) * mix(1.0, clear(uHang, s), step(c.w, ${FAR.toFixed(1)})) * smoothstep(4.0, 7.0, c.w);
  vec3 p = position * vec3(mix(1.0, 0.42, leaf), mix(1.0, 1.9, leaf), 1.0) * size;
  vec4 w = modelMatrix * vec4(ry * rx * p + at, 1.0);
  vN = ry * rx * normal; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`;
export const petalFrag = /* glsl */ `${LIT}
varying vec3 vN; varying vec3 vW; varying vec4 vRnd; varying vec2 vUv;
void main() {
  vec3 V = normalize(cameraPosition - vW), N = normalize(vN); if (dot(N, V) < 0.0) N = -N;
  float leaf = step(0.62, vRnd.w), sky = 0.5 + 0.5 * dot(N, SKY), through = 0.5 + 0.5 * dot(-N, SUN);
  vec3 petal = mix(vec3(0.92, 0.42, 0.42), vec3(0.98, 0.66, 0.6), vUv.y), green = mix(vec3(0.32, 0.45, 0.08), vec3(0.62, 0.6, 0.14), vRnd.x);
  vec3 col = mix(petal, green, leaf);
  col = col * (0.6 + 0.55 * sky) + col * vec3(1.0, 0.85, 0.6) * through * 0.25;
  gl_FragColor = vec4(evening(air(col, vW), vW), 1.0);
  #include <colorspace_fragment>
}`;

// ---- the morning sun, in long soft shafts between the near strips and the far ones
export const beamVert = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
export const beamFrag = /* glsl */ `
uniform float uTime; uniform float uAt; varying vec2 vUv;
void main() {
  float e = sin(3.14159 * vUv.x), a = e * e * smoothstep(0.0, 0.22, 1.0 - vUv.y) * smoothstep(0.0, 0.75, vUv.y);
  a *= 0.72 + 0.28 * sin(uTime * 0.31 + uAt * 7.0 + vUv.x * 3.0);
  gl_FragColor = vec4(vec3(1.0, 0.86, 0.56) * a * 0.17, 1.0);
}`;

// ---- a cord of gold thread: one stretched cylinder for each straight piece
export const cordVert = /* glsl */ `
varying vec3 vN; varying vec3 vW; varying vec2 vO;
void main() {
  mat4 m = modelMatrix * instanceMatrix;
  vec4 w = m * vec4(position, 1.0); vO = vec2(uv.x, uv.y * length(m[1].xyz));
  vN = normalize(mat3(m) * normal); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`;
export const cordFrag = /* glsl */ `${LIT}
varying vec3 vN; varying vec3 vW; varying vec2 vO;
void main() {
  float ply = abs(fract(vO.x * 2.0 + vO.y * 9.0) - 0.5) * 2.0, near = 1.0 - smoothstep(0.35, 0.9, fwidth(vO.y * 9.0));
  float side = 0.5 + 0.5 * dot(normalize(vN), normalize(vec3(-0.6, 0.4, 0.7)));
  vec3 col = mix(vec3(0.42, 0.2, 0.035), vec3(0.96, 0.66, 0.23), (0.25 + 0.75 * side) * mix(0.75, smoothstep(0.0, 0.7, ply), near));
  gl_FragColor = vec4(evening(air(col, vW), vW), 1.0);
  #include <colorspace_fragment>
}`;

// ---- the parachute and its pointer: cut and folded paper. uv on the cloth: across a gore, and down from its top. Elsewhere uv.y is -1
export const chuteVert = /* glsl */ `
attribute vec3 aCol; varying vec3 vN; varying vec3 vW; varying vec3 vCol; varying vec2 vUv;
void main() {
  vCol = aCol; vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w;
}`;
export const chuteFrag = /* glsl */ `${LIT}
varying vec3 vN; varying vec3 vW; varying vec3 vCol; varying vec2 vUv;
void main() {
  vec3 N = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0); float cloth = step(-0.5, vUv.y), under = cloth * (gl_FrontFacing ? 0.0 : 1.0);
  float sky = 0.5 + 0.5 * dot(N, SKY), through = max(dot(-N, SUN), 0.0) * cloth;
  vec3 col = vCol * (0.52 + 0.56 * sky) + vCol * vec3(1.0, 0.84, 0.6) * (through * 0.34 + under * 0.12);
  float w = fwidth(vUv.x) * 1.1 + 0.018, seam = 1.0 - smoothstep(w * 0.7, w * 1.5, min(vUv.x, 1.0 - vUv.x)), hem = smoothstep(0.955, 0.975, vUv.y);
  col *= mix(1.0, 0.94 + 0.1 * vnoise(vUv * vec2(9.0, 26.0)), cloth);
  col = mix(col, vec3(0.075, 0.03, 0.018), cloth * max(seam * 0.85, hem * 0.8));
  gl_FragColor = vec4(evening(col, vW), 1.0);
  #include <colorspace_fragment>
}`;
export const tickVert = 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
export const tickFrag = 'uniform vec3 uInk; uniform float uA; void main() { gl_FragColor = vec4(uInk, uA); }';

// The materials of the scene. shade: the shadow of leaves that moves over everything (grove.js draws it)
export function createPaints(ctx, shade) {
  const made = [];
  const air = { uShade: { value: shade }, uShadeAt: { value: new Vector2() }, uWind: { value: 0 }, uDrift: { value: new Vector3() }, uRush: { value: 0 } };
  return {
    air,
    make(vertexShader, fragmentShader, uniforms = {}, more = {}) {
      const m = new ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...ctx.mats.shared, ...air, ...uniforms }, extensions: { derivatives: true }, ...more });
      made.push(m);
      return m;
    },
    dispose() { shade.dispose(); for (const m of made) m.dispose(); },
  };
}
