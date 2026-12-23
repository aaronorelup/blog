// /ai-landscape/2026-12-23/facts.json : every claim of the page with its sources, for the proof card (ui/proof.js) and
// for anyone who wants the data. c: { id: [sentence, 1 confirmed or 0 reported, read, holds until, [source numbers]] },
// s: [[url, title, publisher, dated]]. It never imports the page: that once turned the order of its stylesheets round.
import { CLAIMS, SOURCES } from '../../../components/ai-landscape/2026-12-23/data/view.js';

export function GET() {
  const c = Object.fromEntries(Object.entries(CLAIMS).map(([id, x]) => [id, [x.say, x.sure === 'confirmed' ? 1 : 0, x.read, x.until || '', x.src]]));
  const s = SOURCES.map((x) => [x.url, x.title, x.publisher, x.date || '']);
  return new Response(JSON.stringify({ c, s }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
