(()=>{
'use strict';
const tracks=window.recordTracks,$=id=>document.getElementById(id);
const set=(id,txt)=>$(id).textContent=txt||'';
const item=(tag,txt)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;return e};
const fmt=(t,round=false)=>{let n=Math.max(0,round?Math.round(t):Math.floor(t));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')};
const colors=['#ffad6c','#ff9186','#d096b6','#b397d6','#a9abdb','#7cbeca','#9ac7b9','#ebc591','#ffcb82'];
const kinds=['vocal','field','band'],padLabels=['Singing','Effect','Band'];
const audio=new Audio(),snippet=new Audio();
audio.preload=snippet.preload='none';
const dom=$('scrubber').querySelector('canvas'),ctx=dom.getContext('2d');
let idx=-1,w=null,pads=[],buttons=[],rows=[],lastLine=-2,needle=-1,preview=-1,returnToSong=false,serial=0,clipSerial=0,task=0;
let time=0,started=false,held=false;
function sky(){
  let seed=36;
  const rnd=n=>{seed=(seed*48271)%2147483647;return Math.floor(seed/2147483647*n)};
  const svg=(n,attrs)=>{let o=document.createElementNS('http://www.w3.org/2000/svg',n);for(let [k,v] of Object.entries(attrs))o.setAttribute(k,v);$('town').append(o)};
  const box=(x,y,width,height,fill,opacity=1)=>svg('rect',{x,y,width,height,fill,opacity});
  for(let j=0;j<46;j++)box(rnd(530),rnd(86),1.5,1.5,'#f4deb1',.25+rnd(55)/100);
  for(let j=0;j<2;j++)for(let x=0;x<530;){
    const width=14+rnd(25),height=j?10+rnd(34):18+rnd(44),y=150-height,tone=j?'#131f29':'#27323c';
    box(x,y,width,height,tone);
    if(rnd(4))box(x+3,y-4,width-10,6,tone);
    if(rnd(4)===1){box(x+6,y-19,1,19,tone);box(x,y-17,13,1,tone)}
    for(let i=x+4;i<x+width-4;i+=6)for(let k=y+5;k<146;k+=7)if(rnd(4)===0)box(i,k,3,2.3,'#f9cb84',.3+rnd(60)/100);
    x+=width+rnd(4)
  }
}
function draw(){
  const d=window.devicePixelRatio||1,ww=dom.clientWidth,hh=dom.clientHeight;
  if(!w||ww<2||hh<2){needle=-1;return}
  const ratio=time/w.duration,x=ratio*ww,px=Math.round(x*d);
  if(needle===px&&dom.width===Math.round(ww*d))return;
  needle=px;dom.width=Math.round(ww*d);dom.height=Math.round(hh*d);ctx.scale(d,d);
  const curve=w.wave;
  const bars=Math.max(1,Math.floor(ww/3));
  for(let k=0;k<bars;k++){
    let z=k*ww/bars,v=(curve[Math.floor(k*curve.length/bars)]||0)/255;
    let h=Math.max(2,(hh-10)*v);ctx.fillStyle=z<x?'#f9bd79':'#8fa39f';
    ctx.fillRect(z,(hh-h)/2,1.9,h)
  }
  ctx.fillStyle='#65787e';
  for(let k=0;k<101;k++)ctx.fillRect(ww*k/100,0,1,k%10===0?5:2);
  ctx.fillStyle='#ff8053';ctx.fillRect(Math.min(x,ww-2),0,2,hh);
  ctx.beginPath();ctx.moveTo(x-5,0);ctx.lineTo(x+5,0);ctx.lineTo(x,6);ctx.fill()
}
function readout(){
  $('seek').value=time;
  const label=fmt(time);
  if($('elapsed').textContent!==label){set('elapsed',label);$('seek').setAttribute('aria-valuetext',label+' of '+fmt(w.duration,true))}
  draw();
  let i=w.lyrics.findLastIndex(c=>time>=c.t);
  if(i>=0&&w.lyrics[i].end&&time>w.lyrics[i].end)i=-1;
  if(i===lastLine)return;
  lastLine=i;
  const line=w.lyrics[i],area=$('caption');area.replaceChildren();
  if(line){
    if(line.translation&&line.translation!==line.line){area.append(item('span',line.line),item('div',line.translation))}
    else area.append(item('div',line.line))
  }else{
    const a=item('span',w.intro);a.className='style';area.append(a)
  }
  rows.forEach((row,n)=>row.setAttribute('aria-current',String(n===i)));
}
function indicate(){
  const on=!audio.paused,clip=preview>=0;
  document.body.classList.toggle('live',on||clip);
  set('status',clip?'Sample':on?'On air':started?'Paused':'Ready');
  $('play').querySelector('path').setAttribute('d',on?'M5 4h5v16H5zm9 0h5v16h-5z':'M5 3v18l16-9z');
  const label=on?'Pause':clip?'Play song':time>0?'Resume':$('through').checked&&idx===0?'Play album':'Play song';
  $('play').querySelector('span').textContent=label;
  if(!task&&(on||clip))task=requestAnimationFrame(tick);
}
function tick(){
  task=0;
  if(!audio.paused&&!held){time=audio.currentTime;readout()}
  if(preview>=0&&snippet.duration){
    const t=snippet.currentTime,d=snippet.duration;
    pads[preview].style.setProperty('--progress',100*t/d+'%');
    if(preview===2)snippet.volume=Math.min(1,Math.max(0,(d-t)*25))
  }
  if(!audio.paused||preview>=0)task=requestAnimationFrame(tick)
}
function announce(what=''){$('message').hidden=!what;set('message',what)}
function yieldMusic(){document.dispatchEvent(new Event('ao-tape-pause'))}
function pause(){
  if(w&&!audio.paused&&!held){time=audio.currentTime;readout()}
  ++serial;audio.pause();stopSample();indicate()
}
function start(){
  stopSample();yieldMusic();announce();
  const now=++serial;
  if(!audio.getAttribute('src'))audio.src=w.audio;
  if(audio.ended||time>=w.duration-.05)time=0;
  if(Math.abs(time-audio.currentTime)>.06)audio.currentTime=time;
  started=true;
  const playing=audio.play().catch(e=>{
    if(now!==serial)return;
    indicate();if(e.name!=='NotAllowedError')announce('Playback stopped. Press play to retry, or download the MP3.')
  });
  indicate();
  return playing
}
function stopSample(){
  ++clipSerial;snippet.pause();preview=-1;
  pads.forEach(b=>{b.setAttribute('aria-pressed','false');b.style.removeProperty('--progress')});
  indicate()
}
function sample(i){
  if(preview===i){stopSample();if(returnToSong)start();return}
  if(preview===-1)returnToSong=!audio.paused;
  stopSample();++serial;audio.pause();yieldMusic();announce();
  preview=i;
  const now=++clipSerial;
  pads[i].setAttribute('aria-pressed','true');
  snippet.volume=1;snippet.src=w[kinds[i]].url;
  snippet.play().catch(()=>{
    if(now!==clipSerial)return;
    stopSample();announce('Sample unavailable. Tap to retry.')
  });
  indicate()
}
function pos(t){
  time=Math.min(w.duration,Math.max(0,t));
  if(audio.getAttribute('src'))audio.currentTime=time;
  readout();indicate()
}
function navigate(panel=''){
  history.replaceState(null,'','#'+w.id+(panel?'/'+panel:''))
}
function scrollPanel(panel){
  const d=$(panel);
  if(!d)return;
  if(d.tagName==='DETAILS')d.open=true;
  d.scrollIntoView({block:'start'});
}
function load(index,play=false,fromHash=false){
  const next=(index+tracks.length)%tracks.length;
  if(idx===next){if(play)start();return}
  pause();started=false;held=false;
  if(audio.getAttribute('src')){audio.removeAttribute('src');audio.load()}
  idx=next;w=tracks[idx];if(!fromHash)navigate();
  document.title=w.title+' · Night Shift';
  buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===idx)));
  const color=colors[Number(w.id)-1];
  document.documentElement.style.setProperty('--key',color);
  document.documentElement.style.setProperty('--horizon',color);
  $('sun').setAttribute('cx',440-idx*28);
  $('sun').setAttribute('cy',90-Math.round(Math.sin(idx*Math.PI/8)*44));
  $('art').sizes=$('art').clientWidth*Math.min(1.4,2/devicePixelRatio)+'px';$('art').srcset='../play/small/night-shift-'+w.id+'.webp 800w, '+w.poster+' 1200w';$('art').src=w.poster;
  $('scene').href=$('visit').href=w.page;
  $('scene').setAttribute('aria-label','Open '+w.title+' · Interactive scene');
  $('download').href=w.audio;$('download').download=w.id+' - '+w.title+'.mp3';
  $('download').setAttribute('aria-label','Download '+w.title+' as MP3');
  $('gallery').href=w.brief;
  set('track',w.title);set('disc',w.id);set('folio',w.id+' / '+String(tracks.length).padStart(2,'0'));
  set('length',fmt(w.duration,true));set('tuning',w.tuning);
  set('noteTitle',w.title);set('story',w.description);set('listen',w.listenFor);
  set('directions',w.controls);set('credits',w.credits);
  for(const [b,p,k,title] of promptSet){set(p,w[k]);set(b,'Copy '+title+' prompt')}
  $('sounds').replaceChildren(...w.techniques.map(t=>item('li',t)));
  pads=kinds.map((key,i)=>{
    let b=item('button');b.append(item('small',padLabels[i]),item('span',w[key].label));
    b.onclick=()=>sample(i);b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Hear '+w[key].label+' alone');return b
  });
  $('pads').replaceChildren(...pads);
  rows=w.lyrics.map(c=>{
    let b=item('button');b.className='cue';
    const t=item('span',c.line);if(c.translation&&c.translation!==c.line)t.append(item('b',c.translation));
    b.append(item('time',fmt(c.t)),t);
    b.onclick=()=>{pos(c.t);start()};
    return b
  });
  $('sheet').replaceChildren(...rows);
  $('sheet').scrollTop=0;$('words').hidden=$('lyricsJump').hidden=!rows.length;
  $('seek').max=w.duration;
  lastLine=-2;needle=-1;time=0;
  announce();readout();indicate();
  if(play)start()
}
function openHash(){
  let [id,panel]=location.hash.slice(1).split('/'),i=tracks.findIndex(t=>t.id===id);
  if(i<0&&idx>=0)return;
  load(Math.max(0,i),false,true);
  if(['prompt','singing','effect','words','making','notes','sampler'].includes(panel))requestAnimationFrame(()=>scrollPanel(panel))
}
function to(panel){navigate(panel);scrollPanel(panel)}
function choose(n){
  if(idx===n&&!audio.paused){pause();return}
  load(n,true);
  if(window.matchMedia('(max-width:760px)').matches){
    $('play').focus({preventScroll:true});
    document.querySelector('.deck').scrollIntoView({block:'start'})
  }
}
buttons=tracks.map((t,i)=>{
  const b=item('button');b.className='song';b.style.setProperty('--color',colors[Number(t.id)-1]);
  const title=item('b',t.title);title.append(item('small',t.style));
  b.append(item('i',t.id),title,item('time',fmt(t.duration,true)));
  b.onclick=()=>choose(i);return b
});
$('list').append(...buttons);
$('list').style.setProperty('--count',tracks.length);
set('total',tracks.length+' songs · '+fmt(tracks.reduce((t,w)=>t+w.duration,0),true));
set('samplerText','Hear each sound on its own. The song picks up where you left it.');
$('play').onclick=()=>audio.paused?start():pause();
$('through').onchange=indicate;
$('previous').onclick=()=>load(idx-1,true);
$('next').onclick=()=>load(idx+1,true);
$('seek').onpointerdown=()=>held=true;
window.addEventListener('pointerup',()=>held=false);
window.addEventListener('pointercancel',()=>held=false);
$('seek').oninput=e=>pos(Number(e.target.value));
$('seek').onchange=()=>held=false;
$('lyricsJump').onclick=()=>to('words');
$('more').onclick=()=>to('notes');
const promptSet=[['copy','text','prompt','composition'],['copyVoice','vocalText','vocalPrompt','singing'],['copyEffect','effectText','effectPrompt','sound effect']];
for(const [b,p,k] of promptSet)$(b).onclick=async()=>{
  try{await navigator.clipboard.writeText(w[k]);set(b,'Copied')}
  catch{
    const range=document.createRange();range.selectNodeContents($(p));
    const sel=getSelection();sel.removeAllRanges();sel.addRange(range);set(b,'Text selected. Copy to keep it.')
  }
};
audio.onended=()=>{
  if($('through').checked&&idx+1<tracks.length){load(idx+1,true);return}
  time=0;started=false;readout();indicate()
};
audio.onplaying=()=>{announce();indicate()};
audio.onpause=indicate;
snippet.onended=()=>{if(preview<0)return;stopSample();if(returnToSong)start()};
window.addEventListener('pagehide',pause);
window.addEventListener('hashchange',openHash);
document.addEventListener('ao-tape-play',pause);
document.addEventListener('click',e=>{if(e.target.closest('a[href]:not([download])'))pause()});
window.addEventListener('resize',()=>{needle=-1;draw()});
if('ResizeObserver' in window)new ResizeObserver(()=>{needle=-1;draw()}).observe($('scrubber'));
document.addEventListener('visibilitychange',()=>{if(!document.hidden){needle=-1;draw()}});
sky();openHash();
// Four of the nine are on the music page. Those keep their place between the two.
const shared=['01','03','05','08'];
window.aoCarryOn?.({
  audio,song:()=>shared.indexOf(w.id),time:()=>audio.paused||held?time:audio.currentTime,
  seek(t,i){load(tracks.findIndex(w=>w.id===shared[i]));pos(t)},play:start
});
})();
