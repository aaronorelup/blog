(() => {
'use strict';
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)],tag=(type,text,cls)=>{
 const el=document.createElement(type);
 if(text!=null)el.textContent=text;
 if(cls)el.className=cls;
 return el;
};
const button=(label,cls,job)=>{const b=tag('button',label,cls);b.type='button';b.onclick=job;return b};
const svg=name=>{const n=$('play').firstElementChild.cloneNode(true);icon(n,name);return n};
function icon(el,name){
 const u=el.querySelector('use'),ref='#s-'+name;
 if(u.getAttribute('href')!==ref)u.setAttribute('href',ref);
}
const D=recordData,{art,lyrics,sections,bpm,downbeat}=D,beat=60/bpm,track=$('record'),clip=$('clip'),seek=$('seek'),deck=$('deck'),stage=$('stage'),peaks=$('peaks'),beam=$('beam'),disco=$('disco'),dialog=$('sleeve'),line=$('line'),logo=document.querySelector('h1'),lock=logo.firstElementChild;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const max=Math.max,min=Math.min,abs=Math.abs,floor=Math.floor,sin=Math.sin,cos=Math.cos,pi=Math.PI,turn=pi*2,sat=(x)=>min(1,max(0,x)),ramp=x=>sat(x)**2*(3-2*sat(x));
const fmt=sec=>floor(sec/60)+':'+String(floor(sec%60)).padStart(2,'0');
const phase=(t,cues)=>cues.reduce((v,c,i)=>t>=c[0]?i:v,-1);
let w,h,dpr,vertical,split=false;
let timer=0,spin=null,activeClip=null,win=0,playingSince=0,touched=0,lyric=-1,showLyrics=true,displayTime=0,dragging=false;
const pressed=(node,v)=>node.setAttribute('aria-pressed',String(v));
const now=()=>performance.now()/1000;
const cx=peaks.getContext('2d'),fx=beam.getContext('2d'),bg=disco.getContext('2d');
function fit(cv,g,width,height){
 cv.width=Math.round(width*dpr);cv.height=Math.round(height*dpr);
 g.setTransform(dpr,0,0,dpr,0,0);
}
function layout(){
 w=stage.clientWidth;h=stage.clientHeight;vertical=w/h<=1.15;
 dpr=min(2,devicePixelRatio||1);
 fit(peaks,cx,peaks.clientWidth,peaks.clientHeight);
 fit(beam,fx,w,h);fit(disco,bg,w,h);
 drawWave(displayTime);
}
function drawWave(t){
 const k=peaks.clientWidth,m=peaks.clientHeight,n=max(1,floor(k/(vertical?3:4))),dx=k/n,progress=sat(t/D.duration),scrub=progress*k;
 cx.clearRect(0,0,k,m);
 for(let i=0;i<n;i++){
  const from=floor(i*D.wave.length/n),to=max(from+1,floor((i+1)*D.wave.length/n));
  const amp=max(...D.wave.slice(from,to))||0;
  const size=max(2,amp*.0088*m),x=i*dx;
  cx.fillStyle=x<scrub?'#d82d0d':'#211c15';
  cx.fillRect(x,(m-size)*.5,max(1,dx*.62),size);
 }
 cx.fillStyle='#e9320c';cx.fillRect(max(0,min(k-3,scrub-1.5)),0,3,m);
}
function loadScene(){
 if(!$('base').getAttribute('src'))$('base').src=asset(art.hero);
 if(art.clean&&art.lead){
  const base=new Image();base.src=asset(art.clean);
  const jobs=[base.decode()];
  for(const id of ['lead','front'])if(art[id]){
   $(id).style.visibility='hidden';$(id).src=asset(art[id]);jobs.push($(id).decode());
  }
  Promise.all(jobs).then(()=>{
   $('base').src=base.src;split=true;
   $('lead').style.visibility=$('front').style.visibility='';
  }).catch(()=>{});
 }
}
// The cut list follows the bars, including the PA before the first break.
// Each shot is photographed through a moving 16:9 window. No stretching the prints.
const bill=[
 [0,'rink'],[2.24,'grin',1.19,1.02],[4,'wheels',1.47,1.03],[5.5,'ball',1,1.17],
 [6,'rink'],[7.5,'wheels',1.5,1.28],[8,'foot',1.52,1.3],[9.75,'wheels',1.14,1.36],
 [11.25,'hands',1,1.05],[13.5,'hands',1.52,1.2],[14.5,'grin',1.16,1.3],[16,'rink'],
 [17.875,'smile',1.25,1.95],[19.75,'grin',1.24,1],[22,'trail',1.27,1.02],
 [23.5,'wheels',1.1,1.27],[24,'triptych'],[26,'ball',1.4,1.01],[27,'rink'],
 [28,'foot',1.25,1.04],[29,'grin',1.41,1.08],[30,'trail',1.46,1.01],[31,'hands',1.43,1.05],[31.72,'grin',1.23,1.12],
 [32,'collar',1.63,1.3],[34,'hands',1.45,1.03],[35.75,'wheels',1.14,1.31],[36.75,'foot',1.27,1.13],
 [37.5,'wheels',1.2,1.02],[38,'rink'],[40,'glasses',1.06,1.26],[41.75,'face',1.16,1],
 [44,'duet'],[46,'face',1.02,1.15],[47.5,'ball',1.1,1.36],[48,'pair',1.22,1.03],
 [50,'ball',1.1,1],[51.66,'empty',1.05,1],[55.4,'ball',1.5,1.12],
 [56,'rink'],[57.75,'glasses',1,1.26],[59,'face',1.16,1],[60,'duet'],
 [61.75,'wheels',1.22,1.02],[62.5,'foot',1.19,1.1],[63,'triptych'],[64,'rink'],
 [65,'smile',1.32,1.78],[66,'grin',1.27,1.06],[67.5,'ball',1.01,1.3],
 [68,'glasses',1.1,1],[69,'face',1.25,1.02],[70,'duet'],[71.5,'hands',1.2,1.05],
 [72,'pair',1.19,1.01],[77.5,'pair',1,1]
];
const presets={
 wheels:['wheels',.649,.68],foot:['wheels',.293,.393],ball:['ball',.78,.39],
 hands:['hands',.47,.59],grin:['grin',.493,.227],smile:['hero',.492,.2],
 trail:['hero',.46,.57],collar:['hero',.52,.38],pair:['pair',.5,.5],
 empty:['empty',.5,.47],face:['face',.372,.2],glasses:['glasses',.42,.23]
};
const shelf=new Map(),panes=[];
for(let i=0;i<3;i++){
 const div=tag('div',null,'shot');$('shots').append(div);panes.push(div);
}
function preload(){
 for(const name of ['wheels','grin','ball','hands','pair','face','glasses','empty','hero']){
  if(!art[name])continue;
  const pic=new Image();pic.alt='';pic.src=asset(art[name]);pic.decoding='async';
  shelf.set(name,pic);
 }
}
if('requestIdleCallback' in window)requestIdleCallback(preload,{timeout:800});else setTimeout(preload,300);
function panel(index,key,x,y,sw,sh,z,drift,accent=''){
 const pane=panes[index];
 const [name,ax,ay]=presets[key],pic=shelf.get(name);
 if(!pic||!pic.naturalWidth){pane.hidden=true;return null}
 pane.hidden=false;
 if(pane.dataset.print!==name){
  const img=pic.cloneNode(false);img.decoding='sync';pane.replaceChildren(img);pane.dataset.print=name;pane.offsetCode=null;
 }
 if(pane.dataset.accent!==accent){pane.dataset.accent=accent}
 const img=pane.firstElementChild;
 // Stay inside the paper at every aspect ratio. Favor the subject's eyes or the hub of a wheel.
 const aw=max(sw,sh*16/9)*z,ah=aw*9/16;
 const lx=min(0,max(sw-aw,(sw-aw)*ax+drift*sw));
 const ty=min(0,max(sh-ah,(sh-ah)*ay));
 const realW=max(sw,sh*16/9),realH=realW*9/16;
 if(pane.offsetCode!==[x,y,sw,sh].join(',')){
  pane.offsetCode=[x,y,sw,sh].join(',');
  Object.assign(pane.style,{width:sw+'px',height:sh+'px',left:x+'px',top:y+'px'});
  img.style.width=realW+'px';img.style.height=realH+'px';
 }
 img.style.transform='translate3d('+lx+'px,'+ty+'px,0) scale('+z+')';
 return (u,v)=>[x+lx+u*aw,y+ty+v*ah];
}
const hand={x:.45,y:.8,r:80,open:true},p={x:0,y:0,id:null,active:false,catch:-100,last:-100,sx:0,sy:0,dx:0,dy:0,hit:false};
let waking=-100,hover=false;
const main=stage.parentElement;
deck.addEventListener('focusin',wake);
function wake(){waking=now();main.classList.remove('quiet')}
window.addEventListener('pointermove',wake,{passive:true});
window.addEventListener('pointerdown',wake,{passive:true});
function motion(e){
 if(!e.isPrimary)return;
 const box=stage.getBoundingClientRect();
 p.x=e.clientX-box.left;p.y=e.clientY-box.top;touched=now();p.last=touched;
 p.dx=max(-1,min(1,p.x/w*2-1));p.dy=max(-1,min(1,p.y/h*2-1));
 const near=hand.open&&Math.hypot(p.x-hand.x,p.y-hand.y)<hand.r;
 if(near!==hover){stage.classList.toggle('give',near);hover=near}
 if(p.active&&near&&!p.hit){p.hit=true;p.catch=touched}
}
stage.addEventListener('pointermove',motion,{passive:true});
stage.addEventListener('pointerleave',()=>{if(!p.active){p.dx=p.dy=0;p.last=-1}});
stage.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('nav,noscript'))return;
 p.active=true;p.hit=false;p.id=e.pointerId;stage.setPointerCapture(p.id);
 motion(e);p.sx=p.x;p.sy=p.y;
});
stage.addEventListener('pointerup',e=>{
 if(e.pointerId!==p.id)return;
 p.id=null;p.active=false;
 const tap=Math.hypot(p.x-p.sx,p.y-p.sy)<9;
 if(p.hit){if(track.paused)start();return}
 if(tap&&track.paused)start();
});
stage.addEventListener('pointercancel',()=>{p.id=null;p.active=false;p.hit=false});
function sparkle(g,x,y,r,a=0,d=.72){
 if(r<1)return;
 g.save();g.translate(x,y);g.rotate(a);g.scale(r*d,r);
 g.beginPath();g.moveTo(0,-1);
 for(let i=0;i<4;i++){g.quadraticCurveTo(.07,-.075,1,0);g.rotate(pi/2)}
 g.closePath();g.fillStyle='#fff4ba';g.fill();g.restore();
}
function dots(g,x,y,r,alpha,shade){
 const grad=g.createRadialGradient(x,y,0,x,y,r);
 grad.addColorStop(0,shade);grad.addColorStop(1,'rgba(245,118,10,0)');
 g.globalAlpha=alpha;g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1;
}
function mirror(g,x,y,t,light,k,d){
 // Patchy reflections sweep over the parquet in widening arcs.
 const length=min(w,h)*.048;
 dots(g,x,y,length*4.7,.16+.16*light,'#ffcc52');
 g.globalCompositeOperation='lighter';
 for(let i=0;i<55;i++){
  const v=(i%7+1)/7,f=1+floor(i/7),az=i*2.4+t*.6;
  const intensity=ramp(.62+.41*sin(az*1.8+i))*(.32+.68*light);
  const xx=w*(.48+cos(az)*(.15+.64*v)),yy=h*(.44+v*(.34+.29*sin(az))+.027*sin(az*2+i));
  if(xx<0||xx>w||yy>h)continue;
  g.save();g.translate(xx,yy);g.rotate((xx/w-.45)*.42);g.scale(v*1.33,v*.44);
  g.globalAlpha=intensity*(.25+.09*d);
  g.fillStyle=f%3===0?'#ffc040':'#ffeab4';
  g.beginPath();g.ellipse(0,0,length*(.31+v*.41),length*.55,0,0,turn);g.fill();
  g.restore();
 }
 g.globalCompositeOperation='source-over';
 sparkle(g,x+length*.29,y-length*.27,length*(.45+.49*k+.24*sin(t*5)),t*.31);
 sparkle(g,x-length*.32,y+length*.29,length*.48*(.65+.35*cos(5*t)),1+t*.21);
}
function ribbon(t,emphasis,offset){
 const g=fx,s=min(w,h),a=(t*1.12+offset)%1;
 g.save();g.translate(w*a*2.35-w*.64,h*(.75+offset*.14));g.rotate(-.23);
 const len=w*(.28+.45*offset),ht=s*(.0026+emphasis*.0045);
 g.beginPath();g.moveTo(-len,0);g.quadraticCurveTo(-len*.23,-ht*3.7,len,0);
 g.quadraticCurveTo(-len*.35,ht*.4,-len,0);g.closePath();g.globalAlpha=.48*emphasis;
 g.fillStyle=offset<.3?'#ff4f1a':'#ffdc67';g.fill();g.restore();
}
function tether(clock,light){
 const g=fx,{x,y,r}=hand,dt=clock-p.catch;
 if(clock-p.last>1.22&&dt>1.7&&!p.active&&!hover){
  // A soft tap in the palm invites the listener to take her hand.
  if(!reduced.matches){
   const k=(clock/3.6)%1;
   if(k<.4){
    const a=sin(pi*k/.4);g.globalAlpha=.58*a;
    sparkle(g,x,y,r*.19*(.75+a),k);g.globalAlpha=1;
   }
  }
  return;
 }
 const distance=Math.hypot(p.x-x,p.y-y),mass=ramp(1-distance/(r*3.05));
 const near=max(mass,p.active?.73:0),a=(p.active?1:ramp(1-(clock-p.last-.15)))*near;
 if(a>.01){
  const curve=g=>{g.moveTo(x,y);g.quadraticCurveTo((x+p.x)/2+sin(clock*2.2)*r*.32,(y+p.y)/2+min(r*.9,distance*.55),p.x,p.y)};
  g.save();g.globalAlpha=a;g.beginPath();curve(g);g.strokeStyle='#fb7414';g.lineWidth=max(3,r*.044);g.stroke();
  g.strokeStyle='#fff5a4';g.lineWidth=max(1.5,r*.019);g.stroke();
  sparkle(g,p.x,p.y,r*.18,clock*1.4);sparkle(g,x,y,r*.23,clock*.61);
  g.restore();
 }
 if(dt<1.55&&!reduced.matches){
  dots(g,x,y,r*2.1,.68*(1-dt/1.55),'#fff38c');
  for(let i=0;i<17;i++){
   const u=sat(dt/(.88+(i%3)*.24)),a=i*2.4-.5*u,l=(1-(1-u)**3)*r*(1.15+(i%5)*.44);
   sparkle(g,x+l*cos(a),y+l*sin(a)+u*u*r*.91,r*.21*(1-u),i+u*turn*.53);
  }
 }
}
let lastMode='',lastLayout='',introTime=0,prevClock=0,pointerX=0,pointerY=0;
function paint(t,clock){
 const staticMode=reduced.matches;
 const dt=prevClock?min(.08,clock-prevClock):0;prevClock=clock;
 const running=!track.paused||spin||dragging;
 const idle=t===0&&!running;
 if(idle)introTime+=dt;
 const sec=staticMode?0:(idle?introTime:t),beats=(t-downbeat)/beat,bar=beats/4;
 const q=sec/beat,sub=1-q%1,air=D.air[floor(t*24)]*.01||0,kick=D.low[floor(t*24)]*.01||0;
 const k=staticMode?0:(running?min(1,.82*kick+.28*sub**3):.17),d=staticMode?0:(running?air:.13);
 const encore=bar>=56&&bar<72,chorus=bar>=16&&bar<24||bar>=40&&bar<48||encore;
 const person=staticMode?0:1-Math.exp(-5.5*dt);
 pointerX+=((clock-p.last<1.9?p.dx:0)-pointerX)*person;
 pointerY+=((clock-p.last<1.9?p.dy:0)-pointerY)*person;
 const row=max(0,phase(bar,bill)),[cue,key,cropA=1,cropB=1]=bill[row];
 const amount=ramp((bar-cue)/max(.01,(bill[row+1]?.[0]||78)-cue));
 const move=staticMode?.5:amount,wide=!vertical;
 let mode=key;
 const sketch=clampTitle(bar),size=min(w,h);
 const layoutCode=[w,h,split].join(':');
 if(layoutCode!==lastLayout){
  lock.style.margin=wide?'0 0 0 2.4cqw':'0 0 19cqh';
  lock.style.width=wide?(split?'min(43.5cqw,75cqh)':'min(37cqw,80cqh)'):'min(82cqw,55cqh)';
  lastLayout=layoutCode;
 }
 const title=sketch>0&&mode==='rink'||idle;
 logo.hidden=!title;
 if(title){
  logo.style.opacity=String(sketch);
  logo.style.transform='translate3d('+((sketch-1)*w*.38-pointerX*.008*w)+'px,'+(sin(sec*1.47)*h*.003-pointerY*.008*h)+'px,0)';
 }
 if(!staticMode&&bill[row][1]==='rink'&&clock-p.catch>.23&&clock-p.catch<1.18&&!p.active&&!idle&&shelf.has('grin'))mode='grin';
 const settle=!track.paused&&clock-max(waking,playingSince)>3.35&&!dialog.open&&!deck.querySelector(':focus-visible');
 if(settle&&!main.classList.contains('wide'))main.classList.add('wide');
 if(idle)main.classList.remove('wide');
 main.classList.toggle('quiet',settle);
 if(mode!==lastMode){
  panes.forEach(div=>{div.hidden=true});lastMode=mode;
 }
 const blinking=chorus?1:.4;

 const splitView=mode==='duet'||mode==='triptych';
 const direction=spin?-1:1;
 const target=sat((t-1.4)/1.8);
 fx.clearRect(0,0,w,h);bg.clearRect(0,0,w,h);
 const panels=$('shots'),cover=$('cover');
 if(mode==='rink')panels.hidden=true;
 else panels.hidden=false;
 let rendered=false;
 hand.open=false;
 if(splitView){
  const n=mode==='duet'?2:3,thick=max(3,size*.008);
  if(!panels.classList.contains('mosaic'))panels.classList.add('mosaic');
  const pictures=n===2?(bar>60?['face','grin']:['grin','face']):['foot','wheels','hands'];
  if(pictures.every(k=>shelf.get(presets[k][0])?.naturalWidth))for(let i=0;i<n;i++){
   const target=pictures[i],rev=i%2?1:-1,scale=1+(rev>0?move:1-move)*.2+k*.018;
   rendered=panel(i,target,vertical?0:i*(w+thick)/n,vertical?i*(h+thick)/n:0,vertical?w:(w+thick)/n-thick,vertical?(h+thick)/n-thick:h,scale,rev*(move-.5)*.13,n===3&&i!==1?'print':'')||rendered;
  }
 }else if(mode!=='rink'){
  panels.classList.remove('mosaic');
  const punch=mode==='empty'||mode==='pair'?0:.012*k;
  const z=staticMode?1:cropA+(cropB-cropA)*move+punch;
  const tilt=(move-.5)*.127*(row%2===0?-1:1);
  const at=panel(0,mode,0,0,w,h,z,tilt);
  rendered=!!at;
  if(at){
   if(mode==='wheels'||mode==='foot'){
    const pt=at(.653,.804);sparkle(fx,...pt,size*(.025+.047*d),sec*3);
    const v=at(.319,.469);
    dots(fx,v[0],v[1],size*.23,.12,'#ffc45c');
   }
   if(mode==='grin'||mode==='smile'){
    const isGrin=mode==='grin';
    const xy=at(isGrin?.315:.457,isGrin?.699:.785);
    hand.x=xy[0];hand.y=xy[1];hand.r=size*.19;hand.open=true;
    const ear=at(isGrin?.476:.435,isGrin?.288:.286);
    sparkle(fx,...ear,size*.023*(.3+d*.7),sec*.48);
   }
   if(!staticMode&&mode==='ball')orbit(fx,at,sec,k,d);
   if(!staticMode&&(mode==='face'||mode==='glasses')){
    const eye=mode==='face'?at(.434,.157):at(.481,.141);
    sparkle(fx,...eye,size*(.012+.025*d),sec*.46);
   }
   if(!staticMode&&mode==='pair'){
    const point=at(.51,.495);
    glowPair(fx,at,point,sec,k,bar);
   }
   if(!staticMode&&(mode==='wheels'||mode==='foot')){
    rims(fx,at,sec,k,d,bar);
   }
  }
 }
 if(!rendered){
  panels.hidden=true;cover.hidden=false;
  const half=sin(q*turn/16),step=sin(q*turn/8+.21);
  // Translate full layers only. Her body stays one rigid drawing.
  const glide=staticMode?0:wide?.009+.013*target:.003+.007*target;
  const z=1+glide*(1.2+cos(q*turn/16))+.007*k;
  const shift=split&&wide?(t<6?.095:.072)*w:0;
  const ax=.5,ay=wide?.018:0;
  const tug=p.active&&p.hit?sat((clock-p.catch)*6):0;
  const dx=split?(shift*max(.24,sketch)+w*(-pointerX*.009+half*glide*.63))+tug*max(-.06*w,min(.06*w,p.x-p.sx)):0;
  const dy=split?min(0,(step-1)*.004*h+pointerY*h*.002):0;
  const lead=$('lead'),base=$('base'),field=$('field');
  const fw=max(w,h*16/9),fh=fw*9/16;
  const ox=(w-fw)*ax,oy=(h-fh)*ay;
  field.style.setProperty('--x',ax*100+'%');field.style.setProperty('--y',ay*100+'%');
  const tx=split?(pointerX*.9+half*.47)*w*.007:0;
  const bz=1+2*abs(tx)/w+.008+.004*k;
  const hz=split?z:1+.009*step+.01;
  const gw=split?h*16/9:fw,gh=split?h:fh;
  Object.assign(lead.style,{width:gw+'px',height:gh+'px',left:((w-gw)*ax)+'px',top:((h-gh)*ay)+'px'});
  base.style.transform='translate3d('+tx+'px,0,0) scale('+bz+')';
  lead.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+hz+')';
  const world=(x,y)=>[w*ax+(x-ax)*gw*hz+dx,h*ay+(y-ay)*gh*hz+dy];
  const palm=world(.454,.801),ear=world(.465,.287);
  hand.open=true;hand.x=palm[0];hand.y=palm[1];hand.r=min(w*.28,gw*.096);
  if(!staticMode){
   const bx=w*.5+(.093*fw+ox-w*.5)*bz+tx,by=.112*fh+oy;
   mirror(split?bg:fx,bx,by,sec,k+.2,k,d);
   sparkle(fx,...ear,size*(.009+.015*(.5+.5*sin(sec*2.1))+.017*d),-.4+sec*.55);
  }
 }else cover.hidden=true;
 if(hand.open)tether(clock,k);
 if(!staticMode&&(chorus||mode==='wheels'||mode==='foot'||spin)){
  for(const n of [.12,.37,.59,.74,.94])ribbon(sec*direction+.01,spin?1:.57*blinking+.37*k,n);
 }
 if(!staticMode&&row&&bar>=4&&bar<72&&mode!=='empty'&&mode!=='pair'){
  const s=(bar-cue)*4/.47;
  if(s<1&&(cue%4===0||cue%2!==0&&encore)){
   // An ink streak on the cut, half a beat long.
   const at=w*(1.36*s-.25);
   fx.save();fx.translate(at,0);fx.transform(1,0,.25,1,0,0);
   for(const [x,width,color] of [[0,.035,'#ffe4a5'],[.05,.007,'#ff4517'],[.075,.003,'#ffe5ae']]){
    fx.fillStyle=color;fx.globalAlpha=.75*(1-s);fx.fillRect(w*x,0,w*width,h);
   }
   fx.restore();
  }
 }
 // Closing time. A single pool of light remains for the last pair of skaters.
 const lights=ramp((bar-51.7)*1.3)*(1-ramp((bar-55.4)*2.5));
 if(lights>0)panels.style.opacity=1-lights*.35;else panels.style.opacity='';
}
function clampTitle(bar){return 1-ramp((bar-1.42)*1.8)}


// Glints are projected, never attached to the viewport. The axes describe each
// physical wheel on the original 1280 x 720 plate, before the moving crop.
function photographer(g,at){
 const [x,y]=at(0,0),[a,b]=at(1,1);
 g.save();g.translate(x,y);g.scale((a-x)/1280,(b-y)/720);
}
function rims(g,at,t,k,d,bar){
 photographer(g,at);
 const axles=[[846,567,40,64,.018],[639,449,22,45,.24],[307,309,21,30,.19],[412,362,22,32,.17]];
 for(const [x,y,rx,ry,roll] of axles){
  g.save();g.translate(x,y);g.rotate(roll);g.scale(rx,ry);
  const a=t/beat*turn*1.7;
  g.lineWidth=.068;g.lineCap='round';
  for(let i=0;i<4;i++){
   const start=i*1.67+a;
   g.beginPath();g.arc(0,0,i%2?.8:.5,start,start+.39);
   g.strokeStyle=i%2?'#ff9f52':'#fcd683';g.globalAlpha=.18+i*.04;g.stroke();
  }
  g.restore();
 }
 // Two nested pencil strokes write the first line into the floorboards.
 if(bar>=8&&bar<9.8){
  const u=sat((bar-8.08)*1.23),a=ramp((bar-8)*5)*(1-ramp((bar-9.2)*2));
  const [x]=at(.29,.3);
  g.restore();g.save();g.translate(vertical?w*.39:max(w*.12,x-w*.135),vertical?h*.162:h*.37);g.rotate(-.22);g.scale(min(h/710,w/585),min(h/710,w/585));
  const curve=new Path2D('M-63,-37 C-56,-116 70,-130 70,-57 C70,0 -8,-3 -1,48');
  g.lineCap='round';g.lineJoin='round';g.setLineDash([350*u,450]);
  for(const [size,color,q] of [[20,'#241711',.48],[10,'#fff8c1',1]]){
   g.strokeStyle=color;g.fillStyle=color;g.lineWidth=size;g.globalAlpha=q*a;g.stroke(curve);
   if(u>.85){g.beginPath();g.arc(2,88,size*.45+6,0,turn);g.fill()}
  }
 }
 g.restore();
}
function orbit(g,at,t,k,d){
 photographer(g,at);
 const a=t*.84;
 // Reflections travel across the facets of the mirror ball. X & Y come from
 // projecting latitude rings onto the artwork's sphere.
 for(let i=0;i<18;i++){
  const v=(i/18-.5)*pi,cv=cos(v);
  for(let j=0;j<42;j++){
   const u=j*turn/42+a,cu=cos(u),su=sin(u);
   if(cu<0)continue;
   const x=1046+322*cv*su,y=355+331*sin(v)+31*cv*cu;
   const caustic=(cos(7*u+v*4-a*3)+sin(6*v-u*2+t)+cos(11*u-5*v))/3;
   if(caustic<.48)continue;
   g.save();g.translate(x,y);g.rotate(.16*su-v*.2*su);
   g.fillStyle=i%5?'#ffdf61':'#ffffe6';
   g.globalAlpha=sat((caustic-.48)*1.37+.09*d);
   g.fillRect(-19*cv*cu,-21*cv,38*cv*cu,42*cv);
   g.restore();
  }
 }
 for(const [x,y,idx] of [[980,185,1],[1171,300,2],[887,346,3]]){
  const intensity=.5+.5*cos(a*5+idx*1.86);
  dots(g,x,y,110+75*intensity,.19+.45*intensity,'#fff879');
  sparkle(g,x,y,22+46*intensity+22*k,t*.38+idx*.5);
 }
 for(let i=0;i<22;i++){
  const phi=i*2.3+t*.58,xx=494+650*cos(phi)*(.73+.051*(i%4)),yy=186+324*sin(phi);
  g.save();g.translate(xx,yy);g.rotate(-phi*.4);g.fillStyle='#fcdf77';
  g.globalAlpha=.13+.26*(.5+.5*sin(9*phi));g.fillRect(-11,-8,20+i%6,16);g.restore();
 }
 g.restore();
}
function glowPair(g,at,point,t,k,bar){
 photographer(g,at);
 const arc=turn*(t/beat/16),last=bar>=72;
 for(let j=0;j<22;j++){
  const q=j*turn/22+arc;
  const r=1+(j%3)*.18;
  const x=650+207*r*cos(q),y=365+79*r*sin(q);
  const intensity=.5+.5*sin(q*3+t*.51);
  g.globalAlpha=(last?.44:.22)*intensity;g.fillStyle='#ffcd62';
  g.save();g.translate(x,y);g.rotate(-.11*cos(q));g.beginPath();g.ellipse(0,0,12,4,0,0,turn);g.fill();g.restore();
 }
 g.globalAlpha=1;
 const release=last?ramp((bar-72)/1.4)*(1-ramp((bar-75)/1.4)):0;
 if(release>0){
  g.save();g.translate(651,354);g.lineCap='round';g.lineJoin='round';
  const curve=new Path2D('M-201,20 C-265,-66 68,-107 190,-35 C325,44 -70,117 -184,36 C-310,-36 -56,-90 87,-61');
  g.setLineDash([1150*ramp((bar-72.2)*.52),1300]);g.globalAlpha=.35*release;g.lineWidth=2.1;g.strokeStyle='#ffeba4';
  g.stroke(curve);g.translate(4,2);g.stroke(curve);g.restore();
 }
 g.restore();
 const radius=min(w,h);
 dots(g,...point,radius*.38,.055+.04*k,'#fcec87');
 sparkle(g,...point,radius*(.009+.016*release),arc);
}


// Contact sheet, grouped by what the user can learn from a pass.
function addGallery(box){
 const images=D.gallery;
 if(!images?.length)return;
 const artNotes=tag('article',null,'note contact');
 artNotes.id='contact';
 artNotes.append(tag('h3','Six ways to reach out'),tag('p','The open palm turned a fast skater into somebody offering a hand. The fifth drawing became the cover. The sixth is the grin you get when you take her hand.'));
 const group=(at,to)=>{
  const grid=tag('div',null,'prints');
  images.slice(at,to).forEach((photo,i)=>{
   const b=button(null,'print',()=>viewStudy(at+i)),img=tag('img');
   img.alt=photo.title;img.loading='lazy';img.decoding='async';
   img.src=asset(photo.src);b.append(img,tag('span',photo.name));b.title=photo.detail;
   if(at+i===4){b.classList.add('selected');b.append(tag('b','Cover'))}
   grid.append(b);
  });
  return grid;
 };
 artNotes.append(group(0,6));
 const more=tag('details');
 more.append(tag('summary','See the other '+(images.length-6)+' prints'));
 more.addEventListener('toggle',()=>{
  if(more.open&&more.childElementCount===1){
   for(const [a,b,heading] of [[6,9,'Separating the skater from the rink'],[9,16,'The other shots'],[16,images.length,'The high resolution prints']]){
    more.append(tag('h4',heading),group(a,b));
   }
  }
 });
 artNotes.append(more);
 box.append(artNotes);
}
const sheet=tag('dialog',null,'lightbox');
sheet.id='proof';sheet.setAttribute('aria-label','Artwork viewer');
document.body.append(sheet);
const filmstrip=tag('div',null,'strip'),description=tag('div',null,'description');
const caption=tag('div',null,'count');
const prev=button('Previous','switch',()=>viewStudy(study-1)),next=button('Next','switch',()=>viewStudy(study+1));
const exit=button(null,'dismiss',()=>sheet.close());
exit.setAttribute('aria-label','Close artwork');exit.append(svg('close'));
const lens=button('Full size','magnify',toggleZoom);
filmstrip.append(prev,caption,next,lens,exit);
const viewport=tag('div',null,'viewport'),photo=tag('img');
viewport.append(photo);photo.onclick=toggleZoom;
sheet.append(filmstrip,viewport,description);
let study=0;
function toggleZoom(e){
 const zoom=!sheet.classList.contains('zoom');
 const thumb=photo.getBoundingClientRect(),rx=e?.target===photo?e.offsetX/max(1,thumb.width):.5,ry=e?.target===photo?e.offsetY/max(1,thumb.height):.5;
 sheet.classList.toggle('zoom',zoom);
 lens.textContent=zoom?'Fit image':'Full size';pressed(lens,zoom);
 if(zoom){
  const px=rx,py=ry;
  viewport.scrollLeft=px*viewport.scrollWidth-viewport.clientWidth*.5;
  viewport.scrollTop=py*viewport.scrollHeight-viewport.clientHeight*.5;
 }
}
function viewStudy(i){
 if(!sheet.open)sheet.showModal();
 if(sheet.classList.contains('zoom'))toggleZoom();
 study=(i+D.gallery.length)%D.gallery.length;
 const art=D.gallery[study],source=D.gallery.find(a=>a.name===art.name.replace(/_(2|4)k\./,'.'));
 caption.textContent=(study+1)+' / '+D.gallery.length;
 photo.alt=art.title;photo.src=asset(art.src);photo.width=art.dims[0];photo.height=art.dims[1];
 const name=tag('h3',art.name),meta=tag('span',[art.model,art.dims.join(' × '),art.wall_seconds&&art.wall_seconds+' s'].filter(Boolean).join('  ·  '));
 name.append(meta);description.replaceChildren(name,tag('p',art.detail));
 description.scrollTop=0;
 const setup=art.prompt?art:source?.prompt?source:null;
 if(setup){
  const recipe=tag('details'),line=setup===art?'Prompt and settings':'Original prompt and settings';
  recipe.append(tag('summary',line),tag('p',[setup.model,setup.sampler,setup.schedule,setup.steps&&setup.steps+' steps',setup.cfg&&'CFG '+setup.cfg,setup.seed&&'Seed '+setup.seed].filter(Boolean).join(' · '),'technical'),tag('p',setup.prompt));
  recipe.addEventListener('toggle',()=>{
   if(recipe.open)description.scrollTop=max(0,recipe.offsetTop-10);
  });
  description.append(recipe);
 }
}
sheet.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();viewStudy(study+(e.key==='ArrowLeft'?-1:1))
 }
});
sheet.addEventListener('close',()=>{if(sheet.classList.contains('zoom'))toggleZoom()});


// The real master plays in a native element. No processing on the way to the speakers.
const reverse=new Audio();
reverse.preload='none';
const lyricButtons=new Map(),parts=[];
const viewLabel={lyrics:'Lyrics',notes:'Studio notes',save:'Downloads'};
let lastTime=-1,lastDisplay=-1,level=1,muted=false,dragState=false;
function message(text,delay=2400){
 clearTimeout(timer);
 $('status').textContent=text;
 $('status').hidden=!text;
 if(text&&delay)timer=setTimeout(()=>message(''),delay);
}
function updatePlay(){
 const label=track.ended?'Replay':track.paused?'Play':'Pause';
 for(const c of [$('play'),$('mini')]){
  c.setAttribute('aria-label',label+' Backwards');c.title=label+' (Space)';
  icon(c,label.toLowerCase());
 }
 $('mini').lastElementChild.textContent=label+' Backwards';
 stage.classList.toggle('playing',!track.paused);
}
function enter(){document.dispatchEvent(new Event('ao-tape-pause'))}
function closeClip(){
 clip.pause();
 if(activeClip){
  const n=activeClip;
  n.classList.remove('active');pressed(n,false);icon(n,'play');
 }
 activeClip=null;
}
function pauseAll(){endSpin(false);track.pause();closeClip()}
function start(t){
 closeClip();endSpin(false);enter();
 if(t!=null){track.currentTime=min(D.duration,max(0,t));displayTime=t;}
 else if(track.ended)track.currentTime=0;
 track.play().catch(e=>{if(e.name!=='AbortError')message('Can’t start playback. Try the MP3 under Download.',4000)});
}
function toggle(){
 if(spin){endSpin(false);return}
 if(track.paused)start();else track.pause();
}
for(const b of [$('play'),$('mini')])b.onclick=toggle;
track.onplay=()=>{playingSince=now();updatePlay();message('');closeClip()};
track.onpause=updatePlay;
track.onended=()=>{updatePlay();wake()};
track.onwaiting=()=>{clearTimeout(win);win=setTimeout(()=>{if(!track.paused)message('Loading the recording…',0)},350)};
track.onplaying=()=>{clearTimeout(win);message('')};
track.onerror=()=>{if(!track.paused||track.currentTime>0)message('Try downloading the recording to play it locally.')};
clip.onended=closeClip;
clip.onerror=()=>{if(activeClip){closeClip();message('This sample couldn’t play.')}};
document.addEventListener('ao-tape-play',pauseAll);
addEventListener('pagehide',pauseAll);
function setGain(){
 for(const audio of [track,clip,reverse]){audio.volume=level;audio.muted=muted}
 $('gain').value=muted?0:Math.round(100*level);
 icon($('mute'),muted?'mute':'sound');
 $('mute').setAttribute('aria-label',muted?'Unmute':'Mute');
 $('mute').title=(muted?'Unmute':'Mute')+' (M)';
}
$('mute').onclick=()=>{muted=!muted;if(!level)level=1;setGain()};
$('gain').oninput=e=>{level=+e.target.value/100;muted=!level;setGain()};
$('cc').onclick=()=>{
 showLyrics=!showLyrics;pressed($('cc'),showLyrics);
 line.hidden=!showLyrics||!lyrics[lyric]?.[1];
 $('cc').title=(showLyrics?'Hide':'Show')+' lyrics over the music (C)';
 message('Lyrics '+(showLyrics?'on':'off'),900);
};
const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function fullscreen(){
 if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen){$('expand').hidden=true;return;}
 const label=isFull()?'Exit full screen':'Full screen';
 icon($('expand'),isFull()?'shrink':'expand');$('expand').title=label+' (F)';$('expand').setAttribute('aria-label',label);
}
$('expand').onclick=async()=>{
 try{
  if(isFull())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
  else{
   const root=document.documentElement;
   await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
  }
 }catch{message('This browser has blocked full screen.')}
};
document.addEventListener('fullscreenchange',fullscreen);
document.addEventListener('webkitfullscreenchange',fullscreen);
fullscreen();
seek.max=D.duration;
$('total').textContent=fmt(D.duration);
seek.oninput=()=>{
 displayTime=+seek.value;
 if(!dragging)track.currentTime=displayTime;
};
function finishDrag(){
 if(!dragging)return;
 dragging=false;track.currentTime=displayTime;
 if(dragState)start();
}
seek.onpointerdown=e=>{
 endSpin(false);closeClip();dragging=true;dragState=!track.paused;
 track.pause();seek.setPointerCapture(e.pointerId);
};
seek.onpointerup=seek.onpointercancel=seek.onlostpointercapture=finishDrag;
function seekTo(t){endSpin(false);track.currentTime=max(0,min(t,D.duration))}
// The B-side is the same audio printed in reverse. Loading it on demand keeps first play light.
function startSpin(){
 if(spin||dragging||dialog.open)return;
 const anchor=track.currentTime,preview=anchor<.3;
 const from=preview?min(D.duration,20*4*beat):anchor;
 spin={anchor,from,preview,begin:now(),resume:!track.paused};
 closeClip();track.pause();enter();
 pressed($('spin'),true);$('reversing').hidden=false;
 if(!reverse.getAttribute('src'))reverse.src=asset(D.reverse);
 reverse.currentTime=max(0,D.duration-from);
 reverse.preservesPitch=false;reverse.playbackRate=1;
 reverse.play().catch(e=>{
  if(e.name!=='AbortError'&&spin){endSpin();message('Couldn’t start the reverse track.')}
 });
}
function endSpin(resume=true){
 if(!spin)return;
 const {preview,anchor,resume:wasRunning}=spin;
 let ret=preview?anchor:max(0,D.duration-reverse.currentTime);
 if(!preview&&resume&&now()-spin.begin<.22)ret=max(0,anchor-beat*4);
 reverse.pause();spin=null;
 pressed($('spin'),false);$('reversing').hidden=true;
 if(Number.isFinite(ret)){displayTime=ret;track.currentTime=ret}
 if(resume&&wasRunning)start();
}
reverse.onended=()=>endSpin();
$('spin').onpointerdown=e=>{if(!e.isPrimary)return;e.preventDefault();$('spin').setPointerCapture(e.pointerId);startSpin()};
$('spin').onpointerup=$('spin').onlostpointercapture=$('spin').onpointercancel=()=>endSpin();
$('spin').oncontextmenu=e=>e.preventDefault();
$('spin').onclick=e=>{if(!e.detail&&!spin){startSpin();setTimeout(()=>endSpin(),1200)}};
addEventListener('blur',()=>endSpin());
function showLyricsPanel(){
 const box=$('lyrics');
 box.append(tag('p','Select a line to hear it.','instruction'));

 lyrics.forEach(([t,text],i)=>{
  if(!text)return;
  const b=button(text,(isPA(i)?'pa ':'')+(t!==0&&sections?.some(row=>row[0]-t<1.1&&row[0]-t>=-.32)?'gap':''),()=>{start(t);dialog.close()});
  b.title='Play from '+fmt(t);
  box.append(b);lyricButtons.set(i,b);
 });
}
function addSample(b,file){
 endSpin(false);
 if(activeClip===b){closeClip();return}
 track.pause();closeClip();enter();
 activeClip=b;b.classList.add('active');b.style.setProperty('--p',0);pressed(b,true);icon(b,'pause');
 clip.src=asset(file);
 clip.play().catch(e=>{if(e.name!=='AbortError'&&activeClip===b){closeClip();message('This sample couldn’t play.')}});
}
function showNotes(){
 const box=$('notes');
 if(D.gallery?.length)box.append(button('View the cover studies and artwork','galleryJump',()=>{const target=$('contact');$('inner').scrollTop=target.offsetTop-6;target.querySelector('button').focus({preventScroll:true})}));
 for(const note of D.notes||[]){
  const item=tag('article',null,'note');
  item.append(tag('h3',note.title));
  for(const text of String(note.body||'').split(/\n+/))if(text)item.append(tag('p',text));
  if(note.clips?.length){
   const row=tag('div',null,'soundrow');
   for(const [label,file] of note.clips){
    const b=button(label,'sound',()=>addSample(b,file));
    pressed(b,false);b.prepend(svg('play'));row.append(b);
   }
   item.append(row);
  }
  if(Number.isFinite(note.at)){
   const b=button('Hear it at '+fmt(note.at),'cue',()=>{start(note.at);dialog.close()});
   b.prepend(svg('play'));item.append(b);
  }
  box.append(item);
 }
 addGallery(box);
 if(D.credits)box.append(tag('small',D.credits));
}
function downloads(){
 const el=$('save'),pic=tag('img');
 pic.src=asset(art.hero);pic.alt='A skater reaches out from the middle of the rink.';
 el.append(pic,tag('p','Backwards by Aaron Orelup'));
 const add=(label,file,name,size)=>{
  if(!file)return;
  const link=tag('a',null,'songLink');
  link.href=asset(file);link.download=name;
  link.append(tag('span',label),tag('small',size+' MB'),svg('down'));
  el.append(link);
 };
 add('MP3',D.audio,'Backwards.mp3',D.mb);
 add('Lossless FLAC',D.flac,'Backwards.flac',D.flacMB);
 add('Cover art',art.sleeve,'Backwards cover.webp',D.sleeveMB);
 if(D.wall){
  add('Wallpaper loop',D.wall,'Backwards wallpaper.mp4',D.wallMB);
  el.append(tag('p','The animated cover as a silent loop for your desktop.','instruction'));
 }
 if(location.protocol==='file:'&&(D.wall||D.flac))el.append(tag('p','The MP3 is built in. The larger downloads need a connection.','instruction'));
}
function openPanel(id){
 if(!$(id).children.length){
  if(id==='notes')showNotes();if(id==='save')downloads();
 }
 for(const n of Object.keys(viewLabel))$(n).hidden=n!==id;
 $('panelTitle').textContent=viewLabel[id];
 dialog.showModal();
 $('inner').scrollTop=0;
 if(id==='lyrics'&&lyricButtons.has(lyric))lyricButtons.get(lyric).scrollIntoView({block:'center'});
}
for(const b of all('[data-panel]'))b.onclick=()=>openPanel(b.dataset.panel);
$('close').onclick=$('return').onclick=()=>dialog.close();
dialog.onclose=()=>{closeClip();wake()};
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()};
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
 if(e.key==='Tab')wake();
 const k=e.key.toLowerCase();
 if(e.target.tagName==='INPUT'&&k!==' '&&k!=='k')return;
 if(dialog.open)return;
 if(k==='b'||(e.target===$('spin')&&[' ','enter'].includes(k))){e.preventDefault();if(!e.repeat)startSpin();return}
 if(k===' '&&e.target.tagName==='BUTTON'&&e.target!==$('play')&&e.target.matches(':focus-visible'))return;
 if(k==='arrowleft'||k==='arrowright'){e.preventDefault();seekTo(track.currentTime+(k==='arrowright'?5:-5));return}
 if(e.repeat)return;
 if(k===' '||k==='k'){e.preventDefault();toggle()}
 if(k==='m')$('mute').click();
 if(k==='f')$('expand').click();
 if(k==='c')$('cc').click();
 if(k==='l')openPanel('lyrics');
});
addEventListener('keyup',e=>{if(e.key.toLowerCase()==='b'||[' ','Enter'].includes(e.key))endSpin()});
function isPA(i){
 const row=lyrics[i];if(!row)return false;
 return /^(?:pa|dj|announcer)$/i.test(row[2]||'')||row[0]<7.2||row[0]>=106.8&&row[0]<115.5||/I saw that/i.test(row[1]);
}
function captions(t){
 const id=phase(t,lyrics);
 if(id===lyric)return;
 const before=lyricButtons.get(lyric);
 if(before){before.classList.remove('active');before.removeAttribute('aria-current')}
 lyric=id;
 const active=lyricButtons.get(lyric);
 if(active){active.classList.add('active');active.setAttribute('aria-current','true')}
 const text=lyrics[lyric]?.[1];
 line.classList.toggle('lap',/^One more lap/i.test(text||''));
 line.hidden=!showLyrics||!text;
 if(text){
  line.classList.toggle('pa',isPA(id));line.classList.add('in');
  line.replaceChildren(tag('span',text));
 }
}
let lastRendered=-100;
function draw(){
 requestAnimationFrame(draw);
 const current=now(),rate=document.hidden?1:(track.paused&&!spin&&!dragging&&!activeClip&&current-touched>1)?(reduced.matches?5:24):60;
 if(current-lastRendered<.95/rate)return;
 lastRendered=current;
 if(activeClip&&clip.duration)activeClip.style.setProperty('--p',sat(clip.currentTime/clip.duration));
 if(spin)reverse.playbackRate=min(1.7,1+max(0,current-spin.begin-1.25)*.23);
 if(!dragging)displayTime=spin?(reverse.readyState?D.duration-reverse.currentTime:spin.from):(track.currentTime||0);
 if(lastDisplay!==displayTime){
  main.style.setProperty('--progress',sat(displayTime/D.duration));
  lastDisplay=displayTime;drawWave(displayTime);
  if(!dragging)seek.value=displayTime;
 }
 if(floor(displayTime)!==lastTime){
  lastTime=floor(displayTime);$('time').textContent=fmt(displayTime);
  seek.setAttribute('aria-valuetext',fmt(displayTime)+' of '+fmt(D.duration));
  if('mediaSession' in navigator&&navigator.mediaSession.setPositionState&&D.duration>0&&!track.paused){
   try{navigator.mediaSession.setPositionState({position:min(displayTime,D.duration),duration:D.duration,playbackRate:1})}catch{}
  }
 }
 captions(displayTime);paint(displayTime,current);
}
function metadata(){
 if('mediaSession' in navigator&&window.MediaMetadata){
  navigator.mediaSession.metadata=new MediaMetadata({title:'Backwards',artist:'Aaron Orelup',artwork:[{src:asset(art.sleeve||art.hero),type:'image/webp'}]});
 }
}
track.addEventListener('play',metadata);
showLyricsPanel();updatePlay();
track.src=asset(D.audio);
loadScene();layout();wake();new ResizeObserver(layout).observe(stage);requestAnimationFrame(draw);


})();
