// What the toys of the rooms are made with: a place in the window turned into a point of the room, cut-outs of one picture's
// parts, paper drawn in code (a tag, a slip, a speech bubble), scraps of paper that fly, and the room's wall carried on to
// both sides. Everything a kit makes is drawn inside the room only, and leaves with kit.dispose().
import { CanvasTexture, CylinderGeometry, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, PlaneGeometry, Quaternion, SRGBColorSpace, Vector3 } from 'three';
import { clamp01, easeIO, smooth, span } from '../core/clock.js';
import { WALL } from '../scene/world.js';
import { art } from '../worlds/_default.js';

const RAD = Math.PI / 180, WIDE = 2400 / 1138;         // the window the rooms are laid out in

// The room's picture is as wide as its wall. In a wide window, or with the pointer far to one side, its torn edge and a bare
// strip of colour came into view: from here on the picture goes on to both sides as its own mirror image, as the house does it
export function wings(ctx, inst, more = 0.46) {
  const wall = inst.group.children.find((m) => m.renderOrder === -8 && m.geometry.parameters && m.geometry.parameters.thetaLength);
  if (!wall) return;
  const g = wall.geometry.parameters, flip = inst.cfg.backdrop.flip, top = g.height / (WALL.radius * g.thetaLength / 2) * (8 / 9);
  const pieces = [-1, 1].map((side) => {
    const wide = g.thetaLength * more, geo = new CylinderGeometry(g.radiusTop, g.radiusTop, g.height, 24, 1, true, side > 0 ? Math.PI - g.thetaLength / 2 - wide : Math.PI + g.thetaLength / 2, wide);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) { const t = side > 0 ? 1 - uv.getX(i) : uv.getX(i), s = side > 0 ? 1 - more * t : more * t; uv.setXY(i, flip ? 1 - s : s, uv.getY(i) * top); }
    const mesh = new Mesh(geo, ctx.mats.paper(null, { side: 1 }));
    mesh.position.copy(wall.position); mesh.rotation.copy(wall.rotation); mesh.renderOrder = -8; mesh.visible = false;
    inst.group.add(mesh);
    return mesh;
  });
  inst.ready.then(() => {
    const map = wall.material.uniforms.uMap.value;
    if (!map || !inst.group.parent) return;
    wall.material.uniforms.uTorn.value.x = 0;
    for (const m of pieces) { m.material.uniforms.uMap.value = map; m.visible = true; }
  });
}

// The room's first stop, where its toy is not yet to be seen: the camera there, for what greets you
export const front = (ctx, cfg, x) => () => (ctx.phone ? { ...ctx.rig.world(x, 'enter'), cy: 0.27 } : cfg.cams[0](ctx.rig, x));
// how much of the greeting shows at u screens into the room
export const greeting = (u) => smooth(span(u, 0.55, 0.75)) * (1 - smooth(span(u, 1.08, 1.32)));

export function createKit(ctx, cam, tower = null) {
  const made = [], textures = [], scraps = [];
  let gone = false;
  const sheet = (c) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; textures.push(t); return t; };
  const view = () => ({ pos: new Vector3(), f: new Vector3(), r: new Vector3(), u: new Vector3(), q: new Quaternion(), cx: 0.5, cy: 0.5, t: 0.2, a: 1, k: 1 });
  const pose = view(), laid = view();                     // the stop's camera in this window, and in the window it was laid out in
  let wide = 0, tall = 0;
  const up = new Vector3(0, 1, 0), dir = new Vector3(), basis = new Matrix4();

  function read(to, p, a) {
    to.pos.copy(p.pos); to.f.subVectors(p.look, p.pos).normalize(); to.r.crossVectors(to.f, up).normalize(); to.u.crossVectors(to.r, to.f);
    to.q.setFromRotationMatrix(basis.makeBasis(to.r, to.u, dir.copy(to.f).negate()));
    to.cx = p.cx; to.cy = p.cy; to.t = 2 * Math.tan((p.fov * RAD) / 2); to.a = a;
  }

  const kit = {
    pose,
    // read the stop's camera again when the window has changed. True when it has
    look() {
      if (window.innerWidth === wide && window.innerHeight === tall) return false;
      wide = window.innerWidth; tall = window.innerHeight;
      const stop = cam(), here = ctx.rig.pose(stop), there = ctx.rig.pose({ ...stop, fit: 0 });
      read(pose, here, window.innerWidth / window.innerHeight); read(laid, there, WIDE);
      pose.k = ctx.phone ? 1 : here.pos.distanceTo(here.look) / there.pos.distanceTo(there.look);       // a narrow window stands further back: so do its things
      return true;
    },
    // the point that stands at sx, sy of the window (0..1 from the top left) at this stop, `depth` in front of the camera
    at(sx, sy, depth, out = new Vector3()) {
      const far = depth * pose.k, h = far * pose.t;
      return out.copy(pose.pos).addScaledVector(pose.f, far).addScaledVector(pose.r, (sx - pose.cx) * h * pose.a).addScaledVector(pose.u, -(sy - pose.cy) * h);
    },
    // hang a piece on the room's curved wall where that place of a 2400 x 1138 window shows it, so it keeps to what is painted there
    // in every window. Returns how wide that whole window is out there
    wall(mesh, sx, sy, inset = 0.25) {
      const g = tower, p = laid, r = WALL.radius - inset, cz = g.z + WALL.radius - WALL.behind;
      dir.copy(p.f).addScaledVector(p.r, (sx - p.cx) * p.t * p.a).addScaledVector(p.u, -(sy - p.cy) * p.t);
      const ox = p.pos.x - g.x, oz = p.pos.z - cz, A = dir.x * dir.x + dir.z * dir.z, B = ox * dir.x + oz * dir.z, C = ox * ox + oz * oz - r * r;
      const d = (-B + Math.sqrt(Math.max(0, B * B - A * C))) / A;
      mesh.position.copy(p.pos).addScaledVector(dir, d); mesh.rotation.set(0, Math.atan2(g.x - mesh.position.x, cz - mesh.position.z), 0);
      return d * p.t * p.a;
    },
    // the point of the floor that shows there
    ground(sx, sy, out = new Vector3()) {
      dir.copy(pose.f).addScaledVector(pose.r, (sx - pose.cx) * pose.t * pose.a).addScaledVector(pose.u, -(sy - pose.cy) * pose.t);
      return out.copy(pose.pos).addScaledVector(dir, pose.pos.y / Math.max(0.02, -dir.y));
    },
    file: (name) => ctx.textures.load(art('house', name)),

    // A flat piece: map a texture (or null until it has loaded), crop the part of the picture it shows [x0, y0, x1, y1] from the top left
    piece(map, { order = 6, pivot = [0.5, 0.5], crop = null, grid = [1, 1], parent = ctx.scene, ...look } = {}) {
      const geo = new PlaneGeometry(1, 1, grid[0], grid[1]).translate(0.5 - pivot[0], pivot[1] - 0.5, 0);
      if (crop) { const uv = geo.attributes.uv, [x0, y0, x1, y1] = crop; for (let i = 0; i < uv.count; i++) uv.setXY(i, x0 + (x1 - x0) * uv.getX(i), 1 - y1 + (y1 - y0) * uv.getY(i)); }
      const mesh = new Mesh(geo, ctx.mats.paper(map, { side: 1, blended: true, ...look }));
      mesh.renderOrder = order; mesh.visible = false; mesh.frustumCulled = false;
      parent.add(mesh); made.push(mesh);
      return mesh;
    },
    // show a piece at an opacity, or not at all
    show(mesh, o) { mesh.visible = o > 0.01 && (!!mesh.material.uniforms.uMap.value || mesh.material.uniforms.uMode.value > 1.5); if (mesh.visible) mesh.material.uniforms.uOpacity.value = o; },
    // nothing of it shows: when the reader has gone on (a section that has been left is not drawn again, so it must clear up itself)
    hide() { for (const m of made) m.visible = false; for (const b of scraps) b.a = 9; },
    // paper drawn in code: draw(g, w, h) on a canvas of w by h pixels
    paper(w, h, draw) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      return sheet(c);
    },
    // a part of a picture as paper of its own: keep(r, g, b, x, y) says how much of a pixel stays, 0..1 (x, y from the top left, 0..1).
    // It goes over the picture a strip a frame, so no frame is late for it, and promises the finished paper
    cut(tex, keep) {
      const img = ctx.textures.picture(tex), w = img.width, h = img.height, strip = Math.ceil(80000 / w);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0);
      return new Promise((done) => {
        const from = (y0) => {
          if (gone) return;
          const d = g.getImageData(0, y0, w, Math.min(strip, h - y0)), p = d.data;
          for (let i = 0; i < p.length; i += 4) { const k = i / 4; p[i + 3] *= clamp01(keep(p[i] / 255, p[i + 1] / 255, p[i + 2] / 255, (k % w) / w, (y0 + Math.floor(k / w)) / h)); }
          g.putImageData(d, 0, y0);
          if (y0 + strip < h) ctx.ahead.picture(() => from(y0 + strip)); else done(sheet(c));
        };
        ctx.ahead.picture(() => from(0));
      });
    },
    // a strip of cut paper with one line of words on it. Its texture, and how wide it is for a height of 1
    slip(text, { ink = '#1B1713', ground = '#FBF5E6', face = '400', edge = null } = {}) {
      const px = 92, pad = 34, h = 150, font = `${face} ${px}px "Instrument Serif"`, m = document.createElement('canvas').getContext('2d');
      m.font = font;
      const w = Math.ceil(m.measureText(text).width) + 2 * pad + 20;
      return { ratio: w / h, map: kit.paper(w, h, (g) => {
        g.shadowColor = 'rgba(30,16,6,.42)'; g.shadowBlur = 9; g.shadowOffsetY = 5;
        g.fillStyle = ground; g.beginPath(); g.moveTo(10, 13); g.lineTo(w - 12, 9); g.lineTo(w - 9, h - 19); g.lineTo(12, h - 16); g.closePath(); g.fill();
        g.shadowColor = 'transparent';
        if (edge) { g.fillStyle = edge; g.fillRect(10, 12, 9, h - 29); }
        g.fillStyle = ink; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2 + (edge ? 4 : 0), h / 2 + 3);
      }) };
    },
    // the soft shadow a thing throws on the floor under it
    shade(tint = '#1B1006') { const m = kit.piece(ctx.textures.soft(true), { order: -6.4, mask: true, tint }); m.rotation.x = -Math.PI / 2; return m; },
    glow(tint, order = 5) { return kit.piece(ctx.textures.halo(), { order, tint, self: true }); },

    // scraps of paper: bits.burst(point, power) throws them, they flutter down and are gone
    bits(colours, n = 26, order = 9) {
      const list = Array.from({ length: n }, (_, k) => ({ mesh: kit.piece(null, { order, plain: true, tint: colours[k % colours.length] }), p: new Vector3(), v: new Vector3(), a: 9, spin: 0, size: 0.05 + 0.05 * ((k * 7) % 5) / 4 }));
      scraps.push(...list);
      let seed = 41; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
      return {
        burst(point, power = 1) { if (ctx.reduced) return; for (const b of list) { const a = rnd() * 6.283, s = (0.6 + 1.5 * rnd()) * power; b.p.copy(point); b.v.copy(pose.r).multiplyScalar(Math.cos(a) * s).addScaledVector(pose.u, 1.1 * power + Math.abs(Math.sin(a)) * s * 1.2).addScaledVector(pose.f, -0.6 * rnd()); b.a = -0.05 * rnd(); b.spin = (rnd() - 0.5) * 14; } },
        update(dt, near) {
          for (const b of list) {
            if (b.a > 1.5) { b.mesh.visible = false; continue; }
            b.a += dt; b.v.y -= 4.4 * dt; b.v.multiplyScalar(Math.exp(-1.5 * dt)); b.p.addScaledVector(b.v, dt);
            if (b.p.y < 0.04) { b.p.y = 0.04; b.v.set(0, 0, 0); }
            b.mesh.position.copy(b.p); b.mesh.quaternion.copy(ctx.camera.quaternion); b.mesh.rotateZ(b.spin * b.a); b.mesh.scale.set(b.size * 1.5, b.size * (0.25 + 0.75 * Math.abs(Math.cos(b.a * 9 + b.spin))), 1);
            kit.show(b.mesh, near * clamp01((1.5 - b.a) * 3) * (b.a > 0 ? 1 : 0));
          }
        },
      };
    },
    // A toy plays its beats by itself: the first soon after you arrive, so nobody misses it, then one more each time nothing has
    // been touched for a while. next(still) plays one and says false when there is none left. still: no movement, straight to its end
    script({ first = 1.1, gap = 4.6, next }) {
      let t = 0, was = false, mine = false, over = false;
      return {
        get age() { return t; },
        touched() { mine = true; },
        reset() { was = false; mine = false; over = false; t = 0; },
        tick(dt, on) {
          if (!on) return;
          if (!was) { was = true; t = 0; const n = ctx.reduced ? 99 : preset(ctx); if (n != null) { mine = true; for (let k = 0; k < n && next(true) !== false; k++); } }
          const before = t; t += dt;
          if (mine || over) return;
          const beat = (v) => (v < first ? 0 : 1 + Math.floor((v - first) / gap));
          if (beat(t) > beat(before) && next(false) === false) over = true;
        },
      };
    },
    dispose() { gone = true; for (const m of made) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } for (const t of textures) t.dispose(); },
  };
  kit.look();
  return kit;
}

// How many beats are played already when the page opens, for photographs and tests: ?toy=2
export const preset = (ctx) => { const v = ctx.query && ctx.query.get && ctx.query.get('toy'); return v == null || v === '' ? null : Number(v); };

// A phone's own way through a room: three views, a little lower in the window than the room's own, so the figure on the stack
// clears the title. The same times as core/walk.js: rest, move, rest
export const phoneWalk = (rig, views, from, to) => (u) => {
  const [a, b, c] = views;
  if (u < 0.95) rig.mix(from, a, easeIO(span(u, 0, 0.9)));
  else if (u < 1.6) rig.mix(a, b, smooth(span(u, 1.05, 1.5)));
  else if (u < 2.25) rig.mix(b, c, smooth(span(u, 1.7, 2.15)));
  else rig.mix(c, to, easeIO(span(u, 2.3, 3.1)));
};
