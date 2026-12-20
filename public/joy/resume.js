// Restore a tape only on pages in the tab where the listener pulled it out.
(() => {
  // The music library has its own transport. Keep the hidden deck's place for the return trip.
  if (top !== window || location.pathname.startsWith('/music/')) return;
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
