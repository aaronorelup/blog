// My setup, in the workshop in the morning: one long workbench with seven things on it, and the five figures standing behind
// it on their stacks, tied to it by one gold thread. Then the walk goes along the bench. At each stop one thing jumps out
// of its drawer, the figures come along, and the thing does its work for all of them. The bench is built here (the one in the
// picture is flat and far away, so a strip of plaster covers it) and everything stands on its top.
import { BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, Mesh, MirroredRepeatWrapping, PlaneGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector3 } from 'three';
import { backOut, clamp01, easeIO, easeOut, lerp, smooth, span } from '../core/clock.js';
import { $$ } from '../core/dom.js';
import { createTouch } from '../core/touch.js';
import { createWalk } from '../core/walk.js';
import { FLOOR, slabGeometry } from '../scene/stack.js';
import { art } from '../worlds/_default.js';
import { ORDER, owner, world } from '../worlds/index.js';

const T = 5.8, Z = -8.9, STEP = 4.4, FRONT = -6.8;   // the bench: its top, the line the things stand on, how far apart, its front edge
const X = (k) => (k - 4) * STEP;                     // the drawer of thing k, 1 to 7, from the left
const S = (k) => X(k) - (k === 7 ? 2.4 : k === 5 ? -0.5 : 0);         // where it stands at its own stop (the last one a little in from the end of the bench)
// The things: w how wide on the bench, big how wide at its own stop, foot the empty part of its picture under it, dz how far it steps forward
const THINGS = [null,
  { w: 3.35, big: 3.9, foot: 0, dz: 0.6 }, { w: 2.8, big: 3.3, foot: 0.03, dz: -0.7 }, { w: 3.0, big: 3.5, foot: 0.05, dz: -0.6 }, { w: 2.85, big: 3.3, foot: 0.033, dz: 0.2 },
  { w: 2.25, big: 2.95, foot: 0.03, dz: -0.5 }, { w: 2.45, big: 3.0, foot: 0.022, dz: 0.1 }, { w: 3.1, big: 4.7, foot: 0.022, dz: -0.9 }];
// The figures: their pictures have different margins. w: picture width for a height of 1, foot: the empty part under it, cx: where its middle is
const FIT = { anthropic: { w: 1.2, foot: 0.112, cx: 0.4 }, openai: { w: 1.06, foot: 0.05, cx: 0.5 }, google: { w: 1.1, foot: 0.02, cx: 0.5 }, meta: { w: 1.06, foot: 0.027, cx: 0.5 }, xai: { w: 1, foot: 0, cx: 0.5 } };
// Where each figure is at each stop: x and z from the thing, the height of the stack under it, its own size
const ROW = [[-10.9, -11.9, 2.0, 2.5], [-6.4, -11.9, 2.25, 2.45], [2.45, -12.0, 2.5, 2.45], [6.95, -11.9, 2.25, 2.4], [11.5, -11.9, 2.0, 2.15]];
const AT = [null,
  [[-3.25, 1.3, 0, 1.75], [-2.85, -1.9, 1.25, 1.7], [-0.2, -2.9, 2.25, 1.6], [3.9, -2.1, 1.25, 1.65], [4.0, 0.9, 0, 1.5]],
  [[-4.8, 1.0, 0, 1.5], [2.2, 1.35, 0, 1.5], [5.4, 1.25, 0, 1.5], [3.6, -2.9, 1.5, 1.4], [6.5, -2.9, 1.0, 1.3]],
  [[-6.15, 1.2, 0, 1.35], [-3.8, 1.35, 0, 1.35], [-1.5, 1.4, 0, 1.35], [1.1, 1.35, 0, 1.35], [3.7, 1.2, 0, 1.2]],
  [[3.0, 1.6, 0, 1.35], [4.55, 1.65, 0, 1.35], [6.1, 1.65, 0, 1.35], [7.6, 1.6, 0, 1.35], [9.05, 1.5, 0, 1.2]],
  [[-7.1, 0.3, 0, 1.4], [-4.95, 0.3, 0, 1.4], [-2.8, 0.3, 0, 1.4], [2.55, 0.3, 0, 1.4], [4.7, 0.3, 0, 1.3]],
  [[-2.5, 1.6, 0, 1.4], [2.7, -2.1, 0.75, 1.5], [5.0, -1.3, 0.5, 1.5], [5.9, 0.7, 0, 1.4], [3.0, 1.4, 0, 1.25]],
  [[-5.3, 0.5, 0, 1.7], [3.4, 0.7, 0, 1.7], [-3.0, 1.5, 0, 1.45], [5.4, -1.0, 0.75, 1.55], [1.0, 1.9, 0, 1.2]]];
// a phone is narrow: there some of them stand higher, behind what they work with
const ATP = [null,
  [[-3.5, 1.2, 0, 1.75], [-3.4, -2.1, 1.75, 1.7], [-0.1, -2.9, 2.75, 1.7], [3.5, -2.1, 1.75, 1.65], [3.9, 0.8, 0, 1.5]],
  [[-3.9, 1.0, 0, 1.5], [2.35, 1.35, 0, 1.45], [5.35, 1.25, 0, 1.45], [3.3, -2.9, 1.75, 1.4], [6.2, -2.9, 1.25, 1.3]],
  [[-6.2, 1.2, 0, 1.28], [-3.6, 1.35, 0, 1.28], [-1.1, 1.4, 0, 1.28], [1.5, 1.35, 0, 1.28], [4.1, 1.2, 0, 1.15]],
  [[2.7, 2.0, 0, 1.35], [4.4, 2.05, 0, 1.35], [6.1, 2.0, 0, 1.35], [7.75, 1.9, 0, 1.35], [9.3, 1.8, 0, 1.2]],
  [[-6.85, 0.3, 0, 1.3], [-4.75, 0.3, 0, 1.3], [-2.7, 0.3, 0, 1.3], [2.55, 0.3, 0, 1.3], [4.6, 0.3, 0, 1.25]],
  [[-2.9, 1.9, 0, 1.4], [3.5, -2.1, 1.0, 1.5], [5.8, -1.6, 0.75, 1.45], [5.5, 0.9, 0, 1.35], [2.9, 1.6, 0, 1.25]],
  [[-5.4, 0.5, 0, 1.7], [4.3, 0.8, 0, 1.6], [-3.2, 1.7, 0, 1.45], [5.4, -1.2, 1.0, 1.55], [0.6, 1.9, 0, 1.2]]];
const STEP5 = 0.75;                                  // the wooden step they stand on at the computer, behind their screens
const PAGES = 5.5;                                   // seconds before the notebook turns another page by itself, and a file is fetched
const SLAB = 0.8, PILE = (FLOOR.h + 0.05) * SLAB;    // a small floor of glass, and how much one adds to a pile
const GOLD = { glass: '#E3A83A', rim: '#FFE9B0', glow: '#FFD27A' }, RED = { glass: '#C23B28', rim: '#FFC2A8', glow: '#C23B28' };
const SUN = new Color('#FFC860'), WARM = new Color('#FFD98A'), PALE = new Color('#FFF0C0'), EMBER = new Color('#FF9A3A'), HOT = new Color('#FF7A45'), AMBER = new Color('#F0A030');
const COLORS = ['#D97757', '#F0B62E', '#5C93E6', '#D9C6A2', '#8E8A86'];

// ---- drawn once: wood, a drawer's front, paper things
const sheet = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const rand = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
function woodArt(g, w, h, seed = 77, base = '#8C5A3A') {
  const r = rand(seed);
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const y = r() * h, t = 14 + r() * 60; const gr = g.createLinearGradient(0, y - t, 0, y + t), c = r() < 0.55 ? '58,28,12' : '205,140,92'; gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(0.5, `rgba(${c},${0.08 + r() * 0.14})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, y - t, w, t * 2); }
  const lines = Math.round(h * 0.62);
  for (let i = 0; i < lines; i++) {
    const y = r() * h, a = 0.05 + r() * 0.17, x = r() * w * 1.2 - w * 0.2, l = w * (0.12 + r() * 0.6);
    g.strokeStyle = r() < 0.66 ? `rgba(44,20,8,${a})` : `rgba(226,166,112,${a * 0.8})`; g.lineWidth = 0.7 + r() * r() * 3.4;
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y + (r() - 0.5) * 12, x + l * 0.7, y + (r() - 0.5) * 12, x + l, y + (r() - 0.5) * 7); g.stroke();
  }
  for (let i = 0; i < (w * h) / 900; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,214,170,.05)' : 'rgba(30,10,0,.07)'; g.fillRect(r() * w, r() * h, 2 + r() * 14, 1 + r() * 1.6); }
}
// a drawer's front: a panel with a gold line let into it, and a paper label in a brass holder
function frontArt(name, where, seed) {
  return (g, w, h) => {
    woodArt(g, w, h, seed, '#9A6440');
    const edge = (x, y, ww, hh, c) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); };
    edge(0, 0, w, 7, 'rgba(255,214,160,.42)'); edge(0, 0, 6, h, 'rgba(255,214,160,.2)'); edge(0, h - 12, w, 12, 'rgba(30,12,2,.42)'); edge(w - 7, 0, 7, h, 'rgba(30,12,2,.34)');
    g.strokeStyle = 'rgba(40,18,6,.6)'; g.lineWidth = 9; g.strokeRect(34, 32, w - 68, h - 66); g.strokeStyle = '#D9A548'; g.lineWidth = 4.5; g.strokeRect(34, 32, w - 68, h - 66);
    const bw = 812, bh = 306, x = (w - bw) / 2, y = 34;
    g.shadowColor = 'rgba(20,8,0,.6)'; g.shadowBlur = 16; g.shadowOffsetY = 8;
    const brass = g.createLinearGradient(0, y, 0, y + bh); brass.addColorStop(0, '#F4D483'); brass.addColorStop(0.45, '#D2A045'); brass.addColorStop(1, '#9A6C22');
    g.fillStyle = brass; g.beginPath(); g.roundRect(x, y, bw, bh, 18); g.fill(); g.shadowColor = 'transparent';
    for (const sx of [x + 17, x + bw - 17]) { g.fillStyle = '#7A5318'; g.beginPath(); g.arc(sx, y + bh / 2, 7, 0, 7); g.fill(); g.fillStyle = '#F7DD9A'; g.beginPath(); g.arc(sx - 1.5, y + bh / 2 - 2, 4, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(40,18,4,.65)'; g.fillRect(x + 33, y + 14, bw - 66, bh - 28); g.fillStyle = '#FBF2DE'; g.fillRect(x + 36, y + 19, bw - 72, bh - 36);
    const sh = g.createLinearGradient(0, y + 19, 0, y + 60); sh.addColorStop(0, 'rgba(60,30,8,.28)'); sh.addColorStop(1, 'rgba(60,30,8,0)'); g.fillStyle = sh; g.fillRect(x + 36, y + 19, bw - 72, 40);
    g.textAlign = 'center'; g.fillStyle = '#1B1713'; g.font = '400 150px "Instrument Serif"'; g.fillText(name, w / 2, y + 142, bw - 96);
    g.fillStyle = '#9A4522'; g.font = 'italic 400 118px "Instrument Serif"'; g.fillText(where, w / 2, y + 258, bw - 96);
  };
}
const grain = (g, w, h, seed, n = 900) => { const r = rand(seed); for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(60,30,10,.06)'; g.fillRect(r() * w, r() * h, 2 + r() * 12, 1 + r() * 1.6); } };
// a small paper label in a brass holder
const plateArt = (name) => (g, w, h) => {
  const brass = g.createLinearGradient(0, 0, 0, h); brass.addColorStop(0, '#F4D483'); brass.addColorStop(0.45, '#D2A045'); brass.addColorStop(1, '#9A6C22');
  g.shadowColor = 'rgba(20,8,0,.6)'; g.shadowBlur = 10; g.shadowOffsetY = 5; g.fillStyle = brass; g.beginPath(); g.roundRect(12, 8, w - 24, h - 24, 14); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = 'rgba(40,18,4,.6)'; g.fillRect(24, 18, w - 48, h - 44); g.fillStyle = '#FBF2DE'; g.fillRect(27, 22, w - 54, h - 50);
  g.textAlign = 'center'; g.fillStyle = '#1B1713'; g.font = '400 92px "Instrument Serif"'; g.fillText(name, w / 2, 97, w - 76);
};
// a petal of the cherry outside the window
const petalArt = (g, w, h) => {
  const c = g.createLinearGradient(0, h, 0, 0); c.addColorStop(0, '#E58FA0'); c.addColorStop(0.55, '#F6BFC6'); c.addColorStop(1, '#FBDDDD'); g.fillStyle = c;
  g.beginPath(); g.moveTo(w / 2, h - 4); g.bezierCurveTo(-6, h * 0.62, w * 0.14, 4, w * 0.42, 6); g.lineTo(w / 2, h * 0.16); g.lineTo(w * 0.58, 6); g.bezierCurveTo(w * 0.86, 4, w + 6, h * 0.62, w / 2, h - 4); g.fill();
};
// a page of the notebook with a line of what is in it
const pageArt = (text) => (g, w, h) => {
  const p = g.createLinearGradient(0, 0, w, 0); p.addColorStop(0, '#E4CDA4'); p.addColorStop(0.16, '#F6E7C9'); p.addColorStop(1, '#F8EBD0'); g.fillStyle = p; g.fillRect(0, 0, w, h); grain(g, w, h, 5);
  g.strokeStyle = 'rgba(120,86,48,.4)'; g.lineWidth = 3; for (let y = 96; y < h - 40; y += 66) { g.beginPath(); g.moveTo(42, y); g.lineTo(w - 34, y); g.stroke(); }
  if (!text) return;
  g.font = 'italic 400 92px "Instrument Serif"'; g.fillStyle = '#2A1D12'; g.textAlign = 'left';
  const lines = ['']; for (const word of text.split(' ')) { const next = `${lines.at(-1)} ${word}`.trim(); if (g.measureText(next).width > w - 84) lines.push(word); else lines[lines.length - 1] = next; }
  let y = 162; for (const l of lines) { g.fillText(l, 44, y); y += 92; }
  g.strokeStyle = '#C8452E'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(46, y - 58); g.bezierCurveTo(120, y - 70, 180, y - 44, 46 + g.measureText(lines.at(-1)).width, y - 60); g.stroke();
};
// a card from the box: what is being built, on its plan
const cardArt = (tab) => (g, w, h) => {
  g.shadowColor = 'rgba(40,18,4,.45)'; g.shadowBlur = 14; g.shadowOffsetY = 7; g.fillStyle = tab; g.beginPath(); g.roundRect(w * 0.58, 12, w * 0.28, 60, 12); g.fill();
  g.fillStyle = '#F4E6C8'; g.beginPath(); g.roundRect(16, 44, w - 32, h - 66, 16); g.fill(); g.shadowColor = 'transparent';
  g.save(); g.beginPath(); g.roundRect(16, 44, w - 32, h - 66, 16); g.clip(); grain(g, w, h, 21);
  g.strokeStyle = 'rgba(92,147,196,.28)'; g.lineWidth = 2; for (let x = 16; x < w; x += 32) { g.beginPath(); g.moveTo(x, 44); g.lineTo(x, h); g.stroke(); } for (let y = 60; y < h; y += 32) { g.beginPath(); g.moveTo(16, y); g.lineTo(w, y); g.stroke(); }
  g.restore(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.roundRect(17, 45, w - 34, h - 68, 15); g.stroke();
};
// a skill: a coloured card with its sign, as on the ring
const SKILLS = [['#C8452E', 'leaf'], ['#E9B034', 'cup'], ['#3E7D53', 'star']];
const skillArt = ([color, sign]) => (g, w, h) => {
  const box = () => { g.beginPath(); g.roundRect(14, 12, w - 28, h - 30, 34); };
  g.shadowColor = 'rgba(30,14,4,.5)'; g.shadowBlur = 14; g.shadowOffsetY = 7; g.fillStyle = color; box(); g.fill(); g.shadowColor = 'transparent';
  g.save(); box(); g.clip(); grain(g, w, h, 31, 700); g.restore(); g.strokeStyle = 'rgba(255,255,255,.26)'; g.lineWidth = 4; box(); g.stroke();
  g.fillStyle = 'rgba(30,14,4,.55)'; g.beginPath(); g.arc(w / 2, h - 54, 13, 0, 7); g.fill();
  const cx = w / 2, cy = h * 0.42; g.shadowColor = 'rgba(20,10,0,.45)'; g.shadowBlur = 8; g.shadowOffsetY = 5; g.fillStyle = '#F8ECD2';
  if (sign === 'star') {
    const pt = (k, r) => [cx + r * Math.sin((k * Math.PI) / 5), cy - r * Math.cos((k * Math.PI) / 5)];
    g.beginPath(); for (let k = 0; k < 10; k++) g.lineTo(...pt(k, k % 2 ? 38 : 92)); g.closePath(); g.fill(); g.shadowColor = 'transparent';
    for (let k = 0; k < 10; k++) { g.fillStyle = k % 2 ? 'rgba(150,110,60,.2)' : 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(...pt(k, k % 2 ? 38 : 92)); g.lineTo(...pt(k + 1, (k + 1) % 2 ? 38 : 92)); g.fill(); }
  } else if (sign === 'cup') {
    g.beginPath(); g.moveTo(cx - 70, cy - 46); g.lineTo(cx + 52, cy - 46); g.bezierCurveTo(cx + 50, cy + 40, cx + 10, cy + 56, cx - 10, cy + 56); g.bezierCurveTo(cx - 40, cy + 56, cx - 70, cy + 30, cx - 70, cy - 46); g.fill();
    g.beginPath(); g.roundRect(cx - 84, cy + 62, 150, 15, 8); g.fill(); g.strokeStyle = '#F8ECD2'; g.lineWidth = 13; g.beginPath(); g.arc(cx + 56, cy - 8, 25, -1.5, 1.7); g.stroke();
  } else {
    for (const [a, l] of [[-0.62, 74], [0.62, 74], [0, 100]]) { g.save(); g.translate(cx, cy + 44); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-36, -l * 0.4, -26, -l * 0.8, 0, -l - 22); g.bezierCurveTo(26, -l * 0.8, 36, -l * 0.4, 0, 0); g.fill(); g.restore(); }
    g.strokeStyle = '#F8ECD2'; g.lineWidth = 9; g.beginPath(); g.moveTo(cx, cy + 40); g.lineTo(cx, cy + 92); g.stroke();
  }
  g.shadowColor = 'transparent';
};
// a note for the board: lines of writing, a tick, or a small drawing of the castle's gate
const noteArt = (color, kind) => (g, w, h) => {
  g.shadowColor = 'rgba(40,18,4,.5)'; g.shadowBlur = 12; g.shadowOffsetY = 8; g.fillStyle = color; g.beginPath(); g.moveTo(14, 14); g.lineTo(w - 16, 18); g.lineTo(w - 12, h - 26); g.quadraticCurveTo(w * 0.6, h - 14, 18, h - 20); g.closePath(); g.fill(); g.shadowColor = 'transparent';
  g.save(); g.clip(); grain(g, w, h, 41, 500); g.restore();
  if (kind === 'tick') { g.strokeStyle = '#C23B28'; g.lineWidth = 26; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(w * 0.27, h * 0.52); g.lineTo(w * 0.44, h * 0.71); g.lineTo(w * 0.75, h * 0.3); g.stroke(); }
  else {
    g.strokeStyle = 'rgba(40,20,8,.62)'; g.lineWidth = 9; g.lineCap = 'round';
    const rows = kind === 'long' ? [0.3, 0.45, 0.6, 0.75] : [0.36, 0.54, 0.72];
    rows.forEach((y, k) => { const l = k === rows.length - 1 ? 0.5 : 0.8 - 0.07 * (k % 2); g.beginPath(); for (let x = 36; x < w * l; x += 5) g[x === 36 ? 'moveTo' : 'lineTo'](x, h * y + 4 * Math.sin(x * 0.17 + k) * Math.sin(x * 0.043 + k * 3)); g.stroke(); });
  }
  const pin = g.createRadialGradient(w / 2 - 5, 27, 2, w / 2, 32, 17); pin.addColorStop(0, '#FFF0BC'); pin.addColorStop(0.4, '#DDA63F'); pin.addColorStop(1, '#8E601B'); g.shadowColor = 'rgba(30,12,0,.5)'; g.shadowBlur = 7; g.shadowOffsetY = 5; g.fillStyle = pin; g.beginPath(); g.arc(w / 2, 32, 16, 0, 7); g.fill(); g.shadowColor = 'transparent';
};

export function create(ctx, el, sec) {
  const { rig, row, house, mats, textures, phone, reduced } = ctx;
  const own = [];
  const keep = (x) => { own.push(x); return x; };
  const tex = (canvas, colour = true) => { const t = keep(new CanvasTexture(canvas)); if (colour) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
  const still = reduced ? 0 : 1, PX = phone ? 0.64 : 1, SMALL = phone ? 0.86 : 1;      // a phone is narrow: everything stands closer together

  // ---- eight places to stand
  const at = (k, dx = 0) => S(k) + dx;
  const cams = phone ? [
    () => rig.orbit(-7, 40, 19, [0.1, 7.5, -10], { cy: 0.42, fit: 14.3 }),
    () => rig.orbit(-12, 30, 18, [at(1), 7.6, Z], { cy: 0.37, fit: 8.6 }),
    () => rig.orbit(14, 30, 15, [at(2, 1.0), 7.3, Z], { cy: 0.42, fit: 10 }),
    () => rig.orbit(-12, 30, 9.5, [at(3, -0.2), 7.7, Z], { cy: 0.42, fit: 9.8 }),
    () => rig.orbit(22, 30, 17, [at(4, 2.05), 7.2, Z], { cy: 0.42, fit: 9.8 }),
    () => rig.orbit(8, 30, 10, [at(5, -0.3), 7.7, Z], { cy: 0.42, fit: 9.7 }),
    () => rig.orbit(3, 30, 21, [at(6, -0.05), 7.0, Z], { cy: 0.42, fit: 10.3 }),
    () => rig.orbit(15, 30, 12.5, [at(7, 0.2), 8.2, Z], { cy: 0.365, fit: 9.4 }),
  ] : [
    () => rig.orbit(-15, 40, 14.6, [-0.2, 7.6, -9.6], { cyd: 0.6, fit: 35 }),
    () => rig.orbit(-16, 17.7, 13.0, [at(1), 6.95, Z], { cx: 0.41, cyd: 0.475 }),
    () => rig.orbit(20, 18.4, 10.4, [at(2), 7.0, Z], { cx: 0.385, cyd: 0.49 }),
    () => rig.orbit(-14, 18.5, 7.5, [at(3), 7.75, Z], { cx: 0.585, cyd: 0.445 }),
    () => rig.orbit(27, 20.2, 12.8, [at(4, 0.2), 7.0, Z], { cx: 0.235, cyd: 0.53 }),
    () => rig.orbit(11, 19.4, 6.9, [at(5), 7.75, Z], { cx: 0.585, cyd: 0.435 }),
    () => rig.orbit(-9, 16.4, 15.2, [at(6), 6.8, Z], { cx: 0.52, cyd: 0.48 }),
    () => rig.orbit(19, 19.6, 9.0, [at(7), 8.0, Z], { cx: 0.575, cyd: 0.405 }),
  ];
  const NOTE = { y: 0.1, w: 0.27, depth: 14 };
  const notes = [{ x: 0.325, y: 0.05, w: 0.345, depth: 26 }, { ...NOTE, x: 0.69, y: 0.07 }, { ...NOTE, x: 0.66, y: 0.08 }, { ...NOTE, x: 0.06, y: 0.12 }, { ...NOTE, x: 0.655, y: 0.055, w: 0.29 }, { ...NOTE, x: 0.06, y: 0.11 }, { ...NOTE, x: 0.06 }, { ...NOTE, x: 0.06 }];
  const far = phone ? () => rig.orbit(-4, 44, 20, [0, 7.8, -10], { cy: 0.42, fit: 15.5 }) : () => rig.orbit(-6, 44, 16, [0.2, 7.8, -9.6], { cyd: 0.56, fit: 40 });
  const walk = createWalk(ctx, el, sec, cams.map((cam, k) => ({ cam, note: notes[k], night: 0 })), { doors: [true, true], set: 'bench', from: far, to: far });

  const R = new Vector3(1, 0, 0), U = new Vector3(0, 1, 0), F = new Vector3();      // the camera's right, up and back
  // ---- the room: plaster over the painted bench, a skirting board, and the bench itself
  const room = new Group(); room.visible = false; ctx.scene.add(room);
  const add = (geo, mat, x = 0, y = 0, z = 0, order = 0) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.renderOrder = order; room.add(m); return m; };
  // a strip of the curved wall, r from its middle. rows: how high, and how high in the picture it reads there
  function strip(r, rows, a0 = -1.1, a1 = 1.1, from = null) {
    const pos = [], uv = [], ix = [], n = 44, q = rows.length;
    for (let i = 0; i <= n; i++) {
      const a = lerp(a0, a1, i / n); let u = from ? lerp(...from, i / n) : a + 0.5; u = u > 1 ? 2 - u : u < 0 ? -u : u;
      rows.forEach(([y, v], j) => { pos.push(r * Math.sin(a), y, 19 - r * Math.cos(a)); uv.push(u, v); if (i < n && j < q - 1) { const o = i * q + j; ix.push(o, o + q, o + 1, o + 1, o + q, o + q + 1); } });
    }
    const geo = keep(new BufferGeometry()); geo.setAttribute('position', new Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); geo.setAttribute('uv', new Float32BufferAttribute(uv, 2)); geo.setIndex(ix);
    return geo;
  }
  // the plaster just over the painted bench, folded down over it like a paper fan, so its grain keeps its size
  const TALL = (40 * 941) / 1672, HIGH = 6.62, seam = 0.078 + HIGH / TALL, folds = Array.from({ length: 8 }, (_, j) => [HIGH - (HIGH * j) / 7, seam + (j % 2 ? HIGH / 7 / TALL : 0)]);
  const plaster = keep(mats.plate()); plaster.uniforms.uFootY.value.set(-2, -1); plaster.uniforms.uFloor.value = house.floor;
  add(strip(39.86, folds), plaster, 0, 0, 0, -9.5).frustumCulled = false;
  add(strip(39.83, [[HIGH - 0.02, seam], [20.7, 1]], 0.5, 1.02, [0.8, 0.3]), plaster, 0, 0, 0, -9.45).frustumCulled = false;      // past its right end the picture is seen in a mirror: plain wall there
  add(strip(39.8, [[0, 0], [0.34, 1]]), keep(mats.paper(null, { side: -1, plain: true, tint: '#8A5A3A' })), 0, 0, 0, -9.4).frustumCulled = false;
  textures.load(art('house', ctx.quality.small && art('house', 'bench-s') ? 'bench-s' : 'bench')).then((t) => { plaster.uniforms.uDay.value = plaster.uniforms.uDusk.value = t; });

  const wood = tex(sheet(2048, 512, (g, w, h) => woodArt(g, w, h))); wood.wrapS = wood.wrapT = MirroredRepeatWrapping;
  const tint = (c) => keep(mats.paper(wood, { side: -1, tint: c }));
  const top = tint('#FFFFFF'), front = tint('#C4B0A4'), side = tint('#8F7A70'), under = tint('#4A3A33');
  // a board of the bench. The grain runs along it, or up it
  function board(w, h, d, x, y, z, { up = false, all = null } = {}) {
    const geo = keep(new BoxGeometry(w, h, d)), p = geo.attributes.position, uv = geo.attributes.uv, n = geo.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i) + x, py = p.getY(i) + y, pz = p.getZ(i) + z, along = up ? py : Math.abs(n.getX(i)) > 0.5 ? pz : px, over = Math.abs(n.getY(i)) > 0.5 ? pz : up ? px + pz : py;
      uv.setXY(i, along / 8, over / 2);
    }
    const m = new Mesh(geo, all ? [all, all, all, all, all, all] : [side, side, top, under, front, side]); m.position.set(x, y, z);
    return m;
  }
  const put = (...a) => { const m = board(...a); room.add(m); return m; };
  put(34.4, 0.6, 6.5, 0, T - 0.3, -10.05);
  put(31.4, 1.86, 0.4, 0, T - 0.6 - 0.93, -7.45);
  put(31.4, 1.5, 0.3, 0, T - 0.6 - 0.75, -12.6);
  put(30.8, 0.75, 0.35, 0, 1.5, -12.2);
  for (const x of [-15.9, 15.9]) for (const z of [-7.75, -12.3]) put(1.35, T - 0.6, 1.35, x, (T - 0.6) / 2, z, { up: true });
  add(keep(new BoxGeometry(34.42, 0.035, 0.05)), keep(mats.paper(null, { side: -1, plain: true, tint: '#C99264' })), 0, T - 0.012, FRONT - 0.005);
  { const m = put(1.15, 22, 0.8, 0, 11, 0, { up: true }); m.position.set(39.4 * Math.sin(0.5), 11, 19 - 39.4 * Math.cos(0.5)); m.rotation.y = -0.5; }      // the post in the corner, where the picture ends
  const soft = textures.soft(true), flat = keep(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), quad = keep(new PlaneGeometry(1, 1));
  const dark = (o, t = '#2A1408') => keep(mats.paper(soft, { side: -1, blended: true, mask: true, tint: t, opacity: o }));
  const ground = add(flat, keep(mats.paper(textures.soft(), { side: -1, blended: true, mask: true, tint: '#3A1F0C', opacity: 0.42 })), 0.6, 0.03, -9.4, 1); ground.scale.set(42, 1, 11);
  // on a phone the words lie on the floor: a plain woven mat there, without the lines of the tatami
  if (phone) { const weave = tex(sheet(256, 256, (g, w, h) => { g.fillStyle = '#DCC08A'; g.fillRect(0, 0, w, h); grain(g, w, h, 9, 700); })); weave.wrapS = weave.wrapT = MirroredRepeatWrapping; weave.repeat.set(30, 14); add(flat, keep(mats.paper(weave, { side: -1 })), 0, 0.02, 4, 0.5).scale.set(60, 1, 26); }
  // the shade of the top on the front under it, and the sun on the top
  const fade = tex(sheet(4, 64, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#fff'); k.addColorStop(1, '#000'); g.fillStyle = k; g.fillRect(0, 0, w, h); }), false);
  add(quad, keep(mats.paper(fade, { side: -1, blended: true, mask: true, tint: '#1E0D04', opacity: 0.6 })), 0, T - 0.86, -7.24, 2).scale.set(31.4, 0.52, 1);
  const sun = tex(sheet(1024, 192, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.filter = 'blur(7px)'; for (const [x, ww] of [[70, 92], [196, 78], [312, 86], [560, 60], [700, 110]]) { g.fillStyle = '#fff'; g.globalAlpha = x > 500 ? 0.45 : 0.9; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + ww, 0); g.lineTo(x + ww + 130, h); g.lineTo(x + 130, h); g.fill(); } }), false);
  add(flat, keep(mats.paper(sun, { side: -1, blended: true, mask: true, tint: '#FFDFA6', opacity: 0.4 })), 0, T + 0.006, -10.05, 1.5).scale.set(34.4, 1, 6.5);

  // ---- seven drawers, one under each thing, with its name on the front
  const names = $$('.ail-kit li', el).map((li) => [$$('i', li)[0].textContent, $$('span', li)[0].textContent]);
  const brass = keep(mats.core(GOLD, { side: -1 })), knob = keep(new TorusGeometry(0.24, 0.045, 10, 28, Math.PI)), stud = keep(new SphereGeometry(0.075, 14, 10));
  const DRAWER = { w: 3.84, h: 1.72, d: 2.3 }, PULL = -0.5, OUT = 1.75;      // OUT: how far one slides out
  const night = keep(mats.paper(null, { side: -1, plain: true, tint: '#2A170D' }));
  const drawers = names.map(([name, where], j) => {
    const k = j + 1, g = new Group(), { w, h, d } = DRAWER; g.position.set(X(k), T - 0.6 - 0.98, -7.25); room.add(g);
    const face = keep(mats.paper(tex(sheet(1024, 460, frontArt(name, where, 101 + j * 7))), { side: -1 }));
    const panel = new Mesh(keep(new BoxGeometry(w, h, 0.2)), [side, side, front, under, face, side]); panel.position.z = 0.1; g.add(panel);
    for (const [bw, bh, bd, x, y, z] of [[0.12, h - 0.6, d, -w / 2 + 0.16, -0.12, -d / 2], [0.12, h - 0.6, d, w / 2 - 0.16, -0.12, -d / 2], [w - 0.4, 0.08, d, 0, -h / 2 + 0.24, -d / 2]]) { const b = board(bw, bh, bd, 0, 0, 0, { all: under }); b.position.set(x, y, z); g.add(b); }
    const pull = new Mesh(knob, brass); pull.rotation.z = Math.PI; pull.position.set(0, PULL, 0.24); g.add(pull);
    for (const sx of [-0.24, 0.24]) { const s = new Mesh(stud, brass); s.position.set(sx, PULL, 0.22); g.add(s); }
    const hole = new Mesh(quad, night); hole.scale.set(w - 0.06, h - 0.02, 1); hole.position.set(X(k), g.position.y, -7.246); room.add(hole);      // the dark behind an open one
    const dim = new Mesh(quad, dark(0.4)); dim.scale.set(w * 1.12, h * 1.3, 1); dim.position.set(0, -0.12, 0.004); dim.renderOrder = 2; room.add(dim); dim.position.set(X(k), g.position.y - 0.12, -7.235);
    return { k, g, face, open: 0, light: 1 };
  });

  // ---- cut-outs of our own (drawn here), moved like the house's: .show .x .y .z .w .turn, facing the camera
  const cuts = [];
  function cut(map, w, ratio, pivot = [0.5, 0.5], order = 5) {
    const m = new Mesh(keep(new PlaneGeometry(1, 1).translate(0.5 - pivot[0], pivot[1] - 0.5, 0)), keep(mats.paper(map, { side: -1, blended: true }))); m.renderOrder = order; m.visible = false; ctx.scene.add(m);
    const c = { mesh: m, x: 0, y: 0, z: 0, w, ratio, turn: 0, flip: 1, show: 0 }; cuts.push(c); return c;
  }
  // the shade under whatever stands on the bench: a soft pool, longer on the side away from the window
  const shades = Array.from({ length: 34 }, () => { const m = new Mesh(flat, dark(0)); m.renderOrder = 2.2; m.visible = false; ctx.scene.add(m); return m; });
  let used = 0;
  const shade = (x, z, w, o = 0.4, y = T) => { if (o < 0.02 || used >= shades.length) return; const m = shades[used++]; m.visible = true; m.position.set(x + w * 0.16, y + 0.012, z - 0.02); m.scale.set(w * 1.62, 1, Math.min(1.5, w * 0.62)); m.material.uniforms.uOpacity.value = o; };
  // warm light behind a thing that is on
  const glows = Array.from({ length: 30 }, () => { const m = new Mesh(quad, keep(mats.paper(textures.halo(), { side: -1, blended: true, self: true, tint: '#FFC860', opacity: 0 }))); m.renderOrder = 4.6; m.visible = false; ctx.scene.add(m); return m; });
  let lit = 0;
  function glow(x, y, z, s, o, color = SUN, order = 4.6) {
    if (o < 0.02 || lit >= glows.length) return;
    const m = glows[lit++], over = z + 0.5 * s * Math.hypot(R.z, U.z) - (FRONT - 0.04);      // it faces the camera, so one side of it leans forward: keep that side behind the edge of the bench, or it is cut off there in a straight line
    m.visible = true; m.position.set(x, y, over > 0 && y - s / 2 < T ? z - over : z); m.quaternion.copy(ctx.camera.quaternion); m.scale.setScalar(s); m.renderOrder = order; m.material.uniforms.uTint.value.copy(color); m.material.uniforms.uOpacity.value = o;
  }

  // ---- a cord: a round string through points, drawn from its start up to k
  const cords = [];
  function cord(points, { r = 0.045, own: o = GOLD, seg = 60, parent = ctx.scene } = {}) {
    const path = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, 'centripetal'), geo = keep(new TubeGeometry(path, seg, r, 7, false));
    const m = new Mesh(geo, keep(mats.core(o, { side: -1 }))); m.visible = false; m.frustumCulled = false; parent.add(m);
    const c = { mesh: m, path, set(k) { m.visible = k > 0.004; if (m.visible) geo.setDrawRange(0, Math.ceil(clamp01(k) * seg) * 42); } }; cords.push(c); return c;
  }

  // a low wooden step on the bench, with a gold line along its front. It comes up out of the bench at its stop
  function step(w, h, d) {
    const g = new Group(), lip = new Mesh(keep(new BoxGeometry(w + 0.02, 0.045, 0.045)), brass), foot = new Mesh(flat, dark(0.42)); g.visible = false; ctx.scene.add(g);
    lip.position.set(0, h / 2 - 0.035, d / 2); foot.position.set(0.05, 0.014 - h / 2, d / 2); foot.scale.set(w * 1.03, 1, 0.95); foot.renderOrder = 2.1; g.add(board(w, h, d, 0, 0, 0), lip, foot);
    return { g, h, rise(k, x, z) { g.visible = k > 0.02; g.position.set(x, T - h / 2 + h * k, z); } };
  }

  // ---- the seven things
  const things = [null, null, ...['obj-repos', 'obj-skills', 'obj-secrets', 'obj-gpu', 'obj-storage', 'obj-feedback'].map((n, j) => house.prop(n, { w: THINGS[j + 2].w, pivot: [0.5, 1 - THINGS[j + 2].foot] }))];
  const base = (k) => (phone ? (k - 4) * 1.84 : X(k));      // where it stands at the opening (a phone pulls the row together)
  const rowZ = (k) => (phone ? Z + (k % 2 ? 1.15 : -0.6) : Z);
  const P = Array.from({ length: 8 }, () => ({ x: 0, y: T, z: Z, w: 1 }));      // where each is now
  // 1, the notebook, on a stand: a real book with pages that turn
  const BW = 1, BH = 455 / 520;
  const book = new Group(), lean = new Group(); book.visible = false; book.add(lean); ctx.scene.add(book);
  const cover = new Mesh(keep(new PlaneGeometry(BW, BH).translate(0, BH / 2, 0)), keep(mats.paper(null, { side: -1, blended: true }))); cover.renderOrder = 5; lean.add(cover);
  textures.load(art('house', 'obj-context')).then((t) => { cover.material.uniforms.uMap.value = t; });
  const ledge = board(0.86, 0.06, 0.17, 0, 0, 0); ledge.position.set(0, 0.088, 0.085); lean.add(ledge);
  const back = board(0.8, 0.62, 0.05, 0, 0, 0, { up: true }); back.position.set(0, 0.36, -0.045); lean.add(back);
  const foot = board(0.7, 0.05, 0.42, 0, 0, 0); foot.position.set(0, 0.026, -0.05); book.add(foot);
  const said = (names.length ? $$('[data-kit="context"] [data-ink="voice"]', el)[0]?.dataset.words || '' : '').split('.')[0].split(',').map((s) => s.trim()).filter(Boolean);
  const pages = [...said.map((s) => tex(sheet(420, 742, pageArt(s)))), tex(sheet(420, 742, pageArt('')))], blank = pages.at(-1);
  const PW = (472 - 270) / 520, PH = 352 / 520, PX0 = 270 / 520 - 0.5, PY0 = (455 - 374) / 520, CUTS = 14;
  const pageGeo = () => keep(new PlaneGeometry(PW, PH, CUTS, 1).translate(PW / 2, PH / 2, 0));
  const lower = new Mesh(pageGeo(), keep(mats.paper(blank, { side: -1 }))), leaf = new Mesh(pageGeo(), keep(mats.paper(blank, { side: -1 })));
  lower.position.set(PX0, PY0, 0.004); leaf.position.set(PX0, PY0, 0.008); lean.add(lower, leaf);
  let page = 0, goal = 0, rest = 0, read = 99;       // which page it is open at, and which it is turning to, seconds since it lay still, seconds since a page began to turn
  function turnLeaf(k) {
    const p = leaf.geometry.attributes.position, th = Math.PI * k, bend = 1.15 * Math.sin(th);
    for (let r = 0; r < 2; r++) { let x = 0, z = 0; for (let i = 0; i <= CUTS; i++) { p.setXYZ(r * (CUTS + 1) + i, x, r ? 0 : PH, z); const a = th - bend * (0.62 - i / CUTS); x += (Math.cos(a) * PW) / CUTS; z += (Math.sin(a) * PW) / CUTS; } }
    p.needsUpdate = true;
  }
  // 3, the block the ring of skills stands in
  const turned = (r0, r1, h) => { const geo = keep(new CylinderGeometry(r0, r1, h, 36)), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * h * 0.12, uv.getX(i) * 0.9); return new Mesh(geo, [front, top, under]); };
  const block = new Group(), post = turned(0.13, 0.19, 1); block.visible = post.visible = false; ctx.scene.add(block, post);
  for (const [r0, r1, h, y] of [[0.5, 0.56, 0.3, 0], [0.4, 0.5, 0.07, 0.18], [0.3, 0.42, 0.12, -0.2]]) { const m = turned(r0, r1, h); m.position.y = y; block.add(m); }
  const band = new Mesh(keep(new TorusGeometry(0.535, 0.022, 8, 44).rotateX(Math.PI / 2)), brass); band.position.y = -0.03; block.add(band);
  const plinth = turned(0.62, 0.72, 0.16); plinth.visible = false; ctx.scene.add(plinth);
  // 5, the fans: two round pieces of the picture that turn
  const fans = [[203.5, 171], [203.5, 317.5]].map(([cx, cy]) => {
    const r = 68, geo = keep(new CircleGeometry(r / 357, 40)), uv = geo.attributes.uv, p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) uv.setXY(i, cx / 357 + p.getX(i), 1 - (cy - p.getY(i) * 357) / 560);
    const m = new Mesh(geo, keep(mats.paper(null, { side: -1, blended: true }))); m.renderOrder = 5.01; m.visible = false; ctx.scene.add(m);
    return { m, dx: cx / 357 - 0.5, dy: (560 - cy) / 357 };
  });
  textures.load(art('house', 'obj-gpu')).then((t) => { for (const f of fans) f.m.material.uniforms.uMap.value = t; });
  let spin = 0, speed = 0;

  // ---- the five, each on a small pile of its own glass
  const figs = ORDER.map((id, i) => {
    const fit = FIT[id], orb = id === 'xai';
    const p = orb ? null : house.prop(world(id).art.hero, { w: 1, pivot: [fit.cx, 1 - fit.foot] });
    const ball = orb ? new Mesh(keep(new SphereGeometry(0.5, 48, 32)), keep(mats.orb({ side: -1 }))) : null;
    if (ball) { ball.visible = false; ctx.scene.add(ball); }
    const mat = keep(mats.glass(owner(id), { halfH: FLOOR.h / 2, side: -1 }));
    const slabs = Array.from({ length: 11 }, () => { const m = new Mesh(slabGeometry(), mat); m.renderOrder = 4.4; m.visible = false; ctx.scene.add(m); return m; });
    return { id, i, p, ball, fit, slabs, x: 0, y: T, z: Z, h: 0, s: 1, lift: 0, turn: 0, dim: 0, b: 0, pile: 0 };
  });
  const hand = (f, out, side_ = 0, up = 0.5) => out.set(f.x + side_ * f.s, f.y + f.lift + up * f.s, f.z + 0.3);

  // ---- the gold thread: off its spool, past all seven, and up to each of the five
  const spool = phone ? null : house.prop('lanterns-5', { w: 1.9, pivot: [0.5, 0.96] });
  const THREAD = phone ? -10.2 : -6.99, wave = (x) => THREAD + 0.06 * Math.sin(x * 1.43), long = [];      // on a phone it lies behind the things, so it never crosses them
  if (!phone) long.push([-15.95, T + 0.05, -8.6], [-15.45, T + 0.055, -8.2], [-14.95, T + 0.055, -7.45]);
  for (let i = 0; i <= 26; i++) { const x = -14.3 + (30.6 * i) / 26; long.push([x, T + 0.055, wave(x)]); }
  const over = phone ? null : [17.36, T - 1.25, -7.12];      // it hangs over the far end of the bench, with a tassel
  if (over) long.push([17.02, T + 0.055, -7.02], [17.28, T - 0.03, -7.04], [17.35, T - 0.4, -7.08], over);
  const line = cord(long, { r: phone ? 0.045 : 0.058, seg: 260 });
  const tassel = new Group(); tassel.visible = false; ctx.scene.add(tassel);
  if (over) {
    const gold = keep(mats.core(GOLD, { side: -1 })); tassel.position.set(...over);
    const head = new Mesh(keep(new SphereGeometry(0.13, 16, 12)), gold), skirt = new Mesh(keep(new CylinderGeometry(0.09, 0.19, 0.62, 14)), gold), tie = new Mesh(keep(new TorusGeometry(0.105, 0.028, 8, 20).rotateX(Math.PI / 2)), keep(mats.core(RED, { side: -1 })));
    head.position.y = -0.08; tie.position.y = -0.2; skirt.position.y = -0.5; tassel.add(head, tie, skirt);
  }
  const GAP = phone ? [-4.0, -2.2, 0.2, 2.2, 4.4] : [-11, -6.6, 2.2, 6.6, 11];
  const ROWX = phone ? [-4.9, -2.45, 0, 2.45, 4.9] : ROW.map((q) => q[0]), ROWH = phone ? [2.0, 2.7, 3.2, 2.7, 2.0] : ROW.map((q) => q[2]), ROWZ = phone ? ROW.map(() => -12.3) : ROW.map((q) => q[1]);
  const strands = ROW.map((r, i) => {
    const gx = GAP[i], x = ROWX[i], z = ROWZ[i] + 0.98 * SLAB, y = T + ROWH[i] + 0.05, z0 = wave(gx);
    return cord([[gx, T + 0.055, z0], [gx + 0.1, T + 0.35, lerp(z0, z, 0.12)], [lerp(gx, x, 0.3), lerp(T, y, 0.45), lerp(z0, z, 0.4)], [lerp(gx, x, 0.72), lerp(T, y, 0.9), lerp(z0, z, 0.75)], [x, y, z], [x, y + 0.02, z - 0.35]], { r: phone ? 0.04 : 0.058 });
  });

  // ---- what each stop brings along
  const prop = (name, w, pivot = [0.5, 0.97]) => house.prop(name, { w, pivot });
  // 2: a card with a building on it goes to one, back to the box, and to the next
  const TABS = ['#C8452E', '#E9B034', '#3E7D53'], BUILT = ['built-2', 'built-3', 'built-1'], BIG = [0.95, 1.08, 1.5];
  const plan = TABS.map((c) => cut(tex(sheet(420, 330, cardArt(c))), 1.7, 330 / 420, [0.5, 0.95]));
  const built = BUILT.map((n, i) => prop(n, BIG[i], [0.5, 0.96]));
  const kept = BUILT.slice(0, 2).map((n, i) => prop(n, BIG[i], [0.5, 0.96]));
  const D2 = phone ? [[-2.0, 1.8], [3.95, 1.9], [7.0, 1.6]] : [[-2.75, 1.5], [3.75, 1.6], [7.05, 1.4]];      // where each puts it down, beside itself
  const boxTop = new Vector3(X(2), T + 2.0, Z - 0.35);
  // 3: a copy of one skill for each, and what they make with it
  const skillTex = SKILLS.map((s) => tex(sheet(300, 420, skillArt(s))));
  const copies = ORDER.map(() => cut(skillTex[2], 0.7, 1.4));
  const MADE = ['errand-3', 'shop-4', 'chest-5'], MADEW = [0.88, 0.78, 0.86];
  const made = ORDER.map(() => MADE.map((n, q) => prop(n, MADEW[q], [0.5, 0.95])));
  let skill = 2;
  // 4: keys (cut out of the safe's own picture), and three machines they open
  const keyTex = tex(sheet(80, 168, () => {}));
  textures.load(art('house', 'obj-secrets')).then((t) => {
    if (!t) return;
    const g = keyTex.image.getContext('2d', { willReadFrequently: true }); g.drawImage(textures.picture(t), 222, 302, 72, 146, 4, 8, 72 * 1.0, 146); const d = g.getImageData(0, 0, 80, 168);
    for (let i = 0; i < d.data.length; i += 4) d.data[i + 3] = 255 * clamp01((d.data[i] - d.data[i + 1] + 6) / 16) * (d.data[i + 3] / 255);
    g.putImageData(d, 0, 0); keyTex.needsUpdate = true;
  });
  const keys = ORDER.map(() => cut(keyTex, 0.5, 2.1, [0.5, 0.5]));
  const MX = phone ? [4.4, 6.8, 8.9] : [4.0, 6.4, 8.7], RISE = 1.35, RX = phone ? 6.6 : 6.35, onNow = [0, 0, 0], WAG = [[0.02, 9], [0, 0], [0.03, 5]];
  const machines = [['show2-2', 1.75], ['layer-compute', 1.8], ['show2-3', 0.85]].map(([n, w], i) => ({ p: prop(n, w * (phone ? 0.76 : 1), [0.5, 0.965]), w: w * (phone ? 0.76 : 1), dx: MX[i] * PX }));
  const riser = step((phone ? 6.8 : 7.1) * PX, RISE, 1.5);
  const opens = ($$('[data-kit="secrets"] [data-ink="voice"]', el)[0]?.dataset.words?.match(/use (.+?), (.+?) or (.+?)\./) || []).slice(1);
  // their names, on the front of the step they stand on
  const plates = phone ? [] : opens.map((name, i) => {
    const m = new Mesh(quad, keep(mats.paper(tex(sheet(640, 144, plateArt(name))), { side: -1, blended: true }))); m.scale.set(2.05, 2.05 * 0.225, 1); m.position.set(machines[i].dx - RX, RISE / 2 - 0.37, 0.765); m.renderOrder = 2.4; riser.g.add(m); return m;
  });
  // 5: a small weak computer, a screen for each of the five, and the leads between
  const weak = prop('layer-compute', 1.7, [0.5, 0.955]);
  const screens = [1, 2, 3, 4, 5].map((n) => prop(`desks-${n}`, 1.3, [0.5, 0.94]));
  const D5 = phone ? [-6.7, -4.6, -2.55, 2.7, 4.75] : [-6.9, -4.75, -2.6, 2.75, 4.9], DZ5 = 1.4, W5 = phone ? 1.2 : 1.3;
  const bed = step(phone ? 13.2 * PX : 14.2, STEP5, 2.35), BEDX = S(5) + (phone ? -1.0 * PX : -0.9);
  // the leads: over the edge of the step, and along it like a garland, each to the back of its own screen
  const leads = D5.map((dx, i) => {
    const s0x = S(5), d = Math.sign(dx), n = d < 0 ? 2 - i : i - 3, end = s0x + dx * PX, y = T + 0.6 - 0.15 * n, pts = [[s0x + d * 1.0 * PX, T + STEP5 + 0.3, Z - 0.3], [s0x + d * (1.35 + 0.1 * n) * PX, T + STEP5 + 0.06, Z + 0.35], [s0x + d * (1.5 + 0.1 * n) * PX, T + STEP5 + 0.03, Z + 0.76], [s0x + d * (1.62 + 0.08 * n) * PX, y + 0.05, Z + 0.92]];
    let from = s0x + d * 1.62 * PX;
    for (let q = 0; q <= n; q++) { const to = s0x + D5[d < 0 ? 2 - q : 3 + q] * PX; pts.push([(from + to) / 2, y - 0.13, Z + 0.94], [to, y, Z + 0.94]); from = to; }
    pts.push([end, T + 0.55, Z + DZ5 - 0.08]);
    return cord(pts, { r: 0.036, seg: 90 });
  });
  const power = [0, 0, 0, 0, 0];
  let relay = 0;                                     // 0 the weak one is out, 1 the strong one
  let swap = 0;                                      // seconds the weak one stays after it was asked back
  // 6: pictures and film go in, and one comes out for each
  const PILE6 = [['hear-2', 1.95, -5.3, -1.2, -0.06], ['hear-4', 1.55, -6.75, -0.3, 0.05], ['chest-4', 1.5, -4.2, 0.4, 0], ['hear-2', 1.3, -5.8, 1.2, 0.08]];
  const pile = PILE6.map(([n, w]) => prop(n, w)), going = PILE6.map(([n, w]) => prop(n, w * 0.62, [0.5, 0.5]));
  const out = ['hear-2', 'chest-4', 'hear-4', 'hear-2', 'chest-4'].map((n) => prop(n, 0.8, [0.5, 0.5]));
  let more = 99, who = 0;                            // one more file, asked for by hand
  // 7: notes on the board, an answer under each, and strings between them
  const hang = new Group(); ctx.scene.add(hang);
  const PINS = [[-0.86, 3.05, 1.25, 'long'], [0.62, 2.78, 1.1, ''], [-0.98, 1.72, 1.05, ''], [0.98, 1.62, 1.0, ''], [0.0, 2.02, 1.12, 'tick'], [0.2, 3.35, 0.9, '']];
  const TURN = [0.05, -0.06, -0.04, 0.07, -0.02, 0.1], WHEN = [0.5, 1.35, 2.2, 3.7, 2.95, 0];
  const notes7 = PINS.map(([, , w, kind], i) => cut(tex(sheet(300, 300, noteArt(i === 4 ? '#FBF2DE' : i === 5 ? COLORS[4] : COLORS[i], kind))), w, 1, [0.5, 0.12], 5.2));
  const red = [[0, 1], [0, 2], [1, 3], [1, 4]].map(([a, b]) => { const p = PINS[a], q = PINS[b]; return cord([[p[0], p[1] - 0.02, 0.24], [(p[0] + q[0]) / 2, Math.min(p[1], q[1]) + Math.abs(p[1] - q[1]) * 0.36 - 0.1, 0.27], [q[0], q[1] - 0.02, 0.24]], { r: 0.022, own: RED, seg: 30, parent: hang }); });
  let sixth = 99;                                    // seconds since you asked for another note
  const WHO = [0, 1, 2, 3, -1, 4];                   // whose note each is, -1 is mine
  // petals from the tree outside the window
  const petalTex = tex(sheet(64, 72, petalArt)), petals = Array.from({ length: phone ? 4 : 7 }, () => cut(petalTex, 0.2, 72 / 64, [0.5, 0.5], 5.4));

  // ---- what can be touched
  const touch = createTouch(ctx, el);
  const age = new Array(8).fill(0);                  // seconds since the walk came to each stop
  const spots = names.map(([name, where], j) => { const k = j + 1, v = new Vector3(); return touch.spot({ at: () => v.set(P[k].x, T + 1.2, P[k].z), w: phone ? 1.7 : 3.3, h: phone ? 2.6 : 4.6, label: `${name}, ${where}`, tap: () => ctx.scrollTo('setup', walk.at[k]) }); });
  const mid = new Vector3();
  const here = (k, up, dx = 0) => mid.set(P[k].x + dx, T + up, P[k].z + 0.4);
  const does = [null,
    touch.spot({ at: () => here(1, 1.8), w: 3.9, h: 3.2, label: 'Turn the page', tap() { goal++; rest = 0; } }),
    touch.spot({ at: () => here(2, 1.7), w: 3.2, h: 3.4, label: 'Pass the work on again', tap() { age[2] = 0.2; } }),
    null,
    touch.spot({ at: () => here(4, 1.7), w: 3.2, h: 3.4, label: 'Hand out the keys', tap() { age[4] = 0.2; } }),
    touch.spot({ at: () => here(5, 2.3), w: 2.9, h: 4.4, label: 'Try it on a weak computer', tap() { swap = 3.6; } }),
    touch.spot({ at: () => here(6, 1.9), w: 3.0, h: 3.8, label: 'Fetch a file', tap() { more = 0; who = (who + 1) % 5; } }),
    touch.spot({ at: () => here(7, 2.6), w: 4.4, h: 4.6, label: 'Pin another note', tap() { sixth = 0; } })];
  const deal = ['Hand out the leaf skill', 'Hand out the cup skill', 'Hand out the star skill'].map((label, q) => { const v = new Vector3(); return touch.spot({ at: () => v.copy(P[3]).addScaledVector(R, (q - 1) * 1.15).setY(P[3].y + 1.75), w: 1.05, h: 1.9, label, tap() { skill = q; age[3] = 0.3; } }); });

  // ---- every frame
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  const arc = (o, p, q, t, h) => { o.lerpVectors(p, q, t); o.y += h * 4 * t * (1 - t); return o; };
  const set = (p, v, show, w, turn = 0) => { const k = clamp01(show); p.x = v.x; p.y = v.y; p.z = v.z; p.show = clamp01(k * 4); p.w = w * easeOut(k); p.turn = turn; };      // it grows out of nothing and shrinks away, never a ghost
  const dimTo = (p, k) => p.mesh.material.uniforms.uTint.value.setRGB(lerp(0.3, 1, k), lerp(0.25, 1, k), lerp(0.21, 1, k));
  const pop = (t, d = 0.45) => (t <= 0 ? 0 : backOut(clamp01(t / d), 1.6));
  // a spark that flies from p to q, over an arc h high. t: 0 to 1
  const dart = (p, q, t, h, o = 1) => { if (!still || t <= 0 || t >= 1) return; arc(c, p, q, easeIO(t), h); const k = o * smooth(t / 0.15) * smooth((1 - t) / 0.2); glow(c.x, c.y, c.z, 0.85, 0.85 * k, AMBER, 5.6); glow(c.x, c.y, c.z + 0.01, 0.4, k, PALE, 5.61); };
  let began = 0, tie = 0, active = false, beat = 0;

  function station(k, i, o) {                        // where figure i belongs at stop k
    if (!k) { o.x = ROWX[i]; o.z = ROWZ[i]; o.h = ROWH[i]; o.s = ROW[i][3] * (phone ? 0.75 : 1); o.b = 0; return o; }
    const s = (phone ? ATP : AT)[k][i]; o.x = S(k) + s[0] * PX; o.z = Z + s[1]; o.h = s[2]; o.s = s[3] * SMALL; o.b = k === 5 ? STEP5 : 0; return o;
  }
  const s0 = {}, s1 = {};

  return {
    stops: walk.stops,
    update(t, dt, u) {
      for (const tw of row.towers) tw.show = 0;
      walk.update(u);
      if (!active) { active = true; room.visible = true; if (walk.f > 0.03) began = 99; }      // somebody who lands further on finds it all in place
      const f = walk.f, time = ctx.time, near5 = smooth(1.6 - Math.abs(walk.f - 5) * 2.6), j0 = Math.min(6, Math.floor(f)), e0 = f - j0;
      ctx.camera.matrixWorld.extractBasis(R, U, F);
      used = 0; lit = 0; for (const m of shades) m.visible = false; for (const m of glows) m.visible = false;
      for (const q of cuts) q.show = 0;
      if (walk.i >= 0 || began) began += dt;
      if (reduced) began = 99;
      tie = walk.i === 0 ? tie + dt : Math.abs(f) > 0.3 ? 0 : tie; if (reduced && f < 0.5) tie = 99;
      for (let k = 1; k < 8; k++) { if (walk.i === k) age[k] += dt; else if (Math.abs(f - k) > 0.72) age[k] = 0; if (reduced) age[k] = 99; }
      const open = 1 - smooth(span(f, 0.05, 0.7));      // how much of the opening is left

      // the things: each jumps out of its drawer. Once the walk begins only the one you are at is out, the others wait in theirs
      for (let k = 1; k < 8; k++) {
        const q = P[k], d = THINGS[k], w = 1 - smooth(Math.abs(f - k)), go = smooth(span(f, 0, 1)), wait = 0.15 + k * 0.13;
        const first = k === 1 && f < 1 ? 1 : 1 - smooth(span(f, 0.04 + 0.03 * k, 0.42 + 0.03 * k)), mine = smooth(span(1 - Math.abs(f - k), 0.42, 0.86)) * (k === 5 ? relay : 1), out = Math.min(Math.max(first, mine), clamp01((began - wait - 0.15) / 0.62));
        const hov = spots[k - 1].hover * open, point = does[k] ? does[k].hover : 0, sm = phone ? lerp(0.7, 0.9, go) : 1, since = began - wait - 0.77, bump = since > 0 && since < 3 ? 0.22 * Math.exp(-since * 6) * Math.abs(Math.sin(since * 11)) : 0;
        const dr = drawers[k - 1], ajar = Math.max(0.8 * hov, smooth(span(out, 0, 0.08)) * (1 - smooth(span(out, 0.72, 1))), smooth((began - wait) / 0.2) * (1 - smooth(span(out, 0.72, 1))) * (f < 0.5 ? 1 : 0), 0.34 * smooth(span(w, 0.55, 1)));
        dr.open = reduced ? ajar : dr.open + (ajar - dr.open) * (1 - Math.exp(-14 * dt)); dr.g.position.z = -7.25 + OUT * dr.open;
        dr.face.uniforms.uTint.value.setScalar(lerp(1, lerp(0.6, 1, w), go));      // the one you are at is the one you can read
        const e = easeOut(out), rx = lerp(base(k), S(k), go), rz = lerp(rowZ(k), Z + d.dz * w, go), up = k === 5 ? STEP5 * near5 : 0;
        q.near = w; q.w = lerp(0.4, 1, e) * lerp(d.w * sm, d.big * (phone ? 0.92 : 1), w) * (1 + 0.05 * hov + 0.035 * point);
        q.x = lerp(X(k), rx, e); q.z = lerp(Math.max(-6.5, dr.g.position.z - 0.75), rz, smooth(span(out, 0.35, 1))); q.y = lerp(T - 1.8, T + up, e) + (k === 5 ? 0.8 : 1.5) * 4 * out * (1 - out) + bump + 0.28 * hov + 0.14 * point; q.show = out > 0.35 || (out > 0.01 && dr.open > 0.4) ? 1 : 0;      // out of the drawer, never through its front
        if (k > 1) { const p = things[k]; p.show = q.show; p.x = q.x; p.y = q.y; p.z = q.z; p.w = q.w; p.turn = (0.03 * hov + 0.018 * point) * Math.sin(time * 6) + 0.16 * Math.sin(out * Math.PI) * (k % 2 ? 1 : -1); }
        shade(q.x, q.z, q.w, 0.5 * smooth(span(out, 0.8, 1)), T + up); if (point > 0.02) glow(q.x, q.y + 0.6 * q.w, q.z - 0.3, q.w * 2.1, 0.5 * point, WARM, 4.55);
      }

      // the five: behind the bench at first, then they hop along it with you
      for (const g of figs) {
        const i = g.i, e = easeIO(span(e0, 0.03 * i, 0.82 + 0.045 * i));
        station(j0, i, s0); station(j0 + 1, i, s1);
        g.x = lerp(s0.x, s1.x, e); g.z = lerp(s0.z, s1.z, e); g.h = lerp(s0.h, s1.h, e); g.s = lerp(s0.s, s1.s, e); g.b = lerp(s0.b, s1.b, e);
        const up = clamp01((began - 0.9 - i * 0.12) / 0.6);
        g.pile = g.h * easeOut(up); g.y = T + g.b + g.pile; g.lift = 0.55 * Math.abs(Math.sin(e * Math.PI * 3)) * (e < 1 ? 1 : 0) + 2.2 * (1 - easeOut(up)) * (up > 0 ? 1 : 0) + still * 0.035 * Math.abs(Math.sin(time * 1.5 + i * 1.3));
        g.turn = still * 0.025 * Math.sin(time * 0.9 + i * 2.1) - 0.1 * Math.sin(e * Math.PI * 2) * (j0 ? 1 : 0.5); g.dim = 0; g.show = up > 0 ? 1 : 0;
      }

      // 1: the notebook. Its pages turn, and all five read them
      {
        const q = P[1], A = age[1], w = q.near;
        book.visible = q.show > 0; book.position.set(q.x, q.y, q.z); book.scale.setScalar(q.w); book.rotation.y = -0.2 * (1 - 0.1 * w); lean.rotation.x = -lerp(0.16, 0.5, w);
        if (w > 0.4 && A > 0.9 && goal < 1) goal = 1; if (w > 0.4 && A > 2.7 && goal < 2) goal = 2;
        if (f > 1.75 || f < 0.25) { goal = page = 0; read = 99; }
        rest = still && w > 0.6 && goal > 1 && page >= goal ? rest + dt : 0; if (rest > PAGES) goal++;      // left alone, it turns a page by itself
        page = reduced ? goal : Math.min(goal, page + dt / 1.05);
        const n = said.length || 1, cur = Math.floor(page), k = page - cur, turn = easeIO(k);
        lower.material.uniforms.uMap.value = pages[(cur + (k > 0 ? 1 : 0)) % n]; leaf.visible = k > 0.001 && k < 0.999;
        if (leaf.visible) { leaf.material.uniforms.uMap.value = turn < 0.52 ? pages[cur % n] : blank; turnLeaf(turn); }
        if (k > 0 && k < 0.12 && read > 0.4) read = 0; read += dt;
        const nod = Math.sin(Math.PI * clamp01(k * 1.15));
        for (const g of figs) { const go = w * smooth(A / 0.6); g.turn += go * 0.13 * Math.sign(X(1) - g.x + 0.01) * (Math.abs(g.x - X(1)) > 1 ? -1 : 0) * -1; g.lift += go * 0.2 * Math.max(0, Math.sin(Math.PI * clamp01(k * 1.6 - g.i * 0.12))) * nod; }
        glow(q.x, q.y + 1.9, q.z - 0.4, 7, 0.3 * w * smooth(A), WARM, 2.5);
        // what is on the page goes to all five of them
        if (w > 0.6) for (const g of figs) { a.set(q.x, q.y + 0.5 * q.w, q.z + 0.35).addScaledVector(R, 0.25 * q.w); hand(g, b, 0, 0.72); dart(a, b, (read - 0.55 - g.i * 0.13) / 1.05, 0.9, w); }
      }

      // 2: one card, three pairs of hands. It goes back to the box every time
      {
        const near = smooth(1.6 - Math.abs(f - 2) * 2.6), A = age[2] * near;
        if (near > 0.01) {
          const L = 2.05, step = Math.min(2, Math.floor(Math.max(0, A - 0.3) / L));
          for (let i = 0; i < 3; i++) {
            const s = A - 0.3 - i * L, fly = clamp01(s / 0.85), D = D2[i];
            b.copy(boxTop); a.set(X(2) + D[0] * PX, T, Z + D[1]);
            const done = s > 0.85 + 0.55, home = i < 2 ? clamp01((s - 1.45) / 0.6) : 0;
            if (s > 0) {
              arc(c, b, a, easeIO(fly), 1.5); const turn = 0.35 * Math.sin(fly * Math.PI) * (i ? -1 : 1), q = plan[i];
              set(q, c, near * smooth(s / 0.15), 1.7 * SMALL * lerp(0.6, 1, fly), turn); shade(a.x, a.z, 1.5 * SMALL, 0.34 * fly * near);
              // what the one before built is already on the card. Then this one adds to it
              const y = c.y + 0.3 * SMALL, before = i ? kept[i - 1] : null, grow = pop(s - 0.95, 0.5);
              if (before && grow < 0.4) set(before, c.set(c.x, y, c.z + 0.05), near, BIG[i - 1] * SMALL * lerp(0.6, 1, fly) * (1 - grow), turn);
              if (grow > 0) { arc(c, b, a, 1, 0); set(built[i], c.set(a.x, T + 0.3 * SMALL, a.z + 0.06), near, BIG[i] * SMALL * grow, 0); }
              const g = figs[i]; g.lift += 0.28 * Math.abs(Math.sin(clamp01((s - 0.8) / 0.8) * Math.PI * 2)) * near; g.turn += 0.1 * near * win01(s, 0.7, 1.7);
              if (done && home > 0 && home < 1 && kept[i]) { arc(c, a, b, easeIO(home), 1.3); set(kept[i], c, near, BIG[i] * SMALL * lerp(0.8, 0.35, home), 0); }
            }
          }
          if (A > 7.2 && near > 0.97) for (let i = 0; i < 3; i++) { a.set(X(2) + D2[i][0] * PX, T + 0.75 * SMALL, Z + D2[i][1] + 0.1); dart(i % 2 ? a : boxTop, i % 2 ? boxTop : a, (((A - 7.2) % 4.2) - i * 0.9) / 1.15, 1.2, near); }      // and it goes on, out of the box and back in
          if (step === 2) for (const g of figs) g.lift += 0.16 * near * Math.abs(Math.sin(clamp01((A - 0.3 - 2 * L - 1.1) / 1.0) * Math.PI * 2)) * (g.i > 2 ? 1 : 0.6);
        }
      }

      // 3: one skill, a copy for each, and all of them make the same thing with it
      {
        const near = smooth(1.6 - Math.abs(f - 3) * 2.6), A = age[3] * near, q = P[3], up = (phone ? 1.6 : 1.76) * q.near;
        block.visible = post.visible = q.show > 0; const s = q.w / 3.5;
        q.y += 0.42 * s + up; things[3].y = q.y; block.scale.setScalar(s); post.scale.set(s, Math.max(0.01, up + 0.1), s);
        block.position.set(q.x, q.y - 0.12 * s, q.z + 0.16);
        for (let k = 0; k < 3; k++) { const d = deal[k]; if (d.hover < 0.02) continue; things[3].turn -= 0.05 * (k - 1) * d.hover; things[3].y += 0.1 * d.hover; b.set(q.x, q.y + 1.75 * s, q.z - 0.15).addScaledVector(R, (k - 1) * 1.15 * s); glow(b.x, b.y, b.z, 3.6, 0.8 * d.hover, WARM, 4.55); }
        post.position.set(q.x, T + up / 2, q.z + 0.1); post.visible = plinth.visible = up > 0.05 && q.show > 0; plinth.position.set(q.x, T + 0.08, q.z + 0.1);
        if (near > 0.01) for (let i = 0; i < 5; i++) {
          const g = figs[i], s2 = A - 0.55 - i * 0.24, fly = clamp01(s2 / 0.95), e = easeIO(fly);
          b.set(q.x, q.y + 1.9 * s, q.z + 0.2).addScaledVector(R, (skill - 1) * 1.15 * s); a.set(g.x, g.y + g.lift + 1.07 * g.s + 0.56 * SMALL + still * 0.03 * Math.sin(time * 1.7 + i), g.z + 0.1);      // it hangs over their head, so nobody's face is behind it
          if (s2 > 0) { arc(c, b, a, e, 1.2); copies[i].mesh.material.uniforms.uMap.value = skillTex[skill]; set(copies[i], c, near * smooth(s2 / 0.12), 0.68 * SMALL * lerp(1.25, 1, e), 0.05 * (i % 2 ? 1 : -1) + 0.5 * Math.sin(e * Math.PI)); copies[i].flip = Math.cos(e * Math.PI * 2); }
          const m = made[i][skill], grow = pop(s2 - 1.15, 0.5), slow = i === 4 ? clamp01((s2 - 2.6) / 0.2) || (Math.sin(s2 * 23) > 0.2 && s2 > 1.6 ? 0.7 : 0.12) : 1;
          if (grow > 0) { if (A > 5 && near > 0.97) dart(b, a, (((A - 5) % 4.4) - i * 0.2) / 1.1, 0.7, near); a.set(g.x + 1.24 * PX, T, g.z + 0.35); set(m, a, near, MADEW[skill] * (phone ? 0.68 : 1) * grow, 0); dimTo(m, skill === 2 ? 0.45 + 0.55 * slow : 1); shade(a.x, a.z, 0.8 * SMALL, 0.36 * near * grow); if (skill === 2) glow(a.x, T + 0.55, i < 3 ? a.z - 0.1 : Z + 0.3, 2.5, 0.75 * near * slow * grow * (1 + 0.08 * Math.sin(time * 3 + i))); }
          g.lift += 0.25 * near * Math.abs(Math.sin(clamp01((s2 - 0.9) / 0.7) * Math.PI));
        }
      }

      // 4: one safe. A key for each, and what a key opens
      {
        const near = smooth(1.6 - Math.abs(f - 4) * 2.6), A = age[4] * near, q = P[4];
        riser.rise(near, X(4) + RX * PX, Z - 1.6); for (let i = 0; i < 3; i++) onNow[i] = clamp01((A - 2.5 - i * 0.35) / 0.4);
        if (near > 0.01) {
          glow(q.x - 0.45 * q.w * 0.5, q.y + 0.5 * q.w, q.z + 0.02, 3.4, 0.55 * near * win01(A, 0.2, 2.4), WARM, 5.1);
          for (let i = 0; i < 5; i++) {
            const g = figs[i], s = A - 0.5 - i * 0.16, fly = clamp01(s / 1.15), e = easeIO(fly), kk = keys[i];
            b.copy(P[4]).addScaledVector(R, 0.11 * q.w).setY(q.y + 0.32 * q.w); b.z += 0.4; hand(g, a, 0.42, 0.62); a.z += 0.3;
            if (s > 0) { arc(c, b, a, e, 1.9 + 0.12 * i); set(kk, c, near, 0.44 * SMALL, 0.25 + 1.1 * Math.sin(e * Math.PI) + still * 0.08 * Math.sin(time * 2 + i)); }
            g.lift += 0.3 * near * Math.abs(Math.sin(clamp01((s - 1.05) / 0.6) * Math.PI));
          }
          const top = riser.g.position.y + RISE / 2;
          for (let i = 0; i < 3; i++) {
            const m = machines[i], k = onNow[i]; a.set(X(4) + m.dx, top, Z - 1.5);
            set(m.p, a, near, m.w * (1 + 0.08 * Math.sin(Math.PI * k)), still * k * WAG[i][0] * Math.sin(time * WAG[i][1])); dimTo(m.p, 0.15 + 0.85 * k);
            shade(a.x, a.z + 0.1, m.w * 0.8, 0.35 * near, top); glow(a.x, top + 0.9, a.z - 0.25, 3.6, 0.6 * k * near * (1 + 0.1 * Math.sin(time * 4 + i * 2)));
          }
          // every key opens every machine
          if (A > 4.4 && near > 0.97) for (let n = 0; n < 2; n++) { const s = (A - 4.4) / 1.3 + n * 0.5, j = Math.floor(s), m = machines[(j * 2 + n) % 3]; hand(figs[(j * 2 + n * 3) % 5], b, 0.42, 0.62); a.set(X(4) + m.dx, top + 0.75, Z - 1.35); dart(b, a, s - j, 1.1, near); }
        }
      }

      // 5: a weak computer runs two of them. A strong one runs them all
      {
        const near = near5, A = age[5] * near, q = P[5];
        bed.rise(near, BEDX, Z - 0.425);
        if (walk.i === 5) swap = Math.max(0, swap - dt);
        const strong = age[5] > 3.1 && swap <= 0 ? 1 : 0;
        relay = reduced ? 1 : near < 0.01 ? 0 : clamp01(relay + (strong ? dt : -dt) / 1.1); beat = smooth(span(relay, 0.55, 0.95));
        const load = beat * near;
        for (let i = 0; i < 5; i++) {
          const g = figs[i], wantOn = near < 0.02 ? 0 : i < 2 ? (A > 0.7 + i * 0.3 ? 1 : 0) : strong && age[5] > 3.9 + i * 0.16 && beat > 0.6 ? 1 : 0;
          power[i] = reduced ? wantOn * near : power[i] + (wantOn - power[i]) * (1 - Math.exp(-7 * dt));
          a.set(S(5) + D5[i] * PX, T, Z + DZ5);
          if (near > 0.01) {
            const k = power[i]; set(screens[i], a, near * smooth(A / 0.3 + 0.2), W5, 0); dimTo(screens[i], 0.12 + 0.88 * k); shade(a.x, a.z, 0.85 * W5, 0.36 * near);
            glow(a.x, T + 0.75, i < 4 ? a.z - 0.1 : Z - 0.5, 2.7, 0.5 * k * near, WARM);      // behind the dark ball, or it turns grey
            const run = (time * 0.55 + i * 0.37) % 1.35; if (still && k > 0.6 && run < 1) { leads[i].path.getPoint(run, b); glow(b.x, b.y, b.z + 0.06, 0.6, near, PALE, 4.95); }
            leads[i].set(near * easeIO(clamp01((A - 0.25 - i * 0.08) / 0.7))); leads[i].mesh.material.uniforms.uActive.value = 0; leads[i].mesh.material.uniforms.uColor.value.setRGB(lerp(0.13, 0.76, k), lerp(0.09, 0.4, k), lerp(0.07, 0.05, k));
            g.dim = Math.max(g.dim, 0.5 * (1 - k) * near); g.turn += 0.17 * (1 - k) * near * (i % 2 ? 1 : -1); g.lift += 0.1 * k * near * Math.abs(Math.sin(time * 7 + i * 1.7)) * still;
          } else leads[i].set(0);
        }
        // the small one struggles. Then it makes room for the strong one, and stays there, switched off, for you to compare
        const inn = near * smooth(A / 0.3), down = easeIO(clamp01(relay / 0.6));
        if (inn > 0.02) {
          const rise = reduced ? 1 : pop(A - 0.05, 0.45), shake = still * (1 - smooth(relay * 6)) * smooth(A - 0.9), hot = shake * (0.6 + 0.4 * Math.sin(time * 6)), hw = does[5].hover * down;
          a.set(S(5) + lerp(0.05, phone ? 0.05 : -0.05, down) + shake * 0.03 * Math.sin(time * 41), lerp(T + STEP5 * near, T, down) + 5.2 * down * (1 - down) + shake * 0.03 * Math.abs(Math.sin(time * 33)), lerp(Z - 0.2, Z + (phone ? 1.45 : 1.35), down));
          set(weak, a, near, lerp(2.5 * SMALL, phone ? 1.05 : 1.35, down) * rise * (1 + 0.06 * hw), shake * 0.022 * Math.sin(time * 37) - 0.1 * down + 0.05 * hw * Math.sin(time * 6)); shade(a.x, a.z, weak.w * 0.85, 0.42 * inn * (1 - 0.7 * Math.sin(Math.PI * down)), down < 0.5 ? T + STEP5 * near : T);
          const g = lerp(1, 0.55, down); weak.mesh.material.uniforms.uTint.value.setRGB(g, g * (0.97 - 0.3 * hot), g * (0.95 - 0.42 * hot)); glow(a.x, a.y + 1.9, a.z - 0.1, 4.2, 0.4 * hot * near, HOT);
        }
        speed += ((load > 0.1 ? 13 * load : 0.7 * open) - speed) * (1 - Math.exp(-1.6 * dt)); spin -= speed * dt * still;
        for (const fan of fans) {
          fan.m.visible = q.show > 0 && !!fan.m.material.uniforms.uMap.value; if (!fan.m.visible) continue;
          const tn = things[5].turn, fy = fan.dy - 0.03 * (560 / 357);      // they lean with the case when it jumps
          fan.m.position.set(q.x, q.y, q.z).addScaledVector(R, (fan.dx * Math.cos(tn) - fy * Math.sin(tn)) * q.w).addScaledVector(U, (fan.dx * Math.sin(tn) + fy * Math.cos(tn)) * q.w).addScaledVector(F, 0.012); fan.m.quaternion.copy(ctx.camera.quaternion); fan.m.rotateZ(spin + tn); fan.m.scale.setScalar(q.w);
          fan.m.material.uniforms.uTint.value.copy(things[5].mesh.material.uniforms.uTint.value).multiplyScalar(1 + 0.22 * load);
        }
        glow(q.x, q.y + 0.95 * q.w, q.z + 0.03, 4.6, 0.42 * load, EMBER, 5.02);
      }

      // 6: big files in, and out to whoever asks
      {
        const near = smooth(1.6 - Math.abs(f - 6) * 2.6), A = age[6] * near, q = P[6], mouth = b.set(q.x, q.y + 0.86 * q.w, q.z + 0.12); let gulp = 0;
        if (near > 0.01) {
          if (walk.i === 6) more += dt; if (still && A > 6.5 && more > 4.4) { more = 0; who = (who + 2) % 5; }      // left alone, one of them asks for a file every few seconds
          for (let i = 0; i < 4; i++) {
            const w = PILE6[i][1], dx = PILE6[i][2], dz = PILE6[i][3], turn = PILE6[i][4], grow = pop(A - 0.05 - i * 0.12, 0.45); a.set(q.x + dx * PX, T, Z + dz); set(pile[i], a, near * (grow > 0 ? 1 : 0), w * SMALL * grow, turn); shade(a.x, a.z, w * SMALL, 0.42 * near * clamp01(grow));
            const s = A - 0.8 - i * 0.42, fly = clamp01(s / 0.95), e = easeIO(fly);
            if (s > 0 && fly < 1) { a.y = T + 0.5 * w; arc(c, a, mouth, e, 2.0); set(going[i], c, near, w * SMALL * lerp(0.95, 0.3, e), turn + 2.2 * e); }
            gulp += s > 0.95 ? Math.exp(-(s - 0.95) * 5) * Math.sin((s - 0.95) * 16) : 0;
          }
          for (let i = 0; i < 5; i++) {
            const g = figs[i], back = i === who && more < 1.8, s = back ? more - 0.35 : A - 2.9 - i * 0.3, fly = clamp01(s / 1.0), e = easeIO(fly); hand(g, a, i === 0 ? 0.66 : 0.6, 0.5); a.z += 0.4;
            if (back && s <= 0 && A > 5) set(out[i], a, near, 0.86 * SMALL * Math.max(0.01, -s / 0.35), 0.1 * (i % 2 ? 1 : -1));      // done with the last one
            if (s > 0) { arc(c, mouth, a, e, 1.7); set(out[i], c, near, 0.86 * SMALL * lerp(0.35, 1, e), 0.1 * (i % 2 ? 1 : -1) + 2.4 * (1 - e)); gulp += Math.exp(-s * 5) * Math.sin(s * 16); }
            g.lift += 0.3 * near * Math.abs(Math.sin(clamp01((s - 0.9) / 0.6) * Math.PI));
          }
        }
        things[6].w = q.w * (1 + 0.05 * gulp); things[6].mesh.scale.set(1, 1, 1); things[6].turn = 0.03 * gulp;
      }

      // 7: a note, an answer, and mine
      {
        const near = smooth(1.6 - Math.abs(f - 7) * 2.6), A = age[7] * near, q = P[7];
        hang.position.set(q.x, q.y, q.z); hang.quaternion.copy(ctx.camera.quaternion); hang.scale.setScalar(q.w / 4.7);
        if (walk.i === 7) sixth += dt;
        for (let i = 0; i < 6; i++) {
          const s = i === 5 ? (sixth < 90 ? sixth : -1) : A - WHEN[i], p = PINS[i], sc = q.w / 4.7;
          if (near < 0.01 || s <= 0) continue;
          a.set(q.x, q.y, q.z).addScaledVector(R, p[0] * sc).addScaledVector(U, p[1] * sc).addScaledVector(F, 0.16);
          if (WHO[i] < 0) b.copy(ctx.camera.position).lerp(a, 0.45).addScaledVector(U, -1.6).addScaledVector(R, -0.6); else { hand(figs[WHO[i]], b, 0.3, 0.7); b.z += 0.5; }
          const fly = clamp01(s / 0.7), e = easeIO(fly), knock = s > 0.7 ? Math.exp(-(s - 0.7) * 6) * Math.sin((s - 0.7) * 18) : 0;
          arc(c, b, a, e, WHO[i] < 0 ? 0.2 : 0.8); set(notes7[i], c, near * smooth(s / 0.12), p[2] * sc * (WHO[i] < 0 ? lerp(1.3, 1, e) : lerp(0.8, 1, e)), TURN[i] + 0.5 * (1 - e) + 0.1 * knock + still * 0.012 * Math.sin(time * 1.3 + i));
          if (WHO[i] >= 0) figs[WHO[i]].lift += 0.35 * near * Math.sin(Math.PI * clamp01(s / 0.6));
        }
        for (let i = 0; i < 4; i++) red[i].set(near * easeOut(clamp01((A - WHEN[i + 1] - 0.7) / 0.5)));
        if (still && near > 0.97 && A > 5.2) { hang.updateMatrixWorld(); const s = (A - 5.2) / 1.15, j = Math.floor(s), run = (s - j) / 0.8; if (run < 1) { red[j % 4].path.getPoint(easeIO(run), a).applyMatrix4(hang.matrixWorld); const k = near * smooth(run / 0.15) * smooth((1 - run) / 0.15); glow(a.x, a.y, a.z + 0.1, 0.7, 0.85 * k, AMBER, 5.6); glow(a.x, a.y, a.z + 0.11, 0.34, k, PALE, 5.61); } }      // they go on talking
      }

      // the thread
      const run = easeIO(clamp01((began - 1.2) / 1.7)); line.set(run);
      if (over) { const k = clamp01((began - 2.85) / 0.35); tassel.visible = k > 0; tassel.scale.setScalar(Math.max(0.01, backOut(k, 1.6))); tassel.rotation.z = still * 0.07 * Math.sin(time * 1.2); }
      if (spool) { const w = Math.max(open, smooth(span(f, 1.4, 1.75))); spool.show = began > 0.15 && w > 0.02 ? 1 : 0; spool.x = -16.05; spool.z = -8.5; spool.y = T; spool.w = 1.9 * w; shade(-16.2, -8.5, 1.5 * w, 0.4 * spool.show); }      // away at the notebook, where Claude stands in its place
      for (let i = 0; i < 5; i++) {
        strands[i].set(open * easeIO(clamp01((tie - 1.6 - i * 0.16) / 0.95)));
        const go = (time * 0.32 + i * 0.27) % 1.6; if (still && go < 1 && tie > 3.4 && open > 0.6) { strands[i].path.getPoint(go, a); glow(a.x, a.y, a.z + 0.1, 0.75, 0.95 * open, PALE, 7); }
      }
      // petals from the tree outside, down onto the end of the bench by the window
      const air = still * smooth(span(2.7 - f, 0, 0.6)); if (air > 0.01) for (let i = 0; i < petals.length; i++) {
        const s = (time / 11 + i / petals.length + 0.13 * Math.sin(i * 7)) % 1, d = clamp01(s / 0.7), p = petals[i], wide = 4.5 + ((i * 5) % 7);
        p.x = -18.6 + wide * d + 0.4 * Math.sin(time * 0.9 + i * 2.1) * (1 - d); p.y = lerp(12.4, T + 0.05, Math.pow(d, 1.25)); p.z = -11.6 + ((i * 3) % 5) * 0.75; p.w = 0.2; p.ratio = lerp(1.1, 0.42, smooth(span(d, 0.93, 1)));
        p.turn = i + (1 - d) * 5 + 0.5 * Math.sin(time * 1.3 + i) * (1 - d); p.show = air * smooth(s / 0.06) * smooth((1 - s) / 0.08);
      }

      // now that everybody knows where they are: draw the five and their glass
      for (const g of figs) {
        for (let k = 0; k < g.slabs.length; k++) { const m = g.slabs[k]; m.visible = g.show > 0 && g.pile > (k + 0.55) * PILE; if (m.visible) { m.position.set(g.x, T + (k + 0.5) * PILE, g.z); m.scale.set(SLAB * lerp(0.86, 1, clamp01(g.s / 2.2)), SLAB, SLAB * 0.8); } }
        shade(g.x, g.z, g.h > 0.3 ? 2.0 : g.s * 0.95, 0.42 * g.show * (g.h > 0.3 ? 1 : 1 - Math.min(0.7, g.lift)), T + g.b);
        const y = g.y + g.lift, k = 1 - g.dim;
        if (g.p) { g.p.show = g.show; g.p.x = g.x; g.p.y = y; g.p.z = g.z; g.p.w = g.s * g.fit.w; g.p.turn = g.turn; g.p.mesh.material.uniforms.uTint.value.setRGB(k, k * lerp(0.96, 1, k), k * lerp(0.92, 1, k)); }
        else if ((g.ball.visible = g.show > 0)) {
          g.ball.position.set(g.x, y + g.s * 0.49, g.z); g.ball.scale.setScalar(g.s * 0.98); g.ball.lookAt(ctx.camera.position); g.ball.rotateZ(-g.turn);
          const blink = Math.sin(time * 0.9) > 0.985 && still ? 0.08 : 1 - 0.75 * g.dim; g.ball.material.uniforms.uBlink.value = blink; g.ball.material.uniforms.uLook.value.set(ctx.input.x * 0.36 * still, -ctx.input.y * 0.24 * still + 0.02 - 0.3 * g.dim, 1).normalize();
        }
      }
      for (const q of cuts) {
        const m = q.mesh; m.visible = q.show > 0.01; if (!m.visible) continue;
        m.position.set(q.x, q.y, q.z); m.scale.set(q.w * q.flip, q.w * q.ratio, 1); m.quaternion.copy(ctx.camera.quaternion); m.rotateZ(q.turn); m.material.uniforms.uOpacity.value = q.show;
      }

      for (const s of spots) s.on = walk.i === 0 && began > 1.2;
      for (let k = 1; k < 8; k++) if (does[k]) does[k].on = walk.i === k;
      for (const s of deal) s.on = walk.i === 3;
      touch.update(dt);
    },
    leave() {
      walk.leave(); touch.leave(); active = false; began = 0; tie = 0; goal = page = rest = 0; read = 99; beat = relay = 0; swap = 0; skill = 2; more = sixth = 99; age.fill(0); power.fill(0);
      room.visible = book.visible = block.visible = post.visible = plinth.visible = riser.g.visible = bed.g.visible = tassel.visible = false;
      for (const m of [...shades, ...glows]) m.visible = false;
      for (const f of fans) f.m.visible = false;
      for (const q of cuts) { q.show = 0; q.mesh.visible = false; }
      for (const q of cords) q.set(0);
      for (const g of figs) { for (const m of g.slabs) m.visible = false; if (g.ball) g.ball.visible = false; }
    },
    dispose() {
      walk.dispose(); touch.dispose();
      const props = [...things.filter(Boolean), ...figs.map((g) => g.p), spool, ...built, ...kept, ...made.flat(), ...machines.map((m) => m.p), weak, ...screens, ...pile, ...going, ...out];
      for (const p of props) if (p) p.drop();
      ctx.scene.remove(room, book, block, post, plinth, riser.g, bed.g, tassel, hang, ...shades, ...glows, ...fans.map((f) => f.m), ...cuts.map((q) => q.mesh), ...cords.map((q) => q.mesh), ...figs.flatMap((g) => [...g.slabs, ...(g.ball ? [g.ball] : [])]));
      for (const x of own) x.dispose();
    },
  };
}
// up and down again between a and b
const win01 = (s, a, b) => smooth((s - a) / 0.3) * (1 - smooth((s - b) / 0.4));
