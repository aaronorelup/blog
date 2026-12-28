// Which shopping lies on the belt, when it lands and when the belt carries it off. Everything comes from notes.json, once, before the first picture.
export const BAR = 16 * 60 / 132 / 4, ST = BAR / 16, at = (bar, step = 0) => (bar + step / 16) * BAR;
const S = (x) => x * x * (3 - 2 * x), c01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (a, b, x) => S(c01((x - a) / (b - a)));

export function makePlan(N, rand) {
  const P = N.parts, lines = N.lines, near = (list, t, d = .2) => list.find((n) => Math.abs(n[0] - t) < d), between = (part, a, b) => (P[part] ?? []).filter((n) => n[0] >= a && n[0] < b);
  const lineAt = (t0, t1, stem) => lines.find((l) => l.stem === stem && l.words[0][0] >= t0 && l.words[0][0] < t1);
  const chips = (t0, t1) => ['so', 'happy', 'see', 'me', 'looked'].flatMap((w) => between('chips/' + w, t0, t1).map((n) => ({ w: w.toUpperCase(), t: n[0], d: n[1], p: n[2] }))).sort((a, b) => a.t - b.t)
    .reduce((o, x) => { const l = o.at(-1); if (l && l.w === 'HAPPY' && x.w === 'HAPPY' && x.t - l.t < 2.6 * ST && !l.two) { l.two = x.t; l.d = x.t + x.d - l.t; } else o.push(x); return o; }, []);
  // one entry: what is on the belt between two pulls of the motor
  const L = [], add = (bar, end, o = {}) => L.push({ bar, end, t0: at(bar, -2) - .02, t1: at(end, -2) - .02, front: [], top: [], ...o });
  const spoken = (l) => l.words.map(([a, b, w]) => ({ w: w.replace(/[^A-Za-z']/g, '').toUpperCase(), t: a, d: b - a }));
  const sing = (o, bar, end) => { const l = lineAt(at(bar, -3), at(end, -3), 'lead'); if (!l) return; o.front = spoken(l); o.line = l;
    if (bar < 72) { const b = between('beeps', at(bar, -3), at(bar, 2)); if (b.length === 2) o.front.unshift({ w: 'YOU', t: b[0][0], d: b[0][1], beep: true }, { w: 'LOOKED', t: b[1][0], d: b[1][1], beep: true }); } };
  add(0, 4, { t0: -9, front: [{ w: 'YOU', t: at(2, 12), d: .4, beep: true, there: true }] }); add(4, 8);
  for (let b = 8; b < 44; b += 2) add(b, b + 2);
  add(44, 52, { mode: 'air' }); add(52, 56, { mode: 'nobody' }); add(56, 60, { mode: 'nobody' });
  for (let b = 60; b < 68; b += 2) add(b, b + 2);
  add(68, 70.6); add(70.6, 90, { mode: 'message' });
  for (const [a, b] of [[90, 92], [92, 94], [94, 96], [96, 98], [98, 99], [99, 101], [101, 102], [102, 103], [103, 104], [104, 106], [106, 109], [109, 110], [110, 113], [113, 114.4]]) add(a, b);
  add(114.4, 120, { mode: 'phone' });
  L.forEach((o, i) => {
    o.i = i; const { bar, end } = o;
    if (o.mode === 'nobody') {                                            // her tune, on two tins without a name
      const b = between('beeps', at(bar, -3), at(bar + 2)), n = lineAt(at(bar + 1, -3), at(bar + 2), 'adlib'), l = lineAt(at(bar + 2), at(bar + 4), 'low');
      o.front = [{ w: 'YOU', t: at(bar) - .35, tune: b.filter((_, k) => !(k % 2)), beep: true }, { w: 'LOOKED', t: at(bar) - .2, tune: b.filter((_, k) => k % 2), beep: true }];
      if (n) o.front.push({ w: 'NOBODY', t: n.words[0][0], d: n.words[0][1] - n.words[0][0] }); if (l) o.front.push(...spoken(l)); o.top = chips(at(bar + 2), at(bar + 4)); o.line = l;
    } else if (o.mode === 'message') {                                    // the two that never had a name stay behind
      o.front = [{ w: 'YOU', t: at(71, 4), quiet: true }, { w: 'LOOKED', t: at(71, 12), quiet: true }]; o.t1 = at(89.6);
    } else if (!o.mode) {
      if (bar >= 4) sing(o, bar, end); const c = chips(at(bar, -1), at(end, -1));
      if (o.front.length) o.top = c; else if (c.length) o.front = c;
      for (const l of lines) if (l.stem === 'adlib' && l.words[0][0] >= at(bar, -1) && l.words[0][0] < at(end, -1)) for (const [a, b, w] of l.words) o.top.push({ w: w.toUpperCase(), t: a, d: b - a, can: true });
      if (bar === 90) { o.front.slice(0, 2).forEach((q) => { q.stay = true; }); o.t0 = at(89.5); }
    }
    o.kicks = between('kick', at(bar, -1), at(end, -8)).map((n) => n[0]);
  });
  // the belt. A place on it is a load's number; the kick at the turn (and the ones shortly before it) pull it on by one
  const pulls = []; L.forEach((o, i) => {
    if (!i) return; const p = L[i - 1], tn = at(o.bar), long = o.bar - p.bar >= 2;
    let k = between('kick', tn - (long ? 7.3 : 2.2) * ST, tn + .5 * ST).map((n) => n[0]);
    if (o.bar === 4 || o.bar === 8) k = []; if (o.mode === 'message' || o.mode === 'phone' || o.mode === 'air') k = [];
    if (o.bar === 90) { pulls.push([at(89.5), 0, 0, i]); return; }          // the two tins are already standing there
    if (!k.length) { const slow = o.mode === 'message' || o.mode === 'phone' ? 14 : o.mode === 'air' ? 5 : 7; pulls.push([tn - slow * ST * .8, 1, slow * ST, i]); return; }
    const last = k.at(-1) > tn - ST, w = k.map((_, j) => (last && k.length > 1 ? (j === k.length - 1 ? .5 : .5 / (k.length - 1)) : 1 / k.length)); k.forEach((t, j) => pulls.push([t, w[j], .22 + .24 * w[j], i]));
  });
  // [second, part of one load, how long it takes]
  const belt = (t) => { let b = 0; for (const [a, w, d, i] of pulls) { if (!d) { if (t >= a) b += 1; continue; } if (t <= a) continue; const x = c01((t - a) / d); b += w * (1 - (1 - x) ** 2.4 * (1 + 1.4 * x)); } return b; };
  // what else lies there, by how much is going on
  const FULL = { 'the vowel opens': 1, 'first groove': 2, 'first groove, answered': 3, organ: 4, 'organ, full': 5, 'top deck': 6, 'same notes, new floor': 4, 'hand up': 5, 'slower than she said it': 3 };
  for (const o of L) { o.much = o.mode ? 0 : FULL[N.section(at(o.bar) + .1)] ?? 0; if (o.bar === 68) o.much = 2; if (o.bar >= 110) o.much = 1; o.r = rand(o.i * 97 + 5); }
  return { L, belt, pulls };
}
