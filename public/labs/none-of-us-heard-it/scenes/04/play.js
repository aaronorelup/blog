// Who does what and when. Seconds of the song; the sounds themselves are in notes.json and mouth.json
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
// K: [[second, a, b, ...], ...]; between two rows it glides, two equal rows stand still
export function glide(K, t) { let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; const a = K[i], b = K[i + 1]; if (!b || t <= a[0]) return a.slice(1); const k = smooth(a[0], b[0], t); return a.slice(1).map((x, j) => mix(x, b[j + 1], k)); }
export const BAR = 2.5;

// ---- his poses. After every line his hand goes back to his mouth, because then he drums
const LINE = ['still', 'point', 'point', 'wide', 'still', 'still', 'still', 'ear', 'still', 'point', 'point', 'point', 'shrug', 'still', 'bow', 'still', 'still', 'ear', 'point', 'point', 'point', 'shrug',
  'still', 'still', 'still', 'still', 'still', 'still', 'point', 'point', 'wide', 'still', 'point', 'shrug', 'point', 'still', 'wide', 'still', 'wide', 'salute'];
const MORE = [[0, 'walk'], [8.62, 'put'], [9.3, 'still'], [10.4, 'mouth'], [11.05, 'ear'], [13.35, 'point'], [14.3, 'still'], [15.42, 'mouth'], [47.98, 'ear'], [49.2, 'mouth'], [49.95, 'ear'], [55.4, 'still'], [57.9, 'mouth'], [83.0, 'ear'], [97.95, 'ear'], [100.3, 'mouth'], [105.4, 'mouth'], [118.35, 'ear'], [121.0, 'mouth'],
  [128.55, 'still'], [163.6, 'ear'], [166.0, 'mouth'], [185.3, 'still'], [198.95, 'put'], [199.65, 'still'], [200.45, 'walk'], [205.55, 'still']];
export function poses(lines) {
  const P = MORE.map((x) => [...x]);
  lines.forEach((l, i) => { if (!LINE[i]) return; const a = l.words[0][0], b = l.words.at(-1)[1], next = lines[i + 1]?.words[0][0] ?? 999; P.push([a - .12, LINE[i]]); if (next - b > .5 && !(a > 131 && a < 151) && a < 181 && !MORE.some(([t]) => t >= b - .1 && t < b + .3)) P.push([b + .06, 'mouth']); });
  P.sort((a, b) => a[0] - b[0]);
  return (t) => { let i = 0; while (i < P.length - 1 && P[i + 1][0] <= t) i++; return { now: P[i][1], was: P[i - 1]?.[1] ?? P[i][1], age: t - P[i][0], i }; };
}

// ---- the words on the shop signs: how a line is cut into signs, and on which shop it starts (0 is the left one, 5 the right one)
export const SIGNS = [[[1, 1], 2], [[1, 2], 2], [[1, 2, 1, 1], 1], [[1, 1], 2], [[1, 1], 1], [[1, 1], 3], [[2, 1], 2], [[2, 1], 2], [[2, 1], 2], [[1, 2, 2], 1], [[1, 2, 1], 2], [[1, 1], 2], [[1, 2, 1], 1],
  [[2, 2, 1, 1], 1], [[2, 1, 1, 1], 1], [[1, 2, 1, 2, 1], 0], [[1, 2, 2, 1, 1], 1], [[2, 2], 3], [[1, 2, 1], 1], [[1, 2, 1], 2], [[1, 1], 2], [[1, 2, 1], 1],
  [[2, 2], 0, 2], [[2, 2], 4, 1], [[2, 2], 4, 0], [[1, 1], 2, 0], [[2, 2], 2, 0], [[1], 2, 0], [[1, 2, 2], 1], [[1, 2, 1], 2], [[1, 2, 1], 1], [[1, 2, 1], 2], [[1, 1], 2], [[1, 2, 1], 1], [[1], 1], [[1], 2], [[1], 3], [[1], 4], [[1, 1], 2], [[1, 1], 2]];
export const QUIET = new Set([26, 27]);                         // spoken, no hall behind it: the sign stays unlit, the words are only painted on it
export const HOLD = { 34: 181, 35: 181, 36: 181, 37: 181, 38: 188.5, 39: 200.5, 25: 142.9, 26: 148.6, 27: 150.6 };

// ---- how dark the three on the walls are: left (one bar late), right (two), over the ceiling (three)
export const DARK = [[8.9, 0, 0, 0], [9.5, .84, 0, 0], [15.2, .84, .14, 0], [15.8, .84, .34, 0], [35.4, .86, .4, 0], [38, .92, .68, 0], [55, .92, .7, .12], [66, .92, .72, .3], [85.4, .92, .74, .36], [90, .95, .88, .66], [118, .92, .86, .74], [131, .92, .86, .74], [133, .86, .8, .6], [143, .86, .8, .6], [144.5, .6, .5, .3], [150.6, .6, .5, .3],
  [151.4, .95, .92, .86], [171, .95, .92, .86], [174, 1, 1, .96], [186, 1, 1, .96], [193, .8, .72, .55], [199, .8, .7, .5], [202.8, .75, .65, .45], [204, 0, 0, 0]];

// ---- where camera six looks: x and y on the picture of the hall, and how close. In verse one she comes closer (his first shadow is still small then, GROW), with the first chorus the whole hall opens, in verse two she plays with the joystick. Twice, when he only drums (58 and 108), she looks at how he does it
export const VIEW = [[8.2, 978, 0, 1], [14.6, 978, 0, 1], [18.6, 985, 62, 1.2], [33.7, 985, 62, 1.2], [35.7, 978, 0, 1], [57.95, 978, 0, 1], [58.55, 996, 296, 2.05], [62.9, 996, 296, 2.15], [63.6, 978, 0, 1], [64.6, 978, 0, 1], [65.2, 958, 0, 1], [69.2, 958, 0, 1], [69.9, 1010, 0, 1], [74.6, 1010, 0, 1], [75.3, 926, 0, 1], [79.6, 926, 0, 1], [80.3, 1050, 0, 1], [84.9, 1050, 0, 1], [85.6, 978, 0, 1], [107.95, 978, 0, 1], [108.55, 996, 296, 2.05], [112.9, 996, 296, 2.15], [113.7, 978, 0, 1], [128.5, 978, 0, 1],
  [129.1, 640, -200, 1.62], [129.75, 640, -200, 1.62], [130.35, 1400, -200, 1.62], [130.75, 1400, -200, 1.62],
  [131.4, 470, -250, 2], [133.3, 470, -250, 2], [134, 1560, -40, 2], [135.8, 1560, -40, 2], [136.4, 1560, 120, 2], [138.4, 1560, 120, 2], [139.6, 1000, 170, 2.6], [150.7, 1000, 170, 2.9], [151.1, 978, 0, 1], [171, 978, 0, 1.01], [181, 978, -6, .985], [191, 978, 0, 1], [199.4, 978, 0, 1], [203, 1030, 10, 1.03], [214, 1030, 10, 1.03]];
// how much of the hall his torch fills: middle x, y and half the width, the height. It opens with the song and closes round him in the bridge
export const LAMP = [[8.9, 800, 480, 640, 520], [15.2, 800, 480, 640, 520], [16.5, 850, 470, 720, 540], [35.2, 860, 470, 740, 545], [36, 930, 455, 830, 570], [65, 935, 450, 850, 580], [85.5, 960, 445, 890, 590], [105.5, 980, 440, 940, 600], [118, 990, 440, 980, 615], [130.8, 990, 440, 980, 615], [131.6, 980, 480, 900, 560], [143.2, 980, 480, 900, 560], [144.4, 980, 770, 300, 330], [150.8, 980, 770, 280, 320],
  [151.12, 1000, 430, 1180, 690], [171, 1000, 430, 1180, 690], [172, 1010, 420, 1320, 740], [190, 1010, 420, 1320, 740], [196, 980, 460, 860, 590], [199.1, 980, 460, 860, 590], [200.6, 1180, 500, 760, 500], [203.8, 1500, 600, 360, 300]];
// how large the shadows are: a man's shadow on a shop at first, giants from the first chorus on
export const GROW = [[33.6, .74], [35.9, 1]];
// the giants lean in over him while he drums his break
export const LEAN = [[107, 0], [112.6, 9], [117.9, 21], [121.1, 21], [128.5, 13], [131, 0], [171, 0], [172, 7], [181, 7], [186, 0]];
// what else he has told camera six tonight: in the last chorus the shops at the ends light up with it. [shop, storey, words, second]
export const REST = [[0, 0, 'Spider', 151.7], [5, 0, 'Kettle', 152.35], [0, 1, 'Dummies', 154.2], [5, 1, 'Boxing Day', 154.85], [0, 2, 'Ten past three', 156.7], [5, 2, 'Phones', 157.35]];

// the close-up in the bridge: his eyes shut on the long word, on his boots when the hall has gone, up for the two things he says, shut again for the breath before the last chorus
export const NEAR = [[138.7, 'still'], [139.92, 'shut'], [141.35, 'down'], [143.55, 'still'], [145.5, 'down'], [148.75, 'still'], [149.75, 'shut'], [150.85, 'still'], [151.1, 'still']];

// the two times the hall says K all by itself: the whole building rattles
export const HALL_K = [13.0, 120.5];

// ---- the walk: thirteen steps in from the right, nine out again
export const STEP = .625;
export const walkX = (t, a, n, from, to) => { const s = clamp((t - a) / STEP, 0, n), i = Math.floor(s), k = s - i; return mix(from, to, (i + smooth(0, .8, k)) / n); };
