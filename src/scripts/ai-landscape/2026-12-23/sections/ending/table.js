// The low table in the tea room, and what moves on and over it by itself: steam from five cups and from the kettle at the
// wall, petals that fall from a branch. On the way to the evening the cups slide into the gaps between the stacks.
import {
  BoxGeometry, BufferGeometry, CircleGeometry, Float32BufferAttribute, Group, LatheGeometry, Mesh, PlaneGeometry, Vector2, Vector3,
} from 'three';
import { lerp, smooth, span } from '../../core/clock.js';
import { createBin, glaze, matting, petal, vapour, wood } from './paint.js';
import { FACE, GUEST, seeded, T } from './plan.js';

const BROWN = ['#5B3622', '#331A0E', '#8A5636'], DARK = ['#4A2A1B', '#2A150B', '#74462C'];
// a cup from its foot over the rim to the inside: how far out, how high
const CUP = [[0, 0], [0.12, 0], [0.125, 0.035], [0.172, 0.06], [0.203, 0.18], [0.208, 0.31], [0.196, 0.44], [0.177, 0.44], [0.166, 0.34]];
const N = 16;                 // pieces in a ribbon of steam
const FALL = 12.5;            // how far a petal falls before it starts again

export function createTable(ctx, room) {
  const { house, mats, phone } = ctx, bin = createBin(ctx), { keep } = bin;
  const v = new Vector3();

  // ---- dark lacquered wood with a thin gold line
  const flat = (tex, tint = '#FFFFFF') => keep(mats.paper(tex, { side: 0, tint }));
  const box = (w, h, d, x, y, z, faces) => { const m = new Mesh(keep(new BoxGeometry(w, h, d)), faces); m.position.set(x, y, z); room.add(m); };
  const board = keep(wood(2048, 128, BROWN, 77)), front = keep(wood(4096, 256, DARK, 31, true));
  const sideOf = flat(board, '#8F837C'), topOf = flat(board, '#FFF3E6'), edge = flat(board, '#C9B8AB'), under = flat(board, '#4A4340');
  box(T.x * 2, 0.15, T.front - T.back, 0, T.top - 0.075, (T.front + T.back) / 2, [sideOf, sideOf, topOf, under, edge, sideOf]);
  box(T.x * 2 - 0.4, T.top - 0.24, 1.5, 0, (T.top - 0.15 + 0.09) / 2, FACE - 0.75, [sideOf, sideOf, topOf, under, flat(front), sideOf]);
  for (const d of [-1, 1]) box(0.5, 0.14, 1.3, d * (T.x - 1.1), 0.05, FACE - 0.72, under);
  // the shadow it throws on the floor, a wide one and a close one
  const cast = bin.soft({ round: false, opacity: 0.5, flat: true, order: -6.6 }), close = bin.soft({ round: false, opacity: 0.62, flat: true, order: -6.5 });
  cast.scale.set(T.x * 2 * 1.42, 5.2, 1); cast.position.set(0.25, 0.02, 9.3);
  close.scale.set(T.x * 2 * 1.1, 2.7, 1); close.position.set(0.1, 0.024, 9.0);
  room.add(cast, close);

  // on a phone the words stand on the floor: a mat with no seams lies there, so no dark line runs through them
  let mat = null;
  if (phone) {
    mat = new Mesh(keep(new PlaneGeometry(44, 24)), keep(mats.paper(keep(matting()), { side: 0, blended: true })));
    mat.rotation.x = -Math.PI / 2; mat.position.set(0, 0.01, 20.6); mat.renderOrder = -6.8; room.add(mat);
  }

  // ---- five cups of tea, one a guest
  const cupShape = keep(new LatheGeometry(CUP.map(([x, y]) => new Vector2(x, y)), 40)), teaShape = keep(new CircleGeometry(0.172, 28));
  const teaMat = keep(mats.core({ glass: '#9C8B2E', rim: '#EFE3A0', glow: '#FFFFFF' }));
  const cups = ctx.data.order.map((id, i) => {
    const plan = GUEST[id], group = new Group();
    const body = new Mesh(cupShape, keep(mats.paper(keep(glaze(plan.cup, 3 + i)), { side: 0 }))), tea = new Mesh(teaShape, teaMat);
    tea.rotation.x = -Math.PI / 2; tea.position.y = 0.36;
    const shade = bin.soft({ opacity: 0.5, flat: true, order: 4.4 });
    shade.scale.set(0.72, 0.5, 1); shade.position.set(0.06, 0.02, 0.03);
    group.add(body, tea, shade);
    group.position.set(plan.at[0], T.top, 8.02); group.scale.setScalar(1.14); room.add(group);
    return { group, from: plan.at[0], gap: plan.at[1], to: plan.at[0] };
  });

  // ---- steam: two soft ribbons that wind around each other as they rise
  const steamTex = keep(vapour());
  const steam = (at, h, w, seed) => {
    const mat = keep(mats.paper(steamTex, { side: 0, blended: true, mask: true, self: true, tint: '#FFF8EA', opacity: 0 }));
    const geo = keep(new BufferGeometry()), pos = new Float32BufferAttribute(new Float32Array(4 * (N + 1) * 3), 3), uv = [], idx = [];
    for (let s = 0; s < 2; s++) for (let j = 0; j <= N; j++) {
      uv.push(0, j / N, 1, j / N);
      if (j < N) { const a = s * 2 * (N + 1) + j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    geo.setAttribute('position', pos); geo.setAttribute('uv', new Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const m = new Mesh(geo, mat); m.position.copy(at); m.frustumCulled = false; m.renderOrder = 9; room.add(m);
    return {
      m, opacity: mat.uniforms.uOpacity,
      tick(t) {
        const a = pos.array;
        let q = 0;
        for (let s = 0; s < 2; s++) for (let j = 0; j <= N; j++) {
          const k = j / N, wind = Math.sin(k * 5.2 - t * (0.9 + 0.17 * s) + seed + s * 2.4);
          const bend = w * (0.25 + 1.5 * k) * wind * Math.min(1, k * 4) + w * 0.8 * k * Math.sin(t * 0.31 + seed);
          const half = w * (0.42 + 1.0 * k) * (1 + 0.25 * Math.sin(k * 7 - t * 1.3 + seed * 2 + s));
          a[q++] = bend - half; a[q++] = k * h; a[q++] = s * 0.02;
          a[q++] = bend + half; a[q++] = k * h; a[q++] = s * 0.02;
        }
        pos.needsUpdate = true;
      },
    };
  };
  const steams = cups.map((c, i) => steam(v.copy(c.group.position).setY(T.top + 0.46), 0.95, 0.1, i * 1.9));
  steams.push(steam(house.place('tea', 0.8745, 0.668, 0.5, new Vector3()), 4.4, 0.42, 4.4));      // the kettle on the bench at the wall

  // ---- the branch and its petals. Every fourth petal has already landed, half of those on the table
  const branch = house.prop('branch', { w: 8.6, pivot: [1, 0], sway: 0.012, order: 12 });
  const branchAt = [new Vector3(), new Vector3(13.2, 10.6, 4)];
  let reach = 6.2;                // how wide the branch is by day
  const petalMat = keep(mats.paper(keep(petal()), { side: 0, blended: true })), petalShape = keep(new PlaneGeometry(1, 1, 3, 3));
  { const p = petalShape.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, 0.55 * (p.getX(k) ** 2) + 0.28 * (p.getY(k) ** 2)); }
  const rnd = seeded(4711);
  const petals = Array.from({ length: ctx.quality.small || phone ? 22 : 44 }, (_, k) => {
    const m = new Mesh(petalShape, petalMat);
    m.renderOrder = 8; room.add(m);
    const p = {
      m, landed: k % 4 === 3, laid: k % 8 === 3,
      x: -11 + rnd() * 23, z: -4 + rnd() * 17, v: 0.5 + rnd() * 0.45, ph: rnd() * 40, w: 0.2 + rnd() * 0.12, a: rnd() * 6.3, s: 0.5 + rnd() * 0.8,
    };
    if (p.landed) {
      p.x = p.laid ? -6.5 + rnd() * 13 : p.x; p.z = p.laid ? 8.0 + rnd() * 1.3 : 10.4 + rnd() * 5;
      m.position.set(p.x, p.laid ? T.top + 0.03 : 0.05, p.z); m.rotation.set(-Math.PI / 2 + 0.2, 0, p.a);
    }
    return p;
  });

  function drift(now) {
    const { f, still, time } = now;
    for (let k = 0; k < petals.length; k++) {
      const p = petals[k], m = p.m, share = k % 3 ? smooth(span(f, 0.35, 0.95)) : 1;      // by day only a third of them
      if (p.landed) { m.scale.setScalar(p.w * (p.laid ? 1 : share)); m.visible = share > 0.02 || p.laid; continue; }
      const y = still ? (p.ph * 1.7) % FALL : FALL - ((ctx.time * p.v + p.ph) % FALL), a = time * p.s + p.a;
      m.position.set(p.x + 1.1 * Math.sin(a * 0.7) - (FALL - y) * 0.22, y, p.z + 0.5 * Math.cos(a * 0.6));
      v.copy(m.position).project(ctx.camera);                  // none falls across the words
      const off = phone ? 1 : smooth(Math.max(Math.abs(v.x + 0.36) - 0.46, Math.abs(v.y - 0.62) - 0.3) / 0.05);
      m.rotation.set(a * 0.9, a * 0.5, p.a + 0.8 * Math.sin(a));
      m.scale.setScalar(p.w * share * off * smooth(y / 0.5) * smooth((FALL - y) / 0.8));
      m.visible = share > 0.02;
    }
  }

  return {
    // the cups' places in the evening and the branch's by day follow the window
    fit(views) {
      const q = ctx.rig.pose(views.door).pos, nearer = (q.z - 8.02) / (q.z - 1.2), END = 7.2;
      for (const c of cups) c.to = Math.min(END, q.x + (c.gap - q.x) * nearer);
      // from far away the table ends before the last stack does: then the last two cups share a gap, so none hides a mark
      if (q.x + (END - q.x) / nearer < 9.1) [5.95, 6.65].forEach((gap, k) => { cups[3 + k].to = q.x + (gap - q.x) * nearer; });
      if (!phone) reach = 6.2 * Math.min(1, views.shape() / 1.6);          // in an upright window it would hang across the title
      if (phone) views.inWindow(views.table(), 1.5, -0.6, 15, branchAt[0]); else views.inWindow(views.table(), 1.07, -0.22, 15, branchAt[0]);
    },
    update(now, guests) {
      const { u, f, still } = now, night = house.night, cam = ctx.camera.position;
      if (mat) mat.material.uniforms.uOpacity.value = 1 - smooth(span(f, 0.1, 0.5));
      for (let i = 0; i < steams.length; i++) {
        const s = steams[i], c = cups[i];
        if (c) {                                               // one small hop each
          const k = smooth(span(f, 0.22 + i * 0.05, 0.66 + i * 0.05)), at = c.group.position;
          at.x = lerp(c.from, c.to, k); at.y = T.top + 0.16 * Math.sin(Math.PI * k);
          s.m.position.x = at.x; s.m.position.y = at.y + 0.46;
        }
        s.opacity.value = c ? 0.52 * (1 - guests[i].out) * smooth(span(u, 0.2, 0.5)) : lerp(0.6, 0.42, night);
        s.m.rotation.y = Math.atan2(cam.x - s.m.position.x, cam.z - s.m.position.z);
        s.tick(still ? 3 : ctx.time);
      }
      drift(now);
      v.lerpVectors(branchAt[0], branchAt[1], now.bye);
      branch.show = 1; branch.x = v.x; branch.y = v.y; branch.z = v.z; branch.w = lerp(reach, 8.6, now.bye);
    },
    dispose() { branch.drop(); bin.dispose(); },
  };
}
