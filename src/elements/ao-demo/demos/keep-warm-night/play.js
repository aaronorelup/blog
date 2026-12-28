// What several parts use: files started together where a function says how loud each is, and the lines being said.
import { begin, ctx, halt, out, playing, press, ramp } from '../keep-warm/sound.js';

export const M = '/media/the-night-an-ai-made-my-favorite-record/';

// vol(i) is asked again whenever a choice changes: now.vols(). opts: tick(seconds), stop().
export function bundle(deck, btn, names, vol, opts = {}) {
  deck.again = () => bundle(deck, btn, names, vol, opts);
  return begin(deck, btn, names.map((n) => M + n), (got) => {
    const ac = ctx(), t0 = ac.currentTime + 0.06, len = got[0].duration;
    const parts = got.map((b, i) => {
      const s = ac.createBufferSource(), g = ac.createGain();
      s.buffer = b;
      g.gain.value = vol(i);
      s.connect(g).connect(out());
      s.start(t0);
      return { s, g };
    });
    press(btn, true);
    const me = {
      btn,
      vols: () => parts.forEach((p, i) => ramp(p.g.gain, vol(i), 0.012)),
      tick() {
        const t = ac.currentTime - t0;
        btn.style.setProperty('--p', Math.max(0, Math.min(1, t / len)));
        opts.tick?.(t, len);
      },
      stop() {
        parts[0].s.onended = null;
        parts.forEach((p) => { try { p.s.stop(); } catch { /* over */ } });
        press(btn, false);
        btn.style.setProperty('--p', 0);
        opts.stop?.();
      },
    };
    parts[0].s.onended = () => { if (playing(deck) === me) halt(); };
    return me;
  });
}

const WHO = { Director: 'She', Player: 'He', Singer: 'The music', 'Rice cooker': 'Rice cooker' };
export const lineAt = (said, t) => said.filter((x) => t >= x[0] - 0.1 && t < x[1] + 0.35).pop();
export const lineHtml = (x) => `<b class="kn-${x[2][0]}">${WHO[x[2]]}</b> ${x[3]}`;
// Shows in el what is being said at t; a t below zero clears it.
// hears(who) leaves out what the current choice has switched off.
export function subs(el, said, hears = () => true) {
  let was = null;
  return (t) => {
    const x = t < 0 ? null : lineAt(said.filter((s) => hears(s[2])), t) || null;
    if (x === was) return;
    was = x;
    el.innerHTML = x ? lineHtml(x) : '';
  };
}
