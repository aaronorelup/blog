// The site's Christmas look: the one switch for every visitor. chrome/Head.astro's pre-paint script reads it on every
// page built with Head (lib/season.js decides, styles/season.css and scripts/season.js are the look and the visitor's
// own switch). Not on /ai-landscape/, whose dated snapshots are their own documents under hard budgets, nor on the
// standalone pages in public/ (games, presentations, courses), which are not built from Head.
//   switch: 'auto' shows it from `from` to `until`, both days included, by each visitor's own calendar;
//           'on' shows it every day; 'off' never: no page carries any of it. A build made after the season
//           (lib/season.js seasonShips) carries none of it either. A value typed wrong fails the build.
//           Changing it means a push to main: live in a few minutes.
//   id:     names this season. A visitor who puts the look away with the snowflake by the day/night switch is
//           remembered under it, so a new id (next year's) starts everyone with the look on again.
// While pages carry it, any address with ?christmas=on or ?christmas=off shows that page with or without the look,
// whatever the date and the visitor's choice: a preview before the season (tests/e2e/season.spec.mjs pins the clock).
// Next year: a new id, from and until.
// 6 January is Twelfth Night, the end of the twelve days of Christmas, when the decorations come down.
export const CHRISTMAS = {
  id: 'christmas-2026',
  switch: 'auto',
  from: '2026-12-09',
  until: '2027-01-06',
};
