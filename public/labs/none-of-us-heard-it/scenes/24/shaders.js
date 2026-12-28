// The shaders of song 24. All light is counted in linear values; lastF writes the finished picture.
const HEAD = `precision highp float; precision highp int; precision highp sampler2D;
precision highp sampler2DShadow;
uniform vec3 uLamp; uniform mat4 uSun; uniform sampler2DShadow uShade; uniform float uOn, uRed;
const vec3 WARM = vec3(1., .74, .43);
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float shadow(vec3 p, float soft) {
  vec4 q = uSun * vec4(p, 1.); vec3 s = q.xyz / q.w * .5 + .5; if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) return 1.;
  float a = 6.283 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), l = 0.; for (int i = 0; i < 7; i++) { float r = soft * sqrt((float(i) + .5) / 7.); vec2 o = vec2(cos(a), sin(a)) * r; a += 2.39996; l += texture(uShade, vec3(s.xy + o, s.z - .0025 - soft * .12)); } return l / 7.;
}
float fall(vec3 p) { float d = distance(p, uLamp); return 1.95 / (.52 + d * d * .75); }`;
export const quadV = `out vec2 q; void main() { q = position.xy; gl_Position = vec4(position.xy, 0., 1.); }`;
export const clothV = `precision highp sampler2D;
uniform sampler2D uPos, uNrm; uniform float uRows, uFrames, uPh[9]; uniform vec4 uMove[9], uMid[9]; 
in vec4 uvw; out vec3 vP, vN; out vec4 vUv; out vec2 vA; flat out int vKind; flat out float vChange;
#ifdef SHEET
uniform vec4 uFit, uTo; uniform vec3 uFrom; uniform float uTilt, uE;
#endif
ivec2 at(float f, int id) { int g = int(mod(f, uFrames)); return ivec2(id & 2047, g * int(uRows) + (id >> 11)); }
vec3 oct(vec2 e) { e = e * 2. - 1.; vec3 v = vec3(e, 1. - abs(e.x) - abs(e.y)); if (v.z < 0.) v.xy = (1. - abs(v.yx)) * vec2(v.x < 0. ? -1. : 1., v.y < 0. ? -1. : 1.); return normalize(v); }
void main() {
  int id = int(position.x), k = int(position.y); vKind = int(position.z); float f = uPh[k], i = floor(f), u = f - i; vec4 m = uMove[k]; vChange = uMid[k].w;
  vec3 a = texelFetch(uPos, at(i - 1. + uFrames, id), 0).xyz, b = texelFetch(uPos, at(i, id), 0).xyz, c = texelFetch(uPos, at(i + 1., id), 0).xyz, d = texelFetch(uPos, at(i + 2., id), 0).xyz;
  vec3 p = b + .5 * u * (c - a + u * (2. * a - 5. * b + 4. * c - d + u * (3. * (b - c) + d - a)));
  vec4 n0 = texelFetch(uNrm, at(i, id), 0), n1 = texelFetch(uNrm, at(i + 1., id), 0); vN = normalize(mix(oct(n0.xy), oct(n1.xy), u)); vA = mix(n0.zw, n1.zw, u);
  p += m.xyz; if (m.w < .5) p = vec3(0., 0., 60.); 
#ifdef SHEET
  float in_ = smoothstep(.12, .42, uE), cs = cos(uTilt), sn = sin(uTilt); p.xy = p.xy * mix(uFit.xy, vec2(1.), in_); p.xy = mat2(cs, sn, -sn, cs) * p.xy + uFit.zw * (1. - in_); vN.xy = mat2(cs, sn, -sn, cs) * vN.xy;
  vec3 far = uTo.xyz + (p - uFrom) * vec3(.42, .42, .16); p = mix(p, far, uTo.w);
#ifdef INNER
  float lift = .5 * (1. - smoothstep(.40, .47, uE));
#endif
#ifdef FLAT
  p = vec3(p.xy + vec2(.035, -.07) * smoothstep(0., .1, uE), .004);
#endif
#endif
  vP = p; vUv = uvw; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
#ifdef INNER
  gl_Position.z = mix(gl_Position.z, -gl_Position.w, lift * .9);
#endif
}`;
export const shadeF = `precision highp float; uniform sampler2D uMap; in vec4 vUv; out vec4 o; void main() { if (texture(uMap, vUv.xy).a < .5) discard; o = vec4(1.); }`;
export const clothF = HEAD + `
uniform sampler2D uMap; in vec3 vP, vN; in vec4 vUv; in vec2 vA; flat in int vKind; flat in float vChange; out vec4 o;
void main() {
  vec4 t = texture(uMap, vUv.xy); float edge = clamp((t.a - .5) / max(fwidth(t.a), .001) + .5, 0., 1.); if (edge < .05) discard; vec3 V = normalize(vec3(0., 0., 5.) - vP), n = normalize(vN); float ao = vA.x; if (dot(n, V) < 0.) { n = -n; ao = vA.y; }
  vec3 c = t.rgb; float h = dot(c, vec3(.3, .5, .2)), wool = 1., gloss = .5, bump = .004;
  if ((vKind == 0 && vChange > 0.) || vKind == 4) {                  // the plain socks: knitted in the shader, or they look like rubber
    vec2 k = vUv.zw * vec2(64., 52.); float col_ = fract(k.x) - .5, st = fract(k.y + abs(col_) * 1.1), w = max(fwidth(k.x), fwidth(k.y)), knit = mix((.35 + .65 * smoothstep(.5, .28, abs(col_))) * (.55 + .45 * smoothstep(.0, .35, st) * smoothstep(1., .65, st)), .62, clamp(w * 1.3 - .25, 0., 1.)); c *= vKind == 4 ? .78 + .28 * knit : (1. + vChange) * (.35 + 1.0 * knit); h = knit * .5; gloss = .16; wool = 1.6; bump = vKind == 4 ? .002 : .006;
  }
  if (vKind == 7) { float l = dot(c, vec3(.3, .6, .1)); c = mix(vec3(.05, .42, .44), vec3(.55, .75, .70), .10) * (.12 + l * 1.25); h = l; }          // the scarf: only the hat is yellow
  if (vKind >= 1 && vKind <= 3) {                    // the shirts: the picture gives folds and seams, the stripes are drawn, so that they can go
    float s = mix(pow(texture(uMap, vUv.xy, 1.6).b, 2.2), t.b, .25), w = fwidth(vUv.z * 15.) + .02, x = abs(fract(vUv.z * 15.) - .5), blue = smoothstep(.27 + w, .27 - w, x); blue = mix(blue, .5, clamp(w * 1.4 - .3, 0., 1.));
    vec3 W = vec3(.70, .71, .69), B = vec3(.055, .14, .46); if (vKind == 1) blue = mix(blue, 1., vChange); if (vKind == 3) { blue *= 1. - vChange; W = mix(W, mix(vec3(.74, .27, .33), vec3(.56, .05, .10), smoothstep(.35, .85, noise(vUv.zw * 5.))), clamp(uRed * 1.7 - noise(vUv.zw * 4. + 3.) * .7, 0., 1.)); }
    c = mix(W, B, blue) * s * (vKind == 2 ? 1. + vChange : 1.); wool = .25; gloss = .8; bump = .002; h = s;
  }
  else if (vKind == 5) { float r = sin(vUv.z * 330.) * .5 + .5; bool brass = c.r > .25; c = brass ? c * vec3(1.6, 1.3, .8) : vec3(.090, .052, .030) * (.6 + .6 * r) + c * .5; gloss = brass ? 3. : .35; }
  else if (vKind == 6) { float g = noise(vUv.zw * 190.) * .6 + noise(vUv.zw * 420.) * .4; c = vec3(.25, .006, .010) * (.62 + .75 * g) + max(vec3(0.), c - vec3(.33, .02, .02)) * .8; h = g * .5; gloss = .20; bump = .005; }
  vec3 dx = dFdx(vP), dy = dFdy(vP), r1 = cross(dy, n), r2 = cross(n, dx); float det = dot(dx, r1); n = normalize(abs(det) * n - bump * sign(det) * (dFdx(h) * r1 + dFdy(h) * r2));
  vec3 Lv = uLamp - vP, Ld = normalize(Lv); float nl = dot(n, Ld), s = shadow(vP + n * .012, .010), lit = max(0., (nl + .12) / 1.12) * s, back = max(0., -nl) * s, nv = max(0., dot(n, V)); ao = pow(clamp(ao, 0., 1.), .72);
  vec3 H = normalize(Ld + V); float nh = max(0., dot(n, H)), spec = pow(nh, 14.) * .10 * gloss + pow(nh, 60.) * .35 * gloss + pow(nh, 260.) * .7 * gloss * smoothstep(.3, .6, noise(vUv.zw * 160.));
  vec3 wet = c * mix(c, vec3(1.), .55) * .72, key = WARM * fall(vP) * uOn; float thin = vKind >= 1 && vKind <= 3 ? .45 : .06;
  vec3 col = wet * key * (lit * 2.1 + back * thin) + wet * WARM * uOn * ao * (.26 + .22 * n.y) + wet * vec3(.30, .55, .62) * .16 * ao * max(0., n.z);
  col += key * spec * s * (.4 + .6 * ao) + key * wet * pow(1. - nv, 3.) * .55 * wool * (.35 + .65 * s) * ao; o = vec4(col * mix(.55, 1., ao), edge);
}`;
export const drumF = HEAD + `
uniform sampler2D uLight; uniform float uTurn, uHalf; in vec2 q; out vec4 o;
void main() {
  vec2 g = q * uHalf; float r = length(g); vec3 p; vec3 base = texture(uLight, g / 1.022 * .5 + .5).rgb; float a = atan(g.y, g.x) - uTurn + 1.5708, d = 1., in_ = r * 1.21 / 1.12, wall = smoothstep(1. - 1.5 * fwidth(in_), 1. + 1.5 * fwidth(in_), in_); p = in_ < 1. ? vec3(g * 1.21, -1.05) : vec3(g / r * 1.12, 5. - 5. * 1.12 / r);
  if (wall < 1.) {
    float i = (r - .50) / .036, row = floor(i), n = floor(6.2832 * (.50 + .036 * row) / .042), c = fract(a / 6.2832 * n + row * .37) - .5, y = fract(i) - .5;
    if (row >= 0. && row < 9.) { float s = smoothstep(.34, .16, abs(y)) * (.45 + .55 * smoothstep(.42, .12, abs(c))); d -= .62 * s; d += .25 * smoothstep(.2, .34, y * sign(g.y)) * smoothstep(.5, .36, y * sign(g.y)); }
    float k = (mod(a + .7854, 1.5708) - .7854) * r / .055, fl = k * exp(-k * k) * smoothstep(.36, .46, r) * smoothstep(.98, .86, r); vec2 tn = vec2(-g.y, g.x) / max(r, .01); d *= 1. + fl * (tn.y * .8 + .25 * sign(tn.y));
    d *= .93 + .14 * noise(vec2(a * 9., r * 60.)) * (.5 + .5 * r) + .05 * sin(a * 3. + 1.);
  }
  if (wall > 0.) { vec3 side = mix(base, vec3(.20, .12, .055), .7) * (1.1 + p.z * .55); float e = .8 + .3 * noise(vec2(a * 40., p.z * 9.)); base = mix(base * d, side * e, wall); d = 1.; }
  float s = shadow(p, .034), low = smoothstep(-.1, -.95, p.y); o = vec4(base * d * (.16 + 1.0 * s) * (1. - .45 * low) * uOn * 1.25, 1.);
}`;
export const ribV = `out vec3 vP, vN; out float vE; void main() { vE = normal.z; vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vN = mat3(modelMatrix) * vec3(normal.xy, 0.); gl_Position = projectionMatrix * viewMatrix * p; }`;
export const ribF = HEAD + `in vec3 vP, vN; in float vE; out vec4 o;
void main() { vec3 n = normalize(vN), V = normalize(vec3(0., 0., 5.) - vP), L = normalize(uLamp - vP), H = normalize(L + V); float s = shadow(vP + n * .02, .02), sp = pow(max(0., dot(n, H)), 18.);
  o = vec4(vec3(.30, .19, .09) * (.18 + 1.5 * max(0., dot(n, L)) * s * fall(vP)) * uOn * (1. + .4 * noise(vP.zz * 60.)) + WARM * sp * s * .8 * fall(vP) * uOn, smoothstep(.004, .10, vE)); }`;
export const dropV = `uniform vec4 uHit[11]; uniform float uPx; out float vA; float h1(float n) { return fract(sin(n) * 43758.5453); }
void main() { int k = int(position.x); vec4 h = uHit[k]; float a = h.z, s = position.y * 91.7 + position.z * 13.3, w = (position.y - .5) * 2.4, v = (1.1 + 1.9 * position.z) * (.55 + .6 * h.w); vec2 p = h.xy + vec2(sin(w) * v * a * .8, cos(w) * v * a - 9. * a * a);
  vA = h.w * smoothstep(.55, .1, a) * step(length(p), .985); float r = .004 + .010 * h1(s) * h1(s); gl_Position = projectionMatrix * viewMatrix * vec4(p, -.03 - .3 * h1(s + 2.), 1.); gl_PointSize = vA > 0. ? max(1., r * uPx) : 0.; }`;
export const dropF = HEAD + `in float vA; out vec4 o; void main() { vec2 c = gl_PointCoord * 2. - 1.; float r = dot(c, c); if (r > 1. || vA <= 0.) discard; float l = smoothstep(1., .5, r) * (.25 + 1.3 * smoothstep(.35, 0., length(c - vec2(-.1, -.45)))); o = vec4(WARM * l * vA * uOn * .8, 1.); }`;
export const foamF = HEAD + ` uniform vec4 uBlob[30], uHit[11]; uniform float uLevel, uT, uAge; in vec2 q; out vec4 o;
void main() { float f = 0.; for (int i = 0; i < 30; i++) { vec4 b = uBlob[i]; vec2 d = q - b.xy, r = normalize(b.xy + 1e-4); d = vec2(dot(d, r) * 1.5, dot(d, vec2(r.y, -r.x)) * .8) / b.z; f += b.w * exp(-dot(d, d)); } vec2 nq = mat2(cos(uT * 1.9), -sin(uT * 1.9), sin(uT * 1.9), cos(uT * 1.9)) * q; f *= .35 + 1.25 * noise(nq * 3.3 + 7.) * (.5 + noise(nq * 8.)); float y = q.y, h = -.80 - .12 * q.x + .048 * exp(-uAge * 5.) * sin(q.x * 7. + uAge * 26.); f *= smoothstep(1.02, .80, length(q)) ;
  float hh = y - h - .02 - .03 * sin(q.x * 5.3 + uT * .7) * sin(q.x * 2.1 - uT * 1.1); f += 1.25 * exp(-pow(hh / (.045 + .03 * sin(q.x * 3.7 - uT * .9)), 2.));                                        // the froth on the water
  f = min(f, .95 + .25 * smoothstep(.0, .3, uLevel)); float top = -1.05 + uLevel * 2.0 + uLevel * (.10 * sin(q.x * 3.1 + uT * 1.77) + .07 * sin(q.x * 6.3 - uT * 3.53) + .05 * exp(-uAge * 4.) - .16 * q.x); f += 1.3 * smoothstep(.0, .3, uLevel) * smoothstep(top + .22, top - .25, y);
  for (int i = 0; i < 11; i++) { vec4 h = uHit[i]; vec2 d = q - h.xy * vec2(.9, .62); float a = atan(d.y, d.x), rr = (.15 + .13 * h.w) * (1. + .25 * sin(a * 3. + h.x * 40.) + .15 * sin(a * 5. - h.y * 30.)); f -= 1.5 * h.w * exp(-h.z * 3.2) * smoothstep(0., .035, h.z) * smoothstep(0., .4, uLevel) * smoothstep(rr * 1.5, rr * .5, length(d)); }          // what lands presses the foam off the glass for a moment
  o = vec4(max(f, 0.), 0., 0., 1.); }`;
export const lastF = HEAD + `
uniform sampler2D uScene, uPlate, uSheet, uDisplay, uFoam, uSuds, uBench, uAwake; uniform float uMirror, uOpen, uClear; uniform vec3 uNear; uniform vec4 uKnock; uniform vec4 uFrame, uD, uSlosh; uniform vec2 uSize, uC; uniform vec3 uShake; uniform float uR, uT, uHalf, uK, uGlow; in vec2 q; out vec4 o;
vec3 srgb(vec3 c) { c = max(c, 0.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
vec3 metal(vec2 m) {                                   // the plate; beyond its edges the row of machines goes on, dark
  float dim = 1.; vec2 p = m; float over = 0.;
  if (p.x > 1880.) { over = smoothstep(1880., 1920., p.x); } if (p.x < 40.) { over = smoothstep(40., 0., p.x); }
  vec3 a = texture(uPlate, vec2(clamp(p.x, 1., 1919.), 1088. - clamp(p.y, 1., 1087.)) / vec2(1920., 1088.)).rgb; float beyond = max(smoothstep(14., -30., p.y), smoothstep(1074., 1118., p.y)); if (beyond > 0.) { vec2 k = vec2(275. + abs(mod(p.x, 260.) - 130.), 30. + abs(mod(p.y, 560.) - 280.)); a = mix(a, texture(uPlate, vec2(k.x, 1088. - k.y) / vec2(1920., 1088.)).rgb * (p.y < 500. ? 1. : .45), beyond); } if (over <= 0.) return a;
  float side = p.x > 960. ? 1. : -1.; vec2 c = vec2(943. + side * 1380., 543.), d = p - c; float r = length(d); vec3 b = texture(uPlate, vec2(clamp(p.x - side * 1380., 1., 1919.), 1088. - clamp(p.y, 1., 1087.)) / vec2(1920., 1088.)).rgb;
  float l = dot(b, vec3(.33)); b = mix(b, l * vec3(.55, .95, 1.), .85) * .22; if (r < 395.) b = vec3(.001, .002, .0025) * (1. + 2. * smoothstep(300., 395., r)); return mix(a, b, over);
}
void main() {
  vec2 px = vec2(q.x * .5 + .5, .5 - q.y * .5) * uSize + uShake.xy; vec2 g = (px - uC) / uR; g.y = -g.y; float r = length(g); vec3 c;
  if (r < 1.02) {
    vec2 s = g * (1. - .055 * pow(min(r, 1.), 7.)); float age = uSlosh.x, wave = .044 * exp(-age * 5.) * sin(g.x * 7. + age * 26.) + .008 * sin(g.x * 13. - uT * 5.) + .010 * sin(g.x * 5. + uT * 7.1), level = -.76 - .13 * g.x + wave * uSlosh.w, deep = level - g.y, in_ = smoothstep(-.004, .012, deep) * uClear;
    s += in_ * .012 * vec2(noise(g * 14. + uT * 1.3) - .5, noise(g * 14. - uT * 1.7) - .5); vec3 i = texture(uScene, s / uHalf * .5 + .5).rgb;
    i = mix(i, i * vec3(.50, .68, .68) + vec3(.012, .020, .019) * uOn, in_ * .9); 
    float rim = smoothstep(.86, 1., r); i *= 1. - .62 * rim; i += vec3(.10, .16, .18) * .05 * rim;                                    // the bowl of the glass
    
    float cy = uT / 1.77778, f0 = fract(cy), f1 = fract(cy + .5), F = texture(uFoam, g * .5 + .5).r; vec2 way = (vec2(g.y, -g.x) * .55 + vec2(0., -.10)) * .62;                 // the foam slides round with the drum
    float few = 1.7 * (1. - smoothstep(.25, 1.1, F)), s0 = texture(uSuds, g * .92 - way * f0 + vec2(.37, .71) * floor(cy), few).r, s1 = texture(uSuds, g * .92 - way * f1 + vec2(.61, .23) * floor(cy + .5), few).r, w1 = abs(f0 * 2. - 1.), sud = mix(s0, s1, w1), sd = (sud - .5) / sqrt(w1 * w1 + (1. - w1) * (1. - w1)) + .5;
    // white where it is thick: every bubble a bright skin round a slightly darker middle, soft heaps over it all, lit from the lamp above
    float body = clamp(F, 0., 1.6), al = smoothstep(.98 - body, 1.26 - body * .85, sd + .12) * smoothstep(.10, .34, F), hi = distance(vec3(g, 0.), vec3(.06, 1.25, .3)), thick = smoothstep(.35, 1.15, body); float ha = -uT * .192; vec2 hq = mat2(cos(ha), sin(ha), -sin(ha), cos(ha)) * g * 2.6 + 9.; float heap = noise(hq) * .7 + noise(hq * 2.1 + 5.) * .3, up = noise(hq + vec2(.05, .3)) * .7 + noise((hq + vec2(.05, .3)) * 2.1 + 5.) * .3, big = texture(uSuds, g * .42 - way * f0 * .4 + vec2(.37, .71) * floor(cy)).r, big1 = texture(uSuds, g * .42 - way * f1 * .4 + vec2(.61, .23) * floor(cy + .5)).r; big = mix(big, big1, w1);
    vec3 suds = (mix(WARM, vec3(1., .97, .92), .72) * uOn * (1.9 / (.45 + hi * hi * .62)) + vec3(.06, .10, .11)) * (mix(.16, .30, thick) + mix(.95, .85, thick) * sd * sd) * mix(1., .55 + .75 * big, thick) * max(.62, 1.06 + thick * (1.0 * (heap - up) - .35 * smoothstep(.6, .15, heap)));
    al *= mix(.2, 1., uOn) * uClear; suds *= .92 + .30 * uSlosh.z; i = mix(i, suds, al * .93);
    // the bench opposite, in the glass: she stands out against the drum while its lamp burns, and is all there is when it's out. uNear: how large, and a nod
    if (uMirror > .002) {
      vec2 mu = (g * (1. + .10 * r * r) + vec2(0., uNear.z)) * uNear.x, at = vec2(.5 - mu.x + uNear.y * .075, .5 + mu.y + uNear.y * .150); vec3 mir = texture(uBench, at).rgb; if (uOpen > 0.) mir = mix(mir, texture(uAwake, at).rgb, uOpen);
      vec2 w = (at - vec2(.545, .60)) / vec2(.21, .27); float who = smoothstep(1.35, .55, length(w)), hat = smoothstep(.84, .96, 1. - mir.b / max(mir.g, .004)) * smoothstep(.02, .09, mir.g) * who; mir = mix(mir * mir * 1.5, mir, .5);
      mir *= mix(mix(.30, 1.5, who) * (1. + 1.4 * hat), mix(.62, 1.0, who) * (1. - .55 * smoothstep(.45, 1.05, length(g - vec2(-.05, .1)))), 1. - uOn); i = i * (1. - (.25 + .45 * who) * uMirror * (1. - al)) + mir * vec3(.94, 1., 1.03) * uMirror * (1. - .75 * al) * (1. - .5 * rim);
    }
    { vec2 k = g - uKnock.xy; float a = uKnock.z, d = length(k); i += uKnock.w * uOn * WARM * (exp(-a * 24.) * (1.7 * exp(-d * d * 2600.) + .08 * exp(-d * d * 220.)) + .10 * exp(-a * 16.) * exp(-pow((d - .02 - a * 1.1) / .008, 2.)) * smoothstep(.3, .0, d)); }
    float arc = exp(-pow((r - .955) / .012, 2.)) * smoothstep(.55, 1., dot(g / max(r, .01), normalize(vec2(-.7, .7)))); i += vec3(.45, .75, .85) * .10 * arc; c = i;
  }
  if (r > .985) {
    vec2 m = vec2(943. + g.x * 366., 543. - g.y * 366.); vec3 p = metal(m); vec2 n = g / r;
    float near = smoothstep(1.42, 1.0, r); p = mix(p * vec3(1., 1., 1.), p, uOn); float warm = max(0., p.r - p.b); p -= (1. - uOn) * vec3(warm, warm * .55, 0.) * smoothstep(1.5, 1.1, r); 
    vec3 spill = texture(uScene, n * (.93 - .42 * clamp(r - 1., 0., .5)) / uHalf * .5 + .5, 5.).rgb; float bev = smoothstep(1.06, 1.14, r) * smoothstep(1.40, 1.12, r); p += spill * (.10 * bev + .05 * smoothstep(1.42, 1.3, r) * bev) * (.6 + p * 6.); p = mix(p, p * .8, smoothstep(1.05, 1.0, r)); c = r < 1.02 ? mix(c, p, smoothstep(.985, 1.004, r)) : p;
  }
  vec2 d = (px - uD.xy) / uD.zw; if (d.x > 0. && d.x < 1. && d.y > 0. && d.y < 1.) { vec4 t = texture(uSheet, uFrame.xy + vec2(d.x, -d.y) * uFrame.zw); vec2 w = (d - vec2(.172, .232)) / vec2(.648, .50); vec3 k = t.rgb * 1.5; if (w.x > 0. && w.x < 1. && w.y > 0. && w.y < 1.) k = texture(uDisplay, vec2(w.x, 1. - w.y)).rgb * 1.15 + .002; c = mix(c, k, t.a); }
  else { vec2 e = (px - uD.xy - uD.zw * .5) / uD.z; c += vec3(.02, .10, .09) * .05 * exp(-dot(e, e) * 3.); }
  c *= 1.55; c = c / (1. + .28 * c) ; c = mix(c, smoothstep(0., 1., c), .25); o = vec4(srgb(c) + (hash(gl_FragCoord.xy + fract(uT) * 17.) - .5) / 200., 1.);
}`;

const SRGB = `vec3 srgb(vec3 c) { c = max(c, 0.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }`;
export const sheetShadeF = `precision highp float; in vec3 vP; out vec4 o; void main() { if (vP.z > -.02) discard; o = vec4(1.); }`;
export const sheetF = HEAD + SRGB + `
uniform sampler2D uOld; uniform float uE, uTall; in vec3 vP, vN; in vec4 vUv; in vec2 vA; out vec4 o;
void main() {
#ifdef FLAT
  if (length(vP.xy) < 1.0) discard; o = vec4(0., 0., 0., .5 * smoothstep(.02, .14, uE)); return;
#endif
#ifdef INNER
  if (vP.z > .012) discard;
#else
  if (vP.z < -.012) discard;
#endif
  vec2 uv = uTall > .5 ? vec2(vUv.w, vUv.z) : vec2(vUv.z, 1. - vUv.w); vec3 c = texture(uOld, uv).rgb, V = normalize(vec3(0., 0., 5.) - vP), n = normalize(vN); if (dot(n, V) < 0.) n = -n;
  vec2 w = uv * vec2(2.1, 1.); float far = length(w - vec2(1.05, .5)), fbm = noise(w * 5.) * .5 + noise(w * 11. + 3.) * .27 + noise(w * 23. + 7.) * .15 + noise(w * 51.) * .08, wet = smoothstep(0., .10, uE * 9. - far * 1.1 - 1.3 * fbm + .25), lay = smoothstep(.02, .16, uE); vec3 L = normalize(vec3(-.25, .85, .62)), H = normalize(L + V); float nl = dot(n, L), nh = max(0., dot(n, H));
  vec3 dark = mix(c, c * c * .62 + c * .20, wet), out_ = dark * mix(1., .16 + 1.36 * max(0., nl), lay) + vec3(.55, .85, .95) * wet * lay * (pow(nh, 30.) * .10 + pow(nh, 200.) * .35);
#ifdef INNER
  vec3 Ld = normalize(uLamp - vP); float s = shadow(vP + n * .02, .012), l = max(0., (dot(n, Ld) + .12) / 1.12) * s; vec3 key = WARM * fall(vP), h2 = normalize(Ld + V); vec3 lit = dark * key * l * 2.8 + dark * (WARM * .4 + vec3(.12, .15, .16)) * (1. + .3 * n.y) + key * s * pow(max(0., dot(n, h2)), 40.) * .12;
  o = vec4(mix(out_, lit, smoothstep(.0, -.35, vP.z)), 1.);
#else
  o = vec4(srgb(out_), 1.);
#endif
}`;
