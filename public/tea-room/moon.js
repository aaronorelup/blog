// Run each simulator in its own document. The adapter supplied with the
// original tour takes over the camera and task clock once the lab is ready.
import { MACHINES } from 'scenes/machines-data.js'
import { createLive } from 'scenes/machines-live.js'
const $=s=>document.querySelector(s)
const machines=[
  ...MACHINES,
  {
    key:'finch',name:'FINCH',stage:'st',cam:{az:-38,el:16},liveCrop:{cx:800,cy:424},
    present:(look,m)=>({...look,k:1,sub:m==='cut'?'BATTERY':m?'LEGS':null,mode:m==='cut'?'CUT':m?'ALONE':null})
  },
  {
    key:'loom',name:'LOOM',stage:'st',cam:{az:36,el:14},liveCrop:{cx:800,cy:450},
    present:(look,m)=>({...look,iso:null,section:m==='cut',plumb:m==='plumb'?1:0})
  },
  {
    key:'pawn',name:'PAWN',stage:'stage',lookFirst:true,cam:{az:282,el:19,d:2.95,sy:-35},liveCrop:{cx:800,cy:430},
    // The long trip between habitats crosses the frame in a single tick.
    // Track the base directly, without the console camera's lag.
    target:state=>[state.x+.04,.4,-.13],
    present:(look,m)=>({...look,focus:m==='isolate'?'arm':null,focusK:m==='isolate'?1:0,
      alone:m==='isolate',aloneK:m==='isolate'?1:0,section:m==='cut'})
  },
  {
    key:'lander',name:'Resupply 6',stage:'st',lookFirst:true,cam:{az:33,el:17,degrees:true},liveCrop:{cx:800,cy:455},
    present:(look,m)=>({...look,cut:m==='cut'?{engine:true}:{},ghost:m==='cut'?{bay:.6,legs:.6}:{},
      hide:m==='isolate'?{bay:true,engine:true}:{}})
  }
]
// Each view pairs one change on the real model with the reason to look.
const views={
  dray:[
    ['Whole','DRAY carries bags of lunar soil to shield a habitat. Watch the crane shift the load over a missing wheel.'],
    ['Cut away','Look through the deck at the battery that powers the rover.','BATTERY'],
    ['Isolate','The crane has to keep the bag balanced as it swings.','CRANE']
  ],
  mole1:[
    ['Whole','MOLE-1 digs out a shelter, one scoop of Moon dust at a time.'],
    ['Cut away','Look inside the hopper as the machine fills it.','HOPPER'],
    ['Isolate','The two drums bite into the ground and lift the dust.','DRUMS']
  ],
  finch:[
    ['Whole','FINCH lights the way through a tunnel. One bent leg is enough to trip this little scout.'],
    ['Cut away','Inside the shell, FINCH carries a battery between the four leg mounts.'],
    ['Legs','Watch how each foot has to land before the next can leave the ground.']
  ],
  loom:[
    ['Whole','LOOM prints a gate in 98 layers. Each pass slips by less than a millimetre. How far off will the top be?'],
    ['Cut away','Follow the material through the print head as LOOM lays down another layer.'],
    ['Plumb line','The line hangs straight down. By the last layer, the gate leans 2.01 degrees.',null,'plumb']
  ],
  pawn:[
    ['Whole','PAWN sets out thirteen mugs and one small cup. The hard part is getting the arm back out without knocking anything over.'],
    ['Cut away','Look inside PAWN as it rolls between the rack and the table.'],
    ['Arm','Follow the joints as PAWN reaches out, keeping the gripper level.']
  ],
  lander:[
    ['Whole','Resupply 6 lands upright at 1.5 metres per second. At seven, it tips over. The difference comes down to the legs.'],
    ['Engine','Look through the cargo bay to the engine and its tanks.'],
    ['Legs','The struts absorb the landing. Once they run out of travel, the lander can pivot on a foot.']
  ]
}
export function mount(host,options) {
  const holder=document.createElement('div')
  holder.className='simulator'
  const still=new Image()
  still.alt=''
  holder.append(still)
  host.append(holder)
  const modes=[...document.querySelectorAll('#xray button')]
  const vehicles=[...document.querySelectorAll('#vehicles button')]
  let live,active=false,which=0,machine,failed=false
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
    const [,detail,part,mode=['','cut','isolate'][i]]=views[machine.key][i]
    live?.set({part,mode})
    select(modes,i)
    $('#job').textContent=detail
  }
  function show(i) {
    live?.dispose()
    live=null;failed=false
    select(vehicles,i)
    which=i;machine=machines[i]
    modes.forEach((button,j)=>button.textContent=views[machine.key][j][0])
    still.src=machine.arrive?'/labs/tea-room/working/assets/img/'+machine.arrive:'./moon/'+machine.key+'.webp'
    if (!options.reduced) live=createLive({...machine,page:'/labs/teardown/'+machine.key+'/'},holder,{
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
