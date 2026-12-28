// Twelve bars of Spin on twelve tracks: mute, solo, build it up a bar at a time, and take every effect off.
import { begin, halt, load, loops, playing, press, ramp } from '../keep-warm/sound.js';
import { M } from './play.js';
import data from './data.json';

const L = data.spin.lanes, LEN = data.spin.len, PAD = data.spin.pad;
const wave = (pk) => `<svg viewBox="0 0 240 100" preserveAspectRatio="none" aria-hidden="true"><path d="${pk.map((v, i) => (v ? `M${i} ${50 - v / 2}h.7v${Math.max(1, v)}h-.7z` : '')).join('')}"/></svg>`;

export const spin = {
  title: 'Spin, track by track',
  html: `<div class="kw-row"><button type="button" class="kw-clip kw-main" data-play>Play all of it</button><button type="button" data-build>Build it up</button>${
    [['rhythm', 'Only rhythm'], ['tune', 'Only the tune'], ['voice', 'Only voices']].map(([k, l]) => `<button type="button" data-set="${k}">${l}</button>`).join('')}</div>
    <div class="kw-lanes">${L.map(([k, n, w, f]) => `<div class="kw-lane" data-k="${k}" style="--c:var(--${f})"><button type="button" class="kw-mute" aria-label="Mute ${n}">${n}<small>${w}</small></button>${wave(data.spin.peaks[k])}<button type="button" class="kw-solo" aria-label="Hear only ${n}">Solo</button></div>`).join('')}<div class="kw-head"><i></i></div></div>
    <div class="kw-row kn-mode" role="group"><button type="button" aria-pressed="true">Finished</button><button type="button" aria-pressed="false">No effects or edits</button></div>
    <p class="kw-note">Tap a name to mute it. Tap a waveform to jump there.</p>`,
  setup(deck, $) {
    const muted = new Set(), solo = new Set(), play = $('[data-play]'), build = $('[data-build]'), line = $('.kw-head i');
    const lanes = [...deck.root.querySelectorAll('.kw-lane')], kind = [...deck.root.querySelectorAll('.kn-mode button')];
    let raw = false, step = 0;                                    // step: how many lanes a build has let in, 0 = no build
    const hears = (k) => (step ? L.findIndex((l) => l[0] === k) < step : solo.size ? solo.has(k) : !muted.has(k));
    const paint = () => lanes.forEach((l, i) => {
      const k = l.dataset.k, now = playing(deck);
      l.classList.toggle('off', !hears(k));
      press(l.querySelector('.kw-mute'), muted.has(k));
      press(l.querySelector('.kw-solo'), solo.has(k));
      if (now) ramp(now.gains[i].gain, hears(k) ? 1 : 0);
    });
    const names = () => L.map((l) => `${M}spin/${l[0]}${raw ? '_raw' : ''}`);
    const start = (at = 0) => begin(deck, play, names(), (got) => {
      const S = loops(got, L.map((l) => (hears(l[0]) ? 1 : 0)), PAD, LEN, at);
      let was = at;
      press(play, true);
      play.textContent = 'Stop';
      line.style.display = 'block';
      return {
        gains: S.gains, pos: S.pos,
        stop() { S.stop(); press(play, false); press(build, false); play.textContent = 'Play all of it'; play.style.setProperty('--p', 0); line.style.display = 'none'; if (step) { step = 0; paint(); } },
        tick() {
          const q = S.pos();
          line.style.left = q * 100 + '%';
          play.style.setProperty('--p', q);
          if (step && step < L.length) { const n = q < was - 0.5 ? L.length : Math.min(L.length, 1 + Math.floor(q * 12)); if (n !== step) { step = n; paint(); } }
          was = q;
        },
      };
    });
    const go = () => { if (!playing(deck) && !play.classList.contains('wait')) start(); };
    const clear = () => { solo.clear(); muted.clear(); step = 0; };
    const only = (f) => { clear(); if (f) L.forEach((l) => { if (l[3] !== f) muted.add(l[0]); }); paint(); };
    const grow = () => { halt(); clear(); step = 1; paint(); press(build, true); start(); };
    const kindTo = async (r) => {
      raw = r;
      kind.forEach((b, i) => press(b, !!i === raw));
      if (!playing(deck)) return;
      await Promise.all(names().map(load)).catch(() => {});
      const now = playing(deck);
      if (now && raw === r) { const keep = step; const q = now.pos(); step = 0; start(q); step = keep; }
    };
    const flip = (set, k) => { step = 0; if (!set.delete(k)) set.add(k); };
    deck.again = () => start();
    play.onclick = deck.user(() => (playing(deck) ? halt() : (only(), start())));
    build.onclick = deck.user(() => (step ? halt() : grow()));
    kind.forEach((b, i) => { b.onclick = deck.user(() => { kindTo(!!i); go(); }); });
    for (const b of deck.root.querySelectorAll('[data-set]')) b.onclick = deck.user(() => { only(b.dataset.set); go(); });
    for (const l of lanes) {
      const k = l.dataset.k, svg = l.querySelector('svg');
      l.querySelector('.kw-mute').onclick = deck.user(() => { solo.clear(); flip(muted, k); paint(); go(); });
      l.querySelector('.kw-solo').onclick = deck.user(() => { flip(solo, k); paint(); go(); });
      svg.onclick = deck.user((e) => { const r = svg.getBoundingClientRect(); step = 0; paint(); start(Math.min(0.99, Math.max(0, (e.clientX - r.left) / r.width))); });
    }
    paint();
    const DO = { machine: () => { clear(); solo.add('machine'); paint(); start(); }, build: grow, raw: () => kindTo(true), done: () => kindTo(false), all: () => { only(); go(); }, stop: halt, voices: () => { only('voice'); go(); } };
    return { cues: data.at.spin.map(([t, k]) => [t, DO[k]]), done: () => { if (raw) kindTo(false); } };
  },
};
