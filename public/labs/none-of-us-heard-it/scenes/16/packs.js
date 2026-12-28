// The shopping: tins, cartons, jars, a bottle. Shapes from a few lines, labels drawn here. One unit is about the height of a tin.
const PX = 330;                                                               // label pixels per unit
export function makePacks(kit, THREE) {
  const own = [], keep = (x) => (own.push(x), x), lamps = [];                 // lamps: everything that shines when the strip lights do
  const std = (o, shine = 1) => { const m = keep(new THREE.MeshStandardMaterial(o)); m.userData.shine = shine; lamps.push(m); return m; };
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
  const tex = (c) => { const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const steel = std({ color: '#c3c7ca', metalness: 1, roughness: .27 }, 1.25);

  // ---- shapes ----
  // the outline of a tin seen from above: n 2 is round, larger n is a box with soft corners. Even steps along the outline; .25 is the front, .75 the back
  function outline(w, d, n, seg) {
    const at = (a) => { const c = -Math.cos(a), s = Math.sin(a), e = 2 / n; return [w / 2 * Math.sign(c) * Math.abs(c) ** e, d / 2 * Math.sign(s) * Math.abs(s) ** e]; };
    const M = 1440, P = [at(0)], L = [0]; for (let i = 1; i <= M; i++) { P.push(at(i / M * 2 * Math.PI)); L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); }
    const o = []; let j = 0; for (let i = 0; i <= seg; i++) { const s = i / seg * L[M]; while (j < M - 1 && L[j + 1] < s) j++; const f = (s - L[j]) / (L[j + 1] - L[j] || 1); o.push([P[j][0] + (P[j + 1][0] - P[j][0]) * f, P[j][1] + (P[j + 1][1] - P[j][1]) * f]); }
    o.len = L[M]; return o;
  }
  // a wall drawn round the outline. prof: [[how wide, height], ...] from bottom to top
  function wall(o, prof) {
    const p = [], nn = [], uv = [], ix = [], S = o.length, y0 = prof[0][1], y1 = prof.at(-1)[1];
    prof.forEach(([k, y], r) => o.forEach(([x, z], i) => {
      const a = o[i === 0 ? S - 2 : i - 1], b = o[i === S - 1 ? 1 : i + 1], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1, q0 = prof[Math.max(0, r - 1)], q1 = prof[Math.min(prof.length - 1, r + 1)], out = Math.hypot(x, z), dr = (q1[0] - q0[0]) * out, dy = q1[1] - q0[1], m = Math.hypot(dr, dy) || 1;
      p.push(x * k, y, z * k); nn.push(-tz / l * dy / m, -dr / m, tx / l * dy / m); uv.push(i / (S - 1), (y - y0) / ((y1 - y0) || 1)); }));
    for (let r = 0; r < prof.length - 1; r++) for (let i = 0; i < S - 1; i++) { const a = r * S + i, b = a + 1, c = a + S, d = c + 1; ix.push(a, b, c, b, d, c); }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
  }
  const join = (L) => { const p = [], n = [], u = [], ix = []; let k = 0; for (const g of L) { p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); u.push(...g.attributes.uv.array); for (const i of g.index.array) ix.push(i + k); k += g.attributes.position.count; } const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g; };
  function tin(w, h, d, n, label, seg = 56) {                                 // label(c, W, H, front, back): draws on the unrolled wall
    const o = outline(w, d, n, seg), W = Math.min(1700, o.len * PX), H = W * (h - .1) / o.len, c = sheet(W, H); label(c.getContext('2d'), c.width, c.height, c.width * .25, c.width * .75, c.width / o.len);
    const e = .016 / w * 2, G = new THREE.Group();
    G.add(new THREE.Mesh(wall(o, [[1, .05], [1, h - .05]]), std({ map: tex(c), roughness: .42, metalness: .05 })));
    G.add(new THREE.Mesh(join([wall(o, [[.97, 0], [1 + e, .006], [1 + e, .03], [1, .05]]), wall(o, [[1, h - .05], [1 + e, h - .034], [1 + e, h - .008], [1, h], [1 - e * 2, h - .004], [1 - e * 3, h - .035], [.8, h - .033], [.78, h - .022], [.7, h - .022], [.68, h - .033], [.001, h - .03]])]), steel));
    return Object.assign(G, { size: [w, h, d] });
  }
  function carton(w, h, d, face, side = '#ddd', r = .022, rough = .5) {        // front and one side lie next to each other on one picture
    const fw = w * PX, sw = d * PX, H = h * PX, c = sheet(fw + sw + 8, H), g2 = c.getContext('2d'), W = c.width; g2.fillStyle = side; g2.fillRect(0, 0, W, H); g2.save(); g2.beginPath(); g2.rect(0, 0, fw, H); g2.clip(); face(g2, fw, H, PX); g2.restore();
    const p = [], n = [], uv = [], ix = [], X = w / 2, Y = h / 2, Z = d / 2, cl = (v, m) => Math.max(-m, Math.min(m, v));
    for (const [ax, ay, az, U, V, D, what] of [['x', 'y', 'z', X, Y, Z, 0], ['x', 'y', 'z', X, Y, -Z, 2], ['z', 'y', 'x', Z, Y, X, 1], ['z', 'y', 'x', Z, Y, -X, 1], ['x', 'z', 'y', X, Z, Y, 2], ['x', 'z', 'y', X, Z, -Y, 2]]) {
      const base = p.length / 3, gu = [-U, -U + r, U - r, U], gv = [-V, -V + r, V - r, V];
      for (const v of gv) for (const u of gu) { const q = { x: 0, y: 0, z: 0 }; q[ax] = u; q[ay] = v; q[az] = D; const i = [cl(q.x, X - r), cl(q.y, Y - r), cl(q.z, Z - r)], e = [q.x - i[0], q.y - i[1], q.z - i[2]], l = Math.hypot(...e) || 1; p.push(i[0] + e[0] / l * r, i[1] + e[1] / l * r + Y, i[2] + e[2] / l * r); n.push(e[0] / l, e[1] / l, e[2] / l);
        const a = (u + U) / (2 * U), b = (v + V) / (2 * V); uv.push(what === 0 ? a * fw / W : what === 1 ? (fw + 2 + a * sw) / W : (W - 3) / W, what === 2 ? .5 : b); }
      const flip = (az === 'z' ? D < 0 : az === 'x' ? D > 0 : D > 0);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const a = base + j * 4 + i, b = a + 1, k = a + 4, m = k + 1; flip ? ix.push(a, k, b, b, k, m) : ix.push(a, b, k, b, m, k); }
    }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    const G = new THREE.Group(); G.add(new THREE.Mesh(g, std({ map: tex(c), roughness: rough }))); return Object.assign(G, { size: [w, h, d] });
  }

  // ---- drawing ----
  function word(c, s, font, x, y, w, h, fill, line, lw = 0) {                 // as large as fits; a little wider or narrower than the letters were drawn is fine on a packet
    c.save(); c.font = `200px ${font}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const m = c.measureText(s), tw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, th = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; let kx = w / tw, ky = h / th; kx = Math.min(kx, ky * 1.22); ky = Math.min(ky, kx * 1.3);
    c.translate(x + (w - tw * kx) / 2, y + (h - th * ky) / 2); c.scale(kx, ky); const X = m.actualBoundingBoxLeft, Y = m.actualBoundingBoxAscent; if (line) { c.lineJoin = 'round'; c.lineWidth = lw * 2 / Math.sqrt(kx * ky); c.strokeStyle = line; c.strokeText(s, X, Y); } c.fillStyle = fill; c.fillText(s, X, Y); c.restore();
  }
  const R = kit.random(161616), box = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }, dot = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  function barcode(c, x, y, w, h) { c.fillStyle = '#fbfaf4'; c.fillRect(x - w / 2 - h * .12, y - h * .62, w + h * .24, h * 1.3); c.fillStyle = '#17181a'; const r = kit.random(5); let q = x - w / 2; const u = w / 95; while (q < x + w / 2 - u) { const b = Math.ceil(r() * 3) * u; c.fillRect(q, y - h / 2, Math.min(b, x + w / 2 - q), h); q += b + Math.ceil(r() * 3) * u; } }
  const plain = (name, kW) => (c, W, H, f, b, u) => {                          // the tins without a name: a bar code in front, the word behind
    c.fillStyle = '#eeebe0'; c.fillRect(0, 0, W, H); c.fillStyle = '#2b4c9b'; for (const y of [.045, .09, .885, .93]) c.fillRect(0, H * y, W, H * .022); barcode(c, f, H * .49, Math.min(kW * u * .62, H * .95), H * .40);
    word(c, name, 'value', b - kW * u / 2, H * .24, kW * u, H * .52, '#1f3f92'); };
  const picture = (bg, band, draw) => (c, W, H, f, b, u) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); for (const x of [f, b]) { c.save(); c.translate(x, H * .5); draw(c, u, H); c.restore(); } c.fillStyle = band; c.fillRect(0, 0, W, H * .10); c.fillRect(0, H * .9, W, H * .1); };

  // ---- words ----
  const W = {};
  W.YOU = tin(.98, 1.0, .98, 2, plain('YOU', .82));
  W.LOOKED = tin(1.72, .92, .86, 3.4, plain('LOOKED', 1.42), 72);
  W.YOUR = tin(1.12, 1.0, .98, 2.5, plain('YOUR', .94));
  W.SO = carton(.86, 1.02, .42, (c, w, h) => { c.fillStyle = '#1d3fae'; c.fillRect(0, 0, w, h); const r = ['#f4b400', '#ef6c12', '#e2231a', '#ef6c12', '#f4b400', '#ef6c12', '#e2231a']; for (let i = 0; i < 7; i++) dot(c, w / 2, h * .47, w * (.78 - i * .1), r[i]); word(c, 'SO', 'so', w * .06, h * .24, w * .88, h * .44, '#fff', '#14307f', 9); c.fillStyle = '#1d3fae'; c.fillRect(0, h * .87, w, h * .13); c.fillStyle = '#fff'; for (let i = 0; i < 5; i++) dot(c, w * (.14 + i * .18), h * .935, h * .02, '#fff'); }, '#1d3fae');
  W.HAPPY = carton(1.62, 1.16, .40, (c, w, h) => { c.fillStyle = '#ffd21f'; c.fillRect(0, 0, w, h); c.save(); c.translate(w * .5, h * 1.04); c.fillStyle = '#ffb000'; for (let i = 0; i < 26; i++) { c.rotate(2 * Math.PI / 26); c.beginPath(); c.moveTo(0, 0); c.lineTo(w * .09, -w * 1.2); c.lineTo(-w * .02, -w * 1.2); c.fill(); } c.restore(); dot(c, w * .5, h * 1.06, w * .24, '#fff6da'); for (let i = 0; i < 22; i++) { const a = Math.PI * (1.08 + .84 * R()), q = w * (.05 + .16 * R()); c.strokeStyle = ['#d98a1f', '#c9741a', '#e9a23b'][i % 3]; c.lineWidth = w * .017; c.beginPath(); c.arc(w * .5 + Math.cos(a) * q * 1.1, h * 1.04 + Math.sin(a) * q * .9, w * .02, 0, 7); c.stroke(); } word(c, 'HAPPY', 'happy', w * .045, h * .12, w * .91, h * .47, '#e3241d', '#fff', 11); }, '#f6b90a');
  W.TO = carton(.70, .72, .40, (c, w, h) => { c.fillStyle = '#f7f1e3'; c.fillRect(0, 0, w, h); c.fillStyle = '#c4161c'; c.fillRect(0, h * .16, w, h * .68); c.fillStyle = '#2f7d32'; c.fillRect(0, h * .84, w, h * .05); word(c, 'TO', 'to', w * .1, h * .25, w * .8, h * .5, '#fff8ea'); }, '#c4161c');
  W.SEE = tin(1.06, .96, .98, 2.3, (c, w, h, f, b, u) => { c.fillStyle = '#f47b12'; c.fillRect(0, 0, w, h); for (const x of [f, b]) { c.save(); c.translate(x, 0); for (let i = -3; i <= 3; i++) { c.save(); c.translate(i * u * .15, h * .98); c.rotate(i * .10); c.fillStyle = '#ffb14a'; c.beginPath(); c.moveTo(-u * .055, 0); c.quadraticCurveTo(-u * .05, -h * .26, 0, -h * .32); c.quadraticCurveTo(u * .05, -h * .26, u * .055, 0); c.fill(); c.restore(); } word(c, 'SEE', 'see', -u * .43, h * .13, u * .86, h * .48, '#fff', '#155c2b', 9); c.restore(); } c.fillStyle = '#155c2b'; c.fillRect(0, 0, w, h * .07); });
  W.ME = tin(.86, .70, .70, 2.6, (c, w, h, f, b, u) => { c.fillStyle = '#f7a8bd'; c.fillRect(0, 0, w, h); for (const x of [f, b]) { box(c, x - u * .37, h * .13, u * .74, h * .74, h * .37, '#fff5f3'); word(c, 'ME', 'me', x - u * .29, h * .25, u * .58, h * .50, '#b3123f'); } });
  W.HAD = carton(1.02, .84, .5, (c, w, h) => { c.fillStyle = '#123a2c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9b45a'; c.lineWidth = 7; c.strokeRect(w * .05, h * .06, w * .9, h * .88); word(c, 'HAD', 'had', w * .11, h * .22, w * .78, h * .56, '#ecc968'); }, '#123a2c');
  W.HAND = carton(1.42, 1.06, .42, (c, w, h) => { c.fillStyle = '#bfe3ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9f7f9'; for (let i = 0; i < 16; i++) dot(c, R() * w, R() * h, 6 + R() * 26, 'rgba(255,255,255,.55)'); const u = w * .062, x = w * .845, y = h * .60; c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = u * .9; for (const [i, l, a] of [[-1.35, 3.0, -.16], [-.45, 3.5, -.05], [.45, 3.3, .06], [1.35, 2.6, .18]]) { c.beginPath(); c.moveTo(x + i * u, y); c.lineTo(x + i * u + Math.sin(a) * l * u, y - Math.cos(a) * l * u); c.stroke(); } c.beginPath(); c.moveTo(x + u * 1.3, y + u * 1.6); c.lineTo(x + u * 2.55, y + u * .1); c.stroke(); c.beginPath(); c.roundRect(x - u * 1.8, y - u * .4, u * 3.6, u * 3.4, u * 1.2); c.fill(); word(c, 'HAND', 'hand', w * .045, h * .22, w * .66, h * .52, '#11607a'); }, '#8fcbd6');
  W.UP = carton(.98, .98, .7, (c, w, h) => { c.fillStyle = '#b98a57'; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${R() < .5 ? '90,55,20' : '235,200,150'},.05)`; c.fillRect(0, R() * h, w, 1 + R() * 4); } c.fillStyle = '#3a2512'; for (const x of [.13, .87]) { c.beginPath(); c.moveTo(w * x, h * .2); c.lineTo(w * (x + .085), h * .38); c.lineTo(w * (x + .035), h * .38); c.lineTo(w * (x + .035), h * .72); c.lineTo(w * (x - .035), h * .72); c.lineTo(w * (x - .035), h * .38); c.lineTo(w * (x - .085), h * .38); c.fill(); } c.fillRect(w * .08, h * .78, w * .84, h * .03); word(c, 'UP', 'up', w * .26, h * .2, w * .48, h * .5, '#3a2512'); }, '#a87a49', .012, .85);
  { // still water: a bottle of clear plastic with a paper band
    const o = outline(.80, .80, 2, 40), G = new THREE.Group(), g = wall(o, [[.92, 0], [1, .04], [1, .28], [.97, .32], [1, .36], [1, .82], [.97, .86], [.98, .92], [.80, 1.08], [.42, 1.2], [.34, 1.24], [.34, 1.30]]), c = sheet(o.len * PX, .44 * PX), q = c.getContext('2d');
    q.fillStyle = '#0d6fb8'; q.fillRect(0, 0, c.width, c.height); q.fillStyle = '#fff'; q.fillRect(0, 0, c.width, 9); q.fillRect(0, c.height - 9, c.width, 9); for (const x of [.25, .75]) word(q, 'STILL', 'still', c.width * x - .34 * PX, c.height * .17, .68 * PX, c.height * .66, '#fff');
    G.add(new THREE.Mesh(g, std({ color: '#bfe6ff', roughness: .08, transparent: true, opacity: .42 }, 1.6))); G.add(new THREE.Mesh(wall(outline(.815, .815, 2, 40), [[1, .37], [1, .81]]), std({ map: tex(c), roughness: .35 }))); G.add(new THREE.Mesh(wall(o, [[.38, 1.24], [.38, 1.38], [.36, 1.40], [.001, 1.40]]), std({ color: '#0d6fb8', roughness: .4 }))); W.STILL = Object.assign(G, { size: [.80, 1.36, .80] });
  }
  W.YEAH = tin(.66, 1.12, .66, 2, (c, w, h, f, b, u) => { c.fillStyle = '#101216'; c.fillRect(0, 0, w, h); for (const x of [f, b]) { c.save(); c.translate(x, h * .5); c.rotate(-.14); c.fillStyle = '#b7f01c'; c.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * Math.PI, q = i % 2 ? .24 : .40; c.lineTo(Math.cos(a) * u * q, Math.sin(a) * u * q * 1.1); } c.fill(); word(c, 'YEAH!', 'yeah', -u * .31, -h * .13, u * .62, h * .26, '#fff', '#101216', 9); c.restore(); } });
  W.NOBODY = tin(2.0, .86, .86, 4.2, (c, w, h, f, b, u) => { c.fillStyle = '#f3e3c1'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a1f1c'; c.fillRect(0, h * .14, w, h * .72); for (const x of [f, b]) word(c, 'NOBODY', 'nobody', x - u * .86, h * .24, u * 1.72, h * .50, '#fbeed2'); }, 72);
  const NOBODY = W.NOBODY; NOBODY.children[1].material = std({ color: '#f3e3c1', roughness: .6 });                    // a loaf in waxed paper, not a tin

  // ---- tins that stand about: only pictures on them ----
  const T = [];
  T.push(tin(.62, .74, .62, 2, picture('#f3ead6', '#c21f1f', (c, u) => { for (const [x, y, r] of [[-.11, .05, .13], [.12, .08, .14], [.01, -.12, .13]]) { dot(c, x * u, y * u, r * u, '#d5281f'); dot(c, (x - .04) * u, (y - .05) * u, r * u * .3, '#f07a62'); c.fillStyle = '#2f7d32'; c.fillRect(x * u - .02 * u, (y - r - .01) * u, .04 * u, .05 * u); } })));
  T.push(tin(.62, .58, .62, 2, picture('#dfeec9', '#1f6b35', (c, u) => { for (let i = 0; i < 40; i++) dot(c, (R() - .5) * .44 * u, (R() - .5) * .30 * u, .034 * u, ['#5fae3f', '#77c24f', '#4b9433'][i % 3]); })));
  T.push(tin(.86, .34, .60, 3, picture('#14507d', '#e8b62c', (c, u) => { c.fillStyle = '#cfe2ee'; for (const y of [-.05, .05]) { c.beginPath(); c.ellipse(0, y * u, .24 * u, .036 * u, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(.22 * u, y * u); c.lineTo(.31 * u, (y - .04) * u); c.lineTo(.31 * u, (y + .04) * u); c.fill(); } })));
  T.push(tin(.74, .84, .74, 2, picture('#f6c945', '#8a4b12', (c, u) => { c.strokeStyle = '#fff3c4'; c.lineWidth = .06 * u; for (const [x, y] of [[0, -.1], [-.12, .08], [.12, .08]]) { c.beginPath(); c.arc(x * u, y * u, .10 * u, 0, 7); c.stroke(); } })));
  T.push(tin(.62, .74, .62, 2, picture('#5d2a5e', '#e9d5ec', (c, u) => { for (let i = 0; i < 9; i++) dot(c, ((i % 3) - 1) * .11 * u, (Math.floor(i / 3) - 1) * .11 * u, .055 * u, i % 2 ? '#b8326b' : '#7d1f4f'); })));
  T.push(carton(.58, .92, .36, (c, w, h) => { c.fillStyle = '#e9eef1'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a9bb5'; c.fillRect(0, h * .55, w, h * .45); c.strokeStyle = '#2a9bb5'; c.lineWidth = 5; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(w * (.24 + i * .17), h * .34, w * .1, Math.PI, 0); c.stroke(); } dot(c, w * .5, h * .76, w * .2, '#fff'); }, '#2a9bb5'));
  T.push(carton(.95, .62, .40, (c, w, h) => { c.fillStyle = '#d64a8c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#ffd9ea' : '#8a1f56'; c.beginPath(); c.moveTo(w * (.02 + i * .2), h * .9); c.lineTo(w * (.12 + i * .2), h * .2); c.lineTo(w * (.22 + i * .2), h * .9); c.fill(); } }, '#a92f6a'));

  // ---- jars of honey, each with a light of its own ----
  const jo = outline(.52, .52, 2, 32), jg = join([wall(jo, [[.8, 0], [.98, .05], [1, .12], [1, .42], [.96, .5], [.82, .56], [.001, .56]])]), jl = wall(jo, [[.84, .55], [.86, .56], [.86, .66], [.83, .675], [.001, .675]]), lid = std({ color: '#efe9da', roughness: .35 });
  const jar = () => { const m = std({ color: '#e08a10', roughness: .10, emissive: '#ff9a1a', emissiveIntensity: .12 }, 1.5), G = new THREE.Group(); G.add(new THREE.Mesh(jg, m), new THREE.Mesh(jl, lid)); return Object.assign(G, { size: [.52, .68, .52], glow: m }); };

  // ---- eggs, one by one ----
  const eg = keep(new THREE.SphereGeometry(.105, 20, 14)); { const p = eg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setXYZ(i, p.getX(i) * (1 - y * .9), y * 1.32, p.getZ(i) * (1 - y * .9)); } eg.computeVertexNormals(); }
  const tray = carton(.92, .20, .52, (c, w, h) => { c.fillStyle = '#8d8b84'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${R() < .5 ? '50,50,45' : '200,198,188'},.12)`; c.fillRect(R() * w, R() * h, 3 + R() * 8, 2); } for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(40,38,34,.28)'; c.beginPath(); c.arc(w * (.18 + i * .32), 0, w * .13, 0, 7); c.fill(); } }, '#87857e', .03, .95);
  const shell = [std({ color: '#c98a5e', roughness: .6 }), std({ color: '#d8a07a', roughness: .6 }), std({ color: '#b97a50', roughness: .6 })];
  const eggs = () => { const G = tray.clone(), E = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(eg, shell[(i * 2) % 3]); m.position.set((i % 3 - 1) * .285, .24, i < 3 ? -.12 : .13); G.add(m); E.push(m); } return Object.assign(G, { size: [.92, .42, .52], eggs: E }); };

  // ---- a melon ----
  const mc = sheet(1024, 512), m2 = mc.getContext('2d'); m2.fillStyle = '#7fae4c'; m2.fillRect(0, 0, 1024, 512); for (let i = 0; i < 9; i++) { const x = i * 1024 / 9 + 30; m2.fillStyle = '#1e4d23'; m2.beginPath(); m2.moveTo(x, 0); const w = 26 + R() * 18; for (let y = 0; y <= 512; y += 16) m2.lineTo(x - w * (.5 + .5 * Math.sin(y / 512 * Math.PI)) - R() * 12, y); for (let y = 512; y >= 0; y -= 16) m2.lineTo(x + w * (.5 + .5 * Math.sin(y / 512 * Math.PI)) + R() * 12, y); m2.fill(); } for (let i = 0; i < 900; i++) { m2.fillStyle = `rgba(${R() < .5 ? '200,225,140' : '20,50,20'},.10)`; m2.fillRect(R() * 1024, R() * 512, 2 + R() * 9, 2 + R() * 9); }
  const melon = new THREE.Mesh(keep(new THREE.SphereGeometry(.30, 40, 28)), std({ map: tex(mc), roughness: .32 }));
  const mp = new THREE.Group(); mp.add(melon); melon.rotation.x = Math.PI / 2;                                         // the stripes run towards us, so that you see it roll

  const light = (L) => { for (const m of lamps) m.envMapIntensity = L * m.userData.shine; };
  return { W, T, jar, eggs, melon: mp, steel, std, tex, sheet, tin, carton, wall, outline, word, light, clone: (P) => { const g = P.clone(); g.size = P.size; return g; }, end() { for (const x of own) x.dispose?.(); } };
}

// The room the tins mirror: strip lights above, shelves left and right, a dark floor
export function makeRoom(THREE, renderer) {
  const s = new THREE.Scene(), add = (w, h, d, x, y, z, c, k = 1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); };
  add(20, 12, 30, 0, 2, 0, '#8b918c', .55); for (let i = -4; i < 6; i++) add(5, .05, .5, 0, 7.6, i * 2.6, '#f4fff2', 22); for (let i = 0; i < 26; i++) add(.3, .9, .8, i % 2 ? 9 : -9, -1.5 + (i % 5) * 1.5, -12 + i, ['#b5402c', '#d9a62a', '#38618c', '#6f9a45', '#d8d3c4'][i % 5], .9); add(16, 7, .1, 0, 3, 14.5, '#dfe6df', 1.5); add(20, .1, 30, 0, -3.9, 0, '#30332f', .5);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .02); p.dispose(); s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); return t;
}
