// Everything above the roofs: the night going on over the top of its picture, stars, the house in the clouds, and the far
// lanterns of the first and the last stop, a whole city's worth on their way up. The far ones keep off the words.
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, PlaneGeometry, Points, Vector3 } from 'three';
import { easeIO, easeOut, smooth, span } from '../../core/clock.js';
import { art } from '../../worlds/_default.js';
import { ALL, START } from './layout.js';
import { cloudPaper, seeded } from './paper.js';

const TAU = Math.PI * 2;
// the banks around the cloud: which bank of the picture, where from the cloud, how wide, drawn when
const BANKS = {
  phone: [[0, 0.2, -2.3, 1.4, 8, 6], [1, 2.6, -0.8, -3.2, 9, 3], [0, -3, -1.1, -5, 7, 2.9]],
  wide: [[0, 0.2, -2.75, 1.4, 10.6, 6], [1, 4.2, -1.0, -3.2, 12, 3], [0, -4.6, -1.5, -4.6, 9, 2.9], [1, -11.5, -2.2, -9, 11, 2.8]],
};

export function createSky(s) {
  const { ctx, P, L, field, now, ages, near, right, fwd, dim } = s, { mats, textures, house } = ctx;
  const { keep, mesh, dispose } = s.own();
  const picture = textures.load(art('house', ctx.quality.small ? 'sky-s' : 'sky'));
  let ended = false;

  // the sky goes on above the picture
  {
    const arc = 1.1, mat = mats.plate([0.2, 1, 0.6, -0.05]);
    const m = mesh(keep(new CylinderGeometry(40, 40, 16, 40, 1, true, Math.PI - arc, arc * 2)), mat, -9.7);
    m.position.set(0, 19.3 + 8, 19);
    mat.uniforms.uFootY.value.set(-1, -0.5); mat.uniforms.uMix.value = 1;
    picture.then((t) => { mat.uniforms.uDay.value = mat.uniforms.uDusk.value = t; });
  }
  // and a few stars of our own
  const stars = keep(mats.dust('#FFE9BE', 0.85, { side: -1 }));
  {
    const n = P ? 60 : 130, pos = new Float32Array(n * 3), ph = new Float32Array(n), rnd = seeded(77), r = 38.4;
    for (let i = 0; i < n; i++) {
      const a = (rnd() - 0.5) * 1.7;
      pos.set([r * Math.sin(a), 6.5 + rnd() * 21, 19 - r * Math.cos(a)], i * 3); ph[i] = rnd() * TAU;
    }
    const g = keep(new BufferGeometry());
    g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aPh', new Float32BufferAttribute(ph, 1));
    const m = new Points(g, stars);
    stars.uniforms.uDrift.value = 0; m.renderOrder = -9.4; m.frustumCulled = false; s.group.add(m);
  }

  // the cloud, and clouds cut out of the sky picture itself: its two banks, each joined to its own mirror
  const C = L.cloud, cloud = house.prop('windows-5', { order: 4 }), quad = keep(new PlaneGeometry(1, 1));
  const banks = (P ? BANKS.phone : BANKS.wide).map(([bank, dx, dy, dz, w, order]) => (
    { m: mesh(quad, mats.paper(null, { side: -1, blended: true, self: true }), order), bank, x: C.x + dx, y: C.y + dy, z: C.z + dz, w, ratio: 0.28 }));
  picture.then((t) => {
    if (!t || ended) return;
    const pic = textures.picture(t), cut = [cloudPaper(pic, 0, 0.3, 0.5, 0.79, 0.68, 0.78, true), cloudPaper(pic, 0.66, 1, 0.55, 0.765, 0.69, 0.755, false)];
    for (const c of banks) { const b = cut[c.bank]; c.m.material.uniforms.uMap.value = b; c.ratio = b.image.height / b.image.width; }
    cut.forEach(keep);
  });

  const rnd = seeded(41);
  const far = Array.from({ length: P ? 26 : 54 }, (_, i) => (
    { a: (rnd() - 0.5) * 1.5, r: 24 + rnd() * 13, y: 3 + rnd() * 15, s: 0.55 + rnd() * 0.6, v: 0.10 + rnd() * 0.14, seed: rnd() * TAU, wait: rnd() * 3.4, kind: i % 3 })).sort((p, q) => q.r - p.r);
  const one = { x: 0, y: 0, z: 0, s: 1, lit: 0.86, show: 0, kind: 0, tint: 0, roll: 0, seed: 0, dent: 0, halo: 0.75 };

  // where a point is in the window, 0 to 1 from the top left
  const screen = (p, out) => {
    out.copy(p).applyMatrix4(ctx.camera.matrixWorldInverse).applyMatrix4(ctx.camera.projectionMatrix);
    out.x = out.x * 0.5 + 0.5; out.y = 0.5 - out.y * 0.5;
    return out;
  };
  const v = new Vector3(), at = new Vector3(), off = new Vector3(), wordsAt = new Vector3(), seen = Array.from({ length: ALL }, () => new Vector3());
  // how big a thing `size` tall at p is in the window
  const tall = (p, size) => size * ctx.camera.projectionMatrix.elements[5] * 0.5 / Math.max(1, off.subVectors(ctx.camera.position, p).dot(fwd));

  function city() {
    const w0 = near[0], w6 = near[6], crowd = Math.max(w0, w6 * 0.75);
    if (crowd <= 0.02) return;
    const first = w0 >= w6, note = s.walk.notes[first ? 0 : 6], wide = L.notes[first ? 0 : 6].w;
    if (note) screen(note.group.position, wordsAt);
    for (let i = 0; i < ALL; i++) { if (now[i].show > 0.05) { screen(now[i], seen[i]); seen[i].z = tall(now[i], 0.62 * now[i].s); } else seen[i].z = -1; }
    // the last lantern hangs with its four slips: nothing passes behind them
    if (!first) { v.set(L.start.x, L.start.y - 1.15, L.start.z); screen(v, seen[START]); seen[START].z = tall(v, 2.35); }
    for (const q of far) {
      const risen = first ? easeOut(span(ages[0], 2.6 + q.wait, 8.5 + q.wait)) : 1, climb = dim ? (q.y + ctx.time * q.v) % 17 : q.y, a = q.a + 0.012 * Math.sin(ctx.time * 0.2 + q.seed) * dim;
      const ends = smooth(climb / 1.6) * (1 - smooth((climb - 15) / 2)) * smooth(risen * 8);
      if (ends < 0.02) continue;
      v.set(q.r * Math.sin(a), 2.6 + climb * (0.12 + 0.88 * risen), 19 - q.r * Math.cos(a)); screen(v, at);
      if (at.x < -0.08 || at.x > 1.08 || at.y < -0.12) continue;
      // it goes out near the page's own corner and rail, the words, and the lanterns of the story
      let clear = P ? smooth((at.y - 0.1) / 0.03) : smooth((0.955 - at.x) / 0.02) * smooth(Math.max((at.x - 0.115) / 0.02, (at.y - 0.1) / 0.03));
      if (note) {
        const dx = Math.max(wordsAt.x - 0.03 - at.x, at.x - wordsAt.x - wide - 0.02), dy = Math.max(wordsAt.y - 0.05 - at.y, at.y - wordsAt.y - note.h - 0.05);
        clear *= smooth(Math.max(dx * 1.9, dy) / 0.05);
      }
      for (let i = 0; i < ALL && clear > 0.01; i++) if (seen[i].z > 0) clear *= smooth((Math.hypot((seen[i].x - at.x) * ctx.camera.aspect, seen[i].y - at.y) - seen[i].z - 0.02) / 0.05);
      one.x = v.x; one.y = v.y; one.z = v.z; one.s = q.s; one.show = crowd * clear * ends; one.kind = q.kind; one.seed = q.seed;
      one.roll = 0.05 * Math.sin(ctx.time * 0.7 + q.seed) * dim;
      field.lantern(one);
    }
  }

  return {
    // the cloud comes in from the upper right, and leaves the same way
    update() {
      const { f } = s, here = f > 1.02 && f < 2.86;
      const away = easeIO(span(f, 2.06, 2.86)) + 1 - easeOut(span(f, 1.12, 1.8)), dx = 15 * away, dy = 5.5 * away;
      cloud.show = here ? 1 : 0; cloud.x = C.x + dx; cloud.y = C.y + dy + 0.12 * Math.sin(ctx.time * 0.4) * dim; cloud.z = C.z; cloud.w = C.w;
      cloud.mesh.material.uniforms.uSelf.value = 1; cloud.mesh.material.uniforms.uTint.value.setRGB(0.86, 0.82, 0.84);
      banks.forEach((c, i) => {
        c.m.visible = here && !!c.m.material.uniforms.uMap.value;
        if (!c.m.visible) return;
        c.m.position.set(c.x + dx * (i === 0 ? 1 : i === 3 ? -1.4 : 1.15) + 0.35 * Math.sin(ctx.time * 0.12 + i * 2) * dim, c.y + dy * (i === 0 ? 1 : 0.7), c.z);
        c.m.quaternion.copy(ctx.camera.quaternion); c.m.scale.set(c.w * (i % 2 ? -1 : 1), c.w * c.ratio, 1);
        c.m.material.uniforms.uOpacity.value = 0.98;
      });
      stars.uniforms.uPx.value = ctx.renderer.getPixelRatio() * window.innerHeight * 0.17;
    },
    // the far lanterns, and the light in the cloud's window
    light() {
      city();
      if (!cloud.show) return;
      v.set(cloud.x, cloud.y, cloud.z).addScaledVector(right, -0.159 * C.w).addScaledVector(fwd, 0.1);
      field.light(v.x, v.y, v.z, C.w * 0.3, 1, 2, 0.75);
    },
    dispose() { ended = true; cloud.drop(); dispose(); },
  };
}
