// xAI's world (SPEC 2.5.5, brand sheet in 3.2): a stark white hangar at dawn. The pattern the other four copy.
// Only looks and placement live here. Every name, number and date on screen comes from the data file.
import { artOf, mark } from './_default.js';
import before from './meta.js';

const X = 8.4;                                                  // where its stack stands in the row of five

export default {
  id: 'xai',
  brandMode: 'full',                       // or 'marks-only': glass, glow and line go house grey (SPEC 10)
  theme: { chrome: 'light', ground: '#F9F8F6', ink: '#0A0A0A', glass: '#0A0A0A', rim: '#FFFFFF', glow: '#FFFFFF', line: '#E04A26' },
  hour: { lamp: [0.5, 0.35, 0.8], warmth: 0.15 },              // low, hard dawn light from the upper right, as in the mirrored plate
  marks: { lid: mark('xai', 'grok-mark'), of: 'brand', plate: 'white', clear: 0.5 },
  art: artOf('xai'),
  alt: {
    plate: 'A white paper hangar at dawn: a rocket and gantry through the door, black server racks, a shelf of coloured discs with eye slits.',
    hero: 'A glossy black sphere with two white eye slits, cut from paper.',
    portrait: 'Cut-paper illustration of Elon Musk',
    person: 'Elon Musk',                                        // the gallery label under the frame: the name only
  },
  character: { kind: 'orb3d', floor: 3, size: 1.0 },            // a real sphere whose eyes follow the pointer
  // hung low and mirrored, turned so the black stack and the black sphere stand against the pale wall and the
  // coloured discs. The gantry and the rocket stand right of the stack, behind the callouts, never behind the stack
  backdrop: { y: -6.15, turn: -0.17, full: true, flip: true },
  portrait: { x: -4.0, y: 6.15, z: -21.5, h: 3.7, turn: 0.118, frame: '#1D1B1A' },      // on the hangar's one blank board, low enough to stay whole from all three places
  // low, like something about to take off, then from above, so the nine floors show their tops, then from the other side,
  // with the team on the floor before the open door
  cams: [
    (rig, at) => rig.orbit(-7.2, 19, 2.0, [at + 0.9, 2.7, 0], { cx: 0.622, cyd: 0.555, fit: 17 }),
    (rig, at) => rig.orbit(-6, 18.8, 5.4, [at + 0.3, 2.55, 0], { cx: 0.53, cyd: 0.555, fit: 16.9 }),
    (rig, at) => (at === X ? rig.orbit(11, 20, 4.7, [at + 0.9, 2.4, 0], { cx: 0.4, cyd: 0.555, fit: 17.9 }) : before.cams[2](rig, at)),
  ],
  notes: [{ x: 0.075, y: 0.095, w: 0.25 }, { x: 0.075, y: 0.115, w: 0.2 }, { x: 0.075, y: 0.1, w: 0.225 }],
  props: [
    { file: 1, z: -3.5, x: 7.15, y: 0.55, w: 3.0 },              // prop-1: the car with no badge, low on the right
  ],
  fore: null,
  dust: '#FFFFFF',
  wall: { name: [69, 25.5, 81, 37.5], line: [69.2, 38.5, 81.2, 53] },
};
