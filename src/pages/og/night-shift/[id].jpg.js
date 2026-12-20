import fs from 'node:fs';
import { publicFile } from '../../../lib/paths.js';
import { pageImage } from '../../../lib/og/image.js';

export function getStaticPaths() {
  const source = fs.readFileSync(publicFile('/labs/strange-signals/records/tracks.js'), 'utf8');
  const tracks = JSON.parse(source.trim().replace(/^window\.recordTracks\s*=\s*/, '').replace(/;$/, ''));
  const album = {
    id: 'album',
    title: 'Night Shift',
    description: 'Fold the sea, unstick the moon and return a stranger’s thunder. Nine songs for impossible jobs.',
  };
  return [album, ...tracks].map(({ id, title, description }) => ({
    params: { id },
    props: {
      name: 'night-shift-' + id,
      eyebrow: id === 'album' ? 'The album · 夜勤' : 'Night Shift · Track ' + id,
      title, line: description, glyph: 'house',
    },
  }));
}

export async function GET({ props }) {
  const { jpg } = await pageImage(props);
  return new Response(jpg, { headers: { 'Content-Type': 'image/jpeg' } });
}
