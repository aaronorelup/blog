// What happens when: the hole, the light, who is there. Seconds of the song.
export const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export const keys = (t, K) => { let i = 0; while (i < K.length && K[i][0] <= t) i++; if (!i) return K[0][1]; if (i === K.length) return K[i - 1][1]; const [a, x] = K[i - 1], [b, y] = K[i], u = ease((t - a) / (b - a)); return Array.isArray(x) ? x.map((q, j) => q + (y[j] - q) * u) : x + (y - x) * u; };
// a step at second a: jumps, swings over, settles
const jump = (t, a, d = .5) => { const u = (t - a) / d; return u <= 0 ? 0 : 1 - Math.exp(-5 * u) * Math.cos(7 * u); };
const steps = (t, L) => L.reduce((s, [a, v]) => s + v * jump(t, a), 0);

// every "Bigger than that" makes the hole bigger; the father's shovel takes a slice at every stroke; three times somebody lets the cord go
const WIDER = [[60.75, .06], [64.75, .06], [72.75, .12], [116.75, .08], [120.75, .08], [128.75, .10], [160, .015], [162, .015], [168.75, .05], [172.75, .05], [180.75, .08], [184.75, .025], [188.75, .025], [192.75, .025], [196.75, .025], ...[166, 168, 170, 172, 174, 176, 178, 182, 184, 186, 188, 190, 192, 194].map((a) => [a, .006])];
const DEEPER = [[43, .05], [44, .04], [45, .05], [46, .04], [47, .05], [48, .04], [49, .05], [50, .05], [51, .05], [52, .05], [53, .04], [106, .06], [107, .06], [108, .06], [109, .06], [142, .05], [146, .05], [150.75, .05]];
export const GROW = WIDER.filter((q) => q[1] > .02 || q[0] > 159 && q[0] < 163).map((q) => q[0]);
export function hole(t) {
  const wide = 1.06 + steps(t, WIDER) * .86, deep = 1 + steps(t, DEEPER) * .8 + 1.35 * ease((t - 198) / 11.8) + .16 * ease((t - 198) / 4) ;
  return { A: wide, D: deep, narrow: keys(t, [[0, 1.02], [41.5, 1.02], [46, .97], [54, .93], [138, .92], [166, .90], [182, .92], [196, .95], [210, 1]]), size: keys(t, [[0, 1.12], [41, 1.08], [54, .94], [106, .92], [112, .84], [138, .86], [166, .86], [190, .82], [198, .78], [210, .58], [226, .58]]) };
}
export const TURF = [[221.5, .10], [222.5, .12], [223.5, .12], [224.5, .1], [224.8, .06], [225, .08], [225.25, .16], [226.5, .1], [227.5, .24]];
export const closed = (t) => TURF.reduce((s, [a, v]) => s + v * ease((t - a) / .22), 0);

// light: [sky above, sky below, how much of it, what falls on the people, on the earth]
export const LIGHT = {
  high: [[0, [.30, .48, .78]], [130, [.30, .48, .80]], [142, [.36, .46, .70]], [166, [.42, .45, .66]], [182, [.36, .32, .56]], [198, [.22, .22, .46]], [212, [.09, .13, .32]], [226, [.03, .05, .15]]],
  low: [[0, [.86, .90, .92]], [130, [.90, .90, .84]], [142, [1, .84, .56]], [166, [1, .74, .42]], [182, [1, .60, .36]], [198, [.92, .46, .38]], [212, [.42, .36, .50]], [226, [.10, .13, .27]]],
  people: [[0, [1, .98, .92]], [130, [1, .97, .88]], [142, [1.06, .90, .70]], [166, [1.10, .88, .64]], [182, [1.06, .80, .60]], [198, [.98, .74, .60]], [212, [1.0, .74, .52]], [222, [.86, .66, .50]], [227, [.5, .42, .44]]],
  earth: [[0, [1, .95, .86]], [130, [1, .92, .8]], [142, [1.1, .84, .6]], [166, [1.15, .82, .52]], [182, [1.05, .70, .48]], [198, [.9, .6, .46]], [212, [.80, .56, .40]], [222, [.60, .44, .34]], [227, [.2, .18, .2]]],
};

// who comes when, where they stand: edge (b t l r), along (-1..1), row (0 = in front), size, the voices that are theirs
const near = (v) => '05_crowd_near/' + v, far = (v) => '06_crowd_far/' + v;
export const CAST = [
  { id: 'cat', sheet: 'props', edge: 'b', along: .04, row: 1, size: .74, from: 95.55, to: 100.9 },
  { id: 'chair', sheet: 'props', edge: 'b', along: -.80, row: 2, size: .80, from: 182.5, to: 216.64 },
  { id: 'cat-again', as: 'cat', sheet: 'props', edge: 'b', along: .475, row: 1, size: .66, from: 190.75, to: 999 },
  { id: 'nine', sheet: 'kids', edge: 'b', along: -.32, row: 0, size: 1.62, from: -9, to: 217.4, voice: near('af_sky') },
  { id: 'lou', sheet: 'kids', edge: 'b', along: .15, row: 0, size: 1.26, from: -9, to: 999, voice: near('af_bella') },
  { id: 'bell', sheet: 'elders', edge: 'b', along: .60, row: 1, size: 1.46, from: 73.4, to: 214.6, voice: near('bf_emma') },
  { id: 'dad', sheet: 'elders', edge: 'b', along: -.07, row: 2, size: 1.62, from: 138, to: 213.1, away: [154.2, 157.9], voice: near('bm_george') },
  { id: 'michael', sheet: 'bus', edge: 'b', along: -.67, row: 0, size: .96, from: 181.9, to: 216.2, voice: near('am_michael') },
  { id: 'sarah', sheet: 'bus', edge: 'b', along: -.90, row: 0, size: .84, from: 182.2, to: 216.5, voice: near('af_sarah') },
  { id: 'puck', sheet: 'bus', edge: 'l', along: -.42, row: 1, size: .80, from: 182.6, to: 216.7, voice: near('am_puck') },
  { id: 'jessica', sheet: 'bus', edge: 'l', along: .0, row: 0, size: .78, from: 182.9, to: 216.9, voice: near('af_jessica') },
  { id: 'lily', sheet: 'bus', edge: 'b', along: -.50, row: 0, size: .58, from: 183.2, to: 217.1, voice: near('bf_lily') },
  { id: 'adam', sheet: 'bus', edge: 'r', along: -.52, row: 1, size: .84, from: 186, to: 218.6, voice: far('am_adam') },
  { id: 'nova', sheet: 'bus', edge: 'b', along: .86, row: 0, size: .80, from: 186.2, to: 218.7, voice: far('af_nova') },
  { id: 'eric', sheet: 'bus', edge: 'r', along: .30, row: 0, size: .76, from: 186.5, to: 218.8, voice: far('am_eric') },
  { id: 'isabella', sheet: 'more', edge: 'r', along: -.10, row: 0, size: .76, from: 186.75, to: 218.9, voice: far('bf_isabella') },
  { id: 'liam', sheet: 'more', edge: 'b', along: .395, row: 0, size: .92, from: 187, to: 219, voice: far('am_liam') },
  { id: 'alloy', sheet: 'more', edge: 'r', along: .68, row: 1, size: .74, from: 187.25, to: 219.1, voice: far('af_alloy') },
  { id: 'lewis', sheet: 'more', edge: 't', along: .76, row: 0, size: .72, from: 187.5, to: 219.2, voice: far('bm_lewis') },
  { id: 'kore', sheet: 'more', edge: 't', along: .50, row: 1, size: .70, from: 187.75, to: 219.3, voice: far('af_kore') },
  { id: 'fenrir', sheet: 'street', edge: 'l', along: .44, row: 1, size: .80, from: 189.9, to: 215.2, voice: far('am_fenrir') },
  { id: 'aoede', sheet: 'street', edge: 't', along: -.82, row: 0, size: .72, from: 190.15, to: 215.4, voice: far('af_aoede') },
  { id: 'daniel', sheet: 'street', edge: 't', along: .24, row: 0, size: .68, from: 190.4, to: 215.6, voice: far('bm_daniel') },
  { id: 'alice', sheet: 'street', edge: 't', along: -.56, row: 1, size: .66, from: 190.65, to: 215.8, voice: far('bf_alice') },
  { id: 'onyx', sheet: 'street', edge: 't', along: -.04, row: 1, size: .72, from: 190.9, to: 216, voice: far('am_onyx') },
  { id: 'river', sheet: 'street', edge: 't', along: -.30, row: 0, size: .66, from: 191.15, to: 215.3, voice: far('af_river') },
  { id: 'echo', sheet: 'street', edge: 'l', along: .80, row: 0, size: .60, from: 191.35, to: 215.5, voice: far('am_echo') },
  { id: 'fable', sheet: 'street', edge: 'b', along: -.34, row: 2, size: .86, from: 191.5, to: 215.7, voice: far('bm_fable') },
  { id: 'gardener', sheet: 'street', edge: 'l', along: -.78, row: 0, size: .74, from: 191.6, to: 215.7, voice: far('am_echo') },
  { id: 'nicole', sheet: 'street', edge: 'r', along: .92, row: 0, size: .62, from: 191.65, to: 215.9, voice: far('af_nicole') },
];

// Mrs. Bell tips the cake over the edge so you can read it: [comes, goes, how much of it is eaten]
export const CAKE = [[81.35, 85.5, 0], [101.3, 105.3, 1], [145.7, 148.95, 2]];

// a pose that reaches further down than the others of the same person (Lou's spoon hangs into the hole)
export const SINK = { 'lou-grin': .159, 'lou-aim': -.075 };

// the boy on the bucket gives his speech: he stands big on the left, the others make room, the words stand to his right
export const speech = (t) => ease((t - 90) / 1.1) - ease((t - 100.9) / .7);
// what the finger draws round them in the choruses: name, second it is begun, seconds at which it gets bigger (at "bigger", "than", "that")
export const DRAWN = [57.99, 113.99, 165.99].flatMap((a) => [['bath', a + .45, 1.15, [a + 2.02, a + 2.5, a + 2.95]], ['boat', a + 4.4, 1.2, [a + 6.02, a + 6.5, a + 6.95]], ['tv', a + 12.1, 1.7, [a + 13.98, a + 14.5, a + 14.98]]]);
export const pop = (t, a, d = .42) => jump(t, a, d);
// Dad has come home and looks into the hole: he leans in big, the children and Mrs. Bell make room, the words stand to his left
export const stern = (t) => ease((t - 141.75) / 1.1) - ease((t - 154) / .8);
export const ASIDE = [[89.5, 101, .635, .50], [141.5, 153.2, .325, .44], [80.5, 85.6, .385, .60], [100.8, 105.6, .385, .60]];      // from, to, middle of the words, how wide
export const ARMS = (t) => [65.95, 121.95, 173.95].some((a) => t > a && t < a + 3.7);      // the line that says it: arms out, all the way out
export const SPOON = (t) => ease((t - 18.4) / .8) - ease((t - 41.6) / .8) + ease((t - 217.4) / 1.2);      // Lou leans in so far that you see her spoon
// the hand that reaches over the grass towards you is drawn once more in front of it: circles x, y, radius on the piece, and the size of the piece
export const REACH = { 'lou-grin': [512, 711, [122, 440, 80], [108, 520, 28], [97, 562, 26], [63, 645, 70]], 'lou-aim': [366, 642, [149, 505, 98], [149, 575, 98], [140, 440, 62], [149, 540, 98]] };
