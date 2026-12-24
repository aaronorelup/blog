// The pond's own light and paper: every shader of the scene. One moon from behind, five lanterns near (uLampP, uLampC), and
// a haze that takes what is far away. What is solid, what is cut out, what glows, the water, the sky and what drifts.
const NOISE = /* glsl */ `
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}`;
const LIGHT = /* glsl */ `
uniform float uTime; uniform vec3 uMoon; uniform vec3 uLampP[5]; uniform vec3 uLampC[5]; uniform vec3 uHaze;
vec3 lamps(vec3 w, vec3 n, float wrap) {
  vec3 l = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    vec3 d = uLampP[i] - w; float q = dot(d, d);
    l += uLampC[i] * (max(dot(n, d) * inversesqrt(q + 0.01), 0.0) * (1.0 - wrap) + wrap) / (1.0 + q * 0.22);
  }
  return l;
}
vec3 haze(vec3 c, vec3 w) { float r = length(w.xz); return mix(c, uHaze, 0.72 * smoothstep(18.0, 62.0, r)); }`;
const GRAIN = /* glsl */ `
float fibre(vec3 w) {
  return 0.62 * vn(vec2(w.x + w.z * 0.7, w.y * 1.3 + w.z * 0.6) * 6.0) + 0.38 * vn(vec2(w.x - w.z, w.y + w.x * 0.4) * 21.0);
}`;

// ---------------------------------------------------------------- what is solid
// Rock, moss, poles, pads, bridges. Its own colour is on its corners. Moon from behind, lanterns near, and a cut edge that
// catches the light
export const SOLID = /* glsl */ `${NOISE}${LIGHT}${GRAIN}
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
    for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
      vec2 o = c + vec2(float(i), float(j)), k = o + 0.2 + 0.6 * vec2(hash(o), hash(o + 5.1)) - q; float d = dot(k, k);
      if (d < near) { near = d; best = k; }
    }
    N = normalize(N + vec3(-best.x, 0.0, -best.y) * 0.42 * step(0.2, N.y));
    base *= mix(1.12, 0.72, smoothstep(0.02, 0.6, near)) * (0.55 + 0.85 * vn(vW.xz * 1.3 + 4.0)) * (0.66 + 0.68 * vn(mod(vW.xz * 31.0, 61.0)));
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
export const STILL = /* glsl */ `
attribute vec3 color; varying vec3 vN; varying vec3 vW; varying vec3 vC; varying float vT;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * normal; vC = color; vT = 0.0;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

// A bridge. Each corner knows its place along the bridge (aP.x) and its offset from there: aP.y along, aQ.x up, aQ.y across.
// uGrow 0..1 is how much is laid. What is not laid yet is wound up in a roll that sits on the end of the laid part.
export const SPAN = /* glsl */ `
attribute vec3 color; attribute vec4 aP; attribute vec3 aQ;
uniform vec3 uA; uniform vec3 uB; uniform vec3 uForm;
uniform float uGrow; uniform float uIn; uniform float uBreak; uniform float uSink; uniform float uTime;
varying vec3 vN; varying vec3 vW; varying vec3 vC; varying float vT;
vec3 spine(float t) {
  vec3 d = uB - uA; vec2 s = normalize(vec2(-d.z, d.x)); float k = sin(3.14159265 * clamp(t, 0.0, 1.0));
  vec3 p = mix(uA, uB, t); p.xz += s * uForm.x * k; p.y += uForm.y * pow(max(k, 0.0), 1.35); return p;
}
void frame(float t, out vec3 P, out vec3 T, out vec3 N, out vec3 B) {
  P = spine(t); T = normalize(spine(min(t + 0.012, 1.0)) - spine(max(t - 0.012, 0.0)));
  B = normalize(cross(T, vec3(0.0, 1.0, 0.0))); N = cross(B, T);
}
void main() {
  float t = aP.x, kind = aP.z, rnd = aP.w, F = min(uGrow, 1.0), L = uForm.z, up = aQ.x, rise = 1.0;
  vec3 P, T, N, B;
  if (t <= F || uGrow >= 1.0) {
    frame(t, P, T, N, B);
    if (kind > 0.5 && uGrow < 1.3) { float k = clamp((uGrow - t) / 0.2, 0.0, 1.0); rise = 1.0 - pow(1.0 - k, 3.0) + 0.14 * sin(k * 3.14159); }
  } else {
    vec3 T0, N0; frame(F, P, T0, N0, B);
    float th = 0.17, d = (t - F) * L, r0 = sqrt((1.0 - F) * L * th / 3.14159 + 0.03);
    float r = sqrt(max(r0 * r0 - d * th / 3.14159, 0.004)), a = (r0 - r) * 6.28318 / th;
    P = P + N0 * r0 + r * (sin(a) * T0 - cos(a) * N0); T = cos(a) * T0 + sin(a) * N0; N = -sin(a) * T0 + cos(a) * N0;
    rise = 0.03;
  }
  if (kind > 0.5) up *= rise;
  vec3 U = kind > 0.5 ? normalize(mix(N, vec3(0.0, 1.0, 0.0), 0.85 * min(rise, 1.0))) : N;
  float side = aQ.y, along = aP.y;
  if (uBreak >= 0.0) {
    // the broken one: its middle gives way, falls and floats. The ends that are left sag toward the gap
    float hurt = smoothstep(0.0, 0.35, uBreak);
    if (aQ.z > 0.0) {
      float q = max(uBreak - (aQ.z - 1.0) * 0.55, 0.0), h = P.y - 0.05, tl = sqrt(max(h, 0.01) / 4.2);
      float k = clamp(q / tl, 0.0, 1.0), land = smoothstep(0.82, 1.0, k);
      float a = (rnd - 0.5) * 3.2 * smoothstep(0.0, 1.0, k), b = sin(k * 3.14159) * (rnd - 0.35) * 2.2, later = clamp(q - tl, 0.0, 6.0);
      P.y = max(P.y - 4.2 * q * q, 0.045 + 0.02 * sin(uTime * 1.3 + rnd * 20.0));
      P.xz += B.xz * (rnd - 0.5) * (0.9 * k + 0.12 * later) + T.xz * (fract(rnd * 7.3) - 0.5) * (0.5 * k + 0.08 * later);
      vec3 flatT = normalize(vec3(T.x, T.y * (1.0 - land), T.z)), T1 = flatT * cos(a) + B * sin(a);
      vec3 B1 = B * cos(a) - flatT * sin(a), N1 = normalize(cross(B1, T1));
      T = normalize(T1 * cos(b) + N1 * sin(b)); N = normalize(N1 * cos(b) - T1 * sin(b)); B = B1; U = N;
      up *= 1.0 - 0.93 * land; side *= 1.0 - 0.25 * land * step(0.5, kind);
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

// ---------------------------------------------------------------- what is cut out, and what glows
// The figures, the lotus, the reeds, the painted shore. uKey cuts a thing out of the night sky it was painted on
export const CUTV = /* glsl */ `
varying vec2 vUv; varying vec3 vW;
void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const CUTF = /* glsl */ `${NOISE}${LIGHT}
uniform sampler2D uMap; uniform vec4 uCrop; uniform vec3 uTint;
uniform float uKey; uniform float uOpacity; uniform float uLit; uniform float uSoft; uniform float uGlow; uniform float uFoot;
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
export const HALOF = /* glsl */ `
uniform vec3 uColor; uniform float uAmt; varying vec2 vUv; varying vec3 vW;
void main() {
  float d = length(vUv - 0.5) * 2.0, a = max(1.0 - d, 0.0);
  a = (a * a * a * 0.8 + pow(a, 9.0) * 0.6) * smoothstep(0.0, 0.6, vW.y);
  gl_FragColor = vec4(uColor * uAmt * a, 1.0);
  #include <colorspace_fragment>
}`;
// paper lanterns, lit from inside: ribs around them, a dark cap and foot
export const LAMPV = /* glsl */ `
attribute vec3 color; attribute float aId; attribute vec4 aHang; uniform float uTime;
varying vec3 vN; varying vec3 vW; varying vec3 vC; varying float vId; varying vec3 vL;
void main() {
  vec3 p = position; vL = p - aHang.xyz; float s = sin(uTime * 0.8 + aId * 1.7) * 0.05 * aHang.w;
  p.x += -vL.y * s; p.z += -vL.y * s * 0.6; vId = aId; vC = color; vW = p; vN = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
export const LAMPF = /* glsl */ `${NOISE}
uniform float uTime; uniform float uOn[5]; varying vec3 vN; varying vec3 vW; varying vec3 vC; varying float vId; varying vec3 vL;
void main() {
  int id = int(vId + 0.5); float on = id == 0 ? uOn[0] : id == 1 ? uOn[1] : id == 2 ? uOn[2] : id == 3 ? uOn[3] : uOn[4];
  vec3 V = normalize(cameraPosition - vW); float f = max(dot(normalize(vN), V), 0.0);
  float y = vL.y + 0.62, rib = smoothstep(0.0, 0.22, abs(fract(y * 11.0) - 0.5) * 2.0);
  vec3 c = vC;
  if (id == 2) {
    // Gemini's has the four colours around it
    float a = atan(vL.z, vL.x) / 6.28318 + 0.5; a = fract(a + 0.1) * 4.0;
    vec3 y4 = vec3(0.96, 0.56, 0.02), r4 = vec3(0.80, 0.07, 0.05), b4 = vec3(0.06, 0.26, 0.95), g4 = vec3(0.04, 0.44, 0.13);
    c = a < 1.0 ? y4 : a < 2.0 ? r4 : a < 3.0 ? b4 : g4;
  }
  if (id == 4) c = mix(vec3(0.012), c, 1.0 - rib * 0.93);
  vec3 col = c * (0.35 + 0.95 * f) * (id == 4 ? 1.0 : 0.72 + 0.28 * rib);
  col += id == 4 ? vec3(0.0) : mix(c, vec3(1.0, 0.86, 0.6), 0.55) * pow(f, 5.0) * 0.55;
  col *= 0.9 + 0.12 * vn(vL.xy * 9.0) + 0.04 * sin(uTime * 2.1 + vId * 2.0);
  gl_FragColor = vec4(col * mix(0.10, 1.0, on) * 1.15, 1.0);
  #include <colorspace_fragment>
}`;

// ---------------------------------------------------------------- the pond itself
export const WATERV = /* glsl */ `
uniform mat4 uMat; varying vec3 vW; varying vec4 vR;
void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vR = uMat * w; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const WATERF = /* glsl */ `${NOISE}${LIGHT}
uniform sampler2D uRefl; uniform vec3 uStone[5]; uniform vec4 uRing[8]; uniform vec3 uCalm; uniform float uMist;
varying vec3 vW; varying vec4 vR;
float hgt(vec2 p, float t) {
  return vn(vec2(p.x * 0.42 + t * 0.22, p.y * 1.25 - t * 0.3)) * 0.62 + vn(vec2(p.x * 1.1 - t * 0.35, p.y * 3.1 + t * 0.4)) * 0.26;
}
void main() {
  vec2 P = vW.xz; float t = uTime, far = length(cameraPosition - vW), e = 0.05 + far * 0.004;
  float h0 = hgt(P, t); vec2 n = vec2(hgt(P + vec2(e, 0.0), t) - h0, hgt(P + vec2(0.0, e), t) - h0) / e;
  n *= 0.16 * (1.0 - 0.55 * smoothstep(20.0, 60.0, far));
  // the water lies still wherever the eye finds what stands at uCalm in it, from any height and distance
  vec2 g0 = uCalm.xy - cameraPosition.xz, q0 = P - cameraPosition.xz; float D = length(g0), al = max(dot(q0, g0) / D, 0.1);
  vec2 off = vec2((q0.x * g0.y - q0.y * g0.x) / al, cameraPosition.y * (D - al) / al - 2.1);
  float calm = 1.0 - 0.88 * uCalm.z * (1.0 - smoothstep(1.7, 4.4, length(off)));
  n *= calm;
  // every stone has slow rings around it, and stands in its own shade
  float edge = 9.0;
  for (int i = 0; i < 5; i++) {
    vec2 d = P - uStone[i].xy; float r = length(d), q = r - uStone[i].z * (1.0 + 0.035 * sin(atan(d.y, d.x) * 5.0 + float(i)));
    if (q < edge) edge = q;
    if (q > -0.2 && q < 4.0) n += (d / r) * sin(q * 5.2 - t * 1.5) * exp(-max(q, 0.0) * 1.05) * 0.055 * calm;
  }
  // rings from a touch or a splash
  float crest = 0.0;
  for (int i = 0; i < 8; i++) {
    vec4 g = uRing[i]; if (g.w <= 0.0) continue;
    float a = t - g.z; if (a < 0.0 || a > 4.0) continue;
    vec2 d = P - g.xy; float r = length(d) + 0.001, q = (r - a * 1.55) * 2.6, k = exp(-q * q) * exp(-a * 0.95) * g.w;
    n += (d / r) * k * sin(q * 2.2 + 0.6) * 0.34; crest += k;
  }
  vec3 N = normalize(vec3(-n.x, 1.0, -n.y)), V = normalize(cameraPosition - vW);
  float F = 0.30 + 0.70 * pow(1.0 - max(dot(N, V), 0.0), 2.6);
  F = mix(F, min(1.0, F * 1.7 + 0.12), min(1.0, max(1.0 - calm, 0.0) * 1.35));
  vec2 uv = vR.xy / vR.w, push = vec2(n.x * 0.10, n.y * 0.24) * (0.35 + 9.0 / (9.0 + far)); push.y = -abs(push.y) * 0.4 + push.y * 0.6;
  float smear = 0.0045 * calm;
  vec3 r = texture2D(uRefl, uv + push).rgb * 0.44;
  r += texture2D(uRefl, uv + push * 1.35 + vec2(0.0, smear)).rgb * 0.28 + texture2D(uRefl, uv + push * 0.7 - vec2(0.0, smear)).rgb * 0.28;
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
  float m = vn(P * vec2(0.055, 0.13) + vec2(t * 0.03, 0.0)) * 0.65 + vn(P * vec2(0.15, 0.32) - vec2(t * 0.045, 0.0)) * 0.35;
  float away = smoothstep(9.0, 40.0, length(P - vec2(1.0, 0.0)));
  col = mix(col, uHaze, clamp((smoothstep(0.42, 0.85, m) * 0.36 + 0.5 * away * away) * uMist * smoothstep(-0.2, 2.5, edge), 0.0, 0.92));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (hash(gl_FragCoord.xy) - 0.5) / 255.0 * 1.6;
}`;

// ---------------------------------------------------------------- the night around it
export const SKYF = /* glsl */ `${NOISE}
uniform float uTime; uniform vec3 uHaze; uniform vec3 uMoon; varying vec3 vW;
void main() {
  vec3 d = normalize(vW); float up = max(d.y, 0.0);
  vec3 c = mix(uHaze * 1.05, vec3(0.0048, 0.0125, 0.042), smoothstep(0.0, 0.34, up)); c = mix(c, vec3(0.0022, 0.0048, 0.02), smoothstep(0.3, 0.9, up));
  c += vec3(0.10, 0.085, 0.06) * pow(max(dot(d, uMoon), 0.0), 26.0) * 0.55;
  c *= 0.94 + 0.12 * vn(vec2(atan(d.x, -d.z) * 90.0, d.y * 160.0));
  vec2 g = vec2(atan(d.x, -d.z) * 34.0, d.y * 40.0), i = floor(g), f = fract(g) - 0.5; float h = hash(i), s = hash(i + 7.3);
  vec2 o = (vec2(hash(i + 1.7), hash(i + 4.1)) - 0.5) * 0.7; float r = length(f - o);
  float twinkle = 0.55 + 0.45 * sin(uTime * (0.6 + s) + h * 60.0);
  c += vec3(0.95, 0.9, 0.78) * step(0.80, h) * (1.0 - smoothstep(0.0, 0.055 * (0.5 + s), r)) * twinkle * smoothstep(0.05, 0.2, up) * 0.85;
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (hash(gl_FragCoord.xy) - 0.5) / 255.0 * 1.6;
}`;
// the moon with its clouds: the light of the picture over its own sky
export const MOONF = /* glsl */ `
uniform sampler2D uMap; uniform vec4 uCrop; varying vec2 vUv;
void main() {
  vec3 t = max(texture2D(uMap, uCrop.xy + vUv * uCrop.zw).rgb - vec3(0.0024, 0.0085, 0.031), 0.0);
  vec2 e = smoothstep(vec2(0.0), vec2(0.12), vUv) * smoothstep(vec2(0.0), vec2(0.12), 1.0 - vUv);
  gl_FragColor = vec4(t * e.x * e.y * 1.1, 1.0);
  #include <colorspace_fragment>
}`;
// the hills as cut paper
export const HILLV = /* glsl */ `
attribute vec3 color; varying vec3 vC; varying vec3 vW; varying float vT; varying vec3 vN;
void main() { vC = color; vW = position; vT = uv.y; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;
export const HILLF = /* glsl */ `${NOISE}
uniform vec3 uHaze; varying vec3 vC; varying vec3 vW; varying float vT; varying vec3 vN;
void main() {
  float g = vn(vW.xy * vec2(1.3, 1.6)) * 0.5 + vn(vW.xy * 6.0) * 0.5; vec3 c = vC * (0.86 + 0.28 * g);
  c = mix(uHaze, c, smoothstep(-0.5, vN.x, vW.y)); c += vec3(0.05, 0.07, 0.12) * (1.0 - smoothstep(0.0, 0.5, vT)) * 0.35; gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;
export const MISTF = /* glsl */ `${NOISE}
uniform float uTime; uniform vec3 uHaze; uniform float uAmt; uniform float uSeed; varying vec2 vUv; varying vec3 vW;
void main() {
  float m = vn(vec2(vUv.x * 7.0 + uSeed - uTime * 0.035, vUv.y * 2.2)) * 0.6 + vn(vec2(vUv.x * 17.0 + uSeed * 3.0 - uTime * 0.06, vUv.y * 4.5)) * 0.4;
  float a = smoothstep(0.18, 0.8, m) * smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.3, 1.0, vUv.y));
  a *= smoothstep(0.0, 0.2, vUv.x) * smoothstep(0.0, 0.2, 1.0 - vUv.x);
  gl_FragColor = vec4(uHaze * 1.25, a * uAmt);
  #include <colorspace_fragment>
}`;

// ---------------------------------------------------------------- what drifts
// uClear: the part of the window where words stand (left, top, right, bottom). Nothing small drifts across it
const CLEAR = /* glsl */ `
uniform vec4 uClear;
float offWords(vec4 p) {
  vec2 q = vec2(0.5 + 0.5 * p.x / p.w, 0.5 - 0.5 * p.y / p.w);
  vec2 a = smoothstep(uClear.xy - 0.03, uClear.xy, q) * (1.0 - smoothstep(uClear.zw, uClear.zw + 0.03, q)); return 1.0 - a.x * a.y;
}`;
// fireflies
export const FLYV = /* glsl */ `${CLEAR}
attribute float aPh; uniform float uTime; uniform float uPx; varying float vA;
void main() {
  vec3 p = position; p.x += sin(uTime * 0.21 + aPh * 3.0) * 1.3 + sin(uTime * 0.53 + aPh) * 0.4;
  p.y += sin(uTime * 0.34 + aPh * 2.0) * 0.45; p.z += cos(uTime * 0.18 + aPh * 5.0) * 1.2;
  vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
  vA = pow(0.5 + 0.5 * sin(uTime * (0.7 + fract(aPh) * 0.9) + aPh * 9.0), 3.0) * offWords(gl_Position);
  gl_PointSize = uPx * (0.7 + fract(aPh * 7.0) * 0.6) / max(-mv.z, 0.5);
}`;
export const FLYF = /* glsl */ `
varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0, a = max(1.0 - d, 0.0);
  gl_FragColor = vec4(vec3(1.0, 0.78, 0.26) * (a * a * 0.55 + pow(a, 8.0) * 1.6) * vA, 1.0);
  #include <colorspace_fragment>
}`;
// cherry petals: each falls, turning, then lies on the water a while and drifts. uFig: the figures (middle, and how far around
// it). A petal fades wherever it is seen near one, before it or behind it: the cut-outs leave no depth, so it would cross a face
export const PETALV = /* glsl */ `${CLEAR}
attribute vec2 aAt; attribute vec2 aPh; uniform float uTime; uniform vec4 uFig[6]; varying vec3 vW; varying float vA; varying vec2 vUv;
void main() {
  float span = 34.0, a = mod(uTime + aPh.x * span, span), top = 7.0, fall = 13.0, k = clamp(a / fall, 0.0, 1.0), air = 1.0 - smoothstep(0.96, 1.0, k);
  vec3 c = vec3(aAt.x + sin(a * 0.9 + aPh.y) * 0.5 * air + 0.05 * a, mix(0.022, top * (1.0 - k) + 0.05, air), aAt.y + cos(a * 0.7 + aPh.y * 2.0) * 0.35 * air + 0.03 * a);
  float y = aPh.y * 3.0 + a * 0.12 + air * a * 0.7, tip = air * (0.9 + 0.5 * sin(a * 1.9 + aPh.y)), cy = cos(y), sy = sin(y), cx = cos(tip), sx = sin(tip);
  vec3 q = vec3(position.x, 0.0, position.z); q = vec3(q.x, -q.z * sx, q.z * cx); q = vec3(q.x * cy + q.z * sy, q.y, -q.x * sy + q.z * cy);
  vW = c + q; vUv = position.xz / 0.15;
  vA = smoothstep(0.0, 1.5, a) * (1.0 - smoothstep(span - 3.0, span, a)) * smoothstep(7.0, 9.0, distance(vW, cameraPosition));
  vec3 ray = normalize(c - cameraPosition);
  for (int i = 0; i < 6; i++) { float r = uFig[i].w; if (r > 0.01) vA *= smoothstep(r, r + 0.3, length(cross(ray, uFig[i].xyz - cameraPosition))); }
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); vA *= offWords(gl_Position);
}`;
export const PETALF = /* glsl */ `${NOISE}${LIGHT}
varying float vA; varying vec2 vUv; varying vec3 vW;
void main() {
  vec2 p = vUv; float r = length(p * vec2(1.35, 1.0)) - 0.86 + 0.22 * (1.0 - smoothstep(0.0, 0.35, abs(p.x))) * step(0.4, p.y);
  if (r > 0.0 || vA < 0.02) discard;
  vec3 c = mix(vec3(0.90, 0.46, 0.50), vec3(0.74, 0.17, 0.25), 1.0 - smoothstep(-0.9, 0.2, p.y));
  gl_FragColor = vec4(haze(c * (vec3(0.50, 0.50, 0.58) + lamps(vW, vec3(0.0, 1.0, 0.0), 0.7) * 0.7), vW), vA);
  #include <colorspace_fragment>
}`;
