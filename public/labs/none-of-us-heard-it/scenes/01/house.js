// The house as a shader. One plane: in every window the ray goes on into a box-shaped room (a painted picture bent into a box), a cut-out person, a curtain.
export const CW = 1.14, C = 39, ANCH = 7.5;                       // a flat is 1.14 wide and 1 high; row r reaches from y = 7.5 - r down to 6.5 - r
export const PANE = [.125, .165, .875, .815];                     // where the glass sits in its panel (work/prep.py puts it there)
export const COMMON = /* glsl */`
precision highp float; precision highp int;
#define TICK (1.5 * exp(-(vP.x + 15.) * (vP.x + 15.) / 620. - (vP.y + 13.) * (vP.y + 13.) / 330.) + .05)
uniform float uTime, uGrain, uExpo;
float h21(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
vec3 finish(vec3 c) {
  c = max(c, 0.) * uExpo; c = 1. - exp(-c * 1.25); c = pow(c, vec3(1. / 2.2)); c = mix(c, c * c * (3. - 2. * c), .55);
  float g = h21(floor(gl_FragCoord.xy) + fract(uGrain * 7.13) * 311.) - .5; return c + g * .035 * (1.1 - dot(c, vec3(.33)));
}`;
export const HOUSE_V = /* glsl */`out vec3 vP; void main() { vP = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`;
export const HOUSE_F = /* glsl */`${COMMON}
#define CW ${CW.toFixed(3)}
in vec3 vP; out vec4 o;
uniform sampler2D tRooms, tWall, tPeople, tHome, tBefore, tS, tG; uniform highp sampler2D tA, tB;
uniform vec3 uEye, uAmb, uTick, uSweep[3]; uniform vec4 uTv; uniform vec2 uHomeCell, uHer;
uniform float uTop, uRows, uKick, uShake, uCount, uPeople, uTvOn, uDoor, uStep, uFlat, uSway, uLoud; uniform vec3 uGel[24];
const vec4 PN = vec4(${PANE.map((v) => v.toFixed(4)).join(',')});
const vec3 WARM = vec3(1., .60, .20), COLD = vec3(.10, .36, 1.);
void main() {
  vec2 g = vec2(vP.x / CW + ${(C / 2).toFixed(1)}, ${ANCH.toFixed(1)} - vP.y), dx = dFdx(g), dy = dFdy(g);
  vec2 id = floor(g); float hh = h21(id + 3.7), h2 = h21(id * 1.7 + 11.);
  g += uShake * (vec2(h21(id + uCount), h21(id + uCount + 9.)) - .5) * .05; g = clamp(g, id + .001, id + .999);
  vec2 f = g - id; ivec2 e = ivec2(int(id.x), int(id.y - uTop)); bool home = distance(id, uHomeCell) < .5;
  vec4 S = texelFetch(tS, e, 0), A = texelFetch(tA, e, 0), B = texelFetch(tB, e, 0); vec4 G4 = texelFetch(tG, e, 0); vec3 G = G4.rgb; G *= G * 2.;
  float L = S.r * 2., T = S.g * 2., O = S.b, tint = S.a;
  // ---- the panel
  float v = floor(hh * 11.99); vec2 wu = vec2((mod(v, 4.) + f.x) / 4., 1. - (floor(v / 4.) + f.y) / 3.), ws = vec2(.25, 1. / 3.);
  vec4 w = textureGrad(tWall, wu, dx * ws, dy * ws * vec2(1., -1.));
  // ---- the room behind the glass
  vec2 ps = PN.zw - PN.xy, p = clamp((f - PN.xy) / ps, 0., 1.), px = dx / ps, py = dy / ps; vec3 c = vec3(0.);
  if (w.a < .995) {
    vec2 mid = vec2((id.x + .5 - ${(C / 2).toFixed(1)}) * CW, ${ANCH.toFixed(1)} - id.y - .5), sl = clamp((mid - uEye.xy) / uEye.z, -.8, .8) * vec2(1., -1.);
    vec2 d = (p - .5) * .65 + sl * 1.15, tt = mix(-p / min(d, -1e-4), (1. - p) / max(d, 1e-4), step(0., d)); float t = clamp(min(tt.x, tt.y), 0., 1.);
    vec2 q = p + d * t, r = clamp(.5 + (q - .5) / (1. + t * .65), .012, .988); vec3 rm;
    float k = floor(G4.a * 25.5 + .001);
    vec3 open_ = vec3(0.); if (home) { vec2 hu = vec2(clamp(r.x, .004, .996) * .5, 1. - r.y); rm = texture(tHome, hu).rgb; open_ = texture(tHome, hu + vec2(.5, 0.)).rgb;
      float fl = (r.y - .758) / .242; if (fl > 0. && uStep > 0.) {                   // his shadow walks in, head first; himself we never see
        float Y = 1. - (uStep - fl) / 1.12, X = (r.x - .686 + .018 * fl) / (.146 * (1.12 + 1.0 * fl)), b = .012 + .03 * fl, ax = abs(X + .012 * sin(Y * 9.));
        #define IN(e) (1. - smoothstep(-b, b, e))
        float w = .128 + .032 * smoothstep(.36, .70, Y) - .112 * smoothstep(.775, .868, Y) - .008 * smoothstep(.46, .52, Y) * smoothstep(.62, .54, Y) * 2.;       // a man in a coat: hem, arms, shoulders, neck
        float coat = IN(ax - w) * IN((.36 + .03 * sin(X * 14.) - Y) * .8) * IN((Y - .95) * .8), leg = max(IN(abs(X - .062) - .046), IN(abs(X + .058) - .042)) * IN(Y - .42), head = IN((length(vec2(X * 1.12, (Y - .922) * .95)) - .076));
        open_ *= mix(vec3(1.), vec3(.050, .026, .016), .97 * smoothstep(0., .04, fl) * max(max(coat, leg), head)); } }    else { vec2 rs = vec2(1. / 6., .25); rm = textureGrad(tRooms, vec2((mod(k, 6.) + r.x) / 6., 1. - (floor(k / 6.) + r.y) / 4.), px * rs, py * rs * vec2(1., -1.)).rgb; }
    float lum = dot(rm, vec3(.3, .55, .15)); if (!home) { rm = max(mix(vec3(lum), rm, 1.18 + .30 * uLoud), 0.); rm = mix(rm, (rm * .55 + lum * .45) * uGel[int(k)], uLoud); }      // when the house goes mad, pale rooms get a coloured bulb
    vec3 lamp = mix(vec3(1.), WARM * 1.5, tint), lit = mix(rm * 1.9, (mix(vec3(lum), rm, .4) * 1.5 + .30) * WARM * 1.55, tint) * L + (mix(vec3(lum), rm, .35) * vec3(1.9, 1.6, 1.4) + .16) * vec3(.16, .42, 1.) * 1.75 * T;
    float edge = smoothstep(0., .5, t); c = lit * mix(.75, 1., edge);
    if (home) c = open_ * uDoor * 2.6 + (lum * 2.2 + .02) * (uTick * TICK * 1.1 + COLD * T * 1.2 + vec3(.004, .007, .014));
    // the television: the last picture of the scene before, in every room
    if (B.w > .001 || (home && uTvOn > .001)) {
      vec4 R = home ? uTv : vec4(.5, .55, .60, .58); float on = home ? uTvOn : B.w; vec2 z = p + (home ? vec2(0.) : d * .45), u = (z - R.xy) / R.zw + .5, m = abs(u - .5);
      vec3 mean = textureLod(tBefore, vec2(.5), 7.).rgb; if (!home) c += (lum * 1.1 + .06) * mean * on * 1.3;
      float box = max(m.x * 1. , m.y * 1.); if (box < .56) c = vec3(.012); if (m.x < .5 && m.y < .5) c = mix(vec3(.006), texture(tBefore, vec2(u.x, 1. - u.y)).rgb * mix(1.15, .8, step(.999, uTvOn) * float(home)), on);
      if (!home) { vec3 s = c; c = s; }
    }
    // the person
    if (A.z > 0.) {
      vec2 z = p + d * (home ? .12 : .22); if (!home) z.x += (1. + B.y - z.y) * uSway * (h2 > .5 ? 1. : -1.) * (.5 + hh); float asp = A.z / A.w * uPeople, pw = B.z * asp * ps.y / (ps.x * CW); vec2 u = vec2((z.x - B.x) / pw + .5, (1. + B.y - z.y) / B.z);
      if (u.x > 0. && u.x < 1. && u.y > 0. && u.y < 1.) {
        vec2 gs = A.zw / vec2(pw, B.z); vec4 m = textureGrad(tPeople, A.xy + u * A.zw, px * gs, -py * gs);
        vec3 l = home ? uDoor * vec3(1.5, 1.05, .6) + uTick * TICK * 3.4 + uHer.x * vec3(.55, .75, 1.) + COLD * T : mix(vec3(1.), WARM * 1.6, tint * .8) * L * 1.25 + vec3(.22, .48, 1.) * 1.35 * T + B.w * vec3(.10, .11, .12); l *= mix(1., .62, uLoud) * (1. - .45 * uFlat) * (home ? 0. : 1.) + (home ? 1. : 0.);
        c = mix(c, m.rgb * l, m.a);
      }
    }
    // the curtain
    float cx = p.x + sl.x * .05 + sin(p.y * 5. + hh * 9.) * .006, half_ = O * .86, sx = abs(cx - .5) * 2., cu = smoothstep(half_ - .015, half_ + .015, sx), gather = (sx - half_) / (1.04 - half_), fold = sin(gather * (18. + 8. * h2) + hh * 20. + sin(p.y * 4. + hh * 7.) * .5); fold = .50 + .34 * fold + .16 * fold * fold;
    vec3 cloth = h2 < .3 ? vec3(.86, .74, .52) : h2 < .55 ? vec3(.80, .26, .12) : h2 < .8 ? vec3(.30, .52, .34) : vec3(.82, .55, .16); cloth *= mix(1., .72 + .28 * step(.5, fract(p.y * 7. + step(.5, fract(gather * 5.)) * .5)), step(.6, fract(hh * 7.))); cloth = mix(cloth, vec3(dot(cloth, vec3(.4))) + .28, .55 * tint);
    c = mix(c, cloth * fold * ((mix(vec3(1.), WARM * 1.7, tint) * L * mix(.75, 1.25, step(O, .4)) + vec3(.2, .46, 1.) * T * .8) * (.75 + .5 * p.y) + .0022), cu * (home ? 0. : 1.));
    c += uFlat * (WARM * L * tint + COLD * T) * .35;                                       // from far away a lit window is simply light
    c += vec3(.0030, .0055, .012) * (1.25 - p.y) + uTick * TICK * .03;                                // the glass has a little night on it
  }
  // ---- light on the concrete
  vec2 pc = (PN.xy + PN.zw) * .5, dd = max(abs(f - pc) - ps * .5, 0.) * vec2(CW, 1.); float near = max(exp(-length(dd) * 11.) - .20, 0.) * 1.25;
  vec2 gu = vec2(g.x / ${C.toFixed(1)}, (g.y - uTop) / uRows); vec3 b1 = textureLod(tG, gu, 1.2).rgb, b2 = textureLod(tG, gu, 3.).rgb;
  float sw = 0.; for (int i = 0; i < 3; i++) sw += uSweep[i].z * exp(-pow((vP.x - uSweep[i].x - vP.y * .22) / uSweep[i].y, 2.));
  vec3 light = uAmb * (.75 + .25 * smoothstep(-14., 14., vP.y)) + G * near * near * 1.0 + G * near * .28 + b1 * b1 * .34 + b2 * b2 * .34 + vec3(1., .86, .62) * sw + uTick * TICK;
  // the kick: small bulbs in the seams
  vec2 corner = floor(g + .5), cd = (g - corner) * vec2(CW, 1.); float bulb = step(.5, 1. - mod(corner.x, 3.)) * step(.5, 1. - mod(corner.y + 40., 2.)), bl = length(cd); 
  light += bulb * uKick * vec3(1., .50, .22) * .75 * exp(-bl * 6.5);
  vec3 wall = w.rgb * light; float px_ = fwidth(vP.x); wall = mix(wall, mix(vec3(.30, .20, .12) * (light + .02), vec3(1.6, 1.0, .45) * uKick * 2.4, uKick), bulb * smoothstep(.020 + px_, .020 - px_, bl)); wall += bulb * uKick * vec3(1., .55, .2) * .55 * exp(-bl * bl * 160.);
  c += vec3(1., .86, .62) * sw * .10;
  o = vec4(finish(mix(c, wall, w.a)), 1.);
}`;
// everything that is not the house: sky, far towers, ground, the stairwell, the roof
export const SKY_F = /* glsl */`${COMMON}
in vec3 vP; out vec4 o; uniform sampler2D tSky; uniform float uDawn, uHas; uniform vec3 uTick;
void main() { vec2 u = vec2(vP.x / 420. + .5, vP.y / 210. + .5); vec3 c = mix(vec3(.007, .016, .034), vec3(.0015, .003, .010), smoothstep(.45, .95, u.y));
  if (uHas > .5) { u.x = 1. - abs(1. - mod(u.x, 2.)); c = texture(tSky, clamp(u, .002, .998)).rgb * 1.25; } c += uDawn * vec3(.10, .045, .03) * exp(-pow((u.y - .5) / .16, 2.)); o = vec4(finish(c), 1.); }`;
export const TOWER_F = /* glsl */`${COMMON}
in vec3 vP; out vec4 o; uniform sampler2D tMask; uniform vec4 uBox; uniform float uOn, uHaze, uParty; uniform vec3 uNear;
void main() { vec2 g = (vP.xy - uBox.xy) / vec2(${CW.toFixed(3)}, 1.); g.y = uBox.w - g.y; vec2 id = floor(g), f = g - id, a = abs(f - vec2(.5, .49)) - vec2(.36, .31), fw = fwidth(g);
  float pane = (1. - smoothstep(-fw.x, fw.x, a.x)) * (1. - smoothstep(-fw.y, fw.y, a.y)), hh = h21(id + uBox.z); vec2 mu = (g - vec2(-1., 1.)) / vec2(27., 11.); 
  float m = texelFetch(tMask, ivec2(clamp(id - vec2(-1., 1.), vec2(0.), vec2(26., 10.))), 0).r * step(0., mu.x) * step(mu.x, 1.) * step(0., mu.y) * step(mu.y, 1.), gl = textureLod(tMask, clamp(mu, 0., 1.), 1.6).r * step(-.1, mu.x) * step(mu.x, 1.1) * step(-.1, mu.y) * step(mu.y, 1.15);
  float seam = 1. - .35 * smoothstep(.06, .0, min(min(f.x, 1. - f.x), min(f.y, 1. - f.y)));
  vec3 wall = uNear * seam * (.8 + .4 * h21(id * .7 + 5.)) + vec3(1., .62, .25) * gl * uOn * .10, win = vec3(.002, .004, .009) + vec3(1., .62, .24) * (m * uOn * 2.4 + (1. - m) * step(.965, hh) * .5 + (1. - m) * uParty * step(.42, hh) * (.5 + .5 * cos(6.283 * (hh * 9. + vec3(.02, .30, .62)))) * vec3(1., .75, .55) * .34);
  o = vec4(finish(mix(mix(wall, win, pane), vec3(.007, .015, .031), uHaze * (1. - m * uOn))), 1.); }`;
export const STAIR_F = /* glsl */`${COMMON}
in vec3 vP; out vec4 o; uniform vec4 uBox; uniform float uLift, uLiftOn, uClimb, uKick; uniform vec3 uAmb, uTick;
void main() { float x = (vP.x - uBox.x) / uBox.z, y = (vP.y - uBox.y); float row = floor(y), fy = fract(y), ax = abs(x - .5), fw = fwidth(x) + .001, fh = fwidth(y);
  float n = h21(floor(vP.xy * 46.)) * .5 + h21(floor(vP.xy * 17.)) * .5; vec3 c = vec3(.42) * (.7 + .5 * n) * (uAmb + uTick * TICK);
  float gl = (1. - smoothstep(.30, .30 + fw * 2., ax)) * smoothstep(.10, .10 + fh * 2., fy) * (1. - smoothstep(.94 - fh, .94 + fh, fy));
  float lamp = smoothstep(.0, .5, uClimb - row) , brick = .72 + .28 * step(.06, fract(x * 9.)) * step(.08, fract(y * 6.));
  float cab = exp(-pow((y - uLift - .5) / .55, 4.)); vec3 inside = vec3(.006, .010, .018) + vec3(1., .74, .36) * brick * (lamp * .85 + cab * uLiftOn * 1.8);
  c += vec3(1., .7, .3) * (cab * uLiftOn * .35 + lamp * .05) * exp(-max(ax - .3, 0.) * 7.); o = vec4(finish(mix(c, inside, gl)), 1.); }`;
export const GROUND_F = /* glsl */`${COMMON}
in vec3 vP; out vec4 o; uniform sampler2D tG; uniform vec3 uEye, uAmb, uTick, uSweep[3]; uniform float uTop, uRows;
void main() { vec3 d = normalize(vP - uEye); d.y = -d.y; float n = h21(floor(vP.xz * vec2(7., 3.))) - .5, t = -vP.z / min(d.z, -.01); vec3 q = vP + d * t; vec2 g = vec2((q.x + n * .5) / ${CW.toFixed(3)} + ${(C / 2).toFixed(1)}, ${ANCH.toFixed(1)} - q.y - n), u = vec2(g.x / ${C.toFixed(1)}, (g.y - uTop) / uRows);
  vec3 r = u.x > 0. && u.x < 1. && u.y > 0. && u.y < 1. ? textureLod(tG, u, 1.4).rgb : vec3(0.); r *= r; float sw = 0.; for (int i = 0; i < 3; i++) sw += uSweep[i].z * exp(-pow((vP.x - uSweep[i].x - 3.) / (uSweep[i].y * 1.3), 2.));
  o = vec4(finish(uAmb * .18 + r * .55 + uTick * .25 * exp(-vP.z * .06) + vec3(1., .86, .62) * sw * .5), 1.); }`;
