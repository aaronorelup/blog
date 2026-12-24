// A cord: a thin tube along a path, drawn over the glass so it is never lost. A section sets the path and how much of it
// is drawn (from..head, as fractions of its length) every frame, then calls update().
import { Color, CylinderGeometry, InstancedMesh, MeshBasicMaterial, Object3D, Vector3 } from 'three';

const UP = new Vector3(0, 1, 0);

export function createThread(ctx, { max = 48, radius = 0.017, color = '#0C0D10' } = {}) {
  const geo = new CylinderGeometry(radius, radius, 1, 8, 1, false).translate(0, 0.5, 0);
  const mat = new MeshBasicMaterial({ color: new Color(color), depthTest: false, transparent: true, toneMapped: false });
  const tube = new InstancedMesh(geo, mat, max);
  tube.renderOrder = 19; tube.frustumCulled = false; tube.count = 0;
  // Drawn once on the first frame, unseen (an empty tube), so its shape reaches the graphics chip when the cord is made,
  // not on the frame that first shows it
  let cold = true;
  mat.opacity = 0;
  tube.onAfterRender = () => { cold = false; };
  ctx.scene.add(tube);
  const dummy = new Object3D(), lens = [];
  const dir = new Vector3();
  const a = new Vector3();
  const b = new Vector3();

  const thread = {
    points: [],            // Vector3 list: the whole path
    from: 0, head: 0,      // the drawn part, as fractions of its length
    show: 0,               // 0 hidden .. 1
    color: mat.color,
    pos: new Vector3(),    // where it ends now
    update() {
      const pts = thread.points;
      const on = thread.show > 0.01 && pts.length > 1;
      tube.visible = on || cold;
      if (!on) return;
      let total = 0;
      lens.length = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = pts[i].distanceTo(pts[i + 1]); lens.push(l); total += l; }
      const start = Math.max(0, Math.min(1, thread.from)) * total;
      const end = Math.max(0, Math.min(1, thread.head)) * total;
      let at = 0;
      let n = 0;
      thread.pos.copy(pts[0]);
      for (let i = 0; i < lens.length && n < max; i++) {
        const s0 = at, s1 = at + lens[i];
        at = s1;
        if (s1 <= start || s0 >= end || lens[i] < 1e-5) continue;
        const u0 = Math.max(0, (start - s0) / lens[i]), u1 = Math.min(1, (end - s0) / lens[i]);
        a.lerpVectors(pts[i], pts[i + 1], u0); b.lerpVectors(pts[i], pts[i + 1], u1);
        dir.subVectors(b, a);
        const len = dir.length();
        if (len < 1e-5) continue;
        dummy.position.copy(a);
        dummy.quaternion.setFromUnitVectors(UP, dir.normalize());
        dummy.scale.set(1, len, 1);
        dummy.updateMatrix();
        tube.setMatrixAt(n++, dummy.matrix);
        thread.pos.copy(b);
      }
      tube.count = n;
      tube.instanceMatrix.needsUpdate = true;
      mat.opacity = thread.show;
    },
    dispose() { ctx.scene.remove(tube); tube.dispose(); geo.dispose(); mat.dispose(); },
  };
  return thread;
}
