// Part 1: eight bars of Toast on twelve tracks, each with a mute and a solo.
import { begin, halt, loops, playing, press, ramp } from './sound.js';
import data from './data.json';

const LANES = [['kick', 'Kick drum', 'code, plus a real hit', 'rhythm'], ['drums', 'Drums', 'recorded kits', 'rhythm'],
  ['bass', 'Bass', 'recorded notes', 'rhythm'], ['keys', 'Electric piano', 'recorded notes', 'harmony'],
  ['guitar', 'Funk guitar', 'recorded notes', 'harmony'], ['machine', 'String machine', 'code, plus a real harp', 'harmony'],
  ['vibes', 'Vibraphone', 'recorded notes', 'tune'], ['strings', 'Violins', 'recorded notes', 'tune'],
  ['brass', 'Brass and flute', 'recorded notes', 'tune'], ['singing', 'Singing', 'speech put on notes', 'voice'],
  ['talk', 'Talking', 'ElevenLabs', 'voice'], ['kitchen', 'The toaster', 'recorded springs', 'voice']];
const BARS8 = 8 * 1.9354838709677435;
const wave = (pk) => `<svg viewBox="0 0 240 100" preserveAspectRatio="none" aria-hidden="true"><path d="${pk.map((v, i) => `M${i} ${50 - v / 2}h.7v${Math.max(1, v)}h-.7z`).join('')}"/></svg>`;

export const tracks = {
  title: 'Toast, track by track',
  html: `<div class="kw-row"><button type="button" class="kw-clip kw-main" data-play>Play the band</button>${
    [['all', 'Everything'], ['rhythm', 'Only rhythm'], ['harmony', 'Only chords'], ['tune', 'Only the tune'], ['voice', 'Only voices']]
      .map(([k, l]) => `<button type="button" data-set="${k}">${l}</button>`).join('')}</div>
    <div class="kw-lanes">${LANES.map(([k, n, w, f]) => `<div class="kw-lane" data-k="${k}" style="--c:var(--${f})"><button type="button" class="kw-mute" aria-label="Mute ${n}">${n}<small>${w}</small></button>${wave(data.peaks[k])}<button type="button" class="kw-solo" aria-label="Hear only ${n}">Solo</button></div>`).join('')}<div class="kw-head"><i></i></div></div>
    <p class="kw-note">Tap a name to mute it. Tap a waveform to jump there.</p>`,
  setup(deck, $) {
    const muted = new Set(), solo = new Set(), play = $('[data-play]'), line = $('.kw-head i');
    const lanes = [...deck.root.querySelectorAll('.kw-lane')];
    const hears = (k) => (solo.size ? solo.has(k) : !muted.has(k));
    const paint = () => lanes.forEach((l, i) => {
      const k = l.dataset.k;
      l.classList.toggle('off', !hears(k));
      press(l.querySelector('.kw-mute'), muted.has(k));
      press(l.querySelector('.kw-solo'), solo.has(k));
      const now = playing(deck);
      if (now) ramp(now.gains[i].gain, hears(k) ? 1 : 0);
    });
    const start = (at = 0) => begin(deck, play, LANES.map((l) => 'mix_' + l[0]), (got) => {
      const L = loops(got, LANES.map((l) => (hears(l[0]) ? 1 : 0)), 0.1, BARS8, at);
      press(play, true);
      play.textContent = 'Stop the band';
      line.style.display = 'block';
      return {
        gains: L.gains,
        stop() { L.stop(); press(play, false); play.textContent = 'Play the band'; play.style.setProperty('--p', 0); line.style.display = 'none'; },
        tick() { const q = L.pos(); line.style.left = q * 100 + '%'; play.style.setProperty('--p', q); },
      };
    });
    const only = (f) => { solo.clear(); muted.clear(); if (f !== 'all') LANES.forEach((l) => { if (l[3] !== f) muted.add(l[0]); }); paint(); };
    const go = () => { if (!playing(deck) && !play.classList.contains('wait')) start(); };
    const flip = (set, k) => { if (!set.delete(k)) set.add(k); };
    deck.again = () => start();
    play.onclick = deck.user(() => (playing(deck) ? halt() : start()));
    for (const b of deck.root.querySelectorAll('[data-set]')) b.onclick = deck.user(() => { only(b.dataset.set); go(); });
    for (const l of lanes) {
      const k = l.dataset.k, svg = l.querySelector('svg');
      l.querySelector('.kw-mute').onclick = deck.user(() => { solo.clear(); flip(muted, k); paint(); go(); });
      l.querySelector('.kw-solo').onclick = deck.user(() => { flip(solo, k); paint(); go(); });
      svg.onclick = deck.user((e) => { const r = svg.getBoundingClientRect(); start(Math.min(0.99, Math.max(0, (e.clientX - r.left) / r.width))); });
    }
    paint();
    const drop = (...ks) => () => { ks.forEach((k) => muted.add(k)); paint(); };
    return { cues: [[0.2, () => { only('all'); start(); }], [7.4, drop('drums')], [8.2, drop('strings', 'brass')], [9, drop('keys', 'guitar', 'machine')], [9.8, drop('talk', 'singing', 'kitchen')]] };
  },
};
