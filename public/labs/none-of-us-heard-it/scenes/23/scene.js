// Song 23, Say That Again. We sit in the narrow end of the recording horn and look out at the band; for the last chorus we are let out into the room. README.md says how it is put together.
import { PIECES } from './pieces.js';
import { composite, figureV, figureF, shadowV, shadowF, floorF, wallV, wallF, dustV, dustF, tickV, tickF, hornV, hornF, planeV } from './shaders.js';
export const arrives = 'own';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, ramp = (t, a, b) => ease((t - a) / (b - a));
const START = { intro: 0, A1: 24, A2: 88, B1: 144, B2: 192, mod: 240, C1: 248, C2: 312, A3: 376, A4: 440, A5: 504, A6: 568, tag: 624, end: 648 };
const EYE = .35, TAN = .475;                     // the eye sits this far behind the horn's mouth; tangent of the horn's half angle

export default async function scene({ root, kit, size, safe, song, signal }) {
  const N = await kit.notes(), X = await kit.json('extra.json'), which = await kit.json('figures.json');
  const at = (sec, beat = 0) => { const b = START[sec] + beat, i = Math.floor(b), B = N.beats; return i + 1 < B.length ? mix(B[i], B[i + 1], b - i) : B[B.length - 1] + (b - B.length + 1) * .3; };
  const { THREE, renderer } = await kit.three(); renderer.autoClear = false;
  const sheets = {}; for (const s of new Set(Object.values(which))) sheets[s] = await kit.sheet(s);
  const wall = {}; for (const w of ['wallfront', 'wallwin', 'wallback', 'parlour']) wall[w] = await kit.texture(w + '.webp').catch(() => null);

  // ------------------------------------------------------------ time: every value is worked out from the second alone
  // key(t, [[second, value], ...], how long a change takes): it holds a value and glides to the next one, arriving at its second
  const key = (t, K, tau = .5) => { let i = K.length - 1; while (i > 0 && t < K[i][0] - tau) i--; const a = K[Math.max(0, i - 1)][1], b = K[i][1], u = i ? ease((t - K[i][0] + tau) / tau) : 1; return Array.isArray(b) ? b.map((v, j) => mix(a[j], v, u)) : mix(a, b, u); };
  const pick = (t, K) => { let v = K[0][1]; for (const [a, b] of K) if (t >= a) v = b; return v; };
  const env = (p, t, up = .03, down = .09) => { const n = N.last(p, t); if (!n) return 0; const a = clamp(n.age / up); return n.age < n.d ? n.v * a : n.v * Math.exp(-(n.age - n.d) / down); };
  const glide = (p, t, f, tau = .08) => { const n = N.last(p, t); if (!n) return 0; const q = N.parts[p][n.i - 1]; return mix(q ? f(q[2]) : f(n.pitch), f(n.pitch), ease(n.age / tau)); };

  // what each man's fingers and arms do, from the note he plays
  const VALVES = [[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1]], OPEN = [58, 65, 70, 74, 77, 82, 86];
  const valves = (p) => VALVES[Math.max(0, Math.min(6, Math.round(OPEN.find((o) => o >= p - .5) - p)))];
  const PART = [46, 53, 58, 62, 65, 70];
  const place = (p) => clamp((PART.find((o) => o >= p - .01) ?? 70) - p, 0, 6);                                                                 // 0..6 = first to seventh position of the slide
  const bendAt = (who, n) => { const b = X[who][n.t.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')]; if (!b) return 0; const u = clamp(n.age / Math.max(.05, n.d)); for (let i = 1; i < b.length; i++) if (u <= b[i][0]) return mix(b[i - 1][1], b[i][1], (u - b[i - 1][0]) / Math.max(1e-6, b[i][0] - b[i - 1][0])); return b[b.length - 1][1]; };
  const slide = (t) => { const n = N.last('trombone', t), m = N.next('trombone', t); if (!n) return m ? place(m.pitch) : 1; const here = place(n.pitch + bendAt('trombone', n)), goes = m ? place(m.pitch) : here; return mix(here, goes, m ? ramp(t, Math.max(n.t + n.d * .92, m.t - .11), m.t) : 0); };
  const ups = new Set(X.banjo_up.map((x) => x.toFixed(2)));
  const strum = (t) => { const n = N.last('banjo', t), m = N.next('banjo', t), way = (q) => (ups.has(q.t.toFixed(2)) ? -1 : 1); let y = n ? way(n) * Math.min(1, n.age / .05) : -1; if (m) y = mix(y, -way(m), ramp(t, Math.max(n ? n.t + .07 : 0, m.t - .2), m.t - .03)); return y; };

  const HOLD = [at('B2', 9.6), at('B2', 16)], DOOR = [at('A4', 57), at('A5') - .02], SHUT = [at('A6', 53), at('tag') - .05], END = at('end'), LATER = END + .55;
  const WRONG = at('B1', 13), MOCK = at('B2', 4), PIANO = [at('A5', 48), at('A5', 56)], TURN = [at('A5', 56), at('A6')], SPLIT = at('A5', 60);
  const still = (t) => t > HOLD[0] && t < HOLD[1] + .15 ? 0 : 1;

  // ------------------------------------------------------------ who stands where. In the horn: x, y in metres off the middle, d = metres from the mouth of the horn, the same numbers the song was mixed with
  const who = {
    cornet: {
      pose: (t) => pick(t, [[0, 'cor1'], [at('intro', 4) + .02, 'cor2'], [at('intro', 7.4), 'cor1'], [at('intro', 11.5), 'cor3p'], [at('intro', 13.8), 'cor1'], [at('B1', 2), 'cor3p'], [at('B1', 10), 'cor1'], [at('B1', 34), 'cor3p'], [at('B1', 38), 'cor1'], [at('B2', 28), 'cor3p'], [at('B2', 34), 'cor1'], [at('C1') - .5, 'cor4'], [at('C2') - .5, 'cor1'],
        [at('A4', 36), 'cor3p'], [at('A4', 40), 'cor1'], [at('A4', 57.5), 'cor3p'], [at('A5') - .02, 'cor7'], [at('A5', 16.8), 'cor5'], [at('A5', 39.9), 'cor7'], [at('A5', 47.9), 'cor5'], [SPLIT, 'cor8'], [at('A6') - .05, 'cor8p'], [at('A6', 38.7), 'cor8'], [at('A6', 39.9), 'cor8p'], [SHUT[1] - .5, 'cor4'], [at('tag', 4), 'cor2'], [at('tag', 7.6), 'cor4'], [at('tag', 15.8), 'cor1']]),
      d: [[0, .85], [at('intro', 8), 1.25], [at('A1', 16), 1.1], [at('A1', 32), 1.25], [at('B1'), 1.4], [at('C1') - .3, .62], [at('C2') - .2, 1.35], [at('C2', 62), .25], [at('A3', 2), .25], [at('A4') - .6, .3], [at('A4', 1), 1.35], [at('A4', 16), 1.15], [at('A4', 32), 1.35], [at('A4', 56.8), .8], [at('A5'), 1.35], [at('tag') - 1, .62], [at('tag', 12), 1.35]],
      x: [[0, -.02], [at('intro', 14), -.02], [at('A1'), -.22], [at('A1', 16), -.12], [at('A1', 32), .24], [at('A1', 48), .55], [at('A1', 56), -.22], [at('A2', 16), -.10], [at('A2', 32), -.44], [at('A2', 51.8), -.72], [at('B1', 1), -.05], [at('B1', 12), -.42], [at('B1', 22), -.36], [HOLD[0], -.45], [HOLD[0] + 1.2, -1.15], [at('B2', 17.2), -1.15], [at('B2', 20), -.2], [at('B2', 43.4), -.2], [at('B2', 45), -1.15], [at('mod', 1), -.75], [at('C1') - .3, 0], [at('C2') - .2, -.42], [at('C2', 32), .36], [at('C2', 58), .36], [at('C2', 63.4), 1.5], [at('A4') - .8, 1.5], [at('A4', 1), -.12], [at('A4', 32), .24], [at('A4', 48), -.14], [at('A4', 57), -.02], [at('tag') - 1, 0], [at('tag', 13), .16]],
    },
    clarinet: {
      pose: (t) => pick(t, [[0, 'cla1'], [at('A1', 48), 'cla2'], [at('A1', 56), 'cla1'], [at('A2', 40), 'cla2'], [at('A2', 48), 'cla1'], [at('B2', 3), 'cla3'], [at('B2', 9), 'cla3'], [at('B2', 24), 'cla1'], [at('B2', 40), 'cla2'], [at('B2', 47), 'cla1'], [at('C2') - .3, 'cla2'], [at('C2', 16), 'cla1'], [at('C2', 32), 'cla2'], [at('A3') - .2, 'cla1'], [at('A3', 31), 'cla3'], [at('A3', 48), 'cla1'], [at('A4', 32), 'cla2'], [at('A4', 48), 'cla1'], [at('A5') - .02, 'cla5'], [at('A5', 19), 'cla6'], [at('A5', 40), 'cla5'], [at('A6', 18), 'cla6'], [at('A6', 34), 'cla5'], [SHUT[1] - .5, 'cla1']]),
      d: [[0, 1.6], [at('A1', 48) + .1, 1.1], [at('A1', 56), 1.6], [at('A2', 32), 1.45], [at('A2', 50), 1.6], [at('B2', 1.6), 1.05], [at('B2', 9), 1.5], [at('mod') + .2, .95], [at('C1'), 1.9], [at('C2') - .4, 1.2], [at('A3') - .2, 1.35], [at('A4'), 1.55], [at('tag'), 1.7]],
      x: [[0, 2.2], [at('intro', 11), 2.2], [at('intro', 14.5), .42], [at('A1', 32), -.58], [at('A1', 47.5), -.50], [at('A1', 49), .02], [at('A1', 57), .45], [at('A2', 32), .05], [at('A2', 48), .42], [at('A2', 52), .70], [at('B1', 1), .72], [at('B1', 20), .68], [at('B2', 2.5), .12], [at('B2', 11), .55], [HOLD[0] + 1.1, .95], [at('B2', 18), .45], [at('B2', 43.4), .45], [at('B2', 45), 1.05], [at('mod', 1), .1], [at('C1', 2), 1.6], [at('C1', 28), 1.6], [at('C1', 31), .62], [at('C2') - .3, .12], [at('C2', 32), -.26], [at('A3'), .52], [at('A3', 32), -.52], [at('A3', 48), -1.25], [at('A3', 56), -.55], [at('A4', 1), .44], [at('A4', 32), -.52], [at('A4', 48), .46], [at('A4', 56.5), .5], [at('A4', 58.5), .8], [SHUT[1] - .5, 2.2], [at('tag', 12), 2.2], [at('tag', 15.6), .62]],
    },
    trombone: {
      pose: (t) => pick(t, [[0, 'tbn1'], [WRONG - .02, 'tbn2'], [at('B2', 15.8), 'tbn1'], [at('A5') - .02, 'tbn5'], [at('A5', 43) - .03, 'tbn4'], [at('A6'), 'tbn5'], [at('A6', 24), 'tbn4'], [at('A6', 28), 'tbn5'], [at('A6', 38), 'tbn4'], [at('A6', 42), 'tbn5'], [SHUT[1] - .5, 'tbn1']]),
      d: [[0, 2.2], [at('A2', 16), 1.95], [at('A2', 32), 2.2], [at('B1', 11.5), 1.45], [at('B1', 21.6), 3.4], [at('B2', 18), 2.7], [at('C2') - .3, 1.75], [at('A3') - .5, 1.1], [at('A3', 48), .9], [at('A4') - .2, 2.], [at('tag'), 1.5]],
      x: [[0, -2.8], [at('intro', 13.5), -2.8], [at('intro', 15.6), -.62], [at('A1', 32), .86], [at('A1', 56), -.62], [at('A2', 16), .10], [at('A2', 32), .84], [at('A2', 50), -.75], [at('B1', 9.5), -.75], [at('B1', 12), .1], [at('B1', 20), .1], [at('B1', 23), .50], [HOLD[0], .50], [HOLD[0] + 1., -.12], [at('B2', 18), -.12], [at('B2', 21), -.8], [at('mod', 4), -1.9], [at('C2') - 1.4, -1.9], [at('C2') - .2, -.55], [at('C2', 32), -.86], [at('A3') - .4, -.06], [at('A3', 32), .20], [at('A3', 48), .0], [at('A4') - .2, -.72], [at('A4', 32), .84], [at('A4', 48), -.72], [at('A4', 56.5), -.72], [at('A4', 58.5), -1.1], [SHUT[1] - .5, -2.6], [at('tag', 11.4), -2.6], [at('tag', 13), -.52]],
    },
    banjo: {
      pose: () => 'ban1', d: [[0, .95], [at('A2', 51.6), .75], [at('B1', .6), .95], [at('C1') - .2, 1.5], [at('C2'), 1.], [at('A3'), 1.3], [at('A4'), .8]],
      x: [[0, 1.9], [at('intro', 12), 1.9], [at('intro', 15), .42], [at('A1', 32), -.52], [at('A1', 56), .42], [at('A2', 51.6), .0], [at('B1', .6), .44], [HOLD[0], .42], [HOLD[0] + 1.2, .9], [at('B2', 18), .44], [at('B2', 45), .9], [at('mod', 1), .5], [at('C1') - .1, .95], [at('C2'), .44], [at('C2', 32), -.54], [at('A3', 1), .44], [at('A3', 32), -.60], [at('A3', 48), -1.2], [at('A3', 56), .44], [at('A4', 32), -.52], [at('A4', 48), .42], [at('A4', 56.5), .4], [at('A4', 58), .9], [SHUT[1] - .5, 1.9], [at('tag', 13), 1.9], [at('tag', 15.8), .5]], y: [[0, 0], [at('A2', 51.4), .34], [at('B1', .5), 0]],
    },
    tuba: { pose: () => 'tub2', d: [[0, 2.8]], x: [[0, 2.8], [at('intro', 12.5), 2.8], [at('intro', 16), .82], [at('A1', 32), -.92], [at('A1', 56), .82], [at('A2', 32), -.90], [at('A2', 50), .82], [HOLD[0], .82], [HOLD[0] + 1.3, 1.5], [at('B2', 19), .82], [at('mod', 1), -.62], [at('C1', 1), 1.02], [at('C2'), .82], [at('C2', 32), .95], [at('A3'), .82], [at('A4', 32), -.92], [at('A4', 48), .82], [at('A4', 56.5), .8], [at('A4', 58.5), 1.3], [SHUT[1] - .5, 2.8], [at('tag', 13), 2.8], [at('tag', 15.9), .8]] },
    drummer: {
      pose: (t) => { const x = N.last('cymbal', t), b = N.last('blocks', t); if (x && x.age < .30) return 'dru3'; return b && b.age < .085 ? 'dru2' : 'dru5'; },
      d: [[0, 2.6], [at('B2', 44.6), 1.2], [at('mod', 1), 2.6]], x: [[0, .17], [at('intro', 20), .17], [at('A1', 32), -.14], [at('A1', 48), .17], [at('A2', 32), .04], [at('A2', 48), .17], [at('B1', 20), -1.0], [HOLD[0], -1.0], [HOLD[0] + 1.1, -1.7], [at('B2', 20), .1], [at('B2', 44.6), .04], [at('C1') - .2, -.1], [at('C1', 7), -.98], [at('C2') - .4, -.98], [at('C2', 1), -.13], [at('C2', 32), .06], [at('A3'), .06], [at('A4'), .19], [at('A4', 32), -.14], [at('A4', 48), .19]], y: [[0, -1.5], [at('intro', 13), -1.5], [at('intro', 16), .46], [at('B2', 43.4), .46], [at('B2', 44.6), 0], [at('mod', 1), .46], [at('C1'), .62], [at('C2') - .4, .62], [at('C2', 1), .46], [at('A4', 56), .46], [at('A5') - .5, 0], [SHUT[1] - .5, -1.5], [at('tag', 13), -1.5], [at('tag', 15.9), .46]],
    },
    piano: { pose: (t) => { const b = N.beat(t) - START.A5; return (b > 50.3 && b < 52) || (b > 54.4 && b < 56) || (b > 126.6 && b < 128) || (b > 102.6 && b < 104) ? 'pia2' : 'pia1'; } }, wife: { pose: (t) => (t > at('A6', 36) ? 'wif2' : 'wif1') },
  };
  // in the room: [x, d] with the camera's own right hand and depth; F = looking at the band's wall, B = turned round
  const FRONT = { trombone: [-1.62, 3.05], cornet: [-.55, 2.95], clarinet: [.62, 3.05], banjo: [1.75, 3.0], tuba: [1.75, 4.2], drummer: [.36, 4.25], piano: [-2.25, 4.45] };
  const BACK = { cornet: [-.62, 2.55], wife: [.72, 2.6], trombone: [-1.65, 3.2], clarinet: [1.80, 3.3], banjo: [2.42, 3.05], tuba: [-2.62, 3.9], drummer: [1.92, 4.5], piano: [4.4, 4.4] };

  // ------------------------------------------------------------ the pictures
  const view = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 2, .05, 40), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const tex = (t) => { if (t) { t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; } return t; };
  Object.values(sheets).forEach((s) => tex(s.texture)); Object.values(wall).forEach(tex);
  const body = new THREE.PlaneGeometry(1, 1, 1, 10); body.translate(0, .5, 0);
  const figures = {}, W = 9;
  for (const k of Object.keys(who)) {
    const u = { map: { value: null }, uRect: { value: new THREE.Vector4() }, uSize: { value: new THREE.Vector2(1, 1) }, uBend: { value: new THREE.Vector3() }, uW: { value: Array.from({ length: W }, () => new THREE.Vector4(0, 0, 1, 1)) }, uD: { value: Array.from({ length: W }, () => new THREE.Vector4()) }, uLit: { value: 1 }, uEye: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uSkin: { value: [new THREE.Vector2(), new THREE.Vector2()] }, uShut: { value: 0 }, uTilt: { value: 0 }, uSun: { value: 0 }, uKiss: { value: new THREE.Vector4(0, 0, 0, 0) }, uSlide: { value: new THREE.Vector4(0, 0, 1, 0) }, uHold: { value: new THREE.Vector4(0, 1, 1, 0) }, uLegs: { value: 0 }, uPad: { value: 0 }, uAsp: { value: 1 } };
    const m = new THREE.Mesh(body, new THREE.ShaderMaterial({ uniforms: u, vertexShader: figureV, fragmentShader: figureF, defines: { W }, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide })); m.frustumCulled = false; view.add(m);
    const s = new THREE.Mesh(body, new THREE.ShaderMaterial({ uniforms: { ...u, uFoot: { value: new THREE.Vector3() }, uTurn: { value: 1 } }, vertexShader: shadowV, fragmentShader: shadowF, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide })); s.frustumCulled = false; s.renderOrder = 5; view.add(s);
    figures[k] = { m, s, u };
  }
  const setPiece = (f, name) => { const s = sheets[which[name]], q = s.at(name), [TW, TH] = [s.texture.image?.width || 1, s.texture.image?.height || 1], P = PIECES[name], sz = s.size ?? null; f.u.map.value = s.texture; const J = SIZES[which[name]]; f.u.uRect.value.set(q.x / J[0], 1 - (q.y + q.h) / J[1], q.w / J[0], q.h / J[1]); f.u.uSize.value.set(P.h * q.w / q.h, P.h); f.u.uLegs.value = P.y ? .8 : 0; f.u.uAsp.value = q.h / q.w; f.u.uPad.value = P.slide ? .3 : 0; return P; };
  const SIZES = {}; for (const s of Object.keys(sheets)) SIZES[s] = (await kit.json(`media/${s}.json`)).size;

  // the room: a box, 7.2 m wide, 9 m deep, 3.6 m high, painted walls, a floor of boards in code
  const roomParts = [], box = (w, h, map, x, y, z, ry, tint) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: { map: { value: map }, uHas: { value: map ? 1 : 0 }, uTint: { value: new THREE.Color(...tint) } }, vertexShader: wallV, fragmentShader: wallF, depthTest: false, depthWrite: false })); m.position.set(x, y, z); m.rotation.y = ry; m.renderOrder = 1; view.add(m); roomParts.push(m); return m; };
  box(7.8, 3.7, wall.wallfront, 0, 1.85, -5.6, 0, [.80, .66, .46]); box(9.2, 3.7, null, -3.9, 1.85, -1.1, Math.PI / 2, [.42, .29, .165]); box(7.5, 3.7, wall.wallwin, -3.9, 1.85, -1.1, Math.PI / 2, [.42, .29, .165]); box(7.8, 3.7, wall.wallback, 0, 1.85, 3.5, Math.PI, [.16, .25, .2]); box(9.2, 3.7, null, 3.9, 1.85, -1.1, -Math.PI / 2, [.62, .48, .33]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 9.2), new THREE.ShaderMaterial({ vertexShader: planeV, fragmentShader: floorF, depthTest: false, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -1.1); floor.renderOrder = 2; view.add(floor);
  const lid = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 9.2), new THREE.ShaderMaterial({ uniforms: { map: { value: null }, uHas: { value: -1 }, uTint: { value: new THREE.Color(.55, .43, .3) } }, vertexShader: wallV, fragmentShader: wallF, depthTest: false, depthWrite: false })); lid.rotation.x = Math.PI / 2; lid.position.set(0, 3.7, -1.1); lid.renderOrder = 1; view.add(lid);
  // the horn as it looks from outside
  const horn = new THREE.Group(), hu = { uGo: { value: new THREE.Vector4(9, 9, 9, 9) } };
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(.42, .05, 2.6, 40, 1, true).rotateX(-Math.PI / 2).translate(0, 0, 1.3), new THREE.ShaderMaterial({ uniforms: hu, vertexShader: hornV, fragmentShader: hornF, side: THREE.DoubleSide, depthWrite: false, depthTest: false })); cone.renderOrder = 36.7;
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(.44, 48).rotateY(Math.PI), new THREE.ShaderMaterial({ uniforms: hu, vertexShader: planeV, fragmentShader: hornF.replace('/*MOUTH*/', '#define MOUTH'), side: THREE.DoubleSide, depthWrite: false, depthTest: false })); mouth.renderOrder = 36.8; const cord = new THREE.Mesh(new THREE.PlaneGeometry(.018, 2).rotateY(Math.PI).translate(0, 1.42, .3), new THREE.ShaderMaterial({ vertexShader: planeV, fragmentShader: 'varying vec2 vUv; void main() { gl_FragColor = vec4(.12, .08, .05, 1.); }', depthWrite: false, depthTest: false })); cord.renderOrder = 36.6; horn.add(cone, mouth, cord); horn.position.set(0, 1.62, .95); view.add(horn);
  const later = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 3.65), new THREE.ShaderMaterial({ uniforms: { map: { value: wall.parlour }, uHas: { value: wall.parlour ? 1 : 0 }, uTint: { value: new THREE.Color(.62, .72, .68) } }, vertexShader: wallV, fragmentShader: wallF, depthTest: false, depthWrite: false })); later.position.set(.14, .87, -3); later.renderOrder = 8; view.add(later);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShaderMaterial({ uniforms: { map: { value: null }, uHas: { value: -1 }, uTint: { value: new THREE.Color(.43, .59, .54) } }, vertexShader: wallV, fragmentShader: wallF, depthTest: false, depthWrite: false })); paper.position.set(0, 1.5, -3.1); paper.renderOrder = 7; view.add(paper);
  const girl = (() => { const f = { u: { ...Object.fromEntries(Object.entries(figures.wife.u).map(([k, v]) => [k, { value: Array.isArray(v.value) ? v.value.map((x) => x.clone()) : v.value?.clone ? v.value.clone() : v.value }])) } }; f.m = new THREE.Mesh(body, new THREE.ShaderMaterial({ uniforms: f.u, vertexShader: figureV, fragmentShader: figureF, defines: { W }, transparent: true, depthWrite: false, depthTest: false })); f.m.frustumCulled = false; f.m.renderOrder = 90; view.add(f.m); return f; })();

  // ------------------------------------------------------------ the last step: the horn round the picture, the wax over it
  const RINGS = 12, target = new THREE.WebGLRenderTarget(size.px, size.py, { depthBuffer: false, type: THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), last = new THREE.Scene(), old = kit.before();
  const cu = { tView: { value: target.texture }, tOld: { value: old.texture }, uRes: { value: new THREE.Vector2() }, uC: { value: new THREE.Vector2() }, uR: { value: 1 }, uWax: { value: 1 }, uTime: { value: 0 }, uRing: { value: Array.from({ length: RINGS }, () => new THREE.Vector4(9, 1, 0, 0)) }, uOld: { value: new THREE.Vector4(0, 1, 0, 0) }, uBell: { value: new THREE.Vector4(0, 0, 0, 0) }, uFlower: { value: 0 }, uDark: { value: 0 }, uShake: { value: 0 }, uPx: { value: 1 }, uLod: { value: 5 } };
  last.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: cu, vertexShader: planeV.replace('/*FLAT*/', '#define FLAT'), fragmentShader: composite, defines: { RINGS }, depthTest: false, depthWrite: false })));
  // specks: the real ticks of the wax; dust: five crumbs of rust for every knock on a wood block
  const rnd = kit.random(23), points = (n, fill, vs, fs, uniforms) => { const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3), b = new Float32Array(n * 4); for (let i = 0; i < n; i++) fill(i, a, b); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('seed', new THREE.BufferAttribute(b, 4)); const p = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader: fs, transparent: true, depthTest: false, depthWrite: false })); p.frustumCulled = false; p.renderOrder = 10; last.add(p); return p; };
  const ticks = points(X.ticks.length, (i, a, b) => { a[i * 3] = X.ticks[i][0]; a[i * 3 + 1] = X.ticks[i][1]; b.set([rnd(), rnd(), rnd(), rnd()], i * 4); }, tickV, tickF, cu);
  const knocks = N.parts.blocks, dust = points(knocks.length * 5, (i, a, b) => { const k = knocks[Math.floor(i / 5)]; a[i * 3] = k[0]; a[i * 3 + 1] = k[3]; b.set([rnd(), rnd(), rnd(), rnd()], i * 4); }, dustV, dustF, cu);

  // ------------------------------------------------------------ where we look from
  function camera(t, f) {
    const s = f.safe, u = ramp(t, DOOR[0], DOOR[1]) * (1 - ramp(t, SHUT[0], SHUT[1])), k = size.k, cx = (s.x + s.w / 2) * k, inR = ramp(t, DOOR[1] - .5, DOOR[1] + .1) * (1 - ramp(t, SHUT[1] - .55, SHUT[1] - .5)), cy = (s.y + s.h * mix(.5, mix(.40, .47, clamp((1.15 - s.w / s.h) / .5)), inR)) * k;
    const R0 = Math.min(s.h * .655, s.w * .60) * k, inHorn = R0 / TAN, inRoom = Math.min(s.h / .84, s.w / mix(1.12, .92, clamp((1.15 - s.w / s.h) / .5))) * k, focal = mix(inHorn, inRoom, inR);
    const n = .05; cam.projectionMatrix.makePerspective(-cx / focal * n, (size.px - cx) / focal * n, cy / focal * n, -(size.py - cy) / focal * n, n, 40); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const room = t > DOOR[1] - .3 && t < SHUT[1] - .5, beat = N.beat(t), bob = room ? .012 * Math.exp(-5 * (beat % 1)) : 0;
    let x = 0, y = 1.42, z = 0, yaw = 0, pitch = 0;
    if (t >= DOOR[0] && t < SHUT[1] - .5) {
      const b = ramp(t, PIANO[0] - .28, PIANO[0] + .32), c = ease(clamp((t - TURN[0] + .1) / (TURN[1] - TURN[0] - .15))), e = ramp(t, TURN[1], SHUT[0]), g = ramp(t, SHUT[0], SHUT[1] - .62);
      const q = clamp((t - DOOR[1]) / (PIANO[0] - DOOR[1])), a1 = q * q * (1.6 - .6 * q); x = mix(mix(-.10 * a1, -1.42, b), 0, c); z = mix(mix(-.85 * a1, -2.05, b), -1.95, c); y = mix(1.42, 1.3, b); yaw = mix(mix(.0, .46, b), Math.PI, c); z = mix(z, -1.62, e); y = mix(y, 1.62, g); z = mix(z, .8, g * g);
      yaw += .018 * Math.sin(t * .43) * (t < PIANO[0] ? 1 : 0);
      const look = room ? ramp(t, DOOR[1], DOOR[1] + 1) * (1 - g) : 0; yaw -= f.pointer[0] * .16 * look; pitch -= f.pointer[1] * .07 * look;
    }
    cam.position.set(x, y - bob, z); cam.rotation.set(pitch, yaw, 0, 'YXZ'); cam.updateMatrixWorld();
    return { u, R0, cx, cy, room };
  }

  // ------------------------------------------------------------ one figure at one second
  function figure(k, t, room) {
    const f = figures[k], w = who[k], name = w.pose(t), back = t > SPLIT, inRoom = t > DOOR[1] - .3 && t < SHUT[1] - .5;
    f.m.visible = f.s.visible = false;
    if (k === 'piano' ? !inRoom || t < DOOR[1] : k === 'wife' ? !inRoom || !back : false) return;
    if (t > LATER) return;
    const P = setPiece(f, name), part = { drummer: 'blocks', wife: null }[k] === undefined ? k : { drummer: 'blocks' }[k];
    let x, y, d;
    if (k === 'piano' || k === 'wife' || inRoom) {
      const F = FRONT[k], B = BACK[k], q = back ? B : F, step = back ? 0 : 1 - ease((t - DOOR[1] + .3) / .75), aside = k === 'trombone' && !back ? ramp(t, PIANO[0] - .3, PIANO[0] + .15) : 0;
      x = q[0] - aside * 2.0; d = q[1] + aside * .5; if (k === 'drummer' && !back) x += .7 * ramp(t, PIANO[0] - .2, PIANO[0] + .3); if (!back && w.d) { d = mix(d, key(t, w.d) + EYE, step); x = mix(x, key(t, w.x), step); } y = 0;
    } else { d = key(t, w.d, k === 'cornet' ? .7 : .55) + EYE; x = key(t, w.x, .6); y = w.y ? key(t, w.y, .4) : 0; if (k === 'cornet') d -= .13 * ramp(t, at('C1'), at('C1', 50)) * (1 - ramp(t, at('C2') - 1, at('C2') - .2)); }
    // the body: it gives in on the beat of the banjo, leans with the pitch, swells with the breath
    const alive = still(t) * (t < END ? 1 : 0), pulse = (inRoom ? Math.exp(-5.5 * (N.beat(t) % 1)) : N.hit('banjo', t, .13)) * alive, load = part ? env(part, t) : 0, high = part && k !== 'drummer' && k !== 'banjo' && k !== 'piano' ? glide(part, t, (p) => p) : 0, mid = { cornet: 72, clarinet: 78, trombone: 58, tuba: 41 }[k] ?? 0;
    const big = inRoom ? 2.1 : 1, lean = big * (mid ? clamp((high - mid) / 12, -1, 1) : 0) * { cornet: .035, clarinet: .05, trombone: .03, tuba: .015 }[k] || 0, sway = .012 * big * Math.sin(N.beat(t) * Math.PI / 2 + k.length) * alive;
    const back1 = (k !== 'trombone' ? 1 : 0) * Math.exp(-Math.max(0, t - WRONG) / .9) * (t > WRONG ? ease((t - WRONG) / .12) : 0);            // everybody shrinks back from the wrong note
    const squash = (-.022 * pulse + .02 * load) * (inRoom ? 1.5 : 1) - (k === 'trombone' ? .10 * ramp(t, WRONG + .5, WRONG + 1.6) * (1 - ramp(t, at('B2', 15), at('B2', 16))) : 0);
    f.u.uBend.value.set((lean + sway) * (P.flip ? -1 : 1) + back1 * .1 * Math.sign(x || 1), squash, 0);
    if (inRoom || k === 'piano' || k === 'wife') { if (back) f.m.position.set(-x - (P.dx ?? 0), y + (P.y ?? 0), -1.95 + d); else f.m.position.set(x + (P.dx ?? 0), y + (P.y ?? 0), -d); f.m.rotation.y = Math.atan2(cam.position.x - f.m.position.x, cam.position.z - f.m.position.z) * (k === 'piano' ? .5 : 1); } else { f.m.position.set(x + back1 * .12 * Math.sign(x || 1), y + (P.y ?? 0) + (P.up ?? 0), -d); f.m.rotation.y = 0; }
    f.u.uSize.value.multiplyScalar(1 + .012 * load); f.m.renderOrder = 60 - d * 8; f.m.visible = true;
    // light: in the horn whoever stands far away stands in the dark
    f.u.uLit.value = inRoom ? 1 : mix(1, .62, clamp((d - 1.4) / 2.4)) * (1 - .25 * ramp(t, at('C1') - .6, at('C1')) * (1 - ramp(t, at('C2') - .6, at('C2'))) * (k === 'cornet' ? 0 : 1.6)); f.u.uSun.value = inRoom ? 1 : 0;
    // small movements inside the picture: cheeks, valves, the strumming hand
    const uW = f.u.uW.value, uD = f.u.uD.value; let i = 0; const warp = (cx, cy, rx, ry, dx, dy, grow = 0) => { if (i < W) { uW[i].set(cx, cy, rx, ry); uD[i++].set(dx, dy, grow, 0); } };
    if (P.cheek) warp(...P.cheek, 0, 0, .22 * load); if (P.bell) warp(...P.bell, 0, 0, .10 * load);
    if (P.fingers) { const n = N.last('cornet', t), m = N.next('cornet', t), v = n ? valves(n.pitch) : [0, 0, 0], q = N.parts.cornet[(n?.i ?? 0) - 1], o = q ? valves(q[2]) : [0, 0, 0], e = n ? ease(n.age / .045) : 0; P.fingers.forEach(([a, b], j) => { const z = mix(o[j], v[j], e); warp(a, b, P.fr ?? .03, (P.fr ?? .03) * 1.5, P.fd[0] * z, P.fd[1] * z); }); }
    if (P.keys && k === 'clarinet') { const n = N.last('clarinet', t), q = n && N.parts.clarinet[n.i - 1], e = n ? ease(n.age / .05) : 0; P.keys.forEach(([a, b, dx, dy], j) => { const z = (x) => (x ? (Math.round(x) * [3, 5, 7, 11][j % 4] >> 1) & 1 : 0); const o = mix(z(q && q[2]), z(n && n.pitch), e); warp(a, b, .045, .028, dx * o, dy * o); }); }
    if (P.toe) { const F = 'feet/' + k, n = N.next(F, t), l = N.last(F, t), up = Math.max(n ? ramp(t, n.t - .2, n.t - .08) * (1 - ramp(t, n.t - .05, n.t)) : 0, 0); warp(...P.toe, 0, P.toeUp * up); }
    if (P.knee) warp(...P.knee, 0, .02 * (Math.exp(-5.5 * (N.beat(t) % 1)) - .3) * alive);
    if (P.brows) warp(...P.brows, 0, .010 * clamp((high - mid) / 8, -1, 1) + (k === 'cornet' && name === 'cor2' ? .008 * Math.sin(t * 5) : 0));
    { const c = 2.7 + k.length * .13, z = (t + k.length * .7) % c; blink(f.u, P, 1.25 * Math.exp(-(((z - 1) / .075) ** 2))); }
    f.u.uHold.value.w = 0; if (P.slide) { const [ax, ay, bx, by, hand, reach] = P.slide, A = f.u.uSize.value.x / f.u.uSize.value.y, L = Math.hypot((bx - ax) * A, by - ay); f.u.uSlide.value.set(ax, ay, (bx - ax) * A / L, (by - ay) / L); f.u.uHold.value.set(slide(t) / 6 * reach, hand, SIZES[which[name]][0] / SIZES[which[name]][1], P.thick ?? 1); }
    if (P.hand && k === 'banjo') { const y1 = strum(t); warp(...P.hand, P.go[0] * y1, P.go[1] * y1); } if (P.hands && k === 'piano') { const n = N.count('piano', t); P.hands.forEach((h, j) => warp(...h, 0, ((n + j) % 2 ? .012 : -.012))); }
    while (i < W) uD[i++].set(0, 0, 0, 0);
    f.u.uKiss.value.set(0, 0, 0, 0); if (k === 'cornet' && P.kiss && t > at('A3')) f.u.uKiss.value.set(...P.kiss);
    // his shadow on the boards
    f.s.visible = inRoom; if (inRoom) { f.s.material.uniforms.uFoot.value.copy(f.m.position); f.s.material.uniforms.uTurn.value = back ? -1 : 1; }
  }

  // ------------------------------------------------------------ the end, years later
  // both eyes shut: the lids come down, 1 is closed
  function blink(u, P, shut) { u.uShut.value = P.eyes ? Math.min(1, shut) : 0; if (!P.eyes) return; const [a, b] = P.eyes; P.eyes.forEach((e, i) => { u.uEye.value[i].set(e[0], e[1], e[2], e[3]); u.uSkin.value[i].set(e[4], e[5]); }); u.uTilt.value = (b[1] - a[1]) / (b[0] - a[0]); }
  function later1(t) {
    const on = t > LATER; later.visible = paper.visible = on; girl.m.visible = on && t > LATER + .35; if (!girl.m.visible) return;
    const a = at('end') + 1.0, name = pick(t, [[0, 'gir1'], [a + 1.35, 'gir2'], [a + 2.75, 'gir3']]), P = setPiece(girl, name), up = ease((t - a) / .55), hop = Math.exp(-Math.abs(t - a - 1.35) / .1) + Math.exp(-Math.abs(t - a - 2.75) / .1);
    girl.m.position.set(mix(.75, P.x ?? 0, up), (P.y ?? .9) - (1 - up) * .5 - .02 * hop, -mix(1.3, 1.0, ease((t - a) / 4))); girl.u.uBend.value.set(.02 * Math.sin(t * 2), .012 * Math.sin(t * 3.1), 0); girl.u.uLit.value = 1; for (const q of girl.u.uD.value) q.set(0, 0, 0, 0); blink(girl.u, P, 1.25 * Math.exp(-(((t - a - (name === 'gir1' ? .85 : name === 'gir2' ? 2.1 : 3.75)) / .075) ** 2)));
  }

  // every note sends a ring of light down the horn toward us
  const SENDS = [['tuba', .17, .75, 1.5], ['cornet', .05, .8, 1], ['clarinet', .035, .55, 1], ['trombone', .08, .7, 1], ['banjo', .02, .42, 1], ['blocks', .014, .5, 1], ['cymbal', .06, .7, 1]];
  function rings(t) { let i = 0; const R = cu.uRing.value; for (const [p, w, s] of SENDS) { const n = N.last(p, t); if (!n) continue; const m = figures[{ blocks: 'drummer', cymbal: 'drummer' }[p] ?? p].m.position, way = p === 'tuba' ? 9 : Math.atan2(m.y + .75 - 1.42 + (p === 'tuba' ? 1 : 0), m.x); for (const q of p === 'banjo' || p === 'blocks' ? [n] : [n, N.parts[p][n.i - 1] && { t: N.parts[p][n.i - 1][0], v: N.parts[p][n.i - 1][3] }]) { if (!q || i >= RINGS) continue; const age = t - q.t; R[i++].set(age * 2.1, w, age < .55 ? s * q.v * (1 - age / .55) : 0, way); } } while (i < RINGS) R[i++].set(9, .1, 0, 0); }

  const materials = [cu]; tex(null);
  await kit.warm(renderer, view, cam, target); await kit.warm(renderer, last, flat);

  return {
    draw(f) {
      const t = f.t, C = camera(t, f), { u, R0, cx, cy } = C, far = Math.hypot(Math.max(cx, size.px - cx), Math.max(cy, size.py - cy)) * 1.06, e = f.enter;
      for (const k of Object.keys(who)) figure(k, t); later1(t);
      const roomy = t > DOOR[0] && t < SHUT[1]; horn.visible = t > SPLIT && t < SHUT[1] - .5; for (const m of roomParts) m.visible = t < LATER; floor.visible = t < LATER; lid.visible = t < LATER;
      // how wide the horn is open: R0 = we sit in it, far = its rim has gone past us
      let R = R0; if (t > DOOR[0] && t < SHUT[1]) { const o = clamp((t - DOOR[0]) / (DOOR[1] - DOOR[0])), a = R0 * (1 + .10 * ease(o / .8)); R = mix(a, far, clamp((o - .72) / .28) ** 2.4); if (t > SHUT[1] - .5) R = R0 * ramp(t, SHUT[1] - .42, SHUT[1] - .02); }
      if (t > END) R = R0 * (1 - .0 * (t - END));
      let oldOn = 0, shrink = 1, wax = 1 - ramp(t, DOOR[1] - .55, DOOR[1] + .25) * (1 - ramp(t, SHUT[1] - .55, SHUT[1] - .45)); if (t > LATER) wax = 0;
      let bell = [0, 0, 0]; if (e < 1) {                                                                                  // the arrival: the old picture goes away from us down the horn, a cornet's bell is put over it like a lid, and lowered
        const a = ease(e / .32), rr = mix(far, R0 * .30, a), back = ease((e - .38) / .17); if (e < .385) { oldOn = 1; R = rr; shrink = rr / far; wax = ease(e / .28) * .85; } else R = Math.min(R, mix(R0 * .30, R, back));
        const lid = ease((e - .29) / .09), off = ease((e - .645) / .10), size1 = mix(R0 * .42, R0 * 1.16, back); if (e > .29 && e < .75) bell = [mix(R0 * 1.3, 0, lid) + off * R0 * .25, mix(-R0 * 1.1, 0, lid) - off * R0 * 2.5, size1];
      }
      const px = size.k; cu.uRes.value.set(size.px, size.py); cu.uC.value.set(cx, size.py - cy); cu.uR.value = R; cu.uWax.value = wax; cu.uTime.value = t; cu.uOld.value.set(oldOn, shrink, 0, 0); cu.uBell.value.set(bell[0], bell[1], Math.max(1e-3, bell[2]), bell[2] ? 1 : 0); cu.uPx.value = px; cu.uLod.value = Math.max(0, Math.log2(R0 / 14));
      hu.uGo.value.set(...['cornet', 'clarinet', 'trombone', 'tuba'].map((p) => N.last(p, t)?.age ?? 9)); cu.uOld.value.z = (e - .5) * 2.2; cu.uShake.value = N.hit('tuba', t, .12) * (t < END ? 1 : 0); cu.uFlower.value = ramp(t, END + .25, LATER + .1); cu.uDark.value = Math.max(ramp(t, END + .1, LATER) * (1 - ramp(t, LATER, LATER + .5)), t > song.duration - .42 ? 0 : 0, roomy && t > SHUT[1] - .62 && t < SHUT[1] - .4 ? 1 : 0);
      rings(t); ticks.visible = wax > .5; dust.visible = R < far * .98 && t < END;
      renderer.setRenderTarget(target); if (R < far * .9) { target.scissorTest = true; const q = Math.ceil(R * 1.02); target.scissor.set(Math.max(0, cx - q), Math.max(0, size.py - cy - q), Math.min(size.px, 2 * q), Math.min(size.py, 2 * q)); } else target.scissorTest = false;
      renderer.setClearColor(0x0d0805, 1); renderer.clear(); if (!oldOn) renderer.render(view, cam); renderer.setRenderTarget(null); renderer.render(last, flat);
    },
    size() { target.setSize(size.px, size.py); },
    end() { target.dispose(); body.dispose(); },
  };
}
