// A pocket cassette deck for the hidden chair. It lives outside the homepage's
// replaceable reader. Only the current tab remembers the tape and the playhead.
(() => {
  'use strict';
  if (window !== top || window.aoOpenTape) return;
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
      if (!x || !Number.isInteger(x.i) || !records[x.i] || !Number.isFinite(x.t) ||
          !Number.isFinite(x.v) || x.v < 0 || x.v > 1) return null;
      return { i: x.i, t: Math.max(0, Math.min(x.t, records[x.i][4])), v: x.v,
        side: x.side === 'left' ? 'left' : 'right', play: x.play === true,
        view: x.view === 'slim' ? 'slim' : 'tab' };
    } catch { return null; }
  }
  const init = window.aoFirstTape;
  delete window.aoFirstTape;
  let state = init ? fresh() : read();
  const clamp = (n, hi) => Math.max(0, Math.min(n, hi));
  const stamp = t => Math.floor(t / 60) + ':' + String(Math.floor(t) % 60).padStart(2, '0');
  const host = document.createElement('aside');
  host.id = 'tea-tape';
  host.setAttribute('aria-label', 'Cassette player');
  const root = host.attachShadow({mode: 'open'});
  const $ = id => root.getElementById(id);
  const audio = init?.audio || new Audio();
  audio.preload = 'none';
  let away = false, changed = 0, generation = 0, busy = false, lastMedia = null, controls = false;
  let anchor = null, moved = false;
  const icon = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  const pausePath = 'M8 5V19M16 5V19', start = 'M6 4L19 12L6 20Z';
  const pin = '<span class="pin"></span>';
  const barrel = '<b class="spindle"></b>';
  const stripes = '<span class="stripes"></span>';
  root.innerHTML = `
    <style>
      :host{all:initial;display:block;position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:48;box-sizing:border-box;font:14px/1.3 Arial,sans-serif;color:#182d33;--case:#ede9d9;--ink:#172b31;--key:#c44424;color-scheme:light;isolation:isolate}
      :host([data-side=left]){right:auto;left:max(14px,env(safe-area-inset-left))}
      :host([data-view=tab]){bottom:calc(60px + env(safe-area-inset-bottom))}
      *{box-sizing:border-box}button,input{font:inherit;color:inherit;cursor:pointer;margin:0;touch-action:manipulation}
      button{display:flex;align-items:center;justify-content:center;background:none;border:0;border-radius:5px;padding:0;line-height:1;min-width:35px;min-height:36px}
      button:focus-visible,input:focus-visible{outline:3px solid #0784b5;outline-offset:2px}
      button:hover{background:#152c3314}button:active{transform:translateY(1px)}
      svg{display:block;width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
      .top,.actions,.readout,.row,.spines,#mini,.controller{display:flex;align-items:center;justify-content:space-between}
      .top,.readout{font:700 11px/1.3 "Courier New",monospace;letter-spacing:.04em}
      .deck,#mini,#pocket{box-shadow:inset 0 0 0 1px #fff7,0 3px 0 #8f8b7e,0 5px 0 #354448,0 9px 26px #13192157;border:1px solid #1d2c31aa;background:linear-gradient(154deg,#faf6e7,#d7d3c4);border-radius:14px}
      .deck{width:min(340px,calc(100vw - 28px));max-height:calc(100dvh - 42px);overflow-y:auto;overscroll-behavior:contain;padding:2px 13px 12px;scrollbar-width:thin;scrollbar-color:#767169 transparent}
      .deck.arriving{overflow:visible}
      :host(:not([data-view=full])) .deck,:host(:not([data-view=slim])) #mini,:host(:not([data-view=tab])) #pocket{display:none}
      .top{margin:0 -4px 1px 1px;gap:5px}.top strong{display:flex;align-items:center;gap:7px;margin-right:auto;font:900 12px/1.4 Arial,sans-serif;letter-spacing:.13em}
      .stripes{display:inline-block;transform:skew(-18deg);width:21px;height:11px;background:repeating-linear-gradient(to right,var(--key) 0 5px,transparent 5px 8px)}
      .top button{min-width:32px;height:36px}.top button svg{height:16px;width:16px}
      #shell{position:relative;width:100%;background:linear-gradient(130deg,#434b49,#1d2628 64%,#373e3d);aspect-ratio:1.72;border-radius:9px;overflow:hidden;border:2px solid #101b1e;box-shadow:0 2px 2px #fff9,inset 0 2px 0 #69716c,inset 0 -3px #101b1f;padding:12px 14px}
      .pin{position:absolute;top:6px;left:6px;width:6px;height:6px;background:linear-gradient(45deg,#aaa 42%,#323d3b 43% 56%,#888 57%);border-radius:50%;box-shadow:0 0 0 1px #152423}
      .pin:nth-child(even){left:auto;right:6px}.pin:nth-child(n+3){top:auto;bottom:6px}
      .sticker{background:linear-gradient(105deg,#fff6d8,#e9ddbf);border:1px solid #f9f1d6;border-radius:5px;height:79%;box-shadow:0 1px 2px #0e1521;overflow:hidden;position:relative}
      .sticker .row{padding:4px 7px 3px;letter-spacing:.1em;font:700 10px/1.15 monospace}
      #kind{background:var(--key);color:white;border-radius:2px;padding:3px 5px;margin-right:6px}
      #jp{letter-spacing:.23em;font:700 11px/1.2 Arial}
      #song{font:900 clamp(14px,4.6vw,18px)/1.11 Arial,sans-serif;letter-spacing:-.036em;border-block:1px solid #66533666;padding:3px 7px 5px;text-align:left}
      .ribbon{position:absolute;bottom:0;left:0;right:0;height:49%;background:repeating-linear-gradient(to bottom,var(--key) 0 8%,transparent 8% 10%,var(--key) 10% 23%,transparent 23% 26%,var(--key) 26% 100%);display:grid;place-items:center}
      .bay{width:74%;height:82%;position:relative;display:flex;align-items:center;justify-content:space-between;background:#1e2828;box-shadow:inset 0 2px 3px #000c,0 0 0 1px #fbefd1a8;border-radius:6px;padding:0 3.5%}
      .spindle{position:relative;display:inline-block;width:17%;aspect-ratio:1;background:repeating-conic-gradient(#e2dfca 0 18deg,#162324 19deg 59deg);border-radius:50%;box-shadow:0 0 0 2px #f0ead0,0 0 0 4px #101818;animation:winding 2.6s linear infinite paused}
      .spindle:before{content:'';position:absolute;inset:24%;border-radius:50%;background:radial-gradient(circle,#2b3332 50%,#151d1d 55%);box-shadow:0 0 0 1px #161e1e}
      :host([data-playing]) .spindle{animation-play-state:running}
      @keyframes winding{to{transform:rotate(360deg)}}
      .window{width:54%;height:59%;position:relative;overflow:hidden;border:1px solid #15191a;border-radius:3px;background:#b8a88c;box-shadow:inset 0 1px 6px #0008}
      .window:before,.window:after{content:'';position:absolute;top:50%;border-radius:50%;background:repeating-radial-gradient(circle,#261b13 0 1.6px,#483222 2px 2.6px);width:65%;aspect-ratio:1;transition:transform .25s linear}
      .window:before{left:-35%;transform:translateY(-50%) scale(var(--out,1))}.window:after{right:-35%;transform:translateY(-50%) scale(var(--in,.3))}
      .window i{position:absolute;inset:0;background:linear-gradient(115deg,transparent 15%,#fff3 16% 36%,transparent 37% 65%,#fff2 66% 69%,transparent 70%);z-index:2}
      .window i:before{content:'';position:absolute;inset:0 8% 70%;background:repeating-linear-gradient(90deg,#181c1b99 0 1px,transparent 1px 9px)}
      .lip{position:absolute;bottom:0;left:15%;right:15%;height:17%;background:linear-gradient(#5a625c 3%,#273131 13%,#1a2327 95%);clip-path:polygon(5% 0,95% 0,100% 100%,0 100%)}
      .lip:before{content:'';position:absolute;inset:24% 4% 10%;background:radial-gradient(circle at 10% 50%,#101618 0 6px,#6a726c 6.5px,transparent 7px),radial-gradient(circle at 90% 50%,#101618 0 6px,#6a726c 6.5px,transparent 7px),radial-gradient(circle at 25% 45%,#0f1619 0 4px,transparent 4.5px),radial-gradient(circle at 75% 45%,#0f1619 0 4px,transparent 4.5px)}
      .readout{margin:11px 0 2px;gap:8px}#time,#end{font-variant-numeric:tabular-nums;min-width:34px}#end{text-align:right}
      input[type=range]{width:100%;height:29px;margin:0;min-width:0;accent-color:var(--key)}
      .actions{gap:5px}.actions button{flex:1;height:39px;background:linear-gradient(#fffdf5,#e7e2d5);box-shadow:0 2px 0 #969083,inset 0 1px white;border:1px solid #99948a}
      .actions button:hover{filter:brightness(1.05)}.actions button:active{box-shadow:inset 0 1px 3px #0003}
      .actions #run{flex:1.8;color:white;background:var(--ink);border-color:var(--ink)}
      #run svg,#pause svg{stroke-width:3px}
      .actions #eject{gap:4px;font-weight:bold;font-size:12px;flex:1.6}
      #eject svg,.actions #run svg,#pause svg{fill:currentColor}
      .controller{gap:8px;margin:6px 0 3px}
      #speaker svg{width:16px;height:16px}.controller input{max-width:95px}
      #hint{margin-left:auto;font:bold 10px/1.2 "Courier New",monospace;letter-spacing:.08em}
      .spines{gap:6px;padding:6px;background:linear-gradient(180deg,#222926,#59605b);border:1px solid #383e39;border-radius:6px;box-shadow:inset 0 3px 6px #0006,0 1px 0 white;margin-top:3px}
      .spines button{flex:1;height:42px;min-width:0;gap:6px;color:#fff;border:1px solid #172526;box-shadow:inset 0 2px 0 #ffffff60,inset 0 -4px 1px #0003,0 2px 2px #0008;background:var(--t);font:700 12px monospace;transition:transform .18s}
      .spines button svg{width:21px;height:21px}
      .spines button[aria-pressed=true]{box-shadow:inset 0 0 0 2px #ffefd3,0 4px 3px #101818aa;transform:translateY(-4px)}
      .spines button:hover{transform:translateY(-5px)}
      #mini{padding:5px 6px;gap:4px;max-width:calc(100vw - 28px);width:288px}
      #mini svg{width:17px;height:17px}#mini button{min-width:34px;height:38px}
      #mini #title{line-height:1.15;font-size:13px;text-align:left;font-weight:bold;flex:1;gap:7px;justify-content:flex-start}
      #title i,#pocket .tab-label{display:inline-block;width:8px;height:28px;background:var(--key);border-radius:2px;flex:none}
      #pocket{min-width:56px;min-height:44px;padding:7px;border-radius:8px;position:relative;cursor:grab;touch-action:none}
      #pocket .tab-label{position:absolute;inset:5px 5px auto;height:9px;width:auto}
      #pocket .bay{margin-top:6px;padding:3px 5px;width:41px;height:19px;border-radius:3px}
      #pocket .spindle{width:7px;box-shadow:0 0 0 1px #eee}
      #message{font:13px/1.3 Arial;margin:8px 0 0;color:#732910}
      #message:empty{display:none}
      @media(max-width:355px){
        #shell{padding:9px 12px}.sticker{height:82%}.sticker .row{padding:3px 7px 2px}
        #song{padding:2px 7px 3px}.ribbon{height:47%}.lip{height:15%}
      }
      @media(max-height:480px),(max-width:305px){
        .deck{max-width:315px}#shell,.sticker{padding:0;aspect-ratio:auto;background:none;border:0;height:auto;box-shadow:none;border-radius:0}
        .pin,.sticker .row,.lip,.ribbon{display:none}#song{border-left:6px solid var(--key);font-size:15px}
        .readout{margin-top:3px}.top strong{font-size:10px}
      }
      @media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important}}
      @media print{:host{display:none}}
    </style>
    <div class="deck">
      <div class="top">
        <strong>${stripes}TEA HOUSE</strong>
        <button id="shift" title="Move to the other side" aria-label="Move to the other side">${icon('M3 12H21M8 7L3 12L8 17M16 7L21 12L16 17')}</button>
        <button id="shrink" title="Mini player" aria-label="Mini player">${icon('M5 17H19')}</button>
        <button id="tuck" title="Tuck away" aria-label="Tuck away">${icon('M5 8L12 15L19 8M5 15L12 22L19 15')}</button>
      </div>
      <div id="shell">
        ${pin.repeat(4)}
        <div class="sticker"><div class="row"><span><b id="kind"></b> STEREO</span><span id="jp" lang="ja"></span></div>
        <div id="song" role="status"></div>
        <div class="ribbon"><div class="bay">${barrel}<div class="window"><i></i></div>${barrel}</div></div>
        </div>
        <div class="lip"></div>
      </div>
      <div class="readout"><span id="time"></span><input type="range" id="seek" min="0" max="120" step=".1" aria-label="Seek in song"><span id="end"></span></div>
      <div class="actions">
        <button id="prev" aria-label="Previous song" title="Previous song">${icon('M5 5V19M19 5L8 12L19 19Z')}</button>
        <button id="run" aria-label="Play"></button>
        <button id="next" aria-label="Next song" title="Next song">${icon('M19 5V19M5 5L16 12L5 19Z')}</button>
        <button id="eject" aria-label="Eject and close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13L12 5L20 13ZM4 18H20V19H4Z"/></svg>Eject</button>
      </div>
      <div class="controller"><button id="speaker" title="Mute" aria-label="Mute"></button><input id="volume" type="range" step=".01" min="0" max="1" aria-label="Tape volume"><span id="hint">CHOOSE A TAPE</span></div>
      <div class="spines" role="group" aria-label="Tapes"></div>
      <div id="message" role="status"></div>
    </div>
    <div id="mini">
      <button id="title" aria-label="Open cassette player"><i></i><span></span></button>
      <button id="pause" aria-label="Pause"></button>
      <button id="compact-next" aria-label="Next song">${icon('M19 5V19M5 5L16 12L5 19Z')}</button>
      <button id="hide" aria-label="Tuck away">${icon('M5 8L12 15L19 8')}</button>
    </div>
    <button id="pocket" aria-label="Open cassette player"><span class="tab-label"></span><span class="bay">${barrel}${barrel}</span></button>`;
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
  const name = () => records[state.i][0];
  const length = () => records[state.i][4];
  const file = () => path + records[state.i][1] + '-mix-v1.mp3';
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
    const art = records[state.i][1];
    const artwork = state.i ? [{ src: path + art + '-v1.webp', type: 'image/webp', sizes:'900x900' }] : [];
    try {
      ms.metadata = new MediaMetadata({ title: name(), album: 'After the Slipper Cup', artwork });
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
    host.toggleAttribute('data-playing', running);
    for (const id of ['run', 'pause']) {
      const b = $(id);
      b.title = running ? 'Pause' : 'Play';
      b.setAttribute('aria-label', b.title);
      b.innerHTML = icon(running ? pausePath : start);
    }
    $('pocket').title = (running ? 'Playing ' : 'Paused · ') + name();
    $('pocket').setAttribute('aria-label', 'Open cassette player. ' + $('pocket').title);
    if (controls) {
      try { navigator.mediaSession.playbackState = running ? 'playing' : 'paused'; } catch {}
    }
  }
  function meter() {
    if (!state) return;
    const t = clamp(busy || !audio.readyState ? state.t : audio.currentTime, length());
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
    host.style.setProperty('--key',records[state.i][3]);
    $('kind').textContent = '0' + state.i;
    $('jp').textContent = records[state.i][2];
    $('song').textContent = name();
    $('title').lastChild.textContent = name();
    $('title').setAttribute('aria-label', 'Open cassette player. ' + name());
    $('seek').max = length();
    $('end').textContent = stamp(Math.round(length()));
    spines.forEach((b,i) => b.setAttribute('aria-pressed', String(i === state.i)));
    meter(); status(); volume(state.v);
  }
  const reduced = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  function animate(origin) {
    if (reduced() || state.view !== 'full' || !$('shell').animate) return;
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
    status();
    $('message').textContent = audio.error ? 'Could not load the tape. Press Play to retry.' : 'Press Play to continue.';
    if (state.view === 'tab') view('slim');
    save();
  }
  function play() {
    if (!state || away) return;
    if (!audio.getAttribute('src') || audio.error) return loadTape(state.i,state.t,true);
    const n = ++generation;
    $('message').textContent = '';
    state.play = true;
    document.dispatchEvent(new Event('ao-tape-play'));
    document.querySelectorAll('video,audio').forEach(m => { if (!m.paused && !m.muted) m.pause(); });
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
    state.i = i; state.t = t; state.play = run;
    $('message').textContent = '';
    audio.src = file();
    audio.currentTime = t;
    skin();
    if (!restoring) animate();
    if (run) play(); else save();
  }
  function skip(by) { loadTape((state.i + by + records.length) % records.length, 0, true); }
  function toggle() { if (moving() || (busy && state.play)) pause(); else play(); }
  function eject(returnFocus = true) {
    generation++;
    state = null;
    busy = false;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    host.remove();
    document.documentElement.removeAttribute('data-tape');
    releaseMedia();
    try { sessionStorage.removeItem(key); } catch {}
    if (returnFocus) document.getElementById('pull-chair')?.focus({ preventScroll: true });
  }
  function mount(first) {
    if (!state) return;
    if (!host.isConnected) document.body.append(host);
    document.documentElement.setAttribute('data-tape','');
    // Leave both halves of a phone's game controls available on return.
    if (!first && state.view === 'slim' && (document.querySelector('iframe[data-tape-player]') ||
        location.pathname.includes('/slipper-cup') || location.hash.startsWith('#experiments'))) state.view = 'tab';
    const {i,t,play:run,view:kind} = state;
    host.dataset.view = kind; host.dataset.side = state.side;
    if (first) {
      skin(); animate(first);
      play();
      $('run').focus({preventScroll:true});
    } else loadTape(i,t,run,true);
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
  document.addEventListener('play', e => {
    if (e.target?.tagName === 'AUDIO' || e.target?.tagName === 'VIDEO') {
      if (!e.target.muted && e.target.volume > 0) yielding();
    }
  }, true);
  document.addEventListener('ao-tape-pause', yielding);
  document.addEventListener('ao-listen-play', e => {
    const m = e.detail;
    if (m?.muted || ((m?.localName === 'video' || m?.localName === 'audio') && !m.volume)) return;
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
  audio.addEventListener('ended', () => { if (state && !away && audio.ended) skip(1); });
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
    state = read();
    if (state) mount(false);
    else eject(false);
  });
  document.addEventListener('visibilitychange', () => { if (state && document.hidden) save(); });
  window.aoOpenTape = () => {
    if (!state) { state = fresh(); mount(false); }
    view('full', true);
  };
  mount(init);
})();
