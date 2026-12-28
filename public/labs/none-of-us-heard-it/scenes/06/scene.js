// Ten Minutes Fast: floors and feet, seen from straight above. The song is one long white shoelace; its loose end writes every word she sings.
// World: x = how far she has run, in pixels of a window whose free part is 966 high; y = 0 is the line she runs on. Everything is worked out once, then looked up by the second.
export const arrives = 'own';
const INK = '#1a0e1d', BONE = '#f1e6cb', OCHRE = '#c98f3c', RED = '#c3342f';
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, u) => a + (b - a) * u, ease = (u) => (u = clamp(u), u * u * (3 - 2 * u));
const ramp = (P, t) => { if (t <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (t < P[i][0]) return mix(P[i - 1][1], P[i][1], (t - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
const upTo = (L, t, get) => { let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; if (get(L[m]) <= t) a = m + 1; else b = m; } return a; };

export default async function scene({ root, kit, size, safe, song, signal }) {
  const N = await kit.notes(), LET = await kit.json('letters.json'), c = kit.canvas('2d', { alpha: false });
  const FLOORS = ['hall', 'kitchen', 'platform', 'church', 'grass', 'street', 'crossing', 'hospital'], F = {};
  for (const n of FLOORS) F[n] = await kit.picture(n + '.webp');
  F.mat = await kit.picture('mat.webp'); F.train = await kit.picture('train.webp');
  const S = await kit.sheet('shoes'), T1 = song.duration, HZ = 100;
  // a tall window (a phone) sees half as much floor to the left and right: smaller letters, she runs a little slower, the family stands above the mat instead of beside it
  const TALL = safe.w < safe.h * 1.1, W0 = safe.w / (TALL ? safe.w / 1120 : Math.min(safe.h / 850, safe.w / 1150)), ROOM = clamp((W0 - 1100) / 1000), KMAX = TALL ? 5 : mix(5.4, 6.9, ROOM);

  // ---------------------------------------------------------------- how fast she runs, and so where she is
  const SPEED = [[0, 0], [12.6, 0], [12.7, 900], [14.7, 700], [15.1, 60], [16.8, 120], [17.6, 520], [18.6, 640], [50.6, 640], [51.2, 690], [75, 690], [76, 620], [117, 620], [117.5, 0], [119.3, 0], [120, 700], [143.6, 700], [144.6, 260], [146.6, 200], [147.2, 540], [158.6, 540], [160.6, 200], [161.3, 0], [163.6, 0], [164.2, 640], [169.4, 540], [171.4, 160], [172, 0], [177.9, 0], [178.5, 520], [190.2, 600], [190.8, 780], [212.8, 780], [213.3, 60], [214.2, 60], [214.45, 700], [214.7, 0], [T1, 0]].map(([t, v]) => [t, TALL ? v * (v > 650 ? .74 : v > 300 ? .93 : 1) : v > 650 ? v * mix(.8, 1, ROOM) : v]);
  const RUN = new Float64Array(Math.ceil(T1 * HZ) + 2); for (let i = 1; i < RUN.length; i++) RUN[i] = RUN[i - 1] + ramp(SPEED, i / HZ) / HZ;
  const look = (A, t) => { const x = clamp(t * HZ, 0, A.length - 1.001), i = x | 0; return mix(A[i], A[i + 1], x - i); };
  const START = look(RUN, 15), run = (t) => look(RUN, t) - START, END = run(214.7), HIS = run(172), KITCHEN = run(118);
  const bump = (x, a, b, c, d) => ease((x - a) / (b - a)) * (1 - ease((x - c) / (d - c)));
  const sway = (x) => 34 * Math.sin(x / 1500) + 16 * Math.sin(x / 610 + 1), LOW = 238, lane = (x) => { const m = 1 - ease((x - 150) / 900) + ease((x - END + 1000) / 850), q = bump(x, HIS - 2100, HIS - 1300, HIS + 300, HIS + 1000), k = bump(x, KITCHEN - 1500, KITCHEN - 900, KITCHEN + 200, KITCHEN + 900); return sway(x) * (1 - Math.max(m, q, k)) + LOW * m + 185 * q + 90 * k; };      // she does not run quite straight; past the doormat, and past him, she keeps below

  // ---------------------------------------------------------------- the floors, by the second at which she steps onto them
  const ROOMS = [[-9e9, 'hall'], [run(20.6), 'street'], [run(26.6), 'platform'], [run(38.4), 'kitchen'], [run(51), 'street'], [run(75), 'hall'], [run(80.6), 'church'], [run(92.6), 'grass'], [run(104.4), 'kitchen'], [run(120.1), 'street'], [run(146.9), 'crossing'], [run(156), 'hospital'], [run(161.3) + 620, 'crossing'],
    [run(190.4), 'street'], [run(193.4), 'church'], [run(196.2), 'platform'], [run(199.2), 'grass'], [run(202.3), 'street'], [run(205.2), 'kitchen'], [run(208.3), 'church'], [run(211), 'hall']];
  const MATS = [0, END + 190];                                                                                 // the middle of the doormat, at the beginning and at the end

  // ---------------------------------------------------------------- feet. a landing = [second, strength]
  const nums = (p, lo = .5) => N.parts[p].filter((n) => n[3] > lo).map((n) => [n[0], n[3]]);
  const apart = (L, d) => L.filter((x, i) => !i || x[0] - L[i - 1][0] > d);
  const sock0 = apart(nums('snare'), .17), near = (L, t, d) => { const i = upTo(L, t, (x) => x[0]); return Math.min(Math.abs((L[i - 1]?.[0] ?? -9) - t), Math.abs((L[i]?.[0] ?? 1e9) - t)) < d; };
  const shoe0 = apart(nums('kick').filter((k) => !near(sock0, k[0], .05)), .15);
  const steps = (() => {
    const A = [...shoe0.map((x) => [...x, 0]), ...sock0.map((x) => [...x, 1])].filter((x) => !(x[0] > 146.9 && x[0] < 178.4) && !(x[0] > 213.1 && x[0] < 214.45) && x[0] < 226.4).sort((a, b) => a[0] - b[0]);
    for (const n of N.parts.real_clock) for (const [d, g] of [[0, 0], [.5, 1]]) if (ramp(SPEED, n[0] + d - .25) > 40) A.push([n[0] + d, .5 - .2 * g, g]);        // in the bridge the shoe lands once every real second, with the clock
    A.sort((a, b) => a[0] - b[0]); for (let i = 1; i < A.length; i++) if (A[i][2] === A[i - 1][2] && A[i][0] - A[i - 1][0] > .3 && A[i][0] - A[i - 1][0] < .6) A[i][2] = 1 - A[i][2];      // nobody hops for long
    const B = [...A];
    for (const b of N.beats) { if (b < 13 || b > 212.9 || (b > 146.9 && b < 178.4) || ramp(SPEED, b) < 90 || near(A, b, .2)) continue; const i = upTo(B, b, (x) => x[0]); B.splice(i, 0, [b, .3, 1 - (B[i - 1]?.[2] ?? 1)]); }      // where the drums rest she still runs on the beat
    return [0, 1].map((f) => { const L = apart(B.filter((x) => x[2] === f), .12), o = []; for (const [i, x] of L.entries()) { const p = L[i - 1]; if (p && x[0] - p[0] > .85) for (let b = p[0] + .75; b < x[0] - .3; b += .75) if (ramp(SPEED, b) > 90) o.push([b, .3, f]); o.push(x); } return o; });       // and no foot stays behind
  })();
  // where one foot is: planted at L[i], or on its way to L[i + 1]. at(t) = where its owner is
  function foot(L, t, at, ahead = .2, lead = 20) {
    const i = upTo(L, t, (x) => x[0]) - 1, a = L[i], b = L[i + 1], place = (q) => at(q[0] + ahead) + lead;
    if (!a) return { x: b ? place(b) : at(t), h: 0, age: 9, v: 0, i: -1 };
    if (!b) return { x: place(a), h: 0, age: t - a[0], v: a[1], i };
    const gap = b[0] - a[0], sw = Math.min(.36, gap * .74), u = clamp((t - (b[0] - sw)) / sw), far = Math.min(1, Math.abs(place(b) - place(a)) / 260 + .25);
    return { x: mix(place(a), place(b), u * u * (2.4 - 1.4 * u)), h: Math.sin(Math.PI * Math.pow(u, .8)) * Math.min(1, sw / .24) * far, age: t - a[0], v: a[1], i };
  }

  // ---------------------------------------------------------------- the lace: letters made of one stroke, laid down word by word where her heel has been
  const round = (P) => { if (P.length < 3) return P; const o = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]]; if (i) o.push([mix(a[0], b[0], .25), mix(a[1], b[1], .25)]); if (i < P.length - 2) o.push([mix(a[0], b[0], .75), mix(a[1], b[1], .75)]); } o.push(P[P.length - 1]); return o; };
  const wide = (w) => { let x = 0; for (const ch of w) x += LET[ch]?.[0] ?? 12; return x; }, GAP = 17, KX = .9;
  const lineWide = (W) => W.reduce((s, w, i) => s + wide(w) + (i ? GAP : 0), 0);
  const length = (P) => { let n = 0; for (let i = 1; i < P.length; i++) n += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return n; };
  const item = (t0, t1, strokes, more) => { const s = strokes.map((p) => ({ p, n: length(p) })), n = s.reduce((a, x) => a + x.n, 0); let x0 = 1e9, x1 = -1e9; for (const q of strokes) for (const p of q) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); } return { t0, t1, s, n, x0, x1, ...more }; };
  // a line of words as lace, standing at x, y (its base line), k = size. Returns one item per word, joined by the lace that runs on underneath
  function write(words, x, y, k, more = {}) {
    const o = []; let at = 0;
    words.forEach(([a, b, w], i) => {
      const st = []; let q = at; const bend = (p) => { const X = x + p[0] * k * KX; return [X, (typeof y === 'function' ? y(X) : y) + (p[1] - 9) * k]; };
      for (const ch of w) { for (const s of LET[ch]?.[1] ?? []) st.push(round(round(s)).map((p) => bend([q + p[0], p[1]]))); q += LET[ch]?.[0] ?? 12; }
      o.push(item(a, b, st, { word: w, k, ...more }));
      if (words[i + 1]) { const g = [], n = 6; for (let j = 0; j <= n; j++) { const u = j / n; g.push(bend([q + GAP * u, 4 + 5 * Math.sin(Math.PI * u) * .8])); } if (/[a-z]$/.test(w)) o.push(item(b, Math.max(b + .02, words[i + 1][0]), [g], { k, join: true, ...more })); }
      at = q + GAP;
    });
    return o;
  }
  const mine = N.lines.filter((l) => l.who === 'kid'), LAST = mine[mine.length - 1], SUNG = mine.slice(0, -1), BELLS = N.parts['glockenspiel/bells'];
  const LACE = []; await kit.breathe();
  {
    const SLACK = TALL ? 196 : 262, heel = (t) => run(t) - SLACK, caps = SUNG.map(() => KMAX); let O;
    for (let round = 0; round < 120; round++) {                                                               // as big as the way she runs allows; a big line gives room to a crowded one after it
      if (round % 12 === 11) await kit.breathe();
      let xe = run(13.2) - 700; O = SUNG.map((l, n) => {
        const W = l.words, ws = W.map((w) => w[2]), t0 = W[0][0], pre = ws.map((_, i) => lineWide(ws.slice(0, i + 1)) * KX); let k = caps[n], x = 0;
        for (; k > 2.6; k -= .05) { x = Math.min(run(t0) - 290, ...W.map((w, i) => heel(w[1]) - pre[i] * k)); if (x >= xe + 50) break; }
        x = Math.max(x, xe + 50); xe = x + pre[pre.length - 1] * k; return { l, W, k, x, x1: xe, t0, t1: W[W.length - 1][1] };
      });
      let worst = 1.12, at = -1; for (let i = 1; i < O.length; i++) { const q = O[i - 1].k / O[i].k; if (q > worst && O[i].t0 - O[i - 1].t1 < 2.5) { worst = q; at = i - 1; } }
      if (at < 0) break; caps[at] = O[at].k * .96;
    }
    await kit.breathe(); let xe = run(13.2) - 700, te = 13.2, n = 0; for (const o of O) { if (++n % 6 === 0) await kit.breathe(); LACE.push(...between(te, o.t0, xe, o.x), ...write(o.W, o.x, lane, o.k)); xe = o.x1; te = o.t1; }
    // between the words: the lace just runs on. Where the four bells ring it makes a loop for each of them, higher for a higher bell
    function between(ta, tb, xa, xb) {
      const B = BELLS.filter((n) => n[0] > 20 && n[0] > ta + .2 && n[0] < tb - .3), o = [], y = (X) => lane(X) - 14; let t = ta, x = xa;
      const soft = (x0, x1) => { const p = [], n = Math.max(3, Math.ceil(Math.abs(x1 - x0) / 34)); for (let i = 0; i <= n; i++) { const X = mix(x0, x1, i / n); p.push([X, y(X) + 15 * Math.sin((X - xa) / 63) * Math.sin(Math.PI * i / n)]); } return p; };
      for (const b of B) {
        const X = Math.min(heel(b[0]) + 30, xb - 60); if (X < x + 60) continue;
        const h = 74 + (b[2] - 88) * 14, r = [], n = 16; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; r.push([X + 34 * Math.sin(a) + 40 * (i / n - .5), y(X) + 15 - (1 - Math.cos(a)) * h / 2]); }
        o.push(item(t, b[0], [soft(x, r[0][0])], { k: 5, join: true }), item(b[0], b[0] + .16, [r], { k: 5.6 })); t = b[0] + .16; x = r[n][0];
      }
      o.push(item(t, Math.max(tb, t + .02), [soft(x, xb)], { k: 5, join: true })); return o;
    }
  }
  LACE.sort((a, b) => a.t0 - b.t0); await kit.breathe();

  // ---------------------------------------------------------------- the others: each in a lane of his own, each a little later than she is, each with a lace of his own colour
  const PEOPLE = { mom: { tall: 345, lace: '#e8b04a', late: .05 }, dad: { tall: 405, lace: '#86c4be', late: .1 }, sis: { tall: 310, lace: '#e9d9a8', late: .02 }, grandpa: { tall: 425, lace: '#e3a04c', late: .14 } };
  // who, comes, is there, leaves, is gone, how far beside her, lane, shows the words
  const VISITS = [['mom', 51.6, 52.8, 54.4, 55.8, 150, -1], ['dad', 54.6, 55.8, 57.6, 59, 120, 1], ['mom', 63.6, 64.8, 66.4, 67.4, 150, -1], ['mom', 67.6, 68.8, 74.2, 76.2, 170, -1],
    ['grandpa', 91.6, 93.4, 103.8, 105.2, 60, -1], ['grandpa', 0, 0, 129, 130.6, 150, -1, KITCHEN + (TALL ? -70 : 150)], ['grandpa', 132.4, 133.6, 143.8, 146.4, 230, 1], ['mom', 136.4, 137.8, 143.6, 146, 120, -1], ['dad', 136.9, 138.2, 143.4, 145.6, -300, 1],
    ['mom', 152.6, 153.6, 155.4, 156.6, 330, -1], ['dad', 152.9, 153.9, 155.6, 156.8, 170, 1], ['sis', 153.2, 154.2, 155.3, 156.4, -190, -1],
    ['mom', 191.2, 192.3, 193.9, 195, 130, -1], ['dad', 194.4, 195.5, 197.2, 198.4, 110, 1], ['sis', 197.4, 198.5, 199.8, 201, 170, -1], ['mom', 200.3, 201.3, 212.4, 214, 120, -1], ['dad', 203.3, 204.6, 212.4, 214, 100, 1], ['sis', 206.6, 208, 212.4, 214, -330, -1]]
    .map(([who, a, b, d, e, rel, side, wait], i) => { rel = TALL ? Math.min(-60, rel * .5 - 120) : rel * (rel > 0 ? ROOM : 1.8 - .8 * ROOM); return [who, a, b, d, e, rel, side, wait, i]; })
    .map(([who, a, b, d, e, rel, side, wait, i]) => ({ who, a: wait ? 112 : a, b, d, e, rel, side, i, wait, at: wait ? (t) => mix(wait, run(t) + rel, ease((t - 119.7) / 1.1)) - (t > d ? ease((t - d) / (e - d)) * 1900 : 0) : (t) => run(t) + rel + (t < b ? -(1 - ease((t - a) / (b - a))) * 1900 : t > d ? -ease((t - d) / (e - d)) * 1900 : 0) }));
  const late = (q, a, b) => steps.map((L) => L.filter((x) => x[0] > a && x[0] < b).map(([t, s]) => [t + q, s]));
  for (const v of VISITS) v.feet = late(PEOPLE[v.who].late, v.wait ? 119.5 : v.a - .8, v.e + .8);
  // the ones who stood on the mat in the morning, and when each of them comes home
  const SPOT = TALL ? { dad: -345, grandpa: -345, small: -62, big: 118, mom: 30, sis: 350 } : { dad: -760, grandpa: -345, small: -62, big: 118, mom: 470, sis: 805 }, UPY = -112, ROW = TALL ? -590 : UPY, SP = { dad: 92, grandpa: 96, mom: 78, sis: 72 };
  const HOME = [['dad', 4.5, 219.75], ['mom', 7.5, 218.25], ['sis', 9.75, 221.25]].flatMap(([who, go, back], i) => {
    const X0 = MATS[0] + SPOT[who], X1 = MATS[1] + SPOT[who], q = PEOPLE[who].late;
    return [{ who, a: -9, b: go + 4, turnAt: go, sign: 1, X: X0, at: (t) => X0 + Math.max(0, t - go) ** 1.5 * 760, feet: late(q, go - .4, go + 5) }, { who, a: back - 2.4, b: 1e9, turnAt: back, sign: -1, X: X1, at: (t) => X1 - 240 - Math.max(0, back - t) * 1150, feet: late(q, back - 3, back - .1) }].map((h) => ({ ...h, y: TALL ? -835 : [252, 262, 262][i] }));
  });
  const THEIRS = [];
  for (const l of N.lines) {
    if (l.who === 'kid' || l.who === 'message' || /runs|running|moon|Start/.test(l.text)) continue;
    const who = l.who === 'pops' ? 'grandpa' : l.who, v = VISITS.find((v) => v.who === who && v.a < l.words[0][0] && v.e > l.words[0][0]); if (!v) continue;
    const W = l.words, ws = W.map((w) => w[2]), pre = ws.map((_, i) => lineWide(ws.slice(0, i + 1)) * KX), k = TALL ? 4 : 4.3, x = Math.min(...W.map((w, i) => v.at(w[1]) - 330 - pre[i] * k), v.at(W[0][0]) - 330);
    THEIRS.push({ who, side: v.side, x, k, items: write(W, x, 0, k), t0: W[0][0], t1: W[W.length - 1][1], x1: x + pre[pre.length - 1] * k });
  }
  // what he says, he writes standing still: rows of words that end at his shoe
  const rows = (R, right, y0, pitch, k) => R.flatMap((W, i) => write(W, right - lineWide(W.map((x) => x[2])) * KX * k, y0 + i * pitch, k));
  const said = N.lines.filter((l) => l.who === 'message').map((l) => l.words), stop = N.lines.find((l) => l.text === 'Start without me.' && l.who === 'pops').words;

  // ---------------------------------------------------------------- the camera: she is allowed to run ahead of it while she sings, then it catches up. It is late, too
  const OFF = new Float64Array(RUN.length);
  {
    const P = [[0, .6]]; SUNG.forEach((l, i, A) => { const a = l.words[0][0], b = l.words[l.words.length - 1][1], nx = A[i + 1]?.words[0][0] ?? 1e9, m = a > 167 && a < 172, far = m ? (TALL ? .72 : .8) : TALL ? (a > 190 ? .7 : .75) : .77; P.push([a, TALL ? (a > 190 ? .68 : .72) : m ? .62 : .61], [Math.max(a + .4, Math.min(b, nx - .7)), far]); if (m) P.push([177.4, far]); else if (nx - b > 2.5) P.push([b + 1.2, .68], [nx - .8, .68]); }); P.push([T1, .6]);
    const raw = OFF.map((_, i) => ramp(P, i / HZ)), r = 26; for (let i = 0; i < OFF.length; i++) { let s = 0, n = 0; for (let j = -r; j <= r; j += 2) { const w = 1 + Math.cos(Math.PI * j / (r + 1)); s += w * raw[clamp(i + j, 0, raw.length - 1)]; n += w; } OFF[i] = s / n; }
  }
  const HOLD = [[0, 1], [15.2, 1], [18, 0], [213.6, 0], [215.4, 1], [T1, 1]];                                 // 1: the camera stands over the doormat

  // ---------------------------------------------------------------- drawing
  const EYES = { rows: [.329, .398, .463, .529], x: .08, hole: [.755, .11, .16] };                         // where the eyelets and the opening of a red shoe are, in lengths of the shoe
  const shade = {};                                                                                         // every shoe once more as a flat shadow
  const shadow = (n) => { if (shade[n]) return shade[n]; const q = S.at(n), d = root.ownerDocument.createElement('canvas'); d.width = q.w; d.height = q.h; const g = d.getContext('2d'); S.draw(g, n, q.w / 2, q.h, q.h / q.tall); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#12091a'; g.fillRect(0, 0, q.w, q.h); if (g.getImageData(q.w >> 1, q.h >> 2, 1, 1).data[3]) shade[n] = d; return d; };
  const UP = -Math.PI / 2;
  // a shoe from above. x, y = the middle of its sole; turn 0 = the toe points right, UP = to the top; h = how high it is lifted
  function shoe(n, x, y, tall, turn = 0, h = 0, flip = 1, squash = 0, worn = false) {
    const q = S.at(n), full = tall / q.tall, L = tall, W = q.wide * full, up = 1 + .13 * h;
    c.save(); c.translate(x + 10 + 46 * h, y + 14 + 70 * h); c.rotate(turn + Math.PI / 2); c.scale(flip * (1 + .02 * h), 1 + .02 * h); c.globalAlpha = .55 - .27 * h; c.drawImage(shadow(n), -W / 2, -L / 2, W, L); c.restore();
    c.save(); c.translate(x, y - 10 * h); c.rotate(turn + Math.PI / 2); c.scale(flip * up * (1 + .06 * squash), up * (1 - .10 * Math.max(0, h - .2) - .03 * squash)); S.draw(c, n, 0, L / 2, full);
    if (worn) { const [v, a, b] = EYES.hole, y = (v - .5) * tall; c.fillStyle = BONE; c.beginPath(); c.ellipse(0, y, a * tall * .92, b * tall * .86, 0, 0, 7); c.fill(); c.strokeStyle = '#1f5560'; c.lineWidth = tall * .022; c.beginPath(); c.ellipse(0, y, a * tall * .74, b * tall * .7, 0, 0, 7); c.stroke(); c.fillStyle = '#25112a'; c.beginPath(); c.ellipse(0, y + 2, a * tall * .56, b * tall * .52, 0, 0, 7); c.fill(); }
    c.restore();
  }
  const onShoe = (x, y, tall, turn, h, flip, u, v) => { const a = turn + Math.PI / 2, X = u * tall * flip, Y = (v - .5) * tall; return [x + X * Math.cos(a) - Y * Math.sin(a), y - 10 * h + X * Math.sin(a) + Y * Math.cos(a)]; };
  const path = (it, u) => { const p = new Path2D(); let left = it.n * u; for (const s of it.s) { if (left <= 0) break; let q = s.p[0], n = 0; p.moveTo(q[0], q[1]); for (let i = 1; i < s.p.length; i++) { const r = s.p[i], d = Math.hypot(r[0] - q[0], r[1] - q[1]); if (n + d > left) { const w = (left - n) / d; p.lineTo(mix(q[0], r[0], w), mix(q[1], r[1], w)); break; } p.lineTo(r[0], r[1]); n += d; q = r; } left -= s.n; } return p; };
  const penAt = (it, u) => { let left = it.n * u; for (const s of it.s) { if (left <= s.n || s === it.s[it.s.length - 1]) { let q = s.p[0], n = 0; for (let i = 1; i < s.p.length; i++) { const r = s.p[i], d = Math.hypot(r[0] - q[0], r[1] - q[1]); if (n + d >= left && d) { const w = (left - n) / d; return [mix(q[0], r[0], w), mix(q[1], r[1], w)]; } n += d; q = r; } return q; } left -= s.n; } return it.s[0].p[0]; };
  function cord(p, w, col, lift = 0) {                                                                       // p: Path2D or a list of them
    const P = Array.isArray(p) ? p : [p]; c.lineCap = c.lineJoin = 'round';
    c.save(); c.translate(4 + 8 * lift, 6 + 12 * lift); c.strokeStyle = 'rgba(14,7,18,.5)'; c.lineWidth = w + 3; for (const q of P) c.stroke(q); c.restore();
    c.strokeStyle = INK; c.lineWidth = w + 5; for (const q of P) c.stroke(q);
    c.strokeStyle = col; c.lineWidth = w; for (const q of P) c.stroke(q);
    if (w > 6) { c.save(); c.lineCap = 'butt'; c.setLineDash([2, 5]); c.strokeStyle = 'rgba(70,40,40,.28)'; c.lineWidth = w * .62; for (const q of P) c.stroke(q); c.restore(); }
  }
  const curve = (P) => { const p = new Path2D(); p.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length - 1; i++) p.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); const e = P[P.length - 1]; p.lineTo(e[0], e[1]); return p; };
  const thick = (k) => clamp(k * 1.75, 7, 13), DIM = '#cbbd9f';
  // lay a list of lace items as they are at second t; returns the one the pen is in
  function lay(L, t, a, b, col, dim) {
    const G = {}; let live = null;
    for (let i = upTo(L, t, (x) => x.t0) - 1, n = 0; i >= 0 && n < 140; i--, n++) { const q = L[i], u = clamp((t - q.t0) / Math.max(.01, q.t1 - q.t0)); live ??= [q, u]; if (q.x1 < a || q.x0 > b) continue; const old = t > q.t1 + .45; ((G[(q.join ? 'a' : old ? 'b' : 'c') + q.k] ??= [])).push(old ? q.path ??= path(q, 1) : path(q, u)); }
    for (const k of Object.keys(G).sort()) cord(G[k], thick(+k.slice(1)) * (k[0] === 'a' ? .58 : 1), k[0] === 'a' ? dim : col, k[0] === 'c' ? .5 : 0); return live;
  }
  // from the pen to the shoe: loose, and every bass note runs through it as a wave, from the shoe to the pen
  function loose(px, py, ex, ey, t, w, col, big = 46) {
    const d = Math.hypot(ex - px, ey - py), P = [], n = 16, j = N.count('bass', t) - 1;
    for (let i = 0; i <= n; i++) { const u = i / n; let v = 10 * Math.sin(u * 9 + 1); for (let q = 0; q < 4; q++) { const B = N.parts.bass[j - q]; if (B) { const g = (1 - u) - (t - B[0]) / .34; v += (q % 2 ? -1 : 1) * big * B[3] * Math.exp(-g * g * 34); } } const e = Math.sin(Math.PI * u) * Math.min(1, d / 260); P.push([mix(px, ex, u), mix(py, ey, u) + v * e]); }
    cord(curve(P), w, col, .4);
  }
  const eyeFlash = (x, y, r, g) => { if (g < .03) return; c.strokeStyle = BONE; c.lineCap = 'round'; c.globalAlpha = Math.min(1, g * 1.4); c.lineWidth = 4; c.beginPath(); c.arc(x, y, r * (1 + .5 * (1 - g)), 0, 7); c.stroke(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .3, q = r * (1.7 + 1.3 * (1 - g)); c.beginPath(); c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); c.lineTo(x + Math.cos(a) * (q + r * 1.3 * g), y + Math.sin(a) * (q + r * 1.3 * g)); c.stroke(); } c.globalAlpha = 1; };
  // the four bells: each has its own pair of eyelets
  const bellRow = (p) => p < 86 ? 3 : p < 90 ? 2 : p < 93 ? 1 : 0;
  function bells(t, x, y, tall, turn, h, flip) { for (const n of N.now('glockenspiel/bells', t).concat(N.last('glockenspiel/bells', t) ?? [])) { const g = Math.exp(-n.age / .22), v = EYES.rows[bellRow(n.pitch)]; for (const u of [-1, 1]) eyeFlash(...onShoe(x, y, tall, turn, h, flip, u * EYES.x, v), tall * .03, g); } }
  function dust(x, y, tall, age, v, wet) {
    if (wet) { for (const q of [0, .12]) { const a = age - q; if (a < 0 || a > .7) continue; c.strokeStyle = `rgba(170,240,205,${.55 * (1 - a / .7) * v})`; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, tall * (.42 + a * .7), tall * (.2 + a * .7), 0, 0, 7); c.stroke(); } return; }
    if (age > .2) return; const g = 1 - age / .2; c.strokeStyle = BONE; c.lineCap = 'round'; c.lineWidth = 4 * v + 1; c.globalAlpha = g * v * .8; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + .2, r = 1 + (1 - g) * .35, q = r + .16 * g; c.beginPath(); c.moveTo(x + Math.cos(a) * tall * .56 * r, y + Math.sin(a) * tall * .3 * r); c.lineTo(x + Math.cos(a) * tall * .56 * q, y + Math.sin(a) * tall * .3 * q); c.stroke(); } c.globalAlpha = 1;
  }

  const AGES = [[0, 'red0', 280], [181.95, 'red1', 322], [194.2, 'red2', 358], [207.2, 'red3', 372]];
  const view = {};
  function lens(f, hold = 0) {                                                                                          // how the world lies in this window
    const a = f.safe, high = a.w < a.h * 1.1; view.s = high ? a.w / 1120 : mix(Math.min(a.h / 850, a.w / 1150), Math.min(a.h / 850, a.w / 1900), hold); view.W = a.w / view.s; view.H = a.h / view.s; view.y0 = a.y + a.h * (high ? .53 + .06 * hold : .53); view.gap = high ? 440 : Math.min(284, view.H * .335); view.x0 = a.x; view.high = high;
  }
  const laneY = (side, who) => side < 0 ? -view.gap * (TALL && who === 'sis' ? 1.5 : 1) : view.gap * (TALL && who === 'dad' ? 1.42 : .85);
  const roomAt = (x) => ROOMS[upTo(ROOMS, x, (r) => r[0]) - 1][1];

  function floors(cam) {
    const h = size.h, w = size.w, s = view.s, a = cam - view.x0 / s, b = a + w / s;
    for (let i = 0; i < ROOMS.length; i++) {
      const X0 = ROOMS[i][0], X1 = ROOMS[i + 1]?.[0] ?? 9e9; if (X1 < a || X0 > b) continue;
      const P = F[ROOMS[i][1]], left = Math.max(0, (X0 - a) * s), right = Math.min(w, (X1 - a) * s), tw = h * P.w / P.h; c.save(); c.beginPath(); c.rect(left, 0, right - left, h); c.clip();
      const from = Math.max(X0, -1e6) * s, start = Math.floor(((a * s + left) - from) / tw) * tw + from - a * s; if (P.here) for (let x = start; x < right; x += tw - .5) c.drawImage(P.image, x, 0, tw, h); else { c.fillStyle = '#2a1a2e'; c.fillRect(left, 0, right - left, h); }
      c.restore();
    }
    for (let i = 1; i < ROOMS.length; i++) { const x = (ROOMS[i][0] - a) * s; if (x < -40 || x > w + 40) continue; c.fillStyle = INK; c.fillRect(x - 15 * s, 0, 30 * s, h); c.fillStyle = '#8a6a3a'; c.fillRect(x - 9 * s, 0, 15 * s, h); c.fillStyle = 'rgba(241,230,203,.35)'; c.fillRect(x - 9 * s, 0, 3 * s, h); }
  }

  // ---------------------------------------------------------------- the mat: who stands there, who has left, who comes home, and how the lace ties two shoes together
  function person(q, t, who, wy) {                                                                            // one of the family leaving the mat or coming back to it
    const P = PEOPLE[who], g = q.sign > 0 ? ease((t - q.turnAt) / .42) : ease((q.turnAt - t) / .42), hop = Math.sin(Math.PI * clamp(q.sign > 0 ? (t - q.turnAt) / .42 : (q.turnAt - t) / .42)) * .8, w = P.tall * .2, tap = q.sign > 0 && t < q.turnAt && t > 3 ? N.hit('snare', t, .1) * .25 : 0;
    const fx = [0, 1].map((i) => foot(q.feet[i], t, q.at, .12, 0)), put = (i) => { const S = i ? 1 : -1, X = mix(q.X + S * SP[who] , fx[i].x, g), Y = mix(ROW, wy + S * w, g); return [X, Y, UP * (1 - g), Math.max(hop, g * fx[i].h, i ? tap : 0)]; };
    const L = put(0), Rr = put(1); if (g > .02) { const ex = L[0] - 20, ey = L[1]; cord(curve([0, 1, 2, 3, 4, 5].map((i) => [ex - i * 74 * g, ey + 16 * Math.sin(i * 1.5 - t * 13) * i / 3])), 7, P.lace); }
    shoe(who, Rr[0], Rr[1], P.tall, Rr[2], Rr[3], 1); shoe(who, L[0], L[1], P.tall, L[2], L[3], -1);
  }
  const laceRow = (M, t, t0s, x, y, tall, flip) => { const w = tall * .024, E = (u, i) => onShoe(x, y, tall, UP, 0, flip, u * EYES.x, EYES.rows[i]); for (let i = 0; i < 4; i++) { const g = ease((t - t0s[i]) / .16); if (!g) continue; const a = E(-1, i), b = E(1, i); if (i) { const p = E(1, i - 1), q = E(-1, i - 1); cord([curve([p, [mix(p[0], a[0], g), mix(p[1], a[1], g)]]), curve([q, [mix(q[0], b[0], g), mix(q[1], b[1], g)]])], w, BONE); } else cord(curve([a, [mix(a[0], b[0], g), mix(a[1], b[1], g)]]), w, BONE); } };
  const TAG = BELLS.filter((n) => n[0] > 215.9).map((n) => n[0]), M1 = MATS[1], LATEY = 262;
  const FIN = write(LAST.words, M1 - lineWide(LAST.words.map((w) => w[2])) * KX * (TALL ? 5.1 : 7.2) / 2 - 20, LATEY + 20, TALL ? 5.1 : 7.2);
  function mat(t, cam) {
    const M = t < 100 ? MATS[0] : MATS[1]; if (Math.abs(M - cam - view.W / 2) > view.W + 1200) return; const k = (view.high ? 1090 : 1290) / 1118, P = F.mat; if (P.here) c.drawImage(P.image, M - 1127 * k, -14 - 445 * k, 2100 * k, 916 * k);      // the mat lies at 568 to 1686 and 118 to 772 of its picture; the light from the open door is painted into it
    // the band of light is as wide as the front door stands open: it opens when the first one leaves and shuts after the last word
    const open = t < 100 ? .12 + .88 * ease((t - .2) / 2.6) : 1 - .94 * ease((t - 234.4) / 2.4);
    if (open < 1 && P.here) for (const [out, col] of [[true, 'rgb(56,26,43)'], [false, 'rgb(10,58,63)']]) { c.save(); c.translate(M - 1127 * k, -14 - 445 * k); c.scale(k, k); c.beginPath(); if (out) c.rect(-400, 0, 2500, 916); c.rect(570, 120, 1114, 650); c.clip('evenodd'); c.globalCompositeOperation = 'darken'; c.fillStyle = col; const at = (x) => mix(12 + 1.1 * (x - 278), 288 + 1.223 * (x - 278), open); for (const d of [0, 5, 10]) { c.globalAlpha = [.35, .5, 1][d / 5]; c.beginPath(); c.moveTo(-20, at(-20) + d); c.lineTo(1100, at(1100) + d); c.lineTo(1100, 1500); c.lineTo(-20, 420); c.closePath(); c.fill(); } c.restore(); }      // darken: only what is brighter than the unlit floor changes
    const X = (n) => M + SPOT[n], G = PEOPLE.grandpa; shoe('grandpa', X('grandpa') - SP.grandpa, UPY - 8, G.tall, UP, 0, 1); shoe('grandpa', X('grandpa') + SP.grandpa, UPY - 8, G.tall, UP, 0, -1);
    shoe('red0', X('small'), UPY + 40, 280, UP, 0, -1);
    if (t < 40) bells(t, X('small'), UPY + 40, 280, UP, 0, -1); else laceRow(M, t, TAG.slice(4, 8), X('small'), UPY + 40, 280, -1);
    for (const h of HOME) if (t > h.a && t < h.b && (t < 100) === (h.sign > 0)) person(h, t, h.who, h.y);
  }
  function bow(t, tall) {                                                                                     // from the top eyelets of the small shoe and of the big one to a bow between them
    const T = TAG.slice(8, 12), g = (i) => ease((t - T[i]) / .2); if (t < T[0]) return; const a = onShoe(M1 + SPOT.small, UPY + 40, 280, UP, 0, -1, -EYES.x, EYES.rows[3]), b = onShoe(M1 + SPOT.big, UPY - 6, tall, UP, 0, 1, -EYES.x, EYES.rows[3]), k = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 46], w = 9, u = g(0);
    const hang = N.last('clock', t), tick = hang && hang.t > 220 ? Math.exp(-hang.age / .09) : 0, away = Math.sin(t * 2.1) * 5;
    cord([curve([a, [mix(a[0], k[0], u * .5), mix(a[1], k[1], u) - 6], [mix(a[0], k[0], u), mix(a[1], k[1], u)]]), curve([b, [mix(b[0], k[0], u * .5), mix(b[1], k[1], u) - 6], [mix(b[0], k[0], u), mix(b[1], k[1], u)]])], w, BONE);
    const tail = (S, g, x, y) => curve([k, [k[0] + S * 26 * g, k[1] + 40 * g], [k[0] + (x * .6) * g, k[1] + y * .55 * g], [k[0] + x * g, k[1] + y * g]]), loop = (S, g) => { const r = 92 * g; return curve([k, [k[0] + S * r * .5, k[1] - r * .62], [k[0] + S * r * 1.15, k[1] - r * .4], [k[0] + S * r * 1.1, k[1] + r * .22], [k[0] + S * r * .45, k[1] + r * .16], k]); };
    cord(tail(1, g(0), 120, 118 + away - 14 * (1 - tick)), w, BONE, .2 * (1 - tick)); const f0 = FIN[0].s[0].p[0], st = ease((t - LAST.words[0][0] + .5) / .5); const Q = (x0, y0, x1, y1) => [k[0] + mix(x0, x1 - k[0], st), k[1] + mix(y0, y1 - k[1], st)]; cord(curve([k, [k[0] - 30, k[1] + 46], Q(-60, 78, k[0] - 120, k[1] + 104), Q(-84, 96, k[0] - 290, k[1] + 36), Q(-104, 108, k[0] - 470, k[1] + 70), Q(-118, 116, f0[0] - (TALL ? 50 : 130), f0[1] - 120), Q(-126, 122, f0[0] - (TALL ? 60 : 120), f0[1] - 6), Q(-130, 128, f0[0], f0[1])]), w, BONE);
    if (g(1)) cord(loop(-1, g(1)), w + 1, BONE, .4); if (g(2)) cord(loop(1, g(2)), w + 1, BONE, .4); if (g(0) > .9) { c.fillStyle = INK; c.beginPath(); c.ellipse(k[0], k[1], 17, 14, 0, 0, 7); c.fill(); c.fillStyle = BONE; c.beginPath(); c.ellipse(k[0], k[1], 13, 10, 0, 0, 7); c.fill(); }
    const tip = [k[0] + 120, k[1] + 118 + away - 14 * (1 - tick)]; aglet(tip, .7); if (hang && hang.t > 220) ticks(tip, hang.age);
  }
  const aglet = (p, a) => { c.save(); c.translate(p[0], p[1]); c.rotate(a); c.fillStyle = INK; c.fillRect(-4, -8, 34, 16); c.fillStyle = OCHRE; c.fillRect(-1, -5, 28, 10); c.restore(); };
  const ticks = (p, age) => { if (age > .25) return; const g = 1 - age / .25; c.strokeStyle = BONE; c.lineWidth = 4; c.lineCap = 'round'; c.globalAlpha = g; for (let i = -1; i < 4; i++) { const a = i * .7 - .3; c.beginPath(); c.moveTo(p[0] + 22 + Math.cos(a) * (24 + 20 * (1 - g)), p[1] + 14 + Math.sin(a) * (24 + 20 * (1 - g))); c.lineTo(p[0] + 22 + Math.cos(a) * (44 + 26 * (1 - g)), p[1] + 14 + Math.sin(a) * (44 + 26 * (1 - g))); c.stroke(); } c.globalAlpha = 1; };

  // ---------------------------------------------------------------- what lies about, and what happens there
  const rnd = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  const said1 = (w, who = 'kid') => N.lines.filter((l) => l.who === who).flatMap((l) => l.words).filter((x) => x[2].replace(/\W/g, '').toLowerCase() === w).map((x) => x[0]);
  const JAM = said1('jam'), TEN = said1('ten'), GREEN = said1('green')[0], MOON = said1('moon')[0], TRAINS = [said1('missed')[0] - .25, said1('trains')[0] - .3];
  const inRoom = (name, a, b) => ROOMS.flatMap((r, i) => { const x = Math.max(a, r[0]), y = Math.min(b, ROOMS[i + 1]?.[0] ?? 9e9); return r[1] === name && y > x ? [[x, y, r[0], ROOMS[i + 1]?.[0] ?? 9e9]] : []; });
  function things(t, a, b, feet) {
    // confetti in front of the church: whatever lands makes it jump aside
    for (const [x0, x1, r0, r1] of inRoom('church', a, b)) for (let i = Math.floor(x0 / 46); i * 46 < x1; i++) for (let j = 0; j < 3; j++) { const id = i * 3 + j; let x = i * 46 + rnd(id) * 46, y = (rnd(id, 1) - .5) * 1.25 * view.H; if (x < r0 + 20 || x > r1 - 20) continue; let up = 0; for (const z of feet) if (z.age < .5) { const dx = x - z.x, dy = y - z.y, d = Math.hypot(dx, dy); if (d < 260) { const g = (1 - d / 260) * z.v; const e = Math.min(1, z.age / .3); up += Math.sin(Math.PI * Math.min(1, z.age / .45)) * g; x += dx / (d + 20) * 70 * g * e; y += dy / (d + 20) * 70 * g * e; } } c.save(); c.translate(x, y); c.rotate(rnd(id, 2) * 6 + up * 3); c.fillStyle = 'rgba(14,7,18,.35)'; c.fillRect(-6 + 4 + 12 * up, -4 + 5 + 16 * up, 13, 8); c.fillStyle = [BONE, '#d79a42', '#7fb8b0', '#e6cf96'][id & 3]; c.fillRect(-6 - 2 * up, -4 - 2 * up, 13 + 4 * up, 8 + 3 * up); c.restore(); }
    // street lamps: the light on the cobbles breathes with the kick
    for (const [x0, x1, r0, r1] of inRoom('street', a, b)) { c.save(); c.beginPath(); c.rect(x0, -2000, x1 - x0, 4000); c.clip(); c.globalCompositeOperation = 'color-dodge'; const p = 1 - .35 * N.hit('kick', t, .24); for (let i = Math.floor((x0 - 700) / 1650); i * 1650 < x1 + 700; i++) { const x = i * 1650 + 500 + 260 * rnd(i, 5), y = (i & 1 ? .34 : -.36) * view.H, g = c.createRadialGradient(x, y, 30, x, y, 640); g.addColorStop(0, `rgb(${186 * p | 0},${168 * p | 0},${30 * p | 0})`); g.addColorStop(.35, `rgb(${122 * p | 0},${100 * p | 0},${12 * p | 0})`); g.addColorStop(1, 'rgb(0,0,0)'); c.fillStyle = g; c.fillRect(x - 640, y - 640, 1280, 1280); } c.restore(); }
    // the kitchen clock has come off the wall: when she sings it, it is set ten minutes fast
    for (const T of TEN) { const x = run(T) + (TALL ? 40 : 330), y = TALL ? -430 : -258, D = 290; if (x < a || x > b) continue; const q = ease((t - T) / .16), over = t > T ? 9 * Math.exp(-(t - T) / .16) * Math.sin((t - T) * 30) : 0, n = N.last('clock', t), sec = N.count('clock', t) * 30 - (n ? 30 * Math.exp(-n.age / .035) : 0), hand = (deg, len, w, col) => { c.save(); c.translate(x, y); c.rotate(deg * Math.PI / 180); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, len * .2); c.lineTo(0, -len); c.stroke(); c.restore(); };
      const s = S.at('clock'); c.fillStyle = 'rgba(14,7,18,.5)'; c.beginPath(); c.arc(x + 12, y + 18, D / 2, 0, 7); c.fill(); S.draw(c, 'clock', x, y + D / 2, D / s.tall); hand(205 + 5 * q, 62, 13, INK); hand(300 + 60 * q + over, 92, 9, INK); hand(sec, 96, 4, RED); c.fillStyle = RED; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); }
    // jam
    for (const j of JAM) { if (t < j || t > j + 6) continue; const x = run(j) + 330, y = lane(x) + (JAM.indexOf(j) % 2 ? -1 : 1) * 175, g = 1 + .5 * Math.exp(-(t - j) / .06) * Math.sin((t - j) * 40), blob = (px, py, r, id) => { c.beginPath(); for (let i = 0; i <= 44; i++) { const q = i / 44 * Math.PI * 2, R = r * g * (1 + .16 * Math.sin(q * 3 + id) + .1 * Math.sin(q * 5 + id * 2)); c[i ? 'lineTo' : 'moveTo'](px + Math.cos(q) * R, py + Math.sin(q) * R * .92); } c.fill(); }; for (const [dx, col] of [[4, INK], [0, '#b3261f']]) { c.fillStyle = col; c.lineJoin = 'round'; blob(x + dx, y + dx * 1.4, 40, 1); blob(x + dx + 62, y - 26 + dx, 13, 2); blob(x + dx - 48, y + 38 + dx, 10, 3); blob(x + dx + 30, y + 58 + dx, 7, 4); } c.fillStyle = 'rgba(255,214,170,.55)'; blob(x - 13, y - 14, 7, 5); }
    // the moon, on the grass
    if (MOON && t > MOON - .05 && t < MOON + 5) for (const [x0, x1] of inRoom('grass', a, b)) { c.save(); c.beginPath(); c.rect(x0, -2000, x1 - x0, 4000); c.clip(); const g = ease((t - MOON) / .35), x = run(MOON) + 420; c.fillStyle = 'rgba(241,230,203,.2)'; for (const r of [1, .93]) { c.beginPath(); c.arc(x, -10, 400 * r * (.7 + .3 * g), 0, 7); c.globalAlpha = g; c.fill(); } c.restore(); }
    // the rain on the crossing: one ring for every note of the piano, and the traffic lights' green
    const X = inRoom('crossing', a, b); if (X.length && t > 146 && t < 192) {
      const L = N.parts.piano; for (let i = upTo(L, t, (n) => n[0]) - 1, k = 0; i >= 0 && k < 26 && t - L[i][0] < 1.5; i--, k++) { const g = t - L[i][0], x = run(L[i][0]) + (rnd(i, 3) - .62) * view.W * .95, y = (rnd(i, 4) - .5) * view.H * .95; if (!X.some((q) => x > q[0] && x < q[1])) continue; for (const e of [0, .16]) if (g > e) { c.strokeStyle = `rgba(178,240,208,${.5 * Math.max(0, 1 - (g - e) / 1.2)})`; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 8 + (g - e) * 95, 0, 7); c.stroke(); } }
      const g = t < 165 ? ease((t - GREEN) / .12) * (.35 + .75 * Math.exp(-Math.max(0, t - GREEN) / .5)) : .3 + .1 * Math.sin(t * 2); if (g > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgb(${Math.round(4 * g)},${Math.round(40 * g)},${Math.round(22 * g)})`; for (const q of X) c.fillRect(q[0], -view.y0 / view.s - 9, q[1] - q[0], size.h / view.s + 20); c.restore(); }
    }
    // the last train home leaves without anybody
    for (const T of TRAINS) { if (t < T || t > T + 3.2) continue; const v = 2700, x = run(T) - 7200 + (t - T) * v + 700, top = -view.y0 / view.s - 4, h = size.h / view.s * .205, w = h * F.train.w / F.train.h; if (F.train.here) for (const [x0, x1] of inRoom('platform', a, b)) { c.save(); c.beginPath(); c.rect(x0, top, x1 - x0, h * 1.5); c.clip(); for (let i = 0; i < 8; i++) { const q = x + i * w; if (q > b || q + w < a) continue; c.drawImage(F.train.image, q, top, w, h * F.train.h / F.train.h); } c.restore(); } }
  }

  function draw(f, edge = null) {
    const t = f.t; c.setTransform(size.k, 0, 0, size.k, 0, 0); const hold = ease(ramp(HOLD, t)); lens(f, hold);
    const s = view.s, cam = mix(run(t) - look(OFF, t) * view.W, (t < 100 ? MATS[0] : MATS[1]) - view.W / 2, hold);
    const toWorld = () => c.setTransform(size.k * s, 0, 0, size.k * s, size.k * (view.x0 - cam * s), size.k * view.y0);
    floors(cam); toWorld();
    const a = cam - 400, b = cam + size.w / s + 400;
    const age = AGES[upTo(AGES, t, (x) => x[0]) - 1], red = age[1], tall = age[2], xh = run(t), yh = lane(xh), side = tall * .235, A = foot(steps[0], t, run), B = foot(steps[1], t, run);
    mat(t, cam); things(t, a, b, [{ x: A.x, y: yh - side, age: A.age, v: A.v }, { x: B.x, y: yh + side, age: B.age, v: B.v * .8 }]);

    // the others
    if (t > 164 && t < 200) { const G = PEOPLE.grandpa, x = HIS + 95, y = -212; shoe('grandpa', x, y + 88, G.tall, 0, 0, 1); shoe('grandpa', x + 6, y - 88, G.tall, 0, 0, -1); }
    for (const v of VISITS) {
      if (t < v.a || t > v.e) continue; const P = PEOPLE[v.who], y = laneY(v.side, v.who) + sway(v.at(t)) * .3, q = v.feet.map((L) => foot(L, t, v.at)), w = P.tall * .18; if (v.wait && t < 119.7) for (const z of q) { z.x = v.wait + 20; z.h = 0; }
      if (!v.wait || t > 119.9) cord(curve([0, 1, 2, 3, 4, 5].map((i) => [q[0].x - 30 - i * 74, y - w * (1 - i / 5) + 16 * Math.sin(i * 1.5 - t * 13 - v.i) * i / 3])), 7, P.lace);
      for (const [i, z] of q.entries()) if (z.age < .2 && z.i >= 0) dust(z.x, y + (i ? w : -w), P.tall, z.age, z.v * .7, false);
      shoe(v.who, q[1].x, y + w, P.tall, 0, q[1].h, 1); shoe(v.who, q[0].x, y - w, P.tall, 0, q[0].h, -1);
    }
    for (const L of THEIRS) if (t > L.t0 && L.x1 > a && L.x < b && t < L.t1 + 5) { c.save(); c.translate(0, laneY(L.side, L.who) + 18); lay(L.items, t, a, b, PEOPLE[L.who].lace, PEOPLE[L.who].lace); c.restore(); }

    // her lace, everything she has laid down so far. At the end the shoes take it in again
    const turn = (L) => [0, .07, -.05, .04, -.08, .05][(L.i + 6) % 6], home = ease((t - 214.95) / .38), sq = (L) => L.age < .12 ? 1 - L.age / .12 : 0;
    let sx = mix(A.x, M1 + SPOT.big, home), sy = mix(yh - side, UPY - 6, home), st = mix(turn(A), UP, home), sh = Math.max(A.h * (1 - home), Math.sin(Math.PI * clamp((t - 214.95) / .38)));
    const caught = ease((t - 212.95) / .16) * (1 - ease((t - 214.42) / .2)), jn = t > 212.9 && t < 214.6 ? N.last('stutter', t) : null, jerk = jn && jn.t > 212.9 ? 74 * Math.exp(-jn.age / .075) * caught : 0; sx -= jerk; B.x = mix(B.x, A.x - 235, caught); const by = mix(yh + side, yh - side + 16, caught);
    const wind = ease((t - 216) / 2.4), pull = ease((t - 217.9) / 1.6); if (t < 219.7) { if (wind) { c.save(); c.beginPath(); c.rect(mix(cam - 50, M1 + 60, wind), -3000, 9000, 6000); c.clip(); } const live = lay(LACE, t, a, b, BONE, DIM); if (wind) c.restore();
      if (live && t > 13.2 && edge === null) { const p = penAt(live[0], live[1]), e = onShoe(sx, sy, tall, st, sh, 1, EYES.x, EYES.rows[3]); if (home > .05) cord(curve([p, [mix(p[0], e[0], .3), mix(p[1], 268, home)], [mix(p[0], e[0], .75), mix(p[1], 282, home)], [e[0] + 10, mix(e[1], 225, home)], [e[0] + 14, mix(e[1], 90, home)], e].map((q) => [mix(q[0], e[0], pull), mix(q[1], e[1], pull)])), thick(live[0].k), BONE, .3); else if (caught > .5) cord(curve([p, [B.x, by], e]), thick(live[0].k), BONE, .1); else loose(p[0], p[1], e[0], e[1], t, thick(live[0].k), BONE); } }
    if (t > LAST.words[0][0] - .1) lay(FIN, t, a, b, BONE, DIM);

    // his words. In the kitchen he says them, at four in the morning they come out of a phone
    const col = PEOPLE.grandpa.lace, one = (W) => lineWide(W.map((x) => x[2])) * KX;
    if (t > stop[0][0] - .1 && t < 126) { const right = KITCHEN + (TALL ? 140 : -145), k = Math.min(6, (look(OFF, 118.6) * W0 + right - KITCHEN - 50) / one(stop)), L = lay(rows([stop], right, TALL ? -640 : -view.gap + 40, 0, k), t, a, b, col, col); if (L && t < 120.4) { const p = penAt(L[0], L[1]); loose(p[0], p[1], KITCHEN + (TALL ? -130 : 90), -view.gap - 60, t, 10, col, 20); } }
    if (t > said[0][0][0] - .1 && t < 186) {
      const T = [[...said[0], ...said[1]], said[2], [...said[3], ...said[4]]], right = TALL ? 290 : -205, k = Math.min(6.4, (look(OFF, 175) * W0 + right - 45) / Math.max(...T.map(one))), L = lay(rows(T, HIS + right, TALL ? -648 : -282, TALL ? 107 : 134, k), t, a, b, col, col); if (L) { const p = penAt(L[0], L[1]); loose(p[0], p[1], HIS + 20, -100, t, 10, col, 0); }
    }

    // she herself
    const she = () => { toWorld(); if (edge !== null) c.translate(dash, 0);
      const wet = roomAt(xh) === 'crossing', two = t > 216.6; if (home < .5 && edge === null) for (const [i, z] of [A, B].entries()) if (z.i >= 0) dust(z.x, yh + (i ? side : -side), tall, z.age, z.v, wet);
      const walk = (T, x0, y0) => { const i = T.filter((q) => q <= t).length, g = i < T.length ? clamp((t - T[i] + .3) / .3) : 0, P = (n) => [x0 - 34 * n * (n > 1 ? 1 : .3), y0 - 165 * n], p = P(i), q = P(i + 1), e = ease(g); return [mix(p[0], q[0], e), mix(p[1], q[1], e), Math.sin(Math.PI * g)]; };
      if (t < 215.2) shoe('sock', B.x, by, tall * .92, turn(B), B.h, 1, sq(B));
      else if (t < 221) { const p = walk([217.875, 218.625, 219.375, 220.125, 220.875], M1 + SPOT.big + 176, UPY + 20), g = ease((t - 215.2) / .4); shoe('sock', mix(B.x, p[0], g), mix(yh + side, p[1], g), tall * .92, UP * g, Math.max(p[2], Math.sin(Math.PI * g) * .8), 1); }
      shoe(red, sx, sy, tall, st + jerk * .0016, sh, 1, home ? 0 : sq(A), t < 216.7); if (jerk > 4) eyeFlash(B.x + 40, by, 30, jerk / 74 * .6);
      if (two && t < 221) { const p = walk([217.5, 218.25, 219, 219.75, 220.5], M1 + SPOT.big, UPY + 60); if (t > 217.2) shoe('sock', p[0], p[1], tall * .92, UP, p[2], -1); }
      bells(t, sx, sy, tall, st, sh, 1); if (t > 215.9) { laceRow(0, t, TAG.slice(0, 4), sx, sy, tall, 1); bow(t, tall); }
      // the short end of her lace taps along with the clock on the kitchen wall; in the bridge it swings, once a real second
      if (t < 214.9) { const e = onShoe(sx, sy, tall, st, sh, 1, -EYES.x, EYES.rows[3]), br = t > 147 && t < 178.5, q = N.last('clock', t), ck = q && q.age < 1.2, an = br ? .75 * Math.cos(Math.PI * (t - 147)) : ck ? .2 : .5 + .3 * Math.sin(t * 16.76), up = br ? 0 : ck ? Math.min(1, q.age / .3) * 16 : 10, tp = [e[0] - Math.sin(an + .5) * 150, e[1] - Math.cos(an + .5) * 118 - up]; cord(curve([e, [mix(e[0], tp[0], .3) + 14, mix(e[1], tp[1], .5)], tp]), 9, BONE, br ? .2 : up / 40); aglet(tp, -an - .5 - Math.PI / 2); const z = br ? N.last('real_clock', t) : ck ? q : null; if (z) ticks([tp[0] - 50, tp[1] - 20], z.age); }
    };
    const hx = view.x0 + (sx - cam) * s, dash = edge === null ? 0 : Math.min(0, (edge + 330 * s - hx) / s); if (edge === null && t > 12.6) she();
    return { x: hx + dash * s - tall * .1 * s, y: view.y0 + sy * s, again: she };
  }
  // ---------------------------------------------------------------- the arrival. The place before stays too long; then she runs through it and drags her own floor in by the lace
  const old = kit.before();
  function arrive(f) {
    const e = f.enter; if (e >= .3) return draw(f);
    c.setTransform(size.k, 0, 0, size.k, 0, 0); const k = Math.max(size.w / old.w, size.h / old.h), last = () => c.drawImage(old.image, (size.w - old.w * k) / 2, (size.h - old.h * k) / 2, old.w * k, old.h * k);
    if (e < .07) return last();
    const u = (e - .07) / .23, edge = mix(-260, size.w + 420, u * u * (1.6 - .6 * u)), her = draw(f, edge);           // draw() lets her run in front of the edge until she is where she belongs
    c.setTransform(size.k, 0, 0, size.k, 0, 0); const n = 26, P = []; for (let i = 0; i <= n; i++) { const y = size.h * i / n, d = Math.abs(y - her.y) / size.h; P.push([edge - 300 * Math.pow(d, .75) + 16 * Math.sin(i * 1.9 + u * 14) * d * 2, y]); }
    c.save(); c.beginPath(); c.moveTo(size.w + 900, 0); for (const p of P) c.lineTo(p[0], p[1]); c.lineTo(size.w + 900, size.h); c.closePath(); c.clip(); last(); c.fillStyle = 'rgba(14,7,18,.28)'; c.beginPath(); P.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0] + 46, p[1] + 10)); for (const p of [...P].reverse()) c.lineTo(p[0] - 4, p[1]); c.fill(); c.restore();
    const cw = clamp(10.5 * view.s, 5, 12); cord(curve(P), cw, BONE); if (her.x > edge - 40) { cord(curve([[edge, her.y], [mix(edge, her.x, .4), her.y + 40 * Math.sin(u * 30)], [her.x, her.y]]), cw, BONE); } her.again();
  }
  return { draw(f) { f.enter < 1 ? arrive(f) : draw(f); }, size() {}, end() {} };
}
