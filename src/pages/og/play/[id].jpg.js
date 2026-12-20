// Share the standalone works with their own title and description, using the
// same card renderer as the other pages. Read the catalogue as data only.
import fs from 'node:fs';
import { publicFile } from '../../../lib/paths.js';
import { pageImage } from '../../../lib/og/image.js';

export function getStaticPaths() {
  const source = fs.readFileSync(publicFile('/labs/strange-signals/play/catalogue.js'), 'utf8');
  const { works, categories } = JSON.parse(source.trim().replace(/^window\.playCatalogue\s*=\s*/, '').replace(/;$/, ''));
  return works.filter(({ slug }) => /^\d{2}$/.test(slug)).map(({ slug, category, title, summary }) => ({
    params: { id: slug },
    props: { name: 'play-' + slug, eyebrow: 'Try the prompts · ' + categories[category], title, line: summary, glyph: 'house' },
  }));
}

export async function GET({ props }) {
  const { jpg } = await pageImage(props);
  return new Response(jpg, { headers: { 'Content-Type': 'image/jpeg' } });
}
