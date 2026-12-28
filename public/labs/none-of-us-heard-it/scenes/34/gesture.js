import {wash,oval,shape,spot,lerp,clamp,paper} from './paint.js'

const glove={
  point:[24,115,540,324,96,313,518,162,227,227],
  offer:[630,150,574,277,695,290,1160,228,854,284],
  pinch:[34,575,438,385,130,860,428,710,244,768],
  fist:[640,612,473,290,740,762,1040,771,978,768]
}
const silk={
  A:['#081416','#063033','#087276','#3caaa4','#064045','#07181e'],
  S:['#270d17','#751614','#ce3c1c','#fc7c44','#8f1d0d','#320a11'],
  T:['#040b20','#0d1a39','#204b78','#4c78a4','#182b56','#0b101e'],
  B:['#220a18','#500621','#921938','#be3352','#5e0b27','#2a1119'],
  guest:['#130c19','#312038','#72465b','#bc8066','#703845','#281326']
}
// Use a strip of each portrait's own sleeve over both halves of the joint.
const swatch={A:[111,699,84,231],B:[95,605,92,237],S:[162,612,75,246],T:[109,682,80,247]}
function cloth(key,cuff,photo){
  const c=paper(348,224)
  c.translate(25,112)
  const col=silk[key]
  const silkPath=new Path2D('M0 -82 Q-27 -3 0 78 Q55 102 119 88 L150 94 Q212 73 305 76 L310 -77 Q272 -87 208 -73 L145 -95 L128 -82 Q42 -111 0 -82')
  c.fillStyle=wash(c.createLinearGradient(0,103,0,-90),...col)
  c.fill(silkPath)
  c.clip(silkPath)
  shape(c,'M0 -82 Q90 -73 136 -31 L77 -71 Q148 -80 225 -27 Q185 -50 182 -81 L122 -94 Z','#ffe29824')
  shape(c,'M-10 35 Q52 -31 116 -55 Q69 -16 32 28 L60 9 L38 45 L92 11 Q33 79 -5 88 Z','#17061059')
  for(let j=0;j<8;j++){
    const x=j*36
    c.save();c.translate(x,0);c.scale(1,j%3?1:-1)
    shape(c,'M12 -109 Q42 -66 92 20 Q48 -40 26 -49 L56 38 Z',j%3?'#1102083d':'#0c011154')
    shape(c,'M0 -110 Q19 -48 54 28 L12 -90 Z',j%3?'#ffc87128':'#ffee9840')
    c.restore()
  }
  if(photo){
    c.save()
    c.globalAlpha=.76
    c.translate(-26,106);c.rotate(-Math.PI/2)
    c.drawImage(photo,...swatch[key],0,0,212,360)
    c.restore()
  }
  if(cuff){
    let g=wash(c.createLinearGradient(0,91,0,-79),'#421816','#ffc562','#8b440c','#fff1ba','#d88637','#67320c')
    c.fillStyle=g
    for(let x of [208,220,274,296])c.fillRect(x,-105,x===220?12:5,210)
    for(let y=-65;y<75;y+=27)oval(c,252,y,8,10,g)
  }
  return c.canvas
}
export function tailor(key,photo){
  return [cloth(key,false,photo),cloth(key,true,photo)]
}
function brocade(c,base,end,r,image){
  const dx=end.x-base.x,dy=end.y-base.y,l=Math.hypot(dx,dy)
  c.save();c.translate(base.x,base.y);c.rotate(Math.atan2(dy,dx));c.scale(l/300,r/100)
  c.drawImage(image,-25,-112)
  c.restore()
}
function ring(c,x,y,glow){
  if(glow<=.015)return
  c.save()
  c.globalAlpha*=glow
  spot(c,x,y,223,'#ff0014fa')
  oval(c,x,y,23,23,'#ff0511')
  c.translate(x,y);c.rotate(.28+glow*.57)
  let size=glow*1.5+.2
  c.scale(size,size)
  shape(c,'M0 -105 L9 -9 L178 0 L9 9 L0 105 L-9 9 L-178 0 L-9 -9Z','#fff6cf')
  c.restore()
}

export function arm(c,sheet,person,p,angle,mode,scale,glow,bend=1,layer='both'){
  let [x,y,w,h,wx,wy,tx,ty,rx,ry]=glove[mode]
  let {side,key,shoulder:a}=person,dx=(tx-wx)*scale,dy=(ty-wy)*scale
  const turn=angle-Math.atan2(dy,dx)
  let len=Math.hypot(dx,dy)
  const wrist={x:p.x-side*len*Math.cos(angle),y:p.y-len*Math.sin(angle)}
  const r=scale*126,reach=side*(wrist.x-a.x)
  const elbow={x:lerp(a.x,wrist.x,.39)+side*clamp((1.5-reach/r)*.35,-.13,1.03)*r,
    y:Math.max(a.y,wrist.y)+r*1.81*bend}
  if(layer!=='hand'){
    for(let joint of [a,elbow]){
      const {x,y}=joint
      oval(c,x+r*.22,y+r*.23,r*1.08,r*1.08,'#1005094d')
      oval(c,x,y,r,r,wash(c.createRadialGradient(x-r*.26,y-r*.32,r*.09,x,y,r),silk[key][2],silk[key][1],silk[key][1],silk[key][0]))
    }
    brocade(c,a,elbow,r*1.14,person.sleeve[0])
    brocade(c,elbow,wrist,r*1.09,person.sleeve[1])
  }
  if(layer==='arm')return
  c.save(); c.translate(wrist.x,wrist.y);c.scale(side*scale,scale);c.rotate(turn);c.translate(-wx,-wy)
  c.drawImage(sheet,x,y,w,h,x,y,w,h)
  if(mode==='offer'||mode==='pinch'){
    oval(c,rx,ry,28,32,'#652707')
    oval(c,rx,ry,26,29,wash(c.createLinearGradient(rx-12,ry-24,rx+2,ry+26),'#8d5612','#fff4a9','#a05b18'))
    oval(c,rx,ry,18,22,'#770215')
    oval(c,rx-6,ry-10,5,7,'#ffcfb7')
  }
  ring(c,rx,ry,glow)
  c.restore()
}
