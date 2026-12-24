// What every part of the workshop is made with: paper cut-outs of our own, the soft shade under a thing, warm light, gold
// cords, and the few movements they share. Everything made through the kit is taken away again by its dispose().
import { CanvasTexture, CatmullRomCurve3, Color, Mesh, PlaneGeometry, SRGBColorSpace, TubeGeometry, Vector3 } from 'three';
import { backOut, clamp01, easeIO, easeOut, lerp, smooth } from '../../core/clock.js';

// The bench: its top, the line the things stand on, how far apart, its front edge
export const T = 5.8, Z = -8.9, STEP = 4.4, FRONT = -6.8;
export const X = (k) => (k - 4) * STEP;                                  // the drawer of thing k, 1 to 7, from the left
export const S = (k) => X(k) - (k === 7 ? 2.4 : k === 5 ? -0.5 : 0);     // where it stands at its own stop (the last one a little in from the end of the bench)
export const GOLD = { glass: '#E3A83A', rim: '#FFE9B0', glow: '#FFD27A' }, RED = { glass: '#C23B28', rim: '#FFC2A8', glow: '#C23B28' };
export const SUN = new Color('#FFC860'), WARM = new Color('#FFD98A'), PALE = new Color('#FFF0C0');
export const EMBER = new Color('#FF9A3A'), HOT = new Color('#FF7A45'), AMBER = new Color('#F0A030');

// ---- movements
export const arc = (o, p, q, t, h) => { o.lerpVectors(p, q, t); o.y += h * 4 * t * (1 - t); return o; };       // from p to q, over an arc h high
export const pop = (t, d = 0.45) => (t <= 0 ? 0 : backOut(clamp01(t / d), 1.6));                              // out of nothing, a little too big, and back
export const win01 = (s, a, b) => smooth((s - a) / 0.3) * (1 - smooth((s - b) / 0.4));                       // up and down again between a and b
export const hump = (t) => Math.abs(Math.sin(clamp01(t) * Math.PI));                                         // one hop
// puts a cut-out or a prop at v. It grows out of nothing and shrinks away, never a ghost
export const set = (p, v, show, w, turn = 0) => {
  const k = clamp01(show);
  p.x = v.x; p.y = v.y; p.z = v.z; p.show = clamp01(k * 4); p.w = w * easeOut(k); p.turn = turn;
};
// 1 lit, 0 switched off
export const dimTo = (p, k) => p.mesh.material.uniforms.uTint.value.setRGB(lerp(0.3, 1, k), lerp(0.25, 1, k), lerp(0.21, 1, k));

export function createKit(ctx) {
  const { mats, textures, phone, reduced } = ctx;
  const own = [], placed = [], props = [];
  const keep = (x) => { own.push(x); return x; };
  const place = (...x) => { ctx.scene.add(...x); placed.push(...x); return x[0]; };
  const tex = (canvas, colour = true) => { const t = keep(new CanvasTexture(canvas)); if (colour) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
  const prop = (name, w, pivot = [0.5, 0.97]) => { const p = ctx.house.prop(name, { w, pivot }); props.push(p); return p; };
  const still = reduced ? 0 : 1, PX = phone ? 0.64 : 1, SMALL = phone ? 0.86 : 1;      // a phone is narrow: everything stands closer together
  const R = new Vector3(1, 0, 0), U = new Vector3(0, 1, 0), F = new Vector3();         // the camera's right, up and back
  const flat = keep(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), quad = keep(new PlaneGeometry(1, 1));
  const soft = textures.soft(true);
  const dark = (o, t = '#2A1408') => keep(mats.paper(soft, { side: -1, blended: true, mask: true, tint: t, opacity: o }));

  // ---- cut-outs of our own, moved like the house's: .show .x .y .z .w .turn, facing the camera
  const cuts = [];
  function cut(map, w, ratio, pivot = [0.5, 0.5], order = 5) {
    const m = new Mesh(keep(new PlaneGeometry(1, 1).translate(0.5 - pivot[0], pivot[1] - 0.5, 0)), keep(mats.paper(map, { side: -1, blended: true })));
    m.renderOrder = order; m.visible = false; place(m);
    const c = { mesh: m, x: 0, y: 0, z: 0, w, ratio, turn: 0, flip: 1, show: 0 };
    cuts.push(c);
    return c;
  }

  // ---- the shade under whatever stands on the bench: a soft pool, longer on the side away from the window
  const shades = Array.from({ length: 34 }, () => { const m = new Mesh(flat, dark(0)); m.renderOrder = 2.2; m.visible = false; return place(m); });
  let used = 0;
  function shade(x, z, w, o = 0.4, y = T) {
    if (o < 0.02 || used >= shades.length) return;
    const m = shades[used++];
    m.visible = true; m.position.set(x + w * 0.16, y + 0.012, z - 0.02); m.scale.set(w * 1.62, 1, Math.min(1.5, w * 0.62));
    m.material.uniforms.uOpacity.value = o;
  }

  // ---- warm light behind a thing that is on
  const glows = Array.from({ length: 30 }, () => {
    const m = new Mesh(quad, keep(mats.paper(textures.halo(), { side: -1, blended: true, self: true, tint: '#FFC860', opacity: 0 })));
    m.renderOrder = 4.6; m.visible = false;
    return place(m);
  });
  let lit = 0;
  function glow(x, y, z, s, o, color = SUN, order = 4.6) {
    if (o < 0.02 || lit >= glows.length) return;
    // it faces the camera, so one side of it leans forward: keep that side behind the edge of the bench, or it is cut off there in a straight line
    const m = glows[lit++], over = z + 0.5 * s * Math.hypot(R.z, U.z) - (FRONT - 0.04);
    m.visible = true; m.position.set(x, y, over > 0 && y - s / 2 < T ? z - over : z);
    m.quaternion.copy(ctx.camera.quaternion); m.scale.setScalar(s); m.renderOrder = order;
    m.material.uniforms.uTint.value.copy(color); m.material.uniforms.uOpacity.value = o;
  }
  // a spark that flies from p to q, over an arc h high. t: 0 to 1
  const d = new Vector3();
  function dart(p, q, t, h, o = 1) {
    if (!still || t <= 0 || t >= 1) return;
    arc(d, p, q, easeIO(t), h);
    const k = o * smooth(t / 0.15) * smooth((1 - t) / 0.2);
    glow(d.x, d.y, d.z, 0.85, 0.85 * k, AMBER, 5.6); glow(d.x, d.y, d.z + 0.01, 0.4, k, PALE, 5.61);
  }

  // ---- a cord: a round string through points, drawn from its start up to k
  const cords = [];
  function cord(points, { r = 0.045, own: o = GOLD, seg = 60, parent = null } = {}) {
    const path = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, 'centripetal'), geo = keep(new TubeGeometry(path, seg, r, 7, false));
    const m = new Mesh(geo, keep(mats.core(o, { side: -1 }))); m.visible = false; m.frustumCulled = false;
    if (parent) parent.add(m); else place(m);
    const c = { mesh: m, path, set(k) { m.visible = k > 0.004; if (m.visible) geo.setDrawRange(0, Math.ceil(clamp01(k) * seg) * 42); } };
    cords.push(c);
    return c;
  }

  return {
    keep, place, tex, prop, cut, shade, glow, dart, cord, dark, flat, quad, still, PX, SMALL, R, U, F,
    // a frame begins: nothing is out, nothing is lit
    begin() {
      ctx.camera.matrixWorld.extractBasis(R, U, F);
      used = 0; lit = 0;
      for (const m of shades) m.visible = false;
      for (const m of glows) m.visible = false;
      for (const q of cuts) q.show = 0;
    },
    // and ends: the cut-outs go where they were put
    end() {
      for (const q of cuts) {
        const m = q.mesh; m.visible = q.show > 0.01; if (!m.visible) continue;
        m.position.set(q.x, q.y, q.z); m.scale.set(q.w * q.flip, q.w * q.ratio, 1);
        m.quaternion.copy(ctx.camera.quaternion); m.rotateZ(q.turn); m.material.uniforms.uOpacity.value = q.show;
      }
    },
    leave() {
      for (const m of shades) m.visible = false;
      for (const m of glows) m.visible = false;
      for (const q of cuts) { q.show = 0; q.mesh.visible = false; }
      for (const q of cords) q.set(0);
    },
    dispose() {
      for (const p of props) p.drop();
      ctx.scene.remove(...placed);
      for (const x of own) x.dispose();
    },
  };
}
