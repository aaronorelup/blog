// Reuse the garden gallery's camera, then tilt from the high sky into
// the same set, at the same height and time, as the toy room's opening.
import { mount as grove } from 'scenes/art-scene.js'
import { makeGarden } from 'scenes/toybox-garden.js'
import { TILT_LOW, H0_TALL, skyUpLayout } from 'scenes/join.js'
import { images } from './collections.js'

export function mount(host,options) {
  host.innerHTML='<div class="ar-world"></div><div class="ar-sheet" hidden><div class="ar-skyup"></div><div class="ar-sky"></div><div class="ar-garden"></div></div>'
  const world=host.querySelector('.ar-world')
  const scene=grove(world,{...options,shortWalk:true})
  const sheet=host.querySelector('.ar-sheet')
  const night=host.querySelector('.ar-skyup')
  const sky=host.querySelector('.ar-sky')
  const garden=makeGarden(sky,host.querySelector('.ar-garden'),images)
  const stars=options.section.querySelector('#constellation')
  const lanterns=[...stars.children]
  for (const lantern of lanterns) lantern.querySelector('img').loading='eager'
  const skyQ=.985
  let w,h,nightH,startY,laid=false
  function layout() {
    w=host.clientWidth;h=host.clientHeight
    scene.resize()
    nightH=skyUpLayout(night,h,world.querySelector('.gg-stars').style.backgroundImage)
    laid=false

    // Stagger the lanterns on arcs at different depths. Leave a break in
    // the upper arc for the moon. Their shared origin follows the horizon.
    const tall=w<=900
    const rows=Math.max(2,Math.ceil(lanterns.length/(tall?4:7)))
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
          'top:'+(100*(r+.5+.14*Math.cos(x*7+r*2.65))/rows)+'%',
          'width:'+(89/columns)+'%', 'height:'+(78/rows)+'%',
          '--dist:'+depth,'--roll:'+roll*7+'deg','--speed:'+(5+index%5)+'s','--when:'+(-index*1.36)+'s'
        ].join(';')
      }
    }
  }
  function frame(q,time,mouse) {
    const down=Math.max(0,q-1)
    sheet.hidden=!down
    let lift=0
    if (down && garden.whole()) {
      if (!laid) garden.layout(w,h)
      garden.draw(w/h<.9?H0_TALL:0,time)
      if (!laid) {
        const top=Math.round(sky.querySelector('img').getBoundingClientRect().top-sky.getBoundingClientRect().top)
        night.style.transform='translateY('+(top-nightH+2)+'px)'
        startY=h*1.02+nightH-top
        laid=true
      }
      lift=down*(startY-h*TILT_LOW)
      sheet.style.transform='translate3d(0,'+(startY-lift)+'px,0)'
    }
    const {skyOffset}=scene.frame(Math.min(q,skyQ),time,mouse,lift)
    stars.style.transform='translate3d(0,'+skyOffset+'px,0)'
    stars.hidden=skyOffset < -h
    stars.inert=skyOffset < -1
    return scene.whole()
  }
  return {...scene,skyQ,frame,resize:layout,gardenReady:garden.whole}
}
