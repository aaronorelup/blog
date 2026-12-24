// The pond: the night around it (sky, moon, hills, the painted shore, mist), what lies and drifts on it, and the water. The
// water is a real mirror: the garden is drawn a second time from under the surface (layer MIRROR), and the ripples bend that
// picture. The shore is the house's own pond picture, cut out of its sky and stood around the water.
import { AdditiveBlending, Color, DoubleSide, HalfFloatType, Matrix4, PerspectiveCamera, Plane, PlaneGeometry, Points, ShaderMaterial, SphereGeometry, Vector2, Vector3, Vector4, WebGLRenderTarget } from 'three';
import { damp, smooth, span } from '../../core/clock.js';
import { art } from '../../worlds/_default.js';
import { MIRROR, random, shape, TOP } from './kit.js';
import { CUTV, FLYF, FLYV, HILLF, HILLV, MISTF, MOONF, PETALF, PETALV, SKYF, WATERF, WATERV } from './shaders.js';

const PI = Math.PI, RAD = PI / 180;
const house = (name) => art('house', name);
// a part of the pond picture (1672 x 941), in shares of it
const crop = (x0, y0, x1, y1) => new Vector4(x0 / 1672, 1 - y1 / 941, (x1 - x0) / 1672, (y1 - y0) / 941);
const LOW = [430, 486, 1180, 618], TEMPLE = [1150, 104, 1672, 619], PINE = [0, 250, 500, 619];
// the far bank: [picture part, degrees, distance, width, mirrored, how lit]
const BANK = [
  ...[[-124, 1], [-92, 0], [-60, 1], [-29, 0], [2, 1], [60, 0], [92, 1], [124, 0]].map(([deg, flip]) => [LOW, deg, 41, 25, flip, 0.5]),
  [TEMPLE, 19, 38, 15.5, 0, 0.85], [PINE, 100, 37, 13, 1, 0.7], [PINE, 126, 36, 14, 0, 0.7], [PINE, -88, 37, 14, 0, 0.7],
];
const HILLS = [[66, 9.5, '#172850', 3.1, 3.4], [56, 6.6, '#15264A', 8.4, 2.4], [47, 3.9, '#122238', 5.2, 1.7]];         // distance, height, tone, seed, foot
const MISTS = [[-34, 33, 60, 8, 0.75], [20, 34, 66, 6, 0.42], [-8, 36, 60, 5, 0.5], [75, 32, 50, 8, 0.6]];              // degrees, distance, width, height, how much
// what stands in the water: [x, z, width]
const LOTUS = [[-5.0, 8.5, 1.25], [6.4, 8.4, 1.5], [-13.5, -5.5, 1.4], [0.9, -9.8, 1.5], [17.2, 8.3, 1.3], [8.7, 1.0, 0.95], [-8.8, -2.3, 1.15]];
// (a fourth number: how far along the walk it is gone, before it would stand under the page's own marks at the right edge)
const REEDS = [[-12.6, 7.6, 1.8], [-11.9, 9.0, 1.4], [16.4, 6.4, 1.9, 0.3], [15.6, 8.0, 1.4, 0.3], [-7.9, -8.4, 1.6], [4.4, -8.3, 1.5], [5.2, -9.2, 1.15]];
const RAFTS = [[-7.6, 11.2, 1.0], [8.9, 6.4, 1.05, 2.4], [-1.9, -11.8, 1.2], [-11.4, -5.6, 1.1], [14.8, 0.2, 1.0, 2.4], [-5.4, -17, 1.3], [5.5, -19, 1.4], [12, -16, 1.3, 1.5]];
// paper lanterns that rise over the far bank, one after another: [degrees, distance, width]
const RISERS = [[-3, 31, 1.5], [12, 27, 1.15], [20, 33, 1.5], [82, 28, 1.1], [71, 34, 1.6], [92, 30, 1.25], [108, 34, 1.6], [4, 36, 1.3], [-13, 35, 1.2]];

// islets: for the shade and the rings around each. face: where the one who looks back from the water stands
export function createPond(ctx, kit, islets, face) {
  const { phone, renderer, reduced: still } = ctx, low = !!ctx.quality.small, { U, own, put, shader, cutMat, halo, cut, quad } = kit;
  const uClear = { value: new Vector4(0, 0, 0, 0) };
  // where nobody wants a petal: around each figure, and around the one in the water (x, y, z, how far)
  const uFig = { value: islets.map((c) => new Vector4(c.sx, TOP + c.tall * 0.5, c.sz, c.tall * 0.5 + 0.1)) }, deep = new Vector4(face.x, -2.2, face.z, 0);
  uFig.value.push(deep);

  // ---- sky, moon, hills, the painted shore
  put(new SphereGeometry(150, 40, 20), shader(CUTV, SKYF, {}, { side: DoubleSide, depthWrite: false }), { order: -30 });
  const picture = ctx.textures.load(house('pond'));
  const moon = put(new PlaneGeometry(1, 1), new ShaderMaterial({
    vertexShader: CUTV, fragmentShader: MOONF, uniforms: { uMap: { value: null }, uCrop: { value: crop(0, 12, 520, 262) } },
    transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending, side: DoubleSide,
  }), { order: -29 });
  picture.then((t) => { moon.material.uniforms.uMap.value = t; });
  moon.position.copy(U.uMoon.value).multiplyScalar(140); moon.scale.set(46, 46 * (250 / 520), 1); moon.lookAt(0, 0, 0);
  for (const hill of HILLS) put(hillShape(...hill), shader(HILLV, HILLF, {}, { side: DoubleSide }), { order: -28 + (66 - hill[0]) / 100 });
  // a flat thing far off, that faces the middle of the pond
  const stand = (m, deg, R, w, tall, y) => { const a = deg * RAD; m.position.set(R * Math.sin(a), y, -R * Math.cos(a)); m.scale.set(w, tall, 1); m.rotation.y = -a; };
  for (const [part, deg, R, w, flip, lit] of BANK) {
    const c = crop(...part), tall = (w * (part[3] - part[1])) / (part[2] - part[0]);
    if (flip) { c.x += c.z; c.z = -c.z; }
    const tree = cutMat(picture, { uCrop: { value: c }, uKey: { value: 1 }, uSoft: { value: 0.1 }, uLit: { value: lit }, uFoot: { value: 0.3 } });
    stand(put(quad(), tree, { order: -20 - R / 100 }), deg, R, w, tall, -0.12);
  }

  // ---- what stands in the water and drifts on it: lotus on some of the pads, reeds in the corners, paper lanterns adrift
  for (const [x, z, w] of LOTUS) cut(house('pond-4'), { x, y: 0.02, z, w, lit: 0.72, foot: 0.09 });
  const reeds = REEDS.map(([x, z, w, gone]) => { const c = cut(house('pond-5'), { x, y: -0.1, z, w, lit: 0.42, sway: 0.02, foot: 0.01 }); c.gone = gone; return c; });
  const rafts = RAFTS.map(([x, z, w, gone], k) => {
    if (phone && k === 0) { x = -10; z = 10; }
    const c = cut(house('pond-3'), { x, y: 0, z, w, lit: 1, foot: 0.07, glow: 0.55 });
    c.x0 = x; c.z0 = z; c.ph = k * 1.9; c.gone = gone; c.halo = halo(3.0 * w, '#FFB55A', 4); return c;
  });
  const risers = low ? [] : RISERS.map(([deg, R, w], k) => {
    const a = deg * RAD, c = cut(house(k % 2 ? 'lanterns-1' : 'lanterns-2'), { x: R * Math.sin(a), z: -R * Math.cos(a), w, lit: 1, lean: 0, order: -5, glow: 0.4 });
    c.x0 = c.x; c.ph = k / 9; c.free = 1; c.halo = halo(3.4 * w, '#FF9E45', -5.1); return c;
  });

  // ---- fireflies, petals, mist
  const flies = new Points(own(flyShape(low ? 40 : 90)), own(shader(FLYV, FLYF, { uPx: { value: 1 }, uClear }, { transparent: true, depthWrite: false, blending: AdditiveBlending })));
  flies.frustumCulled = false; flies.renderOrder = 9; kit.group.add(flies);
  if (!low) put(petalShape(60), shader(PETALV, PETALF, { uClear, uFig }, { side: DoubleSide, transparent: true, depthWrite: false }), { order: 7, mirror: false });
  MISTS.forEach(([deg, R, w, h, amount], k) => {
    const air = shader(CUTV, MISTF, { uAmt: { value: amount }, uSeed: { value: k * 5.7 } }, { transparent: true, depthWrite: false, side: DoubleSide });
    stand(put(quad(), air, { order: -10 + k * 0.1 }), deg, R, w, h, -0.2);
  });

  // ---- the water, and the picture it mirrors
  const rings = Array.from({ length: 8 }, () => new Vector4(0, 0, -99, 0)); let ringAt = 0;
  const target = own(new WebGLRenderTarget(8, 8, { type: HalfFloatType, samples: 0 }));
  const uMat = { value: new Matrix4() }, uCalm = { value: new Vector3(face.x, face.z, 0) };
  const water = put(new PlaneGeometry(190, 190).rotateX(-PI / 2), shader(WATERV, WATERF, {
    uRefl: { value: target.texture }, uMat, uStone: { value: islets.map((c) => new Vector3(c.x, c.z, c.r * 1.03)) }, uRing: { value: rings }, uCalm, uMist: { value: 1 },
  }), { order: -15, mirror: false });
  const draw = createMirror(ctx, target, uMat, low || phone ? 0.42 : 0.55);
  water.onBeforeRender = (r, s, camera) => { if (camera === ctx.camera && camera.position.y >= 0.05) draw(r, s, camera); };

  // how much of a point of the screen is free of words (the same rule the petals follow in their shader)
  const under = (v, lo, hi) => smooth((v - lo) / 0.05 + 1) * (1 - smooth((v - hi) / 0.05)), at = new Vector3();
  const free = (p) => {
    const x = 0.5 + 0.5 * p.x, y = 0.5 - 0.5 * p.y, c = uClear.value;
    return (1 - under(x, c.x, c.z) * under(y, c.y, c.w)) * (phone ? smooth(span(y, 0.1, 0.16)) : 1);      // (on a phone the title bar is words too)
  };

  const there = (c, f) => (c.gone ? 1 - smooth(span(f, c.gone, c.gone + 0.35)) : 1);

  return {
    target, words: uClear.value, calm: uCalm.value,
    // rings that run out from a point of the water
    ring(x, z, much) { if (still) return; rings[ringAt].set(x, z, U.uTime.value, much); ringAt = (ringAt + 1) % 8; },
    update(now) {
      const T = ctx.time, eye = ctx.camera.quaternion;
      deep.w = 1.6 * smooth(span(now.f, 2.5, 3));
      if (!phone) { for (const c of reeds) c.show = there(c, now.f); for (const c of rafts) c.show = there(c, now.f); }
      moon.material.visible = !!moon.material.uniforms.uMap.value;
      for (const c of rafts) {
        if (!still) { c.x = c.x0 + 0.9 * Math.sin(T * 0.05 + c.ph); c.z = c.z0 + 0.5 * Math.cos(T * 0.043 + c.ph); c.y = 0.02 * Math.sin(T * 0.9 + c.ph); c.turn = 0.02 * Math.sin(T * 0.7 + c.ph); }
        c.halo.position.set(c.x, 0.55 * c.w, c.z); c.halo.quaternion.copy(eye);
        c.halo.material.uniforms.uAmt.value = (0.42 + (still ? 0 : 0.04 * Math.sin(T * 2.3 + c.ph))) * c.show;
      }
      for (const c of risers) {
        const k = still ? 0.3 + 0.5 * c.ph : (T / 95 + c.ph) % 1;
        c.y = 2.2 + 15 * k; c.x = c.x0 + 1.4 * Math.sin(k * 5 + c.ph * 9);
        c.halo.position.set(c.x, c.y + 0.6 * c.w, c.z); c.halo.quaternion.copy(eye);
        const clear = free(at.copy(c.halo.position).project(ctx.camera)); c.free = still ? clear : damp(c.free, clear, 8, now.dt);      // (eased: the words change places in one go)
        c.show = smooth(span(k, 0, 0.12)) * (1 - smooth(span(k, 0.8, 1))) * c.free;
        c.halo.material.uniforms.uAmt.value = 0.38 * c.show;
      }
      flies.visible = !still; flies.material.uniforms.uPx.value = renderer.getPixelRatio() * window.innerHeight * 0.26;
    },
  };
}

// A hill: a strip of paper around the pond with a cut edge
function hillShape(R, high, tone, seed, base) {
  const position = [], uv = [], color = [], normal = [], n = 150, c = new Color(tone);
  const wave = (a, k, s) => (1 + Math.sin(a * k + seed * s)) * 0.5;
  const ridge = (a) => base + high * (0.32 * wave(a, 3.1, 1) + 0.4 * wave(a, 5.3, 2) + 0.16 * wave(a, 11.7, 3));
  for (let i = 0; i < n; i++) {
    const a = -2.3 + (4.6 * i) / n, b = -2.3 + (4.6 * (i + 1)) / n, ya = ridge(a), yb = ridge(b);
    for (const [q, y, top] of [[a, -0.3, ya], [b, -0.3, yb], [b, yb, yb], [a, -0.3, ya], [b, yb, yb], [a, ya, ya]]) {
      position.push(R * Math.sin(q), y, -R * Math.cos(q)); uv.push(0, top - y); normal.push(top * 0.75, 0, 0); color.push(c.r, c.g, c.b);
    }
  }
  return shape({ position: [position, 3], uv: [uv, 2], normal: [normal, 3], color: [color, 3] });
}

function flyShape(n) {
  const position = [], aPh = [], r = random(77);
  for (let i = 0; i < n; i++) { const a = r() * 6.28, d = 3 + r() * 19; position.push(d * Math.sin(a), 0.5 + r() * r() * 4.2, d * 0.75 * Math.cos(a) - 2); aPh.push(r() * 6.28); }
  return shape({ position: [position, 3], aPh: [aPh, 1] });
}

function petalShape(n) {
  const position = [], aAt = [], aPh = [], r = random(313);
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, d = 2 + r() * 14, x = d * Math.sin(a) + 3.5, z = d * 0.85 * Math.cos(a) - 0.5, phase = [r(), r() * 6.28], s = 0.11 + r() * 0.05;
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { position.push(u * s, 0, v * s); aAt.push(x, z); aPh.push(...phase); }
  }
  return shape({ position: [position, 3], aAt: [aAt, 2], aPh: [aPh, 2] });
}

// Draws into `target` what the water sees, and writes into uMat where in that picture a point of the world is
function createMirror(ctx, target, uMat, share) {
  const eye = new PerspectiveCamera(); eye.layers.set(MIRROR); eye.matrixWorldAutoUpdate = true;
  const turn = new Matrix4(), look = new Vector3(), clip = new Vector4(), q = new Vector4(), plane = new Plane(), size = new Vector2();
  const UP = new Vector3(0, 1, 0), ground = new Vector3(0, 0.01, 0);
  let drawing = false;
  return (r, scene, camera) => {
    if (drawing) return;
    drawing = true;
    r.getDrawingBufferSize(size);
    const k = Math.min(share, 1150 / size.x), w = Math.round(size.x * k), h = Math.round(size.y * k);
    if (target.width !== w || target.height !== h) target.setSize(w, h);
    // the camera's own mirror image under the water. Its picture is mirrored left to right, so the shift of the window (cx) is too
    turn.extractRotation(camera.matrixWorld); look.set(0, 0, -1).applyMatrix4(turn).add(camera.position); look.y *= -1;
    eye.position.set(camera.position.x, -camera.position.y, camera.position.z); eye.up.set(0, 1, 0).applyMatrix4(turn); eye.up.y *= -1; eye.lookAt(look);
    eye.near = camera.near; eye.far = camera.far; eye.updateMatrixWorld(); eye.projectionMatrix.copy(camera.projectionMatrix); eye.projectionMatrix.elements[8] *= -1;
    uMat.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
    // nothing under the surface is mirrored: the near plane lies on the water
    plane.setFromNormalAndCoplanarPoint(UP, ground).applyMatrix4(eye.matrixWorldInverse); clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const e = eye.projectionMatrix.elements;
    q.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); clip.multiplyScalar(2 / clip.dot(q));
    e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w; eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    const old = r.getRenderTarget(), auto = scene.matrixWorldAutoUpdate; scene.matrixWorldAutoUpdate = false;
    r.setRenderTarget(target); r.render(scene, eye); r.setRenderTarget(old); scene.matrixWorldAutoUpdate = auto;
    drawing = false;
  };
}
