// How it hears you, by lamplight. First four things (a letter, a photograph, a sound, a strip of film) are cut into tiles,
// and the tiles fly into the glass of the stacks that take that kind and bounce off the others, where some stay on the mat.
// The letter is cut into its words. Then the stacks make room for a long low table in front of a folding screen: a voice
// that reads aloud is a long chain (you, a notepad, a bulb, a gramophone) with Claude running from one to the next, and one
// that hears you is a short, warm loop on the same table. Everything on the table stands up and folds down like a pop-up book.
import { BoxGeometry, CanvasTexture, Color, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, RingGeometry, ShaderMaterial, SRGBColorSpace, Vector3 } from 'three';
import { backOut, clamp01, damp, easeIO, easeOut, lerp, smooth, span, win } from '../core/clock.js';
import { $$ } from '../core/dom.js';
import { createTouch } from '../core/touch.js';
import { createWalk } from '../core/walk.js';
import { COMMON } from '../scene/shaders.js';
import { FLOOR } from '../scene/stack.js';
import { art } from '../worlds/_default.js';
import { world } from '../worlds/index.js';

// ---- the four things: their picture, the part of it that is paper (left, top, right, bottom in shares), how it is cut
const THINGS = [
  { box: [0, 0, 1, 1] },                                // the letter is written here (letterArt) and cut at its words
  { name: 'hear-2', box: [0.037, 0.036, 0.963, 0.964], cut: [6, 6] },
  { name: 'hear-3', box: [0.037, 0.037, 0.963, 0.963], cut: [6, 6] },
  { name: 'hear-4', box: [0.045, 0.034, 0.955, 0.964], cut: [5, 6] },
];
const RATIO = [471 / 373, 459 / 449, 455 / 451, 477 / 369];
const FLY = 1.2, SPREAD = 0.6;                       // seconds a tile is in the air, and over which they leave
const START = [0.35, 0.85, 1.35, 1.85], ALL = 3.9;   // when each thing is cut, and when everything has landed
const FACE = FLOOR.w / 2 + 0.045;                    // just in front of a stack's glass

const tileVert = /* glsl */ `
attribute vec4 aCell; attribute vec4 aFrom; attribute vec4 aTo; attribute vec4 aRnd; attribute vec2 aMode;
uniform float uTime; uniform vec3 uAt; uniform float uSize; uniform float uTurn; uniform float uCut; uniform float uHover;
uniform float uAge; uniform float uStream; uniform float uLit; uniform float uTx[5]; uniform float uFace; uniform float uKeep; uniform float uLow;
varying vec3 vW; varying vec2 vUv; varying vec2 vTile; varying vec3 vN; varying float vFront; varying float vGlow; varying float vCut;
vec3 bez(vec3 a, vec3 b, vec3 c, float t) { float s = 1.0 - t; return a * s * s + b * 2.0 * s * t + c * t * t; }
void main() {
  vec3 R0 = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U0 = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float ct = cos(uTurn), st = sin(uTurn);
  vec3 r0 = R0 * ct + U0 * st, u0 = U0 * ct - R0 * st, f0 = cross(r0, u0);
  float open = 1.0 + 0.075 * uCut + 0.13 * uHover;
  vec3 A = uAt + (r0 * aFrom.x + u0 * aFrom.y) * open * uSize;
  vec3 B = vec3(uTx[int(aTo.z + 0.5)] + aTo.x, aTo.y, uFace);
  // down and forward out of the picture, then along the row and into the glass from the front
  vec3 C = vec3(mix(A.x, B.x, 0.08 + 0.2 * aRnd.y), uLow + 1.1 * aRnd.y, uFace + 2.6 + 2.0 * aRnd.w);
  vec3 p = A, R = r0, U = u0; float size = uSize, e = 0.0, spin = 0.0; vGlow = 0.0; vCut = uCut;
  if (aMode.x < 0.5) {
    p += f0 * (0.05 * sin(uTime * 1.2 + aRnd.w * 40.0) * uCut + uHover * 0.22 * (aRnd.y - 0.3));
    vGlow = 0.16 + 0.2 * uHover;
  } else if (aMode.x < 2.5) {
    float s = (uAge - aRnd.x) / ${FLY.toFixed(2)}, t = clamp(s, 0.0, 1.0);
    e = t * t * (3.0 - 2.0 * t); vCut = 1.0;
    p = bez(A, C, B, e); size = mix(uSize, aTo.w, smoothstep(0.15, 1.0, t)) * step(0.001, s);
    spin = aRnd.z * 6.28318 * e; vGlow = 0.26 * sin(3.1416 * t) + 0.42 * smoothstep(0.7, 1.0, t) + uLit * 0.75 * step(1.0, t);
    if (aMode.x > 1.5 && s > 1.0) {
      // this stack does not take it: it knocks on the glass, falls and is gone
      float q = (s - 1.0) * ${FLY.toFixed(2)}, v = 1.5 + 1.2 * aRnd.w, h = max(B.y - 0.04, 0.0), land = (v + sqrt(v * v + 19.0 * h)) / 9.5, w = min(q, land), after = max(q - land, 0.0);
      p = B + vec3((aRnd.y - 0.5) * 1.7 * (w + 0.25 * (1.0 - exp(-after * 3.0))), 0.0, (0.5 + 1.5 * aRnd.w) * (w + 0.3 * (1.0 - exp(-after * 3.0))));
      p.y = after > 0.0 ? 0.05 + 0.2 * abs(sin(after * 7.0)) * exp(-after * 4.0) : B.y + v * w - 4.75 * w * w;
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
    p = bez(A, C, B, t); size = mix(uSize * 0.5, aTo.w, t) * smoothstep(0.02, 0.12, t) * (1.0 - smoothstep(0.93, 1.0, t)) * uStream * uKeep;
    spin = 0.5 * sin(uTime * 1.6 + aMode.y * 37.0); R = normalize(mix(r0, vec3(1.0, 0.0, 0.0), e)); U = normalize(mix(u0, vec3(0.0, 1.0, 0.0), e)); vGlow = 0.45; vCut = 1.0;
  }
  U = normalize(U - R * dot(R, U)); vec3 F = cross(R, U);
  vec3 q = position * vec3(aFrom.zw, 0.05) * size, n = normal;
  float a = spin, b = aRnd.y > 0.5 ? spin : 0.0;
  mat2 X = mat2(cos(a), sin(a), -sin(a), cos(a)), Y = mat2(cos(b), sin(b), -sin(b), cos(b));
  q.yz = X * q.yz; n.yz = X * n.yz; q.xz = Y * q.xz; n.xz = Y * n.xz;
  vec3 w = p + R * q.x + U * q.y + F * q.z;
  vW = w; vN = normalize(R * n.x + U * n.y + F * n.z); vFront = step(0.5, abs(normal.z)); vTile = uv; vUv = aCell.xy + uv * aCell.zw;
  gl_Position = size < 0.001 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const tileFrag = /* glsl */ `${COMMON}
uniform sampler2D uMap; uniform float uShow;
varying vec3 vW; varying vec2 vUv; varying vec2 vTile; varying vec3 vN; varying float vFront; varying float vGlow; varying float vCut;
void main() {
  float band, keep = irisKeep(-1.0, band) * uShow;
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

// ---- what the table is made of, drawn once
const sheet = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const rand = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
function wood(g, w, h) {
  const r = rand(77);
  g.fillStyle = '#7A4A2C'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const y = r() * h, a = 0.05 + r() * 0.12; g.strokeStyle = r() < 0.6 ? `rgba(46,22,8,${a})` : `rgba(214,150,92,${a})`; g.lineWidth = 0.6 + r() * 2.4; g.beginPath(); const x = r() * w * 0.6 - 60, l = w * (0.2 + r() * 0.7); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y + (r() - 0.5) * 9, x + l * 0.7, y + (r() - 0.5) * 9, x + l, y + (r() - 0.5) * 5); g.stroke(); }
}
// a folding screen: dusk blue paper between clouds of gold leaf, in a dark frame, six leaves wide
function screenArt(g, w, h) {
  const r = rand(4242), sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#41639A'); sky.addColorStop(0.6, '#5B7FB4'); sky.addColorStop(1, '#7093BE');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5200; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.03)' : 'rgba(10,20,50,.045)'; g.fillRect(r() * w, r() * h, 1 + r() * 26, 1); }
  // far hills in two washes
  for (const [y, c] of [[0.66, 'rgba(44,72,120,.55)'], [0.76, 'rgba(34,56,98,.7)']]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * y - 26 * Math.sin(x * 0.0061 + y * 40) - 17 * Math.sin(x * 0.0137 + y * 9)); g.lineTo(w, h); g.fill(); }
  // a low gold moon behind the middle, a few stars, and banks of cut-paper cloud rising to both sides
  const mx = w * 0.485, my = h * 0.4, mr = h * 0.27, ring = g.createRadialGradient(mx, my, mr * 0.7, mx, my, mr * 2.3);
  ring.addColorStop(0, 'rgba(255,214,130,.5)'); ring.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = ring; g.fillRect(0, 0, w, h);
  const disc = g.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr); disc.addColorStop(0, '#FFE9B4'); disc.addColorStop(1, '#EDBE63'); g.fillStyle = disc; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
  g.save(); g.clip(); for (let i = 0; i < 700; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,250,220,.12)' : 'rgba(150,90,20,.09)'; g.fillRect(mx - mr + r() * mr * 2, my - mr + r() * mr * 2, 3 + r() * 16, 2 + r() * 8); } g.restore();
  for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(255,232,180,${0.35 + r() * 0.6})`; g.beginPath(); g.arc(r() * w, r() * h * 0.55, 1 + r() * 2.4, 0, 7); g.fill(); }
  const bank = (x0, x1, high, base, fill, rim, side) => {
    const puffs = [];
    for (let x = x0; x <= x1; x += 34 + r() * 26) { const t = side > 0 ? (x - x0) / (x1 - x0) : 1 - (x - x0) / (x1 - x0), y = base - high * Math.pow(t, 1.5) * (0.82 + r() * 0.3); puffs.push([x, y, 34 + 40 * t * (0.6 + r() * 0.7)]); }
    const all = (grow) => { g.beginPath(); for (const [x, y, q] of puffs) { g.moveTo(x + q + grow, y); g.arc(x, y, q + grow, 0, 7); g.rect(x - q - grow, y, 2 * (q + grow), h - y); } };
    g.shadowColor = 'rgba(6,10,34,.55)'; g.shadowBlur = 22; g.shadowOffsetY = -3; g.fillStyle = rim; all(3); g.fill(); g.shadowColor = 'transparent';
    const f = g.createLinearGradient(0, base - high, 0, h); f.addColorStop(0, fill[0]); f.addColorStop(1, fill[1]); g.fillStyle = f; all(0); g.fill();
  };
  bank(w * 0.6, w * 1.02, h * 0.5, h * 0.98, ['#8FA0C4', '#5C74A6'], '#E9C27A', 1); bank(-20, w * 0.36, h * 0.44, h * 0.98, ['#8FA0C4', '#5C74A6'], '#E9C27A', -1);
  bank(w * 0.7, w * 1.02, h * 0.34, h * 1.0, ['#E8CFA6', '#B98F66'], '#FFE0A0', 1); bank(-20, w * 0.27, h * 0.3, h * 1.0, ['#E8CFA6', '#B98F66'], '#FFE0A0', -1);
  // each leaf's frame
  const n = 6, p = w / n;
  for (let k = 0; k < n; k++) {
    g.strokeStyle = '#3A2115'; g.lineWidth = 14; g.strokeRect(k * p + 6, 6, p - 12, h - 12);
    g.strokeStyle = 'rgba(226,170,98,.75)'; g.lineWidth = 2; g.strokeRect(k * p + 14, 14, p - 28, h - 28);
    g.fillStyle = '#D9A24A'; for (const [x, y] of [[k * p, 0], [(k + 1) * p - 26, 0], [k * p, h - 26], [(k + 1) * p - 26, h - 26]]) g.fillRect(x, y, 26, 26);
  }
}
// what you say: a bubble cut from the same paper as the sound (its bars dance in the scene)
function bubbleArt(g) {
  const path = () => { g.beginPath(); g.moveTo(96, 334); g.lineTo(104, 414); g.lineTo(196, 338); g.arcTo(480, 338, 480, 30, 60); g.arcTo(480, 30, 32, 30, 60); g.arcTo(32, 30, 32, 338, 60); g.arcTo(32, 338, 96, 338, 60); g.closePath(); };
  g.shadowColor = 'rgba(10,4,0,.5)'; g.shadowBlur = 16; g.shadowOffsetY = 8; g.fillStyle = '#D2652F'; path(); g.fill(); g.shadowColor = 'transparent';
  const t = g.createLinearGradient(0, 30, 0, 400); t.addColorStop(0, '#E0793F'); t.addColorStop(1, '#C85A28'); g.fillStyle = t; path(); g.fill();
  const r = rand(9); g.save(); path(); g.clip(); for (let i = 0; i < 1500; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,220,180,.07)' : 'rgba(90,20,0,.07)'; g.fillRect(r() * 512, r() * 430, 2 + r() * 10, 1 + r() * 2); } g.restore();
  g.strokeStyle = 'rgba(255,214,170,.55)'; g.lineWidth = 3; path(); g.stroke();
}
const stripArt = (ink) => (g, w, h) => {
  g.shadowColor = 'rgba(10,4,0,.45)'; g.shadowBlur = 8; g.shadowOffsetY = 5; g.fillStyle = '#F7EBCF'; g.beginPath(); g.moveTo(12, 16); g.lineTo(w - 14, 10); g.lineTo(w - 11, h - 20); g.lineTo(14, h - 15); g.closePath(); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = ink; g.lineWidth = 6; g.lineCap = 'round';
  for (const [y, l] of [[0.34, 0.86], [0.62, 0.66]]) { g.beginPath(); for (let x = 34; x < w * l; x += 4) g[x === 34 ? 'moveTo' : 'lineTo'](x, h * y + 7 * Math.sin(x * 0.13) * Math.sin(x * 0.021 + y * 9)); g.stroke(); }
};
// an empty place on a stack: a dark hollow with a stitched edge
const slotArt = (g, w, h) => { g.clearRect(0, 0, w, h); g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 16); g.fillStyle = 'rgba(26,12,8,.46)'; g.fill(); g.strokeStyle = 'rgba(26,12,8,.6)'; g.lineWidth = 13; g.stroke(); g.strokeStyle = 'rgba(255,240,208,.95)'; g.lineWidth = 7; g.setLineDash([20, 13]); g.stroke(); };
// The letter, in the page's own words, and where it is cut: at every word, long words in two. Its cells are shares of the paper (left, top, width, height)
function letterArt(text, w = 746, h = 942) {
  const cells = [], c = sheet(w, h, (g) => {
    const r = rand(311), pad = 46, size = 124, slit = 20, lines = [[]];
    g.fillStyle = '#F8E6BF'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.1)' : 'rgba(140,90,30,.05)'; g.fillRect(r() * w, r() * h, 2 + r() * 14, 1 + r() * 2); }
    g.font = `400 ${size}px "Instrument Serif"`; g.textBaseline = 'alphabetic';
    for (const word of text.trim().split(/\s+/)) { const line = lines.at(-1); if (line.length && g.measureText([...line, word].join(' ').replaceAll('*', '')).width + slit * (line.length + 1) > w - 2 * pad) lines.push([word]); else line.push(word); }
    const tall = h / lines.length, space = g.measureText(' ').width + slit; g.lineWidth = 3.2; g.lineJoin = 'round';
    lines.forEach((line, k) => {
      let x = pad; const cuts = [0];
      g.fillStyle = 'rgba(120,84,44,.3)'; g.fillRect(pad, (k + 0.82) * tall, w - 2 * pad, 3);
      line.forEach((word, i) => {
        const t = word.replaceAll('*', '');
        const half = t.length > 6 ? Math.ceil(t.length / 2) : 0, bits = half ? [t.slice(0, half), t.slice(half)] : [t];
        g.fillStyle = g.strokeStyle = t === word ? '#1E1611' : '#B4431A';
        bits.forEach((bit, j) => { if (j) { cuts.push(x + slit / 2); x += slit; } g.fillText(bit, x, (k + 0.72) * tall); g.strokeText(bit, x, (k + 0.72) * tall); x += g.measureText(bit).width; });
        x += space; if (i < line.length - 1) cuts.push(x - space / 2);
      });
      cuts.push(w); for (let i = 1; i < cuts.length; i++) cells.push([cuts[i - 1] / w, k / lines.length, (cuts[i] - cuts[i - 1]) / w, 1 / lines.length]);
    });
  });
  return { canvas: c, cells };
}
// a paper lantern for the floor: oiled paper lit from inside, a dark frame, a few leaves of bamboo in ink
function lampArt(g, w, h) {
  const lit = g.createRadialGradient(w / 2, h * 0.66, 10, w / 2, h * 0.6, h * 0.66); lit.addColorStop(0, '#FFF6D2'); lit.addColorStop(0.4, '#FFD98A'); lit.addColorStop(1, '#D9823A');
  g.fillStyle = lit; g.fillRect(0, 0, w, h);
  const r = rand(58); for (let i = 0; i < 1400; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,240,.07)' : 'rgba(150,70,10,.05)'; g.fillRect(r() * w, r() * h, 2 + r() * 20, 1); }
  g.strokeStyle = g.fillStyle = 'rgba(70,30,12,.62)'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.72, h); g.bezierCurveTo(w * 0.66, h * 0.7, w * 0.7, h * 0.4, w * 0.56, h * 0.12); g.stroke();
  for (const [x, y, a, l] of [[0.67, 0.62, 2.6, 92], [0.67, 0.6, 0.5, 70], [0.66, 0.42, 2.2, 104], [0.65, 0.4, 0.9, 74], [0.57, 0.16, 2.0, 80], [0.57, 0.15, 0.7, 66]]) { g.save(); g.translate(w * x, h * y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.45, -15, l, 0); g.quadraticCurveTo(l * 0.45, 13, 0, 0); g.fill(); g.restore(); }
  g.fillStyle = '#2A150B'; g.fillRect(0, 0, 20, h); g.fillRect(w - 20, 0, 20, h); g.fillRect(0, 0, w, 20); g.fillRect(0, h - 26, w, 26); g.fillRect(0, h * 0.34, w, 8); g.fillRect(w * 0.33, 0, 8, h * 0.34); g.fillRect(w * 0.64, 0, 8, h * 0.34);
}

const TOP = 0.98, TALL = 3.95;                        // the table top, how tall the screen stands
const LOOP = 8, LAP = 2.1;                            // seconds: once down the long chain, once around the short one
const FROM = [0, 1.05, 3.25, 4.75], LAPS = [0, 0.27, 0, 0.55];      // when each step of the chain starts, and where on the loop

export function create(ctx, el, sec) {
  const { rig, row, studio, house, mats, textures, phone } = ctx;
  const own = [];                                    // everything to free
  const keep = (x) => { own.push(x); return x; };
  const tex = (canvas, colour = true) => { const t = keep(new CanvasTexture(canvas)); if (colour) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };

  // ---- three places to stand: the five from the front, down the long table from its near end, then close and from above
  const cams = phone ? [
    () => rig.orbit(-5, 40, 7, [0, 5.0, 0], { cy: 0.36, fit: 14.6 }),
    () => rig.orbit(-13, 34, 4.6, [0, 2.1, 0], { cy: 0.38, fit: 7.3 }),
    () => rig.orbit(-4, 32, 6.2, [0, 2.0, 0], { cy: 0.38, fit: 7.3 }),
  ] : [
    () => rig.orbit(-11, 25.6, 5.4, [0, 4.55, 0], { cyd: 0.5, fit: 22.6 }),
    () => rig.orbit(-25, 16.4, 1.75, [0.35, 1.72, 0], { cx: 0.675, cyd: 0.6, fit: 14.6 }),
    () => rig.orbit(-9.5, 15.2, 2.95, [0.35, 1.85, 0], { cx: 0.655, cyd: 0.595, fit: 13.7 }),
  ];
  // The words hang about as far off as the things, so the pointer moves them together and they never run into each other
  // (in a narrower window the first words take more of its width, or their last line would hang behind the five)
  const thin = () => clamp01((2.11 - window.innerWidth / window.innerHeight) / 0.51), firstX = () => lerp(0.106, 0.055, thin()), firstW = () => lerp(0.283, 0.365, thin());
  const notes = [{ x: firstX(), y: 0.105, w: firstW(), depth: 22.5 }, { x: 0.085, y: 0.13, w: 0.235, depth: 14.5 }, { x: 0.093, y: 0.1, w: 0.226, depth: 14.5 }];
  const seam = () => rig.stops.row;
  // (reach: the words go before the camera has turned far, so they never slide under the page's own title)
  const walk = createWalk(ctx, el, sec, cams.map((cam, k) => ({ cam, note: notes[k], night: 1 })), { from: seam, to: seam, reach: 0.19 });
  if (walk.notes[0]) Object.defineProperties(walk.notes[0].spec, { x: { get: firstX }, w: { get: firstW } });      // read again when the window changes
  const touch = createTouch(ctx, el);
  const at = walk.at;

  // ---- the things and their tiles
  const lines = $$('.ail-kinds li', el), takes = lines.map((li) => (li.dataset.takes || '').split(' '));
  const said = $$('[data-stop]', el)[0], row0 = (face) => { const n = said && said.querySelector(`[data-ink="${face}"]`); return n ? n.dataset.words || n.textContent : ''; };
  const letter = letterArt(`${row0('title')} ${row0('voice').split('.')[0]}.`);
  const H = phone ? 2.75 : 2.3, X = phone ? [-4.95, -1.65, 1.65, 4.95] : [-0.55, 2.3, 5.2, 7.95], Y = phone ? [8.0, 8.0, 8.0, 8.0] : [7.6, 7.85, 7.55, 7.85], Z = [0.5, 0, 0.4, -0.1];
  const S = phone ? 1.06 : 0.82, SX = phone ? 0.58 : 0.49, SY = phone ? [1.98, 0.7] : [2.245, 0.555];      // a stack's four places: two above its mark, two below
  const uTx = { value: [0, 0, 0, 0, 0] }, uKeep = { value: 1 };
  const box = keep(new BoxGeometry(1, 1, 1));
  const things = THINGS.map((th, k) => {
    const W = H / RATIO[k], [l, t, r, b] = th.box, r01 = rand(1009 + k * 317), cell = [], from = [], to = [], rnd = [], mode = [];
    const parts = k ? Array.from({ length: th.cut[0] * th.cut[1] }, (_, i) => [(i % th.cut[0]) / th.cut[0], Math.floor(i / th.cut[0]) / th.cut[1], 1 / th.cut[0], 1 / th.cut[1]]) : letter.cells;
    // one tile: a part of the picture, what it does (0 rests in the picture, 1 is taken, 2 is refused, 3 is on the string), for which stack
    const add = ([x, y, w, h], m, tower, phase) => {
      const ox = (x + w / 2 - 0.5) * W, oy = (0.5 - y - h / 2) * H, f = S / H, string = m === 3 ? 0 : 1;
      cell.push(l + x * (r - l), 1 - t - (y + h) * (b - t), w * (r - l), h * (b - t)); from.push(ox * (string || 0.25), oy * (string || 0.2), w * W, h * H);
      to.push((k % 2 ? 1 : -1) * SX + ox * f * string, SY[k < 2 ? 0 : 1] + oy * f * string, tower, f);
      rnd.push(SPREAD * (0.5 * r01() + 0.5 * (y + h / 2)) + tower * 0.05, r01(), r01() < 0.5 ? -1 : 1, r01()); mode.push(m, phase);
    };
    for (const p of parts) add(p, 0, 0, 0);
    ctx.data.order.forEach((id, tower) => {
      const yes = takes[k].includes(id), n = 9;
      for (const p of parts) add(p, yes ? 1 : 2, tower, 0);
      if (yes) for (let i = 0; i < n; i++) add(parts[(i * 7 + tower * 3) % parts.length], 3, tower, (i + tower * 0.31) / n);
    });
    const geo = keep(new InstancedBufferGeometry());
    geo.index = box.index; for (const n of ['position', 'normal', 'uv']) geo.setAttribute(n, box.attributes[n]);
    for (const [n, list, size] of [['aCell', cell, 4], ['aFrom', from, 4], ['aTo', to, 4], ['aRnd', rnd, 4], ['aMode', mode, 2]]) geo.setAttribute(n, new InstancedBufferAttribute(new Float32Array(list), size));
    geo.instanceCount = mode.length / 2;
    const mat = keep(new ShaderMaterial({ vertexShader: tileVert, fragmentShader: tileFrag, uniforms: { ...mats.shared, uMap: { value: k ? null : tex(letter.canvas) }, uShow: { value: 1 }, uAt: { value: new Vector3() }, uSize: { value: 1 }, uTurn: { value: 0 }, uCut: { value: 0 }, uHover: { value: 0 }, uAge: { value: -1 }, uStream: { value: 0 }, uLit: { value: 0 }, uTx, uFace: { value: FACE }, uKeep, uLow: { value: phone ? 4.4 : 3.6 } } }));
    const mesh = new Mesh(geo, mat); mesh.frustumCulled = false; mesh.visible = false; ctx.scene.add(mesh);
    const thing = { k, mesh, u: mat.uniforms, W, H, ok: !k, start: START[k], pos: mat.uniforms.uAt.value, foot: new Vector3(), lit: 0 };
    if (k) textures.load(art('house', th.name)).then((m) => { if (m) { mat.uniforms.uMap.value = m; thing.ok = true; } });
    thing.spot = touch.spot({ at: () => thing.pos, w: W * 1.05, h: H * 1.05, label: `Cut up the ${['words', 'picture', 'sound', 'video'][k]} again`, tap: () => { if (!ctx.reduced) thing.start = clock.T; pin = k; pinFor = 4; } });
    // its name, on a slip under it
    thing.slip = phone || !lines[k] ? null : ctx.ink.note([{ t: lines[k].children[0].textContent, face: 'tag' }], { w: 0.2, slip: '#FBF5E6', tone: ['#1B1713'], night: 0, plane: 'face', align: 'center', order: 14, at: () => thing.foot.set(X[k], Y[k] - H / 2 - 0.34, Z[k] + 0.3) }).hang(cams[0]);
    return thing;
  });
  // four empty places on every stack, filled as the tiles land. The ones that stay empty are what it does not take
  const slotMat = keep(mats.paper(tex(sheet(160, 160, slotArt)), { side: -1, blended: true, self: true, opacity: 0 }));
  const slotGeo = keep(new PlaneGeometry(S, S)), slots = row.towers.flatMap((tw) => THINGS.map((_, k) => {
    const m = new Mesh(slotGeo, slotMat); m.userData.of = takes[k].includes(tw.id) ? k : -1; m.position.set((k % 2 ? 1 : -1) * SX, SY[k < 2 ? 0 : 1], FACE - 0.03); m.renderOrder = 2; tw.group.add(m); return m;
  }));

  // ---- the table, the folding screen behind it
  const set = new Group(); set.visible = false; ctx.scene.add(set);
  const grain = tex(sheet(1024, 256, wood));
  const plank = (tint) => keep(mats.paper(grain, { side: -1, tint }));
  const light = plank('#FFFFFF'), mid = plank('#B59A8B'), dark = plank('#6E5A55');
  const brass = plank('#F2B871');
  const block = (w, h, d, x, y, z) => { const m = new Mesh(keep(new BoxGeometry(w, h, d)), [dark, dark, light, dark, mid, dark]); m.position.set(x, y, z); set.add(m); return m; };
  const AWAY = phone ? 12 : 24, LEAVE = phone ? 14.5 : 20;      // how far off the table waits, how far the stacks go
  const LONG = phone ? 6.7 : 9.0, DEEP = 2.3, MID = phone ? 0 : 0.3, LEAF = 1.62, FOLDS = phone ? 4 : 6, FRONT = DEEP / 2 - 0.11;
  block(LONG, 0.13, DEEP, MID, TOP - 0.065, 0); block(LONG - 0.5, 0.56, 0.09, MID, TOP - 0.41, FRONT - 0.045);
  for (const y of [0.2, 0.62]) { const m = new Mesh(keep(new BoxGeometry(LONG - 1.3, 0.018, 0.012)), brass); m.position.set(MID, TOP - y, FRONT + 0.004); set.add(m); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) block(0.3, TOP - 0.13, 0.3, MID + x * (LONG / 2 - 0.42), (TOP - 0.13) / 2, z * (DEEP / 2 - 0.3));
  const soft = textures.soft(), round = textures.soft(true);
  const shade = (w, d, x, y, z, a, map = round) => { const m = new Mesh(keep(new PlaneGeometry(w, d)), keep(mats.paper(map, { side: -1, blended: true, mask: true, tint: '#080406', opacity: a }))); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 3; set.add(m); return m; };
  shade(LONG * 1.3, DEEP * 1.9, MID, 0.02, 0.1, 0.62, soft).renderOrder = -6;
  const paint = tex(sheet(1920, 768, screenArt)), leafSide = keep(mats.paper(null, { side: -1, plain: true, tint: '#3A2115' }));
  const leafFace = [0, 1].map((k) => keep(mats.paper(paint, { side: -1, tint: k ? '#FFFFFF' : '#D5D3DE' })));
  const leaves = Array.from({ length: FOLDS },      // (a phone has room for the middle four)
    (_, k) => {
    const g = keep(new BoxGeometry(LEAF, TALL, 0.06)), uv = g.attributes.uv;
    for (let i = 16; i < 20; i++) uv.setX(i, ((6 - FOLDS) / 2 + k + uv.getX(i)) / 6);
    const m = new Mesh(g, [leafSide, leafSide, leafSide, leafSide, leafFace[k % 2], leafSide]); set.add(m); return m;
  });
  const fold = (a, mid) => {
    const c = Math.cos(a), s = Math.sin(a); let x = mid - (FOLDS / 2) * LEAF * c, z = -2.5;
    for (let k = 0; k < FOLDS; k++) { const m = leaves[k], d = k % 2 ? -1 : 1; m.position.set(x + (LEAF * c) / 2, TALL / 2 + 0.02, z + (d * LEAF * s) / 2); m.rotation.y = -d * a; x += LEAF * c; z += d * LEAF * s; }
  };
  // a paper lantern on the mat, at the near end of the table
  const LAMP = { x: -6.15, z: 1.15, y: 0.98 }, lampOn = !phone;
  let lampMat = null, pool = null;
  if (lampOn) {
    lampMat = keep(mats.paper(tex(sheet(256, 340, lampArt)), { side: -1, self: true }));
    const stand = new Group(); stand.position.set(LAMP.x, 0, LAMP.z); stand.rotation.y = 0.42; set.add(stand);
    const part = (w, h, y, x = 0, z = 0, list = dark) => { const m = new Mesh(keep(new BoxGeometry(w, h, w)), list); m.position.set(x, y, z); stand.add(m); };
    part(0.98, 1.3, LAMP.y, 0, 0, [lampMat, lampMat, dark, dark, lampMat, lampMat]); part(1.12, 0.07, LAMP.y + 0.68); part(1.06, 0.07, LAMP.y - 0.68);
    for (const x of [-1, 1]) for (const z of [-1, 1]) part(0.1, 0.3, 0.15, x * 0.42, z * 0.42);
    pool = new Mesh(keep(new PlaneGeometry(7.4, 5.4)), keep(mats.paper(textures.halo(), { side: -1, blended: true, self: true, tint: '#FFA94E', opacity: 0 })));
    pool.rotation.x = -Math.PI / 2; pool.position.set(LAMP.x + 0.2, 0.03, LAMP.z + 0.3); pool.renderOrder = -5.5; set.add(pool);
  }

  // ---- what stands on it. Each stands up from the table like a page of a pop-up book (stand, 0 flat to 1 up)
  const prop = (name, w, foot, order = 6) => { const p = house.prop(name, { w, pivot: [0.5, 1 - foot], sway: 0, order }); p.base = w; p.tall = 0; p.up = 0; return p; };
  const stand = (p, k) => { if (p.ok && !p.tall) p.tall = p.ratio; p.up = k; p.show = k > 0.015 ? 1 : 0; if (p.tall) p.ratio = p.tall * Math.max(0.01, k); };
  const pad = prop('hearb-1', 1.34, 0.033), bulb = prop('hearb-2', 1.16, 0.031), horn = prop('hearb-3', 1.78, 0.024), ear = prop('hearb-4', 1.2, 0.025);
  const urls = [sheet(512, 430, bubbleArt), sheet(300, 120, stripArt('#7D7568')), sheet(300, 120, stripArt('#C2571F'))].map((c) => c.toDataURL());
  const bubble = house.prop(urls[0], { w: 1.5, order: 6 }), strips = [house.prop(urls[1], { w: 0.92, order: 9 }), house.prop(urls[2], { w: 0.92, order: 9 })];
  const FIG = { anthropic: [1.26, 0.11], openai: [0.98, 0.03], google: [0.94, 0.02], meta: [0.98, 0.03], xai: [0.96, 0.03] }, small = phone ? 0.74 : 1;
  const figures = ctx.data.order.map((id, k) => ({ id, k, p: prop(world(id).art.hero, FIG[id][0] * small, FIG[id][1], 7 + k * 0.01) }));
  const claude = figures[0].p, four = figures.slice(1), onTable = [pad, bulb, horn, ear, ...figures.map((f) => f.p)];
  const feet = onTable.map((p) => ({ p, m: shade(1, 1, 0, TOP + 0.008, 0, 0.5) }));
  // the bars of the bubble, the light around whatever is at work, the rings of sound
  const barGeo = keep(new PlaneGeometry(1, 1)), barMat = keep(mats.paper(null, { side: -1, blended: true, plain: true, tint: '#FBF0D8' })), speech = new Group(); ctx.scene.add(speech);
  const bars = Array.from({ length: 9 }, (_, k) => { const m = new Mesh(barGeo, barMat); m.renderOrder = 6.5; m.position.x = (k - 4) * 0.13; m.scale.set(0.072, 0.2, 1); speech.add(m); return m; });
  const glowing = (tint, order) => { const m = new Mesh(barGeo, keep(mats.paper(textures.halo(), { side: -1, blended: true, self: true, tint, opacity: 0 }))); m.renderOrder = order; m.visible = false; ctx.scene.add(m); return m; };
  const halos = Array.from({ length: 4 }, () => glowing('#FFC56B', 5)), spark = glowing('#FFF3CF', 20), core = glowing('#FFFFFF', 20.1), lampHalo = glowing('#FFB457', 2);
  const arcGeo = keep(new RingGeometry(0.93, 1, 26, 1, -0.6, 1.2));
  const rings = Array.from({ length: 9 }, () => { const m = new Mesh(arcGeo, keep(mats.paper(null, { side: -1, blended: true, plain: true, self: true, tint: '#FFC96E', opacity: 0 }))); m.renderOrder = 9; m.visible = false; ctx.scene.add(m); return m; });
  const lights = [...halos, spark, core, lampHalo, ...rings];
  const cord = ctx.createThread({ color: '#E9AE58', radius: 0.017, head: false, max: 48 }), back = ctx.createThread({ color: '#E9AE58', radius: 0.017, head: false, max: 32 }), tail = ctx.createThread({ color: '#FFF0C4', radius: 0.034, head: false, max: 20 }), threads = [cord, back, tail];
  const pts = (n) => Array.from({ length: n }, () => new Vector3());
  cord.points = pts(46); back.points = pts(28); tail.points = pts(16);

  // where each of the four stands: along the long chain (0), around the short loop (1). Where Claude stops on his way: by you, by the notepad, by the bulb and the handle of the gramophone
  const WHERE = phone ? [[-2.5, -2.3], [-0.95, -1.12], [0.7, 0.2], [2.25, 0.2]] : [[-3.35, -2.95], [-1.25, -1.5], [0.88, 0.12], [3.2, 0.12]];
  const nodeX = (k, m) => lerp(WHERE[k][0], WHERE[k][1], k === 3 ? easeIO(span(m, 0.04, 0.66)) : m);
  const STOPS = phone ? [-1.72, -0.18, 1.32] : [-2.47, -0.5, 1.6], NEAR = 0.8, SEATS = phone ? [1.5, 0.53] : [1.68, 0.78];

  // the steps, on slips along the front of the table (each a little to the left of its thing: the camera sees the front from the side)
  const STEP_AT = [[0, 1, 2, 3], [0, 1, 3]], stepText = $$('.ail-steps', el).map((ol) => $$('li', ol).map((li) => li.textContent)), PASTE = [[0.931, -0.453], [0.931, -0.147]];
  const steps = phone ? [] : stepText.flatMap((list, s) => list.map((t, k) => {
    const node = STEP_AT[s][k], spot = new Vector3(), place = () => spot.set(nodeX(node, s) * PASTE[s][0] + PASTE[s][1] + set.position.x, TOP - 0.41, FRONT + 0.03);
    return { s, k, node, place, lit: 0, note: ctx.ink.note([{ t, face: 'tag' }], { w: 0.22, slip: '#FBF5E6', tone: ['#1B1713'], night: 0, plane: 'wall', align: 'center', order: 5.5, at: place }).hang(cams[1 + s]) };
  }));
  const CREAM = new Color('#FBF5E6'), GOLD = new Color('#FFC75A');
  const paintSlip = (note, k) => { const l = note.lines[0]; if (l && l.slip) l.slip[1].material.uniforms.uTint.value.copy(CREAM).lerp(GOLD, k); };

  const tops = pts(4), v = new Vector3(), want = new Vector3(), other = new Vector3(), head = new Vector3();
  // the path of the message: 0..1 from you to the first, 1..2 to the bulb, 2..3 to the horn, 3..4 back to you
  function path(f, out) {
    const i = Math.min(3, Math.floor(f)), t = f - i, a = tops[i], b = tops[(i + 1) % 4];
    out.lerpVectors(a, b, t); out.y += (i === 3 ? 0.8 : 0.3 * Math.min(2, a.distanceTo(b))) * 4 * t * (1 - t); out.z += (i === 3 ? -0.5 : 0.5) * 4 * t * (1 - t);
    return out;
  }
  const round3 = (x) => { const w = ((x % 3) + 3) % 3; return w < 2 ? w : 3 + (w - 2) * 0.9999; };      // the loop leaves the bulb out
  const run = { x: 0, y: 0, turn: 0 };               // Claude, c seconds into the chain
  function courier(c, time) {
    const a = span(c, 1.0, 1.5), b = span(c, 2.6, 3.35), d = span(c, 7.2, 7.95);
    run.x = lerp(lerp(lerp(STOPS[0], STOPS[1], easeIO(a)), STOPS[2], easeIO(b)), STOPS[0], easeIO(d));
    run.y = 0.5 * Math.sin(Math.PI * a) + 0.42 * Math.abs(Math.sin(Math.PI * 2 * b)) + 0.36 * Math.abs(Math.sin(Math.PI * 3 * d)) + 0.05 * act[1] * Math.abs(Math.sin(time * 11)) + 0.15 * act[3] * Math.abs(Math.sin(time * 5.2));
    run.turn = -0.16 * Math.sin(Math.PI * a) - 0.12 * Math.sin(Math.PI * b) + 0.12 * Math.sin(Math.PI * d) + 0.1 * act[0] + 0.05 * act[1] * Math.sin(time * 13) + 0.05 * act[2] * Math.sin(time * 1.5) + 0.08 * act[3] * Math.sin(time * 5.2);
  }

  const clock = { T: 0, c: 0, l: 0, a: 0 };          // seconds: since you came to the things, in the long chain, around the loop, since you came to this stop of the table
  let pin = -1, pinFor = 0, cur = -1, voice = 0, seen = -1;
  const dim = [0, 0, 0, 0, 0], lit = [0, 0, 0, 0, 0], act = [0, 0, 0, 0], lap4 = [0, 0, 0, 0], poke = [0, 0, 0, 0], glow = new Vector3(3.4, 6.6, 3), warm = new Color('#FFD09A');
  // touch: you, or any step of the chain, plays from there
  const play = (k) => { clock.c = FROM[k]; clock.l = LAPS[k] * LAP; if (k) poke[k] = 1; else voice = 1; };
  const say = touch.spot({ at: () => v.set(bubble.x, bubble.y, bubble.z), w: 1.5, h: 1.25, label: 'Say something', tap: () => play(0) });
  const from = (k, s) => `${(stepText[s] || [])[k] || 'This step'}: play it from here`;
  const tap = (p, k, h, label) => { const s = touch.spot({ at: () => v.set(p.x, TOP + h / 2, p.z), w: p.base, h, label, tap: () => play(k) }); s.p = p; s.k = k; return s; };
  const taps = [tap(pad, 1, 1.6, from(1, 0)), tap(bulb, 2, 1.65, from(2, 0)), tap(horn, 3, 2.0, from(3, 0)), tap(ear, 1, 1.9, from(1, 1))], hornLabels = [from(3, 0), from(2, 1)];
  const ring = (m, x, y, z, turn, s, o) => { m.visible = o > 0.01; if (!m.visible) return; m.position.set(x, y, z); m.quaternion.copy(ctx.camera.quaternion); m.rotateZ(turn); m.scale.setScalar(s); m.material.uniforms.uOpacity.value = o; };
  const halo = (m, x, y, z, s, o) => { m.visible = o > 0.01; if (!m.visible) return; m.position.set(x, y, z); m.quaternion.copy(ctx.camera.quaternion); m.scale.setScalar(s); m.material.uniforms.uOpacity.value = o; };
  const clearTable = () => {
    set.visible = false; speech.visible = false; say.on = false;
    for (const s of taps) s.on = false;
    for (const m of lights) m.visible = false;
    for (const s of steps) s.note.on = false;
    for (const t of threads) if (t.show) { t.show = 0; t.update(); }
  };
  const hide = () => {
    clearTable();
    for (const t of things) { t.mesh.visible = false; if (t.slip) t.slip.on = false; }
    for (const m of slots) m.visible = false;
  };

  return {
    stops: walk.stops,
    enter() { if (clock.T < ALL) clock.T = 0; },
    leave() { walk.leave(); touch.leave(); hide(); seen = -1; },
    update(t, dt, u) {
      walk.update(u);
      const still = ctx.reduced, time = still ? 1.3 : ctx.time;
      const inn = smooth(span(u, 0.08, at[0] - 0.08)), a = walk.to(0), m = smooth(walk.to(1, 0.06, 0.94)), out = span(u, at[2] + 0.17, sec.screens - 0.03);
      // one push: the five leave to the left as the table comes in from the right, and at the end the other way
      const gone = Math.min(easeIO(span(a, 0.02, 0.76)), 1 - easeIO(span(out, 0, 0.72))), first = inn * (1 - smooth(span(a, 0.3, 0.8)));

      // ---- 1. cut, and taken
      if (u < at[0] * 0.42) { clock.T = 0; for (const th of things) th.start = START[th.k]; } else if (u > at[0] + 0.3 && clock.T < ALL) clock.T = clock.T ? clock.T + dt * 4 : 99;
      else if (walk.i === 0 || clock.T > 0) clock.T += dt;
      if (still && u > at[0] * 0.42) clock.T = 99;
      const T = clock.T, asked = walk.i === 0;
      pinFor -= dt;
      for (const th of things) if (th.spot.hover > 0.35) { pin = th.k; pinFor = Math.max(pinFor, 0.25); }
      const held = pinFor > 0 && asked;
      cur = held ? pin : T > ALL ? Math.floor((T - ALL) / 3.6 + 3) % 4 : -1;
      uKeep.value = out > 0 ? 0 : 1 - smooth(span(a, 0.6, 0.72));
      const wide = phone ? 2.78 : 4.2;
      row.towers.forEach((tw, i) => {
        let hit = 0, no = 0;
        for (const th of things) { const landing = win(T - th.start, FLY * 0.8, FLY + SPREAD, 0.3); if (takes[th.k].includes(ctx.data.order[i])) hit += landing; else no += landing; }
        // (a stack that is offered what it does not take shakes its head)
        tw.shift = ((i - 2) * wide - tw.x) * inn * (1 - Math.min(1, out * 1.4)) - LEAVE * gone + (still ? 0 : 0.05 * Math.min(1, no) * Math.sin(T * 38)); tw.show = gone > 0.995 ? 0 : 1;
        uTx.value[i] = tw.x + tw.shift;
        const takesIt = cur >= 0 && takes[cur].includes(ctx.data.order[i]);
        dim[i] = damp(dim[i], held && !takesIt ? 0.62 : 0, 7, dt); lit[i] = damp(lit[i], first * (takesIt ? (held ? 0.5 : 0.16) : 0), 6, dt);
        tw.dim = dim[i];
        for (const f of tw.floors) f.lit = clamp01(lit[i] * (0.8 + 0.2 * Math.sin(time * 3 + f.i * 0.5)) + 0.3 * Math.min(1, hit) * first);
        tw.char.scale = 1 + 0.07 * lit[i] * (1 + Math.sin(time * 5 + i));
      });
      for (const s of slots) { const k = s.userData.of; s.visible = inn > 0.02 && uKeep.value > 0 && !(out > 0) && (k < 0 || T - things[k].start < FLY + SPREAD); }
      slotMat.uniforms.uOpacity.value = 0.85 * inn * uKeep.value;
      for (const th of things) {
        const k = th.k, uu = th.u, on = smooth(span(inn, 0.16 + k * 0.1, 0.66 + k * 0.1)) * (1 - easeIO(span(a, 0.04 + 0.05 * k, 0.5 + 0.05 * k))), age = T - th.start;
        th.mesh.visible = th.ok && (on > 0.002 || (inn > 0.002 && uKeep.value > 0));
        const h = th.spot.hover, bob = still ? 0 : Math.sin(time * 0.8 + k * 1.7);
        th.pos.set(X[k] + (still ? 0 : 0.05 * Math.sin(time * 0.5 + k)), Y[k] + 0.08 * bob + (1 - on) * 6.5 + h * 0.12, Z[k]);
        uu.uTurn.value = (k % 2 ? -1 : 1) * 0.035 + (still ? 0 : 0.018 * Math.sin(time * 0.6 + k * 2)) + (1 - on) * 0.3 * (k % 2 ? 1 : -1);
        const pop = age > 0 && age < 0.6 ? Math.sin((age / 0.6) * Math.PI) : 0;
        uu.uSize.value = (0.9 + 0.1 * on) * (1 + 0.05 * pop + 0.04 * h) * (on > 0.002 ? 1 : 0.0001);
        uu.uCut.value = smooth(span(age, -0.25, 0.1)); uu.uHover.value = Math.max(h, 0.55 * pop); uu.uAge.value = age;
        uu.uStream.value = still ? 0 : damp(uu.uStream.value, cur === k && asked && age > FLY + SPREAD ? 1 : 0, 4, dt);
        th.lit = damp(th.lit, cur === k && asked ? (held ? 1 : 0.55) : held ? -0.35 : 0, 6, dt); uu.uLit.value = th.lit;
        th.spot.on = asked && on > 0.9;
        if (th.slip) { th.slip.on = asked && T > 0.1 + k * 0.2; if (th.slip.group.visible || th.slip.on) { th.slip.move(th.foot.set(th.pos.x, th.pos.y - H / 2 - 0.36, Z[k] + 0.3)); paintSlip(th.slip, Math.max(h, 0.9 * clamp01(th.lit))); } }
      }

      // ---- 2 and 3. the table
      const on = gone > 0.002, far = (1 - gone) * AWAY, chain = walk.i === 1, loop = walk.i === 2;
      if ((chain || loop) && walk.i !== seen) { seen = walk.i; clock.a = 0; } else if (asked) seen = -1;
      clock.a += dt; clock.c = chain ? clock.c + dt : asked || loop ? 0 : clock.c; clock.l = loop ? clock.l + dt : 0; voice = damp(voice, 0, 1.6, dt);
      const lamp = smooth(span(a, 0.72, 1));
      if (on) {
        set.visible = true; set.position.x = far;
        fold(lerp(1.38, 0.3, Math.min(easeIO(span(a, 0.42, 0.92)), 1 - smooth(span(out, 0, 0.6)))), phone ? lerp(0.5, 0.15, m) : lerp(1.35, 0.74, m));
        const c = still ? 4 : clock.c % LOOP, lap = still ? 0.55 : (clock.l / LAP) % 1, busy = chain ? 1 : 0, beat = loop ? 0.5 + 0.5 * Math.cos(lap * Math.PI * 2 - 4.4) : 0;
        // who is at work now
        if (still) act.fill(busy * 0.8); else { act[0] = busy * win(c, 0.05, 0.95, 0.2); act[1] = busy * win(c, 1.4, 2.5, 0.25); act[2] = busy * win(c, 3.45, 4.75, 0.3); act[3] = busy * win(c, 5.25, 7.1, 0.3); }
        lap4[0] = win(lap, -0.05, 0.2, 0.12) + win(lap, 0.95, 1.2, 0.12); lap4[1] = win(lap, 0.27, 0.45, 0.12); lap4[3] = win(lap, 0.55, 0.85, 0.12);
        const sing = Math.max(act[3], loop ? 0.75 : 0), hum = Math.sin(time * 15) * 0.5 + 0.5;
        for (let k = 1; k < 4; k++) poke[k] = damp(poke[k], 0, 3.5, dt);
        // you
        const speaking = Math.max(act[0], loop ? 0.35 + 0.65 * lap4[0] : 0, voice), b0 = backOut(span(a, 0.58, 0.82), 1.5);
        bubble.show = b0 > 0.02 ? 1 : 0; bubble.x = nodeX(0, m) + far; bubble.y = TOP + 1.12 + 0.05 * Math.sin(time * 1.3) + 0.06 * say.hover - 0.5 * (1 - b0); bubble.z = 0.25; bubble.w = 1.5 * b0 * (1 + 0.07 * act[0] + 0.05 * speaking * hum + 0.08 * say.hover); bubble.turn = 0.03 * Math.sin(time * 0.9) + 0.03;
        speech.visible = b0 > 0.05; speech.position.set(bubble.x, bubble.y + 0.075 * bubble.w, bubble.z); speech.quaternion.copy(ctx.camera.quaternion); speech.rotateZ(bubble.turn); speech.translateZ(0.02); speech.scale.setScalar(Math.max(0.01, bubble.w / 1.5));
        for (let k = 0; k < 9; k++) { const env = 1 - Math.abs(k - 4) / 5.4; bars[k].scale.y = 0.09 + env * (0.24 + 0.06 * Math.sin(time * 2 + k) + (0.42 * Math.max(speaking, say.hover)) * (0.5 + 0.5 * Math.sin(time * (9 + (k % 3) * 2.3) + k * 1.9))); }
        // the notepad and the bulb fold down as the ear stands up in the notepad's place, and the horn comes close
        const q = 1 - easeIO(span(m, 0.05, 0.5)), e = backOut(span(m, 0.16, 0.62), 1.4), wide1 = (k, i) => 1 + 0.06 * taps[i].hover + 0.12 * poke[k];
        stand(pad, backOut(span(a, 0.66, 0.88), 1.5) * q); pad.x = nodeX(1, m) + far; pad.y = TOP; pad.z = 0.1; pad.w = pad.base * wide1(1, 0) * (1 + 0.09 * act[1]); pad.turn = still ? 0 : act[1] * 0.03 * Math.sin(time * 17);
        stand(ear, e); ear.x = nodeX(1, m) + far; ear.y = TOP; ear.z = -0.06; ear.w = ear.base * wide1(1, 3) * (1 + (loop ? 0.06 * lap4[1] : 0)); ear.turn = loop ? 0.05 * lap4[1] : 0;
        stand(bulb, backOut(span(a, 0.73, 0.93), 1.5) * (1 - easeIO(span(m, 0.12, 0.55)))); bulb.x = nodeX(2, m) + far; bulb.y = TOP + (0.14 + 0.05 * Math.sin(time * 1.1)) * bulb.up; bulb.z = 0.05; bulb.w = bulb.base * wide1(2, 1) * (1 + 0.13 * act[2] * (0.75 + 0.25 * Math.sin(time * 6)));
        stand(horn, backOut(span(a, 0.8, 0.98), 1.5)); horn.x = nodeX(3, m) + far; horn.y = TOP; horn.z = 0; horn.w = horn.base * wide1(3, 2) * (1 + 0.07 * act[3] + 0.025 * sing * hum); horn.turn = 0.022 * sing * Math.sin(time * 9);
        // Claude does all of it himself: he hops in from where his stack went, runs down the chain, and leaves before the others come
        courier(c, time);
        const inS = span(a, 0.6, 1), off = easeIO(span(m, 0, 0.42)), cx = lerp(lerp(phone ? -5 : -9, run.x, easeOut(inS)), phone ? -5 : -9, off), edge = MID - LONG / 2;
        claude.show = inS > 0.02 && off < 0.98 ? 1 : 0; claude.x = cx + far; claude.z = NEAR; claude.w = claude.base * (1 + 0.05 * act[2] * Math.sin(time * 2)); claude.turn = still ? 0 : run.turn + 0.2 * Math.sin(Math.PI * off) - 0.12 * Math.sin(Math.PI * inS);
        claude.y = TOP * smooth(span(cx, edge - 0.5, edge + 0.05)) + (still ? 0 : run.y * (1 - off)) + 0.75 * Math.abs(Math.sin(Math.PI * 3 * inS)) * (1 - 0.4 * inS) + 0.6 * Math.abs(Math.sin(Math.PI * 3 * off)); claude.up = claude.show;
        for (const f of four) {
          const k = f.k - 1, p = f.p;
          stand(p, backOut(span(m, 0.52 + k * 0.08, 0.76 + k * 0.08), 1.5)); p.x = SEATS[0] + k * SEATS[1] + far; p.z = k % 2 ? 0.34 : 0;
          p.y = TOP + (still || !loop ? 0 : 0.13 * Math.abs(Math.sin(time * 5.2 + f.k * 0.8))); p.turn = still || !loop ? 0 : 0.05 * Math.sin(time * 5.2 + f.k * 0.8);
        }
        for (const o of feet) { const p = o.p, lift = Math.max(0, p.y - TOP), x = p.x - far; o.m.visible = p.up > 0.02 && p.show > 0 && x > edge; if (!o.m.visible) continue; o.m.position.x = x; o.m.position.z = p.z + 0.02; o.m.scale.set(p.w * (1.25 + lift * 0.3), p.w * 0.5, 1); o.m.material.uniforms.uOpacity.value = 0.5 * Math.min(1, p.up) * Math.max(0, 1 - lift * 0.8); }

        // the cord they hang on, and what travels along it
        const e1 = clamp01(e); tops[0].set(bubble.x + 0.25, bubble.y + 0.6, 0.3); tops[1].set(pad.x, TOP + lerp(1.66, 1.92, e1), 0.1); tops[2].set(lerp(bulb.x, horn.x + 0.35, easeIO(span(m, 0.1, 0.7))), lerp(TOP + 1.86, TOP + 2.02, m), 0.1); tops[3].set(horn.x + 0.35, TOP + 2.02, 0.1);
        const drawn = Math.min(smooth(span(a, 0.9, 1)), 1 - smooth(span(out, 0, 0.2)));
        for (let k = 0; k < 46; k++) path((k / 45) * 2.9999, cord.points[k]); cord.head = drawn; cord.show = 0.75 * drawn; cord.update();
        for (let k = 0; k < 28; k++) path(3 + (k / 27) * 0.9999, back.points[k]); back.head = smooth(span(m, 0.6, 1)); back.show = 0.75 * drawn * (m > 0.6 ? 1 : 0); back.update();
        // what it wrote down, over Claude's head from the notepad to the bulb. Then the answer, from the bulb to the gramophone
        head.set(claude.x - 0.06, claude.y + (phone ? 0.92 : 1.16), NEAR + 0.05);
        const s1 = strips[0], s2 = strips[1], up1 = smooth(span(c, 2.35, 2.68)), up2 = smooth(span(c, 3.3, 3.62)), h2 = span(c, 4.72, 5.35), g2 = easeIO(h2);
        s1.show = still ? 0 : busy * win(c, 2.32, 3.5, 0.12); v.set(pad.x, TOP + 1.5, 0.5).lerp(head, up1).lerp(other.set(bulb.x, TOP + 1.2, 0.4), up2); s1.x = v.x; s1.y = v.y + 0.35 * Math.sin(Math.PI * up1) + 0.3 * Math.sin(Math.PI * up2); s1.z = v.z; s1.w = 0.88 * (1 - 0.55 * up2); s1.turn = 0.16 * Math.sin(time * 7) * (1 - up2);
        s2.show = still ? 0 : busy * smooth(h2 * 9) * (1 - smooth((h2 - 0.88) / 0.12)); path(2 + g2, v); s2.x = v.x; s2.y = v.y + 0.12; s2.z = 0.6; s2.w = 0.92 * (0.7 + 0.3 * Math.sin(Math.PI * Math.min(1, h2 * 1.02))); s2.turn = 0.28 - 0.56 * g2 + 0.08 * Math.sin(time * 6);
        // around the loop a light runs, quick and warm, with a tail
        const f3 = lap * 3, live = loop ? smooth(clock.a * 3) : 0;
        for (let k = 0; k < 16; k++) path(round3(f3 - 0.62 * (1 - k / 15)), tail.points[k]); tail.head = 1; tail.show = live; tail.update();
        path(round3(f3), v); halo(spark, v.x, v.y, v.z + 0.1, 0.95 + 0.2 * Math.sin(time * 9), 0.9 * live); halo(core, v.x, v.y, v.z + 0.12, 0.3, live);
        const litX = v.x;
        // sound: from you to whatever listens, and out of the horn
        const amt0 = Math.max(act[0], loop ? 0.8 : 0, voice), speed = loop ? 0.95 : 0.8;
        for (let k = 0; k < 9; k++) {
          const mine = k < 4, n = mine ? 4 : 5, p = still ? (k % n) / n : (time * speed + (mine ? k : k - 4) / n) % 1, o = Math.sin(Math.PI * p) * 0.85;
          if (mine) ring(rings[k], bubble.x + 0.62, bubble.y + 0.02, 0.4, -0.12, 0.16 + 0.75 * p, o * amt0);
          else ring(rings[k], horn.x + 0.44, horn.y + 1.42, 0.3, 0.5, (loop ? 0.42 : 0.36) + (loop ? 1.15 : 0.72) * p, o * sing);
        }
        for (let k = 0; k < 4; k++) { const p = k === 1 ? pad : k === 2 ? bulb : k === 3 ? horn : bubble, o = Math.max(act[k], loop ? 0.55 * Math.min(1, lap4[k]) : 0); halo(halos[k], p.x + (k === 3 ? 0.45 : 0), k ? TOP + (k === 1 ? 1.0 : k === 2 ? 1.25 : 1.5) : p.y, -0.6, k === 2 ? 4.2 : 3.4, o * (k === 2 ? 0.95 : 0.6)); }
        // the lantern on the mat lights as you arrive
        if (lampOn) {
          const breath = still ? 1 : 1 + 0.035 * Math.sin(time * 1.9) + 0.02 * Math.sin(time * 5.3), lit1 = lamp * (1 - smooth(span(out, 0.1, 0.7)) * 0.7);
          lampMat.uniforms.uTint.value.setRGB(1, 0.94, 0.86).multiplyScalar((0.16 + 0.84 * lit1) * breath); pool.material.uniforms.uOpacity.value = 0.42 * lit1 * breath;
          halo(lampHalo, LAMP.x + far, LAMP.y + 0.1, LAMP.z - 0.75, 5.2 * breath, 0.5 * lit1);
        }
        // the lamplight goes where the work is
        const f = smooth(span(c, 0.9, 1.5)) + smooth(span(c, 2.6, 3.5)) + smooth(span(c, 4.7, 5.4)) - 3 * smooth(span(c, 7.2, 7.95)), i0 = Math.min(3, Math.floor(f)), i1 = Math.min(3, i0 + 1);
        if (walk.f > 1.5) other.set(lerp(-0.2, loop ? litX : 0.2, 0.3), 2.3, 1.9); else other.set(chain && !still ? lerp(nodeX(i0, 0), nodeX(i1, 0), f - i0) : 0.2, 2.1, 1.9);
        const ready = chain || loop;
        say.on = ready; for (let i = 0; i < 4; i++) { const s = taps[i]; s.on = ready && s.p.up > 0.9; }
        taps[2].label(hornLabels[loop ? 1 : 0]);
        for (const s of steps) {
          s.note.on = ready && walk.i === s.s + 1 && (still || clock.a > 0.15 + s.k * 0.28);
          if (!s.note.on && !s.note.group.visible) continue;
          s.note.move(s.place()); s.lit = damp(s.lit, s.s ? (loop ? Math.min(1, lap4[s.node]) : 0) : act[s.node], 9, dt); paintSlip(s.note, s.lit);
        }
        const near = smooth(span(gone, 0.25, 0.85));
        want.set(cur >= 0 && asked ? lerp(3.4, X[cur], 0.5) : phone ? 0 : 3.4, phone ? 6.4 : 6.3, 3.4).lerp(other, near);
        studio.glow.radius = lerp(7.5, lerp(2.7, 4.6, m), near); studio.glow.amount = lerp(1.35 * first, lerp(1.85, 1.55 + 0.25 * beat, m), near) * (1 - smooth(span(out, 0.3, 0.8)) * 0.6);
      } else {
        if (set.visible) clearTable();
        want.set(cur >= 0 && asked ? lerp(3.4, X[cur], 0.5) : phone ? 0 : 3.4, phone ? 6.4 : 6.3, 3.4);
        studio.glow.radius = 7.5; studio.glow.amount = 1.35 * first;
      }
      const ease = still ? 99 : 7;
      glow.x = damp(glow.x, want.x, ease, dt); glow.y = damp(glow.y, want.y, ease, dt); glow.z = damp(glow.z, want.z, ease, dt);
      studio.glow.pos.copy(glow); studio.glow.color.copy(warm); studio.glow.cap = 0.6;
      touch.update(dt);
    },
    dispose() {
      hide(); walk.dispose(); touch.dispose();
      for (const t of things) { ctx.scene.remove(t.mesh); if (t.slip) t.slip.drop(); }
      for (const s of steps) s.note.drop();
      for (const s of slots) s.removeFromParent();
      for (const p of [...onTable, bubble, ...strips]) p.drop();
      ctx.scene.remove(set, speech, ...lights);
      for (const x of threads) x.dispose();
      for (const x of own) x.dispose();
      for (const x of urls) textures.release(x);
    },
  };
}
