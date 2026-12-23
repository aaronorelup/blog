// The bar's chapters: which one is on screen, how far through it the reader is, and the sheet they fold into on a
// narrow window. Returns { mark(section), done(0..1) } for the page's loop.
import { $, $$ } from '../core/dom.js';

export function createNav() {
  const bar = $('.ail-bar');
  const button = $('.ail-bar__menu', bar), nav = $('.ail-nav', bar), now = $('[data-now]', bar);
  const idle = now.textContent;
  const links = $$('a[href^="#"]', nav);
  let here = null, last = -1;
  const open = (on) => { button.setAttribute('aria-expanded', String(on)); };
  button.addEventListener('click', () => open(button.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', (e) => { if (!e.target.closest('.ail-bar__menu') && (!e.target.closest('.ail-nav') || e.target.closest('a'))) open(false); });
  bar.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || button.getAttribute('aria-expanded') !== 'true') return;
    open(false); button.focus();
  });
  return {
    mark(sec) {
      const id = sec ? sec.id : '';
      bar.dataset.at = id;
      here = links.find((a) => a.hash === `#${id}`) || null;
      last = -1;
      for (const a of links) a.setAttribute('aria-current', String(a === here));
      now.textContent = here ? here.textContent.trim() : idle;
    },
    done(k) {
      const v = Math.round(Math.max(0, Math.min(1, k)) * 50) / 50;
      if (!here || v === last) return;
      last = v; here.style.setProperty('--done', v);
    },
  };
}
