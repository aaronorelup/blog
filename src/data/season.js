// The site's Christmas look: the one switch for every visitor. chrome/Head.astro's pre-paint script reads it on every
// page built with Head (lib/season.js decides). In season the homepage's 3D garden gets its winter (scripts/home/
// scene/xmas/) and the cards a touch of snow (styles/season.css). Not on /ai-landscape/, nor on the standalone pages
// in public/ (games, presentations, courses), which are not built from Head.
//   switch: 'auto' shows it from `from` to `until`, both days included, by each visitor's own calendar;
//           'on' shows it every day; 'off' never: no page carries any of it; 'preview' only to an address with
//           ?christmas=on (the tab then keeps it while you browse). A build made after the season (lib/season.js
//           seasonShips) carries none of it either. A value typed wrong fails the build.
//           Changing it means a push to main: live in a few minutes.
// While pages carry it, ?christmas=on or ?christmas=off shows the site with or without the look, whatever the date,
// for the rest of that tab (tests/e2e/season.spec.mjs pins the clock).
// Next year: from and until.
// 6 January is Twelfth Night, the end of the twelve days of Christmas, when the decorations come down.
export const CHRISTMAS = {
  switch: 'preview',
  from: '2026-12-11',
  until: '2027-01-06',
};
