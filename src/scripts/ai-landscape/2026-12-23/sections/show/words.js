// The words of the show and its touch: the rows of each stop hung over the stage, the slips on the figures ("Not tested"),
// and the players as buttons, which hop when you tap them and say on a slip where they came in this contest, and with what.
import { Vector3 } from 'three';
import { damp } from '../../core/clock.js';
import { $$ } from '../../core/dom.js';
import { createTouch } from '../../core/touch.js';
import { FLOOR } from '../../scene/stack.js';
import { N, TAN } from './plan.js';

// The rows of a stop as lines that end where a sentence ends (or, in a narrow window, near its middle, at a comma if there is
// one), so no word is left hanging on a line of its own. long: how many letters fit on one line
function lines(block, skip, long) {
  const out = [];
  for (const n of $$('[data-ink]', block)) {
    const face = n.dataset.ink, all = (n.dataset.words || n.textContent).trim(), list = [];
    if (face === skip) continue;
    for (const s of all.length > long ? all.replace(/([.?!]\*?)\s+/g, '$1\n').split('\n') : [all]) { const z = list.at(-1); if (z && z.length + s.length < long) list[list.length - 1] = `${z} ${s}`; else list.push(s); }
    for (let i = 0; i < list.length; i++) {
      const s = list[i]; let cut = -1, best = 1e9;
      if (s.length > long + 2) {
        for (let c = s.indexOf(' '); c > 0; c = s.indexOf(' ', c + 1)) { const far = Math.abs(c - s.length / 2) - (s[c - 1] === ',' ? 14 : 0); if (far < best) { best = far; cut = c; } }
      }
      if (cut < 0) continue;
      let one = s.slice(0, cut), two = s.slice(cut + 1);
      if ((one.match(/\*/g) || []).length % 2) { one += '*'; two = `*${two}`; }          // the second ink goes on over the break
      list.splice(i, 1, one, two); i++;
    }
    list.forEach((s, i) => out.push(i < list.length - 1 ? { t: s, face, gap: 0 } : { t: s, face }));
  }
  return out;
}

// The words of each stop, over the middle of the stage. On a phone the page's own HTML shows them. fit: breaks the lines again
// for a window of another shape
export function createTitles(ctx, blocks, plan) {
  if (ctx.phone) return [];
  const letters = () => Math.min(68, Math.floor(33.5 * plan.shape)), last = blocks.length - 1;
  return blocks.map((b, k) => {
    let long = letters();
    const note = ctx.ink.note(lines(b, 'label', long), { x: 0.5, y: k === 0 ? 0.13 : k === last ? 0.115 : 0.1, w: 0.42, depth: 34, align: 'center' }).hang(() => plan.cam(k));
    note.fit = () => { if (long !== letters()) { long = letters(); note.set(lines(b, 'label', long)); } };
    return note;
  });
}

const SLIP = { slip: '#FBF5E6', tone: ['#1B1713'], night: 0, plane: 'face', align: 'center', order: 14, w: 0.5 };
// a slip is paper under the footlights, not in the dark of the room. over: nothing on the stage stands in front of it
const light = (n, over = false) => {
  for (const l of n.lines) if (l.slip) for (const m of l.slip) m.material.uniforms.uSelf.value = 1;
  if (over) for (const l of n.lines) { l.mesh.material.depthTest = false; for (const m of l.slip) m.material.depthTest = false; }
};
const PLACES = ['First', 'Second', 'Third', 'Fourth', 'Fifth'];
const STAYS = 3.6;                                                   // seconds a slip stays after a tap
// a hop of d seconds, x seconds old, touched again: it rises again from the height it is at
const again = (x, d) => (x > 0 && x < d ? Math.min(x, d - x) : 0);

// What touching a player says at each place of the walk: { label } for the button, { rows } for the slip, { beside } the same
// on two or three short lines, for the empty floor of a phone. Who came where and with which model, never a score
function answersOf(ctx, { list, END }) {
  const { order, p: who } = ctx.data, size = ctx.phone ? 0.043 : 0;  // on a phone about 17 pixels
  const row = (t, more) => ({ t, face: 'tag', size, ...more });
  const say = (k, i) => {
    const { name } = who[order[i]], act = list[k - 1];
    if (k === 0) return { label: name, rows: [row(name)] };
    if (k === END) {
      const won = list.filter((a) => a.win === i).map((a) => a.label.toLowerCase()).join(', ');
      return { label: `${name} won ${won || 'none of these'}`, rows: [row(`*${name}:* ${won || 'none of these'}`)] };
    }
    if (act.out[i]) return { label: `${name} was not tested`, rows: [row(`*${name}:* not tested`)] };
    const place = PLACES[act.place[i] - 1], sent = act.sent[i];
    const short = [`*${place}*`, ...sent.replace(', ', ',|').split('|')].map((t) => row(t, { w: 0.42, gap: 0 }));
    return { label: `${name} came ${place.toLowerCase()} with ${sent}`, rows: [row(`*${place}:* ${sent}`)], beside: short };
  };
  return Array.from({ length: END + 1 }, (_, k) => order.map((_, i) => say(k, i)));
}

export function createAnswers(ctx, el, plan, acts, players, papers) {
  const { camera, phone } = ctx, { list, END } = acts, { put } = plan, { figs, xs, zs, tops } = players;
  const answers = answersOf(ctx, acts);
  let stop = -1, here = 0;                                           // the stop whose words are on, the place the show is at

  // whoever sat a contest out says so
  const absent = list.flatMap((a, j) => a.out.map((o, i) => (o ? i : -1)).filter((i) => i >= 0).map((i) => {
    const k = j + 1, at = new Vector3(put[k].tx[i], 2.3, put[k].tz[i]);
    return { k, i, at, note: ctx.ink.note([{ t: ctx.data.say.untested, face: 'tag' }], { ...SLIP, at: () => at }).hang(() => plan.cam(k)) };
  }));

  // the slip that answers. i: whose, stack: it hangs on the winner's empty stack, k: the stop it was written for (-1: it has to be written),
  // left: how long it still stays after a tap
  const at = new Vector3(0, 3, 0), v = new Vector3(), right = new Vector3();
  const tag = ctx.ink.note([{ t: ctx.data.say.untested, face: 'tag' }], { ...SLIP, w: phone ? 0.94 : SLIP.w, at: () => at }).hang(() => plan.cam(Math.max(0, stop)));
  const told = { i: -1, stack: false, k: -1, left: 0 };
  function stand() {
    const { i, stack, k } = told, g = figs[i], act = list[k - 1], out = !!act && act.out[i], front = !stack && g.front > 0.5, high = 0.05 + (tag.h / 2) * tag.H;
    if (phone && front) at.copy(put[k].aside);
    else if (phone && !out) at.set(xs[i], Math.max(0.45, tops[i] - 1.45), zs[i] + 1.3);      // on the stack, under its rosettes: over it hang the signs
    else if (stack) at.set(xs[i], tops[i] + high, zs[i] + 0.4);
    else if (front) at.set(g.x - Math.sign(g.x) * g.h * 0.57, Math.min(g.y + g.h * 0.92, tops[i] + high - 0.12), g.z + 0.4);      // at its shoulder, clear of the sign over it
    else at.set(g.x, g.y + g.h + high, g.z + 0.4);
  }
  // never past the edge of the window, nor under the chapters on its right, nor on a phone behind the curtain at the two ends
  function keepInside() {
    const rim = !phone ? 0.015 : told.k === 0 || told.k === END ? 0.065 : 0.03;
    const a = window.innerWidth * rim, b = window.innerWidth * (phone ? 1 - rim : 0.94), x = ctx.labels.project(at).x;
    let half = 0;
    for (const l of tag.lines) half = Math.max(half, l.w / 2);
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    const px = window.innerHeight / (TAN * -v.copy(at).applyMatrix4(camera.matrixWorldInverse).z), w = half * tag.H * px;
    at.addScaledVector(right, (Math.max(0, a + w - x) + Math.min(0, b - w - x)) / px);
  }
  function answer(over, dt) {
    told.left -= dt;
    const on = over >= 0 || told.left > 0, i = over < 0 ? told.i : over === N ? list[stop - 1].win : over, stack = over < 0 ? told.stack : over === N;
    tag.on = on;
    if (on) {
      if (i !== told.i || stack !== told.stack || stop !== told.k) {
        told.i = i; told.stack = stack; told.k = stop;
        const a = answers[stop][i];
        stand(); tag.set(phone && !stack && figs[i].front > 0.5 && a.beside ? a.beside : a.rows);
      }
      stand(); keepInside(); light(tag, true);
    }
    if (on || tag.group.visible) tag.move(at);
  }

  // what you can touch: every player with its stack under it, and in an act the empty stack of the winner. (Pressed is the stack:
  // it gives. Pressed is the figure: it hops, and the stack gives when it lands. The winner gets another round of confetti)
  const touch = createTouch(ctx, el), mids = Array.from({ length: N + 1 }, () => new Vector3());
  const spots = mids.map((mid, q) => touch.spot({
    at: () => mid, label: '',
    tap() {
      const stack = q === N, i = stack ? list[stop - 1].win : q, g = figs[i], act = list[stop - 1];
      g.hop = again(g.hop, 0.42);
      if (stack) g.nod = again(g.nod, 0.3); else if (g.front <= 0.8 && !(act && act.out[i]) && !(g.nod > 0 && g.nod < 0.3)) g.nod = g.hop - 0.36;
      told.i = i; told.stack = stack; told.k = -1; told.left = STAYS;
      if (g.front > 0.8) papers.throw(here, 46);
    },
  }));
  spots[N].el.tabIndex = -1;                                         // it says what its winner says
  function layOver(m, fresh) {
    const act = list[stop - 1], ready = stop >= 0 && m.open > 0.9;
    let over = -1;
    spots.forEach((s, q) => {
      const i = q < N ? q : act ? act.win : 0, g = figs[i], front = q < N && g.front > 0.5, high = Math.max(0, tops[i]);
      s.on = ready && (q < N || (!!act && g.front > 0.5));
      if (front) { mids[q].copy(g.at); s.w = g.h * 0.95; s.h = g.h; } else {
        s.w = Math.max(FLOOR.w, g.h * 0.95); s.h = high + (q < N ? g.h : 0);
        mids[q].set(xs[i], s.h / 2, zs[i]);
      }
      if (fresh && stop >= 0) {
        const wins = !!act && act.win === q;
        s.label(answers[stop][i].label);
        // the winner stands before the others, and its corners leave them free
        s.el.style.zIndex = wins ? '1' : ''; s.el.style.borderRadius = wins ? '50%' : '';
      }
      if (s.hover > 0.4 && s.on && (over < 0 || s.hover > spots[over].hover)) over = q;
    });
    return over;
  }

  return {
    // fresh: the words of a stop have just come on, or gone
    update(m, fresh) {
      const { dt } = m;
      stop = m.i; here = m.here;
      if (fresh) told.left = 0;
      const over = layOver(m, fresh), act = list[stop - 1];
      figs.forEach((g, i) => { g.lift = damp(g.lift, act && act.win === i ? Math.max(spots[i].hover, spots[N].hover) : spots[i].hover, 14, dt); });
      answer(over, dt);
      for (const a of absent) {
        a.note.on = stop === a.k && m.there[a.k] > 0.45 && !(tag.on && told.i === a.i);
        if (a.note.on || a.note.group.visible) { const g = figs[a.i]; a.at.set(g.x, g.y + g.h * 1.02 + 0.22, g.z + 0.2); a.note.move(a.at); light(a.note); }
      }
      touch.update(dt);
    },
    leave() { touch.leave(); tag.on = false; told.left = 0; for (const a of absent) a.note.on = false; },
    dispose() { touch.dispose(); tag.drop(); for (const a of absent) a.note.drop(); },
  };
}
