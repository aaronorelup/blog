// The floors with a trick of their own: the elevator, the cinema and the lobby's vending machine.

// The car knows which floor is beside it, and opens the directory.
export function elevator(house, scroller, open) {
  const floors = [...house.querySelectorAll('.floor[data-floor]')];
  const car = house.querySelector('.car'), sign = car.querySelector('b');
  let here = null, frame = 0;
  function look() {
    frame = 0;
    const c = car.getBoundingClientRect(), y = c.top + c.height / 2;
    const next = floors.find((f) => f.getBoundingClientRect().bottom > y) ?? floors.at(-1);
    if (next === here) return;
    here?.classList.remove('here');
    next.classList.add('here');
    here = next;
    sign.textContent = next.dataset.floor;
  }
  const ask = () => { frame ||= requestAnimationFrame(look); };
  scroller.addEventListener('scroll', ask, { passive: true });
  car.addEventListener('click', open);
  look();
  return () => { cancelAnimationFrame(frame); scroller.removeEventListener('scroll', ask); };
}

// A ticket held up to the light: its still goes on the screen, and a moment later the film itself, without sound.
export function cinema(house, calm) {
  const room = house.querySelector('#films');
  const still = room.querySelector('.screen-still'), words = room.querySelector('.now-showing');
  let film = null, wait = 0, ticket = null;
  function dark() {
    clearTimeout(wait);
    film?.remove();
    film = null;
  }
  function show(next) {
    if (next === ticket) return;
    ticket = next;
    dark();
    if (!next) return;
    still.src = next.querySelector('img').src;
    words.replaceChildren(Object.assign(document.createElement('b'), { textContent: next.querySelector('b').textContent }),
      next.querySelector('.stub > span').textContent);
    if (calm) return;
    wait = setTimeout(() => {
      film = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, src: next.dataset.film, className: 'screen-still' });
      film.setAttribute('style', still.getAttribute('style'));
      film.addEventListener('playing', (e) => e.target.classList.add('is-on'), { once: true });
      still.after(film);
      film.play().catch(() => {});
    }, 450);
  }
  const over = (e) => { if (e.pointerType === 'mouse') show(e.target.closest('.ticket') ?? ticket); };
  const away = () => { if (!room.contains(document.activeElement)) { dark(); ticket = null; } };
  room.addEventListener('pointerover', over);
  room.addEventListener('pointerleave', away);
  room.addEventListener('focusin', (e) => { const t = e.target.closest('.ticket'); if (t) show(t); });
  room.addEventListener('focusout', away);
  return dark;
}

// The machine's buttons and the tapes in it play their song, and any way a tape starts, it drops into the tray.
export function lobby(house, play, plain) {
  for (const el of house.querySelectorAll('[data-play]')) {
    el.addEventListener('click', (e) => {
      if (!plain(e)) return;
      e.preventDefault();
      play(el.dataset.play);
    });
  }
  let last = null;
  return {
    drop(file) {
      if (file === last) return;
      last = file;
      const tape = house.querySelector(`.tape[data-play="${file}"]`);
      if (!tape) return;
      tape.classList.add('is-bought');
      tape.addEventListener('animationend', (e) => { if (e.target === tape) tape.classList.remove('is-bought'); });
    },
  };
}
