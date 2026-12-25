// Part 2: the melody of Toast on a piano roll. Drag a note, pull its right edge, tap a gap to add one, or use the
// keyboard (arrows move the chosen note, Shift and arrows change its length, Delete removes it).
import { KITS, begin, ctx, halt, hit, hush, load, out, playing, press, ramp, wake } from './sound.js';

const NOTE = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const HI = 89, LO = 67, ROW = 16, U = 1.9354838709677435 / 8, KEY = [0, 2, 3, 5, 7, 8, 10];
const name = (p) => NOTE[p % 12] + (Math.floor(p / 12) - 1);
const btn = (attr, v, label) => `<button type="button" data-${attr}="${v}">${label}</button>`;

export const tune = {
  title: 'The tune of Toast, editable',
  html: `<div class="kw-row"><button type="button" class="kw-clip kw-main" data-play>Play and edit</button>
      <label>Played by <select>${KITS.map((k) => `<option value="${k[0]}">${k[1]}</option>`).join('')}</select></label>
      <label><input type="checkbox" data-key checked> Stay in key</label><label><input type="checkbox" data-band checked> Band on</label></div>
    <div class="kw-row" data-half hidden>${btn('h', 0, 'Bars 1 to 4')}${btn('h', 1, 'Bars 5 to 8')}</div>
    <div class="kw-roll" role="group" aria-label="Melody notes"><div class="kw-rhead"></div></div>
    <div class="kw-row kw-tools" data-edit>${[['up', 'Higher'], ['down', 'Lower'], ['left', 'Earlier'], ['right', 'Later'], ['short', 'Shorter'], ['long', 'Longer'], ['del', 'Delete']].map(([k, l]) => btn('t', k, l)).join('')}</div>
    <div class="kw-row kw-tools">${[['undo', 'Undo'], ['mine', 'Claude\'s tune'], ['flip', 'Upside down'], ['back', 'Backwards'], ['clear', 'Empty it']].map(([k, l]) => btn('a', k, l)).join('')}</div>`,
  setup(deck, $, data) {
    const root = deck.root, all = (s) => [...root.querySelectorAll(s)];
    const roll = $('.kw-roll'), line = $('.kw-rhead'), play = $('[data-play]'), inst = $('select'), key = $('[data-key]'), band = $('[data-band]');
    const mine = () => data.tune.map(([t, d, p, v]) => ({ t: Math.max(0, Math.round(t)), d: Math.max(1, Math.round(d / 0.94)), p, v }));
    let notes = mine(), sel = -1, half = 0, narrow = false, drag = null;
    const past = [];
    const from = () => (narrow ? half * 32 : 0), wide = () => (narrow ? 32 : 64);
    const keep = () => { past.push(JSON.stringify(notes)); if (past.length > 80) past.shift(); };
    const snap = (q, dir = 1) => {
      let p = Math.max(LO, Math.min(HI, q));
      if (key.checked) while (!KEY.includes(p % 12)) p += dir;
      return p > HI ? p - 2 : p < LO ? LO : p;
    };
    function draw() {
      const w = wide(), f = from();
      all('.kw-n,.kw-bar').forEach((e) => e.remove());
      for (let i = 8; i < w; i += 8) {
        const b = document.createElement('div');
        b.className = 'kw-bar';
        b.style.left = (i / w) * 100 + '%';
        roll.append(b);
      }
      notes.forEach((n, i) => {
        if (n.t + n.d <= f || n.t >= f + w) return;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'kw-n' + (i === sel ? ' sel' : '') + (n.d < 1.5 ? ' short' : '');
        b.dataset.i = i;
        b.style.cssText = `left:${((n.t - f) / w) * 100}%;width:calc(${(n.d / w) * 100}% - 1px);top:${(HI - n.p) * ROW}px`;
        b.textContent = n.d < 1.5 ? '' : name(n.p);
        b.setAttribute('aria-label', `${name(n.p)}, bar ${Math.floor(n.t / 8) + 1}, ${n.d / 2} beats long`);
        roll.append(b);
      });
      all('[data-t]').forEach((b) => { b.disabled = sel < 0; });
      $('[data-a=undo]').disabled = !past.length;
    }
    async function blip(p) {
      if (playing(deck)) return;
      wake();
      const k = inst.value;
      try { const b = await load('kit_' + k); hush(); hit(b, k, p, ctx().currentTime + 0.01, 0.3); } catch { /* silent */ }
    }
    const start = () => begin(deck, play, ['ed_drums', 'ed_bass', 'ed_chords', 'kit_' + inst.value], ([a, b, c, kb]) => {
      const ac = ctx(), f = from(), w = wide(), len = w * U, t0 = ac.currentTime + 0.1, st = 0.1 + f * U, bus = ac.createGain();
      bus.gain.value = band.checked ? 1 : 0;
      bus.connect(out());
      const src = [a, b, c].map((x) => {
        const s = ac.createBufferSource();
        Object.assign(s, { buffer: x, loop: true, loopStart: st, loopEnd: st + len });
        s.connect(bus);
        s.start(t0, st);
        return s;
      });
      let done = t0, buf = kb, k = inst.value;
      press(play, true);
      play.textContent = 'Stop';
      line.style.display = 'block';
      // The notes are scheduled a moment ahead, from the list as it is now: an edit is heard the next time round.
      const plan = () => {
        const to = ac.currentTime + 0.14;
        if (to <= done) return;
        for (const n of notes) {
          if (n.t < f || n.t >= f + w) continue;
          const base = t0 + (n.t - f) * U;
          for (let j = Math.max(0, Math.ceil((done - base) / len)); base + j * len < to; j++) {
            const at = base + j * len;
            if (at >= done) hit(buf, k, n.p, Math.max(at, ac.currentTime), Math.min(n.d, f + w - n.t) * U * 0.94, 0.42 * n.v);
          }
        }
        done = to;
      };
      plan();
      const id = setInterval(plan, 35);
      return {
        bus,
        async kit(x) { try { buf = await load('kit_' + x); k = x; } catch { deck.say('That instrument didn\'t load. Pick it again.'); } },
        stop() {
          clearInterval(id);
          hush();
          src.forEach((s) => s.stop());
          press(play, false);
          play.textContent = 'Play and edit';
          play.style.setProperty('--p', 0);
          line.style.display = 'none';
          all('.kw-n.hit').forEach((e) => e.classList.remove('hit'));
        },
        tick() {
          const q = (Math.max(0, ac.currentTime - t0) % len) / len, u = f + q * w;
          line.style.left = q * 100 + '%';
          play.style.setProperty('--p', q);
          all('.kw-n').forEach((e) => { const n = notes[e.dataset.i]; e.classList.toggle('hit', !!n && u >= n.t && u < n.t + n.d); });
        },
      };
    });
    deck.again = start;
    play.onclick = deck.user(() => (playing(deck) ? halt() : start()));
    inst.onchange = () => { const n = playing(deck); if (n) n.kit(inst.value); else blip(75); };
    band.onchange = () => { const n = playing(deck); if (n) ramp(n.bus.gain, band.checked ? 1 : 0); };
    const halves = all('[data-h]');
    halves.forEach((b, i) => {
      press(b, !i);
      b.onclick = deck.user(() => { const was = playing(deck); half = i; sel = -1; halves.forEach((x) => press(x, x === b)); draw(); if (was) start(); });
    });

    roll.onpointerdown = (e) => {
      deck.quiet();
      const el = e.target.closest('.kw-n'), px = roll.getBoundingClientRect().width / wide();
      if (!el) { drag = { add: true, x: e.clientX, y: e.clientY, px }; return; }
      e.preventDefault();
      const i = +el.dataset.i, q = el.getBoundingClientRect();
      sel = i;
      keep();
      drag = { i, x: e.clientX, y: e.clientY, n: { ...notes[i] }, px, size: e.clientX > q.right - Math.min(10, q.width / 3), moved: false };
      roll.setPointerCapture(e.pointerId);
      draw();
      blip(notes[i].p);
    };
    roll.onpointermove = (e) => {
      if (!drag || drag.add) return;
      const n = notes[drag.i], dx = Math.round((e.clientX - drag.x) / drag.px), dy = Math.round((drag.y - e.clientY) / ROW), old = n.p;
      if (drag.size) n.d = Math.max(1, Math.min(64 - n.t, drag.n.d + dx));
      else { n.t = Math.max(0, Math.min(63, drag.n.t + dx)); n.p = dy ? snap(drag.n.p + dy, dy > 0 ? 1 : -1) : drag.n.p; }
      if (dx || dy) drag.moved = true;
      if (n.p !== old) blip(n.p);
      draw();
    };
    roll.onpointerup = (e) => {
      const g = drag;
      drag = null;
      if (!g) return;
      if (g.add) {
        if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > 8) return;
        const r = roll.getBoundingClientRect(), p = snap(HI - Math.floor((e.clientY - r.top) / ROW));
        keep();
        notes.push({ t: Math.min(62, from() + Math.floor((e.clientX - r.left) / g.px)), d: 2, p, v: 0.85 });
        sel = notes.length - 1;
        blip(p);
      } else if (!g.moved) past.pop();
      draw();
    };
    roll.onpointercancel = () => { if (drag && !drag.add) { notes[drag.i] = drag.n; past.pop(); } drag = null; draw(); };
    function nudge(t) {
      const n = notes[sel];
      if (!n) return;
      keep();
      if (t === 'up') n.p = snap(n.p + 1, 1);
      if (t === 'down') n.p = snap(n.p - 1, -1);
      if (t === 'left') n.t = Math.max(0, n.t - 1);
      if (t === 'right') n.t = Math.min(63, n.t + 1);
      if (t === 'short') n.d = Math.max(1, n.d - 1);
      if (t === 'long') n.d = Math.min(64 - n.t, n.d + 1);
      if (t === 'del') { notes.splice(sel, 1); sel = -1; } else blip(n.p);
      draw();
    }
    all('[data-t]').forEach((b) => { b.onclick = deck.user(() => nudge(b.dataset.t)); });
    roll.addEventListener('focusin', (e) => {
      const i = e.target.dataset?.i;
      if (i == null || +i === sel || drag) return;
      sel = +i;
      all('.kw-n').forEach((x) => x.classList.toggle('sel', +x.dataset.i === sel));
      all('[data-t]').forEach((b) => { b.disabled = false; });
    });
    roll.onkeydown = (e) => {
      const k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: e.shiftKey ? 'short' : 'left', ArrowRight: e.shiftKey ? 'long' : 'right', Delete: 'del', Backspace: 'del' }[e.key];
      if (!k || sel < 0) return;
      e.preventDefault();
      e.stopPropagation();
      nudge(k);
      $(`.kw-n[data-i="${sel}"]`)?.focus();
    };
    all('[data-a]').forEach((b) => {
      b.onclick = deck.user(() => {
        const a = b.dataset.a;
        if (a === 'undo') { if (past.length) notes = JSON.parse(past.pop()); } else {
          keep();
          if (a === 'mine') notes = mine();
          if (a === 'clear') notes = [];
          if (a === 'back') notes = notes.map((n) => ({ ...n, t: Math.max(0, 64 - n.t - n.d) }));
          if (a === 'flip') notes = notes.map((n) => ({ ...n, p: snap(156 - n.p) }));
        }
        sel = -1;
        draw();
      });
    });
    const ro = new ResizeObserver(() => {
      const w = roll.clientWidth < 560;
      if (w === narrow) return;
      narrow = w;
      $('[data-half]').hidden = !w;
      if (playing(deck)) halt();
      draw();
    });
    ro.observe(roll);
    draw();
    const bend = (i, p) => () => { sel = i; notes[i].p = p; draw(); };
    return { cues: [[0.2, () => { notes = mine(); sel = -1; draw(); start(); }], [7.6, bend(6, 84)], [8.6, bend(12, 75)], [9.6, bend(1, 82)]], destroy: () => ro.disconnect() };
  },
};
