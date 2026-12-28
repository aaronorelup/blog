// The night Keep Warm was made, for AO-124: <ao-demo name="keep-warm-night" part="…"> mounts one of eight parts. The
// Player can explain any of them, or walk through them all (tour.js). The sound is the other demo's: ../keep-warm/sound.js.
import { ctx, deckFor, duck, halt, one, press } from '../keep-warm/sound.js';
import { M, subs } from './play.js';
import { bath, sax } from './scenes.js';
import { record } from './record.js';
import { spin } from './spin.js';
import { tests, tunes } from './blind.js';
import { enter, tourOf } from './tour.js';
import data from './data.json';

const clock = {
  title: 'The night on a clock',
  html: `<div class="kn-bars" role="img" aria-label="How much of the work happened in each 20 minutes. Most of it came before the first full record, at 3 hours 23 minutes.">${
    data.hours.map(([h, c, late]) => `<i class="${late ? 'late' : ''}" style="--h:${c}" title="${h}"></i>`).join('')}<b class="kn-mark" style="--x:${data.markAt}"><span>First full record</span></b></div>
    <p class="kn-axis"><span>0:00</span><span>6:40</span></p>
    <ol class="kn-steps">${data.steps.map(([t, h, d], i) => `<li data-i="${i}"><b>${t}</b><div><strong>${h}</strong> ${d}</div></li>`).join('')}</ol>`,
  setup(deck) {
    const li = [...deck.root.querySelectorAll('.kn-steps li')];
    const on = (i) => () => li.forEach((x, j) => x.classList.toggle('on', i === j));
    return { cues: data.at.clock.map((t, i) => [t, on(i)]), done: on(-1) };
  },
};

const asks = {
  title: 'Four things that come true',
  html: `<div class="kn-asks">${data.asks.map((a) => `<div class="kn-ask"><p class="kn-want">${a.want}</p><p>${a.got}</p><button type="button" class="kw-clip" data-one="${M + a.file}">${a.press}</button><p class="kn-sub" aria-hidden="true"></p></div>`).join('')}</div>`,
  setup(deck) {
    const cards = [...deck.root.querySelectorAll('.kn-ask')];
    const opts = (b) => {
      const card = b.closest('.kn-ask'), a = data.asks[cards.indexOf(card)];
      return { tick: subs(card.querySelector('.kn-sub'), data.cuts[a.file].said) };
    };
    const go = (i) => () => { const b = cards[i].querySelector('button'); one(deck, b, opts(b)); };
    return { oneOpts: opts, cues: data.at.asks.map((t, i) => [t, go(i)]) };
  },
};

const PARTS = { record, clock, asks, sax, tunes, spin, bath, tests };
const ORDER = Object.keys(PARTS);

export function mount(host, part) {
  const it = PARTS[part];
  if (!it) return null;
  const root = document.createElement('div');
  root.className = 'kw kn kn-is-' + part;
  root.innerHTML = it.html + `<div class="kw-foot"><button type="button" class="kw-clip kw-tell">${part === 'record' ? 'Let the Player walk you through it' : 'Let the Player explain'}</button><p class="kw-say" role="status"></p></div>`;
  host.replaceChildren(root);
  const $ = (s) => root.querySelector(s);
  const deck = deckFor(host, root, it.title, { file: M + 'tell/' + part, cap: data.cap[part] || [] });
  tourOf(deck, part, ORDER);
  const more = it.setup(deck, $) || {};
  const loud = (data.loud[part] || []).map(([t, v]) => [t, () => duck(v ? 0.75 : 0.2)]);     // the clips he makes room for are heard whole
  deck.tellWith({ cues: [...(more.cues || []), ...loud].sort((a, b) => a[0] - b[0]) });
  deck.over = more.done;
  for (const b of root.querySelectorAll('[data-one]')) {
    press(b, false);
    b.onclick = deck.user(() => one(deck, b, more.oneOpts?.(b)));
  }
  const leave = enter(part, deck);
  return { destroy() { leave(); deck.stop(); more.destroy?.(); if (ctx()) halt(); } };
}
