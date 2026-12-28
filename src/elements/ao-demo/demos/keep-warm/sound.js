// The sound both Keep Warm demos share (keep-warm and keep-warm-night): one audio context, the files by name, and one thing sounding at
// a time. It goes through claim(), so a part is one player like any other on the page (_core/player.js).
import { claim } from '../../../_core/player.js';
import { nowPlaying } from '../../../_core/now-playing.js';

const BASE = '/media/how-ai-made-a-20-minute-record-out-of-code/';
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const press = (b, on) => b.setAttribute('aria-pressed', on);

let ac, demo, talk, now = null, ticket = 0, frame = 0;
const bufs = new Map();

export const ctx = () => ac;
export const out = () => demo;
export const playing = (deck) => (now?.deck === deck ? now : null);

export function wake() {
  if (!ac) {
    try { navigator.audioSession.type = 'playback'; } catch { /* only Safari has it: sound with the ringer off */ }
    ac = new (window.AudioContext || window.webkitAudioContext)();
    demo = ac.createGain();
    talk = ac.createGain();
    demo.connect(ac.destination);
    talk.connect(ac.destination);
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
  return ac;
}

export function load(name) {
  if (!bufs.has(name)) {
    bufs.set(name, fetch((name[0] === '/' ? '' : BASE) + name + '.mp3')
      .then((r) => { if (!r.ok) throw Error(name); return r.arrayBuffer(); })
      .then((b) => wake().decodeAudioData(b))
      .catch((e) => { bufs.delete(name); throw e; }));
  }
  return bufs.get(name);
}

// How loud the demo is under a voice that is telling something.
export const duck = (v, t = 0.1) => ramp(demo.gain, v, t);

export const ramp = (gain, v, t = 0.03) => {
  gain.cancelScheduledValues(ac.currentTime);
  gain.setTargetAtTime(v, ac.currentTime, t);
};

function tick() {
  now?.tick?.();
  story?.tick();
  frame = now || story ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame) frame = requestAnimationFrame(tick); };

export function halt() {
  ticket++;
  if (!now) return;
  const old = now;
  now = null;
  old.stop();
  nowPlaying.update(old.deck.host);
}

// Loads what a button needs, then starts it. A newer press wins.
export async function begin(deck, btn, names, make) {
  halt();
  const mine = ticket;
  wake();
  claim(deck.host);
  btn?.classList.add('wait');
  try {
    const got = await Promise.all(names.map(load));
    if (mine !== ticket) return;
    now = make(got);
    now.deck = deck;
    deck.say('');
    run();
    nowPlaying.update(deck.host);
  } catch {
    if (mine === ticket) deck.say('That sound didn\'t load. Press it again.');
  } finally { btn?.classList.remove('wait'); }
}

// ---- the Player's narration: one short recording a part, with things that happen while it talks ----
let story = null;
export function hushStory() {
  if (!story) return;
  const s = story;
  story = null;
  s.src.onended = null;
  try { s.src.stop(); } catch { /* it never started */ }
  ramp(demo.gain, 1, 0.08);
  s.done();
}

// What each deck (one mounted part) can do.
export function deckFor(host, root, title, { file, cap }) {
  const line = root.querySelector('.kw-say');
  const btn = root.querySelector('.kw-tell');
  let timers = [], wanted = 0, cues = [], after = null;
  const deck = {
    host, root,
    say(t) { if (line.textContent !== t) line.textContent = t; },
    // A press of the reader's always beats the narration.
    user: (f) => (...a) => { deck.quiet(); return f(...a); },
    quiet() { wanted++; timers.forEach(clearTimeout); timers = []; if (story?.deck === deck) hushStory(); },
    tellWith(more) { cues = more.cues || []; after = more.after; },
    later(ms, f) { timers.push(setTimeout(f, ms)); },
    stop() { deck.quiet(); if (now?.deck === deck) halt(); },
  };
  async function tell() {
    if (story?.deck === deck) { deck.stop(); return; }
    hushStory();
    halt();
    deck.quiet();
    const mine = wanted;
    wake();
    claim(host);
    btn.classList.add('wait');
    let buf;
    try { buf = await load(file); } catch { deck.say('The narration didn\'t load. Press it again.'); return; } finally { btn.classList.remove('wait'); }
    if (mine !== wanted) return;
    const src = ac.createBufferSource(), t0 = ac.currentTime + 0.1;
    let fired = 0;
    src.buffer = buf;
    src.connect(talk);
    src.start(t0);
    ramp(demo.gain, 0.3, 0.1);
    press(btn, true);
    story = {
      deck, src,
      done() { press(btn, false); btn.style.setProperty('--p', 0); deck.say(''); nowPlaying.update(host); },
      tick() {
        const t = ac.currentTime - t0;
        btn.style.setProperty('--p', Math.max(0, Math.min(1, t / buf.duration)));
        const said = cap.filter((x) => x[0] <= t + 0.05).pop();
        if (said) deck.say(said[1]);
        while (fired < cues.length && cues[fired][0] <= t) cues[fired++][1]();
      },
    };
    src.onended = () => { hushStory(); if (deck.told) deck.told(); else if (after) deck.later(250, after); };
    run();
    nowPlaying.update(host);
  }
  deck.tell = tell;
  btn.onclick = tell;
  press(btn, false);
  Object.assign(host, {
    aoPlaying: () => now?.deck === deck || story?.deck === deck,
    aoPause: deck.stop,
    aoPlay: () => deck.again?.(),
    aoTitle: () => title,
  });
  return deck;
}

// ---- two kinds of button used all over ----
// data-one="file": plays it once. opts.start and opts.tick follow along.
export function one(deck, btn, opts = {}) {
  if (now?.btn === btn) { halt(); return null; }
  deck.again = () => one(deck, btn, opts);
  return begin(deck, btn, [btn.dataset.one], ([buf]) => {
    const s = ac.createBufferSource(), t0 = ac.currentTime + 0.03;
    s.buffer = buf;
    s.connect(demo);
    s.start(t0);
    press(btn, true);
    opts.start?.();
    const me = {
      btn,
      stop() { s.onended = null; try { s.stop(); } catch { /* over */ } press(btn, false); btn.style.setProperty('--p', 0); opts.tick?.(-1); },
      tick() { const t = ac.currentTime - t0; btn.style.setProperty('--p', Math.max(0, Math.min(1, t / buf.duration))); opts.tick?.(t); },
    };
    s.onended = () => { if (now === me) { halt(); opts.after?.(); } };
    return me;
  });
}

// Several files on one clock; the pressed button decides which is heard.
export function swap(deck, row, i) {
  const btns = [...row.querySelectorAll('button')], pad = +(row.dataset.pad ?? 0.1);
  const show = (k) => btns.forEach((b, j) => { press(b, j === k); if (j !== k) b.style.setProperty('--p', 0); });
  if (now?.row === row) {
    if (now.i === i) { halt(); return null; }
    now.i = i;
    now.gains.forEach((g, j) => ramp(g.gain, j === i ? 1 : 0, 0.012));
    show(i);
    return null;
  }
  deck.again = () => swap(deck, row, i);
  return begin(deck, btns[i], row.dataset.swap.split(','), (got) => {
    const len = Math.min(...got.map((b) => b.duration)) - 2 * pad, L = loops(got, got.map((_, j) => (j === i ? 1 : 0)), pad, len);
    show(i);
    return {
      row, i, gains: L.gains,
      stop() { L.stop(); show(-1); btns.forEach((b) => b.style.setProperty('--p', 0)); },
      tick() { btns[this.i].style.setProperty('--p', L.pos()); },
    };
  });
}

export function loops(got, vols, pad, len, at = 0, to = demo) {
  const t0 = ac.currentTime + 0.08;
  const parts = got.map((b, i) => {
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = b;
    s.loop = true;
    s.loopStart = pad;
    s.loopEnd = pad + len;
    g.gain.value = vols[i];
    s.connect(g).connect(to);
    s.start(t0, pad + at * len);
    return { s, g };
  });
  return {
    t0, gains: parts.map((p) => p.g),
    pos: () => (Math.max(0, ac.currentTime - t0) / len + at) % 1,
    stop() { parts.forEach((p) => { try { p.s.stop(); } catch { /* over */ } }); },
  };
}

// ---- the little keyboard: a file holds 12 notes, three semitones apart; the ones between are stretched ----
export const KITS = [
  ['vibes', 'Vibraphone', 'Recorded one note at a time, then stretched to the notes between.', 0.5, 0.9],
  ['rhodes', 'Electric piano', 'Recorded from a real Rhodes.', 0.4, 1],
  ['trumpet', 'Trumpet', 'Recorded, then rebuilt pulse by pulse so it can slide and bend.', 0.09, 1.35],
  ['strings', 'Violins', 'Recorded, then layered into a section.', 0.12, 1.4],
  ['whistle', 'Whistle', 'Pure math. Nobody whistled.', 0.08, 1.2],
  ['square', 'Game console', 'Pure math. The simplest sound a chip can make.', 0.05, 0.6],
];
const voices = new Set();
export function hit(buf, k, p, when, dur, vol = 0.5) {
  const kit = KITS.find((x) => x[0] === k), rel = kit[3], v = vol * kit[4];
  const i = Math.max(0, Math.min(11, Math.round((p - 56) / 3)));
  const s = ac.createBufferSource(), g = ac.createGain(), end = when + Math.min(dur, 2.1);
  s.buffer = buf;
  s.playbackRate.value = 2 ** ((p - 56 - 3 * i) / 12);
  g.gain.setValueAtTime(v, when);
  g.gain.setValueAtTime(v, end);
  g.gain.setTargetAtTime(0, end, rel / 3);
  s.connect(g).connect(demo);
  s.start(when, 0.1 + i * 2.75, 2.6 * s.playbackRate.value);
  s.stop(end + rel * 2);
  voices.add(s);
  s.onended = () => voices.delete(s);
}
export const hush = () => { voices.forEach((s) => { try { s.stop(); } catch { /* over */ } }); voices.clear(); };
