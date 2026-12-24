// The long low table the voices play on, the painted folding screen behind it, and a paper lantern on the mat. It waits off
// to the right, slides in as the stacks leave, and the screen unfolds.
import { BoxGeometry, Group, Mesh, PlaneGeometry } from 'three';
import { easeIO, lerp, smooth, span } from '../../core/clock.js';
import { createKeep, face, lampArt, screenArt, sheet, softLight, wood } from './drawings.js';

export const TOP = 0.98;                             // how high the table top is
const TALL = 3.95, LEAF = 1.62;                      // a leaf of the screen
const DEEP = 2.3, LAMP = { x: -6.15, y: 0.98, z: 1.15 };

export function createTable(ctx) {
  const { mats, textures, phone } = ctx, keep = createKeep();
  const LONG = phone ? 6.7 : 9.0, MID = phone ? 0 : 0.3, FRONT = DEEP / 2 - 0.11;
  const FOLDS = phone ? 4 : 6;                       // (a phone has room for the middle four)
  const group = new Group();
  group.visible = false;
  ctx.scene.add(group);

  // ---- the table
  const grain = keep.picture(sheet(1024, 256, wood));
  const plank = (tint) => keep(mats.paper(grain, { side: -1, tint }));
  const light = plank('#FFFFFF'), mid = plank('#B59A8B'), dark = plank('#6E5A55'), brass = plank('#F2B871');
  const block = (w, h, d, x, y, z, list = [dark, dark, light, dark, mid, dark]) => {
    const m = new Mesh(keep(new BoxGeometry(w, h, d)), list);
    m.position.set(x, y, z);
    group.add(m);
  };
  block(LONG, 0.13, DEEP, MID, TOP - 0.065, 0);
  block(LONG - 0.5, 0.56, 0.09, MID, TOP - 0.41, FRONT - 0.045);
  for (const y of [0.2, 0.62]) block(LONG - 1.3, 0.018, 0.012, MID, TOP - y, FRONT + 0.004, brass);
  for (const x of [-1, 1]) for (const z of [-1, 1]) block(0.3, TOP - 0.13, 0.3, MID + x * (LONG / 2 - 0.42), (TOP - 0.13) / 2, z * (DEEP / 2 - 0.3));
  // a soft shadow lying flat: the table's own on the mat, and one under everything that stands on it (players.js)
  const round = textures.soft(true);
  const shade = (w, d, x, y, z, opacity, map = round) => {
    const m = new Mesh(keep(new PlaneGeometry(w, d)), keep(mats.paper(map, { side: -1, blended: true, mask: true, tint: '#080406', opacity })));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 3;
    group.add(m);
    return m;
  };
  shade(LONG * 1.3, DEEP * 1.9, MID, 0.02, 0.1, 0.62, textures.soft()).renderOrder = -6;

  // ---- the folding screen: one painting over all its leaves, every second one a little darker
  const paint = keep.picture(sheet(1920, 768, screenArt)), leafSide = keep(mats.paper(null, { side: -1, plain: true, tint: '#3A2115' }));
  const leafFace = ['#D5D3DE', '#FFFFFF'].map((tint) => keep(mats.paper(paint, { side: -1, tint })));
  const leaves = Array.from({ length: FOLDS }, (_, k) => {
    const g = keep(new BoxGeometry(LEAF, TALL, 0.06)), uv = g.attributes.uv;
    for (let i = 16; i < 20; i++) uv.setX(i, ((6 - FOLDS) / 2 + k + uv.getX(i)) / 6);
    const m = new Mesh(g, [leafSide, leafSide, leafSide, leafSide, leafFace[k % 2], leafSide]);
    group.add(m);
    return m;
  });
  // angle: how far each leaf is turned from flat. middle: where the screen's own middle stands
  function fold(angle, middle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    let x = middle - (FOLDS / 2) * LEAF * c, z = -2.5;
    for (let k = 0; k < FOLDS; k++) {
      const m = leaves[k], d = k % 2 ? -1 : 1;
      m.position.set(x + (LEAF * c) / 2, TALL / 2 + 0.02, z + (d * LEAF * s) / 2);
      m.rotation.y = -d * angle;
      x += LEAF * c; z += d * LEAF * s;
    }
  }

  // ---- a paper lantern on the mat, at the near end of the table, with its light on the floor
  let lamp = null;
  if (!phone) {
    const paper = keep(mats.paper(keep.picture(sheet(256, 340, lampArt)), { side: -1, self: true })), stand = new Group();
    stand.position.set(LAMP.x, 0, LAMP.z); stand.rotation.y = 0.42;
    group.add(stand);
    const part = (w, h, y, x = 0, z = 0, list = dark) => {
      const m = new Mesh(keep(new BoxGeometry(w, h, w)), list);
      m.position.set(x, y, z);
      stand.add(m);
    };
    part(0.98, 1.3, LAMP.y, 0, 0, [paper, paper, dark, dark, paper, paper]);
    part(1.12, 0.07, LAMP.y + 0.68); part(1.06, 0.07, LAMP.y - 0.68);
    for (const x of [-1, 1]) for (const z of [-1, 1]) part(0.1, 0.3, 0.15, x * 0.42, z * 0.42);
    const pool = new Mesh(keep(new PlaneGeometry(7.4, 5.4)), keep(mats.paper(textures.halo(), { side: -1, blended: true, self: true, tint: '#FFA94E', opacity: 0 })));
    pool.rotation.x = -Math.PI / 2; pool.position.set(LAMP.x + 0.2, 0.03, LAMP.z + 0.3); pool.renderOrder = -5.5;
    group.add(pool);
    lamp = { paper, pool, halo: softLight(ctx, keep, keep(new PlaneGeometry(1, 1)), '#FFB457', 2) };
  }
  // it lights as you arrive
  function burn({ still, time, a, out, far }) {
    const breath = still ? 1 : 1 + 0.035 * Math.sin(time * 1.9) + 0.02 * Math.sin(time * 5.3);
    const lit = smooth(span(a, 0.72, 1)) * (1 - smooth(span(out, 0.1, 0.7)) * 0.7);
    lamp.paper.uniforms.uTint.value.setRGB(1, 0.94, 0.86).multiplyScalar((0.16 + 0.84 * lit) * breath);
    lamp.pool.material.uniforms.uOpacity.value = 0.42 * lit * breath;
    face(ctx, lamp.halo, LAMP.x + far, LAMP.y + 0.1, LAMP.z - 0.75, 5.2 * breath, 0.5 * lit);
  }

  return {
    group, shade, front: FRONT,
    edge: MID - LONG / 2,                            // its near end, on the left
    update(now) {
      const { a, m, out, far } = now;
      group.visible = true; group.position.x = far;
      const open = Math.min(easeIO(span(a, 0.42, 0.92)), 1 - smooth(span(out, 0, 0.6)));
      fold(lerp(1.38, 0.3, open), phone ? lerp(0.5, 0.15, m) : lerp(1.35, 0.74, m));
      if (lamp) burn(now);
    },
    hide() { group.visible = false; if (lamp) lamp.halo.visible = false; },
    dispose() { ctx.scene.remove(group); if (lamp) ctx.scene.remove(lamp.halo); keep.free(); },
  };
}
