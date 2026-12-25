// Listening at the walls, from the elevator. Every room loops a few of its liveliest seconds, cut when it was pressed,
// and the party goes on whether or not you are there: what you hear depends on the time, not on when you arrived. A
// low-pass filter is the wall, and it thins as the car comes level with a room. Opening the door opens the filter and
// starts the real recording at the second you were hearing. The elevator itself is made here too: its motor, a bell
// note for every floor, and its door.
const SLAB = 380, WALL = 1500, OPEN = 17000;   // between two floors, beside a room, the door open
const LAP = .7;            // seconds the end of one piece covers the start of the next
const NOTES = [0, 2, 4, 7, 9];                // the bells go down a pentatonic scale, floor by floor
const pieces = new Map();  // url -> Promise<AudioBuffer>

export function walls({ doors, scroller, stand, onHear, join }) {
  let ctx, out, rooms, hall, motor, timer, best = null, voices = new Map();
  let moved = 0, walked = 0, spot = [0, 0], top = 0, pace = 0, rang = 0;

  const piece = (url) => {
    const kept = pieces.get(url);
    if (kept) { pieces.delete(url); pieces.set(url, kept); }   // the one used last goes last
    else {
      pieces.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then((b) => ctx.decodeAudioData(b)).catch((e) => { pieces.delete(url); throw e; }));
      if (pieces.size > 24) pieces.delete(pieces.keys().next().value);
    }
    return pieces.get(url);
  };

  // What a room is playing now: which of its pieces, how far in, and which time around: a room with
  // one piece starts it again too.
  function now(door) {
    const span = door.clips[0].length - LAP;
    const beat = (Date.now() / 1000 + door.at * 7.3) / span;
    const lap = Math.floor(beat);
    return { lap, i: lap % door.clips.length, t: (beat % 1) * span };
  }

  async function sing(voice) {
    const { i, lap } = now(voice.door);
    if (voice.lap === lap) return;
    voice.lap = lap;
    const clip = voice.door.clips[i];
    let buffer;
    try { buffer = await piece(clip.url); } catch { /* This one stays quiet. */ }
    if (voices.get(voice.door) !== voice || voice.lap !== lap) return;
    if (!buffer) { voice.clip = null; if (voice.door === best) tell(); return; }
    const at = now(voice.door);
    if (at.lap !== lap) { voice.lap = -1; return; }
    const source = ctx.createBufferSource(), gain = ctx.createGain(), start = ctx.currentTime + .02;
    source.buffer = buffer;
    source.connect(gain).connect(voice.wall);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(1, start + LAP);
    voice.fade?.(start);
    source.start(start, at.t);
    voice.clip = { ...clip, start, offset: at.t };
    voice.fade = (when) => {
      gain.gain.cancelScheduledValues(when);
      gain.gain.setValueAtTime(gain.gain.value, when);
      gain.gain.linearRampToValueAtTime(0, when + LAP);
      source.stop(when + LAP + .05);
    };
    if (voice.door === best) tell();
  }

  const tell = () => onHear(best && { door: best, clip: voices.get(best)?.clip });
  const second = (clip) => clip.from + Math.min(clip.length, clip.offset + Math.max(0, ctx.currentTime - clip.start));

  // One room behind its own wall: two filters for the wall, and what a wall adds, the thump of the bass.
  function voiceOf(door) {
    const [wall, thick, thump] = [0, 0, 0].map(() => ctx.createBiquadFilter()), gain = ctx.createGain(), side = ctx.createStereoPanner?.();
    for (const f of [wall, thick]) { f.type = 'lowpass'; f.frequency.value = SLAB; f.Q.value = .4; }
    Object.assign(thump, { type: 'peaking' });
    thump.frequency.value = 95;
    thump.Q.value = .8;
    thump.gain.value = 4;
    gain.gain.value = 0;
    wall.connect(thick).connect(thump).connect(gain);
    (side ? gain.connect(side) : gain).connect(rooms);
    return { door, wall, thick, thump, gain, side, lap: -1 };
  }

  function round() {
    if (!ctx || document.hidden) return;
    const box = scroller.getBoundingClientRect();
    const ear = Math.max(box.top, Math.min(box.bottom, stand())), centre = box.left + box.width / 2;
    // Whichever you did last: pointed at a room, or walked on.
    const pointing = moved > walked;
    const heard = doors.map((door) => {
      const r = door.el.getBoundingClientRect(), half = r.height / 2;
      const far = Math.max(0, r.top - ear, ear - r.bottom) / box.height;
      const aside = Math.max(0, r.left - centre, centre - r.right) / box.width;
      const under = pointing && r.bottom > box.top && r.top < box.bottom && door.el.matches(':hover');
      return { door, side: (r.left + r.width / 2 - centre) / box.width, level: under ? 1 : Math.max(0, 1 - Math.abs(r.top + half - ear) / half),
        far: under ? -1 : far + aside * .4 + Math.abs(r.top + half - ear) / box.height * .12 };
    }).sort((a, b) => a.far - b.far).slice(0, 2).filter((x, i) => !i || x.far < .3);
    const was = best;
    best = heard[0]?.door ?? null;
    for (const [door, voice] of voices) {
      if (heard.some((x) => x.door === door)) continue;
      voice.gain.gain.setTargetAtTime(0, ctx.currentTime, .22);
      voice.fade?.(ctx.currentTime + .6);
      voices.delete(door);
    }
    heard.forEach(({ door, far, side, level }, i) => {
      let voice = voices.get(door);
      if (!voice) voices.set(door, voice = voiceOf(door));
      const open = i ? 0 : Math.min(1, level * 1.7);     // level with most of a room, not only with its very middle
      voice.gain.gain.setTargetAtTime(i ? .55 * (1 - far / .3) : .84 + .16 * open, ctx.currentTime, .3);
      for (const f of [voice.wall, voice.thick]) f.frequency.setTargetAtTime(SLAB * (WALL / SLAB) ** open, ctx.currentTime, .35);
      voice.side?.pan.setTargetAtTime(Math.max(-.6, Math.min(.6, side * 1.4)), ctx.currentTime, .3);
      sing(voice);
    });
    if (best !== was) tell();
    // The motor works as hard as the page moves.
    const y = scroller.scrollTop;
    pace += (Math.min(1, Math.sqrt(Math.abs(y - top) / .18 / 1500)) - pace) * .5;
    top = y;
    motor?.run(pace);
  }

  const noise = (seconds, shape) => {
    const buffer = ctx.createBuffer(2, ctx.sampleRate * seconds, ctx.sampleRate);
    for (const c of [0, 1]) { const d = buffer.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * shape(i / d.length); }
    return buffer;
  };
  // A low hum in the cable and air going past the car, both silent while it stands.
  function engine() {
    const hum = ctx.createOscillator(), soft = ctx.createBiquadFilter(), loud = ctx.createGain();
    const air = ctx.createBufferSource(), band = ctx.createBiquadFilter(), rush = ctx.createGain();
    hum.type = 'sawtooth';
    hum.frequency.value = 46;
    soft.frequency.value = 170;
    air.buffer = noise(3, () => 1);
    air.loop = true;
    band.type = 'bandpass';
    band.frequency.value = 210;
    band.Q.value = .7;
    loud.gain.value = rush.gain.value = 0;
    hum.connect(soft).connect(loud).connect(out);
    air.connect(band).connect(rush).connect(out);
    hum.start();
    air.start();
    return {
      run(pace) {
        const at = ctx.currentTime;
        loud.gain.setTargetAtTime(pace * .26, at, .25);
        rush.gain.setTargetAtTime(pace * .2, at, .25);
        hum.frequency.setTargetAtTime(46 + pace * 26, at, .4);
        band.frequency.setTargetAtTime(210 + pace * 320, at, .4);
      },
    };
  }
  function strike(pitch, loud, long, when = ctx.currentTime) {
    for (const [k, share] of [[1, 1], [2.005, .3], [3.01, .05]]) {
      const tone = ctx.createOscillator(), gain = ctx.createGain();
      tone.frequency.value = pitch * k;
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(loud * share, when + .014);
      gain.gain.exponentialRampToValueAtTime(1e-4, when + long / k ** .6);
      gain.connect(out);
      tone.connect(gain).connect(hall);
      tone.start(when);
      tone.stop(when + long + .05);
    }
  }
  // The car passes a floor. `down` is 0 at the top and 1 in the cellar.
  function bell(down) {
    if (!ctx || ctx.currentTime - rang < .45) return;
    rang = ctx.currentTime;
    const step = Math.round((1 - down) * 13);
    strike(165 * 2 ** ((Math.floor(step / 5) * 12 + NOTES[step % 5]) / 12), .05, 1.9);
  }
  // Two leaves slide apart and meet the frame.
  function slide() {
    const at = ctx.currentTime, air = ctx.createBufferSource(), band = ctx.createBiquadFilter(), gain = ctx.createGain();
    air.buffer = noise(.7, () => 1);
    band.type = 'bandpass';
    band.Q.value = 1.4;
    band.frequency.setValueAtTime(420, at);
    band.frequency.exponentialRampToValueAtTime(1300, at + .5);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(.1, at + .09);
    gain.gain.linearRampToValueAtTime(.035, at + .42);
    gain.gain.linearRampToValueAtTime(0, at + .56);
    air.connect(band).connect(gain).connect(ctx.destination);
    air.start(at);
    const thud = ctx.createOscillator(), low = ctx.createGain();
    thud.frequency.setValueAtTime(96, at + .5);
    thud.frequency.exponentialRampToValueAtTime(44, at + .68);
    low.gain.setValueAtTime(0, at + .5);
    low.gain.linearRampToValueAtTime(.2, at + .51);
    low.gain.exponentialRampToValueAtTime(1e-3, at + .78);
    thud.connect(low).connect(ctx.destination);
    thud.start(at + .5);
    thud.stop(at + .8);
  }

  const point = (e) => { if (e.pointerType === 'mouse' && (e.clientX !== spot[0] || e.clientY !== spot[1])) { spot = [e.clientX, e.clientY]; moved = performance.now(); } };
  const walk = () => { walked = performance.now(); };
  scroller.addEventListener('pointermove', point, { passive: true });
  scroller.addEventListener('scroll', walk, { passive: true });

  function start() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || ctx) return !!ctx;
    ctx = new Audio();
    ctx.resume?.();
    if (navigator.audioSession) navigator.audioSession.type = 'playback';   // an iPhone's silent switch is for ringing
    out = ctx.createGain();
    out.gain.value = .9;
    const lid = ctx.createDynamicsCompressor();   // two loud rooms at once stay under the ceiling
    for (const [k, v] of [['threshold', -6], ['knee', 6], ['ratio', 20], ['attack', .003]]) lid[k].value = v;
    out.connect(lid).connect(ctx.destination);
    // The stairwell answers.
    const wet = ctx.createGain(), echo = ctx.createConvolver();
    hall = ctx.createBiquadFilter();
    hall.type = 'highpass';
    hall.frequency.value = 150;
    echo.buffer = noise(1.7, (t) => (1 - t) ** 3.2);
    wet.gain.value = .3;
    hall.connect(echo).connect(wet).connect(out);
    // What comes through a wall is quieter than the record on the player.
    rooms = ctx.createGain();
    rooms.gain.value = .4;
    rooms.connect(out);
    rooms.connect(hall);
    motor = engine();
    walked = performance.now();
    [top, pace, rang] = [scroller.scrollTop, 0, 0];
    timer = setInterval(round, 180);
    round();
    return true;
  }

  // Everything fades: behind an opened door it opens first, so the real recording can take over.
  function stop(open = false) {
    if (!ctx) return;
    clearInterval(timer);
    const [old, from] = [ctx, ctx.currentTime];
    if (open) slide();
    for (const [door, voice] of voices) {
      if (open && door !== best) voice.gain.gain.setTargetAtTime(0, from, .1);
      else if (open) {
        for (const f of [voice.wall, voice.thick]) {
          const now = f.frequency.value;
          f.frequency.cancelScheduledValues(from);
          f.frequency.setValueAtTime(now, from);
          f.frequency.exponentialRampToValueAtTime(OPEN, from + 1.4);
        }
        voice.thump.gain.setTargetAtTime(0, from, .2);
        voice.side?.pan.setTargetAtTime(0, from, .2);
      }
    }
    out.gain.setValueAtTime(out.gain.value, from);
    if (open) {
      rooms.gain.setTargetAtTime(.56, from, .3);
      out.gain.setValueAtTime(.9, from + .7);
    }
    out.gain.linearRampToValueAtTime(0, from + (open ? 1.8 : .35));
    setTimeout(() => {
      old.close();
      if (navigator.audioSession && !ctx) navigator.audioSession.type = 'auto';
    }, open ? 2100 : 500);
    ctx = motor = null;
    voices = new Map();
    best = null;
    onHear(null);
  }

  // Into the room, at the second you were hearing.
  function open(clip = voices.get(best)?.clip) {
    if (!ctx || !clip) return false;
    const t = second(clip);
    stop(true);
    join(clip.file, t);
    return true;
  }

  const hidden = () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); };
  // Any recording that starts, from the dock, the lock screen or a door, ends the listening.
  const quiet = () => stop();
  document.addEventListener('visibilitychange', hidden);
  document.addEventListener('ao-tape-play', quiet);

  return {
    start, stop, open, bell,
    get on() { return !!ctx; },
    get best() { return best; },
    // The second a room is at, for its lights.
    at(door) { const clip = voices.get(door)?.clip; return ctx && clip ? { file: clip.file, t: second(clip) } : null; },
    playing(url) { const clip = best && voices.get(best)?.clip; return clip?.url === url ? clip : null; },
    end() {
      stop();
      scroller.removeEventListener('pointermove', point);
      scroller.removeEventListener('scroll', walk);
      document.removeEventListener('visibilitychange', hidden);
      document.removeEventListener('ao-tape-play', quiet);
    },
  };
}
