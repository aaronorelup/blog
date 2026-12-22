// CNDY-073, Jefrie trial. The first two letters are the exact poses on
// either end of the clip. The experiment never plays the same clip twice.
const poses = {A:'High guard', B:'Crouch', C:'Standing'}
const moves = {
  AA1:'Spinning cut', AA2:'Overhead cut', AB:'Drop low', AC:'Stand tall', AAL:'Lightning',
  BB1:'Low sweep', BB2:'Backhand', BA:'Raise guard', BC:'Stand tall', BBu:'Tail sweep',
  CC1:'Arc slash', CA:'Raise guard', CCu:'The crow'
}
const all = Object.keys(moves)
const ring = ['AA1','BB1','CC1','AB','BC','CA','BBu','CCu','AAL']
const rare = id => id.endsWith('u') || id==='AAL'
function choose(previous, fixed) {
  const start = previous?.[1] || 'A'
  const options = (fixed ? ring : all).filter(id=>id[0]===start && id!==previous)
  const weight = id => !rare(id) ? 10 : fixed ? 1 : id==='AAL' ? .12 : 2
  let n = Math.random()*options.reduce((sum,id)=>sum+weight(id),0)
  return options.find(id=>(n-=weight(id))<0) || options[0]
}

const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
export function mountStrike(host,p) {
  const root = document.createElement('div')
  root.className='strike'
  root.setAttribute('role','group')
  root.setAttribute('aria-label',p.title)
  root.innerHTML=`
    <canvas width="784" height="448" hidden></canvas>
    <div class="strike-label"></div>
    <div class="strike-bar">
      <button type="button" class="strike-play"></button>
      <button type="button" class="strike-repeat" aria-label="Replay this move" title="Replay this move">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/></svg>
      </button>
      <button type="button" class="strike-bolt" title="Play the legendary move">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2 4 14h7l-1 8 10-12h-7z"/></svg>Lightning
      </button>
      <button type="button" class="strike-explore" aria-expanded="false" aria-controls="strike-menu">Explore moves</button>
    </div>
    <div id="strike-menu" hidden>
      <div class="strike-mode">
        <button type="button" aria-pressed="true">Branching</button>
        <button type="button" aria-pressed="false">Ring</button>
        <span></span>
        <button type="button" aria-label="Close moves">${icon('close')}</button>
      </div>
      <p></p>
      <select aria-label="Choose a move">
        <option value="">Choose a move…</option>
        ${Object.entries(poses).map(([pose,label])=>`<optgroup label="${label}">
          ${all.filter(id=>id[0]===pose).map(id=>`<option value="${id}">${moves[id]}</option>`).join('')}
        </optgroup>`).join('')}
      </select>
      ${Object.entries(poses).map(([pose,label])=>`<div class="strike-row"><strong>${label}</strong>
        ${all.filter(id=>id[0]===pose).map(id=>`<button type="button" data-move="${id}">${moves[id]}</button>`).join('')}
      </div>`).join('')}
    </div>`
  host.append(root)
  const $=selector=>root.querySelector(selector)
  const canvas=$('canvas'), ctx=canvas.getContext('2d')
  const label=$('.strike-label'), toggle=$('.strike-play'), explore=$('.strike-explore')
  const menu=$('#strike-menu'), mode=$('.strike-mode'), select=$('select')
  const clips=new Map(), seen=new Set(), requests=new AbortController()
  let current, next, fixed=false, playing=false, generation=0, timer, decoder, url
  let resume=null, ready=false, nativeOnly=!window.ImageDecoder

  // Keep only compressed data in the cache. Load one move ahead, after the
  // first frame of the current move, so this gallery never fetches a reel.
  function load(id) {
    if (!clips.has(id)) {
      const src=new URL('./candy/strike/'+id+'.webp',import.meta.url)
      const request=fetch(src,{signal:requests.signal}).then(r=>{
        if(!r.ok) throw new Error('Unavailable move')
        return r.blob()
      }).catch(()=>{clips.delete(id);return null})
      clips.set(id,request)
    }
    return clips.get(id)
  }
  function cue() {
    next=choose(current,fixed)
    if(!navigator.connection?.saveData) load(next)
  }
  function update() {
    const action=playing ? nativeOnly?'Stop move':'Pause' : 'Play'
    toggle.setAttribute('aria-label',action)
    toggle.title=action
    toggle.innerHTML=icon(playing?'pause':'play')
    label.textContent=ready ? moves[current]+' · '+poses[current[0]]+' → '+poses[current[1]]
      : playing?'Loading move…':'Jefrie · 13 moves'
    label.classList.toggle('rare',ready && rare(current))
    mode.querySelector('span').textContent=seen.size+' / 13 seen'
    mode.children[0].setAttribute('aria-pressed',String(!fixed))
    mode.children[1].setAttribute('aria-pressed',String(fixed))
    menu.querySelector('p').textContent=fixed
      ? 'The poses follow a circle. Each can repeat before the next one.'
      : 'The next move starts in the same pose. Pick one to jump in.'
    for (const button of menu.querySelectorAll('[data-move]')) {
      const id=button.dataset.move
      button.hidden=fixed && !ring.includes(id)
      const option=select.querySelector('[value="'+id+'"]')
      option.hidden=option.disabled=button.hidden
      button.setAttribute('aria-pressed',String(id===current))
      button.title=poses[id[0]]+' → '+poses[id[1]]
    }
  }
  function stop(keepFrame=false) {
    generation++
    clearTimeout(timer)
    decoder?.close()
    decoder=null
    resume=null
    if (url) URL.revokeObjectURL(url)
    url=null
    if (!keepFrame) root.querySelector('img')?.remove()
  }
  function start(id) {
    stop(true)
    const token=generation
    current=id
    playing=true
    ready=false
    update()
    const begin=()=>{
      ready=true
      seen.add(id)
      cue()
      update()
    }
    const fail=()=>{
      if(token!==generation) return
      stop()
      playing=ready=false
      update()
      label.textContent='Move unavailable. Press play to retry.'
    }
    // A one-pass animated WebP also plays on browsers without ImageDecoder.
    // A fresh object URL lets a visitor replay even the very same move.
    function playNative(blob) {
      const img=new Image()
      img.alt=''
      img.onload=()=>{
        if(token!==generation) return
        canvas.hidden=true
        root.querySelector('img')?.remove()
        root.prepend(img)
        begin()
        timer=setTimeout(()=>start(next),5167)
      }
      img.onerror=fail
      img.src=url=URL.createObjectURL(blob)
    }
    load(id).then(async blob=>{
      if (token!==generation) return
      if (!blob) return fail()
      if (nativeOnly) return playNative(blob)
      const data=await blob.arrayBuffer()
      if (token!==generation) return
      try {
        decoder=new ImageDecoder({data,type:'image/webp'})
        await decoder.tracks.ready
        if (token!==generation) return
        const count=decoder.tracks.selectedTrack.frameCount
        let index=0
        async function frame() {
          if (token!==generation) return
          if (!playing) {resume=frame;return}
          if (index>=count) {start(next);return}
          const t=performance.now()
          try {
            const {image}=await decoder.decode({frameIndex:index++})
            if(token!==generation) {image.close();return}
            const ms=image.duration/1000 || 1000/12
            ctx.drawImage(image,0,0,canvas.width,canvas.height)
            image.close()
            if (!ready) {canvas.hidden=false;begin()}
            timer=setTimeout(frame,Math.max(0,ms-(performance.now()-t)))
          } catch {fail()}
        }
        frame()
      } catch {
        if(token!==generation) return
        nativeOnly=true
        playNative(blob)
      }
    }).catch(fail)
  }
  function toggleMenu(open) {
    menu.hidden=!open
    explore.setAttribute('aria-expanded',String(open))
    if (open) mode.children[fixed?1:0].focus({preventScroll:true})
    else explore.focus({preventScroll:true})
  }
  explore.onclick=()=>toggleMenu(true)
  select.onchange=()=>{
    if(!select.value) return
    toggleMenu(false)
    start(select.value)
    select.value=''
  }
  menu.onclick=e=>{
    const button=e.target.closest('button')
    if (!button) return
    if (button.dataset.move) {
      toggleMenu(false)
      start(button.dataset.move)
    } else if (button===mode.lastElementChild) toggleMenu(false)
    else {
      fixed=button===mode.children[1]
      if(current && ready) cue()
      update()
    }
  }
  menu.onkeydown=e=>{
    if (e.key==='Escape') {e.preventDefault();e.stopPropagation();toggleMenu(false)}
  }
  toggle.onclick=()=>{
    if (!playing && (!current || !ready && !decoder || nativeOnly)) return start(current || choose(null,fixed))
    playing=!playing
    if (!playing && nativeOnly) {stop();ready=false}
    if (playing && resume) {const frame=resume;resume=null;frame()}
    update()
  }
  let resumeWhenVisible=false
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) {
      resumeWhenVisible=playing
      if (playing) toggle.click()
    } else if (resumeWhenVisible && !playing) toggle.click()
  },{signal:requests.signal})
  $('.strike-repeat').onclick=()=>start(current || choose(null,fixed))
  $('.strike-bolt').onclick=()=>start('AAL')
  if(document.documentElement.classList.contains('still') || navigator.connection?.saveData) update()
  else start(choose(null,fixed))
  return ()=>{
    stop()
    requests.abort()
    clips.clear()
    root.remove()
  }
}
