// The homepage's garden in winter, loaded only in season (home/index.js): the props' own baked world, the one for this
// window's shape (scripts/tools/tea-house/winter/ makes them), and the snow that falls in place of the petals.
import { buildSnow, updateSnow } from '../snow.js';
import tall from '../baked/winter-tall.bin?url';
import wide from '../baked/winter-wide.bin?url';

export async function load() {
  try {
    const r = await fetch(innerWidth / innerHeight < 0.9 ? tall : wide);
    return r.ok ? { props: await r.arrayBuffer(), build(s) { buildSnow(s); s.fall = updateSnow; } } : null;
  } catch { return null; }
}
