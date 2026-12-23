// Blades of grass round the path, three to a tuft, bending in the wind; each takes the shadow that falls on its foot.
layout(location = 0) in vec4 aAt;       // x, z, height, turn
uniform sampler2DShadow uSunMap;
out vec3 vCol;
void main() {
  int b = gl_VertexID / 3, v = gl_VertexID % 3;
  float a = aAt.w + float(b) * 2.1, h = aAt.z * (b == 0 ? 1. : .72);
  vec2 dir = vec2(cos(a), sin(a));
  vec3 p = vec3(aAt.x, -.02, aAt.y);
  p.xz += dir * .035 * float(b);
  vec4 q = sunM * vec4(p + vec3(0, .05, 0), 1);
  float lit = texture(uSunMap, q.xyz * .5 + .5 - vec3(0, 0, .001));
  float w = max(.016, right.w * distance(p, eye.xyz) * .8);
  if (v < 2) p += right.xyz * (v == 0 ? -w : w);
  else { p.y += h; p.xz += dir * h * .45 + wind(p) * h * .16; }
  vec3 c = mix(grassDark.rgb, grassTip.rgb, v == 2 ? 1. : .18 + .3 * fract(aAt.w * 3.7));
  vCol = haze(c * (mix(ground.rgb, fill.rgb, .8) * .95 + sunC.rgb * lit * .85), p);
  gl_Position = VP * vec4(p, 1);
}
//@fragment
in vec3 vCol;
out vec4 color;
void main() { color = vec4(display(vCol), 1); }
