// The pictures the tea merchant's shop draws for itself: its wood, a drawer, receipt paper, brass and coins, what stands on
// a wooden tag, the paper lantern, and a tea tin of another color cut in three so it can open.
import { CanvasTexture, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace } from 'three';
import { clamp01, lerp, smooth } from '../../core/clock.js';
import { world } from '../../worlds/index.js';

const TAU = Math.PI * 2;
let seed = 7;
export const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

function sheet(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}
export function texture(c, repeat) {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter;
  if (repeat) t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}
// a gradient with its colors: [where, color] pairs
const stops = (s, list) => { for (const [at, color] of list) s.addColorStop(at, color); return s; };

// ---- wood
function grain(g, w, h, dark, light, n) {
  for (let k = 0; k < n; k++) {
    const y = rnd() * h, x = rnd() * w, l = w * (0.1 + 0.5 * rnd()), a = 0.05 + 0.16 * rnd();
    g.strokeStyle = rnd() > 0.45 ? dark : light; g.globalAlpha = a; g.lineWidth = 0.6 + 2.2 * rnd();
    // (drawn twice, a width apart: the picture repeats along the counter)
    for (const dx of [0, -w]) {
      g.beginPath(); g.moveTo(x + dx, y);
      g.bezierCurveTo(x + dx + l * 0.3, y + 5 * (rnd() - 0.5), x + dx + l * 0.7, y + 5 * (rnd() - 0.5), x + dx + l, y);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
}
export const boards = () => sheet(2048, 512, (g, w, h) => {
  g.fillStyle = '#7C4526'; g.fillRect(0, 0, w, h);
  grain(g, w, h, '#3B1B0A', '#B97A46', 620);
  for (const y of [170, 341]) {
    g.fillStyle = 'rgba(30,12,4,.6)'; g.fillRect(0, y, w, 4);
    g.fillStyle = 'rgba(226,160,98,.35)'; g.fillRect(0, y + 4, w, 2);
  }
  g.fillStyle = stops(g.createLinearGradient(0, 0, 0, h), [
    [0, 'rgba(20,8,2,.5)'], [0.5, 'rgba(20,8,2,0)'], [0.97, 'rgba(255,196,120,0)'], [1, 'rgba(255,206,140,.6)'],
  ]);
  g.fillRect(0, 0, w, h);
});
export const lip = () => sheet(2048, 64, (g, w, h) => {
  g.fillStyle = stops(g.createLinearGradient(0, 0, 0, h), [[0, '#C98A52'], [0.12, '#8A5029'], [0.8, '#63351A'], [1, '#2C1407']]);
  g.fillRect(0, 0, w, h);
  grain(g, w, h, '#2C1407', '#B97A46', 60);
});
export const drawer = () => sheet(400, 256, (g, w, h) => {
  g.fillStyle = '#331A0D'; g.fillRect(0, 0, w, h);
  g.fillStyle = stops(g.createLinearGradient(0, 14, 0, h - 14), [[0, '#6B3A20'], [1, '#4D2814']]);
  g.fillRect(14, 14, w - 28, h - 28);
  g.save(); g.beginPath(); g.rect(14, 14, w - 28, h - 28); g.clip(); grain(g, w, h, '#2A1208', '#9A6038', 80); g.restore();
  // its edges, light above and left, dark below and right, and the line cut into its front
  g.fillStyle = 'rgba(236,170,104,.5)'; g.fillRect(14, 14, w - 28, 3); g.fillRect(14, 14, 3, h - 28);
  g.fillStyle = 'rgba(12,4,0,.6)'; g.fillRect(14, h - 19, w - 28, 5); g.fillRect(w - 18, 14, 4, h - 28);
  g.strokeStyle = 'rgba(18,6,0,.55)'; g.lineWidth = 3; g.strokeRect(34, 34, w - 68, h - 68);
  g.strokeStyle = 'rgba(220,150,90,.22)'; g.strokeRect(37, 37, w - 74, h - 74);
  // the brass pull
  const cx = w / 2, cy = h * 0.42, b = stops(g.createLinearGradient(0, cy - 16, 0, cy + 60), [[0, '#F6D588'], [0.4, '#C28F38'], [1, '#6E4513']]);
  g.shadowColor = 'rgba(8,2,0,.7)'; g.shadowBlur = 8; g.shadowOffsetY = 6;
  g.strokeStyle = b; g.lineWidth = 9; g.beginPath(); g.ellipse(cx, cy + 22, 25, 23, 0, 0, TAU); g.stroke();
  g.fillStyle = b; g.beginPath(); g.roundRect(cx - 34, cy - 13, 68, 24, 9); g.fill();
  g.beginPath(); g.arc(cx, cy - 1, 15, 0, TAU); g.fill();
});

// ---- the receipt: two folds of it, one in the light and one turned from it. Every line is one more token
export const paperRoll = () => sheet(512, 768, (g, w, h) => {
  for (let p = 0; p < 2; p++) {
    const y = p * h / 2;
    g.fillStyle = stops(g.createLinearGradient(0, y, 0, y + h / 2), [[0, p ? '#D9C08F' : '#FFF8E6'], [1, p ? '#EBD9B2' : '#F4E4C2']]);
    g.fillRect(0, y, w, h / 2);
    g.fillStyle = p ? 'rgba(96,60,24,.42)' : 'rgba(255,255,255,.7)'; g.fillRect(0, y, w, 3);
    g.font = '400 58px "Instrument Serif"'; g.textBaseline = 'middle'; g.fillStyle = '#4A3420';
    for (let k = 0; k < 4; k++) {
      const ty = y + 52 + k * 94;
      g.textAlign = 'left'; g.fillText('token', 48, ty); g.textAlign = 'right'; g.fillText('$', w - 48, ty);
      g.fillStyle = 'rgba(74,52,32,.5)';
      for (let x = 200; x < w - 100; x += 20) g.fillRect(x, ty + 12, 6, 5);
      g.fillStyle = '#4A3420';
    }
  }
  g.fillStyle = 'rgba(90,56,22,.28)'; g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h);
});

// ---- metal. The brass ball mirrors a lamp up on the left, a dark room round it, and the red-brown counter from below
export const brassBall = () => sheet(256, 256, (g, w, h) => {
  g.fillStyle = '#2E1403'; g.fillRect(0, 0, w, h);
  g.fillStyle = stops(g.createLinearGradient(w * 0.2, 0, w * 0.62, h), [
    [0, '#F2B04A'], [0.3, '#DE9430'], [0.5, '#8E4F12'], [0.64, '#5A2A08'], [0.8, '#B4691F'], [1, '#5A2A08'],
  ]);
  g.beginPath(); g.arc(w / 2, h / 2, w * 0.49, 0, TAU); g.fill();
  g.fillStyle = stops(g.createRadialGradient(w / 2, h / 2, w * 0.36, w / 2, h / 2, w * 0.5), [[0, 'rgba(46,20,3,0)'], [1, 'rgba(46,20,3,.85)']]);
  g.fillRect(0, 0, w, h);
  g.fillStyle = stops(g.createRadialGradient(w * 0.36, h * 0.27, 2, w * 0.36, h * 0.27, w * 0.24), [
    [0, '#FFF6D8'], [0.3, 'rgba(255,224,150,.85)'], [1, 'rgba(255,196,96,0)'],
  ]);
  g.fillRect(0, 0, w, h);
});
export const coinFace = (price) => sheet(256, 256, (g, w) => {
  const c = w / 2, ring = (r, y, color, wide) => { g.strokeStyle = color; g.lineWidth = wide; g.beginPath(); g.arc(c, y, r, 0, TAU); g.stroke(); };
  g.fillStyle = stops(g.createLinearGradient(20, 10, 230, 246), [[0, '#FFD98A'], [0.5, '#F0AC3E'], [1, '#BC7420']]);
  g.fillRect(0, 0, w, w);
  ring(96, c, '#8E4E0C', 7); ring(88, c + 1, 'rgba(255,240,190,.85)', 4); ring(125, c, '#5E3A0A', 5);
  g.font = '400 104px "League Gothic"'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(255,240,196,.8)'; g.fillText(price, c, c + 8);
  g.fillStyle = '#6E3606'; g.fillText(price, c, c + 5);
});
export const coinSide = () => sheet(512, 32, (g, w, h) => {
  for (let x = 0; x < w; x += 8) {
    const l = 0.5 + 0.5 * Math.cos((x / w) * TAU + 0.9);
    g.fillStyle = `rgb(${Math.round(122 + 133 * l)},${Math.round(66 + 122 * l)},${Math.round(12 + 72 * l)})`; g.fillRect(x, 0, 8, h);
    g.fillStyle = 'rgba(56,30,2,.45)'; g.fillRect(x, 0, 3, h);
  }
  g.fillStyle = 'rgba(255,236,170,.7)'; g.fillRect(0, 0, w, 5); g.fillStyle = 'rgba(40,20,0,.75)'; g.fillRect(0, h - 6, w, 6);
});

// ---- a wooden tag. First the small official mark on its white plate
export async function markOn(ctx, id) {
  const m = world(id).marks, t = await ctx.textures.markPlate({ url: m.icon, name: id, plate: m.plate, clear: m.clear }), c = t.image;
  t.dispose();
  return c;
}
// what the tag says: its mark, one big price, the plan's name under it, and maybe the steps below and above.
// plain: on a phone it holds the mark and the price only
const RED = '#A02A18', INK = '#2C1406', BROWN = '#3A1E0C', CX = 337;
export function tagFace(wood, { mark, big, name = '', low = '', high = '' }, plain) {
  const more = low && !plain ? 160 : 0;                              // the board grows longer to hold a third line
  return sheet(674, 908 + more, (g, w, h) => {
    const k = wood.width / w;
    g.imageSmoothingQuality = 'high';
    if (more) {
      g.drawImage(wood, 0, 0, wood.width, 600 * k, 0, 0, w, 600);
      g.drawImage(wood, 0, 600 * k, wood.width, 230 * k, 0, 599.5, w, 230.5 + more);
      g.drawImage(wood, 0, 830 * k, wood.width, wood.height - 830 * k, 0, 829.5 + more, w, 78.5);
    } else g.drawImage(wood, 0, 0, w, h);
    const line = (t, font, y, color, x = CX, wide = 560) => {
      g.font = font;
      const fit = Math.min(1, wide / g.measureText(t).width);
      g.save(); g.translate(x, y); g.scale(fit, 1); g.textAlign = 'center';
      g.fillStyle = 'rgba(255,232,180,.55)'; g.fillText(t, 0, 3); g.fillStyle = color; g.fillText(t, 0, 0);
      g.restore();
    };
    const plate = (s, y) => {
      if (!mark) return;
      g.save(); g.shadowColor = 'rgba(60,24,4,.5)'; g.shadowBlur = 10; g.shadowOffsetY = 5; g.drawImage(mark, CX - s / 2, y, s, s); g.restore();
    };
    if (plain) { plate(168, 408); line(big, '400 268px "League Gothic"', 806, RED); return; }
    plate(low ? 192 : 168, 392);
    if (low) {
      line(big, '400 226px "League Gothic"', 778, RED); line(name, 'italic 400 80px "Instrument Serif"', 856, INK, CX, 500);
      g.fillStyle = 'rgba(74,36,12,.45)'; g.fillRect(70, 884, 534, 3); g.fillRect(335, 902, 3, 104);
      line(low, '400 100px "League Gothic"', 992, BROWN, 196, 220); line(high, '400 100px "League Gothic"', 992, BROWN, 476, 240);
      return;
    }
    line(big, mark ? '400 214px "League Gothic"' : '400 232px "League Gothic"', mark ? 738 : 700, RED);
    if (name) line(name, 'italic 400 88px "Instrument Serif"', mark ? 820 : 802, INK);
  });
}

// ---- a small paper lantern on the same red loop as the tags, on a cord as long as the picture is tall
export const lanternFace = (wood, img, tall) => sheet(674, tall, (g) => {
  const k = wood.width / 674;
  g.imageSmoothingQuality = 'high';
  g.fillStyle = '#A8301C'; g.fillRect(339, 250, 12, tall - 980 + 30); g.fillStyle = 'rgba(255,170,130,.5)'; g.fillRect(341, 250, 3, tall - 980 + 30);
  g.drawImage(wood, 0, 0, wood.width, 274 * k, 0, 0, 674, 274); g.drawImage(img, 45, tall - 740, 600, (600 * img.height) / img.width);
});

// ---- a tea tin of another color: its green paper takes the color, its gold rings stay
function tinFace(img, rgb) {
  return sheet(566, 620, (g, w, h) => {
    g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      const l = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2], s = Math.min(1.12, Math.pow(l / 158, 0.86));
      const paper = clamp01((0.13 - (p[i] - p[i + 1]) / Math.max(24, p[i])) / 0.07) * clamp01((212 - l) / 24);
      for (let k = 0; k < 3; k++) p[i + k] = lerp(p[i + k], Math.min(255, rgb[k] * s), paper);
    }
    g.putImageData(d, 0, 0);
  });
}
// the tin in three pieces, so it can open: its dark inside with the rim behind, the body, and the lid
export function tinParts(img, rgb) {
  const whole = tinFace(img, rgb), w = whole.width, h = whole.height, cx = 282, cy = 172;
  const mouth = (g, d = 0) => {
    g.beginPath(); g.moveTo(cx - 238 - d, -4); g.lineTo(cx + 238 + d, -4); g.lineTo(cx + 238 + d, cy);
    g.ellipse(cx, cy, 238 + d, 63 + d, 0, 0, Math.PI); g.closePath();
  };
  const back = sheet(w, h, (g) => {
    g.strokeStyle = '#9A6420'; g.lineWidth = 15; g.beginPath(); g.ellipse(cx, cy + 4, 238, 61, 0, Math.PI, TAU); g.stroke();
    g.strokeStyle = '#F2C770'; g.lineWidth = 4; g.beginPath(); g.ellipse(cx, cy, 238, 62, 0, Math.PI, TAU); g.stroke();
    g.fillStyle = stops(g.createRadialGradient(cx, cy + 40, 10, cx, cy + 20, 240), [[0, '#FFC868'], [0.45, '#B0601C'], [1, '#3A1606']]);
    g.beginPath(); g.ellipse(cx, cy + 3, 234, 62, 0, 0, TAU); g.fill();
  });
  const body = sheet(w, h, (g) => { g.drawImage(whole, 0, 0); g.globalCompositeOperation = 'destination-out'; mouth(g, -0.5); g.fill(); });
  const lid = sheet(w, h, (g) => { mouth(g, 1); g.clip(); g.drawImage(whole, 0, 0); });
  return [back, body, lid];
}

// ---- the dark of the room, as an ink mask: a wide round fall with no edge to find
export const gloom = () => sheet(256, 256, (g, w) => {
  const s = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  for (let k = 0; k <= 16; k++) { const v = Math.round(255 * (1 - smooth(k / 16))); s.addColorStop(k / 16, `rgb(${v},${v},${v})`); }
  g.fillStyle = s; g.fillRect(0, 0, w, w);
});
