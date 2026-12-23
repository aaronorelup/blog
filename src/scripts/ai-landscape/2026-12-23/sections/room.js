// One company's room, the same for all five. The camera comes along the row, the room opens around the stack, and its
// wall carries the name and one line. The sheet has three pages: the scroll turns them and so do the tabs. On the last
// one the stack comes apart and its nine parts carry their names. Looks and places come from worlds/<id>.js.
import { Vector3 } from 'three';
import { easeIO, smooth, span } from '../core/clock.js';
import { $, $$, announce, rove, setBeat, toggle } from '../core/dom.js';
import { block } from '../scene/print.js';
import { HOURS } from '../scene/studio.js';
import { world } from '../worlds/index.js';

const OPEN = [0.22, 0.56];                          // screens over which the room opens
const PAGES = [0.6, 1.14, 1.64, 2.24];              // where each page of the sheet begins, and where the last one ends
export const pageAt = (i) => (PAGES[i] + PAGES[i + 1]) / 2;

export function create(ctx, el, sec) {
  const { rig, row, studio, print } = ctx;
  const id = el.dataset.world, cfg = world(id), data = ctx.data.p[id], order = ctx.data.order;
  const tower = row.tower(id), n = order.indexOf(id);
  const before = n ? row.tower(order[n - 1]) : null, last = n === order.length - 1;
  const inst = ctx.worlds.mount(cfg, tower);
  const root = document.documentElement;
  const sheet = $('.ail-sheet', el), tabs = $$('.ail-tabs button', el), pages = $$('.ail-page', el), rows = $$('.ail-floors li', el);
  const lamp = new Vector3(), hero = new Vector3(...HOURS.hero);
  const st = { page: -1, over: -1, dark: null };

  // ---- the words of the wall
  // A narrower window shows less of the wall's left side: the words move in with it. Under 3 to 2 there is no room left of
  // the stack, and the sheet carries them instead (rooms.css)
  const ink = cfg.theme.ink;
  function hang() {
    print.strip(inst);
    st.aspect = ctx.camera.aspect;
    if (ctx.phone || st.aspect < 1.5) return;
    const { name, line, bar, cover } = cfg.wall, edge = 7.2 + 22.7 * Math.max(0, 2.11 - st.aspect);
    const at = ([x0, y0, x1, y1]) => (cfg.backdrop.flip ? [x0, y0, Math.min(x1, 100 - edge), y1] : [Math.max(x0, edge), y0, x1, y1]);
    print.onWall(inst, { at: at(name) }, (g, w, h) => block(g, data.name, { w, h, size: h * 1.12, min: 20, lines: 1, lead: 0.9, face: 'display', fill: ink }));
    print.onWall(inst, { at: at(line), px: 90 }, (g, w, h) => {
      const pad = cover ? w * 0.05 : 0;                 // (a patch of the wall's own paper over what the picture has there)
      if (cover) { g.fillStyle = cover; g.fillRect(0, 0, w, h); }
      block(g, data.one, { x: pad, y: pad, w: w - 2 * pad, h: h - 2 * pad, size: h * 0.3, min: 12, lead: 1.24, weight: 500, fill: ink });
    });
    if (bar) print.onWall(inst, { at: bar, px: 90 }, (g, w, h) => block(g, `Ask ${data.name}`, { x: w * 0.08, y: h * 0.22, w: w * 0.9, size: h * 0.5, lines: 1, lead: 1, fill: '#6A6E77' }));
  }
  hang();
  const names = print.faces(tower, { side: 1, ground: cfg.theme.ground });
  names.set(ctx.data.parts);

  function turn(i) {
    if (i === st.page) return;
    st.page = i;
    setBeat(el, i < 0 ? '' : `p${i}`);
    tabs.forEach((b, k) => { b.setAttribute('aria-selected', String(k === Math.max(0, i))); b.tabIndex = k === Math.max(0, i) ? 0 : -1; });
    if (i >= 0) announce(`${data.name}. ${tabs[i].textContent}`);
  }
  const onTab = (e) => { const b = e.target.closest('.ail-tabs button'); if (b) ctx.scrollTo(sec.id, pageAt(Number(b.dataset.page))); };
  el.addEventListener('click', onTab);
  const unrove = rove($('.ail-tabs', el), 'button');
  // a row of the last page and its floor of the stack light each other
  const onRow = (e) => { const li = e.target.closest('.ail-floors li'); st.over = li ? Number(li.dataset.part) : -1; };
  sheet.addEventListener('pointerover', onRow);
  const offRow = () => { st.over = -1; };
  sheet.addEventListener('pointerleave', offRow);

  const dark = (on) => { if (on === st.dark) return; st.dark = on; if (on) root.dataset.chrome = 'dark'; else delete root.dataset.chrome; };
  const stop = (kind) => (ctx.phone
    ? { ...rig.world(tower.x, kind), cy: 0.27 }
    : kind === 'enter'
      ? { pos: [tower.x - 1.3, 2.7, 15.4], look: [tower.x + 0.8, 2.5, 0], fov: 24, cx: 0.53 }
      : { pos: [tower.x - 1.6, 3.2, 17.6], look: [tower.x + 1.05, 3.0, 0], fov: 24, cx: 0.53 });
  const past = before && (ctx.phone ? { ...rig.world(before.x, 'open'), cy: 0.27 } : { pos: [before.x - 1.6, 3.2, 17.6], look: [before.x + 1.05, 3.0, 0], fov: 24, cx: 0.53 });
  const end = sec.screens;

  return {
    stops: [0, 1, 2].map((i) => pageAt(i) / end),
    enter() { st.page = -2; if (Math.abs(ctx.camera.aspect - st.aspect) > 0.02) hang(); },
    leave() { dark(false); turn(-1); toggle(sheet, false); rows.forEach((r) => r.classList.remove('is-lit')); names.show = 0; names.update(); ctx.canvas.style.cursor = ''; },
    update(t, dt, u) {
      const open = smooth(span(u, ...OPEN)) * (1 - smooth(span(u, end - 0.2, end - 0.02)));
      const from = past || rig.stops.row, near = stop('enter'), wide = stop('open');
      if (u < 0.26) rig.mix(from, near, easeIO(u / 0.26));
      else if (last && u > end - 0.24) rig.mix(wide, rig.stops.row, easeIO((u - end + 0.24) / 0.24));
      else rig.mix(near, wide, easeIO(span(u, 0.45, 0.8)));
      rig.yaw = 0.05; rig.pitch = 0.02;

      const on = open > 0.6;
      toggle(sheet, on);
      const page = !on ? -1 : u < PAGES[1] ? 0 : u < PAGES[2] ? 1 : 2;
      turn(page);
      // a page longer than its sheet moves up with the scroll, so nothing on it needs a scrollbar
      if (page >= 0) {
        const p = pages[page], over = p.scrollHeight - p.clientHeight;
        const k = span(u, PAGES[page] + 0.14, PAGES[page + 1] - 0.08);
        const y = over > 2 ? Math.round(over * k) : 0;
        if (Math.abs(p.scrollTop - y) > 0.5) p.scrollTop = y;
      }

      inst.open = open;
      for (const tw of row.towers) if (tw !== tower) tw.side = -1;
      studio.lamp.copy(hero).lerp(lamp.set(...cfg.hour.lamp), open);
      studio.warmth = cfg.hour.warmth * open;
      studio.roomX = tower.x;
      tower.lid.show = 1 - smooth(open / 0.08);
      tower.tell = open;

      // shut for the first two pages with the figure on its lid, apart for the last with the figure beside it
      const apart = smooth(span(u, PAGES[2] - 0.12, PAGES[2] + 0.2)) * (1 - smooth(span(u, end - 0.3, end - 0.1)));
      tower.open = apart;
      const c = tower.char, up = smooth(span(u, 0.24, 0.6)), out = easeIO(span(u, PAGES[2] - 0.12, PAGES[2] + 0.16));
      if (out > 0) { c.from = 'top'; c.to = 'front'; c.t = out; } else { c.from = 'floor'; c.to = 'top'; c.t = up; }
      c.step = 2.75;
      const gone = smooth(span(u, end - 0.22, end - 0.04));
      if (gone > 0) c.scale = 1 - gone;

      const free = page === 2 && !ctx.input.touch;
      const hit = free && ctx.input.moved ? row.pick(ctx.input.px, ctx.input.py, tower) : null;
      if (free && ctx.input.moved) { st.pointed = hit ? hit.i : -1; ctx.canvas.style.cursor = hit ? 'help' : ''; }
      const lit = page === 2 ? (st.over >= 0 ? st.over : st.pointed ?? -1) : -1;
      tower.floors.forEach((f, i) => { if (lit >= 0) { if (i === lit) f.lit = 0.25; else f.dim = 0.3; } });
      rows.forEach((r, i) => r.classList.toggle('is-lit', i === lit));
      names.show = smooth(span(apart, 0.35, 0.9)); names.only = lit; names.update();
      dark(open > 0.5 && cfg.theme.chrome === 'dark');
    },
    dispose() {
      el.removeEventListener('click', onTab); sheet.removeEventListener('pointerover', onRow); sheet.removeEventListener('pointerleave', offRow);
      unrove(); names.dispose(); ctx.worlds.unmount(id);
    },
  };
}
