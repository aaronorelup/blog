// Song 18, "Where's the Moon?". One strip of paper is pulled past one lamp, and the lamp is the moon. README.md says how it fits together.
export const arrives = 'own';

// ---- small helpers: everything is worked out from the second, nothing is remembered ----
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const keys = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mix(K[i - 1][1], K[i][1], ss(K[i - 1][0], K[i][0], t)); return K.at(-1)[1]; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---- the words, as they are cut into cards. n: how often the same cards are sung before they move on ----
const BLOCKS = [
  [['The moon is', 'coming home with us.']], [["It hasn't got", 'a car.']], [["It hasn't got a coat,", 'or shoes.']], [['Does it know', 'how far?']],
  [["Where's the moon?", "There's the moon!"], 2], [['Behind a tree']], [['There!', 'Coming home with me.']],
  [['The light is red,', 'and so we wait.']], [['The moon', 'is waiting too.']], [['A boy looks up', 'from the car next door.']], [['Is it going home', 'with you?']],
  [["Where's the moon?", "There's the moon!"], 2], [['Behind a tree']], [['There!', 'Coming home with me.']],
  [['We stop for gas.']], [['The moon looks in', 'at the candy,', 'row by row.']], [['I think the moon', 'wants one of those.']], [['Well, the moon', 'can tell me', 'so.']],
  [["Where's the moon?", "There's the moon!"], 2], [['Behind a tree', 'There!'], 2], [['Behind a tree', 'behind a tree', 'behind a tree']], [['There!', 'Coming home with me.']],
  [["And here's our street,", "and here's our house,"]], [['the moon', 'above the door.']], [['It got here first.', 'It always does.']], [['It did when', 'I was four.']],
  [["Where's the moon?"], 2], [["There's the moon."]], [['Home with me.']],
];

// ---- where in the song things are ----
const DARK = [107.16, 110.77];                       // chorus 3: the band is silent and a tree stands before the lamp
const SHOP = [73.0, 89.4], HOME = 124.4, OUT = 151.62;    // at the gas station; the car stands before the house; the last guitar note, the paper comes loose
const BEAT = 170, LATE = 190;                        // units the strip moves in a beat; units the moon hangs behind for each beat the clarinet is late

const LIGHT = /* glsl */`
uniform vec4 uLamp; uniform vec4 uLamp2; uniform vec3 uTint;            // x, y, radius, how bright | on, covered, front light, paper
float lampHalo(vec2 p) { float d = length(p - uLamp.xy); return uLamp.w * (1. - .93 * uLamp2.y) * (1.2 * exp(-d / 140.) + .60 / (1. + pow(d / 430., 2.)) + .06); }
float lampDisc(vec2 p) { float d = length(p - uLamp.xy); return uLamp.w * (1. - smoothstep(uLamp.z - 3., uLamp.z + 4., d)); }
vec3 dec(vec3 c) { return c * (c * (c * .305306011 + .682171111) + .012522878); }
vec3 enc(vec3 c) { return max(1.055 * pow(max(c, 0.), vec3(.4166667)) - .055, 0.); }
vec3 film(vec3 c) { return 1. - exp(-c * 1.55); }`;

export default async function scene({ root, kit, size, song }) {
  const N = await kit.notes(), { THREE, renderer } = await kit.three(), LEN = song.duration || 162;
  await kit.font('Cut', 'cut.woff2');
  const sky = await kit.texture('sky.webp'); sky.wrapS = sky.wrapT = THREE.MirroredRepeatWrapping; sky.needsUpdate = true;
  const old = kit.before(), sheets = {}; for (const n of ['car', 'hills', 'trees', 'stops', 'home']) try { sheets[n] = await kit.sheet(n); } catch (e) { /* not cut out yet */ }
  const find = {}; for (const [k, s] of Object.entries(sheets)) for (const n of s.names) find[n] = { s, k, ...s.at(n) };

  // ---- the strip: how far it has been pulled at every second. It moves on the beat and only while the band plays ----
  const HZ = 120, pull = new Float32Array(Math.ceil((LEN + 2) * HZ)); {
    let x = 0, b0 = 0; for (let i = 1; i < pull.length; i++) {
      const t = i / HZ, b = N.beat(Math.min(t, LEN - .5)); let r = BEAT * ss(-.2, 1.4, t);
      r *= 1 - ss(34.9, 37.3, t) * (1 - ss(52.3, 53.5, t)); r *= 1 - ss(71.4, 73.3, t) * (1 - ss(89.3, 90.1, t));
      if (t > DARK[0] && t < DARK[1]) r *= 1 - ss(DARK[0], DARK[0] + .2, t); if (t >= DARK[1]) r *= 1 + 1.5 * Math.exp(-(t - DARK[1]) / .45);
      r *= mix(1, .9, ss(115, 116.5, t)) * (1 - ss(121, HOME, t)); x += r * Math.max(0, b - b0) * (1 + .3 * Math.cos(6.2832 * b)); b0 = b; pull[i] = x;
    }
  }
  const P = (t) => { const x = cl(t * HZ, 0, pull.length - 2), i = Math.floor(x); return pull[i] + (pull[i + 1] - pull[i]) * (x - i); };

  // ---- how a note rises and falls ----
  let SPAN = 960, POLE = 0, fitted = '';                                                        // no pole stands before the moon where the strip stands still
  function fitPoles(v) { const key = [v.kx, v.homeX].join(); if (key === fitted) return; fitted = key; const a = P(45) - 361 * v.kx, b = P(126) + v.homeX; let m = 9; for (let s = 900; s <= 1020; s++) { const q = Math.abs((b - a) / s - Math.round((b - a) / s)); if (q < m) { m = q; SPAN = s; } } POLE = (b - SPAN * .36) % SPAN; }

  const env = (part, t, rise = .07, fall = .28, sag = .55) => { let e = 0; const n = N.last(part, t); for (let k = 0; n && k < 3; k++) { const q = N.parts[part][n.i - k]; if (!q) break; const a = t - q[0], d = q[1]; e = Math.max(e, q[3] * Math.min(1, a / rise) * (1 - sag * cl(a / Math.max(d, 1.2))) * (a > d ? Math.exp(-(a - d) / fall) : 1)); } return e; };
  const lastMoon = N.parts.clarinet.at(-1);          // the note that stays when everybody has gone
  const moonSings = (t) => { if (t < lastMoon[0]) return env('clarinet', t); const k = (t - lastMoon[0]) / lastMoon[1]; return 1.25 * keys([[0, .02], [.1, .4], [.5, .42], [.8, .26], [.97, .05], [1.02, 0]], k); };

  // ---- the moon: as far behind the car as the clarinet is late, in verse 4 as far ahead ----
  const LAG = [[0, -3], [6, -3], [14, -2.5], [18.4, -2.2], [27, -2], [36, -1.9], [52, -1.75], [58, -1.5], [70, -1.45], [90, -1], [110.6, -1], [112, -.6], [113.6, -.55], [116.1, 4], [118.8, 3.8], [122.6, 3.16], [200, 3.158]];

  // ---- pictures of paper ----
  const stage = new THREE.Scene(), front = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, 1, 1, 0, -10, 10), flat = new THREE.Scene(), one = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const unit = new THREE.BufferGeometry(); unit.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, 0, 0, .5, 0, 0, -.5, 1, 0, .5, 1, 0]), 3)); unit.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2)); unit.setIndex([0, 1, 2, 2, 1, 3]);
  const blend = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide };
  const vert = 'uniform vec4 uAt; varying vec2 vUv; void main() { vUv = uAt.xy + uv * uAt.zw; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
  const things = [];
  function piece(name, order, shade = 1) {                    // one paper piece; put(x, y, tall, flip, turn) every picture
    const q = find[name]; if (!q) return { put() {}, hide() {}, shade() {}, wide: 0, none: true };
    const S = q.s, m = new THREE.Mesh(unit, new THREE.ShaderMaterial({ ...blend, vertexShader: vert, uniforms: { map: { value: S.texture }, uAt: { value: new THREE.Vector4() }, uShade: { value: shade } },
      fragmentShader: 'uniform sampler2D map; uniform float uShade; varying vec2 vUv; void main() { vec4 c = texture2D(map, vUv); vec3 s = pow(max(c.rgb, 0.), vec3(.4545)); gl_FragColor = vec4(s * uShade * c.a, c.a); }' }));
    m.renderOrder = order; m.frustumCulled = false; m.visible = false; stage.add(m); things.push(m);
    const dim = sizes[q.k]; m.material.uniforms.uAt.value.set(q.x / dim[0], 1 - (q.y + q.h) / dim[1], q.w / dim[0], q.h / dim[1]);
    return { m, wide: q.w / q.h, shade(x) { m.material.uniforms.uShade.value = x; }, hide() { m.visible = false; }, put(x, y, tall, flip = 1, turn = 0, sx = 1) { m.visible = true; m.position.set(x, y, 0); m.scale.set(tall * q.w / q.h * flip * sx, tall, 1); m.rotation.z = turn; } };
  }
  const sizes = {}; for (const k in sheets) sizes[k] = (await kit.json(`media/${k}.json`)).size;
  const many = (name, order, k, shade) => Array.from({ length: k }, () => piece(name, order, shade));

  const hillsFar = many('hills', 1, 4, .92), hillsNear = many('hills', 2, 4, .7), poles = many('pole', 6, 6), hedges = many('hedge', 8, 5), barn = piece('barn', 3), light = piece('light', 7), station = piece('station', 8.4), candy = piece('candy', 8.3);
  const house = piece('house', 8.6), lit = piece('lit', 8.7), opened = piece('opened', 8.7), shut = many('shut', 8.6, 3), street = [piece('house3', 8.5), piece('house2', 8.4), piece('house2', 8.5), piece('house3', 8.4)];
  const car2 = piece('car2', 11), glass = piece('glass', 12), car = piece('car', 12.6), wheels = [piece('wheel', 13), piece('wheel', 13)], kid = piece('kid', 12.3), nap = piece('nap', 12.3), dad = piece('dad', 12.4), arm = piece('arm', 13.2), hands = [piece('hand', 12.5), piece('hand', 12.5)], carry = piece('carry', 11.5);
  const road = new THREE.Mesh(unit, new THREE.ShaderMaterial({ ...blend, vertexShader: 'varying vec2 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xy; gl_Position = projectionMatrix * viewMatrix * w; }', uniforms: { sky: { value: sky }, uX: { value: 0 } },
    fragmentShader: 'uniform sampler2D sky; uniform float uX; varying vec2 vP; void main() { float x = vP.x + uX, e = 74. + 3. * sin(x * .021) + 2. * sin(x * .083) + 1.3 * sin(x * .31); vec3 g = texture2D(sky, vec2(x / 620., vP.y / 260.)).rgb; float l = pow(dot(g, vec3(.4)), .4545); float a = smoothstep(e + 1., e - 1., vP.y), rim = smoothstep(e - 5., e - .5, vP.y); vec3 c = vec3(.235, .225, .22) * (.55 + .9 * l) + rim * .42; float q = mod(x + 40., 170.), s = smoothstep(0., 3., q + 2. * sin(vP.y * .4)) * smoothstep(92., 88., q + 2. * sin(vP.y * .5 + 1.)) * smoothstep(-40., -38., vP.y + sin(x * .13)) * smoothstep(-22., -24., vP.y + sin(x * .11)); c = mix(c, vec3(.60, .55, .44) * (.6 + .8 * l), s); c *= mix(1., .45, smoothstep(40., -230., vP.y)); gl_FragColor = vec4(c * a, a); }' })); road.renderOrder = 10; road.frustumCulled = false; stage.add(road);

  // trees: each stands so that it lets the lamp go at the word "There!" (or covers it at the word "tree")
  const lampX = (t, v) => { let s = keys(LAG, t) * LATE; s *= s > 0 ? v.homeX / 600 : v.kx; const w = ss(72.3, 73.7, t) * (1 - ss(88.3, 89.9, t)); return mix(s, v.shopX, w); };
  const TREES = [[29.9, 'tree1', 560, 1], [66.8, 'tree3', 1190, 1], [100.34, 'tree2', 400, 1], [102.64, 'tree1', 420, -1], [104.95, 'tree2', 420, -1], [106.05, 'tree1', 440, 1], [110.9, 'tree3', 1330, -1]].map(([free, n, wide, flip], i) => ({ free, wide, flip, p: piece(n, 9 + i * .01, .8) }));
  const SIDE = [[2.5, 'tree1', 420], [12.4, 'tree2', 360], [17.1, 'tree1', 380], [24.6, 'tree2', 300], [57.4, 'tree1', 420], [93.6, 'tree2', 300], [97.3, 'tree1', 330], [114.4, 'tree2', 380]].map(([t, n, wide], i) => ({ t, wide, p: piece(n, 5 + i * .01, .75), flip: i % 2 ? 1 : -1 }));

  // ---- the telephone wires are the guitar's six strings ----
  const OPEN = [40, 45, 50, 55, 59, 64], SEG = 28, wireGeo = new THREE.BufferGeometry(), wireN = 6 * 5 * SEG, wirePos = new Float32Array(wireN * 12), wireIdx = [];
  for (let i = 0; i < wireN; i++) wireIdx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
  wireGeo.setAttribute('position', new THREE.BufferAttribute(wirePos, 3)); wireGeo.setIndex(wireIdx); const wires = new THREE.Mesh(wireGeo, new THREE.ShaderMaterial({ ...blend, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'void main() { gl_FragColor = vec4(.07, .07, .08, 1.); }' })); wires.renderOrder = 6.5; wires.frustumCulled = false; stage.add(wires);
  const plucks = [[], [], [], [], [], []]; for (const [t, d, p, v] of N.parts.guitar) { let s = 5; while (s > 0 && (OPEN[s] > p || (plucks[s].length && t - plucks[s].at(-1)[0] < .03))) s--; plucks[s].push([t, v]); }
  const shake = (s, t) => { const L = plucks[s]; let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; if (L[m][0] <= t) a = m + 1; else b = m; } let y = 0; for (let i = a - 1; i >= 0 && i > a - 3; i--) { const g = t - L[i][0]; y += L[i][1] * Math.exp(-g / .42) * Math.sin(g * (46 + s * 5)); } return y; };
  const ARM = [[-62, 792], [-38, 792], [38, 792], [62, 792], [-7, 742], [7, 716]];
  function drawWires(t, v, scroll) {
    let k = 0; const Y = shift(v), i0 = Math.floor((scroll + v.x0) / SPAN) - 1;
    for (let s = 0; s < 6; s++) { const wob = shake(s, t) * 20, [ax, ay] = ARM[s], thick = 1.1 + (5 - s) * .2;
      for (let q = 0; q < 5; q++) { const X = (i0 + q) * SPAN + POLE - scroll + ax; let px = 0, py = 0;
        for (let j = 0; j <= SEG; j++) { const u = j / SEG, x = X + u * SPAN, y = ay + Y - 4 * (78 + s * 9) * u * (1 - u) + wob * Math.sin(Math.PI * u) + wob * .5 * Math.sin(Math.PI * 3 * u);
          if (j) { const o = k * 12; k++; wirePos.set([px, py - thick, 0, px, py + thick, 0, x, y - thick, 0, x, y + thick, 0], o); } px = x; py = y; } } }
    wireGeo.attributes.position.needsUpdate = true;
  }
  const shift = (v) => v.lampY - 735;

  // ---- lamp, sky paper, arrival and end: one pass over the whole window ----
  let target = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
  const LN = 12, lights = Array.from({ length: LN }, () => ({ at: new THREE.Vector4(0, 0, 1, 1), c: new THREE.Vector3() }));
  const U = { tMap: { value: target.texture }, tSky: { value: sky }, tOld: { value: old.texture }, uView: { value: new THREE.Vector4() }, uX: { value: 0 }, uLamp: { value: new THREE.Vector4() }, uLamp2: { value: new THREE.Vector4() }, uTint: { value: new THREE.Vector3(1, .93, .8) }, uEdge: { value: -1e5 }, uLead: { value: 0 }, uDrop: { value: 0 }, uTop: { value: 1000 }, uOut: { value: 0 }, uShop: { value: 0 }, uNight: { value: 0 }, tHome: { value: sheets.home ? sheets.home.texture : null }, uBed: { value: new THREE.Vector4(0, 0, 1, 1) }, uBedAt: { value: new THREE.Vector4() }, uAt: { value: lights.map((l) => l.at) }, uC: { value: lights.map((l) => l.c) } };
  const comp = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: /* glsl */`
    uniform sampler2D tMap, tSky, tOld; uniform sampler2D tHome; uniform vec4 uView, uBed, uBedAt; uniform float uX, uEdge, uLead, uDrop, uTop, uOut, uShop, uNight; uniform vec4 uAt[${LN}]; uniform vec3 uC[${LN}]; varying vec2 vUv; ${LIGHT}
    float rag(float x) { return 7. * sin(x * .031) + 4. * sin(x * .117 + 1.) + 2.2 * sin(x * .41) + 1.4 * sin(x * 1.13 + 2.); }
    float tear(float x) { return .55 * rag(x) + 230. * (textureLod(tSky, vec2(x / 760., .31), 3.4).g - textureLod(tSky, vec2(x / 760. + .4, .77), 3.4).g); }
    void main() {
      vec2 p = uView.xy + vUv * uView.zw, q = p; float fall = 0., fold = 0.;
      if (uDrop > 0.) {                                                                                                                          // the paper slides down and stays lying on the child as a blanket
        float k = clamp((p.x - uView.x) / uView.z, 0., 1.), g = clamp((uDrop - .5 * k) / 2.4, 0., 1.), bx = (p.x - uBed.x) / uBed.z;
        float rest = uBed.y + uBed.z * (.115 + .27 * exp(-pow((bx - 1.16) / .46, 2.)) + .13 * exp(-pow((bx - 1.80) / .20, 2.)));
        fall = (uTop - 14. - rest) * g * g * (1.6 - .6 * g) + 70. * g * (1. - g) * sin(k * 9. + uDrop * 3.); q.y += max(0., fall);
        fold = g * (.5 + .5 * sin(bx * 9. + sin(p.y * .013 + bx * 3.) * 1.6 + 2. * sin(p.y * .031))) * .8;
      }
      vec2 uv = (q - uView.xy) / uView.zw; vec4 m = texture2D(tMap, uv); float X = q.x + uX;
      float left = 1e5; if (uEdge > -1e5) { left = p.x - uEdge - tear(p.y) * 1.5; m *= smoothstep(uLead - 2., uLead + 2., left + tear(p.y + 400.)); }
      vec3 sk = texture2D(tSky, vec2(X / 1230., q.y / 1230.)).rgb;
      sk = sk * mix(vec3(1.2, .98, .92), vec3(.90, .95, 1.05), uNight) + (1. - uNight) * vec3(.17, .060, .022) * exp(-max(q.y - 330., 0.) / 190.);                    // dusk when they set out, night when they are home
      float seam = mod(X, 2310.) - 1200. + rag(q.y) * .5; sk *= 1. - .33 * step(0., seam) * step(seam, 46.);                               // one sheet glued over the next
      vec3 T = dec(m.rgb) + (1. - m.a) * sk; float h = lampHalo(p), d = lampDisc(p);
      float win = smoothstep(.16, .42, T.r - T.b) * m.a;                                                                                      // tissue paper has its own small light behind it
      vec3 L = uTint * h * 1.35 + vec3(1., .8, .45) * win * .34;
      for (int i = 0; i < ${LN}; i++) { vec2 g = (q - uAt[i].xy) / uAt[i].zw; L += uC[i] * exp(-dot(g, g)); }
      { vec2 g = (q - vec2(0., 225.)) / vec2(330., 120.); L *= 1. - uOut * .93 * smoothstep(1.5, .5, length(g)) * smoothstep(.2, .5, win + .0); }
      vec3 c = T * max(L, 0.) + (m.rgb * m.rgb + (1. - m.a) * sk) * vec3(.62, .78, 1.) * uLamp2.z * (1. - fold);
      c += uTint * vec3(.75, .88, 1.) * h * h * .030 * m.a;                                                                                   // light creeps round the edges
      { float g = dot(sk, vec3(.333)) / .13, r = length(p - uLamp.xy) / uLamp.z; c += uTint * vec3(1., .97, .90) * d * ((1. - m.a) + .75 * uShop * smoothstep(.10, .45, T.r - T.b * .8)) * (1.05 + .75 * clamp(g, 0., 1.6)) * (1.08 - .30 * r * r) + uTint * T * (uLamp.w * 1.3 * m.a * (1. - uShop) * exp(-r * r * 1.5)); }
      c *= 1. - fold * .6;
      float lip = uDrop > 0. ? uTop - 14. - tear(p.x) - q.y : 1e5, gone = smoothstep(1.5, -1.5, lip) * step(.0001, uDrop); c += vec3(.55, .52, .46) * (.12 + .5 * h) * smoothstep(9. + 4. * sin(p.x * .07), 2., lip) * (1. - gone) * step(.0001, uDrop);
      if (gone > 0.) {                                                                                                                         // what was behind the paper: a lamp on a cord, in front of a wall
        vec2 g = (p - uLamp.xy) / uLamp.z; float r = length(g), w = uLamp.w, pulp = dot(texture2D(tSky, p / 1500. + .3).rgb, vec3(.333)) / .13, shine = .30 * exp(-r * .62) + .075 / (1. + r * r * .035);
        vec3 room = (vec3(.012, .013, .019) * uLamp2.w + uTint * vec3(1., .82, .62) * w * shine) * (.55 + .45 * pulp);
        float x = g.x + .012 * sin(g.y * 1.7), cord = smoothstep(.030, .018, abs(x)) * step(1.1, g.y), k = clamp((g.y - .90) / .30, 0., 1.), cap = smoothstep(.02, 0., abs(g.x) - mix(.30, .11, k * k)) * step(.88, g.y) * smoothstep(1.22, 1.20, g.y);
        room = mix(room, vec3(.030, .022, .018) * (.4 + w * 1.2), cord); room = mix(room, vec3(.20, .12, .045) * (.25 + w * (1.4 - k) * (1. - .7 * abs(g.x) / .3)), cap);
        float ball = 1.08 - .42 * r * r; room = mix(room, uTint * vec3(1., .95, .84) * (.10 + 2.3 * w * ball), 1. - smoothstep(.985, 1.015, r)); 
        vec2 bu = (p - vec2(uBed.x - uBed.z * .5, uBed.y)) / uBed.zw; if (uBed.w > 2. && bu.x > .006 && bu.x < .994 && bu.y > .01 && bu.y < .985) { vec4 b = textureLod(tHome, uBedAt.xy + bu * uBedAt.zw, .4) * step(bu.y, .92 + step(.16, bu.x)); room = room * (1. - b.a) + b.rgb * (uTint * w * (.75 + shine * 2.) + vec3(.07, .075, .09)); }
        c = mix(c, room, gone);
      }
      c = film(c); c = enc(c);
      if (left < 3.) { vec3 b = texture2D(tOld, vUv).rgb; b = enc(b); float sh = smoothstep(-70., 0., left); b *= 1. - .55 * sh; c = mix(b, c, smoothstep(-1.5, 1.5, left)); c += .16 * smoothstep(3., 0., abs(left)); }
      gl_FragColor = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 200., 1.);
    }` })); comp.frustumCulled = false; flat.add(comp);

  // ---- the words: cards of dark paper with the letters cut out, on a line of string ----
  const board2 = root.ownerDocument.createElement('canvas'), bx = board2.getContext('2d'), atlas = new THREE.CanvasTexture(board2); atlas.colorSpace = THREE.NoColorSpace; atlas.generateMipmaps = false; atlas.minFilter = THREE.LinearFilter;
  const sung = N.lines.flatMap((l) => l.words), blocks = []; let at = 0, cut = {}, FP = 0;
  for (const [rows, n = 1] of BLOCKS) { const words = rows.flatMap((r, i) => r.split(' ').map((w) => ({ w, row: i }))); const times = []; for (let k = 0; k < n; k++) { times.push(sung.slice(at, at + words.length)); at += words.length; } blocks.push({ rows, words, times, from: times[0][0][0], to: times.at(-1).at(-1)[1] }); }
  if (at !== sung.length) kit.trouble.push(`${at} words are cut, ${sung.length} are sung`);
  const F0 = 104, PAD = .19;                                                                 // letter size in units, border of a card in letters
  function cutWords() {
    FP = Math.min(104, Math.max(40, Math.round(F0 * unitNow() * size.k))); const names = [...new Set(blocks.flatMap((b) => b.words.map((w) => w.w)))]; bx.font = `${FP}px Cut`;
    const pad = FP * PAD, tall = Math.ceil(FP * 1.36), W = 2048; let x = 2, y = 2; cut = {};
    for (const w of names) { const wide = Math.ceil(bx.measureText(w).width + pad * 2 + 4); if (x + wide > W) { x = 2; y += tall + 3; } cut[w] = { x, y, wide, tall }; x += wide + 3; }
    board2.width = W; board2.height = y + tall + 4; bx.fillStyle = '#000'; bx.fillRect(0, 0, W, board2.height); bx.font = `${FP}px Cut`; bx.textBaseline = 'alphabetic'; let s = 7;
    for (const w of names) { const q = cut[w], r = () => (hash(s++) - .5) * FP * .10, a = 3; bx.beginPath(); const X = q.x + a, Y = q.y + a, WW = q.wide - 2 * a, HH = q.tall - 2 * a, e = FP * .05;
      bx.moveTo(X + e + r() * .5, Y + e + r() * .5); bx.lineTo(X + WW * .4, Y + e + r() * .4); bx.lineTo(X + WW - e + r() * .5, Y + e + r() * .5); bx.lineTo(X + WW - e + r() * .5, Y + HH - e + r() * .5); bx.lineTo(X + WW * .55, Y + HH - e + r() * .4); bx.lineTo(X + e + r() * .5, Y + HH - e + r() * .5); bx.closePath();
      bx.fillStyle = '#0f0'; bx.fill(); bx.strokeStyle = '#0ff'; bx.lineWidth = Math.max(1.2, FP * .022); bx.stroke(); bx.fillStyle = '#ff0'; let lx = q.x + pad + 2; for (const ch of w) { const cw = bx.measureText(ch).width; bx.save(); bx.translate(lx + cw / 2, q.y + FP * .98 + r() * .22); bx.rotate(r() / FP * .55); bx.fillText(ch, -cw / 2, 0); bx.restore(); lx += cw; } }
    atlas.dispose(); atlas.needsUpdate = true;
  }
  const cardMat = () => new THREE.ShaderMaterial({ ...blend, vertexShader: 'uniform vec4 uAt; varying vec2 vUv, vP, vL; void main() { vL = uv; vUv = uAt.xy + uv * uAt.zw; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xy; gl_Position = projectionMatrix * viewMatrix * w; }',
    uniforms: { map: { value: atlas }, uAt: { value: new THREE.Vector4() }, uOn: { value: 0 }, uHot: { value: 0 }, uShow: { value: 1 }, uSing: { value: 0 }, uLamp: U.uLamp, uLamp2: U.uLamp2, uTint: U.uTint },
    fragmentShader: `uniform sampler2D map; uniform float uOn, uHot, uShow, uSing; varying vec2 vUv, vP, vL; ${LIGHT}
      void main() { vec3 a = texture2D(map, vUv).rgb; float h = lampHalo(vP), letter = a.r, lit = uOn <= 0. ? 0. : smoothstep(vL.x - .10, vL.x + .04, uOn * 1.12); float near = exp(-pow((vP.x - uLamp.x) / 250., 2.));
        vec3 card = vec3(.010, .013, .020) * (.25 + 5. * h) + a.b * uTint * (.02 + h * .5), dim = vec3(.20, .27, .40) * (.30 + h * 1.2) * uLamp2.x * (1. - .90 * uLamp2.y);
        vec3 yes = vec3(1.9, 1.12, .30) * (.62 + 1.1 * uHot), moon = vec3(2.4, 2.3, 2.05) * near * uSing * (1. - uLamp2.y); vec3 c = mix(card, mix(dim, yes, lit) + moon, letter);
        float al = a.g * uShow; gl_FragColor = vec4(enc(film(c)) * al, al); }` });
  const cards = Array.from({ length: 30 }, () => { const m = new THREE.Mesh(unit, cardMat()); m.frustumCulled = false; m.visible = false; m.renderOrder = 3; front.add(m); return m; });
  const string = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ ...blend, vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', uniforms: { uLamp: U.uLamp, uLamp2: U.uLamp2, uTint: U.uTint, uShow: { value: 1 } }, fragmentShader: `uniform float uShow; varying vec2 vP; ${LIGHT} void main() { gl_FragColor = vec4(enc(film(vec3(.05, .045, .04) + uTint * lampHalo(vP) * .22)) * uShow, uShow); }` })), SN = 60 + 30 * 2, sPos = new Float32Array(SN * 12), sIdx = []; for (let i = 0; i < SN; i++) sIdx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
  string.geometry.setAttribute('position', new THREE.BufferAttribute(sPos, 3)); string.geometry.setIndex(sIdx); string.renderOrder = 2; string.frustumCulled = false; front.add(string);

  const pause = (a, b) => b.from > 110 && b.from < 111 ? .5 : b.from > 140 && b.from < 141 ? 3.2 : b.from - a.to;                // in the dark of chorus 3 the string is pulled on where nobody sees it
  let laid = '', Qk = [];                                                                    // where every card hangs, and how the string is pulled
  function layWords(v) {
    const key = [Math.round(v.w), Math.round(v.high), FP].join(); if (key === laid) return; laid = key; const E = F0 / FP, most = Math.min(v.w * .95, 1540), gapX = 6;
    let s = 0; Qk = [];
    blocks.forEach((b, bi) => {
      const wide = (L) => L.reduce((a, i) => a + cut[b.words[i].w].wide * E + gapX, -gapX); let rows = b.rows.map((_, r) => b.words.map((w, i) => i).filter((i) => b.words[i].row === r));
      if (v.narrow > .5) rows = rows.flatMap((R) => { if (wide(R) * .62 <= most) return [R]; let best = 1, m = 1e9; for (let k = 1; k < R.length; k++) { const q = Math.max(wide(R.slice(0, k)), wide(R.slice(k))); if (q < m) { m = q; best = k; } } return [R.slice(0, best), R.slice(best)]; });
      const w = Math.max(...rows.map(wide)); b.k = Math.min(1, most / w, (v.narrow > .5 ? 430 : 300) / (rows.length * 128)); b.w = w * b.k; b.at = [];
      rows.forEach((R, r) => { let x = -wide(R) / 2 * b.k; for (const i of R) { const q = cut[b.words[i].w].wide * E * b.k; b.at[i] = { x: x + q / 2, row: r, wide: q, tall: cut[b.words[i].w].tall * E * b.k, rows: rows.length }; x += q + gapX * b.k; } });
      const prev = blocks[bi - 1], gap = prev ? pause(prev, b) : 9; if (prev) s += (prev.w + b.w) / 2 + (gap > 3 ? v.w * .9 : b.from > 120 ? v.wAll / 2 + 300 : 220); b.s = s;
    });
    blocks.forEach((b, bi) => {
      const prev = blocks[bi - 1], next = blocks[bi + 1], g0 = prev ? pause(prev, b) : 9, g1 = next ? pause(b, next) : 9; let a = b.from - Math.min(.32, Math.max(-.12, g0 * .5 - .3)), e = b.to + Math.min(.12, g1 * .5 - .45);
      if (b.from > 110 && b.from < 111) a = 110.74; if (b.from > 103 && b.from < 104) e = 110.3;
      if (!prev || g0 > 3) Qk.push([a - 1.7, b.s - v.w / 2 - b.w / 2 - 80]);
      const early = b.from > 121 && b.from < 129 ? { 121: 120.3, 124: 123.35, 127: 126.3 }[Math.floor(b.from)] : b.from > 117 && b.from < 118 ? 115.9 : 0;                    // verse 4: the moon has the line before he does
      if (early && b.from < 126) { const lx = lampX(early, v) - holdX(early, v); Qk.push([early - .35, b.s - lx], [early + .55, b.s - lx]); }
      Qk.push([a, b.s], [Math.max(a + .1, e), b.s]); if (!next || g1 > 3) Qk.push([e + 1.9, b.s + v.w / 2 + b.w / 2 + 80]);
    });
    for (let i = 1; i < Qk.length; i++) if (Qk[i][0] <= Qk[i - 1][0]) Qk[i][0] = Qk[i - 1][0] + .02;
  }
  const holdX = (t, v) => panAt(t, v) - v.away * ss(119.9, 121.4, t);
  function drawWords(t, v, shown) {
    const Q = keys(Qk, t), dQ = (keys(Qk, t + .05) - keys(Qk, t - .05)) / .1, hx = holdX(t, v), wy = v.wordY + v.wordUp * ss(72.4, 73.3, t) * (1 - ss(88.2, 89.6, t)), sing = moonSings(t) * 1.7; let k = 0, n = 0;
    const bar = (x0, y0, x1, y1, w) => { if (n >= SN) return; const o = n++ * 12, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, a = -dy / l * w, b = dx / l * w; sPos.set([x0 - a, y0 - b, 0, x0 + a, y0 + b, 0, x1 - a, y1 - b, 0, x1 + a, y1 + b, 0], o); };
    const ROW = 128, topY = wy + 150, wob = (shake(5, t) + shake(3, t)) * 5, line = (x) => topY - 26 * (1 - Math.pow((x - v.pan) / (v.wAll * .6), 2)) + wob * Math.sin((x - v.x0) / v.wAll * Math.PI * 3); let near = 0;
    for (const b of blocks) {
      const X = b.s - Q + hx; if (Math.abs(X - v.mid) > v.wAll / 2 + b.w / 2 + 60) continue; let use = b.times[0]; for (const T of b.times) if (t >= T[0][0] - .28) use = T; near = 1;
      b.words.forEach((w, i) => {
        if (k >= cards.length) return; const A = b.at[i], m = cards[k++], [a, e, ] = use[i], q = cut[w.w], u = m.material.uniforms, on = cl((t - a) / Math.max(.08, (e - a) * .8)), age = t - a, solo = w.w === 'so.', x = X + A.x;
        const y = line(x) - 14 * b.k - A.row * ROW * b.k, hang = .035 * Math.sin(i * 2.1 + t * 1.3) - cl(dQ / 9000, -.11, .11) + (age > 0 ? .10 * Math.exp(-age * 3.2) * Math.sin(age * 13) * (i % 2 ? 1 : -1) : 0), up = age > 0 ? 9 * Math.exp(-age * 7) : 0;
        m.visible = true; m.rotation.z = hang; const c = Math.cos(hang), s = Math.sin(hang); m.position.set(x + s * A.tall, y + up - A.tall * c, 0); m.scale.set(A.wide, A.tall, 1);
        u.uAt.value.set(q.x / board2.width, 1 - (q.y + q.tall) / board2.height, q.wide / board2.width, q.tall / board2.height); u.uOn.value = on; u.uHot.value = age > 0 ? Math.exp(-Math.max(0, t - e) / .5) * .8 : 0; u.uShow.value = shown * (solo ? ss(a - .02, a + .05, t) : 1); u.uSing.value = sing;
        if (shown > 0 && !solo) { const y1 = A.row ? y + 12 * b.k : line(x) + 1; bar(x - A.wide * .28, y1 + 4, x - A.wide * .28 + 1, y - 16 * b.k, 4.5 * b.k); bar(x + A.wide * .28, y1 + 4, x + A.wide * .28 + 1, y - 16 * b.k, 4.5 * b.k); }
      });
    }
    for (; k < cards.length; k++) cards[k].visible = false; string.material.uniforms.uShow.value = shown; string.visible = shown > 0;
    for (let i = 0; i < 40; i++) { const a = v.x0 + v.wAll * i / 40, b = v.x0 + v.wAll * (i + 1) / 40; bar(a, line(a), b, line(b), 1.7); } for (; n < SN; n++) sPos.fill(0, n * 12, n * 12 + 12); string.geometry.attributes.position.needsUpdate = true;
  }

  // ---- pinholes: every note of the toy piano pricks one into the paper, and the paper carries it away ----
  const holes = N.parts.toy_piano.map(([t, d, p, v], i) => { const tick = t > 34.7 && t < 52.6, shop = t > SHOP[0] && t < SHOP[1]; return { t, p, v, tick, shop, dx: (hash(i * 3 + 1) - .5), dy: hash(i * 3 + 2), i }; }), HN = 90, hGeo = new THREE.BufferGeometry(), hPos = new Float32Array(HN * 3), hCol = new Float32Array(HN * 4);
  hGeo.setAttribute('position', new THREE.BufferAttribute(hPos, 3)); hGeo.setAttribute('col', new THREE.BufferAttribute(hCol, 4));
  const pin = new THREE.Points(hGeo, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { tMap: U.tMap, uPx: { value: 1 } }, vertexShader: 'attribute vec4 col; uniform float uPx; varying vec3 vC; varying vec2 vS; varying float vH; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy, 0., 1.); vS = gl_Position.xy * .5 + .5; vH = position.z; vC = col.rgb; gl_PointSize = col.a * uPx; }',
    fragmentShader: 'uniform sampler2D tMap; varying vec3 vC; varying vec2 vS; varying float vH; void main() { vec2 p = gl_PointCoord * 2. - 1.; float d = length(p); float a = 1. - vH * smoothstep(.4, .9, texture2D(tMap, vS).a); float g = exp(-d * d * 60.) * 1.6 + exp(-d * 5.) * .35 + .5 * exp(-abs(p.x) * 26. - abs(p.y) * 3.4) + .5 * exp(-abs(p.y) * 26. - abs(p.x) * 3.4); gl_FragColor = vec4(vC * g * a * smoothstep(1., .55, d), 1.); }' })); pin.renderOrder = 1; pin.frustumCulled = false; front.add(pin);

  // ---- the window ----
  const unitNow = () => Math.min((size.h * .85) / 1000, size.w / 900);
  const panAt = (t, v) => v.narrow * (150 * ss(35, 37, t) * (1 - ss(52.5, 54, t)) - 290 * ss(71.5, 73.5, t) * (1 - ss(89, 90.5, t)) + 230 * ss(120, 123.5, t));     // a narrow window looks where it matters
  function view(f) {
    const S = f.safe, u = Math.min(S.h / 1000, S.w / 900), v = { u, w: S.w / u, wAll: size.w / u, hAll: size.h / u, high: S.h / u - 70 }; v.narrow = cl((v.high - 930) / 300); v.kx = Math.min(1, (v.w / 2 - 120) / 570); v.lampY = 735;
    v.shopX = -mix(600 * Math.min(1, (v.w / 2) / 900), 480, v.narrow); v.wordY = mix(478, 1056, v.narrow); v.wordUp = mix(200, 0, v.narrow); v.away = Math.min(430, Math.max(0, v.w / 2 - 480)) * (1 - v.narrow); v.lightX = Math.min(840, v.w / 2 - 130); v.homeX = mix(600 * v.kx, 455, v.narrow); v.truckX = mix(Math.min(660, Math.max(560, v.w / 2 - 340)), 360, v.narrow);
    v.x0 = -(S.x + S.w / 2) / u; v.y0 = -(size.h - S.y - S.h) / u - 70; v.pan = panAt(f.t, v); v.x0 += v.pan; v.mid = v.x0 + v.wAll / 2; return v;
  }
  function resize() { target.dispose(); target = new THREE.WebGLRenderTarget(size.px, size.py, { depthBuffer: false }); U.tMap.value = target.texture; cutWords(); laid = ''; }
  const put = (n, x, y, rx, ry, c, a) => { lights[n].at.set(x, y, rx, ry); lights[n].c.set(c[0] * a, c[1] * a, c[2] * a); };
  const BEDTIME = [[129.4, 2, 188, 445], [133.6, 1, 568, 625], [141.2, 1, 188, 445]].map(([t, ...q]) => [N.next('bass', t) ? t + N.next('bass', t).wait : t, ...q]);
  const WARM = [1.5, .86, .28], rowOf = blocks.find((b) => b.rows.includes('row by row.')).times[0].slice(-3).map((w) => w[0]), ROWS = (i, t) => (.03 + .32 * ss(rowOf[i] - .05, rowOf[i] + .12, t) + .9 * (t > rowOf[i] ? Math.exp(-(t - rowOf[i]) / .35) : 0)) * (1 - .8 * ss(83, 83.6, t));

  function draw(f) {
    const t = cl(f.t, 0, LEN), v = view(f), e = f.enter, beat = N.beat(t); fitPoles(v); layWords(v);
    // the arrival: a blank sheet is cranked over the old picture, the lamp goes on behind it, the right place comes and the paper brakes
    const lead = 1500, crank = e < 1 ? (v.wAll + lead + 160) * Math.pow(1 - cl(e / .3), 2.1) : 0, on = e < 1 ? cl(ss(.085, .095, e) * .5 - ss(.105, .112, e) * .4 + ss(.13, .2, e) * .9) : 1;
    const go = P(t) - crank; U.uEdge.value = e < .3 ? v.x0 - lead - 120 + crank : -1e6; U.uLead.value = lead;
    const lx = lampX(t, v), inShop = ss(72.3, 73.7, t) * (1 - ss(88.3, 89.9, t)), ly = mix(v.lampY, 268, inShop), sing = moonSings(t), leave = ss(OUT + 1, 158, t);

    // ---- pieces of the strip ----
    const run = (list, step, depth, fn) => { const X = go * depth, i0 = Math.floor((X + v.x0) / step) - 1; list.forEach((p, k) => { const i = i0 + k, x = i * step - X; if (p.none) return; fn(p, x); }); };
    run(hillsFar, 2039, .34, (p, x) => p.put(x, 128, 470)); run(hillsNear, 2342, .62, (p, x) => p.put(x, -96, 540, -1));
    run(poles, SPAN, 1, (p, x) => p.put(x + POLE, 40, 800 + shift(v))); run(hedges, 1319, 1, (p, x) => p.put(x, 48, 220)); drawWires(t, v, go);
    barn.put(P(9.5) * .62 + 300 - go * .62, 236, 210);
    const big = v.lampY / 735; let cover = 0;
    for (const T of TREES) { if (T.p.none) continue; const w = T.wide, x = P(T.free) + lampX(T.free, v) - w / 2 + (T.free > 110 ? 50 : 70) - go; T.p.put(x, 34, 1010 * big, T.flip, 0, w / (1010 * big * T.p.wide)); const d = Math.abs(lx - x) / (w / 2); cover = Math.max(cover, 1 - ss(.80, 1.02, d)); }
    if (inShop > .3) cover = 0;
    for (const T of SIDE) { const x = P(T.t) + 520 - go; T.p.put(x, 44, T.wide * 1.5, T.flip, 0, T.wide / (T.wide * 1.5 * (T.p.wide || 1))); }
    light.put(P(38) + v.lightX - go, 46, 700);
    const sx = P(80) - go; station.put(sx + v.shopX + 461, 58, 560); candy.put(sx + v.shopX, 124, 318); candy.shade(.74);
    const hx = P(130) + v.homeX - go; house.put(hx, 52, 620); street.forEach((h, i) => h.put(hx + [-620, -1180, 660, 1180][i], 56, [500, 430, 440, 480][i], i % 2 ? -1 : 1)); BEDTIME.forEach(([at, h, x, y], i) => { const k = [500, 430, 440, 480][h] / 691; if (t > at) shut[i].put(hx + [-620, -1180, 660, 1180][h] + (x - 378.5) * k * (h % 2 ? -1 : 1), 56 + (695.5 - y) * k, 131 * k); else shut[i].hide(); });      // the neighbours go to bed
    if (t > 146.6 && t < 148.9) opened.put(hx + 12.6, 64, 184); else opened.hide(); if (t > 149.2 && t < 151.35) lit.put(hx - 1, 464, 69.4); else lit.hide();

    // ---- the car stands still, the world goes by. The bass rocks it ----
    const bn = N.last('bass', t), rock = bn ? bn.v * Math.exp(-bn.age / .16) * Math.sin(Math.min(3.14, bn.age * 16)) : 0, tilt = bn ? .010 * bn.v * Math.exp(-bn.age / .3) * Math.sin(bn.age * 17) * (bn.i % 2 ? 1 : -1) : 0, cy = -rock * 10;
    const said = env('voice', t, .05, .2, .3), inside = 1 - ss(143.3, 144.2, t), asleep = ss(135, 139.6, t), look = lx < -20 ? -1 : 1;
    car.put(0, cy + 2, 318, 1, tilt); glass.put(-58, 176 + cy, 118, 1, tilt); glass.shade(mix(.20, 1, inside)); wheels.forEach((w, i) => w.put(i ? 207 : -222, 2, 96, 1, 0));
    if (inside > .02) { dad.put(88, 172 + cy + said * 5, 122, 1, tilt - said * .05); const face = Math.atan2(ly - 260, Math.abs(lx) + 40) * .32; (asleep > .6 ? kid : nap).hide(); (asleep > .6 ? nap : kid).put(-98, 168 + cy + N.hit('claps/a', t, .12) * 7 - asleep * 8, 116, look, (face - .22) * look * (1 - asleep) - asleep * .55); } else { dad.hide(); kid.hide(); nap.hide(); }
    let point = 0; for (const b of blocks) if (b.rows.some((r) => r.startsWith("There's"))) for (const T of b.times) { const w = T.length > 3 ? T[3] : T[0]; if (t > w[0] - .15 && t < w[0] + 2.2 && w[0] < 114) point = Math.max(point, ss(w[0] - .15, w[0] + .1, t) * (1 - ss(w[0] + 1.6, w[0] + 2.2, t))); }
    if (point > .01 && !arm.none) { const a = .62, L = 132 * (.35 + .65 * point), T = L * 110 / 300; arm.put(-104 + look * (Math.cos(a) * L / 2 + Math.sin(a) * T / 2), 196 + cy + Math.sin(a) * L / 2 - Math.cos(a) * T / 2, T, look, a * look); } else arm.hide();
    const cn = N.last('claps/a', t), cx = N.next('claps/a', t), near = cn && inside > .5 && t < 114.6 ? Math.max(cn.age < .5 ? 1 - ss(.1, .5, cn.age) : 0, cx ? 1 - ss(0, .3, cx.wait) : 0) : 0; if (near > .01 && point < .3) { const g = cl(Math.min(cn ? cn.age : 9, cx ? cx.wait : 9) / .16); hands.forEach((h, i) => h.put(-104 + 44 * look + (i ? 1 : -1) * (6 + 22 * g), 184 + cy, 46, i ? -1 : 1, (i ? -1 : 1) * .25)); } else hands.forEach((h) => h.hide());
    const away = ss(51.8, 54.6, t); const truck = P(38) + v.truckX - go + away * away * 1500 + Math.max(0, t - 53.4) * 560; car2.put(truck, 26 + 2 * Math.sin(t * 40) * (1 - away) * .4, 290);
    const walk = cl((t - 143.7) / 4.3); if (t > 143.7 && walk < 1) carry.put(mix(130, hx - 6, walk), 34 + 30 * walk + 6 * Math.abs(Math.sin(t * 5.4)), 296 - 128 * ss(.2, 1, walk), 1, .03 * Math.sin(t * 5.4)); else carry.hide(); if (inside < .02 && walk < 1) put(0, mix(130, hx - 6, walk), 190, 110, 170, [.75, .85, 1.], .55 * ss(0, .1, walk));
    road.position.set(v.mid, v.y0 - 10, 0); road.scale.set(v.wAll + 20, 110 - v.y0, 1); road.material.uniforms.uX.value = go;

    // ---- small lamps behind the paper ----
    lights.forEach((l) => l.c.set(0, 0, 0)); const glow = [1.5, .95, .36];
    put(0, 0, 232 + cy, 250, 95, glow, inside * (.35 + 1.5 * said) * on); U.uOut.value = 1 - inside; put(1, 600, 60, 240, 62, WARM, .75 * inside * on);
    const green = ss(51.85, 51.95, t); put(3, truck, 200, 150, 90, [1.4, .75, .3], (.4 + .3 * ss(43.6, 44.4, t)) * (t > 30 && t < 58 ? 1 : 0));
    const door = ss(146.6, 147.2, t) * (1 - ss(148.8, 148.95, t)), bed = ss(149.2, 149.3, t) * (1 - ss(151.3, 151.4, t)); put(4, hx, 110, 130, 110, WARM, door * 1.6); put(5, hx, 498, 150, 90, glow, .9 * bed);
    if (inShop > 0) { put(6, sx + v.shopX, 270, 250, 150, glow, .10 * inShop); [2, 10, 11].forEach((l, i) => put(l, sx + v.shopX, 365 - 97 * i, 300, 34, glow, inShop * ROWS(i, t))); for (let k = 0; k < 3; k++) { const n = N.last('toy_piano', t), q = n && N.parts.toy_piano[n.i - k]; if (q && q[0] > SHOP[0]) { const r = hash((n.i - k) * 5); put(7 + k, sx + v.shopX - 254 + 509 * (Math.floor(r * 7) + .75) / 7.5, 172 + 97 * ((n.i - k) % 3), 30, 40, [2.4, 2, 1.6], 3 * Math.exp(-(t - q[0]) / .5)); } } }

    // ---- the lamp itself ----
    const dark = t > DARK[0] - .5 && t < DARK[1] + .5 ? 1 : 0, flood = t >= DARK[1] ? Math.exp(-(t - DARK[1]) / .7) : 0; if (dark && t >= DARK[1]) cover *= 1 - ss(DARK[1], DARK[1] + .07, t); if (t > DARK[0] - .3 && t < DARK[1]) cover = Math.max(cover, ss(DARK[0] - .3, DARK[0] + .1, t));
    const bright = on * ((mix(.66, .16, ss(150.5, 156, t)) + 1.15 * sing) + 1.5 * flood) * (inShop > 0 ? mix(1, .55, inShop) : 1); U.uLamp.value.set(lx, ly, 88 * (1 + .05 * sing + .04 * flood), bright); const lit0 = e < 1 ? .30 * (1 - ss(.1, .24, e)) : 0;
    U.uShop.value = inShop; U.uNight.value = ss(8, 92, t); U.uLamp2.value.set(on, cover, .024 + lit0, 1 - .4 * leave); const pink = ss(88.2, 89.2, t) * (1 - ss(97, 100, t)); U.uTint.value.set(1, mix(.93, .60, pink), mix(.80, .66, pink));
    U.uDrop.value = Math.max(0, t - OUT); { const kb = Math.min(1, v.w / 1250), q = find.dream; if (q) { const [W, H] = sizes[q.k]; U.uBed.value.set(v.mid - Math.min(v.w * .25, 590), 0, 640 * kb, 640 * kb * q.h / q.w); U.uBedAt.value.set(q.x / W, 1 - (q.y + q.h) / H, q.w / W, q.h / H); } } U.uTop.value = v.y0 + v.hAll; U.uView.value.set(v.x0, v.y0, v.wAll, v.hAll); U.uX.value = go;

    // ---- pinholes ----
    let n = 0; const dot = (x, y, s, r, g, b, hide = 1) => { if (n >= HN) return; hPos.set([x, y, hide], n * 3); hCol.set([r, g, b, s], n * 4); n++; };
    if (e >= .3) for (const h of holes) { const g = t - h.t; if (g < 0 || h.shop) continue; if (h.tick) { if (g < .24) { const s = h.p > 88 ? 1 : .55; dot(352, 128 + cy, 90 * s + 30, 1.6 * s, .75 * s, .10 * s, 0); dot(-352, 150 + cy, 80 * s + 30, 1.6 * s, .55 * s, .06 * s, 0); } continue; }
      const last = h.t > 146, x = (last ? hx + (h.i % 3 - 1) * 90 - P(h.t) : lampX(h.t, v) + 60 + h.dx * 900) + P(h.t) - go, y = last ? 640 + 60 * (h.i % 3) : v.lampY - 160 + 330 * h.dy; if (Math.abs(x - v.mid) > v.wAll / 2 + 60) continue; const s = (.45 + 1.5 * Math.exp(-g / .35)) * (.6 + h.v) * (1 - cover * .6) * (1 - ss(OUT, OUT + .5, t)); dot(x, y, 46 + 90 * Math.exp(-g / .25), s, s * .95, s * .82); }
    if (!light.none) { const c = green ? [.2, 1.5, .5] : [1.9, .16, .08], x = P(38) + v.lightX - go; if (Math.abs(x - v.mid) < v.wAll / 2 + 200) dot(x - LENS[0], LENS[1] - (green ? LENS[2] * 2 : 0), 260, ...c.map((q) => q * .8), 0); }
    hGeo.setDrawRange(0, n); hGeo.attributes.position.needsUpdate = hGeo.attributes.col.needsUpdate = true; pin.material.uniforms.uPx.value = v.u * size.k;

    drawWords(t, v, (e < 1 ? ss(.24, .3, e) : 1) * (1 - ss(OUT + .1, OUT + .7, t)));
    cam.left = v.x0; cam.right = v.x0 + v.wAll; cam.bottom = v.y0; cam.top = v.y0 + v.hAll; cam.updateProjectionMatrix();
    renderer.setRenderTarget(target); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(stage, cam);
    renderer.setRenderTarget(null); renderer.autoClear = false; renderer.render(flat, one); renderer.render(front, cam);
  }
  const LENS = [95.8, 678, 64.8];
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; resize();
  await kit.warm(renderer, stage, cam, target); await kit.warm(renderer, flat, one); await kit.warm(renderer, front, cam);
  return { draw, size: resize, end() { target.dispose(); atlas.dispose(); unit.dispose(); wireGeo.dispose(); hGeo.dispose(); } };
}
