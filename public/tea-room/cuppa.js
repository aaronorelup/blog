// Somebody left a cup of tea on the floor of the listening room.
const button=document.querySelector('#cuppa'), root=document.documentElement, note=document.querySelector('#no-tea')
const still=()=>root.classList.contains('still')
let been=0
try {been=+localStorage.getItem('tea-cup')||0} catch {}
if (been) {
  // Digby walks people home. He should not have.
  button.classList.add('been')
  button.setAttribute('aria-label','Digby is on the saucer. He says you left your umbrella down there.')
  button.title='Eleven minutes left.'
  note.textContent='There was something in the tea.'
}
let near=false, timer
function peek() {
  clearTimeout(timer)
  const up=!button.classList.contains('up')
  button.classList.toggle('up',up && !near)
  timer=setTimeout(peek,up?3600:5200+Math.random()*3500)
}
timer=setTimeout(peek,2600)
// It is watching you, and it is shy.
button.addEventListener('pointerenter',e=>{
  if (e.pointerType!=='mouse') return
  near=true
  button.classList.remove('up')
  setTimeout(()=>{if (near) button.classList.add('up','caught')},900)
})
button.addEventListener('pointerleave',()=>{near=false;button.classList.remove('caught')})
button.addEventListener('focus',()=>button.classList.add('up'))
addEventListener('pointermove',e=>{
  const r=button.getBoundingClientRect()
  if (r.width) button.style.setProperty('--glance',e.clientX>r.left+r.width/2?1:-1)
},{passive:true})

let falling=false
button.addEventListener('click',()=>{
  if (falling) return
  falling=true
  const go=()=>location.assign('/tea-room/cup/')
  if (still()) {go();return}
  const r=button.getBoundingClientRect(), splash=document.createElement('div')
  splash.id='splash'
  splash.style.setProperty('--x',r.left+r.width*.47+'px')
  splash.style.setProperty('--y',r.top+r.height*.3+'px')
  splash.append(document.createElement('i'),document.createElement('i'),document.createElement('i'))
  document.body.append(splash)
  button.classList.add('gulp')
  setTimeout(go,1050)
})
addEventListener('pageshow',()=>{falling=false;document.querySelector('#splash')?.remove();button.classList.remove('gulp')})
