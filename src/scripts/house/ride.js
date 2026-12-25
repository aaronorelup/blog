// Down past the rooms while you listen: the page moves by itself, like an elevator in no hurry, slower in front of a
// room than between two floors. A wheel, a finger or a key and you are on your own feet again.
const KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);

export function ride(scroller, { beside, changed }) {
  let frame = 0, y = 0, speed = 0, last = 0, way = 1;
  const end = () => scroller.scrollHeight - scroller.clientHeight;
  function move(now) {
    const gap = Math.min(now - last, 60) / 1000;
    last = now;
    // Somebody else moved the page: the scroll bar, a link, a song that called for its room.
    if (Math.abs(scroller.scrollTop - y) > 4) return stop();
    const want = scroller.clientHeight / 13 * (1.55 - .85 * beside());
    speed += (want - speed) * (1 - Math.exp(-gap * 1.5));
    y = Math.max(0, Math.min(end(), y + way * speed * gap));
    scroller.scrollTo({ top: y, behavior: 'instant' });
    if (way > 0 ? y >= end() - .5 : y <= .5) return stop();
    frame = requestAnimationFrame(move);
  }
  function stop() {
    if (!frame) return;
    cancelAnimationFrame(frame);
    frame = 0;
    changed();
  }
  function start() {
    if (frame) return;
    y = scroller.scrollTop;
    way = y >= end() - 2 ? -1 : 1;   // from the cellar it goes up
    speed = 0;
    last = performance.now();
    frame = requestAnimationFrame(move);
    changed();
  }
  const key = (e) => { if (frame && KEYS.has(e.key) && !(e.key === ' ' && e.target.closest('a,button'))) stop(); };
  scroller.addEventListener('wheel', stop, { passive: true });
  scroller.addEventListener('touchmove', stop, { passive: true });
  document.addEventListener('keydown', key);
  return {
    start, stop,
    get on() { return !!frame; },
    get way() { return frame ? way : scroller.scrollTop >= end() - 2 ? -1 : 1; },
    end() {
      stop();
      scroller.removeEventListener('wheel', stop);
      scroller.removeEventListener('touchmove', stop);
      document.removeEventListener('keydown', key);
    },
  };
}
