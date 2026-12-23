// /ai-landscape/2026-11-10/facts.json : what the proof card says of every claim the page shows (ui/proof.js), so the
// page itself carries only their ids. It never imports the page: that once turned the order of the page's stylesheets
// round (npm test, "the sheets keep their order").
import { proofOf } from '../../../components/ai-landscape/2026-11-10/data/view.js';
import { SHOWN } from '../../../components/ai-landscape/2026-11-10/data/shown.js';

export function GET() {
  const facts = Object.fromEntries([...SHOWN].map((id) => [id, proofOf(id)]));
  return new Response(JSON.stringify(facts), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
