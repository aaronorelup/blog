// The reader can literally pull up the chair in the welcome line. Keep the page plain
// without JS. In particular, leave the next paragraph's text nodes to the leaves door.
export function bindChair() {
  if (top !== window) return;
  const text = document.querySelector('.home-card-hero .home-lede')?.firstChild;
  const i = text?.data?.indexOf('chair.');
  if (!(i >= 0)) return;
  const target = text.splitText(i);
  target.splitText(5);
  const word = document.createElement('span');
  word.id = 'pull-chair';
  word.tabIndex = 0;
  word.setAttribute('role', 'button');
  word.setAttribute('aria-label', 'chair. Pull up or press Enter to play a hidden cassette.');
  target.replaceWith(word);
  word.append(target);

  const peek = document.createElement('div');
  peek.className = 'chair-peek';
  peek.setAttribute('aria-hidden', 'true');
  peek.innerHTML = '<span>Pull up</span><i><b>01</b> CHAIR FOLDING</i>';
  document.body.append(peek);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let touch = null, timer = 0, armed = false, ignoreClick = false, busy = false;
  function hide() {
    clearTimeout(timer);
    armed = false;
    peek.classList.remove('up', 'ready');
    word.classList.remove('held');
  }
  function lift(d = 0) {
    const r = word.getBoundingClientRect();
    const x = Math.min(innerWidth - 64, Math.max(64, r.left + r.width / 2));
    peek.style.left = x + 'px';
    peek.style.top = r.top - 2 + 'px';
    peek.style.setProperty('--lift', (still.matches ? 28 : Math.min(46, Math.max(0, d))) + 'px');
    peek.classList.toggle('ready', d >= 29);
    peek.firstChild.textContent = d >= 29 ? 'Release to play' : armed ? 'Pull or tap again' : 'Pull up';
    peek.classList.add('up');
  }
  function activate() {
    const start = peek.getBoundingClientRect();
    hide();
    if (busy) return;
    if (window.aoOpenTape) { window.aoOpenTape(); return; }
    // The element begins playing in this gesture, including on iOS. No audio,
    // deck script or art is requested on a hover, a cancelled pull or a peek.
    const audio = new Audio('/labs/strange-signals/media/audio/chair-mix-v1.mp3');
    audio.volume = 0.72;
    audio.play().catch(() => {});
    busy = true;
    window.aoFirstTape = { audio, x: start.x + start.width / 2, y: start.bottom - 40 };
    const s = document.querySelector('script[data-tape-loader]') || document.createElement('script');
    const fail = () => {
      busy = false;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      delete window.aoFirstTape;
      s.remove();
      peek.firstChild.textContent = 'Try again';
      peek.classList.add('up');
      timer = setTimeout(hide, 2800);
    };
    const watchdog = setTimeout(() => { if (!window.aoOpenTape) fail(); }, 15000);
    s.addEventListener('load', () => { clearTimeout(watchdog); busy = false; }, { once: true });
    s.addEventListener('error', () => { clearTimeout(watchdog); fail(); }, { once: true });
    if (!s.isConnected) {
      s.dataset.tapeLoader = '';
      s.src = '/joy/tape.js';
      document.head.append(s);
    }
  }
  function tap() {
    if (armed || window.aoOpenTape && document.documentElement.hasAttribute('data-tape')) activate();
    else {
      armed = true;
      lift(13);
      timer = setTimeout(hide, 3100);
    }
  }
  word.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !armed) lift(); });
  word.addEventListener('pointerleave', () => { if (!touch && !armed) hide(); });
  word.addEventListener('focus', () => { if (!touch) lift(); });
  word.addEventListener('blur', hide);
  word.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    ignoreClick = false;
    clearTimeout(timer);
    touch = { y: e.clientY, x: e.clientX, id: e.pointerId };
    word.setPointerCapture(e.pointerId);
    word.classList.add('held');
    lift(armed ? 13 : 0);
  });
  word.addEventListener('pointermove', e => {
    if (touch?.id !== e.pointerId) return;
    lift(touch.y - e.clientY);
  });
  word.addEventListener('pointerup', e => {
    if (touch?.id !== e.pointerId) return;
    const dy = touch.y - e.clientY, dx = Math.abs(touch.x - e.clientX);
    touch = null;
    ignoreClick = true;
    word.classList.remove('held');
    if (dy >= 29 && dx < dy * 1.3) activate();
    else if (Math.abs(dy) < 9 && dx < 10) tap();
    else hide();
  });
  for (const event of ['pointercancel', 'lostpointercapture']) {
    word.addEventListener(event, () => { if (touch) { touch = null; hide(); } });
  }
  word.addEventListener('click', e => {
    if (!ignoreClick || !e.detail) activate();
    ignoreClick = false;
  });
  word.addEventListener('keydown', e => {
    if (['Enter', ' ', 'ArrowUp', 'Escape'].includes(e.key)) {
      e.stopPropagation(); e.preventDefault();
      if (!e.repeat) e.key === 'Escape' ? hide() : activate();
    }
  });
  // A pull belongs to the word, never to the scene's swipe navigation.
  for (const type of ['touchstart', 'touchmove', 'touchend']) {
    word.addEventListener(type, e => e.stopPropagation(), { passive: true });
  }
  addEventListener('scroll', hide, { passive: true });
  addEventListener('pagehide', hide);
}
