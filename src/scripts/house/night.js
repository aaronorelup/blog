// What the night remembers. Neighbours push a note under the door when a set reaches their line, the clock on the roof
// moves a minute for every set somebody hears to its end, and one floor comes back.
const KEY = 'ao:building';
const FOURTH = 'please-take-a-number';
const SHOWN = 9500;

export function night(house, dock) {
  const slip = dock.querySelector('.slip');
  const clock = house.querySelector('.house-clock');
  const fourth = house.querySelector('.no-floor');
  let notes = [], heard = 0, timer = 0, set = null;

  const read = () => { try { const x = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(x) ? x : []; } catch { return []; } };
  function look() {
    const done = read().filter((id) => house.querySelector(`.mu-set[id="${CSS.escape(String(id))}"]`));
    clock.textContent = `2:${String(done.length).padStart(2, '0')}`;
    if (done.length) clock.title = `A minute for every set you heard to the end: ${done.length}`;
    if (!done.includes(FOURTH)) return;
    fourth.classList.add('is-back');
    fourth.querySelector('p').textContent = 'The fourth floor is back. Somebody saved it for you.';
  }
  function put(from, text) {
    clearTimeout(timer);
    slip.replaceChildren(Object.assign(document.createElement('b'), { textContent: `From ${from}` }), text);
    slip.hidden = false;
    void slip.offsetWidth;
    slip.classList.add('is-in');
    timer = setTimeout(take, SHOWN);
  }
  function take() {
    clearTimeout(timer);
    slip.classList.remove('is-in');
    timer = setTimeout(() => { slip.hidden = true; }, 900);
  }
  slip.addEventListener('click', take);
  look();

  return {
    enter(el) {
      set = el;
      heard = 0;
      notes = el?.dataset.notes ? JSON.parse(el.dataset.notes) : [];
      if (!slip.hidden) take();
    },
    // From second a to second b: a jump hears nothing in between.
    hear(file, a, b, duration) {
      const step = b - a;
      if (!set || step <= 0 || step > 3) return;
      heard += step;
      for (const [at, from, text] of notes) if (a < at && b >= at) put(from, text);
      if (b < duration - 2.5 || heard < duration * .85) return;
      heard = 0;
      const done = read();
      if (done.includes(set.id)) return;
      try { localStorage.setItem(KEY, JSON.stringify([...done, set.id])); } catch { /* Then the clock stays at two. */ }
      look();
    },
    end() { clearTimeout(timer); },
  };
}
