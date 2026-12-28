import {paper,oval,shape,wash,stroke,lerp,span,ease,clamp} from './paint.js'

// Laminate the wrinkles once. Heavy crimp at the welds, wider folds at the sides,
// and the faintest impression of the second layer through the middle.
export async function plastic(random,rest){
  const g=paper(840,900)
  g.translate(420,0)
  g.fillStyle=wash(g.createLinearGradient(-392,0,392,0),'#ac6600','#f8b300','#ffdb08','#ffec31','#ffe714','#ffdb04','#f0ad00','#a75500')
  g.fillRect(-420,0,840,900)
  for(let side of [-1,1]){
    g.save();g.scale(side,1)
    for(let i=0;i<145;i++){
      if(i%49===0)await rest()
      const y=random()>.46? random()*300:870-random()*60
      let x=395-Math.pow(random(),2)*350
      let end=x+(random()-.58)*Math.min(x,220)
      let d=(y<500?1:-1)*(80+random()*570), k=random()*36+1
      g.globalAlpha=(.035+Math.pow(x/400,3)*.21)*random()
      g.fillStyle=wash(g.createLinearGradient(x,y,end,y+d),i%3?'#fffbe0':'#783500','#fff40010')
      g.beginPath();g.moveTo(x-k,y);g.lineTo(end,y+d);g.lineTo(x+k,y);g.fill()
      g.beginPath();g.moveTo(x-k,y);g.lineTo(end,y+d);stroke(g,i%2?'#fffef6':'#cc7612',1+random()*5)
    }
    await rest()
    for(let i=0;i<100;i++){
      let x=310+random()*98,y=random()*860
      g.globalAlpha=.04+random()*.27
      g.beginPath();g.moveTo(x,y);g.lineTo(x-random()*48,y+80*random());g.lineTo(x+3,y+22)
      g.fillStyle=i%3?'#fffde1':'#943f05';g.fill()
    }
    g.restore()
  }
  g.globalAlpha=.5
  for(let y=824;y<854;y+=6){
    g.beginPath();g.moveTo(-395,y);g.bezierCurveTo(-230,y-6,120,y+13,390,y-5)
    stroke(g,y%4?'#ffed54':'#bf7900',2)
  }
  return g.canvas
}
function imprint(c,words,t) {
  const ink='#201314', n=words.filter(w=>t>=w[0]-.052).length
  c.fillStyle=ink
  c.textBaseline='alphabetic'
  // The paper always reserves the same space for every word.
  for(let [i,j,y,width,style] of [[0,3,422,605,'bold 87px serif'],[3,6,522,579,'bold 91px serif'],[6,8,701,615,'900 137px sans-serif']]){
    let phrase=words.slice(i,j).map(x=>x[2]).join(' ')+(i===3?'…':i===6?'.':'')
    if(i===6)phrase=phrase.toUpperCase()
    c.save();c.translate(0,y)
    c.font=style; c.textAlign='left'
    let len=c.measureText(phrase).width
    c.scale(width/len,1)
    const tokens=phrase.split(' ')
    for(let k=i;k<Math.min(j,n);k++){
      let prefix=k===i?'':tokens.slice(0,k-i).join(' ')+' '
      const x=-len/2+c.measureText(prefix).width
      const press=1-ease(-.052,.058,t-words[k][0])
      c.fillText(tokens[k-i],x,press*11)
    }
    c.restore()
  }
  if(n>=6){c.fillRect(-297,567,594,5);c.fillRect(-297,729,594,5)}
}
function face(c,t,flap,scan){
  const ink='#2a1914'
  c.save()
  c.translate(0,521)
  c.scale(1,.94+.04*flap)
  oval(c,0,0,210,210);stroke(c,ink,15)
  const y=-39+flap*12
  for(let z of [-1,1]){
    oval(c,66*z,y,20,55-39*flap,ink)
  }
  c.beginPath()
  const rise=78+flap*33-105*span(t,61,74,90,91)
  c.moveTo(-134,39);c.bezierCurveTo(-90,39+rise,90,39+rise,134,39)
  c.lineCap='round';stroke(c,ink,18)
  for(let z of [-1,1]){
    c.beginPath();c.moveTo(z*115,29);c.lineTo(z*150,49);stroke(c,ink,15)
  }
  c.restore()
  // Tiny black register bars, caught by the scanner.
  c.fillStyle=ink
  for(let i=0;i<30;i++) c.fillRect(-119+i*8,753,1.5+(i*i*2%7)*.86,i%7===0?35:30)
  if(scan>.01){
    c.fillStyle='rgba(254,39,17,'+scan+')'
    c.fillRect(-167,750+scan*41,334,7)
  }
}
// Coordinates in the cloth. The shoulders of the bag hang from the two grips.
export function sack(c,skin,words,t,grips,crinkle,scan,speak,heavy){
  let [a,b]=grips
  let f=crinkle*15
  c.save()
  let edge=new Path2D()
  edge.moveTo(-370,285)
  edge.quadraticCurveTo(-365,206,a.x-27,a.y+12)
  edge.quadraticCurveTo(a.x,a.y-27,a.x+29,a.y+11)
  edge.bezierCurveTo(a.x+11,120,-222,184,-190,234)
  edge.quadraticCurveTo(0,280+heavy*15,191,233)
  edge.bezierCurveTo(227,184,b.x-12,120,b.x-28,b.y+12)
  edge.quadraticCurveTo(b.x,b.y-26,b.x+29,b.y+12)
  edge.quadraticCurveTo(366,200,371,278)
  edge.lineTo(378+f,433);edge.lineTo(369-f,486);edge.lineTo(384,586)
  edge.quadraticCurveTo(366-f,741,390,844)
  edge.quadraticCurveTo(325,833,271,849)
  edge.quadraticCurveTo(-26,861+f,-292,849)
  edge.lineTo(-390,857);edge.lineTo(-374+f,734)
  edge.lineTo(-386,677);edge.lineTo(-368-f,541);edge.lineTo(-383,451);edge.closePath()
  c.save(); c.translate(13,21); c.fillStyle='#17070850'; c.fill(edge); c.restore()
  c.clip(edge)
  c.fillStyle='#ffd300';c.fillRect(-410,-120,820,1020)
  c.drawImage(skin,-420+crinkle*4,-12)
  for(let s of [-1,1]){
    const p=s<0?a:b
    c.save(); c.scale(s,1)
    let x=p.x*s
    for(let j=0;j<10;j++){
      let r=x-25+5*j,u=194+j*20
      c.beginPath();c.moveTo(r,p.y)
      c.quadraticCurveTo(x-8+10*j,178,u,275+(j%4)*69+f)
      c.quadraticCurveTo(x+13+10*j,174,r+8,p.y)
      c.fillStyle=wash(c.createLinearGradient(0,0,0,396),j%3?'#fff8afa1':'#803703b0','#fff00000')
      c.fill()
    }
    c.restore()
  }
  c.beginPath();c.moveTo(-250,195);c.quadraticCurveTo(0,343+f,250,195)
  stroke(c,'#fffb9673',6)
  c.beginPath();c.moveTo(-230,217);c.quadraticCurveTo(0,309+f,230,217)
  stroke(c,'#c1760070',3)
  c.save()
  const print=span(t,91.214,91.85,96.64,97.22)
  if(print>.01)imprint(c,words,t)
  if(print<.998){
    c.translate(0,794*print)
    c.scale(1,1-print)
    c.globalAlpha*=1-print*print
    face(c,t,crinkle,scan)
  }
  c.restore()
  c.restore()
}
