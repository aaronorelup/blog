// Just the answers: a modal sheet with the whole page on it. Every [data-ail-open="answers"] opens it. Escape, its
// button, the backdrop and any link inside it close it, and focus goes back to where it was.
import { $, $$ } from '../core/dom.js';

export function setupAnswers() {
  const dialog = $('#ail-answers');
  if (!dialog || !dialog.showModal) return;
  let from = null;
  const shut = () => { if (dialog.open) dialog.close(); };
  for (const b of $$('[data-ail-open="answers"]')) b.addEventListener('click', () => { from = b; dialog.showModal(); dialog.scrollTop = 0; });
  $('[data-close]', dialog).addEventListener('click', shut);
  dialog.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (link) from = null;
    if (link || e.target === dialog) shut();
  });
  dialog.addEventListener('close', () => { if (from) from.focus({ preventScroll: true }); from = null; });
}
