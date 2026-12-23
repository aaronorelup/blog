// Things to watch, hear and try. The tour has one shared viewer, so sound and
// keyboard focus stay with the thing that the visitor actually opened.
import { PROJECTS } from 'scenes/projects/data.js'
import { pictures, skyGroups, shuffleSky } from './art/selection.js'
import { mountExperiment } from './art/experiment.js'
import { late } from './late.js'
export { pictures }

const $ = selector => document.querySelector(selector)
export const images = '/labs/tea-room/working/assets/img/'
export const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
export const number = n => String(n).padStart(2, '0')
const route = slug => '/ledger/' + slug + '/'
// Every room is on the page from the start, one on top of the other, so the browser sees each
// picture in all of them as on screen. A room that has not been woken keeps its pictures'
// addresses in data-src; tour.js wakes it when it is next, or when the visitor sets off for it.
const awake = new WeakSet()
// (The set stands in the garden's doorway, tv.js, and still belongs to the television room.)
const roomOf = el => el.closest('#tv-set') ? $('#tv') : el.closest('main > section')
const from = section => awake.has($(section)) ? 'src' : 'data-src'
function picture(img,src) {
  if (awake.has(roomOf(img))) img.src = src
  else img.dataset.src = src
}
export function wake(section) {
  if (awake.has(section)) return
  awake.add(section)
  for (const img of document.querySelectorAll('main img[data-src]')) {
    if (roomOf(img) !== section) continue
    img.src = img.dataset.src
    delete img.dataset.src
  }
  section.dispatchEvent(new Event('wake'))
}
const viewer = $('#viewer'), inside = $('#inside')
const audio = $('#audio')
let releaseArt
function show(html, type) {
  releaseArt?.()
  releaseArt=null
  delete viewer.dataset.picture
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

// The two animated WebPs are short renders from the episode sources. In
// Sorry the clay is cut at 17:35. In Context Window the hammer falls at 26:01.
const episodes = [
  ['Crimson Coil','An unseen painter works on two of my characters in oils. Meanwhile, a salesman is trying to sell you everything in the picture.','crimson-coil',images+'e1-a.webp','7TusXDOgV4Y','/media/tea/film/crimson-coil.mp4'],
  ['Earthlight','A draftsman draws a city on the Moon, live on air. A little girl watches him from inside the base. She’s the only one there.','earthlight',images+'e2-a.webp','URjg8hSlzz8','/media/tea/film/earthlight.mp4'],
  ['Sorry','Four friends try to outdo each other with real maths at a café. Can a ball of clay and a cheese wire tell them how to seat people who can’t stand each other?',null,'cafe.svg','L65w-qpeqtM','tv-sorry.webp'],
  ['Context Window','I asked an AI that can’t see pictures to make you care about a watermelon. Then, twenty minutes in, its memory filled up.','context-window','/media/context-window/hero.webp',null,'tv-context.webp'],
  ['Touch Move','A teacher, a nine-year-old and a brass clock play through a famous chess game from 1858. The clock runs even while they talk.','touch-move',images+'e4-a.webp',null,'/media/previews/touch-move.mp4']
]
function television() {
  const trailer=$('#trailer'), room=$('#tv'), loop=$('#tv-loop')
  const set=$('#tv-set'), toggle=$('#tv-toggle'), screen=$('#screen')
  const root=document.documentElement
  const autoplay=()=>!root.classList.contains('still') && !navigator.connection?.saveData
  let channel=0, automatic=autoplay(), enabled=automatic
  function play() {
    const active=room.matches('.active,.moving') && !document.hidden && !viewer.open && !$('#directory').open
    const clip=episodes[channel][5], movie=clip.endsWith('.mp4')
    const show=enabled && active
    if (movie && show) {
      if (trailer.getAttribute('src')!==clip) trailer.src=clip
      trailer.play().catch(()=>{})
    } else trailer.pause()
    trailer.hidden=!movie
    loop.hidden=!show || movie
    if (!loop.hidden && loop.getAttribute('src')!==clip) loop.src=clip
    const label=enabled?'Pause preview':'Play preview'
    toggle.title=label
    toggle.setAttribute('aria-label',label)
    toggle.innerHTML=icon(enabled?'pause':'play')
  }
  // Next door, only the film's first frame. The rest comes as the visitor walks in and it plays.
  function tune() {
    const clip=episodes[channel][5]
    if (!awake.has(room) || !autoplay() || !clip.endsWith('.mp4') || trailer.getAttribute('src')===clip) return
    trailer.preload=room.matches('.active,.moving')?'auto':'metadata'
    trailer.src=clip
  }
  room.addEventListener('wake',tune)
  const observer=new MutationObserver(changes=>{
    if (changes.some(change=>change.target===root) && automatic!==autoplay()) enabled=automatic=autoplay()
    play()
  })
  for (const el of [room,root,viewer,$('#directory')])
    observer.observe(el,{attributes:true,attributeFilter:['class','open']})
  document.addEventListener('visibilitychange',play)
  trailer.onplaying=()=>trailer.classList.add('tuned-in')
  trailer.onerror=()=>trailer.classList.remove('tuned-in')
  loop.onerror=()=>loop.hidden=true
  toggle.onclick=()=>{enabled=!enabled;play()}
  const channels=buttons('#episodes', episodes.map(([name],i)=>'<small>'+number(i+1)+'</small>'+name),i=>{
    const [name,text,slug,src,youtube,clip]=episodes[i]
    channel=i
    set.dataset.channel=i
    set.style.setProperty('--channel',i)
    picture($('#still'),src)
    $('#ep-title').textContent=name+(youtube?'':'  ·  Coming up')
    $('#ep-story').textContent=text
    $('#making').href=slug ? route(slug) : 'https://www.youtube.com/watch?v='+youtube
    $('#making').textContent=!slug?'Watch on YouTube':youtube?'How we made it':'Behind the scenes'
    const label=youtube?'Watch episode':i===3?'Enlarge preview':'See the still'
    $('#watch').innerHTML=icon(youtube?'play':'out')+' '+label
    screen.setAttribute('aria-label',label+' · '+name)
    screen.innerHTML='<i>'+icon(youtube?'play':'out')+'</i>'
    screen.onclick=$('#watch').onclick=()=>{
      if (youtube) frame('https://www.youtube-nocookie.com/embed/'+youtube+'?autoplay=1',name,'https://www.youtube.com/watch?v='+youtube,'Watch on YouTube')
      else show('<img src="'+(i===3?clip:src)+'" alt="'+name+'"><p>'+name+' &nbsp; <a class="link" href="'+route(slug)+'">Read the story</a></p>','cinema')
    }
    trailer.pause()
    trailer.classList.remove('tuned-in')
    trailer.removeAttribute('src')
    trailer.load()
    loop.removeAttribute('src')
    tune()
    play()
  })
  $('#tv-channel').onclick=()=>channels[(channel+1)%channels.length].click()
}
// The static tour has no build step. Keep these selections in sync with src/data/music.json.
const songs = [
  ["A Bainha do Dia", 138, "/labs/strange-signals/records/03/", "/labs/strange-signals/media/records/03-poster-v1.webp", "/labs/strange-signals/media/records/03-master-v1.mp3", "At 1:06 a sewing machine takes over for eight bars. Hear the pianist hurry to keep up with the needle."],
  ["Fold the Sea", 135, "/labs/strange-signals/records/01/", "/labs/strange-signals/media/records/01-poster-v1.webp", "/labs/strange-signals/media/records/01-master-v1.mp3", "A beach worker folds the sea into his pocket at closing time. Listen for the waves under the beat and the loudspeaker calling out over them."],
  ["Before the Birds Wake", 129, "/labs/strange-signals/records/08/", "/labs/strange-signals/media/records/08-poster-v1.webp", "/labs/strange-signals/media/records/08-master-v1.mp3", "Two painters cover the night sky before the birds wake. Pigeon wings play between the snares."],
  ["Draw by Ear", 137, "/labs/draw-by-ear/", "/labs/strange-signals/media/draw-by-ear/jacket-248f75cc8096.webp", "/labs/strange-signals/media/draw-by-ear/draw-0b8c3d075157.mp3", "Three voices sing a drawing lesson. The eight shoes you draw get a tap solo in this extended mix."],
  ["Normal Wear", 251, "/music/normal-wear/", "/labs/strange-signals/media/music/normal-wear/sleeve.webp", "/media/music/normal-wear/normal-wear.mp3", "He remembers every inch of the dance hall. The public address system remembers him too. A 176 BPM drum and bass interview."],
  ["Room for Rain", 136, "/labs/strange-signals/records/05/", "/labs/strange-signals/media/records/05-poster-v1.webp", "/labs/strange-signals/media/records/05-master-v1.mp3", "A moth auditions for the last spot in a jazz club inside a raindrop."],
  ["High Bid", 123, "/labs/strange-signals/play/10/", "/labs/strange-signals/media/gallery/10-v2.webp", "/media/music/gallery/high-bid-remaster.mp3", "A fish auctioneer calls the tide up by mistake. Ice, crates, a wet flatfish and a steel weighing pan keep the beat."]
]
const sets = [
  ["Bless You in Advance", 1200, "/labs/bless-you-in-advance/", "/labs/bless-you-in-advance/cover.webp", "/media/music/bless-you-in-advance-v4.mp3", "A director asks for something he can walk to. The musician asks how long his legs are. Twenty minutes later, they’ve tried everything from samba to racing their own voices."],
  ["The Professional Audience", 1200, "/labs/the-professional-audience/", "/labs/strange-signals/media/music/audience.webp", "/media/music/the-professional-audience.mp3", "A TV studio pays its audience one yen per clap. The man in seat eight won’t clap, but his feet can’t keep still."],
  ["Please Take a Number", 1200, "/labs/please-take-a-number/", "/labs/please-take-a-number/cover.svg", "/media/music/please-take-a-number.mp3", "A director asks a musician to take out beat four. The ticket machine keeps it. They have twenty minutes to get it back."],
  ["Hold That Floor", 1200, "/labs/hold-that-floor/", "/labs/hold-that-floor/cover.svg", "/media/music/hold-that-floor.mp3", "Two men test a musical elevator. They let the bass go up alone. When they press stop, the elevator stops them. Contains panic and screaming."],
  ["Keep Warm", 1233, "/labs/keep-warm/", "/labs/keep-warm/cover.webp", "/media/music/keep-warm.mp3", "Two people make music in a kitchen at two in the morning while the rice cooks. The fridge is in G and it keeps the saxophone."],
  ["Leave It In", 1200, "/labs/leave-it-in/", "/labs/leave-it-in/cover.webp", "/media/music/leave-it-in.mp3", "Ollie has all the taste and no hands. Ike can play anything. Something skips in the first minute and they keep it. Contains panic and screaming."],
  ["Somebody’s Lost a Dog", 1286, "/labs/somebodys-lost-a-dog/", "/labs/somebodys-lost-a-dog/cover.webp", "/media/music/somebodys-lost-a-dog.mp3", "An attendant opens an empty swimming baths before six in the morning. Then something keeps pulling him out of the water. Contains sirens, shouting and a medical emergency. There is no dog."]
]
let selectPart
export function musicPart(part) { selectPart(part) }
function music() {
  const seek = $('#seek'), play = $('#listen'), status = $('#audio-status')
  const time = n => Number.isFinite(n) ? Math.floor(n/60)+':'+number(Math.floor(n%60)) : '–:––'
  function paint() {
    const playing = !audio.paused
    $('.vinyl').classList.toggle('playing', playing)
    play.innerHTML = icon(playing ? 'pause' : 'play')
    const selected = $('#tracks [aria-pressed=true] use')
    if (selected) selected.setAttribute('href',playing?'#pause':'#play')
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
      if (error.name !== 'AbortError') status.textContent = 'Couldn’t play this track. Open the record to try again.'
      paint()
    })
  }
  play.onclick = () => audio.paused ? start() : audio.pause()
  audio.onplay = audio.onpause = paint
  audio.onplaying = () => status.textContent = ''
  audio.ontimeupdate = audio.ondurationchange = update
  seek.oninput = () => audio.currentTime = Number(seek.value)
  const choices=[0,0,0]
  let previous
  selectPart=part=>{
    if (previous===part) return
    previous=part
    const mix=part===2, tracks=mix?sets:songs
    $('#music').dataset.part=part
    $('#music-intro').hidden=!!part
    $('#record-shelf').hidden=!part
    $('#set-note').hidden=!mix
    $('#music-shelf').textContent=mix?'DJ sets  /  Twenty minutes each':'Songs  /  The listening room'
    $('.transport').hidden=!part
    if (!part) {
      picture($('#cover'),songs[0][3])
      $('#cover').alt='A Bainha do Dia'
      return
    }
    let ready=false
    buttons('#tracks', tracks.map(([title,length],i) => '<small>'+number(i+1)+'</small>'+title+'<span>'+time(length)+'</span>'+icon('play')), i => {
      const [title,length,page,cover,src,note]=tracks[i]
      const same=audio.getAttribute('src')===src
      choices[part]=i
      status.textContent=''
      duration=length
      audio.title=title
      if (!same) audio.src=src
      picture($('#cover'),cover)
      $('#cover').alt=title+' cover'
      $('#album-name').textContent=title
      $('.listening').textContent=note
      $('#record').href=page
      $('#record').innerHTML=(mix?'Open the interactive set':'Open the record')+' '+icon('out')
      paint()
      update()
      if (ready) same && !audio.paused ? audio.pause() : start()
    },choices[part])
    ready=true
  }
  selectPart(0)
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
      $('#sample').innerHTML = '<img '+from('#projects')+'="'+p.pic.src+'" alt=""><h3>'+p.name+'</h3><p>'+p.line+'</p><div class="actions">'+action+'<small>'+(p.needs || p.note || (p.mb ? p.mb+' MB' : ''))+'</small></div>'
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

const machineIntro = 'The Candy Machine is my autonomous experimenter. It runs 24/7 on my own GPU, testing new ways to make art with AI. I leave notes that steer its next experiment.'
function tile(p,i) {
  const label = p.experiment ? '<span>'+p.title+'</span>' : ''
  const hint = p.kind || (p.motion ? 'Wallpaper' : '')
  return '<button data-art="'+i+'" title="'+p.title+(hint?' · '+hint:'')+'"><img loading="lazy" src="'+(p.thumb||p.src)+'" alt="'+(label?'':p.title)+'">'+label+'</button>'
}
let index = 0
function experiment(p) {
  const {start,count} = skyGroups[1]
  show(`<div class="experiment-media"></div>
    <div class="experiment-details">
      <p class="eyebrow">${p.kind}</p>
      <h3 id="experiment-title" aria-live="polite">${p.title}</h3>
      <p class="candy-note">${p.story}</p>
      <p class="experiment-cue">${p.cue}</p>
      <a href="/ledger/candy-machine/" class="link">How the machine works ${icon('out')}</a>
      <nav aria-label="Candy experiments">
        <button class="circle" aria-label="Previous experiment" id="prev-art">${icon('right')}</button>
        <button class="link" id="all-art">${icon('menu')} All Candy</button>
        <small>${number(index-start+1)} / ${count}</small>
        <button class="circle" aria-label="Next experiment" id="next-art">${icon('right')}</button>
      </nav>
    </div>`, 'lightbox experiment')
  viewer.dataset.picture = p.src
  releaseArt = mountExperiment($('.experiment-media'),p)
  $('#prev-art').onclick = () => enlarge(start+(index-start+count-1)%count)
  $('#next-art').onclick = () => enlarge(start+(index-start+1)%count)
  $('#all-art').onclick = candyGallery
}
function candyGallery() {
  const {start,count}=skyGroups[1]
  show('<h2>The Candy Machine</h2><p class="machine-intro">'+machineIntro+'</p><div class="grid">'+
    pictures.slice(start,start+count).map((p,i)=>tile(p,start+i)).join('')+'</div>', 'collection candy-list')
}
export function enlarge(i) {
  index = (i + pictures.length) % pictures.length
  const p = pictures[index]
  if (p.experiment) return experiment(p)
  show('<img src="'+p.src+'" alt="'+p.title+'"><nav><button class="circle" aria-label="Previous artwork" id="prev-art">'+icon('right')+'</button><div><h3>'+p.title+'</h3><small>'+number(index+1)+' / '+pictures.length+'</small> &nbsp; '+(p.slug ? '<a href="'+route(p.slug)+'">How I made it</a> &nbsp; ' : '')+'<button id="all-art" class="link">All art</button></div><button id="next-art" aria-label="Next artwork" class="circle">'+icon('right')+'</button></nav>', 'lightbox')
  viewer.dataset.picture = p.src
  if (p.motion) {
    const img=inside.querySelector('img')
    const stage=document.createElement('div')
    stage.className='living wallpaper'
    img.replaceWith(stage)
    stage.append(img)
    const controls=document.createElement('div')
    controls.className='art-actions'
    inside.insertBefore(controls,inside.querySelector('nav'))
    const calm=document.documentElement.classList.contains('still')
    controls.textContent=calm?'':'Move your mouse to look around.'
    const mount=document.createElement('div')
    mount.className='paper-layers'
    stage.append(mount)
    let clearWallpaper,clearCast
    releaseArt=()=>{clearWallpaper?.();clearCast?.()}
    late(()=>import('./art/wallpapers.js')).then(({mountWallpaper})=>{
      if (mount.isConnected) clearWallpaper=mountWallpaper(mount,p.motion)
    }).catch(()=>{controls.firstChild?.remove()})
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
        if (clearCast) {enlarge(index);return}
        enter.disabled=true
        enter.textContent='Setting the stage…'
        try {
          const {stageCast}=await late(()=>import('./cast.js'))
          if (!stage.isConnected) return
          const release=await stageCast(stage,controls,calm)
          if (!stage.isConnected) {release();return}
          clearCast=release
          enter.textContent='Back to the painting'
        } catch {enter.textContent='3D unavailable on this device'}
        enter.disabled=false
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
  const groups=[...$('#sky-groups').children]
  const sky=$('#constellation')
  const pages=[0,0]
  let currentGroup=0
  function fillSky(group,step=0) {
    const {start,count,pages:total}=skyGroups[group]
    currentGroup=group
    const page=pages[group]=(pages[group]+step+total)%total
    const first=start+Math.ceil(count*page/total)
    const last=start+Math.ceil(count*(page+1)/total)
    sky.innerHTML=pictures.slice(first,last).map((p,i)=>tile(p,i+first)).join('')
    groups.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===group)))
    $('#art').classList.toggle('candy-sky',!!group)
    for (const id of ['#sky-before','#sky-after','#sky-page']) $(id).hidden = total===1
    $('#sky-page').textContent=(page+1)+' / '+total
    $('#art .sky-caption h2').textContent=group ? 'The Candy Machine' : 'Pick a lantern'
    $('#gallery').textContent=group ? 'All Candy' : 'All artwork'
    $('#sky-note').textContent=group ? machineIntro : 'A few favourites from my sketchbook, films and character studies.'
    sky.dispatchEvent(new Event('rearrange'))
  }
  groups.forEach((b,i)=>b.onclick=()=>fillSky(i))
  $('#sky-before').onclick=()=>fillSky(currentGroup,-1)
  $('#sky-after').onclick=()=>fillSky(currentGroup,1)
  $('#shuffle').onclick=()=>{
    shuffleSky(skyGroups[currentGroup])
    fillSky(currentGroup)
  }
  fillSky(new URLSearchParams(location.search).get('gallery')==='candy'?1:0)
  $('#gallery').onclick = () => currentGroup ? candyGallery() : gallery()
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-art]')
    if (b) enlarge(Number(b.dataset.art))
  })
  viewer.addEventListener('keydown', e => {
    if (!viewer.classList.contains('lightbox') || e.defaultPrevented || e.target.closest('video,input,select,canvas')) return
    if (e.key === 'ArrowRight') $('#next-art').click()
    if (e.key === 'ArrowLeft') $('#prev-art').click()
  })
}
export function collections() {
  television()
  music()
  projects()
  art()
  function watchFilm(c) {
    if (c.youtube) {
      frame('https://www.youtube-nocookie.com/embed/'+c.youtube+'?autoplay=1', c.title,
        'https://www.youtube.com/watch?v='+c.youtube,'Watch on YouTube')
    } else {
      film(c.full,c.title+(c.excerpt?' · '+c.excerpt:''),c.href)
      if (c.related) {
        const more=document.createElement('a')
        more.className='link'
        more.href=c.related.href
        more.textContent=c.related.label
        $('#inside p').append(' · ',more)
      }
      const player=$('#inside video')
      player.poster=images+'film/poster/'+c.file+'.webp'
      player.style.aspectRatio='16 / 9'
      player.setAttribute('aria-label',c.title)
    }
  }
  $('#film').addEventListener('watch-film', e => watchFilm(e.detail))
  $('#films').onclick = async () => {
    // (the room's own code holds the list, so in the room it is here already)
    let films
    try { ({ films } = await late(()=>import('scenes/film.js'),'films')) }
    catch {
      show('<h2>Garden cinema</h2><p>The list of films couldn’t load. <a class="link" href="/ledger/every-ai-film-so-far/">Read about them in The Ledger</a></p>','collection')
      return
    }
    show('<h2>Garden cinema</h2><div class="grid">'+films.map(c =>
      '<button><img src="'+images+'film/poster/'+c.file+'.webp" alt=""><strong>'+c.title+
      (c.excerpt?' · Excerpt':'')+'</strong><span>'+c.what+'</span></button>').join('')+'</div>', 'collection')
    inside.querySelectorAll('button').forEach((b,i) => b.onclick = () => watchFilm(films[i]))
  }
}
// What the visitor had opened when the page had to start again (late.js).
export function reopen() {
  let open
  try {
    open=sessionStorage.getItem('tea-open')
    sessionStorage.removeItem('tea-open')
  } catch { return }
  if (open==='films') $('#films').click()
  const i=pictures.findIndex(p=>p.src===open)
  if (i>=0) enlarge(i)
}
