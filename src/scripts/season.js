// The visitor's Christmas switch, beside #mode-toggle. Served as written, so kept short: lib/season.js says when it
// loads, styles/season.css where it sits. A press stores the choice and sends ao-season (the homepage's garden).
const root = document.documentElement;
const key = `season-${root.dataset.seasonOffer}`;
const ARM = 'M12 2.5v19M9.4 4.4 12 7l2.6-2.6M9.4 19.6 12 17l2.6 2.6';
const isOn = () => root.dataset.season === 'christmas';
let button = null;

function paint() {
  button.setAttribute('aria-pressed', String(isOn()));
  button.title = isOn() ? 'Put the Christmas decorations away' : 'Hang the Christmas decorations back up';
}

function set(on) {
  if (on) root.dataset.season = 'christmas';
  else delete root.dataset.season;
  paint();
  dispatchEvent(new CustomEvent('ao-season', { detail: on ? 'on' : 'off' }));
}

function mount() {
  const mode = document.getElementById('mode-toggle');
  if (!mode || document.getElementById('season-toggle')) return;
  button = document.createElement('button');
  button.type = 'button';
  button.id = 'season-toggle';
  button.className = 'season-toggle';
  button.setAttribute('aria-label', 'Christmas decorations');
  button.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" '
    + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    + [0, 60, 120].map((a) => `<path d="${ARM}" transform="rotate(${a} 12 12)"/>`).join('') + '</svg>';
  // The homepage's camera takes Space anywhere on the page (scene/camera.js): here it presses the button.
  button.addEventListener('keydown', (e) => { if (e.key === ' ') e.stopPropagation(); });
  button.addEventListener('click', () => {
    const on = !isOn();
    try { localStorage.setItem(key, on ? 'on' : 'off'); } catch {}
    set(on);
  });
  paint();
  mode.after(button);
  // Back to a page kept whole (the back/forward cache): take the choice made since on another page.
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    const q = new URLSearchParams(location.search).get('christmas');
    let s = null;
    try { s = localStorage.getItem(key); } catch {}
    const on = q === 'on' || (q !== 'off' && s !== 'off');
    if (on !== isOn()) set(on);
  });
}

// Added from <head>, it can run before the switch is parsed.
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
else mount();
