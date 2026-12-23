// The slider is a street at night. Each house is as tall as the song is loud there, the windows light up as far as you
// have heard, and the moon stands over the second that is playing.
const PLOT = 9;
const tall = (c) => parseInt(c, 36) / 35;
const chance = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

export function draw(canvas, sky, progress, marks = []) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const scale = Math.min(3, devicePixelRatio || 1);
  if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
  }
  const c = canvas.getContext('2d');
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.clearRect(0, 0, w, h);
  const now = progress * w;
  const glow = c.createRadialGradient(now, h * .3, 2, now, h * .3, h * 1.1);
  glow.addColorStop(0, '#f0c06a55');
  glow.addColorStop(1, '#f0c06a00');
  c.fillStyle = glow;
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#ffe2a6';
  c.beginPath();
  c.arc(now, Math.max(8, h * .16), 6, 0, 7);
  c.fill();

  const houses = Math.max(12, Math.round(w / PLOT));
  const plot = w / houses;
  for (let i = 0; i < houses; i++) {
    const from = Math.floor(i / houses * sky.length), to = Math.max(from + 1, Math.floor((i + 1) / houses * sky.length));
    let height = 0;
    for (let k = from; k < to; k++) height = Math.max(height, tall(sky[k]));
    const x = i * plot, top = h - 5 - height * (h * .72 - 5), heard = x + plot <= now + .5;
    c.fillStyle = heard ? '#4b4468' : '#2c2a40';
    c.fillRect(x, top, plot - 1, h - top);
    if (chance(i, 3) > .86) c.fillRect(x + plot * .4, top - 5, 1, 5);
    for (let y = top + 4, row = 0; y < h - 4; y += 6, row++) for (let k = 0; k < 2; k++) {
      const lit = chance(i * 2 + k, row) > (heard ? .28 : .93);
      c.fillStyle = lit ? (heard ? '#f0c06a' : '#8a7550') : '#1a1928';
      c.fillRect(x + 1.6 + k * (plot - 1) * .46, y, Math.max(1.6, plot * .22), 2.6);
    }
  }
  c.fillStyle = '#e2795c';
  for (const m of marks) if (m > 0) c.fillRect(Math.round(m * w) - 1, h - 3, 2, 3);
}
