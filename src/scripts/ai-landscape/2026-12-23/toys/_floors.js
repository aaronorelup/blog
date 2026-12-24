// "What you get", alive. The nine floors keep the paper things they had in the walk through the layers, each at the end of its
// line. A light goes down the stack by itself: the floor it is at slides out like a drawer with its name on it, its thing hops,
// and a second strip says in a few words what that floor is. Point at a floor, or touch it, and that one comes out at once.
// Any room can have it: create it in the room's toy (the names of the floors must be there already), call update first in the
// toy's own update, then leave and dispose with the toy.
import { Vector3 } from 'three';
import { LAYERS } from '../../../../components/ai-landscape/2026-12-23/data/story.js';
import { backOut, clamp01, damp, lerp, smooth, span } from '../core/clock.js';
import { $$ } from '../core/dom.js';
import { FLOOR } from '../scene/stack.js';
import { createKit } from './_kit.js';

const FIRST = 0.7, STEP = 2.1, HOLD = 6;              // seconds: until the light starts, at each floor, and at one you touched
const OUT = 0.3, ROOM = 0.17;                         // how far a floor slides out, and how far the ones above make room for its second strip

// own: the toy moves its room's portrait and figure itself
export function createFloors({ ctx, el, inst, tower, x, touch, own = false }) {
  const cfg = inst.cfg, phone = ctx.phone, still = ctx.reduced, dark = cfg.theme.chrome === 'dark', n = FLOOR.n;
  const here = () => (phone ? { ...ctx.rig.world(x, 'open'), cy: 0.27 } : cfg.cams[1](ctx.rig, x));
  const kit = createKit(ctx, here), stop = (el.dataset.stops || '').trim().split(/\s+/).map(parseFloat)[1] || 1.6;
  const last = phone ? [] : [...ctx.ink.notes].slice(-n), names = last.length === n && last.every((q) => q.spec.at) ? last : [];
  const says = $$('.ail-has li', el);

  let at = -1, clock = 0, hold = 0, awake = false;
  const rows = LAYERS.slice(0, n).map((layer, k) => {
    const li = says[k], r = { k, live: false, shown: 0, out: 0, up: 0, hop: 9, ratio: 1, mid: new Vector3(), low: new Vector3() };
    r.mesh = kit.piece(null, { order: 5.6 + k * 0.01 });
    kit.file(`layer-${layer.id}`).then((map) => { if (!map) return; r.mesh.material.uniforms.uMap.value = map; r.ratio = map.image.height / map.image.width; });
    r.line = names.length ? ctx.ink.note([{ t: layer.line, face: 'voice', size: 0.027 }], { w: 0.3, side: 1, order: 5.4, slip: dark ? '#1F5FBF' : '#2A211A', tone: ['#FFF9EC'], accent: ['#FFD98A'], night: 0, at: () => r.low }) : null;
    r.spot = touch.spot({ at: () => r.mid, w: 1, h: 0.56, label: li ? `${li.children[0].textContent}: ${li.children[1].textContent}` : layer.name, tap: () => { at = k; clock = 0; hold = HOLD; r.hop = 0; } });
    return r;
  });

  const right = new Vector3(), up = new Vector3(), base = new Vector3(), end = new Vector3();
  const go = (k) => { if (k === at) return; at = k; clock = 0; rows[k].hop = 0; };
  const frame = (v, late = false) => { if (inst.parts.portrait && !own) inst.parts.portrait.position.y = (late && cfg.portrait.y2 || cfg.portrait.y) + v; };
  const ease = (v, to, rate, dt) => (still || Math.abs(to - v) < 0.002 ? to : damp(v, to, rate, dt));

  return {
    update(dt, u) {
      const near = Math.abs(u - stop) < 0.299, c = tower.char;
      // seen from above, the picture of who runs it would be cut by the top of the window: it is drawn up on its string, and let down again
      if (!phone) frame(6 * smooth(span(u, stop - 0.48, stop - 0.16)) * (1 - smooth(span(u, stop + 0.16, stop + 0.52))), u > stop);
      // on a phone the figure comes down smaller and nearer, so all of it is in the picture
      else if (!own) { c.scale = lerp(1, 0.62, c.t); c.step = 2.05; }
      if (!near && !awake) return;
      if (!awake) { awake = true; kit.look(); }

      let all = near, over = -1;
      for (const r of rows) {
        r.live = near && (names.length ? names[r.k].on : tower.open > 0.5 + r.k * 0.045);
        if (!r.live) all = false;
        if (r.spot.over && r.live) over = r.k;
      }
      if (!near) at = -1;
      else if (over >= 0) { go(over); hold = 1.4; }
      else if (hold > 0) hold -= dt;
      else if (all && !still) { clock += dt; if (clock > (at < 0 ? FIRST : STEP)) go((at + 1) % n); }

      const q = names.length ? names[0].group.quaternion : ctx.camera.quaternion, time = still ? 0 : ctx.time;
      right.set(1, 0, 0).applyQuaternion(q); up.set(0, 1, 0).applyQuaternion(q);
      let busy = false;
      for (const r of rows) {
        const f = tower.floors[r.k], on = near && r.k === at, note = names[r.k];
        r.shown = ease(r.shown, r.live ? 1 : 0, r.live ? 8 : 18, dt); r.out = ease(r.out, on ? 1 : 0, 9, dt); r.up = ease(r.up, near && r.k <= at ? 1 : 0, 9, dt);
        if (r.shown || r.out || r.up) busy = true;
        f.slide += OUT * r.out; f.raise += ROOM * r.up; f.lit = Math.max(f.lit, 0.9 * r.out);
        r.hop += dt;
        const jump = still ? 0 : Math.sin(Math.PI * span(r.hop, 0.05, 0.42)) + 0.28 * Math.sin(Math.PI * span(r.hop, 0.42, 0.64));
        base.set(x + FLOOR.w / 2 + 0.12 + OUT * r.out, f.y + ROOM * r.up, (FLOOR.w / 2) * (cfg.names || 1));

        if (note) {
          // its name rides on the drawer, a touch larger
          const H = note.H || 0, s = 1 + 0.08 * r.out, line = note.lines[0], slim = Math.min(0.0725, 0.058 / r.ratio) * H;
          note.group.scale.setScalar(s);
          if (note.on) note.group.position.copy(base).addScaledVector(up, (note.h / 2) * H * s);
          end.copy(base).addScaledVector(right, (line ? line.w : 0.2) * H * s);
          r.low.copy(base).addScaledVector(right, 0.05 * H).addScaledVector(up, -0.0385 * H);
          const talk = r.live && on && r.out > 0.35, told = r.line.lines[0];
          if (talk && !r.line.on) r.line.hang(here);
          r.line.on = talk;
          if (talk) r.line.group.position.copy(r.low).addScaledVector(up, (r.line.h / 2) * r.line.H);
          const wide = Math.max(0.001, slim * (1 + 0.85 * r.out) * (still ? r.shown : backOut(r.shown, 1.6)));
          // (its thing stands after the longer of the two strips)
          const past = told ? Math.max(0, (0.05 + told.w) - (line ? line.w : 0.2) * s) * H * r.out : 0;
          r.mesh.position.copy(end).addScaledVector(right, 0.012 * H + past + slim * (0.5 + 0.42 * r.out)).addScaledVector(up, (0.01 * r.out + 0.03 * jump) * H);
          r.mesh.quaternion.copy(q); r.mesh.rotateZ(Math.sin(time * 1.5 + r.k * 1.7) * (0.03 + 0.03 * r.out) - 0.1 * jump);
          r.mesh.scale.set(wide, wide * r.ratio, 1);
          kit.show(r.mesh, clamp01(r.shown * 1.6));
          r.mid.set(x - FLOOR.w / 2, base.y, FLOOR.w / 2).add(r.mesh.position).multiplyScalar(0.5); r.mid.y = base.y;
          r.spot.w = r.mesh.position.distanceTo(r.mid) * 2;
        } else {
          // on a phone the words are in the page: the thing of the floor the light is at stands large beside the stack
          const w = Math.max(0.001, (1.3 * (still ? r.out : backOut(r.out, 1.4))) / Math.max(1, r.ratio));
          r.mesh.position.set(x + FLOOR.w / 2 + 0.95, base.y + 0.22 * jump, FLOOR.w / 2 + 0.2); r.mesh.quaternion.copy(q); r.mesh.rotateZ(Math.sin(time * 1.5) * 0.05);
          r.mesh.scale.set(w, w * r.ratio, 1); kit.show(r.mesh, r.out > 0.05 ? 1 : 0);
          r.mid.set(x + 0.55, base.y, FLOOR.w / 2); r.spot.w = 3.6;
        }
        r.spot.on = r.live;
      }
      if (!near && !busy) { awake = false; clock = 0; hold = 0; kit.hide(); }
    },
    leave() {
      at = -1; clock = 0; hold = 0; awake = false; frame(0); kit.hide();
      for (const r of rows) { r.live = false; r.shown = r.out = r.up = 0; r.hop = 9; r.spot.on = false; if (r.line) r.line.on = false; }
      for (const note of names) note.group.scale.setScalar(1);
    },
    dispose() { for (const r of rows) if (r.line) r.line.drop(); kit.dispose(); },
  };
}
