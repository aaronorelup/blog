/* A pair of deterministic 96-frame shots. Both players share a clock and a frame index. */
(()=>{
const names=window.pairNames={...window.opticNames,
 shape:['Contour design','Interior detailing','Both inspectors have the same badge. When their colors disappear, only one still has the tilted crest above its visor.',55],
 space:['Open negative space','Silhouette tangency','Watch the yellow glove. An open triangle separates hand and face in A. In B the two edges touch and merge into one shape.',55],
 repeat:['Motif repetition','Visual density','Both rooms fill at the same rate. Follow the little inspector. A repeated silhouette becomes a line of officials. A dense room can contain just as many things without forming that line.',66],
 scale:['Relative scale','Close-up','The head reaches the same size on both sides. Use the doorway to judge whether the person grew or the camera moved closer.',59],
 spacing:['Eased spacing','Linear spacing','The dots mark the same six-frame intervals. Both seals arrive on frame 48. B travels equal distances. A lingers, rushes through the middle, then brakes.',24],
 anticipate:['Anticipation','Follow-through','Look at frame 32. A has already pulled back. B waits, then hits at the same time. After contact, a loose tie in B keeps moving. A windup predicts the hit. Follow-through is evidence of the hit.',32],
 overlap:['Overlapping action','Synchronous rotation','The red shoulder starts the wave in A. The elbow and glove follow six frames apart. In B every joint starts and stops together. Follow the dotted path of the cuff.',34],
 plant:['Planted contact','Foot sliding','Use the lit strips as fixed marks. Both hips move the same distance. A bends through the knees to keep the feet on their marks. In B both shoes travel with the hips.',42],
 phase:['Phase offset','Frequency offset','A puts six frames between neighbors on the same 48-frame cycle. In B every bow starts together but the periods differ. Compare frames 12 and 60.',60],
 step:['Constant interpolation','Linear interpolation','Watch the glove. The key poses agree every 12 frames. A holds each pose. B fills the intervals. Both movies play at 24 frames per second.',42],
 cut:['Hard cut','Cross-dissolve','Step from 47 to 48. A replaces one shot with another instantly. In B a ghost of the old frame survives the transition.',48],
 smash:['Smash cut','Continuity cut','Both edits are instant. A jumps from a heroic launch to a dull service desk. B changes angle and continues the launch. The change of register supplies the punch line.',52],
 lower:['Broadcast lower third','Status HUD','Look at the bottom strip. A introduces a person to viewers. B tells a player how much charge remains. They can occupy the same space and serve different people.',62],
 ui:['Diegetic display','Screen-space HUD','Follow the camera across the desk. The display in A travels with the counter and passes behind a post. In B it stays attached to the screen.',56],
 hierarchy:['Focal contrast','Uniform emphasis','Track the active switch. In A only the target lights up. In B every station gets a glow of equal strength. The moving triangle is identical.',36],
 odd:['Deadpan incongruity','Non sequitur','A solemn inspector stamps a cloud after it rains into a measuring glass. In B the cloud changes into unrelated things. Only A gives you enough of a rule to predict the outcome.',66]
};
const {PI,sin,cos,abs,min,max,sqrt}=Math,τ=PI*2,U=x=>max(0,min(1,x)),E=x=>(x=U(x),x*x*(3-2*x)),ramp=(x,a,b)=>E((x-a)/(b-a)),phase=(x,a,b,c,d)=>ramp(x,a,b)-ramp(x,c,d);
const ink='#101a2d',blue='#1a3a9f',sky='#84ecef',ice='#e9f5eb',red='#ff583f',hot='#a82f38',gold='#ffd64b',lime='#dcff64',dark='#142947',warm='#fcf2d9';
function draw(g,id,side,f,variant){
 if(window.opticNames[id])return window.drawOptics(g,id,side,f);
 const A=side===0,t=f/96,w=t*τ,v=sin(w),beat=phase(f,14,41,64,92);
 const box=(x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,a,b,r);g.fill()};
 const disk=(x,y,r,c,b=r)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,b,0,0,τ);g.fill()};
 const line=(x,y,X,Y,c,l=2)=>{g.strokeStyle=c;g.lineWidth=l;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()};
 const shape=(pts,c)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill()};
 const text=(s,x,y,c=ice,size=16,align='center')=>{g.font='900 '+size+'px Arial';g.textAlign=align;g.fillStyle=c;g.fillText(s,x,y)};
 const paint=(x,y,S,angle,p)=>{g.save();g.translate(x,y);g.rotate(angle);g.scale(S,S);p();g.restore()};
 const grad=(y,d,c1,c2)=>{const z=g.createLinearGradient(0,y,0,d);z.addColorStop(0,c1);z.addColorStop(1,c2);return z};
 const fade=(o,p)=>{if(o<=0)return;g.save();g.globalAlpha*=U(o);p();g.restore()};
 function room(dx=0){
 box(0,0,400,232,grad(0,159,'#123d52','#357476'));box(0,152,400,80,grad(152,226,'#476a70','#1a344d'));
 for(let i=-2;i<=10;i++){const x=i*56+dx;line(x,0,x,151,'#ffffff15');line(x,152,200+(x-200)*1.65,232,'#0d2b3e99')}
 for(let j of [158,174,204,226])box(0,j,400,1,'#b9f0eb38');
 box(0,140,400,12,ink);box(0,143,400,3,gold);
 for(let i=-1;i<5;i++){const x=36+dx+i*112;box(x,4,70,6,sky,2);box(x,5,70,2,'white');shape([[x,10],[x+70,10],[x+124,160],[x-54,160]],'#95eee80b')}
 }
 const shadow=(x,y,sz=47)=>disk(x,y,sz,'#06141d66',sz*.15);
 function glove(x,y,r=0,c=gold){
 paint(x,y,1,r,()=>{box(-10,-9,23,19,c,7);box(-10,-13,12,9,c,5);if(c!==ink){line(6,-6,6,3,'#cf792b',1.7);line(10,-4,10,3,'#cf792b',1.6);line(-6,-9,0,-9,ice,2)}})
 }
 function sleeve(x,y,X,Y,c=blue,l=17){line(x,y,X,Y,ink,l+4);line(x,y,X,Y,c,l);if(c!==ink)line(x,y-3,X,Y-3,'#ffffff32',l*.28)}
 function head(x,y,q=0,mono=false,fin=false){
 const h=mono?ink:ice,c=mono?ink:red;
 paint(x,y,1,q,()=>{if(fin){shape([[-23,-6],[-29,-35],[1,-28],[2,-18],[-16,-14]],c);disk(-24,-33,7,mono?ink:gold)}
 box(-26,-23,52,49,ink,17);box(-24,-21,48,43,h,15);
 box(-28,-16,56,12,c,3);box(-8,-9,44,7,c,3);disk(-23,3,6,mono?ink:gold);box(-11,0,31,11,ink,5);
 disk(11,4,3,mono?ink:sky);line(5,16,13,16,ink,2);
 if(!mono){text('07',-5,-7,ice,10);line(-18,12,-11,12,'#9bb9ba',3)}})
 }
 function figure(x,y,s=1,opts={}){
 const {bend=0,hip=0,skate=0,lean=0,mask=false,fin=false,arms=0,pose=0,tie=0}=opts;
 const color=mask?ink:blue,c=mask?ink:red,h=mask?ink:gold,hand=mask?ink:ice;
 paint(x,y,s,0,()=>{
 shadow(0,0,53);const H=-65+bend;
 for(let d of [-1,1]){
 const xf=d*30+skate,yf=-8,tx=hip+d*10,ty=H,dx=xf-tx,dy=yf-ty,L=Math.hypot(dx,dy)||1,off=sqrt(max(0,34*34-L*L/4)),K=(xf+tx)/2+d*off*dy/L,Y=(yf+ty)/2-d*off*dx/L;
 sleeve(tx,ty,K,Y,color,16);sleeve(K,Y,xf,yf,color,14);box(xf-12,-12,30,13,ink,6);box(xf-11,-4,28,4,hand,2);
 }
 paint(hip,H,1,lean,()=>{
 box(-23,-51,46,58,ink,9);box(-21,-50,42,50,color,9);
 shape([[-20,-43],[19,-43],[17,-33],[-20,-26]],hand);box(-21,-7,42,6,c);
 paint(5,-43,1,tie,()=>shape([[0,0],[5,0],[9,25],[4,32],[-2,25]],c));
 head(0,-69,pose*.055,mask,fin);
 sleeve(-19,-37,-29,-12,color,15);sleeve(-29,-12,-13,-9,color,14);glove(-11,-9,0,h);
 const e=arms?arms[0]:[35,-15],a=arms?arms[1]:[47,-36];
 sleeve(20,-38,e[0],e[1],color,16);sleeve(e[0],e[1],a[0],a[1],c,13);glove(a[0],a[1],pose,h)
 })
 })
 }
 function door(x){box(x-29,80,58,74,ink);box(x-26,82,52,69,'#478585');box(x-20,88,40,25,'#b5e3d9');disk(x+18,126,3,gold);box(x-19,63,38,12,ink);text('EXIT',x,73,ice,10)}
 function globe(x,y,s,c=gold){disk(x,y+3,s,ink);disk(x,y,s,c);disk(x,y-3,s*.7,ink);text('7',x,y+s*.26,ice,s*.96);disk(x-s*.45,y-s*.61,s*.14,ice)}
 function launch(z,zoom=1){
 const u=ramp(z,4,83),Y=202-145*u;
 box(0,0,400,232,grad(0,232,'#0c1845','#544b91'));
 paint(200,116,zoom,0,()=>{g.translate(-200,-116);
 for(let i=0;i<40;i++){let x=i*73%405,y=(i*41+380*u)%250-20;line(x,y,x,y+10+i%20,i%3?'#95e8f577':'#ebfcff',i%4?2:4)}
 disk(310,35,36,'#fae199');disk(320,25,30,'#26295c');shape([[179,Y+17],[201,Y+92+sin(w*11)*10],[221,Y+17]],red);shape([[187,Y+12],[200,Y+68],[213,Y+12]],gold);
 globe(200,Y,35,red);})
 }
 function desk(){
 room();figure(205,231,1.22,{lean:.04*v,bend:sin(w*3)*3});box(0,151,400,81,'#ac6441');box(0,151,400,9,warm);box(0,164,400,6,'#642f2b');box(127,178,145,34,ink,3);text('WINDOW  07',199,201,ice,18);box(55,120,42,29,warm,4);disk(76,120,21,ice,4);disk(76,120,18,'#51362d',3)
 }
 room();
 if(id==='shape'||id==='space'){
 const closed=id==='space'&&!A, mono=f>=44&&f<80;
 box(0,0,400,232,grad(0,200,'#f3ce70','#f5f0db'));disk(195,122,102,'#fff8e8');
 const a=phase(f,3,40,74,95);
 figure(182,216,1.07,{fin:id==='shape'&&A,lean:.08*v,mask:mono,arms:[[40,-15-33*a],[47+(closed?-19:15)*a,-29-39*a]]});
 if(!mono&&id==='shape'&&!A){for(let j=0;j<4;j++)disk(168+j*7,123,3,[gold,red,sky,ice][j])}
 if(mono)text('INK',35,32,ink,14);return
 }
 if(id==='repeat'){
 for(let i=0;i<8;i++){let z=ramp(f,i*7,i*7+12)*(1-ramp(f,79+i,87+i));if(!z)continue;
 const x=50+i%4*98,y=132+Math.floor(i/4)*83;
 if(A||i===0)figure(x,y,.68*z,{lean:.12*sin(w*3),arms:[[43,-28],[43,-54]]});
 else paint(x,y,1,0,()=>{shadow(0,0,40);paint(0,-43*z,z,.14*sin(w*2+i),()=>{if(i%3===0){box(-36,-43,72,83,hot,7);box(-29,-33,58,29,sky,2);box(-19,10,38,9,gold)}else if(i%3===1)globe(0,0,42,i===1?red:sky);else{shape([[-38,37],[0,-49],[38,37]],i===2?gold:sky);disk(0,12,13,ink)}})})
 }return
 }
 if(id==='scale'){
 let s=1+1.65*beat;g.save();g.translate(200,184);if(!A)g.scale(s,s);g.translate(-200,-184);room();door(261);door(139);figure(200,184,.38*(A?s:1),{lean:.08*v});g.restore();return
 }
 if(id==='spacing'){
 const pos=(j,which)=>{let end=variant&&which?30:48,p=U((j-6)/(end-6));return 45+310*((which&&!variant?p:E(p))-ramp(j,65,93))};
 const px=pos(f,!A);box(29,110,342,10,ink,3);box(354,38,3,148,sky);
 for(let j=6;j<=48;j+=6){const x=pos(j,!A);disk(x,157,4.7,f>=j?gold:ink);line(x,137,x,146,ice,1.4)}
 shadow(px,184,31);globe(px,104,31,red);
 const contact=variant&&!A?30:48;
 if(f>=contact&&f<=63){disk(355,51,12,lime);text('✓',355,57,ink,17)}
 text('F'+contact+'   /   ARRIVAL',202,211,ice,15);return
 }
 if(id==='anticipate'){
 const wind=A?phase(f,10,32,33,47):0,hit=phase(f,34,48,57,85),swing=!A&&f>48?sin((f-48)*.26)*Math.exp(-(f-48)/18)*1.55:0;
 const x=165+hit*26-22*wind;
 const recoil=phase(f,48,53,53,72);
 const tip=285+recoil*21;
 box(tip,34,11,171,ink,4);box(tip-18,80,28,45,red,6);box(tip-18,82,7,41,f>=48&&f<57?gold:warm,3);
 figure(x,201,1.08,{bend:wind*10,lean:-wind*.22+.12*hit,arms:[[39-9*wind,-18-15*hit],[38-24*wind+16*hit,-34+6*wind-2*hit]],tie:swing});
 if(f>=48&&f<57)for(let i=0;i<7;i++){const a=i*.75,L=f-47;line(268+cos(a)*L*3,101+sin(a)*L*3,268+cos(a)*(L*3+9),101+sin(a)*(L*3+9),gold,3)}
 text(f<34?(A?'LOAD':'HOLD'):f<48?'STRIKE':f<57?'CONTACT':'RECOVER',62,32,ice,14);return
 }
 if(id==='overlap'||id==='step'){
 const stepped=id==='step',keyed=x=>{let a=U(x/96)*8,n=Math.floor(a),z=[.9,.4,-.7,-1.2,-.5,.8,-.65,.12,.9];return z[n]+(A?0:a-n)*((z[n+1]??z[n])-z[n])};
 const pose=j=>{const drift=(d)=>stepped?keyed((j+96)%96):1-2*phase(j,12+(A?d:0),33+(A?d:0),51+(A?d:0),76+(A?d:0));
 let x=124,y=117,pts=[[x,y]];for(let i=0;i<3;i++){let a=drift(6*i)*(.46+.115*i);x+=cos(a)*[61,60,32][i];y+=sin(a)*[61,60,32][i];pts.push([x,y])}return pts};
 box(49,86,80,168,blue,16);box(52,135,70,11,ice);head(85,59);
 for(let k=16;k>0;k--){let a=pose(max(0,f-k))[3];disk(...a,3,'#bff7e67d')}
 const pts=pose(f);for(let i=0;i<3;i++){sleeve(...pts[i],...pts[i+1],i===1?blue:red,28-i*4);disk(...pts[i],13-i*2,ink);disk(...pts[i],8-i*2,ice)}glove(...pts[3],0,gold);
 if(stepped)for(let j=0;j<8;j++)box(224+19*j,16,14,6,j===Math.floor(f/12)?gold:ink);return
 }
 if(id==='plant'){
 const h=-16+32*beat;
 for(const x of [170,230]){box(x-13,199,32,8,lime);box(x,209,3,13,ice)}
 figure(200,200,1,{hip:h,skate:A?0:h,lean:.15*v,bend:11-4*cos(w*2),arms:[[41,-41],[65,-45]]});
 line(184,34,216,34,'#87e0d4');disk(200+h,34,5,gold);return
 }
 if(id==='phase'){
 for(let i=0;i<5;i++){const angle=τ*(A?(f-6*i)/48:f/(48-4*i)),z=(1-cos(angle))*.5,x=43+i*77;
 figure(x-10,198,.58,{lean:z*.84,bend:z*9});disk(x,52,18,ink);line(x,52,x+13*sin(angle),52-13*cos(angle),gold,3);disk(x,52,3,red)}
 return
 }
 if(id==='cut'||id==='smash'){
 launch(f);const blend=A||id==='smash'?+(f>=48):ramp(f,31,65);
 fade(blend,()=>id==='smash'&&!A?launch(f,1.5):desk());return
 }
 if(id==='lower'){
 desk();const d=phase(f,4,24,75,94);
 paint(-338*(1-d),0,1,0,()=>{box(12,156,310,57,ink,5);box(12,156,9,57,red);
 if(A){text('M. KIRI',36,184,warm,23,'left');text('DEPARTMENT OF RAIN',36,203,sky,13,'left');box(236,165,71,22,hot);text('LIVE',271,181,ice,14)}
 else{const k=U(f/77);text('CHARGE',36,182,ice,16,'left');box(36,190,255,9,dark);box(36,190,255*k,9,lime);text(Math.round(k*100)+'%',265,182,lime,17)}});return
 }
 if(id==='ui'){
 const offset=80*cos(w);
 room(.4*offset);figure(158+offset,207,1,{lean:.1*v});box(0,159,400,74,'#254051');box(0,159,400,10,ice);
 function display(x,y){box(x-54,y-19,108,40,ink,5);text('№  0'+(f<48?'7':'8'),x,y+10,lime,28)}
 if(A){box(231+offset,118,8,44,ink);display(235+offset,118)}
 box(310+offset*1.6,0,23,232,'#0b1427');box(310+offset*1.6,0,4,232,'#486671');
 if(!A)display(235,118);return
 }
 if(id==='hierarchy'){
 const j=Math.floor(f/16);
 for(let i=0;i<6;i++){
 let x=45+i*62,lit=i===j||!A;
 box(x-27,65,54,97,'#141e33',8);box(x-22,70,44,59,lit?red:'#385361',5);
 if(lit){g.shadowColor=gold;g.shadowBlur=20}disk(x,100,14,lit?gold:'#78979d');g.shadowBlur=0;
 box(x-17,140,34,8,lit?ice:'#5b7780',3);if(i===j)paint(x,47+4*sin(τ*f/16),1,0,()=>shape([[-12,-8],[12,-8],[0,7]],ice))
 }return
 }
 if(id==='odd'){
 figure(91,203,1.01,{arms:[[47,-30],[66,-54+36*phase(f,42,56,62,79)]]});
 box(12,156,374,65,warm);box(12,181,374,40,'#a3c7c6');box(34,185,215,31,ink);text('RAINFALL OFFICE',142,207,ice,17);
 if(A||f<27){for(let i=0;i<5;i++)disk(237+i*18,58-14*sin(i*.9)+4*v,21,ice)}
 else if(f<54)globe(274,58,35);else paint(269,54,1,w,()=>{box(-42,-6,84,12,red);box(-6,-42,12,84,red)});
 if(A||f<27)for(let i=0;i<4;i++){let h=80+(f*3+i*14)%44;line(256+i*10,h,256+i*10,h+7,sky,3)}
 box(250,116,48,57,ink,6);box(254,121,40,47,ice);box(254,168-42*U(f/55),40,42*U(f/55),sky);for(let i=0;i<4;i++)box(254,130+i*9,12,2,blue);
 if(f>54){paint(161,149,1,-.14,()=>{box(-50,-17,100,28,A?red:blue,2);text(A?'PAID':'BANANA',0,4,ice,15)})}
 }
}


let dispose=()=>{},rate=1,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
window.initCompare=(host,id,title,yes,no)=>{
 dispose();
 let variant=false,frame=playing?0:names[id][3],visible=false,request,last=0,position=frame;
 const cues={anticipate:[[10,'Ready'],[32,'Load'],[48,'Contact'],[55,'Follow-through']],spacing:[[6,'Release'],[24,'Midpoint'],[48,'Arrival']],overlap:[[20,'Shoulder'],[32,'Elbow'],[45,'Wrist']],plant:[[8,'Shift left'],[42,'Shift right']],phase:[[12,'First pass'],[60,'Second pass']],cut:[[47,'Before'],[48,'After']],smash:[[47,'Before'],[48,'After']],step:[[36,'Key pose'],[42,'In-between']]};
 const [one,two,hint,stop]=names[id];
 host.innerHTML=`<div class="cmpstage">
 ${id==='spacing'?'<div class="chips variant"><button class="chip on" data-shift="0">Change spacing</button><button class="chip" data-shift="1">Change timing</button></div>':''}
 <div class="cmpgrid">${[one,two].map((name,i)=>`<div><div class="cmptitle"><small>${i?'B':'A'}</small><strong>${name}</strong></div><canvas width="800" height="464" aria-label="${esc(name)} in motion"></canvas></div>`).join('')}</div>
 <div class="cmpline"><button class="tiny" data-action="run"></button><button class="tiny" aria-label="Step one frame back" data-action="back">‹</button><button class="tiny" aria-label="Step one frame forward" data-action="forward">›</button><input aria-label="Frame for both comparisons" type="range" min="0" max="95" value="${frame}"><output></output><button class="tiny" aria-label="Change playback speed" data-action="speed"></button></div>
 <div class="cmpfoot"><div class="flow moments"></div><p class="small"></p></div></div>
 <details class="cmpnotes"><summary>How the terms apply to the reference</summary><div class="pair"><div><h4>${one}</h4><p>${yes}</p></div><div><h4>${two}</h4><p>${no}</p></div></div></details>`;
 const contexts=$$('canvas',host).map(el=>el.getContext('2d')),control=k=>$('[data-action="'+k+'"]',host),seek=$('input',host),out=$('output',host),buttons=$$('.cmptitle strong',host);
 function paint(){
  contexts.forEach((g,i)=>{g.save();g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,400,232);draw(g,id,i,frame,variant);g.restore()});
  seek.value=frame;out.textContent='F'+pad(frame);seek.setAttribute('aria-valuetext','Frame '+frame+' of 95');control('run').textContent=playing?'Ⅱ Pause':'▶ Play';control('speed').textContent=rate+'×'
 }
 function next(now){if(!visible||!playing)return;if(!last)last=now;position=(position+Math.min(150,now-last)*rate*.024)%96;last=now;let n=Math.floor(position);if(n!==frame){frame=n;paint()}request=requestAnimationFrame(next)}
 function reset(){cancelAnimationFrame(request);last=0;if(visible&&playing)request=requestAnimationFrame(next)}
 function go(n){position=frame=(96+n)%96;playing=false;paint();reset()}
 function change(){
 const reads=variant?[[6,'Release'],[30,'B arrives'],[48,'A arrives']]:(cues[id]||[[stop,'Freeze the difference']]);
 $('.moments',host).innerHTML=reads.map(([v,label])=>`<button data-freeze="${v}">${label} <b>F${pad(v)}</b></button>`).join('');
 $$('.moments button',host).forEach(b=>b.onclick=()=>go(+b.dataset.freeze));
 $('.cmpfoot p',host).textContent=variant?'Both follow the same easing curve. B covers the route in 24 frames. A takes 42. The pop at the finish separates arrival time from the distribution of the positions.':hint;
 if(id==='spacing'){buttons[0].textContent=variant?'Longer duration':one;buttons[1].textContent=variant?'Shorter duration':two}
 paint()
 }
 $$('[data-shift]',host).forEach((b,i)=>b.onclick=()=>{variant=!!i;$$('[data-shift]',host).forEach((x,n)=>x.classList.toggle('on',i===n));change()});
 seek.oninput=()=>go(+seek.value);control('run').onclick=()=>{playing=!playing;paint();reset()};control('back').onclick=()=>go(frame-1);control('forward').onclick=()=>go(frame+1);
 control('speed').onclick=()=>{rate=rate===1?.5:rate===.5?.25:1;paint()};
 const vis=new IntersectionObserver(([e])=>{visible=e.isIntersecting;reset()});vis.observe(host);change();
 dispose=()=>{visible=false;cancelAnimationFrame(request);vis.disconnect()}
};
})();
