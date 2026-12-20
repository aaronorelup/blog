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
function show(html, type) {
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
      if (dialog === viewer) inside.replaceChildren()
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
  ['Crimson Coil', 'An unseen painter works on two of my characters in oils. Meanwhile, a salesman is trying to sell you everything in the picture.', 'crimson-coil', 'e1-a', '7TusXDOgV4Y'],
  ['Earthlight', 'A draftsman draws a city on the Moon, live on air. A little girl watches him from inside the base. She’s the only one there.', 'earthlight', 'e2-a', 'URjg8hSlzz8'],
  ['Context Window', 'An AI that can’t see pictures has to make you feel something about a watermelon. At minute 20 its whole memory gets squeezed into a paragraph.', 'context-window', 'e3-b'],
  ['Touch Move', 'A teacher, a nine-year-old and a brass clock play through a famous chess game from 1858. The clock runs even while they talk.', 'touch-move', 'e4-a'],
  ['The Small One', 'In this 20-minute experiment, eight identical copies of Claude hunt for a less capable model among them. Nobody tells them there isn’t one.', 'the-small-one-harness', 'e5-a']
]
function television() {
  buttons('#episodes', episodes.map(([name], i) => '<small>'+number(i+1)+'</small>'+name), i => {
    const [name, text, slug, img, youtube] = episodes[i]
    $('#still').src = images + img + '.webp'
    $('#still').alt = name
    $('#ep-title').textContent = number(i+1)+'  /  '+name
    $('#ep-story').textContent = text
    $('#making').href = route(slug)
    $('#making').textContent = youtube ? 'How we made it' : 'Read the full experiment'
    $('#watch').innerHTML = youtube ? icon('play')+' Watch episode' : 'See the still'
    $('#screen').setAttribute('aria-label', (youtube ? 'Watch ' : 'Enlarge still from ')+name)
    $('#screen').innerHTML = youtube ? icon('play') : icon('out')
    $('#screen').onclick = $('#watch').onclick = () => {
      if (youtube) frame('https://www.youtube-nocookie.com/embed/'+youtube+'?autoplay=1', name, 'https://www.youtube.com/watch?v='+youtube, 'Watch on YouTube')
      else show('<img src="'+$('#still').src+'" alt="'+name+'"><p>'+name+' &nbsp; <a class="link" href="'+route(slug)+'">Read the story</a></p>', 'cinema')
    }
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
  buttons('#drawers', groups.map(([,name],i) => '<small>'+number(i+1)+'</small><b>'+name+'</b><i></i>'), i => {
    const items = PROJECTS.filter(p => p.shelf === groups[i][0])
    buttons('#samples', items.map(p=>p.name), j => {
      const p = items[j]
      const action = p.run === 'link' ? '<a class="primary" href="'+p.href+'">'+p.label+' '+icon('out')+'</a>' : '<button class="primary" data-demo="'+p.key+'">'+p.label+' '+icon('play')+'</button>'
      $('#sample').innerHTML = '<img src="'+p.pic.src+'" alt=""><h3>'+p.name+'</h3><p>'+p.line+'</p><div class="actions">'+action+'<small>'+(p.needs || p.note || (p.mb+' MB'))+'</small></div>'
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

const models = 'ten-ai-image-models-tested-on-the-same-26-prompts'
const reference = 'testing-character-reference-images-on-higgsfield-s-image-models'
const newer = [
  ['The last ride home',models,'judge/p07-nbp',1600,893],
  ['Jefrie, mid-spin','wallpapers-nobody-saw','sept-dancing',960,540],
  ['The wandering village',models,'judge/p22-nbp',1600,893],
  ['The street after rain',models,'judge/p08-nbp'],
  ['Lantern swing',reference,'t01-swing-whole-ref-flare'],
  ['The reading room',models,'judge/p15-nbp'],
  ['The sleeping fox',models,'judge/p12-nbp'],
  ['BloodTailor and Jefrie','wallpapers-nobody-saw','sept-bloodtailor'],
  ['The piano on the lake',models,'judge/p24-nbp'],
  ['A lantern in the snow','candy-machine','early-yusef-lantern'],
  ['Market day',reference,'t01-market-whole-ref-sunburst'],
  ['The city in a glass',models,'judge/p14-nbp'],
  ['Above the rain','wallpapers-nobody-saw','pilot-plate'],
  ['The cloud of umbrellas',models,'judge/p13-nbp'],
  ['Neon koi','candy-machine','cat-sings-neon-koi'],
  ['Folded streets','candy-machine','folding-screen-tour']
].map(([title,slug,file,w,h]) => ({title, slug, w,h,src:'/media/'+slug+'/'+file+'.webp'}))
const previous = PICTURES.map(p=>({...p,src:artPath+p.file+'.webp',thumb:artPath+'s/'+p.file+'.webp'}))
export const pictures = [...newer, ...previous]
const tile = (p,i) => '<button data-art="'+i+'" title="'+p.title+'"><img loading="lazy" src="'+(p.thumb||p.src)+'" alt="'+p.title+'"></button>'
let index = 0
export function enlarge(i) {
  index = (i + pictures.length) % pictures.length
  const p = pictures[index]
  show('<img src="'+p.src+'" alt="'+p.title+'"><nav><button class="circle" aria-label="Previous artwork" id="prev-art">'+icon('right')+'</button><div><h3>'+p.title+'</h3><small>'+number(index+1)+' / '+pictures.length+'</small> &nbsp; '+(p.slug ? '<a href="'+route(p.slug)+'">How I made it</a> &nbsp; ' : '')+'<button id="all-art" class="link">All art</button></div><button id="next-art" aria-label="Next artwork" class="circle">'+icon('right')+'</button></nav>', 'lightbox')
  $('#prev-art').onclick = () => enlarge(index-1)
  $('#next-art').onclick = () => enlarge(index+1)
  $('#all-art').onclick = gallery
}
function gallery() {
  show('<h2>The gallery</h2><div class="grid">'+pictures.map(tile).join('')+'</div>', 'collection')
}
function art() {
  const sky = [0,19,1,5,4,2,11,6,12,8,7,10,9,3,13,15,14,17,16,21]
  $('#constellation').innerHTML = sky.map(i=>tile(pictures[i],i)).join('')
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
