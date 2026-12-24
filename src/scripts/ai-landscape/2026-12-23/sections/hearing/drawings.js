// What this scene draws by hand, each on its own canvas, once: the letter, the wood, the folding screen, the bubble, the
// strips of writing, the empty places on a stack, the lantern's paper. And two small tools: createKeep, which frees what a
// part has made, and the lights (a soft one that faces you, the gold on a slip).
import { CanvasTexture, Color, Mesh, SRGBColorSpace } from 'three';

// keep(x) remembers x and hands it back, keep.picture(canvas) makes a texture of it, keep.free() lets go of everything
export function createKeep() {
  const own = [];
  const keep = (x) => { own.push(x); return x; };
  keep.picture = (canvas) => {
    const t = keep(new CanvasTexture(canvas));
    t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
    return t;
  };
  keep.free = () => { for (const x of own) x.dispose(); };
  return keep;
}

export function sheet(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}
export const rand = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };

export function wood(g, w, h) {
  const r = rand(77);
  g.fillStyle = '#7A4A2C'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    const y = r() * h, a = 0.05 + r() * 0.12;
    g.strokeStyle = r() < 0.6 ? `rgba(46,22,8,${a})` : `rgba(214,150,92,${a})`;
    g.lineWidth = 0.6 + r() * 2.4;
    g.beginPath();
    const x = r() * w * 0.6 - 60, l = w * (0.2 + r() * 0.7);
    g.moveTo(x, y);
    g.bezierCurveTo(x + l * 0.3, y + (r() - 0.5) * 9, x + l * 0.7, y + (r() - 0.5) * 9, x + l, y + (r() - 0.5) * 5);
    g.stroke();
  }
}

// a folding screen: dusk blue paper between clouds of gold leaf, in a dark frame, six leaves wide
export function screenArt(g, w, h) {
  const r = rand(4242), sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#41639A'); sky.addColorStop(0.6, '#5B7FB4'); sky.addColorStop(1, '#7093BE');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.03)' : 'rgba(10,20,50,.045)';
    g.fillRect(r() * w, r() * h, 1 + r() * 26, 1);
  }
  // far hills in two washes
  for (const [y, c] of [[0.66, 'rgba(44,72,120,.55)'], [0.76, 'rgba(34,56,98,.7)']]) {
    g.fillStyle = c; g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w; x += 8) g.lineTo(x, h * y - 26 * Math.sin(x * 0.0061 + y * 40) - 17 * Math.sin(x * 0.0137 + y * 9));
    g.lineTo(w, h); g.fill();
  }
  // a low gold moon behind the middle, a few stars, and banks of cut-paper cloud rising to both sides
  const mx = w * 0.485, my = h * 0.4, mr = h * 0.27, ring = g.createRadialGradient(mx, my, mr * 0.7, mx, my, mr * 2.3);
  ring.addColorStop(0, 'rgba(255,214,130,.5)'); ring.addColorStop(1, 'rgba(255,214,130,0)');
  g.fillStyle = ring; g.fillRect(0, 0, w, h);
  const disc = g.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
  disc.addColorStop(0, '#FFE9B4'); disc.addColorStop(1, '#EDBE63');
  g.fillStyle = disc; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
  g.save(); g.clip();
  for (let i = 0; i < 700; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,250,220,.12)' : 'rgba(150,90,20,.09)';
    g.fillRect(mx - mr + r() * mr * 2, my - mr + r() * mr * 2, 3 + r() * 16, 2 + r() * 8);
  }
  g.restore();
  for (let i = 0; i < 46; i++) {
    g.fillStyle = `rgba(255,232,180,${0.35 + r() * 0.6})`;
    g.beginPath(); g.arc(r() * w, r() * h * 0.55, 1 + r() * 2.4, 0, 7); g.fill();
  }
  const bank = (x0, x1, high, base, fill, rim, side) => {
    const puffs = [];
    for (let x = x0; x <= x1; x += 34 + r() * 26) {
      const t = side > 0 ? (x - x0) / (x1 - x0) : 1 - (x - x0) / (x1 - x0), y = base - high * Math.pow(t, 1.5) * (0.82 + r() * 0.3);
      puffs.push([x, y, 34 + 40 * t * (0.6 + r() * 0.7)]);
    }
    const all = (grow) => {
      g.beginPath();
      for (const [x, y, q] of puffs) {
        g.moveTo(x + q + grow, y); g.arc(x, y, q + grow, 0, 7);
        g.rect(x - q - grow, y, 2 * (q + grow), h - y);
      }
    };
    g.shadowColor = 'rgba(6,10,34,.55)'; g.shadowBlur = 22; g.shadowOffsetY = -3;
    g.fillStyle = rim; all(3); g.fill(); g.shadowColor = 'transparent';
    const f = g.createLinearGradient(0, base - high, 0, h);
    f.addColorStop(0, fill[0]); f.addColorStop(1, fill[1]);
    g.fillStyle = f; all(0); g.fill();
  };
  bank(w * 0.6, w * 1.02, h * 0.5, h * 0.98, ['#8FA0C4', '#5C74A6'], '#E9C27A', 1);
  bank(-20, w * 0.36, h * 0.44, h * 0.98, ['#8FA0C4', '#5C74A6'], '#E9C27A', -1);
  bank(w * 0.7, w * 1.02, h * 0.34, h * 1.0, ['#E8CFA6', '#B98F66'], '#FFE0A0', 1);
  bank(-20, w * 0.27, h * 0.3, h * 1.0, ['#E8CFA6', '#B98F66'], '#FFE0A0', -1);
  // each leaf's frame
  const n = 6, p = w / n;
  for (let k = 0; k < n; k++) {
    g.strokeStyle = '#3A2115'; g.lineWidth = 14; g.strokeRect(k * p + 6, 6, p - 12, h - 12);
    g.strokeStyle = 'rgba(226,170,98,.75)'; g.lineWidth = 2; g.strokeRect(k * p + 14, 14, p - 28, h - 28);
    g.fillStyle = '#D9A24A';
    for (const [x, y] of [[k * p, 0], [(k + 1) * p - 26, 0], [k * p, h - 26], [(k + 1) * p - 26, h - 26]]) g.fillRect(x, y, 26, 26);
  }
}

// what you say: a bubble cut from the same paper as the sound (its bars dance in the scene)
export function bubbleArt(g) {
  const path = () => {
    g.beginPath(); g.moveTo(96, 334); g.lineTo(104, 414); g.lineTo(196, 338);
    g.arcTo(480, 338, 480, 30, 60); g.arcTo(480, 30, 32, 30, 60); g.arcTo(32, 30, 32, 338, 60); g.arcTo(32, 338, 96, 338, 60);
    g.closePath();
  };
  g.shadowColor = 'rgba(10,4,0,.5)'; g.shadowBlur = 16; g.shadowOffsetY = 8;
  g.fillStyle = '#D2652F'; path(); g.fill(); g.shadowColor = 'transparent';
  const t = g.createLinearGradient(0, 30, 0, 400);
  t.addColorStop(0, '#E0793F'); t.addColorStop(1, '#C85A28');
  g.fillStyle = t; path(); g.fill();
  const r = rand(9);
  g.save(); path(); g.clip();
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,220,180,.07)' : 'rgba(90,20,0,.07)';
    g.fillRect(r() * 512, r() * 430, 2 + r() * 10, 1 + r() * 2);
  }
  g.restore();
  g.strokeStyle = 'rgba(255,214,170,.55)'; g.lineWidth = 3; path(); g.stroke();
}

// a strip of paper with two lines of writing in `ink`
export const stripArt = (ink) => (g, w, h) => {
  g.shadowColor = 'rgba(10,4,0,.45)'; g.shadowBlur = 8; g.shadowOffsetY = 5; g.fillStyle = '#F7EBCF';
  g.beginPath(); g.moveTo(12, 16); g.lineTo(w - 14, 10); g.lineTo(w - 11, h - 20); g.lineTo(14, h - 15); g.closePath(); g.fill();
  g.shadowColor = 'transparent';
  g.strokeStyle = ink; g.lineWidth = 6; g.lineCap = 'round';
  for (const [y, l] of [[0.34, 0.86], [0.62, 0.66]]) {
    g.beginPath();
    for (let x = 34; x < w * l; x += 4) g[x === 34 ? 'moveTo' : 'lineTo'](x, h * y + 7 * Math.sin(x * 0.13) * Math.sin(x * 0.021 + y * 9));
    g.stroke();
  }
};

// an empty place on a stack: a dark hollow with a stitched edge
export const slotArt = (g, w, h) => {
  g.clearRect(0, 0, w, h); g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 16);
  g.fillStyle = 'rgba(26,12,8,.46)'; g.fill();
  g.strokeStyle = 'rgba(26,12,8,.6)'; g.lineWidth = 13; g.stroke();
  g.strokeStyle = 'rgba(255,240,208,.95)'; g.lineWidth = 7; g.setLineDash([20, 13]); g.stroke();
};

// The letter, in the page's own words, and where it is cut: at every word, long words in two. Its cells are shares of the
// paper (left, top, width, height)
export function letterArt(text, w = 746, h = 942) {
  const cells = [];
  const canvas = sheet(w, h, (g) => {
    const r = rand(311), pad = 46, size = 124, slit = 20, lines = [[]];
    g.fillStyle = '#F8E6BF'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.1)' : 'rgba(140,90,30,.05)';
      g.fillRect(r() * w, r() * h, 2 + r() * 14, 1 + r() * 2);
    }
    g.font = `400 ${size}px "Instrument Serif"`; g.textBaseline = 'alphabetic';
    for (const word of text.trim().split(/\s+/)) {
      const line = lines.at(-1), wide = g.measureText([...line, word].join(' ').replaceAll('*', '')).width + slit * (line.length + 1);
      if (line.length && wide > w - 2 * pad) lines.push([word]); else line.push(word);
    }
    const tall = h / lines.length, space = g.measureText(' ').width + slit;
    g.lineWidth = 3.2; g.lineJoin = 'round';
    lines.forEach((line, k) => {
      let x = pad;
      const cuts = [0], y = (k + 0.72) * tall;
      g.fillStyle = 'rgba(120,84,44,.3)'; g.fillRect(pad, (k + 0.82) * tall, w - 2 * pad, 3);
      line.forEach((word, i) => {
        const t = word.replaceAll('*', '');
        const half = t.length > 6 ? Math.ceil(t.length / 2) : 0, bits = half ? [t.slice(0, half), t.slice(half)] : [t];
        g.fillStyle = g.strokeStyle = t === word ? '#1E1611' : '#B4431A';
        bits.forEach((bit, j) => {
          if (j) { cuts.push(x + slit / 2); x += slit; }
          g.fillText(bit, x, y); g.strokeText(bit, x, y);
          x += g.measureText(bit).width;
        });
        x += space;
        if (i < line.length - 1) cuts.push(x - space / 2);
      });
      cuts.push(w);
      for (let i = 1; i < cuts.length; i++) cells.push([cuts[i - 1] / w, k / lines.length, (cuts[i] - cuts[i - 1]) / w, 1 / lines.length]);
    });
  });
  return { canvas, cells };
}

// a paper lantern for the floor: oiled paper lit from inside, a dark frame, a few leaves of bamboo in ink
export function lampArt(g, w, h) {
  const lit = g.createRadialGradient(w / 2, h * 0.66, 10, w / 2, h * 0.6, h * 0.66);
  lit.addColorStop(0, '#FFF6D2'); lit.addColorStop(0.4, '#FFD98A'); lit.addColorStop(1, '#D9823A');
  g.fillStyle = lit; g.fillRect(0, 0, w, h);
  const r = rand(58);
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,240,.07)' : 'rgba(150,70,10,.05)';
    g.fillRect(r() * w, r() * h, 2 + r() * 20, 1);
  }
  g.strokeStyle = g.fillStyle = 'rgba(70,30,12,.62)'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(w * 0.72, h); g.bezierCurveTo(w * 0.66, h * 0.7, w * 0.7, h * 0.4, w * 0.56, h * 0.12); g.stroke();
  // each leaf: where it grows (shares), the way it points, its length
  const leaves = [[0.67, 0.62, 2.6, 92], [0.67, 0.6, 0.5, 70], [0.66, 0.42, 2.2, 104], [0.65, 0.4, 0.9, 74], [0.57, 0.16, 2.0, 80], [0.57, 0.15, 0.7, 66]];
  for (const [x, y, a, l] of leaves) {
    g.save(); g.translate(w * x, h * y); g.rotate(a);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.45, -15, l, 0); g.quadraticCurveTo(l * 0.45, 13, 0, 0); g.fill();
    g.restore();
  }
  g.fillStyle = '#2A150B';
  g.fillRect(0, 0, 20, h); g.fillRect(w - 20, 0, 20, h); g.fillRect(0, 0, w, 20); g.fillRect(0, h - 26, w, 26);
  g.fillRect(0, h * 0.34, w, 8); g.fillRect(w * 0.33, 0, 8, h * 0.34); g.fillRect(w * 0.64, 0, 8, h * 0.34);
}

// A soft light that always faces you. Made once, then set every frame with face(): where, how large, how strong (0 puts it
// out), how it is turned
export function softLight(ctx, keep, flat, tint, order) {
  const m = new Mesh(flat, keep(ctx.mats.paper(ctx.textures.halo(), { side: -1, blended: true, self: true, tint, opacity: 0 })));
  m.renderOrder = order; m.visible = false;
  ctx.scene.add(m);
  return m;
}
export function face(ctx, m, x, y, z, size, opacity, turn = 0) {
  m.visible = opacity > 0.01;
  if (!m.visible) return;
  m.position.set(x, y, z);
  m.quaternion.copy(ctx.camera.quaternion);
  if (turn) m.rotateZ(turn);
  m.scale.setScalar(size);
  m.material.uniforms.uOpacity.value = opacity;
}

// The paper of a slip turns from cream to gold (k 0 to 1) while the thing it names is at work
const CREAM = new Color('#FBF5E6'), GOLD = new Color('#FFC75A');
export function gild(note, k) {
  const l = note.lines[0];
  if (l && l.slip) l.slip[1].material.uniforms.uTint.value.copy(CREAM).lerp(GOLD, k);
}
