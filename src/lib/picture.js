// picture(src, sizes): the src, srcset and sizes of an <img> of a file in public/, for .astro components:
//   <img {...await picture('/media/x.webp', '(max-width: 640px) 100vw, 360px')} alt="" width="1280" height="720" />
// A picture with no smaller copies (an SVG, one small already) gets its src alone. `sizes` starting "auto, " (only on
// loading="lazy") lets the browser use the real slot. pictures.js makes the copies' addresses.
import { PUBLIC_DIR } from './paths.js';
import { smaller } from './pictures.js';

export async function picture(src, sizes, options) {
  const set = await smaller(PUBLIC_DIR, src, { sizes, ...options });
  return set ? { src, srcset: set.srcset, sizes } : { src };
}
