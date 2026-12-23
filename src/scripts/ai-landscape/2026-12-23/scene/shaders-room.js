// The GLSL of the room itself: its floor (tatami, boards, water, moss), the paper sky behind it and the painted walls.
// The things that stand in it: shaders.js. materials.js owns the uniforms these read.
import { COMMON } from './shaders.js';

// The studio floor. Each caster throws a coloured shadow along the lamp direction, softer the further it falls,
// in one piece (stripes there read as a second hatch), and is mirrored faintly in the polish, in one piece too.
export const groundFrag = /* glsl */ `${COMMON}
#define N_T 8
uniform vec3 uNear; uniform vec3 uFar; uniform vec3 uInkColor; uniform vec3 uLight; uniform vec3 uWorld;
uniform sampler2D uInk; uniform vec4 uInkRect; uniform float uInkAmt; uniform float uFloorH; uniform float uHalf;
uniform vec2 uTPos[N_T]; uniform vec3 uTCol[N_T]; uniform float uTH[N_T]; uniform float uTGap[N_T];
uniform float uTAmt[N_T]; uniform float uTIn[N_T];
uniform float uMats; uniform float uKind; uniform vec3 uEdgeCol; uniform float uGloss;      // tatami: how much of it shows, its cloth edges. How well the floor mirrors
varying vec3 vW;
void main() {
  vec2 P = vW.xz;
  vec2 ib = irisAt();
  float dist = length(P - cameraPosition.xz * 0.15);
  vec3 base = mix(mix(uNear, uFar, smoothstep(4.0, 34.0, dist)), uWorld, ib.x), pane = vec3(0.0), hearth = vec3(0.0); float deep = 1.0;
  if (uMats > 0.0 && uKind > 0.5 && uKind < 1.5) {
    // boards laid across the room, each its own shade, with a dark line between them and grain along them
    float wide = 1.7, r = P.y / wide + 0.3, id = floor(r), f = abs(fract(r) - 0.5) * wide, joint = P.x / 13.0 + fract(sin(id * 91.7) * 437.5);
    float tone = fract(sin(id * 41.3 + floor(joint) * 17.7) * 4375.85), w = fwidth(P.y) + 0.004, wx = fwidth(P.x) + 0.004;
    float grain = vnoise(vec2(P.x * 0.55 + id * 7.0, P.y * 9.0)) * 0.6 + vnoise(vec2(P.x * 2.1 + id * 3.0, P.y * 26.0)) * 0.4 * (1.0 - smoothstep(0.02, 0.09, w));
    vec3 wood = base * (0.86 + 0.2 * tone + 0.22 * (grain - 0.5));
    wood *= 1.0 - 0.55 * smoothstep(wide * 0.5 - 0.03 - w, wide * 0.5 - 0.03 + w * 0.5, f);
    wood *= 1.0 - 0.4 * (1.0 - smoothstep(0.012, 0.012 + wx, abs(fract(joint) - 0.5) < 0.499 ? min(fract(joint), 1.0 - fract(joint)) * 13.0 : 0.0));
    base = mix(base, wood, uMats * (1.0 - ib.x));
  } else if (uMats > 0.0 && uKind > 1.5 && uKind < 2.5) {
    // still water: long soft ripples that catch the sky, and the light on the bank
    float t = uTime * 0.12, a1 = vnoise(vec2(P.x * 0.16 + t, P.y * 1.1 - t * 1.6)), b1 = vnoise(vec2(P.x * 0.34 - t * 0.8, P.y * 2.6 + t));
    float fine = 1.0 - smoothstep(0.1, 0.5, fwidth(P.y) * 2.6), line = smoothstep(0.62, 0.86, a1 * 0.6 + b1 * 0.5 * fine + 0.12 * (1.0 - fine));
    vec3 water = base * (0.82 + 0.35 * a1) + vec3(0.05, 0.075, 0.13) * line;
    base = mix(base, water, uMats * (1.0 - ib.x));
  } else if (uMats > 0.0 && uKind > 2.5) {
    // moss and sand
    float a1 = vnoise(P * 0.35), b1 = vnoise(P * 1.7), c1 = vnoise(P * 9.0) * (1.0 - smoothstep(0.03, 0.12, fwidth(P.y)));
    vec3 moss = mix(base, uEdgeCol, smoothstep(0.45, 0.72, a1 * 0.7 + b1 * 0.35)) * (0.93 + 0.1 * b1 + 0.1 * c1);
    base = mix(base, moss, uMats * (1.0 - ib.x));
  } else if (uMats > 0.0) {
    // tatami, laid in pairs: a fine weave across each mat, its own shade of straw, and a cloth edge along both long sides
    vec2 size = vec2(7.2, 14.4), q = P / size + vec2(0.5, 0.42), id = floor(q), f = (fract(q) - 0.5) * size;
    float tone = fract(sin(dot(id, vec2(41.3, 289.1))) * 4375.85);
    float aw = fwidth(P.y * 9.0), weave = 0.5 + 0.5 * sin(P.y * 9.0 * 6.2832);
    float fine = 1.0 - smoothstep(0.25, 0.6, aw);
    float far = vnoise(vec2(P.x * 1.3, P.y * 7.0)) * 0.6 + vnoise(P * 0.45) * 0.4;
    vec3 straw = base * (0.955 + 0.06 * tone + 0.05 * (far - 0.5)) * (1.0 - 0.075 * weave * fine);
    float ex = size.x * 0.5 - abs(f.x), ez = size.y * 0.5 - abs(f.y), wx = fwidth(P.x) + 0.004, wz = fwidth(P.y) + 0.004;
    float cloth = 1.0 - smoothstep(0.13 - wx, 0.13 + wx, ex);
    float seam = 1.0 - smoothstep(0.015, 0.015 + wz * 1.5, ez);
    straw = mix(straw, uEdgeCol * (0.93 + 0.14 * step(0.5, fract(P.y * 4.0)) * fine), cloth * 0.86);
    straw *= 1.0 - 0.3 * seam * (1.0 - cloth);
    base = mix(base, straw, uMats * (1.0 - ib.x));
    // by night the paper screens at both sides lay their lit panes across the mats, and the middle of the room goes blue
    vec2 c = vec2(P.x, 19.0 - P.y); float r = length(c), a = abs(atan(c.x, c.y)) - 0.5;
    vec2 g = abs(fract(vec2(a / 0.0483, (40.0 - r) / 2.6)) - 0.5);
    float soft = 0.03 + 0.012 * (40.0 - r), lattice = (1.0 - smoothstep(0.44 - soft, 0.46 + soft * 0.4, g.x)) * (1.0 - smoothstep(0.45 - soft, 0.47 + soft * 0.4, g.y));
    pane = vec3(1.0, 0.56, 0.22) * lattice * smoothstep(-0.02, 0.1, a) * smoothstep(19.0, 39.0, r) * step(r, 40.5) * 0.95 * uMats;
    deep = mix(1.0, mix(0.2, 1.0, smoothstep(24.0, 39.5, r)), uMats);
  }
  vec3 lit = vec3(1.0);
  vec2 S = -uLight.xz / max(uLight.y, 0.1);
  vec3 Vd = normalize(vW - cameraPosition);
  vec3 Rr = reflect(Vd, vec3(0.0, 1.0, 0.0));
  float F = (0.05 + 0.5 * pow(1.0 - clamp(Rr.y, 0.0, 1.0), 4.0)) * mix(uGloss, 1.0, ib.x);
  vec3 refl = vec3(0.0); float reflA = 0.0;
  for (int i = 0; i < N_T; i++) {
    float amt = uTAmt[i] * mix(1.0, uTIn[i], ib.x);
    if (amt < 0.004) continue;
    vec2 T = uTPos[i];
    vec2 Sv = S * uTH[i];
    float t = clamp(dot(P - T, Sv) / max(dot(Sv, Sv), 1e-4), 0.0, 1.0);
    float d = length(P - (T + Sv * t));
    float pen = mix(0.1, 0.9, t);
    float I = 1.0 - smoothstep(uHalf - pen * 0.4, uHalf + pen, d);
    float cell = uFloorH + uTGap[i];
    float gapVis = smoothstep(0.05, 0.2, uTGap[i]);
    I *= mix(1.0, uFloorH / cell, gapVis) * amt * (1.0 - t * 0.4);       // a stack pulled apart lets light through: a paler shadow, never a striped one
    lit *= mix(vec3(1.0), uTCol[i] * 0.9 + 0.06, I * 0.86);
    lit *= 1.0 - (1.0 - smoothstep(uHalf * 0.7, uHalf * 1.9, length(P - T))) * 0.14 * amt;
    if (deep < 1.0) { vec2 e = P - T; float q = 1.0 / (1.0 + dot(e, e) / (uHalf * uHalf * 6.0)); hearth += (uTCol[i] * 0.5 + vec3(0.62, 0.36, 0.14)) * amt * (1.0 - deep) * 1.9 * q * q; }      // a stack of lit glass warms the mats around it
    // a polished floor: mirror the view ray and see whether it meets this caster
    vec2 o = P - T;
    float tb = -dot(o, Rr.xz) / max(dot(Rr.xz, Rr.xz), 1e-5);
    float hy = Rr.y * tb;
    float m = (1.0 - smoothstep(uHalf * 0.72, uHalf * 1.08, length(o + Rr.xz * tb))) * step(0.0, tb) * (1.0 - smoothstep(uTH[i] * 0.55, uTH[i], hy));
    m *= mix(1.0, uFloorH / cell, gapVis);
    refl += (uTCol[i] * 0.85 + 0.1) * m * amt;
    reflA += m * amt;
  }
  vec3 day = base * lit;
  day = mix(day, refl / max(reflA, 1e-3), clamp(reflA, 0.0, 1.0) * F);
  vec2 uv = (P - uInkRect.xy) / uInkRect.zw;
  float ink = 0.0;
  if (uInkAmt > 0.0 && uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) ink = texture2D(uInk, uv, -0.8).r * (1.0 - ib.x);
  day = mix(day, uInkColor * (lit * 0.6 + 0.4), ink * uInkAmt);
  float n = darkAt(vW);
  vec3 night = vec3(0.0030, 0.0036, 0.0050) + glowAt(vW) * (base * 0.75 + 0.05) + refl * F * 0.4 * (0.2 + dot(glowAt(vW), vec3(0.4)));
  float nh = nightAt() * (1.0 - n);
  if (nh > 0.0) { vec3 g = glowAt(vW), d = mix(base, day, 0.45); day = mix(day, mix(vec3(dot(d, vec3(0.3, 0.55, 0.15))), d, smoothstep(0.2, 1.0, deep) * 0.7 + 0.3) * MOON * 1.5 * deep + d * (g * mix(0.2, 1.15, deep) + pane + hearth) + refl * F * (0.3 + dot(g, vec3(0.35))), nh); }
  vec3 col = mix(day, night, n) + uIrisTint * ib.y * 1.5;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
  // a grain of noise so the long studio gradient never bands
  gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0 * 1.6;
}`;

// The cyclorama: the paper wall the ground curves up into, with 3 percent grain.
export const cycFrag = /* glsl */ `${COMMON}
uniform vec3 uFar; uniform vec3 uTop; uniform vec3 uWorld;
varying vec3 vW;
void main() {
  vec2 ib = irisAt();
  vec3 col = mix(mix(uFar, uTop, smoothstep(0.0, 26.0, vW.y)), uWorld * 0.985, ib.x);
  col *= 1.0 + (ign(gl_FragCoord.xy) - 0.5) * 0.03;
  float n = darkAt(vW);
  col = mix(col, vec3(0.0030, 0.0036, 0.0050) + glowAt(vW) * col * 0.5, n);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

// A house picture in its two lights: the same paper set by day and by lamplight, faded one into the other. Its foot melts
// into the floor, a lantern breathes a little at night, and light falls in from the side it is told to (uLit).
export const plateFrag = /* glsl */ `${COMMON}
uniform sampler2D uDay; uniform sampler2D uDusk; uniform float uMix; uniform float uShow; uniform vec3 uFloor; uniform vec2 uFootY; uniform float uGain; uniform vec4 uCrop;
varying vec3 vW; varying vec2 vUv;
void main() {
  float keep = (1.0 - irisAt().x) * uShow;
  if (keep < ign(gl_FragCoord.xy) * 0.98 + 0.01) discard;
  vec2 uv = uCrop.xy + vUv * uCrop.zw;
  vec3 day = texture2D(uDay, uv).rgb, night = texture2D(uDusk, uv).rgb;
  float glow = dot(night, vec3(0.4, 0.4, 0.2));
  night *= 1.0 + smoothstep(0.18, 0.7, glow) * (0.14 + 0.05 * sin(uTime * 1.7 + vUv.x * 9.0) + 0.03 * sin(uTime * 4.1 + vUv.x * 23.0));
  float m = smoothstep(0.0, 1.0, clamp(uMix * 1.5 - 0.25 + 0.25 * vnoise(vUv * 5.0) - 0.5 * (1.0 - uMix) * (1.0 - vUv.y), 0.0, 1.0));
  vec3 col = mix(day, night, m) * uGain;
  float sink = smoothstep(uFootY.x, uFootY.y, vW.y);
  if (sink < 1.0) col = mix(floorLit(uFloor, vW, uNight), col, sink);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;
