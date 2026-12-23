// The baked world (unpack.js), and with INK its outline: the same shapes grown along their welded normals, back faces
// only. Every surface's colour, drawn pattern and light are worked out here.
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec2 aFree;     // sway (0 to 63), flags: grain axis, tint, indoors
layout(location = 2) in vec4 aDir;      // shading and outline normal, octahedral
layout(location = 3) in vec3 aLit;      // material, sky, lamp
uniform vec4 uMat[MATS * 2];            // colour and pattern; what it gives off and its share of lamplight (-1: flat)
uniform vec4 uSet;                      // moved by, and the scale of its numbers
out vec3 vPos, vNor;
out vec2 vLit;
flat out vec4 vCol, vOwn;
flat out ivec3 vFlag;
vec3 open8(vec2 e) {
  vec3 n = vec3(e, 1. - abs(e.x) - abs(e.y));
  if (n.z < 0.) n.xy = (1. - abs(n.yx)) * vec2(n.x < 0. ? -1. : 1., n.y < 0. ? -1. : 1.);
  return normalize(n);
}
void main() {
  int m = int(aLit.x), f = int(aFree.y);
  vec3 p = aPos * uSet.w + uSet.xyz;
  float sway = aFree.x / 63.;
  if (m >= CAT && m < CAT + 4) p += vec3(-.004, .012, 0) * sin(TIME * 1.7) * smoothstep(.5, .8, p.y);
  else if (m == NOREN) p.zx += (wind(vec3(floor(p.x / .86 + .5) * 2.1, 0, p.x * .4)) * vec2(.07, .012) + vec2(.02, 0)) * sway;
  else p.xz += wind(p) * .12 * sway;
  vCol = uMat[m * 2]; vOwn = uMat[m * 2 + 1];
  vPos = p; vNor = open8(aDir.xy);
#ifdef INK
  p += open8(aDir.zw) * clamp(distance(p, eye.xyz) * right.w * ink.w, .003, .035);
#endif
  vLit = vec2(aLit.y / 63., aLit.z / 95.);
  vLit = vec2(vLit.x * vLit.x, vLit.y * vLit.y * 4.);
  vFlag = ivec3(f & 3, (f >> 2) & 3, (f >> 4) & 1);
  gl_Position = VP * vec4(p, 1);
}
//@fragment
in vec3 vPos, vNor;
in vec2 vLit;
flat in vec4 vCol, vOwn;
flat in ivec3 vFlag;
out vec4 color;
uniform sampler2DShadow uSunMap, uRoomMap;
uniform float uPond;                    // 0 in winter
uniform vec3 uStones[9];
#ifdef INK
void main() { color = vec4(display(haze(mix(ink.rgb, vCol.rgb * .22, .5), vPos)), 1); }
#else
// a drawn line of half width w round d = 0, thinning to a tone where it is finer than a pixel
float line(float d, float w) { float a = fwidth(d) + 1e-5; return clamp((w - abs(d)) / a + .5, 0., 1.) * min(1., 2. * w / a); }
float soft(float freq) { return 1. - smoothstep(.25, .9, freq); }

float share;                            // of the lamps' light
#ifdef LAWN
vec3 surface(int pat, vec3 c, vec3 p, vec3 n) {
  vec2 q = p.xz;
  float d = path(q), a = fwidth(d) + 1e-4;
  c = mix(c, grassDark.rgb, .38 * smoothstep(.5, .54, noise(q * .33) * .6 + noise(q * 1.1 + 7.) * .4) + .16 * smoothstep(.62, .66, noise(q * 3.7)));
  c = mix(c, grassTip.rgb, .22 * smoothstep(.6, .66, noise(q * vec2(9., 5.) + 3.)));
  if (d < .3 && q.y > 5.) {
    float s = 9.;
    for (int i = 0; i < 9; i++) s = min(s, length(q - uStones[i].xy) - .62);
    float rake = s < .42 ? s : (q.x - .4 * sin((q.y - 6.5) * .42)), r = abs(fract(rake / .14) - .5) * 2., near = soft(fwidth(rake) * 7.);
    vec3 g = gravel.rgb * (1. - .17 * smoothstep(.35, .8, r) * near) * (1. + (hash(floor(q * 34.)) - .5) * .13 * soft(fwidth(q.x) * 30.));
    g *= 1. - .22 * smoothstep(.1, 0., s);
    c = mix(g, c, clamp(d / a + .5, 0., 1.));
    c *= 1. - .5 * line(d, .022);
  }
  if (uPond > .5) c = mix(c * .62, c, smoothstep(.0, .35, length((q - extra.xy) / vec2(1.95, 2.25)) - 1.));
  else {                                // winter: snow lies on the grass in wide fields, the path swept
    float s = noise(q * .36 + 2.) * .55 + noise(q * 1.25 + 4.) * .33 + noise(q * 4.6) * .12 - .47 + .3 * smoothstep(.5, 0., d);
    float on = smoothstep(0., .012 + fwidth(s), s) * step(0., d);
    c = mix(c * (1. - .2 * smoothstep(-.05, 0., s)), mix(vec3(.86, .9, .97), vec3(.62, .63, .78), NIGHT), on);
    share = 1. - .55 * on;
  }
  return c;
}
#else
vec3 tatami(vec3 c, vec3 p, out vec4 A) {
  float ax = abs(p.x), i = step(2.4, ax) + step(4.35, ax), r = min(floor((p.z + 5.1) / 2.1), 4.);
  float x0 = i < .5 ? 0. : i < 1.5 ? 2.4 : 4.35, w = i < .5 ? 2.4 : 1.95, z0 = r * 2.1 - 5.1, d = r > 3.5 ? 1.8 : 2.1;
  vec2 q = vec2(ax - x0, p.z - z0), size = vec2(w, d);
  bool turn = mod(i + r + step(0., p.x), 2.) > .5;
  if (turn) { q = q.yx; size = size.yx; }
  float half_ = size.y * .5, side = mod(q.y, half_), n = floor(q.y / half_) + 2. * i + 7. * r + 31. * step(0., p.x);
  float edge = min(side, half_ - side), ends = min(q.x, size.x - q.x), wide = min(max(fwidth(p.x), fwidth(p.z)), .05) + 1e-5;
  // rush: fine ribs along the mat, and its sheen turned with it
  c *= 1. + (hash(vec2(n, 3.)) - .5) * .06 + (turn ? .035 : -.02);
  c *= 1. - .1 * (.5 + .5 * sin(q.x * 190.)) * soft(wide * 60.);
  A = vec4(q.x * 26., q.y * 3., .55, .75);
  float dots = smoothstep(.45, .55, abs(fract(q.x * 9.) * 2. - 1.)) * clamp((.006 - abs(edge - .018)) / wide + .5, 0., 1.) * min(1., .012 / wide);
  c = mix(c, heri.rgb * (1. + .9 * dots), clamp((.036 - edge) / wide + .5, 0., 1.));
  return c * (1. - .45 * clamp((.006 - ends) / wide + .5, 0., 1.) * min(1., .012 / wide) - .5 * clamp((.004 - edge) / wide + .5, 0., 1.) * min(1., .008 / wide));
}

vec3 tiles(vec3 c, vec3 p, vec3 n) {
  float u = (abs(n.x) > abs(n.z) ? p.z : p.x) / .4, v = (p.y - 3.9) / .25;
  float col = abs(fract(u) - .5) * 2., f = soft(fwidth(u) * 1.6);
  float lap = fract(v + .16 * (1. - col * col));
  c *= 1. + (hash(floor(vec2(u, v))) - .5) * .09 * f;
  c *= 1. - .3 * smoothstep(.72, .98, col) * f + .13 * smoothstep(.45, .05, abs(col - .28)) * f;
  return c * (1. - .26 * smoothstep(.86, .97, lap) * soft(fwidth(v) * 1.2));
}

// the curtain: a pale hem, and a ring round three leaves on every second strip
vec3 curtain(vec3 c, vec3 p) {
  float k = p.x / .86, i = floor(k + .5);
  vec2 w = vec2((k - i) * .86, p.y - 3.17);
  float ring = line(length(w) - .135, .014), a = (floor(atan(w.x, w.y) / 2.0944 + .5)) * 2.0944;
  vec2 e = vec2(dot(w, vec2(sin(a), cos(a))) - .062, dot(w, vec2(cos(a), -sin(a)))) / vec2(.045, .024);
  float leaf = clamp((1. - length(e)) / (fwidth(w.x) * 30.) + .5, 0., 1.);
  return mix(c, vec3(.86, .8, .68) * (1. - .45 * NIGHT), max(mod(i, 2.) < .5 ? max(ring, leaf) : 0., line(p.y - 2.965, .012)));
}

// Each pattern draws its own lines and says where to look up two noises (A, B: where, and from what grey to what) and how
// much each darkens.
vec3 surface(int pat, vec3 c, vec3 p, vec3 n) {
  if (pat == 0) return c;
  float t = float(vFlag.y), ka = 0., kb = 0.;
  vec4 A = vec4(0, 0, 0, 1), B = A;
  vec2 w = vec2(p.x + p.z, p.y);
  if (pat == 1 || pat == 11) {          // wood along its grain; 11 in boards
    vec3 q = vFlag.x == 0 ? p : vFlag.x == 1 ? p.yxz : p.zyx;
    float across = q.y + q.z;
    if (pat == 11) {
      float b = q.z / .42;
      across = q.z; t = floor(mod(b * 1.7, 4.));
      c *= (1. + (hash(vec2(floor(b), 5.)) - .5) * .07) * (1. - .5 * line(fract(b) - .5, .016));
    }
    c *= 1. + (t - 1.5) * .035;
    A = vec4(q.x * .7 + t * 7., across * 13. + .7 * sin(q.x * 1.7 + t * 5.) + .4 * sin(q.x * .6 + t), .52, .62); ka = .13;
    B = vec4(q.x * 2.1, across * 46., .6, .7); kb = .06;
  } else if (pat == 2) { if (n.y > .5) { c = tatami(c, p, A); ka = .07; } }
  else if (pat == 3) return tiles(c, p, n);
  else if (pat == 5) { A = vec4(w * 2.3, .5, .7); ka = .05; B = vec4(w * vec2(30., 22.), 0., 1.); kb = .035; }
  else if (pat == 6) { w = p.xz + p.y * vec2(.7, 1.1); c *= 1. + (t - 1.5) * .04; A = vec4(w * 5., .55, .62); ka = .1; B = vec4(w * 21., .72, .76); kb = .16; }
  else if (pat == 7) { A = vec4(w * vec2(7., 19.), .58, .74); ka = .05; }
  else if (pat == 8) { A = vec4(atan(n.x, n.z) * 3.2, p.y * 2.6 + sin(p.x * 3.) * .5 + sin(p.z * 2.3) * .5, .5, .6); ka = .24; }
  else if (pat == 9) { if (abs(n.y) > .6) w = p.xz; return c * (1. - .1 * step(.5, fract(w.x * 22. + floor(w.y * 22.) * .5)) * soft(fwidth(w.x) * 22.)); }
  else if (pat == 10) return curtain(c, p);
  else if (pat == 12) { w = p.xz + p.y; A = vec4(w * .8, .5, .58); ka = .07; B = vec4(w * 2.7, .58, .66); kb = .05; }
  c *= 1. - ka * smoothstep(A.z, A.w, noise(A.xy));
  return kb > 0. ? c * (1. - kb * smoothstep(B.z, B.w, noise(B.xy))) : c;
}
#endif

float shade(sampler2DShadow map, mat4 m, vec3 p, vec3 n, float l) {
  vec4 q = m * vec4(p + n * .035, 1);
  vec3 s = q.xyz * .5 + .5;
  if (any(greaterThan(abs(s - .5), vec3(.499)))) return 1.;
  return texture(map, s - vec3(0, 0, .0009));
}

void main() {
  vec3 c = vCol.rgb, n = normalize(vNor), p = vPos;
  int pat = int(vCol.w);
  if (vOwn.w < 0.) { color = vec4(display(haze(c, p)), 1); return; }
  share = vOwn.w;
  c = surface(pat, c, p, n);
  bool in_ = vFlag.z == 1;
  float l = dot(n, in_ ? room.xyz : sun.xyz), lit = smoothstep(0., .07, l) * (.8 + .2 * smoothstep(.5, .62, l));
  if (lit > 0.) lit *= in_ ? shade(uRoomMap, roomM, p, n, l) : shade(uSunMap, sunM, p, n, l);
  vec3 light = (in_ ? inside.rgb * (.92 + .08 * n.y) : mix(ground.rgb, fill.rgb, .5 + .5 * n.y)) * vLit.x;
  // snow is lit from inside itself: its shade is the sky's blue, never dark
  if (pat == 12) { light = max(light, fill.rgb * (.8 + .1 * n.y)); lit *= .62; }
  light += (in_ ? roomC.rgb : sunC.rgb) * lit + lamp.rgb * vLit.y * share;
  color = vec4(display(haze(c * light + vOwn.rgb * (.35 + .65 * min(1., vLit.y * 2.)), p)), 1);
}
#endif
