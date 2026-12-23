// The bottom of the cup. You fall in, you wake an orchestra, somebody stirs.
import * as T from 'three'
import {createTea} from './tea.js'
import {createBand,PLAYERS} from './band.js'
import {CAST,DEPTHS,WORDS} from './words.js'

const $=s=>document.querySelector(s)
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const ease=t=>t*t*(3-2*t)
const mix=(a,b,k)=>a+(b-a)*k
const ramp=(x,a,b)=>ease(clamp((x-a)/(b-a)))
const small=Math.min(innerWidth,innerHeight)<620
let still=matchMedia('(prefers-reduced-motion: reduce)').matches
try {still=JSON.parse(localStorage.getItem('tea-motion')) ?? still} catch {}
const cup=$('#cup'), canvas=$('#tea')

let renderer
try {
  renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,depth:false,powerPreference:'high-performance'})
  if (!renderer.capabilities.isWebGL2 || !renderer.extensions.has('EXT_color_buffer_float') && !renderer.extensions.has('EXT_color_buffer_half_float')) throw Error('no float targets')
} catch {
  // Without a graphics card there is still a nice view and a way out.
  cup.classList.add('flat')
  canvas.style.display='none'
  cup.style.background='url(art/plate.webp) center/cover'
  $('#title p:not(.eyebrow)').textContent=WORDS.flat
  $('#dive').remove();$('#title .small').remove()
  throw Error('The tea needs WebGL 2')
}
renderer.autoClear=false
renderer.outputColorSpace=T.LinearSRGBColorSpace
const tea=createTea(renderer,{small,reduced:still})
const scene=new T.Scene(), camera=new T.PerspectiveCamera(36,1,.5,90)
const time={now:0}

// Sprites ------------------------------------------------------------------
const loader=new T.ImageLoader()
const shrink=small?.7:1
function picture(name,onload) {
  const map=new T.Texture()
  map.colorSpace=T.NoColorSpace
  map.premultiplyAlpha=true
  map.anisotropy=4
  loader.load('art/'+name+'.webp',img=>{
    if (shrink<1 && Math.max(img.width,img.height)>900) {
      const c=document.createElement('canvas')
      c.width=Math.round(img.width*shrink);c.height=Math.round(img.height*shrink)
      const g=c.getContext('2d')
      g.imageSmoothingQuality='high'
      g.drawImage(img,0,0,c.width,c.height)
      map.image=c
    } else map.image=img
    map.needsUpdate=true
    map.userData.ready=true
    map.userData.aspect=img.width/img.height
    onload?.(map)
  })
  return map
}
const blank=new T.DataTexture(new Uint8Array(4),1,1);blank.needsUpdate=true
const vertexShader=`
  uniform float time,sway,swim,phase;varying vec2 v;varying vec2 w;
  void main(){
    v=uv;vec3 p=position;
    float up=uv.y*uv.y;
    p.x+=sway*up*(sin(time*.71+phase+uv.y*2.1)+.45*sin(time*1.37+phase*1.7+uv.y*4.));
    float tail=smoothstep(.25,1.,uv.x);
    p.y+=swim*tail*sin(time*1.15-uv.x*3.4+phase);
    vec4 world=modelMatrix*vec4(p,1.);w=world.xy;
    gl_Position=projectionMatrix*viewMatrix*world;
  }`
const fragmentShader=`
  uniform sampler2D map,rest;uniform vec2 grid;uniform float cell,awake,fog,lit,time,alpha,top,ripple;uniform vec3 haze;varying vec2 v;varying vec2 w;
  void main(){
    vec2 u=v;float edge=grid.x>1.5?.004:0.;
    u.x+=ripple*(1.-v.y)*sin(time*2.1+v.y*11.)*.018;
    vec2 i=vec2(mod(cell,grid.x),grid.y-1.-floor(cell/grid.x));
    vec4 c=texture2D(map,(clamp(u,edge,1.-edge)+i)/grid);
    if(awake<.999) c=mix(texture2D(rest,u),c,awake);
    float l=.90+.22*sin(w.x*1.9+time*.8+sin(w.y*1.7-time*.6)*1.6)*sin(w.y*1.3+time*.5);
    c.rgb*=l*lit;
    c.rgb=mix(c.rgb,haze*c.a,fog);
    c*=alpha;
    if(top>0.) c*=1.-top*smoothstep(.55,.80,v.y);
    gl_FragColor=c;
  }`
function sprite(name,w,h,o={}) {
  const material=new T.ShaderMaterial({
    uniforms:Object.fromEntries(Object.entries({
      map:typeof name==='string'?picture(name):name,rest:o.rest||blank,grid:new T.Vector2(...(o.grid||[1,1])),cell:0,awake:o.rest?0:1,
      fog:o.fog||0,lit:o.lit||1,time:0,alpha:o.alpha??1,top:0,ripple:o.ripple||0,haze:new T.Color(.80,.43,.17),
      sway:o.sway||0,swim:o.swim||0,phase:o.phase||0
    }).map(([k,value])=>[k,{value}])),
    vertexShader,fragmentShader,transparent:true,depthTest:false,depthWrite:false,premultipliedAlpha:true,side:T.DoubleSide
  })
  material.uniforms.time=clock
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h,o.swim?24:1,o.sway?16:1),material)
  mesh.frustumCulled=false
  mesh.renderOrder=o.order||0
  mesh.u=material.uniforms
  scene.add(mesh)
  return mesh
}
const clock={value:0}
const cam={y:58,x:0,z:16,lift:0,roll:0,shake:0}

// The water on the way down is only colour: honey, then rust, then the dark.
const depthColour=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{y:{value:0},half:{value:5},time:clock},depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`varying vec2 v;uniform float y,half,time;
  vec3 pal(float t){return t<.18?mix(vec3(.93,.56,.19),vec3(.88,.49,.16),t/.18):t<.6?mix(vec3(.88,.49,.16),vec3(.72,.32,.10),(t-.18)/.42):mix(vec3(.72,.32,.10),vec3(.56,.25,.11),(t-.6)/.4);}
  void main(){float d=clamp(1.-(y+v.y*half)/62.,0.,1.);vec3 c=pal(d);
    c+=.05*sin(v.x*3.+time*.3+sin(v.y*2.+time*.2))*(1.-d);
    gl_FragColor=vec4(c,1.);}`.replaceAll('half','hgt')}))
depthColour.material.uniforms.hgt=depthColour.material.uniforms.half
depthColour.frustumCulled=false
depthColour.renderOrder=-100
scene.add(depthColour)

const plate=sprite('plate',33,18.6,{order:-90,fog:.34,lit:.93})
plate.position.set(0,0,-10)
const leaves=[
  // name, x (share of half width), z, height, sway, mirrored, darkness
  ['leaf-b',1.02,-6.5,10.5,.34,0,.30],['leaf-a',-.98,-6,10.5,.36,1,.28],['leaf-a',.60,-8.4,5.6,.2,1,.45],['leaf-b',-.62,-8.2,5.2,.2,1,.46],
  ['leaf-a',-1.06,-2.4,10.8,.42,0,.05],['leaf-b',1.12,-2.2,9.6,.4,0,.05]
].map(([name,x,z,h,sway,flip,fog],i)=>{
  const w=h*(name==='leaf-a'?560/1200:901/1200), m=sprite(name,w,h,{sway,fog,phase:i*1.9,order:-80+i+(z>-3?70:0)})
  m.at={x,z,h,flip}
  return m
})
const shade=['leaf-b','leaf-a'].map((name,i)=>{
  const h=9.5,m=sprite(name,h*(i?560/1200:901/1200),h,{sway:.55,lit:.16,fog:.08,phase:4+i*2,order:60+i})
  m.at={x:i?-1.26:1.36,z:5,h,flip:i}
  return m
})

const wide={
  digby:[-5.9,-1.95,0,4.9],crab:[-3.1,-2.75,1.2,3.5],octopus:[5.75,-1.65,-.2,5.4],cubes:[.15,-2.2,.2,4.5],
  earl:[-3.35,1.55,-1,4],lemon:[.15,1.15,-.6,4.2],gaston:[3.05,.25,.3,3.5]
}
const tall={
  lemon:[-.1,4.3,-.6,3.9],earl:[-1.95,2.05,-1,3.7],gaston:[1.65,2.0,.3,3.1],octopus:[1.35,-.95,-.2,4.3],
  digby:[-1.75,-1.25,0,4],cubes:[-1.15,-4.05,.4,3.3],crab:[1.75,-3.95,1,2.7]
}
const floats=new Set(['earl','lemon','gaston'])
const players=PLAYERS.map((id,i)=>{
  const mesh=sprite(id,1,1,{rest:picture(id+'-asleep'),grid:[4,4],order:10+['earl','lemon','gaston','octopus','digby','cubes','crab'].indexOf(id),ripple:id==='earl'?1:0,phase:i*1.3})
  const button=document.createElement('button')
  button.setAttribute('aria-label',WORDS.wake+' '+CAST[id].name)
  $('#players').append(button)
  const p={id,i,mesh,button,home:new T.Vector3(),size:1,awake:0,want:0,hop:0,spin:0,line:0}
  button.onclick=()=>poke(p)
  return p
})
const betty=sprite('betty-swim',13,7.32,{grid:[3,6],order:-20,alpha:0,fog:.16,lit:1.12})
const bettyNear=sprite('betty',22,22*1190/2338,{order:80,alpha:0,swim:.55,lit:1.22})
const spoon=sprite('spoon',4.35,16.5,{order:5,alpha:0})
const house=sprite('house',6.6,4.75,{order:4,alpha:0,lit:1.08})
const peep=sprite('scope',.17,.496,{order:5,alpha:0})
const drift=DEPTHS.map((d,i)=>{
  const m=sprite(d.art,d.size,d.size*d.ratio,{order:20,swim:d.swim||0,phase:i})
  m.position.set(d.x*(innerWidth/innerHeight<1?.32:1),58-d.cm*8.2,d.z||0)
  m.at=d
  return m
})

// Bubbles and dropped sugar ---------------------------------------------------
const COUNT=small?110:190
const spots=new Float32Array(COUNT*3), sizes=new Float32Array(COUNT), bubbles=[]
for (let i=0;i<COUNT;i++) bubbles.push({x:(Math.random()-.5)*22,y:(Math.random()-.5)*18,z:Math.random()*9-6,r:.03+Math.random()**3*.16,v:.5+Math.random(),s:Math.random()*9})
const foam=new T.BufferGeometry()
foam.setAttribute('position',new T.BufferAttribute(spots,3).setUsage(T.DynamicDrawUsage))
foam.setAttribute('size',new T.BufferAttribute(sizes,1).setUsage(T.DynamicDrawUsage))
const froth=new T.Points(foam,new T.ShaderMaterial({
  uniforms:{scale:{value:1}},transparent:true,depthTest:false,depthWrite:false,premultipliedAlpha:true,
  vertexShader:'attribute float size;uniform float scale;varying float s;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=size*scale/-p.z;s=size;}',
  fragmentShader:`varying float s;void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.;if(d>1.)discard;
    float ring=smoothstep(.62,.93,d)*smoothstep(1.,.93,d),shine=smoothstep(.24,.05,length(p-vec2(-.16,-.17)));
    float a=ring*.62+shine*.8+.07;gl_FragColor=vec4(vec3(1.,.93,.78)*a,a*.8);}`}))
froth.frustumCulled=false
froth.renderOrder=50
scene.add(froth)
let nextBubble=0
function puff(x,y,z,n=5,power=1) {
  for (let i=0;i<n;i++) {
    const b=bubbles[nextBubble=(nextBubble+1)%COUNT]
    Object.assign(b,{x:x+(Math.random()-.5)*.5,y:y+(Math.random()-.5)*.4,z:z+.3,r:.05+Math.random()*.15*power,v:1.1+Math.random()*1.7*power})
  }
}
const lumps=Array.from({length:7},()=>{
  const m=sprite('iceberg',.5,.52,{order:40,alpha:0})
  m.life=0
  return m
})
let lump=0

// Layout ---------------------------------------------------------------------
let W=1,H=1,ratio=1,tallView=false,zoom=16
const TAN=Math.tan(Math.PI/10)
function layout() {
  W=innerWidth;H=innerHeight
  const a=W/H
  tallView=a<1
  zoom=tallView ? Math.max(21.6,3.3/(TAN*a)) : Math.max(16,8.5/(TAN*a))
  ratio=Math.min(devicePixelRatio||1,small?1.6:1.5)*quality
  renderer.setPixelRatio(ratio)
  renderer.setSize(W,H,false)
  cam.z=zoom
  camera.aspect=a
  camera.updateProjectionMatrix()
  tea.resize(W,H,ratio)
  froth.material.uniforms.scale.value=H*ratio/(2*TAN)*1
  const far=(zoom+10)*2*TAN, ph=Math.max(far*1.12,far*a/1.777*1.12)
  plate.scale.setScalar(ph/18.6)
  // The tin stays under the choir on every screen.
  plate.position.y=-(zoom+10)/zoom*(tallView?5.0:4.0)+ph*.352
  for (const m of [...leaves,...shade]) {
    const {x,z,flip,h}=m.at, half=(zoom-z)*TAN
    m.position.set(x*half*a*(tallView&&Math.abs(x)>.9?1.42:1),-half+h/2*(tallView?1.15:1)-(z>0?2.4:.5),z)
    m.scale.set((flip?-1:1)*(tallView?1.15:1),tallView?1.15:1,1)
  }
  for (const p of players) {
    const [x,y,z,s]=(tallView?tall:wide)[p.id]
    p.home.set(tallView?x:x*clamp(a/1.72,.9,1.18),y,z)
    p.size=s
    p.mesh.scale.set(s,s,1)
  }
  house.position.set(0,tallView?-1.7:-1.35,-.4)
  house.scale.setScalar(tallView?.92:1)
}
let quality=1

// Words -----------------------------------------------------------------------
const caption=$('#caption')
let hush=0
function say(text,{name='',part='',hold=0}={}) {
  caption.replaceChildren()
  if (name) {
    const b=document.createElement('b'), s=document.createElement('small')
    b.textContent=name
    if (part) {s.textContent=part;b.append(s)}
    caption.append(b)
  }
  caption.append(text)
  caption.classList.add('on')
  hush=performance.now()+(hold||2200+text.length*52)
}
const quiet=()=>{caption.classList.remove('on');hush=0}

// Story -----------------------------------------------------------------------
let band=null, state='title', stateAt=0, started=0
const cues=[]
const cue=(s,fn)=>cues.push({at:time.now+s,fn})
function enter(s) {state=s;stateAt=time.now;cues.length=0;cup.dataset.state=s}
const since=()=>time.now-stateAt
let strong=0, rush=0, hurry=1, whirl=0, theta=0

$('#dive').onclick=e=>{
  e.stopPropagation()
  if (state!=='title') return
  try {band=createBand(new (window.AudioContext||window.webkitAudioContext)())} catch {}
  band?.ctx.resume?.()
  band?.start()
  if (muted) band?.volume(0)
  $('#title').classList.add('gone')
  $('#title').inert=true
  if (still) {cam.y=0;tea.look.cream.value=1;arrive();return}
  $('#depth').hidden=false
  enter('dive')
  tea.clear()
  for (let i=0;i<9;i++) {tea.push(.5+(i-4)*.05,.9,(i-4)*.12,-1.5,0,.0016);band?.bubble(.35,200+i*70,band.ctx.currentTime+i*.05)}
  band?.whoosh(2,.55)
  puff(0,cam.y,2,40,1.6)
  cue(6.5,()=>band?.play.betty(43,36,band.ctx.currentTime+.05,3.6,.35))
  history.replaceState(null,'',location.pathname)
}
function arrive() {
  enter('asleep')
  $('#depth').hidden=true
  puff(0,-3.5,1,26,1.2)
  tea.push(.5,.10,0,.6,.22,.006)
  cue(.5,()=>say(WORDS.asleep,{hold:9000}))
  cue(14,()=>{if (!awakeCount()) say(WORDS.nudge,{hold:9000})})
}
const awakeCount=()=>players.filter(p=>p.want).length
function poke(p) {
  if (dragged || !['asleep','playing','encore','betty'].includes(state)) return
  const c=CAST[p.id]
  p.hop=1
  puff(p.mesh.position.x,p.mesh.position.y+p.size*.2,p.mesh.position.z,8)
  if (!p.want) {
    p.want=1
    p.button.setAttribute('aria-label',c.name)
    if (state==='asleep') {enter('playing')}
    band?.wake(p.id)
    say(c.lines[0],{name:c.name,part:c.part})
    p.line=1
    const n=awakeCount()
    if (n===2) cue(9,()=>{if (!poured) say(WORDS.milk)})
    if (n===7) {cue(7,()=>say(WORDS.full));cue(17,visit)}
  } else {
    band?.riff(p.id)
    if (p.id==='gaston') band?.lift()
    if (p.id==='earl' && p.line===4) {strong=1;say(WORDS.strong,{name:c.name,part:c.part})}
    else say(c.lines[p.line%c.lines.length],{name:c.name,part:c.part})
    p.line++
  }
}
function visit() {
  enter('betty')
  band?.betty(true)
  say(WORDS.calm)
  cue(5.2,()=>say(WORDS.betty[0],{name:'Betty',part:'Everything else'}))
  cue(13.5,()=>say(WORDS.betty[1]))
  cue(still?16:23.5,omen)
}
function omen() {
  enter('omen')
  for (const s of [.1,.55,1]) cue(s,()=>{band?.ting(.55);cam.shake=.5})
  cue(1.5,()=>say(WORDS.oh,{hold:2300}))
  cue(3.6,()=>say(WORDS.stirring,{hold:3600}))
  cue(4.2,()=>{band?.stir();band?.whoosh(4,.5);enter('stir')
    cue(6,()=>say(WORDS.hold,{hold:3400}))
    cue(12,()=>say(WORDS.digby,{name:'Digby',part:'Tuba',hold:3600}))
    cue(still?12:19,settle)})
}
function settle() {
  enter('settle')
  band?.ting(.7);band?.whoosh(3,.6);band?.settle()
  strong=rush=0
  for (const p of players) p.want=0
  cue(1.2,()=>{tea.clear();for (let i=0;i<14;i++) tea.push(Math.random(),Math.random(),(Math.random()-.5)*.5,-.1,.5,.02)})
  cue(5,()=>say(WORDS.settles,{hold:4200}))
  cue(9.6,()=>{say(WORDS.house,{hold:1e9});cup.classList.add('ended');$('#ending').hidden=false})
  cue(16.5,()=>say(WORDS.porch,{hold:1e9}))
  try {localStorage.setItem('tea-cup',String(1+(+localStorage.getItem('tea-cup')||0)))} catch {}
}
$('#again').onclick=()=>{
  $('#ending').hidden=true
  cup.classList.remove('ended')
  enter('encore')
  for (const p of players) {p.want=1;p.hop=1}
  band?.encore()
  say(WORDS.encore)
  cue(60,()=>{say(WORDS.done,{hold:1e9});cup.classList.add('ended');$('#ending').hidden=false})
}
$('#inside').onclick=()=>{
  $('#ending').hidden=true
  quiet()
  enter('leaving')
  band?.whoosh(2,.3)
  cue(still?.2:2.1,()=>location.assign('/tea-room/'))
}
let muted=false
$('#sound').onclick=e=>{
  muted=!muted
  band?.volume(muted?0:1)
  e.currentTarget.textContent=muted?'Sound off':'Sound on'
  e.currentTarget.setAttribute('aria-pressed',String(!muted))
}

// Hands -----------------------------------------------------------------------
let hand=null, dragged=false, poured=0, curdled=false
const hover={x:0,y:0,t:0}
cup.addEventListener('pointerdown',e=>{
  if (e.target.closest('nav,#title,#ending')) return
  hand={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now()}
  dragged=false
  if (state==='dive') hurry=2.6
})
addEventListener('pointermove',e=>{
  const now=performance.now()
  look.x=e.clientX/W*2-1;look.y=1-e.clientY/H*2
  if (state==='title' || state==='leaving') return
  if (hand && e.pointerId===hand.id) {
    if (Math.hypot(e.clientX-hand.sx,e.clientY-hand.sy)>9) dragged=true
    if (!dragged) return
    const dt=Math.max(8,now-hand.t), dx=(e.clientX-hand.x)/H, dy=(hand.y-e.clientY)/H, speed=Math.hypot(dx,dy)/dt*1000
    const n=Math.min(10,1+Math.floor(Math.hypot(dx,dy)/.018))
    for (let i=1;i<=n;i++) tea.push(mix(hand.x,e.clientX,i/n)/W,1-mix(hand.y,e.clientY,i/n)/H,clamp(dx/dt*560,-2.2,2.2)/n*1.4,clamp(dy/dt*560,-2.2,2.2)/n*1.4,.70,.0013)
    band?.pour(speed)
    poured+=speed*dt/1000
    Object.assign(hand,{x:e.clientX,y:e.clientY,t:now})
    const lemon=players[5]
    if (poured>1.4 && lemon.want && !curdled) {curdled=true;lemon.hop=1;say(WORDS.cheese,{name:CAST.lemon.name,part:CAST.lemon.part})}
  } else if (e.pointerType==='mouse' && now-hover.t<120) {
    tea.push(e.clientX/W,1-e.clientY/H,clamp((e.clientX-hover.x)/H*2.4,-.5,.5),clamp((hover.y-e.clientY)/H*2.4,-.5,.5),0,.0018)
  }
  Object.assign(hover,{x:e.clientX,y:e.clientY,t:now})
})
function lift(e) {
  if (!hand || e.pointerId!==hand.id) return
  const quick=!dragged && performance.now()-hand.t<450
  hand=null
  hurry=1
  band?.pour(0)
  if (quick && e.type==='pointerup' && !e.target.closest('button,a') && ['asleep','playing','encore','betty','stir'].includes(state)) sugar(e.clientX,e.clientY)
  setTimeout(()=>dragged=false,0)
}
addEventListener('pointerup',lift)
addEventListener('pointercancel',lift)
let given=0
function sugar(x,y) {
  const m=lumps[lump=(lump+1)%lumps.length], half=(zoom-1.5)*TAN
  m.position.set((x/W*2-1)*half*W/H+cam.x,(1-y/H*2)*half+cam.y,1.5)
  m.life=1;m.spin=(Math.random()-.5)*5;m.fall=0
  tea.push(x/W,1-y/H,0,-.7,0,.002)
  band?.plunk(x/W)
  if (++given===5) say(WORDS.sugar)
  if (given>=12 && !rush && state!=='asleep' && awakeCount()>1) {
    given=0;rush=1;band?.rush(true);say(WORDS.rush)
    for (const p of players) if (p.want) p.hop=1
    setTimeout(()=>{
      rush=0
      if (!['playing','betty','encore'].includes(state)) return
      band?.rush(false);say(WORDS.calmer)
    },17000)
  }
}
addEventListener('keydown',e=>{
  if (e.key==='Escape') location.assign('/tea-room/#music')
  if ((e.key===' '||e.key==='Enter') && state==='dive') {hurry=2.6;e.preventDefault()}
})
addEventListener('keyup',()=>{if (!hand) hurry=1})
const look={x:0,y:0,sx:0,sy:0}

// Every frame -------------------------------------------------------------------
const spot=new T.Vector3()
let last=0, slow=0, beatWas=0, dived=0, shown=-1, dome=0
function frame(ms) {
  requestAnimationFrame(frame)
  if (document.hidden) {last=ms;return}
  const raw=(ms-last)/1000, dt=clamp(raw,0,.05)
  last=ms
  // Slower machines get fewer pixels before they get fewer frames.
  slow=raw>.034&&raw<.4 ? slow+1 : Math.max(0,slow-.5)
  if (slow>24 && quality>.5) {quality*=.8;slow=0;layout()}
  advance(dt,ms)
}
function advance(dt,ms=performance.now(),draw=true) {
  time.now+=dt
  const t=time.now
  clock.value=t
  for (let i=cues.length-1;i>=0;i--) if (t>=cues[i].at) {const c=cues.splice(i,1)[0];c.fn();if (!cues.length) break}
  if (hush && ms>hush) quiet()
  look.sx+=(look.x-look.sx)*(1-Math.exp(-dt*3));look.sy+=(look.y-look.sy)*(1-Math.exp(-dt*3))
  const L=tea.look, motion=still?.25:1
  const k=1-Math.exp(-dt*1.4)
  let gloom=0,cream=0,black=0,swirl=0,glow=0,tz=zoom,tx=look.sx*.7*motion,ty=look.sy*.35*motion

  if (state==='title') cam.y=58+Math.sin(t*.5)*.4
  if (state==='dive') {
    dived=Math.min(1,dived+dt*hurry/15.5)
    const p=1-(1-dived)**1.35
    cam.y=58*(1-p)
    const cm=7*p
    $('#depth b').textContent=cm.toFixed(1)
    const n=DEPTHS.findIndex((d,i)=>cm>=d.cm-.42 && cm<(DEPTHS[i+1]?.cm??9)-.42)
    if (n!==shown && n>=0) {shown=n;say(DEPTHS[n].text,{name:DEPTHS[n].name,hold:5200});band?.bubble(.3,240)}
    if (Math.random()<dt*9) band?.bubble(.10+Math.random()*.1)
    tea.push(Math.random(),-.02,0,.5,0,.004)
    if (dived>=1) arrive()
  }
  for (const m of drift) {
    m.visible=cam.y>5
    const d=m.at
    m.rotation.z=Math.sin(t*.6+d.cm)*.12
    m.position.x+=(d.go||0)*dt
    if (d.melt) m.scale.setScalar(clamp(1.15-Math.max(0,(m.position.y+5-cam.y)/11),.05,1.15))
  }
  const deep=state!=='title'&&state!=='dive'
  if (deep) cam.y+=(0-cam.y)*k

  const b=band?band.beat():t*1.6, bar=(b/3)%1, inBar=((b%3)+3)%3, beat=b%1
  const hit=Math.floor(b)!==beatWas
  beatWas=Math.floor(b)

  // The stir: everything goes round, faster, with the spoon.
  const storm=state==='stir'?ramp(since(),0,3.5):state==='settle'?1-ramp(since(),0,1.3):0
  whirl+=(storm-whirl)*(1-Math.exp(-dt*3))
  theta+=dt*whirl*(1.1+3.4*(state==='stir'?clamp(since()/19):1))*(still?.35:1)
  tea.stir=whirl*(state==='stir'?1.6+since()*.16:1)*(still?.4:1)
  if (state==='stir') {
    swirl=motion*(.5*Math.sin(t*.9)+ramp(since(),2,18)*1.5)*whirl
    cam.roll=motion*Math.sin(t*.8)*.05*whirl
    gloom=.12
    cream=still?0:ramp(since(),17.6,19)
    if (Math.random()<dt*7) tea.push(.5+.32*Math.cos(theta),.47+.25*Math.sin(theta),-Math.sin(theta)*.6,Math.cos(theta)*.6,.6,.0022)
    if (hit) puff(Math.cos(theta)*4,-2+Math.sin(theta)*2,1,4)
  } else cam.roll*=1-k
  if (state==='settle') cream=1-ramp(since(),1.2,5.5)
  if (state==='asleep' && still) cream=1-ramp(since(),0,1)
  spoon.u.alpha.value=state==='omen'?ramp(since(),2.4,3.2):state==='stir'?1:state==='settle'?1-ramp(since(),.2,1):0
  spoon.visible=spoon.u.alpha.value>0
  if (spoon.visible) {
    const down=state==='omen'?1-ramp(since(),2.4,4.2):0
    const c=Math.cos(theta), s=Math.sin(theta)
    spoon.position.set(c*(tallView?1.9:4.6)*whirl,3.4+down*15-s*1.1*whirl+Math.sin(t*3)*.08,mix(-1,-s*3.2,whirl))
    spoon.rotation.z=-c*.24*whirl
    spoon.renderOrder=s<0?45:2
    spoon.u.fog.value=.06+.16*(.5+.5*s)
  }

  // Betty is bigger than the cup.
  const visitT=state==='betty'?since():-1
  const far=visitT>=0?clamp((visitT-1.5)/12):0
  betty.visible=visitT>1.4&&visitT<13.6
  if (betty.visible) {
    const half=(zoom+5.5)*TAN*W/H
    betty.u.alpha.value=1
    betty.scale.setScalar(tallView?1.05:1.35)
    betty.position.set(mix(half+10,-half-10,far),1.9+Math.sin(t*.5)*.4,-5.5)
    const f=(t*7)%34
    betty.u.cell.value=Math.floor(f<17?f:34-f)
    if (Math.random()<dt*10) puff(betty.position.x-4.2*betty.scale.x,betty.position.y+3.6,-5,1,2.2)
    tea.push(clamp(.5+betty.position.x/half/2),.66,-.05,0,0,.02)
  }
  const near=visitT>=0&&!still?clamp((visitT-13.4)/9.4):0
  bettyNear.visible=near>0&&near<1
  if (bettyNear.visible) {
    const half=(zoom-7)*TAN*W/H
    bettyNear.u.alpha.value=1
    bettyNear.position.set(mix(half+11.5,-half-12.5,near<.42?near*1.12:.4704+(near-.42)*.913),.15+Math.sin(t*.7)*.25,7)
    bettyNear.rotation.z=Math.sin(t*.5)*.02
    cam.shake=Math.max(cam.shake,.10*Math.sin(near*Math.PI))
    if (Math.random()<dt*14) tea.push(clamp(.5+(bettyNear.position.x-5)/half/2),Math.random(),-.5,0,0,.01)
  }
  if (visitT>=0) gloom=.46*ramp(visitT,0,2.4)*(1-ramp(visitT,21,23.4))
  if (state==='omen') gloom=.3*ramp(since(),0,2.5)

  // The players.
  const calm=1-whirl
  for (const p of players) {
    const {mesh,home,id,i}=p, u=mesh.u, ready=u.map.value.userData.ready
    const goal=p.want&&ready?1:0
    p.awake+=clamp(goal-p.awake,-dt*3,dt*4.5)
    u.awake.value=ready||p.awake>0?ease(p.awake):0
    p.hop=Math.max(0,p.hop-dt*1.7)
    let f=bar*16
    if (id==='lemon') f+=2
    if (id==='crab') f=inBar<1?5+inBar*11:(inBar%1)*16
    u.cell.value=Math.floor(((f%16)+16)%16)
    const pulse=p.awake*Math.max(0,1-beat*2.6)*(inBar<1?1:.55)
    const breathe=(1-p.awake)*Math.sin(t*1.25+i*1.7)*.022
    const jump=Math.sin(Math.min(1,p.hop)*Math.PI)
    const s=p.size*(1+.07*jump)
    mesh.scale.set(s*(1+pulse*.022-breathe*.6-jump*.05),s*(1-pulse*.022+breathe+jump*.08),1)
    const lift=floats.has(id)?Math.sin(t*.8+i*2)*.16+p.awake*Math.sin(b*Math.PI/3)*.10:0
    const angle=theta+i/7*Math.PI*2, rx=(tallView?2.2:6)*(1+.12*Math.sin(i*3)), ry=(tallView?3.4:2.2)
    const w=ease(clamp(whirl))
    mesh.position.set(mix(home.x,Math.cos(angle)*rx,w),mix(home.y+lift+jump*.5,.1+Math.sin(angle)*ry*.8+Math.sin(angle*2+i)*.5,w),mix(home.z,-Math.sin(angle)*3.6,w))
    mesh.rotation.z=(floats.has(id)?Math.sin(t*.6+i)*.05:0)+Math.sin(p.hop*22)*.05*p.hop+w*Math.sin(theta*1.3+i)*.5+rush*Math.sin(b*Math.PI+i)*.09
    if (state==='settle') {const a=1-ramp(since(),1.6,4.2);mesh.rotation.z+=a*.4*Math.sin(i*2.4)*(1-w)}
    mesh.renderOrder=w>.4?(Math.sin(angle)<0?46:12)+i:10+[4,6,3,5,0,1,2][i]
    u.fog.value=mix(.02+Math.max(0,-home.z)*.05,.05+.2*(.5+.5*Math.sin(angle)),w)
    u.lit.value=mix(mix(.74,1.09,p.awake),1.05,w)
    if (hit && p.awake>.9 && calm>.5) {
      const n=Math.floor(inBar+.01)
      if (id==='digby'&&n===0) {puff(mesh.position.x+p.size*.26,mesh.position.y+p.size*.22,.2,2,1.7);push(p,.3,.22,.10,.34)}
      if (id==='gaston') push(p,.32,0,(n?1:-1)*.10,.03)
      if (id==='lemon'&&n===0) push(p,-.26,.1,-.06,-.24)
      if (id==='crab'&&n) push(p,.1,.34,0,.14)
      if (id==='earl'&&n===1) push(p,0,-.3,0,-.14)
      if (id==='cubes'&&n===2&&Math.random()<.4) puff(mesh.position.x,mesh.position.y+.4,.3,1,.7)
    }
    // A real button follows each player, for fingers and keyboards alike.
    spot.copy(mesh.position).project(camera)
    const d=p.size*(tallView?.74:.70)/(2*TAN*(zoom-mesh.position.z))*H
    p.button.style.width=p.button.style.height=d.toFixed(1)+'px'
    p.button.style.transform='translate('+((spot.x+1)/2*W-d/2).toFixed(1)+'px,'+((1-spot.y)/2*H-d/2).toFixed(1)+'px)'
  }
  const off=!deep||state==='settle'||state==='leaving'||cup.classList.contains('ended')&&state!=='encore'
  if ($('#players').inert!==off) $('#players').inert=off

  // At the bottom of the cup there is a tea room.
  dome+=((state==='settle'&&since()>2||state==='leaving'?1:0)-dome)*(1-Math.exp(-dt*(state==='encore'?3:1)))
  house.visible=peep.visible=dome>.01
  house.u.alpha.value=dome
  if (house.visible) {
    for (const p of players) {
      // They sleep it off around the house.
      const side={digby:[-4.6,-2.5],crab:[-3.3,-3.7],octopus:[5.2,-2.3],cubes:[3.4,-3.6],earl:[-5.6,.8],lemon:[4.2,1.5],gaston:[-2.7,2.6]}[p.id]
      if (!tallView) p.mesh.position.lerp(spot.set(side[0],side[1],p.home.z),dome*calm)
      else {const s2={digby:[-1.9,-4.4],crab:[.1,-5.0],octopus:[2,-3.9],cubes:[-1.6,1.4],earl:[-1.8,4.2],lemon:[1.6,3.9],gaston:[1.9,1.5]}[p.id];p.mesh.position.lerp(spot.set(s2[0],s2[1],p.home.z),dome*calm);}
      p.mesh.scale.multiplyScalar(1-.28*dome)
    }
    glow=dome*(.20+.03*Math.sin(t*5)+.02*Math.sin(t*13))
    const look2=state==='settle'?ramp(since(),14.6,15.6)*(1-.8*Math.max(0,Math.sin(t*.9))**10):0
    peep.position.set(house.position.x+.57*house.scale.x,house.position.y+(-1.785+.248*look2)*house.scale.x,-.39)
    peep.scale.y=Math.max(.01,look2)
    peep.u.alpha.value=look2>.05?dome:0
    peep.scale.x=Math.sin(t*.5)>0?-1:1
  }
  if (state==='leaving') {
    const g=ramp(since(),0,2.1)
    tz=mix(zoom,2.2,g);tx=0;ty=mix(0,house.position.y-.88,g)
    cream=ramp(since(),1.25,2.0)
  }

  for (const m of lumps) {
    m.visible=m.life>0
    if (!m.visible) continue
    m.fall+=dt*1.5
    m.position.y-=dt*(1.2+m.fall);m.position.x+=Math.sin(t*4+m.spin)*dt*.4+tea.stir*dt*Math.sign(m.spin)
    m.rotation.z+=m.spin*dt
    m.life-=dt*.42
    m.u.alpha.value=clamp(m.life*4)
    m.scale.setScalar(.35+.65*clamp(m.life*1.3))
    if (Math.random()<dt*9) puff(m.position.x,m.position.y,1.2,1,.35)
  }

  for (let i=0;i<COUNT;i++) {
    const q=bubbles[i], rise=q.v*(state==='dive'?1:1)*(.55+q.r*5)
    q.y+=dt*rise;q.x+=Math.sin(t*2.2+q.s)*dt*.25
    if (whirl>.02) {const dx=q.x,dy=q.y-cam.y;q.x-=dy*whirl*dt*2.2;q.y+=dx*whirl*dt*1.3}
    if (q.y>cam.y+9.5 || q.y<cam.y-10.5) {q.y=q.y>cam.y?cam.y-8-Math.random()*2.4:cam.y+8;q.x=(Math.random()-.5)*(tallView?9:22);q.z=Math.random()*9-6;q.r=.03+Math.random()**3*.16}
    spots[i*3]=q.x;spots[i*3+1]=q.y;spots[i*3+2]=q.z;sizes[i]=q.r*2
  }
  foam.attributes.position.needsUpdate=foam.attributes.size.needsUpdate=true

  plate.u.top.value=ramp(cam.y,.2,7)
  for (const m of [plate,...leaves]) m.visible=cam.y<26
  for (const m of shade) m.visible=cam.y<26&&!tallView
  tea.thin=state==='settle'?.34:.10
  depthColour.material.uniforms.y.value=cam.y
  depthColour.material.uniforms.half.value=zoom*TAN
  cam.shake*=Math.exp(-dt*3.2)
  const shake=cam.shake*motion
  cam.x+=(tx-cam.x)*(1-Math.exp(-dt*(state==='leaving'?9:3)));cam.z+=(tz-cam.z)*(1-Math.exp(-dt*(state==='leaving'?9:3)))
  cam.lift=mix(cam.lift,ty,1-Math.exp(-dt*(state==='leaving'?9:3)))
  camera.position.set(cam.x+shake*Math.sin(t*41)*.3,cam.y+cam.lift+shake*Math.sin(t*37)*.3,cam.z)
  camera.rotation.set(0,0,cam.roll)
  camera.updateMatrixWorld()

  const slide=(u,v,r=2.5)=>{u.value+=(v-u.value)*(1-Math.exp(-dt*r))}
  slide(L.gloom,gloom);slide(L.strong,strong,.7);slide(L.curdle,players[5].want&&poured>1.2||curdled?1:0,1.2)
  L.swirl.value+=(swirl-L.swirl.value)*(1-Math.exp(-dt*3));L.cream.value=cream;L.black.value=black;slide(L.glow,glow,4)
  if (!draw) return
  tea.step(dt,t)
  renderer.setRenderTarget(tea.picture)
  renderer.clear()
  renderer.render(scene,camera)
  tea.show(t)
}
function push(p,ox,oy,vx,vy) {
  spot.set(p.mesh.position.x+ox*p.size,p.mesh.position.y+oy*p.size,p.mesh.position.z).project(camera)
  tea.push((spot.x+1)/2,(spot.y+1)/2,vx,vy,0,.0016)
}
addEventListener('resize',layout)
document.addEventListener('visibilitychange',()=>{if (band) document.hidden?band.ctx.suspend?.():band.ctx.resume?.()})
addEventListener('pageshow',e=>{if (e.persisted) location.reload()})
layout()
tea.clear()
// A test can hold the clock and step through the story.
if (new URLSearchParams(location.search).has('hold')) window.CUP={advance,skip:dt=>advance(dt,performance.now(),false),players,poke,visit,omen,settle,enter,arrive,cam,tea,sugar,dive:()=>$('#dive').click(),state:()=>state,cues,band:()=>band}
else requestAnimationFrame(ms=>{last=ms;frame(ms)})
