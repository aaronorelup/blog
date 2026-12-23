// The staging tool (backtick on the homepage): fly the camera and place the floor lamp, then copy the numbers into
// waypoints.js and lamps.js (tools/tea-house), and bake: the lamp's light is baked, so it follows it only then. A tool
// for Aaron, loaded only when asked for; it builds its own panel. While it is on, the frame loop runs s.staging.step
// instead of the walk.
import { WAYPOINTS } from '../scene/waypoints.js';

const BTN = 'padding:6px 0;border:2px solid #3A3A42;border-radius:8px;background:#FBF3E8;font:inherit;cursor:pointer;flex:1';
const PANEL = `
  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px">
    <strong style="font-size:12px;letter-spacing:0.06em">STAGING</strong>
    <span id="staging-target" style="padding:2px 8px;border-radius:999px;background:#3A3A42;color:#FBF3E8;font-size:10px">CAMERA</span>
  </div>
  <div style="display:flex;gap:8px;margin-bottom:10px">
    <button type="button" data-stage="cam" style="${BTN}">Camera (1)</button>
    <button type="button" data-stage="lamp" style="${BTN}">Lamp (2)</button>
  </div>
  <div style="color:#6B5E52;margin-bottom:10px">WASD move · Q/E down/up · ←→ turn · ↑↓ pitch · [ ] fov · drag to look · Shift = fast<br>Press 2 for the lamp: WASD slides it, Q/E raises it, ←→ or drag spins it. Its light follows at the next bake</div>
  <pre id="staging-readout" style="margin:0 0 10px;white-space:pre-wrap;word-break:break-all;background:#F3E7D2;border-radius:8px;padding:8px"></pre>
  <button type="button" id="staging-copy" style="width:100%;padding:8px 0;border:2px solid #3A3A42;border-radius:8px;background:#F7C9D4;font:inherit;font-weight:700;cursor:pointer">Copy values</button>`;

let box = null;
const STOOD = [-5.42, 0.36, 4.26];         // where the lamp was baked (lamps.js)

function panel() {
  if (box) return box;
  box = document.createElement('div');
  box.id = 'staging-panel';
  box.style.cssText = 'display:none;position:fixed;left:16px;top:16px;z-index:40;width:290px;background:rgba(251,243,232,0.96);' +
    'border:2px solid #3A3A42;border-radius:14px;padding:14px 16px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;' +
    'font-size:11px;line-height:1.6;color:#3A3A42;box-shadow:0 10px 30px rgba(58,58,66,0.2)';
  box.innerHTML = PANEL;
  document.getElementById('scene-wrap').append(box);
  return box;
}

export function toggle(s) {
  if (s.staging) s.staging.off();
  else on(s);
}

function on(s) {
  const c = s.camera, lamp = s.lampAt ??= lampOf(s);
  const st = { focus: 'cam', keys: {}, yaw: 0, pitch: 0 };
  const el = panel();
  const readout = el.querySelector('#staging-readout');
  el.style.display = 'block';
  s.canvas.style.pointerEvents = 'auto';
  s.canvas.style.cursor = 'grab';

  // start from the current waypoint so you are always adjusting, never starting blind
  const wp = WAYPOINTS[s.cards[s.stopIdx].wp], [dx, dy, dz] = wp.target.map((v, k) => v - wp.pos[k]);
  c.position = [...wp.pos];
  c.fov = wp.fov;
  st.yaw = Math.atan2(-dx, -dz);
  st.pitch = Math.atan2(dy, Math.hypot(dx, dz));

  const focus = (f) => {
    st.focus = f;
    el.querySelector('#staging-target').textContent = f === 'cam' ? 'CAMERA' : 'LAMP';
  };
  const onKey = (e) => {
    if (e.key === '1') focus('cam');
    else if (e.key === '2') focus('lamp');
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    st.keys[k] = e.type === 'keydown';
    if (['w','a','s','d','q','e','[',']','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].indexOf(k) >= 0) e.preventDefault();
  };
  let drag = null;
  const onDown = (e) => { drag = { x: e.clientX, y: e.clientY }; s.canvas.style.cursor = 'grabbing'; };
  const onMove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag = { x: e.clientX, y: e.clientY };
    if (st.focus === 'cam') {
      st.yaw -= dx * 0.004;
      st.pitch = Math.max(-1.4, Math.min(1.4, st.pitch - dy * 0.004));
    } else {
      lamp.turn -= dx * 0.006;
      lamp.stand();
    }
  };
  const onUp = () => { drag = null; s.canvas.style.cursor = 'grab'; };
  const onClick = (e) => {
    const b = e.target.closest('[data-stage]');
    if (b) focus(b.dataset.stage);
    if (e.target.id === 'staging-copy') {
      if (navigator.clipboard) navigator.clipboard.writeText(values(s));
      e.target.textContent = 'Copied. Paste it to me';
      setTimeout(() => { e.target.textContent = 'Copy values'; }, 1600);
    }
  };
  addEventListener('keydown', onKey, true);
  addEventListener('keyup', onKey, true);
  s.canvas.addEventListener('pointerdown', onDown);
  addEventListener('pointermove', onMove);
  addEventListener('pointerup', onUp);
  el.addEventListener('click', onClick);

  let readAt = 0;
  st.step = (dt) => {
    step(s, st, dt);
    if (performance.now() - readAt > 120) {
      readAt = performance.now();
      readout.textContent = values(s);
    }
  };
  st.off = () => {
    removeEventListener('keydown', onKey, true);
    removeEventListener('keyup', onKey, true);
    s.canvas.removeEventListener('pointerdown', onDown);
    removeEventListener('pointermove', onMove);
    removeEventListener('pointerup', onUp);
    el.removeEventListener('click', onClick);
    el.style.display = 'none';
    s.canvas.style.pointerEvents = 'none';
    s.staging = null;
    s.lastProgress = -9;
  };
  s.staging = st;
}

function values(s) {
  const n = (v) => (Math.round(v * 100) / 100).toFixed(2), list = (v) => `[${v.map(n).join(', ')}]`;
  const { position, target, fov } = s.camera, { at, turn } = s.lampAt;
  return `camera pos ${list(position)}\ncamera target ${list(target)}\nfov ${Math.round(fov)}` +
    `\nlamp andon(${n(at[0])}, ${n(at[2])})  y ${n(at[1])}\nlamp rotY ${n(turn)}`;
}

// The lamp, moved by hand: its corners are read back from the GPU once, and written again turned round its own foot.
function lampOf(s) {
  const { gl, sets } = s.view, set = sets.find(({ name }) => name === 'andon');
  const ids = new Uint16Array(set.count);
  gl.bindVertexArray(set.vao);
  gl.getBufferSubData(gl.ELEMENT_ARRAY_BUFFER, set.start * 2, ids);
  const first = ids.reduce((a, b) => Math.min(a, b)), was = new Int16Array((ids.reduce((a, b) => Math.max(a, b)) - first + 1) * 8), now = was.slice();
  gl.bindBuffer(gl.ARRAY_BUFFER, set.buffer);
  gl.getBufferSubData(gl.ARRAY_BUFFER, first * 16, was);
  now.set(was);
  const foot = STOOD.map((v) => v / set.scale), lamp = { at: [...STOOD], turn: 0 };
  lamp.stand = () => {
    const sin = Math.sin(lamp.turn), cos = Math.cos(lamp.turn);
    for (let i = 0; i < was.length; i += 8) {
      const x = was[i] - foot[0], z = was[i + 2] - foot[2];
      now[i] = foot[0] + x * cos + z * sin; now[i + 2] = foot[2] - x * sin + z * cos;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, set.buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, first * 16, now);
    set.at = lamp.at.map((v, k) => v - STOOD[k]);
    s.view.shadowMix = -9;                 // and its shadow
  };
  return lamp;
}

function step(s, st, dt) {
  const k = st.keys, c = s.camera, lamp = s.lampAt;
  const fast = k['Shift'] ? 4 : 1;
  const sp = 2.4 * dt * fast, rot = 1.1 * dt * fast;
  const f = (a) => k[a] ? 1 : 0;
  const mx = f('d') - f('a'), mz = f('w') - f('s'), my = f('e') - f('q'), spin = (f('ArrowLeft') - f('ArrowRight')) * rot;

  if (st.focus === 'cam') {
    st.yaw += spin;
    st.pitch = Math.max(-1.4, Math.min(1.4, st.pitch + (f('ArrowUp') - f('ArrowDown')) * rot));
    c.fov = Math.max(20, Math.min(90, c.fov + (f(']') - f('[')) * 24 * dt));
    const sin = Math.sin(st.yaw), cos = Math.cos(st.yaw);
    c.position[0] += (-sin * mz + cos * mx) * sp;
    c.position[2] += (-cos * mz - sin * mx) * sp;
    c.position[1] += my * sp;
  } else if (mx || my || mz || spin) {
    lamp.at[0] += mx * sp;
    lamp.at[2] -= mz * sp;
    lamp.at[1] += my * sp;
    lamp.turn += spin;
    lamp.stand();
  }
  const flat = Math.cos(st.pitch) * 2.5;
  c.target = [c.position[0] - Math.sin(st.yaw) * flat, c.position[1] + Math.sin(st.pitch) * 2.5, c.position[2] - Math.cos(st.yaw) * flat];
}
