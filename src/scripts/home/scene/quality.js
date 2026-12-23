// What the scene may cost on this machine. Its light is baked, so it is cheap to place and pays per pixel and per
// frame, and those are the dials: life (what moves on its own) decides whether we draw *at all* while the visitor is
// still, dpr how many pixels there are, petals and lush how much of the petals and the grass. sampleQuality steps
// down a rung when the frames that drew are slow, and back up when they are quick; below the bottom rung the page falls
// back to the flat document. ?tier= pins a rung.
import { cardState, disableStage, measureCards } from './cards.js';
import { unbindInput } from './camera.js';
import { fit } from './view.js';

export const QUALITY = [
  // 'static' keeps the tea house on screen but stops animating it: the page
  // scrolls like an ordinary document and the scene cuts to the frame for
  // whichever section you are next to. Losing the ride is a far smaller loss
  // than losing the art, so this rung comes before giving up altogether.
  { name: 'static', dpr: 1.0,  petals: 0,    lush: 0.4, reduced: true },
  { name: 'low',    dpr: 1.0,  petals: 0,    lush: 0.4 },
  { name: 'medium', dpr: 1.25, petals: 0.45, lush: 0.7, life: true },
  { name: 'high',   dpr: 1.75, petals: 1,    lush: 1,   life: true },
];

// The top rung, or the one ?tier=low|medium|high|static pins, so a slow machine can be diagnosed on the machine
// that is slow.
export function pickTier(s, query) {
  const pinned = QUALITY.findIndex(t => t.name === query.get('tier'));
  s.pinned = pinned >= 0;
  s.tier = s.pinned ? pinned : QUALITY.length - 1;
  s.quality = QUALITY[s.tier].name;
  s.dpr = QUALITY[s.tier].dpr;
}

export function applyTier(s) {
  const q = QUALITY[s.tier];
  s.quality = q.name;
  s.dpr = q.dpr;
  s.lush = q.lush;
  s.life = !!q.life;
  s.petalCount = s.reduced && s.winter ? 0 : Math.round(s.petalMax * q.petals);   // still petals may hang in the air, not still snow
  s.lastProgress = undefined;
  fit(s);
  if (q.reduced && !s.reduced) enterReduced(s);
}

// Hand the page back to the browser: native scrolling, every section in flow
// and fully visible, no per-frame card cross-fade. The canvas stays, and the
// frame loop keeps cutting it to whichever section you are beside.
function enterReduced(s) {
  s.reduced = true;
  unbindInput(s);
  disableStage(s);
  s.cards.forEach(c => cardState(c.el, 1, 0, 0));
  measureCards(s);
}

// How long the frame after a drawn one took to come is the measure, and only while they come close together: a still
// scene that draws nothing, or one resting at half the rate, would read as whatever its timer is. What matters is how
// fast the scene moves when it is moving. True when even the static frame is too slow: the scene should bail.
export function sampleQuality(s, ts) {
  const gap = ts - s.drewAt;
  if (s.pinned || !(gap > 0) || gap > 200) return false;        // a gap means it was idle, not slow
  const f = (s.fts = s.fts || []);
  f.push(gap);
  if (f.length < 45) return false;
  const med = f.slice().sort((a, b) => a - b)[f.length >> 1];
  f.length = 0;
  if (med > 45 && s.tier === 0) return true;
  if (med > 22 && s.tier > 0) {
    s.tierFloor = Math.min(s.tierFloor ?? Infinity, s.tier);
    s.tier--;
    applyTier(s);
  } else if (med < 13 && s.tier < QUALITY.length - 1 && s.tier + 1 < (s.tierFloor ?? Infinity)) {
    s.tier++;
    applyTier(s);
  }
  return false;
}
