// Song 13, "Come Out, I Give Up": an ox hides in a china shop, and the girl who looks for him is only painted on the china.
// Units: one unit is one pixel of the room picture (1536 x 864). x = 0 is the middle of the shop, Y runs DOWN from the top edge. README.md says how it is put together.
export const arrives = 'own';
const { min, max, abs, sin, cos, exp, PI, floor, sqrt, hypot } = Math, TAU = 2 * PI;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, u) => a + (b - a) * u, step = (a, b, x) => clamp((x - a) / (b - a)), smooth = (a, b, x) => { const u = step(a, b, x); return u * u * (3 - 2 * u); };
const out3 = (u) => 1 - (1 - clamp(u)) ** 3, inout = (u) => { u = clamp(u); return u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2; };
const keys = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], smooth(K[i - 1][0], K[i][0], t)); return K.at(-1)[1]; };
const BEAT = 60 / 110, BAR = 4 * BEAT, at = (bar, beat = 1) => ((bar - 1) * 4 + beat - 1) * BEAT;
const COUNTER = 700;                                                                 // where the counter's top begins

export default async function scene({ root, kit, size, safe, song, signal }) {
  const N = await kit.notes(), { THREE, renderer } = await kit.three(), rnd = kit.random(13);
  renderer.autoClear = true; renderer.setClearColor(0x0a1020, 1); renderer.sortObjects = true;
  await Promise.all([kit.font('hers', 'hers.woff2'), kit.font('his', 'his.woff2')]);
  const T = {}; for (const n of ['room', 'counter', 'ox', 'stands', 'dish', 'girl', 'blue', 'mouths', 'final']) T[n] = await kit.texture(n + '.webp');
  const before = kit.before(), stage = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -1000, 1000); cam.position.z = 10;
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z), V2 = (x, y) => new THREE.Vector2(x, y), C = (h) => new THREE.Color(h);

  // ---------------------------------------------------------------- light and materials
  const L = { uDay: { value: 1 }, uTime: { value: 0 }, uFlash: { value: 0 }, uMoon: { value: 1 } };       // the same for everything in the shop
  const VERT = `varying vec2 vUv; varying vec2 vP; void main(){ vUv = uv; vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
  const HEAD = `precision highp float; varying vec2 vUv; varying vec2 vP; uniform float uDay, uTime, uFlash, uMoon;
    vec3 lit(vec3 c, float glow){ vec3 night = (c * vec3(.028, .05, .15) + c * c * vec3(.02, .035, .07)) * uMoon; return mix(night, c, uDay) * (1. + uFlash) + c * vec3(1.35, .80, .36) * glow; }
    float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }`;
  const END = `
#include <colorspace_fragment>
`;
  const mat = (frag, uniforms = {}, more = {}) => new THREE.ShaderMaterial({ vertexShader: more.vert ?? VERT, fragmentShader: HEAD + frag, uniforms: { ...L, ...uniforms }, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
  const quad = new THREE.PlaneGeometry(1, 1), shop_ = new THREE.Group(); stage.add(shop_);                    // everything that is the shop, in one group
  const wall_ = new THREE.Group(); shop_.add(wall_);
  const add = (m, order, parent = shop_, geo = quad) => { const o = new THREE.Mesh(geo, m); o.renderOrder = order; o.frustumCulled = false; parent.add(o); return o; };
  const put = (o, x, Y, w, h, r = 0) => { o.position.set(x, -Y, 0); o.scale.set(w, h, 1); o.rotation.z = r; };          // the middle of it at x, Y

  // ---------------------------------------------------------------- the room and the counter: both go on for ever, mirrored
  for (const n of ['room', 'counter']) { T[n].wrapS = THREE.MirroredRepeatWrapping; T[n].wrapT = n === 'room' ? THREE.MirroredRepeatWrapping : THREE.ClampToEdgeWrapping; T[n].needsUpdate = true; }
  const room = add(mat(`uniform sampler2D map; void main(){ vec2 p = vec2(vP.x * 6144. / 1536. + .5, 1. - (vP.y * -1728. + 432.) / 864.); vec3 c = texture2D(map, p).rgb; gl_FragColor = vec4(lit(c, 0.), 1.); ${END} }`, { map: { value: T.room } }), 0);
  put(room, 0, 432, 6144, 1728);
  const counter = add(mat(`uniform sampler2D map; void main(){ vec2 p = vec2(vP.x * 6144. / 1536. + .5, 1. - (.5 - vP.y) * 700. / 172.); vec3 c = texture2D(map, p).rgb; float below = smoothstep(130., 420., (.5 - vP.y) * 700.); c = mix(c, vec3(.004, .010, .035), below); gl_FragColor = vec4(lit(c, 0.), 1.); ${END} }`, { map: { value: T.counter } }), 50);
  put(counter, 0, COUNTER - 8 + 350, 6144, 700);

  // ---------------------------------------------------------------- white porcelain, made in the shader: a disc with a rim, a well and the window in its glaze
  const PLATE = `uniform float uTurn, uBlue, uFar; const float R1 = .665, R2 = .60;
    void main(){ vec2 q = vP * 2.; float r = length(q), px = fwidth(r); if (r > 1.) discard; vec2 d = q / max(r, 1e-4);
      float s = 0.; s += .34 * smoothstep(R1, .97, r); s += 1.5 * smoothstep(R2, (R1 + R2) * .5, r) * (1. - smoothstep((R1 + R2) * .5, R1 + .015, r)); s -= 1.7 * smoothstep(.945, .985, r); s += .05 * r;
      vec3 n = normalize(vec3(-d * s, 1.)); vec3 l = normalize(vec3(-.55, .62, .75)); float k = dot(n, l), sp = pow(max(0., dot(n, normalize(l + vec3(0., 0., 1.)))), 90.);
      vec3 c = mix(vec3(.45, .54, .72), vec3(.93, .955, 1.), smoothstep(.15, .92, k)); c += sp * .35 * smoothstep(.55, .7, r); c *= 1. - .10 * smoothstep(-.2, 1., dot(d, vec2(.6, -.7)) * r); c += .012 * (noise(q * 90.) - .5);
      float ring = smoothstep(.012 + px, .004, abs(r - .935)); c = mix(c, vec3(.05, .13, .48), ring * uBlue * .8);
      gl_FragColor = vec4(lit(c, 0.), 1. - smoothstep(1. - 1.5 * px, 1., r)); ${END} }`;
  const SHADOW = `uniform float uDark, uHard; void main(){ float r = length(vP * 2.); gl_FragColor = vec4(vec3(.02, .05, .15) * (.06 + .94 * uDay), uDark * (1. - smoothstep(uHard, 1., r))); ${END} }`;
  const shadow = (order, dark = .35, hard = .55, parent = shop_) => add(mat(SHADOW, { uDark: { value: dark }, uHard: { value: hard } }), order, parent);

  // ---------------------------------------------------------------- her letters: a wet brush in cobalt blue. Seven plates, seven syllables
  const SYL = ['ol', 'ly', 'ox', 'en', 'free', 'come', 'out', 'I', 'give', 'up', "it's", 'just', 'me', 'free?'], CW = 340, CH = 220, COLS = 6;
  const ink = document.createElement('canvas'); ink.width = CW * COLS; ink.height = CH * 3;
  { const g = ink.getContext('2d'), blot = kit.random(5); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    SYL.forEach((s, i) => { const x = (i % COLS + .5) * CW, y = floor(i / COLS) * CH + 142; g.font = `${s.length > 4 ? 82 : s.length > 2 ? 98 : 138}px hers`; g.fillStyle = '#1d3f9e'; g.fillText(s, x, y); g.lineWidth = 3; g.strokeStyle = '#122c7c'; g.strokeText(s, x, y); });
    g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 260; i++) { const x = blot() * ink.width, y = blot() * ink.height, r = 14 + 46 * blot(), q = g.createRadialGradient(x, y, 0, x, y, r), d = blot() < .55; q.addColorStop(0, d ? 'rgba(10,26,92,.55)' : 'rgba(92,132,222,.5)'); q.addColorStop(1, 'rgba(30,60,160,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }
  const inkTex = new THREE.CanvasTexture(ink); inkTex.colorSpace = THREE.SRGBColorSpace; inkTex.anisotropy = 4;
  const INK = `uniform sampler2D map; uniform vec4 uCell; uniform float uOn, uWash; uniform vec3 uTint; uniform float uRed;
    void main(){ vec4 c = texture2D(map, uCell.xy + vUv * uCell.zw); float w = vUv.x + .10 * (noise(vUv * vec2(9., 26.)) - .5); float a = c.a * (1. - smoothstep(uOn * 1.25 - .13, uOn * 1.25, w)); a *= 1. - uWash;
      vec3 k = mix(c.rgb, vec3(.30, .035, .03) * (.6 + 1.6 * c.b), uRed); gl_FragColor = vec4(lit(k, 0.), a * mix(.95, .8, uRed)); ${END} }`;
  const cell = (i) => new THREE.Vector4((i % COLS) / COLS, 1 - (floor(i / COLS) + 1) / 3, 1 / COLS, 1 / 3);
  const plates = [...Array(7)].map((_, i) => { const g = new THREE.Group(), w = new THREE.Group(); stage.add(g); shop_.add(w); const sh = shadow(46, .30, .35, w), p = add(mat(PLATE, { uTurn: { value: 0 }, uBlue: { value: 1 }, uFar: { value: 0 } }), 46.2, w);
    const red = add(mat(INK, { map: { value: inkTex }, uCell: { value: cell(0) }, uOn: { value: 0 }, uWash: { value: 0 }, uTint: { value: C(0) }, uRed: { value: 1 } }), 41, g), blue = add(mat(INK, { map: { value: inkTex }, uCell: { value: cell(0) }, uOn: { value: 0 }, uWash: { value: 0 }, uTint: { value: C(0) }, uRed: { value: 0 } }), 42, g); return { g, w, sh, p, red, blue }; });
  // which syllable on which plate, when: the words of notes.json, cut where the second note of a word begins
  const sung = [...N.parts['10_lead_wall'], ...N.parts['11_lead_sings'], ...N.parts['14_lead_close']].sort((a, b) => a[0] - b[0]);
  const LINES = N.lines.filter((l) => l.who === 'girl').map((l) => { const S = []; for (const [a, b, w] of l.words) { const two = { olly: ['ol', 'ly'], oxen: ['ox', 'en'] }[w]; if (!two) S.push([a, w]); else { const k = sung.filter((n) => n[0] > a + .06 && n[0] < b - .02)[0]; S.push([a, two[0]], [k ? k[0] : (a + b) / 2, two[1]]); } } return { from: l.words[0][0], to: l.words.at(-1)[1], syl: S }; });
  const lineAt = (t) => { let i = -1; while (i + 1 < LINES.length && LINES[i + 1].from <= t) i++; return i; };

  // ---------------------------------------------------------------- the ox. One picture, bent in the shader: the nose stands nearer than the ears, so he can look round
  // p is in pixels of his picture, Y up. He can lift his head, look round, blink; the body stays where the counter cuts it off. uS: how big his head is in this picture
  const OX = `uniform sampler2D map, uBlueMap, uMouths; uniform vec2 uLook, uSize, uEyeL, uEyeR, uNose; uniform float uBlink, uPix, uPaint, uLift, uS, uEyes, uWarm, uMouth; float m = 0.;
    vec4 him(vec2 q){ vec2 u = q / uSize; vec4 c = texture2D(map, u); if (m > 0.) c = mix(c, texture2D(uBlueMap, u), m);
      if (uMouth > .5) { vec2 z = (q - uNose) / uS + vec2(778., 285.); vec2 v = (z - vec2(560., 84.)) / vec2(440., 420.), e = clamp(v, .012, .988), w = vec2(e.x + step(1.5, uMouth), e.y + 1.) * .5; vec4 k = texture2D(uMouths, w); if (v.x > 0. && v.x < 1. && v.y > 0. && v.y < 1.) { float f = smoothstep(0., .09, v.x) * smoothstep(1., .91, v.x) * smoothstep(1., .90, v.y) * smoothstep(.0, .03, v.y); if (uS < .9) f *= mix(1. - smoothstep(104., 122., abs(z.x - 778.)), 1., smoothstep(236., 310., z.y)); if (m > 0.) k = mix(k, texture2D(uMouths, w - vec2(0., .5)), m); k.a = z.y < 222. || uS > .9 ? k.a : max(k.a, c.a); c = mix(c, k, f * (uS > .9 ? 1. : k.a)); } } return c; }
    void main(){ vec2 p = vUv * uSize; if (uPix > 0.) p = (floor(p / uPix) + .5) * uPix;
      float head = 1. - smoothstep(.72, 1.25, length((p - uNose - vec2(-6., 185.) * uS) / vec2(330., 400.) / uS)); head = max(head, smoothstep(275., 355., (p.y - uNose.y) / uS));
      vec2 a = (p - uNose) / vec2(165., 145.) / uS, b = (p - uNose - vec2(0., 270.) * uS) / vec2(230., 205.) / uS; float d = exp(-dot(a, a)) + .55 * exp(-dot(b, b));
      float wet = 0.; if (uPaint > 0.) { float n = noise(p / 46.) * .6 + noise(p / 13.) * .3 + noise(vec2(p.x / 9., p.y / 60.)) * .35; float edge = uPaint - (p.y - 180.) / 600. - .16 * (n - .6); m = smoothstep(0., .012, edge); wet = m * (1. - smoothstep(.010, .035, edge)); }
      vec2 q = p - uLook * d - vec2(0., uLift * head); vec4 c = him(q); if (uS > .9 && p.y > 219. && c.a < .99) { vec4 c2 = him(vec2(q.x, max(q.y, 234.))); c = vec4(mix(c2.rgb, c.rgb, c.a), max(c.a, c2.a)); } if (c.a < .01) discard; float shine = 0.;
      for (int i = 0; i < 2; i++) { vec2 e = i == 0 ? uEyeL : uEyeR; vec2 z = (q - e) / vec2(30., 23.) / uS; float o = dot(z, z); if (o < 1.6) { float lid = 1.15 - 2.5 * uBlink + .22 * z.x * z.x; float k = smoothstep(lid - .15, lid + .15, z.y) * (1. - smoothstep(1.05, 1.6, o)); vec3 fur = him(q + vec2(0., 50. * uS)).rgb; c.rgb = mix(c.rgb, fur * .8, k); float line = (1. - smoothstep(.06, .22, abs(z.y - lid))) * (1. - smoothstep(.8, 1.25, o)); c.rgb *= 1. - .8 * line * step(.05, uBlink); shine += (1. - k) * (1. - smoothstep(.35, .62, o)) * (.12 + .88 * smoothstep(.10, .26, dot(z * vec2(.62, 1.5), z * vec2(.62, 1.5)))) + (1. - k) * .9 * (1. - smoothstep(.0, .03, dot(z - vec2(-.22, .30), z - vec2(-.22, .30)))); } }
      c.rgb = mix(c.rgb, vec3(.015, .05, .34), wet * .9);
      vec3 k = lit(c.rgb, uWarm * smoothstep(-.1, .5, dot(normalize(p - uNose + 1.), vec2(-.9, .3)))); k += vec3(.55, .78, 1.) * shine * uEyes; gl_FragColor = vec4(k, c.a); ${END} }`;
  const oxMat = (map, w, h, eL, eR, nose, S) => mat(OX, { map: { value: map }, uBlueMap: { value: T.blue }, uMouths: { value: T.mouths }, uMouth: { value: 0 }, uLook: { value: V2(0, 0) }, uSize: { value: V2(w, h) }, uBlink: { value: 0 }, uPix: { value: 0 }, uPaint: { value: 0 }, uEyeL: { value: eL }, uEyeR: { value: eR }, uNose: { value: nose }, uLift: { value: 0 }, uS: { value: S }, uEyes: { value: 0 }, uWarm: { value: 0 } });
  const ox = add(oxMat(T.ox, 1536, 1024, V2(620, 510), V2(921, 512), V2(778, 285), 1), 51), stands = add(oxMat(T.stands, 1024, 1152, V2(432, 850), V2(605, 849), V2(525, 732), .575), 36);

  // ---------------------------------------------------------------- his words: breath on the shop window, written into with a finger
  const HIS = ["I'M OVER HERE", "I'M HERE"], hw = 1024, hh = 200, hc = document.createElement('canvas'); hc.width = hw; hc.height = hh * 2; const hisAt = [];
  { const g = hc.getContext('2d'); g.font = '150px his'; g.textAlign = 'left'; g.fillStyle = '#fff'; HIS.forEach((s, i) => { const w = g.measureText(s).width, x = (hw - w) / 2; g.fillText(s, x, hh * i + 148); hisAt.push(s.split(' ').map((_, k, a) => (x + g.measureText(a.slice(0, k + 1).join(' ')).width + 8) / hw)); }); }
  const hisTex = new THREE.CanvasTexture(hc);
  const fog = add(mat(`uniform sampler2D map; uniform float uOn, uAge, uRow; void main(){ vec2 q = vP * 2.; vec2 z = q * vec2(2.5, 1.); float n = noise(z * 2.2 + 7.) * .55 + noise(z * 5.) * .30 + noise(z * 11.) * .15; float r = length(q * vec2(.84, 1.05)) + .30 * (n - .5); r = max(r, smoothstep(.80, 1., abs(q.x)) + .30 * (n - .5)); float grow = min(1., .55 + .45 * smoothstep(0., .35, uAge));
      float a = (1. - smoothstep(.62 * grow, .98 * grow, r)); vec2 w = vec2(vUv.x, (1. - uRow + clamp((vUv.y - .5) * 1.75 + .5, 0., 1.)) * .5); float m = texture2D(map, w).a * (1. - smoothstep(uOn - .012, uOn, vUv.x)) * (1. - smoothstep(1.45, 2.0, uAge + .5 * (n - .5))); float fade = 1. - smoothstep(1.7, 2.5, uAge + .8 * (n - .5));
      vec3 c = mix(vec3(.62, .73, .92), vec3(.80, .87, .98), n) ; c = mix(c, vec3(.012, .022, .07), m * .94); gl_FragColor = vec4(lit(c, 0.), a * fade * .95); ${END} }`, { map: { value: hisTex }, uOn: { value: 0 }, uAge: { value: 9 }, uRow: { value: 0 } }), 60);

  // ---------------------------------------------------------------- many small things in one go: china, cups, props. Each has a pivot it hangs from or stands on
  const things = await kit.json('media/things.json'), girls = await kit.json('media/girl.json'), finals = await kit.json('media/final.json'), TT = await kit.texture('things.webp'), big = (n) => things.pieces[n];
  function crowd(max, order, sh = null) {
    const SW = things.size[0], SH = things.size[1];
    const g = new THREE.InstancedBufferGeometry(); g.index = quad.index; g.setAttribute('position', quad.attributes.position); g.setAttribute('uv', quad.attributes.uv); const A = {}; for (const [n, k] of [['aUV', 4], ['aPos', 4], ['aMove', 4], ['aLight', 2]]) { A[n] = new THREE.InstancedBufferAttribute(new Float32Array(max * k), k); A[n].setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, A[n]); }
    const vert = (o) => `attribute vec4 aUV, aPos, aMove; attribute vec2 aLight; varying vec2 vUv, vP, vL; varying float vPick; void main(){ vUv = aUV.xy + uv * aUV.zw; vP = position.xy; vL = aLight; vec2 p = (uv - aMove.yz) * aPos.zw; float c = cos(aMove.x), s = sin(aMove.x); p = vec2(p.x * c - p.y * s, p.x * s + p.y * c); gl_Position = projectionMatrix * modelViewMatrix * vec4(p + vec2(aPos.x, -aPos.y) + vec2(${o}), 0., 1.); }`;
    if (sh) { const m = add(mat(`uniform sampler2D map; void main(){ vec2 e = smoothstep(vec2(.5), vec2(.44), abs(vP.xy)); float a = texture2D(map, vUv, 1.4).a * e.x * e.y; gl_FragColor = vec4(vec3(.10, .17, .34) * (.06 + .94 * uDay), a * ${sh[2]}); ${END} }`, { map: { value: TT } }, { vert: vert(`${sh[0]}., ${sh[1]}.`) }), order - .5, shop_, g); m.name = 'shadow'; }
    const mesh = add(mat(`uniform sampler2D map; varying vec2 vL; void main(){ vec4 c = texture2D(map, vUv); if (c.a < .02) discard; vec2 q = vP * 2.; float in_ = exp(-dot(q, q) * 1.1); vec3 k = lit(c.rgb, vL.x * in_ * 1.25); k += vL.y * smoothstep(.55, .95, c.b) * .5; gl_FragColor = vec4(k, c.a); ${END} }`, { map: { value: TT } }, { vert: vert('0., 0.') }), order, shop_, g);
    let n = 0; const Q = { mesh, begin() { n = 0; }, count: () => n,
      put(name, x, Y, h, { rot = 0, px = .5, py = 0, glow = 0, glint = 0, flip = 1, wide = 1 } = {}) { if (n >= max) return; const b = big(name), w = h * b[2] / b[3] * wide; A.aUV.setXYZW(n, (b[0] + (flip < 0 ? b[2] : 0)) / SW, 1 - (b[1] + b[3]) / SH, flip * b[2] / SW, b[3] / SH); A.aPos.setXYZW(n, x, Y, w, h); A.aMove.setXYZW(n, rot, flip < 0 ? 1 - px : px, py, 0); A.aLight.setXY(n, glow, glint); n++; },
      end() { g.instanceCount = n; for (const k in A) { A[k].needsUpdate = true; } mesh.visible = n > 0; } }; return Q;
  }
  const halos = [...Array(14)].map(() => { const o = add(mat(`uniform float uA; void main(){ float r = length(vP * 2.); gl_FragColor = vec4(vec3(1., .70, .34) * uA * pow(max(0., 1. - r), 2.6), 1.); ${END} }`, { uA: { value: 0 } }), 9.8); o.material.blending = THREE.AdditiveBlending; return o; });
  const shelf = crowd(190, 10, [9, -7, .42]), front = crowd(8, 45, [7, -6, .4]), hang = crowd(40, 53, [6, -8, .35]), desk = crowd(20, 56);
  // what stands on the shelves: four boards on each side, mirrored outwards like the room itself
  const HIGH = [['pot-1', 92], ['pot-2', 112], ['pot-3', 92], ['pot-4', 88], ['pot-5', 112], ['pot-6', 74], ['pot-7', 110], ['pot-8', 100]], LOW = [['low-1', 42], ['low-2', 66], ['low-3', 28], ['cup-6', 52], ['jug-1', 50], ['cup-4', 44], ['cup-3', 42]], STOCK = [];
  { const units = [[-768, -324, 1], [310, 768, 1], [-1212, -768, 2], [768, 1226, 2]]; let last = '';
    units.forEach(([a, b, far]) => [312, 446, 597, 748].forEach((Y, row) => { const list = row === 2 ? LOW : HIGH; let x = a + 16 + rnd() * 18;
      for (let guard = 0; guard < 30; guard++) { let q = list[floor(rnd() * list.length)]; if (q[0] === last) q = list[(list.indexOf(q) + 1) % list.length]; last = q[0]; const h = q[1] * (.94 + .1 * rnd()), w = h * big(q[0])[2] / big(q[0])[3]; if (x + w > b - 8) break; STOCK.push({ n: q[0], x: x + w / 2, Y: Y + 1, h, w, amp: .55 + .9 * rnd(), ph: rnd() * TAU, high: list === HIGH, far, flip: rnd() < .4 ? -1 : 1, wait: 0 }); x += w + 8 + rnd() * 26; }
      if (row === 1) for (let k = 0, m = 6; k < m; k++) STOCK.push({ n: 'cup-' + (1 + floor(rnd() * 5)), x: a + 40 + (b - a - 80) * k / (m - 1), Y: Y + 24, h: 46, hook: true, amp: .6 + .8 * rnd(), ph: rnd() * TAU, far }); })); }
  for (const q of STOCK) q.wait = abs(q.x) / 1536 * .055;                             // the thump runs outwards along the boards
  const POTS = STOCK.filter((q) => q.high && q.far === 1 && q.Y < 700).sort((a, b) => a.x - b.x); POTS.forEach((q, i) => { q.pot = i; });

  // ---------------------------------------------------------------- the last picture of the scene before: it turns out to be painted on a plate
  const disc = add(mat(`uniform sampler2D map; uniform float uFlat, uAsp, uZoom, uRim; void main(){ vec2 q = vP * 2.; float r = length(q), px = fwidth(r); if (r > 1.) discard; vec2 d = q / max(r, 1e-4); vec2 u = q * uZoom; vec2 t = vec2(u.x / uAsp, u.y) * .5 + .5; vec3 c = texture2D(map, clamp(t, 0., 1.)).rgb;
      float g = dot(c, vec3(.3, .55, .15)); g = pow(g, .45); vec3 b = mix(vec3(.02, .06, .30), vec3(.20, .36, .80), smoothstep(.1, .55, g)); b = mix(b, vec3(.93, .955, 1.), smoothstep(.45, .85, g + .12 * (noise(q * 40.) - .5))); c = mix(c, b, uFlat);
      float s = .34 * smoothstep(.70, .97, r) + 1.3 * smoothstep(.66, .69, r) * (1. - smoothstep(.69, .73, r)) - 1.7 * smoothstep(.945, .985, r); vec3 n = normalize(vec3(-d * s, 1.)), l = normalize(vec3(-.55, .62, .75)); float k = dot(n, l); vec3 w = mix(vec3(.45, .54, .72), vec3(.93, .955, 1.), smoothstep(.15, .92, k)) + .35 * pow(max(0., dot(n, normalize(l + vec3(0, 0, 1)))), 90.);
      float rim = smoothstep(.695, .705, r) * uRim; c = mix(c * mix(vec3(1.), w / .93, uRim), w, rim); float lines = smoothstep(.012 + px, .004, abs(r - .935)) + smoothstep(.010 + px, .003, abs(r - .735)) + .8 * smoothstep(.25, .32, sin(atan(q.y, q.x) * 26.) * .5 + .02) * smoothstep(.045, .03, abs(r - .835)); c = mix(c, vec3(.05, .13, .48), clamp(lines, 0., 1.) * uRim * .85);
      gl_FragColor = vec4(mix(c, mix(lit(c, 0.), c * (.25 + .75 * uDay), .7), uFlat), 1. - smoothstep(1. - 1.5 * px, 1., r)); ${END} }`, { map: { value: before.texture }, uFlat: { value: 0 }, uAsp: { value: 2 }, uZoom: { value: 1 }, uRim: { value: 0 } }), 90), discShadow = shadow(52, .5, .2);

  // ================================================================ the girl. She is ink: she can only be where there is glaze
  const GIRL1 = girls.pieces.me[3], where_ = (n) => finals.pieces[n] ? [finals, 379] : [girls, GIRL1], gsize = (n) => { const [g, one] = where_(n), b = g.pieces[n]; return [b[2] / one, b[3] / one]; };        // sizes: she, standing with open arms, is 1 high
  const gcell = (n, flip = 1) => { const g = where_(n)[0], b = g.pieces[n], [W, H] = g.size; return new THREE.Vector4((b[0] + (flip < 0 ? b[2] : 0)) / W, 1 - (b[1] + b[3]) / H, flip * b[2] / W, b[3] / H); };
  // on a flat thing, cut off by a round edge if there is one (uClip: middle and radius in units of the drawing)
  const FLAT = `uniform sampler2D map; uniform vec4 uCell, uClip; uniform float uOn, uFade; void main(){ if (uClip.w > 0. && length((vUv - uClip.xy) * vec2(uClip.z, 1.)) > uClip.w) discard; vec4 c = texture2D(map, uCell.xy + vUv * uCell.zw); float w = 1. - vUv.y + .22 * (noise(vUv * 14.) - .5); c.a *= (1. - smoothstep(uOn * 1.3 - .16, uOn * 1.3, w)) * uFade; gl_FragColor = vec4(lit(c.rgb, 0.), c.a); ${END} }`;
  const drawing = (order, parent) => add(mat(FLAT, { map: { value: T.girl }, uCell: { value: gcell('me') }, uClip: { value: new THREE.Vector4(0, 0, 1, 0) }, uOn: { value: 1 }, uFade: { value: 1 } }), order, parent);
  const draws = (o, n, x, Y, h, { flip = 1, rot = 0, on = 1, fade = 1 } = {}) => { const [w1, h1] = gsize(n), u = o.material.uniforms; o.visible = fade > 0 && on > 0; u.uCell.value.copy(gcell(n, flip)); u.uOn.value = on; u.uFade.value = fade; o.scale.set(w1 * h, h1 * h, 1); o.rotation.z = rot; o.position.set(x - sin(rot) * h1 * h / 2, -(Y - cos(rot) * h1 * h / 2), 0); };      // feet at x, Y
  const RUN = ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6'].filter((n) => girls.pieces[n]), run = (t) => RUN[N.count('03_hats', t) % RUN.length], runs = (t, per = BEAT / 3) => RUN[floor(t / per) % RUN.length];
  for (const P of plates) P.girl = drawing(46.4);
  // round a cup: x on the cup becomes an angle
  const CUP = { mid: -.1175, r: .380, base: .20, tall: .62 }, aspect = big('teacup')[2] / big('teacup')[3];
  const onCup = add(mat(`uniform sampler2D map; uniform sampler2D uCup; uniform vec4 uCell, uOf; uniform float uTh, uWd, uHt, uBase; void main(){ float x = vP.x * 2.; if (abs(x) > .985) discard; float on = texture2D(uCup, uOf.xy + vec2(.5 + ${CUP.mid.toFixed(4)} + x * ${CUP.r.toFixed(4)}, vUv.y) * uOf.zw).a; float ph = asin(x); vec2 q = vec2((ph - uTh) / uWd + .5, (vUv.y - uBase - .055 * (1. - cos(ph))) / uHt); if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) discard; vec4 c = texture2D(map, uCell.xy + q * uCell.zw); gl_FragColor = vec4(lit(c.rgb * (.75 + .25 * cos(ph)), 0.), c.a * on * smoothstep(1.52, 1.25, abs(ph))); ${END} }`, { map: { value: T.girl }, uCup: { value: TT }, uOf: { value: new THREE.Vector4(big('teacup')[0] / things.size[0], 1 - (big('teacup')[1] + big('teacup')[3]) / things.size[1], big('teacup')[2] / things.size[0], big('teacup')[3] / things.size[1]) }, uCell: { value: gcell('call') }, uTh: { value: 0 }, uWd: { value: 1 }, uHt: { value: .6 }, uBase: { value: .2 } }), 57);
  function cupWith(t, x, Y, h, rot, who) {                                            // who: null or { n, th, flip, up }
    desk.put('teacup', x, Y, h, { rot, wide: 1 }); onCup.visible = !!who && abs(who.th) < 1.9; if (!onCup.visible) return; const W = h * aspect, u = onCup.material.uniforms, [w1, h1] = gsize(who.n), tall = CUP.tall; u.uCell.value.copy(gcell(who.n, who.flip ?? 1)); u.uTh.value = who.th; u.uHt.value = h1 * tall; u.uWd.value = w1 * tall * h / (CUP.r * W); u.uBase.value = CUP.base + (who.up ?? 0);
    onCup.scale.set(2 * CUP.r * W, h, 1); onCup.rotation.z = rot; onCup.position.set(x + CUP.mid * W - sin(rot) * h / 2, -(Y - cos(rot) * h / 2), 0);
  }
  // what she does on the cup: comes round from behind, stands and calls while she sings, goes round to the back again. That is where she is whenever he answers
  const HERS = N.lines.filter((l) => l.who === 'girl');
  const OUT = .74, IN = .92;
  function herself(t) {
    let i = HERS.findLastIndex((l) => l.words[0][0] <= t); const l = HERS[i], nx = HERS[i + 1], n = N.last('11_lead_sings', t) ?? { age: 9 }, up = n.age < .2 ? .035 * sin(PI * n.age / .2) : 0, z = l ? l.words.at(-1)[1] + .1 : -9, a = nx ? nx.words[0][0] : 999, room = a - z;
    if (l && t < z) { const w = l.words.filter((q) => q[0] <= t).at(-1), k = w[2]; if (t > w[1] + .45) return { n: 'listen', th: -.05 }; return { n: k === 'olly' ? 'call' : k === 'oxen' ? 'look' : k === 'free' || k === 'come' ? 'call' : k === 'out' ? 'under' : k === "it's" || k === 'just' || k === 'me' ? 'me' : k === 'I' || k === 'give' ? 'listen' : 'sit', th: -.12 + (k === 'out' || k === 'oxen' ? .10 : 0), up }; }
    if (l && room < OUT + IN - .1) return { n: l.words.at(-1)[2] === 'up' ? 'sit' : l.words.at(-1)[2] === 'me' ? 'me' : 'listen', th: -.12 };
    if (l && t < z + OUT) { const u = step(z, z + OUT, t); return { n: runs(t), th: lerp(-.12, 1.95, u) }; }
    if (t > a - IN) { const u = step(a - IN, a, t); return { n: runs(t), th: lerp(-1.95, -.12, 1 - (1 - u) ** 2) }; } return null;
  }

  // ================================================================ the cup that breaks (94.376). Nine shards, each lands on its own note
  const T0 = N.parts['05_cup/knock'][0][0], LAND = N.parts['05_cup/shards'].map((n) => n[0]).sort((a, b) => a - b), SEEDS = [[.10, .84], [.50, .97], [.84, .86], [.95, .46], [.03, .42], [.43, .47], [.80, .42], [.24, .04], [.66, .04]];
  const tcell = big('teacup'), shards = SEEDS.map((q, i) => add(mat(`uniform sampler2D map; uniform vec4 uCell; uniform vec2 uMe, uS[9]; uniform float uAsp; void main(){ vec2 v = vUv + .035 * vec2(noise(vUv * 11.) - .5, noise(vUv * 11. + 5.) - .5); vec2 k = vec2(uAsp, 1.); float d = distance(v * k, uMe * k), o = 9.; for (int i = 0; i < 9; i++) { float e = distance(v * k, uS[i] * k); if (e > d + .0001) o = min(o, e); else if (e < d - .0001) discard; } vec4 c = texture2D(map, uCell.xy + vUv * uCell.zw); if (c.a < .05) discard; c.rgb = mix(c.rgb, vec3(.98, .97, .93), 1. - smoothstep(.012, .034, o - d)); gl_FragColor = vec4(lit(c.rgb, 0.), c.a); ${END} }`,
    { map: { value: TT }, uCell: { value: new THREE.Vector4(tcell[0] / things.size[0], 1 - (tcell[1] + tcell[3]) / things.size[1], tcell[2] / things.size[0], tcell[3] / things.size[1]) }, uMe: { value: V2(...q) }, uS: { value: SEEDS.map((z) => V2(...z)) }, uAsp: { value: aspect } }), 57 + i * .01));
  const herShard = drawing(58);
  function broken(t, x, Y, h) {                                                       // t >= T0
    const W = h * aspect; let mainX = x, mainY = Y; shards.forEach((o, i) => { const q = SEEDS[i], on = LAND[min(i, LAND.length - 1)], T_ = max(.12, on - T0) * (i === 5 ? .8 : 1) + (i === 5 ? .12 : 0), u = clamp((t - T0) / T_), px = (q[0] - .5) * W, py = (q[1]) * h, out = i === 5 ? 0 : (q[0] - .5) * 2.1 * W + (i % 2 ? 1 : -1) * 26, endY = i === 5 ? -26 : (i * 37 % 40) - 34, r = i === 5 ? .10 : (i % 2 ? 1 : -1) * (.6 + .23 * (i % 4)), after = max(0, t - T0 - T_), rock = u < 1 ? 0 : .13 * exp(-after / .22) * sin(after * 31);
      const cx = x + px + out * u, cY = lerp(Y - py, Y + endY - h * .10, u * u) - 120 * u * (1 - u) * (i === 5 ? .3 : 1), flat = i === 5 ? 1 : lerp(1, .62, u); o.visible = true;
      const c = cos(r * u + rock), s_ = sin(r * u + rock), dx = -(q[0] - .5) * W, dy = -(q[1] - .5) * h * flat; o.scale.set(W, h * flat, 1); o.rotation.z = r * u + rock; o.position.set(cx + dx * c - dy * s_, -(cY) + dx * s_ + dy * c, 0); if (i === 5) { mainX = cx; mainY = cY; } });
    return [mainX, mainY];
  }

  // ================================================================ the record player: the song begins on it
  const PL = { R: 118 }, wood = add(mat(`uniform sampler2D map; uniform float uA; void main(){ vec3 c = texture2D(map, vec2(vP.x * 2., .50 + .02 * vUv.y)).rgb; c = mix(vec3(.006, .015, .050), vec3(.013, .033, .10), .5 * noise(vec2(vP.x * 18., vP.y * 420.)) + .5 * noise(vec2(vP.x * 50., vP.y * 1500.))) + c * .25; gl_FragColor = vec4(lit(c, 0.), uA); ${END} }`, { map: { value: T.counter }, uA: { value: 1 } }), 50.5);
  const BOX = `uniform vec2 uSz; uniform float uSide; void main(){ vec2 p = vP * uSz; vec2 q = abs(p) - uSz * .5 + 16.; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - 16.; float px = fwidth(d); vec3 c = mix(vec3(.80, .85, .95), vec3(.93, .955, 1.), vUv.y); c = mix(c, c * .78, uSide); c = mix(c, vec3(.05, .13, .48), smoothstep(1.6 + px, 1.2, abs(d + 9.)) * .8); gl_FragColor = vec4(lit(c, 0.), 1. - smoothstep(-px, px, d)); ${END} }`;
  const boxSide = add(mat(BOX, { uSz: { value: V2(1, 1) }, uSide: { value: 1 } }), 54), boxTop = add(mat(BOX, { uSz: { value: V2(1, 1) }, uSide: { value: 0 } }), 54.1), boxShade = shadow(53.9, .5, .3), dishG = new THREE.Group(), mould = shadow(54.2, .8, .93), dish = add(mat(`uniform sampler2D map; uniform float uSpin; void main(){ vec4 c = texture2D(map, vUv); if (c.a < .02) discard; vec2 q = vP * 2.; float an = atan(q.y, q.x) + uSpin; float gl = pow(max(0., cos(an * 2. - 1.6)), 14.) * smoothstep(.3, .9, length(q)); gl_FragColor = vec4(lit(c.rgb + .10 * gl, 0.), c.a); ${END} }`, { map: { value: T.dish }, uSpin: { value: 0 } }), 0, dishG), onDish = drawing(55); shop_.add(dishG); dish.renderOrder = 54.5;
  function player(t, x, Y, tilt) {                                                    // tilt 1: seen from above, 0.2: seen from the shop
    const R = PL.R, sc = N.last('20_scratch', t), jerk = sc && t < 122.3 ? sc.i % 2 : 0, angle = t < 121.63 ? -TAU * t / BAR : -TAU * 121.63 / BAR + (sc && t < 122.182 ? (jerk ? -1 : 1) * 1.3 * step(0, .07, sc.age) - .65 : -TAU * (t - 122.182) / BAR), bw = 340, bd = 296 * tilt, side = 46 * (1 - tilt) + 5; dishG.position.set(x - 22, -Y, 0); dishG.scale.set(1, tilt, 1); dish.scale.set(2.195 * R, 2.195 * R, 1); dish.rotation.z = angle; dish.material.uniforms.uSpin.value = angle;
    put(boxTop, x, Y, bw, bd); boxTop.material.uniforms.uSz.value.set(bw, bd); put(boxSide, x, Y + bd / 2 + side / 2 - 10, bw, side + 20); boxSide.material.uniforms.uSz.value.set(bw, side + 20); put(boxShade, x + 6, Y + 14 + side, bw * 1.18, bd * 1.24 + 20); put(mould, x - 22, Y + 5 * tilt + 3, 2 * R + 10, (2 * R + 10) * tilt);
    const n = runs(t, BEAT / 4), vis = tilt > .45; if (vis) draws(onDish, n, x - 22, Y + R * .90 * tilt, R * .47, { fade: smooth(.45, .7, tilt) }); else onDish.visible = false;
    if (tilt > .3 || !view.phone && x < view.mid - 470) desk.put('arm', x + R + 14, Y - 96 * tilt, 196 * max(.16, tilt), { rot: -.30, px: .28, py: .93 });
  }

  // ================================================================ one second of the song
  const view = { s: 1, W: 1536, H: 800, l: 0, r: 0, t: 0, b: 0, phone: false };
  // the free part of the window. While the text about the song slides in (f.inside), the kit's safe jumps halfway; here it glides
  function free(f) {
    const S = f.safe, e = smooth(0, 1, f.inside ?? 0), phone = size.w < size.h * .9, side = phone ? 300 : size.w > 1900 ? 840 : 540; let w = S.w, h = S.h;
    if (phone) h = S.h < size.h * .55 ? lerp(S.h + side, S.h, e) : lerp(S.h, S.h - side, e); else w = S.w < size.w - 8 ? lerp(size.w, S.w, e) : lerp(S.w, S.w - side, e); return { x: S.x, y: S.y, w, h, phone };
  }
  function look(f, cx = 0, cY = 400, H = 800, Wmin = 540) {
    const S = free(f), phone = S.phone, sw = S.w, sh = S.h, s = min(sh / H, sw / (Wmin * H / 800)), sx = S.x + sw / 2, sy = S.y + sh / 2; view.s = s; view.W = sw / s; view.H = sh / s; view.mid = cx; view.phone = phone; view.top = cY - view.H / 2;
    cam.left = view.l = cx - sx / s; cam.right = view.r = cx + (size.w - sx) / s; view.t = cY - sy / s; view.b = cY + (size.h - sy) / s; cam.top = -view.t; cam.bottom = -view.b; cam.updateProjectionMatrix();
  }
  const kickHop = (t, wait = 0) => { const k = N.last('01_kick', t - wait); if (!k) return 0; const u = k.age / .19; return u < 1 ? k.v * 4 * u * (1 - u) : 0; };

  const LAID = [[-520, -96, 84], [-345, -92, 90], [-455, 92, 66], [-318, 100, 58], [330, -112, 68], [362, 74, 114], [510, -92, 80]];     // where the seven plates lie round the record at first
  // seven plates, seven syllables. where: 'wall' (plates), 'dish' (round the record) or 'platter'
  function words(t, where, g = {}) {
    const i = lineAt(t), l = LINES[i], shown = l && t < l.to + 3.6, give = l && l.syl[0][1] === 'come', gaps = [0, 0, 1, 1, 2, 2, give ? 2 : 2.6], z = view.H / 800; const link = view.l + (view.phone ? 108 : size.w > 1900 ? 172 : 124) / view.s, right = view.mid + view.W / 2 - 8 * z; let sp = min(200 * z, (right - link) / 7.16), rows = 1, mid = max(view.mid, link + 3.55 * sp); if (sp < 84 * z) { rows = 2; sp = min(158 * z, (right - link) / 4); mid = right - 2 * sp; } const D = sp * (rows > 1 ? .95 : .80), back = t > 69.2 && t < 69.82;
    for (let p = 0; p < 7; p++) {
      const P = plates[p], row = rows > 1 && p > 3 ? 1 : 0, col = rows > 1 ? (row ? p - 4 + .5 : p) : p, n = rows > 1 ? 4 : 7; let s = shown ? l.syl[p] : null, age = s ? t - s[0] : -1; if (back) { s = p === 6 ? [69.27, 'free'] : null; age = p === 6 ? t - 69.27 : -1; }
      let x = (row ? view.mid : mid) + (col - (n - 1) / 2) * sp + (rows > 1 ? 0 : (gaps[p] - 1.3) * sp * .10), Y = view.top + (rows > 1 ? D * .56 + row * sp * .98 : D * .62) + 8 * z, k = D, r = 0; const hop = kickHop(t, .02 * abs(p - 3)) * 3, hit = s && age >= 0 && age < 1 ? exp(-age / .16) * sin(age * 34) * .055 : 0, sway = .012 * sin(t * 1.1 + p * 2.1);
      const over = view.H < 700 && t > 20 ? 12 : t > 20 ? 6.05 : 0; P.sh.renderOrder = 46 + over; P.p.renderOrder = 46.2 + over; P.girl.renderOrder = 46.4 + over; P.w.visible = where !== 'platter'; const u = t > 12 ? 1 : inout(step(4.9 + p * .545, 6.1 + p * .545, t)), low = 1 - u, q = LAID[p], ph = view.phone, qx = g.px + q[0], qy = g.py + q[1] * (g.tilt ?? 0) - 2.4 * N.hit('03_hats', t, .06) * (p % 2), wY = Y - hop;
      P.w.position.set(lerp(qx, x, u), -(lerp(qy, wY, u) - 60 * sin(PI * u)), 0); P.w.rotation.z = hit + sway * u; { const d = lerp(q[2] * 2, D, u); P.w.scale.set(d, d * lerp(max(.2, g.tilt ?? 1), 1, u), 1); } if (low > .02) { P.sh.renderOrder = 55.2 + p * .01; P.p.renderOrder = 55.3 + p * .01; } put(P.sh, .05 + .05 * sin(PI * u), .075 + .14 * sin(PI * u), 1.12, 1.12); put(P.p, 0, 0, 1, 1);
      if (where !== 'wall') { const a = PI / 2 + (3 - p) * g.da, q = g.gap ? (gaps[p] - 1.3) * g.gap : 0; if (g.rows) { const c = p < 4 ? p - 1.5 : p - 5; x = g.x + c * g.sp + (p < 4 ? (p > 1 ? 1 : -1) * g.sp * .10 : 0) + (p > 5 ? g.sp * .12 : 0); r = -c * (p < 4 ? .055 : .05); Y = g.Y + (p < 4 ? 0 : g.sp * .92) + c * c * g.sp * .035; k = g.D; } else { x = g.x + cos(a - q) * g.rx; Y = g.Y - sin(a - q) * g.ry; k = g.D; r = (a - q - PI / 2) * g.lean; } P.g.rotation.z = r + hit; } else P.g.rotation.z = P.w.rotation.z;
      P.red.renderOrder = where === 'wall' ? 46.6 + over : 56.6; P.blue.renderOrder = where === 'wall' ? 46.8 + over : where === 'dish' ? 56.8 : 67; P.g.position.set(x, -(where === 'wall' ? Y - hop : Y), 0); P.g.scale.set(k, k, 1); const w = 1.28, h = w * CH / CW;
      for (const [o, dy, dx] of [[P.red, .075, .03], [P.blue, 0, 0]]) { put(o, dx, dy, w, h); const u = o.material.uniforms, on = s && age >= 0; o.visible = !!on && (o === P.blue || (t > at(77) && t < at(85))); if (on) { u.uCell.value.copy(cell(SYL.indexOf(where === 'platter' && s[1] === 'free' ? 'free?' : s[1]))); u.uOn.value = back ? 1 : o === P.blue ? step(0, .13, age) : step(.03, .2, age); u.uWash.value = back ? 1 - step(0, .5, age) ** 2 : t > 184 ? 0 : smooth(3.2, 3.6, t - l.to); } }
    }
  }
  // between the lines she looks for him behind the empty plates: every plate is a small round window into the glaze
  function portholes(t, from, to) {
    for (const P of plates) P.girl.visible = false; if (t < from || t >= to) return; const b = (t - from) / BEAT, leg = floor(b / 16), u = b - leg * 16, dir = leg % 2 ? -1 : 1, i = floor(u / 2), v = u / 2 - i, pos = i - 1 + (v < .62 ? 0 : smooth(.62, 1, v)) + (i === 0 && v < .62 ? 0 : 0), moving = v >= .6 || i === 0, k = dir > 0 ? pos : 6 - pos, name = moving ? runs(t, BEAT / 4) : ['look', 'listen', 'under', 'look', 'call', 'under', 'listen', 'look'][i];
    plates.forEach((P, j) => { const d = P.w.scale.x, next = plates[min(6, j + 1)], gap = abs(plates[1].w.position.x - plates[0].w.position.x), x = (k - j) * gap; if (abs(x) > gap || view.phone && floor(k) !== j && abs(x) > d * .7) return; const h = d * .74, [w1, h1] = gsize(name), up = moving ? 5 * abs(sin(PI * u * 4)) : 0; draws(P.girl, name, P.w.position.x + x, -P.w.position.y + d * .38 - up, h, { flip: dir }); const c = P.girl.material.uniforms.uClip.value; c.set(.5 - x / (w1 * h), ((d * .38 - up)) / (h1 * h), w1 / h1, d * .465 / (h1 * h)); });
  }
  // the piano is a light inside the porcelain: low notes on the left, high ones on the right
  const PIANO = ['17_ep', '18_ep_alone/tune', '18_ep_alone/left', '19_ep_out'], glows = new Float32Array(64);
  function china(t, { still = 0 } = {}) {
    glows.fill(0); for (const p of PIANO) { const soft = p === '17_ep' ? .42 : 1.5; let k = N.count(p, t) - 1; for (let g = 0; k >= 0 && g < 26; k--, g++) { const n = N.parts[p][k], age = t - n[0]; if (age > 6) break; const e = n[3] * exp(-age / soft) * (age < n[1] ? 1 : exp(-(age - n[1]) / .25)) * min(1, age / .02 + .3), i = clamp(floor((n[2] - 40) / 34 * POTS.length), 0, POTS.length - 1); glows[i] = max(glows[i], e); } }
    const tom = N.last('04_toms_cymbals/toms', t), cy = N.last('04_toms_cymbals/cymbals', t), dark = 1 - L.uDay.value; shelf.begin();
    for (const q of STOCK) {
      const hop = kickHop(t, q.wait), k = N.last('01_kick', t - q.wait), side = k && k.i % 2 ? 1 : -1, rock = tom ? tom.v * exp(-tom.age / .14) * sin(tom.age * 46 + q.ph) * .10 : 0, sweep = cy ? cy.v * exp(-(((cy.age * 2600 - (q.x + 1300)) / 190) ** 2)) : 0;
      if (q.hook) shelf.put(q.n, q.x, q.Y - hop * 2, q.h, { rot: 1.18 + .1 * sin(q.ph) + .16 * hop * side * q.amp + (k ? .20 * k.v * exp(-k.age / .35) * sin(k.age * 17 + q.ph) * q.amp : 0) + rock, px: .95, py: .74, glint: sweep });
      else { const g = q.pot === undefined ? 0 : glows[q.pot]; shelf.put(q.n, q.x, q.Y - hop * 11 * q.amp, q.h, { rot: hop * .045 * side * q.amp * sin(q.ph * 3) + rock, glow: g * (.55 + 2.6 * dark), glint: sweep, flip: q.flip }); }
    } shelf.end(); let h = 0; for (const o of halos) o.visible = false; if (dark > .5) POTS.forEach((q, i) => { if (glows[i] < .03 || h >= halos.length) return; const o = halos[h++]; o.visible = true; o.material.uniforms.uA.value = .62 * glows[i] * dark; put(o, q.x, q.Y - q.h * .5, 460, 420); }); return max(...glows);
  }
  // sixteen cups for his two horns. Every bar of the last drop hangs one more on; the bells strike them one after the other
  const HORN = [[545, 330, 414], [500, 337, 424], [452, 345, 430], [404, 353, 434], [356, 358, 436], [310, 361, 434], [266, 363, 428], [224, 362, 416]], HORNR = [[1000, 318, 410], [1046, 328, 418], [1092, 339, 425], [1138, 350, 430], [1182, 357, 431], [1222, 356, 422], [1256, 350, 404], [1286, 343, 376]];
  const BELLS = [...Array(16)].map(() => []); N.parts['27_bells'].forEach((n) => { const b = N.bar(n[0] + .01); (BELLS[b] ??= []); }); { let bar = -1, j = 0; for (const n of N.parts['27_bells']) { const b = floor((n[0] + .02) / BAR); j = b === bar ? j + 1 : 0; bar = b; BELLS[j].push(n[0]); } }
  function horns(t, k, x0, Y0, lift) {
    for (let j = 0; j < 16; j++) {
      const first = BELLS[j][0]; if (t < first - .16) continue; let hit = -1; for (const b of BELLS[j]) if (b <= t) hit = b; const [px, top, low] = (j % 2 ? HORNR : HORN)[j >> 1], age = hit < 0 ? 9 : t - hit, fall = t < first ? (1 - (t - first + .16) / .16) : 0, drop = 14 + (j >> 1) % 2 * 40;
      const x = x0 + (px - 768) * k, yT = Y0 + (top - 512) * k - lift, yP = Y0 + (low - 512 + drop) * k - lift, a = (hit < 0 ? 0 : .62 * exp(-age / .42) * sin(age * 13.5)) * (j % 2 ? -1 : 1) + kickHop(t) * .05;
      hang.put('ribbon', x, yT - fall * 260, yP - yT + 6, { rot: a * .25, px: .5, py: 1, wide: 1.1 }); hang.put('cup-' + (1 + j * 3 % 5), x + a * 9, yP - 2 - fall * 260, 52, { rot: 1.15 + a, px: .95, py: .74, glint: age < .5 ? 1.2 * exp(-age / .09) : 0 }); }
  }
  const SAYS = N.lines.filter((l) => l.who === 'hider');
  function breath(t, x, Y, w) {
    const l = SAYS.filter((q) => q.words[0][0] <= t + .05).at(-1), a = l ? t - l.words[0][0] + .05 : 99; fog.visible = a < 3; if (!fog.visible) return; const u = fog.material.uniforms, row = l.words.length > 2 ? 0 : 1;
    let on = 0; l.words.forEach(([p, q], i) => { const lo = i ? hisAt[row][i - 1] : hisAt[row][0] - .3; if (t >= p) on = lerp(lo, hisAt[row][i], step(p, min(q, p + .22), t)); }); u.uOn.value = on; u.uAge.value = a; u.uRow.value = row; put(fog, x, Y, w, w * .40);
  }

  // ---------------------------------------------------------------- him. near: chin on the counter. stand: the whole animal
  const blinkAt = (t) => { const b = (t * .37) % 1; return b > .955 ? 1 - abs((b - .9775) / .0225) : 0; };
  const voice = (t) => { const s = N.now('08_talk', t)[0]; if (!s) return { open: 0, i: 0, v: 0, m: 0 }; const open = sin(PI * clamp(s.age / max(.09, s.d)) ** .7), l = SAYS.find((q) => t >= q.words[0][0] - .02 && t < q.words.at(-1)[1] + .05), w = l?.words.filter((q) => q[0] <= t + .02).at(-1)?.[2], ee = w ? w === 'here' : s.i % 3 === 1;
    return { open, i: s.i, v: s.v, m: open < .16 ? 0 : ee || open < .42 ? 2 : 1 }; };
  function near(t, o) {                                                               // o: x, k, Y (edge of the counter under him), flip, order, look, blink, paint, pix, eyes, warm, still
    const { x = 0, k = .94, Y = COUNTER, flip = 1, order = 51 } = o, u = ox.material.uniforms, sub = N.hit('07_sub', t, .16), kick = N.hit('01_kick', t, .09), talk = voice(t), m = o.still ? 0 : o.mouth ?? talk.m, lift = o.still ? 0 : (m === 1 ? 62 : m === 2 ? 46 : 14 * talk.open) - 6 * kick; ox.visible = true; ox.renderOrder = order; ox.scale.set(1536 * k * (1 + .010 * sub), 1024 * k * flip * (1 + .014 * sub), 1); const Y0 = Y + (512 - 802) * k * flip; ox.position.set(x - 4 * k, -Y0, 0); ox.rotation.z = (o.roll ?? 0) + .022 * N.hit('09_metal', t, .2);
    const lk = o.look ?? [26 * sin(t * .9), 10 * sin(t * .53) - 6]; u.uLook.value.set(lk[0], lk[1] * flip); u.uLift.value = lift; u.uMouth.value = m; u.uBlink.value = max(o.blink ?? 0, blinkAt(t)) * ((o.paint ?? 0) > .74 ? 0 : 1); u.uPaint.value = o.paint ?? 0;   /* china does not blink */ u.uPix.value = o.pix ?? 0; u.uEyes.value = o.eyes ?? 0; u.uWarm.value = o.warm ?? 0; return { k, x0: x - 4 * k, Y0, lift };
  }
  function stand(t, o) {                                                              // o: x, k, top (Y of his crown), look, blink, order, pix, eyes
    const { x = 0, k = .92, top = 178, order = 36 } = o, u = stands.material.uniforms, sub = N.hit('07_sub', t, .16), kick = N.hit('01_kick', t, .09), talk = voice(t); stands.visible = true; stands.renderOrder = order; const bob = -5 * kick; stands.scale.set(1024 * k * (1 + .012 * sub), 1152 * k, 1); stands.position.set(x + (512 - 518) * k, -(top + (576 - 159) * k - bob), 0); stands.rotation.z = o.roll ?? 0;
    const lk = o.look ?? [16 * sin(t * .8), 6 * sin(t * .5)]; u.uLook.value.set(...lk); u.uLift.value = 14 * talk.open; u.uMouth.value = o.shut ? 0 : talk.m; u.uBlink.value = max(o.blink ?? 0, blinkAt(t)); u.uPix.value = o.pix ?? 0; u.uEyes.value = o.eyes ?? 0; u.uPaint.value = 0; return { x, k, eyeY: top + (302 - 159) * k, top, talk: talk.open };
  }
  const glare = add(mat(`uniform float uA; void main(){ float r = length(vP * 2.); gl_FragColor = vec4(vec3(1., .80, .48) * uA * pow(max(0., 1. - r), 2.2), 1.); ${END} }`, { uA: { value: 0 } }), 37.2); glare.material.blending = THREE.AdditiveBlending;

  wall_.add(room, ...halos, stands, glare, shelf.mesh, front.mesh); for (const o of [...shop_.children]) if (o.name === 'shadow' && (o.geometry === shelf.mesh.geometry || o.geometry === front.mesh.geometry)) wall_.add(o);

  // ---------------------------------------------------------------- the light, step by step: whoever stops playing takes a lamp along
  const DAY = [[0, 1], [52.364, .80], [56.727, .56], [61.09, .36], [65.45, .19], [67.636, .015], [69.818, 1], [104.727, .055], [122.182, 1], [139.636, .80], [141.818, .56], [144, .36], [146.18, .19], [147.27, .015], [148.364, 1], [174, .82], [174.545, 1]];
  const dayAt = (t) => { let v = 1; for (const [a, b] of DAY) if (t >= a - 1e-4) v = b; if (t >= 104.727 && t < 122.182) v = lerp(1, .055, smooth(104.727, 105.7, t)); return v; };
  // the camera: [from, middle x, middle Y, height, slow push]. A negative x means: on a phone something else (the fifth and sixth number)
  const CAMS = [[10.909, 0, 400, 800, 0], [34.909, 0, 405, 790, -40], [43.0, 30, 428, 690, -14], [52.364, 0, 400, 800, 0], [78.55, -120, 500, 600, -16, -60], [82.9, 0, 400, 800, 0], [87.273, 0, 400, 800, 0], [94.376, -60, 545, 510, 0, -90], [96.545, -40, 525, 560, -20, -80], [100.35, 0, 400, 800, 0], [104.727, -20, 435, 730, -90, 0], [122.182, 0, 400, 800, 0], [148.364, 0, 400, 800, -26], [157.09, -115, 532, 560, -16, -60], [161.44, 0, 400, 800, 0], [165.818, 0, 400, 800, -30], [174.545, -115, 532, 560, -20, -70], [178.9, 0, 400, 800, 0]];
  function camera(t, phone) { let i = 0; while (i + 1 < CAMS.length && CAMS[i + 1][0] <= t + 1e-4) i++; const c = CAMS[i], end = CAMS[i + 1]?.[0] ?? 183.27; return [phone && c[5] !== undefined ? c[5] : c[1], c[2], c[3] + c[4] * step(c[0], end, t)]; }

  // ================================================================ the shop at second t. Everything is decided here
  function shop(t, f) {
    const A = free(f), ph = A.phone, X = (d, m) => ph ? m : d, day = dayAt(t); let tilt = 0, c = camera(t, ph); const HW = 400 * A.w / A.h, HX = min(-200, max(-265, 415 - HW)), PX = X(max(-640, min(178 - HW, HX - 295)), -150), PY = 752;                       // HW: half of the counter that is seen in the wide shot
    if (t < 10.909) { tilt = 1 - inout(step(4.364, 10.2, t)); const z = inout(step(4.0, 10.909, t)); c = [lerp(PX - 14, 0, z), lerp(PY, 400, z), 338 * (800 / 338) ** z]; }
    look(f, c[0], c[1] - 3.2 * N.hit('01_kick', t, .07), c[2]); L.uDay.value = day; L.uMoon.value = day < .05 ? .10 : 1; L.uFlash.value = .10 * N.hit('25_stabs', t, .10); ox.visible = stands.visible = glare.visible = false; for (const o of shards) o.visible = false; herShard.visible = false; front.begin(); desk.begin(); hang.begin(); onCup.visible = false;
    // the counter seen from above, as long as the song looks down on the record
    const raise = 640 * tilt; wall_.position.y = raise; wood.visible = tilt > 0; wood.material.uniforms.uA.value = smooth(0, .07, tilt); if (wood.visible) put(wood, view.mid, COUNTER - raise + (2400 - 0) / 2, 6144, 2400);
    const pl = { px: PX, py: PY, tilt }; if (t < 7.6) words(t, 'dish', { ...pl, x: PX - 22, Y: PY, rx: PL.R * .665, ry: PL.R * .665 * max(tilt, .2), D: 50, da: .345, gap: .20, lean: 1 }); else words(t, 'wall', pl); china(t); portholes(t, ...(t < 26.1 ? [17.4545, 25.2] : t < 43.6 ? [34.909, 42.7] : t < 74 ? [56, 56] : [122.182, 129.9]));
    const hero = { x: X(HX, -162), Y: 786, h: X(232, 172) }, hop = kickHop(t); let cup = null, her = herself(t), till = X(690, null), spoon = true;

    // ---- where he hides
    if (t < 52.364) {                                                                 // behind a curtain that is too small. He thinks it is not
      const peek = t < 17.45 ? 0 : 46 * smooth(.2, .8, sin((t - 17.45) * TAU / (BAR * 8) - 1.2) * .5 + .5) * (t > 34.9 ? 1.6 : 1), s = stand(t, { x: X(0, 0) - peek, k: .92, top: 178 }), puff = voice(t).open; front.put('curtain', 6, 716, 575, { rot: .006 * sin(t * 1.3) + .035 * puff * (voice(t).i % 2 ? 1 : -1), py: .02, wide: 1.02 + .16 * puff }); cup = t > 8.85 ? { ...hero, x: X(262, 168), Y: hero.Y - 760 * (1 - step(8.85, 9.2727, t) ** 2) - 16 * abs(sin(step(9.2727, 9.56, t) * PI)) } : null;
    } else if (t < 69.818 || (t >= 139.636 && t < 148.364)) {                         // with every lamp that goes out he is somewhere else, and stands dead still
      const b = t < 100, C_ = b ? [52.364, 56.727, 61.09, 65.45, 67.636] : [139.636, 141.818, 144, 146.18, 147.27], i = C_.filter((a) => t >= a - 1e-4).length - 1, a = t - C_[i], settle = exp(-a / .16) * sin(a * 26); if (b) front.put('curtain', 6, 716, 575, { rot: .10 * exp(-a / .7) * sin(a * 5) * (i < 1 ? 1 : .25), py: .98 - .0, wide: 1 }) ;
      if (i === 0) stand(t, { x: X(500, 130), k: .90, top: 185, look: [-26, 4], roll: .02 * settle }); else if (i === 1) near(t, { x: X(-470, -90), k: .80, Y: COUNTER + 236 + 10 * settle, order: 49, look: [30, 4], still: 1 }); else if (i === 2) stand(t, { x: X(-500, -130), k: .90, top: 185, look: [26, 4], roll: .02 * settle });
      else { const q = t - (b ? 67.636 : 147.27), shut = i === 4 ? max(1 - smooth(.18, .26, q), abs(q - 1.02) < .09 ? 1 : 0, abs(q - 1.34) < .08 ? 1 : 0) : 0; near(t, { x: 0, k: .92, Y: COUNTER + (i === 4 ? 150 : 246) + 8 * settle, order: 49, look: [i === 4 ? 24 * smooth(.45, .55, q) - 48 * smooth(.75, .85, q) + 24 * smooth(1.5, 1.6, q) : 0, 0], still: 1, blink: shut, eyes: i === 4 ? .9 : .25 }); }
      cup = { ...hero, x: b ? X(262, 168) : X(20, 0) };
    } else if (t < 87.273) {                                                          // a floor lamp
      const j = t < 87 - 1e-4 ? -1 : min(2, floor((t - 87) / .0909)), x = j < 0 ? 0 : [X(-480, -150), X(480, 150), 0][j], on = N.hit('25_stabs', t, .30), s = stand(t, { x, k: .95, top: 190, look: [10 * sin(t), 6], pix: j >= 0 && j < 2 ? 15 : 0 }), hq = 208, Yb = s.eyeY - 24 - 9 * s.talk; front.put('shade', x + 3 * s.talk, Yb, hq, { rot: .025 * sin(t * 1.7) + .06 * s.talk * (voice(t).i % 2 ? 1 : -1), glow: .10 + .75 * on }); glare.visible = true; glare.material.uniforms.uA.value = .04 + .16 * on; put(glare, x, Yb - 60, 1150, 900); cup = { ...hero, x: X(-300, -172) };
    } else if (t < 104.727) {                                                         // behind the till. The drawer finds his chin every time
      const x = X(330, 100), sn = N.hit('02_snare', t, .10), after = t - T0, fright = after > 0 && after < 2.1; till = x + X(10, 14); near(t, { x, k: X(.84, .74), look: fright ? [-46, -4] : [24 * sin(t * .9) - 10, 12 * sn - 5], blink: after > 0 && after < .22 ? 1 : 0, still: fright ? 1 : 0, roll: -.018 * sn }); spoon = !ph;
      const at_ = { x: X(-190, -150), Y: 776, h: X(262, 178) }; if (t < T0) cup = at_; else { const [mx, mY] = broken(t, at_.x, at_.Y, at_.h), jump = step(T0 + .12, T0 + .5, t), sits = after > .7; draws(herShard, sits ? 'sit' : 'jump', mx + 8, mY + at_.h * (sits ? .24 : .30) - 70 * sin(PI * jump) * (after < .5 ? 1 : 0), at_.h * (sits ? .64 : .60), {}); }
      her = t < T0 ? her : null;
    } else if (t < 122.182) {                                                         // night. He has come out and stands right beside her
      const at_ = { x: X(-190, -150), Y: 776, h: X(262, 178) }, [mx, mY] = broken(t, at_.x, at_.Y, at_.h); draws(herShard, 'sit', mx + 10, mY + at_.h * .24, at_.h * .64); near(t, { x: X(150, 60), k: X(1.0, .84), look: [-44 + 6 * sin(t * .7), -16], eyes: 0, warm: 1.5 * max(...glows), still: 0 }); till = X(690, null);
    } else if (t < 139.636) {                                                         // from the ceiling
      const u = step(122.182, 122.6, t); near(t, { x: 0, k: X(.98, .86), Y: lerp(-420, X(-14, 60), 1 - (1 - u) ** 3), flip: -1, order: 36, look: [30 * sin(t * .8), 14], roll: .018 * sin(t * TAU / (BAR * 2)) }); cup = { ...hero, x: X(20, 0), h: X(215, 160) };
    } else {                                                                          // behind one teacup
      const g = [156.545, 165.273].find((a) => t >= a && t < a + .545), freeze = t >= 174 && t < 174.545, paint = t < 165.818 ? 0 : (N.count('13_lead_second', t) - N.count('13_lead_second', 165.7)) / 27 * 1.18, k = X(.94, .86);
      if (g) { const j = floor((t - g) / .0909), x = [X(-480, -120), X(480, 120), 0, X(-480, -120), X(480, 120), 0][min(5, j)], q = j % 3; if (q === 2) near(t, { x: 0, k, pix: 18, paint }); else { stand(t, { x, k: .92, top: 178, pix: 14 }); if (q === 0) front.put('curtain', x + 6, 716, 575, { py: .02 }); else front.put('shade', x, 178 + 118 * .92, 208, { glow: 1 }); } }
      else { const p = near(t, { x: 0, k, paint, blink: freeze ? 1 : 0, still: freeze ? 1 : 0, look: freeze ? [0, 0] : t > 174.5 && t < 178.9 ? [-40, 6 * sin(t) + 4] : undefined }); horns(t, p.k, p.x0, p.Y0, p.lift); }
      cup = { ...hero, x: X(-262, -166) }; if (t > 180.27) her = { n: 'jump', th: -.05, up: .10 * abs(sin((t - 180.27) * PI / BEAT)) };
    }
    if (cup) cupWith(t, cup.x, cup.Y - hop * 6, cup.h, hop * .02 * (N.count('01_kick', t) % 2 ? 1 : -1), her);
    breath(t, t < 104.7 ? X(300, 48) : X(265, 40), t < 104.7 ? X(592, 610) : X(555, 566), min(520, view.W * .88) * (view.H / 800) ** .5);
    counterTop(t, till === null || ph ? till : min(till, HW - 160), spoon, ph, HW); if (t < 144.2) player(t, PX, PY, max(tilt, .17)); else { for (const o of [boxTop, boxSide, boxShade, mould, dishG, onDish]) o.visible = false; } if (t < 144.2) for (const o of [boxTop, boxSide, boxShade, mould, dishG]) o.visible = true;
    if (ph && t > 12 && t < 144.2) { for (const o of [boxTop, boxSide, boxShade, mould, dishG]) o.visible = false; }
    front.end(); hang.end(); desk.end();
  }
  function counterTop(t, tx, spoon, ph, HW) {                                             // snare: the till springs open. hats: the spoon in the cup
    const hat = N.last('03_hats', t), sn = N.last('02_snare', t), hop = kickHop(t), k = ph ? .60 : 1; if (tx !== null) { const open = sn && sn.v > .55 ? exp(-sn.age / .15) * (1 - exp(-sn.age / .006)) : sn ? .25 * exp(-sn.age / .06) : 0, th = 300 * k, Y = 780 - hop * 3; desk.put('till', tx, Y, th, { rot: open * .010, wide: 1 }); desk.put('drawer', tx + th * .0011, Y - th * .0505 + open * 30 * k, th * .1162 * (1 + open * .30), { rot: open * .010, glint: open * .15 }); }
    if (!spoon) return; if (ph && t < 69.8) return; const cx = ph ? 215 : min(470, HW - 370), z = ph ? .8 : 1, turn = hat ? (hat.i % 2 ? 1 : -1) * (.30 - .16 * exp(-hat.age / .035)) + .12 * hat.v * exp(-hat.age / .05) * sin(hat.age * 90) : .3; desk.put('spoon', cx - 12 + turn * 20, 772 - hop * 5, 152 * z, { rot: -turn, py: .08 }); desk.put('cup-4', cx, 786 - hop * 7, 76 * z, { rot: hop * .03 });
  }

  // ================================================================ the end: one white plate, both of them painted on it
  const end_ = new THREE.Group(); stage.add(end_); const table = add(mat(`uniform sampler2D map; void main(){ vec3 c = texture2D(map, vec2(vP.x * 2., .50 + .02 * vUv.y)).rgb; c = mix(vec3(.008, .020, .070), vec3(.018, .045, .14), .5 * noise(vec2(vP.x * 18., vP.y * 420.)) + .5 * noise(vec2(vP.x * 50., vP.y * 1500.))) + c * .15; gl_FragColor = vec4(lit(c, 0.), 1.); ${END} }`, { map: { value: T.counter } }), 60, end_), under = shadow(61, .7, .72, end_);
  const platter = add(mat(`uniform vec2 uSz; uniform float uGo, uReps; uniform sampler2D uDish; void main(){ vec2 h = uSz * .5, p = vP * uSz; vec2 e = p / h; float r0 = pow(pow(abs(e.x), 2.5) + pow(abs(e.y), 2.5), .4), px = fwidth(r0); if (r0 > 1.) discard; float m = min(h.x, h.y), ed = (1. - r0) * m * .92; vec2 d = normalize(e * abs(e) / h + 1e-5);
      float rim = m * .20, s = .30 * (1. - smoothstep(0., rim, ed)); s += 1.3 * smoothstep(rim * .92, rim * 1.02, ed) * (1. - smoothstep(rim * 1.04, rim * 1.24, ed)); s -= 1.6 * (1. - smoothstep(0., m * .016, ed)); vec3 n = normalize(vec3(-d * s, 1.)), l = normalize(vec3(-.55, .62, .75)); float k = dot(n, l), sp = pow(max(0., dot(n, normalize(l + vec3(0, 0, 1)))), 90.);
      vec3 c = mix(vec3(.45, .54, .72), vec3(.93, .955, 1.), smoothstep(.15, .92, k)) + .3 * sp; float a = atan(e.y, e.x), m0 = (h.x + h.y) * .5, turns = (m0 * a + (h.y - h.x) * .25 * sin(2. * a)) / m0 * uReps, rr = 1. - ed / rim; vec4 bd = texture2D(uDish, vec2(.4995, .505) + (.80 + .20 * rr) * .4556 * vec2(cos(turns), sin(turns))); float br = (1. - smoothstep(.10, .55, bd.r)) * smoothstep(.0, .10, 1. - rr) * smoothstep(1., .90, 1. - rr); float line = 0.;
      float grow = step(fract((a + PI_) / 6.28318), uGo); c = mix(c, vec3(.07, .16, .52), clamp(br + line, 0., 1.) * .9 * grow); gl_FragColor = vec4(lit(c, 0.), 1. - smoothstep(1. - 1.5 * px, 1., r0)); ${END} }`.replace('PI_', '3.14159'), { uSz: { value: V2(1, 1) }, uGo: { value: 1 }, uReps: { value: 2 }, uDish: { value: T.dish } }), 62, end_);
  const ground = add(mat(`uniform float uOn; void main(){ vec2 p = vP * 2.; float n = noise(vec2(p.x * 9., p.y * 5.)) * .6 + noise(vec2(p.x * 40., p.y * 9.)) * .4; float a = smoothstep(.42, .75, n + .25 * (1. - abs(p.y) * 2.2)) * (1. - smoothstep(.55, 1., abs(p.x))) * (1. - smoothstep(.2, 1., abs(p.y))); a *= 1. - smoothstep(uOn * 2.4 - 1.3, uOn * 2.4 - 1.2, p.x); gl_FragColor = vec4(mix(vec3(.10, .22, .62), vec3(.03, .08, .34), n), a * .8); ${END} }`, { uOn: { value: 1 } }), 63, end_), girlE = drawing(66, end_), oxE = drawing(65, end_); girlE.material.uniforms.map.value = oxE.material.uniforms.map.value = T.final;
  function finale(t, f) {
    look(f, 0, 400, 800, 540); L.uDay.value = 1; L.uFlash.value = 0; const ph = view.phone, W = view.W * (ph ? .97 : .95), H = view.H * .955, cY = 402, note = N.last('19_ep_out', t), nudge = note ? 4 * exp(-note.age / .16) * sin(note.age * 28) : 0, in_ = 1 - (1 - step(183.273, 183.62, t)) ** 3; put(table, 0, 400, 6144, 3000); put(under, 12, cY + 22, W * 1.08, H * 1.10); const z = lerp(1.10, 1, in_); put(platter, 0, cY, W * z, H * z); platter.material.uniforms.uSz.value.set(W, H); platter.material.uniforms.uReps.value = max(1, Math.round((W + H) / 4 / (min(W, H) * .5 * .20 / .20)));
    words(t, 'platter', ph ? { x: 0, Y: cY - H * .285, rows: 2, sp: W * .175, D: W * .19 } : { x: 0, Y: cY + 180, rx: min(960, W * .50), ry: 420, D: 176, da: .165, gap: .085, lean: .55 });
    const g = ph ? 235 : 330, gx = ph ? -128 : -150, gy = ph ? cY + 215 : cY + 236, oh = ph ? 218 : 350, late = t > 190.0, ox_ = lerp(ph ? 62 : 210, ph ? -6 : 20, inout(step(189.55, 190.0, t))), on = (a) => step(a, a + .5, t); put(ground, ox_ * .3, gy + 4, W * (ph ? .66 : .50), 46); ground.material.uniforms.uOn.value = on(183.6);
    const pose = t < 185.7 ? 'call' : t < 187.3 ? 'look' : 'count', OX = t < 187.64 ? 'ox-right' : t < 188.7 ? 'ox-left' : t < 189.55 ? 'ox-right' : t < 190.0 ? 'ox-left' : t < 191.5 ? 'ox-low' : 'ox-shut'; draws(girlE, pose + '-w', gx, gy, g, { on: on(183.3), rot: .004 * nudge }); draws(oxE, OX, ox_ + nudge, gy, oh, { on: on(185.2), flip: 1 });
  }

  // the tape runs back through the song: the picture does too
  const REW = [[182.1818, 79.5, 4.2], [182.4545, 165.80, 1.6], [182.5909, 138.9, 2.4], [182.7273, 110, 9], [182.8636, 95.35, 7.1], [183.0, 69.8, 1.95], [183.2727, 0, 0]];
  function played(t) {                                                                // the second of the song whose picture is shown
    if (t >= 51.273 && t < 52.364) { const u = min(1.03, t - 51.273); return 51.273 + u - u * u / 2.06; }                                       // tape stop
    if (t >= 137.4545 && t < 139.636) { const b = (t - 137.4545) / BEAT, a = 137.4545, len = b < 2 ? BEAT / 2 : b < 3 ? BEAT / 4 : BEAT / 8; return (b < 2 ? a : a + 2 * BEAT) + ((t - a) % len); }              // beat repeat
    if (t >= 174 && t < 174.545) return 174.0;                                        // half a second of nothing
    return t;
  }
  function arrival(f, home) {                                                         // f.enter 0..1. The plate comes to rest on the first beat of the drop, at about .63
    const e = f.enter, asp = size.w / size.h, wide = view.r - view.l, cx = (view.l + view.r) / 2, cY = (view.t + view.b) / 2, full = hypot(wide, view.b - view.t) / 2, u = disc.material.uniforms; u.uAsp.value = asp;
    const a = inout(step(.08, .40, e)), b = step(.36, .63, e), R = lerp(full * 1.02, min(view.b - view.t, wide) * .36, a), R2 = lerp(R, home.r, inout(b)), x = lerp(cx, home.x, inout(b)), fall = b < 1 ? -190 * sin(PI * b) : 0, Y = lerp(cY, home.Y - home.r, b * b) + fall;
    const w = step(.63, 1, e), turn = b < 1 ? cos(PI * 2 * inout(b)) : 1 - .34 * (1 - w) ** 2 * abs(sin(26 * w ** .55 * PI)); u.uFlat.value = smooth(.05, .30, e); u.uRim.value = smooth(.10, .34, e); u.uZoom.value = lerp(R / (view.b - view.t) * 2, 1.25, smooth(.1, .45, e));
    put(disc, x, Y, 2 * R2 * (abs(turn) < .05 ? .05 : turn), 2 * R2, w < 1 ? .10 * (1 - w) ** 2 * sin(26 * w ** .55 * PI) : 0); disc.renderOrder = e < .5 ? 90 : 53; const near_ = b >= 1 ? 1 : b * b; put(discShadow, x + 10, home.Y, 2.2 * R2 * abs(turn), 26); discShadow.material.uniforms.uDark.value = .55 * near_; discShadow.visible = near_ > .05;
  }
  function world(f, T_) {
    const last = T_ >= 183.2727; shop_.visible = !last; end_.visible = last; if (last) { finale(T_, f); return T_; } let t = played(T_);
    if (T_ >= 182.1818) { const i = REW.findLastIndex((r) => T_ >= r[0]); t = REW[i][1] - (T_ - REW[i][0]) * REW[i][2]; }
    L.uTime.value = t; shop(t, f); if (T_ >= 182.1818) { const i = REW.findLastIndex((r) => T_ >= r[0]), u = step(REW[i][0], REW[i][0] + .09, T_), dx = (i % 2 ? -1 : 1) * min(260, view.W * .16) * (1 - u) ** 2; cam.left += dx; cam.right += dx; cam.updateProjectionMatrix(); }
    return t;
  }
  await kit.warm(renderer, stage, cam);
  return {
    draw(f) { const shown = world(f, f.t); if (view.phone) {                                          // no room on the counter: it becomes the eighth plate on the wall
        const a = plates[5].w.position, b = plates[6].w.position, sp = b.x - a.x, r = plates[6].w.scale.x / 2; arrival(f, { x: b.x + sp, Y: r - b.y, r }); discShadow.visible = false; if (f.enter >= .5) disc.renderOrder = plates[6].p.renderOrder;
      } else arrival(f, { x: max(-640, view.mid - view.W / 2 + 118), Y: 776, r: 112 });
      if (f.enter >= 1 && shown < 144) disc.visible = discShadow.visible = false; else disc.visible = true; renderer.render(stage, cam); },
    size() {}, end() { quad.dispose(); inkTex.dispose(); hisTex.dispose(); stage.traverse((o) => o.material?.dispose?.()); },
  };
}
