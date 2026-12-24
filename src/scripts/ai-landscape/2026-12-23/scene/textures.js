// Every texture the scene draws: the world pictures, the mark plates, type printed to a canvas.
// A mark is the official file drawn once, unaltered, on a plain white or ink plate with its clear space
// (SPEC 3.3 rule 7, 4.8). With no official file the plate carries the name in the house type: never an imitation.
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, NoColorSpace, PlaneGeometry, SRGBColorSpace, Texture } from 'three';

const DISPLAY = '"League Gothic", "Arial Narrow", Impact, sans-serif';

// A shape with soft edges on a canvas. Safari has no ctx.filter, so the shape itself is drawn far off the sheet and only its
// shadow falls on it (the sheet must not be scaled). px: how far the edge spreads
export const blurred = (g, px, colour, draw) => { g.save(); g.shadowColor = colour; g.shadowBlur = px * 2; g.shadowOffsetX = 5000; g.fillStyle = g.strokeStyle = colour; g.translate(-5000, 0); draw(g); g.restore(); };

export function createTextures(ctx) {
  const cache = new Map();
  const aniso = Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy());
  const finish = (t, colour = true) => {
    t.colorSpace = colour ? SRGBColorSpace : NoColorSpace;
    t.anisotropy = aniso; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
    t.needsUpdate = true;
    return t;
  };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  // A picture file, unpacked away from the page's own thread where the browser can (Chromium): the frame that first shows
  // it then only hands it over. Such a picture is stored upside down, as the chip wants it: picture(t) stands it up again
  const unpack = 'userAgentData' in navigator && typeof createImageBitmap === 'function';
  const file = async (url) => {
    if (unpack) {
      try {
        const blob = await (await fetch(url)).blob(), t = new Texture(await createImageBitmap(blob, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }));
        t.flipY = false; t.userData.flipped = true;
        return t;
      } catch { /* the plain way, below */ }
    }
    const img = await image(url);
    await img.decode().catch(() => {});
    return new Texture(img);
  };
  const image = (url) => new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = url; });

  const tx = {
    // A picture file as a texture. Cached by URL: release(url) frees it when its world unmounts.
    load(url) {
      if (!url) return Promise.resolve(null);
      if (!cache.has(url)) cache.set(url, file(url).catch(() => new Promise((again) => { setTimeout(again, 1200); }).then(() => file(url))).then((t) => new Promise((resolve) => ctx.ahead.picture(() => { ctx.renderer.initTexture(finish(t)); resolve(t); })), () => null));
      return cache.get(url);
    },
    // The picture of a loaded texture, the right way up, to draw on a canvas
    picture(t) {
      if (!t || !t.userData.flipped) return t && t.image;
      const { width, height } = t.image, [c, g] = canvas(width, height);
      g.translate(0, height); g.scale(1, -1); g.drawImage(t.image, 0, 0);
      return c;
    },
    release(url) {
      const hit = cache.get(url);
      if (!hit) return;
      cache.delete(url);
      hit.then((t) => t && t.dispose());
    },

    // The lid plate: `url` (the official SVG or PNG) centred on a rounded plate, clear space = clear x its height.
    async markPlate({ url, name, plate = 'white', clear = 0.5 }) {
      const S = 512;
      const ink = plate === 'ink';
      const blank = () => {
        const [c, g] = canvas(S, S);
        g.fillStyle = ink ? '#0C0D10' : '#FFFFFF';
        g.beginPath(); g.roundRect(3, 3, S - 6, S - 6, S * 0.112); g.fill();
        g.strokeStyle = ink ? '#33363D' : '#C9CDD5'; g.lineWidth = 3; g.stroke();
        return [c, g];
      };
      let img = null;
      let iw = 0;
      let ih = 0;
      let made = null;
      if (url) {
        try {
          // an SVG with only a viewBox has no size of its own, and some browsers then draw nothing: give the
          // drawing (never the file) the size its viewBox states
          if (/\.svg(\?|$)/.test(url)) {
            // (the Grok file holds an empty blur box, and a canvas that draws one may not be a texture: the drawing leaves it out)
            const raw = await (await fetch(url)).text(), text = raw.replace(/<foreignObject[\s\S]*?<\/foreignObject>/g, '');
            const root = text.slice(0, text.indexOf('>') + 1);
            const box = (root.match(/viewBox="([^"]+)"/) || [])[1];
            if (!/\swidth="/.test(root) && box) {
              const [, , bw, bh] = box.split(/[\s,]+/).map(Number);
              made = URL.createObjectURL(new Blob([text.replace('<svg', `<svg width="${bw * 32}" height="${bh * 32}"`)], { type: 'image/svg+xml' }));
            } else if (text !== raw) made = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
          }
          img = await image(made || url);
          iw = img.naturalWidth; ih = img.naturalHeight;
        } catch { img = null; }
      }
      // the plate is drawn only now, in one go with its mark: a canvas left waiting across the load above can
      // come back without what was drawn on it first (seen in Chromium: the mark alone, on no plate)
      const [c, g] = blank();
      if (img && iw && ih) {
        const pad = clear === 'own' ? 0 : clear;                  // 'own': the file carries its own clear space
        const h = Math.min((S * 0.94) / (1 + 2 * pad), ((S * 0.94) * ih) / (iw + 2 * pad * ih));
        const w = (h * iw) / ih;
        g.drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
      }
      if (made) URL.revokeObjectURL(made);
      if (!img || !iw || !ih) {
        g.fillStyle = ink ? '#F8F9FB' : '#0C0D10';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        const text = String(name || '').toUpperCase();
        let px = 150;
        g.font = `400 ${px}px ${DISPLAY}`;
        px = Math.min(px, (px * S * 0.62) / Math.max(1, g.measureText(text).width));
        g.font = `400 ${px}px ${DISPLAY}`;
        g.fillText(text, S / 2, S / 2 + px * 0.04);
      }
      return finish(new CanvasTexture(c));
    },

    // A portrait in its frame, drawn in code: wood, a paper mat, and the name lettered on the mat. One treatment for all five.
    async framed(url, name = '', wood = '#8A5A33') {
      let img = null;
      try { img = await image(url); } catch { return null; }
      await document.fonts.load('italic 400 40px "Instrument Serif"').catch(() => {});
      const [c, g] = canvas(740, 1010);
      g.fillStyle = wood; g.fillRect(0, 0, 740, 1010);
      g.fillStyle = 'rgba(255,240,210,.28)'; g.fillRect(0, 0, 740, 7); g.fillRect(0, 0, 7, 1010);
      g.fillStyle = 'rgba(20,8,0,.35)'; g.fillRect(0, 1003, 740, 7); g.fillRect(733, 0, 7, 1010); g.fillRect(24, 24, 692, 5); g.fillRect(24, 24, 5, 962);
      g.fillStyle = '#FBF6EA'; g.fillRect(29, 29, 682, 952);
      g.fillStyle = 'rgba(40,24,8,.22)'; g.fillRect(66, 66, 608, 810);
      g.drawImage(img, 70, 70, 600, 800);
      g.fillStyle = '#2A2018'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'italic 400 56px "Instrument Serif"';
      g.fillText(name, 370, 928);
      return finish(new CanvasTexture(c));
    },

    // A word in the display face as an ink mask, cropped tight. Returns { texture, aspect }.
    title(text, px = 420) {
      const [m, mg] = canvas(8, 8);
      mg.font = `400 ${px}px ${DISPLAY}`;
      const box = mg.measureText(text);
      const w = Math.ceil(box.actualBoundingBoxLeft + box.actualBoundingBoxRight) + 8;
      const h = Math.ceil(box.actualBoundingBoxAscent + box.actualBoundingBoxDescent) + 8;
      const scale = Math.min(1, 4096 / w);
      const [c, g] = canvas(Math.ceil(w * scale), Math.ceil(h * scale));
      g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
      g.scale(scale, scale);
      g.font = `400 ${px}px ${DISPLAY}`; g.fillStyle = '#fff';
      g.fillText(text, box.actualBoundingBoxLeft + 4, box.actualBoundingBoxAscent + 4);
      m.width = 1;
      return { texture: finish(new CanvasTexture(c), false), aspect: c.width / c.height };
    },

    // A square canvas to draw on, as a colour texture: { g, texture }. Set texture.needsUpdate after drawing.
    sheet(size = 256) {
      const [c, g] = canvas(size, size);
      return { g, texture: finish(new CanvasTexture(c)) };
    },

    // A paper label with one short line of type on it, `h` tall, so it reads in a pale room and in a dark one.
    label(text, h = 0.2) {
      const key = `label:${text}`, px = 72, tall = 100;
      if (!cache.has(key)) {
        const font = `600 ${px}px Karla, "Segoe UI", system-ui, sans-serif`;
        const [c, g] = canvas(16, tall);
        g.font = font;
        c.width = Math.ceil(g.measureText(text).width + px);
        g.fillStyle = '#F8F9FB'; g.fillRect(0, 0, c.width, tall);
        g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = '#33363D'; g.fillText(text, c.width / 2, tall * 0.53);
        cache.set(key, finish(new CanvasTexture(c)));
      }
      const map = cache.get(key);
      const mesh = new Mesh(new PlaneGeometry((h * map.image.width) / tall, h), ctx.mats.paper(map, { side: 0, blended: true, self: true }));
      mesh.renderOrder = 6;
      return mesh;
    },

    // A lamp as the page draws it in HTML: a paper disc with an ink ring. yes a filled disc, partial its left half,
    // no a short dash, unknown a dotted ring. One ink for every company (colour is never a state).
    lamp(value) {
      const key = `lamp:${value}`;
      if (cache.has(key)) return cache.get(key);
      const [c, g] = canvas(96, 96);
      g.fillStyle = '#F8F9FB'; g.beginPath(); g.arc(48, 48, 44, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#0C0D10'; g.fillStyle = '#0C0D10'; g.lineWidth = 7;
      if (value === 'unknown') g.setLineDash([5, 9]);
      g.beginPath(); g.arc(48, 48, 39, 0, Math.PI * 2); g.stroke();
      g.setLineDash([]);
      if (value === 'yes') { g.beginPath(); g.arc(48, 48, 39, 0, Math.PI * 2); g.fill(); }
      if (value === 'partial') { g.beginPath(); g.arc(48, 48, 39, Math.PI / 2, Math.PI * 1.5); g.fill(); }
      if (value === 'no') g.fillRect(30, 44, 36, 8);
      const t = finish(new CanvasTexture(c));
      cache.set(key, t);
      return t;
    },

    // A soft-edged block as an ink mask: a flat's shadow on the wall behind it, a contact shadow under a cut-out.
    soft(round = false) {
      const key = `soft:${round}`;
      if (cache.has(key)) return cache.get(key);
      const [c, g] = canvas(128, 128);
      g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128);
      blurred(g, 13, '#fff', () => { if (round) { g.beginPath(); g.ellipse(64, 64, 38, 38, 0, 0, Math.PI * 2); g.fill(); } else g.fillRect(22, 22, 84, 84); });
      const t = finish(new CanvasTexture(c), false);
      cache.set(key, t);
      return t;
    },

    // A message bar with no words: a white pill with an ink outline and a round ink send button, arrow up.
    bar() {
      if (cache.has('bar')) return cache.get('bar');
      const W = 1680, H = 300, r = 142;
      const [c, g] = canvas(W, H);
      g.fillStyle = '#FFFFFF'; g.strokeStyle = '#0C0D10'; g.lineWidth = 8;
      g.beginPath(); g.arc(W - 8 - r, H / 2, r, -Math.PI / 2, Math.PI / 2); g.arc(8 + r, H / 2, r, Math.PI / 2, Math.PI * 1.5); g.closePath(); g.fill(); g.stroke();
      g.lineCap = 'round'; g.lineJoin = 'round';
      // a plus at the left, where a file is added, and a caret where the words would go
      g.lineWidth = 14; g.beginPath(); g.moveTo(150, H / 2 - 42); g.lineTo(150, H / 2 + 42); g.moveTo(108, H / 2); g.lineTo(192, H / 2); g.stroke();
      g.strokeStyle = '#8C929C'; g.lineWidth = 8; g.beginPath(); g.moveTo(282, H / 2 - 50); g.lineTo(282, H / 2 + 50); g.stroke();
      // a microphone, then the round ink button with its arrow
      const mx = W - 392;
      g.strokeStyle = '#0C0D10'; g.lineWidth = 12;
      g.beginPath(); g.roundRect(mx - 24, H / 2 - 70, 48, 88, 24); g.stroke();
      g.beginPath(); g.arc(mx, H / 2 - 6, 52, 0.12 * Math.PI, 0.88 * Math.PI); g.moveTo(mx, H / 2 + 46); g.lineTo(mx, H / 2 + 76); g.stroke();
      g.fillStyle = '#0C0D10'; g.beginPath(); g.arc(W - 150, H / 2, 104, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#FFFFFF'; g.lineWidth = 20;
      g.beginPath(); g.moveTo(W - 150, H / 2 + 50); g.lineTo(W - 150, H / 2 - 48); g.moveTo(W - 194, H / 2 - 4); g.lineTo(W - 150, H / 2 - 48); g.lineTo(W - 106, H / 2 - 4); g.stroke();
      const t = finish(new CanvasTexture(c));
      cache.set('bar', t);
      return t;
    },

    // A blank paper card with round corners and its own soft shadow under it, to hang over a panel of a wall picture.
    // The card is 272 by 236 of the 320 by 280 canvas.
    card() {
      if (cache.has('card')) return cache.get('card');
      const [c, g] = canvas(320, 280);
      const tone = g.createLinearGradient(0, 16, 0, 252);
      tone.addColorStop(0, '#ECECEF'); tone.addColorStop(1, '#E3E4E8');
      g.shadowColor = 'rgba(52,62,84,.3)'; g.shadowBlur = 14; g.shadowOffsetX = 4; g.shadowOffsetY = 8;
      g.fillStyle = tone; g.beginPath(); g.roundRect(20, 16, 272, 236, 34); g.fill();
      g.shadowColor = 'transparent';
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); g.roundRect(21, 17, 270, 234, 33); g.stroke();
      const t = finish(new CanvasTexture(c));
      cache.set('card', t);
      return t;
    },

    // A soft round glow, for cores with the lights out.
    halo() {
      if (cache.has('halo')) return cache.get('halo');
      const [c, g] = canvas(128, 128);
      const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.25, 'rgba(255,255,255,.42)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
      const t = finish(new CanvasTexture(c));
      cache.set('halo', t);
      return t;
    },
  };
  return tx;
}
