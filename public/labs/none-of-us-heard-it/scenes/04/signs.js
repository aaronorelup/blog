// The words. Every shop has its own letters; a piece of a line is one sign. All pieces are painted once, while loading, onto two pictures: red = the letter, green = its glow
import { SIGNS, REST } from './play.js';
export const FACES = [['Caprasimo', 84, [1, .80, .42]], ['Righteous', 84, [1, .46, .34]], ['ArchivoBlack', 74, [1, .87, .62]], ['Abril', 86, [.62, .92, .78]], ['Oleo', 94, [1, .62, .30]], ['Righteous', 84, [.60, .82, 1]]];
const PX = 1, PAD = 46, ROW = 170;
export async function makeLetters({ THREE, lines, breathe }) {          // three signs per frame: the scene before this one is playing
  let painted = 0;
  const pages = [], pieces = new Map(); let x = 0, y = 0, page = null, ctx = null; const undo = [];
  const newPage = () => { const c = document.createElement('canvas'); c.width = 2048; c.height = 1020; ctx = c.getContext('2d'); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 2048, 1020); ctx.globalCompositeOperation = 'lighter'; ctx.textBaseline = 'alphabetic'; page = { canvas: c }; pages.push(page); x = 0; y = 0; };
  newPage();
  const piece = (words, col) => {
    const key = col + '|' + words.join(' '); if (pieces.has(key)) return pieces.get(key);
    const [face, px] = FACES[col]; ctx.font = `${px}px ${face}`; const gap = ctx.measureText(' ').width, ws = words.map((w) => ctx.measureText(w).width), wide = ws.reduce((a, b) => a + b, 0) + gap * (words.length - 1), w = Math.ceil(wide + 2 * PAD);
    if (x + w > 2048) { x = 0; y += ROW; } if (y + ROW > 1020) { newPage(); ctx.font = `${px}px ${face}`; }
    let tx = x + PAD; const base = y + ROW * .64, ends = [];
    words.forEach((t, i) => {
      ctx.shadowColor = 'rgb(0,255,0)'; ctx.shadowOffsetX = 4000; ctx.fillStyle = '#0f0'; for (const [b, a] of [[34, .75], [12, .5]]) { ctx.shadowBlur = b; ctx.shadowColor = `rgba(0,255,0,${a})`; ctx.fillText(t, tx - 4000, base); }
      ctx.shadowColor = 'transparent'; ctx.shadowOffsetX = 0; ctx.fillStyle = '#f00'; ctx.fillText(t, tx, base); tx += ws[i] + gap; ends.push((tx - gap / 2 - x) / w);
    });
    ends[ends.length - 1] = 2;                                  // the last word also lights what is right of it
    const p = { page: pages.length - 1, x, y, w, h: ROW, ends, cap: px * .7, base: .64, wide }; x += w; pieces.set(key, p); return p;
  };
  const all = []; for (const [i, l] of lines.entries()) { const S = SIGNS[i]; if (!S) { all.push(null); continue; } let n = 0; const chunks = []; for (const [j, k] of S[0].entries()) { const words = l.words.slice(n, n + k); n += k; chunks.push({ words, piece: piece(words.map((w) => w[2]), Math.min(5, S[1] + j)), face: Math.min(5, S[1] + j) }); if (++painted % 3 === 0) await breathe(); } all.push({ line: l, i, col: S[1], row: S[2] ?? 0, chunks }); }
  const rest = []; for (const [col, row, words, at] of REST) { rest.push({ col, row, at, piece: piece([words], col), face: col }); if (++painted % 3 === 0) await breathe(); }
  for (const p of pages) { p.texture = new THREE.CanvasTexture(p.canvas); p.texture.colorSpace = THREE.NoColorSpace; p.texture.anisotropy = 4; undo.push(() => p.texture.dispose()); }
  return { all, rest, pages, end: () => undo.forEach((f) => f()) };
}
