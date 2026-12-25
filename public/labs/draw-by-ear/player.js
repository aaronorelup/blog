(() => {
'use strict';
const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
let tx=0,ty=0,px=0,py=0;
addEventListener('pointermove',e=>{tx=e.clientX/window.innerWidth*2-1;ty=e.clientY/window.innerHeight*2-1});
document.addEventListener('pointerleave',()=>{tx=ty=0});
function tooth() {
 let c=document.createElement('canvas'),n=432;
 c.width=c.height=n;
 let g=c.getContext('2d'),pixels=g.createImageData(n,n),d=pixels.data;
 for(let i=0;i<d.length;i+=4){
  let a=235-75*(Math.random()-.5),fleck=Math.random()<.015;
  d[i]=d[i+1]=d[i+2]=fleck?Math.random()*165:a;d[i+3]=255
 }
 g.putImageData(pixels,0,0);
 document.body.style.setProperty('--tooth','url('+c.toDataURL()+')')
}
tooth();
let cover=window.printCover($('ear'));
const score=window.score, song=$('song'), notes=$('notes'), page=$('page'), drawing=$('drawing'), overlay=$('hits'), seek=$('seek'), volume=$('volume');
const fingers=new Map(), rings=[], voices=[], letters=['a','s','d','f'], cursor=[0,0,0,0], rate=60/score.bpm;
const clamp=n=>Math.max(0,Math.min(1,n));
let ctx,bus,bank,view,prev=0,wall=0,toastID=0,track='',played=false,dirty=true,dragging=false;
const bankFile=song.dataset.pads;
let sampleFetch=bankFile ? fetch(bankFile).then(r=>{if(r.ok)return r.arrayBuffer()}).catch(()=>null) : null;
let status='';
function notice(txt,delay=3000){
 clearTimeout(toastID);$('notice').textContent=txt;toastID=setTimeout(()=>{$('notice').textContent=''},delay)
}
function icon(id,name,label){
 const el=$(id);el.querySelector('use').setAttribute('href','#'+name);
 el.setAttribute('aria-label',label);el.title=label
}
function loopScale(el){el.style.setProperty('--v',el.value/el.max*100+'%')}
function level(){
 let v=song.muted?0:+volume.value;
 try{song.volume=+volume.value}catch(e){}
 if(bus)bus.gain.setTargetAtTime(v,ctx.currentTime,.009);
 icon('mute',v?'sound':'muted',v?'Mute':'Unmute');
 loopScale(volume)
}
function soundOn(){
 if(!window.AudioContext&&!window.webkitAudioContext)return;
 if(!ctx) {
  ctx=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
  bus=ctx.createGain();bus.connect(ctx.destination);level();
  loadDance();
  if(sampleFetch)sampleFetch.then(b=>b?ctx.decodeAudioData(b):null).then(d=>{bank=d}).catch(()=>{})
 }
 if(ctx.state!=='running')ctx.resume().catch(()=>{})
}
function strike(k,x,y,vel,bend=0){
 let n=cursor[k]++%3;
 rings.push({key:k,x,y,velocity:vel,start:performance.now()/1000,age:0,n});dirty=true;
 if(!ctx)return;
 const t=ctx.currentTime;
 let gain=ctx.createGain(),src,dest=gain;
 if(ctx.createStereoPanner){
  const pan=ctx.createStereoPanner();pan.pan.value=(x-.5)*.94;gain.connect(pan);pan.connect(bus)
 }else gain.connect(bus);
 const speed=2**(bend/12), slot=3*k+n;
 if(bank){
  src=ctx.createBufferSource();src.buffer=bank;
  src.playbackRate.value=speed;
  let length=.985/speed;
  gain.gain.setValueAtTime(vel*[.55,.42,.46,.48][k],t);
  gain.gain.setTargetAtTime(.001,t+length-.055,.014);
  src.connect(dest);src.start(t,slot,.99)
 }else{
  src=ctx.createOscillator();src.type=['sine','triangle','sine','triangle'][k];src.frequency.setValueAtTime([158,232,392,261.63][k]*speed,t);src.frequency.exponentialRampToValueAtTime([45,108,523.25,392][k]*speed,t+.09);
  gain.gain.setValueAtTime(.16*vel,t);gain.gain.exponentialRampToValueAtTime(.001,t+.25);
  src.connect(dest);src.start(t);src.stop(t+.26)
 }
 const v={src,gain,k};voices.push(v);src.onended=()=>{let i=voices.indexOf(v);if(i>=0)voices.splice(i,1)};
 if(voices.length>8){let first=voices.shift();first.gain.gain.cancelScheduledValues(t);first.gain.gain.setTargetAtTime(.001,t,.012);first.src.stop(t+.06)}
}
const pads=Array.from(document.querySelectorAll('[data-pad]'));
function press(id,k,x,y,vel=1,move=false){
 if(fingers.has(id))return;
 soundOn();
 const f={k,x,y,vel,startY:y,move,beat:0};
 function fire(){
  let v=f.beat++%4===0?f.vel:f.vel*.73;
  if(!f.move){f.x=.14+k*.237+(Math.random()-.5)*.14;f.y=.58+(Math.random()-.5)*.29}
  strike(f.k,f.x,f.y,v,f.move?(f.startY-f.y)*10:0)
 }
 fingers.set(id,f);pads[k].classList.add('pressed');fire();
 f.timer=setTimeout(()=>{
  fire();f.timer=setInterval(fire,rate*[.5,.5,.75,1][k]*1000)
 },rate*1000)
}
function release(id){
 let f=fingers.get(id);if(!f)return;
 clearInterval(f.timer);fingers.delete(id);
 if(!Array.from(fingers.values()).some(a=>a.k===f.k))pads[f.k].classList.remove('pressed')
}
function releaseAll(){for(const id of fingers.keys())release(id)}
function point(e){
 let b=page.getBoundingClientRect();
 return [clamp((e.clientX-b.left)/b.width),clamp((e.clientY-b.top)/b.height)]
}
for(const el of [page,...pads]){
 el.addEventListener('contextmenu',e=>e.preventDefault());
 el.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  e.preventDefault();el.setPointerCapture(e.pointerId);
  let [x,y]=point(e);
  let k=el===page?Math.min(3,Math.floor(x*4)):+el.dataset.pad;
  press(e.pointerId,k,x,y,e.pointerType==='pen'?.35+.65*e.pressure:1,el===page)
 });
 el.addEventListener('pointermove',e=>{
  let f=fingers.get(e.pointerId);if(!f||!f.move)return;
  let [x,y]=point(e);f.x=x;f.y=y;
  const last=voices.findLast?.(v=>v.k===f.k);
  if(last?.src.playbackRate)last.src.playbackRate.setTargetAtTime(2**((f.startY-y)*.84),ctx.currentTime,.024)
 });
 for(const name of ['lostpointercapture','pointercancel','pointerup'])el.addEventListener(name,e=>release(e.pointerId));
 if(el!==page)el.addEventListener('click',e=>{if(e.detail===0){let k=+el.dataset.pad;soundOn();strike(k,.14+k*.24,.62,1)}})
}
function paintHits(){
 const g=overlay.getContext('2d'),{width:w,height:h}=overlay;
 g.clearRect(0,0,w,h);
 if(!rings.length)return;
 for(let i=rings.length-1;i>=0;i--){
  const a=rings[i], age=a.age=Math.max(0,wall-a.start);
  if(age>1.5){rings.splice(i,1);continue}
  if(age>.64)continue;
  const k=a.key,p=clamp(age/.64),size=(reduce.matches?.45:.36+.64*(1-(1-p)**5))*a.velocity*Math.min(w,h)/565;
  g.save();g.translate(w*a.x,h*a.y);g.scale(size,size);
  g.globalAlpha=Math.min(1,(1-p)*1.55);
  const red='#ef401b',ink='#171812';
  function path(str,color=ink,l=0){let d=new Path2D(str);if(l){g.lineWidth=l;g.strokeStyle=color;g.stroke(d)}else{g.fillStyle=color;g.fill(d)}}
  function arc(r,c,l,i=0,j=6.283){g.beginPath();g.arc(0,0,r,i,j);g.strokeStyle=c;g.lineWidth=l;g.stroke()}
  g.rotate(a.n*1.2+(reduce.matches?0:p*.6));
  if(k===0){
   for(let i=0;i<16;i++){g.rotate(Math.PI/8);let v=72+i%3*9;path('M-6 -19 L0 -'+v+' L5 -26Z','#f4e8ca',4);path('M-6 -19 L0 -'+v+' L5 -26Z',i%2?ink:red)}
  }
  if(k===1){
   for(let i=0;i<3;i++){g.rotate(2.094);let d='M-7 -12L-21 -66L-7 -53L12 -105L6 -39L-4 -44Z';path(d,ink,6);path(d,i?'#f4e8ca':red)}
  }
  if(k===2){
   for(let i=0;i<5;i++)arc(19+13*i,ink,2+i*.45,i*.51,4.5+i*.37);
   arc(23,red,12);arc(52,red,5,3.5,5.7)
  }
  if(k===3){
   for(let i=-2;i<=2;i++){
    g.save();g.rotate(.31*i);path('M-7 -30Q-12 -96 1 -107Q12 -93 5 -30Z',ink,5);path('M-7 -30Q-12 -96 1 -107Q12 -93 5 -30Z',red);g.restore()
   }
   arc(13,ink,10);arc(13,red,5)
  }
  g.restore()
 }
}
function size(){
 const {width:w,height:h}=page.getBoundingClientRect();
 let ratio=Math.min(devicePixelRatio||1,2.5,2048/w,1810/h);
 for(const canvas of [drawing,overlay]){
  canvas.width=Math.max(1,Math.round(w*ratio));
  canvas.height=Math.max(1,Math.round(h*ratio))
 }
 dirty=true
}
function stamp(t){
 const s=Math.floor(t);
 return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
}
function words(t){
 let n=score.lyrics.length;
 while(n&&score.lyrics[n-1][0]>t)n--;
 let str=n?score.lyrics[n-1][1]:'';
 if(t>102.8&&t<108.56||t>=114.26)str='';
 else if(str==='Keep it still')str+=t<91.42?'!':t<97.14?'!!':'…';
 if(str!==track){$('words').textContent=track=str}
}
function tick(ms){
 requestAnimationFrame(tick);
 if(document.hidden)return;
 wall=ms/1000;
 const playing=isPlaying();
 if(!dirty&&wall-prev<(played&&playing||rings.length?.014:.031))return;
 let dt=Math.min(.06,wall-prev);prev=wall;
 px+=(tx-px)*(1-Math.exp(-9*dt));py+=(ty-py)*(1-Math.exp(-9*dt));
 if(!played){if(!reduce.matches||dirty)cover(wall,px,py);dirty=false;return}
 const t=position();
 if(!dragging){
  seek.value=t;loopScale(seek)
 }
 let label=stamp(t);
 if($('time').textContent!==label)$('time').textContent=label;
 if(t>=114.3&&$('poster').hidden){
  $('poster').hidden=false;
  document.body.classList.add('unlocked');
  if(danceBuffer)$('dance').hidden=false
 }
 if(!dirty&&!playing&&!rings.length&&Math.abs(px-tx)+Math.abs(py-ty)<.002)return;
 dirty=false;paintHits();words(t);translations(t);
 view({t,dt,wall,playing,px,py,reduce:reduce.matches,pulses:rings})
}
// Fourteen complete bars. The recording and drawing both use the same
// Web Audio clock, including during frame drops and background playback.
const loopStart=80*4*rate,loopLength=14*4*rate;
let danceBuffer,danceNode,looping=false,offset=0,started=0;
function loadDance(){
 if(!song.dataset.dance)return;
 fetch(song.dataset.dance).then(r=>r.arrayBuffer()).then(a=>ctx.decodeAudioData(a)).then(b=>{
  if(Math.abs(b.duration-loopLength)>.06)return;
  danceBuffer=b;
  if(!$('poster').hidden)$('dance').hidden=false
 }).catch(()=>{})
}
function isPlaying(){return looping?!!danceNode:!song.paused&&!song.ended}
function position(){return looping?loopStart+(danceNode?(ctx.currentTime-started)%loopLength:offset):song.currentTime}
document.addEventListener('ao-tape-play',pauseDance);
function startDance(){
 if(danceNode||!danceBuffer)return;
 document.dispatchEvent(new Event('ao-tape-pause'));
 soundOn();
 const source=ctx.createBufferSource();source.buffer=danceBuffer;source.loop=true;
 source.loopStart=0;source.loopEnd=loopLength;
 let now=ctx.currentTime;
 source.connect(bus);source.start(now,offset);danceNode=source;started=now-offset;
 update()
}
function pauseDance(){
 if(!danceNode)return;
 offset=position()-loopStart;
 danceNode.stop();danceNode.disconnect();danceNode=null;update()
}
function leaveDance(at=position(),play=isPlaying()){
 if(!looping)return;
 pauseDance();looping=false;
 $('dance').setAttribute('aria-pressed','false');
 $('dance').querySelector('span').textContent='Loop dance';
 song.currentTime=at;
 if(play)song.play().catch(()=>{});
 update()
}
$('dance').onclick=()=>{
 if(looping){leaveDance();return}
 if(!danceBuffer)return;
 offset=isPlaying()&&song.currentTime>=loopStart&&song.currentTime<loopStart+loopLength?song.currentTime-loopStart:0;
 song.pause();song.loop=false;$('repeat').setAttribute('aria-pressed','false');
 looping=true;$('dance').setAttribute('aria-pressed','true');$('dance').querySelector('span').textContent='Exit loop';startDance()
};
function setup(){
 played=true;
 document.body.classList.add('live');$('album').hidden=true;document.querySelector('footer').hidden=true;$('studio').hidden=false;
 size();if(!view)view=window.engrave(drawing,score);new ResizeObserver(size).observe(page);
 $('toggle').focus({preventScroll:true})
}
function toggle(){
 if(looping){if(danceNode)pauseDance();else startDance();return}
 if(!song.paused){song.pause();return}
 if(song.ended)song.currentTime=0;
 song.play().catch(e=>{if(e.name!=='AbortError')notice('Playback failed. Press play to try again.')});
 if(!played)setup();
 try{soundOn()}catch(e){notice('The record will play without live pads.')}
}
function update(){
 icon('toggle',isPlaying()?'pause':'play',isPlaying()?'Pause':'Play');
 $('air').hidden=!isPlaying();dirty=true;
 if(document.fullscreenElement)showControls()
}
function maxDuration(){
 seek.max=Number.isFinite(song.duration)?song.duration:score.duration;
 $('end').textContent=stamp(+seek.max)
}
function volumeToggle(){
 if(+volume.value===0){volume.value=.8;song.muted=false}else song.muted=!song.muted;
 level()
}
$('begin').onclick=$('ear').onclick=$('toggle').onclick=toggle;
$('repeat').onclick=()=>{leaveDance();song.loop=!song.loop;$('repeat').setAttribute('aria-pressed',String(song.loop))};
$('again').onclick=()=>{leaveDance(0,false);song.currentTime=0;if(song.paused)toggle()};
$('mute').onclick=volumeToggle;
volume.oninput=()=>{song.muted=false;level()};
seek.oninput=()=>{leaveDance(+seek.value);song.currentTime=+seek.value;loopScale(seek);dirty=true};
seek.onpointerdown=()=>{dragging=true};
seek.onlostpointercapture=()=>{dragging=false};
for(const name of ['pointerup','pointercancel'])window.addEventListener(name,()=>{dragging=false});
song.addEventListener('durationchange',maxDuration);
for(const evt of ['ended','play','pause','seeked','seeking','loadeddata'])song.addEventListener(evt,update);
song.addEventListener('error',()=>notice('This copy of the record could not load.',7000));
window.addEventListener('blur',releaseAll);
document.addEventListener('visibilitychange',()=>{releaseAll();dirty=true});
$('open').onclick=()=>{releaseAll();notes.showModal()};
$('closeNotes').onclick=()=>notes.close();
notes.addEventListener('click',e=>{if(e.target===notes)notes.close()});
function expand(){
 if(!document.fullscreenEnabled)return;
 (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})
}
if(!document.fullscreenEnabled)$('expand').hidden=true;
$('expand').onclick=expand;
let quietID=0;
function showControls(){
 clearTimeout(quietID);
 document.body.classList.remove('quiet');
 if(document.fullscreenElement&&played&&isPlaying()&&!notes.open)quietID=setTimeout(()=>{
  if(document.fullscreenElement&&isPlaying()&&!notes.open&&!dragging)document.body.classList.add('quiet')
 },2600)
}
document.addEventListener('fullscreenchange',()=>{
 let full=!!document.fullscreenElement;
 document.body.classList.toggle('wide',full);
 if(full)notice('X or Esc to exit full screen',2100);else notice('',0);
 icon('expand',full?'less':'full',full?'Exit full screen':'Full screen');
 showControls()
});
document.addEventListener('pointermove',e=>{
 if(document.fullscreenElement&&(e.clientY<84||e.clientY>innerHeight-135))showControls()
});
document.addEventListener('pointerdown',e=>{
 if(document.fullscreenElement&&(e.pointerType==='touch'||!page.contains(e.target)))showControls()
});
document.addEventListener('focusin',()=>{if(document.fullscreenElement)showControls()});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||notes.open)return;
 if(document.fullscreenElement&&e.key==='Tab')showControls();
 let key=e.key.toLowerCase(),k=letters.indexOf(key);
 if(k>=0&&played){
  e.preventDefault();if(!e.repeat)press(key,k,.14+k*.24,.58);return
 }
 if(e.repeat)return;
 if(key===' '&&(!e.target.matches('button')||e.target.id==='toggle'||e.target.id==='begin')){
  e.preventDefault();toggle()
 }
 if(key==='x')expand();
 if(key==='m')volumeToggle();
 if(played&&!e.target.matches('input')&&(key==='arrowleft'||key==='arrowright')){
  e.preventDefault();leaveDance();song.currentTime=Math.max(0,Math.min(score.duration,song.currentTime+(key==='arrowleft'?-5:5)))
 }
});
document.addEventListener('keyup',e=>release(e.key.toLowerCase()));
$('poster').onclick=()=>{
 let c=document.createElement('canvas');c.width=2200;c.height=2570;
 let g=c.getContext('2d'),print=document.createElement('canvas');print.width=print.height=2200;
 window.engrave(print,score)({t:114.2858,print:true});
 g.fillStyle='#f4e8ca';g.fillRect(0,0,c.width,c.height);g.drawImage(print,0,135);
 g.fillStyle='#171812';g.fillRect(95,131,2010,7);g.fillRect(95,2334,2010,7);
 g.font='bold 66px Arial';g.fillText('Night School FM',95,103);g.textAlign='right';
 g.font='bold 50px monospace';g.fillText('DRAWING LESSON  № 01',2105,99);
 g.textAlign='center';g.font='900 136px Arial';g.fillText('DRAW BY EAR',1100,2494);
 c.toBlob(blob=>{
  if(!blob)return;
  let url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='Draw by Ear • Night School FM.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
 })
};
// The B side contains six 8-second cuts. Keep the tape head moving
// across the two pairs, so the listener can switch mixes on a held note.
const cuts=$('cuts'), buttons=Array.from(document.querySelectorAll('[data-cut]'));
let cut=-1,cutsRAF=0,rejoin=false;
function stopCut(){
 cancelAnimationFrame(cutsRAF);
 cuts.pause();cut=-1;
 for(const b of buttons){b.classList.remove('hot');b.setAttribute('aria-pressed','false')}
}
function playhead(){
 if(cut<0)return;
 let dt=cuts.currentTime-8*cut;
 if(dt>=7.95||cuts.ended)return stopCut();
 for(const b of buttons)if(+b.dataset.cut===cut)b.style.setProperty('--done',clamp(dt/8)*100+'%');
 cutsRAF=requestAnimationFrame(playhead)
}
for(const b of buttons){
 b.setAttribute('aria-pressed','false');
 b.onclick=()=>{
  let next=+b.dataset.cut;
  if(cut===next){stopCut();return}
  let elapsed=cuts.currentTime-8*cut;
  let position=cut>=0&&next<4&&Math.floor(cut/2)===Math.floor(next/2)&&elapsed<6.8?Math.max(0,elapsed):0;
  if(isPlaying()){rejoin=true;toggle()}
  stopCut();
  cut=next;b.classList.add('hot');b.setAttribute('aria-pressed','true');
  cuts.volume=Number(volume.value)||.8;
  cuts.currentTime=8*cut+position;
  cuts.play().catch(e=>{if(e.name!=='AbortError'){stopCut();b.textContent='Could not load, retry'}});
  playhead()
 }
}
document.querySelector('.back').onclick=()=>notes.close();
notes.onclose=()=>{
 stopCut();showControls();
 if(rejoin){if(!isPlaying())toggle();rejoin=false}
};
const lines=[
 [0.04,'耳で描きましょう。','Let’s draw by ear.'],
 [26.03,'左、四本。','Four on the left.'],
 [37.46,'右も四本。','Four on the right, too.'],
 [77.19,'誰かいますか。','Is anybody in there?'],
 [89.08,'動いています。','It’s moving.'],
 [95.70,'動かないでください。','Please hold still.'],
 [100.18,'まだ動いています。','It’s still moving.'],
 [118.60,'飛びました。','It took off.'],
 [135.78,'どこへ？','Where to?']
];
for(const [t,ja,en] of lines){
 const b=document.createElement('button');
 b.innerHTML='<span>▶ '+stamp(t)+'</span><b lang="ja">'+ja+'</b><i>'+en+'</i>';
 b.title='Play from '+stamp(t);
 b.onclick=()=>{
  rejoin=false;stopCut();notes.close();
  $('english').checked=true;
  leaveDance(t,false);song.currentTime=t;if(song.paused)toggle()
 };
 $('airlines').append(b)
}
function translations(t) {
 const cue=$('english').checked&&lines.find(line=>t>=line[0]&&t<line[0]+2.14);
 let text=cue?cue[2]:'';
 if($('subtitle').textContent!==text){$('subtitle').textContent=text;$('subtitle').hidden=!text}
}
$('english').onchange=()=>{dirty=true};
$('mp3').href=song.src;
level();maxDuration();cover(0);requestAnimationFrame(tick);
window.aoCarryOn?.({
 audio:song,time:position,playing:isPlaying,pause(){song.pause();pauseDance()},
 play(){try{soundOn()}catch(e){}return song.play()},
 moved(t){leaveDance(t,false);if(!played)setup();seek.value=t;loopScale(seek);dirty=true},
 level:()=>song.muted?0:+volume.value,volume(v){volume.value=v;song.muted=false;level()}
});
function prepare(){if(!view)view=window.engrave(drawing,score)}
if(window.requestIdleCallback)requestIdleCallback(prepare,{timeout:1800});else setTimeout(prepare,520);
})();
