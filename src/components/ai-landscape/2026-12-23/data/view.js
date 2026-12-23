// The edition's data as the page reads it: the facts file, an id for every claim (the proof cards, facts.json and the
// sources page share them), and the small packet the scene gets (#ail-data).
import DATA from '../../../../data/ai-landscape/2026-12-23.json' with { type: 'json' };
import { COPY, MAKER, NAME, PARTS } from './copy.js';

export { COPY, MAKER, NAME, PARTS };
export const DATE = DATA.date;
export const BEFORE = DATA.before;
export const ORDER = ['anthropic', 'openai', 'google', 'meta', 'xai'];
export const SOURCES = DATA.sources;
export const CROSS = DATA.cross;
export const WALK = DATA.walk; // what the story itself leans on, by its chapters
export const FIVE = ORDER.map((id) => ({ ...DATA.companies[id], id, brand: NAME[id], maker: MAKER[id] }));
export const company = (id) => FIVE.find((c) => c.id === id);
export const JOBS = COPY.jobs.order.map((id) => DATA.jobs.find((j) => j.id === id)).filter(Boolean);

// A claim's id is where it stands in the file: openai-bestat-0, write-claims-2, walk-hearing-0
const ids = new Map();
export const CLAIMS = {};
const isClaim = (n) => Array.isArray(n.src) && typeof n.say === 'string';
(function walk(node, path) {
  if (!node || typeof node !== 'object') return;
  if (isClaim(node)) { const id = path.join('-').toLowerCase().replace(/[^a-z0-9]+/g, '-'); ids.set(node, id); CLAIMS[id] = node; return; }
  for (const [k, v] of Object.entries(node)) {
    const own = Array.isArray(node) && v && typeof v === 'object' ? v.id || v.layer || (v.from && `${v.from}-${v.to}-${v.kind}`) || v.company || k : k;
    walk(v, path.length || !['companies', 'jobs'].includes(k) ? (k === 'claim' ? path : [...path, own]) : []);
  }
})({ companies: DATA.companies, jobs: Object.fromEntries(DATA.jobs.map((j) => [j.id, j])), cross: DATA.cross, walk: DATA.walk }, []);
export const idOf = (claim) => ids.get(claim) || '';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const day = (iso, short = false) => { const [y, m, d] = String(iso).split('-').map(Number); const name = short ? MONTHS[m - 1].slice(0, 3) : MONTHS[m - 1]; return d ? `${name} ${d}${short ? '' : `, ${y}`}` : iso; };
export const money = (n) => (n == null ? '' : n === 0 ? COPY.rooms.free : `$${Number.isInteger(n) ? n : n.toFixed(2)}`);
export const place = (n) => `${n}${['th', 'st', 'nd', 'rd'][n % 10 > 3 || (n % 100) - (n % 10) === 10 ? 0 : n % 10]}`;

// One plan a company sells for each price step: free, about 20 dollars, 100 and up
export const planAt = (c, step) => {
  const paid = c.plans.filter((p) => p.usdPerMonth > 0);
  if (step === 0) return c.plans.find((p) => p.usdPerMonth === 0) || null;
  if (step === 1) return paid.filter((p) => p.usdPerMonth >= 15 && p.usdPerMonth <= 35)[0] || null;
  return paid.find((p) => p.usdPerMonth >= 99) || null;
};

const STATE = { released: 'solid', preview: 'hatch', announced: 'frost', 'not-said': 'dotted', none: 'hollow' };
const short = (s) => String(s).replace(/ (out of 100|points)$/, '').replace(/ of 100 tasks$/, '');
export const RANK = (j) => Object.fromEntries(ORDER.map((id) => { const r = (j.ranking || []).find((x) => x.company === id); return [id, r ? { place: r.place, name: r.name, score: r.score, n: short(r.score) } : null]; }));

// what the scene draws: names, the nine cells of each stack, each job's places, the agents' prices
const packet = {
  order: ORDER,
  p: Object.fromEntries(FIVE.map((c) => [c.id, {
    name: c.brand, maker: c.maker, one: c.inOneLine.say, price: money(c.agent.usdPerMonth), agent: c.agent.name,
    stack: PARTS.map((part) => { const l = c.layers.find((x) => x.layer === part.id); return { s: STATE[l.state] || 'solid', g: l.madeBy && ORDER.includes(l.madeBy) && l.madeBy !== c.id ? [l.madeBy] : [] }; }),
    plans: [0, 1, 2].map((s) => { const p = planAt(c, s); return p && [money(p.usdPerMonth), p.usdPerMonth ? p.name : '']; }),
  }])),
  parts: PARTS.map((p) => p.name),
  say: { untested: COPY.jobs.untested, untold: COPY.rooms.untold },
  jobs: JOBS.map((j) => ({ id: j.id, co: j.company, test: j.test ? j.test.name : '', by: j.test ? j.test.by : '', rank: ORDER.map((id) => { const r = RANK(j)[id]; return r ? [r.place, r.name, r.n] : null; }) })),
};
export const json = JSON.stringify(packet).replace(/</g, '\\u003c');
