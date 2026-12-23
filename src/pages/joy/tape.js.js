// One standalone bundle for the Music library, the chair and the static labs.
// Other pages only request it after a listener has started playback.
import { build } from 'esbuild';
import fs from 'node:fs/promises';

// The player needs a song's name, file, length and cover. The rest of music.json is the page's.
const songs = {
  name: 'songs',
  setup(b) {
    b.onLoad({ filter: /data[\\/]music\.json$/ }, async ({ path }) => {
      const slim = ({ title, audio, duration, art, previousAudio }) => ({ title, audio, duration, art, previousAudio });
      const { films, ...music } = JSON.parse(await fs.readFile(path, 'utf8'));
      const contents = JSON.stringify(Object.fromEntries(Object.entries(music).map(([k, v]) => [k, Array.isArray(v) ? v.map(slim) : slim(v)])));
      return { contents, loader: 'json' };
    });
  },
};

export async function GET() {
  const result = await build({
    entryPoints: ['src/scripts/deck.js'],
    bundle: true, write: false, minify: true, format: 'iife', target: 'es2020', plugins: [songs],
  });
  return new Response(result.outputFiles[0].contents, { headers: { 'Content-Type': 'text/javascript' } });
}
