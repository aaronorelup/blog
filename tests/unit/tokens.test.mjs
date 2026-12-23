// src/styles/tokens.css: every ink a small text wears reads at 4.5:1 or better (WCAG AA) on each solid ground of its
// mode: page, tile, hover and code. head is for titles, so it isn't here; lit stands in for it on a small word by day.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const css = fs.readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');
const rgb = (name) => {
  const m = new RegExp(`--${name}: rgb\\((\\d+), (\\d+), (\\d+)\\)`).exec(css);
  assert.ok(m, `--${name} is a plain rgb()`);
  return m.slice(1).map(Number);
};
const luminance = (c) => c.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const INKS = ['strong', 'body', 'quiet', 'soft', 'accent', 'gold'];
for (const mode of ['day', 'night']) {
  test(`${mode}: every small-text ink reads on every ground`, () => {
    const inks = INKS.map((n) => `${mode}-${n}`).concat(mode === 'day' ? ['pc-lit'] : [`${mode}-head`]);
    for (const ink of inks) {
      for (const ground of ['page', 'tile', 'hover', 'code']) {
        const ratio = contrast(rgb(ink), rgb(`${mode}-${ground}`));
        assert.ok(ratio >= 4.5, `--${ink} on --${mode}-${ground} is ${ratio.toFixed(3)}:1`);
      }
    }
  });
}
