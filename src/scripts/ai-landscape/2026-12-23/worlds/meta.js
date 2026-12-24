// Meta's world (SPEC 2.5.4, brand sheet in 3.2): an open morning sky in pale blue and white paper.
// Only looks and placement live here. Every name, number and date on screen comes from the data file.
// brandMode: Meta's page says logo use needs approval (SPEC 10, item 2). The owner may flip it.
import { artOf, mark } from './_default.js';
import before from './google.js';

const X = 4.2;                                                  // where its stack stands in the row of five

export default {
  id: 'meta',
  brandMode: 'full',                       // or 'marks-only': glass, glow and line go house grey, the rest stays
  theme: { chrome: 'light', ground: '#F1F4F7', ink: '#1C2B33', glass: '#0064D4', rim: '#DBECFF', glow: '#0064D4', line: '#0064D4' },
  hour: { lamp: [-0.55, 0.6, 0.4], warmth: 0.2 },              // morning sun, low from the front left
  // the company logo in one ink colour (the file in marks/meta/ and where it came from: its SOURCE.txt).
  // The file's own box is half again as tall as the symbol, so one box height clear on every side leaves close
  // to twice the symbol's height, and the symbol stays over 12 px on a lid in the row
  marks: { lid: mark('meta', 'meta-logo'), of: 'name', plate: 'white', clear: 1 },
  art: artOf('meta'),
  alt: {
    plate: 'A morning sky in pale blue and white paper: layers of cloud, one blue ribbon looping across like handwriting, floating blank panels and a felt hill.',
    hero: 'A small cream felt figure with a rounded hood and a simple face.',
    portrait: 'Cut-paper illustration of Mark Zuckerberg',
    person: 'Mark Zuckerberg',
  },
  character: { kind: 'sprite', floor: 3, size: 1.05 },
  backdrop: { y: -4.2, turn: -0.1 },
  // who runs it hangs in the open sky, on the string that held a calendar (a product this page says nothing about)
  portrait: { x: 11.86, y: 6.42, z: -19.28, h: 5, turn: -0.362, frame: '#C9DCEE' },
  // low under the sky, then from the right and above, with plain cloud behind the names, then from the left along the errand's road
  cams: [
    (rig, at) => rig.orbit(-6, 17.8, 2.8, [at + 1.1, 3.1, 0], { cx: 0.545, cyd: 0.52, fit: 16 }),
    (rig, at) => rig.orbit(17, 18.4, 5.0, [at + 0.3, 2.65, 0], { cx: 0.5, cyd: 0.545, fit: 16.5 }),
    (rig, at) => (at === X ? rig.orbit(-19, 19.4, 4.2, [at + 0.9, 2.4, 0.1], { cx: 0.59, cyd: 0.55, fit: 17.4 }) : before.cams[2](rig, at)),
  ],
  notes: [{ x: 0.075, y: 0.35, w: 0.25 }, { x: 0.075, y: 0.165, w: 0.2 }, { x: 0.075, y: 0.262, w: 0.245 }],
  names: -1,
  props: [],
  fore: { z: 1.2, x: 4.5, y: 0.66, w: 4.4 },                    // a bank of cloud with a loop of blue ribbon, standing on the floor beside the stack
  dust: '#FFFFFF',
  wall: { name: [9, 53, 36, 67.5], line: [9.2, 69, 36.5, 79.5] },
};
