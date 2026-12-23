// picture(src, sizes): the src, srcset and sizes of an <img> of a file in public/, for .astro components:
//   <img {...await picture('/media/x.webp', '(max-width: 640px) 100vw, 360px')} alt="" width="1280" height="720" />
// A picture with no smaller copies (an SVG, one small already) gets its src alone. `sizes` starting "auto, " (only on
// loading="lazy") lets the browser use the real slot. pictures.js makes the copies' addresses.
import { PUBLIC_DIR, inPublic } from './paths.js';
import { smaller } from './pictures.js';

export async function picture(src, sizes, options) {
  const set = await smaller(PUBLIC_DIR, src, options);
  return set ? { src, srcset: set.srcset, sizes } : { src };
}

// A cover on /music/. Most sleeves and posters live in R2 at full size (100 to 330 KB each); public/music/art/ holds a
// copy of each, 960 px at most, named by its path with '-' for '/'. One with no copy there is shown as it is.
const R2 = '/labs/strange-signals/media/';
export function musicArt(art) {
  if (!art?.startsWith(R2)) return art;
  const copy = '/music/art/' + art.slice(R2.length).replace(/^music\//, '').replace(/-[0-9a-f]{12}(?=\.webp$)/, '').replaceAll('/', '-');
  return inPublic(copy) ? copy : art;
}
