// The tiles of the four things, drawn in one go for each thing. A tile rests in its picture (aMode.x 0), flies to a stack
// that takes it and stays there (1), knocks on one that does not and falls on the mat (2), or rides on the string (3).
import { COMMON } from '../../scene/shaders.js';

// seconds a tile is in the air, and over which the tiles of one thing leave
export const FLY = 1.2, SPREAD = 0.6;

// aCell: its part of the picture (left, bottom, width, height). aFrom: where in the picture, and its size. aTo: where on the
// stack, which stack, its scale there. aRnd: when it leaves, and three rolls of the dice. aMode: what it does, then its
// phase on the string, or how much lower than the others it flies
export const tileVert = /* glsl */ `
attribute vec4 aCell; attribute vec4 aFrom; attribute vec4 aTo; attribute vec4 aRnd; attribute vec2 aMode;
uniform float uTime; uniform vec3 uAt; uniform float uSize; uniform float uTurn; uniform float uCut; uniform float uHover;
uniform float uAge; uniform float uStream; uniform float uLit; uniform float uTx[5];
uniform float uFace; uniform float uKeep; uniform float uLow;
varying vec3 vW; varying vec2 vUv; varying vec2 vTile; varying vec3 vN;
varying float vFront; varying float vGlow; varying float vCut;
vec3 bez(vec3 a, vec3 b, vec3 c, float t) { float s = 1.0 - t; return a * s * s + b * 2.0 * s * t + c * t * t; }
void main() {
  vec3 R0 = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 U0 = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float ct = cos(uTurn), st = sin(uTurn);
  vec3 r0 = R0 * ct + U0 * st, u0 = U0 * ct - R0 * st, f0 = cross(r0, u0);
  float open = 1.0 + 0.075 * uCut + 0.13 * uHover;
  vec3 A = uAt + (r0 * aFrom.x + u0 * aFrom.y) * open * uSize;
  vec3 B = vec3(uTx[int(aTo.z + 0.5)] + aTo.x, aTo.y, uFace);
  // down and forward out of the picture, then along the row and into the glass from the front
  vec3 C = vec3(mix(A.x, B.x, 0.08 - 0.09 * aMode.y + 0.2 * aRnd.y), uLow - aMode.y + 1.1 * aRnd.y, uFace + 2.6 + 2.0 * aRnd.w);
  vec3 p = A, R = r0, U = u0; float size = uSize, e = 0.0, spin = 0.0; vGlow = 0.0; vCut = uCut;
  if (aMode.x < 0.5) {
    p += f0 * (0.05 * sin(uTime * 1.2 + aRnd.w * 40.0) * uCut + uHover * 0.22 * (aRnd.y - 0.3));
    vGlow = 0.16 + 0.2 * uHover;
  } else if (aMode.x < 2.5) {
    float s = (uAge - aRnd.x) / ${FLY.toFixed(2)}, t = clamp(s, 0.0, 1.0);
    e = t * t * (3.0 - 2.0 * t); vCut = 1.0;
    p = bez(A, C, B, e); size = mix(uSize, aTo.w, smoothstep(0.15, 1.0, t)) * step(0.001, s);
    spin = aRnd.z * 6.28318 * e;
    vGlow = 0.26 * sin(3.1416 * t) + 0.42 * smoothstep(0.7, 1.0, t) + uLit * 0.75 * step(1.0, t);
    if (aMode.x > 1.5 && s > 1.0) {
      // this stack does not take it: it knocks on the glass, falls and is gone (each lies at a height of its own: two at the same one flicker)
      float q = (s - 1.0) * ${FLY.toFixed(2)}, v = 1.5 + 1.2 * aRnd.w, h = max(B.y - 0.04, 0.0);
      float land = (v + sqrt(v * v + 19.0 * h)) / 9.5;
      float w = min(q, land), after = max(q - land, 0.0);
      p = B + vec3((aRnd.y - 0.5) * 1.7 * (w + 0.25 * (1.0 - exp(-after * 3.0))), 0.0,
        (0.5 + 1.5 * aRnd.w) * (w + 0.3 * (1.0 - exp(-after * 3.0))));
      p.y = after > 0.0 ? 0.05 + 0.02 * fract(aRnd.y * 91.7) + 0.2 * abs(sin(after * 7.0)) * exp(-after * 4.0) : B.y + v * w - 4.75 * w * w;
      spin = aRnd.z * 5.0 * w; float lie = smoothstep(land * 0.6, land, q);
      U = normalize(mix(vec3(0.0, 1.0, 0.0), vec3(0.25, 0.0, -1.0), lie)); spin *= 1.0 - lie; vGlow = 0.2; e = 1.0;
      size *= mix(1.0 - smoothstep(land + 0.7, land + 1.2, q), 1.0, step(0.6, fract(aRnd.y * 7.31)));      // a few of them stay there
    }
    if (aMode.x > 1.5 && s > 1.0) { R = normalize(vec3(1.0, 0.0, 0.3 * (aRnd.y - 0.5))); }
    else { R = normalize(mix(r0, vec3(1.0, 0.0, 0.0), e)); U = normalize(mix(u0, vec3(0.0, 1.0, 0.0), e)); }
    size *= uKeep;
  } else {
    // afterwards: a string of pieces, evenly spaced, from the thing to everyone who takes it
    float t = fract(uTime * 0.13 + aMode.y); e = t;
    A.y -= 1.35; C = vec3(mix(A.x, B.x, 0.2), uLow + 0.9, uFace + 2.8);
    p = bez(A, C, B, t);
    size = mix(uSize * 0.5, aTo.w, t) * smoothstep(0.02, 0.12, t) * (1.0 - smoothstep(0.93, 1.0, t)) * uStream * uKeep;
    spin = 0.5 * sin(uTime * 1.6 + aMode.y * 37.0); vGlow = 0.45; vCut = 1.0;
    R = normalize(mix(r0, vec3(1.0, 0.0, 0.0), e)); U = normalize(mix(u0, vec3(0.0, 1.0, 0.0), e));
  }
  U = normalize(U - R * dot(R, U)); vec3 F = cross(R, U);
  vec3 q = position * vec3(aFrom.zw, 0.05) * size, n = normal;
  float a = spin, b = aRnd.y > 0.5 ? spin : 0.0;
  mat2 X = mat2(cos(a), sin(a), -sin(a), cos(a)), Y = mat2(cos(b), sin(b), -sin(b), cos(b));
  q.yz = X * q.yz; n.yz = X * n.yz; q.xz = Y * q.xz; n.xz = Y * n.xz;
  vec3 w = p + R * q.x + U * q.y + F * q.z;
  vW = w; vN = normalize(R * n.x + U * n.y + F * n.z); vFront = step(0.5, abs(normal.z));
  vTile = uv; vUv = aCell.xy + uv * aCell.zw;
  gl_Position = size < 0.001 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
export const tileFrag = /* glsl */ `${COMMON}
uniform sampler2D uMap;
varying vec3 vW; varying vec2 vUv; varying vec2 vTile; varying vec3 vN;
varying float vFront; varying float vGlow; varying float vCut;
void main() {
  float band, keep = irisKeep(-1.0, band);
  if (keep < ign(gl_FragCoord.xy) * 0.98 + 0.01) discard;
  vec3 paper = vec3(0.86, 0.74, 0.52), col = paper;
  if (vFront > 0.5) {
    vec4 t = texture2D(uMap, vUv);
    if (t.a < 0.35) discard;
    vec2 q = min(vTile, 1.0 - vTile);
    float edge = (1.0 - smoothstep(0.02, 0.1, min(q.x, q.y))) * vCut;
    col = t.rgb * (1.0 + edge * (vTile.y - vTile.x > 0.0 ? 0.35 : -0.35));
  }
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  col *= 0.72 + 0.28 * clamp(dot(N, normalize(vec3(-0.4, 0.7, 0.6))) + 0.35, 0.0, 1.0);
  float nh = nightAt();
  col = mix(col, col * min(MOON * 1.5 + glowAt(vW) * 0.95 + vec3(1.0, 0.82, 0.56) * vGlow, vec3(1.12, 1.04, 0.94)), nh);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;
