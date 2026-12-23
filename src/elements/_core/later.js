// Videos below the first screen wait: the build moves their poster and preload to data-poster and data-preload
// (scripts/build/rehype-post-images.mjs), and hookVideos(root), from enhance, puts them back once the reader is within
// a screen of them. A browser loads every poster and every preload="metadata" on arrival, however far down they are.
const wake = (v) => {
  const { poster, preload } = v.dataset;
  if (poster) { v.poster = poster; v.removeAttribute('data-poster'); }
  if (preload) { v.preload = preload; v.removeAttribute('data-preload'); }
};
export function hookVideos(root = document) {
  const waiting = root.querySelectorAll('video[data-poster]');
  if (!waiting.length) return;
  // Only the panel scrolls (#panel-scroll), and a margin counts on the box that scrolls.
  const near = new IntersectionObserver((seen) => {
    for (const { isIntersecting, target } of seen) if (isIntersecting) { near.unobserve(target); wake(target); }
  }, { root: root.closest?.('#panel-scroll') || null, rootMargin: '100% 0px' });
  waiting.forEach((v) => near.observe(v));
}
