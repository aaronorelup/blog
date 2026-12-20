import { startDeck } from './tape.js';
import { mount } from './music-footer.js';

if (window === top && !window.aoOpenTape) {
  const library = document.querySelector('[data-panel-view="music"]');
  if (library) mount(library);
  else startDeck();
}
