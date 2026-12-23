// The ledger view's behaviour, on /ledger/ and in the homepage overlay: the chips, the search box, the feed's copy
// button, and the hover card (it listens document-wide, so importing it is its mount). The rows below the window are
// first drawn as blanks of a row's height (ledger.css), and laid out here once the browser is idle, or at once when the
// reader is brought back to a place in the list. mount(root) returns unmount.
import '../cards/hover.js';
import { mount as chips } from '../ledger/filter.js';
import { bindFeedCopy } from '../ledger/feed.js';
import { mount as search } from '../search/box.js';

function layOut(root) {
  const whole = () => { root.querySelector('.ledger').dataset.whole = ''; };
  if (history.state?.scroll) whole();
  else (window.requestIdleCallback ?? setTimeout)(whole);
}

export function mount(root) {
  layOut(root);
  const unmounts = [chips(root), search(root), bindFeedCopy(root)];
  return () => unmounts.forEach((unmount) => unmount());
}
