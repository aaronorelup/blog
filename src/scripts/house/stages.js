// Which rooms are awake: a painting on screen gets its lights, one that scrolled away gives its textures back. Draws
// 30 times a second while music plays, on every frame while the page moves, and not at all when nothing changes.
import { FLAT, nearAt, renderer } from './light.js';

const DARK = [0, 0, 0];
const LEAN = [.036, .05];   // how far the front of the floor shifts, of the painting's width and height. The wall stays

export function stages(house, scroller, levelsOf) {
  const gl = renderer();
  const list = [...house.querySelectorAll('.view')].map((view) => ({
    view, stage: view.querySelector('.stage'), seen: false, on: 0, level: [...DARK], lean: [0, 0],
    hops: hopsOf(JSON.parse(view.dataset.hops || '[]')), fade: 0,
  }));
  const byView = new Map(list.map((s) => [s.view, s]));
  let scale = Math.min(2, devicePixelRatio || 1);
  let frame = 0, last = 0, slow = 0, still = !gl, moved = 0;
  const pointer = [0, 0];
  let held = null;     // the room somebody stays in: lifted out of the scroller, so no observer sees it

  function hopsOf(hops) {
    const out = new Float32Array(16);
    hops.slice(0, 4).forEach(([x, y, reach, k], i) => out.set([x / 100, y / 100, reach / 100, k], i * 4));
    return out;
  }

  async function hang(s) {
    if (s.set || s.hanging || still) return;
    s.hanging = true;
    try {
      await null; // a picture that was just given another size says so first
      const img = s.view.querySelector('picture img');
      if (!img.complete) await new Promise((ok) => { img.onload = img.onerror = ok; });
      const { parts, sheet } = s.view.dataset, get = (url) => fetch(url).then((r) => { if (!r.ok) throw r; return r; });
      const relief = parts ? await get(parts).then((r) => r.json()) : FLAT;
      // The sheet of parts, in the size this window can show. A room that is only bent has none and uses the painting.
      const url = sheet === undefined ? img.currentSrc : parts.replace('.json', s.stage.clientWidth * scale > sheet * 1.08 ? '.avif' : '-s.avif');
      const art = await get(url).then((r) => r.blob()).then((b) => createImageBitmap(b, { premultiplyAlpha: 'premultiply' }));
      if (s.seen && !still) {
        s.set = gl.hang(art, relief);
        for (const prop of s.stage.querySelectorAll('[data-on]')) prop.style.setProperty('--z', nearOf(prop, relief));
        if (!s.pen) {
          const canvas = document.createElement('canvas');
          canvas.setAttribute('aria-hidden', 'true');
          s.pen = canvas.getContext('2d', { alpha: !!s.view.closest('.roof') });
        }
        s.fade = fadeOf(s);
        s.fresh = true;
        wake();
      }
      art.close();
    } catch { /* The still painting stays. */ }
    s.hanging = false;
  }
  // How much of each side of the roof's sky thins out into the city: --fade in city.css.
  const fadeOf = (s) => +getComputedStyle(s.view).getPropertyValue('--fade') || 0;
  // A lamp or a screen the page lays over the painting leans with the thing it is on.
  function nearOf(prop, { parts }) {
    const part = parts.findLast((p) => p.name === prop.dataset.on);
    if (!part) return 0;
    const [x0, y0, x1, y1] = part.rest, { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h, offsetParent: on } = prop;
    return nearAt(part, ((x + w / 2) / on.clientWidth - x0) / (x1 - x0), ((y + h / 2) / on.clientHeight - y0) / (y1 - y0)).toFixed(3);
  }
  function drop(s) {
    if (s.pen) {   // phones count the memory of every canvas, also one that is off the page
      s.pen.canvas.remove();
      s.pen.canvas.width = s.pen.canvas.height = 0;
    }
    s.set?.free();
    s.set = null;
  }

  const near = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const s = byView.get(e.target);
      s.seen = e.isIntersecting || s === held;
      if (s.seen) hang(s); else drop(s);
    }
    wake();
  }, { root: scroller, rootMargin: '120px 0px' });
  const lit = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.classList.toggle('lit', e.target === held?.view || e.intersectionRatio > .34 || e.intersectionRect.height > scroller.clientHeight * .4);
  }, { root: scroller, threshold: [0, .2, .35, .5, .7] });
  for (const { view } of list) { near.observe(view); lit.observe(view); }
  house.classList.add('js-lights');

  function wake() { moved = performance.now(); if (!frame && !still) frame = requestAnimationFrame(tick); }

  function tick(now) {
    frame = 0;
    if (gl.lost) return stop();
    const awake = list.filter((s) => s.set && (!held || s === held));
    const music = awake.some((s) => levelsOf(s.view));
    const moving = now - moved < 700;
    if (!awake.length || (!music && !moving && awake.every((s) => s.on < .01))) return;
    if (!moving && now - last < 30) { frame = requestAnimationFrame(tick); return; }
    const gap = now - last;
    // Frames that keep coming late cost pixels first, then the lights.
    if (gap < 400) slow = Math.max(0, slow + (gap > 58 ? 1 : -.35));
    if (slow > 24) {
      slow = 0;
      if (scale > 1.2) scale *= .72; else return stop();
    }
    last = now;
    const box = scroller.getBoundingClientRect();
    // By the clock and not by the frame: a fast screen must not make the lamps nervous.
    const ease = (share, frames = 33) => 1 - (1 - share) ** (Math.min(gap, 100) / frames);
    for (const s of awake) {
      const r = s.stage.getBoundingClientRect();
      const heard = levelsOf(s.view);
      const want = heard || DARK;
      s.on += ((heard ? heard.strength ?? 1 : 0) - s.on) * ease(.09);
      for (let b = 0; b < 3; b++) s.level[b] += (want[b] - s.level[b]) * ease(want[b] > s.level[b] ? .62 : .2);
      const down = Math.max(-1, Math.min(1, (r.top + r.height / 2 - box.top - box.height / 2) / box.height * 1.4));
      const to = [pointer[0], pointer[1] * .4 - down];
      let turned = false;
      for (const k of [0, 1]) {
        if (Math.abs(to[k] - s.lean[k]) > .004) moved = Math.max(moved, now - 500);
        const step = (to[k] - s.lean[k]) * ease(.1, 17);
        if (Math.abs(step) > .0003) turned = true;
        s.lean[k] += step;
      }
      const ratio = Math.min(1, Math.sqrt(1.9e6 / (r.width * r.height * scale * scale)));
      const width = Math.round(r.width * scale * ratio), height = Math.round(r.height * scale * ratio);
      if (!width || !height) continue;
      const { canvas } = s.pen;
      if (!heard && s.on < .01 && !turned && !s.fresh && canvas.width === width && canvas.height === height) continue;   // at rest
      const lean = [s.lean[0] * LEAN[0], s.lean[1] * LEAN[1]];
      gl.draw(s.pen, s.set, { width, height, lean, level: s.level, on: s.on, t: now / 1000 % 3600, hops: s.hops, fade: s.fade });
      s.stage.style.setProperty('--dx', (lean[0] * r.width).toFixed(1) + 'px');
      s.stage.style.setProperty('--dy', (lean[1] * r.height).toFixed(1) + 'px');
      if (s.fresh) { s.fresh = false; s.stage.querySelector('picture').after(s.pen.canvas); }
    }
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    still = true;
    near.disconnect();
    cancelAnimationFrame(frame);
    frame = 0;
    for (const s of list) {
      drop(s);
      s.stage.style.removeProperty('--dx');
      s.stage.style.removeProperty('--dy');
    }
  }
  const point = (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer[0] = e.clientX / innerWidth * 2 - 1;
    pointer[1] = e.clientY / innerHeight * 2 - 1;
    wake();
  };
  const size = () => { for (const s of list) if (s.set) s.fade = fadeOf(s); wake(); };
  if (!still) {
    addEventListener('pointermove', point, { passive: true });
    scroller.addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', size);
  }
  return {
    wake,
    hold(view) {
      const before = held;
      held = byView.get(view) ?? null;
      if (before && before !== held) for (const o of [near, lit]) { o.unobserve(before.view); o.observe(before.view); }
      if (!held || still) return;
      held.seen = true;
      held.view.classList.add('lit');
      drop(held);
      hang(held);
    },
    end() {
      near.disconnect();
      lit.disconnect();
      removeEventListener('pointermove', point);
      scroller.removeEventListener('scroll', wake);
      removeEventListener('resize', size);
      stop();
      gl?.end();
    },
  };
}
