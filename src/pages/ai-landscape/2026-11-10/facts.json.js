// /ai-landscape/2026-11-10/facts.json : what the proof card says of every claim the page shows (ui/proof.js), so the
// page itself carries only their ids. Which claims those are is read off the page, rendered here once more.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Page from '../../../components/ai-landscape/2026-11-10/Page.astro';
import { proofOf } from '../../../components/ai-landscape/2026-11-10/data/view.js';

export async function GET() {
  const html = await (await AstroContainer.create()).renderToString(Page, { props: { dated: true } });
  const ids = [...new Set([...html.matchAll(/ data-fact="([^"]+)"/g)].map((m) => m[1]))];
  const facts = Object.fromEntries(ids.map((id) => [id, proofOf(id)]).filter(([, proof]) => proof));
  return new Response(JSON.stringify(facts), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
