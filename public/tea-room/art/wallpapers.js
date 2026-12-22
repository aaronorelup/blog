// Wallpaper Breaker: Quiet Rain (Jefrie cooking v017) and Fence Vault (v025).
// Layer positions and pivots are in the original 3840 × 2160 project space.
// The sizes are percentages so the lightbox and the moving lantern can share a rig.
const url = name => new URL('./wallpapers/'+name+'.webp',import.meta.url).href
const x = n => n/38.4+'%', y = n => n/21.6+'%'
const point = (a,b) => x(a)+' '+y(b)
function panel(parent,left=0,top=0,w=3840,h=2160) {
  const el=document.createElement('div')
  Object.assign(el.style,{position:'absolute',left:x(left),top:y(top),width:x(w),height:y(h),pointerEvents:'none'})
  parent.append(el)
  return el
}

// BloodTailor and the fence move as one. His hand stays in front of the
// spinning blades, with the cloak fixed to his shoulder behind him.
function fence({stage,layer,depth,cycle,rock}) {
  const sky=layer(depth(stage,1.3),'sky-clear')
  rock(sky,16200,'scale(1.02) translateX(-1.3%)','scale(1.02) translateX(1.3%)')
  const light=panel(sky)
  light.style.background='radial-gradient(ellipse at 62% 28%,#f8feffbd,transparent 61%)'
  cycle(light,11900,[0,.07,0,.04,.12,.36,.08,.22,.06,0,0].map(opacity=>({opacity})))
  layer(depth(stage,.47),'ruins-static')
  const actor=depth(stage,-1.06)
  const cloak=layer(actor,'cloak-tail',2346,-72,1048,1017)
  cloak.style.transformOrigin='12% 68%'
  rock(cloak,4400,'rotate(-1.6deg)','rotate(1.6deg)')
  layer(actor,'fg-figure-fence-chains',-40,-40,3920,2240)
  const vortex=depth(actor,-.73)
  const swirl=layer(vortex,'vortex-swirl',332,446,1307,1082)
  swirl.style.transformOrigin='51% 50%'
  rock(swirl,5300,'rotate(-5deg) scale(.983)','rotate(5deg) scale(1.028)')
  const core=panel(vortex,584,738,840,535)
  core.style.background='radial-gradient(ellipse,#ff553b77,#dc001f48 30%,transparent 70%)'
  core.style.transform='rotate(31deg)'
  cycle(core,2360,[{opacity:.15},{opacity:.91},{opacity:.15}])
  const blades=[[504,601,116,113],[1040,682,106,171],[789,698,81,105],[1261,893,193,146],
    [1292,895,62,44],[606,971,108,74],[1163,1149,92,126],[804,1148,99,88],
    [1398,994,45,67],[1290,1259,112,68],[643,1224,35,103],[1024,1465,94,99]]
  blades.forEach((box,i)=>{
    const blade=layer(vortex,'razor-'+String(i+1).padStart(2,'0'),...box)
    const [left,top,w,h]=box
    blade.style.transformOrigin=(100*(988-left)/w)+'% '+(100*(1004-top)/h)+'%'
    const angle=3+i%4
    rock(blade,4000+i*157,'rotate('+(-angle)+'deg)','rotate('+angle+'deg)')
  })
  layer(actor,'hand-front',663,352,1215,1247)
}

// A small repeating tile moves as a single surface. No per-drop animation loop.
let rainTile
function rain(parent,cycle) {
  if (!rainTile) {
    const c=document.createElement('canvas')
    c.width=960
    c.height=540
    const ctx=c.getContext('2d')
    let seed=27
    const rand=()=> (seed=seed*16807%2147483647)/2147483647
    for(let i=0;i<174;i++) {
      const px=rand()*c.width, py=rand()*c.height, length=12+rand()*56
      ctx.strokeStyle='rgba(200,225,245,'+(.04+rand()*.25)+')'
      ctx.lineWidth=.75+rand()*1.1
      for (const dy of [0,-c.height]) {
        ctx.beginPath()
        ctx.moveTo(px,py+dy)
        ctx.lineTo(px-length*.12,py+length+dy)
        ctx.stroke()
      }
    }
    rainTile=c.toDataURL()
  }
  const streaks=panel(parent,-960,-1080,5760,3240)
  streaks.style.background='url('+rainTile+') 0 0 / 33.333333% 33.333333% repeat'
  streaks.style.opacity='.63'
  cycle(streaks,790,[{transform:'translateY(0)'},{transform:'translateY(33.333333%)'}],true)
}

function kitchen({stage,layer,depth,cycle,rock}) {
  const sky=layer(depth(stage,1.15),'bg-sky')
  rock(sky,20500,'translateX(-1%)','translateX(1%)')
  const ruins=depth(stage,.23)
  layer(ruins,'far-ruins')
  layer(ruins,'ground')
  rain(stage,cycle)
  const cook=depth(stage,-1.05)
  layer(cook,'tail-back-shell',1059,1001,2192,1159)
  layer(cook,'scythe-full',641,412,2538,1306)
  const iris=layer(cook,'scythe-eye-iris',931,1441,71,71)
  cycle(iris,5900,[{opacity:.6},{opacity:1},{opacity:.6}])
  layer(cook,'chain-top-link',3118,496,54,79)
  const chain=panel(cook)
  chain.style.transformOrigin=point(3156,561)
  layer(chain,'chain',3132,550,46,418)
  layer(chain,'ball',3054,952,209,252)
  rock(chain,10000,'rotate(-3.8deg)','rotate(3.8deg)')
  layer(cook,'cape-back',1733,931,1182,699)
  layer(cook,'jefrie-body-static-filled',1880,738,1007,961)
  layer(cook,'cape-collar',2030,650,756,318)
  const head=panel(cook)
  head.style.transformOrigin=point(2360,834)
  rock(head,6000,'rotate(-1.45deg)','rotate(1.45deg) translateY(.3%)')
  const left=layer(head,'ear-point-left',2108,340,131,286)
  const right=layer(head,'ear-point-right',2468,292,136,288)
  left.style.transformOrigin='84% 85%'
  right.style.transformOrigin='26% 88%'
  rock(left,3800,'rotate(-2deg)','rotate(1deg)')
  rock(right,5200,'rotate(2.5deg)','rotate(-1deg)')
  layer(head,'head',2147,346,511,525)
  const blink=layer(head,'eyes-void-overlay',2236,628,253,110)
  cycle(blink,7800,[{opacity:0},{opacity:0,offset:.865},{opacity:1,offset:.875},{opacity:1,offset:.893},{opacity:0,offset:.902},{opacity:0}])
  layer(cook,'pot-back-filled',2006,1274,453,77)
  const arm=panel(cook)
  arm.style.transformOrigin=point(2163,950)
  layer(arm,'arm-stir',1905,873,311,367)
  layer(arm,'spoon',2072,960,198,439)
  layer(arm,'glove-stir',2016,1044,196,200)
  rock(arm,6000,'rotate(-5deg) translateY(-.5%)','rotate(5deg) translateY(.45%)')
  layer(cook,'fire-logs',1935,1482,595,268)
  layer(cook,'fire-stand',1958,1504,535,247)
  layer(cook,'pot-front',1950,1285,533,304)
  const fire=layer(cook,'fire-flames',1896,1480,688,295)
  fire.style.transformOrigin='50% 80%'
  rock(fire,780,'scaleY(1.04)','scaleY(.95)')
  const glow=panel(cook,1380,1050,1650,1030)
  glow.style.background='radial-gradient(ellipse,#ffbe406b,#ff6f001f 30%,transparent 69%)'
  cycle(glow,1950,[.5,.68,.38,.65,.52,.86,.5].map(opacity=>({opacity})))
  const steam=layer(cook,'steam',1910,920,622,433)
  cycle(steam,4300,[{opacity:.27,transform:'translateY(4%)'},{opacity:.9,transform:'translate(-3%,-5%)'},{opacity:.27,transform:'translateY(4%)'}])
  layer(cook,'tail-front-shell',1059,1001,2192,1159)
  layer(depth(stage,-1.95),'fg-rock-right')
  const shade=panel(stage)
  shade.style.background='radial-gradient(ellipse at 56% 57%,transparent 48%,#050b186b 100%)'
}

export function mountWallpaper(host,id) {
  if (id!=='jefrie' && id!=='bloodtailor') return ()=>{}
  const box=panel(host)
  box.setAttribute('aria-hidden','true')
  box.style.overflow='hidden'
  box.style.background='center / cover url("'+url(id)+'")'
  const stage=panel(box)
  stage.style.opacity='0'
  stage.style.transform='scale(1.047)'
  const planes=[], motions=[], pending=[]
  function layer(parent,name,...bounds) {
    const el=panel(parent,...bounds), img=new Image()
    img.src=url(name)
    pending.push(img.decode())
    el.style.background='center / 100% 100% no-repeat url("'+img.src+'")'
    return el
  }
  function depth(parent,amount) {
    const plane=panel(parent)
    planes.push({plane,amount})
    return plane
  }
  function cycle(el,duration,frames,linear=false) {
    const anim=el.animate(linear?frames:frames.map(key=>({...key,easing:'ease-in-out'})),{duration,iterations:Infinity})
    anim.pause()
    motions.push(anim)
  }
  function rock(el,duration,a,b) {
    cycle(el,duration,[{transform:a},{transform:b},{transform:a}])
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let visible=false, ready=false, playing=false, gone=false, started=false
  let tx=0,ty=0,mx=0,my=0,frame=0,prev=0
  function draw(t) {
    const k=1-Math.exp(-Math.min(72,t-prev||16)/115)
    prev=t
    mx+=(tx-mx)*k
    my+=(ty-my)*k
    for(const {plane,amount} of planes)
      plane.style.transform='translate3d('+mx*amount+'%,'+my*amount+'%,0)'
    frame=Math.abs(tx-mx)+Math.abs(ty-my)>.001 ? requestAnimationFrame(draw) : 0
  }
  function move(e) {
    if(!playing || e.pointerType==='touch') return
    tx=e.clientX/innerWidth*2-1
    ty=e.clientY/innerHeight*2-1
    if (!frame) frame=requestAnimationFrame(draw)
  }
  function sync() {
    if(gone) return
    const still=reduced.matches || document.documentElement.classList.contains('still')
    if (!started && !still && stage.animate) {
      started=true
      const build=id==='jefrie'?kitchen:fence
      build({stage,layer,depth,cycle,rock})
      // Reveal the complete stack at once. Keep the poster if a layer is unavailable.
      Promise.all(pending).then(()=>{ready=true;sync()},()=>{})
    }
    stage.style.opacity=ready && !still?'1':'0'
    const run=ready && visible && !still && !document.hidden
    if(run===playing) return
    playing=run
    for(const anim of motions) run?anim.play():anim.pause()
    if(!run) {cancelAnimationFrame(frame);frame=0}
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
  const mode=new MutationObserver(sync)
  observer.observe(box)
  mode.observe(document.documentElement,{attributeFilter:['class']})
  reduced.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
  window.addEventListener('pointermove',move,{passive:true})
  sync()
  return ()=>{
    gone=true
    observer.disconnect()
    mode.disconnect()
    reduced.removeEventListener('change',sync)
    window.removeEventListener('pointermove',move)
    document.removeEventListener('visibilitychange',sync)
    cancelAnimationFrame(frame)
    motions.forEach(anim=>anim.cancel())
    box.remove()
  }
}
