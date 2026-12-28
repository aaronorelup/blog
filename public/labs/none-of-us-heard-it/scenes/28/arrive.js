// The arrival. The last picture of the scene before is printed in our inks and cut into seven columns; they sink one after the other until our stair stands on them, and then away.
import { INK, rgb } from './ink.js';
export const N = 7;
export function arrival(T, gouge, before) {
  const pal = ['night', 'blue', 'red', 'ochre', 'grey', 'cream'].map((k) => new T.Vector3(...rgb(INK[k]))), u = { map: { value: before.texture }, gouge: { value: gouge }, res: { value: new T.Vector2(1, 1) }, fit: { value: new T.Vector2(1, 1) }, drop: { value: new Float32Array(N) }, cut: { value: 0 }, ink: { value: 0 }, srgb: { value: 0 }, pal: { value: pal } };
  const g = new T.PlaneGeometry(2, 2), m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, transparent: true, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `precision highp float; varying vec2 u; uniform sampler2D map, gouge; uniform vec2 res, fit; uniform float drop[${N}], cut, ink, srgb; uniform vec3 pal[6];
  float at(int i) { float d = 0.; for (int k = 0; k < ${N}; k++) if (k == i) d = drop[k]; return d; }
  void main() {
    float x = u.x * ${N}., i = floor(min(x, ${N - 1}.99)), d = at(int(i)), top = 1. - d, th = .05, line = 2.6 * max(1., res.y / 900.); vec2 cell = vec2(res.x / ${N}., res.y); vec4 gg = texture2D(gouge, u * res / 620.);
    if (u.y < top) {
      vec2 q = (vec2(u.x, u.y + d) - .5) * fit + .5; vec3 c = texture2D(map, q).rgb; if (srgb > .5) c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(vec3(.0031308), c));
      vec3 z = c + (gg.r - .5) * .42, best = pal[0]; float bd = 9.; for (int k = 0; k < 6; k++) { vec3 e = z - pal[k]; float a = dot(e, e); if (a < bd) { bd = a; best = pal[k]; } }
      c = mix(c, best, ink); float fx = fract(x), ed = min(fx, 1. - fx) * cell.x, et = d > .001 ? (top - u.y) * res.y : 99.; c = mix(c, pal[0], cut * (1. - smoothstep(line - 1., line, min(ed, et)))); c = mix(c, pal[5], cut * smoothstep(line - 1., line, ed) * (1. - smoothstep(line * 1.7 - 1., line * 1.7, ed)) * step(.35, gg.g)); gl_FragColor = vec4(c, 1.); return; }
    for (int o = -1; o < 2; o++) { int k = int(i) + o; if (k < 0 || k > ${N - 1}) continue; float dk = at(k); if (dk < .001) continue; float yy = u.y - 1. + dk; if (yy < 0. || yy > th) continue; float xk = x + yy / th * .32 - float(k); if (xk < 0. || xk > 1.) continue; float e = min(min(xk, 1. - xk) * cell.x, min(yy, th - yy) * res.y); gl_FragColor = vec4(mix(pal[0], pal[5] * (gg.r > .16 ? 1. : .8), smoothstep(line - 1., line, e)), 1.); return; }
    discard; }` })); m.frustumCulled = false; m.renderOrder = 1000; m.visible = false;
  const up = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x < .72 ? (x / .72) ** 2 : 1 - .045 * Math.sin(Math.PI * (x - .72) / .28);
  return { mesh: m, draw(enter, beat, size) {
    m.visible = enter < 1 && enter < .9; if (!m.visible) return; const ph = beat - Math.floor(beat), b = Math.round(enter * 14.4 - ph) + ph, start = Math.min(1, enter * 14.4);           // a beat is 0.82 s, the change 11.9 s: falls happen on the beat whatever second the song is at
    u.map.value = before.texture; u.srgb.value = before.texture.colorSpace === T.SRGBColorSpace ? 1 : 0; const ia = before.w / before.h, wa = size.w / size.h; u.fit.value.set(ia > wa ? wa / ia : 1, ia > wa ? 1 : ia / wa); u.res.value.set(size.w, size.h);
    u.cut.value = Math.min(1, Math.max(0, start * 1.4 - .3)); u.ink.value = Math.min(1, Math.max(0, start * 1.6 - .6)); const low = size.h > size.w ? .11 : -.105, step = size.h > size.w ? .045 : .088;
    for (let i = 0; i < N; i++) { const h = Math.max(0, low + step * i); u.drop.value[i] = start < 1 ? 0 : (1 - h) * up((b - 1 - i * .5) / .5) + (h + .06) * up((b - 8 - i * .5) / .5); }
  }, end() { g.dispose(); m.material.dispose(); } };
}
