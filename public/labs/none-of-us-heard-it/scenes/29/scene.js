// 29, The Parrot Will Now Be Heard. You are the parrot on the witness stand: one old man in each eye, and her paper is the wall between them.
// Everything is worked out from f.t. plan.js says what happens when, words.js draws what is typed and handwritten, shaders.js is the chalk.
import { makeShaders } from './shaders.js';
import { makeWords } from './words.js';
import { at, POSES, OLD, YOUNG, plan } from './plan.js';
export const arrives = 'own';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, out = (x) => 1 - (1 - clamp(x)) ** 3, ramp = (t, a, b) => clamp((t - a) / (b - a));

export default async function scene({ root, kit, size, safe, song, signal }) {
  const N = await kit.notes(), { THREE, renderer } = await kit.three();
  await Promise.all([kit.font('Typed', 'typed.woff2'), kit.font('Hand', 'hand.woff2')]);
  const P = plan(N), M = makeShaders(THREE), W = makeWords(N, kit), world = new THREE.Scene(), cam = new THREE.Camera(); let order = 0;
  renderer.autoClear = false; renderer.sortObjects = true;
  const raw = (t) => { t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; };
  const add = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = order++; world.add(m); return m; };
  const quad = new THREE.PlaneGeometry(2, 2), grid = new THREE.PlaneGeometry(1, 1, 14, 26); grid.translate(0, .5, 0);

  // ---- pictures
  const tex = {}, sheets = {}; for (const n of ['court-open.webp', 'room94.webp']) tex[n] = raw(await kit.texture(n));
  for (const n of new Set([...Object.values(POSES), ...Object.values(YOUNG)].map((p) => p.sheet).concat('props', 'crowd'))) { sheets[n] = await kit.sheet(n); raw(sheets[n].texture); }
  const U = { res: { value: new THREE.Vector2(1, 1) }, boil: { value: 0 }, warmAt: { value: new THREE.Vector2() }, front: { value: new THREE.Vector4() }, cam: { value: new THREE.Vector4(0, 0, 1, 0) }, shift: { value: new THREE.Vector2() } };

  // ---- the stack, from far to near
  const bg = add(quad, M.room(U, tex['court-open.webp'], tex['room94.webp']));
  const door = add(quad, M.leaf(U)), clock = add(grid, M.flat(U)), galL = fig(), galR = fig(), fan = add(quad, M.fan(U)), gavel = fig(), judge = fig();
  const shadow = [add(quad, M.blob(U)), add(quad, M.blob(U))], man = [fig(), fig()], chair = [fig(), fig()], cup = [fig(), fig()], young = [fig(), fig()], mic = fig();
  const paperShade = add(quad, M.blob(U)), paper = add(grid, M.paper(U)), crowd = [fig(), fig()], crane = fig(), rail = add(quad, M.rail(U, tex['court-open.webp'])), beak = add(quad, M.beak(U));
  const cloth = add(quad, M.cloth(U)), shade = [fig(M.shade), fig(M.shade)], glow = add(grid, M.flat(U)), before = add(quad, M.before(U, kit.before().texture));
  const lids = add(quad, M.lids(U));
  before.renderOrder = cloth.renderOrder - .5;
  function fig(make = M.figure) { return add(grid, make(U)); }
  const canvasTex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; };
  const page = canvasTex(W.canvas), holes = canvasTex(W.holes), face = canvasTex(W.clock);
  paper.material.uniforms.map.value = page; glow.material.uniforms.map.value = holes; clock.material.uniforms.map.value = face;

  // puts one thing of a sheet somewhere: x, y = the middle of its foot in CSS pixels, h = its height
  function put(m, sheet, name, x, y, h, o = {}) {
    const s = sheets[sheet]; if (!s || !s.names.includes(name)) { m.visible = false; return 0; } const w = s.texture.userData.w; m.visible = h > 0 && s.texture.userData.here && (o.alpha ?? 1) > .004; if (!m.visible) return 0;
    const q = s.at(name), u = m.material.uniforms, H = s.texture.userData.h, wide = h * q.w / q.h * (o.sx ?? 1);
    u.map.value = s.texture; u.rect.value.set(q.x / w, 1 - (q.y + q.h) / H, q.w / w, q.h / H); u.pos.value.set(x, y); u.dim.value.set(wide * (o.flip ? -1 : 1), h);
    u.bend.value = o.bend ?? 0; u.squash.value = o.squash ?? 0; u.rot.value = o.rot ?? 0; u.alpha.value = o.alpha ?? 1; u.warm.value = o.warm ?? 0; u.dark.value = o.dark ?? 0; u.foot.value.set(...(o.foot ?? [0, 0, 0, 0])); u.head?.value.set(...(o.head ?? [0, 0, 0])); u.seed.value = o.seed ?? 0; if (u.world) u.world.value = o.world ?? 0; return wide;
  }
  const place = (m, x, y, w, h) => { m.material.uniforms.pos.value.set(x, y); m.material.uniforms.dim.value.set(w, h); };

  function layout(S) {                                               // S: the free part of the window
    const wide = S.w / S.h > 1.1, cx = S.x + S.w / 2;
    if (wide) { const h = Math.min(.87 * S.h, .52 * S.w); return { wide, cx, h, u: S.h / 966, foot: S.y + S.h * .985, dx: Math.min(.33 * S.w, .5 * S.w - h * .1), pw: Math.min(.29 * S.w, .74 * S.h), top: S.y + S.h * .355, bottom: S.y + S.h * .775, sheetTop: S.y + S.h * .17, S }; }
    const h = Math.min(.465 * S.h, .70 * S.w); return { wide, cx, h, u: S.w / 760, foot: S.y + S.h * .588, dx: .25 * S.w, pw: .94 * S.w, top: S.y + S.h * .60, bottom: S.y + S.h * .985, sheetTop: S.y + S.h * .56, S };
  }

  const api = {
    draw(f) {
      const t = f.t, L = layout(f.safe), { S, u, cx } = L, w = size.w, h = size.h, s = Object.assign(P.at(t, f.enter), { carriage: W.progress(t) }), px = f.pointer[0];
      renderer.setRenderTarget(null); U.res.value.set(w, h); U.boil.value = s.frozen ? 0 : Math.floor(t * 7) % 64;
      const nod = (s.nod * 17 + Math.abs(s.cough) * 22) * u, turn = s.turn, pan = -turn * .15 * S.w * (L.wide ? 1 : 0) + px * 6 * (1 - turn) + (s.jerk * 60 + s.cough * 26) * u, zoom = 1 + s.pin * .018;
      U.cam.value.set(cx, S.y + S.h * .46, s.zoom, s.tilt); U.shift.value.set(-s.pull * 34 * u, 0);
      // ---- the room
      const iw = Math.max(w * (1.13 + .22 * turn), L.wide ? h * 2.383 * (1 + .1 * turn) : S.w * 2.1) * zoom, ih = iw / 2, iy = L.wide ? Math.max(h - ih * .985, -ih * .1) : L.foot + 40 - ih, bx = cx + pan;
      const B = bg.material.uniforms; B.box.value.set(bx - iw / 2, iy + nod * .5, iw, ih); B.light.value = s.light; B.reveal.value = s.reveal; B.time.value = t; B.dusk.value = s.dusk; B.fan.value = s.hall; B.thump.value = s.thump; B.rain.value = s.rain; B.press.value.set(...s.press);
      const D = s.reveal > .5 ? .5 : .5, dX = bx + (P.door.x - .5) * iw, dTop = iy + P.door.top * ih + nod * .5, dBot = iy + P.door.bottom * ih + nod * .5; B.door.value.set(dX, dTop, P.door.w * iw, dBot - dTop); U.warmAt.value.set(dX, (dTop + dBot) / 2); U.front.value.set(dX, (dTop + dBot) / 2, L.wide ? iw : Math.max(iw, h * 1.3), s.reveal);
      const court = 1 - ramp(s.reveal, .10, .26), all = s.reveal > 1.45 ? 0 : 1, open = s.door;      // court: the things around the door; all: is anything of the court left at all
      { const q = sheets.props.names.includes('leaf') && sheets.props.at('leaf'), v = door.material.uniforms, T = sheets.props.texture.userData; door.visible = !!q && T.here && court > .01;
        if (door.visible) { v.map.value = sheets.props.texture; v.rect.value.set(q.x / T.w, 1 - (q.y + q.h) / T.h, q.w / T.w, q.h / T.h); v.frame.value.set(dX - P.door.w * iw / 2, dTop, P.door.w * iw, dBot - dTop); v.swing.value = open + s.slam; v.alpha.value = court; v.dusk.value = s.dusk; } }
      // the clock over the door keeps the song's own time
      W.drawClock(t); if (W.freshClock) { face.needsUpdate = true; W.freshClock = false; }
      const cr = (L.wide ? 104 : 120) * u; clock.visible = court > .01; clock.material.uniforms.alpha.value = court; { const v = clock.material.uniforms; v.rot.value = s.tick * .05; v.squash.value = 0; } place(clock, dX + (L.wide ? -P.door.w * iw * 1.25 : 0), dTop + (L.wide ? cr * 1.35 : -8), cr, cr);
      // the ceiling fan is the soul record: it only turns while the record plays
      const F = fan.material.uniforms; fan.visible = court > .01 && L.wide; F.pos.value.set(cx + pan - .185 * S.w, S.y + 66 * u + nod * .4); F.dim.value.set(340 * u, 78 * u); F.angle.value = s.fanAngle; F.alpha.value = court; F.blur.value = s.fanSpeed;
      // ---- the gallery: bored on the bench at the back, laughing right in front of you, and in the second hook it has come along and claps
      const front = s.laugh > .3 || s.guests > 0, hop = (i) => s.laugh > .3 ? Math.abs(Math.sin(t * 19 + i)) * 16 * u : s.clap * 20 * u;
      galL.visible = galR.visible = crowd[0].visible = crowd[1].visible = false;
      if (front) for (const [m, i] of [[crowd[0], -1], [crowd[1], 1]]) put(m, 'crowd', i > 0 ? 'gal-laughb' : 'gal-laugh3', cx + pan * .8 + i * S.w * (L.wide ? .335 : .27), S.y + S.h * (L.wide ? 1.05 : .575) + s.sink * S.h * .3 - hop(i), Math.min(S.h * .40, S.w * .20 * (L.wide ? 1 : 1.5)), { squash: -hop(i) / u * .002, warm: s.guests ? .8 : .1, seed: 4 + i });
      else for (const [m, i] of [[galL, -1], [galR, 1]]) put(m, 'props', i > 0 ? 'gal-boredb' : 'gal-bored', cx + pan * .8 + i * S.w * (L.wide ? .225 : .3), dBot + (L.wide ? .155 : .05) * S.h, Math.min(S.h * .19, S.w * .10), { alpha: all * s.people * .72, world: -1, squash: s.nodLate * .05, seed: 3 });
      // ---- the two men. Always the same gesture in the same instant: one pose, two bodies
      const X = [mix(cx - L.dx, cx + (L.wide ? .02 : -.2) * S.w, turn), mix(cx + L.dx, cx + (L.wide ? .30 : .2) * S.w, turn)];
      for (const i of [0, 1]) {
        const p = POSES[s.pose], show = all * s.men, late = s.pop, tall = L.h * p.tall[i], sway = Math.sin(t * .9 + i * .35) * .006 * (s.frozen ? 0 : 1), bass = s.foot * (p.foot ? 1 : 0), dir = i ? -1 : 1;
        const o = { alpha: show, world: -1, bend: sway + s.nodLate * .035 * dir + late * .05 * dir + s.sing[i] * .03 * (i ? -1 : 1), squash: s.nod * .018 + late * .035 - s.sing[i] * .022, warm: s.light * .8 + s.dusk * .7 + ramp(s.reveal, 0, .3) * .35, foot: p.foot ? [...p.foot[i], bass * 26 * u] : null, head: p.head ? [...p.head[i], dir * s.heads[i]] : null, seed: i };
        put(man[i], p.sheet, p.names ? p.names[i] : `${'ml'[i]}-${s.pose}`, X[i] + pan * .4 * (1 - turn), L.foot + nod + p.drop * tall, tall, o);
        const sh = shadow[i]; sh.visible = show > .01 && p.drop === 0; sh.material.uniforms.alpha.value = .34 * show * (1 - ramp(s.reveal, .4, .75)); place(sh, X[i] + pan * .4 * (1 - turn), L.foot + nod * .6 - 10 * u, L.h * .40, L.h * .055);
        const e = s.empty; put(chair[i], 'props', 'chair', mix(cx + (i ? 1 : -1) * L.dx, cx + (i ? .105 : -.105) * S.w + (L.wide ? .0 : 0), s.chairs), L.foot + nod * .5 - (e ? 30 * u : 0), L.h * .52, { alpha: court * e, flip: !!i, warm: s.light * .9, seed: 5 + i });
        // since the recess the same cup stands beside each chair, on the same side, and it is still there when everybody has gone
        put(cup[i], 'props', 'cup', e ? cx + (i ? .195 : -.195) * S.w * (L.wide ? 1 : 1.5) : X[i] + (i ? -1 : 1) * L.h * (L.wide ? .30 : .27), L.foot + nod * .7 - (e ? 34 : 2) * u, L.h * (e ? .125 : .105), { alpha: s.cups * (L.wide ? 1 : 1), warm: s.light * .5 + s.dusk * .3, dark: .14, seed: 15 + i });
        const y = YOUNG[s.young], yt = L.h * y.tall[i], beat = s.beat94;
        put(young[i], y.sheet, y.names[i], mix(cx - dir * (L.wide ? Math.max(L.dx * .94, L.pw * .515 + yt * .335 + 60 * u) : L.dx * 1.2), X[i], turn) + dir * s.leanIn * 46 * u, L.foot + nod + yt * y.drop[i], yt, { alpha: s.reveal > .3 ? s.kids : 0, world: s.reveal > 1.45 ? 0 : 1, bend: dir * (.02 + s.leanIn * .05 + beat * .03) + sway * 2, squash: s.nod * .02 + s.hold * -.018 + s.clap * .03, warm: i ? .22 : .8, head: [...y.head[i], dir * (beat * .07 + s.clap * .06) - dir * (s.mouth * .03 + s.hold * .09)], seed: 8 + i });
      }
      put(mic, 'props', 'mic', cx + pan * .5, L.wide ? L.sheetTop + 26 * u + nod * .3 : L.foot - L.h * .62, (L.wide ? 250 : 210) * u, { alpha: (1 - court) * (1 - turn), rot: Math.sin(t * 2.1) * .03 + s.pin * .05 + s.thump * .07 * (Math.floor(t * 1.5) % 2 ? 1 : -1), warm: .3 });
      // ---- the judge, the hammer
      const jy = 1 - out(s.judge); put(judge, 'props', 'judge2', cx - (L.wide ? turn * .335 * S.w : 0), S.y + S.h * (L.wide ? .625 : .56) - jy * S.h * 1.1 + nod * .4, S.h * (L.wide ? .60 : .46), { alpha: s.judge > 0 ? 1 : 0, bend: Math.sin(t * .8) * .01, squash: s.judgeTalk * .02, warm: s.light * .3 });
      put(gavel, 'props', 'gavel', cx + (L.wide ? .155 : .30) * S.w, S.y + S.h * (L.wide ? .40 : .40) - jy * S.h, S.h * (L.wide ? .33 : .22), { alpha: s.gavel > 0 ? 1 : 0, rot: -s.gavelAngle, flip: true });
      // ---- her paper, or the sheet they sang from
      const sheet = s.words === 'sheet', pH = L.bottom - (sheet ? L.sheetTop : L.top), pW = Math.min(L.pw * (sheet && L.wide ? 1.03 : 1), pH * 1.62), key = W.draw(t, s.words, { cols: L.wide ? 18 : 24, aspect: pH / pW }); if (key) page.needsUpdate = true;
      const pX = cx + pan * .3 - (L.wide ? turn * .285 * S.w : 0) + (sheet ? 0 : (.5 - s.carriage) * 26 * u), v = paper.material.uniforms, vis = s.paper;
      paper.visible = vis > .01; v.pos.value.set(pX + s.pull * 20 * u, L.bottom + (1 - vis) ** 2 * 150 * u + nod * .35 - s.keyHit * 2.2 * u); v.dim.value.set(pW, pH); v.bend.value = s.pull * .055 + turn * -.02 * (sheet ? 1 : 0); v.curl.value = sheet ? 0 : 1; v.alpha.value = clamp(vis * 3); v.part.value.set(1, W.used); v.warm.value = sheet ? .15 * (1 - court) : s.light * .3;
      paperShade.visible = false;
      // ---- Ms. Crane, from behind, until the last page
      const ch = L.h * .52; if (L.wide) put(crane, 'props', s.craneTurned ? 'crane-turned' : 'crane', cx + (pan + turn * .15 * S.w) * .2 - turn * .24 * S.w + s.keySide * 3 * u, S.y + S.h * .775 + ch - 22 * u + nod * .5 + (1 - s.crane) * ch - s.keyHit * 5 * u, ch, { alpha: s.crane * all, world: -1, rot: s.keySide * .008, squash: s.keyHit * .012, dark: .02, seed: 11 }); else crane.visible = false;
      { const r = rail.material.uniforms; rail.visible = s.reveal < 1.1 && L.wide; r.box.value.copy(B.box.value); r.box.value.y += nod * .6; r.alpha.value = 1 - ramp(s.reveal, .75, 1.1); r.dusk.value = s.dusk; }
      // ---- of you: the edge of the beak
      beak.visible = s.beak > .01; const K = beak.material.uniforms, bw = Math.min(L.wide ? .235 * S.w : .5 * S.w, 620 * u); K.pos.value.set(cx + pan * .2, S.y + S.h + bw * .34 + (1 - s.beak) * bw * .5 - s.mouth * 24 * u + nod); K.dim.value.set(bw * 1.5, bw * 1.04); K.open.value = s.mouth;
      // ---- the cloth over the cage
      const C = cloth.material.uniforms; cloth.visible = s.cover > -.3; C.edge.value.set(s.cover, s.coverUp); C.time.value = t; C.glow.value = s.coverGlow * (.86 + .5 * s.light); C.ripple.value.set(s.ripple, s.rippleAt); C.machine.value = s.machine; C.enter.value = f.enter;
      before.visible = f.enter < 1 && s.coverFalling; before.material.uniforms.dim2.value.set(w, h); before.material.uniforms.k.value = s.coverFalling ? 1 - .1 * ramp(f.enter, 0, .05) : 1;
      for (const i of [0, 1]) { const q = s.shades[i]; if (!q || s.cover < 1) { shade[i].visible = false; continue; } put(shade[i], q.sheet, `${'ml'[i]}-${q.name}`, cx + q.x * S.w * (L.wide ? 1 : 1.08), S.y + S.h * (L.wide ? 1.04 : .92) + nod * .7, S.h * q.tall * (L.wide ? 1 : .62), { alpha: q.a, bend: Math.sin(t * .8 + i) * .01, flip: q.flip }); }
      const hk = s.gone ? W.drawHome(t) : s.holes > .01 && W.drawHoles(t, L.wide ? 23 : 15); if (s.gone) s.holes = 1; if (hk) holes.needsUpdate = true; glow.visible = s.holes > .01; glow.material.uniforms.alpha.value = s.holes; { const gw = Math.min(S.w * .94, S.h * 1.62); if (s.gone) { const hw = L.wide ? Math.min(.46 * S.w, S.h * 1.05) : S.w * .8; place(glow, cx + (L.wide ? .20 * S.w : 0), S.y + S.h * (L.wide ? .40 : .84), hw, hw * W.holes.height / W.holes.width); } else place(glow, cx, S.y + S.h * .47 + gw * .175 + nod * .8 - s.keyHit * 3 * u, gw, gw * W.holes.height / W.holes.width); }
      // ---- the lids
      const E = lids.material.uniforms; E.open.value.set(s.lids[0], s.lids[1]); E.mid.value.set(cx, S.y + S.h * .5, S.w, S.h); E.rim.value = s.rim;
      renderer.clear(); renderer.render(world, cam);
    },
    size() {}, end() { quad.dispose(); grid.dispose(); [page, holes, face].forEach((q) => q.dispose()); },
  };
  function ratio(sheet, name) { const q = sheets[sheet].at(name); return q.w / q.h; }
  world.traverse((m) => { if (m.isMesh) m.visible = true; }); await kit.warm(renderer, world, cam); return api;
}
