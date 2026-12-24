// The words in the scene: a slip of paper on every bridge that says what it is, with a point at the end that shows which way it
// goes, the names on the stones, and one more down in the water. They keep one size on the screen wherever the camera goes. On
// a phone there are none: the page's own list says it there.
import { Mesh, PlaneGeometry, Vector3 } from 'three';
import { lerp, smooth, span } from '../../core/clock.js';
import { spine } from './bridges.js';
import { shape } from './kit.js';

const PAPER = '#FBF5E6', GREY = '#D5D2CB', UP = new Vector3(0, 1, 0), HANG = [0.5, 1.4, 0];
const NONE = { update() {}, leave() {}, dispose() {} };

// cams: the camera of each stop. deepAt: the point in the water where the one who looks back is named
export function createWords(ctx, kit, { ties, names, isles, cams, deepAt }) {
  if (ctx.phone) return NONE;
  const plain = (tint, more = {}) => ctx.mats.paper(null, { side: 0, blended: true, plain: true, self: true, tint, opacity: 0, ...more });
  const name = (text, tone, at) => ctx.ink.note([{ t: text, face: 'label', size: 0.036 }], { w: 0.2, tone: [tone], night: 0, plane: 'face', align: 'center', order: 13, depthTest: false, at });
  for (const t of ties) {
    const tint = t.run.broken ? GREY : PAPER;
    t.pos = new Vector3(); t.say = t.run.say.find(Boolean);
    t.note = ctx.ink.note([{ t: t.words, face: 'tag', size: 0.0305 }], { w: 0.3, slip: tint, tone: ['#1B1713'], night: 0, plane: 'face', align: 'center', order: 14, at: () => t.pos });
    const tip = shape({ position: [[0, 0.5, 0, 0, -0.5, 0, 0.52, 0, 0], 3], uv: [[0, 0, 0, 0, 0, 0], 2], normal: [[0, 0, 1, 0, 0, 1, 0, 0, 1], 3] });
    t.tip = new Mesh(kit.own(tip), kit.own(plain(tint))); t.tip.renderOrder = 13.99; t.tip.frustumCulled = false; t.note.group.add(t.tip);
    // at the closer stops it is a flag: a thin stick stands on the planks and holds it up
    t.stick = kit.put(new PlaneGeometry(1, 1).translate(0, 0.5, 0), plain(t.run.broken ? '#B9B4AA' : '#E3CB95', { depthTest: false }), { order: 13.9, mirror: false });
    t.stick.matrixAutoUpdate = false; t.stick.visible = false;
  }
  const tags = isles.map((c, i) => { c.tagAt = new Vector3(c.x, 0.1, c.z + c.r + 0.25); return name(names[i] || '', '#FFF3D6', () => c.tagAt); });
  const deep = name(names[isles.findIndex((c) => c.id === 'anthropic')] || '', '#FFB48A', () => deepAt);

  // the window as the camera sees it this frame: where it looks, its right, its up, and how tall it is at a distance of 1
  const toward = new Vector3(), side = new Vector3(), above = new Vector3(), foot = new Vector3(), pole = new Vector3(), across = new Vector3(), facing = new Vector3(), d = new Vector3();
  let tall = 1;
  const heightAt = (point) => Math.max(1, d.subVectors(point, ctx.camera.position).dot(toward)) * tall;
  // a note stands at a point (moved to the right by `shift`), as large as it was made for, whatever the camera does
  function stick(note, point, shift) {
    const far = heightAt(point);
    note.group.scale.setScalar(far / (note.H || 1));
    note.group.position.copy(point).addScaledVector(above, (note.h / 2) * far).addScaledVector(side, shift * far);
  }
  const show = (note, on, cam) => { const was = note.on; note.on = on; if (on && !was) note.hang(cam); };

  function slip(t, now) {
    const { f, j, jn, e, stop: s } = now;
    show(t.note, (ctx.reduced || (s >= 0 && Math.abs(f - s) < 0.3)) && t.lit > 0.55 && t.grow > 1, cams[Math.max(0, s)]);
    t.stick.visible = false;
    if (!t.note.on && !t.note.group.visible) return;
    const say = t.run.say, a = say[j] || say[jn] || t.say || HANG, b = say[jn] || a, shift = lerp(a[2], b[2], e);
    spine(t, lerp(a[0], b[0], e), t.pos); foot.copy(t.pos); t.pos.y += lerp(a[1], b[1], e);
    stick(t.note, t.pos, shift);
    const l = t.note.lines[0], H = t.note.H; if (!l || !l.slip) return;
    const paper = l.slip[1].material, words = l.mesh.material;
    // paper in its own light, never cut by a railing
    if (words.depthTest) { paper.uniforms.uSelf.value = 1; words.depthTest = l.slip[0].material.depthTest = paper.depthTest = t.tip.material.depthTest = false; }
    // the point at the end of the slip, on the side the light walks to
    const right = d.subVectors(t.b, t.a).dot(side) > 0, k = l.slip[1].scale.x / H, h = l.h * 0.86, x0 = l.x - l.w / 2, o = paper.uniforms.uOpacity.value;
    t.tip.position.set((right ? x0 + k - 0.0004 : x0 + 0.0004) * H, -(l.y - l.h * 0.02) * H, -0.0045); t.tip.scale.set((right ? 1 : -1) * h * H, h * H, 1);
    t.tip.material.uniforms.uOpacity.value = o * (right ? smooth(span(k / l.w, 0.8, 1)) : 1);
    const up = lerp(a[3] ? 1 : 0, b[3] ? 1 : 0, e);                         // (from a stop where it hangs to one where it stands, the stick comes with the walk)
    if (up < 0.01) return;
    const far = heightAt(t.pos);
    if ((a[3] || b[3]) === 2) foot.y = 0.02; else foot.y += 0.04;
    pole.subVectors(t.pos, foot).addScaledVector(side, shift * far); across.copy(side).multiplyScalar(0.0034 * far); facing.copy(toward).negate();
    t.stick.visible = true; t.stick.matrix.makeBasis(across, pole, facing).setPosition(foot); t.stick.matrixWorldNeedsUpdate = true; t.stick.material.uniforms.uOpacity.value = o * up;
  }

  function tag(c, n, now) {
    const { f, stop: s } = now;
    show(n, s >= 0 && Math.abs(f - s) < 0.22 && c.lit > 0.5 && (s > 0 || now.age > 0.2), cams[Math.max(0, s)]);
    if (!n.on && !n.group.visible) return;
    d.subVectors(ctx.camera.position, foot.set(c.x, 0, c.z)).setY(0).normalize(); if (now.j < 1 && c.tag) d.applyAxisAngle(UP, c.tag * (1 - now.e));
    c.tagAt.set(c.x, 0.2, c.z).addScaledVector(d, c.r + 0.1); stick(n, c.tagAt, 0);
  }

  return {
    update(now) {
      const view = ctx.camera;
      tall = 2 * Math.tan((view.fov * Math.PI) / 360);
      toward.set(0, 0, -1).applyQuaternion(view.quaternion); side.setFromMatrixColumn(view.matrixWorld, 0); above.setFromMatrixColumn(view.matrixWorld, 1);
      for (const t of ties) slip(t, now);
      for (let i = 0; i < isles.length; i++) tag(isles[i], tags[i], now);
      show(deep, now.stop === 3 && now.swap > 0.7, cams[3]);
      if (deep.on || deep.group.visible) stick(deep, deepAt, 0.185);
    },
    leave() { for (const t of ties) t.note.on = false; for (const n of tags) n.on = false; deep.on = false; },
    dispose() { for (const t of ties) t.note.drop(); for (const n of tags) n.drop(); deep.drop(); },
  };
}
