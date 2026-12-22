const path = '/tea-room/art/candy/'
const clamp = (n, max) => Math.min(max, Math.max(0, n))
const still = () => document.documentElement.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches

// Each painting doubles the previous view. These are the centres of the
// eight crops registered against the preceding 1344 x 768 composition.
const centres = [
  [668,372], [668,350], [620,385], [700,330],
  [471,334], [675,385], [672,520], [700,345]
]
const paintings = [{ x:.5, y:.5, size:1 }]
for (const [cx,cy] of centres) {
  const p = paintings.at(-1)
  paintings.push({
    x: p.x + p.size*(cx/1344 - .5),
    y: p.y + p.size*(cy/768 - .5),
    size: p.size/2
  })
}

// A single camera for both the painted layers and the original-pixels view.
// Smooth each bend over a small part of a level, preserving the steady zoom.
function view(depth) {
  const i = Math.min(7, Math.floor(depth))
  const [a,b,c,d] = [paintings[Math.max(0,i-1)],paintings[i],paintings[i+1],paintings[Math.min(8,i+2)]]
  const t = depth-i
  const size = 2**-depth
  function axis(k) {
    const v = b[k] + (c[k]-b[k])*t*t*(3-2*t)
      + .5*t*(1-t)*((1-t)*(c[k]-a[k])-t*(d[k]-b[k]))
    return clamp(v-size/2,1-size)
  }
  return { x:axis('x'), y:axis('y'), size }
}

function reader(el) {
  el.innerHTML = `
    <canvas aria-label="A reading room, an open book and a reader in a window across the canal"></canvas>
    <div class="study-top">
      <span class="study-hint">Scroll or drag to zoom</span>
      <button type="button" class="study-original" aria-pressed="false">Original pixels</button>
    </div>
    <div class="study-tools">
      <button type="button" class="study-play"></button>
      <button type="button" class="study-minus" aria-label="Zoom out">−</button>
      <input type="range" aria-label="Zoom into the window" min="0" max="8" step=".01" value="0">
      <button type="button" class="study-plus" aria-label="Zoom in">+</button>
      <output>1×</output>
    </div>`
  const canvas = el.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const slider = el.querySelector('input')
  const play = el.querySelector('.study-play')
  const original = el.querySelector('.study-original')
  const output = el.querySelector('output')
  const images = []
  let depth = 0, playing = !still(), last = 0, frame = 0, drag, closed = false, flat = false, target = null

  function draw() {
    const viewport = view(depth)
    const end = flat ? 0 : Math.min(8, Math.ceil(depth)+4)
    let start = flat ? 0 : Math.max(0,Math.floor(depth)-2)
    while (start && !images[start]) start--
    ctx.clearRect(0,0,canvas.width,canvas.height)
    for (let i=start; i<=end; i++) {
      if (!images[i]) continue
      const p = paintings[i]
      const w = canvas.width / viewport.size, h = canvas.height / viewport.size
      // Inner images have feathered edges so no rectangular seam travels
      // through the scene as one level gives way to the next.
      ctx.drawImage(images[i], (p.x-p.size/2-viewport.x)*w, (p.y-p.size/2-viewport.y)*h, p.size*w, p.size*h)
    }
    slider.value = depth
    const label = (2**depth).toFixed(depth<3 && depth%1 ? 1 : 0)+'×'
    output.value = label
    slider.setAttribute('aria-valuetext',label)
  }
  function step(now) {
    if (!playing || closed) return
    const dt = last ? Math.min(70,now-last) : 0
    last = now
    if (!document.hidden && images[0] && (flat || images[Math.ceil(depth)])) {
      depth = clamp(depth+dt/3000,8)
      draw()
    }
    if (depth===8) run(false)
    else frame = requestAnimationFrame(step)
  }
  function run(on) {
    cancelAnimationFrame(frame)
    playing = on
    target = null
    last = 0
    if (on && depth===8) depth = 0
    play.textContent = on ? 'Pause' : depth===8 ? 'Replay' : 'Play'
    if (on) frame = requestAnimationFrame(step)
  }
  function seek(value) {
    depth = clamp(value,8)
    run(false)
    draw()
  }
  // Wheel notches and clicks move to a target. Keep the hand on the
  // artwork while dragging by following the pointer directly instead.
  function glide(value) {
    if (still()) return seek(value)
    run(false)
    target = clamp(value,8)
    const start = depth, t0 = performance.now()
    function move(now) {
      const t = clamp((now-t0)/310,1)
      depth = start + (target-start)*(1-(1-t)**3)
      draw()
      if (t<1) frame = requestAnimationFrame(move)
      else seek(target)
    }
    frame = requestAnimationFrame(move)
  }
  play.onclick = () => run(!playing)
  slider.onkeydown = e => {
    const offset = {ArrowLeft:-.25,ArrowRight:.25,ArrowDown:-.25,ArrowUp:.25}[e.key]
    if (!offset) return
    e.preventDefault()
    glide((target ?? depth)+offset)
  }
  slider.oninput = () => seek(Number(slider.value))
  el.querySelector('.study-plus').onclick = () => glide(Math.floor(target ?? depth)+1)
  el.querySelector('.study-minus').onclick = () => glide(Math.ceil(target ?? depth)-1)
  original.onclick = () => {
    flat = !flat
    original.setAttribute('aria-pressed',String(flat))
    original.textContent = flat ? 'Show paintings' : 'Original pixels'
    draw()
  }
  canvas.onpointerdown = e => {
    if (e.button || !e.isPrimary) return
    run(false)
    canvas.setPointerCapture(e.pointerId)
    drag = {x:e.clientX, y:e.clientY, depth}
  }
  canvas.onpointermove = e => {
    if (!drag || !canvas.hasPointerCapture(e.pointerId)) return
    const delta = e.clientX-drag.x + drag.y-e.clientY
    seek(drag.depth+delta*8/canvas.clientWidth)
  }
  canvas.onlostpointercapture = () => {drag = null}
  canvas.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey) return
    e.preventDefault()
    e.stopPropagation()
    const delta = e.deltaY*(e.deltaMode===1 ? 18 : e.deltaMode ? 120 : 1)
    glide((target ?? depth) + Math.min(.65, Math.max(-.65, delta/260)))
  }, {passive:false})

  const resize = new ResizeObserver(() => {
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.min(2200, Math.round(el.clientWidth*dpr))
    canvas.height = Math.round(canvas.width*4/7)
    draw()
  })
  resize.observe(el)
  // Fetch only when opened. The overview gets priority on slow connections.
  paintings.forEach((_,i) => {
    const img = new Image()
    img.fetchPriority = i===0 ? 'high' : 'low'
    img.onload = () => {
      if (closed) return
      images[i] = img
      draw()
    }
    img.onerror = () => { if (!closed) run(false) }
    img.src = path+'068-'+i+'.webp'
  })
  run(playing)
  return () => {
    closed = true
    cancelAnimationFrame(frame)
    resize.disconnect()
    images.length = 0
  }
}

// Each WebP frame contains both trials, rendered with the same seed. The two
// halves can never drift apart, even when scrubbing or dropping frames.
const trials = {kite:'Kite', apples:'Apples', crate:'Oranges'}
function physics(el) {
  el.innerHTML = `
    <div class="study-choices" role="group" aria-label="Physics experiments">
      ${Object.entries(trials).map(([key,name])=>'<button type="button" data-trial="'+key+'">'+name+'</button>').join('')}
    </div>
    <div class="study-pair">
      <div class="study-pair-labels"><span>With Blender motion</span><span>Words alone</span></div>
      <div class="study-strip"><img alt=""><canvas width="1456" height="416" hidden></canvas></div>
    </div>
    <div class="study-tools">
      <button type="button" class="study-play">Play</button>
      <input type="range" aria-label="Compare the same moment in both clips" min="0" max="93" step="1" value="0">
      <output>0.0 s</output>
    </div>`
  const slider = el.querySelector('input')
  const time = el.querySelector('output')
  const play = el.querySelector('.study-play')
  const poster = el.querySelector('img')
  const canvas = el.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const choices = el.querySelectorAll('[data-trial]')
  let release
  function select(trial) {
    release?.()
    choices.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.trial===trial)))
    const url = path+'099-'+trial
    const abort = new AbortController()
    let decoder, ticking = 0, start = 0, index = 0, pending = false
    let playing = !still(), fallback = false
    release = () => {
      abort.abort()
      cancelAnimationFrame(ticking)
      decoder?.close()
    }
    poster.src = url+'-still.webp'
    poster.alt = trials[trial]+' with and without Blender motion guidance'
    poster.hidden = false
    canvas.hidden = true
    time.hidden = slider.hidden = false
    slider.disabled = true
    function controls() {
      play.textContent = playing ? 'Pause' : 'Play'
      slider.value = index
      time.value = (index/16).toFixed(1)+' s'
    }
    function native() {
      if (abort.signal.aborted) return
      fallback = true
      canvas.hidden = true
      poster.hidden = false
      time.hidden = slider.hidden = true
      poster.src = url+(playing ? '.webp' : '-still.webp')
      play.textContent = playing ? 'Stop' : 'Play'
    }
    async function show() {
      if (pending || !decoder || abort.signal.aborted) return
      pending = true
      const wanted = index
      try {
        const {image} = await decoder.decode({frameIndex:wanted})
        if (!abort.signal.aborted) {
          ctx.drawImage(image,0,0)
          canvas.hidden = false
          poster.hidden = true
        }
        image.close()
      } catch {
        native()
      } finally {
        pending = false
      }
      if (wanted !== index && !fallback) show()
    }
    function step(now) {
      if (!playing || fallback || abort.signal.aborted) return
      if (!start) start = now-index*1000/16
      const next = Math.max(0,Math.floor((now-start)*16/1000)) % (Number(slider.max)+1)
      if (index !== next) {
        index = next
        controls()
        show()
      }
      ticking = requestAnimationFrame(step)
    }
    function run(on) {
      playing = on
      cancelAnimationFrame(ticking)
      start = 0
      if (fallback) return native()
      controls()
      if (on && decoder && !slider.disabled) ticking = requestAnimationFrame(step)
    }
    slider.oninput = () => {
      index = Number(slider.value)
      run(false)
      show()
    }
    play.onclick = () => run(!playing)
    controls()
    async function load() {
      if (!window.ImageDecoder) return native()
      const response = await fetch(url+'.webp',{signal:abort.signal})
      if (abort.signal.aborted) return
      if (!response.ok) throw Error('Could not load study')
      decoder = new ImageDecoder({type:'image/webp',data:response.body,preferAnimation:true})
      await decoder.completed
      await decoder.tracks.ready
      if (abort.signal.aborted) return
      slider.max = decoder.tracks.selectedTrack.frameCount-1
      slider.disabled = false
      await show()
      run(playing)
    }
    load().catch(native)
  }
  choices.forEach(b => b.onclick = () => select(b.dataset.trial))
  select('kite')
  return () => release()
}

export function mountStudy(host, p) {
  const el = document.createElement('div')
  el.className = 'candy-study '+(p.id==='068' ? 'study-reader' : 'study-physics')
  el.onkeydown = e => {
    if (['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End',' '].includes(e.key)) e.stopPropagation()
  }
  host.append(el)
  const stop = p.id==='068' ? reader(el) : physics(el)
  return () => {
    stop()
    el.remove()
  }
}
