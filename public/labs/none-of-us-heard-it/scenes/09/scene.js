// TÔ CHEGANDO: a dark kitchen, a giant on his way, and he is a child coming home.
// Everything is placed in "stage" pixels: 2400 wide, y downwards, the window most people have at its own size. What is where: LAYOUT. What happens when: the functions of t below it.
export const arrives = 'own';
const D0 = 2282, CX = 1200, CY = 569, FOV = 28;                 // the camera stands D0 away from the back wall; things in front of or behind the wall are scaled so that they fit from there
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, out3 = (x) => 1 - (1 - clamp(x)) ** 3;
const ON = 93.745, OFF = 157.351;                               // the two clicks of the switch
const P = (x, y) => [-60 + x * 1.5144, -100 + y * 1.5144];     // from the room's picture (1664 x 928) to the stage
const box = (a, b, c, d) => { const [x, y] = P(a, b), [u, v] = P(c, d); return { x, y, w: u - x, h: v - y }; };
const LAYOUT = {
  room: box(0, 0, 1664, 928), window: box(497, 204, 1182, 524), panes: [box(498, 205, 652, 524), box(663, 205, 1030, 524), box(1040, 205, 1181, 524)],
  fridge: { x: 24, y: 196, w: 646, h: 1150 }, penguin: { y: 204, h: 152 }, shelf: { x: 735, y: 58, w: 970, h: 58 }, table: { x: 560, y: 752, w: 1400, h: 440, z: 420 },
  lamp: { x: 1222, y: 236, h: 160 }, cupboard: box(1216, 208, 1360, 402), pans: [[1800, 556], [1905, 556], [2010, 556]], door: [P(1437, 145), P(1572, 97), P(1566, 868), P(1437, 782)], dog: { x: 2030, y: 975 },
};
const SHOTS = {                                                 // [from second, x, y, width, height, seconds the camera takes]: what must lie in the free part of the window
  wide: [[0, 640, 300, 1500, 670, 0], [5, 20, 30, 2360, 940, 8], [27.2, 640, 190, 1560, 640, 5], [33.2, 20, 30, 2360, 940, 1.2], [38.6, 20, 40, 1850, 760, 5], [44.6, 40, 60, 2320, 900, 2.5], [49.6, 20, 30, 2360, 940, 1], [61.8, 20, 60, 2120, 880, 4], [66.4, 20, 30, 2360, 940, 1], [71, 20, 60, 2100, 880, 5], [77.6, 520, 580, 1180, 440, 5, 450], [88.5, 560, 590, 1080, 415, 4, 450], [94.08, 20, 30, 2360, 940, .22], [109, 30, 34, 2336, 932, 8], [121.7, 380, 380, 1420, 620, .7, 380], [124.3, 26, 34, 2340, 932, .5], [138.4, 20, 30, 2360, 940, .6], [150.6, 40, 60, 2340, 900, 4]],
  mid: [[0, 700, 330, 1040, 640, 0], [5, 20, 30, 2050, 940, 7], [77.6, 600, 575, 800, 440, 5, 450], [94.08, 20, 30, 2050, 940, .22], [121.7, 560, 400, 960, 600, .7, 400], [124.3, 20, 30, 2050, 940, .5], [150.2, 20, 30, 2340, 940, 3]],
  tall: [[0, 760, 330, 900, 640, 0], [12.6, 20, 170, 660, 800, 1.2], [18, 700, 60, 1060, 900, 1.5], [24, 20, 170, 660, 800, .8], [28.6, 760, 300, 900, 660, 1.2], [35, 20, 170, 660, 800, .8], [39.5, 760, 60, 1060, 900, 1.5], [46.2, 20, 170, 660, 800, .8], [49.7, 760, 330, 1100, 640, .6], [55, 700, 60, 1060, 900, .8], [71.2, 20, 170, 660, 800, .8], [77.4, 760, 330, 900, 640, 1.2], [78.6, 590, 575, 440, 440, 3.6, 450],
    [94.08, 20, 170, 660, 800, .25], [99.7, 700, 60, 1060, 900, .8], [101.9, 20, 170, 660, 800, .5], [105.15, 20, 60, 1160, 900, .7], [110.8, 700, 60, 1060, 900, .7], [113, 20, 60, 1160, 900, .5], [118.1, 700, 60, 1060, 900, .4], [118.85, 20, 60, 1160, 900, .35], [121.75, 590, 575, 440, 440, .5, 450], [124.2, 20, 60, 1160, 900, .5], [126.3, 700, 60, 1060, 900, .5], [127.3, 20, 60, 1160, 900, .4], [128.5, 700, 60, 1060, 900, .5], [129.75, 20, 60, 1160, 900, .4], [132.6, 700, 60, 1060, 900, .7], [135.2, 20, 60, 1160, 900, .5], [139.7, 700, 60, 1060, 900, .4], [140.85, 20, 60, 1160, 900, .4], [143.8, 700, 60, 1060, 900, .6], [146.45, 20, 60, 1160, 900, .5], [150.4, 700, 60, 1060, 900, 1.2], [153.6, 1680, 100, 740, 880, .9], [154.98, 20, 170, 660, 800, .22], [156.2, 1680, 100, 740, 880, .5]],
};
const SYL = [4, 4, 4, 6, 4, 3, 1, 4, 6, 1, 4, 6, 1, 4, 6, 1, 4, 6, 1, 4, 6];     // how the giant's notes fall into phrases

export default async function scene({ root, kit, size, safe, song, signal }) {
  const { THREE, renderer } = await kit.three(), N = await kit.notes(), LEAN = await kit.json('media/leans.json');
  const [room, dark, street, fridgeT, tableT, props, giant, small1, laid] = await Promise.all([kit.texture('room.webp'), kit.texture('room-dark.webp'), kit.texture('street.webp'), kit.texture('fridge.webp'), kit.texture('table.webp'), kit.sheet('props'), kit.sheet('giant'), kit.sheet('child'), kit.sheet('laid'),
    kit.font('Magnet', 'fredoka.woff2'), kit.font('Pencil', 'caveat.woff2'), kit.font('Screen', 'roboto.woff2')]);
  for (const t of [room, dark]) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.needsUpdate = true; }
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 50, 9000), rnd = kit.random(9), before = kit.before();
  const V2 = (x, y) => new THREE.Vector2(x, y), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const G = { uLamp: { value: V2(0, 0) }, uWarm: { value: 0 }, uCold: { value: 1 }, uPhone: { value: V3(0, 0, 0) }, uEyes: { value: 1 }, uTime: { value: 0 } };
  // ---------------------------------------------------------------- how things are lit: a cold street lamp through the window, the warm lamp over the table, the screen of the phone
  const VERT = `varying vec2 vUv; varying vec2 vP; varying vec2 vEdge; attribute vec2 corner; uniform float uK; void main(){ vUv = uv; vEdge = corner; vec4 w = modelMatrix * vec4(position, 1.); vP = vec2(${CX}., -${CY}.) + (w.xy - vec2(${CX}., -${CY}.)) / uK; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const LIGHT = `uniform vec2 uLamp; uniform float uWarm, uCold, uEyes; uniform vec3 uPhone;
    float pool(vec2 p, vec2 l){ vec2 d = (p - l) * vec2(1., .95); return 1. / (1. + dot(d, d) / 230000.); }
    vec3 lit(vec3 a, vec2 p){ float g = dot(a, vec3(.3, .55, .15)); vec3 c = mix(vec3(g), a, .42) * vec3(.20, .31, .56) * uCold;
      float f = pool(p, uLamp), under = mix(.30, 1., smoothstep(90., -50., p.y - uLamp.y)); c += a * vec3(1., .80, .54) * uWarm * (.10 + 1.25 * f * under);
      vec2 d = p - uPhone.xy; c += a * vec3(.62, .82, 1.) * uPhone.z / (1. + dot(d, d) / 26000.); return c; }`;
  const mat = (frag, u = {}, more = {}) => new THREE.ShaderMaterial({ uniforms: { ...G, uK: { value: 1 }, ...u }, vertexShader: VERT, fragmentShader: `varying vec2 vUv; varying vec2 vP; ${LIGHT} ${frag}`.replaceAll('vE', 'vEdge').replace('varying vec2 vP;', 'varying vec2 vP; varying vec2 vEdge;'), transparent: true, depthTest: false, depthWrite: false, ...more });
  const SPRITE = `uniform sampler2D map; uniform vec4 uTint; uniform float uGlow, uFlat; void main(){ vec4 t = texture2D(map, vUv); if (t.a < .01) discard; vec3 a = t.rgb * uTint.rgb; gl_FragColor = vec4(mix(lit(a, vP), a, uFlat) * uEyes + a * uGlow, t.a * uTint.a); \n#include <colorspace_fragment>\n }`;
  let order = 0; const all = [];
  /** a flat thing. ax, ay: where its origin lies in it (0..1, y down). uv = [u0, v0, u1, v1] with v upwards */
  function quad(material, w, h, { ax = .5, ay = 1, z = 0, uv = null, parent = S, at = order++ } = {}) {
    const g = new THREE.PlaneGeometry(1, 1); g.setAttribute('corner', g.attributes.uv.clone()); g.translate(.5 - ax, ay - .5, 0); if (uv) { const a = g.attributes.uv; for (let i = 0; i < 4; i++) a.setXY(i, mix(uv[0], uv[2], a.getX(i)), mix(uv[1], uv[3], a.getY(i))); }
    const m = new THREE.Mesh(g, material), k = (D0 - z) / D0; material.uniforms.uK && (material.uniforms.uK.value = k); m.renderOrder = at; m.frustumCulled = false; parent.add(m);
    m.userData = { w, h, k, z }; m.put = (x, y, sx = 1, sy = sx, rot = 0) => { m.position.set(CX + (x - CX) * k, -CY + (CY - y) * k, z); m.scale.set(w * k * sx, h * k * sy, 1); m.rotation.z = rot; return m; }; all.push(m); return m;
  }
  const tex = (t) => ({ map: { value: t }, uTint: { value: new THREE.Vector4(1, 1, 1, 1) }, uGlow: { value: 0 }, uFlat: { value: 0 } });
  function thing(sheet, name, tall, o = {}) { const a = sheet.at(name), [W, H] = [sheet.texture.image.width, sheet.texture.image.height], uv = [a.x / W, 1 - (a.y + a.h) / H, (a.x + a.w) / W, 1 - a.y / H]; return quad(mat(SPRITE, tex(sheet.texture)), tall * a.w / a.h, tall, { ...o, uv }); }
  const plain = (r, g, b, a = 1) => mat(`uniform vec4 uC; void main(){ gl_FragColor = vec4(lit(uC.rgb, vP) * uEyes, uC.a); \n#include <colorspace_fragment>\n }`, { uC: { value: new THREE.Vector4(r, g, b, a) } });
  const blob = (r, g, b, a = 1, add = false) => mat(`uniform vec4 uC; void main(){ vec2 d = (vUv - .5) * 2.; float k = max(0., 1. - dot(d, d)); gl_FragColor = vec4(uC.rgb * uEyes, uC.a * k * k); \n#include <colorspace_fragment>\n }`, { uC: { value: new THREE.Vector4(r, g, b, a) } }, add ? { blending: THREE.AdditiveBlending } : {});

  // ---------------------------------------------------------------- outside
  const L = LAYOUT, WIN = L.window, wc = [WIN.x + WIN.w / 2, WIN.y + WIN.h / 2], outside = new THREE.Group(); S.add(outside);
  const streetM = quad(mat(`uniform sampler2D map; uniform float uDim, uWake; void main(){ vec3 a = texture2D(map, vUv).rgb; float g = max(a.r, max(a.g, a.b)); gl_FragColor = vec4(a * mix(uDim, 1., .15) * uEyes, 1.); \n#include <colorspace_fragment>\n }`, { map: { value: street }, uDim: { value: 1 }, uWake: { value: 0 } }), WIN.w * 1.34, WIN.w * 1.34 * .601, { ay: .5, z: -1500, parent: outside });
  const LAMP2 = { x: .401, y: .232 };                           // where the street lamp's bulb is in the street picture
  const wake = Array.from({ length: 26 }, () => ({ x: rnd(), y: .28 + .55 * rnd(), s: 7 + 8 * rnd(), m: quad(blob(1, .62, .22, 1, true), 1, 1, { ay: .5, z: -1500, parent: outside }) }));
  const halo = quad(blob(.75, .85, 1, .5, true), 300, 300, { ay: .5, z: -1480, parent: outside });
  const walker = thing(small1, 'child', 100, { z: -1200, parent: outside }), sole = [0, 1, 2].map(() => quad(blob(.004, .006, .014, .85), 1, 1, { ay: .5, z: -1100, parent: outside })), foot2 = thing(small1, 'foot', 900, { z: -900, parent: outside, ax: .5 }), foot = thing(small1, 'foot', 1330, { z: -500, parent: outside, ax: .5 });
  const hand = thing(small1, 'hand', 960, { z: -400, parent: outside }), chest = (() => { const a = small1.at('child'), i = small1.texture.image, x = a.x + a.w * .19, w = a.w * .60, y = a.y + a.h * .245, h = a.h * .30; return quad(mat(SPRITE, tex(small1.texture)), 1120, 1120 * h / w, { ay: 0, z: -262, parent: outside, uv: [x / i.width, 1 - (y + h) / i.height, (x + w) / i.width, 1 - y / i.height] }); })(),
    hood = thing(giant, 'hood', 850, { z: -260, parent: outside, ay: .46 });
  chest.material.fragmentShader = chest.material.fragmentShader.replace('t.a * uTint.a)', 't.a * uTint.a * smoothstep(.02, .22, vEdge.y))');
  hood.material.fragmentShader = hood.material.fragmentShader.replace('t.a * uTint.a)', 't.a * uTint.a * smoothstep(.0, .20, vEdge.y))');       // his shoulders end in the dark
  const legs = [0, 1].map(() => thing(small1, 'foot', 1500, { z: -350, parent: outside, ax: .5 })); for (const m of legs) m.material.uniforms.uTint.value.set(.010, .014, .028, 1);
  const fog = quad(blob(.72, .78, .84, .5), 1, 1, { ay: .5, z: -20 }), pane = quad(mat(`void main(){ float s = smoothstep(.03, .0, abs(fract(vUv.x * 1.15 - vUv.y * .35) - .5) - .16) * .5 + smoothstep(.02, .0, abs(fract(vUv.x * 1.15 - vUv.y * .35 + .27) - .5) - .03) * .5; gl_FragColor = vec4(vec3(.7, .82, 1.) * uEyes * (.6 + uWarm), s * .045); }`), WIN.w, WIN.h, { ax: 0, ay: 0, z: -10 });
  // ---------------------------------------------------------------- the room
  const R = L.room, over = .35, ru = (x) => (x - R.x) / R.w, rv = (y) => 1 - (y - R.y) / R.h;
  const roomM = quad(mat(`uniform sampler2D map, night; uniform vec2 uLamp0; uniform vec4 uHole[3]; void main(){ float al = 1.; for (int i = 0; i < 3; i++) { vec2 q = min(vP - uHole[i].xw, uHole[i].zy - vP); al *= 1. - smoothstep(-1.2, 1.2, min(q.x, q.y)); } if (al < .01) discard;
      vec3 a = texture2D(map, vUv).rgb, n = texture2D(night, vUv).rgb; float r = (.30 + pool(vP, uLamp)) / (.30 + pool(vP, uLamp0)); vec2 d = vP - uPhone.xy; vec2 e = max(vec2(0.), abs(vUv - .5) - .47); float edge = exp(-dot(e, e) * 260.);
      vec3 c = n * uCold + a * uWarm * r + a * vec3(.5, .7, 1.) * uPhone.z * .8 / (1. + dot(d, d) / 90000.); gl_FragColor = vec4(c * edge * uEyes, al); \n#include <colorspace_fragment>\n }`,
    { map: { value: room }, night: { value: dark }, uLamp0: { value: V2(L.lamp.x, -L.lamp.y) }, uHole: { value: L.panes.map((p) => new THREE.Vector4(p.x, -p.y, p.x + p.w, -p.y - p.h)) } }), R.w * (1 + 2 * over), R.h * (1 + 2 * over), { ax: 0, ay: 0, uv: [-over, -over, 1 + over, 1 + over] });
  // cupboard: two doors that the claps throw open
  const C = L.cupboard, inside = quad(plain(.10, .07, .045), C.w - 16, C.h - 20, { ax: 0, ay: 0, z: 2 }), board = quad(plain(.36, .26, .16), C.w - 16, 9, { ax: 0, ay: 0, z: 2 });
  const ware = [[.20, .47, 'cup', 62], [.46, .47, 'cup', 62], [.72, .47, 'cup', 62], [.30, .94, 'dinner', 56], [.70, .94, 'dinner', 56]].map(([x, y, n, h]) => ({ x, y, m: thing(n === 'cup' ? props : laid, n, h, { z: 3 }) }));
  const doors = [0, 1].map((s) => { const x0 = C.x + s * C.w / 2, x1 = x0 + C.w / 2, m = quad(mat(`uniform sampler2D map, night; uniform float uOpen; void main(){ vec3 a = texture2D(map, vUv).rgb, n = texture2D(night, vUv).rgb; gl_FragColor = vec4((n * uCold * (1. + uOpen) + a * uWarm + a * uCold * uOpen * vec3(.10, .16, .3)) * uEyes, smoothstep(0., .02, min(vE.x, 1. - vE.x)) * smoothstep(0., .012, min(vE.y, 1. - vE.y))); \n#include <colorspace_fragment>\n }`, { map: { value: room }, night: { value: dark }, uOpen: { value: 0 } }), C.w / 2, C.h, { ax: s, ay: 0, z: 6, uv: [ru(x0), rv(C.y + C.h), ru(x1), rv(C.y)] }); return { m, s }; });
  // pans, one for each kind of stroke on the hand drums
  const pans = L.pans.map(([x, y], i) => ({ x, y, m: thing(props, 'pan', [230, 200, 176][i], { ay: .02, z: 30 }), notes: [] }));
  for (const n of N.parts.congas) pans[n[2] === 49 ? 0 : n[2] ? 1 : 2].notes.push(n);
  // cups: one for each pitch of the tune. The fourth is the flat note
  const PIT = [0, 3.16, 7.02, 7.65, 10.18], cups = PIT.map((p, i) => ({ p, x: L.shelf.x + L.shelf.w * (.09 + .205 * i), notes: [], m: null }));
  const which = (pitch, base) => { const q = ((pitch - base) % 12 + 12) % 12; let b = 0; PIT.forEach((p, i) => { if (Math.abs(p - q) < Math.abs(PIT[b] - q)) b = i; }); return b; };
  for (const n of N.parts.lead) cups[which(n[2], 54)].notes.push([n[0], n[3]]); for (const n of N.parts.giant) cups[which(n[2], 42)].notes.push([n[0], n[3] * .55]); for (const c of cups) c.notes.sort((a, b) => a[0] - b[0]);
  const shelf = quad(mat(SPRITE, tex(props.texture)), L.shelf.w, L.shelf.h, { ax: 0, ay: 0, z: 24, uv: (() => { const a = props.at('shelf'), i = props.texture.image; return [a.x / i.width, 1 - (a.y + a.h) / i.height, (a.x + a.w) / i.width, 1 - a.y / i.height]; })() });
  for (const c of cups) { c.glow = quad(blob(1, .86, .55, 0, true), 240, 240, { ay: .5, z: 26 }); c.m = thing(props, 'cup', 118, { ax: .5, ay: .06, z: 28 }); }
  // the door, and who stands behind it
  const [d0, d1, d2, d3] = L.door, corner = (p) => [p[0], p[1]];
  function shape(material, z) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(8), 2)); g.setAttribute('corner', new THREE.BufferAttribute(new Float32Array([0, 1, 1, 1, 1, 0, 0, 0]), 2)); g.setIndex([0, 2, 1, 0, 3, 2]); const m = new THREE.Mesh(g, material); m.renderOrder = order++; m.frustumCulled = false; S.add(m); all.push(m);
    m.set = (P, U) => { const a = g.attributes.position, k = (D0 - z) / D0; material.uniforms.uK.value = k; P.forEach((p, i) => a.setXYZ(i, CX + (p[0] - CX) * k, -CY + (CY - p[1]) * k, z)); a.needsUpdate = true; if (U) { const u = g.attributes.uv; U.forEach((p, i) => u.setXY(i, p[0], p[1])); u.needsUpdate = true; } }; return m; }
  const gap = shape(mat(`uniform sampler2D map; void main(){ gl_FragColor = vec4(texture2D(map, vec2(.80 + .17 * vUv.x, .10 + .88 * vUv.y)).rgb * .7 * uEyes, 1.); \n#include <colorspace_fragment>\n }`, { map: { value: street } }), 4);
  const kid = thing(small1, 'child', 640, { z: 8 }), kidShade = quad(blob(0, 0, 0, .6), 300, 60, { ay: .5, z: 7 });
  const leaf = shape(mat(`uniform sampler2D map, night; void main(){ vec3 a = texture2D(map, vUv).rgb, n = texture2D(night, vUv).rgb; gl_FragColor = vec4((n * uCold + a * uWarm) * uEyes, smoothstep(0., .02, min(vE.x, 1. - vE.x)) * smoothstep(0., .008, min(vE.y, 1. - vE.y))); \n#include <colorspace_fragment>\n }`, { map: { value: room }, night: { value: dark } }), 10);
  // ---------------------------------------------------------------- the fridge, the magnets, the penguin, the dog
  const F = L.fridge, shade = quad(blob(0, 0, 0, .55), F.w * 1.5, F.h * 1.2, { ay: .5, z: 60 }), fridge = quad(mat(SPRITE, tex(fridgeT)), F.w, F.h, { ax: 0, ay: 0, z: 90 }), penguin = thing(props, 'penguin', L.penguin.h, { z: 92 });
  const dog = thing(props, 'dog', 200, { z: 140 }), dogUp = thing(props, 'dog-sit', 330, { z: 140 }), dogS = quad(blob(0, 0, 0, .6), 430, 90, { ay: .5, z: 139, at: dog.renderOrder - .5 });
  const cv = (w, h) => { const c = root.ownerDocument.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return [c.getContext('2d'), t]; };
  // the letters: one drawing of all of them
  const WORDS = ['MÃE', 'TÔ', 'CHEGANDO', 'DEIXA', 'A', 'LUZ', 'ACESA'], COL = ['#e8402c', '#f6b81f', '#2f7fd6', '#2fa35a', '#f2762a', '#e9e4d8', '#d8488a'], letters = [], [ac, atlas] = cv(2048, 1024);
  ac.textAlign = 'center'; ac.textBaseline = 'alphabetic'; ac.lineJoin = 'round';
  WORDS.forEach((w, wi) => [...w].forEach((ch, k) => {
    const i = letters.length, x = (i % 8) * 256 + 128, y = (i >> 3) * 256 + 218, c = COL[(i * 3 + wi) % 7]; ac.font = '700 196px Magnet';
    ac.save(); ac.shadowColor = 'rgba(0,0,0,.55)'; ac.shadowBlur = 12; ac.shadowOffsetX = 7; ac.shadowOffsetY = 9; ac.lineWidth = 20; ac.strokeStyle = c; ac.fillStyle = c; ac.strokeText(ch, x, y); ac.fillText(ch, x, y); ac.restore();
    ac.lineWidth = 20; ac.strokeStyle = 'rgba(0,0,0,.28)'; ac.strokeText(ch, x, y); ac.lineWidth = 12; ac.strokeStyle = c; ac.strokeText(ch, x, y); ac.fillStyle = c; ac.fillText(ch, x, y);
    ac.save(); ac.globalCompositeOperation = 'source-atop'; ac.lineWidth = 5; ac.strokeStyle = 'rgba(255,255,255,.55)'; ac.strokeText(ch, x - 3, y - 4); ac.restore();
    const meter = ac.measureText(ch).width; letters.push({ ch, w: wi, k, wide: meter / 196, cell: i, keys: [], sung: [] });
  })); atlas.needsUpdate = true;
  for (const l of letters) { const u = (l.cell % 8) / 8, v = 1 - ((l.cell >> 3) + 1) / 4; l.m = quad(mat(SPRITE, tex(atlas)), 1, 1, { ay: .5, z: 96, uv: [u, v, u + 1 / 8, v + 1 / 4] }); }
  const of = (w) => letters.filter((l) => l.w === w);
  // rows on the door: [words, size, height]. The first stays half empty until somebody says the missing word
  const doorX = F.x + F.w * .47, slots = new Map();
  for (const [ws, px0, y] of [[[0, 1], 148, F.y + 104], [[2], 130, F.y + 220], [[3, 4], 122, F.y + 332], [[5], 122, F.y + 444], [[6], 122, F.y + 556]]) {
    const row = ws.flatMap((w, i) => [...(i ? [null] : []), ...of(w)]), W0 = row.reduce((s, l) => s + (l ? l.wide * px0 * 1.07 + px0 * .06 : px0 * .32), 0), fit = Math.min(1, F.w * .80 / W0), px = px0 * fit, W = W0 * fit; let x = doorX - W / 2;
    for (const l of row) { if (!l) { x += px * .32; continue; } const q = l.wide * px * 1.07 + px * .06; slots.set(l, { x: x + q / 2, y, s: px, r: (rnd() - .5) * .09 }); x += q; }
  }
  const pile = new Map(letters.map((l, i) => [l, { x: F.x + 70 + rnd() * (F.w - 190), y: F.y + 455 + rnd() * 240, s: 84, r: (rnd() - .5) * 2.6 }]));
  for (const l of letters) l.keys.push({ t: -9, ...pile.get(l) });
  const go = (ls, t, d = .17) => ls.forEach((l, i) => l.keys.push({ t: t + i * .035, d, ...slots.get(l) })), sing = (ls, t, d) => ls.forEach((l) => l.sung.push([t, d]));
  { // every syllable brings its letters
    const g = N.parts.giant, w = (i, a, b) => of(i).slice(a, b), parts = { 4: [[1, 0, 2], [2, 0, 3], [2, 3, 6], [2, 6, 8]], 1: [[0, 0, 3]], 3: [[1, 0, 2], [2, 0, 3], [2, 3, 6]] }; let i = 0, bar = 0;
    for (const n of SYL) {
      const q = g.slice(i, i + n); i += n;
      if (n === 6 && q[0][0] > 90) { const m = [w(3, 0, 3), [...w(3, 3, 5), ...of(4)], of(5), w(6, 0, 1), w(6, 1, 3), w(6, 3, 5)]; q.forEach((s, k) => { if (s[0] < 104.8) go(m[k], s[0]); sing(m[k], s[0], s[1]); }); }
      else if (n === 6) [[1, 0, 2], [1, 0, 2], [2, 0, 3], [2, 0, 3], [2, 3, 6], [2, 6, 8]].forEach((a, k) => sing(w(...a), q[k][0], q[k][1]));
      else parts[n].forEach((a, k) => { const ls = w(...a); if (q[k][0] < 16 || (q[k][0] > 94 && q[k][0] < 99.5)) go(ls, q[k][0]); sing(ls, q[k][0], q[k][1]); });
    }
    for (const c of N.parts.chops) sing(c[1] > .25 ? w(2, 3, 6) : w(2, 0, 3), c[0], c[1]);
    of(1).concat(of(2)).forEach((l, k) => { const s = slots.get(l), fall = k > 7; l.keys.push({ t: 77.2 + .05 * k, d: fall ? .7 : .35, x: s.x + (rnd() - .5) * 40, y: s.y + (fall ? 330 : 16 + 26 * rnd()), s: s.s, r: fall ? 1.3 - k * .3 : (rnd() - .5) * .8 }); });
    const end = N.parts.cheguei[0][0], home = [w(2, 0, 1), w(2, 1, 2), w(2, 2, 3), w(2, 3, 4), w(5, 1, 2), w(3, 1, 2), w(3, 2, 3)].flat(), size = 106, step = (l) => l.wide * size * 1.07 + 6; let x = doorX - home.reduce((n, l) => n + step(l), 0) / 2;
    for (const l of letters) if (!home.includes(l)) { const s = slots.get(l); l.keys.push({ t: end - .04 + rnd() * .05, d: .55, x: s.x + (rnd() - .5) * 120, y: F.y + F.h + 160, s: s.s, r: s.r + 2 }); }
    home.forEach((l, k) => { const q = step(l); l.keys.push({ t: end + k * .03, d: .15, x: x + q / 2, y: F.y + 260, s: size, r: (rnd() - .5) * .1 }); l.sung.push([end + k * .03, .9]); x += q; });
  }
  for (const l of letters) { l.keys.sort((a, b) => a.t - b.t); l.sung.sort((a, b) => a[0] - b[0]); }
  // a paper note under the letters, in pencil: what it means
  const [nc, noteT] = cv(1024, 200), note = quad(mat(SPRITE, tex(noteT)), 520, 101, { ay: .5, z: 95 }); let noteKey = null;
  const writeNote = (s) => { if (s === noteKey) return; noteKey = s; nc.clearRect(0, 0, 1024, 200); if (s) { nc.fillStyle = '#efe6cf'; nc.beginPath(); nc.moveTo(14, 20); nc.lineTo(1008, 8); nc.lineTo(1014, 186); nc.lineTo(8, 194); nc.fill(); nc.fillStyle = 'rgba(80,110,160,.25)'; for (let y = 70; y < 190; y += 50) nc.fillRect(12, y, 998, 2); nc.fillStyle = '#2c2a33'; nc.font = '700 104px Pencil'; nc.textAlign = 'center'; nc.textBaseline = 'middle'; nc.fillText(s, 512, 104, 960); } noteT.needsUpdate = true; };
  // ---------------------------------------------------------------- lamp, table and what stands on it
  const T = L.table, cord = quad(plain(.05, .045, .04), 7, 700, { ay: 1, z: 330 }), lamp = thing(props, 'lamp', L.lamp.h, { ay: .06, z: 332 }), bulb = quad(blob(1, .80, .48, 1, true), 460, 330, { ay: .5, z: 334 });
  const under = quad(blob(0, 0, 0, .7), T.w * 1.25, 300, { ay: .5, z: 300 }), table = quad(mat(SPRITE, tex(tableT)), T.w, T.h, { ax: 0, ay: 0, z: T.z });
  const shadow = () => quad(blob(.02, .01, 0, .75), 1, 1, { ay: .5, z: T.z + 2 }), onTable = (name, tall, o = {}) => ({ sh: shadow(), m: thing(laid, name, tall, { z: T.z + 10, ...o }) });
  const spoon = onTable('spoon', 190, { ay: .5 }), fork = onTable('spoon', 180, { ay: .5 }), dinner = onTable('dinner', 200), glass = onTable('glass', 224);
  const rings = quad(mat(`uniform float uAge, uPow, uOn; void main(){ vec2 d = (vUv - .5) * 2.; float r = length(d); if (r > 1.) discard; float w = sin(r * 13. - uAge * 26.) * exp(-uAge * 3.2) * uPow; float e = smoothstep(.93, 1., r);
      vec3 c = vec3(.55, .72, .95) * (uCold * .22 + uPhone.z * .8) + vec3(1., .82, .55) * uWarm * .55; gl_FragColor = vec4(c * (.55 + .55 * w * (1. - .4 * r) + .35 * e) * uEyes, (.16 + .42 * abs(w) + .22 * e) * uOn); \n#include <colorspace_fragment>\n }`, { uAge: { value: 9 }, uPow: { value: 0 }, uOn: { value: 1 } }), 1, 1, { ay: .5, z: T.z + 11 });
  // the phone: a drawn screen
  const [pc, screenT] = cv(520, 960), [bc, bodyT] = cv(600, 1088), phoneS = shadow(), phoneB = quad(mat(SPRITE, tex(bodyT)), 220, 399, { ay: 1, z: T.z + 30 }), phone = quad(mat(SPRITE, tex(screenT)), 190.7, 352, { ay: 1, z: T.z + 31 }); let phoneKey = null;
  bc.fillStyle = '#3a3c42'; bc.beginPath(); bc.roundRect(12, 12, 576, 1064, 74); bc.fill(); bc.fillStyle = '#0a0b0d'; bc.beginPath(); bc.roundRect(20, 20, 560, 1048, 66); bc.fill(); bodyT.needsUpdate = true;
  const trim = () => { pc.save(); pc.globalCompositeOperation = 'destination-in'; pc.beginPath(); pc.roundRect(1, 1, 518, 958, 46); pc.fill(); pc.restore(); screenT.needsUpdate = true; };
  const small = N.lines.filter((l) => l.who === 'small');
  function drawPhone(t, on, ring) {
    const said = small.filter((l) => l.words[0][0] <= t && (t < 110 || l.words[0][0] > 110)), key = ring ? 'ring' + Math.floor(t * 8) : on ? said.map((l) => l.words.filter((w) => w[0] <= t).length).join() + '|' + Math.floor(t * 12) : 'off' + (t < OFF ? Math.floor(Math.max(0, t - 80) / 14) : 'x'); if (key === phoneKey) return; phoneKey = key;
    const c = pc; c.fillStyle = on ? '#0d1620' : '#050608'; c.fillRect(0, 0, 520, 960); if (!on && t < OFF) { c.fillStyle = '#c99c62'; c.fillRect(0, 0, 520, 960); if (t > 80) c.drawImage(face, -60, 330, 640, 640); const v = c.createLinearGradient(0, 0, 0, 960); v.addColorStop(0, 'rgba(8,16,26,.92)'); v.addColorStop(.45, 'rgba(8,16,26,.45)'); v.addColorStop(1, 'rgba(8,16,26,.6)'); c.fillStyle = v; c.fillRect(0, 0, 520, 960); c.fillStyle = 'rgba(255,255,255,.8)'; c.textAlign = 'center'; c.font = '500 150px Screen'; c.fillText('19:' + (47 + Math.floor(Math.max(0, t - 80) / 14)), 260, 230); trim(); return; }
    if (!on) { c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(260, 0); c.lineTo(0, 600); c.fill(); trim(); return; }
    const g = c.createLinearGradient(0, 0, 0, 960); g.addColorStop(0, '#1c3a4d'); g.addColorStop(1, '#0c141d'); c.fillStyle = g; c.fillRect(0, 0, 520, 960);
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.save(); c.beginPath(); c.arc(86, 92, 56, 0, 7); c.fillStyle = '#d9b27a'; c.fill(); c.clip(); c.drawImage(face, 26, 32, 120, 120); c.restore();
    c.fillStyle = '#fff'; c.font = '500 44px Screen'; c.fillText('Filhote', 164, 88); c.fillStyle = '#8fd0b4'; c.font = '500 30px Screen'; const s = Math.max(0, Math.floor(t < 110 ? t - 82.4 : t - 121.4)); c.fillText('0:' + String(s).padStart(2, '0'), 164, 130);
    if (ring) { // somebody small is calling
      c.fillStyle = g; c.fillRect(0, 0, 520, 960); c.save(); c.beginPath(); c.arc(260, 330, 150, 0, 7); c.fillStyle = '#d9b27a'; c.fill(); c.clip(); c.drawImage(face, 100, 170, 320, 320); c.restore(); c.lineWidth = 6; const w = (t * .72) % 1; c.strokeStyle = `rgba(143,208,180,${.8 * (1 - w)})`; c.beginPath(); c.arc(260, 330, 156 + 60 * w, 0, 7); c.stroke();
      c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '500 78px Screen'; c.fillText('Filhote', 260, 620); c.fillStyle = '#8fd0b4'; c.font = '500 40px Screen'; c.fillText('ligando' + '.'.repeat(1 + Math.floor(t * 2) % 3), 260, 680);
      for (const [x, k] of [[150, '#d8483c'], [370, '#2fa35a']]) { c.fillStyle = k; c.beginPath(); c.arc(x, 820, 58, 0, 7); c.fill(); } trim(); return; }
    let y = 262; for (const l of said) { const ws = l.words.map((w) => ({ s: w[2], on: w[0] <= t })); let x = 40, px = 84; c.font = `500 ${px}px Screen`; for (const w of ws) { const q = c.measureText(w.s + ' ').width; if (x + q > 505 && x > 40) { x = 40; y += 92; } c.fillStyle = w.on ? '#fff' : 'rgba(255,255,255,.16)'; c.fillText(w.s, x, y); x += q; } y += 56; c.font = '500 40px Screen'; c.fillStyle = '#9fc6d8'; c.fillText(l.en, 42, y); y += 116; }
    const v = N.last('small_voice', t), h = v && t < v.t + v.d ? 1 : .12; c.fillStyle = '#8fd0b4'; for (let i = 0; i < 24; i++) { const k = 10 + 62 * h * Math.abs(Math.sin(i * 1.7 + Math.floor(t * 12) * 1.3) * Math.sin(i * .41 + 1)); c.fillRect(42 + i * 18.5, 908 - k / 2, 9, k); } trim();
  }
  const face = root.ownerDocument.createElement('canvas'); face.width = face.height = 320;
  // crockery that the big claps throw out of the cupboard, and dust from the ceiling
  const fall = N.parts.claps.filter((n) => n[0] > 94 && n[3] > .8).filter((_, i) => i % 3 === 0).slice(0, 10).map((n, i) => ({ t: n[0] + .05, vx: -170 + 300 * rnd(), vr: -4 + 8 * rnd(), n: i % 2 ? 'cup' : 'dinner', m: thing(i % 2 ? props : laid, i % 2 ? 'cup' : 'dinner', i % 2 ? 86 : 74, { ay: .5, z: 200 }) }));
  const DUST = 260, dg = new THREE.BufferGeometry(), dp = new Float32Array(DUST * 3), da = new Float32Array(DUST); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dg.setAttribute('a', new THREE.BufferAttribute(da, 1));
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ uniforms: { ...G, uPx: { value: 1 } }, transparent: true, depthTest: false, depthWrite: false, vertexShader: `attribute float a; varying float vA; varying vec2 vP; uniform float uPx; void main(){ vA = a; vP = position.xy; vec4 m = modelViewMatrix * vec4(position, 1.); gl_PointSize = uPx * (2.2 + 3.4 * fract(a * 57.)) * ${D0}. / -m.z; gl_Position = projectionMatrix * m; }`, fragmentShader: `varying float vA; varying vec2 vP; ${LIGHT} void main(){ vec2 d = gl_PointCoord - .5; if (dot(d, d) > .25) discard; gl_FragColor = vec4(lit(vec3(.9, .82, .66), vP) * uEyes * 1.6, vA); \n#include <colorspace_fragment>\n }` })); dust.frustumCulled = false; dust.renderOrder = order++; S.add(dust);
  const grain = Array.from({ length: DUST }, () => [rnd(), rnd(), rnd(), rnd()]), big = N.parts.kick.filter((n) => n[3] >= .85);
  // ---------------------------------------------------------------- the arrival: the scene before goes out like a bulb
  const ov = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { map: { value: before.texture }, e: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 vUv; uniform sampler2D map; uniform float e; void main(){ vec3 a = texture2D(map, vUv).rgb; float l = dot(a, vec3(.3, .55, .15)), dip = 1. - .55 * smoothstep(.012, .0, abs(e - .045)) - .8 * smoothstep(.010, .0, abs(e - .082));
      float off = smoothstep(.100, .106, e), age = max(0., e - .104); vec3 ember = vec3(1., .42, .12) * pow(l, 1.6) * exp(-age * 26.) * 1.3 + vec3(.10, .55, .42) * (1. - l) * .10 * exp(-age * 14.) * smoothstep(0., .03, age);
      vec3 c = mix(a * dip, ember, off); float al = mix(1., 1. - smoothstep(.16, .34, e), off); gl_FragColor = vec4(c, al); \n#include <colorspace_fragment>\n }` })); ov.frustumCulled = false; ov.renderOrder = 9999; S.add(ov);
  renderer.setClearColor(0x050302, 1);

  // ================================================================ everything below is a function of the second t
  const amp = LEAN.map(([t, d, from]) => { const a = Math.abs(from), deg = a > 11 ? (d > 1.5 ? 10.5 : d > .7 ? 7.5 : d > .4 ? 5.5 : 4.5) : a > 4 ? 3.4 : 1.3; return { t, d, a: (from > 0 ? 1 : -1) * deg * Math.PI / 180 }; });
  const tilt = (t) => { let s = 0; for (const l of amp) { const u = t - l.t; if (u < 0) break; if (u < l.d) s += l.a * smooth(u / l.d) ** 1.2; else { const q = u - l.d; if (q < 7) s += l.a * Math.exp(-q / .85) * Math.cos(q * 2.9); } } return s; };
  const wsum = amp.reduce((s, l) => s + (l.a > 0 ? l.a * l.d ** .4 : 0), 0), slide = (t) => { let s = 0; for (const l of amp) { if (t < l.t) break; s += Math.max(0, l.a) * l.d ** .4 * out3((t - l.t - l.d * .35) / (l.d + .5)); } return s / wsum; };
  const kickAt = (t, k = 0) => { const n = N.count('kick', t) - 1 - k; return n < 0 ? null : N.parts.kick[n]; };
  const jump = (t, T = .30) => { const n = kickAt(t); if (!n) return 0; const u = (t - n[0]) / T; if (u < 1) return n[3] * 4 * u * (1 - u); const w = (u - 1) / .5; return w < 1 ? n[3] * .22 * 4 * w * (1 - w) : 0; };
  const ringOf = (list, t, rate, fade) => { let s = 0; for (let i = list.length - 1; i >= 0; i--) { const u = t - list[i][0]; if (u < 0) continue; if (u > fade * 5) break; s += (list[i][3] ?? list[i][1]) * Math.exp(-u / fade) * Math.sin(u * rate) * (i % 2 ? 1 : -1); } return s; };
  const swing = (t) => { let s = 0; for (const l of amp) { const u = t - l.t - l.d; if (u < 0 || u > 9) continue; s += l.a * 1.25 * Math.exp(-u / 2.4) * Math.sin(u * 3.3); } return s; };
  const at = (keys, t) => { let i = 0; while (i < keys.length - 1 && keys[i + 1].t <= t) i++; const b = keys[i], a = keys[i - 1]; if (!a) return { ...b, hop: 0 }; const u = clamp((t - b.t) / b.d), e = out3(u); return { x: mix(a.x, b.x, e), y: mix(a.y, b.y, e), s: mix(a.s, b.s, e), r: mix(a.r, b.r, e), hop: Math.sin(Math.PI * u) }; };
  const view5 = (s) => [s[1], s[2], s[3], s[4], s[6] ?? 0], along = (K, i, t) => { if (i <= 0) return view5(K[0]); const u = smooth((t - K[i][0]) / K[i][5]), b = view5(K[i]); if (u >= 1) return b; const a = along(K, i - 1, K[i][0]); return b.map((v, q) => mix(a[q], v, u)); };
  const track = (K, t) => { let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; return along(K, i, t); };

  function shot(f) {
    const s = f.safe, asp = s.w / s.h, K = asp > 2 ? SHOTS.wide : asp > 1.15 ? SHOTS.mid : SHOTS.tall, [x, y, w, h, z] = track(K, f.t), k = Math.min(s.w / w, s.h / h), n = kickAt(f.t), age = n ? f.t - n[0] : 9, sh = n ? n[3] * 7 * Math.exp(-age * 11) * Math.sin(age * 70) : 0;
    const step = N.last('giant_steps', f.t), sh2 = step && step.t > 94 ? step.v * 13 * Math.exp(-step.age * 5) * Math.sin(step.age * 44) : 0, px = f.pointer?.[0] ?? 0, py = f.pointer?.[1] ?? 0;
    const cx = x + w / 2 + (size.w / 2 - (s.x + s.w / 2)) / k + px * 26, cy = y + h / 2 + (size.h / 2 - (s.y + s.h / 2)) / k + sh + sh2 + py * 12, q = (D0 - z) / D0, d = z + size.h / k * q / 2 / Math.tan(FOV * Math.PI / 360);
    cam.aspect = size.w / size.h; cam.position.set(CX + (cx - CX) * q, -CY - (cy - CY) * q, d); const a = tilt(f.t); cam.rotation.set(0, 0, a * .92); cam.updateProjectionMatrix(); return { k, a, d, cx: cam.position.x, cy: -cam.position.y };
  }
  function draw(f) {
    const t = f.t, view = shot(f), a = view.a, plumb = a, lit = t >= ON && t < OFF ? out3((t - ON) / .09) : 0, chord = N.last('light', t);
    const breath = 1 + (chord ? .07 * Math.exp(-chord.age / .9) : 0), e = f.enter ?? 1, eyes = e < 1 ? smooth((e - .24) / .26) : 1, gone = t >= OFF ? Math.exp(-(t - OFF) / .05) : 0;
    G.uTime.value = t; G.uWarm.value = (lit + gone * .4) * breath; G.uEyes.value = 1;
    // ---- the street: what passes in front of its lamp in the first half
    const under1 = t < 77.5 ? passing(t) : 0, quiet = smooth((t - 77) / 2) * (t < OFF ? 1 : 0), cold = t >= OFF ? .35 * smooth((t - OFF) / .5) + .05 : mix(.88, .50, quiet) * (1 - .72 * under1); G.uCold.value = cold * (e < 1 ? eyes : 1) * mix(1, .75, lit); streetM.material.uniforms.uDim.value = (1 - .55 * under1) * (e < 1 ? eyes : 1) * mix(1, .8, lit);
    outside.position.set(0, 0, 0); outside.rotation.z = 0; const c0 = V3(view.cx, -view.cy, 0); outside.rotation.z = a * .92; outside.position.copy(c0).sub(c0.clone().applyAxisAngle(V3(0, 0, 1), a * .92));
    const sw = WIN.w * 1.34, shh = sw * .601, sx = wc[0] - WIN.w * .67, sy = WIN.y - shh * .10; streetM.put(wc[0], sy + shh / 2); halo.put(sx + LAMP2.x * sw, sy + LAMP2.y * shh); halo.material.uniforms.uC.value.w = .30 * (1 - under1) * (e < 1 ? eyes : 1);
    const awake = t < ON ? 0 : N.parts.light.filter((n, i, A) => n[0] <= t && (!i || A[i - 1][0] !== n[0])).length; wake.forEach((w, i) => { const on = i < awake * 1.6 && t < OFF + 9; w.m.visible = on; if (on) { w.m.put(sx + w.x * sw, sy + w.y * shh, w.s * 1.6, w.s * 1.6); } });
    draw.giant(t, view, lit); 
    // ---- the room
    roomM.put(R.x - over * R.w, R.y - over * R.h); pane.put(WIN.x, WIN.y);
    const sw1 = swing(t) + ringOf(big, t, 7.5, .5) * .035, lx = L.lamp.x, ly = L.lamp.y - 9 * jump(t), top = -520, ang = plumb * .92 + sw1, ex = lx + Math.sin(ang) * (ly - top), ey = top + Math.cos(ang) * (ly - top);
    cord.put(ex, ey, 1, (ly - top + 20) / 700, ang); lamp.put(ex, ey, 1, 1, ang); G.uLamp.value.set(ex + Math.sin(ang) * 120, -(ey + 118)); bulb.put(ex + Math.sin(ang) * 126, ey + 130, 1, 1, ang); const close = smooth((t - 127.2) / .8) * (1 - smooth((t - 143.9) / .5)); bulb.material.uniforms.uC.value.w = mix(.72, .42, close) * lit * breath + gone * .5; lamp.material.uniforms.uGlow.value = lit * .10;
    // cupboard doors: claps
    inside.put(C.x + 8, C.y + 10); board.put(C.x + 8, C.y + C.h * .5); const cl = N.last('claps', t), late = t > 94; const seen = cl ? clamp(cl.age < .42 ? 1.2 - cl.age * 2.6 : .06) : 0; for (const w of ware) { w.m.material.uniforms.uTint.value.set(seen, seen, seen, 1); board.material.uniforms.uC.value.set(.36 * seen, .26 * seen, .16 * seen, 1); w.m.put(C.x + w.x * C.w, C.y + w.y * C.h - 6 * jump(t), 1, 1, ringOf(N.parts.claps, t, 40, .1) * .05); }
    doors.forEach(({ m, s }) => { let o = 0; if (cl) { const u = cl.age, pw = cl.v * (late ? 1.25 : .8); o = u < .05 ? u / .05 : u < .42 ? 1 - smooth((u - .05) / .37) * .93 : .07 * Math.exp(-(u - .42) * 6) * (1 + Math.cos((u - .42) * 40)) * .5; o *= pw * (s ? 1 : .8); if (late) o = Math.max(o, .16); } const g = Math.min(1.9, o * 1.7); m.put(C.x + s * C.w, C.y); m.rotation.y = s ? g : -g; m.material.uniforms.uOpen.value = Math.min(1, o); const torn = s && t > 115.9 ? 1 - Math.exp(-(t - 115.9) * 5) * Math.cos((t - 115.9) * 13) : 0; m.rotation.z = .115 * torn; });
    pans.forEach((p) => { const r = ringOf(p.notes, t, 17, .22); p.m.put(p.x, p.y, 1, 1, plumb * .9 + sw1 * .5 + r * .17); const n = p.notes.findLast?.((q) => q[0] <= t); p.m.material.uniforms.uGlow.value = n ? .22 * n[3] * Math.exp(-(t - n[0]) / .09) * (lit ? 1 : .5) : 0; });
    shelf.put(L.shelf.x, L.shelf.y); cups.forEach((c, i) => { let g = 0, n = null; for (const q of c.notes) { if (q[0] > t) break; n = q; } if (n) g = n[1] * Math.exp(-(t - n[0]) / .22); const crook = i === 3 ? mix(.40, 0, out3((t - 94.15) / .5)) : 0, r = ringOf(c.notes, t, 13, .42) * .30 + plumb * .9 + crook + (i - 2) * .02; c.m.put(c.x, L.shelf.y + 44, 1, 1, r); c.m.material.uniforms.uGlow.value = .75 * g; c.glow.put(c.x - Math.sin(r) * -60, L.shelf.y + 104); c.glow.material.uniforms.uC.value.w = .55 * g; c.glow.visible = g > .02; });
    draw.door(t, lit);
    // ---- the fridge
    const kr = ringOf(big, t, 52, .07); shade.put(F.x + F.w / 2 + 40, F.y + F.h / 2); fridge.put(F.x + kr * 3, F.y - 3 * jump(t, .2)); const nk = N.count('kick', t), kj = jump(t, .34); penguin.put(F.x + 110 + nk * 4.2, L.penguin.y - 46 * kj, 1, 1, (nk % 2 ? 1 : -1) * .16 * kj - (t > 150 ? .12 : 0));
    const sag = kr * .05; for (const l of letters) { const p = at(l.keys, t); let g = 0; for (const [s, d] of l.sung) { if (s > t) break; g = Math.max(g * 0, t < s + d ? 1 : Math.exp(-(t - s - d) / .16)); } const s0 = l.sung.findLast?.((q) => q[0] <= t), pop = s0 ? Math.exp(-(t - s0[0]) / .13) : 0; const s = p.s * 1.306 * (1 + .20 * pop + .30 * p.hop + .05 * g);
      l.m.put(p.x + kr * 3, p.y - 3 * jump(t, .2) - 16 * pop, s, s, p.r + sag * (l.cell % 3 - 1) * 2 + pop * .16 * (l.cell % 2 ? 1 : -1)); const u = l.m.material.uniforms, inRow = l.keys.length > 1 && t > l.keys[1].t; u.uGlow.value = (inRow ? mix(.17, .05, lit) : .02) + g * mix(.62, .30, lit); }
    const ln = N.lines.findLast?.((l) => l.words[0][0] <= t + .05 && l.who !== 'small'), show = ln && t < ln.words.at(-1)[1] + 2.6 && (t < 77 || t > ON) ? ln.en : ''; if (show) writeNote(show); note.visible = !!show && t < OFF; const na = ln ? out3((t - ln.words[0][0]) / .25) : 0; note.put(doorX, F.y + (ln?.who === 'home' ? 400 : t > 102 ? 688 : 350), 1, 1, .02 + (1 - na) * .5); note.material.uniforms.uGlow.value = mix(.30, .06, lit); note.material.uniforms.uTint.value.w = na * (ln && !(t < ln.words.at(-1)[1] + 2.3) ? 1 - (t - ln.words.at(-1)[1] - 2.3) / .3 : 1);
    draw.table(t, view, lit, f); draw.dust(t); 
    if (e < 1) { ov.visible = true; ov.material.uniforms.e.value = e; } else ov.visible = false;
    renderer.render(S, cam);
  }
  /** how much of the street lamp is hidden: something walks past */
  const stomps = [...N.parts.giant_steps.filter((n) => n[0] < 60).map((n) => n[0] - .1), ...Array.from({ length: 8 }, (_, i) => N.bars[20 + i])];
  function passing(t) { let s = 0; for (const p of stomps) { const u = t - p; if (u > -.5 && u < 2.2) s = Math.max(s, smooth((u + .5) / .5) * (1 - smooth((u - .7) / 1.3))); } return s; }
  /** where a thing at depth z2 must stand so that the camera sees it exactly behind the point x at depth z */
  const seenAt = (x, z, v, z2) => { const X = CX + (x - CX) * (D0 - z) / D0, Y = v.cx + (X - v.cx) * (v.d - z2) / (v.d - z); return CX + (Y - CX) * D0 / (D0 - z2); };
  draw.giant = (t, view, lit) => {
    legs.forEach((m, i) => { let on = false; stomps.forEach((p, k) => { if (k % 2 !== i) return; const u = t - p; if (u > -.55 && u < 1.9) { on = true; const down = smooth((u + .5) / .5), up = smooth((u - .9) / .9), side = i ? 1 : -1; m.put(wc[0] + side * 210 + (k % 3 - 1) * 90 + up * 240 * side, WIN.y + WIN.h + 190 - 900 * (1 - down) - 900 * up, side, 1, .1 * (1 - down) - .2 * up); } }); m.visible = on; });
    const land = (m, sh, t0, t1, x, y, sc = 1) => { m.visible = sh.visible = t > t0 - .32 && t < t1 + 1; if (!m.visible) return; const d = clamp((t - t0 + .32) / .32) ** 2, up = smooth((t - t1) / .9), th = t > t0 ? .05 * Math.exp(-(t - t0) * 7) * Math.cos((t - t0) * 30) : 0; m.put(x, y - 1300 * (1 - d) - 1400 * up, sc * (1 + th), Math.abs(sc) * (1 - th), .12 * (1 - d)); const near = d * (1 - smooth((t - t1) / .35)), w = m.userData.w * 1.25; sh.put(x, y - w * .05, w * (1.5 - .5 * near), w * .34); sh.material.uniforms.uC.value.w = .9 * near; };
    land(foot2, sole[0], 94.18, 122.6, wc[0] - 205, WIN.y + WIN.h * .945); land(foot, sole[1], 101.13, 126.2, wc[0] + 330, WIN.y + WIN.h + 14, -1);
    const hs = 105.23; hand.visible = t > hs - .4 && t < 117.4; if (hand.visible) { const d = smooth((t - hs + .4) / .5), up = smooth((t - 116.3) / 1); hand.put(wc[0] + 70, WIN.y + WIN.h * .97 - 900 * (1 - d) - 900 * up + 4 * Math.sin(t * 1.4), 1, 1, .02 + .02 * Math.sin(t * .9)); }
    // the small one walks beside his own big feet
    sole[2].visible = false; const st = N.last('beside_steps', t), w = clamp((t - 116.3) / 34); walker.visible = t > 116.3 && t < 127.6; if (walker.visible) { const bob = st ? Math.abs(Math.sin(Math.PI * clamp(st.age / .46))) : 0; walker.put(wc[0] + 60 - 130 * w, WIN.y + WIN.h * (.70 + .55 * w), .7 + 3 * w, .7 + 3 * w, (st && st.i % 2 ? 1 : -1) * .05 * bob); walker.position.y += bob * 7; }
    // he bends down until his hood fills the window; then every step makes him smaller
    const T0 = 127.38; hood.visible = t > T0 - .8 && t < 145.3; chest.visible = t > 143.85 && t < 145.3; const near = smooth((t - T0 + .76) / .76), away = smooth((t - 143.9) / 1.25), nod = N.now('giant', t).length ? 1 : 0;
    if (hood.visible) { const v = N.last('giant', t), say = v ? Math.exp(-v.age / .3) * v.v : 0, hx = wc[0] + 16 * Math.sin(t * .7), hy = wc[1] + 34 - 1000 * (1 - near) - 2300 * away + 9 * Math.sin(t * 1.1) + 16 * say, k = 1 + .014 * Math.sin(t * 1.4) + .02 * say, q = .035 * Math.sin(t * .6), low = 850 * .40 * k; hood.put(hx, hy, k, k, q); chest.put(hx + Math.sin(q) * low, hy + Math.cos(q) * low, k, 1, q); } fog.visible = hood.visible && near > .5; if (fog.visible) { const v = N.last('giant', t), br = v ? Math.min(1, v.d) * Math.exp(-Math.max(0, v.age - v.d) / 1.6) * smooth(v.age / .4) : 0; fog.put(wc[0], wc[1] + 130, 620 + 200 * br, 260 + 90 * br); fog.material.uniforms.uC.value.w = .42 * br * near * (1 - away); }
    if (t > 144.3 && t < 155) { const S0 = [[143.9, 1250], [145.4, 455], [149.5, 330], [150.9, 235]]; let s = 2300; for (const [q, v] of S0) if (t >= q) s = mix(s, v, out3((t - q) / .35)); const here = Math.min(WIN.x + WIN.w - 165, seenAt(L.lamp.x, 332, view, -1200) + 245); sole[2].visible = s < 1200 && t < 152; sole[2].put(here, WIN.y + WIN.h * .975, s * .42, s * .085); const go = smooth((t - 151.6) / 3), bob = Math.abs(Math.sin((t - 143.9) * Math.PI / .4615)); walker.visible = t < 154.7; walker.put(mix(here, WIN.x + WIN.w + 80, go), WIN.y + WIN.h * mix(.985, 1.3, smooth((t - 150.9) / 2)) + (s > 455 ? (s - 455) * .05 : 0) - bob * 5, s / 100, s / 100, 0); }
  };
  draw.door = (t, lit) => {
    const op = smooth((t - 154.75) / .55) * 1.0, hinge = [d1, d2], o = op * .93, P = [d0, d1, d2, d3], U = [[ru(d0[0]), rv(d0[1])], [ru(d1[0]), rv(d1[1])], [ru(d2[0]), rv(d2[1])], [ru(d3[0]), rv(d3[1])]];
    gap.visible = kid.visible = kidShade.visible = op > .01; gap.set(P, [[0, 1], [1, 1], [1, 0], [0, 0]]); leaf.visible = true; const f0 = [mix(d0[0], d1[0] + 70, o), mix(d0[1], d1[1] - 34, o)], f3 = [mix(d3[0], d2[0] + 70, o), mix(d3[1], d2[1] + 60, o)]; leaf.set([f0, d1, d2, f3], U); leaf.visible = op > .01;
    const x = mix(d0[0], d1[0], .42), y = mix(d3[1], d2[1], .3) - 100, s = smooth((t - 154.95) / .5); kidShade.put(x, y - 4); kid.put(x + 30 * (1 - s), y, .98 + .02 * s); kid.material.uniforms.uGlow.value = .16 * lit; 
    const q = N.last('cuica', t), up = t > 149.2, wag = q && q.age < 1.4 ? Math.sin(q.age * 26) * Math.exp(-q.age * 1.4) : 0; dog.visible = !up; dogUp.visible = up; dogS.put(L.dog.x, L.dog.y - 14, up ? .6 : 1, 1); const hopD = 10 * jump(t, .26); dog.put(L.dog.x, L.dog.y - hopD, 1 + .02 * wag, 1 + .013 * Math.sin(t * 2.1) - .07 * wag - .02 * (hopD > 0 ? 1 : 0), .03 * wag); dogUp.put(L.dog.x + 22, L.dog.y + 22 - 26 * Math.abs(Math.sin((t - 149.2) * 6)) * (t > 154.7 && t < 157 ? 1 : .15), -1, 1, .04 * Math.sin(t * 13) * (t > 154.7 ? 1 : .3));
  };
  const surface = (x) => T.y + 120;                              // where things stand on the oilcloth
  draw.table = (t, view, lit, f) => {
    const kj = jump(t), kr = ringOf(big, t, 60, .06); under.put(T.x + T.w / 2, T.y + 300); table.put(T.x, T.y - 5 * jump(t, .2)); const p = slide(t), late = t > 94.1 ? 1 : 0, a = view.a;
    const put = (o, x, y, hop, rot = 0, sx = 1, wide = 1) => { o.sh.put(x + 14, y - 6, o.m.userData.w * 1.12 * wide * (1 - hop / 500), o.m.userData.h * .34); o.sh.material.uniforms.uC.value.w = .72 * (1 - hop / 260); o.m.put(x, y - hop, sx, sx, rot); };
    const n = kickAt(t), heavy = n ? n[3] : 0, xd = mix(1225, 1765, p); put(dinner, xd, T.y + 158, 26 * kj, .05 * Math.sin(t * 60) * kj * .4 + (p > .97 ? .07 : 0) - a * .1);
    // the glass keeps its water level while the house tilts; it goes over the edge with the last big lean
    const tf = 137.6, gu = t - tf, gx = mix(985, 1075, p), gy = T.y + 128, ghop = 20 * kj; if (gu < 1.6) { const roll = gu > 0 ? Math.min(1.65, gu * 5) : 0; put(glass, gx + (gu > 0 ? gu * 420 : 0), gy + (gu > .5 ? 1500 * (gu - .5) ** 2 : 0), ghop, roll); } glass.m.visible = glass.sh.visible = rings.visible = gu < 1.6; rings.visible = gu < 0;
    const w = glass.m.userData.w; rings.put(gx, gy - ghop - 224 * .765, w * .86, w * .235, a * .92); const tap = N.last('small_steps', t), src = tap && tap.age < 2 && (!n || tap.t > n[0]) ? tap : n ? { age: t - n[0], v: n[3] } : null; rings.material.uniforms.uAge.value = src ? src.age : 9; rings.material.uniforms.uPow.value = src ? src.v : 0;
    // spoon and fork: finger snaps
    [[spoon, 1360, 0, -.2], [fork, 1430, 1, .25]].forEach(([o, x, q, r]) => { const s = N.last('snaps', t), u = s && (t > 50 ? !q : s.i % 2 === q) ? s.age / .32 : 2, h = u < 1 ? 4 * u * (1 - u) * (60 + 60 * s.v) : 0, gone = q ? 50.75 : 137.75, gu2 = t - gone; const lie = 1.45 + r * .2, xx = q ? x + 420 * smooth((t - 49.9) / 1.2) : 1165 + 300 * p; o.m.visible = o.sh.visible = gu2 < 1.2; o.sh.put(xx, T.y + 178 + q * 22, 190, 26); o.sh.material.uniforms.uC.value.w = .5 * (1 - h / 160); o.m.put(xx + Math.max(0, gu2) * 380, T.y + 172 + q * 22 - h - 8 * kj + (gu2 > 0 ? 1500 * gu2 * gu2 : 0), 1, 1, lie + (u < 1 ? u * Math.PI * 2 * (q ? -1 : 1) : 0) + Math.max(0, gu2) * 5); });
    // the phone leans on the glass
    const e = f.enter ?? 1, ring = e < 1 ? e > .115 && t < 82.7 : t > 78.1 && t < 82.7, on = ring || (t > 82.35 && t < 95.4) || (t > 121.35 && t < 126.6), rise = !on ? 0 : t < 110 ? (e < 1 ? out3((e - .115) / .012) : out3((t - 78.1) / .12)) : out3((t - 121.35) / .12), fl = t > 137.4 ? smooth((t - 137.4) / .3) : 0, buzz = ring && ((t * 1000 / 1000 - 75.2) % 2.77) < 1.1 ? 1 : 0, vib = buzz * Math.sin(t * 150) * 2.2; drawPhone(t, on, ring); const phx = 800 + vib + 40 * p, phy = T.y + 214 - 12 * kj;
    phoneS.put(phx + 16, T.y + 208, 270, 60); phoneB.put(phx, phy, 1, 1 - .8 * fl, .035); phone.put(phx - .8, phy - 23.5 * (1 - .8 * fl), 1, 1 - .8 * fl, .035); phone.material.uniforms.uFlat.value = rise; phone.material.uniforms.uGlow.value = on || t > OFF ? 0 : t < 78 ? .16 : .10; G.uPhone.value.set(phx + 40, -(phy - 200), rise * (t < ON ? 1.9 : .3));
  };
  draw.dust = (t) => {
    let i = 0; const c = dust.material.uniforms.uPx; c.value = size.k * (size.h / 1138); for (let q = N.count('kick', t) - 1, m = 0; q >= 0 && m < 4; q--) { const n = N.parts.kick[q]; if (n[3] < .85) continue; m++; const u = t - n[0]; if (u > 3.4) break; for (let j = 0; j < 65 && i < DUST; j++, i++) { const [r1, r2, r3, r4] = grain[(j + q * 31) % DUST], g = 240 + 330 * r3, y = 20 + r4 * 60 + g * u * u * .5 + 30 * u; dp[i * 3] = 60 + ((r1 + q * .137) % 1) * 2280 + Math.sin(u * 2 + r2 * 9) * 18; dp[i * 3 + 1] = -y; dp[i * 3 + 2] = 200 + 400 * r2; da[i] = clamp(1 - u / 3.2) * .55 * n[3] * (.3 + .7 * r2); } }
    for (; i < DUST; i++) da[i] = 0; dg.attributes.position.needsUpdate = dg.attributes.a.needsUpdate = true;
    for (const p of fall) { const u = t - p.t; p.m.visible = u > 0 && u < 1.5; if (p.m.visible) p.m.put(C.x + C.w / 2 + p.vx * u, C.y + C.h * .7 - 160 * u + 900 * u * u, 1, 1, p.vr * u); }
  };
  { const a = small1.at('child'), g = face.getContext('2d'), q = a.w * .58, H = small1.texture.image.height; g.translate(0, 320); g.scale(1, -1); g.drawImage(small1.texture.image, a.x + a.w * .12, H - a.y - q * .99, q, q, 0, 0, 320, 320); } // the sheet's picture is stored upside down
  shot({ t: 0, safe, pointer: [0, 0] }); await kit.warm(renderer, S, cam);      // before the first picture: otherwise it waits for the shaders and stops the scene that is playing
  draw({ t: 100, safe, enter: 1, pointer: [0, 0] }); await kit.warm(renderer, S, cam);
  return { draw, size() {}, end() { for (const m of all) { m.geometry.dispose(); m.material.dispose(); } dg.dispose(); atlas.dispose(); noteT.dispose(); screenT.dispose(); } };
}
