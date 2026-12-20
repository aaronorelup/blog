// One standalone bundle for the Music library, the chair and the static labs.
// Other pages only request it after a listener has started playback.
import { build } from 'esbuild';

export async function GET() {
  const result = await build({
    entryPoints: ['src/scripts/deck.js'],
    bundle: true, write: false, minify: true, format: 'iife', target: 'es2020',
  });
  return new Response(result.outputFiles[0].contents, { headers: { 'Content-Type': 'text/javascript' } });
}
