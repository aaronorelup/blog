// The Music footer and the floating cassette share one playhead and one tab-local session.
// Save the audio path, not its position in the catalog, so new releases don't move a listener.
import music from '../data/music.json';
import { drawShell, icon } from './tape-shell.js';

const queue = [...music.sets, ...music.singles, ...music.night,
  ...music.tapes, ...music.racer, music.musicBox];
const byFile = new Map(queue.map(track => [track.audio, track]));
// Resume any previous mix at the same point in the current release.
const savedFiles = new Map(queue.flatMap(track =>
  (track.previousAudio || []).map(file => [file, track])));

export function startDeck(library) {
  const key = 'ao:tape:v1';
  const path = '/labs/strange-signals/media/audio/';
  const records = [
    ['The Airborne Slipper Cup', 'slipper', '体育館', '#3875a9', 24, 'M2 17C2 15 5 13 7 9Q9 5 14 6L21 9L17 17Q12 21 2 19ZM9 8Q14 11 11 18'],
    ['Chair Folding Finals', 'chair', '決勝戦', '#c44424', 120, 'M7 17L3 22M5 5L19 21M18 5L4 22M5 13H19V16H5ZM4 3H19V8H4Z'],
    ['Half Price at 7:59', 'bento', '半額', '#087157', 105.88236, 'M2 5H22V20H2ZM12 5V20M12 12H22M5 10H9M7 8V12M15 8H19M15 16H19'],
    ['The Platform Is Leaving', 'platform', '終電', '#a85b12', 121, 'M5 18V5Q5 2 12 2T19 5V18ZM5 12H19M12 6V12M9 18L6 22M15 18L18 22M8 15H9M15 15H16']
  ];
  const fresh = () => ({ i: 1, t: 0, v: .72, side: 'right', play: true, view: 'full' });
  function read() {
    try {
      const x = JSON.parse(sessionStorage.getItem(key));
      const track = byFile.get(x?.track) || savedFiles.get(x?.track);
      if (!x || (x.track != null ? !track : !Number.isInteger(x.i) || !records[x.i]) || !Number.isFinite(x.t) ||
          !Number.isFinite(x.v) || x.v < 0 || x.v > 1) return null;
      return { ...(track ? { track: track.audio } : { i: x.i }),
        t: Math.max(0, Math.min(x.t, track ? track.duration : records[x.i][4])), v: x.v,
        side: x.side === 'left' ? 'left' : 'right', play: x.play === true,
        view: x.view === 'slim' || (track && x.view === 'full') ? 'slim' : 'tab' };
    } catch { return null; }
  }
  const init = window.aoFirstTape;
  delete window.aoFirstTape;
  // A page with a player of its own for the saved song has it (public/joy/carry-on.js): no deck for that one.
  const elsewhere = () => !library && !!document.querySelector('script[data-tape-loader="performance"]');
  let state = init ? fresh() : elsewhere() ? null : read();
  const clamp = (n, hi) => Math.max(0, Math.min(n, hi));
  const stamp = t => Math.floor(t / 60) + ':' + String(Math.floor(t) % 60).padStart(2, '0');
  const host = document.createElement('aside');
  host.id = 'tea-tape';
  host.setAttribute('aria-label', 'Cassette player');
  const root = host.attachShadow({mode: 'open'});
  const $ = id => root.getElementById(id);
  const audio = library?.audio || init?.audio || new Audio();
  audio.preload = 'none';
  let away = false, changed = 0, generation = 0, busy = false, lastMedia = null, controls = false;
  let anchor = null, moved = false;
  const pausePath = 'M8 5V19M16 5V19', start = 'M6 4L19 12L6 20Z';
  drawShell(root);
  const spines = records.map(([name, , , ink, , path], i) => {
    const b = document.createElement('button');
    b.style.setProperty('--t', ink);
    b.innerHTML = icon(path) + '0' + i;
    b.title = name;
    b.setAttribute('aria-label', 'Play ' + name);
    b.onclick = () => loadTape(i, 0, true);
    root.querySelector('.spines').append(b);
    return b;
  });
  const song = () => byFile.get(state?.track);
  const name = () => song()?.title ?? records[state.i][0];
  const length = () => song()?.duration ?? records[state.i][4];
  const file = () => state.track ?? path + records[state.i][1] + '-mix-v1.mp3';
  const moving = () => !audio.paused && !audio.ended;
  function save() {
    if (!state || away) return;
    if (audio.readyState && !busy && !audio.ended) state.t = clamp(audio.currentTime, length());
    try { sessionStorage.setItem(key, JSON.stringify(state)); } catch { /* This page still works. */ }
  }
  function view(kind, focus = false) {
    host.dataset.view = state.view = kind;
    host.dataset.side = state.side;
    if (focus) $(kind === 'full' ? 'run' : kind === 'slim' ? 'title' : 'pocket').focus({preventScroll:true});
    save();
  }
  function releaseMedia() {
    if (!controls || !navigator.mediaSession) return;
    const ms = navigator.mediaSession;
    try {
      for (const id of ['play','pause','nexttrack','previoustrack','seekto','seekbackward','seekforward','stop']) {
        try { ms.setActionHandler(id, null); } catch {}
      }
      ms.metadata = null;
      ms.playbackState = 'none';
      ms.setPositionState?.();
    } catch {}
    controls = false;
  }
  function claimMedia() {
    const ms = navigator.mediaSession;
    if (!ms || !state) return;
    controls = true;
    const art = song() ? song().art : state.i && path + records[state.i][1] + '-v1.webp';
    const artwork = art ? [{ src: art, type: 'image/webp' }] : [];
    try {
      ms.metadata = new MediaMetadata({ title: name(), album: song() ? 'Music · Aaron Orelup' : 'After the Slipper Cup', artwork });
      const handlers = {
        play: () => play(), pause: () => pause(), nexttrack: () => skip(1), previoustrack: () => skip(-1),
        seekto: ev => seek(ev.seekTime), seekbackward: ev => seek(audio.currentTime - (ev.seekOffset || 10)),
        seekforward: ev => seek(audio.currentTime + (ev.seekOffset || 10)), stop: () => eject()
      };
      for (const [id, fn] of Object.entries(handlers)) {
        try { ms.setActionHandler(id, fn); } catch {}
      }
    } catch {}
  }
  function status() {
    if (!state) return;
    const running = moving();
    library?.sync(song(), running, $('message').textContent);
    host.toggleAttribute('data-playing', running);
    for (const id of ['run', 'pause']) {
      const b = $(id);
      b.title = running ? 'Pause' : 'Play';
      b.setAttribute('aria-label', b.title);
      b.innerHTML = icon(running ? pausePath : start);
    }
    $('pocket').title = (running ? 'Playing ' : 'Paused · ') + name();
    $('pocket').setAttribute('aria-label', (song() ? 'Open music player. ' : 'Open cassette player. ') + $('pocket').title);
    if (controls) {
      try { navigator.mediaSession.playbackState = running ? 'playing' : 'paused'; } catch {}
    }
  }
  function meter() {
    if (!state) return;
    const t = clamp(busy || !audio.readyState ? state.t : audio.currentTime, length());
    if (song()) library?.tick(t, length());
    const f = t / length();
    $('seek').value = t;
    $('seek').setAttribute('aria-valuetext', stamp(t) + ' of ' + stamp(Math.round(length())));
    $('time').textContent = stamp(t);
    $('shell').style.setProperty('--out', Math.sqrt(1.5 - f * 1.15));
    $('shell').style.setProperty('--in', Math.sqrt(.35 + f * 1.15));
    if (controls) {
      try { navigator.mediaSession.setPositionState?.({duration:length(), position:t, playbackRate:1}); } catch {}
    }
  }
  function skin() {
    const track = song();
    host.toggleAttribute('data-music', !!track);
    host.setAttribute('aria-label', track ? 'Music player' : 'Cassette player');
    host.style.setProperty('--key', track ? '#bb381b' : records[state.i][3]);
    $('kind').textContent = track ? String(queue.indexOf(track)+1).padStart(2,'0') : '0' + state.i;
    $('jp').textContent = track ? '' : records[state.i][2];
    $('hint').textContent = track ? 'MUSIC · ' + queue.length + ' TRACKS' : 'CHOOSE A TAPE';
    $('song').textContent = name();
    $('title').lastChild.textContent = name();
    $('title').setAttribute('aria-label', (track ? 'Open music player. ' : 'Open cassette player. ') + name());
    $('seek').max = length();
    $('end').textContent = stamp(Math.round(length()));
    spines.forEach((b,i) => b.setAttribute('aria-pressed', String(i === state.i)));
    meter(); status(); volume(state.v);
  }
  const reduced = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  function animate(origin) {
    if (!host.isConnected || reduced() || state.view !== 'full' || !$('shell').animate) return;
    const to = $('shell').getBoundingClientRect();
    const x = origin ? origin.x - to.x - to.width / 2 : 0;
    const y = origin ? origin.y - to.y - to.height / 2 : 28;
    const deck = root.querySelector('.deck');
    if (origin && deck.scrollHeight <= deck.clientHeight) deck.classList.add('arriving');
    const arrival = $('shell').animate([
      { transform: 'translate(' + x + 'px,' + y + 'px) rotate(-6deg) scale(' + (origin ? .36 : .92) + ')' },
      { transform: 'translateY(-6px) rotate(1deg) scale(1.01)', offset: .78 },
      { transform: 'none' }
    ],{duration:origin ? 485 : 220, easing:'cubic-bezier(.21,.67,.32,1)'});
    arrival.onfinish = arrival.oncancel = () => deck.classList.remove('arriving');
  }
  function volume(v) {
    state.v = v;
    if (v) lastMedia = v;
    audio.muted = !v;
    if (library) library.unmute.hidden = !!v;
    try { audio.volume = v; } catch {}
    $('volume').value = v;
    const button = $('speaker');
    button.title = v ? 'Mute' : 'Unmute';
    button.setAttribute('aria-label', button.title);
    button.innerHTML = icon('M3 10H7L12 5V19L7 14H3Z' + (v ? 'M16 9Q19 12 16 15M19 6Q24 12 19 18' : 'M16 9L22 15M16 15L22 9'));
  }
  function failed() {
    if (!state || away) return;
    busy = state.play = false;
    $('message').textContent = audio.error ? 'Could not load. Press Play to retry.' : 'Press Play to continue.';
    status();
    if (state.view === 'tab') view('slim');
    save();
  }
  function play() {
    if (!state || away) return;
    if (!audio.getAttribute('src') || audio.error) return loadTape(state.track ?? state.i,state.t,true);
    const n = ++generation;
    $('message').textContent = '';
    state.play = true;
    document.dispatchEvent(new Event('ao-tape-play'));
    document.querySelectorAll('video,audio').forEach(m => { if (m !== audio && !m.paused && !m.muted) m.pause(); });
    audio.play().then(() => {
      if (n !== generation || !state || away) return;
      busy = false;
      claimMedia(); status(); save();
    }).catch(() => { if (n === generation) failed(); });
    status(); save();
  }
  function pause() {
    if (!state || away) return;
    generation++;
    state.play = false;
    audio.pause();
    status(); save();
  }
  function seek(t) {
    if (!state || !Number.isFinite(t)) return;
    state.t = clamp(t, length() - .01);
    audio.currentTime = state.t;
    meter(); save();
  }
  function loadTape(i, t, run, restoring = false) {
    generation++;
    audio.pause();
    busy = true;
    if (state.track) state.track = i;
    else state.i = i;
    state.t = t; state.play = run;
    $('message').textContent = '';
    audio.src = file();
    if (run && t) audio.currentTime = t;
    skin();
    if (!restoring) animate();
    if (run) play(); else save();
  }
  function skip(by) {
    if (!state || away) return;
    const next = song() ? queue[(queue.indexOf(song()) + by + queue.length) % queue.length].audio
      : (state.i + by + records.length) % records.length;
    loadTape(next, 0, true);
  }
  function toggle() { if (moving() || (busy && state.play)) pause(); else play(); }
  function eject(returnFocus = true) {
    putAway();
    library?.sync(null, false);
    try { sessionStorage.removeItem(key); } catch {}
    if (returnFocus) document.getElementById('pull-chair')?.focus({ preventScroll: true });
  }
  function putAway() {
    generation++;
    state = null;
    busy = false;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    hideCassette();
    releaseMedia();
  }
  // The page's own player has the session now, and keeps it.
  document.addEventListener('ao-tape-aside', () => { if (!library && state) putAway(); });
  function hideCassette() {
    host.remove();
    document.documentElement.removeAttribute('data-tape');
  }
  function mount(first) {
    if (!state) return;
    if (library && song()) hideCassette();
    else {
      if (!host.isConnected) document.body.append(host);
      document.documentElement.toggleAttribute('data-tape', !song());
    }
    // Leave both halves of a phone's game controls available on return.
    if (!first && state.view === 'slim' && (document.querySelector('iframe[data-tape-player]') ||
        location.pathname.includes('/slipper-cup') || location.hash.startsWith('#experiments'))) state.view = 'tab';
    const {i,t,play:run,view:kind} = state;
    host.dataset.view = kind; host.dataset.side = state.side;
    if (first) {
      skin(); animate(first);
      play();
      $('run').focus({preventScroll:true});
    } else loadTape(state.track ?? i,t,run,true);
  }
  $('run').onclick = $('pause').onclick = toggle;
  $('next').onclick = $('compact-next').onclick = () => skip(1);
  $('prev').onclick = () => skip(-1);
  $('seek').oninput = () => seek(+$('seek').value);
  $('volume').oninput = () => { volume(+$('volume').value); save(); };
  $('speaker').onclick = () => { volume(state.v ? 0 : (lastMedia || .72)); save(); };
  $('eject').onclick = () => eject();
  $('shrink').onclick = () => view('slim',true);
  $('hide').onclick = $('tuck').onclick = () => view('tab',true);
  $('shift').onclick = () => { state.side = state.side === 'right' ? 'left' : 'right'; view('full'); };
  $('title').onclick = () => view('full',true);
  $('pocket').onclick = e => { if (!moved || !e.detail) view('full',true); moved = false; };
  $('pocket').onpointerdown = e => {
    if (e.button !== 0 || !e.isPrimary) return;
    moved = false;
    anchor = e.clientX;
    $('pocket').setPointerCapture(e.pointerId);
  };
  $('pocket').onpointermove = e => {
    if (anchor === null) return;
    if (Math.abs(e.clientX - anchor) > 6) moved = true;
    if (moved) host.style.transform = 'translateX(' + (e.clientX - anchor) + 'px)';
  };
  $('pocket').onpointerup = e => {
    if (moved) { state.side = e.clientX < innerWidth / 2 ? 'left' : 'right'; view('tab'); }
    anchor = null;
    host.style.transform = '';
  };
  $('pocket').onpointercancel = () => { anchor = null; host.style.transform = ''; };
  for (const type of ['touchstart','touchmove','touchend','wheel']) {
    host.addEventListener(type, e => e.stopPropagation(), {passive:true});
  }
  host.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); view('tab', true); }
  });
  document.addEventListener('pointerdown', e => {
    if (state?.view === 'full' && !e.composedPath().includes(host) && !e.target.closest?.('#pull-chair')) view('slim');
  }, {capture:true});
  function yielding() {
    if (state && (moving() || state.play)) {
      pause();
      if (state.view !== 'tab') view('tab');
    }
    releaseMedia();
  }
  function hearOther({ target }) {
    if (target !== audio && target instanceof HTMLMediaElement &&
        !target.paused && !target.muted && target.volume > 0) yielding();
  }
  document.addEventListener('play', hearOther, true);
  document.addEventListener('volumechange', hearOther, true);
  document.addEventListener('ao-tape-pause', yielding);
  document.addEventListener('ao-listen-play', e => {
    const m = e.detail;
    if (m === audio || m?.muted || ((m?.localName === 'video' || m?.localName === 'audio') && !m.volume)) return;
    if (m?.localName?.startsWith('ao-') && m.querySelector('video[muted]') && !m.querySelector('audio,video:not([muted])')) return;
    yielding();
  });
  audio.addEventListener('loadedmetadata', () => {
    if (!state || away || !audio.readyState) return;
    if (busy && state.t) audio.currentTime = state.t;
    busy = false; meter();
  });
  audio.addEventListener('timeupdate', () => {
    if (!state || away) return;
    meter();
    if (Date.now() - changed >= 850) { changed = Date.now(); save(); }
  });
  audio.addEventListener('pause', () => {
    if (!state || away || !audio.paused || audio.ended || busy) return;
    state.play = false; status(); save();
  });
  audio.addEventListener('playing', () => {
    if (!state || away || audio.paused) return;
    state.play = true; busy = false; claimMedia(); status(); save();
  });
  audio.addEventListener('error', () => { if (audio.error && audio.getAttribute('src')) failed(); });
  audio.addEventListener('ended', () => { if (state?.play && !away && audio.ended) skip(1); });
  addEventListener('pagehide', () => {
    if (state) save();
    away = true;
    generation++;
    audio.pause();
    releaseMedia();
  });
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    away = false;
    if (elsewhere()) return putAway();
    state = read();
    if (state) mount(false);
    else eject(false);
  });
  document.addEventListener('visibilitychange', () => { if (state && document.hidden) save(); });
  window.aoOpenTape = () => {
    if (!state || song()) { state = fresh(); mount(false); }
    view('full', true);
  };
  // A reader can start an inline film before the deferred deck arrives.
  if (!init && state?.play && [...document.querySelectorAll('audio,video')].some(
    media => media !== audio && !media.paused && !media.muted && media.volume > 0
  )) state.play = false;
  mount(init);
  return {
    // From the top, or from second t: then a recording that is already on moves there instead of pausing.
    select(file, t = null) {
      if (!byFile.has(file)) return;
      if (file === state?.track) {
        if (t === null) return toggle();
        seek(t);
        return moving() ? undefined : play();
      }
      state = { track: file, t: t ?? 0, v: song() ? state.v : 1, side: state?.side ?? 'right', view: 'slim', play: true };
      mount(false);
    },
    toggle, skip, seek, close: () => eject(false),
    unmute() { volume(lastMedia || 1); save(); },
  };
}
