// The players: the five stacks that ride the stage up and down to their places, their figures, who sit on them and jump down
// to the front when they win, and the rosettes, pinned on the winner and then carried home to its stack.
import { Mesh, PlaneGeometry, SphereGeometry, Vector3 } from 'three';
import { backOut, clamp01, easeIO, lerp, smooth, span } from '../../core/clock.js';
import { CLOSED, FLOOR } from '../../scene/stack.js';
import { world } from '../../worlds/index.js';
import { LOFTY, N } from './plan.js';

// each figure: where its feet are in its picture and how tall it is there, how tall it stands on its stack and in front, where
// the rosette goes (shares of its height, from its feet)
const FIG = {
  anthropic: { foot: 0.888, tall: 0.775, small: 1.5, big: 3.5, pin: [0.3, 0.24] },
  openai: { foot: 0.972, tall: 0.946, small: 1.72, big: 4.0, pin: [0.3, 0.32] },
  google: { foot: 0.974, tall: 0.947, small: 1.6, big: 4.1, pin: [0.13, 0.33] },
  meta: { foot: 0.972, tall: 0.947, small: 1.66, big: 3.9, pin: [0.24, 0.3] },
  xai: { small: 1.5, big: 3.6, pin: [0.2, 0.3] },
};
const jump = (x, d, y) => (x > 0 && x < d ? Math.sin((Math.PI * x) / d) * y : 0);      // up and down once, in d seconds

export function createPlayers(ctx, acts) {
  const { row, house, mats, scene, camera, phone } = ctx, { list, END, winAt, tallAt } = acts;
  const figs = ctx.data.order.map((co) => {
    const g = { ...FIG[co], x: 0, y: 0, z: 0, h: 1, front: 0, hop: 9, nod: 9, down: 9, lift: 0, at: new Vector3() };
    if (world(co).character.kind === 'orb3d') {
      g.orb = new Mesh(new SphereGeometry(0.5, 48, 32), mats.orb()); g.orb.visible = false; g.blink = 2; scene.add(g.orb);
    } else g.p = house.prop(world(co).art.hero, { pivot: [0.5, g.foot], order: 6 });
    g.shade = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mats.paper(ctx.textures.soft(true), { side: 0, blended: true, mask: true, self: true, tint: '#0A0402', opacity: 0 }));
    g.shade.renderOrder = -6.4; g.shade.visible = false; scene.add(g.shade);
    return g;
  });
  // where every stack is this frame: its middle, how high its top is, its turn
  const xs = new Float32Array(N), zs = new Float32Array(N), tops = new Float32Array(N), yaws = new Float32Array(N), home = row.towers.map((tw) => tw.z);

  // nod: seconds since a stack was touched, or its figure came down on it again. It gives, like a pile of paper
  function moveStacks({ A, B, j, q, e, dt, still }) {
    row.towers.forEach((tw, i) => {
      const g = figs[i]; g.nod += dt;
      const h = lerp(tallAt(j, i), tallAt(j + 1, i), smooth(span(q, 0.05 + i * 0.03, 0.82 + i * 0.03))) - still * jump(g.nod, 0.3, 0.24);
      xs[i] = lerp(A.tx[i], B.tx[i], e); zs[i] = lerp(A.tz[i], B.tz[i], e); yaws[i] = lerp(A.ty[i], B.ty[i], e); tops[i] = h;
      tw.shift = xs[i] - tw.x; tw.z = zs[i]; tw.group.rotation.y = yaws[i]; tw.spread = clamp01((h - CLOSED) / (LOFTY - CLOSED)); tw.lift = Math.min(0, h - CLOSED);
      tw.show = h > 0.03 ? 1 : 0; tw.char.show = 0; tw.lid.show = h > 1.2 ? 1 : 0;
    });
  }

  function moveFigure(g, i, m) {
    const { A, B, j, q, e, f, T, dt, still, here, there } = m;
    // k: how far it is on its way from its stack to the front. much: how large it stands there
    const a = winAt(j) === i, b = winAt(j + 1) === i, both = a && b;
    const k = both ? 1 : a ? 1 - easeIO(span(q, 0, 0.66)) : b ? easeIO(span(q, 0.3, 1)) : 0;
    const spotX = both ? lerp(A.front, B.front, e) : a ? A.front : B.front, spotZ = both ? lerp(A.z, B.z, e) : a ? A.z : B.z, much = both ? lerp(A.m, B.m, e) : a ? A.m : B.m;
    g.front = k; g.hop += dt;
    // (one that has no stack in this contest stands on the boards, a little larger so you still see who it is)
    const top = Math.max(0, tops[i]), floor = 1 - smooth(tops[i] / 0.8), sit = g.small * (1 + 0.12 * smooth(span(f, END - 1, END)) + 0.28 * floor);
    // it jumps down in an arc, lands, and gives one more small hop (to its end, also when you scroll on). In the opening they all
    // hop, one after the other, and at the end they bow. calm: how much of that is left when you scroll on in the middle of it
    g.down = (k > 0.985 && (!both || Math.abs(f - here) < 0.1)) || (g.down > 0 && g.down < 0.6) ? g.down + dt : 0;
    const land = g.down, bow = there[END], wave = here === 0 ? m.parted - 1.0 - i * 0.12 : bow ? bow - 0.2 - i * 0.16 : -1, calm = 1 - smooth(span(Math.abs(f - here), 0.02, 0.3));
    const leap = Math.sin(Math.PI * k) * (phone ? 1.6 : 0.8) + (both ? Math.sin(Math.PI * e) * 0.7 : 0);
    const air = still * (leap + jump(land, 0.34, 0.5) + jump(land - 0.36, 0.24, 0.16) + jump(g.hop, 0.42, 0.62) + (here === 0 ? calm * jump(wave, 0.4, 0.42) : 0)) + 0.16 * g.lift;
    g.x = lerp(xs[i], spotX, k); g.z = lerp(zs[i] + 0.2, spotZ, k); g.y = lerp(top, 0, k) + air;
    g.h = lerp(sit, g.big * much, k);
    // the bow: it folds forward, which a flat paper figure does by getting shorter, and again every few seconds
    const again = 0.75 * Math.max(0, Math.sin(Math.PI * clamp01(((wave + 0.2) % 6.5 - 4.4) / 1.2))) * (wave > 3 ? 1 : 0);
    const bend = still * calm * (bow ? Math.max(0, Math.sin(Math.PI * clamp01(wave / 1.15))) + again : 0);
    const give = 0.1 * Math.exp(-Math.pow((land - 0.36) / 0.05, 2)) + 0.12 * jump(g.hop - 0.4, 0.14, 1);      // it lands
    const squash = 1 - (g.orb ? 0.07 : 0.17) * bend - still * give + still * 0.012 * Math.sin(T * 2.5 + i * 1.3) + 0.05 * Math.min(1, air);
    const lean = -0.05 * ctx.input.x + still * 0.02 * Math.sin(T * 0.8 + i * 2) + 0.12 * Math.sin(Math.PI * k) * Math.sign(spotX || 1) + 0.05 * Math.sin(T * 9) * g.lift * still;
    g.at.set(g.x, g.y + g.h * 0.5, g.z);
    if (g.orb) {
      g.orb.visible = true; g.orb.position.set(g.x, g.y + g.h * 0.5 * squash, g.z); g.orb.scale.set(g.h, g.h * squash, g.h); g.orb.lookAt(camera.position);
      g.blink -= dt; if (g.blink < -0.13) g.blink = 3.1 + ((T * 7.3) % 2.4);
      const u = g.orb.material.uniforms, act = list[here - 1]; u.uBlink.value = g.blink < 0 && still ? 0.1 : 1;
      u.uLook.value.set(lerp(ctx.input.x * 0.36, act ? act.side * 0.34 : 0, 0.6), -ctx.input.y * 0.2 - 0.75 * bend, 1).normalize();      // it looks at the winner
      g.orb.renderOrder = 6;
    } else {
      const p = g.p; p.show = 1; p.x = g.x; p.y = g.y; p.z = g.z; p.w = g.h / g.tall; p.ratio = squash; p.turn = lean; p.mesh.renderOrder = k > 0.25 ? 9 : 6;
      p.mesh.material.uniforms.uTint.value.setScalar(1 + 0.6 * (1 - m.down) * clamp01(Math.abs(g.x) / 8));      // the light of the whole stage falls off to its sides: they keep theirs
    }
    const down = clamp01(1 - air * 0.7) * Math.max(k, tops[i] < 0.12 ? 1 : 0);
    g.shade.visible = down > 0.02;
    if (g.shade.visible) { g.shade.position.set(g.x, 0.025, g.z + 0.05); g.shade.scale.set(g.h * 1.5, 1, g.h * 0.5); g.shade.material.uniforms.uOpacity.value = 0.6 * down; }
  }

  return {
    figs, xs, zs, tops, yaws,
    update(m) { moveStacks(m); for (let i = 0; i < N; i++) moveFigure(figs[i], i, m); },
    leave() {
      row.towers.forEach((tw, i) => { tw.z = home[i]; tw.group.rotation.y = 0; });
      for (const g of figs) { g.shade.visible = false; if (g.orb) g.orb.visible = false; g.hop = g.nod = g.down = 9; g.lift = 0; }
    },
    dispose() {
      for (const g of figs) {
        if (g.p) g.p.drop();
        if (g.orb) { scene.remove(g.orb); g.orb.geometry.dispose(); g.orb.material.dispose(); }
        scene.remove(g.shade); g.shade.geometry.dispose(); g.shade.material.dispose();
      }
    },
  };
}

// One rosette for each act. pin: how far it is pinned on, 0 to 1
export function createRosettes(ctx, acts, players) {
  const { house, camera, reduced } = ctx, { list, winAt, nth, won } = acts, { figs, xs, zs, tops, yaws } = players;
  const rosettes = list.map(() => ({ p: house.prop('show2-6', { order: 11 }), pin: 0 })), right = new Vector3();

  function pinOn(r, k, { f, dt, there }) {
    if (f > k + 0.9 || (reduced && f >= k)) r.pin = 1;
    else if (f < k - 0.42) r.pin = 0;
    else if (f > k + 0.04) r.pin = Math.min(1, r.pin + dt / 0.16);
    else if (there[k] > 0.2) r.pin = Math.min(1, r.pin + dt / 0.32);
  }
  return {
    update(m) {
      const { f, T, still } = m;
      right.setFromMatrixColumn(camera.matrixWorld, 0);
      rosettes.forEach((r, i) => {
        const k = i + 1, w = list[i].win, g = figs[w], p = r.p;
        pinOn(r, k, m);
        const kept = smooth(span(f, k - 0.42, k - 0.1));             // going back, it comes off again while its winner goes home
        if (r.pin <= 0 || kept <= 0) return;
        // from the winner's chest (x0, y0, z0) to its place on the winner's stack (x1, y1, z1)
        const stay = winAt(k + 1) === w, go = easeIO(span(f - k, stay ? 0.08 : 0.56, stay ? 0.86 : 0.98)), in1 = backOut(r.pin, 1.6), big = g.h * 0.27;
        const x0 = g.x + right.x * g.pin[0] * g.h, y0 = g.y + g.pin[1] * g.h, z0 = g.z + right.z * g.pin[0] * g.h + 0.2;
        const ox = (nth[i] - (won[i] - 1) / 2) * 0.55, oz = FLOOR.w / 2 + 0.1;
        const x1 = xs[w] + ox * Math.cos(yaws[w]) + oz * Math.sin(yaws[w]), z1 = zs[w] - ox * Math.sin(yaws[w]) + oz * Math.cos(yaws[w]), y1 = tops[w] - 0.42;
        p.show = clamp01(r.pin * 2.5) * (go > 0.9 && tops[w] < 0.4 ? 0 : 1);
        p.x = lerp(x0, x1, go); p.y = lerp(y0, y1, go) + (1 - in1) * 1.1 + Math.sin(Math.PI * go) * (stay ? 1.1 : 0.1); p.z = lerp(z0 + (1 - r.pin) * 2, z1, go);
        p.w = lerp(big * lerp(2.3, 1, in1), 0.5, go) * kept;
        p.turn = (1 - in1) * -0.7 + 0.05 * Math.sin(T * 1.2 + i) * still + Math.sin(Math.PI * go) * (stay ? 0.8 : 0.3) - 0.1 * (1 - go) - (1 - kept) * 0.9;
        p.mesh.renderOrder = go > 0.6 ? 8.5 : 11;
      });
    },
    leave() { for (const r of rosettes) r.pin = 0; },
    dispose() { for (const r of rosettes) r.p.drop(); },
  };
}
