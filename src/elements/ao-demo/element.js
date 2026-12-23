// <ao-demo name="x" part="y">: an interactive demo written for one post. Its code is demos/<name>/index.js, its own
// chunk, fetched when the reader is within a screen and a half of it, or else once the page has been up a few quiet
// seconds, so nothing on the first screen waits behind it and print and find still see every demo (its CSS,
// demos/<name>/style.css, is inlined into that post's article). The module exports mount(host, part), which returns
// { destroy } or null; whatever the element held before is the no-JS fallback. docs/COMPONENTS.md.
import { lazy } from '../../scripts/lazy.js';

const DEMOS = Object.fromEntries(Object.entries(import.meta.glob('./demos/*/index.js'))
  .map(([path, load]) => [path.split('/')[2], load]));
const QUIET = 4000;       // ms after the page's load event

// Calls fn once the page has loaded and gone quiet. Returns a cancel.
function whenQuiet(fn) {
  let timer = 0;
  const start = () => { timer = setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 2000 }) : fn()), QUIET); };
  if (document.readyState === 'complete') start();
  else addEventListener('load', start, { once: true });
  return () => { clearTimeout(timer); removeEventListener('load', start); };
}

// A demo is taller than its fallback. Where one grows above what is on screen the browser holds the reader's place;
// one without scroll anchoring (Safari) doesn't, so there the panel is scrolled by what the demo grew, unless the post
// is holding a place itself (data-held: views/post.js land()).
function hold(el, scroller) {
  if (!scroller || CSS.supports('overflow-anchor: auto')) return null;
  let was = el.offsetHeight;
  const ro = new ResizeObserver(() => {
    const grew = el.offsetHeight - was;
    was += grew;
    if (grew && !scroller.hasAttribute('data-held') && el.getBoundingClientRect().bottom - grew <= scroller.getBoundingClientRect().top) scroller.scrollTop += grew;
  });
  ro.observe(el);
  return ro;
}

class AoDemo extends HTMLElement {
  connectedCallback() {
    if (this._ready || this._wait || !DEMOS[this.getAttribute('name')]) return;
    // only the panel scrolls (#panel-scroll), and a margin counts on the box that scrolls
    const near = new IntersectionObserver((seen) => { if (seen.some((e) => e.isIntersecting)) this.load(); },
      { root: this.closest('#panel-scroll'), rootMargin: '150% 0px' });
    const cancel = whenQuiet(() => this.load());
    this._wait = () => { near.disconnect(); cancel(); this._wait = null; };
    near.observe(this);
  }

  load() {
    this._wait?.();
    if (this._ready || !this.isConnected) return;
    this._ready = true;
    lazy(DEMOS[this.getAttribute('name')])
      .then((mod) => {
        if (!this.isConnected) return;
        this._hold = hold(this, this.closest('#panel-scroll'));
        this._demo = mod.mount(this, this.getAttribute('part'));
      })
      .catch(() => { this._ready = false; });
  }

  disconnectedCallback() {
    // The homepage swaps posts in and out of one host; stop timers when this one leaves.
    this._wait?.();
    this._hold?.disconnect();
    this._demo?.destroy?.();
  }
}

customElements.define('ao-demo', AoDemo);
