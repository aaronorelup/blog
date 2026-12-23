// The camera's stops: one framing per section, and a portrait one for tall windows (camera.js flies the curves through
// them, scripts/tools/tea-house/cull.js reads them to know what can ever be in sight). range is the staging tool's.
export const WAYPOINTS = [
  { name: 'garden',    pos: [0, 3.1, 19],    target: [0, 2.3, 3],     fov: 46, range: [0.00, 0.15],
    portrait: { pos: [0, 3.4, 21], target: [0, 2.8, 3], fov: 60 } },
  { name: 'threshold', pos: [0.2, 2.0, 8.6], target: [0, 1.7, -1],    fov: 44,  range: [0.185, 0.215],
    portrait: { pos: [0.2, 2.2, 10], target: [0, 1.9, -1], fov: 58 } },
  { name: 'alcove',    pos: [-1.4, 1.85, 2.4], target: [5.82, 1.8, -2.52], fov: 46, range: [0.25, 0.43],
    portrait: { pos: [-1.0, 2.0, 3.0], target: [5.9, 1.85, -1.6], fov: 60 } },
  { name: 'desk',      pos: [-2.43, 2.44, 1.93], target: [-4.76, 1.52, 1.92], fov: 70, range: [0.465, 0.645],
    portrait: { pos: [-2.2, 2.5, 2.0], target: [-4.7, 1.5, 1.95], fov: 78 } },
  { name: 'tea room',  pos: [1.1, 1.6, 1.4], target: [-2.48, 1.35, -4.63], fov: 46, range: [0.68, 0.825],
    portrait: { pos: [1.4, 1.8, 2.4], target: [-3.2, 1.5, -4.6], fov: 60 } },
  { name: 'gate',      pos: [0.6, 1.6, -1.2], target: [0, 2.4, 22],    fov: 48,  range: [0.86, 1.00],
    portrait: { pos: [0.6, 1.8, -1.2], target: [0, 2.6, 22], fov: 62 } },
];
