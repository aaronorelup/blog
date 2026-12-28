import {pen} from './hand.js';
import {ease,mix,sat,steps,stance,brushAt,way} from './steps.js';

export const arrives = 'own';
const tau=Math.PI*2, rad=tau/360;
const rect={
 boot:[159,14,212,553], broom:[605,36,500,513], pan:[1230,10,388,541],
 gold:[190,622,151,438], blue:[770,620,173,473], mud:[1339,622,168,470]
};
function surface(w,h){
 const a=document.createElement('canvas'); a.width=w;a.height=h;
 return a.getContext('2d');
}
function spot(color){
 const u=surface(192,192),r=u.createRadialGradient(96,96,0,96,96,96);
 r.addColorStop(0,color+'ef');r.addColorStop(.4,color+'6c');r.addColorStop(1,color+'00');
 u.fillStyle=r;u.fillRect(0,0,192,192);return u.canvas;
}
function pieces(sheet){
 const out={};
 for (const [k,[x,y,w,h]] of Object.entries({...rect,chip:rect.mud})) {
   const u=surface(w,h);
   u.drawImage(sheet.image,x,y,w,h,0,0,w,h);
   if(k==='chip'){
     // One broken lug, always on the outside of the left heel.
     u.globalCompositeOperation='destination-out';u.fill(new Path2D('M-1 367 L43 374 L40 394 L78 400 L65 474 L-1 474Z'));
   }
   out[k]=u.canvas;
   const s=surface(w,h);s.drawImage(u.canvas,0,0);s.globalCompositeOperation='source-in';
   s.fillStyle='#010d10';s.fillRect(0,0,w,h);out[k+'Dark']=s.canvas;
 }
 return out;
}

export default async function scene({kit,size}) {
 const [N,floor,sheet]=await Promise.all([kit.notes(),kit.picture('parquet.webp'),kit.picture('dance-sheet.webp')]);
 const c=kit.canvas('2d',{alpha:false}), rng=kit.random(3307);
 const art=pieces(sheet), choreography=steps(N);
 const lettering=pen(N.lines.flatMap(l=>l.words.map(w=>w[2])),rng);
 const light={gold:spot('#ffb53e'),blue:spot('#24cbff'),dim:spot('#001310'),dust:spot('#ffdf94')};
 const mote=Array.from({length:82},()=>[rng(),rng(),rng(),rng()]);
 // Velvet arcs where the wood has just been wiped. Sample the path, not
 // the last frame, so backing up also puts the dust back on the boards.
 function wax(t) {
   const power=ease(96,95,t)+ease(112.8,114.2,t)*ease(176.6,175,t);
   if(!power)return;
   c.save(); c.lineCap='round'; c.lineJoin='round';
   for(let layer=0;layer<3;layer++){
     const p=new Path2D();
     for(let j=0;j<=10;j++){
       const [u,v]=brushAt(t-(layer*10+j)*.077);
       if(j)p.lineTo(X*u,Y*v);else p.moveTo(X*u,Y*v);
     }
     c.globalAlpha=power*(.35-.096*layer);
     c.strokeStyle='#001b1c';c.lineWidth=V*.166;c.stroke(p);
     for(let j=0;j<9;j++){
       c.save();
       c.translate(V*(j-4)*.015,-V*(j-4)*.011);
       c.strokeStyle=j%3?'#d5dbc940':'#ffca7250';
       c.lineWidth=V*(.0013+.002*mote[j][1]);c.stroke(p); c.restore();
     }
   }
   c.restore();
 }
 const finalVoice=[...N.parts.first_alto,...N.parts.first_reed].filter(a=>a[0]>197).sort((a,b)=>a[0]-b[0]);
 const leaving=[N.next('bass',192).t,N.last('hats',194).t,N.next('first_slide',194).t,N.last('bass',196).t,
                ...finalVoice.map(n=>n[0]),200.61,201.3,202.05,202.86,203.67];
 let X,Y,V,phone;
 const hit=(part,t,f=.18)=>N.hit(part,t,f);
 function stamp(key,h,flip=false,x=0,y=0) {
   const pic=art[key],w=h*pic.width/pic.height;
   if(flip)c.scale(-1,1);
   c.drawImage(pic,x-w/2,y-h/2,w,h);
   if(flip)c.scale(-1,1);
 }
 function glow(key,x,y,w,h,p) {
   if(p<=0)return;
   c.save();c.globalAlpha*=sat(p);c.drawImage(light[key],x-w*.5,y-h*.5,w,h);c.restore();
 }
 function background(t,f,cx,cy) {
   const [zoom,pan,tilt]=way(t,[
     [0,1.35,.05,.04],[13,1.03,-.11,0],[33,1.25,-.09,.14],[50,1,0,0],
     [82,1.08,.04,.02],[96,1.43,.13,.07],[108,1.47,.16,.02],
     [116,1,0,0],[136,1.17,.08,.03],[141,1,0,0],[163,1,0,0],
     [177,1,0,0],[186,1.32,.33,.12],[192,1,0,0],[204.8,1.02,-.02,-.02]]);
   const crop=.12+.88*ease(1.18,2.15,f.safe.w/f.safe.h);
   const z=1+(zoom-1)*crop;
   c.translate(cx-X*pan*crop,cy-Y*tilt*crop);c.scale(z,z);
   const pageW=size.w,pageH=size.h;
   const h=Math.max(pageH,pageW*9/16,2*(pageW-cx)*9/16)*1.11,w=h*16/9;
   const x=-w/2, y=Math.min(-cy,Math.max(pageH-cy-h,-h*.5));
   c.globalCompositeOperation='copy';
   c.drawImage(floor.image,x,y,w,h);
   c.globalCompositeOperation='source-over';
   const shade=c.createRadialGradient(0,0,.21*V,0,0,1.34*V);
   shade.addColorStop(0,'#02161204');shade.addColorStop(.62,'#00111347');shade.addColorStop(1,'#00090ad8');
   c.fillStyle=shade;c.fillRect(x,y,w,h);
   const shine=hit('organ',t,.24)*.18+N.level('dance_hall',t)*.11;
   c.save();c.globalCompositeOperation='lighter';
   glow('blue',-.38*X,-.17*Y,V*1.4,V,.09+shine);
   glow('gold',.33*X,.23*Y,V*.88,V,.04+hit('toms',t,.31)*.2);
   const pedal=hit('fundamental',t,.32);
   const edge=.238*w;
   for(const s of [-1,1]){
     glow('dust',edge*s,y+h*.5,V*.34,V*.33,.08+1.5*shine+.19*pedal);
   }
   // Grains drifting through one band of light. The little closed-hat
   // accents pick out a few at a time. Grain positions come from the clock.
   const hats=N.last('hats',t),spark=hit('hats',t,.128);
   const sand=hit('sand',t,.16);
   c.fillStyle='#ffe2a0';c.beginPath();
   for(let i=0;i<mote.length;i++){
     const [r,u,z,a]=mote[i],ph=(u+t*(.02+.017*z))%1;
     const across=-.87+1.27*r+.018*Math.sin(t*(.3+z)+a*30);
     const x=V*across, y=V*(.71*across+.064+(ph-.5)*.36-.015*z*sand);
     const h=V*.0037*(.34+z)*Math.sin(ph*Math.PI);
     const bright=hats&&(i+hats.i)%7===0?spark:0;
     c.rect(x,y,h*(.55+bright*5),h);c.rect(x,y,h*.6,h*(1+bright*4));
   }
   c.globalAlpha=.43+.34*sand;c.fill();
   c.restore();
 }
 function footprint(k,x,y,angle,h,flip,g,age,vel=1){
   if(g<=.003)return;
   c.save();c.translate(x,y);c.rotate(angle);
   c.globalAlpha=g;
   const impact=Math.exp(-age*3.9)*vel;
   if(k in light){
     glow(k,0,-h*.06,h*1.02,h*1.65,.13+.31*impact);
     if(impact>.06) {
       c.globalAlpha=g*.78*impact;c.strokeStyle=k==='gold'?'#ffc868':'#a3f4ff';
       c.lineWidth=h*.009;c.beginPath();
       c.ellipse(0,-h*.07,h*(.51-.24*impact),h*(.84-.3*impact),0,-2.8,1.25);c.stroke();
     }
     c.globalAlpha=g;
   }
   stamp(k,h*(1+.13*impact),flip);
   c.restore();
 }
 function dance(t) {
   const before={};
   const height=V*(.222+.079*ease(13,2,t)+.066*ease(89,98,t)*ease(116,108,t)-.03*ease(137,140,t));
   for(const s of choreography){
     const age=t-s.start;
     if(age<0)break;
     if(t>s.until)continue;
     const {color,id}=s;
     const arc=id==='answer'||id==='holes';
     const j=s.index;
     let fade=arc?ease(s.until,s.until-1.65,t)*(.74+.26*Math.exp(-age*.55)):
       ease(s.until,s.until-(id==='dawn'?1:4.3),t)*(.69+.31*Math.exp(-age*.55));
     if(id==='dawn'){
       const first=1.31+.33*j,second=6.35+.32*j;
       fade*=ease(first+.38,first,t)+ease(2.38+.2*j,2.71+.2*j,t)*ease(second+.32,second,t)+ease(8.009+.18*j,8.28+.18*j,t);
     }
     if(id==='horn')fade*=ease(7.51-j*.23,7.05-j*.23,t);
     const g=fade*ease(-.025,.085,age);
     const slide=color==='blue'?(s.pitch-59)*.012+.09:0;
     const turn=j===12&&arc?ease(s.start+.16,s.start+1.02,t):0;
     const a=s.a-turn*.83+slide*Math.exp(-age*5)*2.4;
     const h=height*(arc?.81:1)*(color==='blue'?1.07:1)*(1+.18*turn);
     const x=X*s.x-Math.sin(a)*V*slide*Math.exp(-5*age)
           +.4*h*(Math.sin(a)-Math.sin(s.a))*turn;
     const y=Y*s.y+Math.cos(a)*V*slide*Math.exp(-5*age)
           +.4*h*(Math.cos(s.a)-Math.cos(a))*turn;
     if(turn>0)glow('gold',x+Math.sin(a)*.38*h,y-Math.cos(a)*.38*h,h*2,h*2,turn*g*.56);
     const prev=before[id];
     if(prev && j===prev.j+1){
       const l=Math.min(.26*V,.61*Math.hypot(x-prev.x,y-prev.y));
       c.save();c.globalAlpha=(arc?.36:.62)*Math.min(g,prev.g);
       c.strokeStyle=color==='gold'?'#ffda81':'#8ce0ff';c.lineWidth=.0023*V;
       c.beginPath();c.moveTo(prev.x,prev.y);
       c.bezierCurveTo(prev.x+l*Math.sin(prev.a),prev.y-l*Math.cos(prev.a),
           x-l*Math.sin(a),y+l*Math.cos(a),x,y);
       c.stroke();c.globalAlpha*=.48;c.setLineDash([.003*V,.013*V]);
       c.translate(.012*V,-.009*V);c.lineWidth=.005*V;c.stroke();c.restore();
     }
     footprint(color,x,y,a,h,s.left,g,age,s.v);
     before[id]={x,y,j,g,a};
   }
 }
 function writing(t) {
   if(t<7){
     c.save();c.translate(.09*X,-.32*Y);c.rotate(-.19);
     lettering(c,[[0,.33,'home']],.39*V,0,t,ease(2.3,1.78,t)+.74*ease(3.2,3.7,t)*ease(6,5,t),.77);
     c.restore();
   }
   if(t<164.3||t>183)return;
   const fade=ease(164.3,165.55,t)*ease(181.3,179.2,t);
   const w=Math.min(X*.99,V*1.1), y=w*.138;
   c.save();c.rotate(-.079);
   glow('dim',0,-.03*V,w*1.7,y*6,.92*fade);
   if(phone){
     const second=t>=171.15,words=N.lines[second?1:0].words;
     const vis=fade*(second?ease(171.15,172,t):ease(171.15,170.35,t));
     const span=X*1.04;
     lettering(c,words.slice(0,3),second?.91*span:span,-span*.052,t,vis,.44);
     lettering(c,words.slice(3),span,span*.178,t,vis,.44);
   }else{
     lettering(c,N.lines[0].words,w,-y*.28,t,fade,.45);
     lettering(c,N.lines[1].words,w*.98,y*.92,t,fade,.45*ease(170.4,172,t));
   }
   c.restore();
 }
 function shoes(t,x,y,a,walk=0) {
   const k=N.last('kick',t),b=N.last('bass',t);
   const step=ease(113.2,115.2,t);
   const d=V*.264*(1+.08*ease(16,1,t)-.28*ease(191,194,t)),f=k?Math.exp(-4.6*k.age):0;
   const lean=b?.v*Math.exp(-b?.age*3.2)||0;
   const beat=k?k.i%2:1;
   c.save();c.translate(X*x+V*.024*lean*(b?.i%2?1:-1),Y*y);c.rotate(a);
   for(let i=0;i<2;i++){
     const sign=i*2-1;
     const q=i===beat?f*step:0;
     const flex=sign*(b&&b.i%2?1:-1)*lean;
     const offset=walk?sign*Math.sin(walk)*.34:0;
     c.save();c.translate(sign*d*(.352+.14*q)+flex*d*.053,d*(-sign*.1+offset-.36*q-.085*flex));
     c.rotate(sign*(.19+.36*q)-flex*.085);
     glow('dim',0,d*.09,d*1.01,d*1.8,.86);
     c.globalAlpha=.76;stamp('bootDark',d,!i,d*(.049+.13*q),d*(.054+.19*q));c.globalAlpha=1;
     stamp('boot',d*(1+q*.11),!i);
     c.restore();
   }
   c.restore();
 }
 function brush(t,x,y,bx,by,stop){
   const hand=hit('hand',t,.19),guitar=hit('guitar',t,.16),tick=hit('stick',t,.13)+hit('skin',t,.17);
   const angle=mix(-Math.PI/2+Math.atan2(y-by+V*.24,Math.max(.19*V,x-bx)), -3.38,stop);
   const h=V*(.225+.044*ease(12,2,t));
   const ext=mix(Math.max(1.12*h,Math.hypot(y-by+V*.24,x-bx)-h*.21),h*2.71,stop);
   const move=(ease(96,95.4,t)+ease(112.8,115,t))*(1-stop)*(guitar+.54*tick+.28*hand);
   c.save();c.translate(bx,by);c.rotate(angle+move*.125);
   c.translate(0,move*h*.085);
   c.lineCap='round';
   const shaft=(dx,dy,thick,color)=>{
     c.beginPath();c.moveTo(dx*h,dy*h-.1*h);c.lineTo(dx*h,dy*h+ext);
     c.strokeStyle=color;c.lineWidth=thick*h;c.stroke();
   };
   shaft(.052,.04,.108,'#03111183');
   c.scale(1,-1);c.globalAlpha=.61;stamp('broomDark',h,false,.044*h,-.061*h);c.globalAlpha=1;c.scale(1,-1);
   shaft(0,0,.093,'#3f140f');shaft(0,0,.076,'#9a2016');shaft(-.016,0,.028,'#ed4a25');
   shaft(-.029,0,.007,'#ffa669');
   c.save();c.translate(0,ext);c.scale(h,h);
   c.strokeStyle='#421b18';c.lineWidth=.109;c.beginPath();c.moveTo(0,0);c.lineTo(0,-.22);c.stroke();
   for(const j of [0,-.046,-.206,-.238]){
     c.lineWidth=.018;c.strokeStyle=j?'#a87639':'#ffcb74';c.beginPath();
     c.moveTo(-.042,j);c.lineTo(.04,j-.013);c.stroke();
   }
   c.restore();
   c.scale(1,-1);stamp('broom',h);c.scale(1,-1);
   const dust=(1-stop)*(.21+move);
   c.fillStyle='#ffda89';
   for(let i=0;i<40;i++) {
     const [r,q,z,u]=mote[i];
     const p=(t*(.46+r)+q)%1;
     c.globalAlpha=sat((.75-p*.67)*dust);
     const l=(.009+z*.019)*h;
     c.fillRect((r-.5)*(1.14+.51*p)*h,-(.47+p*(.23+u)*dust)*h,l,l*.63);
   }
   c.restore();
 }
 function scatter(t){
   if(t>=176.2||t>=96&&t<112.8)return;
   const strike=N.last('guitar',t);
   if(!strike||strike.age>.61)return;
   const [x,y]=brushAt(strike.t);
   const [hx,hy]=stance(strike.t);
   const p=strike.age/.61;
   c.save();c.translate(X*x,Y*y);
   c.rotate(-Math.PI/2+Math.atan2(Y*(hy-y)+V*.24,Math.max(.19*V,X*(hx-x))));
   c.fillStyle='#ffcf74';c.beginPath();
   for(let i=0;i<32;i++) {
     const [r,z,j,f]=mote[(i+strike.i)%mote.length];
     const l=(.002+z*.005)*V*(1-.8*p);
     const u=V*((r-.5)*(.21+p*.23)-.058*p*p);
     const v=-V*(.093+.05*f+(p-.37*p*p)*(.08+.3*j));
     c.moveTo(u,v);c.ellipse(u,v,l,l*(2.3-1.27*p),r-.7,0,tau);
   }
   c.globalAlpha=(1-p)*.83;c.fill();c.restore();
 }
 function cleaner(t){
   const rest=ease(177.2,178.98,t);
   let [x,y,angle]=stance(t);
   const [u,w]=brushAt(t);
   if(t<192){
     const [u0,w0]=brushAt(t-.22);
     const x0=(u0-u)*X,y0=(w0-w)*Y;
     if(!rest){glow('dust',X*u+x0,Y*w+y0,V*.37,V*.37,.1+.18*hit('guitar',t));}
   }
   if(t<10.2){
     footprint('chip',.21*X,.53*Y,-.46,.216*V,false,ease(10.2,7,t),9);
   }
   let walk=0;
   if(t>=leaving[0]) {
     const times=leaving;
     const last=times.findLastIndex(q=>q<=t);
     const path=i=>[.18-i*.058,.62-.218*i];
     for(let i=0;i<=last;i++){
       const [a,b]=path(i),v=t-times[i],left=i%2===0;
       footprint(left?'chip':'mud',X*a+(left?-.056:.056)*V,b*Y,-.43,.179*V,!left,ease(.08,.39,v),v);
       footprint('gold',(a-.33)*X+(left?.049:-.049)*V,Y*(b-.13),-.44,.158*V,!left,ease(-.02,.2,v),v);
     }
     walk=last+ease(Math.max(times[last],(times[last+1]||204.8)-.66),times[last+1]||204.8,t);
     [x,y]=path(walk);angle=-24;
   }
   if(y>-1.7)shoes(t,x,y,angle*rad,walk*Math.PI);
   scatter(t);
   brush(t,x*X,y*Y,u*X,w*Y,rest);
 }
 function arrival(f) {
   const q=f.enter,t=f.t;if(q>=.7)return;
   const {w,h}=size,old=kit.before();
   const u=ease(.12,.67,q);
   const a=(1-u)**3;
   const height=mix(.38*V,Math.max(w*1.77,h*2.1),a);
   c.save();c.setTransform(size.k,0,0,size.k,0,0);
   c.translate(w*(.5+.33*u),h*(.5-.88*ease(.36,.7,q)));
   c.rotate(-.55*u);c.translate(0,-height*.226);
   stamp('pan',height);
   c.save();c.translate(0,.226*height);
   c.globalAlpha=1-ease(.01,.24,q);
   c.drawImage(old.image,-w/2,-h/2,w,h);c.restore();
   c.globalAlpha=ease(.028,.18,q);
   for(const [x,y,l,z] of mote){
     const r=(.00048+l*l*.0026)*height;
     c.fillStyle=z>.73?'#fff3a1':z>.3?'#6d4017':'#342112';
     const progress=sat(q*3.6);
     const dx=(x-.5)*.42+.013*Math.sin(t*(z*7+10))*ease(.37,.14,q);
     const dy=.245+(y-.5)*.26+.086*z*progress;
     c.beginPath();c.ellipse(dx*height,dy*height,r*1.65,r,6*z+t*l,0,tau);c.fill();
   }
   c.restore();
 }
 return {
  draw(f) {
   const {t,safe:s}=f;
   phone=s.w<600;
   const pad=phone?38:0;
   X=Math.min(s.w*(phone?.458:.443),s.h*.96);Y=(s.h-pad)*.454;V=Math.min(s.w*.804,s.h-pad);
   c.setTransform(size.k,0,0,size.k,0,0);
   background(t,f,s.x+s.w*.5,s.y+(s.h+pad)*.5);
   wax(t);dance(t);cleaner(t);writing(t);arrival(f);
  },
  size(){},end(){}
 };
}
