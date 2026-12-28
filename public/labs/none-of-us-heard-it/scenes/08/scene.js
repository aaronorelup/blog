// Song 08, Small Towels: the light under a pool, on the ceiling over it. README.md says how it works.
// Light = a net of rays. Every ray starts at a point of the water and lands on the ceiling where the waves send it. Where the net is squeezed it is bright.
export const arrives = 'own';
const W = 336, H = 189, METRES = 5;                                   // nodes of a picture made of light; how wide it is on the ceiling

// ---- what happens when -------------------------------------------------------------------------------------------------
// the light gathers: [begins, is there, lets go, has let go, which picture, upside down, how far]
const GATHER = [
  [1.3, 3.1, 4.3, 6.2, 'planet', 1, .5], [5.9, 7.7, 9.0, 11.0, 'planet', 1, .75], [10.3, 12.2, 13.9, 16.0, 'planet', 1, 1],       // upside down, as the tune is
  [18.6, 21.3, 25.4, 27.6, 'machine', 1, 1], [27.9, 30.0, 31.7, 33.6, 'planet', 1, 1], [35.0, 37.5, 40.0, 43.0, 'none', 1, .8],
  [54.8, 56.6, 58.5, 60.2, 'planet', 0, 1], [59.2, 61.1, 62.9, 64.5, 'hand', 0, 1], [63.7, 65.6, 67.7, 69.8, 'machine', 0, 1],   // she hums: the right way up
  [72.5, 74.5, 79.0, 81.2, 'sleeper', 0, 1], [81.5, 83.3, 85.0, 86.7, 'hand', 0, 1], [85.9, 87.6, 88.7, 90.0, 'machine2', 0, 1], [88.9, 90.7, 92.0, 94.0, 'sleeper', 0, 1],
  [125.7, 127.6, 130.4, 131.9, 'planet3', 0, 1], [130.4, 132.0, 135.0, 136.4, 'machine3', 0, 1], [135.0, 136.5, 138.8, 140.4, 'band', 0, 1], [139.4, 141.0, 144.4, 147.5, 'bed', 0, 1],   // the same places, and what is left there
  [152.6, 154.3, 157.0, 158.6, 'none', 0, 1], [158.3, 161.6, 166.8, 171.5, 'none2', 0, .9],
];
// the swimming ring: [second, x, y], 0 to 1 over the free part of the window. Between two of them it goes as far as the bass has pushed it
const RING = [[0, -.12, .30], [6, .03, .24], [16, .055, .62], [27, .07, .86], [37, .08, .82], [43.5, .15, .74], [47.4, .36, .62], [51.9, .72, .40], [55.6, .93, .20], [60, .94, .26], [66, .95, .46], [73, .93, .72], [84, .91, .88], [92, .92, .80],
  [124, .08, .20], [132, .06, .55], [141, .08, .84], [147.3, .15, .78], [150.5, .50, .66], [153.4, .87, .74], [157, .94, .62], [162.8, .96, .44], [170, 1.12, .22], [185, 1.3, .05]];
const UP = [92.6, 97.4], DOWN = [121.6, 126.4];                      // the light goes into two glasses, and out again
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;

export default async function scene({ kit, size, safe }) {
  const N = await kit.notes(), { THREE, renderer } = await kit.three({ depth: false, stencil: false });
  const [pool, bed, rays] = await Promise.all([kit.texture('pool.webp'), kit.texture('bed.webp'), kit.json('media/rays.json')]), before = kit.before();
  const P = N.parts, T = N.length;

  // ---- the ray maps ------------------------------------------------------------------------------------------------------
  const maps = {};
  for (const [name, s] of Object.entries(rays.maps)) {
    const raw = Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), b = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), n = W * H, o = new Float32Array(n * 2);
    for (let c = 0; c < 2; c++) for (let y = 0, i = 0; y < H; y++) for (let x = 0, v = 0; x < W; x++, i++) { const q = b[c * 2 * n + i] | (b[c * 2 * n + n + i] << 8); v += (q << 16) >> 16; o[i * 2 + c] = v / rays.step / W; }
    const t = maps[name] = new THREE.DataTexture(o, W, H, THREE.RGFormat, THREE.FloatType); t.internalFormat = 'RG32F'; t.needsUpdate = true; await kit.breathe();
  }

  // ---- worked out once for the whole song ----------------------------------------------------------------------------------
  const sum = (list, t, f, reach) => { let s = 0; for (const n of list) { const a = t - n[0]; if (a < 0) break; if (a < reach) s += n[3] * f(a, n); } return s; };
  const DT = .05, pushed = new Float32Array(Math.ceil(T / DT) + 2);
  for (let i = 0; i < pushed.length; i++) { const t = i * DT; for (const n of P.bass) { const a = t - n[0]; if (a < 0) break; pushed[i] += n[3] * Math.min(2, .4 + n[1]) * (1 - Math.exp(-a / .9) * (1 + a / .9)); } }
  const push = (t) => { const x = clamp(t / DT, 0, pushed.length - 1.01), i = Math.floor(x); return mix(pushed[i], pushed[i + 1], x - i); };
  const ringAt = (t) => { let i = 0; while (i < RING.length - 2 && t > RING[i + 1][0]) i++; const a = RING[i], b = RING[i + 1], pa = push(a[0]), pb = push(b[0]), u = clamp((t - a[0]) / (b[0] - a[0])), k = pb - pa > .3 ? mix(u, (push(t) - pa) / (pb - pa), .85) : u; return [mix(a[1], b[1], k), mix(a[2], b[2], k)]; };
  // Rhodes: every chord warms one of the two lamps under water, in turn
  const chords = []; for (const n of P.rhodes) { const c = chords.at(-1); if (c && n[0] - c[0] < .09) c[3] = Math.min(1, c[3] + n[3] * .35); else chords.push([n[0], n[1], n[2], n[3] * .6, chords.length % 2]); }
  // the two who sing upstairs: how far apart their notes are is how far apart their glasses are
  const apart = []; for (const n of P.her_upstairs) { const m = P.him_upstairs.reduce((a, b) => (Math.abs(b[0] - n[0]) < Math.abs(a[0] - n[0]) ? b : a)); apart.push([n[0], Math.abs(n[2] - m[2])]); }
  const gap = (t) => { let v = 24; for (const [s, d] of apart) { if (t < s) break; v = mix(v, d, ease((t - s) / (d === 0 ? 1.6 : .55))); } return v / 24; };

  // ---- the water: small deep-water waves, as in the song's own high notes ---------------------------------------------------
  const rnd = kit.random(8), LONG = 20, FINE = 9, waves = [];
  for (let i = 0; i < LONG + FINE; i++) { const fine = i >= LONG, lam = fine ? mix(.2, .42, rnd()) : Math.exp(mix(Math.log(.5), Math.log(3.6), (i + rnd()) / LONG)), k = 2 * Math.PI / lam, th = rnd() * 6.283, a = fine ? 1 : lam ** .3 * mix(.7, 1.3, rnd()); waves.push({ kx: k * Math.cos(th), ky: k * Math.sin(th), om: Math.sqrt(9.81 * k), ph: rnd() * 6.283, sx: Math.cos(th) * a, sy: Math.sin(th) * a }); }

  const U = {
    size: { value: new THREE.Vector2() }, box: { value: new THREE.Vector4() }, margin: { value: 170 }, m: { value: 1 },
    A: { value: maps.planet }, B: { value: maps.planet }, gA: { value: 0 }, gB: { value: 0 }, fA: { value: 0 }, fB: { value: 0 },
    wk: { value: waves.map((w) => new THREE.Vector4(w.kx, w.ky, 0, 0)) }, ws: { value: waves.map((w) => new THREE.Vector2(w.sx, w.sy)) }, calm: { value: new THREE.Vector2() },
    drops: { value: Array.from({ length: 7 }, () => new THREE.Vector4()) }, swell: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) },
    ring: { value: new THREE.Vector4() }, ringA: { value: 0 }, sway: { value: new THREE.Vector4() }, thump: { value: 0 },
    lampA: { value: new THREE.Vector3() }, lampB: { value: new THREE.Vector3() }, fine: { value: 0 }, apart: { value: 1 }, glass: { value: 0 }, gl1: { value: new THREE.Vector4() }, gl2: { value: new THREE.Vector4() }, gw: { value: new THREE.Vector4() }, tv: { value: new THREE.Vector3() }, t: { value: 0 },
  };
  const lightMat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation,
    vertexShader: `precision highp float; precision highp sampler2D;
      in vec3 position; in vec4 at;                       // position.xy: 0..1 inside the picture, -1..0 and 1..2 outside; at.xy: which node of the picture (outside: the nearest); at.zw: the same net spread evenly
      uniform vec2 size, calm; uniform vec4 box, sway, wk[${LONG + FINE}], drops[7], swell[4], gl1, gl2, gw; uniform vec2 ws[${LONG + FINE}]; uniform float apart, margin, m, gA, gB, fA, fB, glass, thump, t, fine; uniform sampler2D A, B;
      out vec2 vO; out vec3 vC;
      float side(float s, float a, float b, float full) { return s < 0. ? a + s * (a + margin) : s > 1. ? b + (s - 1.) * (full - b + margin) : mix(a, b, s); }
      vec2 pull(sampler2D M, float f) { ivec2 i = ivec2(at); if (f > .5) i.y = ${H - 1} - i.y; vec2 d = texelFetch(M, i, 0).xy; if (f > .5) d.y = -d.y; return d; }
      vec2 disc(vec2 q) { q = q * 2. - 1.; return q * sqrt(1. - .5 * q.yx * q.yx); }
      void main() {
        vec2 o = vec2(side(position.x, box.x, box.x + box.z, size.x), side(position.y, box.y, box.y + box.w, size.y)); o = mix(at.zw * (size + 2. * margin) - margin, o, fine); vec2 p = o, w = o / m, s = vec2(0.); vC = vec3(0.);
        if (gA + gB > 0.) { p += (gA * pull(A, fA) + gB * pull(B, fB)) * box.z; }
        for (int i = 0; i < ${LONG}; i++) s += ws[i] * sin(dot(w, wk[i].xy) + wk[i].z) * calm.x;
        for (int i = ${LONG}; i < ${LONG + FINE}; i++) s += ws[i] * sin(dot(w, wk[i].xy) + wk[i].z) * calm.y;
        for (int i = 0; i < 7; i++) { if (drops[i].w <= 0.) continue; vec2 d = w - drops[i].xy; float r = length(d) + 1e-4, x = (r - drops[i].z) / .17; s += d / r * drops[i].w * -x * exp(-x * x) * smoothstep(0., .25, r); }
        for (int i = 0; i < 4; i++) { vec2 n = vec2(cos(swell[i].x), sin(swell[i].x)); float x = (dot(w - size / m * .5, n) - swell[i].y) / swell[i].z; s += n * swell[i].w * -x * exp(-x * x); }
        p += s * m; p.y += thump * m;
        if (glass > 0.) {                                 // the whole pool goes into two glasses: the left half into hers, the right half into his
          bool his = o.x > size.x * .5; vec4 g = his ? gl2 : gl1; float tr = his ? gw.y : gw.x, n = his ? gw.w : gw.z;
          vec2 q = vec2((o.x + margin) / (size.x * .5 + margin), (o.y + margin) / (size.y + 2. * margin)); if (his) q.x = (size.x + margin - o.x) / (size.x * .5 + margin);
          vec2 c = disc(clamp(q, 0., 1.)); if (his) c.x = -c.x; float r = length(c), a = atan(c.y, c.x);
          vec2 z = c * 1.25 + (his ? vec2(1.7, .8) * apart : vec2(0.)), sl = vec2(0.); for (int i = 4; i < 17; i++) sl += ws[i] * sin(dot(z, wk[i].xy) + wk[i].z * 1.7);
          float bend = r * (1.12 - .34 * r * r) + tr * .035 * sin(r * n * 3. - t * 11.) * r;
          vec2 land = g.xy + g.z * (c / max(r, 1e-4) * bend + sl * (.030 + .020 * tr) + vec2(.10 * r * r * cos(2. * a + .6), .07 * r * r * sin(2. * a)));
          vC = vec3(c * g.z, his ? 1. : 0.); float e = clamp(glass * 1.5 - .5 * (1. - r), 0., 1.); e = e * e * (3. - 2. * e); p = mix(p, land, e);
        }
        vec2 c = size * .5; p -= c; p = vec2(p.x * sway.w - p.y * sway.z, p.x * sway.z + p.y * sway.w) + c + sway.xy;
        vO = o; gl_Position = vec4(p.x / size.x * 2. - 1., 1. - p.y / size.y * 2., 0., 1.);
      }`,
    fragmentShader: `precision highp float; in vec2 vO; in vec3 vC; out vec4 c; uniform vec2 size; uniform float glass, ringA; uniform vec3 lampA, lampB, tv; uniform vec4 ring, gl1, gl2; uniform vec2 px;
      void main() {
        vec2 a = dFdx(vO), b = dFdy(vO); float I = min(abs(a.x * b.y - a.y * b.x) / (px.x * px.y), 14.), g = smoothstep(0., 1., glass);
        vec2 q = vO / size; float l1 = exp(-3.2 * dot(q - vec2(.10, .95), q - vec2(.10, .95))), l2 = exp(-3.2 * dot(q - vec2(.92, .12), q - vec2(.92, .12)));
        vec3 L = vec3(.012, .125, .215) * (.42 + .5 * l1 + .5 * l2); l1 *= l1; l2 *= l2; L = L * (1. - 1.6 * (lampA.r * l1 + lampB.r * l2)) + lampA * l1 + lampB * l2;
        vec2 d = vO - ring.xy; float r = length(d), w = fwidth(r) * .5 + 3., tube = smoothstep(ring.w - w, ring.w + w, r) * (1. - smoothstep(ring.z - w, ring.z + w, r));
        if (tube > 0.) {                                  // vinyl: lets its own colour through, the seams nothing
          float s = fract((atan(d.y, d.x) + ringA) / 6.2831853 * 5.), e = abs(s - .5), h = (r - ring.w) / (ring.z - ring.w); vec3 v = e < .25 ? vec3(1.45, .30, .10) : vec3(.80, .82, .70); v *= .40 + .45 * pow(max(4. * h * (1. - h), 0.), .6) ; v *= .45 + .55 * smoothstep(0., .02, abs(e - .25)); L = mix(L, mix(L, vec3(dot(L, vec3(.6, .6, .5))), .75) * v * 1.25, tube);
        }
        vec3 o = I * L; if (glass > 0. && vC.z > .001 && vC.z < .999 && (I < .4 || glass > .5)) discard;        // nothing between the two glasses
        if (glass > .02) o *= mix(1., smoothstep(0., .0005 + .16 * smoothstep(.03, .38, glass), abs(q.x - .5)), smoothstep(.02, .10, glass));
        if (glass > 0.) { vec2 x = dFdx(vC.xy), y = dFdy(vC.xy); float R = gl1.z, q = length(vC.xy) / R, J = min(abs(x.x * y.y - x.y * y.x) / (px.x * px.y), 9.) * (1. - smoothstep(.66, 1., q)) * (.75 + .5 * q * q); o = mix(o, J * tv * mix(vec3(1.12, .96, .80), vec3(.84, .98, 1.16), vC.z) * .30, g); }
        c = vec4(o, 1.);
      }` });
  U.px = { value: new THREE.Vector2() };
  const lights = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), geo = new THREE.BufferGeometry();
  { // the net: fine inside the picture, coarse around it. 186,000 triangles
    const line = (n, side) => { const o = []; for (let i = side; i > 0; i--) o.push([-((i / side) ** 1.35), 0]); for (let i = 0; i < n; i++) o.push([(i + .5) / n, i]); for (let i = 1; i <= side; i++) o.push([1 + (i / side) ** 1.35, n - 1]); return o; };
    const X = line(W, 34), Y = line(H, 21), n = X.length, pos = new Float32Array(n * Y.length * 3), at = new Float32Array(n * Y.length * 4), idx = new Uint32Array((n - 1) * (Y.length - 1) * 6); let k = 0;
    Y.forEach(([y, j], r) => X.forEach(([x, i], c) => { const v = r * n + c; pos[v * 3] = x; pos[v * 3 + 1] = y; at[v * 4] = i; at[v * 4 + 1] = j; at[v * 4 + 2] = c / (n - 1); at[v * 4 + 3] = r / (Y.length - 1); if (c && r) { const a = v - n - 1, b = v - n, d = v - 1; if ((r + c) & 1) idx.set([a, b, d, b, v, d], k); else idx.set([a, b, v, a, v, d], k); k += 6; } }));
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('at', new THREE.BufferAttribute(at, 4)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
  }
  const net = new THREE.Mesh(geo, lightMat); net.frustumCulled = false; lights.add(net);
  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, samples: 4, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });

  // ---- the ceiling under that light -----------------------------------------------------------------------------------------
  const V = { L: { value: target.texture }, pool: { value: pool }, bed: { value: bed }, was: { value: before.texture }, size: U.size, tp: { value: new THREE.Vector4() }, tb: { value: new THREE.Vector4() }, turn: { value: 0 }, sway: U.sway, room: { value: 0 }, relief: { value: 0 }, gather: { value: 0 }, box: U.box, dim: { value: new THREE.Vector3() }, tv: U.tv, tvs: { value: 0 }, enter: { value: 1 }, gain: { value: 1 }, step: { value: new THREE.Vector2() } };
  const look = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: V, depthTest: false, depthWrite: false,
    vertexShader: `precision highp float; in vec3 position; out vec2 v; void main() { v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: `precision highp float; in vec2 v; out vec4 c; uniform sampler2D L, pool, bed, was; uniform vec2 size, step; uniform vec4 tp, tb, sway; uniform vec4 box; uniform float gather, relief, turn, room, tvs, enter, gain; uniform vec3 dim, tv;
      vec3 cover(sampler2D M, vec4 f, vec2 p) { vec2 q = (p - f.xy) / f.zw; if (turn > .5) q = vec2(q.y, 1. - q.x); return texture(M, vec2(q.x, 1. - q.y)).rgb; }
      void main() {
        vec2 p = vec2(v.x, 1. - v.y) * size, m = size * .5, e = p - m - sway.xy; e = vec2(e.x * sway.w + e.y * sway.z, -e.x * sway.z + e.y * sway.w) + m;       // you float: the ceiling turns a little
        vec3 C = vec3(0.); if (room < 1.) { vec3 q = cover(pool, tp, e); q *= pow(max(q.g, .02) / .60, relief); vec2 h = (p - box.xy) / box.zw * 2. - 1.; q = mix(q, vec3(.60, .585, .54), gather * (1. - smoothstep(.35, 1., dot(h, h)))); C += q * (1. - room); } if (room > 0.) C += cover(bed, tb, e) * room;
        vec3 a = texture(L, v).rgb, r = texture(L, v + step * vec2(1.1, .5)).rgb, b = texture(L, v - step * vec2(1.1, .5)).rgb, d = texture(L, v + step * vec2(-.6, 1.)).rgb;
        vec3 l = vec3(mix(a.r, r.r, .6) + d.r * .3, (a.g + d.g * .3 + (r.g + b.g) * .15), mix(a.b, b.b, .6) + d.b * .3) / 1.3;                                   // red and blue do not land quite in the same place
        vec2 u = v - .5; float y = max(l.g, l.r); l *= pow(y / .30 + .02, .62) * gain;
        vec3 night = dim * (1. - .5 * dot(u, u)), set = tv * tvs * (.075 + .42 * exp(-1.7 * dot((p - m * vec2(1., 2.15)) / size.y, (p - m * vec2(1., 2.15)) / size.y)));
        vec3 o = C * (mix(night, set, room) + l); o = 1. - exp(-1.9 * o); o = mix(vec3(dot(o, vec3(.2, .7, .1))), o, 1.1);
        if (enter < 1.) {                                 // whatever was there goes out in rows, like the lamps of a hall at closing time
          vec2 n = vec2(max(3., floor(7. * size.x / size.y + .5)), 7.), y = vec2(v.x, 1. - v.y) * n - .5, i = floor(y), f = y - i; vec3 k = vec3(0.); float all = 0.;
          for (int a = -1; a <= 2; a++) for (int b = -1; b <= 2; b++) { vec2 h = i + vec2(a, b), d = (vec2(a, b) - f) * vec2(.9, 1.15); h = clamp(h, vec2(0.), n - 1.); float w = exp(-2.6 * dot(d, d)), z = fract(sin(dot(h, vec2(12.9898, 78.233))) * 43758.5453);
            float g = enter - (.03 + .42 * h.y / (n.y - 1.) + .022 * z), on = g < 0. ? 1. : g < .006 ? .15 : g < .012 + .008 * z ? .8 : .5 * exp(-(g - .012) * 30.); all += w; k += w * vec3(on, pow(on, 1.25), pow(on, 1.7)); }
          k /= all;
          vec3 w = texture(was, v).rgb; o = o * (1. - k) + w * k;
        }
        o = max(o, 0.); c = vec4(mix(o * 12.92, 1.055 * pow(o, vec3(1. / 2.4)) - .055, step_(o)), 1.);
      }`.replace('step_(o)', 'vec3(greaterThan(o, vec3(.0031308)))') });
  const page = new THREE.Scene(), quad = new THREE.BufferGeometry(); quad.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const sheet = new THREE.Mesh(quad, look); sheet.frustumCulled = false; page.add(sheet);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.autoClear = false;

  function fit() { const k = Math.min(1, 1440 / size.px); target.setSize(Math.max(2, Math.round(size.px * k)), Math.max(2, Math.round(size.py * k))); V.step.value.set(1 / target.width, 1 / target.height); U.size.value.set(size.w, size.h); U.px.value.set(size.w / target.width, size.h / target.height); }
  fit(); await kit.warm(renderer, lights, cam, target); await kit.warm(renderer, page, cam);

  function cover(tex, out, cy, zoom) { const tall = size.h > size.w, iw = tall ? tex.userData.h : tex.userData.w, ih = tall ? tex.userData.w : tex.userData.h, k = Math.max(size.w / iw, size.h / ih) * zoom, w = iw * k, h = ih * k; V.turn.value = tall ? 1 : 0; out.set((size.w - w) / 2, clamp(cy - h / 2, size.h - h + 14, -14), w, h); }

  return {
    draw(f) {
      const t = f.t, S = f.safe, tall = size.h > size.w;
      // where the pictures of light lie
      const bw = Math.min(S.h * 16 / 9 * .97, S.w * (tall ? 1.42 : 1.12)), bh = bw * H / W, cx = S.x + S.w / 2, cy = S.y + S.h * (tall ? .47 : .5), m = bw / METRES; U.box.value.set(cx - bw / 2, cy - bh / 2, bw, bh); U.m.value = m; U.margin.value = .55 * m; U.t.value = t;
      // the light gathers
      let g = [], still = 0;
      for (const [a, b, c, d, name, flip, most] of GATHER) if (t > a && t < d && maps[name]) { const x = t < b ? .22 * ease((t - a) / (b - a)) + .78 * ease((t - mix(a, b, .5)) / (b - a) / .5) : t < c ? 1 : 1 - ease((t - c) / (d - c)); g.push([maps[name], flip, x * most * (1 + .012 * Math.sin(t * 34) * (t > b && t < c ? 1 : 0) * (flip ? 0 : 1)), x * most]); still = Math.max(still, x * most); } U.fine.value = ease(still * 6);
      const [ga, gb] = [g.at(-1), g.at(-2)]; U.gA.value = ga?.[2] ?? 0; U.gB.value = gb?.[2] ?? 0; if (ga) { U.A.value = ga[0]; U.fA.value = ga[1]; } if (gb) { U.B.value = gb[0]; U.fB.value = gb[1]; }
      // waves. At the very end the water comes to rest
      const rest = 1 - ease((t - 163) / 17), brush = clamp(sum(P['brushes/tap'], t, (a) => Math.exp(-a / .16) * Math.min(1, a / .02), 1.2) + .55 * sum(P['brushes/swirl'], t, (a, n) => (a < n[1] ? Math.sin(Math.PI * clamp(a / n[1])) : 0), 3), 0, 1.4);
      U.calm.value.set(mix(.021, .0042, still ** 2.6) * (.06 + .94 * rest), .0052 * brush * mix(1, .4, still));
      for (let i = 0; i < waves.length; i++) U.wk.value[i].z = waves[i].ph - waves[i].om * t * .55;
      // vibraphone: a drop falls where the note is, high notes up, and its ring of light runs out
      for (let i = 0, k = N.count('vibes', t) - 1; i < 7; i++) { const n = P.vibes[k - i], q = U.drops.value[i]; if (!n || t - n[0] > 5) { q.w = 0; continue; } const a = t - n[0], beat = N.beat(n[0]); q.set(cx / m + (((beat % 8) / 7 - .5) * .78) * METRES * (tall ? .6 : 1.1), cy / m - ((n[2] - 69) / 14) * 1.25, .62 * a + .02, n[3] * .20 * Math.min(1, a / .05) * Math.exp(-a / 1.5)); }
      // bass: a slow swell goes across, and the foot lifts the whole light a little
      for (let i = 0, k = N.count('bass', t) - 1; i < 4; i++) { const n = P.bass[k - i], q = U.swell.value[i]; if (!n || t - n[0] > 6) { q.set(0, 0, 1, 0); continue; } const a = t - n[0], half = size.w / m * .5; q.set(((k - i) % 2 ? Math.PI : 0) + ((n[2] % 12) - 6) * .06, -half - .5 + a * 1.9, .95, n[3] * Math.min(1, .35 + n[1] * .3) * .30 * Math.min(1, a / .3)); }
      U.thump.value = -.018 * sum(P.foot, t, (a) => Math.sin(Math.min(1, a / .5) * Math.PI) * Math.exp(-a / .3), 1);
      // the ring
      const [rx, ry] = ringAt(t), R = .092 * Math.min(bw, S.h * 1.5); U.ring.value.set(tall ? S.x + S.w * ry : S.x + S.w * rx, tall ? S.y + S.h * (rx * 1.02) : S.y + S.h * ry, R, R * .50); U.ringA.value = push(t) * .16 + t * .03;
      // lamps under water, warm with every chord of the Rhodes
      const hum = .94 + .12 * N.level('light', t), warm = [0, 0]; for (const c of chords) { const a = t - c[0]; if (a < 0) break; if (a < 9) warm[c[4]] += c[3] * Math.min(1, a / .06) * Math.exp(-a / 2.1); }
      [U.lampA.value, U.lampB.value].forEach((q, i) => { const w = clamp(warm[i], 0, 1); q.set(mix(0, .34, w), mix(.035, .17, w), mix(.075, .035, w)).multiplyScalar(hum); });
      // upstairs: television and two glasses
      const up = t < 108 ? (t - UP[0]) / (UP[1] - UP[0]) : 1 - (t - DOWN[0]) / (DOWN[1] - DOWN[0]), room = t < 108 ? ease((t - 91.8) / 1.5) : 1 - ease((t - 124.3) / 1.9); U.glass.value = ease(up); V.room.value = room;
      const cut = Math.floor(t * .62 + .4 * Math.sin(t * .9)), rr = kit.random(cut * 77 + 5), warmth = rr(), tl = N.level('television', t), flick = .72 + .5 * tl + .06 * Math.sin(t * 47) * rr(); U.tv.value.set(mix(.34, .95, warmth * warmth), mix(.52, .72, rr()), mix(1.05, .62, warmth * warmth)).multiplyScalar(flick * mix(.75, 1.1, rr()));
      V.tvs.value = 1; const sing = (p) => sum(P[p], t, (a, n) => (a < n[1] + .25 ? Math.min(1, a / .12) * (1 - ease((a - n[1]) / .25)) : 0), 12), d = gap(t), one = ease((t - 112) / 1.8) * (1 - ease((t - 120.5) / 2)), rad = Math.min(S.h * .30, S.w * .26) * (1 + .22 * one), far = Math.min(S.w * .30, S.h * .62) * d;
      U.apart.value = 1 - one; const drift = Math.sin(t * .31) * .02 * S.h; U.gl1.value.set(cx - (tall ? far * .45 : far), cy + (tall ? -far * 1.05 : -.05 * S.h * d) + drift, rad, 0); U.gl2.value.set(cx + (tall ? far * .45 : far), cy + (tall ? far * 1.5 : .06 * S.h * d) - drift * d, rad, 0);
      const her = N.last('her_upstairs', t), him = N.last('him_upstairs', t); const v1 = sing('her_upstairs'), v2 = sing('him_upstairs'), n1 = her ? 3 + (her.pitch - 56) / 2.4 : 5, n2 = him ? 3 + (him.pitch - 44) / 3 : 4; U.gw.value.set(v1, mix(v2, v1, one), n1, mix(n2, n1, one));
      // you float
      const sw = sum(P.bass, t, (a, n) => (a / 1.3) * Math.exp(1 - a / 1.3), 9), turn = (.010 * Math.sin(t * .17) + .006 * Math.sin(t * .29 + 1)) * mix(1, .25, room); U.sway.value.set((5 * Math.sin(t * .23) + f.pointer[0] * 7) * size.w / 2400, (4 * Math.sin(t * .31 + 2) + sw * 3 + f.pointer[1] * 5) * size.w / 2400, Math.sin(turn), Math.cos(turn));
      cover(pool, V.tp.value, cy, 1.045); cover(bed, V.tb.value, cy, 1.045);
      V.gather.value = .8 * ease(still * 1.4 - .3); V.relief.value = .45 + 1.0 * (1 - rest); V.enter.value = f.enter; const wake = f.enter < 1 ? .10 + .90 * ease((f.enter - .18) / .62) : 1; V.gain.value = 1.0 * wake * mix(1, .9, room); V.dim.value.set(.006, .016, .030).multiplyScalar(wake);
      renderer.setRenderTarget(target); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(lights, cam); renderer.setRenderTarget(null); renderer.render(page, cam);
    },
    size() { fit(); },
    end() { geo.dispose(); quad.dispose(); lightMat.dispose(); look.dispose(); target.dispose(); for (const t of Object.values(maps)) t.dispose(); },
  };
}
