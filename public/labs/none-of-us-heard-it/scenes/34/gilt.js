import {paper,tau,wash,oval,shape,spot,stroke,lerp,ease} from './paint.js'

const bright='#ffe596', shade='#532407'
function gold(c,y,h) {
  return wash(c.createLinearGradient(0,y,0,y+h),'#8c490f','#ffdfa1','#d2902a','#6a360a','#ffca6a','#a04f0d','#552708')
}
function shell(c) {
  for(let s of [-1,1]) {
    c.save();c.scale(s,1)
    for(let i=0;i<4;i++){
      c.save();c.translate(5,-4);c.rotate(i*.44)
      const p=new Path2D('M0 13 C-2 -12 -36 -66 -2 -65 C32 -64 9 -26 0 13')
      c.fillStyle=gold(c,-71,81);c.fill(p);c.strokeStyle=shade;c.lineWidth=2;c.stroke(p)
      shape(c,'M-8 -53 Q-2 -12 0 4 Q3 -39 6 -55 Q0 -64 -8 -53',bright)
      c.restore()
    }
    c.restore()
  }
  oval(c,0,4,15,12,gold(c,-9,25));stroke(c,shade,1.6)
}
// rest: painted in portions, because the graphics chip also has a scene to show meanwhile
export async function buildFrame(rest){
  const c=paper(980,1280)
  c.translate(490,640)
  c.shadowColor='#14020ce6';c.shadowBlur=40;c.shadowOffsetX=14;c.shadowOffsetY=28
  oval(c,0,0,405,525,'#301508')
  c.shadowColor='transparent'
  const goldBand=wash(c.createLinearGradient(-360,-500,320,500),'#623209','#ffd378','#fff1bc','#b15b15','#ffda75','#723909','#eaac43','#6a290b')
  for(let [diff,color] of [[68,shade],[65,goldBand],[60,'#653008'],[57,goldBand],[50,'#7d3c0b'],[45,'#422006'],[42,'#b16619'],[38,goldBand],[18,'#6e2e04'],[14,bright],[11,'#9d500b'],[7,goldBand],[2,'#542400']]) {
    oval(c,0,0,342+diff,458+diff,color)
  }
  for(let i=0;i<136;i++){
    if(i%23===0)await rest()
    let a=i*tau/136, x=Math.sin(a),y=-Math.cos(a)
    c.save();c.translate(x*370,y*486);c.rotate(Math.atan2(x*486,-y*370))
    oval(c,0,2,7,10,'#713509')
    oval(c,-1,-1,7,9,gold(c,-12,25))
    oval(c,-2,-5,3,3,bright)
    c.restore()
  }
  for(let s of [-1,1]){
    await rest()
    c.save();c.scale(s,1)
    for(let side of [-1,1]){
      c.save();c.scale(1,side)
      c.beginPath();c.moveTo(1,-515);c.bezierCurveTo(134,-494,132,-569,198,-503)
      c.bezierCurveTo(241,-446,137,-442,162,-492)
      c.bezierCurveTo(182,-511,195,-469,169,-480)
      stroke(c,'#432107',19);stroke(c,goldBand,14);stroke(c,bright,3)
      for(let j=0;j<6;j++) {
        c.save();c.translate(50+16*j,-520-3*j);c.rotate(-.45+j*.22)
        shape(c,'M0 7 Q-9 -8 6 -31 Q26 -20 0 7',gold(c,-30,40))
        c.restore()
      }
      c.restore()
    }
    c.save();c.translate(399,0);c.rotate(-Math.PI*.5);c.scale(1.5,.74);shell(c);c.restore()
    c.restore()
  }
  await rest()
  c.save();c.translate(0,-510);c.scale(1.44,1.44);shell(c);c.restore()
  c.save();c.translate(0,517);c.scale(1.1,-1.1);shell(c);c.restore()
  await rest()
  oval(c,0,0,343,459,wash(c.createRadialGradient(-65,-117,0,0,0,492),'#b38850','#815527','#55301b','#241311','#0e0708'))
  for(let j=0;j<14;j++){
    oval(c,0,0,342-j*3,458-j*3);stroke(c,'#0c060425',4)
  }
  return c.canvas
}

// The previous scene becomes the enamel of a miniature in the alto's Order.
export function miniature(c,old,pin,w,h,q){
  if(!pin)return
  const a=ease(0,.42,q),b=ease(0,.26,q), {x,y,r}=pin
  c.save()
  c.translate(lerp(w/2,x,a),lerp(h/2,y,a))
  let rx=lerp(w*.714,r,a),ry=lerp(h*.714,r*1.52,a)
  oval(c,0,0,rx,ry)
  c.save();c.clip()
  const zoom=ease(0,.10,q)
  const s=Math.max(lerp(w,2*rx,zoom)/old.w,lerp(h,2*ry,zoom)/old.h)
  c.drawImage(old.image,-old.w*s/2,-old.h*s/2,old.w*s,old.h*s)
  if(b>.001){
    c.globalAlpha=.54*b
    oval(c,0,0,rx,ry,wash(c.createLinearGradient(-rx,-ry,rx,ry),'#fff4be','#ffffff26','#380c03'))
  }
  c.restore()
  let rim=Math.min(rx*.12,h*.023)
  oval(c,0,0,rx,ry)
  stroke(c,shade,rim*1.25)
  stroke(c,gold(c,-ry,ry*2),rim)
  stroke(c,'#fff6b899',rim*.23)
  const gleam=ease(.33,.406,q)*ease(.53,.406,q)
  if(gleam>.001){
    c.save()
    c.globalAlpha=gleam
    spot(c,-rx*.5,-ry*.62,r*3,'#fff7cdfc')
    c.restore()
  }
  c.restore()
}
