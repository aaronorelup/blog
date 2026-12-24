// Things in the scene you can touch. A spot is a real <button> laid over a point of the world, so a mouse, a finger, Tab
// and a screen reader all reach it, and what it does is drawn by the scene:
//   const t = createTouch(ctx, el);  const bell = t.spot({ at: () => v, w: 1.2, h: 1.2, label: 'Ring the bell', tap() {} });
//   each frame: bell.on = true (off by default), then read bell.hover (0..1, eased) and call t.update(dt)
import { $ } from './dom.js';

export function createTouch(ctx, el) {
  const stage = $('.ail-stage', el) || el, spots = [];
  const box = document.createElement('div');
  box.className = 'ail-touch';
  stage.append(box);
  return {
    spots,
    // at: a function giving the middle of the thing in the world. w, h: its size there
    spot({ at, w = 1, h = 1, label = '', tap = null, press = null, release = null }) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ail-spot'; b.setAttribute('aria-label', label); b.hidden = true;
      box.append(b);
      const s = { el: b, at, w, h, on: false, hover: 0, over: false, down: false, taps: 0, label(text) { if (b.getAttribute('aria-label') !== text) b.setAttribute('aria-label', text); } };
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') s.over = true; });
      b.addEventListener('pointerleave', () => { s.over = false; });
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) s.over = true; });
      b.addEventListener('blur', () => { s.over = false; });
      b.addEventListener('click', () => { s.taps++; if (tap) tap(s); });
      if (press || release) {
        const up = () => { if (!s.down) return; s.down = false; if (release) release(s); };
        b.addEventListener('pointerdown', (e) => { s.down = true; try { b.setPointerCapture(e.pointerId); } catch { /* a finger already lifted */ } if (press) press(s); });
        b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
        b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !s.down) { s.down = true; if (press) press(s); } });
        b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up(); });
      }
      spots.push(s);
      return s;
    },
    update(dt) {
      for (const s of spots) {
        s.hover += ((s.on && s.over ? 1 : 0) - s.hover) * (ctx.reduced ? 1 : 1 - Math.exp(-12 * dt));
        if (s.el.hidden === s.on) {
          // (the keyboard stays in the scene: when the thing it was on goes, it moves to another that is there)
          const held = !s.on && document.activeElement === s.el, other = held && spots.find((q) => q.on && !q.el.hidden);
          s.el.hidden = !s.on; if (!s.on) s.over = false;
          if (other) other.el.focus({ preventScroll: true });
        }
        if (!s.on) continue;
        const v = s.at(), p = ctx.labels.project(v), c = ctx.camera;
        const px = window.innerHeight / (2 * Math.max(0.1, c.position.distanceTo(v)) * Math.tan((c.fov * Math.PI) / 360));
        const w = Math.max(44, s.w * px), h = Math.max(44, s.h * px);
        s.el.style.width = `${w.toFixed(0)}px`; s.el.style.height = `${h.toFixed(0)}px`;
        s.el.style.transform = `translate3d(${(p.x - w / 2).toFixed(1)}px,${(p.y - h / 2).toFixed(1)}px,0)`;
      }
    },
    leave() { for (const s of spots) { s.on = s.over = s.down = false; s.hover = 0; s.el.hidden = true; } },
    dispose() { box.remove(); },
  };
}
