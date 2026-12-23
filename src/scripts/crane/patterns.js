// The seven traditional Japanese patterns on the back of the papers (data/cranes.js names one a topic), drawn as
// vectors: fill(ctx, paper, size, unit) covers a square of `size` with the paper's pattern, `unit` its repeat.
const TAU = Math.PI * 2;

const DRAW = {
  // overlapping waves
  seigaiha(c, S, u, p) {
    const r = u / 2;
    for (let j = 0, y = -r; y < S + u; y += r / 2, j++) {
      for (let x = (j % 2) * r - r; x < S + u; x += u) {
        for (const [k, f] of [[1, p.ground], [0.72, p.line], [0.6, p.ground], [0.34, p.line], [0.22, p.ground]]) {
          c.beginPath(); c.arc(x, y + r, r * k, 0, TAU); c.fillStyle = f; c.fill();
          if (k === 1) c.stroke();
        }
      }
    }
  },
  // the six-pointed hemp leaf
  asanoha(c, S, u, p) {
    const h = (u * Math.sqrt(3)) / 2;
    c.beginPath();
    for (let j = -1, y = -h; y < S + h; y += h, j++) {
      for (let x = (j & 1) * (u / 2) - u; x < S + u; x += u) {
        for (const up of [1, -1]) {
          const t = up > 0 ? [[x, y + h], [x + u, y + h], [x + u / 2, y]] : [[x + u / 2, y], [x + u * 1.5, y], [x + u, y + h]];
          const m = [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3];
          for (let i = 0; i < 3; i++) {
            c.moveTo(...t[i]); c.lineTo(...t[(i + 1) % 3]);
            c.moveTo(...t[i]); c.lineTo(...m);
          }
        }
      }
    }
    c.stroke();
  },
  // tortoise shell: a hexagon in a hexagon
  kikko(c, S, u) {
    const r = u / Math.sqrt(3);
    for (let j = 0, y = 0; y < S + u; y += r * 1.5, j++) {
      for (let x = (j % 2) * (u / 2); x < S + u; x += u) {
        for (const k of [1, 0.58]) {
          c.beginPath();
          for (let i = 0; i < 6; i++) c.lineTo(x + r * k * Math.sin((i * TAU) / 6), y + r * k * Math.cos((i * TAU) / 6));
          c.closePath(); c.stroke();
        }
      }
    }
  },
  // scales: rows of triangles
  uroko(c, S, u, p) {
    const h = (u * Math.sqrt(3)) / 2;
    c.fillStyle = p.line; c.beginPath();
    for (let j = 0, y = 0; y < S + h; y += h, j++) {
      for (let x = (j % 2) * (u / 2) - u; x < S + u; x += u) { c.moveTo(x, y + h); c.lineTo(x + u, y + h); c.lineTo(x + u / 2, y); c.closePath(); }
    }
    c.fill();
  },
  // seven treasures: circles that share their petals
  shippo(c, S, u) {
    const r = u / 2;
    for (let j = 0, y = 0; y < S + u; y += r, j++) {
      for (let x = (j % 2) * r; x < S + u; x += u) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.beginPath(); c.arc(x, y, r * 0.12, 0, TAU); c.stroke(); }
    }
  },
  // arrow feathers
  yagasuri(c, S, u, p) {
    const w = u / 2, h = u * 1.2;
    c.fillStyle = p.line;
    for (let i = 0, x = 0; x < S + w; x += w, i++) {
      const s = i % 2 ? -1 : 1;
      for (let y = -h; y < S + h; y += h) {
        const o = y + (i % 2) * (h / 2);
        c.beginPath(); c.moveTo(x, o); c.lineTo(x + w / 2, o + (s * w) / 2); c.lineTo(x + w, o);
        c.lineTo(x + w, o + h / 2); c.lineTo(x + w / 2, o + h / 2 + (s * w) / 2); c.lineTo(x, o + h / 2); c.closePath(); c.fill();
      }
    }
  },
  // fawn spots: little tied squares with a dot
  kanoko(c, S, u, p) {
    const d = u / 2;
    c.fillStyle = p.line;
    for (let j = 0, y = 0; y < S + d; y += d / 2, j++) {
      for (let x = (j % 2) * (d / 2); x < S + d; x += d) {
        c.save(); c.translate(x, y); c.rotate(Math.PI / 4);
        const s = d * 0.25;
        c.beginPath(); c.roundRect(-s, -s, 2 * s, 2 * s, s * 0.7); c.arc(0, 0, s * 0.42, 0, TAU, true); c.fill('evenodd');
        c.restore();
      }
    }
  },
};

export function fill(ctx, paper, size, unit) {
  ctx.save();
  ctx.fillStyle = paper.ground;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = paper.line; ctx.lineWidth = unit * 0.045; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.globalAlpha = 0.9;
  DRAW[paper.pattern](ctx, size, unit, paper);
  ctx.restore();
}
