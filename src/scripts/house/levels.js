// The light in a room follows the song's own bass, middle and treble, measured when it was pressed
// (scripts/music/press.mjs). Nothing listens to the player, so a locked phone keeps playing.
const FPS = 20;
const BANDS = 3;
const files = new Map();

export function load(file) {
  const slug = file.split('/').pop().replace(/\.\w+$/, '');
  if (!files.has(file)) {
    const entry = { bytes: null };
    files.set(file, entry);
    fetch(`/music/levels/${slug}.bin`).then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((b) => { entry.bytes = b && new Uint8Array(b); }).catch(() => {});
  }
  return files.get(file);
}

// [low, middle, high] at second t, 0 to 1. An unpressed song breathes slowly instead.
export function sample(entry, t) {
  if (!entry?.bytes) return [.35 + .2 * Math.sin(t * 2.1), .4, .2];
  const at = Math.max(0, t * FPS);
  const f = Math.floor(at), mix = at - f;
  return [0, 1, 2].map((b) => {
    const a = entry.bytes[f * BANDS + b] ?? 0;
    return (a + ((entry.bytes[(f + 1) * BANDS + b] ?? a) - a) * mix) / 255;
  });
}
