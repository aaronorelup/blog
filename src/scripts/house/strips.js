// The strip under a set is its recording laid out flat. Press or drag anywhere on it and the set goes on from that
// second; the first bit of a part, where its number is, means its beginning. A needle says where you would land.
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// The second at a place on a part.
export function secondAt(part, x) {
  const r = part.getBoundingClientRect(), from = Number(part.dataset.at), along = Math.max(0, Math.min(r.width, x - r.left));
  return along < Math.min(26, r.width * .2) ? from : from + along / r.width * (Number(part.dataset.end) - from - .5);
}

export function strips(house, go) {
  for (const strip of house.querySelectorAll('.parts')) {
    const parts = [...strip.querySelectorAll('.part')];
    const needle = document.createElement('li');
    needle.className = 'needle';
    needle.setAttribute('aria-hidden', 'true');
    needle.append(document.createElement('b'));
    strip.append(needle);
    let from = null, dragged = false;
    // The part under the pointer, or the nearest one when a drag has left the strip.
    const under = ({ clientX: x, clientY: y }) => {
      const far = (p) => { const r = p.getBoundingClientRect(); return Math.max(0, r.top - y, y - r.bottom) * 1e4 + Math.max(0, r.left - x, x - r.right); };
      return parts.reduce((best, p) => (far(p) < far(best) ? p : best));
    };
    function point(e) {
      const part = under(e), t = secondAt(part, e.clientX), r = part.getBoundingClientRect(), box = strip.getBoundingClientRect();
      const x = t === Number(part.dataset.at) ? r.left : Math.max(r.left, Math.min(r.right, e.clientX));
      needle.style.translate = `${(x - box.left + strip.scrollLeft).toFixed(1)}px ${(r.top - box.top).toFixed(1)}px`;
      needle.style.height = r.height + 'px';
      needle.firstChild.textContent = clock(t);
      needle.classList.toggle('to-left', x > box.right - 70);
      return { part, t };
    }
    strip.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (from !== null && !dragged && Math.abs(e.clientX - from) > 5) { dragged = true; strip.setPointerCapture(e.pointerId); }
      strip.classList.add('is-pointed');
      point(e);
    });
    strip.addEventListener('pointerleave', () => { if (!dragged) strip.classList.remove('is-pointed'); });
    strip.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) { from = e.clientX; dragged = false; } });
    const drop = (e) => {
      from = null;
      if (!dragged) return;
      if (e.type === 'pointerup') { const { part, t } = point(e); go(part, t); }
      if (!strip.matches(':hover')) strip.classList.remove('is-pointed');
      setTimeout(() => { dragged = false; });
    };
    strip.addEventListener('pointerup', drop);
    strip.addEventListener('pointercancel', drop);
    strip.addEventListener('dragstart', (e) => e.preventDefault());   // a part is a link, and a link would come along
    strip.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); } }, true);
  }
}
