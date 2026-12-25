// The floors with a trick of their own: the elevator, the cinema and the lobby's vending machine.

// The car goes down the window as you go down the building: high up beside the top floor, at the foot of the window in
// the cellar. Wherever it is, that is where you stand. It knows the floor beside it, and opens the directory.
export function elevator(house, scroller, open, arrive) {
  const floors = [...house.querySelectorAll('.floor[data-floor]')];
  const car = house.querySelector('.car'), sign = car.querySelector('b');
  let here = null, frame = 0, fall = 0;
  const middle = () => { const c = car.getBoundingClientRect(); return c.top + c.height / 2; };
  function look() {
    frame = 0;
    const { scrollTop, scrollHeight, clientHeight } = scroller, gone = scrollTop / Math.max(1, scrollHeight - clientHeight);
    const box = car.getBoundingClientRect(), top = box.top - fall, foot = car.parentElement.getBoundingClientRect().bottom;
    // The shaft ends a little above the end of the page, and the car above that.
    const under = scrollHeight - scrollTop - (foot - scroller.getBoundingClientRect().top);
    fall = Math.max(0, Math.min(1, gone) * (clientHeight - under - box.height - 28));
    const y = top + fall + box.height / 2;
    const next = floors.find((f) => f.getBoundingClientRect().bottom > y) ?? floors.at(-1);
    car.style.transform = `translateY(${fall.toFixed(1)}px)`;
    if (next === here) return;
    here?.classList.remove('here');
    next.classList.add('here');
    if (here) arrive(floors.indexOf(next) / (floors.length - 1));
    here = next;
    sign.textContent = next.dataset.floor;
  }
  const ask = () => { frame ||= requestAnimationFrame(look); };
  const size = new ResizeObserver(ask);   // the player takes some of the window
  size.observe(scroller);
  scroller.addEventListener('scroll', ask, { passive: true });
  car.addEventListener('click', open);
  look();
  return {
    middle,
    // How near the car is to the middle of its floor: 1 beside it, 0 between two floors.
    beside() { const r = here.getBoundingClientRect(); return Math.max(0, 1 - Math.abs(r.top + r.height / 2 - middle()) / (r.height / 2)); },
    end() { cancelAnimationFrame(frame); size.disconnect(); scroller.removeEventListener('scroll', ask); },
  };
}

// A ticket held up to the light: its still goes on the screen, and a moment later the film itself, without sound. A
// finger cannot hold one up, so there the rail's position does it, with the stills alone.
export function cinema(house, calm) {
  const room = house.querySelector('#films');
  const still = room.querySelector('.screen-still'), words = room.querySelector('.now-showing');
  const rail = room.querySelector('.tickets'), tickets = [...rail.querySelectorAll('.ticket')];
  const byHand = matchMedia('(hover:none)').matches;
  let film = null, wait = 0, ticket = null;
  function dark() {
    clearTimeout(wait);
    if (film) {
      film.pause();
      film.removeAttribute('src');
      film.load();   // or it goes on downloading
      film.remove();
    }
    film = null;
  }
  function show(next) {
    if (next === ticket) return;
    ticket?.classList.remove('is-up');
    ticket = next;
    dark();
    if (!next) return;
    if (byHand) next.classList.add('is-up');
    still.src = next.querySelector('img').src;
    words.replaceChildren(Object.assign(document.createElement('b'), { textContent: next.querySelector('b').textContent }),
      next.querySelector('.stub > span').textContent);
    wait = setTimeout(() => {
      if (calm || byHand) {   // the large still, once it is here
        const large = Object.assign(new Image(), { src: next.dataset.still });
        large.decode().then(() => { if (ticket === next) still.src = large.src; }, () => {});
        return;
      }
      film = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, src: next.dataset.film, className: 'screen-still' });
      film.setAttribute('style', still.getAttribute('style'));
      film.addEventListener('playing', (e) => e.target.classList.add('is-on'), { once: true });
      still.after(film);
      film.play().catch(() => {});
    }, 450);
  }
  const over = (e) => { if (e.pointerType === 'mouse') show(e.target.closest('.ticket') ?? ticket); };
  const away = () => { if (!byHand && !room.contains(document.activeElement)) { dark(); ticket = null; } };
  room.addEventListener('pointerover', over);
  room.addEventListener('pointerleave', away);
  room.addEventListener('focusin', (e) => { const t = e.target.closest('.ticket'); if (t) show(t); });
  room.addEventListener('focusout', away);
  if (byHand) rail.addEventListener('scroll', () => {
    const along = rail.scrollLeft / Math.max(1, rail.scrollWidth - rail.clientWidth);
    show(tickets[Math.max(0, Math.min(tickets.length - 1, Math.round(along * (tickets.length - 1))))]);
  }, { passive: true });
  return dark;
}

// Any way a tape starts, it drops into the vending machine's tray.
export function lobby(house) {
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
