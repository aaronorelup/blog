// The building on the music page, once a reader's browser can run it: lights that follow the music, thin walls, an
// elevator, a street for a slider and neighbours who write notes. What plays belongs to music-footer.js; the two talk
// through mu:sync and mu:tick (what is on), mu:play (please play this, from here) and mu:hello (what did I miss).
import { city } from './city.js';
import { directory } from './directory.js';
import { elevator } from './elevator.js';
import { cinema, lobby } from './floors.js';
import { load, sample } from './levels.js';
import { night } from './night.js';
import { props } from './props.js';
import { ride } from './ride.js';
import { draw } from './skyline.js';
import { stages } from './stages.js';
import { stay } from './stay.js';
import { secondAt, strips } from './strips.js';
import { walls } from './walls.js';

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const plain = (e) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

export function mount(root) {
  const house = root.querySelector('.house');
  const scroller = root.closest('.pc-scroll') ?? document.scrollingElement;
  const dock = document.querySelector('.mu-player');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches || navigator.connection?.saveData === true;
  const ask = (file, t, swell) => root.dispatchEvent(new CustomEvent('mu:play', { detail: { file, t, swell } }));
  const links = new Map([...house.querySelectorAll('.mu-play')].map((a) => [a.pathname, a]));
  const on = { file: null, playing: false, t: 0, at: 0, duration: 1 };   // the recording in the dock
  let room = null;     // { link, door, view, parts, marks, sky } of that recording
  let levels = null;
  let beat = 0;

  const second = () => (on.playing ? Math.min(on.t + (performance.now() - on.at) / 1000, on.t + .6) : on.t);
  const partAt = (t) => { let i = room.parts.length - 1; while (i > 0 && t < room.parts[i].at) i--; return i; };

  // ---- the walls ----
  const doors = [...house.querySelectorAll('.mu-set, .flat, .window, #tapes .room, #race .room, #music-box .room')].map((el, at) => ({
    el, at, view: el.querySelector('.view') ?? el,
    clips: [...el.querySelectorAll('[data-clip]')].map((a) => ({
      el: a, url: a.dataset.clip, from: Number(a.dataset.from), file: a.pathname, name: a.dataset.name ?? a.dataset.title,
      length: a.dataset.name ? 8.6 : 12.6,
    })),
  })).filter((d) => d.clips.length);
  const ear = house.querySelector('.ear');
  const hearing = document.createElement('div');
  hearing.className = 'hearing';
  hearing.hidden = true;
  hearing.innerHTML = '<p aria-hidden="true"><small></small><b></b></p><button type="button" class="ride"></button><button type="button" class="door">Open the door</button><button type="button" class="leave" aria-label="Stop listening">×</button>';
  // Which room it is, for somebody who cannot see it. The pieces change every few seconds and are not worth a word.
  const heard = document.createElement('p');
  heard.className = 'unseen';
  heard.setAttribute('role', 'status');
  house.append(hearing, heard);
  // Brings the room of a song on screen, or its strip on the jukebox, unless most of it is there.
  function visit(el) {
    const room = el.closest('.jukebox .mu-play, .mu-set, .flat, .window, .floor'), r = room.getBoundingClientRect(), box = scroller.getBoundingClientRect();
    if (Math.min(r.bottom, box.bottom) - Math.max(r.top, box.top) > Math.min(r.height, box.height) * .6) return;
    room.scrollIntoView({ block: room.matches('.flat, .window, .mu-play') ? 'center' : 'start', behavior: calm ? 'instant' : 'smooth' });
  }
  // The same on foot: Tab goes on from there.
  function go(link) {
    link?.focus({ preventScroll: true });
    if (link) visit(link);
  }
  // A rail of parts that is wider than its room keeps the one that matters in the middle.
  function centre(el) {
    const rail = el?.closest('.parts');
    if (!rail || rail.scrollWidth <= rail.clientWidth) return;
    const r = el.getBoundingClientRect(), box = rail.getBoundingClientRect();
    rail.scrollTo({ left: rail.scrollLeft + r.left - box.left - (box.width - r.width) / 2, behavior: calm ? 'instant' : 'smooth' });
  }
  let through = null;
  let lift = null;
  const wall = walls({
    doors, scroller, join: (file, t) => ask(file, t, true), stand: () => lift.middle(),
    onHear(what) {
      through?.door.el.classList.remove('is-heard');
      through?.clip?.el.classList.remove('is-heard');
      if (what && what.door !== through?.door) {
        const floor = what.door.el.closest('.floor').dataset.floor;
        hearing.querySelector('small').textContent = `Through the wall, floor ${floor}`;
        heard.textContent = `Through the wall, floor ${floor}: ${what.door.el.querySelector('h2,h3').textContent}`;
      }
      through = what;
      ear.setAttribute('aria-pressed', String(wall.on));
      hearing.hidden = !wall.on;
      if (!wall.on) { heard.textContent = ''; down.stop(); }
      hearing.querySelector('b').textContent = what?.clip?.name ?? 'Somebody is humming';
      hearing.querySelector('.door').setAttribute('aria-disabled', String(!what?.clip));
      what?.door.el.classList.add('is-heard');
      what?.clip?.el.classList.add('is-heard');
      centre(what?.clip?.el);
      if (what?.clip && !calm) load(what.clip.file);
      lights.wake();
    },
  });
  // Listening, the car goes down by itself. The button holds it at a floor, or sends it on.
  const pull = hearing.querySelector('.ride');
  const down = ride(scroller, {
    beside: () => lift.beside(),
    changed() {   // also when it stopped at the end of the way
      pull.classList.toggle('is-on', down.on);
      pull.dataset.way = down.way > 0 ? 'down' : 'up';
      pull.title = down.on ? 'Stay on this floor' : `Ride ${pull.dataset.way}`;
      pull.setAttribute('aria-label', pull.title);
    },
  });
  pull.addEventListener('click', () => (down.on ? down.stop() : down.start()));
  ear.classList.remove('waiting');
  ear.hidden = !(window.AudioContext || window.webkitAudioContext) || !doors.length;
  ear.addEventListener('click', (e) => {
    if (wall.on) return wall.stop();
    document.dispatchEvent(new Event('ao-tape-pause'));
    if (!wall.start()) return;
    // Whoever pressed a key goes on by keyboard, and the door is at the other end of the page.
    if (!e.detail) hearing.querySelector('.door').focus({ preventScroll: true });
    if (!calm) down.start();
  });
  hearing.querySelector('.door').addEventListener('click', () => {
    const link = links.get(through?.clip?.file);
    if (wall.open()) go(link);
  });
  hearing.querySelector('.leave').addEventListener('click', () => {
    const link = wall.best?.el.querySelector('.mu-play');
    wall.stop();
    (link ?? ear).focus({ preventScroll: true });
  });

  // ---- the lights ----
  const lights = calm ? { wake() {}, hold() {}, end() {} } : stages(house, scroller, (view) => {
    if (on.playing && room?.view === view) return Object.assign(sample(levels, second()), { strength: 1 });
    const at = wall.on && wall.best?.view === view && wall.at(wall.best);
    return at ? Object.assign(sample(load(at.file), at.t), { strength: .6 }) : null;
  });

  // ---- what is on ----
  const tapes = lobby(house);
  const slider = dock.querySelector('input'), canvas = dock.querySelector('canvas');
  const paper = night(house, dock);
  const corners = dock.querySelector('.mu-stay-here');
  const seat = stay(house, dock, corners, lights.hold);
  corners.addEventListener('click', () => wall.stop());   // one room at a time
  dock.querySelector('.mu-where').addEventListener('click', (e) => { if (room && plain(e)) { e.preventDefault(); go(room.link); } });
  function paint() {
    if (!room) return;
    const t = second(), part = partAt(t);
    draw(canvas, room.sky, on.duration ? t / on.duration : 0, room.marks);
    slider.setAttribute('aria-valuetext', `${clock(t)} of ${clock(on.duration)}, ${room.parts[part].name}`);
    if (part !== room.part) {
      room.parts[room.part]?.el?.removeAttribute('aria-current');
      room.parts[part].el?.setAttribute('aria-current', 'true');
      centre(room.parts[part].el);
      room.part = part;
    }
    room.parts.forEach(({ el, at, end }, i) => {
      if (!el) return;
      el.classList.toggle('is-on', i === part);
      el.style.setProperty('--done', Math.max(0, Math.min(1, (t - at) / (end - at))).toFixed(4));
    });
    dock.querySelector('.mu-part').textContent = room.parts[part].name;
  }
  function pulse() {
    clearTimeout(beat);
    if (room?.view) {
      const t = second();
      props(room.view, on.playing ? { t, duration: on.duration, levels: sample(levels, t), part: partAt(t), parts: room.parts.length, calm } : null);
    }
    if (on.playing) beat = setTimeout(pulse, calm ? 1000 : 60);
  }

  function enter(file) {
    if (room) {
      for (const el of [room.view, room.door, room.link]) el?.classList.remove('is-on');
      for (const { el } of room.parts) { el?.classList.remove('is-on'); el?.removeAttribute('aria-current'); el?.style.removeProperty('--done'); }
      if (room.view) props(room.view, null);
    }
    const link = links.get(file);
    if (!link) { room = null; seat.room(null); return; }
    const door = link.closest('.mu-set, .flat, .window, .floor');
    const parts = [...(link.closest('.mu-set')?.querySelectorAll('.part') ?? [])]
      .map((el) => ({ el, at: Number(el.dataset.at), end: Number(el.dataset.end), name: el.dataset.name }));
    const floor = link.closest('.floor').dataset.floor;
    room = { link, door, view: door.querySelector('.view'), sky: link.dataset.sky ?? 'cfdhfgcehdgf',
      marks: parts.map((p) => p.at / (parts.at(-1)?.end ?? 1)),
      parts: parts.length ? parts : [{ at: 0, end: 1, name: /^\d/.test(floor) ? `Floor ${floor}` : `Basement ${floor.slice(1)}` }] };
    dock.querySelector('.mu-where').hash = link.closest('[id]').id;
    levels = calm ? null : load(file);
    for (const el of [room.view, door]) el?.classList.add('is-on');
    const staying = house.inert, held = document.activeElement === corners;
    seat.room(room.view);
    if (!room.view) {   // a window on the Night Shift has no room to stay in
      if (staying) visit(link);
      if (held) dock.querySelector('.mu-toggle').focus({ preventScroll: true });
    }
    paper.enter(link.closest('.mu-set'));
  }
  const sync = ({ detail }) => {
    if (detail.file !== on.file) enter(detail.file);   // its first tick came just before this
    if (detail.playing) tapes.drop(detail.file);
    Object.assign(on, detail, { at: performance.now() });
    house.toggleAttribute('data-playing', on.playing);
    pulse();
    paint();
    lights.wake();
  };
  const tick = ({ detail: { t, duration } }) => {
    if (room) paper.hear(on.file, on.playing ? on.t : t, t, duration);
    Object.assign(on, { t, duration, at: performance.now() });
    paint();
  };
  root.addEventListener('mu:sync', sync);
  root.addEventListener('mu:tick', tick);
  root.dispatchEvent(new Event('mu:hello'));
  slider.addEventListener('input', paint);
  const street = new ResizeObserver(paint);
  street.observe(canvas);

  // ---- everything that starts something ----
  for (const a of house.querySelectorAll('.part')) {
    const go = (t = Number(a.dataset.at)) => { if (!(wall.playing(a.dataset.clip) && wall.open())) ask(a.pathname, t); };
    a.setAttribute('role', 'button');
    // A pointer says which second it means. A key means the part.
    a.addEventListener('click', (e) => { if (plain(e)) { e.preventDefault(); go(e.detail ? secondAt(a, e.clientX) : undefined); } });
    a.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); if (!e.repeat) go(); } });
  }
  strips(house, (a, t) => ask(a.pathname, t));
  const board = directory(house, (file, t) => {
    if (t !== undefined || file !== on.file || !on.playing) ask(file, t);
    go(links.get(file));
  }, visit);
  for (const b of house.querySelectorAll('.open-directory')) {
    b.classList.remove('waiting');
    b.addEventListener('click', () => board.open(on.file));
  }
  lift = elevator(house, scroller, { open: () => board.open(on.file), arrive: (floor) => wall.bell(floor), taken: down.stop, calm });
  const ends = [lift.end, city(house, scroller, calm), down.end, cinema(house, calm), paper.end, seat.end, wall.end, lights.end];
  return () => {
    clearTimeout(beat);
    street.disconnect();
    root.removeEventListener('mu:sync', sync);
    root.removeEventListener('mu:tick', tick);
    for (const end of ends) end();
  };
}
