// OpenAI's world (SPEC 2.5.2, brand sheet in 3.2): a bright white gallery at noon, with very soft shadows.
// Only looks and placement live here. Every name, number and date on screen comes from the data file.
// The lid mark is the default one of worlds/_default.js: black on a white plate, alone, with more open space than any other.
import { artOf } from './_default.js';
import before from './anthropic.js';

const X = -4.2;                            // where this company's stack stands in the row (scene/row.js)

// a window under about 2 to 1 (a 16:9 screen) breaks the first line after "Capable, and", so no word is left alone
const slim = () => typeof window !== 'undefined' && window.innerWidth < 1.95 * window.innerHeight;

export default {
  id: 'openai',
  brandMode: 'full',                       // or 'marks-only': glass, glow and line go house grey (SPEC 10)
  theme: { chrome: 'light', ground: '#F2F1F0', ink: '#0D0D0D', glass: '#F3F3F3', rim: '#0D0D0D', glow: '#FFFFFF', line: '#0D0D0D' },
  ink2: '#9A5F00', tag: '#9A5F00',                             // the second ink: the figure's own amber, dark enough to read on white
  hour: { lamp: [-0.14, 1, -0.22], warmth: 0 },                // noon: the lamp almost overhead
  marks: { of: 'name', plate: 'white', clear: 0.75 },          // never tinted, never beside the wordmark, three quarters of its height clear
  art: artOf('openai'),
  alt: {
    plate: 'A white paper gallery at noon: a chat window in paper relief on the wall, with blank rows and a message bar, a laptop and a phone on low plinths.',
    hero: 'A round yellow felt figure with round black glasses and a small bow tie.',
    portrait: 'Cut-paper illustration of Sam Altman',
    person: 'Sam Altman',                                       // the gallery label under the frame: the name only
  },
  character: { kind: 'sprite', floor: 3, size: 1.15 },
  // hung mirrored: the wide plain wall stands left, for the words and the picture of who runs it, and the chat window behind the stack
  backdrop: { y: -4.7, turn: 0.12, flip: true },
  portrait: { x: -6.1, y: 7.05, z: -20.2, h: 3.7, turn: 0.15, frame: '#3A2A20' },
  notes: [{ x: 0.085, get y() { return slim() ? 0.12 : 0.155; }, get w() { return slim() ? 0.23 : 0.26; }, depth: 30 }, { x: 0.07, y: 0.47, depth: 30 }, { x: 0.212, y: 0.14, w: 0.21, depth: 30 }],
  // the front, then from the left and well above, so the nine floors stand before the white floor, then low from the right, looking up at what flies. (the last one is also asked for the room before, on the way in)
  // fit: the width that stays in view. A window narrower than 2.1 to 1 steps back instead of crowding the words, the picture and the stack
  cams: [
    (rig, at) => rig.orbit(4, 18.6, 3.0, [at + 0.9, 2.95, 0], { cx: 0.57, fit: 16.6 }),
    (rig, at) => rig.orbit(-14, 19, 6.6, [at + 0.2, 2.7, 0], { cx: 0.5, fit: 17 }),
    (rig, at) => (at === X ? rig.orbit(16, 16, 1.5, [at + 0.5, 3.0, 0], { cx: 0.52, fit: 14.8 }) : before.cams[2](rig, at)),
  ],
  props: [],                                                    // the room is ink and white and nothing else: the figure and what it holds are the only colour in it
  fore: null,
  dust: '#C9CDD5',
  wall: { name: [22, 36.5, 33, 42], line: [26.6, 47, 40.4, 59.5], cover: '#FDFDFD', bar: [28.5, 61.5, 37, 65.5] },
};
