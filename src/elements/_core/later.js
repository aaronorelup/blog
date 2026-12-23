// Media below the first screen waits. A browser loads every poster and every preload="metadata" on arrival, however far
// down the page they are, so the build moves a video's poster and preload to data-poster and data-preload
// (scripts/build/rehype-post-images.mjs), and hookVideos(root), from enhance, puts them back in time.
//
// whenNear(els, fn): fn(el), once each, as the reader comes within a screen of it. Only the panel scrolls
// (#panel-scroll), and a margin counts on the box that scrolls.
export function whenNear(els, fn) {
  const list = [...els];
  if (!list.length) return;
  const near = new IntersectionObserver((seen) => {
    for (const { isIntersecting, target } of seen) if (isIntersecting) { near.unobserve(target); fn(target); }
  }, { root: list[0].closest('#panel-scroll'), rootMargin: '100% 0px' });
  list.forEach((el) => near.observe(el));
}

export function hookVideos(root = document) {
  whenNear(root.querySelectorAll('video[data-poster]'), (v) => {
    const { poster, preload } = v.dataset;
    v.poster = poster;
    if (preload) v.preload = preload;
    v.removeAttribute('data-poster');
    v.removeAttribute('data-preload');
  });
}
