window.installFilms=()=>{
const lessons=[],notes={};
const play=(k,t,d,cap)=>`<button class="tiny" ${clickplay(k,t,d)}>▶ ${clock(t)} · ${cap}</button>`;
const D={entry:(...row)=>lessons.push(row),play,
 link:(id,label)=>`<a href="#${id}">${label} ↗</a>`,
 wiki:(slug,label)=>ext('https://wikiwiki.jp/papa-kakeru/'+encodeURIComponent(slug),label),ref:cite,source:ext,
 artist:ext('https://note.com/45me_yab/n/nbda73c01d6bd','June 2023 talk · attendee account'),
 image:(k,n,t,d,cap)=>`<figure>${cut(k,n,cap,t,d)}<figcaption>${cap}</figcaption></figure>`,
 dialog:(k,t,d,who,words,note='')=>{
 let text=`<div><b>${who}</b><p>${words}</p>${note?`<small>${note}</small>`:''}</div>`;
 notes[k+'-'+t]=text;return `<div class="speech"><button class="tiny" ${clickplay(k,t,d)}>▶ ${clock(t)}</button>${text}</div>`
 }};
window.firstPrograms(D);window.otherPrograms(D);
window.filmNote=(k,t)=>notes[k+'-'+t]?`<aside class="cuegloss">${notes[k+'-'+t]}</aside>`:'';
add('cinema','Films',12,'Now <i>showing.</i>','Eleven ways into the channel. Each still opens a short scene. Read from left to right to follow the plot, then look below the pictures for the jokes you might miss in Japanese. Endings included.',
`<div class="reel" id="reel"><div class="filmnav"><div class="label">Choose a film</div>${lessons.map(([k,t],i)=>`<a href="#film-${k}"><span class="num">${pad(i+1)}</span><span>${t}</span></a>`).join('')}</div><div id="screen"></div></div>`);

function pick(key,scroll=false,part=''){
 let i=lessons.findIndex(x=>x[0]===key);if(i<0)return;
 let [k,name,deck,synopsis,shots,body,toc,sources,look]=lessons[i],m=movies[k],next=lessons[(i+1)%lessons.length];
 $$('.filmnav a').forEach((el,n)=>{el.classList.toggle('sel',n===i);el.setAttribute('aria-current',n===i?'true':'false')});
 $('#screen').innerHTML=`<article class="program" data-key="${k}"><div class="mono lime">${pad(i+1)} / ${lessons.length} &nbsp; · &nbsp; ${m[3]} &nbsp; / &nbsp; <span lang="ja">${m[2]}</span></div><h3>${name}</h3>
 <div class="programintro"><i>${deck}</i><p>${synopsis}</p></div><div class="flow shortcuts"><button class="tiny" ${clickplay(k,0,0)}>▶ Full film</button>${toc.map(([id,title])=>`<a class="tiny" href="#film-${k}-${id}">${title} ↓</a>`).join('')}<a href="${look}">Art direction ↗</a></div>
 <div class="shotwall" style="--cols:${shots.length%3===0?3:shots.length===5?5:4}">${shots.map(([n,t,d,cap])=>D.image(k,n,t,d,cap)).join('')}</div>
 <div class="programtext">${body}</div>
 <div class="sourcesline"><div class="label">Watch &amp; read</div><div class="flow">${ext(yt(k),'Original and description')} ${sources.join(' ')}</div></div>
 <div class="flex flow"><a class="tiny" href="#cinema">↑ All films</a><a class="tiny" href="${look}">Visual vocabulary ↗</a><a class="btn hot" href="#film-${next[0]}">${pad((i+1)%lessons.length+1)} · ${next[1]} →</a></div></article>`;
 if(scroll)($$('[data-spread]',$('#screen')).find(n=>n.dataset.spread===part)||$('#screen')).scrollIntoView()
}
lessons.forEach(([k,t,q,a,shots,html,toc])=>{
 items.push(['film-'+k,t+' · '+q,[movies[k][2],a,html.replace(/<[^>]+>/g,' ')].join(' ')]);
 toc.forEach(([p,s])=>items.push(['film-'+k+'-'+p,t+' · '+s,s+' '+p]))
});pick('dream');
window.goDeep=key=>{let hit=key.match(/^film-([a-z]+)(?:-(.+))?$/);if(hit)pick(hit[1],true,hit[2])};


add('themes','Worldview',4,'Who’s <i>speaking?</i>','A character, a credited collaborator and the person making the video can all say different things. Switch between what’s on screen, an interpretation, and the strongest claim the evidence supports.',
`<div class="flow threads"><a class="tiny" href="#connections">Follow the characters ↓</a><a class="tiny" href="#community">Meet the fans ↓</a></div><div id="voices" class="chips"></div><div id="argument"></div>`);
 const voices=[
 ['Power','points',1,'Rights on a loyalty card','A ruler declares equality while keeping total authority. The aide promises control over the historical record. The audience eventually gets a card and an error.','The satire catches the ease with which a universal promise becomes a metric that someone else owns. Follow the points and you find a contractor.','The film mocks coercion and bureaucratic incentives. Its characters offer little evidence for the artist’s preferred political party.'],
 ['Indoctrination','school',0,'A chorus sounds like consent','A cartoon lesson includes revolutionary imagery and a bouncing singalong about mutual monitoring.','The cartoon makes it genuinely easy to sing along. That moment of pleasure is part of the criticism. The format recruits the viewer before the politics fully registers.','The leftist and Soviet references are explicit here. Extending this sketch into an all-purpose political affiliation would need independent evidence.'],
 ['Work','hr',2,'How do you recognize a bad job?','An employer walks applicants through its benefits while the viewer knows what the company makes. A selection game appears at the end.','A polished recruiting format turns risk into just another administrative step. The viewer’s willingness to wait is what makes the ending work.','The description explicitly raises the problem of evaluating employers. That makes this reading stronger than a guess based on atmosphere alone.'],
 ['Private life','sunday',1,'A Sunday can be a score screen','A song about putting things off runs beside a game that measures progress. Its narrator moves between pleasure, panic and self-accusation.','A day off becomes another thing you can fail. Hearing a repeated goodbye beside repeated play makes even relief sound like a reset.','A song’s first-person speaker can carry an experience without documenting the musician’s own routine or mental state.'],
 ['Direct statement','culture',0,'Who judges the solution?','Tatsuya Kitani’s 2025 CULTURE has two separately signed comments. Kitani speaks explicitly about democracy, populism and xenophobia. Barbapapa directed the video.','The director describes tangled problems and an imaginary device that might solve everything. Even then, people would have to judge the result. The imagined cure leaves the responsibility in our hands.','A cautious conclusion is that the director questions clean, final solutions. The more specific political argument is Kitani’s. Read both names before attributing either statement.']];
 $('#voices').innerHTML=voices.map(([t])=>'<button class="chip">'+t+'</button>').join('');
 function argue(i){let [t,k,n,h,a,b,c]=voices[i];$('#argument').innerHTML=`<div class="split panel"><div>${k==='culture'?'<button class="poster" '+clickplay('nWoDxPNHSlE',0,20)+'><img src="https://i.ytimg.com/vi/nWoDxPNHSlE/hqdefault.jpg" alt="CULTURE by Tatsuya Kitani"><span class="play">▶</span></button>':cut(k,n,h)}<div class="cit">${k==='culture'?ext(refs.culture[1],'Both statements in Japanese'):ext(yt(k),'Film and description')}</div><h3>${h}</h3></div><div><div class="label">${k==='culture'?'Credits':'On screen'}</div><p>${a}</p><br><div class="label">Reading</div><p>${b}</p><br><div class="label lime">Where the evidence stops</div><p>${c}</p></div></div>`;$$('#voices button').forEach((el,j)=>{el.classList.toggle('on',j===i);el.setAttribute('aria-pressed',i===j)})}
 $$('#voices button').forEach((b,i)=>b.onclick=()=>argue(i));argue(0);
};
