// Song 19, "Nobody Goes Home Alone". An empty dance hall; in the puddle on its floor the dance is still going on.
// Everything is a function of f.t. Order of a picture: words, people and lamps upright into `under`, the rings into `wave`, then the hall with its puddles looks both up; footprints and falling drops on top.
export const arrives = 'own';
const BT = .8, sec = (b) => .4 + BT * b, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, x) => a + (b - a) * x, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const LINES = ["Don't tell me it's over", "Who says the music's gone", "You're never a stranger", 'Nobody goes home alone'].map((l) => l.split(' ')), TAIL = [3, 2, 2, 1];
const ROWS = [[[0, 3], [3, 5]], [[0, 2], [2, 4], [4, 5]], [[0, 2], [2, 4]], [[0, 1], [1, 3], [3, 4]]];                         // on a phone a line hangs in rows
const HANGS = [3, 3, 3, 3, 3, 3, 0, 1, 2, 3, 0, 1, 2, 3, 3, 3, 3, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 3, 3, 3];              // which line hangs over the floor in each two bars
const FOOT = 377, IW = 1920, IH = 1088, DOOR = 965;                                                                            // where the wall meets the floor in the picture of the hall

// The dancers are two silent films of three pairs each on a flat colour, which the shader takes out (work/clean.py, work/pack.py). Each begins at the very end of a sway and lasts two.
// [file, colour, seconds of the film for one sway, how much larger it is shown]
const FILMS = [['dance-a.mp4', [.373, .80, .357], 2.875, 1.01], ['dance-b.mp4', [.95, .07, .585], 2.58333, 1.13]];
// name: [film, left edge of the pair's field in it, its width], as work/pack.py prints them
const IN = { old: [0, 0, .3303], father: [0, .3303, .3633], cook: [0, .6936, .3064], shy: [1, 0, .3287], friends: [1, .3287, .4004], back: [1, .7291, .2709] }, TOP = .043, TALL = .927;
// who dances where: [name, place from left to right 0..1, size, depth 0 front..1 back, first second, last second]
const DANCERS = [
  ['old', .13, 1, 0, 0, 999], ['shy', .30, .96, .1, 104, 191], ['father', .47, .92, 0, 90, 191], ['cook', .635, 1, .1, 38, 185], ['back', .80, .98, 0, 0, 180], ['friends', .945, .95, .08, 51, 176],
  ['shy', .035, .74, .6, 115, 190], ['back', .215, .76, .7, 109, 188], ['cook', .385, .75, .6, 141, 186], ['old', .55, .76, .7, 109, 184], ['friends', .715, .74, .6, 115, 180], ['father', .87, .75, .7, 141, 178]];

// the stranger, hat in his hands. He is there when the line is about him, stands still and looks at you; from the turn on he stays and dances; at the very end he is the only one left on his side
const STRANGER = [.718, 1.0, [[51.2, 59], [76.8, 84.8], [128, 173], [192.6, 200.5]]];

const VERT = 'varying vec2 vP; uniform vec2 uR; void main(){ vP = vec2(uv.x, 1. - uv.y) * uR; gl_Position = vec4(position.xy, 0., 1.); }';
const PLACE = 'uniform vec2 uR; vec4 at(vec2 p){ return vec4(p.x / uR.x * 2. - 1., 1. - p.y / uR.y * 2., 0., 1.); }';

export default async function scene({ root, kit, size, safe, song, signal }) {
  const { THREE, renderer } = await kit.three(); renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const [N, lamps, echoes, hallN, hallD, party, sheet] = await Promise.all([kit.notes(), kit.json('media/lamps.json'), kit.json('media/echoes.json'), kit.texture('hall-night.webp'), kit.texture('hall-dawn.webp'), kit.texture('party.webp'), kit.sheet('people'), kit.font('Lamps', 'letters.woff2')]), films = await Promise.all(FILMS.map(([file]) => kit.film(file, { loop: true })));
  const plain = (t) => { t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; }; plain(hallN); plain(hallD); plain(party); plain(sheet.texture); const reel = films.map((m) => plain(m.texture)); const old = kit.before(), oldT = plain(old.texture);
  const rnd = kit.random(19), cam = new THREE.Camera(), R2 = new THREE.Vector2(), uR = { value: R2 };

  // ---- the lamp words on one picture: red = bulbs, green = the bent board behind them, blue = a number for every bulb
  const EM = 156, words = {}, atlas = (() => {
    const W = 2048, H = 1320, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    let x = 0, y = 0; const ch = 1.68 * EM;
    for (const [w, [adv, L]] of Object.entries(lamps)) {
      const cw = (adv + .56) * EM; if (x + cw > W) { x = 0; y += ch; } const ox = x + .28 * EM, oy = y + 1.12 * EM; words[w] = { adv, uv: [x / W, y / H, cw / W, ch / H] };
      g.fillStyle = '#00ff00'; g.font = `${EM}px Lamps`; g.textBaseline = 'alphabetic'; g.fillText(w, ox, oy);
      for (let i = 0; i < L.length; i += 2) {
        const bx = ox + L[i] * EM, by = oy + L[i + 1] * EM, r = g.createRadialGradient(bx, by, 0, bx, by, 7.6); r.addColorStop(0, '#ff0000'); r.addColorStop(.42, '#f80000'); r.addColorStop(.62, '#7a0000'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(bx - 8, by - 8, 16, 16);
        g.fillStyle = `rgb(0,0,${30 + Math.floor(rnd() * 220)})`; g.beginPath(); g.arc(bx, by, 7, 0, 7); g.fill();
      }
      x += cw;
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
  })();
  const LONG = Math.max(...LINES.map((l) => l.reduce((s, w) => s + words[w].adv, 0) + .34 * (l.length - 1)));

  // ---- a stained noise for the edges of the puddles
  const stain = (() => {
    const S = 256, a = new Float32Array(S * S), soft = new Float32Array(S * S); let amp = 1, sum = 0;              // red: rough, green: only its large soft hills
    for (const f of [4, 8, 16, 32, 64]) { const v = Array.from({ length: f * f }, () => rnd()); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * f, w = y / S * f, i = Math.floor(u), j = Math.floor(w), p = u - i, q = w - j, e = p * p * (3 - 2 * p), h = q * q * (3 - 2 * q), V = (m, n) => v[((n + f) % f) * f + (m + f) % f]; a[y * S + x] += amp * lerp(lerp(V(i, j), V(i + 1, j), e), lerp(V(i, j + 1), V(i + 1, j + 1), e), h); } sum += amp; amp *= .55; if (f === 8) soft.set(a.map((v) => v / sum)); }
    const d = new Uint8Array(S * S * 4); for (let i = 0; i < S * S; i++) d[4 * i] = d[4 * i + 2] = 255 * a[i] / sum, d[4 * i + 1] = 255 * soft[i], d[4 * i + 3] = 255;
    const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  })();

  const full = (fragmentShader, uniforms, more = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms: { uR, ...uniforms }, depthTest: false, depthWrite: false, ...more })); m.frustumCulled = false; return m; };
  const many = (n, attrs, vertexShader, fragmentShader, uniforms, blending, seg = 1) => {
    const p = new THREE.PlaneGeometry(1, 1, 1, seg), g = new THREE.InstancedBufferGeometry(); g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('uv', p.attributes.uv); const A = {};
    for (const k of attrs) { A[k] = new Float32Array(4 * n); g.setAttribute(k, new THREE.InstancedBufferAttribute(A[k], 4).setUsage(THREE.DynamicDrawUsage)); }
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: PLACE + vertexShader, fragmentShader, uniforms: { uR, ...uniforms }, transparent: true, depthTest: false, depthWrite: false, blending, side: THREE.DoubleSide })); m.frustumCulled = false; g.instanceCount = n;
    return { mesh: m, max: n, n: 0, start() { this.n = 0; }, add(...v) { if (this.n >= n) return; attrs.forEach((k, i) => A[k].set(v[i], 4 * this.n)); this.n++; }, done() { g.instanceCount = this.n; for (const k of attrs) g.attributes[k].needsUpdate = true; m.visible = this.n > 0; } };
  };

  // ---- under the water: the same hall, lit, upside down
  const back = full(`varying vec2 vP; uniform sampler2D tH; uniform vec4 uI; uniform vec2 uR; uniform float uF, uLamp, uTop;                              // uI: where the middle of the door is, how wide and how high a pixel of the picture is
    void main(){ float up = max(vP.y - uF, 0.); vec2 q = vec2(.519 + (vP.x - uI.x) / uI.y / 1536., 1. - up / uI.z / 1024.); q.x = abs(mod(q.x + 1., 2.) - 1.); vec3 c = texture2D(tH, vec2(q.x, 1. - max(q.y, .002))).rgb; float l = dot(c, vec3(.3, .55, .15)), lamp = smoothstep(.70, .95, c.r);
      vec3 warm = mix(vec3(l), c, .42) * vec3(1.90, 1.12, .46) * (.30 + .72 * uLamp) * mix(1., .20, smoothstep(.34, .86, up / uTop)); c = mix(warm, c * (.55 + .75 * uLamp), lamp); gl_FragColor = vec4(c, 1.); }`,
    { tH: { value: party }, uI: { value: new THREE.Vector4() }, uF: { value: 0 }, uLamp: { value: 1 }, uTop: { value: 1 } });
  const veil = full('varying vec2 vP; uniform sampler2D tB; uniform vec2 uR; uniform float uOld; void main(){ gl_FragColor = vec4(texture2D(tB, vec2(vP.x / uR.x, 1. - vP.y / uR.y)).rgb, uOld); }', { tB: { value: oldT }, uOld: { value: 0 } }, { transparent: true });
  const folk = many(40, ['aA', 'aB', 'aC'], `attribute vec4 aA, aB, aC; varying vec2 vU, vV; varying vec4 vC; varying float vS;
    void main(){ float v = uv.y, u = uv.x - .5; vS = floor(aC.z * .5); vV = vec2(uv.x, v); vU = vec2(aB.x + uv.x * aB.z, aB.y + (1. - v) * aB.w); vC = aC;
      float s = aC.x * v * (1.2 - .2 * v), b = 1. - aC.y; gl_Position = at(vec2(aA.x + u * aA.z + s * aA.w + u * v * aC.x * .1 * aA.w, aA.y + v * b * aA.w + u * aC.x * .25 * aA.z * v)); }`,
    `uniform sampler2D tP, tA, tB; uniform vec3 uKA, uKB; uniform float uLamp; varying vec2 vU, vV; varying vec4 vC; varying float vS;                    // aC: sway, bob, 2 * source + brightness, how much is there
    vec4 key(vec3 c, vec3 k){ vec3 a = c - dot(c, vec3(.33)), b = k - dot(k, vec3(.33)); float near = dot(a, b) / dot(b, b), off = length(a - b * near); float m = smoothstep(.44, .13, near - off * .9); vec3 d = c - k * max(0., near - off * 1.5) * .9; return vec4(mix(d, c, smoothstep(.25, .0, near)), m); }
    void main(){ vec4 c; vec2 q = vec2(vU.x, 1. - vU.y); if (vS < .5) c = texture2D(tP, q); else if (vS < 1.5) c = key(texture2D(tA, q).rgb, uKA); else c = key(texture2D(tB, q).rgb, uKB); float a = c.a * vC.w; if (a < .01) discard;
      vec3 k = pow(max(c.rgb, 0.), vec3(.86)) * mix(vec3(.30, .20, .10), vec3(1.16, 1.02, .82), fract(vC.z * .5) * 2.) * (.72 + .38 * uLamp) * mix(1., .72 + .45 * vV.y, .8); k -= .45 * max(k - .72, 0.); gl_FragColor = vec4(k, a); }`,
    { tP: { value: sheet.texture }, tA: { value: reel[0] }, tB: { value: reel[1] }, uKA: { value: new THREE.Vector3(...FILMS[0][1]) }, uKB: { value: new THREE.Vector3(...FILMS[1][1]) }, uLamp: { value: 1 } }, THREE.NormalBlending, 10);
  const bulbs = many(170, ['aA', 'aB'], 'attribute vec4 aA, aB; varying vec2 vU; varying vec4 vB; void main(){ vU = uv - .5; vB = aB; gl_Position = at(aA.xy + vU * vec2(aA.z, aA.w)); }',
    'varying vec2 vU; varying vec4 vB; void main(){ float r = length(vU) * 2., g = exp(-r * r * 7.) * .55 * (1. - r) + smoothstep(.17, .10, r); if (r > 1.) discard; gl_FragColor = vec4(vB.rgb * g * vB.a + vec3(.9, .8, .6) * smoothstep(.1, .05, r) * vB.a, 1.); }', {}, THREE.AdditiveBlending);
  const signs = many(60, ['aA', 'aB', 'aC', 'aD'], `attribute vec4 aA, aB, aC, aD; varying vec2 vU, vV; varying vec4 vC, vD;
    void main(){ vV = vec2(uv.x, 1. - uv.y); vU = aB.xy + vV * aB.zw; vC = aC; vD = aD; float a = aD.w; vec2 q = (vV - .5) * aA.zw; gl_Position = at(aA.xy + aA.zw * .5 + vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a))); }`,
    `uniform sampler2D tL; varying vec2 vU, vV; varying vec4 vC, vD;           // aC: how bright, how far it has been sung, how much of the dark lamps shows, softness.  aD: flicker 0..1, dice, gold
    void main(){ vec3 s = texture2D(tL, vU, vC.w).rgb; float g = texture2D(tL, vU, 4.5).g; float on = smoothstep(vC.y + .03, vC.y - .03, vV.x) * vC.x, die = fract(s.b * 7.3 + vD.y), k = on * (1. - vD.x * step(.55, die));
      vec3 c = vec3(1., .93, .74) * s.r * (1.25 * k + .13 * vC.z) + vec3(.98, .50, .12) * s.g * (.55 * on + .035 * vC.z) + vec3(1., .52, .14) * g * .42 * on; float a = clamp(s.g * (on * .9 + .16 * vC.z) + s.r * clamp(on * 2. + .25 * vC.z, 0., 1.), 0., 1.) * .8;
      gl_FragColor = vec4(c, a * step(.001, vC.x + vC.z)); }`, { tL: { value: atlas } }, THREE.CustomBlending);
  Object.assign(signs.mesh.material, { blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  const under = new THREE.Scene(); [back, bulbs.mesh, folk.mesh, signs.mesh, veil].forEach((m, i) => { m.renderOrder = i; under.add(m); });

  // ---- the rings: every drop, clap and echo is one; the bass shakes the whole surface
  const NR = 18, ringA = Array.from({ length: NR }, () => new THREE.Vector4()), ringB = Array.from({ length: NR }, () => new THREE.Vector4());
  const wave = full(`varying vec2 vP; uniform vec4 uA[${NR}], uB[${NR}]; uniform vec4 uS; uniform float uT, uK;                    // A: x, y, front radius, height. B: length of the wave, how many, , .   S: bass strength, bass wave number, calm wind, horizon
    void main(){ vec2 d = vec2(0.); float q = max(.25, (vP.y - uS.w) / uK), glint = 0.;
      for (int i = 0; i < ${NR}; i++) { vec4 a = uA[i]; if (a.w <= .001) continue; vec2 v = (vP - a.xy) / vec2(1., .40); float r = length(v) + .001, z = (r - a.z) / uB[i].x, e = exp(-z * z / (uB[i].y * uB[i].y)) * a.w, s = sin(z * 6.283); d += v / r * vec2(1., .55) * s * e * min(1., uB[i].x / uK * 11.); glint += cos(z * 6.283) * e; }
      vec2 p = vP / uK; float k = uS.y; vec2 b = vec2(sin(p.x * k + p.y * k * 1.9 + uT * 31.) + sin(p.x * k * .8 - p.y * k * 2.3 - uT * 27.), sin(p.y * k * 3.1 + uT * 29.) + sin(p.x * k * .5 + p.y * k * 2.6 - uT * 33.)) * uS.x; d += b * .5; glint += b.y * .30;
      vec2 w = vec2(sin(p.y * 13. + uT * 1.1 + 1.7 * sin(p.x * 3. + uT * .5)), sin(p.x * 5. + p.y * 9. - uT * .9)) * uS.z; d += w; glint += w.y * .3; gl_FragColor = vec4(d * .25 + .5, glint * .25 + .5, 1.); }`,
    { uA: { value: ringA }, uB: { value: ringB }, uS: { value: new THREE.Vector4() }, uT: { value: 0 }, uK: { value: 1000 } });
  const waves = new THREE.Scene(); waves.add(wave);

  // ---- the hall and its puddles
  const hall = full(`varying vec2 vP; uniform sampler2D tN, tD, tU, tW, tS; uniform vec4 uI, uP1, uP2, uP3, uG; uniform vec2 uR, uAmp; uniform float uGold, uRoom, uGlow, uKeep, uYw, uEm, uDamp, uNet, uT;
    float pud(vec2 p, vec4 q){ vec2 h = max(q.zw, vec2(.5)), d = abs(p - q.xy) / h, e = pow(d, vec2(1.7)); float r = pow(e.x * d.x + e.y * d.y, 1. / 2.7); return (r - 1.) / max(length(e / h) / pow(max(r, .05), 1.7), 1e-5) + 160. * uG.x * smoothstep(50. * uG.x, 0., min(q.z, q.w)); }
    float join(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
    void main(){ vec2 q = (vP - uI.xy) / uI.z / vec2(${IW}., ${IH}.), hq = vec2(q.x, 1. - q.y); vec3 f = vec3(0.), c; float k = uG.x; if (uGold < 1.) f = texture2D(tN, hq).rgb * uRoom; if (uGold > 0.) { float far = q.y < .345 ? clamp((.33 - q.y) / .26, 0., 1.) : clamp((q.y - .345) / .65, 0., 1.), g = smoothstep(far * .62, far * .62 + .38, uGold); vec3 dw = texture2D(tD, hq).rgb * vec3(1.12, 1.02, .88); f = mix(f, dw, g) + vec3(.34, .03, .02) * g * (1. - g) * (dw + f); }
      float foot = (377. + max(0., max((420. - q.x * 1920.) * .124, (q.x * 1920. - 1520.) * .125))) * uI.z + uI.y, up = foot - vP.y;
      if (up > 0. && uG.z < .5) {                               // the walls: the light that the water throws up, moved by the same rings
        c = f; if (uNet > 0.) { vec2 mp = vec2(vP.x + (vP.x - uR.x * .5) * .12, foot + up * 1.25 + 40. * k); vec3 mw = texture2D(tW, vec2(mp.x / uR.x, 1. - mp.y / uR.y)).rgb * 4. - 2.;
          float a = texture2D(tS, vP * vec2(.0017, .0030) / k + mw.xy * .035 + vec2(uT * .017, -uT * .012)).g, b = texture2D(tS, vP * vec2(.0021, .0034) / k - mw.yx * .035 - vec2(uT * .014, uT * .015) + .4).g;
          float net = pow(max(0., 1. - abs(a - b) * 4.6), 7.) * .62 + pow(max(mw.z, 0.), 1.5) * 1.1; c += (f * 1.9 + .04) * vec3(1., .70, .30) * net * uNet * exp(-up / (330. * k)) * (1. - smoothstep(.058, .055, abs(q.x - .5026))); }
      } else {                                                  // the floor and what lies on it
        float n1 = texture2D(tS, vP * vec2(.00042, .0021) / k).r, n2 = texture2D(tS, vP * vec2(.0019, .0085) / k + .37).r, rag = (n1 - .5) * 210. * k + (n2 - .5) * 62. * k;
        float sd = join(pud(vP, uP1) + rag * min(1., uP1.w / (150. * k)), pud(vP, uP2) + rag * min(1., uP2.w / (150. * k)), 70. * k); sd = max(sd, up + (6. + 26. * n2) * k); sd = min(sd, pud(vP, uP3) + rag * 1.3);
        float ground = smoothstep(1., -5., up); if (uDamp > 0.) f *= 1. - ground * uDamp * smoothstep(.42, .60, texture2D(tS, vP * vec2(.0009, .0062) / k + .13).r * .6 + n2 * .4) * .30;
        f *= 1. - .5 * smoothstep(34. * k, 0., sd) * ground; f += vec3(1., .58, .20) * f * uGlow * exp(-max(sd, 0.) / (150. * k)) * ground * mix(2.2, .8, uGold); c = f;
        if (sd < 2.) { vec3 w = texture2D(tW, vec2(vP.x / uR.x, 1. - vP.y / uR.y)).rgb * 4. - 2.; float deep = smoothstep(0., -26. * k, sd), read = 1. - uKeep * smoothstep(1.35, .8, abs(vP.y - uYw) / uEm);
          vec2 u = vP + w.xy * uAmp * read * (.25 + .75 * deep); vec3 r = texture2D(tU, vec2(u.x / uR.x, 1. - u.y / uR.y)).rgb; r = mix(r, texture2D(tU, vec2((u.x + w.x * uAmp.x * .35 * read) / uR.x, 1. - (u.y + uAmp.y * .3 * w.y * read) / uR.y)).rgb, vec3(0., .5, 1.));
          vec3 sky = mix(vec3(.30, .52, .85), vec3(1., .74, .36), uGold), v = f * .30 * (1. - .6 * deep) + r * (.62 + .38 * deep); v += sky * (max(w.z, 0.) * mix(.36, .46, uGold) + pow(max(w.z, 0.), 3.) * 1.1) * (.35 + .65 * read) * deep;
          v += sky * exp(-pow((sd + 2.5 * k) / (2.2 * k), 2.)) * .5; c = mix(f, v, smoothstep(1.2, -1.2, sd)); c = mix(c, r + (max(w.z, 0.) * .30 + pow(max(w.z, 0.), 3.) * .6), uG.y); } }
      vec2 v = vP / uR - .5; c *= 1. - .55 * dot(v, v) * (1. - uG.y); gl_FragColor = vec4(c, 1.); }`,
    { tN: { value: hallN }, tD: { value: hallD }, tU: { value: null }, tW: { value: null }, tS: { value: stain }, uI: { value: new THREE.Vector4() }, uP1: { value: new THREE.Vector4() }, uP2: { value: new THREE.Vector4() }, uP3: { value: new THREE.Vector4() }, uG: { value: new THREE.Vector4(1, 0, 0, 0) },
      uAmp: { value: new THREE.Vector2(20, 14) }, uGold: { value: 0 }, uRoom: { value: 1 }, uGlow: { value: 0 }, uKeep: { value: .6 }, uYw: { value: 800 }, uEm: { value: 180 }, uDamp: { value: 0 }, uNet: { value: 0 }, uT: { value: 0 } });

  // ---- on the boards: footprints, and drops on their way down
  const soles = (() => {                                       // left: his shoe, right: hers. White is wet
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 512; c.height = 256; g.fillStyle = '#000'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#fff'; g.filter = 'none';
    const sole = (x, k, w, toe) => { g.save(); g.translate(x, 128); g.scale(k * w, k); g.beginPath(); g.moveTo(-4, -112 - toe); g.bezierCurveTo(34, -112, 46, -78, 42, -44); g.bezierCurveTo(39, -14, 26, 4, 26, 24); g.lineTo(-24, 24); g.bezierCurveTo(-26, 0, -40, -18, -42, -46); g.bezierCurveTo(-44, -84, -30, -108, -4, -112 - toe); g.fill(); g.restore(); };
    sole(128, 1, 1, 0); g.beginPath(); g.ellipse(129, 200, 27, 38, 0, 0, 7); g.rect(102, 166, 54, 30); g.fill(); g.fillStyle = '#000'; g.fillRect(90, 156, 80, 9); g.fillStyle = '#fff'; sole(384, .9, .82, 12); g.beginPath(); g.ellipse(384, 196, 13, 15, 0, 0, 7); g.fill();
    const d = g.getImageData(0, 0, 512, 256), r = kit.random(4); for (let i = 0; i < d.data.length; i += 4) { const y = (i / 4 / 512) | 0; if (d.data[i]) d.data[i] = d.data[i] * (.78 + .22 * Math.sin(y * .55 + Math.sin(y * .13) * 3)) * (.85 + .15 * r()); } g.putImageData(d, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t; })();
  const prints = many(130, ['aA', 'aB'], 'attribute vec4 aA, aB; varying vec2 vU; varying vec4 vB; void main(){ vec2 v = uv - .5; vU = vec2((aB.w + .5 + v.x * aB.z) * .5, uv.y); vB = aB; float a = aB.x; vec2 q = vec2(v.x, -v.y) * aA.zw; gl_Position = at(aA.xy + vec2(q.x * cos(a) - q.y * sin(a), (q.x * sin(a) + q.y * cos(a)) * .46)); }',
    'uniform sampler2D tS; uniform float uGold; varying vec2 vU; varying vec4 vB; void main(){ float m = texture2D(tS, vU).r, e = texture2D(tS, vU + vec2(0., .02)).r, a = smoothstep(.15, .8, m) * vB.y; if (a < .01) discard; vec3 sky = mix(vec3(.25, .42, .7), vec3(1., .72, .36), uGold); gl_FragColor = vec4(vec3(.05, .035, .035) + sky * (.10 + .75 * max(0., m - e)), a * .78); }', { tS: { value: soles }, uGold: { value: 0 } }, THREE.NormalBlending);
  const falls = many(60, ['aA', 'aB'], 'attribute vec4 aA, aB; varying vec2 vU; varying vec4 vB; void main(){ vU = uv - .5; vB = aB; gl_Position = at(aA.xy + vU * aA.zw); }',
    'varying vec2 vU; varying vec4 vB; void main(){ float r = length(vU * 2.); float a = smoothstep(1., .2, r); gl_FragColor = vec4(vB.rgb * a * vB.a, 1.); }', {}, THREE.AdditiveBlending);
  const shine = many(40, ['aA', 'aB', 'aC'], 'attribute vec4 aA, aB, aC; varying vec2 vU, vV, vP; varying vec4 vC; void main(){ vV = vec2(uv.x, 1. - uv.y); vU = aB.xy + vV * aB.zw; vC = aC; vP = aA.xy + vV * aA.zw; gl_Position = at(vP); }',
    'uniform sampler2D tL, tS; uniform float uT; varying vec2 vU, vV, vP; varying vec4 vC; void main(){ float n = texture2D(tS, vP * .0031 + vec2(uT * .02, -uT * .03)).g - .5, m = texture2D(tS, vP * .0052 - uT * .021).g - .5; float g = texture2D(tL, vU + vec2(n, m) * vC.w, vC.z).g; g *= smoothstep(vC.y + .06, vC.y - .06, vV.x) * vC.x * (.75 + 1.6 * m); gl_FragColor = vec4(vec3(1., .74, .34) * max(g, 0.), 1.); }', { tL: { value: atlas }, tS: { value: stain }, uT: { value: 0 } }, THREE.AdditiveBlending);
  const front = new THREE.Scene(); [hall, shine.mesh, prints.mesh, falls.mesh].forEach((m, i) => { m.renderOrder = i; front.add(m); });

  const target = (o) => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o }), rtU = target(), rtW = target(); hall.material.uniforms.tU.value = rtU.texture; hall.material.uniforms.tW.value = rtW.texture;
  const fit = () => { rtU.setSize(size.px, size.py); rtW.setSize(Math.ceil(size.px / 3), Math.ceil(size.py / 3)); R2.set(size.w, size.h); }; fit();

  // ---- where everything lies in this window
  function layout(S) {
    const wide = S.w / S.h > 1.15 && S.w > 620, W = size.w, H = size.h, u = S.h / 966, L = { wide, S, W, H, u: Math.max(u, .55), F: S.y + S.h * (wide ? .285 : .25) };
    const sc = Math.max(W / IW, L.F / FOOT, (H - L.F) / (IH - FOOT)) * 1.03, cx = S.x + S.w / 2; L.img = [clamp(cx - DOOR * sc, W - IW * sc, 0), L.F - FOOT * sc, sc];
    L.em = wide ? Math.min(S.w * .885 / LONG, S.h * .2) : Math.min(S.w * .92 / 5.5, S.h * .135); L.yw = S.y + S.h * (wide ? .905 : .80); L.line = LINES.map((l, k) => {
      const out = [], gap = .34, rows = wide ? [[0, l.length]] : ROWS[k];
      rows.forEach(([a, b], r) => { const ws = l.slice(a, b), w = ws.reduce((s, x) => s + words[x].adv, 0) + gap * (ws.length - 1), em = L.em * (wide ? 1 : Math.min(1, S.w * .92 / L.em / w)); let x = cx - w * em / 2; const y = wide ? L.yw : S.y + S.h * .985 - em * .42 - (rows.length - 1 - r) * L.em * 1.16; for (const q of ws) { out.push({ word: q, x, y, em, w: words[q].adv * em, r: x + words[q].adv * em }); x += (words[q].adv + gap) * em; } });
      return out; });
    L.feet = L.F + S.h * (wide ? .065 : .05); L.tall = S.h * (wide ? .41 : .31); return L;
  }

  // ---- the two puddles: what they cover from when on. Boxes [left, right, top, bottom]
  const puddles = (L) => {
    const { S, W, H, line: l, em, wide } = L, y = (v) => S.y + S.h * v, low = wide ? .985 : 1.0, tail = (k) => l[k][TAIL[k]], all = [-W * .25, W * 1.25, L.F - S.h * .02, H * 1.25], near = H * 1.08;
    const word = (q, a, b, t) => [q.x - a * em, q.r + b * em, y(t), wide ? y(low) : q.y + em * .55], to = (q, t) => wide ? [q.x - .42 * em, W * 1.1, y(t), near] : [-W * .12, W * 1.12, y(t - .07), near], heads = (k, t) => { const q = l[k][TAIL[k] - 1]; return wide ? [-W * .12, q.r + .35 * em, y(t), near] : [-W * .3, W * 1.3, y(t - .1), q.y + em * .8]; };
    const none = (b) => { const x = (b[0] + b[1]) / 2, z = lerp(b[2], b[3], .7); return [x - 1, x + 1, z - 1, z + 1]; }, bone = (k) => wide ? [S.x + S.w * .01, l[k][TAIL[k] - 1].r + .5 * em, y(.40), y(1)] : [S.x + S.w * .02, S.x + S.w * .40, y(.40), y(.99)], nob = word(l[3][0], .55, .35, .53), alo = word(l[3][3], .5, .45, .55), T = (k) => sec(8 * k) - .55;
    return {
      one: [[-9, 0, nob], [sec(15), 5, wide ? word(l[3][0], .85, .75, .43) : word(l[3][0], .55, .35, .45)], [T(6), 5, none(nob)], [sec(78.5), 1.5, bone(0)], [T(11), 1.2, bone(1)], [T(12), 1.2, bone(2)], [T(13), 1.2, bone(3)], [sec(109), 4, none(nob)], [T(18), .1, all], [T(26), 4.5, heads(0, .40)], [T(27), 1.5, heads(1, .43)], [T(28), 1.5, heads(2, .47)], [T(29), 2.2, word(l[3][0], .75, .55, .46)], [T(30) + 2, 5, word(l[3][0], .6, .4, .52)]],
      two: [[-9, 0, none(alo)], [10.0, 2.2, alo], [sec(24), 6, word(l[3][3], .95, .85, .43)], [T(6), 1.6, to(tail(0), .47)], [T(7), 1.2, to(tail(1), .45)], [T(8), 1.2, to(tail(2), .43)], [T(9), 1.2, to(tail(3), .41)], [T(10), 1.2, to(tail(0), .41)], [T(11), 1.2, to(tail(1), .41)], [T(12), 1.2, to(tail(2), .41)], [T(13), 1.2, to(tail(3), .41)],
        [T(14) - .4, 1.4, to(l[3][3], .40)], [sec(120) + 1.2, 1.9, to(l[3][2], .38)], [sec(128) + .8, 1.9, to(l[3][1], .35)], [sec(133.6), 2.6, all], [T(26), 3.5, to(tail(0), .60)], [T(27), 1.6, to(tail(1), .66)], [T(28), 5, none(to(tail(2), .8))], [T(30) - .6, 3, wide ? [tail(3).x - 1.0 * em, l[3][3].r + .8 * em, y(.44), y(1.05)] : to(tail(3), .7)], [sec(245.5), 2.6, none(to(tail(3), .8))]],
    };
  };
  const box = (keys, t) => { let r = keys[0][2]; for (const [a, d, b] of keys) { if (t < a) break; const x = d ? ss(a, a + d, t) : 1; r = r.map((v, i) => lerp(v, b[i], x)); } return r; }, asEllipse = (v, b, g = 0) => v.set((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[1] - b[0]) / 2 + g, (b[3] - b[2]) / 2 + g * .5);

  // ---- the voice: every time a word sounds, first-hand or as an echo, with its place in the hall. who, lead, line, first word, age, turn, distance, level
  const SUNG = echoes.map(([t, who, lead, k, first, age, turn, dist, gain, w]) => ({ t, who, lead, k, first, age, turn: turn * Math.PI / 180, dist, gain, w, end: w.at(-1)[1] }));
  const lit = (k, i, t, from) => {                            // [brightness, how far it has been sung]
    let b = 0, p = 0; for (const e of SUNG) { if (e.t > t + .01) break; if (e.k !== k || e.t < from || e.who === 1) continue; const w = e.w[i - e.first]; if (!w || t < w[0]) continue; const g = e.lead ? 1 : clamp(Math.pow(10, (e.gain - 1) / 24) * (e.who === 2 ? 1.25 : .95), 0, 1), d = t - w[0], v = g * (d < w[1] - w[0] + .5 ? 1 : Math.max(e.lead ? .62 : .25, 1 - (d - (w[1] - w[0] + .5)) * .7)) * clamp(d / .05); if (v > b) b = v; p = Math.max(p, clamp(d / Math.max(.12, Math.min(.34, w[1] - w[0]))) * 1.1); }
    return [b, p]; };

  // ---- the drops: which instrument falls where. [part, place across, place down, ring height, wave length, speed, life, size of the drop]
  const LEAKS = [['kick', .5, .62, 1.0, 74, 330, 1.15, 1], ['side_snare/side', .23, .34, .62, 34, 360, .8, .55], ['side_snare/snare', .79, .30, .72, 40, 380, .8, .7], ['toms_cymbal/tom', .36, .7, .8, 56, 340, 1, .8], ['claps', .66, .5, .5, 30, 420, .7, .5], ['spring', .5, .4, 1.3, 90, 420, 1.6, 0], ['toms_cymbal/crash', .5, .3, .9, 50, 620, 1.4, 0]];
  const spot = (L, P, u, v, i) => {                            // a place in the water as it lies at that moment
    const a = P.one, b = P.two, wa = Math.max(0, a[1] - a[0]) * Math.max(0, a[3] - a[2]), wb = Math.max(0, b[1] - b[0]) * Math.max(0, b[3] - b[2]), q = (wa > 4e3 && (wb < 4e3 || (i * 7 % 10) / 10 < wa / (wa + wb))) ? a : b, x0 = Math.max(q[0], -20), x1 = Math.min(q[1], L.W + 20), y0 = Math.max(q[2], L.F), y1 = Math.min(q[3], L.S.y + L.S.h);
    return [lerp(x0, x1, .18 + .64 * u), lerp(y0, y1, .16 + .62 * v), wa > 4e3 || wb > 4e3]; };

  // ---- the people who leave: from bar 105 on every kick and stick is a step. Two and two they go to the door; when the band has stopped, one comes back and stands before you
  const STEPS = [], WALKS = [[.93, .80, 0, 13], [.60, .97, 4, 14], [.80, 1.0, 10, 15], [.47, .84, 15, 12]], BACK = Array.from({ length: 11 }, (_, i) => sec(240.5 + i) + (i > 9 ? .25 : 0));
  { const T = []; for (const p of ['kick', 'side_snare/side', 'side_snare/snare', 'toms_cymbal/tom']) for (const n of N.parts[p]) if (n[0] > sec(214)) T.push(n[0]); T.sort((a, b) => a - b); const U = T.filter((t, i) => !i || t - T[i - 1] > .3); U.forEach((t, i) => STEPS.push(t)); }

  const dancing = (t) => { const a = sec(60), b = sec(64), end = sec(240); let q = Math.min(t, end); q -= clamp(q - a, 0, b - a); return (q - .4) / 3.2 + 40; };                                                  // how often they have swayed by then: once in a bar, the turns on one and three

  let L = null, key = '';
  const draw = (f) => {
    const t = f.t, S = f.safe, k = `${size.w},${size.h},${S.x.toFixed(1)},${S.y.toFixed(1)},${S.w.toFixed(1)},${S.h.toFixed(1)}`; if (k !== key) { key = k; L = layout(S); L.keys = puddles(L); }
    const { W, H, F, em, u, wide, img } = L, at = (s) => ({ one: box(L.keys.one, s), two: box(L.keys.two, s) }), P = at(t), e = clamp(f.enter), sec12 = e * 12;
    // how much gold: from the turn on, a bar at a time; at the end it stays as morning
    const gold = .92 * (ss(90, 116, t) * .55 + ss(108.5, 116, t) * .45), chop = N.hit('chops', t, .13), chopE = N.hit('chops/echo', t, .16), bub = N.hit('organ/bubble', t, .12), pad = N.now('organ/pad', t).reduce((s, n) => Math.max(s, ss(0, .5, n.age) * ss(n.d + .6, n.d, n.age)), 0);
    const still = 1 - ss(sec(59.6), sec(60.6), t) * (1 - ss(sec(63.4), sec(64.6), t)), late = ss(sec(236), sec(241), t), lamp = clamp(.62 + .3 * gold + .45 * chop + .22 * chopE + .16 * bub + .25 * pad - .25 * (1 - still) - .3 * late, 0, 1.6);

    // -- arrival: the last picture was only the reflection in this puddle
    const melt = e >= 1 ? 0 : 1 - ss(.48, .75, e), shrink = e >= 1 ? 1 : ss(.24, .95, e);
    // -- the bass
    const bn = N.last('bass', t); let bs = 0, bk = 20; if (bn) { bs = (bn.age < bn.d ? clamp(bn.age / .03) * (.55 + .45 * Math.exp(-bn.age * 2.2)) : .55 * Math.exp(-(bn.age - bn.d) / .07)) * (.35 + .65 * bn.v); bk = 15 * Math.pow(2, (bn.pitch - 33) / 12 * .8); }
    wave.material.uniforms.uS.value.set(bs * .52 * (e < 1 ? ss(.1, .5, e) : 1), bk, (.10 * (.35 + .65 * still) + .05 * gold) * (e < 1 ? ss(.08, .4, e) : 1), F - S.h * .1); wave.material.uniforms.uT.value = t % 1000; wave.material.uniforms.uK.value = Math.max(S.h, S.w * .5);

    // -- rings and drops
    let nr = 0; const ring = (x, y, r, h, len, wid) => { if (nr < NR && h > .004) { ringA[nr].set(x, y, r, h); ringB[nr].set(len, wid, 0, 0); nr++; } }; falls.start(); const water = [lerp(.55, 1, gold), lerp(.72, .82, gold), lerp(1, .5, gold)];
    const drop = (x, y, wait, s, fall = .34) => { if (wait <= 0 || wait > fall) return; const g = 1 - Math.pow((fall - wait) / fall, 2), h0 = y + 60 * u, len = (26 + 120 * (1 - wait / fall)) * s * u; falls.add([x, y - g * h0 - len / 2, 5.5 * s * u, len, 0, 0], [...water, .95]); };
    const splash = (x, y, a, s) => { if (a < 0 || a > .32) return; const q = a / .32; for (let j = 0; j < 5; j++) { const w = (j - 2) / 2; falls.add([x + w * 46 * s * u * q, y - (1 - Math.pow(2 * q - .8, 2) / .64 * .9) * 40 * s * u * (1 - Math.abs(w) * .35), 7 * s * u * (1 - q * .5), 9 * s * u * (1 - q * .5)], [...water, .9 * (1 - q)]); } };
    if (e < 1) for (const [z, x, y, s] of [[.10, .5, .5, 1.3], [.22, .32, .62, .8], [.31, .7, .44, .9], [.40, .55, .7, 1], [.5, .4, .5, .8]]) { const a = (e - z) * 12, X = W * x, Y = H * y; drop(X, Y, -a, 1.4 * s, .5); splash(X, Y, a, 1.6 * s); if (a > 0 && a < 4) ring(X, Y, a * 520 * u, s * 1.6 * Math.exp(-a / 1.3) * Math.min(1, a / .1), 120 * u, 1.7); }
    const song_ = e < 1 ? ss(.4, .7, e) : 1; for (const [part, pu, pv, h, len, v, life, big] of LEAKS) { if (song_ < .5) break;
      const m = N.last(part, t + .34); if (!m) continue;
      for (let j = m.i; j >= 0 && j > m.i - 4; j--) { const q = N.parts[part][j], a = t - q[0]; if (a > life * 2.6) break; const [x, y, wet] = spot(L, at(q[0]), (pu + .23 * Math.sin(j * 2.4 + pu * 9)) , clamp(pv + .2 * Math.sin(j * 3.7)), j), s = (.55 + .45 * q[3]) * (wide ? 1 : .8); if (!wet) continue; if (big) { drop(x, y, -a, big * s); splash(x, y, a, big * s); } if (a > 0) ring(x, y, a * v * u * lerp(.7, 1.1, (y - F) / S.h), h * s * Math.exp(-a / life) * Math.min(1, a / .05), len * u, 1.25); } }
    const hat = N.last('hats/hat', t); if (hat && song_ > .5) for (let j = hat.i; j > hat.i - 4 && j >= 0; j--) { const q = N.parts['hats/hat'][j], a = (t - q[0]) / .22; if (a > 1) break; for (let m = 0; m < 2; m++) { const r = (n) => { const z = Math.sin((j * 2 + m) * 12.9898 + n * 78.233) * 43758.5453; return z - Math.floor(z); }, [x, y, wet] = spot(L, P, r(1) * 1.3 - .15, r(2) * 1.2 - .1, j + m); if (wet) falls.add([x, y, 26 * u * (.4 + a), 7 * u * (.4 + a)], [...water, .5 * q[3] * (1 - a)]); } }

    // -- the lamps of the garlands: one string answers the chops, one the organ
    bulbs.start(); const strings = wide ? [[.68, .10, 'c'], [.985, .07, 'o']] : [[.60, .05, 'c'], [.985, .03, 'o']];
    for (const [y, sag, w] of strings) { const n = wide ? 26 : 12; for (let i = 0; i < n; i++) { const x = (i + .5) / n, c = (x * 3) % 1, Y = S.y + S.h * (y - sag * (1 - Math.pow(2 * c - 1, 2)) + sag * .5), odd = i % 2, b = w === 'c' ? .42 + (odd ? .75 * chop : .55 * chopE + .2 * chop) : .34 + .62 * bub * (i % 4 === N.count('organ/bubble', t) % 4 ? 1 : .35) + .3 * pad, z = 46 * u * (.8 + .5 * b); bulbs.add([W * (x * 1.04 - .02), Y, z * 2.1, z * 2.1], [1, .60, .22, clamp(b * (1 - .75 * late) * (.6 + .4 * still), 0, 1.3)]); } }

    // -- the people. They turn their weight with the beat, one step in two beats; when the music is gone they stand still and look at you
    // the films run with the beat, one bar for one sway, and stand still with the band
    const step = dancing(t); FILMS.forEach(([, , sway], i) => films[i].follow(step * sway, f.playing && still > .98, f.rate * sway / 3.2));
    folk.start(); const beat = N.beat(t), one = N.hit('kick', t, .22), live = still * (1 - ss(sec(238), sec(242), t)), pointer = f.pointer?.[0] ?? 0;
    const put = (n, x, y, h, sway, bob, tone, a) => { const m = IN[n]; if (m) { if (films[m[0]].here && a > .01) { const z = h * FILMS[m[0]][3]; folk.add([x, y, z * m[2] / TALL * (1344 / 768), z], tone < .5 ? [m[1] + m[2] - .004, TOP, .008 - m[2], TALL] : [m[1] + .004, TOP, m[2] - .008, TALL], [sway, bob, 2 * (m[0] + 1) + Math.min(tone, .99), a]); } return; }
      const q = sheet.at(n), I = sheet.texture.userData; if (a > .01) folk.add([x, y, q.wide / 1 * h, q.tall * h], [q.x / Iw(I), q.y / Ih(I), q.w / Iw(I), q.h / Ih(I)], [sway, bob, tone, a]); };
    for (const pass of [1, 0]) DANCERS.forEach(([n, x, s, z, from, till], i) => { if ((z > .5) !== !!pass) return; const a = ss(from, from + 5, t) * (1 - ss(till, till + 5, t)); if (a <= 0) return; if (!wide && !pass && !['old', 'father', 'back'].includes(n)) return; const ph = i * 1.7, sw = Math.sin((beat / 2 + (i % 2) * .5) * Math.PI * 2 / 2 + ph * .12), X = S.x + S.w * (wide ? x : pass ? .5 + (x - .5) * 1.15 : { old: .5, father: .13, back: .87 }[n] ?? x); put(n, X - pointer * (6 + 8 * (1 - z)) * u, L.feet - z * S.h * .045, L.tall * s, sw * .012 * live, (.025 * one + .012 * (1 - Math.cos(beat * Math.PI * 2))) * live, z > .5 ? .25 : 1, a); });
    { const [x, s, when] = STRANGER, a = Math.max(...when.map(([a, b]) => ss(a, a + 1.6, t) * (1 - ss(b - 1.6, b, t)))), g = ss(128, 134, t) * live, sw = Math.sin((beat / 2 + .25) * Math.PI); if (a > .01) put('stranger', S.x + S.w * (wide ? x : .69) + sw * 5 * u * g - pointer * 14 * u, L.feet + 4 * u, L.tall * s, sw * .06 * g + .010 * Math.sin(t * .6), .02 * one * g, .99, a); }
    // the trombone: he stands at the far right while the voice is lost; his slide shines where the note is
    const bone = N.last('horns/bone', t), hn = N.last('horns/section', t), alone_ = ss(sec(79), sec(80), t) * (1 - ss(sec(109), sec(113), t)), band = ss(116, 121, t) * (1 - ss(166, 171, t)), player = (X, Y, h, a, n) => {
      const on = n ? (n.age < n.d ? clamp(n.age / .05) : Math.exp(-(n.age - n.d) / .15)) : 0, q = sheet.at('bone'), slide = n ? (72 - n.pitch) / 24 : .4; put('bone', X, Y, h, .02 * Math.sin(beat * Math.PI) + .05 * on, -.012 * on, 1, a);
      if (on > .02) for (let i = 0; i < 3; i++) { const z = (230 - 55 * i) * u * on * (.7 + .3 * n.v); const g = clamp(.12 + .78 * slide - .2 * i, -.1, 1); bulbs.add([X + q.wide * h * (lerp(.43, .03, g) - .5), Y + h * lerp(.80, .69, g), z * 1.6, z], [1, .74, .32, a * (.95 - .2 * i)]); } };
    if (alone_ > .01) player(S.x + S.w * (wide ? .275 : .24), L.feet, L.tall * 1.02, alone_, bone); if (band > .01) player(S.x + S.w * (wide ? .555 : .31), L.feet - S.h * .03, L.tall * .8, band, hn);

    // -- the words
    signs.start(); const bl = clamp(Math.floor((t + .55 - .4) / 6.4), 0, 31), from = HANGS[bl], t0 = sec(8 * bl) - .55, sameAs = HANGS[bl - 1] === from, inn = sameAs ? 1 : ss(t0 - .05, t0 + .25, t), nextOther = HANGS[bl + 1] !== from, out = nextOther && bl < 31 ? 1 - ss(t0 + 6.4 - .3, t0 + 6.4, t) : 1; let brightest = 0;
    const cell = (q) => [q.x - .28 * q.em, q.y - 1.12 * q.em, (words[q.word].adv + .56) * q.em, 1.68 * q.em];
    // while the voice has lost the beginning of the line the trombone plays it: its notes make those lamps glimmer
    const plays = alone_ * (bone ? (bone.age < bone.d ? clamp(bone.age / .06) : Math.exp(-(bone.age - bone.d) / .25)) : 0) * .46;
    L.line[from].forEach((q, i) => { let [b, p] = lit(from, i, t, sameAs ? t0 - 3 : t0 - .3); if (i < TAIL[from] && plays > b) { b = plays; p = 1.2; } brightest = Math.max(brightest, b); signs.add(cell(q), words[q.word].uv, [b * inn * out, p, inn * out * (1 - .5 * late), 0], [.55 * chopE + .35 * chop * (1 - b * .5), t * 3 % 1 > .5 ? .1 : .6, gold, 0]); });
    // -- the echoes: a ring for each, and it takes its word with it
    let ghosts = 0; for (let j = SUNG.length - 1; j >= 0 && ghosts < 26; j--) { const s = SUNG[j]; if (s.t > t || s.t < t - 9 || s.lead || s.who || s.w.length > 3) continue; s.w.forEach((w, i) => { const a = t - w[0] - .12; if (a < 0 || a > 2.6) return; const q = L.line[s.k][s.first + i]; if (!q) return; const lv = clamp(Math.pow(10, (s.gain + 1) / 22), 0, 1), go = (60 + 24 * s.dist) * u * (1 - Math.exp(-a * .9)) * 1.6, dx = Math.sin(s.turn) * go, dy = -Math.cos(s.turn) * go * .7 - 30 * u * a, z = 1 - .16 * a * (Math.cos(s.turn) > 0 ? 1 : .3), c = cell(q); ghosts++;
      signs.add([c[0] + dx + c[2] * (1 - z) / 2, c[1] + dy + c[3] * (1 - z) / 2, c[2] * z, c[3] * z], words[q.word].uv, [(s.k === from ? .42 : .16) * lv * Math.exp(-a / .9) * clamp(a / .15), 2, 0, clamp(s.age * .3 + a * 1.1, 0, 4)], [0, 0, gold, Math.sin(s.turn) * .05 * a]); if (i === s.w.length - 1 && a < 1.8 && song_ > .5) ring(q.x + q.w / 2, q.y - q.em * .3, a * 420 * u, .5 * lv * Math.exp(-a / .8), 60 * u, 1.3); }); }

    // -- the lines that come round again shine up on the walls: left of the door, right of it, the older the softer; when everybody sings the one line it stands on both sides
    shine.start(); if (wide && t > 110 && t < 200) { const all_ = ss(sec(199.5), sec(200.2), t) * (1 - ss(sec(207.4), sec(208.2), t)), hang = (l, i0, i1, k, cx, y, e_, lv, soft, times) => { const ws = l.slice(i0, i1), w = ws.reduce((s, x) => s + words[x].adv, 0) + .34 * (ws.length - 1); let x = cx - w * e_ / 2; ws.forEach((q, j) => { const [a, b] = times[j] ?? [1e9, 1e9], d = t - a, v = lv * clamp(d / .08) * (1 - ss(b - a + .7, b - a + 2.1, d)); if (v > .01) shine.add([x - .28 * e_, y - 1.12 * e_, (words[q].adv + .56) * e_, 1.68 * e_], words[q].uv, [v, clamp(d / Math.max(.15, Math.min(.35, b - a))) * 1.15, soft, .004 + .004 * soft]); x += (words[q].adv + .34) * e_; }); };
      const lx = img[0] + 595 * img[2], rx = img[0] + 1345 * img[2], sx = img[0] + 1735 * img[2], room = 330 * img[2]; 
      if (all_ > 0) { const s = SUNG.find((q) => q.lead && q.k === 3 && Math.abs(q.t - sec(200)) < 1.5); if (s) { hang(LINES[3], 0, 2, 3, lx, F - S.h * .115, room / 5.6, .95 * all_, 1.2, s.w); hang(LINES[3], 2, 4, 3, rx, F - S.h * .115, room / 5.6, .95 * all_, 1.2, s.w.slice(2)); } }
      if (all_ < 1) for (const s of SUNG) { if (s.t > t) break; if (s.lead || s.who || s.w.length < 4 || s.t < t - 9) continue; const slot = s.age < 3.6 || s.age === 4 ? 0 : s.age < 5 ? 1 : 2, l = LINES[s.k], cut = TAIL[s.k], cx = [rx, lx, rx][slot], y0 = F - S.h * [.165, .165, .165][slot], e_ = room / (slot ? 7.4 : 6.6), lv = (1 - all_) * [.62, .5, .3][slot]; if (slot === 2) { hang(l, 0, cut, s.k, sx, y0 + S.h * .02, e_ * .8, lv, 2.4, s.w); hang(l, cut, l.length, s.k, sx, y0 + S.h * .1, e_ * .8, lv, 2.4, s.w.slice(cut)); } else { hang(l, 0, cut, s.k, cx, y0, e_, lv, 1.3 + slot * .5, s.w); hang(l, cut, l.length, s.k, cx, y0 + S.h * .095, e_, lv, 1.3 + slot * .5, s.w.slice(cut)); } } }

    // -- the footprints
    prints.start(); if (t > 166) {
      const foot = (x, y, lead, turn, wide_, heel, a) => { const q = (y - F + S.h * .07) / (S.h * .74), z = 138 * u * q; if ([P.one, P.two].some((b) => Math.hypot((x - (b[0] + b[1]) / 2) / (b[1] - b[0] + 1) * 1.8, (y - (b[2] + b[3]) / 2) / (b[3] - b[2] + 1) * 1.8) < 1)) return; prints.add([x + lead * z * .27, y, z * (heel ? .84 : 1), z * (heel ? .84 : 1)], [turn, a, lead > 0 ? 1 : -1, heel ? 1 : 0]); };
      const n = STEPS.length, door = img[0] + DOOR * img[2]; for (const [x0, y0, from, len] of WALKS) for (let i = 0; i < len; i++) { const b = STEPS[from + i]; if (b === undefined || t < b) break; const v = i / (len - 1), y = lerp(S.y + S.h * y0, F + S.h * .012, 1 - Math.pow(1 - v, 1.7)), x = lerp(S.x + S.w * x0, door, Math.pow(1 - (y - F) / (S.y + S.h * y0 - F), .9)), q = (y - F + S.h * .07) / (S.h * .74), side = i % 2 ? 1 : -1, a = clamp((t - b) / .06) * lerp(1, .45, ss(4, 40, t - b)), tilt = (door - x) / W * 1.1;
        foot(x - 62 * u * q, y, side, tilt, 1, false, a); foot(x + 66 * u * q, y - 12 * u * q, -side, tilt, 1, true, a); }
      const to = [S.x + S.w * (wide ? .63 : .66), S.y + S.h * (wide ? .925 : .62)]; BACK.forEach((b, i) => { if (t < b) return; const last = i > 9, v = Math.min(i, 9) / 9, y = lerp(F + S.h * .02, to[1], Math.pow(v, 1.6)), x = lerp(door, to[0], Math.pow(v, 1.5)); foot(x, y, i % 2 ? 1 : -1, Math.PI + (last || i > 8 ? 0 : -(to[0] - door) / W * .8), 1, false, clamp((t - b) / .06)); }); }

    for (; nr < NR; nr++) ringA[nr].set(0, 0, 0, 0); [bulbs, folk, signs, shine, prints, falls].forEach((m) => m.done());
    const U = back.material.uniforms, V = hall.material.uniforms; U.uI.value.set(img[0] + DOOR * img[2], Math.max(img[2], .9) * 1.02, S.h * .60 / 724, 0); U.uF.value = F; U.uTop.value = (Math.min(...L.line[from].map((q) => q.y - q.em * .55)) - F) / .80; U.uLamp.value = lamp; veil.material.uniforms.uOld.value = melt; veil.visible = melt > 0; folk.mesh.material.uniforms.uLamp.value = lamp;
    [bulbs, folk, signs].forEach((m) => { m.mesh.visible = m.n > 0 && melt < 1; });
    V.uI.value.set(img[0], img[1], img[2], 0); asEllipse(V.uP1.value, P.one, 5 * u * one); asEllipse(V.uP2.value, P.two, 5 * u * one); const goal = P.two[1] - P.two[0] > 50 ? P.two : P.one, big = [-W * .9, W * 1.9, -H * 1.1, H * 2.1]; if (e < 1) asEllipse(V.uP3.value, big.map((v, i) => lerp(v, goal[i], shrink))); else V.uP3.value.set(-9e3, -9e3, 1, 1);
    V.uG.value.set(u, e < 1 ? 1 - ss(.26, .42, e) : 0, e < 1 ? 1 : 0, 0); V.uAmp.value.set(21 * u, 15 * u).multiplyScalar(e < 1 ? lerp(1.7, 1, shrink) : 1); V.uGold.value = prints.mesh.material.uniforms.uGold.value = gold; V.uRoom.value = lerp(.72, 1, ss(0, 14, t)); V.uGlow.value = lamp * .5; V.uKeep.value = .76 * clamp(brightest * 1.7) * inn; V.uYw.value = wide ? L.yw - em * .25 : S.y + S.h * .82; V.uEm.value = wide ? em * .85 : S.h * .26; V.uDamp.value = ss(166, 172, t); V.uT.value = shine.mesh.material.uniforms.uT.value = t; V.uNet.value = (e < 1 ? 0 : 1) * ss(100, 118, t) * (1 - .75 * ss(168, 186, t)) * (.6 + .4 * lamp);
    renderer.setRenderTarget(rtW); renderer.render(waves, cam); renderer.setRenderTarget(rtU); renderer.render(under, cam); renderer.setRenderTarget(null); renderer.render(front, cam);
  };
  const Iw = (I) => I.w || 1, Ih = (I) => I.h || 1;
  await kit.warm(renderer, under, cam, rtU); await kit.warm(renderer, waves, cam, rtW); await kit.warm(renderer, front, cam);
  return { draw, size() { fit(); key = ''; }, end() { [rtU, rtW, atlas, stain, soles].forEach((x) => x.dispose()); for (const s of [under, waves, front]) s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); } };
}
