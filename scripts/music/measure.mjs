// What a song looks like: its loudness as a skyline, its bass, middle and treble 20 times a second (the light in its
// room), and the liveliest seconds of each part (what the neighbours hear through the wall).
import { spawn } from 'node:child_process';

export const FPS = 20;
export const BANDS = 3;
const RATE = 22050;
const HOP = RATE / FPS | 0;
const COLUMNS = 120;

export function run(cmd, args, { input } = {}) {
  return new Promise((ok, no) => {
    const p = spawn(cmd, args, { stdio: ['pipe', 'pipe', 'pipe'] });
    const out = [];
    let err = '';
    p.stdout.on('data', (d) => out.push(d));
    p.stderr.on('data', (d) => { err += d; });
    p.on('error', (e) => no(new Error(`${cmd} did not start (${e.message})`)));
    p.on('close', (code) => (code ? no(new Error(`${cmd} failed: ${err.slice(-400)}`)) : ok(Buffer.concat(out))));
    p.stdin.end(input);
  });
}

// One-pole filters are enough: this feeds lamps, not ears.
const pole = (hz) => 1 - Math.exp(-2 * Math.PI * hz / RATE);

export async function measure(file) {
  const raw = await run('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(RATE), '-f', 's16le', '-']);
  const pcm = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
  const frames = Math.floor(pcm.length / HOP);
  const bands = Array.from({ length: BANDS }, () => new Float32Array(frames));
  const loud = new Float32Array(frames);
  const [kl, kh] = [pole(140), pole(2600)];
  let l1 = 0, l2 = 0, h1 = 0;
  for (let f = 0; f < frames; f++) {
    let low = 0, mid = 0, high = 0, all = 0;
    for (let i = f * HOP, end = i + HOP; i < end; i++) {
      const x = pcm[i] / 32768;
      l1 += (x - l1) * kl; l2 += (l1 - l2) * kl; h1 += (x - h1) * kh;
      const h = x - h1, m = h1 - l1;
      low += l2 * l2; mid += m * m; high += h * h; all += x * x;
    }
    bands[0][f] = Math.sqrt(low / HOP);
    bands[1][f] = Math.sqrt(mid / HOP);
    bands[2][f] = Math.sqrt(high / HOP);
    loud[f] = Math.sqrt(all / HOP);
  }
  return { duration: pcm.length / RATE, loud, levels: levels(bands, frames), sky: skyline(loud) };
}

const quantile = (list, q) => Float32Array.from(list).sort()[Math.min(list.length - 1, Math.floor(list.length * q))];

// Interleaved bytes, each band on its own scale so a quiet song still moves its room.
function levels(bands, frames) {
  const out = new Uint8Array(frames * BANDS);
  bands.forEach((band, b) => {
    const top = quantile(band, .995) || 1;
    for (let f = 0; f < frames; f++) out[f * BANDS + b] = Math.min(255, Math.round(255 * band[f] / top));
  });
  return out;
}

// One character a building, 0 to z.
function skyline(loud) {
  const width = loud.length / COLUMNS;
  const column = Array.from({ length: COLUMNS }, (_, c) => {
    const part = loud.subarray(Math.floor(c * width), Math.max(Math.floor(c * width) + 1, Math.floor((c + 1) * width)));
    return Math.sqrt(part.reduce((n, x) => n + x * x, 0) / part.length);
  });
  // Half its loudness, half its rank: a master pressed flat still gets a street with tall and short houses.
  const [lo, hi] = [quantile(column, .04), quantile(column, .98) || 1];
  const order = [...column].sort((a, b) => a - b);
  return column.map((x) => {
    const loudness = Math.min(1, Math.max(0, (x - lo) / (hi - lo || 1)));
    return Math.round(35 * (.08 + .92 * (loudness * .5 + order.indexOf(x) / COLUMNS * .5))).toString(36);
  }).join('');
}

// The loudest stretch of `length` seconds between two points, away from the joins.
export function liveliest(loud, from, to, length) {
  const margin = Math.min(4, Math.max(0, (to - from - length) / 4));
  const first = Math.round((from + margin) * FPS);
  const last = Math.max(first, Math.round((to - margin - length) * FPS));
  const n = Math.round(length * FPS);
  let sum = 0;
  for (let f = first; f < Math.min(loud.length, first + n); f++) sum += loud[f];
  let best = sum, at = first;
  for (let f = first + 1; f <= last && f + n <= loud.length; f++) {
    sum += loud[f + n - 1] - loud[f - 1];
    if (sum > best) { best = sum; at = f; }
  }
  return Math.round(at / FPS);
}
