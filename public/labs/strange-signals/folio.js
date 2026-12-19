/* The reader shares search, playback and navigation with Strange Signals.
   Only the open film is mounted. All reference data is untrusted plain text. */
window.installFolio = () => {
  if (document.getElementById('filmreader')) return;
  const rows = Array.isArray(window.folios) ? window.folios : [];
  const list = x => Array.isArray(x) ? x : [];
  const text = x => typeof x === 'string' ? x.trim() : '';
  const strings = arr => [...new Set(list(arr).map(text).filter(Boolean))];
  const pairs = arr => list(arr).filter(Array.isArray);
  const isId = x => /^[\w-]{11}$/.test(text(x));
  const dateLabel = raw => {
    const m = String(raw || '').match(/^(\d{4})-?(\d{2})-?(\d{2})$/);
    if (!m) return '';
    const iso = m.slice(1).join('-');
    const d = new Date(iso+'T00:00:00Z');
    if (!Number.isFinite(+d) || d.toISOString().slice(0,10) !== iso) return '';
    return `<time datetime="${iso}">${d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})}</time>`;
  };
  function https(raw) {
    try {
      const u = new URL(text(raw));
      return u.protocol === 'https:' && !u.username && !u.password ? u.href : '';
    } catch { return '' }
  }
  function source(key) {
    if (!/^[\w-]+$/.test(text(key))) return '';
    const inline = window.plates?.[key];
    return typeof inline === 'string' && inline.startsWith('data:image/webp;base64,') ? inline : (window.assetRoot||'')+'stills/'+key+'.webp';
  }
  const films = new Map();
  const ordered = [];
  for (const row of rows) {
    const id = text(row?.id);
    if (!isId(id) || films.has(id)) continue;
    const title = text(row.title) || text(row.jp) || 'Untitled film';
    const jp = text(row.jp), hook = text(row.hook);
    const n = Number(row.duration);
    const duration = Number.isSafeInteger(n) && n > 0 ? n : 0;
    const used = new Set();
    const shots = [];
    list(row.shots).forEach((pair,j) => {
      const t = pair?.[0];
      if (!Array.isArray(pair) || !Number.isInteger(t) || t<0 || (duration && t>=duration) || used.has(t)) return;
      used.add(t);
      shots.push({ t, label:text(pair[1]), src:source(list(row.plates)[j]) });
    });
    shots.sort((a,b)=>a.t-b.t);
    const story = pairs(row.body).map(([h,p])=>[text(h),text(p)]).filter(([,p])=>p);
    const tags = strings(row.tags);
    const i = Number.isSafeInteger(row.i) && row.i >= 0 ? row.i : ordered.length;
    const film = {id,i,title,jp,hook,duration,shots,story,tags,date:dateLabel(row.date),
      links:pairs(row.links), evidence:strings(row.evidence), related:strings(row.related)};
    films.set(id,film);
    ordered.push(film);
  }
  if (!ordered.length) return;
  ordered.sort((a,b)=>a.i-b.i);
  for (const f of ordered) {
    items.push(['video-'+f.id, 'Film · '+f.title,
      [f.jp,f.hook,JSON.stringify(rows.find(r=>r.id===f.id)?.visual||{}),JSON.stringify(rows.find(r=>r.id===f.id)?.music||{}),...f.tags,...f.story.flat(),...f.shots.map(x=>x.label)].join(' ')]);
  }
  const route = /^video-([\w-]{11})(?:~([tp])(\d+))?$/;
  const key = f => 'video-'+f.id;
  const originalTitle = 'Strange Signals • The worlds of Barbapapa';
  const reader = document.createElement('article');
  reader.id='filmreader';
  reader.hidden=true;
  reader.tabIndex=-1;
  reader.setAttribute('aria-labelledby','fr-title');
  $('#top').prepend(reader);
  const q = sel => $(sel,reader);
  const qa = sel => $$(sel,reader);
  let active = null, scene = 0;
  const cueLength = (f,t) => f.duration ? Math.min(15,f.duration-t) : 15;
  const play = (f,t) => clickplay(f.id,t,cueLength(f,t));
  function fromArchive(id) {
    const href = window.signalFavorites?.back?.(id);
    return href==='#tape-'+id ? href : '#archive';
  }
  function writeParagraphs(f,raw) {
    // Recognize times in the article without trusting author-supplied markup.
    return raw.split(/\r?\n+/).map(text).filter(Boolean).map(p=>
      '<p>'+esc(p).replace(/\b(?:(\d{1,2}):)?(\d{1,2}):([0-5]\d)\b/g,(whole,h,m,s)=>{
        const t = (+h||0)*3600 + (+m)*60 + (+s);
        return f.duration && t<f.duration && (!h||+m<60)
          ? `<button class="fr-time" ${play(f,t)} aria-label="Play from ${clock(t)}">▶ ${whole}</button>` : whole;
      })+'</p>').join('');
  }
  function filmNav(f,direction,compact) {
    if (ordered.length<2 || (compact && ordered.length===2 && direction<0)) return '';
    const next = direction===1;
    const i = (ordered.indexOf(f)+direction+ordered.length)%ordered.length;
    const dest = ordered[i];
    const label = next ? 'Next →' : '← Previous';
    return `<a class="fr-jump" rel="${next?'next':'prev'}" href="#${key(dest)}" aria-label="${next?'Next':'Previous'} film, ${esc(dest.title)}" title="${esc(dest.title)}"><span class="mono">${label}</span>${compact?'':`<strong>${esc(dest.title)}</strong>`}</a>`;
  }
  function guideLinks(f) {
    const k = Object.keys(movies).find(n=>movies[n][0]===f.id);
    const parts = [];
    if (k && $('.filmnav a[href="#film-'+k+'"]')) parts.push(`<a href="#film-${k}">Extended reading ↗</a>`);
    if (k && window.signalLanguage?.looks?.[k]) parts.push(`<a href="#look-${k}">Visual vocabulary ↗</a>`);
    const episode = $('#connections [data-film="'+f.id+'"]')?.closest('article[id^="nyori-"]');
    if (episode) parts.push(`<a href="#${esc(episode.id)}">The connecting story ↗</a>`);
    return parts.length ? `<div class="fr-guide">${parts.join('')}</div>` : '';
  }
  function monitor(f) {
    if (!f.shots.length) return '';
    const count=f.shots.length;
    return `<section class="fr-screen" aria-label="A scene at a time">
      <div class="fr-onair mono"><span><b class="fr-bars" aria-hidden="true"></b> Scene <span data-counter></span> / ${pad(count)}</span>
        ${count>1?'<span><button data-step="-1" aria-label="Previous scene">←</button><button data-step="1" aria-label="Next scene">→</button></span>':''}
      </div>
      <div class="fr-stage"></div>
      <div class="fr-caption" role="status" aria-atomic="true"></div>
      ${count>1?`<div class="fr-strip" role="group" aria-label="Preview a scene. Use the left and right arrow keys." style="--frames:${Math.min(count,5)}">
        ${f.shots.map((s,j)=>`<button data-pick="${j}" aria-label="Preview ${clock(s.t)}. ${esc(s.label)}" title="${esc(s.label)}">
          ${s.src?`<img loading="lazy" width="160" height="90" src="${esc(s.src)}" alt="">`:''}
          <span>${clock(s.t)}</span></button>`).join('')}
      </div>`:''}
      <div class="fr-scene-tools"><button class="mono" data-copy="cue">Copy scene link ↗</button>
      ${count>1?`<button class="mono" data-list aria-expanded="false" aria-controls="fr-cues">All ${count} cues +</button>`:''}</div>
      <div id="fr-cues" hidden>${f.shots.map(s=>`<button ${play(f,s.t)}><span class="mono">▶ ${clock(s.t)}</span> ${esc(s.label)}</button>`).join('')}</div>
    </section>`;
  }
  function pick(n,focus=false) {
    const shots = active.shots;
    if (!shots.length) return;
    scene = (n+shots.length)%shots.length;
    const s=shots[scene];
    q('[data-counter]').textContent=pad(scene+1);
    const stage = q('.fr-stage');
    stage.innerHTML=`<button class="fr-play${s.src?'':' fr-audio'}" ${play(active,s.t)} aria-label="Play from ${clock(s.t)}. ${esc(s.label)}">
      ${s.src?`<img src="${esc(s.src)}" width="320" height="180" alt="${esc(s.label)}">`:''}
      <span class="mono">▶ ${clock(s.t)} &nbsp; +${cueLength(active,s.t)}s</span>
    </button>`;
    q('.fr-caption').textContent=s.label;
    qa('[data-pick]').forEach((button,j)=>{
      const current = scene===j;
      button.setAttribute('aria-pressed',String(current));
      button.tabIndex=current?0:-1;
      if (current) {
        if (focus) button.focus({preventScroll:true});
        const strip = button.parentElement;
        const rect = button.getBoundingClientRect(), track = strip.getBoundingClientRect();
        if (rect.left<track.left || rect.right>track.right) strip.scrollLeft+=rect.left-track.left+(rect.width-track.width)/2;
      }
    });
  }
  function sources(f) {
    const base = yt(f.id);
    const seen = new Set([base,base.split('&')[0]]);
    const links = [ext(base,'Original upload & description')];
    for (const [label,url] of f.links) {
      const safe=https(url);
      if (!safe || seen.has(safe)) continue;
      links.push(ext(safe,text(label)||new URL(safe).hostname));
      seen.add(safe);
    }
    return `<section class="fr-sources">
      <h2 class="mono">Sources &amp; notes</h2>
      ${f.evidence.length?`<ul>${f.evidence.map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`:''}
      <div>${links.join('')}</div>
    </section>`;
  }
  function related(f) {
    const others = f.related.map(id=>films.get(id)).filter(other=>other && other!==f);
    if (!others.length) return '';
    return `<section class="fr-related"><h2>Related <i>films</i></h2>
      <div>${others.map(other=>{
        const src = other.shots.find(s=>s.src)?.src;
        return `<a href="#${key(other)}">${src?`<img loading="lazy" src="${esc(src)}" width="160" height="90" alt="">`:''}
          <span>${other.duration?`<span class="mono">${clock(other.duration)}</span>`:''}${esc(other.title)} ↗</span></a>`;
      }).join('')}</div></section>`;
  }
  function render(f) {
    const pos = ordered.length-ordered.indexOf(f);
    const field = [f.date,f.duration?clock(f.duration):''].filter(Boolean).join(' · ');
    const channel = String(pos).padStart(String(ordered.length).length,'0');
    const saved = window.signalFavorites?.toggle ? '<button class="tiny" data-save></button>' : '';
    const back = `<a class="mono fr-return" href="${fromArchive(f.id)}">← Film archive</a>`;
    const routeSource=window.signalRouteFor?.(f.id);
    const routeBack=routeSource ? `<a class="mono fr-route" href="${esc(routeSource.url)}" title="${esc(routeSource.title)}">← Back to this route</a>` : '';
    reader.innerHTML=`<div class="wrap fr-wrap">
      <div class="fr-toolbar">
        ${routeBack||back}<span class="mono fr-pos">No. ${channel}</span>
        <div>${filmNav(f,-1,true)}${filmNav(f,1,true)}</div>
      </div>
      <div class="fr-sheet${f.shots.length?'':' fr-text'}">
        <header class="fr-head">
          <div class="fr-meta mono"><span>Barbapapa</span> ${field}</div>${window.filmChips?.(f.i)||''}
          <h1 id="fr-title" class="${f.title.length>55?'fr-long':''}">${esc(f.title)}</h1>
          ${f.jp && f.jp!==f.title?`<div lang="ja" class="fr-jp">${esc(f.jp)}</div>`:''}
          ${f.hook?`<p class="fr-intro">${esc(f.hook)}</p>`:''}
          <div class="flow fr-actions">
            <button class="btn hot" ${clickplay(f.id,0,0)}>▶ Full film</button>
            ${saved}<button class="tiny" data-copy="film">Copy link</button>
          </div>
          ${guideLinks(f)}
        </header>
        ${f.shots.length?`<div class="fr-viewer">${monitor(f)}</div>`:''}
        <div class="fr-essay">${window.filmProof?.(f.i)||''}
          ${f.story.map(([h,p],j)=>`<section data-pass="${j+1}" tabindex="-1">
            ${h?`<h2><a href="#${key(f)}~p${j+1}">${esc(h)} <span aria-hidden="true">#</span></a></h2>`:''}
            ${writeParagraphs(f,p)}
          </section>`).join('')}
          ${f.tags.length?`<div class="fr-tags">${f.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`:''}
          ${sources(f)}
        </div>
      </div>
      ${window.filmPair?.(f.i)||''}${related(f)}
      <div class="fr-end">${filmNav(f,-1,false)}<a href="#${key(f)}" class="mono">↑ Top</a>${filmNav(f,1,false)}</div>
      <div class="fr-foot">${routeBack}${back}<a class="mono" href="#desk">Meet the creator ↗</a></div>
    </div>`;
    syncSaved();window.bindProof?.(f.i);
  }
  function syncSaved() {
    if (!active) return;
    const btn=q('[data-save]');
    if (btn) {
      const saved=!!window.signalFavorites.has(active.id);
      btn.textContent = saved?'★ Saved':'☆ Save';
      btn.setAttribute('aria-pressed',String(saved));
    }
    qa('.fr-return').forEach(a=>a.setAttribute('href',fromArchive(active.id)));
  }
  addEventListener('signal-favorites',syncSaved);
  reader.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if (!button || !active) return;
    const data=button.dataset;
    if (data.pick!==undefined) pick(+data.pick,true);
    if (data.step) pick(scene+Number(data.step));
    if (data.save!==undefined) {
      window.signalFavorites?.toggle(active.id);
      syncSaved();
    }
    if (data.copy) {
      const id = key(active)+(data.copy==='cue'?'~t'+active.shots[scene].t:'');
      const local = location.protocol==='file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
      const base = 'https://aaronorelup.com/labs/strange-signals/films/'+rows.find(r=>r.id===active.id).slug+'/';
      copyText(base+(data.copy==='cue'?'#'+id:''));
    }
    if (data.list!==undefined) {
      const cues=q('#fr-cues');
      cues.hidden=!cues.hidden;
      button.setAttribute('aria-expanded',String(!cues.hidden));
      button.textContent=(cues.hidden?'All '+active.shots.length+' cues +':'Hide cues −');
      q('.fr-screen').classList.toggle('fr-expanded',!cues.hidden);
    }
  });
  reader.addEventListener('keydown',event=>{
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !active || !event.target.closest('[data-pick]')) return;
    const moves = {ArrowRight:scene+1,ArrowLeft:scene-1,Home:0,End:active.shots.length-1};
    if (Object.hasOwn(moves,event.key)) { event.preventDefault();pick(moves[event.key],true) }
  });
  reader.addEventListener('error',event=>{
    const image=event.target;
    if (image.tagName==='IMG') {
      image.closest('.fr-play')?.classList.add('fr-audio');
      image.remove();
    }
  },true);
  function leave() {
    if (!active) return;
    active=null;
    document.body.classList.remove('fr-reading');
    reader.hidden=true;
    reader.replaceChildren();
    document.title=originalTitle;
    if (!location.hash) scrollTo(0,0);
  }
  // This listener is registered before app.js installs land(). Unhide chapters
  // first so native anchors and the guide's own deep routes scroll correctly.
  addEventListener('hashchange',()=>{
    const m=location.hash.slice(1).match(route);
    if (!m || !films.has(m[1])) leave();
  });
  const before=window.goDeep;
  window.goDeep = path => {
    const m=path.match(route);
    const f=m && films.get(m[1]);
    if (!f) {
      leave();
      if (path.startsWith('video-')) {
        $('#archive')?.scrollIntoView();
        toast('This film isn’t in this edition. Try the archive.');
      } else before?.(path);
      return;
    }
    if (pop.open) closeBox();
    if (active!==f) {
      active=f;
      scene=0;
      render(f);
    }
    reader.hidden=false;
    document.body.classList.add('fr-reading');
    document.title=f.title+' · Strange Signals';
    const target=m[2]==='p' && q('[data-pass="'+Number(m[3])+'"]');
    if (m[2]==='t') {
      const index=f.shots.findIndex(s=>s.t===Number(m[3]));
      scene=index>=0?index:0;
    }
    if (f.shots.length) pick(scene);
    const start=target || (m[2]==='t' && q('.fr-play')) || reader;
    start.focus({preventScroll:true});
    (start===reader ? reader : target || q('.fr-screen')).scrollIntoView({block:'start',behavior:'instant'});
    if (typeof mark==='function') mark();
  };
};
