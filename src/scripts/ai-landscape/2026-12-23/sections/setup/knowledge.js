// What all five share by reading it: 1 the notebook (context), 2 the box of cards (repos), 3 the ring of skills.
// Each update() draws its stop for the moment the walk is in: near is how close you are, A how long you have been there,
// out how much of what was handed out is still out.
import { CylinderGeometry, Group, Mesh, PlaneGeometry, TorusGeometry, Vector3 } from 'three';
import { clamp01, easeIO, lerp, smooth } from '../../core/clock.js';
import { $$ } from '../../core/dom.js';
import { art } from '../../worlds/_default.js';
import { ORDER } from '../../worlds/index.js';
import { cardArt, pageArt, pageBack, sheet, skillArt, SKILLS } from './drawings.js';
import { arc, dimTo, hump, pop, set, T, WARM, win01, X, Z } from './kit.js';

// ---- 1: the notebook, on a stand. A real book with pages that turn, and all five read them
const PAGES = 5.5;                                   // seconds before it turns another page by itself
const TURN = 1.05;                                   // seconds a page takes
export function createNotebook(ctx, { kit, bench, things: { P }, five: { figs, hand }, touch, now, el }) {
  const { mats, textures, reduced } = ctx, { keep, tex, glow, dart, still, R } = kit, { board } = bench;
  const W = 1, H = 455 / 520;
  const book = new Group(), lean = new Group(); book.visible = false; book.add(lean); kit.place(book);
  const cover = new Mesh(keep(new PlaneGeometry(W, H).translate(0, H / 2, 0)), keep(mats.paper(null, { side: -1, blended: true }))); cover.renderOrder = 5; lean.add(cover);
  const behind = tex(sheet(420, 742, pageArt('')));      // the back of the page that turns
  textures.load(art('house', 'obj-context')).then((t) => {
    cover.material.uniforms.uMap.value = t;
    if (t) { pageBack(behind.image, textures.picture(t)); behind.needsUpdate = true; }
  });
  const ledge = board(0.86, 0.06, 0.17, 0, 0, 0); ledge.position.set(0, 0.088, 0.085); lean.add(ledge);
  const back = board(0.8, 0.62, 0.05, 0, 0, 0, { up: true }); back.position.set(0, 0.36, -0.045); lean.add(back);
  const foot = board(0.7, 0.05, 0.42, 0, 0, 0); foot.position.set(0, 0.026, -0.05); book.add(foot);

  // what is in it, from its own words on the page: "Who I am, how I like to work, my rules."
  const said = ($$('[data-kit="context"] [data-ink="voice"]', el)[0]?.dataset.words || '').split('.')[0].split(',').map((s) => s.trim()).filter(Boolean);
  const pages = [...said.map((s) => tex(sheet(420, 742, pageArt(s)))), tex(sheet(420, 742, pageArt('')))], blank = pages.at(-1), n = said.length || 1;
  // the right page: the one below, and the leaf that turns over it
  const PW = (472 - 270) / 520, PH = 352 / 520, PX0 = 270 / 520 - 0.5, PY0 = (455 - 374) / 520, CUTS = 14;
  const sheetOf = (z) => {
    const m = new Mesh(keep(new PlaneGeometry(PW, PH, CUTS, 1).translate(PW / 2, PH / 2, 0)), keep(mats.paper(blank, { side: -1 })));
    m.position.set(PX0, PY0, z); lean.add(m);
    return m;
  };
  const lower = sheetOf(0.004), leaf = sheetOf(0.008);
  function turnLeaf(k) {
    const p = leaf.geometry.attributes.position, th = Math.PI * k, bend = 1.15 * Math.sin(th);
    for (let r = 0; r < 2; r++) {
      let x = 0, z = 0;
      for (let i = 0; i <= CUTS; i++) {
        p.setXYZ(r * (CUTS + 1) + i, x, r ? 0 : PH, z);
        const a = th - bend * (0.62 - i / CUTS); x += (Math.cos(a) * PW) / CUTS; z += (Math.sin(a) * PW) / CUTS;
      }
    }
    p.needsUpdate = true;
  }

  let page = 0, goal = 0;           // which page it is open at, and which it is turning to
  let rest = 0, read = 99;          // seconds since it lay still, seconds since a page began to turn
  const mid = new Vector3(), a = new Vector3(), b = new Vector3();
  const spot = touch.spot({ at: () => mid.set(P[1].x, T + 1.8, P[1].z + 0.4), w: 3.9, h: 3.2, label: 'Turn the page', tap() { goal++; rest = 0; } });

  return {
    spot,
    update() {
      const { f, dt } = now, q = P[1], A = now.age[1], w = q.near;
      spot.on = now.at === 1;
      book.visible = q.show > 0 && !!cover.material.uniforms.uMap.value; book.position.set(q.x, q.y, q.z); book.scale.setScalar(q.w);
      book.rotation.y = -0.2 * (1 - 0.1 * w); lean.rotation.x = -lerp(0.16, 0.5, w);
      if (w > 0.4 && A > 0.9 && goal < 1) goal = 1;
      if (w > 0.4 && A > 2.7 && goal < 2) goal = 2;
      if (f > 1.75 || f < 0.25) { goal = page = 0; read = 99; }
      rest = still && w > 0.6 && goal > 1 && page >= goal ? rest + dt : 0; if (rest > PAGES) goal++;
      page = reduced ? goal : Math.min(goal, page + (dt / TURN) * Math.max(1, goal - page));      // asked for more, it turns them faster
      const cur = Math.floor(page), k = page - cur, turn = easeIO(k);
      lower.material.uniforms.uMap.value = pages[(cur + (k > 0 ? 1 : 0)) % n]; leaf.visible = k > 0.001 && k < 0.999;
      if (leaf.visible) { leaf.material.uniforms.uMap.value = turn < 0.52 ? pages[cur % n] : behind; turnLeaf(turn); }
      if (k > 0 && k < 0.12 && read > 0.4) read = 0; read += dt;

      const nod = Math.sin(Math.PI * clamp01(k * 1.15));
      for (const g of figs) {
        const go = w * smooth(A / 0.6);
        if (Math.abs(g.x - X(1)) > 1) g.turn += go * 0.13 * Math.sign(X(1) - g.x + 0.01);
        g.lift += go * 0.2 * Math.max(0, Math.sin(Math.PI * clamp01(k * 1.6 - g.i * 0.12))) * nod;
      }
      glow(q.x, q.y + 1.9, q.z - 0.4, 7, 0.3 * w * smooth(A), WARM, 2.5);
      // what is on the page goes to all five of them
      if (w > 0.6) for (const g of figs) {
        a.set(q.x, q.y + 0.5 * q.w, q.z + 0.35).addScaledVector(R, 0.25 * q.w); hand(g, b, 0, 0.72);
        dart(a, b, (read - 0.55 - g.i * 0.13) / 1.05, 0.9, w);
      }
    },
    leave() { goal = page = rest = 0; read = 99; book.visible = false; },
  };
}

// ---- 2: one card, three pairs of hands. A card with a building on it goes to one, back to the box, and to the next
const TABS = ['#C8452E', '#E9B034', '#3E7D53'], BUILT = ['built-2', 'built-3', 'built-1'], BIG = [0.95, 1.08, 1.5];
const EACH = 2.05;                                   // seconds each of them has it
export function createRepos(ctx, { kit, things: { P }, five: { figs }, touch, now }) {
  const { tex, cut, prop, shade, dart, PX, SMALL } = kit;
  const plan = TABS.map((c) => cut(tex(sheet(420, 330, cardArt(c))), 1.7, 330 / 420, [0.5, 0.95]));
  const built = BUILT.map((name, i) => prop(name, BIG[i], [0.5, 0.96]));
  const kept = BUILT.slice(0, 2).map((name, i) => prop(name, BIG[i], [0.5, 0.96]));
  const DOWN = ctx.phone ? [[-2.0, 1.8], [3.95, 1.9], [7.0, 1.6]] : [[-2.75, 1.5], [3.75, 1.6], [7.05, 1.4]];      // where each puts it down, beside itself
  const box = new Vector3(X(2), T + 2.0, Z - 0.35), mid = new Vector3(), a = new Vector3(), b = new Vector3(), c = new Vector3();
  const spot = touch.spot({ at: () => mid.set(P[2].x, T + 1.7, P[2].z + 0.4), w: 3.2, h: 3.4, label: 'Pass the work on again', tap: () => now.again(2, 0.2) });

  return {
    spot,
    update() {
      const near = now.near(2), A = now.age[2] * near, out = near * now.stay(2);
      spot.on = now.at === 2 && !ctx.reduced;      // with reduced motion all of it is out, and stays
      if (near <= 0.01) return;
      for (let i = 0; i < 3; i++) {
        const s = A - 0.3 - i * EACH, fly = clamp01(s / 0.85);
        if (s <= 0) continue;
        const home = i < 2 ? clamp01((s - 1.45) / 0.6) : 0, turn = 0.35 * Math.sin(fly * Math.PI) * (i ? -1 : 1);
        b.copy(box); a.set(X(2) + DOWN[i][0] * PX, T, Z + DOWN[i][1]);
        arc(c, b, a, easeIO(fly), 1.5);
        set(plan[i], c, out * smooth(s / 0.15), 1.7 * SMALL * lerp(0.6, 1, fly), turn); shade(a.x, a.z, 1.5 * SMALL, 0.34 * fly * out);
        // what the one before built is already on the card. Then this one adds to it
        const y = c.y + 0.3 * SMALL, before = i ? kept[i - 1] : null, grow = pop(s - 0.95, 0.5);
        if (before && grow < 0.4) set(before, c.set(c.x, y, c.z + 0.05), out * smooth(s / 0.15), BIG[i - 1] * SMALL * lerp(0.6, 1, fly) * (1 - grow), turn);
        if (grow > 0) set(built[i], c.set(a.x, T + 0.3 * SMALL, a.z + 0.06), out, BIG[i] * SMALL * grow, 0);
        const g = figs[i];
        g.lift += 0.28 * Math.abs(Math.sin(clamp01((s - 0.8) / 0.8) * Math.PI * 2)) * near; g.turn += 0.1 * near * win01(s, 0.7, 1.7);
        if (home > 0 && home < 1 && kept[i]) { a.y += 0.3 * SMALL; arc(c, a, b, easeIO(home), 1.3); set(kept[i], c, out, BIG[i] * SMALL * lerp(0.8, 0.35, home), 0); }
      }
      // and it goes on, out of the box and back in
      if (A > 7.2 && near > 0.97) for (let i = 0; i < 3; i++) {
        a.set(X(2) + DOWN[i][0] * PX, T + 0.75 * SMALL, Z + DOWN[i][1] + 0.1);
        dart(i % 2 ? a : box, i % 2 ? box : a, (((A - 7.2) % 4.2) - i * 0.9) / 1.15, 1.2, out);
      }
      // the last one is done: all of them are glad
      const done = A - 0.3 - 2 * EACH;
      if (done >= 0) for (const g of figs) g.lift += 0.16 * near * Math.abs(Math.sin(clamp01((done - 1.1) / 1.0) * Math.PI * 2)) * (g.i > 2 ? 1 : 0.6);
    },
    leave() {},
  };
}

// ---- 3: one skill, a copy for each, and all of them make the same thing with it
const MADE = ['errand-3', 'shop-4', 'chest-5'], MADEW = [0.88, 0.78, 0.86];
const STAR = 2;
export function createSkills(ctx, { kit, bench, things: { P, things }, five: { figs }, touch, now }) {
  const { phone } = ctx, { keep, tex, cut, prop, shade, glow, dart, still, PX, SMALL, R } = kit, { wood } = bench;
  const maps = SKILLS.map((s) => tex(sheet(300, 420, skillArt(s))));
  const copies = ORDER.map(() => cut(maps[STAR], 0.7, 1.4));
  const made = ORDER.map(() => MADE.map((name, q) => prop(name, MADEW[q], [0.5, 0.95])));
  // the turned block the ring stands in, on its post
  const turned = (r0, r1, h) => {
    const geo = keep(new CylinderGeometry(r0, r1, h, 36)), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * h * 0.12, uv.getX(i) * 0.9);
    return new Mesh(geo, [wood.front, wood.top, wood.under]);
  };
  const block = new Group(), post = turned(0.13, 0.19, 1), plinth = turned(0.62, 0.72, 0.16);
  block.visible = post.visible = plinth.visible = false; kit.place(block, post, plinth);
  for (const [r0, r1, h, y] of [[0.5, 0.56, 0.3, 0], [0.4, 0.5, 0.07, 0.18], [0.3, 0.42, 0.12, -0.2]]) { const m = turned(r0, r1, h); m.position.y = y; block.add(m); }
  const band = new Mesh(keep(new TorusGeometry(0.535, 0.022, 8, 44).rotateX(Math.PI / 2)), bench.brass); band.position.y = -0.03; block.add(band);

  let skill = STAR, wish = STAR;      // the one they have, and the one you asked for
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  const deal = ['Hand out the leaf skill', 'Hand out the cup skill', 'Hand out the star skill'].map((label, q) => {
    const v = new Vector3();
    return touch.spot({ at: () => v.copy(P[3]).addScaledVector(R, (q - 1) * 1.15).setY(P[3].y + 1.75), w: 1.05, h: 1.9, label, tap() { wish = q; now.again(3, 0.3); } });
  });

  return {
    update() {
      const near = now.near(3), A = now.age[3] * near, out = near * now.stay(3), q = P[3], time = now.time;
      const up = (phone ? 1.6 : 1.76) * q.near, s = q.w / 3.5;      // how high the post lifts it
      if (!now.away(3)) skill = wish;                               // once the old ones are gone
      q.y += 0.42 * s + up; things[3].y = q.y;
      block.visible = q.show > 0; block.scale.setScalar(s); block.position.set(q.x, q.y - 0.12 * s, q.z + 0.16);
      post.visible = plinth.visible = up > 0.05 && q.show > 0;
      post.scale.set(s, Math.max(0.01, up + 0.1), s); post.position.set(q.x, T + up / 2, q.z + 0.1); plinth.position.set(q.x, T + 0.08, q.z + 0.1);
      for (let k = 0; k < 3; k++) {
        const d = deal[k]; d.on = now.at === 3;
        if (d.hover < 0.02) continue;
        things[3].turn -= 0.05 * (k - 1) * d.hover; things[3].y += 0.1 * d.hover;
        b.set(q.x, q.y + 1.75 * s, q.z - 0.15).addScaledVector(R, (k - 1) * 1.15 * s); glow(b.x, b.y, b.z, 3.6, 0.8 * d.hover, WARM, 4.55);
      }
      if (near <= 0.01) return;
      for (let i = 0; i < 5; i++) {
        const g = figs[i], s2 = A - 0.55 - i * 0.24, fly = clamp01(s2 / 0.95), e = easeIO(fly), copy = copies[i];
        b.set(q.x, q.y + 1.9 * s, q.z + 0.2).addScaledVector(R, (skill - 1) * 1.15 * s);
        // it hangs over their head, so nobody's face is behind it
        a.set(g.x, g.y + g.lift + 1.07 * g.s + 0.56 * SMALL + still * 0.03 * Math.sin(time * 1.7 + i), g.z + 0.1);
        if (s2 > 0) {
          arc(c, b, a, e, 1.2); copy.mesh.material.uniforms.uMap.value = maps[skill];
          set(copy, c, out * smooth(s2 / 0.12), 0.68 * SMALL * lerp(1.25, 1, e), 0.05 * (i % 2 ? 1 : -1) + 0.5 * Math.sin(e * Math.PI));
          copy.flip = Math.cos(e * Math.PI * 2);
        }
        // the last one needs a few tries: "it takes some fiddling"
        const tries = clamp01((s2 - 2.6) / 0.2) || (Math.sin(s2 * 23) > 0.2 && s2 > 1.6 ? 0.7 : 0.12), on = i === 4 ? tries : 1, grow = pop(s2 - 1.15, 0.5);
        if (grow > 0) {
          if (A > 5 && near > 0.97) dart(b, a, (((A - 5) % 4.4) - i * 0.2) / 1.1, 0.7, out);
          const m = made[i][skill]; a.set(g.x + 1.24 * PX, T, g.z + 0.35);
          set(m, a, out, MADEW[skill] * (phone ? 0.68 : 1) * grow, 0); dimTo(m, skill === STAR ? 0.45 + 0.55 * on : 1);
          shade(a.x, a.z, 0.8 * SMALL, 0.36 * out * grow);
          if (skill === STAR) glow(a.x, T + 0.55, i < 3 ? a.z - 0.1 : Z + 0.3, 2.5, 0.75 * out * on * grow * (1 + still * 0.08 * Math.sin(time * 3 + i)));
        }
        g.lift += 0.25 * near * hump((s2 - 0.9) / 0.7);
      }
    },
    leave() { skill = wish = STAR; block.visible = post.visible = plinth.visible = false; },
  };
}
