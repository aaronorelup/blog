// Part 3: one recorded note, the keyboard made from a dozen of them, and a trumpet line typed and performed.
import { KITS, ctx, halt, hit, load, one, press, swap, wake } from './sound.js';

const NOTES = [[63, 'Eb'], [65, 'F'], [67, 'G'], [68, 'Ab'], [70, 'Bb'], [72, 'C'], [74, 'D'], [75, 'Eb']];

export const players = {
  title: 'The instruments of Keep Warm',
  html: `<h3>One recorded note, then a whole keyboard</h3><div class="kw-row"><button type="button" class="kw-clip" data-one="one_vibes">One note, as recorded</button></div>
    <div class="kw-row">${KITS.map((k) => `<button type="button" data-kit="${k[0]}">${k[1]}</button>`).join('')}</div>
    <div class="kw-pads">${NOTES.map(([p, n], i) => `<button type="button" data-p="${p}" aria-label="Play ${n}${i === 7 ? ', high' : ''}">${n}</button>`).join('')}</div><p class="kw-note" data-kitsay></p>
    <h3>The same tune, typed and performed</h3><p>The second trumpet has late vibrato, slides into notes and falls off the ends. Switch while it plays.</p>
    <div class="kw-row" data-swap="craft_plain,craft_performed" data-pad="0"><button type="button" class="kw-clip">Just the notes</button><button type="button" class="kw-clip">Performed</button></div>`,
  setup(deck, $) {
    let kit = 'vibes';
    const kits = [...deck.root.querySelectorAll('[data-kit]')];
    const pick = (k) => {
      kit = k;
      kits.forEach((b) => press(b, b.dataset.kit === k));
      $('[data-kitsay]').textContent = KITS.find((x) => x[0] === k)[2] + ' Tap the keys.';
    };
    const notes = async (list) => {
      halt();
      wake();
      const k = kit;
      try {
        const buf = await load('kit_' + k);
        list.forEach(([p, at, dur]) => hit(buf, k, p, ctx().currentTime + 0.01 + at, dur, 0.7));
        deck.say('');
      } catch { deck.say('That instrument didn\'t load. Press it again.'); }
    };
    kits.forEach((b) => { b.onclick = deck.user(() => { pick(b.dataset.kit); notes([[63, 0, 0.2], [67, 0.22, 0.2], [70, 0.44, 0.2], [75, 0.66, 0.9]]); }); });
    for (const b of deck.root.querySelectorAll('[data-p]')) b.onclick = deck.user(() => notes([[+b.dataset.p, 0, 0.7]]));
    pick('vibes');
    const row = $('[data-swap]');
    return {
      cues: [[3.2, () => one(deck, $('[data-one]'))]],
      after: () => { swap(deck, row, 0); deck.later(4500, () => swap(deck, row, 1)); },
    };
  },
};
