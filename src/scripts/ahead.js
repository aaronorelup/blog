// The next page, fetched the moment a mouse button goes down on its link and, for the site's reading pages, drawn
// behind this one, so the click (a tenth of a second later) finds it there: Chromium's speculation rules, eagerness
// conservative; other browsers skip them. Never on hover: every fetched page is a page view on /stats. Nor under a
// finger, where a scroll begins with the same press. A page that plays, renders 3D or counts (the tea room, stats,
// music, a lab, a game) is only fetched, and a drawn one keeps quiet until it is shown (document.prerendering).
// ahead(skip): skip, a selector, names the links this page opens itself.
const READ = ['/ledger/*', '/research/*', '/now/*', '/projects/', '/about/', '/courses/'];
const FETCH = ['/', '/stats/', '/music/', '/tea-room/', '/leaves/', '/ai-landscape/*', '/courses/*', '/labs/*'];

export function ahead(skip) {
  if (!HTMLScriptElement.supports?.('speculationrules') || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const not = { not: { selector_matches: `[target=_blank],[download],[data-chip]${skip ? `,${skip}` : ''}` } };
  const file = { not: { href_matches: '/*.*' } };
  const rule = (paths) => [{ where: { and: [{ href_matches: paths }, file, not] }, eagerness: 'conservative' }];
  const s = document.createElement('script');
  s.type = 'speculationrules';
  s.textContent = JSON.stringify({ prerender: rule(READ), prefetch: rule(FETCH) });
  document.head.append(s);
}
