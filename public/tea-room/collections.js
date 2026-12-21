// Things to watch, hear and try. The tour has one shared viewer, so sound and
// keyboard focus stay with the thing that the visitor actually opened.
import { PROJECTS } from 'scenes/projects/data.js'
import { PICTURES } from 'scenes/art-pictures.js'

const $ = selector => document.querySelector(selector)
const artPath = '/labs/tea-room/tests/garden-gallery/img/pictures/'
export const images = '/labs/tea-room/working/assets/img/'
export const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
export const number = n => String(n).padStart(2, '0')
const route = slug => '/ledger/' + slug + '/'
const viewer = $('#viewer'), inside = $('#inside')
const audio = $('#audio')
let releaseArt
function show(html, type) {
  releaseArt?.()
  releaseArt=null
  inside.innerHTML = html
  viewer.className = type
  if (!viewer.open) viewer.showModal()
  viewer.scrollTop = 0
  viewer.querySelector('.close').focus({preventScroll:true})
}
export function setupDialogs(onChange) {
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.querySelector('.close').onclick = () => dialog.close()
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return
      const r=dialog.getBoundingClientRect()
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close()
    })
    dialog.addEventListener('close', () => {
      if (dialog === viewer) {releaseArt?.(); releaseArt=null; inside.replaceChildren()}
      onChange()
    })
    new MutationObserver(() => {
      if (dialog.open) { audio.pause(); onChange() }
    }).observe(dialog, {attributes:true, attributeFilter:['open']})
  }
}
function buttons(parent, labels, choose, selected = 0) {
  const el = $(parent)
  el.replaceChildren()
  const list = labels.map((label, i) => {
    const b = document.createElement('button')
    b.innerHTML = label
    b.onclick = () => {
      list.forEach(other => other.setAttribute('aria-pressed', String(b === other)))
      choose(i)
    }
    el.append(b)
    return b
  })
  list[selected].click()
  return list
}
function frame(src, name, href, label) {
  show('<iframe allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="'+name+'" src="'+src+'"></iframe><a class="link" target="_blank" rel="noopener" href="'+href+'">'+label+' '+icon('out')+'</a>', 'cinema')
  $('#inside iframe').focus()
}
function film(src, name, href) {
  show('<video playsinline controls autoplay src="'+src+'"></video><p>'+name+(href ? ' &nbsp; <a class="link" href="'+href+'">Behind the film</a>' : '')+'</p>', 'cinema')
}

const episodes = [
  ['Crimson Coil','An unseen painter works on two of my characters in oils. Meanwhile, a salesman is trying to sell you everything in the picture.','crimson-coil','e1-a','7TusXDOgV4Y','/media/tea/film/crimson-coil.mp4'],
  ['Earthlight','A draftsman draws a city on the Moon, live on air. A little girl watches him from inside the base. She’s the only one there.','earthlight','e2-a','URjg8hSlzz8','/media/tea/film/earthlight.mp4'],
  ['Sorry','Four friends at a café try to outdo each other with real maths. One wants every proof to fit on a napkin. One never touches her coffee.',null,'cafe','L65w-qpeqtM'],
  ['Context Window','An AI that can’t see pictures has to make you feel something about a watermelon. At minute 20 its memory gets squeezed into a paragraph.','context-window','e3-b'],
  ['Touch Move','A teacher, a nine-year-old and a brass clock play through a famous chess game from 1858. The clock runs even while they talk.','touch-move','e4-a',null,'/media/previews/touch-move.mp4']
]
function television() {
  const trailer=$('#trailer'), room=$('#tv')
  function play() {
    if (room.classList.contains('active') && !document.hidden && !viewer.open && !$('#directory').open &&
      !document.documentElement.classList.contains('still') && trailer.hasAttribute('src')) {
      trailer.play().catch(()=>{})
    } else trailer.pause()
  }
  const observer=new MutationObserver(play)
  for (const el of [room,document.documentElement,viewer,$('#directory')])
    observer.observe(el,{attributes:true,attributeFilter:['class','open']})
  document.addEventListener('visibilitychange',play)
  trailer.onplaying=()=>trailer.classList.add('playing')
  trailer.onerror=()=>trailer.classList.remove('playing')
  buttons('#episodes', episodes.map(([name],i)=>'<small>'+number(i+1)+'</small>'+name),i=>{
    const [name,text,slug,img,youtube,clip]=episodes[i]
    room.dataset.show=i
    const src=i===2?'cafe.svg':images+img+'.webp'
    $('#still').src=src
    $('#still').alt=name
    $('#afterglow').style.backgroundImage='url('+src+')'
    $('#ep-title').textContent=name+(youtube?'':'  ·  Coming up')
    $('#ep-story').textContent=text
    $('#making').href=slug ? route(slug) : 'https://www.youtube.com/watch?v='+youtube
    $('#making').textContent=!slug?'Watch on YouTube':youtube?'How we made it':'Behind the scenes'
    $('#watch').innerHTML=youtube?icon('play')+' Watch episode':'See the still'
    $('#screen').setAttribute('aria-label',(youtube?'Watch ':'Enlarge still from ')+name)
    $('#screen').innerHTML='<i>'+icon(youtube?'play':'out')+'</i>'
    $('#screen').onclick=$('#watch').onclick=()=>{
      if (youtube) frame('https://www.youtube-nocookie.com/embed/'+youtube+'?autoplay=1',name,'https://www.youtube.com/watch?v='+youtube,'Watch on YouTube')
      else show('<img src="'+$('#still').src+'" alt="'+name+'"><p>'+name+' &nbsp; <a class="link" href="'+route(slug)+'">Read the story</a></p>','cinema')
    }
    trailer.pause()
    trailer.classList.remove('playing')
    trailer.removeAttribute('src')
    if (clip && !navigator.connection?.saveData) {
      trailer.src=clip
      trailer.preload='auto'
    }
    trailer.load()
    // Warm foreground dust, drifting stars, rising steam, or a ticking pendulum.
    $('#effects').innerHTML=Array.from({length:i===2?3:i===4?1:30},(_,j)=>'<i style="--x:'+((j*37+4)%100)+'%;--y:'+((j*73+4)%100)+'%;--d:-'+j*.47+'s;--z:'+(1+j%4)+'"></i>').join('')
    play()
  })
}
const tracks = [
  ['03', 'A Bainha do Dia', 'sewing machine.', 'At 1:06 a sewing machine takes over for eight bars. Hear the pianist hurry to keep up with the needle.'],
  ['01', 'Fold the Sea', 'ocean.', 'A beach worker folds the sea into his pocket at closing time. Listen for the waves under the beat and the loudspeaker calling out over them.'],
  ['08', 'Before the Birds Wake', 'wings.', 'When I tried to fit this voice into a DJ mix, I lost the breaths between the lines. Here’s the original, right down to the flutter behind the singer.'],
  ['mix', 'All Six Lines Are Open', 'two tempos.', 'Six songs in one DJ set. At 4:57 the horn from Fold the Sea plays three beats for every four beats on the drums.']
]
function music() {
  const seek = $('#seek'), play = $('#listen'), status = $('#audio-status')
  const time = n => Number.isFinite(n) ? Math.floor(n/60)+':'+number(Math.floor(n%60)) : '–:––'
  function paint() {
    const playing = !audio.paused
    $('.vinyl').classList.toggle('playing', playing)
    play.innerHTML = icon(playing ? 'pause' : 'play')
    play.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ')+audio.title)
  }
  let duration
  function update() {
    $('#elapsed').textContent = time(audio.currentTime)
    $('#duration').textContent = time(audio.duration || duration)
    seek.disabled = !Number.isFinite(audio.duration)
    seek.max = audio.duration || 1
    seek.value = audio.currentTime
    seek.setAttribute('aria-valuetext', time(audio.currentTime))
  }
  function start() {
    status.textContent = 'Loading recording…'
    audio.play().catch(error => {
      if (error.name !== 'AbortError') status.textContent = 'Couldn’t play this track. Try the player below.'
      paint()
    })
  }
  play.onclick = () => audio.paused ? start() : audio.pause()
  audio.onplay = audio.onpause = paint
  audio.onplaying = () => status.textContent = ''
  audio.ontimeupdate = audio.ondurationchange = update
  seek.oninput = () => audio.currentTime = Number(seek.value)
  buttons('#tracks', tracks.map(([,title],i) => '<small>'+number(i+1)+'</small>'+title+icon('play')), i => {
    const [key, title, sound, note] = tracks[i], mix = key === 'mix'
    const url = '/labs/strange-signals/media/records/'+key
    status.textContent = ''
    duration=[138,135,128,463][i]
    audio.title = title
    audio.src = mix ? '/media/astra-as-a-dj/all-six-lines-are-open.mp3' : url+'-master-v1.mp3'
    $('#cover').src = mix ? '/labs/strange-signals/media/music/six.webp' : url+'-poster-v1.webp'
    $('#cover').alt = title+' cover'
    $('#sound').textContent = sound
    $('.listening').textContent = note
    $('#record').href = mix ? '/labs/all-six-lines/' : '/labs/strange-signals/records/'+key+'/'
    $('#record').innerHTML = (mix ? 'Play the samples yourself' : 'Open the illustrated record')+' '+icon('out')
    paint()
    update()
    if (initialized) start()
  })
}
function projects() {
  const groups = [['play','Games'],['watch','Films'],['download','Tools'],['read','Experiments']]
  buttons('#drawers', groups.map(([,name],i) => '<b>'+name+'</b>'), i => {
    $('#projects').dataset.station=i
    const items = PROJECTS.filter(p => p.shelf === groups[i][0])
    buttons('#samples', items.map(p=>p.name), j => {
      const p = items[j]
      $('#projects').dataset.feature=p.pic.src
      const action = p.run === 'link' ? '<a class="primary" href="'+p.href+'">'+p.label+' '+icon('out')+'</a>' : '<button class="primary" data-demo="'+p.key+'">'+p.label+' '+icon('play')+'</button>'
      $('#sample').innerHTML = '<img src="'+p.pic.src+'" alt=""><h3>'+p.name+'</h3><p>'+p.line+'</p><div class="actions">'+action+'<small>'+(p.needs || p.note || (p.mb ? p.mb+' MB' : ''))+'</small></div>'
    })
  })
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-demo]')
    if (!b) return
    const p = PROJECTS.find(p => p.key === b.dataset.demo)
    if (p.run === 'film') film(p.src, p.name, p.href)
    else frame(p.src, p.name, p.href, 'Open game in its own tab')
  })
}

// The short walk is deliberately separate from the much larger sky.
const wall='wallpapers-nobody-saw'
const newer=[
  {title:'BloodTailor and Jefrie',slug:wall,file:'sept-bloodtailor',weather:'rain',cast:true,
    story:'These two keep turning up in my games, films and wallpapers. Open the picture to see them in the rain, then try directing the 3D versions.'},
  {title:'Jefrie on the dome',slug:wall,file:'sept-climbing',weather:'cage',
    story:'I spent five hours cutting the steel bars away from Jefrie and the storm clouds. Move your mouse in the picture to see why the order of those layers matters.'},
  {title:'Yusef and the lantern',slug:'candy-machine',file:'early-yusef-lantern',weather:'snow',
    story:'Yusef is another of my characters. This came out of my Candy Machine, a running series of small art experiments on my laptop. Look at how his lantern lights the snow.'},
  {title:'Echo at the door',slug:'echo-the-borrowed-voice',file:'echo/storybook-doorway',weather:'rain'},
  {title:'Jefrie by the fire',slug:wall,file:'pilot-source',clip:'wallpapers-nobody-saw/pilot-v016'},
  {title:'A folding screen in motion',slug:'candy-machine',file:'folding-screen-tour',clip:'candy-machine/folding-screen-tour'},
  {title:'The puppet fight',slug:'candy-machine',file:'puppet-kept-fight',clip:'candy-machine/puppet-kept-fight'},
  {title:'Jefrie reading',slug:wall,file:'sept-reading'},
  {title:'Echo delivers a letter',slug:'echo-the-borrowed-voice',file:'echo/delivery'},
  {title:'The last move',slug:'crimson-coil',file:'final'},
  {title:'Jefrie, cut from paper',slug:'paper-jefrie',file:'paper_jefrie',clip:'paper-jefrie/paper_jefrie'},
  {title:'A walk through a painted room',slug:'candy-machine',file:'tea-room-tour',clip:'candy-machine/tea-room-tour'},
  {title:'Jefrie, mid-spin',slug:wall,file:'sept-dancing'},
  {title:'Jefrie asleep',slug:'candy-machine',file:'early-jefrie-asleep'},
  {title:'A fight in three poses',slug:'candy-machine',file:'fight-keyframes',clip:'candy-machine/fight-keyframes'}
].map(p=>({...p,w:1600,h:900,src:'/media/'+(p.file.includes('/')?'':p.slug+'/')+p.file+'.webp'}))
const previous=PICTURES.map(p=>({...p,src:artPath+p.file+'.webp',thumb:artPath+'s/'+p.file+'.webp'}))
export const pictures=[...newer,...previous]
const tile = (p,i) => '<button data-art="'+i+'" title="'+p.title+'"><img loading="lazy" src="'+(p.thumb||p.src)+'" alt="'+p.title+'"></button>'
let index = 0
export function enlarge(i) {
  index = (i + pictures.length) % pictures.length
  const p = pictures[index]
  show('<img src="'+p.src+'" alt="'+p.title+'"><nav><button class="circle" aria-label="Previous artwork" id="prev-art">'+icon('right')+'</button><div><h3>'+p.title+'</h3><small>'+number(index+1)+' / '+pictures.length+'</small> &nbsp; '+(p.slug ? '<a href="'+route(p.slug)+'">How I made it</a> &nbsp; ' : '')+'<button id="all-art" class="link">All art</button></div><button id="next-art" aria-label="Next artwork" class="circle">'+icon('right')+'</button></nav>', 'lightbox')
  if (p.weather || p.clip) {
    const img=inside.querySelector('img')
    const stage=document.createElement('div')
    stage.className='living '+(p.weather||'reel')
    img.replaceWith(stage)
    stage.append(img)
    stage.style.setProperty('--ratio',(img.naturalWidth/img.naturalHeight)||16/9)
    const controls=document.createElement('div')
    controls.className='art-actions'
    inside.insertBefore(controls,inside.querySelector('nav'))
    if (p.clip) {
      const video=document.createElement('video')
      video.src='/media/'+p.clip+'.mp4'
      video.poster=p.src
      video.playsInline=video.controls=true
      video.muted=video.loop=true
      stage.append(video)
      if (!document.documentElement.classList.contains('still')) video.play().catch(()=>{})
    } else {
      const calm=document.documentElement.classList.contains('still')
      if (p.weather==='cage') stage.insertAdjacentHTML('beforeend','<img class="bars" src="/media/'+wall+'/aaron-cage-front.webp" alt="">')
      if (!calm) stage.insertAdjacentHTML('beforeend',Array.from({length:72},(_,i)=>'<i style="--x:'+i*137%103+'%;--d:-'+(i*.143)+'s;--z:'+(1+i%4)+'"></i>').join(''))
      controls.textContent=calm?'':(p.weather==='cage'?'Move your mouse to look through the bars.':'Move your mouse to look around.')
      stage.onpointermove=e=>{
        if (calm) return
        const r=stage.getBoundingClientRect()
        stage.style.setProperty('--mx',2*(e.clientX-r.left)/r.width-1)
        stage.style.setProperty('--my',2*(e.clientY-r.top)/r.height-1)
      }
      if (p.cast) {
        const enter=document.createElement('button')
        controls.append(enter)
        enter.className='link'
        enter.textContent='Bring the models on stage'
        enter.onclick=async()=>{
          if (releaseArt) {enlarge(index);return}
          enter.disabled=true
          enter.textContent='Setting the stage…'
          try {
            const {stageCast}=await import('./cast.js')
            if (!stage.isConnected) return
            const release=await stageCast(stage,controls,calm)
            if (!stage.isConnected) {release();return}
            releaseArt=release
            enter.textContent='Back to the painting'
          } catch {enter.textContent='3D unavailable on this device'}
          enter.disabled=false
        }
      }
    }
  }
  $('#prev-art').onclick = () => enlarge(index-1)
  $('#next-art').onclick = () => enlarge(index+1)
  $('#all-art').onclick = gallery
}
function gallery() {
  show('<h2>The gallery</h2><div class="grid">'+pictures.map(tile).join('')+'</div>', 'collection')
}
function art() {
  const sky=[15,46,5,22,2,53,17,66,26, 40,11,57,30,9,55,50,51,7, 37,6,3,1,33,0,10,27,29, 61,21,14,20,12,4,34,49,8, 43,24,16,54,13,69,39,25,62]
  $('#constellation').innerHTML = sky.map(i=>tile(pictures[i],i)).join('')
  $('#constellation').querySelectorAll('button').forEach((b,i)=>{
    b.style.setProperty('--roll',Math.sin(i*4.6)*7+'deg')
    b.style.setProperty('--drop',Math.cos(i*1.7)*16+'%')
    b.style.setProperty('--dist',.7+((i*17)%7)/16)
    b.style.setProperty('--speed',6+i%6+'s')
    b.style.setProperty('--when',-i*1.36+'s')
    if(pictures[sky[i]].clip || pictures[sky[i]].weather) b.classList.add('alive')
  })
  $('#gallery').onclick = gallery
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-art]')
    if (b) enlarge(Number(b.dataset.art))
  })
  viewer.addEventListener('keydown', e => {
    if (!viewer.classList.contains('lightbox')) return
    if (e.key === 'ArrowRight') enlarge(index+1)
    if (e.key === 'ArrowLeft') enlarge(index-1)
  })
}
let initialized = false
export function collections() {
  television()
  music()
  projects()
  art()
  $('#films').onclick = async () => {
    const { REEL } = await import('scenes/film-reel.js')
    show('<h2>On the reel</h2><div class="grid">'+REEL.clips.map(c => '<button><img src="'+images+'film/poster/'+c.file+'.webp" alt=""><strong>'+c.title+'</strong><span>'+c.what+'</span></button>').join('')+'</div>', 'collection')
    inside.querySelectorAll('button').forEach((b,i) => b.onclick = () => {
      const c = REEL.clips[i]
      film('/media/tea/film/'+c.file+'.mp4',c.title,c.href)
    })
  }
  initialized = true
}
