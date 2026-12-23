import { late } from '../late.js'
// Only the open demonstration owns a running player, WebGL context or audio graph.
export function mountExperiment(stage, p) {
  const still = document.documentElement.classList.contains('still')
  const poster = document.createElement('img')
  poster.src = p.src
  poster.alt = p.title
  poster.className = 'experiment-poster'
  function failed() {
    const note = document.createElement('p')
    note.className = 'experiment-error'
    note.setAttribute('role','alert')
    note.textContent = 'This experiment couldn’t load. Try opening it again.'
    stage.append(note)
  }
  if (p.clip) {
    const video = document.createElement('video')
    video.poster = p.src
    video.setAttribute('aria-label', p.title)
    video.controls = video.playsInline = true
    video.muted = !p.narrated
    video.loop = !p.narrated
    video.onerror = failed
    video.src = '/media/' + p.clip + '.mp4'
    stage.append(video)
    // A story should start with the first word. Let the visitor start it with sound.
    if (p.narrated) {
      const start = document.createElement('button')
      start.className = 'primary story-start'
      start.innerHTML = '<svg aria-hidden="true"><use href="#play"/></svg> Play with narration'
      start.onclick = ()=>video.play().catch(()=>{start.remove()})
      video.onplay = ()=>start.remove()
      stage.append(start)
    } else if (!still) video.play().catch(()=>{})
    return () => {
      video.onerror = null
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }
  if (p.loop) {
    const toggle = document.createElement('button')
    toggle.className = 'season-switch outline'
    let on = !still
    function sync() {
      poster.src = on ? p.loop : p.src
      toggle.textContent = on ? 'Stop loop' : 'Play loop'
    }
    toggle.onclick = ()=>{ on = !on; sync() }
    sync()
    stage.append(poster, toggle)
    return
  }
  const host = document.createElement('div')
  host.className = p.relight ? 'light-study' : p.panorama ? 'living panorama' : 'study-host'
  host.append(poster)
  stage.append(host)
  const load = late(()=>p.relight ? import('./relight.js').then(m=>m.relight)
    : p.panorama ? import('./panorama.js').then(m=>m.mountPanorama)
    : p.strike ? import('./strike.js').then(m=>m.mountStrike)
    : import('./studies.js').then(m=>m.mountStudy))
  let release, closed = false
  load.then(mount=>{
    if (!closed) release = mount(host,p)
  }).catch(()=>{if (!closed) failed()})
  return ()=>{ closed = true; release?.() }
}
