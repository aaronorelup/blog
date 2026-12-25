// Part 4: a spoken line, cut into syllables and put on three written tunes.
import { one } from './sound.js';

const SYL = ['Vous', 'ap', 'pe', 'lez', 'ça', 'une', 'goutte'];
const ON = [[0.288, 0.28], [0.577, 0.28], [0.865, 0.28], [1.154, 0.56], [1.731, 0.28], [2.019, 0.28], [2.308, 1.399]];
const MEL = { mine: [58, 62, 65, 69, 67, 65, 62], up: [53, 55, 57, 58, 60, 62, 65], low: [70, 69, 65, 62, 60, 57, 53] };
const clip = (file, label, mel) => `<button type="button" class="kw-clip" data-one="${file}"${mel ? ` data-mel="${mel}"` : ''}>${label}</button>`;

export const singing = {
  title: 'Speech turned into singing',
  html: `<h3>1. All ElevenLabs was asked for</h3><p class="kw-said">[singing slowly, each syllable clear and separate] Vous appelez ça une goutte ?</p>
    <div class="kw-row">${clip('s04raw2', 'What came back')}<span class="kw-note">French for "You call that a drop?"</span></div>
    <h3>2. Every syllable moved onto a written note</h3><svg class="kw-syl" role="img" aria-label="The seven syllables placed on notes">${SYL.map((s) => `<g><rect height="20" rx="5"/><text y="-6">${s}</text></g>`).join('')}</svg>
    <div class="kw-row">${clip('sung_mine', 'Up and over', 'mine')}${clip('sung_up', 'Climbing', 'up')}${clip('sung_low', 'Falling', 'low')}</div>
    <h3>3. Dressed up</h3><div class="kw-row">${clip('sung_offduty', 'Off-duty robot')}${clip('sung_bassline', 'As a bassline')}${clip('sung_huge', 'Huge')}${clip('sung_insong', 'In the real song')}</div>`,
  setup(deck, $) {
    const svg = $('.kw-syl'), gs = [...svg.children];
    let mel = 'mine';
    const place = (m) => {
      mel = m;
      const w = svg.clientWidth || 400;
      svg.setAttribute('viewBox', `0 0 ${w} 210`);
      gs.forEach((g, i) => {
        g.style.transform = `translate(${10 + (ON[i][0] / 3.85) * (w - 20)}px,${28 + (70 - MEL[m][i]) * 9}px)`;
        g.firstChild.setAttribute('width', Math.max(12, (ON[i][1] / 3.85) * (w - 20) - 3));
      });
    };
    const lit = (t) => gs.forEach((g, i) => g.classList.toggle('hit', t >= ON[i][0] && t < ON[i][0] + ON[i][1]));
    const oneOpts = (b) => (b.dataset.mel ? { start: () => place(b.dataset.mel), tick: lit } : {});
    const ro = new ResizeObserver(() => place(mel));
    ro.observe(svg);
    const sung = $('[data-mel=mine]');
    return { oneOpts, after: () => one(deck, $('[data-one=s04raw2]'), { after: () => one(deck, sung, oneOpts(sung)) }), destroy: () => ro.disconnect() };
  },
};
