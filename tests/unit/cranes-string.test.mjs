// The string at /cranes/ (src/scripts/cranes/string.js): where crane n hangs, and a camera that holds every one of
// them in view, at any count and window. And its words (src/data/cranes.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COUNT, THREADS, camera, crane, pitchOf, placeOf, seen, sizeOf, slotOf } from '../../src/scripts/cranes/string.js';
import { COPY, THOUSAND } from '../../src/data/cranes.js';

test('a thousand cranes take a thousand places, forty on each of 25 threads', () => {
  assert.equal(THREADS.length, COUNT);
  const taken = new Set(), each = new Array(COUNT).fill(0);
  for (let n = 1; n <= THOUSAND; n++) { const { thread, rank } = slotOf(n); taken.add(`${thread}/${rank}`); each[thread]++; }
  assert.equal(taken.size, THOUSAND);
  assert.deepEqual(each, new Array(COUNT).fill(40));
});

test('the next string starts again at the first place', () => {
  assert.equal(placeOf(1000), 1000);
  assert.equal(placeOf(1001), 1);
  assert.deepEqual(slotOf(1001), slotOf(1));
});

test('a crane keeps its thread as the string fills, and is never through the one under it', () => {
  for (const hung of [26, 200, 1000]) {
    assert.equal(crane(20, 20).thread, crane(20, hung).thread);
    const above = crane(26, hung).y - crane(1, hung).y;
    assert.ok(above > 0.4 && Math.abs(above - pitchOf(hung)) < 1e-9, `${hung}: ${above}`);
  }
});

test('every crane is in view, turned any way, on a desktop; on a phone none is above or below it', () => {
  for (const hung of [1, 14, 60, 400, 1000]) {
    const box = sizeOf(hung);
    for (const [w, h, wide] of [[1280, 684, true], [1920, 960, true], [390, 706, false]]) {
      const cam = camera(box, w, h, wide ? { cx: 0.62, cy: 0.5, room: [w - 360, h * 0.94] } : { cx: 0.5, cy: 0.6, room: [w * 1.2, h - 200] });
      for (let n = 1; n <= hung; n++) {
        const c = crane(n, hung), r = THREADS[c.thread].r;
        for (const a of [0, 1.6, 3.1, 4.7]) {
          const at = seen([Math.sin(a) * r, c.y, Math.cos(a) * r], cam);
          assert.ok(at.near > 0 && Math.abs(at.y) < 1, `${n} of ${hung} at ${w}x${h}: y ${at.y}`);
          if (wide) assert.ok(Math.abs(at.x) < 1, `${n} of ${hung} at ${w}x${h}: x ${at.x}`);
        }
      }
    }
  }
});

test('the count and a crane say what they are', () => {
  assert.deepEqual(COPY.count(14), ['14 so far. 986 to go. ']);
  assert.deepEqual(COPY.count(1, 1001)[1], { href: '/cranes/#crane-1000', text: 'See the thousand before' });
  assert.equal(COPY.count(1000, 1, 1001)[1].href, '/cranes/', 'a finished string points at the one being filled');
  assert.match(COPY.count(null)[0], /can’t be reached/);
  assert.match(COPY.count(0)[0], /None yet/);
  assert.match(COPY.count(1000)[0], /All thousand/);
  assert.deepEqual(COPY.tag({ n: 1012, day: '2026-12-23', own: true }, 'A post'), ['A post', 'Crane 12, folded 23 Dec by you']);
  assert.equal(COPY.tag({ n: 3, day: '2026-12-01' })[0], 'A post since taken down');
});
