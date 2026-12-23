// The page at /cranes/ (components/cranes/CranesView.astro): asks once for a thousand cranes, hangs them (gl.js) and
// lets the reader turn it by dragging, stir it by moving past, and point at, tap or step to a crane (arrow keys) to see
// its post. #crane-<n>, the link a fold gives, starts on that crane. The same posts are listed under it in words.
import { COPY, PAPERS, THOUSAND } from '../../data/cranes.js';
import { kept } from '../crane/kept.js';
import { clamp, lerp, smooth } from '../crane/math.js';
import { makeSheet } from '../crane/paper.js';
import { stage } from './gl.js';
import { COUNT, THREADS, camera, crane, placeOf, seen, sizeOf } from './string.js';

const TOPICS = Object.keys(PAPERS), still = matchMedia('(prefers-reduced-motion: reduce)');
const named = () => +(/^#crane-(\d{1,9})$/.exec(location.hash)?.[1] ?? 0);

async function ask(n) {
  try {
    const r = await fetch(`/api/cranes${n ? `?of=${n}` : ''}`);
    return r.ok ? await r.json() : null;
  } catch { return null; }
}

// Each topic's paper, its words the titles of the posts filed under it.
async function papersOf(topics, posts) {
  const papers = [];
  for (const topic of topics) {
    const titles = Object.values(posts).filter((p) => TOPICS.includes(p.topic) ? p.topic === topic : topic === 'plain').map((p) => p.title);
    const blocks = titles.length ? Array.from({ length: Math.ceil(70 / titles.length) }, () => titles).flat() : ['Aaron Orelup'];
    papers.push(await makeSheet({ id: topic, title: titles[0] ?? 'Aaron Orelup', topic, blocks }, 512));
  }
  return papers;
}

const part = (p) => (typeof p === 'string' ? p : link(p.href, p.text));
const link = (href, text) => { const a = document.createElement('a'); a.href = href; a.textContent = text; return a; };

export async function mount(root) {
  const el = root.querySelector('[data-cranes]'), scene = el.querySelector('.cranes-scene'), canvas = scene.querySelector('canvas');
  const tag = scene.querySelector('.cranes-tag'), heard = scene.querySelector('[role="status"]'), count = el.querySelector('.cranes-count');
  const posts = JSON.parse(el.querySelector('script').textContent);
  let gl = null, raf = 0;
  const off = new AbortController(), on = (t, name, fn) => t.addEventListener(name, fn, { signal: off.signal });

  const [got] = await Promise.all([ask(named()), document.fonts.load('700 40px "Zen Maru Gothic"').catch(() => {})]);
  const say = (last, ...more) => count.replaceChildren(...COPY.count(last, ...more).map(part));
  if (!got) { el.dataset.cranes = 'lost'; scene.classList.add('is-flat'); say(null); return () => {}; }
  // The reader's own can be newer than the answer, and on the next string by now. One string at a time is shown.
  const own = Object.entries(kept()).map(([slug, [n, day]]) => [n, slug, day]), owned = new Set(own.map(([n]) => n));
  const older = got.from + THOUSAND <= got.total, newest = Math.max(got.total, ...(older ? [] : own.map(([n]) => n)));
  const from = older ? got.from : Math.max(1, newest - placeOf(Math.max(1, newest)) + 1);
  const known = new Set(got.cranes.map(([n]) => n));
  const hung = [...got.cranes, ...own.filter(([n]) => !known.has(n))]
    .filter(([n]) => n >= from && n < from + THOUSAND).sort((a, b) => a[0] - b[0]);
  const taken = hung.length ? placeOf(hung.at(-1)[0]) : 0, total = Math.max(1, taken), box = sizeOf(total);
  say(taken, from, newest);
  el.dataset.cranes = hung.length ? 'hung' : 'bare';

  const tally = new Map();
  for (const [, slug] of hung) if (posts[slug]) tally.set(slug, (tally.get(slug) ?? 0) + 1);
  el.querySelector('.cranes-list ol').replaceChildren(...[...tally].sort((a, b) => b[1] - a[1]).map(([slug, many]) => {
    const li = document.createElement('li');
    li.append(link(`/ledger/${slug}/`, posts[slug].title), ` ${COPY.many(many)}`);
    return li;
  }));
  el.querySelector('.cranes-list').hidden = !tally.size;

  const kinds = [...new Set(hung.map(([, slug]) => (PAPERS[posts[slug]?.topic] ? posts[slug].topic : 'plain')))];
  const cranes = hung.map(([n, slug, day]) => ({
    n, day, slug: posts[slug] ? slug : null, own: owned.has(n), ...crane(n, total),
    paper: kinds.indexOf(PAPERS[posts[slug]?.topic] ? posts[slug].topic : 'plain'),
  }));
  const papers = await papersOf(kinds.length ? kinds : ['plain'], posts), lows = THREADS.map((t) => t.low);
  const raise = () => {
    try { gl = stage(canvas, cranes, papers, lows, scene.clientWidth < 700 ? 1024 : 2048); } catch (e) { console.error(e); gl = null; }
    scene.classList.toggle('is-flat', !gl);
  };
  const up = () => gl && !gl.lost();
  raise();
  if (!gl) return () => {};

  const threads = new Float32Array(COUNT * 4), drop = new Float32Array(COUNT), wind = THREADS.map(() => ({ x: 0, z: 0, vx: 0, vz: 0 }));
  const ball = { y: (box.high + box.low) / 2, r: (box.high - box.low) / 2 + 3.4, top: box.top };
  const flap = [0, 0], pick = [-1, -1];
  let corner = [0, 0];   // where the chosen crane is on the scene
  let turn = 0.35, spin = 0.05, time = 0, last = 0, cam = null, w = 1, h = 1, near = 0, held = false, gone = false;
  let onView = true, pinned = false, lively = 0, reveal = false;

  function size() {
    w = scene.clientWidth; h = scene.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (w * h)));
    gl.resize(Math.round(w * dpr), Math.round(h * dpr));
    // beside the words where cranes.css puts them beside it, else under them
    const words = scene.querySelector('.cranes-words').getBoundingClientRect(), wide = getComputedStyle(scene).getPropertyValue('--beside').trim() === '1';
    const taken = wide ? 0 : words.height + 24;
    const room = wide ? [w - words.width * 1.15, h * 0.94] : [w * 1.2, h - taken];
    cam = camera(box, w, h, { cx: wide ? 0.62 : 0.5, cy: wide ? 0.5 : (taken + (h - taken) * 0.44) / h, room });
    scene.dataset.px = dpr;
  }
  const place = (c) => {
    const t = c.thread * 4, k = (box.top - c.y) / box.top;
    return [threads[t] + threads[t + 2] * k * k, c.y + drop[c.thread] + 0.15, threads[t + 1] + threads[t + 3] * k * k];
  };
  const view = () => {
    if (!near || pick[0] < 0) return cam;
    const p = place(cranes[pick[0]]), t = smooth(near);
    return { ...cam, x: lerp(cam.x, p[0], t), y: lerp(cam.y, p[1], t), z: lerp(cam.z, p[2] + cam.f * 1.5, t) };
  };

  function choose(i, keep = false) {
    if (i !== pick[0]) { pick[1] = pick[0]; flap[1] = flap[0]; pick[0] = i; flap[0] = 0; }
    pinned = keep && i >= 0;
    scene.classList.toggle('is-on', i >= 0);
    tag.hidden = i < 0;
    if (i < 0) return;
    const c = cranes[i], [title, line] = COPY.tag(c, posts[c.slug]?.title);
    tag.replaceChildren(c.slug ? link(`/ledger/${c.slug}/`, title) : title, Object.assign(document.createElement('span'), { textContent: line }));
  }
  function step(dt) {
    const a = turn, c = Math.cos(a), s = Math.sin(a);
    THREADS.forEach((t, i) => {
      const g = wind[i], breeze = Math.sin(time * 0.6 + t.x * 0.5) * 0.05 + Math.sin(time * 0.23 + t.z) * 0.04;
      g.vx += (breeze - g.x) * 5 * dt - g.vx * 1.1 * dt; g.vz += (breeze * 0.6 - g.z) * 5 * dt - g.vz * 1.1 * dt;
      g.x += g.vx * dt; g.z += g.vz * dt;
      threads.set([t.x * c + t.z * s, -t.x * s + t.z * c, g.x, g.z], i * 4);
      const fall = still.matches ? 1 : smooth(time, (i % 7) * 0.09, 1.5 + (i % 7) * 0.09);
      drop[i] = (1 - fall) * (box.high + 3);
    });
  }
  function draw() {
    scene.classList.toggle('is-near', near > 0.4);
    const v = view(), night = document.documentElement.dataset.mode === 'day' ? 0 : 1;
    gl.draw({ threads, drop, cam: v, ball, time, turn, pick, flap, night, px: 1.25 * scene.dataset.px });
    if (pick[0] < 0) return;
    const at = seen(place(cranes[pick[0]]), v), x = ((at.x + 1) / 2) * w, y = ((1 - at.y) / 2) * h, half = tag.offsetWidth / 2 + 10;
    // under the crane, or over it where there is no room
    const gap = at.near * h * 0.33 + 12, tall = tag.offsetHeight, under = y + gap + tall + 8 < h ? y + gap : y - gap - tall;
    corner = [x, y];
    tag.style.translate = `${clamp(x, half, w - half) - tag.offsetWidth / 2}px ${clamp(under, 8, h - tall - 8)}px`;
    if (reveal && near < 0.4) { reveal = false; tag.scrollIntoView({ block: 'nearest' }); }   // on a short window
  }
  function frame(now) {
    raf = 0;
    if (gone || !onView || !up()) return;
    // nothing but the breeze to show: half the frames do
    if (!held && !near && time > 3 && now > lively && now - last < 30) { raf = requestAnimationFrame(frame); return; }
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    if (!still.matches) {
      time += dt;
      if (!held) { turn += spin * dt; spin += ((pick[0] >= 0 ? 0 : 0.05 * Math.sign(spin || 1)) - spin) * Math.min(1, dt * 1.6); }
      flap[0] = Math.min(1, flap[0] + dt * 3); flap[1] = Math.max(0, flap[1] - dt * 3);
      if (near && time > 4) near = Math.max(0, near - dt / 2.2);
    }
    step(dt); draw();
    if (!still.matches) raf = requestAnimationFrame(frame);
  }
  const wake = () => { lively = performance.now() + 1500; if (!raf && !gone) { last = 0; raf = requestAnimationFrame(frame); } };

  // the crane under a point; the one whose label is open while the pointer is on its way to the label
  function nearest(px, py) {
    const v = view(), r = tag.getBoundingClientRect(), s = scene.getBoundingClientRect();
    if (!up()) return -1;
    if (pick[0] >= 0 && Math.abs(px - corner[0]) < 46 && (py - corner[1]) * (r.top - s.top - corner[1]) > 0 && py > Math.min(corner[1], r.top - s.top) && py < Math.max(corner[1], r.top - s.top) + 4) return pick[0];
    let best = -1, by = Infinity;
    cranes.forEach((c, i) => {
      const at = seen(place(c), v), dx = ((at.x + 1) / 2) * w - px, dy = ((1 - at.y) / 2) * h - py, r = Math.max(22, at.near * h * 0.42);
      const far = Math.hypot(dx, dy) / r;
      if (far < 1 && far - at.near * 2 < by) { by = far - at.near * 2; best = i; }
    });
    return best;
  }
  let down = null, was = null;
  const onTag = (e) => e.target.closest?.('.cranes-tag');
  on(scene, 'pointerdown', (e) => { if (e.button || e.target.closest('a') || onTag(e)) return; down = { x: e.clientX, y: e.clientY, turn, moved: false }; was = null; });
  on(window, 'pointermove', (e) => {
    const r = scene.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, before = was;
    was = { x, y, t: e.timeStamp };
    if (down) {
      const dx = e.clientX - down.x;
      if (!down.moved && Math.hypot(dx, e.clientY - down.y) > 6) { down.moved = true; held = true; near = 0; scene.classList.add('is-held'); }
      if (down.moved) {
        turn = down.turn + dx / Math.max(160, w * 0.22);
        if (before) spin = clamp(((x - before.x) / Math.max(160, w * 0.22)) / Math.max(0.008, (e.timeStamp - before.t) / 1000), -3, 3);
      }
      wake();
      return;
    }
    if (e.pointerType !== 'mouse' || !scene.contains(e.target)) return;
    if (before && !still.matches) {
      const v = clamp((x - before.x) / Math.max(8, e.timeStamp - before.t), -2, 2), c = view();
      THREADS.forEach((t, i) => {
        const at = seen([threads[i * 4], c.y, threads[i * 4 + 1]], c), gap = Math.abs(((at.x + 1) / 2) * w - x) / w;
        if (gap < 0.12) { lively = performance.now() + 1500; wind[i].vx += v * 0.22 * (1 - gap / 0.12); wind[i].vz -= Math.abs(v) * 0.1; }
      });
    }
    if (near || onTag(e)) return;   // not while it is still close to the one just folded
    const i = nearest(x, y);
    if (i !== pick[0] && (i >= 0 || !pinned)) { choose(i); wake(); }
  });
  const release = (e) => {
    if (!down) return;
    const { moved } = down;
    down = null; held = false; scene.classList.remove('is-held');
    if (moved || e.type === 'pointercancel') return;
    const r = scene.getBoundingClientRect(), i = nearest(e.clientX - r.left, e.clientY - r.top);
    near = 0; choose(i, true); wake();
  };
  on(window, 'pointerup', release); on(window, 'pointercancel', release);
  on(scene, 'pointerleave', () => { if (!pinned && !down) { choose(-1); wake(); } });
  on(scene, 'keydown', (e) => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (e.target !== scene || !cranes.length || !up() || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === 'Escape') { choose(-1); wake(); } else if (e.key === 'Enter' && cranes[pick[0]]?.slug) location.assign(`/ledger/${cranes[pick[0]].slug}/`);
    if (!by) return;
    e.preventDefault();
    choose((pick[0] + by + cranes.length + (pick[0] < 0 && by < 0 ? 1 : 0)) % cranes.length, true);
    near = 0; reveal = true;
    heard.textContent = COPY.tag(cranes[pick[0]], posts[cranes[pick[0]].slug]?.title).join('. ');
    wake();
  });

  // the crane a fold just linked to: start close, facing it. One on another string needs that string.
  function find(e) {
    const n = named(), i = cranes.findIndex((c) => c.n === n);
    if (e && n && n <= newest && (n < from || n >= from + THOUSAND)) location.reload();
    if (i < 0) return;
    const t = THREADS[cranes[i].thread];
    turn = -Math.atan2(t.x, t.z) + 0.25; near = still.matches ? 0 : 1; reveal = true;
    choose(i, true); wake();
  }
  on(window, 'hashchange', find);
  const sized = new ResizeObserver(() => { if (!up()) return; size(); draw(); wake(); }), watched = new IntersectionObserver(([e]) => { onView = e.isIntersecting; if (onView) wake(); });
  size(); step(0); find();
  sized.observe(scene); watched.observe(scene);
  const mode = new MutationObserver(wake); mode.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
  // a phone takes the context back from a page out of sight: hang everything again when it returns
  on(canvas, 'webglcontextlost', (e) => { e.preventDefault(); choose(-1); scene.classList.remove('is-up'); });
  on(canvas, 'webglcontextrestored', () => { raise(); if (gl) { size(); scene.classList.add('is-up'); wake(); } });
  scene.classList.add('is-up');
  wake();
  return () => { gone = true; off.abort(); sized.disconnect(); watched.disconnect(); mode.disconnect(); cancelAnimationFrame(raf); gl?.free(); };
}
