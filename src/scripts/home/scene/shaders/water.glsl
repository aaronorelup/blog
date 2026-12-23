// The pond: one flat disc. Depth toward its middle, the sky lying on it, slow rings where the wind touches, the moon's
// glitter by night, and three koi that swim their rounds, drawn as shapes in the water.
layout(location = 0) in vec2 aAt;
out vec3 vPos;
void main() {
  vPos = vec3(extra.x + aAt.x * 1.95, .02, extra.y + aAt.y * 2.25);
  gl_Position = VP * vec4(vPos, 1);
}
//@fragment
in vec3 vPos;
out vec4 color;
float body(vec2 q, float s, float swim) {            // a fish's outline, nose at +x
  q /= s;
  q.y += .13 * sin(q.x * 3.2 - swim) * (.6 - q.x) * .7;
  float b = length(q * vec2(1., 2.7 + 1.1 * step(0., -q.x))) - .5;
  float tail = max(abs(q.y) - .1 - .5 * (-q.x - .5), max(-q.x - .86, q.x + .5));
  float fin = length((q - vec2(.08, 0)) * vec2(1.5, 1.) - vec2(-.1 * abs(q.y), 0)) - .3;
  return min(min(b, tail), max(fin, .16 - q.x * .5 - .1)) * s;
}
void main() {
  vec2 q = (vPos.xz - extra.xy) / vec2(1.95, 2.25);
  float r = length(q), t = TIME;
  vec2 p = vPos.xz;
  vec3 v = normalize(eye.xyz - vPos);
  float wave = noise(p * 1.7 + t * .13) + .5 * noise(p * 4.1 - t * .21);
  float deep = smoothstep(1., .35, r + (wave - .75) * .22);
  vec3 c = mix(water.rgb, waterDeep.rgb, deep * .8);
  for (int i = 0; i < 3; i++) {
    float k = float(i), a = t * (.22 + .05 * k) * (i == 1 ? -1. : 1.) + k * 2.4, dir = i == 1 ? -1. : 1.;
    vec2 at = extra.xy + vec2(cos(a) * (.75 + .22 * k), sin(a) * (1.25 - .2 * k)) + .12 * vec2(sin(a * 3.), cos(a * 2.));
    vec2 go = normalize(vec2(-sin(a) * (.75 + .22 * k), cos(a) * (1.25 - .2 * k)) * dir), w = p - at;
    vec2 f = vec2(dot(w, go), dot(w, vec2(-go.y, go.x)));
    float d = body(f, .46 - .05 * k, t * 5. + k), e = fwidth(d) + 1e-4;
    float sh = body(f + vec2(.05, .09), .46 - .05 * k, t * 5. + k);
    c *= 1. - .3 * smoothstep(.05, -.05, sh);
    float spot = smoothstep(.5, .54, noise(f * 9. + k * 7.));
    vec3 skin = mix(vec3(1., .96, .9) * (1. - .45 * NIGHT), koi.rgb, i == 2 ? 1. - spot * .4 : spot);
    c = mix(c, mix(skin, water.rgb, .1), clamp(.5 - d / e, 0., 1.) * .93);
  }
  // rings: thin bands of the sky's light on the crests
  float band = smoothstep(.035, .0, abs(fract(wave * 3.2) - .5) - .012) * smoothstep(.75, .95, noise(p * .9 + 4. - t * .05) + .3);
  float glance = pow(1. - max(0., v.y), 3.);
  vec3 up_ = mix(skyLow.rgb, skyTop.rgb, .35);
  c = mix(c, up_, .08 + .5 * glance);
  c = mix(c, mix(up_ * 1.25, vec3(1), .35 * (1. - NIGHT)), band * .5);
  vec3 h = normalize(v + sun.xyz + vec3((wave - .75) * .5, 0, (noise(p * 5. + t * .4) - .5) * .5));
  c += vec3(1., .94, .8) * smoothstep(.985, .992, h.y) * (.5 + .3 * NIGHT);
  c *= 1. - .35 * smoothstep(.86, 1., r);
  color = vec4(display(c), 1);
}
