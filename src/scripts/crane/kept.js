// This reader's own cranes, by post: { slug: [n, day] } in localStorage['ao-cranes'], the only place that knows whose
// they are. Written by a fold (crane/index.js), read there and on the string (cranes/index.js).
const KEY = 'ao-cranes';
const whole = ([, v]) => Array.isArray(v) && Number.isInteger(v[0]) && v[0] > 0 && /^\d{4}-\d\d-\d\d$/.test(v[1]);

export function kept() {
  try { return Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(KEY)) ?? {}).filter(whole)); } catch { return {}; }
}
export function keep(slug, crane) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...kept(), [slug]: crane })); } catch { /* a private window, or full */ }
}
