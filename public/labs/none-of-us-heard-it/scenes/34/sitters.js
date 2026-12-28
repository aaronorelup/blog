import {oval,wash,stroke,spot,clamp,ease,lerp,span} from './paint.js'
const eyes={
 A:[[344,273],[434,285],22,11],
 S:[[366,222],[433,226],21,12],
 T:[[344,267],[431,267],20,9],
 B:[[356,285],[426,284],15,6]
}
const wig=new Path2D('M198 343 Q237 403 293 392 L310 330 Q308 129 389 202 Q478 145 477 320 L499 395 L610 374 L626 0 L168 0 Z')
function glance(c,p,t){
  const [a,b,w,h]=eyes[p.key]
  let focus=span(t,94.05,94.215,96.15,96.26)
  let shut=span(t,93.97,94.07,94.095,94.2)+p.slump
  for(let [x,y] of [a,b]){
    c.save();c.translate(x,y)
    let d=p.gaze*(1-focus),r=h*(1-shut)
    oval(c,0,0,w+1,h+1,wash(c.createLinearGradient(0,-h,0,h),'#4b1c10','#bf8060','#f4ba86'))
    if(shut<.99){
      c.save()
      oval(c,0,0,w,r,wash(c.createLinearGradient(0,-h,0,h),'#783719','#fff1cb','#eab283'));c.clip()
      let dx=d*w*.47,dy=(1-focus)*h*.64
      oval(c,dx,dy,h*.99+1,h+1,'#431f0d')
      oval(c,dx,dy,h*.66,h*.9,'#170e0c')
      oval(c,dx-h*.36,dy-h*.43,h*.23,h*.23,'#fffceb')
      c.restore()
    }
    c.beginPath();c.moveTo(-w,1);c.quadraticCurveTo(-1,-2*r+7*shut,w,0);stroke(c,'#34110a',3)
    c.restore()
  }
}
function screenPoint(c,x,y,k){
  const m=c.getTransform()
  return {x:(m.a*x+m.c*y+m.e)/k,y:(m.b*x+m.d*y+m.f)/k,r:27*Math.hypot(m.a,m.b)/k}
}
export function sitter(c,frame,p,t,k,bare){
  const {key,side,x,y,s,lean,bow,slump,rot}=p
  c.save()
  c.translate(x,y); c.rotate(rot); c.scale(s,s)
  c.drawImage(frame,-490,-640)
  c.save()
  // The crown may clear the top rail but a coat never spills below the oval.
  oval(c,0,0,341,457)
  c.rect(-640,-780,1280,689)
  c.clip()
  c.translate(side*(lean*16+bow*12),447+slump*(key==='B'?184:138)+bow*30)
  c.rotate(side*(.07*lean+.089*bow)+(key==='B'?.24:-.18)*slump)
  const z=1+lean*.096
  c.scale(z,z-.132*bow-.063*slump)
  c.translate(-384,-948)
  const loose=key==='B'&&t>=175.045
  c.drawImage(loose?bare:p.photo,0,0)
  glance(c,p,t)
  p.shoulder=screenPoint(c,384+side*({A:217,B:230,S:192,T:214}[key]),{A:661,B:558,S:587,T:638}[key],k)
  if(key==='A')p.pin=screenPoint(c,529,842,k)
  if(loose)p.wig=screenPoint(c,392,213,k)
  c.restore()
  c.restore()
}

export function drop(c,p,t,H,W){
  const q=ease(175.045,176.05,t), z=p.wig.r/27
  const bounce=span(t,176.05,176.203,176.21,176.412)
  const x=lerp(p.wig.x,Math.max(W*.49,p.wig.x-z*798),q)
  const y=lerp(p.wig.y,.921*H-z*164,q)-z*(188*Math.sin(Math.PI*q)+44*bounce)
  c.save()
  c.globalAlpha=q
  oval(c,x,.927*H,z*253,z*44,'#10031186')
  c.restore()
  c.save();c.translate(x,y);c.rotate(p.rot+q*p.side*2.68-.15*bounce);c.scale(z,z)
  c.translate(-392,-213)
  c.globalAlpha=ease(0,.38,q)
  oval(c,391,205,132,123,wash(c.createLinearGradient(387,143,410,348),'#271715','#341f19','#8f664a','#ba9670'))
  stroke(c,'#68442a',5)
  for(let j=0;j<3;j++){
    c.beginPath()
    c.moveTo(300+j*9,285-j*7)
    c.quadraticCurveTo(390,354-j*5,478-j*8,283-j*7)
    stroke(c,j===1?'#f9dfae':'#522c19',4)
  }
  c.globalAlpha=1
  c.clip(wig);c.drawImage(p.photo,0,0)
  c.restore()
}
