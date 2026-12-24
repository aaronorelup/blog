// The small ink drawing under each name on the strips: of the name itself, or of what the thing does.
//   drawing(name) → (g, ink, second) => draws it in a box 100 wide with its middle at 0, 0. Nothing for a name it doesn't know
const TAU = 7;                                         // (a little more than a full turn, so a circle always closes)
const DRAWN = {
  Skydive: 'skydive', '3D Builds': 'layers', 'Gemini agent': 'list', 'Claude Duet': 'duet', 'Talk to Claude Code': 'talk',
  'Dots on Plus': 'night', 'Nano Banana 3': 'banana', 'Grok Build': 'code', 'Grok Bot 1.0': 'bot',
  'Muse Video 2': 'film', 'Muse Image 2': 'picture', 'Opus 5.6': 'solid', 'Sonnet 5.6': 'quill', 'GPT-6.3 Astra': 'star',
  'Gemini Helium': 'balloon', 'Gemini 4 Neon': 'neon', 'Gemini 4 Carbon': 'diamond',
};
export const drawing = (name) => SKETCH[DRAWN[name]];

// a line through points, a closed shape, a box and a dot
const trace = (g, pts) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) g.lineTo(pts[k], pts[k + 1]); };
const line = (g, ...pts) => { trace(g, pts); g.stroke(); };
const box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke(); };
const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };

const SKETCH = {
  // the pointer of your mouse, coming down under a parachute
  skydive(g, ink, second) {
    const dome = () => {
      g.beginPath(); g.moveTo(-48, -14); g.bezierCurveTo(-46, -64, 46, -64, 48, -14);
      for (const x of [48, 24, 0, -24]) g.quadraticCurveTo(x - 12, -24, x - 24, -14);
      g.closePath();
    };
    g.save(); dome(); g.clip(); g.fillStyle = second;
    for (const d of [-1, 1]) {
      g.beginPath(); g.moveTo(0, -52); g.quadraticCurveTo(d * 24, -46, d * 24, -10);
      g.lineTo(d * 52, -10); g.lineTo(d * 52, -60); g.lineTo(0, -60); g.fill();
    }
    g.restore(); dome(); g.stroke();
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, -51); g.quadraticCurveTo(d * 24, -45, d * 24, -15); g.stroke(); }
    g.save(); g.lineWidth *= 0.55; for (const x of [-48, -24, 0, 24, 48]) line(g, x, -14, -2, 27); g.restore();
    trace(g, [-6, 18, -6, 62, 5, 52, 12, 68, 21, 64, 14, 49, 28, 48]); g.closePath();
    g.fillStyle = ink; g.fill(); g.stroke();
  },
  // a block, printed layer by layer
  layers(g, ink, second) {
    for (let k = 0; k < 6; k++) line(g, -38, 26 - k * 7, 0, 45 - k * 7, 38, 26 - k * 7);
    line(g, -38, 26, -38, -9); line(g, 38, 26, 38, -9);
    trace(g, [-38, -9, 0, -28, 38, -9, 0, 10]); g.closePath(); g.fillStyle = second; g.fill(); g.stroke();
    trace(g, [-9, -56, 9, -56, 9, -38, 0, -14, -9, -38]); g.closePath(); g.fillStyle = ink; g.fill(); g.stroke();
  },
  list(g, ink, second) {
    for (let k = 0; k < 3; k++) {
      const y = -32 + k * 30;
      box(g, -44, y - 9, 19, 19, 4); line(g, -14, y + 1, 44, y + 1);
      if (k < 2) { g.save(); g.strokeStyle = second; g.lineWidth *= 1.5; line(g, -41, y - 1, -35, y + 6, -22, y - 12); g.restore(); }
    }
  },
  // two birds on a twig, singing to each other
  duet(g, ink, second) {
    line(g, -48, 34, -10, 30, 50, 35);
    for (const [d, fill] of [[1, ink], [-1, second]]) {
      g.save(); g.translate(-25 * d, 0); g.scale(d, 1); g.fillStyle = fill;
      line(g, -3, 18, -4, 31); line(g, 5, 18, 6, 31);
      g.beginPath(); g.moveTo(20, -13); g.bezierCurveTo(18, -31, -8, -32, -10, -12); g.bezierCurveTo(-14, -2, -22, 2, -31, 12);
      g.lineTo(-24, 17); g.bezierCurveTo(-8, 26, 16, 24, 19, 2); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(19, -17); g.lineTo(29, -23); g.moveTo(19, -9); g.lineTo(29, -8); g.stroke();
      g.fillStyle = fill === ink ? second : ink; dot(g, 9, -16, 2.6); g.restore();
    }
    g.fillStyle = second; dot(g, -6, -34, 3.3); dot(g, 7, -44, 3.85);
  },
  // a solid with twenty sides
  solid(g, ink, second) {
    const at = (a, k) => [Math.cos((a * Math.PI) / 180) * k, -Math.sin((a * Math.PI) / 180) * k], out = (a) => at(a, 50), mid = (a) => at(a, 30);
    const side = (a, b, c, fill) => { trace(g, [...a, ...b, ...c]); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); };
    const pale = (k) => `rgba(255,242,220,${k})`, dark = (k) => `rgba(42,20,12,${k})`;
    side(mid(210), out(210), out(150), pale(0.5)); side(mid(90), out(150), out(90), pale(0.62));
    side(mid(90), out(90), out(30), pale(0.2)); side(mid(330), out(30), out(330), dark(0.5));
    side(mid(210), out(210), out(270), dark(0.42)); side(mid(330), out(330), out(270), dark(0.78));
    side(mid(90), mid(210), out(150), pale(0.8)); side(mid(90), mid(330), out(30), dark(0.16));
    side(mid(210), mid(330), out(270), dark(0.62)); side(mid(90), mid(210), mid(330), second);
  },
  quill(g, ink, second) {
    g.beginPath(); g.moveTo(-18, 26); g.bezierCurveTo(-26, -6, 2, -44, 44, -54); g.bezierCurveTo(46, -30, 40, -18, 30, -14);
    g.lineTo(34, -8); g.bezierCurveTo(22, 14, 2, 24, -18, 26); g.closePath(); g.fillStyle = second; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(30, -38); g.quadraticCurveTo(-8, -4, -32, 44); g.stroke();
    g.beginPath(); g.moveTo(-32, 46); g.bezierCurveTo(-16, 34, -12, 54, 2, 46); g.bezierCurveTo(14, 38, 18, 54, 42, 45); g.stroke();
  },
  star(g, ink, second) {
    const star = (x, y, k, fill) => {
      const near = k * 0.1, wide = k * 0.8;
      g.beginPath(); g.moveTo(x, y - k);
      g.quadraticCurveTo(x + near, y - near, x + wide, y); g.quadraticCurveTo(x + near, y + near, x, y + k);
      g.quadraticCurveTo(x - near, y + near, x - wide, y); g.quadraticCurveTo(x - near, y - near, x, y - k);
      g.closePath(); g.fillStyle = fill; g.fill();
    };
    star(-5, 2, 52, second); star(35, -36, 19, ink); star(-38, 40, 13, ink);
  },
  balloon(g, ink, second) {
    g.beginPath(); g.moveTo(0, 22); g.bezierCurveTo(4, 36, -10, 40, -3, 58); g.stroke();
    trace(g, [0, 14, -6, 22, 6, 22]); g.closePath(); g.fillStyle = second; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0, 15); g.bezierCurveTo(-46, -8, -36, -56, 0, -56); g.bezierCurveTo(36, -56, 46, -8, 0, 15);
    g.closePath(); g.fill(); g.stroke();
    g.save(); g.strokeStyle = '#FFF0C8'; g.lineWidth *= 1.1;
    g.beginPath(); g.moveTo(-20, -26); g.quadraticCurveTo(-19, -41, -7, -45); g.stroke(); g.restore();
  },
  // a bolt, bent from one glass tube
  neon(g, ink, second) {
    g.save();
    for (const [width, tone] of [[17, ink], [10.5, second], [3.4, '#FFF3CF']]) {
      g.lineWidth = width; g.strokeStyle = tone; line(g, 16, -52, -26, 6, 2, 6, -14, 52, 30, -12, 2, -12, 16, -52);
    }
    g.restore();
  },
  diamond(g, ink, second) {
    trace(g, [-27, -34, 27, -34, 48, -9, 0, 46, -48, -9]); g.closePath(); g.fillStyle = 'rgba(255,248,222,.75)'; g.fill();
    trace(g, [-16, -9, 16, -9, 0, 46]); g.closePath(); g.fillStyle = second; g.fill();
    line(g, -27, -34, 27, -34, 48, -9, 0, 46, -48, -9, -27, -34); line(g, -48, -9, 48, -9);
    line(g, -27, -34, -16, -9, 0, -34, 16, -9, 27, -34); line(g, -16, -9, 0, 46, 16, -9);
  },
  talk(g, ink, second) {
    g.beginPath(); g.moveTo(-36, -42); g.lineTo(36, -42); g.quadraticCurveTo(48, -42, 48, -30);
    g.lineTo(48, 10); g.quadraticCurveTo(48, 22, 36, 22); g.lineTo(-8, 22); g.lineTo(-26, 42); g.lineTo(-26, 22); g.lineTo(-36, 22);
    g.quadraticCurveTo(-48, 22, -48, 10); g.lineTo(-48, -30); g.quadraticCurveTo(-48, -42, -36, -42); g.closePath(); g.stroke();
    line(g, -32, -24, -18, -10, -32, 4);
    g.save(); g.strokeStyle = second; g.lineWidth *= 1.35;
    for (const [x, h] of [[0, 6], [11, 15], [22, 10], [33, 4]]) line(g, x, -10 - h, x, -10 + h);
    g.restore();
  },
  night(g, ink, second) {
    g.beginPath(); g.arc(-4, -10, 32, 0.32, 4.55); g.bezierCurveTo(-22, -20, -4, 14, 26, 0); g.closePath();
    g.fillStyle = second; g.fill(); g.stroke();
    g.fillStyle = ink; dot(g, -24, 40, 5); dot(g, 0, 40, 6.5); dot(g, 24, 40, 8);
  },
  banana(g, ink, second) {
    g.beginPath(); g.moveTo(-31, -50); g.lineTo(-21, -53); g.bezierCurveTo(-20, -42, -22, -38, -18, -30); g.bezierCurveTo(-8, -4, 14, 14, 44, 14);
    g.lineTo(48, 22); g.bezierCurveTo(20, 48, -20, 38, -36, 4); g.bezierCurveTo(-42, -10, -40, -26, -32, -36); g.closePath();
    g.fillStyle = '#FFF6D2'; g.fill(); g.stroke();
    g.save(); g.lineWidth *= 0.6; g.beginPath(); g.moveTo(-28, -28); g.bezierCurveTo(-26, 2, 4, 26, 40, 22); g.stroke(); g.restore();
    g.save(); g.strokeStyle = g.fillStyle = second; dot(g, 26, -26, 6);
    g.lineWidth *= 1.1; g.beginPath(); g.arc(26, -26, 16, 0, TAU); g.stroke(); g.restore();
  },
  code(g, ink, second) {
    box(g, -46, -38, 92, 76, 9); line(g, -46, -20, 46, -20);
    g.save(); g.strokeStyle = second; g.lineWidth *= 1.35;
    line(g, -16, -4, -30, 9, -16, 22); line(g, 16, -4, 30, 9, 16, 22); line(g, 6, -7, -6, 25); g.restore();
  },
  bot(g, ink, second) {
    box(g, -34, -22, 68, 54, 14); line(g, 0, -22, 0, -38);
    g.fillStyle = second; dot(g, 0, -44, 6.5); dot(g, -14, 1, 6.5); dot(g, 14, 1, 6.5);
    line(g, -11, 18, 11, 18); line(g, -45, -4, -45, 14); line(g, 45, -4, 45, 14);
  },
  film(g, ink, second) {
    box(g, -48, -34, 96, 68, 8);
    g.fillStyle = ink; for (const y of [-26, 26]) for (let x = -36; x <= 36; x += 18) g.fillRect(x - 4, y - 3.4, 8, 6.8);
    trace(g, [-12, -15, 16, 0, -12, 15]); g.closePath(); g.fillStyle = g.strokeStyle = second; g.fill(); g.stroke();
  },
  picture(g, ink, second) {
    box(g, -46, -36, 92, 72, 5);
    g.save(); g.beginPath(); g.rect(-44, -34, 88, 68); g.clip(); line(g, -50, 34, -16, -8, 6, 20, 20, 4, 50, 36); g.restore();
    g.fillStyle = second; dot(g, 24, -16, 8);
  },
};
