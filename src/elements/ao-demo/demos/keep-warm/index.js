// How Keep Warm was made, for AO-123: <ao-demo name="keep-warm" part="…"> mounts one of seven parts, each a thing to
// press under its own heading in the post. sound.js holds the sound they share; tune.js is the melody editor.
import { ctx, deckFor, halt, one, press, swap } from './sound.js';
import { effects } from './effects.js';
import { singing } from './singing.js';
import { tracks } from './tracks.js';
import { tune } from './tune.js';
import { players } from './players.js';
import data from './data.json';

const clip = (file, label) => `<button type="button" class="kw-clip" data-one="${file}">${label}</button>`;
const group = (files, labels, pad) => `<div class="kw-row" data-swap="${files}"${pad == null ? '' : ` data-pad="${pad}"`}>` +
  labels.map((l) => `<button type="button" class="kw-clip">${l}</button>`).join('') + '</div>';

const TAKES = ['[screaming with joy] I LOVE THIIIS!', '[screaming with joy] I LOVE THIIIS!', '[screaming with joy] I LOVE THIIIIIS!',
  '[at the top of her lungs, holding the last word] I LOVE THIIIIIIIIIIS!', '[ecstatic scream, singing it] I love THIIIIIIS!',
  '[shouting happily, long vowel] I! LOVE! THIIIIIS!'];

const voices = {
  title: 'The voices of Keep Warm',
  html: `<h3>Six tries at one line</h3><div class="kw-takes">${TAKES.map((t, i) => `<div><p class="kw-said">${t}</p>${clip('take' + (i + 1), i === 1 ? 'Try 2, on the record' : 'Try ' + (i + 1))}</div>`).join('')}</div>
    <h3>One line in seven places</h3><p>Switch while the Player talks.</p>${group('room_dry,room_commentator,room_phone,room_radio,room_across_room,room_bathroom,room_through_floor',
    ['As recorded', 'Commentary box', 'Phone', 'Radio', 'Across the kitchen', 'Bathroom', 'Through the floor'], 0)}
    <h3>Four auditions for the Director</h3><div class="kw-row">${clip('cast_kate', 'Got the part')}${clip('cast_cork', 'Second voice')}${clip('cast_alba', 'Third voice')}${clip('cast_sheena', 'Fourth voice')}</div>`,
  setup: (deck, $) => ({ after: () => one(deck, $('[data-one=take2]'), { after: () => one(deck, $('[data-one=take4]')) }) }),
};

const mixing = {
  title: 'Mixing Keep Warm',
  html: `<h3>The whole polish, off and on</h3><p>Both are set to the same loudness, so listen for clearer voices and drums.</p>${group('master_off,master_on', ['Raw mix', 'Finished'])}
    <h3>The bass ducks under each kick</h3>${group('carve_off,carve_on,carve_diff', ['Off', 'On', 'Only the difference'])}
    <h3>The band makes room for talking</h3><p>Only the part of the sound that hides words gets quieter.</p>${group('duck_off,duck_on,duck_diff', ['Off', 'On', 'Only the difference'])}`,
  setup: (deck, $) => {
    const row = $('[data-swap^=master]');
    return { after: () => { swap(deck, row, 0); deck.later(5000, () => swap(deck, row, 1)); } };
  },
};

const PARTS = { tracks, tune, players, singing, voices, effects, mixing };
const ORDER = Object.keys(PARTS);

export function mount(host, part) {
  const it = PARTS[part];
  if (!it) return null;
  const root = document.createElement('div'), n = ORDER.indexOf(part);
  root.className = 'kw kw-' + part;
  root.innerHTML = it.html + `<div class="kw-foot"><button type="button" class="kw-clip kw-tell">Let the Player explain</button><p class="kw-say" role="status"></p></div>`;
  host.replaceChildren(root);
  const $ = (s) => root.querySelector(s);
  const story = { file: 'n' + (n + 1), cap: data.cap[n] };
  const deck = deckFor(host, root, it.title, story);
  const more = it.setup(deck, $, data) || {};
  deck.tellWith(more);
  for (const b of root.querySelectorAll('[data-one]')) {
    press(b, false);
    b.onclick = deck.user(() => one(deck, b, more.oneOpts?.(b)));
  }
  for (const row of root.querySelectorAll('[data-swap]')) {
    row.querySelectorAll('button').forEach((b, i) => { press(b, false); b.onclick = deck.user(() => swap(deck, row, i)); });
  }
  return { destroy() { deck.stop(); more.destroy?.(); if (ctx()) halt(); } };
}
