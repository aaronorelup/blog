// Song 15, Coat On. She counts to a hundred: every number is a house in a street sewn from coats, somebody you cannot see runs past them, and when door 100 opens he is real
import { makeWorld, P, HX, KX, KY, ZIPX } from './world.js';
import { makeShots } from './shots.js';
import { wordsAtlas, numbersAtlas, crossStitch, fingerWords } from './letters.js';
export const arrives = 'own';
const BAR = 1.6, T = (b, s = 0) => b * BAR + s * .1, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, ramp = (a, b, x) => clamp((x - a) / (b - a)), ease = (x) => x * x * (3 - 2 * x), sm = (a, b, x) => ease(ramp(a, b, x));
const back = (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;      // up, a little too far, and still
const S0 = T(81), SHOES = 133.9, SHUT = 137.2, DOOR = 139.55, FILM = true, FEET = true, DROP = T(88), HAIR = T(92), LIFT = T(96), INSIDE = T(104), HOME = T(112), QUIET = T(128), WALK = T(122), WALKED = T(124), HOOK = 216.4, END = 220.8;
const RUN = [[0, 1], [T(4), 1], [T(68), 65], [T(76), 81], [T(80), 97], [S0, 99], [END, 99]];      // where in the street he is, counted in houses
const BACK = [[HOME, 99, 91], [T(116), 66, 58], [T(120), 37, 29], [T(124), 15, 7], [QUIET, 5.6, .9], [HOOK, .9, .9]];   // the way home: every four bars a cut, and the numbers fall
const along = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mix(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K.at(-1)[1]; };

export default async function scene({ root, kit, size, safe, song, signal }) {
  const [N, { THREE, renderer }] = await Promise.all([kit.notes(), kit.three({ antialias: false })]); await Promise.all([kit.font('Tape', 'tape.woff2', { weight: '700' }), kit.font('Finger', 'finger.woff2')]);
  const tx = async (f, tile) => { const t = await kit.texture(f); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 6; if (tile) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; };
  const [clothA, clothB, brickA, brickB, kidsT, wool, shoesT, shutT, manT, hairT, breathT, buttonsT, shoulderT, herrT, hookT, feetT] = await Promise.all([tx('cloth-a.webp'), tx('cloth-b.webp'), tx('brick-a.webp'), tx('brick-b.webp'), tx('kids.webp'), tx('wool.webp', true), ...['shoes', 'shut', 'man', 'hair', 'breath', 'buttons', 'shoulder', 'herr', 'hook', 'feet'].map((n) => tx(n + '.webp'))]);

  // ---- the times that everything goes by, all out of the notes ----
  const counts = N.lines.filter((l) => l.who === 'count').sort((a, b) => a.words[0][0] - b.words[0][0]), countT = [0, ...counts.map((l) => l.words[0][0])];
  const her = N.lines.filter((l) => l.who === 'girl'), his = N.lines.filter((l) => l.who === 'father'), miss = N.lines.filter((l) => l.who === 'teacher'), from = (l) => l.words[0][0], to = (l) => l.words.at(-1)[1], lineAt = (L, t, before = .3, after = 1) => { for (let i = L.length - 1; i >= 0; i--) if (t > (i ? Math.max(from(L[i]) - before, Math.min(to(L[i - 1]) + .12, from(L[i]) - .06)) : from(L[i]) - before) && t < to(L[i]) + after) return L[i]; return null; };
  const steps = N.parts.running_steps, walk = [...N.parts['running_steps/his_walk'].map((x) => [...x, 0]), ...N.parts['running_steps/her_walk'].map((x) => [...x, 1])].sort((a, b) => a[0] - b[0]), run = (t) => along(RUN, t), rnd = kit.random(15), R = Array.from({ length: 140 }, () => [rnd(), rnd(), rnd(), rnd()]);
  const homeAt = (t) => { let i = 0; while (i < BACK.length - 2 && t >= BACK[i + 1][0]) i++; return mix(BACK[i][1], BACK[i][2], (t - BACK[i][0]) / (BACK[i + 1][0] - BACK[i][0])); };
  const TURN = [...N.parts.kick.map((h) => h[0]).filter((x) => x >= LIFT && x < INSIDE)].slice(0, 32), turned = (n, t) => t < LIFT ? 0 : t >= INSIDE ? 1 : (() => { const e = TURN[99 - n]; return e === undefined ? 0 : ramp(e - .02, e + .5, t); })();        // on every kick one more house is real
  const W = await wordsAtlas(THREE, her.flatMap((l) => l.words.map((w) => w[2])), kit), F = fingerWords(THREE, his.flatMap((l) => l.words.map((w) => w[2])));
  const tex = { clothA, clothB, brickA, brickB, kids: kidsT, wool, numbers: await numbersAtlas(THREE, kit), words: W.texture, goal: crossStitch(THREE) };
  const v4 = (n) => Array.from({ length: n }, () => new THREE.Vector4());
  const U = { uDir: { value: 1 }, uKick: { value: [0, 1, 2].map(() => new THREE.Vector3(9, 0, 0)) }, uFog: { value: new THREE.Color(.0022, .0030, .0062) }, uFogD: { value: 62 }, uNight: { value: 1 }, uGoal: { value: 1 }, uSeed: { value: 0 }, uFlash: { value: 0 }, uZ: { value: 0 }, uDent: { value: v4(14) }, uSpill: { value: v4(6) }, uZip: { value: new THREE.Vector4(0, 0, 1, 0) }, uReal: { value: 0 }, uRain: { value: 0 }, uClock: { value: 0 }, uBrass: { value: 0 }, uTape: { value: 0 }, uTapeAt: { value: 0 }, uPx: { value: .001 }, uGoalAt: { value: new THREE.Vector4() }, uSay: { value: new THREE.Vector4() }, uFeet: { value: new THREE.Vector4() }, uEye: { value: new THREE.Vector3() }, uInvP: { value: new THREE.Matrix4() }, uCamW: { value: new THREE.Matrix4() },
    uGain: { value: [[2.3, .50], [1.25, .7], [3.0, .8], [1.9, .7], [1.7, .48], [1.7, .8], [.36, .7], [1.6, .55]].map((q) => new THREE.Vector2(...q)) },
    uWinB: { value: [[-.028, .219, .612, .062], [-.020, .217, .612, .062], [-.025, .222, .612, .062], [-.021, .225, .612, .062], [-.003, .250, .644, .066], [-.003, .247, .640, .066], [-.006, .247, .640, .066], [-.010, .243, .640, .066]].map((q) => new THREE.Vector4(...q)) },
    uWin: { value: [[-.019, .156, .650, .050], [-.012, .170, .637, .051], [-.006, .168, .640, .046], [-.016, .156, .632, .051], [.190, 0, .617, .069], [.209, 0, .619, .070], [.206, 0, .619, .070], [.204, 0, .620, .066]].map((q) => new THREE.Vector4(...q)) } };
  const world = makeWorld(THREE, tex, U), cam = new THREE.PerspectiveCamera(46, 2, .1, 400), shots = makeShots(THREE, tex, W, F);

  // ---- which coat stands at which number, always the same ----
  const LOOK = Array.from({ length: 130 }, (_, n) => { const order = [0, 5, 2, 7, 3, 4, 1, 6], k = (order[(n * 3 + Math.floor(n / 8) * 5) % 8]); return { cell: k % 4, sheet: k > 3 ? 1 : 0, wide: 3.45 + R[n][0] * .35, tall: 6.7 + (R[n][1] - .5) * .9, tint: R[n][2] * 2 - 1, home: R[n][3] < .3, out: T(52) + R[n][0] * 21 }; });
  const stand = (n, t) => t > 30 ? 1 : n < 5 ? back(ramp(countT[Math.max(1, n)] - .12, countT[Math.max(1, n)] + .55, t)) : back(ramp(T(8) + (n - 5) * .045 - .1, T(8) + (n - 5) * .045 + .6, t));

  // ---- where we stand and look ----
  const CAM = [
    // t, x, y, metres behind the number that is counted, degrees towards the houses, degrees up, lens (degrees over the free height), how large the window far away is
    [T(8), 2.9, 3.0, 11.1, 32, -1.9, 47, 1], [T(12), 2.8, 2.9, 10.5, 34, -1.9, 47, 1], [T(20), 2.2, 2.7, 10.1, 35, -1.4, 46, 1], [T(27.9), 1.8, 2.5, 10.3, 31, -0.9, 45, 1], [T(28), 1.9, 2.3, 13, 1.5, 3.0, 24, 14],
    [T(35.9), 1.7, 2.5, 13, 1.5, 3.0, 20, 16], [T(36), 1.8, 3.1, 10.1, 40, -1.4, 50, 1], [T(44), 2.6, 3.7, 11.3, 34, -2.4, 52, 1], [T(51.9), 1.4, 2.8, 10.3, 34, -0.4, 48, 1], [T(52), 3.4, 4.0, 12.1, 31, -2.9, 48, 1], [T(60), 3.0, 3.1, 11.1, 33, -1.9, 47, 1], [T(67.9), 2.2, 2.7, 10.3, 28, -1.4, 47, 1],
    [T(68), .9, 1.9, 9, 20, 2, 50, 1], [T(76), .3, 1.6, 8, 15, 3, 58, 1], [T(80), .1, 1.4, 7, 10, 3, 66, 1], [S0 - .02, 0, 1.3, 7, 5, 2, 60, 1], [S0, .4, 1.7, 9, 5, 2, 46, 1], [SHOES, .3, 1.5, 7.5, 3, 2, 42, 1.25],
  ];
  const HOMECAM = [[1.2, 1.9, 8.5, 28, 0, 52], [2.2, 1.0, 8, 25, 2.5, 48], [3.2, 2.5, 9.5, 34, -2, 48], [.9, 1.8, 8.5, 25, 0, 54], [2.0, 1.5, 9, 28, 0, 46]];
  function shotCam(t) {
    if (t < T(8)) { const k = sm(5.9, 8.4, t), b = CAM[0], z = -P * run(t); return { x: mix(ZIPX, b[1], k), y: mix(6.4, b[2], ease(k)), z: mix(z - .5, z + b[3], k), turn: mix(0, b[4], sm(6.6, 9.4, t)), tip: mix(-90, b[5], sm(5.9, 8.8, t)), lens: b[6], goal: 1, dir: 1 }; }
    if (t < SHUT + 9 && t < DROP) { let i = 1; while (i < CAM.length - 1 && t >= CAM[i][0]) i++; const a = CAM[i - 1], b = CAM[i], k = b[0] - a[0] < .2 ? 0 : ease(ramp(a[0], b[0], t)), [, x, y, bh, turn, tip, lens, goal] = a.map((v, j) => mix(v, b[j], k)); return { x, y, z: -P * run(t) + bh, turn, tip, lens, goal, dir: 1 }; }
    if (t < HOME) { const k = ramp(LIFT, INSIDE, t), q0 = size.w / size.h > 1.1; return { x: mix(-.1, .5, ease(k)), y: 2.25 + .06 * Math.sin(t * 2.6), z: -P * 100.6 + 6 * ease(k), turn: 180 - (q0 ? mix(1, 9, ease(k)) : mix(17, 22, ease(k))), tip: mix(-1, -2.5, ease(k)), lens: mix(56, 48, ease(k)), goal: 0, dir: -1 }; }
    let i = 0; while (i < BACK.length - 2 && t >= BACK[i + 1][0]) i++; const [x, y, ahead, turn, tip, lens] = HOMECAM[Math.min(i, 4)], beat = t / .4, bob = i < 4 ? Math.abs(Math.sin(beat * Math.PI)) * .05 : Math.abs(Math.sin((t - 206.4) / .6 * Math.PI)) * .035;
    return { x, y: y + bob, z: -P * homeAt(t) - ahead, turn: 180 - turn, tip, lens, goal: 0, dir: -1 };
  }

  function aim(q, S) {                                                                    // puts the eye there; the middle of what is free is the middle of the picture
    const lens = Math.tan(q.lens * Math.PI / 360), full = lens * size.h / S.h, near = .1, top = near * full, right = top * size.w / size.h, sx = (S.x + S.w / 2) / size.w * 2 - 1, sy = 1 - (S.y + S.h / 2) / size.h * 2;
    cam.position.set(q.x, q.y, q.z); cam.rotation.set(q.tip * Math.PI / 180, q.turn * Math.PI / 180, (q.roll ?? 0) * Math.PI / 180, 'YXZ'); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    cam.projectionMatrix.makePerspective(-right * (1 + sx), right * (1 - sx), top * (1 - sy), -top * (1 + sy), near, 400); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); U.uPx.value = 2 * full / size.py; U.uEye.value.copy(cam.position); U.uInvP.value.copy(cam.projectionMatrixInverse); U.uCamW.value.copy(cam.matrixWorld);
  }

  const LANE = 2.75;
  function street(t, q) {                                                                 // fills the street for this second, as seen from q
    const cloth = t < DROP, home = t >= HOME, c = home ? homeAt(t) : t >= DROP ? 99 : run(t), z0 = -P * c; U.uClock.value = t; U.uZ.value = Math.round(q.z / 4) * 4; U.uDir.value = q.dir;
    const real = home ? 1 : t < LIFT ? 0 : ramp(LIFT, INSIDE - .8, t); U.uReal.value = real; U.uRain.value = home ? .9 : real > 0 ? .25 + .65 * real : 0; U.uNight.value = t >= S0 && cloth ? mix(1, .55, sm(S0, S0 + 1.2, t)) : home ? 1.15 : 1; U.uFogD.value = real > 0 ? 78 : 62;
    // the kick runs through the blanket; asphalt keeps still
    for (let i = 0, k = N.count('kick', t) - 1; i < 3; i++, k--) { const h = N.parts.kick[k]; if (h && t - h[0] < 1.6 && !home) U.uKick.value[i].set(t - h[0], h[3] * (1 - real), q.z - 5 * q.dir); else U.uKick.value[i].set(9, 0, 0); }
    // feet that nobody stands on; at the end four that we know
    if (t >= QUIET) { let k = walk.length - 1; while (k >= 0 && walk[k][0] > t) k--; for (let i = 0; i < 14; i++, k--) { const h = walk[k], d = U.uDent.value[i]; if (!h) { d.set(0, 0, 0, 0); continue; } const age = t - h[0], girl = h[4]; d.set(girl ? 1.25 + (k % 2) * .16 : .15 + (k % 2) * .28, -P * homeAt(h[0]) - 1.6 + (girl ? .5 : 0), (girl ? .45 : 1) * (age < 2.4 ? 1 : 0), age); } }
    else { const last = N.count('running_steps', t), far = t >= S0; for (let i = 0; i < 14; i++) { const k = last - 1 - i, h = steps[k], d = U.uDent.value[i]; if (!h || !cloth) { d.set(0, 0, 0, 0); continue; } const age = t - h[0], left = k % 2 ? 1 : -1, z = far && h[0] >= S0 - .02 ? -P * 99 + 5 - (h[0] - S0) * 2.35 : -P * run(h[0]) - 1.6; d.set((far ? 2.5 : LANE) + left * .40 + (R[k % 140][0] - .5) * .12, z, (.85 + h[3] * .4) * Math.exp(-age / (far ? 7 : 5)) * ramp(0, .05, age), age); } }
    // houses: the ones we can see, the far ones first
    const drop1 = t >= T(36) && t < T(52), cn = -q.z / P, lo = Math.max(1, Math.floor(q.dir > 0 ? cn - 3 : cn - 46)), hi = Math.min(99, Math.ceil(q.dir > 0 ? cn + 46 : cn + 3)), H = world.houses.a, M = world.wet.a, L = world.lining.a, B = world.labels.a, G = world.glow.a, K = world.kids.a, O = world.posts.a, bar = Math.floor(t / BAR), slot = (t - bar * BAR) * 10; let ih = 0, iw = 0, il = 0, ib = 0, ig = 0, ik = 0, is = 0, ip = 0;
    const chip = new Map(); for (let i = N.count('handheld_game', t) - 1, j = 0; j < 6 && i >= 0; i--, j++) { const h = N.parts.handheld_game[i], a = t - h[0]; if (a > .5) break; chip.set(Math.round(c) + q.dir * (-1 + (h[2] * 5) % 14), Math.exp(-a / .14)); }
    const kn = N.last('knocks', t), ring = N.hit('toy_bells', t, .16), piano = N.hit('piano', t, .35), brass = N.hit('brass', t, .3), snare = N.hit('real_drums/snare', t, .14), choir = N.now('choir', t).length ? 1 : .55; U.uFlash.value = snare * .8;
    const glow = (x, y, z, face, w, h, r, g, b, a) => { if (ig < 96) { G.iA.setXYZW(ig, x, y, z, face); G.iB.setXYZW(ig, w, h, 0, 0); G.iC.setXYZW(ig, r, g, b, a); ig++; } };
    U.uSpill.value.forEach((s) => s.set(0, 0, 1, 0));
    for (let i = 0; i <= hi - lo; i++) {
      const n = q.dir > 0 ? hi - i : lo + i, k = LOOK[n], z = -P * n, st = stand(n, t), age = t - (countT[n] ?? 1e9), rl = home ? 1 : cloth ? 0 : turned(n, t); let open = 0, light, mine = cloth && age > -.05 ? ramp(-.05, .04, age) * Math.exp(-Math.max(0, age) * 1.1) : 0;
      if (home) mine = Math.exp(-(((n - c + (t < QUIET ? 1.1 : .9)) / .55) ** 2)); let focus = mine * (home ? .35 : .95) + (cloth && Math.abs(n - c) < 1.6 ? .05 : 0);
      if (drop1 && (bar - n - 3) % 3 === 0) open = sm(3.9, 5.6, slot) * (1 - sm(11.4, 12.6, slot));
      const seen = age > 0 ? 1 : 0, lit = n < 5 || t > T(8) ? 1 : 0;
      if (!cloth) light = (k.home || R[n][1] < .45 ? 1 : .12) * choir * (rl > .5 ? 1 : .3); else if (t < T(52)) light = seen ? .5 + mine * .6 : k.home ? .3 * lit : .03; else if (t < S0) light = seen ? mine * .9 : k.home ? .45 * (1 - sm(k.out, k.out + .15, t)) : 0; else light = 0;
      light = light * (.93 + .07 * Math.sin(t * 3 + n)) + (chip.get(n) ?? 0) * .7 + open * .5; if (drop1) light = Math.max(light, .55); if (rl > 0 && rl < 1) light += Math.sin(rl * Math.PI) * 1.2;
      const hem = (Math.exp(-(((z0 - 1.6 - z) / 2.6) ** 2)) * .55 * (t > T(8) && t < S0 ? 1 : 0) + .03 * Math.sin(t * 1.7 + n * 2.1)) * (1 - rl), knock = kn && kn.age < .4 && n === Math.floor(c) + (kn.i % 3) ? Math.exp(-kn.age / .09) * kn.v * (1 - rl) : 0;
      H.iA.setXYZW(ih, z, st, open, rl); const wd = mix(k.wide, P + .10, rl), tl = mix(k.tall, 6.9, rl); H.iB.setXYZW(ih, k.cell, k.sheet, wd, tl); H.iC.setXYZW(ih, light, focus, k.tint, 0); H.iD.setXYZW(ih, hem, 1, knock, 0); ih++;
      if (rl > .3) { M.iA.setXYZW(iw, z, 1, 0, rl); M.iB.setXYZW(iw, k.cell, k.sheet, wd, tl); M.iC.setXYZW(iw, light * 1.3, focus, k.tint, 0); M.iD.setXYZW(iw, 0, -1, 0, 0); iw++; }
      if (open > .01) { L.iA.setXYZW(il, z, open, .5 + open * 1.1, k.wide); L.iB.setXYZW(il, k.tall, n % 3, 0, 0); il++; if (is < 6) U.uSpill.value[is++].set(KX - .2, z, 5.5, open * .85); } else if (mine > .06 && is < 6 && cloth) U.uSpill.value[is++].set(KX - .6, z, 3.6, mine * .5);
      if (ib < 60 && Math.abs(z - q.z) < 90) { const lift = mine > .05 ? ring * .10 * (1 - rl) : 0; B.iA.setXYZW(ib, z, st * (1 - open), n, Math.max(mine * .95, home ? .22 : seen && t < S0 ? .10 : .035) + (rl > 0 && rl < 1 ? .8 * (1 - rl) : 0)); B.iB.setXYZW(ib, lift, home ? .8 : 1, tl, rl); ib++; }
      if (rl > 0 && n % 3 === 0) { const on = home ? 1 : ramp(.5, .75, rl), y = KY + 6.3, a = on * (.62 + piano * .5 + brass * .6); O.iA.setXYZW(ip, KX - .45, KY - .1, z + 1.9, 1); ip++; glow(KX + 1.1, y - .05, z + 1.9, 1, 2.4, 2.4, 1.0, .48, .15, a * .9); glow(KX + 1.1, y - .05, z + 1.9, 1, .55, .55, 1, .8, .5, a * 1.6); glow(KX + 2.1, .03, z + 1.9, 0, 8, 6, 1.0, .42, .11, a * .42); glow(KX + 2.5, .035, z + 1.9 - q.dir * -2.2, 0, 6.5, .5, 1.0, .55, .2, a * .40); }
      if (t > T(35) && cloth && t < T(52) && n >= 33 && n <= 48) { const s0 = (t - (n + 3) * BAR) * 10, go = sm(5.4, 10.6, s0), hop = N.hit('girl_chops', t, .13) * .28 + Math.max(0, N.hit('kick', t, .12)) * .12 * (n % 2);      // the child of this house
        if (s0 < 12) { K.iA.setXYZW(ik, mix(HX + 1.05, HX + .18, go), KY + .04 + hop * (1 - go) + Math.sin(go * 12) ** 2 * .12, z + mix(1.55, .0, go), mix(2.45, 2.3, go)); K.iB.setXYZW(ik, (n * 7 + (n >> 2)) % 3, .16 + open * .9 + mine * .5, .05 * Math.sin(t * 5 + n), .96); ik++; } }
    }
    if (t < 6.6) ih = il = ib = ik = ig = 0; world.houses.fill(ih); world.wet.fill(iw); world.lining.fill(il); world.labels.fill(ib); world.kids.fill(ik); world.glow.fill(ig); world.posts.fill(ip); world.rain.visible = U.uRain.value > 0;
    // the five strands: each voice of the chord has its own; its height is the note
    let part = 'chord_machine', ch = N.last(part, t); if (!ch || t > ch.t + ch.d + 1.2) { const e = N.last('electric_piano', t); if (e && (!ch || e.t > ch.t)) part = 'electric_piano'; }
    const S = world.strands.a, col = [[.62, .10, .08], [.70, .42, .10], [.55, .55, .50], [.16, .30, .42], [.20, .16, .34]], V = voicesAt(part, t), dim = t >= S0 && cloth ? .35 : 1;
    for (let j = 0; j < 5; j++) { const v = V[j]; S.iA.setXYZW(j, -.1 + j * 1.1, 7.6 + (v.y - 66) * .13 + j * .16, v.swing * .3 * (1 - real * .5), .55 + j * .12 + v.pitch * .004); S.iB.setXYZW(j, ...col[j].map((x) => mix(x, .10, real) * (.16 + v.swing * 1.1) * dim), 1); }
    world.strands.fill(5);
    // the window far away
    const s = 2.6 / Math.max(.9, 101.2 - (t >= S0 ? 99 + (t - S0) * .12 : c)) * q.goal, dist = 95; world.goal.visible = q.goal > 0; const slim = clamp(q.S.w / q.S.h / 1.5, 0, 1), wide = s * dist * .62 * mix(.46, 1, slim); U.uGoalAt.value.set(q.x + (q.goal > 5 ? dist * mix(.018, .150, slim ** 2) : 0), q.y + Math.max(dist * .012, wide * .155 + dist * .002), q.z - dist, wide); U.uGoal.value = 1;
    const say = [0, 0, 0]; for (const l of miss) { if (t < from(l) - .05 || t > to(l) + 1.1) continue; l.words.forEach((w) => { const r = /any/i.test(w[2]) ? 0 : /min/i.test(w[2]) ? 1 : 2; say[r] = Math.max(say[r], ramp(w[0], Math.min(w[1], w[0] + .7), t)); }); } U.uSay.value.set(...say, 0);
    const heel = N.last('cloakroom/heels', t); U.uFeet.value.set(0, heel ? Math.exp(-heel.age / .16) * .03 * (heel.i % 2) : 0, heel ? Math.exp(-heel.age / .16) * .03 * ((heel.i + 1) % 2) : 0, 1);
    kerb(t, q);
  }
  function voicesAt(part, t) {                                                            // the pitch of each voice: slides to its new place in 70 ms, swings after it was struck
    const L = N.parts[part], groups = []; let i = N.count(part, t) - 1; while (i >= 0 && groups.length < 2) { const g = [L[i]]; while (i > 0 && Math.abs(L[i - 1][0] - g[0][0]) < (part === 'electric_piano' ? 1.3 : .02) && g.length < 5 && L[i - 1][2] < g.at(-1)[2]) g.push(L[--i]); i--; groups.push(g.reverse()); }
    const now = groups[0] ?? [], was = groups[1] ?? now, out = []; for (let j = 0; j < 5; j++) { const n = now[j] ?? now.at(-1), o = was[j] ?? was.at(-1) ?? n; if (!n) { out.push({ y: 62 + j * 4, pitch: 62, swing: 0 }); continue; } const age = t - n[0], k = age < 0 ? 0 : ease(clamp(age / .07)); out.push({ y: mix(o[2], n[2], k), pitch: n[2], swing: age < 0 ? 0 : n[3] * Math.exp(-age / Math.max(.16, Math.min(.5, n[1]))) }); } return out;
  }

  // ---- her words. On the kerb: a line lies there as chalk, comes towards us and is sewn while she sings it ----
  const TALL = .80, long = (w) => W.at[w].long * TALL, gap = W.space * TALL * .9, sewn = her.map((l) => { let x = 0; const at = l.words.map((w) => { const a = x; x += long(w[2]) + gap - .05; return a; }); return { l, at, wide: x - gap }; }), onKerb = (a) => a > 5 && a < S0 - 1 || a > HOME - .5;
  const leg = (t) => { let i = 0; while (i < BACK.length - 2 && t >= BACK[i + 1][0]) i++; return t < HOME - .5 ? -1 : i; }; let laid = null;      // which way the line belongs to
  function hit(p, nd) { const half = Math.atan(Math.tan(p.lens * Math.PI / 360) * p.S.w / p.S.h), th = Math.max(.04, Math.min(3.10, p.turn * Math.PI / 180 - Math.atan(nd * Math.tan(half)))); return -(p.z - (p.x - KX) / Math.tan(th)); }      // how far along the kerb lies what is seen there
  function lay(S) {                                                                       // where every line lies on the kerb: in the middle of the picture while she sings it, and never over its neighbour
    const key = `${Math.round(S.w)} ${Math.round(S.h)}`; if (laid?.key === key) return laid; const L = sewn.filter((L) => onKerb(from(L.l))).map((L) => { const m = (from(L.l) + to(L.l)) / 2, q = shotCam(Math.max(m, from(L.l) + .01)); q.S = S; const view = Math.abs(hit(q, .7) - hit(q, -.8)); return { ...L, a: from(L.l), b: to(L.l), leg: leg(m), s: hit(q, q.dir > 0 ? -.05 : L.l.words.length < 2 ? .16 : -.07) - L.wide / 2, narrow: S.w / S.h < 1.1 || L.wide > view * .8 || leg(m) >= 0 }; });
    L.forEach((n, i) => { const p = L[i - 1]; if (!p || p.leg !== n.leg || n.a - p.b > 7) return; if (p.narrow || n.narrow || (n.s < p.s + p.wide + gap * 1.5 && p.s < n.s + n.wide + gap * 1.5)) { p.gone = n.a - .32; n.after = true; } });      // two that would lie on each other: the old one goes before the new one starts
    return laid = { key, L };
  }
  function kerb(t, q) {
    const A = world.words.a, { L } = lay(q.S); let i = 0; U.uTape.value = 0;
    L.forEach((l, k) => { if (t < l.a - 1.2 || t > l.b + (l.narrow ? 1.5 : 6) || l.leg !== leg(t) || t < HOME !== l.a < HOME - .5 || t > (l.gone ?? 1e9) + .2) return; const mids = l.l.words.map((w, j) => [(w[0] + w[1]) / 2, l.at[j] + long(w[2]) / 2]), s0 = l.narrow ? hit(q, q.dir > 0 ? 0 : q.S.w / q.S.h > 1.1 ? .38 : -.02) - along(mids, t) : l.s, show = sm(l.a - .5, l.a - .2, t) * (1 - sm(l.b + 1.3, l.b + 2.0, t)) * (1 - sm(l.gone ?? 1e9, (l.gone ?? 1e9) + .2, t)), chalk = l.after ? sm(l.a - .22, l.a - .02, t) : sm(l.a - 1.1, l.a - .3, t);
      l.l.words.forEach((w, j) => { if (i > 39) return; const p = W.at[w[2]]; A.iA.setXYZW(i, s0 + l.at[j], long(w[2]), ramp(w[0] - .03, Math.max(w[0] + .12, w[1] - .06), t), show); A.iB.setXYZW(i, p.u, p.v, p.w, p.h); A.iC.setXYZW(i, .7 * chalk * (1 - sm(l.gone ?? 1e9, (l.gone ?? 1e9) + .2, t)), TALL, .02, 0); i++; }); if (show > U.uTape.value) { U.uTape.value = show; U.uTapeAt.value = s0 + (l.narrow ? along(mids, t) : l.wide / 2); } });
    world.words.fill(i);
  }
  // as one strip across the picture. at = { x, y: its middle, wide: at most, tall, tilt, light, warm }
  function strip(l, t, at, before = .35, after = 1.2) {
    const a = from(l), b = to(l), show = at.full ? 1 : sm(a - before, a - before + .12, t) * (1 - sm(b + after - .15, b + after, t)); if (show <= 0) return; const { words, tape } = shots, Y = (y) => size.h - y; let rows = [l.words], h = at.tall; const len = (ws, h) => ws.reduce((s, w) => s + W.at[w[2]].long * h * .95, 0) + (ws.length - 1) * W.space * h * .85;
    if (len(l.words, h) + h > at.wide && l.words.length > 2) { let best = 1; for (let k = 1; k < l.words.length; k++) if (Math.max(len(l.words.slice(0, k), 1), len(l.words.slice(k), 1)) < Math.max(len(l.words.slice(0, best), 1), len(l.words.slice(best), 1))) best = k; rows = [l.words.slice(0, best), l.words.slice(best)]; } h = Math.min(h, ...rows.map((r) => at.wide / (len(r, 1) + 1)));
    const tilt = at.tilt ?? 0; words.m.material.uniforms.uTilt.value.set(at.x, Y(at.y), tilt, 0); tape.m.material.uniforms.uTilt.value.set(at.x, Y(at.y), tilt, 0);
    rows.forEach((r, j) => { const w = len(r, h), y = at.y + (j - (rows.length - 1) / 2) * h * 1.12, tw = at.full ? size.w * 1.3 : w + h * .9, x0 = at.x - w / 2; tape.put([at.x - tw / 2, Y(y) - h / 2, tw, h], [at.light, at.warm ?? 0, 0, 0], [tw, h, show, 0]); let x = x0; for (const v of r) { const p = W.at[v[2]], ww = p.long * h * .95; words.put([x, Y(y) - h * .53, ww, h * .95], [p.u, p.v, p.w, p.h], [ramp(v[0] - .03, Math.max(v[0] + .12, v[1] - .05), t), at.light * 1.3, 0, show]); x += ww + W.space * h * .85; } });
  }
  // his words, with a finger. box = where they fit; rows as many as it takes
  function finger(l, t, box, kind = 0, light = 1, after = 1.2) {
    const a = from(l), b = to(l), show = sm(a - .06, a, t) * (1 - sm(b + after - .5, b + after, t)); if (show <= 0) return; const ws = l.words, long = (w) => F.at[w[2]].long * .82, gap = .34; let best = null;
    for (let n = 1; n <= ws.length; n++) { const total = ws.reduce((s, w) => s + long(w), 0), rows = [[]]; let x = 0; for (const w of ws) { if (rows.at(-1).length && x + long(w) / 2 > total / n * rows.length && rows.length < n) rows.push([]); rows.at(-1).push(w); x += long(w); } const wide = Math.max(...rows.map((r) => r.reduce((s, w) => s + long(w), 0) + gap * (r.length - 1))), h = Math.min(box.w / wide, box.h / rows.length / .82); if (!best || h > best.h) best = { rows, h }; }
    const { rows, h } = best; rows.forEach((r, j) => { const w = r.reduce((s, q) => s + long(q), 0) + gap * (r.length - 1); let x = box.x + box.w / 2 - w * h / 2; const y = box.y + box.h / 2 + (j - (rows.length - 1) / 2) * h * .82; for (const v of r) { const p = F.at[v[2]]; shots.finger.put([x - h * .06, size.h - y - h / 2, p.long * h, h], [p.u, p.v, p.w, p.h], [ramp(v[0] - .02, Math.max(v[0] + .2, v[1]), t), show * light, kind, 0]); x += (long(v) + gap) * h; } });
  }

  // ---- a photograph over the window: the point [x, y] of it (0..1, from its upper left corner) lies in the middle of what is free ----
  function photo(m, t_, S, { at = [.5, .5], zoom = 1, lit = 1, warm = 0, rim = .7, lamp = [.5, .5, .5, 1], byLamp = 0, breath = 0, shake = [0, 0], a = 1, mode = 0, beat = [0, 0], low = null }, t) {
    const img = t_.image, A = (img.videoWidth || img.width) / (img.videoHeight || img.height), s = Math.max(size.h, size.w / A) * zoom, sx = size.w / (A * s), sy = size.h / s, keep = (v, k) => k >= 1 ? v : clamp(v, k / 2, 1 - k / 2), cx = keep(at[0] + (size.w / 2 - S.x - S.w / 2) / (A * s), sx), cy = low === null ? keep(at[1] + (size.h / 2 - S.y - S.h / 2) / s, sy) : at[1] + (size.h / 2 - S.y - S.h / 2) / s - low, u = m.material.uniforms;
    u.t.value = t_; u.uFit.value.set(cx, 1 - cy, sx, sy); u.uLit.value.set(lit, warm, rim, byLamp); u.uFrom.value.set(lamp[0], 1 - lamp[1], lamp[2], lamp[3]); u.uMove.value.set(breath, 0, ...shake); u.uA.value = a; u.uClock.value = t; u.uMode.value = mode; u.uBeat.value.set(...beat, 0, 0); m.visible = true; m.scale.set(size.w, size.h, 1);
    return ([x, y]) => [((x - cx) / sx + .5) * size.w, ((y - cy) / sy + .5) * size.h];           // where a point of the photograph lies in the window
  }
  function steamed(l, t, b, light) {                                                       // his breath on the glass in front of us: it mists over, he writes, it clears
    const a = sm(from(l) - .5, from(l) - .05, t) * (1 - sm(to(l) + .9, to(l) + 1.6, t)), p = shots.pane, u = p.material.uniforms; if (a <= 0) return; const k = .45; p.visible = true; p.position.set(b.x - b.w * k / 2, size.h - b.y - b.h * (1 + k / 2), 0); p.scale.set(b.w * (1 + k), b.h * (1 + k), 1); u.uSize.value.set(b.w * (1 + k), b.h * (1 + k)); u.uClock.value = t; u.uA.value = a; u.uFree.value = 1; u.uLight.value.setScalar(light); finger(l, t, { x: b.x + b.w * .12, y: b.y + b.h * .12, w: b.w * .76, h: b.h * .76 }, .3, a, 1.5);
  }
  const feetFilm = FEET ? await kit.film('feet.mp4', { loop: false }) : null; if (feetFilm) feetFilm.texture.colorSpace = THREE.NoColorSpace;
  const film = kit.film && FILM ? await kit.film('door.mp4', { loop: false }) : null; if (film) film.texture.colorSpace = THREE.NoColorSpace;
  const last = (part, t, fade) => N.hit(part, t, fade);

  function pictures(t, S) {                                                               // everything that is not the street
    const s = shots, put = photo, full = { x: S.x + S.w / 2, wide: Math.min(S.w * .92, S.h * 2.1) }, tall = Math.min(S.h * .15, 150 * S.h / 966 + 30), say = lineAt(her, t, .4, 1.3), dad = lineAt(his, t, .5, 1.6), step = N.last('running_steps', t);
    const shudder = step && step.t >= S0 ? Math.exp(-step.age / .09) * step.v : 0;
    if (t < S0) { if (say && t < 6) strip(say, t, { ...full, x: S.x + S.w * .5, y: S.y + S.h * .80, tall, light: .62, tilt: -.012 }, .3, 1.1); return; }
    if (t < SHOES) { const say = her.find((l) => from(l) > S0 - .5 && t < to(l) + .45 && from(l) < SHOES); if (say) strip(say, t, { ...full, y: S.y + S.h * .74 + shudder * 5, tall, full: true, tilt: .012 + Math.sin(t * 9) * .003 * shudder, light: .55 }, .3, 1.0); return; }
    if (t < SHUT) { put(s.A, shoesT, S, { at: [.51, .52], zoom: (S.w / S.h > 1.1 ? .90 : 1.0) + .04 * ramp(SHOES, SHUT, t), lit: 2.6 * sm(SHOES - .02, SHOES + .5, t), rim: .8, shake: [0, shudder * .004] }, t); if (say) strip(say, t, { ...full, y: S.y + S.h * .20, tall, light: .58, tilt: -.008 }); return; }
    if (t < DOOR) { const near = ramp(SHUT, DOOR, t); put(s.A, shutT, S, { at: [.47, .42], zoom: 1.06 + near * .14, lit: 1.7, rim: .8, shake: [0, shudder * .003] }, t); if (say) strip(say, t, { ...full, y: S.y + S.h * .82, tall, light: .62 }); return; }
    if (t < LIFT) {
      if (film) { const close = t >= HAIR && t < HAIR + 3 * BAR; film.follow(close ? 5.4 : t < HAIR ? t - DOOR : 5.4 + t - HAIR - 3 * BAR, now.playing && !close, now.rate); }
      const light = mix(.25, 1.9, sm(DOOR + .3, DROP + .06, t)) + .7 * Math.exp(-Math.max(0, t - DROP) / .25) * (t >= DROP ? 1 : 0), breath = Math.sin((t - DOOR) * 7.2) * .5 + .5, cut = Math.floor((t - HAIR) / BAR), wide = t < HAIR || cut > 2; let at = S.w / S.h > 1.1 ? [.52, .46] : [.43, .40], zoom = 1.10 - .05 * ramp(DOOR, HAIR, t), im = film?.here ? film.texture : manT;
      if (!wide) { im = [hairT, breathT, buttonsT][cut]; at = [[.52, .5], [.5, .40], [.5, .5]][cut]; zoom = (cut === 2 ? .82 : 1.12) - .06 * ((t - HAIR) / BAR - cut); if (cut === 2) at = [S.w / S.h > 1.1 ? .5 : .46, .465]; } const snare = last('real_drums/snare', t, .12), pos = put(s.A, im, S, { at, zoom: zoom + last('kick', t, .1) * .006, lit: light + snare * .10, rim: .75, breath: im === manT ? breath * .6 : 0 }, t);
      if (wide) { const a = pos([.655, .10]), b = pos([.975, .80]), x0 = Math.max(S.x + S.w * .5, a[0]), x1 = Math.min(S.x + S.w * .985, b[0]), y0 = Math.max(S.y + S.h * .05, a[1]), y1 = Math.min(S.y + S.h * .80, b[1]), pane = s.pane; if (S.w / S.h > 1.1) { pane.visible = true; pane.position.set(x0, size.h - y1, 0); pane.scale.set(x1 - x0, y1 - y0, 1); pane.material.uniforms.uSize.value.set(x1 - x0, y1 - y0); pane.material.uniforms.uClock.value = t; pane.material.uniforms.uA.value = 1; pane.material.uniforms.uFree.value = 0; pane.material.uniforms.uLight.value.setScalar(light * .5); }
        if (dad && t > from(dad) - .1) finger(dad, t, S.w / S.h > 1.1 ? { x: x0 + (x1 - x0) * .08, y: y0 + (y1 - y0) * .10, w: (x1 - x0) * .84, h: (y1 - y0) * .8 } : { x: S.x + S.w * .08, y: S.y + S.h * .50, w: S.w * .84, h: S.h * .3 }, S.w / S.h > 1.1 ? 0 : 1, 1, 1.6); }
      if (say) strip(say, t, { ...full, x: wide && S.w / S.h > 1.1 ? S.x + S.w * .36 : cut === 2 && t >= HAIR && S.w / S.h > 1.1 ? S.x + S.w * .77 : full.x, y: S.y + S.h * (cut === 2 && t >= HAIR ? (S.w / S.h > 1.1 ? .60 : .68) : S.w / S.h > 1.1 ? .86 : .80), tall, light: .66, warm: .4 }, .3, .9); return;
    }
    if (t < INSIDE) { const lift = sm(LIFT - .02, LIFT + .5, t); put(s.B, shoulderT, S, { at: [mix(.26, .5, lift), mix(.80, S.w / S.h > 1.1 ? .335 : .5, lift)], low: 0, zoom: mix(3.0, 1.02, lift), lit: .95 + last('real_drums/snare', t, .15) * .25, rim: .3, breath: .4 + .4 * Math.sin(t * 4.2) }, t); if (say) strip(say, t, { ...full, y: S.y + S.h * .84, tall, light: .70, warm: .5, tilt: -.02 }, .3, .8); if (dad) steamed(dad, t, S.w / S.h > 1.1 ? { x: S.x + S.w * .40, y: S.y + S.h * .05, w: S.w * .30, h: S.h * .40 } : { x: S.x + S.w * .30, y: S.y + S.h * .10, w: S.w * .68, h: S.h * .30 }, sm(LIFT + .2, LIFT + .5, t)); return; }
    if (t < HOME) { const h = N.last('heartbeat', t), beat = h ? h.v * Math.exp(-h.age / .13) : 0; put(s.A, herrT, S, { at: [.5, .5], zoom: 1.25 - .15 * ramp(INSIDE, HOME, t), lit: 1.1 * sm(INSIDE - .01, INSIDE + .5, t), rim: .9, lamp: [.5, .45, 0, 3.2], mode: 1, beat: [beat, last('piano', t, .5) * .5], shake: [Math.sin(t * .9) * .004, beat * .004 + Math.sin(t * 1.7) * .003] }, t);
      if (dad) finger(dad, t, { x: S.x + S.w * .12, y: S.y + S.h * .22, w: S.w * .76, h: S.h * .5 }, 1, .95 + beat * .3); if (say) strip(say, t, { ...full, y: S.y + S.h * .70, tall: tall * .9, light: .42 + beat * .2, warm: 1, tilt: -.03 }); return; }
    if (t >= WALK && t < WALKED) { const im = feetFilm?.here ? feetFilm.texture : feetT, h = N.last('kick', t); if (feetFilm) feetFilm.follow(t - WALK, now.playing, now.rate); put(s.A, im, S, { at: S.w / S.h > 1.1 ? [.5, .56] : [.555, .69], zoom: (S.w / S.h > 1.1 ? 1.0 : .52) + .03 * ramp(WALK, WALKED, t), lit: 1.7 + last('real_drums/snare', t, .12) * .2, rim: .5, shake: [0, h && h.age < .3 ? Math.exp(-h.age / .07) * .003 : 0] }, t); return; }
    if (t < HOOK) { if (dad) steamed(dad, t, S.w / S.h > 1.1 ? { x: S.x + S.w * .035, y: S.y + S.h * .13, w: S.w * .40, h: S.h * .50 } : { x: S.x + S.w * .02, y: S.y + S.h * .10, w: S.w * .96, h: S.h * .38 }, 1.1); return; }
    put(s.A, hookT, S, { at: [.497, .475], zoom: (S.w / S.h > 1.1 ? .78 : .74) + .03 * ramp(HOOK, END, t), lit: 1.9, warm: .1, rim: .55 }, t);
  }

  world.goal.renderOrder = 9; const before = kit.before(), SLIDE = [[0, 9.5], [.35, 3.4], [1.5, -1.0], [4.8, -1.0], [4.95, -1.9], [5.1, -1.9], [5.25, -2.8], [5.4, -2.8], [6.1, -9]];      // the slider of the zip: up with the zip, then a tug for each bell
  const old = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: { value: before.texture }, k: { value: 1 }, a: { value: new THREE.Vector2(1, 1) } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, .9999, 1.); }', fragmentShader: 'uniform sampler2D t; uniform float k; uniform vec2 a; varying vec2 v; void main() { gl_FragColor = vec4(texture2D(t, (v - .5) * a + .5).rgb, k); }', transparent: true, depthWrite: false, depthTest: false })); old.frustumCulled = false; old.renderOrder = -1; world.scene.add(old); before.texture.colorSpace = THREE.NoColorSpace;
  renderer.setClearColor(0x05070c, 1); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.autoClear = false;
  const inStreet = (t) => t < SHOES || t >= LIFT && t < INSIDE || t >= HOME && t < HOOK && !(t >= WALK && t < WALKED);

  let now = { playing: false, rate: 1 };
  function draw(f) {
    now = f;
    const t = clamp(f.t, 0, END - .001), S = f.safe ?? safe; for (const m of [shots.A, shots.B, shots.pane, shots.dark]) m.visible = false; renderer.clear();
    if (inStreet(t)) {
      const q = shotCam(t); q.S = S; aim(q, S); const early = t < 8; U.uZip.value.set(early ? -P + along(SLIDE, t) : 0, early && t < 6.6 ? 2.6 : 0, 1, early ? .8 * (1 - sm(5.5, 8, t)) : 0); if (early && t < .35) U.uZip.value.y = mix(16, 2.6, Math.sqrt(ramp(0, .35, t)));
      U.uBrass.value = last('hats_and_keys', t, .06); old.visible = early && t < 6.6 && f.enter < 1; const w = before.w / before.h, s = size.w / size.h; old.material.uniforms.a.value.set(s > w ? 1 : s / w, s > w ? w / s : 1); street(t, q); renderer.render(world.scene, cam);
    }
    shots.cam.right = size.w; shots.cam.top = size.h; shots.cam.updateProjectionMatrix(); shots.finger.m.material.uniforms.uClock.value = t; pictures(t, S);
    const end = Math.max(sm(END - 1.4, END - .1, t) * .42, t > INSIDE - .12 && t < INSIDE ? ramp(INSIDE - .12, INSIDE, t) : 0, t > HOME - .25 && t < HOME ? ramp(HOME - .25, HOME, t) * .9 : 0); if (end > 0) { shots.dark.visible = true; shots.dark.scale.set(size.w, size.h, 1); shots.dark.material.uniforms.uA.value = end; }
    shots.finger.done(); shots.words.done(); shots.tape.done(); renderer.render(shots.scene, shots.cam);
  }
  await kit.warm(renderer, world.scene, cam); await kit.warm(renderer, shots.scene, shots.cam);      // before the first picture: otherwise it waits for the shaders and stops the scene that is playing
  draw({ t: 20, enter: 1, safe }); await kit.warm(renderer, world.scene, cam); for (const m of [shots.A, shots.B, shots.pane, shots.dark]) m.visible = true; await kit.warm(renderer, shots.scene, shots.cam);
  return { draw, size() {}, end() {} };
}
