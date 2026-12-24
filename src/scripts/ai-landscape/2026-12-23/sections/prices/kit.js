// What every stop of the shop is built with: the counter, soft shadows, lamplight in the air, turned brass, and the wooden
// tags with their loop. The kit owns all of it: keep(x) is thrown away with the shop, and `gone` tells a picture that comes
// in late that there is nothing left to hang it on.
import {
  AdditiveBlending, CatmullRomCurve3, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshMatcapMaterial, PlaneGeometry, TubeGeometry,
  Vector2, Vector3,
} from 'three';
import { art } from '../../worlds/_default.js';
import { boards, brassBall, drawer, lip, markOn, tagFace, texture } from './paint.js';

export const TOP = 2.6, FRONT = 1.7;                 // the counter: how high its top is, how far its front edge stands out
export const WEST = -1.4, SCALES = 17.6;             // where along it the till's corner and the scales stand
export const TAU = Math.PI * 2;
const WIDE = 52, X0 = -20;                           // how long the counter is, and where it starts

export function createKit(ctx) {
  const { mats, textures, scene } = ctx;
  const trash = [], tags = [];
  const all = new Group();
  all.visible = false; scene.add(all);
  const soft = textures.soft(true), wood = textures.load(art('house', 'shop-2'));

  const kit = {
    all, wood, gone: false, flat: null, brass: null,
    keep(x) { trash.push(x); return x; },
    group() { const g = new Group(); all.add(g); return g; },

    // a soft shadow lying on the counter or on the floor
    contact(parent, x, y, z, w, d, o = 0.6) {
      const m = new Mesh(kit.flat, shade(o));
      m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.scale.set(w, d, 1); m.renderOrder = 1;
      parent.add(m);
      return m;
    },
    // lamplight in the air: a bloom behind a thing, or a pool on the wood under it
    light(parent, w, h, order, free = false) {
      const m = new Mesh(kit.flat, kit.keep(new MeshBasicMaterial({
        map: textures.halo(), color: '#FF9A34', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, depthTest: !free,
      })));
      m.scale.set(w, h, 1); m.renderOrder = order; parent.add(m);
      return m;
    },

    // ---- a piece of furniture: one face of it, w by h, with its picture repeated rx by ry times
    slab(parent, picture, w, h, rx, ry, x, y, z) {
      const g = kit.keep(new PlaneGeometry(w, h)), uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rx, uv.getY(i) * ry);
      const m = new Mesh(g, kit.keep(mats.paper(kit.keep(texture(picture, true)), { side: -1 })));
      m.position.set(x, y, z); parent.add(m);
      return m;
    },
    // the counter: boards on top, small drawers in front
    counter(shop) {
      const x = X0 + WIDE / 2;
      kit.slab(shop, boards(), WIDE, FRONT * 2, 3.5, 1, x, TOP, 0).rotation.x = -Math.PI / 2;
      kit.slab(shop, lip(), WIDE, 0.26, 3, 1, x, TOP - 0.13, FRONT);
      kit.slab(shop, drawer(), WIDE, TOP - 0.26, WIDE / 1.24, 3, x, (TOP - 0.26) / 2, FRONT - 0.14);
      kit.contact(shop, x, 0.012, FRONT + 0.5, WIDE * 1.1, 4.4, 0.75);
    },

    // ---- turned brass. list: [radius, height] of its outline. A tube takes points
    solid(parent, geo, x = 0, y = 0, z = 0) {
      const m = new Mesh(kit.keep(geo), kit.brass);
      m.position.set(x, y, z); parent.add(m);
      return m;
    },
    turned: (list, n = 40) => new LatheGeometry(list.map(([r, y]) => new Vector2(r, y)), n),
    tube: (list, r) => new TubeGeometry(new CatmullRomCurve3(list.map((p) => new Vector3(...p))), 60, r, 10),

    // ---- a wooden tag, w wide: it hangs by its loop, swings, and brightens when you reach for it.
    // a, v: its swing and the speed of it. k: is it there. base, lit: how bright. out: how far it comes forward. lean: a tilt of
    // its own. touched: 0..1, it was just pressed
    tag(parent, w, order, { shadow = 0, swing = 1 } = {}) {
      const g = new Group(), m = new Mesh(hang, kit.keep(mats.paper(null, { side: -1, blended: true })));
      const t = { g, m, w, order, r: 454 / 337, a: 0, v: 0, k: 1, lit: 0, base: 1.25, out: 0, lean: 0, held: 0, touched: 0, swing, ok: false };
      if (shadow) {
        const s = new Mesh(hang, shade(0.5));
        s.renderOrder = order - 0.5; s.position.set(0.16, -0.24, -shadow); s.scale.set(w * 1.3, w * 1.95, 1);
        g.add(s); t.s = s;
      }
      m.renderOrder = order; m.visible = false;
      g.add(m); parent.add(g); tags.push(t);
      return t;
    },
    // give a tag its picture, a canvas
    dress(t, c) { t.r = c.height / c.width; t.m.material.uniforms.uMap.value = kit.keep(texture(c)); t.ok = true; },
    // print a tag: face is { id, big, name, low, high, plain } (paint.js)
    paint: (t, face) => Promise.all([wood, face.id ? markOn(ctx, face.id) : null]).then(([im, mark]) => {
      if (kit.gone || !im) return;
      kit.dress(t, tagFace(textures.picture(im), { ...face, mark }, face.plain));
    }),
    // a press: the tag swings, and for a moment it is as near as under a mouse (a finger does not hover). The wider it swings
    // already the less a press adds, so many quick ones (or a held Enter key) never throw it over its hook
    press(t, push) { t.v += push * Math.max(0, 1 - (26 * t.a * t.a + t.v * t.v) / 22); t.held = 1.4; },
    // all of them, once a frame, after the stops have said how each one is
    sway(dt, time) {
      for (let n = 0; n < tags.length; n++) {
        const t = tags[n];
        t.held = Math.max(0, t.held - dt); t.touched += ((t.held ? 1 : 0) - t.touched) * (ctx.reduced ? 1 : 1 - Math.exp(-10 * dt));
        if (ctx.reduced) t.a = 0; else { t.v += (-26 * t.a - 1.9 * t.v + 0.32 * Math.sin(time * 1.15 + n * 1.9) * t.swing) * dt; t.a += t.v * dt; }
        t.m.rotation.z = t.a + t.lean; t.m.renderOrder = t.out > 0.08 ? 6.4 : t.order;
        if (t.s) { t.s.rotation.z = t.a; t.s.visible = t.ok; }
        t.m.visible = t.ok && t.k > 0.01;
        const s = t.w * (1 + 0.1 * t.out);
        t.m.scale.set(s, s * t.r, 1); t.m.position.z = 0.9 * t.out;
        t.m.material.uniforms.uTint.value.setScalar(t.base + 0.3 * t.lit);
      }
    },

    dispose() { kit.gone = true; scene.remove(all); for (const x of trash) x.dispose(); },
  };
  kit.flat = kit.keep(new PlaneGeometry(1, 1));
  kit.brass = kit.keep(new MeshMatcapMaterial({ matcap: kit.keep(texture(brassBall())) }));
  const hang = kit.keep(new PlaneGeometry(1, 1).translate(0.5 - 0.556, 0.05 - 0.5, 0));       // hung by the top of its loop
  const shade = (o) => kit.keep(mats.paper(soft, { side: -1, blended: true, mask: true, tint: '#140802', opacity: o }));
  return kit;
}
