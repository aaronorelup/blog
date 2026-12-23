// New since November, told the Tanabata way: every release is a strip of coloured washi that hangs on a gold cord from a
// bamboo bough in the morning wind, its name written down its length, the maker's seal at its foot, and on its back what it
// is. A strip arrives rolled up, drops on its cord and unrolls. Touch one and it turns round and comes to you. Left alone
// they turn over by themselves, one after the other. Two groves: the new models, then the new things to do. In the second
// one Skydive does the turning: the pointer from its strip, on its parachute, comes down and clicks them for you.
// The mouse makes wind. Where everything hangs is given in shares of the window at its stop, so it fits any window.
import {
  AdditiveBlending, BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, InstancedBufferAttribute, InstancedMesh,
  LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, NoColorSpace, PlaneGeometry, Quaternion, RepeatWrapping, ShaderMaterial, Shape, SRGBColorSpace, Vector2, Vector3, Vector4,
} from 'three';
import { clamp01, damp, easeOut, lerp, smooth } from '../core/clock.js';
import { $$ } from '../core/dom.js';
import { createTouch } from '../core/touch.js';
import { createWalk } from '../core/walk.js';
import { COMMON } from '../scene/shaders.js';
import { world } from '../worlds/index.js';

const TAN = Math.tan((12 * Math.PI) / 180);            // half the lens
const TALL = 3.3;                                      // a strip: how much taller than wide
const HOLE = [0.115, 0.046];                           // its hole: how far down and how wide, in widths of the strip
// The paper of each maker (the five colours of Tanabata, near each company's own): dyed from, dyed to, ink, second ink
const WASHI = {
  anthropic: ['#EE9A72', '#D9714C', '#2A140C', '#FFF2DC'],
  openai: ['#FFFDF6', '#EFE8D6', '#17130F', '#C24A2C'],
  google: ['#FBD768', '#EDB437', '#2B1C07', '#B4432A'],
  meta: ['#3E70B4', '#234C8B', '#FDF4DF', '#FFD27A'],
  xai: ['#37322E', '#1D1A18', '#FBF1DC', '#F2B45A'],
};
// Where the strips hang, in the order of the list: [x of its middle, y of its top, height, 0 the near bough or 1 the far one].
// The far ones hang high. A near one hangs in a gap between them, or under them with only its cord in the gap, so the mouse
// can swing the camera all the way and no name is ever behind another strip
const HANG = [
  [[0.772, 0.26, 0.64, 0], [0.864, 0.5, 0.41, 0], [0.578, 0.33, 0.57, 0], [0.48, 0.12, 0.355, 1], [0.431, 0.495, 0.41, 0], [0.383, 0.145, 0.335, 1], [0.673, 0.15, 0.36, 1], [0.912, 0.12, 0.35, 1]],
  [[0.199, 0.235, 0.68, 0], [0.389, 0.39, 0.51, 0], [0.3015, 0.125, 0.36, 1], [0.525, 0.495, 0.42, 0], [0.108, 0.5, 0.42, 0], [0.062, 0.135, 0.35, 1], [0.4765, 0.12, 0.36, 1], [0.5715, 0.145, 0.36, 1], [0.632, 0.205, 0.35, 1]],
];
const HANG_PHONE = [
  [[0.365, 0.37, 0.33, 0], [0.587, 0.395, 0.29, 0], [0.15, 0.385, 0.285, 0], [0.25, 0.13, 0.212, 1], [0.8, 0.38, 0.285, 0], [0.895, 0.14, 0.205, 1], [0.47, 0.125, 0.212, 1], [0.69, 0.13, 0.212, 1]],
  [[0.39, 0.37, 0.33, 0], [0.61, 0.39, 0.29, 0], [0.287, 0.13, 0.212, 1], [0.82, 0.38, 0.285, 0], [0.18, 0.39, 0.285, 0], [0.08, 0.14, 0.2, 1], [0.5, 0.125, 0.212, 1], [0.713, 0.13, 0.212, 1], [0.92, 0.14, 0.2, 1]],
];
// The boughs: [x, y, distance from the camera]. The near one, then the far one. A stalk: [x, distance, radius, gold]
const BOUGH = [
  [[[1.12, 0.12, 12.2], [1.0, 0.055, 12.5], [0.86, 0.03, 12.8], [0.7, 0.028, 13.0], [0.55, 0.042, 13.2], [0.415, 0.082, 13.4]], [[1.08, -0.02, 16.2], [0.93, 0.03, 16.1], [0.74, 0.05, 16.0], [0.56, 0.05, 15.9], [0.42, 0.075, 15.9], [0.305, 0.17, 16.0]]],
  [[[-0.1, 0.19, 11.6], [0.02, 0.105, 11.9], [0.16, 0.07, 12.2], [0.32, 0.042, 12.6], [0.47, 0.055, 12.9], [0.585, 0.13, 13.1]], [[-0.08, 0.02, 16.2], [0.07, 0.06, 16.1], [0.26, 0.05, 16.0], [0.46, 0.05, 16.0], [0.6, 0.09, 16.1], [0.7, 0.18, 16.2]]],
];
const NEAR = 14, FAR = 16.7;                           // (what is nearer than this may stand in front of a near strip, or of a far one)
const STALKS = [[[1.055, 12.2, 0.25, 0], [1.05, 17.0, 0.17, 1], [1.1, 17.8, 0.24, 0]], [[-0.045, 11.6, 0.25, 0], [0.016, 17.0, 0.19, 1], [-0.05, 17.6, 0.24, 0]]];
// A small ink drawing under each name, of the name or of what it does: in a box 100 wide, its middle at 0, 0
const DRAWN = {
  Skydive: 'skydive', '3D Builds': 'layers', 'Gemini agent': 'list', 'Claude Duet': 'duet', 'Talk to Claude Code': 'talk', 'Dots on Plus': 'night', 'Nano Banana 3': 'banana', 'Grok Build': 'code', 'Grok Bot 1.0': 'bot',
  'Muse Video 2': 'film', 'Muse Image 2': 'picture', 'Opus 5.6': 'solid', 'Sonnet 5.6': 'quill', 'GPT-6.3 Astra': 'star', 'Gemini Helium': 'balloon', 'Gemini 4 Neon': 'neon', 'Gemini 4 Carbon': 'diamond',
};
const line = (g, ...pts) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) g.lineTo(pts[k], pts[k + 1]); g.stroke(); };
const box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke(); };
const SKETCH = {
  // the pointer of your mouse, coming down under a parachute
  skydive(g, ink, second) {
    const dome = () => { g.beginPath(); g.moveTo(-48, -14); g.bezierCurveTo(-46, -64, 46, -64, 48, -14); g.quadraticCurveTo(36, -24, 24, -14); g.quadraticCurveTo(12, -24, 0, -14); g.quadraticCurveTo(-12, -24, -24, -14); g.quadraticCurveTo(-36, -24, -48, -14); g.closePath(); };
    g.save(); dome(); g.clip(); g.fillStyle = second;
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, -52); g.quadraticCurveTo(d * 24, -46, d * 24, -10); g.lineTo(d * 52, -10); g.lineTo(d * 52, -60); g.lineTo(0, -60); g.fill(); }
    g.restore(); dome(); g.stroke();
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, -51); g.quadraticCurveTo(d * 24, -45, d * 24, -15); g.stroke(); }
    g.save(); g.lineWidth *= 0.55; for (const x of [-48, -24, 0, 24, 48]) line(g, x, -14, -2, 27); g.restore();
    g.beginPath(); [[-6, 18], [-6, 62], [5, 52], [12, 68], [21, 64], [14, 49], [28, 48]].forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = ink; g.fill(); g.stroke();
  },
  // a block, printed layer by layer
  layers(g, ink, second) {
    for (let k = 0; k < 6; k++) line(g, -38, 26 - k * 7, 0, 45 - k * 7, 38, 26 - k * 7);
    line(g, -38, 26, -38, -9); line(g, 38, 26, 38, -9);
    g.beginPath(); g.moveTo(-38, -9); g.lineTo(0, -28); g.lineTo(38, -9); g.lineTo(0, 10); g.closePath(); g.fillStyle = second; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-9, -56); g.lineTo(9, -56); g.lineTo(9, -38); g.lineTo(0, -14); g.lineTo(-9, -38); g.closePath(); g.fillStyle = ink; g.fill(); g.stroke();
  },
  list(g, ink, second) { for (let k = 0; k < 3; k++) { const y = -32 + k * 30; box(g, -44, y - 9, 19, 19, 4); line(g, -14, y + 1, 44, y + 1); if (k < 2) { g.save(); g.strokeStyle = second; g.lineWidth *= 1.5; line(g, -41, y - 1, -35, y + 6, -22, y - 12); g.restore(); } } },
  // two birds on a twig, singing to each other
  duet(g, ink, second) {
    line(g, -48, 34, -10, 30, 50, 35);
    for (const [d, fill] of [[1, ink], [-1, second]]) {
      g.save(); g.translate(-25 * d, 0); g.scale(d, 1); g.fillStyle = fill;
      line(g, -3, 18, -4, 31); line(g, 5, 18, 6, 31);
      g.beginPath(); g.moveTo(20, -13); g.bezierCurveTo(18, -31, -8, -32, -10, -12); g.bezierCurveTo(-14, -2, -22, 2, -31, 12); g.lineTo(-24, 17); g.bezierCurveTo(-8, 26, 16, 24, 19, 2); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(19, -17); g.lineTo(29, -23); g.moveTo(19, -9); g.lineTo(29, -8); g.stroke();
      g.beginPath(); g.arc(9, -16, 2.6, 0, 7); g.fillStyle = fill === ink ? second : ink; g.fill(); g.restore();
    }
    g.save(); g.lineWidth *= 0.8; for (const [x, y, k] of [[-6, -34, 6], [7, -44, 7]]) { g.beginPath(); g.arc(x, y, k * 0.55, 0, 7); g.fillStyle = second; g.fill(); } g.restore();
  },
  // a solid with twenty sides
  solid(g, ink, second) {
    const at = (a, k) => [Math.cos((a * Math.PI) / 180) * k, -Math.sin((a * Math.PI) / 180) * k], out = (a) => at(a, 50), mid = (a) => at(a, 30);
    const tri = (a, b, c, fill) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.stroke(); };
    const pale = (k) => `rgba(255,242,220,${k})`, dark = (k) => `rgba(42,20,12,${k})`;
    tri(mid(210), out(210), out(150), pale(0.5)); tri(mid(90), out(150), out(90), pale(0.62)); tri(mid(90), out(90), out(30), pale(0.2)); tri(mid(330), out(30), out(330), dark(0.5));
    tri(mid(210), out(210), out(270), dark(0.42)); tri(mid(330), out(330), out(270), dark(0.78));
    tri(mid(90), mid(210), out(150), pale(0.8)); tri(mid(90), mid(330), out(30), dark(0.16)); tri(mid(210), mid(330), out(270), dark(0.62)); tri(mid(90), mid(210), mid(330), second);
  },
  quill(g, ink, second) {
    g.beginPath(); g.moveTo(-18, 26); g.bezierCurveTo(-26, -6, 2, -44, 44, -54); g.bezierCurveTo(46, -30, 40, -18, 30, -14); g.lineTo(34, -8); g.bezierCurveTo(22, 14, 2, 24, -18, 26); g.closePath(); g.fillStyle = second; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(30, -38); g.quadraticCurveTo(-8, -4, -32, 44); g.stroke();
    g.beginPath(); g.moveTo(-32, 46); g.bezierCurveTo(-16, 34, -12, 54, 2, 46); g.bezierCurveTo(14, 38, 18, 54, 42, 45); g.stroke();
  },
  star(g, ink, second) {
    const star = (x, y, k, fill) => { g.beginPath(); g.moveTo(x, y - k); for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) g.quadraticCurveTo(x + (a || (b > 0 ? 1 : -1)) * k * 0.1, y + (b || (a > 0 ? -1 : 1)) * k * 0.1, x + a * k * 0.8, y + b * k); g.closePath(); g.fillStyle = fill; g.fill(); };
    star(-5, 2, 52, second); star(35, -36, 19, ink); star(-38, 40, 13, ink);
  },
  balloon(g, ink, second) {
    g.beginPath(); g.moveTo(0, 22); g.bezierCurveTo(4, 36, -10, 40, -3, 58); g.stroke();
    g.beginPath(); g.moveTo(0, 14); g.lineTo(-6, 22); g.lineTo(6, 22); g.closePath(); g.fillStyle = second; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0, 15); g.bezierCurveTo(-46, -8, -36, -56, 0, -56); g.bezierCurveTo(36, -56, 46, -8, 0, 15); g.closePath(); g.fill(); g.stroke();
    g.save(); g.strokeStyle = '#FFF0C8'; g.lineWidth *= 1.1; g.beginPath(); g.moveTo(-20, -26); g.quadraticCurveTo(-19, -41, -7, -45); g.stroke(); g.restore();
  },
  // a bolt, bent from one glass tube
  neon(g, ink, second) {
    const bolt = () => line(g, 16, -52, -26, 6, 2, 6, -14, 52, 30, -12, 2, -12, 16, -52);
    g.save(); g.lineWidth = 17; g.strokeStyle = ink; bolt(); g.lineWidth = 10.5; g.strokeStyle = second; bolt(); g.lineWidth = 3.4; g.strokeStyle = '#FFF3CF'; bolt(); g.restore();
  },
  diamond(g, ink, second) {
    g.beginPath(); g.moveTo(-27, -34); g.lineTo(27, -34); g.lineTo(48, -9); g.lineTo(0, 46); g.lineTo(-48, -9); g.closePath(); g.fillStyle = 'rgba(255,248,222,.75)'; g.fill();
    g.beginPath(); g.moveTo(-16, -9); g.lineTo(16, -9); g.lineTo(0, 46); g.closePath(); g.fillStyle = second; g.fill();
    line(g, -27, -34, 27, -34, 48, -9, 0, 46, -48, -9, -27, -34); line(g, -48, -9, 48, -9); line(g, -27, -34, -16, -9, 0, -34, 16, -9, 27, -34); line(g, -16, -9, 0, 46, 16, -9);
  },
  talk(g, ink, second) {
    g.beginPath(); g.moveTo(-36, -42); g.lineTo(36, -42); g.quadraticCurveTo(48, -42, 48, -30); g.lineTo(48, 10); g.quadraticCurveTo(48, 22, 36, 22); g.lineTo(-8, 22); g.lineTo(-26, 42); g.lineTo(-26, 22); g.lineTo(-36, 22); g.quadraticCurveTo(-48, 22, -48, 10); g.lineTo(-48, -30); g.quadraticCurveTo(-48, -42, -36, -42); g.closePath(); g.stroke();
    line(g, -32, -24, -18, -10, -32, 4); g.save(); g.strokeStyle = second; g.lineWidth *= 1.35; [[0, 6], [11, 15], [22, 10], [33, 4]].forEach(([x, h]) => line(g, x, -10 - h, x, -10 + h)); g.restore();
  },
  night(g, ink, second) { g.beginPath(); g.arc(-4, -10, 32, 0.32, 4.55); g.bezierCurveTo(-22, -20, -4, 14, 26, 0); g.closePath(); g.fillStyle = second; g.fill(); g.stroke(); g.fillStyle = ink; for (const [x, k] of [[-24, 5], [0, 6.5], [24, 8]]) { g.beginPath(); g.arc(x, 40, k, 0, 7); g.fill(); } },
  banana(g, ink, second) {
    g.beginPath(); g.moveTo(-31, -50); g.lineTo(-21, -53); g.bezierCurveTo(-20, -42, -22, -38, -18, -30); g.bezierCurveTo(-8, -4, 14, 14, 44, 14); g.lineTo(48, 22); g.bezierCurveTo(20, 48, -20, 38, -36, 4); g.bezierCurveTo(-42, -10, -40, -26, -32, -36); g.closePath(); g.fillStyle = '#FFF6D2'; g.fill(); g.stroke();
    g.save(); g.lineWidth *= 0.6; g.beginPath(); g.moveTo(-28, -28); g.bezierCurveTo(-26, 2, 4, 26, 40, 22); g.stroke(); g.restore();
    g.save(); g.strokeStyle = g.fillStyle = second; g.beginPath(); g.arc(26, -26, 6, 0, 7); g.fill(); g.lineWidth *= 1.1; g.beginPath(); g.arc(26, -26, 16, 0, 7); g.stroke(); g.restore();
  },
  code(g, ink, second) { box(g, -46, -38, 92, 76, 9); line(g, -46, -20, 46, -20); g.save(); g.strokeStyle = second; g.lineWidth *= 1.35; line(g, -16, -4, -30, 9, -16, 22); line(g, 16, -4, 30, 9, 16, 22); line(g, 6, -7, -6, 25); g.restore(); },
  bot(g, ink, second) { box(g, -34, -22, 68, 54, 14); line(g, 0, -22, 0, -38); g.fillStyle = second; for (const [x, y, k] of [[0, -44, 6.5], [-14, 1, 6.5], [14, 1, 6.5]]) { g.beginPath(); g.arc(x, y, k, 0, 7); g.fill(); } line(g, -11, 18, 11, 18); line(g, -45, -4, -45, 14); line(g, 45, -4, 45, 14); },
  film(g, ink, second) { box(g, -48, -34, 96, 68, 8); for (const y of [-26, 26]) for (let x = -36; x <= 36; x += 18) { g.fillStyle = ink; g.fillRect(x - 4, y - 3.4, 8, 6.8); } g.beginPath(); g.moveTo(-12, -15); g.lineTo(16, 0); g.lineTo(-12, 15); g.closePath(); g.fillStyle = second; g.fill(); g.strokeStyle = second; g.stroke(); },
  picture(g, ink, second) { box(g, -46, -36, 92, 72, 5); g.save(); g.beginPath(); g.rect(-44, -34, 88, 68); g.clip(); line(g, -50, 34, -16, -8, 6, 20, 20, 4, 50, 36); g.restore(); g.beginPath(); g.arc(24, -16, 8, 0, 7); g.fillStyle = second; g.fill(); },
};
const DROP = 0.1, UNROLL = 1.25;                       // seconds: between two strips arriving, and for one to unroll
const READ = [3.4, 2.7], SHOW = 3.9, LEAD = 1.3;       // seconds: before they start to turn by themselves, for each back, and for the parachute to get to the next one
// The parachute, in heights of the window: its cloth, how high that hangs over the pointer, how tall it is. [x, y] where it waits, and where it comes down first
const CLOTH = 0.06, RIG = 0.1, DOME = 0.047, GORES = 8, WAITS = [0.815, 0.8], COMES = [0.462, 0.7], WAITS_PHONE = [0.87, 0.74], COMES_PHONE = [0.8, 0.7];

// ---- shaders. The plants and the paper are lit by one morning sun behind them and the sky in front
const LIT = /* glsl */ `${COMMON}
const vec3 SUN = vec3(-0.56, 0.6, -0.57); const vec3 SKY = vec3(-0.42, 0.5, 0.76);
uniform sampler2D uShade; uniform vec2 uShadeAt;
float dapple(vec3 w) { return texture2D(uShade, vec2(w.x + w.z * 0.5, w.y + w.z * 0.35) * 0.1 + uShadeAt).r; }
vec3 evening(vec3 col, vec3 w) { float nh = nightAt(); return nh > 0.0 ? mix(col, col * (MOON * 1.5 + glowAt(w)), nh) : col; }
vec3 air(vec3 col, vec3 w) { return mix(col, vec3(0.93, 0.7, 0.52), 0.22 * smoothstep(15.5, 30.0, distance(w, cameraPosition))); }
`;
const stripVert = /* glsl */ `
uniform float uH; uniform float uOpen; uniform float uFlex; uniform float uTwist;
varying vec3 vN; varying vec3 vW; varying vec2 vUv; varying float vSide;
void main() {
  vSide = normal.z; vUv = uv;
  float s = uH * 0.5 - position.y, f = min(s, uOpen), a = uFlex * f / uH;
  vec2 d = vec2(-cos(a), sin(a)), n = vec2(sin(a), cos(a));                    // along the paper and out of its front, as (y, z)
  vec2 c = vec2(-f, 0.5 * uFlex * f * f / uH);
  if (s > uOpen) {
    // the part still rolled up: a scroll that gets thinner as it gives its paper away
    float left = uH - uOpen, core = 0.0019, t = 0.0135 / 3.14159, R = sqrt(core + t * left), r = sqrt(core + t * max(0.0, uH - s)), q = 2.0 * (R - r) / t;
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
const stripFrag = /* glsl */ `${LIT}
uniform sampler2D uFront; uniform sampler2D uBack; uniform vec3 uEdge; uniform float uUp;
varying vec3 vN; varying vec3 vW; varying vec2 vUv; varying float vSide;
void main() {
  vec4 a = texture2D(uFront, vUv), b = texture2D(uBack, vUv), t = vSide > 0.5 ? a : vSide < -0.5 ? b : vec4(uEdge, 1.0);
  vec2 h = vec2(vUv.x - 0.5, (1.0 - vUv.y) * ${TALL.toFixed(1)} - ${HOLE[0].toFixed(3)});
  if (abs(vSide) > 0.5 && dot(h, h) < ${(HOLE[1] * HOLE[1]).toFixed(5)}) discard;
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
  float sky = 0.5 + 0.5 * dot(N, SKY), through = max(dot(-N, SUN), 0.0), edge = pow(1.0 - abs(dot(N, V)), 2.0);
  vec3 col = t.rgb * (0.56 + 0.5 * sky) + t.rgb * vec3(1.0, 0.86, 0.62) * through * 0.2;
  col *= 1.0 - 0.2 * dapple(vW) * (1.0 - 0.6 * uUp);
  // gold leaf: every flake catches the sun at its own angle
  float gold = clamp((1.0 - t.a) * 2.0, 0.0, 1.0) * step(0.5, abs(vSide));
  if (gold > 0.01) {
    float k = fract(sin(dot(floor(vUv * vec2(14.0, 46.0)), vec2(12.9, 78.2))) * 43758.5), g = pow(0.5 + 0.5 * sin(6.2832 * k + 16.0 * (N.x + V.x) + 9.0 * (N.y + V.y)), 6.0);
    col = mix(col, vec3(0.74, 0.44, 0.1) * (0.7 + 0.5 * sky) + vec3(1.0, 0.86, 0.5) * g * 0.75, gold);
  }
  col = mix(col, col * 0.8, edge) * (1.0 + 0.05 * uUp);
  gl_FragColor = vec4(evening(air(col, vW), vW), 1.0);
  #include <colorspace_fragment>
}`;
// a stalk, a bough or a twig: aStem is how far along it, how far apart its rings are, gold or green, how much it bobs
const stemVert = /* glsl */ `
attribute vec4 aStem; uniform float uBob;
varying vec3 vN; varying vec3 vW; varying vec4 vStem; varying vec2 vUv;
void main() { vStem = aStem; vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); w.y += uBob * aStem.w; vW = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }`;
const stemFrag = /* glsl */ `${LIT}
varying vec3 vN; varying vec3 vW; varying vec4 vStem; varying vec2 vUv;
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
  float side = 0.5 + 0.5 * dot(N, normalize(vec3(-0.75, 0.3, 0.55))), rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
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
// a leaf: folded along its middle, it bends with the wind from its foot. aLeaf: shade, phase, how much its bough bobs
const leafVert = /* glsl */ `
attribute vec3 aLeaf; uniform float uBob; uniform float uWind; uniform float uTime;
varying vec3 vN; varying vec3 vW; varying vec3 vLeaf; varying vec2 vUv;
void main() {
  vUv = uv; vLeaf = aLeaf;
  mat4 m = modelMatrix * instanceMatrix;
  vec4 w = m * vec4(position, 1.0);
  float len = length(m[1].xyz), k = uv.y * uv.y * len, beat = sin(uTime * (1.3 + aLeaf.x) + aLeaf.y) * 0.5 + sin(uTime * 2.9 + aLeaf.y * 3.0) * 0.22;
  w.x += k * (uWind * 0.3 + beat * (0.07 + 0.12 * abs(uWind))); w.y += k * (0.05 * beat - 0.05 * uWind * uWind); w.z += k * beat * 0.1;
  w.y += uBob * aLeaf.z;
  vN = normalize(normalize(m[0].xyz) * normal.x + normalize(m[1].xyz) * (normal.y - 0.25 * beat * uv.y) + normalize(m[2].xyz) * normal.z);
  vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const leafFrag = /* glsl */ `${LIT}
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
// petals and small leaves on the wind: each keeps its own path through a box of air and comes round again
const BOX = [40, 10, 17], AIR = [-20, 0.05, -9];
const petalVert = /* glsl */ `
attribute vec4 aRnd; attribute vec3 aAt; uniform float uTime; uniform vec3 uDrift; uniform float uRush; uniform vec4 uWords; uniform vec4 uHang;
float clear(vec4 box, vec2 s) { vec2 d = max(box.xy - s, s - box.zw); return smoothstep(0.0, 0.07, max(d.x, d.y)); }
varying vec3 vN; varying vec3 vW; varying vec4 vRnd; varying vec2 vUv;
void main() {
  vUv = uv; vRnd = aRnd;
  float t = uTime, sp = 0.7 + 0.6 * aRnd.x;
  vec3 at = aAt + uDrift * sp + vec3(sin(t * 0.9 + aRnd.y * 40.0) * 0.5, -t * (0.16 + 0.12 * aRnd.z) + sin(t * 1.3 + aRnd.w * 30.0) * 0.18, cos(t * 0.7 + aRnd.z * 20.0) * 0.4);
  vec3 box = vec3(${BOX.map((v) => v.toFixed(1)).join(',')}); at = mod(at, box) + vec3(${AIR.map((v) => v.toFixed(2)).join(',')});
  float a = t * (0.8 + aRnd.x) + aRnd.y * 6.28 + uDrift.x * 0.5, b = t * (0.6 + 0.7 * aRnd.z) + aRnd.w * 6.28;
  mat3 ry = mat3(cos(a), 0.0, -sin(a), 0.0, 1.0, 0.0, sin(a), 0.0, cos(a)), rx = mat3(1.0, 0.0, 0.0, 0.0, cos(b), sin(b), 0.0, -sin(b), cos(b));
  float leaf = step(0.62, aRnd.w), size = (0.13 + 0.09 * aRnd.y) * mix(1.0, uRush, step(0.66, aRnd.x));      // (a third of them fly only while you walk)
  vec4 c = projectionMatrix * viewMatrix * vec4(at, 1.0); vec2 s = c.xy / max(c.w, 0.01);
  size *= clear(uWords, s) * mix(1.0, clear(uHang, s), step(c.w, ${FAR.toFixed(1)})) * smoothstep(4.0, 7.0, c.w);
  vec3 p = position * vec3(mix(1.0, 0.42, leaf), mix(1.0, 1.9, leaf), 1.0) * size;
  vec4 w = modelMatrix * vec4(ry * rx * p + at, 1.0);
  vN = ry * rx * normal; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const petalFrag = /* glsl */ `${LIT}
varying vec3 vN; varying vec3 vW; varying vec4 vRnd; varying vec2 vUv;
void main() {
  vec3 V = normalize(cameraPosition - vW), N = normalize(vN); if (dot(N, V) < 0.0) N = -N;
  float leaf = step(0.62, vRnd.w), sky = 0.5 + 0.5 * dot(N, SKY), through = 0.5 + 0.5 * dot(-N, SUN);
  vec3 col = mix(mix(vec3(0.92, 0.42, 0.42), vec3(0.98, 0.66, 0.6), vUv.y), mix(vec3(0.32, 0.45, 0.08), vec3(0.62, 0.6, 0.14), vRnd.x), leaf);
  col = col * (0.6 + 0.55 * sky) + col * vec3(1.0, 0.85, 0.6) * through * 0.25;
  gl_FragColor = vec4(evening(air(col, vW), vW), 1.0);
  #include <colorspace_fragment>
}`;
// the morning sun, in long soft shafts between the near strips and the far ones
const beamVert = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const beamFrag = /* glsl */ `
uniform float uTime; uniform float uAt; varying vec2 vUv;
void main() {
  float e = sin(3.14159 * vUv.x), a = e * e * smoothstep(0.0, 0.22, 1.0 - vUv.y) * smoothstep(0.0, 0.75, vUv.y);
  a *= 0.72 + 0.28 * sin(uTime * 0.31 + uAt * 7.0 + vUv.x * 3.0);
  gl_FragColor = vec4(vec3(1.0, 0.86, 0.56) * a * 0.17, 1.0);
}`;
const BEAMS = [[[0.36, 0.3, 14.6, 0.17], [0.56, 0.38, 14.8, 0.1], [0.74, 0.34, 15.0, 0.2]], [[0.3, 0.36, 14.2, 0.2], [0.52, 0.4, 14.4, 0.11], [0.74, 0.44, 14.6, 0.24]]];
const cordVert = /* glsl */ `
varying vec3 vN; varying vec3 vW; varying vec2 vO;
void main() {
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
  m = modelMatrix * instanceMatrix;
  #endif
  vec4 w = m * vec4(position, 1.0); vO = vec2(uv.x, uv.y * length(m[1].xyz)); vN = normalize(mat3(m) * normal); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const cordFrag = /* glsl */ `${LIT}
varying vec3 vN; varying vec3 vW; varying vec2 vO;
void main() {
  float ply = abs(fract(vO.x * 2.0 + vO.y * 9.0) - 0.5) * 2.0, near = 1.0 - smoothstep(0.35, 0.9, fwidth(vO.y * 9.0)), side = 0.5 + 0.5 * dot(normalize(vN), normalize(vec3(-0.6, 0.4, 0.7)));
  vec3 col = mix(vec3(0.42, 0.2, 0.035), vec3(0.96, 0.66, 0.23), (0.25 + 0.75 * side) * mix(0.75, smoothstep(0.0, 0.7, ply), near));
  gl_FragColor = vec4(evening(air(col, vW), vW), 1.0);
  #include <colorspace_fragment>
}`;

// the parachute and its pointer: cut and folded paper. uv on the cloth: across a gore, and down from its top. Elsewhere uv.y is -1
const chuteVert = /* glsl */ `
attribute vec3 aCol; varying vec3 vN; varying vec3 vW; varying vec3 vCol; varying vec2 vUv;
void main() { vCol = aCol; vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
const chuteFrag = /* glsl */ `${LIT}
varying vec3 vN; varying vec3 vW; varying vec3 vCol; varying vec2 vUv;
void main() {
  vec3 N = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0); float cloth = step(-0.5, vUv.y), under = cloth * (gl_FrontFacing ? 0.0 : 1.0);
  float sky = 0.5 + 0.5 * dot(N, SKY), through = max(dot(-N, SUN), 0.0) * cloth;
  vec3 col = vCol * (0.52 + 0.56 * sky) + vCol * vec3(1.0, 0.84, 0.6) * (through * 0.34 + under * 0.12);
  float w = fwidth(vUv.x) * 1.1 + 0.018, seam = 1.0 - smoothstep(w * 0.7, w * 1.5, min(vUv.x, 1.0 - vUv.x)), hem = smoothstep(0.955, 0.975, vUv.y);
  col = mix(col * mix(1.0, 0.94 + 0.1 * vnoise(vUv * vec2(9.0, 26.0)), cloth), vec3(0.075, 0.03, 0.018), cloth * max(seam * 0.85, hem * 0.8));
  gl_FragColor = vec4(evening(col, vW), 1.0);
  #include <colorspace_fragment>
}`;
const tickFrag = /* glsl */ `uniform vec3 uInk; uniform float uA; void main() { gl_FragColor = vec4(uInk, uA); }`;

export function create(ctx, el, sec) {
  const { rig, row, scene, mats, input } = ctx, small = ctx.quality.small, phone = ctx.phone, still = ctx.reduced;
  const cams = phone
    ? [() => rig.orbit(-7, 15, 1.6, [7.2, 6.7, 0], { cx: 0.5, cy: 0.33 }), () => rig.orbit(8, 14.4, 1.3, [-7.2, 6.4, 0], { cx: 0.5, cy: 0.33 })]      // (it looks up, so the words at the foot stand on the plain morning sky)
    : [() => rig.orbit(-15, 15.4, 1.7, [8, 4.35, 0], { cx: 0.665, cyd: 0.5 }), () => rig.orbit(19, 14, 1.5, [-8, 5.35, 0], { cx: 0.335, cyd: 0.5 })];
  // the words of the second stop: as wide as their title in any window, so they stay between the last strip and the page's own rail
  // (in a narrower window there is no room beside the last strip, so they go under it, and the parachute waits over them)
  const shape = () => innerWidth / innerHeight, low = () => shape() < 1.85, wordsAt = () => (low() ? 0.662 : 0.72 - 0.018 * clamp01((2.08 - shape()) / 0.48)), wordsY = () => (low() ? 0.575 : 0.34), wordsW = () => (0.403 / shape()) * Math.min(1, 0.72 + 0.28 * ((shape() - 1) / 0.6));
  const walk = createWalk(ctx, el, sec, [
    { cam: cams[0], note: { x: 0.095, y: 0.33, w: 0.215, depth: 21 }, night: 0 },
    { cam: cams[1], note: { x: wordsAt(), y: wordsY(), w: wordsW(), depth: 21 }, night: 0 },
  ], { doors: [true, true], set: 'bamboo' });
  if (walk.notes[1]) Object.defineProperties(walk.notes[1].spec, { x: { get: wordsAt }, y: { get: wordsY }, w: { get: wordsW } });      // (and after the window changes its shape)
  const touch = createTouch(ctx, el);
  const root = new Group(); root.visible = false; scene.add(root);
  const trash = [];                                                              // everything that must be freed
  const keep = (x) => { trash.push(x); return x; };
  let gone = false;
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // ---- the shade of leaves that moves over everything
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const shade = (() => {
    const [c, g] = sheet(256, 256);
    g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.filter = 'blur(5px)'; g.fillStyle = '#fff';
    for (let i = 0; i < 34; i++) {
      const x = rnd() * 256, y = rnd() * 256, a = 0.9 + rnd() * 1.3, l = 26 + rnd() * 34;
      for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { g.save(); g.translate(x + ox, y + oy); g.rotate(a); g.beginPath(); g.ellipse(0, 0, l, 4.5, 0, 0, 7); g.fill(); g.restore(); }
    }
    const t = keep(new CanvasTexture(c)); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = NoColorSpace;
    return t;
  })();
  const own = { uShade: { value: shade }, uShadeAt: { value: new Vector2() }, uWind: { value: 0 }, uDrift: { value: new Vector3() }, uRush: { value: 0 } };
  const make = (vertexShader, fragmentShader, uniforms = {}, more = {}) => keep(new ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...mats.shared, ...own, ...uniforms }, extensions: { derivatives: true }, ...more }));

  // ---- the strips: what is written on them comes from the page
  const LISTS = $$('[data-stop]', el).map((stop) => $$('.ail-strips li', stop));
  const table = phone ? HANG_PHONE : HANG;
  const W = small ? 256 : 320, H = Math.round(W * TALL);
  const HAND = '"League Gothic"', SERIF = '"Instrument Serif"';
  // a blank sheet of each maker's washi, the back one with its flakes elsewhere
  const blanks = new Map();
  function washi(co, back) {
    const key = co + back;
    if (blanks.has(key)) return blanks.get(key);
    const [c, g] = sheet(W, H), [from, to] = WASHI[co], dark = co === 'meta' || co === 'xai';
    const dye = g.createLinearGradient(0, 0, W * 0.25, H);
    dye.addColorStop(0, to); dye.addColorStop(0.2, from); dye.addColorStop(0.62, from); dye.addColorStop(1, to);
    g.fillStyle = dye; g.fillRect(0, 0, W, H);
    // the long fibres of the paper, and its grain
    g.lineCap = 'round';
    for (let i = 0; i < 230; i++) {
      const x = rnd() * W, y = rnd() * H, a = rnd() * 6.28, l = (0.05 + 0.2 * rnd()) * W, b = a + (rnd() - 0.5) * 1.6;
      g.strokeStyle = rnd() < 0.62 ? `rgba(255,250,235,${(dark ? 0.05 : co === 'anthropic' ? 0.07 : 0.13) + rnd() * (dark ? 0.08 : co === 'anthropic' ? 0.1 : 0.16)})` : `rgba(60,30,10,${0.03 + rnd() * 0.06})`; g.lineWidth = (0.6 + rnd() * 1.5) * (W / 320);
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a) * l + Math.cos(b) * l, y + Math.sin(a) * l + Math.sin(b) * l); g.stroke();
    }
    for (let i = 0; i < 1500; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(255,248,230,.09)' : 'rgba(40,20,5,.05)'; g.fillRect(rnd() * W, rnd() * H, 1.6, 1.6); }
    // gold leaf, scattered at the head and the foot. Its flakes are half see-through in the file: that is how the light finds them
    const flakes = [];
    for (let i = 0; i < 46; i++) {
      const foot = rnd() < 0.66, v = rnd() * rnd(), x = rnd() * W, y = foot ? H * (1 - 0.24 * v) - 4 : W * 0.2 * v + 4, s = (0.008 + 0.034 * rnd() * rnd()) * W, a = rnd() * 3.14, thin = rnd() < 0.3 ? 0.25 : 0.8;
      flakes.push([x, y, a, s, thin]);
    }
    const flake = ([x, y, a, s, thin]) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-s, -s * thin); g.lineTo(s * 0.9, -s * thin * 0.8); g.lineTo(s, s * thin); g.lineTo(-s * 0.7, s * thin * 0.9); g.closePath(); g.fill(); g.restore(); };
    g.fillStyle = '#D9A03A'; flakes.forEach(flake);
    // the cut edge, a shade lighter, and the paper ring round the hole
    g.strokeStyle = dark ? 'rgba(255,244,220,.2)' : 'rgba(255,252,240,.55)'; g.lineWidth = W * 0.018; g.strokeRect(0, 0, W, H);
    g.strokeStyle = dark ? 'rgba(255,244,220,.28)' : 'rgba(255,252,240,.8)'; g.lineWidth = W * 0.022; g.beginPath(); g.arc(W / 2, HOLE[0] * W, (HOLE[1] + 0.012) * W, 0, 7); g.stroke();
    blanks.set(key, { c, flakes, flake });
    return blanks.get(key);
  }
  // the seal: the maker's own mark on a plain round of white paper
  const seals = new Map();
  async function seal(co) {
    const { marks } = world(co);
    if (!marks.lid || gone) return null;
    if (co === 'xai') {
      // the Grok file holds an empty blur layer that a canvas may not draw. Without that layer it is the same picture
      try {
        const text = (await (await fetch(marks.lid)).text()).replace(/<foreignObject[\s\S]*?<\/foreignObject>/g, ''), url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
        const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
        const [c, g] = sheet(256, 256); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); g.drawImage(img, 66, 66, 124, 124); URL.revokeObjectURL(url);
        return { image: c };
      } catch { return null; }
    }
    const t = await ctx.textures.markPlate({ url: marks.lid, name: '', plate: 'white', clear: marks.clear });
    if (gone) { t.dispose(); return null; }
    keep(t);
    return { image: t.image };
  }
  // short words between two others are written small, a number alone large
  const written = (name) => name.split(' ').map((t) => ({ t, kind: /^[\d.]+$/.test(t) ? 'number' : /^(to|on)$/.test(t) ? 'small' : 'word' }));
  function face(p, back) {
    const { c: blank, flakes, flake } = washi(p.co, back), [c, g] = sheet(W, H), [, , ink, second] = WASHI[p.co];
    g.drawImage(blank, 0, 0);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    if (!back) {
      g.fillStyle = ink; g.globalAlpha = 0.86; g.font = `italic 400 ${W * 0.18}px ${SERIF}`; g.fillText(p.day, W / 2, W * 0.385); g.globalAlpha = 1;
      // the name: a word a line, each as wide as the strip lets it be
      const list = written(p.name).map((w) => {
        const f = w.kind === 'small' ? `italic 400 %px ${SERIF}` : `400 %px ${HAND}`;
        g.font = f.replace('%', '100');
        const m = g.measureText(w.t), px = Math.min((W * 0.78 * 100) / m.width, W * { word: 0.62, number: 0.86, small: 0.2 }[w.kind]);
        g.font = f.replace('%', px); const b = g.measureText(w.t);
        return { ...w, f: f.replace('%', px), up: b.actualBoundingBoxAscent, down: Math.min(b.actualBoundingBoxDescent, W * 0.1) };
      });
      const gap = W * 0.085, room = H - W * 0.46 - W * 0.6, art = SKETCH[DRAWN[p.name]], size = !art ? 0 : W * (list.length < 2 ? 0.82 : 0.6), air = art ? W * (list.length < 2 ? 0.22 : 0.15) : 0;
      let total = list.reduce((a, w) => a + w.up + w.down, 0) + gap * (list.length - 1) + size * 1.16 + air;
      const fit = Math.min(1, room / total);
      total *= fit;
      let y = W * 0.46 + (room - total) * 0.46;
      g.save(); g.translate(W / 2, y); g.scale(fit, fit); y = 0;
      for (const w of list) { y += w.up; g.font = w.f; g.fillStyle = w.kind === 'number' ? second : ink; g.fillText(w.t, 0, y); y += w.down + gap; }
      if (art) { g.translate(0, y - gap + air + size * 0.58); g.scale(size / 100, size / 100); g.strokeStyle = ink; g.lineWidth = list.length < 2 ? 3.6 : 4.8; g.lineCap = g.lineJoin = 'round'; art(g, ink, second); }
      g.restore();
    } else {
      g.fillStyle = second; g.font = `400 ${W * 0.2}px ${HAND}`;
      const k = Math.min(1, (W * 0.82) / g.measureText(p.name).width); g.font = `400 ${W * 0.2 * k}px ${HAND}`; g.fillText(p.name, W / 2, W * 0.44);
      g.fillRect(W * 0.42, W * 0.52, W * 0.16, Math.max(1.5, W * 0.01));
      // what it is, as large as it goes, in lines of about the same length
      const words = p.line.split(' '), room = H - W * 0.55 - W * 0.62, wide = (l) => g.measureText(l.join(' ')).width;
      const wrap = (max) => { const lines = [[]]; for (const word of words) { const l = lines.at(-1); if (l.length && wide([...l, word]) > max) lines.push([word]); else l.push(word); } return lines; };
      let size = W * 0.212, lines;
      for (;;) { g.font = `italic 400 ${size}px ${SERIF}`; lines = wrap(W * 0.86); if ((lines.length * size * 1.08 <= room && lines.every((l) => wide(l) <= W * 0.87)) || size < W * 0.12) break; size *= 0.96; }
      for (let max = W * 0.84; max > W * 0.3; max -= W * 0.02) { const next = wrap(max); if (next.length > lines.length || next.some((l) => wide(l) > max)) break; lines = next; }
      const lead = size * 1.08;
      let y = W * 0.62 + (room - lines.length * lead) * 0.42 + size * 0.84;
      g.fillStyle = g.strokeStyle = ink; g.lineWidth = W * 0.0055; g.lineJoin = 'round';
      for (const l of lines) { g.fillText(l.join(' '), W / 2, y); g.strokeText(l.join(' '), W / 2, y); y += lead; }
    }
    const s = seals.get(p.co), r = W * 0.22, cy = H - W * 0.31;
    if (s && s.image) {
      g.save(); g.shadowColor = 'rgba(50,25,5,.35)'; g.shadowBlur = W * 0.02; g.shadowOffsetY = W * 0.008; g.fillStyle = '#fff'; g.beginPath(); g.arc(W / 2, cy, r, 0, 7); g.fill(); g.restore();
      g.save(); g.beginPath(); g.arc(W / 2, cy, r * 0.985, 0, 7); g.clip(); const z = r * 2.12;       // (the whole plate, so the mark keeps its clear space)
      g.drawImage(s.image, W / 2 - z / 2, cy - z / 2, z, z); g.restore();
    }
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.5)';
    for (const f of flakes) if (Math.hypot(f[0] - W / 2, f[1] - cy) > r + f[3]) flake(f);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace; t.anisotropy = Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy()); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
    return keep(t);
  }

  const cordMat = make(cordVert, cordFrag);
  const cordGeo = keep(new CylinderGeometry(1, 1, 1, 7, 1, true).translate(0, 0.5, 0));
  const strips = LISTS.flatMap((list, g) => list.map((li, i) => {
    const p = {
      li, g, i, name: li.querySelector('b').textContent.trim(), day: li.querySelector('i').textContent.trim(), line: li.querySelector('span').textContent.trim(), co: li.dataset.co,
      group: new Group(), mesh: null, mat: null, drawn: false, far: table[g][i % table[g].length][3], r: [rnd(), rnd(), rnd()],
      anchor: new Vector3(), rest: new Vector3(), bob: 0, w: 1, h: TALL, L: 1, face: 0,
      age: -1, sx: 0, vx: 0, sz: 0, vz: 0, yaw: 0, vy: 0, lag: 0, near: 0, up: 0, spot: null, turned: false,
      live: new Vector3(), hit: new Vector3(), edge: 0, close: 0,                 // its middle now, the middle of its button, and when it is turned round: its right edge in the window and how near it came
    };
    p.mat = make(stripVert, stripFrag, { uFront: { value: null }, uBack: { value: null }, uEdge: { value: new Color(WASHI[p.co][0]).lerp(new Color('#FFF8E8'), 0.35) }, uH: { value: 1 }, uOpen: { value: 1 }, uFlex: { value: 0 }, uTwist: { value: 0 }, uUp: { value: 0 } });
    p.group.rotation.order = 'ZXY'; p.group.visible = false;
    root.add(p.group);
    return p;
  }));
  const groups = [0, 1].map((g) => strips.filter((p) => p.g === g));
  // the far ones first, so the button of a near strip lies over that of a far one
  for (const p of [...strips].sort((a, b) => b.far - a.far)) {
    p.spot = touch.spot({ at: () => p.hit, w: 1, h: 1, label: `${p.name}, ${p.day}. ${p.line}`, tap: () => { picked = picked === p ? null : p; held = 0; } });
  }
  const cords = keep(new InstancedMesh(cordGeo, cordMat, strips.length * 4 + GORES)); cords.frustumCulled = false; cords.count = 0; root.add(cords);
  let inked = false;
  Promise.all(Object.keys(WASHI).map(async (co) => seals.set(co, await seal(co).catch(() => null)))).then(() => { inked = true; early(); });

  // ---- the bamboo: stalks, boughs and leaves, laid out for this window
  const leafGeo = keep((() => {
    const g = new BufferGeometry(), P = [], N = [], U = [], I = [], n = 7;
    for (let i = 0; i <= n; i++) {
      const t = i / n, w = 0.5 * 1.75 * Math.pow(t, 0.55) * Math.pow(1 - t, 0.85), z = -0.24 * t * t;
      for (const s of [-1, 0, 1]) { P.push(s * w, t, z + (s ? 0 : 0.18 * w)); N.push(s * 0.42, 0.2 * t, 1); U.push(0.5 + s * 0.5, t); }
      if (i) for (const k of [0, 1]) { const a = (i - 1) * 3 + k; I.push(a, a + 1, a + 4, a, a + 4, a + 3); }
    }
    g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I);
    return g;
  })());
  const bobs = [{ value: 0 }, { value: 0 }];
  const stemMats = bobs.map((uBob) => make(stemVert, stemFrag, { uBob })), leafMats = bobs.map((uBob) => make(leafVert, leafFrag, { uBob }, { side: DoubleSide }));
  const poses = [null, null], groves = [null, null];
  const M = new Matrix4(), f = new Vector3(), r = new Vector3(), u3 = new Vector3(), v = new Vector3(), q = new Vector3(), UP = new Vector3(0, 1, 0);
  let laid = 0;

  // a point of the window at stop g, d in front of the camera
  function basis(g) { const p = poses[g]; f.subVectors(p.look, p.pos).normalize(); r.crossVectors(f, UP).normalize(); u3.crossVectors(r, f); }
  function put(g, x, y, d, out) { const p = poses[g], h = 2 * d * TAN; return out.copy(p.pos).addScaledVector(f, d).addScaledVector(r, (x - p.cx) * h * ctx.camera.aspect).addScaledVector(u3, -(y - p.cy) * h); }

  // is this point of the bough in front of a strip's writing, seen from its stop?
  function covers(g, at) {
    const d = q.subVectors(at, poses[g].pos).dot(f), a = ctx.camera.aspect, sx = poses[g].cx + q.dot(r) / (2 * d * TAN * a), sy = poses[g].cy - q.dot(u3) / (2 * d * TAN);
    if (phone && sy < 0.09 && sx > 0.4) return true;                            // (and the page's own line at the top of a phone)
    for (const [x, y, h, far] of table[g]) if (d < (far ? FAR : NEAR) && Math.abs(sx - x - 0.003) < h / TALL / a / 2 + 0.026 && sy > y - 0.012 && sy < y + h) return true;
    return false;
  }

  function grow(g) {
    if (groves[g]) for (const m of groves[g]) { root.remove(m); m.geometry.dispose(); if (m.isInstancedMesh) m.dispose(); }
    seed = 41 + g * 1000;
    const P = [], N = [], U = [], S = [], I = [], leaves = [];
    const col = new Vector3();
    // one round stem through some points
    function stem(points, r0, r1, spacing, gold, weight, start = 0) {
      const curve = new CatmullRomCurve3(points), n = Math.max(3, Math.round(curve.getLength() / (r0 > 0.05 ? 0.16 : 0.1))), m = r0 > 0.05 ? 14 : 6, frames = curve.computeFrenetFrames(n), len = curve.getLength(), at = P.length / 3;
      for (let i = 0; i <= n; i++) {
        const t = i / n, along = start + t * len, c = curve.getPointAt(t), d = spacing ? Math.abs(((along / spacing + 0.5) % 1) - 0.5) * spacing : 1;
        const rad = lerp(r0, r1, t) * (1 + (spacing ? 0.13 * Math.exp(-(d * d) / 0.0016) : 0));
        for (let j = 0; j <= m; j++) {
          const a = (j / m) * 6.28318; col.set(0, 0, 0).addScaledVector(frames.normals[i], Math.cos(a)).addScaledVector(frames.binormals[i], Math.sin(a));
          P.push(c.x + col.x * rad, c.y + col.y * rad, c.z + col.z * rad); N.push(col.x, col.y, col.z); U.push(j / m, t); S.push(along, spacing, gold, weight(t));
        }
        if (i) for (let j = 0; j < m; j++) { const b = at + (i - 1) * (m + 1) + j; I.push(b, b + m + 1, b + 1, b + 1, b + m + 1, b + m + 2); }
      }
      return curve;
    }
    // a twig with a fan of leaves at its end
    const X = new Vector3(), Y = new Vector3(), Z = new Vector3();
    function spray(from, dir, len, count, size, weight) {
      const mid = from.clone().addScaledVector(dir, len * 0.55), tip = from.clone().addScaledVector(dir, len); tip.y -= len * 0.22;
      for (let k = 1; k <= 4; k++) if (covers(g, v.copy(from).addScaledVector(dir, (len * k) / 4))) return;
      const way = [from.clone(), mid, tip], c = new CatmullRomCurve3(way), had = leaves.length;
      for (let k = 0; k < count; k++) {
        const t = count === 1 ? 1 : 0.45 + (0.55 * k) / (count - 1), at = c.getPointAt(t), side = k % 2 ? 1 : -1;
        Y.copy(dir).multiplyScalar(0.8).add(v.set(side * (0.35 + 0.5 * rnd()) * (k === count - 1 ? 0.2 : 1), -0.55 - 0.5 * rnd(), (rnd() - 0.4) * 0.6)).normalize();
        Z.set((rnd() - 0.5) * 0.7, 0.35, 1).addScaledVector(Y, -Z.dot(Y)).normalize(); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y);
        const l = size * (0.75 + 0.5 * rnd()), w = l * (0.17 + 0.05 * rnd());
        if (covers(g, v.copy(at).addScaledVector(Y, l)) || covers(g, v.copy(at).addScaledVector(Y, l * 0.75)) || covers(g, v.copy(at).addScaledVector(Y, l * 0.5)) || covers(g, v.copy(at).addScaledVector(Y, l * 0.25))) continue;
        M.makeBasis(X.clone().multiplyScalar(w), Y.clone().multiplyScalar(l), Z.clone().multiplyScalar(l)).setPosition(at);
        leaves.push([M.clone(), rnd(), rnd() * 6.28, weight]);
      }
      if (leaves.length > had) stem(way, 0.018, 0.006, 0, 0.35, () => weight);      // (no bare twigs)
    }
    // the stalks stand in the ground and go up out of the picture
    STALKS[g].forEach(([x, d, rad, gold], k) => {
      put(g, phone && k < 2 ? (g ? -0.16 + 0.09 * k : 1.16 - 0.09 * k) : x + (k ? 0 : (g ? -0.19 : 0.19) * (1 - Math.min(1, ctx.camera.aspect / 2.08))), 0.6, d, q);      // (the near one steps aside in a narrower window)
      const lean = (g ? 1 : -1) * (0.12 + 0.1 * k), base = q.clone().setY(-0.1), k2 = phone ? 0.7 : 1;
      stem([base, new Vector3(q.x + lean * 0.4, 4, q.z), new Vector3(q.x + lean * 1.4, 8.6, q.z), new Vector3(q.x + lean * 2.6, 13, q.z)], rad * k2, rad * 0.8 * k2, 1.55 + 0.2 * k, gold, () => 0, k * 0.7);
    });
    // the boughs reach in over the strips. Each grows its leaves at its rings
    const curves = BOUGH[g].map((pts, far) => {
      const points = pts.map(([x, y, d]) => put(g, phone ? (g ? x * 1.75 : 1 - (1 - x) * 1.75) : x, phone ? y * 0.4 + 0.082 : y, d, new Vector3()));
      const curve = stem(points, far ? 0.1 : 0.115, 0.026, 0.92, 0, (t) => t * t);
      const n = Math.floor(curve.getLength() / 0.92);
      for (let k = 1; k <= n * 2; k++) {
        const t = (k * 0.46) / curve.getLength(); if (t > 0.995) break;
        const at = curve.getPointAt(t), along = curve.getTangentAt(t), end = t > 0.86, down = end || rnd() < 0.36;
        const dir = new Vector3((rnd() - 0.5) * 0.7, down ? -0.35 - 0.3 * rnd() : 0.45 + 0.5 * rnd(), far ? -0.5 + rnd() * 0.7 : (rnd() - 0.55) * 1.1).addScaledVector(along, 0.75).normalize();
        spray(at, dir, 0.32 + 0.4 * rnd(), 3 + Math.floor(rnd() * 3), (far ? 0.78 : 0.72) * (end ? 1.15 : 1), t * t);
      }
      return curve;
    });
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new Float32BufferAttribute(U, 2)); geo.setAttribute('aStem', new Float32BufferAttribute(S, 4)); geo.setIndex(I);
    const stems = new Mesh(geo, stemMats[g]); stems.frustumCulled = false;
    const lg = leafGeo.clone(), fan = new InstancedMesh(lg, leafMats[g], leaves.length); fan.frustumCulled = false;
    const a = new Float32Array(leaves.length * 3);
    leaves.forEach(([m, tone, phase, w], k) => { fan.setMatrixAt(k, m); a.set([tone, phase, w], k * 3); });
    lg.setAttribute('aLeaf', new InstancedBufferAttribute(a, 3));
    root.add(stems, fan); groves[g] = [stems, fan];
    return curves;
  }

  const beams = BEAMS.flatMap((list, g) => list.map((at, k) => { const m = new Mesh(keep(new PlaneGeometry(1, 1)), make(beamVert, beamFrag, { uAt: { value: k + g * 3 } }, { transparent: true, depthWrite: false, blending: AdditiveBlending })); m.renderOrder = 8; m.frustumCulled = false; root.add(m); return { m, g, at }; }));

  function layout() {
    if (Math.abs(ctx.camera.aspect - laid) < 0.0005) return;
    laid = ctx.camera.aspect;
    const wide = phone ? 1 : Math.min(1, laid / 2.08);                           // a narrower window hangs smaller strips, so the gaps between them stay
    for (const g of [0, 1]) {
      poses[g] = rig.pose(cams[g]()); basis(g);
      const curves = grow(g);
      const [n0, n1, h0, h1] = corners[g], xs = groups[g].map((p) => table[g][p.i % table[g].length][0]);
      put(g, g ? wordsAt() - 0.02 : 0.075, g ? wordsY() - 0.04 : 0.3, 21, n0); put(g, g ? 0.945 : 0.33, g ? wordsY() + 0.21 : 0.55, 21, n1); put(g, Math.min(...xs) - 0.06, 0.1, 13, h0); put(g, Math.max(...xs) + 0.07, 0.95, 13, h1);
      for (const { m, g: of, at: [x, y, near, wide1] } of beams) if (of === g) { const d = phone ? near + 5 : near, h = 2 * d * TAN; put(g, x, y, d, m.position); m.scale.set(wide1 * h * 1.9, h * 1.75, 1); M.makeBasis(r, u3, v.copy(f).negate()); m.quaternion.setFromRotationMatrix(M); m.rotateZ(0.52); }
      for (const p of groups[g]) {
        const [x, y, h] = table[g][p.i % table[g].length], c = curves[p.far];
        // the place on its bough that lies over it
        let best = 0, off = 9;
        for (let k = 0; k <= 160; k++) { c.getPointAt(k / 160, v); q.subVectors(v, poses[g].pos); const d = q.dot(f), sx = poses[g].cx + q.dot(r) / (2 * d * TAN * ctx.camera.aspect); if (Math.abs(sx - x) < off) { off = Math.abs(sx - x); best = k / 160; } }
        c.getPointAt(best, p.anchor); p.bob = best * best;
        const d = q.subVectors(p.anchor, poses[g].pos).dot(f), H1 = 2 * d * TAN, k = wide;
        p.h = h * k * H1; p.w = p.h / TALL;
        put(g, x, y + (h * (1 - k)) / 2, d, v);
        p.L = Math.max(0.3, p.anchor.y - v.y);
        p.rest.copy(p.anchor); p.rest.y -= p.L + p.h / 2;
        p.face = Math.atan2(poses[g].pos.x - p.anchor.x, poses[g].pos.z - p.anchor.z) + (p.r[0] - 0.5) * 0.22;
        if (p.mesh) { p.group.remove(p.mesh); p.mesh.geometry.dispose(); }
        // (its thickness is a sheet of card: enough to catch a line of light on its edge)
        p.mesh = new Mesh(new BoxGeometry(p.w, p.h, 0.014, 1, 56, 1), p.mat); p.mesh.frustumCulled = false; p.group.add(p.mesh);
        p.mat.uniforms.uH.value = p.h;
      }
    }
  }

  // Everything is written and planted before the reader gets here, a little at a time while the page has nothing else to do
  let task = 0, planted = false;
  const later = window.requestIdleCallback ? (fn) => window.requestIdleCallback(fn, { timeout: 300 }) : (fn) => setTimeout(fn, 60), never = window.cancelIdleCallback || clearTimeout;
  function letter() {
    const p = strips.find((x) => !x.drawn);
    if (!p) return false;
    p.mat.uniforms.uFront.value = face(p, 0); p.mat.uniforms.uBack.value = face(p, 1); p.drawn = true;
    ctx.renderer.initTexture(p.mat.uniforms.uFront.value); ctx.renderer.initTexture(p.mat.uniforms.uBack.value);
    ctx.hush(400);
    if (strips.every((x) => x.drawn)) { blanks.clear(); inked = false; }          // (all written: the blank sheets can go)
    return true;
  }
  function early() {
    if (gone) return;
    if (!planted) { planted = true; ctx.hush(400); layout(); ctx.renderer.compile(root, ctx.camera, scene); } else if (!letter()) return;
    task = later(early);
  }

  // ---- petals and leaves on the wind
  const keepOut = [{ value: new Vector4(9, 9, 9, 9) }, { value: new Vector4(9, 9, 9, 9) }], corners = [0, 1].map(() => [0, 1, 2, 3].map(() => new Vector3()));
  const petals = (() => {
    const n = still ? 0 : small ? 60 : 190;
    const g = keep(new PlaneGeometry(1, 1.25, 4, 4)), pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i) / 1.25 + 0.5, w = Math.pow(Math.sin(Math.PI * Math.min(1, 0.08 + y * 0.86)), 0.75); pos.setX(i, x * w); pos.setZ(i, 0.55 * x * x * w - 0.22 * (y - 0.5) * (y - 0.5)); }
    g.computeVertexNormals();
    const a = new Float32Array(n * 3), b = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { a.set([rnd() * BOX[0], rnd() * BOX[1], rnd() * BOX[2]], i * 3); b.set([rnd(), rnd(), rnd(), rnd()], i * 4); }
    g.setAttribute('aAt', new InstancedBufferAttribute(a, 3)); g.setAttribute('aRnd', new InstancedBufferAttribute(b, 4));
    const m = keep(new InstancedMesh(g, make(petalVert, petalFrag, { uWords: keepOut[0], uHang: keepOut[1] }, { side: DoubleSide }), Math.max(1, n))); m.count = n; m.frustumCulled = false; root.add(m);
    return m;
  })();

  // ---- the wind, the turning
  let picked = null, held = 0, quiet = 0, here = 0, stop = -1, gust = 0, lastX = null, wind = 0;
  let turn = 0, lit = 0, drift = 0;
  const arrived = [-1, -1];
  const Q = new Quaternion(), A = new Vector3(), B = new Vector3(), C = new Vector3(), D = new Vector3(), K = new Vector3(), O = new Vector3(), BOTH = [0, 1];
  const spring = (p, key, vel, to, w, z, dt) => { p[vel] += (w * w * (to - p[key]) - 2 * z * w * p[vel]) * dt; p[key] += p[vel] * dt; };
  let nCord = 0;
  function rope(a, b, thick) { D.subVectors(b, a); const l = D.length(); if (l < 1e-4) return; Q.setFromUnitVectors(UP, D.multiplyScalar(1 / l)); M.compose(a, Q, C.set(thick, l, thick)); cords.setMatrixAt(nCord++, M); }

  function swing(p, dt, now) {
    const age = p.age, on = age >= 0;
    p.group.visible = on && p.drawn;
    if (!p.group.visible) return;
    const m = p.mat.uniforms;
    const show = p === now ? 1 : 0, mine = show && (p === picked || p.spot.over);
    p.hit.copy(p.rest); p.spot.w = p.w; p.spot.h = p.h;
    // the cord runs out, then the paper unrolls
    const fall = still ? 1 : clamp01(age / 0.55), bounce = 1 - Math.pow(1 - fall, 2.2) * Math.cos(fall * 7.2), open = still ? 1 : easeOut((age - 0.34) / UNROLL);
    const L = p.L * lerp(0.12, 1, bounce);
    m.uOpen.value = open >= 0.999 ? p.h * 1.01 : p.h * lerp(0.1, 1, open);
    p.group.scale.setScalar(still ? 1 : smooth(age / 0.16));
    // wind on the paper: a wave of it goes from left to right through the grove
    const t = ctx.time, wave = 0.5 * Math.sin(t * 0.83 - p.anchor.x * 0.33) + 0.32 * Math.sin(t * 1.61 - p.anchor.x * 0.5 + p.r[1] * 2) + 0.2 * Math.sin(t * 2.7 + p.r[2] * 9);
    if (!still) {
      const w0 = 1.9 - 0.25 * p.r[1], calm = 1 - 0.75 * p.near, step = Math.min(dt, 0.033);
      spring(p, 'sx', 'vx', (0.035 * wave + wind * 0.085) * calm * (phone ? 0.6 : 1), w0, 0.16 + 0.5 * p.near, step);
      spring(p, 'sz', 'vz', (0.05 * wave * (0.6 + p.r[2]) - Math.abs(wind) * 0.05) * calm, w0 * 1.1, 0.16 + 0.5 * p.near, step);
      spring(p, 'yaw', 'vy', show * Math.PI + (0.13 * Math.sin(t * 0.47 + p.r[0] * 9) + 0.1 * wave + wind * 0.12) * (1 - 0.85 * p.near) * (0.6 + 0.8 * p.r[1]), 4.1, 0.46 + 0.18 * p.near, step);
      p.near = damp(p.near, show, show ? 4.6 : 3.2, dt); p.up = damp(p.up, mine ? 1 : 0, 9, dt);
      p.lag = damp(p.lag, -p.vy * 0.05, 7, dt);
    } else { p.yaw = show * Math.PI; p.near = show; p.up = mine ? 1 : 0; }
    m.uTwist.value = p.lag; m.uFlex.value = 0.05 + p.sz * 1.1 + 0.05 * wave * (1 - p.near); m.uUp.value = p.up;
    // the head of the strip, at the end of its cord
    A.copy(p.anchor); A.y += bobs[p.g].value * p.bob;
    B.set(Math.sin(p.sx), 0, Math.sin(p.sz)).multiplyScalar(L).add(A); B.y = A.y - L * Math.cos(p.sx) * Math.cos(p.sz);
    let face = p.face;
    const e = smooth(p.near);
    if (e > 0.001) {
      // it comes nearer along the line you see it on, until it is large enough to read, and stays inside the window
      const cam = ctx.camera, cy = rig.cur.cy, cx = rig.cur.cx, want = (phone ? 0.5 : 0.76) + 0.025 * p.up;
      C.copy(B); C.y -= p.h / 2; C.applyMatrix4(cam.matrixWorldInverse);
      const d = -C.z, d2 = Math.min(d, p.h / (2 * TAN * want)), a2 = 2 * TAN * cam.aspect, half = want / 2, side = want / TALL / 2 / cam.aspect;
      const sx = Math.min((phone ? 0.97 : p.g ? wordsAt() - 0.035 : 0.952) - side, Math.max((phone ? 0.03 : p.g ? 0.02 : 0.335) + side, cx + C.x / d / a2)), top = phone ? 0.115 : 0.1, foot = phone ? 0.65 : 0.96, sy = Math.min(foot - half, Math.max(top + half, cy - C.y / d / (2 * TAN)));
      p.edge = sx + side; p.close = d2;
      // while you hold it, its button is all of it: where it hangs and where it came to
      if (mine || input.idle < 1.4) {
        K.copy(p.rest).applyMatrix4(cam.matrixWorldInverse); const dr = -K.z, hr = p.h / 2 / dr, h2 = p.h / 2 / d2, x2 = (sx - cx) * a2, y2 = (cy - sy) * 2 * TAN, x1 = K.x / dr, y1 = K.y / dr;
        const l = Math.min(x1 - hr / TALL, x2 - h2 / TALL), rt = Math.max(x1 + hr / TALL, x2 + h2 / TALL), b = Math.min(y1 - hr, y2 - h2), tp = Math.max(y1 + hr, y2 + h2);
        p.hit.set(((l + rt) / 2) * dr, ((b + tp) / 2) * dr, -dr).applyMatrix4(cam.matrixWorld); p.spot.w = (rt - l) * dr; p.spot.h = (tp - b) * dr;
      }
      C.set((sx - cx) * a2 * d2, (cy - sy) * 2 * TAN * d2, -d2).applyMatrix4(cam.matrixWorld); C.y += p.h / 2;
      B.lerp(C, e);
      face = lerp(face, Math.atan2(cam.position.x - B.x, cam.position.z - B.z), e);
    }
    p.group.position.copy(B); p.live.copy(B); p.live.y -= p.h / 2;
    p.group.rotation.set(-p.sz * 1.25 * (1 - e), face + p.yaw + (still ? 0 : (1 - easeOut(age / 1.7)) * (p.r[0] < 0.5 ? -2.2 : 2.2)), p.sx * 1.25 * (1 - 0.8 * e));
    // the cord: round the bough, down to its knot, and through the hole from both sides
    p.group.updateMatrixWorld();
    const s = p.w * p.group.scale.x;
    C.set(0, p.w * 0.17, 0).applyMatrix4(p.group.matrixWorld); K.copy(C);
    rope(A, K, 0.0135);
    O.copy(K); O.y -= 0.05 * s; K.y += 0.05 * s; rope(O, K, 0.034 * s + 0.006); K.y -= 0.05 * s;
    O.set(0, -HOLE[0] * p.w, 0.014).applyMatrix4(p.group.matrixWorld); rope(K, O, 0.012);
    O.set(0, -HOLE[0] * p.w, -0.014).applyMatrix4(p.group.matrixWorld); rope(K, O, 0.012);
  }

  // ---- Skydive: a mouse pointer under a parachute. It comes down, and it clicks the strips for you
  const chute = (() => {
    const group = new Group(), cloth = new Group(), mat = make(chuteVert, chuteFrag, {}, { side: DoubleSide });
    group.visible = false; group.add(cloth); root.add(group);
    const CREAM = new Color('#FFF6E2'), RED = new Color('#CC4527'), DARK = new Color('#1C120D');
    {
      const P = [], U = [], K1 = [], I = [], A1 = 8, T1 = 10, LOW = 1.36;
      for (let g = 0; g < GORES; g++) {
        const at = P.length / 3, c = g % 2 ? RED : CREAM;
        for (let i = 0; i <= T1; i++) for (let k = 0; k <= A1; k++) {
          const w = (i / T1) * LOW, belly = Math.sin((Math.PI * k) / A1), az = ((g + k / A1) / GORES) * 2 * Math.PI, rad = (CLOTH * Math.sin(w) * (1 + 0.07 * belly * (i / T1))) / Math.sin(LOW);
          P.push(rad * Math.cos(az), DOME * ((Math.cos(w) - Math.cos(LOW)) / (1 - Math.cos(LOW)) + 0.17 * belly * Math.pow(i / T1, 5)), rad * Math.sin(az)); U.push(k / A1, i / T1); K1.push(c.r, c.g, c.b);
          if (i && k) { const b = at + i * (A1 + 1) + k; I.push(b, b - 1, b - A1 - 2, b, b - A1 - 2, b - A1 - 1); }
        }
      }
      const geo = keep(new BufferGeometry());
      geo.setAttribute('position', new Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new Float32BufferAttribute(U, 2)); geo.setAttribute('aCol', new Float32BufferAttribute(K1, 3)); geo.setIndex(I); geo.computeVertexNormals();
      const m = new Mesh(geo, mat); m.position.y = RIG; m.frustumCulled = false; cloth.add(m);
    }
    // the pointer: dark card, on a wider piece of cream card. Its tip is where the cords meet
    const k = 0.00155, shape = new Shape();
    [[0, 0], [0, 44], [11, 34], [18, 50], [27, 46], [20, 31], [34, 30]].forEach(([x, y], n) => (n ? shape.lineTo(x * k, -y * k) : shape.moveTo(0, 0))); shape.closePath();
    const arrow = new Group(); group.add(arrow);
    for (const [c, options, z] of [[CREAM, { depth: 3 * k, bevelEnabled: true, bevelSize: 4.2 * k, bevelThickness: 1.4 * k, bevelSegments: 2 }, -1.5 * k], [DARK, { depth: 8 * k, bevelEnabled: false }, -4 * k]]) {
      const geo = keep(new ExtrudeGeometry(shape, options)), n = geo.attributes.position.count, a = new Float32Array(n * 3), uv = geo.attributes.uv;
      for (let q1 = 0; q1 < n; q1++) { a.set([c.r, c.g, c.b], q1 * 3); uv.setXY(q1, 0.5, -1); }
      geo.setAttribute('aCol', new Float32BufferAttribute(a, 3));
      const m = new Mesh(geo, mat); m.position.z = z; m.frustumCulled = false; arrow.add(m);
    }
    // the click: short strokes round the tip
    const geo = keep(new BufferGeometry()), P = [], I = [];
    for (let n = 0; n < 9; n++) { const a = (n / 9) * 6.2832 + 0.35, c = Math.cos(a), s = Math.sin(a), b = n * 4; for (const [rad, w] of [[0.62, -1], [0.62, 1], [1, 1], [1, -1]]) P.push(c * rad - s * w * 0.045, s * rad + c * w * 0.045, 0); I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    geo.setAttribute('position', new Float32BufferAttribute(P, 3)); geo.setIndex(I);
    const tick = new Mesh(geo, make('void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', tickFrag, { uInk: { value: new Color() }, uA: { value: 0 } }, { transparent: true, depthTest: false, depthWrite: false }));
    tick.renderOrder = 30; tick.frustumCulled = false; tick.visible = false; root.add(tick);
    return { group, cloth, arrow, tick, x: 0, y: -1, d: 11.5, vx: 0, vy: 0, lean: 0, press: 9, down: false, spin: 0 };
  })();
  const size = phone ? 0.74 : 1, HOME = phone ? WAITS_PHONE : WAITS, COME = phone ? COMES_PHONE : COMES;
  // from shares of the window, d away, to the world
  function spotAt(x, y, d, out) { const cam = ctx.camera; return out.set((x - rig.cur.cx) * 2 * TAN * cam.aspect * d, (rig.cur.cy - y) * 2 * TAN * d, -d).applyMatrix4(cam.matrixWorld); }
  function click(p) {
    chute.press = 0; p.vz -= 0.5;
    const c = chute.tick; c.material.uniforms.uInk.value.set(WASHI[p.co][2]); spotAt(chute.x, chute.y, chute.d - 0.05, c.position); c.quaternion.copy(ctx.camera.quaternion);
  }
  // to: the strip it is after. held: that strip is turned round, and it waits beside it
  function fly(dt, on, to, held1, busy) {
    const c = chute;
    if (!on && (still || c.y < -0.24)) { c.group.visible = c.tick.visible = false; c.down = false; c.x = COME[0]; c.y = -0.28; c.vx = c.vy = 0; c.press = 9; return; }
    const wait = !phone && low() ? 0.47 : HOME[1]; let x = HOME[0], y = wait + 0.012 * Math.sin(ctx.time * 0.9), d = 11.5;
    if (!on) { x = c.x + 0.02; y = -0.4; } else if (still) { c.x = x; c.y = wait; } else if (!c.down) { x = COME[0]; y = COME[1]; if (c.y > COME[1] - 0.1) c.down = true; } else if (to) {
      if (held1 && to.near > 0.12) { x = to.edge + (phone ? -0.005 : 0.014); y = phone ? 0.685 : 0.8; d = Math.min(d, to.close - 0.25); if (phone) x = Math.min(0.9, x); else if (low()) x = Math.min(wordsAt() - 0.05, x); }
      else if (!held1) { v.copy(to.live).project(ctx.camera); const h = to.h / (2 * TAN * ctx.camera.position.distanceTo(to.live)); x = 0.5 + v.x / 2 + (0.2 * h) / TALL / ctx.camera.aspect; y = 0.5 - v.y / 2 + Math.max(0.29 * h, 0.13 * size); }      // (under the name, so the name stays in sight)
      else { x = c.x; y = c.y; }
    } else if (!turn && !busy) { x = COME[0]; y = COME[1] + 0.012 * Math.sin(ctx.time * 0.9); }
    if (!still) {
      const step = Math.min(dt, 0.033), w = 4.3;
      c.vx += (w * w * (x - c.x) - 1.75 * w * c.vx) * step; c.vy += (w * w * (y - c.y) - 1.75 * w * c.vy) * step;
      c.vx = Math.max(-0.7, Math.min(0.7, c.vx)); c.vy = Math.max(-0.8, Math.min(c.down ? 0.8 : 0.42, c.vy));       // (it falls slowly: it has a parachute)
      c.x += c.vx * step; c.y += c.vy * step; c.d = damp(c.d, d, 5, dt); c.press += dt;
      c.lean = damp(c.lean, Math.max(-0.5, Math.min(0.5, c.vx * 1.15)) + wind * 0.09 + 0.05 * Math.sin(ctx.time * 1.1), 5, dt); c.spin += dt * (0.22 + 0.9 * Math.abs(c.vx));
    } else c.d = d;
    const s = 2 * TAN * c.d * size, g = c.group;
    g.visible = true; spotAt(c.x, c.y, c.d, g.position); g.quaternion.copy(ctx.camera.quaternion); g.scale.setScalar(s);
    c.cloth.rotation.set(0.2, 0, -c.lean - 0.06); c.cloth.children[0].rotation.y = c.spin;
    const push = c.press < 0.34 ? Math.sin((c.press / 0.34) * Math.PI) : 0;
    c.arrow.rotation.set(0, 0.16 * Math.sin(ctx.time * 0.8), c.lean * 0.45); c.arrow.scale.setScalar(1 - 0.2 * push);
    const k = clamp01((c.press - 0.08) / 0.5), m = c.tick; m.visible = c.press > 0.08 && k < 1;
    if (m.visible) { m.scale.setScalar(s * lerp(0.012, 0.05, easeOut(k))); m.material.uniforms.uA.value = 1 - smooth((k - 0.45) / 0.55); }
    // its cords, from the hem of the cloth to the tip
    g.updateMatrixWorld();
    O.set(0, 0, 0).applyMatrix4(g.matrixWorld);
    for (let n = 0; n < GORES; n++) { const a = (n / GORES) * 2 * Math.PI; K.set(CLOTH * Math.cos(a), 0, CLOTH * Math.sin(a)).applyMatrix4(c.cloth.children[0].matrixWorld); rope(O, K, 0.0009 * s); }
  }

  return {
    stops: walk.stops,
    leave() {
      walk.leave(); touch.leave(); root.visible = false; picked = null; stop = -1; here = 0; quiet = 0; turn = 0; lit = 0; chute.y = -1; chute.down = false; chute.group.visible = chute.tick.visible = false; arrived[0] = arrived[1] = -1; lastX = null; gust = 0;
      for (const p of strips) { p.age = -1; p.near = p.up = p.yaw = p.vy = p.sx = p.vx = p.sz = p.vz = p.lag = 0; p.li.classList.remove('is-on'); p.spot.el.style.zIndex = ''; p.turned = false; }
    },
    update(t, dt, u) {
      walk.update(u);
      root.visible = true;
      for (const tw of row.towers) { tw.show = 0; tw.lid.show = 0; }
      layout();
      // (whatever is not written yet: one strip a frame)
      if (inked) { if (still) while (letter()); else letter(); }

      const i = walk.i;
      if (i !== stop) { stop = i; here = 0; quiet = 0; turn = 0; lit = 0; picked = null; } else if (i >= 0) { lit += dt; if (arrived[i] >= 0) here += dt; }
      // they fall one after the other once you are nearly there, the nearest first, and hang there from then on
      for (const g of BOTH) {
        if (arrived[g] >= 0) arrived[g] += dt;
        else if ((i === g && (Math.abs(walk.f - g) < 0.2 || lit > 0.9)) || walk.f > g + 0.6) {
          let all = true; for (const p of groups[g]) if (!p.drawn) all = false;
          if (all) arrived[g] = still || walk.f > g + 0.6 ? 99 : 0;
        }
        for (const p of groups[g]) p.age = arrived[g] < 0 ? -1 : arrived[g] - (0.12 + p.i * DROP);
      }
      // whose turn is it? The one you touch, else one after the other: the wind turns the models, the parachute clicks the rest
      let over = null;
      for (const p of strips) { p.spot.on = i === p.g && p.age > 0.9; if (p.spot.on && p.spot.over && p.spot.hover > 0.35) over = p; }
      if (picked && (held += dt) > 12) picked = null;                                // (a strip you left open goes back by itself)
      const list = i >= 0 ? groups[i] : null, lead = i === 1 && !still ? LEAD : 0, each = SHOW + lead;
      if (over || picked) { if (quiet && turn) turn = (Math.floor(turn / each) + (turn % each > lead ? 1 : 0)) * each; quiet = 0; } else if (i >= 0) quiet += dt;
      const run = list && here > READ[i] && quiet > 1.4;
      if (run) turn += dt;
      const k0 = Math.floor(turn / each), part = turn % each, open = part >= lead && part < each - 0.45;
      const now = over || picked || (run && open ? list[k0 % list.length] : null);
      for (const p of strips) {
        const on = p === now; if (on === p.turned) continue;
        p.turned = on; p.li.classList.toggle('is-on', on); p.spot.el.style.zIndex = on ? '2' : '';
        if (on && lead && !over && !picked) click(p);
      }

      // the wind: its own slow breath, and the one your mouse makes
      let dx = 0;
      if (!still) {
        if (lastX !== null && input.moved) { dx = Math.max(-0.5, Math.min(0.5, input.tx - lastX)); gust = Math.max(-2, Math.min(2, gust + dx * 1.7)); }
        lastX = input.tx; gust *= Math.exp(-1.15 * dt);
        const s = ctx.time, rush = Math.sin(Math.PI * clamp01(walk.f)); wind = damp(wind, 0.12 + 0.24 * Math.sin(s * 0.37) + 0.18 * Math.sin(s * 0.91 + 2) + gust + 0.3 * input.x - 0.9 * rush, 3.5, dt);
        // while you walk from one grove to the other a wind of leaves goes with you, and back again when you go back
        drift += (0.75 + wind * 1.7) * dt; own.uDrift.value.x = drift - 11 * walk.f; own.uDrift.value.z += 0.12 * wind * dt; own.uRush.value = rush;
        own.uWind.value = wind;
        own.uShadeAt.value.set(0.012 * Math.sin(s * 0.8) + 0.02 * wind, 0.01 * Math.sin(s * 0.63 + 1));
      }
      // where the words and the strips are in the window now, for the petals
      const seen = corners[walk.f > 0.5 ? 1 : 0];
      for (const k of BOTH) {
        if (phone && !k) { keepOut[0].value.set(-1.2, -1.2, 1.2, -0.52); continue; }                // (on a phone the words are the foot of the page)
        v.copy(seen[k * 2]).project(ctx.camera); q.copy(seen[k * 2 + 1]).project(ctx.camera); keepOut[k].value.set(v.x, q.y, q.x, v.y);
      }
      nCord = 0;
      for (const g of BOTH) {
        // the bough gives a little as each strip lands
        let bob = still ? 0 : 0.045 * Math.sin(ctx.time * 0.9 + g) + 0.03 * wind;
        for (const p of groups[g]) if (p.age > 0 && p.age < 3) bob -= 0.12 * Math.exp(-p.age * 2.2) * Math.sin(p.age * 8.5);
        bobs[g].value = bob;
      }
      for (const p of strips) {
        let near = 0;
        if (dx && p.spot.on) { v.copy(p.rest).project(ctx.camera); const a = (v.x - input.tx) * ctx.camera.aspect, b = v.y + input.ty; near = dx * Math.exp(-(a * a + b * b) / 0.3) * 6; }
        if (near) p.vx += near * 0.55;
        swing(p, dt, now);
      }
      // the parachute: to the next strip, a click, then it waits beside it. While you touch something it keeps out of your way
      const aim = run && !over && !picked && lead ? (part < each - 0.5 ? list[k0 % list.length] : list[(k0 + 1) % list.length]) : null;
      fly(dt, i === 1 && (still ? here >= 0 : here > 0.5), aim, open, over || picked);
      cords.count = nCord; cords.instanceMatrix.needsUpdate = true;
      touch.update(dt);
    },
    dispose() {
      gone = true; never(task);
      walk.dispose(); touch.dispose(); scene.remove(root);
      for (const g of groves) if (g) for (const m of g) { m.geometry.dispose(); if (m.isInstancedMesh) m.dispose(); }
      for (const p of strips) if (p.mesh) p.mesh.geometry.dispose();
      for (const x of trash) x.dispose();
    },
  };
}
