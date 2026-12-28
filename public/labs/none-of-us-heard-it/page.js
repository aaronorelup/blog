// None of Us Heard It: 34 songs in one set, and a scene for each. This file is the frame round the scenes.
// There are two players: `set` is the recording of the set, `song` plays one whole song while the set waits at its second.
// Whatever starts or stops them (this page, carry-on.js, a key), the page is drawn from what they say: see draw().
// The pictures are scenes.js; what plays when is set.js, which scripts/music/none-of-us-heard-it.mjs writes.
import DATA from './set.js';
import { makeStage, named } from './scenes.js';

const { songs, duration } = DATA;
const KEEP = 'ao:none-of-us-heard-it';                    // where this browser remembers the second, for tomorrow
const MEDIA = '/media/music/none-of-us-heard-it/';          // the whole songs, and all a scene loads
const $ = (id) => document.getElementById(id);
const make = (tag, props = {}, ...inside) => { const el = Object.assign(document.createElement(tag), props); el.append(...inside.filter((x) => x !== undefined && x !== null && x !== false)); return el; };
const write = (el, text) => { if (el.textContent !== text) el.textContent = text; };
const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const clamp = (x, a, b) => Math.min(Math.max(x, a), b);
const cap = (x) => x[0].toUpperCase() + x.slice(1);
const short = (s) => s.title.replace(/ \(.*\)$/, '');
const calm = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width: 899.98px)');
const body = document.body;
document.fonts?.load('700 40px "Zen Maru Gothic"').catch(() => {});

// What is seen when: a row for every song, and one more where a song comes back after the last.
songs.forEach((s, i) => { s.i = i; });
const rows = songs.map((s) => ({ s, at: s.at, end: s.end, join: s.join, map: s.map }));
if (DATA.coda) {
  const { nn, at, map } = DATA.coda;
  rows.push({ s: songs.find((s) => s.nn === nn), at, end: duration, join: [at - .8, at + .4], map, coda: true });
}

// ---- the two players ----
const set = $('set'), song = new Audio();
let begun = false;          // somebody has asked for sound
let asked = null, refusal = false;      // the song an address asked for; the browser kept the sound from beginning
let whole = null;           // the song that plays by itself
let want = null;            // a second asked for before the file is there: iPhones forget a jump made too early
let landed = null;          // the row somebody jumped to: it is there at once, without its arrival
let over = false;           // the set has come to its end

const at = () => want ?? set.currentTime;
const rowAt = (t) => rows.findLast((r) => r.at <= t + .02) ?? rows[0];
const player = () => (whole ? song : set);
const now = () => whole ?? rowAt(at()).s;                  // the song that is on
const sounding = (a) => !a.paused && !a.ended && !a.error;

function start(a) {
  begun = true;
  over = refusal = false;
  asked = null;
  if (!open && location.hash) history.replaceState(null, '', address());        // the address of a song has done its work
  if (a.error) {
    if (a === set) want = at();
    a.load();
  }
  a.play().catch((e) => { if (e?.name === 'NotAllowedError') refused(); });      // a file at fault: draw() says so
  draw();
}
// land: to the start of a song, which is then fully there. Without it the set simply goes on from that second.
function seek(t, land) {
  t = clamp(t, 0, duration - .1);
  over = false;
  landed = land ? rowAt(t) : null;
  if (set.readyState) set.currentTime = t; else want = t;
  stage.jump();
  draw();
}
function playSet(t, land) {
  leave();
  if (t !== undefined) seek(t, land);
  start(set);
}
function playWhole(s, t = 0) {
  set.pause();
  whole = s;
  song.src = `${MEDIA}${s.nn}.mp3`;
  if (t) song.addEventListener('loadedmetadata', () => { song.currentTime = t; }, { once: true });
  song.volume = set.volume;
  song.muted = set.muted;
  document.dispatchEvent(new Event('ao-tape-pause'));
  stage.jump();
  start(song);
  show({ kind: 'song', i: s.i, whole: true });
}
// Puts the whole song away. The set stands where it stood.
function leave() {
  if (!whole) return;
  whole = null;
  song.pause();
  song.removeAttribute('src');
  song.load();
  stage.jump();
  if (open?.kind === 'song') show({ ...open, whole: false });
}
function toggle() {
  const a = player();
  if (sounding(a)) a.pause();
  else if (over) playSet(0, true);
  else start(a);
}
function step(by) {
  const r = rowAt(at()), n = whole ? whole.i : r.coda ? songs.length : r.s.i;
  const to = by > 0 ? n + 1 : !whole && !r.coda && at() - r.at > 3 ? n : n - 1;
  if (songs[to]) playSet(songs[to].at, true);
}

set.addEventListener('loadedmetadata', () => { if (want !== null) set.currentTime = want; want = null; });
set.addEventListener('play', () => { if (!set.paused) { begun = true; over = false; leave(); } });
set.addEventListener('ended', () => { over = true; remember(0); draw(); });
set.addEventListener('volumechange', () => { song.volume = set.volume; song.muted = set.muted; });
song.addEventListener('ended', () => { if (whole) { leave(); if (at() > 0 || begun) start(set); } });
document.addEventListener('ao-tape-play', () => { set.pause(); song.pause(); });
addEventListener('pagehide', () => { song.pause(); remember(); });

// ---- tomorrow ----
function remember(t = at()) { try { if (begun) localStorage.setItem(KEEP, String(Math.round(t * 10) / 10)); } catch { /* the page still plays */ } }
const remembered = () => { try { const t = +localStorage.getItem(KEEP); return t > 20 && t < duration - 10 ? t : null; } catch { return null; } };
setInterval(() => { if (sounding(set)) remember(); }, 3000);

// ---- the picture ----
const stills = () => calm.matches || small.matches || !!navigator.connection?.saveData;
// Nothing else is loaded before the sound has twenty seconds in hand, or the browser has as much as it wants: Chrome
// stops by itself with sometimes only four, and says so (networkState 1).
function clear() {
  const a = player();
  if (!sounding(a)) return true;
  for (let i = 0; i < a.buffered.length; i++) {
    const left = a.buffered.end(i) - a.currentTime;
    if (left >= 0 && a.buffered.start(i) <= a.currentTime + .1) return left > 20 || a.buffered.end(i) > a.duration - 1 || (left > 3 && a.networkState === 1);
  }
  return false;
}
const stage = makeStage($('stage'), songs, { clear, stills, media: MEDIA });

function secondOf(r, t) {
  const m = r.map.findLast((x) => x[0] <= t) ?? r.map[0];
  return { t: clamp(m[1] + (t - m[0]) * m[2], 0, r.s.length), rate: m[2] };
}
const picture = (r, t, enter, exit) => ({ i: r.s.i, ...secondOf(r, t), enter, exit, ahead: r.map.filter((m) => m[0] > t && m[0] < t + 12).map((m) => m[1]) });
function pictures(t) {
  const n = rows.indexOf(rowAt(t)), here = rows[n], next = rows[n + 1];
  const coming = next?.join && t >= next.join[0] ? next : here.join && t < here.join[1] ? here : null;
  if (landed && landed !== here) landed = null;
  if (coming && coming !== landed && !calm.matches) {
    const k = clamp((t - coming.join[0]) / (coming.join[1] - coming.join[0]), 0, 1), from = rows[rows.indexOf(coming) - 1];
    return { want: [picture(from, t, 1, k), picture(coming, t, k, 0)] };
  }
  return { want: [picture(here, t, 1, 0)], next: next?.join && t > next.join[0] - 10 ? picture(next, next.join[0], 0, 0) : null };
}

let barHeight = 0, inside = 0, pointer = [0, 0], before = 0, drawnAt = 0;
document.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') pointer = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
function frame(ms) {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  const gap = Math.min(ms - before, 100);
  before = ms;
  inside = clamp(inside + (open ? gap : -gap) / 600, 0, 1);
  const w = innerWidth, half = inside > .5, side = small.matches ? 0 : w < 1900 ? 540 : 840;                  // as in page.css
  const safe = { x: 0, y: 0, w: half ? w - side : w, h: half && small.matches ? Math.round(innerHeight * .36) : innerHeight - barHeight };
  let see;
  if (whole) {
    const t = song.currentTime, back = rowAt(at());
    see = { want: [{ i: whole.i, t, rate: 1, enter: 1, exit: 0, ahead: [] }], next: song.duration - t < 10 && back.s !== whole ? picture(back, at(), 0, 0) : null };
  } else see = pictures(at());
  stage.tick(ms, { ...see, playing: sounding(player()), inside, safe, pointer, veil: !begun });
  if (ms - drawnAt > 200) draw();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) stage.clear(); });

// ---- the bar ----
const parts = $('parts'), tip = $('tip');
let held = null;            // where a line is being dragged to: { track, t }
let shown = null, waiting = 0;

parts.append(...songs.map((s, i) => { const part = make('i'); part.style.flexGrow = (i + 1 < songs.length ? s.end : duration) - s.at; return part; }));

function draw() {
  drawnAt = performance.now();
  const s = now(), a = player(), on = sounding(a), t = held?.track === strip ? held.t : at();
  body.classList.toggle('opening', resting());
  body.classList.toggle('whole', !!whole);
  body.classList.toggle('sheet', open?.kind === 'song');
  if (s !== shown) {
    shown = s;
    $('title').replaceChildren(...named(s.title));
    write($('genre'), cap(s.genre));
    write($('about'), s.about);
    fit();
    if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: 'Made by AI agents', album: 'None of Us Heard It' });
  }
  waiting = on && a.readyState < 3 ? waiting || drawnAt : 0;
  write($('trouble'), a.error && begun ? (whole ? 'This song did not load. The set still stands where you left it.' : 'The set did not load. Press Play to try again.') : waiting && drawnAt - waiting > 500 ? 'Loading the sound' : '');
  if (on !== $('play').on) {
    $('play').on = on;
    $('play').setAttribute('aria-label', on ? 'Pause' : 'Play');
    $('play').querySelector('path').setAttribute('d', on ? 'M6 4h4.500v16H6zM13.500 4H18v16h-4.500z' : 'M7 4v16l13-8z');
  }
  const r = rowAt(at());
  $('previous').disabled = whole ? !whole.i : r === rows[0] && at() < 3;
  $('next').disabled = (whole ?? (r.coda ? songs.at(-1) : r.s)).i === songs.length - 1;
  $('inside').style.visibility = whole ? 'hidden' : '';         // the way back stands on the sheet, and only there
  $('read').setAttribute('aria-expanded', open?.kind === 'song' && open.i === s.i);
  $('all').setAttribute('aria-expanded', open?.kind === 'all');
  $('what').setAttribute('aria-expanded', open?.kind === 'what');
  place(strip, t, duration, `${clock(t)} of ${clock(duration)}, ${rowAt(t).s.title}`);
  $('clock').firstChild.data = whole ? 'Set waits at ' : '';
  $('clock').childNodes[1].data = clock(t);
  if (resting()) opening();
  if (open) drawPanel(s);
}
// A long title in a small window: one line, cut at its end. The sheet has all of it.
function fit() {
  const box = $('now');
  box.classList.remove('tight');
  if (box.scrollHeight > box.clientHeight + 1) box.classList.add('tight');
}
addEventListener('resize', fit);
document.fonts?.ready.then(fit);
function place(track, t, total, says) {
  const input = track.querySelector('input');
  track.style.setProperty('--at', `${clamp(t / total, 0, 1) * 100 || 0}%`);
  input.max = total;
  if (Math.abs(input.value - t) > .4) input.value = t;
  if (input.getAttribute('aria-valuetext') !== says) input.setAttribute('aria-valuetext', says);
}

// A line to press on or drag along; go() is told where it was let go.
function rail(track, total, go) {
  const where = (e) => { const { left, width } = track.getBoundingClientRect(); return clamp((e.clientX - left) / width, 0, 1) * total(); };
  track.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); track.setPointerCapture(e.pointerId); held = { track, t: where(e) }; draw(); });
  track.addEventListener('pointermove', (e) => { if (held?.track === track) { held.t = where(e); draw(); } });
  track.addEventListener('pointerup', (e) => { if (held?.track !== track) return; held = null; go(where(e)); });
  track.addEventListener('pointercancel', () => { held = null; draw(); });
  const input = track.querySelector('input');
  input.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -30, PageUp: 30 }[e.key];
    if (!by) return;
    e.preventDefault();
    go(clamp(+input.value + by, 0, total()));
  });
  input.addEventListener('change', () => go(+input.value));
  return where;
}
const strip = $('strip'), owntrack = $('owntrack');
$('clock').append('', '0:00', make('span', { className: 'of' }, ` / ${clock(duration)}`));
const overStrip = rail(strip, () => duration, (t) => playSet(t));
rail(owntrack, () => (whole ?? songs[open?.i ?? 0]).length, (t) => { if (whole) { song.currentTime = t; stage.jump(); draw(); } });

function point(e) {
  const hide = e.pointerType !== 'mouse' || e.type === 'pointerleave', t = overStrip(e), s = rowAt(t).s, i = songs.findLastIndex((x) => x.at <= t);
  [...parts.children].forEach((part, k) => part.classList.toggle('over', !hide && k === i));
  tip.hidden = hide;
  if (hide) return;
  write(tip, `${clock(t)}  ${s.title}`);
  const { left, width } = strip.getBoundingClientRect(), x = e.clientX - left;
  tip.style.left = `${clamp(x - tip.offsetWidth / 2, 0, width - tip.offsetWidth)}px`;
}
strip.addEventListener('pointermove', point);
strip.addEventListener('pointerleave', point);

$('previous').onclick = () => step(-1);
$('next').onclick = () => step(1);
$('play').onclick = toggle;
$('whole').onclick = () => { playWhole(now()); focusPanel(); };
$('read').onclick = () => { const i = now().i; if (open?.kind === 'song' && open.i === i) close(); else { show({ kind: 'song', i }); focusPanel(); } };
$('all').onclick = () => ask('all');
$('what').onclick = () => ask('what');
function ask(kind) {
  if (open?.kind !== kind) show({ kind });
  else if (whole) show({ kind: 'song', i: whole.i, whole: true });       // the list was opened beside a whole song
  else return close();
  focusPanel();
}
// A button pressed with the mouse gives the keyboard back, so that Space goes on meaning Pause.
$('bar').addEventListener('click', (e) => { if (e.detail) e.target.closest('button')?.blur(); });
new ResizeObserver(() => { barHeight = $('bar').offsetHeight; document.documentElement.style.setProperty('--bar', `${barHeight}px`); }).observe($('bar'));

// ---- the panel: one song, all songs, or what this is ----
// The address says what is open (#small-towels/about, #small-towels/whole). Opening it adds one step to the browser's
// history, so Back closes it, and a whole song with it.
const panel = $('panel'), text = $('text');
let open = null;            // { kind: 'song' | 'all' | 'what', i, whole }
let opener = null;
const texts = {};           // what is told about a song, loaded when its sheet opens
if (!songs.some((s) => s.still)) $('pictures').remove();
const LINES = $('lines').textContent;

const address = (p) => location.pathname + location.search + (p?.kind === 'song' ? `#${songs[p.i].slug}/${p.whole ? 'whole' : 'about'}` : '');
function show(p, fromHistory) {
  const fresh = !open || open.kind !== p.kind || open.i !== p.i;
  if (!fromHistory) history[open ? 'replaceState' : 'pushState']({ panel: { ...p, whole: false } }, '', address(p));
  if (!open) opener = document.activeElement;
  open = p;
  if (fresh) fill();
  draw();
}
const focusPanel = () => $('heading').focus({ preventScroll: true });
function close() {
  if (history.state?.panel) history.back();        // popstate does the rest
  else { history.replaceState(null, '', address()); shut(); }
}
function shut() {
  const was = whole, focused = panel.contains(document.activeElement);
  open = null;
  panel.hidden = true;
  body.classList.remove('inside');
  if (was) { leave(); if (begun && (at() > 0 || set.played.length)) start(set); else begun = false; }
  draw();
  if (focused && opener?.isConnected && opener !== body) opener.focus({ preventScroll: true });
}

const link = (label, go, props = {}) => make('button', { className: 'link', onclick: go, ...props }, label);
const linked = (s) => s.split(/((?:https?:\/\/|www\.|(?:huggingface\.co|github\.com|archive\.org|freesound\.org|sofacoustics\.org)\/)[^\s,()]+)/).map((part, i) => (i % 2 ? make('a', { href: part.startsWith('http') ? part : `https://${part}`, target: '_blank', rel: 'noopener' }, part.replace(/^https?:\/\//, '')) : part));

async function fill() {
  const { kind, i } = open, s = songs[i];
  panel.hidden = false;
  body.classList.add('inside');
  panel.scrollTop = 0;
  $('row').replaceChildren();
  rowFor = '';
  text.now = null;
  $('kind').firstChild.textContent = kind === 'song' ? cap(s.genre) : kind === 'all' ? `${songs.length} songs, ${clock(duration)}` : '';
  $('kind').hidden = kind === 'what';
  $('copy').hidden = kind !== 'song';
  write($('copy'), 'Copy link');
  $('heading').replaceChildren(...(kind === 'song' ? named(s.title) : [kind === 'all' ? 'All songs' : 'What is this?']));
  lines = [];
  if (kind === 'all') return text.replaceChildren(list());
  if (kind === 'what') return text.replaceChildren(...what().filter(Boolean));
  heard(s);
  text.replaceChildren(make('p', { className: 'small' }, 'Loading the text'));
  try { texts[s.nn] ??= await fetch(`./songs/${s.nn}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }); } catch { /* said below */ }
  if (open?.kind !== 'song' || open.i !== i) return;
  if (texts[s.nn]) text.replaceChildren(...sheet(s, texts[s.nn]));
  else text.replaceChildren(make('p', {}, 'The text about this song did not load.'), make('p', {}, link('Try again', fill)));
  draw();
}

// ---- the sheet of one song ----
function sheet(s, d) {
  const out = [], jumps = [];
  const part = (id, head, brief, ...inside) => {
    const found = inside.filter(Boolean);
    if (!found.length) return;
    const h = make('h3', { id: `about-${id}`, tabIndex: -1 }, head);
    jumps.push(link(brief, () => { h.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' }); h.focus({ preventScroll: true }); }));
    out.push(h, ...found);
  };
  const p = (words, className = '') => words && make('p', { className }, words);
  const twin = d.twin && songs.find((x) => x.slug === d.twin.slug);
  part('it', 'What it is about', 'About', p(d.unique), p(d.from), twin && make('p', {}, `${d.twin.label}: `, link(twin.title, () => { show({ kind: 'song', i: twin.i }); focusPanel(); }), '.'));
  part('words', 'Words', 'Words', ...words(s, d.words));
  part('made', 'How it was made', 'How it was made', p(d.made));
  part('tested', 'What it tested', 'Test', p(d.tested));
  part('who', 'Who made it', 'Who', p([d.by.replace(/\.?$/, '.'), d.way].filter(Boolean).join(' ')));
  part('change', 'How the last song became this one', 'The change', p(d.line));
  part('picture', 'The picture', 'Picture', p(d.picture?.shows), p(d.picture?.made), p(d.picture?.by && `Made by ${d.picture.by.replace(/\.?$/, '.')}`), d.borrowed && sounds(d.borrowed.map((x) => ({ what: x.what, from: [x.by, x.url].filter(Boolean).join(', ') }))));
  part('sounds', 'Sounds from elsewhere', 'Sounds', d.sounds?.length && sounds(d.sounds));
  // Word for word: a table in it keeps its lines and scrolls sideways by itself.
  const pre = make('pre', {}, ...d.prompt.split(/((?:^\|.*(?:\n|$))+)/m).map((x, i) => (i % 2 ? make('span', { className: 'table', tabIndex: 0 }, x) : x)));
  const common = make('pre'), more = make('details', {}, make('summary', {}, 'The page every agent got as well'), common);
  more.addEventListener('toggle', async () => { if (common.textContent) return; common.textContent = await fetch('./common.md').then((r) => (r.ok ? r.text() : 'This page did not load.')).catch(() => 'This page did not load.'); });
  part('prompt', 'The prompt, word for word', 'Prompt', p(d.beside), pre, more);
  return [make('nav', { ariaLabel: 'In this text' }, ...jumps), ...out];
}
const sounds = (all) => make('ul', { className: 'sounds' }, ...all.map((x) => make('li', {}, cap(x.what), make('span', {}, ...linked(x.from)))));

let lines = [];             // the lines on the sheet that have a second: { t, end, el }
function words(s, w) {
  if (!w) return [make('p', { className: 'small' }, 'The words to read along are not here yet.')];
  const note = w.note && make('p', { className: 'small' }, w.note);
  if (!w.lines.length) return [note];
  const same = [];
  for (const l of w.lines) {
    const last = same.at(-1);
    if (last && last.text === l.text && last.who === l.who) { last.n++; last.all.push(l); } else same.push({ ...l, n: 1, all: [l] });
  }
  const timed = same.some((l) => l.t !== undefined);
  let who = '';
  const ul = make('ul', { className: 'lines' }, ...same.map((l) => {
    const lang = l.lang ?? w.lang ?? 'en', says = l.who && l.who !== who && make('span', { className: 'who' }, cap(l.who));
    who = l.who ?? who;
    const inside = [says, make('span', { lang }, l.text), l.n > 1 && make('span', { className: 'times' }, ` ×${l.n}`), l.en && make('span', { className: 'en', lang: 'en' }, l.en)];
    const el = l.t === undefined ? make('div', {}, ...inside) : make('button', { title: `Play the whole song from ${clock(l.t)}`, onclick: () => { if (whole === s) { song.currentTime = Math.max(0, l.t - .15); stage.jump(); if (!sounding(song)) start(song); } else playWhole(s, Math.max(0, l.t - .15)); } }, ...inside);
    for (const x of l.all) if (x.t !== undefined) lines.push({ t: x.t, end: x.end, el });
    return make('li', {}, el);
  }));
  lines.sort((a, b) => a.t - b.t);
  return [note, timed && make('p', { className: 'small' }, 'Press a line to play the whole song from there.'), ul];
}
// The stretches of the song that the set plays, on the song's own line.
function heard(s) {
  const all = [];
  for (const [a, b] of [...(s.plays ?? [])].sort((x, y) => x[0] - y[0])) {
    if (all.length && a - all.at(-1)[1] < 1) all.at(-1)[1] = Math.max(all.at(-1)[1], b); else all.push([a, b]);
  }
  $('heard').replaceChildren(...all.filter(([a, b]) => b - a > .5).map(([a, b]) => { const i = make('i'); i.style.left = `${a / s.length * 100}%`; i.style.width = `${(b - a) / s.length * 100}%`; return i; }));
}

let rowFor = '';
function drawPanel(on) {
  const s = songs[open.i], here = whole === s && open.kind === 'song';
  write($('close'), whole ? 'Back to the set' : 'Close');
  $('close').classList.toggle('main', !!whole);
  $('own').hidden = !here;
  if (open.kind === 'all') { for (const [k, li] of [...text.querySelectorAll('li')].entries()) { li.classList.toggle('now', begun && k === on.i); } return; }
  if (open.kind !== 'song') return;
  if (here) {
    const t = held?.track === owntrack ? held.t : song.currentTime;
    place(owntrack, t, s.length, `${clock(t)} of ${clock(s.length)}`);
    write($('ownclock'), `${clock(t)} / ${clock(s.length)}`);
  }
  // The sheet stays with its song when the set goes on to the next one, and says so.
  // On a phone the bar has no room for "Play the whole song" while a sheet is open: the sheet has it.
  const other = on !== s && begun, key = `${s.nn} ${here} ${other && on.nn} ${begun} ${small.matches}`;
  if (key !== rowFor) {
    rowFor = key;
    $('row').replaceChildren(...(here || (!other && begun && !small.matches) ? [] : [make('button', { className: 'pill main', onclick: () => { playWhole(s); focusPanel(); } }, 'Play the whole song'),
      ...(other ? [make('span', {}, 'Now playing: ', ...named(short(on))), link('Show this one', () => { show({ kind: 'song', i: on.i }); focusPanel(); })] : [])]));
  }
  let t = null;
  if (here) t = song.currentTime;
  else if (on === s && begun && !whole) t = secondOf(rowAt(at()), at()).t;
  const hit = t === null ? null : lines.findLast((l) => l.t <= t + .05);
  const el = hit && t < hit.end + 1.2 ? hit.el : null;
  if (el !== text.now) { text.now?.classList.remove('now'); el?.classList.add('now'); text.now = el; }
  document.documentElement.style.setProperty('--head-height', `${$('head').offsetHeight}px`);
}

// ---- all songs, and what this is ----
const list = () => make('ul', { className: 'songs' }, ...songs.map((s) => make('li', {},
  make('button', { className: 'from', onclick: () => playSet(s.at, true) }, make('time', {}, clock(s.at)), make('span', {}, make('b', {}, ...named(s.title)), make('small', {}, cap(s.genre)))),
  link('Read', () => { show({ kind: 'song', i: s.i }); focusPanel(); }, { ariaLabel: `Read about ${s.title}` }))));
const what = () => [
  make('p', {}, LINES),
  make('p', {}, 'None of the agents that made the songs ever heard them. That is where the name comes from. Another Claude agent wrote the prompts from what Aaron wanted to try, so the “I” in a prompt isn\'t necessarily him. They differ on purpose: the shortest has 24 words, the longest almost 2,000.'),
  make('p', {}, 'Listen to any song and read its prompt. If you like something, find out what in the prompt made it, and make your own version.'),
  make('p', {}, `The set plays a part of every song, ${Math.round(duration / 60)} minutes in all. “Play the whole song” opens one of them from its start, with its words and the prompt it grew from. The set waits, and goes on at the same second.`),
  small.matches && songs.some((s) => s.scene) && make('p', {}, 'On a phone every song has one picture. On a computer the pictures move.'),
  ...(small.matches ? [] : [
    make('h3', {}, 'Keys'),
    make('dl', { className: 'keys' }, ...[['Space', 'Pause and go on'], ['Left, right', 'The song before, the next song'], ['Enter', 'Play the whole song'], ['Escape', 'Back to the set']].flatMap(([k, v]) => [make('dt', {}, k), make('dd', {}, v)]))]),
];

$('close').onclick = close;
$('copy').onclick = async () => {
  const url = `${location.origin}${location.pathname}#${songs[open.i].slug}/whole`;
  try { await navigator.clipboard.writeText(url); write($('copy'), 'Link copied'); } catch { write($('copy'), url); }
};
addEventListener('popstate', () => { const p = history.state?.panel; if (p) show(p, true); else if (open) shut(); else if (location.hash) follow(); });

// ---- the opening ----
let front = '';
const resting = () => !begun || over;
function opening() {
  const back = refusal ? at() : asked ? null : remembered(), key = [over, refusal, asked?.nn, !!back].join();
  if (key === front) return;
  front = key;
  const from = back !== null && make('button', { className: 'pill main', onclick: () => playSet(back) }, `Go on at ${clock(back)}, `, ...named(short(rowAt(back).s)));
  const first = (label, main) => make('button', { className: main ? 'pill main' : 'pill', onclick: () => playSet(0, true) }, label);
  const all = make('button', { className: 'pill', onclick: () => { ask('all'); } }, 'All songs');
  $('ways').replaceChildren(...(over ? [first('Play again', true), all]
    : from ? [from, first('Play from the start'), all]
      : asked ? [make('button', { className: 'pill main', onclick: () => playSet(asked.at, true) }, 'Play from “', ...named(short(asked)), '”'), first('Play from the start'), all]
        : [first('Play', true), all]));
}
// The browser would not let the sound begin by itself: the visitor is asked, at the second the set stands at.
function refused() {
  leave();
  begun = false;
  refusal = true;
  draw();
}

// ---- keys ----
document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape' && open) { e.preventDefault(); return close(); }
  const on = e.target.closest?.('button, a, input, summary, .table');
  if (e.key === ' ' && !on) { e.preventDefault(); toggle(); }
  if (!begun || over) return;
  if (e.key === 'Enter' && !on && !whole) { e.preventDefault(); playWhole(now()); }
  if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.target.closest?.('input, .table')) { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); }
});

// ---- begin ----
for (const a of [set, song]) for (const type of ['play', 'playing', 'pause', 'ended', 'error', 'waiting', 'seeked', 'loadedmetadata']) a.addEventListener(type, draw);
if ('mediaSession' in navigator) for (const [name, go] of [['previoustrack', () => step(-1)], ['nexttrack', () => step(1)], ['play', () => { if (!sounding(player())) toggle(); }], ['pause', () => player().pause()]]) navigator.mediaSession.setActionHandler(name, go);

// #small-towels: the set waits at that song. #small-towels/whole and /about: its sheet lies open as well.
function follow() {
  const [slug, deep] = decodeURIComponent(location.hash.slice(1)).split('/'), s = songs.find((x) => x.slug === slug);
  if (!s) return null;
  if (!sounding(player())) { asked = s; if (!begun) seek(s.at, true); }
  if (deep) show({ kind: 'song', i: s.i }, true);
  draw();
  return s;
}
const ours = history.state?.panel, arriving = window.aoCarryOn?.arriving;
if (ours) show(ours, true);                                 // somebody reloads, or comes back to it: the set stays where it was
const linkedTo = ours ? null : follow();
if (!linkedTo && !ours && !arriving) { const t = remembered(); if (t !== null) want = t; }
if (arriving?.play && arriving.v > 0) { begun = true; body.classList.remove('opening'); }
window.aoCarryOn?.({ audio: set, time: at, seek: (t) => seek(t), stay: !!linkedTo, refused });
if (arriving && !arriving.play && !linkedTo && arriving.t > 20) { refusal = true; }
draw();
requestAnimationFrame(frame);
window.aoNone = { stage, songs, rows, set, song, at, fit };       // to look at from outside: nothing on the page uses it
