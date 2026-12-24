// What the workshop draws by hand, once each, on a canvas: the wood of the bench, the front of a drawer, paper labels, the
// pages of the notebook, the cards and the notes. Every …Art is a drawing (g, w, h) to hand to sheet().
import { blurred } from '../../scene/textures.js';

export const sheet = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
};
// the same numbers in the same order every time
const rand = (seed) => {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
};
// the flecks of handmade paper
export const grain = (g, w, h, seed, n = 900) => {
  const r = rand(seed);
  for (let i = 0; i < n; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(60,30,10,.06)';
    g.fillRect(r() * w, r() * h, 2 + r() * 12, 1 + r() * 1.6);
  }
};
const shadow = (g, colour, blur, y) => { g.shadowColor = colour; g.shadowBlur = blur; g.shadowOffsetY = y; };
const noShadow = (g) => { g.shadowColor = 'transparent'; };

// ---- wood
export function woodArt(g, w, h, seed = 77, base = '#8C5A3A') {
  const r = rand(seed);
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  // broad bands, dark and light
  for (let i = 0; i < 26; i++) {
    const y = r() * h, t = 14 + r() * 60;
    const gr = g.createLinearGradient(0, y - t, 0, y + t), c = r() < 0.55 ? '58,28,12' : '205,140,92';
    gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(0.5, `rgba(${c},${0.08 + r() * 0.14})`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.fillRect(0, y - t, w, t * 2);
  }
  // the lines of the grain
  const lines = Math.round(h * 0.62);
  for (let i = 0; i < lines; i++) {
    const y = r() * h, a = 0.05 + r() * 0.17, x = r() * w * 1.2 - w * 0.2, l = w * (0.12 + r() * 0.6);
    g.strokeStyle = r() < 0.66 ? `rgba(44,20,8,${a})` : `rgba(226,166,112,${a * 0.8})`; g.lineWidth = 0.7 + r() * r() * 3.4;
    g.beginPath(); g.moveTo(x, y);
    g.bezierCurveTo(x + l * 0.3, y + (r() - 0.5) * 12, x + l * 0.7, y + (r() - 0.5) * 12, x + l, y + (r() - 0.5) * 7);
    g.stroke();
  }
  // and its pores
  for (let i = 0; i < (w * h) / 900; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,214,170,.05)' : 'rgba(30,10,0,.07)';
    g.fillRect(r() * w, r() * h, 2 + r() * 14, 1 + r() * 1.6);
  }
}
const brassFill = (g, y0, y1) => {
  const brass = g.createLinearGradient(0, y0, 0, y1);
  brass.addColorStop(0, '#F4D483'); brass.addColorStop(0.45, '#D2A045'); brass.addColorStop(1, '#9A6C22');
  return brass;
};
// a drawer's front: a panel with a gold line let into it, and a paper label in a brass holder
export function frontArt(name, where, seed) {
  return (g, w, h) => {
    woodArt(g, w, h, seed, '#9A6440');
    // light on its upper and left edge, shade on the others
    const edge = (x, y, ww, hh, c) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); };
    edge(0, 0, w, 7, 'rgba(255,214,160,.42)'); edge(0, 0, 6, h, 'rgba(255,214,160,.2)');
    edge(0, h - 12, w, 12, 'rgba(30,12,2,.42)'); edge(w - 7, 0, 7, h, 'rgba(30,12,2,.34)');
    g.strokeStyle = 'rgba(40,18,6,.6)'; g.lineWidth = 9; g.strokeRect(34, 32, w - 68, h - 66);
    g.strokeStyle = '#D9A548'; g.lineWidth = 4.5; g.strokeRect(34, 32, w - 68, h - 66);
    // the holder and its two screws
    const bw = 812, bh = 306, x = (w - bw) / 2, y = 34;
    shadow(g, 'rgba(20,8,0,.6)', 16, 8);
    g.fillStyle = brassFill(g, y, y + bh); g.beginPath(); g.roundRect(x, y, bw, bh, 18); g.fill(); noShadow(g);
    for (const sx of [x + 17, x + bw - 17]) {
      g.fillStyle = '#7A5318'; g.beginPath(); g.arc(sx, y + bh / 2, 7, 0, 7); g.fill();
      g.fillStyle = '#F7DD9A'; g.beginPath(); g.arc(sx - 1.5, y + bh / 2 - 2, 4, 0, 7); g.fill();
    }
    // the paper in it
    g.fillStyle = 'rgba(40,18,4,.65)'; g.fillRect(x + 33, y + 14, bw - 66, bh - 28);
    g.fillStyle = '#FBF2DE'; g.fillRect(x + 36, y + 19, bw - 72, bh - 36);
    const sh = g.createLinearGradient(0, y + 19, 0, y + 60);
    sh.addColorStop(0, 'rgba(60,30,8,.28)'); sh.addColorStop(1, 'rgba(60,30,8,0)');
    g.fillStyle = sh; g.fillRect(x + 36, y + 19, bw - 72, 40);
    g.textAlign = 'center';
    g.fillStyle = '#1B1713'; g.font = '400 150px "Instrument Serif"'; g.fillText(name, w / 2, y + 142, bw - 96);
    g.fillStyle = '#9A4522'; g.font = 'italic 400 118px "Instrument Serif"'; g.fillText(where, w / 2, y + 258, bw - 96);
  };
}
// a small paper label in a brass holder
export const plateArt = (name) => (g, w, h) => {
  shadow(g, 'rgba(20,8,0,.6)', 10, 5);
  g.fillStyle = brassFill(g, 0, h); g.beginPath(); g.roundRect(12, 8, w - 24, h - 24, 14); g.fill(); noShadow(g);
  g.fillStyle = 'rgba(40,18,4,.6)'; g.fillRect(24, 18, w - 48, h - 44);
  g.fillStyle = '#FBF2DE'; g.fillRect(27, 22, w - 54, h - 50);
  g.textAlign = 'center'; g.fillStyle = '#1B1713'; g.font = '400 92px "Instrument Serif"'; g.fillText(name, w / 2, 97, w - 76);
};

// ---- the light on the bench, and the floor of a phone
export const fadeArt = (g, w, h) => {
  const k = g.createLinearGradient(0, 0, 0, h);
  k.addColorStop(0, '#fff'); k.addColorStop(1, '#000');
  g.fillStyle = k; g.fillRect(0, 0, w, h);
};
// the sun through the window's bars, falling to the right
export const sunArt = (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  blurred(g, 7, '#fff', () => {
    for (const [x, ww] of [[70, 92], [196, 78], [312, 86], [560, 60], [700, 110]]) {
      g.globalAlpha = x > 500 ? 0.45 : 0.9;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + ww, 0); g.lineTo(x + ww + 130, h); g.lineTo(x + 130, h); g.fill();
    }
  });
};
export const weaveArt = (g, w, h) => { g.fillStyle = '#DCC08A'; g.fillRect(0, 0, w, h); grain(g, w, h, 9, 700); };
// a petal of the cherry outside the window
export const petalArt = (g, w, h) => {
  const c = g.createLinearGradient(0, h, 0, 0);
  c.addColorStop(0, '#E58FA0'); c.addColorStop(0.55, '#F6BFC6'); c.addColorStop(1, '#FBDDDD');
  g.fillStyle = c; g.beginPath(); g.moveTo(w / 2, h - 4);
  g.bezierCurveTo(-6, h * 0.62, w * 0.14, 4, w * 0.42, 6); g.lineTo(w / 2, h * 0.16); g.lineTo(w * 0.58, 6);
  g.bezierCurveTo(w * 0.86, 4, w + 6, h * 0.62, w / 2, h - 4); g.fill();
};

// ---- paper things
// a page of the notebook with a line of what is in it
export const pageArt = (text) => (g, w, h) => {
  const p = g.createLinearGradient(0, 0, w, 0);
  p.addColorStop(0, '#E4CDA4'); p.addColorStop(0.16, '#F6E7C9'); p.addColorStop(1, '#F8EBD0');
  g.fillStyle = p; g.fillRect(0, 0, w, h); grain(g, w, h, 5);
  g.strokeStyle = 'rgba(120,86,48,.4)'; g.lineWidth = 3;
  for (let y = 96; y < h - 40; y += 66) { g.beginPath(); g.moveTo(42, y); g.lineTo(w - 34, y); g.stroke(); }
  if (!text) return;
  g.font = 'italic 400 92px "Instrument Serif"'; g.fillStyle = '#2A1D12'; g.textAlign = 'left';
  const lines = [''];
  for (const word of text.split(' ')) {
    const next = `${lines.at(-1)} ${word}`.trim();
    if (g.measureText(next).width > w - 84) lines.push(word); else lines[lines.length - 1] = next;
  }
  let y = 162;
  for (const l of lines) { g.fillText(l, 44, y); y += 92; }
  // underlined by hand
  g.strokeStyle = '#C8452E'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(46, y - 58);
  g.bezierCurveTo(120, y - 70, 180, y - 44, 46 + g.measureText(lines.at(-1)).width, y - 60); g.stroke();
};
// a card from the box: what is being built, on its plan
export const cardArt = (tab) => (g, w, h) => {
  shadow(g, 'rgba(40,18,4,.45)', 14, 7);
  g.fillStyle = tab; g.beginPath(); g.roundRect(w * 0.58, 12, w * 0.28, 60, 12); g.fill();
  g.fillStyle = '#F4E6C8'; g.beginPath(); g.roundRect(16, 44, w - 32, h - 66, 16); g.fill(); noShadow(g);
  g.save(); g.beginPath(); g.roundRect(16, 44, w - 32, h - 66, 16); g.clip(); grain(g, w, h, 21);
  g.strokeStyle = 'rgba(92,147,196,.28)'; g.lineWidth = 2;
  for (let x = 16; x < w; x += 32) { g.beginPath(); g.moveTo(x, 44); g.lineTo(x, h); g.stroke(); }
  for (let y = 60; y < h; y += 32) { g.beginPath(); g.moveTo(16, y); g.lineTo(w, y); g.stroke(); }
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.roundRect(17, 45, w - 34, h - 68, 15); g.stroke();
};

// a skill: a coloured card with its sign, as on the ring
export const SKILLS = [['#C8452E', 'leaf'], ['#E9B034', 'cup'], ['#3E7D53', 'star']];
const SIGNS = {
  star(g, cx, cy) {
    const pt = (k, r) => [cx + r * Math.sin((k * Math.PI) / 5), cy - r * Math.cos((k * Math.PI) / 5)];
    g.beginPath(); for (let k = 0; k < 10; k++) g.lineTo(...pt(k, k % 2 ? 38 : 92)); g.closePath(); g.fill(); noShadow(g);
    for (let k = 0; k < 10; k++) {      // folded: every second face lies in the shade
      g.fillStyle = k % 2 ? 'rgba(150,110,60,.2)' : 'rgba(255,255,255,.35)';
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(...pt(k, k % 2 ? 38 : 92)); g.lineTo(...pt(k + 1, (k + 1) % 2 ? 38 : 92)); g.fill();
    }
  },
  cup(g, cx, cy) {
    g.beginPath(); g.moveTo(cx - 70, cy - 46); g.lineTo(cx + 52, cy - 46);
    g.bezierCurveTo(cx + 50, cy + 40, cx + 10, cy + 56, cx - 10, cy + 56);
    g.bezierCurveTo(cx - 40, cy + 56, cx - 70, cy + 30, cx - 70, cy - 46); g.fill();
    g.beginPath(); g.roundRect(cx - 84, cy + 62, 150, 15, 8); g.fill();
    g.strokeStyle = '#F8ECD2'; g.lineWidth = 13; g.beginPath(); g.arc(cx + 56, cy - 8, 25, -1.5, 1.7); g.stroke();
  },
  leaf(g, cx, cy) {
    for (const [a, l] of [[-0.62, 74], [0.62, 74], [0, 100]]) {
      g.save(); g.translate(cx, cy + 44); g.rotate(a); g.beginPath(); g.moveTo(0, 0);
      g.bezierCurveTo(-36, -l * 0.4, -26, -l * 0.8, 0, -l - 22); g.bezierCurveTo(26, -l * 0.8, 36, -l * 0.4, 0, 0); g.fill(); g.restore();
    }
    g.strokeStyle = '#F8ECD2'; g.lineWidth = 9; g.beginPath(); g.moveTo(cx, cy + 40); g.lineTo(cx, cy + 92); g.stroke();
  },
};
export const skillArt = ([color, sign]) => (g, w, h) => {
  const box = () => { g.beginPath(); g.roundRect(14, 12, w - 28, h - 30, 34); };
  shadow(g, 'rgba(30,14,4,.5)', 14, 7); g.fillStyle = color; box(); g.fill(); noShadow(g);
  g.save(); box(); g.clip(); grain(g, w, h, 31, 700); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.26)'; g.lineWidth = 4; box(); g.stroke();
  g.fillStyle = 'rgba(30,14,4,.55)'; g.beginPath(); g.arc(w / 2, h - 54, 13, 0, 7); g.fill();
  shadow(g, 'rgba(20,10,0,.45)', 8, 5); g.fillStyle = '#F8ECD2'; SIGNS[sign](g, w / 2, h * 0.42);
  noShadow(g);
};
// a note for the board: lines of writing, or a tick
export const noteArt = (color, kind) => (g, w, h) => {
  shadow(g, 'rgba(40,18,4,.5)', 12, 8);
  g.fillStyle = color; g.beginPath(); g.moveTo(14, 14); g.lineTo(w - 16, 18); g.lineTo(w - 12, h - 26);
  g.quadraticCurveTo(w * 0.6, h - 14, 18, h - 20); g.closePath(); g.fill(); noShadow(g);
  g.save(); g.clip(); grain(g, w, h, 41, 500); g.restore();
  if (kind === 'tick') {
    g.strokeStyle = '#C23B28'; g.lineWidth = 26; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.moveTo(w * 0.27, h * 0.52); g.lineTo(w * 0.44, h * 0.71); g.lineTo(w * 0.75, h * 0.3); g.stroke();
  } else {
    g.strokeStyle = 'rgba(40,20,8,.62)'; g.lineWidth = 9; g.lineCap = 'round';
    const rows = kind === 'long' ? [0.3, 0.45, 0.6, 0.75] : [0.36, 0.54, 0.72];
    rows.forEach((y, k) => {
      const l = k === rows.length - 1 ? 0.5 : 0.8 - 0.07 * (k % 2);
      g.beginPath();
      for (let x = 36; x < w * l; x += 5) g[x === 36 ? 'moveTo' : 'lineTo'](x, h * y + 4 * Math.sin(x * 0.17 + k) * Math.sin(x * 0.043 + k * 3));
      g.stroke();
    });
  }
  // its brass pin
  const pin = g.createRadialGradient(w / 2 - 5, 27, 2, w / 2, 32, 17);
  pin.addColorStop(0, '#FFF0BC'); pin.addColorStop(0.4, '#DDA63F'); pin.addColorStop(1, '#8E601B');
  shadow(g, 'rgba(30,12,0,.5)', 7, 5); g.fillStyle = pin; g.beginPath(); g.arc(w / 2, 32, 16, 0, 7); g.fill(); noShadow(g);
};
// the back of a page that turns: the left page of the painted notebook, ribbon and all, so that it lands without a jump
export function pageBack(canvas, picture) {
  const g = canvas.getContext('2d'), { width: w, height: h } = canvas;
  g.save(); g.translate(w, 0); g.scale(-1, 1); g.drawImage(picture, 68, 22, 202, 352, 0, 0, w, h); g.restore();
}
// a key, cut out of the safe's own picture: only what is red or gold there stays
export function cutKey(canvas, picture) {
  const g = canvas.getContext('2d', { willReadFrequently: true });
  g.drawImage(picture, 222, 302, 72, 146, 4, 8, 72, 146);
  const d = g.getImageData(0, 0, 80, 168);
  for (let i = 0; i < d.data.length; i += 4) {
    const gold = Math.min(1, Math.max(0, (d.data[i] - d.data[i + 1] + 6) / 16));
    d.data[i + 3] = 255 * gold * (d.data[i + 3] / 255);
  }
  g.putImageData(d, 0, 0);
}
