// The keyboard scrolls a panel page from the start (layouts/PanelPage.astro). The page's scroller is #panel-scroll, not
// the window, and a browser gives Space, Page Down, End and the arrows to the window until something in the scroller has
// been clicked or focused: here the first of them pressed with nothing focused hands the scroller the focus.
const KEYS = new Set([' ', 'PageDown', 'PageUp', 'End', 'Home', 'ArrowDown', 'ArrowUp']);

addEventListener('keydown', (e) => {
  if (!KEYS.has(e.key) || e.target !== document.body) return;
  const scroller = document.getElementById('panel-scroll');
  scroller.tabIndex = -1;
  scroller.focus({ preventScroll: true });
}, { capture: true });
