// What the strips are made of and what is written on them: a blank sheet of each maker's washi with gold leaf, the name
// down its length, an ink drawing, the maker's seal at its foot, and on the back what the thing is.
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';
import { world } from '../../worlds/index.js';
import { drawing } from './drawings.js';
import { HOLE, TALL } from './shaders.js';

// The paper of each maker (the five colours of Tanabata, near each company's own): dyed from, dyed to, ink, second ink
export const WASHI = {
  anthropic: ['#EE9A72', '#D9714C', '#2A140C', '#FFF2DC'],
  openai: ['#FFFDF6', '#EFE8D6', '#17130F', '#C24A2C'],
  google: ['#FBD768', '#EDB437', '#2B1C07', '#B4432A'],
  meta: ['#3E70B4', '#234C8B', '#FDF4DF', '#FFD27A'],
  xai: ['#37322E', '#1D1A18', '#FBF1DC', '#F2B45A'],
};
const HAND = '"League Gothic"', SERIF = '"Instrument Serif"', ROUND = 7;

export const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

//   paper.ready         a promise: the seals are here, so strips can be written
//   paper.face(p, back) the front or the back of strip p ({ co, name, day, line }) as a texture. Its owner disposes it
//   paper.done()        everything is written: the blank sheets can go
export function createPaper(ctx, rnd) {
  const W = ctx.quality.small ? 256 : 320, H = Math.round(W * TALL);
  const blanks = new Map(), seals = new Map();
  const seal = { r: W * 0.22, y: H - W * 0.31 };

  // the long fibres of the paper, and its grain
  function fibres(g, co, dark) {
    const [low, more] = dark ? [0.05, 0.08] : co === 'anthropic' ? [0.07, 0.1] : [0.13, 0.16];
    g.lineCap = 'round';
    for (let i = 0; i < 230; i++) {
      const x = rnd() * W, y = rnd() * H, a = rnd() * 6.28, l = (0.05 + 0.2 * rnd()) * W, b = a + (rnd() - 0.5) * 1.6;
      g.strokeStyle = rnd() < 0.62 ? `rgba(255,250,235,${low + rnd() * more})` : `rgba(60,30,10,${0.03 + rnd() * 0.06})`;
      g.lineWidth = (0.6 + rnd() * 1.5) * (W / 320);
      const x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x1, y1, x1 + Math.cos(b) * l, y1 + Math.sin(b) * l); g.stroke();
    }
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = rnd() < 0.5 ? 'rgba(255,248,230,.09)' : 'rgba(40,20,5,.05)';
      g.fillRect(rnd() * W, rnd() * H, 1.6, 1.6);
    }
  }
  // gold leaf, scattered at the head and the foot
  function leaf() {
    const flakes = [];
    for (let i = 0; i < 46; i++) {
      const foot = rnd() < 0.66, v = rnd() * rnd(), x = rnd() * W, y = foot ? H * (1 - 0.24 * v) - 4 : W * 0.2 * v + 4;
      const s = (0.008 + 0.034 * rnd() * rnd()) * W, a = rnd() * 3.14, thin = rnd() < 0.3 ? 0.25 : 0.8;
      flakes.push([x, y, a, s, thin]);
    }
    return flakes;
  }
  function flake(g, [x, y, a, s, thin]) {
    g.save(); g.translate(x, y); g.rotate(a);
    g.beginPath(); g.moveTo(-s, -s * thin); g.lineTo(s * 0.9, -s * thin * 0.8); g.lineTo(s, s * thin); g.lineTo(-s * 0.7, s * thin * 0.9); g.closePath();
    g.fill(); g.restore();
  }
  // a blank sheet of a maker's washi. The back one has its flakes elsewhere
  function washi(co, back) {
    const key = co + back;
    if (blanks.has(key)) return blanks.get(key);
    const [c, g] = sheet(W, H), [from, to] = WASHI[co], dark = co === 'meta' || co === 'xai';
    const dye = g.createLinearGradient(0, 0, W * 0.25, H);
    dye.addColorStop(0, to); dye.addColorStop(0.2, from); dye.addColorStop(0.62, from); dye.addColorStop(1, to);
    g.fillStyle = dye; g.fillRect(0, 0, W, H);
    fibres(g, co, dark);
    const flakes = leaf();
    g.fillStyle = '#D9A03A'; for (const f of flakes) flake(g, f);
    // the cut edge, a shade lighter, and the paper ring round the hole
    g.strokeStyle = dark ? 'rgba(255,244,220,.2)' : 'rgba(255,252,240,.55)'; g.lineWidth = W * 0.018; g.strokeRect(0, 0, W, H);
    g.strokeStyle = dark ? 'rgba(255,244,220,.28)' : 'rgba(255,252,240,.8)'; g.lineWidth = W * 0.022;
    g.beginPath(); g.arc(W / 2, HOLE[0] * W, (HOLE[1] + 0.012) * W, 0, ROUND); g.stroke();
    const blank = { c, flakes };
    blanks.set(key, blank);
    return blank;
  }

  // ---- the front: the day, the name (a word a line, each as wide as the strip lets it be), the drawing
  // short words between two others are written small, a number alone large
  const SIZE = { word: 0.62, number: 0.86, small: 0.2 };
  const kind = (t) => (/^[\d.]+$/.test(t) ? 'number' : /^(to|on)$/.test(t) ? 'small' : 'word');
  function measured(g, t) {
    const is = kind(t), f = is === 'small' ? `italic 400 %px ${SERIF}` : `400 %px ${HAND}`;
    g.font = f.replace('%', '100');
    const px = Math.min((W * 0.78 * 100) / g.measureText(t).width, W * SIZE[is]), font = f.replace('%', px);
    g.font = font; const m = g.measureText(t);
    return { t, is, font, up: m.actualBoundingBoxAscent, down: Math.min(m.actualBoundingBoxDescent, W * 0.1) };
  }
  function front(g, p, ink, second) {
    g.fillStyle = ink; g.globalAlpha = 0.86; g.font = `italic 400 ${W * 0.18}px ${SERIF}`; g.fillText(p.day, W / 2, W * 0.385); g.globalAlpha = 1;
    const list = p.name.split(' ').map((t) => measured(g, t)), short = list.length < 2, art = drawing(p.name);
    const gap = W * 0.085, room = H - W * 0.46 - W * 0.6, size = art ? W * (short ? 0.82 : 0.6) : 0, air = art ? W * (short ? 0.22 : 0.15) : 0;
    const total = list.reduce((a, w) => a + w.up + w.down, 0) + gap * (list.length - 1) + size * 1.16 + air, fit = Math.min(1, room / total);
    g.save(); g.translate(W / 2, W * 0.46 + (room - total * fit) * 0.46); g.scale(fit, fit);
    let y = 0;
    for (const w of list) { y += w.up; g.font = w.font; g.fillStyle = w.is === 'number' ? second : ink; g.fillText(w.t, 0, y); y += w.down + gap; }
    if (art) {
      g.translate(0, y - gap + air + size * 0.58); g.scale(size / 100, size / 100);
      g.strokeStyle = ink; g.lineWidth = short ? 3.6 : 4.8; g.lineCap = g.lineJoin = 'round';
      art(g, ink, second);
    }
    g.restore();
  }

  // ---- the back: the name again, and what it is, as large as it goes, in lines of about the same length
  function wrap(g, words, max) {
    const lines = [[]];
    for (const word of words) { const l = lines.at(-1); if (l.length && g.measureText([...l, word].join(' ')).width > max) lines.push([word]); else l.push(word); }
    return lines.map((l) => l.join(' '));
  }
  function back(g, p, ink, second) {
    g.fillStyle = second; g.font = `400 ${W * 0.2}px ${HAND}`;
    const k = Math.min(1, (W * 0.82) / g.measureText(p.name).width); g.font = `400 ${W * 0.2 * k}px ${HAND}`; g.fillText(p.name, W / 2, W * 0.44);
    g.fillRect(W * 0.42, W * 0.52, W * 0.16, Math.max(1.5, W * 0.01));
    const words = p.line.split(' '), room = H - W * 0.55 - W * 0.62, over = (list, max) => list.some((l) => g.measureText(l).width > max);
    let size = W * 0.212, lines;
    for (;;) {
      g.font = `italic 400 ${size}px ${SERIF}`; lines = wrap(g, words, W * 0.86);
      if ((lines.length * size * 1.08 <= room && !over(lines, W * 0.87)) || size < W * 0.12) break;
      size *= 0.96;
    }
    for (let max = W * 0.84; max > W * 0.3; max -= W * 0.02) {
      const next = wrap(g, words, max);
      if (next.length > lines.length || over(next, max)) break;
      lines = next;
    }
    const lead = size * 1.08;
    let y = W * 0.62 + (room - lines.length * lead) * 0.42 + size * 0.84;
    g.fillStyle = g.strokeStyle = ink; g.lineWidth = W * 0.0055; g.lineJoin = 'round';
    for (const l of lines) { g.fillText(l, W / 2, y); g.strokeText(l, W / 2, y); y += lead; }
  }

  // ---- the seal: the maker's own mark on a plain round of white paper (the whole plate, so the mark keeps its clear space)
  async function fetchSeal(co) {
    const { marks } = world(co);
    return marks.lid ? (await ctx.textures.markPlate({ url: marks.lid, name: '', plate: 'white', clear: marks.clear })).image : null;
  }
  function stamp(g, image) {
    const { r, y } = seal, z = r * 2.12;
    g.save(); g.shadowColor = 'rgba(50,25,5,.35)'; g.shadowBlur = W * 0.02; g.shadowOffsetY = W * 0.008;
    g.fillStyle = '#fff'; g.beginPath(); g.arc(W / 2, y, r, 0, ROUND); g.fill(); g.restore();
    g.save(); g.beginPath(); g.arc(W / 2, y, r * 0.985, 0, ROUND); g.clip(); g.drawImage(image, W / 2 - z / 2, y - z / 2, z, z); g.restore();
  }

  const aniso = Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy());
  return {
    ready: Promise.all(Object.keys(WASHI).map(async (co) => seals.set(co, await fetchSeal(co).catch(() => null)))),
    face(p, isBack) {
      const { c: blank, flakes } = washi(p.co, isBack), [c, g] = sheet(W, H), [, , ink, second] = WASHI[p.co];
      g.drawImage(blank, 0, 0);
      g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      (isBack ? back : front)(g, p, ink, second);
      if (seals.get(p.co)) stamp(g, seals.get(p.co));
      // the flakes are half see-through in the picture: that is how the light finds the gold
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.5)';
      for (const f of flakes) if (Math.hypot(f[0] - W / 2, f[1] - seal.y) > seal.r + f[3]) flake(g, f);
      const t = new CanvasTexture(c);
      t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
      return t;
    },
    done() { blanks.clear(); },
  };
}
