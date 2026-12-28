// Everything that is written in this world: woven name tapes, numbers, a cross-stitch, a finger on a steamed-up pane. Drawn once while loading; the shaders let it appear word by word
const box = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const mask = (THREE, c) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };

// one word as threads: small letters, blown up three times without smoothing; r = thread, g = where the thread shines, b = the chalk line before it is sewn
function woven(g, text, font, x, y, w, h, base, K = 3) {
  const s = box(Math.ceil(w / K), Math.ceil(h / K)), q = s.getContext('2d'); q.font = font; q.textBaseline = 'alphabetic'; q.fillStyle = '#fff'; q.fillText(text, 2, base / K);
  const D = q.getImageData(0, 0, s.width, s.height).data, on = (i, j) => i >= 0 && j >= 0 && i < s.width && j < s.height && D[(j * s.width + i) * 4 + 3] > 105;
  for (let j = 0; j < s.height; j++) for (let i = 0; i < s.width; i++) if (on(i, j)) {
    const rim = !(on(i - 1, j) && on(i + 1, j) && on(i, j - 1) && on(i, j + 1)), dash = rim && (i + j) % 3 !== 0;
    g.fillStyle = `rgb(255,${j % 2 ? 255 : 120},${dash ? 255 : 0})`; g.fillRect(x + i * K, y + j * K, K, K);
  }
}

export async function wordsAtlas(THREE, list, kit) {                                               // every word once; at(word) = where it lies and how long it is
  const W = 2048, FONT = 26, K = 3, H = 104, c = box(W, 1040), g = c.getContext('2d', { willReadFrequently: false }), at = {}, m = box(8, 8).getContext('2d'); m.font = `700 ${FONT}px Tape`; let x = 0, y = 0, done = 0;
  for (const w of new Set(list)) { if (++done % 4 === 0) await kit.breathe(); const wide = Math.ceil(m.measureText(w).width + 5) * K; if (x + wide > W) { x = 0; y += H; } if (y + H > 1040) throw new Error('the word sheet is full'); woven(g, w, `700 ${FONT}px Tape`, x, y, wide, H, 75, K); at[w] = { u: x / W, v: 1 - (y + H) / 1040, w: wide / W, h: H / 1040, long: wide / H }; x += wide; }
  return { texture: mask(THREE, c), canvas: c, at, space: m.measureText(' ').width * K / H };
}
export async function numbersAtlas(THREE, kit) {
  const c = box(1920, 1020), g = c.getContext('2d'), m = box(8, 8).getContext('2d'); m.font = '700 28px Tape';
  for (let n = 0; n < 100; n++) { if (n % 5 === 0) await kit.breathe(); const w = m.measureText(String(n)).width; woven(g, String(n), '700 28px Tape', n % 10 * 192 + Math.round((192 - w * 3 - 6) / 6) * 3, Math.floor(n / 10) * 102, Math.min(190, Math.ceil(w + 5) * 3), 102, 81); }
  return mask(THREE, c);
}
export function crossStitch(THREE) {                                                    // the teacher's sampler: r = a stitch, g = the weave of the cloth, b = when the stitch is made (0..1 along its row)
  const X = 100, Y = 75, K = 10, c = box(X * K, Y * K), g = c.getContext('2d'), s = box(X, Y), q = s.getContext('2d', { willReadFrequently: true });
  g.fillStyle = 'rgb(0,200,0)'; g.fillRect(0, 0, c.width, c.height); for (let i = 0; i < X; i++) for (let j = 0; j < Y; j++) { g.fillStyle = `rgb(0,${120 + (i * 7 + j * 13) % 5 * 12},0)`; g.fillRect(i * K, j * K, K, 1); g.fillRect(i * K, j * K, 1, K); }
  q.fillStyle = '#fff'; q.textAlign = 'center'; const rows = [['Any', 25], ['minute', 45], ['now', 64]]; for (const [w, y] of rows) { q.font = '700 19px Tape'; q.fillText(w, 43, y - 1); }
  const D = q.getImageData(0, 0, X, Y).data, stitch = (i, j, o) => { const x = i * K, y = j * K; g.lineWidth = 3.4; g.lineCap = 'round'; for (const [a, b, l] of [[0, 1, 170], [1, 0, 255]]) { g.strokeStyle = `rgb(255,${l},${Math.round(o * 254)})`; g.beginPath(); g.moveTo(x + 1.6, y + (a ? 1.6 : K - 1.6)); g.lineTo(x + K - 1.6, y + (a ? K - 1.6 : 1.6)); g.stroke(); } };
  const ends = rows.map(([w, y]) => { let a = X, b = 0; for (let j = y - 20; j < y + 6; j++) for (let i = 0; i < X; i++) if (D[(Math.max(0, Math.min(Y - 1, j)) * X + i) * 4 + 3] > 120) { a = Math.min(a, i); b = Math.max(b, i); } return [a, b]; });
  for (let j = 6; j < Y - 6; j++) for (let i = 0; i < X; i++) if (D[(j * X + i) * 4 + 3] > 120) { const r = j < 27 ? 0 : j < 45 ? 1 : 2, [a, b] = ends[r]; stitch(i, j, .02 + .96 * (i - a) / (b - a)); }
  for (let i = 3; i < X - 3; i++) for (const j of [3, Y - 4]) if (i % 6 < 3 !== (i % 6 === 1)) stitch(i, j + (i % 6 === 1 ? -1 : 0), 0);
  for (let j = 6; j < Y - 6; j += 2) for (const i of [3, X - 4]) stitch(i, j, 0);
  const t = mask(THREE, c); return t;
}
export function fingerWords(THREE, list) {                                              // what he writes with a finger; r = wiped clear, g = the wet rim round it
  const W = 1536, H = 224, m = box(8, 8).getContext('2d'); m.font = '168px Finger'; const at = {}, all = [...new Set(list)]; let x = 0, y = 0; for (const w of all) { const q = Math.ceil(m.measureText(w).width + 64); if (x + q > W) { x = 0; y += H; } at[w] = { x, y, q }; x += q; }
  const T = y + H, c = box(W, T), g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round'; g.font = '168px Finger'; g.globalCompositeOperation = 'lighter';
  for (const w of all) { const p = at[w], X = p.x + 30, Y = p.y + 140; g.save(); g.beginPath(); g.rect(p.x, p.y, p.q, H); g.clip(); g.strokeStyle = '#0b0'; g.lineWidth = 20; g.strokeText(w, X, Y); g.strokeStyle = '#a00'; g.lineWidth = 9; g.strokeText(w, X, Y); g.fillStyle = '#f00'; g.fillText(w, X, Y); g.restore(); Object.assign(p, { u: p.x / W, v: 1 - (p.y + H) / T, w: p.q / W, h: H / T, long: p.q / H }); }
  return { texture: mask(THREE, c), at };
}
