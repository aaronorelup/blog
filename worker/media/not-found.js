// A path nothing answers: the site's 404 page (src/pages/404.astro) with status 404, checked every time. The asset
// server would send the page itself (not_found_handling "404-page"), but with the headers public/_headers gives the
// path that was asked for: a stylesheet asked for in the seconds between two deploys was then a year-long 404 in that
// browser. So wrangler.jsonc sends misses to the Worker, and this is what they get.
import { ORIGIN } from '../lib/build-files.js';

export async function notFound(env) {
  const page = await env.ASSETS.fetch(new Request(`${ORIGIN}/404`)); // dist/404.html, by the address the binding serves it at
  return new Response(page.ok ? page.body : null, { status: 404,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, must-revalidate' } });
}
