// The shaders of the paper tablecloth. World: 1 unit = 1 pixel of the big window, 0,0 = the middle of the gap she never drew on, y down, z up towards the eye.
const VIEW = `
uniform vec3 V, VI;                   // middle of the view x, y, pixels per unit; VI: the same for the ink and the light, which reach further while the cloth still flies
uniform vec2 O, Z;                    // where that middle lies in the window, size of the window (CSS pixels)
const float EYE = 2400.;
vec4 see(vec3 w) { float W = max(.08, 1. - w.z / EYE); vec2 q = ((w.xy - V.xy) * V.z) / W + O; vec2 n = q / Z * 2. - 1.; return vec4(n.x * W, -n.y * W, (-w.z / 4000.) * W, W); }
vec2 inky(vec2 p) { vec2 q = ((p - VI.xy) * VI.z + O) / Z; return vec2(q.x, 1. - q.y); }
`;
const NOISE = `
float h1(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 1.7 + p.y * 3.1); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
vec3 s(vec3 c) { return pow(max(c, 0.), vec3(1. / 2.2)); }
`;
export const ink = {                  // every piece of a pen line: a short thick line with round ends, there from its own second on
  vertex: `precision highp float; precision highp sampler2D; ${VIEW}
in vec2 position; in vec4 aP; in vec4 aT; in vec2 aK; uniform sampler2D tFig; uniform float T, side, dpr; out vec2 q; out float len, hw; out vec3 col;
void main() {
  float st = mod(aK.x, 4.), back = step(8., aK.x); vec4 f = texelFetch(tFig, ivec2(int(aK.y + .5), 0), 0), g = texelFetch(tFig, ivec2(int(aK.y + .5), 1), 0);
  if (T < aT.x || g.y < .004 || (back > .5) != (side > .5) && back > .5) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float ghost = side > .5 && back < .5 ? 1. : 0.; vec2 a = aP.xy, b = mix(aP.xy, aP.zw, clamp((T - aT.x) / max(.001, aT.y), 0., 1.));
  float c = cos(f.w), n = sin(f.w); vec2 k = vec2(f.z, g.x); a *= k; b *= k; a = vec2(a.x * c - a.y * n, a.x * n + a.y * c) + f.xy; b = vec2(b.x * c - b.y * n, b.x * n + b.y * c) + f.xy; if (ghost > .5) { a.x = -a.x; b.x = -b.x; }
  float now = 1. - smoothstep(aT.w, aT.w + 1.3, T); a = (a - VI.xy) * VI.z + O; b = (b - VI.xy) * VI.z + O; hw = max(.62 / dpr, aT.z * .5 * VI.z * (st == 1. ? 1. + .3 * now : 1. + .34 * max(0., g.z))); float fine = min(1., aT.z * .5 * VI.z * dpr / .62);
  vec2 d = b - a; len = length(d); d = len > .001 ? d / len : vec2(1., 0.); float e = hw + 1.; vec2 p = mix(a, b, step(0., position.x)) + d * e * sign(position.x) + vec2(-d.y, d.x) * e * position.y; q = vec2(dot(p - a, d), dot(p - a, vec2(-d.y, d.x)));
  float mine = abs(g.z); col = st < .5 ? vec3(1. - mine, g.z < 0. ? mine : 0., g.z > 0. ? mine : 0.) : st < 1.5 ? vec3(1, 0, now) : st < 2.5 ? vec3(0, 0, 1) : vec3(0, 1, 0); col *= g.y * fine; if (ghost > .5) col = vec3(.12, 0, 0) * max(col.r, max(col.g, col.b));
  vec2 o = p / Z * 2. - 1.; gl_Position = vec4(o.x, -o.y, 0., 1.);
}`,
  fragment: `precision highp float; in vec2 q; in float len, hw; in vec3 col; uniform float dpr; out vec4 o; void main() { float d = length(vec2(q.x - clamp(q.x, 0., len), q.y)); float a = clamp((hw - d) * dpr + .5, 0., 1.); if (a <= 0.) discard; o = vec4(col * a, a); }`,
};
export const beams = {                // the light of the door on the table: red = door light, green = what no light reaches
  vertex: `precision highp float; in vec2 position; out vec2 u; void main() { u = position * .5 + .5; gl_Position = vec4(position, 0., 1.); }`,
  fragment: `precision highp float; ${VIEW} in vec2 u; uniform vec4 B0[4]; uniform vec4 B1[4]; out vec4 o;
void main() { vec2 p = (vec2(u.x, 1. - u.y) * Z - O) / VI.z + VI.xy; float L = 0.;
  for (int i = 0; i < 4; i++) { if (B1[i].z <= 0.) continue; vec2 d = p - B0[i].xy; float r = length(d), a = dot(d, vec2(-B0[i].w, B0[i].z)) / max(r, 1.), f = dot(d, B0[i].zw); float w = .012 + r * .0000075; L += f <= 0. ? 0. : smoothstep(B1[i].x - w, B1[i].x + w, a) * (1. - smoothstep(B1[i].y - w, B1[i].y + w, a)) * B1[i].z * (1.25 - .25 * smoothstep(600., 2600., r)); }
  o = vec4(min(L, 1.4) / 1.4, 1., 0., 1.); }`,
};
export const shadow = {               // somebody stands in that light
  vertex: `precision highp float; ${VIEW} in vec2 position; in vec4 aA; in vec4 aB; in vec4 aC; out vec2 u; out vec3 k; void main() { vec2 p = position; u = vec2((aC.x + p.x * .5 + .5) * aC.z, 1. - (aC.y + .5 - p.y * .5) * aC.w); vec2 w = vec2(p.x * .5 * aB.x, -(p.y * .5 + .5) * abs(aB.x) + aB.y); float up = -w.y; vec2 at = aA.xy + vec2(w.x, w.y) + vec2(aA.z, aA.w) * up; k = vec3(aB.z, aB.w, up / abs(aB.x)); vec2 q = ((at - VI.xy) * VI.z + O) / Z * 2. - 1.; gl_Position = vec4(q.x, -q.y, 0., 1.); }`,
  fragment: `precision highp float; in vec2 u; in vec3 k; uniform sampler2D tS; out vec4 o; void main() { float d = texture(tS, u).r; d = pow(d, 1. / 2.2) - .5; float soft = max(k.y * (.35 + .9 * k.z), fwidth(d) * 1.1); float a = smoothstep(-soft, soft, d) * abs(k.x); o = k.x > 0. ? vec4(1. - a, 1. - a * .30, 1., 1.) : vec4(1. - a * .92, 1. - a, 1., 1.); }`,
};
export const cloth = {
  vertex: `precision highp float; precision highp sampler2D; ${VIEW} ${NOISE}
in vec2 position; uniform float E, hop; uniform vec4 R; uniform vec2 C; uniform sampler2D tOld; out vec2 p; out vec3 n; out float z;
vec3 lie(vec2 q) {
  vec3 w = vec3(q, 0.);
  if (E < 1.) {                       // thrown over the table from this side: the far edge flies up the window, the air under it goes slowly
    float v = clamp((1150. - q.y) / 2250., 0., 1.), go = 1. - pow(1. - clamp(E / .36, 0., 1.), 2.2), far = mix(1330., -1100., go); float loose = 1. - smoothstep(.30, .74, E), run = smoothstep(.0, .36, E);
    w.y = mix(1150., far, pow(v, mix(1.9, 1., go))) + 40. * loose * sin(v * 9. - E * 40.); w.x += loose * 70. * sin(v * 5. + E * 14.) * (q.x / 1700.);
    float dome = sin(3.1416 * pow(v, .8)) * (.55 + .45 * cos(q.x / 1700. * 1.6)); w.z = loose * dome * (330. * (.35 + .65 * run)) + loose * (46. * sin(v * 17. - E * 52. + q.x * .0022) + 26. * sin(q.x * .0061 + E * 31. + v * 7.)) * smoothstep(0., .1, v);
    float rim = pow(v, 5.) * (1. - smoothstep(.2, .42, E)); w.y += rim * (70. * sin(q.x * .0043 + E * 23.) + 34. * sin(q.x * .0117 - E * 37.)); w.z += rim * 150. * (1. + .6 * sin(q.x * .0071 + 2.));
    float late = smoothstep(.36, .5, E) * (1. - smoothstep(.55, .86, E)); w.z += late * 26. * sin(q.x * .004 - E * 30. + q.y * .003) * sin(q.y * .005 + E * 22.);
  }
  if (R.w > .5) {                     // turned over: round a roll that runs across the table
    float d = dot(q, R.xy) - R.z, r = 150.; if (d > 0.) { float a = d / r; vec2 on = q - R.xy * d; if (a < 3.1416) w = vec3(on + R.xy * r * sin(a), r * (1. - cos(a))); else w = vec3(on - R.xy * (d - 3.1416 * r), 2. * r + 34. * (1. - cos((d - 3.1416 * r) * .007))); }
  }
  w.z += hop; return w;
}
void main() { p = position; vec3 w = lie(p), a = lie(p + vec2(14., 0.)), b = lie(p + vec2(0., 14.)); n = normalize(cross(a - w, b - w)); z = w.z; gl_Position = see(w); }`,
  fragment: `precision highp float; ${VIEW} ${NOISE}
in vec2 p; in vec3 n; in float z; uniform sampler2D tPaper, tInk, tLight, tOld; uniform float E, bleed, side, pale, dpr, bulge, sweat; uniform vec4 R; uniform vec3 amb, lamp; uniform vec4 cup; out vec4 o;
float old(vec2 u) { return dot(textureLod(tOld, u, 4.).rgb, vec3(.4, .5, .1)); }
void main() {
  vec3 N = normalize(n); bool under = !gl_FrontFacing && R.w > .5; if (R.w > .5 ? under : N.z < 0.) N = -N; vec2 u = inky(p), pu = (p + vec2(1700., 1110.)) / vec2(3400., 2260.); if (under != (side > .5)) pu.x = 1. - pu.x;
  vec3 c = s(texture(tPaper, vec2(pu.x, 1. - pu.y)).rgb); float g = vn(p * .9) * .5 + vn(p * 2.3 + 7.) * .5, l = dot(c, vec3(.34)); c = mix(vec3(l), c, .55) * vec3(1.235, 1.2, 1.135) + (g - .5) * .035; float relief = (l - .775) * 2.2;
  // under it for a while: the last picture
  if (bulge > 0.) { float e = .011; vec2 q = u; vec2 d = vec2(old(q + vec2(e, 0.)) - old(q - vec2(e, 0.)), old(q + vec2(0., e)) - old(q - vec2(0., e))); N = normalize(N + vec3(-d.x, d.y, 0.) * 4.2 / (1. + 7. * length(d)) * bulge); }
  vec3 L = normalize(vec3(-.62, -.42, .72)); float lit = clamp(dot(N, L) / L.z, .42, 1.7); c *= mix(1., lit, .72) * (1. - .10 * smoothstep(0., 500., z));
  // ink
  bool drawn = !under; vec4 k = vec4(0.), b = k, h = k; if (drawn && u.x > 0. && u.y > 0. && u.x < 1. && u.y < 1.) { k = texture(tInk, u); h = textureLod(tInk, u, 5.2 + log2(dpr)); if (bleed > .01) { vec2 w = (vec2(vn(p * .09), vn(p * .09 + 31.)) - .5) * .004 * bleed; b = textureLod(tInk, u + w, 1.2 + 1.7 * bleed + log2(dpr)); } }
  float room = 1. - .58 * smoothstep(.03, .20, max(h.b, h.g)), grain = .80 + .28 * g + relief * .25; float soak = bleed * (.55 + .75 * vn(p * .055)); 
  float w0 = k.r * pale * room, w2 = k.b, w1 = k.g; w0 = max(w0, smoothstep(.10, .50, b.r + (g - .5) * .16) * .62 * soak * pale * room); w2 = max(w2, smoothstep(.12, .50, b.b + (g - .5) * .16) * .60 * soak); w1 = max(w1, smoothstep(.12, .50, b.g + (g - .5) * .16) * .60 * soak);
  // light
  vec4 li = texture(tLight, u); float door = under ? 0. : li.r * 1.4, shade = under ? 1. : li.g; vec2 cd = p - cup.xy; float cs = smoothstep(cup.z * 1.25, cup.z * .86, length((cd - vec2(34., 26.) * (1. + cup.w * 3.)) * vec2(1., 1.02))) * (1. - .55 * min(1., cup.w * 2.)) * step(.5, cup.z);
  float pool = exp(-dot(cd - vec2(-260., 60.), cd - vec2(-260., 60.)) / 1.35e6); vec3 li3 = amb * (.92 + .13 * smoothstep(1500., -1300., p.x)) + lamp * pool; li3 *= mix(vec3(.50, .55, .70), vec3(1.), max(shade, .85 * clamp(w1, 0., 1.))) * (1. - .50 * cs); li3 += vec3(.235, .275, .335) * door * (1. + relief * 2.4) * (1. - .75 * cs);
  c = mix(c, vec3(.225, .335, .745), clamp(w0 * grain, 0., 1.) * .94); c = mix(c, vec3(.055, .095, .47), clamp(w2 * grain * 1.08, 0., 1.) * .97); c = mix(c, vec3(.80, .085, .07), clamp(w1 * grain * 1.08, 0., 1.) * .97);
  c *= li3; { vec3 m = max(c - .80, 0.); c = min(c, vec3(.80)) + .19 * (1. - exp(-m / .19)); } vec2 q = gl_FragCoord.xy / (Z * dpr) - .5; c *= 1. - .34 * dot(q, q) * 1.5; o = vec4(c, 1.);
}`,
};
export const back = {                 // what the cloth is thrown over: the last scene, later the bare table
  vertex: `precision highp float; in vec2 position; out vec2 u; void main() { u = position * .5 + .5; gl_Position = vec4(position, .999, 1.); }`,
  fragment: `precision highp float; ${NOISE} in vec2 u; uniform sampler2D tOld; uniform float E, wood, edge; uniform vec2 Z, O; uniform vec3 V; uniform vec4 R; uniform vec3 amb; out vec4 o; void main() { if (wood < .5) { o = vec4(s(texture(tOld, u).rgb) * (1. - .62 * smoothstep(.0, .06, E) * (1. - smoothstep(.0, .30, u.y - edge))), 1.); return; }
  vec2 w = (vec2(u.x, 1. - u.y) * Z - O) / V.z + V.xy; float row = floor((w.y + 2000.) / 236.), in_ = fract((w.y + 2000.) / 236.); vec2 p = vec2(w.x * .0021 + row * 7.3, w.y * .021 + row * 3.1); p.y += (vn(w * vec2(.0024, .004) + row * 5.) - .5) * 2.6;
  float a = vn(p * vec2(1., 2.2)) * .5 + vn(p * vec2(2.4, 7.)) * .28 + vn(p * vec2(9., 24.)) * .22, pore = smoothstep(.74, .92, vn(vec2(w.x * .035, w.y * .42))), gap = smoothstep(.012, .0, min(in_, 1. - in_));
  vec3 c = mix(vec3(.165, .080, .042), vec3(.375, .215, .115), smoothstep(.15, .85, a)) * (.88 + .20 * h1(vec2(row, 4.))) * (1. - .28 * pore) * (1. - .75 * gap); float d = dot(w, R.xy) - R.z; c *= mix(.30, 1., smoothstep(120., 520., d)); o = vec4(c * amb * (.80 + .45 * (1. - u.x)), 1.); }`,
};
export const cup = {
  vertex: `precision highp float; ${VIEW} in vec2 position; uniform vec4 at; uniform float turn; out vec2 u; void main() { u = position * .5 + .5; vec2 p = vec2(position.x, -position.y) * at.w; float c = cos(turn), n = sin(turn); p = vec2(p.x * c - p.y * n, p.x * n + p.y * c); gl_Position = see(vec3(at.xy + p, at.z)); gl_Position.z = 0.; }`,
  fragment: `precision highp float; ${NOISE} in vec2 u; uniform sampler2D tCup; uniform float T, cold, hot, door; uniform vec4 beat[4]; uniform vec3 amb; uniform vec2 slosh; out vec4 o;
void main() { vec4 t = texture(tCup, u); if (t.a < .01) discard; vec3 c = s(t.rgb); float l = dot(c, vec3(.34)); c = mix(c, vec3(l) * vec3(1.05, 1.0, .93) * 1.18, .62) * amb * 1.08 + vec3(.55, .62, .7) * door * .16 * l;
  vec2 q = (u - vec2(.5025, .5135)) / .2150; float r = length(q); if (r < 1.02) { vec2 g = vec2(0.); vec2 d = q / max(r, .001);
      for (int i = 0; i < 4; i++) { float a = beat[i].x, v = a * 1.55, x = r - v; g += d * beat[i].y * cos(x * 26.) * exp(-x * x * 26.) * exp(-a * 1.7) * smoothstep(0., .05, a); }
      vec2 e = q + g * .19 * (1. - cold * .8) + slosh * .10; float win = smoothstep(.05, .0, max(abs(e.x + .30 + e.y * .12) - .20, abs(e.y + .34) - .27)) * (1. - .8 * smoothstep(.022, .010, min(abs(e.x + .30 + e.y * .12), abs(e.y + .34)))); vec3 cof = vec3(.105, .048, .022) * (1. + .7 * smoothstep(.5, 1., r)) * amb; cof += (vec3(.86, .70, .50) * amb * .62 + vec3(.5, .6, .7) * door * .8) * win * (1. - .72 * cold); cof += vec3(.62, .42, .26) * dot(g, normalize(vec2(-.6, -.7))) * .52 * (1. - cold * .7);
      float skin = vn(q * 5. + vn(q * 9.) * 2.) ; cof = mix(cof, vec3(.23, .135, .085) * amb * (.86 + .3 * skin) + .05 * smoothstep(.03, .0, abs(skin - .5)), cold * .82 * smoothstep(1.02, .9, r)); cof = mix(cof, vec3(.40, .22, .11) * amb, smoothstep(.93, 1., r) * .55);
      vec2 w = q * vec2(1.6, 1.1) + vec2(T * .09, T * .23); float st = vn(w * 1.5 + vn(w * 2.2 + 3.) * 1.6) ; cof += vec3(.55, .52, .5) * hot * smoothstep(.52, .95, st) * .55; c = mix(c, cof, smoothstep(1.02, .985, r)); }
  o = vec4(c, t.a); }`,
};
export const pen = {
  vertex: `precision highp float; ${VIEW} in vec2 position; uniform vec4 at; uniform vec3 tip; uniform float lift, isShadow; out vec2 u; void main() { u = position * .5 + .5; vec2 p = (u - tip.xy) * vec2(1., -1.) * at.w; float a = at.z + isShadow * (.16 + lift * .25), c = cos(a), n = sin(a); p = vec2(p.x * c - p.y * n, p.x * n + p.y * c) * (1. + isShadow * .05); gl_Position = see(vec3(at.xy + p + isShadow * vec2(10., 9.) * (.25 + lift * 2.5), lift * 60. * (1. - isShadow))); gl_Position.z = 0.; }`,
  fragment: `precision highp float; ${NOISE} in vec2 u; uniform sampler2D tPen; uniform float isShadow, lift; uniform vec3 amb; out vec4 o; void main() { if (isShadow > .5) { float a = textureLod(tPen, u, 3.6 + lift).a; o = vec4(.10, .11, .19, a * .40); return; } vec4 t = texture(tPen, u); if (t.a < .01) discard; vec3 c = s(t.rgb); o = vec4(mix(c, vec3(dot(c, vec3(.33))), .12) * amb * 1.02, t.a); }`,
};
export const sugar = {
  vertex: `precision highp float; ${VIEW} in vec2 position; in vec4 aG; in vec2 aH; out vec2 u; out float k; out float hi; void main() { u = position; k = aH.x; hi = aG.z; float c = cos(aH.y), n = sin(aH.y); vec2 p = position * aG.w * 2.4; gl_Position = see(vec3(aG.xy + p + vec2(.8, .7) * aG.z * 0., aG.z)); gl_Position.z = 0.; }`,
  fragment: `precision highp float; in vec2 u; in float k, hi; uniform vec3 amb; out vec4 o; void main() { float c = cos(k * 40.), n = sin(k * 40.); vec2 q = mat2(c, n, -n, c) * u * 2.4; float a = 1. - smoothstep(.86, 1.05, max(abs(q.x), abs(q.y) * 1.15)); vec2 z = u * 2.4 - vec2(.55, .5) - vec2(.05, .045) * hi; float sh = (1. - smoothstep(.55, 1.5, length(z))) * .42 / (1. + hi * .03); vec3 c3 = mix(vec3(.74, .46, .20), vec3(.98, .80, .52), step(0., q.x + q.y * .5) * .7 + .3 * fract(k * 7.)) ; c3 += step(.86, fract(k * 13.)) * .25; float A = max(a, sh); if (A < .01) discard; o = vec4(mix(vec3(.16, .12, .12), c3 * amb * 1.08, a), A); }`,
};
