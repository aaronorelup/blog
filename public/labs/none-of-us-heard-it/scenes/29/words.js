// What is written: her typed record, the sheet the two sang from in 1994, the words that shine through the cloth, the clock. Drawn on canvases, only when something on them changes.
import { at } from './plan.js';
const INK = { crane: '#1d2233', marcus: '#6a2457', leon: '#40581c', judge: '#8c2a1a', bird: '#1d2233' }, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), out = (x) => 1 - (1 - clamp(x)) ** 3;
// a new sheet of paper goes in at these bars; [bar, step, rows of nothing]: the silences she leaves blank, with a caret
const SHEETS = [at(0), at(4) - .2, at(16) - .3, at(28, 13) - .1, at(37) - .1, at(42, 2), at(65) - .3, at(73) - .2, at(85), at(88) - .2], CARETS = [[at(67, 7), 2], [at(69, 6), 1], [at(71, 8), 1]];
export function makeWords(N, kit) {
  const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const canvas = make(800, 1100), holes = make(1200, 420), clock = make(200, 200), g = canvas.getContext('2d'), o = holes.getContext('2d'), k = clock.getContext('2d'), rnd = kit.random(29), J = Array.from({ length: 512 }, () => rnd() - .5);
  const typed = N.lines.filter((l) => ['crane', 'marcus', 'leon', 'judge'].includes(l.who)), cache = {};
  // rows of letters, each letter with the second it is struck
  function rows(cols) {
    if (cache[cols]) return cache[cols]; const R = [];
    for (const l of typed) {
      let row = null; const push = () => { row = { t: 0, who: l.who, ch: [], sheet: 0 }; R.push(row); };
      l.words.forEach(([a, b, w], i) => { let q = w.length; if (i && /[.?!:]$/.test(l.words[i - 1][2])) for (let n = i; n + 1 < l.words.length && !/[.?!:,]$/.test(l.words[n][2]); n++) q += 1 + l.words[n + 1][2].length;   // a sentence that does not fit into the rest of the row gets its own
        if (!row || row.ch.length + q + (row.ch.length ? 1 : 0) > cols) { push(); row.t = a - .05; } else row.ch.push([' ', a]); const d = Math.min(b - a, .32) / w.length; [...w].forEach((c, n) => row.ch.push([c, a + d * n])); });
    }
    for (const [t, n] of CARETS) for (let i = 0; i < n; i++) R.push({ t: t + i * .55, who: i ? 'none' : 'caret', ch: [], sheet: 0 });
    R.sort((a, b) => a.t - b.t); for (const r of R) { r.end = r.ch.length ? r.ch.at(-1)[1] : r.t; while (r.sheet < SHEETS.length - 1 && SHEETS[r.sheet + 1] <= r.t + .06) r.sheet++; } return cache[cols] = R;
  }
  let last = '', lastHoles = '', lastClock = '', used = 1, cols = 21;
  const W = {
    canvas, holes, clock, freshClock: true, get used() { return used; },
    aspect: (mode) => mode === 'sheet' ? 1 : 1,
    // how far along the row she is, 0..1: the carriage runs left while she types and flies back
    progress(t) { const R = rows(cols); let i = R.findLastIndex((r) => r.t <= t); if (i < 0) return 0; const n = R[i].ch.filter((c) => c[1] <= t).length / cols, p = i ? R[i - 1].ch.length / cols : 0, a = clamp((t - R[i].t) / .09); return p * (1 - a) + n * a; },
    draw(t, mode, o2) {
      cols = o2.cols; const h = Math.min(canvas.height, Math.round(canvas.width * o2.aspect / 8) * 8); if (h / canvas.height !== used) { used = h / canvas.height; last = ''; } return mode === 'sheet' ? sheet(t, h) : type(t, o2.cols, h);
    },
    drawHoles(t, cols2) {
      const L = N.lines.filter((l) => l.who === 'judge' || l.who === 'crane').filter((l) => l.words[0][0] <= t && l.words.at(-1)[1] + 1.1 > t).at(-1); const key = L ? L.text + cols2 + L.words.filter((w) => w[0] <= t).length : ''; if (key === lastHoles) return false; lastHoles = key; o.clearRect(0, 0, holes.width, holes.height); if (!L) return true;
      const rw = [[]]; let n = 0; for (const w of L.words) { if (n + w[2].length > cols2) { rw.push([]); n = 0; } rw.at(-1).push(w); n += w[2].length + 1; }
      const fs = Math.min(1160 / (cols2 * .6), 150); o.font = `700 ${fs}px Typed`; o.textBaseline = 'middle'; const lh = fs * 1.18, y0 = 210 - (rw.length - 1) * lh / 2;
      rw.forEach((r, i) => { const s = r.map((w) => w[2]).join(' '), cw = fs * .6; let x = 600 - s.length * cw / 2; for (const w of r) { if (w[0] <= t) { o.fillStyle = w[2] === w[2].toUpperCase() && w[2].length > 2 ? '#fff6cf' : '#ffe9ae'; o.shadowColor = 'rgba(255,205,110,.75)'; o.shadowBlur = 16; [...w[2]].forEach((c, q) => o.fillText(c, x + q * cw + J[(q * 7 + i * 31) % 512] * 2, y0 + i * lh + J[(q * 13 + i * 17) % 512] * 5)); } x += (w[2].length + 1) * cw; } });
      o.shadowBlur = 0; return true;
    },
    drawHome(t) {                                                     // the last two words, on the wall of the empty room: come in the bird's ink, home in the ink of both men
      const L = N.lines.filter((l) => l.who === 'bird').at(-1), n = L.words.filter((w) => w[0] <= t).length, key = 'home' + n; if (key === lastHoles) return false; lastHoles = key; o.clearRect(0, 0, holes.width, holes.height); o.shadowBlur = 0; o.textBaseline = 'alphabetic'; o.font = '290px Hand';
      const put = (s, x, y, r, col) => { o.save(); o.translate(x, y); o.rotate(r); o.fillStyle = col; o.fillText(s, 0, 0); o.restore(); }; if (n > 0) put('Come', 40, 330, -.03, '#12307c'); if (n > 1) { put('home', 600, 312, -.03, '#6a2457'); put('home', 612, 326, -.03, 'rgba(64,88,28,.80)'); } return true;
    },
    drawClock(t) {                                                    // one minute of the song is one hour on this clock, one second one minute: at 3:55 it says five to four
      const s = Math.floor(t); const key = String(s); if (key === lastClock) return; lastClock = key; W.freshClock = true; const c = k; c.clearRect(0, 0, 200, 200); c.save(); c.translate(100, 100); c.lineCap = 'round';
      c.fillStyle = '#e9e6da'; c.beginPath(); c.arc(0, 0, 84, 0, 7); c.fill(); c.strokeStyle = '#1f2636'; for (const [r, w] of [[86, 7], [83, 2.5], [88.5, 2]]) { c.lineWidth = w; c.beginPath(); c.arc(J[3] * 3, J[5] * 3, r, .2, 6.6); c.stroke(); }
      for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); c.lineWidth = i % 3 ? 4 : 8; c.beginPath(); c.moveTo(0, -72); c.lineTo(J[i] * 2, i % 3 ? -62 : -55); c.stroke(); c.restore(); }
      const hand = (a, l, w, col = '#1f2636') => { c.save(); c.rotate(a * Math.PI * 2); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(0, 12); c.lineTo(0, -l); c.stroke(); c.restore(); };
      hand(((t / 60) % 12) / 12, 42, 9); hand((s % 60) / 60, 66, 6); c.fillStyle = '#1f2636'; c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fill(); c.restore();
    },
  };
  function type(t, cols, h) {
    const R = rows(cols); let i = R.findLastIndex((r) => r.t <= t); let sh = 0; while (sh < SHEETS.length - 1 && SHEETS[sh + 1] <= t) sh++;
    const w = canvas.width, cw = (w - 104) / cols, fs = cw / .6, show = Math.max(2, Math.round(h / (fs * 1.52))), roll = i < 0 ? 1 : out((t - R[i].t) / .10), struck = i < 0 ? 0 : R[i].ch.filter((c) => c[1] <= t).length, key = `t${cols}/${show}/${i}/${struck}/${Math.round(roll * 6)}/${sh}`; if (key === last) return false; last = key; const c = g; c.fillStyle = '#efeadd'; c.fillRect(0, 0, w, h); c.textBaseline = 'alphabetic';
    c.fillStyle = 'rgba(150,60,60,.28)'; c.fillRect(46, 0, 2.5, h); c.fillRect(w - 44, 0, 2.5, h);                                             // the margin rules of transcript paper
    const lh = h / (show + .52); c.font = `700 ${fs}px Typed`;
    for (let n = 0; n <= show; n++) {
      const r = R[i - n]; if (!r || r.sheet !== sh) break; const y = h - lh * (.64 + n + (n ? 0 : 0)) + (1 - roll) * lh * (n ? 1 : 0), old = n ? clamp(.62 - n * .07, .2, 1) : 1; let left = 56; const W2 = r.ch.length * cw;
      if (r.who === 'caret') { c.strokeStyle = 'rgba(176,42,30,.9)'; c.lineWidth = 7; c.beginPath(); c.moveTo(w / 2 - 26, y); c.lineTo(w / 2, y - 40); c.lineTo(w / 2 + 24, y + 2); c.stroke(); continue; } if (r.who === 'none') continue;
      const s = r.who === 'marcus' ? -1 : r.who === 'leon' ? 1 : 0; if (s === 1) left = w - 56 - W2; if (r.who === 'judge') left = (w - W2) / 2; if (r.who === 'crane') left = 56;
      c.save(); c.translate(s < 0 ? left : left + W2, y); c.transform(1, s * .035, s * -.20 * 1, 1, 0, 0); c.translate(s < 0 ? 0 : -W2, 0); c.fillStyle = INK[r.who];
      r.ch.forEach(([ch, a], q) => { if (a > t || ch === ' ') return; const j = J[(q * 37 + (i - n) * 101) % 512], v = J[(q * 53 + (i - n) * 29 + 7) % 512], fresh = n ? 0 : Math.exp(-(t - a) / .05); c.globalAlpha = old * (.86 + v * .28); c.fillText(ch, q * cw + j * 1.6, v * 4.2); if (fresh > .3) { c.globalAlpha = .5; c.fillText(ch, q * cw + 1.5, v * 4.2 + 1); } });
      c.restore(); c.globalAlpha = 1;
    }
    return true;
  }
  // the sheet of 1994: his handwriting, the word they disagree about under a coffee ring, and the corner with the last word torn off
  const VERSE = [['You said', 'they kept you late'], ['I kept', 'the hall light on'], ['I know, I know', "you're  "], ['Come on, come on,', 'come']];
  function sheet(t, h) {
    const l = N.line(t, .9, 'bird'), n = l ? l.words.filter((w) => w.from <= t).length : 0, idx = l ? ['You', 'I', 'I', 'Come'].findIndex((_, i) => l.text.startsWith(['You said', 'I kept', 'I know', 'Come on'][i])) : -1, late = t > at(77), three = late && t > at(81, 7.5), home = t > at(83, 15);
    const key = `s${idx}/${n}/${three}/${home}/${late}`; if (key === last) return false; last = key; const w = canvas.width, c = g, rh = h / 8.45, fs = Math.min(rh * 1.10, 118, 100 * (w - 190) / longest(c)); c.clearRect(0, 0, w, canvas.height); c.fillStyle = '#f3e3b4'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(70,110,170,.34)'; for (let i = 0; i < 9; i++) c.fillRect(0, rh * (1.02 + i), w, 3); c.fillStyle = 'rgba(190,70,60,.4)'; c.fillRect(84, 0, 3, h); c.fillStyle = '#6b86a4'; for (const y of [h * .16, h * .5, h * .84]) { c.beginPath(); c.arc(40, y, 15, 0, 7); c.fill(); }
    c.textBaseline = 'alphabetic'; let count = 0, y = rh * .96;
    VERSE.forEach((v, i) => { count = 0; v.forEach((row, q) => {
      let x = q ? 160 : 108; for (const word of row.split(' ')) { const on = i === idx && count < n, now = i === idx && count === n - 1; if (!word) { x += 26; continue; }
        c.save(); c.translate(x, y + J[(i * 9 + q * 3 + count) % 512] * 8); c.rotate(-.02 + J[(i * 5 + count * 3) % 512] * .03); if (now) c.scale(1.07, 1.07); c.font = `${fs}px Hand`; c.fillStyle = on ? '#12307c' : 'rgba(40,62,120,.40)'; c.fillText(word, 0, 0); if (now) { c.strokeStyle = 'rgba(18,48,124,.9)'; c.lineWidth = 2.5; c.strokeText(word, 0, 0); } c.restore(); x += measure(c, word, fs) + fs * .28; count++; }
      if (i === 2 && q === 1) disputed(c, x + fs * .1, y, idx === 2 && n >= 6, three, fs / 118); if (i === 3 && q === 1 && home) { c.save(); c.translate(x + 6, y); c.rotate(-.03); c.font = `${fs * 1.12}px Hand`; c.fillStyle = '#6a2457'; c.fillText('home', 0, 0); c.fillStyle = 'rgba(64,88,28,.85)'; c.fillText('home', 5, 5); c.restore(); }
      y += rh; }); });
    if (!home) { c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(w, h - 170); for (let q = 0; q <= 12; q++) c.lineTo(w - q / 12 * 420 + J[q + 40] * 22, h - 170 + (q / 12) ** 1.4 * 190 + J[q + 60] * 26); c.lineTo(w, h + 20); c.fill(); c.globalCompositeOperation = 'source-over'; }
    return true;
  }
  let wide100 = 0; const longest = (c) => wide100 ||= Math.max(...VERSE.flat().map((row) => row.split(' ').reduce((a, q) => a + (q ? measure(c, q, 100) + 28 : 22), -20)));      // the longest row at 100 pixels: it has to fit on a narrow sheet too
  const measure = (c, s, fs) => { c.font = `${fs}px Hand`; return c.measureText(s).width; };
  function disputed(c, x, y, sung, three, z) {
    c.save(); c.translate(x, y); c.scale(z, z); c.font = '112px Hand'; const put = (s, dx, dy, r, col) => { c.save(); c.translate(dx, dy); c.rotate(r); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
    if (!sung || three) { put('tired', 0, three ? -44 : 0, -.04, three ? '#6a2457' : 'rgba(106,36,87,.42)'); put("tryin'", 6, three ? 52 : 6, .03, three ? '#40581c' : 'rgba(64,88,28,.42)'); }
    if (!three) { c.strokeStyle = 'rgba(40,40,60,.45)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-8, -30); c.bezierCurveTo(60, -70, 120, 10, 215, -44); c.moveTo(0, -8); c.bezierCurveTo(70, -44, 130, 24, 220, -16); c.stroke(); }
    c.strokeStyle = sung ? 'rgba(122,72,24,.85)' : 'rgba(122,72,24,.55)'; for (const [r, w, a, b] of [[120, 13, .3, 5.6], [112, 4, 1, 6.9], [126, 3, 2.2, 7.4]]) { c.lineWidth = w; c.beginPath(); c.arc(112, -34, r, a, b); c.stroke(); } c.fillStyle = 'rgba(122,72,24,.13)'; c.beginPath(); c.arc(112, -34, 118, 0, 7); c.fill();
    if (sung) { c.font = '132px Hand'; put('lying', -4, three ? 4 : 0, -.05, '#12307c'); } c.restore();
  }
  return W;
}
