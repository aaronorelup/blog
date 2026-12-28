// All the small programs for the graphics chip. Colours in here are screen colours (already bent), so a flat poster tone stays the tone it was painted in.
export const planeV = `/*FLAT*/
varying vec2 vUv; varying vec3 vP; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz;
#ifdef FLAT
  gl_Position = vec4(position.xy, 0., 1.);
#else
  gl_Position = projectionMatrix * viewMatrix * w;
#endif
}`;
const HASH = `float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
vec3 seen(vec3 c) { return pow(max(c, 0.), vec3(1. / 2.2)); }`;

export const figureV = `uniform vec2 uSize; uniform vec3 uBend; uniform float uLegs, uPad; varying vec2 vQ; varying vec2 vS;
void main() { vQ = uv; float y = position.y, x = position.x; if (uPad > 0.) { vQ.x = uv.x * (1. + uPad) - uPad; x = vQ.x - .5; } if (uLegs > 0.) { y = y * (1. + uLegs) - uLegs; vQ.y = y; } vec3 p = vec3(x * uSize.x * (1. - uBend.y * .6), y * uSize.y * (1. + uBend.y), 0.); p.x += uBend.x * y * abs(y) * uSize.y; vec4 w = modelMatrix * vec4(p, 1.); vS = w.xy; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const figureF = `uniform sampler2D map; uniform vec4 uRect, uW[W], uD[W], uKiss, uSlide, uHold, uEye[2]; uniform vec2 uSkin[2]; uniform float uLit, uSun, uAsp, uShut, uTilt; uniform float uLegs; varying vec2 vQ; varying vec2 vS;
${HASH}
// a blink: the lid, one flat colour from just above the eye, comes down over it with the lashes along its edge
vec3 lid(vec3 s, vec2 q, vec4 e, vec2 k) { if (e.z <= 0.) return s; vec2 d = (q - e.xy) / e.zw; d.y -= uTilt * e.z / e.w * d.x; if (abs(d.x) >= 1.) return s; float r = sqrt(1. - d.x * d.x), y = mix(r * 1.05, -r * .72, uShut), w = .20 * (1. - .75 * d.x * d.x), a = fwidth(d.y) + .02;
  float skin = smoothstep(y - a, y + a, d.y) * smoothstep(r * 1.12 + a, r * 1.12 - a, d.y), lash = smoothstep(w + a, w - a, abs(d.y - y)); return mix(mix(s, seen(textureLod(map, uRect.xy + k * uRect.zw, 0.).rgb), skin), vec3(.08, .05, .04), lash * smoothstep(.0, .25, uShut)); }
void main() {
  vec2 q = vQ;
  for (int i = 0; i < W; i++) { vec2 d = (vQ - uW[i].xy) / uW[i].zw; float w = exp(-dot(d, d) * 1.6); q -= uD[i].xy * w + (vQ - uW[i].xy) * uD[i].z * w; }
  if (uHold.w > .1) { vec2 k = vec2(uRect.z / uRect.w * uHold.z, 1.), m = (vQ - uSlide.xy) * k; float u = dot(m, uSlide.zw), v = (m.x * uSlide.w - m.y * uSlide.z) / uHold.w, s = uHold.x; q -= uSlide.zw / k * s * clamp((u - uHold.y) / (s + .02), 0., 1.) * (v > 0. ? smoothstep(.20, .07, v) : smoothstep(.095, .062, -v)); }       // the slide goes in and out, his hand and arm with it
  if (uLegs > 0.) q.y = max(q.y, .008);                  // whoever is painted only down to the hips stands on in his dark trousers
  if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) discard;
  vec4 c = texture2D(map, uRect.xy + q * uRect.zw); if (c.a < .02) discard; vec3 s = seen(c.rgb);
  if (uShut > .02) { s = lid(s, q, uEye[0], uSkin[0]); s = lid(s, q, uEye[1], uSkin[1]); }
  if (uKiss.z > 0.) { vec2 k = (q - uKiss.xy) / uKiss.z; float a = uKiss.w, ca = cos(a), sa = sin(a); k = vec2(ca * k.x + sa * k.y, -sa * k.x + ca * k.y); k.y *= uAsp * .95;            // two lips, printed on his cheek
    float ax = abs(k.x), top = .56 * pow(max(0., 1. - pow(ax, 1.5)), .9) * (1. - .30 * exp(-k.x * k.x / .03)), low = -.70 * pow(max(0., 1. - ax * ax), .75), gap = .075 * (1. - ax); float lip = smoothstep(1., .97, ax) * smoothstep(0., .05, top - k.y) * smoothstep(0., .05, k.y - low) * smoothstep(gap, gap + .05, abs(k.y));
    lip *= mix(1., .62 + .38 * smoothstep(.30, .50, noise(vec2(k.x * 13., k.y * 2.5))), smoothstep(.09, .03, fwidth(k.x))); s = mix(s, vec3(.80, .06, .15), lip); }
  s = mix(s * uLit, s, uSun); gl_FragColor = vec4(s, c.a);
}`;
// the same picture once more, laid on the boards by a low sun from the windows on the left
export const shadowV = `uniform vec2 uSize; uniform vec3 uBend, uFoot; uniform float uTurn; varying vec2 vQ;
void main() { vQ = uv; float y = position.y * uSize.y; vec3 w = uFoot + vec3(uTurn * position.x * uSize.x + y * .95, .0, -y * .22); w.y = .005; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
export const shadowF = `uniform sampler2D map; uniform vec4 uRect; varying vec2 vQ; void main() { float a = texture2D(map, uRect.xy + vQ * uRect.zw).a; if (a < .3) discard; gl_FragColor = vec4(.10, .055, .035, .55 * smoothstep(.3, .7, a)); }`;

export const wallV = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
export const wallF = `uniform sampler2D map; uniform float uHas; uniform vec3 uTint; varying vec2 vUv; ${HASH}
void main() { vec3 c = uHas > .5 ? seen(texture2D(map, vUv).rgb) : uTint * (vUv.y < .06 && uHas > -.5 ? .45 : 1.) * (.96 + .06 * noise(vUv * 260.)); gl_FragColor = vec4(c, 1.); }`;
// boards, and the sun that comes through three shuttered windows on the left
export const floorF = `varying vec3 vP; varying vec2 vUv; ${HASH}
void main() {
  float b = vP.x / .19, i = floor(b), f = fract(b), l = vP.z / 2.1 + hash(vec2(i, 3.)) * 7., j = floor(l); float tone = hash(vec2(i, j));
  vec3 c = tone < .3 ? vec3(.300, .180, .105) : tone < .72 ? vec3(.350, .212, .125) : vec3(.395, .245, .145);
  float px = fwidth(b); float gap = smoothstep(.035 + px, .02, f) + smoothstep(.012, .004, fract(l)); c = mix(c, vec3(.17, .095, .055), clamp(gap, 0., 1.));
  float s = 0.; for (int k = 0; k < 3; k++) { float zc = -4.0 + 2.9 * float(k); vec2 w = vec2(vP.x + 3.9, vP.z - zc + (vP.x + 3.9) * .22); float in1 = step(.7, w.x) * step(w.x, 5.6) * step(abs(w.y), .62) * step(.035, abs(w.y)); float slat = fract(w.x / .36), e = fwidth(w.x / .36); s = max(s, in1 * smoothstep(.36 - e, .36 + e, slat) * smoothstep(1., 1. - e, slat)); }
  vec3 sun = tone < .3 ? vec3(.83, .60, .33) : tone < .72 ? vec3(.88, .665, .385) : vec3(.93, .73, .45); sun = mix(sun, vec3(.55, .33, .18), clamp(gap, 0., 1.));
  c = mix(c, sun, s); c *= .97 + .06 * noise(vP.xz * 90.); gl_FragColor = vec4(c, 1.);
}`;
export const hornV = `varying vec3 vN; varying vec3 vP; varying vec3 vL; varying vec2 vUv; void main() { vUv = uv; vL = position; vN = normalize(normalMatrix * normal); vec4 v = modelViewMatrix * vec4(position, 1.); vP = v.xyz; gl_Position = projectionMatrix * v; }`;
export const hornF = `/*MOUTH*/
varying vec2 vUv;
#ifdef MOUTH
uniform vec4 uGo;
void main() { vec2 q = (vUv - .5) * vec2(-2., 2.); float r = length(q), a = atan(q.y, q.x), w = a + 1.0 * r, g = 0.;
  for (int i = 0; i < 4; i++) { float x = 1. - uGo[i] * 1.7, d = (r - x) / .11; if (uGo[i] < .6) g += (d < 0. ? smoothstep(-1., 0., d) : step(d, .3)) * (1. - uGo[i] / .6) * .42; }       // here the notes run in
  float l = r > .55 ? .46 + .30 * cos(w - 2.3) + .20 * cos(2. * w - .5) + .10 * cos(5. * w + 1.) : .40 - .32 * cos(w - 2.4) + .14 * cos(3. * w) - .5 * smoothstep(.5, .25, r); l += g;
  vec3 c = l > .80 ? vec3(.93, .82, .57) : l > .60 ? vec3(.72, .56, .32) : l > .40 ? vec3(.49, .355, .19) : l > .20 ? vec3(.30, .205, .115) : vec3(.165, .108, .066);
  if (r < .22) c = vec3(.05, .03, .02) + g * .5; else if (r < .27) c = vec3(.11, .07, .045) + g * .4; if (r > .93) c = a > .4 || a < -2.3 ? vec3(.98, .91, .70) : vec3(.70, .55, .32); else if (r > .90) c = vec3(.16, .10, .06); gl_FragColor = vec4(c, 1.); }
#else
varying vec3 vN; varying vec3 vP;
void main() { vec3 n = normalize(vN) * (gl_FrontFacing ? 1. : -1.); float l = dot(n, normalize(vec3(.75, .6, .3))); vec3 c = l > .72 ? vec3(.92, .84, .66) : l > .3 ? vec3(.66, .56, .40) : l > -.15 ? vec3(.42, .34, .24) : vec3(.23, .175, .125); gl_FragColor = vec4(c, 1.); }
#endif`;

// The last step. Inside the circle: what the horn sees, in the brown of the wax. Outside: the wall of the horn we sit in, which mirrors the opening, smeared along the metal; every note runs down it as a ring of light.
export const composite = `uniform sampler2D tView, tOld; uniform vec2 uRes, uC; uniform float uR, uWax, uTime, uFlower, uDark, uShake, uPx, uLod; uniform vec4 uRing[RINGS], uOld, uBell; varying vec2 vUv; varying vec3 vP;
${HASH}
vec3 brown(float l) { l = clamp(l, 0., 1.); l = l * l * (3. - 2. * l) * .55 + l * .45; return l < .33 ? mix(vec3(.060, .030, .018), vec3(.330, .165, .080), l / .33) : l < .68 ? mix(vec3(.330, .165, .080), vec3(.735, .470, .235), (l - .33) / .35) : mix(vec3(.735, .470, .235), vec3(.985, .890, .690), (l - .68) / .32); }
vec3 brass(vec2 q) {                                                          // the bell of the cornet, seen from the front
  float d = length(q), a = atan(q.y, q.x); if (d > .96) return a > .3 || a < -2.4 ? vec3(.99, .93, .70) : vec3(.70, .52, .20); if (d > .93) return vec3(.30, .20, .07);
  float w = a + 1.1 * d + uOld.z, l = d > .60 ? .50 + .34 * cos(w - 2.4) + .20 * cos(2. * w - .5) + .10 * cos(5. * w + 1.) : .46 - .36 * cos(w - 2.5) + .16 * cos(3. * w) - .5 * smoothstep(.55, .28, d);
  if (d < .20) return vec3(.030, .018, .012); if (d < .27) return vec3(.13, .085, .035);
  return l > .84 ? vec3(.99, .92, .66) : l > .64 ? vec3(.90, .74, .34) : l > .44 ? vec3(.74, .54, .18) : l > .24 ? vec3(.53, .36, .11) : vec3(.31, .205, .07);
}
vec3 soft(vec2 p) {                                                          // the same, as blunt metal gives it back
  if (uBell.w > .5) { vec2 q = (p - uBell.xy) / uBell.z; if (dot(q, q) < 1.) return brass(q); }
  return uOld.x > .5 ? seen(textureLod(tOld, (p / uOld.y + uC) / uRes, 0.).rgb) : textureLod(tView, (p + uC) / uRes, uLod).rgb;
}
vec3 pick(vec2 p) {
  if (uBell.w > .5) { vec2 q = (p - uBell.xy) / uBell.z; if (dot(q, q) < 1.) return brass(q); }
  return uOld.x > .5 ? seen(texture2D(tOld, (p / uOld.y + uC) / uRes).rgb) : texture2D(tView, (p + uC) / uRes).rgb;
}
float ringAt(float s, float a) { float g = 0.; for (int i = 0; i < RINGS; i++) { float d = (s - uRing[i].x) / uRing[i].y, k = uRing[i].w > 8. ? 1. : .5 + .5 * cos(a - uRing[i].w); g += uRing[i].z * (.12 + .88 * k * k) * (d > 0. ? step(d, .35) : smoothstep(-1., 0., d)); } return g; }
void main() {
  vec2 p = gl_FragCoord.xy - uC; float r = length(p); vec3 c;
  if (r < uR) {
    float x = r / uR; vec2 w = p * (1. + .006 * uShake * sin(x * 26. - uTime * 60.) * uWax); c = pick(w);
    if (uWax > .01) {
      vec2 o = vec2(1.6 * uPx, 0.); float l = dot(c, vec3(.32, .56, .12)) * .5 + (dot(pick(w + o), vec3(.32, .56, .12)) + dot(pick(w - o), vec3(.32, .56, .12))) * .25;     // the wax hears nothing sharp
      float turn = atan(p.y, p.x) - uTime * 8.195; float sheen = pow(.5 + .5 * cos(2. * turn), 14.) * .055, groove = (sin(r / uPx * .78) * .5 + .5) * .022 * smoothstep(.12, .3, x);
      l = l * (.98 - .30 * smoothstep(.72, 1., x)) + sheen * x + groove * (.3 + l); l += (hash(floor(gl_FragCoord.xy / (1.5 * uPx)) + mod(floor(uTime * 24.), 61.) * 17.) - .5) * .075; float red = smoothstep(.02, .06, c.b - c.g) * smoothstep(.4, .55, c.r); c = mix(c, mix(brown(l), vec3(.80, .10, .12), red), uWax);          // her lipstick is the only colour the wax lets through
    }
    c *= 1. - .55 * smoothstep(.955, 1., x) * step(uR, uRes.x);
  } else {
    float s = 1. - uR / r, a = atan(p.y, p.x), n = 10., st = 6.28318 / n, k = floor(a / st + .5), da = a - k * st; float seam = abs(abs(da) - st * .5) * r / uPx;
    float am = k * st - da * .85, z = mix(.97, -.85, pow(s, .8)); vec2 d1 = vec2(cos(am), sin(am)) * uR;                      // what the metal mirrors: near the rim the edge of the opening, near us its far side
    float l = 0.; for (int i = 0; i < 4; i++) l += dot(soft(d1 * (z - .11 * float(i))), vec3(.32, .56, .12)) * .25;
    float g = ringAt(s * 1.9, a), joint = min(min(abs(s - .30), abs(s - .52)), abs(s - .68)) * r / uPx; float v = l * l * (1.05 - .80 * s) + g * (.42 - .22 * s) + .035 * (hash(vec2(mod(k + .5, n), 2.)) - .5);
    float q = v * 7. + (noise(gl_FragCoord.xy / (1.5 * uPx)) - .5) * .34, e = fwidth(q) + .04; v = (floor(q) + smoothstep(.5 - e, .5 + e, fract(q)) - .25) / 7.;          // flat steps, like the plates of a poster
    v = clamp(v * 1.25 - .02, 0., 1.); vec3 tin = v < .28 ? mix(vec3(.045, .028, .020), vec3(.235, .145, .080), v / .28) : v < .6 ? mix(vec3(.235, .145, .080), vec3(.600, .410, .190), (v - .28) / .32) : mix(vec3(.600, .410, .190), vec3(.985, .860, .580), (v - .6) / .4); tin *= 1. - .45 * smoothstep(2.6, 1., seam) - .5 * smoothstep(3.2, 1.4, joint);
    // years later it is the horn of a gramophone: petals, painted
    float pet = cos(da * n * .5); vec3 fl = mix(vec3(.10, .25, .22), vec3(.18, .40, .34), step(.45, pet)); fl = mix(fl, vec3(.80, .60, .24), step(pet, .10)); fl = mix(fl, vec3(.62, .16, .10), step(s, .16 + .10 * pet)); fl *= .55 + .65 * clamp(floor(l * 4.) / 4. + .25, 0., 1.) - .45 * s;
    c = mix(tin, fl, uFlower);
    float rim = (r - uR) / uR; if (rim < .030) { float h = sin(a * 1. + .9); vec3 hi = mix(vec3(.50, .36, .20), vec3(.99, .90, .68), smoothstep(-.2, .2, h) * .6 + .4 * smoothstep(.55, .75, h)); c = rim > .024 ? vec3(.05, .03, .02) : hi * (rim < .006 ? .55 : 1.) * (.8 + .35 * min(1., g)); }
    c = mix(c, c * vec3(1.02, .98, .92), .5);
  }
  c *= 1. - uDark; gl_FragColor = vec4(c, 1.);
}`;
// a tick of the wax: a speck or a scratch, three pictures long
export const tickV = `attribute vec4 seed; uniform float uTime, uR, uPx; uniform vec2 uC, uRes; varying float vV; varying vec4 vS; varying vec2 vC;
void main() { float age = uTime - position.x; vV = position.y; vS = seed; float on = step(0., age) * step(age, .11); float a = seed.x * 6.283, r = sqrt(seed.y) * .96 * uR; vec2 p = uC + vec2(cos(a), sin(a)) * r; vC = p; gl_Position = on > .5 ? vec4(p / uRes * 2. - 1., 0., 1.) : vec4(9., 9., 0., 1.); gl_PointSize = on * uPx * mix(7., 42., sqrt(vV)) ; }`;
export const tickF = `varying float vV; varying vec4 vS; void main() { vec2 q = gl_PointCoord - .5; float a = vS.z * 6.283; q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q; float d = vS.w > .55 ? length(q * vec2(1., 1.4) + .1 * sin(q.yx * 9. + a)) : length(vec2(q.x * .72, (q.y + .5 * q.x * q.x) * 9.)); if (d > .36) discard; gl_FragColor = vec4(vS.z > .35 ? vec3(.99, .92, .75) : vec3(.05, .025, .015), .9); }`;
// what falls from the rim when he hits the wood
export const dustV = `attribute vec4 seed; uniform float uTime, uR, uPx; uniform vec2 uC, uRes; varying float vA;
void main() { float t = uTime - position.x, on = step(0., t) * step(t, .8); vA = 1. - t / .8; float a = 1.5708 + (seed.x - .5) * 2.3; vec2 p = uC + vec2(cos(a), sin(a)) * uR * (1. + .02 * seed.z) + uR * vec2((seed.y - .5) * .22 * t, -.10 * t - 1.05 * t * t * (.7 + .6 * seed.z)); gl_Position = on > .5 ? vec4(p / uRes * 2. - 1., 0., 1.) : vec4(9., 9., 0., 1.); gl_PointSize = uPx * mix(2., 6.5, seed.w * position.y); }`;
export const dustF = `varying float vA; void main() { vec2 q = abs(gl_PointCoord - .5); if (q.x + q.y > .5) discard; gl_FragColor = vec4(.95, .78, .50, .85 * smoothstep(0., .4, vA)); }`;
