// A row for each sound in one Night Shift record. Only the first two rows are original
// source samples. The PA is a passage of the record, complete with whatever plays behind it.
import { h } from '../../../_lib/dom.js';
import { fmtTime } from '../../../_lib/time.js';
import songs from './songs.json';
import { player } from './player.js';

const base = '/labs/strange-signals/';
const media = base + 'media/records/';
const span = (cls, text) => h('span', { class: 'ns-' + cls, text });
const button = (cls, label, run, ...content) => h('button', {
  type: 'button', class: 'ns-' + cls, 'aria-label': label, onclick: run,
}, ...content);

// Each trace is 72 RMS levels measured from the indicated passage, scaled per row, a to y.
function envelope(trace) {
  const path = [...trace].map((code, i) => {
    const y = 1 + code.charCodeAt(0) - 97;
    return 'M' + (2 + 4 * i) + ' ' + (26 - y) + 'v' + (2 * y);
  }).join('');
  const svg = '<svg viewBox="0 0 288 52" preserveAspectRatio="none"><path stroke="currentColor" stroke-width="2.5" d="' + path + '"/></svg>';
  const strip = h('span', { class: 'ns-trace', 'aria-hidden': 'true' });
  strip.innerHTML = svg + svg;
  return strip;
}

function strip(song, i, deck) {
  const label = [song.effect, song.voice, 'Coded PA', 'Band only', 'Final mix'][i];
  const detail = ['Generated effect', 'Generated singing', song.line, 'Instrumental cut', 'From ' + fmtTime(song.cue)][i];
  const file = ['field', 'vocal', 'master', 'band', 'master'][i];
  const duration = song.lengths[i] ?? song.duration;
  const offset = i === 2 ? song.call[0] : 0;
  const cue = i === 4 ? song.cue : 0;
  const play = button('play', 'Play ' + label, () => deck.toggle(row), span('mark'),
    h('span', {}, span('name', label + (i === 2 ? ' clip' : '')), span('detail', detail)));
  const range = h('input', { type: 'range', min: 0, max: duration, step: i === 4 ? 1 : 0.05, 'aria-label': 'Seek ' + label });
  const wave = h('div', { class: 'ns-wave' }, envelope(song.trace[i]), range);
  const clock = span('clock');
  const el = h('div', { class: 'ns-row', 'data-sound': file }, play, wave, clock);
  const row = {
    el, label, duration, offset, cut: i === 2, title: song.title + ' · ' + label,
    src: media + song.id + '-' + file + '-v1.mp3',
    show(action) {
      el.dataset.action = action;
      play.setAttribute('aria-label', action + ' ' + label);
    },
    move(time) {
      row.time = Math.min(time, duration);
      range.value = String(row.time);
      range.setAttribute('aria-valuetext', duration < 4 ? time.toFixed(1) + ' of ' + duration.toFixed(1) + ' seconds'
        : fmtTime(time) + ' of ' + fmtTime(duration));
      wave.style.setProperty('--played', (100 * row.time / duration).toFixed(2) + '%');
      clock.textContent = duration < 4 ? row.time.toFixed(1) + 's' : fmtTime(row.time);
    },
    reset() {
      row.show('Play');
      row.move(cue);
      clock.textContent = duration < 4 ? duration.toFixed(1) + 's' : fmtTime(Math.round(duration));
    },
  };
  row.reset();
  range.addEventListener('input', () => deck.seek(row, Math.min(duration - 0.04, range.valueAsNumber)));
  return row;
}

export function mount(host) {
  const message = h('div', { class: 'ns-message', role: 'status' });
  const deck = player(host, text => { message.textContent = text; });
  const cover = h('img', { class: 'ns-art', alt: '', width: 160, height: 90, 'data-no-zoom': true });
  cover.onerror = () => { cover.hidden = true; };
  const count = span('count');
  const title = span('title');
  const select = h('select', { 'aria-label': 'Choose a Night Shift song' },
    songs.map(song => h('option', { value: song.id, text: song.id + '  ' + song.title })));
  const head = h('div', { class: 'ns-head' }, cover,
    h('div', { class: 'ns-caption' }, count, h('label', { class: 'ns-pick' }, title, select)),
    h('div', { class: 'ns-turn' }, button('back', 'Previous song', () => shift(-1)),
      button('next', 'Next song', () => shift(1))));
  const rows = h('div', { class: 'ns-strips' });
  const note = span('note');
  const link = h('a', { class: 'ns-link', text: 'Open song ↗' });
  let mix;
  const jump = button('cue', '', () => deck.cue(mix));
  const desk = h('div', { class: 'ns-desk', role: 'group', 'aria-label': 'Night Shift listening desk' },
    head, rows, message, h('div', { class: 'ns-foot' }, jump, note, link));

  function shift(step) { show((select.selectedIndex + songs.length + step) % songs.length); }
  function show(index) {
    deck.stop();
    message.textContent = '';
    const song = songs[index];
    select.selectedIndex = index;
    count.textContent = 'Night Shift  ·  ' + song.id + ' / 09';
    title.textContent = song.title;
    cover.hidden = false;
    cover.src = media + song.id + '-poster-v1.webp';
    const tracks = song.trace.map((_, i) => strip(song, i, deck));
    rows.replaceChildren(...tracks.map(t => t.el));
    mix = tracks[4];
    jump.textContent = fmtTime(song.cue);
    jump.setAttribute('aria-label', 'Play the mix from ' + jump.textContent);
    note.textContent = song.note;
    link.href = base + 'records/' + song.id + '/';
    link.setAttribute('aria-label', 'Open song ' + song.title);
  }
  select.onchange = () => show(select.selectedIndex);
  show(songs.findIndex(song => song.id === '07'));
  host.replaceChildren(desk);
  window.addEventListener('pagehide', deck.stop);
  return { destroy() {
    deck.stop();
    window.removeEventListener('pagehide', deck.stop);
  } };
}
