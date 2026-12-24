// A section as a walk: a list of places, one for each stop of its markup (data-stops), each with a camera, the words
// that hang there (its [data-stop] block) and how late it is. The guide carries the reader from one to the next, and
// this turns the scroll position into a camera between them, lights the words of the place you are at, and says how far
// along the walk is. The doors at either end are here too.
//   const walk = createWalk(ctx, el, sec, places, { doors: [true, true], set: 'tea' })
//   walk.update(u, dt) → walk.f (2.4: on the way from place 2 to 3), walk.i (the place you are at), walk.k(i) (0..1, near place i)
// place: { cam, note, night, set }. cam: a stop of the rig, or a function returning one. note: where its words hang (scene/ink.js)
import { easeIO, lerp, smooth, span } from './clock.js';
import { $$, setBeat } from './dom.js';

const HOLD = 0.1;            // screens around a stop where the camera rests
const DOOR = 0.3;            // screens the doors take, before the end of a section and after its start

export function createWalk(ctx, el, sec, places, { doors = [false, false], from = null, to = null, set = 'tea', arc = true, reach = 0.3, early = 0 } = {}) {
  const at = (el.dataset.stops || '0.5').trim().split(/\s+/).map(parseFloat);
  const blocks = $$('[data-stop]', el);
  const cam = (p) => (typeof p === 'function' ? p() : p);
  const notes = ctx.phone ? [] : places.map((p, k) => (p.note && blocks[k] ? ctx.ink.note(blocks[k], p.note).hang(() => cam(p.cam)) : null));
  // more words of the same places, hung elsewhere (a number far behind): places[k].also, a list of specs or [rows, spec]
  const extra = ctx.phone ? [] : places.flatMap((p, k) => (p.also || []).map((a) => ({ k, note: (Array.isArray(a) ? ctx.ink.note(a[0], a[1]) : ctx.ink.note(blocks[k], a)).hang(() => cam(p.cam)) })));
  const move = arc ? ctx.rig.arc : ctx.rig.mix;
  for (const name of new Set([set, ...places.map((p) => p.set)])) if (name) ctx.house.need(name);
  const walk = {
    at, notes, f: 0, i: -1, fresh: false,
    // the closeness of stop i: 1 at it, 0 a neighbour away
    k: (i, wide = 1) => smooth(1 - Math.abs(walk.f - i) / wide),
    // 0..1 as the walk goes from place i to the next
    to: (i, a = 0, b = 1) => span(walk.f - i, a, b),
    update(u) {
      const n = at.length;
      let j = 0;
      while (j < n - 1 && u > at[j + 1]) j++;
      const seg = j < n - 1 && u > at[j] ? span(u, at[j] + Math.min(HOLD, (at[j + 1] - at[j]) * 0.2), at[j + 1] - Math.min(HOLD, (at[j + 1] - at[j]) * 0.2)) : 0;
      walk.f = j + seg;
      const e = smooth(seg);
      if (u < at[0] && from) move(cam(from), cam(places[0].cam), easeIO(span(u, 0, at[0] - HOLD * 0.5)));
      else if (u > at[n - 1] && to) move(cam(places[n - 1].cam), cam(to), easeIO(span(u, at[n - 1] + HOLD * 0.5, sec.screens)));
      else if (seg > 0) move(cam(places[j].cam), cam(places[j + 1].cam), e);
      else ctx.rig.to(cam(places[j].cam));
      // the evening, and the set
      const a = places[j], b = places[Math.min(n - 1, j + 1)];
      const night = lerp(a.night ?? 0, b.night ?? a.night ?? 0, e), sa = a.set || set, sb = b.set || set;
      if (sa === sb) ctx.house.at(sa, { night }); else ctx.house.blend(sa, sb, e, { night });
      // the words: those of the nearest place, while you are near it (early: how much of the way to the first place it takes until its words come)
      let near = 0;
      for (let k = 1; k < n; k++) if (Math.abs(at[k] - u) < Math.abs(at[near] - u)) near = k;
      const gap = Math.min(near ? at[near] - at[near - 1] : 9, near < n - 1 ? at[near + 1] - at[near] : 9);
      const here = near === 0 && u < at[0] ? u > (early ? at[0] * early : Math.min(at[0] * 0.55, at[0] - Math.min(reach, gap * 0.46))) : Math.abs(at[near] - u) < Math.min(reach, gap * 0.46);
      const i = here ? near : -1;
      walk.fresh = i !== walk.i; walk.i = i;
      for (let k = 0; k < notes.length; k++) if (notes[k]) notes[k].on = k === i;
      for (const x of extra) x.note.on = x.k === i;
      if (walk.fresh) setBeat(el, i < 0 ? '' : `s${i}`);
      if (doors[0]) ctx.doors.k = Math.max(ctx.doors.k, 1 - span(u, 0.04, DOOR));
      if (doors[1]) ctx.doors.k = Math.max(ctx.doors.k, span(u, sec.screens - DOOR, sec.screens - 0.04));
    },
    leave() { walk.i = -1; for (const note of notes) if (note) note.on = false; for (const x of extra) x.note.on = false; setBeat(el, ''); },
    dispose() { for (const note of notes) if (note) note.drop(); for (const x of extra) x.note.drop(); },
    stops: at.map((v) => v / sec.screens),
  };
  return walk;
}
