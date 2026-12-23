// Words printed on the things of the scene: the front of a glass floor, the wall of a room, a note pinned in it.
// Every word comes from the page's data (the same sentence stands in the HTML, for a screen reader and for search).
// faces(tower) names a stack's nine floors. onWall(inst, spec, draw) hangs a printed sheet on a room's picture, placed
// in percent of that picture: at [left, top, right, bottom].
import { CanvasTexture, Group, LinearFilter, LinearMipmapLinearFilter, Mesh, NoColorSpace, PlaneGeometry, SRGBColorSpace } from 'three';
import { FLOOR } from './stack.js';
import { WALL } from './world.js';

export const FACE = {
  display: '"League Gothic", "Arial Narrow", Impact, sans-serif',
  ui: 'Karla, "Segoe UI", system-ui, sans-serif',
  serif: '"Instrument Serif", Georgia, serif',
};
const INK = '#0C0D10', PAPER = '#F8F9FB';
const SLAB = { w: 1.86, px: 300 };

// Lines of `text` no wider than `w` in the font the context has now.
export function wrap(g, text, w) {
  const out = [];
  let line = '';
  for (const word of String(text).split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && g.measureText(next).width > w) { out.push(line); line = word; } else line = next;
  }
  if (line) out.push(line);
  return out;
}
// Set a block of type in a box: the largest size up to `size` at which it takes `lines` lines and `h` of height.
// Returns the y under it.
export function block(g, text, { x = 0, y = 0, w, h = Infinity, size, min = 8, lead = 1.15, lines = 99, weight = 400, face = 'ui', align = 'left', fill = INK, upper = false }) {
  const words = upper ? String(text).toUpperCase() : String(text);
  let px = size, set = [];
  for (;; px *= 0.94) {
    g.font = `${weight} ${px}px ${FACE[face]}`;
    set = wrap(g, words, w);
    const wide = Math.max(...set.map((l) => g.measureText(l).width));
    if ((set.length <= lines && wide <= w && set.length * px * lead <= h) || px <= min) break;
  }
  g.fillStyle = fill; g.textAlign = align; g.textBaseline = 'alphabetic';
  const at = align === 'center' ? x + w / 2 : align === 'right' ? x + w : x;
  set.forEach((l, n) => g.fillText(l, at, y + px * (face === 'display' ? 0.86 : 0.82) + n * px * lead));
  return y + set.length * px * lead;
}

export function createPrint(ctx) {
  const { mats } = ctx;
  const aniso = Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy());

  // A canvas as a texture. mask: ink coverage in white on black (it prints in the material's tint).
  function sheet(w, h, mask = false) {
    const c = document.createElement('canvas');
    c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h));
    const g = c.getContext('2d');
    const t = new CanvasTexture(c);
    t.colorSpace = mask ? NoColorSpace : SRGBColorSpace;
    t.anisotropy = aniso; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
    return { g, texture: t, w: c.width, h: c.height, done() { t.needsUpdate = true; } };
  }
  const pale = (hex) => { const n = parseInt(hex.slice(1), 16); return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150; };

  return {
    sheet, pale,

    // The names of a stack's floors, printed on their front faces. set(names) with nine strings; `show` 0 to 1 and
    // `only` (a floor's number, or -1) are read by update(), which the section calls every frame.
    faces(tower, { side = 0, ground = PAPER, tone = null, dx = 0 } = {}) {
      const geo = new PlaneGeometry(SLAB.w, FLOOR.h);
      const group = new Group();
      tower.group.add(group);
      const items = tower.floors.map((f) => {
        const s = sheet(SLAB.w * SLAB.px, FLOOR.h * SLAB.px, true);
        const mesh = new Mesh(geo, mats.paper(s.texture, { side, blended: true, mask: true, opacity: 0 }));
        mesh.renderOrder = 6; mesh.visible = false;
        group.add(mesh);
        return { f, s, mesh, text: null };
      });
      const set = {
        show: 0, only: -1,
        set(names) {
          items.forEach((it, i) => {
            const text = names[i] || '';
            if (it.text === text) return;
            it.text = text;
            const { g, w, h } = it.s;
            g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
            if (text) block(g, text, { x: 0, y: h * 0.16, w, size: h * 0.78, min: h * 0.4, lines: 1, lead: 1, face: 'display', align: 'center', fill: '#fff', upper: true });
            it.s.done();
          });
        },
        update() {
          tower.named = set.show;          // (a floor with its name on it drops its "not disclosed")
          items.forEach(({ f, mesh, text }, i) => {
            const bare = f.state === 'hollow' || f.state === 'dotted' || f.state === 'frost';
            const o = set.show * tower.show * (set.only < 0 || set.only === i ? 1 : 0.62);
            mesh.visible = !!text && o > 0.01;
            if (!mesh.visible) return;
            mesh.position.set(f.mesh.position.x + dx, f.mesh.position.y, FLOOR.w / 2 + 0.014);
            const u = mesh.material.uniforms;
            u.uTint.value.set(tone ? tone(i) : bare ? (pale(ground) ? INK : PAPER) : pale(tower.owner.glass) ? INK : PAPER);
            u.uOpacity.value = o; u.uSide.value = tower.side;
          });
        },
        dispose() { tower.group.remove(group); geo.dispose(); for (const it of items) { it.s.texture.dispose(); it.mesh.material.dispose(); } },
      };
      return set;
    },

    // A printed sheet flat on the curved wall of a room. spec: { at: [x0, y0, x1, y1] in percent of the picture, tilt in
    // degrees, px: canvas pixels a world unit }. draw(g, w, h, unit) paints it on a clear canvas.
    onWall(inst, spec, draw) {
      const cfg = inst.cfg, [x0, y0, x1, y1] = spec.at.map((v) => v / 100);
      if (!inst.prints) {
        inst.prints = new Group();
        inst.prints.position.set(0, 0, WALL.radius - WALL.behind);
        inst.prints.rotation.y = cfg.backdrop.turn || 0;
        inst.group.add(inst.prints);
        inst.printed = [];
      }
      const w = (x1 - x0) * WALL.radius * WALL.arc, h = (y1 - y0) * 1.125 * WALL.height;
      const px = spec.px || Math.min(110, 1800 / w);
      const s = sheet(w * px, h * px);
      s.g.clearRect(0, 0, s.w, s.h);
      draw(s.g, s.w, s.h, px);
      s.done();
      const mesh = new Mesh(new PlaneGeometry(w, h), mats.paper(s.texture, { side: 1, blended: true, depthTest: false }));
      const phi = ((x0 + x1) / 2 - 0.5) * WALL.arc * (cfg.backdrop.flip ? -1 : 1), r = WALL.radius - 0.08;
      mesh.position.set(r * Math.sin(phi), cfg.backdrop.y + (1 - (y0 + y1) / 2) * 1.125 * WALL.height, -r * Math.cos(phi));
      mesh.rotation.set(0, -phi, 0, 'YXZ');
      mesh.rotation.z = ((spec.tilt || 0) * Math.PI) / 180;
      mesh.renderOrder = -7.4;
      inst.prints.add(mesh);
      inst.printed.push({ mesh, texture: s.texture });
      return mesh;
    },

    // Take the printed sheets of a room off its wall again.
    strip(inst) {
      for (const p of inst.printed || []) { inst.prints.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.material.dispose(); p.texture.dispose(); }
      if (inst.printed) inst.printed = [];
    },
  };
}
