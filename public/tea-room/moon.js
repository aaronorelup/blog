// Run each simulator in its own document. The adapter supplied with the
// original tour takes over the camera and task clock once the lab is ready.
import { MACHINES } from 'scenes/machines-data.js'
import { createLive } from 'scenes/machines-live.js'
const $=s=>document.querySelector(s)
export function mount(host,options) {
  const holder=document.createElement('div')
  holder.className='simulator'
  const still=new Image()
  still.alt=''
  holder.append(still)
  host.append(holder)
  const modes=[...document.querySelectorAll('#xray button')]
  const vehicles=[...document.querySelectorAll('#vehicles button')]
  let live,active=false,which=0,mode=0,machine,failed=false
  const select=(list,n)=>list.forEach((el,i)=>el.setAttribute('aria-pressed',String(n===i)))
  function resize() {
    const w=innerWidth,h=innerHeight, small=w<=900
    const {cx,cy}=machine.liveCrop
    const s=Math.max(w/1600,(small?h*.52:h)/900)
    const box={left:(small?.5:.655)*w-cx*s,top:h*(small?.29:.46)-cy*s,W:1600*s,H:900*s}
    Object.assign(still.style,{left:box.left+'px',top:box.top+'px',width:box.W+'px',height:box.H+'px'})
    live?.place(box)
  }
  function message(){
    const ready=!!live?.shown
    modes.forEach(el=>el.disabled=!ready)
    $('#lab-hint').textContent=failed?'Open the full lab to explore this machine.':
      options.reduced?'Open the full lab to run the simulation.':ready?'Move your mouse to look around.':'Starting the simulation…'
    $('#xray').hidden=failed||options.reduced
    options.redraw()
  }
  function setMode(i) {
    mode=i
    live?.set(i===0?{}:which===0 ? i===1?{part:'BATTERY',mode:'cut'}:{part:'CRANE',mode:'isolate'} :
      i===1?{part:'HOPPER',mode:'cut'}:{part:'DRUMS',mode:'isolate'})
    select(modes,i)
    $('#job').textContent=[
      ['DRAY moves bags of lunar soil to shield a habitat. Watch the crane shift the load over a missing wheel.','Look through the deck at the battery that powers the rover.','The crane has to keep the bag balanced as it swings.'],
      ['MOLE-1 digs out a shelter, one scoop of Moon dust at a time.','Look inside the hopper as the machine fills it.','The two drums bite into the ground and lift the dust.']
    ][which][mode]
  }
  function show(i) {
    live?.dispose()
    live=null;failed=false
    select(vehicles,i)
    which=i;machine=MACHINES[i]
    still.src='/labs/tea-room/working/assets/img/'+machine.arrive
    if (!options.reduced) live=createLive(machine,holder,{
      nap:!active,lite:true,
      onReady(){message()},
      onFail(){failed=true;message()}
    })
    resize()
    setMode(0)
    message()
  }
  modes.forEach((el,i)=>el.onclick=()=>setMode(i))
  vehicles.forEach((el,i)=>el.onclick=()=>{if (i!==which||failed) show(i)})
  show(0)
  return {
    resize,
    frame(q,t,mouse) {
      if (active && live) {
        live.orbit(mouse.x*32+5*Math.sin(t*.42),-mouse.y*13)
        if (live.shown && modes[0].disabled) message()
      }
      return true
    },
    setActive(on){if(active===on)return;active=on;if (on) live?.wake();else live?.nap()},
    dispose(){live?.dispose();[...vehicles,...modes].forEach(el=>el.onclick=null)}
  }
}
