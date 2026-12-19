window.installKit=()=>{
 const terms=window.glossary,labels=['All',...new Set(terms.map(t=>t[1])),'Saved'],prefix='signals-v1-';
 const load=(key,base)=>{try{return JSON.parse(localStorage.getItem(prefix+key))??base}catch{return base}};
 let saved=new Set(load('saved',[]).filter(i=>terms[i])),category='All',current=0,storage=true;
 const keep=(k,data)=>{try{localStorage.setItem(prefix+k,JSON.stringify(data))}catch{storage=false}};
 let director;
 add('kit','Style builder',9,'Direct <i>the difference.</i>','What survives a change of genre? The joke often starts with a perfectly ordinary format, one rule treated with absolute seriousness, and a surprising place to spend the animation budget. Here are ten recurring choices and thirteen ways to specialize them.',
 `<div class="flow kitjump"><a class="tiny" href="#director">Build a prompt ↓</a><a class="tiny" href="#checks">Four playable studies ↓</a><a class="tiny" href="#moveslab">24 comparisons ↓</a><a class="tiny" href="#prompt">Your prompt ↓</a></div>
 ${window.studioSaying()}<div id="director"></div><div id="checks" hidden></div>
 <div id="moveslab"><div class="mono lime">The fundamentals / 24 pairs</div><h3>See what <i>changes.</i></h3><p class="kitdesc">These are tools for individual shots. The style builder above chooses the world. Pin a technique to add its instructions to your prompt.</p></div>
 <div class="flex flow"><div id="cats" class="chips"></div><a class="tiny" id="savedcount" href="#prompt"></a></div>
 <div class="termwork"><div><input class="field" id="filterterm" type="search" placeholder="Find a term or feeling" aria-label="Filter the glossary"><div id="terms"></div></div><div id="focuscard"></div></div>
 <details><summary>When the word is too broad</summary><div class="tri"><div><h4>“Surreal”</h4><p>Keep one institution recognizable. Name the impossible rule it treats as routine. A newscaster announcing a tax on memories gives the team a stronger starting point than a surreal city.</p></div><div><h4>“Uncanny”</h4><p>Specify the mismatch. A plastic mascot that breathes like an exhausted runner gives you two concrete variables to try. The uncanny valley is a proposed response to near-human likeness, so it’s a poor blanket term for every strange shape.</p></div><div><h4>“Retro”</h4><p>Name the format and the decade. A dated song-show recording with a title plate, a tungsten bulb grid and a permanent lyric caption calls for different decisions than an old polygonal game with a fixed overhead view.</p></div></div></details>`);
 function plan(){
 $('#savedcount').textContent=saved.size+' pinned · Your prompt ↑';
 director?.apply()
 }
  function listing(){
 const q=$('#filterterm').value.toLowerCase();$('#cats').innerHTML=labels.map(t=>`<button class="chip ${category===t?'on':''}" aria-pressed="${category===t}">${t}</button>`).join('');
 $$('#cats .chip').forEach((el,i)=>el.onclick=()=>{category=labels[i];$('#filterterm').value='';match()});
 let rows=terms.map((t,i)=>[i,t]).filter(([i,t])=>(category==='All'||category===t[1]||category==='Saved'&&saved.has(i))&&[...t,...(window.pairNames[t[8]]||[])].join(' ').toLowerCase().includes(q));
 $('#terms').innerHTML=rows.map(([i,t])=>`<a href="#term-${t[8]}" class="${current===i?'active':''}"><span>${esc(t[0])}</span><span aria-label="${saved.has(i)?'Saved':'Unsaved'}">${saved.has(i)?'★':'↗'}</span></a>`).join('')||'<p class="cit">Nothing here yet. Choose All to see every term.</p>';
 return rows;
 }
 function match(){const r=listing();if(r.length)card(r[0][0]);else $('#focuscard').innerHTML='<p class="muted">Clear your filter or choose another category.</p>'}
 function card(i,go=false){
 if(!terms[i])return;current=i;const [name,cat,k,n,meaning,yes,no,tip,id]=terms[i];
 $('#focuscard').innerHTML=`<div class="flex"><span class="mono lime">${pad(i+1)} / 24 &nbsp; • &nbsp; ${cat}</span><button id="pin" class="tiny ${saved.has(i)?'on':''}" aria-pressed="${saved.has(i)}">${saved.has(i)?'★ Saved':'☆ Save'}</button></div><h3>${name}</h3><p>${meaning}</p>
 <div id="comparehost"></div>
 <div class="termexample"><div>${cut(k,n,name,Math.max(0,movies[k][4][n]-3),10)}<div class="cit">${movies[k][1]}</div></div><div><span class="label">Try this direction</span><p>${tip}</p><div class="flow" style="margin-top:14px"><a class="tiny" href="#term-${terms[(i+1)%terms.length][8]}">Next term →</a><a href="#prompt" class="small">Prompt ↑</a></div></div></div>`;
 window.initCompare($('#comparehost'),id,name,yes,no);
 $('#pin').onclick=()=>{if(saved.has(i))saved.delete(i);else saved.add(i);keep('saved',[...saved]);plan();card(i);toast(saved.has(i)?'Pinned to your prompt':'Removed from your prompt')};
 listing();const target=$('#terms a.active'),list=$('#terms');if(target)list.scrollTop=target.offsetTop-list.clientHeight*.42;
 if(go)$(innerWidth>850?'.termwork':'#focuscard').scrollIntoView()
 }
 $('#filterterm').oninput=match;card(0);plan();
 const deep=window.goDeep;window.goDeep=key=>{if(key.startsWith('term-')){let i=terms.findIndex(t=>t[8]===key.slice(5));if(i!==-1){if(!['All',terms[i][1]].includes(category))category='All';$('#filterterm').value='';card(i,true)}}else deep?.(key)};
 terms.forEach(t=>items.push(['term-'+t[8],t[0],[...t,...(window.pairNames[t[8]]||[])].join(' ')]));
 director=window.initDirector(()=>[...saved].map(i=>terms[i]));plan();window.initTrials?.(director);
};
