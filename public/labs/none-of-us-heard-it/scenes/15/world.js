// The street sewn from coats: everything that stands in it, as shaders. Metres; it runs along -z, the houses stand on the left. House n is at z = -P * n
export const P = 4, HX = -4.3, KX = -2.7, KY = .95, ZIPX = 1.6;                       // house fronts, kerb, height of the pavement, the zip in the middle of the road
const WAVE = /* glsl */`
uniform float uDir;
uniform vec3 uKick[3];                                                                 // age, strength, where along the street it starts
float wave(float z) { float y = 0.; for (int i = 0; i < 3; i++) { float a = uKick[i].x, d = abs(z - uKick[i].z), q = (d - 26. * a) / 2.6; y += uKick[i].y * .34 * exp(-q * q) * exp(-a * 1.5); } return y; }`;
const LIGHT = /* glsl */`
uniform vec3 uFog; uniform float uFogD, uNight, uGoal;
vec3 lin(vec3 c) { return c * (c * (c * .305306 + .682171) + .012523); }
vec3 out3(vec3 c) { c = max(c, 0.); c = c / (1. + max(c.r, max(c.g, c.b)) * .28); return pow(c, vec3(.4545)); }
float fog(float d) { return exp(-d * d / (uFogD * uFogD)); }
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }`;

export function makeWorld(THREE, tex, U) {
  const scene = new THREE.Scene(), add = (g, m, order) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; scene.add(o); return o; };
  const mat = (vs, fs, more = {}) => new THREE.ShaderMaterial({ uniforms: { ...U, ...(more.uniforms ?? {}) }, vertexShader: WAVE + vs, fragmentShader: LIGHT + fs, transparent: more.transparent ?? true, depthWrite: more.depthWrite ?? true, depthTest: more.depthTest ?? true, side: THREE.DoubleSide, blending: more.blending ?? THREE.NormalBlending });
  const inst = (base, names, max) => { const g = new THREE.InstancedBufferGeometry(); g.index = base.index; for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); const a = {}; for (const [n, s] of Object.entries(names)) { a[n] = new THREE.InstancedBufferAttribute(new Float32Array(max * s), s); a[n].setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a[n]); } g.instanceCount = 0; return { g, a, fill(n) { g.instanceCount = n; for (const k in a) a[k].needsUpdate = true; } }; };
  const grid = (us, vs, extra) => { const p = [], e = [], ix = []; us.forEach((row, s) => { const o = p.length / 3; for (const v of vs) for (const u of row) { p.push(u, v, 0); e.push(extra ? extra(s) : 0); } const w = row.length; for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < w - 1; i++) { const a = o + j * w + i; ix.push(a, a + 1, a + w, a + w, a + 1, a + w + 1); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('side', new THREE.Float32BufferAttribute(e, 1)); g.setIndex(ix); return g; };
  const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

  // ---- the fronts: a coat in two halves that open like a door; the same grid carries the brick house ----
  const half = [0, .05, .1, .15, .2, .25, .29, .34, .4, .46, .5], front = grid([half.map((x) => -x).reverse(), half], steps(0, 1, 14), (s) => s ? 1 : -1);
  const FRONT_V = /* glsl */`
attribute float side; attribute vec4 iA, iB, iC, iD;                                     // z, stands, opens, is real | cell, sheet, width, height | light, watched, tint, wet | hem, mirror, throb, dark
uniform float uSeed; varying vec2 vUv; varying vec4 vC; varying vec3 vN, vW; varying vec4 vI; varying float vBack, vD;
void main() {
  float u = position.x, v = position.y, W = iB.z, H = iB.w, st = iA.y, op = iA.z, real = iA.w, d = abs(u), hinge = .27;
  float a = op * smoothstep(.86, .6, v) * (1. - .25 * v), th = a * 1.9, uu = u, out_ = 0.;
  if (d < hinge && side * u >= 0.) { uu = side * (hinge - (hinge - d) * cos(th)); out_ = (hinge - d) * W * sin(th); }
  float soft = 1. - real, bulge = (cos(3.14159 * u) * .34 - pow(d * 2., 4.) * .5) * soft; bulge += iD.z * .3 * exp(-pow((u) / .22, 2.) - pow((v - .42) / .2, 2.));
  float hem = (1. - v) * (1. - v) * iD.x * soft * (sin(u * 7. + position.y * 3.) * .5 + 1.);
  float up = v * H, fall = (1. - st) * 1.5708, x = ${HX.toFixed(2)} + out_ + bulge * mix(.25, 1., st) + hem, y = ${KY.toFixed(2)} + up * cos(fall) + .05; x -= up * sin(fall);
  y += wave(iA.x) * (.5 + .5 * soft); y += sin(st * 3.14159) * .0; if (iD.y < 0.) y = -y;
  vec4 w = vec4(x, y, iA.x - uu * W, 1.); vN = normalize(vec3(1., .12, sin(3.14159 * u) * .9 * soft + side * sin(th) * step(d, hinge)));
  vUv = vec2(u + .5, v); vC = iC; vI = vec4(iB.x, iB.y, real, iD.w); vBack = th; vW = w.xyz; vec4 q = viewMatrix * w; vD = length(q.xyz); gl_Position = projectionMatrix * q;
}`;
  const FRONT_F = /* glsl */`
uniform sampler2D tA, tB, tC, tD; uniform vec4 uWin[8], uWinB[8]; uniform vec2 uGain[8]; uniform float uFlash; varying vec2 vUv; varying vec4 vC; varying vec3 vN, vW; varying vec4 vI; varying float vBack, vD;
void main() {
  vec2 uv = vec2((vI.x + vUv.x) * .25, vUv.y); float real = vI.z; vec4 c;
  // the turn: a wet edge climbs up the front, the cloth above it, the brick below
  float edge = real * 1.25 - .12 + (noise(vec2(vUv.x * 9., vI.x * 7.)) - .5) * .09, below = real <= 0. ? 0. : real >= 1. ? 1. : smoothstep(edge + .004, edge - .004, vUv.y);
  vec4 cloth = vec4(0.), brick = vec4(0.);
  if (below < 1.) cloth = vI.y < .5 ? texture2D(tA, uv) : texture2D(tB, uv); if (below > 0.) brick = vI.y < .5 ? texture2D(tC, uv) : texture2D(tD, uv);
  c = mix(cloth, brick, below); if (c.a < .06) discard;
  int wc = int(vI.x + vI.y * 4. + .5); vec4 wi = below > .5 ? uWinB[wc] : uWin[wc]; vec2 q = vec2(abs(vUv.x - .5 - wi.x) - wi.y, vUv.y - wi.z); float win = step(abs(q.x), wi.w) * step(abs(q.y), wi.w * mix(.74, vI.y > .5 ? 1.22 : .95, below));
  int ci = int(vI.x + vI.y * 4. + .5); vec3 a = lin(c.rgb); float gl = dot(a, vec3(.35, .5, .25)); a = mix(mix(vec3(gl), a, uGain[ci].y) * uGain[ci].x, mix(mix(vec3(gl), a, vI.y > .5 ? .45 : .62) * vec3(.72, .66, .64) * (ci == 6 ? .42 : 1.), a, win), below); float lum = dot(a, vec3(.3, .5, .2)), amber = smoothstep(.10, .34, a.r - a.b) * win; vec3 n = normalize(vN); if (!gl_FrontFacing && vBack > .02) n.x = -n.x;
  vec3 dry = mix(vec3(lum), a, 1.) * mix(vec3(1.), vec3(.72 + vC.z * .5, .86, 1.1 - vC.z * .35), .55 * (1. - below)); dry = mix(dry, dry * .1, amber);
  float key = max(0., dot(n, normalize(vec3(.55, .25, -.62)))), sky = .5 + .5 * n.y; vec3 L = vec3(.20, .27, .42) * uNight * (.5 + sky) + vec3(.62, .60, .66) * key * uNight * 1.5 + vec3(1.35, 1.1, .82) * vC.y * (.35 + max(0., dot(n, normalize(vec3(.9, .25, .35)))));
  vec3 col = dry * L * 1.9; vec2 g = vec2(q.x / 1.2, q.y) * 5.5; col += dry * vec3(1.5, .72, .22) * vC.x * exp(-dot(g, g)) * 2.2;                      // its own window lights the cloth round it
  col += amber * lin(c.rgb) * vec3(1.2, .86, .5) * vC.x * 5.2 * (.55 + .45 * noise(vUv * 14. + vI.x));
  if (!gl_FrontFacing && vBack > .02) { float stripe = .75 + .25 * step(.5, fract(vUv.x * 46.)); col = vec3(.52, .23, .09) * stripe * (.25 + vC.x * 1.5 + vC.y) * (.4 + .6 * vUv.y); }
  col += below * lin(c.rgb) * vec3(1., .5, .18) * uFlash * .35; if (real > 0. && real < 1.) col += vec3(.7, .85, 1.) * smoothstep(.02, 0., abs(vUv.y - edge)) * .35;
  col *= 1. - vI.w; col = mix(uFog, col, fog(vD)); gl_FragColor = vec4(out3(col), c.a);
}`;
  const FA = { iA: 4, iB: 4, iC: 4, iD: 4 }, houses = inst(front, FA, 64), wet = inst(front, FA, 64), fm = mat(FRONT_V, FRONT_F, { uniforms: { tA: { value: tex.clothA }, tB: { value: tex.clothB }, tC: { value: tex.brickA }, tD: { value: tex.brickB } } });
  const housesM = add(houses.g, fm, 5), wetM = add(wet.g, fm, 0);

  // ---- what is behind an open coat: the lit lining ----
  const lining = inst(grid([steps(-.5, .5, 1)], [0, 1]), { iA: 4, iB: 4 }, 64);           // z, opens, light, width | height, stripe, -, -
  add(lining.g, mat(/* glsl */`attribute vec4 iA, iB; varying vec2 vUv; varying vec4 vA; varying float vS, vD;
void main() { vUv = position.xy + vec2(.5, 0.); vA = iA; vS = iB.y; vec4 w = vec4(${(HX - .22).toFixed(2)}, ${KY.toFixed(2)} + position.y * iB.x * .84 + wave(iA.x), iA.x - position.x * iA.w * .62, 1.); vec4 q = viewMatrix * w; vD = length(q.xyz); gl_Position = projectionMatrix * q; }`, /* glsl */`
varying vec2 vUv; varying vec4 vA; varying float vS, vD;
void main() { float s = .8 + .2 * step(.5, fract(vUv.x * 11.)), r = length((vUv - vec2(.5, .5)) * vec2(1.3, .9)); vec3 c = mix(vec3(1.5, .78, .28), vec3(.34, .09, .03), smoothstep(.0, .72, r)) * s * vA.z; c *= .8 + .2 * sin(vUv.y * 60. + sin(vUv.x * 22.) * 2.); gl_FragColor = vec4(out3(mix(uFog, c, fog(vD))), step(.01, vA.y)); }`), 4);

  // ---- the name tape inside every collar: the number ----
  const labels = inst(grid([steps(-.5, .5, 4)], [0, 1]), { iA: 4, iB: 4 }, 64);              // z, stands, number, light | jump, width, height of the house, real
  const labelM = add(labels.g, mat(/* glsl */`attribute vec4 iA, iB; varying vec2 vUv; varying vec4 vA; varying float vR, vD;
void main() { vUv = position.xy + vec2(.5, 0.); vA = iA; vR = iB.w; float W = 2.0 * iB.y, H = 1.06 * iB.y, f = (1. - iA.y) * 1.5708, up = iB.z * ${'.775'} + (position.y - .5) * H, o = .42 - position.x * position.x * .5;
  vec4 w = vec4(${HX.toFixed(2)} + o - up * sin(f), ${KY.toFixed(2)} + up * cos(f) + .08 + wave(iA.x) + iB.x, iA.x - position.x * W, 1.); vec4 q = viewMatrix * w; vD = length(q.xyz); gl_Position = projectionMatrix * q; }`, /* glsl */`
uniform sampler2D tNum; varying vec2 vUv; varying vec4 vA; varying float vR, vD;
void main() { float n = floor(vA.z + .5); vec2 e = min(vUv, 1. - vUv) * vec2(1.62, .86); float edge = min(e.x, e.y); if (edge < .012 * step(.5, fract(vUv.x * 40. + vUv.y * 24.))) discard;
  vec2 c = vec2(mod(n, 10.), floor(n / 10.)); vec4 m = texture2D(tNum, vec2((c.x + vUv.x) / 10., 1. - (c.y + 1. - vUv.y) / 10.));
  float weave = .86 + .14 * m.g, st = smoothstep(.05, .035, abs(edge - .07)) * step(.42, fract((vUv.x * 1.62 + vUv.y * .86) * 7.)) * .5; vec3 cloth = mix(vec3(.74, .72, .66), vec3(.62, .03, .035), m.r) * weave; cloth = mix(cloth, vec3(.35, .04, .05), st);
  vec3 plate = mix(vec3(.012, .018, .05), vec3(.85, .85, .8), m.r); vec3 col = mix(cloth, plate, step(.5, vR)) * (.075 * uNight + vA.w * 1.25); gl_FragColor = vec4(out3(mix(uFog, col, fog(vD))), 1.); }`, { uniforms: { tNum: { value: tex.numbers } } }), 6);

  // ---- somebody else's child: a small coat that waits, goes in and is buttoned up ----
  const kids = inst(grid([steps(-.5, .5, 4)], steps(0, 1, 3)), { iA: 4, iB: 4 }, 32);       // x, y, z, tall | which, light, lean, wide
  add(kids.g, mat(/* glsl */`attribute vec4 iA, iB; varying vec2 vUv; varying vec4 vB; varying float vD;
void main() { vUv = position.xy + vec2(.5, 0.); vB = iB; float h = position.y * iA.w; vec4 w = vec4(iA.x + cos(position.x * 3.14) * .18, iA.y + h + wave(iA.z), iA.z - position.x * iA.w * iB.w - h * iB.z, 1.); vec4 q = viewMatrix * w; vD = length(q.xyz); gl_Position = projectionMatrix * q; }`, /* glsl */`
uniform sampler2D tKids; varying vec2 vUv; varying vec4 vB; varying float vD;
void main() { vec4 c = texture2D(tKids, vec2((vB.x + vUv.x) * .25, vUv.y)); if (c.a < .1) discard; vec3 a = lin(c.rgb) * (vec3(.2, .25, .36) * uNight * 1.6 + vec3(1.5, 1.05, .66) * vB.y) * (.55 + .45 * vUv.y); gl_FragColor = vec4(out3(mix(uFog, a, fog(vD))), c.a); }`, { uniforms: { tKids: { value: tex.kids } } }), 7);

  // ---- light that falls out of open coats, lamps and their puddles: soft spots, added ----
  const glow = inst(grid([steps(-.5, .5, 1)], [0, 1]), { iA: 4, iB: 4, iC: 4 }, 96);          // x, y, z, lying (0) or facing the eye (1) | wide, tall, -, - | colour, strength
  add(glow.g, mat(/* glsl */`attribute vec4 iA, iB, iC; varying vec2 vUv; varying vec4 vC; varying float vD;
void main() { vUv = position.xy * 2. + vec2(0., -1.); vC = iC; vec3 c = iA.xyz + vec3(0., wave(iA.z) * .6, 0.); vec4 q; vec2 k = vec2(position.x * iB.x, (position.y - .5) * iB.y);
  if (iA.w < .5) q = viewMatrix * vec4(c + vec3(k.y, 0., -k.x), 1.); else { q = viewMatrix * vec4(c, 1.); q.xy += k; } vD = length(q.xyz); gl_Position = projectionMatrix * q; }`, /* glsl */`
varying vec2 vUv; varying vec4 vC; varying float vD; void main() { float r = dot(vUv, vUv), a = exp(-r * 4.2) - .015; if (a < 0.) discard; gl_FragColor = vec4(pow(vC.rgb * a * vC.a * sqrt(fog(vD)), vec3(.62)), 1.); }`, { blending: THREE.AdditiveBlending, depthWrite: false }), 9);

  // ---- the road: two pieces of coat wool and a zip; the runner's dents; wet asphalt later ----
  const prof = [[-60, KY], [-14, KY], [-9, KY], [HX - .1, KY], [-3.6, KY], [KX - .16, KY], [KX - .05, KY - .05], [KX, KY - .16], [KX, .02], [KX + .02, 0], [-1.2, 0], [0, 0], [1.2, 0], [2.4, 0], [4, 0], [6, 0], [9, 0], [16, 0], [60, 0]], rows = 150, gp = [], gi = [];
  for (let j = 0; j <= rows; j++) for (const [x, y] of prof) gp.push(x, y, j);
  for (let j = 0; j < rows; j++) for (let i = 0; i < prof.length - 1; i++) { const a = j * prof.length + i, b = a + prof.length; gi.push(a, a + 1, b, b, a + 1, b + 1); }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); gg.setIndex(gi);
  const ground = add(gg, mat(/* glsl */`uniform float uZ; varying vec3 vW; varying float vD, vTop;
void main() { float j = position.z, back = 12., z = uZ + uDir * (back - (j < 60. ? j * .5 : 30. + (j - 60.) * 1.4)); float w = wave(z); vec4 p = vec4(position.xy, z, 1.); p.y += w * (abs(position.x) > 20. ? .4 : 1.); vTop = position.y; vW = vec3(position.xy, z); vec4 q = viewMatrix * p; vD = length(q.xyz); gl_Position = projectionMatrix * q; }`, /* glsl */`
uniform sampler2D tWool; uniform vec4 uDent[14], uZip, uSpill[6]; uniform float uReal, uRain, uClock, uBrass, uZ, uDir; varying vec3 vW; varying float vD, vTop;
// uZip: where the slider is, how far the two halves stand apart, is it shown, how much light lies on it
float box(vec2 p, vec2 b, float r) { vec2 d = abs(p) - b + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
void main() {
  vec2 p = vW.xz; float zx = p.x - ${ZIPX.toFixed(2)}, s = sign(zx), gap = 0.;
  if (uZip.y > 0.) { float up = uZip.x - p.y; gap = uZip.y * smoothstep(0., 1., clamp(up / 5.2, 0., 1.)) * step(0., up) + max(0., up) * .02 * uZip.y; if (up > .25 && abs(zx) < gap) discard; }
  float m = zx - s * gap, onroad = step(vTop, .5); vec2 mu = vec2(${ZIPX.toFixed(2)} + m, p.y);
  float pave = step(${KY.toFixed(2)} - .3, vTop); vec3 w = lin(texture2D(tWool, mu * .23).rgb), base; float grain = texture2D(tWool, mu * 1.1).g;
  float wl = dot(w, vec3(.5, .8, .35)); base = mix(mix(vec3(wl), w, .42) * vec3(1.45, 1.35, 1.2), vec3(wl) * vec3(1.9, 1.8, 1.75), pave); base *= .35 + 3.2 * grain; base *= .75 + .5 * noise(mu * .33);
  vec3 n = vec3((grain - .1) * .5, 1., 0.); if (vTop > .03 && vTop < ${(KY - .12).toFixed(2)}) n = vec3(1., .1, 0.);
  // dents: a shoe that is not there presses the cloth down
  float press = 0.; vec2 g = vec2(0.);
  if (onroad > .5) for (int i = 0; i < 14; i++) { vec4 d = uDent[i]; if (d.z < .004) continue; vec2 q = p - d.xy; if (dot(q, q) > 3.) continue; vec2 a = (q - vec2(0., -.30)) / vec2(.33, .50), b = (q - vec2(0., .44)) / vec2(.27, .32); float sa = dot(a, a), sb = dot(b, b), ea = exp(-sa * sa), eb = exp(-sb * sb), wide = exp(-dot(q, q) * 1.6) * .6; press += d.z * (ea + eb + wide * .5); g += d.z * (4. * sa * ea * a + 4. * sb * eb * b + 3.2 * wide * q) * .62; }
  n = normalize(n + vec3(-g.x, 0., -g.y) * -.34 * (1. - uReal));
  float key = max(0., dot(n, normalize(vec3(.35, .42, -.80)))); vec3 L = vec3(.20, .27, .42) * uNight * 1.1 + vec3(.72, .70, .78) * uNight * key * 1.55; vec3 col = base * L * (1. - .66 * min(1., press) * (1. - uReal)) * 1.7; { float e = dot(g, vec2(-.25, .62)) * (1. - uReal); col = col * clamp(1. + e * .9, .10, 1.) + (base * 1.6 + vec3(.020, .022, .034)) * uNight * max(0., e) * 2.4; } col *= mix(1., .42 + .9 * exp(-pow((p.x - .4) / 5.5, 2.)), onroad * (1. - uReal));
  // the zip down the middle: two woven tapes, brass teeth from both sides that lie between each other
  float far = smoothstep(46., 16., vD), am = abs(m);
  if (onroad > .5 && uZip.z > 0. && am < .62) {
    float tape = smoothstep(.56, .54, am); vec3 band = vec3(.016, .018, .03) * (1. + .5 * sin(mu.y * 90.) * far) ; band += vec3(.35, .33, .3) * smoothstep(.012, .006, abs(am - .47)) * step(.35, fract(mu.y * 3.)) * .5;
    float side_ = step(0., m), pitch = .36, k = (p.y + side_ * pitch * .5) / pitch, f = (fract(k) - .5) * pitch, id = floor(k); vec2 t = vec2(m * (side_ * 2. - 1.) - .11, f); float d = min(box(t, vec2(.17, .075), .03), length(t + vec2(.13, 0.)) - .105);
    vec3 tn = normalize(vec3(t.x * 2.4 * s, .55, t.y * 9.)); float sp = pow(max(0., dot(tn, normalize(vec3(-.25, .8, -.55)))), 9.); vec3 brass = vec3(.62, .40, .14) * (.10 + .5 * key + .9 * sp) * (uNight * 1.5 + uZip.w * 1.6 + uBrass * 1.4 * step(.6, hash(vec2(id, side_ + floor(uClock * 10.)))));
    col = mix(col, band * (1. + uZip.w * 6.), tape * uZip.z * (1. - uReal)); col = mix(col, brass, smoothstep(.012, -.012, d) * uZip.z * (1. - uReal)); col *= mix(1., .55, smoothstep(.07, 0., d) * step(0., d) * (1. - uReal) * uZip.z);
    if (uZip.y > 0.) { vec2 q = vec2(zx, p.y - uZip.x); float sl = min(box(q - vec2(0., .1), vec2(.40, .46), .16), box(q - vec2(0., .95), vec2(.13, .62), .1)); float hole = box(q - vec2(0., 1.28), vec2(.055, .16), .05); vec3 sb = vec3(.70, .47, .19) * (.28 + 1.1 * smoothstep(-.32, .0, -abs(q.x + .12)) + .5 * smoothstep(.1, 0., abs(sl + .07))) * (uNight + uZip.w * 1.7); sb *= .75 + .25 * noise(q * 30.); col = mix(col, sb, smoothstep(.012, -.012, max(sl, -hole))); }
  } else if (uZip.y > 0. && uZip.x > -1e5) { vec2 q = vec2(zx, p.y - uZip.x); float sl = min(box(q - vec2(0., .1), vec2(.40, .46), .16), box(q - vec2(0., .95), vec2(.13, .62), .1)); if (sl < 0.) col = vec3(.4, .27, .1); }
  // the real road: wet, and what stands in it shines out of it (the mirrored houses lie under it)
  float alpha = 1.; vec3 wetc = vec3(0.);
  if (uReal > 0.) { float a1 = noise(p * 38.) * .6 + noise(p * 90.) * .4, pud = smoothstep(.42, .62, noise(p * .45) * .7 + noise(p * 1.7) * .3), line = step(abs(zx), .07) * step(.45, fract(p.y / 4.)); vec3 tar = vec3(.030, .031, .036) * (.35 + a1) + line * vec3(.16, .15, .13) * (.4 + .6 * a1); float real = clamp((uReal * 100. - 12. - (uZ - p.y) * uDir) / 7., 0., 1.);
    if (pave > .5) { vec2 fl = abs(fract(p * vec2(1.1, .8)) - .5); tar = vec3(.055, .053, .055) * (.6 + a1 * .7) * (1. - .6 * smoothstep(.47, .49, max(fl.x, fl.y))); } else if (vTop > .03) tar = vec3(.08) * (.5 + a1) * (1. - .7 * step(.96, fract(p.y * .9)));
    vec2 rp = p * 1.9, ri = floor(rp); float h = hash(ri), ph = fract(uClock * (1.1 + h * .5) + h * 9.), r = length(fract(rp) - .5 - (vec2(hash(ri + 3.), hash(ri + 7.)) - .5) * .4), ring = smoothstep(.035, 0., abs(r - ph * .42)) * (1. - ph) * uRain * step(vD, 26.);
    float splash = 0.; for (int i = 0; i < 14; i++) { vec4 d = uDent[i]; if (d.z < .004) continue; float rr = length(p - d.xy), ag = d.w; splash += smoothstep(.07, 0., abs(rr - ag * 1.8)) * exp(-ag * 3.6) * d.z * 2.2; }
    tar = tar * (uNight * 1.6 + .5 * key * uNight) + vec3(.35, .42, .55) * (ring * .10 + splash * .42) * uNight; col = mix(col, tar, real); alpha = mix(1., mix(.80, .52, pud), real * onroad); }
  for (int i = 0; i < 6; i++) { vec4 q = uSpill[i]; if (q.w > .003) { vec2 d = (p - q.xy) * vec2(1., .8); col += base * vec3(1.5, .82, .34) * q.w * exp(-dot(d, d) / q.z) * 3.; } }
  // the seam between road and kerb, sewn
  float seam = smoothstep(.05, .02, abs(p.x - ${(KX + .34).toFixed(2)})) * step(.4, fract(p.y * 1.25)) * onroad * (1. - uReal); col = mix(col, vec3(.30, .30, .33) * uNight * 1.4 + .02, seam * far);
  col = mix(uFog, col, fog(vD)); gl_FragColor = vec4(out3(col), alpha);
}`, { uniforms: { tWool: { value: tex.wool } } }), 2);

  // ---- her name tape: it runs along the kerb, and the words are woven into it while she sings them ----
  const tapeG = grid([steps(0, 1, 90)], [0, 1]), tape = add(tapeG, mat(/* glsl */`uniform float uZ; uniform vec4 uZip; varying vec2 vP; varying float vD; void main() { float s = position.x * position.x * 90. + position.x * 10., z = uZ + uDir * (9. - s); vP = vec2(-z, position.y); float up = max(0., uZip.x - z), gap = uZip.y * smoothstep(0., 1., clamp(up / 5.2, 0., 1.)) + up * .02 * uZip.y; vec4 q = viewMatrix * vec4(min(${(KX + .03).toFixed(2)}, ${(ZIPX - .5).toFixed(2)} - gap), .07 + position.y * .76 + wave(z), z, 1.); vD = length(q.xyz); gl_Position = projectionMatrix * q; }`, /* glsl */`
uniform float uTape, uTapeAt; varying vec2 vP; varying float vD; void main() { float e = min(vP.y, 1. - vP.y), th = .93 + .07 * sin(vP.x * 95.) * smoothstep(14., 5., vD), hem = smoothstep(.02, .012, abs(e - .07)) * step(.4, fract(vP.x * 3.)); vec3 c = vec3(.78, .76, .70) * th; c = mix(c, vec3(.5, .06, .06), hem * .8); float near = exp(-pow((vP.x - uTapeAt) / 4.5, 2.)); c *= .11 * uNight + uTape * .62 * near; gl_FragColor = vec4(out3(mix(uFog, c, fog(vD))), 1.); }`, {}), 3);
  const words = inst(grid([steps(0, 1, 8)], [0, 1]), { iA: 4, iB: 4, iC: 4 }, 40);            // s, wide, on, light | u, v, w, h in the atlas | faint, tall, y, x
  const wordsM = add(words.g, mat(/* glsl */`attribute vec4 iA, iB, iC; varying vec2 vUv, vA; varying vec4 vB, vI; varying float vD; void main() { vUv = position.xy; vB = iB; vI = iA; vA = iC.xy; float z = -(iA.x + position.x * iA.y); vec4 q = viewMatrix * vec4(${(KX + .05).toFixed(2)}, iC.z + position.y * iC.y + wave(z), z, 1.); vD = length(q.xyz); gl_Position = projectionMatrix * q; }`, /* glsl */`
uniform sampler2D tWords; varying vec2 vUv, vA; varying vec4 vB, vI; varying float vD; void main() { vec4 m = texture2D(tWords, vB.xy + vUv * vB.zw); float on = smoothstep(vUv.x - .02, vUv.x + .05, vI.z * 1.08); float a = max(m.r * on, m.b * vA.x * (1. - on)); if (a < .02) discard; vec3 c = mix(vec3(.30, .28, .27), vec3(.66, .022, .03), on) * (.8 + .3 * m.g) * (.10 + vI.w); gl_FragColor = vec4(out3(mix(uFog, c, fog(vD))), a); }`, { uniforms: { tWords: { value: tex.words } }, depthWrite: false }), 4);

  // ---- five strands overhead: one for each voice of the chords. Wool, later wire ----
  const strandG = inst(grid([steps(0, 1, 170)], [-1, 1]), { iA: 4, iB: 4 }, 5);                // x, height, swing, its speed | colour, light
  add(strandG.g, mat(/* glsl */`attribute vec4 iA, iB; uniform float uZ, uClock, uReal, uPx; varying vec2 vP; varying vec4 vB; varying float vD;
vec3 at(float z) { float near = exp(-abs(z - uZ) / 34.), sag = -.40 * mix(1., 1.6, uReal) * (.5 - .5 * cos(z * .5236)); return vec3(iA.x, iA.y + sag * near + iA.z * near * sin(uClock * 47.) * sin(z * iA.w) + wave(z) * .7 * near, z); }
void main() { float s = position.x, z = uZ + uDir * (6. - (s * s * 118. + s * 8.)); vec4 a = viewMatrix * vec4(at(z), 1.), b = viewMatrix * vec4(at(z - .3 * uDir), 1.); vec2 da = a.xy / -a.z, db = b.xy / -b.z, t = normalize(db - da + 1e-6), n = vec2(-t.y, t.x); float r = mix(.075, .03, uReal), px = uPx * -a.z * 1.3; vP = vec2(z, position.y); vB = iB; vB.a *= min(1., r / px + .25); a.xy += n * position.y * max(r, px); vD = length(a.xyz); gl_Position = a.z > -.3 ? vec4(2., 2., 2., 1.) : projectionMatrix * a; }`, /* glsl */`
uniform float uReal; varying vec2 vP; varying vec4 vB; varying float vD; void main() { float e = 1. - abs(vP.y), tw = .6 + .4 * sin((vP.x * 26. + vP.y * 2.2)) * smoothstep(20., 6., vD); vec3 c = mix(vB.rgb * tw * (.25 + .75 * e), vB.rgb * .8, uReal); float a = smoothstep(0., .45, e) * min(1., vB.a); gl_FragColor = vec4(out3(c * sqrt(fog(vD * .8))), a * smoothstep(105., 60., vD)); }`, { depthWrite: false }), 8);

  // ---- far away, always: the one lit window, where she sits. The teacher's words are a cross-stitch in it ----
  const goalG = grid([steps(-.5, .5, 1)], [0, 1]), goal = add(goalG, mat(/* glsl */`uniform vec4 uGoalAt; varying vec2 vUv; void main() { vUv = position.xy * vec2(1., 1.) + vec2(.5, 0.); vec4 q = viewMatrix * vec4(uGoalAt.xyz, 1.); q.xy += (position.xy - vec2(0., .42)) * uGoalAt.w * vec2(1.6, 1.); gl_Position = projectionMatrix * q; }`, /* glsl */`
uniform sampler2D tGoal; uniform vec4 uSay, uFeet; varying vec2 vUv; void main() { vec2 f = (vUv - vec2(.5, .42)); vec2 w = f / vec2(.42, .40) + .5; float in_ = step(0., w.x) * step(w.x, 1.) * step(0., w.y) * step(w.y, 1.);
  vec4 m = texture2D(tGoal, clamp(w, 0., 1.)); float row = w.y > .64 ? 0. : w.y > .40 ? 1. : 2., said = row < .5 ? uSay.x : row < 1.5 ? uSay.y : uSay.z, on = step(m.b, said * 1.02 + .0001);
  vec3 cloth = vec3(1.25, .80, .36) * (.62 + .38 * m.g) * (1.15 - .5 * length(w - vec2(.5, .62))); vec2 b = abs(fract(w * vec2(3., 2.)) - .5); float bar = max(smoothstep(.475, .485, b.x) , smoothstep(.465, .478, b.y)); cloth = mix(cloth, vec3(.30, .006, .012), smoothstep(.08, .55, m.r) * on);
  vec2 q = w; q.x += uFeet.x; float foot = 0.; for (int i = 0; i < 2; i++) { vec2 c = q - vec2(.875 + float(i) * .050, .125 + (i == 0 ? uFeet.y : uFeet.z)); c.x *= 1.68; foot = max(foot, smoothstep(.0, -.008, length(max(abs(c - vec2(.010, 0.)) - vec2(.018, .010), 0.)) - .020)); foot = max(foot, step(abs(c.x + .006), .015 + c.y * .012) * step(0., c.y) * step(c.y, .34)); } cloth = mix(cloth, vec3(.05, .02, .012), foot * uFeet.w);
  vec2 fr = abs(w - .5) - .5; float frame = step(max(fr.x, fr.y), .055); vec3 col = mix(vec3(.02, .022, .035) * frame * (.7 + .3 * sin(vUv.x * 900.)), cloth * uGoal, in_ * (1. - bar * .0)); float halo = exp(-dot(f / vec2(.42, .40), f / vec2(.42, .40)) * 3.2) * (1. - in_); float a = max(max(in_, frame), 0.); vec3 h = vec3(1., .5, .18) * halo * uGoal * .28 * smoothstep(.5, .3, max(abs(f.x), abs(f.y)));
  gl_FragColor = vec4(mix(pow(h, vec3(.6)), out3(col), a), a); if (a < .5) gl_FragColor.a = 0.; }`, { uniforms: { tGoal: { value: tex.goal } }, transparent: true, depthWrite: false }), 1);
  goal.material.blending = THREE.CustomBlending; goal.material.blendSrc = THREE.OneFactor; goal.material.blendDst = THREE.OneMinusSrcAlphaFactor;

  // ---- street lamps: only the real street has them ----
  const pp = [], pi = [], bar = (a, b, r, ax) => { const o = pp.length / 3; for (const [p, s] of [[a, -1], [a, 1], [b, -1], [b, 1]]) pp.push(p[0] + (ax === 0 ? s * r : 0), p[1] + (ax === 1 ? s * r : 0), p[2] + (ax === 2 ? s * r : 0)); pi.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); };
  bar([0, 0, 0], [0, 6.3, 0], .055, 0); bar([0, 0, 0], [0, 6.3, 0], .055, 2); bar([0, 0, 0], [0, 1.1, 0], .11, 2); bar([0, 6.25, 0], [1.5, 6.55, 0], .045, 1); bar([1.2, 6.47, 0], [1.95, 6.55, 0], .11, 1); bar([1.2, 6.5, 0], [1.95, 6.56, 0], .13, 2);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); pg.setIndex(pi); const posts = inst(pg, { iA: 4 }, 34);
  add(posts.g, mat(/* glsl */`attribute vec4 iA; varying float vD, vH, vL; void main() { vec4 w = vec4(iA.x + position.x, iA.y + position.y * iA.w, iA.z + position.z, 1.); vH = position.y; vL = position.x; vec4 q = viewMatrix * w; vD = length(q.xyz); gl_Position = projectionMatrix * q; }`, /* glsl */`varying float vD, vH, vL; void main() { vec3 c = mix(vec3(.012, .014, .017), vec3(.16, .08, .03), smoothstep(3.5, 6.4, vH) * .7); if (vL > 1.15 && vH < 6.52) c = vec3(3.2, 1.6, .5); gl_FragColor = vec4(out3(mix(uFog, c, fog(vD))), 1.); }`), 6);

  // ---- the sky: a cloth with holes in it; later low cloud with the town's light under it ----
  const sky = add(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { ...U }, depthTest: false, depthWrite: false, vertexShader: 'uniform mat4 uInvP, uCamW; varying vec3 vR; void main() { vec4 q = uInvP * vec4(position.xy, 1., 1.); vR = mat3(uCamW) * (q.xyz / q.w); gl_Position = vec4(position.xy, .9998, 1.); }', fragmentShader: LIGHT + /* glsl */`uniform float uReal, uClock; varying vec3 vR; void main() { vec3 r = normalize(vR); float up = max(0., r.y); vec3 c = mix(uFog * 1.5, uFog * .55, smoothstep(0., .35, up)); vec2 p = r.xz / (up + .12) * 9., i = floor(p), f = fract(p) - .5 - (vec2(hash(i + 5.), hash(i + 11.)) - .5) * .7; float s = step(.80, hash(i)) * smoothstep(.055, .0, length(f)) * smoothstep(.03, .14, up); c += vec3(.95, .72, .42) * s * (.10 + .55 * pow(hash(i + 2.), 5.)) * (.8 + .2 * sin(uClock * 2. + hash(i) * 40.)) * (1. - uReal); c *= .9 + .1 * noise(r.xy * 260.) ;
  vec3 cl = mix(vec3(.050, .026, .014), vec3(.0055, .0065, .010), smoothstep(.0, .42, up)) * (.55 + .9 * noise(r.xz / (up + .25) * 1.7 + uClock * .02)); c = mix(c, cl, uReal); gl_FragColor = vec4(out3(c * uNight), 1.); }` }), -3);

  // ---- rain, only once he is real ----
  const rainG = inst(grid([[-.5, .5]], [0, 1]), { iA: 4 }, 900); { const r = (() => { let a = 7; return () => (a = (a * 16807) % 2147483647) / 2147483647; })(); for (let i = 0; i < 900; i++) rainG.a.iA.setXYZW(i, r(), r(), r(), r()); rainG.a.iA.needsUpdate = true; rainG.g.instanceCount = 900; }
  const rain = add(rainG.g, mat(/* glsl */`attribute vec4 iA; uniform float uClock, uRain, uPx; uniform vec3 uEye; varying float vA; varying vec2 vUv; void main() { float sp = 9. + iA.w * 4.; vec3 b = vec3(18., 11., 30.); vec3 p = vec3(iA.x * b.x, iA.y * b.y - uClock * sp, iA.z * b.z); p = mod(p - uEye - vec3(.6, 0., 0.) * uClock + b * .5, b) - b * .5 + uEye; float len = .85; p.y += position.y * len; p.x += position.y * .05; vec4 q = viewMatrix * vec4(p, 1.); float d = -q.z; q.x += position.x * max(.014, uPx * d * 1.5); vUv = position.xy; vA = uRain * smoothstep(1.2, 3., d) * smoothstep(20., 8., d) * step(iA.w, uRain); gl_Position = projectionMatrix * q; }`, /* glsl */`
varying float vA; varying vec2 vUv; void main() { gl_FragColor = vec4(vec3(.62, .70, .85) * uNight * .9 + uGoal * vec3(.0), vA * .28 * smoothstep(0., .3, vUv.y) * smoothstep(1., .7, vUv.y)); }`, { depthWrite: false }), 10);
  return { scene, houses, wet, lining, labels, labelM, kids, glow, ground, tape, words, wordsM, strands: strandG, goal, rain, rainG, wetM, posts, sky };
}
