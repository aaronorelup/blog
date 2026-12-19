/* Strange Signals · contact sheet and two-frame comparison */
window.installWall = function () {
  let host = document.getElementById('wall');
  if (!host) {
    const desk = document.querySelector('#desk > .wrap');
    if (!desk) return;
    host = document.createElement('section');
    host.id = 'wall';
    desk.appendChild(host);
  }
  if (host.dataset.mounted) return;
  const list = v => Array.isArray(v) ? v : [];
  const str = v => typeof v === 'string' ? v.trim() : '';
  const https = v => {
    try {
      const url=new URL(str(v));
      return url.protocol==='https:' && !url.username && !url.password ? url.href : '';
    } catch { return '' }
  };
  const sources = rows => {
    const safe=new Map();
    for (const row of list(rows)) {
      if (!Array.isArray(row))continue;
      const label=str(row[0]), url=https(row[1]);
      if (label && url && !safe.has(url))safe.set(url,label);
    }
    return [...safe].map(([u,label])=>[label,u]);
  };
  const uniq = xs => [...new Set(xs.filter(Boolean))];
  const c = (selector, scope=host) => scope.querySelector(selector);
  const valid = v => Number.isSafeInteger(v) && v >= 0;
  const time = (f,t) => valid(t) && (!f.duration || t < f.duration) ? t : null;
  const absolute = (f,t) => 'https://www.youtube.com/watch?v='+f.id+(valid(t) ? '&t='+t+'s':'');
  const route = (f,t) => '#video-'+f.id+(valid(t) ? '~t'+t : '');
  const image = (key,label='',lazy=false) => {
    const src = window.plates?.[key] || (window.assetRoot||'')+'stills/'+key+'.webp';
    return `<img alt="${esc(label)}" width="320" height="180" ${lazy?'loading="lazy"':''} decoding="async" src="${esc(src)}">`;
  };
  const all=[], byI=new Map(), byID=new Map();
  for (const r of list(window.folios)) {
    if (!valid(r?.i) || !/^[\w-]{11}$/.test(str(r.id)) || byI.has(r.i) || byID.has(r.id)) continue;
    const f = {i:r.i, id:r.id, title:str(r.title)||str(r.jp)||'Untitled', jp:str(r.jp),
      hook:str(r.hook), tags:list(r.tags).map(str).filter(Boolean), related:list(r.related),
      year:/^\d{4}/.test(r.date)?String(r.date).slice(0,4):'Undated',
      duration:valid(r.duration)?r.duration:0, pair:r.connection||{}, frames:[], visual:r.visual||{}, music:r.music||{}};
    list(r.shots).forEach((shot,j)=>{
      const key=str(list(r.plates)[j]);
      if(!Array.isArray(shot) || time(f,shot[0])===null || !/^[\w-]+$/.test(key))return;
      f.frames.push({t:shot[0],label:str(shot[1]),key});
    });
    f.frames.sort((a,b)=>a.t-b.t);
    f.devices=list(f.visual.devices).filter(d=>str(d?.term) && str(d?.observation));
    f.cast=list(f.visual.cast).filter(m=>str(m?.name));
    f.reading=sources([...list(r.links),...list(f.music.links),[f.music.fan?.attribution,f.music.fan?.url]])
      .filter(([,url])=>!url.includes(f.id));
    f.credits=[...list(r.evidence),...list(r.body).filter(Array.isArray).map(v=>v[1]),
      f.hook,f.music.note,f.music.basis,f.music.fan?.text,f.music.sound,...f.tags].map(str).filter(Boolean);
    all.push(f); byI.set(f.i,f); byID.set(f.id,f);
  }
  if (!all.length) return;
  host.dataset.mounted='true';
  host.setAttribute('aria-labelledby','wl-heading');
  all.sort((a,b)=>a.i-b.i);
  const nearest=(records,t) => records.find(v=>v.t===t) || (valid(t) ?
    records.reduce((p,x)=> valid(x.t) && (!p || Math.abs(x.t-t)<Math.abs(p.t-t)) ? x : p,null):null);
  const frameFor = (f,t) => nearest(f.frames,t) || f.frames[Math.floor(f.frames.length/2)];
  const paired = f => byI.get(f.pair.to);
  const companion = f => [paired(f),...f.related.map(id=>byID.get(id)),...all].find(m=>m && m!==f) || f;
  const editorial = (a,b) => paired(a)===b && str(a.pair.text);
  const frameCount=all.filter(f=>f.frames.length).length;
  const plateCount=all.reduce((n,f)=>n+f.frames.length,0);
  const altLabel = f => f.frames.length ? '':' · No preview';
  const label = f => f.title+' · '+f.year+altLabel(f);
  const mark = (f,k,link=false) => `<span class="wl-letter wl-${k}">${k.toUpperCase()}</span> <b>${link?'<a href="'+route(f)+'">'+esc(f.title)+' ↗</a>':esc(f.title)}</b> <em>${esc(f.year)}</em>`;
  const facets=[];
  function addFacet(group,name,predicate,pattern) {
    const rows=all.filter(predicate);
    if(rows.length && rows.length < all.length) facets.push({group,name,rows,pattern});
  }
  function groups(group,get,min=2,max=18) {
    const labels=new Map();
    all.forEach(f=>uniq(get(f).map(str).filter(s=>s.length>1 && s.length<56)).forEach(name=>{
      const key=name.toLowerCase();
      if(!labels.has(key)) labels.set(key,{name,ids:new Set()});
      labels.get(key).ids.add(f.i);
    }));
    [...labels.values()].filter(t=>t.ids.size>=min && t.ids.size<all.length)
      .sort((a,b)=>b.ids.size-a.ids.size || a.name.localeCompare(b.name)).slice(0,max)
      .forEach(({name,ids})=>addFacet(group,name,f=>ids.has(f.i)));
  }
  // These filters match editorial descriptions. No genre inference from the audio.
  function families(group,get,tests) {
    for(const [name,re] of tests) {
      const hits=new Set(all.filter(f=>re.test(get(f).join(' ').toLowerCase())));
      if(hits.size>=2)addFacet(group,name,f=>hits.has(f),re);
    }
  }
  families('Art & format',f=>[...f.tags,str(f.visual.format),str(f.visual.aesthetic)],[
    ['3D & CG',/\b(3d|cg|cgi|low[- ]poly)\b/],
    ['2D & drawn animation',/\b(2d|drawn|cutout|cut-out|paper animation|sketch|hand-drawn)\b/],
    ['Mixed media',/\b(mixed[- ]media|hybrid|live[- ]action|collage|composite|compositing|photomontage)\b/],
    ['Anime & manga',/\b(anime|manga)\b/],
    ['Virtual presenters',/\b(vtubers?|virtual youtubers?)\b/],
    ['Music videos',/\b(mv|music video|music visualizer)\b/],
    ['TV formats',/\b(tv|television|broadcast|newscast)\b/],
    ['Parodies',/\b(parody|spoof|mock)\b/]
  ]);
  families('Music & sound in the notes',f=>[...f.tags,str(f.music.sound),str(f.music.note),str(f.music.basis)],[
    ['Electronic dance music',/\b(edm|dance music|electronic dance|phonk|hardstyle|drum and bass)\b/],
    ['Singing & chants',/\b(song|songs|singing|sung|chorus|chant|sings)\b/],
    ['Guitar',/\bguitars?\b/],['Piano',/\bpiano\b/],
    ['Bass',/\bbass\b/],
    ['Rap',/\b(rap|rapper|rapping|hip-hop)\b/],
    ['Remix & arrangement',/\b(remix\w*|arrangement|cover version)\b/],
    ['Spoken performance',/\b(narrati\w*|dialogue|spoken|announcer|commentary)\b/]
  ]);
  addFacet('Music & sound in the notes','With audience commentary',f=>!!str(f.music.fan?.text));
  families('Artists & voices mentioned',f=>f.credits,[
    ['r-906',/\br[-‐‑]?906\b/],['Kasane Teto',/\bteto\b|重音テト/],['Tohoku Kiritan',/\bkiritan\b|東北きりたん/],
    ['Zundamon',/\bzundamon\b|ずんだもん/],['Hatsune Miku',/\bmiku\b|初音ミク/]
  ]);
  groups('Recurring faces',f=>f.cast.map(m=>m.name),2,12);
  groups('Technique',f=>f.devices.map(d=>d.term),3,24);
  const motifs=[
    ['Dance & choreography', /\b(danc\w*|choreograph\w*|footwork)\b/],
    ['Television & broadcasting', /\b(tv|television|broadcast\w*|newscast\w*)\b/],
    ['Screens & games', /\b(games?|arcade|gaming|gameplay|scoreboards?|controllers?|console|hud)\b/],
    ['Classrooms', /\b(classroom\w*|schools?|students?|teachers?|kindergarten|schoolboys?)\b/],
    ['Dreams', /\b(dream\w*|nightmares?)\b/],
    ['Food & drink', /\b(food|drinks?|rice|cakes?|noodles?|sushi|shrimp|dinner|cooking|lunch|eat\w*)\b/],
    ['Robots & machinery', /\b(robots?|machines?|mechanical|motors?|machinery|engines?)\b/],
    ['Mirrors & reflections', /\b(mirrors?|reflection\w*|reflective)\b/],
    ['Type on screen', /\b(typography|lettering|typeface\w*|karaoke|subtitles|captions)\b/],
    ['The crowd', /\b(crowds?|horde\w*|clones?|audience|chorus line)\b/]
  ];
  for (const [name,re] of motifs) addFacet('Motifs in the notes',name,f=>
    re.test([f.title,f.hook,...f.tags,...f.frames.map(s=>s.label),...f.devices.map(d=>d.observation)].join(' ').toLowerCase()));
  groups('Connection',f=>[f.pair.kind],1);
  uniq(all.map(f=>f.year)).sort((a,b)=>a==='Undated'?1:b==='Undated'?-1:b.localeCompare(a))
    .forEach(y=>addFacet('Release year',y,f=>f.year===y));
  const options=uniq(facets.map(x=>x.group)).map(group=>
    `<optgroup label="${esc(group)}">${facets.map((x,i)=>x.group===group?
      `<option value="${i}">${esc(x.name)} · ${x.rows.length}</option>`:'').join('')}</optgroup>`).join('');
  const meters=frameCount===all.length ? `${all.length} films · ${plateCount} stills` :
    `${all.length} films · ${plateCount} stills · ${all.length-frameCount} text only`;
  const tab=(mode,name)=>`<button type="button" data-wl-view="${mode}" aria-pressed="false">${name}</button>`;
  host.innerHTML=`
    <div class="wl-intro"><div><div class="wl-kicker">Visual atlas &nbsp; / &nbsp; ${meters}</div>
      <h3 id="wl-heading">The contact <i>sheet.</i></h3></div>
      <p>Pick a frame and follow a gesture, a sound or a running joke into a second film. Hold A to make your own pairing. Dots on the sheet mark other connections.</p></div>
    <div class="wl-controls">
      <select class="wl-filter" aria-label="Filter by art, sound, artist, character, technique or year"><option value="">All films · art, sound, year…</option>${options}</select>
      <button type="button" class="wl-order" title="Reverse the order">Newest first ↓</button>
      <span class="wl-count"></span>
      <button type="button" class="wl-hold" aria-pressed="false">Hold A</button>
    </div>
    <div class="wl-browse">
      <div class="wl-grid" role="group" aria-label="Film contact sheet" aria-describedby="wl-navigate"></div>
      <div class="wl-rail"><div class="wl-picks"></div><button type="button" data-wl-go="pair">Compare ↓</button></div>
    </div>
    <div class="wl-key" id="wl-navigate">
      <span class="wl-mode"></span>
      <span class="wl-keys">Arrow keys to browse · Enter to compare</span>
    </div>
    <div class="wl-compare" tabindex="-1" aria-label="Frame comparison" role="region">
      <div class="wl-slots"><div class="wl-a"></div><div class="wl-b"></div></div>
      <div class="wl-review"></div>
      <div class="wl-viewbar"><div role="group" aria-label="Comparison notes">
        ${tab('look','Picture')}${tab('sound','Sound')}${tab('spend','Where effort counts')}</div>
        <button type="button" class="wl-copy" title="Copy both titles, cue links, observations and sources as text">Copy comparison</button></div>
      <div class="wl-notes"></div>
      <div class="wl-end"><button type="button" data-wl-go="grid">↑ Back to the sheet</button>
        <button type="button" class="wl-pin">Hold A and choose B ↑</button>
        <button type="button" class="wl-follow">Follow B →</button></div>
    </div>`;
  const grid=c('.wl-grid'), filter=c('.wl-filter'), order=c('.wl-order'), hold=c('.wl-hold'),
    compare=c('.wl-compare'), pick=c('.wl-picks'), notes=c('.wl-notes');
  let visible=all.slice(), reverse=false, pinned=false, view='look', tiles=new Map(), highlighted=[];
  let hoverTimer, committed, current, locked=false, focusIndex;
  const facet=()=>filter.value===''?null:facets[+filter.value];
  const soundFacet=g=>g?.group==='Music & sound in the notes'||g?.group==='Artists & voices mentioned';
  function matchingLine(f,g=facet()) {
    if(!g?.rows.includes(f))return '';
    if(g.group==='Artists & voices mentioned') {
      for(const text of f.credits) {
        const sentence=text.split(/(?<=[.!?])\s+|\n/).find(s=>g.pattern.test(s.toLowerCase()));
        if(sentence)return sentence;
      }
    }
    if(g.group==='Recurring faces')return str(f.cast.find(m=>str(m.name).toLowerCase()===g.name.toLowerCase())?.tell);
    if(g.group==='Technique')return str(f.devices.find(d=>str(d.term).toLowerCase()===g.name.toLowerCase())?.observation);
    if(soundFacet(g))return str(f.music.sound);
    return '';
  }
  function frameAtFilter(f,g=facet()) {
    if(!g || !g.rows.includes(f))return null;
    let cue;
    if(g.group==='Technique')cue=f.devices.find(d=>str(d.term).toLowerCase()===g.name.toLowerCase())?.t;
    if(g.group==='Recurring faces')cue=f.cast.find(m=>str(m.name).toLowerCase()===g.name.toLowerCase())?.t;
    if(soundFacet(g))cue=f.music.t;
    return valid(cue)?frameFor(f,cue):null;
  }
  function duo(a,b=companion(a),left,right) {
    return {a,b,sa:left || frameFor(a,a.pair.here),sb:right || frameFor(b,editorial(a,b)?a.pair.there:b.pair.here)};
  }
  function choice(f,refresh=false) {
    const cue=frameAtFilter(f);
    if (!pinned){
      const g=facet();
      let b=companion(f);
      if(g && g.rows.length>1 && !g.rows.includes(b) && g.group!=='Connection') {
        b=matching(f).find(candidate=>g.rows.includes(candidate)) ||
          g.rows[(g.rows.indexOf(f)+1)%g.rows.length];
      }
      return duo(f,b,cue,frameAtFilter(b));
    }
    return f===committed.a || f===committed.b&&!refresh?committed:duo(committed.a,f,committed.sa,cue);
  }
  function summarize(f) {
    const grouped=f.tags.slice(0,3).join(' · ');
    return str(f.visual.format)||grouped||f.year;
  }
  function tileFor(f) {
    const shot=frameAtFilter(f)||frameFor(f,f.pair.here);
    return `<button class="wl-tile" type="button" tabindex="-1" data-wl-id="${f.i}" aria-label="${esc(label(f))}" aria-pressed="false">
      ${shot?image(shot.key,'',true):'<span>Text</span>'}</button>`;
  }
  function updateTiles(reselect=false) {
    clearTimeout(hoverTimer);
    const group=facet();
    visible=(group?.rows||all).slice();
    if(reverse)visible.reverse();
    order.textContent=reverse?'Oldest first ↑':'Newest first ↓';
    c('.wl-count').textContent=visible.length+' / '+all.length;
    grid.innerHTML=visible.map(tileFor).join('');
    tiles=new Map([...grid.children].map((el,i)=>[visible[i].i,el]));
    const active=pinned?committed.b:committed.a;
    if (!tiles.has(active.i)) {
      const first=visible.find(f=>!pinned||f!==committed.a) || visible[0];
      committed=choice(first);
    } else if (reselect) committed=choice(active,true);
    focusIndex=-1;
    moveTo(Math.max(0,visible.indexOf(pinned?committed.b:committed.a)));
    display(committed);
  }
  function moveTo(i) {
    if (grid.children[focusIndex])grid.children[focusIndex].tabIndex=-1;
    focusIndex=i;
    grid.children[i].tabIndex=0;
  }
  function highlight(pair) {
    for (const b of highlighted) {
      if (b.dataset.restore) {
        c('img',b).src=b.dataset.restore;
        delete b.dataset.restore;
      }
      b.classList.remove('wl-is-a','wl-is-b','wl-near');
      b.setAttribute('aria-pressed','false');
    }
    highlighted=[];
    const {a,b}=pair;
    function light(f,css,shot) {
      const t=tiles.get(f?.i);
      if (!t || highlighted.includes(t))return;
      t.classList.add(css); highlighted.push(t);
      if(shot && shot!==(frameAtFilter(f)||frameFor(f,f.pair.here))){
        const picture=c('img',t);
        picture.src && (t.dataset.restore=picture.src);
        picture.src=window.plates?.[shot.key] || (window.assetRoot||'')+'stills/'+shot.key+'.webp';
      }
      if(css!=='wl-near')t.setAttribute('aria-pressed','true');
    }
    light(a,'wl-is-a',pair.sa); light(b,'wl-is-b',pair.sb);
    const active=pinned?b:a;
    for (const m of all) if (m.pair.to===active.i || active.related.includes(m.id) ||
      m.related.includes(active.id) || active.pair.to===m.i) light(m,'wl-near');
    pick.innerHTML=`<div>${mark(a,'a')}</div><div>${mark(b,'b')}</div>`;
    c('.wl-mode').textContent=(pinned?'A held · choose B':'Choose A · B follows')+
      (facet()?'   /   '+facet().group+' · '+facet().name:'');
  }
  const codeTag=(f,t,word='Play')=>time(f,t)===null ? '':
    `<button type="button" class="wl-cue" ${clickplay(f.id,t,12)} aria-label="${esc(word+' '+f.title+' at '+clock(t))}">▶ ${clock(t)}</button>`;
  function renderSlot(k,f,s) {
    const wrap=c('.wl-slots .wl-'+k);
    const thumbs=f.frames.map((v,j)=>{
      const term=str(f.devices.find(d=>d.t===v.t)?.term);
      const description=(term?term+' · ':'')+v.label;
      return `
      <button type="button" data-wl-shot="${k}" data-index="${j}" aria-pressed="${s===v}"
        aria-label="${esc(k.toUpperCase()+' · '+clock(v.t)+' · '+description)}" title="${esc(description)}">
        ${image(v.key,'',true)}<span>${clock(v.t)}</span>${term?'<i aria-hidden="true"></i>':''}</button>`}).join('');
    wrap.innerHTML=`
      <div class="wl-title">${mark(f,k,true)}</div>
      ${s?`<button type="button" class="wl-frame" ${clickplay(f.id,s.t,12)}
        aria-label="${esc('Play '+f.title+' at '+clock(s.t))}">
        ${image(s.key,s.label)}<span>▶ ${clock(s.t)}</span></button>`
        :`<a class="wl-missing" href="${route(f)}">Text only<br>Read the guide ↗</a>`}
      ${thumbs?`<div class="wl-thumbs" aria-label="Choose frame ${k.toUpperCase()}">${thumbs}</div>`:''}
      <p class="wl-shotlabel">${esc(s?.label || 'No preview is available for this film.')}</p>`;
  }
  function device(f,s) {return nearest(f.devices,s?.t)||f.devices[0]}
  function lens(f,s,k) {
    const d=device(f,s), m=f.music;
    const p=v=>str(v)?'<p>'+esc(str(v))+'</p>':'';
    const aside=(title,body)=>str(body)?`<div class="wl-alt"><b>${esc(title)}</b>${p(body)}</div>`:'';
    const heading=(v,t)=>`<div class="wl-notehead"><strong>${esc(v)}</strong>${codeTag(f,t)}</div>`;
    if(view==='sound'){
      const music=str(m.note)||str(m.sound);
      if(!music)return heading('Sound notes')+p('No separate listening note. Open the film for the available sources.')+codeTag(f,s?.t);
      const attribution=str(m.fan?.attribution)||'Audience account';
      const fanURL=https(m.fan?.url);
      const fan=str(m.fan?.text)?`<div class="wl-alt"><b>${esc(str(m.fan.title)||'A listener’s account')}</b>
        ${p(m.fan.text)}<small>${fanURL?ext(fanURL,attribution):esc(attribution)}</small></div>`:'';
      return heading(str(m.sound)||'Sound',m.t)+p(m.note)+
        (str(m.basis)?'<small>'+esc(m.basis)+'</small>':'')+aside('Across the channel',m.callback)+fan;
    }
    if(view==='spend')return heading('Where effort counts')+p(str(f.visual.spend)||str(d?.effect)||str(f.visual.aesthetic)||f.hook)+
      (str(f.visual.spend)?'': '<small>From the film notes</small>');
    if(!d)return heading(summarize(f))+p(str(f.visual.aesthetic)||f.hook);
    const linked=f.frames.findIndex(x=>x.t===d.t);
    const jump=linked>=0 && s?.t!==d.t?`<button type="button" class="wl-jump" data-wl-shot="${k}" data-index="${linked}">Show the frame at ${clock(d.t)} ↑</button>`:'';
    return heading(str(d.term),d.t)+jump+p(d.observation)+p(d.effect)+
      aside(str(d.alternative)?'Compare with '+str(d.alternative):'A different choice',d.difference);
  }
  function drawNotes(pair) {
    const {a,b,sa,sb}=pair;
    notes.innerHTML=['a','b'].map((k,i)=>{
      const f=i?b:a;
      const refs=f.reading.length?`<details class="wl-references"><summary>Sources · ${f.reading.length}</summary>
        ${f.reading.map(([l,u])=>ext(u,l)).join('')}</details>`:'';
      return `<div class="wl-${k}"><div class="wl-noteid">${esc(k.toUpperCase()+' / '+f.title)}</div>${lens(f,i?sb:sa,k)}${refs}</div>`
    }).join('');
    for(const t of host.querySelectorAll('[data-wl-view]'))t.setAttribute('aria-pressed',t.dataset.wlView===view);
  }
  function shared(a,b) {
    const fields=f=>uniq([...f.devices.map(d=>str(d.term)),...f.cast.map(m=>str(m.name)),
      str(f.visual.format),str(f.music.sound),...f.tags].filter(t=>t.length<=50));
    const target=new Set(fields(b).map(t=>t.toLowerCase()));
    return fields(a).filter(t=>target.has(t.toLowerCase()));
  }
  const alternatives=new Map();
  function matching(a) {
    if(alternatives.has(a.i)) return alternatives.get(a.i);
    const primary=paired(a);
    const choices=all.filter(f=>f!==a && f!==primary && f.frames.length)
      .map(f=>({f,n:shared(a,f).length+(a.related.includes(f.id)||f.pair.to===a.i?1:0)}))
      .filter(r=>r.n).sort((x,y)=>y.n-x.n).map(r=>r.f);
    alternatives.set(a.i,choices);
    return choices;
  }
  function renderReview(pair) {
    const {a,b,sa,sb}=pair, link=editorial(a,b), pairInfo=a.pair;
    const original=link && (sa?.t!==time(a,pairInfo.here) && sa || sb?.t!==time(b,pairInfo.there) && sb);
    const same=link?[]:shared(a,b).slice(0,3);
    const title=link?str(pairInfo.title):same.length?same.join(' · '):'What changes between these shots?';
    const g=facet();
    const aligned=g && g.rows.includes(a) && g.rows.includes(b) && g.group!=='Connection';
    const subject=aligned?g.name:title;
    const example=(f,s)=>aligned && matchingLine(f,g)||str(device(f,s)?.observation)||str(f.visual.aesthetic)||f.hook||f.title;
    const seeBoth=aligned || !link;
    const body=seeBoth?'<p><b class="wl-side-a">A</b> '+esc(example(a,sa))+
      '</p><p><b class="wl-side-b">B</b> '+esc(example(b,sb))+'</p>':'<p>'+esc(pairInfo.text)+'</p>';
    const more=g?uniq([...matching(a),paired(a),...g.rows]).filter(f=>f!==a && g.rows.includes(f)):matching(a);
    const next=more[(more.indexOf(b)+1)%more.length];
    c('.wl-review').innerHTML=`
      <div><div class="wl-kicker">${esc(aligned?g.group:link?str(pairInfo.kind):same.length?'Shared notes':'Your pairing')}</div>
        <h4>${esc(subject)}</h4>
        <div class="wl-linkset">
         ${(!link||original||aligned)?'<button type="button" data-wl-reset>Original pair ↺</button>':''}
         ${next && next!==b?`<button type="button" data-wl-other="${next.i}" title="${esc('Other references linked to '+a.title+' by the film notes, techniques or tags')}">Another match →</button>`:''}
        </div>
      </div>
      <div>${original && !seeBoth?'<small>The note refers to the original frames. Restore the pair to see them.</small>':''}${body}</div>`;
  }
  function display(pair) {
    const prev=current;
    current=pair;
    highlight(pair);
    if(prev?.a!==pair.a || prev?.sa!==pair.sa) renderSlot('a',pair.a,pair.sa);
    if(prev?.b!==pair.b || prev?.sb!==pair.sb) renderSlot('b',pair.b,pair.sb);
    if(prev!==pair){renderReview(pair);drawNotes(pair)}
    hold.textContent=pinned?'Release A':'Hold A';
    hold.setAttribute('aria-pressed',pinned);
    c('.wl-pin').textContent=pinned?'Choose a different B ↑':'Hold A and choose B ↑';
  }
  function commit(pair,keep=pinned) {
    clearTimeout(hoverTimer);
    committed=pair;pinned=keep;
    const target=pinned?pair.b:pair.a;
    if(tiles.has(target.i))moveTo(visible.indexOf(target));
    display(pair);
  }
  function goPair(keyboard=false) {
    if(keyboard) compare.focus({preventScroll:true});
    compare.scrollIntoView({block:'start'});
  }
  function goSheet() {
    locked=false;
    c('.wl-controls').scrollIntoView({block:'start'});
    grid.children[focusIndex]?.focus({preventScroll:true});
  }
  function clipNote(f,t,note) {
    const v=time(f,t);
    return str(note)?(v===null?'':clock(v)+'  ')+str(note)+(v===null?'':'\n'+absolute(f,v)):'';
  }
  function describe(k,f,s) {
    const d=device(f,s), m=f.music;
    const sound=clipNote(f,m.t,[m.sound,m.note].map(str).filter(Boolean).join(' — '));
    const listener=str(m.fan?.text) && view==='sound'?
      [str(m.fan.title),str(m.fan.text),str(m.fan.attribution),https(m.fan.url)].filter(Boolean).join('\n'):'';
    const refs=f.reading.filter(([,u])=>!listener.includes(u)).map(([l,u])=>l+'\n'+u);
    const picture=[
      s?clipNote(f,s.t,s.label||'Selected frame'):('Text only · No preview frame\n'+absolute(f)),
      str(f.visual.aesthetic),
      d?clipNote(f,d.t,[d.term,d.observation,d.effect].map(str).filter(Boolean).join(' — ')):'',
      str(d?.alternative)?['Compare with '+d.alternative,str(d.difference)].filter(Boolean).join(' — '):'',
    ].filter(Boolean).join('\n');
    const listening=[sound,str(m.basis),listener].filter(Boolean).join('\n');
    const focus=str(f.visual.spend);
    const sections={look:picture,sound:listening,spend:focus};
    return [
      k+'   '+f.title+' · '+f.year+(f.jp && f.jp!==f.title?'\n'+f.jp:''),
      ...uniq([view,'look','sound','spend']).map(name=>sections[name]?
        ({look:'Picture',sound:'Sound',spend:'Where the detail matters'})[name]+'\n'+sections[name]:''),
      refs.length?'Further reading\n'+refs.join('\n'):''
    ].filter(Boolean).join('\n\n');
  }
  function exportPair({a,b,sa,sb}) {
    const common=shared(a,b).slice(0,4);
    const jump=editorial(a,b)?[a.pair.title,a.pair.text,
      time(a,a.pair.here)!==null?absolute(a,a.pair.here):'',
      time(b,a.pair.there)!==null?absolute(b,a.pair.there):''].filter(Boolean).join('\n'):
      common.length?'Shared motifs and techniques · '+common.join(' / '):'';
    const focus=facet(), selected=focus?['Viewed through '+focus.name,
      matchingLine(a)?'A · '+matchingLine(a):'',matchingLine(b)?'B · '+matchingLine(b):''].filter(Boolean).join('\n'):'';
    return ['Strange Signals · バーバパパ\n'+a.title+'  ×  '+b.title,selected,jump,
      describe('A',a,sa),describe('B',b,sb)
    ].filter(Boolean).join('\n\n');
  }
  function tile(e) {return e.target.closest('[data-wl-id]')}
  function rowFor(el){return byI.get(+el.dataset.wlId)}
  grid.addEventListener('pointerover',e=>{
    const t=tile(e);
    if (!t || e.pointerType!=='mouse' || locked || t.contains(e.relatedTarget))return;
    clearTimeout(hoverTimer);
    hoverTimer=setTimeout(()=>display(choice(rowFor(t))),65);
  });
  grid.addEventListener('pointerleave',()=>{
    clearTimeout(hoverTimer);locked=false;
    if(current!==committed && !grid.contains(document.activeElement))display(committed);
  });
  grid.addEventListener('focusin',e=>{
    const t=tile(e);
    if(!t || locked) return;
    clearTimeout(hoverTimer);
    moveTo(visible.indexOf(rowFor(t)));
    display(choice(rowFor(t)));
  });
  grid.addEventListener('focusout',e=>{
    if(grid.contains(e.relatedTarget))return;
    clearTimeout(hoverTimer);
    if (current!==committed)display(committed);
  });
  grid.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||!tile(e))return;
    const cols=getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length;
    const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols,Home:-visible.length,End:visible.length}[e.key];
    if(typeof step!=='number')return;
    e.preventDefault();locked=false;
    moveTo(Math.max(0,Math.min(visible.length-1,focusIndex+step)));
    grid.children[focusIndex].focus();
  });
  filter.addEventListener('change',()=>{
    view=soundFacet(facet())?'sound':'look';
    updateTiles(true);
    drawNotes(committed);
  });
  order.addEventListener('click',()=>{reverse=!reverse;updateTiles()});
  host.addEventListener('click',e=>{
    const target=e.target.closest('button');
    if(!target || target.hasAttribute('data-film'))return;
    const d=target.dataset;
    if(d.wlId!==undefined){
      locked=true;commit(choice(rowFor(target)));
      goPair(e.detail===0);return;
    }
    if(d.wlShot){
      const k=d.wlShot,f=committed[k],s=f.frames[+d.index];
      if(!s)return;
      commit({...committed,['s'+k]:s});
      c('[data-wl-shot="'+k+'"][data-index="'+d.index+'"]').focus({preventScroll:true});
      if(target.classList.contains('wl-jump'))goPair();
      return;
    }
    if(d.wlView){view=d.wlView;drawNotes(committed);return}
    if(d.wlGo==='pair'){goPair(true);return}
    if(d.wlGo==='grid'){goSheet();return}
    if(target===hold) {
      commit(pinned?duo(committed.a):committed,!pinned);
      return;
    }
    if(target.matches('.wl-pin')){commit(committed,true);goSheet();return}
    if(target.matches('.wl-copy')){copyText(exportPair(committed));return}
    if(target.matches('.wl-follow') || d.wlReset!==undefined || d.wlOther!==undefined){
      const {a,b,sa}=committed;
      if(d.wlOther!==undefined){
        const other=byI.get(+d.wlOther);
        commit(duo(a,other,sa,frameAtFilter(other)),true);
      }
      else {
        if(filter.value!==''){filter.value='';updateTiles()}
        commit(duo(d.wlReset!==undefined?a:b),false);
      }
      if (!tiles.has(committed.a.i) || pinned && !tiles.has(committed.b.i)){filter.value='';updateTiles()}
      goPair(true);
    }
  });
  committed=duo(byI.get(35)||all[0]);
  updateTiles();
};

