// A ride from one part of the house into the next: where the page is after x of its time. What is worth watching on the
// way takes its own seconds: the paper doors, or the circle a company's room opens in. A section names that stretch in
// its markup, data-slow="from to seconds", in screens from its start (more than one: a comma between them). The rest
// goes at one pace, and the speed changes softly between them.
const PACE = 0.85;           // seconds a screen, where there is nothing to wait for
const SOFT = 0.3;            // seconds more at either end, to set off and to arrive

// what a section's data-slow says, as story positions
export const readSlow = (text, s0) => text.split(',').map((w) => { const [a, b, sec] = w.trim().split(/\s+/).map(Number); return { a: s0 + a, b: s0 + b, sec }; });

// from, to: story positions in screens. slow: [{ a, b, sec }], sorted, not overlapping. Returns { dur (ms), at(x) }
export function createRide(from, to, slow = []) {
  const dir = to < from ? -1 : 1, lo = Math.min(from, to), hi = Math.max(from, to);
  const s = [from], legs = [];
  const leg = (end, sec) => { const d = Math.abs(end - s.at(-1)); if (d > 0.0001) { s.push(end); legs.push(sec ?? d * PACE); } };
  for (const w of dir > 0 ? slow : [...slow].reverse()) {
    const a = Math.max(lo, w.a), b = Math.min(hi, w.b);
    if (b - a < 0.0001) continue;
    leg(dir > 0 ? a : b); leg(dir > 0 ? b : a, (w.sec * (b - a)) / (w.b - w.a));
  }
  leg(to);
  if (!legs.length) return { dur: 1, at: () => to };
  legs[0] += SOFT; legs[legs.length - 1] += SOFT;
  const t = [0]; for (const x of legs) t.push(t.at(-1) + x);
  // a curve through those points that never turns back: still at both ends, and between two legs a speed that suits both
  const v = legs.map((x, k) => (s[k + 1] - s[k]) / x);
  const m = s.map((_, k) => (k === 0 || k === legs.length ? 0 : (2 * v[k - 1] * v[k]) / (v[k - 1] + v[k])));
  return {
    dur: t.at(-1) * 1000,
    at(x) {
      const now = Math.min(1, Math.max(0, x)) * t.at(-1);
      let k = 0; while (k < legs.length - 1 && now > t[k + 1]) k++;
      const h = legs[k], p = (now - t[k]) / h, q = 1 - p;
      return s[k] * (1 + 2 * p) * q * q + s[k + 1] * p * p * (3 - 2 * p) + h * p * q * (m[k] * q - m[k + 1] * p);
    },
  };
}
