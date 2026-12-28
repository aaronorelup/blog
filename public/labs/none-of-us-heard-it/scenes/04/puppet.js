// The three on the walls. One jointed shadow, cut out of the painted side view of the guard (profile.json), drawn three times into one small picture:
// red = what he did one bar ago (left wall), green = two bars ago (right wall), blue = three bars ago (over the ceiling).
import { clamp, mix } from './play.js';
const D = Math.PI / 180;
// arms: angle at the shoulder (0 hangs down, 90 straight ahead, 180 up), bend of the elbow, turn of the hand, which hand. f = the near arm, b = the far one
export const POSE = {
  still: { f: [6, 14, 0, 'fist'], b: [-4, 12, 0, 'fist'], tilt: 8, bend: 0 }, walk: { f: [6, 14, 0, 'fist'], b: [-4, 12, 0, 'fist'], tilt: 0, bend: 0 },
  mouth: { f: [46, 128, 24, 'cup'], b: [-2, 14, 0, 'fist'], tilt: 4, bend: 3 }, point: { f: [99, 7, 2, 'point'], b: [-10, 14, 0, 'fist'], tilt: 14, bend: -3 },
  ear: { f: [8, 16, 0, 'fist'], b: [-78, 222, -8, 'cup'], tilt: -4, bend: 9 }, shrug: { f: [30, 78, -34, 'flat'], b: [18, 78, -34, 'flat'], tilt: -8, bend: -2 },
  put: { f: [58, 20, 0, 'flat'], b: [-30, 20, 0, 'fist'], tilt: -16, bend: 40 },
  wide: { f: [142, 14, 10, 'flat'], b: [104, 10, 10, 'flat'], tilt: 24, bend: -8 }, bow: { f: [62, 74, 0, 'flat'], b: [-40, 20, 0, 'flat'], tilt: -16, bend: 46 }, salute: { f: [96, 128, -8, 'flat'], b: [-2, 8, 0, 'fist'], tilt: 6, bend: -2 },
};
const HAND = {
  fist: [[-.012, -.02], [.026, -.027], [.052, -.027], [.066, -.012], [.066, .008], [.054, .022], [.036, .034], [.018, .03], [-.012, .02]],
  flat: [[-.012, -.02], [.03, -.026], [.062, -.031], [.1, -.038], [.115, -.033], [.106, -.023], [.08, -.016], [.128, -.015], [.142, -.007], [.13, .002], [.086, .005], [.124, .017], [.133, .026], [.12, .032], [.074, .024], [.066, .042], [.07, .062], [.058, .068], [.042, .052], [.022, .032], [-.012, .02]],
  cup: [[-.012, -.02], [.03, -.03], [.07, -.032], [.102, -.016], [.118, .01], [.11, .021], [.098, .014], [.082, .002], [.06, .003], [.056, .03], [.042, .042], [.026, .032], [-.012, .02]],
  point: [[-.012, -.02], [.024, -.03], [.05, -.037], [.069, -.03], [.075, -.013], [.074, .0], [.112, .004], [.146, .008], [.16, .016], [.148, .025], [.108, .025], [.074, .027], [.066, .04], [.05, .052], [.036, .045], [.02, .031], [-.012, .021]],
};
export function makeShadows({ THREE, renderer, kit, profile, W, H, w = 2048, h = 1152 }) {
  const target = new THREE.WebGLRenderTarget(w, h, { samples: 4, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), root = new THREE.Scene(), geo = {}, J = profile;
  const shape = (pts) => new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))));
  const limb = (len, r0, r1) => { const p = [], n = 9; for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + Math.PI * i / n; p.push([r0 * Math.cos(a), r0 * Math.sin(a)]); } for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + Math.PI * i / n; p.push([len + r1 * Math.cos(a), r1 * Math.sin(a)]); } return shape(p); };
  geo.body = shape(J.body); geo.head = shape(J.head.map(([x, y]) => [x - J.neck[0], y - J.neck[1]])); geo.jaw = shape(J.jaw.map(([x, y]) => [x - J.hinge[0], y - J.hinge[1]]));
  geo.upper = limb(.175, .043, .034); geo.fore = limb(.15, .034, .022); for (const k in HAND) geo[k] = shape(new THREE.CatmullRomCurve3(HAND[k].map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'catmullrom', .45).getPoints(72).map((p) => [p.x * 1.08, p.y * 1.08])); geo.lip = new THREE.CircleGeometry(1, 14);
  const vertexShader = `uniform vec2 uPos,uHip; uniform float uSize,uK,uDir,uRoll,uBend,uWide; void main(){ vec4 q=modelMatrix*vec4(position,1.);
    float a=uBend*smoothstep(uHip.y-.08,uHip.y+.12,q.y); vec2 d=q.xy-uHip; if(q.y>uHip.y-.08) q.xy=uHip+vec2(d.x*cos(a)+d.y*sin(a),-d.x*sin(a)+d.y*cos(a));
    float w=1.-uK*clamp(q.y,0.,1.35); vec2 s=vec2(q.x*uWide*uDir,q.y*(1.-uK))/w; s=vec2(s.x*cos(uRoll)-s.y*sin(uRoll),s.x*sin(uRoll)+s.y*cos(uRoll));
    vec2 p=vec2(uPos.x+uSize*s.x,uPos.y-uSize*s.y); gl_Position=vec4(p.x/${W}.*2.-1.,1.-p.y/${H}.*2.,0.,1.); }`;
  const one = (color) => {
    const u = { uPos: { value: new THREE.Vector2() }, uHip: { value: new THREE.Vector2(...J.hip) }, uSize: { value: 800 }, uK: { value: .4 }, uDir: { value: 1 }, uRoll: { value: 0 }, uBend: { value: 0 }, uWide: { value: 1 }, uCol: { value: new THREE.Vector3(...color) } };
    const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader, fragmentShader: 'uniform vec3 uCol; void main(){ gl_FragColor=vec4(uCol,1.); }', side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation });
    const g = new THREE.Group(), add = (k, to) => { const x = new THREE.Mesh(geo[k], m); x.frustumCulled = false; to.add(x); return x; };
    add('body', g); const head = new THREE.Group(); head.position.set(...J.neck, 0); g.add(head); add('head', head); const jaw = new THREE.Group(); jaw.position.set(J.hinge[0] - J.neck[0], J.hinge[1] - J.neck[1], 0); head.add(jaw); add('jaw', jaw);
    const cheek = add('lip', head); cheek.position.set((J.hinge[0] * .62 + J.lipU[0] * .38) - J.neck[0], (J.hinge[1] * .62 + J.lipU[1] * .38) - J.neck[1] - .012, 0); cheek.scale.set(.034, .034, 1);
    const lipU = add('lip', head), lipL = add('lip', jaw); lipU.position.set(J.lipU[0] - J.neck[0], J.lipU[1] - J.neck[1], 0); lipL.position.set(J.lipL[0] - J.hinge[0], J.lipL[1] - J.hinge[1], 0);
    const arm = () => { const a = new THREE.Group(), e = new THREE.Group(), w = new THREE.Group(); a.position.set(...J.shoulder, 0); g.add(a); add('upper', a); e.position.x = .175; a.add(e); add('fore', e); w.position.x = .155; e.add(w); const hands = {}; for (const k in HAND) { hands[k] = add(k, w); hands[k].visible = false; } return { a, e, w, hands }; };
    root.add(g); return { u, g, head, jaw, lipU, lipL, f: arm(), b: arm() };
  };
  const three = [one([1, 0, 0]), one([0, 1, 0]), one([0, 0, 1])];
  const setArm = (A, was, now, k, wag) => { const v = [0, 1, 2].map((i) => mix(was[i], now[i], k) * D); A.a.rotation.z = v[0] - Math.PI / 2; A.e.rotation.z = v[1] + wag * .5; A.w.rotation.z = v[2] + wag; for (const h in A.hands) A.hands[h].visible = h === (k > .4 ? now : was)[3]; };
  return {
    target, three, texture: target.texture,
    // who: 0..2. s = what he did then { pose:{now,was,age}, open, shape, kick, hat, beat }, at = { x, y, size, k, dir, roll, wide }
    set(who, s, at, seen) {
      const P = three[who]; P.g.visible = seen; if (!seen) return; const u = P.u; u.uPos.value.set(at.x, at.y); u.uSize.value = at.size; u.uK.value = at.k; u.uDir.value = at.dir; u.uRoll.value = at.roll ?? 0; u.uWide.value = at.wide ?? 1;
      const now = POSE[s.pose.now], was = POSE[s.pose.was], x = clamp(s.pose.age / .2), k = 1 - (1 - x) ** 3, over = Math.sin(clamp(s.pose.age / .45) * Math.PI) * .06;
      setArm(P.f, was.f, now.f, k + over, s.hat * .22 + s.snap * .3); setArm(P.b, was.b, now.b, k + over, 0);
      u.uBend.value = (mix(was.bend, now.bend, k) + 5 * s.kick - 5 * s.snap + (at.lean ?? 0)) * D; P.head.rotation.z = (mix(was.tilt, now.tilt, k) - 7 * s.kick + 9 * s.snap + 10 * s.open) * D; P.g.scale.y = 1 - .018 * s.kick;
      P.jaw.rotation.z = -s.open * 42 * D; P.jaw.position.y = J.hinge[1] - J.neck[1] - .006 * s.open;
      const pout = s.shape === 'u' ? 1 : s.shape === 'b' ? .9 : s.shape === 'o' ? .7 : .25; for (const l of [P.lipU, P.lipL]) l.scale.set(.005 + .011 * pout, .0065 + .0025 * pout, 1);
    },
    draw() { const old = renderer.getRenderTarget(); renderer.setRenderTarget(target); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(root, cam); renderer.setRenderTarget(old); },
    root, cam, end() { target.dispose(); for (const k in geo) geo[k].dispose(); for (const p of three) for (const c of p.g.children) c.material?.dispose?.(); },
  };
}
