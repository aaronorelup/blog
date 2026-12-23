// The proof card: any source marker (.ail-ref) opens it by mouse, touch or key. It says each claim again in full, how sure
// it is, when it was read, and links the pages it rests on. It sits by its marker and follows it (a sheet on a phone),
// keeps Tab inside, and goes on Escape, its button, a click elsewhere, or when the marker leaves the screen. Without
// JavaScript the marker is a plain link to the same claims on the sources page.
import { $, $$, announce } from '../core/dom.js';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${MONTHS[m - 1]} ${d ? `${d}, ` : ''}${y}`; };
const node = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };

export function setupProof() {
  const card = $('#ail-proof');
  if (!card) return;
  const say = card.dataset, body = $('.ail-proof__body', card), phone = matchMedia('(max-width: 899px)');
  let from = null, last = '', raf = 0, known = null, asked = null;

  // facts.json: { c: { id: [sentence, confirmed 1 or 0, read, until, [source numbers]] }, s: [[url, title, publisher, date]] }
  async function ask(ms) {
    const r = await fetch(say.facts, { credentials: 'same-origin', signal: AbortSignal.timeout?.(ms) });
    if (!r.ok) throw new Error(`ai-landscape: facts ${r.status}`);
    known = await r.json();
  }
  const load = () => { asked ??= ask(5000).catch(() => ask(10000)).catch(() => { asked = null; }); return asked; };

  function fill() {
    body.replaceChildren();
    if (!known) { body.append(node('p', asked ? say.waitSay : say.lost)); return; }
    for (const id of from.dataset.fact.split(' ')) {
      const c = known.c[id];
      if (!c) continue;
      const [text, sure, read, until, src] = c;
      const box = node('div', '', 'ail-proof__claim');
      const state = node('p', '', 'ail-proof__state');
      state.append(node('b', `${sure ? say.confirmed : say.reported}. `), `${sure ? say.confirmedMore : say.reportedMore} ${say.read} ${day(read)}.${until ? ` ${say.holds} ${day(until)}.` : ''}`);
      if (!sure) state.dataset.sure = 'reported';
      const list = node('ul');
      for (const n of src) {
        const [url, title, publisher, date] = known.s[n];
        const li = node('li'), a = node('a', title);
        a.href = url; a.rel = 'noopener'; a.target = '_blank';
        li.append(a, node('span', ` ${publisher}${date ? `, ${say.published} ${day(date)}` : ''}`));
        list.append(li);
      }
      box.append(node('p', text, 'ail-proof__say'), state, list);
      body.append(box);
    }
  }

  // Where the marker is now, or null when it is hidden or off the screen
  function anchor() {
    if (!from || !from.isConnected) return null;
    const r = from.getClientRects()[0];
    if (!r || (!r.width && !r.height) || r.bottom < 0 || r.top > innerHeight) return null;
    if (getComputedStyle(from).visibility === 'hidden' || from.closest('.ail-gl .ail-stage:not(.is-on)')) return null;
    return r;
  }
  function place() {
    const r = anchor();
    if (!r) { close(card.contains(document.activeElement)); return; }
    const key = phone.matches ? 'sheet' : `${Math.round(r.left)},${Math.round(r.top)},${card.offsetHeight},${innerWidth},${innerHeight}`;
    if (key === last) return;
    last = key;
    card.classList.toggle('is-sheet', phone.matches);
    if (phone.matches) { card.style.left = ''; card.style.top = ''; return; }
    const m = 12, w = card.offsetWidth, h = card.offsetHeight;
    let top = r.bottom + 10;
    if (top + h > innerHeight - m) top = r.top - 10 - h;
    if (top < m) top = Math.max(m, Math.min(innerHeight - m - h, r.bottom + 10));
    card.style.left = `${Math.round(Math.min(Math.max(m, r.left - 18), innerWidth - w - m))}px`;
    card.style.top = `${Math.round(top)}px`;
  }
  function follow() {
    raf = 0;
    if (card.hidden) return;
    place();
    if (!card.hidden) raf = requestAnimationFrame(follow);
  }
  // `refocus`: give focus back to the marker (Escape, the button, or focus was inside the card)
  function close(refocus) {
    if (card.hidden) return;
    card.hidden = true;
    const was = from;
    from = null;
    if (was) { was.removeAttribute('aria-expanded'); if (refocus && was.isConnected) was.focus({ preventScroll: true }); }
  }
  async function open(ref) {
    if (from === ref && !card.hidden) { close(true); return; }
    if (from) from.removeAttribute('aria-expanded');
    // inside a modal sheet the card must live in it, or it lies under it
    const home = ref.closest('dialog') || document.body;
    if (card.parentNode !== home) home.append(card);
    from = ref;
    ref.setAttribute('aria-expanded', 'true');
    const wait = known ? null : load();
    fill();
    card.hidden = false; last = '';
    place();
    card.focus({ preventScroll: true });
    if (!raf) raf = requestAnimationFrame(follow);
    if (wait) { await wait; if (from !== ref) return; fill(); last = ''; place(); }
    announce(body.textContent);
  }

  window.addEventListener('click', (e) => {
    const ref = e.target.closest && e.target.closest('.ail-ref');
    if (ref && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); open(ref); } else if (!card.contains(e.target)) close(false);
  }, true);
  for (const type of ['pointerover', 'focusin']) window.addEventListener(type, (e) => { if (!known && e.target.closest && e.target.closest('.ail-ref')) load(); }, { passive: true });
  card.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(true); });
  window.addEventListener('keydown', (e) => {
    if (card.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); return; }
    if (e.key !== 'Tab' || !card.contains(document.activeElement)) return;
    const stops = $$('a[href], button', card);
    const i = stops.indexOf(document.activeElement);
    e.preventDefault();
    stops[e.shiftKey ? (i <= 0 ? stops.length - 1 : i - 1) : (i + 1) % stops.length].focus();
  }, true);
}
