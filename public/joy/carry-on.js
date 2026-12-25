// One place in the song, shared by /music/ and the song's own page. The music player (src/scripts/tape.js) keeps it in
// sessionStorage as 'ao:tape:v1'. Here the page's own player takes the song over at that second, playing if it was
// playing, and gives it back the same way when the listener leaves. The cassette stays away while this page has the song.
//
//   <script src="/joy/carry-on.js" data-song="/media/music/x.mp3"></script>    before the page's other scripts
//   aoCarryOn({ audio })                                                       once the page's player is ready
//
// data-song    the recording, as music.json's `audio` has it. A page with several tapes lists them all, by spaces.
// data-before  older takes of it whose place still counts (music.json's previousAudio).
// data-at      with several tapes, the address that opens each (#01 #02). An address that names a tape carries on no other.
// data-quiet   addresses that open on something else to hear: the song stands at its place there, and nothing plays.
// data-bridge  the recording plays by itself while the page's player gets ready, and that player then takes over from it.
//
// A player that is no <audio> gives { time(), playing(), seek(t, i), play(), pause() }, and where they apply ended(),
// song() (which of data-song, -1 for none), level() and loud(v), cue(t, i) (ready to start at t: a promise), and
// bridged(audio) to follow the recording while it plays by itself. volume(v) sets a volume control the page shows,
// moved(t) follows seek for a page that draws the place, and stay: true keeps the place the address asked for.
// A frame's player: carry-on-frame.js.
(() => {
  'use strict';
  const KEY = 'ao:tape:v1';
  const tag = document.currentScript, data = tag.dataset;
  const words = (list) => (list || '').split(/\s+/).filter(Boolean);
  const files = words(data.song), before = words(data.before), places = words(data.at);
  const alone = window === top && location.protocol !== 'file:';
  const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
  let player = null;
  let held = null;      // the place this page answers for: { track, t, v, side, play, i }
  let heard = false;    // the song has played here
  let away = false;
  let glance = null;    // how things stood when a link was pressed: a page may stop its own sound before pagehide
  let bridge = null, laid;

  function read() {
    try {
      const s = JSON.parse(sessionStorage.getItem(KEY));
      if (!s || !Number.isFinite(s.t) || !(s.v >= 0 && s.v <= 1)) return null;
      return { ...s, i: before.includes(s.track) ? 0 : files.indexOf(s.track) };
    } catch { return null; }
  }
  function write() {
    const { track, t, v, side, play } = held;
    try { sessionStorage.setItem(KEY, JSON.stringify({ track, t, v, side, play, view: 'slim' })); } catch { /* The page still plays. */ }
  }
  const claim = () => { data.tapeLoader = 'performance'; document.dispatchEvent(new Event('ao-tape-aside')); };
  const release = () => { held = null; heard = false; delete data.tapeLoader; };

  const sounding = () => (bridge ? !bridge.paused && !bridge.ended : !!player?.playing());
  const place = () => (bridge ? bridge.currentTime : player.time());

  // The place in the song, as it stands. Nothing is written until the song has played here or been moved, so a page
  // the browser would not let play leaves the listener's session as it was.
  function note(leaving) {
    if (away || (!player && !bridge)) return;
    if (bridge && player?.playing()) return lift();     // the listener pressed play before the hand-over
    let on = sounding(), t = place();
    if (leaving && !on && glance?.on && performance.now() - glance.at < 2000) ({ on, t } = glance);
    const file = files[bridge ? held.i : player.song ? player.song() : 0];
    if (!held) {
      if (!on || !file) return;
      const s = read();       // the page's song takes the place of whichever was on
      held = { v: s?.v || 1, side: s?.side === 'left' ? 'left' : 'right' };
      claim();
    } else if (!on && !heard && Math.abs(t - held.t) < 1 && !(player?.volume && Math.abs(player.level() - held.v) > .001)) return;
    heard ||= on;
    if (file) Object.assign(held, { track: file, t: (bridge ? bridge.ended : player.ended?.()) ? 0 : Math.max(0, t), play: on });
    else held.play = false;   // a song the music page doesn't have: the last one it does have waits where it was
    if (!held.track) return;
    held.v = player?.level?.() ?? held.v;
    write();
  }

  function ofAudio(a) {
    let want = null;      // a second asked for before the file is there to be moved in
    a.addEventListener('loadedmetadata', () => {
      if (want !== null && Math.abs(a.currentTime - want) > 1) a.currentTime = Math.min(want, a.duration);
      want = null;
    });
    return {
      time: () => want ?? a.currentTime,
      playing: () => !a.paused && !a.ended,
      ended: () => a.ended,
      seek(t) {
        a.currentTime = t;
        if (a.readyState) return;
        want = t;
        if (a.preload === 'none') a.preload = 'metadata';
      },
      play: () => a.play(),
      pause: () => a.pause(),
      level: () => (a.muted ? 0 : a.volume),
      loud: (v) => { a.volume = v; },
    };
  }

  // ---- the recording by itself, while the page's player gets ready ----
  function lay(s) {
    const a = new Audio(files[s.i]);
    a.volume = s.v;
    a.currentTime = s.t;
    bridge = a;
    laid = a.play().catch(() => { if (bridge === a) bridge = null; });
    a.addEventListener('ended', () => { if (bridge !== a) return; note(); lift(); });
  }
  function lift() {
    const a = bridge;
    bridge = null;
    if (!a) return;
    a.pause();
    a.removeAttribute('src');
    a.load();
  }
  // Line the page's player up a little ahead of the recording, let the recording reach it, and change over there.
  async function changeOver() {
    const stopped = new Promise((done) => bridge.addEventListener('pause', done, { once: true }));
    const stand = () => { if (!player.playing()) move(bridge.currentTime, held.i); lift(); note(); };
    for (let lead = .5; bridge && !away; lead = Math.min(3, lead + .5)) {
      const t = bridge.currentTime + lead;
      try { await Promise.race([player.cue(t, held.i), stopped]); } catch { return bridge && stand(); }
      if (!bridge || away) return;
      if (player.playing()) return lift();
      if (bridge.paused) return stand();
      const wait = t - bridge.currentTime;
      if (wait < 0 || wait > lead + .1) continue;        // too late for it, or the recording was moved meanwhile
      await sleep(Math.max(0, wait * 1000 - 20));
      if (!bridge || away) return;
      if (bridge.paused) return stand();
      try { await player.play(); } catch { return bridge && stand(); }
      lift();
      return note();
    }
  }

  const move = (t, i) => { player.seek(t, i); player.moved?.(t); };

  // ---- arriving, from a link or from Back ----
  async function arrive(s, stay) {
    if (bridge) await laid;
    if (player.playing()) lift();
    held = s;
    heard = !!bridge;
    held.side = s.side === 'left' ? 'left' : 'right';
    claim();
    if (s.i >= 0) s.track = files[s.i];
    if (player.volume) player.volume(s.v);
    else if (s.v) player.loud?.(s.v);
    if (stay) return lift();
    // Muted over there, on a page with no volume of its own: it waits, and Play is heard.
    const run = s.play && (s.v > 0 || !!player.volume);
    if (run && bridge && player.cue) {
      player.bridged?.(bridge);
      return changeOver();
    }
    move(bridge ? bridge.currentTime : s.t, s.i);
    if (run) {
      try { await player.play(); } catch (e) { if (e?.name !== 'AbortError') player.refused?.(e); }
    }
    lift();
    note();
  }

  const carryOn = window.aoCarryOn = (given) => {
    if (!alone || player) return;
    player = given.audio ? { ...ofAudio(given.audio), ...given } : given;
    if (carryOn.arriving) arrive(carryOn.arriving, given.stay);
    if (given.audio) for (const type of ['playing', 'pause', 'seeked', 'ended', 'volumechange']) given.audio.addEventListener(type, () => note());
    setInterval(note, 1000);
  };
  carryOn.note = () => note();
  // For a player asked to start where it has nothing ready yet: the recording plays from there until it has.
  carryOn.lend = async (t) => {
    if (bridge || !held) return;
    lay(Object.assign(held, { t, v: held.v || 1 }));
    await laid;
    if (!bridge) throw new DOMException('The browser would not play it', 'NotAllowedError');
    heard = true;
    player.bridged?.(bridge);
    changeOver();
  };
  // The page's player didn't open: the cassette carries the song instead, as on any other page.
  carryOn.fail = () => {
    if (player || !held) return;
    note();
    lift();
    release();
    dispatchEvent(new Event('pageshow'));
  };
  // What this page is about to carry on with, for a player that would set itself up differently: { i, t, v, play }.
  carryOn.arriving = null;
  if (!alone) return;

  const hash = () => location.hash.split('/')[0];
  const fits = (s) => s?.i >= 0 && !(places.includes(hash()) && places.indexOf(hash()) !== s.i);
  const session = read();
  const quiet = words(data.quiet).includes(hash());
  if (fits(session)) {
    if (quiet) session.play = false;
    carryOn.arriving = held = session;
    claim();
    if ('bridge' in data && session.play && session.v) lay(session);
  } else if (quiet) data.tapeLoader = 'guide';

  const look = () => { if (player && !away) glance = { on: sounding(), t: place(), at: performance.now() }; };
  addEventListener('click', (e) => { if (e.target.closest?.('a[href]')) look(); }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) look(); }, true);
  addEventListener('pagehide', () => {
    note(true);
    away = true;
    if (bridge) lift();
    if (held && player?.playing()) player.pause();
  }, true);
  // Back and Forward can bring the page back as it was left. The place in the song may have moved since.
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    away = false;
    glance = null;
    const s = read();
    if (s?.i >= 0 && player) arrive(s);
    else if (held) release();
  }, true);
})();
