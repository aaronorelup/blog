// In front of every shader: what a frame shares (view.js fills it once), and the few functions more than one uses.
precision highp float;
precision highp int;
precision highp sampler2DShadow;
uniform sampler2D uNoise;
layout(std140) uniform Frame {
  mat4 VP, sunM, roomM;
  vec4 eye;            // w: seconds
  vec4 right, up;      // the camera's; right.w: a pixel's size at 1 m, up.w: night, 0 to 1
  vec4 sun, room;      // toward the garden's sun or moon, and toward the low light behind the house
  vec4 sunC, roomC, fill, ground, lamp, ink, skyTop, skyLow;
  vec4 grassDark, grassTip, gravel, heri, cloud, cloudLow, water, waterDeep, koi, extra, inside;
};
#define TIME eye.w
#define NIGHT up.w
// light to the screen's numbers (sRGB), by square roots, which are cheaper than its power
vec3 display(vec3 c) { vec3 a = sqrt(clamp(c, 0., 1.)), b = sqrt(a); return max(vec3(0), .58512 * a + .78314 * b - .36826 * sqrt(b)); }
float hash(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.); }
// smooth noise, 0 to 1 a unit apart, from a small texture of random greys: finer than a pixel, its mipmaps level it out
float noise(vec2 p) { vec2 i = floor(p), f = p - i; return texture(uNoise, (i + f * f * (3. - 2. * f) + .5) / 128.).r; }
vec2 wind(vec3 p) { return vec2(sin(TIME * 1.1 + p.x * .5 + p.z * .35) + .5 * sin(TIME * 2.3 + p.z), .6 * sin(TIME * .9 + p.x * .4)); }
vec3 haze(vec3 c, vec3 p) {
  float d = distance(p, eye.xyz);
  return mix(c, skyLow.rgb, (1. - exp(-max(0., d - 26.) * .0085)) * (.72 - .5 * smoothstep(0., 40., p.y)));
}
// the garden's path: how far (x, z) is outside the gravel, negative on it
float path(vec2 p) {
  float mid = .4 * sin((p.y - 6.5) * .42), wide = 1.32 + .16 * sin(p.y * 1.1 + 1.) + .08 * sin(p.y * 2.9);
  return max(abs(p.x - mid) - wide, 5.7 - p.y);
}
