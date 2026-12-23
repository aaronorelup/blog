// The winter's props (data/season.js), for a wide window or a tall one: one small thing to find at each stop, in the
// scene's own toon-and-ink. A file a prop; on a phone each card covers most of its stop, so they move to the strips it
// leaves or stay away (each file says where). Nothing moves but the snow, which is the browser's (snow.js), as is the
// snow on the leaves (foliage.js); no light is added, every glow is a flat colour (palette.js, the keys from snow on).
//   garden    snow on the roof, the lanterns, the stones; a fir in a tub with three presents, a snowman, bulbs at the eave
//   alcove    a swag of fir on the tokonoma's head beam, snow on the painting's mountains
//   desk      three stockings under the window, a mug of cocoa, snow on the court wall
//   tea room  hot chocolate with whipped cream at two corners of the table
//   gate      a small wreath over the doorway, the tree and its star through the bay
import * as kit from '../kit.js';
import { buildAlcove } from './alcove.js';
import { buildCaps } from './caps.js';
import { buildCocoa } from './cocoa.js';
import { buildGifts } from './gifts.js';
import { buildLights } from './lights.js';
import { buildSnowman } from './snowman.js';
import { buildStockings } from './stockings.js';
import { buildTree } from './tree.js';
import { buildWreath } from './wreath.js';

const { M } = kit;
const mats = { snow: M.snow, gold: M.xgold, goldLit: M.xgoldLit, berry: M.xberry, ribbon: M.xribbon, ink: M.xink, fir: M.xfir, clump: M.xclump,
  giftRed: M.xgiftRed, giftSlate: M.xgiftSlate };

export function buildWinter(env) {
  const all = kit.group(buildCaps(kit, mats), ...[buildTree, buildSnowman, buildLights, buildAlcove, buildStockings, buildCocoa, buildGifts, buildWreath]
    .map((build) => build(kit, mats, env)));
  all.children[3].traverse((o) => { if (o.isMesh) o.userData.set = 'bulbs'; });     // the eave's string: too fine to throw a shadow
  // the props' own fine lines (util.js shell) are shapes a little larger than the prop, seen from inside
  all.traverse((o) => { if (o.isMesh && o.material === M.xink) o.userData.inside = true; });
  return all;
}
