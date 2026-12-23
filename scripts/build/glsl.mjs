// The homepage's shaders (src/scripts/home/scene/shaders/*.glsl) as strings a browser can take: comments and spare
// white space off, preprocessor lines on lines of their own, and the two stages, parted by //@fragment, as an array.
const stage = (src) => src.replace(/\/\*[^]*?\*\/|\/\/.*$/gm, '').split('\n').map((l) => l.trim()).filter(Boolean)
  .reduce((out, l) => out + (l.startsWith('#') ? `\n${l}\n` : `${l} `), '')
  .replace(/ *([-+*/=<>,;:?(){}&|!]) */g, (m, c, at, all) => (all.lastIndexOf('#', at) > all.lastIndexOf('\n', at) ? m : c))
  .replace(/\n+/g, '\n').trim();

export default function glsl() {
  return {
    name: 'glsl',
    enforce: 'pre',
    transform(code, id) {
      if (!id.split('?')[0].endsWith('.glsl')) return null;
      return { code: `export default ${JSON.stringify(code.split('//@fragment').map(stage))};`, map: null };
    },
  };
}
