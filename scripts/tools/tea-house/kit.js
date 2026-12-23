// What the world is made with, at build time only: part() (one mesh) and merge() (many of one material), three's
// geometry in and three's Groups out, so a room is written with positions and rotations and nothing else. A material is
// a row of src/scripts/home/scene/materials.js. Every mesh wears the ink outline unless its last argument is 0. tag()
// says more about everything in a group, for bake.mjs: tess (the longest edge it may keep, so light has corners to lie
// on), sway(x, y, z) (0 to 1: how far the wind moves it there), set (a draw of its own), tint (0 to 3, a shade apart).
import { Group, Mesh } from 'three';
import { MAT } from '../../../src/scripts/home/scene/materials.js';

export const M = Object.fromEntries(Object.entries(MAT).map(([name, id]) => [name, { id, name }]));

const mesh = (geo, material, ink) => {
  const m = new Mesh(geo, material);
  m.userData = { ink };
  return m;
};

export const part = (geo, material, pos, rot, outline) => {
  const g = mesh(geo, material, outline !== 0);
  if (pos) g.position.set(...pos);
  if (rot) g.rotation.set(...rot);                 // [x, y, z] or [x, y, z, order]
  return g;
};

export const merge = (items, material, outline) => {
  const g = new Group();
  for (const { geo, pos, rot, scale } of items) {
    const m = part(geo, material, pos, rot, outline);
    if (scale) m.scale.setScalar(scale);
    g.add(m);
  }
  return g;
};

export const tag = (group, data) => {
  group.traverse((o) => { if (o.isMesh) Object.assign(o.userData, data); });
  return group;
};

export const group = (...parts) => { const g = new Group(); if (parts.length) g.add(...parts); return g; };

// The same world every bake.
export function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
