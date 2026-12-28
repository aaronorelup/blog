// What the windows write, and when. A page is a word pattern on the wall; a screen is a page from one second to the next.
const FONT = { A: '01110 10001 10001 11111 10001 10001 10001', E: '11111 10000 10000 11110 10000 10000 11111', H: '10001 10001 10001 11111 10001 10001 10001', L: '10000 10000 10000 10000 10000 10000 11111', M: '10001 11011 10101 10101 10001 10001 10001', O: '01110 10001 10001 10001 10001 10001 01110', S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', W: '10001 10001 10001 10101 10101 10101 01010', R: '11110 10001 10001 11110 10100 10010 10001', Y: '10001 10001 01010 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110', G: '01110 10001 10000 10111 10001 10001 01110', N: '10001 11001 10101 10011 10001 10001 10001', D: '11110 10001 10001 10001 10001 10001 11110', I: '111 010 010 010 010 010 111', 5: '11111 10000 11110 00001 00001 10001 01110', '?': '01110 10001 00001 00110 00100 00000 00100', ' ': '000 000 000 000 000 000 000' };
const COLS = 39;
function page(lines) {                                                       // [[text, row, [group of each letter]], ...]
  const m = new Map();
  for (const [text, row, gr] of lines) { const L = [...text].map((c) => FONT[c].split(' ')), w = L.reduce((a, l) => a + l[0].length + 1, -1); let x = Math.floor((COLS - w) / 2); L.forEach((l, i) => { l.forEach((line, r) => [...line].forEach((b, c) => { if (b === '1') m.set(x + c + (row + r) * 100, Array.isArray(gr) ? gr[i] : gr); })); x += l[0].length + 1; }); }
  const grid = new Set(m.keys()), dist = (c, r) => { let d = 9; for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (grid.has(c + x + (r + y) * 100)) d = Math.min(d, Math.max(Math.abs(x), Math.abs(y))); return d === 0 ? 1.5 : d <= 1 ? 1 : d === 2 ? .85 : d === 3 ? .5 : 0; };
  const G = new Int8Array(COLS * 120).fill(-1), D = new Float32Array(COLS * 120); for (let r = -30; r < 90; r++) for (let c = 0; c < COLS; c++) { G[(r + 30) * COLS + c] = m.get(c + r * 100) ?? -1; D[(r + 30) * COLS + c] = dist(c, r); }      // group and nearness of every flat
  return { G, D, *[Symbol.iterator]() { for (const k of m.keys()) { const r = Math.floor((k + 5) / 100); yield [k - r * 100, r]; } } };
}
export const GROUPS = { AH: ['al', 'most', 'home'], AM: ['al', 'most'], WYA: ['where', 'you', 'at'], YST: ['you', 'said', 'that'], HL: ['how', 'long'], M5: ['five', 'min'], HE: ['hello?'] };
export const PAGES = { AH: page([['ALMOST', 0, [0, 0, 1, 1, 1, 1]], ['HOME', 8, 2]]), AM: page([['ALMOST', 0, [0, 0, 1, 1, 1, 1]]]), WYA: page([['WHERE', -4, 0], ['YOU', 4, 1], ['AT', 12, 2]]), YST: page([['YOU', -4, 0], ['SAID', 4, 1], ['THAT', 12, 2]]), HL: page([['HOW', 0, 0], ['LONG', 8, 1]]), M5: page([['5 MIN', 4, [0, 0, 1, 1, 1]]]), HE: page([['HELLO?', 4, 0]]) };
{ const m = [], w = page([['HOME', 0, 0]]); for (const [c, r] of w) m.push([c - 8, r]); PAGES.FAR = m; }
const YELLOW = [1.15, 0], BLUE = [0, 1.25], BOTH = [1.35, .30], PHONE = [.10, 1.0];

export function program(N, said) {
  const T = (b, q = 1) => N.bars[b] + (q - 1) * (N.bars[b + 1] - N.bars[b]) / 4, L = [];
  const add = (t, page, src = 'bell', more = {}) => L.push({ t, page, src, col: src === 'bell' || src === 'last' ? YELLOW : src === 'both' ? BOTH : BLUE, ...more });
  const byText = { 'where you at': 'WYA', 'how long': 'HL', 'you said that': 'YST', 'hello?': 'HE', 'five minutes': 'M5' };
  add(0, null); add(N.lines[0].words[0][0] - .06, 'WYA', 'voice'); add(T(1), 'AH'); add(T(2, 4) - .05, 'HL', 'voice'); add(T(3), 'AH'); add(T(7), null);
  add(T(9), 'AH'); add(T(13), null); add(T(15), 'AH'); add(T(17), 'M5'); add(T(21), null); add(T(24, 3), 'dark'); add(T(24, 4), 'HE', '808');
  add(T(25), 'AH'); add(T(27), 'WYA', '808'); add(T(28, 4) - .05, 'HL', '808'); add(T(29), null); add(T(31), 'WYA', '808'); add(T(32, 3), null);
  add(T(33), null); add(T(34) - .1, 'WYA', '808', { slow: 1 }); add(T(37), null); add(T(38) - .1, 'HL', '808', { slow: 1 });
  add(T(41), 'M5'); add(T(45), null); add(T(47), 'AH'); add(T(49), null); add(T(50, 4.9), 'AH'); add(T(52, 2), 'dark'); add(T(54, 3.9), 'HE', 'voice', { col: PHONE });
  // the hole: the band slams every light on except his words; between the blows she asks
  const V = N.lines.filter((l) => l.stem === 'shout' && l.words[0][0] < T(73)).map((l) => ({ t: l.words[0][0] - .03, page: byText[l.text] }));
  const bangs = []; for (const n of N.parts.wall) if (n[0] > T(57) - .05 && n[0] < T(65) - .05 && !V.some((v) => n[0] > v.t - .02 && n[0] < v.t + .62) && (!bangs.length || n[0] - bangs.at(-1) > .1)) bangs.push(n[0]);
  for (const b of bangs) if (!L.length || L.at(-1).hole !== 1 || V.some((v) => v.t > L.at(-1).t && v.t < b)) L.push({ t: b - .01, page: 'AH', hole: 1, src: 'none', col: BLUE });
  for (const v of V) L.push({ t: v.t, page: v.page, src: 'voice', col: BLUE });
  add(T(67), null); add(T(73), 'AH', 'voice', { hole: 1, fill: 1 }); add(T(81), 'AM', 'voice', { sky: 1 });
  add(T(85), 'AH', 'both'); add(T(87), null); add(T(89), 'AH', 'both'); add(T(91), null); add(T(92, 4.5), 'dark'); add(T(93), 'M5', 'bell'); add(T(94), 'M5', 'both'); add(T(97), 'AH', 'both'); add(T(100, 2), 'dark');
  add(T(102) - .02, 'AM', 'last'); add(T(103), 'dark'); add(T(104) - .02, 'AH', 'last');
  L.sort((a, b) => a.t - b.t);
  // when was each syllable said last
  const syl = (w) => (w === 'utes' || w === 'minutes' ? 'min' : w === 'that' ? 'that' : w), ev = { bell: [], voice: [], 808: [], last: [], none: [] };
  for (const [t, w, who] of said) { if (who === 'bell') ev.bell.push([t, syl(w)]); if (who === '808') ev[808].push([t, w === 'hel' ? 'hello?' : syl(w)]); if (who === 'last') ev.last.push([t, w]); }
  for (const l of N.lines) for (const [a, , w] of l.words) if (w === 'almost') ev.voice.push([a, 'al'], [a + .19, 'most']); else ev.voice.push([a, syl(w)]);
  ev.both = [...ev.bell, ...ev[808].filter((e) => e[0] > T(93))].sort((a, b) => a[0] - b[0]);
  for (const s of L) { const e = ev[s.src === 'voice' ? 'voice' : s.src] ?? []; const i = L.indexOf(s), end = L[i + 1]?.t ?? 1e9; s.end = end; if (s.page && s.page !== 'dark') s.on = GROUPS[s.page].map((g) => e.filter((x) => x[1] === g && x[0] > s.t - .12 && x[0] < end).map((x) => x[0])); if (s.page === 'dark') { s.page = null; s.dark = 1; } }
  const last = (a, t) => { let v = -1; for (const x of a) { if (x > t) break; v = x; } return v; };
  return { list: L,
    at(t) { let s = L[0]; for (const x of L) { if (x.t > t) break; s = x; } return s; },
    levels(s, t) {                                                           // how bright each syllable stands now: being said, already said, still to come
      if (!s.on) return [0, 0, 0]; const l = s.on.map((a) => last(a, t)), first = l[0], fade = s.src === 'last' ? 1.6 : 0;
      return s.on.map((a, k) => { const x = l[k]; if (x < 0) return 0; const age = t - x; if (s.slow) return Math.min(1, age / .25) * (.75 + .1 * Math.sin(t * 9 + k)); let v = .74 + .52 * Math.exp(-age / .13); if (first > x + .02 && !s.fill) v = .42; if (s.fill) v = (first > x + .02 ? .05 : .85) + .5 * Math.exp(-age / .13); if (s.src === 'last') v = s.page === 'AM' ? .55 * Math.exp(-Math.max(0, age - .5) / .5) : .9 * Math.exp(-Math.max(0, age - (k === 2 ? .9 : 0)) / (k === 2 ? .9 : .5)); return v; });
    } };
}
