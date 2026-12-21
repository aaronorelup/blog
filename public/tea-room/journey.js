import {roomS0} from 'scenes/toybox-garden.js'
const clip=x=>Math.min(1,Math.max(0,x))
const ease=x=>x*x*(3-2*x)
const part=(p,a,b)=>clip((p-a)/(b-a))
const ramp=(p,a,b)=>ease(part(p,a,b))
const mix=(a,b,p)=>a+(b-a)*p
const $=s=>document.querySelector(s)

// The lawn's own perspective continues through the hole in the painted doorway.
// Each prop has its own depth and a pivot where it touches the mats.
export function createJourney(garden,images) {
  const room=$('#parlor'), door=$('.door'), lawn=$('.garden')
  const planes=[
    ['room-back',0,0,1.12,3200,.5],['room',0,0,1,2752,.5],
    ['room-tv',0,0,1,2752,.5],['prop-vase',-130,180,.97,121,1],
    ['prop-table',-455,384,.62,460,1],['prop-cushions',515,405,.52,400,1],
    ['tv-body',-340,330,.5,460,1]
  ].map(([name,x,y,d,w,pivot])=>{
    const el=new Image()
    el.src=images+name+'.webp';el.alt=''
    room.append(el)
    return {el,x,y,d,w,pivot,name}
  })
  let width,height,s
  return {
    resize() {width=document.documentElement.clientWidth;height=innerHeight;s=roomS0(width,height)},
    frame(p,time) {
      if (!garden.whole()) return
      const approach=part(p,0,.7)
      const g=garden.draw(approach,time)
      const dark=ramp(p,.66,.97)
      lawn.style.translate=innerWidth<=900?'0px':(ramp(p,0,.45)*9)+'vw'
      $('.moon').style.opacity=1-ramp(approach,.02,.35)
      door.style.clipPath=approach>.3?'none':''
      door.style.visibility=approach>.3?'inherit':'hidden'
      if (approach<=.3) return
      const cam=garden.roomCam(g)
      cam.m+=dark*.065
      cam.C[0]-=dark*(innerWidth<=900?600:140)
      for(const {el,x,y,d,w,pivot,name} of planes) {
        const z=s*d/(d-cam.m)
        const dx=(x-cam.C[0]/d)*z-s*cam.o[0]
        const dy=(y-cam.C[1]/d)*z-s*cam.o[1]
        el.style.width=w*z+'px'
        el.style.transform='translate3d('+dx+'px,'+dy+'px,0) translate(-50%,'+(-pivot*100)+'%)'
        el.style.opacity=name==='room-tv'||name==='tv-body'?dark:name.startsWith('prop')?1-dark:1
      }
    }
  }
}
export function glideLength(a,b) {
  if(a.c===b.c) return {agents:2350,learning:1720,art:b.i===3?2850+(2-a.i)*680:2050,site:2500,games:1850}[a.c.id] || 1400
  return {home:3850,tv:1530,music:2800,film:2650,games:1600,art:4700,toybox:1900,machines:3310,agents:3950,learning:3100,site:3550,projects:2450,now:3260}[a.c.id]||1450
}
// Draw every join in the same coordinate system in either direction. Panels
// disappear before the camera passes them, then settle at the destination.
export function travel(m,t,ms,draw) {
  const a=m.forward?m.a:m.b, b=m.forward?m.b:m.a, u=m.forward?t:1-t, v=ease(u)
  const left=a.c.id, from=a.c.section, to=b.c.section
  const renderA=(p=a.pose,raw=false)=>draw(a,p,ms,raw)
  const renderB=(p=b.pose,raw=false)=>draw(b,p,ms,raw)
  const copy=(el,k)=>el.style.setProperty('--copy',k)
  if (a.c===b.c) {
    copy(from,1-ramp(t,.08,.39)+ramp(t,.61,.96))
    if (left==='art' && b.i===3) copy(from,1-ramp(u,0,.2)+ramp(u,.9,1))
    if (left==='art' && a.c.scene) {
      const sc=a.c.scene
      // The camera tips only after it has passed the last picture.
      const q=b.i===3 ? u<.44 ? mix(sc.qOf(a.i),.825,ease(u/.44)) : mix(.825,sc.skyQ,part(u,.44,1))
        : mix(sc.qOf(a.i),sc.qOf(b.i),v)
      renderA(q,true)
    } else renderA(mix(a.pose,b.pose,left==='games'?u:v))
    return
  }
  from.style.zIndex='2';to.style.zIndex='3'
  from.style.opacity=1
  copy(from,1-ramp(u,0,.22));copy(to,ramp(u,.74,1))
  const overlay=(start,end)=>{to.style.opacity=ramp(u,start,end)}
  if(!m.adjacent) {
    overlay(0,1)
    renderA();renderB()
    return
  }
  switch(left) {
    case 'home':
      renderA(u)
      overlay(.79,.99)
      to.style.transform='scale('+mix(.925,1,ramp(u,.74,1))+')'
      copy(to,ramp(u,.8,1))
      break
    case 'tv':
      from.style.transform='translateX('+(-18*v)+'%) scale('+(1+.21*v)+')'
      to.style.transform='translateX('+(20*(1-v))+'%) scale('+(1.17-.17*v)+')'
      to.style.clipPath='inset(0 0 0 '+(100*(1-v))+'%)'
      to.style.opacity=1
      copy(from,1-ramp(u,.08,.51));copy(to,ramp(u,.47,.98))
      break
    case 'music':
      overlay(.17,.58)
      from.style.transform='translateY('+(-67*v)+'%) scale('+(1+.18*v)+')'
      to.style.transform='translateY('+(55*(1-ramp(u,.06,.64)))+'%)'
      renderB(1.9*part(u,.24,1))
      break
    case 'film': {
      const dive=part(u,.28,.89)
      // Film publishes its screen corners to the arena on every frame.
      renderA(u<.28?mix(a.pose,5,ramp(u,0,.28)):5+6*dive)
      to.style.backgroundColor='transparent'
      renderB(u<.89?-2.5*(1-dive):b.pose*ramp(u,.89,1))
      overlay(.29,.4)
      break
    }
    case 'games': {
      // Two opaque pages share one edge, even in reverse. The last game
      // stays at its resting pose until its entire page has left the screen.
      const height=from.clientHeight, y=Math.round(height*v)
      renderA()
      renderB()
      copy(from,1);copy(to,1)
      to.style.opacity=1
      from.style.transform='translate3d(0,'+(-y)+'px,0)'
      to.style.transform='translate3d(0,'+(height-y)+'px,0)'
      break
    }
    case 'art': {
      // The gallery and the toy room share a frame of the garden. Hand off
      // there, before walking to the door, with no dissolve through the box.
      copy(from,1-ramp(u,0,.07))
      const join=.4
      const garden=a.c.scene?.gardenReady()
      if (!garden || !b.c.scene) {
        renderA();renderB();overlay(.08,.72)
      } else if (u<join) {
        to.style.opacity=0
        renderA(1+ease(u/join),true)
      } else {
        to.style.opacity=1
        renderB(mix(-.8,3.75,part(u,join,1)),true)
      }
      break
    }
    case 'toybox':
      if (u<.85) renderA()
      from.style.transform='scale('+(1+.45*v)+')'
      renderB()
      overlay(.19,.84)
      to.style.transform='scale('+(1.32-.32*v)+')'
      copy(to,ramp(u,.53,.97))
      break
    case 'machines': {
      renderA()
      from.style.transform='scale('+(1+v*.66)+')'
      overlay(.14,.49)
      const q=u<.48 ? mix(-1,-.8,u/.48) : mix(-.8,b.pose,ramp(u,.48,1))
      to.style.transform='scale('+mix(1.85,1,ramp(u,.17,.76))+')'
      if (u>.09) renderB(q)
      break
    }
    case 'agents': {
      // Pull out of the terminal, pan to the paper lantern, then open the book.
      const p=mix(a.pose,15.1,part(u,0,.63))
      if (u<.66) renderA(p)
      const q=u<.63 ? mix(-.96,0,part(u,.48,.63)) : b.pose*ramp(u,.63,1)
      if (u>.475) renderB(q)
      overlay(.48,.56)
      break
    }
    case 'learning': {
      // The desk and exploded house share a renderer. Transfer it at the
      // matching camera pose after the cover has closed.
      if (u<.51) renderA(mix(a.pose,10,part(u,0,.51)))
      else renderB(mix(-1,b.pose,part(u,.51,1)))
      to.style.opacity=u<.51?0:1
      break
    }
    case 'site':
      if (u<.64) renderA(mix(a.pose,.78,ramp(u,0,.51)))
      from.style.transform='translateY('+(-23*ramp(u,.34,.69))+'%) scale('+(1+1.25*ramp(u,.32,.68))+')'
      from.style.transformOrigin='65% 74%'
      if (u>.31) renderB(part(u,.34,1))
      overlay(.39,.63)
      copy(to,ramp(u,.79,1))
      break
    case 'projects':
      if (u<.71) renderA(1-ramp(u,0,.72))
      if (u>.30) renderB(-1+ramp(u,.36,1))
      to.style.transform='translateY('+(-42*(1-ramp(u,.31,.86)))+'%)'
      overlay(.35,.7)
      break
    case 'now':
      if (u<.5) renderA(v)
      else renderB(v)
      to.style.opacity=u<.5?0:1
      break
  }
}
