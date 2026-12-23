// The sliding doors between two parts of the house: two paper screens close in front of the camera, the room behind them
// changes, and they slide open on the next one. By day the sun is on them, at night the light is behind them.
//   ctx.doors.k = 1     shut (a section sets it every frame: its first and last fifth of a screen, core/walk.js does it)
import { Group, Mesh, PlaneGeometry } from 'three';
import { easeIO } from '../core/clock.js';

const Z = 2.2;                                   // how far in front of the camera they run

export function createDoors(ctx) {
  const { mats, camera } = ctx;
  const group = new Group();
  if (!camera.parent) ctx.scene.add(camera);
  camera.add(group);
  group.position.z = -Z; group.visible = false;
  const leaves = [-1, 1].map((dir) => {
    const mat = mats.plate([0, 0, 1, 1]);
    mat.depthTest = false; mat.depthWrite = false; mat.transparent = true;
    mat.uniforms.uFootY.value.set(-1000, -999);
    const mesh = new Mesh(new PlaneGeometry(1, 1), mat);
    mesh.renderOrder = 60 + dir; mesh.frustumCulled = false;
    const shade = new Mesh(new PlaneGeometry(1, 1), mats.paper(ctx.textures.soft(), { side: 0, blended: true, mask: true, self: true, tint: '#1A0F08', opacity: 0.34, depthTest: false }));
    shade.renderOrder = 58 + dir; shade.frustumCulled = false;
    group.add(shade, mesh);
    return { dir, mesh, shade, mat };
  });
  let ready = false;
  const doors = {
    k: 0, leaves,
    reset() { doors.k = 0; },
    update() {
      const on = doors.k > 0.001 && !ctx.reduced;
      group.visible = on;
      if (!on) return;
      if (!ready) { const [day, night] = ctx.house.screens(); for (const l of leaves) { l.mat.uniforms.uDay.value = day; l.mat.uniforms.uDusk.value = night; } ready = true; }
      const h = 2 * Z * Math.tan((camera.fov * Math.PI) / 360), w = h * camera.aspect, wide = (w / 2) * 1.02, e = easeIO(doors.k);
      // the camera's own shift of the picture (cx, cy) is undone, so the doors meet in the middle of the window
      group.position.x = (0.5 - ctx.rig.cur.cx) * w; group.position.y = -(0.5 - ctx.rig.cur.cy) * h;
      for (const l of leaves) {
        const x = l.dir * (wide / 2 + (1 - e) * wide * 1.06);
        l.mesh.position.set(x, 0, 0); l.mesh.scale.set(wide, h * 1.04, 1);
        l.shade.position.set(x - l.dir * wide * 0.06, -h * 0.01, 0); l.shade.scale.set(wide * 1.35, h * 1.5, 1);
        l.mat.uniforms.uMix.value = ctx.studio.nightNow; l.mat.uniforms.uShow.value = 1;
      }
    },
  };
  return doors;
}
