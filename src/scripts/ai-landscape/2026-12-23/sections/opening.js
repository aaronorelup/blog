// The opening: a flat poster seen from straight above, five lids and the title printed on the floor, that tilts into
// five stacks by a dolly zoom 0.9 s after the scene is up. The scroll then brings the camera down to the level row.
// pose(), place() and print() are exported for the ending, which runs the same move backwards. Tests read
// window.__landscape.opening { t } and may set { at }.
import { PerspectiveCamera, Vector3 } from 'three';
import { backOut, damp, easeIO, lerp, smooth, span } from '../core/clock.js';
import { $, $$ } from '../core/dom.js';
import { HOURS } from '../scene/studio.js';

const RAD = Math.PI / 180;
export const SUBJECT = [0, 2.7, 0];                 // the middle lid: what keeps its width through the dolly zoom
const HERO = { tilt: 69, turn: -2, look: [0.2, 0.7, 2.4], cy: 0.525 };
const HERO_PHONE = { tilt: 72, turn: -9, look: [0, 1.6, 0.6], cy: 0.37 };
const PX = 600;                                        // the size the floor print is drawn at, in pixels a letter
export const LID = { flat: 1.56, high: 0.92, up: 2.9, tight: 2.1 };  // the mark plate: its width lying on the lid, and held over the character

// The poster as the stylesheet lays it out, read off one proof tile: u pixels to a world unit at the lids, how
// many units the screen is tall, and z0, how far in front of the lids the screen's centre lies.
export function ground(ctx) {
  const tile = document.querySelector('.ail-open__proof > i').getBoundingClientRect();
  const box = ctx.canvas.getBoundingClientRect();
  const u = tile.width / 2.4 || Math.min(box.width / 24, box.height / 14.4);
  return { u, h: box.height, tall: box.height / u, z0: tile.width ? (box.top + box.height / 2 - tile.top - tile.height / 2) / u : 3.9 };
}

// The camera between the poster (e = 0, lens 5 degrees, straight above) and the three-quarter row (e = 1, lens 24).
// It stays on a sphere around SUBJECT whose radius follows the lens, so the lids keep their width on screen.
export function pose(ctx, e, g) {
  const h = ctx.phone ? HERO_PHONE : HERO;
  const fov = lerp(5, 24, Math.pow(e, 1.6));
  const r = g.tall / (2 * Math.tan((fov * RAD) / 2));
  const tilt0 = Math.asin((g.z0 + 0.6) / (g.tall / (2 * Math.tan(2.5 * RAD))));
  const tilt = lerp(tilt0, h.tilt * RAD, e), turn = h.turn * RAD * e;
  // a short screen: the row moves up so the print under it clears the words at the bottom (their size is in pixels)
  const lift = ctx.phone ? 0 : (g.h / 2 - 5.5 * g.u - 74 - Math.max(0, (g.h - 302 - 9.2 * g.u) / 2)) / (0.93 * g.u);
  return {
    pos: [SUBJECT[0] + r * Math.sin(tilt) * Math.sin(turn), SUBJECT[1] + r * Math.cos(tilt), SUBJECT[2] + r * Math.sin(tilt) * Math.cos(turn)],
    look: [h.look[0] * e, (h.look[1] - lift) * e, lerp(g.z0, h.look[2], e)],
    fov, cy: lerp(0.5, h.cy, e), tilt,
  };
}

// Set a lid plate to a width `s` and a height `up` above its stack (row.js derives both from lift and size).
export function place(lid, s, up) {
  const b = 0.5 * s + 0.231 - 0.45 * up;
  lid.lift = (-b + Math.sqrt(b * b + 0.4158 * up)) / 0.378;
  lid.size = s / (0.55 + 0.45 * lid.lift);
}

// Print on the floor the words of `el`, exactly where the page shows them on the poster. The element is the ruler:
// its letters are measured, then carried through the poster's camera down to the floor. Returns the printed type.
export function print(ctx, el, g, made) {
  const cs = getComputedStyle(el);
  const text = cs.textTransform === 'uppercase' ? el.textContent.toUpperCase() : el.textContent;
  const type = made || ctx.textures.title(text, PX);
  const img = type.texture.image;
  const probe = document.createElement('span');          // no size, on the baseline, where the pen starts
  probe.style.cssText = 'display:inline-block;width:0;height:0';
  el.prepend(probe);
  const pen = probe.getBoundingClientRect();
  probe.remove();
  const pen2d = document.createElement('canvas').getContext('2d');
  pen2d.font = `400 ${PX}px ${cs.fontFamily}`;
  const m = pen2d.measureText(text), k = parseFloat(cs.fontSize) / PX;
  const left = pen.left - (m.actualBoundingBoxLeft + 4) * k, top = pen.bottom - (m.actualBoundingBoxAscent + 4) * k;
  const stop = pose(ctx, 0, g);
  const cam = new PerspectiveCamera(stop.fov, ctx.camera.aspect, 0.5, 700);
  cam.position.set(...stop.pos); cam.up.set(0, 0, -1); cam.lookAt(...stop.look); cam.updateMatrixWorld();
  const box = ctx.canvas.getBoundingClientRect();
  const floor = (x, y) => {
    const v = new Vector3(((x - box.left) / box.width) * 2 - 1, 1 - ((y - box.top) / box.height) * 2, 0.5).unproject(cam).sub(cam.position);
    return v.multiplyScalar(-cam.position.y / v.y).add(cam.position);
  };
  const a = floor(left, top), b = floor(left + img.width * k, top + img.height * k);
  ctx.studio.setInk(type.texture, [a.x, b.z, b.x - a.x, a.z - b.z]);
  return type;
}

export function create(ctx, el, sec) {
  const { rig, row, studio, labels, input } = ctx;
  const towers = row.towers;
  const ruler = $('.ail-print span', el);
  const words = $('.ail-open__words', el);
  const caps = $$('.ail-open__co', el).map((li) => { const at = new Vector3(); return { li, at, pin: ctx.phone ? null : labels.pin(li, at, { ax: 0.5, ay: 0 }) }; });
  const skip = ctx.reduced || !!window.location.hash || window.scrollY > 100;
  const st = { live: false, warm: 0, clock: 0, born: -1, last: -1, type: null, laid: false, g: null, cy: 0.4, hover: -1, lifts: towers.map(() => 0) };
  const v = new Vector3();
  ctx.state.opening = { t: 0 };

  const layout = () => {
    st.g = ground(ctx); st.type = print(ctx, ruler, st.g, st.type); st.laid = true;
    // a phone: where the level row rests, just over the sheet of words, whatever the window's height
    st.cy = Math.max(0.25, Math.min(0.62, words.getBoundingClientRect().top / window.innerHeight - 0.17));
  };
  const onResize = () => { st.laid = false; };
  window.addEventListener('resize', onResize);
  const go = (i) => { const w = document.getElementById(towers[i].id); if (w) ctx.scrollTo(towers[i].id, Number(w.dataset.land) || 0); };
  // a click on the scene lands on <main>, which lies over the canvas: listen on the window and leave real controls alone
  const onClick = (e) => {
    if (ctx.clock.current !== sec || e.target.closest('a, button, summary, header, nav, dialog, aside')) return;
    const hit = row.pick(e.clientX, e.clientY);
    if (hit) go(hit.tower.index);
  };
  window.addEventListener('click', onClick);
  const over = caps.map((c, i) => { const f = () => { st.hover = i; }, g = () => { st.hover = -1; }; c.li.addEventListener('pointerenter', f); c.li.addEventListener('pointerleave', g); return () => { c.li.removeEventListener('pointerenter', f); c.li.removeEventListener('pointerleave', g); }; });
  // an inline "visible" would show through a hidden stage: every faded piece goes back to the stylesheet
  const clean = () => { for (const node of [words, ...caps.map((c) => c.li)]) { node.style.opacity = ''; node.style.visibility = ''; } };

  return {
    stops: [0, 0.6, 1],
    enter() { st.laid = false; st.last = -1; },
    leave() {
      for (const tw of towers) tw.lid.size = 1.1;
      clean();
      ctx.canvas.style.cursor = ''; st.hover = -1;
      if (st.live) st.clock = 60;                                  // left mid-intro: it does not resume on the way back
    },
    update(t, dt, u) {
      if (!st.laid) layout();
      if (st.born < 0) st.born = ctx.time;
      // the poster goes live once the plates and the characters have been drawn under the proof (or after 4 s, whatever
      // has loaded): the tilt then meets no new picture or shader, so its first frames do not stall
      const first = !st.live;
      const drawn = towers.every((tw) => tw.lid.mesh.material.uniforms.uMap.value && (tw.char.kind === 'orb3d' || tw.char.mesh.material.uniforms.uMap.value));
      if (drawn) st.warm++;
      if (first && (ctx.time - st.born > 4 || st.warm > 3)) { st.live = true; el.classList.add('is-live'); }
      // the intro's clock: real seconds, but a frame longer than 0.1 s counts as 0.1 s, so a machine that stalls still
      // shows the whole move. A test may pin it: opening.at = seconds
      const real = st.last < 0 ? 0 : Math.min(0.25, ctx.time - st.last);
      st.last = ctx.time;
      if (skip) st.clock = 60; else if (st.live) st.clock += Math.min(0.1, real);
      const time = ctx.state.opening.at ?? st.clock;
      const tau = span(time, 0.9, 3.5), e = easeIO(tau);          // hold 0.9 s, then the dolly zoom takes 2.6 s
      const down = easeIO(span(u, 0, 1));
      const drop = easeIO(span(u, 0.25, 0.85));

      const hero = pose(ctx, e, st.g);
      for (const b of studio.bays) b.show = smooth(span(Math.max(e, down), 0.35, 0.9));      // the boards come up out of the floor as the camera comes down
      hero.fit = 24.3 * Math.max(ctx.phone ? smooth(span(e, 0.4, 1)) : 0, Math.min(1, down * 5));
      rig.mix(hero, ctx.phone ? { ...rig.stops.row, cy: lerp(st.cy, rig.stops.row.cy, smooth(span(u, 1.1, 1.5))) } : rig.stops.row, down);
      if (tau < 1) rig.cut();                                      // the intro is already eased: no lag, so the width holds exactly
      rig.yaw = 0.06 * smooth(span(e, 0.3, 0.9));
      rig.pitch = 0.025 * smooth(span(e, 0.3, 0.9));
      studio.lamp.set(...HOURS.noon).lerp(v.set(...HOURS.hero), smooth(e));
      if (first) studio.snap();
      studio.ink = 1 - smooth(span(u, 0.15, 0.6));

      if (!input.touch && input.moved && tau >= 1 && u < 1.2) {
        const hit = row.pick(input.px, input.py);
        if (hit || ctx.canvas.style.cursor) st.hover = hit ? hit.tower.index : -1;
        ctx.canvas.style.cursor = hit ? 'pointer' : '';
      }

      towers.forEach((tw, i) => {
        // the plate lifts off its lid and stays facing the screen. The character pops up under it, then steps down
        const lifted = backOut(span(tau, 0.16 + i * 0.03, 0.62 + i * 0.03));
        const c = tw.char;
        const wide = lerp(lerp(LID.flat, LID.high, lifted), 1.1, drop);
        // a plate faces the screen, so its lower edge dips as the camera tilts: it keeps clear of the lid
        const up = lerp(LID.tight, LID.up, row.roomy()) + (c.size < 1 ? 0.3 : 0);
        place(tw.lid, wide, Math.max(lerp(up * lifted, 0.97, drop), 0.5 * wide * Math.sin(hero.tilt) + (e > 0 ? 0.03 : 0)));
        tw.lid.dx = -0.5 * lifted * (1 - drop);                         // held up, a plate hangs a little left of its figure
        const pop = span(tau, 0.62 + i * 0.03, 0.86 + i * 0.03);        // late: a cut-out seen from above reads as lying down
        c.from = 'top'; c.to = 'floor'; c.t = drop;
        c.show = first || pop > 0 ? 1 : 0;
        c.scale = first ? 1 : backOut(pop);
        st.lifts[i] = damp(st.lifts[i], st.hover === i ? 0.3 : 0, 12, real);
        tw.lift = st.lifts[i];
        const cap = caps[i];
        cap.at.set(tw.x + tw.shift, 0.02, tw.z + 1.2 + lerp(0.25, 0.16, e));
        cap.li.classList.toggle('is-hot', !ctx.phone && st.hover === i);
      });

      // words: the captions sit under the lids and leave before the next section, the promise leaves first
      const capO = (st.live ? 1 : 0) * (1 - smooth(span(u, 1.05, 1.35)));
      for (const cap of caps) { cap.li.style.opacity = capO.toFixed(3); cap.li.style.visibility = capO < 0.01 ? 'hidden' : 'visible'; }
      const o = 1 - smooth(ctx.phone ? span(u, 1.05, 1.35) : span(u, 0.5, 0.8));
      words.style.opacity = o.toFixed(3); words.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      ctx.state.opening.t = time;
    },
    dispose() {
      clean();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('click', onClick);
      over.forEach((off) => off());
      for (const cap of caps) if (cap.pin) cap.pin.drop();
      for (const tw of towers) tw.lid.size = 1.1;
      const ink = studio.ground.material.uniforms.uInk;
      if (st.type) { if (ink.value === st.type.texture) ink.value = null; st.type.texture.dispose(); }
    },
  };
}
