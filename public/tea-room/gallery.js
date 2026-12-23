// Reuse the garden gallery's camera, then tilt from the high sky into
// the same set, at the same height and time, as the toy room's opening.
import { mount as grove } from 'scenes/art-scene.js'
import { makeGarden } from 'scenes/toybox-garden.js'
import { H0_TALL, skyUpLayout } from 'scenes/join.js'
import { images } from './collections.js'

export function mount(host,options) {
  host.innerHTML='<div class="ar-world"></div><div class="ar-sheet" hidden><div class="ar-skyup"></div><div class="ar-sky"></div><div class="ar-garden"></div></div>'
  const world=host.querySelector('.ar-world')
  const scene=grove(world,{...options,shortWalk:true})
  const sheet=host.querySelector('.ar-sheet')
  const night=host.querySelector('.ar-skyup')
  const sky=host.querySelector('.ar-sky')
  const garden=makeGarden(sky,host.querySelector('.ar-garden'),images,true)
  const stars=options.section.querySelector('#constellation')
  const skyQ=.985
  let w,h,nightH,startY,laid=false,approach=0
  function layout() {
    w=host.clientWidth;h=host.clientHeight
    scene.resize()
    nightH=skyUpLayout(night,h,world.querySelector('.gg-stars').style.backgroundImage)
    laid=false

    arrange()
  }
  function arrange() {
    const lanterns=[...stars.children]
    for (const lantern of lanterns) lantern.querySelector('img').loading='eager'
    // Stagger the lanterns on arcs at different depths. Leave a break in
    // the upper arc for the moon. Their shared origin follows the horizon.
    const tall=w<=900
    const candy=options.section.classList.contains('candy-sky')
    const rows=candy ? (tall?5:3) : Math.max(2,Math.ceil(lanterns.length/(tall?4:7)))
    let index=0
    for (let r=0;r<rows;r++) {
      const count=Math.round((lanterns.length-index)/(rows-r))
      const gap=!tall && r===0 && count>=4
      const columns=count+(gap?1.6:0)
      for(let i=0;i<count;i++) {
        const b=lanterns[index++]
        const split=Math.round(count*.64)
        const x=!gap ? (.5+i)/columns
          : i<split ? .54*(i+.5)/split : .75+.25*(i-split+.5)/(count-split)
        const roll=Math.sin(4.6*index)
        const depth=.81+.16*r/(rows-1)+.085*Math.cos(2.4*index)
        b.style.cssText=[
          'left:'+(100*x+roll*3/columns)+'%',
          'top:'+(100*(r+.5+(candy ? .075 : .14)*Math.cos(x*7+r*2.65))/rows)+'%',
          'width:'+(89/columns)+'%', 'height:'+(78/rows)+'%',
          '--dist:'+depth,'--roll:'+roll*7+'deg','--speed:'+(5+index%5)+'s','--when:'+(-index*1.36)+'s'
        ].join(';')
      }
    }
  }
  stars.addEventListener('rearrange',arrange)
  // At close range the hero uses the same projected frame as the canvas,
  // letting each original Wallpaper Breaker layer respond to the pointer.
  const panels=[...world.querySelectorAll('.gg-frame')].slice(0,2).map((frame,i)=>{
    const host=document.createElement('div')
    host.className='paper-layers'
    frame.insertBefore(host,frame.querySelector('.gg-dim'))
    return {host,id:options.pictures[i].motion}
  })
  let active=false, mountWallpaper, current=null
  if (!options.reduced) options.load(()=>import('./art/wallpapers.js')).then(api=>{
    mountWallpaper=api.mountWallpaper
    options.redraw()
  }).catch(()=>{})
  function display(next) {
    if (current===next || !mountWallpaper) return
    current?.release()
    current=next
    if (next) next.release=mountWallpaper(next.host,next.id)
  }
  function setActive(on) {
    active=on
    if (!active) display(null)
    scene.setActive(on)
  }
  function dispose() {
    display(null)
    stars.removeEventListener('rearrange',arrange)
    scene.dispose()
  }
  function frame(q,time,mouse) {
    const k=scene.kOf(q)
    display(active && k>-.47 && k<1.47 ? panels[Math.round(k)] : null)
    const down=Math.max(0,q-1)
    sheet.hidden=!down
    let lift=0
    if (down && garden.whole()) {
      if (!laid) garden.layout(w,h)
      const initial=w/h<.9?H0_TALL:0
      if (!laid) garden.draw(initial,time)
      if (!laid) {
        const top=Math.round(sky.querySelector('img').getBoundingClientRect().top-sky.getBoundingClientRect().top)
        night.style.transform='translateY('+(top-nightH+2)+'px)'
        startY=h*1.02+nightH-top
        laid=true
      }
      garden.draw(initial+(1-initial)*approach,time)
      lift=down*startY
      sheet.style.transform='translate3d(0,'+(startY-lift)+'px,0)'
    }
    const {skyOffset}=scene.frame(Math.min(q,skyQ),time,mouse,lift)
    stars.style.transform='translate3d(0,'+skyOffset+'px,0)'
    stars.hidden=skyOffset < -h
    stars.inert=skyOffset < -1
    return scene.whole()
  }
  return {...scene,dispose,setActive,approach:p=>{approach=p},qOf:i=>i<0 ? .055 : scene.qOf(i),skyQ,frame,resize:layout,gardenReady:garden.whole}
}
