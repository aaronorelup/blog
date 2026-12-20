"use strict";
const assetsURL="/labs/strange-signals/media/music/seat-eight-f54e2d976430/";
const tracks=[
 [0,120,"Paid By The Hand"],
 [128,160,"The Floor Is Our Next Guest"],
 [236,160,"By a Nose"],
 [332,120,"Fora do Compasso"],
 [460,144,"Smile For Your Money"],
 [580,180,"Draw by Fear"],
 [708,120,"On the Other Side"],
 [820,160,"Nobody’s Watching"],
 [940,144,"Overtime"],
 [1060,180,"The Sign Is Off"]
];

const el=id=>document.getElementById(id);
const a=el('record'),seek=el('seek'),vol=el('volume'),nameLine=el('name'),left=el('left'),right=el('right');
const mm=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const valid=t=>Number.isFinite(t)&&t>0;
const duration=()=>valid(a.duration)?a.duration:1200;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(x,low=0,high=1)=>Math.max(low,Math.min(x,high));
let current=-1,pay=0,free=false,frame=0,encore=-1000,volLast=1;
const buttons=tracks.map(([t,bpm,name],idx)=>{
 const b=document.createElement('button');b.type='button';b.className='track';
 b.innerHTML='<span class="num">'+String(idx+1).padStart(2,'0')+'</span><b></b><span class="start">'+mm(t)+'</span>';
 b.querySelector('b').textContent=name;b.title='Play '+name+' ('+(idx+1)%10+')';
 b.setAttribute('aria-label','Play '+name+' at '+mm(t));b.setAttribute('aria-keyshortcuts',String((idx+1)%10));
 b.onclick=()=>jump(idx);el('list').appendChild(b);
 if(t){const tick=document.createElement('i');tick.style.left=(100*t/1200)+'%';el('ticks').appendChild(tick)}
 return b
});
function fit(){
 nameLine.style.fontSize='';
 const ratio=nameLine.parentElement.clientWidth/(nameLine.scrollWidth+2);
 if(ratio<1)nameLine.style.fontSize=String(ratio*4.6)+'em'
}

const notes=[
["SLAP BASS & STUDIO BRASS","八番のお客様。拍手をお願いします。","Guest in seat eight, please applaud.","The studio pays one yen each time your hands meet. The man in seat eight can’t earn a thing. The floor director leans into the mic. A little synthetic voice repeats every order, then refuses.","ja",41,"Hear the two voices argue in Japanese."],
["SPEED GARAGE","次のゲストは、床です！","Our next guest is the floor!","The man in seat eight blames the floor. In his defence, it does appear to be answering him. The bass slides up an octave as the shoe comes off the wood. Try following just the squeaks.","ja",228,"The taps turn into a gallop."],
["DUB & SKA","本日の対戦は、馬、対、キャベツ半分！","Today’s matchup is a horse against half a cabbage!","They need something worth cheering for. The starter’s bugle calls a race. The brass and woodwinds take turns in the lead until the camera shutter stops both bands cold.","ja",277,"Hear the photo finish and the objection."],
["SAMBA","Meu pé saiu do compasso, meu coração foi atrás.","My foot slipped out of time. My heart followed.","The winner comes back in a smaller bowl. Seat eight goes on dancing. The flute keeps coming in just ahead of the beat. The tune comes back just before the two singers meet.","pt",411,"A trombone and two shoes get the floor."],
["A COMMERCIAL IN EUROBEAT","にっこり、きっちり、八秒間！","Smile for exactly eight seconds!","If you can’t be happy on cue, the sponsor can help. Eight people endorse the product. They’re all in the same lift. The bell keeps time even when the ad starts eating its own tape.","ja",512,"Ride down with the survey panel."],
["GLITCH JUNGLE","ドアを描いて、ドアを消して。","Draw a door. Erase the door.","A drawing lesson for anyone afraid of what’s on the other side. A marker squeaks the offbeats. Listen for the slippery little tune the shoe played earlier, now coming through the paper.","ja",653,"The eraser works. The knocking continues."],
["TANGO & BIG BEAT","De quel côté du papier suis-je ?","Which side of the paper am I on?","The audience slips through the drawing. The band goes after them. A tango starts in D minor and comes out in D major. The French singer’s laugh gets cut up for the drummer.","fr",736,"The laugh goes into the break."],
["LIQUID DRUM & BASS","誰も見てない。まだ踊ってる。","Nobody’s watching. Still dancing.","The show is out the back now. Six bars of samba percussion fit under eight of jungle. The flute has learned the new tempo. Two singers, in Portuguese and Japanese, finish each other’s thoughts.","ja",855,"Follow the flute into the duet."],
["HARD DANCE & SWING","赤！　青！　残業！","Red! Blue! Overtime!","Hands and feet get a rematch. A walking bass and sax take the same tune the electronic band just played. The announcer holds the last train for one note. The note gets tired of waiting.","ja",986,"Follow that note all the way to the train."],
["CHOIR & DOUBLE TIME","ここからは、無料です。","From here on, it’s free.","The sign is off. Listen to who starts the applause. The first band plays its eight bars of funk at the original speed while the drummer squeezes twelve bars into the same space. Then the little drawing tune grows into a string line.","ja",1134,"The floor director asks to go again."]
];
const flip=el('flip'),liner=el('liner');
function annotate(){
 if(current<0||liner.hidden)return;
 const [kind,words,meaning,copy,lang,t,q]=notes[current];
 liner.innerHTML='<h2>'+String(current+1).padStart(2,'0')+' &nbsp; / &nbsp; '+kind+'</h2><p>'+copy+'</p><p class="lang" lang="'+lang+'">'+words+'</p><p class="meaning">'+meaning+'</p><button type="button" class="listen"><strong>▶ '+mm(t)+'</strong> &nbsp; '+q+'</button>';
 liner.querySelector('.listen').onclick=()=>{a.currentTime=t;update();start()};
 liner.scrollTop=0;
}
flip.onclick=()=>{
 const open=liner.hidden;
 el('list').hidden=open; liner.hidden=!open;
 flip.setAttribute('aria-pressed',open?'true':'false');
 flip.textContent=open?'← Tracks':'Notes →';
 annotate();
};

function headline(t){
 let idx=0;for(let i=1;i<tracks.length;++i)if(t>=tracks[i][0])idx=i;
 if(idx!==current){
  if(current>=0)buttons[current].removeAttribute('aria-current');
  current=idx;buttons[current].setAttribute('aria-current','true');
  nameLine.textContent=tracks[current][2];fit();annotate();selectCover(idx);
 }
 const signOff=t>=tracks[9][0]+8*4*60/tracks[9][1];
 if(signOff!==free){free=signOff;el('fee').textContent=free?'Clap for free':'Clap for ¥1'}
}
function update(){
 const t=a.currentTime||0;
 headline(t);el('elapsed').textContent=mm(t);drawSoon();
 seek.value=String(t);seek.style.setProperty('--v',(100*t/duration())+'%');
 seek.setAttribute('aria-valuetext',mm(t)+' of '+mm(duration()));
}
function controls(){
 const paused=a.paused||a.ended;
 const label=paused?'Play':'Pause';
 document.body.classList.toggle('playing',!paused);
 el('play').setAttribute('aria-label',label);el('play').title=label+' (Space)';
 el('cover').setAttribute('aria-label',label+' The Professional Audience');
 resetTip();if(!paused||a.ended)update();
 drawSoon()
}
function gain(){
 const off=a.muted||a.volume===0;
 if(a.volume>0)volLast=a.volume;
 const v=off?0:a.volume;
 vol.value=String(v);vol.style.setProperty('--v',(100*v)+'%');
 vol.setAttribute('aria-valuetext',Math.round(v*100)+'%');
 document.body.classList.toggle('muted',off);
 updateAudio();el('mute').title=off?'Unmute':'Mute';el('mute').setAttribute('aria-label',el('mute').title)
}

function start(){
 if(soundEnabled)unlockAudio();
 a.play().catch(e=>{if(e.name!=='AbortError')problem()})
}
function toggle(){if(a.paused||a.ended)start();else a.pause()}
function jump(idx){a.currentTime=tracks[(idx+tracks.length)%tracks.length][0];update();start()}
function problem(){nameLine.textContent='Audio unavailable';fit()}
el('play').onclick=el('cover').onclick=toggle;
el('next').onclick=()=>jump(current+1);
el('prev').onclick=()=>jump(Math.max(current-1,0));
el('mute').onclick=()=>{if(a.muted||!a.volume){a.volume=volLast||1;a.muted=false}else a.muted=true;gain()};
vol.oninput=()=>{a.volume=Number(vol.value);a.muted=false;gain()};
seek.oninput=()=>{a.currentTime=Number(seek.value);update()};
a.addEventListener('volumechange',gain);
a.addEventListener('loadedmetadata',()=>{seek.max=String(duration());el('duration').textContent=mm(duration());update()});
a.addEventListener('timeupdate',update);


a.addEventListener('play',controls);
a.addEventListener('pause',controls);
a.addEventListener('ended',controls);
a.addEventListener('error',problem);
window.addEventListener('resize',fit);
function drawSoon(){if(!frame)frame=requestAnimationFrame(draw)}
const popSVG='<svg viewBox="0 0 1800 1800"><path d="M469 1446L361 1404L376 1363ZM505 1384L424 1275L467 1259ZM578 1348L557 1236L593 1228ZM1271 1416L1300 1295L1330 1317ZM1331 1453L1442 1339L1469 1382ZM1396 1520L1542 1473L1541 1511Z"/></svg>';

// A live audience. Music is always the unmodified recording, on its own route.
const shell=el('console'),stage=el('stage'),print=el('print'),ink=el('ink');
const ctx=ink.getContext('2d',{alpha:false}),house=el('crowd'),led=house.getContext('2d');
const ticket=el('clap'),body=document.body,sides=el('sides');
let silent=false,original=false,large=false,ready=false,lastArt=-1;
let soundEnabled=true,echoEnabled=false,context,bus,sample,raw,decoding;
let claps=[],replies=[],pending=0,activeClaps=0,noticeTimer,hideTimer,fadeTimer;
let x=0,y=0,targetX=0,targetY=0,lastDraw=0,hand=0,lastSpot=.5;
const pointers=new Map(),loads=new Map(),fallback=()=>original||!ready;
// Absolute beat positions, including the two short 180 BPM cuts in Overtime.
const grid=tracks.map(([t,bpm])=>[t,bpm]);
grid.splice(9,0,[1026+2/3,180],[1033+1/3,144],[1053+1/3,180]);
function beatPosition(t){
 let beat=0;
 for(let i=0;i<grid.length&&grid[i][0]<t;i++){
  beat+=(Math.min(t,grid[i+1]?.[0]??t)-grid[i][0])*grid[i][1]/60;
 }
 return beat
}
const loop=el('loop');
let mode='off',bar=0,last=0,pattern=[];
function setLoop(on){
 mode=on?'armed':'off';pattern=[];
 loop.setAttribute('aria-pressed',String(on));
 loop.classList.remove('recording');loop.style.removeProperty('--bar');
}
loop.onclick=()=>{
 if(mode!=='off'){setLoop(false);flash('Loop off');return}
 echoEnabled=false;el('echo').setAttribute('aria-pressed','false');replies=[];
 setLoop(true);
 flash(a.paused?'Start the music, then clap a bar.':'Your first clap starts a four-beat loop.',2500)
};
function capture(px,py,velocity){
 if(a.paused||a.ended||mode==='off'||mode==='loop')return;
 const now=beatPosition(a.currentTime);
 if(mode==='armed'){
  bar=now;last=0;mode='record';pattern=[];
  loop.classList.add('recording');el('notice').textContent='';
 }
 const offset=now-bar;
 if(offset>=0&&offset<4&&pattern.length<56)pattern.push({offset,px,py,velocity});
}
function cycle(t){
 if(mode==='off'||mode==='armed')return;
 const phase=beatPosition(t)-bar;
 if(mode==='record'&&phase>=4){mode='loop';loop.classList.remove('recording')}
 if(!motion.matches)loop.style.setProperty('--bar',((phase%4+4)%4)*25+'%');
 if(mode==='loop'&&last<phase&&phase-last<.65){
  for(const p of pattern){
   const crossed=Math.floor((phase-p.offset)/4)>Math.floor((last-p.offset)/4);
   if(crossed)pop(p.px,p.py,true,p.velocity);
  }
 }
 last=phase
}
a.addEventListener('seeking',()=>{
 if(mode==='record'&&Math.abs(beatPosition(a.currentTime)-bar-last)>.5)setLoop(true);
 last=beatPosition(a.currentTime)-bar;
});
const small=matchMedia('(max-width:600px)');
const assetURL=file=>assetsURL+file;
fetch(assetURL('clap.wav')).then(r=>{if(!r.ok)throw Error('sample');return r.arrayBuffer()}).then(b=>{raw=b;decode()}).catch(()=>{});
function decode(){
 if(!raw||!context||decoding||sample)return;
 decoding=true;
 context.decodeAudioData(raw.slice(0),b=>{sample=b;raw=null},()=>{raw=null});
}
function unlockAudio(){
 if(!soundEnabled||a.muted||!a.volume)return;
 try{
  if(!context){
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   context=new Audio({latencyHint:'interactive'});bus=context.createGain();
   bus.connect(context.destination);updateAudio();
   decode();
  }
  if(context.state==='suspended'||context.state==='interrupted')context.resume().catch(()=>{});
 }catch{}
}
function updateAudio(){
 if(bus)bus.gain.setTargetAtTime(soundEnabled&&!a.muted?a.volume:0,context.currentTime,.008);
}
// Short filtered palm noise for an early hit while the session's actual handclap loads.
function firstHit(){
 const env=context.createBuffer(1,Math.ceil(.13*context.sampleRate),context.sampleRate);
 const out=env.getChannelData(0);
 for(let i=0;i<out.length;i++){
  const t=i/context.sampleRate;
  out[i]=(Math.random()*2-1)*(Math.exp(-38*t)*.34+
   (t>.008?Math.exp(-140*(t-.008))*.32:0)+(t>.018?Math.exp(-80*(t-.018))*.2:0));
 }
 return env
}
function sound(px,py,reply,velocity){
 if(!soundEnabled||a.muted||!a.volume)return;
 try{
  unlockAudio();if(!bus)return;
  const ac=context,now=ac.currentTime,pan=(px-.5)*1.52;
  const n=Math.max(1,activeClaps),loud=(reply?.145:.29)*velocity/Math.sqrt(Math.min(n,6));
  // Short, different clusters of palms heard from either side of a stereo stage.
  const hits=reply?[[.002,1,0],[.019,.73,-.18],[.043,.48,.2],[.071,.29,-.13]]:
   [[0,1,0],[.009,.37,.09],[.025,.15,-.12]];
  const b=sample||firstHit();
  for(const [dt,amp,off] of hits){
   const source=ac.createBufferSource(),level=ac.createGain();
   source.buffer=b;
   source.playbackRate.value=(reply?.9:.99)+off/2+(.5-py)*.23+Math.random()*.093;
   level.gain.value=loud*amp;
   source.connect(level);
   if(ac.createStereoPanner){
    const p=ac.createStereoPanner();p.pan.value=clamp(pan+off,-.97,.97);level.connect(p);p.connect(bus)
   }else level.connect(bus);
   source.start(now+dt);
  }
 }catch{}
}
function resetTip(){
 const active=!a.paused&&!a.ended;
 el('tip').textContent=small.matches?(active&&!original?'Tap or swipe':'Tap the lights'):(original?'Press C or J / K to clap':active?'Tap, drag or press J / K':'Tap the lights or press C');
 print.title=active?'Clap here or drag for a roll':'Play The Professional Audience';
 print.setAttribute('aria-label',print.title);
}
function flash(s,ms=1750){
 el('notice').textContent=s;clearTimeout(noticeTimer);
 noticeTimer=setTimeout(()=>el('notice').textContent='',ms)
}
function choose(which){
 const b=el(which);
 if(which==='echo'){
  echoEnabled=!echoEnabled;
  if(echoEnabled)setLoop(false);
  if(!echoEnabled)replies.length=0;
  b.setAttribute('aria-pressed',String(echoEnabled));
  flash(echoEnabled?'The other side claps back one bar later.':'Echo off',2200)
 }else{
  soundEnabled=!soundEnabled;
  b.setAttribute('aria-pressed',String(soundEnabled));updateAudio();unlockAudio();
  flash(soundEnabled?(a.muted||!a.volume?'Unmute to hear your claps.':'Clap sound on'):'Silent claps')
 }
}
el('sound').onclick=()=>choose('sound');
el('echo').onclick=()=>choose('echo');
function pop(px,py,reply=false,velocity=1){
 const time=performance.now();
 if(!reply){
  headline(a.currentTime);
  capture(px,py,velocity);
  if(!free){pay++;el('yen').textContent=String(pay).padStart(4,'0')}
  else if(silent===false){silent=true;flash('The sign is off. This one’s yours.')}
  if(echoEnabled){
   const bar=240/(globalThis.SCORE?.at(a.currentTime)?.bpm||tracks[current][1]);
   if(replies.length<60)replies.push({px:1-px,py:.82-py*.65,t:time+bar*1000,velocity});
  }
  if(large&&!a.paused)shortPay();
 }
 activeClaps=claps.reduce((n,p)=>n+(time-p.start<150?1:0),0)+1;
 sound(px,py,reply,velocity);
 claps.push({x:px,y:py,age:0,start:time,reply,velocity});
 if(claps.length>56)claps.shift();
 if(!motion.matches){
  if(fallback()){encore=time;el('pops').innerHTML=popSVG}
  ticket.classList.add('fired');el('pay').classList.add('fired');
  clearTimeout(fadeTimer);fadeTimer=setTimeout(()=>{ticket.classList.remove('fired');el('pay').classList.remove('fired')},135);
 }
 drawSoon()
}
function clap(which){
 hand=which==null?1-hand:which;
 pop((hand?.69:.31)+.16*(Math.random()-.5),.52+.31*Math.random());
}
function spot(e){
 const box=print.getBoundingClientRect();
 return [clamp((e.clientX-box.left)/box.width),clamp((e.clientY-box.top)/box.height)]
}
function drift(px,py){
 targetX=motion.matches?0:2*px-1;targetY=motion.matches?0:2*py-1;
 drawSoon();
}
print.onpointerdown=e=>{
 if(e.button!==0)return;
 e.preventDefault();
 const [px,py]=spot(e);drift(px,py);
 if(a.paused||a.ended){start();return}
 print.setPointerCapture(e.pointerId);
 pointers.set(e.pointerId,{px,py,t:performance.now()});
 pop(px,py)
};
print.onpointermove=e=>{
 const [px,py]=spot(e);drift(px,py);
 const p=pointers.get(e.pointerId),time=performance.now();
 if(p&&time-p.t>=59&&Math.hypot(px-p.px,(py-p.py)*.5625)>=.063){
  pop(px,py,false,.82);p.px=px;p.py=py;p.t=time
 }
};
print.onpointerleave=()=>drift(.5,.5);
print.onlostpointercapture=e=>{pointers.delete(e.pointerId);if(e.pointerType!=='mouse')drift(.5,.5)};
print.onclick=e=>{if(!e.detail){if(a.paused||a.ended)start();else clap()}};
ticket.onpointerdown=e=>{if(e.button===0){e.preventDefault();clap()}};
// The bank of lights is also a continuous performance surface.
house.title='Clap from any seat or sweep across a row';
house.onpointerdown=house.onpointermove=e=>{
 if(e.type==='pointerdown'&&e.button===0)house.setPointerCapture(e.pointerId);
 if(!house.hasPointerCapture(e.pointerId))return;
 e.preventDefault();
 const rect=house.getBoundingClientRect(),now=performance.now();
 const u=clamp((e.clientX-rect.left)/rect.width),v=clamp((e.clientY-rect.top)/rect.height);
 const p=pointers.get(e.pointerId);
 if(p&&(now-p.t<50||Math.abs(u-p.px)<.056))return;
 pointers.set(e.pointerId,{t:now,px:u,py:v});
 pop(u,v,false,p ? .84 : 1);
};
house.onlostpointercapture=e=>pointers.delete(e.pointerId);
ticket.onclick=e=>{if(!e.detail)clap()};
sides.onclick=()=>{
 original=!original;body.classList.toggle('original',original);sides.setAttribute('aria-pressed',String(original));
 sides.lastElementChild.textContent=original?'Live art':'Sleeve';
 sides.title=original?'Show the live covers':'Show the original sleeve';
 sides.setAttribute('aria-label',sides.title);
 resetTip();drawSoon();
};
el('share').onclick=async()=>{
 const second=Math.floor(a.currentTime),url=new URL('https://aaronorelup.com/labs/the-professional-audience/');url.hash='t='+second;
 try{
  if(!navigator.clipboard)throw Error();
  await navigator.clipboard.writeText(url.href);
  flash('Link copied · '+mm(second))
 }catch{
  if(navigator.share){try{await navigator.share({title:document.title,url:url.href})}catch{}}
  else window.prompt('Link to '+mm(second),url.href)
 }
};
// Keep the ticket available when the artwork fills the whole viewport.
function hide(){
 clearTimeout(hideTimer);
 if(large&&!a.paused&&!a.ended)hideTimer=setTimeout(()=>{
  if(!shell.querySelector(':focus-visible:not(#print)'))body.classList.add('sleep')
 },2450)
}
function wake(){
 body.classList.remove('sleep');hide()
}
function shortPay(){
 if(!body.classList.contains('sleep'))return;
 el('receipt').textContent=free?'FREE':'¥ '+el('yen').textContent;
 body.classList.add('receipt');clearTimeout(pending);
 pending=setTimeout(()=>body.classList.remove('receipt'),890);
}
function big(value){
 large=value;body.classList.toggle('big',large);wake();
 const b=el('full');b.setAttribute('aria-pressed',String(large));b.title=(large?'Exit full screen':'Full screen')+' (F)';
 b.setAttribute('aria-label',large?'Exit full screen':'Full screen');
 requestAnimationFrame(()=>{fit();measure()})
}
function full(){
 const going=!large;big(going);
 if(going){
  const request=shell.requestFullscreen||shell.webkitRequestFullscreen;
  if(request){try{const p=request.call(shell);if(p?.catch)p.catch(()=>{})}catch{}}
 }else if(document.fullscreenElement||document.webkitFullscreenElement){
  try{(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch{}
 }
}
function syncScreen(){big(!!(document.fullscreenElement||document.webkitFullscreenElement))}
el('full').onclick=full;
document.addEventListener('fullscreenchange',syncScreen);
document.addEventListener('webkitfullscreenchange',syncScreen);
for(const event of ['play','ended','pause'])a.addEventListener(event,wake);
shell.addEventListener('pointermove',e=>{if(large&&!e.buttons)wake()});
shell.addEventListener('pointerdown',e=>{if(large&&(e.pointerType==='touch'||e.target!==print))wake()});
shell.addEventListener('focusin',wake);
shell.addEventListener('pointerup',hide);
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
 const k=e.key.toLowerCase();
 if(k==='escape'&&large){full();return}
 if(k==='tab')wake();
 if(e.code==='Space'||k===' '){
  if(e.target.tagName==='BUTTON'&&!body.classList.contains('sleep'))return;
  e.preventDefault();if(!e.repeat)toggle();return
 }
 if(['c','j','k','s','e','f','l'].includes(k)){
  e.preventDefault();if(e.repeat)return;
  if(k==='f')full();else if(k==='l')loop.click();else if(k==='s'||k==='e')choose(k==='s'?'sound':'echo');else clap(k==='c'?null:k==='j'?0:1);
  return
 }
 if(e.target.tagName==='INPUT')return;
 if(['ArrowRight','ArrowLeft'].includes(e.key)){
  e.preventDefault();a.currentTime=clamp(a.currentTime+(e.key==='ArrowRight'?5:-5),0,duration());update()
 }else if(/^[0-9]$/.test(k)&&!e.repeat)jump((9+Number(k))%10)
});
function measure(){
 const box=stage.getBoundingClientRect(),ratio=Math.min(2,devicePixelRatio||1);
 const w=Math.min(2560,Math.max(480,Math.round(box.width*ratio/16)*16));
 if(w!==ink.width){ink.width=w;ink.height=w*9/16;lastArt=-1}
 const size=house.getBoundingClientRect();
 if(size.width>0){house.width=Math.ceil(size.width*ratio);house.height=Math.ceil(size.height*ratio)}
 drawSoon()
}
if(window.ResizeObserver)new ResizeObserver(measure).observe(stage);
window.addEventListener('resize',measure);
function fetchArt(file){
 if(Living.images[file])return Promise.resolve();
 if(loads.has(file))return loads.get(file);
 const load=new Promise((yes,no)=>{
  const img=new Image();
  img.decoding='async';
  img.onload=()=>{Living.images[file]=img;yes()};
  img.onerror=()=>no(Error('Image unavailable'));
  img.src=assetURL(file);
 }).finally(()=>loads.delete(file));
 loads.set(file,load);return load
}
function trim(){
 const keep=new Set([current,(current+1)%10].flatMap(i=>Living.files(i)));
 for(const file in Living.images)if(!keep.has(file))delete Living.images[file]
}
let group=0;
async function selectCover(index){
 const rev=++group;
 lastArt=-1;drift(.5,.5);ready=false;
 if(!globalThis.Living||!globalThis.SCORE)return;
 try{
  const names=Living.files(index);
  if(!names.every(f=>Living.images[f]))body.classList.remove('loaded');
  await Promise.all(names.map(fetchArt));
  if(rev!==group)return;
  trim();ready=true;drawSoon();
  const preload=()=>{
   if(group!==rev||index===9)return;
   Promise.all(Living.files(index+1).map(fetchArt)).catch(()=>{}).finally(trim)
  };
  if(navigator.connection?.saveData||navigator.connection?.effectiveType==='2g'){
   const close=()=>{if(group!==rev||!tracks[index+1])a.removeEventListener('timeupdate',close);
    else if(a.currentTime>tracks[index+1][0]-14){preload();a.removeEventListener('timeupdate',close)}};
   a.addEventListener('timeupdate',close)
  }else setTimeout(preload,2600)
 }catch{
  if(rev!==group)return;
  body.classList.remove('loaded');
  flash('The live art is loading. The sleeve still plays.',3000);
  setTimeout(()=>{if(rev===group&&navigator.onLine)selectCover(index)},12000)
 }
}
window.addEventListener('online',()=>{if(!ready)selectCover(current)});
function shoes(t,now,music,active){
 if(motion.matches){el('pops').replaceChildren();left.style.transform=right.style.transform='';return}
 const age=Math.max(0,now-encore),kick=age<330?Math.sin(Math.PI*Math.pow(age/330,.65)):0;
 if(el('pops').firstChild){
  if(age>=240)el('pops').replaceChildren();
  else el('pops').style.opacity=String(clamp(2-age/115))
 }
 if(!active&&age>=330){left.style.transform=right.style.transform='';return}
 const [from,bpm]=tracks[current];
 const beat=music?.beat??((t-from)*bpm/60),w=Math.PI*beat;
 const lift=p=>Math.pow(Math.max(0,Math.sin(p)),1.8);
 const travel=.5+.5*Math.sin(w/4),bass=music?.bass??.48;
 const punch=active?(.34+.38*bass+.32*(music?.kick??.48)+.22*(music?.snare??.2))*clamp((1199.7-t)/5):0;
 const steps=beat%8>6?2:1;
 const l=punch*lift(w*steps+.32),r=punch*lift(w*steps+.32+Math.PI);
 const sway=punch*Math.cos(w/2)*3;
 left.style.transform='translate('+(sway-3.5*kick)+'%,'+(-10*l-10*kick)+'%) rotate('+(-l*(7+6*travel)-kick*12)+'deg)';
 right.style.transform='translate('+(sway+2*kick)+'%,'+(-12*r-17*kick)+'%) rotate('+(r*(10+5*bass)+kick*14)+'deg)'
}
// One little light for every seat. A handclap travels through its neighbours.
function ripple(now,music){
 const h=house.height,w=house.width;
 if(!w||!h||large)return;
 const rows=5,n=Math.max(4,Math.round(w/(h/rows))),pitch=w/n;
 led.clearRect(0,0,w,h);
 const g=motion.matches?0:(music?.clap||0)*.68+(music?.snare||0)*.26+(music?.kick||0)*.24;
 for(let i=0;i<n;i++){
  const u=(i+.5)/n;
  for(let j=0;j<rows;j++){
   const v=j/(rows-1);
   let c=0,answer=false;
   for(const p of claps){
    const d=Math.hypot(u-p.x,(v-p.y)*.23);
    const a=motion.matches?(p.age<.2&&Math.abs(u-p.x)<.05?1:0):Math.max(0,1-Math.abs(p.age-.62*d)*7)*(1-.53*d);
    if(a>c){c=a;answer=p.reply}
   }
   const z=(Math.sin(i*73.1+j*46.1)*.5+.5);
   if(g>.1)c=Math.max(c,(g>.28*(1-v)+z*.49)?.29:0);
   led.fillStyle=c>.6?(answer?'#f87758':'#ffcb46'):c>.32?(answer?'#e44427':'#e7991d'):c>.1?'#98623b':(i%8===7?'#50453b':'#645a4b');
   const size=Math.max(1,Math.min(pitch,h/rows)*(.52+.14*c));
   led.fillRect((i+.5)*pitch-size/2,(j+.5)*h/rows-size/2,size,size);
  }
 }
}
function draw(now){
 frame=0;
 const t=a.currentTime,active=!a.paused&&!a.ended;
 headline(t);
 if(active)cycle(t);
 for(let j=replies.length-1;j>=0;j--){
  const r=replies[j];if(now<r.t)continue;
  replies.splice(j,1);if(now-r.t<100)pop(r.px,r.py,true,r.velocity)
 }
 for(const p of claps)p.age=Math.max(0,(now-p.start)/1000);
 while(claps.length&&claps[0].age>1.5)claps.shift();
 const music=globalThis.SCORE?.at(t);
 const rate=1-Math.exp(-Math.min(60,now-lastDraw)/110);
 x+=rate*(targetX-x);y+=rate*(targetY-y);
 const moving=Math.abs(x-targetX)+Math.abs(y-targetY)>.001;
 if(fallback())shoes(t,now,music,active);
 else if(!motion.matches||lastArt!==current){
  try{
   // Freeze a complete cover when a shared chapter starts on a transition.
   const stillTime=clamp(t,tracks[current][0]+.24,(tracks[current+1]?.[0]||1200)-.24);
   Living.draw(ctx,active?t:stillTime,{width:ink.width,height:ink.height,x,y,claps,reduced:motion.matches});
   lastArt=current;body.classList.add('loaded')
  }catch(error){
   ready=false;body.classList.remove('loaded');console.error(error)
  }
 }
 ripple(now,active?music:null);lastDraw=now;
 if(((active||moving)&&(!motion.matches||mode!=='off'))||claps.length||replies.length)drawSoon()
}
motion.addEventListener('change',()=>{lastArt=-1;x=y=0;drift(.5,.5)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){claps=[];replies=[]}else drawSoon()});
function fromHash(){
 const match=/^#t=(\d+)$/.exec(location.hash);
 if(!match)return;
 a.currentTime=clamp(Number(match[1]),0,1199);update()
}
function returnToArt(){
 if(!large&&stage.getBoundingClientRect().top<0)el('show').scrollIntoView({block:'start'});
}
el('list').addEventListener('click',e=>{if(e.target.closest('button'))returnToArt()});
liner.addEventListener('click',e=>{if(e.target.closest('button'))returnToArt()});
// The same recording can arrive already playing from Music. Give this console
// the deck's position, volume and handoff so there is only one source of sound.
// Other recordings stay with the ordinary site player, which yields on Play.
function acceptDeck(){
 if(location.protocol==='file:'||window!==top)return;
 const key='ao:tape:v1',src=a.getAttribute('src'),loader=document.currentScript;
 let owning=false,away=false,lastSave=0;
 function read(){
  try{
   const s=JSON.parse(sessionStorage.getItem(key));
   if(s?.track===src&&Number.isFinite(s.t)&&Number.isFinite(s.v))return s
  }catch{}
 }
 function save(){
  if(!owning||away)return;
  const s=read();if(!s)return;
  s.t=a.ended?0:clamp(a.currentTime,0,1199.98);
  s.play=!a.paused&&!a.ended;s.v=a.muted?0:a.volume;
  try{sessionStorage.setItem(key,JSON.stringify(s))}catch{}
  lastSave=performance.now();
 }
 function restore(returning){
  if(window.aoOpenTape)return;
  const state=read();away=false;
  if(!state){
   if(owning){owning=false;delete loader.dataset.tapeLoader}
   return
  }
  owning=true;loader.dataset.tapeLoader='performance';
  const explicit=!returning&&/^#t=(\d+)$/.test(location.hash);
  if(!explicit)a.currentTime=clamp(state.t,0,1199.98);
  try{a.muted=false;a.volume=clamp(state.v)}catch{}
  update();gain();
  if(state.play&&!explicit)a.play().catch(()=>{controls();flash('Press play to continue from '+mm(state.t)+'.')});
 }
 restore(false);
 for(const event of ['pause','playing','ended','volumechange','seeked'])a.addEventListener(event,save);
 a.addEventListener('timeupdate',()=>{if(performance.now()-lastSave>950)save()});
 window.addEventListener('pagehide',()=>{save();away=true;if(owning)a.pause()});
 window.addEventListener('pageshow',e=>{if(e.persisted)restore(true)},true);
}
acceptDeck();
window.addEventListener('hashchange',fromHash);
fromHash();update();gain();controls();measure();if(a.error)problem();

