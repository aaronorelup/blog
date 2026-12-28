// Sets words on a stair the way a printer would: one to three lines, each in the cut of letter that has to be stretched least, every line as wide as the block.
const SMALL = new Set("THE A I OF AND FOR IT'S I'VE I'D THAT'S IS ON MY AN IT US THERE'S SAYS SAY HE BY GOT THAT".split(' '));
export function setWords(kase, words, W, H, join = []) {                                        // words: [{ s, ... }], join[i]: no space before word i. gives [{ ch, cell, x, y, w, h, word, k }] round the middle of the face
  const n = words.length, cuts = []; let best = null;
  for (let m = 0; m < 1 << (n - 1); m++) { const l = [[0]]; let ok = true; for (let i = 1; i < n; i++) if (m >> (i - 1) & 1) { if (join[i]) ok = false; l.push([i]); } else l.at(-1).push(i); if (ok && l.length < 4) cuts.push(l); }
  const width = (l, f) => { let w = 0; l.forEach((i, k) => { if (k && !join[i]) w += .24; for (const ch of words[i].s) w += kase.wide[f](ch); }); return w; };
  for (const lines of cuts) {
    const we = lines.map((l) => l.every((i) => SMALL.has(words[i].s)) ? .62 : 1), gap = .05, free = H - gap * (lines.length - 1), sum = we.reduce((a, b) => a + b); let bad = .16 * (lines.length - 1); const set = [];
    lines.forEach((l, j) => { const h = free * we[j] / sum; let f = 0, q = 9; for (let i = 0; i < 3; i++) { const z = Math.log(W / (width(l, i) * h)); if (Math.abs(z) < Math.abs(q)) { q = z; f = i; } } bad += Math.max(0, Math.abs(q) - .1) * (q > 0 ? 1. : 1.6); set.push({ l, h, f, q }); });
    if (!best || bad < best.bad) best = { bad, set, gap };
  }
  const out = []; let y = H / 2;
  for (const { l, h, f } of best.set) { const nat = width(l, f), sx = Math.min(W / (nat * h), 1.5), full = nat * h * sx; let x = -full / 2; l.forEach((i, k) => { if (k && !join[i]) x += .24 * h * sx; [...words[i].s].forEach((ch, z) => { const c = kase.at[kase.fonts[f] + ch], a = kase.wide[f](ch) * h * sx; out.push({ ch, cell: c, x: x + a / 2, y: y - h / 2, w: a, h, word: i, k: z, of: words[i].s.length, sx: (a + 2 * c.pad * h * sx) , sy: h * 164 / 124, dy: (14 - 30) / 2 / 124 * h * -1 }); x += a; }); }); y -= h + best.gap; }
  return out;
}
export function setLine(kase, text, h, f = 1, space = .3) { let x = 0; const out = []; for (const ch of text.toUpperCase()) { if (ch === ' ') { x += space * h; continue; } const c = kase.at[kase.fonts[f] + ch]; if (!c) continue; const a = kase.wide[f](ch) * h; out.push({ ch, cell: c, x: x + a / 2, y: 0, w: a, h, sx: a + 2 * c.pad * h, sy: h * 164 / 124, dy: h * 8 / 124, k: out.length }); x += a + .02 * h; } out.wide = x; return out; }
