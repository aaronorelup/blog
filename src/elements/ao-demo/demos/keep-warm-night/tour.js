// The Player walks through the whole post: each part's telling, one after another, scrolled into view as it starts.
// Any press of the reader's ends it, like every other telling.
import { load, reduced } from '../keep-warm/sound.js';
import { M } from './play.js';
import data from './data.json';

const here = new Map();     // part -> its deck, for the parts on the page
let tour = null;            // { deck } while it runs

// What a telling needs, fetched while he talks, so a clip starts on his word.
const lanes = (end) => data.spin.lanes.map((l) => `spin/${l[0]}${end}`);
const pair = (p) => ['first', 'final'].map((k) => `pairs/${p.id}_${k}`);
const NEEDS = {
  asks: () => data.at.asks.map((t, i) => data.asks[i].file), sax: () => [1, 2, 3, 4].flatMap((i) => [`sax/${i}`, `sax/${i}_only`]),
  tunes: () => data.tunes.map((t) => `tunes/${t.file}`), spin: () => [...lanes(''), ...lanes('_raw')], bath: () => ['all', 'room', 'raw', 'band'].map((k) => `bath/${k}`), tests: () => pair(data.pairs[0]),
};
const fetchFor = (part) => part && [`tell/${part}`, ...(NEEDS[part]?.() || [])].forEach((n) => load(M + n).catch(() => {}));

export function enter(part, deck) {
  here.set(part, deck);
  return () => { if (tour?.deck === deck) tour = null; if (here.get(part) === deck) here.delete(part); };
}

const show = (el) => el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: el.offsetHeight > innerHeight * 0.8 ? 'start' : 'center' });

// A part further down may not have mounted yet: scrolling to it mounts it.
async function deckOf(part, mine) {
  const el = [...document.querySelectorAll('ao-demo[name="keep-warm-night"]')].find((x) => x.getAttribute('part') === part);
  if (!el) return null;
  show(el);
  for (let i = 0; i < 40 && !here.has(part) && tour === mine; i++) await new Promise((r) => setTimeout(r, 150));
  if (here.has(part)) show(here.get(part).host);
  return here.get(part);
}

export function tourOf(deck, part, order) {
  const say = deck.tell, stop = deck.stop, user = deck.user, first = order[0];
  const next = async () => {
    deck.over?.();
    if (tour?.deck !== deck) return;
    const mine = tour, to = order[order.indexOf(part) + 1];
    const d = to && await deckOf(to, mine);
    if (tour !== mine) return;
    if (!d) { tour = null; return; }
    await new Promise((r) => setTimeout(r, reduced() ? 0 : 700));
    if (tour !== mine) return;
    tour = { deck: d };
    d.telling();
  };
  deck.told = next;
  deck.telling = () => { say(); fetchFor(part); if (tour) fetchFor(order[order.indexOf(part) + 1]); };
  deck.user = (f) => user((...a) => { tour = null; deck.over?.(); return f(...a); });
  deck.root.querySelector('.kw-tell').onclick = () => {
    if (deck.host.aoPlaying() && deck.root.querySelector('.kw-tell').getAttribute('aria-pressed') === 'true') { tour = null; stop(); deck.over?.(); return; }
    tour = part === first ? { deck } : null;
    deck.telling();
  };
  deck.host.aoPause = () => { if (tour?.deck === deck) tour = null; stop(); deck.over?.(); };
}
