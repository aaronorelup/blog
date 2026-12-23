// The reader's place: the block at the top edge of the panel, counted from the last #id at or above it (a post may be
// edited meanwhile), and how far its top is from that edge. A bare scrollTop is wrong until every demo above it has
// loaded and grown. It counts only when the block is gone, or when the homepage overlay has written a later scrollTop
// alone (panel.js): `y` is the one the block was read at.
const BLOCKS = '.pc-prose > *, [data-post-article] > :not(.post-body, style)';
const topOf = (el) => el.getBoundingClientRect().top;
export function placeOf(root, scroller) {
  const blocks = [...root.querySelectorAll(BLOCKS)];
  const edge = topOf(scroller);
  const at = blocks.findIndex((b) => b.offsetHeight && topOf(b) + b.offsetHeight > edge);
  if (at < 0) return undefined;
  const named = blocks.findLastIndex((b, i) => i <= at && b.id);
  return { id: blocks[named]?.id, n: at - named, top: topOf(blocks[at]) - edge, y: scroller.scrollTop };
}

// Puts the panel back at a kept { scroll, place }.
export function goTo(root, scroller, { scroll, place }) {
  const blocks = place?.y === scroll ? [...root.querySelectorAll(BLOCKS)] : [];
  const named = place?.id ? blocks.findIndex((b) => b.id === place.id) : -1;
  const block = (named >= 0 || !place?.id) && blocks[named + place?.n];
  if (block) scroller.scrollTop += topOf(block) - topOf(scroller) - place.top;
  else scroller.scrollTop = scroll;
}
