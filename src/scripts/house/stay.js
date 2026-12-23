// Staying in a room: its painting fills the window down to the dock while the music plays, and when the next song
// starts the window moves to that song's room. The painting is lifted into the top layer where it hangs, so its
// lights and its painted things carry on.
export function stay(house, dock, button, hold) {
  const others = [house, ...dock.parentElement.querySelectorAll('.pc-bar')];
  let view = null, on = false, lock = null, idle = 0;

  function lift(next) {
    if (view === next) return;
    if (view) {
      view.hidePopover();
      view.removeAttribute('popover');
      view.classList.remove('is-stay');
      view.parentElement.style.minHeight = '';
    }
    view = next;
    dock.removeAttribute('popover');
    if (!view) return hold(null);
    view.parentElement.style.minHeight = view.parentElement.offsetHeight + 'px'; // the page keeps its length
    view.setAttribute('popover', 'manual');
    view.classList.add('is-stay');
    view.showPopover();
    dock.setAttribute('popover', 'manual');
    dock.showPopover();   // over the painting, with the notes that come up behind it
    // It is larger than it hung, so it asks for its largest picture. The one on screen stays until that is here.
    view.querySelector('source[media]')?.remove();
    for (const s of view.querySelectorAll('source')) s.sizes = '2000px';
    hold(view);
  }
  function set(want, next) {
    const left = on && !want ? view : null;
    on = want && !!next;
    lift(on ? next : null);
    for (const el of others) el.inert = on;
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', on ? 'Leave this room' : 'Stay in this room');
    button.title = button.getAttribute('aria-label');
    document.documentElement.classList.toggle('mu-stay', on);
    if (on) navigator.wakeLock?.request('screen').then((l) => { if (on && (!lock || lock.released)) lock = l; else l.release(); }).catch(() => {});
    else { lock?.release(); lock = null; }
    left?.scrollIntoView({ block: 'center' }); // the songs moved on, so the page stands at the room that plays
    still();
  }
  // The pointer goes away when it has been still for a while.
  function still() {
    clearTimeout(idle);
    document.documentElement.classList.remove('mu-still');
    if (on) idle = setTimeout(() => document.documentElement.classList.add('mu-still'), 3000);
  }
  const key = (e) => { if (on && e.key === 'Escape') { e.preventDefault(); set(false); button.focus({ preventScroll: true }); } };
  const measure = new ResizeObserver(() => document.documentElement.style.setProperty('--dock', dock.offsetHeight + 'px'));
  measure.observe(dock);
  document.addEventListener('keydown', key);
  document.addEventListener('pointermove', still, { passive: true });

  return {
    // The room of the song that is on, or null when it has no painting.
    room(next) {
      button.hidden = !next || !HTMLElement.prototype.showPopover;
      button.onclick = () => set(!on, next);
      if (on) set(!button.hidden, next);
    },
    end() {
      set(false);
      measure.disconnect();
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointermove', still);
    },
  };
}
