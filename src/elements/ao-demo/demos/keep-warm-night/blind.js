// Two tests the reader takes without knowing which is which: four tunes for one song, and ten moments before and after.
import { halt, one, playing, press } from '../keep-warm/sound.js';
import { M, bundle } from './play.js';
import data from './data.json';

const T = data.tunes, LO = 68, HI = 86;
const roll = (notes) => `<svg viewBox="0 0 320 60" preserveAspectRatio="none" aria-hidden="true">${notes.map(([b, d, p]) => `<rect x="${b * 20 + 1}" y="${((HI - p) / (HI - LO) * 54).toFixed(1)}" width="${(d * 20 - 2).toFixed(1)}" height="6" rx="2"/>`).join('')}</svg>`;

export const tunes = {
  title: 'Four tunes for one song',
  html: `<div class="kn-tunes">${T.map((t, i) => `<div class="kn-tune"><button type="button" class="kw-clip" data-one="${M}tunes/${t.file}">Tune ${i + 1}</button>${roll(t.notes)}<button type="button" class="kn-pick">Pick</button><p hidden>${t.who}</p></div>`).join('')}</div>
    <p class="kn-out" role="status">Pick the one you'd still be humming tomorrow.</p>`,
  setup(deck, $) {
    const rows = [...deck.root.querySelectorAll('.kn-tune')], out = $('.kn-out');
    const reveal = (i) => {
      rows.forEach((r, j) => { r.classList.toggle('mine', i === j); r.classList.toggle('won', !!T[j].won); r.querySelector('p').hidden = false; press(r.querySelector('.kn-pick'), i === j); });
      out.textContent = i < 0 ? '' : T[i].won ? 'That\'s the one on the record.' : T[i].last ? 'Both judges put that one last. I won\'t tell anyone.' : 'A good one. The record uses tune ' + (T.findIndex((t) => t.won) + 1) + '.';
    };
    rows.forEach((r, i) => { r.querySelector('.kn-pick').onclick = deck.user(() => reveal(i)); });
    const play = (i) => () => one(deck, rows[i].querySelector('button'));
    return { cues: data.at.tunes.map(([t, i]) => [t, i < 0 ? () => reveal(-1) : play(i)]) };
  },
};

export const tests = {
  title: 'Before and after',
  html: `<div class="kn-test"><p class="kn-which"></p>
    <div class="kn-ab"><button type="button" class="kw-clip">Version 1</button><button type="button" class="kw-clip">Version 2</button></div>
    <div class="kw-row kn-vote"><button type="button">1 is better</button><button type="button">2 is better</button><button type="button">Can't tell</button></div>
    <p class="kn-out" role="status"></p>
    <ol class="kn-dots" aria-hidden="true">${data.pairs.map(() => '<li></li>').join('')}</ol>
    <div class="kw-row"><button type="button" class="kn-next" hidden></button></div></div>`,
  setup(deck, $) {
    const P = data.pairs, ab = [...deck.root.querySelectorAll('.kn-ab button')], votes = [...deck.root.querySelectorAll('.kn-vote button')];
    const which = $('.kn-which'), out = $('.kn-out'), next = $('.kn-next'), dots = [...deck.root.querySelectorAll('.kn-dots li')];
    let n = 0, side = 0, got = [];
    const files = () => (P[n].flip ? ['final', 'first'] : ['first', 'final']).map((k) => `pairs/${P[n].id}_${k}`);
    const light = () => ab.forEach((b, i) => press(b, !!playing(deck) && i === side));
    const go = (i) => {
      side = i;
      const now = playing(deck);
      if (now?.vols) { now.vols(); light(); return; }
      bundle(deck, ab[0], files(), (k) => (k === side ? 1 : 0), {
        tick(t, len) { ab.forEach((b, j) => b.style.setProperty('--p', j === side ? Math.min(1, Math.max(0, t / len)) : 0)); },
        stop() { ab.forEach((b) => { b.style.setProperty('--p', 0); press(b, false); }); },
      }).then(light);
    };
    const paint = () => {
      const done = got[n] != null;
      which.innerHTML = `<b>${n + 1} of ${P.length}</b> ${P[n].title}, ${P[n].clock}`;
      votes.forEach((b, i) => { b.disabled = done; press(b, got[n]?.v === i); });
      out.textContent = '';
      next.hidden = !done;
      next.textContent = n + 1 < P.length ? 'Next one' : 'Start over';
      dots.forEach((d, i) => { d.className = got[i] ? ['old', 'new', 'same'][got[i].s] : i === n ? 'on' : ''; });
    };
    const vote = (v) => {
      const s = v === 2 ? 2 : (v === 1) !== !!P[n].flip ? 1 : 0;      // 0 the first complete version, 1 the release, 2 no difference
      got[n] = { v, s };
      paint();
      const sum = [0, 1, 2].map((k) => got.filter((g) => g?.s === k).length), all = got.filter(Boolean).length;
      out.textContent = `Version ${P[n].flip ? 1 : 2} is the finished record. ${P[n].what}` + (all > 1 ? ` Your score so far: finished ${sum[1]}, early ${sum[0]}, can't tell ${sum[2]}.` : '');
    };
    ab.forEach((b, i) => { b.onclick = deck.user(() => (playing(deck) && i === side ? deck.stop() : go(i))); });
    votes.forEach((b, i) => { b.onclick = deck.user(() => vote(i)); });
    next.onclick = deck.user(() => { deck.stop(); if (n + 1 < P.length) n++; else { n = 0; got = []; } side = 0; paint(); });
    paint();
    return { cues: data.at.tests.map(([t, i]) => [t, () => (i < 0 ? halt() : go(i))]) };
  },
};
