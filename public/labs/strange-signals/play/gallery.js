(()=>{
  'use strict';
  const {ideas,works,categories}=window.playCatalogue;
  const $=(q,p=document)=>p.querySelector(q),$$=(q,p=document)=>Array.from(p.querySelectorAll(q));
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm=x=>String(x??'').normalize('NFKC').toLowerCase().replace(/[‐‑‒–—-]+/g,' ').replace(/\s+/g,' ').trim();
  const by=new Map(works.map(w=>[w.slug,w])),word=new Map(ideas.map(v=>[v.id,v]));
  const tally=n=>n+' brief'+(n===1?'':'s');
  const matching=id=>works.filter(w=>w.ideas.includes(id)||w.mentions.includes(id));
  const group=cat=>works.filter(w=>w.category===cat);
  const order=['trials','records','audio',...Object.keys(categories).filter(k=>!['trials','audio','records'].includes(k))];
  const categoryRoute=cat=>cat==='audio'?'listen':'category/'+cat;
  const sub=(v,max=155)=>v.length>max?v.slice(0,max).replace(/\s+\S*$/,'')+'…':v;
  const all=order.flatMap(group);
  const main=$('main');
  const builder=v=>'../?use='+v.id+'#prompts-'+v.i;
  const counter=t=>t&&Number.isFinite(+t)?Math.floor(Math.round(+t)/60)+':'+String(Math.round(+t)%60).padStart(2,'0'):'';
  const cues={a:'Try to get a tuna into dryer 05. The fish get bigger.',b:'Catch a flying slipper on your foot. A miss gives the other team a point.',c:'Get a roll of tape across the gym. Every stripe doubles the rolls.'};
  const groupCopy={
    records:'Nine impossible jobs between sunset and sunrise. Open a song’s scene, hear a sample or take the prompt.',
    trials:'The three teams got the same ground rules. A got five phrases about style. B got directions for staging and sound. C got a setting and a performer to work with, too.',
    audio:'The Slipper Cup announcer has another shift. Hear him call a chair-folding final, mark down a bento and dispatch a railway platform.',
    open:'The team could choose what to make of the ideas.',
    film:'How much can change in a single cut?',
    art:'One image can suggest a whole sequence of events.',
    print:'What catches your eye from across the room? What do you find up close?',
    music:'Listen for the everyday objects that give a tune its rhythm.',
    writing:'One pause on the page can do the work of a cut.',
    game:'Find out what the rules are by playing.',
    other:'A place for ideas that spill out of the other formats.'
  };
  let feature='b',previews=null,nowPlaying=null,observer=null,timer=0;
  const icon='<svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M4 4h11v3H7v9H4zm5 5h11v12H9zm2 2v8h7v-8z" fill-rule="evenodd"/></svg>';
  function note(t){
    const n=$('#notice');n.hidden=false;n.textContent=t;
    clearTimeout(timer);timer=setTimeout(()=>n.hidden=true,3000)
  }
  async function copy(text){
    try{await navigator.clipboard.writeText(text);note('Copied')}
    catch{let x=$('#manual textarea');x.value=text;$('#manual').showModal();x.focus();x.select()}
  }
  $('#dismiss').onclick=()=>$('#manual').close();
  function stop(){
    if(!nowPlaying)return;
    nowPlaying=null;
    previews.pause();previews.removeAttribute('src');
    for(const b of $$('[data-preview]')){b.textContent='▶ Preview';b.setAttribute('aria-label','Preview '+by.get(b.dataset.preview).title);b.setAttribute('aria-pressed','false')}
  }
  function preview(slug){
    if(nowPlaying===slug)return stop();
    stop();const w=by.get(slug);if(!w?.preview)return;
    if(!previews){
      previews=new Audio();previews.preload='none';
      previews.onended=stop;
    }
    nowPlaying=slug;
    for(const b of $$('[data-preview]'))if(b.dataset.preview===slug){b.textContent='■ Stop';b.setAttribute('aria-label','Stop preview of '+w.title);b.setAttribute('aria-pressed','true')}
    previews.src=w.preview;
    document.dispatchEvent(new Event('ao-tape-pause'));
    previews.play().catch(()=>{if(nowPlaying===slug){stop();note('The preview could not play. Open the full piece to listen.')}})
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.addEventListener('pagehide',stop);
  document.addEventListener('ao-tape-play',stop);
  function observe(){
    observer?.disconnect();
    const load=img=>{
      if(img.dataset.srcset){img.sizes=img.clientWidth*Math.min(1.4,2/devicePixelRatio)+'px';img.srcset=img.dataset.srcset;img.removeAttribute('data-srcset')}
      img.src=img.dataset.src;img.removeAttribute('data-src')
    };
    if(!window.IntersectionObserver){$$('img[data-src]').forEach(load);return}
    observer=new IntersectionObserver(items=>items.forEach(hit=>{
      if(hit.isIntersecting){observer.unobserve(hit.target);load(hit.target)}
    }),{rootMargin:'180px 0px'});
    $$('img[data-src]').forEach(img=>observer.observe(img))
  }
  // The posters wider than 800 px have an 800 px copy in small/. index.html asks for game B's before this script comes.
  const FEATURE='(min-width:1000px) 981px, (min-width:700px) 412px, 76vw';   // the 701 px of a wide screen as if 1.4 times that, so its text stays crisp; a phone's 355 as two dots a pixel
  function copies(w){
    if(w.id==='B')return 'small/game-b.webp 800w, '+w.poster+' 1280w';
    return w.kind==='record'?'small/night-shift-'+w.id+'.webp 800w, '+w.poster+' 1200w':''
  }
  function image(w,eager=false){
    const square=w.kind==='song',set=copies(w);
    return '<img alt="" width="'+(square?480:800)+'" height="'+(square?480:450)+'" '+(eager?'fetchpriority="high" ':'decoding="async" ')+
      (set?(eager?'sizes="'+FEATURE+'" srcset="':'data-srcset="')+esc(set)+'" ':'')+(eager?'src':'data-src')+'="'+esc(w.poster)+'">'
  }
  function playName(w){
    if(w.kind==='record')return 'Open scene';
    if(w.kind==='song')return 'Full track';
    if(w.kind==='demo')return 'Open demo';
    return ({open:'Open piece',film:'Watch film',art:'View illustration',print:'View design',music:'Play music',writing:'Read piece',game:'Play game',other:'Open piece'})[w.kind]||'Open piece'
  }
  function play(w,cls=''){
    return '<a href="'+esc(w.url)+'" class="launch '+cls+'" aria-label="'+playName(w)+' · '+esc(w.title)+'">'+playName(w)+' ↗</a>'
  }
  function previewButton(w){
    return w.preview?'<button class="preview" aria-label="Preview '+esc(w.title)+'" aria-pressed="false" data-preview="'+w.slug+'">▶ Preview</button>':''
  }
  const pathTo=(w,from='')=>'#work/'+w.slug+(from?'/'+from:'');
  const nameOf=w=>w.kind==='song'?'Song':w.kind==='demo'?'Sound demo':w.category==='trials'?'Game '+w.id:categories[w.category];
  const lineOf=w=>esc(w.hook||cues[w.slug]||sub(w.summary||''));
  function card(w,from=''){
    const path=pathTo(w,from),time=counter(w.duration);
    return `<article class="entry ${w.kind}">
      <a class="choose" href="${path}" aria-label="Read the brief for ${esc(w.title)}">
        <div class="still">${image(w)}${time?'<time>'+time+'</time>':''}</div>
        <div class="small">${w.category==='trials'?nameOf(w)+' · '+esc(w.label):nameOf(w)}</div>
        <h3>${esc(w.title)}</h3>
      </a>
      <p>${lineOf(w)}</p>
      <div class="actions">${previewButton(w)}${play(w)}<a class="brief" href="${path}">Read prompt →</a></div>
    </article>`
  }
  function trio(rows,from){return '<div class="grid">'+rows.map(w=>card(w,from)).join('')+'</div>'}
  function showcase(slug){
    const w=by.get(slug);
    return `<div class="feature-stage">
      <a class="feature-img" href="${esc(w.url)}" aria-label="Play ${esc(w.title)}">${image(w,true)}<span class="flag">▶ Play game</span></a>
      <div class="feature-info"><div><h2><a href="${pathTo(w)}">${esc(w.title)}</a></h2>
      <p>${lineOf(w)}</p></div><a class="brief" href="${pathTo(w)}">Read prompt →</a></div>
    </div>`
  }
  function originals(){
    return `<div class="feature">
      <div id="stage" aria-live="polite">${showcase(feature)}</div>
      <div class="tabs" role="group" aria-label="The first three games">${group('trials').map(w=>`<button data-trial="${w.slug}" aria-pressed="${w.slug===feature}" aria-label="Feature game ${w.id}, ${esc(w.title)}"><b>${w.id}</b> <span>${esc(w.label)}</span></button>`).join('')}</div>
    </div>`
  }
  function formats(){
    return `<nav class="formats" aria-label="Choose a project type">${order.filter(k=>group(k).length).map(k=>`<a href="#${categoryRoute(k)}">${categories[k]} <sup>${group(k).length}</sup></a>`).join('')}</nav>`
  }
  function overnight(){
    const row=group('records');
    return `<section class="wrap overnight">
      <div><div class="eyebrow"><span class="stripes"></span> New album</div>
        <h2><a href="../records/">Night Shift <span lang="ja">夜勤</span></a></h2>
        <p>Fold the sea. Unstick the moon. Return a woman’s thunder. Each of these nine songs comes with a scene you can play.</p>
        <div class="actions"><a class="button" href="../records/">Listen to the album ↗</a><a href="#category/records">Nine prompts →</a></div>
      </div>
      <div class="shifts">${[0,3,7].map(i=>`<a href="${esc(row[i].url)}" aria-label="Open ${esc(row[i].title)}">${image(row[i])}<span>${esc(row[i].title)}</span></a>`).join('')}</div>
    </section>`
  }
  function night(){
    const sounds=group('audio');
    if(!sounds.length)return '';
    const songs=sounds.filter(w=>w.kind==='song');
    const demos=sounds.filter(w=>w.kind==='demo');
    return `<section class="night"><div class="wrap night-grid">
      <div class="night-lead"><div class="eyebrow"><span class="stripes"></span> After the Slipper Cup</div>
        <h2>The announcer gets an encore</h2>
        <p>Code gives Game B its muffled announcer. Hear him take three new jobs, then change what he says.</p>
        <div class="actions"><a class="button" href="../ep/">Play the EP ↗</a><a href="#listen">EP and demo prompts →</a></div>
      </div>
      <div class="shelf">${[...demos,...songs].map(w=>`<div class="cut">
        <a href="${w.url}" aria-label="Open ${esc(w.title)}">${image(w)}<span>${esc(w.title)}</span></a>
        ${previewButton(w)}<a class="brief" href="${pathTo(w,'listen')}">Prompt →</a>
      </div>`).join('')}</div>
    </div></section>`
  }
  function home(){
    const cases=works.filter(w=>!['audio','trials','records'].includes(w.category));
    return `<section class="wrap welcome">
      <div class="invitation">
        <div class="eyebrow"><span class="stripes"></span> A test of the wording</div>
        <h1>Try the<br><em>prompts</em></h1>
        <p>What do you get if you ask for a straight-faced sports broadcast and leave out the sport?</p>
        <p>We gave AI teams ideas from the films of Japanese animator and musician Barbapapa. Play what they made, read the prompts and try a line in your own work.</p>
        <div class="actions"><a class="button" href="#projects">Browse ${tally(works.length)} →</a><a href="#ideas">Find an idea</a></div>
      </div>
      ${originals()}
    </section>
    <section class="wrap quick"><h2>Start with a project</h2>${formats()}</section>
    ${overnight()}
    ${night()}
    ${cases.length?`<section class="wrap selection"><div class="section-title"><h2>Eight starting points</h2><a href="#projects">All briefs →</a></div>
    <p>Each row starts with a different choice from the prompt builder. Watch a short, try an instrument or read a story.</p>
    ${groupRows(cases)}</section>`:''}
    <section class="wrap outro"><h2>What would you ask for?</h2><p>Pick one of ${ideas.length} ideas. See every brief that uses it, or add it to a prompt of your own.</p>
    <div class="actions"><a class="button" href="#ideas">Find an idea →</a><a href="../#prompts">Write a prompt ↗</a></div></section>`
  }
  function groupRows(rows,source){
    return order.map(k=>{
      const list=rows.filter(w=>w.category===k);
      if(!list.length)return '';
      return `<section class="band"><div class="section-title"><h2><a href="#${categoryRoute(k)}">${categories[k]} <sup>${list.length}</sup></a></h2></div>
          ${trio(list,source||categoryRoute(k))}
        </section>`
    }).join('')
  }
  function chooser(initial=''){
    return `<div class="find-bar">
      <input type="search" aria-label="Search the briefs" id="query" placeholder="Search titles, ideas or prompt text" autocomplete="off">
      <select id="filter" aria-label="Filter by project"><option value="">All briefs (${works.length})</option>${order.map(k=>`<option value="${k}" ${initial===k?'selected':''}>${categories[k]} (${group(k).length})</option>`).join('')}</select>
      <a href="#ideas">Index of ${ideas.length} ideas →</a>
    </div>`
  }
  function collection(cat){
    const desc=cat?groupCopy[cat]:'We gave AI teams descriptions of Barbapapa’s films and asked them to make something original. Pick a piece to play, hear a preview or read the prompt.';
    const rows=cat?group(cat):all;
    return `<div class="wrap listing">
      <div class="lead"><h1>${cat?categories[cat]:'All briefs'}</h1><p>${desc}</p></div>
      ${cat==='records'||cat==='audio'?'<p><a href="../records/">Play Night Shift · nine songs and their source sounds ↗</a></p>':''}
      ${chooser(cat)}
      <div id="results">${cat?trio(rows,categoryRoute(cat)):groupRows(rows,'projects')}</div>
    </div>`
  }
  function index(){
    return `<section class="wrap listing">
      <div class="lead"><h1>Find an idea</h1><p>These are the ${ideas.length} choices under “Add an idea” in the prompt builder. Pick one to see the wording and every brief it appears in.</p></div>
      <div class="find-bar"><input type="search" id="term" autocomplete="off" aria-label="Search ideas" placeholder="Try a sound, a gesture or a phrase">
      <select aria-label="Order ideas" id="sort"><option value="alpha">A to Z</option><option value="count">Most briefs first</option></select>
      <a href="../#prompts">Write a prompt ↗</a></div>
      <div id="entries"></div>
    </section>`
  }
  function drawIndex(){
    const query=norm($('#term').value);
    const ranked=$('#sort').value==='count';
    const rows=ideas.filter(v=>norm([v.term,v.direction,v.means].join(' ')).includes(query)).sort((a,b)=>(ranked?b.n-a.n:0)||a.term.localeCompare(b.term,'en'));
    const headers=new Map();
    for(const v of rows){
      const letter=ranked?tally(v.n):v.term[0].toUpperCase();
      if(!headers.has(letter))headers.set(letter,[]);
      headers.get(letter).push(v)
    }
    $('#entries').innerHTML=rows.length?`<p class="measure" role="status">${rows.length} idea${rows.length===1?'':'s'} · Counts include every brief containing the phrase.</p>
      <div class="letters">${[...headers].map(([k,list])=>`<section><h2>${esc(k)}</h2>${list.map(v=>`<a href="#idea/${v.id}"><span>${esc(v.term)}</span><b>${tally(v.n)}</b></a>`).join('')}</section>`).join('')}</div>`:empty()
  }
  function empty(){
    return '<p class="empty" role="status">No matches. <button data-reset>Clear the search</button></p>'
  }
  function idea(v){
    const rows=matching(v.id),chosen=rows.filter(w=>w.ideas.includes(v.id)),also=rows.filter(w=>!chosen.includes(w));
    return `<div class="wrap listing">
      <div class="above"><a href="#ideas">← All ideas</a> <a href="#projects">All briefs →</a></div>
      <section class="term"><div class="small">Idea · ${tally(rows.length)}</div><h1>${esc(v.term)}</h1>
        ${v.means?`<p class="meaning">${esc(v.means)}</p>`:''}
        <blockquote><span class="small">Example direction</span>${esc(v.sample||v.direction)}
          ${v.sampleSlug?`<a class="sample" href="#work/${v.sampleSlug}/idea/${v.id}">From ${esc(by.get(v.sampleSlug).title)} →</a>`:''}</blockquote>
        <div class="actions"><a class="button" href="${builder(v)}">Add to my prompt ↗</a><a href="../#prompts-${v.i}">See the film reference ↗</a>${v.means?`<a href="../#art/word-${v.id}">Read more ↗</a>`:''}</div>
      </section>
      ${chosen.length?`<div class="section-title"><h2>Briefs that use this idea</h2></div>${trio(chosen,'idea/'+v.id)}`:''}
      ${also.length?`<div class="section-title"><h2>Elsewhere in the wording</h2></div><p class="measure">These briefs also contain the words “${esc(v.term)}”. The words can have a different meaning here.</p>${trio(also,'idea/'+v.id)}`:''}
      ${!rows.length?'<div class="empty">No brief in this collection uses those words yet. You can still try the idea in the builder.</div>':''}
    </div>`
  }
  function highlight(text,v){
    if(!v)return esc(text);
    const pattern=norm(v.term).split(' ').map(part=>part.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('[\\s‐‑‒–—-]+');
    const re=new RegExp('\\b('+pattern+')\\b','ig');
    return text.split(re).map((s,i)=>i%2?'<mark>'+esc(s)+'</mark>':esc(s)).join('')
  }
  function promptText(w,v){
    if(w.kind==='record'){
      const start=w.prompt.indexOf('\n\nWrite, perform in code,');
      if(start>0){
        const a=w.prompt.slice(0,start),b=w.prompt.slice(start+2);
        const open=v&&!norm(a).includes(norm(v.term))&&norm(b).includes(norm(v.term));
        return '<pre>'+highlight(a,v)+'</pre><details class="shared" '+(open?'open':'')+'><summary>Shared instructions for all nine songs</summary><pre>'+highlight(b,v)+'</pre></details>'
      }
    }
    const shared=window.playCatalogue.shared;
    if(!w.prompt.startsWith(shared+'\n\n'))return '<pre>'+highlight(w.prompt,v)+'</pre>';
    const body=w.prompt.slice(shared.length+2);
    const match=v&&!norm(body).includes(norm(v.term))&&norm(shared).includes(norm(v.term));
    return `<details class="shared" ${match?'open':''}><summary>Shared instructions for all 24 projects</summary><pre>${highlight(shared,v)}</pre></details><pre>${highlight(body,v)}</pre>`
  }
  const jump=(id,active)=>`<a href="#idea/${id}" class="thread${id===active?' active':''}">${esc(word.get(id).term)} <small>${word.get(id).n}</small></a>`;
  function detail(w,via){
    const [type,key]=via.split('/');
    const v=type==='idea'?word.get(key):null;
    const cat=type==='category'&&categories[key]?key:type==='listen'?'audio':'';
    const back=v?'idea/'+v.id:cat?categoryRoute(cat):'projects';
    const rows=v?matching(v.id):cat?group(cat):all;
    const i=rows.indexOf(w);
    const canMove=i>=0&&rows.length>1;
    const nav=canMove?`<div><a href="${pathTo(rows[(i+rows.length-1)%rows.length],back)}">← Previous</a> <a href="${pathTo(rows[(i+1)%rows.length],back)}">Next →</a></div>`:'';
    const alt=v?rows.filter(r=>r!==w):all.filter(r=>r!==w&&r.ideas.some(k=>w.ideas.includes(k))).slice(0,3);
    const threads=w.ideas.concat(w.mentions);
    const audio=w.category==='audio';
    return `<article class="wrap reading">
      <div class="above"><a href="#${back}">← ${esc(v?.term||categories[cat]||'All briefs')}</a>${nav}</div>
      <div class="spot ${w.kind}">
        <a class="still" href="${esc(w.url)}" aria-label="Open ${esc(w.title)}">${image(w,true)}</a>
        <div>
          <div class="eyebrow"><span class="stripes"></span>${esc(nameOf(w))} ${counter(w.duration)?' · '+counter(w.duration):''}</div>
          <h1>${esc(w.title)}</h1>
          <p>${esc(w.summary)}</p>
          ${w.controls?`<p class="controls">${esc(w.controls)}</p>`:''}
          <div class="actions">${play(w,'button')}${previewButton(w)}${w.kind==='record'?'<a href="../records/#'+w.id+'">Album &amp; sampler ↗</a>':''}${w.category==='trials'?'<a href="../#experiments-'+w.id+'">Original comparison ↗</a>':''}</div>
        </div>
      </div>
      ${w.observation?`<p class="observation">${esc(w.observation)}</p>`:''}
      <div class="spread">
        <div class="paper">
           <div class="section-title"><h2>${w.kind==='record'?'The composition':'The prompt'}</h2><button class="button" data-copy="${w.slug}">${icon} Copy ${audio?'text':w.kind==='record'?'composition prompt':'prompt'}</button></div>
           ${w.promptNote?'<p class="measure">'+esc(w.promptNote)+'</p>':''}
           ${audio?`<div class="source-link"><p>This brief uses the sound code from <a href="#work/b">The Airborne Slipper Cup</a>. Take the code along to recreate the announcer, instruments and gym echo. The copy includes the prompt above the original JavaScript.</p><div class="actions"><button data-source="${w.slug}">${icon} Copy prompt + game audio code</button><button data-download>Download code ↓</button></div></div>`:''}
           ${promptText(w,v)}
          ${w.kind==='record'?['vocalPrompt','effectPrompt'].map((k,i)=>`<details class="revision"><summary>${i?'Sound effect':'Singing'} prompt</summary><button data-part="${k}" data-slug="${w.slug}">Copy ${i?'sound effect':'singing'} prompt</button><pre>${esc(w[k])}</pre></details>`).join(''):''}
           ${w.followup?`<details class="revision"><summary>We asked the maker to replace an umbrella. Read the follow-up.</summary><p>${esc(w.followup)}</p><button data-revision="${w.slug}">${icon} Copy prompt with follow-up</button></details>`:''}
           <div class="actions"><button data-copy="${w.slug}">${icon} Copy ${audio?'text':w.kind==='record'?'composition prompt':'prompt'}</button><a href="../#prompts">Write your own ↗</a></div>
        </div>
        <aside>
          ${v?`<div class="focus"><span class="small">Following an idea</span><h3>${esc(v.term)}</h3><a href="${builder(v)}">Add to my prompt ↗</a></div>`:''}
          ${threads.length?`<h3>Follow the wording</h3><p class="measure">Pick a phrase to see every brief that uses it.</p><div class="threads">${threads.map(id=>jump(id,v?.id)).join('')}</div>`:''}
          ${audio?`<h3>From the same gym</h3><div class="threads">${[by.get('b'),...group('audio')].filter(r=>r!==w).map(r=>`<a class="thread" href="${pathTo(r)}">${esc(r.title)} →</a>`).join('')}</div>`:''}
          ${[['review','One detail'],['visual','Watch for'],['audio','Listen for'],['limitations','What got in the way']].filter(([k])=>w[k]).map(([k,title])=>`<h3>${title}</h3><p>${esc(w[k])}</p>`).join('')}
          <a class="back" href="#ideas">Explore all ${ideas.length} ideas →</a>
        </aside>
      </div>
      ${alt.length?`<section class="band"><div class="section-title"><h2>${v?'The same words in another brief':'Shared ideas'}</h2></div>${trio(alt,v?back:'projects')}</section>`:''}
    </article>`
  }
  function filter(){
    stop();
    const cat=$('#filter').value,q=norm($('#query').value);
    const rows=(cat?group(cat):all).filter(w=>norm([w.title,w.summary,w.prompt,w.vocalPrompt,w.effectPrompt,nameOf(w)].join(' ')).includes(q));
    $('#results').innerHTML=!rows.length?empty():q?`<p class="measure" role="status">${tally(rows.length)}</p>${trio(rows,cat?categoryRoute(cat):'projects')}`:cat?trio(rows,categoryRoute(cat)):groupRows(rows,'projects');
    observe()
  }
  function render(){
    stop();observer?.disconnect();
    const path=location.hash.slice(1)||'home';
    const [route,key,...tail]=path.split('/');
    if(path==='content'){main.focus();return}
    const cat=route==='category'&&categories[key]?key:route==='listen'?'audio':'';
    const w=route==='work'?by.get(key):null,v=route==='idea'?word.get(key):null;
    let title='Try the prompts',active='home';
    if(w){title=w.title;main.innerHTML=detail(w,tail.join('/'));active=w.category==='audio'?'listen':'projects'}
    else if(v){title=v.term;main.innerHTML=idea(v);active='ideas'}
    else if(route==='ideas'){
       title='Find an idea';active='ideas';main.innerHTML=index();drawIndex();
       $('#term').oninput=drawIndex;$('#sort').onchange=drawIndex
    }else if(cat||route==='projects'){
       title=categories[cat]||'All briefs';active=cat==='audio'?'listen':'projects';
       main.innerHTML=collection(cat);
       $('#filter').onchange=()=>location.hash=$('#filter').value?categoryRoute($('#filter').value):'projects';
       $('#query').oninput=filter
    }else main.innerHTML=home();
    document.title=title+' · Barbapapa';
    for(const a of $$('.mast nav a'))if(a.hash==='#'+active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    main.focus({preventScroll:true});
    const state=history.state;
    if(state?.route===path){
      const field=$('#term')||$('#query');
      if($('#sort')&&state.sort)$('#sort').value=state.sort;
      if(field){field.value=state.search||'';field.oninput()}
      scrollTo(0,state.top||0)
    }else scrollTo(0,0);
    observe()
  }
  function save(){
    history.replaceState({route:location.hash.slice(1)||'home',top:scrollY,search:($('#term')||$('#query'))?.value,sort:$('#sort')?.value},'')
  }
  document.addEventListener('click',ev=>{
    const b=ev.target.closest('button,a');
    if(!b||ev.defaultPrevented||ev.altKey||ev.metaKey||ev.ctrlKey||ev.shiftKey)return;
    if(b.dataset.trial){
      feature=b.dataset.trial;
      for(const tab of $$('[data-trial]'))tab.setAttribute('aria-pressed',String(tab===b));
      $('#stage').innerHTML=showcase(feature)
    }else if(b.dataset.preview)preview(b.dataset.preview);
    else if(b.dataset.revision){const w=by.get(b.dataset.revision);copy(w.prompt+'\n\nFollow-up\n'+w.followup)}
    else if(b.dataset.part)copy(by.get(b.dataset.slug)[b.dataset.part]);
    else if(b.dataset.copy)copy(by.get(b.dataset.copy).prompt);
    else if(b.dataset.source){
      copy(by.get(b.dataset.source).prompt+'\n\nReference code from The Airborne Slipper Cup (Game B)\n\n'+window.playCatalogue.audioSource)
    }else if(b.hasAttribute('data-download')){
      const url=URL.createObjectURL(new Blob([window.playCatalogue.audioSource],{type:'text/javascript'}));
      const a=document.createElement('a');a.href=url;a.download='slipper-cup-audio.js';a.click();
      setTimeout(()=>URL.revokeObjectURL(url),1500)
    }
    else if(b.hasAttribute('data-reset')){
      const field=$('#term')||$('#query');field.value='';field.oninput();field.focus()
    }else if(b.tagName==='A'){
      if(b.hash&&b.hash===location.hash&&b.getAttribute('href').startsWith('#')){ev.preventDefault();scrollTo(0,0)}
      else save()
    }
  });
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  addEventListener('hashchange',render);
  render()
})();
