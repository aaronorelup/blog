// Song 27, "Come Up, It's Open". You are inside the piano while four people carry it up the stairs, and it learns their song.
// All lengths are centimetres of a real upright piano: x from the bass (left) to the treble, y up, z towards us. The strings are at z = 0.
export const arrives = 'own';

// ------------------------------------------------------------------ the light, the same for everything inside
const LIGHT = /* glsl */`
precision highp float;
uniform vec3 uO, uA, uR, uU; uniform float uS, uPI; uniform sampler2D uPic;          // the keyhole: where it is, where it points, and the picture it throws
uniform vec3 uCrack, uSky, uAmb, uSideL, uSideR; uniform float uT, uExpo;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 pic(vec3 P, float b){ vec3 d = P - uO; float a = dot(d, uA); vec2 q = vec2(dot(d, uR), dot(d, uU)) / (a * uS); float r = length(q); vec3 m = (1. - smoothstep(vec3(.78, .75, .72), vec3(1.05, 1.02, .99), vec3(r))) * step(0., a); vec3 c = texture2D(uPic, .5 - .5 * q, b).rgb; return (c * c * 1.1 + .010) * m * uPI; }      // a small hole turns everything round
vec3 lit(vec3 P, vec3 N, vec3 V, vec3 alb, float sp, float gl, float b){
  vec3 L = normalize(uO - P), pc = pic(P, b); vec3 c = (alb * 1.0 + .14) * pc * (max(dot(N, L), 0.) * .8 + .2 * step(0., dot(N, L))) + pc * sp * pow(max(dot(reflect(-L, N), V), 0.), gl);
  vec3 l = vec3(clamp(P.x, -60., 60.), 63., 12.) - P; float d = length(l); l /= d; vec3 cr = uCrack / (1. + d * d * .0011);
  c += cr * (alb * max(dot(N, l), 0.) + sp * pow(max(dot(reflect(-l, N), V), 0.), gl));
  float up = .10 + .90 * pow(smoothstep(-30., 62., P.y), 1.7); c += uSky * up * (alb * (N.y * .42 + .58) + sp * .8 * pow(max(dot(reflect(-vec3(0., .83, .55), N), V), 0.), gl * .6));
  l = vec3(-70., 24., 14.) - P; d = length(l); c += uSideL / (1. + d * d * .0022) * (alb * max(dot(N, l / d), 0.) + sp * pow(max(dot(reflect(-l / d, N), V), 0.), gl));
  l = vec3(70., 24., 14.) - P; d = length(l); c += uSideR / (1. + d * d * .0022) * (alb * max(dot(N, l / d), 0.) + sp * pow(max(dot(reflect(-l / d, N), V), 0.), gl));
  return c + alb * uAmb * (.55 + .45 * N.y);
}
vec3 tone(vec3 c){ c = 1. - exp(-c * uExpo); return pow(c, vec3(.4545)) + (hash(gl_FragCoord.xy + fract(uT)) - .5) / 160.; }
`;
const LIGHTV = LIGHT.replace('texture2D(uPic, .5 - .5 * q, b)', 'textureLod(uPic, .5 - .5 * q, b)').replace(/vec3 tone[^\n]*\n/, '');     // the same for a vertex
const KEYS = `uniform sampler2D uKeys; vec4 key(float k){ return texelFetch(uKeys, ivec2(int(k + .5), 0), 0); }`;     // what each of the 88 is doing now: string, hammer, damper, glow

// ------------------------------------------------------------------ where things are
const LOW = 21, BREAKS = [[28, 1.7], [52, 1.4], [70, 1.4]];
const X = (k) => { let x = -62 + k * 1.36; for (const [b, g] of BREAKS) if (k >= b) x += g; return x; };
const footY = (k) => k < 28 ? -60 + k * .25 : -58 + 70 * Math.pow((k - 28) / 59, .92);
const footX = (k) => k < 28 ? X(k) + 46 : X(k) - 15 * (1 - (k - 28) / 59);
const HAMMER = { y: 12, z: 6.6, up: 13.4, rest: .40 };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, x) => a + (b - a) * x;
const upTo = (L, t) => { let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; if (L[m] <= t) a = m + 1; else b = m; } return a; };
const keyed = (K, t) => { let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; const a = K[i], b = K[i + 1]; if (!b || t <= a[0]) return a.slice(1); const x = a[8] && b[8] ? (t - a[0]) / (b[0] - a[0]) : ease((t - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => mix(v, b[j + 1], x)); };

// ------------------------------------------------------------------ the words
const COME = ["Come up, it's open,", 'the kettle is on,', "there's a chair by the window,", 'the evenings are long.'], FAR = ["Come up, it's open,", "it isn't too far,", 'just follow the music,', 'whoever you are.'];
const COLD = ["Cold cup, it's broken,", 'the cattle are gone,', "there's a bear by the window,", 'the ceiling is wrong.'], LOVE = ['Some love is stolen,', 'the petals are gone,', "there's a prayer by the window,", 'the evenings a song.'];
// what the piano has kept after the third floor, the fifth and the sixth: the letters that were the same in everybody's version
const KEPT = {
  3: ["Co   up, it's o en,", 'the   ttle    on,', "there's a   a r by the window,", 'the    ni gs     ong.'],
  5: ["Come up, it's o en,", 'the  ettle    on,', "there's a   air by the window,", 'the evenings a    ong.'],
};

export default async function scene({ root, kit, size, safe, song, signal }) {
  const N = await kit.notes();
  await Promise.all([kit.font('Dust', 'f700.woff2', { weight: '700' }), kit.font('Dust', 'f500i.woff2', { weight: '500', style: 'italic' }), kit.font('Dust', 'f400.woff2', { weight: '400' })]);
  const { THREE, renderer } = await kit.three({ antialias: true });
  const V3 = THREE.Vector3, world = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 2, .5, 400), flat = new THREE.Scene(), eye2 = new THREE.OrthographicCamera(0, 1, 0, 1, -10, 10);
  const T0 = Object.fromEntries(N.sections.map(([t, n]) => [n, t])), rnd = kit.random(27);
  const [spruce, iron, felt, wood, dust] = await Promise.all(['spruce', 'iron', 'felt', 'wood', 'dust'].map((n) => kit.texture(n + '.webp')));
  for (const x of [spruce, iron, felt, wood, dust]) x.wrapS = x.wrapT = THREE.RepeatWrapping;
  const HEAVE = await kit.json('climb.json'), HEAVE7 = await kit.json('climb7.json');      // for each of the climbing film's 84 pictures: where the four mouths are and how open
  const [climbF, climb7F, eyeF, top4F, top5F] = await Promise.all(['climb.mp4', 'climb7.mp4', 'eyef.mp4', 'top4f.mp4', 'top5.mp4'].map((n) => kit.film(n, { loop: !n.startsWith('top') })));      // the same photographs, moving. Each lies over its photograph, so a film that is not there yet leaves the photograph
  const [four, three4, night, five4, six4, seven4, eye, top4, lady] = await Promise.all(['four', 'three', 'night', 'five', 'six', 'seven', 'eye', 'top4', 'lady'].map((n) => kit.texture(n + '.webp')));

  // ---- what every material shares
  const keys = new Float32Array(88 * 4), keyTex = new THREE.DataTexture(keys, 88, 1, THREE.RGBAFormat, THREE.FloatType); keyTex.needsUpdate = true;
  const show = new THREE.WebGLRenderTarget(512, 512, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const u = (v) => ({ value: v }), S = { uO: u(new V3()), uA: u(new V3()), uR: u(new V3()), uU: u(new V3()), uS: u(1), uPI: u(1), uPic: u(show.texture), uCrack: u(new V3()), uSky: u(new V3()), uAmb: u(new V3()), uSideL: u(new V3()), uSideR: u(new V3()), uT: u(0), uExpo: u(1), uKeys: u(keyTex), uPx: u(1), uShine: u(1) };
  const mat = (vs, fs, more = {}, o = {}) => new THREE.ShaderMaterial({ uniforms: { ...S, ...more }, vertexShader: vs, fragmentShader: fs, ...o });
  const add = (g, m, order = 0) => { const x = new THREE.Mesh(g, m); x.frustumCulled = false; x.renderOrder = order; world.add(x); return x; };
  const PLAIN = `varying vec3 vP, vN; varying vec2 vU; void main(){ vP = position; vN = normal; vU = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;

  // ---- the board behind the strings: spruce. The strings throw their shadows on it
  const board = new THREE.PlaneGeometry(150, 140); board.translate(0, -5, -5);
  add(board, mat(PLAIN, LIGHT + `uniform sampler2D uTex; varying vec3 vP; varying vec2 vU;
    void main(){ vec3 a = texture2D(uTex, vP.xy * vec2(.0135, .0100)).rgb; a = pow(a, vec3(1.15)) * vec3(1.02, .86, .74);
      vec3 q = mix(vP, uO, 5. / (uO.z + 5.)); float lean = (q.x + (58. - q.y) * .055) / 1.36, f = abs(fract(lean) - .5); float w = fwidth(lean) + .03; float sh = 1. - .55 * (1. - smoothstep(.10 - w, .10 + w, f)) * step(-20., q.x);
      vec3 n = normalize(vec3((texture2D(uTex, vP.xy * .04).r - .5) * .25, 0., 1.)); gl_FragColor = vec4(tone(lit(vP, n, normalize(cameraPosition - vP), a, .10, 18., 1.2) * sh), 1.); }`, { uTex: u(spruce) }));

  // ---- the iron frame, painted gold a hundred years ago
  const frame = new THREE.Shape([[-71, -70], [71, -70], [71, 60], [-71, 60]].map((p) => new THREE.Vector2(...p))), hole = (P) => frame.holes.push(new THREE.Path(P.map((p) => new THREE.Vector2(...p))));
  const at = (x, y0, y1, lean) => [[x, y1], [x - lean, y0]], topY = 44, G1 = X(28) - 1.5, G2 = X(52) - 1.4, G3 = X(70) - 1.4;
  hole([[-66, topY], [G1 - 1.4, topY], [G1 - 13.5, -40], [-60, -62], [-66, -62]].reverse());
  const under = (k0, k1, n = 7) => Array.from({ length: n }, (_, i) => { const k = mix(k0, k1, i / (n - 1)); return [footX(k), footY(k) - 5.5]; });
  hole([[G1 + 1.4, topY], [G1 - 12.4, -58], ...under(28, 51), [G2 - 1.2, topY]].reverse()); hole([[G2 + 1.2, topY], ...under(53, 69), [G3 - 1.2, topY]].reverse()); hole([[G3 + 1.2, topY], ...under(71, 87), [66, topY]].reverse());
  const plate = new THREE.ExtrudeGeometry(frame, { depth: 1.5, bevelEnabled: true, bevelSize: .45, bevelThickness: .45, bevelSegments: 2, curveSegments: 4 }); plate.translate(0, 0, -2.9);
  const GOLD = LIGHT + `uniform sampler2D uTex; varying vec3 vP, vN;
    void main(){ vec2 q = (abs(vN.z) > .6 ? vP.xy : abs(vN.x) > .6 ? vP.zy : vP.xz) * .022; vec3 a = texture2D(uTex, q).rgb; float h = dot(a, vec3(.33)); a = mix(vec3(.44, .33, .17), a, .42); vec3 dx = dFdx(vP), dy = dFdy(vP); float hx = dFdx(h), hy = dFdy(h); vec3 n = normalize(vN);
      n = normalize(n - .30 * (hx * normalize(dx + 1e-6) + hy * normalize(dy + 1e-6)) * smoothstep(.12, .02, length(dx))); a = pow(a, vec3(1.15)) * vec3(.80, .66, .46); gl_FragColor = vec4(tone(lit(vP, n, normalize(cameraPosition - vP), a, .32, 14., 0.)), 1.); }`;
  add(plate, mat(PLAIN, GOLD, { uTex: u(iron) }));

  // ---- plain wooden and leather things that never move, as one mesh: boxes with a material number
  const boxes = []; const box = (x, y, z, w, h, d, m, rx = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); boxes.push([g, m]); };
  const join = (L) => { let v = 0, n = 0; for (const [g] of L) { v += g.attributes.position.count; n += g.index ? g.index.count : g.attributes.position.count; } const o = new THREE.BufferGeometry(), P = new Float32Array(v * 3), Q = new Float32Array(v * 3), U = new Float32Array(v * 2), M = new Float32Array(v), I = new Uint32Array(n); let a = 0, b = 0;
    for (const [g, m] of L) { const c = g.attributes.position.count; P.set(g.attributes.position.array, a * 3); Q.set(g.attributes.normal.array, a * 3); if (g.attributes.uv) U.set(g.attributes.uv.array, a * 2); M.fill(m, a, a + c); if (g.index) for (let i = 0; i < g.index.count; i++) I[b++] = g.index.array[i] + a; else for (let i = 0; i < c; i++) I[b++] = i + a; a += c; g.dispose(); }
    for (const [k, x, c] of [['position', P, 3], ['normal', Q, 3], ['uv', U, 2], ['aM', M, 1]]) o.setAttribute(k, new THREE.BufferAttribute(x, c)); o.setIndex(new THREE.BufferAttribute(I, 1)); return o; };
  // one surface for all small parts. 0 pale wood, 1 grey felt, 2 red felt, 3 metal wire, 4 old dark wood, 5 leather
  const SURFACE = LIGHT + `uniform sampler2D uFelt, uWood; uniform float uShine; varying vec3 vP, vN, vL; varying float vM, vG; varying float vI;
    void main(){ vec3 n = normalize(vN), a; float sp = .05, gl = 12.; vec2 q = abs(n.x) > .5 ? vL.zy : vL.xy; vec3 f = texture2D(uFelt, q * .13 + vI * .37).rgb, w = texture2D(uWood, q * vec2(.11, .035) + vI * .21).rgb; vec3 V = normalize(cameraPosition - vP); float rim = pow(1. - max(dot(n, V), 0.), 3.);
      if (vM < .5) { a = pow(w, vec3(.62)) * vec3(1.12, .80, .50); sp = .12; } else if (vM < 1.5) { a = f * vec3(.80, .78, .73) * (.72 + .28 * fract(vI * 7.31)); a *= 1. + rim * .9; float gr = smoothstep(.10, .0, abs(fract(vL.x * 3.1 + .5) - .5)) * smoothstep(-5.2, -6., vL.z); a *= 1. - .7 * gr; sp = 0.; }
      else if (vM < 2.5) { a = f * vec3(.42, .045, .05) * (1. + rim); sp = 0.; } else if (vM < 3.5) { a = vec3(.62, .47, .24); sp = .9; gl = 24.; } else if (vM < 4.5) { a = pow(w, vec3(1.1)) * .75; sp = .08; } else { a = f * vec3(.10, .075, .06); sp = .10; }
      vec3 c = lit(vP, n, V, a, sp, gl, 0.); c += a * vG * uShine * vec3(1.5, 1.05, .55); gl_FragColor = vec4(tone(c), 1.); }`, SU = { uFelt: u(felt), uWood: u(wood) };
  box(0, 21.4, 11.6, 131, 2.2, 1.5, 4, .12); box(0, 21.9, 10.72, 131, 1.5, .4, 2, .12);                       // the rail the hammers rest on
  box(0, 9.6, 8.2, 131, 3.2, 3, 0); box(0, 3, 9, 133, 2, 5, 4);                                             // the rail they turn on
  for (const x of [-68, G1, G2, G3, 67]) { box(x, 14, 8.4, 1.1, 26, 2.2, 3); { const g = new THREE.CylinderGeometry(1.0, 1.0, 1.1, 18); g.rotateZ(Math.PI / 2); g.translate(x, 27, 8.4); boxes.push([g, 3]); } { const g = new THREE.CylinderGeometry(.42, .42, 1.7, 10); g.rotateZ(Math.PI / 2); g.translate(x, 27, 8.4); boxes.push([g, 4]); } }   // brass brackets
  box(0, -69, 14, 150, 3, 60, 4); for (const [x, l] of [[-14, 90], [2, 60], [18, 76]]) { box(x + 14 - l / 2, -64, 12 + x * .1, l, 2.6, 2.4, 0, 0, .012); box(x + 14 - l + 3, -28, 12 + x * .1, 1.5, 74, 1.5, 0); }      // what the pedals pull
  box(-72.5, -4, 45, 3, 136, 100, 4); box(72.5, -4, 45, 3, 136, 100, 4); box(0, -4, 94, 148, 136, 3, 4);
  add(join(boxes), mat(`attribute float aM; varying vec3 vP, vN, vL; varying float vM, vG, vI; void main(){ vP = vL = position; vN = normal; vM = aM; vG = 0.; vI = floor(position.x * .02); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`, SURFACE, SU));

  // ---- 88 hammers. Each is the same few pieces, turned by its own note
  const inst = (g, attrs, n) => { const o = new THREE.InstancedBufferGeometry(); o.index = g.index; for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); for (const [k, a, c] of attrs) o.setAttribute(k, new THREE.InstancedBufferAttribute(a, c)); o.instanceCount = n; return o; };
  const side = (pts, w, bev, curve = 8) => { const s = new THREE.Shape(); pts(s); const g = new THREE.ExtrudeGeometry(s, { depth: w - 2 * bev, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, curveSegments: curve }); g.translate(0, 0, -(w - 2 * bev) / 2); g.rotateY(Math.PI / 2); return g; };      // drawn as (forward, up), then turned so that forward is -z
  const head = HAMMER.up, H = [];
  H.push([side((s) => { s.moveTo(1.4, head - 1.9); s.bezierCurveTo(3.2, head - 2.2, 5.0, head - 1.5, 6.15, head - .05); s.bezierCurveTo(5.0, head + 1.5, 3.2, head + 2.2, 1.4, head + 1.9); s.bezierCurveTo(1.0, head + 1.2, 1.0, head - 1.2, 1.4, head - 1.9); }, .98, .16), 1]);
  H.push([side((s) => { s.moveTo(1.15, head - 1.75); s.bezierCurveTo(2.6, head - 1.6, 3.7, head - .9, 4.4, head); s.bezierCurveTo(3.7, head + .9, 2.6, head + 1.6, 1.15, head + 1.75); s.lineTo(1.0, head); }, 1.03, .02, 6), 2]);
  H.push([side((s) => { s.moveTo(-1.6, head - .62); s.lineTo(1.6, head - .95); s.lineTo(3.4, head - .12); s.lineTo(3.4, head + .12); s.lineTo(1.6, head + .95); s.lineTo(-1.6, head + .62); }, 1.08, .06), 0]);
  { const g = new THREE.CylinderGeometry(.27, .3, head - .3, 7, 1, true); g.translate(0, head / 2, 0); H.push([g, 0]); } { const g = new THREE.BoxGeometry(1.0, 2.6, 1.9); g.translate(0, .5, .1); H.push([g, 0]); } { const g = new THREE.BoxGeometry(1.02, .9, 2.0); g.translate(0, 2.1, .2); H.push([g, 2]); }
  const hammer = join(H), K88 = Float32Array.from({ length: 88 }, (_, i) => i), KX = Float32Array.from({ length: 88 }, (_, i) => X(i));
  add(inst(hammer, [['iK', K88, 1], ['iX', KX, 1]], 88), mat(KEYS + `attribute float aM, iK, iX; varying vec3 vP, vN, vL; varying float vM, vG, vI;
    void main(){ vec4 k = key(iK); float s = mix(1.1, .72, iK / 87.), th = ${HAMMER.rest.toFixed(3)} * (1. - k.g); vec3 p = position; p.x *= mix(1.0, .82, iK / 87.); if (p.y > 9.) { float c = ${head.toFixed(2)}; p.y = c + (p.y - c) * s; p.z = p.z < 0. ? min(p.z, 0.) * mix(1., .9, iK / 87.) : p.z; }
      vL = p; float C = cos(th), Z = sin(th); vN = vec3(normal.x, normal.y * C - normal.z * Z, normal.y * Z + normal.z * C); p = vec3(p.x, p.y * C - p.z * Z, p.y * Z + p.z * C); if (iK < 27.5) p.z += 1.3; vP = p + vec3(iX, ${HAMMER.y.toFixed(2)}, ${HAMMER.z.toFixed(2)}); vM = aM; vG = k.a; vI = iK; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`, SURFACE, SU));
  // in front of every hammer: a bent wire with a leather pad that catches it; behind it, on the string, a damper
  const wire = []; { const b = (x, y, z, w, h, d, m, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateX(rx); g.translate(x, y, z); wire.push([g, m]); }; b(0, -1.5, 5.4, .16, 11, .16, 3, .16); b(0, 4.6, 6.5, .95, 1.5, .8, 5, .3); b(.35, -.5, 7.6, .1, 9, .1, 3, .1); b(0, -7, 5, 1.0, 1.4, 5, 0); }
  add(inst(join(wire), [['iK', K88, 1], ['iX', KX, 1]], 88), mat(KEYS + `attribute float aM, iK, iX; varying vec3 vP, vN, vL; varying float vM, vG, vI; void main(){ vec4 k = key(iK); vL = position; vN = normal; vP = position + vec3(iX, ${(HAMMER.y + 1).toFixed(2)} + k.b * .7, 6.); vM = aM; vG = k.a * .5; vI = iK; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`, SURFACE, SU));
  const damp = []; { const b = (y, z, h, d, m) => { const g = new THREE.BoxGeometry(1.0, h, d); g.translate(0, y, z); damp.push([g, m]); }; b(0, .5, 3.2, .8, 1); b(0, 1.3, 3.0, .8, 0); }
  add(inst(join(damp), [['iK', K88.slice(0, 68), 1], ['iX', KX.slice(0, 68), 1]], 68), mat(KEYS + `attribute float aM, iK, iX; varying vec3 vP, vN, vL; varying float vM, vG, vI; void main(){ vec4 k = key(iK); vL = position; vN = normal; vP = position + vec3(iX - 14. * (iK < 27.5 ? -.18 : .15), 13.5, .15 + k.b * .8 + (iK < 27.5 ? 1.3 : 0.)); vM = aM; vG = k.a * .3; vI = iK; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`, SURFACE, SU));

  // ---- the strings: ribbons that always face us, shaded like round wire; a sounding one becomes the blur your eye sees
  const strings = []; for (let k = 0; k < 88; k++) { const n = k < 10 ? 1 : k < 28 ? 2 : 3; for (let j = 0; j < n; j++) { const o = (j - (n - 1) / 2) * (n === 2 ? .46 : .30), z = k < 28 ? 1.35 : 0; strings.push([X(k) + o, 50 + j * 2.7 + (k % 2) * 1.2, z, footX(k) + o, footY(k) - 3, z, k < 28 ? mix(.25, .13, k / 27) : mix(.062, .042, (k - 28) / 59), k, k < 28 ? 1 : 0, rnd()]); } }
  const pins = strings.map((s) => [s[0], s[1], s[7]]);
  { const SEG = 24, P = new Float32Array((SEG + 1) * 6), I = []; for (let i = 0; i <= SEG; i++) for (let e = 0; e < 2; e++) P.set([i / SEG, e * 2 - 1, 0], (i * 2 + e) * 3); for (let i = 0; i < SEG; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(I); const a = Float32Array.from(strings.flatMap((s) => s.slice(0, 3))), b = Float32Array.from(strings.flatMap((s) => s.slice(3, 6))), c = Float32Array.from(strings.flatMap((s) => s.slice(6, 10)));
    add(inst(g, [['iA', a, 3], ['iB', b, 3], ['iC', c, 4]], strings.length), mat(KEYS + `attribute vec3 iA, iB; attribute vec4 iC; uniform float uPx; varying vec3 vP, vD; varying vec4 vC; varying vec2 vW; varying vec3 vR; varying float vK;
      void main(){ vec4 k = key(iC.y); vK = k.a; float s = position.x; vec3 p = mix(iA, iB, s), d = normalize(iB - iA), v = normalize(cameraPosition - p), r = normalize(cross(d, v)); float in01 = clamp((iA.y - s * (iA.y - iB.y) - iB.y) / (44. - iB.y), 0., 1.);
        float amp = k.r * sin(3.14159 * in01) * (1. + .12 * sin(6.2832 * in01 * 2.)); float dist = length(cameraPosition - p), px = dist * uPx, w = iC.x + amp, ww = max(w, px * .75); vW = vec2(iC.x / ww, w / ww); vP = p + r * position.y * ww; vD = d; vR = r; vC = vec4(position.y, amp / (iC.x + 1e-4), iC.z, length(iA - iB) * s); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`,
      LIGHT + `varying vec3 vP, vD, vR; varying vec4 vC; varying vec2 vW; varying float vK; uniform float uShine;
      void main(){ float x = vC.x, still = 1. / (1. + vC.y); vec3 v = normalize(cameraPosition - vP), f = normalize(cross(vR, vD)); f *= sign(dot(f, v)); float nx = still > .6 ? x : x * .5; vec3 n = normalize(vR * nx + f * sqrt(max(0., 1. - nx * nx)));
        vec3 a = mix(vec3(.55, .57, .60), vec3(.78, .34, .15), vC.z); float turn = vC.w * 9.; float fw = fwidth(turn); if (vC.z > .5) { float r = sin(turn * 6.2832); a *= mix(1., .55 + .6 * smoothstep(-.8, .9, r), smoothstep(.7, .2, fw)); n = normalize(n + vD * r * .35 * smoothstep(.7, .2, fw)); }
        vec3 c = lit(vP, n, v, a, mix(.75, .5, vC.z), mix(26., 14., vC.z), 1.); float blur = mix(1., .30 / sqrt(max(.04, 1. - x * x)), smoothstep(.0, 1.2, vC.y)); float al = clamp(vW.x * 1.15, 0., 1.); al = mix(al, clamp(max(al, min(1., still * 2.2) ) * blur, 0., .95), smoothstep(.0, 1.2, vC.y));
        c *= 1. + min(vC.y, 7.) * .9; c += a * vK * uShine * vec3(1.5, 1.0, .45); al *= smoothstep(1., .8, abs(x) * step(.5, still) ); gl_FragColor = vec4(tone(c), al); }`, {}, { transparent: true, depthWrite: false }), 5); }
  { const g = new THREE.CylinderGeometry(.34, .34, 3.2, 7); g.rotateX(Math.PI / 2); g.translate(0, 0, 1.7); const c = new THREE.CylinderGeometry(.52, .52, .85, 9, 1, true); c.rotateX(Math.PI / 2); c.translate(0, 0, .7);
    add(inst(join([[g, 3], [c, 3]]), [['iA', Float32Array.from(pins.flat()), 3]], pins.length), mat(`attribute float aM; attribute vec3 iA; varying vec3 vP, vN, vL; varying float vM, vG, vI; void main(){ vL = position; vN = normal; vP = position + vec3(iA.x + .3, iA.y, -.9); vM = 3.; vG = 0.; vI = iA.z; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`, SURFACE, SU)); }
  // the bridge that carries the strings' shaking into the board
  { const P = [], Q = [], I = []; const strip = (k0, k1, n) => { for (let i = 0; i <= n; i++) { const k = mix(k0, k1, i / n), x = footX(k), y = footY(k) + 6; for (const [dy, z, ny, nz] of [[1.3, -5, 1, 0], [1.3, -.25, 1, 0], [1.3, -.25, 0, 1], [-1.3, -.25, 0, 1], [-1.3, -.25, -1, 0], [-1.3, -5, -1, 0]]) { P.push(x, y + dy, z); Q.push(0, ny, nz); } if (i) for (const j of [0, 2, 4]) { const a = P.length / 3 - 12 + j; I.push(a, a + 1, a + 6, a + 6, a + 1, a + 7); } } };
    strip(28, 87, 40); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3), 1)); g.setIndex(I);
    add(g, mat(`attribute float aM; varying vec3 vP, vN, vL; varying float vM, vG, vI; void main(){ vP = vL = position; vN = normal; vM = aM; vG = 0.; vI = 3.; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`, SURFACE, SU, { side: THREE.DoubleSide })); }

  // ---- the lid, in two halves with a crack between them; it is the only way out
  const lidU = { uGap: u(0) };
  const lid = add(new THREE.PlaneGeometry(150, 60), mat(`varying vec3 vP; void main(){ vP = vec3(position.x, 63., position.y + 20.); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`, LIGHT + `uniform sampler2D uWood; uniform float uGap; varying vec3 vP;
    void main(){ float d = abs(vP.z - 12.), g = .22 + uGap * uGap * 70.; if (d < g && uGap > .001) discard; if (d < g) { float e = smoothstep(g, g * .6, d); vec3 c = (uCrack * 1.6 + uSky * 3.) * (.6 + .4 * e); gl_FragColor = vec4(tone(c), 1.); return; }
      vec3 a = pow(texture2D(uWood, vP.xz * .02).rgb, vec3(1.1)) * .7; vec3 c = lit(vP, vec3(0., -1., 0.), normalize(cameraPosition - vP), a, .05, 10., 0.) + a * (uCrack * .35 + uSky * .4) / (1. + (d - g) * (d - g) * .12); gl_FragColor = vec4(tone(c), 1.); }`, { ...lidU, uWood: u(wood) }, { side: THREE.DoubleSide }));

  // ---- the joints of the case. When a corner strikes the wall, light comes through them
  { const P = [], Q = [], I = []; for (const e of [-1, 1]) for (const [x0, z0, x1, z1, k] of [[70.9, -4.9, 70.2, -4.6, 1], [70.7, -4.6, 22, 13, .16], [70.7, -4.6, 34, 26, .10]]) { const n = P.length / 3; for (const [x, z, a] of [[x0, z0, 0], [x1, z1, 1]]) for (const y of [-70, 62]) { P.push(e * x, y, z); Q.push(e, a, k); } I.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I);
    add(g, mat(`attribute vec3 aQ; varying vec3 vQ, vP; void main(){ vQ = aQ; vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`, `precision highp float; uniform vec3 uSideL, uSideR; uniform sampler2D uFelt; varying vec3 vQ, vP; void main(){ vec3 c = vQ.x < 0. ? uSideL : uSideR; float n = texture2D(uFelt, vec2(vP.y * .021, vQ.x)).r; float a = vQ.z > .5 ? smoothstep(.25, .6, n + .1) * 1.6 : vQ.z * pow(1. - vQ.y, 1.6) * smoothstep(.0, .06, vQ.y) * smoothstep(.35, .75, n); gl_FragColor = vec4(1. - exp(-c * a * 1.8), 1.); }`, { uFelt: u(dust) }, { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), 6); }

  // ---- and outside it, at the end: evening, steam, and the people who carried it
  const P5 = { uP4: u(top4), uP5: u(lady), uFive: u(new V3(0, 0, 0)), uOpen: u(0), uSteam: u(0), uSing: u(0), uF4: u(top4), uF5: u(top4), uFa: u(new V3()) };
  { const g = new THREE.PlaneGeometry(136 * 1.7, 77.7); g.rotateX(.83); g.translate(0, 65.4, -2.5); add(g, mat(PLAIN, LIGHT + `uniform sampler2D uP4, uP5, uF4, uF5, uFelt; uniform vec3 uFive, uFa; uniform float uOpen, uSteam, uSing; varying vec2 vU; varying vec3 vP;
    float puff(vec2 q){ return texture2D(uFelt, q).r + .5 * texture2D(uFelt, q * 2.3 + .4).r; }
    void main(){ vec2 q = vec2((vU.x - .5) * 1.7 + .5, vU.y); float side = smoothstep(.05, -.07, max(-q.x, q.x - 1.)); q.x = clamp(q.x, .004, .996); vec2 d = (q - vec2(.245, .82)) * vec2(1.75, 1.); q -= d * exp(-dot(d, d) * 40.) * .10 * uSing; vec3 c = texture2D(uP4, q).rgb; vec2 m = vec2(q.x, clamp(1. - ((1. - q.y) * 768. - 20.) / 512., .003, .997)); float him = mix(smoothstep(.318, .335, q.x), 1., uFa.z);      /* the films lie over the photograph; he who still sings stays photograph, his mouth is moved by his voice */
        if (uFa.x > 0.) c = mix(c, pow(texture2D(uF4, m).rgb, vec3(2.2)), uFa.x * him);      // the four, and the old woman (cut out) who comes up between them: how far below, how far tilted
        vec2 l = vec2(q.x * 1344. - 702., 378. - (1. - q.y) * 768. + uFive.x) / .85; l = vec2(l.x * cos(uFive.y) - l.y * sin(uFive.y), l.x * sin(uFive.y) + l.y * cos(uFive.y)); l = vec2((l.x + 230.) / 440., (l.y + 90.) / 340.); if (l.x > .01 && l.x < .99 && l.y > .02 && l.y < .99) { vec4 k = texture2D(uP5, l); c = mix(c, k.rgb, k.a * uFive.z); } if (uFa.y > 0.) { vec2 pl = (q - vec2(.345, .66)) / vec2(.042, .11); c = mix(c, pow(texture2D(uF5, m).rgb, vec3(2.2)), uFa.y * him * (1. - .62 * exp(-dot(pl, pl)))); }      /* the kettle's steam there is as bright as a flame: thinner */ vec2 w = vec2(.1 * sin(uT * .13), -uT * .021);
      float s = smoothstep(.62, 1.02, puff(vU * vec2(.13, .07) + w * .5 + .02 * puff(vU * .4 + w))) * smoothstep(0., .5, 1. - abs(vU.x - .56) * 2.2); c = c * (.9 + .5 * uSing * exp(-dot(d, d) * 26.)) + vec3(1., .84, .60) * s * uSteam * .6 * smoothstep(.10, .55, dot(c, vec3(.4)));      /* the steam stands in the kitchen, behind the people */ gl_FragColor = vec4(tone(c * uOpen * 1.5 * (.04 + .96 * side)), 1.); }`, { ...P5, uFelt: u(dust) }, { depthWrite: false }), -5); }

  // ---- the dust that is always there
  const motes = 2600; { const g = new THREE.BufferGeometry(), P = new Float32Array(motes * 3), Q = new Float32Array(motes * 4); for (let i = 0; i < motes; i++) { P.set([(rnd() - .5) * 140, rnd() * 128 - 66, 2 + rnd() * 34], i * 3); Q.set([rnd(), rnd(), rnd(), rnd()], i * 4); } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aQ', new THREE.BufferAttribute(Q, 4));
    const m = mat(LIGHTV + `attribute vec4 aQ; uniform float uShk, uPx, uFall; varying vec3 vC; void main(){ vec3 p = position; float t = uT; p += vec3(sin(t * (.11 + .1 * aQ.x) + aQ.y * 40.), 0., cos(t * (.13 + .1 * aQ.z) + aQ.w * 40.)) * 2.2; p.y -= mod(t * (.35 + .8 * aQ.x) + uFall * (20. + 60. * aQ.y), 128.); p.y += uShk * (1.5 + 5. * aQ.z); if (p.y < -66.) p.y += 128.;
        vec4 e = viewMatrix * vec4(p, 1.); float s = (.05 + .10 * aQ.w * aQ.w) / (uPx * -e.z); vC = pic(p, 3.) * 1.5 + (uCrack * .8 + uSky * 1.1) * smoothstep(-40., 62., p.y) * (.25 + .75 * smoothstep(14., 0., abs(p.z - 12.))) + (uSideL + uSideR) * .1; vC *= .25 + aQ.x; vC *= min(1., s * s); gl_PointSize = clamp(s * 2., 1.5, 14.); gl_Position = projectionMatrix * e; }`,
      `precision highp float; varying vec3 vC; void main(){ vec2 q = gl_PointCoord - .5; float a = smoothstep(.5, .1, length(q)); gl_FragColor = vec4(1. - exp(-vC * a * .8), 1.); }`, { uShk: u(0), uFall: u(0) }, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 8; world.add(p); S.uShk = m.uniforms.uShk; S.uFall = m.uniforms.uFall; }

  // ---- what the keyhole sees. Drawn small, on a picture of its own; the light then carries it onto everything
  const stage = new THREE.Scene(), quad = new THREE.PlaneGeometry(2, 2), P4 = { uA: u(four), uB: u(four), uMix: u(0), uE: u(eye), uOpen: u(new THREE.Vector4()), uCan: u(new THREE.Vector4(1, 1, 1, 1)), uEye: u(new V3()), uLean: u(new THREE.Vector4()), uStep: u(new THREE.Vector3()), uTint: u(new V3(1, 1, 1)), uGain: u(1), uFinger: u(0), uBeat: u(0), uF: u(four), uFE: u(eye), uFa: u(new THREE.Vector2()), uBase: u(four), uM: u([0, 1, 2, 3].map(() => new THREE.Vector2())) };
  { const m = new THREE.ShaderMaterial({ uniforms: P4, depthTest: false, depthWrite: false, vertexShader: `varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }`, fragmentShader: `precision highp float; uniform sampler2D uA, uB, uE; uniform float uMix; uniform vec3 uEye; uniform vec4 uLean; uniform vec3 uStep, uTint; uniform float uGain, uFinger, uBeat; varying vec2 v;
      uniform vec4 uOpen, uCan; uniform sampler2D uF, uFE, uBase; uniform vec2 uFa, uM[4];
      // who leans in: the one who sings. And a mouth is only open while its own voice has a syllable: a closed one is the same photograph, squeezed
      void lean(inout vec2 q, inout float l, vec2 c, float a, float r){ vec2 d = q - c; float w = exp(-dot(d, d) / (r * r)); q -= d * w * .22 * a; l += w * a; }
      void mouth(inout vec2 q, vec2 c, vec2 r, float o, float can){ vec2 d = (q - c) / r; float w = exp(-dot(d, d)); q.y = c.y + (q.y - c.y) * (1. + w * mix(1.9, -.30, o) * can); q.x = c.x + (q.x - c.x) * (1. + w * mix(-.12, .08, o) * can); }
      void main(){ vec2 q = (v - .5) / (1.06 + uStep.z) + .5 + uStep.xy; float l = 0.; lean(q, l, uM[0] + vec2(.002, .058), uLean.x, .15); lean(q, l, uM[1] + vec2(.003, .050), uLean.y, .15); lean(q, l, uM[2] + vec2(-.008, .042), uLean.z, .12); lean(q, l, uM[3] + vec2(.001, .043), uLean.w, .12);
        mouth(q, uM[0], vec2(.036, .030), uOpen.x, uCan.x); mouth(q, uM[1], vec2(.036, .040), uOpen.y, uCan.y); mouth(q, uM[2], vec2(.024, .023), uOpen.z, uCan.z); mouth(q, uM[3], vec2(.024, .027), uOpen.w, uCan.w);
        vec3 c = mix(texture2D(uA, q).rgb, texture2D(uB, q).rgb, uMix);
        if (uFa.x > 0.) { vec3 light = (mix(textureLod(uA, v, 4.6).rgb, textureLod(uB, v, 4.6).rgb, uMix) + .003) / (textureLod(uBase, v, 4.6).rgb + .003); c = mix(c, pow(texture2D(uF, q).rgb, vec3(2.2)) * 3.4 * (1. - exp(-light * .35)), uFa.x); }      // one film of the climb for every floor. The floor's photograph, blurred, says how its light differs from the first floor's
        c *= uTint * uGain * (.75 + .9 * l);
        if (uEye.x > .001) { vec2 e = (v - .5) * .92 / (.55 + .45 * uEye.x) + .5 + vec2(uEye.y, 0.); float x = (e.x - .5) / .30, w = smoothstep(1.3, .9, abs(x)); x = clamp(x, -1., 1.);      // a blink pulls the photographed lid down over the eye
          float l0 = .60 - .10 * x * x, l1 = mix(l0, .425 + .03 * x * x, uEye.z * w); if (e.y > l1 && e.y < .74) e.y = .74 - (.74 - e.y) * (.74 - l0) / (.74 - l1); vec3 k = texture2D(uE, e).rgb; if (uFa.y > 0.) k = mix(k, pow(texture2D(uFE, e).rgb, vec3(2.2)), uFa.y); c = mix(c, k * 1.5, smoothstep(0., .8, uEye.x)); }
        float r = length(v - .5); vec3 f = vec3(.85, .07, .015) * (.35 + .65 * smoothstep(.55, .05, r)) * (.8 + .25 * uBeat); c = mix(c, f, uFinger); gl_FragColor = vec4(sqrt(c), 1.); }` }); const q = new THREE.Mesh(quad, m); q.frustumCulled = false; stage.add(q); }

  // ------------------------------------------------------------------ letters made of dust
  // Every letter that will ever be shown is one small square with its times on it. Places are numbered ("slots"), so a change of the window moves only the slots.
  const STY = [['700', ''], ['500', 'italic'], ['400', '']], CELL = 128, FS = 88, PAD = 20, seen = new Map(), glyphs = [];
  const meas = root.ownerDocument.createElement('canvas').getContext('2d', { willReadFrequently: true }); const font = (s) => `${STY[s][1]} ${STY[s][0]} ${FS}px Dust`;
  const glyph = (ch, s) => { const n = ch + s; if (!seen.has(n)) { meas.font = font(s); seen.set(n, glyphs.length); glyphs.push([ch, s, meas.measureText(ch).width / FS]); } return seen.get(n); };
  const letters = [], WHO = { 1: 0, 3: 1, 5: 2, 6: 3, all: 4, piano: 5, 356: 1 };
  // text: the line. words: [[from, to]] one for each word. slot. o: { style, who, in, out, wait: how bright before it is sung, fall, mask: which letters are there at all, parts: syllables }
  const width = (text, s) => { let x = 0, p = ''; for (const c of text) { glyph(c, s); meas.font = font(s); x += (meas.measureText(p + c).width - (p ? meas.measureText(p).width : 0)) / FS; p = c; } return x; };
  const say = (text, words, slot, o) => { const s = o.style ?? 0; let x = 0, w = 0, p = '', i = 0; const cut = o.parts;
    for (const c of text) { const g = glyph(c, s); meas.font = font(s); const adv = (meas.measureText(p + c).width - (p ? meas.measureText(p).width : 0)) / FS; if (c === ' ') w++; else if (cut && cut.includes(i)) w++;
      if (c !== ' ' && (!o.mask || o.mask[i] === c)) { const [a, b] = words[Math.min(w, words.length - 1)]; letters.push([x, slot, g, o.in + (a - o.in < .5 ? .1 : .35) * rnd(), a, b, o.out + (o.drift ?? .25) * rnd(), WHO[o.who] ?? 0, rnd(), o.wait ?? .3, o.fall ?? 1, adv]); }
      x += adv; p = c; i++; } return x; };
  const SLOTS = 50, slot = Array.from({ length: SLOTS }, () => new THREE.Vector4()), need = {};           // need[group] = the widest line in it, in letter heights
  const wide = (g, x, q = 0) => { need[g] = Math.max(need[g] ?? 0, x); need[g + '+'] = Math.max(need[g + '+'] ?? 0, x + q * .5); };
  const boot = N.parts.boots.map((n) => n[0]).concat(N.parts['boots/thud'].map((n) => n[0])).sort((a, b) => a - b), nextBoot = (t) => boot[upTo(boot, t)] ?? 1e9;
  const C = 0, D2 = 4, D3 = 8, V = 12, E = 14, W = 18, DO = 24, TL = 34, TR = 38;                          // chorus rows, two versions one over the other, verse, an answer, whispers, the left hand's stairs, the last page left and right
  {
    const lines = N.lines.map((l) => ({ ...l, w: l.words.map(([a, b]) => [a, b]), a: l.words[0][0], b: l.words.at(-1)[1] })), mine = lines.filter((l) => !['1x', '5x'].includes(l.who)), sty = (l) => l.who === '5' ? 1 : l.who === '6' ? 2 : 0;
    const main = mine.filter((l) => ['1', '3', '5', '6'].includes(l.who) && !['whispers', 'spoken'].includes(l.stem));
    main.forEach((l, i) => { const p = main[i - 1]; l.from = Math.max(l.a - .8, p && p.b < l.a + .25 ? p.b - .08 : 0, l.a > 98 && l.a < 99 ? 98.55 : 0); });
    let doom = 0;
    for (const l of mine) {
      const both = l.a > 127 && l.a < 138 && l.who !== '1', row = [COME, COLD, LOVE, FAR].map((q) => q.indexOf(l.text)).find((i) => i >= 0) ?? -1;
      if (l.stem === 'whispers') { l.slot = W + (doom++ % 6); const s = l.text === 'Shh!' || l.text === 'Go!' ? 1 : 0; wide('W', width(l.text, 1) * (s ? 1.4 : 1)); wide(l.slot, width(l.text, 1)); say(l.text, l.w, l.slot, { style: 1, who: l.who, in: l.a - .25, out: l.text === 'Go!' ? Math.min(l.b + .4, 98.45) : l.b + .55, wait: .6, fall: .2 }); continue; }
      if (/^doom/i.test(l.text)) continue;
      if (row >= 0 && l.a < 226) {
        const sec = l.a > 185, text = l.text, group = both ? (l.who === '5' ? D2 : D3) : C, q = row, first = mine.filter((m) => m.a <= l.a + .01 && l.a - m.a < 11 && [COME, COLD, LOVE, FAR].some((Q) => Q.indexOf(m.text) === 0) && m.who === l.who).at(-1), last = mine.filter((m) => m.a >= l.a && m.a - l.a < 11 && [COME, COLD, LOVE, FAR].some((Q) => Q.indexOf(m.text) === 3) && m.who === l.who)[0];
        const known = l.a > 184.5 && l.a < 195 || l.a > 203; const end = last.b, out = l.a < 82 ? Math.min(Math.max(nextBoot(l.b + .3), l.b + .5), l.b + .75) : l.a < 126.5 ? 127.72 : l.a < 140 ? Math.min(nextBoot(end + .1), end + .6) + q * .06 : l.a < 176 ? 176.6 : end + (last.b > 224 ? 1.4 : -.25);
        wide(both ? 'D' : 'C', width(text, sty(l)), q); l.slot = group + q;
        say(text, l.w, group + q, { style: l.who === 'all' ? 0 : sty(l), who: l.who, in: known ? first.a - (first.a < 186 ? .35 : .75) + q * .1 : both && l.a < 128 ? 127.86 : l.from ?? l.a - .8, out, wait: known ? .62 : .54, fall: l.a < 140 ? 1 : 0, drift: .3 }); continue; }
      if (l.a > 250 || l.stem === 'spoken') { if (l.a > 250 && l.stem !== 'spoken') { l.slot = TR + (l.text.startsWith('Just') ? 2 : 3); } else { const low = l.a > 4 && l.a < 180; l.slot = l.who === '3' && l.a < 4 ? E + 1 : low ? E + 3 : l.a > 250 ? TR + 4 : E + 2; wide('E', width(l.text, sty(l))); say(l.text, l.w, l.slot, { style: sty(l), who: l.who, in: l.a - .45, out: l.b + (l.a < 4 ? .5 : l.text === 'Up.' ? .15 : 1.1), wait: .5, fall: .4 }); } continue; }
      const after = main[main.indexOf(l) + 1];
      if (l.who === '356' || /^(Half!|cattle\.|Two's always out\.)$/.test(l.text)) { l.slot = E; wide('E', width(l.text, 1)); say(l.text, l.w, E, { style: 1, who: l.who === '356' ? 3 : l.who, in: l.a - .4, out: Math.max(nextBoot(l.b + .2), l.b + .4), wait: .4 }); continue; }
      // a line of a verse: two rows, broken where the comma is
      const t = l.text, cutAt = [...t.matchAll(/ /g)].map((m) => m.index).sort((p, q) => Math.abs(p - t.length / 2) - (/[,.]/.test(t[p - 1]) ? 7 : 0) - Math.abs(q - t.length / 2) + (/[,.]/.test(t[q - 1]) ? 7 : 0))[0], rows = t.length > 24 ? [t.slice(0, cutAt), t.slice(cutAt + 1)] : [t], n0 = rows[0].split(' ').length;
      const lim = after ? after.from - .15 : 1e9, out = Math.min(Math.max(nextBoot(l.b + (l.a < 42 ? .15 : .4)), l.b + .35), Math.max(lim, l.b - .05), l.b + 1.6);
      rows.forEach((r, i) => { wide('V', width(r, sty(l)), i); say(r, i ? l.w.slice(n0) : l.w.slice(0, n0), V + i, { style: sty(l), who: l.who, in: (l.from ?? l.a - .75) + i * .2, out, wait: .56 }); }); l.slot = V;
    }
    // One's left hand: every "doom" one stair higher
    let n = 0; for (const l of mine.filter((l) => /^doom/i.test(l.text))) l.text.split(' ').forEach((x, i) => { const big = /doom/i.test(x), c = x.replace(/[,.]/g, ''); if (big) n++; wide('DO', width('doom da da', 0)); if (big) { l.step = n - 1; l.x = 0; } const s = DO + n - 1, o = { who: 1, in: l.w[i][0] - .3, out: nextBoot(l.w[i][1] + .9), wait: .3, style: 0 }; const from = letters.length; const dx = l.x; say(c, [l.w[i]], s, o); for (let k = from; k < letters.length; k++) letters[k][0] += dx; l.x += width(c, 0) + .3; });
    // ---- what the piano has kept. Its own notes light it up
    const tune = N.parts['piano/tune'], land = (t) => N.parts.piano.filter((p) => p[0] >= t - .02 && p[0] < t + 4 && p[2] >= 60).map((p) => [p[0], p[0] + Math.min(p[1], .6)]), OPEN = [14];   // "it's o|pen": the 14th letter begins the second half of "open"
    const page = (t0, t1, know, hits, slots = C, o = {}) => COME.forEach((r, i) => { wide('C', width(r, 0), i); const words = i ? [[1e6, 1e6]] : [...hits, ...Array(6).fill([1e6, 1e6])]; say(r, words, slots + i, { who: 'piano', in: t0 + i * .12, out: t1, wait: .5, fall: .5, mask: know?.[i], parts: i ? null : OPEN, ...o }); });
    page(82.35, 84.05, KEPT[3], land(82.99).slice(0, 3)); page(96.1, 97.75, KEPT[3], land(96.67).slice(0, 3)); page(138.3, 140.9, KEPT[5], land(138.91).slice(0, 4)); page(178.4, 183.75, null, land(179.6).slice(0, 5));
    // ---- the last page: both verses, and nothing is shaken off any more
    const cutsC = [[14], [6], [25], [6, 8]], cutsF = [[14], [6], [], []]; let i = 0; const take = (n) => tune.slice(i, (i += n)).map((p) => [p[0], p[0] + .4]);
    COME.forEach((r, q) => { wide('T', width(r, 0)); say(r, take([5, 4, 7, 6][q]), TL + q, { who: 'piano', in: 226.6 + q * .25, out: 1e6, wait: .58, parts: cutsC[q], fall: 0 }); });
    const his = mine.filter((l) => l.stem === 'voice_one_alone');
    FAR.forEach((r, q) => { wide('T', width(r, 0)); say(r, q < 2 ? take(5) : his[q - 2].w, TR + q, { who: q < 2 ? 'piano' : 1, in: 227.4 + q * .25, out: 1e6, wait: .58, parts: cutsF[q], fall: 0 }); });
  }
  // the signs themselves, as distances to their edge, so that dust can grow and shrink them
  await kit.breathe();
  const cols = 16, rowsN = Math.ceil(glyphs.length / cols), atlas = new Uint8Array(cols * CELL * rowsN * CELL), inside = [];
  { const cv = root.ownerDocument.createElement('canvas'); cv.width = cv.height = CELL; const g = cv.getContext('2d', { willReadFrequently: true }), INF = 1e20, f = new Float64Array(CELL), z = new Float64Array(CELL + 1), v = new Uint16Array(CELL);
    const edt = (d) => { const one = (o, st) => { v[0] = 0; z[0] = -INF; z[1] = INF; f[0] = d[o]; for (let q = 1, k = 0, s = 0; q < CELL; q++) { f[q] = d[o + q * st]; const q2 = q * q; do { const r = v[k]; s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } for (let q = 0, k = 0; q < CELL; q++) { while (z[k + 1] < q) k++; const r = v[k], qr = q - r; d[o + q * st] = f[r] + qr * qr; } }; for (let x = 0; x < CELL; x++) one(x, CELL); for (let y = 0; y < CELL; y++) one(y * CELL, 1); };
    for (let n = 0; n < glyphs.length; n++) { const [ch, s] = glyphs[n]; g.clearRect(0, 0, CELL, CELL); g.font = font(s); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.fillText(ch, PAD, PAD + 70); const D = g.getImageData(0, 0, CELL, CELL).data, O = new Float64Array(CELL * CELL), I = new Float64Array(CELL * CELL), pts = [];
      for (let i = 0; i < CELL * CELL; i++) { const a = D[i * 4 + 3] / 255; O[i] = a === 1 ? 0 : a === 0 ? INF : Math.max(0, .5 - a) ** 2; I[i] = a === 1 ? INF : a === 0 ? 0 : Math.max(0, a - .5) ** 2; if (a > .5 && rnd() < .14) pts.push([(i % CELL - PAD) / FS, (Math.floor(i / CELL) - PAD - 70) / FS]); } edt(O); edt(I);
      const ox = (n % cols) * CELL, oy = Math.floor(n / cols) * CELL; for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) { const i = y * CELL + x; atlas[(oy + y) * cols * CELL + ox + x] = clamp(128 + (Math.sqrt(I[i]) - Math.sqrt(O[i])) * 6.4, 0, 255); } inside.push(pts.length ? pts : [[0, 0]]); if (n % 6 === 5) await kit.breathe(); } }
  const atlasTex = new THREE.DataTexture(atlas, cols * CELL, rowsN * CELL, THREE.RedFormat); atlasTex.magFilter = atlasTex.minFilter = THREE.LinearFilter; atlasTex.unpackAlignment = 1; atlasTex.needsUpdate = true;
  const L2 = { ...S, uSlot: u(slot), uAt: u(atlasTex), uFelt: u(dust), uJolt: u(new V3()), uWho: u([[1, .80, .55], [1, .90, .62], [1, .82, .74], [.88, 1, .90], [1, .93, .78], [1, .84, .50]].map((c) => new V3(...c))), uK: u(1), uWord: u(new V3(1, 1, 1)) };
  const PLACE = `uniform vec4 uSlot[${SLOTS}]; uniform vec3 uJolt; vec2 place(vec2 em, float s, float seed){ vec4 q = uSlot[int(s + .5)]; vec2 p = em * q.z; float c = cos(q.w + uJolt.z), i = sin(q.w + uJolt.z); return q.xy + vec2(p.x * c - p.y * i, p.x * i + p.y * c) + uJolt.xy * (.7 + .6 * seed); }`;
  { const n = letters.length, A = new Float32Array(n * 16), B = new Float32Array(n * 16), Q = new Float32Array(n * 16), F = new Float32Array(n * 8), I = new Uint32Array(n * 6);
    letters.forEach((l, i) => { for (let j = 0; j < 4; j++) { const a = (i * 4 + j) * 4; A.set([l[0], l[1], l[2], l[8]], a); B.set([l[3], l[4], l[5], l[6]], a); Q.set([l[7], l[9], l[10], 0], a); F.set([j & 1, j >> 1], (i * 4 + j) * 2); } I.set([0, 1, 2, 2, 1, 3].map((x) => x + i * 4), i * 6); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 12), 3)); g.setAttribute('aA', new THREE.BufferAttribute(A, 4)); g.setAttribute('aB', new THREE.BufferAttribute(B, 4)); g.setAttribute('aC', new THREE.BufferAttribute(Q, 4)); g.setAttribute('aF', new THREE.BufferAttribute(F, 2)); g.setIndex(new THREE.BufferAttribute(I, 1));
    const m = new THREE.ShaderMaterial({ uniforms: L2, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide, vertexShader: PLACE + `attribute vec4 aA, aB, aC; attribute vec2 aF; uniform float uT; uniform vec3 uWho[6]; varying vec2 v, vE; varying vec4 vS; varying vec3 vC;
      void main(){ float in1 = smoothstep(aB.x, aB.x + .55, uT), o = uT - aB.w; vec2 em = vec2(aA.x, 0.) + (aF * ${CELL}. - vec2(${PAD}., ${PAD + 70}.)) / ${FS}.; float fall = max(o, 0.); em.y += aC.z * fall * fall * 2.6 * (.6 + .8 * aA.w); em.x += aC.z * fall * (aA.w - .5) * .5;
        float s = smoothstep(aB.y - .05, aB.y + .10, uT), hot = s * mix(1., .0, smoothstep(aB.z, aB.z + .8, uT)); float gone = clamp(o / mix(.9, .55, aC.z), 0., 1.); vS = vec4(max(in1, s) * (1. - gone), mix(aC.y, .86, s), hot, aA.w); vC = uWho[int(aC.x + .5)];
        vec2 p = place(em, aA.y, aA.w); float cell = aA.z; v = (vec2(mod(cell, ${cols}.), floor(cell / ${cols}.)) + aF) / vec2(${cols}., ${rowsN}.); vE = em * 1.7 + aA.w * 9.; if (vS.x < .004) p = vec2(-9e3); gl_Position = projectionMatrix * vec4(p, 0., 1.); }`,
      fragmentShader: `precision highp float; uniform sampler2D uAt, uFelt; uniform vec3 uWord; varying vec2 v, vE; varying vec4 vS; varying vec3 vC;
      void main(){ float d = (texture2D(uAt, v).r - .5) * 20.; float n = texture2D(uFelt, vE * .30).r, n2 = texture2D(uFelt, vE * .11 + .3).g; float gr = clamp((n - .62) * 3.2, -1., 1.); float need = (1. - vS.x) * 9.; float w = fwidth(d) * .8 + .05;
        float ink = smoothstep(-w, w, d + gr * (1.1 - .7 * vS.z) - need * (.35 + n2) + .15); float grain = mix(.62 + .55 * clamp((n - .45) * 2.2, 0., 1.), 1., vS.z * .55); float halo = smoothstep(-9.5, 1., d) * vS.x;
        vec3 c = vC * uWord * (vS.y * grain + vS.z * .45); float a = ink * clamp(vS.y * 1.05, 0., 1.); vec3 glow = vC * vC * uWord * halo * halo * (.05 + .34 * vS.z); float dark = halo * .50 * (1. - ink) * (.35 + .65 * vS.y); gl_FragColor = vec4(min(c, 1.25) * a + glow * (1. - a), max(a, dark)); }` });
    const x = new THREE.Mesh(g, m); x.frustumCulled = false; x.renderOrder = 2; flat.add(x);
    // the grains that fly in, and are shaken out again
    const per = 26, k = n * per, a = new Float32Array(k * 4), b = new Float32Array(k * 4), c = new Float32Array(k * 4), h = new Float32Array(k * 2); let i = 0;
    for (const l of letters) for (let j = 0; j < per; j++, i++) { const p = inside[l[2]][Math.floor(rnd() * inside[l[2]].length)]; a.set([l[0] + p[0], p[1], l[1], rnd()], i * 4); b.set([l[3] - .25, l[4], l[5], l[6]], i * 4); c.set([l[7], l[9], l[10], rnd()], i * 4); h.set([rnd() * 2 - 1, rnd() * 2 - 1], i * 2); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(k * 3), 3)); G.setAttribute('aA', new THREE.BufferAttribute(a, 4)); G.setAttribute('aB', new THREE.BufferAttribute(b, 4)); G.setAttribute('aC', new THREE.BufferAttribute(c, 4)); G.setAttribute('aH', new THREE.BufferAttribute(h, 2));
    const M = new THREE.ShaderMaterial({ uniforms: L2, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: PLACE + `attribute vec4 aA, aB, aC; attribute vec2 aH; uniform float uT, uK; uniform vec3 uWho[6], uWord; varying vec3 vC;
      void main(){ float i = clamp((uT - aB.x) / (.45 + .5 * aA.w), 0., 1.), o = max(0., uT - aB.w - aA.w * .12); float back = (1. - i) * (1. - i); vec2 em = aA.xy + aH * vec2(2.6, 1.7) * back + vec2(sin(uT * 2. + aA.w * 40.), cos(uT * 1.7 + aC.w * 40.)) * .3 * back; em += aC.z * vec2(aH.x * .9 * o, o * o * 3.4 * (.4 + aC.w) - .35 * o * (1. + aH.y)); em += (1. - aC.z) * aH * o * .8;
        float hot = smoothstep(aB.y - .05, aB.y + .1, uT) * (1. - smoothstep(aB.z, aB.z + .7, uT)); em += aH * .16 * hot * smoothstep(aB.y, aB.y + .5, uT); float al = smoothstep(0., .25, i) * (.10 + .75 * back + .55 * hot * aC.w) + step(.0001, o) * .8; al *= 1. - clamp(o / 1.1, 0., 1.); vC = uWho[int(aC.x + .5)] * uWord * al * (.35 + .65 * aC.w);
        vec2 p = place(em, aA.z, aA.w); if (uT < aB.x || o > 1.1) p = vec2(-9e3); gl_PointSize = (1.3 + 2.4 * aC.w * aC.w) * uK; gl_Position = projectionMatrix * vec4(p, 0., 1.); }`, fragmentShader: `precision highp float; varying vec3 vC; void main(){ float a = smoothstep(.5, .15, length(gl_PointCoord - .5)); gl_FragColor = vec4(vC * a, 1.); }` });
    const y = new THREE.Points(G, M); y.frustumCulled = false; y.renderOrder = 3; flat.add(y); }

  // ---- how we get here: the lid closes over the song before. Its last light is the crack
  const before = kit.before(), P6 = { uB: u(before.texture), uWood: u(wood), uLid: u(2), uRim: u(-1), uAsp: u(2), uTilt: u(0), uGlow: u(1) }, shut = new THREE.Scene();
  { const m = new THREE.ShaderMaterial({ uniforms: P6, transparent: true, depthTest: false, depthWrite: false, vertexShader: `varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }`, fragmentShader: `precision highp float; uniform sampler2D uB, uWood; uniform float uLid, uRim, uAsp, uTilt, uGlow; varying vec2 v; vec3 far(vec2 p){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) c += textureLod(uB, vec2(p.x + (float(i) - 1.5) * .05, p.y), 5.).rgb; return c * .25; }
      void main(){ float y = v.y - (v.x - .5) * uTilt, gap = max(0., uLid - uRim), open = smoothstep(0., .5, gap);
        if (y < uRim - .055) { float d = uRim - .055 - y; vec3 c = far(vec2(v.x, .5)) * exp(-d * 9.) * .10 * uGlow; gl_FragColor = vec4(sqrt(c), 0.); return; }
        if (y < uRim) { float d = uRim - y; vec3 a = texture2D(uWood, vec2(v.x * uAsp * 1.1, d * 2.2)).rgb, l = far(vec2(v.x, clamp(uRim + .08, 0., 1.))); vec3 c = a * a * l * (.10 + 1.5 * smoothstep(.055, .0, d)) * (.35 + .9 * open) + l * smoothstep(.006, .0, d) * .7; gl_FragColor = vec4(sqrt(c) * uGlow, 1.); return; }
        if (y < uLid) { vec3 c = texture2D(uB, v).rgb; float e = min(y - uRim, uLid - y); c *= mix(.75, 1., smoothstep(0., .06, e)); c = mix(c * 1.5 + .06, c, open); gl_FragColor = vec4(pow(c, vec3(.4545)) * uGlow, 1.); return; }
        float d = y - uLid; vec2 q = vec2((v.x - .5) * uAsp / (1. + d * 1.2) + .5, log(1. + d * 2.)); vec3 a = texture2D(uWood, q * vec2(.55, 1.6)).rgb, l = far(vec2(v.x, clamp(uLid - .08, 0., 1.))); float edge = smoothstep(.030, .024, d); vec3 c = a * (l * (.05 + .85 * edge + 1.1 * exp(-d * 5.) * (1. - edge) * .45) * (.30 + open) + .004) + l * smoothstep(.005, .0, d) * .6; c *= 1. - .85 * smoothstep(.024, .034, d) * smoothstep(.055, .034, d); gl_FragColor = vec4(sqrt(c) * uGlow, 1.); }` });
    m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; const q = new THREE.Mesh(quad, m); q.frustumCulled = false; shut.add(q); }
  // ---- it is darker where the words hang
  const P7 = { uBox: u(new THREE.Vector4()), uDark: u(0) };
  { const m = new THREE.ShaderMaterial({ uniforms: P7, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, vertexShader: `uniform vec4 uBox; varying vec2 v; void main(){ v = position.xy; gl_Position = projectionMatrix * vec4(uBox.xy + position.xy * uBox.zw, 0., 1.); }`, fragmentShader: `precision highp float; uniform float uDark; varying vec2 v; void main(){ vec2 q = max(abs(v) - .35, 0.) / .65; float a = 1. - smoothstep(0., 1., length(q)); gl_FragColor = vec4(.012, .008, .005, a * uDark); }` }); const q = new THREE.Mesh(quad, m); q.frustumCulled = false; q.renderOrder = 1; flat.add(q); }

  // ------------------------------------------------------------------ the timetable
  const { one, two, three, four: F4, five, six, hole: HO, seven, top } = T0;
  const CAM = [[0, -14, -60, 42, 11, -17, -4, 52], [36.5, -4, -53, 44, 8, -10, -4, 52], [38.5, 2, -44, 42, 0, 6, -4, 52], [41.8, 6, -42, 42, 0, 6, -4, 52], [44, 15, -34, 42, -6, 8, -4, 52], [81, 10, -28, 43, 0, 10, -4, 52], [85.4, -30, -10, 32, -12, 24, 0, 54], [97.8, -26, -5, 29, -10, 27, 0, 54], [100.8, 36, 33, 31, -5, 34, -2, 54], [138, 27, 32, 33, -10, 34, -2, 54],
    [144.4, -4, 26, 40, 0, 36, -2, 50], [159, -3, 27, 38, 0, 35.5, -2, 50], [164, -2, 26, 36, 0, 32.6, -2, 50], [176, 0, 28, 33.5, 0, 33.4, -2, 50], [178.8, -5, 34.5, 19.5, 2.5, 25, 1, 50], [184.2, -4, 34, 18.5, 2.5, 25, 1, 50], ...Array.from({ length: 14 }, (_, i) => { const q = i / 13; return [186.3 + q * 37.1, mix(-47, -6, q), mix(38.5, 41, q), mix(23, 24.5, q), mix(4, 46, q), mix(23.5, 24.5, q), 0, 52, 1]; }), [230, 0, 3, 46, 0, 59.5, -4, 58], [247, 0, 5, 45.5, 0, 61, -4, 58], [262, 0, 10, 43, 0, 65.5, -4, 58], [268, 0, 10.5, 43, 0, 66, -4, 58]];
  const TALL = CAM.map((c) => c.slice()); for (const c of TALL) if (c[0] > 186 && c[0] < 224) { const q = (c[0] - 186.3) / 37.1; c.splice(1, 6, mix(-40, -4, q), mix(46, 45, q), mix(25, 25, q), mix(50, 60, q), 27, 1.5); } else if (c[0] > 228) c[5] -= 7; else if (c[0] < 40) c[5] -= 14; else if (c[0] > 43 && c[0] < 82) c[5] -= 22;      // an upright window looks down the row to the end wall
  const LIGHTS = [  // [second, crack r g b, room r g b, keyhole]
    [0, .30, .36, .42, .020, .022, .028, 0.26], [2.3, .30, .36, .42, .020, .022, .028, 0.35], [4.2, .42, .48, .55, .022, .024, .03, 4.55], [41, .42, .48, .55, .022, .024, .03, 4.55], [43.5, .24, .30, .46, .016, .020, .034, 4.02], [81.5, .24, .30, .46, .016, .020, .034, 4.02], [84.6, .10, .13, .20, .012, .014, .022, 1.93], [98.2, .10, .13, .20, .012, .014, .022, 1.93],
    [99.6, .55, .36, .20, .034, .022, .014, 5.25], [140, .55, .36, .20, .034, .022, .014, 5.25], [144.5, .20, .26, .24, .016, .020, .019, 3.32], [175.5, .16, .22, .21, .014, .018, .018, 2.98], [177.6, .05, .06, .08, .010, .011, .015, 0.00], [184.3, .06, .07, .09, .012, .012, .016, 0.00], [185.7, .50, .38, .24, .035, .026, .018, 5.6], [203.9, .55, .42, .26, .035, .026, .018, 5.8], [205.2, .80, .60, .36, .042, .031, .02, 6.0], [213.4, .86, .64, .38, .042, .031, .02, 6.0], [214.8, 1.35, .98, .55, .052, .038, .024, 6.2], [222.5, 1.7, 1.2, .66, .055, .04, .025, 6.2], [228.5, .5, .36, .20, .05, .036, .022, 0]];
  const SHADE = [[0, .15], [98, .15], [101, .35], [140, .35], [146, .30], [177, .2], [184, .25], [187, .52], [224, .55], [228, .62], [267, .62]];
  const EYE = .36, TOP = .6, MOUTH = [[.283, .387], [.727, .370], [.623, .723], [.364, .657]];      // how fast the quiet films run; the four mouths in the photographs
  const STEP = (() => { const t = N.parts.boots.filter((n) => n[3] >= .4).map((n) => n[0]).filter((a, i, L) => !(L[i + 1] - a < .5)); return { t, d: t.map((a, i) => Math.min((t[i + 1] ?? a + 1.3) - a, a > 142 && a < 163 ? 2.62 : 1.5)) }; })();      // the steps, and how long each heave takes
  const FLOORS = [[0, four, [1, 1, 1, 1], 1], [41.9, three4, [1, 1, 1, 1], 1.6], [84.0, night, [0, 0, 0, 0], 1.6], [98.5, five4, [.6, 1, 1, 0], .95], [142.2, six4, [1, 1, 0, 1], 1.15], [183.9, seven4, [1, 1, 1, 1], 1.3]];      // from when, which photograph, whose mouth is open in it, how much brighter
  const SIDE = { ready: 1, one: 1, two: -1, three: 1, four: -1, five: 1, six: -1, hole: 1, seven: 1, top: 0 }, CORNER = { ready: 1, one: 1, two: 1, three: -1, four: 1, five: -1, six: -1, hole: 1, seven: 1, top: 1 }, LEAN = { ready: 0, one: 1, two: .2, three: 1, four: .3, five: 1, six: .9, hole: .15, seven: 1.1, top: 0 };
  const lean = N.sections.map(([t, n]) => [t, SIDE[n] * LEAN[n] * .052]).flatMap(([t, v], i, L) => i ? [[t - .9, L[i - 1][1]], [t + .9, v]] : [[t, v]]);
  const hits = (p) => ({ t: N.parts[p].map((n) => n[0]), v: N.parts[p].map((n) => n[3]) }), BO = hits('boots'), TH = hits('boots/thud'), KN = hits('piano_corner'), RA = hits('ring_on_rail'), S3 = hits('steps/three'), S5 = hits('steps/five');
  const sum = (H, t, f, back = 1.6) => { let x = 0; for (let i = upTo(H.t, t) - 1; i >= 0 && t - H.t[i] < back; i--) x += H.v[i] * f(t - H.t[i]); return x; };
  const jolt = (a) => Math.exp(-a * 9) * Math.cos(a * 34), lift = (a) => (1 - Math.exp(-a * 9)) * Math.exp(-a * 2.1);
  // the piano's notes, sorted by key; the voices with the place they sing at
  const byKey = Array.from({ length: 88 }, () => ({ t: [], d: [], v: [] })); for (const [t, d, p, v] of N.parts.piano) { const k = byKey[p - LOW]; k.t.push(t); k.d.push(d); k.v.push(v); }
  const sung = ['voice_one', 'voice_three', 'voice_five', 'voice_six', 'voice_one_alone'], HEAR = [[0, 1], [-12, .75], [12, .35], [-19, .5], [-24, .4], [7, .15]];
  function play(t) {                                                                                     // what all 88 are doing at second t
    keys.fill(0); const shake = sum(BO, t, (a) => Math.exp(-a * 5)) * .035 + sum(TH, t, (a) => Math.exp(-a * 3)) * .10, free = t > HO && t < seven || t > top;
    for (let k = 0; k < 88; k++) { const q = byKey[k], j = k * 4; let r = shake * (k < 28 ? 1.6 : .6), h = 0, d = 0, g = 0;
      for (let i = upTo(q.t, t + .075) - 1, n = 0; i >= 0 && n < 3 && t - q.t[i] < 9; i--, n++) { const a = t - q.t[i], D = q.d[i], v = q.v[i]; if (a < 0) { h = Math.max(h, ease(1 + a / .075) ** 1.5); d = Math.max(d, ease(1 + a / .075)); continue; }
        const off = a - D; h = Math.max(h, a < .018 ? 1 : off < 0 ? mix(1, .5, ease((a - .018) / .06)) : .5 * (1 - ease(off / .14)) * (n ? 0 : 1)); if (off < 0) d = 1; else d = Math.max(d, 1 - ease(off / .12));
        const fade = Math.exp(-a / (.5 + 3.2 * (1 - k / 95))) * (off > 0 ? Math.exp(-off / (free || (t > F4 && t < five) ? 1.6 : .16)) : 1); r += v * v * fade * (k < 28 ? 1.5 : k < 52 ? .62 : .34); g = Math.max(g, v * Math.exp(-a / .5) * .8); }
      keys[j] = r; keys[j + 1] = h; keys[j + 2] = d; keys[j + 3] = g; }
    for (const p of sung) { const L = N.parts[p]; for (let i = N.count(p, t) - 1, n = 0; i >= 0 && n < 5; i--, n++) { const [t0, d, pitch, v] = L[i], a = t - t0, e = (1 - Math.exp(-Math.min(a, d) / .10)) * (a > d ? Math.exp(-(a - d) / .55) : 1); if (e < .02) continue;
        for (const [o, w] of HEAR) { const f = pitch + o - LOW, k = Math.round(f); if (k < 0 || k > 87) continue; const c = (f - k) * 100 / 15, x = v * e * w / (1 + c * c); keys[k * 4] += x * (k < 28 ? .55 : k < 52 ? .30 : .17); keys[k * 4 + 3] = Math.max(keys[k * 4 + 3], x * .25); } } }
    keyTex.needsUpdate = true;
  }

  // ------------------------------------------------------------------ where the words and the picture go in this window
  const L = { last: 0 };
  function layout(s) {
    const side = s.w / s.h > 1.32, m = side ? Math.max(24, s.w * .035) : Math.max(16, s.w * .04), st = side ? .5 : .14, link = s.w < 900 ? 68 : 92; L.side = side;
    const col = side ? { x: s.x + m, w: s.w * .575 - m } : { x: s.x + m, w: s.w - 2 * m }, mid = side ? s.y + s.h * .47 : s.y + s.h * .70;
    L.cx = side ? s.x + s.w * mix(.80, .815, L.last) : s.x + s.w * .5; L.cy = side ? s.y + s.h * .46 : s.y + s.h * .33; L.r = side ? Math.min(s.h * mix(.47, .45, L.last), s.w * mix(.205, .182, L.last)) : Math.min(s.w * .44, s.h * .29);
    const fit = (g, w, max) => Math.min(max, w / (need[g + (side ? '+' : '')] + (side ? 0 : .5))), set = (i, x, y, f, r = 0) => slot[i].set(x, y, f, r), top0 = s.y + link;
    const c = fit('C', col.w, s.h * .155), pitch = c * 1.16; for (let i = 0; i < 4; i++) set(C + i, col.x + i * st * c, mid + (i - 1.12) * pitch, c);
    const d = Math.min(fit('D', col.w, s.h * .115), s.h * (side ? .115 : .07)), dp = d * 1.72; for (let i = 0; i < 4; i++) { set(D2 + i, col.x + i * st * d, mid + (i - 1.42) * dp, d); set(D3 + i, col.x + (i * st + (side ? .9 : .5)) * d, mid + (i - 1.42) * dp + d * .74, d * .70); }
    L.box = [col.x + col.w * .46, mid + pitch * .42, col.w * .82, pitch * 3.9];
    const v = fit('V', col.w, s.h * .15); for (let i = 0; i < 2; i++) set(V + i, col.x + i * st * v, mid + (i - .35) * v * 1.14, v);
    const e = Math.min(v * .74, fit('E', col.w * .8, s.h * .11)); set(E, col.x + col.w * (side ? .42 : .22), mid + v * 1.14 * 1.65 + e * .35, e); const e2 = Math.min(e * 1.15, fit('E', col.w, s.h * .13)); set(E + 1, col.x + col.w * .46, mid + e2 * 1.1, e2); set(E + 2, col.x + (side ? col.w * .06 : 0), mid + e2 * .1, e2); set(E + 3, col.x + (side ? col.w * .16 : 0), mid + 2.88 * pitch + e2 * 1.02, e2 * .92);
    const w = Math.min(s.h * .085, col.w / (need.W ?? 9)); [[.02, .30], [.42, .20], [.10, .50], [.50, .34], [.04, .74], [.20, .54]].forEach(([x, y], i) => set(W + i, col.x + Math.min(col.w * x * (side ? 1 : .9), Math.max(0, col.w - (need[W + i] ?? 0) * w * 1.04)), (side ? s.y + s.h * y * .95 + link * .4 : mid + (y - .5) * s.h * .5), w, (i % 2 ? .03 : -.03)));
    const g = side ? s.h * .098 : s.w * .115, dx = side ? L.cx - L.r * .98 - col.x - g * 3.3 : s.w - 2 * m - g * .92 * (need.DO + .5), y1 = s.y + s.h * .93, y0 = side ? top0 + g * .7 : L.cy + L.r + g * .9; for (let i = 0; i < 10; i++) { const q = side ? Math.min(i, 8) / 8 : (i % 4) / 3; set(DO + i, col.x + dx * q, y1 - (y1 - y0) * q, g * .92); }      // upright there is only room for flights of four
    const two2 = s.w / s.h > 1.1, tw = two2 ? (s.w - 3 * m) / 2 : s.w - 2 * m, t = Math.min(tw / (need.T ?? 14), s.h * (two2 ? .076 : .055)); for (let i = 0; i < 4; i++) { set(TL + i, s.x + m, s.y + s.h * (two2 ? .672 : .55) + i * t * 1.22, t); set(TR + i, two2 ? s.x + 2 * m + tw : s.x + m, s.y + s.h * (two2 ? .672 : .55) + (i + (two2 ? 0 : 4)) * t * 1.22, t); } set(TR + 4, s.x + (two2 ? s.w / 2 - t * 5 : m), s.y + s.h * (two2 ? .568 : .495), t * 1.1); L.box.push(s.x + s.w / 2, s.y + s.h * (two2 ? .672 : .55) + t * (two2 ? 1.2 : 3.6), s.w * .66, t * (two2 ? 5.3 : 8.2));
  }

  const talk = [['1', 'voice_one'], ['3', 'voice_three'], ['5', 'voice_five'], ['6', 'voice_six']].map(([w, p]) => [...N.parts[p].map((n) => [n[0], n[1]]), ...N.lines.filter((l) => l.who === w && ['whispers', 'spoken'].includes(l.stem)).flatMap((l) => l.words.map(([a, b]) => [a, b - a]))].sort((a, b) => a[0] - b[0])), talkT = talk.map((l) => l.map((n) => n[0]));
  const open1 = (i, t) => { let o = 0; for (let k = upTo(talkT[i], t + .04) - 1, n = 0; k >= 0 && n < 2; k--, n++) { const [a, d] = talk[i][k], x = t + .04 - a, y = ease(x / .07) * (1 - .5 * ease(x / Math.max(.15, d))) * (x > d ? Math.exp(-(x - d) * 14) : 1); o = Math.max(o, y); } return o; };
  const v1 = new V3(), v2 = new V3(), v3 = new V3(), hashT = (n) => { const x = Math.sin(n * 91.7) * 4375.5; return x - Math.floor(x); };
  const handle = {
    draw(f) {
      const t = f.t, s = f.safe, inS = f.inside; L.last = ease((t - 184.5) / 1.5); layout(s); S.uT.value = t; L2.uK.value = size.k; play(t);
      // ---- how it is carried
      const kick = sum(BO, t, jolt) + sum(TH, t, jolt) * 1.6, knock = sum(KN, t, jolt), sec = N.section(t) ?? 'ready', way = SIDE[sec] || 1, beat = N.beat(t), walk = t > one && t < HO ? 1 : t > seven && t < top ? 1 : 0;
      const roll = keyed(lean, t)[0] + walk * Math.sin(beat * Math.PI) * .010 * (LEAN[sec] > .5 ? 1 : 0) + knock * .010 * way + (t < one ? ease((t - 2.5) / 1) * .02 : 0);
      const c = keyed(L.side ? CAM : TALL, t); cam.position.set(c[0] + f.pointer[0] * 2.4 + Math.sin(t * .31) * .35, c[1] - f.pointer[1] * 1.6 - kick * .75 + (t > seven && t < top ? sum(BO, t, lift) * .8 : 0) + Math.sin(t * .23) * .25, c[2] + knock * .25); v1.set(c[3], c[4] - kick * .3, c[5]);
      const asp = size.w / size.h; let fov = c[6]; fov = Math.max(fov, 2 * Math.atan(Math.tan(23 * Math.PI / 180) / Math.min(asp, 1.6)) * 180 / Math.PI * .92); cam.fov = fov; cam.aspect = asp; cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(v1);
      cam.setViewOffset(size.w, size.h, size.w / 2 - (s.x + s.w / 2), size.h / 2 - (s.y + s.h / 2), size.w, size.h); cam.updateMatrixWorld(); S.uPx.value = 2 * Math.tan(fov * Math.PI / 360) / (size.h * size.k);
      // ---- the light
      const l = keyed(LIGHTS, t), open = ease((t - 223.6) / 4.2), dusk = 1 - .62 * ease((t - 262.6) / 4.9), tk = t * 2.1, tv = mix(1, .62 + .62 * mix(hashT(Math.floor(tk)), hashT(Math.floor(tk) + 1), ease((tk % 1) * 3 - 2)), ease((t - three + .5) / 1) * (1 - ease((t - F4 + 1) / 1))); /* a television, at most two changes a second */ S.uCrack.value.set(l[0], l[1], l[2]).multiplyScalar(1 + Math.sin(open * Math.PI) * 1.5); S.uAmb.value.set(l[3], l[4], l[5]); S.uSky.value.set(1.0, .62, .32).multiplyScalar(open * .62 * dusk); lidU.uGap.value = open; const e = f.enter; S.uExpo.value = 1.55 * (e < 1 ? mix(.10, 1, ease((e - .42) / .55)) : 1);
      const kL = sum(KN, t, (a) => Math.exp(-a * 7.5)), rail = sum(RA, t, (a) => Math.exp(-a * 16)); const cs = CORNER[sec] > 0, sd = cs ? S.uSideR : S.uSideL, so = cs ? S.uSideL : S.uSideR; sd.value.set(1.0, .80, .54).multiplyScalar(kL * 3.4); so.value.set(.8, .85, 1.0).multiplyScalar(rail * .55);
      // the keyhole is behind us, a little above; its picture lands where this window has room for it
      const ndc = (x, y) => { v2.set(x / size.w * 2 - 1, 1 - y / size.h * 2, .5).unproject(cam).sub(cam.position).normalize(); const k = (-5 - cam.position.z) / v2.z; return v3.copy(cam.position).addScaledVector(v2, k > 0 && k < 260 ? k : 120); };
      const sway = (t > one ? Math.sin(beat * Math.PI) * .012 : 0) * s.h, tc = ndc(L.cx + sway * way, L.cy + kick * s.h * .012).clone(), tr = [[L.r, 0], [-L.r, 0], [0, L.r], [0, -L.r]].map(([x, y]) => ndc(L.cx + x, L.cy + y).clone()); S.uO.value.copy(cam.position).add(v2.set(-6 * way, 9, 7)); S.uA.value.copy(tc).sub(S.uO.value); const dist = S.uA.value.length(); S.uA.value.divideScalar(dist);
      S.uR.value.crossVectors(S.uA.value, v2.set(Math.sin(roll * 1.8), Math.cos(roll * 1.8), 0)).normalize(); S.uU.value.crossVectors(S.uR.value, S.uA.value); S.uS.value = tr.reduce((a, p) => { v2.copy(p).sub(S.uO.value); const d = v2.dot(S.uA.value); return a + Math.sqrt(Math.max(0, v2.lengthSq() - d * d)) / d; }, 0) / 4; S.uPI.value = l[6] * tv * (1 - open) * (L.side ? 1 : .85);
      // ---- what it sees
      const sing = (p) => { const n = N.last(p, t); return n ? Math.exp(-Math.max(0, n.age - n.d) * 6) * Math.min(1, n.age * 12) * n.v : 0; }; P4.uLean.value.set(sing('voice_one'), sing('voice_three'), sing('voice_five'), sing('voice_six')); P4.uOpen.value.set(open1(0, t), open1(1, t), open1(2, t), open1(3, t)); P4.uStep.value.set(Math.sin(beat * Math.PI) * .006, -sum(BO, t, lift) * .02 + kick * .006, sum(BO, t, lift) * .018);
      { let i = 0; while (i < FLOORS.length - 1 && FLOORS[i + 1][0] <= t) i++; P4.uA.value = FLOORS[Math.max(0, i - 1)][1]; P4.uB.value = FLOORS[i][1]; const x = P4.uMix.value = i ? ease((t - FLOORS[i][0]) / .9) : 1; P4.uCan.value.set(...FLOORS[x > .5 ? i : Math.max(0, i - 1)][2]); P4.uGain.value = mix(FLOORS[Math.max(0, i - 1)][3], FLOORS[i][3], x); }
      const run = (film, sec, rate, on, U, go = true) => { U.value = on && film.here ? film.texture : four; if (on) film.follow(sec, f.playing && go, f.rate * rate); else if (!film.el.paused) film.el.pause(); return on && film.here ? 1 : 0; };      // [film, its second now, how fast, is it seen]
      { const k = upTo(STEP.t, t) - 1, x = k < 0 ? 0 : Math.min(1, (t - STEP.t[k]) / STEP.d[k]), n = ((Math.max(0, k) % 2) * 42 + 42 * x + 1) % 84, up7 = t > 179, H = up7 ? HEAVE7 : HEAVE, on = t < 85.5 || (t > 98 && t < 163.4) || (t > 183 && t < 228.6), go = k >= 0 && x < 1, w = on ? Math.max(1 - ease((t - 84) / .9), ease((t - 98.5) / .9)) : 0;      // one heave of the film for every step of the boots
        P4.uBase.value = up7 ? seven4 : four; run(up7 ? climbF : climb7F, 0, 1, false, P4.uF); P4.uFa.value.x = run(up7 ? climb7F : climbF, n / 24, go ? 42 / 24 / STEP.d[k] : 1, on, P4.uF, go) * w; const a = H[Math.floor(n) % 84], b = H[(Math.floor(n) + 1) % 84], h = n % 1, film = P4.uFa.value.x > .5, can = P4.uCan.value.toArray();
        for (let p = 0; p < 4; p++) { if (film) { P4.uM.value[p].set(mix(a[p * 3], b[p * 3], h), mix(a[p * 3 + 1], b[p * 3 + 1], h)); can[p] = mix(a[p * 3 + 2], b[p * 3 + 2], h); } else P4.uM.value[p].set(...MOUTH[p]); } P4.uCan.value.fromArray(can); }
      P4.uFa.value.y = run(eyeF, (t - 162.7) * EYE, EYE, t > 162 && t < 177.5, P4.uFE) * ease((t - 163.4) / 1);
      const quiet = (from, a) => { const x = from + (t - a) * 24 * TOP; return (x < 78 ? Math.max(0, x) : 42 + (x - 42) % 36) / 24; };      // they close their mouths and listen: pictures 42 to 77 go round
      P5.uFa.value.set(run(top4F, quiet(0, 228.4), TOP, t > 224 && t < 248.4, P5.uF4) * ease((t - 228) / 1.2), run(top5F, quiet(24, 246.6), TOP, t > 246.4, P5.uF5) * ease((t - 246.8) / 1.2), ease((t - 259.3) / 1.1));
      const blink = (a) => { const x = (t - a) / .30; return x > 0 && x < 1 ? Math.sin(x * Math.PI) ** .7 : 0; }; P4.uEye.value.set(ease((t - 162.7) / 1.1) * (1 - ease((t - 175.9) / 1.0)), ease((t - 174.35) / .35) * .13 + ease((t - 175.3) / .8) * .5 + .012 * Math.sin(t * .9) * ease((t - 164) / 2), Math.max(blink(166.3), blink(168.95), blink(171.5), blink(174.2)));
      P4.uTint.value.set(...(t > three - .5 && t < F4 ? [.72, .86, 1.3] : t < five ? [.95, 1, 1] : t < six ? [1.15, .92, .74] : t < seven ? [.88, 1, .92] : [1.15, 1, .78])); P4.uFinger.value = t > 90.6 && t < 98 ? ease((t - 91.2) / .5) * (1 - ease((t - 97.3) / .4)) : 0; P4.uBeat.value = Math.exp(-((t * 1.35) % 1) * 5) + .6 * Math.exp(-((t * 1.35 + .72) % 1) * 6);
      P5.uOpen.value = open * dusk; { const up = ease((t - 243.0) / 3.4); P5.uFive.value.set((1 - up) * 235, (1 - up) * -.16, t > 242 ? 1 : 0); } P5.uSteam.value = .55 + .9 * N.level('kitchen', t); P5.uSing.value = sing('voice_one_alone');
      S.uShine.value = 1 + .9 * ease((t - 184.5) / 2) * (1 - open * .5);
      S.uShk.value = sum(BO, t, lift, 2.4) + sum(TH, t, lift, 2.4) * 1.5; S.uFall.value = t > 94 && t < 99 ? ease((t - 94) / 3) * .5 : 0;
      // ---- the words shake with everything else
      L2.uJolt.value.set(knock * way * s.h * .004, kick * s.h * .010, roll * -.55); L2.uWord.value.setScalar((t > F4 && t < five - .4 ? .8 : 1) * (e < 1 ? ease((e - .40) / .28) : 1) * (t < 262.5 ? 1 : 1 + .30 * ease((t - 262.5) / .08) + .75 * Math.exp(-(t - 262.5) * .9)));      // the piano's last chord lights every word it has kept
      const end = ease((t - 225.4) / 2.4), b = L.box; P7.uBox.value.set(mix(b[0], b[4], end), mix(b[1], b[5], end), mix(b[2], b[6], end), mix(b[3], b[7], end)); P7.uDark.value = keyed(SHADE, t)[0] * (L.side ? 1 : 1.35);
      renderer.setRenderTarget(show); renderer.render(stage, eye2); renderer.setRenderTarget(null); renderer.autoClear = true; renderer.setClearColor(0x000000, 1); renderer.render(world, cam); eye2.left = 0; eye2.right = size.w; eye2.top = 0; eye2.bottom = size.h; eye2.updateProjectionMatrix(); renderer.autoClear = false; renderer.render(flat, eye2);
      if (e < 1) { const sink = ease((e - .62) / .38); P6.uAsp.value = asp; P6.uRim.value = mix(-.06, .40, ease(e / .60)) + sink * .85; P6.uLid.value = Math.max(P6.uRim.value + .007 + .010 * (1 - sink), mix(1.08, .40, ease((e + .06) / .68)) + sink * .85); P6.uTilt.value = roll * asp * .8 * ease(e / .5); P6.uGlow.value = 1; renderer.render(shut, eye2); }
      renderer.autoClear = true;
    },
    size() {}, end() { show.dispose(); keyTex.dispose(); atlasTex.dispose(); },
  };
  layout(safe); await kit.warm(renderer, stage, eye2, show); await kit.warm(renderer, world, cam); await kit.warm(renderer, flat, eye2); await kit.warm(renderer, shut, eye2); return handle;
}
