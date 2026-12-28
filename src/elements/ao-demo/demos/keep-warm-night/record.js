// The record itself on the kitchen's painting: play, the ten songs, and who is talking right now.
import { press } from '../keep-warm/sound.js';
import { lineAt, lineHtml } from './play.js';
import data from './data.json';

const END = 1233.04;
const time = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

export const record = {
  title: 'Keep Warm',
  html: `<div class="kn-room"><img src="/music/rooms/kitchen.webp" width="1400" height="600" alt="A dark blue kitchen at night. A rice cooker steams on the counter, and an open fridge glows with a frozen saxophone inside." />
      <div class="kn-sign"><strong>Keep Warm</strong><span>Ten songs in one kitchen, 20 minutes</span><button type="button" class="kn-play">Play the record</button></div>
      <p class="kn-now" aria-hidden="true"></p><audio src="/media/music/keep-warm.mp3" preload="none" title="Keep Warm" controls inert></audio></div>
    <div class="kn-strip">${data.songs.map(([t, n], i) => `<button type="button" data-t="${t}" style="flex-grow:${Math.round((data.songs[i + 1]?.[0] ?? END) - t)}" aria-label="Play song ${i + 1}, ${n}">${i + 1}<i></i></button>`).join('')}</div>
    <p class="kn-song"><b></b> <span></span> <em></em></p>`,
  setup(deck, $) {
    const a = $('audio'), play = $('.kn-play'), now = $('.kn-now'), name = $('.kn-song b'), what = $('.kn-song span'), clock = $('.kn-song em');
    const songs = [...deck.root.querySelectorAll('.kn-strip button')];
    let was = null;
    const paint = () => {
      const t = a.currentTime, n = Math.max(0, data.songs.findLastIndex((s) => s[0] <= t + 0.05)), s = data.songs[n], end = data.songs[n + 1]?.[0] ?? END;
      songs.forEach((b, i) => { b.classList.toggle('on', i === n && t > 0); b.style.setProperty('--p', i < n ? 1 : i === n ? (t - s[0]) / (end - s[0]) : 0); });
      name.textContent = s[1] + '.';
      what.textContent = s[2];
      clock.textContent = t > 0 ? time(t) + ' of 20:33' : '';
      const x = (!a.paused && lineAt(data.said, t)) || null;
      if (x !== was) { was = x; now.innerHTML = x ? lineHtml(x) : ''; now.classList.toggle('on', !!x); }
    };
    const start = () => a.play().catch((e) => { if (e.name !== 'AbortError') deck.say('The record didn\'t load. Press it again.'); });
    play.onclick = deck.user(() => (a.paused ? start() : a.pause()));
    songs.forEach((b) => { b.onclick = deck.user(() => { a.currentTime = +b.dataset.t; paint(); start(); }); });
    let frame = 0;
    const run = () => { paint(); frame = a.paused ? 0 : requestAnimationFrame(run); };
    a.addEventListener('play', () => { press(play, true); play.textContent = 'Pause'; cancelAnimationFrame(frame); run(); });
    a.addEventListener('pause', () => { press(play, false); play.textContent = a.currentTime > 0 && !a.ended ? 'Keep playing' : 'Play the record'; paint(); });
    paint();
    return { destroy() { cancelAnimationFrame(frame); a.pause(); a.removeAttribute('src'); } };
  },
};
