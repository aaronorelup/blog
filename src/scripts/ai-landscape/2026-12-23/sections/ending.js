// The end, in the room of the beginning. First: a low table is laid, the five hop down from their stacks and sit at it like
// guests, each with its slip on the front of the table. One after the other steps up onto the table, a scroll rolls out from
// under its feet and drops over the edge with what it is for written on it, and the thing it is good for arrives beside it (a
// castle, a kite that keeps changing, a lamp that comes on, a present, a team of robots). It leaves that thing at its place, so
// in the end the table itself says five different jobs. Touch one and it comes forward. Then the camera draws back to where
// the page began: evening, the lanterns come on, tea steams, petals fall, the ways out lie on the table, and one stack at a
// time lights up from its top floor down: start with one, then go one floor down.
import { BoxGeometry, BufferGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, LatheGeometry, LinearMipmapLinearFilter, Mesh, PlaneGeometry, Shape, ShapeGeometry, SphereGeometry, SRGBColorSpace, Vector2, Vector3 } from 'three';
import { backOut, clamp01, damp, easeIO, easeOut, lerp, smooth, span } from '../core/clock.js';
import { $$ } from '../core/dom.js';
import { createTouch } from '../core/touch.js';
import { createWalk } from '../core/walk.js';
import { world } from '../worlds/index.js';

// the table: its ends, its top, its back and front edge. The five sit behind it
const T = { x: 7.5, top: 1.5, back: 7.7, front: 9.6 }, FACE = T.front - 0.14, SEAT = 6.95, EVERY = 2.78, LEFT = -2 * EVERY;
// each guest: how large it is at the table, how high it sits, where its foot and its middle are in its picture, the colour of
// its scroll and of its cup, and where the cup stands: by day in the gap to its left, in the evening before the gap beside its
// stack (a place in the row, brought forward to the table as that camera sees it)
const GUEST = {
  anthropic: { k: 1.95, y: 1.08, pivot: [0.42, 0.885], tone: ['#C9613F'], cup: '#C4664A', at: [-6.79, -6.3] },
  openai: { k: 1.9, y: 0.86, pivot: [0.5, 0.975], tone: ['#C08A1E'], cup: '#EFE4CB', at: [-4.15, -2.1] },
  google: { k: 2.05, y: 1.02, pivot: [0.5, 0.97], tone: ['#D55F74', '#E0B027', '#29A07A', '#378AFF'], cup: '#7DAE97', at: [-1.51, 2.1] },
  meta: { k: 1.95, y: 0.88, dx: 0.12, pivot: [0.5, 0.965], tone: ['#2B67BF'], cup: '#6C8DC4', at: [1.19, 6.3] },
  xai: { k: 1.72, y: 0.98, dx: 0.28, tone: ['#2A2623'], cup: '#5B5450', at: [3.9, 9.95] },
};
const STEP = 5.4, HELD = 16;                         // seconds each one stands forward by itself, and how long a touch holds one there
const LIT = 5.2, STAY = 15.6;                        // in the evening: seconds the light takes down one stack, and how long it stays with the one you touch
// the scroll under a guest: how wide it is, where it starts on the table, how long it lies there and how far it hangs
const ROLL = { w: 3.1, z: 8.3, lie: T.front + 0.02 - 8.3, hang: T.top - 0.1 }, LONG = ROLL.lie + ROLL.hang;
const GOLD = '#E9B65C', INK = '#1B1713', RED = '#B4532A';
const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

export function create(ctx, el, sec) {
  const { rig, row, house, studio, mats, ink, phone } = ctx;
  const order = ctx.data.order, bin = [], keep = (o) => { bin.push(o); return o; };
  const room = new Group(); room.visible = false; ctx.scene.add(room);

  // ---- the two places. At the table the camera leans to whoever has stepped forward
  const lean = { x: 0, k: 0 }, hung = { x: 0, k: 9 };
  let live = false;
  const at0 = { pos: [0, 0, 0], look: [0, 0, 0], fov: 24, fit: 0, cx: 0.5, cyd: 0.5, cy: 0.36, polar: [0, 0] };
  const shape = () => window.innerWidth / window.innerHeight, tall = phone || shape() < 1;
  const tight = clamp01((1.5 - shape()) / 0.7);                                          // an upright tablet goes from one to the next, closer
  const table = () => {
    const x = live ? lean.x : 0, k = live ? lean.k : 0;
    const az = phone ? -9 : -9.6 + x * 0.95, r = phone ? 23 : 23.4 - 0.9 * k, y = phone ? 4.2 : 4.7 - 0.3 * k;
    const lx = phone ? x * 0.985 + 0.2 : 0.1 + x * (0.09 + 0.84 * tight * k), ly = phone ? 1.95 : 2.42, lz = phone ? 7 : 5;
    at0.look[0] = lx; at0.look[1] = ly; at0.look[2] = lz;
    at0.pos[0] = lx + r * Math.sin((az * Math.PI) / 180); at0.pos[1] = y; at0.pos[2] = lz + r * Math.cos((az * Math.PI) / 180);
    at0.fit = phone ? 0 : ((20.8 * r) / 23.4) * (1 - 0.5 * tight * k); at0.polar[0] = az; at0.polar[1] = r;
    return at0;
  };
  // where the page began (sections/opening.js), as an orbit. In a narrower window it stands back until both lanterns are in the picture (size)
  const door = phone ? { pos: [-0.6, 4.4, 33], look: [-0.1, 2.0, 0], fov: 24, fit: 22.6, cy: 0.42, polar: [-0.87, 33] } : { pos: [-3.2, 4.1, 33], look: [-0.9, 3.55, 0], fov: 24, fit: 25.5, polar: [-3.99, 33.08] };
  const titleAt = () => lerp(0.165, 0.085, clamp01((2.05 - shape()) / 0.45)) - 0.03 * clamp01(tight * 5);
  const walk = createWalk(ctx, el, sec, [
    { cam: table, note: { x: titleAt(), y: 0.125, w: 0.43, depth: 40, order: 9.6, depthTest: false }, night: 0 },
    { cam: () => door, note: { x: 0.2, y: 0.115, w: 0.33, depth: 40, order: 9.6, depthTest: false }, night: 1 },
  ], { doors: [true, false], set: 'tea' });

  // ---- the table: dark lacquered wood with a thin gold line, and what stands on it
  const wood = (w, h, [mid, dark, light], seed, line) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), rnd = seeded(seed);
    g.fillStyle = mid; g.fillRect(0, 0, w, h);
    for (let k = 0; k < h * 1.4; k++) {
      const y = rnd() * h, x = rnd() * w, len = w * (0.12 + rnd() * 0.5), bend = (rnd() - 0.5) * 5;
      g.strokeStyle = rnd() < 0.55 ? dark : light; g.globalAlpha = 0.05 + rnd() * 0.16; g.lineWidth = 0.6 + rnd() * 1.8;
      g.beginPath(); g.moveTo(x - len / 2, y); g.quadraticCurveTo(x, y + bend, x + len / 2, y + bend * 0.4); g.stroke();
    }
    g.globalAlpha = 1;
    const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(0,0,0,.42)'); s.addColorStop(0.16, 'rgba(0,0,0,.05)'); s.addColorStop(1, 'rgba(0,0,0,.2)');
    if (line) {
      g.fillStyle = s; g.fillRect(0, 0, w, h);
      const m = h * 0.085, q = h * 0.14;
      g.strokeStyle = GOLD; g.globalAlpha = 0.62; g.lineWidth = h * 0.012;
      g.beginPath(); g.moveTo(m + q, m); g.lineTo(w - m - q, m); g.lineTo(w - m - q, m + q); g.lineTo(w - m, m + q); g.lineTo(w - m, h - m - q); g.lineTo(w - m - q, h - m - q); g.lineTo(w - m - q, h - m); g.lineTo(m + q, h - m); g.lineTo(m + q, h - m - q); g.lineTo(m, h - m - q); g.lineTo(m, m + q); g.lineTo(m + q, m + q); g.closePath(); g.stroke();
      g.globalAlpha = 1;
    }
    const t = keep(new CanvasTexture(c)); t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8;
    return t;
  };
  const BROWN = ['#5B3622', '#331A0E', '#8A5636'], board = wood(2048, 128, BROWN, 77), front = wood(4096, 256, ['#4A2A1B', '#2A150B', '#74462C'], 31, true);
  const flat = (tex, tint = '#FFFFFF') => keep(mats.paper(tex, { side: 0, tint }));
  const box = (w, h, d, x, y, z, face) => { const m = new Mesh(keep(new BoxGeometry(w, h, d)), face); m.position.set(x, y, z); room.add(m); return m; };
  const sideOf = flat(board, '#8F837C'), topOf = flat(board, '#FFF3E6'), edge = flat(board, '#C9B8AB'), under = flat(board, '#4A4340');
  box(T.x * 2, 0.15, T.front - T.back, 0, T.top - 0.075, (T.front + T.back) / 2, [sideOf, sideOf, topOf, under, edge, sideOf]);
  box(T.x * 2 - 0.4, T.top - 0.24, 1.5, 0, (T.top - 0.15 + 0.09) / 2, FACE - 0.75, [sideOf, sideOf, topOf, under, flat(front), sideOf]);
  for (const d of [-1, 1]) box(0.5, 0.14, 1.3, d * (T.x - 1.1), 0.05, FACE - 0.72, under);
  const shadow = (w, d, o, round = false) => {
    const m = new Mesh(keep(new PlaneGeometry(1, 1)), keep(mats.paper(ctx.textures.soft(round), { side: 0, blended: true, mask: true, tint: '#1E0F06', opacity: o })));
    m.rotation.x = -Math.PI / 2; m.scale.set(w, d, 1); room.add(m); return m;
  };
  const cast = shadow(T.x * 2 * 1.42, 5.2, 0.5); cast.position.set(0.25, 0.02, 9.3); cast.renderOrder = -6.6;
  const close = shadow(T.x * 2 * 1.1, 2.7, 0.62); close.position.set(0.1, 0.024, 9.0); close.renderOrder = -6.5;

  // on a phone the words stand on the floor: a mat with no seams lies there, so no dark line runs through them
  const mat = phone ? (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 1024;
    const g = c.getContext('2d'), rnd = seeded(9);
    g.fillStyle = '#D8C188'; g.fillRect(0, 0, 256, 1024);
    for (let y = 0; y < 1024; y += 2) { g.globalAlpha = 0.03 + rnd() * 0.09; g.fillStyle = rnd() < 0.5 ? '#A98F55' : '#F1E0AE'; g.fillRect(0, y, 256, 1); }
    const t = keep(new CanvasTexture(c)); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
    const m = new Mesh(keep(new PlaneGeometry(44, 24)), keep(mats.paper(t, { side: 0, blended: true })));
    m.rotation.x = -Math.PI / 2; m.position.set(0, 0.01, 20.6); m.renderOrder = -6.8; room.add(m); return m;
  })() : null;

  // and in the evening its light runs out softly toward the words, not at an edge
  const dusk = tall ? (() => {
    const c = document.createElement('canvas'); c.width = 4; c.height = 256;
    const g = c.getContext('2d'), a = g.createLinearGradient(0, 0, 0, 256);
    a.addColorStop(0, '#000000'); a.addColorStop(0.12, '#2A2A2A'); a.addColorStop(0.36, '#DEDEDE'); g.fillStyle = a; g.fillRect(0, 0, 4, 256);
    const m = new Mesh(keep(new PlaneGeometry(160, 104)), keep(mats.paper(keep(new CanvasTexture(c)), { side: 0, blended: true, mask: true, self: true, tint: '#4B332C', opacity: 0 })));
    m.rotation.x = -Math.PI / 2; m.position.set(0, 0.012, 66); m.renderOrder = -6.7; room.add(m); return m;
  })() : null;

  // five cups of tea, one a guest: clay with a glaze that ran down a little before it was fired
  const cupShape = keep(new LatheGeometry([[0, 0], [0.12, 0], [0.125, 0.035], [0.172, 0.06], [0.203, 0.18], [0.208, 0.31], [0.196, 0.44], [0.177, 0.44], [0.166, 0.34]].map(([x, y]) => new Vector2(x, y)), 40)), teaShape = keep(new CircleGeometry(0.172, 28));
  const teaMat = keep(mats.core({ glass: '#9C8B2E', rim: '#EFE3A0', glow: '#FFFFFF' }));
  const glaze = (tone, seed) => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const g = c.getContext('2d'), rnd = seeded(seed);
    g.fillStyle = '#C59A6C'; g.fillRect(0, 0, 256, 128);
    for (let k = 0; k < 260; k++) { g.globalAlpha = 0.1 + rnd() * 0.25; g.fillStyle = rnd() < 0.6 ? '#7E5634' : '#E8CBA2'; g.fillRect(rnd() * 256, 60 + rnd() * 68, 1.4, 1.4); }
    g.globalAlpha = 1; g.fillStyle = tone; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 0); g.lineTo(256, 74);
    for (let x = 256; x >= 0; x -= 4) g.lineTo(x, 74 + 5 * Math.sin((x / 256) * 12.566 + seed) + 3.4 * Math.sin((x / 256) * 31.416 + seed * 2));
    g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, 24, 256, 9);                     // the rim, worn thin
    g.fillStyle = 'rgba(30,14,6,.42)'; g.fillRect(0, 0, 256, 20);                         // inside
    for (let x = 0; x < 256; x += 2) {                                                    // round: lit from the left, dark at the right
      const a = (x / 256) * 6.2832, d = 0.5 + 0.5 * Math.cos(a + 0.95), h = Math.pow(Math.max(0, Math.cos(a + 0.6)), 26);
      g.fillStyle = `rgba(38,18,10,${(0.62 * (1 - d)).toFixed(3)})`; g.fillRect(x, 20, 2, 108);
      if (h > 0.02) { g.fillStyle = `rgba(255,250,238,${(0.5 * h).toFixed(3)})`; g.fillRect(x, 34, 2, 34); }
    }
    const t = keep(new CanvasTexture(c)); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
  };
  const cups = order.map((id, i) => {
    const c = new Group(), at = GUEST[id].at, body = new Mesh(cupShape, keep(mats.paper(glaze(GUEST[id].cup, 3 + i), { side: 0 }))), tea = new Mesh(teaShape, teaMat);
    tea.rotation.x = -Math.PI / 2; tea.position.y = 0.36;
    const s = new Mesh(keep(new PlaneGeometry(0.72, 0.5)), keep(mats.paper(ctx.textures.soft(true), { side: 0, blended: true, mask: true, tint: '#1E0F06', opacity: 0.5 })));
    s.rotation.x = -Math.PI / 2; s.position.set(0.06, 0.02, 0.03); s.renderOrder = 4.4;
    c.add(body, tea, s); c.position.set(at[0], T.top, 8.02); c.scale.setScalar(1.14); c.from = at[0]; c.gap = at[1]; c.to = at[0]; room.add(c);
    return c;
  });

  // steam: two soft ribbons that wind around each other as they rise
  const N = 16;
  const steamTex = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'), px = g.createImageData(64, 256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 64; x++) {
      const u = (x + 0.5) / 32 - 1, v = 1 - y / 255, a = Math.pow(Math.max(0, 1 - u * u), 1.7) * smooth(v / 0.12) * Math.pow(1 - v, 1.15), q = (y * 64 + x) * 4;
      px.data[q] = px.data[q + 1] = px.data[q + 2] = 255 * a; px.data[q + 3] = 255;
    }
    g.putImageData(px, 0, 0); return keep(new CanvasTexture(c));
  })();
  const steam = (at, h, w, seed) => {
    const mat = keep(mats.paper(steamTex, { side: 0, blended: true, mask: true, self: true, tint: '#FFF8EA', opacity: 0 }));
    const geo = keep(new BufferGeometry()), pos = new Float32BufferAttribute(new Float32Array(4 * (N + 1) * 3), 3), uv = [], idx = [];
    for (let s = 0; s < 2; s++) for (let j = 0; j <= N; j++) {
      uv.push(0, j / N, 1, j / N);
      if (j < N) { const a = s * 2 * (N + 1) + j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    geo.setAttribute('position', pos); geo.setAttribute('uv', new Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const m = new Mesh(geo, mat); m.position.copy(at); m.frustumCulled = false; m.renderOrder = 9; room.add(m);
    return { m, mat, tick(t) {
      let q = 0; const a = pos.array;
      for (let s = 0; s < 2; s++) for (let j = 0; j <= N; j++) {
        const k = j / N, bend = w * (0.25 + 1.5 * k) * Math.sin(k * 5.2 - t * (0.9 + 0.17 * s) + seed + s * 2.4) * Math.min(1, k * 4) + w * 0.8 * k * Math.sin(t * 0.31 + seed), half = w * (0.42 + 1.0 * k) * (1 + 0.25 * Math.sin(k * 7 - t * 1.3 + seed * 2 + s));
        a[q++] = bend - half; a[q++] = k * h; a[q++] = s * 0.02; a[q++] = bend + half; a[q++] = k * h; a[q++] = s * 0.02;
      }
      pos.needsUpdate = true;
    } };
  };
  const v = new Vector3(), v2 = new Vector3(), v3 = new Vector3();
  const steams = cups.map((c, i) => steam(v.copy(c.position).setY(T.top + 0.46), 0.95, 0.1, i * 1.9));
  steams.push(steam(house.place('tea', 0.8745, 0.668, 0.5, new Vector3()), 4.4, 0.42, 4.4));      // the kettle on the bench at the wall

  // petals of the branch
  const petalTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'), f = g.createRadialGradient(48, 92, 4, 48, 50, 60);
    f.addColorStop(0, '#E88B9C'); f.addColorStop(0.45, '#F6BCC4'); f.addColorStop(1, '#FCE0E1'); g.fillStyle = f;
    g.beginPath(); g.moveTo(48, 92); g.bezierCurveTo(6, 70, 10, 14, 38, 6); g.quadraticCurveTo(45, 8, 48, 17); g.quadraticCurveTo(51, 8, 58, 6); g.bezierCurveTo(86, 14, 90, 70, 48, 92); g.fill();
    const t = keep(new CanvasTexture(c)); t.colorSpace = SRGBColorSpace; return t;
  })();
  const petalMat = keep(mats.paper(petalTex, { side: 0, blended: true })), petalShape = keep(new PlaneGeometry(1, 1, 3, 3));
  { const p = petalShape.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, 0.55 * (p.getX(k) ** 2) + 0.28 * (p.getY(k) ** 2)); }
  const rnd = seeded(4711);
  const petals = Array.from({ length: ctx.quality.small || phone ? 22 : 44 }, (_, k) => {
    const m = new Mesh(petalShape, petalMat), still = k % 4 === 3;
    m.renderOrder = 8; room.add(m);
    const p = { m, still, x: -11 + rnd() * 23, z: -4 + rnd() * 17, v: 0.5 + rnd() * 0.45, ph: rnd() * 40, w: 0.2 + rnd() * 0.12, a: rnd() * 6.3, s: 0.5 + rnd() * 0.8 };
    if (still) {                                       // some have already landed, on the mats and on the table
      const on = k % 8 === 3; p.x = on ? -6.5 + rnd() * 13 : p.x; p.z = on ? 8.0 + rnd() * 1.3 : 10.4 + rnd() * 5; m.position.set(p.x, on ? T.top + 0.03 : 0.05, p.z); m.rotation.set(-Math.PI / 2 + 0.2, 0, p.a);
    }
    return p;
  });
  const branch = house.prop('branch', { w: 8.6, pivot: [1, 0], sway: 0.012, order: 12 });

  // two lanterns on the floor at the ends of the table, cut out of the one that floats on the pond. They come on with the evening.
  // On a phone or an upright tablet the room is far away, so more of them stand along the way to it, nearer and nearer
  const cut = [[155, 165], [188, 144], [237, 104], [276, 104], [317, 132], [320, 88], [350, 45], [398, 32], [448, 58], [476, 128], [534, 104], [596, 124], [596, 168], [570, 200], [568, 464], [580, 470], [578, 500], [506, 562], [500, 592], [462, 592], [462, 566], [224, 566], [224, 586], [186, 586], [182, 560], [173, 536], [188, 520], [188, 206], [157, 202]].map(([x, y]) => [x / 718, 1 - y / 730]);
  const lamps = [[-8.75, 8.2], [8.75, 8.2], ...(phone ? [[4.7, 27], [-5.3, 41], [2.8, 57]] : tall ? [[-5.3, 41]] : [])].map(([x, z], k) => {
    const p = house.prop('pond-3', { w: 3.1, order: 7 + k * 0.1 }), s = new Shape(cut.map(([x, y]) => new Vector2(x, y))), geo = new ShapeGeometry(s), uv = geo.attributes.position.clone();
    p.mesh.geometry.dispose(); geo.setAttribute('uv', new Float32BufferAttribute(Array.from({ length: uv.count }, (_, k) => [uv.getX(k), uv.getY(k)]).flat(), 2)); geo.translate(-380 / 718, -(1 - 588 / 730), 0); p.mesh.geometry = geo;
    p.mesh.material.uniforms.uSelf.value = 1; p.x = x; p.y = 0.02; p.z = z;
    const halo = new Mesh(keep(new PlaneGeometry(1, 1)), keep(mats.paper(ctx.textures.soft(true), { side: 0, blended: true, mask: true, self: true, tint: '#FFB04E', opacity: 0 })));
    halo.position.set(x, 1.1, z - 0.1); halo.scale.set(9, 7.5, 1); halo.renderOrder = 6.4 + k * 0.1; room.add(halo);
    const pool = new Mesh(halo.geometry, keep(mats.paper(ctx.textures.soft(true), { side: 0, blended: true, mask: true, self: true, tint: '#FFB65C', opacity: 0 })));
    pool.rotation.x = -Math.PI / 2; pool.position.set(x, 0.03, z + 0.4); pool.scale.set(k > 1 ? 11 : 8, k > 1 ? 15 : 6.5, 1); pool.renderOrder = -6.4; room.add(pool);
    return { p, halo, pool, x, z, k };
  });

  // ---- the guests
  const names = $$('.ail-picks li', el).map((li) => [li.children[0].textContent, li.children[1].textContent, li.children[2].textContent, li]);
  const guests = order.map((id, i) => {
    const g = GUEST[id], cfg = world(id), size = cfg.character.size, w = size * g.k, x = LEFT + i * EVERY;
    const o = { id, i, x, dx: g.dx || 0, w, y: g.y, top: size * 1.6, sit: 0, out: 0, o: 0, lit: 0, run: 0, drawn: -1, has: false, first: true, foot: new Vector3(), tower: row.tower(id), blink: 2, ratio: 0 };
    if (cfg.character.kind === 'orb3d') { o.orb = new Mesh(keep(new SphereGeometry(0.5, 48, 32)), keep(mats.orb())); o.orb.renderOrder = 7; room.add(o.orb); } else { o.prop = house.prop(cfg.art.hero, { w, pivot: g.pivot, order: 7 }); }
    o.shade = shadow(1, 1, 0, true); o.shade.renderOrder = 4.5;
    return o;
  });
  // what each is good for: large beside it when it steps forward, then small at its place on the table
  const stand = (name, w, order = 7.2, pivot = [0.5, 0.965], small = 0.5) => ({ p: house.prop(name, { w, pivot, order }), w, small, ratio: 0 });
  const castle = stand('built-1', 2.1, 7.3, undefined, 0.38), kites = ['kite-1', 'kite-2', 'kite-3', 'kite-4'].map((n, k) => stand(n, k === 3 ? 0.98 : 1.0, 7.3, [0.5, k === 3 ? 0.3 : 0.5], 0.62)), bulb = stand('hearb-2', 1.12, 7.3, undefined, 0.6), gift = stand('errand-4', 1.4, 7.3), robots = [0, 1, 2].map((q) => stand('show-5', 0.8, 7.3 + q * 0.02, undefined, 0.62));
  const glow = new Mesh(keep(new PlaneGeometry(1, 1)), keep(mats.paper(ctx.textures.soft(true), { side: 0, blended: true, mask: true, self: true, tint: '#FFD873', opacity: 0 })));
  glow.renderOrder = 7.1; room.add(glow);
  const string = ctx.createThread({ color: '#8A5A2E', radius: 0.013, head: false, max: 16 }); string.points = Array.from({ length: 15 }, () => new Vector3()); string.head = 1;
  // the light of the evening: a glow behind the one stack, and a spark that goes down its floors
  const aura = new Mesh(glow.geometry, keep(mats.paper(ctx.textures.soft(true), { side: 0, blended: true, mask: true, self: true, tint: '#FFB352', opacity: 0 }))), spark = new Mesh(glow.geometry, keep(mats.paper(ctx.textures.soft(true), { side: 0, blended: true, mask: true, self: true, tint: '#FFF0BE', opacity: 0 })));
  aura.renderOrder = -1; spark.renderOrder = 6.9; room.add(aura, spark);
  const things = [castle, ...kites, bulb, gift, ...robots];

  // ---- the scrolls: washi with a border in the guest's colour, rolled up behind its feet until it steps forward
  const washi = (tones, seed) => {
    const W = 640, H = Math.round((W * LONG) / ROLL.w), c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), rnd = seeded(seed), fold = (H * ROLL.lie) / LONG;
    g.fillStyle = '#F8EFDB'; g.fillRect(0, 0, W, H);
    // waves of the old kind (seigaiha), faint: where it lies on the table, and on a phone at its foot as well
    const waves = (y0, y1, r, alpha) => {
      g.save(); g.beginPath(); g.rect(0, y0, W, y1 - y0); g.clip(); g.lineWidth = 2.2;
      for (let y = y0, n = 0; y < y1 + r; y += r / 2, n++) for (let x = n % 2 ? r : 0; x < W + r; x += r * 2) {
        g.globalAlpha = 1; g.fillStyle = '#F8EFDB'; g.beginPath(); g.arc(x, y + r * 0.6, r, Math.PI, 0); g.fill();
        g.globalAlpha = alpha; g.strokeStyle = tones[Math.floor((x / W) * tones.length) % tones.length];
        for (const q of [0.96, 0.66, 0.36]) { g.beginPath(); g.arc(x, y + r * 0.6, r * q, Math.PI, 0); g.stroke(); }
      }
      g.restore();
    };
    waves(0, fold - 6, 34, 0.42); if (phone) waves(H - 128, H - 40, 34, 0.42);
    for (let k = 0; k < 420; k++) {                                                      // fibres in the paper
      const x = rnd() * W, y = rnd() * H, a = rnd() * 6.3, l = 5 + rnd() * 20; g.globalAlpha = 0.05 + rnd() * 0.12; g.strokeStyle = rnd() < 0.5 ? '#B89B6A' : '#FFFFFF'; g.lineWidth = 0.7 + rnd();
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.6) * l * 1.6, y + Math.sin(a + 0.6) * l * 1.6); g.stroke();
    }
    g.globalAlpha = 1;
    const hue = (x0, x1) => { if (tones.length === 1) return tones[0]; const q = g.createLinearGradient(0, x0, 0, x1); tones.forEach((t, k) => q.addColorStop(k / (tones.length - 1), t)); return q; };
    g.fillStyle = hue(0, H); g.fillRect(0, 0, 21, H); g.fillRect(W - 21, 0, 21, H); g.fillRect(29, 0, 3, H); g.fillRect(W - 32, 0, 3, H);
    g.fillRect(0, H - 30, W, 30); g.fillRect(29, H - 40, W - 58, 3);
    // where it bends over the edge: the light on the fold, and the shade under it
    const s = g.createLinearGradient(0, fold - 26, 0, fold + 120);
    s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(0.15, 'rgba(255,255,255,.55)'); s.addColorStop(0.2, 'rgba(70,38,16,.3)'); s.addColorStop(0.5, 'rgba(70,38,16,.1)'); s.addColorStop(1, 'rgba(70,38,16,0)');
    g.fillStyle = s; g.fillRect(0, fold - 26, W, 146);
    const t = keep(new CanvasTexture(c)); t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8; return t;
  };
  const round = (() => {                                                                  // a round thing lit from above: the light goes around it, whatever its colour
    const c = document.createElement('canvas'); c.width = 64; c.height = 1; const g = c.getContext('2d');
    for (let x = 0; x < 64; x++) { const l = Math.round(150 + 95 * Math.sin(((x + 0.5) / 64) * 6.2832)); g.fillStyle = `rgb(${l + 10},${l + 6},${l})`; g.fillRect(x, 0, 1, 1); }
    const t = keep(new CanvasTexture(c)); t.colorSpace = SRGBColorSpace; return t;
  })();
  const tube = keep(new CylinderGeometry(1, 1, 1, 20).rotateZ(Math.PI / 2)), paperRoll = keep(mats.paper(round, { side: 0, tint: '#FFF6E2' })), rodMat = keep(mats.paper(round, { side: 0, tint: '#7A4A2C' }));
  const rows = [0, 0.4, 0.8, ROLL.lie - 0.02, ROLL.lie, ROLL.lie + 0.02, ROLL.lie + 0.5, ROLL.lie + 1, LONG];
  const narrow = ctx.reduced && !phone ? 0.8 : 1;                                         // with no movement all five lie open side by side, a little narrower
  for (const g of guests) {
    const geo = keep(new BufferGeometry()), idx = [];
    geo.setAttribute('position', new Float32BufferAttribute(new Float32Array(rows.length * 6), 3)); geo.setAttribute('uv', new Float32BufferAttribute(new Float32Array(rows.length * 4), 2));
    for (let j = 0; j < rows.length - 1; j++) { const a = j * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    geo.setIndex(idx);
    const w = ROLL.w * narrow, at = new Group(), cloth = new Mesh(geo, keep(mats.paper(washi(GUEST[g.id].tone, 50 + g.i), { side: 0 })));
    cloth.frustumCulled = false; cloth.scale.x = w;
    const roll = new Mesh(tube, paperRoll), rod = new Mesh(tube, rodMat), veil = new Mesh(glow.geometry, keep(mats.paper(ctx.textures.soft(), { side: 0, blended: true, mask: true, tint: '#140903', opacity: 0 })));
    veil.renderOrder = 5.3; veil.position.z = FACE + 0.014;
    at.position.x = g.x; at.visible = false; at.add(cloth, roll, rod, veil); room.add(at);
    g.scroll = { at, geo, roll, rod, veil, w };
  }
  // draw a scroll with `s` of its length rolled out
  function unroll(g, s) {
    const q = g.scroll, on = s > 0.03;
    if (q.at.visible !== on) q.at.visible = on;
    if (!on || Math.abs(g.drawn - s) < 1e-4) return;
    g.drawn = s;
    const p = q.geo.attributes.position, uv = q.geo.attributes.uv;
    for (let j = 0; j < rows.length; j++) {
      const d = Math.min(rows[j], s), y = T.top + 0.012 - Math.max(0, d - ROLL.lie), z = ROLL.z + Math.min(d, ROLL.lie), t = 1 - d / LONG;
      p.setXYZ(j * 2, -0.5, y, z); p.setXYZ(j * 2 + 1, 0.5, y, z); uv.setXY(j * 2, 0, t); uv.setXY(j * 2 + 1, 1, t);
    }
    p.needsUpdate = uv.needsUpdate = true;
    // what is still rolled up rides at its end, over the edge and down
    const k = s / LONG, r = lerp(0.17, 0.052, Math.sqrt(k)) * smooth(s / 0.25), a = (Math.PI / 2) * smooth(span(s, ROLL.lie - 0.12, ROLL.lie + 0.12));
    const y = T.top + 0.012 - Math.max(0, s - ROLL.lie) + r * Math.cos(a), z = ROLL.z + Math.min(s, ROLL.lie) + r * Math.sin(a);
    q.roll.position.set(0, y, z); q.roll.scale.set(q.w + 0.02, r, r); q.rod.position.set(0, y, z); q.rod.scale.set(q.w + 0.26, 0.036, 0.036);
    const h = Math.max(0, s - ROLL.lie); q.veil.position.y = T.top - h / 2 - 0.06; q.veil.scale.set(q.w * 1.14, h * 1.2 + 0.05, 1); q.veil.material.uniforms.uOpacity.value = 0.5 * smooth(h / 0.8);
  }

  // ---- the words on the table: a name and a slip for each guest, and what it is for when it has stepped forward
  const plate = { plane: 'wall', align: 'center', night: 0, w: 0.6, order: 5.5 }, paper = { ...plate, slip: '#FBF5E6' }, spot = (x, y) => new Vector3(x, y, FACE + 0.03);
  const write = (t, face, size, at, spec) => { const n = { at, rows: (k) => [{ t, face, size: size * k, gap: 0 }] }; n.note = ink.note(n.rows(1), { ...spec, at: () => at }); return n; };
  const label = phone ? [] : names.map(([name, what], i) => ({ name: write(name, 'label', 0.0265, spot(guests[i].x, 1.0), { ...plate, tone: [GOLD] }), what: write(what, 'tag', 0.0248, spot(guests[i].x, 0.66), { ...paper, tone: [INK] }) }));
  // on the scroll: its name, its job and when to open it. A phone has the name and the answer below, so only the job is here
  const says = names.map(([name, what, text], i) => {
    const at = new Vector3(guests[i].x, phone ? T.top - 0.42 : T.top - ROLL.hang / 2 + 0.11, ROLL.z + ROLL.lie + 0.03), n = { at };
    n.rows = (k, w, q = 1) => phone ? [{ t: what, face: 'title', size: 0.068 * q, gap: 0, tone: [RED], w }] : [{ t: name, face: 'label', size: 0.0225 * k, gap: 0.24, tone: ['#6B5138'] }, { t: what, face: 'title', size: 0.0335 * k * Math.sqrt(q), gap: 0.24, tone: [RED] }, { t: text, face: 'voice', size: 0.0285 * k * q, gap: 0, w }];
    n.note = ink.note(n.rows(1, 0.2), { ...plate, order: 5.9, at: () => at });
    return n;
  });
  // the ways out, on slips of the same paper, with the real links laid over them
  const links = $$('.ail-ways a', el);
  const ways = phone ? [] : links.map((a) => {
    const w = Object.assign(write(a.textContent, 'tag', 0.026, spot(0, 0.74), { ...paper, tone: [INK] }), { a, over: false, hover: 0, box: [0, 0, 0, 0] });
    w.on = () => { w.over = true; }; w.off = () => { w.over = false; };
    for (const [e, f] of [['pointerenter', w.on], ['focus', w.on], ['pointerleave', w.off], ['blur', w.off]]) a.addEventListener(e, f);
    return w;
  });
  // the table is as wide as the window, so in a narrower window its words are smaller. The ways out lie side by side
  let wide = 0, high = 0;
  const branchAt = [new Vector3(), new Vector3(13.2, 10.6, 4)];
  for (const l of label) { l.name.note.hang(table); l.what.note.hang(table); }
  for (const n of says) n.note.hang(table);
  for (const w of ways) w.note.hang(() => door);
  function size() {
    if (wide === window.innerWidth && high === window.innerHeight) return;
    wide = window.innerWidth; high = window.innerHeight;
    door.fit = phone ? 22.6 : lerp(25.5, 29.6, clamp01((shape() - 1) / 0.6));
    { const q = rig.pose(door).pos; for (const c of cups) c.to = Math.min(7.2, q.x + ((c.gap - q.x) * (q.z - 8.02)) / (q.z - 1.2)); }
    if (phone) inWindow(table(), 1.5, -0.6, 15, branchAt[0]); else inWindow(table(), 1.07, -0.22, 15, branchAt[0]);
    if (phone) { for (const n of says) for (let q = 1; q > 0.7; q -= 0.07) { n.note.set(n.rows(1, (ROLL.w - 0.5) / n.note.W, q)); if (n.note.lines.length < 2) break; } return; }
    if (walk.notes[0]) { walk.notes[0].spec.x = titleAt(); walk.notes[0].hang(); hung.k = 9; }
    if (walk.notes[1]) { walk.notes[1].spec.y = lerp(0.115, 0.2, clamp01((1.15 - shape()) / 0.3)); walk.notes[1].hang(); }      // under the edge of the ceiling, not across it
    const k = Math.max(0.36, Math.min(1, wide / high / 2.05)) * lerp(1, 1.35, tight), long = (n) => n.note.lines[0].w * n.note.H;
    for (const l of label) { l.name.note.set(l.name.rows(k)); l.what.note.set(l.what.rows(k)); }
    // a long answer is written a little smaller, so it stays inside the border and on two lines
    for (const n of says) for (let q = 1; q > 0.75; q -= 0.07) { n.note.set(n.rows(k * (narrow < 1 ? 0.8 : 1), (ROLL.w * narrow - 0.5) / n.note.W, q)); if (n.note.lines.length < 5) break; }
    for (const w of ways) w.note.set(w.rows(Math.min(1, wide / high / 1.18)));
    const gap = 0.6; let x = -(ways.reduce((a, w) => a + long(w), 0) + gap * (ways.length - 1)) / 2;
    for (const w of ways) { w.at.x = x + long(w) / 2; x += long(w) + gap; w.note.hang(); }
  }

  // ---- touch
  const touch = createTouch(ctx, el);
  let came = 0, tour = 0, held = -1, heldFor = 0, pick = -1, age = 0, f = 0, e = 0;
  let glowFor = 0, chosen = -1, chosenFor = 0, bright = -1, lampOn = 0, lampX = 0;                                 // in the evening: whose stack the light walks down
  const spots = guests.map((g, i) => touch.spot({
    at: () => (f < 0.5 ? v3.set(g.x, phone ? 1.84 : 1.6, 8.2) : v3.set(g.tower.x, 2.75, 0.6)), w: 2.35, h: phone ? 2.4 : 2.7, label: `${names[i][0]}: ${names[i][1]}. ${names[i][2]}`,
    tap: () => {
      if (f > 0.5) { chosen = chosen === i ? -1 : i; chosenFor = 0; glowFor = chosen < 0 ? (((i + 1) % 5) * LIT) : i * LIT; return; }
      if (held === i) { held = -1; tour = (i + 1) * STEP; } else { held = i; heldFor = 0; }
    },
  }));
  // a point of the window at a stop, some way in front of its camera (where the branch hangs)
  function inWindow(stop, x, y, depth, out) {
    const p = rig.pose(stop), a = new Vector3().subVectors(p.look, p.pos).normalize(), r = new Vector3().crossVectors(a, new Vector3(0, 1, 0)).normalize(), u = new Vector3().crossVectors(r, a), H = 2 * depth * Math.tan((12 * Math.PI) / 180);
    return out.copy(p.pos).addScaledVector(a, depth).addScaledVector(r, (x - p.cx) * H * ctx.camera.aspect).addScaledVector(u, (p.cy - y) * H);
  }

  // ---- a guest's thing. The first time it arrives in its own way (pop), then it stays, small, until the evening
  const pop = (i, d, n) => (pick === i && guests[i].first ? backOut(clamp01((e - d) / n), 1.5) : 1);
  const show = (s, i, grow, dx0, dx1, y0, y1, z0, z1, broad = 1) => {
    const p = s.p, g = guests[i];
    if (!p.ok) return;
    if (!s.ratio) s.ratio = p.ratio;
    const away = 1 - smooth(span(f, 0.03 + i * 0.05, 0.25 + i * 0.05)), k = lerp(s.small, 1, g.o) * away;
    if (!g.has || k < 0.02 || grow < 0.02) return;
    p.show = 1; p.x = g.x + lerp(dx0, dx1, g.o); p.y = T.top + 0.014 + lerp(y0, y1, g.o); p.z = lerp(z0, z1, g.o); p.w = s.w * k * Math.max(0.02, broad); p.ratio = (s.ratio * grow) / Math.max(0.02, broad);
  };
  function jobs(time, still) {
    { const k = pop(0, 0, 0.75); show(castle, 0, k, 0.58, 0.98, 0, 0, 9.05, 8.45, 0.7 + 0.3 * Math.min(1, k)); }
    { // a kite: every time you say something it is another one. When it is put down, the last one rests on the table
      const g = guests[1], q = Math.floor((e - 0.5) / 0.62), on = pick === 1 && !still, n = !on ? 4 : Math.min(4, g.first ? 1 + Math.max(0, q) : Math.max(0, q + 1)), since = e - 0.5 - q * 0.62;
      const wide = on && q >= (g.first ? 1 : 0) && q < 4 && since < 0.3 ? Math.max(0.03, Math.abs(Math.cos(Math.PI * (0.5 + since / 0.6)))) : 1;
      const rise = g.first && pick === 1 ? easeOut(clamp01(e / 0.6)) : 1, wob = still ? 0 : Math.sin(time * 2.1), up = 0.35 + 1.0 * rise + (still ? 0 : 0.07 * Math.sin(time * 1.4)), i = (3 + n) % 4, k = kites[i];
      show(k, 1, 1, 0.68, 0.95 + 0.06 * wob, 0.42, up, 9.05, 8.45, wide); k.p.turn = lerp(0.34, 0.12 + 0.07 * wob, g.o);
      const hx = g.foot.x + g.w * 0.4, hy = g.foot.y + g.w * 0.3, kx = k.p.x, ky = k.p.y - 0.45;
      string.show = g.has ? 0.9 * smooth(span(g.o, 0.7, 1)) * smooth(span(g.first ? e : 1, 0.05, 0.4)) : 0;
      if (string.show) for (let j = 0; j < 15; j++) { const s = j / 14; string.points[j].set(lerp(hx, kx, s), lerp(hy, ky, s) - 0.5 * Math.sin(Math.PI * s) * (1 - 0.35 * s), 8.6); }
      string.update();
    }
    { const g = guests[2], k = pop(2, 0, 0.6), warm = (g.first && pick === 2 ? smooth(span(e, 0.6, 1.3)) : g.has ? 1 : 0) * (still ? 1 : 0.9 + 0.1 * Math.sin(time * 3)), s = lerp(0.5, 1, g.o) * (1 - smooth(span(f, 0.1, 0.3)));
      show(bulb, 2, k, 0.64, 0.95, 0, 0, 9.05, 8.45, k); bulb.p.mesh.material.uniforms.uTint.value.setScalar(0.62 + 0.42 * warm);
      glow.position.set(bulb.p.x, T.top + lerp(0.6, 1.0, g.o), bulb.p.z - 0.04); glow.scale.setScalar(4.4 * s + 0.01); glow.material.uniforms.uOpacity.value = 0.75 * warm * s; glow.quaternion.copy(ctx.camera.quaternion); }
    { const g = guests[3], now = g.first && pick === 3, k = now ? clamp01(e / 0.55) : 1, drop = 1 - Math.pow(k, 2.2), hop = now && k === 1 ? 0.3 * Math.abs(Math.sin(clamp01((e - 0.55) / 0.4) * Math.PI)) : 0;
      show(gift, 3, 1, 0.6, 0.98, 0, 3.4 * drop + hop, 9.05, 8.45); gift.p.turn = -0.25 * drop; }
    for (let q = 0; q < 3; q++) {
      const k = pop(4, q * 0.3, 0.5), hop = still ? 0 : (pick === 4 ? 0.1 : 0.035) * Math.max(0, Math.sin(time * 5.2 - q * 1.25));
      show(robots[q], 4, k, 0.62 + q * 0.4, 0.4 + q * 0.54, hop, hop, 9.05 + (q % 2) * 0.12, 8.3 + (q % 2) * 0.42 + q * 0.05, 0.6 + 0.4 * Math.min(1, k));
    }
  }

  return {
    stops: walk.stops,
    enter() { came = 0; tour = 0; held = -1; pick = -1; age = 0; chosen = -1; glowFor = 0; lean.x = 0; lean.k = 0; for (const g of guests) { g.sit = 0; g.out = 0; g.lit = 0; g.run = 0; g.has = false; g.first = true; } },
    leave() { string.show = 0; string.update(); walk.leave(); touch.leave(); room.visible = false; for (const l of label) { l.name.note.on = false; l.what.note.on = false; } for (const n of says) n.note.on = false; for (const w of ways) w.note.on = false; },
    update(t, dt, u) {
      live = true; walk.update(u);
      // in a narrow window the camera goes so close that the title has to come along
      if (tight && walk.notes[0] && Math.abs(lean.x - hung.x) + Math.abs(lean.k - hung.k) > 1e-3) { walk.notes[0].hang(); hung.x = lean.x; hung.k = lean.k; }
      live = false;
      room.visible = true;
      f = walk.f;
      const still = ctx.reduced, time = still ? 0 : ctx.time, bye = smooth(f), home = walk.i === 1 ? 1 : 0, all = still && !phone;

      // ---- who is forward: each in turn, or the one you touched
      came = u > walk.at[0] + 0.25 || still ? 99 : u > 0.3 ? came + dt : 0;
      const here = walk.i === 0 && came > 2.1;
      if (here) {
        if (held >= 0) { heldFor += dt; if (heldFor > HELD) { tour = (held + 1) * STEP; held = -1; } } else if (!all) tour += dt;
      } else if (walk.i !== 0) { held = -1; tour = 0; }
      const turn = Math.floor(tour / STEP) % 6, now = !here ? -1 : held >= 0 ? held : turn < 5 && !all ? turn : -1;
      if (now !== pick) {
        pick = now; age = 0; if (pick >= 0) guests[pick].first = !guests[pick].has;
        for (let i = 0; i < 5; i++) names[i][3].classList.toggle('is-now', i === (pick < 0 ? 0 : pick));
      } else age += dt;
      e = still ? 9 : age - 0.62;
      const near = pick >= 0 ? guests[pick] : null, rate = still ? 99 : 2.1;
      lean.x = damp(lean.x, near ? near.x : phone ? lean.x : 0, rate, dt); lean.k = damp(lean.k, near ? 1 : 0, rate, dt);

      // ---- in the evening the light goes down one stack, floor by floor, then down the next. Touch one and it stays there
      if (home) { glowFor += dt; if (chosen >= 0) { chosenFor += dt; if (chosenFor > STAY) { chosen = -1; glowFor = (bright + 1) * LIT; } } } else { glowFor = 0; chosen = -1; }
      bright = !home ? -1 : chosen >= 0 ? chosen : still ? 0 : Math.floor(glowFor / LIT) % 5;
      const inside = still ? 0.9 : glowFor % LIT, level = (inside - 0.4) * 1.75;                 // the floor the light is at

      lampOn = still ? home : damp(lampOn, home, 2.6, dt);

      // ---- the guests: from the lid to the table, a step forward and back, and home again on the way to the evening
      for (const g of guests) {
        const i = g.i, tw = g.tower, hov = spots[i].hover;
        tw.char.show = 0; tw.lid.show = f > 0.62 ? 1 : 0;      // no plates behind the guests, and none left over from the room before
        if (u < 0.35) tw.lid.k = 0;
        g.sit = still ? 1 : clamp01((came - 0.1 - i * 0.17) / 0.8);
        const to = pick === i && (age > 0.18 || still) ? 1 : 0;
        g.out = still ? to : clamp01(g.out + (to ? dt / 0.62 : -dt / 0.55));
        const back = smooth(span(f, 0.1 + i * 0.075, 0.6 + i * 0.075)), s = easeIO(g.sit), h = easeIO(back), o = easeIO(g.out) * (1 - smooth(span(f, 0, 0.12)));
        g.o = o; if ((pick === i && e > 0) || all) g.has = true;
        // its scroll: rolled out once it stands, rolled up again when its words are wiped
        const open = (pick === i && age > 0.45) || (all && walk.i === 0);
        g.run = still ? (open ? 1 : 0) : open ? Math.min(1, g.run + dt / 0.95) : says[i].note.k > 0.05 ? g.run : Math.max(0, g.run - dt / 0.5);
        unroll(g, LONG * easeIO(g.run));
        const down = s * (1 - h), arc = Math.sin(Math.PI * s) * (h > 0 ? 0 : 1) + Math.sin(Math.PI * h);
        const lamp = bright === i ? 1 : 0, joy = lamp && !still ? 0.34 * Math.abs(Math.sin(Math.PI * clamp01(inside / 0.55))) : 0;
        const shift = i === 4 ? -1.02 : -0.85, breathe = still ? 0 : Math.sin(time * 2.5 + i) * 0.012;
        g.foot.set(lerp(tw.x + tw.shift, g.x + lerp(g.dx, shift, o), down), lerp(tw.height, lerp(g.y, T.top + 0.014, o), down) + 1.5 * arc + 0.62 * Math.sin(Math.PI * o) + 0.2 * hov * (1 - o) + joy * h, lerp(0.2, lerp(SEAT, 8.5, o), down));
        const w = lerp(g.top, g.w * (1 + 0.08 * o), down);
        // it gathers itself before a hop and gives a little when it lands
        const flying = Math.min(1, arc + Math.sin(Math.PI * o) + joy), squash = still ? 1 : 1 + 0.09 * flying + breathe, tip = still ? 0 : 0.05 * hov * Math.sin(time * 7) - ctx.input.x * 0.05 + (o > 0.98 ? 0.035 * Math.sin(time * 3.1) : 0);
        if (g.orb) {
          const m = g.orb; m.scale.set(w / Math.sqrt(squash), w * squash, w / Math.sqrt(squash)); m.position.copy(g.foot); m.position.y += (w * squash) / 2; m.lookAt(ctx.camera.position);
          g.blink -= dt; if (g.blink < -0.13) g.blink = 2.4 + ((ctx.time * 7.3) % 3);
          m.material.uniforms.uBlink.value = g.blink < 0 && !still ? 0.08 : 1; m.material.uniforms.uLook.value.set(ctx.input.x * 0.36, -ctx.input.y * 0.24 + 0.02, 1).normalize();
        } else if (g.prop.ok) {
          if (!g.ratio) g.ratio = g.prop.ratio;
          const p = g.prop; p.show = 1; p.x = g.foot.x; p.y = g.foot.y; p.z = g.foot.z; p.w = w / Math.sqrt(squash); p.ratio = g.ratio * Math.pow(squash, 1.5); p.turn = tip;
          p.mesh.material.uniforms.uTint.value.setScalar(1 - 0.34 * lampOn * (1 - g.lit));
        }
        g.shade.position.set(g.foot.x, T.top + 0.02, g.foot.z + 0.1); g.shade.scale.set(w * 1.15, w * 0.4, 1); g.shade.material.uniforms.uOpacity.value = 0.5 * smooth(span(g.out, 0.72, 1)) * down;
        // its stack comes a little apart and lights up from the top floor down
        g.lit = still ? Math.max(to, lamp) : damp(g.lit, Math.max(to, lamp), 3.2, dt);
        tw.open = lerp(0.5, 0.2, bye) * smooth(g.lit);
        tw.dim = (1 - g.lit) * lerp(0.1 * lean.k, 0.26 * lampOn, bye);
        for (let k = 0; k < 9; k++) {
          const day = g.lit * (0.32 + 0.5 * Math.max(0, 1 - Math.abs(age * 7 - 2 - k) / 2.2)), eve = lamp * 0.3 * clamp01(level - k + 1) + lamp * 0.55 * Math.max(0, 1 - Math.abs(level - k) / 1.15);
          tw.floors[k].lit = lerp(day, eve, bye);
        }
      }

      // ---- what it is good for
      jobs(time, still);

      // ---- the words
      size();
      for (let i = 0; i < label.length; i++) {
        const l = label[i], what = l.what.note, lit = guests[i].run < 0.97; what.on = l.name.note.on = lit && walk.i === 0 && came > 0.75 + i * 0.17;
        if (what.group.visible) { v.copy(l.what.at); v.y += 0.022 * spots[i].hover; what.move(v); l.name.note.move(l.name.at); what.spec.tone[0] = pick === i || spots[i].hover > 0.5 ? RED : INK; }
      }
      for (let i = 0; i < 5; i++) { const n = says[i]; n.note.on = guests[i].run > 0.9 && (pick === i || all) && walk.i === 0; if (n.note.group.visible) n.note.move(n.at); }
      for (const w of ways) {
        w.note.on = home === 1;
        if (!w.note.group.visible) continue;
        w.hover += ((w.over ? 1 : 0) - w.hover) * (still ? 1 : 1 - Math.exp(-12 * dt)); w.note.spec.tone[0] = w.hover > 0.5 ? RED : INK;
        v.copy(w.at); v.y += 0.03 * w.hover; w.note.move(v);
        // the link lies over its slip
        const l = w.note.lines[0], a = l.w * w.note.H * 0.5 + 0.04, b = l.h * w.note.H * 0.62, p = ctx.labels.project(v2.set(w.at.x - a, w.at.y + b, w.at.z)), px = p.x, py = p.y, q = ctx.labels.project(v2.set(w.at.x + a, w.at.y - b, w.at.z)), box = w.box;
        if (Math.abs(px - box[0]) + Math.abs(py - box[1]) + Math.abs(q.x - px - box[2]) + Math.abs(q.y - py - box[3]) > 0.8) {
          box[0] = px; box[1] = py; box[2] = q.x - px; box[3] = q.y - py;
          const s = w.a.style; s.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0)`; s.width = `${box[2].toFixed(1)}px`; s.height = `${box[3].toFixed(1)}px`;
        }
      }

      // ---- the evening
      const eve = house.night;
      for (const l of lamps) {
        const flick = still ? 1 : 1 + 0.035 * Math.sin(time * 3.3 + l.k * 2) + 0.02 * Math.sin(time * 7.7 + l.k * 3), on = smooth(span(eve, 0.25 + l.k * 0.1, 0.8 + l.k * 0.05));
        // by day the two stand just outside the picture. The ones along the way wait until the camera has passed them
        const x = l.k > 1 || phone ? l.x : l.x * lerp(1.27, 1, smooth(span(f, 0.05, 0.6))), there = l.k > 1 ? smooth((ctx.camera.position.z - l.z - 10) / 16) : 1;
        l.p.show = there; l.p.x = l.halo.position.x = l.pool.position.x = x; l.p.mesh.material.uniforms.uTint.value.setRGB(lerp(0.62, 1.04, on), lerp(0.58, 1.02, on), lerp(0.52, 1.0, on));
        l.halo.quaternion.copy(ctx.camera.quaternion); l.halo.material.uniforms.uOpacity.value = 0.3 * on * flick * there; l.pool.material.uniforms.uOpacity.value = (l.k > 1 ? 0.5 : 0.34) * on * flick * there;
      }
      studio.glow.amount = 1; studio.glow.radius = 7.5; studio.glow.cap = 0.62; studio.glow.color.set('#FFB765');
      { // the lamplight leans to the stack whose turn it is, a glow stands behind it and the spark goes down its floors
        const g = guests[Math.max(0, bright)], tw = g.tower, k = lampOn * g.lit, y = lerp(tw.height, 0, clamp01((level + 0.5) / 9));
        lampX = still ? tw.x : damp(lampX, bright < 0 ? 0 : tw.x, 3, dt);
        studio.glow.pos.set(0.55 * lampX * lampOn, 4.4, 7.2);
        aura.position.set(tw.x, 2.3, -1.6); aura.scale.set(8.4, 7.6, 1); aura.material.uniforms.uOpacity.value = 0.6 * k; aura.visible = k > 0.01;
        spark.position.set(tw.x - 1.08, y, 1.42); spark.scale.setScalar(1.05); spark.quaternion.copy(ctx.camera.quaternion);
        spark.material.uniforms.uOpacity.value = k * smooth(span(level, -0.6, 0)) * (1 - smooth(span(level, 7.4, 8.4))); spark.visible = k > 0.01;
      }
      studio.warmth = 0.3;
      if (dusk) dusk.material.uniforms.uOpacity.value = smooth(span(house.night, 0.35, 0.9));
      if (mat) mat.material.uniforms.uOpacity.value = 1 - smooth(span(f, 0.1, 0.5));

      // ---- what lives by itself
      for (let i = 0; i < 6; i++) {
        const s = steams[i], c = cups[i];
        if (c) {                                                                           // the cups move into the gaps between the stacks, one small hop each
          const k = smooth(span(f, 0.22 + i * 0.05, 0.66 + i * 0.05)); c.position.x = lerp(c.from, c.to, k); c.position.y = T.top + 0.16 * Math.sin(Math.PI * k); s.m.position.x = c.position.x; s.m.position.y = c.position.y + 0.46;
        }
        s.mat.uniforms.uOpacity.value = !c ? lerp(0.6, 0.42, eve) : 0.52 * (1 - guests[i].out) * smooth(span(u, 0.2, 0.5));
        s.m.rotation.y = Math.atan2(ctx.camera.position.x - s.m.position.x, ctx.camera.position.z - s.m.position.z); s.tick(still ? 3 : ctx.time);
      }
      for (let k = 0; k < petals.length; k++) {
        const p = petals[k], share = k % 3 ? smooth(span(f, 0.35, 0.95)) : 1;
        if (p.still) { p.m.scale.setScalar(p.w * (k % 8 === 3 ? 1 : share)); p.m.visible = share > 0.02 || k % 8 === 3; continue; }
        const fall = 12.5, y = still ? (p.ph * 1.7) % fall : fall - ((ctx.time * p.v + p.ph) % fall), a = time * p.s + p.a;
        p.m.position.set(p.x + 1.1 * Math.sin(a * 0.7) - (fall - y) * 0.22, y, p.z + 0.5 * Math.cos(a * 0.6));
        v.copy(p.m.position).project(ctx.camera);                  // none falls across the words
        const off = phone ? 1 : smooth(Math.max(Math.abs(v.x + 0.36) - 0.46, Math.abs(v.y - 0.62) - 0.3) / 0.05);
        p.m.rotation.set(a * 0.9, a * 0.5, p.a + 0.8 * Math.sin(a)); p.m.scale.setScalar(p.w * share * off * smooth(y / 0.5) * smooth((fall - y) / 0.8)); p.m.visible = share > 0.02;
      }
      v.lerpVectors(branchAt[0], branchAt[1], bye);
      branch.show = 1; branch.x = v.x; branch.y = v.y; branch.z = v.z; branch.w = lerp(6.2, 8.6, bye);

      for (let i = 0; i < 5; i++) { const s = spots[i]; s.on = (walk.i === 0 && came > 1.6) || home === 1; s.h = f > 0.5 ? 3.2 : phone ? 2.4 : 2.7; }
      touch.update(dt);
    },
    dispose() {
      walk.dispose(); touch.dispose(); branch.drop();
      for (const l of label) { l.name.note.drop(); l.what.note.drop(); }
      for (const n of says) n.note.drop();
      for (const w of ways) { w.note.drop(); for (const [e, f] of [['pointerenter', w.on], ['focus', w.on], ['pointerleave', w.off], ['blur', w.off]]) w.a.removeEventListener(e, f); w.a.removeAttribute('style'); }
      for (const n of names) n[3].classList.remove('is-now');
      for (const g of guests) if (g.prop) g.prop.drop();
      for (const s of things) s.p.drop();
      string.dispose();
      for (const l of lamps) l.p.drop();
      room.removeFromParent();
      for (const o of bin) o.dispose();
    },
  };
}
