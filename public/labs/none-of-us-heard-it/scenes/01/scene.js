// Almost Home. A car far too loud for 2 a.m. wakes a tower block, and the lit windows write what it says. README.md explains the parts.
import { C, CW, ANCH, HOUSE_V, HOUSE_F, SKY_F, TOWER_F, STAIR_F, GROUND_F } from './house.js';
import { program, PAGES, GROUPS } from './words.js';
import { cameras, SKY } from './camera.js';
export const arrives = 'own';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, x) => a + (b - a) * x;
const HOME = [10, 11];                                                     // the window that never lights: the middle of the bar of the H in HOME
const YEL = [1, .60, .20], BLU = [.16, .42, 1];

export default async function scene({ kit, size, safe, song, signal }) {
  const N = await kit.notes(), said = await kit.json('said.json'), info = await kit.json('house.json');
  const { THREE, renderer } = await kit.three();
  const [tRooms, tWall, tHome, tSky] = await Promise.all(['rooms.webp', 'wall.webp', 'home.webp', 'sky.webp'].map((f) => info.files.includes(f) ? kit.texture(f) : null));
  const people = await kit.sheet('people'), before = kit.before(); people.texture.anisotropy = 2;
  const W = program(N, said), cam = cameras(N, W, size), T_ = (b, q = 1) => N.bars[b] + (q - 1) * (N.bars[b + 1] - N.bars[b]) / 4;
  const CUT1 = T_(52, 2), SLAM = T_(56, 3.5), LOUD = T_(65), HIS = T_(93), CUT2 = T_(100, 2), PARK = T_(101), LAST = T_(104, 2.5), HOLE = T_(24, 3);

  // ---- the flats: as many floors as the window needs, everything about them from one throw of the dice
  const MAXR = 80; let top = -5, rows = 25;
  const none = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); none.needsUpdate = true;
  const tex = (type, linear) => { const a = type === THREE.FloatType ? new Float32Array(C * MAXR * 4) : new Uint8Array(C * MAXR * 4), t = new THREE.DataTexture(a, C, MAXR, THREE.RGBAFormat, type); if (linear) { t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; } t.needsUpdate = true; return t; };
  const S = tex(THREE.UnsignedByteType), G = tex(THREE.UnsignedByteType, true), A = tex(THREE.FloatType), B = tex(THREE.FloatType);
  const at = people.at, sheetW = people.texture.userData.w > 1 ? people.texture.userData.w : info.people[0], sheetH = people.texture.userData.h > 1 ? people.texture.userData.h : info.people[1];
  const rect = (n) => { const q = at(n); return [q.x / sheetW, 1 - (q.y + q.h) / sheetH, q.w / sheetW, q.h / sheetH, q.h]; };
  const of = (tall) => (n) => { const p = rect(n); p[4] /= tall; return p; }, [TALL, HERS] = info.tall, cast = info.cast.map(([a, b]) => [of(TALL)(a), of(TALL)(b ?? a)]), her = info.her.map(of(HERS));
  const flat = []; { const rnd = kit.random(41); for (let r = -30; r < 80; r++) for (let c = 0; c < C; c++) flat.push({ c, r, wake: rnd(), a: rnd(), b: rnd(), d: rnd(), e: rnd(), who: Math.floor(rnd() * cast.length), x: rnd() < .5 ? .25 + .12 * rnd() : .63 + .12 * rnd(), tall: 1.08 + .16 * rnd(), room: Math.floor(rnd() * 24) }); }
  const F = (c, r) => flat[(r + 30) * C + c];
  // nobody has the same neighbour twice
  for (let r = -29; r < 80; r++) for (let c = 1; c < C; c++) { const f = F(c, r); let k = 0; while (k++ < 9 && (F(c - 1, r).who === f.who || F(c, r - 1).who === f.who || (c > 1 && F(c - 2, r).who === f.who))) f.who = (f.who + 1) % cast.length; k = 0; while (k++ < 20 && (F(c - 1, r).room === f.room || F(c, r - 1).room === f.room || F(c - 1, r - 1).room === f.room || (c > 1 && F(c - 2, r).room === f.room))) f.room = (f.room + 7) % 24; }

  // a pale room gets a coloured bulb for the party; the mean colour of every room, quiet and loud, is the light it throws on the wall
  const GELS = [[2.1, .45, .95], [.35, 1.5, 1.7], [2.1, .95, .18], [1.25, .55, 2.0], [.55, 1.75, .45], [2.1, .40, .25]], gel = [], meanLoud = []; { let n = 0; for (const m of info.mean) { const hi = Math.max(...m), pale = (hi - Math.min(...m)) / hi < .80, g = pale ? GELS[n++ % GELS.length] : [1.15, 1.15, 1.15], l = .3 * m[0] + .55 * m[1] + .15 * m[2]; gel.push(new THREE.Vector3(...g)); meanLoud.push(m.map((v, k) => (v * .7 + l * .3) * g[k])); } }

  // ---- the drawing
  const u = { uTime: { value: 0 }, uGrain: { value: 0 }, uExpo: { value: 1 }, uEye: { value: new THREE.Vector3() }, uAmb: { value: new THREE.Vector3() }, uTick: { value: new THREE.Vector3() }, uSweep: { value: [0, 1, 2].map(() => new THREE.Vector3(0, 1, 0)) }, uTv: { value: new THREE.Vector4(.5, .5, .6, .6) },
    uHomeCell: { value: new THREE.Vector2(...HOME) }, uHer: { value: new THREE.Vector2() }, uTop: { value: top }, uRows: { value: MAXR }, uKick: { value: 0 }, uShake: { value: 0 }, uCount: { value: 0 }, uPeople: { value: sheetW / sheetH }, uTvOn: { value: 0 }, uDoor: { value: 0 }, uFlat: { value: 1 }, uStep: { value: 0 }, uSway: { value: 0 }, uLoud: { value: 0 }, uGel: { value: gel },
    tRooms: { value: tRooms ?? none }, tWall: { value: tWall ?? none }, tPeople: { value: people.texture }, tHome: { value: tHome ?? none }, tBefore: { value: before.texture }, tS: { value: S }, tG: { value: G }, tA: { value: A }, tB: { value: B }, tSky: { value: tSky ?? none }, uHas: { value: tSky ? 1 : 0 }, uDawn: { value: 0 } };
  const mat = (f, own = {}) => { const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: HOUSE_V, fragmentShader: f, uniforms: { ...u, ...own }, side: THREE.DoubleSide }); return m; };
  const world = new THREE.Scene(), eye = new THREE.PerspectiveCamera(32, 1, .5, 4000), box = new THREE.PlaneGeometry(1, 1), kept = [box];
  const add = (m, order = 0) => { const q = new THREE.Mesh(box, m); q.renderOrder = order; q.frustumCulled = false; world.add(q); kept.push(m); return q; };
  const sky = add(mat(SKY_F), -9); sky.material.depthWrite = false; sky.position.set(0, 0, -230); sky.scale.set(2400, 1300, 1);
  // the far towers: the bell calls from one after the other, each nearer
  const mask = new Uint8Array(27 * 11 * 4); for (const [c, r] of PAGES.FAR) { const i = ((r + 2) * 27 + c + 2) * 4; mask[i] = mask[i + 3] = 255; }
  const tMask = new THREE.DataTexture(mask, 27, 11, THREE.RGBAFormat); Object.assign(tMask, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, needsUpdate: true }); kept.push(tMask, none, S, G, A, B);
  const TOWERS = [[-19.2, 16.3, .19], [17.7, 18.1, .28], [-10.0, 18.3, .39], [4.6, 18.9, .56]], TW = 25;      // where each stands in the shot over the roof (middle, top, how small it looks)
  const towers = TOWERS.map((_, i) => add(mat(TOWER_F, { tMask: { value: tMask }, uBox: { value: new THREE.Vector4() }, uOn: { value: 0 }, uHaze: { value: [.78, .62, .45, .22][i] }, uParty: { value: 0 }, uNear: { value: new THREE.Vector3(.006, .011, .022) } }), i - 8));
  const place = (D) => TOWERS.forEach(([px, py, k], i) => { const X = px / k, Y = SKY.y + (py - SKY.y) / k, w = TW * CW, low = -45 - 30 / k, h = Y - low; towers[i].material.uniforms.uBox.value.set(X - w / 2, low, 27, h); towers[i].position.set(X, low + h / 2, D - D / k); towers[i].scale.set(w, h, 1); });
  const house = add(mat(HOUSE_F), 5), ground = add(mat(GROUND_F), 4), stairM = mat(STAIR_F, { uBox: { value: new THREE.Vector4() }, uLift: { value: 0 }, uLiftOn: { value: 0 }, uClimb: { value: 0 } }), stair = add(stairM, 5);
  const half = C * CW / 2, SW = 2.1; ground.rotation.x = -Math.PI / 2;
  // the roof: a parapet and aerials that rattle
  const roofM = new THREE.MeshBasicMaterial({ color: 0x0a0e17 }), roof = new THREE.Group(); world.add(roof); kept.push(roofM); { const rnd = kit.random(5), put = (x, y, w, h, z = -.4) => { const q = new THREE.Mesh(box, roofM); q.position.set(x, y + h / 2, z); q.scale.set(w, h, 1); q.renderOrder = 4; roof.add(q); return q; }; put(-SW / 2, 0, C * CW + SW, .42, .01); put(-half - SW / 2, .3, SW + .4, 1.5, .01); for (let i = 0; i < 9; i++) { const x = -half + 2 + rnd() * (C * CW - 4), h = 1 + rnd() * 1.6; put(x, .3, .05, h); for (let k = 0; k < 3; k++) put(x, .3 + h * (.62 + k * .16), .75 - k * .16, .035); } put(9, .3, 3.2, .9); }

  const plinth = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: 0x0d121b })); plinth.renderOrder = 4; world.add(plinth); kept.push(plinth.material);
  function shape() {                                                          // more floors when the window is upright
    place(size.h / Math.min(safe.w / SKY.w, safe.h / SKY.h) / (2 * Math.tan(16 * Math.PI / 180)));
    const a = safe.w / safe.h, extra = Math.max(0, Math.round((46 / a - 27) / 2)); top = -5; rows = Math.min(MAXR - 4, 25 + 2 * extra + (extra ? 4 : 0));
    const y1 = ANCH - top, y0 = y1 - rows; house.position.set(0, (y0 + y1) / 2, 0); house.scale.set(C * CW, rows, 1); u.uTop.value = top;
    plinth.position.set(-SW / 2, y0 - .4, -.02); plinth.scale.set(C * CW + SW, .9, 1); ground.position.set(0, y0 - .7, 200); ground.scale.set(500, 400, 1); roof.position.y = y1; stair.position.set(-half - SW / 2, (y0 + y1) / 2 - .35, 0); stair.scale.set(SW, rows + .7, 1); stairM.uniforms.uBox.value.set(-half - SW, y0, SW, rows);
    S.image.data.fill(0); G.image.data.fill(0); A.image.data.fill(0); B.image.data.fill(0);
  }
  shape();

  // ---- one second
  const lookAt = new THREE.Vector3(), cur = {}, back = 1 - 2 ** -.5;
  function draw(f) {
    const t = f.t, beat = N.beat(t), bar = N.bar(t), scr = W.at(t), page = scr.page && PAGES[scr.page], hers = scr.src === 'voice' && !scr.hole && t > 95, loud = ss(SLAM - .02, SLAM + .05, t) * (1 - ss(CUT2, CUT2 + .3, t));
    const kick = N.hit('kick', t, .13), clap = N.hit('clap', t, .16), hat = N.last('hats', t), sub = N.last('sub', t), crash = N.hit('crash', t, .5), tick = N.last('blinker', t), claps = N.count('clap', t), lastClap = N.last('clap', t), wallN = N.last('wall', t);
    const subOn = sub ? sub.v * (sub.age < sub.d ? 1 : Math.exp(-(sub.age - sub.d) / .06)) : 0, bang = wallN ? wallN.v * Math.exp(-wallN.age / .30) : 0, choir = cl(N.now('choir', t).reduce((a, n) => a + n.v * Math.min(1, n.age * 2), 0) / 3);
    const powerCut = t > CUT1 && t < SLAM ? 1 : t > HOLE && t < T_(25) ? 1 : t > T_(92, 4.5) && t < HIS ? 1 : 0, dead = ss(0, .35, t - (t > CUT2 ? CUT2 : t > SLAM ? 1e9 : t > CUT1 ? CUT1 : 1e9));
    const cam_ = cam(t, f, cur), keys = cam_.keys, arriving = f.enter < 1 ? 1 : 0;

    // the camera: the wanted rectangle fills the free part of the window
    const sf = f.safe, tan = Math.tan(16 * Math.PI / 180), scx = sf.x + sf.w / 2, scy = sf.y + sf.h / 2; let dist = size.h / Math.min(sf.w / cam_.w, sf.h / cam_.h) / (2 * tan), mx = 0, my = 0;
    eye.aspect = size.w / size.h;
    for (let n = 0; n < 4; n++) {                                             // a slanted wall is narrower at one end: move until its four corners fit
      eye.near = dist * .03; eye.position.set(cam_.x + cam_.ex * dist, cam_.y + cam_.ey * dist, dist); eye.lookAt(lookAt.set(cam_.x, cam_.y, 0)); eye.updateMatrixWorld(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) { lookAt.set(cam_.x + (k & 1 ? .5 : -.5) * cam_.w, cam_.y + (k & 2 ? .5 : -.5) * cam_.h, 0).applyMatrix4(eye.matrixWorldInverse); const q = size.h / (2 * tan * -lookAt.z), a = lookAt.x * q, b = -lookAt.y * q; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
      mx = (x0 + x1) / 2; my = (y0 + y1) / 2; if (n < 3) dist *= Math.max((x1 - x0) / sf.w, (y1 - y0) / sf.h);
    }
    const pp = size.h / (2 * tan * dist), sh = (.05 * kick * loud + .10 * crash + .05 * bang * loud) * pp * .9;
    eye.setViewOffset(size.w, size.h, size.w / 2 + mx - scx + sh * Math.sin(t * 77), size.h / 2 + my - scy + sh * Math.sin(t * 91), size.w, size.h); eye.updateProjectionMatrix();

    // the flats
    const s = S.image.data, g = G.image.data, a = A.image.data, b = B.image.data, far = cl((40 - pp) / 40), party = loud * (scr.hole ? 1 : scr.page ? .62 : .85) * (t > SLAM && t < LOUD && !scr.hole && scr.page ? .0 : 1);
    const pump = keys ? .50 + .20 * bang : scr.fill ? .24 + .26 * bang + .10 * kick : .42 + .80 * bang + .22 * kick, sleepy = ss(PARK - 1, PARK + 4.2, t), hatFlick = hat ? .72 + .28 * Math.sin(N.count('hats', t) * 2.4) : .8, exitHome = ss(.22, .31, f.exit), leaving = 1 - ss(.08, .24, f.exit), tvOut = arriving ? f.enter : 2;
    const lv = scr.page ? W.levels(scr, t) : null, twoFeet = Math.floor(beat) & 1, hop = Math.abs(Math.sin(beat * Math.PI));
    const grow = cl((t - 2) / 74), awakeNow = .02 + .30 * grow;
    for (let r = top; r < top + rows; r++) for (let c = 0; c < C; c++) {
      const q = F(c, r), i = ((r - top) * C + c) * 4, isHome = c === HOME[0] && r === HOME[1], at_ = (r + 30) * C + c, inPage = page ? page.G[at_] : -1, near_ = page ? page.D[at_] : 0;
      let L = 0, T = 0, O = 0, tint = 1, up = 0, pose = 0, H = q.tall, wob = 0;
      // who is awake by himself
      const w = t < CUT1 + .4 ? cl((awakeNow - q.wake) * 60) * (1 - cl(near_)) * (1 - (t > CUT1 ? ss(0, .3, t - CUT1) : 0)) * (t > HOLE && t < T_(25) ? 0 : 1) : 0;
      if (w > 0) { L = w * (.20 + .14 * q.a) * (page ? .75 : 1.3); tint = .35; O = q.b > .4 ? 1 : .12; up = 1; if (q.d < .3) { T = L * 1.3 * hatFlick; L *= .15; } }
      // the loud half: everybody
      if (party > 0) { const go = 1 - sleepy; L = mix(L, party * pump * (.80 + .6 * q.a), go); tint = 0; O = 1; up = 1; pose = (twoFeet ^ (q.b > .5 ? 1 : 0)) & (t > LOUD || scr.hole ? 1 : 0); wob = hop * .07 * (.5 + q.d) * loud; if (scr.page && !scr.hole) L *= hers ? .95 - .90 * cl(near_ * 2.6) : 1.25 - .97 * cl(near_); else if (scr.fill) L *= 1.9 - 1.55 * cl(near_); }
      // the claps slam curtains
      if (q.e < .16 && (w > 0 || party > 0)) { const h = Math.floor(q.a * 97), n = claps; O = Math.min(O, lastClap ? mix(((n - 1) * 7 + h) % 5 < 2 ? .12 : 1, (n * 7 + h) % 5 < 2 ? .12 : 1, cl(lastClap.age / .07)) : 1); }
      // the word
      if (inPage >= 0) {
        const v = lv[inPage];
        if (scr.hole) { L = 0; T = v * 1.45 * (scr.fill ? 1 : 0); O = 1; up = T > .2 ? 1 : 0; }
        else { L = v * scr.col[0]; T = v * scr.col[1] * (hers ? 1.2 : 1); tint = 1; O = t < 14 ? 0 : mix(.0, 1, cl(q.b * 1.4 - .1)); up = v > .4 ? 1 : 0; if (loud) O = 1; }
        if (powerCut && !scr.page) L = T = 0;
      }
      // close up: every window is a note
      if (keys) { const k = cam.board[(c + cam_.kx) % 5 + 5 * ((r + cam_.ky) % 3)]; if (k) { const h = k.hit; if (k.blue) { T = Math.max(T, h * 1.25); if (!party) L *= .2; } else { L = Math.max(L * (party ? .6 : .35), h * 1.15); tint = party ? .0 : .55; } if (!party) { if (k.blue) T = Math.max(T, .16); else L = Math.max(L, .17); } O = 1; up = Math.max(up * (party ? 1 : 0), .35 + .65 * ss(.05, .35, h)); wob += h * .10; H = Math.max(H, 1.14); if (party) pose = h > .55 ? 1 : pose; } }
      // parked: one after the other goes back to bed
      if (t > CUT2) { const out = q.wake * 3.6 + PARK - .2; if (inPage < 0 && t < out && !scr.page) { L = .30 * (1 - ss(out - .15, out, t)) * ss(PARK - 1.2, PARK - .5, t) * (q.a > .35 ? 1 : 0); tint = .4; O = q.b > .5 ? .8 : .2; up = 1; pose = 0; } }
      // filaments glow on for a moment after the power has gone
      if (t > CUT1 && t < CUT1 + .5 && near_ >= 1) { L = Math.max(L, .5 * Math.exp(-(t - CUT1) / .09)); }
      let tv = 0; if (arriving) { const out = .27 + .185 * q.d; tv = 1 - ss(out, out + .01, tvOut); const hush = ss(.40, .50, tvOut); if (tvOut < .50) { L *= hush; T *= hush; O = Math.max(O, tv * (q.b > .25 ? 1 : .5)); up = tv ? (q.a > .45 ? 1 : 0) : up; } }
      if (leaving < 1 && !(inPage >= 0 && scr.src === 'last')) { L *= leaving; T *= leaving; }
      if (isHome) { L = T = 0; O = 1; up = 1; H = 1.0; }
      s[i] = cl(L / 2) * 255; s[i + 1] = cl(T / 2) * 255; s[i + 2] = O * 255; s[i + 3] = tint * 255;
      if (isHome) tv = u.uTvOn.value; const m = party > .1 ? meanLoud[q.room] : info.mean[q.room], e = isHome ? cur.door ?? 0 : 0; const lm = L * 1.15 * (1 - tint) * 1.6, lt = L * 1.15 * tint * (.70 - .25 * O); for (let k = 0; k < 3; k++) g[i + k] = Math.sqrt(cl((m[k] * lm + YEL[k] * lt + T * BLU[k] * .75 + tv * (.10 + .03 * k) + e * YEL[k] * .7) / 2)) * 255; g[i + 3] = q.room * 10 + 5;
      if (isHome) { const p = her[t > LAST - .06 || exitHome > .15 ? 2 : (t > T_(54, 3.6) && t < SLAM) || t < 1.4 ? 1 : 0] ?? her[0]; a[i] = p[0]; a[i + 1] = p[1]; a[i + 2] = arriving && f.enter < .06 ? 0 : p[2]; a[i + 3] = p[3]; b[i] = .30; b[i + 1] = .06 + (arriving ? .9 * (1 - ss(.07, .17, f.enter)) : 0); b[i + 2] = H * p[4]; b[i + 3] = 0; }
      else if (up > 0) { const p = cast[q.who][pose]; a[i] = p[0]; a[i + 1] = p[1]; a[i + 2] = p[2]; a[i + 3] = p[3]; b[i] = pose ? mix(q.x, .5, .35) : q.x - .02 * loud; b[i + 1] = (pose ? Math.max(.20, H * p[4] - 1.0) : .22) + (1 - up) * .95 - wob * (pose ? .4 : 1); b[i + 2] = H * p[4]; b[i + 3] = tv; } else { a[i + 2] = 0; b[i + 3] = tv; }
    }
    for (const x of [S, G, A, B]) x.needsUpdate = true;

    // the light outside
    const tk = tick && tick.i >= 0 ? Math.exp(-Math.max(0, tick.age - .10) / .07) * (tick.i % 2 ? .62 : 1) * (t > SLAM && t < PARK - .2 ? .25 : 1) : 0;
    u.uTick.value.set(1, .30, .03).multiplyScalar(tk * .85); const moon = mix(1, .55, loud) * (powerCut ? .80 : 1); u.uAmb.value.set(.030, .052, .100).multiplyScalar(moon);
    const lamp = N.last('lamps', t), lampN = N.next('lamps', t), sw = u.uSweep.value; for (let k = 0; k < 3; k++) sw[k].set(0, 1, 0); let k = 0; for (const n of [lamp, lampN]) if (n) { const dt = t - n.t, x = dt * 62 * (n.i % 2 ? 1 : 1); if (Math.abs(dt) < .7) sw[k++].set(x, 5 + 3 * n.v, n.v * .75 * (1 - ss(.35, .7, Math.abs(dt)))); }
    const engine = N.level('engine', t) * (t > PARK ? 1 : 0); if (t > PARK - 1.2 && k < 3) sw[k].set(mix(-60, -17, back ? ss(PARK - 1.2, PARK + .6, t) : 0), 9, .20 * ss(PARK - 1.2, PARK, t) * (1 - ss(T_(103, 3), T_(103, 4), t)) * (.9 + .1 * Math.sin(t * 91)));
    u.uKick.value = kick * (t > SLAM ? 1 : .7) * (t > PARK ? 0 : 1); u.uShake.value = cl(subOn * .55 * (t < CUT1 ? .7 : 1) + crash * .4) * (t > PARK ? .1 : 1); u.uCount.value = sub ? sub.i + Math.floor(t * 30) * .37 : 0; u.uGrain.value = Math.floor(t * 24) % 97; { const x = beat - Math.floor(beat), e = Math.min(1, x / .28); u.uLoud.value = loud * (1 - sleepy); u.uSway.value = (twoFeet ? 1 : -1) * (1 - 2 * (1 - e) ** 2) * .11 * loud * (1 - sleepy); } u.uFlat.value = far * .9; u.uExpo.value = 1 + .25 * crash;
    const phone = N.last('phone', t), door = Math.max(ss(LAST - .02, LAST + .5, t), exitHome); cur.door = door; u.uDoor.value = door; u.uStep.value = Math.max(.92 * (.45 * ss(LAST + 1.7, LAST + 2.4, t) + .55 * ss(LAST + 2.7, LAST + 3.4, t)), .92 * (.45 * ss(.36, .44, f.exit) + .55 * ss(.50, .58, f.exit))); u.uHer.value.set((t > T_(54, 3.6) && t < SLAM ? .7 : t < 1.5 ? .5 : .05) * (.7 + (phone ? .5 * Math.exp(-phone.age / .2) : 0)), 0);
    // far bell, lift, stairs
    const fb = said.filter((e) => e[2] === 'far' && e[0] <= t), n = fb.at(-1), hb = N.count('bell_far', t); towers.forEach((q, i) => { const h = T_(81 + i, i === 3 ? 3 : 2.5), z = T_(Math.min(85, 82 + i) , i === 3 ? 1 : 1); q.material.uniforms.uOn.value = t >= h && t < T_(85) ? mix(.55, 1.15, Math.exp(-(t - h) / .3)) * (i === 3 || t < T_(85) ? 1 : 0) : 0; q.material.uniforms.uParty.value = t >= h ? loud * .5 : 0; q.visible = t > T_(80, 3) && t < T_(85, 2); });
    const v = stairM.uniforms, five = N.last('bell', t), inFive = (bar >= 17 && bar < 21) || (bar >= 41 && bar < 45) || (bar >= 93 && bar < 97), st = bar >= 93 ? 93 : bar >= 41 ? 41 : 17; v.uLiftOn.value = inFive ? .55 + .6 * N.hit('bell', t, .2) : 0; v.uLift.value = inFive ? cl((t - T_(st)) / (T_(st + 4) - T_(st))) * (rows - 2) : 0;
    v.uClimb.value = t > PARK ? cl((t - PARK - .5) / (LAST - PARK - .7)) * (rows - (HOME[1] - top)) + (t > LAST ? 1 : 0) : exitHome * (rows - (HOME[1] - top) + 1);
    u.uTvOn.value = arriving ? 1 - ss(.485, .495, f.enter) : 0; if (arriving) { const z = cam.tv(f.enter, eye, sf, size); u.uTv.value.set(z.x, z.y, z.w, z.h); }
    u.uEye.value.copy(eye.position); u.uTime.value = t; roof.rotation.z = u.uShake.value * .0015 * Math.sin(t * 60);
    renderer.render(world, eye);
  }
  await kit.warm(renderer, world, eye);
  return { draw, size() { shape(); }, end() { for (const x of kept) x.dispose?.(); } };
}
