// Two scenes taken apart: where the saxophone goes, and one line said under water.
import { playing, press } from '../keep-warm/sound.js';
import { bundle, subs } from './play.js';
import data from './data.json';

const mode = (opts) => `<div class="kw-row kn-mode" role="group">${opts.map((o, i) => `<button type="button" aria-pressed="${!i}">${o}</button>`).join('')}</div>`;
function modes(deck, start) {
  const btns = [...deck.root.querySelectorAll('.kn-mode button')];
  let at = 0;
  const set = (i) => { at = i; btns.forEach((b, j) => press(b, i === j)); playing(deck)?.vols?.(); };
  btns.forEach((b, i) => { b.onclick = deck.user(() => { set(i); if (!playing(deck)) start(); }); });
  return { get at() { return at; }, set };
}

export const sax = {
  title: 'The saxophone in the fridge',
  html: `<div class="kn-door">${data.sax.map(([t, h, d], i) => `<div class="kn-stop kn-s${i}"><b>${t}</b><button type="button" class="kw-clip">${h}</button><p>${d}</p></div>`).join('')}</div>
    ${mode(['With everything', 'Only the saxophone'])}<p class="kn-sub" aria-hidden="true"></p>`,
  setup(deck, $) {
    const stops = [...deck.root.querySelectorAll('.kn-stop')], sub = $('.kn-sub');
    let last = 0;
    const go = (i) => {
      last = i;
      stops.forEach((s, j) => s.classList.toggle('on', i === j));
      const lines = subs(sub, data.cuts[`sax/${i + 1}`].said, () => !m.at);
      bundle(deck, stops[i].querySelector('button'), [`sax/${i + 1}`, `sax/${i + 1}_only`], (k) => (k === m.at ? 1 : 0),
        { tick: lines, stop() { lines(-1); stops[i].classList.remove('on'); } });
    };
    const m = modes(deck, () => go(last));
    stops.forEach((s, i) => { s.querySelector('button').onclick = deck.user(() => (playing(deck)?.btn === s.querySelector('button') ? deck.stop() : go(i))); });
    return { cues: data.at.sax.map(([t, i, k]) => [t, () => { m.set(k); go(i); }]) };
  },
};

const W = 600, H = 110;
export const bath = {
  title: 'One line under water',
  html: `<svg class="kn-water" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="kn-deep"/><line y2="${H}"/></svg>
    <p class="kn-sub" aria-hidden="true"></p><div class="kw-row"><button type="button" class="kw-clip kw-main">Play the scene</button></div>
    ${mode(['Everything', 'Voices in the bathroom', 'Voices as recorded', 'Only the band'])}
    <p class="kw-note">The dark shape is the water. It rises where the bright part of the sound disappears.</p>`,
  setup(deck, $) {
    const b = data.cuts.bath.bright, n = b.length - 1, sub = $('.kn-sub'), line = $('line'), play = $('.kw-main'), box = $('svg');
    $('.kn-deep').setAttribute('d', `M0 ${H}` + b.map((v, i) => `L${(i / n * W).toFixed(1)} ${(8 + v * 0.9).toFixed(1)}`).join('') + `L${W} ${H}Z`);
    const lines = subs(sub, data.cuts.bath.said, (who) => (who === 'Singer' ? !m.at || m.at === 3 : m.at < 3));
    const go = () => bundle(deck, play, ['bath/all', 'bath/room', 'bath/raw', 'bath/band'], (k) => (k === m.at ? 1 : 0), {
      tick(t, len) { lines(t); const x = Math.max(0, t / len) * W; line.setAttribute('x1', x); line.setAttribute('x2', x); box.classList.add('on'); },
      stop() { lines(-1); box.classList.remove('on'); },
    });
    const m = modes(deck, go);
    play.onclick = deck.user(() => (playing(deck) ? deck.stop() : go()));
    return { cues: data.at.bath.map(([t, k]) => [t, () => { m.set(k); if (!playing(deck)) go(); }]) };
  },
};
