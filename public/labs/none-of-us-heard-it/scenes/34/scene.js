import {sack,plastic} from './carrier.js'
import {oval,wash,spot,clamp,lerp,span,ease} from './paint.js'
import {buildFrame,miniature} from './gilt.js'
import {sitter,drop} from './sitters.js'
import {arm,tailor} from './gesture.js'
import {choreography} from './music.js'
export const arrives='own'

function stage(people,W,H,t,speak,beat){
  const portrait=ease(1.88,.97,W/H),second=ease(3.36,4.34,t),group=ease(10.6,14.8,t)
  const manager=span(t,75,76.5,82.75,84)
  const late=ease(96.22,98,t)
  const finale=ease(172.81,174.5,t)
  const fan=span(t,30,32,37,39)+span(t,55,58,64,67)+span(t,108,110,114,116)+span(t,138,140,144,146)
  const court=span(t,38.25,40,46,48)+span(t,82.5,84,90,91)+span(t,116,118,126,127)
  const march=span(t,63,65,74,76)+span(t,154,156,163,165)
  const sway=span(t,19,21,31,33)+span(t,47,49,56,58)+span(t,110,112,124,126)
  for(let p of people){
    let {key,i,side,slump,solo}=p,outer=i===0||i===3
    const tall=ease(1.31,.81,W/H)
    const stagger=outer?1:-1
    const wave=Math.sin(beat*Math.PI*.5-i*1.25)
    let across=[.132,.363,.637,.868][i]
    let x=lerp(across,side>0?.216:.784,portrait)
    let y=lerp(.486+stagger*(.053+.046*late),outer?.775:.269,portrait)
    let s=lerp(Math.min(.78*H,.31*W),Math.min(.427*H,.569*W),portrait)
    if(!outer){
      x=lerp(side>0?lerp(.34,.236,second):.764,x,group)
      s=lerp(lerp(.92,.78,second)*Math.min(H,W*lerp(1.17,.817,second)),s,group)
      y=lerp(lerp(.49-.12*portrait,.326,second*portrait),y,group)
    }
    let entry=ease(({T:11.05,B:15.03,S:3.06,A:-2}[key]),{T:12.05,B:16.04,S:4.04,A:-1}[key],t)
    x-=(1-entry)*side*.61
    p.hidden=entry===0
    const play=(1-portrait)*(1-speak)
    const featured=solo*play*group
    x+=play*side*(fan*(outer?.013:-.048)+court*(outer?-.009:-.035))
    y+=play*((outer?court*.043-fan*.084:-court*.043-fan*.024)+march*(i-1.5)*.072)
    y+=featured*(outer?-.042:.016)
    s*=1+play*(outer?-court*.10:-fan*.018)+featured*.083
    p.rot+=play*(side*(.102*fan-.074*court)+march*.075)
    let swell=(.083*solo+.038*p.lean)*(1-.55*portrait)
    y+=(sway*.076*wave+late*(.028*wave-.03*p.kick))*(1-.55*portrait)
    if(key==='B'){
      x-=manager*(.052-.064*portrait)
      s*=1+manager*(.177-.092*portrait);y-=manager*(.056-.06*portrait)
    }else if(manager){
      x-=manager*.033;s*=1-manager*.18
    }
    let sx=lerp([.117,.302,.698,.883][i],[.141,.367,.633,.859][i],portrait)
    let sy=lerp(outer?.52:.325,outer?.315:.208,portrait)+tall*.018
    let sh=lerp(Math.min(H*.65,W*.245),Math.min(H*.315,W*.37),portrait)
    p.x=W*lerp(x,sx,speak)
    p.y=H*lerp(y+.043*slump,sy+.019,speak)
    const insist=span(t,94.58,94.74,95.8,96.17)+.63*span(t,94.89,95.06,95.9,96.156)
    p.lean+=insist*.47
    p.rot+=insist*side*.018
    if(W<550&&H<440&&!outer){
      const nudge=(1-group)*.08+(key==='A'?.041:0)
      p.y+=H*nudge*(1-speak)
    }
    p.s=lerp(s*(1+swell-.055*finale),sh,speak)/1120
    if(W<550&&p.x<124) p.y=Math.max(p.y,66+216*p.s)
    else if(W>=550&&H>=450) p.y=Math.max(p.y,520*p.s)
  }
}

function carrier(N,people,W,H,t,beat,speak){
  const lone=1-ease(3.42,4.58,t),mobile=ease(1.76,.92,W/H)
  const bustle=span(t,96.28,98,171,172.2),tangle=span(t,127,133,158.5,164)
  const up=span(t,119,123,125.71,126.8)
  let crease=clamp(N.hit('bag',t,.136)+1.28*N.hit('bag/prop',t,.24))
  const tilt=people[1].flick-people[2].flick
  const turn=.064*Math.sin(beat*1.57)+bustle*.157*Math.cos(beat*1.52)
  const jump=N.hit('drawer-kick',t,.21)+N.hit('drawer',t,.11)*.62
  const scoop=ease(172.927,174.54,t)
  const big=span(t,83,87.5,89.4,90.54)
  let bw=Math.min(lerp(.407,.31,mobile)*H,W*.35)*(1+big*.25+.22*lone-.13*up+.044*crease)
  let bh=bw*1.117
  bw=lerp(bw,Math.min(W*.84,H*.78),speak)
  bh=lerp(bh,Math.min(bw*1.12,.599*H),speak)
  const angle=(turn+.065*tilt+.055*crease)*(1-.35*mobile)*(1-speak)-.36*scoop
  const x=W*(.5+lone*.184+(1-speak)*(.062*bustle+.028)*Math.sin(beat*.75)*Math.min(1,H/W*1.5))+.15*W*scoop
  let y=Math.min(.933*H-bh,H*(.482-.18*up-.067*jump-.046*Math.abs(tilt)))
  y=lerp(y,(.57+.104*lone)*H-bh*.54,mobile)
  y=lerp(y,.955*H-bh,speak)+Math.max(960*(W<550),H*1.45)*scoop
  let grips=[-1,1].map((side,j)=>({
    x:side*lerp(214-lone*193-crease*24,265-106*mobile,speak),
    y:(1-speak)*(-people[1+j].flick*40-people[1+j].pitch*24+16)
  }))
  grips[1].y=lerp(grips[1].y,grips[0].y+6,lone)
  const toStage=(u,v)=>({x:x+Math.cos(angle)*bw*u/780-Math.sin(angle)*bh*v/854,
    y:y+Math.sin(angle)*bw*u/780+Math.cos(angle)*bh*v/854})
  return {x,y,bw,bh,grips,toStage,angle,bustle,tangle,crease,scoop,mobile}
}

function reach(c,sheet,p,b,t,speak,H,W,click,layer){
  const {i,side,s,slump,glow}=p
  const {toStage,grips,tangle,mobile}=b
  let outer=i===0||i===3
  let scale=s*(.55+.045*p.lean+.067*p.flick)*(1-.107*speak-.11*mobile)
  let angle=.083-.47*p.pitch-.35*p.flick-.1*p.bow+.09*click
  let target={x:p.x+side*s*(546+120*p.lean),y:p.y+s*(118-140*p.flick-125*p.pitch+77*p.bow)}
  let g=grips[+(side<0)],cross=span(t,129,134,137.9,139)+span(t,146,150,155,156.3)+span(t,159,162,166,168)
  let grip=toStage(g.x*(1-2*cross),g.y+22)
  let amount=outer?clamp(tangle*(.77-.34*mobile)+(1-.44*mobile)*span(t,111,113,115,116)+.19*p.solo):1
  if(outer){
    amount*=1-speak
    target.x+=side*s*164*speak
    target.x=lerp(target.x,p.x+side*360*s,mobile)
    target.y+=s*54
    grip=toStage(-side*lerp(218,292,mobile),lerp(315+140*p.pitch,788+67*p.pitch,mobile))
  }
  if(i===2)amount*=ease(3.43,3.91,t)
  amount*=1-ease(172.927,173.165,t)
  target.x=lerp(target.x,grip.x,amount)
  target.y=lerp(target.y,grip.y,amount)
  if(outer){
    const lower=mobile*(1-speak)*amount
    target.y=lerp(target.y,Math.max(target.y,p.y+108*s),clamp(lower*2.6))
    target.x+=lower*s*234*side
  }
  target.y=lerp(target.y,p.y+s*439,slump)
  target.x=lerp(target.x,p.x+side*s*355,slump)
  const pose=outer?(p.solo>.5||glow>.05?'point':'offer'):speak>.5?'pinch':'point'
  if(!outer)angle-=.36*p.bow
  if(outer)angle=lerp(angle,-.51,mobile*amount)
  angle=lerp(Math.max(outer?-.77:-.61,angle),outer?-.19:.42,speak)+1.13*slump
  arm(c,sheet,p,target,angle,pose,scale,glow,1-.5*slump,layer)
}

export default async function scene({kit,size}){
  const N=await kit.notes(), c=kit.canvas('2d')
  const [wall,A,S,T,B,bare,hands]=await Promise.all([
    'velvet.webp','alto.webp','soprano.webp','tenor.webp','bass.webp','bass-bare.webp','hands-revised.webp'
  ].map(k=>kit.picture(k)))
  const photos={A,S,T,B}, frame=await buildFrame(kit.breathe),players=choreography(N)
  await kit.breathe()
  const sleeves={guest:tailor('guest')}
  await kit.breathe()
  const skin=await plastic(kit.random(337),kit.breathe), words=N.lines[0].words
  // one large picture per frame for the graphics chip: the scene before this one is playing
  await kit.breathe()
  const {width,height}=c.canvas
  for(const p of [wall,A,S,T,B,bare])if(p.here){c.drawImage(p.image,0,0,width,height);await kit.breathe()}
  for(const k in photos)if(photos[k].here){sleeves[k]=tailor(k,photos[k].image);await kit.breathe()}
  // one picture in pieces: playing takes them all at once, loading one per frame
  function* pieces(f){
    c.setTransform(size.k,0,0,size.k,0,0)
    const {w,h,k}=size,t=f.t,W=f.safe.w,H=f.safe.h,beat=N.beat(t)
    c.clearRect(0,0,w+2/k,h+2/k)
    const speak=span(t,90.18,91.91,96.52,97.65)
    const scan=N.hit('scanner',t,.16),click=N.hit('trigger',t,.076)
    const people=players(t)
    const b=carrier(N,people,W,H,t,beat,speak)
    stage(people,W,H,t,speak,beat)
    c.drawImage(wall.image,0,0,w,h)
    c.fillStyle=wash(c.createRadialGradient(W/2,H*.4,.1*H,W/2,H*.4,Math.hypot(W,H)*.58),'#fd963224','#28081112','#09000ad1')
    c.fillRect(0,0,w,h)
    yield
    const actors=people.filter(p=>!p.hidden)
    const leader=actors.find(p=>p.solo>.5)
    for(let p of actors)p.gaze=leader&&p!==leader?clamp((leader.x-p.x)*4/W,-1,1):p.side
    for(let p of actors)if(p.solo>.01){
      c.globalAlpha=.46*p.solo
      spot(c,p.x,p.y,p.s*770,'#ffb357a8')
    }
    c.globalAlpha=1
    for(let p of actors){
      p.photo=photos[p.key].image
      p.sleeve=sleeves[p.key]??=tailor(p.key,p.photo)
      sitter(c,frame,p,t,k,bare.image)
      yield
    }
    if(f.enter>=.42&&people[1].slump<.03){
      const a=people[1]
      c.save();oval(c,a.x,a.y,341*a.s,457*a.s);c.clip();miniature(c,kit.before(),a.pin,w,h,f.enter);c.restore()
    }
    const sheet=hands.image
    for(let p of actors){
      reach(c,sheet,p,b,t,speak,H,W,click,p.i===1||p.i===2?'arm':'both')
      yield
    }
    c.save();c.translate(b.x,b.y);c.rotate(b.angle);c.scale(b.bw/780,b.bh/854)
    sack(c,skin,words,t,b.grips,b.crease,scan,speak,b.tangle)
    c.restore()
    yield
    for(let p of actors)if(p.i===1||p.i===2)reach(c,sheet,p,b,t,speak,H,W,click,'hand')
    yield
    if(t>172.16&&t<174.6){
      const target=b.toStage(4,240),extend=ease(172.16,172.927,t)
      target.y=lerp(h*1.4,target.y,extend)
      arm(c,sheet,{key:'guest',sleeve:sleeves.guest,side:-1,shoulder:{x:W*.92,y:h*1.4}},target,-1.09,t<172.927?'pinch':'fist',Math.min(W,H)*.00097,0,.38)
    }
    if(people[3].wig)drop(c,people[3],t,H,W)
    const curtain=ease(173.42,176.75,t)
    if(curtain>0){
      c.save()
      c.globalAlpha=.61*curtain
      c.fillStyle=wash(c.createRadialGradient(W*.72,H*.63,0,W*.73,H*.67,Math.max(W*.77,H*.85)),'#28110a22','#21061586','#100316')
      c.fillRect(0,0,w,h)
      c.restore()
    }
    if(f.enter<.42)miniature(c,kit.before(),people[1].pin,w,h,f.enter)
  }
  // the first picture once behind the scene that is playing, or its frame waits for all of this one
  if(Object.values(photos).every(p=>p.here)&&hands.here)
    for(const _ of pieces({t:40.05,enter:0,safe:{w:size.w,h:size.h}}))await kit.breathe()
  c.clearRect(0,0,width,height)
  return {draw(f){for(const _ of pieces(f));}}
}
