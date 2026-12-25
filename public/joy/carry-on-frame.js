// carry-on.js for a player that lives in a sandboxed srcdoc frame, where the page can't reach it. aoCarryOnFrame(frame)
// gives the script to put in the frame's <head>; the two sides then talk over a channel of their own.
//
// The frame's player is its <audio> with the first slider as the place and #vol, where there is one, as the level.
// A player that is no <audio> is a function, run in the frame, that gives { time(), playing(), ended(), seek(t), play(),
// pause(), loud(v), cue(t), show(t) }: cue is a promise of being ready to start at t, and show(t) draws the page at t
// while the recording plays by itself, and answers { t, on } as the listener left them.
window.aoCarryOnFrame = (() => {
  'use strict';

  function inside(host, own) {
    const line = new MessageChannel(), port = line.port1;
    parent.postMessage('ao-carry-on', host, [line.port2]);
    function sound() {
      const a = document.querySelector('audio'), bar = document.querySelector('input[type=range]'), knob = document.querySelector('#vol');
      const until = (type, ok) => new Promise((done) => {
        if (ok()) return done();
        const see = () => { if (ok()) { a.removeEventListener(type, see); done(); } };
        a.addEventListener(type, see);
      });
      for (const type of ['playing', 'pause', 'seeked', 'ended', 'volumechange']) a.addEventListener(type, () => tell());
      const seek = async (t) => {
        await until('loadedmetadata', () => a.readyState > 0);
        a.currentTime = t;
        if (bar) { bar.value = t; bar.dispatchEvent(new Event('input')); }
      };
      return {
        time: () => a.currentTime, playing: () => !a.paused && !a.ended, ended: () => a.ended,
        level: () => (a.muted ? 0 : a.volume),
        seek, play: () => a.play(), pause: () => a.pause(),
        cue: async (t) => { await seek(t); await until('canplay', () => a.readyState > 2 && !a.seeking); },
        loud(v) { if (knob) { knob.value = v; knob.dispatchEvent(new Event('input')); } else a.volume = v; },
      };
    }
    let me, was = '';
    const tell = () => {
      const now = { t: me.time(), on: me.playing(), over: me.ended(), v: me.level?.() }, is = JSON.stringify(now);
      if (is !== was) port.postMessage(now);
      was = is;
    };
    addEventListener('DOMContentLoaded', () => {
      me = (own || sound)();
      port.onmessage = async ({ data: [n, what, x] }) => {
        try {
          const said = await me[what]?.(x);
          tell();
          port.postMessage({ n, said: what === 'show' ? said : null });
        } catch (e) { port.postMessage({ n, no: e.name || 'Error' }); }
      };
      tell();
      port.postMessage({ ready: true });
      setInterval(tell, 250);
    });
  }

  return (frame, own) => {
    if (!window.aoCarryOn || window !== top) return '';
    let port, last = { t: 0, on: false }, at = 0, n = 0;
    const asked = new Map();
    const ask = (what, x) => new Promise((yes, no) => { asked.set(++n, { yes, no }); port.postMessage([n, what, x]); });
    const player = {
      time: () => last.t + (last.on ? (performance.now() - at) / 1000 : 0),
      playing: () => last.on,
      ended: () => last.over,
      level: () => last.v,
      seek(t) { last = { ...last, t }; at = performance.now(); ask('seek', t).catch(() => {}); },
      play: () => ask('play'),
      pause: () => { ask('pause').catch(() => {}); },
      loud: (v) => { ask('loud', v).catch(() => {}); },
      cue: (t) => ask('cue', t),
      // The page follows the recording, and the listener can move or stop the recording from the page.
      async bridged(a) {
        while (a.src && !a.ended && !last.on) {
          const t = a.currentTime, left = await ask('show', t).catch(() => null);
          if (!left) return;
          if (Math.abs(left.t - t) > .05) a.currentTime = left.t;
          if (!left.on) return a.pause();
          await new Promise((done) => setTimeout(done, 100));
        }
      },
    };
    addEventListener('message', (e) => {
      if (e.source !== frame.contentWindow || e.origin !== 'null' || e.data !== 'ao-carry-on' || e.ports.length !== 1) return;
      port = e.ports[0];
      port.onmessage = ({ data }) => {
        if (data.ready) return window.aoCarryOn(player);
        if (data.n) {
          const { yes, no } = asked.get(data.n);
          asked.delete(data.n);
          return data.no ? no(new DOMException('The frame would not', data.no)) : yes(data.said);
        }
        const turned = data.on !== last.on;
        last = data; at = performance.now();
        if (turned) window.aoCarryOn.note();
      };
    });
    return `<script>(${inside})(${JSON.stringify(location.origin)},${own || null})<\/script>`;
  };
})();
