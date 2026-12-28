// The song's notes, ready to ask: "when did this last sound, how strong, which one is it". Every answer comes from the second you give, never from the call before.
export function readNotes(J) {
  const upTo = (L, t, get) => { let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; if (get(L[m]) <= t) a = m + 1; else b = m; } return a; };       // how many are at or before t
  const part = (p) => J.parts[p] ?? (() => { throw new Error(`no part "${p}" in notes.json: ${Object.keys(J.parts).join(', ')}`); })();
  const N = {
    ...J, names: Object.keys(J.parts),
    count: (p, t) => upTo(part(p), t, (n) => n[0]),                                                                            // how many notes of this part have come
    last(p, t) { const L = part(p), i = upTo(L, t, (n) => n[0]) - 1; return i < 0 ? null : { i, t: L[i][0], d: L[i][1], pitch: L[i][2], v: L[i][3], age: t - L[i][0] }; },
    next(p, t) { const L = part(p), i = upTo(L, t, (n) => n[0]); return i >= L.length ? null : { i, t: L[i][0], d: L[i][1], pitch: L[i][2], v: L[i][3], wait: L[i][0] - t }; },
    now(p, t) { const L = part(p), o = []; for (let i = upTo(L, t, (n) => n[0]) - 1, k = 0; i >= 0 && k < 24; i--, k++) if (t < L[i][0] + L[i][1]) o.push({ i, t: L[i][0], d: L[i][1], pitch: L[i][2], v: L[i][3], age: t - L[i][0] }); return o; },   // all that are sounding
    hit(p, t, fade = .25) { const n = N.last(p, t); return n ? n.v * Math.exp(-n.age / fade) : 0; },                          // 0..1: jumps up at the note, falls away
    beat(t) { const B = J.beats, i = upTo(B, t, (x) => x) - 1; if (i < 0) return 0; const b = B[i + 1] ?? B[i] + (B[i] - (B[i - 1] ?? B[i] - .5)); return i + Math.min(1, (t - B[i]) / (b - B[i])); },
    bar(t) { return upTo(J.bars, t, (x) => x) - 1; },
    section(t) { return J.sections[upTo(J.sections, t, (x) => x[0]) - 1]?.[1] ?? null; },
    // the line that is sung now, or the last one: { text, en, who, words: [{ word, from, to, on: 0..1 }], from, to }. hold = seconds it stays after its last word
    line(t, hold = 1, who) { for (let i = J.lines.length - 1; i >= 0; i--) { const l = J.lines[i], a = l.words[0][0], b = l.words.at(-1)[1]; if (who && l.who !== who) continue; if (t >= a && t <= b + hold) return { i, text: l.text, en: l.en, who: l.who, from: a, to: b, words: l.words.map(([x, y, w]) => ({ word: w, from: x, to: y, on: Math.max(0, Math.min(1, (t - x) / Math.max(.03, y - x))) })) }; } return null; },
    // loudness of a stem, 0..1 (only for stems that have it in notes.json "levels")
    level(stem, t) { const s = J.levels?.[stem]; if (!s) throw new Error(`no level for "${stem}": ${Object.keys(J.levels ?? {}).join(', ')}`); const x = Math.max(0, Math.min(s.length - 1.001, t * 10)), i = Math.floor(x), v = (k) => { const n = parseInt(s[k] ?? '0', 36); return n ? 10 ** ((n - 35) * 1.5 / 20) : 0; }; return v(i) + (v(i + 1) - v(i)) * (x - i); },
  };
  return N;
}
