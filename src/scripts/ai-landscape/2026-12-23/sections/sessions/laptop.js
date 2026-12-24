// The laptop on the desk, in two pieces, so its lid can close: the lower half as it is, and the upper half on a hinge with
// a lit screen, the list on it, and an outside that is seen when it is shut.
import { Group, Mesh, PlaneGeometry, Vector3 } from 'three';
import { smooth } from '../../core/clock.js';
import { art } from '../../worlds/_default.js';
import { lidPaper } from './paper.js';

const W = 451, H = 396, HINGE = 254, FOOT = 377;               // the picture's size, where its lid ends and where it stands, in its own pixels

export function createLaptop(ctx, group, list) {
  const { mats, textures } = ctx, drops = [];
  // a piece of the picture from x0, y0 to x1, y1, laid out around the height oy. own: it has a picture of its own
  const piece = (x0, y0, x1, y1, oy, order, mat, own = false) => {
    const g = new PlaneGeometry(1, 1), p = g.attributes.position, t = g.attributes.uv;
    for (let i = 0; i < 4; i++) {
      const px = p.getX(i) < 0 ? x0 : x1, py = p.getY(i) > 0 ? y0 : y1;
      p.setXYZ(i, (px - W / 2) / W, (oy - py) / W, 0);
      if (!own) t.setXY(i, px / W, 1 - py / H);
    }
    const m = new Mesh(g, mat); m.renderOrder = order; m.frustumCulled = false; drops.push(g, mat);
    return m;
  };
  const back = lidPaper(); drops.push(back);
  const paper = (map, more) => mats.paper(map, { side: -1, blended: true, ...more });
  const deck = piece(0, 249, W, H, FOOT, 8, paper(null));
  const lid = piece(40, 8, 411, 256, HINGE, 8.2, paper(null));
  const glass = piece(70, 36, 382, 236, HINGE, 8.3, paper(null, { plain: true, self: true, tint: '#FFF0C4', soft: 0.03 }), true);
  const page = piece(84, 44, 360, 232, HINGE, 8.4, paper(list, { self: true }), true);
  const cover = piece(48, 14, 403, 256, HINGE, 8.5, paper(back), true);
  const all = new Group(), top = new Group();
  top.position.y = (FOOT - HINGE) / W;
  all.add(deck, top); top.add(lid, glass, page, cover); group.add(all);
  textures.load(art('house', 'windows-1')).then((t) => { deck.material.uniforms.uMap.value = lid.material.uniforms.uMap.value = t; });

  const eye = new Vector3(), up = new Vector3();
  const see = (m, opacity) => { m.material.uniforms.uOpacity.value = opacity; };
  return {
    eye,                                                       // the middle of its screen
    // w wide with its foot at x, y, z. open: its lid, 0 shut to 1. tall: how far it has folded up from the desk. hover: a finger under the lid
    set(x, y, z, w, open, tall, hover) {
      all.visible = tall > 0.02 && !!deck.material.uniforms.uMap.value;
      if (!all.visible) return;
      all.position.set(x, y, z); all.quaternion.copy(ctx.camera.quaternion);
      all.scale.setScalar(w * (1 + 0.03 * hover)); all.scale.y *= tall;
      const turn = (1 - open) * 2.06 + 0.1 * hover * open, seen = turn < Math.PI / 2, on = smooth(open * 1.8 - 0.8);
      top.rotation.x = turn;
      lid.visible = glass.visible = page.visible = seen; cover.visible = !seen;
      see(glass, on); see(page, on);
      up.set(0, 1, 0).applyQuaternion(all.quaternion); eye.copy(all.position).addScaledVector(up, w * 0.53);
    },
    dispose() { for (const d of drops) d.dispose(); },
  };
}
