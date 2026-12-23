import { createJourney, glideLength, travel } from './journey.js'
import { POSTS, MORE } from 'scenes/learning/posts.js'
import { makeGarden } from 'scenes/toybox-garden.js'
import { collections, musicPart, images, setupDialogs, number, enlarge, pictures, wake, reopen } from './collections.js'
import { sheets } from './sheets.js'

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
// Setting up thirteen rooms takes a slow phone half a second. Let it paint the words first.
// (A tab in the background draws no frames, so there it does not wait for one.)
await new Promise(done=>{
  requestAnimationFrame(()=>setTimeout(done))
  setTimeout(done,document.hidden?0:250)
})

const agents = [
  ['Working with AI agents', 'I write about what it’s like to work with AI agents. An agent can use tools, try an idea and check the result. Once I could ask one to build a game, I wanted to know what a whole team could do.', 'What a session costs', 'what-drives-claude-code-cost'],
  ['Split the job', 'When the jobs are independent I can send them all out at once. Five critics went looking for bugs in my fighting game. One found stray flashes of colour that all 40 automated tests had missed.', 'See what the critics caught', 'storm-bell-fighter'],
  ['Pass it along', 'For a course, the writer hands a script to a fact-checker and then to a narrator. I also had an agent read as a beginner. It caught a line that was technically right but easy to learn wrong.', 'Meet the course crew', 'the-missing-map'],
  ['Give one the plan', 'I put one agent on my laptop in charge of six cloud sessions. The agents in each session shared four CPU cores, so I ran four agents per session. In fifteen minutes I had 24 first drafts.', 'How I split the work', 'the-vocabulary-i-use-to-direct-ai'],
  ['The writers’ room', 'If one AI writer makes something up, will the others repeat it? I planted a false fact in a shared story. All five other writers spotted it within 17 minutes.', 'Read the planted lie', 'the-planted-lie'],
  ['One job, ten takes', 'I gave two models five levels of effort each and asked for a music video. Pick a screen to compare what each one made.', 'Compare the costs', 'sonnet-vs-opus-gauntlet'],
  ['Just watch', 'Sometimes I give one agent no work except to watch the others. That’s how I can compare what a team says it did with the record of its actual tool calls.', 'How I read the records', 'reading-my-own-agents']
]
// These values are camera positions on the original scenes' timelines.
// Only the selected poses take up space on the page.
const shots = {
  music:[0,1,2], film:[1.9], games:[0,2.4,4.55], art:[-1,0,1,2,3], toybox:[3.75], machines:[0], projects:[1], now:[0], about:[1],
  agents:[.1255,.3,.43,.55,.67,.818,.96].map(q=>q*11.5-1),
  learning:[.265,.435,.605,.775,.945].map(q=>q*8),
  site:[.78,3.1,5.36]
}
const names = {
  music:['The listening room','Songs','DJ sets'],
  games:['Making games','Storm Bell Fighter','Jefrie in Megabonk'],
  art:['Making pictures','Jefrie','BloodTailor','Echo','Sky gallery'],
  learning:[...POSTS,MORE].map(page=>page.title),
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
    const slug = c.id==='art' && pose===3 ? 'sky' : c.id+(i ? '-'+(i+1) : '')
    el.dataset.stop = slug
    $('#timeline').append(el)
    stops.push({c,i,pose,slug,el})
  })
}
const directory = $('#directory nav')
directory.innerHTML = rooms.map(({id,section,title},i)=>'<a href="#'+id+'"><small>'+number(i+1)+'</small><span><b>'+title+'</b>'+section.dataset.guide+'</span></a>').join('')
let current = -1, frameId = 0, height = 0, motion = null, queued = null, warmTimer
const point = {x:0,y:0}, cursor = {x:0,y:0}
let scale = 1
window.TEA = {s:()=>scale,list:sections,y:()=>scrollY}
const garden = makeGarden($('.sky'),$('.lawn'),images)
const porch = createJourney(garden, images)
function layout() {
  height = innerHeight
  scale = Math.max(1,Math.min(2.4,innerWidth/1440,innerHeight/900))
  root.style.setProperty('--s',scale)
  for (const s of stops) s.y = s.el.offsetTop
  garden.layout(root.clientWidth, height)
  porch.resize()
  for (const c of sections) c.scene?.resize()
}
function lookup(id) {
  if (id==='ending') id='now'
  if (id==='courses') id='learning-5'
  return Math.max(0,stops.findIndex(s=>s.slug===id))
}
function adjacent(d) { return current+d }
function nested(target,d) {
  for (let el=target;el && el!==document.body;el=el.parentElement) {
    if (el.scrollHeight-el.clientHeight>2 && /auto|scroll/.test(getComputedStyle(el).overflowY) &&
        (d<0 ? el.scrollTop>1 : el.scrollTop+el.clientHeight<el.scrollHeight-1)) return true
  }
  return false
}
// The wheel is a gesture, never a camera coordinate. Swallow a wheel burst
// (and its inertial tail) in full. Neither its size nor its speed enters the clock.
let wheel=0, lastWheel=-Infinity, latched=false, touch=null
const modal=()=>document.querySelector('dialog[open]')
window.addEventListener('wheel',e=>{
  if (modal() || e.ctrlKey || e.metaKey || !e.deltaY || Math.abs(e.deltaX)>Math.abs(e.deltaY) || nested(e.target,e.deltaY)) return
  e.preventDefault()
  const now=performance.now(), amount=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1)
  if (now-lastWheel>165 || amount*wheel<0) {wheel=0;latched=false}
  lastWheel=now
  wheel+=amount
  if (motion || latched) {latched=true;return}
  if (Math.abs(wheel)>=34) {
    latched=true
    go(adjacent(Math.sign(wheel)))
  }
},{passive:false})
window.addEventListener('touchstart',e=>{
  const pt=e.touches[0]
  touch=modal() || e.touches.length!==1 || e.target.closest('input,video,.tb-tag') ? null :
    {x:pt.clientX,y:pt.clientY}
},{passive:true})
window.addEventListener('touchmove',e=>{
  if (!touch || modal() || e.touches.length!==1) return
  const pt=e.touches[0], dy=touch.y-pt.clientY
  if (nested(e.target,dy)) {touch=null;return}
  if (e.cancelable) e.preventDefault()
  if (Math.abs(dy)>48 && Math.abs(dy)>Math.abs(touch.x-pt.clientX)) {
    touch=null
    if (!motion) go(adjacent(Math.sign(dy)))
  }
},{passive:false})
window.addEventListener('touchend',()=>touch=null)
function progress(value) { root.style.setProperty('--progress',100*value/(stops.length-1)+'%') }
function restore() {
  const s=stops[current]
  window.scrollTo({top:s.y,behavior:'instant'})
  progress(current)
}
function finish() {
  const m=motion
  if (!m) return
  motion=null
  for (const {c} of [m.a,m.b]) {
    c.section.classList.remove('moving')
    c.section.removeAttribute('style')
    c.section.style.removeProperty('--copy')
  }
  root.classList.remove('travelling')
  if (current!==m.to) activate(m.to)
  restore()
  if (queued!==null) {
    const k=queued; queued=null
    if (current!==k) go(k)
  }
}
function go(index, instant=false) {
  if (!stops[index]) return
  if (motion) {
    if (!instant) { queued=index===motion.to?null:index;return }
    queued=null;finish()
  }
  if (index===current) {restore();return}
  if (instant || reduced || current<0) {
    activate(index);restore();draw();return
  }
  const from=current, a=stops[from], b=stops[index], adjacent=Math.abs(from-index)===1
  const m=motion={from,to:index,a,b,adjacent,forward:index>from,start:0,elapsed:0,
    duration:adjacent || a.c===b.c ? glideLength(index>from?a:b,index>from?b:a) : 490}
  clearTimeout(warmTimer)
  if (a.c!==b.c) preparePart(b)
  wake(b.c.section)
  if ([a,b].some(s=>s.c.id==='home' || s.c.id==='tv')) porch.wake()
  prime(b.c)
  if (a.c.id==='music') $('#audio').pause()
  draw()
}
function jump(id) {
  if (menu.open) menu.close()
  go(lookup(id))
}
// Scrollbar dragging, assistive tech and native history still have a linear document.
let scrollTimer
window.addEventListener('scroll',()=>{
  if (motion || current<0 || Math.abs(scrollY-stops[current].y)<1) return
  clearTimeout(scrollTimer)
  const y=scrollY
  let closest=0
  stops.forEach((s,i)=>{if (Math.abs(y-s.y)<Math.abs(y-stops[closest].y)) closest=i})
  if (Math.abs(stops[closest].y-y)<1) go(closest,true)
  else scrollTimer=setTimeout(()=>{ if (!motion) go(closest) },105)
},{passive:true})
document.addEventListener('click', e=>{
  const link = e.target.closest('a[href^="#"]')
  if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  jump(link.hash.slice(1))
})
document.querySelectorAll('[data-rooms]').forEach(b=>b.onclick = ()=>menu.showModal())
window.addEventListener('hashchange',()=>jump(location.hash.slice(1)))
function onward() {
  if (current===stops.length-1) {
    if (root.classList.contains('leaving')) return
    if (reduced) {location.assign('/');return}
    // Opt in only for the step back to the homepage garden. Other
    // destinations are ordinary links and do not share a transition.
    const style=document.createElement('style')
    style.textContent='@view-transition {navigation:auto}'
    document.head.append(style)
    root.classList.add('leaving')
    window.addEventListener('pageshow',()=>{
      style.remove()
      root.classList.remove('leaving')
      draw()
    },{once:true})
    setTimeout(()=>location.assign('/'),260)
  } else go(adjacent(1))
}
next.onclick=onward
back.onclick=()=>go(adjacent(-1))
window.addEventListener('keydown',e=>{
  if (document.querySelector('dialog[open]') || e.ctrlKey || e.altKey || e.metaKey || e.target.matches('input,textarea,select,video,audio')) return
  if (e.code==='Space' && !e.target.closest('button,a')) { e.preventDefault();if (!motion) go(adjacent(e.shiftKey?-1:1));return }
  const dir = {ArrowRight:1, ArrowDown:1, PageDown:1, ArrowLeft:-1, ArrowUp:-1, PageUp:-1}[e.key]
  if (dir) { e.preventDefault(); if (!e.repeat && !motion) go(adjacent(dir)) }
  if (e.key==='Home' || e.key==='End') {e.preventDefault();go(e.key==='Home'?0:stops.length-1)}
})
const styles = new Map()
// One import() a room, spelled out so the build can bundle each on its own (scripts/build/tea-room.mjs).
const homeward = ()=>import('./homeward.js')
const modules = {
  film:()=>import('scenes/film.js'),
  games:()=>import('scenes/games.js'),
  art:()=>import('./gallery.js'),
  toybox:()=>import('scenes/toybox.js'),
  machines:()=>import('./moon.js'),
  agents:()=>import('scenes/agents.js'),
  learning:()=>import('scenes/learning.js'),
  site:()=>import('scenes/site.js'),
  projects:()=>import('./workshop.js'),
  now:homeward, about:homeward
}
const moduleFor=id=>modules[id]()
// These draw at the tour's own pose, on layers styled by the tour's own sheets.
const custom=new Set(['machines','projects','now','about'])
function prime(c) {
  if (c && c.id!=='music' && shots[c.id] && !c.pending && !c.scene && !c.failed) mount(c)
}
function sheet(id) {
  if (!sheets[id]) return Promise.resolve()
  if (!styles.has(id)) styles.set(id,new Promise((resolve,reject)=>{
    const link = document.createElement('link')
    link.rel='stylesheet'
    link.href=sheets[id]
    link.onload=resolve
    link.onerror=reject
    document.head.insertBefore(link,document.querySelector('head>[data-room]'))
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
  if (c.id==='toybox') {c.section.classList.remove('unpacked'); opened=false; $('#again').disabled=true; $('#again').textContent='Open the box'}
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
  if (c.id==='toybox') {c.section.classList.remove('unpacked'); opened=false; $('#again').disabled=true; $('#again').textContent='Open the box'}
}
// A new version of the site takes away the files an open tab still points at. If the room in
// front of the visitor (or the one they are walking to) is missing one, the page starts again
// there; one that is still ahead is asked for again when the visitor comes closer.
const ahead=c=>c!==stops[current].c && c!==motion?.b.c
function again() {
  if (motion) address(motion.to)
  return startAgain()
}
function outOfDate(c) {
  styles.delete(c.id)
  c.pending=null
  return ahead(c) || again()
}
// The same for what a scene fetches by itself once it stands (the toys, the arena). It falls
// back to its own still picture only when starting again has been tried.
function inner(c,host,load) {
  return load().catch(error=>{
    if (c.scene && c.host===host) {
      if (ahead(c)) dispose(c)
      else if (!again()) throw error
    }
    return new Promise(()=>{})
  })
}
async function mount(c) {
  const ticket = c.pending = {}
  try {
    const id = c.id
    let module
    try { [module] = await Promise.all([moduleFor(id),sheet(id)]) }
    catch (error) {
      if (c.pending!==ticket || outOfDate(c)) return
      c.pending=ticket
      throw error
    }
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
      section:c.section,top,inset:()=>innerWidth>900?innerWidth*.29:0,marks:id==='games'?{bonk:{top:4,h:2.4}}:id==='film'?{dive:{top:6}}:{},span:()=>11,
      lobbyOnly:true,parallax:true,manual:true,
      held:reduced,reduced,redraw:draw,onSeek,
      destinations:{
        painting:{title:'Projects',sub:'The basement',href:'#projects'},
        desk:{title:'The Ledger',sub:'The writing desk',href:'/ledger/'},
        table:{title:'Right now',sub:'The tea table',href:'#now'}
      },
      pictures:pictures.slice(0,3),still:reduced,onChange:draw,
      load:load=>inner(c,host,load)
    })
    c.pending = null
    c.scene.resize()
    // Compile the basement lights and screens on approach, before the
    // hatch opens. It has a private canvas, unlike the adjacent house.
    if (id==='projects' && c!==stops[current].c) c.scene.frame(0,performance.now()/1000,point)
    c.enter = 0
    c.scene.setActive(!modal() && (c===stops[current].c || motion?.b.c===c))
    draw()
  } catch (error) { if (c.pending===ticket || c.scene) fallback(c,error) }
}
function pauseScenes() {
  const pause = document.hidden || !!document.querySelector('dialog[open]')
  for (const c of sections) c.scene?.setActive(!pause && c===stops[current].c)
  if (document.hidden) $('#audio').pause()
  draw()
}
function preparePart({c,i,pose}) {
  if (c.id==='games') c.section.dataset.part=i
  if (c.id==='music') musicPart(i)
  if (c.id!=='art') return
  const intro=pose<0
  $('#art-kicker').hidden=!intro
  if (intro) {
    $('.art-caption h2').textContent='It started with DALL·E 2.'
    $('.art-caption p:not(.eyebrow)').textContent='I fell in love with making pictures with AI, then got obsessed with ComfyUI. I’d spend hours wiring up the steps for one image. Now AI downloads the models and builds those workflows. I get to invent the characters and direct each scene.'
    $('#enlarge').textContent='Meet Jefrie'
    $('#enlarge').onclick=()=>go(c.first+1)
  } else if (pose<3) {
    const pic=pictures[pose]
    $('.art-caption h2').textContent=pic.character
    $('.art-caption p:not(.eyebrow)').textContent=pic.story
    $('#enlarge').textContent=pic.motion?'Open the wallpaper':'View artwork'
    $('#enlarge').onclick=()=>enlarge(pose)
  }
  c.section.classList.toggle('looking-up',pose===3)
  c.section.classList.toggle('caption-right',pose===1)
}
function address(index) {
  const url=new URL(location.href)
  url.searchParams.delete('c')
  url.searchParams.delete('q')
  url.hash=index?stops[index].slug:''
  history.replaceState(null,'',url)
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
    wake(c.section)
    if (c.id==='tv') porch.wake()
    prime(c)
    // Fetch the next room's styles before mounting it in the background.
    const following = sections[sections.indexOf(c)+1]
    if (following && shots[following.id]) sheet(following.id).catch(()=>{})
    const num = rooms.indexOf(c)
    $('#number').textContent = num>=0 ? number(num+1)+' / '+number(rooms.length) : ''
    $('#room-name').textContent = c.title || 'Teardown Lab'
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
  clearTimeout(warmTimer)
  warmTimer=setTimeout(()=>preload(index),300)
  ;[...steps.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
  const nextStop=stops[adjacent(1)]
  $('#next span').textContent = !nextStop?'Visit the homepage':nextStop.c!==c ? nextStop.c.title || 'Teardown Lab' :
    c.id==='learning' ? 'Turn page' : c.id==='agents' ? 'Next scene' : names[c.id][i+1]
  next.setAttribute('aria-label',$('#next span').textContent)
  back.hidden = !index
  if (c.id==='learning') {
    const page = POSTS[i] || MORE
    $('#flat-book h2').textContent=page.title
    $('#flat-book p').textContent=page.takeaway
    $('#flat-book a').textContent=page.button
    $('#flat-book a').href=page.href
  }
  if (c.id==='agents') {
    const [title,description,label,slug] = agents[i]
    $('.agent-caption h2').textContent=title
    $('.agent-caption p').textContent=description
    $('.agent-caption a').textContent=label
    $('.agent-caption a').href='/ledger/'+slug+'/'
  }
  preparePart(s)
  if (c.id==='site') {
    const [title,story,slug,label,href,extra]=[
      ['Inside this website','I write about the site itself, right down to the bills. Nearly all the code came from AI. What does it actually take to keep the whole thing running?', 'what-my-website-runs-on','What it costs','/ledger/','Read The Ledger'],
      ['How Goobie reads','When you ask Goobie a question, should it search for a few relevant paragraphs or read every post? I tested both. Reading the whole blog got more of the important facts right.','how-rag-goobie-works','Inside RAG Goobie','/ledger/three-ways-to-search-my-blog/','The search experiment'],
      ['Who comes here?','In one month the site served 11,637 pages. Bots accounted for about 9,000. I share the counts so you can see what’s left. Pick a label to explore the house.','who-visits-a-new-website','How I counted','/stats/','Live stats']
    ][i]
    $('.site-caption h2').textContent=title
    $('.site-caption p').textContent=story
    $('#site-post').href='/ledger/'+slug+'/'
    $('#site-post').textContent=label
    $('#site-extra').href=href
    $('#site-extra').textContent=extra
  }
  address(index)
}
function draw() {
  if (!frameId) frameId=requestAnimationFrame(render)
}
// The pose of each chapter is sampled independently of the browser scroll position.
// Incoming and outgoing cameras can therefore share a frame through a doorway.
let openingAt=0, opened=false, closingAt=0, closePose=0
function chest(scene,ms) {
  const play=scene.play?.()
  if (play?.state==='open' && !opened) {
    opened=true
    closingAt=0
    openingAt=ms
    $('#again').textContent='Pack them away'
    $('#toy-hint').textContent='Pick one up to see how I made it. You can throw it, too.'
  }
  const ready=!!(play?.loaded && play.ready && play.state!=='returning')
  if ($('#again').disabled===ready) $('#again').disabled=!ready
  if (!opened && play?.state==='returning') {
    if ($('#toy-hint').textContent!=='Back into the box…') $('#toy-hint').textContent='Back into the box…'
    return 3.75+closePose*(1-ease(clamp((ms-closingAt)/850)))
  }
  if (!opened && $('#toy-hint').textContent!==(ready?'Click the chest to let them out.':'Getting the models ready…'))
    $('#toy-hint').textContent=ready?'Click the chest to let them out.':'Getting the models ready…'
  return opened ? 3.75+2.45*(reduced?1:ease(clamp((ms-openingAt)/1900))) : 3.75
}
function picture(s,pose,ms,raw=false) {
  const {c}=s, t=reduced?7:ms/1000
  if (c.id==='home') {porch.frame(pose,t,point);return}
  if (c.id==='tv') {porch.frame(pose||1,t,point);return}
  if (!c.scene) return
  try {
    const scene=c.scene
    if (c.id==='toybox') {
      if (!raw) pose=chest(scene,ms)
      c.section.classList.toggle('unpacked',opened)
      c.section.classList.toggle('flat-toys',!!c.host.querySelector('canvas.tb-gl[hidden]'))
    }
    let q=pose<0 ? pose : pose/11
    if (c.id==='art') {
      q=raw ? pose : pose===3 ? scene.skyQ : scene.qOf(pose)
    }
    if (custom.has(c.id)) q=pose
    c.whole=scene.frame(q,t,point)
    if (c.whole) c.section.classList.add('painted')
  } catch(e) {fallback(c,e)}
}
// Both live on the root, so writing one restyles the whole document: only when a
// thousandth has changed, never for every frame of a cursor that is standing still.
let leaning=''
function lean() {
  const x=Math.round(point.x*1000)/1000, y=Math.round(point.y*1000)/1000
  if (leaning===(leaning=x+' '+y)) return
  root.style.setProperty('--lean',x)
  root.style.setProperty('--pitch',y)
}
let lastFrame=0
function render(ms) {
  frameId=0
  if (current<0 || document.hidden || modal()) {lastFrame=0;return}
  const dt=lastFrame?Math.min(135,ms-lastFrame):0
  lastFrame=ms
  const damp=1-Math.exp(-dt/120)
  for (const k of ['x','y']) point[k]=reduced?0:point[k]+(cursor[k]-point[k])*damp
  lean()
  const m=motion, here=stops[current]
  if (!m) {
    picture(here,here.pose,ms)
  } else if (!m.start && (m.b.c.pending || (m.a.c.id==='home' && !garden.whole())) && (ms-(m.wait??=ms))<1800) {
    picture(here,here.pose,ms)
  } else {
    if (!m.start) {
      m.start=ms
      root.classList.add('travelling')
      for (const {c} of [m.a,m.b]) {
        c.section.classList.add('moving')
        c.scene?.setActive(true)
      }
    } else m.elapsed+=dt
    const t=clamp(m.elapsed/m.duration)
    if (m.a.c===m.b.c && t>=.5 && current!==m.to) activate(m.to)
    progress(m.from+(m.to-m.from)*ease(t))
    travel(m,t,ms,picture)
    if (t>=1) finish()
  }
  const active=stops[current].c
  if (motion || (!reduced && (active.id==='home'||active.id==='tv'||active.scene)) ||
      (active.id==='toybox' && !active.scene?.play?.()?.loaded && !active.failed)) draw()
}
$('#again').onclick=()=>{
  const play=stops[current].c.scene?.play?.()
  if (!play) return
  if (!opened) play.open()
  else {
    opened=false
    closingAt=performance.now()
    closePose=2.45*ease(clamp((closingAt-openingAt)/1900))
    play.close()
    $('#again').textContent='Open the box'
  }
  draw()
}
$('#art').addEventListener('click',e=>{
  if (motion || e.target!==$('#art') || $('#art').classList.contains('looking-up')) return
  const i=stops[current].c.scene?.pick(e.clientX,e.clientY)
  if (i>=0) enlarge(i)
})
$('#reduce').onchange=e=>{
  reduced=e.target.checked
  try {localStorage.setItem('tea-motion',JSON.stringify(reduced))} catch {}
  root.classList.toggle('still',reduced)
  queued=null;finish()
  sections.forEach(dispose)
  prime(stops[current].c)
  draw()
}
window.addEventListener('pointermove',e=>{
  if (reduced || e.pointerType!=='mouse') return
  cursor.x=e.clientX/innerWidth*2-1
  cursor.y=e.clientY/innerHeight*2-1
  if (!frameId) {point.x=cursor.x;point.y=cursor.y;draw()}
},{passive:true})
const coin=$('#coin')
let turns=0
coin.onclick=()=>{
  turns+=900
  coin.firstElementChild.style.transform='rotateY('+turns+'deg)'
  if (!reduced) coin.animate([{translate:'0 0'},{translate:'0 -14px',offset:.32},{translate:'0 0'}],{duration:780,easing:'ease-in-out'})
}
// Get the next rooms ready while the visitor looks round this one: pictures, code and a
// mounted scene for the next, code for the one after. Nothing further ahead is fetched.
// The toy box alone is 6 MB of models, and it mounts as soon as the lanterns are reached.
const leanNetwork=navigator.connection?.saveData
const unhurried=()=>new Promise(done=>'requestIdleCallback' in window ? requestIdleCallback(done,{timeout:1900}) : setTimeout(done,600))
async function preload(index) {
  const here=()=>!motion && current===index && !document.hidden && !leanNetwork
  await painted
  await unhurried()
  if (!here()) return
  const c=stops[index].c, n=sections.indexOf(c)
  const following=sections[n+1]
  if (!following) return
  if (following.id==='tv') porch.wake()
  wake(following.section)
  // The lunar simulator stays asleep until the camera moves towards it.
  prime(following)
  // The listening room has no scene. Look past it, so the cinema is ready at its door.
  const later=sections.slice(n+2).find(r=>r.id!=='music')
  if (n>0 && later && shots[later.id]) {
    moduleFor(later.id).catch(()=>{})
    sheet(later.id).catch(()=>{})
  }
}
// A room picked from the directory starts loading when it is pointed at or reached by key.
for (const type of ['pointerover','focusin']) directory.addEventListener(type,e=>{
  const id=e.target.closest('a')?.hash.slice(1)
  if (leanNetwork || !modules[id]) return
  moduleFor(id).catch(()=>{})
  sheet(id).catch(()=>{})
})
history.scrollRestoration='manual'
collections()
setupDialogs(pauseScenes)
sections.forEach(c=>c.section.inert=true)
// The garden's flats are placed by the toy box's sheet, which waits for its own room otherwise.
sheet('toybox')
const painted=Promise.all(garden.imgs.map(im=>im.decode().catch(()=>{})))
layout()
go(lookup(new URLSearchParams(location.search).get('c')||location.hash.slice(1)),true)
reopen()
painted.then(()=>{layout();draw()})
window.addEventListener('resize',()=>{layout();if(!motion) restore();draw()})
document.addEventListener('visibilitychange',pauseScenes)
