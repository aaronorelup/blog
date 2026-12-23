// The cassette or the Music player goes on from page to page in the tab that is listening: a page that finds its
// session (tape.js keeps it in sessionStorage) loads the player, now or on the way back to it. Inlined in every page's
// head (chrome/Head.astro), so a page with nothing to play asks for nothing. The static labs load the same
// check as a file, public/joy/resume.js. A page being drawn ahead (ahead.js) waits until it is shown.
function resume() {
  try {
    if (top !== window || !sessionStorage.getItem('ao:tape:v1') || document.querySelector('script[data-tape-loader]')) return;
    const script = document.createElement('script');
    script.src = '/joy/tape.js';
    script.dataset.tapeLoader = '';
    script.onerror = () => script.remove();
    document.head.append(script);
  } catch { /* Storage is optional. */ }
}
if (document.prerendering) document.addEventListener('prerenderingchange', resume, { once: true });
else resume();
addEventListener('pageshow', () => document.prerendering || resume());
