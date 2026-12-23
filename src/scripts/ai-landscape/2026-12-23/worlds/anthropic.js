// Anthropic's world (SPEC 2.5.1, brand sheet in 3.2): a warm reading room in ivory and oat paper, afternoon light.
// Only looks and placement live here. Every name, number and date on screen comes from the data file.
// The lid mark is the default one of worlds/_default.js: the spark in clay, as the press kit supplies it.
import { artOf } from './_default.js';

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
  character: { kind: 'sprite', floor: 3, size: 1.15 },
  backdrop: { y: -3.45, turn: -0.1 },                           // the room's own floor line meets the ground, the plain wall stands left
  props: [
    { file: 2, z: -3.5, x: 7.5, y: 0.42, w: 2.0 },              // prop-2: a plug on its cord, lying on the floor at the right
    { file: 3, z: -8.5, x: -8.6, y: 0.72, w: 1.8 },             // prop-3: the folder of cards, by the bookshelf
  ],
  fore: null,
  dust: '#F3D9C4',
  portrait: { x: -9.6, y: 5.0, z: -12.5, h: 4.4, turn: 0.16 },
  notes: [{ x: 0.225, y: 0.2 }, { x: 0.225, y: 0.2 }, { x: 0.075, y: 0.2, w: 0.235 }],
  wall: { name: [16.5, 41, 42, 59], line: [16.8, 61.5, 40.5, 79] },
};
