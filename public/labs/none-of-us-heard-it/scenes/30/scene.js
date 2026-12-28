// Song 30, Keep Knocking. You lie buried under rubble behind a fence and knock; he hears it, comes, and takes the stones off you. README.md says how it is made.
export const arrives = 'own';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const out3 = (k) => 1 - (1 - clamp(k)) ** 3, in2 = (k) => clamp(k) ** 2, TAU = Math.PI * 2;
// a value that goes softly from one written place to the next: key(t, [[second, value], ...])
const key = (t, R) => { if (t <= R[0][0]) return R[0][1]; for (let i = 1; i < R.length; i++) if (t < R[i][0]) return mix(R[i - 1][1], R[i][1], ss(R[i - 1][0], R[i][0], t)); return R[R.length - 1][1]; };
const HAND = 169.96, GO = 176.913, LAND = 181.912;                    // the hand closes on the rail; the world goes on; he is down

export default async function scene({ root, kit, size, safe, song, signal }) {
  const N = await kit.notes(), X = await kit.json('extra.json'), RIG = await kit.json('rig.json');
  const { THREE: T, renderer } = await kit.three(); renderer.setClearColor(0x000000, 1); renderer.sortObjects = true; renderer.outputColorSpace = T.LinearSRGBColorSpace;   // colours are mixed as painters mix them: as they are
  const RATE = 50, LEN = Math.ceil(song.duration * RATE) + 4, stage = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, -100, 100), world = new T.Group(), rocks = new T.Group(); stage.add(world, rocks);

  // ---- what the instruments say ------------------------------------------------------------------------------------------------
  const at = (A, t) => { const x = clamp(t * RATE, 0, LEN - 2), i = Math.floor(x); return A[i] + (A[i + 1] - A[i]) * (x - i); };
  function envelope(parts, up, down) {
    const A = new Float32Array(LEN);
    for (const p of parts) for (const [t, d, , v] of N.parts[p]) for (let i = Math.ceil(t * RATE); i < LEN; i++) { const x = i / RATE - t, e = x < d ? 1 - Math.exp(-x / up) : (1 - Math.exp(-d / up)) * Math.exp(-(x - d) / down); if (x > d && e < .01) break; if (e * v > A[i]) A[i] = e * v; }
    return (t) => at(A, t);
  }
  const choir = envelope(['choir_women', 'choir_men'], .35, .9), women = envelope(['choir_women'], .3, 1.1), wire = envelope(['wire_scream', 'wire_tender', 'wire_high'], .02, .5), violins = envelope(['violins'], .1, .8), brass = envelope(['low_brass'], .08, .5), trumpets = envelope(['trumpets'], .05, .5), guitars = envelope(['guitars'], .01, .25);
  const wirePitch = (t) => { let b = null; for (const p of ['wire_scream', 'wire_tender', 'wire_high']) { const n = N.last(p, t); if (n && (!b || n.t > b.t)) b = n; } return b; };
  // how far the red wheel has turned by now: the song says how fast. What is faster than an eye can follow is slowed down for it
  const TURN = new Float32Array(LEN), FAST = new Float32Array(LEN);
  { let p = 0; for (let i = 0; i < LEN; i++) { const t = i / RATE; let v = 0; for (const s of X.spin) for (let k = 1; k < s.length; k++) if (t >= s[k - 1][0] && t < s[k][0]) v = Math.exp(mix(Math.log(s[k - 1][1]), Math.log(s[k][1]), (t - s[k - 1][0]) / (s[k][0] - s[k - 1][0]))); FAST[i] = v; p += (v < 1.6 ? v : 1.6 + .8 * Math.log(v / 1.6)) / RATE; TURN[i] = p; } }
  const turns = (t) => at(TURN, t), fast = (t) => at(FAST, t);
  // his strides: one at a guitar stroke, never two within a third of a second
  const STEP = []; for (const [t] of N.parts.guitars) if (!STEP.length || t - STEP[STEP.length - 1] >= .36) STEP.push(t);
  for (let i = STEP.length - 1; i > 0; i--) { const d = STEP[i] - STEP[i - 1], n = Math.round(d / .417); if (d > .62 && d < 9) STEP.splice(i, 0, ...Array.from({ length: n - 1 }, (_, k) => STEP[i - 1] + d * (k + 1) / n)); }      // under a long chord he runs on, in the beat
  const steps = (t) => { let a = 0, b = STEP.length; while (a < b) { const m = (a + b) >> 1; if (STEP[m] <= t) a = m + 1; else b = m; } return a; };
  const walked = (t) => { const n = steps(t); return n ? n - 1 + ss(0, 1, (t - STEP[n - 1]) / Math.min(.42, (STEP[n] ?? 1e9) - STEP[n - 1])) : 0; };
  const along = (t, a, b) => { const A = walked(a), B = walked(b); return B > A ? clamp((walked(t) - A) / (B - A)) : ss(a, b, t); };
  // the world's own time: when the hand has closed on the rail everything is six times slower
  const slow = (t) => t - .84 * (clamp(t, HAND, GO) - HAND);
  const kicks = (p, t, life) => { const L = N.parts[p], o = []; for (let i = N.count(p, t) - 1; i >= 0 && t - L[i][0] < life; i--) o.push([i, t - L[i][0], L[i][3]]); return o; };
  const jolt = (p, t, fade = .16, f = 46) => { let s = 0; for (const [, a, v] of kicks(p, t, .8)) s += v * Math.exp(-a / fade) * Math.sin(a * f); return s; };
  const LIFTS = [185.25, 186.91, 188.16, 189.41, 191.91, 193.58, 195.66, 198.58, 200.25, 202.75, 205.25, 206.91, 209.41, 211.91].map((q) => N.parts.timpani.reduce((b, n) => (Math.abs(n[0] - q) < Math.abs(b - q) ? n[0] : b), 0));
  const DIG = N.parts.great_drum.filter(([t]) => t > 105 && t < 117.2).map((n) => n[0]);

  // ---- painted things ----------------------------------------------------------------------------------------------------------
  const flat = async (f) => { const t = await kit.texture(f); t.colorSpace = T.NoColorSpace; t.needsUpdate = true; return t; };
  const has = new Set(Object.keys(await kit.json('media.json'))), tex = {};
  for (const f of has) tex[f.replace('.webp', '')] = await flat(f);
  for (const k of ['yard', 'place']) { tex[k].dispose(); tex[k].generateMipmaps = true; tex[k].minFilter = T.LinearMipmapLinearFilter; tex[k].needsUpdate = true; }

  // a cloud of soft noise that repeats
  const rnd = kit.random(30), NS = 256, noise = (() => {
    const A = new Float32Array(NS * NS); for (let o = 0, n = 4, w = .5; o < 6; o++, n *= 2, w *= .55) { const g = Array.from({ length: n * n }, () => rnd()); for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++) { const u = x / NS * n, v = y / NS * n, i = u | 0, j = v | 0, a = ss(0, 1, u - i), b = ss(0, 1, v - j), G = (p, q) => g[(q % n) * n + (p % n)]; A[y * NS + x] += w * mix(mix(G(i, j), G(i + 1, j), a), mix(G(i, j + 1), G(i + 1, j + 1), a), b); } }
    const D = new Uint8Array(NS * NS * 4); for (let i = 0; i < NS * NS; i++) { const v = clamp(A[i] / 1.08) * 255; D.set([v, v, v, 255], i * 4); }
    const t = new T.DataTexture(D, NS, NS); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
  })();

  // small things drawn once: grit, splinters, blades, links, smoke, drops, barbs, glints
  const AT = {}, atlas = (() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); let X0 = 0, Y0 = 0, row = 0;
    const cell = (n, w, h, f) => { if (X0 + w > 1024) { X0 = 0; Y0 += row; row = 0; } AT[n] = [(X0 + 1) / 1024, 1 - (Y0 + 1) / 512, (X0 + w - 1) / 1024, 1 - (Y0 + h - 1) / 512]; g.save(); g.translate(X0, Y0); g.beginPath(); g.rect(0, 0, w, h); g.clip(); f(w, h); g.restore(); X0 += w; row = Math.max(row, h); };
    const path = (p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
    const bits = tex.bits.image; for (let i = 0; i < 6; i++) cell('stone' + i, 128, 128, () => { g.translate(64, 64); if (i > 2) g.scale(-1, 1); g.drawImage(bits, (i % 3) * 192, 32, 192, 128, -62, -41, 124, 83); });      // stones and drops are cut out of the paintings
    for (let i = 0; i < 2; i++) cell('blade' + i, 128, 40, (w, h) => { path(i ? [[4, 22], [40, 8], [122, 16], [96, 30], [30, 33]] : [[4, 14], [90, 6], [124, 20], [80, 34], [20, 27]]); const q = g.createLinearGradient(0, 4, 0, 36); q.addColorStop(0, '#a4a9b2'); q.addColorStop(.42, '#5d6169'); q.addColorStop(.5, '#24262b'); q.addColorStop(1, '#0c0d0f'); g.fillStyle = q; g.fill(); g.save(); g.clip(); for (let k = 0; k < 26; k++) { g.strokeStyle = k % 2 ? 'rgba(220,226,236,.13)' : 'rgba(0,0,0,.22)'; g.lineWidth = .6 + rnd() * 1.6; const y = rnd() * h, x = rnd() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + rnd() * 50, y - 3 + rnd() * 6); g.stroke(); } g.restore(); g.strokeStyle = 'rgba(226,232,242,.4)'; g.lineWidth = .8; g.stroke(); });
    cell('link0', 80, 52, (w, h) => { for (const [s, l] of [['#15161a', 13], ['#565a62', 8], ['#a9aeb7', 2.5]]) { g.strokeStyle = s; g.lineWidth = l; g.beginPath(); g.roundRect(11, 11, w - 22, h - 22, 15); g.stroke(); } });
    cell('link1', 80, 24, (w, h) => { for (const [s, l] of [['#15161a', 15], ['#4b4f57', 9], ['#9da2ab', 2]]) { g.strokeStyle = s; g.lineWidth = l; g.lineCap = 'round'; g.beginPath(); g.moveTo(12, h / 2); g.lineTo(w - 12, h / 2); g.stroke(); } });
    cell('barb', 72, 72, () => { const thorn = (x, y, a, l) => { const c = Math.cos(a), n = Math.sin(a), q = g.createLinearGradient(x, y, x + c * l, y + n * l); q.addColorStop(0, '#3a3c42'); q.addColorStop(.6, '#17181b'); q.addColorStop(1, '#83878f'); g.fillStyle = q; path([[x - n * 3.6, y + c * 3.6], [x + c * l, y + n * l], [x + n * 3.6, y - c * 3.6]]); g.fill(); }; thorn(33, 36, -2.15, 30); thorn(40, 36, -.75, 28); thorn(33, 36, 2.45, 27); thorn(40, 37, 1.05, 31); g.lineCap = 'round'; for (const x of [29, 35, 41]) for (const [s, l] of [['#0d0e10', 7], ['#4d5057', 3.6], ['#a0a4ac', 1.1]]) { g.strokeStyle = s; g.lineWidth = l; g.beginPath(); g.moveTo(x - 2, 44); g.lineTo(x + 3, 28); g.stroke(); } });
    for (let i = 0; i < 3; i++) cell('puff' + i, 128, 128, (w, h) => { for (let k = 0; k < 46; k++) { const a = rnd() * TAU, r = rnd() * 36, s = 12 + rnd() * 16, x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r, q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, 'rgba(255,255,255,.13)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); } });
    cell('glint', 96, 96, (w) => { const q = g.createRadialGradient(48, 48, 0, 48, 48, 15); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(255,255,255,.95)'; path([[48, 0], [50.5, 45], [96, 48], [50.5, 51], [48, 96], [45.5, 51], [0, 48], [45.5, 45]]); g.fill(); });
    cell('soft', 64, 64, (w) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 31); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.5, 'rgba(255,255,255,.42)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); });
    for (let i = 0; i < 6; i++) cell('drop' + i, 138, 32, () => { g.drawImage(bits, 580, i * 32, 138, 32, 0, 0, 138, 32); });
    cell('line', 64, 16, (w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
    const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.anisotropy = 4; return t;
  })();

  // many small quads in one go
  function quads(max, order, blending = T.NormalBlending, parent = stage) {
    const g = new T.BufferGeometry(), P = new Float32Array(max * 12), U = new Float32Array(max * 8), C = new Float32Array(max * 16), I = new Uint16Array(max * 6); for (let i = 0; i < max; i++) I.set([0, 1, 2, 2, 1, 3].map((k) => k + i * 4), i * 6);
    for (const [k, a, n] of [['position', P, 3], ['uv', U, 2], ['tone', C, 4]]) { const b = new T.BufferAttribute(a, n); b.setUsage(T.DynamicDrawUsage); g.setAttribute(k, b); } g.setIndex(new T.BufferAttribute(I, 1));
    const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending, uniforms: { map: { value: atlas } }, vertexShader: 'attribute vec4 tone; varying vec4 c; varying vec2 u; void main(){ c = tone; u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D map; varying vec4 c; varying vec2 u; void main(){ vec4 q = texture2D(map, u); gl_FragColor = vec4(q.rgb * c.rgb, q.a * c.a); }' })); m.frustumCulled = false; m.renderOrder = order; parent.add(m); let n = 0;
    return { clear() { n = 0; }, put(k, x, y, w, h, turn, r, gr, b, a) { if (n >= max || a < .004) return; const q = AT[k], c = Math.cos(turn) / 2, s = Math.sin(turn) / 2, i = n++; for (let j = 0; j < 4; j++) { const X = (j & 1 ? 1 : -1) * w, Y = (j > 1 ? -1 : 1) * h; P[i * 12 + j * 3] = x + X * c - Y * s; P[i * 12 + j * 3 + 1] = y + X * s + Y * c; U[i * 8 + j * 2] = j & 1 ? q[2] : q[0]; U[i * 8 + j * 2 + 1] = j > 1 ? q[3] : q[1]; C[i * 16 + j * 4] = r; C[i * 16 + j * 4 + 1] = gr; C[i * 16 + j * 4 + 2] = b; C[i * 16 + j * 4 + 3] = a; } }, done() { g.setDrawRange(0, n * 6); for (const k of ['position', 'uv', 'tone']) { g.attributes[k].needsUpdate = true; } m.visible = n > 0; } };
  }

  const VERT = 'varying vec2 u; varying vec2 w; void main(){ u = uv; vec4 q = modelMatrix * vec4(position, 1.); w = q.xy; gl_Position = projectionMatrix * viewMatrix * q; }';
  const mat = (uniforms, fragmentShader, more) => new T.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, ...more });
  const mesh = (g, m, order, parent = stage) => { const o = new T.Mesh(g, m); o.renderOrder = order; o.frustumCulled = false; parent.add(o); return o; };

  // a painted place: its sky drifts, light breaks through the clouds when the choir sings
  const PLACE = 'uniform sampler2D map, noise, open; uniform vec2 sun; uniform float time, light, lum, warm, line, alpha, flash; uniform vec2 keep; varying vec2 vUv; varying vec2 w; float far1(float x, float k){ float a = abs(x); return a < k ? x : sign(x) * (k + (1. - exp(-(a - k) / (.5 - k))) * (.498 - k)); } void main(){ vec2 u = vec2(far1(vUv.x - .5, keep.x), far1(vUv.y - .5, keep.y)) + .5; vec3 c = texture2D(map, u).rgb; float l = dot(c, vec3(.33)), clear = texture2D(open, u).r, sky = max(clear, smoothstep(line, line + .2, u.y) * smoothstep(.40, .7, l) * .8);' +
    'float p = fract(time * .035), q = fract(p + .5); vec2 d = vec2(.05, .008) + .02 * (texture2D(noise, u * 1.3).rg - .5); vec3 a = texture2D(map, u - d * (p - .5)).rgb, b = texture2D(map, u - d * (q - .5)).rgb; c = mix(c, mix(a, b, abs(p * 2. - 1.)), clear); vec2 o = abs(vUv - .5); float gone = max(smoothstep(.42, .58, o.x), smoothstep(.455, .53, o.y)); if (gone > 0.) { vec2 v = clamp(vUv, .1, .9); vec3 f = textureLod(map, v + .12 * (texture2D(noise, vUv * .7).rg - .5), 7.).rgb; float n = texture2D(noise, vUv * vec2(.8, .9) + vec2(time * .004, 0.)).r; c = mix(c, f * (.5 + n), gone); }' +
    'vec2 r = u - sun; r.x *= 1.7; float an = atan(r.y, r.x), far = length(r), ray = texture2D(noise, vec2(an * .32, far * .12 - time * .012)).r * .65 + texture2D(noise, vec2(an * .64 + .4, .3 - time * .016)).r * .4; float g = light * (exp(-far * 3.2) * .34 + smoothstep(.45, .75, ray) * exp(-far * 1.9) * .5) * lum; c += (1. - c) * g * vec3(.95, .97, 1.) * (.35 + .65 * sky) + (1. - c) * flash * sky * .4; c = mix(c, c * vec3(1.08, 1.0, .90) + vec3(.02, .012, 0.), warm); gl_FragColor = vec4(c * lum, alpha); }';
  const place = (name, order) => { const m = mat({ map: { value: tex[name] }, open: { value: tex[name + '-sky'] }, noise: { value: noise }, sun: { value: new T.Vector2(.52, .7) }, time: { value: 0 }, light: { value: 0 }, lum: { value: 1 }, warm: { value: 0 }, line: { value: .55 }, alpha: { value: 1 }, flash: { value: 0 }, keep: { value: new T.Vector2(.3, .44) } }, PLACE); m.vertexShader = m.vertexShader.replace(/\bu\b/g, 'vUv'); const g = new T.PlaneGeometry(1920 * 1.5, 1080 * 2.8), a = g.attributes.uv; for (let i = 0; i < 4; i++) a.setXY(i, (a.getX(i) - .5) * 1.5 + .5, (a.getY(i) - .5) * 2.8 + .5); return mesh(g, m, order, world); };
  const yard = place('yard', 0), above = place('place', 1);

  const MIST = 'uniform sampler2D noise; uniform float time, amount; uniform vec3 tone; varying vec2 u; void main(){ float n = texture2D(noise, vec2(u.x * 1.6 - time * .011, u.y * .7)).r * .6 + texture2D(noise, vec2(u.x * 2.9 + time * .017, u.y * 1.1 + .3)).r * .4; float e = smoothstep(0., .45, u.y) * smoothstep(1., .5, u.y) * smoothstep(0., .12, u.x) * smoothstep(1., .88, u.x); gl_FragColor = vec4(tone, smoothstep(.34, .8, n) * e * amount); }';
  const mist = mesh(new T.PlaneGeometry(2300, 420), mat({ noise: { value: noise }, time: { value: 0 }, amount: { value: .7 }, tone: { value: new T.Vector3(.74, .75, .78) } }, MIST), 6, world);

  // ---- him: every pose a painted cut-out on a net of points, so that the cloak blows, the head turns, the legs run ------------------------
  const FIG = 'uniform sampler2D map; uniform vec4 fog; uniform float lum, alpha, dark, fade; uniform vec3 add; varying vec2 u; varying vec2 w; void main(){ vec4 c = texture2D(map, u); if (fade > 0.) c.a *= smoothstep(.04 * fade, .5 * fade, u.y); if (c.a * alpha < .01) discard; vec3 q = c.rgb * lum + add * dot(c.rgb, vec3(.4)); q = mix(q, vec3(.012, .012, .016), dark); q = mix(q, fog.rgb, fog.a); gl_FragColor = vec4(q, c.a * alpha); }';
  const poses = {};
  for (const [name, R] of Object.entries(RIG)) {
    if (!tex[name]) continue;
    const nx = R.nx, ny = R.ny, n = (nx + 1) * (ny + 1), g = new T.BufferGeometry(), P = new Float32Array(n * 3), U = new Float32Array(n * 2), B = new Float32Array(n * 2), W = new Float32Array(n), Hd = new Float32Array(n), Am = new Float32Array(n), I = [];
    for (let j = 0, i = 0; j <= ny; j++) for (let k = 0; k <= nx; k++, i++) { const u = k / nx, v = j / ny; U[i * 2] = u; U[i * 2 + 1] = 1 - v; B[i * 2] = (u - R.foot[0]) * R.w; B[i * 2 + 1] = (R.foot[1] - v) * R.h; W[i] = +R.cloak[i] / 9; Hd[i] = 1 - ss(.86, 1.35, Math.hypot((u - R.head[0]) / R.head[2], (v - R.head[1]) / R.head[3])); if (j < ny && k < nx) I.push(i, i + nx + 1, i + 1, i + 1, i + nx + 1, i + nx + 2); }
    g.setAttribute('position', new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(I);
    const m = mesh(g, mat({ map: { value: tex[name] }, fog: { value: new T.Vector4(.7, .71, .74, 0) }, lum: { value: 1 }, alpha: { value: 1 }, dark: { value: 0 }, fade: { value: 0 }, add: { value: new T.Vector3() } }, FIG), 5, world); m.visible = false;
    let axy = [0, 0]; if (R.arm) { const q = (u, v) => [(u - R.foot[0]) * R.w, (R.foot[1] - v) * R.h], a = axy = q(R.arm[0], R.arm[1]), b = q(R.arm[2], R.arm[3]), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); for (let i = 0; i < n; i++) { const X = B[i * 2] - a[0], Y = B[i * 2 + 1] - a[1]; Am[i] = ss(-.1, .45, (X * dx + Y * dy) / l / l) * (1 - ss(R.arm[4], R.arm[4] * 1.7, Math.abs(X * dy - Y * dx) / l)); } }
    const nxy = [(R.neck[0] - R.foot[0]) * R.w, (R.foot[1] - R.neck[1]) * R.h], loc = (p) => [(p[0] - R.foot[0]) * R.w, (R.foot[1] - p[1]) * R.h];
    poses[name] = { m, R, B, W, Hd, P, neck: nxy, joint: axy, teeth: R.teeth.map(loc), hand: loc(R.hand), wide: R.w,
      // time, wind 0..1, head turn in radians, nod up, lean, legs in radians, breath
      bend(o) {
        const { t = 0, wind = .3, head = 0, nod = 0, lean = 0, legs = 0, breath = 0, side = 1, way = 1, arm = 0 } = o, ac = Math.cos(arm) - 1, as = Math.sin(arm), c = Math.cos(head) - 1, s = Math.sin(head), lc = Math.cos(legs) - 1, ls = Math.sin(legs);
        for (let i = 0; i < n; i++) {
          let x = B[i * 2], y = B[i * 2 + 1]; const w = W[i], h = Hd[i], bx = x, by = y;
          if (h > 0) { const dx = bx - nxy[0], dy = by - nxy[1]; x += h * (dx * c - dy * s); y += h * (dx * s + dy * c) + h * nod; }
          if (arm && Am[i] > 0) { const dx = bx - axy[0], dy = by - axy[1], k = Am[i]; x += k * (dx * ac - dy * as); y += k * (dx * as + dy * ac); }
          if (legs && by < .46) { const k = ss(.48, .34, by) * (bx > 0 ? 1 : -1), dy = by - .48; x += k * -dy * ls; y += Math.abs(k) * -dy * lc * -.4; }
          if (w > 0) { const a = by * 7.5 + bx * 4 * way; x += w * (wind * (name === 'listen' ? .16 : .05) * way + (.028 + .055 * wind) * Math.sin(a + t * (2.2 + 3.4 * wind)) + .03 * wind * Math.sin(a * 2.1 + t * 7.3 + 1.7)); y += w * ((.012 + .05 * wind) * Math.sin(bx * 9 * way - t * (2.6 + 3 * wind) + by * 3) + .06 * wind); }
          if (by > .5) { x += breath * .006 * (bx) * 8 * ss(.5, .75, by); y += breath * .006 * ss(.5, .8, by); }
          P[i * 3] = (x + lean * by) * side; P[i * 3 + 1] = y; P[i * 3 + 2] = 0;
        }
        g.attributes.position.needsUpdate = true;
      } };
  }
  const pose = (...names) => names.find((n) => poses[n] || n === 'none') ?? 'listen';

  // ---- the red wheel ----------------------------------------------------------------------------------------------------------------------
  const WHEEL = 'uniform sampler2D map; uniform float turn, blur, alpha, heat, near; varying vec2 u; void main(){ vec2 p = u * 2. - 1.; float r = length(p); if (r > 1. || (near > .5 && (p.y > .0 || r < .3))) discard; vec4 s = vec4(0.); float a0 = -turn * 6.2832 + .5 * (1. - r) * sin(turn * 1.7); for (int i = 0; i < 6; i++) { float a = a0 + (float(i) / 5. - .5) * blur * (.35 + .65 * r); float c = cos(a), n = sin(a); vec4 q = texture2D(map, vec2(p.x * c - p.y * n, p.x * n + p.y * c) * .5 + .5); s += vec4(q.rgb * q.a, q.a); } s /= 6.; vec3 col = s.rgb / max(s.a, .001); col += vec3(1., .10, .10) * heat * exp(-r * 5.) * 1.1; col *= 1. + .5 * heat * (1. - r); float core = heat * exp(-r * 7.); gl_FragColor = vec4(col, min(1., s.a * 1.25 + core) * alpha); }';
  const wheels = [0, 1, 2].map((i) => mesh(new T.PlaneGeometry(2, 2), mat({ map: { value: tex.wheel }, turn: { value: 0 }, blur: { value: 0 }, alpha: { value: 0 }, heat: { value: 0 }, near: { value: 0 } }, WHEEL), 5.5 + i * .1, world));
  // flat disc seen from the side: x, y, radius, how flat, how tilted
  const setWheel = (i, x, y, r, flatness, tilt, turn, speed, alpha, heat, order = 5.5, near = 0) => { const m = wheels[i], q = m.material.uniforms; m.visible = alpha > .01; if (!m.visible) return; const c = Math.cos(tilt), s = Math.sin(tilt); m.matrixAutoUpdate = false; m.matrix.set(c * r, -s * r * flatness, 0, x, s * r, c * r * flatness, 0, y, 0, 0, 1, 0, 0, 0, 0, 1); m.renderOrder = order; q.turn.value = turn % 1000; q.blur.value = clamp(speed * .045, .02, .9); q.alpha.value = alpha; q.heat.value = heat; q.near.value = near; };

  // ---- the rubble: one painted ring, broken into nine pieces that fall, shift, close in and are lifted off -------------------------------
  const RK = 'uniform sampler2D map, noise; uniform float lum, alpha, rim; varying float e; varying vec2 u; void main(){ vec2 a = texture2D(noise, u * vec2(3.1, 1.9)).rg, b = texture2D(noise, u.yx * vec2(9.7, 17.3) + .31).rg; vec2 v = u + (vec2(a.r, texture2D(noise, u * vec2(2.3, 1.4) + .5).r) - .5) * vec2(.05, .07) + (b.r - .5) * vec2(.010, -.014); vec4 c = texture2D(map, clamp(v, .002, .998)); float n = texture2D(noise, u * 5.).r; vec3 q = c.rgb * lum + vec3(.50, .51, .55) * rim * smoothstep(.35, 1., e + (n - .5) * .9) * (.35 + n); gl_FragColor = vec4(q, c.a * alpha * clamp((1. - e) * 13., 0., 1.)); }', RX = 962, RY = 440, RS = 1.32, RSX = 1.5;
  const CUT = [-1.32, -.72, -.16, .42, 1.02, 1.75, 2.42, 3.02, 3.62, 4.32], shards = [];
  { const r = kit.random(7), rad = []; for (let q = 165; q < 2300; q *= 1.085 + r() * .03) rad.push(q);
    const line = CUT.map(() => { const J = rad.map(() => 0); for (const [st, am] of [[9, .09], [4, .06], [2, .035], [1, .028]]) { let p = 0, q = 0; rad.forEach((_, i) => { if (i % st === 0) { p = q; q = (r() - .5) * 2 * am; } J[i] += mix(p, q, (i % st) / st); }); } return J.map((x, i) => x * Math.min(1, 480 / rad[i] + .35)); }); line[9] = line[0];
    for (let i = 0; i < 9; i++) {
      const A = CUT[i], B = i === 8 ? CUT[0] + TAU : CUT[i + 1], g = new T.BufferGeometry(), P = [], U = [], E = [], I = [], mid = (A + B) / 2, cx = Math.cos(mid) * 620, cy = Math.sin(mid) * 560, M = 7;               // strips from the hole outwards
      rad.forEach((R0, k) => { const ov = 6 / R0, a0 = A + line[i][k] - ov, a1 = B + line[i + 1][k] + ov, rim = clamp(20 / R0 / (a1 - a0), 0, .2); for (let m = 0; m <= M; m++) { const q = [0, rim, .25, .42, .58, .75, 1 - rim, 1][m], a = mix(a0, a1, q), x = Math.cos(a) * R0, y = Math.sin(a) * R0; P.push(x - cx, -(y - cy), 0); U.push((RX + x) / 1920, 1 - (RY + y) / 1080); E.push(m === 0 || m === M ? 1 : 0); if (k && m) { const v = k * (M + 1) + m; I.push(v, v - 1, v - M - 1, v - 1, v - M - 2, v - M - 1); } } });
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('edge', new T.Float32BufferAttribute(E, 1)); g.setIndex(I);
      shards.push({ m: mesh(g, new T.ShaderMaterial({ uniforms: { map: { value: tex.ring }, noise: { value: noise }, lum: { value: 1 }, alpha: { value: 1 }, rim: { value: 0 } }, vertexShader: 'attribute float edge; varying float e; varying vec2 u; void main(){ u = uv; e = edge; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: RK, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide }), 10 + i * .01, rocks), x: cx, y: -cy, dx: Math.cos(mid), dy: -Math.sin(mid), seed: r(), s2: r() });
    } }
  // when each piece falls into place during the arrival (seconds of it), and when he lifts it off: on the timpani, the last one where the whole sky breaks open
  const FT = .42, FALL = [1.12, 1.34, .82, .6, .5, .44, .7, 1.0, 1.55], HEAVE = [424, 428, 431, 434, 440, 449, 460, 472, 488].map((b) => 185.253 + (b - 424) * 60 / 144), LIFT = (() => { const L = []; [8, 0, 3, 5, 7, 2, 4, 1, 6].forEach((p, i) => { L[p] = HEAVE[i]; }); return L; })();

  // ---- the fence and the barbed wire on it ---------------------------------------------------------------------------------------------------
  // the picture holds eight bars and repeats; here it gets its slope and goes on past both edges of the window
  const FX2 = 1500, FT0 = 450, FB0 = -1100, barAt = (k) => -781.5 + 198.9 * k; tex.fence.wrapS = T.RepeatWrapping; tex.fence.needsUpdate = true;
  const fence = (() => { const g = new T.PlaneGeometry(1, 1, 84, 10), a = g.attributes.position, v = g.attributes.uv; for (let i = 0; i < a.count; i++) { const x = a.getX(i) * 2 * FX2, y = mix(FB0, FT0, a.getY(i) + .5); a.setXY(i, x, y + .13 * (x + 860)); v.setXY(i, ((x + 781.5) / 1.075 + 92.5) / 1480, 1 - ((430 - y) / 1.075 - 163) / 800); } const m = mesh(g, mat({ map: { value: tex.fence }, fog: { value: new T.Vector4(.7, .71, .74, 0) }, lum: { value: 1 }, alpha: { value: 1 }, dark: { value: 0 }, fade: { value: 0 }, add: { value: new T.Vector3() } }, FIG), 7, world); m.userData.base = g.attributes.position.array.slice(); g.attributes.position.setUsage(T.DynamicDrawUsage); return m; })();
  const ribbon = (n, order, color, parent, blending = T.NormalBlending) => { const g = new T.BufferGeometry(), P = new Float32Array(n * 6), I = []; for (let i = 0; i < n - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); g.setAttribute('position', new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage)); g.setIndex(I);
    const m = mesh(g, new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending, uniforms: { c: { value: new T.Vector4(...color) } }, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec4 c; void main(){ gl_FragColor = c; }' }), order, parent);
    return { m, c: m.material.uniforms.c.value, between(f, h) { for (let i = 0; i < n; i++) { const a = f(i / (n - 1)), b = h(i / (n - 1)); P[i * 6] = a[0]; P[i * 6 + 1] = a[1]; P[i * 6 + 3] = b[0]; P[i * 6 + 4] = b[1]; } g.attributes.position.needsUpdate = true; }, line(f, w) { let px, py; for (let i = 0; i < n; i++) { const [x, y] = f(i / (n - 1)), [x2, y2] = f((i + .5) / (n - 1)), dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy) || 1, k = w / 2 / l; P[i * 6] = x - dy * k; P[i * 6 + 1] = y + dx * k; P[i * 6 + 3] = x + dy * k; P[i * 6 + 4] = y - dx * k; } g.attributes.position.needsUpdate = true; } }; };
  const strand = [ribbon(150, 7.5, [.05, .05, .06, 1], world), ribbon(150, 7.51, [.45, .46, .5, .9], world), ribbon(150, 7.52, [1, .25, .2, 0], world, T.AdditiveBlending), ribbon(150, 7.53, [1, .25, .2, 0], world, T.AdditiveBlending), ribbon(150, 7.49, [1, .1, .08, 0], world, T.AdditiveBlending)];

  // ---- your hand and the pipe, in the dark under the stones ------------------------------------------------------------------------------------
  const cut = (name, order, parent = rocks) => { const m = mesh(new T.PlaneGeometry(1, 1), mat({ map: { value: tex[name] ?? tex.listen }, fog: { value: new T.Vector4(0, 0, 0, 0) }, lum: { value: 1 }, alpha: { value: 1 }, dark: { value: 0 }, fade: { value: 0 }, add: { value: new T.Vector3() } }, FIG), order, parent); m.visible = !!tex[name]; m.userData.here = !!tex[name]; return m; };
  const pipe = cut('pipe', 11), handA = cut('hand', 13), handB = cut('hand2', 13.1), drape = cut('drape', 11.6, world);
  const back = quads(500, 5.8, T.NormalBlending, world), glow = quads(160, 9, T.AdditiveBlending, world), front = quads(520, 14, T.NormalBlending, rocks);

  // in units of the stage: x and y of the window, not of the cloth, so that it lies the same on a phone
  const CLOTH = 'uniform sampler2D map, noise; uniform float top, time, lum, day, thru; varying vec2 u; varying vec2 w; float tri(float x){ return 1. - abs(fract(x * .5) * 2. - 1.); } void main(){ vec2 p = vec2(w.x / 2400. + .5, w.y / 1137.); float n = texture2D(noise, vec2(p.x * 1.7, .2 + time * .01)).r; float edge = top + (n - .5) * .13 + .05 * cos((p.x - .47) * 6.) + .012 * sin(p.x * 37. + time * .7) ; float d = edge - p.y; if (d < 0.) discard;' +
    'float m = texture2D(noise, vec2(p.x * .9 + .2, d * .5)).r - .5; vec2 q = vec2(tri(p.x * 1.18 + .02 + d * m * 1.1), tri(d * .95 + .075 + .05 * m)); vec3 c = texture2D(map, vec2(.01 + .98 * q.x, .995 - .985 * q.y)).rgb; float weave = texture2D(noise, vec2(p.x * 29., d * 21.)).r; c *= .95 + .10 * weave; c *= mix(1.5, .95, smoothstep(.0, .22 + .3 * m, d)) * mix(1., .62, smoothstep(.15, .6, d)); c += vec3(.34, .10, .08) * smoothstep(.008, .0, d) * day * .5; vec2 z = vec2(w.x, (w.y - 130.) * 1.5) / 900.; float sun = exp(-dot(z, z) * 2.2) * thru; c = c * lum * (1. + 1.7 * sun) + vec3(.34, .045, .03) * sun * (.55 + .5 * weave + m); gl_FragColor = vec4(c, smoothstep(0., .003, d)); }';
  const cloth = mesh(new T.PlaneGeometry(1, 1), mat({ map: { value: tex.cloth }, noise: { value: noise }, top: { value: 0 }, time: { value: 0 }, lum: { value: 1 }, day: { value: 1 }, thru: { value: 0 } }, CLOTH), 11.7);

  // what was there before you were buried
  const old = kit.before(), was = mesh(new T.PlaneGeometry(1, 1), mat({ map: { value: old.texture }, noise: { value: noise }, gone: { value: 0 }, dark: { value: 0 } }, 'uniform sampler2D map, noise; uniform float gone, dark; varying vec2 u; void main(){ vec3 c = texture2D(map, u).rgb; float n = texture2D(noise, u * vec2(1.3, .8)).r; float a = 1. - smoothstep(n - .12, n + .12, gone * 1.3 - .15); gl_FragColor = vec4(pow(c, vec3(1. / 1.0)) * (1. - dark), a); }'), 9.5); old.texture.colorSpace = T.NoColorSpace;

  // ---- where he is and what he does ----------------------------------------------------------------------------------------------------------
  const EYE = -70, TALL = 9000, ground = (d) => EYE - .33 * TALL / d;
  // the way he runs: [from, to, x at the start, x at the end, distance at the start, at the end, pose]
  const RUN = [[14.03, 17.37, 30, 560, 29, 27, 'runside'], [17.37, 20.7, 560, -540, 27, 25.5, 'runside'], [20.7, 24.03, -540, 420, 25.5, 24, 'runside'], [24.03, 27.37, 420, -120, 24, 23, 'runside'], [27.37, 39.0, -120, 40, 23, 17.5, 'runfront'],
    [44.03, 47.3, 40, 560, 17.5, 17.2, 'runside'], [47.3, 50.7, 560, -500, 17.2, 16.6, 'runside'], [50.7, 57.2, -500, 60, 18.5, 15, 'runfront'], [57.37, 62.5, 60, -430, 15.5, 15, 'runside'], [62.5, 68.6, -430, 40, 15, 14.5, 'runside'],
    [94.03, 97.4, -60, 480, 13, 13, 'runside'], [97.4, 100.7, 480, -420, 13, 12.5, 'runside'], [100.7, 105.6, -420, 330, 12.5, 11.5, 'runside'], [161.98, 168.6, -330, 10, 19, 6.4, 'runfront']];
  function him(t) {                                                        // { pose, x, d, side, ... } for the second t
    const L = N.level('cloak', t), o = { pose: 'listen', x: 30, d: 42, side: 1, head: 0, nod: 0, lean: 0, legs: 0, wind: .22 + .5 * L, way: 1, alpha: 1, dark: 0, hop: 0 };
    const kn = N.last('knocking', t), near = N.next('knocking', t);
    for (const [a, b, x0, x1, d0, d1, p] of RUN) if (t >= a && t < b) {
      const k = along(t, a, b), w = walked(t), ph = w % 1; o.x = mix(x0, x1, k); o.d = mix(d0, d1, k); o.side = x1 > x0 ? 1 : -1; o.pose = pose(p, 'listen'); o.hop = Math.sin(ph * Math.PI) * .05; if (p === 'runside') { const on = ph < .26 || ph > .80; o.pose = pose(on ? 'runsideb' : p, p, 'listen'); o.hop = .035 * Math.sin(clamp((ph - .1) / .8) * Math.PI) - .02; o.legs = on ? .06 * Math.cos((ph + (ph < .5 ? 1 : 0) - 1.03) * 9) - .04 : -.30 + .42 * Math.sin((ph - .26) / .54 * Math.PI); } o.lean = p === 'runside' ? .06 : .03 * Math.sin(w * Math.PI * 2); o.wind = .85; o.way = p === 'runside' ? -1 : 1; o.running = 1; if (p === 'runfront') { o.side = Math.floor(w) % 2 ? 1 : -1; o.wind = .7; } return o;
    }
    // he stands dead still and hears: at every knock the head jerks a little further round
    const ear = (list, a) => list.reduce((s, q) => s + (t > q ? (1 - Math.exp(-(t - q) / .05)) * a : 0), 0);
    if (t < 14.03) { o.x = 30; o.d = mix(33, 29, ss(4.4, 13, t)); const seen = ss(4.4, 5.6, t); o.alpha = seen; o.x = mix(150, 30, along2(t, 4.4, 7.2)); o.hop = t < 7.2 ? Math.abs(Math.sin(t * 4)) * .012 : 0; o.head = -.32 + ear([7.367, 8.2, 8.83, 9.24, 9.45], .05) + ear([10.7, 11.53, 12.16, 12.57], .1); o.wind = .3 + ss(11, 12.8, t) * .5; if (t > 11.6) o.wheel = ss(11.6, 12.8, t); return o; }
    if (t < 44.03) { o.x = 40; o.d = 17.5; o.head = -.3 + ear([40.7, 41.53, 42.158, 42.574, 42.78], .13); o.nod = -.01; o.wind = .42 + .25 * Math.sin(t * .9); return o; }
    if (t < 74.03) { o.x = 40; o.d = 14.5; const K = N.parts.knocking.filter(([q]) => q > 69 && q < 74).map((q) => q[0]); o.head = -.34 + ear(K, .15); o.lean = .10 * ss(K[3] + .3, 73.6, t); o.wind = .4; return o; }       // four. He leans towards the fifth
    if (t < 94.03) { o.pose = pose('spinner', 'listen'); const p = ss(76, 93, t); o.side = 1 - 2 * (ss(80.58, 80.78, t) - ss(87.27, 87.47, t)); o.x = 20 + o.side * mix(-110, -180, p) + 14 * Math.sin(t * 2.1); o.arm = .10 * Math.sin(turns(t) * TAU) + .06 * p; o.d = mix(14.5, 12.5, p); o.wind = .5 + .5 * p; o.wheel = .45 + .55 * p; o.lean = -.04 * Math.sin(turns(t) * TAU) - .04 * p; o.head = -.06 + .05 * Math.sin(turns(t) * TAU + 1); return o; }
    if (t < 117.4) { o.pose = pose('dig', 'listen'); o.x = 140; o.d = 9.3; const n = N.last('great_drum', t), h = n.t > 105 ? Math.exp(-n.age / .2) : 0; o.hop = .05 * h; o.arm = -.16 + .20 * Math.sin((t - 105.7) * TAU / .8333) - .30 * h; o.head = .05 * Math.sin((t - 105.7) * TAU / .8333 + 1) - .12 * h; o.lean = .05 * h; o.wind = .5 + .4 * h; o.digs = 1; return o; }
    if (t < 124.04) { o.x = mix(140, 60, ss(118.4, 123.2, t)); o.d = mix(9.3, 3.4, in2((t - 118.4) / 5.6)); o.head = -.25 + ear([117.367], .25); o.wind = .28; o.hop = .008 * Math.abs(Math.sin(t * 2.6)) * ss(118.4, 119, t); return o; }
    if (t < 133.24) { o.pose = pose('rail', 'listen'); o.near = 1; const p = out3((t - 124.04) / 1.7); o.x = 0; o.y = mix(235, 0, p) + 5 * Math.sin(t * .8); o.d = 2; o.wind = .06; o.head = -.03 + .012 * Math.sin(t * .8); o.breath = Math.sin(t * 1.5); const f = N.last('fence', t); o.arm = .035 * Math.sin(t * 1.9) + (f && f.t > 123 ? .1 * Math.exp(-f.age / .35) * Math.min(1, f.age / .05) : 0); return o; }
    if (t < 135.0) { o.pose = pose('bump', 'rail', 'listen'); o.near = 1; o.x = 40 * ss(133.24, 133.34, t); o.d = 2; const a = t - 133.24; o.y = 50 * out3(a / .08) + 26 * Math.exp(-a / .18) * Math.sin(a * 40); o.head = .05 * Math.exp(-a / .3) * Math.sin(a * 34); o.wind = .3; return o; }
    if (t < 137.36) { const p = ss(135, 136.4, t); o.x = mix(80, 0, p); o.d = mix(4.4, 12.5, out3((t - 135) / 1.4)); o.wind = .5; o.wheel = .5 * ss(135.7, 137.3, t); o.head = .2 * (1 - p); return o; }
    if (t < 161.98) { o.pose = pose('spinner', 'listen'); const f = ss(148.9, 149.8, t), a = TAU * (t - 137.36) / 6.153, b = turns(t) * TAU * .12; o.d = mix(17.4 - 3.4 * Math.cos(a), 13.4, f); o.x = mix(390 * Math.sin(a), 70 * Math.sin(b), f) - 330 * ss(159.5, 161.9, t); o.side = clamp(mix(Math.cos(a) * 11, Math.cos(b) * 40, f), -1, 1); o.wind = 1; o.wheel = 1; o.waist = 1 - f; o.arm = .16 * Math.sin((t - 137.36) * 4.08); o.head = .06 * Math.sin((t - 137.36) * 2.04 + 1); o.lean = mix(-.10 * Math.cos(a), .05 * Math.sin(b * 2), f); o.hop = .03 * Math.abs(Math.sin((t - 137.36) * Math.PI / .7692)); return o; }
    if (t < HAND) { const a = (t - 168.6) / (HAND - 168.6); o.pose = pose('runfront', 'listen'); o.x = mix(10, 40, a); o.d = mix(6.4, 5.4, a); o.jump = a; o.lift = -260 * Math.sin(Math.PI * clamp(a / .3)) * (a < .3 ? 1 : 0) + 5200 * in2((a - .22) / .5); o.wind = 1; if (a > .8) o.pose = 'none'; return o; }
    o.near = 1; o.d = 7; o.wind = .35;
    if (t < 185.25) { const n = N.count('knocking', t) - N.count('knocking', 182), a = N.last('knocking', t)?.age ?? 9; if (t < 182.3 || !n) return { ...o, pose: 'none' }; o.pose = pose('rail', 'none'); o.fade = 1; o.at = { x: 80 - 50 * n + 70 * (n % 2), y: 70 - 42 * n, h: 2000 * 1.15 ** (n - 1 + .4 * out3(a / .6)) }; o.head = (n % 2 ? 1 : -1) * .06; o.order = 8; o.dark = 1 - .92 * Math.exp(-a / .34) * Math.min(1, a / .02); o.bright = 7; o.alpha = 1; return o; }
    if (t < 213) {                                                          // over you, black against the sky: he reaches down, and at the stroke another stone comes up and is carried off
      let i = 0; while (i + 1 < LIFTS.length && LIFTS[i + 1] <= t) i++; const h = LIFTS[i], n = LIFTS[i + 1] ?? 1e9, a = t - h, gap = Math.min(n - h, 2.7), w = n - t, dir = i % 2 ? 1 : -1, big = [1, .9, 1.04, .94, 1.08][i % 5], end = i === LIFTS.length - 1;
      o.dark = key(t, [[185.25, .96], [186.6, .72], [189.4, .4], [195.6, .2], [205.2, .1]]); o.side = dir;
      if (w < Math.min(.95, gap * .45)) { const p = 1 - w / Math.min(.95, gap * .45); o.side = -dir; o.pose = pose('reach', 'lift'); if (o.pose === 'lift') { o.y = mix(-1500, -640, out3(p)); return o; } const c = 1 - out3(p * 1.7); o.y = 330 * c - 70 * in2((p - .5) * 2); o.x = dir * (760 * c + 20); o.grow = .94 + .10 * in2(p) + .05 * out3(p); o.lean = dir * .16 * c; o.head = .07 * Math.sin(t * 5); o.wind = .3 + .5 * c; return o; }
      o.pose = pose('lift', 'none'); const up = out3(a / .24), k = end ? 0 : ss(gap * .30, gap * .62, a), st = Math.sin(a * TAU * 1.8);
      o.y = -700 * (1 - up) + 34 * Math.exp(-a / .16) * Math.sin(a * 30) + 34 * k * Math.abs(st) + (end ? 2300 * in2((a - .22) / .75) : 0); o.x = dir * (30 * up + 1700 * k * k); o.lean = dir * (.04 * up + .10 * k); o.legs = .12 * k * st; o.grow = big * (1 + .05 * (1 - up)); if (a > gap * .64 && !end) o.pose = 'none'; return o;
    }
    if (t < 226.2) {                                                        // on his knees beside you; on the five chords he draws his cloak over you
      o.pose = pose('kneel', 'none'); const kn = N.count('timpani', t) - N.count('timpani', 213), ka = out3(Math.min(1, (N.last('timpani', t)?.age ?? 9) / .7)), kd = kn > 0 ? kn - 1 + ka : 0;      // at every stroke he bends a little nearer and turns the other ear to you
      o.y = mix(-960, 0, out3((t - 213) / 1.7)) + 8 * Math.sin(t * .9) - 11 * Math.min(kd, 9); if (t > 226.1) o.pose = 'none'; o.head = kn > 0 ? .075 * mix(kn % 2 ? -1 : 1, kn % 2 ? 1 : -1, ka) * (kn === 1 ? ka : 1) : 0; o.nod = -.012 * Math.exp(-(N.last('timpani', t)?.age ?? 9) / .25); o.breath = Math.sin(t * 1.6); o.wind = .3; o.grow = 1 + .017 * Math.min(kd, 9); return o;
    }
    const a = [533, 535, 536.5, 537.5].map((b) => 229 + (b - 529) * .625), last = a.filter((q) => q <= t).pop(), w = (a.find((q) => q > t) ?? 1e9) - t, hit = last ? Math.exp(-(t - last) / .09) : 0;
    o.pose = pose('sit', 'none'); o.sits = 1; o.d = 9; o.x = 250; o.wind = 0; o.breath = Math.sin(t * 1.5); o.arm = .20 * ss(.36, .1, w) * (w > .0 ? Math.min(1, w / .07) : 0) + .05 * Math.exp(-(t - (last ?? 0)) / .1) * Math.sin((t - (last ?? 0)) * 30); o.head = .02 * Math.sin(t * .8) - .10 * ss(234.6, 235.0, t) + .16 * ss(235.12, 235.35, t); return o;
  }
  const along2 = (t, a, b) => clamp((t - a) / (b - a));
  const M = new T.Vector3();

  function show(name, x, y, h, o, order = 5) {                             // one pose: foot at x, y; a standing man is h high
    const p = poses[name]; if (!p) return null; const m = p.m, q = m.material.uniforms; m.visible = (o.alpha ?? 1) > .01; if (!m.visible) return p;
    p.bend(o); m.position.set(x, y, 0); m.scale.set(h, h, 1); m.rotation.z = o.roll ?? 0; m.renderOrder = order; q.alpha.value = o.alpha ?? 1; q.lum.value = o.lum ?? 1; q.dark.value = o.dark ?? 0; q.fog.value.w = o.fog ?? 0; q.fade.value = o.fade ?? 0; const g = o.red ?? 0; q.add.value.set(g, g * .06, g * .05); return p;
  }
  const spot = (p, l, x, y, h, side = 1) => [x + l[0] * h * side, y + l[1] * h];
  const onArm = (p, l, o) => { const a = o.arm ?? 0, dx = l[0] - p.joint[0], dy = l[1] - p.joint[1], c = Math.cos(a), s = Math.sin(a); return a ? [p.joint[0] + dx * c - dy * s + (o.lean ?? 0) * l[1], p.joint[1] + dx * s + dy * c] : l; };
  const onHead = (p, l, o) => { const a = o.head ?? 0, dx = l[0] - p.neck[0], dy = l[1] - p.neck[1], c = Math.cos(a), s = Math.sin(a); return [p.neck[0] + dx * c - dy * s + (o.lean ?? 0) * l[1], p.neck[1] + dx * s + dy * c + (o.nod ?? 0)]; };

  // links of a chain along a line f(0..1) -> [x, y]
  function links(Q, f, n, s, a = 1, tone = 1) { let [x, y] = f(0); for (let i = 1; i <= n; i++) { const [u, v] = f(i / n), d = Math.hypot(u - x, v - y); Q.put(i % 2 ? 'link0' : 'link1', (x + u) / 2, (y + v) / 2, d * 1.45, i % 2 ? s : s * .5, Math.atan2(v - y, u - x), tone, tone, tone * 1.02, a); x = u; y = v; } }

  function draw(f) {
    const t = f.t, W = size.w, H = size.h, S = f.safe ?? safe, wt = slow(t), es = (f.enter ?? 1) * 7.28, frozen = ss(HAND, HAND + .25, t) * (1 - ss(GO - .1, GO + .3, t));
    const U = Math.min(S.h / 966, S.w / 960), cx = S.x + S.w / 2, cy = S.y + S.h / 2; cam.left = -cx / U; cam.right = (W - cx) / U; cam.top = cy / U; cam.bottom = -(H - cy) / U; cam.updateProjectionMatrix();
    const px = f.pointer?.[0] ?? 0, py = f.pointer?.[1] ?? 0;
    for (const k in poses) poses[k].m.visible = false; for (const w of wheels) { w.visible = false; w.material.uniforms.map.value = tex.wheel; } back.clear(); glow.clear(); front.clear();

    // ---- how much light, how much shaking
    const drum = jolt('great_drum', t, .3, 40), timp = jolt('timpani', t, .1, 52), kick = N.hit('drums_kick/kick', t, .07), crash = Math.max(N.hit('drums_cymbals/crashL', t, .22), N.hit('drums_cymbals/crashR', t, .22));
    const quake = drum * 9 + timp * 3.2 + (t > 137.3 && t < 162 ? Math.sin(t * 61) * 1.2 * ss(149, 161, t) : 0), song0 = ss(0, 3, t);
    const light = choir(t) * key(t, [[0, .5], [100, .5], [137, .7], [170, .9], [185, .9], [212, 1.1], [238, .8]]);
    const day = key(t, [[0, .12], [2.6, .8], [14, .9], [39, 1], [105.6, 1], [117, .74], [124, .8], [133, .82], [136, 1], [HAND, 1.05], [GO, 1.05], [179.4, .6], [181.8, .2], [185.2, .19], [185.7, .45], [189.5, .64], [196, .8], [205, .88], [211.8, .92], [212.1, 1.08], [216, 1.02], [229, 1.02], [238, 1.05]]) * (1 + .12 * crash);

    // ---- the hole: how wide it stands open, and how close the eye is to it
    const hit = DIG.filter((q) => q <= t).length, last = hit ? t - DIG[hit - 1] : 9, shrink = key(t, [[134, 0], [137, .35], [138, .8], [161, 1]]);
    let open = 1 - .037 * (1 - shrink) * (hit - 1 + (hit ? out3(last / .16) : 1)); open *= key(t, [[0, .96], [26, 1], [39, 1], [57, 1.03], [74, 1.06], [94, 1.12], [105.5, 1.12], [117, 1.12], [137, 1.08], [160, 1.2], [168.5, 1.22], [HAND, 1.5], [GO, 1.56], [181, 1.45], [185.2, 1.32], [192, 1.4], [205, 1.5]]);
    const zoom = key(t, [[0, 1], [38, 1.04], [74, 1.03], [94, 1.1], [124, 1.12], [128, 1.2], [133, 1.22], [134, 1.1], [161, 1.12], [HAND, 1.16], [GO, 1.2], [185, 1.1], [212, 1]]);
    // ---- where the eye looks: up at him when he is close, up into the sky when he jumps
    const up = key(t, [[0, 0], [117.4, 0], [123, .1], [134, .1], [136.4, 0], [163, 0], [168.4, .32], [HAND - .12, 1], [178.2, 1], [181, .92], [212, 1], [226.3, 1], [226.6, 0]]);
    // the eye follows him: you lean over a little to keep him in sight, and what is near moves more than what is far
    let eye = 0; for (let j = 0; j < 8; j++) { const q = him(Math.max(0, t - j * .14)); eye += q.near || q.jump !== undefined || q.pose === 'none' ? 0 : clamp(q.x / 560, -1, 1) / 8; }
    world.position.set(-px * 26 - eye * 40 + quake * .5, py * 14 - quake * .6, 0); rocks.position.set(px * 14 + eye * 30 - quake * .4, -py * 9 + quake, 0);

    // ---- the places
    const yk = 1.0, yz = 1 + (zoom - 1) * .5, sunk = up * 1250, q0 = yard.material.uniforms, q1 = above.material.uniforms;
    yard.visible = up < .985; above.visible = up > .4; yard.scale.set(yk * yz, yk * yz, 1); yard.position.set(eye * 26, YARD.y * yz - sunk, 0);
    const pk = 1.0 * mix(1, 1.07, ss(HAND, GO, t)) * key(t, [[GO, 1], [181, 1.06], [212, 1.25], [230, 1.25]]), ay = (1 - up) * 1150 - 48; above.scale.set(pk, pk, 1); above.position.set(0, ay, 0);
    for (const q of [q0, q1]) { q.time.value = wt; q.light.value = light; q.lum.value = day * 1.0; q.flash.value = crash * .5; q.warm.value = key(t, [[186, 0], [212, .7], [238, 1]]); }
    q0.line.value = YARD.line; q1.line.value = .3; mist.position.set(0, EYE + 20 - sunk, 0); mist.material.uniforms.time.value = wt; mist.material.uniforms.amount.value = (.55 + .3 * brass(t)) * (t > 212 ? .6 : 1) * (1 - up); mist.visible = up < .8;

    // ---- him in the yard
    const o = him(t); let P = null, hx = 0, hy = 0, hh = 0; mist.renderOrder = o.d > 21 ? 6 : 4.4; if (!o.near) mist.material.uniforms.amount.value *= o.d > 21 ? ss(21, 26, o.d) : ss(21, 16.5, o.d);      // the mist lies before him while he is far, behind him when he is near
    if (o.pose !== 'none' && !o.near && up < .995) {
      hh = TALL / o.d; const d = o.d; hx = o.x; hy = ground(d) + (o.hop + 0) * hh + (o.y ?? 0) - (o.jump === undefined ? sunk : Math.min(sunk, 420) * (1 - ss(.1, .42, o.jump))) + (o.lift ?? 0) * .4;
      if (!o.big && !o.jump) back.put('soft', hx, ground(d) - sunk + 2, hh * .62, hh * .1, 0, .02, .02, .025, .62 * o.alpha * Math.min(1, d / 12));
      P = show(o.pose, hx, hy, hh, { ...o, t: wt, lum: day * .98, fog: clamp(1 - Math.exp(-(d - 3) / 55)) * .62, red: .0 }, o.big ? 6.5 : 5);
    }

    if (o.digs && P) for (const q of DIG) { const a = t - q; if (a < 0 || a > 1.5) continue; const [x0, y0] = spot(P, P.hand, hx, hy, hh, 1); for (let j = 0; j < 14; j++) { const i = Math.round(q * 40) + j, r = kit_r(i), r2 = kit_r(i + 300), r3 = kit_r(i + 600), b = a - j * .012; if (b < 0) continue; const s = hh * (.018 + .05 * r3 * r3); back.put('stone' + (j % 6), x0 - (260 + 640 * r) * b, y0 + (520 + 420 * r2) * b - 900 * b * b, s, s * .9, r * 9 + b * (4 + 8 * r2), day * .5, day * .5, day * .52, 1 - ss(.9, 1.3, b)); } back.put('puff1', x0 - 120 * a, y0 + 30 + 60 * a, 220 + 380 * a, 160 + 260 * a, a, .6 * day, .6 * day, .62 * day, .45 * Math.exp(-a / .4)); }

    // ---- the given picture: he hangs over the fence above you and the world stands still
    const grip = t >= HAND - .42 && t < LAND - .6;
    if (grip) {
      const a = clamp((t - HAND + .42) / .42), fl = t > GO ? t - GO : 0, turn = ss(HAND, GO, t) - .5, g = in2(fl / 3.9), high = 1150 * pk * (1 - a ** 1.8) - 26 * Math.exp(-(wt - HAND) / .09) * Math.sin((wt - HAND) * 34) * (t > HAND ? 1 : 0);      // he comes down out of the sky and lands on the second
      const sc = 1350 * .9375 * pk * mix(.82, 1, a) * (1 + 1.5 * g), bx = (LEAP.x - 1024) * .9375 * pk + turn * -30 + 90 * g, by = (576 - LEAP.y) * .9375 * pk + ay + high - 1500 * g;
      P = show('leap', bx, by, sc, { t: wt, wind: .35 + .4 * (1 - frozen), head: .02 * Math.sin(wt * 2) + (t > HAND ? .05 * Math.sin(ear2(t)) : 0), way: 1, breath: Math.sin(wt), lum: day, dark: .85 * ss(.2, 3.0, fl), roll: -.25 * g - .10 * (1 - a), alpha: 1 - ss(180.3, 181.3, t) }, 5); hx = bx; hy = by; hh = sc;
      wheels[0].material.uniforms.map.value = tex.blood; const [wx, wy] = [(536 - 1024) * .9375 * pk + turn * -60, (506 - 576) * -.9375 * pk + ay + high]; setWheel(0, wx - 60 * g, wy - 300 * g, 300 * mix(.5, 1, a) * (1 + g), .58, -.46, turns(t), fast(t), 1 - g, .9, 5.4);
      for (let i = 0; i < 11; i++) { const r = kit_r(i + 700), an = TAU * (i / 11 + turns(t) * .8) + r, R = 300 * (.62 + .5 * kit_r(i + 720)) * mix(.5, 1, a) * (1 + g), c = Math.cos(an) * R, d = Math.sin(an) * R * .58, X = wx - 60 * g + c * .9 + d * .44, Y = wy - 300 * g - c * .44 + d * .9; back.put('blade' + (i % 2), X, Y, 60 + 40 * r, 20 + 12 * r, an * .4 + r * 5 + wt * .3, day, day, day, 1 - g); }
      if (t < GO + 2.4) { const K = (q, w0, w1) => (s) => { const n = q.length - 1, i = Math.min(n - 1, Math.floor(s * n)), k = s * n - i, P0 = q[Math.max(0, i - 1)], P1 = q[i], P2 = q[i + 1], P3 = q[Math.min(n, i + 2)], cr = (j) => .5 * (2 * P1[j] + (P2[j] - P0[j]) * k + (2 * P0[j] - 5 * P1[j] + 4 * P2[j] - P3[j]) * k * k + (3 * P1[j] - P0[j] - 3 * P2[j] + P3[j]) * k ** 3); return [(cr(0) - 627) * 1.531 * pk + turn * -44 + 6 * Math.sin(wt * 1.6 + s * 9) * w0 + 60 * g, (350 - cr(1)) * 1.543 * pk + ay + 7 * Math.cos(wt * 1.3 + s * 7) * w1 - 1300 * g]; };
        links(chainBack, K([[700, 122], [738, 60], [800, 5], [862, 18], [905, 70]], 1, 1), 24, 17, ss(.9, 1, a), day * .8); links(chainBack, K([[930, 186], [1000, 205], [1020, 262], [985, 318], [890, 345]], 1, 1), 24, 17, ss(.9, 1, a), day * .8); links(chainBack, K([[478, 218], [420, 230], [330, 290], [235, 355], [165, 430], [118, 520], [98, 640], [96, 740]], 1, 1.2), 52, 23, ss(.9, 1, a), day * .72); }
    }

    if (o.near && o.pose !== 'none') { const q = o.at ? { x: o.at.x, y: o.at.y - o.at.h * .89, h: o.at.h } : NEAR[o.pose] ?? NEAR.lift, h = q.h; hx = q.x + (o.sits ? 0 : o.x + px * -30); hy = q.y + (o.y ?? 0) + quake * .6; hh = h * (o.grow ?? 1); P = show(o.pose, hx, hy, hh, { ...o, t: wt, lum: o.bright ? 1.1 : mix(.75, 1, day) }, o.order ?? q.order ?? 8); }

    // ---- the wheel in his hand, and in the whirl the whole yard inside it
    if (o.wheel && P && !grip) {
      const [wx, wy] = spot(P, onArm(P, P.hand, o), hx, hy, hh, o.side), v = fast(t), r = hh * (.16 + .36 * o.wheel) * (1 + .1 * Math.sin(turns(t) * TAU)), big = ss(149.2, 150.8, t) * (1 - ss(160.5, 163, t)), waist = o.waist ?? 0, tilt = -.16 + .12 * Math.sin((t - 137.36) * 2.04);
      if (waist > 0) { const q = hh * (.86 + .05 * N.hit('drums_snare/snare', t, .1)), y = hy + hh * .5; for (const n of [0, 2]) setWheel(n, hx, y, q, .3, tilt, turns(t), v, waist * clamp(o.wheel * 1.6), .55, n ? 5.6 : 4.8, n); }
      if (waist < 1) setWheel(waist > 0 ? 1 : 0, wx, wy, r * (1 - .3 * big), .62, -.4 * o.side, turns(t), v, (1 - waist) * clamp(o.wheel * 1.6), clamp(.25 + v / 20) * o.wheel, o.pose === 'spinner' ? 4.9 : 5.5);
      if (big > 0 && waist < .5) setWheel(1, 0, 30, mix(500, 860, ss(149, 161, t)) * (1 + .03 * jolt('timpani', t)), .5, -.16 + .1 * Math.sin(wt * .3), turns(t) * .5, v * .6, big * .9, .3, 4.6);
      for (let i = 0, n = Math.round(8 + 14 * big); i < n; i++) { const ring = i % 2 && big ? 1 : 0, a = TAU * (i * .618 + turns(t) * (ring ? .5 : 1)), R = ring ? 620 + (i % 5) * 60 : (waist ? hh * .95 : r) * (1.05 + (i % 4) * .13), X = ring ? 0 : waist ? hx : wx, Y = ring ? 30 : waist ? hy + hh * .5 : wy, x = X + Math.cos(a) * R, y = Y + Math.sin(a) * R * (waist ? .3 : .55) + (waist ? Math.cos(a) * R * tilt : 0), z = Math.sin(a); if (z < 0 && ring) continue; back.put('blade' + (i % 2), x, y, (ring ? 74 : r * .3), (ring ? 24 : r * .1), a + 1.4 + i, day, day, day, big || clamp(o.wheel * 1.5)); if (N.hit('drums_cymbals/china', t, .2) > .3 && i % 3 === 0) glow.put('glint', x, y, 90, 90, .3, 1, .95, .9, N.hit('drums_cymbals/china', t, .12)); }
    }

    // ---- teeth: the comb runs round his grin, one after the other
    if (P) { const n = N.count('iron_comb', t); for (let j = 0; j < 5; j++) { const i = n - 1 - j; if (i < 0) break; const [q, , , v] = N.parts.iron_comb[i], a = t - q; if (a > .5) break; const T5 = P.teeth[[1, 3, 0, 4, 2][i % 5]], [x, y] = spot(P, grip ? T5 : onHead(P, T5, o), hx, hy, hh, grip ? 1 : o.side), s = clamp(hh * .16, 34, grip ? 105 : 170) * (.7 + .6 * v); glow.put('glint', x, y, s, s, .25, 1, .98, .94, Math.exp(-a / .11) * v * 1.3); } }

    // ---- his chain: whips when it sounds
    if (P) for (const [i, a, v] of kicks('chain', t, 2.2)) { const [q, d] = N.parts.chain[i]; if (d < .3 && a > d + .1) continue; const k = clamp(a / d), life = 1 - ss(d * .8, d * 1.15, a); if (life <= 0) continue; const [x, y] = spot(P, P.hand, hx, hy, hh, grip ? 1 : o.side), dir = i % 2 ? 1 : -1, L = Math.min(1500, hh * (d > .4 ? 2.6 : .7)); links(back, (s) => { const w = Math.sin(s * 5 - k * 9 + i) * .5 * (1 - k * .5), g = s * out3(k * 1.6); return [x + dir * L * g * Math.cos(w + .3), y + L * g * (.28 + .5 * Math.sin(w)) - 60 * s * s * k]; }, 34, hh * .034 + 6, life * clamp(v * 1.4), day * .9); }

    // ---- the fence: the struck bar trembles. And the barbed wire on it, the string of the solo
    const fenceUp = -sunk; fence.visible = up < .97; if (fence.visible) {
      const A = fence.geometry.attributes.position, B0 = fence.userData.base, hits = kicks('fence', t, 1.4); for (let i = 0; i < A.count; i++) { const x = B0[i * 3], y = B0[i * 3 + 1]; let dx = quake * .8; for (const [j, a, v] of hits) { const bar = barAt((j * 3) % 8); dx += v * 15 * Math.exp(-a / .3) * Math.sin(a * 70) * Math.exp(-(((x - bar) / 130) ** 2)); } A.array[i * 3] = x + dx; A.array[i * 3 + 1] = y + dx * .2; } A.needsUpdate = true;
      const close = ss(119, 124.4, t) * (1 - ss(134.2, 136.4, t)), FS = FENCE.s * (1 + (zoom - 1) * 1.2) * mix(1, FENCE.s2, close), FX = mix(FENCE.x, FENCE.x2, close) + px * -10 - eye * 26, FY = mix(t > 226 ? FENCE.y3 : FENCE.y, FENCE.y2, close) + fenceUp; fence.position.set(FX, FY, 0); fence.scale.setScalar(FS); fence.material.uniforms.lum.value = day * 1.15; fence.material.uniforms.fog.value.w = .04;
      const w = wire(t), n = wirePitch(t), mode = n ? 2 + ((n.pitch ?? 72) - 66) / 5 : 2, amp = w * (close > .5 ? 80 : 34), sag = (s) => { const x = mix(-1500, 1500, s), q = (x + 916) / 2000; return [FX + FS * x, FY + FS * (160 + 250 * q - 90 * Math.sin(Math.PI * q) + 26 * Math.sin(q * 23) - 30)]; }, wave = (s, k) => { const [x, y] = sag(s); return [x, y + amp * k * Math.sin(Math.PI * mode * s + .3) * Math.sin(Math.PI * s) + jolt('fence', t, .25, 60) * 3 * Math.sin(s * 30)]; }, vib = Math.sin(t * 58), blurry = w > .03;
      strand[0].line((s) => wave(s, vib), 6 * FS); strand[1].line((s) => { const [x, y] = wave(s, vib); return [x, y + 1.2 + .8 * Math.sin(s * 260)]; }, 1.7 * FS); strand[0].m.visible = strand[1].m.visible = true;
      strand.slice(2).forEach((r, i) => { r.m.visible = blurry; if (!blurry) return; if (i > 1) { r.between((s) => wave(s, 1), (s) => wave(s, -1)); r.c.set(.9, .10, .08, .20 * w); } else { r.line((s) => wave(s, i ? 1 : -1), 1.5 + 2 * w); r.c.set(1, .22, .16, .5 * w); } });
      for (let i = 0; i < 25; i++) { const [x, y] = wave((i + .5) / 25, vib); back.put('barb', x, y, 0, 0, 0, 0, 0, 0, 0); front2.put('barb', x, y, 36 * FS, 36 * FS, i * 1.7 + vib * w * .3, day, day, day, 1); }
    } else strand.forEach((r) => { r.m.visible = false; });

    // ---- the rubble
    const upN = up * (1 - ss(185, 200, t)), bell = (a) => Math.exp(-a / .12) * Math.sin(a * 50);
    shards.forEach((s, i) => {
      const u = s.m.material.uniforms, fall = es < 7.27 ? clamp((es - FALL[i] + FT) / FT) : 1, e = es - FALL[i]; const wide = 1 + (open - 1) * .72; let r = 620 * (open < 1 ? (open - 1) * .2 : Math.max(0, open - 1.2) * .3), x = s.x * RSX * wide * (1 - .10 * upN) + s.dx * r * 1.1, y = s.y * RS * wide + s.dy * r + 20, turn = (1 - open) * (s.seed - .5) * (open < 1 ? .3 : .7), sc = RS * wide, lum = .62 + .55 * day + .25 * light, a = 1;
      x += quake * (s.seed - .5) * 5; y += quake * (s.s2 - .5) * 6; turn += quake * .0016 * (s.seed - .5);
      if (fall < 1) { const k = 1 - fall * fall; const far = Math.max(W, H) / U * .75 + 500; x += s.dx * far * k; y += s.dy * far * k + 160 * k; turn += (s.s2 - .5) * 1.4 * k; if (fall <= 0) a = 0; } else if (es < 7.2 && e < .8) y += bell(e) * -26;
      const L = t - LIFT[i]; if (L > -.35 && t < 238.2) { const pre = ss(-.35, 0, L); turn += pre * .03 * Math.sin(L * 60) * (L < 0 ? 1 : 0); if (L > 0) { const g = in2(L / .85); x += s.dx * 1900 * g + 60 * out3(L / .2) * s.dx; y += (s.dy * 700 + 900) * g + 40 * out3(L / .2); turn += (s.seed - .5) * 2.4 * g; sc *= 1 + .35 * g; lum *= 1 + .5 * g; if (L > .95) a = 0; } }
      s.m.visible = a > 0; s.m.position.set(x, y, 0); s.m.rotation.z = turn; s.m.scale.set(sc * RSX / RS, sc, 1); u.lum.value = lum; u.alpha.value = a; u.rim.value = clamp((open - 1.1) * 1.6 + (L > 0 ? .8 : 0) + (fall < 1 ? .4 : 0)) * day;
    });

    // ---- grit falls from the edge of the hole at every kick, dust when the great drum shifts a stone
    if (t < 212 && es > .3) for (const [i, a0, v] of kicks('drums_kick/kick', t, 1.1)) { const q = N.parts['drums_kick/kick'][i][0], a = slow(t) - slow(q); for (let j = 0; j < 4; j++) { const r = kit_r(i * 7 + j), r2 = kit_r(i * 13 + j * 5 + 1), r3 = kit_r(i * 3 + j * 11 + 2), x = mix(-660, 660, r) * open, top = 420 * open * Math.sqrt(1 - (r * 2 - 1) ** 2 * .8) + 20, y = top - 40 * a - 900 * a * a, s = 5 + r2 * 15 * v; front.put('stone' + ((i + j) % 6), x + (r3 - .5) * 60 * a, y, s, s, r2 * 9 + a * 8 * (r3 - .5), day * .55, day * .55, day * .58, (1 - ss(.7, 1.1, a)) * ss(0, .04, a)); } }
    if (t < 214) for (const [i, a0, v] of kicks('great_drum', t, 3)) { const q = N.parts.great_drum[i][0], a = slow(t) - slow(q); for (let j = 0; j < 9; j++) { const r = kit_r(i * 31 + j), r2 = kit_r(i * 17 + j * 3), an = j / 9 * TAU + r, R = 1.05 * open, x = Math.cos(an) * 760 * R, y = Math.sin(an) * 420 * R + 20, s = 160 + 330 * out3(a / 1.6) * (.6 + r2 * .6), al = .3 * v * Math.exp(-a / .8) * ss(0, .08, a); front.put('puff' + (j % 3), x + (r - .5) * 90 * a, y - 26 * a, s, s, r * 6 + a * .3, .5 * day, .5 * day, .53 * day, al); if (j < 6) { const y2 = y + 90 * a * (r2 - .2) - 850 * a * a, s2 = 14 + 40 * r2 * v; front.put('stone' + j, x * (1 - .1 * a), y2, s2, s2, r * 9 + a * 5 * (r - .5), .6 * day, .6 * day, .63 * day, 1 - ss(.9, 1.4, a)); } } }

    // ---- while the world stands still: splinters and drops hang in the air, and the slow sixteenths nudge them
    if (grip) for (let i = 0; i < 26; i++) { const r = kit_r(i + 900), r2 = kit_r(i + 950), r3 = kit_r(i + 990), z = .5 + 1.2 * r3, ww = (wt - HAND) * (30 + 60 * r), fl = Math.max(0, t - GO), x = (mix(-960, 960, r) + (r2 - .5) * 2 * ww) - (ss(HAND, GO, t) - .5) * 70 * z, y = mix(-440, 460, r2) + (r - .5) * ww - 600 * fl * fl * .5 + ay, s = (18 + 60 * r3 * r3) * z; if (i % 3) back.put(i % 2 ? 'stone' + (i % 6) : 'blade' + (i % 4 ? 1 : 0), x, y, s * 1.4, s * (i % 2 ? 1.3 : .5), r * 9 + wt * (r2 - .5) * 3, day * .6, day * .6, day * .64, ss(HAND - .06, HAND + .04, t)); else back.put('drop' + (i / 3 | 0) % 6, x * .45 - 560, y, s * 1.5, s * .35, r * 9 + wt * (r - .5), 1.15 * day, 1.1 * day, 1.1 * day, ss(HAND - .06, HAND + .04, t)); }

    // ---- your hand
    const kn = N.last('knocking', t), nx = N.next('knocking', t), age = kn ? kn.age : 9, wait = nx ? nx.wait : 9, busy = Math.max(1 - ss(1.1, 2.6, age), ss(1.6, .6, wait)), swing = wait < .30 ? (wait > .11 ? ss(.30, .11, wait) : (wait / .11) ** .7) : 0, rest = .3 * (1 - Math.exp(-age / .1)) * ss(0, .3, wait), raise = Math.max(swing, rest), ring = Math.exp(-age / .12) * Math.sin(age * 90) * (kn?.v ?? 0);
    const end = t > 226.3 ? 1 : 0, hX = Math.min(HANDS.x, cam.right - 180) - 60 * end; for (const [m, on] of [[handA, t < 212], [handB, t >= 212]]) { m.visible = m.userData.here && on && busy > .01 && es > .2; if (!m.visible) continue; m.material.uniforms.fade.value = .42; const h = HANDS.tall; const k = m === handB ? .924 : 1; m.scale.set(h * (k < 1 ? .3915 : HANDS.wide), h * k, 1); m.position.set(hX + 24 * raise, HANDS.y + 158 * end - (1 - k) * h / 2 - (1 - busy) * 480 + raise * 64, 0); m.rotation.z = -.16 - .42 * raise; m.material.uniforms.lum.value = .2 + .5 * day + .5 * Math.exp(-age / .1) * (1.1 - day); }
    const pf = Math.max(0, t - 205.25); pipe.visible = t < 207 || t > 226.4; pipe.scale.set(PIPE.wide, PIPE.wide * PIPE.tall, 1); pipe.position.set(hX + mix(PIPE.x, 330, end), mix(PIPE.y, -285, end) + ring * 5 - 700 * (1 - out3(es / .8)) - (t < 212 ? 900 * pf * pf : 0), 0); pipe.rotation.z = mix(PIPE.turn, -.42, end) + ring * .008 - (t < 212 ? pf * .5 : 0); pipe.material.uniforms.lum.value = .3 + .45 * day;
    if (age < .4 && kn && es > .3) { const g = Math.exp(-age / .07) * kn.v, x = hX + HANDS.hx, y = HANDS.hy + 60 + 158 * end; front.put('soft', x, y, 620, 460, 0, 1, .86, .68, g * .28 * (1.25 - day)); front.put('soft', x, y, 90, 90, 0, 1, .95, .85, g * .8); front.put('glint', x, y, 150 * kn.v, 150 * kn.v, .4, 1, .93, .8, g); }
    if (age < .7 && kn) for (let j = 0; j < 9; j++) { const r = kit_r(kn.i * 19 + j), r2 = kit_r(kn.i * 23 + j * 3), a = age, x = hX + HANDS.hx + (r - .5) * 220 * a * 2, y = HANDS.hy + 158 * end + 210 * r2 * a - 560 * a * a; front.put(j < 3 ? 'puff' + j : 'stone' + (j % 6), x, y, j < 3 ? 60 + 160 * a : 5 + 8 * r, j < 3 ? 50 + 130 * a : 5 + 8 * r, r * 9, .6 * day + .1, .6 * day + .1, .62 * day + .1, (j < 3 ? .28 : .9) * (1 - ss(.2, .7, a)) * kn.v); }

    // ---- the cloak: at each of the five last chords a little further over you, then you look out over its edge
    { const C5 = [516, 518, 519.5, 520.5, 521].map((b) => 223.583 + (b - 516) * 60 / 144), rest = ss(227.2, 229.4, t); let up5 = 0, k5 = 1, lo = mix(Math.min(cam.bottom, -740) - 200, -745, ss(213.2, 214.6, t)); C5.forEach((q, i) => { const k = t > q ? out3((t - q) / (i < 4 ? .38 : .6)) : 0; up5 = mix(up5, [60, 110, 150, 185, 1500][i], k); k5 = mix(k5, [1.04, 1.09, 1.14, 1.19, 1.5][i], k); lo = mix(lo, [-640, -600, -530, -405, cam.top + 260][i], i < 4 ? k : out3((t - q) / .3)); });
      // and before that he shakes it out at every stroke, dust flies
      if (t > 213 && t < C5[0]) for (const [i, a, v] of kicks('timpani', t, 1.6)) { const q = N.parts.timpani[i][0]; if (q < 215) continue; up5 += 120 * v * out3(a / .13) * (1 - ss(.16, .85, a)); k5 += .035 * v * out3(a / .13) * (1 - ss(.16, .85, a)); for (let j = 0; j < 22; j++) { const r = kit_r(i * 41 + j), r2 = kit_r(i * 43 + j * 3), x = mix(-560, 640, r) * (1 + .5 * a), y = -330 + 260 * r2 * out3(a / .7) - 60 * a; if (j < 14) front.put('puff' + (j % 3), x, y, 330 + 520 * out3(a), 240 + 400 * out3(a), r * 6 + a * .5, .98, .93, .84, .21 * v * ss(0, .08, a) * (1 - ss(.3, 1.5, a))); else front.put('stone' + (j % 6), x * 1.05, y + 260 * a * r2 - 700 * a * a, 10 + 16 * r2, 10 + 14 * r2, r * 9 + a * 6, .5, .48, .45, 1 - ss(.7, 1.1, a)); } }
      drape.visible = drape.userData.here && o.pose === 'kneel' && !!P; if (drape.visible) { const u = hh / 1000 * k5; drape.scale.set(1280 * u, 582 * u, 1); drape.position.set(hx, hy + 289 * hh / 1000 + up5 + (582 * (u - hh / 1000)) / 2 + 5 * Math.sin(t * 1.3), 0); drape.rotation.z = .012 * Math.sin(t * .9) * ss(223.5, 224, t); drape.material.uniforms.lum.value = mix(.75, 1, day); }
      const h = mix(lo, -285, rest); cloth.visible = t > 213.2 && t < 239; if (cloth.visible) { const q = cloth.material.uniforms; q.top.value = h / 1137 + .008 * Math.sin(t * 1.35); q.time.value = t; q.thru.value = ss(C5[4] + .1, C5[4] + .9, t) * (1 - .75 * rest) * (.9 + .1 * Math.sin(t * 1.35)); q.lum.value = mix(.66, .98, day) * mix(1, .72, ss(300, 700, h)); cloth.scale.set(W / U, H / U, 1); cloth.position.set((cam.left + cam.right) / 2, (cam.top + cam.bottom) / 2, 0); } }

    // ---- the arrival: stones fall over the last picture until one hole is left, and when the dust has gone it is another place
    was.visible = es < 2.6; if (was.visible) { const q = was.material.uniforms; q.gone.value = ss(1.35, 2.5, es); q.dark.value = .5 * ss(.2, 1.4, es); was.scale.set(W / U, H / U, 1); was.position.set((cam.left + cam.right) / 2, (cam.top + cam.bottom) / 2 + bell(Math.max(0, es - .4)) * 8, 0); for (let j = 0; j < 26; j++) { const r = kit_r(j + 40), r2 = kit_r(j + 80), k = ss(1.0, 1.6, es) * (1 - ss(1.9, 3.4 + r, es)); front3.put('puff' + (j % 3), mix(-720, 720, r), mix(-380, 420, r2) + 40 * es, 620, 620, r * 6 + es * .1, .62, .62, .65, .30 * k); } }
    back.done(); chainBack.done(); chainBack.clear(); glow.done(); front.done(); front2.done(); front3.done(); front2.clear(); front3.clear();
    renderer.render(stage, cam);
  }
  const chainBack = quads(120, 4.8, T.NormalBlending, world), front2 = quads(60, 7.55, T.NormalBlending, world), front3 = quads(40, 9.7, T.NormalBlending, world);
  const RT = (() => { const r = kit.random(77); return Float32Array.from({ length: 4096 }, () => r()); })(), kit_r = (i) => RT[(i * 2654435761 >>> 7) & 4095];
  const ear2 = (t) => N.parts.knocking.reduce((s, [q]) => s + (q > HAND && q < t ? 1 : 0), 0);
  // where the painted things lie: in units of the stage, a window 2400 wide is 2400 of them, the middle of the free part is 0, 0
  const YARD = { y: 159, line: .62 }, LEAP = { x: 1049, y: 1000 }, FENCE = { x: -84, y: -215, y3: -120, s: 1, x2: -202, y2: -80, s2: 1.41 }, HANDS = { x: 620, y: -470, tall: 420, wide: .39, hx: -30, hy: -300 }, NEAR = { rail: { x: 50, y: -2625, h: 2850, order: 6.5 }, bump: { x: -100, y: -2722, h: 2850, order: 6.5 }, lift: { x: 0, y: -660, h: 1180 }, reach: { x: 0, y: -565, h: 1188 }, kneel: { x: -10, y: -850, h: 1150 }, sit: { x: -190, y: -340, h: 1080, order: 7.6 } }, PIPE = { x: 200, y: -345, wide: 800, tall: .4, turn: .24 };
  await kit.warm(renderer, stage, cam);
  return { draw, size() {}, end() { noise.dispose(); atlas.dispose(); } };
}
