// Where everything stands in the scene of the sky lanterns, on a wide window and on a phone, and who can see which
// lantern. A lantern's place is [x, y, z, height]. The numbers of the scene are here, the parts beside this file draw it.

export const STOPS = 7;
export const MANY = 17, START = 17, MORE = 18, ALL = 24;      // lanterns 0 to 16 take part in the story, one is started at the end, the rest are sent up by hand
export const WIDE = 2.05;                                      // the window the wide layout fits, as wide as this times its height. In a narrower one the camera steps back
export const LOST = 7, FORGOT = 1;                             // the one Claude's agent loses, and the one that waits for an answer
export const SEES = [[0, 1, 3], [3, 4, 5], [6, 2]];            // which lanterns each window shows: one is in two of them, one in none
export const HELD = [[0, 1, 2], [4, 5, 6]];                    // which the two agents hold
// one lantern, one job: what hangs under the first few, and how wide it is
export const JOBS = [['built-3', 1.3], ['hear-1', 0.72], ['show-2', 0.86], ['show-4', 0.7], ['chest-4', 0.62], ['obj-context', 0.7]];
// the three windows' screens in their pictures: left, top, right, bottom in shares, and their foot
export const SCREEN = [[0.155, 0.091, 0.847, 0.596, 0.952], [0.061, 0.23, 0.937, 0.911, 0.947], [0.081, 0.122, 0.921, 0.875, 0.94]];

export function layout(P) {
  const home = P ? { x: -1.6, z: 1, w: 3.7 } : { x: -8, z: 1, w: 4 };
  const cloud = P ? { x: 0.9, y: 9.8, z: -3, w: 5.6 } : { x: 7.9, y: 7.6, z: -3, w: 7.8 };
  const win = P
    ? [{ x: 0.7, z: 1.4, w: 2.5 }, { x: 3.4, z: 1, w: 2.4 }, { x: 6.0, z: 0.6, w: 2.3 }]
    : [{ x: 0.8, z: 1.8, w: 3 }, { x: 4.4, z: 1.1, w: 3 }, { x: 7.9, z: 0.4, w: 2.9 }];
  // the two agents: one close by, one further down the terrace, each with its spool (a step to the side: spool) between them
  const duet = P ? { x: 6.4, z: 2, w: 2.7, spool: 1.75 } : { x: 6.3, z: 3, w: 3, spool: 2.0 };
  const dot = P ? { x: 10.1, z: 1, w: 2.1, spool: 1.46 } : { x: 12, z: -1, w: 2.5, spool: -1.8 };
  // the lead of the tree, and the laptop it goes up from
  const root = [P ? 2 : 2.9, P ? 4.0 : 4.35, 1, 2.4], base = { x: root[0], z: 1.1, w: P ? 2.5 : 2.4 };
  // where the lost one drifts away to, over the roofs
  const lost = P ? [10.35, 8.25, -1] : [15.8, 2.75, -7];
  // the last one: where it is lit, how tall, and how high it goes. Its slips: where they lie, where they hang, on how long a cord
  const start = { x: P ? 0 : -6, z: 2, s: P ? 1.9 : 2.1, y: P ? 3.7 : 3.75 };
  const hang = [-2.04, -0.68, 0.68, 2.04], slips = { rest: P ? hang : [-2.78, -1.42, 1.42, 2.78], hang, cord: [0.62, 1.16, 1.16, 0.62], k: P ? 0.86 : 1 };
  // where the three at home lie when they are out, from the desk
  const fell = P ? [[-3.1 * 0.8, 0.3], [-1.45 * 0.8, 1.5], [2.55 * 0.8, 0.9]] : [[-3.4, 0.3], [-1.98, 1.5], [2.55, 0.9]];
  const { tree, leaf, kids } = treeOf(P, root);
  const at = [
    P ? [[2.2, 3.7, 1, 2.15], [-0.5, 5.5, -3, 1.25], [4.1, 6.0, -2.4, 1.1], [4.3, 2.7, -2.4, 1], [1.1, 6.5, -5, 1], [-0.6, 2.9, -5, 1.05], [7.4, 6.2, -5.5, 1.1], [1.0, 4.6, -7, 0.9]]
      : [[2.2, 4.15, 1, 1.95], [-0.5, 5.5, -3, 1.25], [4.85, 4.7, -1.6, 1.3], [6.3, 3.5, -2.4, 1.1], [4.7, 7.1, -5, 1.0], [-2.0, 3.7, -5, 1.0], [7.4, 6.2, -5.5, 1.1], [1.0, 7.9, -7, 1.0]],
    homeAndCloud(P, home, cloud),
    homeAndCloud(P, home, cloud),
    overWindows(P, win),
    overAgents(P, duet, dot),
    tree,
    // at the end they are all somewhere up there
    P ? [[-4.2, 4.8, -7, 1.2], [-3.0, 6.2, -9, 1.0], [5.2, 6.0, -8, 1.1], [6.6, 9.2, -10, 1.0], null, null, null, [1.3, 5.0, -11, 0.95]]
      : [[-14.2, 7.6, -7, 1.35], [-4.6, 8.6, -9, 1.1], [-17.2, 5.6, -8, 1.2], [-9.6, 9.6, -10, 1.0], null, null, null, [-5.6, 5.4, -9, 1.15]],
  ];
  // the one warm light of the room at each stop: [x, y, z, reach, strength]. At the first and the last it goes up with the lantern
  const lights = [
    [0, 0, 0, 6.2, 1.25], [home.x, 3.6, 3.6, 5.4, 1.15], [cloud.x - 1, 2.0, 1.5, 9, 0.8], [win[1].x, 3.4, 6, 8.5, 1.05],
    [(duet.x + dot.x) / 2, 3.2, 6.4, 8.5, 1.35], [root[0], 2.2, 3.4, 8, 1.2], [start.x, 0, 4, 5.6, 1.2],
  ];
  // where the camera stands: [degrees around, how far, how high, what it looks at, where that sits in the window]
  const cams = P ? [
    [-6, 21, 1.4, [1.6, 3.2, 0], { fit: 6.4, cy: 0.4 }],
    [10, 24, 2.4, [home.x, 2.9, 1], { fit: 6.0, cy: 0.4 }],
    [-4, 44, 8.5, [-0.2, 7.0, 0], { fit: 8.8, cy: 0.4 }],
    [-10, 30, 1.6, [3.3, 3.9, 0.6], { fit: 9, cy: 0.42 }],
    [12, 30, 1.7, [8.3, 3.9, 1], { fit: 8.8, cy: 0.42 }],
    [-6, 40, 1.8, [root[0], 5.4, 0], { fit: 9.4, cy: 0.38 }],
    [8, 24, 2, [start.x, 2.5, 2], { fit: 5.5, cy: 0.4 }],
  ] : [
    [-7, 13.9, 1.15, [2.0, 2.65, 1], { cx: 0.66, cyd: 0.53 }],
    [13, 15.2, 2.0, [home.x, 2.75, 1], { cx: 0.33, cyd: 0.51 }],
    [-6, 31, 4.4, [-0.3, 4.8, -1], { cx: 0.5, cyd: 0.5 }],
    [-19, 21.5, 1.3, [4.9, 3.4, 1], { cx: 0.655, cyd: 0.5 }],
    [17, 18.5, 0.6, [8.4, 3.3, 1], { cx: 0.32, cyd: 0.5 }],
    [-31, 31, 1.4, [2.9, 5.55, 0], { cx: 0.665, cyd: 0.5 }],
    [24, 14.4, 0.8, [-6, 2.6, 2], { cx: 0.32, cyd: 0.52 }],
  ];
  // the words stand almost as far away as what they talk about, so the pointer never slides one over the other
  const notes = [
    { x: 0.075, y: 0.2, w: 0.28, depth: 13 }, { x: 0.635, y: 0.2, w: 0.27, depth: 14 }, { x: 0.085, y: 0.15, w: 0.27, depth: 26 }, { x: 0.065, y: 0.17, w: 0.255, depth: 18.5 },
    { x: 0.635, y: 0.105, w: 0.29, depth: 17 }, { x: 0.065, y: 0.19, w: 0.26, depth: 27 }, { x: 0.63, y: 0.16, w: 0.29, depth: 13 },
  ];
  return { home, cloud, win, duet, dot, root, base, lost, start, slips, fell, at, leaf, kids, lights, cams, notes };
}

// three over the desk, five around the cloud
function homeAndCloud(P, home, cloud) {
  const h = (dx, y, z, s) => [home.x + dx, y, home.z + z, s], c = (dx, dy, z, s) => [cloud.x + dx, cloud.y + dy, cloud.z + z, s];
  const three = [h(-1.75, 4.45, 0.2, 1), h(-0.55, 5.0, -0.3, 1.08), h(0.75, 4.4, 0.3, 1)];
  const five = P
    ? [c(-2.2, 2.1, 0.5, 1), c(0, 2.85, -0.5, 1.1), c(2.1, 2.0, 0.4, 1), c(-3.0, -0.6, 1, 0.95), c(2.8, -1.9, 1.2, 0.95)]
    : [c(-3.9, 1.7, 0.6, 1.3), c(-1.7, 3.1, -0.4, 1.35), c(2.2, 2.95, 0.2, 1.35), c(4.5, 0.9, 0.6, 1.3), c(-4.5, -1.7, 1, 1.2)];
  return [...three, ...five];
}

// the last one is the one no window shows
function overWindows(P, win) {
  const [a, b, c] = win.map((q) => q.x);
  return P
    ? [[a - 1.0, 4.3, 1.4, 0.95], [a + 0.1, 5.6, 1, 0.95], [c + 0.7, 4.4, 0.3, 0.95], [(a + b) / 2 + 0.1, 4.4, 1, 0.95],
      [b + 0.1, 5.8, 0.6, 0.95], [b + 1.1, 4.5, 0.6, 0.95], [c - 0.2, 5.7, 0.3, 0.95], [c + 0.5, 7.85, 0, 0.95]]
    : [[-0.5, 4.9, 1.8, 1.12], [0.9, 6.1, 1.3, 1.1], [8.9, 4.9, 0, 1.1], [2.6, 5.0, 1.4, 1.12], [4.1, 6.3, 0.8, 1.1], [5.7, 5.1, 0.8, 1.1], [7.4, 6.1, 0, 1.1], [10.9, 5.2, 0, 1.2]];
}

// the last one, which gets lost, starts between the two groups, behind them
function overAgents(P, duet, dot) {
  const a = duet.x, b = dot.x;
  return P
    ? [[a - 1.1, 4.7, 1.8, 0.95], [a + 0.1, 6.0, 1.4, 1.05], [a + 1.3, 4.7, 1.4, 0.95], null, [b - 0.6, 5.0, 0.7, 0.9], [b + 0.4, 5.9, 0.4, 0.9], [b + 1.1, 4.8, 0.6, 0.9], [a + 2.3, 6.2, 1.2, 1]]
    : [[6.4, 4.5, 2, 1.05], [7.75, 5.35, 2, 1.2], [9.0, 4.2, 2, 1.05], null, [9.95, 5.3, -1.4, 1.05], [11.15, 6.2, -1.4, 1.1], [12.3, 5.0, -1.4, 1.05], [8.4, 6.52, -2.2, 1.3]];
}

// the tree: the lead, four it sends up (kids), three from each of those (leaf: whose each one is)
function treeOf(P, root) {
  const kids = [1, 2, 7, 3], tiny = [4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16], tree = [root], leaf = {};
  kids.forEach((i, k) => {
    const [x, y, z, s] = P
      ? [root[0] - 3.3 + k * 2.2, 7.4 + (k % 2 ? 0.7 : 0), 0.6 * (k % 2 ? -1 : 1), 1.05]
      : [root[0] - 5.1 + k * 3.5, 7.2 + [0, 0.8, 0.65, -0.1][k], [-0.9, -0.3, 0.3, 0.8][k], 1.4];
    tree[i] = [x, y, z, s];
    for (let q = 0; q < 3; q++) {
      const j = tiny[k * 3 + q];
      leaf[j] = i;
      tree[j] = [x + (q - 1) * (P ? 0.64 : 1.08), y + (P ? 1.9 : 2.2) + (q === 1 ? 0.6 : 0) + 0.15 * ((k * 7 + q * 3) % 3), z + (q - 1) * 0.5, P ? 0.56 : 0.72];
    }
  });
  return { tree, leaf, kids };
}
