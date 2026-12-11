// The Christmas look's pre-paint script (data/season.js), inlined by chrome/Head.astro after the day/night one. It is
// the look's one decision, written small because every page built with Head carries it while the season can still
// come round (tests/unit/season.test.mjs runs it as a page would):
//   on = ?christmas=on (this address, or earlier in this tab), or switch 'on', or switch 'auto' and today, by the
//        visitor's own calendar, from `from` to `until`; never with ?christmas=off (also kept for the tab)
//      -> <html data-season="christmas"> and styles/season.css, linked with blocking="render" so a browser that
//         honours it (Chrome, Edge) never paints a page in season without it. The homepage's scene reads the
//         attribute and loads its winter (scripts/home/index.js, scene/xmas/).
// With switch 'preview' only ?christmas=on shows it: how the look is shown to Aaron before any visitor sees it.
// Blocked storage counts as no choice. scripts/tools/budgets.mjs weighs the sheet (its "in season" row).

const day = (iso) => Number(iso.replace(/-/g, ''));
const DAY_MS = 864e5;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const SWITCHES = ['auto', 'on', 'off', 'preview'];

// A switch or a date typed wrong fails the build, where a page would quietly show the wrong thing.
function check(cfg) {
  const bad = !SWITCHES.includes(cfg.switch) ? `switch '${cfg.switch}' (${SWITCHES.join(', ')})`
    : !ISO.test(cfg.from) || !ISO.test(cfg.until) ? `dates '${cfg.from}' to '${cfg.until}' (YYYY-MM-DD)`
    : cfg.from > cfg.until ? `from ${cfg.from} after until ${cfg.until}` : '';
  if (bad) throw new Error(`src/data/season.js CHRISTMAS: ${bad}`);
}

// Whether a build made at `now` carries the script: never with the switch 'off', always with 'on' or 'preview', and
// on 'auto' until 00:00 UTC two days after `until` (half a day after the last time zone has left that day), so a
// build after the season ships none.
export function seasonShips(cfg, now = new Date()) {
  check(cfg);
  if (cfg.switch === 'off') return false;
  if (cfg.switch !== 'auto') return true;
  return now.getTime() < Date.parse(`${cfg.until}T00:00:00Z`) + 2 * DAY_MS;
}

// cfg: CHRISTMAS (any switch but 'off'). css: the built URL of styles/season.css. It rides in the config object,
// never as a quoted href="..." in the script's text: tests and tools that read a page's own chunks out of its HTML
// with a pattern (leaves-1, overlay-4b) must not take it for one of them.
export function seasonScript(cfg, css) {
  check(cfg);
  const range = cfg.switch === 'on' ? [0, 1e8] : cfg.switch === 'preview' ? [1e9, 0] : [day(cfg.from), day(cfg.until)];
  const c = JSON.stringify({ f: range[0], u: range[1], c: css });
  return `(function(){var h=document.documentElement,c=${c},d=new Date,t=d.getFullYear()*1e4+d.getMonth()*100+100+d.getDate(),q,a;`
    + `try{q=new URLSearchParams(location.search).get('christmas');if(q=='on'||q=='off')sessionStorage.setItem('christmas',q);else q=sessionStorage.getItem('christmas')}catch(e){}`
    + `if(q=='off'||!(q=='on'||t>=c.f&&t<=c.u))return;h.dataset.season='christmas';`
    + `a=document.createElement('link');a.rel='stylesheet';a.href=c.c;a.setAttribute('blocking','render');document.head.append(a)})()`;
}
