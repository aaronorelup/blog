// Everything soft: leaves, blossom and clouds, each a little cut-out turned to the eye, its edge scalloped and its
// light taken from the whole crown's shape, so a tree reads as one round, ragged mass. INK draws them grown and set
// back, so the line shows only round the crown; SHADOW turns them to the sun instead.
layout(location = 0) in vec4 aAt;       // where, and its half width
layout(location = 1) in vec4 aOut;      // the crown's normal there, and how deep in the crown (1 at its skin)
layout(location = 2) in vec4 aKind;     // colour row, turn, lamplight, snow
uniform vec3 uPal[ROWS * 3];            // lit, middle, low
uniform mat4 uLight;
out vec2 vUv;
out vec3 vPos;
flat out vec4 vOut, vKind;
flat out vec3 vLit, vMid, vLow;
flat out float vSize;
void main() {
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  int k = int(aKind.x);
  vec3 p = aAt.xyz;
  bool cloud_ = k == CLOUD;
  if (!cloud_) { vec2 w = wind(p * .7) * .035 * min(3., p.y) * .6; p.xz += w; p.y += .02 * sin(TIME * 1.7 + p.x * 3.); }
  else p.x += 3. * sin(TIME * .02 + p.z);
  vUv = q * 1.12;
  float r = aAt.w;
#ifdef SHADOW
  vec3 to = normalize(cross(vec3(uLight[0][0], uLight[1][0], uLight[2][0]), vec3(uLight[0][1], uLight[1][1], uLight[2][1])));
  vec3 rx = normalize(cross(vec3(0, 1, 0), to)), ry = cross(to, rx);
  p += (rx * q.x + ry * q.y) * r * 1.12;
  gl_Position = uLight * vec4(p, 1);
#else
  float d = distance(p, eye.xyz), toward = dot(aOut.xyz, eye.xyz - p) / d;
  // what faces away is behind its own crown, and only a crown's rim needs a line
#ifdef INK
  bool hid = abs(toward - .15) > .45;     // never a line where the puff itself is not drawn
#else
  bool hid = toward < -.35;
#endif
  if (hid && !cloud_) { gl_Position = vec4(2, 2, 2, 1); return; }
#ifdef INK
  float w = clamp(d * right.w * ink.w, .004, .05);
  p += normalize(p - eye.xyz) * (r * .9);
  r = (r + w) * (1. + r * .9 / d);
#endif
  p += (right.xyz * q.x + up.xyz * q.y) * r * 1.12;
  gl_Position = VP * vec4(p, 1);
#endif
  vPos = p; vOut = aOut; vKind = aKind; vSize = aAt.w;
  vLit = uPal[k * 3]; vMid = uPal[k * 3 + 1]; vLow = uPal[k * 3 + 2];
}
//@fragment
in vec2 vUv;
in vec3 vPos;
flat in vec4 vOut, vKind;
flat in vec3 vLit, vMid, vLow;
flat in float vSize;
out vec4 color;
// how far inside the cut-out: a ring of lobes, each kind its own
float cut(vec2 q, float k, float turn) {
  float a = atan(q.y, q.x) + turn, r = length(q);
  if (k > float(CLOUD) - .5) return 1. - r;
  float lobes_ = k < 1.5 ? 3.5 : 4.5;
  return .8 + .2 * pow(abs(sin(a * lobes_)), .55) + .035 * sin(a * 2. + turn * 3.) - r;
}
void main() {
  float d = cut(vUv, vKind.x, vKind.y);
#ifdef SHADOW
  if (d < .06) discard;
#else
  float a = clamp(d / max(fwidth(d), 1e-4) + .5, 0., 1.);
  if (a < .02) discard;
#ifdef INK
  color = vec4(display(haze(mix(ink.rgb, vLow * .3, .55), vPos)), a);
#else
  float bow = sqrt(max(0., 1. - dot(vUv, vUv) * .8));
  vec3 n = normalize(vOut.xyz * .8 + right.xyz * vUv.x + up.xyz * vUv.y + cross(right.xyz, up.xyz) * bow * .9);
  if (vKind.x > float(CLOUD) - .5) {
    float t = vOut.y * .55 + vUv.y * .6 + .1 * sin(vUv.x * 5. + vKind.y);
    vec3 c = mix(vLow, vMid, smoothstep(-.42, -.3, t));
    color = vec4(display(mix(c, skyLow.rgb, .12)), a);
    return;
  }
  // three steps of light over the crown and over each puff, then small flowers (or leaves) scattered on them, each one
  // step lighter or darker than what it lies on
  float l = dot(n, sun.xyz) * .6 + n.y * .32 + (vOut.w - 1.) * .6 + .05 * sin(vUv.x * 9. + vKind.y * 7.);
  float a1 = smoothstep(.0, .07, l), a2 = smoothstep(.5, .57, l);
  vec3 c = mix(mix(vLow, vMid, a1), vLit, a2);
  float cs = cos(vKind.y), sn = sin(vKind.y);
  vec2 g = mat2(cs, sn, -sn, cs) * vUv * vSize / (vKind.x < 1.5 ? .15 : .17), cell = floor(g);
  float fine = 1. - smoothstep(.3, .75, fwidth(g.x)), pick = hash(cell + vKind.y);
  vec2 f = fract(g) - .5 - (vec2(hash(cell + 7.), hash(cell + 19.)) - .5) * .4;
  float t = pick * 40., q = vKind.x < 1.5 ? length(f) - .25 - .07 * cos(atan(f.y, f.x) * 5. + t) : length(mat2(cos(t), sin(t), -sin(t), cos(t)) * f * vec2(1., 2.1)) - .4;
  float spot = smoothstep(.05, -.05, q) * fine * step(.42, pick);
  c = mix(c, mix(mix(vMid, vLit, a1), mix(vMid, vLit, .35), a2), spot * .8);
  if (vKind.w > .5) c = mix(c, vec3(1. - .32 * NIGHT, 1. - .32 * NIGHT, 1. - .2 * NIGHT) * mix(.86, 1., smoothstep(.55, .7, n.y)), smoothstep(.5, .54, n.y + .1 * vUv.y + .06 * sin(vUv.x * 8. + vKind.y * 9.) + .03 * sin(vUv.x * 19. + vKind.y * 5.)));
  c *= mix(vec3(1), fill.rgb * 1.25 + sunC.rgb * .7 + .1, NIGHT * .8);
  c += vMid * lamp.rgb * vKind.z * (.6 + .4 * max(0., -n.y));
  color = vec4(display(haze(c, vPos)), a);
#endif
#endif
}
