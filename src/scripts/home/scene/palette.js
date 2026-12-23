// The world's colours and light between day (mix 0) and night (mix 1), as plain numbers: no engine in here, so the
// baker (scripts/tools/tea-house/) reads the same file as the browser. TABLE holds one [day, night] pair a key;
// colourAt(key, mix) lerps the pair and gives it in linear light, which is what the shaders work in. lightAt(mix) is the
// light rig: the sky's and the ground's fill, the sun that becomes the moon, the lamps. The page's own colours are
// tokens.css's, not these.
export const TABLE = {
  cream: [0xFBF3E8, 0x6A6880], skyTop: [0x5FA9E6, 0x070B24], skyLow: [0xD6EDF8, 0x2C3563], cloud: [0xFFFFFF, 0x454C7C], cloudLow: [0xC9DDF0, 0x232A50],
  wall: [0xF0A6B8, 0x8A5467], shoji: [0xFBEBC6, 0x7A644C], shojiEmis: [0x8A744A, 0xD69245],
  wood: [0xC4874F, 0x7A5136], woodDark: [0x9A5F36, 0x56392A], beam: [0xB2703F, 0x68442F], tatami: [0xE8CF96, 0x8F7A56], heri: [0x5F7350, 0x35422F],
  ceil: [0xD9AE7A, 0x74543A], plank: [0xC99563, 0x6E4D38],
  grass: [0x9DC063, 0x2C4A40], grassDark: [0x7E9F4A, 0x25402F], grassTip: [0xBBD67C, 0x3F6350], leaf: [0x8FB455, 0x3E5B3E], leafDark: [0x6E8F3D, 0x2E4A33],
  gravel: [0xE9DDC4, 0x4C5268], trunk: [0x8C5540, 0x3D2A2C], stone: [0xCBC4B6, 0x5E667A], stoneDark: [0x9E9A94, 0x434A5E],
  clay: [0x7A5B52, 0x4A3835], iron: [0x4E4E5C, 0x2C2D3A], tea: [0xB9793A, 0x7A4A28], glaze: [0x7FA79B, 0x476660], porcelain: [0xF5EFE4, 0xA79C8E],
  vermilion: [0xD1553A, 0x8C3E30], ink: [0x3A2E36, 0x0A0C1A], petal: [0xF9BCCD, 0xB67E9E], petalLit: [0xFFE1E8, 0xE3AEC4], petalLow: [0xE58FAB, 0x6E4A78],
  paper: [0xF3E7D2, 0xC7B28D], indigo: [0x3F5487, 0x2A3764], noren: [0xF6EEDD, 0xB9A88C],
  hillNear: [0x8FAF6E, 0x243449], hillMid: [0x9DBB86, 0x2B3957], hillFar: [0xAFC9B4, 0x35436A], hillBack: [0x7FA35A, 0x1E2C40], ridge: [0xA9C6DA, 0x3A4776],
  roof: [0x8E97B4, 0x3E4768], roofRidge: [0x737C9C, 0x323A58], cushion: [0x6E7DA6, 0x434E74], cushion2: [0xC96F62, 0x7C4544], tataki: [0xAA9A87, 0x554B49],
  mtnNear: [0x5C6B8A, 0x4A5573], mtnFar: [0x8796B4, 0x5F6B8A],
  lampPaper: [0xF3E8CC, 0xFFD892], lampGlow: [0xF4EAD0, 0xFFF0C8], flame: [0xE9DCB4, 0xFFE6A8],
  water: [0x6FB3B8, 0x14284A], waterDeep: [0x3F8795, 0x0B1530], lily: [0x7FA94C, 0x2F5240], koi: [0xF2641F, 0xD0602A],
  catCream: [0xFFF4E4, 0xB9A493], catOrange: [0xE9A255, 0x9A6236], catDark: [0x4D4247, 0x2C2630], nose: [0xE88C94, 0x9A5A66],
  // the winter's own (scripts/tools/tea-house/winter/index.js says why each is what it is)
  snow: [0xFFFFFF, 0xCCCDE2], snowEmis: [0x000000, 0x4A4A58], flake: [0xFFFFFF, 0x9197C2], xgold: [0xBE7A10, 0xF0C06A], xberry: [0xC2603F, 0xE2795C],
  xfir: [0x6E8B3D, 0x8FAE55], xclump: [0x546A2E, 0x2C3B29], xgiftRE: [0x000000, 0x783825], xgiftSE: [0x000000, 0x3A435D], xslate: [0x6E7A9B, 0x39425F],
  xred: [0xC2603F, 0x803D2C], black: [0x000000, 0x000000],
};

const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export function colourAt(key, m) {
  const [d, n] = TABLE[key];
  return [16, 8, 0].map((s) => { const a = (d >> s) & 255; return lin((a + (((n >> s) & 255) - a) * m) / 255); });
}

const mix = (a, b, m) => a.map((v, i) => v + (b[i] - v) * m);
const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };

// What lights the world, each [day, night]. sun and room are directions toward the light: the garden's sun, and the
// low one that comes in at the back windows. fill is what shade still gets from above, floor from below,
// inside the same in a room, where all of it has bounced off wood and straw.
const RIG = {
  sun: [[7, 11, 9], [-8, 12, 7]], room: [[-0.42, 0.42, -0.8], [-0.36, 0.5, -0.78]],
  sunC: [[0.62, 0.53, 0.38], [0.2, 0.25, 0.42]], roomC: [[0.72, 0.56, 0.34], [0.09, 0.13, 0.26]],
  fill: [[0.62, 0.64, 0.72], [0.17, 0.2, 0.36]], floor: [[0.52, 0.47, 0.44], [0.08, 0.08, 0.14]],
  inside: [[1.22, 1.08, 0.92], [0.15, 0.16, 0.27]],
  lamp: [[0, 0, 0], [2.3, 1.28, 0.56]],
};
export function lightAt(m) {
  const at = {};
  for (const k in RIG) at[k] = mix(RIG[k][0], RIG[k][1], m);
  at.sun = unit(at.sun); at.room = unit(at.room);
  return at;
}
