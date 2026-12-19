'use strict';
const $=(q,root=document)=>root.querySelector(q), $$=(q,root=document)=>[...root.querySelectorAll(q)];
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0'),clock=x=>(x>=3600?Math.floor(x/3600)+':':'')+pad(Math.floor(x/60)%60)+':'+pad(Math.floor(x%60));
const movies={
don:['viZv-Ua9hIQ','Jidai no Sakana','どん隆義　時代の肴　金曜歌謡劇場　2005年　録画',2022,[4,14,26,32,50,58,70,80,90,108,140,148]],
shape:['aVieyFY5hVw','Hetchiresu · Kasane Teto','ヘチレスじゃ物足りなくない？て言え',2025,[]],
zoo:['_oQ4wb0NbcQ','The Scene’s Zoo','界隈の動物園',2024,[]],
sold:['Stqqxvl5e-A','Hozake','ほざけ',2025,[]],
faith:['EvBmFnuG0-Y','Twisted Blind Faith','ひねくれ盲信',2021,[]],
guest:['YfLhxVFOV2s','A dubious celebrity visits his old school','あかん有名人が母校訪問に来たとき',2022,[]],
school:['PgKgEVUVLok','A slightly left-leaning educational show','やや左側にかたよった教育番組',2021,[10,38,104,118,132,4,52,72,80,110,156]],
points:['GjVCYhpkJiA','The highest human rights moralist','あるいは最高位人権道徳者を目指しなさい',2022,[133,202,237,264,40,150,330]],
ball:['m8ErgDgVpZw','Jai Ball','ジャイボール',2022,[45,57,64,128,8,32,72,108,168,192,206,216]],
ride:['jSVK5mhTV1s','Motor Synthecycle Racing Battle','シンセサイクルバトル',2023,[19,49,63,94,219,108]],
giant:['8C3LrMzZOAA','Creators Will Win','クリエイターズは勝負に出る',2023,[0,56,83,123,26,176]],
pal:['7qTl8QryoHY','Palfrom','パルフロム',2022,[30,55,125,220,280,332,456]],
last:['4CdZlSBywFA','Death-Crazed Hard Mode','デスキチガイハードモード',2026,[15,45,116,183,237,218]],
teto:['JkGyMUwzxQE','Motion in the Mind’s Eye','ただ浮かぶ脳裏のモーション',2026,[29,46,91,139]],
park:['-il5AZGBRJo','Super Exciting Park','めっちゃエキサイティングな公園',2020,[25,55,120,179]],
sunday:['-hwBfmYZRO8','Irresponsible','無責任感',2020,[28,101,143,178]],
dream:['qQt-dj109Ss','Do you use a controller in dreams?','夢の中でゲームするときコントローラー使ってなくない？',2025,[18,60,138,210,8,32,48,110,162,218,248,258,272]],
hr:['gRxAfgOu7lI','Death game recruitment briefing','デスゲーム機材メーカーのリモート会社説明会',2021,[40,154,496,651,260,460]],
ai:['BM6w0vcQedE','Leave it to AI','AIにおまかせ',2022,[10,53,135,190]],
bird:['JQVKkjA0law','Pigeon Song','田舎でよく聞く鳥の鳴き声をEDMにしました',2018,[12,78,150,60,236,264]],
stream:['4mxIg8tHfqg','The creator opens the project files','知らない誰かが私を名乗っています',2025,[838,2328,3026]]
};
const refs={channel:['@ajotto','https://www.youtube.com/@ajotto/videos'],live:['2025 livestream','https://www.youtube.com/watch?v=4mxIg8tHfqg&t=837s'],report:['Yutura’s account','https://yutura.net/news/archives/145969'],plug:['plug+ interview','https://plugplus.rittor-music.co.jp/learning/interview/r-906barbapapa/'],note:['Stability AI Japan Q&A','https://note.com/stabilityai/n/n19cb6a69f02f'],cg:['CGWORLD profile','https://academy.cgworld.jp/set/1919'],nodes:['Geometry Nodes class','https://academy.cgworld.jp/set/1919'],culture:['Signed statements','https://tatsuyakitani.com/news/2288/'],album:['Kakeru’s album','https://linkco.re/vxZX0gVz?lang=en'],game:['Teto MV description','https://www.youtube.com/watch?v=aVieyFY5hVw']};
const ext=(url,title)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(title)+' ↗</a>',cite=(...ks)=>'<span class="cit">'+ks.map(k=>ext(refs[k][1],refs[k][0])).join('')+'</span>';
const yt=(k,t=0)=>'https://www.youtube.com/watch?v='+(movies[k]?.[0]||k)+'&t='+t+'s';
const still=(k,n)=>window.plates?.[k+n]||'stills/'+k+n+'.webp';
const poster=k=>'https://i.ytimg.com/vi/'+movies[k][0]+'/maxresdefault.jpg';
const durations=new Map(catalog.map(([id,,length])=>[id,length]));
const clipLength=(k,t,d)=>Math.min(d,Math.max(1,(durations.get(movies[k]?.[0]||k)||Infinity)-t));
const clickplay=(k,t,d=15)=>'data-film="'+k+'" data-t="'+t+'" data-d="'+clipLength(k,t,d)+'"';
const cut=(k,n,alt,t=movies[k][4][n],d=15)=>`<button class="cut" ${clickplay(k,t,d)} aria-label="Play ${esc(movies[k][1])} at ${clock(t)}. ${esc(alt)}"><img loading="lazy" width="320" height="180" style="height:auto" src="${still(k,n)}" alt="${esc(alt)}"><span>▶ &nbsp; ${clock(t)} + ${clipLength(k,t,d)}s</span></button>`;
function watch(k,t,d){
 const vid=movies[k]?.[0]||k,title=movies[k]?.[1]||catalog.find(v=>v[0]===k)?.[1]||'On YouTube';
 const url='https://www.youtube-nocookie.com/embed/'+vid+'?start='+t+(d?'&end='+(t+d):'')+'&autoplay=1&playsinline=1&rel=0';
 show(d?'Screening  •  '+clock(t)+' – '+clock(t+d):'Full film',`<h3>${esc(title)}</h3><span class="muted small" lang="ja">${esc(movies[k]?.[2]||'')}</span>
 ${k==='stream'?window.streamNote?.(t)||'':window.filmNote?.(k,t)||''}
 ${location.protocol==='file:'?'<p>Open the original at the cue below, or visit <a href="https://aaronorelup.com/labs/strange-signals/" target="_blank" rel="noopener">the online guide</a> for embedded clips.</p>':`<iframe title="${esc(title)}" src="${url}" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; camera 'none'; microphone 'none'" allowfullscreen></iframe>`}
 <div class="flex flow"><div>${ext(yt(k,t),'YouTube at '+clock(t))}</div>${d&&location.protocol!=='file:'?`<button class="tiny" ${clickplay(k,t,d)}>↻ Replay ${d}s</button><button class="tiny" ${clickplay(k,0,0)}>Full video</button>`:''}</div><p class="cit">Playback is served by YouTube. If the player can’t load, the timestamp link opens the same scene. Some videos contain rapid cuts and flashing patterns.</p>`,'movie')
}
const chapters=[],items=[];
function add(id,title,time,name,intro,content){
 const n=({archive:'A',sources:'B'})[id]||pad(chapters.length+1);chapters.push([id,title,time]);items.push([id,title,name.replace(/<.*?>/g,'')+' '+intro]);
 $('#chapters').insertAdjacentHTML('beforeend',`<section class="chapter" id="${id}"><div class="wrap"><div class="heading"><div><div class="mono">${n} &nbsp; / &nbsp; ${title} &nbsp; · &nbsp; ${time} MIN</div><h2>${name}</h2></div><p>${intro}</p></div>${content}</div></section>`)
}
let announce;
function toast(s){$('#toast').textContent=s;$('#toast').className='show';clearTimeout(announce);announce=setTimeout(()=>$('#toast').className='',2250)}
async function copyText(s){try{await navigator.clipboard.writeText(s);toast('Copied to clipboard')}catch{show('Copy text','<textarea class="field" rows="10">'+esc(s)+'</textarea>');$('#dialogbody textarea').select()}}
const pop=$('#pop');
function show(label,html,cl=''){pop.className=cl;$('#poplabel').textContent=label;$('#dialogbody').innerHTML=html;if(!pop.open)pop.showModal();pop.scrollTop=0;$('#dialogbody input')?.focus()}
function closeBox(){pop.close();$('#dialogbody').replaceChildren()}
pop.addEventListener('close',()=>{if(!pop.open)$('#dialogbody').replaceChildren()});$('#shut').onclick=closeBox;
pop.onclick=e=>{if(e.target===pop){const b=pop.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeBox()}};
const views=['don','school','ball','giant','ride','teto'],tips=['A singer steals the show','A lesson about obedience','Possession has a sound','A city becomes a turntable','A road becomes a score','A dancer inside the beat'],cues=[46,9,44,76,53,44];
function cover(num=0){
 const k=views[num],m=movies[k];$('#heroArt').innerHTML=`<button class="cover" ${clickplay(k,cues[num],17)} aria-label="Play 17 seconds from ${m[1]}"><img src="${poster(k)}" data-fallback="${still(k,0)}" fetchpriority="high" alt="${m[1]} • official cover"><span class="grille"></span><span class="corner mono">CH ${pad(num+1)} &nbsp; / &nbsp; ${m[3]}</span><span class="play">▶</span></button><div class="flex coverbar"><b>${m[1]}</b><span>${tips[num]}</span></div><div class="strip">${views.map((x,i)=>`<button aria-label="Tune to ${movies[x][1]}" aria-pressed="${i===num}" data-cover="${i}"><img src="${still(x,[2,0,2,2,2,2][i])}" alt=""></button>`).join('')}</div>`;
}
document.addEventListener('error',e=>{const el=e.target;if(el.dataset?.fallback){const f=el.dataset.fallback;delete el.dataset.fallback;el.src=f}},true);
document.addEventListener('click',e=>{
 const b=e.target.closest('a,button');if(!b)return;const a=b.dataset;
 if(a.film)watch(a.film,+a.t,+a.d);
 if(a.cover!==undefined){cover(+a.cover);if(e.detail===0)$('[data-cover="'+a.cover+'"]').focus()}
 if(b.hash&&pop.open&&b.closest('dialog'))closeBox();if(b.hash&&b.hash===location.hash&&b.getAttribute('href')?.startsWith('#'))requestAnimationFrame(land);
});
cover();
add('desk','The maker',5,'One person,<br><i>many voices.</i>','Barbapapa is the name on a Japanese music and animation channel. The handle is @ajotto. The most useful studio tour starts with an impostor story.',
`<div class="tri">
<article>${cut('stream',0,'Stream avatar against a virtual setting',833,19)}<h3>One core creator</h3><p>In November 2025, someone was reportedly passing themselves off as one half of a music-and-video duo. On a livestream, Barbapapa said the project had always been solo. You can see both kinds of project file in the same broadcast.</p>${cite('live','report')}</article>
<article>${cut('stream',1,'Clips laid out on the Ableton Live timeline',2326,18)}<h3>Ableton Live</h3><p>Listen for the name of the music software at 38:48. In a conversation with producer r-906, Barbapapa describes moving from FL Studio to Live for automation. You can draw a change in a parameter over time, like opening a filter as an object grows.</p>${cite('plug')}</article>
<article>${cut('stream',2,'Blender viewport with a scene in gray',3024,20)}<h3>Blender + AviUtl</h3><p>At 50:26 the creator identifies the Blender file. This is where choreography and cameras take shape. In a 2023 interview, Barbapapa named AviUtl for editing and estimated two to four weeks per piece, depending on the project. That’s a snapshot of one workflow.</p>${cite('note','cg')}</article>
</div>
<div class="track"><div><div class="mono">01 &nbsp; / &nbsp; Idea</div><h4>A picture in the head</h4><p>The spark might be a sound, a visual gag, a dream or a tool worth trying. The VTuber boom around 2018 helped draw a music hobbyist into CG.</p></div><div><div class="mono">02 &nbsp; / &nbsp; Track</div><h4>Write a clock</h4><p>The imagined situation can come first. In production the track usually comes before the animation. A common sequence is backing track, melody, lyrics.</p></div><div><div class="mono">03 &nbsp; / &nbsp; Performance</div><h4>Fit bodies to it</h4><p>Animate the moves and camera against the music. The creator describes planning separate shots when timing gets tricky. A full storyboard isn’t a prerequisite.</p></div><div><div class="mono">04 &nbsp; / &nbsp; Edit</div><h4>Leave a gap</h4><p>Cut away information that would slow the joke down. For the synth motorcycle race, the creator imagined enough story for about half an hour. The video lasts 3:43.</p></div></div>${cite('plug','note','cg')}
<details><summary>Who else is on the credits? &nbsp; +</summary><div class="tri"><div><h4>Kakeru</h4><p>The release linked by the channel lists 15 tracks under Kakeru, including “pigeon song.” It’s a music release credit. Counting the two names as two workers would be misleading.</p>${cite('album')}</div><div><h4>Kasane Teto</h4><p>A credited virtual singing voice can sound like a new cast member. The 2026 “Motion” release names Teto on vocals. The writing, arrangement and video credits point back to Barbapapa.</p>${ext('https://w.atwiki.jp/hmiku/pages/80492.html','Track credits')}</div><div><h4>Tatsuya Kitani</h4><p>On the separate 2025 release “CULTURE,” Kitani is the recording artist and Barbapapa directs the video. The two publish individual statements. A solo channel and a collaboration can both be real.</p>${cite('culture')}</div></div></details>`);
window.installFilms?.();window.installStudio?.();window.installMotionStudy?.();window.installDon?.();window.installWords?.();window.installKit?.();
add('archive','Archive',4,'Tune in <i>again.</i>','109 selections from the Videos tab, just over six hours in all. We collected timed preview images for 106, and caption text for 34. Eleven have extended English readings in the film room. The index also lists work we haven’t been able to examine in full.',
`<div class="pair"><label><span class="label">Find a film · Japanese or English</span><input type="search" id="q" class="field" placeholder="Try Teto, game, 教育 or EDM"></label><label><span class="label">Sort by</span><select class="field" id="sort"><option>Newest first</option><option>Oldest first</option><option>Shortest first</option><option>Longest first</option></select></label></div><div id="shelf"></div><div class="cit">Search both sets of YouTube titles. The Japanese title appears below the localized one when they differ. Selected English names in this guide are editorial translations. ${ext(refs.channel[1],'Browse the channel')}</div>`);
let extras=0;function shelf(){
 const s=$('#q').value.trim().toLowerCase(),sort=$('#sort').selectedIndex;
 let rows=catalog.filter(([k,title,d,jp])=>[title,jp,k,...(Object.values(movies).find(m=>m[0]===k)||[])].join(' ').toLowerCase().includes(s));
 if(sort===1)rows.reverse();if(sort>=2)rows.sort((a,b)=>(a[2]-b[2])*(sort===2?1:-1));
 $('#shelf').innerHTML='<div class="cit">'+rows.length+(rows.length===1?' match':' matches')+'</div>'+rows.slice(0,8+extras).map(([k,title,d,jp])=>`<button class="row" ${clickplay(k,0,0)}><span class="mono">▶ &nbsp; ${clock(d)}</span><strong>${esc(title)}${jp&&jp!==title?'<small lang="ja" class="jptitle">'+esc(jp)+'</small>':''}</strong></button>`).join('')+(rows.length>8+extras?'<button class="btn sub" id="more">Show more ↓</button>':'');
 if($('#more'))$('#more').onclick=()=>{extras+=16;shelf()}
}
$('#sort').onchange=$('#q').oninput=()=>{extras=0;shelf()};shelf();
window.installNotes?.();window.installFiles?.();window.installCast?.();
$('#ribbon').innerHTML='<span>Guided tour &nbsp; / &nbsp; 30 or 60 min</span><span class="wave"></span><span>Tune the six images above</span><span>Clips contain flashes &nbsp; · &nbsp; Sound on request</span>';
$('#jump').innerHTML=chapters.filter(([k])=>['desk','cinema','sound','contrast','lyrics','kit'].includes(k)).map(([k,t])=>'<a href="#'+k+'">'+({sound:'Sound',contrast:'Motion'}[k]||t)+'</a>').join('');
function mark(){let active='';for(const [k] of chapters)if($('#'+k).getBoundingClientRect().top<Math.min(innerHeight/3,245))active=k;
 $$('#jump a').forEach(a=>a.classList.toggle('current',a.hash==='#'+active));$('#progress').style.width=Math.min(100,100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'%'}
addEventListener('scroll',mark,{passive:true});mark();
$('#indexer').onclick=()=>show('Program index',chapters.map(([k,t,d],i)=>`<a class="row" href="#${k}"><span class="mono">${({archive:'A',sources:'B'})[k]||pad(i+1)}</span><strong>${t}</strong><span class="muted">${d} min ↘</span></a>`).join('')+'<p class="cit">Use / to search and Esc to close. The film player stays closed until you request a clip.</p>');
$('#searcher').onclick=()=>{show('Find a topic or term','<input type="search" class="field" id="seek" aria-label="Find a topic" placeholder="Search clips, terms, sections and songs"><div id="results"></div>');const q=$('#seek');q.oninput=()=>{$('#results').innerHTML=items.filter(it=>it.join(' ').toLowerCase().includes(q.value.toLowerCase())).map(([k,t])=>'<a class="row" href="#'+k+'"><strong>'+esc(t)+'</strong><span>↘</span></a>').join('')||'<p class="cit">No matches. The archive searches all upload titles.</p>'};q.oninput()};
document.addEventListener('keydown',e=>{if(e.key==='/'&&!pop.open&&!e.target.closest('input,select,textarea,[contenteditable]')){e.preventDefault();$('#searcher').click()}});
function land(){const key=location.hash.slice(1);if(!key)return;const el=document.getElementById(key==='brief'?'prompt':key);if(el){el.scrollIntoView();return}window.goDeep?.(key)}
window.tour?.();addEventListener('hashchange',land);if(location.hash)requestAnimationFrame(land);
