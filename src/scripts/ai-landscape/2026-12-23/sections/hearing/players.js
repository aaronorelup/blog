// What stands on the table, and whose turn it is. The long chain: you (a bubble), a notepad, a bulb, a gramophone, and
// Claude, who runs from one to the next. The short loop: you, an ear, the gramophone, and the four that hear the sound.
// Everything rises from the table and sinks into it again. Touch any step and it plays from there.
import { Group, Mesh, PlaneGeometry, Vector3 } from 'three';
import { backOut, damp, easeIO, easeOut, lerp, smooth, span, win } from '../../core/clock.js';
import { $$ } from '../../core/dom.js';
import { world } from '../../worlds/index.js';
import { bubbleArt, createKeep, sheet } from './drawings.js';
import { TOP } from './table.js';

const LOOP = 8, LAP = 2.1;                           // seconds: once down the long chain, once around the short loop
const FROM = [0, 1.05, 3.25, 4.75], LAPS = [0, 0.27, 0, 0.55];      // when each step of the chain starts, and where on the loop
const POSE = [0.5, 2, 4, 6], POSE_LAP = [0.08, 0.36, 0, 0.7];        // the middle of each step, for a page that holds still
export const NEAR = 0.8;                             // Claude runs along the front of the table
// a company's figure: how wide, and the share of its picture that is under its foot
const FIG = { anthropic: [1.26, 0.11], openai: [0.98, 0.03], google: [0.94, 0.02], meta: [0.98, 0.03], xai: [0.96, 0.03] };

export function createPlayers(ctx, el, touch, table) {
  const { house, mats, textures, phone } = ctx, keep = createKeep();

  // ---- the cast
  const prop = (name, w, foot, order = 6) => {
    const p = house.prop(name, { w, pivot: [0.5, 1 - foot], sway: 0, order });
    p.base = w; p.tall = 0; p.up = 0;
    return p;
  };
  // k: 0 flat on the table, 1 up. (Low down it is narrow and faint as well: no bright disc on the table, no squashed face)
  const stand = (p, k, w = p.base) => {
    if (p.ok && !p.tall) p.tall = p.ratio;
    p.up = k; p.show = smooth(k / 0.3); p.w = w * smooth(k / 0.8);
    if (p.tall) p.ratio = p.tall * Math.max(0.01, k);
  };
  const pad = prop('hearb-1', 1.34, 0.033), bulb = prop('hearb-2', 1.16, 0.031), horn = prop('hearb-3', 1.78, 0.024), ear = prop('hearb-4', 1.2, 0.025);
  const bubbleUrl = sheet(512, 430, bubbleArt).toDataURL(), bubble = house.prop(bubbleUrl, { w: 1.5, order: 6 });
  const small = phone ? 0.74 : 1;
  const figures = ctx.data.order.map((id, k) => ({ k, p: prop(world(id).art.hero, FIG[id][0] * small, FIG[id][1], 7 + k * 0.01) }));
  const claude = figures[0].p, four = figures.slice(1), onTable = [pad, bulb, horn, ear, ...figures.map((f) => f.p)];
  const feet = onTable.map((p) => ({ p, m: table.shade(1, 1, 0, TOP + 0.008, 0, 0.5) }));
  // the nine bars of the bubble
  const flat = keep(new PlaneGeometry(1, 1)), barMat = keep(mats.paper(null, { side: -1, blended: true, plain: true, tint: '#FBF0D8' }));
  const speech = new Group();
  speech.visible = false;                            // (the page makes this section long before you come to it)
  ctx.scene.add(speech);
  const bars = Array.from({ length: 9 }, (_, k) => {
    const m = new Mesh(flat, barMat);
    m.renderOrder = 6.5; m.position.x = (k - 4) * 0.13; m.scale.set(0.072, 0.2, 1);
    speech.add(m);
    return m;
  });

  // where each of the four steps stands, in the long chain (m 0) and around the short loop (m 1)
  const WHERE = phone ? [[-2.5, -2.3], [-0.95, -1.12], [0.7, 0.2], [2.25, 0.2]] : [[-3.35, -2.95], [-1.25, -1.5], [0.88, 0.12], [3.2, 0.12]];
  const nodeX = (k, m) => lerp(WHERE[k][0], WHERE[k][1], k === 3 ? easeIO(span(m, 0.04, 0.66)) : m);
  // where Claude stops: by you, by the notepad, by the bulb and the handle of the gramophone. Where the four stand: from, apart
  const STOPS = phone ? [-1.72, -0.18, 1.32] : [-2.47, -0.5, 1.6], AWAY = phone ? -5 : -9, SEATS = phone ? [1.5, 0.53] : [1.68, 0.78];

  // ---- whose turn it is
  const clock = { c: 0, l: 0 };                      // seconds in the long chain, and around the loop
  const turn = {
    a: 0,                                            // seconds since you came to this stop of the table
    c: 0, lap: 0,                                    // where in this round of the chain (seconds), and of the loop (0..1)
    act: [0, 0, 0, 0], lap4: [0, 0, 0, 0],           // how hard each step is at work, in the chain and in the loop
    poke: [0, 0, 0, 0],                              // and how lately it was touched
    voice: 0, sing: 0, hum: 0, beat: 0,              // you were touched, the gramophone plays, its tremble, the loop's pulse
    busy: 0, live: 0,                                // how far the chain and the loop are on: their lights fade as you walk on
  };
  const { act, lap4, poke } = turn;
  let seen = 0;                                      // which stop of the table you are at (1 the chain, 2 the loop)
  let told = 0, toldFor = 0;                         // the step you touched, and for how much longer it has the word
  let leap = 0, leapt = 1;                           // Claude's jump to that step: how far, and how much of it is done
  function play(k) {
    told = k; toldFor = ctx.reduced ? 4 : 1;
    if (ctx.reduced) return;
    leap = claudeX(turn.c) + leap * (1 - easeIO(leapt)) - claudeX(FROM[k]); leapt = 0;
    clock.c = turn.c = FROM[k]; clock.l = LAPS[k] * LAP; poke[k] = 1;
    if (!k) turn.voice = 1;
  }
  function tick({ still, asked, chain, loop }, dt) {
    const here = chain ? 1 : loop ? 2 : 0;
    if (here && here !== seen) { seen = here; turn.a = 0; toldFor = 0; } else if (asked) seen = 0;
    turn.a += dt; toldFor -= dt; leapt = Math.min(1, leapt + dt / 0.42);
    turn.busy = damp(turn.busy, chain ? 1 : 0, still ? 999 : 8, dt); turn.live = damp(turn.live, loop ? 1 : 0, still ? 999 : 8, dt);
    clock.c = chain ? clock.c + dt : asked || loop ? 0 : clock.c;
    clock.l = turn.live > 0.01 ? clock.l + dt * (toldFor > 0 ? 0.25 : 1) : 0;      // (the light lingers over the step you touched)
    turn.voice = damp(turn.voice, 0, 1.6, dt);
  }
  function work({ still, time }, dt) {
    const pose = still && toldFor > 0, { busy, live } = turn;
    const c = turn.c = pose ? POSE[told] : still ? 4 : clock.c % LOOP;
    const lap = turn.lap = pose ? POSE_LAP[told] : still ? 0.55 : (clock.l / LAP) % 1;
    turn.beat = live * (0.5 + 0.5 * Math.cos(lap * Math.PI * 2 - 4.4));
    if (still) for (let k = 0; k < 4; k++) act[k] = busy * (!pose ? 0.8 : k === told ? 1 : 0);
    else {
      act[0] = busy * win(c, 0.05, 0.95, 0.2); act[1] = busy * win(c, 1.4, 2.5, 0.25);
      act[2] = busy * win(c, 3.45, 4.75, 0.3); act[3] = busy * win(c, 5.25, 7.1, 0.3);
    }
    lap4[0] = win(lap, -0.05, 0.2, 0.12) + win(lap, 0.95, 1.2, 0.12); lap4[1] = win(lap, 0.27, 0.45, 0.12); lap4[3] = win(lap, 0.55, 0.85, 0.12);
    for (let k = 0; k < 4; k++) poke[k] = damp(poke[k], 0, 1.8, dt);
    turn.sing = Math.max(act[3], live * (0.75 + 0.25 * poke[3])); turn.hum = Math.sin(time * 15) * 0.5 + 0.5;
  }

  // ---- what can be touched
  const v = new Vector3();
  const steps = $$('.ail-steps', el).map((ol) => $$('li', ol).map((li) => li.textContent));
  const label = (k, s) => `${(steps[s] || [])[k] || 'This step'}: play it from here`;
  const say = touch.spot({ at: () => v.set(bubble.x, bubble.y, bubble.z), w: 1.5, h: 1.25, label: 'Say something', tap: () => play(0) });
  const tap = (p, k, h, text) => {
    const s = touch.spot({ at: () => v.set(p.x, TOP + h / 2, p.z), w: p.base, h, label: text, tap: () => play(k) });
    s.p = p;
    return s;
  };
  const padTap = tap(pad, 1, 1.6, label(1, 0)), bulbTap = tap(bulb, 2, 1.65, label(2, 0)), hornTap = tap(horn, 3, 2.0, label(3, 0)), earTap = tap(ear, 1, 1.9, label(1, 1));
  const taps = [padTap, bulbTap, hornTap, earTap], hornLabels = [label(3, 0), label(2, 1)];
  const swell = (k, s) => 1 + 0.06 * s.hover + 0.12 * poke[k];

  // ---- how they move
  function you({ time, a, m, far }) {
    const { voice, hum, live } = turn, speaking = Math.max(act[0], live * (0.35 + 0.65 * lap4[0]), voice), b = backOut(span(a, 0.58, 0.82), 1.5);
    bubble.show = b > 0.02 ? 1 : 0;
    bubble.x = nodeX(0, m) + far; bubble.y = TOP + 1.12 + 0.05 * Math.sin(time * 1.3) + 0.06 * say.hover - 0.5 * (1 - b); bubble.z = 0.25;
    bubble.w = 1.5 * b * (1 + 0.07 * act[0] + 0.05 * speaking * hum + 0.08 * say.hover);
    bubble.turn = 0.03 * Math.sin(time * 0.9) + 0.03;
    speech.visible = b > 0.05;
    speech.position.set(bubble.x, bubble.y + 0.075 * bubble.w, bubble.z);
    speech.quaternion.copy(ctx.camera.quaternion); speech.rotateZ(bubble.turn); speech.translateZ(0.02);
    speech.scale.setScalar(Math.max(0.01, bubble.w / 1.5));
    for (let k = 0; k < 9; k++) {
      const env = 1 - Math.abs(k - 4) / 5.4, dance = 0.5 + 0.5 * Math.sin(time * (9 + (k % 3) * 2.3) + k * 1.9);
      bars[k].scale.y = 0.09 + env * (0.24 + 0.06 * Math.sin(time * 2 + k) + 0.42 * Math.max(speaking, say.hover) * dance);
    }
  }
  // the notepad and the bulb fold down as the ear stands up in the notepad's place, and the horn comes close
  function instruments({ still, time, a, m, far }) {
    const { sing, hum, live } = turn;
    const padUp = backOut(span(a, 0.66, 0.88), 1.5) * (1 - easeIO(span(m, 0.02, 0.3)));
    stand(pad, padUp, pad.base * swell(1, padTap) * (1 + 0.09 * act[1]));
    pad.x = nodeX(1, m) + far; pad.y = TOP; pad.z = 0.1; pad.turn = still ? 0 : act[1] * 0.03 * Math.sin(time * 17);
    stand(ear, backOut(span(m, 0.16, 0.62), 1.4), ear.base * swell(1, earTap) * (1 + 0.06 * live * lap4[1]));
    ear.x = nodeX(1, m) + far; ear.y = TOP; ear.z = -0.06; ear.turn = 0.05 * live * lap4[1];
    const bulbUp = backOut(span(a, 0.73, 0.93), 1.5) * (1 - easeIO(span(m, 0.05, 0.38)));
    stand(bulb, bulbUp, bulb.base * swell(2, bulbTap) * (1 + 0.13 * act[2] * (0.75 + 0.25 * Math.sin(time * 6))));
    bulb.x = nodeX(2, m) + far; bulb.y = TOP + (0.14 + 0.05 * Math.sin(time * 1.1)) * bulb.up; bulb.z = 0.05;
    stand(horn, backOut(span(a, 0.8, 0.98), 1.5), horn.base * swell(3, hornTap) * (1 + 0.07 * act[3] + 0.025 * sing * hum));
    horn.x = nodeX(3, m) + far; horn.y = TOP; horn.z = 0; horn.turn = 0.022 * sing * Math.sin(time * 9);
  }
  // where on the table Claude is, c seconds into the chain
  function claudeX(c) {
    const one = easeIO(span(c, 1.0, 1.5)), two = easeIO(span(c, 2.6, 3.35)), home = easeIO(span(c, 7.2, 7.95));
    return lerp(lerp(lerp(STOPS[0], STOPS[1], one), STOPS[2], two), STOPS[0], home);
  }
  // he hops in from where his stack went, runs down the chain, and leaves before the others come. Touched, he jumps to that step
  function courier({ still, time, a, m, far }) {
    const { c } = turn, one = span(c, 1.0, 1.5), two = span(c, 2.6, 3.35), home = span(c, 7.2, 7.95);
    const runX = claudeX(c) + leap * (1 - easeIO(leapt)), jump = Math.min(1, Math.abs(leap)) * Math.sin(Math.PI * leapt);
    const hops = 0.5 * Math.sin(Math.PI * one) + 0.42 * Math.abs(Math.sin(Math.PI * 2 * two)) + 0.36 * Math.abs(Math.sin(Math.PI * 3 * home));
    const runY = Math.max(hops, 0.55 * jump) + 0.05 * act[1] * Math.abs(Math.sin(time * 11)) + 0.15 * act[3] * Math.abs(Math.sin(time * 5.2));
    const leans = -0.16 * Math.sin(Math.PI * one) - 0.12 * Math.sin(Math.PI * two) + 0.12 * Math.sin(Math.PI * home) + 0.1 * act[0];
    const runTurn = leans + 0.05 * act[1] * Math.sin(time * 13) + 0.05 * act[2] * Math.sin(time * 1.5) + 0.08 * act[3] * Math.sin(time * 5.2);
    const come = span(a, 0.6, 1), go = easeIO(span(m, 0, 0.42)), x = lerp(lerp(AWAY, runX, easeOut(come)), AWAY, go);
    claude.show = smooth(come / 0.15) * (1 - smooth((go - 0.82) / 0.16));
    claude.x = x + far; claude.z = NEAR;
    claude.y = TOP * smooth(span(x, table.edge - 0.5, table.edge + 0.05)) + (still ? 0 : runY * (1 - go))
      + 0.75 * Math.abs(Math.sin(Math.PI * 3 * come)) * (1 - 0.4 * come) + 0.6 * Math.abs(Math.sin(Math.PI * 3 * go));
    claude.w = claude.base * (1 + 0.05 * act[2] * Math.sin(time * 2));
    claude.turn = still ? 0 : runTurn + 0.2 * Math.sin(Math.PI * go) - 0.12 * Math.sin(Math.PI * come);
    claude.up = claude.show;
  }
  function theFour({ still, time, m, far }) {
    const sway = still ? 0 : turn.live;
    for (const { k, p } of four) {
      const n = k - 1;
      stand(p, backOut(span(m, 0.52 + n * 0.08, 0.76 + n * 0.08), 1.5));
      p.x = SEATS[0] + n * SEATS[1] + far; p.z = n % 2 ? 0.34 : 0;
      p.y = TOP + sway * (0.13 + 0.17 * poke[3]) * Math.abs(Math.sin(time * 5.2 + k * 0.8)); p.turn = sway * 0.05 * Math.sin(time * 5.2 + k * 0.8);
    }
  }
  function shadows(far) {
    for (const { p, m } of feet) {
      const lift = Math.max(0, p.y - TOP), x = p.x - far;
      m.visible = p.up > 0.02 && p.show > 0 && x > table.edge;
      if (!m.visible) continue;
      m.position.x = x; m.position.z = p.z + 0.02;
      m.scale.set(p.w * (1.25 + lift * 0.3), p.w * 0.5, 1);
      m.material.uniforms.uOpacity.value = 0.5 * Math.min(1, p.up) * Math.max(0, 1 - lift * 0.8);
    }
  }

  return {
    turn, steps, nodeX, bubble, pad, bulb, horn, ear, claude,
    tick,
    update(now, dt) {
      work(now, dt);
      you(now); instruments(now); courier(now); theFour(now); shadows(now.far);
      say.on = now.ready;
      for (const s of taps) s.on = now.ready && s.p.up > 0.9;
      hornTap.label(hornLabels[now.loop ? 1 : 0]);
    },
    hide() { speech.visible = false; say.on = false; for (const s of taps) s.on = false; },
    leave() { seen = 0; clock.c = 0; leapt = 1; turn.busy = turn.live = turn.voice = 0; poke.fill(0); },
    dispose() {
      for (const p of [...onTable, bubble]) p.drop();
      ctx.scene.remove(speech);
      textures.release(bubbleUrl);
      keep.free();
    },
  };
}
