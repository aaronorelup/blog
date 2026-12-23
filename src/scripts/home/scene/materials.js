// The world's materials, one row each: the palette key it is painted with, then what the shader needs to know. The
// baker writes a row's number into every vertex and the browser uploads the rows as one uniform array, so the order is
// the contract between them (world.bin): add at the end, and bake again.
//   e: a palette key it gives off by itself   flat: 1 takes no light at all   lamp: its share of the lamps' light
//   pat: a drawn surface (PATTERNS, shaders/world.glsl)
export const PATTERNS = ['', 'wood', 'tatami', 'tiles', 'grass', 'plaster', 'stone', 'paper', 'bark', 'cloth', 'noren', 'planks', 'snow'];
const p = (name) => PATTERNS.indexOf(name);

export const MATERIALS = [
  ['grass', { key: 'grass', pat: p('grass') }], ['grassDark', { key: 'grassDark' }], ['leaf', { key: 'leaf' }], ['leafDark', { key: 'leafDark' }],
  ['trunk', { key: 'trunk', pat: p('bark') }], ['stone', { key: 'stone', pat: p('stone') }], ['stoneDark', { key: 'stoneDark', pat: p('stone') }],
  ['wood', { key: 'wood', pat: p('wood') }], ['woodDark', { key: 'woodDark', pat: p('wood') }], ['beam', { key: 'beam', pat: p('wood') }],
  ['ceil', { key: 'ceil', pat: p('planks') }], ['plank', { key: 'plank', pat: p('planks') }],
  ['wall', { key: 'wall', pat: p('plaster') }], ['cream', { key: 'cream', pat: p('plaster') }], ['shoji', { key: 'shoji', e: 'shojiEmis', pat: p('paper') }],
  ['tatami', { key: 'tatami', pat: p('tatami') }], ['paper', { key: 'paper' }], ['roof', { key: 'roof', pat: p('tiles') }], ['roofRidge', { key: 'roofRidge' }],
  ['lampPaper', { key: 'lampPaper', flat: 1 }], ['lampGlow', { key: 'lampGlow', flat: 1 }], ['flame', { key: 'flame', flat: 1 }],
  ['clay', { key: 'clay' }], ['iron', { key: 'iron' }], ['tea', { key: 'tea' }], ['glaze', { key: 'glaze' }], ['porcelain', { key: 'porcelain' }],
  ['verm', { key: 'vermilion' }], ['petal', { key: 'petal' }], ['cushion', { key: 'cushion', pat: p('cloth') }], ['cushion2', { key: 'cushion2', pat: p('cloth') }],
  ['tataki', { key: 'tataki', pat: p('stone') }], ['mtnNear', { key: 'mtnNear' }], ['mtnFar', { key: 'mtnFar' }],
  ['indigo', { key: 'indigo', pat: p('noren') }], ['catCream', { key: 'catCream' }], ['catOrange', { key: 'catOrange' }], ['catDark', { key: 'catDark' }], ['nose', { key: 'nose' }],
  ['hillNear', { key: 'hillNear', flat: 1 }], ['hillMid', { key: 'hillMid', flat: 1 }], ['hillFar', { key: 'hillFar', flat: 1 }],
  ['hillBack', { key: 'hillBack', flat: 1 }], ['ridge', { key: 'ridge', flat: 1 }],
  // the winter's
  ['snow', { key: 'snow', e: 'snowEmis', lamp: 0.3, pat: p('snow') }], ['xgold', { key: 'xgold', flat: 1 }], ['xgoldLit', { key: 'xgold' }], ['xberry', { key: 'xberry', flat: 1 }],
  ['xribbon', { key: 'xred', flat: 1 }], ['xink', { key: 'ink', flat: 1 }], ['xfir', { key: 'xfir', lamp: 0.1 }], ['xclump', { key: 'xclump', flat: 1 }],
  ['xgiftRed', { key: 'xred', e: 'xgiftRE' }], ['xgiftSlate', { key: 'xslate', e: 'xgiftSE' }], ['heri', { key: 'heri' }], ['koi', { key: 'koi' }], ['peak', { key: 'cloud', flat: 1 }],
];
export const MAT = Object.fromEntries(MATERIALS.map(([name], i) => [name, i]));
