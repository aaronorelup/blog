'use strict';
const titles = [
  'Little Teeth', 'Hole Punch Disco', 'Seven Pixels', 'The Street Under the Door',
  'Carbon Copy', 'By a Human Hair', 'Leave the Light On', 'After Hours',
  'The Entire Building', 'All the Sevens'
];
const tempi = [108,124,144,108,128,160,96,120,140,112];
const lines = [
  [31.111,"ja","四拍目はお預かりします。","We’ll hold on to beat four for you.",3.333],
  [65.694,"fr","J’ai signé dans la marge.","I signed in the margin.",2.361],
  [100.833,"de","Der Stempel tanzt.","The stamp is dancing.",1.528],
  [150.605,"it","La luce l’ho messa io.","I put the light there.",2.903],
  [186.048,"nl","Kijk hoe ik draai.","Watch me spin.",2.056],
  [221.008,"es","Otra vez con el bajo.","The bass again.",2.298],
  [270.938,"ko","새치기 금지.","No cutting in line.",1.458],
  [305.312,"de","Der Bass muss draußen bleiben.","The bass has to wait outside.",2.292],
  [340.312,"ja","裏口があるよ。","There’s a back door, you know.",1.875],
  [390.556,"pt","Eu também sei sambar.","I can samba too.",2.917],
  [425.694,"pt","Papel não tem joelho.","Paper has no knees.",2.778],
  [460.833,"fr","Ça plie quand même.","It bends anyway.",2.222],
  [510.586,"es","Tu risa me queda bien.","Your laugh looks good on me.",2.461],
  [545.625,"it","Ti faccio una copia.","I’ll make you a copy.",2.695],
  [580.781,"ko","원본은 내 거야.","The original is mine.",2.344],
  [630.938,"de","Ich zähle rückwärts.","I’m counting backwards.",1.688],
  [665.625,"nl","Nog één, nog één, nog één.","One more, one more, one more.",2.156],
  [700.688,"pt","Cheguei antes de mim.","I got here before I did.",1.875],
  [750.781,"fr","Tu ris moins fort.","You’re laughing more quietly.",2.656],
  [785.625,"ko","돌려줄게.","I’ll give it back.",2.812],
  [820.781,"it","Ridi ancora, per me.","Laugh again, for me.",3.75],
  [870.375,"nl","Het loket is dicht.","The counter is closed.",2],
  [905.75,"es","Queda una persona.","There’s one person left.",2.375],
  [940.5,"ja","私も一枚。","One ticket for me too.",2.5],
  [990.857,"de","Meine Nummer brennt.","My number is on fire.",1.821],
  [1025.679,"es","No apagues la luz.","Don’t turn off the light.",2.143],
  [1060.607,"fr","J’ai gardé le quatre.","I kept the four.",1.714],
  [1110.67,"pt","Guardei pra você.","I saved it for you.",2.411],
  [1145.893,"ko","내 차례야?","Is it my turn?",2.411],
  [1180.714,"ja","一緒に帰ってもいい？","Can I walk home with you?",4.42]
];
const $ = id => document.getElementById(id);
const a = $('audio'), seek = $('seek'), toggle = $('toggle');
const storageKey = 'ao:tape:v1', track = a.getAttribute('src');
const total = 1200;
const pad = x => String(x).padStart(2,'0');
const clock = s => pad(Math.floor(s/60)) + ':' + pad(Math.floor(s%60));
const limit = (n, max) => Math.min(Math.max(n, 0), max);
let chapter = -1, selected = null, want = null, live = false, leaving = false, oldVolume = 1;
let shown = false, ticked = -1;
const position = () => want ?? Math.min(total,a.currentTime);
function tag(parent, node, copy) {
  const el = document.createElement(node);
  if (copy != null) el.textContent = copy;
  parent.append(el);
  return el;
}
const strips = titles.map((title,i) => {
  const b = tag(tag($('tracks'),'li'),'button');
  tag(b,'b',pad(i+1));
  tag(b,'span',title);
  tag(b,'time',clock(i*120));
  b.setAttribute('aria-label','Play '+title+' at '+clock(i*120));
  b.onclick = () => jump(i*120,true);
  return b;
});
const bars = Array.from({length:10}, () => tag($('meter'),'i'));
function print() {
  $('ticket').classList.remove('print');
  void $('ticket').offsetHeight;
  $('ticket').classList.add('print');
}
function captions(t) {
  if (!shown) return;
  let l = lines.find(([s,lang,words,en,d])=>t>=s && t<s+Math.max(5,d+1));
  if (l === selected) return;
  selected = l;
  $('original').lang = l ? l[1] : 'en';
  $('original').textContent = l ? l[2] : 'Sung lines';
  $('translation').textContent = l ? l[3] : 'Waiting for the machine…';
  if (l) print();
}
$('sub').onclick = () => {
  shown = !shown;
  $('sub').setAttribute('aria-pressed',String(shown));
  $('sub').querySelector('span').textContent = shown ? 'On' : 'Off';
  $('words').hidden = $('ledger').hidden = !shown;
  $('ledger').open = false;
  if (shown && !$('rows').childElementCount) {
    for (const [s,lang,original,en] of lines) {
      const b = tag($('rows'),'button');
      tag(b,'time',clock(s));
      tag(b,'span',original).lang = lang;
      tag(b,'b',en);
      b.onclick = () => jump(s-.62, true);
    }
  }
  selected = null;
  captions(position());
  if (shown) print();
};
function update() {
  const t = position();
  seek.value = t;
  seek.setAttribute('aria-valuetext', clock(t) + ' of 20:00');
  seek.style.setProperty('--fill', t/12+'%');
  $('elapsed').textContent = clock(t);
  const i = Math.min(9,Math.floor(t/120));
  if (i !== chapter) {
    strips[chapter]?.removeAttribute('aria-current');
    strips[i].setAttribute('aria-current','true');
    $('num').textContent = pad(i+1);
    $('title').textContent = titles[i];
    chapter = i;
    $('next').disabled = i===9;
    if (live) print();
  }
  captions(t);
}
function lights() {
  // A silent pattern clocked in sixteenths to the current movement.
  const t = position();
  const sub = Math.floor((t%120) * tempi[chapter] / 15);
  if (sub===ticked) return;
  ticked = sub;
  bars.forEach((el,i) => {
    const beat = 1-(sub%4)/4;
    const steps = 1+Math.floor((Math.sin(i*.73-sub*.69)+1.2+beat)*1.76);
    el.style.height = (live && !reduce.matches ? steps*5 : 4)+'px';
  });
}
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
function mode(){
  const run = !a.paused && !a.ended;
  toggle.querySelector('span').textContent = run ? 'Pause' : a.ended ? 'Replay' : position() ? 'Resume' : 'Play set';
  $('symbol').setAttribute('d',run?'M4 3H10V21H4ZM14 3H20V21H14Z':'M4 2L22 12 4 22Z');
  document.body.classList.toggle('live',run);
  $('status').textContent = a.ended ? 'Next, please' : run ? 'Now serving' : position() ? 'On hold' : 'Now serving';
  ticked=-1;
  lights();
}
function save(){
  if (leaving || !live) return;
  const s = {track, t:a.ended ? 0 : limit(position(),1199.98), v:a.muted?0:a.volume, play:!a.ended&&!a.paused, view:'slim'};
  try{sessionStorage.setItem(storageKey,JSON.stringify(s))}catch{}
}
function play(){
  live = true;
  $('problem').textContent='';
  a.play().catch(e => {
    if(e.name==='AbortError') return;
    if (e.name!=='NotAllowedError') $('problem').textContent='Playback failed. Try the MP3 link above.';
    mode();
    save();
  });
}
function jump(t,run){
  const at=limit(t,total-.05);
  want = at;
  if (a.readyState) {
    a.currentTime = at;
    want=null;
  } else {
    a.preload = 'auto';
  }
  update();
  mode();
  if (run) play();
}
function volume(){
  const v=a.muted?0:a.volume;
  $('gain').value = v;
  $('gain').style.setProperty('--fill',100*v+'%');
  $('volume').setAttribute('aria-label',v?'Mute':'Unmute');
  $('wave').setAttribute('d', v ? 'M15 8Q19 12 15 16M18 5Q25 12 18 19' : 'M15 9L21 15M15 15L21 9');
  if(v) oldVolume=v;
  save();
}
$('volume').onclick=()=>{
  if (a.muted||!a.volume){a.volume=oldVolume;a.muted=false}
  else a.muted=true;
  volume();
};
$('gain').oninput=()=>{a.volume=+$('gain').value;a.muted=!a.volume;volume()};
a.onvolumechange=volume;
seek.oninput=()=>jump(+seek.value,false);
$('prev').onclick=()=>jump(120*Math.max(0,chapter-1),true);
$('next').onclick=()=>jump(120*Math.min(9,chapter+1),true);
toggle.onclick=()=>{
  if(!a.paused && !a.ended) return a.pause();
  if(a.ended) jump(0,true);
  else play();
};
window.addEventListener('keydown',e=>{
  if (e.code==='Space' && e.target===document.body && !e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    toggle.click();
  }
});
a.addEventListener('loadedmetadata',()=>{
  if (want!==null) { a.currentTime=want; want=null }
  update();
});
a.addEventListener('timeupdate',()=>{update();save()});
a.addEventListener('error',()=>{$('problem').textContent='Couldn’t load the set. Try the MP3 link above.'});
for (const ev of ['play','playing','pause','ended','seeked']) {
  a.addEventListener(ev,()=>{update();mode();save()});
}
function restore(){
  leaving=false;
  let s;
  try{s=JSON.parse(sessionStorage.getItem(storageKey))}catch{}
  if(s?.track===track && Number.isFinite(s.t) && Number.isFinite(s.v)){
    live=true;
    a.volume=limit(s.v,1);
    a.muted=!s.v;
    jump(s.t,s.play===true);
  } else {
    live=false;
  }
  volume();update();mode();
}
window.addEventListener('pagehide',()=>{save();leaving=true;a.pause()});
window.addEventListener('pageshow',e=>{if(e.persisted)restore()});
setInterval(()=>{if(!a.paused && !document.hidden)lights()},65);
restore();
