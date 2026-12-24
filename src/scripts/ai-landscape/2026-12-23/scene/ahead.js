// Work that would make a frame late is done before it is needed, in small pieces: a picture is handed to the graphics
// chip in the frame after it is unpacked, a section is built (and its shaders compiled) while the page stands still.
//   ahead.picture(run)            the next frame that has time. One a frame
//   ahead.build(run, due)         while the page rests, or first of all when due() says the reader is about to get there
//   ahead.warm()                  every new thing in the scene: its shaders, then its drawn sheets
const REST = 180;           // ms without a move before the page counts as standing still

export function createAhead(ctx) {
  const { renderer, scene, clock } = ctx;
  const pictures = [], builds = [], seen = new WeakSet();
  let movedAt = 0;
  // what a finished picture costs is its way to the chip. A sheet drawn in code and a picture file go the same way
  const upload = (t) => { if (t && t.isTexture && t.image && !t.isRenderTargetTexture && t.version > 0 && !seen.has(t)) { seen.add(t); pictures.push(() => renderer.initTexture(t)); } };
  const sheets = (root) => root.traverse((o) => {
    const m = o.material;
    if (!m) return;
    upload(m.map);
    if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u && u.value) upload(u.value);
  });
  const ahead = {
    picture: (run) => pictures.push(run),
    build: (run, due = () => false) => builds.push({ run, due }),
    warm() {
      for (const child of scene.children) {
        if (seen.has(child)) continue;
        seen.add(child);
        ahead.build(() => { if (child.parent) { renderer.compile(child, ctx.camera, scene); sheets(child); } });
      }
    },
    tick() {
      const now = performance.now();
      if (clock.moving) movedAt = now;
      const rest = now - movedAt > REST, soon = builds.findIndex((b) => b.due());
      if (soon >= 0) builds.splice(soon, 1)[0].run();
      else if (pictures.length) pictures.shift()();
      else if (rest && builds.length) builds.shift().run();
    },
    dispose() { pictures.length = builds.length = 0; },
  };
  return ahead;
}
