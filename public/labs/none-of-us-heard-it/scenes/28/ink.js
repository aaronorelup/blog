// Everything that is printed: the lino (walls, wood, sky), the wood type, the cut-out people. Colours are the inks themselves; light is where the gouge has taken ink away.
export const INK = { night: '#141f39', black: '#1a1c26', cream: '#f7f1dd', ochre: '#dc9128', red: '#d14b2d', blue: '#2b5c96', wood: '#dcc08f', grey: '#8f9599', pale: '#b9c4c6', ivory: '#fffcf0' };
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export async function gouges(T, random, kit, n = 512) {                                                    // r: short cuts, darker = cut first; g: long grain; b: ink that did not take everywhere
  const a = new Float32Array(n * n).fill(1), g = new Float32Array(n * n).fill(1), d = new Uint8Array(n * n * 4);
  const cut = (A, x, y, an, len, w, v) => { const c = Math.cos(an), s = Math.sin(an), m = Math.ceil(len / 2 + w); for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const p = i * c + j * s, q = -i * s + j * c, t = Math.abs(p) / (len / 2); if (t > 1) continue; const e = Math.abs(q) / (w * Math.sqrt(1 - t * t) * (1 - .35 * (p / len + .5)) + .01); if (e > 1) continue; const k = (((Math.round(y) + j) % n + n) % n) * n + ((Math.round(x) + i) % n + n) % n, z = v + (1 - v) * e * .8; if (z < A[k]) A[k] = z; } };
  for (let i = 0; i < 2300; i++) { if (i % 300 === 299) await kit.breathe(); const x = random() * n, y = random() * n; cut(a, x, y, .5 * Math.sin(y / n * 6.283) + .3 * Math.sin(x / n * 12.566) + (random() - .5) * .5, 14 + random() * 34, 1.6 + random() * 2.2, Math.pow(i / 2300, .8) * .97); }
  for (let i = 0; i < 520; i++) { if (i % 90 === 0) await kit.breathe(); cut(g, random() * n, random() * n, (random() - .5) * .06, 40 + random() * 150, .8 + random() * 1.1, random() * .95); }
  await kit.breathe();
  for (let i = 0; i < n * n; i++) { d[i * 4] = a[i] * 255; d[i * 4 + 1] = g[i] * 255; d[i * 4 + 2] = 255 * random(); d[i * 4 + 3] = 255; }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const HEAD = `precision highp float; uniform sampler2D gouge;
  float cutAt(float v, float l) { float w = fwidth(v) + .03; return smoothstep(v - w, v + w, l); }`;

// The big flat sheets: wallpaper of seven floors, and the sky. L[i] = x, y, radius, strength of a light on this wall
export const sheetMaterial = (T, gouge, rays) => new T.ShaderMaterial({
  uniforms: { gouge: { value: gouge }, rays: { value: rays }, ink: { value: new T.Vector3() }, cut: { value: new T.Vector3() }, line: { value: new T.Vector3() }, kind: { value: 0 }, base: { value: .05 }, L: { value: [0, 0, 0, 0, 0, 0].map(() => new T.Vector4()) }, LC: { value: [0, 0, 0, 0, 0, 0].map(() => new T.Vector3(1, 1, 1)) }, piano: { value: new T.Vector4() }, time: { value: 0 }, rain: { value: 0 }, y0: { value: 0 } },
  vertexShader: `varying vec2 p; void main() { p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: HEAD + `varying vec2 p; uniform sampler2D rays; uniform vec3 ink, cut, line, LC[6]; uniform int kind; uniform float base, time, rain, y0; uniform vec4 L[6], piano;
  float ln(float d, float w) { float f = fwidth(d) * 1.2 + .001; return 1. - smoothstep(w - f, w + f, abs(d)); }
  float hash(vec2 q) { return fract(sin(dot(q, vec2(41.3, 289.1))) * 43758.5); }
  float pattern(vec2 q, float l) {
    float w = .010 + .016 * l;
    if (kind == 1) { float r = floor(q.y / .24); vec2 b = vec2(q.x + mod(r, 2.) * .3, q.y); return max(ln(fract(b.y / .24) * .24 - .12, w), ln(fract(b.x / .6) * .6 - .3, w) ) * step(.12, hash(vec2(floor(b.x / .3), r))); }
    if (kind == 2) { float x = fract(q.x / .5) * .5 - .25; return max(ln(abs(x) - .06, w), ln(x, w * 2.2 * step(.5, fract(q.y / .16)))); }
    if (kind == 3) { vec2 c = floor(q / .62), d = fract(q / .62) - .5; d += (vec2(hash(c), hash(c + 7.)) - .5) * .5; float a = atan(d.y, d.x), r = length(d) * .62; return 1. - smoothstep(0., .012, r - (.035 + .05 * hash(c + 3.)) * (.45 + .55 * pow(abs(cos(a * 2.5)), 3.)) * (.8 + .5 * l)); }
    if (kind == 4) { vec2 d = abs(fract(vec2(q.x + q.y * .8, q.x - q.y * .8) / .62) - .5) * .62; float e = min(.31 - d.x, .31 - d.y); return max(1. - smoothstep(w, w + .012, e), 1. - smoothstep(.05, .062, max(d.x, d.y))); }
    if (kind == 5) { vec2 c = vec2(fract(q.x / .7) * .7 - .35, q.y); float s = .14 * sin(q.y * 4.5 + floor(q.x / .7) * 3.14); float leaf = abs(fract(q.y / .35) - .5); float sd = sign(sin(q.y * 8.97)); vec2 e = vec2(c.x - s - sd * .10, (fract(q.y / .35) - .5) * .35); return max(ln(c.x - s, w), 1. - smoothstep(.0, .012, length(e * vec2(1., 1.9)) - .075)); }
    if (kind == 6) { vec2 c = floor(q / vec2(2.3, 1.9)); vec2 d = abs(fract(q / vec2(2.3, 1.9)) - .5) * vec2(2.3, 1.9) - vec2(.42 + .3 * hash(c), .34 + .25 * hash(c + 2.)); float e = max(d.x, d.y); return hash(c + 5.) > .45 ? ln(e, w * .9) : 0.; }
    if (kind == 7) { return max(ln(fract(q.x / .42) * .42 - .21, w), ln(fract(q.y / 1.7 + hash(vec2(floor(q.x / .42), 1.))) * 1.7 - .85, w)); }
    return 0.;
  }
  void main() {
    vec4 g = texture2D(gouge, p * .36), far = texture2D(gouge, p * .13 + .37); float l = base; vec3 c = cut;
    for (int i = 0; i < 6; i++) { vec2 d = (p - L[i].xy) / max(L[i].z, .01); float a = L[i].w * exp(-dot(d, d)); l += a; c = mix(c, cut * LC[i], clamp(a * 1.6, 0., 1.)); }
    vec2 d = p - piano.xy; float r = length(d), an = atan(d.y, d.x) / 3.14159265, n = clamp(an * 88. - .5, 0., 86.99), ri = floor(n), e = an > 0. ? mix(texture2D(rays, vec2((ri + .5) / 88., .5)).r, texture2D(rays, vec2((ri + 1.5) / 88., .5)).r, n - ri) : 0.;
    float hal = piano.z * exp(-pow(r / 2.6, 2.)); l += hal * .5;
    float tone = far.r * .35 + g.r * .65, m = cutAt(tone, l * .62);
    float pt = kind < 8 ? pattern(p, clamp(l, 0., 1.)) : 0.; vec3 col = mix(ink, c, m); col = mix(col, mix(line, c, .35 * clamp(l * 1.3, 0., 1.)), pt * clamp((kind == 7 ? .5 : .12) + l * 1.25, 0., 1.) * (1. - .5 * m));
    if (kind == 8) { vec2 q = vec2(p.x + p.y * .18, p.y); float sx = floor(q.x / .11), h = hash(vec2(sx, 3.)), y = q.y / (2.2 + h) + time * (1.5 + h) + h * 9., cell = floor(y), on = step(hash(vec2(sx, cell)), rain * .55); float len = fract(y); col = mix(col, line, on * ln(fract(q.x / .11) * .11 - .055, .009) * step(.35, len) * step(len, .35 + .3 * h)); }
    float ray = step(.04, e) * step(piano.w + .12 * g.g, r) * step(r, piano.w + (kind == 8 ? 6.5 : 2.2) * e * (.85 + .3 * g.r));
    col = mix(col, vec3(1., .985, .93), ray); col *= 1. - .05 * step(.86, g.b) * (1. - m);
    gl_FragColor = vec4(col, 1.);
  }` });

// Boxes of wood: one draw call for all stairs, one for the piano, one for the rest. colour = the face, edge = the carved outline
export const boxMaterial = (T, gouge) => new T.ShaderMaterial({ uniforms: { gouge: { value: gouge } },
  vertexShader: `attribute vec3 colour, edge; attribute vec2 more; varying vec3 c, e, nn; varying vec2 q, s; varying vec2 mo; varying float sd;
  void main() { vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vec3 a = abs(normal); s = a.z > .5 ? sc.xy : a.y > .5 ? sc.xz : sc.zy; vec3 w = position * sc; q = a.z > .5 ? w.xy : a.y > .5 ? w.xz : w.zy; c = colour; e = edge; nn = normal; mo = more; sd = more.x;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }`,
  fragmentShader: HEAD + `varying vec3 c, e, nn; varying vec2 q, s, mo; varying float sd;
  void main() { vec4 g = texture2D(gouge, q * vec2(.42, .55) + sd * vec2(.37, .71)); vec2 b = s * .5 - abs(q); float wob = (g.b - .5) * .004 + (texture2D(gouge, q * .9 + sd).g - .5) * .010, ed = min(b.x, b.y) + wob, w = min(.022, min(s.x, s.y) * .16), f = fwidth(ed) + .0005;
    float front = step(.5, abs(nn.z)), up = step(.5, nn.y); vec3 k = c; float dark = dot(c, vec3(.33));
    vec3 shade = mix(vec3(.078, .122, .224), c, dark < .3 ? .75 : .42); if (up > .5) k = mix(c, vec3(1., .985, .92), dark < .3 ? .16 : .62); else if (front < .5) k = mo.y > 1.9 ? (nn.y < -.5 ? vec3(.62, .20, .13) : vec3(.82, .294, .176)) : shade;
    float gr = cutAt(g.g, front > .5 ? .10 : up > .5 ? .06 : .30); k = mix(k, dark < .3 ? mix(k, e, .8) : mix(k, front > .5 || up > .5 ? c * .72 : mo.y > 1.9 ? vec3(.3, .1, .1) : c, .75), gr * .8);
    k = mix(k, e, (1. - smoothstep(w - f, w + f, ed)) * step(.03, min(s.x, s.y))); k *= mo.y > 1.9 ? mo.y - 2. : mo.y; gl_FragColor = vec4(k, 1.); }` });

// Wood type: three cuts of letter, from narrow to fat, all on one sheet. Every letter is a sort of its own
export async function typeCase(T, kit, doc) {
  await Promise.all([kit.font('League', 'league.woff2'), kit.font('Anton', 'anton.woff2'), kit.font('Ultra', 'ultra.woff2')]);
  const W = 2048, H = 1220, c = doc.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#fff'; const at = {}, CAP = 124; let x = 6, y = 0; g.textBaseline = 'alphabetic';
  const fonts = ['League', 'Anton', 'Ultra'], size = fonts.map((f) => { g.font = `100px ${f}`; return 100 * CAP / g.measureText('H').actualBoundingBoxAscent; });
  fonts.forEach((f, i) => { g.font = `${size[i]}px ${f}`; for (const ch of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'-.,") { const w = g.measureText(ch).width, m = 7; if (x + w + 2 * m > W) { x = 6; y += CAP + 50; } g.fillText(ch, x + m, y + CAP + 14); at[f + ch] = { x: x / W, y: 1 - (y + CAP + 14 + 30) / H, w: (w + 2 * m) / W, h: (CAP + 40) / H, adv: w / CAP, pad: m / CAP }; x += w + 2 * m + 4; } });
  y += CAP + 50; x = 6; { const r = kit.random(5); g.save(); g.translate(x + 85, y + 75); g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * 6.283, q = 50 + 12 * Math.abs(Math.sin(a * 2.5)) + 3 * r(); g.lineTo(q * Math.cos(a) * 1.25, q * Math.sin(a)); } g.fill(); g.restore(); at.puff = { x: (x + 2) / W, y: 1 - (y + 150) / H, w: 170 / W, h: 150 / H }; g.fillRect(400, y + 10, 60, 60); at.chip = { x: 404 / W, y: 1 - (y + 62) / H, w: 50 / W, h: 50 / H }; }
  const t = new T.CanvasTexture(c); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; const wide = fonts.map((f) => (ch) => at[f + ch]?.adv ?? .3); return { texture: t, at, fonts, wide };
}
export const typeMaterial = (T, map) => new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: map } },
  vertexShader: `attribute vec4 cell; attribute vec4 colour; varying vec2 u; varying vec4 c; void main() { u = cell.xy + uv * cell.zw; c = colour; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }`,
  fragmentShader: `precision highp float; uniform sampler2D map; varying vec2 u; varying vec4 c; void main() { float a = texture2D(map, u).a, w = clamp(fwidth(a) * .7, .02, .5); a = smoothstep(.5 - w, .5 + w, a) * c.a; if (a < .01) discard; gl_FragColor = vec4(c.rgb, a); }` });

// People: pictures off the sheet, or their shadow on the wall
export const figureMaterial = (T, map, shadow = false) => new T.ShaderMaterial({ side: T.DoubleSide, transparent: shadow, depthWrite: !shadow, uniforms: { map: { value: map }, tint: { value: new T.Vector4(0, 0, 0, 0) }, cell: { value: new T.Vector4(0, 0, 1, 1) } },
  vertexShader: `varying vec2 u; uniform vec4 cell; void main() { u = cell.xy + uv * cell.zw; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `precision highp float; uniform sampler2D map; uniform vec4 tint; varying vec2 u; void main() { vec4 t = texture2D(map, u, -.6); ${shadow ? 'if (t.a < .4) discard; gl_FragColor = vec4(tint.rgb, tint.a);' : 'if (t.a < .45) discard; gl_FragColor = vec4(mix(pow(t.rgb, vec3(1. / 2.2)), tint.rgb, tint.a), 1.);'} }` });
