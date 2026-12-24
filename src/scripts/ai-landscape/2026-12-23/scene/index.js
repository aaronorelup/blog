// The engine: one renderer, one frame loop, and the context every section is built with.
// Each frame it resets the shared pieces to their defaults, lets the section that owns the scroll position say
// what it wants, then draws that. A section module is loaded when its section is within 1.5 screens:
// sections/<data-sec>.js exports create(ctx, el, sec) and returns { enter, update(t, dt), leave, dispose }.
import { Scene, SRGBColorSpace, WebGLRenderer } from 'three';
import '../core/older.js';
import { lazy } from '../core/dom.js';
import { createWatchdog, RUNGS } from '../core/quality.js';
import { createAhead } from './ahead.js';
import { createRig } from './camera.js';
import { createDoors } from './doors.js';
import { createHouse } from './house.js';
import { createInk } from './ink.js';
import { createLabels } from './labels.js';
import { createMaterials } from './materials.js';
import { createRow } from './row.js';
import { createStudio } from './studio.js';
import { createTextures } from './textures.js';
import { createThread } from './thread.js';
import { createWorlds } from './world.js';

const SECTIONS = import.meta.glob('../sections/*.js');
const FACES = ['400 120px "League Gothic"', '600 20px "Karla"', 'italic 400 30px "Instrument Serif"', '400 30px "Instrument Serif"'];

export async function mount(boot) {
  const { canvas, clock, input, state, rung, phone, reduced, query, data, toText, guide = null, cadence = 0 } = boot;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.sortObjects = true;
  const scene = new Scene();
  // (a font that hangs does not hold the page: the words are then drawn in the next best face)
  await Promise.race([Promise.all(FACES.map((f) => document.fonts.load(f))).catch(() => {}), new Promise((go) => { setTimeout(go, 4000); })]);

  const ctx = { canvas, renderer, scene, clock, input, state, data, phone, reduced, query, quality: { ...rung }, time: 0 };
  ctx.ahead = createAhead(ctx);
  ctx.mats = createMaterials();
  ctx.textures = createTextures(ctx);
  ctx.rig = createRig(ctx);
  ctx.camera = ctx.rig.camera;
  ctx.house = createHouse(ctx);
  ctx.studio = createStudio(ctx);
  ctx.ink = createInk(ctx);
  ctx.doors = createDoors(ctx);
  ctx.labels = createLabels(ctx);
  ctx.row = createRow(ctx);
  ctx.worlds = createWorlds(ctx);
  ctx.createThread = (options) => createThread(ctx, options);
  // Scroll the page to a section (by id), or to a point inside it: u screens from its start.
  ctx.scrollTo = (id, u = 0) => {
    const sec = clock.sections.find((x) => x.id === id);
    if (sec && guide && guide.to(sec.s0 + u)) return;
    if (sec) window.scrollTo({ top: clock.pixels(sec.s0 + u), behavior: reduced ? 'auto' : 'smooth' });
  };

  // the watchdog hears real frame times, but not while a section or a world is being built (shaders, textures)
  let quiet = 0;
  ctx.hush = (ms = 1500) => { quiet = Math.max(quiet, performance.now() + ms); };
  ctx.hush();
  const size = { w: 0, h: 0, dpr: 0 };
  function resize() {
    size.w = window.innerWidth; size.h = window.innerHeight; size.dpr = window.devicePixelRatio;
    watchdog.refit();
    renderer.setPixelRatio(watchdog.quality.ratio);
    renderer.setSize(size.w, size.h, false);
    ctx.rig.resize(size.w, size.h);
    ctx.labels.resize(size.w, size.h);
    ctx.worlds.resize(size.w, size.h, renderer.getPixelRatio());
    ctx.ink.resize();
  }
  let live = true;
  const giveUp = () => { if (live) toText(); };
  // something the 3D page cannot do without did not arrive: the text version, at the reader's place
  ctx.lost = (what) => { if (live) { console.warn('ai-landscape: did not load.', what); giveUp(); } };
  const watchdog = createWatchdog(rung, {
    apply(q) { Object.assign(ctx.quality, q); state.tier = q.name; if (size.w) resize(); },
    onStatic: giveUp,
  }, cadence);
  resize();
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); giveUp(); });

  // ---- sections: loaded when near, built once per element, dropped when far
  const slots = new Map();
  function tend(sec) {
    let slot = slots.get(sec);
    if (!slot && sec.near) {
      const load = SECTIONS[`../sections/${sec.name}.js`];
      slot = { ctl: null, gone: false, hung: false };
      slots.set(sec, slot);
      // a chunk lost to a deploy reloads the page once. After that the page reads as text, at the reader's place:
      // a section without its module would stand empty (its states are drawn by it), so the text version shows it whole
      if (load) {
        lazy(load).then((m) => {
          // (it is built while the reader rests on the stop before it, or at once if they are nearly there)
          ctx.ahead.build(() => {
            if (slot.gone || !live) return;
            ctx.hush();
            const asked = ctx.textures.asked = [];
            try { slot.ctl = m.create(ctx, sec.el, sec); } catch (err) { console.warn('ai-landscape: a section did not start.', sec.name, err); giveUp(); return; }
            ctx.textures.asked = null;
            // its own pictures have to hang before its doors open, for eight seconds at the most
            const hung = () => { slot.hung = true; };
            Promise.all(asked).then(hung, hung); setTimeout(hung, 8000);
            if (slot.ctl) slot.ctl.range = [sec.s0, sec.s1];
            ctx.ahead.warm();
          }, () => clock.s > sec.s0 - 0.45 && clock.s < sec.s1 + 0.45);
        }).catch((err) => {
          console.warn('ai-landscape: a section did not load.', sec.name, err);
          if (err && err.spent) giveUp();
        });
      }
    } else if (slot && sec.far && clock.current !== sec) {
      slot.gone = true;
      if (slot.ctl && slot.ctl.dispose) slot.ctl.dispose();
      slots.delete(sec);
    }
    return slot;
  }

  // the title and the rail are ink by day and lamplight by night, or in a dark room
  let dark = null;
  const root = document.documentElement;
  function tone() {
    const w = ctx.worlds.active, on = w && w.open > 0.55 ? w.cfg.theme.chrome === 'dark' : ctx.doors.k < 0.5 && ctx.house.night > 0.5;
    if (on === dark) return;
    dark = on; if (on) root.dataset.chrome = 'dark'; else delete root.dataset.chrome;
  }

  let active = null, wait = 1;      // wait: how far the doors stand shut before a section that is not built yet, or a place without its picture
  let lastStop = null, shut = 0;
  // dt: the frame time clamped for the animation. real: the frame's true length, for the watchdog
  function frame(dt, time, real = dt) {
    if (!live) return;
    if (window.devicePixelRatio !== size.dpr) { ctx.hush(); resize(); }          // (a zoom, or another monitor)
    ctx.time = time; ctx.dt = dt;
    ctx.mats.shared.uTime.value = reduced ? 0 : time;          // reduced motion: the dust and the iris edge hold still
    ctx.row.reset(); ctx.studio.reset(); ctx.rig.reset(); ctx.worlds.reset(); ctx.house.reset(); ctx.doors.reset();
    ctx.rig.nudge = guide ? guide.nudge : 0;

    let slot = null;
    for (const sec of clock.sections) { const s = tend(sec); if (sec === clock.current) slot = s; }
    const cur = clock.current;
    const next = slot && slot.ctl ? slot : null;
    if (next !== active) {
      if (active && active.ctl.leave) active.ctl.leave();
      if (next && next.ctl.enter) next.ctl.enter();
      if (!active || !next) ctx.rig.cut();          // a scene arriving or leaving cuts. Between two sections the rig eases
      active = next;
    }
    if (active) {
      // reduced motion: a section may name still stops (t values). The clock snaps to the nearest, with a short fade
      let t = cur.t;
      const stops = reduced && active.ctl.stops;
      if (stops && stops.length) {
        t = stops.reduce((a, b) => (Math.abs(b - cur.t) < Math.abs(a - cur.t) ? b : a));
        const key = `${cur.id}:${t}`;
        if (lastStop && lastStop !== key) { document.documentElement.classList.add('ail-cut'); setTimeout(() => document.documentElement.classList.remove('ail-cut'), 210); }
        lastStop = key;
      }
      active.ctl.update(t, dt, t * cur.screens);
    } else { ctx.rig.to(ctx.rig.stops.row); ctx.house.at('tea', { night: cur && cur.index > 1 ? 1 : 0 }); }
    // (doors that are shut wait for the picture too. Once they are open nothing slams them)
    wait = active && ((active.hung && ctx.house.standing()) || Math.max(wait, ctx.doors.k) < 0.97) ? Math.max(0, wait - dt / 0.8) : 1;
    // (and doors caught half way by a quick scroll slide the rest: they never vanish)
    ctx.doors.k = shut = Math.max(ctx.doors.k, wait, shut - dt * 5);

    ctx.rig.update(dt, input);
    ctx.row.update(dt, time, input);
    ctx.house.update(dt, ctx.studio);
    ctx.studio.update(dt);
    ctx.worlds.update();
    ctx.ink.update(dt);
    ctx.doors.update();
    ctx.labels.update();
    tone();
    renderer.render(scene, ctx.camera);
    ctx.ahead.tick();
    state.frames++;
    const c = ctx.camera.position;
    state.camera = { x: +c.x.toFixed(3), y: +c.y.toFixed(3), z: +c.z.toFixed(3), fov: +ctx.camera.fov.toFixed(2) };
    input.moved = false;
    if (performance.now() >= quiet) watchdog.sample(real);
  }

  // hooks for tests and screenshots: the context itself, the watchdog's pace, one stack shown in the five states, and its
  // verdict on a steady frame time (a fresh one, fed `seconds` of `frameMs` frames on a display of `cadenceMs`; or
  // `frameMs` a list of [ms, seconds] runs fed in turn, `seconds` then ignored)
  state.debug = {
    ctx,
    pace: cadence, limit: watchdog.limit,      // the display's pace this load handed the watchdog (seconds a frame), and its limit (ms)
    judge(frameMs, cadenceMs = 0, seconds = 40, name = 'low') {
      const out = { steps: 0, gaveUp: null };
      const w = createWatchdog({ ...RUNGS[name], pinned: false }, { apply() { out.steps++; }, onStatic() { out.gaveUp = out.gaveUp ?? at; } }, cadenceMs / 1000);
      let at = 0;
      for (const [ms, s] of Array.isArray(frameMs) ? frameMs : [[frameMs, seconds]]) {
        for (const end = at + s; at < end && out.gaveUp == null; at += ms / 1000) w.sample(ms / 1000);
      }
      const { ratio, dust, props } = w.quality;
      return { ...out, steps: out.steps - 1, limit: w.limit, ratio, dust, props };
    },
    states(id, list = ['solid', 'hatch', 'frost', 'dotted', 'hollow', 'solid', 'hatch', 'frost', 'hollow']) {
      ctx.row.tower(id).setCells(list.map((s) => ({ s, g: [] })), true);
    },
  };

  return {
    frame,
    resize() { ctx.hush(); resize(); },
    dispose() {
      live = false;
      for (const slot of slots.values()) { slot.gone = true; if (slot.ctl && slot.ctl.dispose) slot.ctl.dispose(); }
      slots.clear();
      ctx.ahead.dispose();
      renderer.dispose();
      if (state.debug && state.debug.ctx === ctx) state.debug = null;          // (it would keep every picture in memory)
      const lose = renderer.getContext().getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
    },
  };
}
