// What the last scene draws by hand, each as a texture: the wood of the table, the mat under a phone's words, the end of
// the lamplight on the floor, the glaze of a cup, steam, a petal, the washi of a scroll and the light on a round rod.
// Also the bin every part keeps its things in, with the soft planes that are its shadows and glows.
import { CanvasTexture, Mesh, PlaneGeometry, SRGBColorSpace } from 'three';
import { smooth } from '../../core/clock.js';
import { GOLD, LONG, ROLL, seeded } from './plan.js';

// keep(o) remembers what a part made, dispose() frees all of it.
// soft(…) is a plane with a soft edge: a shadow, or with `self` a light the evening leaves alone. flat: it lies down
export function createBin(ctx) {
  const made = [], keep = (o) => { made.push(o); return o; };
  let sheet = null;
  return {
    keep,
    soft({ tint = '#1E0F06', opacity = 0, round = true, self = false, order = 0, flat = false, depthTest = true }) {
      sheet = sheet || keep(new PlaneGeometry(1, 1));
      const look = { side: 0, blended: true, mask: true, self, tint, opacity, depthTest };
      const m = new Mesh(sheet, keep(ctx.mats.paper(ctx.textures.soft(round), look)));
      if (flat) m.rotation.x = -Math.PI / 2;
      m.renderOrder = order;
      return m;
    },
    dispose() { for (const o of made) o.dispose(); },
  };
}

// colour: false for a sheet that is only ink coverage. fine: how sharp it stays when seen flat
function sheetOf(w, h, draw, { colour = true, fine = 1 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c);
  if (colour) t.colorSpace = SRGBColorSpace;
  t.anisotropy = fine;
  return t;
}

// ---- the table: grain, and on its front a thin gold line with stepped corners
export const wood = (w, h, [mid, dark, light], seed, line = false) => sheetOf(w, h, (g) => {
  const rnd = seeded(seed);
  g.fillStyle = mid; g.fillRect(0, 0, w, h);
  for (let k = 0; k < h * 1.4; k++) {
    const y = rnd() * h, x = rnd() * w, len = w * (0.12 + rnd() * 0.5), bend = (rnd() - 0.5) * 5;
    g.strokeStyle = rnd() < 0.55 ? dark : light; g.globalAlpha = 0.05 + rnd() * 0.16; g.lineWidth = 0.6 + rnd() * 1.8;
    g.beginPath(); g.moveTo(x - len / 2, y); g.quadraticCurveTo(x, y + bend, x + len / 2, y + bend * 0.4); g.stroke();
  }
  g.globalAlpha = 1;
  if (!line) return;
  const s = g.createLinearGradient(0, 0, 0, h);
  s.addColorStop(0, 'rgba(0,0,0,.42)'); s.addColorStop(0.16, 'rgba(0,0,0,.05)'); s.addColorStop(1, 'rgba(0,0,0,.2)');
  g.fillStyle = s; g.fillRect(0, 0, w, h);
  const m = h * 0.085, q = m + h * 0.14;
  const corners = [
    [q, m], [w - q, m], [w - q, q], [w - m, q],
    [w - m, h - q], [w - q, h - q], [w - q, h - m],
    [q, h - m], [q, h - q], [m, h - q],
    [m, q], [q, q],
  ];
  g.strokeStyle = GOLD; g.globalAlpha = 0.62; g.lineWidth = h * 0.012;
  g.beginPath(); corners.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke();
  g.globalAlpha = 1;
}, { fine: 8 });

// ---- the floor: a mat with no seams, and by night the lamplight running out into the dark
export const matting = () => sheetOf(256, 1024, (g) => {
  const rnd = seeded(9);
  g.fillStyle = '#D8C188'; g.fillRect(0, 0, 256, 1024);
  for (let y = 0; y < 1024; y += 2) {
    g.globalAlpha = 0.03 + rnd() * 0.09; g.fillStyle = rnd() < 0.5 ? '#A98F55' : '#F1E0AE';
    g.fillRect(0, y, 256, 1);
  }
}, { fine: 8 });

export const lightsEnd = () => sheetOf(4, 256, (g) => {
  const a = g.createLinearGradient(0, 0, 0, 256);
  a.addColorStop(0, '#000000'); a.addColorStop(0.12, '#2A2A2A'); a.addColorStop(0.36, '#DEDEDE'); a.addColorStop(0.43, '#FFFFFF');
  g.fillStyle = a; g.fillRect(0, 0, 4, 256);
}, { colour: false });

// ---- a cup: clay, with a glaze that ran down a little before it was fired
export const glaze = (tone, seed) => sheetOf(256, 128, (g) => {
  const rnd = seeded(seed);
  g.fillStyle = '#C59A6C'; g.fillRect(0, 0, 256, 128);
  for (let k = 0; k < 260; k++) {
    g.globalAlpha = 0.1 + rnd() * 0.25; g.fillStyle = rnd() < 0.6 ? '#7E5634' : '#E8CBA2';
    g.fillRect(rnd() * 256, 60 + rnd() * 68, 1.4, 1.4);
  }
  g.globalAlpha = 1; g.fillStyle = tone;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 0); g.lineTo(256, 74);
  for (let x = 256; x >= 0; x -= 4) g.lineTo(x, 74 + 5 * Math.sin((x / 256) * 12.566 + seed) + 3.4 * Math.sin((x / 256) * 31.416 + seed * 2));
  g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, 24, 256, 9);                     // the rim, worn thin
  g.fillStyle = 'rgba(30,14,6,.42)'; g.fillRect(0, 0, 256, 20);                         // inside
  for (let x = 0; x < 256; x += 2) {                                                    // round: lit from the left, dark at the right
    const a = (x / 256) * 6.2832, d = 0.5 + 0.5 * Math.cos(a + 0.95), h = Math.pow(Math.max(0, Math.cos(a + 0.6)), 26);
    g.fillStyle = `rgba(38,18,10,${(0.62 * (1 - d)).toFixed(3)})`; g.fillRect(x, 20, 2, 108);
    if (h > 0.02) { g.fillStyle = `rgba(255,250,238,${(0.5 * h).toFixed(3)})`; g.fillRect(x, 34, 2, 34); }
  }
}, { fine: 4 });

// ---- one ribbon of steam: soft at its sides, thinner toward the top
export const vapour = () => sheetOf(64, 256, (g) => {
  const px = g.createImageData(64, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 64; x++) {
    const u = (x + 0.5) / 32 - 1, v = 1 - y / 255, q = (y * 64 + x) * 4;
    const a = Math.pow(Math.max(0, 1 - u * u), 1.7) * smooth(v / 0.12) * Math.pow(1 - v, 1.15);
    px.data[q] = px.data[q + 1] = px.data[q + 2] = 255 * a; px.data[q + 3] = 255;
  }
  g.putImageData(px, 0, 0);
}, { colour: false });

export const petal = () => sheetOf(96, 96, (g) => {
  const f = g.createRadialGradient(48, 92, 4, 48, 50, 60);
  f.addColorStop(0, '#E88B9C'); f.addColorStop(0.45, '#F6BCC4'); f.addColorStop(1, '#FCE0E1');
  g.fillStyle = f;
  g.beginPath(); g.moveTo(48, 92);
  g.bezierCurveTo(6, 70, 10, 14, 38, 6); g.quadraticCurveTo(45, 8, 48, 17);
  g.quadraticCurveTo(51, 8, 58, 6); g.bezierCurveTo(86, 14, 90, 70, 48, 92);
  g.fill();
});

// a round thing lit from above: the light goes around it, whatever its colour
export const roundness = () => sheetOf(64, 1, (g) => {
  for (let x = 0; x < 64; x++) {
    const l = Math.round(150 + 95 * Math.sin(((x + 0.5) / 64) * 6.2832));
    g.fillStyle = `rgb(${l + 10},${l + 6},${l})`; g.fillRect(x, 0, 1, 1);
  }
});

// ---- a scroll: washi with a border in the guest's colours. feet: waves at its foot as well (a phone has no words there)
export const washi = (tones, seed, feet) => sheetOf(640, Math.round((640 * LONG) / ROLL.w), (g, W, H) => {
  const rnd = seeded(seed), fold = (H * ROLL.lie) / LONG;
  g.fillStyle = '#F8EFDB'; g.fillRect(0, 0, W, H);
  // waves of the old kind (seigaiha), faint
  const waves = (y0, y1, r, alpha) => {
    g.save(); g.beginPath(); g.rect(0, y0, W, y1 - y0); g.clip(); g.lineWidth = 2.2;
    for (let y = y0, n = 0; y < y1 + r; y += r / 2, n++) for (let x = n % 2 ? r : 0; x < W + r; x += r * 2) {
      g.globalAlpha = 1; g.fillStyle = '#F8EFDB';
      g.beginPath(); g.arc(x, y + r * 0.6, r, Math.PI, 0); g.fill();
      g.globalAlpha = alpha; g.strokeStyle = tones[Math.floor((x / W) * tones.length) % tones.length];
      for (const q of [0.96, 0.66, 0.36]) { g.beginPath(); g.arc(x, y + r * 0.6, r * q, Math.PI, 0); g.stroke(); }
    }
    g.restore();
  };
  waves(0, fold - 6, 34, 0.42);
  if (feet) waves(H - 128, H - 40, 34, 0.42);
  for (let k = 0; k < 420; k++) {                                                      // fibres in the paper
    const x = rnd() * W, y = rnd() * H, a = rnd() * 6.3, l = 5 + rnd() * 20;
    g.globalAlpha = 0.05 + rnd() * 0.12; g.strokeStyle = rnd() < 0.5 ? '#B89B6A' : '#FFFFFF'; g.lineWidth = 0.7 + rnd();
    g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.6) * l * 1.6, y + Math.sin(a + 0.6) * l * 1.6);
    g.stroke();
  }
  g.globalAlpha = 1;
  if (tones.length === 1) g.fillStyle = tones[0];
  else {
    const q = g.createLinearGradient(0, 0, 0, H);
    tones.forEach((t, k) => q.addColorStop(k / (tones.length - 1), t));
    g.fillStyle = q;
  }
  g.fillRect(0, 0, 21, H); g.fillRect(W - 21, 0, 21, H); g.fillRect(29, 0, 3, H); g.fillRect(W - 32, 0, 3, H);
  g.fillRect(0, H - 30, W, 30); g.fillRect(29, H - 40, W - 58, 3);
  // where it bends over the edge: the light on the fold, and the shade under it
  const s = g.createLinearGradient(0, fold - 26, 0, fold + 120);
  s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(0.15, 'rgba(255,255,255,.55)');
  s.addColorStop(0.2, 'rgba(70,38,16,.3)'); s.addColorStop(0.5, 'rgba(70,38,16,.1)'); s.addColorStop(1, 'rgba(70,38,16,0)');
  g.fillStyle = s; g.fillRect(0, fold - 26, W, 146);
}, { fine: 8 });
