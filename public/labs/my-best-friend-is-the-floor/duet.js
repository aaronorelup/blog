(() => {
'use strict';
const $ = id => document.getElementById(id);
const song = $('song'), play = $('play'), seek = $('seek'), panel = $('panel');
const score = window.SCORE || {duration:258.75, lines:[], beats:[]};
const lines = score.lines, beats = score.beats || [];
const names = {man:'Singer', floor:'Floor', band:'Band'};
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (n,min=0,max=1) => Math.max(min,Math.min(max,n));
const stamp = s => Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const duration = () => Number.isFinite(song.duration) ? song.duration : score.duration;
const locate = (array,t,start) => {
  let lo=0, hi=array.length;
  while(lo<hi){const m=(lo+hi)>>1; if(start(array[m])<=t) lo=m+1; else hi=m;}
  return lo-1;
};
const phrase = (regex,fallback) => lines.find(row => regex.test(row[3]))?.[0] ?? fallback;
const flowerAt = phrase(/carnation|pink flower/i, Infinity);
const flyAt = phrase(/liftoff|never flown|look at him go|holding him up/i, Infinity);
const flipAt = phrase(/ceiling/i, Infinity);
let active = -1;
function sizing(){
  seek.max = duration();
  $('end').textContent=stamp(Math.round(duration()));
  $('length').textContent=stamp(Math.round(duration()))+' / Stereo';
}
sizing();

const rows = lines.map(([at,until,who,words],i)=>{
  const btn=document.createElement('button'), tag=document.createElement('small');
  tag.textContent=stamp(at)+' '+(names[who] || who);
  btn.append(tag,document.createTextNode(words));
  btn.onclick=()=>{panel.close(); jump(at); if(song.paused) start();};
  $('sheet').append(btn);
  return btn;
});
function openSheet(lyrics){
  $('heading').textContent=lyrics?'Lyrics':'Download';
  $('sheet').hidden=!lyrics; $('files').hidden=lyrics;
  panel.showModal();
  panel.scrollTop=0;
  if(lyrics && active>=0) rows[active].scrollIntoView({block:'center'});
}
$('words').onclick=()=>openSheet(true);
$('save').onclick=()=>openSheet(false);
$('close').onclick=()=>panel.close();
panel.addEventListener('click',e=>{
  const r=panel.getBoundingClientRect();
  if(e.target===panel && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close();
});

function copy(who,words,next){
  $('speaker').textContent = names[who] || who;
  $('caption').dataset.who = who;
  $('line').textContent=words;
  $('line').className=words.length>65?'huge':words.length>39?'long':'';
  $('next').textContent=next || '';
}
let current;
function lyrics(t,idx){
  const opening=t===0 && song.paused && !song.ended;
  const end=song.ended;
  const key=opening?'start':end?'end':idx;
  if(key===current)return;
  current=key;
  rows[active]?.classList.remove('active');
  active=idx;
  if(!opening) rows[idx]?.classList.add('active');
  $('caption').classList.toggle('live',!opening&&!end&&idx>=0);
  if(opening) copy('Side A','A duet for a man and his floor.','Aaron Orelup');
  else if(end) copy('Side B',Number.isFinite(flipAt)?'I’m a ceiling.':'My best friend is the floor!','Aaron Orelup');
  else if(idx<0) copy('band','My Best Friend Is the Floor','Aaron Orelup');
  else copy(lines[idx][2],lines[idx][3],lines[idx-1]?.[3] || 'My Best Friend Is the Floor');
}
// Seven widths of maple. A fast, noisy impact excites a short set of decaying modes.
let ctx, out;
const pitches=[43,46,48,50,53,55,58];
const notes=['G','B flat','C','D','F','high G','high B flat'];
const keys=[], taps=Array(7).fill(-10);
function knock(n){
  taps[n]=performance.now()/1000;
  animate();
  const Audio=window.AudioContext || window.webkitAudioContext;
  if(song.muted||!Audio)return;
  if(!ctx){
    ctx=new Audio();
    out=ctx.createDynamicsCompressor();out.threshold.value=-11;
    out.ratio.value=5;out.attack.value=.002;
    out.connect(ctx.destination);
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{});
  const at=ctx.currentTime, f=440*Math.pow(2,(pitches[n]-69)/12);
  const pan=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
  if(pan.pan)pan.pan.value=(n-3)*.13;
  pan.connect(out);
  [[1,.32,.43],[2.003,.14,.31],[3.91,.083,.17],[6.44,.073,.084],[10.61,.04,.06],[16.49,.021,.046]].forEach(([freq,vol,life],i)=>{
    const o=ctx.createOscillator(), g=ctx.createGain();
    o.frequency.setValueAtTime(f*freq*1.043,at);
    o.frequency.exponentialRampToValueAtTime(f*freq,at+.015);
    g.gain.setValueAtTime(.0001,at);
    g.gain.exponentialRampToValueAtTime(vol*song.volume+.0001,at+.0015);
    g.gain.exponentialRampToValueAtTime(.0001,at+life);
    o.connect(g).connect(pan);
    o.start(at);
    o.stop(at+life+.02);
    o.onended=()=>{o.disconnect(); g.disconnect(); if(i===0)pan.disconnect();};
  });
}
notes.forEach((name,i)=>{
  const button=document.createElement('button');
  button.innerHTML='<span>'+(i+1)+'</span>';
  button.setAttribute('aria-label','Board '+(i+1)+', '+name);
  button.setAttribute('aria-keyshortcuts',String(i+1));
  button.title='Knock '+name;
  button.onpointerdown=e=>{if(!e.button)knock(i);};
  button.onpointerenter=e=>{if(e.buttons===1 && e.pointerType==='mouse'&&performance.now()/1000-taps[i]>.08)knock(i);};
  button.onclick=e=>{if(!e.detail)knock(i);};
  $('keysUI').append(button);
  keys.push(button);
});

// The cover doubles as the stage. All poses come from the audio clock so seeking
// works in either direction, including the wedding and the last inversion.
let art, boards=[];
fetch('cover.svg').then(r=>r.text()).then(text=>{
  const doc=new DOMParser().parseFromString(text,'image/svg+xml');
  if(doc.documentElement.localName!=='svg')return;
  const picture=document.importNode(doc.documentElement,true);
  $('print').replaceChildren(picture);
  art=picture;
  boards=[...art.querySelectorAll('.board')];
  const ns=art.namespaceURI;
  function group(id) {
    const g=document.createElementNS(ns,'g');
    g.id=id;art.append(g);return g;
  }
  const label=art.querySelector('#type');
  for(const child of label.querySelectorAll(':scope > use[href="#best"],:scope > rect,:scope > use[href="#isthe"]')) child.classList.add('topMark');
  const party=group('confetti');
  for(let i=0;i<38;i++){
    const strip=document.createElementNS(ns,'rect');
    strip.setAttribute('width',7+i%5);strip.setAttribute('height',15+i%8);
    strip.setAttribute('fill',['#fff2d3','#70e1c8','#ff8fb6','#ffca42','#151626'][i%5]);
    party.append(strip);
  }
  const rose=group('rose');
  rose.innerHTML='<path d="M0 0Q12-44 46-54M0 0Q8-42 1-57" stroke="#151626" fill="none" stroke-width="9"/>'+
    '<path d="M1-9Q-34-17-26-52Q6-48 1-9ZM5-12Q48-36 50-18Q24-1 5-12Z" fill="#69dbc1" stroke="#151626" stroke-width="5"/>'+
    '<g transform="translate(47 -62)" stroke="#151626" stroke-width="5" fill="#ff8ab5"><path d="M0 27Q-35 42-34 13Q-54-7-34-18Q-33-46-9-35Q16-55 23-28Q50-25 33-4Q52 15 24 22Q13 44 0 27Z"/><path fill="#ff396f" d="M-17-14Q3-24 7-10Q23-6 15 7Q2 20-9 10Q-28 8-17-14Z"/></g>';
  animate();
}).catch(()=>{ /* The static print and the keyboard still work. */ });
function move(id,value){$(id).setAttribute('transform',value);}
const pulse=(t,at,length)=>clamp((t-at)/length);
function draw(t,i){
  const now=performance.now()/1000;
  const running=!song.paused&&!song.ended;
  const requested=reduce.matches;
  const recent=taps.map(v=>Math.pow(clamp(1-(now-v)/.32),2));
  const pressed=recent.some(v=>v>0);
  if(!art)return running||pressed;
  const index=locate(beats,t,n=>n);
  const beat=index>=0?index+(t-beats[index])/Math.max(.1,(beats[index+1]??(beats[index]+.46875))-beats[index]):t/.46875;
  const phase=beat*Math.PI;
  const mood=requested||t===0||song.ended?0:1-clamp((t-251)/2);
  const hit=mood*Math.pow(1-beat%1,3);
  const sway=Math.sin(phase)*mood;
  const [start,until,who,,envelope='']=lines[i] || [0,0,'',''];
  const voice=t<until && t>start && !requested;
  // The singer and the planks each have a measured amplitude every 40 ms.
  const frame=(t-start)*25, at=Math.floor(frame);
  const level=n=>parseInt(envelope[n]||'0',16)/15;
  const jaw=voice ? -.62+1.55*(level(at)+(level(at+1)-level(at))*(frame-at)) : 0;
  const a=who==='man'?jaw:0, f=who==='floor'?jaw:0;
  const turn=requested?Number(t>=flipAt):pulse(t,flipAt-.8,1.05);
  const flip=turn*turn*(3-2*turn);
  const fly=(requested?Number(t>=flyAt):pulse(t,flyAt,.43))*(1-flip);
  const bloom=requested?Number(t>=flowerAt):pulse(t,flowerAt-.22,.52);
  const knock=Math.max(...recent);
  const toe=mood*pulse(t,.02,.28)*(1-pulse(t,7.37,.32));
  const impact=at=>mood*clamp(Math.min((t-at+.12)/.12,(at+.36-t)/.36));
  const left=impact(71.74), right=impact(72.7);
  const rolls=mood*pulse(t,75,.15)*(1-pulse(t,78.58,.23))*(.45+.55*Math.cos(phase*2));
  const thud=impact(74.09)+rolls;
  const solo=mood*pulse(t,112.35,.18)*(1-pulse(t,119.75,.3));
  const ear=mood*pulse(t,165.34,1.5)*(1-pulse(t,181.03,.65));
  const height=fly*(126+24*Math.sin(phase/4)*mood)+hit*9*(1-flip);
  const airborne=fly*(20+30*Math.cos(phase/2))*mood-height;
  move('body','translate('+(-164*toe+97*thud+97*ear)+' '+(hit*13+sway*6+airborne+flip*73+thud*21+toe*6-solo*68)+') rotate('+(sway*2+flip*8-26*thud-17*ear)+' 573 740)');
  move('head','rotate('+(4*sway+7*a+flip*23-31*thud+27*ear)+' 461 496)');
  move('lips','translate(363 540) rotate(-19) scale('+(1-.1*a)+' '+(1+.64*a)+')');
  move('finger','rotate('+(-4*sway+7*hit)+' 522 592)');
  move('kick','rotate('+(sway*4-hit*5+13*right+8*solo*Math.sin(phase*2))+' 621 719)');
  move('backleg','rotate('+(-10*left)+' 584 702)');
  move('hearts','translate('+(425*toe)+' '+(-height*1.2-63*toe)+') translate(139 556) scale('+(1+hit*.23+(!requested?knock*.18:0))+') translate(-139 -556)');
  move('stars','rotate('+(2*sway)+' 670 610)');
  move('wire','translate(0 '+(hit*9-height)+')');
  move('rays','rotate('+(requested?0:beat*1.4)+' 461 615)');
  move('type','translate(44 '+(66-450*flip-122*fly)+') rotate(-3)');
  art.querySelectorAll('.topMark').forEach(node=>node.setAttribute('opacity',String(1-fly)));
  const tr='rotate('+(180*flip)+' 500 500) translate(0 '+(-height)+') ';
  move('keys',tr);
  move('floorhead',tr+'translate('+(27*solo*Math.sin(phase*2)-32*thud)+' '+(-hit*9+thud*26-(!requested?knock*12:0))+')');
  move('pupils','translate('+(7*Math.sin(phase/4)*mood)+' '+(3*sway)+')');
  move('jaw','translate(195 811) scale(1 '+(1+.66*f+(!requested?knock*.32:0))+')');
  move('rose',tr+'translate(574 862) rotate('+(sway*14)+') scale('+bloom+')');
  $('shadow').setAttribute('opacity',.91*(1-flip));
  move('shadow','translate('+(-99*toe)+' '+(151*fly)+')');
  $('keysUI').style.transformOrigin='50% -151.35%';
  $('keysUI').style.transform='rotate('+(180*flip)+'deg) translateY('+(-height/1.85)+'%)';
  const planks=Array(7).fill(0), strikes=score.knocks||[];
  for(let j=locate(strikes,t+.04,row=>row[0]);j>=0&&strikes[j][0]>t-.24;j--){
    const [when,key,volume]=strikes[j];
    const height=clamp(Math.min((t-when+.04)/.04,(when+.24-t)/.24));
    planks[key]=Math.max(planks[key],height*volume);
  }
  boards.forEach((board,n)=>{
    const lift=recent[n];
    const bass=index>=0&&([0,2,4,1,5,3,6,4][index%8]===n)?hit:0;
    const tap=requested?0:planks[n]*(solo>.1?1:.54);
    const bash=[0,0,thud,left,0,0,right][n];
    const y=requested?0:lift*28-bass*13-tap*74+bash*35;
    board.setAttribute('transform','translate(0 '+y+')');
    board.style.filter=lift+tap+bash>.07?'brightness(1.37)':bass>.1?'brightness(1.1)':'';
    keys[n].style.transform='translateY('+(y/1.85)+'%)';
    keys[n].classList.toggle('struck',lift+tap+bash>.07);
    keys[n].firstChild.style.transform='translateY(50%) rotate('+(-180*flip)+'deg)';
  });
  const party=$('confetti');
  const show=!requested&&((t>flowerAt&&t<flowerAt+8)||fly>.05);
  party.style.display=show?'':'none';
  if(show)Array.from(party.children).forEach((strip,n)=>{
    const x=(n*319+42*Math.sin(t*2+n)+1000)%1000;
    const y=((n*241+t*(90+n*4))%1160)-80;
    strip.setAttribute('transform','translate('+x+' '+y+') rotate('+(n*37+t*132)+')');
  });
  return running||pressed;
}

let raf;
function update(t){
  const i=locate(lines,t,l=>l[0]);
  lyrics(t,i);
  if(draw(t,i)) animate();
  seek.value=t;
  seek.setAttribute('aria-valuetext',stamp(t)+' of '+stamp(duration()));
  $('now').textContent=stamp(t);
  seek.parentElement.style.setProperty('--p',100*t/duration()+'%');
}
function animate(){
  if(!raf)raf=requestAnimationFrame(()=>{raf=0;update(song.currentTime);});
}
function state(){
  const go=!song.paused && !song.ended;
  document.body.classList.toggle('playing',go);
  play.querySelector('use').setAttribute('href',go?'#i-pause':'#i-play');
  play.title=(go?'Pause':song.ended?'Replay':'Play')+' (Space)';
  play.setAttribute('aria-label',(go?'Pause':song.ended?'Replay':'Play')+' My Best Friend Is the Floor');
  animate();
}
function jump(t){
  const position=clamp(t,0,duration());
  song.currentTime=position;
  update(position);
}
function start(){
  $('status').hidden=true;
  song.play().catch(error=>{
    if(error.name==='AbortError')return;
    $('status').textContent='Couldn’t play the song. Tap Play to retry.';
    $('status').hidden=false;
  });
}
play.onclick=()=>song.paused?start():song.pause();
$('mute').onclick=()=>{
  song.muted=!song.muted;
  $('mute').setAttribute('aria-label',song.muted?'Unmute':'Mute');
  $('mute').title=(song.muted?'Unmute':'Mute')+' (M)';
  $('mute').querySelector('use').setAttribute('href',song.muted?'#i-mute':'#i-volume');
};
seek.oninput=()=>jump(Number(seek.value));
seek.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault(); jump(song.currentTime+(e.key==='ArrowLeft'?-5:5));
  }
};
document.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||panel.open)return;
  if(/^[1-7]$/.test(e.key)){ if(!e.repeat) knock(Number(e.key)-1);return; }
  if(e.key.toLowerCase()==='m'&&!e.repeat)$('mute').click();
  if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();if(!e.repeat)play.click();}
  if(e.target===seek)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();jump(song.currentTime+(e.key==='ArrowLeft'?-5:5));
  }
};
['play','pause','ended','seeking','seeked','timeupdate'].forEach(event=>song.addEventListener(event,state));
song.addEventListener('durationchange',sizing);
reduce.addEventListener('change',animate);
state();
})();
