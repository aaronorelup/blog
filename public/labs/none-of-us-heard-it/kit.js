// What a scene may ask the page for. One kit per scene and per life; free() takes everything apart again.
// For the scene:  kit.three kit.canvas kit.texture kit.picture kit.sheet kit.film kit.model kit.font kit.notes kit.before kit.random kit.warm kit.json kit.url  (SCENE.md explains them)
// For the page:   kit.tend([seconds])  every picture: the song second now, and seconds that will be shown within the next 12 s (a jump of the set). Loads and drops media/ by media.json
//                 kit.ready(second)    is everything there that this second needs? If not, show the still
//                 kit.setBefore(what)  the last picture of the scene before, as a canvas or image. Once, right before the first draw of the change. Without a change: the still of the song before it in the set
//                 kit.resize() after size was changed, kit.canvases to copy the scene's picture from, kit.free() at the end, kit.trouble = what could not be loaded
import { readNotes } from './notes.js';
export const LEAD = 12, KEEP = 3;                                                   // seconds a file is loaded before it is needed, and kept after
const fetchBlob = async (url, signal) => { const r = await fetch(url, { signal }); if (!r.ok) throw new Error(`${r.status} ${url}`); return r.blob(); };
const FILL = 'position:absolute;inset:0;width:100%;height:100%';

export function makeKit({ root, base, media, signal, size, list = {}, at = 0, song = {} }) {
  const undo = [], things = [], doc = root.ownerDocument;
  let THREE = null, old = null, gltf = null, dead = false;
  const files = media ? new URL(media, doc.baseURI).href : base, url = (file) => new URL(file, file.startsWith('media/') ? files : base).href, inMedia = (file) => url('media/' + file);      // on the page everything under media/ lies somewhere else than the code
  const blank = () => { const c = doc.createElement('canvas'); c.width = c.height = 1; return c; };
  const need3 = () => { if (!THREE) throw new Error('call await kit.three() first'); return THREE; };
  const near = (x, s) => s >= x.from - LEAD && s <= x.to + KEEP;

  // ---- files out of media/: loaded shortly before the second they are needed, dropped after ----
  function thing(file, load, take, drop) {
    const w = list[file]; if (!w) throw new Error(`${file} is not in media.json`);
    const x = { file, from: w[0], to: w[1], state: 'off', turn: 0, load, take, drop }; things.push(x); undo.push(() => off(x)); return x;
  }
  function on(x) {
    if (x.state === 'coming' || x.state === 'on') return x.coming;
    const turn = ++x.turn; x.state = 'coming';
    x.coming = x.load().then((r) => { if (x.turn !== turn || dead) { r?.close?.(); return; } x.take(r); x.state = 'on'; });
    x.coming.catch((e) => { if (x.turn === turn && !signal.aborted) { x.state = 'bad'; x.again = performance.now() + 5000; kit.trouble.push(`${x.file}: ${e?.message ?? e}`); } });
    return x.coming;
  }
  function off(x) { x.turn++; if (x.state === 'on') x.drop(); x.state = 'off'; }
  let seconds = [at];
  const first = async (x) => { if (seconds.some((s) => near(x, s))) await on(x); };
  const bitmap = async (file, options) => createImageBitmap(await fetchBlob(inMedia(file), signal), options);

  const kit = {
    url, canvases: [], renderers: [], films: [], trouble: [],
    async json(file) { const r = await fetch(url(file), { signal }); if (!r.ok) throw new Error(`${r.status} ${file}`); return r.json(); },
    notes: async () => readNotes(await kit.json('notes.json')),
    random(seed = 1) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },

    canvas(kind = '2d', options) {
      const c = doc.createElement('canvas'); c.style.cssText = FILL; c.width = size.px; c.height = size.py; root.append(c); kit.canvases.push(c);
      undo.push(() => { if (kind !== '2d') c.getContext(kind)?.getExtension('WEBGL_lose_context')?.loseContext(); c.width = c.height = 0; c.remove(); });
      return c.getContext(kind, options);
    },
    async three(options = {}) {
      THREE ??= await import('three'); if (signal.aborted) throw signal.reason;
      const canvas = doc.createElement('canvas'); canvas.style.cssText = FILL;
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'low-power', ...options });
      renderer.setPixelRatio(1); renderer.setSize(size.px, size.py, false); root.append(canvas); kit.canvases.push(canvas); kit.renderers.push(renderer);
      undo.push(() => { renderer.dispose(); renderer.forceContextLoss(); canvas.width = canvas.height = 0; canvas.remove(); });
      return { THREE, renderer };
    },

    // a picture for a 2D canvas: ctx.drawImage(p.image, ...). Until it is there p.image is one empty pixel and p.here is false
    async picture(file) {
      const p = { image: blank(), w: 1, h: 1, here: false }, none = p.image;
      await first(thing(file, () => bitmap(file), (b) => Object.assign(p, { image: b, w: b.width, h: b.height, here: true }), () => { p.image.close?.(); Object.assign(p, { image: none, w: 1, h: 1, here: false }); }));
      return p;
    },
    // a picture for three.js: the same Texture object for the whole life of the scene, empty until the file is there
    async texture(file) {
      const T = need3(), t = new T.Texture(blank()), none = t.image; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; t.userData = { w: 1, h: 1, here: false };
      const put = (image, here) => { t.dispose(); t.image = image; t.needsUpdate = true; t.userData = { w: image.width, h: image.height, here }; };
      undo.push(() => t.dispose());
      await first(thing(file, () => bitmap(file, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), (b) => { put(b, true); for (const r of kit.renderers) r.initTexture(t); }, () => { t.image.close?.(); put(none, false); }));
      return t;
    },
    // many cut-out things on one picture, made by "scene.py sheet"
    async sheet(name) {
      const J = await kit.json(`media/${name}.json`), p = THREE ? null : await kit.picture(name + '.webp'), map = THREE ? await kit.texture(name + '.webp') : null, [W, H] = J.size;
      const at = (n) => { const q = J.pieces[n]; if (!q) throw new Error(`${n} is not on the sheet ${name}`); return { x: q[0], y: q[1], w: q[2], h: q[3], tall: q[3] / J.tall, wide: q[2] / J.tall }; };
      let plain = null;
      const sheet = {
        names: Object.keys(J.pieces), at, texture: map,
        // 2D: the thing stands with the middle of its foot on x, y; a thing of full height is `tall` high
        draw(ctx, n, x, y, tall) { const q = at(n); if (p.here) ctx.drawImage(p.image, q.x, q.y, q.w, q.h, x - q.wide * tall / 2, y - q.tall * tall, q.wide * tall, q.tall * tall); },
        // 3D: an upright plane, its origin in the middle of the foot; show() puts another thing of the sheet on it
        plane(n, tall = 1, material) {
          const T = need3(), g = new T.BufferGeometry(); g.setIndex([0, 1, 2, 2, 1, 3]);
          for (const [k, c] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(4 * c), c));
          for (let i = 0; i < 4; i++) g.attributes.normal.setZ(i, 1);
          const m = new T.Mesh(g, material ?? (plain ??= new T.MeshBasicMaterial({ map, transparent: true, alphaTest: .02, side: T.DoubleSide }))); m.userData.tall = tall; sheet.show(m, n); undo.push(() => g.dispose()); return m;
        },
        show(m, n) {
          if (m.userData.shows === n) return; m.userData.shows = n; const q = at(n), h = m.userData.tall, a = m.geometry.attributes;
          for (let i = 0; i < 4; i++) { const u = i & 1 ? 1 : 0, v = i > 1 ? 0 : 1; a.position.setXYZ(i, (u - .5) * q.wide * h, v * q.tall * h, 0); a.uv.setXY(i, (q.x + u * q.w) / W, 1 - (q.y + (1 - v) * q.h) / H); }
          m.geometry.setIndex([0, 2, 1, 1, 2, 3]); a.position.needsUpdate = a.uv.needsUpdate = true; m.geometry.computeBoundingSphere();
        },
      };
      return sheet;
    },
    // a silent film that follows the song: film.follow(second of the film, f.playing, f.rate) in every draw. film.el for 2D, film.texture for three.js
    async film(file, { loop = true } = {}) {
      const v = doc.createElement('video'); let src = null, tex = null; Object.assign(v, { muted: true, playsInline: true, loop, preload: 'auto' });
      const film = { el: v, here: false, stats: { seeks: 0, off: [] }, fresh() { if (tex) tex.needsUpdate = true; },
        get texture() { if (!tex) { const T = need3(); tex = new T.VideoTexture(v); tex.colorSpace = T.SRGBColorSpace; undo.push(() => tex.dispose()); } return tex; },
        follow(t, playing, rate = 1) {
          if (!film.here) return; const d = v.duration, want = loop ? ((t % d) + d) % d : Math.max(0, Math.min(d - .05, t)); let off = want - v.currentTime; if (loop) off = ((off + d * 1.5) % d) - d / 2;
          if (film.stats.off.length < 5000) film.stats.off.push(off);
          if (Math.abs(off) > (playing ? .2 : .02) && !v.seeking) { film.stats.seeks++; v.currentTime = want; }
          if (playing && (loop || t < d)) { const r = Math.max(.1, rate * (1 + Math.max(-.1, Math.min(.1, off)))); if (Math.abs(v.playbackRate - r) > .02) v.playbackRate = r; if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause();
        } };
      const leave = () => { film.here = false; v.pause(); v.removeAttribute('src'); v.load(); if (src) URL.revokeObjectURL(src); src = null; };
      v.addEventListener('seeked', () => film.fresh());                                 // three.js waits for the next new frame of a film; a film that stands still has none
      kit.films.push(film); undo.push(() => { leave(); v.remove(); });
      await first(thing(file, async () => { const b = await fetchBlob(inMedia(file), signal); src = URL.createObjectURL(b); v.src = src; await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error('the film cannot be played')); }); }, () => { film.here = true; if (tex) tex.needsUpdate = true; }, leave));
      return film;
    },
    // a 3D model (.glb): model.scene is an empty group until the file is there
    async model(file) {
      const T = need3(), m = { scene: new T.Group(), animations: [], here: false }; gltf ??= new (await import('three/addons/loaders/GLTFLoader.js')).GLTFLoader();
      const strip = (o) => o.traverse((x) => { x.geometry?.dispose(); for (const q of [x.material].flat()) if (q) { for (const y of Object.values(q)) if (y?.isTexture) { y.dispose(); y.image?.close?.(); } q.dispose(); } });
      await first(thing(file, async () => {
        const b = await (await fetchBlob(inMedia(file), signal)).arrayBuffer();       // a packed model (EXT_meshopt_compression) brings its unpacker along; no other model loads it
        if (new TextDecoder().decode(new Uint8Array(b, 20, new DataView(b).getUint32(12, true))).includes('EXT_meshopt_compression')) gltf.setMeshoptDecoder((await import('three/addons/libs/meshopt_decoder.module.js')).MeshoptDecoder);
        return gltf.parseAsync(b, '');
      }, (g) => { m.scene.add(g.scene); m.animations = g.animations; m.here = true; }, () => { strip(m.scene); m.scene.clear(); m.here = false; }));
      return m;
    },
    async font(name, file, more) { const f = new (doc.defaultView.FontFace)(name, `url(${inMedia(file)})`, more); await f.load(); if (signal.aborted) return; doc.fonts.add(f); undo.push(() => doc.fonts.delete(f)); },

    // the last picture of the scene before: one still picture on a canvas, there from the first moment on (a neutral one until the page hands over the real one)
    before() {
      if (!old) {
        const c = doc.createElement('canvas'); c.width = 1200; c.height = Math.round(1200 * size.h / size.w); neutral(c); let tex = null;
        old = { image: c, w: c.width, h: c.height, real: false, get texture() { if (!tex) { const T = need3(); tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; undo.push(() => tex.dispose()); } return tex; }, fresh() { if (tex) tex.needsUpdate = true; } };
        if (kit.handed) kit.setBefore(kit.handed);
      }
      return old;
    },
    setBefore(what) { kit.handed = what; if (!old) return; const w = what.width || what.naturalWidth, h = what.height || what.naturalHeight; if (!w) return; const k = Math.max(old.w / w, old.h / h), g = old.image.getContext('2d'); g.drawImage(what, (old.w - w * k) / 2, (old.h - h * k) / 2, w * k, h * k); old.real = true; old.fresh(); },

    // Everything a three.js scene needs on the graphics chip, one thing per frame, so that the scene that plays never stops. target: the render target you draw into, if you use one
    async warm(renderer, scene, camera, target = null) {
      const was = renderer.getRenderTarget(); renderer.setRenderTarget(target); await renderer.compileAsync(scene, camera);
      const parts = [], mask = camera.layers.mask, kept = [];
      scene.traverse((o) => { kept.push([o, o.layers.mask, o.frustumCulled]); if (o.isMesh || o.isPoints || o.isLine || o.isSprite) { parts.push(o); o.frustumCulled = false; } else o.layers.enable(31); });
      camera.layers.set(31);
      for (const o of parts) { if (signal.aborted) return; const m = o.layers.mask; o.layers.enable(31); renderer.setRenderTarget(target); renderer.render(scene, camera); o.layers.mask = m; await kit.breathe(); }
      camera.layers.mask = mask; for (const [o, m, f] of kept) { o.layers.mask = m; o.frustumCulled = f; } renderer.setRenderTarget(was);
    },
    breathe: () => new Promise((ok) => top.requestAnimationFrame(() => setTimeout(ok))),      // let the scene that plays draw a frame

    // ---- the page's side ----
    tend(soon) { seconds = soon; const t = performance.now(); for (const x of things) { const want = soon.some((s) => near(x, s)); if (want && (x.state === 'off' || (x.state === 'bad' && t > x.again))) on(x); else if (!want && x.state !== 'off') off(x); } },
    ready: (s) => things.every((x) => s < x.from || s > x.to || x.state === 'on' || x.state === 'bad'),
    resize() { for (const c of kit.canvases) if (!kit.renderers.some((r) => r.domElement === c)) { c.width = size.px; c.height = size.py; } for (const r of kit.renderers) r.setSize(size.px, size.py, false); },
    free() { dead = true; for (const f of undo.reverse()) try { f(); } catch (e) { console.warn('free', e); } undo.length = 0; },
  };
  return kit;
}

// A picture that belongs to nobody: greys and plain shapes, so that you see how it is moved, cut or bent.
export function neutral(c) {
  const g = c.getContext('2d'), w = c.width, h = c.height, s = g.createLinearGradient(0, 0, w, h); s.addColorStop(0, '#8b8f94'); s.addColorStop(1, '#4c5055'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  g.fillStyle = '#b9bdc2'; g.beginPath(); g.arc(w * .28, h * .4, h * .2, 0, 7); g.fill(); g.fillStyle = '#6d7277'; g.fillRect(w * .52, h * .3, w * .3, h * .42); g.fillStyle = '#2f3236'; g.fillRect(0, h * .82, w, h * .18); return c;
}
