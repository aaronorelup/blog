// Listening at the walls. Every room loops a few of its liveliest seconds, cut when it was pressed, and the party goes
// on whether or not you are there: what you hear depends on the time, not on when you arrived. A low-pass filter is
// the wall. Opening the door opens the filter and starts the real recording at the second you were hearing.
const WALL = 480, OPEN = 17000;
const LAP = .7;            // seconds the end of one piece covers the start of the next
const pieces = new Map();  // url -> Promise<AudioBuffer>

export function walls({ doors, scroller, onHear, join }) {
  let ctx, wall, out, timer, best = null, voices = new Map(), closing = null;

  const piece = (url) => {
    if (!pieces.has(url)) {
      pieces.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then((b) => ctx.decodeAudioData(b)).catch((e) => { pieces.delete(url); throw e; }));
      if (pieces.size > 12) pieces.delete(pieces.keys().next().value);
    }
    return pieces.get(url);
  };

  // What a room is playing now: which of its pieces, and how far in.
  function now(door) {
    const span = door.clips[0].length - LAP;
    const beat = (Date.now() / 1000 + door.at * 7.3) / span;
    return { i: Math.floor(beat) % door.clips.length, t: (beat % 1) * span };
  }

  async function sing(voice) {
    const { i, t } = now(voice.door);
    if (voice.i === i) return;
    voice.i = i;
    const clip = voice.door.clips[i];
    let buffer;
    try { buffer = await piece(clip.url); } catch { voice.quiet = true; return; }
    if (voices.get(voice.door) !== voice || voice.i !== i) return;
    const at = now(voice.door);
    if (at.i !== i) { voice.i = -1; return; }
    const source = ctx.createBufferSource(), gain = ctx.createGain(), start = ctx.currentTime + .02;
    source.buffer = buffer;
    source.connect(gain).connect(voice.gain);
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
  const second = (clip) => clip.from + clip.offset + Math.max(0, ctx.currentTime - clip.start);

  function round() {
    if (!ctx || document.hidden) return;
    const box = scroller.getBoundingClientRect();
    const middle = box.top + box.height / 2, centre = box.left + box.width / 2;
    const heard = doors.map((door) => {
      const r = door.el.getBoundingClientRect();
      const far = Math.max(0, r.top - middle, middle - r.bottom) / box.height;
      const aside = Math.max(0, r.left - centre, centre - r.right) / box.width;
      const under = r.bottom > box.top && r.top < box.bottom && door.el.matches(':hover');
      return { door, far: under ? -1 : far + aside * .4 + Math.abs(r.top + r.height / 2 - middle) / box.height * .12 };
    }).sort((a, b) => a.far - b.far).slice(0, 2).filter((x, i) => x.far < (i ? .3 : .75));
    const was = best;
    best = heard[0]?.door ?? null;
    for (const [door, voice] of voices) {
      if (heard.some((x) => x.door === door)) continue;
      voice.gain.gain.setTargetAtTime(0, ctx.currentTime, .22);
      voice.fade?.(ctx.currentTime + .6);
      voices.delete(door);
    }
    heard.forEach(({ door, far }, i) => {
      let voice = voices.get(door);
      if (!voice) {
        const gain = ctx.createGain();
        gain.gain.value = 0;
        gain.connect(wall);
        voices.set(door, voice = { door, gain, i: -1 });
      }
      voice.gain.gain.setTargetAtTime(i ? .3 * (1 - far / .3) : 1, ctx.currentTime, .3);
      sing(voice);
    });
    if (best !== was) tell();
  }

  function start() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || ctx) return !!ctx;
    ctx = new Audio();
    ctx.resume?.();
    wall = ctx.createBiquadFilter();
    const second = ctx.createBiquadFilter();
    for (const f of [wall, second]) { f.type = 'lowpass'; f.frequency.value = WALL; f.Q.value = .4; }
    out = ctx.createGain();
    out.gain.value = 1.5;
    wall.connect(second).connect(out).connect(ctx.destination);
    wall.next = second;
    timer = setInterval(round, 180);
    round();
    return true;
  }

  // Everything fades: behind an opened door it opens first, so the real recording can take over.
  function stop(open = false) {
    if (!ctx) return;
    clearInterval(timer);
    const [old, from] = [ctx, ctx.currentTime];
    if (open) for (const f of [wall, wall.next]) {
      f.frequency.setValueAtTime(WALL, from);
      f.frequency.exponentialRampToValueAtTime(OPEN, from + .7);
    }
    for (const [door, voice] of voices) if (open && door !== best) voice.gain.gain.setTargetAtTime(0, from, .1);
    out.gain.setValueAtTime(out.gain.value, from);
    if (open) out.gain.linearRampToValueAtTime(.9, from + .5);
    out.gain.linearRampToValueAtTime(0, from + (open ? 1.5 : .35));
    setTimeout(() => old.close(), open ? 1800 : 500);
    ctx = null;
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
  document.addEventListener('visibilitychange', hidden);

  return {
    start, stop, open,
    get on() { return !!ctx; },
    get best() { return best; },
    // The second a room is at, for its lights.
    at(door) { const clip = voices.get(door)?.clip; return ctx && clip ? { file: clip.file, t: second(clip) } : null; },
    playing(url) { const clip = best && voices.get(best)?.clip; return clip?.url === url ? clip : null; },
    end() { stop(); document.removeEventListener('visibilitychange', hidden); },
  };
}
