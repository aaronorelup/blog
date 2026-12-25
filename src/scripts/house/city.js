// The city on both sides of the tower, in a window wider than the building. It stands still while the floors go by, and
// what is near goes by faster than what is far, so it fits a building of any height. The painting is styles/city.css.
const WIDE = '(min-width:1690px)';

export function city(house, scroller, calm) {
  const out = house.querySelector('.city'), street = house.querySelector('.floor.below'), wide = matchMedia(WIDE);
  const at = { down: 1, side: 0 };
  const to = { down: 1, side: 0 };
  let frame = 0, length = 1;
  const say = () => {
    out.style.setProperty('--down', at.down.toFixed(4));
    out.style.setProperty('--side', at.side.toFixed(3));
  };
  function look() {
    frame = 0;
    to.down = calm ? 1 : Math.max(0, Math.min(1, scroller.scrollTop / length));
    at.down = to.down;
    const step = (to.side - at.side) * .1;
    at.side += step;
    say();
    if (Math.abs(step) > .002) ask();
  }
  const ask = () => { if (wide.matches) frame ||= requestAnimationFrame(look); };
  // The houses stand on the street, over the first floor under the ground.
  function measure() {
    if (!wide.matches) return;
    const above = street.getBoundingClientRect().top - house.getBoundingClientRect().top;
    out.style.height = above.toFixed(0) + 'px';
    house.style.setProperty('--street', above.toFixed(0) + 'px');
    out.style.setProperty('--window', scroller.clientHeight + 'px');
    length = Math.max(1, above - scroller.clientHeight);
    // The rooms first: a city nobody is waiting for comes when the page has loaded.
    if (document.readyState === 'complete') out.classList.add('is-built');
    ask();
  }
  const point = (e) => { if (e.pointerType === 'mouse') { to.side = e.clientX / innerWidth * 2 - 1; ask(); } };
  const size = new ResizeObserver(measure);
  size.observe(house);
  size.observe(scroller);
  addEventListener('load', measure, { once: true });
  wide.addEventListener('change', measure);
  scroller.addEventListener('scroll', ask, { passive: true });
  if (!calm) addEventListener('pointermove', point, { passive: true });
  return () => {
    cancelAnimationFrame(frame);
    size.disconnect();
    removeEventListener('load', measure);
    wide.removeEventListener('change', measure);
    scroller.removeEventListener('scroll', ask);
    removeEventListener('pointermove', point);
  };
}
