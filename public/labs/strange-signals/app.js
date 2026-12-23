(()=>{if(top!==window)return;function resume(){try{if(!sessionStorage.getItem("ao:tape:v1")||document.querySelector("script[data-tape-loader]"))return;const s=document.createElement("script");s.src="/joy/tape.js";s.dataset.tapeLoader="";s.onerror=()=>s.remove();document.head.append(s)}catch{}}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",resume,{once:true});else resume();addEventListener("pageshow",resume)})();
;// The player is sandboxed without same-origin access. Use a one-way signal
// to ask the cassette to yield, and a dedicated channel to stop overlapping sound.
window.aoPlayerHandshake=(()=>{
  'use strict';
  const active=()=>document.querySelector('iframe[data-tape-player], #experiments iframe');
  let channel=null;
  function player(host){
    const ports=new MessageChannel(),port=ports.port1;
    parent.postMessage('ao-stage-attached',host,[ports.port2]);
    const players=new Set(),held=new Set();
    const notify=()=>port.postMessage('audible');
    const AC=window.AudioContext||window.webkitAudioContext;
    if(AC){
      const Wrapped=class extends AC {
        constructor(...args){
          super(...args);
          players.add(this);
          const update=()=>{
            if(this.state==='running'){held.delete(this);notify()}
            if(this.state==='closed'){players.delete(this);held.delete(this)}
          };
          this.addEventListener('statechange',update);
          update();
        }
      };
      window.AudioContext=Wrapped;
      if(window.webkitAudioContext)window.webkitAudioContext=Wrapped;
    }
    document.addEventListener('playing',e=>{
      if((e.target instanceof HTMLMediaElement)&&!e.target.muted&&e.target.volume>0)notify();
    },true);
    function stop(){
      for(const ctx of players)if(ctx.state==='running'){held.add(ctx);ctx.suspend().catch(()=>{})}
      for(const m of document.querySelectorAll('audio,video'))if(!m.muted&&!m.paused)m.pause();
    }
    function resume(e){
      if(!e.isTrusted||e.key==='Tab'||e.key==='Escape'||e.metaKey||e.ctrlKey||e.altKey)return;
      for(const ctx of held)if(ctx.state==='suspended')ctx.resume().catch(()=>{});
      held.clear();
    }
    port.onmessage=e=>{if(e.data==='hold')stop()};
    addEventListener('pointerdown',resume,true);
    addEventListener('keydown',resume,true);
    addEventListener('pagehide',stop);
  }
  addEventListener('message',e=>{
    const frame=active();
    if(!frame||e.origin!=='null'||e.source!==frame.contentWindow||e.data!=='ao-stage-attached'||e.ports.length!==1)return;
    channel?.close();
    const p=channel=e.ports[0];
    p.onmessage=event=>{
      if(frame.isConnected&&event.data==='audible')document.dispatchEvent(new Event('ao-tape-pause'));
    };
  });
  document.addEventListener('ao-tape-play',()=>channel?.postMessage('hold'));
  return ()=>'<script>('+String(player)+')('+JSON.stringify(location.origin)+')<\/script>';
})();


;
/* An original one-bar score. All voices are synthesized here, including percussion. */
(() => {
  'use strict';
  const step = 0.125, bar = step * 16, tau = Math.PI * 2;
  const names = ['Red', 'Blue'];
  const cues = [
    'A rough, buzzing bass drum stutters. Count to four and hear the whole band fall silent on four.',
    'A softer drum lands on all four beats. A bright chord answers between each thump.'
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
    .jr-score {container-type:inline-size;max-width:1120px;color:#f6f3e8;background:#262b2a;margin-inline:auto;
      --r:#f28c77;--b:#9ccbe6;--lime:#e4d29b;--line:#555f5c;--mono:Consolas,'SFMono-Regular',monospace;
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
    .jr-score .jr-cell {background:#393f3d;position:relative}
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
    .jr-score .jr-power {background:var(--lime);border-color:var(--lime);color:#262b2a;min-width:6.7em}
    .jr-score .jr-power::before {content:'';border:6px solid transparent;border-left:9px solid currentColor;border-right:0}
    .jr-score .jr-power[data-go="true"]::before {border:0;background:currentColor;width:10px;height:10px}
    .jr-score .jr-pick {color:var(--pick)}
    .jr-score .jr-pick[aria-pressed="true"] {background:var(--pick);color:#262b2a;border-color:var(--pick)}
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
      <div class="jr-frame" role="group" aria-label="Pass the ball with sound">
        <div class="jr-top"><span>Jai Ball · Two original loops</span><span>120 BPM · 4/4</span></div>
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
          <button type="button" class="jr-mode">Play by ear</button>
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
      get('tip').textContent = blind ? 'Listen with the notes hidden' : quiz ? 'What you heard' :
        pending && !auto ? 'Next beat → ' + names[pending.to] : auto ? 'Auto / Pass every two bars' : 'Manual / Pass on the next beat';
      get('why').textContent = error || (blind
        ? 'Which band did you hear? Listen as often as you like, then choose Red or Blue.'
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
      toggle.textContent = quiz ? 'Listen again' : 'Auto';
      if (quiz) toggle.removeAttribute('aria-pressed');
      else press(toggle, auto);
      test.textContent = quiz ? 'Show the notes' : 'Play by ear';
      test.disabled = !quiz && muted;
      toggle.disabled = quiz === 'result' && muted;
      get('note').textContent = muted ? 'Unmute to hear the music and start Play by ear.' : quiz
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
      document.dispatchEvent(new Event('ao-tape-pause'));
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
    document.addEventListener('ao-tape-play',stop);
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
      document.removeEventListener('ao-tape-play',stop);
      document.removeEventListener('visibilitychange', hide);
      if (context && context.state !== 'closed') context.close().catch(() => {});
      root.remove();
    };
  };
})();

;
/* Each line is an authored reading of one scene. Numbers are film research IDs and
   exact frame times. The last two fields separate a transferable decision from one staging. */
(() => {
'use strict';
const scenes=new Map(`
0|116|diegetic interface|Let an everyday disagreement acquire rules. Make the first graphic small enough to ignore, then let the rules physically crowd the speakers.|Hold the entrance in perspective under glossy fighter portraits. Curve luminous timing rings through the room and keep the exchange audible between hits.
1|50|figure–ground contrast|Give a performer two unmistakable gaps in the silhouette. Preserve them even at the brightest point in the refrain.|Set thick red spirals against a grid of pastel lamps. Give each sung syllable a distinct attack and let the lights break into blue behind the singer.
2|106|impact frame|Enter a technical argument halfway through. At the instant of contact, translate every complicated claim into one brutally clear direction of force.|Smear the buildings horizontally while the red blade stays sharp. Replace the paving with white for a single black, ink-streaked impact pose.
3|194|false agency|Offer an ordinary way to signal distress. Apply a scoring system to it so that a gesture of protest counts as participation.|Take the patient’s view under a white dental lamp. Preserve the fine spacing of the bristles and give the timing readout the same precision. Make the raised hand arrive a beat late.
4|96|figure–ground reversal|Make the thing that interrupts reading out of the same marks as the text. Let it win the reader’s attention one small movement at a time.|Match the weight of a running pencil figure to the printed characters in a workbook. Break the monochrome only where blue crosses the binding.
5|136|dream continuity|Carry one small sensory detail into a completely different place. Let the audience spot the connection before they see the new space in full.|Put a strip of pink indoor-playground light in a familiar room. Rebuild the aisle in the reflection on the floor before revealing the machinery overhead.
6|64|kinetic typography|Let the words take a performer’s place for one recurring phrase. Keep their rhythm legible after the speaker disappears.|Set a thin glassy chorus against a grainy floor. Bring nine chant signs forward in white and replace live gestures with hands drawn on paper.
7|132|restricted point of view|Start with more knowledge than the protagonist has. Take that privilege away in one cut. Let a tiny reaction tell us whose turn it is.|Remove the roof and hold diagonal walls parallel. Drop to eye height between two flowering mouths trading the same low-bass refrain. Move only the seated listener’s head, then break the picture into square blocks.
8|98|repetition with variation|Keep the physical outcome identical. Change what repeated failure does to the speaker’s politeness until the opponent starts offering advice.|Let a burst of healing green almost erase a blue captive. Leave a scrap of blue visible each time. Let a formal explanation slide into exasperated Kansai speech.
9|47|mock field report|Take a child’s private experiment seriously enough to name its smallest discovery. Reserve the most imposing caption for the least impressive specimen.|Track the wire grid, mosquito pile and striped evidence with a lecturer’s precision. Finish on a sliver of black with a magnificently technical label.
10|102|foreground occlusion|Return to the same view after regular interruptions. Change one distance during each absence so the observer becomes afraid to look away.|Hold a dirty green edge over a fixed surveillance view. Let three pale ovals gain ground between geometric electronic interludes. Make one pitch spring back into daylight.
11|6|exaggerated scale|Transfer the apparent weight of a whole performance to an accessory. Make its joints readable before it moves.|Frame tiny boots below two immense red curls. Leave clear slots either side of the skirt and expose the ball joints as the singer changes direction.
12|94|comic escalation|Make a verbal complaint measurable. Interrupt the quarrel with a solemn diagram at exactly the point where an explanation would be least useful.|Keep a tiny folding fan visible against striped book spines. Break the chant with dialogue, then let a rising graph take over the composition.
13|46|figure–ground ambiguity|Let the audience work to follow a simple path. Preserve just enough contrast to recover the moving figure each time it seems lost.|Thread a small runner through blue gaps between branches. Keep the scrolling speed steady while a synthetic voice disputes the missing save.
14|54|extended metaphor|Make a social habit into an ordinary feeding routine. Follow the practical consequences all the way to the mess it leaves behind.|Offer a rainbow-colored topic through a mesh fence. Keep the wire sharp over the chattering crowd. Give the approval symbol a glow strong enough to compete with the smoke.
15|50|chorus line|Make tiny differences in the gaps between performers carry the rhythm. Hold one gap open long enough to announce a solo.|Place a line of green snouts behind a red-haired virtual singer. Keep the intervening slivers of sky visible until a white plume takes over.
16|92|real-time narration|Keep a precise clock running through an exchange that ought to stop the action. Let the audience feel what it costs to keep listening.|Run headlong over black platforms with bright seams. Pin a conversational portrait and a little timer at the edge. Keep the pursuit going through the reply.
17|174|visual refrain|Return to the same signal at a larger scale each time. Leave open whether anybody at the far end can answer.|Repeat a winged eye above a crowd of upright marks. Spread concentric bands over the planet as the vocal hook starts to sound like a distress call.
18|30|autostereogram|Make attention itself part of the action. Reward a change in the way someone looks with a second, less innocent reading.|Build a single-image stereogram from fine repeated flecks. Control depth through small horizontal shifts in the repeat. Test that the hidden action survives a change to gray.
19|36|deadpan juxtaposition|Keep a solemn vocal delivery absolutely intact when something absurdly out of scale enters the scene.|Put a full-size jet beside a park playground. Give the tail just enough light to read. Set a low solo chant against the bass and alternate with stark silhouettes.
20|110|false choice|Offer several impeccably distinct answers that all require the same questionable act. Preserve the reassuring voice of the institution offering them.|Cut from a windscreen view to an overhead traffic reconstruction. Lock four blue answers to newsroom margins. Repeat the same dangerous verb under every option.
21|80|shape repetition|Give one small creature a pattern that survives enlargement, bending and multiplication. Let the lettering borrow its movement.|Wrap stripes around every change in the dragon’s girth. Curl red characters around its face before filling the space with matching bodies.
22|140|frame narrative|Explain a frightening event in the familiar rhythm of an online tutorial. Let a small physical encounter expose what the diagram left out.|Put two simple talking heads at the sides of a split explanation. Return to a ruined crossing and draw the gap between a huge hand and the road markings with unusual care.
23|26|specular reflection|Double the smallest moving detail in a reflective surface. The audience should be able to infer a disturbance from the reflection alone.|Hold a white shell above a pond. Repeat each thin leg in the broken surface. Spend the complexity on those ripples before changing the scene to fire.
24|68|escalating demonstration|Repeat a presenter's routine with increasingly disproportionate equipment. Keep one ordinary object in place as the measure of what has happened.|Unbox a smooth cube beside an ordinary chair. Cut to an absurdly detailed weapon, then interrupt with a bland adjustment notice and a loading message.
25|122|sound–image synchronization|Let one physical control make a change you can hear before you see its consequence. Keep the underlying musical pulse running through the maneuver.|Send a two-tone rider sideways across a road with exact perspective. Open a synth filter with the turn of a dial, snap to the opposing drivers’ eyes and finish in a plain garage.
26|315|restricted framing|Choose one imperfect seat in the audience and stay there. Let an obstruction tell us who is recording and how much the performance matters to them.|Frame a kindergarten musical from behind another spectator. Let a head catch the stage light and a painted tree hide part of the cast. Keep the imperfect view through the bow.
27|80|scale cues|Establish size with details that imply somebody has to maintain the place. Delay the wide reveal until those small objects have done their work.|Continue a record’s rotation into industrial decks beneath a monumental hand. Keep three sizes of railings readable and let a wiry bass line answer the synth lead.
28|280|elliptical storytelling|Mention an office or title as if everybody remembers last season. Give an impossible visitor the same domestic welcome as a relative.|Set hard black contours and flat cel colors against a softly photographic room. Keep one glass catching the light. Save the intricate change of silhouette for a sudden transformation.
29|150|visual analogy|Carry a continuous contour between two incompatible subjects. Let the viewer discover when a familiar structure has become anatomy.|Thread the same pale curving line through rooftops and webbing until it becomes a tube entering a nose. Preserve just enough skyline to keep the first reading alive.
30|68|bathos|Stage a formal return for a guest who cannot quite live up to the introduction. Let the audience’s participation lend dignity to a ridiculous confession.|Give parquet and crowded school shelves the warmth of a remembered place. Frame the lecturer from a pupil’s height. Bring the classroom back in monochrome before the singalong.
31|94|selective animation|Spend two poses on the run and a full phrase on the dance. Plant the heel, turn the hips against the ribs and let the wrist finish last. Return instantly to the crude run.|Keep the varnished gym and spectators dull. Draw straight orange streaks for one side and receding blue crescents for the other. Swap a distorted kick and a rounded offbeat chord pattern on each turnover without restarting the bar. Leave the first side’s fourth beat empty.
32|104|subjective camera|Measure the strangest change against a hand we have learned to trust. Keep the daily routine going even as touch becomes alarming.|Stage a pet diary entirely from the keeper’s reach. Let a pink mouth grow against the fingertips, then return to the small pool of keyboard light.
33|124|visual continuity|Make the ground a stronger source of change than the travelers. Preserve their pace as every familiar surface gives way.|Carry two running figures from a ribbon of translucent blocks onto glittering silver. Let the track fold back into open space while a narrow vertical caption holds steady.
34|228|radial montage|Make one public embarrassment spread by giving every new onlooker a place in the pattern. Keep the original face identifiable all the way around.|Start inside a narrow train aisle. Leave black margins around a single portrait, then multiply eyes and masks into a wheel that closes over the central figure.
35|68|overlapping action|Give a dignified performer an unexpectedly supple body. Lead with the pelvis, pass the turn through ribs and elbow, and let the wrist arrive late. Hold the face almost still.|Book an older soloist on a Japanese popular-song show. Put a loud robe on a rough model. Turn a lyric into towering headwear. Cycle flat triangles behind the dance, cut the whole set to white for one phrase, then bring the triangles back as a dome.
36|205|bureaucratic bathos|Make an enormous moral claim depend on one tiny physical transaction. Let a perfectly polite assistant interrupt each attempt to explain the failure.|Keep the live news banner level. Separate each microphone head as the row thickens. Hold the small card beside the plush spokesperson’s cheek, leaving clean air around the fingers.
37|176|industrial scale cues|Explain an impossible workplace through its maintenance problems. Give the smallest worker a route we can follow from end to end.|Build grating, elbows of pipe and ribbed rollers through a giant ear. Return regularly to the same smiling cartoon portrait, as plain as a company logo.
38|136|incongruity|Earn the formality of the setting with two historically plausible details. Let one emphatic piece of body language break the etiquette.|Align screens and fine tree branches with upright Japanese prose. Lift a knee outrageously high beneath a ceremonial cap and carry the same posture into a circle of light.
39|64|seasonal montage|Repeat a small public performance as the year changes. Let changes underfoot register the passage of time before the performer does.|Open on a yellow spread in a book. Set a square-headed soloist between garden lights and a grand piano, then let grass give way to winter ridges beneath the same little stage.
40|155|false ending|Teach the audience which familiar action means safety. Repeat it faithfully as the surroundings disappear. Let the ending become the next scene.|Match the swing of the larger walker’s hand and the short stride beside it across the credits. Remove the grassy strip and sky in one cut. Keep the feet moving into the next confrontation.
41|-|multiplication and reversal|Teach us one face through repetition. Give one copy a distinguishing change and let a second copy acquire it too.|Use a forest of doubles as the premise. Thin the crowd to two changed figures in an exposed place. Invent the staging and music. This premise comes from an account of the work.
42|38|dramatic irony|Have a trusted host read a dissident message twice in the ordinary course of thanking a listener. Let an audience understand what the host misses.|Open under a tiny morning clock. Switch from a stiff smiling line of children to a naive drawing with a red star. Give a sweet singalong and its printed lyrics different political meanings.
43|148|figure–ground reversal|Return to one small animal in opposite conditions of visibility. Let texture decide when it reads as a body and when it dissolves into the surface.|Measure white flecks against a plain brown back, then isolate a thin slice of bright desert between dark margins. Hold until the eye finds the outline again.
44|80|forced perspective|Give an impossible reach a ruler the audience can inspect. Preserve its divisions throughout the confrontation.|Measure the gap between two fighters with a receding grid of plain tiles. Trace the farther figure with a narrow rim of light and reserve a green arc for the change of advantage.
45|92|spiral composition|Build an extravagant production around a nearly invisible failure. Keep returning to the tiny missing mark as the group gets larger.|Start with a hand and a spotless writing surface. Turn a pop refrain into a spiral of dancers with individually readable elbows and knees. Give the exhausted writing tool monumental size.
46|670|procedural euphemism|Explain something lethal in the measured voice of staff orientation. Spend almost all the motion on the small choice that reveals the danger.|Use a white corporate slide, pale header rule and impeccably aligned small print. Lead blue arrows through the procedure. Make three large colored options the whole climax.
47|148|contact shadow|Convince us that one implausible visitor belongs on the ground. Spend more effort on the meeting point than on ornamenting the visitor.|Place the small yellow figure against the island and anchor it with a clean directional shadow. Repeat the spectators in soft rows and reserve a glint for the sea.
48|152|cosmic scale reversal|Give two rivals something cosmically important to move with the casual gestures of a tabletop argument. Let their turns establish the rhythm.|Frame the performers like a rap duet. Keep fingers distinct against curved cloud bands, then let one palm rest on a planet’s rings as if testing a record.
49|54|selective color|Create a system so uniformly ordered that a single small change looks like dissent. Give the exception enough space to be unmistakable.|Send dark repeated compartments into deep perspective. Break the procession with one red diamond and a margin of empty stone. Let a small truck reassert ordinary scale.
50|250|stride matching|Put two bodies with very different proportions on one errand. Keep their speed identical and let the work of keeping up reveal the relationship.|Hold the side view over a narrow strip of grass. Have one pair of shoes take several hurried steps for each long, lazy swing beside it.
51|70|negative space in motion|Build a whole performance around a sliver of space that must survive every crossing limb. Use the environment to make the gap easy to follow.|Set bent dark legs against snow and keep a thread of white visible as they cross. Change the scale abruptly by looking down on the entire facility.
52|610|blocking for unequal partners|Start with an awkward gap between two people. Let their eventual ease in sharing a small space do the work of a declaration of friendship.|Move from a crowded school courtyard to a strip of green under clear blue. Angle an enormous hand carefully away from the smaller walker. Let a quick ending song take over their difficult conversation.
53|172|ensemble design|Introduce a group through individual distinguishing marks. Give each member a short solo before asking the audience to recognize everyone at once.|Build an idol lineup from stripes, spikes and bristles. Preserve each combination when the tiny performers squeeze onto one leaf.
54|110|scale contrast|Put an ordinary measure of human size beside something that defeats it. Delay the reveal until the audience has a reliable sense of the place.|Follow a small costumed party down a path. Keep a recognizable door beside a towering many-armed figure. Let the path return without the safety of the group.
55|310|comic time dilation|Give a trivial unit of broadcast time room for an entire epic. Leave its measurement visible so the audience can catch the discrepancy.|Set five figures on the crest of a grainy low-relief landscape. Run through a race and a chorus of heads before allowing the corner clock to advance once.
56|196|reflected symmetry|Choose one point of contact that has to remain credible through every impossible shift in the setting.|Build a reflected blue stage around three dancers. Make the foot meet its double exactly on each planted step, even after a disorienting cut away.
58|30|visual pun|Keep the original path and rhythm of a familiar journey. Replace the traveler with something that has a different reason to flow along it.|Follow a white coil of noodles around a looping rainbow track. Preserve black slivers between the clouds as the formation closes into a dancing ring.
59|126|fixed vantage point|Ask the audience to watch for a very small change at a distance. Repeat the viewing position often enough that a few degrees become an event.|Keep the watcher across a dark road. Return to the same three angles and give a distant white mark a crisp enough edge to reveal every slight tilt.
60|196|visual reprise|Repeat a pleasurable excursion with one less innocent detail on the return. Let the same pulse make the discrepancy easier to spot.|Start with branching escalators and echo the motion in spinning cups. Take an overhead view on the second circuit so a small yellow patch on the platform becomes the point.
61|140|mock explanation|Make a ridiculous analogy look briefly persuasive with one precise piece of notation. Give the promised entertainment just enough time to arrive late.|Isolate a white fractal on black with a pinprick red annotation. Leave the lecturer’s confidence intact. Jump from the tip of the diagram to a singing host bracketed by two luminous green birds.
62|132|near miss|Use a very narrow interval as the whole measure of danger. Bring it back on each pass through a repeated structure.|Send two red lights skimming over a field of green. Preserve one thin gap beside the traveler before the next round of a synthesized vocal refrain.
63|84|anthropomorphism|Give the thing that dictates the rhythm a body just capable of trying to keep up with it.|Leave a clean strip of daylight under a portable radio on tiny legs. Pair its effort with an overhead stretch on a shopping street and swing the familiar exercise count.
64|70|corporate satire|Hold a ridiculous meeting to an impeccable procedural standard. Stop at the first gesture that appears capable of settling it.|Place a translucent pie chart across an orbital boardroom. Let a smiling flower preside. Switch to sepia over a raised gold hand and promise a continuation.
65|75|reveal through occlusion|Let a small glimpse of an improbable destination survive the transition out of an ordinary room. Use a second obstruction to make us search for the visitor.|Leave pink light in a curtain seam. Open the chorus over a playground and hide just enough of a face behind one bar for it to disappear and return.
66|106|synchronized contrast|Make several incompatible performers seem to remember the same tune. Save the overhead view until their common timing is obvious.|Open with a piano and brass. Spread identical pale dancers across an industrial platform, then reveal their spacing from above as the bass turns over.
67|110|interrupted fable|Establish the polite grammar of a moral tale. Let a commercial interruption compete with the lesson for the last word.|Keep green insect knees legible against a pale rock. Set their speech in balloons. Interrupt the group with a narrow live-action advert and an overly prominent phone number.
68|66|change of venue|Return a familiar closing tune as the main event of a wildly oversized show. Let one small figure convey the scale of the audience.|Arch enormous headphones over a pair of round eyes. Pack the crowd with matching points of yellow, offsetting their heights just enough to separate each pair.
69|90|typographic personification|Treat a familiar handwritten stroke as a performer. Give it weight before letting its shape dictate the rhythm.|Stack white hiragana strokes above a track. Shade the inside of a curve as it bends toward the floor. Bring the train back under the same contour on the dance beat.
70|255|disproportionate reward|Teach a modest task with tidy, predictable feedback. Make the reward for a perfect score escape the space that issued it.|Stack two handheld-style panels. Let five correct answers produce a tiny rocket. Cut to a palm-lined launchpad and follow the same rocket well past the point where a victory cue should stop.
71|178|circular choreography|Bring a familiar public performer into a place where that person’s job makes no sense. Give their helpers the most exact formation in the piece.|Contrast a bright red soloist with a white prison yard. Arrange the supporting birds in a turning ring, preserving every gap between beak and tail as a waveform takes over.
72|50|interruption|Interrupt an anxious journey with the slow, courteous language of a routine safeguard. Allow the threat to wait politely for the interruption to finish.|Hang a familiar save notice over the dance beat. Let a long snout almost brush a lamp. Hold the green exit sign in the distance over a rigid grid.
73|55|figure–ground reversal|Let a piece of incidental music take the entire stage. Give a normally peripheral figure enough empty space to become the lead.|Curve two banks of yellow bars under a changing sky. Preserve the tiny openings by the ankles and raised arm when the background turns white.
74|78|visual metaphor|Give a modest audience request to someone with excessive power. Show that power through the smallest gesture in the piece.|Move from a polite question and six cases to a thumb and forefinger against the stars. Keep the hole between the two fingers sharp through the lettering.
75|104|speech rhythm|Find the percussion already present in an ordinary exchange. Let a change in the rhythm of speech alter how we read a familiar gesture.|Set a roadside interview against a moving dance pulse. Cut from the tilted car to a palm resting exactly on a child’s head. Hold that quiet contact through the next accent.
76|46|genre parody|Treat a provincial rivalry with the gravity of an epic duel. Observe the dramatic rules carefully enough to make a promised sequel feel inevitable.|Bracket a small mascot with two towering bursts of smoke. Keep a strip of sky clear above the head. End on five challengers waiting on the ridge.
77|210|minimal expression|Make a tiny change of head angle carry an emotion. Keep the facial marks fixed so the audience can tell what changed.|Give a little white weather charm a red bow and enormous headphones. Repeat its black strokes across nine dancers, letting a slight tilt answer the bright bass.
78|10|emblem as character|Take a modest institutional emblem literally. Give it physical force and report the resulting destruction as a respectable achievement.|Let a flat black swallow cover a canal-side advertising sign. Preserve a strip of white between the tail points, then announce first place in extruded lettering.
79|155|visual multiplication|Repeat the familiar outline before changing the number of parts inside it. Give the audience room to count twice.|Set one seasonal guest on tatami, then arrange five bodies with fifteen snouts around a gate. Preserve the notches between noses even where their shadows meet.
80|22|found rhythm|Listen to the pauses and pitch changes of an animal call. Make its natural cadence the starting point of a dance track.|Put an improbably small DJ above monumental pale faces. Keep the long wrists in contact with the green domes as the view swings round. Answer the call with the same interval on bass.
81|120|rhythmic repetition|Turn a familiar local call into a hook. Make the number and spacing of performers answer the rhythm of the call.|Group three birds at a park visitor’s feet. Give their shadows one strict angle. Quantize the call against a kick, then let the high view expose the formation.
82|17|associative montage|Let a character reason through an encounter by making visual associations faster than an explanation could follow.|Keep the opponents in a wide shot. Match hanging tentacles to strands on a plate, then interrupt the encounter with a physical gag borrowed from an earlier household scene.
83|19|comic timing|Repeat the same threat twice. Give us just enough quiet between the two bursts to discover who has moved closer.|Hold two guests across a patch of leaves. Put a narrow orange column between them. Preserve a dark interval above the embers before filling the space with a wall of fire.
84|-|secondary motion|Make a sign of modesty arrive just after the gesture it is supposed to conceal. Let the delay become the performance.|Use the reported premise of a singing television host whose censor bars lag behind her. Invent a new gesture and its timing. The source account establishes the gag alone.
85|-|comic framing|Present one ambiguous physical action as a popular pastime. Let the title imply rules that nobody explains.|Give a throw between two figures in the sky the matter-of-fact billing of a playground trend. Treat the throw as a reported premise and devise the rest independently.
86|20|visual weight|Make an unexpectedly heavy performer keep perfect time. Let the audience track the beat through the largest moving shape when the feet disappear.|Lift a tiny boot under huge orange trousers on a turquoise field. Climb overhead until the two round legs carry the bass pulse. Replace the studio with sunlit grass.
87|23|mock product demonstration|Describe a household tool by calmly listing strengths that make it a terrible purchase. Keep one measurement in view through the disaster.|Grade a shoulder massager on power and technique. Use the dark borders of the tatami to measure the distance a heavy cabinet travels into the air.
88|16|freeze pose|Reward the most awkward pose just when balance becomes necessary. Give the audience a clear view of who is about to lose it.|Line up five matching performers on a plain lawn. Stop them on a tropical beat with arms bent at different angles. Write the sound effect across the row of shins.
89|13|instant replay|Give an everyday action the production values of a disputed sporting result. Reserve the replay for the moment the surroundings fail.|Put a tiny preparatory bend in the wastebasket’s legs. Send the shelves flying and stand a floor mat on edge before replaying the stunt.
90|39|opening montage|Cut together the opening credits of a series the audience has never seen. Give the hero one outline recognizable at any scale.|Preserve a long horizontal silhouette above the runner’s narrow neck. Carry it from a treadmill past a line of birds into a wall of black smoke with an original theme.
91|76|verbal irony|Deliver the advice in the encouraging rhythm of a pep song. Let the accompanying examples slowly expose what it costs to follow.|Give a suited figure a solemn riverside introduction. Move into karaoke verses with flat office clip art and a pair of winged banknotes escaping into black.
92|49|held close-up|Keep the frame much too close for comfort. Allow a small drift and a single blink to carry an event that happens entirely out of sight.|Fill a vertical portrait with a blue-green fringe. Open a little white space above it, hold the eyelids shut and wait until the last moment to reopen them.
93|68|drawing song|Build a character from a sequence of sung instructions. Keep one stroke so distinctive that it survives every transformation.|Curl a scalloped line over a smile on gray paper. Keep that loop when the drawing becomes flat orange. Surround the last performance with clusters of eyes.
94|88|direct address|Invite the audience into a real decision. Put the candidate answer between the presenter’s hands as if it were an object they could give away.|Stretch the arms across an empty sky. Fit heavy katakana exactly between the fingertips, then let a turquoise thank-you card take over the stars.
95|86|typographic emphasis|Turn the least consequential syllable in a sung phrase into a separate event. Make the audience wait for its return.|Open with the urgency of an after-school anime theme. Let sushi words crowd the dancers, then interrupt the lyric line with a conspicuous note on its last syllable.
96|64|comic contradiction|Have someone make a formal debut. Let the closing list of improvements quietly reveal how many times it has happened before.|Keep both elbows legible against a bare horizon. Show height and weight with absolute seriousness. Close on a plain white card itemizing the improvements to model and sound.
97|104|prosodic variation|Give every reply exactly the same four syllables. Let wrist angle, stress and hesitation carry the different meanings until a written verdict ends the exercise.|Put an applicant in a black suit against white. Repeat one snack name in red over a dance arrangement. Deliver the rejection by drawing a sentence straight across the chest.
98|126|deadpan monologue|Set up a dramatic illness and devote the most specific complaint to a minor expense. Leave the narrator alone with the audience.|Converge white speed lines on one upright speaker. Let the head list slowly to one side over a simple grid. Place the travel expense at the feet before the final complaint fills the screen.
99|52|dramatic irony|Ask the audience to keep a straight face along with the presenter. Let what they know about the institution make that task nearly impossible.|Open a children’s show in a bright meadow. Print a staring-game chant over its solemn host. Keep the blades of grass and a single vivid tongue distinct when the angle changes.
100|54|call and response|Give the audience a friendly cue to answer. Multiply the person asking until the entire performance becomes its own reply.|Have a singing presenter bow until the face disappears. Bring the same face back in several places and give three hens precise spacing against a moving field of planets.
101|42|jingle variation|Preserve the small interval that lets a local audience recognize an advert. Change the scale of everything surrounding it.|Carry the contour of a hotel jingle into a dance arrangement. Raise two fine blue wireframe crests over a real sea. Let the water become almost clear again.
102|130|inversion|Repeat one simple movement three times across a field. Invert the middle copy so a purely mechanical pattern begins to look social.|Build three upright banks of yellow stripes on black. Let their crossbars almost meet at the chorus. Keep the center stack upside down as the figures separate.
103|26|pareidolia|Invite the audience to find a face in an abstract pattern. Let tiny changes in two peaks seem to alter its expression.|Raise a thin circular visualizer above a single tree. Let two colored peaks suggest ears. Allow the white arc to disappear into the hillside again.
104|82|deformation|Let a mundane production constraint have an impossible consequence inside the fictional world. Give the scenery the most expressive movement.|Use a family television closing sequence with identical shorts and an incongruously fast drum-and-bass pulse. Bend the windows along with the roof. End on an utterly sober sponsor card.
105|84|graphic overlay|Make a single elegant moving line take an embarrassingly literal interpretation of a song title. Keep the setting immovably ordinary.|Put a fine orange spiral over a photographic bathroom. Change only the gaps between its turns until the loop appears to rebound off the porcelain.
106|46|cultural shorthand|Keep the performance sincere. Reserve the joke for a final number that changes how the audience remembers the tune.|Fit a small blue-clad portrait beneath the diagonal fretboard. Keep the fretting hand unobstructed. End the acoustic arrangement on white numerals alone against black.
107|138|single-take performance|Give one performer the work of an ensemble. Keep both sources of rhythm visible long enough to follow them independently.|Hold a fixed close view of plain guitar wood. Let the thumb sustain a bass pulse while the higher fingers carry the melody. Leave room for the wrist to turn across the sound hole.
108|42|photographic collage|Build a crowd from flat reproductions with different scales. Leave negative space at each profile so that the gathering still reads as individuals.|Keep a stone nose clear of the next face. Group monumental heads around one small raised hand. Repeat one name in successive jobs in the closing credits.
109|17|format parody|Establish a familiar broadcast through the timing of its labels alone. Let the surface under them stay unmistakably domestic.|Stage a morning horoscope over a carpet and two sticks. Allow the third-place caption to grow before revealing the sign it belongs to. Clear the writing to expose the room.
`.trim().split('\n').map(line=>{
 const [n,time,term,direction,detail]=line.split('|');
 return [+n,{i:+n,t:time==='-'?null:+time,term,direction,detail}];
}));
// Proposed adaptations, never assertions about a recorded performance.
const treatments=new Map(`
0|Make the knock at the door become the rim of each incoming beat.|Let an ordinary greeting acquire rules through increasingly formal replies.
1|Break a sung vowel into bright, staggered lamp-like attacks.|Repeat a hairpin description until a change of light alters its meaning.
2|Reduce the technical chatter to one dry consonant at impact.|Give the weapon three technical names. Give its effect one short verb.
3|Retune a dental whine to the key of the waiting-room music.|Give the patient’s objection a score before the dentist answers.
4|Record the snag of graphite on paper. Make the skip a recurring pickup.|Keep interrupting a printed sentence with the same tiny moving noun.
5|Carry a room’s hum into the next location before changing its reverb.|Move the light from one room to another halfway through a sentence.
6|Give nine voiced attacks to a chorus, then leave their rhythm to clicks alone.|Let a repeated sequence of words displace the people saying it.
7|Trade one low two-note figure between opposite voices. Interrupt only when the listener moves.|Keep the listener silent. Mark each change of speaker with a turn of the head.
8|Repeat a healing chime intact as the voice beneath it loses its manners.|Let the captive become an increasingly impatient instructor in their own defeat.
9|Put a giant orchestral cadence beneath the tiniest insect sound.|Let a child’s private guess grow a pompous scientific name.
10|Bounce a pitch against a repeating room hum. Bring the breath closer at each return.|Repeat a security log word for word except for its estimate of distance.
11|Answer a light syllable with two absurdly heavy hinge sounds.|Spend the weight of a long sentence on the hair above two tiny boots.
12|Align an argument with a fan’s snap, then let the clicks climb like data points.|Interrupt a complaint with a meticulously numbered table of misery.
13|Let a running pulse vanish under the accompaniment and emerge exactly on time.|Thread one urgent verb through increasingly dense tangles of description.
14|Turn a wire rattle into a chorus of impatient mouths.|Describe a social argument entirely through the keeper’s feeding instructions.
15|Leave a strict gap between backing voices. Let the singer slip into that gap.|Space the repeated phrases evenly, then allow one person to interrupt the row.
16|Run a timer under dialogue. Make both speakers compete with its acceleration.|Give each line of explanation a precise cost in lost seconds.
17|Repeat a distress interval in a wider register. Leave an answering gap open.|End each report with a call sign that begins to sound like a plea.
18|Pan two almost identical textures apart until a hidden rhythmic figure emerges.|Hide the quarrel in the small differences between two records of the same event.
19|Carry a low sung drone into the rising whine of an aircraft.|Give an immense intrusion the same syntactic weight as a park bench.
20|Put the same threatening bass note beneath four reassuring answer chimes.|Write four impeccably different options that end with the same verb.
21|Make a striped body audible by alternating two dry attacks around each curve.|Make the sentence wind back to its first noun as the body coils.
22|Let a chirpy explainer duet fall silent for one careful footfall.|Interrupt the explanation with a question too informed for the designated novice.
23|Answer each dry pluck with a rippled, detuned reflection.|Describe a disturbance in the reflected world before naming its source.
24|Escalate an unboxing rustle into a mechanical barrage. End with a patient loading tone.|Use the same polite product greeting after each catastrophic test.
25|Make a single filter sweep serve as acceleration, gear change and lead phrase.|Give each turn of the dial a larger consequence on the road.
26|Muffle the stage through a coat sleeve whenever a proud spectator leans forward.|Tell the pageant through what one parent can and cannot see.
27|Stretch a turntable scrape into a two-bar industrial drone with tiny footsteps on top.|Keep one verb turning through a record, a platform and a whole city.
28|Drop a dry, clipped voice into a soft room. Allow a teacup the longest decay.|Let a supernatural rank slip into an argument about domestic manners.
29|Keep one vowel continuous as a city’s air system turns into breathing.|Carry the same bend in the road straight into a passage of anatomy.
30|Turn parquet squeaks into a pickup for an unexpectedly vulnerable singalong.|Let the formal introduction expose a discrepancy the visitor politely ignores.
31|Record shoe rubber grabbing varnish. Cut one attack into a distorted kick and tune its tail into the rival chord. Switch leaders mid-bar and leave one full beat of gym air.|Change sentence rhythm on each turnover. Let the announcer account for the unexplained pause with impeccable confidence.
32|Bring a feeding sound closer until a single wet consonant fills the room.|Keep measuring the pet against its keeper’s fingers as the diary entries grow shorter.
33|Keep the stride unchanged while each new floor alters the footfall’s decay.|Let the runners keep the same verbs as the ground changes nouns.
34|Pass a brief station announcement from one ear into a rotating crowd of whispers.|Start with one witness. End with a sentence made entirely of witnesses.
35|Roll one accent from low brass to a soft reed and finish with a tiny wrist-like click after the beat. Strip the backing away while the voice sustains.|Keep the star’s introduction dignified. Let a noun in the lyric explain the extraordinary silhouette a paragraph later.
36|Add one live microphone click per interruption. Reserve a thin error beep for the moral climax.|Let a spokesperson finish every sentence for an increasingly invisible ruler.
37|Make the machinery pulse from close gear teeth to the hollow resonance of an ear canal.|Explain the body part through a maintenance worker’s ordinary shift.
38|Put one naked, springy footfall beneath measured recitation.|Keep the formal sentence intact around an outrageously high knee.
39|Repeat one piano phrase over four increasingly sparse ground textures.|Let the same performance recur through changes of season and audience size.
40|Repeat a recognizable closing tune. Remove the ground bass and carry two footsteps into the next scene.|Start the closing paragraph twice. On the second pass, remove the place where the travelers expect to land.
41|Multiply one grain of a voice until it fills the field, then isolate two opposing copies.|Let the crowd teach us the face before two individuals compete to own it.
42|Put a sweet, easily repeated melody over a quieter second voice delivering the actual order.|Slip dissent into a caller’s name. Have the host say it twice as a matter of courtesy.
43|Bring a tiny scratch in and out of noise without changing its loudness.|Make the same small detail alternately expose and conceal the animal.
44|Count the distance between combatants in floor taps. Let the final one come impossibly early.|Count tiles between two people so the reach that follows can be measured.
45|Sample a dry pen tip and let its failed scratch trigger a lavish pop response.|Begin and end the enormous production with the same blank patch of paper.
46|Repeat a housekeeping chime over the policy. Leave three isolated notes for the final choice.|Disclose the lethal clause in the footnote to a routine benefit.
47|Give a weightless-looking guest one sharply grounded footfall in a wide acoustic space.|Let a tiny patch of shadow be the first proof the visitor has arrived.
48|Trade a bass phrase between two voices as casually as hands moving pieces on a table.|Let two rivals refer to the planets as things within arm’s reach.
49|Interrupt a procession of identical dry taps with one sustained clear note.|Give one object a color in a whole paragraph of measured gray.
50|Match one broad heel sound with several quick little taps over the same distance.|Keep both friends in one sentence despite the number of steps each one takes.
51|Put a thread of bright air between alternating low attacks, even at full speed.|Follow the narrowing strip of snow between the moving legs.
52|Let two mismatched footsteps settle into one pulse before conversation turns to song.|Build a friendship out of the care one boy takes with the space beside him.
53|Give every voice a different attack that stays recognizable in the last chorus.|Introduce the performers one marking at a time and call them back as a group.
54|Measure the hall with a small latch sound and its disproportionately long echo.|Let a familiar door establish the scale of the figure standing beside it.
55|Delay the second tick of a clock until after an extravagant miniature score.|Fit an absurd number of events between two reports of the time.
56|Pair each footfall with a second, glassier attack exactly at contact.|Track the point where a dancer’s foot meets its double through every change of scenery.
58|Let a sliding note take a familiar racing contour through a wet, coiling texture.|Keep the turns of a racing account as the thing going around them becomes lunch.
59|Return to the same stretch of room tone with one tiny change of pitch each time.|Repeat a distant sighting with one small change of angle in each report.
60|Repeat the ride’s musical circuit, muting one layer where the new detail appears.|Repeat the description of the ride until a small stain changes the memory.
61|Render a tiny diagram point as a precise high tone, then let it cue an enormous revue.|Begin with the confidence of a lecturer. End by remembering a promised song.
62|Let two bright warning pulses almost collide with the vocal phrase on each pass.|Count the remaining distance in increasingly short clauses.
63|Turn a portable speaker’s rattle into swing. Keep the exercise count recognizable.|Give an exercise instructor the problem of keeping pace with the equipment.
64|Make a meeting-room click repeat at orbital intervals and stop before the answer.|Turn a tax question into a cliffhanger by interrupting the last raised hand.
65|Bring the chorus in through the narrow, muffled sound of a curtain parting.|Give the reader one slit of color to follow from the bedroom to the playground.
66|Let an orchestral tuning note become the bass rhythm everyone seems to remember.|Let several strangers complete the same gesture without knowing who taught it.
67|Interrupt a tidy conversational duet with a commercial in a completely different acoustic space.|Hand the fable’s closing moral to an advertiser who arrived halfway through.
68|Turn a farewell cadence into the opening pulse of a much larger gathering.|Make the end of one show the moment a crowd expects its evening to begin.
69|Give each bend of a written stroke a matching pitch curve over a steady kick.|Let the shape of a word suggest the next action before its meaning does.
70|Let the score chime become a rising motor long after the result should be over.|Keep counting the consequences after the test has already been marked.
71|Set a lullaby interval over a prison-yard beat and send the answer around the stereo field.|Let a singing host keep her professional commitments in a prison yard.
72|Under a low dance pulse insert the slow confirmation sound of a routine save.|Interrupt a nightmare with a message that politely asks to preserve it.
73|Move a short farewell hook into the foreground and build an entire form around it.|Give the customary last line enough room to become a scene of its own.
74|Collapse the loudest section into the tiny sound of two fingertips meeting.|Give the person answering a trivial request an immense power expressed through two fingers.
75|Build the rhythm from pauses in an ordinary interview. Keep the turn at the end of a question.|Let the melody of the exchange carry more information than the nouns.
76|Open each entrance with two monumental blasts. Leave five quiet answering taps in the distance.|Introduce a local mascot with the solemnity of an undefeated fighter.
77|Change the color of one held tone by a few degrees while the beat continues.|Make one head tilt bear a feeling the face cannot show.
78|Make a short wingbeat grow into a civic disaster and end on a cheerful awards chime.|Report a catastrophe as supporting evidence in a university ranking.
79|Build a chorus of fifteen voices from five repeated attacks, keeping each group distinct.|Describe five arrivals first. Count the faces only when everyone is seated.
80|Preserve the ape call’s actual interval and breath. Let the bass answer from underneath it.|Give the smallest conductor complete authority over the largest bodies.
81|Sample a birdcall’s hesitation as carefully as its pitch. Repeat it against a strictly regular kick.|Let a witness count the birds twice, once from the ground and once from above.
82|Match one slippery pitch bend across a battle, a kitchen and a household accident.|Make each association dictate the next cut, even when the subject abruptly changes.
83|Separate two fire bursts with a silence just long enough for a cautious step.|Let the reader notice a guest has moved before the second flare.
84|Let one short accent keep arriving too late to hide another.|Make a correction arrive one sentence after the thing it is meant to conceal.
85|Offer the same impact as a threat and as a sporting cue, changing only the sound that follows.|Describe an unknown game as if reporting a familiar local custom.
86|Give small foot taps a huge low-frequency answer and let that answer carry the rhythm alone.|Let a familiar presenter’s costume perform much of the dance.
87|Make a cheap motor’s rattle turn into a bass hit that shakes the room.|Let the performance chart establish exactly why the purchase was a mistake.
88|Cut every player’s sound at once. Keep the smallest accidental shuffle audible.|Write the moment of stillness as a list of bodies on the verge of falling.
89|Play the sound of the accident a second time at half speed. Keep one absurdly small detail crisp.|Narrate a domestic mishap twice with the earnestness of a sports replay.
90|Carry a running cadence from an intimate treadmill sound into a full opening theme.|Make the reader imagine a whole season from the hero’s changing running partners.
91|Give a little flutter of paper the last note in an encouraging chorus.|Let every cheerful example quietly worsen the advice.
92|Hold an ordinary room tone long enough for a single breath to become the event.|Make the reader infer the entire action from the headroom and the eyelids.
93|Give one curled line a vocal contour that survives every new arrangement.|Let the instructions draw something their speaker does not seem to recognize.
94|Leave a real answering space after the presenter proposes a name.|Address an audience as if the name above the story still depends on their reply.
95|Isolate the least important syllable in the hook and give it a bar of its own.|Promote the last syllable of an ordinary noun into a sporting event.
96|Repeat an introductory jingle with one conspicuous improvement to the voice each time.|Let the list of upgrades contradict the speaker’s claim to be a newcomer.
97|Sample four syllables across conflicting emotions. Keep the vowels intact as the accents move.|Give every interview answer the same word and show the change through the applicant’s wrist.
98|Drop the rising drama of a speech into a flatly itemized fare.|Give an illness one line and the price of the ride home a paragraph.
99|Put a children’s staring-game chant over the tense quiet of a broadcast about to go off air.|Give the institution’s finest representative the impossible task of keeping a straight face.
100|Let the soloist’s own recorded calls multiply until she is answering herself.|Give each reply to another copy of the presenter.
101|Leave one interval of the local jingle unmistakable as it emerges from the sea noise.|Make the memory of an advertisement arrive before the destination it describes.
102|Invert the middle voice between two identical rising figures.|Give the middle of three parallel sentences the opposite direction.
103|Keep two peaks in a thin tone close enough together to suggest a change of expression.|Let the witness find two ears in the abstract pattern and become unable to unsee them.
104|Give a familiar domestic cadence an overactive breakbeat. Bend the pitch of the whole room.|Trace a lost sponsorship through tiny economies until even the house feels it.
105|Make the tail of one pluck rebound from hard tile and develop into a rolling pulse.|Let a beautifully precise description end in an uncomfortably ordinary location.
106|Keep the guitar sincere. Make enough space at the end for a listener to supply the joke.|Save the one number that explains the entire performance for the closing line.
107|Keep the thumb on a steady bass figure as the upper fingers carry an independent melody.|Follow two independent lines of action all the way back to one pair of hands.
108|Separate the repeated voices with silence so every profile can be picked out.|Give the same name a progressively longer list of jobs.
109|Write the rhythm of a morning announcement with the tiniest sounds available in the room.|Let the rank arrive before its recipient. Save the condition of the carpet for last.
`.trim().split('\n').map(line=>{
 const [id,music,writing]=line.split('|');
 return [+id,{music,writing}];
}));
const media={
 open:['Any project',''],
 film:['Short film','Make an original short film. Plan the hold before the turn and the first image after it. Let one deliberate cut change what the audience thinks just happened.'],
 art:['Illustration','Make a single original illustration. Choose the one pose that tells us what just happened. Suggest motion through weight, overlap and empty space.'],
 music:['Music','Write an original piece of music. Translate the physical cues into sounds. Build the hook from an object’s attack and decay. Keep one interval recognizable across changes of rhythm and texture.'],
 print:['Graphic design','Create an original print layout. Turn timing into reading order. Show what someone notices from across the room and what they discover with their nose to the page.'],
 writing:['Writing','Write an original scene. Let narrator, syntax and paragraph breaks do the work of camera, rhythm and cuts. Leave the reader one detail to catch without explanation.'],
 game:['Game','Make a playable original game. Let the player discover the rule by acting. Keep input and contact precise. Make the world react differently to two real choices, with consequences audible as well as visible.'],
 other:['Something else','Translate these effects into decisions native to the project. Give one concrete example of how someone encountering it would notice the change.']
};
// These terms also allow the five-phrase trial to be assembled verbatim.
const starters=[
 ['Deadpan Japanese absurdism','Report the absurdity in a routine public-service voice. Keep the pace unchanged when the meaning becomes impossible.'],
 ['mundane location with mismatched CG assets','Give the ordinary room scuffs and a believable light source. Give one visitor conspicuously different materials, then anchor both with the same contact shadow.'],
 ['uncanny 3D puppetry with a stiff mask face on a human-proportioned body','Keep the eyes still and the mouth almost fixed. Put the acting in shoulders, neck and fingers. Let one joint finish the gesture late.'],
 ['escalation by repetition','Repeat one ordinary unit in increasingly unmanageable quantities. Preserve the exact spacing long after the room has run out of space.'],
 ['abrupt anticlimax','End the largest gesture with a disproportionately small practical consequence. Leave one ordinary sound running.']
];
const escape=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text=x=>typeof x==='string'?x.trim():'';
const entries=x=>Array.isArray(x)?x:[];
const clean=x=>text(x).normalize('NFKC').toLocaleLowerCase();
const clock=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
const storageKey='strange-signals:phrases:5';
let memory;
window.installPrompts=function(host,{films,frame,play,copy,film}){
 const e=escape, by=new Map(films.map(f=>[f.i,f]));
 const num=f=>String(films.length-films.indexOf(f)).padStart(3,'0');
 let saved=memory;
 if(!saved)try{saved=JSON.parse(localStorage.getItem(storageKey))}catch{}
 let current=by.has(saved?.current)?saved.current:31;
 let medium=Object.hasOwn(media,saved?.medium)?saved.medium:'open';
 let subject=text(saved?.subject).slice(0,180),specific=saved?.specific!==false;
 const drafts=new Map(),words=new Map();
 const register=w=>{
  const key=clean(w.term);
  if(key && text(w.direction) && !words.has(key))words.set(key,{...w,key});
 };
 for(const w of entries(window.vocabulary))if(w)register(w);
 for(const [term,direction] of starters)register({term,direction});
 for(const f of films){
  const s=scenes.get(f.i);
  if(s)register({...s,examples:[{i:f.i,t:s.t}]});
 }
 function draft(){
  if(!drafts.has(current)){
   const v=saved?.drafts?.[current];
   drafts.set(current,{focus:v?.focus!==false,more:[...new Set(entries(v?.more).filter(k=>words.has(k)))]});
  }
  return drafts.get(current)
 }
 function save(){
  memory={current,medium,subject,specific,drafts:{...(saved?.drafts||{}),...Object.fromEntries(drafts)}};
  try{localStorage.setItem(storageKey,JSON.stringify(memory))}catch{}
 }
 const activeWords=()=>{
  const s=scenes.get(current), d=draft();
  return [...(d.focus?[{...s,key:'focus'}]:[]),...d.more.filter(key=>!d.focus||key!==clean(s.term)).map(k=>words.get(k))];
 };
 const output=()=>{
  const f=by.get(current),s=scenes.get(current), selected=activeWords();
  const specificTerms=specific?[text(f.visual?.aesthetic),...entries(f.visual?.devices).map(x=>text(x.term)),text(f.music?.sound)].filter(x=>x&&!/unverified|unknown|age-restricted/i.test(x)):[];
  const terms=[...selected.map(x=>x.term),...specificTerms];
  const phrase=[...new Map(terms.map(t=>[clean(t).replace(/[‐‑‒–—]/g,'-'),t])).values()].join(', ');
  const notes=selected.map(x=>x.direction);
  if(specific){
   const device=entries(f.visual?.devices).find(d=>d.t===s.t);
   const treatment=treatments.get(current)?.[medium];
   if(treatment){
    notes.push('Source image for the adaptation\n'+s.detail);
    notes.push((medium==='music'?'Sound to build':'On the page')+'\n'+treatment);
   }else if(['art','print'].includes(medium)){
    notes.push('Sequence to condense into one image\n'+s.detail);
    if(text(device?.observation)){
      notes.push('Composition reference\n'+device.observation);
    }
   }else{
    notes.push(s.detail);
   }
  }
  const body=notes.length?[subject.trim(),media[medium][1],...notes].filter(Boolean).join('\n\n'):'';
  const wording=phrase?phrase.replace(/[.!?]+$/,'')+'.':'';
  return {phrase:wording,body,both:[wording,body].filter(Boolean).join('\n\n')};
 };
 const $=q=>host.querySelector(q);
 host.classList.add('pr');
 host.innerHTML=`
 <header class="pr-head">
   <h1>Write a prompt</h1>
   <p>Take one idea from a film. Keep its exact staging or give it a different life in your own work.</p>
 </header>
 <div class="pr-spread">
  <div class="pr-source">
    <div class="pr-kicker">The reference</div>
    <details class="pr-chooser" id="pr-chooser">
     <summary aria-label="Choose a film"><span id="pr-film-title"></span><span class="pr-change">Change film ↓</span></summary>
     <div class="pr-drawer">
      <input type="search" id="pr-find" autocomplete="off" aria-label="Search films" placeholder="Find a title, number or subject">
      <div class="pr-results" id="pr-list"></div>
     </div>
    </details>
    <div id="pr-example"></div>
    <p class="pr-story" id="pr-story"></p>
    <a class="pr-read" id="pr-read"></a>
  </div>
  <div class="pr-copy">
   <div class="pr-project">
    <label for="pr-medium" class="pr-kicker">Your project</label>
    <select id="pr-medium">${Object.entries(media).map(([k,v])=>`<option value="${k}">${e(v[0])}</option>`).join('')}</select>
   </div>
   <input type="text" id="pr-subject" maxlength="180" aria-label="Describe your own project, optional" placeholder="Your subject, e.g. a closing shift at the post office">
   <div class="pr-picks">
    <div class="pr-kicker">Ideas to carry over</div>
    <div id="pr-selected"></div>
    <details id="pr-more">
     <summary>Add an idea</summary>
     <div class="pr-drawer">
      <input type="search" id="pr-query" autocomplete="off" aria-label="Search ideas" placeholder="Try a technique, feeling or sound">
      <div class="pr-results" id="pr-dictionary"></div>
     </div>
    </details>
   </div>
   <div class="pr-out">
    <div class="pr-scope" role="group" aria-label="What to copy">
      <button type="button" data-pr-scope="general">Ideas only</button>
      <button type="button" data-pr-scope="specific">With film details</button>
    </div>
    <div class="pr-line"><h3>Phrases</h3><button type="button" data-pr-copy="phrase">Copy phrases</button></div>
    <p id="pr-phrase"></p>
    <div class="pr-line"><h3>Directions</h3><button type="button" data-pr-copy="body">Copy directions</button></div>
    <div id="pr-body"></div>
    <button type="button" data-pr-copy="both" class="pr-both">Copy phrases and directions</button>
   </div>
  </div>
 </div>
 <aside class="pr-test">
    <div><span class="pr-kicker">A test of the wording</span><h2>What did the prompt leave open?</h2></div>
    <div><blockquote>“Uncanny 3D puppetry with a stiff mask face on a human-proportioned body”</blockquote>
    <p>One team put an actual mask on the man’s face. For a person who barely reacts, try “Allow one blink and a small swallow. Keep the mouth slack and the brows still. Put the rest of the performance in the shoulders.”</p>
    <a href="#experiments">See the results →</a></div>
 </aside>`;
 $('#pr-medium').value=medium;
 $('#pr-subject').value=subject;
 function updateOutput(){
  const data=output();
  host.querySelectorAll('[data-pr-scope]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.prScope==='specific')===specific)));
  $('#pr-phrase').textContent=data.phrase||'Choose an idea above.';
  $('#pr-body').textContent=data.body||'Add a phrase or include the scene details to see its direction.';
  host.querySelectorAll('[data-pr-copy]').forEach(b=>b.disabled=!data[b.dataset.prCopy]);
  save();
 }
 function updateWords(){
  const s=scenes.get(current),d=draft(),wordsHere=activeWords();
  $('#pr-selected').innerHTML=wordsHere.map(w=>`<div class="pr-word"><span>${e(w.term)}</span><button type="button" data-pr-remove="${e(w.key)}" aria-label="Remove ${e(w.term)}">×</button></div>`).join('')+
    (!d.focus?`<button type="button" class="pr-back" data-pr-add="focus">+ ${e(s.term)}</button>`:'');
  if($('#pr-more').open)listWords();
  updateOutput()
 }
 function listWords(){
  const q=clean($('#pr-query').value),chosen=new Set(activeWords().map(x=>clean(x.term)));
  const rank=w=>entries(w.examples).some(ex=>ex.i===current)?0:w.id?1:2;
  const options=Array.from(words.values()).filter(w=>!chosen.has(w.key)&&(!q||clean([w.term,w.means,w.direction,w.pitfall].join(' ')).includes(q))).sort((a,b)=>rank(a)-rank(b));
  $('#pr-dictionary').innerHTML=options.map(w=>`<div class="pr-suggestion"><button type="button" data-pr-add="${e(w.key)}"><b>+ ${e(w.term)}</b><span>${e(w.means||w.direction)}</span></button>${w.id?`<a href="#art/word-${encodeURIComponent(w.id)}" aria-label="Read about ${e(w.term)}">Read ↗</a>`:''}</div>`).join('')||'<p>No more matching ideas.</p>';
  window.refreshPromptIdeas?.();
 }
 function listFilms(){
  const q=clean($('#pr-find').value);
  $('#pr-list').innerHTML=films.filter(f=>clean([f.title,f.jp,num(f),f.hook,...entries(f.tags)].join(' ')).includes(q)).map(f=>`<button type="button" data-pr-film="${f.i}" aria-current="${f.i===current}"><span>${num(f)}</span>${e(f.title)}</button>`).join('')||'<p>No matching films.</p>';
 }
 function show(i){
  const f=by.get(i),s=scenes.get(i);if(!f||!s)return;
  current=i;
  $('#pr-chooser').open=false;
  $('#pr-more').open=false;
  $('#pr-film-title').textContent=f.title;
  const url=s.t==null?'':frame(i,s.t),caption=entries(f.shots).find(x=>x[0]===s.t)?.[1];
  $('#pr-example').innerHTML=url?`<figure><button type="button" class="pr-image" data-pr-play aria-label="Play ${e(f.title)} at ${clock(s.t)}"><img width="480" height="270" src="${e(url)}" alt="${e(caption||f.title)}"><span>▶ ${clock(s.t)}</span></button><figcaption>${e(caption||f.visual?.format)}</figcaption></figure>`:'<p class="pr-gap">This age-restricted film has no verified frame here. The prompt develops a reported premise.</p>';
  $('#pr-story').textContent=f.hook||'';
  $('#pr-read').textContent='Read film No. '+num(f)+' →';
  $('#pr-read').setAttribute('href',film(i));
  $('#pr-read').dataset.return='#prompts-'+i;
  updateWords();
 }
 for(const [box,input,draw] of [['#pr-chooser','#pr-find',listFilms],['#pr-more','#pr-query',listWords]]){
   const panel=$(box),field=$(input);
   panel.ontoggle=()=>{if(panel.open){draw();field.focus({preventScroll:true})}else field.value=''};
   field.oninput=draw;
   panel.onkeydown=ev=>{
    if(ev.key==='Escape'){ev.preventDefault();panel.open=false;panel.querySelector('summary').focus()}
    if(ev.target===field && ['ArrowDown','Enter'].includes(ev.key)){
      ev.preventDefault();const first=panel.querySelector('.pr-results button');
      if(ev.key==='Enter')first?.click();else first?.focus();
    }
   }
 }
 $('#pr-medium').onchange=ev=>{medium=ev.target.value;updateOutput()};
 $('#pr-subject').oninput=ev=>{subject=ev.target.value;updateOutput()};
 host.onclick=async ev=>{
  const b=ev.target.closest('button');if(!b||!host.contains(b))return;
  const k=b.dataset;
  if(k.prFilm!=null){
   show(+k.prFilm);$('#pr-chooser summary').focus({preventScroll:true});
   try{history.replaceState(history.state,'','#prompts-'+current)}catch{}
  }else if(k.prAdd!=null){
   const d=draft();
   if(k.prAdd==='focus')d.focus=true;
   else if(words.has(k.prAdd)&&!d.more.includes(k.prAdd))d.more.push(k.prAdd);
   $('#pr-more').open=false;updateWords();$('#pr-more summary').focus({preventScroll:true});
  }else if(k.prRemove!=null){
   const d=draft();if(k.prRemove==='focus')d.focus=false;
   else d.more=d.more.filter(key=>key!==k.prRemove);
   updateWords();$('#pr-more summary').focus({preventScroll:true});
  }else if(k.prScope!=null){
   specific=k.prScope==='specific';updateOutput();
  }else if(k.prCopy!=null){
   const payload=output()[k.prCopy];if(payload)await copy(payload);
  }else if('prPlay' in k){
    const t=scenes.get(current).t;
    if(t!=null)play(current,t,Math.min(15,by.get(current).duration-t));
  }
 };
 window.addPromptIdea=term=>{const d=draft(),key=clean(term);if(!words.has(key))return false;if(!d.more.includes(key))d.more.push(key);updateWords();return true};
 window.promptFilm=i=>show(Number(i));
 const linked=location.hash.match(/^#prompts-(\d+)$/);
 show(linked&&by.has(+linked[1])?+linked[1]:current);
};
})();


;
;(()=>{
'use strict'
const lessons=[],groups=[]
function group(name){groups.push({name,start:lessons.length})}
function add(term,q,a,left,right,note,id,t,source,draw,focus=.5,duration=4){
 lessons.push({term,q,a,left,right,note,id,t,source,draw,focus,n:Math.round(duration*24),group:groups.length-1})
}

group('Shape and space')
{
const scenery=[]
let shadowLayer
const tau=Math.PI*2, {sin,cos}=Math, clip=x=>Math.min(1,Math.max(0,x)),ease=x=>clip(x)**2*(3-2*clip(x))
function paint(c,p,b,mode){
 const u=tau*p,w=sin(u),rise=(1-cos(u))*.5
 function rect(col,...v){c.fillStyle=col;c.fillRect(...v)}
 function path(col,d,l=0){const a=new Path2D(d);if(l){c.lineWidth=l;c.strokeStyle=col;c.stroke(a)}else{c.fillStyle=col;c.fill(a)}}
 function oval(col,x,y,r,s=r,a=0){c.beginPath();c.ellipse(x,y,r,s,a,0,tau);c.fillStyle=col;c.fill()}
 function grad(x,y,X,Y,...cs){let g=c.createLinearGradient(x,y,X,Y);cs.forEach((k,i)=>g.addColorStop(i/(cs.length-1),k));return g}
 function type(t,x,y,size,col){c.fillStyle=col;c.font='bold '+size+'px "Yu Gothic",sans-serif';c.fillText(t,x,y)}
 function building(x,y,k,i,detail){
 c.save();c.translate(x,y);c.scale(k,k)
 rect(i%2?'#b3aa96':'#aaa897',0,0,211,500)
 rect('#756f60',-3,-4,217,5);rect('#807f71',13,-20,47,19)
 for(let j=0;j<6;j++){
 let h=10+j*58
 for(let a=0;a<5;a++){
 let l=a*40+6
 rect('#797a6c',l,h,34,37);rect((a+j+i)%4?'#545c57':'#d0c2a4',l+2,h+1,29,33)
 rect('#99978b',l+14,h,2,32);rect('#d5cbb3',l,h+2,2,29)
 if(detail && (a+j)%3===0){rect('#c8c5b2',l+24,h+13,16,14);oval('#828577',l+31,h+20,5)}
 }
 rect('#7e786b',0,h+41,211,10);rect('#cdc6b2',-2,h+30,214,12)
 rect('#4e514a',0,h+22,211,2)
 for(let a=0;a<12;a++)rect('#69695d',a*18,h+22,1.5,9)
 }
 rect('#615b5066',183,0,28,500);rect('#ded5ba',196,0,3,500)
 c.restore()
 }
 function town(){
 rect(grad(0,0,0,300,'#8caaa9','#eee1bd','#c8b790'),0,0,480,320)
 for(let layer=0;layer<2;layer++){
 let k=layer?.87:.42,d=k*240
 if(!scenery[layer]){
 const plate=document.createElement('canvas'),dest=c
 plate.width=1680;plate.height=580
 c=plate.getContext('2d');c.scale(1.8,1.8)
 for(let i=0;i<11;i++)building(i*d,layer?146+21*(i%2):91+27*(i%2),k,i,layer)
 for(let i=0;i<1200;i++)rect('#493f2c20',(i*37.13)%920,145+(i*73.191)%175,.7,1+i%8)
 scenery[layer]=plate;c=dest
 }
 c.drawImage(scenery[layer],-2*d*p,0,1680/1.8,580/1.8)
 rect(layer?'#f5e7c346':'#efe8cc97',0,0,480,320)
 }
 for(let i=0;i<4;i++)path('#514f46aa','M-20 '+(68+i*7)+' q230 '+(36+i*3)+' 530 -2',1.4)
 for(let x=450-500*p;x<510;x+=500){
 rect(grad(x,0,x+17,0,'#747165','#aea899','#55574f'),x,-10,17,400)
 rect('#55534b',x-22,41,65,7);rect('#504d40',x-2,118,20,7);rect('#ddd1b0',x+1,152,14,45)
 }
 }
 function carriage(){
 rect('#453f34',0,0,480,320)
 rect(grad(0,0,0,320,'#b4ac91','#e5daba','#857b65'),0,0,480,307)
 for(let x of [38]){
 c.save();c.beginPath();c.roundRect(x,17,420,264,19);c.strokeStyle='#787465';c.lineWidth=22;c.stroke();c.strokeStyle='#302e29';c.lineWidth=13;c.stroke();c.clip();town()
 path('#fff7dc33','M20 34L440 1V8L20 52Z M340 0L120 300H174L400 0Z')
 rect('#fffad629',0,0,480,300)
 c.restore()
 }
 rect('#362f27',0,297,480,6);rect('#ccbea3',0,304,480,4)
 for(let i=0;i<200;i++)rect('#2e271b38',i*77.63%480,288+i*13.67%12,1+i%5,.7)
 }
 const hair='#292823', edge='#352923',skin=grad(114,90,280,171,'#815440','#c58d6d','#f1c29a'),cloth=grad(66,242,258,264,'#282e2b','#47574f','#728379')
 const nod=.06+.13*sin(u-.7), bob=3*sin(u*2)
 function woman(bun,detail,arm){
 c.save();c.translate(0,bob)
 path(cloth,'M36 359Q59 279 72 258Q78 236 138 213L184 197Q213 216 227 245L261 303L268 360Z')
 path('#222a27aa','M61 321L81 260L87 283L110 260L99 307L114 292L110 329Z M205 243L250 315L230 301Z')
 path('#d1b690','M184 217L201 211Q228 236 231 271L245 346H228Z')
 path(skin,'M142 153Q156 192 138 211L222 257Q195 210 211 176Z')
 path('#69422f99','M137 164L210 180L204 212L200 224L153 203Z')
 path('#bec3ab','M124 193Q171 220 203 217L221 254L207 280L115 219Z')
 path('#4c5a51','M121 197L201 254L212 323L161 278L158 259L131 257L100 222Z')
 path('#b0b59a','M106 221L134 254L164 258L161 278L204 315',1)
 for(let j=0;j<6;j++)path('#d4dec21f','M'+(90+6*j)+' 248 q28 14 11 86',1.6)
 c.save();c.translate(172,168);c.rotate(nod);c.translate(-172,-168)
 if(bun){
 oval(hair,99,86,37,32,-.6);oval('#3b352d',94,82,27,23,-.4)
 for(let i=0;i<10;i++)path(i%2?'#665245':'#171915','M'+(63+i)+' 92 Q76 '+(36+i*4)+' 121 76 Q100 89 89 114',1.5)
 path('#a37f55','M113 67L128 103L121 109L109 74Z')
 }
 path(skin,'M137 128Q139 51 215 55Q251 56 253 103L251 119L266 141Q268 145 254 148L255 155L251 158L254 163L249 169Q256 188 241 190L207 186Q184 179 165 151Z')
 path('#ffe0b6','M248 93L253 104L250 118L265 140L257 138L245 119Z')
 path('#98583e','M240 144Q242 140 250 145L254 147L245 147Z M237 158L254 154L250 159L254 163L245 164Z')
 path('#512e25','M238 158L252 158',1)
 path('#90573777','M204 130Q222 126 233 141Q209 144 206 163L183 145Z')
 path(edge,'M210 107Q223 99 243 107L241 110L221 107Z')
 let eye=1-ease((.032-Math.abs(p-.36))*60)
 oval('#ecdac2',233,119,7,3.4*eye+.1);oval('#392c20',236,118,3,4*eye+.1)
 path(edge,'M219 118Q230 '+(119-eye*7)+' 243 118L234 117Z')
 path('#955c42','M221 123Q231 126 238 123',.9)
 path(hair,'M141 184Q135 175 126 170Q84 122 109 73C130 24 207 16 242 57Q257 72 253 96Q238 88 220 67Q218 91 196 103L186 138L171 135L163 157Z')
 path('#413b32','M109 98Q114 32 203 40Q177 44 143 92L163 59L115 113Z')
 for(let i=0;i<14;i++)path(i%3?'#15181580':'#927a604d','M'+(201+i*2)+' '+(38+i)+' Q'+(149+i*4)+' '+(33+i*5)+' '+(107+i*4)+' '+(113+i*4),1.5)
 path(hair,'M216 59 Q232 99 262 102Q231 88 228 61 M200 92Q176 124 195 159Q182 127 206 99 M118 145Q130 184 152 190L139 171Z')
 if(detail){path('#b58e63','M119 105L166 80L171 88L124 114Z');for(let i=0;i<6;i++)oval('#e6cc94',126+i*7,107-i*3.7,2.8)}
 oval('#b67958',171,135,12,17,-.35);path('#693f2f','M165 138Q158 117 174 129L172 142L177 140',2)
 oval('#e5c68a',176,151,3.5);path('#b08958','M176 152l'+(-4*sin(u-.2))+' 12',1.6);oval('#e0c28b',176-4*sin(u-.2),164,3,5)
 c.restore()
 if(arm){
 let fx=354-(b?68:0)-3*w,fy=259-98*rise
 let dx=fx-134,dy=fy-270,d=Math.hypot(dx,dy),h=Math.sqrt(Math.max(0,135**2-d*d/4)),ex=(fx+134)/2-dy/d*h,ey=(fy+270)/2+dx/d*h
 c.lineCap='round'
 path('#b07e60','M'+ex+' '+ey+'L'+fx+' '+fy,31)
 path("#ddab87",'M'+(ex+5)+' '+ey+'L'+(fx+4)+' '+fy,23)
 c.save();c.translate(fx,fy);c.rotate(-.05+.1*w)
 path(grad(-28,-38,14,4,"#da9b74","#f2c19d"),'M-14 8L-20 -25L-30 -42Q-28 -49 -21 -42L-13 -34L-14 -54L12 -49L14 -26L11 9Z')
 for(let i=0;i<4;i++){let x=i*7-11;path('#ae7256','M'+x+' -43l-3 '+(-26+i*3),8);path('#e6ae88','M'+x+' -40l-3 '+(-28+i*3),5.8)}
 path('#945b4270','M-10 -13Q-6 -29 8 -34M-14 -33Q-3 -30 -5 -18M-11 -3L8 -5',1.25)
 for(let i=0;i<4;i++)path('#995a4299','M'+(i*7-14)+' '+(-59+i*3)+'l4 0',1)
 c.restore()
 path(cloth,'M132 271L'+ex+' '+ey,66)
 path('#313b35aa','M127 288L'+(ex-14)+' '+(ey+18),21)
 path('#82917c80','M144 247L'+(ex-6)+' '+(ey-22),3)
 path('#27362e88','M'+(ex-40)+' '+(ey-18)+' l23 31 -31 -14 15 23 -8 -14 -21 -22Z')
 path('#9eab9570','M'+(ex-45)+' '+(ey-18)+' l31 26',1.6)
 path(grad(ex-24,ey,ex+22,ey,'#636f60','#9da28b','#78826e'),'M'+ex+' '+ey+'L'+(ex+(fx-ex)*.27)+' '+(ey+(fy-ey)*.27),47)
 c.save();c.translate(ex,ey);c.rotate(Math.atan2(fy-ey,fx-ex))
 rect('#3b4a40',26,-23,23,46)
 rect('#718271',28,-22,18,43)
 rect('#87917c',32,-22,11,42)
 path('#29382f','M30 20V-21M44 20V-21',.9)
 oval('#453d2e',37,11,4);oval('#ab987a',37,10,3)
 c.restore()
 }
 c.restore()
 }
 if(mode===2){
 rect('#a29984',0,0,480,320)
 for(let j=-1;j<3;j++){
 c.save();c.translate(-16,j*156+8*w)
 for(let i=0;i<4;i++){
 let x=132*i
 rect(grad(x,0,x+114,0,'#413f37','#6c7064','#938e7a'),x,0,123,136)
 rect('#aeaa98',x+32,10,80,112)
 for(let h=0;h<2;h++){
 rect('#4b544e',x+34+h*39,12,36,106)
 rect('#b6b3a1',x+36+h*39,14,19+(i*7+h*5)%13,101)
 for(let r=0;r<4;r++)rect('#5f604f30',x+40+h*39+r*5,14,3,101)
 }
 rect('#cbc7b7',x+3,11,23,32);oval('#6e7165',x+14,26,10)
 for(let r=0;r<9;r++)rect('#bfb8a4',x+4,16+r*2.4,20,1)
 rect('#cfc8b2',x+7,0,4,120)
 rect('#3d3a32',x,35,124,2)
 for(let m=0;m<2;m++){
 let idx=(j+1)*8+i*2+m
 c.save();c.translate(x+36+m*54,38);c.rotate(.13*sin(u-idx*.4)-.09)
 path('#cdbda2','M-21 10L0 0L21 10Z M0 0v-5',1.8)
 const col=b?['#735040','#aaa584','#414849','#cfc3ac','#545d4b'][idx%5]:'#e0d9c5'
 if(b&&idx%3===1){rect(col,-17,2,34,73);rect('#eee1bf70',-17,61,34,4)}
 else if(b&&idx%3===0)path(col,'M-16 5H17L22 77H6L0 29L-6 77H-21Z')
 else{path(col,'M-9 4Q0 14 9 4L22 10L28 30L17 35L14 24L16 62Q0 59 -15 63L-14 24L-19 34L-28 30L-22 10Z');path('#52442e38','M-13 17L-6 58L-16 62Z M4 15L9 59L13 60Z')}
 c.restore()
 }
 }
 rect('#494c40',0,85,520,4)
 for(let a=0;a<52;a++)rect('#54574e',a*10,88,2,47)
 rect('#c1b8a2',0,122,520,32);rect('#706859',0,151,520,6);rect('#dfd9c5',0,122,520,2)
 for(let a=0;a<64;a++)rect('#524f432d',a*79%520,125,1+a%3,2+a*7%21)
 c.restore()
 }
 return
 }
 if(mode===5){
 rect(grad(0,0,0,320,'#7d948d','#e5c7a3','#bda887'),0,0,480,320)
 for(let j=0;j<3;j++){
 let period=[130,270,480][j],shift=(b?238:[45,112,238][j])*(rise-.5)
 for(let i=-2;i<7;i++){
 let x=i*period-shift
 if(j<2)building(x,65+62*j+35*cos(i*7),period/235,i,false)
 else{
 rect('#383d36',x+227,17,16,330)
 path('#30352e','M'+(x+235)+' 49q-4 -38 -66 -26',6)
 oval('#4a4a3e',x+166,25,28,6);oval('#f9e9b9',x+164,29,24,3)
 path('#383830','M'+(x+235)+' 71q245 106 480 0',3)
 rect('#b8b5a4',x+228,161,14,61);rect('#8f5137',x+228,165,14,9)
 }
 }
 if(j<2)rect(j?'#d7b79945':'#f4e3c382',0,0,480,320)
 }
 rect('#45463d',0,270,480,50);rect('#9f9884',0,273,480,6)
 for(let i=0;i<24;i++)rect('#a39d8d',i*23-(238*rise)%23,282,2,38)
 return
 }
 if(mode===3&&!b){
 town();woman(true,false,false)
 for(let i=0;i<5;i++)building(i*120-60,240+22*cos(i*3),.56,i,true)
 return
 }
 carriage()
 if(mode===7){
 const t='雨',x=100+265*rise,y=65+176*rise
 for(let i=0;i<46;i++){let a=i*39%400+50,v=25+((i*17+p*250)%250);oval('#30413d66',a,v,2,4);oval('#fffbe0ba',a,v+1,1,2)}
 c.save()
 if(b){rect('#251f18bb',205,228,70,45);type(t,224,262,32,'#fffbea')}
 else{c.translate(x,y);c.rotate(.35*w);c.scale(.7+rise,.7+rise);type(t,-31,21,62,'#29342f');type(t,-32,19,62,'#fff8df')}
 c.restore();return
 }
 if(mode===6){
 c.save()
 c.translate(362,0);c.rotate(.32*w)
 rect('#5a5143',-12,-22,24,85);rect('#aa9273',-8,-22,16,84)
 rect('#403a32',-12,48,24,16);oval('#c3b99d',0,55,3)
 for(const [color,l] of [['#493c30',13],['#aca58a',10],['#e9dbb9',5]]){
 c.beginPath()
 if(!b)c.arc(0,93,33,0,tau)
 else c.roundRect(-32,60,64,65,4)
 c.lineWidth=l;c.strokeStyle=color;c.stroke()
 }
 c.restore()
 }
 let shift=mode===4?65*w+25:38
 c.save();c.translate(shift,0)
 if(mode===0){
 const dark=ease((rise-.19)/.64)
 if(!shadowLayer){shadowLayer=document.createElement('canvas');shadowLayer.width=864;shadowLayer.height=576}
 const dest=c
 c=shadowLayer.getContext('2d')
 c.save();c.clearRect(0,0,864,576);c.scale(1.8,1.8)
 woman(!b,b,false)
 c.globalCompositeOperation='source-atop';c.globalAlpha=dark*.978
 rect('#131410',0,0,480,320)
 c.restore();c=dest
 c.drawImage(shadowLayer,0,0,480,320)
 }else woman(true,false,mode===1)
 c.restore()
 if(mode===4){
 let x=300-194*rise
 c.save();if(b)c.globalAlpha=.52
 rect(grad(x,0,x+160,0,'#807b68','#b3ad98','#999783'),x,0,182,320)
 rect('#d2cbb6',x,0,4,320);rect('#36352d',x+6,0,4,320);rect('#49483a',x+148,0,4,320)
 rect('#e0d5bb',x+32,98,92,106);rect('#8a4b39',x+32,98,92,9)
 type('点検中',x+42,142,23,'#493e32')
 for(let j=0;j<5;j++)rect('#847a69',x+44,155+j*7,60+11*sin(j),2)
 c.restore()
 }
}
const draw=i=>(c,p,b)=>paint(c,p,b,i)
add('Silhouette','Can you still tell who it is when the light fades?',
'A bun changes the outline of a passenger’s head. A hair clip adds detail inside it. Watch which one you can still see when the passenger falls into shadow.',
'Contour design','Interior detailing',
'A silhouette is the solid shape you see when details disappear. Trace the back of each head with your eye. In A you have to make a detour around the bun.',
35,68,'In this mock TV performance an older singer wears a fried shrimp on his head. Look above the raised arms. The shrimp sticks up into the yellow arch, so even the outline gives away the joke.',draw(0),.5,5)
add('Negative space','Why is one raised hand easier to see?',
'The strip of daylight between a passenger’s hand and her face lets you see the fingers and the profile separately.',
'Open negative space','Silhouette tangency',
'Negative space is the gap around a shape. A tangency happens when two edges just meet. Pause as the hand comes up to see how a tiny contact can join the two shapes.',
15,104,'Kasane Teto is a virtual singer with a synthesized voice. In this dance video she lifts one knee and throws an arm up. Trace the yellow gap between her legs, then look at the place where her raised arm merges with her hair.',draw(1),.46)
add('Repetition','How many shirts does it take to make a pattern?',
'Each balcony has the same number of items drying on it. Only one block looks as though the entire building got dressed for the same job.',
'Motif repetition','Visual density',
'A motif is a shape you recognize when it comes back. Density tells you how much is packed into the view. Count the hangers in one bay, then try to predict the laundry next door.',
81,120,'In this dance video a park visitor attracts three birds. Compare the little huddle by his shoes with the rows on the lawn. The gaps have become as regular as the birds.',draw(2),.34,5)
add('Scale cue','Is she enormous or just very close?',
'Her face fills the same amount of space in both views. A row of apartment windows gives you a way to measure her.',
'Relative scale','Close-up',
'In A, entire floors fit under her chin and the nearest roofs hide her shoulders. In B the carriage window fits around her head. A familiar object like that window is a scale cue.',
27,80,'In a town full of lookalikes, a man grows big enough to play the rooftops like records. First compare a hand with the park bench, then with a tower. The hand looks much the same. Its reach is another matter.',draw(3),.33)
add('Occlusion','How do you know which object is in front?',
'Watch the passenger pass behind a panel. In A the edge cuts off your view. In B two surfaces are visible in the same place.',
'Occlusion','Transparency',
'Occlusion means that something nearer hides something farther away. A transparent panel lets you keep following the face. The sign on it reads “Under inspection.”',
7,56,'A man in court robes is trapped in a burning house in this dream about a game. Look at the grinning figure with raised hands. The partition hides his lower half and places him in the room behind it.',draw(4),.38,5)
add('Parallax','Why does one street feel deeper?',
'As you travel sideways, nearby poles slide across distant windows. Move everything by the same amount and the street starts to look like a painted backdrop.',
'Motion parallax','Single-layer scroll',
'Pick a window next to the pole. In A the pole will cover other windows as your viewpoint changes. That difference in apparent movement is called parallax.',
59,6,'A figure keeps appearing by a streetlamp on a bend at night. Find the grass, the pole and the distant wall. As the view changes, check which of those landmarks shifts most across the picture.',draw(5),.5,6)
add('Visual rhyme','Why does a hand strap look like a second bun?',
'As the train sways, a round handle comes level with the passenger’s hair. Replace the ring with a square grip and the resemblance disappears.',
'Visual rhyme','Shape contrast',
'A visual rhyme links two different things through a shared shape. Follow the curve of the bun across to the handle. In the other carriage the corners interrupt that connection.',
15,50,'In this dance video the virtual singer Kasane Teto, a character whose voice is made with software, performs with a line of crocodile heads. Compare the tapering stack of green snouts with the coils of red hair on the other side of her face.',draw(6),.52,4)
add('Kinetic typography','Can the word for rain fall like rain?',
'Both windows carry the same Japanese character, 雨, meaning rain. In A it travels with the drops. In B it labels the view.',
'Kinetic typography','Fixed caption',
'Kinetic typography means writing that moves. Here the character tips and grows on the way down. A fixed caption gives your eyes a reliable place to return to.',
6,64,'In this music video tiny creatures dance on floorboards while a dark figure dances on paper. Look at the white Japanese characters above the group. The big one near the bottom takes up space like a dancer in the front row.',draw(7),.41,5)
}


group('Body movement')
{
const {sin,cos,PI}=Math, turn=PI*2, mix=(x,y,p)=>x+(y-x)*p,
  ramp=(p,x,y)=>Math.max(0,Math.min(1,(p-x)/(y-x))),
  ease=(p,x,y)=>.5-.5*cos(PI*ramp(p,x,y)),
  pulse=(p,x,y,z)=>ease(p,x,y)-ease(p,y,z)
function scene(c){
 const box=(f,x,y,w,h)=>{c.fillStyle=f;c.fillRect(x,y,w,h)},
 path=(v)=>{c.beginPath();c.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1])},
 poly=(f,...v)=>{path(v);c.closePath();c.fillStyle=f;c.fill()},
 line=(f,w,...v)=>{path(v);c.strokeStyle=f;c.lineWidth=w;c.stroke()},
 oval=(f,x,y,w,h)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,turn);c.fillStyle=f;c.fill()},
 grad=(a,b,x,y,...colors)=>{const g=c.createLinearGradient(a,b,x,y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g},
 local=(x,y,r,fn)=>{c.save();c.translate(x,y);c.rotate(r);fn();c.restore()},
 label=(s,x,y,size,f)=>{c.font='bold '+size+'px sans-serif';c.fillStyle=f;c.fillText(s,x,y)}
 function place(kind,scroll=0){
 let seed=120
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 if(kind==='hall'){
  box(grad(0,0,0,259,'#6b6252','#c2ac84','#918164'),0,0,480,270)
  for(let i=0;i<480;i+=15){
   box(grad(i,0,i+15,0,'#30211440','#c9ac720d','#e2d4ac22'),i,0,15,265)
   box('#48352736',i,0,.9,260)
   box('#4c36251c',i+random()*8,0,.5,240)
  }
  for(let x of [13,451]){
   box('#514634',x-2,0,20,261);box('#9b8665',x+3,0,9,261)
   box('#6c7055',x+3,123,14,28);box('#f2ebcf',x+6,127,8,13)
  }
  box('#322f25',0,247,480,14);box('#645644',0,249,480,2)
  for(let x of [49,373]){
   box('#413d32',x,190,57,53)
   for(let i=0;i<15;i++)box('#807458',x+2,193+i*3,53,1.5)
  }
  oval('#3d352e73',240,37,24,24);oval('#343730',240,34,23,23);oval('#ebe2c9',240,34,20,20)
  for(let i=0;i<12;i++)local(240,34,i*PI/6,()=>box('#585140',-1,16,2,3))
  line('#403728',2,226,34,240,34,242,24)
  box(grad(0,260,0,320,'#937456','#d2af82','#ad8f67'),0,260,480,60)
  for(let y of [261,264,268,273,279,287,298,312])line('#5b382c60',.8,0,y,480,y)
  poly('#ede1bb',97,260,102,260,28,320,16,320)
  poly('#ede1bb',378,260,383,260,464,320,452,320)
  box('#e8ddbc',0,303,480,3);box('#536555',0,309,480,2)
 }else{
  box(grad(0,0,0,203,'#a0b7b7','#f1e7cc','#dbcbb4'),0,0,480,260)
  for(let i=-1;i<6;i++){
   let x=i*123-scroll*246/804%246
   let y=94+(i%2?18:-11)
   box('#a19a88',x,y,118,110);box('#c3b59b',x+5,y,85,110)
   box('#767972',x-2,y,122,3)
   for(let j=0;j<4;j++)for(let k=0;k<2;k++){
    box('#737972',x+10+j*19,y+14+35*k,13,21);box('#e2d6ba',x+16+j*19,y+14+35*k,1,21)
   }
   line('#65675b',1,x+20,y,x+20,y-23,x+38,y-23)
  }
  for(let j=0;j<3;j++)line('#655d53',1.1,0,56+j*4,190,80+j*5,480,67+j*8)
  box('#807b69',0,179,480,64)
  box('#635e50',0,166,480,11);box('#d3c8ac',0,166,480,2)
  for(let i=-1;i<13;i++){
   let x=i*48-scroll*432/804%48
   box('#616252',x,166,3,76);box('#bcb598',x+4,182,42,58)
   for(let j=0;j<6;j++)box('#999881',x+6+j*7,181,1,58)
  }
  box('#58594b',0,236,480,11)
  box(grad(0,246,0,320,'#b4ab94','#d6cbb7','#9b907a'),0,245,480,75)
  for(let x=-scroll*792/804%66;x<500;x+=66)line('#534e4375',1.3,x+22,245,x,320)
  for(let y of [250,260,277,303])line('#52473066',1.3,0,y,480,y)
  box('#b49b58',0,253,480,12)
  for(let i=0;i<3;i++)box('#e7ca78',0,254+i*4,480,1)
  for(let i=-1;i<3;i++){
   let x=i*402+33-scroll%402
   box('#635e50',x,0,34,245);box('#a39d83',x+3,0,25,245)
   box('#c9c4ab',x+6,0,12,196);box('#536458',x+3,196,26,49)
   poly('#64624e',x+24,1,x+104,1,x+24,74)
   poly('#8a8b72',x+24,1,x+88,1,x+24,58)
   box('#454539',x+2,85,30,68);box('#e5dec7',x+3,86,28,65)
   box('#446354',x+3,128,28,10);label('3',x+8,118,24,'#373b36')
   box('#665c4d',x-2,232,38,13)
  }
  box('#323830',0,0,480,15);box('#867e69',0,15,480,5)
  box('#e7e2c9',134,16,212,5)
  for(let i=0;i<2;i++){
   const x=114-scroll%402+402*i
   box('#494b40',x,52,94,3)
   box('#787966',x+2,22,2,32);box('#787966',x+90,22,2,32)
   box('#eeead4',x,35,94,16);box('#42665a',x,49,94,3)
   label('出口   →',x+24,47,12,'#31352f')
  }
 }
 for(let i=0;i<310;i++){
  let y=241+random()*79
  box(i%3?'#392d241e':'#ffefd334',(random()*480+480-scroll*960/804%480)%480,y,random()*17,.3+random()*.9)
 }
 box(grad(0,0,0,320,'#23191330','#d2bb8120','#241b1708'),0,0,480,320)
 }
 function worker(x,y,size,o={}){
 const {tilt=.04,head=-.03,lo=-.10,hi=.21,wrist=.16,far=.15,farHi=.48,
   foot=[-18,113,0],other=[18,113,0],tie=0,shirt=0}=o
 const dark='#2d302b',skin='#c18d69',light='#e4b48f',
  coats=[['#454f49','#778476','#abb19d'],['#665746','#a28b6b','#cdb58c'],['#455355','#798b89','#adbbb0']][shirt]
 local(x,y,0,()=>{
 c.scale(size,size)
 function leg([dx,dy,angle],z){
 const d=Math.hypot(dx,dy),a=Math.atan2(-dx,dy),r=Math.acos(Math.min(1,d/120)),kx=-60*sin(a-r),ky=60*cos(a-r)
 const pant=grad(-10,0,12,0,'#252b2a','#414643','#50534c','#303531')
 const boot='#372f2a'
 local(dx,dy,angle,()=>{
   poly(boot,-9,-7,7,-8,11,0,24,5,25,10,24,12,-9,12)
   line('#a6997c',1.3,-9,9,23,9);box('#1b1a18',-9,11,12,2)
   line('#9d8368',1,12,1,21,5);line('#81715d',1.2,6,-2,12,-4,8,-1,14,0)
   box('#1b1a18',10,11,14,2)
 })
 local(kx,ky,Math.atan2(kx-dx,dy-ky),()=>{
   let n=Math.hypot(dx-kx,dy-ky)
   poly(pant,-13,-6,11,-7,9,7,11,12,9,n-13,12,n-8,9,n-5,12,n,-11,n+1,-13,n-4,-10,n-11,-12,17)
   line('#81857a66',1,-5,3,-4,n-5)
   poly('#1b211fa1',-11,5,9,0,-8,11,4,10,-11,16)
   poly('#1719189c',-11,n-9,6,n-7,-11,n-3)
   line('#727367',.8,-10,n-2,9,n-2)
 })
 local(0,0,a-r,()=>{
   poly(pant,-15,-6,13,-6,15,14,11,48,13,59,7,65,-10,61,-14,55,-10,51,-15,17)
   line('#8d8a7566',1,-5,2,-4,49);line('#252927',1,-13,20,-3,24,3,8)
   poly('#222824',-13,50,5,54,-14,55)
   line('#6b6e61',1,1,46,11,49)
 })
 if(z)line('#1416124f',16,0,5,kx,ky,dx,dy)
 }
 function arm(a,b,w,z){
 const ex=44*sin(a),ey=44*cos(a)
 const cloth=grad(-12,0,12,0,...coats)
 local(0,0,-a,()=>{
  oval(coats[1],0,0,12.4,12)
  poly(cloth,-12,-1,-7,-10,5,-10,12,-4,11,23,8,27,12,34,10,38,11,45,-6,49,-11,44,-9,38,-11,30)
  line(coats[0],1,-10,4,-1,8,11,5)
  line(coats[2],1,-8,5,-2,8,8,6)
  poly(coats[0],-10,30,9,27,-5,33,7,36,-9,36)
  box('#dcd4b8',-7,13,14,8);box('#7d4032',-7,16,14,3)
  if(z)box('#1b201e44',-10,0,20,44)
 })
 local(ex,ey,-b,()=>{
  poly(cloth,-10,-3,9,-6,10,6,8,10,9,15,6,37,-7,37,-8,26,-10,18,-8,15,-11,10)
  poly(coats[0],8,3,-8,12,8,9,-5,15,8,13)
  box(coats[2],-8,31,16,6);box(coats[0],-8,36,16,1)
  oval(dark,-5,34,1,1)
  local(0,37,-w,()=>{
    poly(skin,-5,0,5,0,6,10,-4,13,-6,6)
    for(let i=0;i<4;i++){
     let u=i*2.9-4
     line('#81543f',2.9,u,9,u+1,14,u+3,19-i*.8)
     line(i%2?skin:light,2,u,9,u+1,14,u+3,19-i*.8)
    }
    line(light,3.4,3,4,8,9,9,13)
  })
  if(z)box('#16191242',-7,0,14,36)
 })
 }
 leg(other,true)
 const sx=sin(tilt)*77,sy=-cos(tilt)*77
 local(sx+6,sy,0,()=>arm(far,farHi,0,true))
 leg(foot,false)
 local(0,0,tilt,()=>{
  poly(grad(-21,0,23,0,...coats),-18,2,-21,-5,-17,-10,-21,-15,-18,-28,-23,-63,-21,-75,-14,-83,-2,-89,12,-86,19,-74,23,-53,20,-25,22,-10,19,-8,21,0)
  poly(coats[0],-18,-13,16,-20,-11,-13,19,-10,-8,-9)
  line(coats[0],1,13,-76,18,-53,15,-3)
  box('#353533',-17,-3,35,6);box('#a0987e',12,-3,9,5)
  box('#e2d7b9',3,-61,13,8);box('#393b33',5,-59,9,1.8)
  poly('#93634e',-6,-102,9,-102,10,-81,-4,-78)
  poly(coats[2],-9,-91,10,-82,12,-70,-15,-82)
  local(12,-81,tie,()=>{
    poly('#67372e',-3,0,5,-1,4,6,9,61,4,68,0,62,1,7)
    line('#ad7461',1,0,56,8,52);line('#ad7461',1,0,60,8,56)
  })
  local(2,-98,head,()=>{
   poly(grad(-12,-8,13,0,'#8c5946',skin,light),-10,-14,-5,-24,10,-23,15,-18,15,-9,18,-3,15,-2,14,6,11,8,0,6,-7,-3,-12,-5)
   poly('#352f28',-11,-4,-15,-16,-11,-24,-3,-28,5,-27,12,-24,16,-19,10,-20,3,-18,2,-10,-2,-7,-5,-11,-7,-4)
   poly('#736858',-13,-18,-5,-20,1,-17,-3,-17,0,-13,-8,-16)
   oval(skin,-3,-6,3.6,5)
   line('#905a42',1.25,-5,-6,-4,-9,-1,-8,-3,-5)
   line('#513629',1.6,7,-11,14,-12);line('#3a3028',1.45,9,-9,14,-9)
   line('#a36b52',.85,8,-7,13,-6);line('#774532',1.05,9,2,14,1)
   poly('#84584066',3,1,10,5,14,4,11,8,3,6)
  })
 })
 local(sx-5,sy,0,()=>arm(lo,hi,wrist,false))
 })
 }
 function shadow(x,y,w=57){oval('#2c24195c',x,y,w,4);oval('#2c241933',x+8,y,w*1.4,7)}
 return {place,worker,shadow,poly,line,box,oval,grad,local}
}
function signal(c,p,b,mode){
 const {place,worker,local}=scene(c)
 const keys=[0,.18,.54,.92,1,.81,.42,.09,0],i=Math.min(7,Math.floor(8*p))
 function rise(delay){
  if(mode===1)return ease(p,.05+delay,.39+delay)-ease(p,.54+delay,.83+delay)
  if(mode===2)return mix(keys[i],keys[i+1],b?p*8-i:0)
  const v=1-Math.abs(2*p-1)
  return b?v:v<.5?8*v**4:1-8*(1-v)**4
 }
 let a=rise(0),l=rise(b?0:.075),w=rise(b?0:.185)
 local(220,174,0,()=>{
  c.scale(1.47,1.47);c.translate(-193,-132)
  place(mode===1?'hall':'platform')
  worker(166,192,1,{shirt:mode===1?1:0,lo:-.4+a*2.33,hi:.43+1.95*l,wrist:mode===1?-.62+.95*w:.12,tilt:.06+.11*a,head:-.4*a,far:-.17-.26*a,farHi:.24-.26*a})
 })
}
add('Timing and spacing','How can a quicker lift finish at the same time?','Both hands reach the top together. Watch how much of the lift each worker saves for the middle.','Eased spacing','Linear spacing','Timing sets the moment of arrival. Spacing measures the change from one frame to the next. A turns the arm through tiny angles at either end and much larger ones halfway up. In B the angle changes by the same amount each time.',1,110,'Kasane Teto, a virtual singer with a computer-generated voice, dances in a street that narrows to a bright opening. Use that opening as a marker. Follow one hand through a gesture and see where it travels farthest in the shortest time.',(c,p,b)=>signal(c,p,b,0),.161,4)
add('Anticipation','Can you spot the slap before it lands?','One worker draws his hand back before hitting the desk. The other gives himself away only after the blow, when his tie swings out.','Anticipation','Follow-through','The pullback in A prepares us for the strike. In B the chest stops at impact while loose fabric keeps going. Both actions can belong to the same gesture. Drag the slider through the middle to see which side of the impact each one occupies.',27,80,'In this music video a giant reaches over the rooftops as though the city were a record player. Look at the space under his raised palm. What do you expect him to do with it?',(c,p,b)=>{
 const {place,worker,box,poly,grad,local}=scene(c)
 const wind=b?0:pulse(p,.08,.345,.48),slam=ramp(p,.35,.48)**2-ease(p,.64,.96),tail=b?pulse(p,.46,.57,.74)-.48*pulse(p,.74,.82,.98):0
 local(230,177,0,()=>{
  c.scale(1.82,1.82);c.translate(-222,-112);place('hall')
  worker(165,168,1,{tilt:.03-.16*wind+.29*slam,head:.18,lo:.19+1.25*wind+.36*slam,hi:1.72+.93*wind-.15*slam,wrist:-.045,far:-.24-.25*slam,farHi:.1-.29*slam,tie:-1.52*tail})
  poly('#b3956b',234,137,400,137,400,144,224,144)
  box(grad(0,144,0,195,'#6b4832','#8d6548','#593e2a'),224,144,180,98)
  box('#deb278',224,144,180,1.6);box('#402d21',224,152,180,2.5)
  for(let i=0;i<9;i++)box(i%2?'#897e69':'#e7e0c7',301+i%3,135-i*1.6,56,1.6)
 })
},.336,3.2)
add('Overlapping action','Why does a wave sometimes look stiff?','Watch the sleeve and fingers. A starts the lift at the shoulder and lets the rest catch up. B moves every joint on the same schedule.','Overlapping action','Synchronous rotation','In A the upper arm is on its way down while the fingers are still finishing their reach. In B the shoulder, elbow and wrist all stop together. Both versions visit the same outstretched pose.',63,84,'Radio Exercises in Electro Swing pairs a man with a walking radio for a workout. In Japan, radio broadcasts guide listeners through a short exercise routine. Watch how the man gets his hands above his head beside his knee-high partner.',(c,p,b)=>signal(c,p,b,1),.245,4)
add('Foot planting','What makes a shoe look as though it carries weight?','Pick a line under a heel. In A the knees bend as the hips move across the shoes. In B the shoes slide along with the hips.','Planted contact','Foot sliding','A keeps both soles on the same floor tiles throughout the weight shift. B gives the same sideways travel to every part of the lower body. Without a fixed point of support, the worker seems to be riding a conveyor belt.',44,80,'A schoolboy named Nyori faces a martial arts rival. The grid under his feet gives you a way to test his footing. Follow one square when he changes his stance.',(c,p,b)=>{
 const {worker,place,shadow,box}=scene(c)
 const v=sin(turn*p),x=224+v*35,k=b?0:v*35,y=95+7*v*v
 place('platform')
 for(let f of [-42,42])box('#f0e6c9',224+f-7,296,28,5)
 shadow(230+v*10,294,78)
 worker(x,281-y,1,{foot:[-42-k,y],other:[42-k,y],tilt:.1+.22*v,head:-.1*v,lo:-.42-.46*v,hi:.32-.35*v,far:.73+.21*v,farHi:1.03+.25*v})
},.25,3.5)
add('Phase offset','Why does one row keep a ripple going?','The workers in A bow at the same speed with a small delay between neighbors. The group in B starts together but each worker bows at a different rate.','Phase offset','Frequency offset','A shift in phase changes where someone is in a repeated action. The delay stays the same from one bow to the next. Frequency counts repetitions over time. B fits two, three and four bows into a single loop, so the order keeps changing.',26,385,'In a school pageant, children put on a play about finding a birthday present. At the curtain call, compare the heights of their heads. Watch the next few moments to see who straightens up first.',(c,p,b)=>{
 const {worker,place,shadow}=scene(c);place('hall')
 for(let j=0;j<3;j++){
  const t=turn*(b?p*(2+j):3*p-.19*j),v=.5-.5*cos(t)
  const x=52+150*j
  shadow(x+9,289,42)
  worker(x-13*v,155+v*6,1.04,{tilt:.04+1.15*v,head:.12*v,lo:.08+.02*v,hi:.28+.15*v,far:.13+.16*v,farHi:.19+.17*v,tie:-v,shirt:j,foot:[-7+13*v,116-v*6],other:[9+13*v,116-v*6]})
 }
},.17,6)
add('Stepped keys','Where did the middle of the gesture go?','A holds each pose until the next one replaces it. B travels through the space in between.','Constant interpolation','Linear interpolation','A key pose is a pose chosen for a particular instant. Interpolation is how the animation fills the time between those poses. Stop just before a change in A. B has nearly reached the next pose, and A is still holding the last one.',59,30,'In this nighttime video, repeated views of a bend in the road reveal a figure in different poses beside a streetlight. See how much movement you can imagine between glimpses. The poses alone cannot tell us how the animation was made.',(c,p,b)=>signal(c,p,b,2),.365,4)
add('Moving hold','Can someone stand still and still be moving?','Both workers try to balance on one leg. A freezes the entire picture. B lets the arms make little corrections to save the pose.','Freeze frame','Moving hold','A repeats a single image through the middle of the exercise. In B the raised knee stays up, but the wrists wobble and the head tilts. Those small changes let us see just how much effort it takes to keep still.',88,27,'Red Light, Green Light to a Tropical Beat turns a playground game into a dance contest. Five copies of Ajotto, a performer with a fish for a head, must stop on cue. Look at the highest player’s arms and try holding that pose.',(c,p,b)=>{
 const {worker,place,shadow}=scene(c)
 let v=ease(p,.04,.25)-ease(p,.76,.97),w=b?v*(.7*sin(5*turn*p)+.3*sin(9*turn*p)):0
 place('hall');shadow(215,296,48)
 worker(215,184-8*v,1,{foot:[-13+13*v,99+8*v],other:[35+4*v,99-54*v,.21*v],tilt:.09-.25*v+.12*w,head:.15-.23*w,lo:-.24-v*1.43+.44*w,hi:.03-1.59*v+.26*w,wrist:.53*w,far:.41+v*1.27-.26*w,farHi:.64+1.42*v-.38*w,shirt:2,tie:.2*v-.19*w})
},.45,4.3)
add('Speed lines','How can a runner look fast without crossing the picture?','Both runners stay near the center. A draws streaks through the air. B sends the whole station past.','Speed lines','Tracking shot','Speed lines point along a path and leave the scenery in place here. In B the viewpoint follows the runner. A nearby pillar passes faster than a distant building, so the background tells us how fast he is going.',31,94,'Jai Ball is a sports comedy about two school teams playing a game with fruit. Find the runner between the gold streaks. Try following the angle of his back and then the angle of the lines.',(c,p,b)=>{
 const {worker,place,shadow,poly}=scene(c)
 let t=p*4*turn,q=-sin(t),v=cos(2*t),step=u=>{
  const flight=Math.max(0,(.57-cos(u))/1.57),heel=Math.max(0,sin(u))
  return [-36*sin(u)-5-flight*(22+31*heel),111-6*v-flight*(52+63*heel),flight*(.82+1.5*sin(u))]
 }
 place('platform',b?804*p:0)
 function streak(i){
  const y=27+(i*81)%270,x=758-((p*(i%2?3:4)+i*.128)%1)*998
  poly(i%3?'#eed69d90':'#e3b5749c',x-267,y+18,x,y,x+70,y-2,x-40,y+5)
 }
 if(!b)for(let i=0;i<34;i++)streak(i)
 shadow(228,297,64)
 worker(223,175+6*v,1,{foot:step(t),other:step(t+PI),tilt:.32+.05*v,head:-.28,lo:-.34-1.13*q,hi:1.22-1.03*q,far:-.34+1.13*q,farHi:1.22+1.03*q,tie:.34+.24*v,shirt:1})
 if(!b)for(let i=34;i<45;i++)streak(i)
},.31,3.2)
}


group('Light and viewpoint')
{
 const {PI,sin,cos,abs,max,min,pow}=Math,T=PI*2,
 swing=p=>(1-cos(p*T))/2,
 limit=x=>min(1,max(0,x)),
 blend=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*limit(t))).join(',')+')'
 let g
 function set(x){g=x;g.lineJoin="round";g.lineCap="round"}
 function shift(x,y,r=0,s=1,sy=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,sy)}
 function back(){g.restore()}
 function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function box(c,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()}
 function oval(c,x,y,a,b,r=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,T);g.fill()}
 function paint(c,l,w){if(c){g.fillStyle=c;g.fill()}if(l){g.lineWidth=w||1;g.strokeStyle=l;g.stroke()}}
 function path(c,l,w,...d){g.beginPath();for(let i=0;i<d.length;){if(d[i]==='Q'){g.quadraticCurveTo(...d.slice(i+1,i+5));i+=5}else if(d[i]==='C'){g.bezierCurveTo(...d.slice(i+1,i+7));i+=7}else{if(i)g.lineTo(d[i],d[i+1]);else g.moveTo(d[i],d[i+1]);i+=2}}paint(c,l,w)}
 const line=(l,w,...d)=>path(null,l,w,...d),fill=(c,...d)=>path(c,null,0,...d)
 function grad(x,y,X,Y,...colors){let a=g.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a}
 function rider(c,p,b,tone){
  set(c)
  let u=swing(p),d=tone?limit((u-.22)*1.45):0,
  grey=v=>[v,v,v],col=(a,v)=>blend(a,grey(v),d),
  bg=tone?col([105,145,138],137):'#9baca5',fig=tone?col(b?[189,120,94]:[64,77,71],b?137:74):null
  rect(bg,0,0,480,320)
  g.save()
  if(tone)g.globalAlpha=.42*(1-d)
  if(!tone)rect(grad(0,0,0,320,'#ebe8d2','#a4b0a2','#606e65'),0,0,480,320)
  shift(-p*960,0)
  for(let x=0;x<1440;x+=240){
   rect('#586a673b',x,102,212,177);rect('#34474529',x+5,91,118,12)
   for(let j=0;j<4;j++){
    rect('#32444539',x+12+j*50,116,41,61);rect('#d7dcca50',x+12+j*50,116,38,45)
   }
   rect('#53625d',x-2,0,12,320);rect('#c4beaa',x,0,3,320)
   line('#4854529c',2,x,35,'Q',x+120,64,x+240,35)
  }
  back()
  rect('#363e3c',0,223,480,97);rect('#e7ddbe',0,225,480,6);rect('#747c6d',0,235,480,13)
  rect(grad(390,0,465,0,'#3c4744','#a9b2a5','#e9e4c9','#918e7b'),390,0,95,320)
  rect('#4a5149',403,0,4,320);rect('#bfc3ae',397,0,3,320)
  line('#f4f3db66',19,305,0,143,223)
  line('#f4f3db40',5,332,0,170,223)
  back()
  if(tone){
   rect(col([61,81,74],72),0,247,480,90)
   rect(col([166,186,165],178),0,249,480,6)
   rect(col([39,65,65],62),402,0,78,320)
   rect(col([141,166,151],163),407,0,16,320)
   rect(col([151,175,159],166),0,0,55,320)
   rect(col([67,96,85],96),0,0,45,320)
  }
  shift(217,212+.9*cos(T*2*p),-.075+.19*u)
  const ink='#2a2724',outline=tone?null:b?ink:'#493b322e',dark=fig||'#1f2526',light=fig||'#f4cf9f',shadow=fig||'#a76950'
  let edge=92-123*u
  function lightOn(a,m,z){
   if(tone)return fig
   let s=g.createLinearGradient(-115,-100,149,-4),k=(110+edge)/264
   s.addColorStop(0,a);s.addColorStop(b?.53:k,a===ink?a:b?m:a)
   if(!b){s.addColorStop(k+.001,m);s.addColorStop(k+.19,m);s.addColorStop(k+.191,z)}
   s.addColorStop(1,z);return s
  }
  fill(shadow,-49,-89,46,-66,36,43,-60,60)
  fill(fig||'#744839',-12,-91,48,-53,39,9,18,-9,-18,-24)
  path(lightOn('#895342','#d4916a','#f3c69a'),outline,2.2,-62,-97,'Q',-58,-179,35,-170,80,-152,88,-125,86,-105,'Q',91,-98,87,-94,83,-90,100,-67,98,-63,87,-60,90,-54,87,-49,89,-45,84,-39,'Q',91,-22,77,-20,42,-18,17,-26,'Q',-13,-37,-19,-61,-62,-97)
  path(dark,outline,2,-60,-28,'Q',-79,-79,-85,-85,-81,-81,'Q',-98,-126,-74,-148,'Q',-74,-172,-36,-182,-49,-185,'Q',-12,-195,12,-191,1,-197,'Q',69,-190,85,-165,'Q',104,-146,92,-130,82,-145,79,-134,55,-144,61,-133,40,-149,'Q',45,-120,34,-109,33,-84,25,-71,21,-90,-8,-82,-25,-40,-27,-48,-47,-29,-44,-37)
  if(!tone){
   for(let j=0;j<6;j++)line('#81786652',2,-71+j*5,-135-j*3,'Q',-53+j*6,-165-j*3,-13+j*10,-168-j*2)
   fill('#42413a',42,-148,28,-126,29,-99,37,-121)
   fill('#645342',-10,-168,14,-178,49,-166,37,-167,63,-152,21,-166,25,-161)
   line('#504b44',2,22,-184,'Q',60,-187,81,-172)
   path('#bc7858',outline,1.6,19,-85,'Q',2,-111,-8,-93,'Q',-15,-81,3,-65,'Q',13,-54,19,-66)
   line('#794637',2,0,-79,'Q',-6,-96,5,-91,12,-82,7,-79,9,-74)
   line('#754337',1.3,85,-62,81,-64,77,-62)
   line(ink,1.4,67,-49,79,-50,87,-49)
   fill('#904c3f',76,-48,88,-48,85,-45,80,-45)
   line('#93553a',1,79,-41,84,-40)
   fill('#46322b',52,-105,62,-110,83,-108,81,-104,71,-105)
   let blink=limit((abs(p-.65)-.009)*40)
   oval('#f0d6b4',71,-94,8,3.4*blink)
   oval('#312720',75,-94,2.6,3.8*blink)
   line(ink,2,60,-93,'Q',70,-93-7*blink,79,-94)
   line('#a46547',1,58,-87,68,-85)
   fill('#86503661',21,-62,32,-45,55,-35,44,-35,26,-44)
   for(let i=0;i<21;i++){let x=37+(i*17)%43,y=-24-(i%3)*3;line('#4c382e64',1,x,y,x+.5,y-2)}
   line('#615548',2,16,-94,55,-97,59,-92,'Q',58,-80,72,-80,'Q',86,-78,85,-97,89,-96)
   line('#51483e',2,55,-97,'Q',69,-101,85,-97)
   line('#fffcdeac',2,61,-95,70,-97)
  }
  back()
  shift(217,212+1.3*cos(T*p))
  path(lightOn('#333c3c','#59605a','#8b8b78'),outline,2,-178,136,'Q',-165,65,-136,43,-67,4,-62,-19,6,5,53,33,94,72,109,149,-178,136)
  if(!tone){
   fill('#d2caa9',-63,-20,29,9,52,23,68,71,36,43,-67,3)
   fill('#1e2c2d',-64,-19,9,21,50,68,75,138,-10,53,-55,33,-91,21)
   line('#898974',2,-52,-5,6,24,32,55)
   fill('#273333',-170,72,-134,42,-88,20,-63,35,-122,61,-145,120,-181,128)
   line('#687366',3,-162,81,'Q',-129,12,-63,35)
   fill('#c3b39047',-113,82,-67,55,-101,58)
   line('#202b2c',1.5,-82,46,'Q',-50,39,-19,117)
  }
  back()
 }
 add('Cel shading','What makes a face look hand-painted?','Look inside the outline. A shadow with a sharp edge can make a moving face look as if someone brushed on each patch of color.','Cel shading','Smooth shading with an ink outline','Watch the passenger’s cheek as the train passes through light. In A the skin changes in distinct steps. In B it changes gradually even where a dark line traces the jaw.',25,68,'Two racers ride machines with controls for adjusting sound. The side view lets you follow the rider’s stretched legs all the way to the front wheel. Look for the separate patches of blue on the clothing.',(c,p,b)=>rider(c,p,b,false),.32)
 add('Value grouping','Can a person disappear when the color goes?','Your eye can separate the rust of a coat from the green of a window even when both are equally bright. Watch the profile as both views fade to gray.','Value grouping','Isoluminant color contrast','Value means lightness. Group the passenger’s features into one dark shape and the profile survives in gray. Isoluminant means equally bright. In B he vanishes just as he nods off.',28,50,'Two parents raise their children apart to see who will win a fight. Here, pale hair and clothing form one bright burst in an office. Squint and look for the dark furniture that holds the shape together.',(c,p,b)=>rider(c,p,b,true),.29,5)
 let teaPrint,coarsePrint
 function makePrint(){
  let old=g,roll=document.createElement('canvas');roll.width=384;roll.height=300;g=roll.getContext('2d')
  rect('#d9ccaa',0,0,384,300)
  for(let i=0;i<680;i++)rect(i%4?'#925d3314':'#fff7d537',(i*199.13)%384,(i*83.47)%300,1+i%5,1+i%2)
  for(let x of [6,12,370,376])rect('#6d6a4e',x,0,2,300)
  for(let y of [9,288])rect('#716f50',0,y,384,2)
  oval('#ac4830',254,80,54,54)
  for(let i=0;i<5;i++){
   let y=125+i*30
   fill(['#8c987d','#79876b','#627462','#4e644f','#364e41'][i],15,y+i*4,'Q',58+i*16,y-87,163,y-18,'Q',220,y+21,279,y-28,'Q',344,y-59,370,y-30,370,286,15,286)
  }
  for(let i=0;i<10;i++)line('#b8b48e95',2,197+i*16,285,'Q',125+i*22,230,287+i*7,203)
  rect('#eddfb9',90,0,97,300)
  line('#2e4134',10,103,77,174,68)
  line('#2e4134',8,118,49,124,91)
  line('#2e4134',9,153,44,149,89)
  fill('#2e4134',136,85,148,90,131,114,101,134,98,131,119,110)
  fill('#2e4134',141,90,180,115,172,126,156,114)
  line('#2e4134',8,104,146,174,139)
  fill('#2e4134',132,120,144,116,143,182,138,192,129,181,134,181)
  fill('#2e4134',118,153,128,160,100,184)
  fill('#2e4134',153,152,177,169,171,179)
  rect('#9f422a',119,219,39,40);rect('#ddd0a2',122,222,33,34);rect('#9f422a',126,225,26,27)
  line('#ebd9ac',3,130,232,147,232,147,244,140,244,140,228)
  line('#ebd9ac',3,134,236,134,248)
  teaPrint=roll
  coarsePrint=document.createElement('canvas');coarsePrint.width=20;coarsePrint.height=18
  coarsePrint.getContext('2d').drawImage(roll,0,0,20,18)
  g=old
 }
 function tea(c,p,b,gloss){
  set(c)
  if(!teaPrint)makePrint()
  rect(grad(0,0,430,185,'#322e22','#8d8063','#d9cfaa'),0,0,480,320)
  for(let x=285;x<500;x+=58){rect('#f2edcfce',x,0,53,174);rect('#493b29',x-9,0,7,186)}
  for(let y of [30,89,142])rect('#a69471',280,y,200,7)
  rect('#3b3425',0,48,279,8)
  for(let i=0;i<5;i++){
   let x=-16+41*i
   box(['#433a24','#6a5436','#453e2a'][i%3],x,11-i*4,33,39+i*4,5)
   rect('#99835c',x,7-i*4,32,5);rect('#ae976d',x+2,19-i*4,29,23+i)
  }
  rect('#68513a',0,56,280,17);rect('#211e16',0,73,280,118)
  for(let y of [109,132,155]){oval('#666451',71,y+14,29,8);oval('#8b886c',71,y-4,46,23);oval('#34392e',71,y-9,46,8)}
  rect('#533f29',0,174,480,7)
  rect(grad(0,182,0,320,'#7c5b3b','#be9665','#987049'),0,181,480,140)
  for(let i=0;i<98;i++){
   let x=(i*157)%616-140,y=182+i*1.41
   line(i%3?'#573a2329':'#fde2a92b',i%2?1:.5,x,y,x+62,y-2,x+171,y-3)
  }
  line('#402b2277',2,0,251,480,239)
  oval('#36230f55',420,215,82,9)
  for(let i=0;i<3;i++){
   let y=198-i*12
   path('#aaa085','#75694d',1,354,y,'Q',366,y+27,444,y+20,'Q',464,y+18,493,y)
   oval('#e6dfca',423,y,69,12)
   oval('#b3ae98',423,y,57,9)
  }
  let a=(swing(p)-.5)*1.68+.07,u=gloss?.09:a,
  n=!gloss&&!b?6:144,R=95,
  photo=b&&!gloss?coarsePrint:teaPrint
  oval('#3a261545',177,276,167,19)
  oval('#291c0d92',227,276,103,15)
  shift(239,0)
  g.imageSmoothingEnabled=gloss||!b
  const surface=[],phase=n===6?a:0
  for(let i=0;i<n;i++){
   let t=i*T/n+phase,k=t+T/n,m=(t+k)/2
   if(cos(m)<=0)continue
   let x=R*sin(t),X=R*sin(k),y=cos(t),Y=cos(k)
   surface.push({x,X,y,Y,m})
  }
  function band(y,h,d,ink){
   for(let z of surface){
    let k=y+z.y*d,K=y+z.Y*d
    fill(ink,z.x,k,z.X+.6,K,z.X+.6,K+h,z.x,k+h)
   }
  }
  band(36,235,22,grad(-90,0,90,0,'#191e15','#4e6448','#82836a','#26342a','#233323','#516046','#20231a'))
  band(29,9,22,grad(-90,0,90,0,'#706047','#ede6c5','#75613d','#c9b277','#efe8c4'))
  band(58,2,22,'#181d15');band(61,2,22,'#b9b581')
  band(264,7,22,grad(-90,0,90,0,'#6b5a44','#cdb883','#6e5430','#efe5bc'))
  for(let z of surface){
   let {x,X,y,Y,m}=z
   let v=Math.atan2(sin(m-a),cos(m-a))
   let width=X-x+.35,brt=limit(.47-.46*cos(m+.7))
   if(!gloss&&!b)fill('rgba(18,21,15,'+brt*.72+')',x,35+y*22,X+.5,35+Y*22,X+.5,264+Y*22,x,264+y*22)
   let start=169+(v-PI/n)*150,end=169+(v+PI/n)*150
   if(end>0&&start<384){
    let l=max(0,-start)/(end-start),r=min(1,(384-start)/(end-start))
    let xx=x+l*width,dx=width*(r-l),yy=90+y*22+(Y-y)*l*22
    shift(xx,yy)
    g.transform(1,(Y-y)*22/width,0,1,0,0)
    let res=photo.width/384
    g.drawImage(photo,max(0,start)*res,0,(min(384,end)-max(0,start))*res,photo.height,0,0,dx,147)
    rect('rgba(29,28,17,'+brt*.77+')',0,0,dx,147)
    back()
   }
   if(gloss){
    let h=Math.atan2(sin(m-u),cos(m-u))
    if(b)h=Math.atan2(sin(m-a+.33),cos(m-a+.33))
    let bright=.66*Math.exp(-h*h*78)+.24*Math.exp(-pow(h-.24,2)*650)
    if(bright>.006)rect('rgba(255,252,226,'+bright+')',x,32+y*22,width,235)
   }
  }
  g.beginPath()
  for(let i=0;i<n;i++){let t=i*T/n+phase;g.lineTo(R*sin(t),29+22*cos(t))}
  g.closePath();paint(grad(-90,0,90,0,'#9c926a','#bcb487','#f2e3ac'),'#eadfa7',1.2)
  oval('#7a715755',0,29,n===6?73:86,16.1)
  oval('#c2b983',0,30,n===6?72:85,15.5)
  back()
 }
 add('Low-poly geometry','Why does one tea tin have corners and the other have a jagged label?','A computer can build a round object from a handful of flat sides. Or it can wrap a tiny picture around a much smoother model.','Low-poly geometry','Low-resolution texture','Poly is short for polygon, a flat shape with straight edges. Six sides give the lid in A corners. In B the lid stays round while the printed hills break up into squares. The large brush character means tea.',62,42,'A singer facing a Monday full of unfinished work stars in a shooting game. Look at the trees on either side of the giant apple. You can follow the straight edges of the leaves against the sky.',(c,p,b)=>tea(c,p,b,false),.28,5)
 add('Specular highlight','Why does the shine stay behind when the label turns?','A glossy surface reflects light into your eye at a particular angle. As a round tin spins, fresh metal keeps arriving at that angle.','Specular highlight','Painted highlight','Follow the bright streak past the brush lettering. The reflection stays under the same window in A. In B the streak travels with the printed hills as if someone put it there with white paint.',0,230,'A military ruler comes to collect a village’s annual payment and ends up in a game of keeping time to music. The distant figures give way to a purple face. Trace the narrow white streaks along each ridge. They make the surface look polished.',(c,p,b)=>tea(c,p,b,true),.45,5)
 function officeMan(x,y,size,r,arm,who,phase,flip=false){
  shift(x,y,0,flip?-size:size,size)
  const dark=['#2d3839','#49423b','#374543','#443530'][who],
  coat=['#485554','#685f52','#6d7363','#706154'][who],
  skin=['#deb089','#cf946d','#d8ae87','#d3a479'][who],
  shade=['#a87353','#90563c','#936447','#905b44'][who],
  hair=['#272724','#44423a','#3d3026','#696257'][who]
  box('#333a34',-46,-92,92,98,10)
  shift(0,0,r)
  let h=sin(T*phase)
  shift(-30,-87,.18+arm*(.78+who*.025))
  rect(dark,-8,33,16,16)
  path(coat,dark,1,-8,-8,'Q',-16,-5,-13,15,-11,37,-15,40,-11,52,10,53,13,12,10,-3)
  fill(dark,9,-4,14,24,11,44,13,48,10,54,-6,52,5,47,-3,43,7,39)
  shift(0,46,.34+arm*(1.85-who*.025))
  box(grad(-10,0,11,0,dark,coat,coat),-11,-8,22,52,8)
  fill('#faf4d7',-9,36,10,38,8,45,-7,45)
  shift(0,43,.12-.19*arm)
  fill(shade,-6,0,-9,16,-7,23,7,21,6,0)
  box(skin,-7,5,15,18,5)
  for(let j=0;j<4;j++){
   let base=-5+j*3.7
   line(shade,3.6,base,20,base+(j-1)*1.8,20+[10,13,11,7][j])
   line(skin,2.8,base,20,base+(j-1)*1.8,20+[10,13,11,7][j])
  }
  line(skin,5,5,7,11,15,12,20)
  line('#a3644a',.8,7,14,2,16,0,19)
  back();back();back()
  fill(dark,-26,-95,-37,-78,-39,-41,-34,-29,-42,3,40,7,33,-43,44,-82,30,-93,9,-102,-14,-101)
  fill(coat,-33,-90,-16,-99,-3,1,-35,3,-29,-31,-36,-41,-33,-58)
  fill(coat,16,-99,35,-91,46,-81,51,-31,54,-18,44,-6,31,-10,31,-50,25,-26,32,3,10,2)
  fill('#f3e9cc',-21,-98,-12,-104,11,-106,23,-93,5,-24)
  rect(shade,-10,-120,21,23)
  fill(skin,-10,-107,11,-117,10,-102,3,-95)
  fill('#bbc1b1',-14,-107,2,-95,-10,-85,-19,-99)
  fill('#fff6df',12,-107,3,-95,14,-86,17,-98)
  fill(who%2?'#563026':'#733f2d',-4,-92,3,-96,9,-92,5,-84,11,-45,5,-30,-3,-58,1,-84)
  line('#ebd497',1.5,-1,-62,8,-62)
  path(coat,'#2d302d',1,-16,-104,-3,-63,6,-28,-27,-76,-21,-81,-31,-84,-22,-102)
  path(coat,'#2d302d',1,16,-104,7,-33,29,-78,22,-81,31,-86,21,-101)
  line(dark,1.8,18,-62,31,-63)
  line('#bbc0ab',1,18,-61,30,-62)
  oval('#211f19',4,-23,2,2)
  fill(dark,34,-72,41,-48,49,-44,39,-42,44,-37,37,-34,50,-34,53,-26,34,-30)
  shift(0,-110+h*1.1,-r*.23+h*.027)
  let recede=who===3||who===1
  oval(shade,-18,-16,5,7,-.2);oval(shade,18,-16,5,7,.2)
  path(skin,null,0,-18,-31,'Q',-17,-47,0,-47,'Q',18,-47,18,-29,16,-7,8,3,4,5,-5,5,-14,-5)
  fill(shade,-18,-36,-13,-27,-11,-12,-13,-7,-7,-4,-6,1,5,4,10,1,6,6,-4,6,-16,-5)
  fill('#f5cfa250',0,-39,11,-42,16,-31,11,-26,-2,-29)
  fill('#995e41',1,-21,0,-14,-3,-11,3,-10,4,-12,1,-12)
  line('#723f2c',1.2,-5,-4,1,-4.5,6,-4)
  line('#f3bf905f',1.5,-3,-2,4,-2)
  if(who===1)fill(hair,-9,-4,-5,-9,1,-8,6,-9,9,-4,1,-6)
  for(let side of [-1,1]){
   shift(0,0,0,side,1)
   line(hair,1.8,4,-24,10,-25,14,-24)
   let open=limit(abs((phase%1)-.6)*28)
   oval('#ebd3b4',8,-19,4,1.5*open)
   oval('#312a21',7,-19,1.45,1.6*open)
   line('#563426',1,4,-19,'Q',8,-19-2*open,12,-19)
   line('#89503488',.65,5,-15,11,-15)
   if(who===0||who===3){
    path('#fffddc34','#383b31',1,1.8,-21,14.5,-22,14,-16,'Q',9,-12,3,-15,1.8,-21)
    line('#383b31',1,14,-21,18,-22)
    line('#383b31',1,0,-20,2,-20)
   }
   back()
  }
  path(hair,null,0,-18,-13,-22,-37,'Q',-22,-46,-13,-45,'Q',-2,-56,12,-49,20,-46,17,-44,'Q',23,-40,17,-16,15,-31,11,recede?-38:-35,8,recede?-43:-43,-1,recede?-44:-35,-10,recede?-41:-32,-14,-34,-16,-15)
  line('#b7b4a75b',1.4,-19,-34,-17,-41,-12,-43)
  line('#b7b4a75b',1.2,-8,-46,'Q',-3,-50,8,-48)
  back();back();back()
 }
 function council(c,p,b,tilt){
  set(c)
  let u=swing(p),a=tilt?u*.45:0
  shift(240,186,b?0:a,tilt?1.19:1)
  rect(grad(-320,-130,290,20,'#777862','#c1b793','#cfc6a7','#979678'),-420,-350,840,650)
  for(let x=-360;x<420;x+=80){
   rect('#635b4457',x,-350,1,420)
   rect('#ddd4b281',x+1,-350,2,420)
   for(let y=-300;y<45;y+=99)oval('#4c462ecc',x+5,y,1,1.2)
  }
  if(tilt){
   for(let x of [-190,124]){
    rect('#4a4d42',x,-310,64,420)
    rect('#e7e4c7',x+7,-310,50,363)
    for(let i=0;i<40;i++){rect('#acb19f',x+7,-270+i*8,50,4);rect('#797f7266',x+7,-267+i*8,50,2)}
    rect('#4c5146',x+30,-300,2,340)
   }
   rect('#535242',-78,-231,142,94)
   rect('#ddd5b9',-74,-227,134,86)
   rect('#7b8d81',-65,-219,116,70)
   fill('#566456',-65,-149,-65,-178,-39,-199,-2,-174,22,-191,51,-163,51,-149)
   fill('#c9ccb4',-65,-149,-33,-161,0,-156,51,-159,51,-149)
  }else{
   rect('#39352a',-141,-240,282,116)
   rect('#4a584e',-137,-240,274,112)
   rect('#c2c2a6',-140,-127,280,5)
   rect('#c8c5a7',70,-132,25,5)
   for(let n=0;n<9;n++)line('#c0c0ab45',1,-80+n*20,-174,-66+n*20,-176)
  }
  rect('#745a41',-370,-22,740,193)
  rect('#463d2e',-370,-24,740,6)
  let arm=q=>swing(limit((swing(q)-.1)*1.26)/2)
  if(!tilt){
   for(let i=0;i<4;i++)officeMan(-173+115*i,3,.87,0,b?arm(p+i*.095-.14):0,[2,1,3,2][i],p+i*.22,i===0||i===2)
   rect(grad(0,-4,0,18,'#977b57','#533c2c'),-300,0,600,38)
   for(let i=0;i<2;i++)officeMan(i?158:-158,114,1.03,0,b?arm(p+i*.16-.18):0,i+1,p+.4*i,i===0)
  }
  officeMan(tilt?22:0,tilt?114:123,tilt?1.5:1.25,b?a:0,tilt?0:arm(p),0,p)
  let y=tilt?78:90
  rect('#b59162',-400,y,800,25)
  rect('#69493a',-400,y+17,800,185)
  for(let j=0;j<50;j++)rect(j%4?'#3828182b':'#eeddab36',-400+(j*47)%650,y+19+j*2,85+j,1)
  line('#413120',3,-390,y+25,390,y+25)
  for(let x of [-169,2,172]){
   if(tilt&&x!==2)continue
   fill('#4e3728',x-39,y+10,x+37,y+10,x+44,y+13,x-42,y+13)
   fill('#ebe6ce',x-42,y+10,x+41,y+10,x+37,y-13,x-37,y-13)
   let name=x<0?'山田':x===2?'田中':'山本'
   for(let i=0;i<2;i++){
    shift(x+i*18-9,y-2)
    let pen=(...a)=>line('#514838',1.32,...a)
    pen(0,-6,0,name[i]==='田'||name[i]==='山'?5:6)
    if(name[i]==='山')pen(-5,-3,-5,5,5,5,5,-3)
    if(name[i]==='田'){pen(-5,-5,5,-5,5,5,-5,5,-5,-5);pen(-5,0,5,0)}
    if(name[i]==='中')pen(-5,-3,5,-3,5,3,-5,3,-5,-3)
    if(name[i]==='本'){pen(-5,-3,5,-3);pen(-6,4,-1,-3,1,-3,6,4);pen(-3,3,3,3)}
    back()
   }
  }
  back()
 }
 add('Staging','Whose hand catches your eye?','You can put the man leading a meeting right in the middle and still lose him in a show of hands. What his neighbors do helps decide whose hand you see first.','Staging for a single action','Centered composition','Staging means arranging people and movement for the viewer. In A every other hand stays down. In B the leader has the same seat and makes the same gesture. Try picking out his fingers in the vote.',42,6,'A spoof of a children’s morning show treats political loyalty as a lesson for the family. Four matching red shirts gather on the left. See how easy it is to find the taller host behind them.',(c,p,b)=>council(c,p,b,false),.47)
 add('Dutch angle','Did he lean or did the room tip?','Check the window frames. When the whole view turns, the room seems to go over with the man at the desk.','Dutch angle','Body lean','A Dutch angle means the camera rolls to one side. Even the nameplate tips in A. In B the man bends at the waist, as if trying to see past somebody.',35,32,'An older man with a fried shrimp on his head sings into a microphone. Compare the slant of the huge letters behind him with the level line of small print below. The two layers give you different ideas of upright.',(c,p,b)=>council(c,p,b,true),.5)
 function road(c,p,b,parking){
  set(c)
  let u=swing(p)
  let D=parking?12:b?4:4+21*u,sz=parking?37:86+39*u,
  pitch=parking?.91:0,s=sin(pitch),co=cos(pitch),
  f=(x,y,z)=>{
   let k=(parking&&!b)?sz:sz*D/(D+co*z-s*y)
   return [240+x*k,(parking?169:136)+((parking?0:1.13)-y*co-z*s)*k]
  }
  function plane(color,...xyz){fill(color,...xyz.flatMap(v=>f(...v)))}
  function floor(color,x,z,w,h,y=0){plane(color,[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h])}
  function facade(color,x,y,z,w,h){plane(color,[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z])}
  function side(color,x,y,z,w,h){plane(color,[x,y,z],[x,y,z+w],[x,y+h,z+w],[x,y+h,z])}
  rect(grad(0,0,0,320,'#d9d6b9','#c2c4ad','#767668','#585951'),0,0,480,320)
  if(!parking){
   for(let i=-4;i<5;i++){
    let x=i*6,z=27+(i*i)%5
    facade(i%2?'#939584':'#adaf9c',x,0,z,5.8,5+(i*i)%3)
    for(let j=0;j<4;j++)for(let k=0;k<3;k++)facade('#737e73',x+.3+j*1.35,.9+k*1.5,z,1,.87)
   }
   for(let z=25;z>0;z-=4){
    floor('#40443a',-5.4,z,10.8,4,4.6)
    facade('#767765',-5.4,3.74,z,10.8,.89)
    floor('#575d4f',-5.4,z,10.8,.72,3.74)
    floor('#f6eed1',-.7,z,1.4,.39,3.7)
    facade('#292f29',-4.2,0,z,.85,3.74)
    side('#87856d',-3.35,0,z,.84,3.74)
    facade('#8b8c78',3.35,0,z,.85,3.74)
    side('#313831',3.35,0,z,.84,3.74)
    facade('#695a36',3.35,.26,z,.85,.4)
    facade('#c8a553',-4.2,.26,z,.85,.4)
   }
  }
  floor(grad(0,0,0,320,'#9a9984','#76776b','#535951'),-22,parking?-10:-3,44,31)
  for(let j=0;j<300;j++){
   let x=(j*2.774)%15-7.5,z=(j*1.366)%16-(parking?8:2.6)
   floor(j%2?'#e6ddc123':'#201d151c',x,z,.06+(j%7)*.045,.024+(j%3)*.01)
  }
  if(parking){
   for(let i=-3;i<=3;i++)floor('#d1cbb2',-9,i*4.15-1.85,18,.065)
   for(let x of [-5,5])floor('#d1cbb2',x,-9,.065,18)
   floor('#4e5d54',-7.8,-8,2.6,16)
   for(let x of [-1.7,1.7]){
    floor('#cbb783',x,-9,.1,18)
    for(let j=-4;j<4;j++){

     floor('#655f51',x*2-.8,j*4.15+1.97,1.6,.26)
     facade('#a29e80',x*2-.8,0,j*4.15+1.97,1.6,.13)
     floor('#d8d1aa',x*2-.8,j*4.15+1.97,1.6,.26,.13)
    }
   }
  }else{
   for(let x of [-3,3])floor('#c5c4ab',x,-2.8,.094,23)
   for(let z=0;z<20;z+=3)floor('#d3b96e',-.036,z,.072,1.4)
  }
  if(!parking){
   for(let z=21;z>0;z-=4){
    for(let x of [-3.9,3.6]){
     facade('#a94f33',x,1.63,z,.48,.83)
     facade('#d8d1b9',x+.06,1.91,z,.36,.48)
     facade('#6b6054',x+.12,2.12,z,.25,.06)
     facade('#6b6054',x+.12,2.24,z,.18,.07)
    }
   }
   for(let i=0;i<29;i++){
    let x=(i*1.334)%6-3,z=i*.194
    floor('#bdb59738',x,z,.12,.015)
    floor('#bdb59738',x+.21,z+.04,.24,.018)
   }
  }
  function van(x,z,body,shadow){
   const dark='#2b3534',glass=grad(100,80,146,260,'#52605c','#a6aa90','#4f605c'),
   front=(col,X,Y,W,H,Z=0)=>facade(col,x+X,Y,z+Z,W,H),
   top=(col,X,Z,W,L,H)=>floor(col,x+X,z+Z,W,L,H),
   dir=x>0?-1:1
   top('#15191755',-1.21,-.25,2.08,3.72,.01)
   top('#191912ab',-.83,.02,1.66,3.43,.01)
   for(let q of [-1,1])front('#23241d',q*.65-.115,0,.23,.5,.3)
   side(shadow,x+dir*.8,.25,z,3.41,1.3)
   side(dark,x+dir*.8,.94,z+.45,2.8,.56)
   for(let j=0;j<3;j++){
    side('#858e7b',x+dir*.8,.99,z+.54+j*.9,.8,.46)
    side('#3a4440',x+dir*.8,.99,z+.54+j*.9,.8,.16)
    side('#d0c8ae',x+dir*.8,.84,z+.55+j*.9,.25,.044)
   }
   front(shadow,-.8,.19,1.6,1.19,.19)
   front(body,-.8,.22,1.6,.68)
   top(body,-.8,0,1.6,.25,.9)
   plane(body,[x-.8,.9,z+.25],[x+.8,.9,z+.25],[x+.797,1.58,z+.46],[x-.797,1.58,z+.46])
   plane(dark,[x-.76,.91,z+.25],[x+.76,.91,z+.25],[x+.74,1.52,z+.46],[x-.74,1.52,z+.46])
   plane(glass,[x-.72,.97,z+.28],[x+.72,.97,z+.28],[x+.70,1.49,z+.45],[x-.70,1.49,z+.45])
   for(let q of [-1,1]){
    let v=q*.37
    front('#35403d55',v-.12,1.045,.24,.198,.37)
    front('#35403d55',v-.18,.98,.36,.14,.35)
   }
   front('#303732',-.024,1.36,.048,.13,.43)
   front('#242a26',-.1,1.335,.2,.06,.43)
   front('#526053',-.09,1.342,.18,.043,.43)
   plane('#e9ecd940',[x-.64,.97,z+.28],[x-.45,.97,z+.28],[x-.08,1.49,z+.45],[x-.27,1.49,z+.45])
   for(let X of [-.635,.03])front(dark,X,.967,.59,.027,.27)
   front(dark,-.72,.57,1.44,.23)
   front('#e6e2cc63',-.79,.844,1.58,.026)
   front('#77786c',-.39,.61,.78,.03)
   front('#77786c',-.39,.68,.78,.03)
   front('#ddd5be',-.05,.646,.1,.075)
   for(let q of [-1,1]){
    front('#ebe6cb',q*.56-.118,.59,.236,.176)
    front('#ffffff8a',q*.56-.118,.69,.236,.046)
    front('#c78942',q*.704-.032,.59,.064,.17)
    front(shadow,q*.82-.054,.916,.108,.07,.32)
    front(dark,q*.896-.09,.947,.18,.127,.32)
   }
   front(shadow,-.8,.24,1.6,.214)
   front(dark,-.79,.29,1.58,.118)
   front('#cdb05d',-.16,.25,.32,.17)
   for(let j=0;j<4;j++)front('#544e36',-.115+j*.06,.285,.036,.074)
   if(!parking)return
   top(body,-.797,.46,1.594,2.97,1.58)
   for(let i=-2;i<3;i++)top('#514d3f30',i*.224,.65,.028,2.58,1.58)
   top('#ece7c364',-.78,.47,.062,2.93,1.58)
  }
  if(parking){
   for(let i of [0])van(-3.38,i*4.15-1.57,'#909580','#4d5549')
   for(let i of [1,-1])van(3.38,i*4.15-1.57,'#ac886c','#5f4634')
   van(0,2.42-6.64*u,'#e4dec2','#898778')
  }else{
   van(1.07,6.2,'#b7c0ad','#637061')
   van(-1.07,0,'#e1dabc','#807e68')
  }
 }
 add('Perspective compression','Why does the second van seem to catch up?','Both views make the nearest van grow by the same amount. Backing away while magnifying the view makes the far van grow much faster.','Perspective compression','Digital zoom','In A we move back and narrow the view. Now the extra distance to the second van matters less. Compare the widths of the two windshields. In B we enlarge a fixed view, so their proportions stay the same.',5,18,'A small traveler keeps returning to an indoor playground in a dream. Compare the ceiling lights at the front of the aisle with those behind the many-legged machine. The difference makes the room look long.',(c,p,b)=>road(c,p,b,false),.5,5)
 add('Orthographic projection','Does looking down always give you a map?','Height alone can leave the far end of a car park looking much narrower than the near end. It depends on how the view handles distance.','Orthographic projection','High-angle perspective','In A parallel lines stay parallel and distance never shrinks the white van. That is an orthographic view. In B the yellow lines converge and the same van seems to grow as it approaches.',7,18,'A dream puts a man inside a burning house and leaves the player without a controller. With the roof gone you can see ice and flames on opposite sides of a partition. Follow the long walls and judge how close the rooms look to a map.',(c,p,b)=>road(c,p,b,true),.07,6)
}


group('Editing and TV')
{
  const ink='#292923',milk='#f7eed8',tan='#bb7954',peat='#4d4739',wine='#892f22',green='#35564c'
  function reel(scene){
    let layer
    return (c,p,b)=>{
      const w=Math.PI*2*p, wave=(1-Math.cos(w))/2, lift=Math.sin(w)
      function group(x,y,s,r,fn){
        c.save()
        c.translate(x,y)
        c.scale(s,s)
        c.rotate(r)
        fn()
        c.restore()
      }
      function box(col,x,y,d,h){ c.fillStyle=col;c.fillRect(x,y,d,h) }
      function oval(col,x,y,u,v,r=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,u,v,r,0,7);c.fill()}
      function path(col,d,t=0){
        let q=new Path2D('M'+d)
        if(t){ c.strokeStyle=col;c.lineWidth=t;c.stroke(q) }
        else{ c.fillStyle=col;c.fill(q) }
      }
      function type(str,x,y,size,col=ink,weight=700,font='Arial,sans-serif'){
        c.fillStyle=col;c.font=weight+' '+size+'px '+font;c.fillText(str,x,y)
      }
      function grad(x,y,i,j,...tones){
        let g=c.createLinearGradient(x,y,i,j)
        tones.forEach((t,a)=>g.addColorStop(a/(tones.length-1),t))
        return g
      }
      function rub(x,y,a,d,n){
        for(let k=0;k<n;k++){
          let u=x+(k*113.17%a),v=y+(k*19.67%d)
          box(k%2?'#f3ead125':'#312c2027',u,v,1+((k*13)%8),.5+k%3*.27)
        }
      }
      function wall(){
        box(grad(0,0,0,320,'#978b75','#cec7ad','#706750'),-200,-60,910,480)
        for(let i=-2;i<8;i++) for(let j=0;j<7;j++){
          let x=i*96,y=j*51
          box((j+i*3)%4?'#f5ecd820':'#645a4912',x,y,95,50)
          box('#514e4244',x,y,95,1)
          box('#4a4d4037',x,y,1,50)
        }
        rub(-95,0,700,310,430)
        box('#565847',-110,231,812,5)
        box('#5e6b58',-110,237,812,83)
        path('#37393141','-80 -20H520V38L-40 165')
      }
      function tracks(){
        box(grad(0,0,0,230,'#8b9d98','#f2d9a9'),-90,-90,780,450)
        for(let i=0;i<13;i++){
          let x=i*51-46,y=66+(i*43)%57
          box(i%3?'#a7987a':'#837e6d',x,y,57,134)
          box('#54574c',x-3,y-3,63,4)
          box('#caba97',x+5,y+5,49,28)
          for(let j=0;j<4;j++) box('#565c52',x+9+j*11,y+8,8,21)
          box('#54584a',x+8,y-21,1,21)
          box('#464e46',x+3,y-19,13,1)
        }
        for(let x=-50;x<600;x+=210){
          box('#5f6155',x+119,-12,9,240)
          box('#b6ad8e',x+120,0,2,200)
          for(let j=1;j<4;j++){
            path('#575643',x+' '+(j*14-12)+'q102 37 210 0',1.5)
            box('#353d38',x+88,22+j*6,65,4)
          }
        }
        box('#534f41',-60,208,630,130)
        for(let k=0;k<4;k++){
          box('#282924',-60,216+k*15,600,9)
          box('#af9e7c',-60,216+k*15,600,1.5)
        }
        box('#bcb192',-60,267,630,95)
        for(let x=-50;x<540;x+=34){
          path('#7f705e',x+' 267l'+(x-240)*.25+' 56',1)
        }
        box('#c69a47',-80,279,665,17)
        for(let i=0;i<68;i++)for(let j=0;j<2;j++) oval('#946e35',i*8,284+j*7,2,1.4)
        rub(0,270,480,58,96)
      }
      function train(z=1){
        group(240,150,z,0,()=>{
          c.translate(-240,-150)
          tracks()
          let start= -62 + p*815
          for(let j=0;j<4;j++)group(start-j*540,0,1,0,()=>{
            box('#272b28',-547,86,30,122)
            box('#393930',-490,34,465,10)
            for(let k=0;k<2;k++){
              box('#2d302a',-473+k*310,190,114,37)
              for(let m=0;m<2;m++)oval('#181b18',-450+k*310+m*70,221,14,15)
            }
            path(grad(0,34,0,221,'#625e50','#d0c3a6','#aead96','#cdbd98','#948260'),'-527 203V55Q-525 37 -499 37H-5Q8 39 8 58V201Z')
            box('#39574d',-527,138,535,28)
            box('#a85332',-527,167,535,9)
            box('#555142',-527,196,535,11)
            for(let k=0;k<8;k++){
              let x=-513+k*63
              if(k%3===1){
                box('#635c50',x-2,57,60,139)
                box('#b0a489',x,59,56,135)
                box('#354f47',x,138,56,28)
                box('#a5522f',x,167,56,9)
                box('#47483e',x+27,59,2,135)
              }
              box('#514e40',x+2,69,52,61)
              box(grad(0,73,0,129,'#202c2a','#455349','#827a61'),x+4,71,48,57)
              if(k%3===1)box('#bcae8e',x+25,68,6,62)
              else if((k+j)%5){
                c.save()
                c.beginPath()
                c.rect(x+4,71,48,57)
                c.clip()
                group(x+16+((j*13+k*4)%22),98+((k*11+j)%13),.81+(k%3)*.08,(k-4)*.07,()=>{
                  path('#37372f','-6 -4Q-3 -13 6 -8L8 -2L11 3L8 4L8 9L4 9L4 13Q16 14 19 31H-21L-18 19Q-12 12 -6 12L-4 8L-7 4Z')
                  if(k%2)path('#393833','-6 1L-10 12L3 14L0 2')
                })
                c.restore()
              }
              box('#cfbf8b',x+8,76,36,2)
              path('#d9e0cc32',(x+27)+' 72h17l-22 54h-16z')
              box('#817f68',x+2,88,51,2)
            }
            box('#334438',-11,53,19,123)
            box('#e2ba73',-5,144,13,11)
            type('124 – 20',-322,187,10,ink)
            box('#686755',-52,48,21,16)
            box('#2a322b',-50,50,17,12)
            box('#e6da9e',-45,53,7,6)
            box('#f0e5c74f',-512,38,499,4)
            for(let h=0;h<9;h++){
              box('#463e2d42',-518+h*61,52,1,139)
              box('#ece5c031',-517+h*61,52,1,139)
              box('#f6e6bf5c',-518+h*61,54,55,5)
              box('#574831',-516+h*61,164,6,1)
            }
            rub(-526,177,508,20,82)
          })
        })
        path('#36342142','0 0H480V22L0 89Z')
        path('#45484033','0 129L480 182V198L0 146')
        box('#49473a',-20,-15,550,20)
        path('#443f36','-4 0H82L-2 40')
      }
      function staff(second=false,talk=false){
        let u=second?-.7:1
        group(235+u*8*lift,139+3*Math.sin(2*w),1,.018*lift,()=>{
          if(second)c.scale(-1,1)
          path(grad(-110,70,108,200,second?'#675d46':'#858b7f',second?'#ab8e61':'#e1dcc7',second?'#564533':'#7a8276'),'-169 240Q-155 140 -133 115Q-128 106 -48 75L-31 62L39 58L69 77Q125 89 131 122L160 221Z')
          path('#393c3266','-168 222L-126 119L-114 156L-90 186L-112 175L-73 232M-109 117L-40 139L-70 94M125 114L87 194L132 150L110 172L154 207')
          path('#404233','-129 108L-71 83L-57 99L-117 118M67 80L115 96L122 110L70 98')
          oval('#bc9755',-71,98,5,3)
          path(grad(-41,68,39,92,'#7f4935','#b6764c','#8a4830'),'-42 17L34 26L42 80L15 119L-50 81')
          path('#603e30','-36 24L38 28L35 85L1 98L-28 60')
          path('#353d3b','-5 109L38 100L32 123L49 225L3 225L14 128')
          path('#85826f','-5 109L21 127L20 138L13 132')
          path('#ede4cc','-59 67L-41 57Q-33 91 16 108L-16 138ZM19 109L36 85L36 63L51 73L54 122')
          box('#46493c',63,144,53,19)
          box(milk,65,146,49,15)
          if(second)group(115,0,1,0,()=>{c.scale(-1,1);type('MORI',9,158,11)})
          else type('ITO',73,158,11)
          group(0,19,1,.073*u*lift+(talk?.045*Math.sin(w*4):0),()=>{
            c.translate(0,-19)
            path('#292921','-62 -43Q-42 -92 27 -75Q65 -71 63 -19L56 18L-38 58L-55 48L-51 42L-65 35L-61 30L-71 9')
            path(grad(-44,40,62,9,'#825039','#c0875f','#dfa778','#edbd8b'),'-43 -46Q-26 -72 28 -64Q56 -58 60 -29L57 -9L62 6L56 29L53 55L43 73Q39 78 18 77L-10 66L-37 41L-49 15Z')
            path('#854b36a1','-47 -34L-20 -31L-29 5L-21 17L-17 42L16 72L-5 65L-36 46M37 -8L30 17L42 24L24 21L24 32L10 46L15 37L8 33L-11 6L6 7')
            path('#373025','-63 -41L-8 -58L-33 -24L-35 18L-42 17L-51 -3')
            path(tan,'-44 2Q-64 -12 -58 12L-48 29Q-41 35 -37 27')
            path('#8c523b','-54 7Q-50 -2 -44 14L-49 18L-43 23',2.5)
            path('#955c40','36 -9L49 15L43 20L36 19L32 23L24 19L29 17L34 19')
            path('#edc49a','36 -9L45 13L33 16')
            for(let i=0;i<2;i++)group(i?49:9,-3,i?.68:1,i?-.08:.06,()=>{
              let open=Math.max(.04,Math.min(1,Math.abs(p-(second?.64:.36))*42))
              path(ink,'-19 -8Q-15 -17 15 -11L16 -7L-9 -10Z')
              c.scale(1,open)
              path('#ded0ac','-14 1Q-4 -6 12 0Q7 6 -14 1')
              oval('#443b2c',4+lift*4,0,4.3,3.4)
              oval('#eed4a5',5+lift*4,-1,.9,.9)
              path('#523b2b','-15 1Q-6 -6 13 0',2)
              path('#995e43','-16 4Q-1 11 8 5',1)
            })
            if(!second){
              path('#312b22','-43 -6L-17 -4M24 -5Q30 -9 36 -6M-17 -8Q-14 17 9 11Q22 10 24 -7Q7 -11 -17 -8M36 -8Q39 12 51 9Q63 6 62 -9Z',2)
              path('#eff1d944','-14 -7H-5L4 11H-2M39 -8H44L50 8H46')
            }else{
              path('#5d4432','20 26L42 25L51 33L24 30L7 38Z')
            }
            let vowel=talk?Math.pow(Math.sin(w*6),2)*9:1
            path('#573126','11 37Q23 32 46 35Q33 '+(36+vowel*2)+' 11 37')
            path('#ac684a','19 '+(40+vowel)+'q9 4 20 0',2)
            path('#945d42','16 26l-10 9l-2 6M-16 47L-1 59M44 30L50 39',1.1)
            for(let i=0;i<67;i++){
              let x=-11+(i*17%57),y=48+(i*13%17)+x*.1
              box('#694d3a55',x,y,.8,1.6)
            }
            if(!second){
              path(grad(-24,-97,-4,-29,'#5b5f54','#343e3b','#252d2a'),'-65 -29Q-87 -57 -85 -69L-47 -95Q19 -119 72 -91L87 -75L66 -50L60 -31L-37 -16Z')
              path('#ab8b57','-64 -31L-28 -36Q32 -53 65 -48L65 -43Q16 -46 -32 -30L-64 -26')
              path('#24241f','-40 -21Q8 -45 63 -41L95 -36Q89 -17 -2 -20Z')
              path('#5e5844','-19 -23Q39 -30 86 -31L34 -24')
              oval('#bf9857',20,-63,13,14)
              oval('#63563c',20,-63,10,10)
              path('#ceae6b','-2 -65H42L28 -61L20 -54L11 -61')
              oval('#b99865',-49,-29,4,4)
              path('#42281830','-29 -22L59 -22L58 -5L-26 -2')
            }else{
              path('#3a352d','-65 -18Q-88 -57 -44 -78L-53 -80L-22 -83L-25 -89Q43 -102 64 -61L70 -45L27 -51L38 -58Q12 -56 -17 -28L-13 -39L-45 -6')
              path('#776859','-58 -24Q-34 -79 23 -75Q-17 -69 -58 -24M-57 -30L-35 -10L-39 13')
            }
          })
        })
      }
      function office(){
        wall()
        box('#544e3e',-5,-10,173,231)
        box('#d4cdb1',0,0,162,212)
        c.save()
        c.beginPath(); c.rect(0,0,154,203);c.clip()
        train()
        c.restore()
        path('#e5f3d532','18 0L55 0L9 204H0V100M76 0H86L39 204H31')
        box('#575447',0,98,163,10)
        box('#b7ab89',0,99,160,2)
        box('#584f3e',84,0,6,207)
        box('#696354',357,35,105,141)
        box('#e3dcc6',352,31,105,141)
        type('04',361,74,36,wine)
        type('APRIL',407,73,13,peat)
        for(let i=1;i<31;i++)type(i,360+(i+1)%7*13,96+Math.floor((i+1)/7)*16,9,(i+1)%7?ink:wine)
        box('#464236',352,27,105,6)
        path('#43342525','349 170L456 153L463 179')
      }
      function cup(){
        office()
        box(grad(0,169,0,320,'#a2774d','#d9b87b'),0,169,480,155)
        rub(0,173,480,147,193)
        for(let i=0;i<36;i++)box('#61392733',i*41%240,182+i*13%137,220,1)
        path('#4c392a66','242 239L0 272V320L282 266')
        oval('#96653d',259,250,105,22)
        oval('#483b2e',257,247,101,21)
        oval('#674338',258,242,99,17)
        path(grad(193,194,329,190,'#3d4942','#667c6a','#aaac83','#d9d2ab','#929474'),'190 121L201 230Q210 262 309 236L326 121Z')
        oval('#f0dec1',258,121,68,14)
        oval('#747356',258,122,64,11)
        oval('#666529',258,125,60,8)
        for(let i=0;i<13;i++)path('#303e37a8',(198+i*9)+' 155q'+(i%3*5)+' 22 3 59',2+i%3)
        for(let i=0;i<5;i++){
          let d=''+(214+19*i)+' 122'
          for(let j=1;j<19;j++) d+='L'+(214+i*19+Math.sin(j*.43+w*2+i)*j*1.7)+' '+(122-j*7)
          path(grad(0,122,0,5,'#fffce561','#fff7e300'),d,4+i*2)
        }
      }
      function board(){
        let x=4-236*wave
        group(x,0,1,0,()=>{
          wall()
          for(let j=-1;j<2;j++){
            let u=419*j
            box('#53513f',u+72,0,11,60)
            box('#53513f',u+381,0,11,60)
            box('#212922',u+44,53,381,140)
            box('#57574a',u+39,46,381,140)
            box('#242921',u+44,50,370,131)
            type('DEPARTURES',u+61,79,20,milk)
            type('TRACK   '+(j+2),u+329,76,13,'#dcac62')
            box('#938872',u+57,87,345,2)
            type('09.'+(54+j*3),u+60,121,26,'#c3cf98')
            type('10.'+(12+j*2),u+60,163,26,'#c3cf98')
            type('LOCAL',u+154,119,20,'#dfb889')
            type('EXPRESS',u+154,161,20,'#dfb889')
            for(let k=0;k<12;k++) box('#171e1838',u+54,91+k*7,206,2)
            if(!b&&j===0)delay(u+261,94)
            box('#595849',u+218,204,194,11)
            box('#c9c8a6',u+217,205,191,5)
            rub(u+51,47,365,136,120)
          }
        })
        let v=472-530*wave
        group(v,0,1,0,()=>{
          box('#22291e38',2,0,89,320)
          box(grad(-12,0,78,0,'#827d61','#d4c6a1','#bea783','#867354'),-16,0,78,320)
          box('#69593d',62,0,19,320)
          box('#41604e',-16,198,78,122)
          box('#2e4636',62,198,19,122)
          box('#515645',-7,46,55,86)
          type('2',4,110,52,milk)
          for(let i=0;i<3;i++)box('#5c4c34',-17,172+4*i,98,2)
          rub(-14,1,69,315,137)
        })
        if(b)delay(300,94)
        function delay(x,y){
          box('#261d18',x-3,y-4,153,87)
          box('#813823',x,y,147,79)
          type('DELAY',x+17,y+23,19,milk)
          type('7 min',x+16,y+65,40,'#fbe4ac')
          for(let k=0;k<18;k++)box('#54221445',x,y+k*4,147,1)
        }
      }
      function fares(){
        box(grad(10,0,432,246,'#819383','#b4b9a3','#7c8a7d'),0,0,480,320)
        for(let k=0;k<4;k++){
          oval('#515648',16+448*(k%2),15+287*(k>>1),6,6)
          box('#abaf96',11+448*(k%2),14+287*(k>>1),9,1)
        }
        box('#334035',27,25,426,48)
        type('TICKETS',47,58,26,milk)
        type('ADULT     /     ¥',322,56,16,'#d1c6a3')
        box('#565d4e',28,85,425,175)
        box('#33372d',34,90,412,163)
        for(let k=0;k<8;k++){
          let u=42+k%4*101,v=98+(k>>2)*79,on=b||k===2
          box('#161d17',u-4,v-3,101,78)
          box('#717466',u-2,v,93,70)
          v+=k===2&&wave>.85?5:0
          box(on?grad(0,v,0,v+65,'#fffbd7','#ffe492','#d09d52'):grad(0,v,0,v+65,'#969886','#767d71','#56594a'),u,v,89,63)
          box(on?'#ac7230':'#53594e',u+6,v+9,77,4)
          type([140,170,220,280,320,360,410,460][k],u+15,v+48,32,'#383826')
          box(on?'#fffce8':'#909284',u,v+1,89,2)
        }
        box('#626551',58,276,220,30)
        box('#303128',62,277,212,23)
        box('#1b201b',68,284,200,9)
        rub(0,12,480,300,240)
        let hand=145+178*(1-wave)
        group(294+(1-wave)*85,hand,1,-.34,()=>{
          path('#38281859','-27 -8Q-46 1 -32 97L-49 162L15 256L36 138L-9 41')
          path(grad(-20,52,99,39,'#80452f','#ce8961','#edb17a','#bd825d','#86523c'),'-19 108L-17 16Q-15 -16 9 -10Q22 -8 20 21L18 88Q39 75 52 95Q73 92 82 112Q111 109 111 137L120 261H-43L-42 149Z')
          path('#ecc293','-8 17Q-11 -3 3 -3Q16 -4 15 16Q5 22 -8 17')
          path('#a06244','-10 22Q5 28 17 21M-12 59Q4 66 16 59M-12 65Q-2 69 12 65M19 88L16 112M53 95L49 114M82 112L76 128',1.6)
          path('#76412777','-17 29L-10 87L4 118L-18 106L-6 129L-42 167L-40 145L-21 109')
          group(-24,123,1,-.42,()=>{
            path('#b67249','-8 101Q-7 72 -19 50L-36 13Q-42 -10 -18 0Q-7 5 6 32L22 42')
            path('#dfac7c','-29 6Q-21 3 -15 11L-11 23L-26 27Z')
          })
        })
      }
      function fish(){
        let bend=Math.sin(w*4)*9
        path(grad(0,-56,0,58,'#525a49','#33413d','#a2a894','#e6dcc1','#907e58'),'112 -16L169 '+(-53+bend)+'L152 0L168 '+(49+bend)+'L106 14Q-24 103 -149 20L-160 6L-150 1L-156 -4Q-61 -87 112 -16')
        path('#47554a','-70 -45L-27 -76L-7 -42M22 -39L75 -56L71 -24M-88 9L-40 33L-50 9')
        path('#d6c499','-120 14Q-89 -4 -92 -31M-83 2Q10 -23 117 0',1.7)
        for(let j=0;j<126;j++){
          let x=-77+(j*19)%147,y=((j*7.41)%53)-33
          oval(j%3?'#ffefd03d':'#2739314a',x,y*(1-x/176),3,1,-.3)
        }
        path('#574837','-96 -30Q-78 -11 -96 27M-150 2L-126 11',2)
        oval('#d5b76f',-126,-5,13,12)
        oval('#19201b',-126,-5,9,9)
        oval(milk,-130,-9,3,3)
        path('#384638','-87 -31L-73 -19L-62 -35L-47 -22L-38 -38L-23 -27L-12 -40L4 -28L17 -35L29 -22L46 -28L55 -17L68 -23L82 -13',5)
      }
      function lost(){
        box(grad(0,0,160,320,'#8e6547','#c69b67','#845431'),0,0,480,320)
        for(let k=0;k<82;k++){
          let h=(k*83)%317
          path(k%2?'#51352232':'#fff3b828','0 '+h+'q190 -7 480 1',k%4*.48+.5)
        }
        rub(0,0,480,320,260)
        group(0,0,1,0,()=>{
          box('#47332a7a',22,24,285,50)
          box('#ded6b3',17,15,285,50)
          box('#304f46',21,19,277,42)
          type('LOST PROPERTY',31,49,24,milk)
          type('04',267,48,18,'#d8b575')
        })
        if(b&&p>.51){
          oval('#47302166',225,195,138,119)
          oval('#303e37',265,180,130,130)
          oval('#a3a68a',265,180,127,127)
          oval('#4c5045',265,180,122,122)
          oval('#adab8d',265,180,115,115)
          for(let j=0;j<4;j++)group(265,180,1,j*1.57,()=>{
            box('#67634e',-6,-117,12,117)
            oval('#252c28',0,-107,4,4)
          })
          group(265,180,1.04,w*1.6,()=>{
            for(let j=0;j<5;j++)group(0,0,1,j*Math.PI*2/5,()=>{
              path('#3f433a','2 -4Q-30 -32 -17 -93Q13 -119 48 -90Q48 -33 8 -4')
              path('#838b76','-16 -84Q29 -112 48 -90Q44 -49 12 -26')
            })
            oval('#aba382',0,0,29,29)
            oval('#4d574d',0,0,24,24)
            oval('#2e352d',0,0,9,9)
          })
          for(let j=0;j<28;j++)group(265,180,1,j*Math.PI/14,()=>{
            box('#3f433b',-.5,-121,2,109)
            box('#e4dcbb',0,-121,1,109)
          })
          oval('#484e46',265,180,33,33)
          oval('#b6af94',265,180,31,31)
          oval('#666955',265,180,27,27)
          type('AC',251,187,19,milk)
          return
        }
        oval('#4b312479',242,195,166,50,-.1)
        group(231,174,1.1,-.09,fish)
        let ty=Math.min(1,Math.max(0,(p-.26)*4))
        group(260,412-216*ty,1,-.13+(.9-ty)*.21,()=>{
          box('#3c2a1c55',7,10,182,100)
          box('#e5dab3',0,0,181,98)
          box('#bfad86',5,5,171,88)
          box('#f5eacc',6,6,169,86)
          type('ITEM  017',14,35,18,peat)
          box('#9a906d',17,45,146,1)
          type('Mackerel',19,75,26,ink)
          if(p>.65)group(136,33,1,.16,()=>{
            oval(wine,0,0,27,27)
            oval('#f5eacc',0,0,24,24)
            type('IN',-15,9,26,wine)
          })
        })
        if(!b){
          let r=Math.max(0,1-Math.abs(p-.65)*6)
          group(398,225,2.3-r*1.3,.65-.61*r,()=>{
            c.translate(177*(1-r),-16-110*(1-r))
            oval('#533b2877',-27,15,54,47)
            oval('#623325',0,0,49,49)
            oval('#925438',0,0,45,45)
            oval('#552e21',0,-4,36,36)
            oval('#713c2b',0,-8,30,30)
            path(grad(-60,0,40,0,'#9f5b3a','#e7b681','#bd7d58'),'151 -84L95 -62Q38 -93 -18 -60L-58 -29Q-72 -9 -46 4L-11 -24Q17 -40 36 -28L12 4L-27 20Q-44 33 -25 48Q0 62 55 35L171 13')
            path('#edc08e','-27 29L-6 21L4 38L-15 48Q-31 45 -27 29')
            path('#934f39','-28 -53Q8 -65 36 -43M11 10L27 25M17 6L31 17',1.4)
            path('#444e48','110 -88L137 32L214 10V-115')
            path('#d7d2b6','100 -81L109 -83L134 28L119 31')
          })
        }
      }
      function interview(){
        office()
        staff(false,true)
        group(61,334,1,.33+wave*.13,()=>{
          box('#262825',-12,-137,24,154)
          oval('#262824',0,-135,30,40)
          oval('#393c33',-3,-139,26,34)
          for(let i=0;i<10;i++)box('#21261f',-19,-162+i*5,38,1)
          box('#e3d6ba',-32,-107,64,41)
          type('N 4',-20,-77,25,wine)
        })
      }
      if(scene===0){
        function exterior(){train()}
        let mix=b?Math.max(0,Math.min(1,(p-.33)/.34)):+(p>=.5)
        if(mix<1){office();staff()}
        if(mix===1)exterior()
        else if(mix>0){
          let old=c
          if(!layer||layer.width!==old.canvas.width||layer.height!==old.canvas.height){
            layer=old.canvas.ownerDocument?old.canvas.ownerDocument.createElement('canvas'):new old.canvas.constructor(old.canvas.width,old.canvas.height)
            layer.width=old.canvas.width
            layer.height=old.canvas.height
          }
          c=layer.getContext('2d')
          c.setTransform(old.getTransform())
          exterior()
          c=old
          c.save()
          c.globalAlpha=mix
          c.drawImage(layer,0,0,480,320)
          c.restore()
        }
      }
      if(scene===1){
        if(p<.5)train()
        else if(b)train(1.86)
        else cup()
      }
      if(scene===2){
        interview()
        let n=Math.min(1,p*7,(1-p)*7)
        group(-469*(1-n)**3,0,1,0,()=>{
          path('#1c261f77','16 238H465L450 305H16')
          path(b?'#29453e':'#852e21','14 231H462L447 299H14')
          box('#dec49a',14,231,4,68)
          if(!b){
            type('Ito',32,278,36,milk)
            box('#e4b594',103,241,1,46)
            type('Station attendant',127,275,29,milk)
          }else{
            type('STAMINA',34,275,24,milk)
            let k=8-Math.floor(p*7)
            for(let j=0;j<8;j++)box(j<k?'#f0d092':'#182f2a',173+j*33,247,27,36)
          }
        })
      }
      if(scene===3)board()
      if(scene===4)fares()
      if(scene===5)lost()
      if(scene===6){
        for(let k=0;k<2;k++){
          if(b&&(p>=.5)!==!!k)continue
          c.save()
          if(!b){
            c.beginPath()
            c.rect(240*k,0,240,320)
            c.clip()
          }
          if(k)train()
          else wall()
          group(b?240:109+262*k,154,b?1.85:1.16,0,()=>{
            c.translate(-235,-139)
            staff(!!k,k?p>=.5:p<.5)
          })
          c.restore()
        }
        if(!b)box('#262620',237,0,6,320)
      }
      if(scene===7){
        group(240,175,1.16,.022*lift,()=>{
          c.translate(-263,-149)
          interview()
        })
        let u=233+10*lift,v=170+4*Math.sin(w*2)
        if(b){
          for(let i=0;i<8;i++)for(let j=0;j<8;j++){
            let tones=['#292921','#8b5535','#c28659','#ac7956','#d0a473','#e3ad78','#594332']
            let map=['00000000','00066006','06133143','01316166','03245555','01322354','06133362','01333433']
            let tile=Number(map[j][i])
            box(tones[tile===3&&lift>.3?4:tile],u-80+i*20,v-78+j*20,21,21)
          }
        }else oval('#305d76',u,v,94,94)
      }
    }
  }
  add('Hard cut',
    'How long does it take to leave the station office?',
    'One frame can take us all the way to the platform. A slower change lets us see the attendant and the train in the same patch of light.',
    'Hard cut','Cross-dissolve',
    'Stop halfway and step back once. The hard cut gives the attendant one last clear frame. In the cross-dissolve the windows of the train are already showing through his face as the office fades away.',
    65,75,'In this music video a small figure sits beside a curtain. The song describes going back to sleep to finish a dream. Watch for the cut from the room to a distant playground. The cut makes me wonder whether the whole trip takes place in a dream.',
    reel(0),.5,4)
  add('Smash cut',
    'Where did all that speed go?',
    'A passing train sets up an expectation of more movement. Cut to tea cooling in the office and even a wisp of steam looks terribly slow.',
    'Smash cut','Continuity cut',
    'Both pictures change in an instant. A smash cut uses the shock of the change to make a point. The continuity cut takes us closer to the carriage and lets us keep following it to the right.',
    25,222,'Two riders compete on a moonlit road. We get close enough to see their eyes, then the film leaves us outside a garage in daylight. After all that effort to get ahead, neither rider gets a victory shot.',
    reel(1),.61,4)
  add('Lower third',
    'Is the strip across his shirt for a viewer or a player?',
    'A news caption tells us who is speaking. A game meter invites us to worry about how much longer he can keep it up.',
    'Broadcast lower third','Status HUD',
    'A lower third is a graphic near the foot of a television picture. Here it introduces Ito and his job. HUD means heads-up display. It lets a player check something like stamina while keeping the action in view.',
    20,162,'A driver confronts a man blocking the road in this spoof news report. The program offers four choices like a quiz show. Later the red headline can be translated as “Revived and sentenced to death.” Look at how little room the station needs to report two such improbable developments.',
    reel(2),.63,4.5)
  add('Diegetic interface',
    'Can the pillar hide the delay notice?',
    'A sign on the platform can slip behind a pillar. A message pinned to your screen stays in sight wherever you look.',
    'Diegetic display','Screen-space HUD',
    'Follow the seven-minute delay. A diegetic display belongs to the place we see and the passengers can read it too. A screen-space heads-up display, or HUD, keeps the information at the same spot on screen for the player.',
    16,92,'Barbapapa presents a race through his own game to reach its worst ending. Find the small white timer above the blue sky. Watch how it holds its place while the dark platforms make it hard to tell which way is up.',
    reel(3),.28,5)
  add('Visual hierarchy',
    'Can you tell which ticket the traveler wants before the finger lands?',
    'One bright fare predicts where the hand will go. Light up all eight and we have to wait for the finger.',
    'Focal contrast','Uniform emphasis',
    'Visual hierarchy is the order in which things catch your eye. The fare of 220 yen stands out against its dim neighbors. The ¥ sign on the machine means Japanese yen. Give every button the same contrast and the moving hand gets the first word.',
    46,140,'A recruiter explains the business of staging lethal contests in this mock job briefing. Try to read one department name on the company chart. The thick blue arrows meant to help you follow the explanation can get in the way of reading it.',
    reel(4),.21,3.5)
  add('Incongruity',
    'What does lost property do with a mackerel?',
    'There’s a familiar procedure for a lost bag. If the clerk applies the same rules to a fish, we can predict the next absurd step.',
    'Deadpan incongruity','Non sequitur',
    'Watch the tag. The clerk gives the fish a number and stamps it in as if it were luggage. That calm treatment of a very odd object is the mismatch. The spinning fan is a non sequitur, a turn with no obvious connection to what came before.',
    46,600,'Kuriyama, a recruiter in a fictional hiring video, walks applicants through their next steps. The arrows make the procedure look routine. One of the first steps is a game in which the losers die.',
    reel(5),.85,4.6)
  add('Split screen',
    'Can you see the listener’s face when the speaker opens his mouth?',
    'Keeping two faces on screen lets us watch one man take in what the other says. Alternating views gives each man a turn in close-up.',
    'Split screen','Shot/reverse shot',
    'In the split screen the men share the picture even though the backgrounds put them in different places. Shot/reverse shot switches between opposing views. Their looks to the right and left help us connect the two spaces.',
    25,168,'Two riders compete in an animated road race. Look for the green eye at the bottom left and the other rider’s eye at the top right. Even with both machines out of view, the racers seem almost close enough to touch.',
    reel(6),.36,5)
  add('Face masking',
    'Why does hiding a face make it easier to spot?',
    'An unbroken patch of blue catches the eye among all those browns. A grid of blocks in the colors of the face can blend into the room.',
    'Solid mask','Mosaic pixelation',
    'Look for traces of the man’s glasses as he moves. A solid mask covers them with a single color. Mosaic pixelation reduces fine detail to blocks of color. Here the dark blocks still give us a hint of where the glasses were.',
    20,68,'In a fictional television report about road rage, a man leans over a car hood. A bright blue disk covers his face. Try looking at the traffic lights in the distance and notice where your eyes want to go.',
    reel(7),.26,4)
}

const earlier={
 'Repetition':46,'Scale cue':50,'Moving hold':10,'Specular highlight':182,
 'Dutch angle':6,'Smash cut':168,'Lower third':110
}
let leave=()=>{},cleanup=()=>{}
window.pauseFundamentals=()=>leave()
window.installFundamentals=(host,api)=>{
 cleanup()
 const root=document.createElement('section')
 if(!host.closest('#fundamentals'))root.id='fundamentals'
 root.className='fd-desk'
 root.setAttribute('aria-label','Animation comparisons')
 host.replaceChildren(root)
 const make=(parent,tag,cls,str)=>{
  const el=document.createElement(tag)
  if(cls)el.className='fd-'+cls
  if(str!=null)el.textContent=str
  parent.append(el)
  return el
 }
 const div=(parent,cls,str)=>make(parent,'div',cls,str)
 const button=(parent,cls,str,fn,label)=>{
  const el=make(parent,'button',cls,str)
  el.type='button'
  if(label){el.title=label;el.setAttribute('aria-label',label)}
  el.onclick=fn
  return el
 }
 const num=x=>String(x).padStart(2,'0')
 const films=new Map(Object.values(api.films||{}).filter(Boolean).map(f=>[Number(f.i),f]))
 const head=div(root,'head')
 const mast=div(head,'mast')
 make(mast,'h1','','Compare animation techniques')
 div(head,'intro','Both views run on the same clock. Pause at the key moment, then play the scene from Barbapapa’s video below.')
 const grid=div(root,'grid')
 const nav=make(grid,'nav','index')
 nav.setAttribute('aria-label','Comparison index')
 div(nav,'indexTitle',lessons.length+' comparisons')
 const pick=make(nav,'select','pick')
 pick.setAttribute('aria-label','Choose a comparison')
 pick.onchange=()=>choose(+pick.value)
 const panel=div(grid,'panel')
 const trees=groups.map(({name,start},g)=>{
  const opts=make(pick,'optgroup');opts.label=name
  const box=div(nav,'chapter')
  const toggle=button(box,'topic',name,()=>expand(g))
  const links=div(box,'links')
  lessons.forEach(({term,group},i)=>{
   if(group!==g)return
   make(opts,'option','',num(i+1)+'   '+term).value=i
   const link=button(links,'topicLink','',()=>choose(i))
   make(link,'span','number',num(i+1))
   make(link,'span','',term)
  })
  return {links,toggle}
 })
 function expand(g){trees.forEach(({links,toggle},j)=>{links.hidden=j!==g;toggle.setAttribute('aria-expanded',String(j===g))})}
 const top=div(panel,'top')
 const section=div(top,'section')
 const page=div(top,'page')
 button(page,'prev','←',()=>turn(-1),'Previous comparison')
 const count=div(page,'count')
 button(page,'next','→',()=>turn(1),'Next comparison')
 const q=make(panel,'h2','question')
 q.tabIndex=-1
 q.setAttribute('aria-live','polite')
 const answer=make(panel,'p','answer')
 const layout=button(panel,'layout','Enlarge both views',()=>{
  const big=panel.classList.toggle('fd-tall')
  layout.textContent=big?'Show side by side':'Enlarge both views'
  layout.setAttribute('aria-pressed',String(big))
 })
 const stage=div(panel,'stage')
 const screens=['A','B'].map(code=>{
  const col=div(stage,'screen')
  const title=div(col,'label')
  make(title,'span','letter',code)
  const label=make(title,'span')
  const canvas=make(col,'canvas','view')
  canvas.width=864;canvas.height=576
  const ctx=canvas.getContext('2d',{alpha:false})
  return {canvas,ctx,label}
 })
 const deck=div(panel,'deck')
 const toggle=button(deck,'run','',()=>run(!playing))
 const steps=div(deck,'steps')
 button(steps,'back','‹',()=>seek(position-1),'Previous frame')
 button(steps,'forward','›',()=>seek(position+1),'Next frame')
 const track=make(deck,'input','track')
 track.type='range';track.min=0;track.step=1
 track.setAttribute('aria-label','Comparison frame')
 track.title='Drag to pause and compare the same instant in both views'
 track.oninput=()=>seek(+track.value)
 track.onpointerdown=()=>run(false)
 const meter=make(deck,'span','meter')
 const speed=button(deck,'speed','1×',()=>{rate=rate===1?.5:rate===.5?.25:1;speed.textContent=rate===1?'1×':rate===.5?'½×':'¼×';last=null},'Change playback speed')
 button(deck,'focus','Key moment',()=>seek(Math.round(current.focus*current.n)),'Pause at the key moment')
 const note=make(panel,'p','note')
 const example=div(panel,'example')
 const frames=div(example,'frames')
 const copy=div(example,'copy')
 div(copy,'kicker','In the film')
 const title=make(copy,'a','film')
 const prose=make(copy,'p','source')
 const actions=div(copy,'actions')
 const watch=button(actions,'watch','',play)
 const guide=make(actions,'a','guide','Film guide')
 const more=button(panel,'more','',()=>turn(1,true))
 let index=0,current,position=0,last=null,raf=0,playing=false,rate=1,visible=false,shot,begin,length
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const onReduce=()=>{if(reduce.matches)run(false)}
 reduce.addEventListener?.('change',onReduce)
 const grain=document.createElement('canvas')
 grain.width=864;grain.height=576
 const paper=grain.getContext('2d')
 const pixels=paper.createImageData(864,576)
 let seed=7
 for(let i=0;i<pixels.data.length;i+=4){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=seed>>>24
  pixels.data[i+3]=23
 }
 paper.putImageData(pixels,0,0)
 const shade=paper.createRadialGradient(433,260,135,433,260,540)
 shade.addColorStop(0,'#23150800');shade.addColorStop(1,'#23150848')
 paper.fillStyle=shade;paper.fillRect(0,0,864,576)
 function render(){
  screens.forEach(({ctx},i)=>{
   ctx.save()
   ctx.scale(1.8,1.8)
   current.draw(ctx,position/current.n,!!i)
   ctx.restore()
   ctx.drawImage(grain,0,0)
  })
  track.setAttribute('aria-valuetext','Frame '+(position+1)+' of '+current.n)
  track.value=position
  track.style.setProperty('--through',position/(current.n-1)*100+'%')
  meter.textContent='Frame '+String(position+1).padStart(3,'0')
 }
 function seek(n){run(false);position=Math.max(0,Math.min(n,current.n-1));render()}
 function tick(t){
  if(last===null)last=t
  const delta=Math.floor((t-last)*rate*24/1000)
  if(delta>0){
   last+=delta*1000/(24*rate)
   position=(position+delta)%current.n
   render()
  }
  raf=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(raf);last=null
  if(playing&&visible&&!document.hidden)raf=requestAnimationFrame(tick)
 }
 function run(on){
  playing=on
  toggle.textContent=on?'Pause':'Play'
  toggle.setAttribute('aria-label',on?'Pause comparison':'Play comparison')
  sync()
 }
 function play(){if(shot){run(false);api.play(current.id,begin,length)}}
 function turn(d,scroll=false){
  choose((index+d+lessons.length)%lessons.length)
  if(scroll){top.scrollIntoView({block:'start'});q.focus({preventScroll:true})}
 }
 function choose(i,initial=false){
  current=lessons[i];index=i
  const {group:g,term,id,t}=current
  if(!initial)api.selectPair?.(i)
  expand(g)
  pick.value=String(i)
  nav.querySelectorAll('.fd-topicLink').forEach((btn,j)=>{if(j===i)btn.setAttribute('aria-current','true');else btn.removeAttribute('aria-current')})
  section.textContent=groups[g].name+'  /  '+term
  count.textContent=num(i+1)+' / '+lessons.length
  q.textContent=current.q;answer.textContent=current.a;note.textContent=current.note
  screens.forEach(({canvas,label},j)=>{label.textContent=j?current.right:current.left;canvas.setAttribute('aria-label',label.textContent)})
  const f=films.get(id)
  shot=Array.isArray(f?.shots)&&f.shots.find(row=>Array.isArray(row)&&row[0]===t)
  example.hidden=!shot
  if(shot){
   const stamp=v=>Math.floor(v/60)+'∶'+num(v%60)
   title.textContent=f.title||f.jp
   title.href=guide.href=api.film(id)
   title.onclick=guide.onclick=()=>run(false)
   prose.textContent=current.source
   const first=f.shots.find(row=>Array.isArray(row)&&row[0]===earlier[term]&&Number.isInteger(row[0]))
   const refs=first?[first,shot]:[shot]
   frames.replaceChildren()
   frames.classList.toggle('fd-two',!!first)
   const span=v=>Math.min(15,Math.max(1,(Number(f.duration)||v+15)-v))
   begin=term==='Smash cut'||term==='Specular highlight'?first?.[0]??t:t
   length=begin===t?span(t):t-begin+span(t)
   refs.forEach(([v,caption])=>{
    const still=button(frames,'still','',()=>{run(false);api.play(id,v,span(v))})
    const img=make(still,'img')
    img.alt=String(caption||'')
    img.src=api.frame(id,v)
    make(still,'span','time','▶  '+stamp(v))
    still.setAttribute('aria-label','Play '+title.textContent+' from '+stamp(v)+' · '+img.alt)
   })
   watch.textContent=begin===t?'Play from '+stamp(begin):'Watch the change from '+stamp(begin)
  }
  more.textContent='Next   /   '+lessons[(i+1)%lessons.length].term+'   →'
  track.max=current.n-1
  track.style.setProperty('--key',Math.round(current.focus*current.n)*100/(current.n-1)+'%')
  position=Math.round(current.n*(reduce.matches?current.focus:.08))
  render();run(!reduce.matches)
 }
 const observer=new IntersectionObserver(entries=>{visible=entries[entries.length-1].isIntersecting;sync()})
 observer.observe(stage)
 document.addEventListener('visibilitychange',sync)
 leave=()=>run(false)
 cleanup=()=>{leave();reduce.removeEventListener?.('change',onReduce);observer.disconnect();document.removeEventListener('visibilitychange',sync);root.remove()}
 window.resumeFundamentals=i=>choose(i>=0&&i<lessons.length?i:index,true)
 choose(api.startPair>=0?api.startPair:0,true)
}
})()

;
(() => {
  'use strict';

  const briefs = [
    ['A', 'Five phrases'],
    ['B', 'Full directions'],
    ['C', 'Art and music specified']
  ];
  const policy = "default-src 'none'; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data: blob:; worker-src blob:; base-uri 'none'; form-action 'none'";
  const string = value => typeof value === 'string' ? value : '';
  let dispose = () => {};
  window.pauseExperiments = () => {};

  window.installExperiments = function (host, api) {
    dispose();
    function add(parent, tag, cls, value) {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (value !== undefined) node.textContent = string(value);
      parent.append(node);
      return node;
    }
    function button(parent, label, action) {
      const node = add(parent, 'button', '', label);
      node.type = 'button';
      node.addEventListener('click', action);
      return node;
    }
    function link(parent, label, href) {
      add(parent, 'a', '', label).setAttribute('href', href);
    }

    host.replaceChildren();
    const root = host.id === 'experiments' || host.closest('#experiments') ? host : add(host, 'section');
    if (root !== host) root.id = 'experiments';
    const wrap = add(root, 'div', 'ex-wrap');
    const intro = add(wrap, 'header', 'ex-intro');
    const all=add(intro,'div','ex-back-gallery');
    link(all,'← Try all the prompts',window.guideData.base+'play/');
    add(intro, 'h1', '', 'How much can a game maker learn from five phrases?');
    add(intro, 'p', '', 'Three independent teams of AI agents made games using descriptions of Barbapapa’s work. We left out the artist’s name and gave them no clips or pictures. Each team made one game, so the results suggest possibilities without proving what caused each choice.');
    add(intro, 'p', '', 'Even the five-phrase test had a detailed brief. Every team was asked for a playable short game, original 3D work, adult proportions, physical comedy and music made for the setting. The variable was how much more we said about style and staging.');
    const instructions=add(intro, 'details','shared');
    add(instructions, 'summary', '', 'Read the shared instructions');
    add(instructions, 'p', '', "Shared presentation constraints of this exhibition. Make a genuinely playable 15–40 second game with meaningful physical action. A short story impossible to mistake for anyone else's. No cute characters or child-targeted imagery, no toy proportions, big eyes, robots, umbrellas, lighthouses, lanterns, generic mobile-game art, stock sprites, AI cliches or neon HUD. Depict adults, naturalistic proportions. All original. Prioritize creative decisions, unusual convincing 3D modeling, tactile lived-in details and original, location-specific MUSIC as much as animation. No stock blips, sine ping rewards, generic kick-and-arpeggio presets. Spend real time on composition, facial anatomy and gesture. Give 3 specialists 3D figure, scene and audio respectively. Build a complete offline single HTML file using your chosen rendering technology (incl custom 3D software renderer or inline JS; no external dependencies or network at runtime). No imported game assets, use code-made original graphics. Must run reliably from an opaque sandboxed iframe srcdoc only allow-scripts, no external libraries, no network, no other frames, no localStorage, cameras or telemetry. Responsive aspect ratio 16:9, keyboard and touch. Frame should look beautiful before pressing play, provide one-line clear English controls, don't put extra dashboards or menus over it. Silence until click, play/stop and restart. Test locally incl screenshots at desktop, phone and inspect playback. Iterate on the rendering. Size <=3 MB.");
    const nav = add(intro, 'nav');
    nav.setAttribute('aria-label', 'Related reading');
    link(nav, 'Write a prompt', '#prompts');
    nav.append(' ');
    link(nav, 'Explore how the films work', '#fundamentals');

    const choices = add(wrap, 'div', 'ex-choices');
    const quotes=[
      ['uncanny 3D puppetry with a stiff mask face on a human-proportioned body', 'The laundry worker wears an actual mask.'],
      ['Keep the performer’s face almost rigid, the eyes small and the mouth scarcely articulated.', 'A slipper to the face counts as a foul.'],
      ['Human long limbs, hairline, heavy cheeks, nasolabial folds, elbows, bony knuckles, unnervingly still eyes.', 'Kume and a roll of tape get a hero’s close-up.']
    ];
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', 'Choose a game');
    const article = add(wrap, 'article', 'ex-case');
    article.id='current-trial';
    article.tabIndex=-1;
    const prompt = add(wrap, 'details', 'ex-prompt');
    const compare = add(wrap, 'section', 'ex-compare');
    const records = Array.isArray(window.experiments) ? window.experiments : [];
    const films = Array.isArray(api.films) ? api.films : Object.values(api.films || {});
    let stop = () => {};
    let active = true;
    function hide() { if (document.hidden) stop(); }
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('pagehide', pause);
    function pause() { stop(); }
    window.pauseExperiments = pause;
    dispose = () => {
      active = false;
      stop();
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('pagehide', pause);
      wrap.remove();
      dispose = () => {};
    };

    function player(main, id, name) {
      const box = add(main, 'div', 'ex-player');
      const screen = add(box, 'div', 'ex-screen');
      const tools = add(box, 'div', 'ex-tools');
      const hint = add(box, 'p', 'ex-hint');
      hint.setAttribute('role', 'status');
      let observer;
      function close(focus = false, preserve = false) {
        box.onfullscreenchange = null;
        if (document.fullscreenElement === box) document.exitFullscreen().catch(() => {});
        observer?.disconnect();
        screen.replaceChildren();
        if (preserve) {
          tools.inert = true;
          tools.style.visibility = 'hidden';
        } else tools.replaceChildren();
        hint.textContent = 'Scrolling the game out of view or leaving this tab ends your round.';
        const play = button(screen, 'Open game', start);
        if (focus) play.focus({preventScroll:true});
      }
      function start() {
        if (!active || !box.isConnected || document.hidden) return;
        observer?.disconnect();
        screen.replaceChildren();
        tools.replaceChildren();
        tools.inert = false;
        tools.style.visibility = '';
        const frame = document.createElement('iframe');
        frame.title = name;
        frame.setAttribute('sandbox', 'allow-scripts');
        frame.setAttribute('allow', "camera 'none'; microphone 'none'; geolocation 'none'");
        frame.referrerPolicy = 'no-referrer';
        hint.textContent = 'Loading the game…';
        window.restoreExperiment(id).then(async scene => {
  await new Promise(resolve=>{
            const waitForStage=()=>{
              if(!frame.isConnected||frame.clientWidth>1&&frame.clientHeight>1)resolve();
              else requestAnimationFrame(waitForStage);
            };
            requestAnimationFrame(waitForStage);
          });

          if (!frame.isConnected) return;
          hint.textContent = 'Scrolling the game out of view or leaving this tab ends your round.';
        frame.srcdoc = '<!doctype html><meta http-equiv="Content-Security-Policy" content="' + policy + '">' + window.aoPlayerHandshake() +
          scene.replace(/^\s*<!doctype\s+html\s*>/i, '');
          frame.focus({preventScroll:true});
        }).catch(() => {
          if (!frame.isConnected) return;
          close();
          hint.textContent = 'Game media couldn’t load. Check your connection and try again.';
        });
        screen.append(frame);
        button(tools, 'Close', () => close(true));
        if (document.fullscreenEnabled && box.requestFullscreen) {
          const expand = button(tools, document.fullscreenElement === box ? 'Exit full screen' : 'Full screen', async () => {
            try {
              if (document.fullscreenElement === box) await document.exitFullscreen();
              else await box.requestFullscreen();
            } catch { expand.hidden = true; }
          });
          box.onfullscreenchange = () => {
            expand.textContent = document.fullscreenElement === box ? 'Exit full screen' : 'Full screen';
          };
        }
        if ('IntersectionObserver' in window) {
          observer = new IntersectionObserver(entries => {
            if (frame.isConnected && !entries[entries.length - 1].isIntersecting) close(false, true);
          });
          observer.observe(screen);
        }
        frame.focus({preventScroll:true});
      }
      close();
      stop = () => { if (screen.querySelector('iframe')) close(false, true); };
    }

    function showPrompt(data) {
      prompt.replaceChildren();
      prompt.hidden = !string(data.prompt);
      if (prompt.hidden) return;
      add(prompt, 'summary', '', 'Read the exact prompt for ' + data.id);
      const pre = add(prompt, 'pre', '', data.prompt);
      const copy = button(prompt, 'Copy prompt', async () => {
        copy.disabled = true;
        try {
          await api.copy(data.prompt);
          status.textContent = 'Copied';
        } catch {
          status.textContent = 'Select the text above to copy it.';
          pre.focus();
        } finally { copy.disabled = false; }
      });
      pre.tabIndex = 0;
      const status = add(prompt, 'span');
      status.setAttribute('role', 'status');
    }

    function showCues(cues) {
      compare.replaceChildren();
      compare.hidden = true;
      if (!Array.isArray(cues)) return;
      add(compare, 'h3', '', 'Compare with the films');
      const grid = add(compare, 'div', 'ex-grid');
      for (const cue of cues) {
        const {i, t, note} = cue || {};
        if (!Number.isSafeInteger(i) || i < 0 || !Number.isSafeInteger(t) || t < 0) continue;
        const film = films.find(item => item?.i === i);
        if (!film || (Number.isFinite(film.duration) && t >= film.duration)) continue;
        compare.hidden = false;
        const card = add(grid, 'div', 'ex-cue');
        const url = string(api.frame?.(i, t));
        if (/^(?:data:image\/(?:jpeg|jpg|png|gif|webp|avif)[;,]|blob:)/i.test(url) ||
            (url && !/^[a-z][\w+.-]*:|^[/\\]{2}|[\x00-\x20]/i.test(url)) ||
            (location.protocol === 'file:' && /^file:\/\/\//i.test(url))) {
          const img = add(card, 'img');
          img.alt = '';
          img.loading = 'lazy';
          img.onerror = () => img.remove();
          img.src = url;
        }
        const heading = add(card, 'h4');
        const title = string(film.title) || string(film.jp) || 'View film';
        const href = string(api.film?.(i));
        if (href.startsWith('#')) link(heading, title, href);
        else heading.textContent = title;
        add(card, 'p', '', note);
        button(card, 'Play from ' + Math.floor(t / 60) + 'm ' + t % 60 + 's', () => {
          stop();
          api.play(i, t, 15);
        });
      }
    }

    function select(id) {
      stop();
      stop = () => {};
      buttons.forEach((node, n) => node.setAttribute('aria-pressed', String(briefs[n][0] === id)));
      article.replaceChildren();
      const exhibit=add(article,'div','ex-gallery-link');
      const base=window.guideData.base+'play/';
      link(exhibit,'Explore all the briefs →',base);
      const selection=add(exhibit,'div');
      selection.append('Buy ');
      link(selection,'one second of the afternoon',base+'#work/01');
      selection.append(', hear ');
      link(selection,'the auctioneer who calls up the tide',base+'#work/10');
      selection.append(' or take ');
      link(selection,'an eye test for seeing tomorrow',base+'#work/15');
      selection.append('.');
      const data = records.find(record => record?.id === id) || {id};
      const main = add(article, 'div', 'ex-main');
      const name = string(data.title) || 'Game ' + id;
      add(main, 'h3', '', name);
      if (string(data.summary)) add(main, 'p', '', data.summary);
      if (string(data.controls)) {
        const controls = add(main, 'p', 'ex-controls');
        add(controls, 'strong', '', 'How to play ');
        controls.append(data.controls);
      }
      if (records.includes(data)) player(main, id, name);
      else add(main, 'p', 'ex-hint', 'This game isn’t available yet.');
      const notes = add(article, 'aside', 'ex-notes');
      for (const [key, label] of [['review','What worked'], ['visual','What to look for'], ['audio','What to listen for'], ['limitations','Limits of this version']]) {
        if (!string(data[key])) continue;
        add(notes, 'h4', '', label);
        add(notes, 'p', '', data[key]);
      }
      if (!notes.childElementCount) notes.remove();
      showPrompt(data);
      showCues(data.compare);
    }
    const buttons = briefs.map(([id, label],index) => {
      const choice = button(choices, '', () => {
        if (choice.getAttribute('aria-pressed') !== 'true') select(id);
        history.replaceState(history.state,'','#experiments-'+id);
        if (matchMedia('(max-width:700px)').matches) {
          article.focus({preventScroll:true});
          article.scrollIntoView({block:'start'});
        }
      });
      const still=add(choice,'img');
      still.src=window.trialShots[id];still.alt='';
      add(choice, 'strong', '', id+' · '+label);
      add(choice, 'span', 'hook', '“'+quotes[index][0]+'”');
      add(choice, 'span', 'result', quotes[index][1]);
      return choice;
    });
    window.resumeExperiments=()=>select(/^#experiments[-/][ABC]$/i.test(location.hash)?location.hash.slice(-1).toUpperCase():'A');
    window.resumeExperiments();
  };
})();

;
(() => {
  'use strict';
  const $=(q,root=document)=>root.querySelector(q);
  const $$=(q,root=document)=>[...root.querySelectorAll(q)];
  const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const p=text=>String(text||'').trim().split(/\n+/).filter(Boolean).map(s=>'<p>'+e(s)+'</p>').join('');
  const list=v=>Array.isArray(v)?v:[];
  const num=(n,d=2)=>String(n).padStart(d,'0');
  const clock=t=>Math.floor(t/60)+':'+num(t%60);
  const films=window.folios, words=window.vocabulary, data=window.guideData;
  const by=new Map(films.map(f=>[f.i,f])), idMap=new Map(films.map(f=>[f.id,f]));
  const number=f=>num(films.length-films.indexOf(f),3);
  const video=i=>'#video-'+by.get(i)?.id;
  function url(raw){
    try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}
  }
  const link=(name,href)=>url(href)?`<a href="${e(url(href))}" target="_blank" rel="noopener noreferrer">${e(name)} <span aria-hidden="true">↗</span></a>`:'';
  const links=rows=>list(rows).filter(v=>Array.isArray(v)&&url(v[1])).map(x=>link(...x)).join(' ');
  const img=key=>key&&/^[\w-]+$/.test(key)?window.plates?.[key]||document.body.dataset.base+'stills/'+key+'.webp':'';
  const closest=(i,t)=>{
    const f=by.get(i);
    if(!f?.shots?.length)return null;
    const j=f.shots.reduce((b,s,j)=>Math.abs(t-s[0])<Math.abs(t-f.shots[b][0])?j:b,0);
    return {url:img(f.plates[j]),t:f.shots[j][0],alt:f.shots[j][1],j};
  };
  const frame=(i,t)=>closest(i,t)?.url||'';
  const still=(key,alt='',eager=false)=>`<img src="${e(img(key))}" width="320" height="180" alt="${e(alt)}" ${eager?'fetchpriority="high"':'loading="lazy"'}>`;
  const mark=(i,t=0,len=15)=>`data-video="${i}" data-start="${t}" data-len="${len}"`;
  function figure(i,t,caption='',special='',eager=false,length=15){
    const f=by.get(i), s=closest(i,t);
    if(!f || t==null)return '';
    const key=special||f.plates[s?.j],alt=special?caption:s?.alt;
    const offset=!special&&s&&s.t!==t?'Still at '+clock(s.t)+' · ':'';
    return `<figure class="scene">
      <button class="picture" ${mark(i,t,length)} aria-label="Play an excerpt of ${e(f.title)} from ${clock(t)}">${key?still(key,alt,eager):''}<span>▶ Play from ${clock(t)}</span></button>
      ${caption||offset?`<figcaption>${offset}${e(caption)}</figcaption>`:''}
    </figure>`;
  }
  const thumb=(f,j=0)=>f.plates[j]?still(f.plates[j],f.shots[j]?.[1]):'<span class="no-frame">No preview available</span>';
  const line=(i,desc='',from='')=>{
    const f=by.get(i);if(!f)return '';
    return `<a class="film-line" href="${video(i)}" ${from?`data-return="${e(from)}"`:''}>${thumb(f)}<div><b>${e(f.title)}</b><p>${e(desc||f.hook)}</p></div><span aria-hidden="true">→</span></a>`;
  };
  function lead(title,description,up='',label=''){
    return `<header class="intro">${up?`<a class="back" href="${e(up)}">← ${e(label)}</a>`:''}<h1>${e(title)}</h1>${p(description)}</header>`;
  }
  const pop=$('#pop'), body=$('#modal-body');
  function modal(title,html,kind=''){
    pop.className=kind;
    $('#pop-title').textContent=title;
    body.innerHTML=html;
    if(!pop.open)pop.showModal();
    pop.scrollTop=0;
    $('input',body)?.focus();
  }
  $('#close').onclick=()=>pop.close();
  pop.addEventListener('close',()=>{if(!pop.open)body.replaceChildren()});
  pop.addEventListener('click',ev=>{if(ev.target.closest('a[href^="#"]'))pop.close();if(ev.target===pop){const r=pop.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)pop.close()}});
  let statusTimer;
  function tell(msg){const s=$('#status');s.textContent=msg;clearTimeout(statusTimer);statusTimer=setTimeout(()=>s.textContent='',3000)}
  async function copy(text){
    try{await navigator.clipboard.writeText(String(text));tell('Copied');return true}
    catch{modal('Select and copy',`<textarea readonly rows="12">${e(text)}</textarea>`);$('textarea',body).select();return false}
  }
  function play(i,t=0,seconds=15){
    document.dispatchEvent(new Event("ao-tape-pause"));
    const f=by.get(+i);
    if(!f)return;
    t=Math.max(0,Math.min(f.duration-1,Math.floor(+t||0)));
    const len=seconds?Math.min(f.duration-t,Math.floor(+seconds)):0;
    const src='https://www.youtube-nocookie.com/embed/'+f.id+'?autoplay=1&playsinline=1&rel=0&start='+t+(len?'&end='+(t+len):'');
    const watch='https://www.youtube.com/watch?v='+f.id+'&t='+t+'s';
    const cue=len?'From '+clock(t)+' · '+len+' seconds':'Full video';
    const online=location.protocol!=='file:';
    modal(f.title,`${online?`<iframe title="${e(f.title)}" referrerpolicy="strict-origin-when-cross-origin" src="${e(src)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; camera 'none'; microphone 'none'; geolocation 'none'" allowfullscreen></iframe>`:`<p>The portable edition includes all the stills. Watch the film on YouTube at ${clock(t)} or ${link('open the online guide',data.base+video(i)+'~t'+t)}.</p>`}
    <div class="modal-actions"><b>${cue}</b>${link(online?'Watch on YouTube':'Play on YouTube',watch)}${online&&len?`<button ${mark(i,t,len)}>Replay</button><button ${mark(i,0,0)}>Full video</button>`:''}<a href="${video(i)}">Read the story</a></div>
    ${online?'<p class="small">If the player is unavailable, the YouTube link starts at the same moment. Some videos contain flashing lights.</p>':''}`,'watching');
  }
  document.addEventListener('click',event=>{
    const b=event.target.closest('button[data-video]');
    if(b)play(+b.dataset.video,+b.dataset.start,+b.dataset.len);
  });
  const api={films,frame,play,copy,film:video};
  window.trialShots=Object.fromEntries(['A','B','C'].map(k=>[k,img('trial-'+k.toLowerCase())]));
  window.Guide={$, $$,e,p,list,num,clock,films,words,data,by,idMap,number,video,link,links,img,closest,frame,still,mark,figure,thumb,line,lead,pop,body,modal,tell,copy,play,api};
})();

;
(() => {
  'use strict';
  const G=window.Guide;
  const { $,e,p,by,films,data,words,list,num,clock,number,video,link,links,still,mark,figure,thumb,line,lead }=G;
  const titles={about:'About',watch:'Watch',stories:'Stories',music:'Music',art:'Art',fundamentals:'Animation',prompts:'Write a prompt',experiments:'Experiments',archive:'Archive'};
  const channels=[
    {title:'A Snack for the Times',jp:'時代の肴',year:2022,i:35,t:46,len:17,url:'watch/shrimp',key:'don11',label:'Song show',link:'Read about the song',alt:'The singer offers the microphone to his audience under yellow stage lights.',text:'A child casts a spell on Grandpa. He’s a fried shrimp now. As he sings about the day they might share a drink, his face stays perfectly serious. Watch the wave travel from his hips to his fingertips.'},
    {title:'Jai Ball',jp:'ジャイボール',year:2022,i:31,t:50,len:18,url:'music/jai-ball',key:'ball1',label:'Jai Ball',link:'Read the commentary',alt:'A player from the blue team dances on court.',text:'A school sports final is also a musical. When Blue steals the ball, the band changes and the player breaks into a dance. The announcer has an explanation for the long pose. He’s transmitting Wi-Fi.'},
    {title:'A Slightly Left-Leaning Educational Show',jp:'やや左側にかたよった教育番組',year:2021,i:42,t:32,len:27,url:'watch/letter',key:'film042-0006',label:'Morning TV',link:'Read the letter',alt:'Children in red and green crowd the left of a psychedelic television studio.',text:'On a parody of Communist children’s television, an eight-year-old sends in a drawing. The host loves it. The child has signed with a pen name that makes the host insult the leader twice.'}
  ];
  let current=0;
  function bindHome(){
    const controls=G.$$('.tunebar button');
    function tune(k){
      current=k;
      const c=channels[k];
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===k)));
      $('#broadcast-copy').textContent=c.text;
      $('.welcome .do').innerHTML=`<button class="primary" ${mark(c.i,c.t,c.len)}>▶ &nbsp; Watch ${c.len} seconds</button><a href="#${c.url}">${c.link} →</a>`;
      const screen=$('.screen');
      screen.setAttribute('aria-label','Play a scene from '+c.title);
      Object.assign(screen.dataset,{video:c.i,start:c.t,len:c.len});
      screen.innerHTML=still(c.key,c.alt,true)+'<span class="onair" aria-hidden="true">▶</span>';
      $('.broadcast figcaption').innerHTML=`<b>${c.title}</b> <span lang="ja">${c.jp}</span> <time>${c.year}</time>`;
    }
    controls.forEach((b,j)=>b.onclick=()=>tune(j));tune(current);
  }
  const home=()=>`
    <section class="opening">
      <div class="welcome">
        <h1>Barbapapa</h1>
        <p class="standfirst">A Japanese musician who writes songs, animates his own comedy shows and puts them on YouTube.</p>
        <p id="broadcast-copy" aria-live="polite"></p>
        <div class="do"></div>
      </div>
      <figure class="broadcast">
        <div class="cabinet">
          <button class="screen"></button>
          <div class="tunebar" role="group" aria-label="Choose a television program">
            ${channels.map(c=>`<button type="button">${c.label}</button>`).join('')}<i aria-hidden="true"></i>
          </div>
        </div>
        <figcaption></figcaption>
      </figure>
    </section>
    <nav class="tours" aria-label="Guided visits"><b>Take a guided tour</b><a href="#tour-30">30 minutes · Meet the artist</a><a href="#tour-60">60 minutes · Watch, listen and create</a></nav>
    <section class="expand-front">
      <a class="sleeve" tabindex="-1" aria-hidden="true" href="${e(data.base)}play/#work/b">${still('trial-b')}</a>
      <div>
        <h2><a href="${e(data.base)}play/">What can you make with a reference?</a></h2>
        <p>We gave teams of AI agents descriptions of Barbapapa’s techniques and left out the videos. One invented a sport played with a flying slipper. Another wrote a song for a harbor auctioneer who calls up the tide.</p>
        <nav aria-label="Original projects">
          <a href="${e(data.base)}play/">Try the prompts →</a>
          <a href="${e(data.base)}slipper-cup">Play Slipper Cup</a>
          <a href="${e(data.base)}ep/">Listen to the EP</a>
          <a href="${e(data.base)}records/">Listen to Night Shift</a>
        </nav>
      </div>
    </section>
    <section class="picks"><div class="sectionhead"><h2>Where to start</h2><a href="#watch">More to watch →</a></div>
      <div class="three">
      <a href="#music">${still('film031-0016','A school band fills brightly colored stadium seats.')}<h3>You can hear who has the ball</h3><p>In <i>Jai Ball</i>, two school teams play an invented sport. Each team has a band. When the ball changes hands, the music changes too.</p><b>Listen to the two teams →</b></a>
      <a href="#watch/letter">${still('film042-0006','Children in red and green bunch up on the left.')}<h3>A child tricks a TV host</h3><p>A morning show teaches children to spy on their neighbors. A viewer sends a drawing that gets the host to insult the leader twice.</p><b>Read the letter in English →</b></a>
      <a href="#watch/controller">${still('film007-0132','Flowers with eyes in a Japanese room seen from overhead.')}<h3>Who’s playing this game?</h3><p>A man in court robes runs through a burning house. We see it from above, like a video game in a dream. Where’s the controller?</p><b>Follow the dream →</b></a>
      </div>
    </section>
    <section class="home-about"><div>${still('stream2','Barbapapa shows the Blender workspace on a livestream.')}<span class="caption">The artist’s Blender workspace, 2025</span></div>
      <div><h2>Who makes all this?</h2><p>Barbapapa told viewers he made both the music and the animation himself. When rumors spread that two people ran the channel, he opened his project files on a livestream. You can see the notes in one window and the 3D sets in another.</p>
      <div class="do"><a href="#about">Meet the artist →</a><a href="#art">How the animation works →</a></div></div>
    </section>
    <section class="home-end"><h2>The video archive</h2><div><p>Read about all 109 videos in English. Search for a character, a lyric or a scene you remember.</p><a class="primary" href="#archive">Browse the archive →</a></div></section>`;
  Object.assign(G,{titles,home,bindHome});
})();
(() => {
 const G=window.Guide;
 const { $,e,lead }=G;
 const first=[
  ['about/identity','Who makes these videos?',4],
  ['watch/shrimp','A grandfather with a fried shrimp on his head',4],
  ['music','Play Jai Ball by ear',4],
  ['watch/letter','A child’s letter on state television',5],
  ['stories/nyori','Nyori and Debisu become friends',7],
  ['art/editing','A fight turns into a recipe',6]
 ];
 const routes={30:first,60:[...first,
   ['watch/controller','A dream with no controller',5],
   ['music/birds','Making music with a bird and a dry marker',4],
   ['gesture','Follow one gesture through the body',3],
   ['fundamentals','Compare two ways to animate a shot',6],
   ['art/words','Name a technique and compare its alternatives',5],
   ['prompts','Try an idea from your favorite scene',7]
 ]};
 G.tour=minutes=>{
   const route=routes[minutes];
   return {title:minutes+'-minute tour',html:lead(minutes+' minutes with Barbapapa',minutes===30?'Meet the artist, watch a few scenes and listen for the music that tells a story. The time estimates include short clips.':'Start with the half-hour introduction. Then spend another half hour with the animation, music and creative tools. The time estimates include short clips.','#home','Home')+
   '<div class="reading-list">'+route.map(([path,title,t],j)=>`<a href="#${path}" data-tour="${minutes}"><b>${j+1}. ${e(title)}</b><span>${t} min →</span></a>`).join('')+'</div>'}
 };
 G.tourbar=(minutes,path)=>{
   const route=routes[minutes];if(!route)return '';
   const n=route.findIndex(x=>x[0]===path);
   if(n===-1)return '';
   const next=route[n+1];
   return `<nav class="tourbar" aria-label="Guided tour"><a href="#tour-${minutes}">${minutes}-minute tour · ${n+1} of ${route.length}</a>${next?`<a href="#${next[0]}" data-tour="${minutes}">Next · ${e(next[1])} →</a>`:'<a href="#archive">Browse all 109 videos →</a>'}</nav>`;
 };
})();

;
(() => {
 'use strict';
 const G=window.Guide;
 const { $, $$,e,p,by,idMap,films,words,data,list,num,number,clock,video,link,links,mark,figure,thumb,line,lead,modal,copy,tell }=G;
 const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC').replace(/[^\p{L}\p{N}]+/gu,'');
 const rows=films.map(f=>{
    const [date,cc,short,group,aliases]=data.records[f.id]||[],year=(date||f.date||'').slice?.(0,4)||'';
    let search;   // folded on the first search: all 109 essays are a long task while the page is still arriving
    return {f,year,cc,group,get search(){return search??=norm([f.id,f.jp,f.title,f.hook,year,short,aliases,f.tags,...f.body,...f.shots,JSON.stringify(f.music),JSON.stringify(f.visual),f.connection?.title].join(' '))}};
 });
 const years=[...new Set(rows.map(x=>x.year).filter(Boolean))].sort().reverse();
 const favkey='signal-favorites-v1';
 function getSaved(){
    try{return new Set(list(JSON.parse(localStorage.getItem(favkey))).filter(k=>idMap.has(k)))}catch{return new Set()}
 }
 let saved=getSaved();
 function save(id){
    if(!idMap.has(id))return;
    if(saved.has(id))saved.delete(id);else saved.add(id);
    try{localStorage.setItem(favkey,JSON.stringify([...saved]))}catch{tell('Saved for this session')}
    sync();
 }
 function saveLabel(f){return saved.has(f.id)?'★ Saved':'☆ Save'}
 function bookmark(f){return `<button type="button" class="save" data-save="${f.id}" aria-label="Save ${e(f.title)}" aria-pressed="${saved.has(f.id)}">${saveLabel(f)}</button>`}
 function sync(){
    $$('[data-save]').forEach(b=>{const f=idMap.get(b.dataset.save);b.textContent=saveLabel(f);b.setAttribute('aria-pressed',String(saved.has(f.id)))});
    if($('#saved-count'))$('#saved-count').textContent=saved.size;
    if($('#archive-list')&&filters.saved)refresh()
 }
 addEventListener('storage',ev=>{if(ev.key===favkey||ev.key===null){saved=getSaved();sync()}});
 document.addEventListener('click',ev=>{const b=ev.target.closest('button[data-save]');if(b)save(b.dataset.save)});
 const defaults={q:'',group:'',year:'',sort:'recent',saved:false,cc:false,short:false,page:0};
 let filters={...defaults};
 const pageSize=12;
 function matching(){
    const q=norm(filters.q);
    const result=rows.filter(row=>{const {f,year,cc,group}=row;return (!filters.q||row.search.includes(q))&&(!filters.year||filters.year===year)&&(!filters.group||group?.includes(filters.group))&&(!filters.saved||saved.has(f.id))&&(!filters.cc||cc)&&(!filters.short||f.duration<180)});
    if(filters.sort==='early')result.reverse();
    if(filters.sort==='brief')result.sort((a,b)=>a.f.duration-b.f.duration);
    if(filters.sort==='long')result.sort((a,b)=>b.f.duration-a.f.duration);
    return result;
 }
 function pager(count){
    const pages=Math.ceil(count/pageSize);
    if(pages<2)return '';
    return `<div class="pager"><button data-move="-1" ${filters.page===0?'disabled':''}>← Previous</button><span>Page ${filters.page+1} of ${pages}</span><button data-move="1" ${filters.page===pages-1?'disabled':''}>Next →</button></div>`
 }
 function refresh(){
    const result=matching(),n=result.length;
    filters.page=Math.min(filters.page,Math.max(0,Math.ceil(n/pageSize)-1));
    const start=filters.page*pageSize;
    $('#result-count').textContent=n?`${start+1}–${Math.min(start+pageSize,n)} of ${n} ${n===1?'video':'videos'}`:'No matching videos';
    $$('.pager-box').forEach(el=>el.innerHTML=pager(n));
    $('#archive-list').innerHTML=result.slice(start,start+pageSize).map(({f,year})=>`<article id="tape-${f.id}"><a class="acard" href="${video(f.i)}" data-return="archive">
    ${thumb(f)}<div><div class="meta">No. ${number(f)} ${year?' · '+year:''} · ${clock(f.duration)}</div>
    <h3>${e(f.title)}</h3><span lang="ja">${e(f.jp)}</span><p>${e(f.hook)}</p></div></a>${bookmark(f)}</article>`).join('')||`<p>${filters.saved?'Save a video with the star to keep it here.':'Try a shorter title or remove a filter.'} <button data-reset>Clear filters</button></p>`;
 }
 function archive(id){
    if(id&&idMap.has(id)){
      let pos=matching().findIndex(x=>x.f.id===id);
      if(pos<0){filters={...defaults};pos=matching().findIndex(x=>x.f.id===id)}
      filters.page=Math.floor(pos/pageSize);
    }
    return {title:'Video archive',anchor:id?'tape-'+id:'',html:`<section id="archive">
      ${lead('The video archive','All 109 videos in this guide have an English page. Search for a title, character or scene, or put together a watchlist with the star.')}
      <a href="#routes" class="routejump">Browse 14 suggested viewing orders →</a>
      <form id="filters" role="search">
      <label>Search in English or Japanese<input name="q" type="search" autocomplete="off" placeholder="Jai Ball, Nyori, propaganda or 重音テト" maxlength="180"></label>
      <label>Theme<select name="group"><option value="">All themes</option>${data.trails.map((t,j)=>`<option value="${j+1}">${e(t)}</option>`).join('')}</select></label>
      <label>Year<select name="year"><option value="">All years</option>${years.map(y=>`<option>${e(y)}</option>`).join('')}</select></label>
      <label>Sort by<select name="sort"><option value="recent">Newest first</option><option value="early">Oldest first</option><option value="brief">Shortest first</option><option value="long">Longest first</option></select></label>
      <div class="filterline">
      <label><input type="checkbox" name="saved"> Saved (<span id="saved-count">${saved.size}</span>)</label>
      <label><input type="checkbox" name="short"> Under 3 minutes</label>
      <label><input type="checkbox" name="cc"> Caption file available</label>
      <button data-reset type="button">Clear filters</button>
      </div></form>
      <div class="resultshead" tabindex="-1"><strong id="result-count" role="status"></strong><div class="pager-box"></div></div>
      <div id="archive-list"></div><div class="pager-box"></div></section>`,
      bind(){
        const form=$('#filters');
        form.onsubmit=ev=>ev.preventDefault();
        function set(){for(const b of form.elements)if(b.name)b[b.type==='checkbox'?'checked':'value']=filters[b.name];refresh()}
        set();
        form.oninput=evt=>{const b=evt.target;if(!b.name)return;filters[b.name]=b.type==='checkbox'?b.checked:b.value;filters.page=0;refresh()};
        $('#archive').onclick=ev=>{
          if(ev.target.closest('[data-reset]')){filters={...defaults};set();form.elements.q.focus();return}
          const b=ev.target.closest('[data-move]');
          if(b&&!b.disabled){filters.page+=+b.dataset.move;refresh();$('.resultshead').focus({preventScroll:true});$('.resultshead').scrollIntoView()}
        }
      }};
 }
 function routes(n){
    const open=data.routes[n-1];
    if(!open)return {title:'Viewing routes',html:lead('What to watch together','Each list starts with one thing to look or listen for. All 109 videos appear somewhere in these fourteen routes.','#archive','Video archive')+'<div class="reading-list">'+data.routes.map((r,j)=>`<a href="#route-${num(j+1)}"><b>${e(r.title)}</b><span>${r.films.length} videos →</span></a>`).join('')+'</div>'};
    return {title:open.title,html:lead(open.title,open.why,'#routes','All viewing routes')+open.films.map(i=>line(i,'','route-'+num(n))).join('')+`<div class="endnav"><a href="#routes">All viewing routes</a><a href="#route-${num(n%data.routes.length+1)}">Next route →</a></div>`};
 }
 const clip=(f,t,name,len=15)=>Number.isInteger(t)&&t>=0&&t<f.duration?`<button class="time" ${mark(f.i,t,len)}>▶ ${e(name||clock(t))}</button>`:'';
 function paragraphs(f,txt){
    return p(txt).replace(/\b(?:(\d):)?(\d{1,2}):([0-5]\d)\b/g,(whole,h,m,s)=>clip(f,(+h||0)*3600+(+m)*60+(+s),whole)||whole)
 }
 function notes(f){
    const {visual:v,music:m}=f;
    const entries=(rows,what)=>list(rows).map(x=>`<div class="detail">${figure(f.i,x.t)}<div><h3>${e(x.term||x.name)}</h3>
    ${what==='device'?p(x.observation)+p(x.effect)+(x.alternative?`<details><summary>Compare with ${e(x.alternative)}</summary>${p(x.difference)}</details>`:''):p(x.tell)}</div></div>`).join('');
    const sound=m?.sound?`<details class="dossier"><summary>What to listen for</summary><div class="detail">
      ${figure(f.i,m.t)}<div><h3>${e(m.sound)}</h3>${[...new Set([m.note,m.basis,m.callback])].filter(x=>x&&x!==m.sound).map(p).join('')}<div class="refs">${links(m.links)}</div></div></div></details>`:'';
    const cast=v?.cast?.length?`<details class="dossier"><summary>Who’s in the video</summary>${entries(v.cast,'person')}</details>`:'';
    const art=v?.aesthetic||v?.devices?.length?`<details class="dossier"><summary>How the pictures work</summary><div class="reading">${p(v.format)}${p(v.aesthetic)}${p(v.spend)}</div>${entries(v.devices,'device')}
    <div class="do"><a href="#prompts-${f.i}">Build a prompt from this video →</a><button data-artcopy>Copy art notes</button></div></details>`:'';
    const fan=m?.fan?`<details class="dossier"><summary>Another perspective</summary><div class="reading"><h3>${e(m.fan.title)}</h3>${p(m.fan.text)}<div class="refs">${link(m.fan.attribution||'Read the source',m.fan.url)||e(m.fan.attribution)}</div></div></details>`:'';
    const src=`<details class="dossier"><summary>Sources and limits</summary><div class="reading">${f.evidence.map(p).join('')}<div class="refs">${links(f.links)}</div></div></details>`;
    return sound+cast+art+fan+src;
 }
 function connection(f){
    const c=f.connection,to=by.get(c?.to);
    if(!to)return '';
    const side=(x,t)=>`<div>${figure(x.i,t)}<a href="${video(x.i)}${Number.isInteger(t)?'~t'+t:''}">${e(x.title)} →</a></div>`;
    return `<section class="comparison"><h2>${e(c.title)}</h2>${p(c.text)}<div class="duo">${side(f,c.here)}${side(to,c.there)}</div></section>`;
 }
 function film(f,kind,n){
    const j=films.indexOf(f),prev=films[(j+films.length-1)%films.length],next=films[(j+1)%films.length];
    const from=history.state?.returnTo;
    const route=/^route-\d{2}$/.test(from)?data.routes[+from.slice(-2)-1]:null;
    const back=route?`<a href="#${from}">← Back to this route</a>`:from==='archive'?`<a href="#tape-${f.id}">← Back to the archive</a>`:`<a href="#archive">← Video archive</a>`;
    const date=f.date&&String(f.date).replace(/^(\d{4})(\d\d)(\d\d)$/,'$1-$2-$3');
    const essay=f.body.map(([heading,txt],h)=>`<section class="reading" id="pass-${h+1}"><h2><a href="${video(f.i)}~p${h+1}">${e(heading)}</a></h2>${paragraphs(f,txt)}</section>`).join('');
    const more={31:['music/jai-ball','Read the broadcast in English, moment by moment'],42:['wordplay-air','Read the child’s letter and the pen name'],35:['gesture','See how the singer’s movement travels'],52:['callback-walk','Watch what happens to the boys’ walk home']}[f.i];
    const others=f.related.map(id=>idMap.get(id)).filter(Boolean);
    const pos=kind==='t'&&n>=0&&n<f.duration?n:f.shots[0]?.[0];
    const html=`<article id="filmreader">
      <nav class="endnav">${back}<span class="meta">No. ${number(f)}</span></nav>
      <div class="filmhead">
      <header><h1>${e(f.title)}</h1>${p(f.hook)}<div class="original"><span lang="ja">${e(f.jp)}</span><br>${date?e(date)+' · ':''}${clock(f.duration)}</div>
      <div class="do"><button class="primary" ${mark(f.i,0,0)}>▶ &nbsp; Full video</button>${bookmark(f)}<button data-filmcopy>Copy link</button></div></header>
      ${f.shots.length?`<div class="filmviewer" id="frames"></div>`:`<div><h3>No preview available</h3>${p(f.evidence[0])}${link('Original upload','https://www.youtube.com/watch?v='+f.id)}</div>`}</div>
      ${more?`<a class="deep-link" href="#${more[0]}">${more[1]} →</a>`:''}
      <div class="essay">${essay}</div><div class="detailbox">${notes(f)}</div>
      ${connection(f)}${others.length?`<section class="related"><h2>Related videos</h2>${others.map(x=>line(x.i)).join('')}</section>`:''}
      <nav class="endnav"><a href="${video(prev.i)}">← Previous video</a>${back}<a href="${video(next.i)}">Next video →</a></nav></article>`;
    return {title:f.title,html,anchor:kind==='p'?'pass-'+n:kind==='t'?'frames':'',bind(){
      const root=$('#filmreader'),viewer=$('#frames');
      let current=pos;
      function show(t,focus=false){
        const s=G.closest(f.i,t);
        viewer.innerHTML=figure(f.i,t,s.alt,'',true)+`<div class="cuebar" aria-label="Choose a scene">${f.shots.map(([sec,alt],k)=>`<button data-cue="${sec}" aria-label="Scene at ${clock(sec)}. ${e(alt)}" aria-pressed="${s.j===k}">${clock(sec)}</button>`).join('')}</div><button class="copycue" data-copycue>Copy scene link</button>`;
        if(focus)$('[data-cue][aria-pressed="true"]',viewer).focus({preventScroll:true});
        current=t;
      }
      if(viewer)show(pos);
      root.onclick=ev=>{
        const b=ev.target.closest('button');if(!b)return;
        const d=b.dataset;
        if(d.cue!==undefined){const t=+d.cue;show(t,true);history.replaceState(history.state,'',video(f.i)+'~t'+t)}
        if(d.copycue!==undefined||d.filmcopy!==undefined)copy(data.base+'films/'+f.slug+'/'+(d.copycue!==undefined?video(f.i)+'~t'+current:''));
        if(d.artcopy!==undefined){const v=f.visual;copy([f.title,v.format,v.aesthetic,v.spend,...v.devices.map(x=>[x.term,x.observation,x.effect,x.alternative,x.difference,data.base+video(f.i)+'~t'+x.t].join('\n'))].filter(Boolean).join('\n\n'))}
      };
    }};
 }
 function find(q=''){
    modal('Find a video or topic','<input type="search" id="lookup" aria-label="Find a video or topic" placeholder="Try a name, a song or a scene"><div id="hits" class="reading-list"></div>');
    const field=$('#lookup');
    field.value=q;
    const fixed=[['about','Meet the artist'],['watch','Watch with English notes'],['stories','The stories and characters'],['music','Jai Ball · Play by ear'],['music/jai-ball','Jai Ball · English commentary'],['wordplay-air','The letter from the children’s show'],['art','How the animation works'],['fundamentals','Animation fundamentals'],['prompts','Write a prompt'],['archive','The video archive'],['library','Sources and downloads']];
    const features=Object.entries(data.topics).flatMap(([key,v])=>v.map(t=>[key+'/'+t.slug,t.title,t.intro]));
    const glossary=words.map(w=>['art/word-'+w.id,w.term,w.means]);
    field.oninput=()=>{
      const q=norm(field.value);
      const result=[...fixed,...features,...glossary].filter(row=>!q||norm(row.join(' ')).includes(q));
      if(q)result.push(...rows.filter(x=>x.search.includes(q)).sort((a,b)=>+norm(b.f.title).includes(q)- +norm(a.f.title).includes(q)).map(x=>[video(x.f.i).slice(1),x.f.title]));
      $('#hits').innerHTML=result.map(([k,t])=>`<a href="#${e(k)}"><b>${e(t)}</b><span>→</span></a>`).join('')||'<p>No matches. Try a different spelling.</p>';
    };field.oninput();
 }
 Object.assign(G,{archive,routes,film,find});
})();

;
(() => {
 'use strict';
 const G=window.Guide;
 const { $, $$,e,p,by,films,words,data,list,num,clock,video,link,links,still,mark,figure,line,lead,titles }=G;
 const plug='https://plugplus.rittor-music.co.jp/learning/interview/r-906barbapapa/';
 const artist='https://note.com/stabilityai/n/n19cb6a69f02f';
 const show='https://www.youtube.com/watch?v=4mxIg8tHfqg&t=';
 const listnav=links=>'<div class="reading-list">'+links.map(([to,text,note])=>`<a href="#${e(to)}"><div><b>${e(text)}</b>${note?p(note):''}</div><span aria-hidden="true">→</span></a>`).join('')+'</div>';
 const notes=(pairs,summary='Sources')=>links(pairs)?`<details class="sources"><summary>${e(summary)}</summary><div class="refs">${links(pairs)}</div></details>`:'';
 const headline=(h,t)=>`<section class="reading"><h2>${e(h)}</h2>${p(t)}</section>`;
 const resource=(k,label)=>`<a class="deep-link" href="#${k}">${e(label)} →</a>`;
 function menu(k){
   const a=data.topics[k]||[];
   if(!a.length)return '';
   return `<section class="topic-reads"><h2>${({about:'More about the artist',watch:'Video guides',music:'Songs and lyrics',stories:'Story guides',art:'How the pictures work'})[k]}</h2><div class="guide-menu">${a.map(x=>`<a href="#${k}/${x.slug}">${still(by.get(x.i)?.plates[G.closest(x.i,x.t)?.j],x.caption)}<b>${e(x.title)}</b><span>→</span></a>`).join('')}</div></section>`;
 }
 function feature(k,slug){
    const set=data.topics[k],a=set?.find(x=>x.slug===slug);
    if(!a)return;
    const cue=x=>x.special==='ball1'?figure(31,52,x.caption,'ball1'):x.pair?`<div class="duo">${figure(12,20,'The round companion in the library has glowing eyes and a folding fan.')}${figure(2,198,'On the pavement, the eyes and round shape are familiar. The fan is gone.')}</div>`:Number.isInteger(x.i)&&by.has(x.i)&&Number.isInteger(x.t)?`<div>${figure(x.i,x.t,x.caption)}<a class="filmlink" href="${video(x.i)}">Read the guide to ${e(by.get(x.i).title)} →</a></div>`:'';
    const paired={letter:'letter',jaiball:'jaiball',shrimp:'shrimp',race:'synthecycle'};
    const cross=k==='music'?paired[slug]:k==='watch'?Object.keys(paired).find(key=>paired[key]===slug):'';
    const destination=k==='music'?'watch':'music';
    const side=cross&&data.topics[destination].find(x=>x.slug===cross);
    const other=side?resource(destination+'/'+side.slug,side.title):'';
    const specific=slug==='jaiball'?resource('music/jai-ball','Hear the announcer · 12 scenes in English'):slug==='shrimp'?resource('gesture','How Don’s dance travels from hip to wrist'):'';
    const language=x=>x.jp||x.en?`<div class="translation"><span lang="ja">${e(x.jp)}</span>${p(x.en)}</div>`:'';
    const next=set[(set.indexOf(a)+1)%set.length];
    return {title:a.title,html:`<article class="feature">
      ${lead(a.title,a.intro,'#'+k,titles[k])}
      ${specific}
      ${cue(a)?'<div class="keyshot">'+cue(a)+'</div>':''}
      ${list(a.sections).map(x=>`<section class="${x.pair?'compare-faces':cue(x)?'two-col':'reading'}"><div>
        <h2>${e(x.heading)}</h2>${p(x.text)}${language(x)}${p(x.note)}</div>${cue(x)}</section>`).join('')}
      ${other}${notes(a.sources)}${list(a.related).some(i=>by.has(i))?`<h2>Watch and read</h2>${a.related.map(i=>line(i)).join('')}`:''}
      <nav class="endnav"><a href="#${k}">← ${titles[k]}</a>${next!==a?`<a href="#${k}/${e(next.slug)}">${e(next.title)} →</a>`:''}</nav></article>`};
 }
 function about(){
    return {title:'About the artist',html:lead('Who makes these videos?','Barbapapa is a Japanese musician and animator. He also releases music under the name Kakeru. He says he makes the music and the pictures himself. Other people sometimes contribute a voice or a performance. You can check the credits on each upload.')+
    `<section class="two-col"><div><h2>Why he opened his files</h2>
    <p>Someone was reportedly claiming to be one half of a two-person act. In November 2025, Barbapapa went live on YouTube to explain that the channel was a solo project. He showed his audience the music and the animation in progress.</p>
    <div class="refs">${link('Hear the explanation at 13:57',show+'837s')} ${link('Yutura’s account in Japanese','https://yutura.net/news/archives/145969')}</div></div>
    <div>${still('stream2','The creator displays the Blender viewport to viewers.')}<div class="caption">Barbapapa’s 3D workspace, from that broadcast.</div></div></section>
    <section class="two-col"><div><h2>What he uses</h2>
    <p>In the livestream you can see an arrangement in Ableton Live, where he layers the instruments and changes their sound over time. He told producer r-906 that he used FL Studio before switching to Live.</p>
    <p>He builds and animates the scenes in Blender. In a 2023 interview, he named AviUtl as his video editor and put the time for one piece at two to four weeks.</p>
    <div class="refs">${link('Music at 38:48',show+'2328s')} ${link('Blender at 50:26',show+'3026s')} ${link('Conversation with r-906',plug)} ${link('The 2023 interview',artist)}</div></div>
    <div>${still('stream1','Rows of instruments and notes in Ableton Live.')}<div class="caption">The song arranged track by track in Ableton Live.</div></div></section>
    ${menu('about')}
    <section class="topic-reads"><h2>Where to find him</h2>
    <div class="reading"><p>Barbapapa posts the videos on ${link('YouTube as @ajotto','https://www.youtube.com/@ajotto/videos')}. The description of ${link('Out of Ink','https://www.youtube.com/watch?v=dCmc5FvZh5s')} points to the same handle on ${link('X, formerly Twitter','https://x.com/ajotto')}. For the music on its own, try ${link('Kakeru’s album','https://linkco.re/vxZX0gVz?lang=en')}.</p></div>
    ${line(94,'When the channel had a hundred subscribers, a presenter with a fish for a head asked the audience to help choose a name.')}</section>
    <section class="topic-reads"><h2>Where fans compare notes</h2>
    <div class="reading"><p>These unofficial Japanese sources are a good place to see what other viewers noticed.</p>
    <p>${link('The fan index','https://wikiwiki.jp/papa-kakeru/')} tracks characters, recurring jokes and transcripts, including the child’s letter from the Communist morning show.</p>
    <p>${link('Sarasara Makura’s concert diary','https://note.com/sarasara_makura/n/nd2486b00c007')} describes the pleasure of shouting a familiar line about dental braces with a room full of strangers.</p>
    <p>${link('Yun Kōga’s personal essay','https://note.com/kouga_yun/n/nccfe317c141d')} recalls borrowing a newly installed ruler’s line at snack time. It helps to have someone at the table who recognizes it.</p></div></section>`};
 }
 function watch(){
    return {title:'Watch with English notes',html:lead('What to watch first','Try Jai Ball, an invented school sport where the players dance. Open any guide below to follow the story in English and play short scenes.')+
      menu('watch')+listnav([['routes','Choose from 14 viewing routes'],['archive','All 109 videos in English']])};
 }
 function music(){
    return {title:'Music and lyrics',html:lead('Can you hear who has the ball?','Jai Ball is a cartoon about a made-up school sport. Two teams, Red and Blue, each have a band in the stands. When a player steals the ball, that player’s band takes over the soundtrack.')+
    `<section class="listen-pair"><div>${figure(31,94,'Red · A harsh bass drum buzzes under Masaoka’s feet.')}<p>Producer r-906 calls this sound <b>hardstyle</b>. The low thump of a drum is distorted until it growls. Listen for a beat of silence.</p></div>
    <div>${figure(31,52,'Blue · Ōmatsu starts to dance as the music changes.','ball1')}<p>Blue plays smoother electronic dance music. The drum has a rounder sound, and the brighter notes in the gaps make the rhythm bounce.</p></div></section>
    <section class="listening"><h2>Pass the ball by ear</h2><p>Try the change yourself. These two short loops were made for this guide. Press Start, then switch between Red and Blue. You’ll hear the band change on the next beat.</p>
      <div id="rhythm"></div>
      <div class="refs">${link('r-906 and Barbapapa discuss the two teams',plug)} ${link('Mushibu, a viewer, on following the game by ear','https://note.com/musibuno0902/n/n5f330401b5c2')}</div>
    </section>
    ${resource('music/jai-ball','Read the announcer’s commentary in English')}
    <section class="expand-listen">
      <h2>How do you give a loudspeaker a voice?</h2>
      <div>
        <p>The announcer in <a href="${e(data.base)}slipper-cup">Slipper Cup</a>, a game made for this guide, starts as a buzz. Change the shape of his vowels, then listen to three original songs with the voices and instruments on separate tracks.</p>
        <nav aria-label="Music made for this guide">
          <a href="${e(data.base)}voice/">Make the voice →</a>
          <a href="${e(data.base)}ep/">Hear all three songs</a>
          <a href="${e(data.base)}mix/">Mix the tracks</a>
          <a href="${e(data.base)}records/">Nine songs for impossible jobs →</a>
        </nav>
      </div>
    </section>
    ${menu('music')}
    <section class="topic-reads"><h2>Jokes in the Japanese</h2>${listnav(data.wordplay.slice(2).map(x=>['wordplay-'+x.slug,x.title]))}</section>`,
    bind(){return window.initRhythm($('#rhythm'))}};
 }
 function broadcast(){
    const frames=['ball4','film031-0016','ball5','ball1','ball6','ball7','ball3','film031-0124','ball8','film031-0164','ball9','ball11'];
    const heads=['A championship for school musicals','The announcer trips over the opening line','Red launches its star player','Blue steals the ball','Why is he holding that pose?','The players give the signal','The fruit comes apart','Watch the other shoulder','The game moves into the sky','Red guards the wrong player','A run up a building','The scoreboard breaks'];
    const pun='He says the game is about to begin and has already begun. In Japanese, the phrase for opening hostilities uses hibuta, the cover over the priming powder of an old gun. He says mabuta, an eyelid. He also mixes the expressions for opening fire and raising a curtain. Barbapapa told producer r-906 he spotted the mistake and kept it.';
    return {title:'Jai Ball in English',html:lead('Jai Ball, play by play','Two high schools put on a musical disguised as a sporting event. Each side has two players, a band and its own sound. The score is kept in fruit. The announcer treats all of this as perfectly ordinary.','#music','Music')+
    `<p class="reading">These are condensed English retellings of the calls and exchanges. The last two follow the action once the music takes over. The time buttons play the original Japanese.</p>
    <div class="calls">${data.calls.map(([t,len,who,what,note],j)=>`<section class="two-col"><div><h2>${e(heads[j])}</h2><strong>${e(who)}</strong>${p(what)}<div class="aside">${p(j===1?pun:note)}</div></div>
    ${figure(31,t,heads[j],frames[j],j===0,len)}</section>`).join('')}</div>
    ${headline('How much is a watermelon worth?','A fan tried counting a banana as one point and a watermelon as three. The numbers stop adding up when Red is said to have a narrow lead. In a show that feels so much like a real match, it’s tempting to work out rules even the announcer never explains.')}
    ${notes([...by.get(31).links,['How the two Japanese idioms differ','https://bunshun.jp/articles/-/47368']])}${line(31)}`};
 }
 function stories(){
    return {title:'Stories and recurring characters',html:lead('Two schoolboys keep turning up','Nyori is so much bigger than Debisu that a high five could hurt him. Once the boys become friends, their teacher sends them out on increasingly dangerous jobs. Their walk home becomes one of the few places they seem safe.')+
    resource('callback-walk','Watch how the walk home changes')+menu('stories')+
    `<section class="topic-reads"><h2>Nyori and Debisu in order</h2>${[52,44,40,22].map(i=>line(i)).join('')}</section>
    <section class="topic-reads"><h2>What comes back in other videos?</h2>${listnav(data.callbacks.slice(1).map(x=>['callback-'+x.slug,x.title]))}</section>`};
 }
 function thread(key,slug){
   const word=key==='wordplay',x=data[word?'wordplay':'callbacks'].find(x=>x.slug===slug);
   if(!x)return;
   const air=word&&slug==='air';
   const heading=air?'A child gets the host to insult the leader':x.title;
   const desc=air?'In a parody of Communist children’s television, a presenter called Big Brother teaches children to watch their families for signs of disloyalty. Then he opens a letter from an eight-year-old.':x.deck;
   const letter='A classmate thinks school makes everyone the same. She wants to leave the country. The child has drawn a picture of reporting her to the authorities. The host loves the drawing. The girl in green is the classmate. We never learn the gender of the child who wrote in.';
   const pen='The child’s pen name means “The leader’s an idiot. Come at me, authorities!” Big Brother reads it once to introduce the letter. Then he thanks the sender by name. He’s so pleased with the child’s loyalty that he broadcasts the insult twice.';
   return {title:heading,html:lead(heading,desc,word?'#music':'#stories',word?'Music and language':'Stories')+
    (air?`<div class="reading">${p(letter)}${p(pen)}<button class="primary" ${mark(42,32,27)}>▶ &nbsp; Hear the whole letter · 27 seconds</button></div>`:'')+
    x.points.map(point=>{
       const [i,t]=point, [h,text]=word?point.slice(5,7):point.slice(2,4);
       return `<section class="two-col"><div><h2>${e(h)}</h2>${word?`<div class="translation"><span lang="ja">${e(point[2])}</span><i>${e(point[3])}</i>${p(point[4])}</div>`:''}${p(text)}${point[7]?`<div class="refs">${link(...point[7])}</div>`:''}</div><div>${figure(i,t,i===42&&t===49?'The host thanks the sender again.':'',i===42&&t===49?'school6':'')}<a class="filmlink" href="${video(i)}">${e(by.get(i).title)} →</a></div></section>`;
    }).join('')+p(x.ending)+(x.source?link(...x.source):'')+(air?notes(by.get(42).links):'')};
 }
 function art(){
    return {title:'How the animation works',html:lead('Which movements deserve the work?','In Jai Ball, a stiff run can be funny on its own. But when a player wins the ball and dances, his weight has to shift convincingly. Spend the same effort on both and you lose some of the surprise.')+
    `<div class="duo">${figure(31,94,'Running · The straight orange streaks do much of the work.')}${figure(31,52,'Dancing · Watch how the player’s weight settles on one foot.','ball1')}</div>
    ${listnav([['gesture','How a ripple travels from hip to wrist'],['fundamentals','Compare moving examples of animation techniques'],['art/words','Find the right words for a reference'],['prompts','Build a prompt for your own project']])}
    ${menu('art')}
    <section class="topic-reads"><h2>Compare scenes across videos</h2>${listnav(data.ideas.map(x=>['idea-'+x.id,x.title]))}</section>`};
 }
 function gesture(){
    return {title:'How a dance travels',html:lead('The joke needs a good dancer','A singer with a fried shrimp on his head could get a laugh just standing still. Then he moves. His hips start to turn, his shoulders catch up and the wrist follows last. His solemn face and the hand holding the microphone barely react.','#art','Art')+
    `<div class="duo">${figure(35,46,'Follow the free hand while the singer delivers his line.','don4')}${figure(35,68,'Arms up. Now follow the elbow as the arms come down.')}</div>
    ${headline('Overlapping action','Animators use this term when one part of a movement is still finishing as the next part begins. Move the hips, shoulders and hand together and the whole body looks hinged. A slight delay makes the gesture travel.')}
    ${window.gesture?'<iframe id="gesture-demo" title="Compare the timing of a gesture" sandbox="allow-scripts" allow="camera &apos;none&apos;; microphone &apos;none&apos;"></iframe>':''}
    ${line(35)}${resource('fundamentals','See more movement comparisons')}`,
    bind(){
      const demo=$('#gesture-demo');if(!demo)return;
      const resize=ev=>{
        if(ev.source!==demo.contentWindow)return;
        const h=ev.data?.bookkeepingHeight;
        if(Number.isInteger(h)&&h>=280&&h<2100)demo.style.height=h+'px';
      };
      window.addEventListener('message',resize);
      if(window.gesture==='plaza.html')demo.src=document.body.dataset.base+'plaza.html#guide';else demo.srcdoc=window.gesture;
      return ()=>window.removeEventListener('message',resize);
    }};
 }
 function dictionary(id){
    const w=words.find(x=>x.id===id);
    if(!w){
       const groups=[[0,9,'Comedy and character'],[9,18,'Movement and framing'],[18,27,'Light, surface and color'],[27,36,'Graphics and editing'],[36,48,'Sound and music']];
       return {title:'Art vocabulary',html:lead('Words for what you see','Choose a term to see it at work in several videos. Each entry explains how to distinguish it from another technique and offers a line of direction you can copy.','#art','Art')+
       '<div class="word-index">'+groups.map(([a,b,label])=>`<section><h2>${label}</h2>${listnav(words.slice(a,b).map(x=>['art/word-'+x.id,x.term[0].toUpperCase()+x.term.slice(1)]))}</section>`).join('')+'</div>'};
    }
    const next=words[(words.indexOf(w)+1)%words.length];
    return {title:w.term,html:lead(w.term,w.means,'#art/words','All terms')+
     `<div class="duo">${w.examples.map(x=>`<div>${figure(x.i,x.t,x.note)}<a href="${video(x.i)}">${e(by.get(x.i)?.title)} →</a></div>`).join('')}</div>
      ${headline('Compare with '+w.confusedWith,w.difference)}${headline('How to ask for it',w.direction)}${p(w.pitfall)}
      <div class="do"><button class="primary" id="copy-direction">Copy direction</button><a href="#prompts">Build a prompt →</a></div>
      <nav class="endnav"><a href="#art/words">All terms</a><a href="#art/word-${e(next.id)}">${e(next.term)} →</a></nav>`,
      bind(){$('#copy-direction').onclick=()=>G.copy(w.direction)}};
 }
 function idea(id){
    const x=data.ideas.find(x=>x.id===id);if(!x)return;
    const shot=c=>`<div>${figure(c.i,c.t,c.detail)}<a class="filmlink" href="${video(c.i)}">${e(by.get(c.i).title)} →</a></div>`;
    return {title:x.title,html:lead(x.title,x.summary,'#art','Art')+`<div class="duo">${x.examples.map(shot).join('')}</div>
    <section class="two-col">${headline('Does it always work?',x.objection)}${shot(x.counter)}</section>${headline('Try this in a project',x.insight)}<div class="do"><button class="primary" id="copy-idea">Copy idea</button><a href="#prompts">Build a prompt →</a></div>`,
    bind(){$('#copy-idea').onclick=()=>G.copy(x.title+'\n'+x.insight+'\n'+data.base+'#idea-'+x.id)}};
 }
 function library(){
   const base=data.base+'downloads/';
   return {title:'Sources and downloads',html:lead('Sources and downloads','This guide covers 109 videos from a December 2026 snapshot of the channel’s Videos tab. It leaves out one non-video listing. Livestreams and live shows appear as sources for particular questions.')+
   `<section class="reading"><h2>What we could check</h2><p>For 106 videos we could check preview frames against the Japanese titles and public descriptions. The archive includes 526 time-stamped stills from those videos. The pictures are small YouTube preview frames near each playback time. For three age-restricted entries we had listings and written accounts only. Their pages explain those limits.</p>
   <p>We had timed automatic captions for 34 videos. They can miss whole jokes and invent words over music. We checked key passages against on-screen text, published lyrics, accounts from Japanese viewers and interviews with the artist where available. The English notes condense the dialogue. Short quotations and translations appear where the wording matters.</p>
   <p>For the sources behind a specific scene, open the video page and expand <b>Sources and limits</b>. Fan interpretations can be helpful even when the film leaves a question open, such as who won Jai Ball.</p>
   <div class="refs">${link('Barbapapa on YouTube','https://www.youtube.com/@ajotto/videos')} ${link('The creator’s livestream',show+'837s')} ${link('Barbapapa and r-906',plug)} ${link('Interview on the production process',artist)}</div></section>
   <section class="reading"><h2>Keep a copy</h2><p>The single page includes the notes, stills and listening demo. Original videos play online. The library includes individual essays, frame references and structured data for creative work.</p>
   <div class="refs"><a href="${base}strange-signals.html" download="Barbapapa.html">Portable guide ↓ HTML</a><a href="${base}strange-signals-library.zip" download="Barbapapa-library.zip">Research library ↓ ZIP</a>
   <button data-export="brief">Agent brief ↓ JSON</button><button data-export="videos">All videos ↓ JSON</button></div></section>`,
   bind(){$$('[data-export]').forEach(b=>b.onclick=()=>{const k=b.dataset.export,a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(k==='brief'?data.brief:films)],{type:'application/json'}));a.download='Barbapapa-'+k+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)})}};
 }
 Object.assign(G,{about,watch,stories,music,broadcast,thread,art,gesture,dictionary,idea,feature,library,listnav});
})();

;
window.playSeeds={"ideas":[["deadpan","Deadpan Japanese absurdism",["a","b","c","01","18","19"]],["parody","Parody",["b","c","06","18","21"]],["escalation","escalation by repetition",["a","b","c","21"]],["anticlimax","abrupt anticlimax",["a","b","c","01","10","17","19"]],["mismatch","mundane location with mismatched CG assets",["a","b","c","19"]],["puppetry","uncanny 3D puppetry with a stiff mask face on a human-proportioned body",["a","b","c","19"]],["hybrid","Hybrid character design",["03"]],["hyperbole","Visual hyperbole",["09"]],["scalecontrast","Scale contrast",["03"]],["weight","Weight shift",["05","19"]],["openpose","Open pose",["09"]],["silhouette","Silhouette",["07"]],["ensemble","Ensemble staging",["07"]],["twoshot","Two-shot",["05","24"]],["highangle","High-angle shot",["08"]],["fixedframe","Static shot",["23"]],["cropping","Cropping",["07"]],["symmetry","Bilateral symmetry",["13","24"]],["texture","Texture contrast",["07","24"]],["resolution","Apparent image resolution",["14"]],["specular","Specular reflection",["08"]],["glow","Glow",["b","c","15"]],["mono","Monochrome",["13"]],["accent","Accent color",["02"]],["saturation","High color saturation",["14"]],["collage","Digital collage",["14"]],["noise","Visual noise",["15"]],["speedlines","Speed lines",["09"]],["outlinedtype","Outlined lettering",["14"]],["superimposition","Superimposition",["15"]],["hud","Heads-up display",["20"]],["insert","Insert shot",["18"]],["styleshift","Change of visual style",["06"]],["montage","Montage",["b","c","04","06","18"]],["motif","Visual motif",["17","22"]],["bookend","Bookending",["16","20"]],["synthesis","Vocal synthesis",["10","12","19","22","record-01","record-02","record-03","record-04","record-05","record-06","record-07","record-08","record-09"]],["chant","Chant",["11"]],["response","Call and response",["10","21","23"]],["number","Musical number",["05"]],["foundsound","Found sound",["10","20","23","record-01","record-02","record-03","record-04","record-05","record-06","record-07","record-08","record-09"]],["arrangement","Arrangement",["b","c","10","12","19","record-01","record-02","record-03","record-04","record-05","record-06","record-07","record-08","record-09"]],["bass","Bass",["10","11","12","21","chair-folding-finals","half-price-at-759","the-platform-is-leaving","hear-the-mix","record-01","record-02","record-03","record-04","record-05","record-06","record-07","record-08","record-09"]],["drumandbass","Drum and bass",["11","record-08"]],["drop","Drop",["04","10","record-05"]],["visualizer","Music visualizer",["11"]],["opening","Opening theme",["12"]],["outro","Outro",["06","12"]],["scene-diegetic-interface","diegetic interface",["01","23"]],["scene-figure-ground-contrast","figure–ground contrast",["15"]],["scene-impact-frame","impact frame",["04"]],["scene-false-agency","false agency",["20"]],["scene-figure-ground-reversal","figure–ground reversal",["13"]],["scene-dream-continuity","dream continuity",["02","23"]],["scene-kinetic-typography","kinetic typography",["22"]],["scene-restricted-point-of-view","restricted point of view",["16"]],["scene-repetition-with-variation","repetition with variation",["11","23"]],["scene-mock-field-report","mock field report",["04"]],["scene-foreground-occlusion","foreground occlusion",["04"]],["scene-exaggerated-scale","exaggerated scale",["08"]],["scene-comic-escalation","comic escalation",["18"]],["scene-figure-ground-ambiguity","figure–ground ambiguity",["02"]],["scene-extended-metaphor","extended metaphor",["16"]],["scene-chorus-line","chorus line",["21"]],["scene-real-time-narration","real-time narration",["04"]],["scene-visual-refrain","visual refrain",["18","24"]],["scene-autostereogram","autostereogram",["15"]],["scene-deadpan-juxtaposition","deadpan juxtaposition",["01"]],["scene-false-choice","false choice",["17","24"]],["scene-shape-repetition","shape repetition",["13"]],["scene-frame-narrative","frame narrative",["17"]],["scene-escalating-demonstration","escalating demonstration",["22"]],["scene-sound-image-synchronization","sound–image synchronization",["19","record-01","record-02","record-03","record-04","record-05","record-06","record-07","record-08","record-09"]],["scene-restricted-framing","restricted framing",["20"]],["scene-scale-cues","scale cues",["08"]],["scene-elliptical-storytelling","elliptical storytelling",["17"]],["scene-visual-analogy","visual analogy",["01"]],["scene-bathos","bathos",["03","13","21"]],["scene-selective-animation","selective animation",["b","c","19"]],["scene-subjective-camera","subjective camera",["20"]],["scene-visual-continuity","visual continuity",["20"]],["scene-radial-montage","radial montage",["06"]],["scene-overlapping-action","overlapping action",["05"]],["scene-bureaucratic-bathos","bureaucratic bathos",["13"]],["scene-industrial-scale-cues","industrial scale cues",["08"]],["scene-incongruity","incongruity",["15"]],["scene-seasonal-montage","seasonal montage",["04"]],["scene-false-ending","false ending",["06","11"]],["scene-multiplication-and-reversal","multiplication and reversal",["20","24"]],["scene-dramatic-irony","dramatic irony",["16"]],["scene-forced-perspective","forced perspective",["09"]],["scene-spiral-composition","spiral composition",["08"]],["scene-procedural-euphemism","procedural euphemism",["16","22"]],["scene-contact-shadow","contact shadow",["b","c","08"]],["scene-cosmic-scale-reversal","cosmic scale reversal",["06"]],["scene-selective-color","selective color",["09"]],["scene-stride-matching","stride matching",["05","24"]],["scene-negative-space-in-motion","negative space in motion",["05","23"]],["scene-blocking-for-unequal-partners","blocking for unequal partners",["03"]],["scene-ensemble-design","ensemble design",["07"]],["scene-comic-time-dilation","comic time dilation",["01"]],["scene-reflected-symmetry","reflected symmetry",["20"]],["scene-visual-pun","visual pun",["13"]],["scene-fixed-vantage-point","fixed vantage point",["04"]],["scene-visual-reprise","visual reprise",["02"]],["scene-mock-explanation","mock explanation",["02"]],["scene-near-miss","near miss",["02","20"]],["scene-anthropomorphism","anthropomorphism",["16"]],["scene-corporate-satire","corporate satire",["14"]],["scene-reveal-through-occlusion","reveal through occlusion",["08"]],["scene-synchronized-contrast","synchronized contrast",["12"]],["scene-interrupted-fable","interrupted fable",["17"]],["scene-change-of-venue","change of venue",["05"]],["scene-typographic-personification","typographic personification",["03"]],["scene-disproportionate-reward","disproportionate reward",["01"]],["scene-circular-choreography","circular choreography",["21"]],["scene-interruption","interruption",["18"]],["scene-visual-metaphor","visual metaphor",["15"]],["scene-speech-rhythm","speech rhythm",["10","16"]],["scene-genre-parody","genre parody",["18"]],["scene-minimal-expression","minimal expression",["07"]],["scene-emblem-as-character","emblem as character",["13"]],["scene-visual-multiplication","visual multiplication",["15"]],["scene-found-rhythm","found rhythm",["11"]],["scene-rhythmic-repetition","rhythmic repetition",["12"]],["scene-associative-montage","associative montage",["06"]],["scene-comic-timing","comic timing",["18","22"]],["scene-secondary-motion","secondary motion",["09","21"]],["scene-comic-framing","comic framing",["07"]],["scene-visual-weight","visual weight",["09"]],["scene-mock-product-demonstration","mock product demonstration",["14"]],["scene-freeze-pose","freeze pose",["09"]],["scene-instant-replay","instant replay",["04","21"]],["scene-opening-montage","opening montage",["06"]],["scene-verbal-irony","verbal irony",["17"]],["scene-held-close-up","held close-up",["23"]],["scene-drawing-song","drawing song",["11"]],["scene-direct-address","direct address",["17","22"]],["scene-typographic-emphasis","typographic emphasis",["13"]],["scene-comic-contradiction","comic contradiction",["14"]],["scene-prosodic-variation","prosodic variation",["11"]],["scene-deadpan-monologue","deadpan monologue",["16"]],["scene-jingle-variation","jingle variation",["12"]],["scene-inversion","inversion",["03"]],["scene-pareidolia","pareidolia",["02"]],["scene-deformation","deformation",["19"]],["scene-graphic-overlay","graphic overlay",["21"]],["scene-cultural-shorthand","cultural shorthand",["03"]],["scene-single-take-performance","single-take performance",["05"]],["scene-photographic-collage","photographic collage",["14"]],["scene-format-parody","format parody",["b","c","06"]]],"works":{"a":"Gentle Cycle","b":"The Airborne Slipper Cup","c":"Tomorrow’s Lines","01":"One Second of the Afternoon","02":"The Passing Place","03":"A Tonne & a Second","04":"Blind Spot","05":"Second Bell","06":"Valley Eight: A Short Break","07":"The Rescuers of Mere","08":"The Mending Works","09":"Lunar Hurdles","10":"High Bid","11":"Draw by Ear","12":"After You","13":"Night Ferry","14":"Won’t Take a Penny","15":"One Day Ahead","16":"The Underbidder","17":"Night, by the Yard","18":"The Thursday Test","19":"Fall School","20":"The Moth Meridian","21":"Final Passage","22":"The Apology Bell","23":"The Palace Baths","24":"What the Silk Keeps","chair-folding-finals":"Chair Folding Finals","half-price-at-759":"Half Price at 7:59","the-platform-is-leaving":"The Platform Is Leaving","gym-announcer":"The gym announcer","hear-the-mix":"Hear the mix","record-01":"Fold the Sea","record-02":"Bite Down, Darling","record-03":"A Bainha do Dia","record-04":"The Moon Is Stuck","record-05":"Room for Rain","record-06":"Ne quittez pas","record-07":"Thunder, Returned","record-08":"Before the Birds Wake","record-09":"The Last Projectionist"},"count":41};
/* Attach to the original prompt builder, retaining each saved film draft and all existing hashes. */
(()=>{
 'use strict';
 const install=window.installPrompts,seeds=window.playSeeds;
 if(!install||!seeds)return;
 const norm=t=>t.trim().normalize('NFKC').toLocaleLowerCase();
 const terms=new Map(seeds.ideas.map(row=>[norm(row[1]),row]));
 const label=n=>n===1?'1 brief':n+' briefs';
 window.installPrompts=function(host,api){
   const base=window.guideData.base;
   const start=location.protocol==='file:'?base:new URL(document.body.dataset.base||'./',document.baseURI).href.split(/[?#]/)[0];
   const gallery=start+'play/';
   const $=q=>host.querySelector(q);
   const add=(root,t,c,text,href)=>{
     let el=document.createElement(t);el.className=c;el.textContent=text;
     if(href)el.href=href;root.append(el);return el
   };
   function selected(){
     for(const item of host.querySelectorAll('#pr-selected .pr-word')){
       if(item.querySelector('.seed-count'))continue;
       const row=terms.get(norm(item.querySelector('span').textContent));
       if(!row)continue;
       const [id,term,list]=row;
       const a=add(item,'a','seed-count',label(list.length),gallery+'#idea/'+id);
       a.setAttribute('aria-label',label(list.length)+' containing '+term);
       item.insertBefore(a,item.querySelector('button'));
     }
     const msg=$('.seed-confirm');
     if(msg&&!Array.from(host.querySelectorAll('#pr-selected .pr-word span')).some(el=>norm(el.textContent)===msg.dataset.term))msg.remove()
   }
   function suggestions(){
     for(const box of host.querySelectorAll('#pr-dictionary .pr-suggestion')){
        const row=terms.get(box.querySelector('[data-pr-add]')?.dataset.prAdd);
        if(!row||box.querySelector('.seed-by'))continue;
        const [id,term,list]=row,read=box.querySelector('a');
        const links=add(box,'div','seed-by','');
        if(list.length){
          const details=add(links,'details','seed-list','');
          const summary=add(details,'summary','',label(list.length));
          summary.setAttribute('aria-label','Show '+label(list.length)+' containing '+term);
          for(const slug of list)add(details,'a','',seeds.works[slug],gallery+'#work/'+slug+'/idea/'+id);
          add(details,'a','seed-all','See all together →',gallery+'#idea/'+id);
        }else add(links,'a','seed-count','0 briefs',gallery+'#idea/'+id);
        if(read)links.append(read);
     }
   }
   window.refreshPromptIdeas=suggestions;
   install(host,api);
   const promo=add(host,'section','seed-promo','');
   promo.setAttribute('aria-label','Try the prompts');
   $('.pr-head').before(promo);
   const copy=add(promo,'div','seed-copy','');
   add(copy,'span','pr-kicker','A test of the wording');
   add(copy,'h2','','Try the prompts');
   add(copy,'p','','What does “a stiff mask face” mean? One team put a mask on a man. Another gave a sports star a face that barely moves. Play the games and see the words that led to each one.');
   const actions=add(copy,'div','seed-actions','');
   add(actions,'a','primary','Browse '+label(seeds.count)+' →',gallery);
   add(actions,'a','','Explore '+seeds.ideas.length+' ideas',gallery+'#ideas');
   const art=add(promo,'div','seed-art','');
   for(const slug of ['a','b','c']){
      const link=add(art,'a','','',gallery+'#work/'+slug);
      const img=add(link,'img','','');img.src=window.trialShots[slug.toUpperCase()];img.alt='';img.width=480;img.height=270;
      add(link,'span','',seeds.works[slug])
   }
   const oldLink=$('.pr-test a');
   if(oldLink)oldLink.after(add(document.createElement('div'),'a','seed-full','Compare all the prompts →',gallery));
   const raw=new URL(location.href),incoming=raw.searchParams.get('use');
   const row=seeds.ideas.find(w=>w[0]===incoming);
   const alreadyChosen=row&&Array.from(host.querySelectorAll('#pr-selected .pr-word span')).some(el=>norm(el.textContent)===norm(row[1]));
   if(row&&(alreadyChosen||window.addPromptIdea?.(row[1]))){
     const msg=add($('.pr-picks'),'p','seed-confirm','');
     msg.dataset.term=norm(row[1]);
     msg.setAttribute('role','status');msg.append('Your draft includes “'+row[1]+'”. ');
     add(msg,'a','','Back to the briefs',gallery+'#idea/'+row[0]);
     raw.searchParams.delete('use');history.replaceState(history.state,'',raw);
     requestAnimationFrame(()=>{if(host.isConnected)$('.pr-head')?.scrollIntoView({block:'start'})})
   }
   selected();
   new MutationObserver(selected).observe($('#pr-selected'),{childList:true});
   if(!window.addPromptIdea)new MutationObserver(suggestions).observe($('#pr-dictionary'),{childList:true});
 };
})();
;
(() => {
 'use strict';
 const G=window.Guide;
 const { $, $$,titles,e,p,by,idMap,data,words,video,lead,pop,api }=G;
 const main=$('#main'),menu=$('#menu'),btn=$('#menubtn');
 const roots=['about','watch','stories','music','art','fundamentals','prompts','archive'];
 menu.innerHTML=roots.map(k=>`<a href="#${k}">${titles[k]}</a>`).join('')+`<a class="play-link" href="${e(data.base)}play/">Try the prompts</a>`;
 const openMenu=open=>{btn.setAttribute('aria-expanded',String(open));menu.classList.toggle('open',open)};
 btn.onclick=()=>openMenu(btn.getAttribute('aria-expanded')!=='true');
 $('#search').onclick=()=>{openMenu(false);G.find()};
 addEventListener('keydown',ev=>{
   if(ev.key==='Escape')openMenu(false);
   if(ev.key==='/'&&!ev.ctrlKey&&!ev.metaKey&&!pop.open&&!ev.target.closest('input,select,textarea,[contenteditable]')){ev.preventDefault();G.find()}
 });
 const former={desk:'about',community:'about/fans','inside-motion':'about/studio','inside-sound':'about/studio',cinema:'watch',connections:'stories',archive:'archive',sound:'music',rhythm:'music',lyrics:'music',lab:'gesture',motionwrap:'gesture',don:'gesture',contrast:'gesture',moveslab:'fundamentals',director:'prompts',kit:'prompts',prompt:'prompts',brief:'prompts',sources:'library',wall:'art',overview:'about',collection:'library',findings:'art',synthesis:'art',flask:'experiments',counterpoint:'experiments',checks:'experiments','film-ball-call':'music/jai-ball','film-school-letter':'wordplay-air','film-ball-eyelid':'music/jaiball',top:'home'};
 const filmKeys={ball:31,don:35,dream:7,school:42,ride:25,points:36,hr:46,pal:28,giant:27,last:0,bird:81,teto:1,sold:13,guest:30,faith:43,park:65};
 function alias(path){
   if(/^experiments[-/][ABC]$/i.test(path))return 'experiments-'+path.slice(-1).toUpperCase();
   if(Object.hasOwn(former,path))return former[path];
   if(/^(film|look)-/.test(path)){const n=filmKeys[path.split('-')[1]];return n!=null?video(n).slice(1):'watch'}
   if(path.startsWith('term-'))return 'fundamentals';
   if(path.startsWith('line-'))return 'music';
   if(path.startsWith('game-'))return 'experiments';
   if(/^nyori-/.test(path))return 'stories/nyori';
   return path;
 }
 const modules={prompts:'Prompts',fundamentals:'Fundamentals',experiments:'Experiments'};
 const comparisonKeys=['shape','space','repeat','scale','occlusion','parallax','rhyme','type','spacing','anticipate','overlap','plant','phase','step','hold','speed','shade','value','poly','shine','stage','angle','perspective','ortho','cut','smash','lower','ui','hierarchy','odd','split','mask'];
 const mounts={};
 let dispose=null,depart='',tour='';
 function get(path){
   const [root,slug]=path.split('/');
   const film=/^video-([\w-]{11})(?:~([tp])(\d+))?$/.exec(path);
   if(film&&idMap.has(film[1]))return G.film(idMap.get(film[1]),film[2],+film[3]);
   if(path==='music/jai-ball')return G.broadcast();
   if(/^tour-(30|60)$/.test(path))return G.tour(+path.slice(5));
   if(root==='art'&&slug?.startsWith('word-'))return G.dictionary(slug.slice(5));
   if(path==='art/words')return G.dictionary();
   if(slug)return G.feature(root,slug);
   if(['watch','stories','music','art','about','library','gesture'].includes(root))return G[root]();
   if(path==='archive'||path.startsWith('tape-'))return G.archive(path.slice(5));
   if(path==='routes'||path.startsWith('route-'))return G.routes(+path.slice(6));
   if(path.startsWith('idea-'))return G.idea(path.slice(5));
   if(/^(callback|wordplay)-/.test(path))return G.thread(...path.split('-'));
   const mode=path.match(/^(prompts|fundamentals|experiments)(?:-(\d+|[ABC]))?$/);
   if(mode){
      const k=mode[1],label=modules[k];
      const install=window['install'+label];
      if(install)return {title:titles[k],module:k,anchor:k==='experiments'&&mode[2]?'current-trial':'',bind(){
        const initial=!mounts[k];
        if(initial){const host=document.createElement('section');host.id=k;mounts[k]=host}
        main.replaceChildren(mounts[k]);
        const pair=comparisonKeys.indexOf(location.hash.slice(6));
        const selectPair=i=>{if(comparisonKeys[i])history.replaceState(history.state,'','#term-'+comparisonKeys[i])};
        if(initial)install(mounts[k],k==='fundamentals'?{...api,startPair:pair,selectPair}:api);
        if(k==='prompts'&&mode[2])window.promptFilm?.(+mode[2]);
        if(!initial)window['resume'+label]?.(pair);
        return ()=>window['pause'+label]?.();
      }};
      return k==='fundamentals'?G.gesture():G.dictionary();
   }
   if(path==='home')return {title:'Barbapapa',html:G.home(),bind:G.bindHome};
 }
 function render(){
   const path=alias(location.hash.slice(1)||'home');
   if(path==='main'){main.focus();return}
   // The page as scripts/tools/strange-signals-paint.mjs wrote it into the HTML: a reader may already be down it.
   const painted=!!main.querySelector(':scope>[data-painted]');
   if(depart&&path.startsWith('video-'))try{history.replaceState({returnTo:depart},'')}catch{}
   if(tour)try{history.replaceState({tour:+tour},'')}catch{}
   depart='';tour='';
   openMenu(false);
   if(pop.open)pop.close();
   if(typeof dispose==='function')dispose();
   let root=path.split('/')[0];
   if(/^(video-|tape-|route)/.test(root))root='archive';
   else if(root.startsWith('callback-'))root='stories';
   else if(root.startsWith('wordplay-'))root='music';
   else if(root==='gesture'||root.startsWith('idea-'))root='art';
   else if(root.startsWith('prompts-')||root.startsWith('experiments'))root='prompts';
   $$('#menu a').forEach(a=>a.hash==='#'+root?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
   const host=get(path)||{title:'Find a video',html:lead('Find a video or topic','This link no longer points to an article. Browse the archive or use Find above.','#archive','Open the archive')};
   main.innerHTML=host.html||'';
   document.title=host.title==='Barbapapa'?'Barbapapa · An English guide to the Japanese musician and animator':host.title+' · Barbapapa';
   dispose=host.bind?.();
   const bar=G.tourbar(history.state?.tour,path);
   if(bar){main.insertAdjacentHTML('afterbegin',bar);main.insertAdjacentHTML('beforeend',bar)}
   main.focus({preventScroll:true});
   const focus=host.anchor&&document.getElementById(host.anchor);
   if(focus)focus.scrollIntoView();else if(!painted)scrollTo(0,0);
 }
 document.addEventListener('click',ev=>{
   const a=ev.target.closest('a[href^="#"]');
   if(!a||ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey||ev.defaultPrevented)return;
   depart=a.dataset.return||'';
   tour=a.dataset.tour||'';
   if(a.hash===location.hash){ev.preventDefault();render()}
 });
 if(!location.hash&&document.body.dataset.first)history.replaceState(null,'','#video-'+document.body.dataset.first);
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 addEventListener('hashchange',render);render();
})();
