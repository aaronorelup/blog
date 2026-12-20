/* DRAW BY EAR   ·   Night School FM
   Plates for two-colour printing. All positions in drawing space, black plate
   centred on the eye. No playback timers: a seek rebuilds the whole pose. */
window.engrave=function(canvas,score){
'use strict';
let C=canvas.getContext('2d'), seed=1739;
const K='#171812',R='#ef401b',P='#f4e8ca',tau=Math.PI*2,PI=Math.PI,
 {cos,sin,abs,min,max,round,floor,exp}=Math,
 rnd=(a=0,b=1)=>a+(b-a)*((seed=seed*16807%2147483647)/2147483647),
 sat=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t,
 smooth=x=>(x=sat(x))*x*(3-2*x), ease=(t,a,b)=>smooth((t-a)/(b-a)),
 save=()=>C.save(),restore=()=>C.restore(),
 move=(x,y,angle=0,sx=1,sy=sx)=>{C.translate(x,y);if(angle)C.rotate(angle);if(sx!==1||sy!==1)C.scale(sx,sy)},
 at=(...a)=>{save();move(...a)},
 rect=(x,y,w,h,c=K)=>{C.fillStyle=c;C.fillRect(x,y,w,h)},
 ink=(obj,f,c,w=1)=>{if(f){C.fillStyle=f;C.fill(obj)}if(c&&w>0){C.lineWidth=w;C.strokeStyle=c;C.stroke(obj)}return obj},
 shape=(p,f,c,w)=>ink(typeof p==='string'?new Path2D(p):p,f,c,w),
 line=(p,w=1,c=K)=>shape(p,null,c,w),
 rule=(x,y,u,v,w=1,c=K)=>{C.beginPath();C.moveTo(x,y);C.lineTo(u,v);C.lineWidth=w;C.strokeStyle=c;C.stroke()},
 dot=(x,y,r,f=K,c,w)=>{if(r<=0)return;let p=new Path2D();p.arc(x,y,r,0,tau);return ink(p,f,c,w)},
 ellipse=(x,y,a,b,f=K,c,w,rot=0)=>{let p=new Path2D();p.ellipse(x,y,a,b,rot,0,tau);return ink(p,f,c,w)},
 clip=p=>{save();C.clip(p)},
 join=()=>{C.lineCap='round';C.lineJoin='round'},
 fade=(v,fn)=>{if(v<=0)return;if(v>=1){fn();return}save();C.globalAlpha*=v;fn();restore()},
 sprite=(x,y,w,h,D,fn)=>{
   const old=C,el=document.createElement('canvas');el.width=Math.ceil(w*D);el.height=Math.ceil(h*D);
   C=el.getContext('2d');C.scale(D,D);C.translate(-x,-y);join();fn();C=old;
   return (u=0,v=0)=>C.drawImage(el,x+u,y+v,w,h)
 },
 // Compact, hand-wobbled samples of each line of instruction.
 strokes=score.strokes, track=[],
 trace=d=>{
   let s=document.createElementNS('http://www.w3.org/2000/svg','path');s.setAttribute('d',d);
   let l=s.getTotalLength(),q=[],n=Math.ceil(l/1.75);
   for(let i=0;i<=n;i++){let {x,y}=s.getPointAtLength(l*i/n);q.push([x+rnd(-.61,.61),y+rnd(-.61,.61)])}
   track.push(q)
 }, spot=(i,a)=>{let q=track[i],n=(q.length-1)*sat(a),p=floor(n),o=q[p],k=q[min(q.length-1,p+1)];return [mix(o[0],k[0],n-p),mix(o[1],k[1],n-p)]},
 partial=(i,a,w=6,c=K)=>{
   if(a<=0)return;
   let q=track[i],n=(q.length-1)*sat(a),path=new Path2D();
   path.moveTo(...q[0]);for(let j=1;j<=n;j++)path.lineTo(...q[j]);
   line(path,w,c);
 };
const eyeD='M-145 4 Q-9 -158 145 0 Q17 153 -145 4Z';
trace('M0 -169 C98 -169 169 -96 169 0 C169 96 94 169 0 169 C-95 169 -169 91 -169 0 C-169 -94 -97 -169 0 -169');
trace(eyeD);
let swirl='M0 0';for(let j=0;j<180;j++){let a=j*.235;swirl+=' L'+(cos(a)*j*.328)+' '+(sin(a)*j*.328)}trace(swirl);
const legs=[[-75,509,-158,513,218],[-15,410,-55,397,267],[49,304,56,284,316],[101,221,165,172,365]].map(([y,xk,yk,xf,yf])=>[Math.sqrt(161**2-y*y),y,xk,yk,xf,yf]);
for(let d of [-1,1])for(let p of [0,1])for(let [x,y,X,Y,u,v] of legs)trace(p?'M'+X*d+' '+Y+'L'+u*d+' '+v:'M'+x*d+' '+y+'L'+X*d+' '+Y);
for(let d of [-1,1])for(let [x,y,X,Y,u,v] of legs){
 let D=u*d;
 trace('M'+(D-d*17)+' '+v+'v28 h'+d*90+'q'+12*d+' -18 '+d*-20+' -24l'+d*-38+' -17h'+d*-32+'Z')
}
const blocks=[[-81,-130,-326],[0,-155,-406],[81,-130,-299]];
for(let [x,y,h] of blocks)trace('M'+(x-34)+' '+y+'V'+h+'h68V'+y);
for(let [x,y,h] of blocks)for(let k=0;k<2;k++)trace('M'+(x-20)+' '+(h+36+k*66)+'h38v38h-38Z');
trace('M32 -606C-89 -616 -69 -451 38 -490Q-45 -535 32 -606Z');
for(let d of [-1,1])trace('M'+d*122+' -84 C'+d*211+' -229 '+d*533+' -523 '+d*565+' -417 C'+d*590+' -305 '+d*357+' -137 '+d*132+' -71');
const body=sprite(-182,-182,364,364,3.25,()=>{
 dot(0,0,169,P,K,6.5);dot(0,0,161,null,K,2.5);
 // Copperplate latitude bands: darkest on the south-east limb.
 clip(dot(0,0,159,null));
 for(let k=-39;k<=39;k++){
   let v=k*4.35;
   for(let i=0;i<29;i++){
    let x0=-174+i*12,x1=x0+12.3,shade=sat(.34+x0*.0014+v*.003+.20*Math.cos((v+100)*.03)+rnd(-.035,.035));
    const warp=x=>v-(x*x-8500)*.00162*(.98-v*v*.000027)+.108*x;
    let z=(x0+42)**2+(warp(x0)+87)**2;
    if(z<1840&&rnd()<.82)continue;
    rule(x0,warp(x0),x1,warp(x1),.42+4.8*shade*(z<4000?.48:1))
   }
 }
 for(let j=-38;j<=38;j++)for(let k=0;k<24;k++){
  let v=k*14-168,x=j*5.1,warp=y=>x-(y*y-6000)*.00158*(1-x*x*.000032)-y*.24;
  let alpha=sat((v+51)/115+(x-63)/177);
  if(alpha>.18)rule(warp(v),v,warp(v+15),v+15,alpha*2.82)
 }
 for(let k=0;k<490;k++){let a=rnd(0,tau),s=rnd(105,167);if(sin(a)<.04)dot(cos(a)*s,sin(a)*s,rnd(.18,.83))}
 for(let j=0;j<5;j++){C.rotate(.041);line('M-132 44 Q-87 151 64 135',rnd(.7,1.45),P)}
 restore();
 for(let a=0;a<tau;a+=.048){let u=cos(a),v=sin(a);rule(u*159,v*159,u*164,v*164,1.7)}
});
const socket=sprite(-160,-120,320,240,3.8,()=>{
 shape('M-141 6 C-73 -116 56 -122 145 0 Q14 168 -141 6',K);
 for(let k=0;k<6;k++)line('M-145 4Q-12 '+(-178-k*4)+' 136 -9',1+k*.15,k%3?K:P);
 for(let k=0;k<3;k++)line('M-137 16 Q23 '+(166+6*k)+' 145 3',1.6);
 const iris=shape(eyeD,P,K,5);clip(iris);
 for(let j=0;j<17;j++){let y=3*j;line('M-145 4 Q-18 '+(-158+y)+' 145 0',y<13?2.7:y<21?1.9:.82)}
 for(let d of [-1,1]){
 at(0,0,0,d,1);
 for(let i=0;i<20;i++){
  let y=i*5;line('M146 0q-29 '+(y-22)+' -'+rnd(21,62)+' '+(y-50),rnd(.8,1.7))
 }
 for(let i=0;i<5;i++){
   let x=142,y=3;for(let k=0;k<7;k++){
    let n=x-rnd(4,10),m=y+rnd(-6,6);rule(x,y,n,m,(7-k)*.22,R);
    if(k===3||k===5)rule(n,m,n-rnd(6,14),m+rnd(-11,11),.88,R);x=n;y=m
   }
 }
 restore()}
 restore();
 line(eyeD,5);
 shape('M-148 1Q-29 -168 122 -27 Q-12 -130 -128 1 L-116 18Z',K)
});
const iris=sprite(-69,-69,138,138,4.5,()=>{
 dot(0,0,62,K);dot(0,0,58,R);dot(0,0,54,null,K,2);dot(0,0,51,null,P,.96);
 for(let j=0;j<189;j++){
   at(0,0,tau*j/189);
   let s=rnd(35,48),h=rnd(1,5);
   rule(0,28,1,s,rnd(.62,1.9));
   rule(0,56,1,s+h,rnd(.62,1.9));
   if(j%3===0)dot(0,s+h*.56,1,P);restore()
 }
});
const gleam=sprite(-50,-47,83,86,4.6,()=>{
 shape('M-33 -11 Q-27 -35 1 -32 L-3 -19Q-17 -19 -20 -7Z',P);
 dot(-25,3,3.3,P);dot(19,22,2.6,P)
});
const feather=sprite(-6,-412,522,454,2.15,()=>{
  const d='M-1 1C99 -149 396 -463 443 -333C483 -242 189 -54 3 7Z',
        lower='M16 -10 C134 -146 363 -270 358 -143 C350 -83 188 4 16 3Z';
  function lace(path,top){
    let edge=shape(path,R,K,4.4);
    clip(edge);
    if(top){
      for(let i=0;i<140;i++){
        let s=i/139;
        let p='M0 0Q'+mix(257,171,s)+' '+mix(-43,-314,s)+' 470 '+mix(-203,-438,s);
        line(p,rnd(.86,1.46),i%4?P:K)
      }
      for(let k=0;k<32;k++)line('M17 -20Q417 '+(-525+k*3)+' 449 -302',rnd(.65,2),k%3?K:P);
      for(let i=0;i<45;i++){
        let x=i*11;
        line('M'+x+' -406q43 130 165 198',rnd(.62,1.22));
      }
      shape('M193 -210Q381 -396 441 -336C438 -422 346 -406 193 -210',K);
      shape('M347 -322Q408 -356 430 -316Q429 -354 347 -322',P);
      for(let i=0;i<13;i++){let x=i*9;dot(288+x,-285-.565*x,2.5+i*.2,K)}
      for(let i=0;i<5;i++){
       let p='M6 1Q'+(140+27*i)+' '+(-48-36*i)+' '+(514-i*21)+' '+(-202-i*45);
       line(p,7.5,R);line(p,3.4)
      }
      for(let i=0;i<17;i++){
        let x=i*22;let p='M'+x+' -66q23 -118 120 -260';
        line(p,1.7,R)
      }
    }else{
      for(let i=0;i<69;i++)rule(0,0,400,-67-i*2.1,rnd(.7,1.3),i%3?P:K);
      for(let j=0;j<32;j++){
       let x=j*11;line('M'+x+' 0q-40 -77 89 -214',1.4)
      }
      for(let j=1;j<9;j++)line('M0 0 Q200 '+(-20*j)+' 390 '+(-71-j*16),3.1);
      for(let j=0;j<14;j++){let q=j/13,x=172+163*q,y=-27-36*q-54*q*q-14;ellipse(x,y,6.2,14.4,P,K,2,.62)}
    }
    restore();line(path,5.2)
  }
  lace(lower,false);lace(d,true);
  line('M-1 1 Q321 -191 385 -287',2.9,P)
});
const boot=sprite(-28,-22,128,64,3.6,()=>{
  // Turned leather sole, cut heel and a row of six brass eyelets.
  shape('M-17 -17Q-3 -21 16 -17L26 -6Q44 6 63 7 Q87 5 89 25 Q68 37 25 29L8 24L5 31L-21 28L-21 16Q-18 4 -17 -17Z',K,K,2);
  shape('M-17 2Q-8 -1 7 2Q2 17 -15 17Z',P);
  for(let j=-18;j<=6;j+=3)rule(j,0,j-4,20,1.8);
  line('M-21 20Q-1 15 23 22 Q66 32 86 22',1.7,P);
  line('M-15 24L3 25M35 28Q64 33 80 27',.9,P);
  line('M51 8Q58 12 58 20M54 9Q59 11 60 16',.91,P);
  shape('M58 10Q81 7 82 17Q72 14 59 15Z',P);
  line('M-7 -16L1 -14Q4 6 25 9L35 15',1.6,P);
  for(let j=0;j<5;j++){let x=12+4.7*j,y=-12+4.6*j;dot(x,y,1.64,P);rule(x,y,x+6,y-5,1.9,K)}
  line('M29 4C28 -19 50 -15 29 4C10 -13 5 -5 29 4Q39 -4 46 1',2)
});
const blade=sprite(-17,-7,34,440,2,()=>{
   shape('M-9 0Q2 12 -4 270 L-8 390L8 390L3 270Q1 211 9 0Z',P,K,3.7);
   shape('M1 2H9L3 256L8 389H1Z',K);
   for(let y=2;y<389;y+=3.7){let x=7*(1-.61*sin(y*.008));rule(-x,y,x,y-5,1.32)}
   rect(-9,328,18,57,R);for(let y=330;y<382;y+=9)rule(-10,y,10,y,3);
   rect(-12,319,24,11,K);rule(-9,324,4,324,1.9,P)
});
const femur=sprite(-10,-14,430,28,2.7,()=>{
 shape('M1 -10Q31 -15 121 -8Q272 -3 390 -8L401 6Q261 2 121 9Q33 13 0 10Z',K,K,1.7);
 shape('M21 -4Q54 -9 223 -4Q68 -4 23 4Z',P);
 for(let j=0;j<62;j++)rule(24+j*3.3,5,30+j*3.3,-9,1.4);
 line('M230 0Q329 2 385 -4',1.45,P);
 rect(11,-12,6,24,R);rect(357,-7,17,14,R);rule(365,-8,365,9,2)
});
const joint=sprite(-17,-17,34,34,3,()=>{
 dot(0,0,13.5,K);dot(0,0,9.9,P);dot(0,0,8,K);dot(0,0,5.6,R);rule(-4,3,4,-3,2.2)
});
const towers=blocks.map(([x,y,h],i)=>sprite(-50,-51,112,321,2.75,()=>{
 let H=y-h+31;
 rect(-34,0,68,H,K);
 shape('M34 0l13 11 V'+H+'H34Z',P,K,3);
 for(let y=7;y<H;y+=5)rule(34,y,46,y+11,2.8);
 for(let j=0;j<7;j++){let x=j*10-30;rule(x,141,x,H,j%2?2.1:.87,j%3===0?R:P)}
 for(let j=0;j<12;j++)if(j%4!==0)rule(-31+j*5,17,-31+j*5,j%3?27:22,1.55,P);
 for(let j=0;j<2;j++){
  let y=29+j*66;
  for(let x of [-32,-28,25,29])rule(x,y,x,y+59,1,P);
  rule(-28,y+51,28,y+51,1.7,P);rule(-28,y+54,28,y+54,.93,P)
 }
 rect(-39,-4,78,14);rule(-35,0,36,0,2.35,P);rule(-34,5,35,5,.88,P);
 let a=i===1?22:6;
 rect(-25,-12-a,48,11+a);
 for(let k=0;k<a;k+=4)rule(-22,-10-k,21,-10-k,1.85,P);
 if(i!==1){rule(i?14:-14,-41,i?14:-14,0,2.5);for(let j=0;j<3;j++)rule((i?14:-14)-10,-38+j*6,(i?14:-14)+10,-40+j*6,2)}
 else{rect(-9,-40,18,8);dot(0,-43,3.3,R)}
}));
const moon=sprite(-70,-75,140,150,3,()=>{
 const crescent='M32 -60C-89 -70 -69 95 38 56Q-45 11 32 -60Z';
 const p=shape(crescent,R,K,4);
 clip(p);
 for(let k=0;k<30;k++)line('M-52 -61q'+(-73+k*3)+' 83 71 124',.84,K);
 for(let k=0;k<9;k++)line('M42 -63 Q'+(-50-k*3)+' 5 46 58',k%2?1.2:1.5,k%2?R:K);
 for(let i=0;i<310;i++){let a=rnd(0,tau),u=rnd(25,60);dot(cos(a)*u,sin(a)*u,rnd(.4,1.41),K)}
 for(let [x,y,r] of [[-22,10,10],[-24,-22,5],[-33,-7,3],[-15,34,4],[-10,24,2]]){dot(x,y,r,R,K,1.86);dot(x-1,y+1,r*.79,K);dot(x+1,y-1,r*.62,R)}
 restore()
});
const pencil=sprite(-24,-716,48,722,2.15,()=>{
  shape('M0 0L-19 -95L-19 -664L19 -664L19 -95Z',P,K,3.8);
  shape('M-19 -91Q-15 -119 -7 -92 Q0 -112 9 -96 Q16 -106 19 -89 L19 -631H-19Z',R,K,2.8);
  shape('M6 -97L7 -631L19 -631L18 -91Z',K);
  for(let j=0;j<34;j++){let x=rnd(-18,18),y=rnd(-96,-64);rule(x,-97,x*.23,-19,rnd(.47,1.45))}
  shape('M-8 -31Q0 -24 7 -31L0 0Z',K);
  rect(-10,-623,3,522,P);rule(-14,-623,-14,-116,1.36,K);rect(2,-617,2,517,K);
  rect(-20,-649,40,36);for(let y=-645;y<=-615;y+=3)rule(-19,y,17,y,1.35,P);rect(-10,-646,9,32,P);
  shape('M-19 -649V-688Q-19 -702 -9 -702H12Q19 -702 19 -692V-649Z',R,K,3);
  at(-3,-477,PI/2);C.fillStyle=K;C.textAlign='center';C.font='bold 12px Arial';C.fillText('N I G H T    S C H O O L    F M     ★    2 B',0,4);restore()
});
const grinder=sprite(-189,-133,344,298,2.48,()=>{
 // Cast iron sharpener, side elevation. Collector window underneath.
 shape('M-130 -63Q-131 -106 -77 -108 H71Q116 -109 119 -60 V102 H-130Z',R,K,4);
 shape('M-129 -77Q-103 -111 -67 -106H55Q-7 -91 -13 -70V104H-129Z',K);
 line('M-126 97V-69Q-126 -94 -84 -101H75',2.6,P);
 for(let j=0;j<47;j++){let v=-97+j*4;line('M-117 '+v+' Q-58 '+(v-1)+' -10 '+(v-4),.98+j*.015,R)}
 for(let j=0;j<19;j++)rule(-118+j*4,-88,-116+j*4,90,.72,P);
 shape('M-67 18L114 23L113 100H-67Z',K);
 rect(-58,28,162,67,P);
 for(let j=0;j<28;j++)rule(-54+j*5.6,28,-60+j*5.6,96,1.35,K);
 for(let j=0;j<86;j++){
   let x=rnd(-52,94),y=rnd(58,93);at(x,y,rnd(-1,1));shape('M-6 -4Q-9 -15 14 -7L3 1Q-4 3 -6 -4Z',j%3?K:R,K,1.4);rule(-4,-5,8,-7,1,P);restore()
 }
 rect(-58,42,162,8);rect(-3,38,55,15);rule(1,43,47,43,1.65,P);
 rect(-145,100,280,24);rule(-142,104,132,104,1.86,P);rect(-152,118,297,13);rect(-131,129,43,14);rect(77,129,43,14);
 rect(-165,-62,54,31);ellipse(-147,-46,19,43,K,P,2.3);ellipse(-147,-46,12,31,K,R,2.6);
 rect(114,-81,23,78);rule(120,-79,120,-8,2.4,P);
 // Branding emulates a stamped, badly registered station badge.
 rect(-61,-81,154,74);rect(-58,-78,148,68,R);rect(-55,-75,142,62,P);
 at(15,-43);C.fillStyle=K;C.textAlign='center';C.font='bold 31px Arial';C.fillText('168',6,8);C.font='bold 12px Arial';C.fillText('N º',-35,3);
 rule(-61,-18,61,-18,1.26,K);rule(-61,17,61,17,1.26,K);restore();
 for(let j=0;j<5;j++)rule(-99,-70+j*10,-72,-70+j*10,4.2,P);
 for(let [x,y] of [[-109,76],[103,-86],[104,8],[-105,-84]]){dot(x,y,7,K);dot(x,y,5,P);rule(x-3,y-3,x+3,y+3,2.1)}
});
const shaving=sprite(-34,-29,66,58,2.14,()=>{
 shape('M-27 -13Q4 -37 28 -9L4 19Q-1 25 -8 16Z',R,K,2.3);
 shape('M-25 -10Q5 -30 25 -6L1 17Q-2 21 -5 17Z',P,K,1.45);
 for(let j=0;j<10;j++)rule(-18+j*4,-8-7*sin(j*.31),-4+j*.79,15,.94,K)
});
const scratches=score.events.filter(e=>e[1]==='grind'&&e[0]<5.5);
function windUp(t,live,voice,gr,wh,frame,H,W,px,py){
 if(t>=6.4)return;
 const out=ease(t,5.14,6.25),exit=ease(t,5.61,6.3),motion=live*sin(t*2.2),
      x=W/2+frame*(px*.014*live+.027*motion),
      y=H*.562+frame*(py*.023*live+.015*motion),
      sc=frame/698*(.99+.022*gr+.026*voice);
 at(x,y,0,sc);
 let crank=-1.6,shifts=[];
 for(let [time,k,v] of scratches){
   let h=t-time;if(h<0)break;
   crank+=ease(h,-.012,.18)*1.46*live;
   if(h<1.24)shifts.push(h)
 }
 let A=sin(crank),B=cos(crank);
 fade(1-exit,()=>{
   at(0,exit*316,.067*motion-.095*gr-.077);
   // Sparks narrowly escape the blade.
   for(let i=0;i<14;i++){
    let a=tau*i/14,r=207+15*sin(t*3.2+i*.23)*live+23*gr;
    if(abs(sin(a))<.52)continue;
    rule(r*cos(a),r*sin(a),cos(a)*(r+17+26*wh),sin(a)*(r+17+26*wh),i%3===0?4:2,i%3?K:R)
   }
   if(B<0)lever();
   at(63+14*gr+361*out,-44-72*out,PI*.5-.06*out,.91);pencil();restore();
   grinder();
   ellipse(132,-43,9,37,P,K,3);
   if(B>=0)lever();
   function lever(){
     let hx=-149+45*B,hy=-46+126*A;
     rule(-149,-46,hx,hy,27);rule(-149,-46,hx,hy,18,P);rule(-149,-46,hx,hy,12);
     dot(-149,-46,15,K,P,2);dot(-149,-46,8,R);
     at(hx,hy);
     rect(-106,-7,109,14);ellipse(-71,0,49,17,K,K,2);ellipse(-87,-5,25,4,P);
     dot(0,0,14,K);dot(0,0,7,P);restore()
   }
   restore()
 });
 if(live)for(let i=0;i<shifts.length;i++){
   let h=shifts[i],d=cos(8*(t-h))>0?1:-1;
   fade((1-exit)*(1-ease(h,.75,1.1)),()=>{
     at(125+260*h+177*h*h,-24-520*h+933*h*h,11*h*d,.92+.13*d);
     shaving();restore()
   })
 }
 restore()
}
const scenes=[
 // cue, eye-space centre, width, height. Let each stroke settle before cutting.
 [0,0,0,485,450],[7.1,0,0,540,472],[10.8,0,0,539,477],[12.62,0,0,388,328],
 [15.88,0,0,407,327],[18.3,0,0,253,198],[21.24,0,0,252,198],
 [23.94,-283,-36,659,486],[28.45,-277,-19,658,515],[29.91,-321,111,589,676],[33.96,-325,107,595,679],
 [35.46,278,-40,669,478],[40.08,277,-30,654,521],[41.21,322,111,589,676],[45.42,319,109,599,679],
 [47,-357,286,561,268],[50.98,-336,282,521,285],[51.96,357,286,559,281],[55.95,337,281,539,285],
 [58.33,0,-70,639,481],[61.16,0,-223,536,558],[68.15,0,-231,534,558],[69.82,0,-287,343,328],[79.6,0,-280,351,330],
 [82.77,0,-492,310,371],[86.74,0,-492,317,362],
 [88.19,0,0,430,384],[90.96,0,0,417,387],
 [92.75,-463,230,396,270],[96.1,-458,234,401,270],
 [97.89,0,0,327,266],[103,0,0,332,266],[107.05,0,0,332,266],
 [109.92,-300,-218,697,651],[111.6,-311,-215,688,654],[112.16,316,-216,692,659],[113.55,321,-217,694,646],[114.29,0,-112,1304,1174]
];
const events=score.events;
const paperNoise=sprite(0,0,384,384,1,()=>{
  let image=C.createImageData(384,384),buf=image.data;
  for(let i=0;i<buf.length;i+=4){
    let n=rnd(),deep=n<.57;
    buf[i]=deep?58:255;buf[i+1]=deep?43:255;buf[i+2]=deep?19:255;buf[i+3]=deep?12*n*n*4:48*n
  }
  C.putImageData(image,0,0);
  C.globalAlpha=.12;for(let i=0;i<450;i++){let x=rnd(0,384),y=rnd(0,384);rule(x,y,x+rnd(-3,3),y+rnd(-2,2),rnd(.2,.6),rnd()<.6?P:K)}
});
function draw({t=0,px=0,py=0,reduce=false,pulses=[],print=false}={}){
 const W=canvas.width,H=canvas.height,beat=t*score.bpm/60,phase=tau*beat,
 quiet=ease(t,102.41,102.94)*(1-ease(t,107.04,107.56)), live=reduce||print?0:1-quiet,
 encore=ease(t,113.58,114.285), groove=live*ease(t,114.282,114.86)*(1-ease(t,134.64,135.66)),
 dance=groove*(.49+.51*ease(t,119.78,121.1)),
 pulse={},pitch={},toe=[0,0,0,0,0,0,0,0,0];
 // Strike responses are entirely driven by the score. Mid-note seeks included.
 let lo=0,hi=events.length;
 while(lo<hi){let i=(hi+lo)>>1;if(events[i][0]<=t)lo=i+1;else hi=i}
 for(let j=lo-1;j>=0;j--){
  let [s,k,a,n,d]=events[j],age=t-s;if(age>1.9)break;
  if(k==='shoe')toe[n]=max(toe[n]||0,a*exp(-age*9.5)*live);
  let sustain=min(d||0,k==='pa'?1.72:k==='voice'?.16:k==='bass'||k==='horn'?.09:0);
  if(k==='pa')a*=.71+.18*cos(age*31)+.11*sin(age*15);
  pulse[k]=max(pulse[k]||0,a*exp(-max(0,age-sustain)*(k==='hat'?16:8.6)));
  if(pitch[k]===undefined)pitch[k]=n;
 }
 let taps=[0,0,0,0],last=pulses[pulses.length-1];
 for(let {key,age,velocity} of pulses)taps[key]=max(taps[key]||0,velocity*exp(-age*5));
 const env=(k,i)=>live*max(pulse[k]||0,taps[i]||0),kick=env('kick',0),sn=env('snare',1),hat=env('hat',1),bass=env('bass',0),wh=env('whistle',2),voice=max(env('voice',3),env('pa',3)),horn=env('horn',2),gr=env('grind',1),scr=env('scratch',2),keys=env('keys',3);
 const start=i=>strokes[i][0],progress=i=>sat((t-start(i))/strokes[i][1]),built=i=>ease(progress(i),.78,1);
 let j=1;while(j<scenes.length-1&&t>scenes[j][0])j++;
 let a=scenes[j-1],b=scenes[j],u=ease(t,a[0],b[0]);
 if(reduce)u=+(u>.5);
 let cx=mix(a[1],b[1],u),cy=mix(a[2],b[2],u),width=mix(a[3],b[3],u)*(1+.063*encore*sat((1.08-W/H)*3)),height=mix(a[4],b[4],u);
 const frame=min(W,H*.895),zoom=min(W/width,H*.869/height)*(1+(kick*.009+sn*.006)*(.7+.3*encore)),
       aimX=W*.5+frame*live*(.012*px+.006*sin(t*.89)),
       aimY=H*(print?.5:.554)+frame*live*(.01*py+.005*sin(t*.62));
 let lookX=px,lookY=py;
 if(last){let s=sat((1.15-last.age)*2);lookX=mix(px,last.x*2-1,s);lookY=mix(py,last.y*2-1,s)}
 save();C.setTransform(1,0,0,1,0,0);join();rect(0,0,W,H,P);
 scenery({t,W,H,beat,phase,frame,px,py,live,cx,cy,encore,dance,kick,hat,sn,bass,wh,voice,gr,keys,horn,pitch,print,reduce});
 windUp(t,live,voice,gr,wh,frame,H,W,px,py);
 at(aimX,aimY,0,zoom);move(-cx,-cy);
 const sway=dance*(20*sin(phase*.25)+21*sin(phase*.125)),bounce=dance*(21*cos(phase-.53)-9*kick-18+12*sin(phase*.5)),
       twist=dance*(.097*sin(phase*.25+.64)+.024*sn),shoeTime=ease(t,91.44,92.9)*(1-ease(t,101.24,102.72))*live,
       hover=dance*ease(t,124.47,126.31)*(1-ease(t,129.63,131.32)),
       elev=bounce-76*hover,
       vx=sway,vy=elev;
 const lean=(x,y)=>[vx+x*cos(twist)-y*sin(twist),vy+x*sin(twist)+y*cos(twist)];
 // Wide, dark print-ground contact shadows land before the toe.
 if(encore){
   for(let i=0;i<4;i++)for(let d of [-1,1]){
     const [x,y,X,Y,u,v]=legs[i];
     fade(encore*.46*(1-.74*hover),()=>{for(let k=0;k<6;k++){
       let l=100*(1-(k-3)**2*.079);rule(d*(u+20)-l,v+34+k*3,d*(u+20)+l,v+34+k*3,1.5)
     }})
   }
 }
 // Wings. Hinge the two plates independently; the leading edge lags.
 for(let d of [-1,1]){
  let i=d<0?37:38,q=progress(i);if(q<=0)continue;
  let z=built(i);
  if(z<1)partial(i,q,6.4,R);
  let [x,y]=lean(122*d,-84);
  fade(z,()=>{
    const flap=groove*(.136*sin(phase*.5-.5)+.061*wh-.084*sn-.055*horn-.093*hover-.15*gr);
    at(x,y,twist+d*flap,d*(1+flap*.24),1-.25*abs(flap));feather();restore()
  })
 }
 // Eight two-link legs, each toe planted on a slightly different beat.
 for(let side of [-1,1])for(let i=0;i<4;i++){
   let k=(side<0?3:11)+i,q=progress(k);if(!q)continue;
   let [x,y,X,Y,U,V]=legs[i],d=side;
   let [A,B]=lean(d*x,y),phase0=beat*.5+i*.25+(d===1?.5:0),f=phase0-floor(phase0),
       air=sin(PI*sat(f*2-1)),strike=toe[(d<0?1:5)+i],kickOut=dance*air*(17+11*((i+1)%2)),wag=shoeTime*max(0,sin((beat*.5+.2*i+.5*(d>0))*tau))*.36,
       step=10-20*sat(f*2)+20*smooth(f*2-1),
       G=d*(U+kickOut)+dance*1.66*step+9*d*wag+hover*10*sin(tau*phase0),J=V-dance*air*(76+19*i)-wag*40-24*strike-96*hover-22*hover*sin(tau*phase0),
       KneeX=X*d,KneeY=Y;
   if(groove||shoeTime||strike){
     // Circle intersection controls knee motion during planting / kicks.
     let L=Math.hypot(x-X,y-Y),M=Math.hypot(X-U,Y-V),D=Math.hypot(G-A,J-B),u=(G-A)/D,v=(J-B)/D,
       r=(L*L+D*D-M*M)/(2*D),h=Math.sqrt(max(0,L*L-r*r));
     KneeX=A+u*r+d*v*h;KneeY=B+v*r-d*u*h
   }
   if(q<1)partial(k,q,7);
   fade(built(k),()=>{
     at(A,B,Math.atan2(KneeY-B,KneeX-A),Math.hypot(KneeX-A,KneeY-B)/400,d);femur();restore()
   });
   if(progress(k+4)<1)partial(k+4,progress(k+4),7);
   fade(built(k+4),()=>{
     at(KneeX,KneeY,Math.atan2(KneeX-G,J-KneeY),1,Math.hypot(KneeX-G,J-KneeY)/390);blade();restore()
   });
   fade(built(k),()=>joint(KneeX,KneeY));
   let sh=(d<0?19:23)+i;
   if(progress(sh)<1)partial(sh,progress(sh),5);
   fade(built(sh),()=>{
      let tilt=d*(-.42*dance*air+.27*dance*air*cos(tau*f)-.46*wag-.52*strike+.26*hover*cos(phase*.5+i));
      at(G,J,tilt,d,1);boot();if(strike>.04)fade(strike,()=>{for(let k=-2;k<=2;k++){let a=.4*k;rule(92+5*cos(a),22+19*sin(a),92+(k%2?34:26)*cos(a),22+53*sin(a),2.8,R)}});restore()
   })
 }
 at(vx,vy,twist);
 for(let i=0;i<3;i++){
  let [x,y,h]=blocks[i],q=progress(27+i);
  if(!q)continue;
  if(q<1)partial(27+i,q,6.4);
  let g=groove*(.046*sin(phase*.25-.33*i)-.025*sn);
  at(x,y,g,1,1+.067*groove*sin(phase*.5+i)+voice*.029);
  move(0,h-y);
  fade(built(27+i),towers[i]);
  for(let k=0;k<2;k++){
    let id=30+i*2+k;if(progress(id)<1)continue;
    let z=36+k*66;
    rect(-20,z,38,38,P);rect(-18,z+2,34,34,R);
    let power=(i+k)%2?max(wh,keys):max(horn,voice),
        shutter=round(5*sat((.19+.15*sin(phase/4+i*1.2+k))*.8+power*.87+gr*.58)*live);
    for(let j=0;j<5-shutter;j++)rect(-19,z+2+j*6,36,4,K);
    rect(-3,z+1,3,37);rect(-18,z+24,36,2.6)
  }
  restore()
 }
 restore();
 for(let i=30;i<=35;i++)if(progress(i)<1)partial(i,progress(i),4.7,R);
 let m=built(36);
 if(m<1)partial(36,progress(36),5,R);
 fade(m,()=>{
   at(sway*.34+42*sin(t*1.43)*dance,-546+7*live*sin(t*1.65)-wh*6+elev*.91,.19*live*sin(t*.78)+horn*.113+.44*gr);
   for(let k=0;k<32;k++){
    let a=k*tau/32,l=69+(k%4?6:18)+(k%3?wh:voice)*14;
    rule(62*cos(a),62*sin(a),l*cos(a),l*sin(a),k%2?1.05:1.9,k%3?K:R)
   }
   moon();restore()
 });
 if(progress(0)<1)partial(0,progress(0),5.82);
 at(vx,vy,twist,1+.033*dance*cos(phase),1-.04*dance*cos(phase));fade(built(0),body);
 if(progress(1)<1)partial(1,progress(1),6);
 // The eye tries to hold still, the command makes it worse.
 const orders=ease(t,85.66,87.28)*(1-ease(t,101.57,102.68));
 let snap=0;
 for(let [s,v] of [[20.98,1],[21.71,-1],[22.38,0],[23.37,-1],[29.12,-.38],[34.9,1],[40,.54],[45.78,-.8],[51.38,.85],[55.78,0],[87.51,-1],[88.93,.93],[89.69,0],[90.58,1],[91.42,0],[97.72,-1],[98.34,1],[98.9,-1],[99.22,1],[99.76,0],[104.7,-.65],[105.26,0],[107.33,-1],[111.59,1],[113.85,0]])snap=mix(snap,v,ease(t,s,s+.13));
 let blink=0;
 for(let s of [21.33,27.7,33.58,40.21,46.63,60.46,69.82,88.73,91.25,97.67,99.5,100.35,101.12,106.82,110.74,113.73,117.14,122.85,129.99,134.32,135.88])blink=max(blink,max(0,1-abs(t-s)*9.2));
 let lid=max(.038,1-live*(.955*blink+.21*orders*voice));
 at(0,0,0,1,lid);
 fade(built(1),socket);
 if(progress(2)>0){
   clip(new Path2D(eyeD));
   if(progress(2)<1)partial(2,progress(2),8.7,R);
   fade(built(2),()=>{
     let tx=(lookX*29+19*dance*sin(phase*.25))*live+snap*37*(reduce||print?0:1),ty=(lookY*17+(t>56&&t<85?-10:0)+7*sin(t*2)+10*dance*sin(phase*.5))*live;
     at(tx,ty,0,.98+.06*bass+.044*wh);
     at(0,0,(print||reduce?0:((t<102.94?t:t<107.04?102.94:t-4.1)*1.41+.055*sn)));iris();restore();dot(0,0,29+6*voice+3*kick,K);gleam(-tx*.22,-ty*.22);restore()
   });restore()
 }
 restore();restore();
 let index=0,gap=.64;
 for(let i=1;i<strokes.length;i++){
  let l=min(.68,start(i)-start(i-1)-strokes[i-1][1]);
  if(t>start(i)-l){index=i;gap=l}
 }
 let first=start(index),q=progress(index),prior=spot(max(0,index-1),index?1:0),tip=spot(index,q),trav=ease(t,first-gap,first),
   x=mix(prior[0],tip[0],trav),y=mix(prior[1],tip[1],trav),up=(q===1?ease(t,first+strokes[index][1],first+strokes[index][1]+.15):1-trav),
   alpha=ease(t,first-(index?1.5:1.15),first-.71)*(1-ease(t,first+strokes[index][1]+.44,first+strokes[index][1]+1.28))*(1-ease(t,113.46,113.86));
 if(t>first-gap||index===0)fade(alpha,()=>{
    let s=live*sin(phase*1.47),angle=.76+.081*gr+.036*hat+.021*s-.19*up,
        inkScale=min(1,max(.46,width/670));
    let approach=index===0?1-ease(t,5.91,6.75):0;
    at(x+2*scr*s+287*approach,y-(18+7*s)*up+40*approach,angle+.68*approach,inkScale);
    fade(.19,()=>shape('M4 -1L53 -291L101 -279Z',K));
    pencil();restore()
 });
 restore();
 const grainScale=max(1,frame/850);
 save();C.scale(grainScale,grainScale);
 for(let x=0;x<W/grainScale;x+=384)for(let y=0;y<H/grainScale;y+=384)paperNoise(x,y);
 restore();restore()
}
// The city is printed on a separate, slower cylinder. A rising, falling
// set of telegraph wires doubles as a staff for the piccolo and birds.
const city=sprite(0,-278,862,283,1.28,()=>{
 let x=0;
 while(x<862){
  let w=round(rnd(29,89)),h=round(rnd(44,127)),c=rnd();
  at(x-.3,-h);rect(0,0,w+1,h+3);rect(-3,0,w+5,4);
  rule(3,5,w-3,5,1.8,P);
  if(c<.17){
   let hh=rnd(37,91);rect(w*.24,-hh,w*.56,hh);rect(w*.35,-hh-11,w*.34,11);
   for(let j=4;j<hh;j+=4)rule(w*.29,-j,w*.55,-j,1,P)
   rule(w*.45,-hh,w*.45,-hh-28,1.5);dot(w*.45,-hh-28,3,R)
  }else if(c<.42){
   rect(w*.34,-13,w*.41,15);rule(w*.6,-40,w*.6,-7,1.6);
   for(let j=0;j<3;j++)rule(w*.6-12,-39+j*4,w*.6+12,-41+j*4,1.33)
  }else if(c<.66){
    rect(5,-34,7,34);rect(19,-25,6,25);
    shape('M-1 1L'+w*.48+' -20L'+w+' 1Z',K)
  }
  for(let y=11;y<h-7;y+=12)for(let i=4;i<w-6;i+=8){
    let g=rnd();if(g<.13)continue;
    rect(i,y,3,7,g<.55?R:P)
  }
  for(let i=0;i<8;i++)rule(w-i*1.5,5,w-i*1.5,h,.96,K);
  restore();x+=w;
 }
});
const pole=sprite(-103,-58,189,908,1.54,()=>{
 shape('M-11 -46L11 -49L24 844L-25 844Z',K);
 for(let i=0;i<18;i++){let y=i*48-36,w=9+i*.59;rule(-w,y,-w-.5,y+48,3.2,P);rule(-w+3,y,-w+2.5,y+48,1.32,P)}
 for(let i=0;i<265;i++){let x=rnd(-5,9),y=rnd(-29,832);rule(x,y,x-.4,y+rnd(3,25),rnd(.25,.74),P)}
 for(let y of [4,48,95,193,257,401,485,534,592]){
   rect(-22,y,44,9);rule(-21,y+3,22,y+3,1.33,P)
 }
 for(let y of [114,196]){
  rect(-99,y,174,11);
  rule(-98,y+3,74,y+3,1.8,P);
  for(let d of [-1,1]){
   rule(0,y+55,d*57,y+8,5);
   for(let i=0;i<2;i++){
    let x=d*(35+i*26);
    rect(x-2,y-19,4,21);rect(x-6,y-22,12,12);rule(x-5,y-18,x+5,y-18,1.4,P);
    rect(x-8,y-10,16,5);rule(x-7,y-9,x+7,y-9,1,P)
   }
  }
 }
 line('M61 187q78 188 -60 120 M-37 108q-91 252 35 249 M-33 204q71 300 18 253',2.6);
 rect(-24,316,54,66,K);rect(-19,320,42,56,P);
 for(let y=322;y<=376;y+=4)rule(-18,y,23,y,2.3);
 rect(-13,330,23,37,K);line('M-11 362L2 334L8 362Z',1.27,P);line('M3 340L-4 352H1L-1 358',1.75,R);
});
const speaker=sprite(-31,-88,233,176,1.96,()=>{
 // A long telescoping outdoor horn, perforated diaphragm, air cuts.
 rect(-25,-22,78,44);rect(-18,-17,66,34,P);
 for(let x=-18;x<=34;x+=4)rule(x,-22,x,21,1.8);
 shape('M28 -19 Q93 -19 151 -76V76 Q92 19 28 19Z',P,K,5);
 for(let i=0;i<46;i++){
   let a=i/45;line('M28 '+mix(-19,19,a)+' Q93 '+mix(-19,19,a)+' 151 '+mix(-76,76,a),a<.42?.5:a<.6?1.18:2.26)
 }
 shape('M101 -34Q133 -52 150 -76L150 -52Q122 -42 101 -34Z',R);
 for(let x of [28,38,43])rule(x,-22,x,22,3);
 ellipse(149,0,40,79,K,K,2.2);
 ellipse(149,0,36,75,R);
 ellipse(149,0,32,68,K);
 for(let j=0;j<46;j++){
   let a=j*tau/46;rule(149+31*cos(a),68*sin(a),136+14*cos(a),25*sin(a),j%2?1.28:.9,P)
 }
 ellipse(136,0,12,29,K,R,4);ellipse(134,0,5,18,P)
});
const crow=sprite(-36,-37,66,64,3.05,()=>{
 shape('M-34 11L-22 7Q-13 -4 0 -7Q4 -27 14 -25L26 -19L14 -17Q16 8 1 9Q-7 9 -14 6Z',K,K,1.6);
 dot(10,-20,1.24,P);line('M-17 5Q-7 -6 1 -2 M-11 4L-3 1',1.34,P);
 line('M-5 6L-7 15L-2 16 M1 6L4 16L8 16',2.1)
});
const swallow=sprite(-32,-16,65,33,3.8,()=>{
 shape('M-31 -8L-10 -4Q0 -12 13 -10L24 -7L31 -2L18 -1Q4 8 -10 2L-29 7L-19 0Z',K,K,1.7);
 line('M-11 1Q5 4 15 -2',1.28,P);dot(15,-7,1.03,P)
});
const sun=sprite(-179,-179,358,358,1.75,()=>{
 let a=dot(0,0,172,R);
 clip(a);
 for(let y=-46;y<177;y+=7)rule(-175,y,175,y,max(.45,(y+43)*.028),P);
 for(let j=0;j<760;j++)dot(rnd(-165,165),rnd(-165,165),rnd(.2,.78),P);
 restore()
});
const skyGlyph=sprite(-170,-216,340,432,1.7,()=>{
 // Thin flecks in place of familiar clouds.
 for(let j=0;j<81;j++){
   let x=rnd(-134,134),y=rnd(-216,216),size=rnd(2,17);
   rule(x-size,y,x+size,y+.6,rnd(.53,1.37),K)
 }
});
function scenery({t,W,H,beat,phase,frame,px,py,live,cx,cy,encore,dance,kick,hat,sn,bass,wh,voice,gr,keys,horn,pitch,print,reduce}){
 if(print)return;
 const sc=H/1000,span=W/sc/2,room=sat((span-446)/340),clock=reduce?0:t<102.94?t:t<107.04?102.94:t-4.1,passing=max(0,t-114.285)*live,
       drift=-px*17*live-cx*.075,alt=-py*11*live-cy*.038,sw=sin(clock*.52);
 at(W/2,0,0,sc);
 // The distant silhouette crawls out of the margins on the final downbeat.
 let wind=drift*.71+clock*3.8+passing*45,baseY=1038+alt*.64+8*sw;
 fade(.14+encore*.081,()=>{
   for(let x=(wind%862)-span-862;x<span;x+=862){
     city(x,baseY-25)
   }
 });
 for(let d of [-1,1]){
   at(d*span,0,0,-d,1);
   let desktop=room,off=-d*drift+52+30*desktop,
       y=347+45*d+21*sw+alt+13*sin(clock*.39+d),
       swell=1+.063*bass+.025*voice;
   at(off*.56+14,y-5,0,(.48+.35*room)*swell);
   fade(.36+.17*room+.14*encore,()=>{
    sun();
    for(let i=0;i<5;i++)dot(0,0,187+i*12+(6*wh+7*horn)*(1+i*.61),null,R,i===2?3.5:1.65)
   });restore();
   fade(.24,()=>skyGlyph(off+93,y+124));
   // Far poles move less; catenaries rise and settle with snare rolls.
   let bx=off+58*desktop+8*sin(clock*.34),by=219+alt+30*d+16*sin(clock*.27)+5*bass,
       dx=bx+desktop*300+11*cos(clock*.64),dy=708+32*d+alt*.56,
       reach=dx-bx;
   if(room>.01){
     fade(.43*room,()=>{
       at(dx,dy,0,.38);pole();rect(-25,835,49,266);restore();
       for(let j=0;j<5;j++){
        let y0=by+72+j*23,y1=dy+29+j*8,wave=sn*(26-4*j)+bass*8;
        line('M'+bx+' '+y0+' Q'+(bx+reach*.53)+' '+((y0+y1)*.5+82+wave)+' '+dx+' '+y1,1.6)
       }
     })
   }
   let front=live*(px*d*34+cy*.017)+33*sin(clock*.26+d)+18+8*d;
   at(front,0,0,.96);
   fade(.69+.12*encore,()=>{
     // Near buildings. Cover the central street with blank stock.
     let pos=-d*(clock*4+153*passing)+(40*sw);
     save();C.beginPath();C.rect(-156,516,237+room*100,624);C.clip();
     for(let x=pos%862-862;x<300;x+=862)city(x,1073+alt*.33+12*d+8*sin(clock*.78));
     rect(64+room*100,923,29,190);rect(52+room*100,944,13,132);
     for(let j=0;j<7;j++){rule(67+room*100,931+j*12,77+room*100,931+j*12,3.7,P)}
     restore()
   });
   restore();
   let size=.68+.24*room-.19*encore;
   let xx=bx-28+drift*d*.54+sw*12,yy=by+27*encore;
   if(room<.65){size*=.8;xx=xx*room+14*(1-room)}
   at(xx,yy,0,size);
   // Staff lines and listeners.
   const stress=18*sn+6*kick+7*live*cos(phase*.25);
   for(let j=0;j<5;j++){
     let base=104+j*21,knee=base+stress+39-10*j,dist=base-38+j*5;
     line('M0 '+base+'Q-176 '+knee+' -392 '+dist,2.45)
   }
   pole();rect(-25,827,49,Math.max(0,(1005-yy)/size-824));
   if((1005-yy)/size>831)rule(-19,831,-19,(1005-yy)/size,2.4,P);
   at(7,1,-.105+.09*voice+.03*sin(clock*.56),.87+.21*voice);
   speaker();
   for(let j=0;j<3;j++){
    let x=193+j*20+voice*19,y=34+j*11+31*voice;
    fade(.29+.71*voice,()=>line('M'+x+' -'+y+' q'+(17+7*j)+' '+y+' 0 '+(y*2),3.85+j*.36,R))
   }
   restore();
   restore();
   // Birds in the aural foreground are drawn at their actual landing sites.
   let flock=max(room*(.96-.25*encore),.88*ease(t,125.62,126.57)*(1-ease(t,131.51,132.72))*live);
   if(flock>.01)fade(flock,()=>{
     for(let j=0;j<4;j++){
       let q=(j+1.82)/6.63,m=1-q,jj=j,
           y0=by+72+jj*23,y1=dy+29+jj*8,wave=sn*(26-4*jj)+bass*8,
           X=bx+reach*(q*q+2*q*m*.53),Y=m*m*y0+2*q*m*((y0+y1)*.5+82+wave)+q*q*y1,
           h=(j%2?wh:horn)*((pitch[j%2?'whistle':'horn']||0)%4===j?1:.32);
       let wingAt=j*.194+(d<0?.28:0),rise=ease(t,125.46+wingAt,126.57+wingAt)*(1-ease(t,130.48+wingAt,131.53+wingAt))*live;
       if(rise>.001){
         let a=ease(t,125.46+wingAt,131.53+wingAt),turn=sin(a*tau),flap=sin(2*phase+j),
             u=X+(.61+.21*turn)*rise*(span-X),v=Y-rise*(Y-92-22*j-22*d-32*turn),
             scale=.65+rise*(.36+.25*cos(tau*a));
         at(u,v,-.19*turn,scale*(a<.54?1:-1),scale);
         swallow();at(0,-3,0,1,.16+flap*.84);shape('M-12 2Q-23 -29 -51 -41Q-15 -41 6 -6L3 2Z',K);line('M-9 -6L-30 -31M-6 -8L-22 -29',1.27,P);restore();restore();continue
       }
       at(X,Y-12-h*54,-.27*h,j%3?.77:-.66,.77);crow();
       if(h>.03){at(0,-4,.26-h*1.3,h+.34);shape('M-10 4Q-32 -32 -9 -60L-6 -48L2 -53L0 -43L13 -44L8 -36Q20 -8 -1 4Z',K);line('M-5 -5L-9 -40M-1 -6L-2 -38',1.3,P);restore()}
       restore()
     }
   });
   restore()
 }
 restore()
}

return draw
};
