// Song 05, "Out by Six". A family has dinner while their house is driven off on a truck. Nobody mentions it, except the alphabet soup.
// One picture, seen from above, drawn by three.js: 1 = the radius of the bowl, (0,0) = its middle, y up. README.md says how it hangs together.
export const arrives = 'own';
const DEEP = .34, BRIM = .9;                                                        // how deep the bowl is, and the radius the soup has when it is full
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, step = (a, b, x) => ease((x - a) / (b - a));
const keys = (K) => (t) => { let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; const a = K[i], b = K[i + 1] ?? a, k = b === a ? 0 : ease((t - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => mix(v, b[j + 1], k)); };   // [[second, value, ...], ...]

// ---------------------------------------------------------------- what the house does (seconds of the song)
const LEAN = keys([[0, 0, 0], [24.4, 0, 0], [26.3, .08, .10], [28.7, .07, .10], [30.6, 0, 0], [66.2, 0, 0], [67.6, .07, -.02], [69.2, .02, -.09], [70.8, -.08, -.02], [72.4, -.04, .07], [74.2, 0, 0],
  [117.6, 0, 0], [118.9, .08, -.02], [120.4, .02, -.10], [121.6, -.09, -.02], [123.2, -.04, .08], [124.6, 0, 0], [125.1, .02, 0], [127.2, -.235, .03], [129.8, -.22, -.02], [131.2, .10, 0], [133.5, -.05, .05], [136, .03, -.05], [140, 0, .06], [146, .07, -.03], [152, -.07, .02], [158, .03, .05], [161, 0, 0],
  [190.2, 0, 0], [190.8, 0, .17], [191.8, .02, .18], [192.05, 0, 0]]);              // where the soup leans of itself; the bass pushes on top of that
const LEVEL = keys([[0, -.03], [14, -.035], [47, -.06], [92, -.085], [110, -.1], [131, -.115], [161, -.145], [190, -.175], [204, -.19], [213, -.21], [229, -.228], [249, -.235]]);
const PALM = [65.1, 116.1, 160.75], DRIVE = keys([[0, 0], [2, .1], [4, .5], [14, .6], [22, .7], [26, 1], [186, 1], [191.6, .7], [192.1, 0]]);                                                        // the engine

// ---------------------------------------------------------------- the noodles: one round stroke, so every letter is a line and its thickness
const arc = (x, y, rx, ry, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const w = (a + (b - a) * i / n) * Math.PI / 180; return [x + rx * Math.cos(w), y + ry * Math.sin(w)]; });
const GLYPH = {
  A: [.8, [[0, 0], [.4, 1], [.8, 0]], [[.15, .34], [.65, .34]]], B: [.62, [[0, 0], [0, 1], ...arc(.32, .755, .27, .245, 90, -90), [0, .51]], [[.3, .51], ...arc(.34, .255, .29, .255, 90, -90), [0, 0]]],
  C: [.76, arc(.44, .5, .44, .5, 48, 312, 22)], D: [.74, [[0, 0], [0, 1], ...arc(.26, .5, .48, .5, 90, -90, 18), [0, 0]]], E: [.6, [[.6, 1], [0, 1], [0, 0], [.6, 0]], [[0, .52], [.5, .52]]], F: [.58, [[.58, 1], [0, 1], [0, 0]], [[0, .52], [.48, .52]]],
  G: [.82, [...arc(.45, .5, .45, .5, 48, 345, 24), [.86, .44], [.52, .44]]], H: [.68, [[0, 0], [0, 1]], [[.68, 0], [.68, 1]], [[0, .52], [.68, .52]]], I: [0, [[0, 0], [0, 1]]], J: [.46, [[.46, 1], [.46, .27], ...arc(.2, .25, .26, .25, 0, -160)]],
  K: [.64, [[0, 0], [0, 1]], [[.62, 1], [.03, .44]], [[.2, .6], [.66, 0]]], L: [.54, [[0, 1], [0, 0], [.54, 0]]], M: [.88, [[0, 0], [.06, 1], [.44, .28], [.82, 1], [.88, 0]]], N: [.7, [[0, 0], [0, 1], [.7, 0], [.7, 1]]],
  O: [.88, arc(.44, .5, .44, .5, 0, 360, 28)], P: [.6, [[0, 0], [0, 1], ...arc(.31, .73, .29, .27, 90, -90), [0, .46]]], Q: [.9, arc(.44, .5, .44, .5, 0, 360, 28), [[.55, .28], [.86, -.04]]], R: [.64, [[0, 0], [0, 1], ...arc(.31, .74, .29, .26, 90, -90), [0, .48]], [[.3, .48], [.64, 0]]],
  S: [.62, [...arc(.32, .745, .29, .255, 40, 268, 16), ...arc(.31, .25, .31, .25, 86, -150, 16)]], T: [.72, [[0, 1], [.72, 1]], [[.36, 1], [.36, 0]]], U: [.68, [[0, 1], [0, .33], ...arc(.34, .33, .34, .33, 180, 360, 16), [.68, 1]]], V: [.76, [[0, 1], [.38, 0], [.76, 1]]],
  W: [1.02, [[0, 1], [.24, 0], [.51, .78], [.78, 0], [1.02, 1]]], X: [.68, [[0, 0], [.68, 1]], [[0, 1], [.68, 0]]], Y: [.72, [[0, 1], [.36, .48], [.72, 1]], [[.36, .48], [.36, 0]]], Z: [.64, [[0, 1], [.64, 1], [0, 0], [.64, 0]]], "'": [0, [[.02, 1], [-.02, .8]]],
};
const NAMES = Object.keys(GLYPH), CELL = 1.6, ACROSS = 7, DOWN = 4, GAP = .37, SPACE = .62;
async function noodles(THREE, kit, S = 112) {                                                  // for every point: the way to the nearest point of the line. Its length is the distance, its direction the slope of a round noodle
  const W = ACROSS * S, H = DOWN * S, d = new Uint16Array(W * H * 4), half = THREE.DataUtils.toHalfFloat, one = half(1);
  for (const [g, n] of NAMES.entries()) { if (g % 2 === 1) await kit.breathe();      // in pieces: the scene before this one is playing
    const [wide, ...lines] = GLYPH[n], segs = []; for (const l of lines) for (let i = 0; i < l.length - 1; i++) segs.push([l[i][0] - wide / 2, l[i][1] - .5, l[i + 1][0] - wide / 2, l[i + 1][1] - .5]);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = ((i + .5) / S - .5) * CELL, y = ((j + .5) / S - .5) * CELL; let sx = 0, sy = 0, sw = 0, near = 9;
      for (const [ax, ay, bx, by] of segs) { const ux = bx - ax, uy = by - ay, k = clamp(((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy)), vx = x - ax - ux * k, vy = y - ay - uy * k, l = Math.hypot(vx, vy), w = Math.exp(-l * 60); near = Math.min(near, l); sx += vx * w; sy += vy * w; sw += w; }
      let vx = 1, vy = 1; if (sw > 1e-30) { vx = sx / sw; vy = sy / sw; } const o = ((Math.floor(g / ACROSS) * S + j) * W + (g % ACROSS) * S + i) * 4; d[o] = half(vx); d[o + 1] = half(vy); d[o + 2] = half(near); d[o + 3] = one;
    }
  }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const clean = (w) => w.toUpperCase().replace(/[^A-Z']/g, '');
function layout(words, R, most, up = 0, floor = -9, only = -1) {                                                   // breaks the words into rows that fill a round bowl with the largest letters
  const W = words.map((w) => { let x = 0; const at = [...w].map((c) => { const g = GLYPH[c][0], m = x + g / 2; x += g + GAP; return m; }); return { at, w: x - GAP }; }), n = words.length; let best = null;
  const STEP = 1.5;
  for (let m = only < 0 ? 0 : only; m < (only < 0 ? 1 << (n - 1) : only + 1); m++) {
    const rows = [[0]]; for (let i = 1; i < n; i++) (m >> (i - 1)) & 1 ? rows.push([i]) : rows.at(-1).push(i); if (rows.length > 5) continue;
    const wide = rows.map((r) => r.reduce((a, i) => a + W[i].w, 0) + (r.length - 1) * (SPACE + GAP)), ys = rows.map((_, k) => ((rows.length - 1) / 2 - k) * STEP); let lo = 0, hi = most;
    for (let n = 0; n < 18; n++) { const s = (lo + hi) / 2; ys.every((y, k) => Math.hypot(wide[k] / 2 + .1, 0) * s < R && Math.hypot((wide[k] / 2 + .1) * s, Math.abs(up + y * s) + .6 * s) <= R && up + (y - .6) * s >= floor) ? lo = s : hi = s; }
    const s = lo, even = Math.max(...wide) / (wide.reduce((a, b) => a + b) / wide.length), q = s * (1 - .05 * (even - 1)) - rows.length * 1e-4; if (!best || q > best.q) best = { q, s, rows, wide };
  }
  const at = []; best.rows.forEach((r, k) => { let x = -best.wide[k] / 2; for (const i of r) { W[i].at.forEach((a, j) => at.push({ word: i, j, c: words[i][j], x: (x + a) * best.s, y: up + ((best.rows.length - 1) / 2 - k) * STEP * best.s })); x += W[i].w + SPACE + GAP; } });
  return { s: best.s, at };
}

// ---------------------------------------------------------------- shaders
const COMMON = `precision highp float;
uniform vec4 uView; uniform vec3 uEye; uniform vec2 uRoll, uLamp, uPx; uniform float uLampK, uT, uGrain; uniform vec4 uSw[3];`;
const PLACE = COMMON + `
vec4 place(vec2 p, float z){ vec2 q = (p - uEye.xy) / (1. - z / uEye.z) + uEye.xy; q = vec2(q.x * uRoll.x - q.y * uRoll.y, q.x * uRoll.y + q.y * uRoll.x); return vec4(q * uView.xy + uView.zw, 0., 1.); }`;
const LIGHT = COMMON + `
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
vec3 sweep(vec2 p){ vec3 s = vec3(0.);
  for (int i = 0; i < 3; i++) { if (uSw[i].z <= 0.) continue; vec2 q = p - uSw[i].xy; q.x += q.y * .34; vec2 a = abs(q); float w = uSw[i].w, m = smoothstep(1. + w, 1. - w, a.x) * smoothstep(1.25 + w, 1.25 - w, a.y);
    m *= 1. - .8 * smoothstep(.05 + w * .5, .02, a.x); m *= 1. - .8 * smoothstep(.045 + w * .5, .02, abs(a.y - .42)); s += (m + .1 * exp(-dot(q, q) * .5)) * uSw[i].z; }
  return s * vec3(1., .49, .105); }
float lampAt(vec2 p){ vec2 d = p - uLamp; return uLampK * (.28 + .88 * exp(-dot(d, d) * .23)) * (1. - .92 * smoothstep(1.95, 2.75, abs(p.x))); }
vec3 lit(vec3 c, vec2 p){ return c * (lampAt(p) + sweep(p) * 1.45); }
vec4 done(vec3 c, float a){ c = c / (1. + max(0., max(c.r, max(c.g, c.b)) - .82) * .55); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); c += (hash(gl_FragCoord.xy + uGrain * 71.) - .5) * .022; return vec4(c, a); }`;
const QUAD = PLACE + `
attribute vec3 position; varying vec2 vP; uniform vec4 uBox; void main(){ vP = uBox.xy + position.xy * uBox.zw; gl_Position = place(vP, 0.); }`;

const TABLE = LIGHT + `
varying vec2 vP; uniform sampler2D uMap; uniform vec4 uDrop[8]; uniform float uBowlDark;
void main(){
  vec2 uv = vec2(vP.x * 425. / 1920. + .4844, vP.y * 425. / 1088. + .4945); vec3 c = texture2D(uMap, uv).rgb;
  float out1 = max(abs(uv.x - .5) - .5, 0.); c *= exp(-out1 * 9.); 
  vec2 s = vP - (vec2(.07, -.10) - uLamp * .13); float r = length(s); c *= 1. - .86 * smoothstep(1.26, .93, r) * uBowlDark; c *= 1. - .25 * smoothstep(1.7, .9, r);
  for (int i = 0; i < 8; i++) { vec2 d = vP - uDrop[i].xy; float R = uDrop[i].z; if (R <= 0.) continue; float an = atan(d.y, d.x), a = length(d) / R / (1. + .10 * sin(an * 2. + float(i) * 2.) + .06 * sin(an * 3. + float(i)) + .025 * sin(an * 7.)); float m = smoothstep(1.06, .90, a); vec3 k = mix(vec3(.24, .034, .003), vec3(.40, .10, .012), smoothstep(.55, 1., a)); k += vec3(.75, .42, .2) * smoothstep(.20, .02, length((d / R - vec2(-.12, .38)) * vec2(.7, 1.6))) * .55; c = mix(c * (1. - .35 * smoothstep(1.35, 1., a)), k, m * .96); }
  gl_FragColor = done(lit(c, vP), 1.);
}`;

const RINGS = 10;
const BOWL = LIGHT + `
varying vec2 vP; uniform sampler2D uMap, uTide, uTownA, uTownB, uBefore; uniform vec2 uTilt, uLampIn; uniform float uLevel, uShake, uShakeAge, uHum, uClear, uMapHere;
uniform vec4 uRing[${RINGS}]; uniform vec4 uA, uB; uniform vec3 uAv, uBv; uniform float uVid; uniform vec3 uBef; uniform vec2 uDrift; uniform float uTurn;
float china(float r){ return ${DEEP.toFixed(3)} * (pow(r / ${BRIM.toFixed(3)}, 3.) - 1.); }
vec3 town(sampler2D m, vec4 u, vec3 v, float vid, vec2 e, float once){ vec2 q = vec2(u.x + e.x * u.y, v.x + e.y * u.z); vec4 c = texture2D(m, q, -.3); if (vid > .5) c = vec4(mix(c.rgb / 12.92, pow((c.rgb + .055) / 1.055, vec3(2.4)), step(.04045, c.rgb)), 1.); float s = smoothstep(0., .06, q.y) * smoothstep(1., .94, q.y); s *= mix(1., smoothstep(0., .08, q.x) * smoothstep(1., .92, q.x), once); return c.rgb * c.a * s * u.w; }
void main(){
  float r = length(vP); if (r > 1.004) discard; vec2 dir = vP / max(r, 1e-4);
  vec3 dish = texture2D(uMap, vP / 2.02 + .5).rgb;
  // the soup: a leaning plane, one ring for every string that was plucked, a shiver from the rim for the heel, the engine
  vec2 g = uTilt; float h = 0.;
  for (int i = 0; i < ${RINGS}; i++) { vec4 q = uRing[i]; if (q.w <= 0.) continue; vec2 d = vP - q.xy; float l = length(d) + 1e-4, x = l - q.z * .62, e = q.w * exp(-x * x * 160.) / (1. + l * 1.2); float c = cos(x * 58.), s = sin(x * 58.); h += e * c * .004; g += d / l * e * s * -.24; }
  float sh = uShake * exp(-uShakeAge * 5.5); g += dir * sin(r * 74. - uShakeAge * 46.) * sh * .16 * smoothstep(.05, .5, r);
  vec2 w = vP * 23. + uDrift * 9.; g += uHum * .05 * vec2(sin(w.x + 1.7 * sin(w.y * .8 + uT * 31.)) , cos(w.y * 1.1 + 1.4 * sin(w.x * .9 - uT * 27.)));
  float z = uLevel + dot(uTilt, vP) + h, deep = z - china(r);
  // the china that is not under soup any more: where the soup has been there is a crooked red line
  float ang = atan(vP.y, vP.x) / 6.28318, tide = texture2D(uTide, vec2(ang, .5)).r, nz = .030 * (vn(vP / max(r, .01) * 3.3 + 9.) - .5) + .012 * (vn(vP / max(r, .01) * 11.) - .5);
  float td = tide + nz - r; float film = smoothstep(0., .012, td) * (.05 + .10 * vn(vP * 7.) + 1.05 * exp(-td * 85.) + .22 * exp(-max(deep * -1., 0.) * 30.)); dish *= exp(-min(film, 1.1) * uClear * vec3(.55, 2.5, 4.2));
  dish *= .80 + .20 * smoothstep(.55, .95, r) - .16 * smoothstep(.88, .80, r) * smoothstep(-.5, .8, dot(dir, normalize(uLamp + vec2(.05, .35))));
  vec3 c = lit(dish, vP);
  if (deep > 0.) {
    float body = 1. - exp(-deep * 26.); vec3 through = exp(-deep * vec3(16., 70., 150.)); vec3 soup = mix(vec3(.40, .052, .007), vec3(.108, .0070, .0011), body);
    vec2 e = vP + g * 1.55; float Lk = lampAt(vP);
    soup *= .72 + .55 * clamp(.5 + dot(g, vec2(.2, 1.)) * 1.4, 0., 1.); vec3 s = dish * through * lampAt(vP) + soup * (1. - through) * Lk;
    s += soup * sweep(vP) * 1.3;
    // little eyes of fat, in drifts, and crumbs of green
    vec2 dp = vP + uDrift * .5 + g * .06; float thick = vn(dp * 2.1 + 4.) ; for (int k = 0; k < 2; k++) { vec2 f = dp * (k == 0 ? 8.5 : 17.) + float(k) * 5.3, id = floor(f), o = vec2(hash(id), hash(id + 7.3)) * .56 + .22; float big = hash(id + 3.1), fr = .05 + .17 * big * big, fd = length((f - id - o) * vec2(1., 1. + .3 * hash(id + 9.))) / fr, on = step(.80 - thick * .55, hash(id + 1.7)) * smoothstep(0., .05, deep);
      float eye = smoothstep(1.08, .92, fd) * on; s = mix(s, s * vec3(1.35, 1.7, 1.2) + vec3(.03, .010, .001) * Lk, eye * .75); s += eye * vec3(.30, .12, .02) * smoothstep(.70, .95, fd) * (.25 + .75 * smoothstep(-.3, .9, dot(normalize(f - id - o + 1e-4), vec2(.1, 1.)))) * .55 * Lk; }
    { vec2 f = dp * 13. + 31.7, id = floor(f), o = vec2(hash(id + 2.), hash(id + 5.)) * .6 + .2, q = f - id - o; float an = hash(id + 8.) * 6.3; q = vec2(q.x * cos(an) - q.y * sin(an), q.x * sin(an) + q.y * cos(an)); float m = smoothstep(.075, .05, length(q * vec2(1., 2.1))) * step(.86, hash(id + 6.)); s = mix(s, vec3(.035, .038, .006) * Lk, m * .8); }
    s *= .86 + .28 * vn(dp * 5.) * (.6 + .4 * vn(dp * 31.));
    // what the soup mirrors: the town that goes by, the lamp over the table, the street lamps
    vec3 up = vec3(0.); vec2 eB = vP + uTilt * .9 + (g - uTilt) * .20; vec2 eb = vP + uTilt * 1.2 + (g - uTilt) * .42; vec2 et = vec2(eb.x * cos(uTurn) - eb.y * sin(uTurn), eb.x * sin(uTurn) + eb.y * cos(uTurn));
    if (uA.w > 0.) up += town(uTownA, uA, uAv, 0., et, 0.); if (uB.w > 0.) { float ow = uBv.y; up = up * (1. - ow) + town(uTownB, uB, uBv, 1. > uVid ? 0. : uVid, vec2(eB.x * cos(uTurn) - eB.y * sin(uTurn), eB.x * sin(uTurn) + eB.y * cos(uTurn)), 1.); }
    s = s * (1. - .35 * clamp(max(up.r, up.g) * 1.5, 0., 1.)) + up * vec3(1.15, .52, .25) * (.55 + .45 * body);
    vec2 l = e - uLampIn; float ll = dot(l, l), sp = hash(floor(vP * 330.)); s += uLampK * (vec3(1., .74, .42) * (exp(-ll * 420.) * 2.2 + exp(-ll * 60.) * (.30 + .16 * sp)) + vec3(1., .40, .13) * exp(-ll * 9.) * .06);
    for (int i = 0; i < 3; i++) { if (uSw[i].z <= 0.) continue; vec2 q = e - vec2(uSw[i].x * .8, .12); s += vec3(1., .42, .09) * uSw[i].z * (exp(-dot(q, q) * 90.) * 1.6 + exp(-abs(q.y) * 30. - q.x * q.x * 5.) * .28 + exp(-dot(q, q) * 9.) * .22); }
    float edge = exp(-deep * 90.); s += vec3(.55, .16, .03) * edge * Lk * (.55 + .45 * dot(dir, vec2(.5, -.8))); s += vec3(1., .72, .4) * smoothstep(.55, 1., edge) * .35 * Lk * smoothstep(.2, .95, dot(dir, vec2(.5, -.86)));
    if (uBef.x > 0.) { vec2 q = gl_FragCoord.xy / uPx + g * uBef.z; vec3 b = texture2D(uBefore, q).rgb; vec3 t = s * .55 + b * vec3(1.25, .42, .2) * .62; s = mix(s, mix(t, b, uBef.y), uBef.x); }
    c = mix(c, s, smoothstep(0., .006, deep));
  }
  gl_FragColor = done(c, smoothstep(1.004, .996, r));
}`;

const LETTER_V = PLACE + `
attribute vec3 position; attribute vec4 aA, aB, aC; varying vec2 vUv, vQ, vW; varying vec4 vB, vC; varying vec2 vR;
void main(){ vec2 q = position.xy * ${CELL.toFixed(2)}, r = vec2(cos(aA.z), sin(aA.z)); vQ = q; vR = r; vec2 p = aA.xy + vec2(q.x * r.x - q.y * r.y, q.x * r.y + q.y * r.x) * aA.w; vW = p; vB = aB; vC = aC;
  float g = aB.x; vec2 cell = vec2(mod(g, ${ACROSS}.), floor(g / ${ACROSS}.)); vUv = (cell + position.xy + .5) / vec2(${ACROSS}., ${DOWN}.); gl_Position = place(p, aB.w); }`;
const LETTER_F = LIGHT + `
varying vec2 vUv, vQ, vW, vR; varying vec4 vB, vC; uniform sampler2D uGlyph;
void main(){
  vec3 v3 = texture2D(uGlyph, vUv).xyz; vec2 v = v3.xy; float d = v3.z; v *= d / max(length(v), 1e-4); float w = .112 * (1. + .10 * sin(vQ.x * 5. + vB.x * 1.7) * sin(vQ.y * 4. + vC.x)) * vC.y, px = length(vec2(dFdx(vQ.x), dFdy(vQ.x))) * .75 + 1e-4, a = smoothstep(w + px, w - px, d), sub = vB.y, al = vB.z;
  float halo = smoothstep(w * 1.75, w * .8, d) * .62 * (1. - .6 * sub); if (max(a, halo) * al < .004) discard;
  vec2 n = v / w; n = vec2(n.x * vR.x - n.y * vR.y, n.x * vR.y + n.y * vR.x); float nz = sqrt(max(0., 1. - dot(n, n) * .92)); vec3 N = normalize(vec3(n, nz + .15));
  vec3 L = normalize(vec3(uLamp + vec2(.0, .55) - vW, 1.5)); float df = clamp(dot(N, L) * .5 + .5, 0., 1.);
  vec3 c = vec3(.93, .70, .40) * (.24 + .95 * df * df); c = mix(c, vec3(.60, .13, .03), smoothstep(.62, 1., dot(n, n)) * .62); c *= mix(vec3(1.), vec3(1.08, 1.0, .9), vC.z);
  vec3 H = normalize(L + vec3(0., 0., 1.)); float sp = pow(max(dot(N, H), 0.), 70.); c = c * (lampAt(vW) * 1.04 + sweep(vW) * 1.5); c += vec3(1., .86, .62) * sp * .55 * uLampK * (1. - sub);
  vec3 red = vec3(.135, .010, .003) * lampAt(vW); c = mix(c, mix(red, c * vec3(.95, .26, .08), .36), min(1., sub * 1.15));
  float aa = max(a, halo * (1. - a)); vec3 o = mix(vec3(.055, .004, .001), c, a); gl_FragColor = done(o, aa * al * (1. - .30 * sub));
}`;

const CUT_V = PLACE + `
attribute vec3 position; uniform vec4 uAt; uniform vec4 uSize; uniform float uShadow, uZ; varying vec2 vUv, vP;
void main(){ vec2 q = (position.xy - uSize.zw) * uSize.xy; float c = cos(uAt.z), s = sin(uAt.z); vec2 p = uAt.xy + vec2(q.x * c - q.y * s, q.x * s + q.y * c) * uAt.w; p += uShadow * (uZ + .07) * ((p - uLamp) * .30 + vec2(.10, -.20)); vP = p; vUv = position.xy + .5; gl_Position = place(p, uShadow > .5 ? 0. : uZ); }`;
const CUT_F = LIGHT + `
varying vec2 vUv, vP; uniform sampler2D uMap; uniform float uShadow, uZ, uAlpha, uGain, uFade, uMark; uniform vec4 uMilk;
void main(){ if (uShadow > .5) { float a = texture2D(uMap, vUv, 2.4 + uZ * 9.).a; gl_FragColor = vec4(0.012, .006, .004, a * .80 * uAlpha * (1. - .5 * uZ)); return; }
  vec4 m = texture2D(uMap, vUv, uMark > .5 ? 2.6 : 0.); if (m.a < .01) discard; if (uMark > .5) { gl_FragColor = done(lit(vec3(.10, .17, .17) + sweep(vP) * .06, vP), smoothstep(.25, .9, m.a) * .42 * uAlpha * smoothstep(-1.60, -1.56, vP.x + vP.y * .03)); return; }
  if (uMilk.x > 0.) { vec2 d = vUv - .5 - uMilk.yz * .25; float rr = mix(.08, .252, sqrt(uMilk.x)), l = length(d); vec3 k = vec3(.50, .43, .33) * (1. - .35 * smoothstep(rr - .06, rr, l)) + vec3(.35, .28, .18) * smoothstep(.09, .02, length(d - vec2(.07, .11) - uMilk.yz)); m.rgb = mix(m.rgb * (1. - .4 * smoothstep(rr + .05, rr, l)), k, smoothstep(rr, rr - .015, l)); } m.rgb *= 1. - smoothstep(.60, .99, uFade > 0. ? vUv.x : 1. - vUv.x) * abs(uFade); if (uFade != 0.) m.rgb *= smoothstep(0., .16, vUv.y); gl_FragColor = done(lit(m.rgb * uGain, vP), m.a * uAlpha); }`;

// what he sees when he looks up, and the blink before and after it
const UP_V = `precision highp float; attribute vec3 position; varying vec2 vS; void main(){ vS = position.xy * 2.; gl_Position = vec4(vS, 0., 1.); }`;
const UP_F = LIGHT + `
varying vec2 vS; uniform sampler2D uMap; uniform vec4 uFit; uniform float uShow, uLid, uWarm, uVid;
void main(){ vec3 c = vec3(.012, .005, .003); float a = 0.; if (uShow > 0.) { vec2 q = vS * uFit.zw + uFit.xy; c = texture2D(uMap, q).rgb; if (uVid > .5) c = mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); c *= 1.04 + uWarm * vec3(.25, .10, .02); a = 1.; }
  float bend = .22 * (1. - vS.x * vS.x), y = abs(vS.y + .08), lid = mix(1.5, -.35, uLid) + bend * uLid; float d = smoothstep(lid - .10 * uLid - .001, lid + .10 * uLid + .02, y) * step(.001, uLid);
  if (a < .5 && d < .002) discard; gl_FragColor = done(mix(c, vec3(.010, .003, .002), d), max(a, d)); }`;
const SPILT = [[127.25, -1.13, .22, .05], [127.5, -1.21, -.08, .085], [127.8, -1.34, .09, .035], [133.6, 1.15, .46, .045], [143.6, 1.24, -.36, .06], [147.6, -1.17, -.52, .04], [153.97, .95, .74, .05], [160.75, 1.18, .78, .07]];      // drops on the cloth: second, place, size. They stay
const PAN = keys([[0, 0, 0], [33.6, 0, 0], [35.4, -.34, .16], [40, -.34, .14], [41.6, -.40, -.16], [43.4, -.38, -.16], [44.6, .42, 0], [46.2, .40, 0], [47.6, 0, 0], [66.8, 0, 0], [68, .28, .06], [69.7, .12, -.10], [71.2, -.20, -.10], [73, -.24, .08], [74.8, 0, 0], [85, 0, 0], [86.4, .36, 0], [88.6, .36, 0], [90, 0, 0], [103.8, 0, 0], [105.2, -.34, -.20], [107.6, -.34, -.20], [109.6, 0, 0], [118, 0, 0], [119.2, .28, .06], [120.8, .10, -.10], [122.4, -.22, -.08], [124.2, -.22, .08], [125.6, -.06, 0], [128, -.26, 0], [131, 0, 0], [136.4, 0, 0], [137.6, -.18, .08], [139.6, -.18, .08], [141.6, 0, 0],
  [160.4, 0, 0], [161.4, -.34, .16], [164, -.30, .14], [166, -.36, .16], [169.4, -.36, .16], [170.6, .42, 0], [172.4, .42, 0], [173.4, -.38, -.16], [175.8, -.38, -.16], [177.6, 0, 0], [249, 0, 0]]);      // where he looks without lifting his head
const GLANCES = [[203.92, 205.62, 'up1b.webp'], [214.3, 216.12, 'up2.webp'], [219.98, 222.68, 'up3.webp']];

export default async function scene({ root, kit, size, safe, song, signal }) {
  const N = await kit.notes(), { THREE, renderer } = await kit.three(), rnd = kit.random(505); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.autoClear = false;
  const T1 = N.length, HZ = 30, FR = Math.ceil(T1 * HZ) + 2, list = await kit.json('media.json'), tex = async (f) => (f in list ? kit.texture(f) : null);

  // ---- the house, worked out once for the whole song: where the soup leans, where the lamp hangs, how far up the china the soup has been
  const house = new Float32Array(FR * 4), A = 128, TH = 10, tide = new Uint16Array(Math.ceil(T1 * TH + 2) * A);
  { let x = 0, y = 0, vx = 0, vy = 0, lx = 0, ly = 0, ux = 0, uy = 0, bi = 0; const B = N.parts.bass, dt = 1 / 120, live = [], half = THREE.DataUtils.toHalfFloat, most = new Float32Array(A); let ti = 0;
    for (let k = 0, f = 0; f < FR; k++) {
      const t = k * dt; if (k % 1500 === 1499) await kit.breathe(); if (k % 4 === 0) { house.set([x, y, lx, ly], f * 4); f++; }
      if (t * TH >= ti && ti * A < tide.length) { const L = LEVEL(t)[0]; for (let a = 0; a < A; a++) { const w = (a + .5) / A * 2 * Math.PI, s = x * Math.cos(w) + y * Math.sin(w); let r = .85; for (let i = 0; i < 9; i++) r = BRIM * Math.cbrt(Math.max(.02, 1 + (L + s * r) / DEEP)); most[a] = Math.max(most[a], Math.min(r, .985)); tide[ti * A + a] = half(most[a]); } ti++; }
      while (bi < B.length && B[bi][0] <= t) live.push(B[bi++]); let fx = 0, fy = 0; const go = DRIVE(t)[0], wild = t > 131 && t < 160.7 ? 1.7 : 1;
      for (let i = live.length - 1; i >= 0; i--) { const n = live[i], age = t - n[0]; if (age > 1.2) { live.splice(i, 1); continue; } const e = n[3] * Math.exp(-age / .2) * go * wild; fx += e * (n[2] % 2 ? 1 : -1) * 1.5; fy += e * ((n[2] % 3) - 1) * .7; }
      const [bx, by] = LEAN(t), w2 = 21, z = t > 194.2 ? 2.1 : t > 192 ? .5 : 1.15; vx += dt * (w2 * (bx - x) - 2 * z * vx + fx); vy += dt * (w2 * (by - y) - 2 * z * vy + fy); x += vx * dt; y += vy * dt;
      ux += dt * (5.2 * (bx * 1.7 + fx * .12 - lx) - 1.1 * ux); uy += dt * (5.2 * (by * 1.7 + fy * .12 - ly) - 1.1 * uy); lx += ux * dt; ly += uy * dt;
    } while (ti * A < tide.length) { for (let a = 0; a < A; a++) tide[ti * A + a] = half(most[a]); ti++; } }
  const at = (t) => { const p = clamp(t * HZ, 0, FR - 1.001), i = Math.floor(p), k = p - i, g = (j) => mix(house[i * 4 + j], house[i * 4 + 4 + j], k); return { x: g(0), y: g(1), lx: g(2), ly: g(3) }; };
  const edge = (t, w) => { const h = at(t), s = h.x * Math.cos(w) + h.y * Math.sin(w); let r = .85; for (let i = 0; i < 6; i++) r = BRIM * Math.cbrt(Math.max(.02, 1 + (LEVEL(t)[0] + s * r) / DEEP)); return r; };

  // ---- every letter that is ever sung, with the seconds of its life
  await kit.breathe(); const letters = [], words = []; const lines = N.lines;
  function put(L, lines, opt = {}) {                                                 // L: [{ text, from, to }] words
    const t = L.map((w) => clean(w[2])), room = opt.room ?? .74, { s, at } = layout(t, room, opt.most ?? .30, opt.up, opt.floor, opt.only), end = opt.leave, soon = opt.soon;
    at.forEach((q) => {
      const w = L[q.word], come = w[0] - (opt.quick ? .3 : .5) - rnd() * .16, there = Math.min(w[0] + .05 + q.j * .025, w[0] + .3), a = rnd() * 6.283, up = Math.sin(a), ra = Math.atan2(up * 1.35, Math.cos(a) * .9), l = rnd() < .3;
      letters.push({ c: NAMES.indexOf(q.c), x: q.x, y: q.y, s, rot: (rnd() - .5) * .2, come, there, on: w[0], off: w[1], end: Math.min(end, soon ? Math.max(w[1] + .3, soon - .85) : 1e9) + rnd() * .16, a: ra, r: .70 + rnd() * .12, spin: (rnd() - .5) * 5, word: q.word, line: opt.line, born: l ? come - 3 - rnd() * 3.5 : come - .1, die: end + .9 + (rnd() < .22 ? 3 * rnd() : 0), mid: at.filter((o) => o.word === q.word).reduce((a, o, i, l) => a + o.x / l.length, 0), a2: Math.atan2(q.y + (rnd() - .5) * .3, q.x + (rnd() - .5) * .3), k: rnd(), j: letters.length, ...opt.more });
    });
  }
  lines.forEach((l, i) => { const a = l.words[0][0], b = l.words.at(-1)[1], next = lines[i + 1]?.words[0][0] ?? 1e9; const high = b > 91.8 && b < 104 || b > 84 && b < 86 ? { up: .36, floor: .0 } : {};                    // the man at the gate needs the lower half of the soup
    put(l.words, null, { ...high, ...(/hello/.test(l.text) ? { only: 42 } : {}), line: i, soon: next - b < .75 ? next : 0, quick: a - (lines[i - 1]?.words.at(-1)[1] ?? -9) < .35, leave: Math.min(b + 1.5, Math.max(b - .02, next - .5)), room: .9 * Math.cbrt(1 + LEVEL(a)[0] / DEEP) - .09 }); });
  // the wild passage: what the noodles try to say. One letter for every fingertip on the wood; the M is eaten, the second try is LOOK UP, on four knuckles and two fingertips
  const TRY = [132.09, 132.22, 132.84, 133.59, 133.72, 133.84, 134.22, 134.35, 134.59, 134.97, 135.09], TRY2 = [147.59, 147.84, 148.09, 148.34, 148.6, 148.71], EATEN = 138.15;
  const spell = (text, hits, end, most, from) => { const w = text.split(' '), { s, at } = layout(w, .70, most); at.forEach((q, i) => { const a = i * 2.4 + 1; letters.push({ c: NAMES.indexOf(q.c), x: q.x, y: q.y, s, rot: (rnd() - .5) * .3, come: hits[i] - .32, there: hits[i] + .02, on: hits[i], off: hits[i], end: end[i] ?? end[0], a, r: .72, spin: (rnd() - .5) * 7, born: from + rnd() * 1.2, die: (end[i] ?? end[0]) + 1.6 + rnd() * 2, a2: a + 1.5, k: rnd(), j: letters.length, say: text, i }); }); };
  spell('WE ARE MOVING', TRY, [142.84, 142.97, 143.6, 142.97, 143.6, 200, 144.09, 142.84, 144.85, 143.6, 144.09], .36, 126.5); spell('LOOK UP', TRY2, [153.97, 154.03, 154.09, 154.47, 153.97, 154.47], .46, 143.5);
  const M = letters.find((q) => q.say === 'WE ARE MOVING' && q.i === 5); M.die = 0;
  // the last line stands there as it was at the beginning, and then OUT has to make room for HERE
  { const first = letters.filter((q) => q.line === 0), last = letters.filter((q) => q.line === lines.length - 1), W = lines.at(-1).words; let n = 0; const shrink = .9;
    const word = (q) => q.word; letters.splice(0, letters.length, ...letters.filter((q) => q.line !== lines.length - 1));
    first.forEach((q) => { const back = 229.45 + n++ * .19, out = word(q) === 5; letters.push({ ...q, x: q.x * shrink, y: q.y * shrink, s: q.s * shrink, come: back - .5, there: back + .3, born: 226.5 + rnd() * 2, on: out ? 999 : W[word(q)][0], off: out ? 999 : W[word(q)][1], end: out ? W[5][0] - .5 + rnd() * .12 : 999, die: out ? 242 : 999, a2: -1.9 + rnd() * .7, r2: .5, j: letters.length, last: true }); });
    const o = first.filter((q) => word(q) === 5), cx = (o[0].x + o.at(-1).x) / 2 * shrink, y = o[0].y * shrink, s = o[0].s * shrink, h = layout(['HERE'], 9, 1).at, f = s * .93;
    h.forEach((q, i) => letters.push({ ...o[0], c: NAMES.indexOf(q.c), x: cx + q.x * f, y, s: f, rot: (rnd() - .5) * .14, come: W[5][0] - .42 + i * .03, there: W[5][0] + .06 + i * .04, on: W[5][0], off: W[5][1], end: 999, die: 999, born: 231 + rnd(), a: -.9 + i * .22, r: .5, spin: 2, k: rnd(), j: letters.length, last: true })); }
  // noodles that never get into a word: they jump on whatever hits the wood
  for (let i = 0; i < 30; i++) letters.push({ storm: 1, c: Math.floor(rnd() * 26), s: .15 + rnd() * .05, a: rnd() * 6.283, r: .30 + .5 * Math.sqrt(rnd()), rot: rnd() * 6.28, spin: rnd() - .5, born: 126 + rnd() * 4, die: 160.4 + rnd() * 2, k: rnd(), j: letters.length });
  letters.sort((a, b) => a.born - b.born); await kit.breathe();

  // ---- things to draw
  const world = new THREE.Scene(), cam = new THREE.Camera(), V = (x = 0, y = 0, z = 0, w = 0) => new THREE.Vector4(x, y, z, w);
  const U = { uView: { value: V() }, uEye: { value: new THREE.Vector3(0, 0, 8) }, uRoll: { value: new THREE.Vector2(1, 0) }, uLamp: { value: new THREE.Vector2() }, uPx: { value: new THREE.Vector2() }, uLampK: { value: 1 }, uT: { value: 0 }, uGrain: { value: 0 }, uSw: { value: [V(), V(), V()] } };
  const quad = new THREE.BufferGeometry(); quad.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, -.5, .5, 0, .5, .5, 0]), 3)); quad.setIndex([0, 1, 2, 2, 1, 3]);
  const add = (order, vertexShader, fragmentShader, uniforms, geometry = quad) => { const m = new THREE.Mesh(geometry, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: '#define attribute in\n#define varying out\n' + vertexShader, fragmentShader: 'precision highp float;\n#define varying in\n#define texture2D texture\nout vec4 oColor;\n#define gl_FragColor oColor\n' + fragmentShader, uniforms: { ...U, ...uniforms }, transparent: true, depthTest: false, depthWrite: false })); m.frustumCulled = false; m.renderOrder = order; world.add(m); return m; };
  const none = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); none.needsUpdate = true;
  const pour = (() => { const c = root.ownerDocument.createElement('canvas'); c.width = 32; c.height = 128; const g = c.getContext('2d'); for (let i = 0; i < 128; i++) { const w = 6.5 - i * .025 + Math.sin(i * .13) * .8; g.fillStyle = `rgba(222,205,172,${Math.min(1, i / 8)})`; g.fillRect(16 - w, i, 2 * w, 1); g.fillStyle = 'rgba(255,248,225,.7)'; g.fillRect(14 - w * .3, i, 3, 1); } const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.userData = { w: 32, h: 128, here: true }; return m; })();
  const tTable = await tex('table.webp'), tBowl = await tex('bowl.webp'); if (tTable) { tTable.wrapS = tTable.wrapT = THREE.MirroredRepeatWrapping; tTable.needsUpdate = tTable.userData.here; }
  const drops = Array.from({ length: 8 }, () => V());
  const table = add(0, QUAD, TABLE, { uBox: { value: V(0, 0, 14, 9) }, uMap: { value: tTable ?? none }, uDrop: { value: drops }, uBowlDark: { value: 1 } });
  const tideNow = new THREE.DataTexture(new Uint16Array(A * 4), A, 1, THREE.RGBAFormat, THREE.HalfFloatType); tideNow.wrapS = THREE.RepeatWrapping; tideNow.minFilter = tideNow.magFilter = THREE.LinearFilter;
  const rings = Array.from({ length: RINGS }, () => V());
  const bowl = add(1, QUAD, BOWL, { uBox: { value: V(0, 0, 2.02, 2.02) }, uMap: { value: tBowl ?? none }, uMapHere: { value: 1 }, uTide: { value: tideNow }, uTownA: { value: none }, uTownB: { value: none }, uBefore: { value: kit.before().texture }, uTilt: { value: new THREE.Vector2() }, uLampIn: { value: new THREE.Vector2() }, uLevel: { value: -.05 }, uShake: { value: 0 }, uShakeAge: { value: 9 }, uHum: { value: 0 }, uClear: { value: 1 }, uRing: { value: rings }, uA: { value: V() }, uB: { value: V() }, uAv: { value: new THREE.Vector3(.5, 0, 0) }, uBv: { value: new THREE.Vector3(.5, 0, 0) }, uVid: { value: 0 }, uBef: { value: new THREE.Vector3() }, uDrift: { value: new THREE.Vector2() }, uTurn: { value: 0 } });
  const MOST = 420, geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', quad.getAttribute('position')); geo.setIndex(quad.getIndex()); const bufs = ['aA', 'aB', 'aC'].map((n) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4); b.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(n, b); return b; });
  const noodle = add(2, LETTER_V, LETTER_F, { uGlyph: { value: await noodles(THREE, kit) } }, geo);
  const geo1 = new THREE.InstancedBufferGeometry(); geo1.setAttribute('position', quad.getAttribute('position')); geo1.setIndex(quad.getIndex()); geo1.instanceCount = 1; const one = ['aA', 'aB', 'aC'].map((n) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(4), 4); geo1.setAttribute(n, b); return b; }), eaten = add(13, LETTER_V, LETTER_F, { uGlyph: noodle.material.uniforms.uGlyph }, geo1); eaten.visible = false;      // the M lies on the spoon

  const B = bowl.material.uniforms, treble = N.parts.treble, lamps = N.parts.lamps, slaps = [...N.parts.knock.map((n) => [n[0], 1.3])];
  let count = 0, low = true, seen = 1; const letter = (x, y, rot, s, c, sub, al, z, seed, fat = 1, warm = 0) => { if (count >= MOST || al <= .003 || (sub > .3) !== low) return; al *= seen; const o = count++ * 4; bufs[0].array.set([x, y, rot, s], o); bufs[1].array.set([c, sub, al, z], o); bufs[2].array.set([seed, fat, warm, 0], o); };

  // ---- everything that lies or moves on the table. tall = its height in bowls, p = the point that is put on x, y; go(t, h) = [x, y, turn, size, height over the table, see-through]
  const hit = (p, t, d) => N.hit(p, t, d), shake = (t) => { let a = 0; for (const p of PALM) if (t >= p) a += Math.exp((p - t) * 9) * Math.sin((t - p) * 70); return a; }, tense = (t) => Math.sin(t * 1.3) * .004;
  const round = (K) => { const k = keys(K); return (t) => { const [a, r] = k(t); return [Math.cos(a) * r, Math.sin(a) * r]; }; };
  const saltWay = round([[0, .72, 1.62], [67.7, .72, 1.62], [69.7, -.15, 1.42], [70.9, -1.45, 1.36], [72.2, -2.75, 1.42], [73.7, -3.62, 1.47]]), breadWay = round([[0, 1.02, 1.62], [118.9, 1.02, 1.62], [120.4, .05, 1.52], [121.6, -1.3, 1.44], [122.9, -2.45, 1.62], [124.5, -3.06, 1.37]]);
  const spoon = keys([[0, -1.6, 2.6, .1], [136.7, -1.6, 2.6, .1], [137.9, 0, 0, 0], [138.35, .02, -.01, 0], [139.7, -1.7, 2.7, .12]]);       // where the end of father's spoon is, seen from the M
  const spoonM = (t, h) => { if (t < TRY[5] - .32 || t > 139.8) return null; const a = clamp((t - TRY[5] + .32) / .34), e = 1 - (1 - a) ** 3, up = step(EATEN, EATEN + .3, t), g = spoon(t), x = mix(Math.cos(M.a) * .72, M.x, e) + (t > EATEN ? g[0] : 0) + h.x * .22 * (1 - up), y = mix(Math.sin(M.a) * .72, M.y, e) + (t > EATEN ? g[1] : 0) + h.y * .22 * (1 - up); return { at: [x, y, M.rot + up * .5 + M.spin * (1 - e) * .3, M.s * (1 - .28 * up)], sub: .4 * (1 - a), z: up * .3 }; };
  const lift = (t) => { let a = 0; for (const p of PALM) a = Math.max(a, step(p - .24, p - .08, t) * (1 - step(p - .05, p, t))); return a; };        // the hand comes up once before every slap
  const CUP = [-.98, -.90];                                                         // my cup
  const THINGS = [
    { file: 'bread.webp', gain: 1.15, tall: .68, p: [0, 0], o: 4, go: (t, h) => { const [x, y] = breadWay(t); return [x + h.x * .9, y + h.y * .7, .3 + breadWay(t)[0] * .25 + h.x * .6, 1, .05, 1]; } },
    { file: 'salt2.webp', gain: 1.3, tall: .636, p: [-.033, .042], o: 5, go: (t, h) => { const [x, y] = saltWay(t), j = hit('tips/tips', t, .09); return [x + h.x * .9, y + h.y * .7, -.5 + x * .5 + h.x, 1 + j * .05, .05 + j * .10, 1]; } },
    { file: 'cup.webp', cup: 1, gain: 1.25, narrow: [.72, -.36], tall: .694, p: [0, 0], o: 5, go: (t, h) => { const k = hit('snare/knuckle', t, .08); return [CUP[0] + h.x * .5, CUP[1] + h.y * .4, .5 + k * .08, 1, .05, 1]; } },
    { file: 'pour', narrow: [.72, -.36], tall: .30, p: [0, .5], o: 8, go: (t) => { const a = step(105.75, 105.95, t) * (1 - step(107.05, 107.25, t)); return a <= 0 ? null : [CUP[0] - .01 + Math.sin(t * 31) * .004, CUP[1] + .27, 0, 1, .22, a * .9]; } },
    { file: 'cup.webp', narrow: [.68, -.55], gain: 1.2, tall: .66, p: [0, 0], o: 5, go: (t) => (t < 220 ? null : [-1.43, -.68, 2.2, 1, .05, 1]) },                      // hers, put down
    { file: 'spoon.webp', narrow: [-1.0, -.75, -1.5], tall: .62, p: [0, 0], o: 5, go: (t) => (t < 220 ? null : [1.42, -.50, -1.15, 1, .03, 1]) },                          // my sister's
    { file: 'father2.webp', mark: 1, narrow: [1.1, .82], tall: 1.27, p: [0, 0], o: 3.5, go: (t) => (t < 220 ? null : [-1.40, .665, .30, 1, 0, 1 - .8 * step(222, 246, t)]) },    // where his hand has been all evening the table is still warm
    { file: 'coat.webp', narrow: [-1.0, -1.05], fade: 0, gain: .9, tall: 1.5, p: [0, 0], o: 6, go: (t) => (t < 220 ? null : [2.08, -.12, 1.35, 1, .1, 1]) },
    { file: 'mother.webp', gain: 1.35, fade: -.7, narrow: [.95, -.35], tall: 2.67, p: [0, 0], o: 7, go: (t, h) => { if (t > 220) return null; const a = step(103.7, 104.7, t) * (1 - step(108, 109.4, t)); return [-2.13 - a * 1.5 + h.x * .15, -.60 - a * .2 + hit('kick', t, .15) * .008, tense(t) - a * .1, 1, .12, 1]; } },
    { file: 'jug2.webp', gain: .95, narrow: [.72, -.36], tall: 1.42, p: [.438, -.013], o: 9, go: (t) => { const a = step(104.3, 105.4, t) * (1 - step(107.3, 108.6, t)); return a <= 0 ? null : [mix(-3.3, CUP[0], a), mix(-1.1, CUP[1] + .28, a), .16 - .42 * step(105.3, 105.9, t) * (1 - step(106.9, 107.4, t)), 1, .3, 1]; } },
    { file: 'sister.webp', narrow: [-1.0, -1.05], fade: 1, tall: 1.943, p: [0, 0], o: 9, go: (t) => { if (t > 220) return null; const n = hit('snare/nail', t, .07); return [2.0 + n * .004, -.295 + n * .010, n * .022 * Math.sin(t * 90) + tense(t + 2), 1, .13, 1]; } },
    { file: 'father1.webp', narrow: [1.15, .72], tall: 1.129, p: [0, 0], o: 10, go: (t) => (t < PALM[0] - .1 ? [-1.388, .728 + lift(t) * .05, lift(t) * -.05, 1 + lift(t) * .07, .05 + lift(t) * .2, 1] : null) },
    { file: 'father2.webp', narrow: [1.1, .82], tall: 1.27, p: [0, 0], o: 10, go: (t) => (t > 220 || t < PALM[0] - .1 ? null : [-1.40, .665 + lift(t) * .06, .30, 1 + lift(t) * .07, .05 + lift(t) * .2, 1]) },
    { file: 'fspoon.webp', gain: 1.1, tall: 2.035, p: [.342, -.356], o: 12, go: (t) => { if (t < 136.7 || t > 139.8) return null; const g = spoon(t); return [M.x + g[0], M.y + g[1], -.36 + g[2], 1, .28, 1]; } },
  ];
  for (const q of THINGS) { q.map = q.file === 'pour' ? pour : await tex(q.file); if (!q.map) continue; q.u = { uMap: { value: q.map }, uAt: { value: V() }, uSize: { value: V(1, 1, q.p[0], q.p[1]) }, uZ: { value: .1 }, uAlpha: { value: 1 }, uGain: { value: q.gain ?? 1 }, uFade: { value: q.fade ?? 0 }, uMilk: { value: V() }, uMark: { value: q.mark ?? 0 } }; q.shade = add(3, CUT_V, CUT_F, { ...q.u, uShadow: { value: 1 } }); q.body = add(q.o, CUT_V, CUT_F, { ...q.u, uShadow: { value: 0 } }); }
  const milk = THINGS.find((q) => q.cup)?.u?.uMilk;
  const things = (t, h) => { if (milk) milk.value.set(step(105.85, 107.15, t), h.x * .6 + Math.sin(t * 23) * .012 * (1 + 4 * hit('kick', t, .2)), h.y * .6, 0); for (const q of THINGS) { if (!q.map) continue; const a = q.go(t, h); q.body.visible = !!a && q.map.userData.here; q.shade.visible = q.body.visible && !q.mark; if (!a) continue; const n = q.narrow ?? [0, 0]; q.u.uAt.value.set(a[0] + n[0] * view.narrow, a[1] + n[1] * view.narrow, a[2] + (n[2] ?? 0) * view.narrow, a[3]); q.u.uZ.value = a[4]; q.u.uAlpha.value = a[5]; q.u.uSize.value.x = q.tall * q.map.userData.w / q.map.userData.h; q.u.uSize.value.y = q.tall; } };

  // ---- the town, only ever seen in the soup
  const T = {}; for (const n of ['street', 'school', 'gate', 'myhand', 'newstreet']) T[n] = await tex(n + '.webp'); if (T.street) { T.street.wrapS = THREE.MirroredRepeatWrapping; T.street.needsUpdate = T.street.userData.here; }
  { const c = root.ownerDocument.createElement('canvas'); c.width = 768; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 768, 512); g.fillStyle = '#5b5348'; g.fillRect(130, 90, 22, 422); g.fillRect(616, 90, 22, 422);
    g.fillStyle = '#e8c46a'; g.beginPath(); g.roundRect(60, 90, 648, 250, 26); g.fill(); g.strokeStyle = '#17120a'; g.lineWidth = 10; g.beginPath(); g.roundRect(76, 106, 616, 218, 18); g.stroke(); g.lineWidth = 24; g.lineCap = g.lineJoin = 'round';
    let x = 0; const L = [...'SIXBY'].map((q) => { const w = GLYPH[q][0], m = x; x += w + .42; return [q, m]; }), k = 122, x0 = 384 - (x - .42) * k / 2; for (const [q, m] of L) for (const l of GLYPH[q].slice(1)) { g.beginPath(); l.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](768 - (x0 + (m + p[0]) * k), 276 - p[1] * k)); g.stroke(); }      // a mirror turns the name round
    { const v = g.createRadialGradient(400, 60, 60, 384, 215, 430); v.addColorStop(0, 'rgba(20,12,6,0)'); v.addColorStop(.45, 'rgba(20,12,6,.30)'); v.addColorStop(1, 'rgba(20,12,6,.86)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = v; g.fillRect(0, 0, 768, 512); const q = kit.random(9); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${q() < .5 ? '40,22,10' : '120,74,30'},${.05 + q() * .22})`; g.beginPath(); g.ellipse(q() * 768, 90 + q() * 250, 2 + q() * 16, 1 + q() * 22 * q(), q() * 3, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; }     // years of rain, one lamp above it
    T.sign = new THREE.CanvasTexture(c); T.sign.colorSpace = THREE.SRGBColorSpace; T.sign.userData = { w: 768, h: 512, here: true }; }
  const RIDE = keys([[0, 0], [2, 0], [14, 9], [47, 32], [60, 38], [74, 50], [110, 88], [131, 118], [161, 162], [186, 196], [191.9, 199]]), SEEN = keys([[0, .3], [2, .5], [4, 1.1], [12, .8], [20, .55], [58, .9], [74, .7], [79, .8], [91, .55], [101, .4], [106, .9], [125, .9], [131, .6], [150, .5], [161, .55], [188, .55], [192, .10], [200, .06], [249, .06]]);
  // [picture, its height in bowls, seconds, where its middle is, how strong, hides the street]
  const PASS = [['school', 2.5, [[78.9, 4.3], [80.4, 1.9], [82.7, -1.7], [84.4, -4.4]], 3.4, 1], ['sign', 1.25, [[82.2, 2.4], [83.6, .25], [84.7, -.2], [86.2, -2.6]], 1.25, .6], ['gate', 2.3, [[90.6, 3.0], [92.6, .16], [100.5, -.12], [101.9, -3.0]], 2.6, 1], ['myhand', 1.45, [[101.2, .06], [101.9, .02], [103.6, .02], [104.6, .06]], 1.0, .55], ['newstreet', 1.9, [[186.5, 4.2], [191.2, .1], [191.9, 0], [249, 0]], 1.0, 1]];
  const films = {}; for (const n of ['gate', 'up1b', 'up2', 'up3']) if (n + '.mp4' in list) films[n] = await kit.film(n + '.mp4', { loop: n === 'gate' });
  const moving = (f, n, second) => { const m = films[n]; if (!m) return null; m.follow(second, f.playing, f.rate); return m.here ? m.texture : null; };
  function town(f, t) {
    const m = T.street; B.uTownA.value = m ?? none; B.uA.value.w = 0; B.uB.value.w = 0; B.uTurn.value = step(125.4, 129.6, t) * 1.45 - step(131, 137, t) * 1.45;
    if (m?.userData.here) { const w = 1.75 * m.userData.w / m.userData.h; B.uA.value.set(RIDE(t)[0] / w, 1 / w, 1 / 1.75, SEEN(t)[0]); }
    for (const [n, tall, K, k, over] of PASS) { const q = T[n]; if (!q?.userData.here || t < K[0][0] || t > K.at(-1)[0]) continue; const x = keys(K)(t)[0], w = tall * q.userData.w / q.userData.h; let a = k, y = .5; if (n === 'school') y = .44; if (n === 'gate') y = .60; if (n === 'sign') y = .86;
      if (n === 'myhand') { a *= step(101.3, 102.2, t) * (1 - step(103.4, 104.4, t)); y = mix(1.68, 1.02, step(101.3, 102.5, t)) + step(103.6, 104.5, t) * .5 + Math.sin(t * 5) * .006; } if (n === 'newstreet') a *= mix(.5, .16, step(192, 194, t)) + step(200, 201.65, t) * .9 - step(243, 248, t) * .3;
      const mv = n === 'gate' ? moving(f, n, t - 91) : null; B.uVid.value = mv ? 1 : 0; B.uTownB.value = mv ?? q; B.uB.value.set(.5 - x / w, 1 / w, 1 / tall, a); B.uBv.value.set(y, over, 0); }
  }

  // ---- the three looks up
  const ups = {}; for (const [, , n] of GLANCES) ups[n] = await tex(n);
  const upU = { uMap: { value: none }, uFit: { value: V() }, uShow: { value: 0 }, uLid: { value: 0 }, uWarm: { value: 0 }, uVid: { value: 0 } }, upM = add(20, UP_V, UP_F, upU);
  function glance(f, t) {
    let lid = 0, show = null; for (const g of GLANCES) { if (!ups[g[2]]) continue; for (const e of [g[0], g[1]]) lid = Math.max(lid, step(e - .15, e - .02, t) * (1 - step(e + .03, e + .24, t))); if (t >= g[0] && t < g[1]) show = g; }
    upM.visible = lid > 0 || !!show; upU.uLid.value = lid; upU.uShow.value = show ? 1 : 0; if (!show) return !!show; const m = ups[show[2]], { w, h } = m.userData, a = t - show[0], S = f.safe ?? safe; const mv = moving(f, show[2].slice(0, -5), t - show[0]); upU.uVid.value = mv ? 1 : 0; upU.uMap.value = mv ?? m;
    const k = Math.max(size.w / w, size.h / h) * (1.05 + a * .012), hw = size.w / 2 / k / w, hh = size.h / 2 / k / h, rise = .055 * Math.exp(-a * 7), cx = clamp(.5 - (S.x + S.w / 2 - size.w / 2) / k / w, hw, 1 - hw), cy = clamp(.5 + (S.y + S.h / 2 - size.h / 2) / k / h * (.1 + .5 * view.narrow) - rise, hh, 1 - hh); upU.uFit.value.set(cx, cy, hw, hh); return true;
  }

  const wild = (t) => step(131, 131.3, t) * (1 - step(160, 160.7, t));
  const view = { narrow: 0, k: 400, cx: 0, cy: 0 };
  function camera(f, t, h) {
    const S = f.safe ?? safe, fit = Math.min(S.h / 2.06, S.w / 1.88), open = keys([[0, 0], [2.4, 0], [11.5, 1]])(t)[0], enter = f.enter < 1 ? step(.12, .72, f.enter) : 1, wide = Math.hypot(size.w, size.h) / 2 / .72;
    const near = Math.max(wide, fit * 1.6), k = Math.min(open, enter), z = Math.min(Math.max(1.04, S.w / 2 / fit / .84), keys([[0, 1], [30, 1.02], [46, 1.0], [52, 1.05], [58, 1.22], [59.4, 1.0], [66, 1], [79, 1.0], [80.6, 1.12], [85, 1.10], [86, 1], [88.6, 1.03], [90.8, 1.15], [92.6, 1.42], [100.6, 1.46], [102, 1.30], [103.8, 1.26], [105, 1], [124.6, 1], [127.5, 1.05], [131.2, 1.16], [135, 1.24], [137.3, 1.12], [140, 1.10], [147, 1.18], [149, 1.32], [153.6, 1.36], [158, 1.12], [160.7, 1.12], [161.1, 1], [178.6, 1], [184, 1.16], [190, 1.0], [193, 1.12], [196.5, 1.28], [201, 1.05], [204, 1.02], [212, 1.0], [214.2, 1.16], [217, 1.0], [229, 1], [240, 1.12], [249, 1.28]])(t)[0]);
   
    view.narrow = step(1.5, 1.1, S.w / 2 / fit);                                     // a phone: the hands come from above and below instead of from the sides
    view.k = near * Math.pow(fit * z / near, k); view.cx = mix(size.w / 2, S.x + S.w / 2, k); view.cy = mix(size.h / 2, S.y + S.h / 2, k) + (shake(t) * 9 + N.hit('kick', t, .09) * 1.6 + wild(t) * N.hit('snare/nail', t, .07) * 5) * (S.h / 966); view.cx += wild(t) * N.hit('tips/tips', t, .06) * 4 * (N.count('tips/tips', t) % 2 ? 1 : -1) * (S.h / 966);
    U.uView.value.set(view.k * 2 / size.w, view.k * 2 / size.h, view.cx * 2 / size.w - 1, 1 - view.cy * 2 / size.h);
    const free = clamp((S.w / 2 / view.k - .98) / 1.1), look = PAN(t).map((v) => v * free * k); view.cx -= look[0] * view.k; view.cy += look[1] * view.k * .6; U.uView.value.z = view.cx * 2 / size.w - 1; U.uView.value.w = 1 - view.cy * 2 / size.h;
    U.uEye.value.set(h.lx * .5 + f.pointer[0] * .10, h.ly * .5 - f.pointer[1] * .10, 7); const roll = -h.x * (t > 125 && t < 161 ? .24 : .12); U.uRoll.value.set(Math.cos(roll), Math.sin(roll));
  }

  const beats = [...N.parts['tips/tips'], ...N.parts['snare/nail'], ...N.parts['snare/knuckle']].filter((n) => n[0] > 126 && n[0] < 162).sort((a, b) => a[0] - b[0]);
  const jumps = (t) => { let x = 0; for (const n of beats) { if (n[0] > t) break; x += 1 - Math.exp((n[0] - t) * 9); } return x; };
  function draw(f) {
    const t = clamp(f.t, 0, T1 - .01), h = at(t), go = DRIVE(t)[0]; camera(f, t, h); U.uT.value = t; U.uGrain.value = Math.floor(t * 12) % 97; U.uPx.value.set(size.px, size.py);
    const breath = Math.sin(t * .7) * .012 * go; U.uLamp.value.set(h.lx * 1.4 + breath, .15 + h.ly * 1.4); U.uLampK.value = 1 - .30 * step(200.8, 203.4, t) - .46 * step(242.6, 248, t);
    B.uLampIn.value.set(.0 + h.lx * 1.0 + breath, .37 + h.ly * 1.0);
    // street lamps: right to left over everything, one for every harmonic
    let s = 0; for (const v of U.uSw.value) v.z = 0; if (t > 200.6) U.uSw.value[s++].set(mix(3.4, .05, 1 - (1 - clamp((t - 200.6) / 2.2)) ** 3), .1, .42 * step(200.6, 201.7, t), .05); for (const n of lamps) { if (n[0] > 200) continue; const age = t - n[0]; if (age < -.35 || age > 2.4 || s > 2) continue; U.uSw.value[s++].set(3.4 - (age + .35) * 2.7, .1, Math.min(1, n[3] * 1.7) * step(-.35, .1, age) * (1 - step(1.7, 2.4, age)), .06); }
    // the soup
    B.uTilt.value.set(h.x, h.y); B.uLevel.value = LEVEL(t)[0]; const kick = N.last('kick', t); B.uShake.value = kick ? kick.v : 0; B.uShakeAge.value = kick ? kick.age : 9; B.uHum.value = go; B.uDrift.value.set(Math.sin(t * .05) * .8 + t * .012, Math.cos(t * .043) * .7);
    for (const v of rings) v.w = 0; let r = 0; const ring = (x, y, age, a) => { if (r < RINGS && age >= 0 && age < 2.6) rings[r++].set(x, y, age, a * Math.exp(-age * 1.5)); };
    for (const [k, v] of slaps) ring(0, 0, t - k, v); if (t > 241) lamps.forEach((n, i) => { if (n[0] > 241) { const a = 2.4 - (i - 12) * 1.047; ring(Math.cos(a) * .5, Math.sin(a) * .5, t - n[0], .55); } });        // the last six, one for every o'clock for (let i = N.count('treble', t) - 1; i >= 0 && t - treble[i][0] < 2.6; i--) { const n = treble[i], a = i * 2.39996; ring(Math.cos(a) * .52, Math.sin(a) * .52, t - n[0], n[3] * 1.1 * (t > 131 && t < 160.8 ? 1.7 : 1)); }
    { const i = Math.min(Math.floor(t * TH), tide.length / A - 1) * A, a = tideNow.image.data; for (let j = 0; j < A; j++) a[j * 4] = tide[i + j]; tideNow.needsUpdate = true; }
    B.uBef.value.set(f.enter < 1 ? 1 - step(.34, .74, f.enter) : 0, 1 - step(.0, .30, f.enter), .12 * step(0, .06, f.enter)); if (f.enter < 1) kit.before();
    SPILT.forEach(([a, x, y, R], i) => drops[i].set(x, y, t < a ? 0 : R * (.4 + .6 * step(a, a + .12, t)), 0));
    town(f, t); things(t, h);
    glance(f, t);
    // the letters
    count = 0; seen = f.enter < 1 ? step(.32, .5, f.enter) : 1; const shiver = N.hit('kick', t, .16);
    for (const pass of [true, false]) for (const q of letters) { low = pass;
      if (t < q.born) break; if (t > q.die || (f.enter < 1 && q.on < 74 && t > 70)) continue;
      if (q.storm) { const J = jumps(t), a = q.a + (J * .16 + (t - 126) * .10) * (q.k > .3 ? 1 : -.6), rr = Math.min(q.r + .05 * Math.sin(J * .9 + q.j), edge(t, a) - .07), al = clamp((t - q.born) / 1.2) * clamp((q.die - t) / 1.2); letter(Math.cos(a) * rr + h.x * .3, Math.sin(a) * rr + h.y * .3, q.rot + J * q.spin * .8 + t * q.spin * .2, q.s, q.c, .45 + .4 * q.k, al, .01, q.k * 9); continue; }
      const k = clamp((t - q.come) / (q.there - q.come)), e = q.say ? 1 - Math.pow(1 - k, 3) : ease(k) + .06 * Math.sin(Math.PI * k) * k, out = ease((t - q.end) / .55), dt = t * .05 * (q.k - .5);
      const er = Math.min(q.r, edge(t, q.a) - .06), wa = q.a + dt + (1 - e) * .0, sx = Math.cos(wa) * er, sy = Math.sin(wa) * er, turn = (1 - e) * .7 * (q.k > .5 ? 1 : -1), cx = mix(sx, q.x, e), cy = mix(sy, q.y, e); let x = cx * Math.cos(turn * e) - cy * Math.sin(turn * e), y = cx * Math.sin(turn * e) + cy * Math.cos(turn * e);
      if (q.off - q.on > 1.9 && t > q.on) { const p = ease((t - q.on) / (q.off - q.on)); x += (q.x - q.mid) * .42 * p; y += Math.sin(t * 5.2 + q.j) * .014 * p; }     // a word that is held is pulled apart
      if (out > 0) { const er2 = Math.min(q.r2 ?? .70 + q.k * .14, edge(t, q.a2) - .05); x = mix(x, Math.cos(q.a2 + dt) * er2, out); y = mix(y, Math.sin(q.a2 + dt) * er2, out); }
      const sung = t > q.on && t < q.off + .35 ? Math.exp(-(t - q.on) * 3.2) : 0; let gx = h.x * .22, gy = h.y * .22; for (let i = 0; i < r; i++) { const v = rings[i], dx = x - v.x, dy = y - v.y, l = Math.hypot(dx, dy) + .01, a = l - v.z * .62; const w = v.w * Math.exp(-a * a * 120) * .022; gx += dx / l * w; gy += dy / l * w; }
      gx += Math.sin(q.j * 7.1 + t * 60) * shiver * .004; gy += Math.cos(q.j * 5.3 + t * 53) * shiver * .004;
      const rr = Math.hypot(x, y), wet = clamp((LEVEL(t)[0] + h.x * x + h.y * y - DEEP * ((rr / BRIM) ** 3 - 1)) / .05, .12, 1), sub = clamp(mix(.62, 0, step(.25, .95, k)) + ease((t - q.end) / .4) * .72) * wet, al = clamp((t - q.born) / .7) * (1 - ease((t - q.die + .8) / .8)); const rot = q.rot + q.spin * (1 - e) * .5 + out * q.spin * .35 + Math.sin(t * .9 + q.j) * .035;
      letter(x + gx, y + gy, rot, q.s * (1 + .10 * sung), q.c, sub, al, .02, q.k * 9, .97 + .06 * q.k, sung);
    }
    low = false; const M2 = spoonM(t, h); eaten.visible = !!M2 && t >= EATEN; if (eaten.visible) { one[0].array.set(M2.at); one[1].array.set([M.c, 0, 1, .34]); one[2].array.set([3, 1, 0, 0]); for (const b of one) b.needsUpdate = true; } else if (M2) { const o = count++ * 4; bufs[0].array.set(M2.at, o); bufs[1].array.set([M.c, M2.sub, 1, M2.z], o); bufs[2].array.set([3, 1, 0, 0], o); }
    geo.instanceCount = count; for (const b of bufs) { b.clearUpdateRanges?.(); b.needsUpdate = true; }
    renderer.render(world, cam);
  }
  await kit.warm(renderer, world, cam);
  return { draw, size() {}, end() { geo.dispose(); quad.dispose(); } };
}
