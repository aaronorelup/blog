// The library uses the same player as the floating deck, with the album art and controls in the footer. The building
// around it (scripts/house/) hears what is on through mu:sync and mu:tick on the view, and asks with mu:play.
import { startDeck } from './tape.js';

export function mount(root) {
  const tracks = [...root.querySelectorAll('.mu-play')];
  const others = [...root.querySelectorAll('[data-play]')];   // the roof's button, the tapes in the vending machine
  const skipTo = document.createElement('a');
  const deck = root.querySelector('.mu-player');
  const toggle = deck.querySelector('.mu-toggle');
  const title = deck.querySelector('strong');
  const slider = deck.querySelector('input');
  const [elapsed, length] = deck.querySelectorAll('time');
  const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const panel = root.closest('.pc-inner');
  panel.insertBefore(deck, panel.querySelector('.pc-bar-foot'));
  let current;
  const tell = (type, detail) => root.dispatchEvent(new CustomEvent(type, { detail }));

  let last = { file: null, playing: false };
  function sync(song, playing, message) {
    current = song && tracks.find(track => track.pathname === song.audio);
    deck.hidden = skipTo.hidden = !current;
    last = { file: current ? song.audio : null, playing: !!current && playing };
    tell('mu:sync', last);
    for (const track of tracks) {
      const active = track === current && playing;
      track.classList.toggle('is-playing', active);
      track.setAttribute('aria-label', (active ? 'Pause ' : 'Play ') + track.dataset.say);
      const label = track.querySelector('.mu-label');
      if (label) { label.dataset.rest ??= label.textContent; label.textContent = active ? 'Pause' : label.dataset.rest; }
    }
    for (const el of others) {
      const active = playing && !!current && el.dataset.play === song.audio;
      el.classList.toggle('is-playing', active);
      const words = el.querySelector('[data-title]');
      if (words) words.textContent = (active ? 'Pause ' : 'Play ') + words.dataset.title;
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
    tell('mu:tick', { t, duration });
  }

  const unmute = deck.querySelector('.mu-unmute');
  const player = startDeck({ audio: deck.querySelector('audio'), sync, tick, unmute });
  unmute.addEventListener('click', () => {
    player.unmute();
    toggle.focus({ preventScroll: true });
  });
  for (const el of [...tracks, ...others]) {
    const file = el.dataset.play ?? el.pathname;
    if (el.localName === 'a') el.setAttribute('role', 'button');
    el.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      player.select(file);
    });
    el.addEventListener('keydown', e => {
      if (e.key === ' ') { e.preventDefault(); if (!e.repeat) player.select(file); }
    });
  }
  // The player is the last thing on a long page, so while it is open there is a way to it from the top.
  Object.assign(skipTo, { className: 'skip', href: '#', textContent: 'Skip to the player', hidden: deck.hidden });
  skipTo.addEventListener('click', e => { e.preventDefault(); toggle.focus(); });
  document.querySelector('.skip')?.after(skipTo);
  // Through a door that slides open the recording comes up with it, not all at once. A press on anything louder ends that.
  const sound = deck.querySelector('audio');
  let rising = false;
  function swell() {
    if (rising || !sound.volume) return;
    const to = sound.volume;
    let set = 0;
    rising = true;
    sound.volume = 0;
    sound.addEventListener('playing', () => {
      const from = performance.now();
      const rise = setInterval(() => {
        const share = Math.min(1, (performance.now() - from) / 1300), ours = Math.abs(sound.volume - set) < .01;
        if (ours) sound.volume = set = to * share;
        if (share < 1 && ours) return;
        clearInterval(rise);
        rising = false;
      }, 30);
    }, { once: true });
  }
  root.addEventListener('mu:play', ({ detail }) => {
    player.select(detail.file, detail.t);
    if (detail.swell) swell();
  });
  root.addEventListener('mu:hello', () => {
    tell('mu:sync', last);
    if (current) tell('mu:tick', { t: Number(slider.value), duration: Number(slider.max) });
  });
  toggle.addEventListener('click', player.toggle);
  slider.addEventListener('input', () => player.seek(Number(slider.value)));
  // A tenth of a second a press is no way through twenty minutes.
  const steps = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -30, PageUp: 30 };
  slider.addEventListener('keydown', e => {
    if (!steps[e.key] || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    player.seek(Math.max(0, Number(slider.value) + steps[e.key]));
  });
  for (const button of deck.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => player.skip(Number(button.dataset.step)));
  }
  deck.querySelector('.mu-stop').addEventListener('click', () => {
    const link = current;
    player.close();   // first: while somebody stays in a room the building takes no focus
    link?.focus({ preventScroll: true });
  });
}
