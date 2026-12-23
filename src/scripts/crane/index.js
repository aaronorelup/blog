// Fold this page: the sheet at the end of a listed post (components/post/Crane.astro, whose section this mounts once
// the reader is near). A press folds it into a crane on a canvas over the page (flight.js, gl.js), sends it off, and
// counts it once a reader and post (POST /api/cranes, the number kept in localStorage). Its creases stay behind.
import { COPY } from '../../data/cranes.js';
import { CREASES } from './fold-data.js';
import { FOLD_S, flying, folding } from './flight.js';
import { stage } from './gl.js';
import { keep, kept } from './kept.js';
import { makeSheet, postWords } from './paper.js';
import { REST_DEG, beatAt, foldAt } from './pose.js';

// Its number on the string, or null: only a 201 counts it.
async function hang(slug) {
  try {
    const r = await fetch('/api/cranes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug }) });
    return r.status === 201 ? await r.json() : null;
  } catch { return null; }
}

function creaseLines(svg) {
  const line = (sign) => CREASES.filter((c) => c[4] === sign).map(([a, b, c, d]) => `M${a} ${-b}L${c} ${-d}`).join('');
  svg.innerHTML = `<path d="M-1-1H1V1H-1Z"/><path d="${line(-1)}"/><path class="crane-valley" d="${line(1)}"/>`;
}

export async function mount(root) {
  const el = root.querySelector('[data-crane]'), press = el.querySelector('button'), page = el.querySelector('canvas');
  const label = el.querySelector('.crane-label'), note = el.querySelector('.crane-note');
  const { slug } = root.dataset, { id, title, topic } = el.dataset;
  const side = page.clientWidth, dpr = Math.min(devicePixelRatio || 1, 2), S = Math.round(Math.min(1400, Math.max(900, side * dpr * 1.7)));
  await document.fonts.load('700 40px "Zen Maru Gothic"', title).catch(() => {});
  const sheet = await makeSheet({ id, title, topic, blocks: postWords(root) }, S);
  page.width = page.height = S;
  page.getContext('2d').drawImage(sheet.front, 0, 0);
  creaseLines(el.querySelector('svg'));

  let raf = 0, sky = null, show = null, gone = false;
  const say = (parts) => { note.replaceChildren(...parts.map((part) => {
    if (typeof part === 'string') return part;
    const a = document.createElement('a'); a.href = part.href; a.textContent = part.text; return a;
  })); };
  // its number once it has one, or on the way to one: one reader, one crane, however often it is folded
  let counted = kept()[slug] ? Promise.resolve(kept()[slug]) : null;
  if (counted) { say(COPY.mine(kept()[slug])); label.textContent = COPY.again; }
  const count = () => counted ??= hang(slug).then((c) => {
    if (!c) { counted = null; return null; }
    keep(slug, [c.n, c.day]);
    return [c.n, c.day];
  });
  el.dataset.crane = 'ready';
  press.disabled = false;

  const box = () => { const r = page.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, half: r.width / 2 }; };
  // the canvas's own box, not the window's: on a phone the two differ while the address bar shows
  const size = () => sky?.resize(show.clientWidth, show.clientHeight, Math.min(devicePixelRatio || 1, innerWidth > 1800 ? 1.5 : 2));
  function end() {
    cancelAnimationFrame(raf); raf = 0;
    removeEventListener('resize', size);
    sky?.free(); show?.remove(); sky = show = null;
  }
  function begin() {
    show = document.createElement('canvas');
    show.className = 'crane-sky'; show.setAttribute('aria-hidden', 'true');
    document.body.append(show);
    try { sky = stage(show); } catch (e) { console.error(e); }
    if (!sky) { end(); return false; }
    sky.sheet(sheet); size();
    addEventListener('resize', size);
    return true;
  }
  // aria-disabled, not disabled, once it has been pressed: a button that is disabled loses the reader's focus
  const busy = (yes) => press.setAttribute('aria-disabled', yes);
  const settle = () => { end(); el.dataset.crane = 'folded'; label.textContent = COPY.again; busy(false); };

  async function fold() {
    if (raf || press.getAttribute('aria-disabled') === 'true') return;
    busy(true);
    if (!begin()) { el.hidden = true; return; }
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, number = count();
    note.setAttribute('role', 'status');
    note.textContent = COPY.folding;
    const tell = () => number.then((c) => { if (!gone) say(c ? COPY.mine(c) : still ? COPY.uncounted : COPY.lost); });
    if (still) {
      // no motion: the finished crane, drawn once at the sheet's own size, wherever the window is
      const half = page.clientWidth / 2, c = page.getContext('2d');
      sky.resize(half * 2, half * 2, S / half / 2);
      sky.draw({ ...folding(FOLD_S, { x: half * 0.92, y: half * 0.9, half: half * 0.78 }), points: beatAt(REST_DEG + 8) });
      c.clearRect(0, 0, S, S);
      c.drawImage(show, 0, 0, S, S);
      settle(); el.dataset.crane = 'still'; label.textContent = COPY.folded; busy(true); tell();
      return;
    }
    let from = 0, last = 0, told = false;
    const frame = (now) => {
      if (sky.lost()) { settle(); tell(); return; }
      // a tab left and come back to goes on from where it was
      from = last ? from + Math.min(50, now - last) / 1000 : 0; last = now;
      const b = box(), s = from < FOLD_S ? folding(from, b) : flying(from - FOLD_S, b, { w: show.clientWidth, h: show.clientHeight });
      s.points = s.wings === undefined ? foldAt(s.fold) : beatAt(s.wings);
      sky.draw(s);
      if (el.dataset.crane !== 'folding') el.dataset.crane = 'folding';
      if (from > FOLD_S - 0.4 && !told) { told = true; tell(); }
      if (s.done) { settle(); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }
  press.addEventListener('click', fold);
  return () => { gone = true; press.removeEventListener('click', fold); end(); };
}
