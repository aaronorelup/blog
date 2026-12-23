// The painted things that follow a set: the rice cooker's clock, the elevator's sign, the ticket machine's lamps, the
// applause sign and the six telephone lines. Each reads the second that is playing, so a jump lands them right.
const TEMPO = [108, 124, 144, 108, 128, 160, 96, 120, 140, 112];   // Please Take a Number, a part every two minutes
const FOUR_IS_BACK = 1110.67;   // "I saved it for you."
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const say = (el, text) => { if (el.textContent !== text) el.textContent = text; };
const off = (el, dark) => el.classList.toggle('is-off', dark);

const KINDS = {
  timer(el, { t, duration }) { say(el, clock(Math.max(0, duration - t))); },
  floor(el, { part }) { say(el, String(part + 1)); },
  // The machine counts one, two, three. It has kept four since the start of the set.
  beat(el, { t, calm }) {
    if (calm) return off(el, el.dataset.nth === '3' && t < FOUR_IS_BACK);
    const beat = (t % 120) * TEMPO[Math.min(9, Math.floor(t / 120))] / 60 % 4;
    const nth = Number(el.dataset.nth);
    off(el, Math.floor(beat) !== nth || beat % 1 > .7 || (nth === 3 && t < FOUR_IS_BACK));
  },
  sign(el, { levels, part, parts, calm }) {
    off(el, part === parts - 1 || (!calm && levels[1] < .5));
  },
  line(el, { t, part, parts, levels, calm }) {
    const nth = Number(el.dataset.nth);
    if (part === parts - 1 || (calm && part > 5)) return off(el, false);
    off(el, part < 6 ? nth !== part : (Math.floor(t * 4) * 5 + (levels[1] * 6 | 0)) % 6 !== nth && nth !== part % 6);
  },
};

export function props(view, state) {
  for (const el of view.querySelectorAll('.prop[data-kind]')) {
    el.classList.toggle('is-live', !!state);
    if (state) KINDS[el.dataset.kind]?.(el, state);
    else if (el.dataset.kind === 'sign') off(el, true);   // it hangs there, unlit
    else { say(el, ''); off(el, false); }
  }
}
