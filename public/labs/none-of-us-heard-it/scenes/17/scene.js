// Something Borrowed. A wedding photograph: fourteen people, two empty chairs. Every bar of the song has fourteen steps of tune and two of silence;
// one person moves on every step, and in the silence the flash goes off. README.md says how it hangs together.
import { word, scratch } from './letters.js';
import { makeBrass } from './brass.js';
export const arrives = 'own';

const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u, out3 = (u) => 1 - (1 - cl(u)) ** 3;
const PXM = 289;                                                                      // sheets: pixels per metre
const PEOPLE = 'gran clar blue sheep tuba drum tpt dandy mech kid bald leo stereo ring'.split(' ');      // seat 0..6 from the left edge to the chairs, 7..13 from the right edge to the chairs
const FOV = 26, TAN = Math.tan(FOV * Math.PI / 360);
const PHOTO = `vec3 photo(vec3 c, float t){ float g = dot(c, vec3(.30,.59,.11)); return mix(vec3(g), c, t * .86); }`;

// which sheet of cut-outs is needed from when to when (media.json says the same); the prints on the line need the old ones a little longer
const NEED = { set: [0, 121], stiff: [0, 45.2], jump: [0, 45.2], quarrel: [3, 45.2], 'fly-a': [38, 77.4], 'fly-b': [38, 77.4], things: [38, 121], smile: [68, 121], joy: [76, 121], back: [111.5, 119] };
export default async function scene({ root, kit, size, safe, signal }) {
  const N = await kit.notes(), { THREE: T, renderer: R } = await kit.three(), c2 = kit.canvas('2d'), rnd = kit.random(17); R.autoClear = false;
  // ------------------------------------------------------------------ the song's clock
  const S0 = Object.fromEntries(N.sections.map(([t, n]) => [n, t])), BARS = [...N.bars, N.length], IMP = S0.float, LOVE = S0.love, VOW = S0.vow, WIND = S0.wind, D2 = S0.d2, SWAP = S0.swap, ALL = S0.all, OUT = S0.out, FIGHT = S0.fight, BELL = S0.bell, D1 = S0.d1;
  const barAt = (t) => { let i = 0; while (i < BARS.length - 2 && BARS[i + 1] <= t + 1e-4) i++; return i; }, stepLen = (b) => (BARS[b + 1] - BARS[b]) / 16;
  const inBar = (t) => { const b = barAt(t); return { b, s: Math.min(16, (t - BARS[b]) / stepLen(b)) }; };
  const HOLES = []; N.bars.forEach((b, i) => { const n = N.section(b + .01), e = stepLen(i); if (n === 'd1' || ((n === 'd2' || n === 'swap' || n === 'all') && i < N.bars.length - 6)) HOLES.push({ t: b + 14 * e, to: b + 16 * e, late: n !== 'd1' }); });
  HOLES.push({ t: N.parts.ding.find((n) => n[0] > 70)[0] - 2 * stepLen(barAt(76)), to: D2, late: true, first: true }); HOLES.sort((a, b) => a.t - b.t); const LASTD = N.parts.ding.slice(-2).map((n) => n[0]); HOLES.push({ t: LASTD[1], to: 999, late: true, last: true });
  const holeAt = (t) => { for (let i = 0; i < HOLES.length; i++) if (t >= HOLES[i].t && t < HOLES[i].to) return i; return -1; }, holesBy = (t) => { let n = 0; while (n < HOLES.length && HOLES[n].t <= t) n++; return n; };
  const sit = (t) => { const h = holeAt(t); return h < 0 ? t : HOLES[h].t; };                      // in the silence everybody stands still

  // ------------------------------------------------------------------ pictures
  const names = Object.keys(NEED), sheets = {};
  for (const n of names) { const J = await kit.json(`media/${n}.json`); sheets[n] = { J, map: await kit.texture(`${n}.webp`), n }; }
  const [land, hills, road, openA, openB] = await Promise.all(['land.webp', 'cloth-hills.webp', 'cloth-road.webp', 'open-a.webp', 'open-b.webp'].map((f) => kit.texture(f)));
  const find = (key) => { for (const s of Object.values(sheets)) if (s.J.pieces[key]) return s; return null; };
  const HAS = Object.fromEntries(names.flatMap((n) => Object.keys(sheets[n].J.pieces).map((k) => [k, sheets[n]])));

  const world = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, .08, 80), flat = new T.PlaneGeometry(1, 1);
  const cardV = `uniform vec4 uRect; uniform float uFlip; varying vec2 vUv; varying float vD; void main(){ vec2 u = uv; if (uFlip > .5) u.x = 1. - u.x; vUv = uRect.xy + u * uRect.zw; vec4 p = modelViewMatrix * vec4(position, 1.); vD = -p.z; gl_Position = projectionMatrix * p; }`;
  const cardF = `uniform sampler2D map; uniform float uTint, uLight, uDark, uAlpha, uOut; varying vec2 vUv; varying float vD; ${PHOTO}
    void main(){ vec4 q = texture2D(map, vUv); if (q.a < .01) discard; vec3 c = pow(max(q.rgb, vec3(0.)), vec3(.4545)); c = photo(c, uTint) * uLight; float a = q.a * uAlpha * smoothstep(.25, .8, vD); if (uDark > .5) c = vec3(0.); gl_FragColor = vec4(c, a); }`;
  // jumping people lie on their sheets a little smaller, small things a little larger than life
  const SCL = Object.fromEntries(Object.keys(HAS).map((k) => [k, /-(jump|joy)$/.test(k) ? .85 : /-(back|quarrel)$/.test(k) ? .9 : HAS[k].n === 'things' ? 1.25 : 1]));
  const card = (order = 0) => { const m = new T.Mesh(flat, new T.ShaderMaterial({ uniforms: { map: { value: null }, uRect: { value: new T.Vector4(0, 0, 1, 1) }, uFlip: { value: 0 }, uTint: { value: 0 }, uLight: { value: 1 }, uDark: { value: 0 }, uAlpha: { value: 1 } }, vertexShader: cardV, fragmentShader: cardF, transparent: true, depthWrite: false, side: T.DoubleSide })); m.renderOrder = order; m.material.uniforms.map.value = sheets.stiff.map; world.add(m); return m; };
  // puts a thing on a card: x, z and the height of its foot (or of its middle, mid = true), a turn, a size
  const put = (m, key, x, y, z, { r = 0, k = 1, tint = 0, light = 1, alpha = 1, flip = 0, mid = false, dark = 0, sx = 1 } = {}) => {
    const s = HAS[key]; m.visible = !!s && alpha > .003; if (!m.visible) return null; const q = s.J.pieces[key], [W, H] = s.J.size, u = m.material.uniforms, w = q[2] / PXM * k / SCL[key], h = q[3] / PXM * k / SCL[key];
    u.map.value = s.map; u.uRect.value.set(q[0] / W, 1 - (q[1] + q[3]) / H, q[2] / W, q[3] / H); u.uFlip.value = flip; u.uTint.value = tint; u.uLight.value = light; u.uAlpha.value = alpha; u.uDark.value = dark;
    m.scale.set(w * sx, h, 1); m.rotation.set(0, 0, r); m.position.set(x, mid ? y : y + h / 2, z); return { w, h };
  };

  // ------------------------------------------------------------------ the yard: far picture, painted cloth, benches
  const back = new T.Mesh(flat, new T.ShaderMaterial({ depthWrite: false, uniforms: { map: { value: land }, uTint: { value: 0 }, uLight: { value: 1 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform sampler2D map; uniform float uTint, uLight; varying vec2 vUv; ${PHOTO} void main(){ vec3 c = pow(texture2D(map, vUv).rgb, vec3(.4545)); float l = dot(c, vec3(.3, .59, .11)), sky = smoothstep(.62, .80, l) * smoothstep(.50, .60, vUv.y); c = mix(c, c * mix(vec3(1.02, .88, .66), vec3(.56, .74, .80), smoothstep(.56, .86, vUv.y)), sky); gl_FragColor = vec4(photo(c, uTint) * uLight, 1.); }` })); back.renderOrder = -100; world.add(back);
  const CW = 8.0, CH = 3.2, cloth = new T.Mesh(new T.PlaneGeometry(CW, CH, 48, 22), new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false,
    uniforms: { uA: { value: hills }, uB: { value: road }, uSeam: { value: 1 }, uTint: { value: 0 }, uLight: { value: 1 }, uTorn: { value: 0 }, uLamp: { value: 0 }, uLampR: { value: .1 }, uLampX: { value: .4 }, uBil: { value: 0 }, uT: { value: 0 }, uDrop: { value: 0 }, uTug: { value: 0 } },
    vertexShader: `uniform float uBil, uT, uDrop, uTorn, uTug; varying vec2 vUv; varying float vZ; void main(){ vUv = uv; vec3 p = position; float hang = 1. - uv.y; float w = sin(uv.x * 3.1416);
      float z = uBil * hang * (.35 + .65 * w) * (1. + .3 * sin(uv.x * 9. + uT * 1.7)) + .05 * sin(uv.x * 13. + uT * .9) * hang + .035 * sin(uv.x * 31. - uT * .6 + uv.y * 5.) * hang; vec2 q = (uv - vec2(.5, .36)) * vec2(${CW.toFixed(1)}, ${CH.toFixed(1)}); float d = length(q / vec2(1.25, 1.2));
      z += uTorn * .55 * exp(-pow(max(0., d - .9) / .35, 2.)) ; p.x += uTorn * sign(q.x) * .12 * exp(-abs(d - 1.) * 3.); p.y -= .05 * sin(uv.x * 3.1416) * uv.y; p.y = mix(p.y, -${(CH / 2).toFixed(2)} + p.y * .04, uDrop); z += uDrop * (.5 * sin(uv.x * 17. + uv.y * 9.) + .4) * uDrop; p.x += uTug * uv.y * .2; p.z += z; vZ = z; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform sampler2D uA, uB; uniform float uSeam, uTint, uLight, uTorn, uLamp, uLampR, uLampX, uBil, uDrop; varying vec2 vUv; varying float vZ; ${PHOTO}
      float h1(float x){ return fract(sin(x * 91.7) * 4375.5); } float nz(float x){ float i = floor(x), f = fract(x); return mix(h1(i), h1(i + 1.), f * f * (3. - 2. * f)); } float lz(float x){ float i = floor(x); return mix(h1(i), h1(i + 1.), x - i); }
      void main(){ vec2 q = (vUv - vec2(.5, .36)) * vec2(${CW.toFixed(1)}, ${CH.toFixed(1)}); float an = atan(q.y, q.x) * 3., jag = .62 * lz(an * 1.5 + 7.) + .22 * lz(an * 3.7) + .03 * nz(an * 31.); vec2 e = q / vec2(1.30, 1.18); float d = (q.y < 0. ? max(abs(e.x) * (1. + .10 * nz(q.y * 9.) + .08 * nz(q.y * 33.) + (q.x < 0. ? .1 : 0.)), 0.) : length(e)) + jag * .55;
        float edge = d - uTorn * 1.12; if (uTorn > .01 && edge < 0.) discard;
        float sx = vUv.x - uSeam - .004 * sin(vUv.y * 41.), m = step(0., sx); vec3 c = pow(m > .5 ? texture2D(uB, vUv).rgb : texture2D(uA, vUv).rgb, vec3(.4545)); float slope = .5 + .5 * sin(vUv.x * 38. + sin(vUv.y * 7.) * 1.4); c *= .88 + .10 * slope - .05 * sin(vUv.x * 13. + 1.) - .10 * clamp(vZ, 0., 1.); c *= .80 + .50 * exp(-dot(q * vec2(.36, .55), q * vec2(.36, .55)));
        if (uSeam > .01 && uSeam < .99) c *= 1. - .55 * exp(-sx * sx * 90000.) * (.6 + .4 * sin(vUv.y * 420.));
        c = photo(c, uTint); vec2 l = vec2(abs(q.x) - uLampX, q.y + .52); float g = exp(-dot(l, l) / (uLampR * uLampR)) + .35 * exp(-dot(l, l) / (uLampR * uLampR * 7.)); c += uLamp * g * mix(vec3(1.), vec3(1., .93, .72), uTint);
        if (uTorn > .01) { float fl = .34 * max(0., lz(an * 1.5 + 6.6) - .30) * step(0., q.y + .3), in1 = smoothstep(fl + .004, fl - .004, edge) * step(.012, fl); c *= 1. - .5 * exp(-max(0., edge - fl) * 26.) * step(.012, fl);      // the rag turned over: the unpainted back of the cloth
          vec3 bk = photo(vec3(.70, .64, .53), uTint) * (.62 + .5 * edge / max(fl, .01)) * (.94 + .06 * sin(vUv.x * 900.) * sin(vUv.y * 500.)); c = mix(c, bk, in1); c = mix(vec3(.86, .84, .78), c, smoothstep(.0, .012, edge)); } float a = smoothstep(0., .004, vUv.x) * smoothstep(0., .004, 1. - vUv.x); gl_FragColor = vec4(c * uLight, a * (1. - uDrop * .0)); }` }));
  cloth.position.set(0, .1 + CH / 2, -1.9); cloth.renderOrder = -50; world.add(cloth);
  const wood = (w, h, x, y, z, g) => { const m = new T.Mesh(flat, new T.ShaderMaterial({ uniforms: { g: { value: g } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'uniform float g; varying vec2 vUv; void main(){ float n = .5 + .5 * sin(vUv.y * 60. + sin(vUv.x * 9.) * 2.); gl_FragColor = vec4(vec3(g * (.8 + .25 * n) * (.7 + .5 * vUv.y)), 1.); }' })); m.scale.set(w, h, 1); m.position.set(x, y + h / 2, z); m.renderOrder = -20; world.add(m); return m; };
  const poles = [wood(.09, 3.5, -4.08, 0, -1.88, .26), wood(.1, 3.45, 4.1, 0, -1.88, .24)]; poles[0].rotation.z = .035; poles[1].rotation.z = -.05;
  const benches = [wood(2.7, .34, -2.3, 0, -.72, .2), wood(2.7, .34, 2.3, 0, -.72, .19)];                    // a plank on four legs
  for (const b of benches) { b.material.transparent = true; b.material.depthWrite = false; b.material.fragmentShader = 'uniform float g; varying vec2 vUv; float h1(float x){ return fract(sin(x * 91.7) * 4375.5); } void main(){ float x = vUv.x * 2.7, y = vUv.y * .34; float leg = 1. - step(.035, abs(mod(x + .32, .68) - .34)); float top = smoothstep(.255, .265, y), a = max(top, leg * .96); float n = .5 + .5 * sin(y * 330. + 3. * sin(x * 5.) + 2. * sin(x * 1.7)); float c = top > .5 ? g * (1.5 + .35 * n + .5 * smoothstep(.31, .34, y)) : g * (.75 + .2 * n) * (.55 + y * 2.); float shade = (1. - top) * (1. - leg) * .55 * smoothstep(.0, .25, y); gl_FragColor = vec4(vec3(c * a), max(a, shade)); if (a < .5) gl_FragColor = vec4(0., 0., 0., shade); }'; }

  // ------------------------------------------------------------------ the rice and the petals of the wedding: thrown at the blow, they hang in the air; every note of the slow band makes a few of them glint
  const RICE = 620, rice = (() => {
    const g = new T.BufferGeometry(), at = new Float32Array(RICE * 3), sd = new Float32Array(RICE * 4); let q = 7; const rn = () => (q = (q * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < RICE; i++) { const a = rn() * 6.283, d = .25 + 4.4 * Math.sqrt(rn()); at.set([Math.cos(a) * d, 1.55 + Math.sin(a) * d * .42, -1.2 + 5.0 * rn()], i * 3); sd.set([rn(), rn(), i % 12, rn()], i * 4); }
    g.setAttribute('position', new T.BufferAttribute(at, 3)); g.setAttribute('sd', new T.BufferAttribute(sd, 4));
    const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uF: { value: 0 }, uQ: { value: 0 }, uWind: { value: 0 }, uDye: { value: 0 }, uH: { value: 1000 }, uGl: { value: new Float32Array(12) }, uPush: { value: 0 }, uToss: { value: -1 } },
      vertexShader: `attribute vec4 sd; uniform float uF, uQ, uWind, uDye, uH, uPush, uToss, uGl[12]; varying vec4 vS; varying float vA, vL, vT; void main(){ vec3 p = mix(vec3(0., .9, -1.4), position, uF); p += vec3(sin(uQ * (.12 + .2 * sd.x) + sd.y * 6.3), sin(uQ * (.16 + .2 * sd.y) + sd.x * 6.3), 0.) * .10; p.x += uPush * .06 * exp(-p.y * p.y * .1);
        float w = clamp(uWind * 1.35 - sd.w * .35, 0., 1.), k = w * w; float an = k * (5. + 4. * sd.x); p.xz = mix(p.xz, mat2(cos(an), sin(an), -sin(an), cos(an)) * p.xz * (1. + .3 * sd.y * sin(w * 3.14)), step(.0001, w)); p.y = mix(p.y + .5 * sin(w * 3.14) * sd.y, .01, k * k);
        float gone = 1.; if (uToss >= 0.) { vec4 h = fract(sin(sd.wxyw * vec4(127.1, 311.7, 74.7, 269.5) + sd.yzxz * 1.37) * 4375.5); float s = sd.z < 6. ? -1. : 1., q = max(0., uToss - .45 * h.x), vy = .9 + 3.6 * sqrt(h.y), fall = 1.0 + .7 * h.z, e = (1. - exp(-2.2 * q)) / 2.2; p = vec3(s * (1.0 + 2.5 * sd.y) - s * (.2 + 2.6 * h.w) * (1. - exp(-1.3 * q)) / 1.3, 1.1 + .6 * h.z + (vy + fall) * e - fall * q, .1 + 1.2 * h.x - 1.8 * sd.y * e); p.x += .09 * sin(q * (3. + 4. * h.y) + sd.y * 30.); if (p.y < .015) p.y = .015; gone = step(.001, q) * step(.52, h.w + h.z * .3) * (1. - smoothstep(2.6, 3.6, uToss)); }       // a handful, thrown by both families
        vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; int j = int(sd.z); float gl = 0.; for (int i = 0; i < 12; i++) if (i == j) gl = uGl[i]; vS = sd; vL = gl; vT = smoothstep(sd.y, sd.y + .08, uDye); vA = smoothstep(.55, 1.3, -v.z) * (uToss >= 0. ? gone : (1. - smoothstep(.9, 1., w)) * uF); gl_PointSize = min(uH * .04, projectionMatrix[1][1] * uH * .5 / -v.z * (sd.x > .72 ? .062 : .034) * (uToss >= 0. ? .52 : 1.) * (1. + .5 * gl)); }`,
      fragmentShader: `varying vec4 vS; varying float vA, vL, vT; uniform float uQ; void main(){ float r = vS.w * 6.28 + uQ * (vS.y - .5) * .9; vec2 q = (gl_PointCoord - .5) * 2.; q = mat2(cos(r), sin(r), -sin(r), cos(r)) * q; bool pet = vS.x > .72; float d = pet ? length(q * vec2(1.15, 1.5 + .7 * sin(uQ * .4 + vS.y * 9.)) + vec2(.18 * q.y * q.y, 0.)) : length(q * vec2(1.05, 3.1)); float a = smoothstep(1., .72, d); if (a < .02) discard;
        vec3 dyed = pet ? mix(vec3(.80, .10, .13), vec3(.93, .55, .60), vS.y) : vec3(.96, .91, .78); float l = dot(dyed, vec3(.3, .59, .11)); vec3 c = mix(vec3(pet ? .52 : l), dyed, vT) * (.50 + .28 * vS.y + (pet ? .1 : 0.) * q.y + .9 * vL); gl_FragColor = vec4(c, a * vA); }` })); m.frustumCulled = false; m.renderOrder = 3; world.add(m); return m; })();
  const glints = (t) => { const o = rice.material.uniforms.uGl.value; o.fill(0); if (t < IMP) return; const A = N.parts.band_slow; for (let i = 0; i < A.length; i++) { const age = t - A[i][0]; if (age < 0) break; if (age < 2.2) o[(i * 5) % 12] = Math.max(o[(i * 5) % 12], Math.min(1, age / .03) * Math.exp(-age / .55)); } const H = N.parts.trumpet_hands; for (let i = 0; i < H.length; i++) { const age = t - H[i][0]; if (age < 0) break; if (age < 1.6) o[(i * 7) % 12] = Math.max(o[(i * 7) % 12], .8 * Math.min(1, age / .03) * Math.exp(-age / .4)); } };

  // ------------------------------------------------------------------ cards
  const people = PEOPLE.map(() => ({ m: card(0), sh: card(-40), foot: null }));
  const blobG = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: 1 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'uniform float a; varying vec2 vUv; void main(){ float d = length((vUv - .5) * 2.); gl_FragColor = vec4(0., 0., 0., a * smoothstep(1., .1, d)); }' });
  const blob = () => { const m = new T.Mesh(flat, blobG.clone()); m.rotation.x = -1.18; m.renderOrder = -30; world.add(m); return m; }; for (const p of people) p.foot = blob();
  const chairs = [card(1), card(1)], chairFeet = [blob(), blob()], rug = card(-29), car = card(-45), rear = card(-60);
  const glowM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { a: { value: 1 }, uTint: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'uniform float a, uTint; varying vec2 vUv; void main(){ vec2 p = (vUv - .5) * 2.; float d = length(p), s = exp(-abs(p.y) * 26.) * exp(-abs(p.x) * 2.6); float g = exp(-d * d * 26.) * 1.1 + .32 * exp(-d * 4.6) + .3 * s; gl_FragColor = vec4(mix(vec3(1.), vec3(1., .92, .72), uTint) * g * a * smoothstep(1., .6, d), 1.); }' });
  const lamps = [0, 1].map(() => { const m = new T.Mesh(flat, glowM.clone()); world.add(m); return m; });
  const THINGS = ['hat', 'cake', 'bouquet', 'bread', 'bottle', 'plate', 'shoe', 'glasses', 'hubcap', 'money', 'drumthing', 'veil', 'tubathing', 'money', 'stereothing', 'hat'], things = THINGS.map(() => card(0)), cans = [0, 1, 2, 3].map(() => card(-59));
  const B = makeBrass(T, PHOTO); for (const g of [B.trumpet, B.cow]) { g.rotation.order = 'YXZ'; world.add(g); }

  // ------------------------------------------------------------------ where everybody stands. A wide window: two rows a side; a tall one: four short rows, one behind the other
  let slots = [];
  const layout = () => {
    const tall = size.w < size.h; slots = [];
    for (const side of [-1, 1]) for (let i = 0; i < 7; i++) slots.push(tall ? { x: side * [1.62, 1.95, 1.3, 1.6, .98, 1.25, 1.02][i], z: [-.9, -.3, -.9, .25, -.9, -.3, .25][i], y: [.5, .25, .5, 0, .5, .25, 0][i] * 1 } : { x: side * [3.34, 2.98, 2.6, 2.23, 1.86, 1.49, 1.13][i], z: i % 2 ? -.8 : 0, y: i % 2 ? .34 : 0 });
    benches.forEach((b, i) => { b.visible = !tall; b.position.x = (i ? 1 : -1) * 2.23; });
  };
  layout();
  // who has which place: in four bars of the last part the two families change sides, a pair a bar
  const PERM = [{ t: -9, p: PEOPLE.map((_, i) => i) }]; [[6, 13], [4, 11], [2, 9], [0, 7]].forEach(([a, b], k) => { const p = [...PERM.at(-1).p]; [p[a], p[b]] = [p[b], p[a]]; PERM.push({ t: BARS[barAt(SWAP + .01) + k], p }); });
  const permAt = (t) => { let k = 0; while (k < PERM.length - 1 && PERM[k + 1].t <= t) k++; return k; }, whoAt = (slot, t) => PERM[permAt(t)].p[slot];

  // ------------------------------------------------------------------ who jumps when, written once for the whole song out of the notes
  const jumps = PEOPLE.map(() => []), lit = PEOPLE.map(() => []);
  const T1 = N.parts.trumpet1, ps = T1.map((n) => n[2]), lo = Math.min(...ps), hi = Math.max(...ps), high = (p) => .16 + .42 * cl((p - lo) / (hi - lo)) ** 1.1;
  const jump = (who, t, d, h, pose = 'jump') => jumps[who].push({ t, d, h, pose });
  for (const [t, d, p, v] of T1) { const { b, s } = inBar(t + .02), n = N.section(t + .02), k = Math.round(s);
    if (n === 'fight') { const g = Math.round((t - FIGHT) / stepLen(b)); jump(g % 7, t, cl(d * 1.15, .2, .42), high(p)); }
    else if (k < 14) { const h = high(p) * (t > D2 ? 1.4 : 1), L = cl(d * 1.15, .22, t > D2 ? .36 : .44); jump(whoAt(k, t), t, L, h); if (n === 'all') jump(whoAt((k + 7) % 14, t), t, L, h * .8); } }
  for (const [t, , , v] of N.parts.tapan_switch) { const { b, s } = inBar(t + .02), n = N.section(t + .02), k = Math.round(s); if (n === 'fight' || k > 13) continue; const w = whoAt(k, t); if (!jumps[w].some((j) => Math.abs(j.t - t) < .3)) jump(w, t, .2, .05 + .07 * v, null); }
  const bellMen = [13, 9, 11, 10, 7, 12, 8]; N.parts.bell.forEach(([t, d, p, v]) => { const n = N.section(t + .02), { s } = inBar(t + .02); if (n !== 'bell' && n !== 'fight') return; const k = [0, 3, 6, 8, 10, 12, 14].indexOf(2 * Math.round(s / 2)) >= 0 || Math.round(s) === 3 ? [0, 3, 6, 8, 10, 12, 14].findIndex((x) => x >= Math.round(s)) : Math.round(s) % 7; jump(bellMen[Math.max(0, k) % 7], t, .3, .2 + .35 * cl((p - 66) / 12)); });
  N.parts.bell_swap.forEach(([t, d, p], i) => { const { s } = inBar(t + .02), k = Math.round(s); jump(whoAt(k % 14, t), t, cl(d, .2, .4), .18 + .4 * cl((p - 62) / 14)); });
  N.parts.clap.forEach(([t]) => { if (t > SWAP && t < ALL) for (const s of [1, 3, 5, 8, 10, 12]) jump(whoAt(s, t), t, .18, .07, null); });
  for (const L of jumps) L.sort((a, b) => a.t - b.t);
  const jumpOf = (i, t) => { const L = jumps[i]; let r = null; for (let k = L.length - 1; k >= 0; k--) if (L[k].t <= t) { r = L[k]; break; } if (!r) return null; const u = (t - r.t) / r.d; return u < 1 ? { u, y: 4 * r.h * u * (1 - u), pose: r.pose, age: t - r.t } : { u: 1, y: 0, pose: null, age: t - r.t - r.d }; };

  // who holds which instrument, before the crash and after it, when everybody has something that was not his: he swells with its notes
  const PLAYS = [[['tuba', 'tuba'], ['clarinet', 'clar'], ['horn_left', 'sheep'], ['horn_right', 'tuba'], ['trumpet2', 'tpt'], ['tapan_heavy', 'drum'], ['bass_floor', 'stereo'], ['clap', 'bald'], ['hats/open', 'leo']], [['tuba', 'tuba'], ['clarinet', 'clar'], ['horn_left', 'bald'], ['horn_right', 'tuba'], ['trumpet2', 'mech'], ['tapan_heavy', 'kid'], ['bass_floor', 'drum'], ['clap', 'ring'], ['whistle', 'leo'], ['hats/open', 'stereo']]].map((L) => { const M = PEOPLE.map(() => []); for (const [part, who] of L) if (N.parts[part]) M[PEOPLE.indexOf(who)].push(part); return M; });
  const swell = (i, t) => { let a = 0; for (const part of PLAYS[t < IMP ? 0 : 1][i]) { const n = N.last(part, t); if (n) a = Math.max(a, (.4 + .6 * n.v) * Math.exp(-n.age / .13)); } return a; };
  // the last step of a bar goes wrong every time: what ruins each picture of the first part
  const RUIN = [null, { who: 9, pose: 'quarrel', x: 1.25, y: -.62, z: 5.1, r: .1 }, { cloth: 1.5 }, { hey: 1 }, { who: 0, pose: 'jump', x: -.2, y: .5, z: 1.5, r: -.1, k: 1 }, { who: 11, pose: 'quarrel', x: .75, y: 0, z: 1.1, r: .05, flip: 1, who2: 4, x2: -.7, z2: 1.0 }, { who: 7, pose: 'fly', x: .3, y: 1.35, z: 1.9, r: .2, mid: 1 }, null];
  // ------------------------------------------------------------------ after the crash: where everything hangs
  const HANG = [[-3.6, 2.15, -.6, .5], [-2.5, 2.75, -1.1, -.7], [-1.9, .75, 1.2, 1.1], [-4.2, 1.0, .4, -.5], [-3.0, 1.35, -1.4, .9], [-.95, 2.9, -.8, -.3], [-2.15, 1.75, 2.1, -1.0], [3.7, 2.4, -.5, -.6], [2.4, 2.95, -1.2, .5], [1.35, .7, 1.9, -.9], [4.2, 1.15, -.2, .7], [2.9, 1.5, -1.3, -1.1], [.95, 3.0, -.9, .8], [2.25, 1.8, 2.3, 1.0]];
  const hangT = THINGS.map((_, i) => { const a = i / THINGS.length * 6.283 + rnd() * .5; return [Math.cos(a) * (1.3 + 2.6 * rnd()), 1.7 + Math.sin(a) * (.7 + .55 * rnd()), -.6 + 4.2 * rnd(), rnd() * 6.28, (rnd() - .5) * .5]; });
  const STOMP = N.parts.feet.filter((n) => n[0] < D2).map((n) => n[0]), LANDS = [0, 7, 3, 10, 1, 8, 5, 12, 2, 9, 4, 11, 6, 13], landT = PEOPLE.map((_, i) => STOMP[Math.min(LANDS.indexOf(i) + 1, STOMP.length - 1)]);
  const slowT = N.parts.trumpet1_slow, softT = N.parts.bell_soft.filter((n) => n[0] < WIND), dyed = [...slowT.map((n) => n[0]), ...softT.map((n) => n[0])].sort((a, b) => a - b), dyeT = PEOPLE.map((_, i) => dyed[(i * 3 + 4) % 46]), dyeThing = THINGS.map((_, i) => dyed[(i * 5 + 2) % 46]);
  const slowIn = (t) => 1 - Math.exp(-(t - IMP) / .32);                                        // the blow is quick, then the air holds them

  // ------------------------------------------------------------------ the couple's way through the air: [second, x, y, z, turn y, turn x, turn z]
  const path = (K, t) => { let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const a = K[i], b = K[i + 1], u = ss(a[0], b[0], t); return a.slice(1).map((v, k) => mix(v, b[k + 1], u)); };
  const TP = [[39.375, -1.1, 1.2, .4, 0, 0, .3], [40.0, -1.5, 2.0, .7, -.3, .2, .75], [44.7, -1.55, 1.95, .9, -.35, .1, .34], [49.2, -1.45, 1.85, .9, -.25, .1, .12], [54.2, -.95, 1.8, .9, -.1, .05, .08], [59.1, -.78, 1.78, .9, .1, .05, .16], [63.9, -.60, 1.8, .9, 0, .0, .1], [68.7, -.52, 1.9, .9, 0, 0, .15], [75.4, -.42, 2.1, .7, 0, 0, .5], [76.4, .42, 4.6, .45, 0, 0, 1.5]];
  const BP = [[39.375, 1.1, 1.1, .4, 0, 0, 0], [40.0, 2.7, 2.1, -.5, .9, .5, -1.9], [44.7, 2.65, 1.95, -.4, .8, .4, -1.2], [49.2, 2.2, 1.75, .1, .5, .25, -.5], [54.2, 1.15, 1.72, .7, .2, .15, -.25], [59.1, .82, 1.75, .85, -.1, .1, .15], [63.9, .56, 1.7, .9, 0, .1, .35], [68.7, .47, 1.75, .9, 0, .1, .2], [75.4, .38, 1.95, .7, 0, .1, -.3], [76.4, -.42, 4.6, .45, 0, 0, -1.]];
  const CAM = [[39.375, 0, 1.44, 7.55, 3.0], [41.5, .1, 1.75, 8.8, 3.5], [44.7, -1.0, 1.85, 5.2, 2.3], [48.6, -1.1, 1.85, 4.0, 1.9], [50.2, .9, 1.8, 4.6, 2.1], [54.2, .15, 1.8, 4.2, 2.0], [57.0, .5, 1.7, 5.6, 2.5], [60.4, -.7, 1.85, 5.4, 2.4], [63.9, 0, 1.75, 2.9, 1.5], [67.6, 0, 1.8, 2.7, 1.45], [71.0, 0, 1.44, 7.55, 3.0]];
  const CHX = [-.42, .42], SEAT = .47;

  // ------------------------------------------------------------------ the camera: a box of the world that has to lie in the free part of the window
  const V = { s: 1, D: 8, cx: 0, cy: 0, ox: 0, oy: 0 }, EYE = 1.35;
  function aim(t, fs, W, H, bump) {
    let k = t < IMP ? [0, 1.44, 7.55, 3.0] : t < 71 ? path(CAM, t) : [0, 1.44, 7.55, 3.0]; const tall = W < H; let [x, y, w, h] = k;
    if (tall) { const wide = t < IMP || t > 70.9 ? 1 : 0; w = mix(w * .80, 4.35, wide); h = mix(h * 1.1, 3.6, wide); y = mix(y, 1.95, wide); x *= .8; }
    if (t > OUT) { const u = ss(OUT, OUT + 2.5, t) * (1 - ss(117, 118.4, t)); y += .12 * u; w *= 1 - .1 * u; h *= 1 - .1 * u; }
    const s = Math.min(fs.w / w, fs.h / h), D = H / 2 / (s * TAN), X = fs.x + fs.w / 2, Y = fs.y + fs.h / 2, free = t >= IMP && t < 71 ? ss(IMP, 44, t) * (1 - ss(68.7, 71, t)) : 0, ex = x * free, ey = mix(EYE, y, free);
    cam.aspect = W / H; cam.position.set(ex, ey, D); cam.rotation.set(0, 0, 0);
    const ox = X - W / 2 - (x - ex) * s, oy = Y - H / 2 + (y - ey) * s; cam.setViewOffset(W, H, -ox + bump[0] * s, -oy + bump[1] * s, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); Object.assign(V, { s, D, W, H });
  }
  const pt = new T.Vector3(), toPx = (x, y, z) => { pt.set(x, y, z).project(cam); return [(pt.x * .5 + .5) * V.W, (.5 - pt.y * .5) * V.H]; };

  // ================================================================== one second of the song, put in its place
  const post = { flash: 0, still: 0, night: 0, open: 0 };
  function set(tt, fs, W, H) {
    const t = sit(tt), hi_ = holeAt(tt), hole = HOLES[hi_], sec = N.section(t), { b, s } = inBar(t), inAir = t >= IMP && t < D2, late = t >= WIND;
    const kick = N.hit('kick', t, .09), bass = N.last('bass_floor', t), bs = bass && t < bass.t + bass.d + .1 ? bass.v * Math.exp(-bass.age / .5) : 0, boom = N.hit('crash', t, .4), glass = N.last('wreck', tt), shard = N.count('wreck', tt);
    const hk = holeAt(tt) >= 0 ? tt - HOLES[hi_].t : 9, flash = Math.exp(-hk / .075) + (tt >= IMP ? 1.6 * Math.exp(-(tt - IMP) / .16) : 0), shake = tt >= IMP ? Math.exp(-(tt - IMP) / .5) : 0, stomp = late && t < D2 ? N.hit('feet', t, .1) : 0;
    aim(t, fs, W, H, [.05 * shake * Math.sin(tt * 61), .022 * kick * Math.cos(N.last('kick', t)?.age * 40 || 0) + .035 * stomp + .09 * shake * Math.sin(tt * 47)]);
    Object.assign(post, { flash: Math.max(flash, .16 * boom), still: hole ? 1 : 0, night: inAir ? ss(IMP, IMP + .5, tt) * (1 - ss(70, D2, tt)) : 0 });
    const night = post.night, warm = ss(WIND, D2, t), hand = (age) => Math.exp(-Math.max(0, age) / .35);

    // ---- far and near scenery
    const farK = 36; back.position.set(cam.position.x * .9, EYE + LANDY * farK, -24); back.scale.set(farK, farK * 9 / 16, 1); back.material.uniforms.uTint.value = Math.max(warm, .0); back.material.uniforms.uLight.value = 1 - .80 * night;
    const u = cloth.material.uniforms, x4 = (t - FIGHT) / stepLen(barAt(FIGHT + .01)); let seam = t >= IMP ? .5 : t >= BELL ? 0 : 1;      // the crossfader: how much of the cloth belongs to whom
    if (sec === 'fight') { const k = FAD.findLastIndex(([a]) => a <= x4), to = (n) => n < 0 ? 0 : FAD[n][0] >= 64 ? .5 : FAD[n][0] >= 52 ? (FAD[n][1] === 'P' ? .3 : .7) : FAD[n][1] === 'P' ? 0 : 1; seam = mix(to(k - 1), to(k), ss(0, .10, (x4 - FAD[k][0]) * stepLen(barAt(FIGHT + .01)))); if (x4 >= 64) seam += .10 * Math.sin(x4 * Math.PI / 4) * ss(64, 68, x4); }
    const lamp = t < IMP && t >= BELL ? N.hit('bell', t, .22) * (.55 + .5 * ss(BELL, IMP, t)) + ss(36.5, IMP, t) * 1.2 : 0;
    u.uSeam.value = seam; u.uTint.value = Math.max(warm, t < IMP ? .75 * bs : 0); u.uLight.value = 1 - .74 * night; u.uTorn.value = t >= IMP ? out3((t - IMP) / .16) : 0; u.uLamp.value = lamp; u.uLampR.value = .10 + .42 * ss(BELL, 38, t) ** 2 + .5 * ss(37.5, IMP, t); u.uLampX.value = .30 + .36 * ss(BELL, IMP, t); u.uT.value = t; u.uTug.value = sec === 'fight' ? .5 * Math.sin(x4 * .8) : 0;
    const ruin = sec === 'd1' ? RUIN[b - barAt(D1 + .01)] : null, ru = ruin ? ss(11.4, 13.9, s) : 0;
    u.uBil.value = .10 + .34 * bs + (ruin?.cloth ?? 0) * ru + (inAir ? .25 * Math.exp(-(t - IMP) / 3) : 0); u.uDrop.value = Math.max(t < BELL ? ss(18.05, 18.6, t) : 0, ss(OUT - .55, OUT + .1, t)); cloth.visible = u.uDrop.value < .995;
    poles.forEach((p) => { p.material.uniforms.g.value = .25 * (1 - .7 * night); }); benches.forEach((p, i) => { p.material.uniforms.g.value = .19 * (1 - .6 * night); p.position.y = .17 + (inAir ? 1 - ss(WIND, 74, t) : 0) * -3 * slowIn(Math.max(t, IMP)) * (t >= IMP ? 1 : 0); });

    // ---- the car: two lamps behind the cloth, then the whole thing, then away down the road
    if (t >= IMP && t < OUT) { const f = slowIn(t), g = ss(WIND + .6, WIND + 3.2, t), e = late ? N.hit('bell', t, .2) + .6 * N.hit('kick', t, .12) : 0; put(car, 'car-front', mix(.25 * f, .0, g), mix(.25 + .62 * f + .05 * Math.sin((t - IMP) * .35), .1, g ** 2), mix(-2.3 + 1.2 * f, -4.6, g), { r: mix(-.13 * f + .02 * Math.sin((t - IMP) * .22), 0, g), k: 1.12, tint: Math.max(warm, ss(57, 66, t)), light: mix(1, .92, g) * (1 - .25 * night) + .12 * e }); car.renderOrder = g > .4 ? -55 : -45; const a = car.rotation.z, w = car.scale.x, h = car.scale.y; lamps.forEach((m, i) => { const lx = (i ? .30 : -.30) * w, ly = -.24 * h; m.visible = true; m.renderOrder = car.renderOrder + .5; m.position.set(car.position.x + lx * Math.cos(a) - ly * Math.sin(a), car.position.y + lx * Math.sin(a) + ly * Math.cos(a), car.position.z + .01); m.rotation.z = a; m.scale.setScalar(1.9 + 1.0 * e); m.material.uniforms.a.value = (mix(1.15, .0, ss(44, 60, t)) * (t < D2 ? 1 : 0) + (t > D2 ? .28 + .9 * e : .9 * N.hit('bell_soft', t, .5) * (t > 60 ? 1 : 0))); m.material.uniforms.uTint.value = warm; }); } else { car.visible = false; for (const m of lamps) m.visible = false; }
    if (t >= OUT - .55) { const q = Math.max(0, t - OUT) / 5.2, h = N.hit('cans', t, .1), w = ROAD(q); put(rear, 'car-rear', w[0], w[1] + .03 * h * w[2], w[3], { tint: 1, light: .95, k: w[2], alpha: 1 - ss(.93, 1.0, q) }); rear.position.x += 0; cans.forEach((m, i) => { const c = ROAD(q - .035 - i * .013), n = N.count('cans', t) + i * 7, hop = h * (n % (i + 2) ? .3 : 1); put(m, 'can', c[0] + (.22 * Math.sin(n * 2.1 + i)) * c[2], c[1] + .30 * hop * c[2], c[3] + .01, { r: n * 1.7, tint: 1, k: 1.2 * c[2], alpha: 1 - ss(.8, .95, q) }); }); if (q > 1) rear.visible = false; } else { rear.visible = false; for (const m of cans) m.visible = false; }

    const toss = t >= D2 - .05 ? N.last('crash', t + .02) : null; rice.visible = t >= IMP && (t < D2 - .3 || !!toss && t - toss.t < 4.2); if (toss && rice.visible) { const u = rice.material.uniforms; u.uToss.value = Math.max(0, t - toss.t); u.uF.value = 1; u.uQ.value = 9 + (t - toss.t) * 6; u.uWind.value = 0; u.uDye.value = 1.1; u.uH.value = H === 216 ? 216 : big.height; u.uPush.value = 0; u.uGl.value.fill(.25); }
    else if (rice.visible) { rice.material.uniforms.uToss.value = -1; const u = rice.material.uniforms; u.uF.value = slowIn(t); u.uQ.value = t - IMP; u.uWind.value = cl((t - WIND) / (D2 - .5 - WIND)); u.uDye.value = ss(LOVE + 4, VOW + 3, t) * 1.1; u.uH.value = H === 216 ? 216 : big.height; u.uPush.value = N.hit('trumpet1_slow', t, .7); glints(t); }

    // ---- the fourteen
    const k = permAt(t), P = PERM[k].p, P0 = PERM[Math.max(0, k - 1)].p, pu = k ? cl((t - PERM[k].t) / (6.6 * stepLen(b))) : 1;
    const bob = t < IMP ? .025 * kick : t > D2 && t < OUT ? .05 * kick : 0, yell = N.hit('hey', t, .2), walk = N.hit('feet', t, .1), roll = N.hit('snare_roll', t, .05);
    PEOPLE.forEach((name, i) => {
      const o = people[i], sl = P.indexOf(i), a = slots[sl], a0 = slots[P0.indexOf(i)], e = pu < 1 ? pu * pu * (3 - 2 * pu) : 1, side = i < 7 ? -1 : 1, moving = a !== a0 && pu < 1;
      let x = mix(a0.x, a.x, e) + .012 * roll * Math.sin(i * 7.3 + t * 90), z = mix(a0.z, a.z, e) + (moving ? (i < 7 ? 1.25 : .75) * Math.sin(Math.PI * e) : 0), y = mix(a0.y, a.y, e), r = 0, pose = 'stiff', kk = 1, flip = 0, tint = 0, light = 1, mid = false, al = 1;
      const j = jumpOf(i, t); if (j) { y += j.y; if (j.pose && j.u < .92) pose = t > D2 ? 'joy' : j.pose; tint = Math.max(j.u < 1 ? 1 : hand(j.age), 0); r = j.u < 1 ? (i % 2 ? 1 : -1) * .05 * Math.sin(j.u * 6.28) : 0; }
      const blow = t < IMP || t >= D2 ? swell(i, t) : 0; if (blow > .02) { kk = 1 + .035 * blow; tint = Math.max(tint, cl(blow * 1.1)); r += (i % 2 ? .022 : -.022) * blow; }
      if (yell > .02) { y += .2 * yell * (.6 + .4 * Math.sin(i * 2.4)); if (yell > .3 && t > D2) pose = 'joy'; }
      y += bob * (1 + .5 * Math.sin(i * 1.7));
      if (sec === 'all' && s < 14.6) {                                                                             // the last round: the two rows sway against each other, and every clap throws a row (later both) into the air
        const row = sl % 2, ph = Math.PI * s / 4, c = N.last('clap', t), n = N.count('clap', t), u = c ? c.age / .36 : 1; r += .055 * Math.sin(ph) * (row ? 1 : -1); x += .07 * Math.sin(ph) * (row ? 1 : -1);
        if (u < 1 && !(j && j.pose && j.u < .92) && (b >= barAt(105.4) || (n + row) % 2 === 0)) { pose = 'joy'; y += .64 * u * (1 - u) * (.75 + .3 * Math.sin(i * 2.4)); }
      }
      if (moving) { y += .2 * walk + .10 * Math.abs(Math.sin(pu * Math.PI * 3)); if (pose === 'stiff') pose = 'joy'; }
      if (sec === 'bell' && i < 7) { pose = 'quarrel'; const h = N.hit('clap', t, .3); r = -.05 * h; x += .1 * h; }
      if (sec === 'fight') { const both = ss(64, 72, x4), push = Math.sin(x4 * Math.PI / 4) * .16 * both; x = x * (1 - .24 * both * ss(64, 110, x4)) + push + side * .1 * N.hit('kick', t, .1) * both; if (pose === 'stiff' && (both > .1 || (i < 7) === (FADER(x4) === 'P'))) { pose = 'quarrel'; r = -side * (.05 + .06 * both * Math.sin(x4 + i)); } }
      if (ruin && ru > 0) {
        const sp = ruin.who === i ? [ruin.x, ruin.y, ruin.z] : ruin.who2 === i ? [ruin.x2, 0, ruin.z2] : null; if (sp) { x = mix(x, sp[0], ru); y = mix(y, sp[1], ru) + .25 * Math.sin(Math.PI * ru); z = mix(z, sp[2], ru); r = ruin.r * ru; tint = Math.max(tint, ru); if (ru > .25) { pose = ruin.pose; mid = !!ruin.mid && ru > .25; } }
        if (ruin.hey && s > 13.4) { pose = i % 3 === 1 ? 'jump' : 'quarrel'; if (i === 10) y += .25; }
      }
      if (t >= 18.0 && t < BELL) { r = side * .06 * ss(18.0, 18.6, t); }
      if (t >= IMP && t < D2) {                                                                                   // thrown, hanging, and one stamp after the other back on the ground
        const h = HANG[i], f = slowIn(t), q = t - IMP, wob = Math.sin(q * .31 + i * 1.9), g = ss(landT[i] - .62, landT[i] - .02, t) ** 2, down = t >= landT[i] - .02; x = mix(x * .76, h[0] + .10 * wob, f); y = mix(1., h[1] + .09 * Math.sin(q * .23 + i), f); z = mix(z, h[2], f); r = mix(0, h[3] + .035 * q * (i % 2 ? 1 : -1) * .5, f); pose = 'fly'; mid = true; tint = ss(dyeT[i], dyeT[i] + .7, t); light = 1 - .12 * night; kk = 1;
        const wind = ss(WIND, landT[i] - .6, t); r += wind * .35 * Math.sin(t * (9 + 5 * wind) + i) * (1 - g); y += wind * .05 * Math.sin(t * 13 + i * 2);
        if (g > 0) { x = mix(x, a.x, g); y = mix(y, a.y + .8, g); z = mix(z, a.z, g); r *= 1 - g; if (g > .55) { pose = 'joy'; mid = false; y = mix(y - .8, a.y, ss(.55, 1, g)); } }
        if (down) { mid = false; const all = N.last('feet', t), up = all ? Math.sin(Math.PI * cl(1 - all.age / .16)) : 0, nx = N.next('feet', t), rise = nx && nx.wait < .16 && nx.t < D2 ? Math.sin(Math.PI * cl(1 - nx.wait / .16) * .5) : 0; x = a.x; z = a.z; y = a.y + .13 * rise; r = 0; pose = 'smile'; tint = 1; }
      }
      if (t >= D2) { tint = 1; if (pose === 'stiff') pose = 'smile'; }
      if (t >= OUT - .5) { const turn = OUT + .15 + .09 * ((i * 5) % 14), again = 116.75 + .115 * ((i * 9) % 14); pose = t > turn && t < again ? 'back' : 'smile'; const q = t > again ? t - again : t - turn; y = a.y + (q > 0 && q < .22 ? .09 * Math.sin(Math.PI * q / .22) : 0); r = pose === 'back' ? .03 * Math.sin((t - turn) * 7 + i) : 0; x = a.x; z = a.z; }
      let key = `${name}-${pose}`; if (!HAS[key]) key = `${name}-smile`;
      const c = put(o.m, key, x, y, z, { r, k: kk, tint, light: light * (z < -.4 ? .93 : 1) * (name === 'dandy' ? .87 : 1), flip, mid }), air = Math.max(0, y - a.y); o.m.renderOrder = moving ? 2 : z > .9 ? 3 : 0;
      const flat_ = t < IMP || t >= D2 || (late && t > landT[i]); if (c && flat_ && cloth.visible && z < 1) { const d = put(o.sh, key, x * 1.13 + .24, y + .02, -1.86, { r, k: 1.1, dark: 1, alpha: .3 * (1 - u.uDrop.value), flip, mid }); if (Math.abs(x * 1.13 + .24) < 1.2 && t >= D2) o.sh.visible = false; } else o.sh.visible = false;
      o.foot.visible = flat_; if (flat_) { const q = 1 / (1 + 2.2 * air); o.foot.position.set(x + .05, a.y + .008, z - .02); o.foot.scale.set(.95 * q + .1, .34 * q + .05, 1); o.foot.material.uniforms.a.value = .62 * q; }
    });

    // ---- the chairs, and who sits on them
    const ding = N.last('ding', tt), seatHit = [0, 0]; if (ding) { const up = Math.round(ding.pitch ?? 0), pair = N.parts.ding.filter((n) => Math.abs(n[0] - ding.t) < .16).map((n) => n[2]), low = up <= Math.min(...pair) + .3; seatHit[low ? 0 : 1] = Math.exp(-ding.age / (tt > 118 ? .6 : .16)); }
    [0, 1].forEach((i) => {
      let x = CHX[i], y = 0, z = .55, r = 0, tint = t >= D2 || t > 76.4 ? 1 : 0, light = 1, mid = false; const h = seatHit[i];
      if (sec === 'fight') { const both = ss(64, 74, x4), j = N.hit('kick', t, .12); y = both * (.55 + .35 * Math.sin(x4 * .55 + i * 2.2)) + .05 * j; x += both * .22 * Math.sin(x4 * .5 + i * 3); r = both * .5 * Math.sin(x4 * .7 + i * 2); }
      if (t >= IMP && t < 76.5) { const f = slowIn(t), q = t - IMP, g = ss(75.3, 76.5, t) ** 2, H_ = [[-.35, 3.05, -.5, 2.4], [1.55, 2.45, .2, -1.9]][i]; x = mix(x, H_[0], f); y = mix(1, H_[1], f); z = mix(z, H_[2], f); r = mix(0, H_[3] + q * .02, f); mid = true; tint = ss(dyed[8 + i * 6], dyed[8 + i * 6] + .6, t); x = mix(x, CHX[i], g); y = mix(y, .46, g); z = mix(z, .55, g); r *= 1 - g; }
      if (h > .01) { tint = 1; light = 1 + .8 * h; y += .03 * h; }
      const c = put(chairs[i], 'chair', x, y, z, { r, tint, light: mix(.66, .86, tint) * light * (1 - .15 * night), mid }); chairFeet[i].visible = !mid; chairFeet[i].position.set(x, .012, z); chairFeet[i].scale.set(.85, .3, 1); chairFeet[i].material.uniforms.a.value = .55 / (1 + 3 * y);
    });
    put(rug, 'rug', 0, -.22, .8, { tint: warm, k: 1.25, light: 1 - .75 * night }); if (inAir && t < 74) rug.visible = false;
    couple(tt, t, sec, seatHit, night);

    // ---- everything else that was thrown, and what is left of it on the ground
    THINGS.forEach((n, i) => {
      const m = things[i]; if (t < IMP) { m.visible = false; return; } const h = hangT[i], f = slowIn(t), q = t - IMP, at = STOMP[2 + (i % 12)], g = ss(at - .5, at, t) ** 2, lies = !['veil', 'money', 'drumthing', 'cake', 'tubathing', 'stereothing'].includes(n), gx = (i % 2 ? 1 : -1) * (1.2 + (i * .37) % 2.7), gz = 1.05 + (i * .29) % .7;
      let x = mix(0, h[0] + .1 * Math.sin(q * .2 + i), f), y = mix(.9, h[1] + .12 * Math.sin(q * .26 + i * 2), f), z = mix(-1.5, h[2], f), r = h[3] + h[4] * q * .55 + (1 - f) * 5; const T1p = N.hit('trumpet1_slow', t, .8); x += .1 * T1p * ss(-1.6, 1.5, x) * (z > 0 ? 1 : 0);
      if (g > 0) { if (!lies && t > at) { m.visible = false; return; } x = mix(x, gx, g); y = mix(y, lies ? .1 : -.7, g); z = mix(z, gz, g); r = mix(r, n === 'bottle' ? 1.5 : .1 * (i % 3), g); } if (t > at && lies) { y = .1 + .07 * N.hit('kick', t, .11) * (1 + (i % 3)); }
      put(m, n, x, y, z, { r, mid: true, tint: t > D2 ? 1 : ss(dyeThing[i], dyeThing[i] + .6, t), light: (1 - .1 * night) * (1 + (glass && glass.age < 1 && shard % THINGS.length === i ? 1.1 * Math.exp(-glass.age / .16) : 0)), k: t > at ? .8 : 1 });
    });
  }
  const FADER = (x) => { let w = 'P'; for (const [a, q] of FAD) if (a <= x) w = q; return w; }, FAD = [[0, 'P'], [10, 'W'], [16, 'P'], [22, 'W'], [32, 'P'], [36, 'W'], [40, 'P'], [44, 'W'], [48, 'P'], [50, 'W'], [52, 'P'], [54, 'W'], [56, 'P'], [57, 'W'], [58, 'P'], [59, 'W'], [60, 'P'], [61, 'W'], [62, 'P'], [63, 'W'], [64, 'PW']];
  // the road is on the far picture: its bends are measured there [how far along, x, metres below the horizon], the car stands on it as large as the ground says
  const LANDY = -.0375, BENDS = [[.18, .75, 3.05], [.34, 1.55, 2.62], [.52, .62, 2.18], [.68, -.62, 1.72], [.84, -.3, 1.34], [1.0, .2, 1.08]];
  function ROAD(q) { const u0 = (V.D + 24) / (V.D + 4.4), K = [[-.12, 0, 1.35 * (V.D + 24) / (V.D + 2.6)], [0, 0, 1.35 * u0], ...BENDS]; q = cl(q, -.12, 1); let i = 0; while (i < K.length - 2 && K[i + 1][0] <= q) i++; const P = [K[Math.max(0, i - 1)], K[i], K[i + 1], K[Math.min(K.length - 1, i + 2)]], t = (q - P[1][0]) / (P[2][0] - P[1][0]), c = (j) => { const [a, b, d, e] = P.map((p) => p[j]); return b + .5 * t * (d - a + t * (2 * a - 5 * b + 4 * d - e + t * (3 * (b - d) + e - a))); }, dy = c(2), z = -23.8; return [c(1), EYE - dy, dy / 1.35, z]; }

  function couple(tt, t, sec, seat, night) {
    const { trumpet: A, cow: C } = B; A.visible = C.visible = t >= IMP && t < OUT - .02 && !(t > 76.45 && tt < N.parts.ding.find((n) => n[0] > 70)[0]); if (!A.visible) return; let k = 1;
    if (t < 76.45) {
      const a = path(TP, t), c = path(BP, t), q = t - IMP, nt = N.last(t < VOW ? 'trumpet1_slow' : 'trumpet_hands', t), nb = N.last('bell_soft', t), et = nt && nt.t > LOVE - 1 ? Math.exp(-nt.age / .3) * (nt.age < nt.d + .2 ? 1 : .5) : 0, eb = nb ? Math.exp(-nb.age / .28) : 0, blow = nt && nt.age < nt.d ? 1 : 0;
      let [x, y, z, ry, rx, rz] = a, [X, Y, Z, RY, RX, RZ] = c; const w = ss(VOW - .4, VOW + 1, t) * (1 - ss(75, 76, t)), turn = (t - VOW) * .62 + 1.6 * ss(WIND, 76, t) ** 2 * (t - WIND) * .8;
      if (w > 0) { const cx = (x + X) / 2, cz = (z + Z) / 2, rr = .60; x = mix(x, cx - rr * Math.cos(turn), w); z = mix(z, cz + rr * Math.sin(turn), w); X = mix(X, cx + rr * Math.cos(turn), w); Z = mix(Z, cz - rr * Math.sin(turn), w); ry = mix(ry, turn, w); RY = mix(RY, turn, w); }      // they waltz
      const spin = t < 44 ? (1 - slowIn(t)) * 6 : 0; A.position.set(x - .05 * et * Math.cos(ry), y + .05 * Math.sin(q * .5) + .03 * et, z + .05 * et * Math.sin(ry)); A.rotation.set(rx + .03 * Math.sin(q * .37), ry, rz + spin + .10 * et + (blow ? .012 * Math.sin(t * 31) : 0)); C.position.set(X, Y + .05 * Math.sin(q * .43 + 2) + .07 * eb, Z); C.rotation.set(RX, RY + .1 * Math.sin(q * .3), RZ - spin + .30 * eb * Math.cos((nb?.age ?? 0) * 26));
      B.valves.forEach((v, i) => { v.position.y = nt && nt.age < nt.d && (Math.round(nt.pitch) * (i + 3)) % 3 !== 1 ? -.03 : 0; }); B.tint('trumpet', ss(LOVE, LOVE + 1.4, t), 1 + .35 * et); B.tint('cow', ss(softT[0][0], softT[0][0] + 1.2, t), .96 + .55 * eb); k = 1.12;
    } else {                                                                                                       // on their chairs, straight, as one sits for a photograph
      const Dg = N.parts.ding.filter((n) => n[0] > 70), l0 = Dg[0][0], l1 = Dg[1][0], solo = sec === 'swap', nt = N.last(solo ? 'trumpet_hands' : 'trumpet1', t), nb = N.last(solo ? 'bell_swap' : 'bell', t), et = nt && nt.t > D2 - .1 ? Math.exp(-nt.age / .16) * nt.v : 0, eb = nb && nb.t > D2 ? Math.exp(-nb.age / .16) * nb.v : 0, hb = nb && nb.t > D2 ? cl(((nb.pitch ?? 66) - 62) / 16) : 0;
      const fall = (l) => cl((l - tt) / .09), love = ss(ALL, OUT, t), dx = .10 * love, nl = N.last('lead', t), nw = N.last('whistle', t), el = nl ? Math.exp(-nl.age / .35) : 0, ew = nw ? Math.exp(-nw.age / .35) : 0, sing = ss(ALL, ALL + 1, t) * (1 - ss(OUT - .6, OUT, t)); C.visible = tt >= l0 - .09; A.visible = tt >= l1 - .09; const yb = SEAT + .235 + 1.5 * fall(l0) + (.05 + .22 * hb) * eb + .11 * seat[0] + sing * (.10 + .12 * ew), yt = SEAT + .50 + 1.5 * fall(l1) + .10 * et + .11 * seat[1] + sing * (.10 + .14 * el);
      C.position.set(CHX[0] + dx, yb, .62); C.rotation.set(.06, .22, -.10 * love - .16 * sing * ew + .22 * eb * Math.cos((nb?.age ?? 0) * 30) + .2 * seat[0]); A.position.set(CHX[1] - dx, yt, .62); A.rotation.set(0, .35, -Math.PI / 2 + .10 * love + .22 * sing * el - .10 * et + .16 * seat[1] * Math.sin((tt - l1) * 30));
      B.valves.forEach((v, i) => { v.position.y = nt && nt.age < nt.d && (Math.round(nt.pitch) * (i + 3)) % 3 !== 1 ? -.03 : 0; }); B.tint('trumpet', 1, 1 + .25 * et + .9 * seat[1]); B.tint('cow', 1, 1.05 + .4 * eb + .9 * seat[0]); k = 1.08; if (tt >= l1 - .09 && tt < l1) A.visible = true;
    }
    A.scale.setScalar(k); C.scale.setScalar(k * 1.12);
  }

  // ------------------------------------------------------------------ the plate: grain, flash, the double exposure of the first seconds
  const opts = { depthBuffer: true, stencilBuffer: false, generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }, big = new T.WebGLRenderTarget(size.px, size.py, { ...opts, samples: 4 }), PW = 480, small = new T.WebGLRenderTarget(PW, 216, opts);
  const post2 = new T.Scene(), ocam = new T.OrthographicCamera(-.5, .5, .5, -.5, -1, 1), plate = new T.Mesh(flat, new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uS: { value: big.texture }, uA: { value: openA }, uB: { value: openB }, uOpen: { value: 0 }, uX: { value: new T.Vector4() }, uFit: { value: 1 }, uLev: { value: 0 }, uGain: { value: 0 }, uFlash: { value: 0 }, uStill: { value: 0 }, uNight: { value: 0 }, uSeed: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uGrain: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform sampler2D uS, uA, uB; uniform float uOpen, uFit, uLev, uFlash, uGain, uStill, uNight, uSeed, uGrain; uniform vec2 uRes; uniform vec4 uX; varying vec2 vUv;
      float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      vec2 fit(vec2 v){ v -= .5; if (uFit > 1.) v.y /= uFit; else v.x *= uFit; return v + .5; }
      void main(){ vec3 c = texture2D(uS, vUv).rgb;
        if (uOpen > .001) { vec2 a = fit((vUv - .5) / (1.12 + uX.z) + .5 + uX.xy), b = fit((vUv - .5) / (1.2 - uX.z) + .5 - uX.xy + vec2(0., uX.w)); vec3 A = pow(texture2D(uA, a).rgb, vec3(.4545)), Bb = pow(texture2D(uB, b).rgb, vec3(.4545)); vec3 d = 1. - (1. - A * (.50 + .28 * uLev)) * (1. - Bb * (.58 - .20 * uLev)); d = (d - .17) * 1.5; c = mix(c, vec3(dot(d, vec3(.33))), uOpen); }
        c = pow(max(c, 0.), vec3(.95 - .06 * uGain)) * (1.05 + .12 * uGain); c = c * (1. + 1.5 * uFlash) + .22 * uFlash; float l = dot(c, vec3(.3, .59, .11)); c = mix(c, (c - .46) * 1.16 + .47, uStill * .8); c = c / (1. + max(0., l - .92) * .5);
        vec2 v = vUv - .5; c *= 1. - (.30 + .30 * uNight) * smoothstep(.22, .80, dot(v, v) * 1.7); float g = h2(floor(vUv * uRes / 1.35) + uSeed * vec2(37., 17.)) + h2(floor(vUv * uRes / 2.3) + uSeed * vec2(11., 53.)) - 1.; c += g * .050 * uGrain * (1. - .5 * l);
        c = mix(vec3(.050, .044, .040), vec3(.985, .968, .925), clamp(c, 0., 1.)); gl_FragColor = vec4(c, 1.); }` })); post2.add(plate); plate.frustumCulled = false;

  // ------------------------------------------------------------------ prints: every flash really makes one, and they dry on the line
  const line = new T.Scene(), px = new T.OrthographicCamera(0, 1, 1, 0, -10, 10), prints = HOLES.map(() => null), PMAX = 11;
  const paper = () => { const m = new T.Mesh(flat, new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { map: { value: null }, uDec: { value: 0 }, uB: { value: new T.Vector2(.03, .05) }, uLight: { value: 1 }, uAlpha: { value: 1 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform sampler2D map; uniform float uDec, uLight, uAlpha; uniform vec2 uB; varying vec2 vUv; void main(){ vec2 u = (vUv - uB) / (1. - 2. * uB); vec3 c = texture2D(map, clamp(u, 0., 1.)).rgb; if (uDec > .5) c = pow(c, vec3(.4545)); float inside = step(0., u.x) * step(u.x, 1.) * step(0., u.y) * step(u.y, 1.); c = mix(vec3(.95, .935, .90) * (.93 + .07 * vUv.y), c, inside); gl_FragColor = vec4(c * uLight, uAlpha); }` })); m.visible = false; line.add(m); return m; };
  const shade = () => { const m = new T.Mesh(flat, new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { a: { value: .3 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'uniform float a; varying vec2 vUv; void main(){ vec2 d = abs(vUv - .5) * 2.; float e = (1. - smoothstep(.80, 1., d.x)) * (1. - smoothstep(.70, 1., d.y)); gl_FragColor = vec4(0., 0., 0., a * e); }' })); m.visible = false; line.add(m); return m; };
  const sheetsOf = [], pool = Array.from({ length: PMAX + 1 }, () => { const s = shade(), p = paper(); return { s, p }; }), old = kit.before();
  const FULL = () => ({ x: 0, y: 0, w: PW, h: 216 });
  function develop(i) { if (prints[i] || !ready(HOLES[i].t)) return; const rt = new T.WebGLRenderTarget(PW, 216, { ...opts, depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), was = size.w; set(HOLES[i].t + .03, FULL(), PW, 216); post.flash = .12; R.setRenderTarget(small); R.setClearColor(0x777777, 1); R.clear(); R.render(world, cam); develop_(small, rt, 0, HOLES[i].t, .5); prints[i] = rt; }
  const ready = (t) => Object.values(sheets).every((s) => s.map.userData.here || t < NEED[s.n][0] || t > NEED[s.n][1]) && land.userData.here && (hills.userData.here || t > 121);
  function develop_(from, to, open, t, grain) { const u = plate.material.uniforms; u.uS.value = from.texture; u.uOpen.value = open; u.uFlash.value = post.flash; u.uGain.value = ss(WIND + 2, D2, t); u.uStill.value = post.still; u.uNight.value = post.night; u.uSeed.value = Math.floor(t * 12) % 97 + 1; u.uGrain.value = grain; u.uRes.value.set(to ? to.width : size.px, to ? to.height : size.py).multiplyScalar(1 / (to ? 1 : Math.max(.7, size.py / 1138))); R.setRenderTarget(to); R.render(post2, ocam); }

  // the line runs over a pulley: with every flash it moves on by one print
  function hang(tt, f) {
    for (const q of pool) q.s.visible = q.p.visible = false; const g = []; const rope = tt < IMP + 6 || tt > WIND - .7; if (!rope) return g;
    const early = tt < IMP + 6, from = early ? 0 : HOLES.findIndex((h) => h.late), n = holesBy(tt), s = V.s * .5 + .5 * Math.min(f.safe.w / 7.55, f.safe.h / 3.0), fs = f.safe, tall = size.w < size.h, S = Math.min(fs.w / (tall ? 4.35 : 7.55), fs.h / (tall ? 3.6 : 3.0)), pw = S * (tall ? .74 : .80), gap = pw * 1.13, asp = PW / 216, ph = pw * (1 / asp) + 0, X0 = fs.x + fs.w / 2 + S * (tall ? 1.6 : 3.22), Y0 = fs.y + fs.h * (tall ? .10 : .035) + (tall ? 60 : 6);
    const cur = n - 1, adv = (h) => out3((tt - h.to) / .26), moved = cur >= from && HOLES[cur] ? adv(HOLES[cur]) : 0, sway = N.last('bass_floor', tt), sw = sway ? sway.v * Math.exp(-sway.age / .4) : 0, list = [];
    for (let i = Math.max(from, n - PMAX); i < n; i++) list.push(i); const pos = (i) => { const k = (n - 1 - i) - (1 - moved); return [X0 - Math.max(0, k) * gap, k]; };
    const shiver = tt < IMP || tt > D2 ? N.hit('hats/hat', tt, .05) : 0, ropeY = (x) => { const u = (x - fs.x) / fs.w; return Y0 + (1 - u) * S * .17 + 4 * u * (1 - u) * S * .07 * (1 + .25 * sw); };
    const crash = tt - IMP; let used = 0;
    const show = (tex, dec, x, y, w, h, r, light, alpha = 1, shadow = .28) => { const q = pool[used++]; if (!q) return; q.p.visible = q.s.visible = true; q.p.position.set(x, size.h - y, 0); q.p.scale.set(w, h, 1); q.p.rotation.z = r; const u = q.p.material.uniforms; u.map.value = tex; u.uDec.value = dec; u.uLight.value = light; u.uAlpha.value = alpha; const bw = Math.min(.03 * w, 16 + .012 * w); u.uB.value.set(bw / w, bw / h); q.s.position.set(x + w * .012 + 4, size.h - y - h * .03 - 5, 0); q.s.scale.set(w * 1.12, h * 1.14, 1); q.s.rotation.z = r; q.s.material.uniforms.a.value = shadow * alpha; q.p.renderOrder = used * 2 + 1; q.s.renderOrder = used * 2; };
    // the scene before this one: photographed, printed, and hung up first
    const e = f.enter, count = list.length, kOld = count ? (n - 1 - list[0]) - (1 - moved) + 1 : 0, xo = X0 - kOld * gap, pe = Math.min(pw, pw * 1.0 * size.w / size.h), oh = pe * size.h / size.w;
    const fresh = tt < IMP ? n <= 8 : n - from <= 9; if (fresh || e < 1) {
      let k = 0; const J = 9; for (let i = 0; i < J; i++) k += out3((e - .038 - i * .0365) / .016) / J; const ez = k * k * (3 - 2 * k), w = Math.exp(mix(Math.log(size.w), Math.log(pe), ez)), y1 = ropeY(xo) + oh / 2 + 4, dr = -.05 * Math.sin(ez * Math.PI) - .02 * Math.sin(k * 30) * (1 - k) + .012 * Math.sin(tt * 1.3) * k;
      if (crash < 0 || crash > 6) { if (xo > -pw) { show(old.texture, 1, mix(size.w / 2, xo, ez ** 1.5), mix(size.h / 2, y1, ez), w, w * size.h / size.w, dr, 1 + 1.2 * Math.exp(-Math.abs(e - .036) / .008) * (e < .999 ? 1 : 0)); if (e > .3) g.push([xo, ropeY(xo), pe]); } }
      else throwOut(old.texture, 1, xo, ropeY(xo) + oh / 2, pe, oh, 9);
    }
    function throwOut(tex, dec, x, y, w, h, i) { const f_ = slowIn(tt), a = (i * 2.4) % 6.28, dx = (x - (fs.x + fs.w / 2)) * .5 + Math.cos(a) * S * .7, dy = Math.sin(a) * S * .8 + S * .35, far = crash * .05; show(tex, dec, x + dx * (f_ + far), y + dy * (f_ + far) - crash * crash * S * .02, w * (1 + .5 * f_), h * (1 + .5 * f_), (Math.sin(i * 5.1) * .9) * f_ + crash * .05 * Math.cos(i * 3), 1 - .1 * f_, 1 - ss(3.2, 5.6, crash)); }
    list.forEach((i) => {
      const rt = prints[i], h = HOLES[i]; if (!rt || tt < h.to - .001) return; const [x, k] = pos(i), y = ropeY(x) + ph / 2 + 4, r = .02 * Math.sin(i * 2.7) + .03 * sw * Math.sin(tt * 6 + i) + .010 * shiver * (i % 2 ? 1 : -1); if (x < -pw) return;
      if (crash >= 0 && crash < 6) { throwOut(rt.texture, 0, x, y, pw, ph, i); return; }
      if (i === n - 1 && moved < 1) { const u = moved, w = mix(pw * 2.9, pw, u); show(rt.texture, 0, mix(fs.x + fs.w * .56, x, u), mix(fs.y + fs.h * .34, y, u) - Math.sin(u * Math.PI) * S * .2, w, w / asp, mix(-.1, r, u), 1.05); } else show(rt.texture, 0, x, y, pw, ph, r, 1);
      if (moved > .8 || i < n - 1) g.push([x, ropeY(x), pw]);
    });
    return { pegs: g, ropeY, fs, broken: crash >= 0 && crash < 6, S, on: tt < IMP ? 1 : out3((f.enter - .3) / .1) * ss(WIND, WIND + .4, tt) };
  }

  // ------------------------------------------------------------------ the photographer's words, scratched into the plate
  const inkRnd = kit.random(5), WORDS = N.lines.map((l) => l.words.map((w) => word(w[2], inkRnd))), PLACE = [{ box: [.10, .30, .80, .40], hold: .10, rows: 1 }, { box: [.28, .22, .44, .40], hold: .8, tilt: -.05, rows: 1 }, { box: [.06, .80, .88, .16], hold: 1.5, rows: 1, burst: 1 }, { box: [.05, .05, .90, .34], hold: 1.9, rows: 2, air: 1 }, { box: [.10, .79, .80, .16], hold: .75, rows: 1 }, { box: [.16, .80, .68, .17], hold: 1.6, rows: 1 }];
  function say(tt, f) {
    const l = N.line(tt, 2.5); if (!l) return; const p = PLACE[l.i]; if (tt > l.to + p.hold) return; const W_ = WORDS[l.i], fs = f.safe, tall = fs.w < fs.h, rowsMax = tall ? 4 : p.rows; let box = tall ? [.05, p.box[1] > .6 ? .78 : Math.max(.13, p.box[1]), .90, p.box[1] > .6 ? .20 : .4] : p.box; const bw = fs.w * box[2], bh = fs.h * box[3]; let best = null;
    for (let rows = 1; rows <= rowsMax; rows++) { const total = W_.reduce((s, w) => s + w.w + .75, 0), R_ = [[]]; let x = 0; W_.forEach((w, i) => { if (x > 0 && x + w.w * .5 > total / rows * R_.length && R_.length < rows) R_.push([]); R_.at(-1).push(i); x += w.w + .75; }); const widest = Math.max(...R_.map((r) => r.reduce((s, i) => s + W_[i].w + .75, -.75))), h = Math.min(bw / (widest + .4), bh / (2.75 * R_.length), fs.h * .085); if (!best || h > best.h) best = { h, R_ }; }
    const { h, R_ } = best, fade = 1 - ss(l.to + p.hold - .25, l.to + p.hold, tt), top = fs.y + fs.h * box[1] + (bh - R_.length * 2.75 * h) / 2; c2.save(); if (p.tilt) { const X = fs.x + fs.w / 2, Y = top + bh / 2; c2.translate(X, Y); c2.rotate(p.tilt); c2.translate(-X, -Y); }
    R_.forEach((r, j) => { const w = r.reduce((s, i) => s + W_[i].w + .75, -.75) * h; let x = fs.x + fs.w * box[0] + (bw - w) / 2; for (const i of r) { const u = cl(l.words[i].on * 1.0 + (tt > l.words[i].to ? 1 : 0)), age = tt - l.words[i].from; c2.save(); let y = top + j * 2.75 * h + 2.02 * h; if (p.air) { const cx = x + W_[i].w * h / 2; c2.translate(cx, y + h * .35 * Math.sin(i * 1.9 + tt * .35)); c2.rotate(.07 * Math.sin(i * 2.3 + tt * .22)); c2.translate(-cx, -y); } if (p.burst && tt > IMP) { const q = tt - IMP, k = slowIn(tt), cx = x + W_[i].w * h / 2, dx = cx - fs.x - fs.w / 2; c2.translate(cx + dx * .35 * k, y - h * (1.5 + 2.2 * Math.abs(Math.sin(i * 2.7))) * k - q * h * .5); c2.rotate((.5 * Math.sin(i * 3.1 + 1)) * k); c2.scale(1 + .35 * k, 1 + .35 * k); c2.translate(-cx, -y); } if (l.i === 1) { const z = 1 + .5 * Math.exp(-age / .07); const cx = x + W_[i].w * h / 2; c2.translate(cx, y); c2.scale(z, z); c2.translate(-cx, -y); } scratch(c2, W_[i], x, y, h, u, fade, post.flash > .28); c2.restore(); x += (W_[i].w + .75) * h; } }); c2.restore();
  }

  function overlay(tt, f, L) {
    c2.setTransform(size.k, 0, 0, size.k, 0, 0); c2.clearRect(0, 0, size.w, size.h); const fs = f.safe;
    if (L.pegs && L.on > .01) { c2.strokeStyle = `rgba(32,28,24,${.9 * L.on})`; c2.lineWidth = Math.max(1.5, L.S * .009); c2.beginPath(); if (!L.broken) { c2.moveTo(-10, L.ropeY(-10)); for (let x = 0; x <= size.w + 30; x += 30) c2.lineTo(x, L.ropeY(x)); c2.stroke();
      for (const [x, y, w] of L.pegs) for (const d of [-.36, .36]) { const X = x + d * w, q = L.S * .014; c2.fillStyle = '#c9b48a'; c2.strokeStyle = 'rgba(30,24,18,.8)'; c2.lineWidth = 1; c2.beginPath(); c2.rect(X - q, y - q * 2.6, q * 2, q * 6); c2.fill(); c2.stroke(); } } }
    const h = holeAt(tt); if (h >= 0 && tt >= D1) { const a = HOLES[h].last ? cl((tt - HOLES[h].t) / .02) : 1, m = Math.min(fs.w, fs.h), i = m * .022, w = m * .026; c2.fillStyle = `rgba(8,7,6,${.5 * a})`; c2.beginPath(); c2.rect(0, 0, size.w, size.h); c2.rect(fs.x + i, fs.y + i, fs.w - 2 * i, fs.h - 2 * i); c2.fill('evenodd'); c2.strokeStyle = `rgba(243,239,228,${a})`; c2.lineWidth = w; c2.strokeRect(fs.x + i, fs.y + i, fs.w - 2 * i, fs.h - 2 * i); }
    say(tt, f);
  }

  // ------------------------------------------------------------------ warm up, then every picture
  set(1, safe, size.w, size.h); await kit.warm(R, world, cam, big);
  const resize = () => { big.setSize(size.px, size.py); layout(); for (let i = 0; i < prints.length; i++) { prints[i]?.dispose(); prints[i] = null; } };
  return {
    draw(f) {
      const tt = cl(f.t, 0, N.length - .001), n = holesBy(tt); let made = 0;
      for (let i = n - 1; i >= Math.max(0, n - PMAX); i--) if (!prints[i] && (HOLES[i].t > WIND) === (tt > IMP + 6) && (tt >= HOLES[i].to - .3 || made === 0)) { develop(i); made++; }
      const open = tt < D1 ? 1 : 0; set(tt, f.safe, size.w, size.h);
      if (open) { const u = plate.material.uniforms, lev = N.level('opening', tt), v = tt < 2.05 ? tt : 2.05 + .21 * (1 - Math.exp(-(tt - 2.05) / .16)); u.uX.value.set(.05 * Math.sin(v * 5.2) + .02 * lev * Math.sin(v * 23), .02 * Math.cos(v * 7.1), .05 * Math.sin(v * 3.3), .03 * Math.sin(v * 9.)); u.uLev.value = .5 + .5 * Math.sin(v * 9.42); u.uFit.value = (size.w / size.h) / (16 / 9); post.flash = 1.2 * ss(D1 - .06, D1, tt) + .5 * Math.exp(-tt / .1); post.night = ss(2.05, 2.5, tt); }
      if (tt >= D1 && tt < D1 + .6) post.flash = Math.max(post.flash, 1.2 * Math.exp(-(tt - D1) / .1));
      R.setRenderTarget(big); R.setClearColor(0x777777, 1); R.clear(); if (!open) R.render(world, cam);
      develop_(big, null, open, tt, 1); const L = hang(tt, f); px.right = size.w; px.top = size.h; px.updateProjectionMatrix(); R.setRenderTarget(null); R.render(line, px); overlay(tt, f, L);
    },
    size: resize,
    end() { big.dispose(); small.dispose(); for (const p of prints) p?.dispose(); },
  };
}
