// The library uses the same player as the floating deck, with the album art and controls in the footer.
import { startDeck } from './tape.js';

export function mount(root) {
  const tracks = [...root.querySelectorAll('.mu-play')];
  const deck = root.querySelector('.mu-player');
  const toggle = deck.querySelector('.mu-toggle');
  const title = deck.querySelector('strong');
  const slider = deck.querySelector('input');
  const [elapsed, length] = deck.querySelectorAll('time');
  const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const panel = root.closest('.pc-inner');
  panel.insertBefore(deck, panel.querySelector('.pc-bar-foot'));
  let current;

  function sync(song, playing, message) {
    current = song && tracks.find(track => track.pathname === song.audio);
    deck.hidden = !current;
    for (const track of tracks) {
      const active = track === current && playing;
      track.classList.toggle('is-playing', active);
      track.setAttribute('aria-label', (active ? 'Pause ' : 'Play ') + track.dataset.title);
      const label = track.querySelector('.mu-label');
      if (label) label.textContent = active ? 'Pause' : 'Play set';
    }
    if (!current) return;
    toggle.classList.toggle('is-playing', playing);
    toggle.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    title.textContent = message || song.title;
    const cover = deck.querySelector('img');
    if (cover.getAttribute('src') !== current.dataset.cover) cover.src = current.dataset.cover;
  }
  function tick(t, duration) {
    elapsed.textContent = clock(t);
    length.textContent = clock(Math.round(duration));
    slider.max = duration;
    slider.value = t;
    slider.setAttribute('aria-valuetext', elapsed.textContent + ' of ' + length.textContent);
  }

  const unmute = deck.querySelector('.mu-unmute');
  const player = startDeck({ audio: deck.querySelector('audio'), sync, tick, unmute });
  unmute.addEventListener('click', () => {
    player.unmute();
    toggle.focus({ preventScroll: true });
  });
  for (const track of tracks) {
    track.setAttribute('role', 'button');
    track.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      player.select(track.pathname);
    });
    track.addEventListener('keydown', e => {
      if (e.key === ' ') { e.preventDefault(); if (!e.repeat) player.select(track.pathname); }
    });
  }
  toggle.addEventListener('click', player.toggle);
  slider.addEventListener('input', () => player.seek(Number(slider.value)));
  for (const button of deck.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => player.skip(Number(button.dataset.step)));
  }
  deck.querySelector('.mu-stop').addEventListener('click', () => {
    current?.focus({ preventScroll: true });
    player.close();
  });
}
