// The pictures behind the player. A song that is seen has one layer: its still picture (or, without one, its title on a
// plain ground), and under it the living scene in a page of its own, stage.html. The still stands until the scene can
// draw, and comes back when the scene breaks, is late or is too slow. At most two layers live, and only while they are
// needed. page.js says every picture what is wanted; this file knows nothing about buttons or sound.
const FPS = 30, MOST = 1.9e6;                  // pictures a second; pixels a scene draws at most
const LOOP = 2;                                // seconds: a longer step inside a song is a jump
const QUIET = 250;                             // ms without a jump before a scene is loaded
const HOME = new URL('./', import.meta.url).href;
const narrow = matchMedia('(max-width: 899.98px)');       // as in page.css
const make = (tag, cls) => Object.assign(document.createElement(tag), { className: cls });
export const named = (title) => title.split(/([\u3000-\u9fff\uff00-\uffef]+)/).filter(Boolean).map((part, i) => {
  if (!/[\u3000-\u9fff\uff00-\uffef]/.test(part)) return part;
  return Object.assign(document.createElement('span'), { lang: 'ja', textContent: part });
});

// clear(): is there enough sound in hand to load something else?   stills(): pictures only, no scene is ever asked for
export function makeStage(root, songs, { clear, stills, media }) {
  const layers = new Map();
  let scale = 1, slow = 0, last = 0, jumped = -1e9, same = '', since = 0;
  const log = { alive: 0, most: 0, loads: [], troubles: [], drawn: 0, held: [] };

  function sizes() {
    const w = root.clientWidth, h = root.clientHeight, dpr = Math.min(devicePixelRatio, 2);
    const k = Math.min(1, Math.sqrt(MOST / (w * h * dpr * dpr))) * scale * dpr;
    return { w, h, px: Math.round(w * k), py: Math.round(h * k), k };
  }

  // ---- a layer, and its still ----
  // A picture that fills a box of another shape: the point that must be seen lies in the middle, as far as the picture reaches.
  const fill = (w, h, xw, xh, [fx, fy] = [.5, .5]) => {
    const z = Math.max(w / xw, h / xh), put = (box, long, f) => Math.min(0, Math.max(box - long, box / 2 - long * f));
    return [put(w, xw * z, fx), put(h, xh * z, fy), xw * z, xh * z];
  };
  const place = (face) => {
    if (!face.naturalWidth || !face.clientWidth) return;
    const [x, y] = fill(face.clientWidth, face.clientHeight, face.naturalWidth, face.naturalHeight, face.focusAt);
    face.style.objectPosition = `${x}px ${y}px`;
  };
  const shapes = new ResizeObserver((all) => { for (const { target } of all) place(target); });
  const tint = (i) => `hsl(${(228 + i * 47) % 360} 20% ${i % 2 ? 13 : 10}%)`;
  function born(i) {
    const s = songs[i], el = make('div', 'layer');
    let face;
    if (s.still) {
      face = make('img', 'face');
      const phone = s.phone && narrow.matches;       // some stills have words that a phone would cut off: it gets another second
      Object.assign(face, { alt: '', decoding: 'async' }, phone ? { src: `${media}${s.nn}/phone.webp` } : { srcset: `${media}${s.nn}/still-s.webp 900w, ${media}${s.nn}/still.webp 1600w`, sizes: '100vw', src: `${media}${s.nn}/still.webp` });
      face.focusAt = phone ? s.phone : s.focus;
      face.onload = () => place(face);
      shapes.observe(face);
    } else {
      face = make('div', 'face plain');
      const name = make('p', ''), words = make('span', '');
      words.append(...named(s.title));
      name.append(words);
      face.append(name);
      face.style.background = tint(i);
    }
    el.append(face);
    root.append(el);
    const L = { i, el, face, state: 'still', bad: 0, ms: [], ctl: null, kit: null, scene: null, host: null };
    layers.set(i, L);
    log.alive = layers.size;
    log.most = Math.max(log.most, layers.size);
    return L;
  }
  function die(L) {
    layers.delete(L.i);
    shapes.unobserve(L.face);
    undress(L);
    L.el.remove();
    log.alive = layers.size;
  }
  // Takes the living scene away; the still stays.
  function undress(L) {
    L.ctl?.abort(new DOMException('gone', 'AbortError'));
    show(L, true);
    try { L.scene?.end?.(); } catch (e) { trouble(L, 'end', e); }
    L.kit?.free();
    L.host?.remove();
    L.scene = L.kit = L.host = L.ctl = L.last = L.held = null;
    L.primed = L.own = L.told = false;
    L.state = 'still';
  }
  const show = (L, still, at = '') => { L.face.classList.toggle('gone', !still); L.face.classList.toggle('soft', !still && at === 'seen'); L.up = still; };
  const said = new Set();         // a scene that stumbles thirty times a second is told of once
  const trouble = (L, where, e) => {
    const { nn, title } = songs[L.i], what = `${nn} ${where}`;
    if (said.has(what)) return;
    said.add(what);
    log.troubles.push(`${what}: ${e?.message ?? e}`);
    console.warn(`The scene of "${title}" (${where}):`, e);
  };
  function fail(L, where, e) {
    trouble(L, where, e);
    undress(L);
    L.state = 'failed';           // its next life may go better: it is tried again when the song comes round
  }

  async function load(L, at, safe) {
    const s = songs[L.i], ctl = (L.ctl = new AbortController()), { signal } = ctl, gone = () => L.ctl !== ctl, t0 = performance.now();
    L.state = 'loading';
    const base = `${HOME}scenes/${s.nn}/`, host = make('iframe', 'host');
    Object.assign(host, { src: `${HOME}stage.html`, tabIndex: -1 });
    host.setAttribute('aria-hidden', 'true');
    L.host = host;
    await new Promise((ok) => { host.onload = ok; L.el.prepend(host); });
    if (gone()) return;
    const W = host.contentWindow, body = W.document.body, size = sizes();
    for (let n = 0; !W.start; n++) { if (n > 200) throw new Error('stage.html did not start'); await new Promise((ok) => setTimeout(ok, 10)); if (gone()) return; }
    const { nn, title, genre, at: from, end, join, until, map, plays } = s, song = { nn, title, genre, duration: s.length, set: { at: from, end, join, until, map, plays } };
    const { kit, mod } = await W.start({ root: body, base, media: new URL(`${media}${s.nn}/`, location.href).href, file: `${base}scene.js`, signal, size, at, song });
    if (gone()) return kit.free();
    L.kit = kit;
    L.size = size;
    const scene = await mod.default({ root: body, kit, size, safe, song, signal });
    if (gone()) { try { scene?.end?.(); } catch { /* it is gone anyway */ } return; }
    for (const c of kit.canvases) c.addEventListener('webglcontextlost', () => { if (!gone()) { trouble(L, 'graphics', 'the context was lost'); undress(L); } });
    // Nothing came before it on this page: the still of the song before it in the set stands in.
    const before = songs[L.i - 1];
    if (before?.still && !L.told) { const img = new Image(); img.onload = () => { if (!gone() && !L.told) kit.setBefore(img); }; img.src = `${media}${before.nn}/still.webp`; }
    L.scene = scene;
    L.own = mod.arrives === 'own';
    L.state = 'living';
    log.loads.push([s.nn, Math.round(performance.now() - t0)]);
  }

  // ---- the leaving scene as one picture: its canvases, copied in the task that drew them, or its still ----
  function picture(L) {
    const w = 1200, W = root.clientWidth, H = root.clientHeight, c = make('canvas', ''), k = w / W, pen = c.getContext('2d');
    c.width = w; c.height = Math.round(H * k);
    const cover = (x, xw, xh, focus) => pen.drawImage(x, ...fill(c.width, c.height, xw, xh, focus));
    if (L.face.naturalWidth) cover(L.face, L.face.naturalWidth, L.face.naturalHeight, L.face.focusAt);
    else {
      pen.fillStyle = tint(L.i); pen.fillRect(0, 0, c.width, c.height);
      pen.fillStyle = '#F0C06A'; pen.textAlign = 'center'; pen.font = '700 64px "Zen Maru Gothic", "Yu Gothic UI", sans-serif'; pen.fillText(songs[L.i].title, c.width / 2, c.height * .44, c.width * .9);
    }
    if (L.up || !L.host) return c;
    for (const x of L.host.contentDocument.querySelectorAll('canvas, video')) {
      const r = x.getBoundingClientRect();
      if (r.width && r.height && (x.videoWidth ?? x.width)) try { pen.drawImage(x, r.x * k, r.y * k, r.width * k, r.height * k); } catch { /* a film that is not there yet */ }
    }
    return c;
  }

  // ---- a jump inside a song: the set leaves a stretch out, or somebody skips. What was seen last stays over the scene and
  // fades while the scene runs on under it. A step of up to two seconds is a loop of a beat or two: there the picture repeats
  // with the music. ----
  const jumps = ({ f, now: then }, { t, rate }, now) => { const step = t - f.t; return step < -LOOP || step > (now - then) / 1000 * rate + LOOP; };
  function hold(L) {
    const a = performance.now(), doc = L.host.contentDocument, over = doc.createElement('div');
    L.scene.draw(L.last.f);           // a graphics card forgets a picture once it was shown, so it is drawn once more
    const parts = [...doc.body.children].filter((x) => x !== L.held && x.localName !== 'script');
    for (const x of parts) {
      const all = (e) => (e.matches('canvas, video') ? [e] : [...e.querySelectorAll('canvas, video')]);
      const from = all(x), box = doc.createElement('div');
      box.style.display = 'contents';
      box.append(x.cloneNode(true));
      all(box.firstChild).forEach((c, n) => {
        const was = from[n], w = was.videoWidth ?? was.width, h = was.videoHeight ?? was.height;
        if (was.localName === 'video') { const still = doc.createElement('canvas'); still.className = was.className; still.style.cssText = was.style.cssText; still.width = w; still.height = h; c.replaceWith(still); c = still; }
        if (w && h && was.getClientRects().length) c.getContext('2d').drawImage(was, 0, 0, w, h);
      });
      over.append(...box.childNodes);
    }
    Object.assign(over.style, { position: 'fixed', inset: 0, zIndex: 2147483647, overflow: 'hidden', pointerEvents: 'none', background: L.host.contentWindow.getComputedStyle(doc.body).background });
    L.held?.remove();
    L.held = over;
    doc.body.append(over);
    over.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => { over.remove(); if (L.held === over) L.held = null; };
    log.held.push([songs[L.i].nn, +L.last.f.t.toFixed(2), +(performance.now() - a).toFixed(1)]);
  }

  // ---- one picture: true, or 'kept' when the scene stumbled over this moment and what was seen last stays, or false: the still.
  // The next picture is tried in any case. After three seconds of nothing but errors the still is the better picture. ----
  const PATIENCE = 90;
  const mid = (L) => { const m = L.ms.slice(-40).sort((a, b) => a - b); return m[m.length >> 1] ?? 0; };
  function draw(L, f, ahead) {
    if (L.state !== 'living') return false;
    try {
      L.kit.tend([f.t, ...ahead]);
      if (!L.kit.ready(f.t)) return false;
      const a = performance.now();
      L.scene.draw(f);
      L.ms.push(performance.now() - a);
      if (L.ms.length > 200) L.ms.shift();
      L.bad = 0;
      log.drawn++;
      return true;
    } catch (e) {
      trouble(L, 'draw', e);
      if (L.up || ++L.bad > PATIENCE) return false;
      try { if (L.last) L.scene.draw(L.last.f); } catch { /* then half a picture is all there is */ }      // whatever it had drawn before it stumbled is painted over
      return 'kept';
    }
  }
  function watch(gap) {
    if (gap > 400) return;
    slow = Math.max(0, slow + (gap > 58 ? 1 : -.35));
    if (slow <= 24) return;
    slow = 0;
    const L = [...layers.values()].filter((x) => x.state === 'living').sort((a, b) => mid(b) - mid(a))[0];
    if (!L) return;
    if (mid(L) > 12) fail(L, 'slow', `${Math.round(mid(L))} ms of script a picture`);
    else if (scale > .6) { scale *= .72; resize(); }
    else fail(L, 'slow', 'even at the smallest size');
  }

  // want: [{ i, t, rate, enter, exit, ahead }], the leaving one first.   next: { i, t, ahead }, to be ready soon.   veil: keep the still up
  function tick(now, { want, next, playing, inside, safe, pointer, veil }) {
    const gap = now - last;
    if (gap < 1000 / FPS - 4) return;
    last = now;
    const only = stills(), keep = new Set([...want, ...(next ? [next] : [])].map((w) => w.i));
    for (const L of [...layers.values()]) if (!keep.has(L.i) || (only && L.state !== 'still')) die(L);
    for (const i of keep) if (!layers.has(i)) born(i);
    if (!only && now - jumped > QUIET && clear()) for (const w of [...want, ...(next ? [next] : [])]) {
      const L = layers.get(w.i);
      if (L.state === 'still' && songs[w.i].scene) load(L, w.t, safe).catch((e) => { if (e?.name !== 'AbortError') fail(L, 'load', e); });
    }

    // Nothing moves and nothing comes: two pictures a second are enough.
    const key = JSON.stringify([want.map((w) => [w.i, only || w.t, w.enter]), inside, pointer, veil, root.clientWidth, root.clientHeight, [...layers.values()].map((L) => [L.i, L.state, L.up])]);
    if (key !== same) { same = key; since = now; }
    if (now - since > 1000 && Math.floor(now / 500) === Math.floor((now - gap) / 500)) return;
    if (playing) watch(gap);

    want.forEach((w, n) => {
      const L = layers.get(w.i), own = L.own && L.state === 'living', from = n ? layers.get(want[0].i) : null;
      const f = { t: w.t, rate: w.rate, playing, enter: w.enter, exit: w.exit, inside, safe, pointer };
      if (!from) L.told &&= want.length > 1;
      else if (!L.told && L.kit && L.state === 'living') { L.told = true; try { L.kit.setBefore(picture(from)); } catch (e) { trouble(L, 'before', e); } }
      if (L.last && !L.up && L.state === 'living' && jumps(L.last, f, now)) try { hold(L); } catch (e) { trouble(L, 'hold', e); }
      const seen = L.el.style.visibility === 'visible', drawn = draw(L, f, w.ahead);
      if (!drawn || veil) L.last = null;
      else if (drawn !== 'kept') L.last = { f, now };
      if (drawn) L.primed = true;
      if (L.up !== !(drawn && !veil)) show(L, !drawn || veil, seen ? 'seen' : '');
      L.el.style.zIndex = n + 1;
      L.el.style.opacity = own && !L.up ? 1 : w.enter;
      L.el.style.visibility = 'visible';
    });
    for (const L of layers.values()) if (!want.some((w) => w.i === L.i)) {
      L.el.style.visibility = 'hidden';
      L.last = null;
      if (L.state === 'living' && !L.primed) { L.primed = draw(L, { t: next.t, rate: next.rate, playing: false, enter: 0, exit: 0, inside, safe, pointer }, next.ahead); if (L.primed) show(L, false); }
      else if (L.state === 'living') try { L.kit.tend([next.t, ...next.ahead]); } catch (e) { fail(L, 'load', e); }
    }
  }
  function resize() {
    for (const L of layers.values()) if (L.state === 'living') try {
      Object.assign(L.size, sizes());
      L.kit.resize();
      L.scene.size?.(L.size);
    } catch (e) { fail(L, 'size', e); }
    same = '';
  }
  addEventListener('resize', resize);
  return {
    tick, log, layers,
    jump() { jumped = performance.now(); },
    // Nobody looks: everything is given back. The next picture builds it up again.
    clear() { for (const L of [...layers.values()]) die(L); },
  };
}
