// The Christmas look's pre-paint script (data/season.js), inlined by chrome/Head.astro after the day/night one. It is
// the look's one decision, written small because every page built with Head carries it while the season can still
// come round (tests/unit/season.test.mjs runs it as a page would, over the whole table below):
//   in season = switch 'on', or switch 'auto' and today, by the visitor's own calendar, from `from` to `until`
//   offered   = in season, or the address says ?christmas=on       -> <html data-season-offer="<id>">, then
//               styles/season.css, linked with blocking="render" so a browser that honours it (Chrome, Edge) never
//               paints a page in season without it, and once that sheet has loaded, scripts/season.js (the visitor's
//               switch, so a sheet that fails or comes late never leaves a bare button); not offered, nothing loads
//   on        = offered, unless ?christmas=off or this visitor stored 'off' (?christmas=on wins over both)
//                                                                  -> <html data-season="christmas">
// Blocked storage counts as no choice. scripts/tools/budgets.mjs weighs what an offered page loads (its "in season" row).

// Where a visitor's choice for one season is kept (scripts/season.js writes it as 'season-' + the offer's id).
export const seasonKey = (cfg) => `season-${cfg.id}`;

const day = (iso) => Number(iso.replace(/-/g, ''));
const DAY_MS = 864e5;
const ISO = /^\d{4}-\d{2}-\d{2}$/;

// A switch or a date typed wrong fails the build, where a page would quietly show the wrong thing.
function check(cfg) {
  const bad = !['auto', 'on', 'off'].includes(cfg.switch) ? `switch '${cfg.switch}' (auto, on or off)`
    : !ISO.test(cfg.from) || !ISO.test(cfg.until) ? `dates '${cfg.from}' to '${cfg.until}' (YYYY-MM-DD)`
    : cfg.from > cfg.until ? `from ${cfg.from} after until ${cfg.until}`
    : !/^[a-z0-9-]+$/.test(cfg.id ?? '') ? `id '${cfg.id}'` : '';
  if (bad) throw new Error(`src/data/season.js CHRISTMAS: ${bad}`);
}

// Whether a build made at `now` carries the script: never with the switch 'off', and on 'auto' until 00:00 UTC two
// days after `until` (half a day after the last time zone has left that day), so a build after the season ships none.
export function seasonShips(cfg, now = new Date()) {
  check(cfg);
  if (cfg.switch === 'off') return false;
  return cfg.switch === 'on' || now.getTime() < Date.parse(`${cfg.until}T00:00:00Z`) + 2 * DAY_MS;
}

// cfg: CHRISTMAS (switch 'on' or 'auto'). css, js: the built URLs of styles/season.css and scripts/season.js. They
// ride in the config object, never as a quoted src="..." or href="..." in the script's text: tests and tools that
// read a page's own chunks out of its HTML with a pattern (leaves-1, overlay-4b) must not take these for them.
export function seasonScript(cfg, css, js) {
  check(cfg);
  const on = cfg.switch === 'on';
  const c = JSON.stringify({ f: on ? 0 : day(cfg.from), u: on ? 1e8 : day(cfg.until), i: cfg.id, c: css, j: js });
  return `(function(){var h=document.documentElement,c=${c},d=new Date,t=d.getFullYear()*1e4+d.getMonth()*100+100+d.getDate(),s,q,a,b;`
    + `try{s=localStorage.getItem('season-'+c.i)}catch(e){}try{q=new URLSearchParams(location.search).get('christmas')}catch(e){}`
    + `if(!(q=='on'||t>=c.f&&t<=c.u))return;h.dataset.seasonOffer=c.i;if(q=='on'||q!='off'&&s!='off')h.dataset.season='christmas';`
    + `a=document.createElement('link');a.rel='stylesheet';a.href=c.c;a.setAttribute('blocking','render');`
    + `a.onload=function(){b=document.createElement('script');b.type='module';b.src=c.j;document.head.append(b)};`
    + `document.head.append(a)})()`;
}
