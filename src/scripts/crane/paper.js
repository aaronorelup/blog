// The sheet a post is folded from, as three canvases: front (every word of the post, set as small as it takes, with
// the corners already coloured for what they become: beak and red crown top left, a wingtip on each side of it), back
// (the topic's pattern) and creases (where the folds fall). postWords(root) reads the post on screen.
import { paperOf } from '../../data/cranes.js';
import { CREASES } from './fold-data.js';
import { seeded } from './math.js';
import { fill } from './patterns.js';

const WASHI = '#f1e6d0', INK = '#2b2730', CROWN = '#c03a26', BEAK = '#756a4c';
const SERIF = 'Georgia, "Times New Roman", serif', DISPLAY = '"Zen Maru Gothic", sans-serif';

// Every word a reader reads, block by block: code, captions and folded text too, the players and charts left out.
const BLOCK = 'p, li, h2, h3, h4, h5, dt, dd, td, th, pre, figcaption, summary, blockquote';
const NOT = '[data-pagefind-ignore], [aria-hidden="true"], script, style, template, svg, button';
export function postWords(root) {
  const prose = root.querySelector('.pc-prose'), blocks = new Map();
  if (!prose) return [];
  const walk = document.createTreeWalker(prose, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const { parentElement: el, data } = walk.currentNode;
    if (el.closest(NOT)) continue;
    const block = el.closest(BLOCK) ?? prose;
    blocks.set(block, (blocks.get(block) ?? '') + data);
  }
  return [...blocks.values()].map((text) => text.replace(/\s+/g, ' ').trim()).filter(Boolean);
}

// The sheet is made in short turns, so a reader near the end of a post can still tap.
const breathe = () => new Promise((r) => { setTimeout(r); });

const sheet = (S) => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };

// Fibres and flecks, so the paper is paper at any size.
function washi(c, S, rnd, tint) {
  c.fillStyle = tint; c.fillRect(0, 0, S, S);
  c.lineCap = 'round';
  for (let i = 0; i < 420; i++) {
    const x = rnd() * S, y = rnd() * S, a = rnd() * 6.3, l = (0.01 + rnd() * 0.05) * S;
    c.strokeStyle = rnd() < 0.55 ? 'rgba(255,252,240,.5)' : 'rgba(150,120,80,.13)';
    c.lineWidth = (0.0006 + rnd() * 0.0012) * S;
    c.beginPath(); c.moveTo(x, y);
    c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (rnd() - 0.5) * l * 0.4, y + Math.sin(a) * l * 0.5 + (rnd() - 0.5) * l * 0.4, x + Math.cos(a) * l, y + Math.sin(a) * l);
    c.stroke();
  }
}

// Words set in justified lines at one size, from y down to `bottom`; span(y) is the room a line has there, so the text
// follows the coloured corners; em(word) is its width at 1 px. Null when they don't all fit.
function setLines(em, words, size, y, bottom, span) {
  const w = (s) => em(s) * size, lead = size * 1.42, space = w(' '), lines = [];
  for (let i = 0; i < words.length; y += lead) {
    if (y + lead > bottom) return null;
    const [x1, x2] = span(y, y + lead), line = [];
    let len = -space;
    while (i < words.length && len + space + w(words[i]) <= x2 - x1) { len += space + w(words[i]); line.push(words[i++]); }
    if (!line.length) return null;
    lines.push({ line, x: x1, y: y + 0.8 * lead, gap: i < words.length && line.length > 1 ? space + (x2 - x1 - len) / (line.length - 1) : space });
  }
  return { lines, w, size };
}

// Every word of the post: the largest size at which all of them fit, by halving. A long address breaks.
async function setAll(c, blocks, y, bottom, span, most) {
  const words = blocks.flatMap((b, i) => [...(i ? ['¶'] : []), ...b.split(' ').flatMap((word) => word.match(/.{1,40}/gu))]);
  const wide = new Map(), em = (s) => { let v = wide.get(s); if (v === undefined) wide.set(s, (v = c.measureText(s).width / 100)); return v; };
  c.font = `100px ${SERIF}`;   // each word is measured once, whatever the size
  let lo = 0.4, hi = most, best = null;
  for (let i = 0; i < 9; i++) {
    const mid = (lo + hi) / 2, got = setLines(em, words, mid, y, bottom, span);
    if (got) { best = got; lo = mid; } else hi = mid;
    await breathe();
  }
  if (!best) return;
  let drawn = 0;
  for (const { line, x, y: base, gap } of best.lines) {
    if (drawn % 1200 < line.length) await breathe();
    drawn += line.length;
    c.font = `${best.size}px ${SERIF}`;
    let at = x;
    for (const word of line) {
      c.fillStyle = word === '¶' ? 'rgba(181,72,46,.75)' : INK;
      c.fillText(word, at, base);
      at += best.w(word) + gap;
    }
  }
}

function wrap(c, text, W) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const next = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (c.measureText(next).width > W && lines.at(-1)) lines.push(word); else lines[lines.length - 1] = next;
  }
  return lines;
}

const corner = (c, S, k, x, y) => { c.beginPath(); c.moveTo(x * S, y * S); c.lineTo(x * S + (x ? -k : k) * S, y * S); c.lineTo(x * S, y * S + (y ? -k : k) * S); c.closePath(); };

export async function makeSheet({ id, title, topic, blocks }, S) {
  const paper = paperOf(topic), rnd = seeded(id), front = sheet(S), back = sheet(S), creases = sheet(S / 2);
  const c = front.getContext('2d');
  washi(c, S, rnd, WASHI);
  await breathe();
  // wingtips in the topic's paper, a dark beak and the red crown of a tancho crane
  const pat = sheet(S);
  fill(pat.getContext('2d'), paper, S, S / 15);
  for (const [x, y] of [[1, 0], [0, 1]]) {
    c.save(); corner(c, S, 0.3, x, y); c.clip(); c.drawImage(pat, 0, 0); c.restore();
    c.save(); corner(c, S, 0.312, x, y); c.strokeStyle = paper.ground; c.lineWidth = S * 0.0022; c.stroke(); c.restore();
  }
  corner(c, S, 0.19, 0, 0); c.fillStyle = CROWN; c.fill();
  corner(c, S, 0.115, 0, 0); c.fillStyle = BEAK; c.fill();
  // the title, its number, then the words, all clear of the three corners
  const m = 0.085 * S, edge = 0.345 * S;
  c.textBaseline = 'alphabetic';
  let size = 0.044 * S, lines;
  const font = () => { c.font = `700 ${size}px ${DISPLAY}`; };
  for (;; size *= 0.94) { font(); lines = wrap(c, title, 0.555 * S); if (lines.length < 3 || size < 0.024 * S) break; }
  let y = 0.165 * S;
  c.fillStyle = '#a4680e';
  for (const l of lines) { c.fillText(l, 0.135 * S, y); y += size * 1.24; }
  c.font = `${0.0165 * S}px ui-monospace, Menlo, monospace`; c.fillStyle = '#8d7a5c';
  c.fillText(id, 0.135 * S, y - size * 0.3);
  const span = (top, end) => [Math.max(m, end - (S - edge)), Math.min(S - m, S - edge + top)];
  await setAll(c, blocks.length ? blocks : [title], y + 0.012 * S, S - m, span, 0.022 * S);

  await breathe();
  const b = back.getContext('2d');
  fill(b, paper, S, S / 13);
  b.globalAlpha = 0.16; b.globalCompositeOperation = 'soft-light';
  const fib = sheet(S); washi(fib.getContext('2d'), S, rnd, '#808080'); b.drawImage(fib, 0, 0);

  const k = creases.getContext('2d'), s = S / 2;
  k.fillStyle = '#000'; k.fillRect(0, 0, s, s); k.lineCap = 'round'; k.lineWidth = Math.max(1, s * 0.0036);
  for (const [x1, y1, x2, y2, sign] of CREASES) {
    k.strokeStyle = sign > 0 ? '#f00' : '#0f0';
    k.beginPath(); k.moveTo(((x1 + 1) / 2) * s, ((1 - y1) / 2) * s); k.lineTo(((x2 + 1) / 2) * s, ((1 - y2) / 2) * s); k.stroke();
  }
  return { front, back, creases, paper };
}
