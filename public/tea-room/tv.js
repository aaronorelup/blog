import {roomS0} from 'scenes/toybox-garden.js'

const $ = s => document.querySelector(s)
const mix = (a,b,t) => a+(b-a)*t
function ease(p,a,b) {
  const t=Math.min(1,Math.max(0,(p-a)/(b-a)))
  return t*t*(3-2*t)
}

// The series thumbnail renderer uses a fifth-power superellipse and a .34
// radial bend. Encode that lens once as an SVG displacement map so video and
// animation both play into the same curved glass without a WebGL context.
function lens() {
  const ns='http://www.w3.org/2000/svg'
  const svg=document.createElementNS(ns,'svg')
  svg.setAttribute('width',0)
  svg.setAttribute('height',0)
  svg.setAttribute('aria-hidden','true')
  svg.style.position='absolute'
  svg.innerHTML=`<defs>
    <filter id="crt-tube" primitiveUnits="objectBoundingBox" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feImage x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="lens"/>
      <feDisplacementMap in="SourceGraphic" in2="lens" scale=".36" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>`
  const canvas=document.createElement('canvas')
  canvas.width=384;canvas.height=256
  const ctx=canvas.getContext('2d')
  const map=ctx.createImageData(canvas.width,canvas.height)
  for(let j=0;j<canvas.height;j++) for(let i=0;i<canvas.width;i++){
    const x=(i+.5)*2/canvas.width-1, y=(j+.5)*2/canvas.height-1
    const f=(1+.34*(x*x+y*y))/(1+.34*.62)
    const d=255*(f-1)/(.36*2)
    const k=(j*canvas.width+i)*4
    map.data[k]=127.5+x*d
    map.data[k+1]=127.5+y*d
    map.data[k+3]=255
  }
  ctx.putImageData(map,0,0)
  svg.querySelector('feImage').setAttribute('href',canvas.toDataURL())
  document.body.append(svg)
  const arc=t=>(50+50*Math.sign(t)*Math.pow(Math.abs(t),.4)).toFixed(3)+'%'
  const points=Array.from({length:128},(_,i)=>{
    const t=Math.PI*2*i/128
    return arc(Math.cos(t))+' '+arc(Math.sin(t))
  })
  $('#tv-set').style.setProperty('--tube','polygon('+points.join(',')+')')
}

// The actual set sits on the mat throughout the walk. Both garden and room
// use the doorway camera until the camera turns towards the television.
// The TV, its stand and their controls are perspective-transformed solids.
export function createParlor(garden,images) {
  const room=$('#parlor'),door=$('#home .door'),tv=$('#tv'),set=$('#tv-set')
  door.append(room)
  lens()
  const layers=[
    ['room-back',0,0,1.12,3200,.5],['room',0,0,1,2752,.5],
    ['room-tv',0,0,1,2752,.5],['prop-vase',-72,188,.95,121,1],
    ['prop-table',100,394,.62,454,1],['prop-cushions',608,420,.49,411,1]
  ].map(([name,x,y,d,w,pivot])=>{
    const el=new Image()
    el.alt=''
    room.insertBefore(el,set)
    return {el,x,y,d,w,pivot,name}
  })
  let width,height,s,small,previous
  // The room is behind a closed door until the visitor sets off, or is about to.
  function wake() {
    for (const {el,name} of layers) if (!el.src) el.src=images+name+'.webp'
  }
  function resize() {
    width=document.documentElement.clientWidth
    height=innerHeight
    s=roomS0(width,height)
    previous=null
    small=matchMedia('(max-width:900px),(max-aspect-ratio:10/11)').matches
  }
  function frame(p,time,g,point={x:0,y:0}) {
    // Stop writing styles after the tour cursor settles.
    const mx=Math.round(point.x*1000)/1000, my=Math.round(point.y*1000)/1000
    if (p===1 && room.parentNode===tv && previous?.p===p && previous.mx===mx && previous.my===my) return
    previous={p,mx,my}
    const parent=p>=1?tv:door
    if(room.parentNode!==parent) {
      if (parent.moveBefore) parent.moveBefore(room,parent.firstChild)
      else parent.prepend(room)
    }
    const cam=garden.roomCam(g)
    const focus=ease(p,.575,1),dark=ease(p,.55,.92)
    const pan=Math.max(0,p-1),near=focus*(1-pan)
    const movement=small?0:near
    const dx=mx*movement, dy=my*movement
    // Undo the landing page's framing as we come through the doorway.
    if(p<1) {
      const fade=ease(p,.45,.87)
      $('#home .garden').style.transform=!fade?'':small
        ? 'translateY('+(-7*(1-fade))+'vh)'
        : 'translateX('+(-4*point.x*(1-fade))+'px) scale('+(1+.012*(1-fade))+')'
    }
    const project=(x,y,d)=>{
      const k=s*d/(d-cam.m)
      return [(x-cam.C[0]/d)*k-s*cam.o[0],(y-cam.C[1]/d)*k-s*cam.o[1],k]
    }
    for (const {el,x,y,d,w,pivot,name} of layers) {
      const [u,v,k]=project(x,y,d)
      const prop=name.startsWith('prop-')
      const zoom=prop?1.68:1.15
      const sx=mix(u,0,pan)+near*width*(prop ? .62 : .145)/d-dx*12/d
      const sy=mix(v,0,pan)+near*height*(prop ? .29 : .02)/d-dy*7/d
      el.style.width=w*mix(k,s/1.2,pan)*(1+(zoom-1)*near)+'px'
      el.style.transform='translate3d('+sx+'px,'+sy+'px,0) translate(-50%,'+(-pivot*100)+'%)'
      if (name==='room-tv') el.style.opacity=dark
      if (prop) {
        el.style.opacity=1-ease(p,.78,1)
        el.style.filter='brightness('+(1-.42*dark)+')'
      }
    }
    const [u,v,k]=project(-414,82,.77)
    const setWidth=small?Math.min(width*.765,height*.378):Math.min(width*.445,height*.766)
    const anchorX=small?width*.531:width*.302
    const anchorY=small?height*.206:height*.375
    const x=mix(width*.5+u,anchorX,focus)-pan*(anchorX+setWidth*.81)-dx*7
    const y=mix(height*.5+v,anchorY,focus)+pan*height*.067-dy*4
    const scale=mix(520*k,setWidth,focus)*(1-pan*.35)/1000
    set.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+') translate(-50%,-50%)'
    set.style.setProperty('--turn',(mix(26,15,focus)+pan*25+dx*4)+'deg')
    set.style.setProperty('--tip',(-mix(14,8,focus)-dy*3-pan*4)+'deg')
    set.style.setProperty('--power',ease(p,.59,.87))
    room.style.setProperty('--shade',near)
  }
  return {resize,frame,wake}
}
