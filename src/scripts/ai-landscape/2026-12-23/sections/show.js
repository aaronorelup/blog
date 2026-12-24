// Who wins what: an evening at the paper theatre. A red curtain parts on the five stacks. Then ten short acts: the stacks
// ride the stage up or down to their places (tallest first, one that did not take part goes under the boards), the winner's
// figure hops down to the front into the spotlight, the thing the contest is about comes down on a string with its sign,
// and a rosette pins itself on. On the way to the next act the rosette flies to the winner's stack and stays there, so at
// the bow you see that everybody took something home and nobody took it all. Across from the winner hang two pieces of
// paper scenery: what the contest is made of, and where people vote, the two they choose between. And each contest sheds its
// own bits of paper (braces, ticks, letters, bubbles). All of it follows the scroll, with a little weight of its own: one
// turn of the wheel would otherwise flick it over in a tenth of a second. Only the arrivals (the landing, the swing, the
// pin, the confetti) run on a clock that starts when an act has come to rest.
// The parts are in show/: plan (who wins, where everything stands), players, props, lights, theatre (curtain, lanterns,
// guests), words (and touch), drawings.
import { clamp01, smooth, span } from '../core/clock.js';
import { $$ } from '../core/dom.js';
import { createWalk } from '../core/walk.js';
import { createLights } from './show/lights.js';
import { createPlan, readActs } from './show/plan.js';
import { createPlayers, createRosettes } from './show/players.js';
import { createHangings, createPapers } from './show/props.js';
import { createCurtain, createGuests, createLanterns } from './show/theatre.js';
import { createAnswers, createTitles } from './show/words.js';

export function create(ctx, el, sec) {
  const { rig, reduced } = ctx, blocks = $$('[data-stop]', el);
  const acts = readActs(ctx, blocks), { END } = acts, plan = createPlan(ctx, acts), { put } = plan;
  const walk = createWalk(ctx, el, sec, blocks.map((_, k) => ({ cam: () => plan.cam(k), night: 1 })), { doors: [true, true], set: 'stage', arc: true });

  const titles = createTitles(ctx, blocks, plan);
  const players = createPlayers(ctx, acts);
  const hangings = createHangings(ctx, plan, acts);
  const rosettes = createRosettes(ctx, acts, players);
  const curtain = createCurtain(ctx, plan);
  const lights = createLights(ctx, plan, acts);
  const papers = createPapers(ctx, plan, acts, hangings);
  const lanterns = createLanterns(ctx, plan);
  const guests = createGuests(ctx, plan);
  const answers = createAnswers(ctx, el, plan, acts, players, papers);
  const parts = [answers, players, hangings, rosettes, curtain, lights, papers, lanterns, guests];

  // the show's own place on the walk: it follows the scroll with a little weight (w: about half a second for one act), forward and back
  let f = 0, speed = 0, fresh = true;
  function follow(dt) {
    const gap = f - walk.f;
    if (fresh || reduced || Math.abs(gap) > 2.4) { f = walk.f; speed = 0; fresh = false; return; }
    const w = 11.5, x = (speed + w * gap) * dt, e = Math.exp(-w * dt);
    speed = (speed - w * x) * e; f = walk.f + (gap + x) * e;
    if (Math.abs(f - walk.f) < 5e-4 && Math.abs(speed) < 5e-3) { f = walk.f; speed = 0; }
    f = Math.min(END, Math.max(0, f));
  }

  // This moment of the show, worked out once a frame and read by every part. f: the place on the walk (2.4: on the way from 2 to
  // 3), with j the place before it, A and B what stands where at the two, q the way between them and e the same, eased. here: the
  // nearest place, there: seconds since the show came to rest at each, now: at this one. i: the stop whose words are lit.
  // down: how far the house lights are down. last: how far the bow has come, bowing: its light, bye: the curtain closing after it.
  const m = {
    END, still: reduced ? 0 : 1, T: 0, dt: 0, u: 0, i: -1, f: 0, j: 0, q: 0, e: 0, A: put[0], B: put[1], here: 0, now: 0, there: new Float32Array(END + 1),
    parted: reduced ? 9 : 0, open: 0, aside: 0, down: 0, last: 0, bowing: 0, bye: 0,
  };
  function moment(dt, u) {
    m.dt = dt; m.T = ctx.time; m.u = u; m.i = walk.i; m.f = f;
    m.j = Math.min(END - 1, Math.floor(f)); m.q = f - m.j; m.e = smooth(m.q); m.A = put[m.j]; m.B = put[m.j + 1]; m.here = Math.round(f);
    const { there } = m;
    for (let k = 0; k <= END; k++) { const d = Math.abs(f - k); if (d > 0.45) there[k] = 0; else if (d < 0.04 || there[k] > 0) there[k] = reduced ? 99 : there[k] + dt; }
    m.now = there[m.here];
    m.down = smooth(span(f, 0.25, 1)) * (1 - smooth(span(f, END - 0.9, END - 0.15)));
    m.last = smooth(span(f, END - 0.75, END)); m.bowing = smooth(span(f, END - 1, END)); m.bye = smooth(span(u, walk.at[END] + 0.1, walk.at[END] + 0.5));
    // the curtain opens once you have sat down (parted: seconds since it began to), and closes after the bow
    if (walk.i === 0 || m.parted > 0) m.parted += dt;
    if (u < 0.33 && !reduced) m.parted = 0; else if (f > 0.3) m.parted = 9;
    m.open = Math.max(clamp01((m.parted - 0.35) / 2.1) * smooth(span(u, 0.34, 0.62)), smooth(span(f, 0.05, 0.6))) * (1 - m.bye);
    m.aside = smooth(span(f, 0.1, 0.9)) * (1 - smooth(span(f, END - 0.9, END - 0.1)));
  }

  function hide() { for (const n of titles) n.on = false; for (const p of parts) p.leave(); }
  return {
    stops: walk.stops,
    leave() { walk.leave(); hide(); if (!reduced) m.parted = 0; m.there.fill(0); fresh = true; },
    update(t, dt, u) {
      plan.lay();
      walk.update(u);
      follow(dt);
      rig.yaw = 0.06;
      moment(dt, u);
      titles.forEach((n, k) => { n.on = k === walk.i && (k > 0 || m.open > 0.55); if (n.on) n.fit(); });
      curtain.update(m);
      players.update(m);
      lights.update(m);
      hangings.update(m);
      rosettes.update(m);
      papers.update(m);
      lanterns.update(m);
      guests.update(m, papers.party.t);
      answers.update(m, walk.fresh);
    },
    dispose() {
      hide(); walk.dispose();
      for (const n of titles) n.drop();
      for (const p of parts) p.dispose();
    },
  };
}
