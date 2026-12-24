// Anthropic's world (SPEC 2.5.1, brand sheet in 3.2): a warm reading room in ivory and oat paper, afternoon light.
// Only looks and placement live here. Every name, number and date on screen comes from the data file.
// The lid mark is the default one of worlds/_default.js: the spark in clay, as the press kit supplies it.
import { artOf } from './_default.js';

// a 16:9 window is narrower: its words stand a little further left and break a little sooner
const slim = () => typeof window !== 'undefined' && window.innerWidth < 1.95 * window.innerHeight;

export default {
  id: 'anthropic',
  brandMode: 'full',                       // or 'marks-only': glass, glow and line go house grey (SPEC 10)
  theme: { chrome: 'light', ground: '#E8DDCC', ink: '#141413', glass: '#D97757', rim: '#F0EEE6', glow: '#D97757', line: '#D97757' },
  hour: { lamp: [-0.6, 0.62, -0.36], warmth: 0.6 },            // afternoon: a low warm lamp from the upper left
  marks: { of: 'brand', plate: 'white', clear: 0.5 },          // clear space of half the mark's height, never recoloured
  art: artOf('anthropic'),
  alt: {
    plate: 'A paper reading room in ivory and oat: tall bookshelves, an arched window, a desk with a terminal, torn clay-orange shapes joined by black cord.',
    hero: 'A clay-orange paper pebble with one black cord looping twice across it.',
    portrait: 'Cut-paper illustration of Dario Amodei',
    person: 'Dario Amodei',                                     // the gallery label under the frame: the name only
  },
  character: { kind: 'sprite', floor: 3, size: 1.15, sink: 0.085 },      // sink: its picture has a wide empty foot
  backdrop: { y: -3.45, turn: -0.1 },                           // the room's own floor line meets the ground, the plain wall stands left
  props: [
    { file: 2, z: 0, x: -5, y: 0.42, w: 2.0 },                  // prop-2: a plug on its cord, lying on the open floor at the left, clear of the names and the team
    { file: 3, z: -8.5, x: -8.6, y: 0.72, w: 1.8 },             // prop-3: the folder of cards, by the bookshelf
  ],
  fore: null,
  dust: '#F3D9C4',
  // who runs it, on the bookshelf. The words are ink on the plain wall beside it (a depth of 28 is near the wall, so they stay on
  // their piece of it when the pointer swings the camera)
  // (y2: where it hangs from the third stop on, higher, clear of the stack)
  portrait: { x: -11.7, y: 6.15, y2: 6.75, z: -15.4, h: 3.8, turn: 0.34 },
  notes: [{ x: 0.277, y: 0.18, w: 0.19, depth: 25 }, { x: 0.1, y: 0.16, depth: 28 }, { get x() { return slim() ? 0.058 : 0.083; }, y: 0.2, w: 0.178, depth: 28 }],
  // the front, then round to the left and well above, so the nine floors stand before the plain floor, then far round to the right: the plain wall there is the backdrop of the toy
  // fit: the width that stays in view. A window narrower than 2.1 to 1 steps back instead of crowding the words, the picture and the stack
  cams: [
    (rig, at) => rig.orbit(-3, 18.6, 3.0, [at + 0.9, 2.95, 0], { cx: 0.6, fit: 16.6 }),
    (rig, at) => rig.orbit(-18, 18.6, 6.4, [at + 0.2, 2.7, 0], { cx: 0.5, fit: 17 }),
    (rig, at) => rig.orbit(28, 17, 2.6, [at + 1.1, 2.55, 0], { cx: 0.59, fit: 15.1 }),
  ],
  wall: { name: [16.5, 41, 42, 59], line: [16.8, 61.5, 40.5, 79] },
};
