// Words that belong to the room. A note is a few lines of ink that stand at a real depth in the scene, so they slide with
// the camera like everything else, and that write themselves on when their stop is reached. A note is laid out in shares
// of the window as it looks from its own stop (x and y from the top left, sizes in window heights), then stays put in the
// world. Its words are read from the page's HTML, which keeps them for search, the text version and a screen reader:
//   <div data-stop><p data-ink="display">Voice</p><p data-ink="voice">It talks. It *rarely* thinks.</p></div>
// *Words between stars* print in the second ink. On a phone nothing is hung: the HTML itself shows.
import { CanvasTexture, Color, Group, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, NoColorSpace, PlaneGeometry, Quaternion, Vector3 } from 'three';
import { clamp01, easeOut, smooth } from '../core/clock.js';
import { $$ } from '../core/dom.js';

// The faces a row may ask for: font, size in window heights, line height, letter spacing (em), space under the row (em)
const FACES = {
  number: { font: '400 %px "League Gothic"', size: 0.36, lead: 0.82, gap: 0.06 },
  display: { font: '400 %px "League Gothic"', size: 0.13, lead: 0.92, gap: 0.12, track: 0.004 },
  label: { font: '400 %px "League Gothic"', size: 0.04, lead: 1.0, gap: 0.42, track: 0.05 },
  title: { font: '400 %px "Instrument Serif"', size: 0.07, lead: 1.0, gap: 0.3, track: -0.012 },
  voice: { font: 'italic 400 %px "Instrument Serif"', size: 0.0345, lead: 1.2, gap: 0.55 },
  roman: { font: '400 %px "Instrument Serif"', size: 0.031, lead: 1.22, gap: 0.55 },
  price: { font: '400 %px "Instrument Serif"', size: 0.036, lead: 1.24, gap: 0.02 },
  tag: { font: '400 %px "Instrument Serif"', size: 0.0285, lead: 1.2, gap: 0.3 },
  small: { font: '600 %px "Karla"', size: 0.0195, lead: 1.3, gap: 0.6, track: 0.01 },
};
const INK = new Color('#1B1713'), LIGHT = new Color('#FBE9C6');
const ACCENT = [new Color('#B4532A'), new Color('#F5B45A')];         // the second ink, by day and by lamplight
const WRITE = 0.62, STEP = 0.13, WIPE = 0.24;                        // seconds: a line is written, the next one starts, all of it leaves
const geo = new PlaneGeometry(1, 1);

export function createInk(ctx) {
  const notes = new Set();
  const probe = document.createElement('canvas').getContext('2d');
  const aniso = Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy());
  const font = (f, px) => f.font.replace('%px', `${px}px`);

  // Words of `text` as [word, second ink?], stars taken off
  const words = (text) => {
    let on = false;
    return text.trim().split(/\s+/).map((w) => {
      let start = on;
      if (w.startsWith('*')) { start = on = true; w = w.slice(1); }
      const m = w.match(/^(.*?)\*(.*)$/);
      if (m) { on = false; return [[m[1], start], [m[2], false]]; }
      return [[w, start]];
    });
  };
  const plain = (w) => w.map(([t]) => t).join('');
  function wrap(g, list, w) {
    const lines = [[]];
    for (const word of list) {
      const line = lines.at(-1), next = [...line, word].map(plain).join(' ');
      if (line.length && g.measureText(next).width > w) lines.push([word]); else line.push(word);
    }
    // no last line of one short word: it takes one down with it
    const a = lines.at(-2), z = lines.at(-1);
    if (a && a.length > 3 && z.length === 1 && plain(z[0]).length < 9) z.unshift(a.pop());
    return lines;
  }

  const ink = {
    faces: FACES, notes,
    // rows: [{ t, face, size?, w?, gap? }] or an element holding [data-ink] rows. spec: { x, y, w, depth, align, turn, plane }
    //   x, y      where its top left (or its right, or its middle, by align) stands in the window at its stop, 0 to 1
    //   w         the width of a line, in window widths
    //   depth     how far from the camera, in world units
    //   at        instead of x, y and depth: a function giving the point of the world the note's left middle stands at
    //   slip      a colour: every line stands on its own strip of cut paper, for words in front of something busy
    //   plane     'lens' (parallel to the camera at the stop), 'wall' (upright, facing the front of the room, turned by `turn`), 'face' (always turned to the camera, for words on a cut-out)
    // note.move(point): from then on the note stands at that point (its left middle, or by align its middle or right), for words that ride on something that moves
    note(source, spec = {}) {
      const s = Object.defineProperties({ x: 0.06, y: 0.3, w: 0.28, depth: 20, align: 'left', turn: 0, plane: 'lens', side: 0, order: 3, tone: null, accent: null }, Object.getOwnPropertyDescriptors(spec));
      const rows = Array.isArray(source) ? source : $$(s.only ? `[data-ink='${s.only}']` : s.skip ? `[data-ink]:not([data-ink='${s.skip}'])` : '[data-ink]', source).map((n) => ({ t: n.dataset.words || n.textContent, face: n.dataset.ink, size: Number(n.dataset.size) || 0 }));
      const group = new Group();
      group.visible = false;
      ctx.scene.add(group);
      const note = { group, spec: s, on: false, show: 1, k: 0, lines: [], h: 0, w: 0, pose: null };
      let made = '', age = 0, out = 1, stopRef = null;

      function clear() { for (const l of note.lines) { for (const m of [l.mesh, ...(l.slip || [])]) { group.remove(m); m.material.dispose(); } l.tex.dispose(); } note.lines = []; }
      // Draw every line at the size it has on this screen
      function draw() {
        const H = window.innerHeight, W = window.innerWidth, px = Math.min(2, ctx.renderer.getPixelRatio() * 1.35) * H;
        const key = `${W}x${H}x${window.devicePixelRatio}`;
        if (made === key) return;
        made = key;
        clear();
        // a narrow window (under 16 to 10) sets its words a little smaller, so a line keeps its length
        const fit = Math.min(1, 0.72 + 0.28 * ((W / H - 1) / 0.6));
        let y = 0, n = 0;
        for (const row of rows) {
          if (!row.t) continue;
          const f = FACES[row.face] || FACES.voice, size = (row.size || f.size) * fit, em = size * px;
          probe.font = font(f, em); if ('letterSpacing' in probe) probe.letterSpacing = `${(f.track || 0) * em}px`;
          const wide = (row.w || s.w) * (W / H) * px;
          for (const line of wrap(probe, words(row.t), wide)) {
            const text = line.map(plain).join(' '), pad = Math.ceil(em * 0.16), tw = Math.ceil(probe.measureText(text).width + (row.rule ? row.rule * px + em * 0.4 : 0)) + 2 * pad, th = Math.ceil(em * 1.36);
            const c = document.createElement('canvas'), k = Math.min(1, 4096 / tw);
            c.width = Math.ceil(tw * k); c.height = Math.ceil(th * k);
            const g = c.getContext('2d');
            g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
            g.scale(k, k); g.font = font(f, em); if ('letterSpacing' in g) g.letterSpacing = `${(f.track || 0) * em}px`; g.textBaseline = 'alphabetic';
            let x = pad;
            if (row.rule) { g.fillStyle = '#ff0'; g.globalAlpha = 0.75; g.fillRect(pad, em * 0.68, row.rule * px, Math.max(1.5, em * 0.045)); g.globalAlpha = 1; x += row.rule * px + em * 0.4; }
            line.forEach((w, i) => { w.forEach(([t, two]) => { g.fillStyle = two ? '#ff0' : '#fff'; g.fillText(t, x, em * 1.02); x += g.measureText(t).width; }); if (i < line.length - 1) x += g.measureText(' ').width; });
            const tex = new CanvasTexture(c);
            tex.colorSpace = NoColorSpace; tex.anisotropy = aniso; tex.generateMipmaps = true; tex.minFilter = LinearMipmapLinearFilter; tex.magFilter = LinearFilter;
            const mesh = new Mesh(geo, ctx.mats.paper(tex, { side: s.side, blended: true, mask: true, self: true, depthTest: s.depthTest !== false }));
            mesh.renderOrder = s.order; mesh.frustumCulled = false;
            mesh.material.uniforms.uWrite.value.set(0, n * 3.7);
            group.add(mesh);
            const w1 = tw / px, h1 = th / px;
            let slip = null;
            if (s.slip) {
              slip = [ctx.mats.paper(ctx.textures.soft(), { side: s.side, blended: true, mask: true, tint: '#1A0F08', opacity: 0 }), ctx.mats.paper(null, { side: s.side, blended: true, plain: true, tint: s.slip, opacity: 0 })].map((mat, q) => {
                const m = new Mesh(geo, mat); m.renderOrder = s.order - 0.02 + q * 0.01; m.frustumCulled = false; group.add(m); return m;
              });
            }
            note.lines.push({ mesh, tex, slip, rule: row.rule ? row.rule + (em * 0.2) / px : 0, n, x: (s.align === 'center' ? 0 : s.align === 'right' ? -w1 / 2 + pad / px : w1 / 2 - pad / px), y: y + h1 / 2 - 0.2 * size, w: w1, h: h1, tone: row.tone });
            y += size * f.lead; n++;
          }
          y += size * (row.gap ?? f.gap);
        }
        note.h = y;
      }
      // Stand it where its stop's camera sees it at x, y
      note.hang = (stop) => {
        stopRef = stop || stopRef;
        if (!stopRef) return note;
        draw();
        const p = ctx.rig.pose(typeof stopRef === 'function' ? stopRef() : stopRef), at = s.at && s.at();
        const f = new Vector3().subVectors(p.look, p.pos).normalize(), r = new Vector3().crossVectors(f, new Vector3(0, 1, 0)).normalize(), u = new Vector3().crossVectors(r, f);
        const top = s.valign === 'bottom' ? s.y - note.h : s.valign === 'middle' ? s.y - note.h / 2 : s.y, tall = 2 * Math.tan((p.fov * Math.PI) / 360);
        // a note whose last line would stand under the floor comes nearer, along the line of sight, until it clears it
        const fall = f.y - u.y * (top + note.h + 0.015 - p.cy) * tall, clear = fall < 0 && s.depthTest !== false ? (p.pos.y - 0.3) / -fall : Infinity;
        const depth = Math.min(s.depth, Math.max(3, clear)), far = at ? f.dot(new Vector3().subVectors(at, p.pos)) : depth;
        const H = tall * far, W = H * ctx.camera.aspect;
        group.position.copy(p.pos).addScaledVector(f, depth).addScaledVector(r, (s.x - p.cx) * W).addScaledVector(u, -(top - p.cy) * H);
        if (at) group.position.copy(at).addScaledVector(u, (note.h / 2) * H);
        if (s.plane === 'wall') group.quaternion.setFromAxisAngle(new Vector3(0, 1, 0), s.turn);
        else group.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(r, u, f.clone().negate())).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), s.turn));
        for (const l of note.lines) { l.mesh.position.set(l.x * H, -l.y * H, 0); l.mesh.scale.set(l.w * H, l.h * H, 1); }
        note.pose = p; note.H = H; note.W = W;
        return note;
      };
      const up = new Vector3();
      note.move = (point) => { if (!note.H) note.hang(); up.set(0, 1, 0).applyQuaternion(group.quaternion); group.position.copy(point).addScaledVector(up, (note.h / 2) * note.H); };
      note.set = (list) => { rows.splice(0, rows.length, ...list); made = ''; if (stopRef) note.hang(); };
      note.update = (dt) => {
        // written line by line while it is on. Turned off, it is wiped at once and starts afresh the next time
        if (note.on) { if (out < 1 && age > 0 && out < 0.05) age = 0; out = Math.min(1, out + dt / WIPE); age += dt; } else { out = Math.max(0, out - dt / WIPE); if (!out) age = 0; }
        if (ctx.reduced) { out = note.on ? 1 : 0; age = note.on ? 99 : 0; }
        const o = out * note.show * (s.side > 0 ? 1 : 1);
        group.visible = o > 0.01 && age > 0;
        note.k = group.visible ? clamp01(age / (WRITE + STEP * note.lines.length)) * out : 0;
        if (!group.visible) return;
        if (s.plane === 'face') group.quaternion.copy(ctx.camera.quaternion);
        const night = s.night ?? smooth((ctx.studio.nightNow - 0.46) / 0.12);      // it turns light in one go: ink half way between would not read on dusk
        for (const l of note.lines) {
          const m = l.mesh.material.uniforms;
          m.uWrite.value.x = easeOut((age - l.n * STEP) / WRITE);
          m.uOpacity.value = o * (l.fade ?? 1);
          if (l.slip) {
            // the strip slides out from its left end, just ahead of the words
            const k = easeOut(clamp01((age - l.n * STEP) / (WRITE * 0.7))), H = note.H, x0 = l.x - l.w / 2 + l.rule, w = Math.max(0.001, (l.w - l.rule) * k), h = l.h * 0.86;
            l.slip[1].position.set((x0 + w / 2) * H, -(l.y - l.h * 0.02) * H, -0.004); l.slip[1].scale.set(w * H, h * H, 1); l.slip[1].material.uniforms.uOpacity.value = 0.96 * o;
            l.slip[0].position.set((x0 + w / 2 + 0.002) * H, -(l.y + h * 0.16) * H, -0.012); l.slip[0].scale.set((w * 1.1 + 0.012) * H, h * 1.7 * H, 1); l.slip[0].material.uniforms.uOpacity.value = 0.3 * o * k;
          }
          const day = l.tone || s.tone, a = s.accent;
          m.uTint.value.set(day ? day[0] : INK).lerp(tmp.set(day ? day[1] ?? day[0] : LIGHT), night);
          m.uTint2.value.set(a ? a[0] : ACCENT[0]).lerp(tmp.set(a ? a[1] ?? a[0] : ACCENT[1]), night);
        }
      };
      note.drop = () => { clear(); ctx.scene.remove(group); notes.delete(note); };
      notes.add(note);
      return note;
    },
    // A section's stops, each with the note its HTML holds. where(k): that note's spec, or null for one the section hangs itself
    stops(el, where) { return ctx.phone ? [] : $$('[data-stop]', el).map((n, k) => { const s = where(k, n); return s ? ink.note(n, s).hang(s.stop) : null; }); },
    // (drawn again once the window's edge has come to rest, not at every step of the way)
    resize() { stale = performance.now(); },
    update(dt) { if (stale && performance.now() - stale > 120) { stale = 0; for (const n of notes) n.hang(); } for (const n of notes) n.update(dt); },
  };
  const tmp = new Color();
  let stale = 0;
  return ink;
}
