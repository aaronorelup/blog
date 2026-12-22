import * as T from 'three'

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
  const {radToDeg, degToRad, clamp} = T.MathUtils
  let [yaw, pitch, fov] = p.view
  let drag, frame = 0, closed = false
  function render() {
    frame = 0
    if (!material.map || closed) return
    const x = degToRad(yaw), y = degToRad(pitch)
    camera.lookAt(-Math.cos(x)*Math.cos(y), Math.sin(y), -Math.sin(x)*Math.cos(y))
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
  const abort = new AbortController()
  let decoder, timer, toggle, paused = false
  function setMap(map) {
    map.colorSpace = T.SRGBColorSpace
    material.map?.dispose()
    material.map = map
    update()
  }

  // The walking study is an animated sphere. Reuse one canvas texture and
  // decode one frame at a time. Keep the full-resolution still as fallback.
  async function animate() {
    const response = await fetch(p.motionSphere, {signal:abort.signal})
    if (!response.ok || closed) return
    decoder = new ImageDecoder({data:response.body, type:'image/webp', preferAnimation:true})
    await decoder.tracks.ready
    await decoder.completed
    if (closed) return
    const surface = document.createElement('canvas')
    const ctx = surface.getContext('2d')
    // Start two seconds in, on the same pose as the poster.
    let index = 24, moving, decoding = false
    toggle = document.createElement('button')
    toggle.type = 'button'
    toggle.textContent = 'Pause'
    toggle.style.cssText = hint.style.cssText + ';left:auto;right:12px;pointer-events:auto;cursor:pointer'
    toggle.onclick = () => {
      paused = !paused
      toggle.textContent = paused ? 'Play' : 'Pause'
      if (paused) clearTimeout(timer)
      else tick().catch(()=>toggle?.remove())
    }
    host.append(toggle)
    async function tick() {
      if (closed || paused || decoding) return
      if (!document.hidden) {
        decoding = true
        const {image} = await decoder.decode({frameIndex:index})
        decoding = false
        if (closed || paused) { image.close(); return }
        if (!moving) {
          surface.width = image.displayWidth
          surface.height = image.displayHeight
          moving = new T.CanvasTexture(surface)
          moving.generateMipmaps = false
          moving.minFilter = T.LinearFilter
          setMap(moving)
        }
        ctx.drawImage(image,0,0)
        image.close()
        moving.needsUpdate = true
        update()
        index = (index + 1) % decoder.tracks.selectedTrack.frameCount
      }
      if (!paused) timer = setTimeout(() => tick().catch(()=>toggle?.remove()),1000/12)
    }
    await tick()
  }

  new T.TextureLoader().load(p.panorama, texture => {
    if (closed) {texture.dispose(); return}
    host.append(canvas,hint)
    setMap(texture)
    if (p.motionSphere && window.ImageDecoder && !document.documentElement.classList.contains('still')) {
      animate().catch(()=>toggle?.remove())
    }
  })

  return () => {
    closed = true
    abort.abort()
    clearTimeout(timer)
    decoder?.close()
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
