// A continuous little cellar, in metres. All four stations stay in the
// scene. The camera rolls along the front of the benches as visitors choose.
import * as T from 'three'
import {mergeGeometries} from '/labs/tea-room/working/assets/lib/utils/BufferGeometryUtils.js'
const clamp=x=>Math.max(0,Math.min(x,1))
const ease=t=>t*t*(3-2*t)
const blend=(a,b,k)=>a+(b-a)*k
const stations=[-4.85,-1.62,1.62,4.85]
const tint=[0xff715a,0xffc177,0x78dddc,0xc09aff]
const base='/labs/tea-room/working/assets/img/'
function paint(w,h,draw) {
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
function sign(text,color) {
  return paint(640,112,(ctx,w,h)=>{
    ctx.fillStyle='#201823';ctx.fillRect(0,0,w,h)
    ctx.strokeStyle=color;ctx.lineWidth=3;ctx.strokeRect(5,5,w-10,h-10)
    ctx.fillStyle=color;ctx.font='bold 58px Georgia';ctx.textAlign='center'
    ctx.fillText(text,w/2,76)
    for(const x of [42,598]) {ctx.fillRect(x-8,47,16,16)}
  })
}
export function mount(host,options) {
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(46,1,.05,70)
  const section=options.section, canvas=renderer.domElement
  host.append(canvas)
  scene.background=new T.Color(0x19121d)
  scene.fog=new T.FogExp2(0x190f24,.041)
  const mats=new Map(), sets=[], targets=[], screens=[], liquids=[], lights=[]
  const loader=new T.TextureLoader()
  let seed=229
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const material=(col,lit=false)=>{
    if (typeof col!=='number') return col
    const key=col+':'+lit
    if (!mats.has(key)) mats.set(key,lit?new T.MeshBasicMaterial({color:col}):new T.MeshStandardMaterial({color:col,roughness:.78}))
    return mats.get(key)
  }
  function face(parent,geo,color,x,y,z) {
    const mesh=new T.Mesh(geo,material(color))
    mesh.position.set(x,y,z)
    parent.add(mesh)
    return mesh
  }
  const box=(g,x,y,z,w,h,d,c)=>face(g,new T.BoxGeometry(w,h,d),c,x,y,z)
  const sphere=(g,x,y,z,r,c)=>face(g,new T.SphereGeometry(r,18,12),c,x,y,z)
  function rod(g,x,y,z,r,h,c,axis='y',r2=r) {
    const m=face(g,new T.CylinderGeometry(r,r2,h,20),c,x,y,z)
    m.rotation.set(axis==='z'?Math.PI/2:0,0,axis==='x'?Math.PI/2:0)
    return m
  }
  const plane=(g,x,y,z,w,h,map)=>face(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
  const ink=0x241929,wood=0x653633,dark=0x391f25,honey=0xa96437,brass=0xd79952,red=0xc43a2e,white=0xffe0a2,iron=0x374158
  const lit=c=>material(c,true)
  const wall=new T.Group()
  scene.add(wall)
  const halo=paint(128,128,(ctx,w,h)=>{
    const r=ctx.createRadialGradient(64,64,0,64,64,64)
    r.addColorStop(0,'#fff9');r.addColorStop(.3,'#ffffff44');r.addColorStop(1,'#ffffff00')
    ctx.fillStyle=r;ctx.fillRect(0,0,w,h)
  })
  function glow(g,x,y,z,size,color,opacity=.6) {
    const m=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
    m.scale.setScalar(size);m.position.set(x,y,z);g.add(m)
  }
  const sun=new T.DirectionalLight(0xffe1c3,1.45)
  sun.position.set(4,7,6)
  scene.add(sun,new T.HemisphereLight(0xffeddf,0x9080be,1.22))
  // Old bricks behind the timber framing and lengths of copper pipe.
  box(wall,0,2.5,-2.45,17,5,.28,ink)
  for(let row=0;row<15;row++) for(let x=-9;x<8.3;x+=.78)
    box(wall,x+(row%2)*.39,.16+row*.33,-2.25,.755,.31,.14,[0x533135,0x643838,0x462d35,0x694036][Math.floor(rand()*4)])
  for(let i=-7;i<=7;i+=2) {
    box(wall,i,2.4,-2.08,.23,4.8,.28,dark)
    box(wall,i,4.55,2,.25,.38,9,wood)
    for(const y of [.5,3.5]) box(wall,i,y,-2.07,.26,.23,.36,iron)
  }
  for(const y of [.14,3.33,4.1]) box(wall,0,y,-2,16,.17,.21,wood)
  for (const y of [3.53,3.81]) {
    rod(wall,0,y,-1.86,.059,16,honey,'x')
    for(let x=-7.8;x<8;x+=1.2) rod(wall,x,y,-1.86,.083,.084,brass,'x')
  }
  for(const side of [-1,1]){
    box(wall,side*7.45,2.25,2,.3,4.8,9,wood)
    for(let i=0;i<17;i++) box(wall,side*7.26,2.21,-2+i*.53,.1,4.4,.48,i%3===0?dark:0x542b27)
  }
  for(let i=0;i<40;i++) {
    box(wall,0,-.09,-2.3+i*.41,15,.16,.402,[0x8c5040,0x743f34,0x935641,0x764137][i%4])
    for(let j=0;j<11;j++) box(wall,rand()*15-7.5,-.007,-2.48+i*.41+rand()*.36,.6+rand(),.003,.005,wood)
  }
  const openings=new T.Group()
  scene.add(openings)
  // Open hatch and the flight down. Walk through it before placing the panel.
  for(const x of [-4.9,4.9]) box(openings,x,4.71,5,6.7,.23,15,dark)
  for(const z of [-1.2,10.8]) box(openings,0,4.71,z,3.2,.23,6.3,wood)
  for(const x of [-1.71,1.71]) {
    box(openings,x,4.92,4.82,.24,.35,5.76,honey)
    rod(openings,x,5.25,4.8,.058,5.6,brass,'z')
    for(const z of [2.4,3.9,5.3,7.4]) rod(openings,x,5,z,.06,.6,dark)
  }
  for(let i=0;i<11;i++) {
    const y=4.5-i*.41,z=7.31-i*.39
    box(openings,0,y,z,3.2,.2,.45,wood)
    box(openings,0,y+.1,z-.21,3.23,.065,.045,brass)
  }
  const trap=new T.Group()
  trap.position.set(1.58,4.92,4.85);scene.add(trap)
  for(let i=0;i<11;i++) box(trap,-1.57,0,i*.51-2.55,3.15,.13,.49,i%2?wood:honey)
  for (const i of [-1,1]) box(trap,-1.5,.105,i*1.91,3.12,.08,.26,iron)
  rod(trap,-2.68,.25,0,.06,.62,brass,'z')
  for (const z of [-.27,.27]) rod(trap,-2.68,.15,z,.056,.22,brass)
  // Dark contact shadows below each station. A woven runner ties them together.
  box(wall,0,.007,1.68,13.6,.02,1.9,0x7a2032)
  for (let side of [-1,1]) for (let z of [.79,.87])
    box(wall,0,.021,1.68+side*z,13.47,.009,.029,brass)
  for(let x=-6.55;x<6.72;x+=.43)
    box(wall,x,.022,1.68,.23,.009,.23,honey).rotation.y=Math.PI/4
  const shadow=paint(128,128,(c,w,h)=>{
    const r=c.createRadialGradient(64,64,4,64,64,64)
    r.addColorStop(0,'#050113f0');r.addColorStop(.5,'#080313bb');r.addColorStop(1,'#0d041100')
    c.fillStyle=r;c.fillRect(0,0,w,h)
  })
  function lamp(g,x,y,z,color) {
    rod(g,x,y+.63,z,.014,1.32,ink)
    rod(g,x,y+.08,z,.11,.19,brass)
    rod(g,x,y-.05,z,.13,.22,0x235058,'y',.35)
    rod(g,x,y-.17,z,.36,.04,brass)
    sphere(g,x,y-.19,z,.115,lit(0xffe8ab))
    glow(g,x,y-.22,z,1.68,color,.68)
    const light=new T.PointLight(color,5,4.75,1.5)
    light.position.set(x,y-.29,z)
    lights.push(light);g.add(light)
  }
  function still(g,x,y,z,w,h,url) {
    const map=loader.load(url,options.redraw)
    map.colorSpace=T.SRGBColorSpace
    const plate=plane(g,x,y,z,w,h,map)
    screens.push(plate)
    return plate
  }
  function shelf(g,x,y,w) {
    box(g,x,y,-.73,w,.1,.66,honey)
    for(const f of [-1,1]) box(g,x+f*w*.41,y-.15,-.88,.09,.35,.28,dark)
    let a=x-w*.45
    while(a<x+w*.38) {
      const h=.3+rand()*.26
      box(g,a,y+h/2+.05,-.65,.122,h,.38,[red,iron,0x286460,0x854535,honey][Math.floor(rand()*5)])
      box(g,a,y+.12,-.452,.13,.027,.018,brass)
      a+=.14
    }
  }
  function bench(g,w=2.65,y=.97) {
    box(g,0,y,0,w,.16,1.24,honey)
    box(g,0,y-.1,0,w,.08,1.25,dark)
    for(const side of [-1,1]) {
      for(const z of [-.46,.45]) box(g,side*w*.41,y/2,z,.13,y,.14,wood)
      box(g,side*w*.41,.13,0,.17,.19,1.05,iron)
    }
    box(g,0,.3,-.04,w*.86,.085,.94,wood)
    for(let j=0;j<3;j++) {
      box(g,(j-1)*w*.265,y-.26,.01,w*.255,.25,.94,wood)
      box(g,(j-1)*w*.265,y-.23,.5,.2,.046,.066,brass)
    }
  }
  stations.forEach((x,i)=>{
    const g=new T.Group()
    sets.push(g)
    g.position.set(x,0,Math.abs(x)>.4?Math.abs(x)*.18-.86:0)
    g.rotation.y=-x*.049
    scene.add(g)
    lamp(g,.95,3.57,.3,0xffb565)
    const shade=plane(g,0,.032,0,4,3.1,shadow)
    shade.rotation.x=-Math.PI/2
    shade.material.transparent=true;shade.material.depthWrite=false
    const hit=box(g,0,1.45,0,2.95,3,1.45,new T.MeshBasicMaterial({visible:false}))
    hit.userData.station=i;targets.push(hit)
    const coloured=new T.PointLight(tint[i],2.2,3.8)
    coloured.position.set(0,1.9,1.05);g.add(coloured)
    if(i===0) {
      // Coin-op cabinet, sloped deck, joystick, brass coin return and marquee.
      box(g,0,1.34,0,1.8,2.65,1.24,ink)
      for (const k of [-1,1]) {
        box(g,k*.956,1.46,0,.127,2.92,1.32,red)
        box(g,k*.956,1.45,.66,.085,2.85,.024,brass)
        box(g,k*.994,2.77,.24,.17,.535,1.1,red)
        box(g,k*.96,1.15,.67,.15,.44,.66,red)
      }
      box(g,0,2.78,.45,1.94,.49,.82,dark)
      plane(g,0,2.78,.87,1.84,.36,sign('ARCADE','#ffca75'))
      box(g,0,1.95,.63,1.79,1.12,.09,iron)
      still(g,0,1.95,.69,1.63,.925,'/media/projects/blackwater.webp')
      for (let i=0;i<8;i++) box(g,(i-3.5)*.14,2.5,.69,.084,.03,.037,ink)
      box(g,0,1.16,.74,1.87,.29,.8,wood)
      box(g,0,1.305,.77,1.8,.055,.72,0x242646)
      rod(g,-.54,1.46,.95,.034,.31,iron)
      sphere(g,-.54,1.63,.95,.092,lit(0xe43930))
      for (let j=0;j<6;j++) rod(g,.21+(j%3)*.207,1.36,.78+Math.floor(j/3)*.19,.078,.08,lit([0xe45639,0xffc252,0x5abdb8][j%3]))
      box(g,0,.57,.654,.58,.49,.064,iron)
      for(let j of [-1,1]) {box(g,.14*j,.61,.69,.15,.24,.05,lit(0xe15433));box(g,.14*j,.625,.72,.035,.16,.04,ink)}
      for(let y of [.15,.205,.26]) box(g,0,y,.65,1.6,.022,.04,wood)
      glow(g,0,2.8,.96,1.8,tint[i],.24)
    } else if(i===1) {
      bench(g,2.82,.73)
      box(g,0,1.53,0,2.35,1.46,1.08,honey)
      box(g,0,1.53,.55,2.23,1.34,.08,dark)
      box(g,-.23,1.53,.61,1.71,1.17,.13,ink)
      still(g,-.23,1.53,.682,1.57,1.03,'/media/crimson-coil/film/poster.jpg')
      for(const y of [1.77,1.96]) {
        rod(g,.87,y,.635,.091,.11,brass,'z')
        box(g,.87,y,.704,.025,.12,.02,ink).rotation.z=-.34
      }
      for(let a=0;a<11;a++) box(g,.87,1.01+a*.052,.62,.3,.022,.045,iron)
      for(let a of [-1,1]) rod(g,a*.27,2.66,-.27,.017,1.12,brass).rotation.z=-a*.6
      for(let j=0;j<6;j++) rod(g,-.65,.383+j*.049,.07,.31,.04,j%2?iron:ink)
      for(let j=0;j<4;j++) box(g,.42,.372+j*.097,.25,.66,.082,.38,[red,white,wood,brass][j])
    } else if(i===2) {
      bench(g)
      box(g,0,2.16,-.76,2.92,1.9,.14,dark)
      for(let j=0;j<9;j++) box(g,0,1.33+j*.195,-.67,2.79,.16,.055,wood)
      for (const k of [-1,1]) for(let j=0;j<3;j++) {
        const x=k*(.83+.21*j),y=2.73-j*.19
        rod(g,x,y-.18,-.56,.038,.55,honey)
        box(g,x,y+.08,-.55,.18,.102,.1,j%2?brass:iron)
      }
      rod(g,0,1.41,0,.07,.8,iron)
      box(g,0,1.12,.08,.84,.06,.44,ink)
      box(g,0,1.955,.02,1.7,1,.14,ink)
      still(g,0,1.96,.096,1.55,.86,'/media/previews/reading-my-own-agents.webp')
      for(let j=0;j<3;j++) for(let l=0;l<11;l++) box(g,(l-5)*.084,1.1,.35+j*.075,.075,.05,.06,j===2?brass:white)
      rod(g,-1,1.24,.22,.125,.39,0x4b7b79)
      for(let j=0;j<5;j++)rod(g,-.99+.04*(j-2),1.53,.21,.017,.41,j%2?red:brass).rotation.z=(2-j)*.11
      shelf(g,0,2.69,1.4)
    } else {
      bench(g)
      shelf(g,.53,2.6,1.53)
      for(let k=0;k<5;k++){
        const x=(k-2)*.45,y=1.32+rand()*.25
        const c=[0xf56763,0x81ddd2,0xaf79ff,0x68cbb4,0xffb544][k]
        const flask=sphere(g,x,y,0,.224,lit(c));liquids.push(flask)
        rod(g,x,y*.5+.53,0,.16,y-1.05,material(c))
        rod(g,x,y+.26,0,.064,.28,honey)
        rod(g,x,y+.415,0,.082,.04,white)
        glow(g,x,y,.23,.9,c,.56)
      }
      const rings=new T.Group()
      rings.position.set(-.73,2.58,-.36);g.add(rings)
      for(let j=0;j<3;j++){
        const band=face(rings,new T.TorusGeometry(.46,.018,9,56),brass,0,0,0)
        band.rotation.set(j*.64,j-.85,.21)
      }
      sphere(rings,0,0,0,.14,lit(white));glow(rings,0,0,.1,.9,white)
      liquids.push(rings)
      still(g,.62,1.97,-.61,1.3,.73,'/media/wallpapers-nobody-saw/pilot-plate.webp')
    }
  })
  // Batch static geometry per material and station. Animated and clickable
  // pieces keep their own transforms.
  for (const g of [wall,...sets,openings,trap]) {
    const batches=new Map()
    for(const child of [...g.children]) {
      if (!child.isMesh || child.material.map || !child.material.visible || liquids.includes(child)) continue
      const mat=child.material
      if(!batches.has(mat)) batches.set(mat,[])
      child.updateMatrix()
      batches.get(mat).push(child.geometry.applyMatrix4(child.matrix))
      g.remove(child)
    }
    for(const [mat,geos] of batches) {
      const geom=mergeGeometries(geos)
      if(geom) g.add(new T.Mesh(geom,mat))
      geos.forEach(geo=>geo.dispose())
    }
  }
  let active=false,width,height,mobile,last=-1,focus=stations[0],choice=0,origin=focus,elapsed=1,pic='',disposed=false
  const ray=new T.Raycaster(),mouse=new T.Vector2()
  const buttons=[...section.querySelectorAll('#drawers button')]
  function pick(event) {
    if (!active || event.target.closest('button,a,.workshop') || document.documentElement.classList.contains('travelling')) return -1
    mouse.set(event.clientX/width*2-1,1-event.clientY/height*2)
    ray.setFromCamera(mouse,camera)
    return ray.intersectObjects(targets,false)[0]?.object.userData.station??-1
  }
  function aim(e) {section.style.cursor=pick(e)>=0?'pointer':''}
  function choose(e) {
    const i=pick(e)
    if (i>=0) buttons[i].click()
  }
  section.addEventListener('click',choose)
  section.addEventListener('pointermove',aim)
  const cache=new Map()
  function change() {
    const i=Number(section.dataset.station)||0
    if(i!==choice) {
      origin=focus;choice=i;elapsed=options.reduced?1:0
    }
    if(section.dataset.feature && pic!==section.dataset.feature) {
      pic=section.dataset.feature
      if(!cache.has(pic)) {
        const map=loader.load(pic,()=>{if (!disposed) options.redraw()})
        map.colorSpace=T.SRGBColorSpace
        cache.set(pic,map)
      }
      screens[i].material.map=cache.get(pic)
    }
    options.redraw()
  }
  const observer=new MutationObserver(change)
  observer.observe(section,{attributes:true,attributeFilter:['data-station','data-feature']})
  change()
  // Reduce fill cost on machines that cannot sustain the full-size
  // moving view. The heading, project controls and text stay at native size.
  let slow=0
  function resize() {
    slow=0
    width=innerWidth;height=innerHeight;mobile=width<=900 || width/height<.92
    renderer.setPixelRatio(Math.min(1.45,devicePixelRatio))
    renderer.setSize(width,height,false)
    camera.aspect=width/height
  }
  function frame(p,t,point) {
    const dt=last<0?0:Math.min(.1,t-last)
    last=t
    slow=dt>.048 ? slow+1 : Math.max(0,slow-1)
    if (slow>=6 && renderer.getPixelRatio()>.72) {
      renderer.setPixelRatio(Math.max(.72,renderer.getPixelRatio()*.72))
      slow=0
    }
    elapsed=clamp(elapsed+dt/1.15)
    focus=blend(origin,stations[choice],ease(elapsed))
    const descend=ease(clamp((p-.14)/.59))
    const track=ease(clamp((p-.55)/.45))
    trap.rotation.z=-1.46*ease(clamp(p/.29))
    // The floor opens, the camera descends past the stairs, then trucks
    // to the selected machine. Stairs end behind the lens.
    openings.visible=p<.7;trap.visible=p<.69
    const x=focus*track
    const far=mobile?6.6:5.75
    const heightInRoom=mobile?2.36:2.54
    camera.position.set(x*.82+point.x*.41*track,blend(8.5,heightInRoom,descend)-.21*point.y,blend(5.66,3.15,descend)+track*(far-3.15))
    camera.lookAt(x,blend(3.8,1.43,descend),blend(4.24,0,descend))
    camera.fov=blend(68,mobile?59:43,track)
    camera.setViewOffset(width,height,mobile?0:width*.228*track,mobile?height*.258*track:-height*.049*track,width,height)
    camera.updateProjectionMatrix()
    for (let i=0;i<4;i++) lights[i].intensity=(4.1+1.5*(1-Math.min(1,Math.abs(focus-stations[i])/3)))*(1+.02*Math.sin(t*1.6+i))
    liquids.forEach((obj,i)=>{if (obj.isGroup) obj.rotation.y=t*.55;else obj.scale.y=1+.04*Math.sin(t*2+i)})
    renderer.render(scene,camera)
    return true
  }
  return {
    resize,frame,
    setActive(v){active=v},
    dispose() {
      disposed=true
      observer.disconnect()
      section.removeEventListener('click',choose)
      section.removeEventListener('pointermove',aim)
      scene.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose()})
      for (const map of cache.values()) map.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    }
  }
}
