// The library includes the deck. Everywhere else restore it only in a listening tab.
(() => {
  if (top !== window) return;
  function resume() {
    try {
      if (!sessionStorage.getItem('ao:tape:v1') || document.querySelector('script[data-tape-loader]')) return;
      const script = document.createElement('script');
      script.src = '/joy/tape.js';
      script.dataset.tapeLoader = '';
      script.onerror = () => script.remove();
      document.head.append(script);
    } catch { /* Storage is optional. */ }
  }
  document.addEventListener('DOMContentLoaded', resume, { once: true });
  addEventListener('pageshow', resume);
})();
