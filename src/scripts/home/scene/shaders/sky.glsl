// Behind everything: the sky's gradient, and at night the stars, the moon and its halo. One triangle over the window.
uniform vec4 uLens;                     // the lens's half width and half height at 1 m
out vec3 vRay;
void main() {
  vec2 q = vec2(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1);
  vRay = right.xyz * q.x * uLens.x + up.xyz * q.y * uLens.y + cross(up.xyz, right.xyz);
  gl_Position = vec4(q, 1, 1);
}
//@fragment
in vec3 vRay;
out vec4 color;
void main() {
  vec3 d = normalize(vRay);
  vec3 c = mix(skyLow.rgb, skyTop.rgb, pow(clamp(d.y * 1.35 + .1, 0., 1.), .62));
  c += vec3(.12, .07, .02) * (1. - NIGHT) * exp(-abs(d.y) * 9.);
  if (NIGHT > .02) {
    vec2 s = vec2(atan(d.x, d.z), asin(clamp(d.y, -1., 1.))) * 46.;
    vec2 i = floor(s), f = fract(s) - .5 - (vec2(hash(i), hash(i + 17.)) - .5) * .7;
    float h = hash(i + 5.), size = .035 + .05 * h * h;
    float star = step(.8, h) * smoothstep(size, size * .35, length(f)) * (.65 + .35 * sin(TIME * (1. + 2. * h) + h * 40.));
    c += vec3(.95, .9, 1.) * star * NIGHT * smoothstep(.02, .2, d.y) * .8;
    vec3 m = normalize(vec3(-.26, .3, -1.));
    float r = acos(clamp(dot(d, m), -1., 1.)), e = fwidth(r);
    vec3 face = vec3(1., .93, .78) * (1. - .1 * smoothstep(.45, .6, noise(d.xy * 60.)));
    c += vec3(.5, .47, .62) * NIGHT * (.34 * exp(-r * 13.) + .1 * exp(-r * 4.));
    c = mix(c, face, NIGHT * smoothstep(.043 + e, .043 - e, r));
  }
  color = vec4(display(c) + (hash(gl_FragCoord.xy) - .5) / 255., 1);
}
