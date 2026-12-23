// The homepage's script (pages/index.astro), in order: the day/night tween (theme.js; the head script set data-mode
// before paint), the overlay, the coin and its lantern door; then, after first paint and only with WebGL, the scene
// as a chunk of its own. Without it the page stays the flat document, already in the right colours.
import './theme.js';
import { isLeaving, lazy } from '../lazy.js';
import { bindCoin } from './coin.js';
import { bindLeaves } from './leaves-door.js';
import { bindChair } from './tape-door.js';
import { flat } from './flat.js';
import { mountOverlay, onPanel } from './overlay/panel.js';
import worldUrl from './scene/baked/world.bin?url';

const root = document.documentElement;
root.classList.remove('no-js');
mountOverlay();
// The day/night switch moves into the panel's header while the panel is up (home.css).
onPanel((state) => root.toggleAttribute('data-panel-up', state === 'open' || state === 'covered'));
bindCoin();
bindLeaves();
bindChair();

requestAnimationFrame(() => requestAnimationFrame(() => {
  if (!window.WebGL2RenderingContext || !window.DecompressionStream) { flat('no webgl'); return; }
  // The world's file comes beside the code that draws it, which starts compiling without waiting for it. In season
  // (data/season.js set data-season) so does the winter, a chunk of its own; if it fails the garden is simply in blossom.
  const world = fetch(worldUrl).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${r.status} for the world`))));
  const winter = root.dataset.season === 'christmas' ? import('./scene/xmas/winter.js').then((w) => w.load(), () => null) : null;
  world.catch(() => {});                   // heard in mount(), or not needed
  Promise.all([lazy(() => import('./scene/scene.js')), winter]).then(async ([{ mount }, w]) => {
    // the e2e hook, and handy from the console when tuning waypoints; a scene that throws on start (its file lost, a
    // context refused after all) gives the flat page at once, not a staged first frame left pending
    try { window.__homeScene = await mount(world, w); } catch (e) { isLeaving() || flat(`the scene failed to start: ${e?.message || e}`); }
  }, () => isLeaving() || flat('the scene failed to load'));   // a page on its way out (the leaves door) stays staged
}));
