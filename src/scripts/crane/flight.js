// Where the crane is and how it is turned at each moment, pure: folding(t, box) while the sheet over `box` folds,
// flying(t, box, view) from there over the page and out of the top of the window. Both answer { at, turn, size, ... }
// for gl.js: world units are CSS px, y up from the window's top, z toward the reader.
import { REST_DEG, upright } from './pose.js';
import { fromRows, lerp, mulq, slerp, smooth, turn } from './math.js';

export const FOLD_S = 8.2, REST_S = 1.1, FLY_S = 4.6;
const FLAT = [1, 0, 0, 0];
const HERO = mulq(mulq(turn([1, 0, 0], 24), turn([0, 1, 0], -30)), upright);
const LIFT = 130, CRANE = 0.94;   // px it rises off the page, and the crane's size to the sheet's

export function folding(s, box) {
  const t = s / FOLD_S, up = smooth(t, 0, 0.09), sway = Math.sin(s * 1.3) * up;
  return {
    fold: Math.max(0, Math.min(1, (t - 0.035) / 0.965)),
    at: [box.x + sway * 3, -box.y + up * 14 + Math.sin(s * 1.9) * 4 * up, LIFT * up],
    size: box.half * lerp(1, CRANE, smooth(t, 0.1, 1)),
    turn: mulq(turn([0, 1, 0], sway * 2.5), slerp(FLAT, HERO, smooth(t, 0.02, 0.86))),
    worn: smooth(t, 0.02, 0.3), shade: smooth(t, 0, 0.08), ink: 0.62 * smooth(t, 0, 0.05),
  };
}

const sub = (a, b) => a.map((x, i) => x - b[i]);
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const curve = (p, t) => p[0].map((_, i) => {
  const u = 1 - t;
  return u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i];
});

// Two easy beats where it is, then one wide climbing turn: out to the right, back over the text toward the reader,
// and past the top of the window.
export function flying(s, box, view) {
  const from = folding(FOLD_S, box), w = view.w, h = view.h, r = box.half;
  const p = [from.at, [box.x + w * 0.3, -box.y - h * 0.1, 200], [box.x + w * 0.42, -box.y + h * 0.4, 300], [box.x - w * 0.2, h * 0.34 + r, 480]];
  const run = Math.max(0, s - REST_S) / FLY_S, t = run * run * (1.7 - 0.7 * run);
  const at = curve(p, Math.min(1, t));
  const v = unit(sub(curve(p, Math.min(1, t + 0.02)), curve(p, Math.max(0, t - 0.01))));
  const later = unit(sub(curve(p, Math.min(1, t + 0.1)), curve(p, Math.min(0.98, t + 0.06))));
  const lean = Math.max(-1, Math.min(1, cross(v, later)[2] * 2.6));
  const z = unit(cross(v, [-0.2, 0.5, 1])), y = cross(z, v), q = fromRows([v, y, z]);
  const heading = mulq(mulq([q[0], -q[1], -q[2], -q[3]], turn([1, 0, 0], -lean * 16)), upright);
  // how far out of the top of the window it is, in its own size: its shadow goes with it, and past 0.4 it is gone
  const out = ((at[1] + h / 2 - from.size) / (1 - at[2] / 1500) - h / 2) / from.size;
  const beat = smooth(s, 0, 0.5) * (1 - 0.55 * smooth(run, 0.3, 0.5) * (1 - smooth(run, 0.62, 0.75)));
  const phase = s * lerp(8.2, 11.5, smooth(s, 0.5, REST_S + 0.6));
  return {
    wings: lerp(REST_DEG + 8, REST_DEG - 4 + 34 * Math.sin(phase), beat),
    at: [at[0], at[1] - Math.sin(phase + 0.7) * 9 * beat, at[2]],
    size: from.size, turn: slerp(from.turn, heading, smooth(run, 0, 0.2)),
    worn: 1, shade: 1, ink: 0.62 * (1 - smooth(run, 0.2, 0.5) * smooth(out, -1.7, 0.3)), done: run >= 1 || (run > 0.5 && out > 0.4),
  };
}
