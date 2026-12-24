// HTML that rides on a point of the scene. project() says where a point of the world is in the window. pin() holds an
// element on one: a label stays HTML there, crisp and read by a screen reader.
import { Vector3 } from 'three';

export function createLabels(ctx) {
  const v = new Vector3();
  const size = { w: window.innerWidth, h: window.innerHeight };
  const pins = new Set();

  const labels = {
    resize(w, h) { size.w = w; size.h = h; },
    // A world point in CSS pixels. `behind` is true when it is behind the camera.
    project(p) {
      v.copy(p).project(ctx.camera);
      return { x: (v.x * 0.5 + 0.5) * size.w, y: (-v.y * 0.5 + 0.5) * size.h, behind: v.z > 1 };
    },
    // Hold `el` on a point. at: a Vector3, or a function that returns one (or { x, y } in pixels).
    // align: where the point touches the element, as fractions of its box (0 0 top left, 0.5 0.5 centre).
    pin(el, at, { dx = 0, dy = 0, ax = 0, ay = 0.5 } = {}) {
      el.classList.add('ail-pin');
      const pin = { el, at, dx, dy, ax, ay, on: true, drop() { pins.delete(pin); el.classList.remove('ail-pin'); el.style.transform = ''; } };
      pins.add(pin);
      return pin;
    },
    update() {
      for (const pin of pins) {
        if (!pin.on) continue;
        const at = typeof pin.at === 'function' ? pin.at() : pin.at;
        if (!at) continue;
        const p = at.isVector3 ? labels.project(at) : at;
        pin.el.style.transform = `translate3d(${(p.x + pin.dx).toFixed(1)}px,${(p.y + pin.dy).toFixed(1)}px,0) translate(${-pin.ax * 100}%,${-pin.ay * 100}%)`;
        // a pin its section has faded out is hidden as well, so Tab and a screen reader skip what nobody can see
        const o = pin.el.style.opacity;
        const gone = o !== '' && Number(o) < 0.1;
        if (gone) pin.el.style.visibility = 'hidden';
        else if (pin.el.style.visibility === 'hidden' && pin.gone) pin.el.style.visibility = '';
        pin.gone = gone;
      }
    },
  };
  return labels;
}
