// The tea merchant's shop: what it costs. A wooden tag is always a plan, coins and the long receipt are always the price by
// the token, so the four stops need few words. 1 the five price tags on the hook rail. 2 the till whose receipt never ends,
// beside one tag that never changes. 3 a pair of scales: one tag against a coin for every time that plan was used up.
// 4 four tea tins, each with its tag. The light goes to whichever is best this week, and its figure looks out from under the lid.
// The prices and the four plans are read from the lists in sections/08-prices.astro.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, CylinderGeometry, Group, InstancedMesh, LatheGeometry, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, MeshMatcapMaterial, NoColorSpace, Object3D, PlaneGeometry, RepeatWrapping, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import { backOut, clamp01, easeOut, lerp, smooth, span } from '../core/clock.js';
import { $$ } from '../core/dom.js';
import { createTouch } from '../core/touch.js';
import { createWalk } from '../core/walk.js';
import { art } from '../worlds/_default.js';
import { world } from '../worlds/index.js';

const TOP = 2.6, FRONT = 1.7;                        // the counter: how high its top is, how far its front edge stands out
const HOOKS = [0.1298, 0.1956, 0.2608, 0.3266, 0.3923], SPARE = 0.0646, RAIL = 0.1755, HOOK = 0.2285;      // the painted hooks we use, in shares of the set's picture
const TILL = { x: 2.2, z: -0.5, w: 3.5 }, WEST = -1.4, SCALES = 17.6;
const MINE_COINS = 25, OTHERS = 42;                  // a coin is one month of the plan: 20 to 30 of them, and more than 40
const TIN = { anthropic: [228, 130, 92], openai: [255, 240, 206], google: [92, 140, 214], meta: [60, 110, 200], xai: [74, 72, 80] };
const TAU = Math.PI * 2;

// ---- pictures drawn here: wood, a drawer, receipt paper, brass, coins, and the words on a wooden tag
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
function sheet(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
function texture(c, repeat) {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter;
  if (repeat) t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}
function grain(g, w, h, dark, light, n) {
  for (let k = 0; k < n; k++) {
    const y = rnd() * h, x = rnd() * w, l = w * (0.1 + 0.5 * rnd()), a = 0.05 + 0.16 * rnd();
    g.strokeStyle = rnd() > 0.45 ? dark : light; g.globalAlpha = a; g.lineWidth = 0.6 + 2.2 * rnd();
    for (const dx of [0, -w]) { g.beginPath(); g.moveTo(x + dx, y); g.bezierCurveTo(x + dx + l * 0.3, y + 5 * (rnd() - 0.5), x + dx + l * 0.7, y + 5 * (rnd() - 0.5), x + dx + l, y); g.stroke(); }
  }
  g.globalAlpha = 1;
}
const boards = () => sheet(2048, 512, (g, w, h) => {
  g.fillStyle = '#7C4526'; g.fillRect(0, 0, w, h);
  grain(g, w, h, '#3B1B0A', '#B97A46', 620);
  for (const y of [170, 341]) { g.fillStyle = 'rgba(30,12,4,.6)'; g.fillRect(0, y, w, 4); g.fillStyle = 'rgba(226,160,98,.35)'; g.fillRect(0, y + 4, w, 2); }
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(20,8,2,.5)'); s.addColorStop(0.5, 'rgba(20,8,2,0)'); s.addColorStop(0.97, 'rgba(255,196,120,0)'); s.addColorStop(1, 'rgba(255,206,140,.6)');
  g.fillStyle = s; g.fillRect(0, 0, w, h);
});
const lip = () => sheet(2048, 64, (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#C98A52'); s.addColorStop(0.12, '#8A5029'); s.addColorStop(0.8, '#63351A'); s.addColorStop(1, '#2C1407');
  g.fillStyle = s; g.fillRect(0, 0, w, h); grain(g, w, h, '#2C1407', '#B97A46', 60);
});
const drawer = () => sheet(400, 256, (g, w, h) => {
  g.fillStyle = '#331A0D'; g.fillRect(0, 0, w, h);
  const s = g.createLinearGradient(0, 14, 0, h - 14); s.addColorStop(0, '#6B3A20'); s.addColorStop(1, '#4D2814');
  g.fillStyle = s; g.fillRect(14, 14, w - 28, h - 28); g.save(); g.beginPath(); g.rect(14, 14, w - 28, h - 28); g.clip(); grain(g, w, h, '#2A1208', '#9A6038', 80); g.restore();
  g.fillStyle = 'rgba(236,170,104,.5)'; g.fillRect(14, 14, w - 28, 3); g.fillRect(14, 14, 3, h - 28); g.fillStyle = 'rgba(12,4,0,.6)'; g.fillRect(14, h - 19, w - 28, 5); g.fillRect(w - 18, 14, 4, h - 28);
  g.strokeStyle = 'rgba(18,6,0,.55)'; g.lineWidth = 3; g.strokeRect(34, 34, w - 68, h - 68); g.strokeStyle = 'rgba(220,150,90,.22)'; g.strokeRect(37, 37, w - 74, h - 74);
  const cx = w / 2, cy = h * 0.42, b = g.createLinearGradient(0, cy - 16, 0, cy + 60); b.addColorStop(0, '#F6D588'); b.addColorStop(0.4, '#C28F38'); b.addColorStop(1, '#6E4513');
  g.shadowColor = 'rgba(8,2,0,.7)'; g.shadowBlur = 8; g.shadowOffsetY = 6;
  g.strokeStyle = b; g.lineWidth = 9; g.beginPath(); g.ellipse(cx, cy + 22, 25, 23, 0, 0, TAU); g.stroke();
  g.fillStyle = b; g.beginPath(); g.roundRect(cx - 34, cy - 13, 68, 24, 9); g.fill(); g.beginPath(); g.arc(cx, cy - 1, 15, 0, TAU); g.fill();
});
// two folds of the receipt, one in the light and one turned from it. Every line of it is one more token
const paperRoll = () => sheet(512, 768, (g, w, h) => {
  for (let p = 0; p < 2; p++) {
    const y = p * h / 2, s = g.createLinearGradient(0, y, 0, y + h / 2);
    s.addColorStop(0, p ? '#D9C08F' : '#FFF8E6'); s.addColorStop(1, p ? '#EBD9B2' : '#F4E4C2'); g.fillStyle = s; g.fillRect(0, y, w, h / 2);
    g.fillStyle = p ? 'rgba(96,60,24,.42)' : 'rgba(255,255,255,.7)'; g.fillRect(0, y, w, 3);
    g.font = '400 58px "Instrument Serif"'; g.textBaseline = 'middle'; g.fillStyle = '#4A3420';
    for (let k = 0; k < 4; k++) {
      const ty = y + 52 + k * 94; g.textAlign = 'left'; g.fillText('token', 48, ty); g.textAlign = 'right'; g.fillText('$', w - 48, ty);
      g.fillStyle = 'rgba(74,52,32,.5)'; for (let x = 200; x < w - 100; x += 20) g.fillRect(x, ty + 12, 6, 5); g.fillStyle = '#4A3420';
    }
  }
  g.fillStyle = 'rgba(90,56,22,.28)'; g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h);
});
const brassBall = () => sheet(256, 256, (g, w, h) => {
  g.fillStyle = '#2E1403'; g.fillRect(0, 0, w, h);
  // a lamp up on the left, a dark room round it, and the red-brown counter shining back from below
  const s = g.createLinearGradient(w * 0.2, 0, w * 0.62, h); s.addColorStop(0, '#F2B04A'); s.addColorStop(0.3, '#DE9430'); s.addColorStop(0.5, '#8E4F12'); s.addColorStop(0.64, '#5A2A08'); s.addColorStop(0.8, '#B4691F'); s.addColorStop(1, '#5A2A08');
  g.fillStyle = s; g.beginPath(); g.arc(w / 2, h / 2, w * 0.49, 0, TAU); g.fill();
  const e = g.createRadialGradient(w / 2, h / 2, w * 0.36, w / 2, h / 2, w * 0.5); e.addColorStop(0, 'rgba(46,20,3,0)'); e.addColorStop(1, 'rgba(46,20,3,.85)'); g.fillStyle = e; g.fillRect(0, 0, w, h);
  const l = g.createRadialGradient(w * 0.36, h * 0.27, 2, w * 0.36, h * 0.27, w * 0.24); l.addColorStop(0, '#FFF6D8'); l.addColorStop(0.3, 'rgba(255,224,150,.85)'); l.addColorStop(1, 'rgba(255,196,96,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h);
});
const coinFace = (price) => sheet(256, 256, (g, w) => {
  const c = w / 2, s = g.createLinearGradient(20, 10, 230, 246); s.addColorStop(0, '#FFD98A'); s.addColorStop(0.5, '#F0AC3E'); s.addColorStop(1, '#BC7420');
  g.fillStyle = s; g.fillRect(0, 0, w, w);
  g.strokeStyle = '#8E4E0C'; g.lineWidth = 7; g.beginPath(); g.arc(c, c, 96, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(255,240,190,.85)'; g.lineWidth = 4; g.beginPath(); g.arc(c, c + 1, 88, 0, TAU); g.stroke();
  g.strokeStyle = '#5E3A0A'; g.lineWidth = 5; g.beginPath(); g.arc(c, c, 125, 0, TAU); g.stroke();
  g.font = '400 104px "League Gothic"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,240,196,.8)'; g.fillText(price, c, c + 8); g.fillStyle = '#6E3606'; g.fillText(price, c, c + 5);
});
const coinSide = () => sheet(512, 32, (g, w, h) => {
  for (let x = 0; x < w; x += 8) { const l = 0.5 + 0.5 * Math.cos((x / w) * TAU + 0.9); g.fillStyle = `rgb(${Math.round(122 + 133 * l)},${Math.round(66 + 122 * l)},${Math.round(12 + 72 * l)})`; g.fillRect(x, 0, 8, h); g.fillStyle = 'rgba(56,30,2,.45)'; g.fillRect(x, 0, 3, h); }
  g.fillStyle = 'rgba(255,236,170,.7)'; g.fillRect(0, 0, w, 5); g.fillStyle = 'rgba(40,20,0,.75)'; g.fillRect(0, h - 6, w, 6);
});
// the small official mark on its white plate. Grok's file holds an empty blur box that a texture may not carry: the drawing leaves it out, the file stays as it is
async function markOn(ctx, id) {
  const m = world(id).marks, t = await ctx.textures.markPlate({ url: m.icon, name: id, plate: m.plate, clear: m.clear }), c = t.image;
  if (t.userData.over) {
    const svg = (await (await fetch(m.icon)).text()).replace(/<foreignObject[\s\S]*?<\/foreignObject>/g, ''), url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })), img = new Image();
    await new Promise((ok) => { img.onload = img.onerror = ok; img.src = url; });
    const h = c.height * t.userData.over; if (img.naturalWidth) c.getContext('2d').drawImage(img, (c.width - h) / 2, (c.height - h) / 2, h, h); URL.revokeObjectURL(url);
  }
  t.dispose();
  return c;
}
// what a wooden tag says: its mark, one big price, the plan's name under it, and maybe the steps below and above
function tagFace(wood, { mark, big, name = '', low = '', high = '' }, plain) {
  const more = low && !plain ? 160 : 0;                              // the board grows longer to hold a third line
  return sheet(674, 908 + more, (g, w, h) => {
    g.imageSmoothingQuality = 'high'; const k = wood.width / w;
    if (more) { g.drawImage(wood, 0, 0, wood.width, 600 * k, 0, 0, w, 600); g.drawImage(wood, 0, 600 * k, wood.width, 230 * k, 0, 599.5, w, 230.5 + more); g.drawImage(wood, 0, 830 * k, wood.width, wood.height - 830 * k, 0, 829.5 + more, w, 78.5); } else g.drawImage(wood, 0, 0, w, h);
    const cx = 337, line = (t, font, y, color, x = cx, wide = 560) => { g.font = font; const m = g.measureText(t).width, k = Math.min(1, wide / m); g.save(); g.translate(x, y); g.scale(k, 1); g.textAlign = 'center'; g.fillStyle = 'rgba(255,232,180,.55)'; g.fillText(t, 0, 3); g.fillStyle = color; g.fillText(t, 0, 0); g.restore(); };
    const plate = (s, y) => { if (!mark) return; g.save(); g.shadowColor = 'rgba(60,24,4,.5)'; g.shadowBlur = 10; g.shadowOffsetY = 5; g.drawImage(mark, cx - s / 2, y, s, s); g.restore(); };
    if (plain) { plate(168, 408); line(big, '400 268px "League Gothic"', 806, '#A02A18'); return; }
    plate(low ? 192 : 168, low ? 392 : 392);
    if (low) {
      line(big, '400 226px "League Gothic"', 778, '#A02A18'); line(name, 'italic 400 80px "Instrument Serif"', 856, '#2C1406', cx, 500);
      g.fillStyle = 'rgba(74,36,12,.45)'; g.fillRect(70, 884, 534, 3); g.fillRect(335, 902, 3, 104);
      line(low, '400 100px "League Gothic"', 992, '#3A1E0C', 196, 220); line(high, '400 100px "League Gothic"', 992, '#3A1E0C', 476, 240);
    } else { line(big, mark ? '400 214px "League Gothic"' : '400 232px "League Gothic"', mark ? 738 : 700, '#A02A18'); if (name) line(name, 'italic 400 88px "Instrument Serif"', mark ? 820 : 802, '#2C1406'); }
  });
}
// a tea tin of another colour: its green paper takes the colour, its gold rings stay
function tinFace(img, rgb) {
  return sheet(566, 620, (g, w, h) => {
    g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      const l = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2], paper = clamp01((0.13 - (p[i] - p[i + 1]) / Math.max(24, p[i])) / 0.07) * clamp01((212 - l) / 24), s = Math.min(1.12, Math.pow(l / 158, 0.86));
      for (let k = 0; k < 3; k++) p[i + k] = lerp(p[i + k], Math.min(255, rgb[k] * s), paper);
    }
    g.putImageData(d, 0, 0);
  });
}

// the tin in three pieces, so it can open: its dark inside with the rim behind, the body, and the lid
function tinParts(img, rgb) {
  const whole = tinFace(img, rgb), w = whole.width, h = whole.height, cx = 282, cy = 172;
  const mouth = (g, d = 0) => { g.beginPath(); g.moveTo(cx - 238 - d, -4); g.lineTo(cx + 238 + d, -4); g.lineTo(cx + 238 + d, cy); g.ellipse(cx, cy, 238 + d, 63 + d, 0, 0, Math.PI); g.closePath(); };
  const back = sheet(w, h, (g) => {
    g.strokeStyle = '#9A6420'; g.lineWidth = 15; g.beginPath(); g.ellipse(cx, cy + 4, 238, 61, 0, Math.PI, TAU); g.stroke(); g.strokeStyle = '#F2C770'; g.lineWidth = 4; g.beginPath(); g.ellipse(cx, cy, 238, 62, 0, Math.PI, TAU); g.stroke();
    const s = g.createRadialGradient(cx, cy + 40, 10, cx, cy + 20, 240); s.addColorStop(0, '#FFC868'); s.addColorStop(0.45, '#B0601C'); s.addColorStop(1, '#3A1606'); g.fillStyle = s; g.beginPath(); g.ellipse(cx, cy + 3, 234, 62, 0, 0, TAU); g.fill();
  });
  const body = sheet(w, h, (g) => { g.drawImage(whole, 0, 0); g.globalCompositeOperation = 'destination-out'; mouth(g, -0.5); g.fill(); });
  const lid = sheet(w, h, (g) => { mouth(g, 1); g.clip(); g.drawImage(whole, 0, 0); });
  return [back, body, lid];
}
// a small paper lantern on the same red loop as the tags, on a cord as long as the picture is tall
const lanternFace = (wood, img, tall) => sheet(674, tall, (g) => {
  const k = wood.width / 674; g.imageSmoothingQuality = 'high';
  g.fillStyle = '#A8301C'; g.fillRect(339, 250, 12, tall - 980 + 30); g.fillStyle = 'rgba(255,170,130,.5)'; g.fillRect(341, 250, 3, tall - 980 + 30);
  g.drawImage(wood, 0, 0, wood.width, 274 * k, 0, 0, 674, 274); g.drawImage(img, 45, tall - 740, 600, (600 * img.height) / img.width);
});
// the dark of the room, as an ink mask: a wide round fall with no edge to find
const gloom = () => sheet(256, 256, (g, w) => { const s = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); for (let k = 0; k <= 16; k++) { const v = Math.round(255 * (1 - smooth(k / 16))); s.addColorStop(k / 16, `rgb(${v},${v},${v})`); } g.fillStyle = s; g.fillRect(0, 0, w, w); });

export function create(ctx, el, sec) {
  const { rig, row, studio, house, mats, textures, scene, phone } = ctx;
  const STAND = phone ? 4.5 : 5.7, STEP = 3.3;
  // where the tins stand: side by side on the counter, and on a phone two of them on a small chest behind the other two
  const TINS = phone ? [[0.95, 0, 0.45], [3.65, 0, 0.35], [0.95, STEP, -1.55], [3.65, STEP, -1.6]] : [[-1.5, 0, 0.1], [1.15, 0, -0.35], [3.8, 0, 0.1], [6.5, 0, -0.35]];
  const trash = [], keep = (x) => { trash.push(x); return x; };
  const all = new Group(); all.visible = false; scene.add(all);
  const shop = new Group(), till = new Group(), scales = new Group(), tins = new Group(), rail = new Group();
  all.add(shop, till, scales, tins, rail); till.position.x = WEST;
  const soft = textures.soft(true), flat = keep(new PlaneGeometry(1, 1)), hang = keep(new PlaneGeometry(1, 1).translate(0.5 - 0.556, 0.05 - 0.5, 0));
  const wood = textures.load(art('house', 'shop-2'));
  const shadeMat = (o, tint = '#140802') => keep(mats.paper(soft, { side: -1, blended: true, mask: true, tint, opacity: o }));
  // a soft shadow lying on the counter or on the floor
  const contact = (g, x, y, z, w, d, o = 0.6) => { const m = new Mesh(flat, shadeMat(o)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.scale.set(w, d, 1); m.renderOrder = 1; g.add(m); return m; };

  // ---- the places to stand: up at the hooks, over the counter, close to the scales, and low in front of the tins
  const cams = phone
    ? [rig.orbit(14, 70, 9, [-9.4, 12.2, -19.4], { cy: 0.24 }), rig.orbit(12, 47, 14, [1.9 + WEST, 3.0, 1], { cy: 0.3 }), rig.orbit(14, 29, 8, [SCALES + 0.1, 5.2, 0], { cy: 0.3 }), rig.orbit(-8, 37, 9, [2.3, 6.2, 0], { cy: 0.375 })]
    : [rig.orbit(9, 25.6, 8.3, [-9.2, 12.5, -19.6], { cx: 0.475, cyd: 0.472 }), rig.orbit(14, 22, 7.8, [0.4 + WEST, 2.2, 0.6], { cx: 0.57, cyd: 0.56 }), rig.orbit(26, 13.7, 6.9, [SCALES, 4.6, 0], { cx: 0.635, cyd: 0.555 }), rig.orbit(-12, 18.1, 6.3, [2.5, 4.3, 0], { cx: 0.66, cyd: 0.585 })];
  const words = [{ x: 0.178, y: 0.7, w: 0.52, depth: 20 }, { x: 0.075, y: 0.125, w: 0.44, depth: 24 }, { x: 0.075, y: 0.104, w: 0.3, depth: 14 }, { x: 0.075, y: 0.17, w: 0.24, depth: 24 }];
  // the lamps leave a corner of each picture in the dark, and the words stand there: its middle and its reach, in shares of the window
  const corner = [[0.36, 1.16, 1.9, 1.5, 0.88], [0.04, 0.02, 1.35, 1.5, 0.86], [0.02, 0.12, 1.3, 1.7, 0.86], [0, 0.1, 1.2, 1.6, 0.88]];
  const walk = createWalk(ctx, el, sec, cams.map((c, k) => ({ cam: () => c, note: { ...words[k], tone: ['#FFF1D2', '#FFF1D2'], accent: ['#FFC65E', '#FFC65E'], night: 1 }, night: 1 })), { doors: [true, true], set: 'shop' });
  const dim = phone ? null : keep(texture(gloom())); if (dim) dim.colorSpace = NoColorSpace;
  const dusk = walk.notes.map((note) => { if (!note) return null; const m = new Mesh(flat, keep(mats.paper(dim, { side: -1, blended: true, mask: true, tint: '#1C0A03', opacity: 0, depthTest: false }))); m.renderOrder = 2.6; m.frustumCulled = false; note.group.add(m); return m; });
  // lamplight in the air: a bloom behind a thing, or a pool on the wood under it
  const light = (parent, w, h, order, free = false) => { const m = new Mesh(flat, keep(new MeshBasicMaterial({ map: textures.halo(), color: '#FF9A34', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, depthTest: !free }))); m.scale.set(w, h, 1); m.renderOrder = order; parent.add(m); return m; };
  const touch = createTouch(ctx, el);

  // ---- a wooden tag: it hangs by its loop, swings, and brightens when you reach for it
  const tags = [];
  function tag(parent, w, order, { shadow = 0, swing = 1 } = {}) {
    const g = new Group(), m = new Mesh(hang, keep(mats.paper(null, { side: -1, blended: true }))), t = { g, m, w, order, r: 454 / 337, a: 0, v: 0, k: 1, lit: 0, base: 1.25, out: 0, lean: 0, swing, ok: false };
    if (shadow) { const s = new Mesh(hang, shadeMat(0.5)); s.renderOrder = order - 0.5; s.position.set(0.16, -0.24, -shadow); s.scale.set(w * 1.3, w * 1.95, 1); g.add(s); t.s = s; }
    m.renderOrder = order; m.visible = false; g.add(m); parent.add(g); tags.push(t);
    return t;
  }
  const paint = (t, face) => Promise.all([wood, face.id ? markOn(ctx, face.id) : null]).then(([im, mark]) => { if (gone || !im) return; const c = tagFace(im.image, { ...face, mark }, face.plain), tex = keep(texture(c)); t.r = c.height / c.width; t.m.material.uniforms.uMap.value = tex; t.ok = true; });
  let gone = false;
  function sway(t, dt, time, n) {
    if (ctx.reduced) t.a = 0; else { t.v += (-26 * t.a - 1.9 * t.v + 0.32 * Math.sin(time * 1.15 + n * 1.9) * t.swing) * dt; t.a += t.v * dt; }
    t.m.rotation.z = t.a + t.lean; t.m.renderOrder = t.out > 0.08 ? 6.4 : t.order; if (t.s) { t.s.rotation.z = t.a; t.s.visible = t.ok; } t.m.visible = t.ok && t.k > 0.01;
    const s = t.w * (1 + 0.1 * t.out); t.m.scale.set(s, s * t.r, 1); t.m.position.z = 0.9 * t.out;
    t.m.material.uniforms.uTint.value.setScalar(t.base + 0.3 * t.lit);
  }

  // ---- 1: the hook rail, a tag for each company and its figure on top
  const order = ctx.data.order, hook = [], sits = [];
  const rows = $$('.ail-prices tbody tr', el).map((r) => ({ id: r.dataset.co, name: r.children[0].textContent.trim(), cells: [...r.children].slice(1).map((c) => [c.querySelector('b').textContent.trim(), (c.querySelector('i') || {}).textContent || '']) }));
  const priced = rows.map((r, k) => {
    const p = house.place('shop', HOOKS[k], HOOK, 0.42, new Vector3()); hook.push(p); sits.push(house.place('shop', HOOKS[k], RAIL, 0.5, new Vector3()));
    const t = tag(rail, 2.62, 6 + k * 0.01, { shadow: 0.36 });
    t.g.position.copy(p); t.g.rotation.y = -(HOOKS[k] - 0.5); t.base = 1.2;
    paint(t, { id: r.id, big: r.cells[1][0], name: r.cells[1][1], low: r.cells[0][0], high: r.cells[2][0], plain: phone });
    t.at = new Vector3(p.x, p.y - 2.4, p.z);
    t.spot = touch.spot({ at: () => t.at, w: 2.3, h: 3.4, label: `${r.name}: ${r.cells.map((c) => c.filter(Boolean).join(' ')).join(', ')}`, tap() { t.v += t.a > 0 ? -3.2 : 3.2; } });
    return t;
  });
  const figs = Object.fromEntries(order.map((id) => [id, house.prop(world(id).art.hero, { w: 1.5, pivot: [0.5, 1], order: 6.5 })]));

  // the sixth hook holds the lamp of this corner. On a phone that hook is out of the picture: two lanterns hang low from the rail, in front of the bare wall
  const lamps = (phone ? [[0.1627, 3.3, 1890], [0.3595, 2.6, 1980]] : [[SPARE, 2.45, 980]]).map(([x, w, tall]) => {
    const at = house.place('shop', x, HOOK, phone ? 0.3 : 0.5, new Vector3()), t = tag(rail, w, 5.8, { swing: 0.8 }), low = (tall - 420) * (w / 674), shine = light(rail, w * 4.9, w * 4.9, 2.8, true);
    t.base = 1.12; t.m.material.uniforms.uSelf.value = 1; t.g.position.copy(at); t.g.rotation.y = -(x - 0.5); shine.position.set(at.x, at.y - low, at.z);
    Promise.all([wood, textures.load(art('house', 'lanterns-1'))]).then(([b, l]) => { if (gone || !b || !l) return; const c = lanternFace(b.image, l.image, tall); t.r = c.height / c.width; t.m.material.uniforms.uMap.value = keep(texture(c)); t.ok = true; });
    return { t, shine };
  });

  // ---- the counter: boards on top, small drawers in front
  const wide = 52, x0 = -20;
  const slab = (c, w, h, rx, ry, set) => { const g = keep(new PlaneGeometry(w, h)), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rx, uv.getY(i) * ry); const m = new Mesh(g, keep(mats.paper(keep(texture(c, true)), { side: -1 }))); shop.add(m); set(m); return m; };
  slab(boards(), wide, FRONT * 2, 3.5, 1, (m) => { m.rotation.x = -Math.PI / 2; m.position.set(x0 + wide / 2, TOP, 0); });
  slab(lip(), wide, 0.26, 3, 1, (m) => m.position.set(x0 + wide / 2, TOP - 0.13, FRONT));
  slab(drawer(), wide, TOP - 0.26, wide / 1.24, 3, (m) => m.position.set(x0 + wide / 2, (TOP - 0.26) / 2, FRONT - 0.14));
  contact(shop, x0 + wide / 2, 0.012, FRONT + 0.5, wide * 1.1, 4.4, 0.75);

  // ---- 2: the till, its endless receipt, and the plan on its little stand
  const register = house.prop('shop-6', { w: TILL.w, pivot: [0.5, 0.95], order: 5 });
  const meter = document.createElement('canvas'); meter.width = 392; meter.height = 120;
  const meterTex = keep(texture(meter)); meterTex.generateMipmaps = false; meterTex.minFilter = LinearMipmapLinearFilter; meterTex.generateMipmaps = true;
  const digits = new Mesh(flat, keep(mats.paper(meterTex, { side: 0, blended: true, self: true })));
  digits.position.set(-0.042, 0.654, 0.01); digits.scale.set(0.452, 0.128, 1); digits.renderOrder = 5.2; register.mesh.add(digits);
  contact(till, TILL.x, TOP + 0.012, TILL.z + 0.1, TILL.w * 1.4, 1.5, 0.95);
  let shown = '';
  function count(v) {
    const t = `$${v.toFixed(2)}`; if (t === shown) return; shown = t;
    const g = meter.getContext('2d'); g.fillStyle = '#1B1310'; g.fillRect(0, 0, 392, 120);
    g.font = '400 112px "League Gothic"'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.shadowColor = '#FF9A3C'; g.shadowBlur = 16; g.fillStyle = '#FFD08A'; g.fillText(t, 372, 68); g.shadowBlur = 0; meterTex.needsUpdate = true;
  }
  // the way the paper takes: out of the till, along the counter, over its edge and away over the floor
  const curve = new CatmullRomCurve3([[1.15, 4.4, -1.55], [0.7, 4.75, -1.5], [0.1, 4.5, -1.25], [-0.4, 3.5, -0.92], [-1.0, 2.76, -0.62], [-2.0, 2.68, -0.5], [-3.6, 2.68, -0.55], [-5.0, 2.68, -0.3], [-5.75, 2.68, 0.45], [-5.95, 2.67, 1.3], [-5.98, 2.5, 1.86], [-5.98, 1.9, 2.02], [-5.96, 0.95, 2.1], [-5.9, 0.25, 2.4], [-5.6, 0.06, 3.15], [-4.6, 0.05, 4.1], [-2.8, 0.05, 4.5], [-0.8, 0.05, 4.1], [1.2, 0.05, 3.6], [3.2, 0.05, 3.7], [4.8, 0.05, 4.7], [5.2, 0.05, 6.4], [4.0, 0.05, 8.2], [1.6, 0.05, 9.6], [-1.4, 0.05, 10.8], [-4.2, 0.05, 12.6], [-6.4, 0.05, 15.4]].map((p) => new Vector3(phone && p[0] < 0 ? p[0] * 0.3 : p[0], p[1], p[2])), false, 'centripetal');
  const N = 640, HALF = 0.56, FOLD = 1.5, way = curve.getSpacedPoints(N), long = curve.getLength(), step = long / N, across = [], face = [];
  for (let i = 0; i <= N; i++) { const a = way[Math.max(0, i - 6)], b = way[Math.min(N, i + 6)], t = new Vector3().subVectors(b, a), w = new Vector3(-t.z, 0, t.x).normalize(); across.push(w); face.push(new Vector3().crossVectors(t.normalize(), w).normalize()); }
  for (const f of face) if (f.y < -0.2) f.negate();
  const rg = keep(new BufferGeometry()), pos = new Float32Array((N + 1) * 6), ruv = new Float32Array((N + 1) * 4), idx = [];
  for (let i = 0; i < N; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  rg.setAttribute('position', new BufferAttribute(pos, 3)); rg.setAttribute('uv', new BufferAttribute(ruv, 2)); rg.setIndex(idx);
  const roll = new Mesh(rg, keep(mats.paper(keep(texture(paperRoll(), true)), { side: -1, tint: '#FFFFFF' }))); roll.frustumCulled = false; till.add(roll);
  roll.material.uniforms.uTint.value.setScalar(1.2);
  const dark = new Float32Array((N + 1) * 6), sg = keep(new BufferGeometry()); sg.setAttribute('position', new BufferAttribute(dark, 3)); sg.setIndex(idx);
  const cast = new Mesh(sg, keep(new MeshBasicMaterial({ color: '#1C0A02', transparent: true, opacity: 0.42, depthWrite: false, side: 2 }))); cast.frustumCulled = false; cast.renderOrder = 1; till.add(cast);
  let drawn = -1;
  function print(L) {
    if (Math.abs(L - drawn) < 0.0005) return; drawn = L;
    const n = Math.min(N, Math.ceil(L / step)); let j = 0, u = 0, q2 = 0;
    for (let i = 0; i <= n; i++) {
      const s = Math.min(i * step, L), f = Math.min(N - 0.001, s / step), a = Math.floor(f), k = f - a, p = way[a], q = way[a + 1], w = across[a], e = face[a], left = L - s;
      const fold = Math.abs(((left / FOLD) % 1) * 2 - 1) - 0.5, flatOn = Math.min(1, e.y * e.y + 0.25), lift = 0.02 + 0.09 * (fold + 0.5) * flatOn * smooth(s / 2) + 0.5 * Math.pow(clamp01(1 - left / 0.7), 2) * flatOn;
      const x = lerp(p.x, q.x, k) + e.x * lift, y = lerp(p.y, q.y, k) + e.y * lift, z = lerp(p.z, q.z, k) + e.z * lift;
      pos[j++] = x - w.x * HALF; pos[j++] = y; pos[j++] = z - w.z * HALF; pos[j++] = x + w.x * HALF; pos[j++] = y; pos[j++] = z + w.z * HALF;
      ruv[u++] = 1; ruv[u++] = left / FOLD; ruv[u++] = 0; ruv[u++] = left / FOLD;
      const wide = HALF * 1.1, sx = lerp(p.x, q.x, k) + 0.1 * flatOn, sy = lerp(p.y, q.y, k) - 0.045 * flatOn, sz = lerp(p.z, q.z, k) - 0.1; dark[q2++] = sx - w.x * wide; dark[q2++] = sy; dark[q2++] = sz - w.z * wide; dark[q2++] = sx + w.x * wide; dark[q2++] = sy; dark[q2++] = sz + w.z * wide;
    }
    rg.setDrawRange(0, n * 6); sg.setDrawRange(0, n * 6); sg.attributes.position.needsUpdate = true; rg.attributes.position.needsUpdate = true; rg.attributes.uv.needsUpdate = true;
  }
  const brass = keep(new MeshMatcapMaterial({ matcap: keep(texture(brassBall())) }));
  const solid = (g, geo, x = 0, y = 0, z = 0) => { const m = new Mesh(keep(geo), brass); m.position.set(x, y, z); g.add(m); return m; };
  const turned = (list, n = 40) => new LatheGeometry(list.map(([r, y]) => new Vector2(r, y)), n);
  const tube = (list, r) => new TubeGeometry(new CatmullRomCurve3(list.map((p) => new Vector3(...p))), 60, r, 10);
  const stand = new Group(); stand.position.set(STAND, TOP, -0.2); till.add(stand);
  solid(stand, turned([[0.7, 0], [0.7, 0.05], [0.62, 0.11], [0.3, 0.16], [0.1, 0.26], [0.05, 0.4]]));
  solid(stand, tube([[0, 0.1, 0], [0, 1.4, 0], [0, 2.7, 0], [0.08, 3.25, 0], [0.42, 3.5, 0.06], [0.74, 3.32, 0.1], [0.78, 3.08, 0.12]], 0.05)); solid(stand, new SphereGeometry(0.09, 20, 14), 0.78, 3.05, 0.12);
  contact(till, STAND + 0.2, TOP + 0.012, 0.0, 2.6, 1.5, 0.7);
  // the plan: it leaves the rail behind the first tag, flies down with you and lands on the stand
  const plan = tag(all, 1.86, 7, {}), planEnd = new Vector3(STAND + WEST + 0.78, TOP + 3.12, 0.04), calm = light(till, 6.4, 6.4, 4.3); calm.position.set(STAND + 0.8, TOP + 1.9, -0.5); paint(plan, { big: rows[0].cells[1][0], name: el.querySelector('.ail-flat')?.textContent || '' });

  const age = [0, 0, 0, 0], idle = ctx.reduced ? 0 : 1;

  // ---- 3: the scales. The tag stands in one pan, the coins fall into the other
  const ARM = 1.85, HANG = 2.45, PIVOT = 3.75;
  scales.position.set(SCALES, TOP, 0);
  solid(scales, turned([[1.05, 0], [1.05, 0.08], [0.98, 0.14], [0.82, 0.18], [0.5, 0.24], [0.2, 0.4], [0.12, 0.62], [0.17, 0.78], [0.1, 0.94], [0.085, 3.1], [0.16, 3.26], [0.1, 3.42], [0.1, 3.7]]));
  contact(scales, 0, 0.012, 0.1, 3.6, 2.6, 0.8);
  const beam = new Group(); beam.position.y = PIVOT; scales.add(beam);
  solid(beam, tube([[-ARM, 0, 0], [-1.5, 0.13, 0], [-0.95, 0.02, 0], [-0.4, 0.1, 0], [0, 0.2, 0], [0.4, 0.1, 0], [0.95, 0.02, 0], [1.5, 0.13, 0], [ARM, 0, 0]], 0.07));
  solid(beam, new SphereGeometry(0.2, 28, 20), 0, 0.12, 0); solid(beam, turned([[0.09, 0.3], [0.13, 0.36], [0.06, 0.44], [0.1, 0.54], [0, 0.78]]));
  for (const d of [-1, 1]) solid(beam, new TorusGeometry(0.1, 0.035, 10, 24), d * ARM, -0.06, 0);
  const bowl = keep(turned([[0, -0.24], [0.46, -0.22], [0.86, -0.12], [1.05, 0.03], [1.1, 0.05], [1.1, 0.09], [1.03, 0.08], [0.82, -0.06], [0.45, -0.15], [0, -0.17]], 64)), link = keep(new TorusGeometry(0.042, 0.013, 6, 12));
  const dummy = new Object3D(), a = new Vector3(), b = new Vector3();
  const pans = [-1, 1].map((d) => {
    const g = new Group(); scales.add(g);
    solid(g, bowl, 0, -HANG, 0);
    const per = 34, chain = new InstancedMesh(link, brass, per * 3); keep(chain); chain.frustumCulled = false;
    for (let c = 0; c < 3; c++) {
      const th = -Math.PI / 2 + (c * TAU) / 3; a.set(0, -0.14, 0); b.set(Math.cos(th) * 1.05, -HANG + 0.07, Math.sin(th) * 1.05);
      for (let k = 0; k < per; k++) { dummy.position.lerpVectors(a, b, (k + 0.5) / per); dummy.lookAt(b); dummy.rotateY(Math.PI / 2); dummy.rotateX(k % 2 ? Math.PI / 2 : 0); dummy.scale.set(1.25, 0.8, 1); dummy.updateMatrix(); chain.setMatrixAt(c * per + k, dummy.matrix); }
    }
    g.add(chain);
    return { d, g };
  });
  const claude = el.querySelector('.ail-mine b')?.textContent.trim() || '';
  const worth = tag(scales, 1.18, 7, { swing: 0.4 }); worth.base = 1.3; paint(worth, { id: 'anthropic', big: claude, name: el.querySelector('.ail-mine i')?.textContent || '' });
  // where each coin comes to rest in the pan: seven small towers, the middle one the tallest
  const coinGeo = keep(new CylinderGeometry(0.315, 0.315, 0.125, 44)), coinMats = [new MeshBasicMaterial({ map: keep(texture(coinSide())) }), new MeshBasicMaterial({ map: keep(texture(coinFace(claude))) }), new MeshBasicMaterial({ color: '#8A5A14' })].map(keep);
  const coins = keep(new InstancedMesh(coinGeo, coinMats, OTHERS)); coins.frustumCulled = false; pans[1].g.add(coins);
  const rest = Array.from({ length: OTHERS }, (_, k) => {
    const lay = (n, tall) => { const i = n % 7; return [i, Math.floor(n / 7) + tall]; };
    const [i, up] = k < 21 ? lay(k, 0) : k < 25 ? [0, k - 18] : k < 39 ? (() => { const n = k - 25; return n % 7 ? [n % 7, 3 + Math.floor(n / 7)] : [0, 7 + Math.floor(n / 7)]; })() : [0, 9 + k - 39];
    const th = (i / 6) * TAU + 0.3, r = i ? 0.64 : 0; return { x: Math.cos(th) * r + 0.05 * (rnd() - 0.5), z: Math.sin(th) * r + 0.05 * (rnd() - 0.5), y: -HANG - (i ? 0.06 : 0.12) + 0.06 + up * 0.128, turn: rnd() * TAU, tilt: 0.05 * (rnd() - 0.5) };
  });
  // when a coin lands: one alone and the scales are level, then his 20 to 30, a breath, and what others measured this month
  const due = (k) => (k === 0 ? 0.6 : k < MINE_COINS ? 1.35 + 1.95 * Math.pow((k - 1) / 24, 0.62) : 4.5 + (k - MINE_COINS) * 0.07);
  const many = { n: 0, had: 0, tilt: -0.2, v: 0 };
  const heap = new Vector3(SCALES + 2.4, TOP + 4.1, 0.3), says = phone ? [] : [['20 to 30×', '#1B1713'], ['over 40×', '#A02A18']].map(([word, ink]) => ctx.ink.note([{ t: word, face: 'display', size: 0.066 }], { w: 0.24, align: 'center', order: 14, night: 0, slip: '#F6E7C4', tone: [ink], at: () => heap }).hang(cams[2]));
  const gold = light(scales, 5.6, 5.6, 4.3);
  // one coin lies on the counter by the scales. When you go on it stands up, rolls ahead of you to the tins and lies down there
  const paid = new Group(), spin = new Mesh(coinGeo, coinMats), PAID = 1.25, paidFrom = SCALES - 1.95, paidTo = phone ? 2.3 : -0.15; spin.scale.setScalar(PAID); paid.add(spin); all.add(paid);
  const under = contact(all, 0, TOP + 0.016, 1.12, 1, 0.5, 0.7);
  const panAt = new Vector3(), pan = touch.spot({ at: () => panAt, w: 2.2, h: 2.4, label: el.querySelector('.ail-others')?.textContent || '', tap() { age[2] = 0.3; many.had = many.n = 0; } });
  const tillAt = new Vector3(TILL.x + WEST, TOP + 1.9, 0), ring = touch.spot({ at: () => tillAt, w: 3.2, h: 3.6, label: el.querySelector('.ail-job')?.textContent || '', tap() { job.extra += 5; job.shake = 1; } });
  const planAt = new Vector3(STAND + WEST + 0.78, TOP + 1.7, 0), still = touch.spot({ at: () => planAt, w: 1.8, h: 2.2, label: plan.g ? `${rows[0].cells[1][0]} ${el.querySelector('.ail-flat')?.textContent || ''}` : '', tap() { plan.v += 4; } });
  const asks = parseFloat(rows[0].cells[1][0].slice(1)), job = { pass: 0, t: 0, extra: 0, got: 0, shake: 0, tick: 0, last: 0 };

  // ---- 4: a tin for each plan he pays for, and the light on the best one. high(px): how high a row of the tin's picture stands
  const TW = 2.6, tinGeo = keep(new PlaneGeometry(1, 1).translate(0, 0.425, 0)), high = (px) => ((286.75 - px) * TW) / 283;
  const drawnTins = {};
  const mine = $$('.ail-mine li', el).map((li, k) => {
    const id = li.dataset.co, price = li.querySelector('b').textContent.trim(), [x, up, z] = TINS[k], y = TOP + up, o = 5 + k * 0.1;
    const g = new Group(), lid = new Group(), [back, body, top] = [0, 0.04, 0.06].map((d) => { const m = new Mesh(tinGeo, keep(mats.paper(null, { side: -1, blended: true }))); m.scale.set(TW, (TW * 620) / 566, 1); m.renderOrder = o + d; m.visible = false; return m; });
    lid.position.y = high(80); top.position.y = -high(80); lid.add(top); g.add(back, body, lid); tins.add(g);
    (drawnTins[id] ||= textures.load(art('house', 'shop-4')).then((t) => (t && !gone ? tinParts(t.image, TIN[id]).map((c) => keep(texture(c))) : null))).then((maps) => { if (maps && !gone) maps.forEach((map, i) => { const m = [back, body, top][i]; m.material.uniforms.uMap.value = map; m.visible = true; }); });
    const t = tag(tins, 0.49 * TW, o + 0.07, { swing: 0.5 }); paint(t, { id, big: price, name: li.querySelector('i').textContent });
    const s = { id, x, y, z, o, g, lid, parts: [back, body, top], tag: t, shade: contact(tins, x, y + 0.014, z + 0.12, 3.4, 1.5, 0.85), on: 0, land: 0, at: new Vector3(x, y + 1.4, z) };
    s.spot = touch.spot({ at: () => s.at, w: 2.2, h: 2.7, label: `${li.querySelector('span').textContent}, ${price} ${li.querySelector('i').textContent}`, tap() { best.i = k; best.wait = 6; t.v += 3; } });
    return s;
  });
  // on a phone the back pair stands on a small chest of drawers
  if (phone) {
    const w = 5.9, cx = 2.3;
    slab(drawer(), w, STEP - 0.2, w / 1.24, 4, (m) => { m.position.set(cx, TOP + (STEP - 0.2) / 2, -0.75); tins.add(m); });
    slab(lip(), w + 0.2, 0.22, 0.4, 1, (m) => { m.position.set(cx, TOP + STEP - 0.1, -0.7); tins.add(m); });
    slab(boards(), w + 0.2, 1.9, 0.4, 0.6, (m) => { m.rotation.x = -Math.PI / 2; m.position.set(cx, TOP + STEP, -1.65); tins.add(m); });
    contact(tins, cx, TOP + 0.013, -0.6, w * 1.35, 1.6, 0.9);
  }
  // one light, and it walks from tin to tin: a bloom behind the best one and a pool on the wood under it
  const bloom = light(tins, 9.5, 9.5, 4.4), pool = light(tins, 5.6, 3.1, 1.5); pool.rotation.x = -Math.PI / 2;
  const best = { p: new Vector3(TINS[0][0], TOP, 0.1), lit: 0, i: 0, n: 0, wait: 3, turn: [0, 2, 1, 3] };

  const lampAt = [new Vector3(-8.8, 12.6, -14.3), new Vector3(1.5, 6.2, 4.4), new Vector3(SCALES - 0.4, 7.2, 4.6), new Vector3(2.2, 6.2, 5)], lamp = new Vector3(), v = new Vector3();
  // where along the walk each arrival starts, and how it plays back when you scroll up again: from this second on, this fast
  const from = [0, 0.55, 1.62, 2.3], cap = [1.7, 0, 6, 1.1], back = [2.6, 1, 9, 2.4], go = [false, false, false, false], reach = [10.5, 10, 8, 9];
  function sleep() { all.visible = false; touch.leave(); register.show = 0; for (const id of order) figs[id].show = 0; for (const n of says) n.on = false; }

  return {
    stops: walk.stops,
    enter() { if (sec.u > walk.at[0] + 0.3) age[0] = 99; },
    leave() { walk.leave(); sleep(); age.fill(0); job.t = job.extra = job.got = 0; },
    update(t, dt, u) {
      walk.update(u);
      const f = walk.f, time = ctx.time, now = Math.min(dt, 0.05);
      all.visible = true;
      for (const tw of row.towers) tw.show = 0;
      const rise = phone ? -TOP * (1 - smooth(span(f, 0.12, 0.5))) : 0; shop.position.y = till.position.y = rise;       // on a phone the first stop's words need the floor
      rail.visible = f < 1.6; till.visible = f > 0.05 && f < 2; scales.visible = f > 1.05 && f < 2.95; tins.visible = f > 2.02;
      // an arrival starts a little before its stop, plays out while you are there, and is over when you come from below
      for (let k = 0; k < 4; k++) go[k] = k ? f > from[k] : u > 0.2;
      for (let k = 0; k < 4; k++) age[k] = !go[k] ? (ctx.reduced ? 0 : Math.max(0, Math.min(age[k], cap[k]) - now * back[k])) : ctx.reduced || (f > k + 0.45 && k < 3) ? Math.max(age[k], 40) : age[k] + now;

      // the lamp of the shop follows you, and at the end it stands with the best one
      const j = Math.min(2, Math.floor(f)), e = smooth(f - j);
      lamp.lerpVectors(lampAt[j], lampAt[j + 1], e);
      const glow = studio.glow; glow.cap = 1; glow.color.set('#FFC88C'); glow.pos.copy(lamp); glow.radius = reach[Math.round(f)]; glow.amount = 0.95;

      // 1: the lamp comes up, the tags drop onto the hooks one by one, and swing out together
      if (rail.visible) { const k = clamp01(age[0] / 0.7) * (ctx.reduced ? 1 : 0.95 + 0.05 * Math.sin(time * 2.1)); for (const l of lamps) { l.shine.quaternion.copy(ctx.camera.quaternion); l.shine.material.opacity = 0.62 * k; l.t.lit = 0.5 * k; } }
      for (let k = 0; k < priced.length; k++) {
        const tg = priced[k];
        const s = age[0] - 0.15 - k * 0.14, fall = clamp01(s / 0.34), was = tg.land || 0;
        tg.land = fall; tg.k = s > 0 ? 1 : 0; tg.g.visible = s > 0;
        if (fall === 1 && was < 1 && age[0] < 30) tg.v += 0.85;
        tg.g.position.copy(hook[k]); tg.g.position.y += 5.4 * (1 - fall * fall);
        const h = tg.spot.hover; if (h > 0.3 && !tg.near) tg.v += 1.7; tg.near = h > 0.3;
        tg.lit = Math.max(h, 0.42 * Math.exp(-3.2 * Math.max(0, age[0] - 1.6 - k * 0.2)) * (age[0] > 1.6 + k * 0.2 ? 1 : 0)); tg.out = h * 0.7;
        tg.spot.on = walk.i === 0 && s > 0.4;
        const p = figs[order[k]], pop = clamp01((age[0] - 0.85 - k * 0.12) / 0.42);
        if (f < 1.6) { p.show = pop > 0 ? 1 : 0; p.mesh.renderOrder = 6.5; p.w = 1.55 * (0.4 + 0.6 * backOut(pop, 1.6)); p.x = sits[k].x; p.z = sits[k].z; p.y = sits[k].y - 0.2 + 0.5 * Math.sin(Math.PI * pop) + 0.12 * h; p.turn = 0.06 * idle * Math.sin(time * 0.9 + k * 2) + tg.a * 0.35; p.mesh.material.uniforms.uTint.value.setScalar(1.15 + 0.35 * h); }
      }

      // 2: the receipt runs on. The scroll brings its first part, then it never stops. The tag stays what it is
      if (walk.i === 1) job.t += now; else if (f < 0.45) job.t = job.extra = job.got = 0;
      job.got += (job.extra - job.got) * (ctx.reduced ? 1 : 1 - Math.exp(-3 * now));
      const wound = smooth(span(f, 0.45, 0.95));                              // scrolling up winds the paper back in
      const run = smooth(span(f, 0.42, 1)) * 9 + (15 * easeOut(job.t / 4.6) + 0.42 * Math.max(0, job.t - 1) + job.got) * wound, L = ctx.reduced && f > 0.9 ? 27 + job.got : run;
      if (till.visible) {
        print(L);
        job.tick -= now; if (job.tick < 0 || ctx.reduced) { job.tick = 0.07; count(L * 1.37); }
        if (job.last < asks && L * 1.37 >= asks && walk.i === 1) { job.pass = 1; plan.v += 0.9; } job.last = L * 1.37; job.pass *= Math.exp(-1.6 * now);
        job.shake *= Math.exp(-5 * now);
        const busy = ctx.reduced ? 0 : 0.0035 * smooth((4.6 - job.t) / 2) * (walk.i === 1 ? 1 : 0.4) + 0.02 * job.shake;
        register.show = 1; register.x = TILL.x + WEST; register.y = TOP + rise; register.z = TILL.z; register.turn = busy * Math.sin(time * 41); register.w = TILL.w * (1 + 0.02 * ring.hover);
        register.mesh.material.uniforms.uTint.value.setScalar(1.2 + 0.35 * ring.hover);
        plan.lit = 0.25 + still.hover + 1.6 * job.pass; if (still.hover > 0.3 && !plan.near) plan.v += 2.2; plan.near = still.hover > 0.3;
        calm.quaternion.copy(ctx.camera.quaternion); calm.material.opacity = wound * (0.16 + 0.2 * still.hover + 0.4 * job.pass);
      }
      plan.g.visible = f > 0.06 && f < 2;
      if (plan.g.visible) {
        const e = smooth(span(f, 0.1, 0.88)), arc = Math.sin(Math.PI * e);
        plan.g.position.lerpVectors(hook[0], planEnd, e); plan.g.position.y += rise * e + 0.8 * arc; plan.g.position.z += 5 * arc; plan.g.quaternion.copy(ctx.camera.quaternion);
        plan.w = lerp(2.3, 1.86, e); plan.lean = 0.42 * Math.sin(TAU * e) * (1 - e * 0.4); plan.order = e < 0.12 ? 5.9 : 7;
      }
      ring.on = walk.i === 1; still.on = walk.i === 1;

      // 3: one coin and the scales are level. The others keep coming, and the tag flies up
      if (scales.visible) {
        const past = age[2] - 0.2, over = age[2] >= 40;
        let n = over ? OTHERS : 0; for (let k = 0; k < OTHERS; k++) {
          const q = rest[k], s = over ? 1 : clamp01((past - due(k)) / 0.42 + 1);
          if (s >= 1) n = Math.max(n, k + 1);
          dummy.position.set(q.x + (1 - s) * (phone ? 0.5 : 2.3), q.y + (1 - s * s) * 4.4, q.z + (1 - s) * 2.6); dummy.rotation.set(q.tilt + (1 - s) * 2.4, q.turn, q.tilt * 0.7 + (1 - s) * 1.7); dummy.scale.setScalar(s > 0 ? 1 : 0.0001); dummy.updateMatrix(); coins.setMatrixAt(k, dummy.matrix);
        }
        coins.instanceMatrix.needsUpdate = true;
        if (n > many.had && !ctx.reduced && age[2] < 40) many.v += n < 2 ? 0.9 : 0.14;
        many.had = many.n = n;
        const want = n === 0 ? -0.2 : 0.44 * (1 - Math.exp(-(n - 1) / 11));
        if (ctx.reduced) { many.tilt = want; many.v = 0; } else { many.v += (-(many.tilt - want) * 42 - 4.2 * many.v) * now; many.tilt += many.v * now; }
        if (many.tilt > 0.48) { many.tilt = 0.48; many.v *= -0.3; }
        beam.rotation.z = -many.tilt;
        for (const p of pans) { p.g.position.set(p.d * ARM * Math.cos(many.tilt), PIVOT - p.d * ARM * Math.sin(many.tilt), 0.0); p.g.rotation.z = p.d * 0.05 * many.v * 0.4 + 0.012 * idle * Math.sin(time * 1.3 + p.d); p.g.rotation.y = 0.33; }
        const l = pans[0].g.position; worth.g.position.set(l.x + 0.06, l.y - HANG + 1.46, 0.12); worth.g.quaternion.copy(ctx.camera.quaternion);
        const r = pans[1].g.position; heap.set(SCALES + r.x - 0.3, TOP + r.y + 1.3, 0.3); panAt.set(SCALES + r.x, TOP + r.y - HANG + 0.5, 0);
        coinMats[1].color.setScalar(1 + 0.18 * pan.hover); coinMats[0].color.setScalar(1 + 0.18 * pan.hover);
        for (let k = 0; k < says.length; k++) { const note = says[k]; note.on = walk.i === 2 && (k ? n >= OTHERS : n >= MINE_COINS && n < OTHERS); if (note.group.visible || note.on) { note.move(heap); for (const l of note.lines) if (l.slip) l.slip[1].material.uniforms.uSelf.value = 1; } }
        gold.position.set(r.x, r.y - HANG + 0.7, -1.1); gold.quaternion.copy(ctx.camera.quaternion); gold.material.opacity = 0.34 * smooth((n - 8) / 34) + 0.2 * pan.hover;
      } else for (const note of says) note.on = false;
      pan.on = walk.i === 2 && many.n >= MINE_COINS && !ctx.reduced;

      paid.visible = under.visible = f > 1.05;
      if (paid.visible) {
        const x = lerp(paidFrom, paidTo, smooth(span(f, 2.08, 2.9))), up = smooth(span(f, 2.02, 2.12)) * (1 - smooth(span(f, 2.86, 2.97)));
        paid.position.set(x, TOP + 0.02 + PAID * lerp(0.0625, 0.315, Math.sin(up * Math.PI * 0.5)), 1.05); paid.rotation.x = up * Math.PI * 0.5; spin.rotation.y = 0.5 + (paidTo - x) / (0.315 * PAID);
        under.position.x = x + 0.06; under.scale.set(1.15, lerp(1.1, 0.5, up), 1);
      }

      // 4: the tins land. Then the light goes to one, its figure jumps up, and next week it is another
      if (tins.visible) {
        const on = age[3] > 1.5 && go[3];
        if (on) { best.wait -= now; if (best.wait < 0 && !ctx.reduced) { best.n = (best.n + 1) % 4; best.i = best.turn[best.n]; best.wait = 3; } } else { best.i = 0; best.n = 0; best.wait = 3; }
        for (let k = 0; k < mine.length; k++) if (mine[k].spot.hover > 0.5 && on && best.i !== k) { best.i = k; best.wait = 5; }
        const near = ctx.reduced ? 1 : 1 - Math.exp(-6 * now), to = mine[best.i];
        best.lit += ((on ? 1 : 0) - best.lit) * (ctx.reduced ? 1 : 1 - Math.exp(-4 * now)); if (to) best.p.lerp(v.set(to.x, to.y, to.z), near);
        const flick = best.lit * (ctx.reduced ? 1 : 0.94 + 0.06 * Math.sin(time * 2.3)); bloom.position.set(best.p.x, best.p.y + 2.4, best.p.z - (phone ? 0.42 : 0.75)); bloom.quaternion.copy(ctx.camera.quaternion); bloom.material.opacity = 0.95 * flick; { const up = clamp01((best.p.y - TOP) / STEP); pool.position.set(best.p.x, best.p.y + 0.02, best.p.z + lerp(0.3, 0.05, up)); pool.scale.y = lerp(3.1, 1.3, up); } pool.material.opacity = 0.7 * flick;
        for (const id of order) figs[id].best = 0;
        for (let k = 0; k < mine.length; k++) {
          const s = mine[k];
          const fall = ctx.reduced ? +go[3] : clamp01((age[3] - 0.1 - k * 0.16) / 0.36), was = s.land; s.land = fall;
          if (fall === 1 && was < 1) s.tag.v += k % 2 ? 1.8 : -1.8;
          s.on += ((on && best.i === k ? 1 : 0) - s.on) * (ctx.reduced ? 1 : 1 - Math.exp(-6 * now));
          const gl = s.on, y = s.y + 6 * (1 - fall * fall) + 0.14 * Math.sin(Math.PI * clamp01(gl)) * (best.i === k ? 1 : 0), tint = 0.9 - 0.18 * best.lit + (s.id === 'openai' ? 0.4 : 0.68) * gl;
          s.g.visible = fall > 0; s.g.position.set(s.x, y, s.z); s.g.quaternion.copy(ctx.camera.quaternion);
          for (const m of s.parts) m.material.uniforms.uTint.value.setScalar(tint);
          s.shade.visible = fall > 0.02; s.shade.material.uniforms.uOpacity.value = 0.85 * fall * fall;
          s.tag.g.position.set(s.x, y + high(105), s.z + 0.1); s.tag.g.quaternion.copy(ctx.camera.quaternion); s.tag.g.visible = fall > 0; s.tag.base = 0.98 - 0.18 * best.lit; s.tag.lit = gl * 1.5;
          s.at.set(s.x, s.y + 1.4, s.z); s.spot.on = walk.i === 3 && fall === 1;
          // its figure grows up out of the tin and lifts the lid on its head
          const p = figs[s.id], o = backOut(clamp01(gl), 1.3), foot = lerp(0.4, 1.12, o) + (ctx.reduced ? 0 : 0.05 * gl * Math.sin(time * 2.2)), size = lerp(0.6, 1.62, o), lift = Math.max(0, foot + size * p.ratio - high(76));
          s.lid.position.y = high(80) + lift; s.lid.rotation.z = -0.13 * smooth(lift) + (ctx.reduced ? 0 : 0.025 * gl * Math.sin(time * 1.7 + 1));
          if (gl > p.best) { p.best = gl; p.show = gl > 0.02 ? 1 : 0; p.w = size; p.x = s.x; p.z = s.z; p.y = y + foot; p.turn = 0.05 * idle * Math.sin(time * 1.7) * gl; p.mesh.renderOrder = s.o + 0.02; p.mesh.material.uniforms.uTint.value.setScalar(lerp(0.8, 1.35, gl)); }
          if (gl > 0.5) { v.set(s.x, s.y + 2.7, 3.4); glow.pos.lerp(v, smooth(age[3] - 1.4)); }
        }
        if (f > 2.5) { glow.radius = lerp(9, 5.4, smooth(age[3] - 1.2)); glow.amount = 1.05; }
      } else for (const s of mine) s.land = 0;

      for (let k = 0; k < tags.length; k++) sway(tags[k], now, time, k);
      for (let k = 0; k < dusk.length; k++) { const m = dusk[k], note = walk.notes[k], c = corner[k]; if (!m || !note.H) continue; m.position.set((c[0] - words[k].x) * note.W, -(c[1] - words[k].y) * note.H, -0.3); m.scale.set(c[2] * note.W, c[3] * note.H, 1); m.material.uniforms.uOpacity.value = c[4] * note.k; }
      touch.update(dt);
    },
    dispose() {
      gone = true; sleep(); walk.dispose(); touch.dispose(); for (const n of says) n.drop();
      for (const p of [register, ...Object.values(figs)]) p.drop();
      scene.remove(all); for (const x of trash) if (x && x.dispose) x.dispose();
    },
  };
}
