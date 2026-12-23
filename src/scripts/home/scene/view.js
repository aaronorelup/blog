// The picture: the canvas's WebGL2, everything on the GPU, and draw(s, seconds), one frame from s.camera at the time of
// day s.mix. The light was traced when the world was baked, so a frame is the world, its ink, the leaves, the grass,
// the water, the sky and what drifts, a dozen draws; the two shadow maps (the garden's sun, the low light behind the
// house) are drawn again only while the time of day moves. s.renderer keeps the few names the tools and tests read.
import { layout, noiseMap, program, ready, shadowMap } from './gl.js';
import { buildFoliage, PUFFS, PUFF_KEYS } from './foliage.js';
import { buildDrift, buildGrass } from './life.js';
import { MATERIALS, MAT } from './materials.js';
import { lookAt, multiply, perspective, slant } from './math.js';
import { colourAt, lightAt } from './palette.js';
import { POND, STONES } from './plants.js';
import { breath } from './unpack.js';
import DRIFT from './shaders/drift.glsl';
import FLAKES from './shaders/flakes.glsl';
import GRASS from './shaders/grass.glsl';
import PUFF from './shaders/puffs.glsl';
import SHADOW from './shaders/shadow.glsl';
import SKY from './shaders/sky.glsl';
import WATER from './shaders/water.glsl';
import WORLD from './shaders/world.glsl';

const SUN_SIZE = 2048, ROOM_SIZE = 1024;
const TINTS = ['skyTop', 'skyLow', 'grassDark', 'grassTip', 'gravel', 'heri', 'cloud', 'cloudLow', 'water', 'waterDeep', 'koi'];

// worlds: the unpacked files' promises. The programs compile, and what is grown here grows, while those are on their way.
export async function createView(s, worlds) {
  const all = Promise.all(worlds);
  all.catch(() => {});                     // awaited below; a throw before that must not leave it unheard
  const gl = s.canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' });
  if (!gl) throw new Error('no webgl2');
  const defs = `#define MATS ${MATERIALS.length}\n#define CAT ${MAT.catCream}\n#define NOREN ${MAT.indigo}\n#define SHOJI ${MAT.shoji}`;
  const v = s.view = {
    gl, s, frame: new Float32Array(144), mats: new Float32Array(MATERIALS.length * 8), pal: new Float32Array(PUFF_KEYS.length * 9),
    V: new Float32Array(16), P: new Float32Array(16), sunM: new Float32Array(16), roomM: new Float32Array(16), shadowMix: -9,
    stones: new Float32Array(STONES.flatMap(([x, z]) => [x, z, 0])),
    world: program(gl, WORLD, defs), lawn: program(gl, WORLD, `${defs}\n#define LAWN`), ink: program(gl, WORLD, `${defs}\n#define INK`), shadow: program(gl, SHADOW, defs),
    puffs: program(gl, PUFF, PUFFS), puffInk: program(gl, PUFF, `${PUFFS}\n#define INK`), puffShadow: program(gl, PUFF, `${PUFFS}\n#define SHADOW`),
    sky: program(gl, SKY), grass: program(gl, GRASS), drift: program(gl, DRIFT),
  };
  const programs = [v.world, v.lawn, v.ink, v.shadow, v.puffs, v.puffInk, v.puffShadow, v.sky, v.grass, v.drift];
  if (s.winter) programs.push(v.flakes = program(gl, FLAKES));
  else programs.push(v.water = program(gl, WATER));
  s.renderer = {
    info: { render: { frame: 0, calls: 0, triangles: 0 } },
    getContext: () => gl, getPixelRatio: () => pixelRatio(s),
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
  s.camera = { position: [0, 3, 19], target: [0, 2, 0], fov: 46, aspect: 1 };

  const { BYTE, UNSIGNED_BYTE, SHORT, FLOAT } = gl;
  await breath();
  const leaves = buildFoliage({ snow: s.winter });
  v.leaves = { ...leaves, ...layout(gl, leaves.data, 48, [[0, 4, FLOAT, false, 0], [1, 4, FLOAT, false, 16], [2, 4, FLOAT, false, 32]], { every: 1 }) };
  await breath();
  const grass = s.winter ? new Float32Array(0) : buildGrass(innerWidth < 640 ? 1300 : 2600, true);
  v.tufts = { count: grass.length / 4, ...layout(gl, grass, 16, [[0, 4, FLOAT, false, 0]], { every: 1 }) };
  await breath();
  const drift = buildDrift(s.winter ? 0 : innerWidth < 640 ? 70 : 240, { winter: s.winter });
  v.drifting = { ...drift, ...layout(gl, drift.data, 32, [[0, 4, FLOAT, false, 0], [1, 4, FLOAT, false, 16]], { every: 1 }) };
  if (!s.winter) {
    const disc = Array.from({ length: 34 }, (_, i) => (i ? [Math.cos((i / 32) * Math.PI * 2), Math.sin((i / 32) * Math.PI * 2)] : [0, 0])).flat();
    v.pond = layout(gl, new Float32Array(disc), 8, [[0, 2, FLOAT, false, 0]]);
  }
  v.none = gl.createVertexArray();
  v.block = gl.createBuffer();
  gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, v.block);
  gl.bufferData(gl.UNIFORM_BUFFER, v.frame.byteLength, gl.DYNAMIC_DRAW);
  v.sunMap = shadowMap(gl, SUN_SIZE); v.roomMap = shadowMap(gl, ROOM_SIZE); noiseMap(gl);
  gl.enable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  v.sets = (await all).flatMap(({ data, index, sets }) => {
    const { vao, buffer } = layout(gl, data, 16, [[0, 3, SHORT, false, 0], [1, 2, UNSIGNED_BYTE, false, 6], [2, 4, BYTE, true, 8], [3, 3, UNSIGNED_BYTE, false, 12]], { index });
    return sets.filter(({ name }) => !(s.winter && (name === 'pond' || name === 'noren'))).map((set) => ({ ...set, vao, buffer, at: [0, 0, 0] }));
  });
  await ready(gl, programs);
}

const pixelRatio = (s) => Math.min(devicePixelRatio || 1, s.dpr);

// the drawing buffer at the window's size and the tier's pixel ratio
export function fit(s) {
  const r = pixelRatio(s), w = Math.round(innerWidth * r), h = Math.round(innerHeight * r);
  if (s.canvas.width !== w || s.canvas.height !== h) { s.canvas.width = w; s.canvas.height = h; }
}

const put = (a, at, v, w) => { a[at] = v[0]; a[at + 1] = v[1]; a[at + 2] = v[2]; if (w !== undefined) a[at + 3] = w; };

// The world at another time of day (0 day, 1 night): every colour and the light, for the next frame.
export function paint(s, m) {
  const v = s.view, L = lightAt(m), f = v.frame;
  s.mix = m;
  v.light = L;
  put(f, 60, L.sun, 0); put(f, 64, L.room, 0); put(f, 68, L.sunC); put(f, 72, L.roomC); put(f, 76, L.fill); put(f, 80, L.floor); put(f, 84, L.lamp); put(f, 140, L.inside);
  put(f, 88, colourAt('ink', m));
  TINTS.forEach((key, i) => put(f, 92 + i * 4, colourAt(key, m)));
  MATERIALS.forEach(([, { key, e, flat, lamp = 1, pat = 0 }], i) => {
    put(v.mats, i * 8, colourAt(key, m), pat);
    put(v.mats, i * 8 + 4, e ? colourAt(e, m) : [0, 0, 0], flat ? -1 : lamp);
  });
  PUFF_KEYS.flat().forEach((key, i) => put(v.pal, i * 3, colourAt(key, m)));
  v.petal = colourAt('petal', m); v.flake = colourAt('flake', m);
}

function shadows(s, v) {
  const { gl } = v;
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
  gl.disable(gl.CULL_FACE);
  for (const [map, out, dir, at, w, h, leaves] of [
    [v.sunMap, v.sunM, v.light.sun, [-2, -1, 7], 25, 21, true], [v.roomMap, v.roomM, v.light.room, [-2.7, 4.8, -5], 9.6, 4.8, false]]) {
    slant(out, dir, at, w, h, 45);
    gl.bindFramebuffer(gl.FRAMEBUFFER, map.fbo);
    gl.viewport(0, 0, map.size, map.size);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(v.shadow.p);
    gl.uniformMatrix4fv(v.shadow.u.uLight, false, out);
    for (const set of v.sets) if (!/^(far|ground|bulbs)$/.test(set.name)) drawSet(v, v.shadow, set, 0, set.count);
    if (!leaves) continue;
    gl.useProgram(v.puffShadow.p);
    gl.uniformMatrix4fv(v.puffShadow.u.uLight, false, out);
    gl.bindVertexArray(v.leaves.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, v.leaves.outlined);
  }
  gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.enable(gl.CULL_FACE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, v.sunMap.tex);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, v.roomMap.tex);
}

function drawSet(v, prog, set, from, count) {
  const { gl } = v;
  gl.bindVertexArray(set.vao);
  gl.uniform4f(prog.u.uSet, set.at[0], set.at[1], set.at[2], set.scale);
  gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, (set.start + from) * 2);
  v.calls++; v.triangles += count / 3;
}

export function draw(s, seconds) {
  const v = s.view, { gl, frame: f } = v, c = s.camera, { width, height } = s.canvas;
  v.calls = v.triangles = 0;
  const moved = Math.abs(s.mix - v.shadowMix);
  const tan = Math.tan((c.fov * Math.PI) / 360);
  lookAt(v.V, c.position, c.target);
  perspective(v.P, c.fov, c.aspect, 0.1, 400);
  multiply(f, v.P, v.V);
  put(f, 48, c.position, seconds);
  f[52] = v.V[0]; f[53] = v.V[4]; f[54] = v.V[8]; f[55] = (2 * tan) / innerHeight;
  f[56] = v.V[1]; f[57] = v.V[5]; f[58] = v.V[9]; f[59] = s.mix;
  f[91] = innerWidth < 640 ? 1.5 : 2;                              // the ink line's width, in CSS px
  f[136] = POND.x; f[137] = POND.z;
  const upload = () => { gl.bindBuffer(gl.UNIFORM_BUFFER, v.block); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, f); };
  if (moved > 0.02 || (moved && (s.mix === 0 || s.mix === 1))) {
    upload();
    shadows(s, v);
    f.set(v.sunM, 16); f.set(v.roomM, 32);
    v.shadowMix = s.mix;
  }
  upload();
  gl.viewport(0, 0, width, height);
  gl.clear(gl.DEPTH_BUFFER_BIT);

  for (const prog of [v.world, v.lawn, v.ink]) {
    gl.useProgram(prog.p);
    gl.uniform4fv(prog.u.uMat, v.mats);
    if (prog === v.lawn) { gl.uniform1f(prog.u.uPond, s.winter ? 0 : 1); gl.uniform3fv(prog.u.uStones, v.stones); }
    if (prog === v.ink) gl.cullFace(gl.FRONT);
    for (const set of v.sets) {
      if (prog === v.ink) { if (set.ink) drawSet(v, prog, set, 0, set.ink); }
      else if ((set.name === 'ground') === (prog === v.lawn)) drawSet(v, prog, set, 0, set.count);
    }
  }
  gl.cullFace(gl.BACK);
  if (v.tufts.count) {
    gl.disable(gl.CULL_FACE);
    gl.useProgram(v.grass.p);
    instances(v, v.tufts.vao, gl.TRIANGLES, 9, Math.round(v.tufts.count * s.lush));
    gl.enable(gl.CULL_FACE);
  }
  gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  for (const [prog, count] of [[v.puffs, v.leaves.count], [v.puffInk, v.leaves.outlined]]) {
    gl.useProgram(prog.p);
    gl.uniform3fv(prog.u.uPal, v.pal);
    instances(v, v.leaves.vao, gl.TRIANGLE_STRIP, 4, count);
  }
  gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  if (v.pond) {
    gl.disable(gl.CULL_FACE);
    gl.useProgram(v.water.p);
    gl.bindVertexArray(v.pond.vao);
    gl.drawArrays(gl.TRIANGLE_FAN, 0, 34);
    gl.enable(gl.CULL_FACE);
  }
  gl.useProgram(v.sky.p);
  gl.uniform4f(v.sky.u.uLens, tan * c.aspect, tan, 0, 0);
  gl.bindVertexArray(v.none);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  drifting(s, v, seconds);
  gl.bindVertexArray(null);
  const info = s.renderer.info.render;
  info.frame++; info.calls = v.calls + 2; info.triangles = Math.round(v.triangles);
}

function instances(v, vao, mode, verts, n) {
  if (!n) return;
  v.gl.bindVertexArray(vao);
  v.gl.drawArraysInstanced(mode, 0, verts, n);
  v.calls++; v.triangles += n * (mode === v.gl.TRIANGLES ? verts / 3 : 2);
}

function drifting(s, v, seconds) {
  const { gl, drifting: d } = v;
  gl.disable(gl.CULL_FACE);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  if (v.snow) {
    gl.useProgram(v.flakes.p);
    gl.uniform3fv(v.flakes.u.uTint, v.flake);
    gl.depthMask(false);
    instances(v, v.snow.vao, gl.TRIANGLE_STRIP, 4, s.petalCount);
  }
  gl.useProgram(v.drift.p);
  gl.uniform3fv(v.drift.u.uPetal, v.petal);
  instances(v, d.vao, gl.TRIANGLE_STRIP, 4, Math.min(d.petals, s.petalCount));
  gl.depthMask(false);
  const from = (n, count) => {                                     // the same buffer, from instance n on
    gl.bindVertexArray(d.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, d.buffer);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, n * 32);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, n * 32 + 16);
    if (count) instances(v, d.vao, gl.TRIANGLE_STRIP, 4, count);
  };
  if (s.mix > 0.02) from(d.petals, d.lights);
  if (!s.reduced) from(d.petals + d.lights, d.steam);
  from(0, 0);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  gl.enable(gl.CULL_FACE);
}

// One frame at the frame loop's time, as the camera stands; a still world (reduced motion, or a test that sets s.moment)
// stands at one moment of its wind.
export function render(s, ts) {
  const seconds = s.moment ?? (s.reduced ? 8 : ts / 1000);
  s.fall?.(s, seconds);
  draw(s, seconds);
  s.drewAt = ts;
}
