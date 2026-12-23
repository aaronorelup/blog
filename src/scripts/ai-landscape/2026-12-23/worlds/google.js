// Google's world (SPEC 2.5.3, brand sheet in 3.2): a night stage in black paper lit by four lanterns.
// Only looks and placement live here. Every name, number and date on screen comes from the data file.
// brandMode: Google's own guidelines speak against its colours in other people's work (SPEC 10, item 1).
import { artOf, mark } from './_default.js';
import before from './openai.js';

const X = 0;                               // where this company's stack stands in the row (scene/row.js)

// a 16:9 window is narrower: its words stand a little further left and break a little sooner
const slim = () => typeof window !== 'undefined' && window.innerWidth < 1.95 * window.innerHeight;

export default {
  id: 'google',
  brandMode: 'full',                       // or 'marks-only': glass, glow and line go house grey, the rest stays
  theme: { chrome: 'dark', ground: '#101115', ink: '#F8F9FA', glass: '#378AFF', rim: '#FFFFFF', glow: '#378AFF', line: '#378AFF',
    prism: ['#E0C027', '#D55F74', '#378AFF', '#29B585'] },     // the four brand colours, blended through the glass
  hour: { lamp: [0.15, 0.9, -0.3], warmth: 0 },                // lantern light from overhead, a little behind
  // the G in full colour on a white plate. The file carries its own clear space of one G width
  marks: { lid: mark('google', 'google-g'), icon: mark('google', 'google-g-small'), of: 'name', plate: 'white', clear: 'own' },
  art: artOf('google'),
  alt: {
    plate: 'A night stage in black paper: four hanging lanterns in yellow, red, blue and green, two doors, a search bar, a wall of small drawers and paper stars on threads.',
    hero: 'A four-point star with rounded points, in a soft blend of yellow, red, blue and green. This page\'s own drawing after the Gemini spark, not Google\'s file.',
    portrait: 'Cut-paper illustration of Sundar Pichai',
    person: 'Sundar Pichai',
  },
  // no router floor to stand on: the star floats at floor 1, a little smaller there so it clears the chrome. `out`: it
  // stands that much further from its stack on a longer ledge, one plate width clear of the G plate (never a pair with it)
  character: { kind: 'sprite', floor: 1, size: 0.9, perch: 0.78, out: 0.42 },
  // hung mirrored: the plain grey flat stands left, for the words, and the lanterns and the wall of drawers behind the stack
  backdrop: { y: -4.45, turn: -0.17, flip: true },
  portrait: { x: -6.2, y: 7.05, z: -20.2, h: 3.8, turn: 0.15, frame: '#6B4A2E' },
  notes: [{ x: 0.085, y: 0.15, get w() { return slim() ? 0.205 : 0.22; }, depth: 30 }, { x: 0.075, y: 0.15, w: 0.215, depth: 30 }, { x: 0.225, y: 0.12, w: 0.2, depth: 30 }],
  // the front, then from the left and well above, so the nine floors stand before the dark floor, then low and near from the right. (the last one is also asked for the room before, on the way in)
  // fit: the width that stays in view. A window narrower than 2.1 to 1 steps back instead of crowding the words, the picture and the stack
  cams: [
    (rig, at) => rig.orbit(-3, 18.6, 3.0, [at + 0.9, 2.95, 0], { cx: 0.63, fit: 16.6 }),
    (rig, at) => rig.orbit(-12, 19, 6.4, [at + 0.2, 2.7, 0], { cx: 0.52, fit: 17 }),
    (rig, at) => (at === X ? rig.orbit(14, 15.5, 1.6, [at + 1.1, 2.9, 0], { cx: 0.6, fit: 13.8 }) : before.cams[2](rig, at)),
  ],
  props: [
    { file: 2, z: -3.4, x: -9, y: 0.84, w: 1.35 },              // prop-2: a banana on a stool, at the left
    // prop-1 (a door) and prop-3 (a small index with a magnifying glass) are left out: the chest of the toy stands there
  ],
  fore: { z: 5.6, x: 2.36, y: 0.35, w: 3.3 },                  // four footlights at the front edge, right of the stack: close enough that their feet are below the frame
  dust: '#F8F9FA',
  wall: { name: [29.6, 36.5, 42, 48], line: [29.8, 49, 41.5, 71] },
};
