// What happens when. Bars as in the song: bar 0 is the first, 16 steps each, 90 BPM.
const BAR = 8 / 3; export const at = (bar, step = 0) => bar * BAR + step * BAR / 16;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ramp = (t, a, b) => clamp((t - a) / (b - a)), ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;

// tall: height against the sitting figure, Marcus and Leon. drop: how much of it hangs below the floor line (figures drawn to the knee). foot: the tapping shoe on the picture: middle x, y from below, reach
export const POSES = {
  sit: { sheet: 'men-a', tall: [1, 1], drop: 0, foot: [[.79, .04, .20], [.88, .04, .20]], head: [[.485,.80],[.53,.80]] },
  ear: { sheet: 'men-a', tall: [1.07, .96], drop: 0, foot: [[.78, .17, .20], [.69, .05, .20]], head: [[.41,.79],[.47,.80]] },
  cross: { sheet: 'men-a', tall: [1.06, .98], drop: 0, foot: [[.45, .33, .20], [.15, .13, .24]], head: [[.40,.80],[.47,.81]] },
  heart: { sheet: 'men-b', tall: [1.05, 1], drop: 0, foot: [[.85, .13, .20], [.62, .05, .20]], head: [[.43,.80],[.57,.81]] },
  floor: { sheet: 'men-b', tall: [1.02, .93], drop: 0, foot: [[.86, .13, .20], [.75, .05, .20]], head: [[.53,.78],[.53,.79]] },
  point: { sheet: 'men-b', tall: [1.09, 1.06], drop: 0, foot: [[.80, .04, .22], [.70, .04, .22]], head: [[.50,.80],[.45,.84]] },
  away: { sheet: 'men-c', names: ['m-away2', 'l-away2'], tall: [1.06, 1.0], drop: 0, foot: [[.69, .04, .20], [.65, .06, .22]], head: [[.41,.80],[.47,.80]] },
  lean: { sheet: 'men-c', names: ['m-lean2', 'l-lean2'], tall: [1.07, 1.04], drop: 0, foot: [[.55, .06, .20], [.45, .05, .20]], head: [[.72,.80],[.33,.84]] },
  stand: { sheet: 'men-c', tall: [1.09, 1.12], drop: 0, foot: [[.80, .03, .20], [.72, .03, .20]], head: [[.46,.86],[.50,.86]] },
  sing: { sheet: 'men-d', names: ['m-sing2', 'l-sing2'], tall: [1.02, .97], drop: 0, foot: [[.79, .20, .20], [.20, .08, .22]], head: [[.40,.80],[.60,.81]] },
};
export const CUP = 'men-d';
export const YOUNG = {
  lean: { sheet: 'young', names: ['m94c', 'l94'], tall: [1.06, 1.10], drop: [.05, .17], head: [[.74, .85], [.24, .86]] },
  ear: { sheet: 'young', names: ['m94-ear', 'l94-ear'], tall: [1.07, 1.12], drop: [.06, .06], head: [[.42, .84], [.49, .86]] },
};
export const OLD = Object.keys(POSES);

// both men, always together, on the first word of a line
const GESTURES = [
  [0, 'sit'], [14.67, 'ear'], [17.23, 'cross'], [20.34, 'sit'], [26.68, 'ear'], [29.86, 'sit'], [31.97, 'cross'], [34.50, 'away'], [37.01, 'heart'], [40.68, 'cross'], [42.65, 'floor'], [45.59, 'ear'], [48.02, 'point'], [50.52, 'cross'], [52.50, 'sit'],
  [76.99, 'away'], [79.02, 'sit'], [80.04, 'heart'], [84.48, 'cross'], [86.64, 'heart'], [88.01, 'point'], [89.59, 'ear'], [90.63, 'cross'], [93.31, 'ear'], [94.71, 'point'], [95.96, 'away'], [97.83, 'floor'], [98.68, 'heart'], [101.36, 'cross'], [103.98, 'away'], [105.25, 'floor'], [106.71, 'heart'], [109.36, 'point'],
  [112.0, 'sit'], [114.60, 'stand'], [117.36, 'away'], [118.6, 'sit'],
  [172.4, 'sit'], [174.69, 'cross'], [178.66, 'away'], [180.1, 'sit'], [182.52, 'ear'], [184.3, 'sit'], [186.68, 'heart'], [188.31, 'cross'], [189.6, 'sit'], [191.94, 'floor'], [199.95, 'ear'], [201.31, 'away'], [202.8, 'sit'],
  [205.2, 'sing'], [226.6, 'sit'], [227.28, 'stand'], [234.65, 'sit'],
].filter(([, p]) => POSES[p]);
// the two at twenty-five: the old gesture comes from here, one hand on the headphone
const SINGING = [[0, 'lean'], [59.3, 'ear'], [65.2, 'lean'], [69.9, 'ear'], [72.6, 'lean'], [100, 'ear'], [124.5, 'lean'], [129.2, 'ear'], [136.6, 'lean']].filter(([, p]) => YOUNG[p]);
const HOOKS = [[20, 27], [44, 51]];                                  // the bar of the pickup, the bar in which the tape clicks
const REST = [[11, 4, 11, 15], [20, 4, 20, 8.5], [27, 12.3, 28, 8], [67, 6, 68, 0], [69, 6, 69, 10], [71, 7, 71, 12], [76, 0, 76, 8]];

export function plan(N) {
  // how long the soul record has been turning, up to every chop
  const turned = []; { let sum = 0; for (const [t, d] of N.parts.loop) { turned.push(sum); sum += d; } }
  const played = (t) => { const n = N.last('loop', t); return n ? turned[n.i] + Math.min(n.age, n.d) : 0; };
  const nod = (t) => { let v = 0; for (const p of ['kick', 'machine_1994/kick']) { const n = N.last(p, t); if (n) v = Math.max(v, n.v * (n.age < .045 ? n.age / .045 : Math.exp(-(n.age - .045) / .10))); } return v; };
  const swing = (t) => {                                             // the door opens just before every snare and shuts exactly on it
    let o = 0, a = 9; for (const p of ['door', 'door/ghost']) { const n = N.next(p, t), l = N.last(p, t); if (n && n.wait < .24) o = Math.max(o, (p === 'door' ? .95 : .35) * Math.sin(Math.PI * clamp(1 - n.wait / .24)) ** .7); if (l) a = Math.min(a, l.age + (1 - l.v) * .2); }
    return [o, Math.exp(-a / .10)];
  };
  const G = GESTURES;
  const speak = (t, who) => { const l = N.line(t, .16, who); return l ? ramp(t, l.from - .02, l.from + .10) * (1 - ramp(t, l.to, l.to + .16)) : 0; };
  const BLINKS = [at(8, 12), at(10, 0), at(11, 4), at(13, 14), at(16, 0), at(19, 12), at(29, 0), at(33, 0), at(37, 0), at(42, 0), at(45, 0), at(66, 0), at(70, 0), at(73, 0), at(77, 0), at(81, 0), at(85, 0)];
  const E0 = at(89, 13), E1 = at(90, 5);                              // the long blink: when the eyes open again, everybody has gone
  return {
    door: { x: .5073, top: .2031, bottom: .4795, w: .0615 },
    leon: .94,
    at(t, enter) {
      const s = { nod: nod(t), nodLate: nod(t - .055), jerk: 0, pin: 0, slam: 0, tick: 0, clap: N.hit('claps', t, .07), sing: [0, 0] }, bar = t / BAR;
      const tape = N.hit('tape_1994', t, .22), [open, shut] = swing(t), hook = HOOKS.find(([a, b]) => t > at(a, 8.5) && t < at(b, 12)) , click = HOOKS.find(([a, b]) => t >= at(b, 12) && t < at(b + 1, b === 27 ? 12 : 24));
      s.end = ramp(t, E0, E1); s.gone = t > (E0 + E1) / 2;
      { const c = N.last('clock', t); if (c && c.age < .3) s.tick = Math.exp(-c.age / .05) * (c.i % 2 ? 1 : -1); }
      { const c = N.last('bird_noises/cough', t); s.cough = c && c.age < .8 ? Math.exp(-c.age / .16) * Math.sin(c.age * 42) : 0; }
      ['old_marcus', 'old_leon'].forEach((p, i) => { const n = N.last(p, t); if (n && n.age < n.d + .25) s.sing[i] = ramp(n.age, 0, .08) * (1 - ramp(n.age, n.d, n.d + .25)); });
      s.hall = .82 + .25 * tape + .10 * N.hit('keys', t, .3); s.slam = shut * .10 * Math.max(0, Math.sin(Math.min(9, (N.last('door', t)?.age ?? 9)) * 38));            // it bounces once in its frame
      // light and world
      s.door = open; s.light = clamp(open * .95 + shut * .35 + .05 + tape * .10 + N.hit('strings', t, .8) * .28); s.reveal = 0; s.dusk = 0; s.kids = 1; s.young = SINGING.findLast(([a]) => a <= t)[1]; s.people = 1; s.men = 1;
      if (hook) { const first = N.last('bird', t), n0 = N.count('bird', at(hook[0], 8)); let r = 0; const step = [.10, .08, .07, .10, .08, 1.2]; step.forEach((v, i) => { const q = N.parts.bird[n0 + i]; if (q) r += v * ease((t - q[0]) / (i === 5 ? .30 : .12)); }); s.reveal = r; s.light = clamp(.75 + .25 * N.hit('keys', t, .3) + r * .1); s.door = clamp(r * 3); }
      const lol = N.last('gallery', t), laugh = lol && lol.age < 1.42 ? 1 - ramp(lol.age, 1.3, 1.42) : 0; s.laugh = 0;
      if (laugh) { s.reveal *= 1 - laugh; s.laugh = laugh; s.light = .5; }
      if (t >= at(53, 8) && t < at(56, 8)) { const n = N.last('scratches', t), k = N.count('scratches', t); s.reveal = k % 2 === 0 || n.age > .42 ? 1.6 : 0; s.jerk = n ? (k % 2 ? 1 : -1) * Math.exp(-n.age / .05) : 0; s.light = .9; }
      if (t >= at(77) && t < at(92)) { s.dusk = .15 * ramp(t, at(77), at(77.5)) + .25 * ramp(t, at(79), at(79.4)) + .60 * ramp(t, at(81, 8), at(81, 9)) - .55 * ramp(t, at(84, 12), at(85, 8)); s.light = clamp(.45 + .3 * s.dusk + .15 * N.hit('machine_1994/snare', t, .15) + .2 * N.hit('keys_1994', t, .4)); s.door = .8; if (t > at(85)) s.light = mix(s.light, .18, ramp(t, at(85), at(85.5))); }
      if (s.gone) { const home = ramp(t, at(91, 6), at(91, 11)); s.light = .55 + .45 * ease(home); s.dusk = .10 + .75 * ease(home); s.door = 1; s.men = 0; s.people = 0; s.reveal = 0; }
      s.empty = s.gone ? 1 : 0; s.cups = t > at(62) ? 1 : 0; s.chairs = 1;
      // the soul record turns the fan
      const p = played(t); s.fanAngle = p * 5.2 + N.count('loop', t) * .22; { const l = N.last('loop', t); s.fanSpeed = l && l.age < l.d ? 1 : 0; }
      s.thump = N.hit('bass', t, .10); s.rain = Math.max(N.hit('typewriter', t, .06), N.hit('machine_1994/hat', t, .05)); { const k = N.last('keys', t), b = N.last('bass', t); s.press = [k ? clamp(((k.pitch ?? 60) - 48) / 30) : 0, k && k.age < k.d + .1 ? Math.exp(-k.age / .5) : 0, b ? clamp(((b.pitch ?? 40) - 30) / 26) : 0, b ? Math.exp(-b.age / .22) : 0]; }
      { const n = N.next('bass', t), l = N.last('bass', t); s.foot = n && n.wait < .30 ? Math.sin(Math.PI * clamp(1 - n.wait / .30) ** .7) : 0; if (l && l.age < .05) s.foot = 0; }
      // the men
      let i = G.length - 1; while (i > 0 && G[i][0] > t) i--; s.pose = G[i][1]; s.pop = Math.exp(-(t - G[i][0]) / .055); if (click && POSES.lean) { s.pose = 'lean'; s.pop = Math.exp(-(t - at(click[1], 12)) / .055); }
      s.heads = ['marcus', 'leon'].map((p, i) => { const q = N.last(`crane_as_${p}`, t), own = q && q.age < .3 ? Math.exp(-q.age / .07) * .055 * (q.i % 2 ? 1 : -.6) : 0; return .055 * N.hit('kick', t, .09) + own - s.sing[i] * .10 + .03 * Math.sin(t * .55 + 1); });
      s.frozen = REST.some(([a, b, c, d]) => t >= at(a, b) && t < at(c, d));
      { const l = N.now('bird', t)[0]; s.mouth = l ? ramp(l.age, 0, .05) * (1 - ramp(l.age, l.d - .06, l.d)) * (l.d > .4 ? 1 : .75) : 0; s.hold = l && l.d > .7 ? 1 : 0; const q = N.line(t, .4, 'bird'); s.leanIn = q ? ramp(t, q.from, q.from + .3) * (1 - ramp(t, q.to + .1, q.to + .4)) : 0; }
      s.beat94 = Math.sin(N.beat(t) * Math.PI); s.beak = hook ? ramp(t, at(hook[0], 9), at(hook[0], 11)) : t > at(77) - .3 && t < at(85) ? 1 : t > at(91, 2) ? ramp(t, at(91, 2), at(91, 5)) : 0; if (laugh) s.beak *= 1;
      s.pin = t > at(45) && t < at(56, 8) ? .5 + .5 * N.hit('kick', t, .12) : hook ? .3 : 0;
      s.turn = ease(ramp(t, at(76, 4), at(77, 0)));
      // her, the judge
      const cr = N.last('typewriter', t); s.keyHit = N.hit('typewriter', t, .045); s.keySide = cr ? (cr.i % 2 ? 1 : -1) * Math.exp(-cr.age / .07) : 0; s.crane = s.gone ? 0 : 1; s.craneTurned = t > at(88) - .1;
      s.judge = Math.max(ramp(t, at(42) - .10, at(42) + .04) * (1 - ramp(t, at(44, 7), at(44, 9.5))), ramp(t, at(85, 0), at(85, 4)) * (1 - ramp(t, at(87, 13), at(88, 0)))); { const l = N.now('judge', t)[0]; s.judgeTalk = l ? Math.sin(Math.PI * clamp(l.age / l.d)) : 0; }
      { const g = t - at(42); s.gavel = g > -.30 && g < 1.3 ? 1 : 0; s.gavelAngle = g < 0 ? -.75 * Math.sin(Math.PI * clamp(1 + g / .30)) ** .8 : .06 * Math.exp(-g / .08) * Math.sin(g * 60); }
      const m = speak(t, 'marcus'), l = speak(t, 'leon'); s.pull = clamp(l - m, -1, 1);
      s.words = hook || (t > at(77) - 1.2 && t < at(85) - .1) || (t > at(52, 14) && t < at(56, 9)) ? 'sheet' : 'type'; if (laugh > .5) s.words = 'sheet'; s.paper = s.gone ? 0 : hook ? Math.max(ramp(t, at(hook[0], 9), at(hook[0], 11)), 0) : 1;
      // lids
      const lid = [1, 1]; for (const b of BLINKS) { const a = t - b; if (a > -.07 && a < .16) { const v = a < 0 ? 1 + a / -.07 * 0 - (1 + a / .07) : a / .16; lid[0] = Math.min(lid[0], v); lid[1] = Math.min(lid[1], v); } }
      lid[1] = Math.min(lid[1], 1 - .27 * m); lid[0] = Math.min(lid[0], 1 - .27 * l);
      if (s.judge > .3) { lid[0] = Math.max(lid[0], .97); lid[1] = Math.max(lid[1], .97); }
      if (t > E0 - .2) { const v = t < (E0 + E1) / 2 ? 1 - ease(ramp(t, E0 - .2, E0 + .12)) : ease(ramp(t, E1 - .25, E1 + .35)); lid[0] = Math.min(lid[0], v); lid[1] = Math.min(lid[1], v); }
      // her head: it creeps closer while she sings and in every silence, and is back at once when somebody speaks
      s.zoom = 1; s.tilt = s.cough * .012; if (hook) s.zoom = 1 + .075 * ease(ramp(t, at(hook[0], 12), at(hook[1], 12))); else for (const [a, b, c, d] of REST) if (t >= at(a, b) && t < at(c, d)) s.zoom = 1 + .035 * ramp(t, at(a, b), at(c, d)); if (t >= at(77) && t < at(85)) s.zoom = 1 + .035 * ease(ramp(t, at(77), at(84))); if (s.gone) s.zoom = 1 + .06 * ease(ramp(t, E1, at(93)));
      if (hook) s.tilt += .010 * Math.sin(N.beat(t) * Math.PI / 4); s.guests = hook === HOOKS[1] && t > at(45, 4) ? 1 : 0; s.sink = s.guests ? 1 - ease(ramp(t, at(45, 4), at(45, 8))) : laugh ? 1 - ramp(lol.age, 0, .10) : 0;
      s.lids = lid; s.rim = 1;
      // the cloth over the cage: thrown over the song before, over the room at the beginning, over the recess
      const over = (a, b) => (a === null ? 1.35 : mix(-.35, 1.35, ease(ramp(t, a, a + .32)))) , up = (e, b) => mix(e, -.35, ramp(t, b, b + .42) ** 1.6);
      let e = -.35; if (t < 7.6) e = up(1.35, 6.95); const r0 = at(56, 8), r1 = at(64, 13); if (t >= r0 - .02 && t < r1 + .5) e = Math.max(e, up(over(r0 - .02), r1)); 
      s.coverFalling = false; if (enter < 1) { s.coverFalling = enter < .05; const x = enter < .05 ? mix(-.35, 1.35, ease(enter / .045)) : mix(1.35, -.35, ramp(enter, .400, .434) ** 1.6); e = Math.max(e, x); }
      s.cover = e; s.coverUp = 0; const recess = t >= r0 && t < r1 + .5; s.coverGlow = recess ? .56 + .40 * tape : .72; { const b = N.last('bass', t); s.ripple = b && b.pitch !== null ? b.v * Math.exp(-b.age / .45) * (recess ? 1 : .35) : 0; s.rippleAt = b && b.pitch !== null ? clamp((b.pitch - 34) / 32) : .5; }
      { const v = N.last('vending', t), on = v && v.d > 1 && v.age < v.d; s.machine = recess ? .50 * ramp(t, r0 + .3, r0 + .8) + .55 * N.hit('vending', t, .30) + (on ? .22 + .06 * Math.sin(t * 23) : 0) : 0; } s.holes = e > 1 && !recess ? 1 : 0;
      s.shades = recess ? recessShades(t) : [{ sheet: 'men-a', name: 'sit', x: -.30, tall: .80, a: .8 }, { sheet: 'men-a', name: 'sit', x: .30, tall: .80, a: .8 }];
      return s;
    },
  };
  // behind the cloth: Pruitt goes to the machine, three coins, waits, two beeps, holds the cup under it as long as it pours, comes back and holds it out before he is asked.
  // Bell sits and fidgets on the bass; what the one does at the machine the other does on his chair
  function recessShades(t) {
    const go = ease(ramp(t, at(58, 0), at(59, 0))), back = ease(ramp(t, 171.40, 172.15)), step = (N.last('bass', t)?.age ?? 9), bob = Math.exp(-step / .12) * .014 * (go < 1 && go > 0 || back > 0 && back < 1 ? 1 : .25);
    const M = [[0, 'sit'], [158.35, 'cross'], [161.53, 'ear'], [163.34, 'floor'], [165.20, 'cross'], [166.95, 'heart'], [169.34, 'ear'], [170.53, 'sit']].filter(([, n]) => n !== 'floor' && n !== 'heart' || POSES[n]).findLast(([v]) => v <= t)[1], pour = t > 166.0, served = t > 171.40;
    const m = t > 171.75 ? { sheet: 'men-d', name: 'cup', x: -.17, tall: .98 } : { sheet: POSES[M].sheet, name: M, x: -.24, tall: .85 * POSES[M].tall[0] };
    const l = t < at(57, 8) ? { sheet: 'men-a', name: 'sit', x: .24, tall: .82 } : served ? { sheet: 'men-d', name: 'cup', x: mix(.20, .115, back), tall: .95 + bob } : pour ? { sheet: 'men-d', name: 'cup', x: .185, tall: .95, flip: true } : t > 161.53 && t < 165.20 ? { sheet: 'men-c', name: 'lean2', x: .19, tall: .93, flip: true } : { sheet: 'men-c', name: 'stand', x: mix(.13, .20, go), tall: .95 + bob };
    return [{ ...m, a: .92 }, { ...l, a: .92 }];
  }
}
