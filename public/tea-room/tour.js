import { POSTS, MORE } from 'scenes/learning/posts.js'
import { makeGarden } from 'scenes/toybox-garden.js'
import { collections, images, setupDialogs, number, enlarge, pictures } from './collections.js'

const $ = selector => document.querySelector(selector)
const root = document.documentElement
const clamp = n => Math.max(0,Math.min(1,n))
const ease = t => t*t*(3-2*t)
const steps = $('#steps'), menu = $('#directory')
const back = $('#back'), next = $('#next')
const prefers = matchMedia('(prefers-reduced-motion: reduce)')
let reduced = prefers.matches
try { reduced = JSON.parse(localStorage.getItem('tea-motion')) ?? reduced } catch {}
$('#reduce').checked = reduced
root.classList.toggle('still',reduced)

const agents = [
  ['One helper', 'An agent is an AI that can use tools and check its own work. I can ask one to change my site, open the result and tell me what broke.', 'What a session costs', 'what-drives-claude-code-cost'],
  ['Split the job', 'When the jobs are independent I can send them all out at once. Five critics went looking for bugs in my fighting game. One found stray flashes of colour that all 40 automated tests had missed.', 'See what the critics caught', 'storm-bell-fighter'],
  ['Pass it along', 'For a course, the writer hands a script to a fact-checker and then to a narrator. I also had an agent read as a beginner. It caught a line that was technically right but easy to learn wrong.', 'Meet the course crew', 'the-missing-map'],
  ['Give one the plan', 'One agent can decide who does what. I found the planner could keep dozens of jobs moving and still get something as simple as the time wrong by 22 minutes.', 'The clock nobody checked', 'the-clock-nobody-checked'],
  ['The writers’ room', 'If one AI writer makes something up, will the others repeat it? I planted a false fact in a shared story. All five other writers spotted it within 17 minutes.', 'Read the planted lie', 'the-planted-lie'],
  ['One job, ten takes', 'I gave two models five levels of effort each and asked for a music video. Pick a screen to compare what each one made.', 'Compare the costs', 'sonnet-vs-opus-gauntlet'],
  ['Just watch', 'Sometimes I give one agent no work except to watch the others. That’s how I can compare what a team says it did with the record of its actual tool calls.', 'How I read the records', 'reading-my-own-agents']
]
// These values are camera positions on the original scenes' timelines.
// Only the selected poses take up space on the page.
const shots = {
  film:[1.9], games:[2.4,5.2], art:[0,1,2,3], toybox:[6.2], machines:[1.08],
  agents:[.1255,.3,.43,.55,.67,.818,.96].map(q=>q*11.5-1),
  learning:[.265,.435,.605,.775,.945].map(q=>q*8),
  site:[.78,3.1,5.36]
}
const names = {
  games:['Storm Bell Fighter','Jefrie in Megabonk'],
  art:['First lantern','Second lantern','Third lantern','Sky gallery'],
  learning:['First projects','Monster game','A missing lesson','An AI’s log','More lessons'],
  agents:agents.map(a=>a[0]),site:['The house','Take off the roof','Inside the rooms']
}
const sections = [...document.querySelectorAll('main > section')].map(section => ({
  section,id:section.id, title:section.dataset.title, scene:null
}))
const rooms = sections.filter(c=>c.title)
const stops = []
for (const c of sections) {
  c.first = stops.length
  c.poses = shots[c.id] || [0]
  c.poses.forEach((pose,i)=>{
    const el = document.createElement('div')
    const slug = c.id==='art' && i===3 ? 'sky' : c.id+(i ? '-'+(i+1) : '')
    el.dataset.stop = slug
    $('#timeline').append(el)
    stops.push({c,i,pose,slug,el})
  })
}
const directory = $('#directory nav')
directory.innerHTML = rooms.map(({id,section,title},i)=>'<a href="#'+id+'"><small>'+number(i+1)+'</small><span><b>'+title+'</b>'+section.dataset.guide+'</span></a>').join('')
let current = -1, position = 0, delta = 0, frameId = 0, height = 0
const point = {x:0,y:0}
let scale = 1
window.TEA = {s:()=>scale,list:sections,y:()=>scrollY}
const garden = makeGarden($('.sky'),$('.lawn'),images)
function layout() {
  height = innerHeight
  scale = Math.max(1,Math.min(2.4,innerWidth/1440,innerHeight/900))
  root.style.setProperty('--s',scale)
  for (const s of stops) s.y = s.el.offsetTop
  garden.layout(root.clientWidth, height)
  for (const c of sections) c.scene?.resize()
}
function readStop() {
  let i = 0
  while (i+1<stops.length && scrollY >= stops[i+1].y) i++
  const d = i+1<stops.length ? clamp((scrollY-stops[i].y)/(stops[i+1].y-stops[i].y)) : 0
  position = i+d
  if (Math.round(position)!==current) activate(Math.round(position))
  delta = reduced ? 0 : position-current
  root.style.setProperty('--progress', (position/(stops.length-1)*100)+'%')
  draw()
}
function lookup(id) {
  if (['start','hero',''].includes(id)) return 0
  if (id==='ending') id = 'courses'
  return Math.max(0,stops.findIndex(s=>s.slug===id))
}
// Keep native scrolling, including inertia and scrollbar dragging. Once it
// stops, complete a short wheel movement to the next readable pose.
let settled = -1, settleTimer, destination = -1, touching = false
function settle() {
  if (touching || document.querySelector('dialog[open]')) return
  let index = current
  if (settled===current && Math.abs(scrollY-stops[current].y)>=35)
    index+=Math.sign(scrollY-stops[current].y)
  destination=-1
  go(index)
}
function moved() {
  readStop()
  clearTimeout(settleTimer)
  if (Math.abs(scrollY-stops[current].y)<1) {
    settled=current
    if (destination===current) destination=-1
    return
  }
  settleTimer=setTimeout(settle, destination<0 ? 155 : 310)
}
window.addEventListener('wheel',()=>{destination=-1},{passive:true})
window.addEventListener('pointerdown',()=>{touching=true},{passive:true})
function released() { touching=false; moved() }
window.addEventListener('pointerup',released,{passive:true})
window.addEventListener('pointercancel',released,{passive:true})
function go(index, instant=false) {
  const target = stops[index]
  if (!target) return
  clearTimeout(settleTimer)
  const direct = reduced || instant || Math.abs(index-current)>1
  destination = direct ? -1 : index
  window.scrollTo({top:target.y,behavior:direct?'instant':'smooth'})
  if (direct) moved()
}
function jump(id) {
  if (menu.open) menu.close()
  go(lookup(id))
}
document.addEventListener('click', e=>{
  const link = e.target.closest('a[href^="#"]')
  if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  jump(link.hash.slice(1))
})
document.querySelectorAll('[data-rooms]').forEach(b=>b.onclick = ()=>menu.showModal())
window.addEventListener('hashchange',()=>jump(location.hash.slice(1)))
function adjacent(d) {
  let i = current+d
  // The bench is a passing detail, never a required stop for the buttons.
  if (stops[i]?.c.id==='machines') i+=d
  return i
}
next.onclick = ()=>go(current===stops.length-1 ? 0 : adjacent(1))
back.onclick = ()=>go(adjacent(-1))
window.addEventListener('keydown',e=>{
  if (document.querySelector('dialog[open]') || e.ctrlKey || e.altKey || e.metaKey || e.target.matches('input,textarea,select,video,audio')) return
  const dir = {ArrowRight:1, ArrowDown:1, PageDown:1, ArrowLeft:-1, ArrowUp:-1, PageUp:-1}[e.key]
  if (dir) { e.preventDefault(); go(adjacent(dir)) }
  if (e.key==='Home' || e.key==='End') {e.preventDefault();go(e.key==='Home'?0:stops.length-1)}
})
const base = '/labs/tea-room/working/assets/'
const styles = new Map()
function sheet(id) {
  if (!styles.has(id)) styles.set(id,new Promise((resolve,reject)=>{
    const link = document.createElement('link')
    link.rel='stylesheet'
    link.href=base+'css/chapters/'+id+'.css'
    link.onload=resolve
    link.onerror=reject
    document.head.insertBefore(link,document.querySelector('link[href="room.css"]'))
  }))
  return styles.get(id)
}
function dispose(c) {
  c.pending = null
  if (!c.scene) return
  c.scene.setActive(false)
  c.scene.dispose()
  c.host.remove()
  c.top.remove()
  c.scene = null
  c.whole = false
  c.section.classList.remove('painted')
}
function fallback(c,error) {
  console.warn('Scene unavailable:',c.id,error.message)
  c.failed = true
  c.pending = null
  try { c.scene?.dispose() } catch { /* The renderer may already have lost its context. */ }
  c.section.classList.add('unavailable')
  c.host?.remove()
  c.top?.remove()
  c.scene = null
}
async function mount(c) {
  const ticket = c.pending = {}
  try {
    const id = c.id
    const [module] = await Promise.all([import('scenes/'+(id==='art'?'art-scene':id)+'.js'),sheet(id)])
    if (c.pending !== ticket) return
    const host = c.host = document.createElement('div')
    const top = c.top = document.createElement('div')
    host.className='chapter-stage'
    host.dataset.chapter=id
    if (id!=='site') host.setAttribute('aria-hidden','true')
    top.className='chapter-top'
    c.section.prepend(host,top)
    const onSeek = q => go(c.first+Math.max(0,Math.min(4,Math.round((q-.265)/.17))))
    c.scene = module.mount(host, {
      section:c.section,top,inset:()=>innerWidth>900?innerWidth*.29:0,marks:id==='games'?{bonk:{top:4,h:2.4}}:{},span:()=>id==='machines'?6.2:11,
      held:reduced,reduced,redraw:draw,onSeek,
      destinations:{
        painting:{title:'Projects',sub:'The basement',href:'#projects'},
        desk:{title:'Courses',sub:'The writing desk',href:'#courses'},
        table:{title:'Right now',sub:'The tea table',href:'#now'}
      },
      pictures:pictures.slice(0,3),straight:true,still:reduced,onChange:draw
    })
    c.pending = null
    c.scene.resize()
    c.enter = 0
    c.scene.setActive(c===stops[current].c)
    draw()
  } catch (error) { if (c.pending===ticket || c.scene) fallback(c,error) }
}
function pauseScenes() {
  const pause = document.hidden || !!document.querySelector('dialog[open]')
  for (const c of sections) c.scene?.setActive(!pause && c===stops[current].c)
  if (document.hidden) $('#audio').pause()
  draw()
}
function activate(index) {
  const prev = stops[current]?.c
  const s = stops[current=index], {c,i} = s
  root.dataset.step=s.slug
  if (prev!==c) {
    if (document.activeElement?.closest('section')) document.activeElement.blur()
    if (prev) {
      prev.section.classList.remove('active')
      prev.section.inert = true
      prev.scene?.setActive(false)
      if (prev.id==='music') $('#audio').pause()
    }
    c.section.inert=false
    c.section.classList.add('active')
    c.scene?.setActive(true)
    c.enter=0
    for (const other of sections) {
      if (index<other.first-2 || index>other.first+other.poses.length+1) dispose(other)
    }
    if (shots[c.id] && !c.scene && !c.pending && !c.failed) mount(c)
    // Warm small dependencies for the next chapter while the reader is here.
    // Renderer creation and model fetches are deferred until it is visible.
    const following = sections[sections.indexOf(c)+1]
    if (following && shots[following.id]) sheet(following.id).catch(()=>{})
    const num = rooms.indexOf(c)
    $('#number').textContent = num>=0 ? number(num+1)+' / '+number(rooms.length) : ''
    $('#room-name').textContent = c.title || ''
    root.dataset.room=c.id
    ;[...directory.children].forEach((a,k)=>a.setAttribute('aria-current',num===k?'location':'false'))
    steps.replaceChildren()
    names[c.id]?.forEach((label,k)=>{
      const b=document.createElement('button')
      b.title=label
      b.setAttribute('aria-label',label)
      b.onclick=()=>go(c.first+k)
      steps.append(b)
    })

  }
  ;[...steps.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
  const nextStop=stops[adjacent(1)]
  $('#next span').textContent = !nextStop?'Back to the garden':nextStop.c!==c ? nextStop.c.title :
    c.id==='learning' ? 'Turn page' : c.id==='agents' ? 'Next scene' : names[c.id][i+1]
  next.setAttribute('aria-label',$('#next span').textContent)
  back.hidden = !index
  if (c.id==='learning') {
    const page = POSTS[i] || MORE
    $('#flat-book').innerHTML='<h2>'+page.title+'</h2><p>'+(page.takeaway||page.line)+'</p><a class="link" href="'+(page.href||'/ledger/'+page.slug+'/')+'">Read in The Ledger</a>'
  }
  if (c.id==='agents') {
    const [title,description,label,slug] = agents[i]
    $('.agent-caption h2').textContent=title
    $('.agent-caption p').textContent=description
    $('.agent-caption a').textContent=label
    $('.agent-caption a').href='/ledger/'+slug+'/'
  }
  if (c.id==='art') {
    if (i<3) {
      $('.art-caption h2').textContent=pictures[i].title
      $('.art-caption p').textContent=[
        'I gave ten image models the same 26 prompts. This one was a test of anime style. Look at the sunlight on the spokes and how it follows the edge of the water.',
        'That’s Jefrie. She’s one of my original characters. I wanted a moving wallpaper, so I started with stills like this and tried to get the camera to move around her.',
        'I asked for a village on the back of a giant turtle. I like the way the trees on its shell echo the ones around it. Zoom in and see if you can find the houses.'
      ][i]
    }
    c.section.classList.toggle('looking-up',i===3)
    if (i<3) $('#enlarge').onclick=()=>enlarge(i)
  }
  if (c.id==='machines') c.machineStart=performance.now()
  if (c.id==='site') {
    $('.site-caption p').textContent=[
      'I wanted a website you could walk around in. The tea house started as a way to give each part of my site a place of its own.',
      'The garden is painted in layers. Here the house is a 3D model, so I can lift off the roof, beams and paper screens and let you see where everything fits.',
      'Pick a label to explore. My lessons are on the writing desk. At the tea table you can catch up on what I’m doing. My projects are downstairs.'
    ][i]
  }
  const url=new URL(location.href)
  url.searchParams.delete('c')
  url.searchParams.delete('q')
  url.hash=index?s.slug:''
  history.replaceState(null,'',url)
}
function draw() {
  if (!frameId) frameId=requestAnimationFrame(render)
}
function render(ms) {
  frameId=0
  if (current<0 || document.hidden || document.querySelector('dialog[open]')) return
  const {c,i,pose}=stops[current], t=reduced?7:ms/1000
  if (c.id==='home') {
    if (garden.whole()) {
      const advance=clamp(delta*1.94)
      garden.draw(advance,t)
      $('.moon').style.opacity=1-clamp(advance*3)
      $('.door').style.clipPath=advance>.46?'none':''
    }
    $('.intro').style.opacity=1-clamp(delta*3)
  }
  if (c.scene) {
    try {
      const scene=c.scene
      if (!c.enter) c.enter=ms
      const adjacentPose=c.poses[i+Math.sign(delta)]
      const coord = n=>c.id==='art' ? (n===3 ? scene.skyQ : scene.qOf(n)) : n/(c.id==='machines'?6.2:11)
      const frac = adjacentPose==null ? 0 : Math.abs(delta)
      let q=coord(pose)+(coord(adjacentPose??pose)-coord(pose))*ease(frac)
      if (!reduced && c.id==='toybox') q=(3.76+2.44*ease(clamp((ms-c.enter)/2200)))/11
      if (!reduced && c.id==='learning' && !i ) q*=ease(clamp((ms-c.enter)/1050))
      if (!reduced && c.id==='machines') q=(.65+2.25*clamp((ms-c.machineStart)/6500))/6.2
      c.whole=scene.frame(q,t,point)
      if (c.id==='toybox') c.section.classList.toggle('flat-toys',!!c.host.querySelector('canvas.tb-gl[hidden]'))
      if (c.whole && !c.section.classList.contains('painted')) {
        c.enter=ms
        c.section.classList.add('painted')
      }
    } catch(error) { fallback(c,error) }
  }
  if (!reduced && (c.id==='home'||c.scene)) draw()
}
$('#again').onclick=()=>{stops[current].c.enter=performance.now();draw()}
$('#art').addEventListener('click',e=>{
  if (e.target!==$('#art') || $('#art').classList.contains('looking-up')) return
  const i=stops[current].c.scene?.pick(e.clientX,e.clientY)
  if (i>=0) enlarge(i)
})
$('#reduce').onchange = e=>{
  reduced=e.target.checked
  try {localStorage.setItem('tea-motion',JSON.stringify(reduced))} catch {}
  root.classList.toggle('still',reduced)
  sections.forEach(dispose)
  const c=stops[current].c
  if (shots[c.id] && !c.failed) mount(c)
  readStop()
}
window.addEventListener('pointermove',e=>{
  if (reduced || e.pointerType!=='mouse') return
  point.x=e.clientX/innerWidth*2-1
  point.y=e.clientY/innerHeight*2-1
  root.style.setProperty('--lean',point.x+'')
},{passive:true})
history.scrollRestoration='manual'
collections()
setupDialogs(pauseScenes)
sections.forEach(c=>c.section.inert=true)
sheet('toybox')
layout()
go(lookup(new URLSearchParams(location.search).get('c')||location.hash.slice(1)),true)
Promise.all(garden.imgs.map(im=>im.decode().catch(()=>{}))).then(()=>{layout();draw()})
window.addEventListener('scroll',moved,{passive:true})
window.addEventListener('resize',()=>{layout();go(current,true)})
document.addEventListener('visibilitychange',pauseScenes)
