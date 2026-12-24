// Pictures the scene of the sky lanterns draws for itself, each on a canvas: the lanterns side by side, a bank of clouds
// out of the sky, a slip of paper with one word on it, what a window lists, and the outside of the laptop's lid.
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';
import { smooth } from '../../core/clock.js';

const TAU = Math.PI * 2;

export function seeded(n) { let s = n; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function finish(c) {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4;
  return t;
}
const box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

// The four lantern pictures side by side for the shader, each standing on the foot of its square. pictures: the same four,
// lit, for a list on a screen
export function lanternPictures(images) {
  const S = 512, c = canvas(S * 4, S), g = c.getContext('2d'), edge = 16;
  const pictures = images.map((image) => {
    const q = canvas(image.width - edge * 2, image.height - edge * 2);
    q.getContext('2d').drawImage(image, -edge, -edge);
    return q;
  });
  pictures.forEach((q, k) => { const h = S * 0.94, w = (h * q.width) / q.height; g.drawImage(q, k * S + (S - w) / 2, S * 0.03, w, h); });
  const atlas = finish(c);
  for (const q of pictures) {
    const p = q.getContext('2d'), warm = p.createLinearGradient(0, 0, 0, q.height);
    warm.addColorStop(0, 'rgba(255,176,84,.42)'); warm.addColorStop(1, 'rgba(255,196,60,.72)');
    p.globalCompositeOperation = 'source-atop'; p.fillStyle = warm; p.fillRect(0, 0, q.width, q.height);
  }
  return { atlas, pictures };
}

// What a window lists: a small lantern and a line for every session it shows. It is empty until it is drawn
export const LIST = { w: 640, h: 460 };
// The terminal's picture has a green bar where the first row goes: a soft-edged piece of its own leather, from further
// down, lies over it
function cover(g, image) {
  const w = 148, h = 64, c = canvas(w, h), p = c.getContext('2d');
  p.shadowColor = '#000'; p.shadowBlur = 8; p.fillRect(8, 8, w - 16, h - 16); p.shadowColor = 'transparent';
  p.globalCompositeOperation = 'source-in';
  p.drawImage(image, image.width * 0.12, image.height * 0.48, image.width * 0.16, image.width * 0.07, 0, 0, w, h);
  p.globalCompositeOperation = 'source-atop'; p.fillStyle = 'rgba(40,16,0,.12)'; p.fillRect(0, 0, w, h);
  g.drawImage(c, 8, 6);
}
export function listPaper(ids, dark) {
  const { w, h } = LIST, c = canvas(w, h), t = finish(c), step = h / 3.05;
  const draw = (pictures, screen) => {
    const g = c.getContext('2d');
    g.clearRect(0, 0, w, h);
    if (dark && screen) cover(g, screen);
    ids.forEach((i, r) => {
      const y = step * (r + 0.52), pic = pictures[i % 3], ph = step * 0.86, pw = (ph * pic.width) / pic.height;
      g.drawImage(pic, 78 - pw / 2, y - ph / 2, pw, ph);
      g.fillStyle = dark ? '#6FBF5A' : '#B98A4E'; box(g, 160, y - 26, [330, 250, 380][r], 20, 10); g.fill();
      g.fillStyle = dark ? '#4B6B45' : '#DCC08C'; box(g, 160, y + 12, [230, 340, 200][r], 14, 7); g.fill();
    });
    t.needsUpdate = true;
  };
  return { t, draw };
}

// The outside of the laptop's lid: the same wood, a paper inlay and a round seal
export function lidPaper() {
  const c = canvas(768, 512), g = c.getContext('2d');
  g.fillStyle = '#D98F35'; box(g, 4, 4, 760, 504, 46); g.fill(); g.strokeStyle = '#F3BC6A'; g.lineWidth = 7; g.stroke();
  g.fillStyle = '#E8AC55'; box(g, 34, 34, 700, 444, 30); g.fill(); g.strokeStyle = 'rgba(120,64,12,.35)'; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#F7E7C4'; g.beginPath(); g.arc(384, 256, 62, 0, TAU); g.fill(); g.strokeStyle = 'rgba(120,64,12,.4)'; g.lineWidth = 5; g.stroke();
  return finish(c);
}

// A bank of clouds cut out of the sky picture, joined to its own mirror. x0 to x1, y0 to y1: where it is, in shares of the
// picture. Its foot fades out from fade0 to fade1. before: the mirror goes on its left
export function cloudPaper(image, x0, x1, y0, y1, fade0, fade1, before) {
  const W = Math.round((x1 - x0) * image.width), H = Math.round((y1 - y0) * image.height), half = canvas(W, H);
  const h = half.getContext('2d', { willReadFrequently: true });
  h.drawImage(image, -Math.round(x0 * image.width), -Math.round(y0 * image.height), image.width, image.height);
  const px = h.getImageData(0, 0, W, H), d = px.data;
  for (let x = 0; x < W; x++) {      // the night is blue, a cloud is not: from its gold edge down it is all cloud
    let cloud = 0;
    for (let y = 0; y < H; y++) {
      const i = (y * W + x) * 4;
      cloud = Math.max(cloud, smooth((d[i] - d[i + 2] + 36) / 22));
      d[i + 3] = 255 * cloud * (1 - smooth((y0 + (y / H) * (y1 - y0) - fade0) / (fade1 - fade0)));
    }
  }
  h.putImageData(px, 0, 0);
  const c = canvas(W * 2, H), g = c.getContext('2d');
  g.drawImage(half, before ? W : 0, 0); g.translate(before ? W : W * 2, 0); g.scale(-1, 1); g.drawImage(half, 0, 0);
  return finish(c);
}

// A slip of paper with one word on it and a hole to tie it by
export function slipPaper(word, colour) {
  const W = 640, H = 320, c = canvas(W, H), g = c.getContext('2d'), rnd = seeded(word.length * 77 + 5);
  g.shadowColor = 'rgba(4,8,24,.5)'; g.shadowBlur = 16; g.shadowOffsetY = 8; g.fillStyle = colour; box(g, 18, 14, W - 36, H - 40, 12); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.stroke();
  g.strokeStyle = 'rgba(120,70,20,.4)'; g.lineWidth = 3; g.strokeRect(36, 32, W - 72, H - 76);
  g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(110,70,30,.06)'; g.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 26, 1.5); }
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(70,34,10,.55)'; g.beginPath(); g.arc(W / 2, 46, 11, 0, TAU); g.fill();
  g.fillStyle = '#1B1713'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = '400 142px "Instrument Serif"';
  const k = Math.min(1, (W - 110) / g.measureText(word).width);
  g.font = `400 ${142 * k}px "Instrument Serif"`; g.fillText(word, W / 2, 206);
  return finish(c);
}
