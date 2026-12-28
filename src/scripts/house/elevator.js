// The elevator. Its car goes down the window as you go down the building: high up beside the top floor, at the foot of
// the window in the cellar. Wherever it is, that is where you stand. It knows the floor beside it. A press opens the
// directory. A pull takes the page along: the car stays under the hand, and the whole building goes by while it crosses
// the window, as with the handle of a scroll bar. Let go, and it stops level with the floor it has come to.
const WANDER = 5;      // px a press may move before it is a pull
const EDGE = 12;       // px between the car and the edge of the window while it is held
const SHORT = 240;     // px of hand the building takes at least, in a window with hardly any way to go

const between = (low, x, high) => Math.max(low, Math.min(high, x));

// open: the directory. arrive(how far down, 0 to 1): another floor. taken: somebody has the car in hand.
export function elevator(house, scroller, { open, arrive, taken, calm }) {
  const floors = [...house.querySelectorAll('.floor[data-floor]')];
  const car = house.querySelector('.car'), sign = car.querySelector('b');
  const hang = parseFloat(getComputedStyle(car).top) || 0;   // how far under the edge of the window it hangs
  let here = null, frame = 0, fall = 0;
  let hand = null;     // { id, y, from, grab, base, way, pulls }: the finger on the car
  let glide = null;    // { from, to, slack, start, long }: on the way to a floor, after the hand
  let slack = 0;       // px the car is away from its own place, because of the hand
  let y = 0, last = 0, pulled = false;

  const middle = () => { const c = car.getBoundingClientRect(); return c.top + c.height / 2; };
  // All of it as it is now, in px from the top of the window. `own` is how far down the page itself hangs the car.
  function measure() {
    const { scrollTop: at, scrollHeight, clientHeight: tall } = scroller, edge = scroller.getBoundingClientRect().top;
    const box = car.getBoundingClientRect(), foot = car.parentElement.getBoundingClientRect().bottom - edge;
    const end = Math.max(1, scrollHeight - tall);
    // The shaft ends a little above the end of the page, and the car above that.
    const way = tall - (scrollHeight - at - foot) - box.height - 28;
    return { at, end, edge, tall, foot, way, high: box.height, top: box.top - edge - fall, own: Math.max(0, between(0, at / end, 1) * way) };
  }
  function look() {
    frame = 0;
    const m = measure();
    fall = m.own + slack;
    if (hand?.pulls) {   // under the hand, but in the shaft and in the window
      fall = Math.max(0, Math.min(hand.y - hand.grab - m.edge, m.tall - EDGE - m.high, m.foot - EDGE - m.high) - m.top);
      slack = fall - m.own;
    }
    const at = m.edge + m.top + fall + m.high / 2;
    const next = floors.find((f) => f.getBoundingClientRect().bottom > at) ?? floors.at(-1);
    car.style.transform = `translateY(${fall.toFixed(1)}px)`;
    if (next === here) return;
    here?.classList.remove('here');
    next.classList.add('here');
    if (here) arrive(floors.indexOf(next) / (floors.length - 1));
    here = next;
    sign.textContent = next.dataset.floor;
  }
  const ask = () => { if (!hand?.pulls && !glide) frame ||= requestAnimationFrame(look); };

  function step(now) {
    frame = 0;
    const gap = Math.min(now - last, 60) / 1000;
    last = now;
    const m = measure(), strayed = m.at - y;   // a wheel, a link, a song that called for its room
    if (hand?.pulls) {
      if (Math.abs(strayed) > 4) { hand.base += strayed; y = m.at; }
      const gear = m.end / Math.max(SHORT, m.way), top = hand.y - hand.grab - m.edge;
      let to = hand.base + (hand.y - hand.from) * gear;
      // The hand is at the end of the window and the building goes on: so does the car, faster the harder it is pulled.
      const over = top - between(EDGE, top, m.tall - EDGE - m.high);
      if (over && hand.way === Math.sign(over) && to > 0 && to < m.end) {
        const more = between(-1, over / 80, 1) * m.tall * 2.2 * gap;
        hand.base += more;
        to += more;
      }
      hand.to = between(0, to, m.end);
      y += (hand.to - y) * (calm ? 1 : 1 - Math.exp(-gap * 14));
    } else if (glide) {
      if (Math.abs(strayed) > 4) glide.to = null;
      const part = Math.min(1, (now - glide.start) / glide.long), left = (1 - part) ** 3;
      slack = glide.slack * left;
      y = glide.to === null ? m.at : glide.to + (glide.from - glide.to) * left;
      if (part === 1) { if (glide.to !== null && !calm) car.classList.add('is-level'); glide = null; }
    }
    if (Math.abs(y - m.at) > .1) scroller.scrollTo({ top: y, behavior: 'instant' });
    look();
    if (hand?.pulls || glide) frame = requestAnimationFrame(step);
  }
  function run() {
    cancelAnimationFrame(frame);
    y = scroller.scrollTop;
    last = performance.now();
    frame = requestAnimationFrame(step);
  }

  // Where the page stops for the floor beside the car: as much of that floor in the window as there can be, the car
  // still beside it, and no further from here than it takes.
  function level(at, up) {
    const m = measure(), beside = at + m.top + fall + m.high / 2;
    const spans = floors.map((f) => { const r = f.getBoundingClientRect(); return { top: r.top - m.edge + m.at, high: r.height }; });
    const floor = spans.find((f) => f.top + f.high > beside) ?? spans.at(-1), room = m.tall - floor.high;
    let to = at;
    for (let i = 0; i < 4; i++) {
      const own = hang + between(0, to / m.end, 1) * m.way;   // the car goes along a little
      to = floor.top - Math.max(Math.min(0, room), own + m.high - floor.high, Math.min(Math.max(0, room), own, floor.top - at));
    }
    if (up && floor === spans[0] && to > at) return 0;   // over the top floor is the roof
    return between(0, to, m.end);
  }

  function down(e) {
    pulled = false;
    if (!e.isPrimary || e.button) return;
    hand = { id: e.pointerId, y: e.clientY, from: e.clientY, way: 0, pulls: false };
    car.setPointerCapture(e.pointerId);
  }
  function move(e) {
    if (e.pointerId !== hand?.id) return;
    hand.way = Math.sign(e.clientY - hand.y) || hand.way;
    hand.y = e.clientY;
    if (hand.pulls || Math.abs(hand.y - hand.from) < WANDER) return;
    Object.assign(hand, { pulls: true, from: hand.y, grab: hand.y - car.getBoundingClientRect().top, base: scroller.scrollTop, to: scroller.scrollTop });
    pulled = true;
    glide = null;
    car.classList.remove('is-level');
    car.classList.add('is-held');
    taken();
    run();
  }
  function up(e) {
    if (e.pointerId !== hand?.id) return;
    const { pulls, to, way } = hand;
    hand = null;
    if (!pulls) return;
    car.classList.remove('is-held');
    if (calm) { slack = 0; return ask(); }
    const from = scroller.scrollTop, stop = level(to, way < 0);
    glide = { from, to: stop, slack, start: performance.now(), long: between(380, 320 + Math.max(Math.abs(stop - from), Math.abs(slack)) * .7, 950) };
    run();
  }
  // Whoever takes the page while the car still rolls has it. The car goes to its place by itself.
  const leave = () => { if (glide) glide.to = null; };
  const click = () => { if (!pulled) open(); };
  const still = (e) => e.preventDefault();   // or the browser drags the picture of the car away

  const size = new ResizeObserver(ask);   // the player takes some of the window
  size.observe(scroller);
  scroller.addEventListener('scroll', ask, { passive: true });
  scroller.addEventListener('wheel', leave, { passive: true });
  scroller.addEventListener('pointerdown', leave, { passive: true });
  document.addEventListener('keydown', leave);
  for (const [name, does] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['click', click], ['dragstart', still]]) car.addEventListener(name, does);
  car.addEventListener('animationend', () => car.classList.remove('is-level'));
  look();
  return {
    middle,
    // How near the car is to the middle of its floor: 1 beside it, 0 between two floors.
    beside() { const r = here.getBoundingClientRect(); return Math.max(0, 1 - Math.abs(r.top + r.height / 2 - middle()) / (r.height / 2)); },
    end() {
      cancelAnimationFrame(frame);
      hand = glide = null;
      size.disconnect();
      scroller.removeEventListener('scroll', ask);
      scroller.removeEventListener('wheel', leave);
      scroller.removeEventListener('pointerdown', leave);
      document.removeEventListener('keydown', leave);
    },
  };
}
