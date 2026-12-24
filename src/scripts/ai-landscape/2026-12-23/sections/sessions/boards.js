// What stands on the boards of the terrace and holds the strings: the desk with its laptop, the three windows with the
// sessions they list, and the two agents with their spools. Each is a cut-out with a soft shadow and a mirror in the
// polish, and folds up from the boards like a page of a pop-up book.
import { PlaneGeometry, Vector3 } from 'three';
import { backOut, clamp01, damp, easeIO, easeOut, lerp, smooth, span } from '../../core/clock.js';
import { art } from '../../worlds/_default.js';
import { world } from '../../worlds/index.js';
import { hook } from './draw.js';
import { createLaptop } from './laptop.js';
import { FORGOT, HELD, LOST, SCREEN, SEES } from './layout.js';
import { LIST, listPaper } from './paper.js';

// 0..1 to how far a cut-out stands up: a little too far, then back
const foldUp = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : backOut(k));

export function createBoards(s) {
  const { ctx, P, L, field, strings, now, ages, near, flame, lift, glad, right, up, fwd, dim } = s, { mats, textures, house, camera } = ctx;
  const { keep, mesh, dispose } = s.own();
  const flat = keep(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), quad = keep(new PlaneGeometry(1, 1));

  // foot: where it stands in its picture. wide: how far its shadow goes. self: lit by its own light (p.light), not by the lanterns
  function stand(name, foot, { order = 6, wide = 1, self = false } = {}) {
    const p = house.prop(name, { pivot: [0.5, foot], order });
    p.light = 1;
    const shade = mesh(flat, mats.paper(textures.soft(true), { side: -1, blended: true, mask: true, tint: '#03050C', self: true, opacity: 0 }), -5);
    const twin = mesh(quad, mats.paper(null, { side: -1, blended: true, depthTest: false, opacity: 0 }), -6);
    let fold = 1;
    p.up = (k, x, y, z, w) => {
      fold = k; p.show = k > 0.02 ? 1 : 0; p.x = x; p.y = y; p.z = z; p.w = w;
      if (p.ok) { const i = p.mesh.material.uniforms.uMap.value.image; p.ratio = (i.height / i.width) * Math.max(0.001, k); }
    };
    p.settle = () => {
      const on = p.ok && p.show > 0.01, own = p.mesh.material.uniforms, u = twin.material.uniforms;
      shade.visible = twin.visible = on;
      own.uSelf.value = self ? 1 : 0;
      if (self) own.uTint.value.setRGB(p.light, p.light * 0.93, p.light * 0.84);
      if (!on) return;
      const high = Math.max(0, p.y), h = p.w * p.ratio, here = Math.min(1, fold);
      shade.position.set(p.x, 0.012, p.z + 0.04); shade.scale.set(p.w * 1.35 * wide, p.w * 0.42, p.w * 0.42);
      shade.material.uniforms.uOpacity.value = 0.62 * here / (1 + high * 2.4);
      u.uMap.value = own.uMap.value; u.uOpacity.value = 0.13 * here;
      twin.position.set(p.x, -high - h * (foot - 0.5), p.z); twin.quaternion.copy(camera.quaternion); twin.scale.set(p.w, -h, 1);
    };
    return p;
  }
  const desk = stand('windows-6', 0.954), chest = stand('chest-1', 0.97, { order: 5 }), photos = house.prop('chest-3', { pivot: [0.5, 0.95], order: 5.1 });
  const panes = ['windows-1', 'windows-3', 'windows-4'].map((name, i) => stand(name, SCREEN[i][4], { order: 7, self: true }));
  const figs = [stand(world('anthropic').art.hero, 0.888, { order: 12, wide: 0.7 }), stand(world('openai').art.hero, 0.975, { order: 12, wide: 0.8 })];
  const spools = [0, 1].map(() => stand('lanterns-5', 0.95, { order: 13, wide: 0.7 }));
  const who = [L.duet, L.dot], props = [desk, chest, ...panes, ...figs, ...spools];
  const lists = [listPaper(SEES[0], false), ...SEES.map((ids, k) => listPaper(ids, k === 2))];      // on the laptop at home, and on each window
  lists.forEach((l) => keep(l.t));
  Promise.all([field.pictures, textures.load(art('house', 'windows-4'))]).then(([pictures, screen]) => {
    if (pictures) for (const l of lists) l.draw(pictures, screen && textures.picture(screen));
  });
  const lap = createLaptop(ctx, s.group, lists[0].t);
  const sheets = panes.map((_, i) => mesh(quad, mats.paper(lists[i + 1].t, { side: -1, blended: true, self: true }), 7.2));

  const p1 = new Vector3(), p2 = new Vector3(), v = new Vector3();
  const gold = { w: 0.045, bow: 0, sag: 0, kind: 0, seed: 0, pulse: 0 }, loose = { w: 0.04, bow: 0.5, sag: 0, kind: 0, seed: 3, pulse: 0 };
  const top = (i) => panes[i].y + panes[i].w * panes[i].ratio * (SCREEN[i][4] - 0.05);      // where a window's strings are tied
  const spool = (i) => p1.set(spools[i].x - spools[i].w * 0.19, spools[i].w * 0.7, spools[i].z);

  // want: how the lid should stand. hand: how you put it, or -1, and for how long. away: seen from the cloud. pick: the window you touched, for a few seconds more.
  // lost: how far the lost lantern was gone when you pulled it. slipped: when it let go
  let stood = 0, want = 1, hand = -1, handFor = 0, away = false, pick = -1, pickFor = 0, lost = 1, slipped = 1.4;

  // The laptop at home closes and opens by itself. Seen from the cloud it closes once and stays so. Put by hand, it stays as
  // you left it for a while. Its three lanterns go out one by one with it, and come down
  function home(dt) {
    const { f, still } = s, H = L.home;
    if (away !== (f >= 1.4)) { away = f >= 1.4; hand = -1; }
    if (hand >= 0 && !still) { handFor -= dt; if (handFor <= 0) { hand = -1; ages[1] = 0.01; } }
    const c = ages[1] % 11.5, itself = away ? ages[2] <= 1.0 : ages[1] < 0.02 || still || c < 2.3 || c > 6.3;
    want = hand >= 0 ? hand : itself ? 1 : 0;
    s.lid = still ? want : damp(s.lid, want, 4.2, dt);
    if (Math.abs(s.lid - want) < 0.002) s.lid = want;
    for (let i = 0; i < 3; i++) {
      flame[i] = still ? want : damp(flame[i], s.lid > 0.35 + i * 0.12 ? 1 : 0, s.lid > 0.5 ? 2.6 : 5, dt);
      const to = flame[i] > 0.4 ? 1 : 0;
      lift[i] = still ? to : clamp01(lift[i] + (to ? dt / 2.2 : -dt / 1.5));
    }
    stood = foldUp(span(f, 0.3, 0.66) * (1 - span(f, 2.22, 2.62)));
    desk.up(stood, H.x, 0, H.z, H.w); chest.up(P ? 0 : stood, H.x + 3.9, 0, H.z - 0.9, 1.7);
    photos.show = chest.show; photos.x = chest.x; photos.z = chest.z + 0.05; photos.w = 1.15 * Math.min(1, stood); photos.y = chest.w * chest.ratio * 0.945;
    lap.set(H.x - 0.16 * H.w, H.w * 0.432 * stood, H.z + 0.1, H.w * 0.5, s.lid, stood, s.spots.lid.hover);
  }

  // The windows. The one you touch, or each in turn, lights up what it can see
  function windows(dt) {
    const { f, still } = s, win = s.spots.win;
    if (pickFor > 0) { pickFor -= dt; if (pickFor <= 0) pick = -1; }
    let look = pick;
    for (let i = 0; i < 4; i++) if (win[i].over && win[i].on) look = i;
    if (near[3] < 0.05) look = -1;
    else if (look < 0 && ages[3] > 2.6 && !still) { const c = (ages[3] - 2.6) % 13, q = Math.floor(c / 2.6); look = q < 4 && c % 2.6 < 2.2 ? q : -1; }
    for (let i = 0; i < 4; i++) glad[i] = still ? (look === i ? 1 : 0) : damp(glad[i], look === i ? 1 : 0, 6, dt);
    s.any = Math.max(glad[0], glad[1], glad[2], glad[3]);
    panes.forEach((p, i) => {
      const base = i === 0 && f > 4, q = base ? L.base : L.win[i];                 // the laptop comes back under the tree
      const k = foldUp(base ? span(f, 4.4, 4.78) * (1 - span(f, 5.2, 5.5)) : span(f, 2.5 + i * 0.09, 2.78 + i * 0.09) * (1 - span(f, 3.1 + i * 0.05, 3.34 + i * 0.05)));
      p.up(k, q.x, 0.05 + 0.1 * glad[i], q.z, q.w * (1 + 0.035 * glad[i]));
      p.light = base ? 1.02 : 0.92 - 0.3 * s.any + 0.42 * glad[i];
      listed(sheets[i], p, SCREEN[i], k, i);
    });
  }
  // the list lies on the window's screen
  function listed(m, p, [x0, y0, x1, y1, foot], k, i) {
    m.visible = p.ok && p.show > 0.02;
    if (!m.visible) return;
    const h = p.w * p.ratio, sw = (x1 - x0) * p.w, sh = (y1 - y0) * h, wide = Math.min(sw * 0.94, (sh / Math.max(0.05, k)) * 0.94 * (LIST.w / LIST.h));
    m.position.set(p.x, p.y, p.z).addScaledVector(right, ((x0 + x1) / 2 - 0.5) * p.w - (sw - wide) * 0.36)
      .addScaledVector(up, (foot - (y0 + y1) / 2) * h - (i === 2 ? h * 0.05 : 0)).addScaledVector(fwd, 0.01);
    m.quaternion.copy(camera.quaternion); m.scale.set(wide, ((wide * LIST.h) / LIST.w) * k, 1);
    m.material.uniforms.uTint.value.setScalar(Math.min(1.1, p.light));
  }

  // The agents, each with a spool of string. One lantern waits for an answer, and one is lost until you pull it back
  function agents(dt) {
    const { f, still } = s;
    if (!ages[4]) { s.pulled = -1; slipped = 1.4; }                              // back at the stop before: it all starts again
    if (s.answered > 0) s.answered -= dt;
    if (s.pulled >= 0) {
      s.pulled = still ? 3 : s.pulled + dt; s.gone = lost * (1 - easeIO(span(s.pulled, 0.45, 2.1)));
      if (s.pulled > 8) { s.pulled = -1; slipped = ages[4]; }
    } else s.gone = still ? 1 : ages[4] > slipped ? 1 - Math.exp(-(ages[4] - slipped) / 1.7) : 0;
    who.forEach((q, i) => {
      const p = figs[i], k = span(f, 3.44 + i * 0.12, 3.8 + i * 0.12) * (1 - span(f, 4.1 + i * 0.06, 4.4 + i * 0.06)), hop = Math.sin(Math.PI * Math.min(1, k * 1.1)) * 0.5;
      p.up(foldUp(k) * (1 + 0.012 * Math.sin(ctx.time * 2.2 + i) * dim), q.x, hop, q.z, q.w); p.turn = 0.03 * Math.sin(ctx.time * 0.9 + i * 2) * dim;
      spools[i].up(foldUp(k), q.x + q.spool, 0, q.z + 0.45, P ? 1.1 : 1.25);
    });
  }

  function heldStrings(show) {
    HELD.forEach((ids, a) => ids.forEach((i, n) => {
      const hurt = i === FORGOT && s.answered <= 0;
      spool(a); hook(now[i], p2);
      gold.seed = i; gold.pulse = hurt ? -0.9 : 0; gold.bow = 0.16 * (n - 1); gold.w = 0.05;
      strings.add(p1, p2, easeIO(span(ages[4], 0.3 + n * 0.16 + a * 0.3, 1.3 + n * 0.16 + a * 0.3)), hurt ? 1.35 : 0.95, show, gold);
    }));
    // the lost one: its string lets go of the spool and trails after it, until you throw it a new one
    spool(0); hook(now[LOST], p2);
    if (s.pulled < 0) {
      const off = smooth(span(s.gone, 0, 0.1));
      v.set(p2.x - 1.0 - 0.35 * Math.sin(ctx.time * 0.8) * dim, p2.y - 1.7, p2.z); p1.lerp(v, easeOut(off));
      loose.bow = 0.3 * off + 0.22 * Math.sin(ctx.time * 1.1) * off * dim;
      strings.add(p1, p2, easeIO(span(ages[4], 0.6, 1.4)), 0.9 - 0.35 * off, show, loose);
    } else {
      gold.seed = 9; gold.pulse = 1; gold.bow = 0.5 * (1 - span(s.pulled, 0, 0.6)); gold.w = 0.055;
      strings.add(p1, p2, easeOut(span(s.pulled, 0, 0.5)), 1.5, show, gold);
    }
  }

  return {
    update(dt) { home(dt); windows(dt); agents(dt); },
    // who can see what
    strings() {
      const w3 = smooth(near[3] * 1.3 - 0.2), w4 = smooth(near[4] * 1.3 - 0.2), w5 = smooth(near[5] * 1.3 - 0.2);
      if (w3 > 0.01) SEES.forEach((ids, w) => ids.forEach((i, n) => {
        const q = L.win[w];
        p1.set(q.x + (n - (ids.length - 1) / 2) * q.w * 0.22, top(w), q.z); hook(now[i], p2);
        gold.seed = i + w * 3; gold.pulse = -glad[w]; gold.bow = 0.12 * (n - 1); gold.w = 0.05 + 0.02 * glad[w];
        strings.add(p1, p2, easeIO(span(ages[3], 0.35 + w * 0.35 + n * 0.14, 1.35 + w * 0.35 + n * 0.14)), 1 - 0.45 * s.any + 0.95 * glad[w], w3, gold);
      }));
      if (w4 > 0.01) heldStrings(w4);
      if (w5 > 0.01) {
        p1.set(L.base.x, top(0), L.base.z); hook(now[0], p2);
        gold.seed = 0; gold.pulse = 0.8; gold.bow = 0.1; gold.w = 0.07;
        strings.add(p1, p2, easeIO(span(ages[5], 0.1, 0.7)), 1.2, w5 * panes[0].show, gold);
      }
    },
    // the light of the laptop's screen, and the sparks it feeds its lanterns with
    light() {
      const { eye } = lap, { lid } = s;
      if (stood <= 0.02 || lid <= 0.05) return;
      field.light(eye.x, eye.y, eye.z + 0.3, L.home.w * 0.62, stood * lid, 5, 0.5);
      if (dim) for (let n = 0; n < 9; n++) {
        const q = (ctx.time * 0.34 + n / 9) % 1, o = now[n % 3], show = stood * Math.sin(Math.PI * q) * smooth(lid * 2 - 1) * o.lit * near[1];
        field.light(lerp(eye.x, o.x, q) + 0.16 * Math.sin(q * 9 + n), lerp(eye.y + 0.2, o.y - o.s * 0.42, q), lerp(eye.z, o.z, q), 0.17, show, n, 1);
      }
    },
    settle() { for (const p of props) p.settle(); },
    // what a touch does
    turnLid() { hand = want > 0.5 ? 0 : 1; handFor = 9; },
    pick(i) { pick = i; pickFor = 7; },
    pull() { if (s.gone > 0.05 && s.pulled < 0) { s.pulled = 0; lost = s.gone; } },
    leave() { pick = -1; s.gone = 0; s.pulled = -1; slipped = 1.4; s.answered = 0; hand = -1; },
    dispose() { for (const p of [...props, photos]) p.drop(); lap.dispose(); dispose(); },
  };
}
