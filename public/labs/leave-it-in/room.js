'use strict';
// Everything on this page is a function of the playhead: draw(t) can be called with any t, in any order, and going
// back undoes it. Times come from score.js. The page's own moments are kept below as [track, share of that track].
(() => {
const S = window.SCORE, $ = id => document.getElementById(id), body = document.body;
const a = $('audio'), seek = $('seek'), gain = $('gain'), toggle = $('toggle');
const key = 'ao:tape:v1', file = a.getAttribute('src'), total = S.duration, tracks = S.tracks;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const limit = (n, lo, hi) => Math.min(Math.max(n, lo), hi);
const stamp = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const starts = tracks.map(x => x.start), ends = [...starts.slice(1), total];
const when = ([n, share]) => starts[n - 1] + share * (ends[n - 1] - starts[n - 1]);
const roll = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

/* moments ------------------------------------------------------------------------------------------------------- */
const M = Object.fromEntries(Object.entries({
  keep: [1, .266], back: [2, .392], backEnd: [2, .418], back2: [2, .44], back2End: [2, .46], thursday: [2, .445],
  window: [3, .125], print: [3, .5], early: [4, .667], moved: [4, .75], stop: [5, .225], rewind: [5, .4], rewound: [5, .5],
  hands: [5, .587], handsEnd: [5, .625], self: [5, .625], plug: [5, .806], scraps: [6, 0], torn: [7, .02],
  drop: [7, .108], hold: [7, .324], drop2: [7, .432], gabber: [7, .757], over: [7, .973], hush: [8, .486], turn: [8, .892],
  lift: [9, .543], open: [10, .254], wednesday: [10, .448], all: [10, .478], home: [10, .896]
}).map(([k, v]) => [k, when(v)]));
M.dawn = M.turn;
M.door = S.drawer.find(d => d.id === 'door')?.from ?? when([6, .65]);
const LASTING = ['keep', 'window', 'print', 'early', 'moved', 'stop', 'plug', 'torn', 'dawn', 'door', 'open', 'home'];
const between = (t, x, y) => t >= x && t < y;
const SCENES = [[0, 'night'], [starts[3], 'print'], [starts[5], 'scraps'], [starts[6], 'red'], [starts[7], 'far'], [M.turn, 'dawn'], [starts[9], 'day']];
const pick = (list, t) => { let i = 0; while (i + 1 < list.length && t >= list[i + 1]) i++; return i; };
const sceneTimes = SCENES.map(s => s[0]);

/* the log ------------------------------------------------------------------------------------------------------- */
const NAMES = { O: 'Ollie', I: 'Ike' };
const said = $('said'), lines = $('lines');
const firstOkay = S.cues.find(c => /^okay\. okay/i.test(c.text));
function chips(p, text, seed) {
  text.split(' ').forEach((w, i) => {
    const r = roll(seed + i * 3.7), c = el('span', 'chip' + (r > .72 ? ' k' : r < .22 ? ' z' : ''), w);
    c.style.setProperty('--r', (roll(seed + i) * 5 - 2.5).toFixed(1) + 'deg');
    c.style.setProperty('--y', (roll(seed * 2 + i) * .16 - .08).toFixed(2) + 'em');
    c.style.setProperty('--chip', ['#fff8e85c', '#ffe9c266', '#c99a6352', '#e8d0a86e'][Math.floor(roll(seed + i * 9) * 4)]);
    p.append(c, ' ');
  });
}
function row(cue, n) {
  const who = NAMES[cue.who] ?? (/^(ollie|ike)$/i.test(cue.who) ? cue.who : ''), track = pick(starts, cue.t) + 1;
  const li = el('li', who ? 'say ' + who.toLowerCase() : 'sung'), p = el('p');
  let time = cue.t;
  if (who) {
    if (track === 8 && firstOkay && /^\W*okay\W*$/i.test(cue.text)) { li.classList.add('spliced'); time = firstOkay.t; }
    li.append(el('time', '', stamp(time)), el('b', '', who));
    p.style.setProperty('--dx', (roll(n) * 5 - 1).toFixed(1) + 'px');
    p.style.setProperty('--dy', (roll(n + 50) * 2.4 - 1.2).toFixed(1) + 'px');
    p.style.setProperty('--tilt', (roll(n + 90) * .7 - .35).toFixed(2) + 'deg');
  } else if (/do your voice/i.test(cue.text)) {
    li.classList.add('signed');
    li.append(el('b', '', 'Ollie'));
  }
  if (/^(a{6,}h*|no{6,})\W*$/i.test(cue.text)) {
    li.classList.add('scream');
    p.append(el('span', 'sr', 'A long scream.'));
    const run = el('span');
    run.setAttribute('aria-hidden', 'true');
    [...cue.text].forEach((c, i) => {
      const x = el('i', '', c);
      x.style.cssText = `padding-right:${(i * .045).toFixed(2)}em;transform:translateY(${(Math.sin(i * .9) * i * .006).toFixed(3)}em) scale(${(1.18 - i * .014).toFixed(2)})`;
      run.append(x);
    });
    p.append(run);
  } else if (who === 'Ollie' && track === 1 && /^that's nice\.$/i.test(cue.text)) {
    li.classList.add('skip');
    for (const w of ["That's ", 'ni- ', 'ni- ', 'nice.']) p.append(el('span', '', w));
    p.querySelectorAll('span').forEach(x => { x.style.whiteSpace = 'pre'; });
  } else if (li.classList.contains('spliced')) {
    p.append(el('span', 'chip', 'O'), el('span', 'chip k', 'kay.'));
  } else if (who && (track === 6 || track === 7)) {
    chips(p, cue.text, n);
    if (/[A-Z]{4,}/.test(cue.text)) li.classList.add('loud');
  } else p.textContent = cue.text;
  if (!who && track === 10) li.classList.add('gilded');
  li.append(p);
  return li;
}
const entries = [
  ...tracks.map((x, i) => {
    const li = el('li', 'mv');
    li.append(el('span', '', `${i + 1}. ${x.title}`));
    return { t: x.start, li, head: true };
  }),
  ...S.cues.map((c, i) => ({ t: c.t, li: row(c, i), cue: c }))
].sort((x, y) => x.t - y.t || (y.head ? 1 : 0) - (x.head ? 1 : 0));
// One empty page while there is nothing to write down.
entries.push({ t: M.hush, li: el('li', 'blank'), head: true });
entries.sort((x, y) => x.t - y.t);
for (const e of entries) { e.li.hidden = true; if (e.li.className === 'blank') e.li.setAttribute('aria-hidden', 'true'); }
said.append(...entries.map(e => e.li));
const iLove = entries.findIndex(e => /^i love this part/i.test(e.cue?.text ?? '')), notMe = entries.findIndex(e => /that's not me/i.test(e.cue?.text ?? '') && e.t > starts[6]);
const later = S.cues.filter(c => pick(starts, c.t) > 5 && /^(help! some|ollie, i can't|ike!)/i.test(c.text));
later.slice(0, 3).forEach((c, i) => { document.querySelectorAll('.through span')[i].textContent = c.text; });

let shown = 0, follow = true;
const bottom = () => lines.scrollHeight - lines.clientHeight;
function pin(smooth) {
  if (!follow) return;
  // Whole lines only: the top of the page never cuts one in half.
  const line = parseFloat(getComputedStyle(lines).lineHeight) || 28;
  lines.scrollTo({ top: Math.floor((bottom() + 2) / line) * line, behavior: smooth && !still.matches ? 'smooth' : 'auto' });
}
function write(t, jumped) {
  let n = shown;
  while (n < entries.length && entries[n].t <= t) n++;
  while (n > 0 && entries[n - 1].t > t) n--;
  // For a while the next line is written down before it is said. Never more than one.
  if (n < entries.length && between(t, M.early, M.self) && !entries[n].head && entries[n].t - t < 2.8) n++;
  if (n === shown) return;
  for (let i = Math.min(n, shown); i < Math.max(n, shown); i++) {
    entries[i].li.hidden = i >= n;
    entries[i].li.classList.toggle('fresh', i < n && !jumped);
  }
  if (iLove >= 0 && notMe >= 0) entries[iLove].li.classList.toggle('disowned', n > notMe);
  shown = n;
  $('none').hidden = n > 1;
  if (follow) pin(!jumped); else $('latest').hidden = false;
}
function away() { if (bottom() - lines.scrollTop > 70) follow = false; }
lines.addEventListener('wheel', e => { if (e.deltaY < 0) follow = false; }, { passive: true });
lines.addEventListener('touchmove', away, { passive: true });
lines.addEventListener('pointerdown', () => { if (bottom() - lines.scrollTop < 70) return; follow = false; });
lines.addEventListener('keydown', e => { if (['ArrowUp', 'PageUp', 'Home'].includes(e.key)) follow = false; });
lines.addEventListener('scroll', () => {
  if (bottom() - lines.scrollTop < 48) { follow = true; $('latest').hidden = true; }
}, { passive: true });
$('latest').onclick = () => { follow = true; $('latest').hidden = true; pin(true); lines.focus({ preventScroll: true }); };
new ResizeObserver(() => pin(false)).observe(lines);

/* track sheet --------------------------------------------------------------------------------------------------- */
let settle = 0, want = null, live = false, leaving = false, oldVolume = 1, now = -1, scene = '', step = 0, last = 0, choice = null;
const position = () => want ?? Math.min(total, a.currentTime);
const rows = tracks.map((x, i) => {
  const li = el('li'), b = el('button'), num = el('b', '', String(i + 1)), name = el('span', 'name', x.title);
  b.type = 'button';
  b.append(num, name, el('time', '', stamp(x.start)));
  b.setAttribute('aria-label', `Play ${i + 1}, ${x.title}, at ${stamp(x.start)}`);
  b.onclick = () => jump(x.start, true);
  for (const ev of ['pointerenter', 'pointerleave', 'focus', 'blur']) b.addEventListener(ev, () => titles(position()));
  li.append(b);
  $('tracks').append(li);
  return { b, num, name, was: '' };
});
function lasting(i, t) {
  if (i === 1 && between(t, M.thursday, M.wednesday)) return 'Mixolydian Thursday';
  if (i === 6 && t >= starts[7]) return 'Help (Extended Extended Mix)';
  return tracks[i].title;
}
function titles(t) {
  const called = between(t, M.drop, M.hold) || between(t, M.drop2, M.gabber), everyone = between(t, M.gabber, M.over);
  rows.forEach((r, i) => {
    let text = lasting(i, t);
    if ((everyone || (called && (i === 2 || i === 5 || i === 7))) && i !== 6 && !r.b.matches(':hover,:focus-visible')) text = 'Help';
    const cls = [i === 2 && t >= starts[3] && 'aside', i === 3 && t >= M.early && 'double', i === 5 && t >= M.scraps && 'cut',
      i === 7 && t >= M.hush && 'apart', i === 8 && t >= M.lift && 'gilt'].filter(Boolean).join(' ');
    if (r.was === text + cls) return;
    r.was = text + cls;
    r.b.className = cls;
    if (cls.includes('cut') && text !== 'Help') r.name.replaceChildren(...[...text].map(c => c === ' ' ? ' ' : el('i', '', c)));
    else r.name.textContent = text;
  });
  rows[4].num.textContent = t >= M.stop ? '■' : '5';
  const back = between(t, M.back, M.backEnd) || between(t, M.back2, M.back2End);
  $('num').textContent = back ? 1 : now + 1;
  $('title').textContent = back ? tracks[0].title : lasting(now, t);
}

/* the drawer ---------------------------------------------------------------------------------------------------- */
const things = S.drawer.slice(0, 8), inside = $('inside'), pull = $('pull');
const TURN = [-9, 6, -3, 5, -7, 4, 3, -6];
const pads = things.map((d, i) => {
  const li = el('li'), b = el('button'), img = el('img'), label = el('span', 'label');
  li.dataset.key = i + 1;
  li.style.setProperty('--turn', TURN[i] + 'deg');
  li.style.setProperty('--when', [0, .375, .75][i % 3] * 1.94 - (i > 2 ? 1.94 : 0) + 's');
  b.type = 'button';
  img.alt = '';
  img.width = img.height = 280;
  img.draggable = false;
  img.src = `./${d.id}.webp`;
  img.onerror = () => { img.style.visibility = 'hidden'; };
  label.append(el('kbd', '', String(i + 1)), d.label);
  b.append(img, label);
  b.setAttribute('aria-label', d.label);
  b.setAttribute('aria-keyshortcuts', String(i + 1));
  // A finger or mouse sounds on the way down; a key or a screen reader only sends the click.
  let down = false;
  b.addEventListener('pointerdown', e => { if (e.button) return; down = true; hit(i); });
  b.addEventListener('click', e => { if (!e.detail || !down) hit(i); down = false; });
  li.append(b);
  b.hidden = true;
  $('pads').append(li);
  return { li, b, img, has: false };
});
let ctx, filter, level, open = false;
const takes = new Map(), playing = new Map();
function sound() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    level = ctx.createGain();
    filter.connect(level).connect(ctx.destination);
    wood(true);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
// A shut drawer is still made of wood.
function wood(now) {
  if (!ctx) return;
  const at = ctx.currentTime, v = a.muted ? 0 : a.volume;
  filter.frequency.setTargetAtTime(open ? 19000 : 420, at, now ? .001 : .09);
  level.gain.setTargetAtTime(v * (open ? .9 : .7), at, now ? .001 : .05);
}
function take(d) {
  if (!takes.has(d.id)) {
    takes.set(d.id, fetch(d.src).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); })
      .then(x => sound().decodeAudioData(x)).catch(e => { takes.delete(d.id); throw e; }));
  }
  return takes.get(d.id);
}
async function hit(i) {
  const p = pads[i], d = things[i];
  if (!p?.has) return;
  p.b.classList.add('hit');
  clearTimeout(p.up);
  p.up = setTimeout(() => p.b.classList.remove('hit'), 190);
  try {
    const c = sound(), buffer = await take(d);
    playing.get(i)?.();
    const s = c.createBufferSource(), g = c.createGain();
    s.buffer = buffer;
    s.connect(g).connect(filter);
    s.start();
    playing.set(i, () => { g.gain.setTargetAtTime(0, c.currentTime, .012); s.stop(c.currentTime + .08); });
    p.b.classList.remove('fail');
  } catch {
    p.b.classList.add('fail');
    $('status').textContent = d.label + ' would not play.';
  }
}
function drawer(t, jumped) {
  const names = [];
  things.forEach((d, i) => {
    const has = t >= d.from, p = pads[i];
    if (has) names.push(d.label.toLowerCase());
    if (has === p.has) return;
    p.has = has;
    if (!has && p.b.contains(document.activeElement)) pull.focus({ preventScroll: true });
    p.b.hidden = !has;
    p.li.classList.toggle('has', has);
    if (has && !jumped) arrive(d);
  });
  const text = names.join(', ') || 'empty';
  if ($('inventory').textContent !== text) $('inventory').textContent = text;
  // It opens by itself once. If you have already touched it on this side of that moment, your choice stands.
  const after = t >= M.open;
  if (choice && choice.after !== after) choice = null;
  const should = choice ? choice.open : after;
  if (should !== open || !pull.hasAttribute('aria-label')) slide(should);
  const say = `${open ? 'Shut' : 'Open'} the drawer. ${names.length ? 'Inside: ' + names.join(', ') : 'It is empty'}.`;
  if (pull.getAttribute('aria-label') !== say) pull.setAttribute('aria-label', say);
}
function slide(to) {
  open = to;
  inside.inert = !to;
  pull.setAttribute('aria-expanded', String(to));
  body.classList.toggle('drawer-open', to);
  $('hint').textContent = to ? 'Shut' : 'Open';
  wood();
}
function arrive(d) {
  $('status').textContent = d.label + ' is in the drawer.';
  if (still.matches || document.hidden) return;
  const img = el('img');
  img.src = `./${d.id}.webp`;
  img.alt = '';
  // Down the gap beside the paper, never across the lines someone is reading.
  const left = lines.getBoundingClientRect().right, right = document.querySelector('.box').getBoundingClientRect().left;
  img.style.setProperty('--at', (right > left ? (left + right) / 2 : innerWidth - 30) + 'px');
  img.onanimationend = img.onerror = () => { img.remove(); body.classList.remove('gulp'); };
  $('slot').append(img);
  body.classList.add('gulp');
}
pull.onclick = () => {
  choice = { open: !open, after: position() >= M.open };
  drawer(position(), true);
  if (open) things.forEach((d, i) => { if (pads[i].has) { sound(); take(d).catch(() => {}); } });
};

/* one draw for any t -------------------------------------------------------------------------------------------- */
const HOLD = ':hover,:focus-visible,:active';
function draw(t, jumped = Math.abs(t - last) > 1.5) {
  last = t;
  const i = pick(starts, t), s = SCENES[pick(sceneTimes, t)][1];
  if (jumped) {
    body.classList.add('quick');
    clearTimeout(settle);
    settle = setTimeout(() => body.classList.remove('quick'), 900);
  }
  if (s !== scene) {
    body.dataset.scene = scene = s;
    document.querySelector('meta[name=theme-color]').content = { night: '#101220', print: '#0d1019', scraps: '#15121a', red: '#1c0c0e', far: '#07080e', dawn: '#2a2433', day: '#fbf3e8' }[s];
  }
  for (const m of LASTING) body.classList.toggle('at-' + m, t >= M[m]);
  body.classList.toggle('at-hands', between(t, M.hands, M.handsEnd));
  body.classList.toggle('self', between(t, M.self, M.torn) || between(t, M.drop, M.hold) || between(t, M.drop2, M.over) || t >= M.open);
  body.style.setProperty('--bar', (i === 4 ? 1.455 : i === 9 ? 1.935 : 1.82) + 's');
  // A button never moves from under a hand.
  for (const [b, at] of [[$('next'), M.moved], [$('prev'), M.scraps]]) {
    if (b.classList.contains('moved') !== t >= at && !b.matches(HOLD)) b.classList.toggle('moved', t >= at);
  }
  if (i !== now) {
    rows[now]?.b.removeAttribute('aria-current');
    rows[i].b.setAttribute('aria-current', 'true');
    now = i;
    $('note').textContent = tracks[i].note;
    $('next').disabled = i === tracks.length - 1;
  }
  titles(t);
  write(t, jumped);
  drawer(t, jumped);
  if (document.activeElement !== seek || !seek.matches(':active')) seek.value = t;
  seek.style.setProperty('--fill', t / total * 100 + '%');
  const clock = stamp(t);
  if ($('at').textContent !== clock) {
    $('at').textContent = clock;
    seek.setAttribute('aria-valuetext', `${clock} of ${stamp(total)}, ${tracks[i].title}`);
    $('feed').style.setProperty('--full', Math.sqrt(.17 + .55 * (1 - t / total)).toFixed(3));
    $('wind').style.setProperty('--full', Math.sqrt(.17 + .55 * t / total).toFixed(3));
  }
  label(t);
}
function label(t) {
  const run = !a.paused && !a.ended, word = run ? (between(t, M.stop, M.turn) ? 'Stop' : 'Pause') : t >= total - .2 ? 'From the top' : 'Play';
  if ($('word').textContent !== word) $('word').textContent = word;
  $('glyph').setAttribute('d', !run ? 'M5 3l16 9-16 9z' : word === 'Stop' ? 'M5 5h14v14H5z' : 'M5 4h5v16H5zM14 4h5v16h-5z');
  body.classList.toggle('playing', run);
}

/* the clock ----------------------------------------------------------------------------------------------------- */
let frame = 0, prev = 0, spin = 0, angle = 0;
const discs = document.querySelectorAll('.reel img');
function loop(ms) {
  frame = 0;
  const dt = Math.min(.06, (ms - prev) / 1000 || 0), run = !a.paused && !a.ended, t = position();
  prev = ms;
  if (run) draw(t);
  if (!still.matches) {
    const back = between(t, M.rewind, M.rewound);
    const to = !run ? 0 : back ? (t < (M.rewind + M.rewound) / 2 ? -620 : 420) : scene === 'red' ? 210 : scene === 'far' ? 34 : 96;
    spin += (to - spin) * Math.min(1, dt * 3.4);
    angle = (angle + spin * dt) % 360;
    discs.forEach(d => { d.style.transform = `rotate(${angle.toFixed(2)}deg)`; });
    // "Rewind it." The log goes back too.
    if (run && back && follow) {
      const p = (t - M.rewind) / (M.rewound - M.rewind), up = p < .42 ? 1 - p / .42 : p < .56 ? 0 : (p - .56) / .44;
      lines.scrollTop = bottom() * (up * up * (3 - 2 * up));
      follow = true;
    }
  }
  if (run || Math.abs(spin) > 1) frame = requestAnimationFrame(loop);
}
const wake = () => { if (!frame) { prev = performance.now(); frame = requestAnimationFrame(loop); } };

/* player. The Music page's deck and this one share a playhead through the tab's session --------------------------- */
function save() {
  if (leaving || !live) return;
  const state = { track: file, t: a.ended ? 0 : limit(position(), 0, total - .02), v: a.muted ? 0 : a.volume, play: !a.ended && !a.paused, view: 'slim' };
  try { sessionStorage.setItem(key, JSON.stringify(state)); } catch { /* This page still works. */ }
}
function play() {
  live = true;
  $('problem').textContent = '';
  if (want != null && a.readyState) { a.currentTime = want; want = null; }
  a.play().then(wake).catch(e => {
    if (e.name !== 'AbortError' && e.name !== 'NotAllowedError') $('problem').textContent = 'It would not play. Try the MP3 link at the top.';
    label(position());
    save();
  });
}
function jump(t, run) {
  const at = limit(t, 0, total - .05);
  if (!follow) { follow = true; $('latest').hidden = true; }
  if (a.readyState) { want = null; a.currentTime = at; } else { want = at; if (run) a.preload = 'auto'; }
  draw(at, true);
  if (run) play();
}
function volume() {
  const v = a.muted ? 0 : a.volume;
  gain.value = v;
  gain.style.setProperty('--fill', v * 100 + '%');
  $('mute').setAttribute('aria-label', v ? 'Mute' : 'Unmute');
  $('wave').setAttribute('d', v ? 'M16 9q2.6 3 0 6M19 6q5 6 0 12' : 'M16 9l6 6M16 15l6-6');
  if (v) oldVolume = v;
  wood();
  save();
}
toggle.onclick = () => {
  if (!a.paused && !a.ended) return a.pause();
  if (a.ended || position() >= total - .2) jump(0, true); else play();
};
$('prev').onclick = () => jump(starts[position() - starts[now] > 4 ? now : Math.max(0, now - 1)], true);
$('next').onclick = () => { if (now < tracks.length - 1) jump(starts[now + 1], true); };
seek.max = total;
$('end').textContent = stamp(Math.round(total));
seek.oninput = () => jump(+seek.value, false);
seek.addEventListener('keydown', e => {
  const by = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -30, PageUp: 30 }[e.key];
  if (by) { e.preventDefault(); jump(position() + by, false); }
});
gain.oninput = () => { a.volume = +gain.value; a.muted = !a.volume; volume(); };
$('mute').onclick = () => {
  if (a.muted || !a.volume) { a.volume = oldVolume; a.muted = false; } else a.muted = true;
  volume();
};
a.onvolumechange = volume;
addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const n = /^(?:Digit|Numpad)([1-8])$/.exec(e.code);
  if (n) { if (!e.repeat) hit(n[1] - 1); return; }
  if (e.code === 'Space' && !e.repeat && !e.target.closest?.('button,a,input,summary')) { e.preventDefault(); toggle.click(); }
});
a.addEventListener('loadedmetadata', () => { if (want != null) { a.currentTime = want; want = null; } draw(position()); });
a.addEventListener('timeupdate', () => { if (!a.seeking) draw(position()); save(); });
a.addEventListener('error', () => { $('problem').textContent = 'The record would not load. Try the MP3 link at the top.'; label(position()); });
for (const ev of ['play', 'playing', 'pause', 'ended', 'seeked']) {
  a.addEventListener(ev, () => { draw(ev === 'ended' ? total : position()); wake(); save(); });
}
function restore() {
  leaving = false;
  let s;
  try { s = JSON.parse(sessionStorage.getItem(key)); } catch { /* Storage is optional. */ }
  if (s?.track === file && Number.isFinite(s.t) && Number.isFinite(s.v)) {
    live = true;
    a.volume = limit(s.v, 0, 1);
    a.muted = !s.v;
    jump(s.t, s.play === true);
  } else {
    live = false;
    draw(position(), true);
  }
  volume();
}
addEventListener('pagehide', () => { save(); leaving = true; a.pause(); });
addEventListener('pageshow', e => { if (e.persisted) restore(); });
restore();
})();
