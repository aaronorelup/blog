// Day and night, on every page. Head.astro's inline script has set data-mode before first paint; this binds the one
// switch (chrome/ModeToggle.astro), stores the choice where every page reads it, and keeps aria-pressed true while
// night is the mode asked for. A change dispatches ao-mode ('day' or 'night'): a page that takes it over (the
// homepage, home/theme.js, tweens the room to it) cancels it; otherwise data-mode flips at once. A page set up before
// it is seen, drawn ahead (ahead.js) or kept for Back, takes the mode chosen on another page meanwhile.
const KEY = 'scene-mode';
const root = document.documentElement;
const toggle = document.getElementById('mode-toggle');
let night = root.dataset.mode !== 'day';
const paint = () => toggle.setAttribute('aria-pressed', String(night));

function set(to) {
  night = to;
  paint();
  if (!dispatchEvent(new CustomEvent('ao-mode', { detail: night ? 'night' : 'day', cancelable: true }))) return;
  if (night) delete root.dataset.mode;
  else root.dataset.mode = 'day';
}

toggle.addEventListener('click', () => {
  // Blocked storage throws; the switch still works for this page.
  try { localStorage.setItem(KEY, night ? 'day' : 'night'); } catch {}
  set(!night);
});

function catchUp() {
  let stored = night;
  try { stored = localStorage.getItem(KEY) !== 'day'; } catch {}
  if (stored !== night) set(stored);
}
// Drawn ahead: as the choice is made, so the page is right before it is shown, and once more as it is.
addEventListener('storage', () => { if (document.prerendering) catchUp(); });
document.addEventListener('prerenderingchange', catchUp);
addEventListener('pageshow', (e) => { if (e.persisted) catchUp(); });
paint();
