// The floor and the light: a floor that works out coloured shadows and reflections for up to eight casters, the wall
// behind everything, one sun, and the light state (the house's evening from scene/house.js, and one pool or bloom of
// colour). Sections set lamp and glow every frame. reset() puts back the defaults.
import { Color, CylinderGeometry, Mesh, PlaneGeometry, Vector3 } from 'three';

// Toward the lamp, as the house has it: the sun is behind and to the left, so the coloured shadows fall toward the viewer.
// A company's room sets its own hour.
export const SUN = [-0.34, 0.8, -0.5];
const PAPER = new Color('#F1E8D4'), DUSK = new Color('#2A2440');

export function createStudio(ctx) {
  const { mats, scene } = ctx;
  const sh = mats.shared;
  const ground = new Mesh(new PlaneGeometry(420, 420).rotateX(-Math.PI / 2), mats.ground());
  ground.renderOrder = -10;
  const cyc = new Mesh(new CylinderGeometry(70, 70, 90, 48, 1, true), mats.cyc());
  cyc.position.y = 45 - 0.02;
  cyc.renderOrder = -11;
  scene.add(cyc, ground);
  scene.background = PAPER.clone();
  const gu = ground.material.uniforms;
  const lampNow = new Vector3(...SUN).normalize();
  const tmp = new Vector3();

  const studio = {
    ground, cyc,
    lamp: new Vector3(),
    nightNow: 0,                                                    // how dark the house is now (scene/house.js)
    glow: { amount: 0, radius: 0, color: new Color('#FFFFFF'), pos: new Vector3(), cap: 0.5, lamp: 0 },      // (cap: how bright its colour may be. lamp 1: a pool with an edge, not a bloom)
    casters: Array.from({ length: 8 }, () => ({ x: 0, z: 0, h: 2.7, gap: 0.045, amt: 0, inside: 0, color: new Color('#8C929C') })),

    reset() {
      studio.lamp.set(...SUN);
      Object.assign(studio.glow, { amount: 0, radius: 0, cap: 0.5, lamp: 0 });
      for (const c of studio.casters) { c.amt = 0; c.inside = 0; }
    },

    update(dt) {
      const n = studio.nightNow, floor = ctx.house.floor;
      lampNow.lerp(tmp.copy(studio.lamp).normalize(), 1 - Math.exp(-3 * dt)).normalize();
      sh.uLight.value.copy(lampNow);
      sh.uNight.value = n;
      gu.uNear.value.copy(floor).multiplyScalar(1.06); gu.uFar.value.copy(floor);
      cyc.material.uniforms.uFar.value.copy(PAPER).lerp(DUSK, n); cyc.material.uniforms.uTop.value.copy(cyc.material.uniforms.uFar.value);
      sh.uPaper.value.copy(PAPER);
      sh.uGlow.value.set(studio.glow.radius, studio.glow.amount);
      sh.uGlowPos.value.copy(studio.glow.pos); sh.uLamp.value = studio.glow.lamp;
      const g = sh.uGlowCol.value.copy(studio.glow.color);
      const bright = 0.2126 * g.r + 0.7152 * g.g + 0.0722 * g.b;
      if (bright > studio.glow.cap) g.multiplyScalar(studio.glow.cap / bright);
      scene.background.copy(PAPER).lerp(DUSK, n);
      studio.casters.forEach((c, i) => {
        gu.uTPos.value[i].set(c.x, c.z);
        gu.uTCol.value[i].copy(c.color);
        gu.uTH.value[i] = c.h; gu.uTGap.value[i] = c.gap; gu.uTAmt.value[i] = c.amt; gu.uTIn.value[i] = c.inside;
      });
    },
  };
  studio.reset();
  return studio;
}
