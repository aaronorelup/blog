// One detached player so the whole desk owns one place in the reader's now-playing bar.
// Starting a different row releases the old source, even if it is still loading.
import { claim, current } from '../../../_core/player.js';
import { nowPlaying } from '../../../_core/now-playing.js';

export function player(host, feedback) {
  let audio, row, frame, request = 0;
  const playing = () => !!audio && !audio.paused && !audio.ended;
  const updateBar = () => { if (current === host) nowPlaying.update(host); };

  function stop() {
    cancelAnimationFrame(frame);
    request++;
    if (!audio) return;
    const old = audio;
    audio = null;
    old.pause();
    old.removeAttribute('src');
    old.load();
    row.reset();
    row = null;
    updateBar();
  }

  function pause() {
    if (!audio) return;
    request++;
    audio.pause();
    cancelAnimationFrame(frame);
    row.show('Resume');
    feedback('');
    updateBar();
  }

  function tick() {
    if (!playing()) return;
    const t = audio.currentTime - row.offset;
    if (row.cut && t >= row.duration) return stop();
    if (!audio.seeking && t >= 0) row.move(t);
    frame = requestAnimationFrame(tick);
  }

  function fail() {
    stop();
    feedback('Audio unavailable. Try again or open the song.');
  }

  function start(next) {
    if (row !== next) {
      stop();
      row = next;
      const a = audio = new Audio();
      a.preload = 'none';
      // WebKit can reject media fragments in MP3 URLs. Seek when the decoder
      // has metadata, before any audio is played.
      a.src = row.src;
      a.onloadedmetadata = () => {
        if (a !== audio) return;
        const target = row.time + row.offset;
        if (Math.abs(a.currentTime - target) > 0.08) a.currentTime = target;
      };
      a.onerror = () => { if (a === audio) fail(); };
      a.onended = () => { if (a === audio) stop(); };
      a.onpause = () => {
        if (a !== audio || !a.paused) return;
        if (a.ended || (row.cut && a.currentTime >= row.offset + row.duration - 0.04)) stop();
        else pause();
      };
      a.ontimeupdate = () => {
        if (a !== audio) return;
        if (row.cut && a.currentTime >= row.offset + row.duration) stop();
        else updateBar();
      };
    }
    claim(host);
    const ticket = ++request;
    feedback('Loading ' + row.label + '…');
    row.show('Pause');
    audio.play().then(() => {
      if (ticket !== request) return;
      feedback('');
      cancelAnimationFrame(frame);
      tick();
      updateBar();
    }).catch(() => { if (ticket === request) fail(); });
  }

  Object.assign(host, {
    aoPlaying: playing, aoPlay: () => { if (row) start(row); }, aoPause: pause,
    aoClock: () => row && { currentTime: row.time, duration: row.duration },
    aoTitle: () => row?.title,
  });
  return {
    toggle(next) { if (row === next && playing()) pause(); else start(next); },
    seek(next, time) {
      next.move(time);
      if (row === next && audio.readyState) audio.currentTime = row.offset + time;
    },
    cue(next) {
      next.reset();
      if (row === next && audio.readyState) audio.currentTime = row.time;
      if (row === next && playing()) next.show('Pause');
      else start(next);
    },
    stop,
  };
}
