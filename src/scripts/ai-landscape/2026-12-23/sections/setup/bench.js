// The room and the bench: plaster over the bench that is painted on the wall (it is flat and far away), a skirting board, the
// long workbench itself with the sun on it, and petals that drift in from the tree outside the window.
import {
  BoxGeometry, BufferGeometry, Float32BufferAttribute, Group, Mesh, MirroredRepeatWrapping, SphereGeometry, TorusGeometry,
} from 'three';
import { clamp01, lerp, smooth, span } from '../../core/clock.js';
import { art } from '../../worlds/_default.js';
import { fadeArt, petalArt, sheet, sunArt, weaveArt, woodArt } from './drawings.js';
import { FRONT, GOLD, T } from './kit.js';

export function createBench(ctx, kit) {
  const { house, mats, textures, phone } = ctx;
  const { keep, tex, dark, flat, quad } = kit;
  const room = new Group(); room.visible = false; kit.place(room);
  const add = (geo, mat, x = 0, y = 0, z = 0, order = 0) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.renderOrder = order; room.add(m); return m; };
  const paper = (map, more) => keep(mats.paper(map, { side: -1, ...more }));

  // ---- the wall
  // a strip of the curved wall, r from its middle. rows: how high, and how high in the picture it reads there
  function strip(r, rows, a0 = -1.1, a1 = 1.1, from = null) {
    const pos = [], uv = [], ix = [], n = 44, q = rows.length;
    for (let i = 0; i <= n; i++) {
      const a = lerp(a0, a1, i / n);
      let u = from ? lerp(...from, i / n) : a + 0.5; u = u > 1 ? 2 - u : u < 0 ? -u : u;
      rows.forEach(([y, v], j) => {
        pos.push(r * Math.sin(a), y, 19 - r * Math.cos(a)); uv.push(u, v);
        if (i < n && j < q - 1) { const o = i * q + j; ix.push(o, o + q, o + 1, o + 1, o + q, o + q + 1); }
      });
    }
    const geo = keep(new BufferGeometry());
    geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
    geo.setAttribute('uv', new Float32BufferAttribute(uv, 2)); geo.setIndex(ix);
    return geo;
  }
  // the plaster just over the painted bench, folded down over it like a paper fan, so its grain keeps its size
  const TALL = (40 * 941) / 1672, HIGH = 6.62, seam = 0.078 + HIGH / TALL;
  const folds = Array.from({ length: 8 }, (_, j) => [HIGH - (HIGH * j) / 7, seam + (j % 2 ? HIGH / 7 / TALL : 0)]);
  const plaster = keep(mats.plate()); plaster.uniforms.uFootY.value.set(-2, -1); plaster.uniforms.uFloor.value = house.floor;
  add(strip(39.86, folds), plaster, 0, 0, 0, -9.5).frustumCulled = false;
  // past its right end the picture is seen in a mirror: plain wall there
  add(strip(39.83, [[HIGH - 0.02, seam], [20.7, 1]], 0.5, 1.02, [0.8, 0.3]), plaster, 0, 0, 0, -9.45).frustumCulled = false;
  add(strip(39.8, [[0, 0], [0.34, 1]]), paper(null, { plain: true, tint: '#8A5A3A' }), 0, 0, 0, -9.4).frustumCulled = false;
  textures.load(art('house', ctx.quality.small && art('house', 'bench-s') ? 'bench-s' : 'bench')).then((t) => { plaster.uniforms.uDay.value = plaster.uniforms.uDusk.value = t; });

  // ---- the wood
  const planks = tex(sheet(2048, 512, (g, w, h) => woodArt(g, w, h))); planks.wrapS = planks.wrapT = MirroredRepeatWrapping;
  const tint = (c) => paper(planks, { tint: c });
  const wood = { top: tint('#FFFFFF'), front: tint('#C4B0A4'), side: tint('#8F7A70'), under: tint('#4A3A33') };
  // a board of it. The grain runs along it, or up it
  function board(w, h, d, x, y, z, { up = false, all = null } = {}) {
    const geo = keep(new BoxGeometry(w, h, d)), p = geo.attributes.position, uv = geo.attributes.uv, n = geo.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i) + x, py = p.getY(i) + y, pz = p.getZ(i) + z;
      const along = up ? py : Math.abs(n.getX(i)) > 0.5 ? pz : px, over = Math.abs(n.getY(i)) > 0.5 ? pz : up ? px + pz : py;
      uv.setXY(i, along / 8, over / 2);
    }
    const m = new Mesh(geo, all ? [all, all, all, all, all, all] : [wood.side, wood.side, wood.top, wood.under, wood.front, wood.side]);
    m.position.set(x, y, z);
    return m;
  }
  const put = (...a) => { const m = board(...a); room.add(m); return m; };
  // its top, a rail before and behind, one low between the legs, and the four legs
  put(34.4, 0.6, 6.5, 0, T - 0.3, -10.05);
  put(31.4, 1.86, 0.4, 0, T - 0.6 - 0.93, -7.45);
  put(31.4, 1.5, 0.3, 0, T - 0.6 - 0.75, -12.6);
  put(30.8, 0.75, 0.35, 0, 1.5, -12.2);
  for (const x of [-15.9, 15.9]) for (const z of [-7.75, -12.3]) put(1.35, T - 0.6, 1.35, x, (T - 0.6) / 2, z, { up: true });
  add(keep(new BoxGeometry(34.42, 0.035, 0.05)), paper(null, { plain: true, tint: '#C99264' }), 0, T - 0.012, FRONT - 0.005);
  const corner = put(1.15, 22, 0.8, 0, 11, 0, { up: true });      // the post in the corner, where the picture ends
  corner.position.set(39.4 * Math.sin(0.5), 11, 19 - 39.4 * Math.cos(0.5)); corner.rotation.y = -0.5;

  // ---- light and shade
  const ground = add(flat, paper(textures.soft(), { blended: true, mask: true, tint: '#3A1F0C', opacity: 0.42 }), 0.6, 0.03, -9.4, 1); ground.scale.set(42, 1, 11);
  if (phone) {      // the words lie on the floor there: a plain woven mat, without the lines of the tatami
    const weave = tex(sheet(256, 256, weaveArt)); weave.wrapS = weave.wrapT = MirroredRepeatWrapping; weave.repeat.set(30, 14);
    add(flat, paper(weave), 0, 0.02, 4, 0.5).scale.set(60, 1, 26);
  }
  // the shade of the top on the front under it, and the sun on the top
  add(quad, paper(tex(sheet(4, 64, fadeArt), false), { blended: true, mask: true, tint: '#1E0D04', opacity: 0.6 }), 0, T - 0.86, -7.24, 2).scale.set(31.4, 0.52, 1);
  add(flat, paper(tex(sheet(1024, 192, sunArt), false), { blended: true, mask: true, tint: '#FFDFA6', opacity: 0.4 }), 0, T + 0.006, -10.05, 1.5).scale.set(34.4, 1, 6.5);

  // ---- brass, for the drawers and the gold line of a step
  const brass = keep(mats.core(GOLD, { side: -1 }));
  const knob = keep(new TorusGeometry(0.24, 0.045, 10, 28, Math.PI)), stud = keep(new SphereGeometry(0.075, 14, 10));
  // a low wooden step on the bench, with a gold line along its front. It comes up out of the bench at its stop
  function step(w, h, d) {
    const g = new Group(), lip = new Mesh(keep(new BoxGeometry(w + 0.02, 0.045, 0.045)), brass), foot = new Mesh(flat, dark(0.42));
    g.visible = false; kit.place(g);
    lip.position.set(0, h / 2 - 0.035, d / 2);
    foot.position.set(0.05, 0.014 - h / 2, d / 2); foot.scale.set(w * 1.03, 1, 0.95); foot.renderOrder = 2.1;
    g.add(board(w, h, d, 0, 0, 0), lip, foot);
    return { g, h, rise(k, x, z) { g.visible = k > 0.02; g.position.set(x, T - h / 2 + h * k, z); } };
  }

  // ---- petals from the tree outside, down onto the end of the bench by the window
  const petalTex = tex(sheet(64, 72, petalArt)), petals = Array.from({ length: phone ? 4 : 7 }, () => kit.cut(petalTex, 0.2, 72 / 64, [0.5, 0.5], 5.4));
  function drift({ f, time }) {
    const air = kit.still * smooth(span(2.7 - f, 0, 0.6));
    if (air <= 0.01) return;
    for (let i = 0; i < petals.length; i++) {
      const s = (time / 11 + i / petals.length + 0.13 * Math.sin(i * 7)) % 1, d = clamp01(s / 0.7), p = petals[i], wide = 4.5 + ((i * 5) % 7);
      p.x = -18.6 + wide * d + 0.4 * Math.sin(time * 0.9 + i * 2.1) * (1 - d);
      p.y = lerp(12.4, T + 0.05, Math.pow(d, 1.25)); p.z = -11.6 + ((i * 3) % 5) * 0.75;
      p.w = 0.2; p.ratio = lerp(1.1, 0.42, smooth(span(d, 0.93, 1)));      // it lies down
      p.turn = i + (1 - d) * 5 + 0.5 * Math.sin(time * 1.3 + i) * (1 - d);
      p.show = air * smooth(s / 0.06) * smooth((1 - s) / 0.08);
    }
  }

  return { room, board, step, wood, brass, knob, stud, drift, enter() { room.visible = true; }, leave() { room.visible = false; } };
}
