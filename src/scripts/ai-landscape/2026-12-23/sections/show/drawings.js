// What the show draws for itself, on canvases: the crest of the curtain, the bits of paper each contest sheds, the sign
// under a thing, the lanterns of the bow and the guests in the row before you.
import { CanvasTexture, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';

export function picture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4;
  return t;
}

// The crest on the closed curtain, its right half (each leaf carries one, so it splits down the middle): a cup in a ring of leaves
export const drawCrest = (g, w, h) => {
  g.translate(0, h / 2); g.scale(h / 512, h / 512); g.lineJoin = g.lineCap = 'round';
  const gold = g.createLinearGradient(0, -240, 60, 240); gold.addColorStop(0, '#FFE2A0'); gold.addColorStop(0.45, '#EDB64E'); gold.addColorStop(1, '#B9782A');
  g.strokeStyle = gold; g.fillStyle = gold;
  g.lineWidth = 11; g.beginPath(); g.arc(0, 0, 236, -Math.PI / 2, Math.PI / 2); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 218, -Math.PI / 2, Math.PI / 2); g.stroke();
  for (let i = 0; i < 9; i++) {                                     // the leaves, up the side
    const a = 1.32 - i * 0.235;
    for (const o of [-1, 1]) {
      g.save(); g.translate(178 * Math.cos(a), 178 * Math.sin(a)); g.rotate(a - Math.PI / 2 + o * 0.62);
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(13, -20, 0, -46); g.quadraticCurveTo(-13, -20, 0, 0); g.fill();
      g.restore();
    }
  }
  // the cup: its handle, its bowl and foot, then a star and two lines cut out of it
  g.lineWidth = 13; g.beginPath(); g.moveTo(84, -92); g.bezierCurveTo(146, -100, 138, -8, 54, 6); g.stroke();
  g.beginPath(); g.moveTo(-4, -118); g.lineTo(98, -118); g.bezierCurveTo(98, -20, 66, 30, 17, 44); g.lineTo(15, 76);
  g.bezierCurveTo(20, 94, 46, 98, 58, 104); g.lineTo(58, 126); g.lineTo(-4, 126); g.closePath(); g.fill();
  g.globalCompositeOperation = 'destination-out';
  g.beginPath();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 16 : 38, a = -Math.PI / 2 + (i * Math.PI) / 5; g.lineTo(r * Math.cos(a), -52 + r * Math.sin(a)); }
  g.closePath(); g.fill();
  g.fillRect(-4, -102, 88, 5); g.fillRect(-4, 108, 46, 5);
};

// ---- the bits of paper, three for each contest, on one sheet of 8 by 4 squares. Each is drawn around the middle of its square
const GOLD = '#F2B94A', CREAM = '#FBEFD2', RED = '#D9503C', GREEN = '#7FB08A', BLUE = '#7FA8C9', CLAY = '#E7946A';
const ITALIC = 'italic 400 96px "Instrument Serif"';
const type = (t, c, face = '400 92px "League Gothic"') => (g) => {
  g.font = face; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, 0, 6);
};
const sheet = (c, bars) => (g) => {
  g.rotate(-0.1); g.fillStyle = c; g.fillRect(-30, -40, 60, 80); g.shadowColor = 'transparent';
  if (bars) { [[-20, 14, RED], [-5, 30, GOLD], [10, 44, GREEN]].forEach(([x, t, k]) => { g.fillStyle = k; g.fillRect(x, 28 - t, 11, t); }); return; }
  g.fillStyle = 'rgba(70,50,40,.55)';
  for (let i = 0; i < 5; i++) g.fillRect(-21, -28 + i * 13, i === 4 ? 24 : 42, 4);
};
const tick = (c) => (g) => {
  g.fillStyle = c; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = '#2A1A10'; g.lineWidth = 11; g.beginPath(); g.moveTo(-19, 2); g.lineTo(-5, 17); g.lineTo(20, -15); g.stroke();
};
const bubble = (c) => (g) => {
  g.shadowColor = 'transparent'; g.globalAlpha = 0.5; g.fillStyle = c; g.beginPath(); g.arc(0, 0, 38, 0, 7); g.fill();
  g.globalAlpha = 1; g.strokeStyle = c; g.lineWidth = 6; g.stroke();
  g.strokeStyle = '#FFFFFF'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 24, 3.4, 4.5); g.stroke();
};
const dab = (c) => (g) => {
  g.fillStyle = c; g.beginPath(); g.moveTo(-42, 6); g.bezierCurveTo(-46, -34, 4, -44, 30, -26); g.bezierCurveTo(56, -8, 34, 36, 4, 30); g.bezierCurveTo(-14, 26, -38, 40, -42, 6); g.fill();
  g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-26, -4); g.quadraticCurveTo(-6, -24, 20, -14); g.stroke();
};
const frame = (g) => {
  g.fillStyle = '#1E1A20'; g.fillRect(-44, -36, 88, 72); g.shadowColor = 'transparent'; g.fillStyle = CREAM; g.fillRect(-32, -20, 64, 40);
  for (let i = 0; i < 5; i++) for (const y of [-32, 25]) g.fillRect(-38 + i * 17, y, 9, 7);
};
const play = (c) => (g) => {
  g.fillStyle = c; g.beginPath(); g.moveTo(-26, -36); g.lineTo(38, 0); g.lineTo(-26, 36); g.closePath(); g.lineWidth = 8; g.strokeStyle = c; g.stroke(); g.fill();
};
const tune = (c, two) => (g) => {
  g.fillStyle = g.strokeStyle = c; g.lineWidth = 7;
  const head = (x, y) => { g.beginPath(); g.ellipse(x, y, 14, 10, -0.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + 11, y - 2); g.lineTo(x + 11, y - 58); g.stroke(); };
  if (two) { head(-26, 28); head(16, 22); g.lineWidth = 12; g.beginPath(); g.moveTo(-15, -28); g.lineTo(27, -34); g.stroke(); return; }
  head(-8, 28); g.beginPath(); g.moveTo(3, -30); g.quadraticCurveTo(32, -16, 22, 10); g.stroke();
};
const waves = (c) => (g) => { g.strokeStyle = c; g.lineWidth = 9; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-30, 0, 16 + i * 21, -0.75, 0.75); g.stroke(); } };
const BITS_OF = {
  code: [type('{', GOLD), type('}', CREAM), type('</>', GREEN, '400 62px "League Gothic"')],
  documents: [sheet(CREAM), sheet('#F3D9A2'), sheet(CREAM, true)],
  handoff: [tick(GREEN), tick(GOLD), tick(CREAM)],
  research: [type('?', GOLD), type('\u201C', CREAM, '400 150px "Instrument Serif"'), type('\u00A7', CLAY, '400 84px "Instrument Serif"')],
  hard: [bubble('#7FD6A0'), bubble('#C9F0B8'), bubble('#8FD0E8')],
  write: [type('a', CREAM, ITALIC), type('g', GOLD, ITALIC), type('&', CLAY, 'italic 400 88px "Instrument Serif"')],
  picture: [dab(RED), dab(GOLD), dab(BLUE)],
  video: [frame, play(GOLD), play(RED)],
  talk: [tune(GOLD), tune(CREAM, true), waves(CLAY)],
  now: [sheet(CREAM), type('!', RED), type('?', GOLD)],
};
export const drawBits = (ids) => (g, w) => ids.forEach((id, i) => (BITS_OF[id] || BITS_OF.code).forEach((draw, m) => {
  const n = i * 3 + m, c = w / 8;
  g.save(); g.translate(((n % 8) + 0.5) * c, (Math.floor(n / 8) + 0.5) * c); g.scale(c / 128, c / 128); g.lineCap = g.lineJoin = 'round';
  g.shadowColor = 'rgba(12,4,0,.5)'; g.shadowBlur = 5; g.shadowOffsetY = 3; draw(g); g.restore();
}));

// ---- the sign under a thing: the contest's name on a card of cream paper, hanging on two short cords
export const drawSign = (text) => (g, w, h) => {
  const top = 74;
  g.strokeStyle = '#C89A4A'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, 2); g.lineTo(62, top + 14); g.moveTo(w / 2, 2); g.lineTo(w - 62, top + 14); g.stroke();
  // the card, its long edges a little uneven
  g.save(); g.shadowColor = 'rgba(10,4,0,.55)'; g.shadowBlur = 16; g.shadowOffsetY = 7;
  g.beginPath(); g.moveTo(20, top);
  for (let x = 20; x <= w - 20; x += 14) g.lineTo(x, top + 2.4 * Math.sin(x * 0.7));
  g.lineTo(w - 19, h - 26);
  for (let x = w - 20; x >= 20; x -= 14) g.lineTo(x, h - 26 + 2.4 * Math.sin(x * 0.9));
  g.closePath(); g.fillStyle = '#F8ECCF'; g.fill(); g.restore();
  g.strokeStyle = 'rgba(180,83,42,.65)'; g.lineWidth = 3; g.strokeRect(33, top + 13, w - 66, h - 26 - top - 26);
  g.fillStyle = '#C89A4A'; for (const x of [62, w - 62]) { g.beginPath(); g.arc(x, top + 14, 6, 0, 7); g.fill(); }
  // the name, as large as fits
  let px = 82; g.textAlign = 'center'; g.textBaseline = 'middle';
  const face = () => { g.font = `400 ${px}px "League Gothic"`; if ('letterSpacing' in g) g.letterSpacing = `${px * 0.055}px`; };
  face(); while (g.measureText(text).width > w - 110 && px > 40) { px -= 4; face(); }
  g.fillStyle = '#2A1A10'; g.fillText(text, w / 2 + px * 0.027, (top + h - 26) / 2 + px * 0.05);
};

// ---- a paper lantern of the bow, and the light around one
export const drawLantern = (g, w, h) => {
  const cx = w / 2, cy = h * 0.46, rx = w * 0.4, ry = h * 0.31;
  g.strokeStyle = '#D9AE62'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx, cy - ry); g.stroke();
  const a = g.createRadialGradient(cx, cy + ry * 0.15, 4, cx, cy, rx * 1.1);
  a.addColorStop(0, '#FFF6D2'); a.addColorStop(0.45, '#FFD98A'); a.addColorStop(0.82, '#F39A45'); a.addColorStop(1, '#C75A24');
  g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fillStyle = a; g.fill();
  g.save(); g.clip(); g.strokeStyle = 'rgba(140,56,14,.42)'; g.lineWidth = 2.4;
  for (let i = -4; i <= 4; i++) { const y = cy + (i / 4.6) * ry; g.beginPath(); g.ellipse(cx, y - 5, rx, 9, 0, 0, Math.PI); g.stroke(); }
  g.restore();
  g.fillStyle = '#3A1C12'; for (const s of [-1, 1]) g.fillRect(cx - w * 0.17, cy + s * ry - 8, w * 0.34, 16);
  g.fillStyle = '#C89A4A'; for (const s of [-1, 1]) g.fillRect(cx - w * 0.17, cy + s * ry - 2, w * 0.34, 3);
  g.strokeStyle = '#C8323A'; g.lineWidth = 3.4;
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(cx + i * 1.5, cy + ry + 8); g.lineTo(cx + i * 4.5, h - 8 - Math.abs(i) * 3); g.stroke(); }
};
export const drawGlow = (g, w, h) => {
  const a = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  a.addColorStop(0, 'rgba(255,190,100,.55)'); a.addColorStop(0.3, 'rgba(255,160,70,.2)'); a.addColorStop(1, 'rgba(255,140,50,0)');
  g.fillStyle = a; g.fillRect(0, 0, w, h);
};

// ---- a guest in the row before you, from behind: head, ears, shoulders, dark against the stage with the light on its edge.
// kind: 0 a bun with a pin in it, 1 a cat's ears, 2 a straw hat, 3 plain, 4 a bow
const HEADGEAR = {
  0(g, cx, y, r) { g.moveTo(cx + r * 0.42, y - r * 1.28); g.ellipse(cx, y - r * 1.28, r * 0.44, r * 0.38, 0, 0, 7); },
  1(g, cx, y, r) {
    for (const s of [-1, 1]) { g.moveTo(cx + s * r * 0.12, y - r * 0.9); g.lineTo(cx + s * r * 0.86, y - r * 1.62); g.lineTo(cx + s * r * 1.0, y - r * 0.3); g.closePath(); }
  },
  2(g, cx, y, r) {
    g.moveTo(cx - r * 1.75, y - r * 0.28); g.quadraticCurveTo(cx - r * 0.3, y - r * 1.2, cx, y - r * 1.75);
    g.quadraticCurveTo(cx + r * 0.3, y - r * 1.2, cx + r * 1.75, y - r * 0.28); g.quadraticCurveTo(cx, y - r * 0.02, cx - r * 1.75, y - r * 0.28); g.closePath();
  },
  4(g, cx, y, r) {
    g.moveTo(cx - r * 0.2, y - r * 0.9); g.quadraticCurveTo(cx - r * 1.5, y - r * 1.7, cx - r * 1.3, y - r * 0.7); g.closePath();
    g.moveTo(cx + r * 0.2, y - r * 0.9); g.quadraticCurveTo(cx + r * 1.5, y - r * 1.7, cx + r * 1.3, y - r * 0.7); g.closePath();
  },
};
export const drawGuest = (kind) => (g, w, h) => {
  const cx = w / 2, r = w * 0.155, y = h * 0.4;
  const body = () => {
    g.beginPath();
    g.moveTo(cx - w * 0.36, h); g.bezierCurveTo(cx - w * 0.36, h * 0.72, cx - w * 0.2, h * 0.63, cx - r * 0.56, h * 0.61); g.lineTo(cx - r * 0.5, y);
    g.lineTo(cx + r * 0.5, y); g.lineTo(cx + r * 0.56, h * 0.61); g.bezierCurveTo(cx + w * 0.2, h * 0.63, cx + w * 0.36, h * 0.72, cx + w * 0.36, h); g.closePath();
    g.moveTo(cx + r, y); g.bezierCurveTo(cx + r, y + r * 1.25, cx - r, y + r * 1.25, cx - r, y); g.bezierCurveTo(cx - r, y - r * 1.4, cx + r, y - r * 1.4, cx + r, y);
    for (const s of [-1, 1]) { g.moveTo(cx + s * r * 1.12, y + r * 0.1); g.ellipse(cx + s * r * 0.98, y + r * 0.12, r * 0.16, r * 0.26, 0, 0, 7); }
    if (HEADGEAR[kind]) HEADGEAR[kind](g, cx, y, r);
  };
  g.save(); g.shadowColor = 'rgba(255,170,88,.95)'; g.shadowBlur = 7; g.shadowOffsetY = -3; body(); g.fillStyle = '#20131F'; g.fill(); g.restore();
  body();
  const d = g.createLinearGradient(0, h * 0.2, 0, h); d.addColorStop(0, '#2A1822'); d.addColorStop(0.5, '#1A1020'); d.addColorStop(1, '#0E0916'); g.fillStyle = d; g.fill();
  if (kind === 0) { g.strokeStyle = '#D9A24A'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - r * 0.95, y - r * 1.6); g.lineTo(cx + r * 0.8, y - r * 1.02); g.stroke(); }
};
// Under the row the house is dark: its upper edge, on a phone, where the page's words stand on it
export const drawDark = (g, w, h) => {
  const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, 'rgba(14,9,22,0)'); c.addColorStop(0.62, 'rgba(14,9,22,1)'); c.addColorStop(1, 'rgba(14,9,22,1)');
  g.fillStyle = c; g.fillRect(0, 0, w, h);
};
