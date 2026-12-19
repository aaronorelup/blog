/* An original one-bar score. All voices are synthesized here, including percussion. */
(() => {
  'use strict';
  const step = 0.125, bar = step * 16, tau = Math.PI * 2;
  const names = ['Red', 'Blue'];
  const cues = [
    'A gritty kick stutters against the beat. Listen for the whole band to drop out on beat four.',
    'A round kick lands on all four beats. Bright chords answer it on the offbeats.'
  ];
  const rows = ['Lead', 'Hats', 'Bass', 'Kick'];
  // MIDI note numbers for the melodic rows, accent weights for the drum rows.
  const scores = [
    [
      [62,0,0,65,0,0,69,0,67,0,65,64,0,0,0,0],
      [0,0,1,0,2,0,1,1,0,1,1,1,0,0,0,0],
      [0,38,38,0,0,38,0,33,0,36,0,37,0,0,0,0],
      [1,0,0,.7,1,0,0,0,1,0,.9,.6,0,0,0,0]
    ], [
      [0,0,62,0,0,0,65,0,0,0,69,0,0,0,67,64],
      [0,0,1,0,2,0,1,0,0,0,1,0,2,0,1,0],
      [0,0,38,0,0,0,41,0,0,0,33,0,0,36,0,37],
      [1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0]
    ]
  ];

  function synthesize(ctx, side) {
    const rate = ctx.sampleRate;
    const buffer = ctx.createBuffer(2, Math.round(rate * bar), rate);
    const left = buffer.getChannelData(0), right = buffer.getChannelData(1);
    const { sin, min, exp, tanh } = Math;
    const below = [57, 60, 62].map(m => 440 * 2 ** ((m - 69) / 12));
    let seed = 721;
    const noise = () => ((seed = Math.imul(seed, 16807) >>> 0) / 2147483648) - 1;
    scores[side].forEach((line, row) => line.forEach((note, index) => {
      if (!note) return;
      const hz = 440 * 2 ** ((note - 69) / 12);
      const first = Math.round(index * rate * step);
      const duration = [.31, .10, .175, .29][row];
      const end = min(Math.round(rate * (side ? bar : 12 * step)), first + Math.round(rate * duration));
      let lastNoise = 0;
      for (let n = first; n < end; n++) {
        const t = (n - first) / rate, phase = tau * hz * t;
        const envelope = min(1, t * 500, (end - n - 1) / rate * 110);
        let sample, width = 0;
        if (row === 3) {
          // A short pitch dive gives the drum its initial knock on small speakers.
          const p = tau * (51 * t + 2.9 * (1 - exp(-t * 56)));
          sample = side
            ? .57 * (sin(p) + .22 * sin(p * 2)) * exp(-12 * t)
            : .45 * tanh(4.5 * sin(p + .45 * sin(3 * p))) * exp(-8 * t);
          sample = note * (sample + .17 * noise() * exp(-190 * t));
        } else if (row === 2) {
          const bass = side ? sin(phase) + .45 * sin(phase * 2)
            : tanh(2 * (sin(phase) + .55 * sin(phase * 2.01)));
          sample = .25 * bass * exp(-7 * t);
        } else if (row === 1) {
          const x = noise();
          sample = .085 * (x - lastNoise) * exp(-45 * t);
          if (note === 2) sample += .17 * (x + .55 * sin(tau * 196 * t)) * exp(-25 * t);
          lastNoise = x;
        } else if (side) {
          // The same D–F–A figure becomes a chord stab on the blue side.
          const bell = sin(phase * 2 + 1.7 * sin(phase * 4) * exp(-29 * t));
          sample = (.16 * bell + .1 * sin(phase) + .08 * sin(tau * t * below[index % 3])) * exp(-11 * t);
          width = .046 * sin(phase * 2.014) * exp(-10 * t);
        } else {
          sample = .20 * tanh(2 * sin(phase + .9 * sin(phase * .5))) * exp(-16 * t);
          width = .034 * sin(phase * 1.018) * exp(-12 * t);
        }
        left[n] += envelope * (sample + width);
        right[n] += envelope * (sample - width);
      }
    }));
    for (const output of [left, right]) {
      for (let i = 0; i < output.length; i++) output[i] = .62 * tanh(output[i] * 1.25);
    }
    return buffer;
  }

  const style = `
    .jr-score {container-type:inline-size;max-width:1120px;color:#f6f3e8;background:#101316;margin-inline:auto;
      --r:#ff583f;--b:#93eff0;--lime:#dcff64;--line:#42474b;--mono:Consolas,'SFMono-Regular',monospace;
      --ink:#f6f3e8;--muted:#c4c8c7;text-align:left;font:400 16px/1.4 Arial,sans-serif}
    .jr-score * {box-sizing:border-box}
    .jr-score [hidden] {display:none!important}
    .jr-score .jr-frame {border:1px solid var(--line);padding:clamp(10px,3cqw,28px);--team:var(--r)}
    .jr-score .jr-frame[data-side="1"] {--team:var(--b)}
    .jr-score .jr-frame[data-side="?"] {--team:var(--ink)}
    .jr-score .jr-top,.jr-score .jr-word,.jr-score .jr-count,.jr-score .jr-tip {font:700 12px/1.25 var(--mono);text-transform:uppercase;letter-spacing:.06em}
    .jr-score .jr-top {display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;color:var(--muted)}
    .jr-score .jr-top span:first-child {color:var(--lime)}
    .jr-score .jr-copy {display:grid;grid-template-columns:1fr .9fr;gap:20px;align-items:center;margin:18px 0}
    .jr-score .jr-title {display:block;font:800 clamp(29px,5cqw,54px)/1.02 Arial,sans-serif;letter-spacing:-.055em;text-transform:none;color:var(--team)}
    .jr-score .jr-tip {color:var(--muted);margin-top:7px}
    .jr-score .jr-why {max-width:49ch;font-size:clamp(14px,1.85cqw,17px);line-height:1.38}
    .jr-score .jr-grid {display:grid;grid-template-columns:4em repeat(4,1fr);gap:clamp(4px,1cqw,10px);margin:10px 0 21px;--ht:clamp(15px,2.2cqw,24px)}
    .jr-score .jr-labels,.jr-score .jr-quarter {display:grid;grid-template-rows:19px repeat(4,var(--ht));gap:3px}
    .jr-score .jr-word {align-self:center;color:var(--muted)}
    .jr-score .jr-quarter {grid-template-columns:repeat(4,minmax(0,1fr))}
    .jr-score .jr-count {grid-column:1/-1;display:flex;align-items:center;gap:6px;color:var(--muted)}
    .jr-score .jr-count::after {content:'';height:1px;background:var(--line);flex:1}
    .jr-score .jr-cell {background:#252a2f;position:relative}
    .jr-score .jr-cell.jr-on {background:var(--team)}
    .jr-score .jr-cell.jr-head::after {content:'';position:absolute;inset:0;background:var(--lime);opacity:.43}
    .jr-score .jr-cell.jr-head.jr-on::after {opacity:1}
    .jr-score .jr-cell.jr-head.jr-first::before {content:'';position:absolute;left:50%;top:-8px;transform:translateX(-50%);height:5px;width:100%;background:var(--lime)}
    .jr-score .jr-controls,.jr-score .jr-group {display:flex;align-items:stretch;gap:7px}
    .jr-score .jr-controls {justify-content:space-between;flex-wrap:wrap}
    .jr-score button {display:inline-flex;justify-content:center;align-items:center;gap:7px;cursor:pointer;
      padding:10px clamp(7px,1.5cqw,18px);height:44px;border:1px solid #636968;border-radius:0;
      background:transparent;color:var(--ink);font:700 13px/1 var(--mono);letter-spacing:.02em;text-transform:uppercase;white-space:nowrap;box-shadow:none;margin:0;min-width:0}
    .jr-score button:focus-visible {outline:3px solid var(--lime);outline-offset:3px}
    .jr-score button:hover {border-color:var(--ink)}
    .jr-score button:disabled {opacity:.56;cursor:default}
    .jr-score .jr-power {background:var(--lime);border-color:var(--lime);color:#101316;min-width:6.7em}
    .jr-score .jr-power::before {content:'';border:6px solid transparent;border-left:9px solid currentColor;border-right:0}
    .jr-score .jr-power[data-go="true"]::before {border:0;background:currentColor;width:10px;height:10px}
    .jr-score .jr-pick {color:var(--pick)}
    .jr-score .jr-pick[aria-pressed="true"] {background:var(--pick);color:#101316;border-color:var(--pick)}
    .jr-score .jr-switch[aria-pressed="true"] {color:var(--lime);border-color:var(--lime)}
    .jr-score .jr-mode {border-color:var(--muted)}
    .jr-score .jr-mute {min-width:6em}
    .jr-score .jr-mute[aria-pressed="true"] {color:var(--lime)}
    .jr-score .jr-note {margin-top:14px;font-size:14px;color:var(--muted);line-height:1.4}
    @container (max-width:720px){
      .jr-score .jr-copy {grid-template-columns:1fr;gap:8px;margin:14px 0 10px}
      .jr-score .jr-why {max-width:unset;min-height:2.76em}
      .jr-score .jr-grid {grid-template-columns:2.65em repeat(4,1fr);margin:8px 0 16px}
      .jr-score .jr-labels,.jr-score .jr-quarter {gap:2px}
      .jr-score .jr-picks {order:-1;flex:1 0 100%}
      .jr-score .jr-group {gap:5px}
      .jr-score .jr-group button {flex:auto}
      .jr-score .jr-actions,.jr-score .jr-mode {flex:auto}
      .jr-score .jr-top,.jr-score .jr-word,.jr-score .jr-tip {font-size:11px;letter-spacing:.03em}
      .jr-score button {font-size:12px;letter-spacing:0}
      .jr-score .jr-note {font-size:13px;margin-top:10px}
    }
    @container (max-width:365px){
      .jr-score .jr-top {font-size:10px;letter-spacing:0;gap:4px}
      .jr-score .jr-why {min-height:4.14em}
      .jr-score .jr-grid {--ht:14px}
      .jr-score .jr-power,.jr-score .jr-mute {min-width:0}
    }`;

  window.initRhythm = function initRhythm(container) {
    const root = document.createElement('div');
    root.className = 'jr-score';
    root.innerHTML = `<style>${style}</style>
      <div class="jr-frame" role="group" aria-label="Jai Ball listening exercise">
        <div class="jr-top"><span>Jai Ball / Original study</span><span>120 BPM · 4/4</span></div>
        <div class="jr-copy" role="status" aria-live="polite" aria-atomic="true">
          <div><div class="jr-title"></div><div class="jr-tip"></div></div>
          <div class="jr-why"></div>
        </div>
        <div class="jr-grid" aria-hidden="true">
          <div class="jr-labels"><span></span>${rows.map(r => '<span class="jr-word">' + r + '</span>').join('')}</div>
          ${[1,2,3,4].map(i => '<div class="jr-quarter"><span class="jr-count">' + i + '</span>' +
            Array.from({length:16}, (_, n) => '<span class="jr-cell' + (n < 4 ? ' jr-first' : '') + '"></span>').join('') + '</div>').join('')}
        </div>
        <div class="jr-controls">
          <div class="jr-group jr-actions">
            <button type="button" class="jr-power">Start</button>
            <button type="button" class="jr-mute">Mute</button>
          </div>
          <div class="jr-group jr-picks" role="group" aria-label="Possession">
            <button type="button" class="jr-pick" style="--pick:var(--r)">Red</button>
            <button type="button" class="jr-pick" style="--pick:var(--b)">Blue</button>
            <button type="button" class="jr-switch">Auto</button>
          </div>
          <button type="button" class="jr-mode">▶ Ear test</button>
        </div>
        <div class="jr-note"></div>
      </div>`;
    container.replaceChildren(root);
    const get = name => root.querySelector('.jr-' + name);
    const picks = [...root.querySelectorAll('.jr-pick')];
    const cells = [...root.querySelectorAll('.jr-cell')];
    const power = get('power'), mute = get('mute'), toggle = get('switch'), test = get('mode');
    const press = (el, value) => el.setAttribute('aria-pressed', String(value));
    let context, master, buffers, nodes = [], origin = 0, frame = 0;
    let side = 0, auto = false, pending = null, nextSwap = 0, quiz = '', correct = false;
    let muted = false, running = false, disposed = false, serial = 0, lastStep = -1, error = '';

    function drawStep(tick) {
      if (tick === lastStep) return;
      lastStep = tick;
      cells.forEach((el, i) => el.classList.toggle('jr-head', (i >> 4) * 4 + i % 4 === tick));
    }
    function update() {
      const blind = quiz === 'blind';
      get('frame').dataset.side = blind ? '?' : side;
      get('title').textContent = blind ? 'Who has the ball?' : quiz ?
        (correct ? 'Yes! ' : 'It was ') + names[side] + '.' : names[side] + ' has the ball.';
      get('tip').textContent = blind ? 'Ear test / Score hidden' : quiz ? 'Ear test / Answer' :
        pending && !auto ? 'Next beat → ' + names[pending.to] : auto ? 'Auto / Pass every two bars' : 'Manual / Pass on the next beat';
      get('why').textContent = error || (blind
        ? 'One bar, no visual hints. Pick Red or Blue by ear. Replay it as often as you like.'
        : cues[side]);
      cells.forEach((cell, i) => {
        const value = scores[side][(i >> 2) % 4][(i >> 4) * 4 + i % 4];
        cell.classList.toggle('jr-on', !blind && !!value);
      });
      power.textContent = running ? 'Stop' : quiz ? 'Replay' : 'Start';
      power.dataset.go = running;
      mute.textContent = muted ? 'Unmute' : 'Mute';
      press(mute, muted);
      get('picks').setAttribute('aria-label', blind ? 'Choose your answer' : 'Possession');
      picks.forEach((el, i) => {
        el.hidden = quiz === 'result';
        if (blind) el.removeAttribute('aria-pressed');
        else press(el, i === side);
      });
      toggle.hidden = blind;
      toggle.textContent = quiz ? '▶ Another test' : 'Auto';
      if (quiz) toggle.removeAttribute('aria-pressed');
      else press(toggle, auto);
      test.textContent = quiz ? 'Exit test' : '▶ Ear test';
      test.disabled = !quiz && muted;
      toggle.disabled = quiz === 'result' && muted;
      get('note').textContent = muted ? 'Unmute to hear the music and start an ear test.' : quiz
        ? 'Timbre is the texture of a sound. A rough kick and a smooth kick can tell you who has possession even offscreen.'
        : 'Press Start, then pass with Red or Blue. Auto swaps every four seconds. Each lit square marks a note in this original score. No film audio is used.';
    }

    function silence() {
      serial++;
      running = false;
      pending = null;
      cancelAnimationFrame(frame);
      for (const node of nodes) {
        const now = context.currentTime;
        node.gain.cancelScheduledValues(now);
        node.gain.setTargetAtTime(0, now, .003);
        node.source.stop(now + .022);
      }
      nodes = [];
      drawStep(-1);
    }
    function stop() {
      silence();
      update();
    }
    function schedule(to, at) {
      const now = context.currentTime;
      for (const [i, node] of nodes.entries()) {
        node.gain.cancelScheduledValues(now);
        node.gain.setValueAtTime(i === side ? 1 : 0, now);
        if (to !== side && i === side) {
          node.gain.setValueAtTime(1, Math.max(now, at - .008));
          node.gain.linearRampToValueAtTime(0, at);
        }
        if (to !== side && i === to) node.gain.setValueAtTime(1, at);
      }
      pending = to === side ? null : {to, at};
    }
    function animate() {
      if (!running) return;
      const now = context.currentTime, elapsed = now - origin;
      if (quiz && elapsed >= bar) { stop(); return; }
      if (pending && now >= pending.at) {
        side = pending.to;
        pending = null;
        update();
      }
      if (!quiz && auto && !pending) {
        if (nextSwap <= now) nextSwap = origin + (Math.floor(elapsed / bar) + 1) * bar;
        schedule(1 - side, nextSwap);
        nextSwap += bar * 2;
      }
      drawStep(elapsed < 0 ? -1 : Math.floor(elapsed / step) % 16);
      frame = requestAnimationFrame(animate);
    }
    async function play() {
      silence();
      const ticket = serial;
      error = '';
      try {
        if (!context) {
          const Audio = window.AudioContext || window.webkitAudioContext;
          context = new Audio();
          master = context.createGain();
          master.connect(context.destination);
        }
        await context.resume();
        if (disposed || ticket !== serial) return;
        if (!buffers) buffers = [0, 1].map(index => synthesize(context, index));
        master.gain.cancelScheduledValues(context.currentTime);
        master.gain.setValueAtTime(muted ? 0 : .75, context.currentTime);
        origin = context.currentTime + .035;
        nextSwap = origin + bar * 2;
        nodes = buffers.map((buffer, i) => {
          const source = context.createBufferSource(), output = context.createGain();
          source.buffer = buffer;
          source.loop = !quiz;
          output.gain.value = i === side ? 1 : 0;
          source.connect(output);
          output.connect(master);
          source.start(origin);
          return {source, gain:output.gain};
        });
        running = true;
        update();
        animate();
      } catch {
        if (disposed || ticket !== serial) return;
        error = 'Audio could not start. Check that this page can play sound, then try Start again.';
        quiz = '';
        stop();
      }
    }
    function challenge() {
      quiz = 'blind';
      auto = false;
      side = Math.random() < .5 ? 0 : 1;
      update();
      play();
      picks[0].focus({preventScroll:true});
    }
    power.onclick = () => running ? stop() : play();
    mute.onclick = () => {
      muted = !muted;
      if (master) master.gain.setTargetAtTime(muted ? 0 : .75, context.currentTime, .006);
      update();
    };
    picks.forEach((button, index) => {
      button.onclick = () => {
        if (quiz === 'blind') {
          correct = index === side;
          quiz = 'result';
          stop();
          (muted ? mute : toggle).focus({preventScroll:true});
          return;
        }
        auto = false;
        if (running) {
          const beat = step * 4;
          const next = Math.max(0, Math.ceil((context.currentTime + .02 - origin) / beat));
          schedule(index, origin + next * beat);
        } else side = index;
        update();
      };
    });
    toggle.onclick = () => {
      if (quiz) { challenge(); return; }
      auto = !auto;
      if (running) {
        schedule(side, context.currentTime);
        nextSwap = origin + (Math.max(0, Math.floor((context.currentTime - origin) / bar)) + 2) * bar;
      }
      update();
    };
    test.onclick = () => {
      if (!quiz) challenge();
      else {
        quiz = '';
        stop();
        power.focus({preventScroll:true});
      }
    };
    const hide = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', hide);
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && running) stop();
    });
    watch.observe(root);
    const modal = document.querySelector('#pop');
    const pause = new MutationObserver(() => { if (modal?.open && running) stop(); });
    if (modal) pause.observe(modal, { attributes: true, attributeFilter: ['open'] });
    update();
    return () => {
      disposed = true;
      watch.disconnect();
      pause.disconnect();
      silence();
      document.removeEventListener('visibilitychange', hide);
      if (context && context.state !== 'closed') context.close().catch(() => {});
      root.remove();
    };
  };
})();
