// The tea house behind the homepage's cards, its own chunk (home/index.js loads it after first paint, on WebGL only,
// and hands it the baked world's file). mount() puts the world on the GPU at the page's time of day, stages the page
// (cards.js, camera.js) and runs the frame loop, which draws only what has moved or lives; it returns the state (the
// e2e hook). It follows the theme (palette.js) and the overlay (panelState: no input while the panel is up, no drawing
// while it covers the window). bail(why) gives the page back flat. In season (data/season.js) home/index.js passes the
// winter (xmas/winter.js): its props' file and its snow. Backtick loads the staging tool, ?stats and ?diag the
// diagnostics (dev/).
import { flat } from '../flat.js';
import { lazy } from '../../lazy.js';
import { onPanel } from '../overlay/panel.js';
import { mixNow, onMix } from '../theme.js';
import { bindInput, buildCurves, place, progress, unbindInput } from './camera.js';
import { disableStage, enableStage, measureCards } from './cards.js';
import { bindOutbound, exitStep } from './exit.js';
import { applyTier, pickTier, sampleQuality } from './quality.js';
import { fadeRail } from './rail.js';
import { unpack } from './unpack.js';
import { createView, fit, paint, render } from './view.js';

const REST = 6_000;                        // after this long without the visitor, what lives on its own goes at half the rate

export async function mount(world, winter) {
  const sections = [...document.querySelectorAll('section[data-wp]')];
  const s = {
    canvas: document.getElementById('home-scene-canvas'),
    main: document.getElementById('content'),
    rail: document.getElementById('stop-rail'),
    flash: document.getElementById('scene-flash'),
    spacer: sections.find(el => el.dataset.wp === '1'),
    cards: sections.filter(el => el.dataset.wp !== '1').map(el => ({ el, wp: +el.dataset.wp })),
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    motion: 'idle', stopIdx: 0, nudge: 0, alive: true, wokeAt: performance.now(), petalMax: innerWidth < 640 ? 70 : 240,
    winter: !!winter,                     // in season (the e2e reads it)
  };
  const query = new URLSearchParams(location.search);
  pickTier(s, query);
  s.onLost = (e) => { e.preventDefault(); bail(s, 'context lost'); };
  s.canvas.addEventListener('webglcontextlost', s.onLost);
  await createView(s, [world, ...(winter ? [winter.props] : [])].map(unpack));
  if (!s.alive) return s;
  paint(s, mixNow());
  winter?.build(s);
  applyTier(s);
  if (query.has('stats') || query.has('diag')) {
    lazy(() => import('../dev/diagnostics.js')).then((d) => d.start(s, query));
  }
  s.onResize = () => resize(s);
  addEventListener('resize', s.onResize);
  if (!s.reduced) { enableStage(s); bindInput(s); }
  else document.documentElement.removeAttribute('data-stage-pending');   // the document stays (home.css)
  // backtick toggles the staging tool
  s.onStageHotkey = (e) => {
    s.wokeAt = performance.now();
    if (e.key !== '`' && e.key !== '~') return;
    e.preventDefault();
    lazy(() => import('../dev/staging.js')).then((d) => d.toggle(s));
  };
  addEventListener('keydown', s.onStageHotkey);
  bindOutbound(s);
  resize(s);
  s.offMix = onMix((m) => { if (m !== s.mix) { paint(s, m); s.lastProgress = -9; } });
  s.loop = (ts) => frame(s, ts);
  s.raf = requestAnimationFrame(s.loop);
  s.offPanel = onPanel((state) => panelState(s, state));
  return s;
}

function resize(s) {
  if (s.cardTops) measureCards(s);
  fit(s);
  s.camera.aspect = innerWidth / innerHeight;
  s.portrait = s.camera.aspect < 0.9;
  buildCurves(s);
  s.lastProgress = -9;
}

// The overlay's panel (home/overlay/panel.js) over the scene: from 'open' until 'closed' nothing walks the scene and
// the rail fades, and while it is 'covered' (the whole window) nothing is drawn; 'closing' draws again.
function panelState(s, state) {
  const up = state !== 'closed';
  if (up !== !!s.panelUp) {
    s.panelUp = up;
    s.locked = up;
    if (up) unbindInput(s);
    else if (!s.reduced && s.renderer) bindInput(s);
    fadeRail(s, up);
  }
  s.paused = state === 'covered';
  if (!s.paused && s.alive && !s.raf) {
    s.lastProgress = -9;
    s.raf = requestAnimationFrame(s.loop);
  }
}

function frame(s, ts) {
  if (!s.alive) return;
  if (s.paused) { s.raf = null; return; }
  s.raf = requestAnimationFrame(s.loop);
  const dt = Math.min(0.05, (ts - (s.lastTs || ts)) / 1000);
  const drewLast = s.drewAt === s.lastTs;
  s.lastTs = ts;

  if (s.staging) {
    s.staging.step(dt);
    if (!document.hidden) render(s, ts);
    return;
  }
  if (s.motion === 'exit') { exitStep(s, ts); return; }

  const at = progress(s, ts, dt);
  if (document.hidden) return;
  if (drewLast && sampleQuality(s, ts)) { bail(s, 'below 22fps even as a static frame'); return; }
  const lives = s.life && !s.reduced, moved = Math.abs(at - (s.lastProgress ?? -9)) > 0.0002;
  if (lives) lean(s, dt);
  // what lives on its own is drawn at 60 to 90 a second, whatever the screen's own rate, and at 30 once the visitor rests
  if (!moved && !(lives && ts - s.drewAt > (performance.now() - Math.max(s.wokeAt, s.lastInputAt || 0) > REST ? 30 : 11))) return;
  s.lastProgress = at;
  place(s, at);
  render(s, ts);
  s.canvas.dataset.drawn ??= '';            // the first picture fades in (home.css)
  s.readout?.(at);
}

// the camera leans after the pointer, slowly
function lean(s, dt) {
  const to = s.panelUp ? [0, 0] : s.pointer;
  if (!to) return;
  s.lean ??= [0, 0];
  const k = 1 - Math.exp(-dt * 2.6);
  s.lean = s.lean.map((v, i) => v + (to[i] - v) * k);
}

// Stop the loop and hand the GPU back (a bail that keeps rendering into a hidden canvas is the one thing worse than
// the scene we just gave up on), then the flat page.
function bail(s, why) {
  s.alive = false;
  cancelAnimationFrame(s.raf);
  s.raf = null;
  unbindInput(s);
  removeEventListener('keydown', s.onStageHotkey);
  removeEventListener('resize', s.onResize);
  s.canvas.removeEventListener('webglcontextlost', s.onLost);
  s.staging?.off();
  s.offMix?.();
  s.offPanel?.();
  disableStage(s);
  s.renderer?.dispose();
  s.renderer = null;
  flat(why);
}
