// One stream for the whole page. A release plays through in order, then stops at the end of its section.
export function mount(root) {
  const tracks = [...root.querySelectorAll('.mu-play')];
  const deck = root.querySelector('.mu-player');
  const audio = deck.querySelector('audio');
  const toggle = deck.querySelector('.mu-toggle');
  const title = deck.querySelector('strong');
  const slider = deck.querySelector('input');
  const [elapsed, length] = deck.querySelectorAll('time');
  const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const scope = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, { signal: scope.signal });
  // The player takes the footer's place, leaving the scrollport and focus targets unobstructed.
  const panel = root.closest('.pc-inner');
  panel.insertBefore(deck, panel.querySelector('.pc-bar-foot'));
  let current;
  function sync() {
    const playing = current && !audio.paused;
    const action = playing ? 'Pause' : 'Play';
    for (const track of tracks) {
      const active = track === current && playing;
      track.classList.toggle('is-playing', !!active);
      track.setAttribute('aria-label', (active ? 'Pause ' : 'Play ') + track.dataset.title);
      const label = track.querySelector('.mu-label');
      if (label) label.textContent = active ? 'Pause' : 'Play set';
    }
    toggle.classList.toggle('is-playing', !!playing);
    toggle.setAttribute('aria-label', action);
    if (!current) return;
    title.textContent = audio.error ? 'Unable to play. Tap play to retry.' : current.dataset.title;
    const duration = Number.isFinite(audio.duration) ? audio.duration : Number(current.dataset.duration);
    slider.max = duration;
    length.textContent = clock(Math.round(duration));
    tick();
  }
  function tick() {
    elapsed.textContent = clock(audio.currentTime);
    slider.value = audio.currentTime;
    slider.setAttribute('aria-valuetext', elapsed.textContent + ' of ' + length.textContent);
    slider.style.setProperty('--played', 100 * slider.value / slider.max + '%');
  }
  function select(track) {
    if (!track) return;
    if (current !== track || audio.error) {
      current = track;
      deck.querySelector('img').src = track.dataset.cover;
      audio.src = track.href;
      deck.hidden = false;
    } else if (!audio.paused) {
      audio.pause();
      return;
    }
    audio.play().catch(e => {
      if (e.name !== 'AbortError' && current === track) title.textContent = 'Unable to play. Tap play to retry.';
    });
    sync();
  }
  for (const track of tracks) {
    track.setAttribute('role', 'button');
    on(track, 'click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      select(track);
    });
    on(track, 'keydown', e => {
      if (e.key === ' ') { e.preventDefault(); if (!e.repeat) select(track); }
    });
  }
  on(toggle, 'click', () => select(current));
  on(slider, 'input', () => { audio.currentTime = Number(slider.value); tick(); });
  for (const event of ['play','pause','loadedmetadata','error']) on(audio, event, sync);
  on(audio, 'timeupdate', tick);
  on(audio, 'ended', () => {
    const next = tracks[tracks.indexOf(current) + 1];
    if (next && current.closest('section') === next.closest('section')) select(next);
    else sync();
  });
  for (const button of deck.querySelectorAll('[data-step]')) {
    on(button, 'click', () => select(tracks[(tracks.indexOf(current) + Number(button.dataset.step) + tracks.length) % tracks.length]));
  }
  on(deck.querySelector('.mu-stop'), 'click', () => {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    deck.hidden = true;
    current.focus({ preventScroll:true });
    current = null;
    sync();
  });
  on(window, 'pagehide', () => audio.pause());
  return () => { scope.abort(); audio.pause(); deck.remove(); };
}
