// What floats: falling petals (0), and additive lights: a lamp's halo (1), a firefly (2), and the kettle's steam (3).
layout(location = 0) in vec4 aAt;       // where, and its half width
layout(location = 1) in vec4 aHow;      // kind, phase, pace, sway
uniform vec3 uPetal;
out vec2 vUv;
flat out vec4 vTone;
flat out float vKind;
void main() {
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  vec3 p = aAt.xyz, x = right.xyz, y = up.xyz;
  float t = TIME, k = aHow.x, h = aHow.y, r = aAt.w;
  vUv = q; vKind = k;
  if (k < .5) {
    p.y = 11. - mod(p.y + t * aHow.z * 2.2, 11.);
    p += vec3(sin(t * .6 + h), 0, cos(t * .4 + h) * .6) * aHow.w;
    float a = t * aHow.z * 3.1 + h, b = t * aHow.z * 2.3 + h * 2.;
    x = vec3(cos(a), sin(a) * sin(b), sin(a) * cos(b)); y = vec3(0, cos(b), -sin(b));
    vTone = vec4(uPetal * (.82 + .3 * fract(h * 7.3)), 1);
  } else if (k < 1.5) vTone = vec4(vec3(1., .66, .3) * aHow.z * NIGHT * (.94 + .06 * sin(t * 2.7 + h) * sin(t * 4.1)), 0);
  else if (k < 2.5) {
    p += vec3(sin(t * .31 + h) + .4 * sin(t * .83 + h * 3.), .35 * sin(t * .47 + h * 2.), cos(t * .27 + h * 1.7)) * aHow.w;
    vTone = vec4(vec3(.45, .8, .12) * NIGHT * smoothstep(.1, .9, sin(t * aHow.z + h * 5.)), 0);
  } else {
    float life = fract(t * aHow.z + h);
    p += vec3(.07 * sin(life * 7. + h * 9.) * life * 2., life * .62, 0);
    r *= .45 + 1.1 * life;
    vTone = vec4(vec3(.95) * (1. - .45 * NIGHT), .34 * smoothstep(0., .2, life) * smoothstep(1., .35, life));
  }
  p += (x * q.x + y * q.y) * r;
  gl_Position = VP * vec4(p, 1);
}
//@fragment
in vec2 vUv;
flat in vec4 vTone;
flat in float vKind;
out vec4 color;                         // premultiplied; alpha 0 adds light
void main() {
  float r = length(vUv);
  if (vKind < .5) {                     // a petal: an oval with a notch at its tip
    vec2 q = vUv * vec2(1.25, 1.);
    if (length(q) > 1. || q.y > .62 + abs(q.x) * .9) discard;
    color = vec4(display(vTone.rgb * (.92 + .16 * vUv.y)), 1);
  } else if (vKind < 2.5) {
    float g = max(0., 1. - r);
    color = vec4(display(vTone.rgb) * (vKind < 1.5 ? g * g * .55 : g * g * .8 + smoothstep(.3, .1, r)), 0);
  } else {
    float a = vTone.a * smoothstep(1., .15, r + .18 * sin(vUv.y * 4.));
    color = vec4(display(vTone.rgb) * a, a);
  }
}
