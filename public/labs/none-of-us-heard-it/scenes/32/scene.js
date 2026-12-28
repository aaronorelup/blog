// Song 32, Coffee for Two. A steamed window over the washing-up; what she sings is rubbed into the steam, and behind the letters she sits.
// Everything is worked out from f.t. Units: css pixels on the window, "pic" = the painting's own pixels (2048 wide), pane = 0..1 on the glass.
export const arrives = 'own';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const PW = 2048, PH = 1132, HZ = 300, LAMP = [1352, 150];                                 // the painting, and where its horizon lies
const BAR = 1.875, bar = (b) => .46875 + b * BAR, TWO = bar(67), SHUT = bar(91), LAST = bar(103);
// the eight tables in the drained pool, far to near: foot in the painting's pixels
const TABLES = Array.from({ length: 8 }, (_, k) => ({ x: 1392 - 161 * k, y: 575 + 32 * k }));
const tallAt = (y) => (y - HZ) * .52;
const POST = { 'her-front': .36, 'her-side': .27, 'her-back': .26 }, poseOf = (k) => (k < 3 ? 'her-back' : k < 6 ? 'her-side' : 'her-front');       // where the leg of her table stands in each picture of her                                  // how high somebody sitting there is

// ---- letters as one finger writes them: strokes in a box one high, y down ----
const arc = (cx, cy, rx, ry, a, b, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const w = (a + (b - a) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(w), cy + ry * Math.sin(w)]; });
const LETTERS = {
  A: [.62, [[0, 1], [.31, 0], [.62, 1]], [[.11, .66], [.52, .64]]], C: [.6, arc(.36, .5, .36, .5, -48, -312)], D: [.6, [[0, 0], [0, 1]], [[0, 0], ...arc(.12, .5, .46, .5, -90, 90), [0, 1]]],
  E: [.5, [[.5, 0], [0, .02], [0, 1], [.5, .98]], [[0, .5], [.4, .48]]], F: [.5, [[.5, 0], [0, .02], [0, 1]], [[0, .5], [.4, .48]]], H: [.56, [[0, 0], [0, 1]], [[.56, 0], [.56, 1]], [[0, .52], [.56, .48]]],
  I: [.08, [[.04, 0], [.04, 1]]], L: [.48, [[0, 0], [0, 1], [.48, .98]]], N: [.58, [[0, 1], [0, 0], [.58, 1], [.58, 0]]], O: [.76, arc(.38, .5, .38, .5, -100, 262, 26)],
  R: [.56, [[0, 1], [0, 0]], [[0, 0], ...arc(.2, .26, .32, .26, -90, 90, 12), [0, .54]], [[.18, .54], [.56, 1]]], S: [.52, [...arc(.27, .25, .25, .25, -35, -235, 12), ...arc(.25, .74, .27, .26, -55, 150, 14)]],
  T: [.6, [[0, 0], [.6, .02]], [[.3, 0], [.3, 1]]], W: [.84, [[0, 0], [.2, 1], [.42, .3], [.63, 1], [.84, 0]]], Y: [.6, [[0, 0], [.3, .5], [.6, 0]], [[.3, .5], [.28, 1]]] };
const GAP = .2, SPACE = .42;
const widthOf = (w) => [...w].reduce((s, c) => s + LETTERS[c][0] + GAP, -GAP);
const lengthOf = (p) => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };

const PANE_V = `uniform vec4 uPane; uniform vec2 uWin; uniform float uA, uD; varying vec2 v; varying vec2 s;
void main(){ v = position.xy; float d = (1. - v.x) * uPane.z; vec2 p = vec2(uPane.x + uPane.z - d * cos(uA), uPane.y + v.y * uPane.w); float w = 1. + d * sin(uA) / uD;
  vec2 c = vec2(uPane.x + uPane.z * .62, uPane.y + uPane.w * .42); p = c + (p - c) / w; s = p; vec2 n = p / uWin * 2. - 1.; gl_Position = vec4(n.x * w, -n.y * w, 0., w); }`;
const COMMON = `precision highp float; uniform sampler2D tWorld, tFull, tSteam, tMask, tGrain, tBefore, tBrush, tSoft, tSoftB; uniform vec4 uPane, uRect, uBox; uniform vec2 uWin; uniform float uT, uFog, uLamp, uKick, uHat, uSeed, uBM, uK, uWarm, uBlur, uEnter; uniform vec3 uTint; uniform vec2 uLp;
vec3 steam(vec3 blur, vec2 q, vec4 n){ vec2 l = (q - uLp) * vec2(1.5, 1.); float g = exp(-dot(l, l) * 2.6); vec3 base = mix(vec3(.50,.565,.60), vec3(.98,.82,.58), clamp(g * (.35 + .75 * uLamp), 0., 1.)) * (.80 + .28 * uLamp);
  vec3 c = mix(blur * 1.35 + .14, base * 1.06, .68 + .16 * (n.r - .5)); c += uTint * g * .5 * uLamp; c *= .96 + .07 * (n.b - .5) + .05 * smoothstep(.0, .9, q.y); return c; }`;
// the steam itself is all clouds and glow: drawn at half size, on the pane's own square (rgb = steam, a = how thick)
const STEAM_V = `uniform vec4 uPane; uniform float uA, uD; varying vec2 v; varying vec2 s;
void main(){ v = position.xy; float d = (1. - v.x) * uPane.z; vec2 p = vec2(uPane.x + uPane.z - d * cos(uA), uPane.y + v.y * uPane.w); float w = 1. + d * sin(uA) / uD;
  vec2 c = vec2(uPane.x + uPane.z * .62, uPane.y + uPane.w * .42); s = c + (p - c) / w; gl_Position = vec4(v.x * 2. - 1., 1. - v.y * 2., 0., 1.); }`;
const STEAM_F = COMMON + `varying vec2 v, s;
void main(){ vec2 px = v * uPane.zw, w = (s - uRect.xy) / uRect.zw; vec4 n = texture2D(tGrain, px / 330.); float n2 = texture2D(tGrain, (px / 236. + vec2(0., uT * .0015)) * .31).r;
  vec2 j = (n.ba - .5) * .012; vec3 blur = texture2D(tSoft, vec2(w.x + j.x, 1. - w.y + j.y)).rgb;
  if (uBM > 0.) { vec2 b = s / uWin; blur = mix(blur, texture2D(tSoftB, vec2(b.x + j.x, 1. - b.y + j.y)).rgb, uBM); }
  vec3 st = steam(blur, v, n);
  if (uKick > .01) { float ca = texture2D(tGrain, vec2(px.x / 760. + uT * .02, px.y / 420. - uT * .03) + (n2 - .5) * .12).b; st += vec3(.95,.72,.40) * uKick * (1. - smoothstep(0., .075, abs(ca - .5))) * smoothstep(.2, 1.05, v.y) * .24; }
  vec2 r = (v - uLp) * vec2(uPane.z / uPane.w, 1.); float rr = dot(r, r); st += (exp(-rr * 240.) + .35 * exp(-rr * 28.)) * vec3(1.,.74,.38) * (.20 + .50 * uLamp);
  gl_FragColor = vec4(st, clamp(uFog * (1.02 + .5 * (n2 - .5)), 0., 1.)); }`;
// the pane at full size: droplets, and what is rubbed in. Where nothing is rubbed in (mask a = 0) it is three pictures laid together
const PANE_F = COMMON + `varying vec2 v, s; uniform float uEdge;
void main(){
  vec2 px = v * uPane.zw, e = min(px, uPane.zw - px); float edge = min(e.x, e.y);
  if (edge < uEdge) { vec3 b = textureLod(tBrush, (e.x < e.y ? px.yx : px) / 700., 0.).rgb / vec3(.94, .93, .87); float k = edge / uEdge; float side = (px.x > uPane.z - uEdge || px.y > uPane.w - uEdge) ? 1. : -1.;
    vec3 c = mix(vec3(.42,.52,.47), vec3(.66,.73,.62), uLamp * .5 + .16 * side) * b * b; c *= .72 + .36 * smoothstep(0., .14, k) - .42 * smoothstep(.88, 1., k); gl_FragColor = vec4(c * uWarm, uK); return; }
  vec2 w = (s - uRect.xy) / uRect.zw, mv = vec2(v.x, 1. - v.y); vec4 n = texture2D(tGrain, px / 330.), m = textureLod(tMask, mv, 0.), S = textureLod(tSteam, mv, 0.);
  float fog = S.a, rim = 0.; vec2 gr = vec2(0.), bend = vec2(0.);
  if (m.a > 0.) { vec2 o = vec2(3.2) / uPane.zw; gr = vec2(textureLod(tMask, vec2(mv.x + o.x, mv.y), 0.).r, textureLod(tMask, vec2(mv.x, mv.y - o.y), 0.).r) - m.r;
    fog *= 1. - smoothstep(.30, .70, m.r + (n.g - .36) * .46 * smoothstep(.02, .2, m.r)); bend = gr * 16. / uRect.zw + (n.ga - .5) * m.g * 26. / uRect.zw; rim = smoothstep(.10, .40, m.r) * (1. - smoothstep(.55, .95, m.r)) * uFog; }
  vec2 sw = vec2(w.x + bend.x, 1. - w.y - bend.y); vec3 sharp = vec3(0.); if (fog < .996) sharp = w.x > uBox.x && w.y > uBox.y && w.x < uBox.z && w.y < uBox.w ? textureLod(tFull, sw, 0.).rgb : textureLod(tWorld, sw, 0.).rgb;
  sharp *= 1. - .36 * m.b * min(1., uFog * 1.3);
  vec3 st = S.rgb + smoothstep(.62, .95, n.g) * .07; if (uHat > .01) st += smoothstep(.80, .97, n.g) * step(.72, fract(n.r * 23.7 + n.b * 9.1 + uSeed)) * uHat * vec3(.52,.46,.34);
  vec3 col = mix(sharp, st, fog);
  if (m.a > 0.) { col = mix(col, col * .62, rim * .55); col += rim * clamp(gr.y * -3.4 + gr.x * -.6, 0., 1.) * (.35 + .9 * n.a) * vec3(.60,.58,.50); col += m.g * (vec3(.10,.12,.13) + .75 * clamp(gr.y * -2., 0., 1.)); }
  col *= mix(.80, 1., smoothstep(0., 34., edge - uEdge)); gl_FragColor = vec4(col, uK);
}`;
// everything a finger or a drop rubs off, as capsules: a0 = from, to (or middle, radius, seed); a1 = radius, how clean, kind, wet. Kinds: 0 a line, 1 a finger's line with soft edges, 2 a wiped hole, 3 the head of a drop
const RUB_V = `attribute vec4 a0, a1; uniform vec2 uWin; varying vec2 p; varying vec4 i0, i1;
void main(){ i0 = a0; i1 = a1; vec2 c, h, d = vec2(1., 0.);
  if (a1.z > 1.5 && a1.z < 2.5) { c = a0.xy; h = vec2(a0.z * 1.16 + 6.); }
  else { vec2 e = a0.zw - a0.xy; float l = length(e), R = a1.x * (a1.z > .5 && a1.z < 1.5 ? 1.62 : 1.) + 6.; if (l > 1e-4) d = e / l; c = (a0.xy + a0.zw) * .5; h = vec2(l * .5 + R, R); }
  vec2 q = position.xy * 2. - 1.; p = c + d * q.x * h.x + vec2(-d.y, d.x) * q.y * h.y; vec2 n = p / uWin * 2. - 1.; gl_Position = vec4(n.x, -n.y, 0., 1.); }`;
const RUB_F = `precision highp float; uniform float uPx; varying vec2 p; varying vec4 i0, i1; float cov(float d, float r){ return clamp((r - d) / uPx + .5, 0., 1.); }
void main(){ if (i1.z > 1.5 && i1.z < 2.5) { vec2 q = p - i0.xy; q.x /= 1.02; float w = atan(q.y, q.x), R = i0.z * (1. + .05 * sin(w * 3. + i0.w) + .035 * sin(w * 7. + i0.w * 2.1)), d = length(q); gl_FragColor = vec4(max(cov(d, R), .45 * cov(d, R + i0.z * .06)) * i1.y, 0., 0., 1.); return; }
  vec2 e = i0.zw - i0.xy, a = p - i0.xy; float d = length(a - e * clamp(dot(a, e) / max(dot(e, e), 1e-6), 0., 1.));
  if (i1.z > .5 && i1.z < 1.5) { float q = max(max(cov(d, i1.x), .5 * cov(d, i1.x * 1.3)), .24 * cov(d, i1.x * 1.62)) * i1.y; gl_FragColor = vec4(q, 0., q, 1.); return; }
  float q = cov(d, i1.x); gl_FragColor = vec4(q * i1.y, i1.z > 2.5 ? q * i1.w : 0., 0., 1.); }`;
// the pictures on this side of the glass
const NEAR_V = `attribute vec4 aC; uniform vec2 uWin; varying vec2 q, at; varying vec4 col; void main(){ q = uv; col = aC; at = position.xy; vec2 n = position.xy / uWin * 2. - 1.; gl_Position = vec4(n.x, -n.y, 0., 1.); }`;
const NEAR_F = `precision highp float; uniform sampler2D map; uniform vec4 uClip, uAt; uniform float uDark, uAll, uTop; varying vec2 q, at; varying vec4 col;
#ifndef SHARP
#define SHARP 0.
#endif
void main(){ float a = uAt.w * max(0., 1. - distance(at, uAt.xy) / uAt.z) * step(uTop, at.y);
#ifdef GLOW
  vec4 c = vec4(vec3(1., .667, .2745) * a, a);
#else
  vec4 c = texture2D(map, q, SHARP) * col; c.rgb += vec3(1., .667, .2745) * a * c.a;
#endif
#ifdef CLIP
  if (at.x < uClip.x || at.x > uClip.z || at.y > uClip.w) discard;
#endif
  c.rgb = mix(c.rgb, vec3(.0314,.0471,.102) * c.a, uDark); gl_FragColor = c * uAll; }`;
const FULL_V = `varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(v.x * 2. - 1., 1. - v.y * 2., 0., 1.); }`;
const VEIL_F = COMMON + `varying vec2 v; uniform float uVeil;
void main(){ vec2 px = v * uWin; vec4 n = texture2D(tGrain, px / 330.); float n2 = texture2D(tGrain, px / 1150.).r, n3 = texture2D(tGrain, px / 520. + .37).r;
  vec2 d = abs(v - .5) * 2.; float c = max(d.x * .92, d.y) * .75 + .55 * (n2 - .5) + .25 * (n3 - .5); float a = smoothstep(0., .42, uEnter * 1.75 - .78 + c);
  vec2 b = vec2(v.x, 1. - v.y), j = (n.ba - .5) * .012 * a; vec3 clear = texture2D(tBefore, b).rgb, blur = mix(clear, texture2D(tSoftB, b + j).rgb, smoothstep(0., .5, a)); vec3 st = steam(blur, v, n) + smoothstep(.62, .95, n.g) * .07;
  gl_FragColor = vec4(mix(clear, st, a), uVeil); }`;
const WORLD_F = `precision highp float; uniform sampler2D tA, tB; uniform float uLa, uT, uSea, uSw, uOpen, uNight; uniform vec3 uU; varying vec2 v;
void main(){ vec2 p = vec2(v.x, v.y) * vec2(${PW}., ${PH}.); float d = p.y - ${HZ}.; float b = exp(-d * d / 900.); p.y += uSea * b * 1.0;
  float sea = smoothstep(4., 14., p.y - ${HZ}.) * (1. - smoothstep(52., 66., p.y - ${HZ}.)); if (sea > 0.) { vec2 u0 = vec2(p.x / ${PW}., 1. - p.y / ${PH}.); vec3 q0 = uOpen > .5 ? textureLod(tB, u0, 0.).rgb : textureLod(tA, u0, 0.).rgb; sea *= smoothstep(.06, .16, q0.b - q0.r) * smoothstep(.02, .10, q0.b - q0.g); }  p.x += sea * sin(p.y * .9 - uT * 1.7) * 1.8;
  vec2 u = vec2(p.x / ${PW}., 1. - p.y / ${PH}.); vec3 c = vec3(0.); if (uOpen < 1.) c = texture2D(tA, u).rgb;
  if (uOpen > 0.) { vec3 o = texture2D(tB, u).rgb; float pool = smoothstep(.10, .22, o.g - o.r) * step(p.y, 1060.) * smoothstep(400., 430., p.y); vec2 rp = vec2(0.); if (pool > 0.) rp = vec2(sin(p.y * .16 + uT * 2.1) + sin(p.y * .07 - uT * 1.3 + p.x * .02), sin(p.x * .05 + uT * 1.7)) * pool * vec2(3.2, 1.6); o = texture2D(tB, u + rp / vec2(${PW}., ${PH}.)).rgb;
    if (pool > 0.) { float dd = (p.y - ${HZ}.) / 300., g2 = sin(p.x * .11 / dd + uT * 1.3 + sin(p.y * .21 / dd + uT) * 2.2); if (abs(g2) > .55) { g2 *= sin(p.y * .34 / dd - uT * 1.9 + sin(p.x * .045 / dd - uT * .6) * 2.4); o += pool * (.05 + .30 * uSw) * smoothstep(.55, 1., g2) * vec3(.75,.80,.55); } }
    c = uOpen < 1. ? mix(c, o, clamp(uOpen * 1.6 - .6 * abs(u.x - .62), 0., 1.)) : o; }
  if (sea * uSw > .004) { float blue = smoothstep(.10, .22, c.b - c.r) * smoothstep(.02, .10, c.b - c.g); float gl = blue > 0. ? sin(p.x * .16 + uT * 1.3 + sin(p.y * .7) * 3.) : 0.; if (abs(gl) > .3) { gl *= sin(p.x * .047 - uT * .8 + p.y * 1.7) * sin(p.y * 1.9 - uT * 1.4 + sin(p.x * .03) * 2.); float gx = (u.x - .6) * 1.9; c += sea * blue * uSw * smoothstep(.30, .85, gl) * vec3(.50,.48,.40) * exp(-gx * gx); } }
  vec2 lp = vec2(p.x, v.y * ${PH}.) - vec2(${LAMP[0]}., ${LAMP[1]}.); float lr = dot(lp, lp); c += vec3(1.,.66,.30) * uLa * (.9 * exp(-lr / 900.) + .42 * exp(-lr / 16000.) + .10 * exp(-lr / 200000.));
  c *= uNight; gl_FragColor = vec4(c, 1.); }`;

export default async function scene({ root, kit, size, safe, song, signal }) {
  const [N, J, X] = await Promise.all([kit.notes(), kit.json('notes.json'), kit.json('media/extra.json')]);
  const { THREE, renderer } = await kit.three(); renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const raw = (t) => { t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; };
  const tA = raw(await kit.texture('terrace.webp')), tB = raw(await kit.texture('terrace-open.webp')), brush = raw(await kit.texture('brush.webp')); tA.anisotropy = tB.anisotropy = brush.anisotropy = 1; brush.wrapS = brush.wrapT = THREE.MirroredRepeatWrapping;
  const things = await kit.sheet('things'); raw(things.texture);
  const FJ = await kit.json('media/front.json'), FP = await kit.picture('front.webp');
  const before = kit.before(), tBefore = before.texture; tBefore.colorSpace = THREE.NoColorSpace; tBefore.generateMipmaps = true; tBefore.minFilter = THREE.LinearMipmapLinearFilter; tBefore.needsUpdate = true;

  // ---- droplets and clouds of the steam: r slow clouds, g fine droplets, b middle, a other droplets ----
  const grain = (() => {
    const S = 512, R = kit.random(7), a = new Uint8Array(S * S * 4), f = [0, 1, 2, 3].map(() => new Float32Array(S * S));
    const cloud = (out, lo, hi, many) => {                                      // waves in all directions, so that no grid shows
      const n = 128, g = new Float32Array(n * n), W = Array.from({ length: many }, () => { let x, y, l; do { x = Math.round((R() * 2 - 1) * hi); y = Math.round((R() * 2 - 1) * hi); l = Math.hypot(x, y); } while (l < lo || l > hi); return [x, y, R() * 6.283, 1 / l ** .8]; });
      const norm = 1 / Math.sqrt(W.reduce((s, w) => s + w[3] * w[3] / 2, 0)); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let q = 0; for (const w of W) q += w[3] * Math.sin((w[0] * x + w[1] * y) / n * 6.28318 + w[2]); g[y * n + x] = clamp(.5 + .19 * q * norm); }
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X0 = x / 4, Y0 = y / 4, i = X0 | 0, j = Y0 | 0, G = (p, q) => g[(q & 127) * n + (p & 127)]; out[y * S + x] = mix(mix(G(i, j), G(i + 1, j), X0 - i), mix(G(i, j + 1), G(i + 1, j + 1), X0 - i), Y0 - j); }
    };
    cloud(f[0], 1, 7, 26); cloud(f[2], 3, 13, 40);
    const dots = (out, n, r0, r1) => { for (let k = 0; k < n; k++) { const cx = R() * S, cy = R() * S, r = r0 + (r1 - r0) * R() ** 3, h = .5 + .5 * R(); for (let y = -Math.ceil(r); y <= r; y++) for (let x = -Math.ceil(r); x <= r; x++) { const q = 1 - (x * x + y * y) / (r * r); if (q > 0) { const i = ((cy + y + S) & 511) * S + ((cx + x + S) & 511); out[i] = Math.max(out[i], h * Math.sqrt(q)); } } } };
    dots(f[1], 15000, 1.2, 4.2); dots(f[3], 9000, 1.4, 5.5);
    for (let i = 0; i < S * S; i++) for (let c = 0; c < 4; c++) a[i * 4 + c] = 255 * clamp(f[c][i]);
    const t = new THREE.DataTexture(a, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  })();

  // ---- outside ----
  const softs = [0, 1].map(() => [0, 1].map(() => new THREE.WebGLRenderTarget(240, 100, { depthBuffer: false }))), us = { tS: { value: null }, uD: { value: new THREE.Vector2() } };
  const quad = (n = 1) => { const g = new THREE.PlaneGeometry(1, 1, n, 1); g.translate(.5, .5, 0); return g; };
  const world = new THREE.Scene(), worldCam = new THREE.OrthographicCamera(0, PW, 0, -PH, -10, 10);
  const rt = new THREE.WebGLRenderTarget(64, 64, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false }), flat = () => new THREE.WebGLRenderTarget(8, 8, { depthBuffer: false }), full = flat(), steamT = new THREE.WebGLRenderTarget(8, 8, { depthBuffer: false, type: THREE.HalfFloatType }), rubT = flat(), tower = flat();      // rt: the view outside, small, for the steam and the letters; full: the same at full size, only where it is seen sharp
  const uw = { tA: { value: tA }, tB: { value: tB }, uT: { value: 0 }, uSea: { value: 0 }, uSw: { value: 0 }, uLa: { value: 0 }, uOpen: { value: 0 }, uNight: { value: 1 }, uU: { value: new THREE.Vector3() } };
  const back = new THREE.Mesh(quad(), new THREE.ShaderMaterial({ uniforms: uw, vertexShader: `varying vec2 v; void main(){ v = position.xy; gl_Position = projectionMatrix * viewMatrix * vec4(position.x * ${PW}., -position.y * ${PH}., 0., 1.); }`, fragmentShader: WORLD_F, depthTest: false, depthWrite: false, side: THREE.DoubleSide })); back.frustumCulled = false; world.add(back);
  const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.5, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const mat = (o) => new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, ...o });
  const blob = (x, y, w, h, col, op, add) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat({ map: soft, color: col, opacity: op, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.scale.set(w, h, 1); m.position.set(x, -y, 0); world.add(m); return m; };
  const stand = (name, x, y, tall) => { const m = things.plane(name, 1, mat({ map: things.texture })); m.position.set(x, -y, 0); m.scale.setScalar(tall / things.at(name).tall); world.add(m); return m; };
  let order = 1; const put = (m) => { m.renderOrder = order++; return m; };
  const seats = TABLES.map((p, k) => { const t = tallAt(p.y); put(blob(p.x, p.y, t * 1.5, t * .34, 0x0b2a35, .5)); const table = put(stand(k < 4 ? 'table-1' : 'table-0', p.x, p.y, t * .60)); const pose = poseOf(k); const her = put(stand(pose, p.x, p.y, t)); her.position.x += (.5 - POST[pose]) * her.scale.x * things.at(pose).wide; const wy = p.y - t * .46, mirror = put(blob(p.x, wy + t * .34, t * .34, t * .9, 0xffa040, 0, true)), under = put(blob(p.x + t * .03, wy - t * .02, t * .86, t * .20, 0x06302f, .55)), raft = put(stand('raft', p.x, wy, t * .162)), halo = put(blob(p.x, wy - t * .20, t * 1.1, t * .8, 0xff9a3c, 0, true)), flame = put(blob(p.x, wy - t * .235, t * .075, t * .17, 0xfff0b8, 0, true)); raft.material.color.setHex(0xdfe3cf); return { ...p, t, wy, table, her, under, raft, mirror, halo, flame }; });
  const gull = put(stand('gull', 900, 600, tallAt(600) * .36));

  // ---- the glass ----
  const quadS = (v, f, o) => { const S = new THREE.Scene(), m = new THREE.Mesh(quad(), new THREE.ShaderMaterial({ vertexShader: v, fragmentShader: f, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.NoBlending, ...o })); m.frustumCulled = false; S.add(m); return S; };
  const u = { tWorld: { value: rt.texture }, tFull: { value: full.texture }, tSteam: { value: steamT.texture }, uBox: { value: new THREE.Vector4() }, uHalf: { value: new THREE.Vector2() }, tMask: { value: rubT.texture }, tGrain: { value: grain }, tBefore: { value: tBefore }, tBrush: { value: brush }, uPane: { value: new THREE.Vector4() }, uRect: { value: new THREE.Vector4() }, uWin: { value: new THREE.Vector2() }, uA: { value: 0 }, uD: { value: 2600 }, uEdge: { value: 30 }, uTint: { value: new THREE.Color(0) }, uLp: { value: new THREE.Vector2(.7, .06) }, tSoft: { value: softs[0][1].texture }, tSoftB: { value: softs[1][1].texture } };
  for (const k of ['uT', 'uFog', 'uLamp', 'uKick', 'uHat', 'uSeed', 'uBM', 'uWarm', 'uBlur', 'uEnter', 'uVeil']) u[k] = { value: 0 }; u.uK = { value: 1 };
  const front = new THREE.Scene(), cam = new THREE.Camera(), sm = (v, f, o) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: v, fragmentShader: f, depthTest: false, depthWrite: false, side: THREE.DoubleSide, transparent: true, ...o });
  const show = new THREE.Mesh(quad(), sm(`uniform vec4 uRect; uniform vec2 uWin; varying vec2 v; void main(){ v = position.xy; vec2 n = (uRect.xy + v * uRect.zw) / uWin * 2. - 1.; gl_Position = vec4(n.x, -n.y, 0., 1.); }`, `precision highp float; uniform sampler2D tFull; varying vec2 v; void main(){ gl_FragColor = vec4(texture2D(tFull, vec2(v.x, 1. - v.y)).rgb, 1.); }`, { transparent: false }));
  const blurS = new THREE.Scene(), blurM = new THREE.Mesh(quad(), new THREE.ShaderMaterial({ uniforms: us, vertexShader: FULL_V, depthTest: false, depthWrite: false, side: THREE.DoubleSide, fragmentShader: `precision highp float; uniform sampler2D tS; uniform vec2 uD; varying vec2 v; void main(){ vec2 p = vec2(v.x, 1. - v.y); vec3 c = vec3(0.); float s = 0.; for (int i = -5; i <= 5; i++) { float x = float(i), w = exp(-x * x / 11.); c += w * texture2D(tS, p + uD * x).rgb; s += w; } gl_FragColor = vec4(c / s, 1.); }` })); blurM.frustumCulled = false; blurS.add(blurM);
  const soften = (tex, pair, r, aspect) => { us.tS.value = tex; us.uD.value.set(r / 5, 0); renderer.setRenderTarget(pair[0]); renderer.render(blurS, cam); us.tS.value = pair[0].texture; us.uD.value.set(0, r * aspect / 5); renderer.setRenderTarget(pair[1]); renderer.render(blurS, cam); };
  const pane = new THREE.Mesh(quad(), sm(PANE_V, PANE_F, { transparent: false })), steamS = quadS(STEAM_V, STEAM_F, { uniforms: u }), smallS = quadS(FULL_V, `precision highp float; uniform sampler2D tFull; uniform vec2 uHalf; varying vec2 v; void main(){ vec2 p = vec2(v.x, 1. - v.y); gl_FragColor = vec4((texture2D(tFull, p + uHalf).rgb + texture2D(tFull, p - uHalf).rgb + texture2D(tFull, p + uHalf * vec2(1., -1.)).rgb + texture2D(tFull, p - uHalf * vec2(1., -1.)).rgb) * .25, 1.); }`, { uniforms: u }), veil = new THREE.Mesh(quad(), sm(FULL_V, VEIL_F)); [show, pane].forEach((m, i) => { m.frustumCulled = false; m.renderOrder = i; front.add(m); }); veil.frustumCulled = false; const over = new THREE.Scene(); over.add(veil);
  // what is rubbed off the glass, one draw call: the cleanest stroke wins everywhere
  const SEG = 6000, s0 = new THREE.InstancedBufferAttribute(new Float32Array(SEG * 4), 4), s1 = new THREE.InstancedBufferAttribute(new Float32Array(SEG * 4), 4), rubG = new THREE.InstancedBufferGeometry(), ur = { uWin: { value: new THREE.Vector2() }, uPx: { value: 1 } }; let sn = 0;
  { const q = quad(); rubG.index = q.index; rubG.setAttribute('position', q.attributes.position); s0.setUsage(THREE.DynamicDrawUsage); s1.setUsage(THREE.DynamicDrawUsage); rubG.setAttribute('a0', s0); rubG.setAttribute('a1', s1); rubG.instanceCount = 1; }
  const rubS = new THREE.Scene(), rubM = new THREE.Mesh(rubG, new THREE.ShaderMaterial({ uniforms: ur, vertexShader: RUB_V, fragmentShader: RUB_F, depthTest: false, depthWrite: false, side: THREE.DoubleSide, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor })); rubM.frustumCulled = false; rubS.add(rubM);
  const seg = (ax, ay, bx, by, rad, v, kind, wet) => { if (v <= .004 || sn >= SEG) return; const i = sn++ * 4, A = s0.array, B = s1.array; A[i] = ax; A[i + 1] = ay; A[i + 2] = bx; A[i + 3] = by; B[i] = rad; B[i + 1] = v; B[i + 2] = kind; B[i + 3] = wet; };
  const segs = (p, rad, v, kind) => { for (let i = 0; i < p.length; i += 4) seg(p[i], p[i + 1], p[i + 2], p[i + 3], rad, v, kind, 0); };

  // ---- painted wood and wall for the frame, once ----
  const bp = await kit.picture('brush.webp'); let wood = {};
  function paintWood() {
    const mk = (w, h, tint, dark, k, turn) => { const q = document.createElement('canvas'); q.width = w; q.height = h; const g = q.getContext('2d'); if (turn) { g.translate(w, 0); g.rotate(Math.PI / 2); g.drawImage(bp.image, 0, 0, h, w * 2.2); g.setTransform(1, 0, 0, 1, 0, 0); } else for (let x = 0; x < w; x += 768 * k) g.drawImage(bp.image, x, 0, 768 * k, 450 * k); g.globalCompositeOperation = 'multiply'; g.fillStyle = tint; g.fillRect(0, 0, w, h); const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#fff'); r.addColorStop(1, dark); g.fillStyle = r; g.fillRect(0, 0, w, h); return q; };
    wood = { sill: mk(1536, 160, '#e6dcc4', '#b7a482', 1), side: mk(96, 768, '#b8b59c', '#8d8a74', 1, true), wall: mk(1024, 768, '#6b5a45', '#4a3b2b', 1.34) };
  }
  paintWood();

  // ---- where everything lies in a window ----
  let L = null, Lkey = '';
  function layout(s) {
    const key = [s.x, s.y, s.w, s.h, size.w, size.h].map((q) => Math.round(q)).join(); if (key === Lkey) return L; Lkey = key;
    const slim = s.w / s.h < 1.05, uu = slim ? s.w / 1180 : Math.min(s.h / 966, s.w / 1500), jamb = 30 * uu, top = 20 * uu, sill = 128 * uu, by = s.y + s.h;
    const win = { x: s.x + jamb, y: top, w: s.w - jamb * 2, h: by - sill - top }, k = Math.max(win.w / 2010, win.h / PH), vis = { w: win.w / k, h: win.h / k };
    const y0 = clamp(816 - vis.h, 0, PH - vis.h);
    const o = L = { s, slim, u: uu, jamb, top, sill, by, win, k, vis, y0, edge: 26 * uu };
    const fit = (q, w, h) => { w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); if (q.width !== w || q.height !== h) q.setSize(w, h); }, W1 = Math.min(2048, win.w * size.k), hw = win.h / win.w;
    fit(full, W1, W1 * hw); fit(rt, Math.min(1024, W1), Math.min(1024, W1) * hw); u.uHalf.value.set(.25 / rt.width, .25 / rt.height); fit(steamT, W1 / 2, W1 / 2 * hw); { const mw = Math.min(1280, W1); fit(rubT, mw, mw * hw); ur.uPx.value = win.w / rubT.width; ur.uWin.value.set(win.w, win.h); }
    const right = s.x + s.w, free = s.w - 1500 * uu; o.bx = right - 513 * uu - free * .36; o.mine = o.bx - 400 * uu - free * .22; o.hers = o.mine - 262 * uu - free * .12; o.px = right - jamb - 150 * uu;
    o.words = place(o); return o;
  }
  const seatOf = (t) => { let k = 0; X.ones.forEach((q, i) => { if (t >= q - .3) k = i; }); return t > SHUT ? 7 : k; };                      // which table she sits at
  const seatSoft = (t) => { let k = 0; X.ones.forEach((q, i) => { if (i) k += ss(q - .5, q - .02, t); }); return t > SHUT ? 7 : k; };
  const viewX = (o, t) => { const k = seatSoft(t), x = mix(TABLES[Math.floor(k)].x, TABLES[Math.min(7, Math.ceil(k))].x, k % 1); return clamp(x - (o.slim ? .60 - .26 * k / 7 : .76 - .56 * k / 7) * o.vis.w, Math.min(20, PW - o.vis.w), Math.max(PW - o.vis.w - 18, 0)); };
  const toWin = (o, t, x, y) => [(x - viewX(o, t)) * o.k, (y - o.y0) * o.k];                                                                  // pic -> css pixels inside the window

  // ---- the words: every line of the song gets its place on the glass ----
  function place(o) {
    const W = o.win.w, H = o.win.h, out = [], R = kit.random(32), TL = o.px - 142 * o.u - o.win.x, XL = o.slim ? W * .05 : Math.max(W * .05, .085 * size.w - o.win.x);        // TL: where the plates begin, XL: clear of the link top left
    const row = (words, h, x, y, more = {}) => { let q = x; for (const [a, b, w] of words) { const up = w.toUpperCase(); out.push({ up, x: q, y, h, a, b, seed: Math.floor(R() * 1e6), sx: 1, ...more, ...(more.hole && up === 'ONE' ? { hole: more.hole } : { hole: 0 }) }); q += (widthOf(up) + SPACE) * h * (more.sx ?? 1); } return q; };
    const span = (words, h) => words.reduce((s, w) => s + (widthOf(w[2].toUpperCase()) + SPACE) * h, -SPACE * h);
    const at = (k, t) => { const p = TABLES[k], T = tallAt(p.y), [x, y] = toWin(o, t, p.x + T * (.5 - POST[poseOf(k)]) * things.at(poseOf(k)).wide / things.at(poseOf(k)).tall * .85, p.y - T * .56); return { x, y, r: Math.max(T * .60 * o.k, .085 * H, 34 * o.u) }; };
    // a row with ONE on the table: what comes before ends left of the hole, what comes after starts right of it
    const around = (words, k, h, t, hold, fade) => { const i = words.findIndex((w) => w[2] === 'one'), p = at(k, t), tail = [words[i]], pre = words.slice(0, i), post = words.slice(i + 1), more = { hold, fade };
      const ow = .38 * h, x1 = p.x - ow, y = p.y - h / 2, L0 = W * .035, R0 = t > 12 ? Math.min(W * .965, TL) : W * .965; row(tail, h, x1, y, { ...more, hole: p.r });
      if (o.slim) { if (pre.length) row(pre, h, clamp(p.x - span(pre, h) * .5, W * .06, W * .94 - span(pre, h)), y - h * 1.5 - p.r * .3, more); if (post.length) row(post, h * .8, clamp(p.x - span(post, h * .8) * .3, W * .06, W * .94 - span(post, h * .8)), y + h * 1.35 + p.r * .35, more); return; }
      const xe = p.x - p.r - .28 * h; if (xe - span(pre, h) > L0) row(pre, h, xe - span(pre, h), y, more); else { const up = pre.slice(0, 1), lo = pre.slice(1); if (lo.length && xe - span(lo, h) > L0) { row(lo, h, xe - span(lo, h), y, more); row(up, h, Math.max(L0, xe - span(up, h)), y - 1.34 * h, more); } else if (pre.length) row(pre, h, Math.max(L0, p.x - span(pre, h) * .6), y - 1.2 * h - p.r * .6, more); }
      if (post.length) { const xs = Math.max(x1 + (widthOf('ONE') + SPACE) * h, p.x + p.r + .2 * h); if (xs + span(post, h) < R0) row(post, h, xs, y, more); else row(post, h, Math.min(TL - span(post, h), p.x + p.r * .7), y + 1.36 * h, more); } };
    const mid = (words, h, y, more) => { const g = Math.min(h, W * .84 / (span(words, 1))); row(words, g, (W - span(words, g)) / 2, y, more); };
    const h1 = o.slim ? W * .110 : Math.min(.17 * H, .058 * W); let live = 0, cell = 0, hook = 0, coff = 0, stay = 0;
    for (const l of J.lines) {
      const w = l.words, t = w[0][0], text = l.text.toLowerCase(), has = (q) => w.some((z) => z[2] === q);
      if (has('while')) { const hf = Math.min(.18 * H, (TL - XL) / span([[0, 0, 'Coffee'], [0, 0, 'for'], [0, 0, 'two']], 1)), q = stay++, h = q ? Math.min(.18 * H, (TL - XL) / 12.4) : Math.min(.27 * H, W * .74 / span(w, 1)); if (o.slim) mid(w, h, (q ? .322 : .30) * H, { hold: q ? 99 : 3.2, fade: 2.5, stay: q ? 0 : 1 }); else row(w, h, q ? XL : W * .05, q ? .065 * H + hf * 1.24 : .28 * H, { hold: q ? 99 : 3.2, fade: 2.5, stay: q ? 0 : 1 }); continue; }
      if (l.stem === 'record-line') { if (has('one')) around(w, 0, h1 * (coff ? 1.12 : 1), t, 3.4, 1.8); else { const p = at(0, t), m = { hold: 2.6, fade: 1.8 }; if (o.slim) mid(w, h1 * 1.25, p.y + h1 * 3.2, m); else { const tap = o.bx - 175 * o.u - o.win.x, h = Math.min(h1 * 1.1, (TL + 40 * o.u - tap - 80 * o.u) / span(w.slice(1), 1)), y = p.y + h1 * .82; row(w.slice(0, 1), h, tap - 80 * o.u - span(w.slice(0, 1), h), y, m); row(w.slice(1), h, tap + 80 * o.u, y, m); } coff++; } continue; }
      if (l.stem === 'record-stuck' && t < X.jump[3] - .1) { around(w, 0, h1 * 1.12, t, 1.6, .5); live++; continue; }
      if (l.stem === 'record-stuck' && has('one')) { around(w, cell, h1, w.find((q) => q[2] === 'one')[0] + .1, 1.15, .7); cell++; continue; }
      if (l.stem === 'record-stuck') { const p = at(7, t), h = h1 * 1.25, pre = w.slice(0, 2); if (o.slim) { mid(pre, h, H * .2, { hold: 3, fade: 2 }); mid(w.slice(2), h * 2.2, H * .42, { hold: 9, fade: 3, hole2: 1 }); } else { const q = W * .50 / span(pre, 1); row(pre, q, W * .20, H * .10, { hold: 5, fade: 2 }); row(w.slice(2), H * .46, W * .17, H * .40, { hold: 9, fade: 3, sx: W * .56 / (H * .46) / widthOf('TWO') }); } continue; }
      if (t < SHUT) { const h = H * .235; ['Coffee', 'for', 'two'].forEach((_, i) => row([w[i]], h, W * .10, H * (.08 + .295 * i), { hold: 2.6, fade: 1.6, sx: W * .74 / h / widthOf('COFFEE') })); hook++; continue; }
      if (o.slim) { mid(w.slice(0, 2), .2 * H, .105 * H, { hold: 99, fade: 2 }); mid(w.slice(2), .082 * H, .205 * H, { hold: 99, fade: 2 }); } else row(w, Math.min(.18 * H, (TL - XL) / span(w, 1)), XL, .065 * H, { hold: 99, fade: 2, last: 1 });
    }
    { const p = at(0, 0), w = [[-2, -1, 'Coffee'], [-2, -1, 'for'], [-2, -1, 'one']]; around(w, 0, h1 * 1.12, 0, 8.5, 6); }
    const win = J.lines.filter((l) => l.words[0][2] === 'window').map((l) => l.words[0][0]); for (const w of out) for (const q of win) if (w.b <= q + .05 && w.b > q - 1.2 && (w.up === 'AND' || w.up === 'A')) w.cut = q + .05;
    const starts = J.lines.filter((l) => l.stem === 'record-stuck').map((l) => l.words[0].from ?? l.words[0][0]); for (const w of out) if (w.a > 105 && w.a < 125.3) { const nx = starts.find((q) => q > w.a + .9 || (q > w.a + .02 && !J.lines.some((l) => l.stem === 'record-stuck' && l.words[0][0] === q && l.words.some((z) => z[0] === w.a)))); if (nx) w.cut = nx; }
    return out;
  }
  // one word on the mask. p 0..1 how much of it is written, a how clear it is
  const wob = (s, i) => { const v = Math.sin(s * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v) - .5; };
  function write(w, p, a) {
    const rad = Math.max(w.h * .135, 5) / 2; if (p >= 1 && w.whole) return segs(w.whole, rad, a, 1);
    let x = 0; const n = w.up.length, one = 1 / n, path = [];
    for (let i = 0; i < n; i++) {
      const [lw, ...strokes] = LETTERS[w.up[i]], q = clamp((p - i * one) / one); if (q <= 0) break;
      const r = wob(w.seed, i) * .09, dy = wob(w.seed, i + 20) * .07, sc = 1 + wob(w.seed, i + 40) * .10, all = strokes.reduce((s, z) => s + lengthOf(z), 0); let left = q * all;
      const P = ([px, py]) => { const X0 = (px - lw / 2) * sc, Y0 = (py - .5) * sc + dy, cs = Math.cos(r), sn = Math.sin(r); return [w.x + (x + lw / 2 + X0 * cs - Y0 * sn) * w.h * w.sx, w.y + (.5 + X0 * sn + Y0 * cs) * w.h]; };
      if (!(w.hole && i === 0)) for (const z of strokes) { if (left <= 0) break; let at = P(z[0]); for (let j = 1; j < z.length && left > 0; j++) { const d = Math.hypot(z[j][0] - z[j - 1][0], z[j][1] - z[j - 1][1]), m = Math.min(1, left / d), to = P([mix(z[j - 1][0], z[j][0], m), mix(z[j - 1][1], z[j][1], m)]); path.push(...at, ...to); at = to; left -= d; } }
      x += lw + GAP;
    }
    if (p >= 1) w.whole = path; segs(path, rad, a, 1);
  }
  let box = null;                                                       // where the hole is that she is seen through: only there the view outside is drawn at full size
  function hole(x, y, r, seed, a, grow) { const R = r * grow; seg(x, y, R, seed, R, a, 2, 0); if (a < .6) return; const m = R * 1.12; box = box ? [Math.min(box[0], x - m), Math.min(box[1], y - m), Math.max(box[2], x + m), Math.max(box[3], y + m)] : [x - m, y - m, x + m, y + m]; }

  // ---- drops: one for every stroke of the guitar ----
  const gn = J.parts['record-guitar'], Rg = kit.random(5), drops = gn.map(([t, d, p, v], i) => ({ t, back: X.back.some((q) => Math.abs(q - (t + d)) < .06 || Math.abs(q - t) < .06), x: clamp(.05 + .9 * ((i * .381966 + (p - 40) * .013 + Rg() * .05) % 1), .03, .97), y0: Rg() * .22, len: .28 + .55 * Rg() + d * .3, dur: 1.5 + 1.6 * Rg(), w: .7 + .8 * Rg(), seed: Rg() * 100 }));
  const runY = (q, p) => { const e = p + .055 * Math.sin(p * 19 + q.seed) * (1 - p) * Math.min(1, p * 6); return clamp(e); };
  function drip(W, H, q, t, uu, key) {
    const age = t - q.t; if (age < 0 || age > 11) return; const p = clamp(age / q.dur), e = 1 - (1 - p) ** 1.5, a = 1 - ss(4.5, 11, age), n = 14, y = (s) => (q.back ? q.y0 + q.len * (1 - s) : q.y0 + q.len * s) * H, xx = (s) => q.x * W + Math.sin(s * 9 + q.seed) * 5 * uu + Math.sin(s * 23 + q.seed) * 2 * uu, end = runY(q, e);
    let path = q.key === key && p >= 1 ? q.path : null; if (!path) { path = []; for (let i = 1; i <= n; i++) path.push(xx(end * (i - 1) / n), y(end * (i - 1) / n), xx(end * i / n), y(end * i / n)); if (p >= 1) { q.path = path; q.key = key; } }
    segs(path, 4.25 * q.w * uu, a * .9, 0);
    if (age < q.dur + 2.5) { const b = 1 - ss(q.dur, q.dur + 2.5, age), X0 = xx(end), Y0 = y(end), h = 3 * q.w * uu; seg(X0, Y0 - h, X0, Y0 + h, 7 * q.w * uu, b, 3, b * b); }
  }

  // ---- her voice as an instrument: a line over the glass, eight bars wide, as high as the note ----
  const VO = [['her-word', 10, 16, .46, 1.5], ['her-whistle', 14, 24, .46, 1.25], ['her-tenor', 32, 48, .52, 1.5], ['her-whistle', 32, 48, .22, .75], ['her-cello', 40, 48, .80, 1.1], ['her-cello', 48, 56, .48, 1.9], ['her-whistle', 91, 99, .60, 1.0]];
  const lines = VO.flatMap(([part, b0, b1, base, wide], vi) => {
    const ns = (J.parts[part] ?? []).filter((q) => q[0] >= bar(b0) - .05 && q[0] < bar(b1) - .05); if (!ns.length) return []; const mean = ns.reduce((s, q) => s + q[2], 0) / ns.length;
    return ns.map((q, i) => { const pv = ns[i - 1], join = pv && Math.floor((pv[0] - .47) / (8 * BAR)) === Math.floor((q[0] - .47) / (8 * BAR)) && q[0] - pv[0] - pv[1] < .5 ? pv : null; return { t: q[0], d: q[1], p: q[2], v: q[3], from: join, y: base - (q[2] - mean) * .021, y0: join ? base - (join[2] - mean) * .021 : 0, wide, vi }; });
  });
  const acrossX = (t) => .05 + .9 * (((t - .46875) / (8 * BAR)) % 1);
  function tune(W, H, t, uu, dim, key) {
    for (const q of lines) {
      const age = t - q.t; if (age < 0) continue; const off = t - q.t - q.d; if (off > 13) continue; const a = (1 - ss(5, 13, off)) * dim; if (a <= .01) continue;
      let path = q.key === key && off >= 0 ? q.path : null;
      if (!path) { const end = Math.min(q.d, age), n = Math.max(2, Math.ceil(end / .04)), P = (s) => { const w = ss(.15, .5, s) * .006 * Math.sin(s * 14); return [acrossX(q.t + s) * W, (mix(q.from ? q.y0 : q.y, q.y, ss(0, .17, s)) + w) * H]; };
        path = []; let at = P(0); if (q.from) path.push(acrossX(Math.min(q.from[0] + q.from[1], q.t)) * W, q.y0 * H, ...at); for (let i = 1; i <= n; i++) { const to = P(end * i / n); path.push(...at, ...to); at = to; } if (off >= 0) { q.path = path; q.key = key; } }
      segs(path, 8.5 * q.wide * uu * (.6 + .5 * q.v), a, 1);
    }
  }
  // STAY comes apart into the line of her first tune
  const stayPts = (() => { let x = 0; const p = []; for (const ch of 'STAY') { const [lw, ...st] = LETTERS[ch]; for (const z of st) { const l = lengthOf(z), n = Math.max(4, Math.round(l * 26)); for (let i = 0; i <= n; i++) { let d = l * i / n, j = 1; while (j < z.length - 1) { const s = Math.hypot(z[j][0] - z[j - 1][0], z[j][1] - z[j - 1][1]); if (d <= s) break; d -= s; j++; } const s = Math.hypot(z[j][0] - z[j - 1][0], z[j][1] - z[j - 1][1]) || 1, m = clamp(d / s); p.push([x + mix(z[j - 1][0], z[j][0], m), mix(z[j - 1][1], z[j][1], m), i === 0]); } } x += lw + GAP; } return p; })();

  function drawMask(o, t, f) {
    const W = o.win.w, H = o.win.h; sn = 0; box = null;
    const early = f.enter < 1 && t < 105 ? 0 : 1;                       // while the scene arrives nothing of the song before 1:45 is on the glass
    if (early) { for (const q of drops) if (q.t <= t) drip(W, H, q, t, o.u, Lkey); tune(W, H, t, o.u, 1, Lkey); }
    for (const w of o.words) {
      if (t < w.a - .1) continue; let g2l = 0; const age = t - w.b, a = (1 - ss(w.hold, w.hold + w.fade, age)) * (early || w.a > 105 ? 1 : 0) * (w.cut ? 1 - ss(w.cut - .12, w.cut + .2, t) : 1); let show = a;
      if (w.stay && t > bar(9.6)) show = w.up === 'STAY' ? 0 : a;
      if (t > LAST - .2 && w.a < LAST - 3 && !w.sx2) { const g2 = ss(LAST - .1 + (124.4 - w.a) * .16, LAST + .5 + (124.4 - w.a) * .16, t) * .52; g2l = g2; }
      if (show > .01) {
        const p = clamp((t - w.a + .06) / Math.min(.34, Math.max(.14, (w.b - w.a) * .6))); write(w, p, show);
        if (w.hole && (w.a < X.ones[0] - .1 || t < w.a + .35)) { const s = ss(w.a + .02, w.a + .28, t); if (s > 0) hole(w.x + .38 * w.h, w.y + .5 * w.h, w.hole, w.seed, show, .55 + .45 * s); }
        // water runs out of the letters
        for (let i = 0; i < w.up.length; i++) if (wob(w.seed, i + 60) > .12) { const t0 = w.b + .15 + (wob(w.seed, i + 80) + .5) * 1.2, q = clamp((t - t0) / 2.6); if (q > 0) { const x = w.x + widthOf(w.up.slice(0, i + 1)) * w.h * w.sx - .3 * w.h, y = w.y + w.h, l = (1 - (1 - q) ** 2) * (.35 + .6 * (wob(w.seed, i + 90) + .5)) * w.h, b = show * (1 - ss(.9, 1, q) * .5); seg(x, y, x + 2, y + l, 2.5 * o.u, show * .85, 0, 0); seg(x + 2, y + l - 2 * o.u, x + 2, y + l + 2 * o.u, 4.5 * o.u, b, 3, b * .863); } }
      }
      else if (w.hole && t < TWO + 9 && w.a > X.ones[0] - .1) { }
      if (g2l > 0 && w.hole && w.a > X.ones[0] - .1) hole(w.x + .38 * w.h, w.y + .5 * w.h, w.hole, w.seed, w.a > X.ones[7] - .1 ? Math.min(1, g2l * 1.95) : g2l, 1);
      if (w.hole && w.a > X.ones[0] - .1 && t < TWO + 6) { const nx = X.ones.find((q) => q > w.a + .5) ?? TWO, keep = mix(.97, .40, ss(nx - .34, nx - .02, t)) * (1 - .55 * ss(TWO - .9, TWO - .1, t)) * (1 - ss(TWO + 2, TWO + 6, t)); if (t > w.a + .3 && keep > .05) hole(w.x + .38 * w.h, w.y + .5 * w.h, w.hole, w.seed, keep, 1); }       // the eight holes stay open until the window does
    }
    if (t > bar(9.6) && t < bar(24)) {                                  // letters into line
      const m = ss(bar(9.7), bar(12.2), t), st = o.words.find((w) => w.stay && w.up === 'STAY'), a = 1 - ss(bar(14), bar(18), t), n = stayPts.length; let was = null; const lw = mix(st.h * .135, 17 * o.u, m) / 2;
      const q0 = lines.find((z) => z.vi === 0), LN = (i) => [acrossX(bar(8) + i / (n - 1) * (q0.t - bar(8))) * W, q0.y * H];
      stayPts.forEach(([x, y, up], i) => { const e = ss(0, 1, clamp(m * 1.7 - .7 * i / n)), [lx, ly] = LN(i), px = mix(st.x + x * st.h, lx, e) + Math.sin(i * .21 + t * 2.2) * 9 * o.u * e * (1 - e) * 4, py = mix(st.y + y * st.h, ly, e) + Math.sin(i * .13 + t * 1.7) * 26 * o.u * e * (1 - e) * 4; if (was && !(up && e < .15)) seg(was[0], was[1], px, py, lw, a, 1, 0); was = [px, py]; });
    }
    for (const q of [s0, s1]) { q.clearUpdateRanges(); q.addUpdateRange(0, Math.max(1, sn) * 4); q.needsUpdate = true; } rubG.instanceCount = sn;
  }

  // ---- this side of the glass ----
  // Every thing here is a flat picture out of four: `sheetT` the painted cut-outs, `atlas` small shapes, `still` all that never moves (painted once for a window), `tower` the plates.
  const nearS = new THREE.Scene(), plateS = new THREE.Scene(), un = { uWin: u.uWin, uClip: { value: new THREE.Vector4() }, uDark: { value: 0 }, uAll: { value: 1 }, uAt: { value: new THREE.Vector4(0, 0, 1, 0) }, uTop: { value: 0 } }, over1 = { transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false, side: THREE.DoubleSide };
  const picOf = (can, mips) => { const t = new THREE.CanvasTexture(can); t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.premultiplyAlpha = true; t.generateMipmaps = mips; t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; return t; };
  const batch = (map, max, order, where = nearS, uniforms = un, defines = {}) => {
    const g = new THREE.BufferGeometry(), A = ['position', 'uv', 'aC'].map((k, i) => { const a = new THREE.BufferAttribute(new Float32Array(max * 4 * [3, 2, 4][i]), [3, 2, 4][i]); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }), ix = []; for (let i = 0; i < max; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); g.setIndex(ix); g.setDrawRange(0, 0);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...uniforms, map: { value: map } }, vertexShader: NEAR_V, fragmentShader: NEAR_F, defines, ...over1 })); m.frustumCulled = false; m.renderOrder = order; where.add(m); let n = 0;
    return { m,
      // the box x y w h, turned and moved by M as a 2D canvas would; uv = left, top, right, bottom on the picture
      put(uv, M, x, y, w, h, a = 1, col = WHITE) { if (n >= max || a <= .002) return; const [P, U, C] = A; for (let i = 0; i < 4; i++) { const q = i & 1, p = i >> 1, X0 = x + q * w, Y0 = y + p * h, k = n * 4 + i; P.setXYZ(k, M[0] * X0 + M[2] * Y0 + M[4], M[1] * X0 + M[3] * Y0 + M[5], 0); U.setXY(k, uv[q * 2], uv[p * 2 + 1]); C.setXYZW(k, col[0] * a, col[1] * a, col[2] * a, a); } n++; },
      done() { m.visible = n > 0; if (n) { g.setDrawRange(0, n * 6); for (const a of A) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4 * a.itemSize); a.needsUpdate = true; } } n = 0; } };
  };
  const WHITE = [1, 1, 1], ONE = [1, 0, 0, 1, 0, 0], turned = (x, y, a, sx = 1, sy = sx) => [Math.cos(a) * sx, Math.sin(a) * sx, -Math.sin(a) * sy, Math.cos(a) * sy, x, y];
  const sheetC = document.createElement('canvas'), sheetT = picOf(sheetC, true); let sheetOK = false; const bringSheet = () => { if (sheetOK || !FP.here) return; sheetC.width = FP.w; sheetC.height = FP.h; sheetC.getContext('2d').drawImage(FP.image, 0, 0); sheetT.dispose(); sheetT.needsUpdate = true; sheetOK = true; };
  const uvOf = (name, flip) => { const [x, y, w, h] = FJ.pieces[name], [W, H] = FJ.size; return flip ? [(x + w) / W, y / H, x / W, (y + h) / H] : [x / W, y / H, (x + w) / W, (y + h) / H]; };
  const F = (b, name, M, x, y, tall, flip, a = 1) => { const q = FJ.pieces[name], w = tall * q[2] / q[3]; if (FP.here) b.put(uvOf(name, flip), M, x - w / 2, y - tall, w, tall, a); };
  const Rb = kit.random(11), bubbles = X.clap.flatMap(([t, n]) => Array.from({ length: n }, () => ({ t, born: t - 1.6 - 2.6 * Rb(), x0: Rb() - .5, x1: Rb(), y1: Rb(), r: 15 + 24 * Rb() ** 1.6, s: Rb() * 9 })));
  const bub = (() => { const q = document.createElement('canvas'); q.width = q.height = 128; const g = q.getContext('2d'); let r = g.createRadialGradient(64, 64, 34, 64, 64, 60); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(.8, 'rgba(190,225,235,.16)'); r.addColorStop(.95, 'rgba(255,255,255,.72)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.lineCap = 'round'; g.lineWidth = 6; for (const [col, a, b, R] of [['rgba(255,170,190,.6)', 200, 250, 54], ['rgba(130,230,220,.55)', 20, 75, 54], ['rgba(255,225,130,.5)', 95, 130, 54]]) { g.strokeStyle = col; g.beginPath(); g.arc(64, 64, R, a * Math.PI / 180, b * Math.PI / 180); g.stroke(); } g.fillStyle = 'rgba(255,250,235,.95)'; g.beginPath(); g.ellipse(44, 40, 9, 6, -.7, 0, 7); g.fill(); return q; })();
  // small shapes: soap bubble, soft shadow, round drop, a thin line, the window's handle and its foot
  const CELL = { bubble: [0, 0, 128, 128], shade: [136, 0, 64, 64], disc: [208, 0, 64, 64], line: [280, 0, 32, 64], foot: [0, 136, 128, 128], bar: [136, 136, 256, 96] }, atlas = picOf((() => {
    const q = document.createElement('canvas'); q.width = 512; q.height = 272; const g = q.getContext('2d'); g.drawImage(bub, 0, 0);
    { const r = g.createRadialGradient(168, 32, 0, 168, 32, 32); r.addColorStop(0, 'rgba(35,24,14,.55)'); r.addColorStop(1, 'rgba(35,24,14,0)'); g.fillStyle = r; g.fillRect(136, 0, 64, 64); }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(240, 32, 30, 0, 7); g.fill(); g.fillRect(280, 16, 32, 32);
    g.setTransform(2, 0, 0, 2, 64, 200); g.fillStyle = 'rgba(20,16,10,.35)'; g.beginPath(); g.ellipse(3, 5, 12, 24, 0, 0, 7); g.fill(); g.fillStyle = '#8d7440'; g.beginPath(); g.ellipse(0, 0, 11, 23, 0, 0, 7); g.fill();
    g.setTransform(2, 0, 0, 2, 160, 184); g.lineCap = 'round'; for (const [col, lw, off] of [['rgba(20,16,10,.4)', 19, 5], ['#7a6233', 17, 0], ['#c9a963', 12, -1.5], ['#f6e3ae', 4, -4]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(0, off); g.quadraticCurveTo(40, off - 5, 92, off); g.stroke(); } return q; })(), true);
  const CU = Object.fromEntries(Object.entries(CELL).map(([k, [x, y, w, h]]) => [k, [x / 512, y / 272, (x + w) / 512, (y + h) / 272]]));
  const stillC = document.createElement('canvas'), stillT = picOf(stillC, false); let stillKey = '';
  const handleB = batch(atlas, 2, 1), herB = batch(sheetT, 1, 2, nearS, un, { CLIP: 1 }), stillB = batch(stillT, 8, 3), wetB = batch(atlas, 48, 4), towerB = batch(tower.texture, 16, 5), overB = batch(sheetT, 3, 6), bubB = batch(atlas, 420, 7), plateB = batch(sheetT, X.plate.length + 1, 1, plateS, { uWin: { value: new THREE.Vector2() }, uClip: un.uClip, uDark: { value: 0 }, uAll: { value: 1 }, uAt: { value: new THREE.Vector4(0, 0, 1, 0) }, uTop: { value: 0 } }, { SHARP: '-.8' });
  // the lamp's light on the glass; the things in front of it take their light themselves (NEAR_F)
  const lightB = batch(atlas, 1, 0, nearS, un, { GLOW: 1 });
  const pitchAt = (part, t) => { const q = N.last(part, t); if (!q) return null; return { p: q.pitch, on: Math.min(1, .35 + q.age * 6) * (q.age < q.d ? 1 : Math.max(.25, 1 - (q.age - q.d) / .5)), v: q.v }; };
  const RN = 96, ribbons = [0, 1].map((k) => {
    const g = new THREE.BufferGeometry(), pos = new THREE.BufferAttribute(new Float32Array(RN * 6), 3), at = new THREE.BufferAttribute(new Float32Array(RN * 6), 3), ix = []; for (let i = 0; i < RN - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); g.setIndex(ix); g.setAttribute('position', pos); g.setAttribute('aS', at);
    const m = new THREE.Mesh(g, sm(`attribute vec3 aS; uniform vec2 uWin; varying vec3 w; void main(){ w = aS; vec2 n = position.xy / uWin * 2. - 1.; gl_Position = vec4(n.x, -n.y, 0., 1.); }`, `precision highp float; varying vec3 w; void main(){ float s = w.x * w.x, f = (1. - smoothstep(.6, 1., abs(w.x))); gl_FragColor = vec4(1., .965, .90, clamp(w.y * exp(-s * 8.) + w.z * exp(-s * 3.5), 0., 1.) * f); }`)); m.frustumCulled = false; m.renderOrder = 2 + k; front.add(m); return { m, pos, at };
  });
  // steam out of a cup: it leans as far as the note is high, and carries the tune upwards
  function ribbon(k, x, y, part, mean, t, uu, from, tall, amount, join = 0, xj = 0) {
    const { m, pos, at } = ribbons[k]; m.visible = amount > .01; if (!m.visible) return; const rise = 165 * uu, X0 = [], Y0 = [], A0 = [], W0 = [];
    for (let i = 0; i < RN; i++) {
      const h = i / (RN - 1), v = h * tall / rise, tt = t - v, q = part && tt > from ? pitchAt(part, tt) : null, puff = join ? N.last('rhodes', tt) : null, on = q ? q.on * (.55 + .45 * q.v) : puff ? Math.min(1.1, .35 + 1.4 * puff.v * Math.exp(-puff.age * 1.6)) * join : 0, amp = Math.min(1, v * 1.5), pv = part ? N.last(part, tt) : null; let lean = 0;
      if (pv && tt > from) { const old = pv.i > 0 ? J.parts[part][pv.i - 1][2] : pv.pitch; lean = (mix(old, pv.pitch, ss(0, .42, pv.age)) - mean) * 9.5 * uu * amp; }
      const twist = join * ss(.06, .80, h); X0.push(mix(x, xj, twist) + Math.sin(v * 4.2 - t * .9 + k * 3.1416) * 30 * uu * twist + lean + (Math.sin(tt * 2.3 + v * 1.4) * 8 + Math.sin(tt * 1.1 + k) * 7) * uu * amp); Y0.push(y - h * tall); A0.push((1 - h) ** .7 * Math.min(1, h * 14) * amount * (.12 + .52 * on)); W0.push((26 + 74 * h) * uu * (1 + .22 * Math.sin(tt * 3.1 + k)));
    }
    for (let i = 0; i < RN; i++) { const nx = W0[i], ny = 0; pos.setXYZ(i * 2, X0[i] - nx, Y0[i] - ny, 0); pos.setXYZ(i * 2 + 1, X0[i] + nx, Y0[i] + ny, 0); at.setXYZ(i * 2, -1, A0[i], A0[i] * .22 + .05 * amount * (1 - i / RN)); at.setXYZ(i * 2 + 1, 1, A0[i], A0[i] * .22 + .05 * amount * (1 - i / RN)); }
    pos.needsUpdate = at.needsUpdate = true;
  }
  let towerKey = '', towerH = 1, towerW = 1;
  function drawTower(o, n, pw, ph, step, lean) {
    const tail = [pw, size.k, FP.here].join(), key = n + ',' + tail; if (key === towerKey) return; const had = towerKey && towerKey.slice(towerKey.indexOf(',') + 1) === tail ? +towerKey.split(',')[0] : -1; towerKey = key;
    const k = size.k, H = towerH = Math.ceil((X.plate.length * step + ph + 60 * o.u) * k) / k, W = Math.ceil(pw * 1.4 * k) / k; towerW = W; if (had < 0) tower.setSize(Math.max(2, Math.round(W * k)), Math.max(2, Math.round(H * k))); const from = had >= 0 && n > had ? had : 0;
    if (FP.here) for (let i = from; i < n; i++) plateB.put(uvOf('plate'), ONE, pw * .2 + lean(i), H - 18 * o.u - i * step - ph, pw, ph); plateB.done(); plateB.m.material.uniforms.uWin.value.set(W, H);
    renderer.setRenderTarget(tower); if (!from) { renderer.setClearColor(0, 0); renderer.clear(); } if (n > from) renderer.render(plateS, cam); renderer.setRenderTarget(null);
  }
  // what never moves, painted once: frame, wall, sill, tap, bowl, my cup
  const placesOf = (o) => { const { u: uu, by } = o, sy = by - o.sill, bw = 392 * uu, bh = bw * FJ.pieces.bowl[3] / FJ.pieces.bowl[2], byy = sy + 190 * uu, tapH = 292 * uu, tapW = tapH * FJ.pieces.tap[2] / FJ.pieces.tap[3], tx = o.bx - bw * .5 + 8 * uu, tyy = sy + 34 * uu; return { sy, bw, bh, byy, tapH, tapW, tx, tyy, water: byy - bh * .66, spout: [tx + tapW * .41, tyy - tapH * .30], cupY: sy + 74 * uu, right: o.s.x + o.s.w }; };
  function paintStill(o) {
    const key = Lkey + size.k + FP.here + bp.here; if (key === stillKey) return; stillKey = key; bringSheet(); const { u: uu, s, by } = o, { sy, bw, bh, byy, tapH, tapW, tx, tyy, cupY, right } = placesOf(o);
    if (stillC.width !== size.px || stillC.height !== size.py) { stillC.width = size.px; stillC.height = size.py; stillT.dispose(); } const c = stillC.getContext('2d'); c.setTransform(size.k, 0, 0, size.k, 0, 0); c.clearRect(0, 0, size.w, size.h);
    const thing = (name, x, y, tall) => { const q = FJ.pieces[name], w = tall * q[2] / q[3]; if (FP.here) c.drawImage(FP.image, q[0], q[1], q[2], q[3], x - w / 2, y - tall, w, tall); };
    c.drawImage(wood.side, s.x, 0, o.jamb, by); c.drawImage(wood.side, right - o.jamb, 0, o.jamb, by); c.drawImage(wood.sill, s.x, 0, s.w, o.top);
    let g = c.createLinearGradient(right - o.jamb, 0, right, 0); g.addColorStop(0, 'rgba(20,14,8,.55)'); g.addColorStop(.3, 'rgba(20,14,8,0)'); c.fillStyle = g; c.fillRect(right - o.jamb, 0, o.jamb, by); g = c.createLinearGradient(s.x, 0, s.x + o.jamb, 0); g.addColorStop(.7, 'rgba(20,14,8,0)'); g.addColorStop(1, 'rgba(20,14,8,.55)'); c.fillStyle = g; c.fillRect(s.x, 0, o.jamb, by);
    if (right < size.w - 1) { c.drawImage(wood.wall, right, 0, size.w - right, size.h); g = c.createLinearGradient(right, 0, right + 60 * uu, 0); g.addColorStop(0, 'rgba(10,6,3,.6)'); g.addColorStop(1, 'rgba(10,6,3,0)'); c.fillStyle = g; c.fillRect(right, 0, 60 * uu, size.h); }
    c.drawImage(wood.sill, s.x, sy, s.w, o.sill * 1.02); c.fillStyle = 'rgba(255,240,205,.35)'; c.fillRect(s.x, sy, s.w, 3 * uu); g = c.createLinearGradient(0, sy, 0, by); g.addColorStop(0, 'rgba(30,45,70,.28)'); g.addColorStop(.35, 'rgba(30,45,70,0)'); c.fillStyle = g; c.fillRect(s.x, sy, s.w, o.sill);
    g = c.createLinearGradient(0, by - 2, 0, size.h); g.addColorStop(0, '#5d4c36'); g.addColorStop(.12, '#3a2f22'); g.addColorStop(1, '#1d1711'); c.fillStyle = g; c.fillRect(s.x, by, s.w, size.h - by);
    const shade = (x, y, w, h) => { const q = c.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, 'rgba(35,24,14,.55)'); q.addColorStop(1, 'rgba(35,24,14,0)'); c.save(); c.translate(x, y); c.scale(w, h); c.fillStyle = q; c.fillRect(-1, -1, 2, 2); c.restore(); };
    shade(tx - tapW * .4, tyy, 60 * uu, 12 * uu); thing('tap', tx, tyy, tapH); shade(o.bx, byy - 8 * uu, bw * .6, 26 * uu); thing('bowl', o.bx, byy, bh); shade(o.mine, cupY, 120 * uu, 20 * uu); thing('cup', o.mine, cupY + 8 * uu, 138 * uu);
    stillT.needsUpdate = true; renderer.initTexture(stillT); renderer.initTexture(sheetT); const part = (x, y, x1, y1) => { if (x1 > x) stillB.put([x / size.w, y / size.h, x1 / size.w, y1 / size.h], ONE, x, y, x1 - x, y1 - y); };
    part(s.x, 0, right, o.top); part(s.x, o.top, s.x + o.jamb, sy); part(right - o.jamb, o.top, right, sy); part(s.x, sy, right, size.h); part(right, 0, size.w, size.h); part(tx - tapW * .62, tyy - tapH - 2, o.bx + bw * .64, sy); if (o.mine + 130 * uu < tx - tapW * .62) part(o.mine - 130 * uu, sy - 70 * uu, o.mine + 130 * uu, sy); else part(o.mine - 130 * uu, sy - 70 * uu, tx - tapW * .62, sy); stillB.done();
  }
  const hooks = J.lines.filter((l) => l.words[0][0] > TWO - 2 && l.words[0][0] < SHUT).map((l) => [l.words[0][0] - .2, l.words[l.words.length - 1][1] + 2.4]);
  const nearAt = (t) => (t < TWO + 5.6 || hooks.some((q) => t > q[0] && t < q[1]) ? 'near-a' : Math.floor((t - TWO) / (2 * BAR)) % 2 ? 'near-b' : 'near-c'), CUP = { 'near-a': [-58, -172], 'near-b': [-141, -244], 'near-c': [-18, -225] };
  function drawFront(o, t, ang, lamp, A, night) {
    const { u: uu, s, by, win } = o, { sy, bw, water, spout, cupY, right } = placesOf(o); paintStill(o); un.uAll.value = A; un.uDark.value = night;
    // the handle turns before the window opens, and goes with it
    let freeX = 0; { const wi = o.win, vx = (o.edge * .5) / wi.w, d = (1 - vx) * wi.w, w = 1 + d * Math.sin(ang) / (wi.w * 1.25), cx = wi.x + wi.w * .62, cy2 = wi.y + wi.h * .42, X1 = wi.x + wi.w - d * Math.cos(ang), Y1 = wi.y + wi.h * .52, hx1 = cx + (X1 - cx) / w, hy1 = cy2 + (Y1 - cy2) / w, turn = Math.PI / 2 * (1 - ss(TWO - .30, TWO - .04, t) + ss(SHUT + 1.7, SHUT + 2.1, t)), k = uu / w, sq = Math.max(.45, mix(1, Math.cos(ang), Math.abs(Math.cos(turn)))), cs = Math.cos(turn) * k, sn = Math.sin(turn) * k; freeX = hx1 - o.edge * .5;
      handleB.put(CU.foot, [k * Math.max(.5, Math.cos(ang)), 0, 0, k, hx1, hy1], -32, -32, 64, 64); handleB.put(CU.bar, [cs * sq, sn, -sn * sq, cs, hx1, hy1], -12, -24, 128, 48); handleB.done(); }
    // she stands at the window from "two" on, behind the sill; when she goes, her cup stays
    const hx = o.hers, come = 1 - (1 - ss(TWO - .10, TWO + .40, t)) ** 1.6, gone = ss(SHUT - 3.0, SHUT - 1.6, t);
    if (come > 0 && gone < 1) { const tall = (o.slim ? 800 : 650) * uu, nod = N.last('her-tenor', t), since = nod ? nod.age : 9, turn = (t - TWO) % (2 * BAR), bob = Math.exp(-since * 5) * Math.sin(since * 14) * .008 + (t > TWO + 3 ? Math.exp(-turn * 7) * Math.sin(turn * 22) * .014 : 0);
      un.uClip.value.set(win.x, 0, win.x + (t < TWO + .8 ? Math.max(0, freeX - win.x) : win.w), sy + 2);
      F(herB, nearAt(t), turned(hx + (o.slim ? 70 * uu : 0) - (1 - come) * 190 * uu - gone * 760 * uu, sy + 60 * uu + (1 - come) * 90 * uu, -.10 * (1 - come) + .008 * Math.sin(t * 1.68) - .05 * gone, 1 - bob, 1 + bob), 0, 0, tall); } herB.done();
    // the drop that lands with the kick
    const bx = o.bx, nk = N.next('kick', t), lk = N.last('kick', t), dot = (x, y, rx, ry, a, col) => wetB.put(CU.disc, ONE, x - rx * 32 / 30, y - ry * 32 / 30, rx * 64 / 30, ry * 64 / 30, a, col);
    if (nk && nk.t - t < .26) { const q = 1 - (nk.t - t) / .26, r = (4 + 6 * nk.v) * uu; dot(spout[0], mix(spout[1], water, q * q), r * .8, r * (1 + q * .5), .95, [.922, .961, .98]); }
    if (lk && lk.age < .5) { const q = lk.age / .5, rx = (12 + 85 * q) * uu, ry = (4 + 20 * q) * uu, P = (i) => { const w = i / 32 * 6.28319; return [spout[0] + rx * Math.cos(w), water + ry * Math.sin(w)]; }; let a = P(0);
      for (let i = 1; i <= 32; i++) { const b = P(i), l = Math.hypot(b[0] - a[0], b[1] - a[1]); wetB.put(CU.line, turned(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0])), 0, -3 * uu, l, 6 * uu, (1 - q) * .9 * lk.v); a = b; }
      for (let i = 0; i < 5; i++) { const w = (i - 2) * .5, h = Math.sin(q * Math.PI) * (46 - 7 * Math.abs(i - 2)) * uu * lk.v, r = 3.4 * uu * (1 - q * .5); dot(spout[0] + w * 70 * q * uu, water - h, r, r, .95, [.922, .961, .98]); } }
    // clean plates: one for every loud snare, a little to the right when it is late, to the left when it is early
    const px = o.px, pw = 236 * uu, ph = pw * FJ.pieces.plate[3] / FJ.pieces.plate[2], step = 4.75 * uu, base = sy + 92 * uu; let n = 0; const P = X.plate; while (n < P.length && P[n] <= t) n++;
    const lean = (i) => (wob(3, i) * 7 + Math.sin(i * .16) * 9) * uu, swing = (i) => ((i / 150) ** 2 * Math.sin(t * 1.9) * 12 + (n ? Math.exp(-(t - P[n - 1]) * 7) * Math.sin((t - P[n - 1]) * 30) * (i / 150) * 9 : 0)) * uu, sway = (i) => lean(i) + swing(i);
    const shade = (x, y, w, h, a) => wetB.put(CU.shade, ONE, x - w, y - h, w * 2, h * 2, a); if (n) shade(px, base, pw * .62, 22 * uu, 1); if (gone > 0) shade(hx, cupY, 120 * uu, 20 * uu, Math.min(1, gone * 3)); wetB.done();
    drawTower(o, n, pw, ph, step, lean); const TH = towerH, foot = 24 * uu, down = Math.round((base + foot) * size.k) / size.k, cuts = 16, live = n * step + ph + 30 * uu;      // the pile is one picture, drawn in slices so that it can sway
    if (n) for (let j = 0; j < cuts; j++) { const h = live / cuts, y1 = Math.min(TH, foot + (j + 1) * h), y0 = foot + j * h - (j ? 0 : foot); if (y0 >= TH) break; const m = Math.max(0, (y0 + y1) / 2 - foot) / step; towerB.put([0, y1 / TH, 1, y0 / TH], ONE, px - pw * .7 + swing(m), down - y1, towerW, y1 - y0); } towerB.done();
    if (n < P.length && P[n] - t < .36) { const q = 1 - (P[n] - t) / .36, e = q * q * (3 - 2 * q), top = base - n * step + 6 * uu, x0 = bx + bw * .2, y0 = water + 10 * uu; F(overB, 'plate', turned(mix(x0, px + sway(n), e), mix(y0, top, e) - Math.sin(q * Math.PI) * 120 * uu, (1 - e) * -.7), 0, ph / 2, ph); }
    if (gone > 0) F(overB, 'cup', ONE, hx, cupY + 8 * uu, 138 * uu, true, Math.min(1, gone * 3)); overB.done();
    // bubbles: as many burst as people clap
    for (const b of bubbles) { if (b.t < t - .26 || b.born > t) continue; const life = b.t - b.born, q = clamp((t - b.born) / life), X0 = bx + b.x0 * bw * .7, X1 = mix(bx - bw * .9, right - 40 * uu, b.x1), Y1 = win.y + win.h * (.18 + .62 * b.y1), e = q ** .85, x = mix(X0, X1, e) + Math.sin(t * 1.7 + b.s) * 14 * uu, y = mix(water, Y1, e) + Math.sin(t * 2.3 + b.s * 2) * 6 * uu, r = b.r * uu * (.35 + .65 * Math.min(1, q * 4));
      if (t < b.t) bubB.put(CU.bubble, ONE, x - r, y - r, r * 2, r * 2); else { const p = (t - b.t) / .26, d1 = (3.6 - 2.4 * p) * uu * 32 / 30; for (let i = 0; i < 9; i++) { const w = i / 9 * 6.283 + b.s, d = r * (1 + p * 1.1); bubB.put(CU.disc, ONE, x + d * Math.cos(w) - d1, y + d * Math.sin(w) + p * p * 14 * uu - d1, d1 * 2, d1 * 2, 1 - p, [1, .988, .941]); } } } bubB.done();
    un.uTop.value = sy - 300 * uu; un.uAt.value.set(s.x + s.w * .66, by, 900 * uu, .20 * lamp); lightB.put(CU.disc, ONE, s.x, un.uTop.value, s.w, 300 * uu); lightB.done();
  }

  const angle = (t) => { const a = t - TWO + .03; if (a < 0) return 0; const open = 1.16 * (1 - Math.exp(-3.4 * a) * (Math.cos(5.2 * a) + .35 * Math.sin(5.2 * a))) + .018 * Math.sin(t * 1.3) * ss(2, 5, a); return open * (1 - ss(SHUT - .8, SHUT + 1.85, t)); };
  const hex = [0xffb050, 0xff8a60, 0xffc860, 0xf0a878, 0xffb878, 0xe8c070];
  let softOf = -1; const pass = (scene, camera, target, fresh) => { renderer.setRenderTarget(target); if (fresh) { renderer.setClearColor(0, 0); renderer.clear(); } renderer.render(scene, camera); };
  const api = {
    draw(f) {
      const t = f.t, o = layout(f.safe), e = f.enter, ang = angle(t);
      const rh = N.last('rhodes', t), lampBase = 1 - .55 * (ss(bar(48), bar(49), t) - ss(bar(55), bar(56), t)) - .75 * ss(LAST + .5, LAST + 4.4, t), lamp = lampBase * (.42 + .58 * (rh ? rh.v * Math.exp(-rh.age * 1.5) * 1.35 : 0)), kick = N.last('kick', t), kh = kick ? kick.v * Math.exp(-kick.age * 7) : 0;
      // the sea stands as high as the bass
      const b = N.last('bass', t), pb = b && b.i > 0 ? J.parts.bass[b.i - 1][2] : 40, bp1 = b ? mix(pb, b.pitch, ss(0, .16, b.age)) : 40; uw.uSea.value = -clamp((bp1 - 40) * 1.15, -14, 17); uw.uSw.value = b ? .25 + .75 * Math.exp(-b.age * 2.2) * b.v : 0; uw.uLa.value = lamp; uw.uT.value = t; { const [lx, ly] = toWin(o, t, LAMP[0], LAMP[1]); u.uLp.value.set(lx / o.win.w, ly / o.win.h); } uw.uOpen.value = ss(TWO - .02, TWO + .5, t) * (1 - ss(SHUT + 2.2, SHUT + 5, t)); uw.uNight.value = mix(.70, 1, uw.uOpen.value);
      const vx = viewX(o, t); worldCam.left = vx; worldCam.right = vx + o.vis.w; worldCam.top = -o.y0; worldCam.bottom = -(o.y0 + o.vis.h); worldCam.updateProjectionMatrix();
      const seat = t > TWO - .05 && t < SHUT + 3.7 ? -1 : seatOf(t); const wet = uw.uOpen.value > .5; seats.forEach((q, k) => { const on = k === seat; q.her.visible = on; if (on) { const a1 = t - (X.ones[k] ?? 0), hop = k && a1 > 0 && a1 < 1 ? Math.exp(-a1 * 6) * Math.sin(a1 * 16) * .05 : 0, base = q.tall0 ??= q.her.scale.x; q.her.scale.set(base * (1 - hop * .6), base * (1 + hop), 1); q.her.rotation.z = -.012 * Math.sin(t * 1.68) ; } q.table.visible = !on && !wet; q.raft.visible = q.under.visible = q.mirror.visible = q.halo.visible = q.flame.visible = wet;
        if (wet) { const age = b ? b.age - (7 - k) * .035 : 9, push = b && age > 0 ? b.v * Math.exp(-age * 2.6) * Math.sin(age * 9) : 0, dy = (push * 7 + Math.sin(t * 1.4 + k * 1.9) * 1.6) * q.t / 180, lit = ss(0, .35, t - TWO - .234 * (8 - k)) * uw.uOpen.value, fl = .82 + .18 * Math.sin(t * 11 + k * 5) * Math.sin(t * 7.3 + k); q.raft.position.y = -q.wy - dy; q.raft.rotation.z = push * .05; q.halo.position.y = -q.wy + q.t * .20 - dy; q.flame.position.y = -q.wy + q.t * .235 - dy; q.flame.material.opacity = lit * fl; q.halo.material.opacity = lit * .5 * fl; q.mirror.material.opacity = lit * .42 * fl; } });
      const gs = N.count('her-whistle', t) + N.count('her-cello', t) * .5, gx = 980 - 24 * (gs % 22); if (wet) gull.position.set(seats[4].x - seats[4].t * .12, seats[4].raft.position.y + seats[4].t * .115, 0); else gull.position.set(gx, -592 - 3 * Math.abs(Math.sin(gs * 1.6)), 0); 
      paintStill(o); const e0 = ss(.62, .82, e) === 0 && e < 1; if (e < 1 && softOf !== tBefore.version) { softOf = tBefore.version; soften(tBefore, softs[1], .020, size.w / size.h); }
      if (!e0) drawMask(o, t, f);
      u.uWin.value.set(size.w, size.h); u.uPane.value.set(o.win.x, o.win.y, o.win.w, o.win.h); u.uRect.value.copy(u.uPane.value); u.uA.value = ang; u.uD.value = o.win.w * 1.25; u.uEdge.value = o.edge; u.uT.value = t;
      u.uFog.value = clamp(1 - .78 * (ss(bar(48.5), bar(51), t) - ss(bar(53), bar(55.6), t)) * (e < 1 ? 0 : 1) - .30 * Math.min(1, ang) - .5 * (ss(SHUT, SHUT + 1, t) - ss(SHUT + 1.2, SHUT + 3.4, t))); u.uLamp.value = lamp; u.uKick.value = kh; const ht = N.last('hats/hat', t); u.uHat.value = ht ? ht.v * Math.exp(-ht.age * 16) : 0; u.uSeed.value = ht ? (ht.i * .618) % 1 : 0;
      u.uWarm.value = .72 + .4 * lamp; u.uBlur.value = Math.log2(rt.width / 52); if (rh) { const i = Math.floor(rh.i / 4) % 6; u.uTint.value.setHex(hex[i]); u.uTint.value.multiplyScalar(.5); }
      u.uBM.value = 1 - ss(.86, 1, e); u.uEnter.value = e; u.uVeil.value = 1 - ss(.62, .82, e); u.uK.value = 1;
        const sy = o.by - o.sill, cy = sy - 38 * o.u, cv = ss(TWO, TWO + .6, t) * (1 - ss(SHUT - 1, SHUT + 1, t)), own = ss(.7, 1, e);
      const late = ss(SHUT + .6, SHUT + 4, t), xj = (o.mine + o.hers) / 2;
      // at the end two cups stand there, and their steam puffs with the chords and winds into one
      if (late) for (const k of [0, 1]) ribbon(k, k ? o.hers : o.mine, cy, null, 71, t, o.u, TWO, o.win.h * .80, own * late, late, xj);
      else { ribbon(0, o.mine, cy, cv > 0 ? (t < bar(83) ? 'her-tenor' : 'her-choir') : null, 71, t, o.u, TWO, o.win.h * mix(.34, .86, cv), own * mix(.5, 1, cv)); const cn = CUP[nearAt(t)], cp = CUP[nearAt(t - .3)], ck = ss(0, 1, t < TWO + 1 ? 1 : cn === cp ? 1 : .5), kk = o.slim ? 1.23 : 1; ribbon(1, o.hers + (o.slim ? 70 * o.u : 0) + mix(cp[0], cn[0], ck) * o.u * kk, sy + mix(cp[1], cn[1], ck) * o.u * kk, 'her-cello', 66, t, o.u, bar(75), o.win.h * .6, own * cv * ss(TWO + .5, TWO + 1.4, t) * (1 - ss(SHUT - 3.2, SHUT - 2.4, t))); }
      if (e0) { pass(over, cam, null); return; }                          // only the steam of the arrival shows
      // 1. the view outside, small: for the steam and through letters and drops. At full size only where she is seen through a hole, or everywhere while the glass is clear
      const W = o.win.w, H = o.win.h, whole = ang > 0 || u.uFog.value < .93, kx = full.width / W, B = whole ? null : box; full.scissorTest = false; u.uBox.value.set(9, 9, 9, 9);
      if (whole) { pass(world, worldCam, full, 1); pass(smallS, cam, rt); u.uBox.value.set(-9, -9, 9, 9); } else pass(world, worldCam, rt, 1);
      if (B) { const x0 = clamp(Math.floor((B[0] - 24) * kx), 0, full.width), y0 = clamp(Math.floor((H - B[3] - 24) * kx), 0, full.height); full.scissorTest = true; full.scissor.set(x0, y0, clamp(Math.ceil((B[2] + 24) * kx), 0, full.width) - x0, clamp(Math.ceil((H - B[1] + 24) * kx), 0, full.height) - y0); pass(world, worldCam, full, 1); u.uBox.value.set((B[0] - 4) / W, (B[1] - 4) / H, (B[2] + 4) / W, (B[3] + 4) / H); }
      soften(rt.texture, softs[0], .020, W / H);
      // 2. what is rubbed off, and the steam
      pass(rubS, cam, rubT, 1); pass(steamS, cam, steamT);
      // 3. this side, prepared
      const A = ss(.66, .84, e); if (A > 0) drawFront(o, t, ang, lamp, A, .5 * (1 - lampBase));
      // 4. the window
      renderer.setRenderTarget(null); renderer.setClearColor(0x2a2219, 1); renderer.clear(); show.visible = ang > 0;
      renderer.render(front, cam); if (u.uVeil.value > 0) renderer.render(over, cam); if (A > 0) renderer.render(nearS, cam);
    },
    size() { Lkey = ''; },
    end() { rt.dispose(); softs.flat().forEach((q) => q.dispose()); for (const q of [full, steamT, rubT, tower, grain, soft, atlas, stillT, sheetT]) q.dispose(); },
  };
  paintStill(layout(safe)); for (const [q, on, at] of [[world, worldCam, rt], [blurS, cam, softs[0][0]], [smallS, cam, rt], [rubS, cam, rubT], [steamS, cam, steamT], [plateS, cam, tower], [front, cam], [over, cam], [nearS, cam]]) { await kit.warm(renderer, q, on, at ?? null); if (signal.aborted) return api; }
  return api;
}
