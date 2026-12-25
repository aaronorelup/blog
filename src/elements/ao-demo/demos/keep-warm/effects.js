// Part 6: the finished mix through effects the browser makes live, Toast with and without its edits, and four sounds
// made from a sentence.
import { begin, ctx, halt, one, out, playing, press } from './sound.js';

const SFX = [['sfx_washer_spin', 'Old washing machine out of balance, heavy rhythmic thumping'], ['sfx_toaster_spring', 'Toaster popping up, spring twang, toast lands'],
  ['sfx_rice_pour', 'Dry rice poured into a metal pot'], ['sfx_bowls_three', 'Three bowls set down, quiet kitchen at night']];

export const effects = {
  title: 'The effects of Keep Warm',
  html: `<h3>Bend it yourself</h3><div class="kw-row"><button type="button" class="kw-clip kw-main" data-play>Play the music</button><button type="button" data-tape>Stop the tape</button><button type="button" data-fx="fridge">Shut it in the fridge</button><button type="button" data-fx="bath">Hold it under water</button></div>
    <label class="kw-speed"><span>Speed 100%</span><input type="range" min="50" max="150" value="100"></label>
    <h3>85 glitches, typed in a list</h3><p>The band plays the same notes in both. The biggest edits come near the middle.</p>
    <div class="kw-row" data-swap="glitch_off,glitch_on"><button type="button" class="kw-clip">Without edits</button><button type="button" class="kw-clip">With edits</button></div>
    <h3>Sounds made from a sentence</h3><div class="kw-row">${SFX.map(([f, t]) => `<button type="button" class="kw-clip" data-one="${f}">${t}</button>`).join('')}</div>`,
  setup(deck, $) {
    const fx = { speed: 1, fridge: false, bath: false }, play = $('[data-play]'), range = $('input'), said = $('.kw-speed span');
    const box = { fridge: $('[data-fx=fridge]'), bath: $('[data-fx=bath]') };
    const on = () => { const n = playing(deck); return n?.fx ? n : null; };
    const start = () => begin(deck, play, ['master_on'], ([buf]) => {
      const ac = ctx(), s = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), dep = ac.createGain();
      lp.type = 'lowpass';
      lp.frequency.value = 20000;
      Object.assign(s, { buffer: buf, loop: true, loopStart: 0.1, loopEnd: buf.duration - 0.1 });
      s.connect(lp).connect(g).connect(out());
      dep.gain.value = 0;
      lfo.frequency.value = 0.7;
      lfo.connect(dep).connect(s.detune);
      lfo.start();
      s.start(ac.currentTime + 0.03, 0.1);
      press(play, true);
      play.textContent = 'Stop';
      const me = {
        fx: true, s, dead: false,
        set() {
          const t = ac.currentTime;
          s.playbackRate.cancelScheduledValues(t);
          s.playbackRate.setTargetAtTime(fx.speed, t, 0.05);
          lp.frequency.setTargetAtTime(fx.bath ? 420 : fx.fridge ? 700 : 20000, t, 0.06);
          lp.Q.value = fx.bath ? 3 : 0.7;
          dep.gain.setTargetAtTime(fx.bath ? 35 : 0, t, 0.1);
          g.gain.setTargetAtTime(fx.fridge ? 0.75 : 1, t, 0.05);
        },
        stop() { s.stop(); lfo.stop(); press(play, false); play.textContent = 'Play the music'; },
      };
      me.set();
      return me;
    });
    const speed = (v) => {
      fx.speed = v / 100;
      range.value = v;
      said.textContent = `Speed ${v}%`;
      const n = on();
      if (n && !n.dead) n.set();
    };
    const tape = () => {
      const n = on();
      if (!n || n.dead) return;
      n.dead = true;
      const p = n.s.playbackRate, t = ctx().currentTime;
      p.cancelScheduledValues(t);
      p.setValueAtTime(fx.speed, t);
      p.linearRampToValueAtTime(0.01, t + 1.3);
      setTimeout(() => { if (on() === n) halt(); }, 1400);
    };
    deck.again = start;
    play.onclick = deck.user(() => (on() ? halt() : start()));
    $('[data-tape]').onclick = deck.user(async () => { if (on()) return tape(); await start(); deck.later(1500, tape); return null; });
    range.oninput = deck.user(() => { speed(+range.value); if (!on() && !play.classList.contains('wait')) start(); });
    for (const [a, z] of [['fridge', 'bath'], ['bath', 'fridge']]) {
      press(box[a], false);
      box[a].onclick = deck.user(() => { fx[a] = !fx[a]; fx[z] = false; press(box[a], fx[a]); press(box[z], false); if (on()) on().set(); else start(); });
    }
    return {
      cues: [[0.2, () => { speed(100); start(); }], [4, () => speed(80)], [4.8, () => speed(62)], [6.2, () => speed(100)], [7.6, halt]],
      after: () => one(deck, $('[data-one]')),
    };
  },
};
