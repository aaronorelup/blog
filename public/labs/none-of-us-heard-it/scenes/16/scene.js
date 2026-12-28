// Press One. A supermarket belt at eye level; behind it, out of focus, somebody in a yellow coat.
// The kick is the belt's motor, every sung word is a packet, a beep is a tin without a name. What is where, and when: plan.js.
import { makeBack, HER, PLATE } from './back.js';
import { makePacks, makeRoom } from './packs.js';
import { makePlan, smooth, at, ST, BAR } from './plan.js';
import { drawDots, COLS } from './dots.js';
export const arrives = 'own';
const mix = (a, b, x) => a + (b - a) * x, c01 = (x) => Math.max(0, Math.min(1, x)), D = 9, EYE = 1.42;
// the seconds of the message everything hangs on
const HAND = 150.45, SHARP = 152.0, HAPPY = 152.75, CLICK = 160.0, PICK = 215.5;
// from this second she is a film
const WAIT = 156.6;

export default async function scene({ root, kit, size, safe, song, signal }) {
  const N = await kit.notes(), { THREE, renderer } = await kit.three({ antialias: true });
  await Promise.all(Object.entries({ value: 'f-value.woff2', happy: 'f-happy.woff2', so: 'f-so.woff2', to: 'f-to.woff2', me: 'f-me.woff2', hand: 'f-hand.woff2', up: 'f-up.woff2', still: 'f-still.woff2', had: 'f-had.woff2', yeah: 'f-yeah.woff2', nobody: 'f-nobody.woff2', sorry: 'f-sorry.woff2', see: 'f-see.woff2' }).map(([n, file]) => kit.font(n, file)));
  const plan = makePlan(N, kit.random), back = await makeBack(kit, THREE), P = (await kit.breathe(), makePacks(kit, THREE)), things = await kit.sheet('things'), wait = await kit.film('hold.mp4', { loop: true });
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 2, 1, 60); cam.position.set(0, EYE, D); cam.matrixAutoUpdate = true;
  await kit.breathe(); const room = makeRoom(THREE, renderer); S.environment = room.texture;
  const sun = new THREE.DirectionalLight('#fffbef', .9); sun.position.set(-2, 7, 5); S.add(sun);
  const glow = new THREE.PointLight('#5affd8', 0, 9, 1.6); S.add(glow);
  const own = [], keep = (x) => (own.push(x), x), flat = (o) => keep(new THREE.MeshBasicMaterial({ toneMapped: false, ...o }));

  // ---- the checkout ----
  const desk = new THREE.Group(); S.add(desk);
  const bc = P.sheet(1024, 256), b2 = bc.getContext('2d'), rr = kit.random(3); b2.fillStyle = '#212326'; b2.fillRect(0, 0, 1024, 256); for (let i = 0; i < 1024; i += 64) { b2.fillStyle = (i / 64) % 2 ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.10)'; b2.fillRect(i, 0, 64, 256); b2.fillStyle = 'rgba(0,0,0,.45)'; b2.fillRect(i, 0, 5, 256); b2.fillStyle = 'rgba(255,255,255,.10)'; b2.fillRect(i + 5, 0, 3, 256); } for (let i = 0; i < 160; i++) { b2.fillStyle = `rgba(${rr() < .7 ? '210,215,220' : '0,0,0'},${.02 + rr() * .07})`; b2.fillRect(rr() * 1024, rr() * 256, 10 + rr() * 130, 1 + rr() * 3); }
  const bt = P.tex(bc); bt.wrapS = THREE.RepeatWrapping; bt.repeat.set(6, 1); const belt = new THREE.Mesh(keep(new THREE.PlaneGeometry(36, 2.55)), P.std({ map: bt, roughness: .55, metalness: .1 }, .8)); belt.rotation.x = -Math.PI / 2; belt.position.z = -.48; desk.add(belt);
  const bar3 = (h, d, y, z, m) => { const q = new THREE.Mesh(keep(new THREE.BoxGeometry(36, h, d)), m); q.position.set(0, y, z); desk.add(q); return q; }, trim = P.std({ color: '#b9bec2', metalness: 1, roughness: .34 }, 1.1), cream = P.std({ color: '#c9c2ae', roughness: .6 });
  bar3(.09, .10, .0, .84, trim); bar3(.10, .08, .02, -1.80, trim); bar3(.34, .05, -.2, .87, cream); bar3(.05, .70, -.345, 1.22, trim); bar3(.10, .05, -.30, 1.58, trim); bar3(3, .05, -1.86, 1.56, P.std({ color: '#5a1f22', roughness: .5 }));
  const ledge = new THREE.Group(); { const m = new THREE.Mesh(keep(new THREE.BoxGeometry(36, .07, .95)), trim), n = new THREE.Mesh(keep(new THREE.BoxGeometry(36, .16, .05)), trim); m.position.set(0, -.035, 0); n.position.set(0, -.05, .48); ledge.add(m, n); } S.add(ledge);
  // the bar that parts one customer's shopping from the next: it slaps down on the snare
  const divider = new THREE.Group(), dg = keep(new THREE.CylinderGeometry(.17, .17, 2.3, 3)); { const m = new THREE.Mesh(dg, P.std({ color: '#d7261e', roughness: .38 }, 1.2)); m.rotation.x = Math.PI / 2; m.rotation.y = 0; m.position.set(0, .085, 1.15); divider.add(m); } divider.position.set(0, 0, -1.6);
  // shadows where things stand
  const MAXS = 90, sg = keep(new THREE.InstancedBufferGeometry()); sg.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, .5, .5, 0, .5, -.5, 0, -.5, .5, 0, -.5], 3)); sg.setIndex([0, 1, 2, 1, 3, 2]); const sa = new THREE.InstancedBufferAttribute(new Float32Array(MAXS * 4), 4), sb = new THREE.InstancedBufferAttribute(new Float32Array(MAXS * 2), 2); sg.setAttribute('a', sa); sg.setAttribute('b', sb);
  const shade = new THREE.Mesh(sg, keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute vec4 a;attribute vec2 b;varying vec2 v;varying float s;void main(){v=position.xz*2.;s=b.x;gl_Position=projectionMatrix*viewMatrix*vec4(a.x+position.x*a.z,b.y+.006,a.y+position.z*a.w,1.);}', fragmentShader: 'varying vec2 v;varying float s;void main(){float d=length(pow(abs(v),vec2(1.6)));gl_FragColor=vec4(0.,0.,0.,s*(1.-smoothstep(.25,1.,d)));}' }))); shade.frustumCulled = false; shade.renderOrder = 1; S.add(shade); let shades = 0;
  const shadow = (x, y, z, w, d, h, floor = 0) => { if (shades >= MAXS) return; const k = c01(1 - h / 1.6), g = 1 + h * .5; sa.setXYZW(shades, x + .03, z, w * 1.42 * g, d * 1.5 * g); sb.setXY(shades++, .62 * k * k, floor); };

  // ---- the till's display ----
  const till = new THREE.Group(), tc = P.sheet(1230, 210), t2 = tc.getContext('2d'), tt = P.tex(tc); { const shell = P.carton(5.0, 1.12, .55, (c, w, h) => { c.fillStyle = '#d5cfbf'; c.fillRect(0, 0, w, h); c.fillStyle = '#17191a'; c.beginPath(); c.roundRect(w * .025, h * .10, w * .95, h * .80, 26); c.fill(); }, '#c9c3b2', .06, .6); shell.position.y = -.56; const face = new THREE.Mesh(keep(new THREE.PlaneGeometry(4.62, 4.62 * 210 / 1230)), flat({ map: tt })); face.position.z = .283; const pole = new THREE.Mesh(keep(new THREE.CylinderGeometry(.11, .11, 8, 20)), trim); till.add(shell, face); till.userData = { pole }; } S.add(till); const pole = till.userData.pole; S.add(pole);
  let shown = ''; const say = (rows) => { const k = JSON.stringify(rows); if (k === shown) return; shown = k; drawDots(t2, 1230, 210, rows); tt.needsUpdate = true; };

  // ---- cut-out things from photographs ----
  const photos = flat({ map: things.texture, transparent: true, alphaTest: .03 }), photo = (n, tall) => { const q = things.at(n), m = things.plane(n, tall / q.tall, photos); m.size = [q.wide * tall / q.tall, tall, .3]; m.flatOne = true; return m; };
  // ---- the card on the flowers ----
  const cc = P.sheet(640, 330), c2 = cc.getContext('2d'); c2.fillStyle = '#fffdf4'; c2.beginPath(); c2.roundRect(4, 4, 632, 322, 14); c2.fill(); c2.strokeStyle = '#e4a7b5'; c2.lineWidth = 6; c2.beginPath(); c2.roundRect(22, 22, 596, 286, 8); c2.stroke(); P.word(c2, "I'm sorry", 'sorry', 56, 66, 528, 190, '#1c2b6e');
  const card = () => { const m = new THREE.Mesh(cardG, cardM); m.size = [1.9, .98, .02]; return m; }, cardG = keep(new THREE.PlaneGeometry(1.9, .98)), cardM = flat({ map: P.tex(cc), transparent: true });
  // ---- the red line that reads a tin ----
  const lt = P.sheet(256, 64), l2 = lt.getContext('2d'), lg = l2.createLinearGradient(0, 0, 0, 64); lg.addColorStop(0, 'rgba(255,0,0,0)'); lg.addColorStop(.42, 'rgba(255,20,10,.35)'); lg.addColorStop(.5, 'rgba(255,190,170,1)'); lg.addColorStop(.58, 'rgba(255,20,10,.35)'); lg.addColorStop(1, 'rgba(255,0,0,0)'); l2.fillStyle = lg; l2.fillRect(0, 0, 256, 64);
  const beam = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, .34)), flat({ map: P.tex(lt), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false })); beam.renderOrder = 20; S.add(beam);
  // ---- what a jar of honey does to the air when its note sounds ----
  const hc = P.sheet(128, 128), hx = hc.getContext('2d'), hg = hx.createRadialGradient(64, 64, 6, 64, 64, 64); hg.addColorStop(0, 'rgba(255,190,70,.85)'); hg.addColorStop(.35, 'rgba(255,150,30,.32)'); hg.addColorStop(1, 'rgba(255,120,0,0)'); hx.fillStyle = hg; hx.fillRect(0, 0, 128, 128);
  const halo = new THREE.InstancedMesh(keep(new THREE.PlaneGeometry(3.4, 3.4)), flat({ map: P.tex(hc), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 8), honey = new THREE.PointLight('#ffb040', 0, 7, 1.5), M4 = new THREE.Matrix4(); halo.frustumCulled = false; halo.renderOrder = 5; S.add(halo, honey); for (let i = 0; i < 8; i++) halo.setColorAt(i, new THREE.Color(0, 0, 0));
  // ---- the last picture of the scene before, as one more packet on the belt ----
  const old = kit.before(), last = new THREE.Mesh(keep(new THREE.BoxGeometry(1, 1, 1)), [0, 1, 2, 3, 4, 5].map((i) => i === 4 ? flat({ map: old.texture }) : P.std({ color: '#b98a57', roughness: .8 }))); last.visible = false; S.add(last);

  // ---- every load gets its things ----
  const roles = { crisps: 1.2, rice: 1.06, milk: 1.36, loaf: .47 }, fall = .27;
  const phone = photo('phone', 1.45), hand = photo('hand', 2.4);
  const pc = P.sheet(160, 124), p2 = pc.getContext('2d'); p2.fillStyle = '#c2f59a'; p2.fillRect(0, 0, 160, 124); p2.fillStyle = '#1d3305'; p2.font = '800 38px value'; p2.textAlign = 'center'; p2.fillText('UNKNOWN', 80, 54); p2.fillText('NUMBER', 80, 98);
  const screen = new THREE.Mesh(keep(new THREE.PlaneGeometry(.482, .374)), flat({ map: P.tex(pc) })); screen.position.set(.009, 1.012, .004); phone.add(screen);
  const melon = P.melon; S.add(melon); S.add(phone, hand);
  await kit.warm(renderer, S, cam); const stock = new THREE.Group(); for (const g of [...Object.values(P.W), ...P.T, P.jar(), P.eggs(), card(), photo('crisps', 1)]) stock.add(g); S.add(stock); await kit.warm(renderer, S, cam); S.remove(stock);
  const fills = (N.parts['perc/sent'] ?? []).map((n, i, L) => { let k = 0; while (i - k > 0 && n[0] - L[i - k - 1][0] < 6 * ST && Math.floor(L[i - k - 1][0] / BAR) === Math.floor(n[0] / BAR)) k++; return { t: n[0], k }; });
  for (const o of plan.L) {
    const g = o.g = new THREE.Group(); g.visible = false; S.add(g); o.things = []; const r = o.r, put = (m, q) => { g.add(m); const x = { m, w: m.size[0], h: m.size[1], d: m.size[2], s: 1, ...q }; o.things.push(x); return x; };
    for (const q of o.front) { if (q.w === "I'M" || q.w === 'SORRY') continue; const m = P.clone(P.W[q.w]); q.x = put(m, { kind: 'word', q }); }
    if (o.front[0]?.w === "I'M") { const f = put(photo('flowers', 2.05), { kind: 'flowers', q: o.front[0], x: -.24, z: -.1 }); put(card(), { kind: 'card', q: o.front[1], x: -.62, z: .30 }); o.sorry = f; }
    o.top.forEach((q, i) => { const m = P.clone(P.W[q.w]); q.x = put(m, { kind: 'top', q, i, s: q.can ? .86 : q.w === 'NOBODY' ? .9 : q.w === 'LOOKED' ? .56 : .60 }); });
    // behind the words: crisps for her breath, rice for her laugh, eggs for the t, and whatever a kick drops
    if (o.much) {
      const cast = o.mode === 'phone' ? [] : ['crisps', 'eggs', 'rice', 'loaf', 'milk'].slice(0, Math.min(5, 1 + o.much)), L = [-3.75, -2.65, -1.6, -.55], Rr = [2.55, 3.65], spots = r() < .5 ? [L[0], .95, L[2], Rr[0], L[3]] : [L[2], .95, L[0], Rr[1], L[1]];
      const down = (i) => (o.bar === 90 ? { land: at(90, [0, 4, 8, 12, 14][i % 5]) + .002 } : {}); cast.forEach((n, i) => put(n === 'eggs' ? P.eggs() : photo(n, roles[n]), { kind: n, x: spots[i] + (r() - .5) * .25, z: -.92 - i * .02, ...down(i) }));
      if (o.much > 3) for (const x of [-1.05, 1.75]) put(P.jar(), { kind: 'jar', x: x + r() * .2, z: -.86, ...down(x > 0 ? 3 : 1) });
      const flowers = plan.L.filter((q) => q.i < o.i && q.front[0]?.w === "I'M").length; for (let i = 0; i < Math.min(3, flowers); i++) put(photo('flowers', 1.62), { kind: 'bunch', x: [-3.1, 3.2, -4.0][i], z: -1.1 - i * .03 });
      const places = [-3.2, 3.1, -2.1, 2.2, -1.1, -4.0, 4.0, -.2], high = o.much > 4; if (o.much > 2) places.forEach((x, i) => { if (high || i < 4) { const k = P.T[Math.floor(r() * P.T.length)]; o.base ??= {}; o.base[i] = k.size[1]; put(P.clone(k), { kind: 'tin', x, z: -1.42, ...down(i) }); if (o.much > 5 && i < 7) { const q = P.T[Math.floor(r() * P.T.length)]; put(P.clone(q), { kind: 'tin', x: x + (r() - .5) * .12, z: -1.42, y: o.base[i] }); o.base[i] += q.size[1]; } } });
      o.kicks.slice(0, 8).forEach((t, i) => put(P.clone(P.T[Math.floor(r() * P.T.length)]), { kind: 'kick', x: places[i], z: -1.42, y: o.base?.[i] ?? 0, land: t, turn: (r() - .5) * .8 }));
    }
    if (o.mode === 'air') {
      const G = N.parts.glass; for (let i = 0; i < 8; i++) put(P.jar(), { kind: 'note', x: -3.5 + i, z: .1, notes: G.filter((_, k) => k % 8 === i), s: 1.1 });
      [['crisps', 3.4, 1.75], ['eggs', 2.1, 2.45], ['rice', -.1, 2.0], ['loaf', 4.1, .45]].forEach(([n, x, y], i) => put(n === 'eggs' ? P.eggs() : photo(n, roles[n]), { kind: 'float', x, z: -1.1, up: y, i }));
      [0, 1, 3, 4].forEach((k, i) => put(P.clone(P.T[k]), { kind: 'float', x: [-3.9, .75, 3.0, -2.4][i], z: -1.4, up: [.5, 2.6, .35, 1.35][i], i: i + 5 }));
      ['SO', 'ME'].forEach((w, i) => put(P.clone(P.W[w]), { kind: 'float', x: [-1.5, 4.2][i], z: -1.2, up: [.9, 2.3][i], i: i + 11, back: true }));
    }
  }
  const mine = new THREE.Group(); mine.add(divider); S.add(mine);

  // ---- drawing out of focus: the belt goes soft when she gets sharp ----
  const rt = new THREE.WebGLRenderTarget(16, 16, { samples: 4, type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), sU = { t: { value: rt.texture }, r: { value: new THREE.Vector2() }, l: { value: 0 }, top: { value: 1 } };
  const soft = new THREE.Mesh(keep(new THREE.PlaneGeometry(2, 2)), keep(new THREE.ShaderMaterial({ uniforms: sU, transparent: true, depthTest: false, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 v;uniform float top;void main(){v=vec2(position.x,position.y*.5*top+.5*top)*vec2(.5,1.)+vec2(.5,0.);gl_Position=vec4(v*2.-1.,0.,1.);}',
    fragmentShader: 'varying vec2 v;uniform sampler2D t;uniform vec2 r;uniform float l;void main(){vec4 c=vec4(0.);for(int i=0;i<6;i++){float a=float(i)*2.39996,q=sqrt((float(i)+.5)/6.);c+=textureLod(t,v+vec2(cos(a),sin(a))*q*r,l);}gl_FragColor=c/6.;\n#include <colorspace_fragment>\n}' }))); soft.frustumCulled = false;
  const B = new THREE.Scene(), Q = new THREE.Scene(); B.add(back.mesh); Q.add(soft); renderer.autoClear = false; renderer.setClearColor(0, 0);
  const sizeRT = () => rt.setSize(size.px, size.py); sizeRT(); renderer.initRenderTarget?.(rt);
  S.add(stock); renderer.setRenderTarget(rt); await renderer.compileAsync(S, cam); await kit.breathe(); renderer.render(S, cam); renderer.setRenderTarget(null); S.remove(stock); await kit.breathe(); await kit.warm(renderer, Q, cam);          // three.js needs its own programs for a picture that is not the screen: made here, or the belt stands still when it goes soft

  // ---- where things are in this window ----
  function frame(s) {
    const a = s.w / s.h, two = 1 - smooth(.75, 1.02, a), thin = 1 - smooth(420, 700, s.w), U = Math.min(s.w / mix(8.15, 4.35, two), s.h / mix(3.4, 6.9, two)), yb = s.y + s.h - .72 * U, x0 = s.x + s.w / 2;
    const v = { two, thin, U, yb, x0, half: Math.max(x0, size.w - x0) / U, top: yb / U, pitch: Math.max(mix(8.7, 5.3, two), (Math.max(x0, size.w - x0) / U) + mix(4.4, 2.6, two)) };
    const tw = s.w * mix(.375, .90, thin), ty = s.y + Math.max(.115 * s.h, mix(100, 70, thin)); v.till = { w: tw, x: s.x + mix(.035 * s.w, (s.w - tw) / 2, thin), y: ty, h: tw * 1.12 / 5 };
    const pt = yb - mix(1.30, 2.45, two) * U, ht = mix(s.y + .045 * s.h, v.till.y + v.till.h + 6, thin); v.herS = (pt + 14 - ht) / (HER.chest - HER.top); v.herY = ht - HER.top * v.herS; v.herX = s.x + s.w * mix(.645, .53, thin) - HER.face[0] * v.herS; v.vp = [s.x + s.w * .54, yb - 1.27 * U];
    v.sA = Math.max(v.vp[0] / (PLATE.vu * PLATE.w), (size.w - v.vp[0]) / ((1 - PLATE.vu) * PLATE.w), v.vp[1] / (PLATE.vv * PLATE.h)) * 1.005; return v;
  }
  const world = (v, x, y, z) => [(x - v.x0) / v.U * (D - z) / D, EYE + ((v.yb - y) / v.U - EYE) * (D - z) / D];
  // the packets of one line side by side; in a narrow window in two rows
  function row(L, wide) { const gap = .10, w = L.reduce((a, x) => a + x.w, 0) + gap * (L.length - 1), k = Math.min(1, wide / w); let x = -w * k / 2; return L.map((q) => { const c = x + q.w * k / 2; x += (q.w + gap) * k; return [c, k]; }); }
  for (const o of plan.L) { const L = o.things.filter((x) => x.kind === 'word'); if (o.mode === 'message') { const n = plan.L[o.i + 1].things.filter((x) => x.kind === 'word'); const one = row(n, 7.75), h = Math.ceil(n.length / 2), A = row(n.slice(0, h), 4.1); L.forEach((x, i) => { x.one = one[i]; x.two = [...A[i], 1]; }); continue; }
    const one = row(L, 7.75), h = L.length > 4 ? Math.ceil(L.length / 2) : L.length, A = row(L.slice(0, h), 4.1), C = row(L.slice(h), 4.1); L.forEach((x, i) => { x.one = one[i]; x.two = i < h ? [...A[i], L.length > 4 ? 1 : 0] : [...C[i - h], 0]; }); }

  // ---- the light in the shop ----
  const stepsAll = N.parts.steps.filter((n) => n[0] < 151.2).length;
  function light(t) {
    let reach = 2, lampL = 1, pool = 0, warm = 1, dusk = .015, near = 1;
    if (t < at(8)) { const k = t < at(4) ? 0 : Math.min(4, Math.floor((t - at(4)) / BAR) + 1), e = t < at(4) ? 1 : smooth(0, .35, (t - at(4)) % BAR), R = [.10, .26, .46, .80, 2]; reach = mix(R[Math.max(0, k - 1)], R[k], e); near = mix(.22, 1, c01((reach - .1) / 1)); dusk = .05; }
    const fl = N.hit('organ', t, .11), ch = N.parts.organ, o = N.last('organ', t); let flash = fl * .85, rowZ = .9 + ((o ? Math.floor(o.i / 5) : 0) * 3 % 5) * .95;
    if (t > 128 && t < CLICK + 3.64) { const n = N.count('steps', Math.min(t, 151.2)), age = N.last('steps', Math.min(t, 151.2))?.age ?? 9, z = (k) => .78 + 5.4 * k / stepsAll, R = (k) => 1 / z(k) - .12; reach = n ? mix(R(n - 1), R(n), c01(age / .06)) : 2; pool = smooth(131, 146, t); near = mix(1, .30, smooth(129.5, 142, t)); dusk = .03; if (t > 151) { lampL = 0; } if (t > at(89)) { const k = smooth(at(89), at(90) - .1, t); reach = mix(.05, 1.0, k * k); lampL = k; near = mix(.30, .7, k); } }
    warm = t < 127 ? 1 : t < CLICK + 3.64 ? 1 - smooth(127, 134, t) : t < at(90) + .02 ? 0 : t < at(106) ? .42 : mix(.42, .08, smooth(at(106), at(114), t)); if (t >= at(90)) { pool = mix(.55, .95, smooth(at(110), at(115), t)); lampL = .62; }
    if (t > at(114)) { const k = Math.min(3, Math.floor((t - at(114)) / (BAR / 2))), R = [2, .8, .45, .22]; reach = R[k]; near = [1, .7, .5, .36][k]; dusk = .03; if (t > PICK) { const q = smooth(PICK + .1, PICK + .5, t); reach = mix(.22, 2, q); near = mix(.36, 1, q); } }
    { const k = smooth(80.0, 82.0, t) * (1 - smooth(94.1, 94.545, t)); lampL *= 1 - .52 * k; near *= 1 - .40 * k; }
    const breath = .92 + .08 * Math.sin(t * 2 * Math.PI / (BAR * 4)); return { reach, lampL: lampL * breath * (t < 127 ? .95 : 1), pool, warm, dusk, near: near * (1 + fl * .28), flash, rowZ };
  }
  // ---- how she moves ----
  function woman(t) {
    const b = N.beat(t), party = t < 128 ? smooth(at(6), at(12), t) : 0, q = N.section(t), fast = q === 'organ, full' || q === 'top deck' ? 2 : 1; let arm = party * .34 * Math.sin(b * Math.PI / 2 * fast), rot = party * .035 * Math.sin(b * Math.PI / 4 + 1), dx = party * 16 * Math.sin(b * Math.PI / 2 + .6), dy = party * -14 * Math.abs(Math.sin(b * Math.PI / 2));
    if (t < at(12)) arm += .22 * Math.sin(t * 2.2) * (1 - party); if (t >= 128 && t < 146) arm = .30 * Math.sin((t - 128) * 2.6) * (1 - smooth(133, 146, t)); if (t > PICK) arm = -.05 + .24 * Math.sin((t - PICK) * 9.5) * smooth(PICK, PICK + .25, t);
    if (t > 146 && t < PICK) { arm = .006 * Math.sin(t * 1.7) + .004 * Math.sin(t * 4.1); rot = .0025 * Math.sin(t * .9); }
    let focus = t < 130 ? 2.55 : t < HAND ? mix(2.55, 2.1, smooth(130, HAND, t)) : 2.1 * (1 - smooth(HAND, SHARP, t)); if (t > at(44) && t < at(52)) focus = 2.8; if (t < 0) focus = 3;
    const gone = t < PICK ? smooth(HAPPY + .25, HAPPY + 3.1, t) : 1 - smooth(PICK, PICK + .45, t); return { arm, rot, dx, dy, focus, gone };
  }

  // ---- what the till says ----
  const wrap = (w) => { const R = [[], []]; let r = 0, n = 0; const all = w.reduce((a, x) => a + x.word.length + 1, -1); for (const x of w) { if (r === 0 && (n + x.word.length > COLS || (all > COLS && n > all * .5))) { r = 1; n = 0; } R[r].push(x); n += x.word.length + 1; } return R; };
  const centre = (s, b) => { const k = Math.max(0, Math.floor((COLS - s.length) / 2)); return [' '.repeat(k) + s, Array.isArray(b) ? [...Array(k).fill(0), ...b] : b]; };
  const q2 = (x) => Math.round(x * 5) / 5;
  function words(l, hide) { return wrap(l.words).map((r) => { const s = r.map((x) => x.word).join(' '), b = r.flatMap((x, i) => [...(i ? [0] : []), ...Array(x.word.length).fill(x.on > 0 ? 1 : hide ? 0 : .22)]); return centre(s, b); }); }
  function display(t) {
    if (t > 163.0 && t < 163.42) return [centre('1', 1), ['', 0]];
    if (t > CLICK - .06 && t < 163.0) { const l = N.line(t, 9, 'the menu'); return l && l.from > 150 ? words(l, true) : [['', 0], ['', 0]]; }
    if (t < 6.4) { const l = N.line(t, .35, 'the menu'); if (l && t < 2.0) return words(l, true); if (t >= 1.95) { const n = N.line(t, 9, 'the menu'), s = 'YOU HAVE ONE', k = t < 2.44 ? 3 : t < 2.9 ? 8 : 12; return [centre(s, [...s].map((_, i) => +(i < k))), centre('NEW MESSAGE.', t < 3.54 ? 0 : [...'NEW MESSAGE.'].map((_, i) => +(i < (t < 4.13 ? 3 : 12))))]; } }
    if (t > at(114)) { const l = N.line(t, 1.2, 'the menu'); if (l) return words(l, true); const r = N.last('phone/ring', t); if (t > PICK) return [centre('HELLO?', 1), ['', 0]]; return r && r.age < 1.2 ? [centre('RINGING', 1), centre('* * *', 1)] : [['', 0], ['', 0]]; }
    if (t > 128 && t < CLICK) { const l = N.line(t, 9, 'the message'); return l ? words(l, true) : [['', 0], ['', 0]]; }
    if (t > 80.2 && t < 94.4) return [['', 0], ['', 0]];
    const bp = N.last('beeps', t), l = N.line(t, .9), sung = l && l.who !== 'behind her' ? l : N.line(t, .9, 'her') ?? N.line(t, .9, 'low');
    if (sung && !(bp && bp.t > sung.to)) { const w = words(sung); if (t < 128) return [w[0], w[1][0].trim() ? w[1] : centre('2 ITEMS NOT ON FILE', .55)]; return w; }
    if (t < 128 && bp && bp.age < .9 && t > 6.4) return [centre('ITEM NOT ON FILE', 1), centre(N.section(t) === 'nobody' ? 'WHO IS THIS?' : '', .5)];
    const c = N.last('chips/me', t), m = `£${(Math.floor(t * 10) / 10 + .09).toFixed(2)}`; return [centre('', 0), [`TOTAL${' '.repeat(COLS - 5 - m.length)}${m}`, .4]].map((x, i) => i ? [x[0], q2(x[1])] : x);
  }

  // ---- one thing on the belt ----
  const hopOf = (age, len, high) => (age >= 0 && age < len ? high * 4 * (age / len) * (1 - age / len) : 0), squash = (age) => (age >= 0 && age < .5 ? .17 * Math.exp(-age / .08) * Math.cos(age * 26) : 0), tmpC = new THREE.Color();
  function place(o, x, dx, t, v, F) {
    const { m, q } = x, two = v.two; let X = x.x ?? 0, Y = x.y ?? 0, Z = x.z ?? 0, s = x.s, sx = 1, sy = 1, ry = 0, rz = 0, see = true, floor = 0, hop = F.snare * (.7 + .3 * Math.sin(o.i * 3 + X * 5));
    const land = x.land ?? q?.t; const high = v.top + .5;
    if (x.kind === 'word') {
      const [x1, k1] = x.one, [x2, k2, up] = x.two; X = mix(x1, x2, two); s = mix(k1, k2, two); Z = mix(.12, up ? -.55 : .12, two); floor = up ? 1.32 * two : 0; Y = floor;
      if (q.beep || q.stay || q.quiet || q.there) ry = 0; else if (q.w === 'YOU' || q.w === 'LOOKED' || q.w === 'YOUR') ry = Math.PI; if (q.stay) ry = Math.PI * smooth(q.t - .10, q.t + .24, t) * 1;
      if (t >= land || q.stay || q.there) { const a = t - q.t, sung = q.beep || q.quiet ? 0 : smooth(-.02, .05, a) * (1 - smooth(q.d, q.d + .2, a)); s *= 1 + .07 * sung; hop += hopOf(a - .05, .18, q.beep ? .05 : .09); if (q.stay) hop += hopOf(a + .12, .36, .32); if (q.two) hop += hopOf(t - q.two + .06, .22, .2); }
      if (q.tune) for (const n of q.tune) { const a = t - n[0]; if (a > -.05 && a < .32) { hop += hopOf(a + .05, .30, .16 + (n[2] - 66) * .055); if (a > 0 && a < n[1] + .05) F.beep = { x: X + dx, y: Y + hop, w: x.w * s, h: x.h * s, a: a / .2, z: Z + x.d / 2 }; } }
      const fi = F.fill; if (fi && fi.age < .3) { const L = o.things, k = L.indexOf(x), n = o.front.length === 7 ? [1, 2, 3, 3, 4, 5, 6][fi.k] : fi.k % o.front.length; if (k === n) hop += hopOf(fi.age, .22, .30); }
      if (F.second) rz = (o.things.indexOf(x) % 2 ? 1 : -1) * .045 * F.second;
      if (q.beep && t >= q.t && t < q.t + Math.max(.14, q.d) + .04 && !q.tune) F.beep = { x: X + dx, y: Y, w: x.w * s, h: x.h * s, a: (t - q.t) / Math.max(.14, q.d), z: Z + x.d / 2 };
    } else if (x.kind === 'top') {
      const L = o.things.filter((z) => z.kind === 'word'), after = t > 130, n = L.length, i = !n ? 0 : after ? [1, 0, 2][x.i % 3] : Math.min(n - 1, o.top.length > 4 ? x.i + (n > 6 ? 1 : 0) : q.can ? 3 - x.i : 1 + x.i), u = L[i % Math.max(1, n)];
      if (u) { const [x1, k1] = u.one, [x2, k2, up] = u.two; X = mix(x1, x2, two); Y = floor = mix(u.h * k1, u.h * k2 + (up ? 1.32 : 0), two) + F.snare; Z = mix(.12, up ? -.55 : .12, two); if (q.w === 'NOBODY') { X = mix(-1.1, 0, two); Y = floor = mix(0, 0, two); Z = .25; } } else X = (x.i - 1) * .8; if (q.w === 'LOOKED') ry = Math.PI; rz = Math.sin(x.i * 7 + o.i) * .05;
      const a = t - q.t; if (a > 0) { hop += hopOf(a - .04, .16, .07); s *= 1 + .08 * (1 - smooth(q.d, q.d + .1, a)); if (q.two) hop += hopOf(t - q.two + .05, .18, .16); }
    } else if (x.kind === 'flowers' || x.kind === 'card') { X = mix(x.x, x.kind === 'card' ? .15 : -.15, two); Z = x.z; s = mix(1, .95, two); if (x.kind === 'card') { Y = .50; rz = -.05; } if (t > q.t) { const a = t - q.t; hop += hopOf(a, .25, .12); s *= 1 + .05 * (1 - smooth(q.d, q.d + .3, a)); } }
    else {
      X = X * mix(1, .56, two); if (two > .5 && Math.abs(X) > 2.2) see = false; const T = t;
      if (x.kind === 'crisps') { const h = Math.max(N.hit('hats/hat', T, .07), N.hit('hats/open', T, .2) * 1.7); sx = 1 + .085 * h; sy = 1 + .035 * h; if (o.bar === 4) { const g = smooth(at(4) - .4, at(8) - .3, t); sx *= mix(.62, 1.06, g); sy *= mix(.90, 1.04, g); } }
      else if (x.kind === 'rice') { const n = N.last('perc/puff', T) , g = N.last('snare/ghost', T); if (n) rz = (n.i % 2 ? 1 : -1) * .035 * Math.exp(-n.age / .08) * n.v * 1.6; if (g) sy = 1 - .06 * g.v * 2 * Math.exp(-g.age / .06); }
      else if (x.kind === 'eggs') { const n = N.last('perc/rim', T); m.eggs.forEach((e, i) => { e.position.y = .24 + (n && n.i % 6 === i ? hopOf(n.age, .17, .30) : 0); }); }
      else if (x.kind === 'milk') { const n = N.last('hats/open', T); if (n) rz = (n.i % 2 ? 1 : -1) * .07 * Math.exp(-n.age / .16) * Math.cos(n.age * 18); }
      else if (x.kind === 'loaf') { const n = N.last('snare/clap', T); if (n) sy = 1 - .12 * Math.exp(-n.age / .09) * Math.cos(n.age * 24); }
      else if (x.kind === 'bunch') { const n = N.last('perc/click', T); if (n) rz = (n.i % 2 ? 1 : -1) * .05 * Math.exp(-n.age / .15) * Math.cos(n.age * 20); }
      else if (x.kind === 'jar') { m.glow.emissiveIntensity = .10 + .9 * N.hit('organ', T, .12); }
      else if (x.kind === 'kick') ry = x.turn;
      else if (x.kind === 'note') { const up = smooth(80.0, 81.6, t) - smooth(94.18, 94.545, t) ** 2, i = Math.round(x.x + 3.5), n = x.notes[t < at(48) - .3 ? 0 : 1] ?? x.notes[0], a = t - n[0]; X = X * mix(1, .52, two); Y = up * mix((n[2] - 54) * .155 + .08, (n[2] - 54) * .25 + .55, two) + up * (.05 * Math.sin(t * 1.3 + i) + .025 * (t - 80)); const on = a > 0 ? smooth(0, .06, a) * (1 - smooth(n[1], n[1] + .5, a)) : 0; m.glow.emissiveIntensity = .12 * up + .06 + .66 * on; F.air++; halo.setMatrixAt(i, M4.makeTranslation(X + dx, Y + .42, Z - .25)); halo.setColorAt(i, tmpC.setScalar(on * .72 + .10 * up)); if (on > F.honey) { F.honey = on; honey.position.set(X + dx, Y + .45, Z + .75); } s = x.s * (1 + .28 * on); ry = t * .4 + i; hop = 0; }
      else if (x.kind === 'float') { const up = smooth(80.0 + x.i * .06, 82.2 + x.i * .06, t) - smooth(94.2, 94.545, t) ** 2; Y = up * x.up * mix(.86, 1.7, two) + up * (.09 * Math.sin(t * .9 + x.i * 2) + .03 * (t - 80)); if (m.flatOne) rz = up * .35 * Math.sin(t * .5 + x.i); else { ry = up * (t - 80) * .35 + (x.back ? Math.PI * up : 0); rz = up * .4 * Math.sin(t * .4 + x.i); } hop = 0; }
    }
    if (land !== undefined && !q?.stay && !q?.there) { if (t < land - fall) see = false; else if (t < land) { const u = 1 - (land - t) / fall; Y += (high - Y) * (1 - u * u); sy = 1.06; } else { const z = squash(t - land); sy *= 1 - z; sx *= 1 + z * .6; } }
    if (x.kind === 'word' || x.kind === 'top') ry -= Math.atan2(X + dx, D) * ({ YOU: .85, YOUR: .7, SEE: .8, ME: .7, LOOKED: .45, YEAH: .9, NOBODY: .4 }[q.w] ?? .25);
    m.visible = see && Math.abs(X + dx) < v.half + 1.4; if (!m.visible) return;
    m.position.set(X, Y + Math.max(0, hop), Z); m.scale.set(s * sx, s * sy, s); m.rotation.set(0, m.flatOne ? 0 : ry, rz); shadow(X + dx, 0, Z, x.w * s * (m.flatOne ? .9 : 1), Math.max(.34, x.d * s), Math.max(0, Y + hop - floor), x.kind === 'top' ? floor : floor);
  }

  const view = { fgBlur: 0 };
  return {
    draw(f) {
      const t = f.t, v = frame(f.safe), e = c01(f.enter ?? 1), n = D / 1; shades = 0;
      const l = -v.x0 / v.U / D, r = (size.w - v.x0) / v.U / D, top = (v.yb / v.U - EYE) / D, bot = (-(size.h - v.yb) / v.U - EYE) / D; cam.projectionMatrix.makePerspective(l, r, top, bot, 1, 40); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();

      // ---- behind ----
      const Li = light(t), W = woman(t), U = back.U; back.focus(W.focus, W.gone);
      // once the smile is gone a film of her takes over from the still picture, on plain blue: she waits, breathes, blinks (round and round)
      { const k = smooth(WAIT, WAIT + .5, t) * (1 - smooth(PICK - .02, PICK + .1, t)); wait.follow(Math.max(0, t - WAIT), f.playing && k > 0, f.rate); U.filmOn.value = wait.here ? k : 0; U.film.value = U.filmOn.value ? wait.texture : null; }
      U.win.value.set(size.w, size.h); U.k.value = size.k; U.vp.value.set(...v.vp); U.sA.value = v.sA; U.herS.value = v.herS; U.herAt.value.set(v.herX + W.dx * v.herS, v.herY + W.dy * v.herS); U.herRot.value = W.rot; U.arm.value = W.arm; U.t.value = t;
      U.reach.value = Li.reach; U.lampL.value = Li.lampL; U.pool.value = Li.pool; U.warm.value = Li.warm; U.dusk.value = Li.dusk; U.flash.value = Li.flash; U.row.value = Li.rowZ; U.herL.value = Math.max(Li.lampL * smooth(.05, .5, Li.reach), .22 + .75 * Li.pool, t > at(90) ? mix(.94, .72, smooth(at(114), at(115), t)) : 0);

      // ---- the belt ----
      ledge.visible = v.two > .02; ledge.position.set(0, 1.32 * v.two, -.55);
      const steps = N.last('steps', t), b0 = plan.belt(t), jolt = -.035 * N.hit('kick', t, .05), walk = N.last('steps', t), pace = walk && walk.age < .46 && e > .22 && e < .36 ? (1 - (1 - walk.age / .4545) ** 3) - walk.age / .4545 : 0, come = e >= .40 ? 0 : (1 - c01(smooth(.225, .385, e) + .16 * pace)) * (v.half + 3.2), dxOf = (o) => (o.i - b0) * v.pitch + jolt + come, F = { honey: 0, air: 0, snare: 0, beep: null, second: 0, fill: null };
      const sn = N.last('snare/snare', t); if (sn) F.snare = hopOf(sn.age, .17, .075 * sn.v); const h2 = N.now('second', t)[0]; F.second = h2 ? smooth(0, .06, h2.age) : 0; { let k = -1; for (const q of fills) { if (q.t > t) break; k++; } if (k >= 0) F.fill = { ...fills[k], age: t - fills[k].t }; }
      bt.offset.x = ((b0 * v.pitch - jolt - come) / 6) % 1;
      P.light(Li.near); photos.color.setScalar(.92 * Math.min(1.15, Li.near + .04)); cardM.color.setScalar(Math.min(1, Li.near + .1)); sun.intensity = .9 * Li.near;
      for (const o of plan.L) { const dx = dxOf(o), on = Math.abs(dx) < v.half + 5 && t >= o.t0 - .3 && (o.mode !== 'message' || t < at(89.5)) && (o.bar !== 90 || t >= at(89.5)) && (e >= .40 || o.i >= Math.round(b0)); o.g.visible = on; if (!on) continue; o.g.position.x = dx; for (const x of o.things) place(o, x, dx, t, v, F); }
      halo.visible = F.air === 8 && t > 79.8 && t < 94.7; if (halo.visible) { halo.instanceMatrix.needsUpdate = true; halo.instanceColor.needsUpdate = true; } honey.intensity = halo.visible ? 9 * F.honey : 0;
      // the divider at the end of the load that is lying there: up before the snare, down with it
      const here = Math.round(b0), nx = N.next('snare/snare', t), lift = nx && nx.wait < .26 ? Math.sin(c01(1 - nx.wait / .26) * Math.PI * .5) * (nx.wait < .05 ? nx.wait / .05 : 1) : 0, O = plan.L[Math.min(plan.L.length - 1, here)]; divider.position.x = dxOf(O) + mix(4.06, 2.12, v.two); divider.rotation.x = -.26 * lift; divider.visible = O.much > 0 && t > at(8); if (divider.visible) shadow(divider.position.x, 0, -.45, .30, 2.4, lift * .3);
      // the bass is a melon: the lower the note, the further left it lies
      { const S0 = N.parts.sub, s = N.last('sub', t), i = s ? s.i : -1, X = (k) => mix(-1, 1, c01((S0[k][2] - 27) / 27)) * mix(3.5, 1.9, v.two), away = v.half + .6, gap = (k) => k < 0 || k >= S0.length - 1 ? 9 : S0[k + 1][0] - S0[k][0] - S0[k][1], side = (k) => (k < 0 || X(k) > -1 ? 1 : -1) * away;
        const from = i > 0 && gap(i - 1) < 2.4 ? X(i - 1) : side(i - 1), long = i <= 0 || gap(i - 1) >= 2.4; let x = i < 0 ? side(-1) : mix(from, X(i), smooth(0, long ? .42 : .19, s.age)); if (i >= 0 && gap(i) >= 2.4) x = mix(x, side(i), smooth(s.t + s.d, s.t + s.d + 1.5, t));
        const q = s ? Math.exp(-s.age / .1) * .05 : 0; melon.position.set(x, -.02, 1.2); melon.rotation.z = -x / .30; melon.scale.set(1 + q, 1 - q, 1); melon.visible = Math.abs(x) < v.half + .5; if (melon.visible) shadow(x, 0, 1.2, .56, .5, 0, -.318); }
      // the red line
      beam.visible = !!F.beep; if (F.beep) { const q = F.beep; beam.position.set(q.x, q.y + q.h * mix(.82, .18, c01(q.a)), q.z + .05); beam.scale.set(q.w * 1.12, 1, 1); beam.material.opacity = 1 - .5 * c01(q.a); }
      // the phone, and the arm in the big coat that picks it up
      { const o = plan.L.at(-1), dx = dxOf(o), on = t > at(113), rg = N.last('phone/ring', t), n = N.count('phone/ring', t), up = smooth(PICK, PICK + .62, t) ** 1.3, sh = rg && rg.age < rg.d && t < PICK ? 1 : 0; phone.visible = on && up < 1; hand.visible = t > PICK - .8 && up < 1;
        if (on) { const x = dx + mix(-1.35, -.4, v.two) - n * .09, k = smooth(PICK - .8, PICK - .03, t), gx = up * 2.6, gy = -up * 2.6, gz = up * 2.4; phone.position.set(x + sh * .018 * Math.sin(t * 190) + gx, sh * .014 * Math.abs(Math.sin(t * 170)) + gy, .1 + gz); phone.rotation.z = sh * .03 * Math.sin(t * 150) - up * .5; screen.material.color.setScalar(sh ? 1 : .55); if (up < .05) shadow(x, 0, .1, .7, .34, 0);
          const R = .42 + (1 - k) * .25, z = 1.9, p = (D - z) / (D - .1), hx = (x + .12) * p + (1 - k) * 1.5 + gx, hy = EYE + (.98 - EYE) * p - (1 - k) * 2.2 + gy; hand.rotation.z = R - up * .5; hand.position.set(hx + Math.sin(R) * 2.4, hy - Math.cos(R) * 2.4, z + gz); } }
      // the picture of the scene before is one more packet: it is set down on the belt, a bar slaps down behind it, it is read, and rides off
      last.visible = e < .40; if (last.visible) {
        const k = smooth(.012, .15, e), z = mix(3.2, .40, k), p = (D - z) / D, ar = size.w / size.h, hh = mix(size.h / v.U * p * 1.002, Math.min(1.95, mix(4.1, 2.7, v.two) / ar), k), ww = hh * ar, wx = (size.w / 2 - v.x0) / v.U * p, wy = EYE + ((v.yb - size.h / 2) / v.U - EYE) * p, X = mix(wx, mix(-.2, 0, v.two), k) - (v.half + 3.2 - come), Y = mix(wy, hh / 2, k) + hopOf(e - .15, .02, .10);
        last.scale.set(ww, hh, mix(.02, .62, k)); last.position.set(X, Y, z - mix(.01, .31, k)); last.material[4].color.setScalar(mix(1, .92, k)); shadow(X, 0, .1, ww, .8, Math.max(0, Y - hh / 2));
        const dd = (.182 - e) / .03; divider.visible = e > .152; divider.position.x = X + ww / 2 + .42; divider.rotation.x = -.9 * c01(dd) ** 2; if (e > .182) shadow(divider.position.x, 0, -.45, .34, 2.4, 0);
        if (e > .195 && e < .222) { beam.visible = true; beam.position.set(X, mix(hh * .95, .1, (e - .195) / .027), .5); beam.scale.set(ww * 1.05, 1.6, 1); beam.material.opacity = 1; } }
      // ---- the till ----
      say(display(t)); { const z = .9, a = v.till, s = a.w / v.U * (D - z) / D / 5, [X, Y] = world(v, a.x + a.w / 2, a.y + a.h / 2, z), away = smooth(80.0, 81.8, t) ** 2 * (1 - smooth(94.0, 94.545, t)) * 2.4; till.position.set(X, Y + away, z); till.visible = away < 2.3; till.scale.setScalar(s); const [px, py] = world(v, a.x + a.w * mix(.52, .14, v.thin), a.y + a.h * .5, -2.0); pole.position.set(px, py - 4 + away * 1.7, -2.0); pole.visible = away < 2.3; pole.scale.set(v.two > .5 ? .62 : 1, 1, 1); glow.position.set(X + .5 * s, Y - mix(.75, 1.7, v.two) * s, .75); glow.intensity = away > 0 ? 0 : 2.6 * (1 - c01(Li.near)) + .2; }
      sa.needsUpdate = sb.needsUpdate = true; sg.instanceCount = shades;

      // ---- picture ----
      const blur = t > HAND && t < 163 ? smooth(HAND, SHARP, t) * (1 - smooth(CLICK - .1, CLICK + 1.7, t)) : 0;
      renderer.setRenderTarget(null); renderer.clear(); renderer.render(B, cam);
      if (blur > .004) {
        till.visible = false; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(S, cam); renderer.setRenderTarget(null); const px = blur * .030 * v.U * 3.2 * size.k * .5; sU.r.value.set(px / size.px, px / size.py); sU.l.value = Math.max(0, Math.log2(px * .62 + 1e-3)); sU.top.value = e < .4 ? 1 : 1 - (v.till.y + v.till.h * .5) / size.h; renderer.render(Q, cam);
        till.visible = true; const was = S.children.map((c) => c.visible); S.children.forEach((c) => { if (c !== till && !c.isLight) c.visible = false; }); renderer.clearDepth(); renderer.render(S, cam); S.children.forEach((c, i) => { c.visible = was[i]; });
      } else renderer.render(S, cam);
    },
    size() { sizeRT(); },
    end() { rt.dispose(); room.dispose(); P.end(); for (const x of own) x.dispose?.(); },
  };
}
