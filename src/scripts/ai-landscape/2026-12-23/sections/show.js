// Who wins what: an evening at the paper theatre. A red curtain parts on the five stacks. Then ten short acts: the stacks
// ride the stage up or down to their places (tallest first, one that did not take part goes under the boards), the winner's
// figure hops down to the front into the spotlight, the thing the contest is about comes down on a string with its sign,
// and a rosette pins itself on. On the way to the next act the rosette flies to the winner's stack and stays there, so at
// the bow you see that everybody took something home and nobody took it all. Across from the winner hang two pieces of
// paper scenery: what the contest is made of, and where people vote, the two they choose between. And each contest sheds its
// own bits of paper (braces, ticks, letters, bubbles). All of it follows the scroll, with a little weight of its own: one
// turn of the wheel would otherwise flick it over in a tenth of a second. Only the arrivals (the landing, the swing, the
// pin, the confetti) run on a clock that starts when an act has come to rest.
import { AdditiveBlending, BufferGeometry, CanvasTexture, Color, DoubleSide, Float32BufferAttribute, Group, InstancedBufferAttribute, InstancedMesh, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, ShaderMaterial, SphereGeometry, SRGBColorSpace, Vector3 } from 'three';
import { backOut, clamp01, damp, easeIO, lerp, smooth, span } from '../core/clock.js';
import { $, $$ } from '../core/dom.js';
import { createTouch } from '../core/touch.js';
import { createWalk } from '../core/walk.js';
import { CLOSED, FLOOR, SEMI } from '../scene/stack.js';
import { world } from '../worlds/index.js';

const TAN = 2 * Math.tan((12 * Math.PI) / 180), N = 5;
const LOFTY = CLOSED + (FLOOR.n - 1) * (SEMI - FLOOR.gap0);         // a stack that takes a deep breath: the winner's
const STEP = 0.46;                                                  // from one place to the next
// each figure: where its feet are in its picture and how tall it is there, how tall it stands on its stack and in front, where the rosette goes (shares of its height, from its feet)
const FIG = {
  anthropic: { foot: 0.888, tall: 0.775, small: 1.5, big: 3.5, pin: [0.3, 0.24] },
  openai: { foot: 0.972, tall: 0.946, small: 1.72, big: 4.0, pin: [0.3, 0.32] },
  google: { foot: 0.974, tall: 0.947, small: 1.6, big: 4.1, pin: [0.13, 0.33] },
  meta: { foot: 0.972, tall: 0.947, small: 1.66, big: 3.9, pin: [0.24, 0.3] },
  xai: { small: 1.5, big: 3.6, pin: [0.2, 0.3] },
};
// each thing: where its string is tied (shares of its picture) and how tall it hangs
const THING = {
  'show-1': [0.8, 0.02, 2.7], 'show-2': [0.33, 0.01, 2.4], 'show-3': [0.86, 0.02, 2.6], 'show-4': [0.62, 0.02, 2.4], 'show-5': [0.5, 0.01, 2.7], 'show-6': [0.5, 0.06, 2.7],
  'show2-1': [0.5, 0.01, 2.7], 'show2-2': [0.5, 0.1, 2.7], 'show2-3': [0.5, 0.01, 2.7], 'show2-4': [0.5, 0.02, 2.6],
};
// where the camera sits for each act: degrees around, how far, how high. (Past 13 degrees, and the pointer adds 3.5 more, the
// painted wall ends inside the window)
const SEATS = [[-10, 27, 1.5], [11, 26, 5.4], [-12.5, 27.5, 1.4], [6, 25.5, 7.4], [12.5, 27.5, 2.4], [-11, 26, 5.8], [-4, 28, 1.4], [12.5, 26, 4.6], [-12.5, 27, 1.5], [9, 25.5, 7.0]];
// the scenery of each act: two cut-outs, what the contest is made of. With a third entry people choose between the two:
// how much of its light the one they leave keeps (a near tie keeps most of it)
const SCENERY = {
  code: ['windows-4', 'built-1'], documents: ['obj-repos', 'hear-1'], handoff: ['desks-5', 'errand-2'], research: ['desks-1', 'shop-3'], hard: ['desks-4', 'hearb-2'],
  write: ['hearb-1', 'hear-1', 0.8], picture: ['hear-2', 'desks-2', 0.42], video: ['hear-4', 'desks-3', 0.5], talk: ['hear-3', 'hearb-4'], now: ['windows-3', 'show2-5'],
};
// the bits of paper each contest sheds: three kinds, and whether they rise like bubbles and notes
const RISE = ['hard', 'talk'];
const CLEAR = ['picture', 'video'];                                 // the wins the words call clear: these get confetti
const PAPERS = ['#E8B94A', '#D8483C', '#F6E7C4', '#7FA8C9', '#8DAE7C', '#F0A35E'];
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

const jump = (x, d, y) => (x > 0 && x < d ? Math.sin((Math.PI * x) / d) * y : 0);      // up and down once, in d seconds

function picture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4;
  return t;
}
const grain = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() > 0.5 ? `rgba(255,230,200,${a})` : `rgba(30,0,0,${a})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 3); } };

// The crest on the closed curtain, its right half (each leaf carries one, so it splits down the middle): a cup in a ring of leaves
const drawCrest = (g, w, h) => {
  g.translate(0, h / 2); g.scale(h / 512, h / 512); g.lineJoin = g.lineCap = 'round';
  const gold = g.createLinearGradient(0, -240, 60, 240); gold.addColorStop(0, '#FFE2A0'); gold.addColorStop(0.45, '#EDB64E'); gold.addColorStop(1, '#B9782A');
  g.strokeStyle = gold; g.fillStyle = gold;
  g.lineWidth = 11; g.beginPath(); g.arc(0, 0, 236, -Math.PI / 2, Math.PI / 2); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 218, -Math.PI / 2, Math.PI / 2); g.stroke();
  for (let i = 0; i < 9; i++) {                                     // the leaves, up the side
    const a = 1.32 - i * 0.235;
    for (const o of [-1, 1]) { g.save(); g.translate(178 * Math.cos(a), 178 * Math.sin(a)); g.rotate(a - Math.PI / 2 + o * 0.62); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(13, -20, 0, -46); g.quadraticCurveTo(-13, -20, 0, 0); g.fill(); g.restore(); }
  }
  g.lineWidth = 13; g.beginPath(); g.moveTo(84, -92); g.bezierCurveTo(146, -100, 138, -8, 54, 6); g.stroke();
  g.beginPath(); g.moveTo(-4, -118); g.lineTo(98, -118); g.bezierCurveTo(98, -20, 66, 30, 17, 44); g.lineTo(15, 76); g.bezierCurveTo(20, 94, 46, 98, 58, 104); g.lineTo(58, 126); g.lineTo(-4, 126); g.closePath(); g.fill();
  g.globalCompositeOperation = 'destination-out';
  g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 16 : 38, a = -Math.PI / 2 + (i * Math.PI) / 5; g.lineTo(r * Math.cos(a), -52 + r * Math.sin(a)); } g.closePath(); g.fill();
  g.fillRect(-4, -102, 88, 5); g.fillRect(-4, 108, 46, 5);
};
// The bits of paper, three for each contest, on one sheet of 8 by 4 squares
const GOLD = '#F2B94A', CREAM = '#FBEFD2', RED = '#D9503C', GREEN = '#7FB08A', BLUE = '#7FA8C9';
const type = (t, c, face = '400 92px "League Gothic"') => (g) => { g.font = face; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, 0, 6); };
const sheet = (c, bars) => (g) => { g.rotate(-0.1); g.fillStyle = c; g.fillRect(-30, -40, 60, 80); g.shadowColor = 'transparent'; if (bars) [[-20, 14, RED], [-5, 30, GOLD], [10, 44, GREEN]].forEach(([x, t, k]) => { g.fillStyle = k; g.fillRect(x, 28 - t, 11, t); }); else { g.fillStyle = 'rgba(70,50,40,.55)'; for (let i = 0; i < 5; i++) g.fillRect(-21, -28 + i * 13, i === 4 ? 24 : 42, 4); } };
const tick = (c) => (g) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = '#2A1A10'; g.lineWidth = 11; g.beginPath(); g.moveTo(-19, 2); g.lineTo(-5, 17); g.lineTo(20, -15); g.stroke(); };
const bubble = (c) => (g) => { g.shadowColor = 'transparent'; g.globalAlpha = 0.5; g.fillStyle = c; g.beginPath(); g.arc(0, 0, 38, 0, 7); g.fill(); g.globalAlpha = 1; g.strokeStyle = c; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#FFFFFF'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 24, 3.4, 4.5); g.stroke(); };
const dab = (c) => (g) => { g.fillStyle = c; g.beginPath(); g.moveTo(-42, 6); g.bezierCurveTo(-46, -34, 4, -44, 30, -26); g.bezierCurveTo(56, -8, 34, 36, 4, 30); g.bezierCurveTo(-14, 26, -38, 40, -42, 6); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-26, -4); g.quadraticCurveTo(-6, -24, 20, -14); g.stroke(); };
const frame = (g) => { g.fillStyle = '#1E1A20'; g.fillRect(-44, -36, 88, 72); g.shadowColor = 'transparent'; g.fillStyle = CREAM; g.fillRect(-32, -20, 64, 40); for (let i = 0; i < 5; i++) for (const y of [-32, 25]) g.fillRect(-38 + i * 17, y, 9, 7); };
const play = (c) => (g) => { g.fillStyle = c; g.beginPath(); g.moveTo(-26, -36); g.lineTo(38, 0); g.lineTo(-26, 36); g.closePath(); g.lineWidth = 8; g.strokeStyle = c; g.stroke(); g.fill(); };
const tune = (c, two) => (g) => { g.fillStyle = g.strokeStyle = c; g.lineWidth = 7; const head = (x, y) => { g.beginPath(); g.ellipse(x, y, 14, 10, -0.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + 11, y - 2); g.lineTo(x + 11, y - 58); g.stroke(); }; if (two) { head(-26, 28); head(16, 22); g.lineWidth = 12; g.beginPath(); g.moveTo(-15, -28); g.lineTo(27, -34); g.stroke(); } else { head(-8, 28); g.beginPath(); g.moveTo(3, -30); g.quadraticCurveTo(32, -16, 22, 10); g.stroke(); } };
const waves = (c) => (g) => { g.strokeStyle = c; g.lineWidth = 9; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-30, 0, 16 + i * 21, -0.75, 0.75); g.stroke(); } };
const BITS_OF = {
  code: [type('{', GOLD), type('}', CREAM), type('</>', GREEN, '400 62px "League Gothic"')], documents: [sheet(CREAM), sheet('#F3D9A2'), sheet(CREAM, true)], handoff: [tick(GREEN), tick(GOLD), tick(CREAM)],
  research: [type('?', GOLD), type('\u201C', CREAM, '400 150px "Instrument Serif"'), type('\u00A7', '#E7946A', '400 84px "Instrument Serif"')], hard: [bubble('#7FD6A0'), bubble('#C9F0B8'), bubble('#8FD0E8')],
  write: [type('a', CREAM, 'italic 400 96px "Instrument Serif"'), type('g', GOLD, 'italic 400 96px "Instrument Serif"'), type('&', '#E7946A', 'italic 400 88px "Instrument Serif"')], picture: [dab(RED), dab(GOLD), dab(BLUE)],
  video: [frame, play(GOLD), play(RED)], talk: [tune(GOLD), tune(CREAM, true), waves('#E7946A')], now: [sheet(CREAM), type('!', RED), type('?', GOLD)],
};
const drawBits = (ids) => (g, w) => ids.forEach((id, i) => (BITS_OF[id] || BITS_OF.code).forEach((draw, m) => {
  const n = i * 3 + m, c = w / 8;
  g.save(); g.translate(((n % 8) + 0.5) * c, (Math.floor(n / 8) + 0.5) * c); g.scale(c / 128, c / 128); g.lineCap = g.lineJoin = 'round';
  g.shadowColor = 'rgba(12,4,0,.5)'; g.shadowBlur = 5; g.shadowOffsetY = 3; draw(g); g.restore();
}));
// The curtain: two leaves of red paper folded like a fan. Closed they fill the window, open they are pressed together at the
// sides, gathered in at the waist. Folds, hem, fringe and the footlights are worked out in the shader; the crest is a picture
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
    float d = length(vec2(fract(q.x) - 0.5, q.y * 0.6)), ring = smoothstep(0.03, 0.05, abs(d - 0.44)) * smoothstep(0.03, 0.05, abs(d - 0.27)) * smoothstep(0.03, 0.05, abs(d - 0.12));
    float band = step(0.42, y) * step(y, 0.92), line = step(1.02, y) * step(y, 1.08), fringe = step(y, 0.36) * step(0.3, fract(vQ.z * 8.0)) * step(0.05 + 0.08 * h(vec2(floor(vQ.z * 8.0), 1.0)), y);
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
// The sign under a thing: the contest's name on a card of cream paper, hanging on two short cords
const drawSign = (text) => (g, w, h) => {
  const top = 74;
  g.strokeStyle = '#C89A4A'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, 2); g.lineTo(62, top + 14); g.moveTo(w / 2, 2); g.lineTo(w - 62, top + 14); g.stroke();
  g.save(); g.shadowColor = 'rgba(10,4,0,.55)'; g.shadowBlur = 16; g.shadowOffsetY = 7;
  g.beginPath(); g.moveTo(20, top); for (let x = 20; x <= w - 20; x += 14) g.lineTo(x, top + 2.4 * Math.sin(x * 0.7)); g.lineTo(w - 19, h - 26); for (let x = w - 20; x >= 20; x -= 14) g.lineTo(x, h - 26 + 2.4 * Math.sin(x * 0.9)); g.closePath();
  g.fillStyle = '#F8ECCF'; g.fill(); g.restore();
  g.strokeStyle = 'rgba(180,83,42,.65)'; g.lineWidth = 3; g.strokeRect(33, top + 13, w - 66, h - 26 - top - 26);
  grain(g, w, h, 0, 0);
  g.fillStyle = '#C89A4A'; for (const x of [62, w - 62]) { g.beginPath(); g.arc(x, top + 14, 6, 0, 7); g.fill(); }
  let px = 82; g.textAlign = 'center'; g.textBaseline = 'middle';
  const face = () => { g.font = `400 ${px}px "League Gothic"`; if ('letterSpacing' in g) g.letterSpacing = `${px * 0.055}px`; };
  face(); while (g.measureText(text).width > w - 110 && px > 40) { px -= 4; face(); }
  g.fillStyle = '#2A1A10'; g.fillText(text, w / 2 + px * 0.027, (top + h - 26) / 2 + px * 0.05);
};
// A paper lantern of the finale, and the light around one
const drawLantern = (g, w, h) => {
  const cx = w / 2, cy = h * 0.46, rx = w * 0.4, ry = h * 0.31;
  g.strokeStyle = '#D9AE62'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx, cy - ry); g.stroke();
  const a = g.createRadialGradient(cx, cy + ry * 0.15, 4, cx, cy, rx * 1.1); a.addColorStop(0, '#FFF6D2'); a.addColorStop(0.45, '#FFD98A'); a.addColorStop(0.82, '#F39A45'); a.addColorStop(1, '#C75A24');
  g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fillStyle = a; g.fill();
  g.save(); g.clip(); g.strokeStyle = 'rgba(140,56,14,.42)'; g.lineWidth = 2.4;
  for (let i = -4; i <= 4; i++) { const y = cy + (i / 4.6) * ry; g.beginPath(); g.ellipse(cx, y - 5, rx, 9, 0, 0, Math.PI); g.stroke(); }
  g.restore();
  g.fillStyle = '#3A1C12'; for (const s of [-1, 1]) g.fillRect(cx - w * 0.17, cy + s * ry - 8, w * 0.34, 16);
  g.fillStyle = '#C89A4A'; for (const s of [-1, 1]) g.fillRect(cx - w * 0.17, cy + s * ry - 2, w * 0.34, 3);
  g.strokeStyle = '#C8323A'; g.lineWidth = 3.4; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(cx + i * 1.5, cy + ry + 8); g.lineTo(cx + i * 4.5, h - 8 - Math.abs(i) * 3); g.stroke(); }
};
const drawGlow = (g, w, h) => { const a = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); a.addColorStop(0, 'rgba(255,190,100,.55)'); a.addColorStop(0.3, 'rgba(255,160,70,.2)'); a.addColorStop(1, 'rgba(255,140,50,0)'); g.fillStyle = a; g.fillRect(0, 0, w, h); };
// A guest in the row before you, from behind: head, ears, shoulders, dark against the stage with the light on its edge
const drawGuest = (kind) => (g, w, h) => {
  const cx = w / 2, r = w * 0.155, y = h * 0.4;
  const body = () => {
    g.beginPath();
    g.moveTo(cx - w * 0.36, h); g.bezierCurveTo(cx - w * 0.36, h * 0.72, cx - w * 0.2, h * 0.63, cx - r * 0.56, h * 0.61); g.lineTo(cx - r * 0.5, y); g.lineTo(cx + r * 0.5, y); g.lineTo(cx + r * 0.56, h * 0.61); g.bezierCurveTo(cx + w * 0.2, h * 0.63, cx + w * 0.36, h * 0.72, cx + w * 0.36, h); g.closePath();
    g.moveTo(cx + r, y); g.bezierCurveTo(cx + r, y + r * 1.25, cx - r, y + r * 1.25, cx - r, y); g.bezierCurveTo(cx - r, y - r * 1.4, cx + r, y - r * 1.4, cx + r, y);
    for (const s of [-1, 1]) { g.moveTo(cx + s * r * 1.12, y + r * 0.1); g.ellipse(cx + s * r * 0.98, y + r * 0.12, r * 0.16, r * 0.26, 0, 0, 7); }
    if (kind === 0) { g.moveTo(cx + r * 0.42, y - r * 1.28); g.ellipse(cx, y - r * 1.28, r * 0.44, r * 0.38, 0, 0, 7); }
    if (kind === 1) for (const s of [-1, 1]) { g.moveTo(cx + s * r * 0.12, y - r * 0.9); g.lineTo(cx + s * r * 0.86, y - r * 1.62); g.lineTo(cx + s * r * 1.0, y - r * 0.3); g.closePath(); }
    if (kind === 2) { g.moveTo(cx - r * 1.75, y - r * 0.28); g.quadraticCurveTo(cx - r * 0.3, y - r * 1.2, cx, y - r * 1.75); g.quadraticCurveTo(cx + r * 0.3, y - r * 1.2, cx + r * 1.75, y - r * 0.28); g.quadraticCurveTo(cx, y - r * 0.02, cx - r * 1.75, y - r * 0.28); g.closePath(); }
    if (kind === 4) { g.moveTo(cx - r * 0.2, y - r * 0.9); g.quadraticCurveTo(cx - r * 1.5, y - r * 1.7, cx - r * 1.3, y - r * 0.7); g.closePath(); g.moveTo(cx + r * 0.2, y - r * 0.9); g.quadraticCurveTo(cx + r * 1.5, y - r * 1.7, cx + r * 1.3, y - r * 0.7); g.closePath(); }
  };
  g.save(); g.shadowColor = 'rgba(255,170,88,.95)'; g.shadowBlur = 7; g.shadowOffsetY = -3; body(); g.fillStyle = '#20131F'; g.fill(); g.restore();
  body(); const d = g.createLinearGradient(0, h * 0.2, 0, h); d.addColorStop(0, '#2A1822'); d.addColorStop(0.5, '#1A1020'); d.addColorStop(1, '#0E0916'); g.fillStyle = d; g.fill();
  if (kind === 0) { g.strokeStyle = '#D9A24A'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - r * 0.95, y - r * 1.6); g.lineTo(cx + r * 0.8, y - r * 1.02); g.stroke(); }
};
// The rows of a stop as lines that end where a sentence ends (or, in a narrow window, near its middle, at a comma if there is
// one), so no word is left hanging on a line of its own. long: how many letters fit on one line
function lines(block, skip, long) {
  const out = [];
  for (const n of $$('[data-ink]', block)) {
    const face = n.dataset.ink, all = (n.dataset.words || n.textContent).trim(), list = [];
    if (face === skip) continue;
    for (const s of all.length > long ? all.split(/(?<=[.?!]\*?)\s+/) : [all]) { const z = list.at(-1); if (z && z.length + s.length < long) list[list.length - 1] = `${z} ${s}`; else list.push(s); }
    for (let i = 0; i < list.length; i++) {
      const s = list[i]; let cut = -1, best = 1e9;
      if (s.length > long + 2) for (let c = s.indexOf(' '); c > 0; c = s.indexOf(' ', c + 1)) { const far = Math.abs(c - s.length / 2) - (s[c - 1] === ',' ? 14 : 0); if (far < best) { best = far; cut = c; } }
      if (cut < 0) continue;
      let one = s.slice(0, cut), two = s.slice(cut + 1);
      if ((one.match(/\*/g) || []).length % 2) { one += '*'; two = `*${two}`; }          // the second ink goes on over the break
      list.splice(i, 1, one, two); i++;
    }
    list.forEach((s, i) => out.push(i < list.length - 1 ? { t: s, face, gap: 0 } : { t: s, face }));
  }
  return out;
}
export function create(ctx, el, sec) {
  const { rig, row, house, studio, mats, scene, camera, phone, reduced } = ctx;
  const order = ctx.data.order, blocks = $$('[data-stop]', el), acts = blocks.filter((b) => b.dataset.act);
  const M = acts.length, END = M + 1;                                // places: 0 the opening, 1..M the acts, END the bow
  // ---- what each act is: who wins, how tall every stack stands, what everybody sent
  const act = acts.map((b) => {
    const job = ctx.data.jobs.find((j) => j.id === b.dataset.act), rank = job ? job.rank : order.map(() => null), win = order.indexOf(b.dataset.co);
    const score = (p) => { const r = rank.find((x) => x && x[0] === p); return r ? parseFloat(String(r[2]).replace(/,/g, '')) : 0; };
    const lowest = Math.max(...rank.map((r) => (r ? r[0] : 0)));
    // a win by a hair looks like one: the second stands nearly as tall
    const lead = clamp01(0.28 + 1.5 * ((score(1) - score(2)) / Math.max(1e-6, score(1) - score(lowest))));
    const tall = rank.map((r) => (!r ? -0.06 : r[0] === 1 ? LOFTY : LOFTY - STEP * (r[0] - 1) + (r[0] === 2 ? STEP * (1 - lead) : 0)));
    const sent = order.map((co) => { const li = $(`.ail-field [data-co='${co}']`, b); return li ? li.textContent : ctx.data.say.untested; });
    return { id: b.dataset.act, win, side: win < 2 ? -1 : 1, tall, sent, out: rank.map((r) => !r), thing: b.dataset.thing, label: $("[data-ink='label']", b).textContent, clear: CLEAR.includes(b.dataset.act) };
  });
  const winAt = (k) => (k > 0 && k < END ? act[k - 1].win : -1);
  const tallAt = (k, t) => (k > 0 && k < END ? act[k - 1].tall[t] : CLOSED);
  // which of its winner's rosettes this act's is (its place on the stack)
  const nth = act.map((a, i) => act.slice(0, i).filter((b) => b.win === a.win).length), won = act.map((a) => act.filter((b) => b.win === a.win).length);

  // ---- where everything stands: said in shares of the window at each stop, worked out in the world for this window
  const cams = [], put = Array.from({ length: END + 1 }, () => ({ front: 0, row: 0, gap: 3, z: 6, m: 1, dm: 1, hang: new Vector3(), veil: new Vector3(), big: 1, tx: new Float32Array(N), tz: new Float32Array(N), ty: new Float32Array(N), decor: [0, 1].map(() => ({ at: new Vector3(), h: 1, w: 1 })) }));
  const swag = [-1, 1].map(() => ({ a: new Vector3(), b: new Vector3(), low: new Vector3() }));
  const drape = { half: 9, tall: 13, cy: 5, r: 2 };                  // the curtain: half its width, its height, where its crest is
  let shape = 0;
  const fr = new Vector3(), rt = new Vector3(), up = new Vector3(), eye = new Vector3(), v = new Vector3();
  const look = (c) => { eye.set(...c.pos); fr.set(...c.look).sub(eye).normalize(); rt.crossVectors(fr, up.set(0, 1, 0)).normalize(); up.crossVectors(rt, fr); };
  // the point at depth z that this camera sees at wx, wy of the window
  const ray = (c, wx, wy, z, out) => { look(c); out.copy(fr).addScaledVector(rt, (wx - (c.cx ?? 0.5)) * TAN * shape).addScaledVector(up, -(wy - (phone ? c.cy : c.cyd)) * TAN); return out.multiplyScalar((z - eye.z) / out.z).add(eye); };
  // the point of the floor at depth z that it sees at wx
  const floorAt = (c, wx, z) => { look(c); const q = (wx - (c.cx ?? 0.5)) * TAN * shape, a = -eye.x * rt.x - eye.y * rt.y + (z - eye.z) * rt.z, b = -eye.x * fr.x - eye.y * fr.y + (z - eye.z) * fr.z; return (q * b - a) / (rt.x - q * fr.x); };
  // how deep on the floor the point is that it sees at wx, wy
  const deepAt = (c, wx, wy) => { look(c); v.copy(fr).addScaledVector(rt, (wx - (c.cx ?? 0.5)) * TAN * shape).addScaledVector(up, -(wy - (phone ? c.cy : c.cyd)) * TAN); return eye.z + (v.z * -eye.y) / Math.min(-1e-3, v.y); };
  const sizeAt = (c, p) => { look(c); return TAN * v.copy(p).sub(eye).dot(fr); };                    // a window height at that point, in units
  const Z = phone ? 9 : 6;
  function lay() {
    if (shape === camera.aspect) return;
    shape = camera.aspect;
    const seat = (az, r, y, fit, base) => {
      const far = Math.max(r, fit / (TAN * shape));
      return phone ? rig.orbit(az * 0.6, far, far * 0.17 + y * 0.5, [0, (base - 0.3) * TAN * far, 0], { cy: 0.3 }) : rig.orbit(az, far, y * (far / r), [0, (base - 0.5) * TAN * far, 0], { cyd: 0.5 });
    };
    for (let k = 0; k <= END; k++) {
      const a = act[k - 1], p = put[k], s = a ? a.side : 0;
      const c = cams[k] = k === 0 ? seat(0, 28.5, 3.0, phone ? 14.4 : 25, phone ? 0.53 : 0.845) : k === END ? seat(0, 25, 2.4, phone ? 14.4 : 22, phone ? 0.53 : 0.87) : seat(...SEATS[k - 1], phone ? 13.6 : 23.4, phone ? 0.485 : 0.872);
      p.gap = phone ? 2.62 : k === 0 ? 4.1 : k === END ? 3.65 : 2.88;
      p.row = a && !phone ? floorAt(c, 0.5 - s * 0.138, 0) : 0;
      // in an act the row turns toward you, and each stack a little more, so none stands in front of its neighbour
      const turn = a ? Math.atan2(c.pos[0], c.pos[2]) * 0.8 : 0;
      for (let i = 0; i < N; i++) {
        const o = (i - 2) * p.gap;
        p.tx[i] = p.row + o * Math.cos(turn); p.tz[i] = -o * Math.sin(turn); p.ty[i] = a ? 0.62 * Math.atan2(c.pos[0] - p.tx[i], c.pos[2] - p.tz[i]) : 0;
      }
      const wx = 0.5 + s * (phone ? 0.185 : 0.3);
      p.z = a ? (phone ? deepAt(c, wx, 0.672) : Math.min(6.4, Math.max(2.6, deepAt(c, wx, 0.925)))) : Z;
      p.front = a ? floorAt(c, wx, p.z) : 0;
      if (a) ray(c, 0.5 + s * (phone ? 0.25 : 0.268), phone ? 0.105 : 0.1, phone ? 3 : p.z - 1, p.hang); else p.hang.set(0, 6, 0);
      // on a phone the figure in front and the thing above are a share of the window
      if (phone && a) { p.m = (0.225 * sizeAt(c, v.set(p.front, 0, p.z))) / 3.85; p.dm = (0.15 * sizeAt(c, p.hang)) / 2.6; }
      // the scenery hangs across from the winner, over the stacks and well behind them. Which piece is the higher one alternates
      if (a) p.decor.forEach((d, n) => { const low = (n + k) % 2; ray(c, 0.5 - s * (phone ? 0.09 + 0.235 * n : 0.272 + 0.112 * n), phone ? 0.115 + 0.03 * low : 0.105 + 0.04 * low, -7, d.at); d.h = (phone ? 0.088 : 0.17) * sizeAt(c, d.at); d.w = (phone ? 0.205 : 0.1) * shape * sizeAt(c, d.at); });
      ray(c, 0.5, phone ? 0.2 : 0.2, -5, p.veil); p.big = sizeAt(c, p.veil);
    }
    const c = cams[0], z = Z + 1.5;
    drape.half = 0.5 * TAN * shape * (c.pos[2] - z);
    drape.tall = ray(c, 0.5, -0.16, z, v).y; drape.cy = ray(c, 0.5, phone ? 0.3 : 0.4, z, v).y;
    drape.r = Math.min(drape.half * 0.62, 0.235 * sizeAt(c, v));
    [-1, 1].forEach((d, i) => { const e = cams[END], w = swag[i]; ray(e, 0.5 + d * 0.53, phone ? 0.07 : -0.03, 1.5, w.a); ray(e, 0.5 + d * (phone ? 0 : 0.07), phone ? 0.175 : -0.05, 1.5, w.b); ray(e, 0.5 + d * (phone ? 0.27 : 0.33), phone ? 0.175 : 0.2, 1.5, w.low); });
  }
  lay();
  const cam = (k) => { lay(); return cams[k]; };
  const places = blocks.map((_, k) => ({ cam: () => cam(k), night: 1 }));
  const walk = createWalk(ctx, el, sec, places, { doors: [true, true], set: 'stage', arc: true });
  // the show's own place on the walk: it follows the scroll with a little weight (w: about half a second for one act), forward and back
  let f = 0, speed = 0, fresh = true;
  function follow(dt) {
    const gap = f - walk.f;
    if (fresh || reduced || Math.abs(gap) > 2.4) { f = walk.f; speed = 0; fresh = false; return; }
    const w = 11.5, x = (speed + w * gap) * dt, e = Math.exp(-w * dt);
    speed = (speed - w * x) * e; f = walk.f + (gap + x) * e;
    if (Math.abs(f - walk.f) < 5e-4 && Math.abs(speed) < 5e-3) { f = walk.f; speed = 0; }
    f = Math.min(END, Math.max(0, f));
  }

  const notes = phone ? [] : blocks.map((b, k) => ctx.ink.note(lines(b, 'label', Math.min(68, Math.floor(33.5 * shape))), { x: 0.5, y: k === 0 ? 0.13 : k === END ? 0.115 : 0.1, w: 0.42, depth: 34, align: 'center' }).hang(() => cam(k)));

  // ---- the players
  const figs = order.map((co) => {
    const g = { co, ...FIG[co], x: 0, y: 0, z: 0, h: 1, front: 0, hop: 9, down: 9, lift: 0, at: new Vector3() };
    if (world(co).character.kind === 'orb3d') { g.orb = new Mesh(new SphereGeometry(0.5, 48, 32), mats.orb()); g.orb.visible = false; g.blink = 2; scene.add(g.orb); } else g.p = house.prop(world(co).art.hero, { pivot: [0.5, g.foot], order: 6 });
    g.shade = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mats.paper(ctx.textures.soft(true), { side: 0, blended: true, mask: true, self: true, tint: '#0A0402', opacity: 0 }));
    g.shade.renderOrder = -6.4; g.shade.visible = false; scene.add(g.shade);
    return g;
  });
  const own = [];                                                    // textures made here
  const things = act.map((a) => {
    const [hx, hy, tall] = THING[a.thing] || [0.5, 0, 2.4];
    const p = house.prop(a.thing, { pivot: [hx, hy], order: 7 }), sign = house.prop('-', { pivot: [0.5, 0], order: 7.4 });
    const tex = picture(400, 236, drawSign(a.label.toUpperCase())); own.push(tex);
    sign.mesh.material.uniforms.uMap.value = tex; sign.ratio = 236 / 400; sign.ok = true;
    for (const m of [p, sign]) { m.mesh.material.uniforms.uSelf.value = 1; m.mesh.material.uniforms.uTint.value.set('#FFEFD6'); }
    return { p, sign, hx, hy, tall, at: new Vector3() };
  });
  const rosettes = act.map(() => ({ p: house.prop('show2-6', { order: 11 }), pin: 0 }));
  const cords = [0, 1].map(() => { const c = ctx.createThread({ color: '#D9AE62', radius: 0.013, head: false }); c.points = [new Vector3(), new Vector3()]; c.head = 1; return c; });
  const there = new Float32Array(END + 1);                           // seconds since the show came to rest at each place

  // ---- the scenery: two cut-outs on strings behind the stacks, each with a light of its own that comes up when the act is on
  const cordGeo = new PlaneGeometry(1, 1).translate(0, 0.5, 0), cordMat = new MeshBasicMaterial({ color: '#8A6436', transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false });
  const decor = act.map((a) => (SCENERY[a.id] || []).filter((x) => typeof x === 'string').map((name, n) => {
    const p = house.prop(name, { pivot: [0.5, 0], order: 2.5 + n * 0.1 }), cord = new Mesh(cordGeo, cordMat);
    p.mesh.material.uniforms.uSelf.value = 1; cord.renderOrder = 2.4; cord.visible = false; scene.add(cord);
    return { p, cord, n };
  }));
  const keeps = act.map((a) => (SCENERY[a.id] || [])[2] || 0);       // people choose between the two: what the other one keeps

  // ---- the curtain: two leaves folded like a fan, with half a crest each
  const crest = picture(256, 512, drawCrest); own.push(crest);
  const cu = { uOpen: { value: 0 }, uAside: { value: 0 }, uHalf: { value: 1 }, uTall: { value: 1 }, uZ: { value: Z + 1.5 }, uTime: mats.shared.uTime, uStill: { value: reduced ? 0 : 1 }, uOut: { value: phone ? 1.17 : 1.4 }, uGather: { value: phone ? 0.27 : 0.24 }, uRed: { value: new Color('#C4202B') }, uDeep: { value: new Color('#3E040B') }, uGold: { value: new Color('#EDB04A') }, uMap: { value: crest }, uR: { value: 1 }, uCy: { value: 1 } };
  const leafGeo = new PlaneGeometry(1, 1, 132, 20).translate(0.5, 0.5, 0);
  const leaves = [-1, 1].map((d) => { const m = new Mesh(leafGeo, new ShaderMaterial({ transparent: true, side: DoubleSide, uniforms: { ...cu, uDir: { value: d } }, vertexShader: curtainVert, fragmentShader: curtainFrag })); m.renderOrder = 24; m.frustumCulled = false; m.visible = false; scene.add(m); return m; });
  let parted = reduced ? 9 : 0;                                      // seconds since it began to open

  // ---- spotlights: a beam of dusty light each, and the pool they throw (the studio's own glow lights what stands in it)
  const SEG = 12;
  function beam() {
    const pos = new Float32Array((SEG + 1) * 6), q = [], idx = [];
    for (let i = 0; i <= SEG; i++) { q.push(-1, i / SEG, 1, i / SEG); if (i < SEG) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(pos, 3)); geo.setAttribute('aQ', new Float32BufferAttribute(q, 2)); geo.setIndex(idx);
    const mat = new ShaderMaterial({
      transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending,
      uniforms: { uA: { value: 0 }, uColor: { value: new Color('#FFB964') }, uTime: mats.shared.uTime },
      vertexShader: 'attribute vec2 aQ; varying vec2 vQ; void main() { vQ = aQ; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vQ; uniform float uA; uniform vec3 uColor; uniform float uTime;
        void main() {
          float x = abs(vQ.x), core = (0.5 + 0.5 * exp(-x * x * 2.4)) * (1.0 - smoothstep(0.86, 1.0, x));
          float haze = 0.86 + 0.14 * sin(vQ.x * 5.0 + vQ.y * 9.0 + uTime * 0.5) * sin(vQ.y * 21.0 - uTime * 0.7 + vQ.x * 3.0);
          gl_FragColor = vec4(uColor, core * haze * mix(1.0, 0.42, vQ.y) * (1.0 - smoothstep(0.86, 1.0, vQ.y)) * uA);
        }`,
    });
    const mesh = new Mesh(geo, mat); mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 4; scene.add(mesh);
    const from = new Vector3(), to = new Vector3(), side = new Vector3();
    return {
      mesh, from, to,
      set(amount, w0, w1) {
        mesh.visible = amount > 0.004; mat.uniforms.uA.value = amount;
        if (!mesh.visible) return;
        side.copy(to).sub(from).cross(v.copy(camera.position).sub(to)).normalize();
        const a = geo.attributes.position;
        for (let i = 0; i <= SEG; i++) { const k = i / SEG, w = lerp(w0, w1, k); for (let s = 0; s < 2; s++) { v.lerpVectors(from, to, k).addScaledVector(side, (s ? 1 : -1) * w); a.setXYZ(i * 2 + s, v.x, v.y, v.z); } }
        a.needsUpdate = true;
      },
      drop() { scene.remove(mesh); geo.dispose(); mat.dispose(); },
    };
  }
  const spot = beam(), sweeps = [beam(), beam()], lit = new Vector3();
  // the house lights go down: a dusk over the back of the stage and over its boards, with a hole where the spotlight falls
  const dusk = [0, 1].map((flat) => {
    const m = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uA: { value: 0 }, uAt: { value: new Vector3() }, uR: { value: 5 }, uGlow: { value: 0 } },
      vertexShader: 'varying vec3 vP; void main() { vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
      fragmentShader: flat
        ? `varying vec3 vP; uniform float uA; uniform vec3 uAt; uniform float uR; uniform float uGlow;
          void main() {
            float d = length((vP.xz - uAt.xz) * vec2(1.0, 1.5)) / uR, pool = 1.0 - smoothstep(0.62, 1.0, d);
            float back = smoothstep(-12.0, -7.0, vP.z);
            vec3 c = mix(vec3(0.03, 0.02, 0.06), vec3(1.0, 0.74, 0.4), pool);
            gl_FragColor = vec4(c, mix(uA * smoothstep(0.7, 1.7, d) * back, uGlow * (0.6 + 0.4 * (1.0 - d)), pool));
          }`
        : `varying vec3 vP; uniform float uA;
          void main() { gl_FragColor = vec4(0.02, 0.02, 0.07, uA * smoothstep(-0.4, 3.0, vP.y)); }`,
    }));
    if (flat) { m.rotation.x = -Math.PI / 2; m.scale.set(90, 120, 1); m.position.set(0, 0.012, 36); m.renderOrder = -6.8; } else { m.scale.set(80, 40, 1); m.position.set(0, 19.6, -12); m.renderOrder = -6.9; }
    m.visible = false; m.frustumCulled = false; scene.add(m);
    return m;
  });
  // a soft dark behind the words of the opening and the bow, where the whole stage is lit
  const veil = phone ? null : new Mesh(new PlaneGeometry(1, 1), mats.paper(ctx.textures.soft(true), { side: 0, blended: true, mask: true, self: true, tint: '#05040E', opacity: 0 }));
  if (veil) { veil.renderOrder = -6; veil.visible = false; veil.frustumCulled = false; scene.add(veil); }

  // ---- confetti: bits of paper that fly up from both sides of the winner and come down slowly
  const BITS = phone ? 50 : 96;
  const bits = new InstancedMesh(new PlaneGeometry(0.17, 0.1), new MeshBasicMaterial({ side: DoubleSide, toneMapped: false }), BITS);
  bits.visible = false; bits.frustumCulled = false; bits.renderOrder = 12; scene.add(bits);
  const paper = new Color(), fly = Array.from({ length: BITS }, (_, i) => { bits.setColorAt(i, paper.set(PAPERS[i % PAPERS.length]).multiplyScalar(0.92)); return { a: rnd(), b: rnd(), c: rnd(), d: rnd(), e: rnd() }; });
  const party = { t: 99, x: 0, z: 0, wide: 1, n: 0, m: 1, k: 0 }, dummy = new Object3D();
  const throwPaper = (x, z, wide, n, m = 1) => { if (reduced) return; party.t = 0; party.m = m; party.k = Math.round(f); party.x = x; party.z = z; party.wide = wide; party.n = Math.min(BITS, n); };

  // ---- what each contest sheds: braces, ticks, letters, bubbles. They come out from behind its thing, on the side away from the words
  const SHED = phone ? 9 : 15, shedTex = picture(1024, 512, drawBits(act.map((a) => a.id))); own.push(shedTex);
  const cell = new InstancedBufferAttribute(new Float32Array(SHED), 1);
  const shed = new InstancedMesh(new PlaneGeometry(1, 1), new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, uniforms: { uMap: { value: shedTex } },
    vertexShader: 'attribute float aCell; varying vec2 vUv; void main() { vUv = (vec2(mod(aCell, 8.0), 3.0 - floor(aCell / 8.0)) + 0.02 + 0.96 * uv) / vec2(8.0, 4.0); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D uMap; varying vec2 vUv; void main() { vec4 t = texture2D(uMap, vUv); if (t.a < 0.01) discard; gl_FragColor = vec4(t.rgb, t.a);
      #include <colorspace_fragment>
    }`,
  }), SHED);
  shed.geometry.setAttribute('aCell', cell); shed.visible = false; shed.frustumCulled = false; shed.renderOrder = 5; scene.add(shed);
  const drift = Array.from({ length: SHED }, () => ({ a: rnd(), b: rnd(), c: rnd(), d: rnd() }));
  let shedOf = -1;

  // ---- the finale's lanterns: two strings of them come down and light up one after the other
  const lampTex = picture(200, 300, drawLantern), glowTex = picture(128, 128, drawGlow); own.push(lampTex, glowTex);
  const swags = [-1, 1].map((d, n) => {
    const cord = ctx.createThread({ color: '#8A6234', radius: 0.018, head: false }); cord.points = Array.from({ length: 15 }, () => new Vector3()); cord.head = 1;
    return { d, cord, line: swag[n], lamps: (phone ? [0.2, 0.5, 0.8] : [0.32, 0.51, 0.69]).map((q, i) => {
      const m = new Mesh(new PlaneGeometry(1, 1).translate(0, -0.5, 0), mats.paper(lampTex, { side: 0, blended: true, self: true })), glow = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
      m.renderOrder = 5.4; glow.renderOrder = 5.5; m.visible = glow.visible = false; m.frustumCulled = glow.frustumCulled = false; scene.add(m, glow);
      return { m, glow, q, i };
    }) };
  });
  // a point of one string, q along it, `lift` higher while it comes down
  const onSwag = (w, d, q, lift, out) => { const s = 1 - q; return out.set(s * s * w.a.x + 2 * s * q * w.low.x + q * q * w.b.x, s * s * w.a.y + 2 * s * q * w.low.y + q * q * w.b.y + lift + (reduced ? 0 : 0.05) * Math.sin(ctx.time * 0.8 + d) * Math.sin(Math.PI * q), 1.5); };

  // ---- the row of guests before you. They ride with the camera, like people you sit behind
  const guests = new Group(), GZ = 7; guests.visible = false; guests.position.z = -GZ; camera.add(guests);
  const headTex = [0, 1, 2, 3, 4].map((k) => { const t = picture(256, 256, drawGuest(k)); own.push(t); return t; });
  const heads = (phone ? [[0.0, 3, 1.05], [0.17, 0, 1], [0.35, 4, 0.86], [0.53, 2, 1.08], [0.73, 1, 0.94], [0.93, 3, 1.1]] : [[0.015, 2, 1.12], [0.092, 3, 0.98], [0.148, 4, 0.78], [0.236, 0, 1.08], [0.342, 3, 1.14], [0.408, 1, 0.82], [0.505, 2, 1.05], [0.588, 3, 0.95], [0.642, 4, 0.76], [0.738, 0, 1.0], [0.81, 3, 1.12], [0.905, 1, 0.9], [0.978, 2, 1.1]]).map(([x, k, s], i) => {
    const m = new Mesh(new PlaneGeometry(1, 1).translate(0, 0.5, 0), mats.paper(headTex[k], { side: 0, blended: true, self: true }));
    m.renderOrder = 28 + (i % 2) * 0.1; m.material.depthTest = false; m.frustumCulled = false; guests.add(m);
    return { m, x, s, i };
  });

  const pit = phone ? new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ color: '#0E0916', toneMapped: false, transparent: true, depthTest: false, depthWrite: false })) : null;
  if (pit) { pit.renderOrder = 27; pit.frustumCulled = false; guests.add(pit); }
  const fadeTex = phone ? picture(4, 128, (g, w, h) => { const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, 'rgba(14,9,22,0)'); c.addColorStop(0.62, 'rgba(14,9,22,1)'); c.addColorStop(1, 'rgba(14,9,22,1)'); g.fillStyle = c; g.fillRect(0, 0, w, h); }) : null;
  const fade = phone ? new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: fadeTex, toneMapped: false, transparent: true, depthTest: false, depthWrite: false })) : null;
  if (fade) { own.push(fadeTex); fade.renderOrder = 28.5; fade.frustumCulled = false; guests.add(fade); }

  // ---- words on slips: whoever sat a contest out says so, and any other figure tells what stood for it when you point at it
  const slip = { slip: '#FBF5E6', tone: ['#1B1713'], night: 0, plane: 'face', align: 'center', order: 14, w: 0.5 };
  // a slip is paper under the footlights, not in the dark of the room
  const lightSlip = (n) => { for (const l of n.lines) if (l.slip) for (const m of l.slip) m.material.uniforms.uSelf.value = 1; };
  const absent = act.flatMap((a, j) => a.out.map((o, i) => (o ? i : -1)).filter((i) => i >= 0).map((i) => { const at = new Vector3(put[j + 1].tx[i], 2.3, put[j + 1].tz[i]); return { k: j + 1, i, at, note: ctx.ink.note([{ t: ctx.data.say.untested, face: 'tag' }], { ...slip, at: () => at }).hang(() => cam(j + 1)) }; }));
  // ---- touch: a figure hops when you tap it, and says what stood for it in this contest
  const tagAt = new Vector3(0, 3, 0); let said = '';
  const touch = createTouch(ctx, el), tag = phone ? null : ctx.ink.note([{ t: ctx.data.say.untested, face: 'tag' }], { ...slip, at: () => tagAt }).hang(() => cam(1));
  const spots = figs.map((g) => touch.spot({ at: () => g.at, w: 1.6, h: 1.6, label: '', tap() { g.hop = 0; if (g.front > 0.8) { const p = put[Math.round(f)]; throwPaper(g.x, g.z, p.m, 46, p.m); } } }));
  function name(t) { const a = act[walk.i - 1], who = ctx.data.p[order[t]].name; spots[t].label(a ? `${who}: ${a.sent[t]}` : who); }

  const lamps = house.sets.stage.lanterns, full = lamps.map((l) => l.k);
  const xs = new Float32Array(N), zs = new Float32Array(N), tops = new Float32Array(N), yaws = new Float32Array(N), home = row.towers.map((tw) => tw.z);
  const right = new Vector3();
  function hide() {
    touch.leave(); if (tag) tag.on = false; for (const a of absent) a.note.on = false;
    row.towers.forEach((tw, i) => { tw.z = home[i]; tw.group.rotation.y = 0; });
    for (const g of figs) { g.shade.visible = false; if (g.orb) g.orb.visible = false; }
    for (const m of leaves) m.visible = false; for (const list of decor) for (const d of list) d.cord.visible = false;
    guests.visible = false; bits.visible = shed.visible = false; party.t = 99; if (veil) veil.visible = false;
    spot.set(0); for (const s of sweeps) s.set(0);
    for (const m of dusk) m.visible = false; for (const n of notes) n.on = false;
    for (const c of cords) { c.show = 0; c.update(); }
    for (const s of swags) { s.cord.show = 0; s.cord.update(); for (const l of s.lamps) l.m.visible = l.glow.visible = false; }
    lamps.forEach((l, i) => { l.k = full[i]; });
  }

  return {
    stops: walk.stops,
    leave() { walk.leave(); hide(); if (!reduced) parted = 0; there.fill(0); fresh = true; },
    update(t, dt, u) {
      lay();
      walk.update(u);
      follow(dt);
      rig.yaw = 0.06;
      const j = Math.min(END - 1, Math.floor(f)), q = f - j, e = smooth(q), T = ctx.time, still = reduced ? 0 : 1;
      for (let k = 0; k <= END; k++) { const d = Math.abs(f - k); if (d > 0.45) there[k] = 0; else if (d < 0.04 || there[k] > 0) there[k] = reduced ? 99 : there[k] + dt; }
      const A = put[j], B = put[j + 1], here = Math.round(f), now = there[here];

      // the curtain opens once you have sat down, and closes after the bow
      const bye = smooth(span(u, walk.at[END] + 0.1, walk.at[END] + 0.5)), last = smooth(span(f, END - 0.75, END));
      if (walk.i === 0 || parted > 0) parted += dt;
      if (u < 0.33 && !reduced) parted = 0; else if (f > 0.3) parted = 9;
      const open = Math.max(clamp01((parted - 0.35) / 2.1) * smooth(span(u, 0.34, 0.62)), smooth(span(f, 0.05, 0.6))) * (1 - bye), aside = smooth(span(f, 0.1, 0.9)) * (1 - smooth(span(f, END - 0.9, END - 0.1)));
      notes.forEach((n, k) => { n.on = k === walk.i && (k > 0 || open > 0.55); });
      const hung = u > 0.02 && aside < 0.99 && (phone || open < 0.999);
      for (const m of leaves) m.visible = hung;
      if (hung) { cu.uOpen.value = open; cu.uAside.value = aside; cu.uHalf.value = drape.half; cu.uTall.value = drape.tall; cu.uR.value = drape.r; cu.uCy.value = drape.cy; }

      // (a mark that rides the page as an image would show through the curtain: it goes just before the cloth gets there)
      const reach = smooth(clamp01(open * 1.14 - 0.12)), clear = drape.half * (reach * (cu.uOut.value - cu.uGather.value) + 0.6 * aside) * ((camera.position.z - 1.3) / (camera.position.z - cu.uZ.value));
      // the stacks go up and down to their places
      row.towers.forEach((tw, i) => {
        const h = lerp(tallAt(j, i), tallAt(j + 1, i), smooth(span(q, 0.05 + i * 0.03, 0.82 + i * 0.03)));
        xs[i] = lerp(A.tx[i], B.tx[i], e); zs[i] = lerp(A.tz[i], B.tz[i], e); yaws[i] = lerp(A.ty[i], B.ty[i], e); tops[i] = h;
        tw.shift = xs[i] - tw.x; tw.z = zs[i]; tw.group.rotation.y = yaws[i]; tw.spread = clamp01((h - CLOSED) / (LOFTY - CLOSED)); tw.lift = Math.min(0, h - CLOSED);
        tw.show = h > 0.03 ? 1 : 0; tw.char.show = 0; tw.lid.show = h > 1.2 && (!tw.lid.dom || !hung || Math.abs(xs[i]) + (phone ? 0.62 : 0.9) < clear) ? 1 : 0;
      });

      // the figures: on their stacks, and the winner in front
      right.setFromMatrixColumn(camera.matrixWorld, 0);
      const show = smooth(span(f, 0.25, 1)) * (1 - smooth(span(f, END - 0.9, END - 0.15)));      // how far the house lights are down
      const bow = walk.i === END ? there[END] : 0;
      figs.forEach((g, i) => {
        const a = winAt(j) === i, b = winAt(j + 1) === i, both = a && b;
        const k = both ? 1 : a ? 1 - easeIO(span(q, 0, 0.66)) : b ? easeIO(span(q, 0.3, 1)) : 0;
        const spotX = both ? lerp(A.front, B.front, e) : a ? A.front : B.front, spotZ = both ? lerp(A.z, B.z, e) : a ? A.z : B.z, much = both ? lerp(A.m, B.m, e) : a ? A.m : B.m;
        g.front = k; g.hop += dt;
        // (one that has no stack in this contest stands on the boards, a little larger so you still see who it is)
        const top = Math.max(0, tops[i]), floor = 1 - smooth(tops[i] / 0.8), sit = g.small * (1 + 0.12 * smooth(span(f, END - 1, END)) + 0.28 * floor);
        // it jumps down in an arc, lands, and gives one more small hop. In the opening they all hop, one after the other
        g.down = k > 0.985 && (!both || Math.abs(f - here) < 0.1) ? g.down + dt : 0;
        const land = g.down, wave = walk.i === 0 ? parted - 1.0 - i * 0.12 : bow ? bow - 0.2 - i * 0.16 : -1;
        const air = still * (Math.sin(Math.PI * k) * (phone ? 1.6 : 0.8) + (both ? Math.sin(Math.PI * e) * 0.7 : 0) + jump(land, 0.34, 0.5) + jump(land - 0.36, 0.24, 0.16) + jump(g.hop, 0.42, 0.62) + (walk.i === 0 ? jump(wave, 0.4, 0.42) : 0)) + 0.16 * g.lift;
        g.x = lerp(xs[i], spotX, k); g.z = lerp(zs[i] + 0.2, spotZ, k); g.y = lerp(top, 0, k) + air;
        g.h = lerp(sit, g.big * much, k);
        // the bow: it folds forward, which a flat paper figure does by getting shorter
        const bend = still * (bow ? Math.max(0, Math.sin(Math.PI * clamp01(wave / 1.15))) + 0.75 * Math.max(0, Math.sin(Math.PI * clamp01(((wave + 0.2) % 6.5 - 4.4) / 1.2))) * (wave > 3 ? 1 : 0) : 0);
        const squash = 1 - (g.orb ? 0.07 : 0.17) * bend - still * (0.1 * Math.exp(-Math.pow((land - 0.36) / 0.05, 2)) + 0.12 * jump(g.hop - 0.4, 0.14, 1)) + still * 0.012 * Math.sin(T * 2.5 + i * 1.3) + 0.05 * Math.min(1, air);
        const lean = -0.05 * ctx.input.x + still * 0.02 * Math.sin(T * 0.8 + i * 2) + 0.12 * Math.sin(Math.PI * k) * Math.sign(spotX || 1) + 0.05 * Math.sin(T * 9) * g.lift * still;
        g.at.set(g.x, g.y + g.h * 0.5, g.z);
        if (g.orb) {
          g.orb.visible = true; g.orb.position.set(g.x, g.y + g.h * 0.5 * squash, g.z); g.orb.scale.set(g.h, g.h * squash, g.h); g.orb.lookAt(camera.position);
          g.blink -= dt; if (g.blink < -0.13) g.blink = 3.1 + ((T * 7.3) % 2.4);
          const m = g.orb.material.uniforms; m.uBlink.value = g.blink < 0 && still ? 0.1 : 1;
          m.uLook.value.set(lerp(ctx.input.x * 0.36, act[here - 1] ? act[here - 1].side * 0.34 : 0, 0.6), -ctx.input.y * 0.2 - 0.75 * bend, 1).normalize();
          g.orb.renderOrder = 6;
        } else {
          const p = g.p; p.show = 1; p.x = g.x; p.y = g.y; p.z = g.z; p.w = g.h / g.tall; p.ratio = squash; p.turn = lean; p.mesh.renderOrder = k > 0.25 ? 9 : 6;
          p.mesh.material.uniforms.uTint.value.setScalar(1 + 0.6 * (1 - show) * clamp01(Math.abs(g.x) / 8));      // the light of the whole stage falls off to its sides: they keep theirs
        }
        const down = clamp01(1 - air * 0.7) * Math.max(k, tops[i] < 0.12 ? 1 : 0);
        g.shade.visible = down > 0.02;
        if (g.shade.visible) { g.shade.position.set(g.x, 0.025, g.z + 0.05); g.shade.scale.set(g.h * 1.5, 1, g.h * 0.5); g.shade.material.uniforms.uOpacity.value = 0.6 * down; }
      });

      // the light: it swings from winner to winner. In the opening and at the bow it is the whole stage that is lit
      const bowing = smooth(span(f, END - 1, END));
      const row0 = lerp(A.row, B.row, e), wa = winAt(j) < 0 ? 0 : A.front, wb = winAt(j + 1) < 0 ? 0 : B.front, roam = Math.sin(Math.PI * q) * (j > 0 && j < END - 1 ? (Math.sign(wa) === Math.sign(wb) ? 0.92 : 0.3) : 0);
      const sx = lerp(lerp(wa, wb, easeIO(q)), row0, roam), sz = lerp(lerp(A.z, B.z, easeIO(q)), 1.4, roam), sm = lerp(A.m, B.m, easeIO(q)), flare = 1 + 0.35 * Math.exp(-3.2 * now) * clamp01(now * 9) * (here > 0 && here < END ? 1 : 0);
      lit.set(sx, lerp(3.4, 2.9, show), lerp(1.5, sz - 1.2, show));
      studio.glow.pos.copy(lit); studio.glow.color.set('#FFE2B4'); studio.glow.cap = 0.9; studio.glow.lamp = 0.65 * show;
      studio.glow.amount = lerp(lerp(0.75, 1.0, bowing * (1 - bye)), 1.02 * flare, show); studio.glow.radius = lerp(12.5, 5.6 * sm, show);
      lamps.forEach((l, i) => { l.k = full[i] * lerp(lerp(1.15, 1.7, bowing), 0.62, show); });
      spot.from.set(sx * 0.84, 13 * sm, sz + 1); spot.to.set(sx, 0, sz); spot.set(0.34 * show * flare, 0.12, 3.0 * sm);
      for (const m of dusk) { m.visible = show > 0.004; m.material.uniforms.uA.value = 0.5 * show; }
      const pool = dusk[1].material.uniforms; pool.uAt.value.set(sx, 0, sz + 0.2); pool.uR.value = 4.3 * sm; pool.uGlow.value = 0.34 * show * flare;
      // two warm beams wander over the opening. At the bow they stand to the sides, one over each half of the row, and leave the words in peace
      sweeps.forEach((s, i) => {
        const d = i ? 1 : -1, on = (1 - show) * (1 - bye * 0.4), sw = still * Math.sin(T * 0.45 + i * 2.4);
        s.from.set(d * lerp(9, 11, last), 16, Z + 2); s.to.set(d * lerp(1.5 + 2.6 * sw - 4, 5.6 + 1.3 * sw, last), 0, f < 1 && open < 0.5 ? Z + 1.6 : 1.5); s.set(0.2 * on, 0.4, 3.0);
      });
      if (veil) {
        const o = Math.max(0.5 * (1 - smooth(span(f, 0, 0.7))) * smooth(span(open, 0.5, 1)), 0.72 * last * (1 - bye)), p = f < 1 ? put[0] : put[END];
        veil.visible = o > 0.01;
        if (veil.visible) { veil.position.copy(p.veil); veil.quaternion.copy(camera.quaternion); veil.scale.set(p.big * 1.12, p.big * 0.62, 1); veil.material.uniforms.uOpacity.value = o; }
      }

      // the thing of each act on its string, with its sign
      for (const c of cords) c.show = 0;
      things.forEach((th, i) => {
        const k = i + 1, far = Math.abs(f - k), d = smooth(span(far, 0.52, 0.02));
        for (const s of decor[i]) s.cord.visible = false;
        if (d < 0.003 || !th.p.ok) return;
        const s = there[k], P = put[k].hang, big = put[k].dm, tall = th.tall * big;
        const swing = still * (0.17 * act[i].side * Math.exp(-0.75 * s) * Math.sin(2.5 * s) + 0.012 * Math.sin(T * 1.1 + i)) - 0.03 * ctx.input.x, drop = still * 0.32 * big * Math.exp(-2.8 * s) * Math.sin(8.5 * s);
        const L = 13, w = tall / th.p.ratio, ax = P.x + (th.hx - 0.5) * w, y = P.y - th.hy * tall - drop + (1 - d) * 7.5 * big;
        th.at.set(ax - Math.sin(-swing) * L * 0.35, y, P.z);
        const p = th.p; p.show = 1; p.w = w; p.x = th.at.x; p.y = th.at.y; p.z = P.z; p.turn = swing;
        const c = cords[i % 2]; c.show = 0.95; c.points[0].set(ax, y + L, P.z); c.points[1].copy(th.at);
        const S = th.sign; S.show = 1; S.w = 1.72 * big; S.z = P.z + 0.02; S.turn = swing * 1.25;
        const lx = (0.5 - th.hx) * w, ly = -(1 - th.hy) * tall + 0.16 * big;
        S.x = p.x + lx * Math.cos(swing) - ly * Math.sin(swing); S.y = p.y + lx * Math.sin(swing) + ly * Math.cos(swing);

        // the scenery across from it: it comes down a moment later, and its light goes up. Where people choose, one of the two comes forward
        const pick = keeps[i] ? smooth(span(s, 1.0, 1.7)) : 0;
        for (const o of decor[i]) {
          if (!o.p.ok) continue;
          const D = put[k].decor[o.n], in1 = smooth(span(far, 0.46 - 0.08 * o.n, 0.05)), glow = smooth(span(s, 0.1 + 0.28 * o.n, 0.75 + 0.28 * o.n)), best = o.n === 0 ? pick : -pick * (1 - keeps[i]);
          const h = Math.min(D.h, D.w * o.p.ratio) * (1 + 0.13 * best), tint = lerp(0.34, 0.8, glow) * (1 + (best > 0 ? 0.24 : 0.72) * best), sw = still * ((o.n ? -0.09 : 0.09) * Math.exp(-0.7 * s) * Math.sin(2.1 * s + 0.4 * o.n) + 0.016 * Math.sin(T * 0.8 + o.n * 2.1 + i));
          const P2 = o.p; P2.show = 1; P2.w = h / P2.ratio; P2.x = D.at.x; P2.y = D.at.y + (1 - in1) * D.h * 3.4 - 0.05 * h * best; P2.z = D.at.z; P2.turn = sw;
          P2.mesh.material.uniforms.uTint.value.setRGB(tint, tint * 0.93, tint * 0.84);
          o.cord.visible = in1 > 0.01; o.cord.position.set(P2.x, P2.y - 0.02 * h, P2.z - 0.02); o.cord.scale.set(D.h * 0.013, 14, 1); o.cord.quaternion.copy(camera.quaternion);
        }
      });
      for (const c of cords) c.update();

      // what the contest sheds
      const ac = act[here - 1], close = smooth(1.35 - 3.1 * Math.abs(f - here));
      shed.visible = !!ac && now > 0.05 && close > 0.01;
      if (shed.visible) {
        if (shedOf !== here) { shedOf = here; for (let i = 0; i < SHED; i++) cell.array[i] = (here - 1) * 3 + (i % 3); cell.needsUpdate = true; }
        const P = put[here], th = things[here - 1], big = P.dm, tall = th.tall * big, rise = RISE.includes(ac.id), y0 = P.hang.y - tall * (rise ? 0.25 : 0.45), z0 = P.hang.z - 0.35;
        for (let i = 0; i < SHED; i++) {
          const b = drift[i], turn = (reduced ? 3 : now) * (0.105 + 0.05 * b.a) - Math.pow(i / SHED, 1.35) * 0.95, life = turn - Math.floor(turn), side = ac.side * (rise ? 0.2 + 1.9 * b.d * life : (0.25 + 2.1 * b.d) * smooth(life * 2.4)) * big;
          const s = turn < 0 ? 0 : close * big * (0.52 + 0.3 * b.b) * smooth(life * 9) * (1 - smooth((life - 0.82) / 0.18));
          dummy.position.set(P.hang.x + side + 0.2 * big * Math.sin(T * 0.9 * still + b.c * 6.3), rise ? y0 + life * 2.3 * big : lerp(y0, 0.35, life), z0 - 0.5 * b.c);
          dummy.quaternion.copy(camera.quaternion); dummy.rotateZ((rise ? 0.2 : 0.5) * Math.sin(T * (0.7 + b.a) * still + b.d * 6.3)); dummy.scale.setScalar(Math.max(1e-4, s)); dummy.updateMatrix(); shed.setMatrixAt(i, dummy.matrix);
        }
        shed.instanceMatrix.needsUpdate = true;
      }

      // the rosettes: pinned on the winner, then carried home to its stack
      rosettes.forEach((r, i) => {
        const k = i + 1, g = figs[act[i].win], p = r.p;
        if (f > k + 0.9 || (reduced && f >= k)) r.pin = 1; else if (f < k - 0.42) r.pin = 0; else if (f > k + 0.04) r.pin = Math.min(1, r.pin + dt / 0.16); else if (there[k] > 0.2) r.pin = Math.min(1, r.pin + dt / 0.32);
        const kept = smooth(span(f, k - 0.42, k - 0.1));               // going back, it comes off again while its winner goes home
        if (r.pin <= 0 || kept <= 0) return;
        const stay = winAt(k + 1) === act[i].win, go = easeIO(span(f - k, stay ? 0.08 : 0.56, stay ? 0.86 : 0.98)), in1 = backOut(r.pin, 1.6), big = g.h * 0.27, x0 = g.x + right.x * g.pin[0] * g.h, y0 = g.y + g.pin[1] * g.h, z0 = g.z + right.z * g.pin[0] * g.h + 0.2;
        const w = act[i].win, ox = (nth[i] - (won[i] - 1) / 2) * 0.55, oz = FLOOR.w / 2 + 0.1, x1 = xs[w] + ox * Math.cos(yaws[w]) + oz * Math.sin(yaws[w]), z1 = zs[w] - ox * Math.sin(yaws[w]) + oz * Math.cos(yaws[w]), y1 = tops[w] - 0.42;
        p.show = clamp01(r.pin * 2.5) * (go > 0.9 && tops[w] < 0.4 ? 0 : 1);
        p.x = lerp(x0, x1, go); p.y = lerp(y0, y1, go) + (1 - in1) * 1.1 + Math.sin(Math.PI * go) * (stay ? 1.1 : 0.1); p.z = lerp(z0 + (1 - r.pin) * 2, z1, go);
        p.w = lerp(big * lerp(2.3, 1, in1), 0.5, go) * kept; p.turn = (1 - in1) * -0.7 + 0.05 * Math.sin(T * 1.2 + i) * still + Math.sin(Math.PI * go) * (stay ? 0.8 : 0.3) - 0.1 * (1 - go) - (1 - kept) * 0.9;
        p.mesh.renderOrder = go > 0.6 ? 8.5 : 11;
      });

      // the lanterns
      for (const { d, cord, line, lamps: list } of swags) {
        cord.show = last > 0.01 ? 1 : 0;
        if (last > 0.01) {
          const lift = (1 - last) * (phone ? 9 : 5) - 0.02;
          for (let i = 0; i < 15; i++) onSwag(line, d, i / 14, lift, cord.points[i]);
          for (const l of list) {
            const w = Math.abs(line.a.x - line.b.x) * (phone ? 0.17 : 0.105) * (1 - 0.1 * (l.i % 2)), on = smooth(span(there[END], 0.35 + l.i * 0.16, 0.75 + l.i * 0.16));
            onSwag(line, d, l.q, lift, l.m.position); l.m.position.z += 0.1; l.m.scale.set(w, w * 1.5, 1); l.m.quaternion.copy(camera.quaternion); l.m.rotateZ(still * 0.07 * Math.sin(T * 1.1 + l.i * 1.4 + d));
            l.m.material.uniforms.uTint.value.setScalar(lerp(0.42, 1, on)); l.m.visible = true;
            l.glow.position.copy(l.m.position); l.glow.position.y -= w * 0.7; l.glow.position.z += 0.05; l.glow.scale.setScalar(w * 5.5); l.glow.quaternion.copy(camera.quaternion); l.glow.material.opacity = on * (0.85 + 0.08 * still * Math.sin(T * 1.7 + l.i * 2)); l.glow.visible = on > 0.01;
          }
        } else for (const l of list) l.m.visible = l.glow.visible = false;
        cord.update();
      }

      // paper in the air
      if (ac && ac.clear && now > 0.5 && now - dt <= 0.5) throwPaper(put[here].front, put[here].z, put[here].m, 80, put[here].m);
      if (here === END && now > 1.5 && now - dt <= 1.5) throwPaper(0, 2.5, 5.5, BITS);
      party.t += dt;
      const near = clamp01(1.6 - 1.6 * Math.abs(f - party.k));
      bits.visible = party.t < 7.5 && near > 0.01;
      if (bits.visible) {
        for (let i = 0; i < BITS; i++) {
          const b = fly[i], s = Math.max(0, party.t - b.e * 0.25), side = i % 2 ? 1 : -1, drag = (1 - Math.exp(-2.1 * s)) / 2.1;
          const by = party.wide < 2 && side * party.x < 0 ? 0.45 : 1, x = party.x + side * party.wide * (1.5 + b.d) * by + (by * side * -1 * (b.a * 3.4 - 1.2) * drag + Math.sin(s * (1.6 + b.b) + b.c * 6.3) * 0.28) * party.m, y = (1.1 + (8 + 9 * b.b) * drag - (0.75 + 0.6 * b.c) * s) * party.m;
          const gone = i < party.n ? clamp01((7.2 - party.t) / 1.2) : 0, on = Math.max(0.03, y);
          dummy.position.set(x, on, party.z + (b.c - 0.5) * 3.4 + 0.6); const spin = y > 0.03 ? s : (1.1 + (8 + 9 * b.b) * 0.476) / (0.75 + 0.6 * b.c);
          dummy.rotation.set(y > 0.03 ? spin * (2 + 3 * b.a) + b.b * 6 : -1.5, spin * (1 + 2 * b.c), y > 0.03 ? spin * 1.4 * side : b.a * 6); dummy.scale.setScalar(near * party.m * gone * clamp01(s * 6) * (0.75 + 0.5 * b.d)); dummy.updateMatrix(); bits.setMatrixAt(i, dummy.matrix);
        }
        bits.instanceMatrix.needsUpdate = true;
      }

      // the guests: they look, sway, and hop in their seats for a clear win
      guests.visible = true;
      const h = GZ * TAN, w = h * shape, cheer = still * Math.exp(-0.9 * party.t) * (party.t < 5 ? 1 : 0), high = lerp(0.108, 0.072, show);
      guests.position.x = (0.5 - rig.cur.cx) * w; guests.position.y = -(0.5 - rig.cur.cy) * h;
      if (pit) { pit.position.set(0, -0.4 * h, -0.02); pit.scale.set(w * 1.3, 0.24 * h, 1); fade.position.set(0, -0.268 * h, 0.04); fade.scale.set(w * 1.3, 0.09 * h, 1); }
      for (const g of heads) {
        const s = h * (phone ? 0.115 : 0.15) * g.s, y = (phone ? -0.292 * h : -h / 2 - s * 0.8 + h * high * g.s) + h * 0.022 * Math.abs(Math.sin(party.t * 7.5 + g.i * 1.9)) * cheer + still * h * 0.0018 * Math.sin(T * 0.9 + g.i * 2.2);
        g.m.position.set((g.x - 0.5) * w - ctx.input.x * w * 0.012, y, g.i % 2 ? 0.02 : 0); g.m.scale.set(s * 1.25, s, 1); g.m.rotation.z = still * 0.03 * Math.sin(T * 0.5 + g.i * 1.7);
      }

      // touch, and the slips
      let who = -1;
      spots.forEach((s, i) => {
        const g = figs[i]; s.on = walk.i >= 0 && (walk.i > 0 || open > 0.9); s.w = g.h * 0.95; s.h = g.h;
        if (walk.fresh && walk.i >= 0) name(i);
        g.lift = damp(g.lift, s.hover, 14, dt); if (s.hover > 0.4) who = i;
      });
      for (const a of absent) {
        a.note.on = walk.i === a.k && there[a.k] > 0.45;
        if (a.note.on || a.note.group.visible) { const g = figs[a.i]; a.at.set(g.x, g.y + g.h * 1.02 + 0.22, g.z + 0.2); a.note.move(a.at); lightSlip(a.note); }
      }
      if (tag) {
        const a = act[walk.i - 1], text = who >= 0 && a && !a.out[who] ? a.sent[who] : '';
        if (text && text !== said) { said = text; tag.set([{ t: text, face: 'tag' }]); }
        tag.on = !!text;
        if (tag.on) { const g = figs[who]; tagAt.set(g.x - (g.front > 0.5 ? Math.sign(g.x) * g.h * 0.57 : 0), g.y + (g.front > 0.5 ? g.h * 0.95 : g.h + 0.3), g.z + 0.4); lightSlip(tag); }
        if (tag.on || tag.group.visible) tag.move(tagAt);
      }
      touch.update(dt);
    },
    dispose() {
      hide(); walk.dispose(); touch.dispose(); if (tag) tag.drop(); for (const a of absent) a.note.drop();
      for (const g of figs) { if (g.p) g.p.drop(); if (g.orb) { scene.remove(g.orb); g.orb.geometry.dispose(); g.orb.material.dispose(); } scene.remove(g.shade); g.shade.geometry.dispose(); g.shade.material.dispose(); }
      for (const th of things) { th.p.drop(); th.sign.drop(); }
      for (const list of decor) for (const d of list) { d.p.drop(); scene.remove(d.cord); } cordGeo.dispose(); cordMat.dispose();
      for (const r of rosettes) r.p.drop();
      for (const c of cords) c.dispose();
      for (const s of swags) { s.cord.dispose(); for (const l of s.lamps) for (const m of [l.m, l.glow]) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); } }
      for (const m of leaves) { scene.remove(m); m.material.dispose(); } leafGeo.dispose();
      for (const g of heads) { g.m.geometry.dispose(); g.m.material.dispose(); } camera.remove(guests); for (const m of [pit, fade]) if (m) { m.geometry.dispose(); m.material.dispose(); }
      for (const m of [...dusk, ...(veil ? [veil] : [])]) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); } for (const n of notes) n.drop();
      spot.drop(); for (const s of sweeps) s.drop();
      for (const m of [bits, shed]) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); m.dispose(); }
      for (const tex of own) tex.dispose();
    },
  };
}
