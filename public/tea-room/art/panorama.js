import * as T from 'three'
import { late } from '../late.js'

// CNDY-090, canal night market. Original source positions in degrees, distances
// in metres and loop lengths in seconds. Set the listener in the sphere's frame.
const river = [
  ['grill',     4,-60,1.2,3.05],
  ['chimes',  -57,-10,1.5,6.28],
  ['engine', -129,-17,8,  3.68],
  ['handbell', 57, -9,2.5,4.40]
]
function direction(yaw, pitch) {
  const x = T.MathUtils.degToRad(yaw), y = T.MathUtils.degToRad(pitch)
  return [-Math.cos(x)*Math.cos(y), Math.sin(y), -Math.sin(x)*Math.cos(y)]
}

function riverSound(host, camera, signal, style) {
  const Audio = window.AudioContext || window.webkitAudioContext
  if (!Audio) return
  const button = document.createElement('button')
  button.type = 'button'
  button.title = 'Turn with the sound of the boat, wind chimes, grill and hand bell. Best with headphones.'
  button.style.cssText = style + ';padding:10px 16px;font-size:15px;border:1px solid #fff4'
  host.append(button)
  let context, playing = false
  const forward = new T.Vector3(), up = new T.Vector3()
  function listen() {
    if (!context) return
    const listener = context.listener
    camera.getWorldDirection(forward)
    up.set(0,1,0).applyQuaternion(camera.quaternion)
    if (listener.forwardX) {
      listener.forwardX.value = forward.x
      listener.forwardY.value = forward.y
      listener.forwardZ.value = forward.z
      listener.upX.value = up.x
      listener.upY.value = up.y
      listener.upZ.value = up.z
    } else listener.setOrientation(...forward.toArray(), ...up.toArray())
  }
  function label(text) {
    button.textContent = text || (playing ? 'Sound on' : 'Sound off')
    button.setAttribute('aria-pressed', String(playing))
    button.style.background = playing ? '#ffcf88' : '#10121ae0'
    button.style.color = playing ? '#101220' : 'white'
  }
  async function start() {
    const ctx = context = new Audio()
    await ctx.resume()
    const loops = await Promise.all(river.map(async ([id]) => {
      const r = await fetch('/media/tea/candy/river/'+id+'.mp3', {signal})
      if (!r.ok) throw new Error('Missing river loop')
      return ctx.decodeAudioData(await r.arrayBuffer())
    }))
    if (signal.aborted) return
    const mix = ctx.createGain()
    mix.gain.value = .8
    mix.connect(ctx.destination)
    listen()
    const startAt = ctx.currentTime + .04
    river.forEach(([,yaw,pitch,radius,duration], i) => {
      const pan = ctx.createPanner()
      pan.panningModel = 'HRTF'
      pan.distanceModel = 'inverse'
      pan.refDistance = 1
      pan.rolloffFactor = .1
      const [x,y,z] = direction(yaw,pitch).map(v => v*radius)
      if (pan.positionX) {
        pan.positionX.value=x
        pan.positionY.value=y
        pan.positionZ.value=z
      } else pan.setPosition(x,y,z)
      const source = ctx.createBufferSource()
      source.buffer = loops[i]
      source.loop = true
      source.loopEnd = Math.min(duration,source.buffer.duration)
      source.connect(pan)
      pan.connect(mix)
      source.start(startAt)
    })
  }
  label()
  button.onclick = async () => {
    button.disabled = true
    try {
      if (!context) {
        label('Loading sound…')
        await start()
      } else if (playing) await context.suspend()
      else await context.resume()
      if (signal.aborted) return
      playing = !playing
      label()
    } catch {
      if (signal.aborted) return
      context?.close()
      context = null
      playing = false
      label('Retry sound')
    } finally {
      button.disabled = false
    }
  }
  signal.addEventListener('abort', () => {
    button.remove()
    context?.close()
  }, {once:true})
  return listen
}

// Use the native animated decoder when available. Older browsers only need
// the small patch reader when an animated sphere actually plays.
async function openLoop(bytes,signal) {
  if (window.ImageDecoder?.isTypeSupported && await ImageDecoder.isTypeSupported('image/webp')) {
    if (signal.aborted) return
    const decoder = new ImageDecoder({data:bytes, type:'image/webp', preferAnimation:true})
    signal.addEventListener('abort', () => decoder.close(), {once:true})
    await decoder.tracks.ready
    return {
      count:decoder.tracks.selectedTrack.frameCount,
      async draw(ctx,index) {
        const {image} = await decoder.decode({frameIndex:index})
        try {
          if (!signal.aborted) {
            if (ctx.canvas.width !== image.displayWidth || ctx.canvas.height !== image.displayHeight) {
              ctx.canvas.width = image.displayWidth
              ctx.canvas.height = image.displayHeight
            }
            ctx.drawImage(image,0,0)
            return image.duration/1000
          }
        } finally {
          image.close()
        }
      }
    }
  }
  const {patchLoop} = await late(()=>import('./panorama-webp.js'))
  return patchLoop(bytes)
}

// The sky uses a single small thumbnail. Only an open lightbox owns a texture.
export function mountPanorama(host, p) {
  const renderer = new T.WebGLRenderer({ alpha:true, antialias:false })
  const canvas = renderer.domElement
  canvas.tabIndex = 0
  canvas.setAttribute('aria-label', p.title + '. Drag or use arrow keys to look around.')
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(64, 1, .01, 5)
  const shell = new T.SphereGeometry(1, 96, 64).scale(-1, 1, 1)
  const material = new T.MeshBasicMaterial()
  scene.add(new T.Mesh(shell, material))
  const {radToDeg, clamp} = T.MathUtils
  let [yaw, pitch, fov] = p.view
  let drag, frame = 0, closed = false, listen
  function render() {
    frame = 0
    if (!material.map || closed) return
    camera.lookAt(...direction(yaw,pitch))
    listen?.()
    renderer.render(scene, camera)
  }
  function update() {
    pitch = clamp(pitch,-84,84)
    if (!frame && !closed) frame = requestAnimationFrame(render)
  }
  const resize = new ResizeObserver(() => {
    if (!host.clientWidth || !host.clientHeight) return
    renderer.setPixelRatio(Math.min(devicePixelRatio,2))
    renderer.setSize(host.clientWidth,host.clientHeight,false)
    camera.aspect = host.clientWidth / host.clientHeight
    camera.fov = Math.max(fov,radToDeg(2*Math.atan(.78 / camera.aspect)))
    camera.updateProjectionMatrix()
    update()
  })
  resize.observe(host)
  canvas.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    drag = {x:e.clientX, y:e.clientY, yaw, pitch}
  }
  canvas.onpointermove = e => {
    if (!drag || !canvas.hasPointerCapture(e.pointerId)) return
    const scale = camera.fov / host.clientHeight
    yaw = drag.yaw - (e.clientX - drag.x)*scale
    pitch = drag.pitch + (e.clientY - drag.y)*scale
    update()
  }
  canvas.onlostpointercapture = () => { drag = null }
  canvas.onkeydown = e => {
    const delta = {ArrowLeft:[-8,0], ArrowRight:[8,0], ArrowUp:[0,8], ArrowDown:[0,-8]}[e.key]
    if (!delta) return
    e.preventDefault()
    e.stopPropagation()
    yaw += delta[0]
    pitch += delta[1]
    update()
  }

  const hint = document.createElement('span')
  hint.textContent = '360°'
  hint.style.cssText = 'position:absolute;left:12px;bottom:12px;padding:6px 12px;border-radius:20px;color:white;background:#10121ac7;font:500 13px/1.3 system-ui;pointer-events:none'
  const buttonStyle = hint.style.cssText + ';left:auto;right:12px;pointer-events:auto;cursor:pointer'
  const abort = new AbortController()
  let timer, toggle
  function setMap(map) {
    map.colorSpace = T.SRGBColorSpace
    material.map?.dispose()
    material.map = map
    update()
  }

  // Reduced motion starts on the high-resolution still. Keep both walking
  // studies playable, without fetching the animation until the first Play.
  function animate() {
    const surface = document.createElement('canvas')
    const ctx = surface.getContext('2d')
    const {signal} = abort
    const first = p.id === '050' ? 0 : 24
    let index = first, loop, moving, decoding = false
    let paused = document.documentElement.classList.contains('still')
    toggle = document.createElement('button')
    toggle.type = 'button'
    toggle.style.cssText = buttonStyle
    toggle.textContent = paused ? 'Play' : 'Pause'
    toggle.onclick = () => {
      paused = !paused
      toggle.textContent = paused ? 'Play' : 'Pause'
      if (paused) clearTimeout(timer)
      else tick()
    }
    host.append(toggle)
    async function tick() {
      if (closed || paused || decoding) return
      decoding = true
      try {
        if (!loop) {
          const response = await fetch(p.motionSphere,{signal})
          if (!response.ok) throw new Error('Missing animation')
          const bytes = await response.arrayBuffer()
          if (closed) return
          loop = await openLoop(bytes,signal)
        }
        if (closed || paused) return
        if (document.hidden) {
          timer = setTimeout(tick,250)
          return
        }
        const start = performance.now()
        const delay = await loop.draw(ctx,index,signal)
        if (closed) return
        index = (index + 1) % loop.count
        if (paused) return
        if (!moving) {
          moving = new T.CanvasTexture(surface)
          moving.generateMipmaps = false
          moving.minFilter = T.LinearFilter
          setMap(moving)
        }
        moving.needsUpdate = true
        update()
        timer = setTimeout(tick, Math.max(0,(delay || 1000/12) - (performance.now()-start)))
      } catch {
        if (!closed) {
          paused = true
          loop = null
          index = first
          toggle.textContent = 'Retry play'
        }
      } finally {
        decoding = false
      }
    }
    if (!paused) tick()
  }

  new T.TextureLoader().load(p.panorama, texture => {
    if (closed) {texture.dispose(); return}
    host.append(canvas,hint)
    setMap(texture)
    if (p.id === '090') listen = riverSound(host,camera,abort.signal,buttonStyle)
    if (p.motionSphere && (window.ImageDecoder || window.createImageBitmap)) animate()
  })

  return () => {
    closed = true
    abort.abort()
    clearTimeout(timer)
    resize.disconnect()
    cancelAnimationFrame(frame)
    shell.dispose()
    material.map?.dispose()
    material.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
    hint.remove()
    toggle?.remove()
  }
}
