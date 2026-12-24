// The guide: one gesture (a wheel turn, a swipe, an arrow, Page, space, Home or End) carries the reader to the next
// stop of the story and settles there, as on the homepage. The page's own scroll position stays the truth: a flight only
// moves it, so the scrollbar, a link and the back button work as on any page, and one left between two stops drifts to
// the nearest. A section names its stops in its markup: data-stops, in screens from its start. A "q" after a number marks
// a quick stop: its flight is short and a steady scroll runs on through it. Into another part of the house it is a ride
// (core/ride.js): the doors and the circle on the way take their time.
import { $$, announce } from './dom.js';
import { createRide, readSlow } from './ride.js';

const STREAM = 170;          // ms: closer events than this are one gesture still running out (a trackpad's inertia)
const PAUSE = 260;           // ms a stop stands before a wheel that keeps turning, or a key held down, walks on
const RUN = 560;             // ms: how long a quick stop holds a scroll that keeps coming
const REST = 340;            // ms without a scroll event before a page left between two stops settles
const SWIPE = 34;            // px
const FAR = 4;               // screens: a flight longer than this cuts

// inside a section it sets off at once and slows down all the way: the camera, which rests around a stop, moves for half of it
const settle = (x) => 1 - (1 - x) * (1 - x);

export function createGuide({ clock, off = false }) {
  const guide = { stops: [], i: 0, flying: false, nudge: 0, off, onStop: null, onCut: null };
  let slow = [], flight = null, set = -1, locked = false, lastInput = 0, lastStep = 0, landed = 0, peak = 0, movedAt = 0, held = false, touch = null;

  guide.measure = () => {
    guide.stops = clock.sections.flatMap((sec) => (sec.el.dataset.stops || sec.el.dataset.land || String(Math.min(0.5, sec.screens / 2)))
      .split(/\s+/).map((v, k) => ({ sec, k, s: Math.min(clock.max, sec.s0 + parseFloat(v)), quick: v.endsWith('q') })));
    slow = clock.sections.flatMap((sec) => (sec.el.dataset.slow ? readSlow(sec.el.dataset.slow, sec.s0) : []));
  };
  const near = (s) => guide.stops.reduce((best, p, i) => (Math.abs(p.s - s) < Math.abs(guide.stops[best].s - s) ? i : best), 0);
  guide.sync = () => { if (!guide.flying) guide.i = near(clock.target); };

  // Fly to stop `to`
  guide.go = (to, { now = performance.now() } = {}) => {
    const p = guide.stops[Math.max(0, Math.min(guide.stops.length - 1, to))];
    if (!p) return;
    let from = clock.s, d = Math.abs(p.s - from);
    const same = clock.current === p.sec;
    if (d < 0.002) { guide.stop(); guide.i = guide.stops.indexOf(p); return; }
    // a link to another part of the page does not run past everything between: it cuts to just before it, and glides in
    if (d > FAR) { from = Math.max(0, Math.min(clock.max, p.s - Math.sign(p.s - from) * 0.55)); d = Math.abs(p.s - from); if (guide.onCut) guide.onCut(); }
    const dur = p.quick ? 600 : 900 + 460 * d;
    flight = { to: p.s, t0: now, ...(same ? { dur, at: (x) => from + (p.s - from) * settle(x) } : createRide(from, p.s, slow)) };
    guide.i = guide.stops.indexOf(p); guide.flying = true; lastStep = now;
  };
  // Fly to the stop nearest to story position s (a link, a floor that was clicked). false: the guide is off
  guide.to = (s) => { if (guide.off || !guide.stops.length) return false; guide.go(near(s)); return true; };
  guide.stop = () => { flight = null; guide.flying = false; set = -1; };

  // Refused input still answers: a short shove in the direction of the push, which the camera shows
  const bump = (dir) => { guide.nudge = Math.max(-1, Math.min(1, guide.nudge + dir * 0.5)); };

  // Called before the clock reads the scroll position. Returns the story position to hold, or null
  guide.update = (dt, now) => {
    if (guide.nudge) guide.nudge = Math.abs(guide.nudge) < 0.004 ? 0 : guide.nudge * Math.pow(0.86, dt * 60);
    if (flight) {
      if (set >= 0 && Math.abs(window.scrollY - set) > 4) { guide.stop(); movedAt = now; return null; }        // the reader took the scrollbar
      const p = Math.min(1, (now - flight.t0) / flight.dur);
      const s = Math.max(0, Math.min(clock.max, flight.at(p)));
      window.scrollTo(0, clock.pixels(s)); set = window.scrollY;
      if (p >= 1) { const end = flight.to; guide.stop(); landed = now; if (guide.onStop) guide.onStop(guide.i); return end; }
      return s;
    }
    if (guide.off || held || !guide.stops.length) return null;
    // left between two stops by the scrollbar or a link: settle on the nearest, once the scroll has come to rest
    const first = guide.stops[0].s, last = guide.stops.at(-1).s, at = clock.target;
    if (movedAt && now - movedAt > REST) {
      movedAt = 0;
      if (at > first && at < last) { const i = near(at); if (Math.abs(guide.stops[i].s - at) > 0.012) guide.go(i, { now }); else guide.i = i; }
    }
    return null;
  };

  function step(dir, e) {
    guide.sync();
    const at = clock.target, here = guide.stops[guide.i].s;
    // from between two stops the next one is the one that lies in the direction of the push
    let to = guide.i + dir;
    if (Math.abs(at - here) > 0.02 && Math.sign(here - at) === dir) to = guide.i;
    if (to < 0) { if (window.scrollY > 0) { if (e) return false; } bump(dir); return true; }
    if (to >= guide.stops.length) {
      // past the last stop is the foot of the page: the browser scrolls there
      if (window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 4) return false;
      bump(dir); return true;
    }
    locked = true;
    guide.go(to);
    return true;
  }
  // true: the gesture is taken (its own scroll is stopped). push: how hard this event pushes, in pixels. again: a key held down.
  // A push that is still as hard as the gesture's hardest is a hand on the wheel. A weaker one is a trackpad running out
  function gate(dir, push = 0, again = false) {
    const now = performance.now(), streaming = now - lastInput < STREAM;
    lastInput = now;
    peak = streaming ? Math.max(peak, push) : push;
    const steady = (again || (push > 0 && push >= peak * 0.8)) && now - landed > PAUSE;
    const last = guide.stops.at(-1);
    if (!last || (window.scrollY > clock.pixels(last.s) + 6 && dir < 0 && !flight) || (window.scrollY > clock.pixels(last.s) + 6 && dir > 0)) return false;      // in the foot of the page
    const next = guide.stops[guide.i + dir];
    // a ride takes its time, so another push the same way waits for it. A new push the other way turns it round
    const turn = flight && !streaming && (flight.to - clock.s) * dir < 0;
    const quick = next && next.quick && guide.stops[guide.i].quick && now - lastStep > RUN;
    if (quick) { if (flight) { clock.s = flight.to; guide.stop(); } locked = false; } else if (!turn && (flight || (locked && streaming && !steady))) { if (!streaming) bump(dir); return true; }
    locked = false;
    return step(dir);
  }

  // (a page zoomed in with two fingers is panned by the browser)
  const busy = () => guide.off || (window.visualViewport && window.visualViewport.scale > 1.01) || !!document.querySelector('dialog[open]');
  // an element that scrolls by itself keeps its own wheel and finger until it reaches its end
  const scrolls = (el, dir) => {
    for (let n = el; n && n !== document.body && n.nodeType === 1; n = n.parentElement) {
      if (n.scrollHeight > n.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(n).overflowY) && (dir > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0)) return true;
    }
    return false;
  };
  const on = {
    wheel(e) {
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
      if (busy() || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(dy)) return;
      if (Math.abs(dy) < 2) { e.preventDefault(); return; }
      const dir = dy > 0 ? 1 : -1;
      if (scrolls(e.target, dir)) return;
      if (gate(dir, Math.abs(dy))) e.preventDefault();
    },
    keydown(e) {
      if (busy() || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      const el = document.activeElement, typing = el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
      if (typing) return;
      const press = el && /^(BUTTON|SUMMARY|A)$/.test(el.tagName);
      const k = e.key;
      let took = false;
      if (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey && !press)) took = gate(1, 0, e.repeat);
      else if (k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey && !press)) took = gate(-1, 0, e.repeat);
      else if (k === 'Home') { guide.go(0); took = true; } else if (k === 'End') { guide.go(guide.stops.length - 1); took = true; }
      if (took) e.preventDefault();
    },
    touchstart(e) { touch = e.touches.length === 1 && !busy() && !e.target.closest('[data-own-touch]') ? { x: e.touches[0].clientX, y: e.touches[0].clientY, side: false } : null; },
    touchmove(e) {
      if (!touch || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - touch.x, dy = e.touches[0].clientY - touch.y;
      if (Math.abs(dx) > Math.abs(dy) * 1.3 && Math.abs(dx) > 8) touch.side = true;
      const last = guide.stops.at(-1);
      if (touch.side || scrolls(e.target, dy < 0 ? 1 : -1) || (last && window.scrollY > clock.pixels(last.s) + 6)) return;
      if (guide.i === guide.stops.length - 1 && dy < 0 && !flight) return;           // from the last stop a finger scrolls on to the foot
      if (e.cancelable) e.preventDefault();
    },
    touchend(e) {
      if (!touch || touch.side || !e.changedTouches[0]) { touch = null; return; }
      const dy = touch.y - e.changedTouches[0].clientY;
      touch = null;
      if (Math.abs(dy) > SWIPE) { lastInput = 0; gate(dy > 0 ? 1 : -1); }
    },
    scroll() { if (!flight) movedAt = performance.now(); },
    pointerdown(e) { held = e.pointerType === 'mouse' && e.clientX >= document.documentElement.clientWidth; },      // a hand on the scrollbar
    pointerup() { if (held) { held = false; movedAt = performance.now(); } },
    pointermove(e) { if (held && !e.buttons) on.pointerup(); },          // (not every browser says when a scrollbar is let go)
  };
  const loose = new Set(['wheel', 'touchmove']);
  guide.bind = () => { if (off || guide.bound) return; guide.bound = true; for (const [k, f] of Object.entries(on)) window.addEventListener(k, f, { passive: !loose.has(k) && k !== 'keydown' }); };
  guide.unbind = () => { if (!guide.bound) return; guide.bound = false; guide.stop(); for (const [k, f] of Object.entries(on)) window.removeEventListener(k, f); };

  // A stop's own words, for a reader who listens: said when the page settles there
  guide.say = (i) => {
    const p = guide.stops[i], el = p && $$('[data-stop]', p.sec.el)[p.k];
    if (el) announce((el.innerText || el.textContent).replace(/\s+/g, ' ').trim());
  };
  return guide;
}
