// Loaded before app.js. The guide calls this after installing the pairing desk.
window.installSynthesis = function () {
  'use strict';
  const atlas = window.signalAtlas;
  const chaptersNode = document.querySelector('#top > #chapters');
  if (!atlas || !chaptersNode || document.getElementById('synthesis')) return;
  const list = v => Array.isArray(v) ? v : [];
  const str = v => typeof v === 'string' ? v : '';
  const e = v => esc(str(v));
  const films = new Map(list(window.folios)
    .filter(f => Number.isSafeInteger(f?.i) && /^[\w-]{11}$/.test(str(f.id)))
    .map(f => [f.i, f]));
  const publicNumber=new Map([...films.keys()].sort((a,b)=>a-b).map((id,n)=>[id,String(films.size-n).padStart(3,'0')]));
  const title = i => str(films.get(i)?.title) || str(films.get(i)?.jp) || 'Untitled film';
  const findings = list(atlas.findings).filter(f => /^[\w-]+$/.test(str(f?.id)) && Array.isArray(f.examples));
  const routes = list(atlas.routes).filter(r => Array.isArray(r?.films));
  const essay = Object.entries(atlas.overview || {}).filter(([,p]) => str(p));
  const announce = message => toast(message);
  function shot(c) {
    if (!Number.isSafeInteger(c?.t) || c.t < 0) return -1;
    return list(films.get(c.i)?.shots).findIndex(s => Array.isArray(s) && s[0] === c.t);
  }
  function cueUrl(c) {
    return shot(c) < 0 ? '' : '#video-' + films.get(c.i).id + '~t' + c.t;
  }
  function frame(f, j, alt = '') {
    const key = str(f?.plates?.[j]);
    if (j < 0 || !/^[\w-]+$/.test(key)) return '';
    const src = window.plates?.[key] || (window.assetRoot || '') + 'stills/' + key + '.webp';
    return `<img loading="lazy" decoding="async" src="${e(src)}" alt="${e(alt)}">`;
  }
  function prose(raw) {
    return e(raw).replace(/\[(\d+)\]/g, (token,n) => {
      const f = films.get(+n);
      return f ? `<a href="#video-${f.id}" title="${e(title(f.i))}" aria-label="Read about ${e(title(f.i))}">[No. ${publicNumber.get(f.i)}]</a>` : token;
    });
  }
  const shelfKey = 'strange-signals.ideas.v1';
  const bySlug = new Map(findings.map(item => [item.id, item]));
  const saved = new Set();
  let persistent = true;
  try {
    const stored = JSON.parse(localStorage.getItem(shelfKey) || '[]');
    if (Array.isArray(stored)) {
      for (const id of stored) if (bySlug.has(id)) saved.add(id);
    }
  } catch { persistent = false; }

  function toggle(id) {
    if (!bySlug.has(id)) return;
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    try {
      localStorage.setItem(shelfKey, JSON.stringify([...saved]));
      persistent = true;
    } catch { persistent = false; }
    return saved.has(id);
  }

  function copyNotes() {
    if (!saved.size) return;
    const guide = 'https://aaronorelup.com/labs/strange-signals/';
    function example(label, cue) {
      if (!cue) return '';
      const hash = cueUrl(cue);
      if (!hash) return '';
      const film = window.folios.find(f => f.i === cue.i);
      const source = film && /^[\w-]{11}$/.test(film.id) && Number.isInteger(cue.t)
        ? '\nhttps://www.youtube.com/watch?v=' + film.id + '&t=' + cue.t + 's' : '';
      return label + ' · ' + title(cue.i) + ' · ' + clock(cue.t) + '\n' +
        (cue.detail || '') + '\n' + guide + hash + source;
    }
    const notes = [...saved].map(id => {
      const idea = bySlug.get(id);
      return [
        idea.title + '\n' + guide + '#idea-' + encodeURIComponent(id),
        idea.summary,
        ...idea.examples.map((cue, n) => example('Example ' + (n + 1), cue)),
        example('Counterexample', idea.counter),
        idea.objection && 'A challenge to this reading\n' + idea.objection,
        idea.insight && 'For my project\n' + idea.insight
      ].filter(Boolean).join('\n\n');
    });
    return copyText('Strange Signals · Notes on Barbapapa (@ajotto)\n\n' +
      notes.join('\n\n———\n\n'));
  }

  function download(kind) {
    const data = kind === 'brief' ? atlas.brief : { ...atlas, folios: window.folios };
    if (!data) return announce('This file is unavailable.');
    try {
      const blob = new Blob([JSON.stringify(data)], {type: 'application/json'});
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = kind === 'brief' ? 'strange-signals-brief.json' : 'strange-signals-catalog.json';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch { announce('This browser could not save the JSON file.'); }
  }
  const root = document.createElement('section');
  root.className = 'wrap';
  root.id = 'synthesis';
  root.setAttribute('aria-label', 'Follow a feeling');
  const tabs = {findings:'Ideas', routes:'Routes', overview:'Overview', collection:'Collection'};
  let current = 0;
  const first = findings[0];
  const reel = list(first?.examples).slice(0,2).map(c => frame(films.get(c?.i),shot(c))).join('');
  root.innerHTML = `
    <div class="sy-bar">
      <a class="sy-brand" href="#findings"><span class="sy-reel">${reel}</span><strong>Follow a feeling</strong> ↓</a>
      <nav class="sy-tabs" aria-label="Explore films">${Object.entries(tabs).map(([k,t]) =>
        `<a href="#${k}">${t}</a>`).join('')}</nav>
      <nav class="sy-jumps" aria-label="More from the guide"><a href="#counterpoint">Play the flask demo</a><a href="#archive">Archive</a>
      <a href="#wall">Pairing desk</a><a href="#community">Community</a><a href="#connections">Connections</a></nav>
    </div>
    <div class="sy-panel" hidden>
      <button class="sy-close" data-sy="close">Close ×</button>
      <div class="sy-view" role="region" tabindex="-1"></div>
      <section class="sy-test" hidden>
        <details><summary>How two blind prompts led to this study</summary>
        <p>Two independent attempts put a singing flask in motion. The first prompt asked for the music to change with possession. It got two musical styles and a remarkably precise ballroom pivot, right down to a run that lasts two frames.</p>
        <p>The second specified exactly when a hand counts as touching the flask. In that version the heel, ribs and chin settled in sequence after a catch. Below, the desk hides the feet. Watch the elbows dip and the flask rebound. Switch between touch and proximity to hear what happens to a near miss.</p></details>
        <div id="counterpoint"></div>
      </section>
    </div>`;
  chaptersNode.before(root);
  const one = s => root.querySelector(s);
  const panel = one('.sy-panel'), view = one('.sy-view'), test = one('.sy-test');
  const count = () => { one('.sy-tabs [href="#collection"]').textContent = 'Collection (' + saved.size + ')'; };
  count();
  root.addEventListener('error', ev => {
    if (ev.target.matches('.sy-play img,.sy-reel img,.sy-films img')) ev.target.remove();
  },true);
  function figure(c) {
    const f = films.get(c?.i);
    const url = cueUrl(c);
    if (!f) return '';
    const j = shot(c);
    return `<figure>${url ? `<button class="sy-play" ${clickplay(f.id,c.t)}
      aria-label="Play ${e(title(f.i))} at ${clock(c.t)}. ${e(f.shots[j][1])}">
      ${frame(f,j,f.shots[j][1])}<span>▶ &nbsp;${clock(c.t)}</span></button>` : ''}
      <figcaption><a href="${url || '#video-'+f.id}">${e(title(f.i))} →</a>
      <p>${prose(c.detail)}</p></figcaption></figure>`;
  }
  const ideaUrl = n => '#idea-' + findings[(n + findings.length) % findings.length].id;
  const saveLabel = id => saved.has(id) ? 'Saved' : '+ Save idea';
  function comparison() {
    const f = findings[current];
    if (!f) return '<h2>Ideas</h2><a href="#routes">Explore the films by route →</a>';
    return `<div class="sy-tools">
      <a aria-label="Previous idea" href="${ideaUrl(current-1)}">←</a>
      <select aria-label="Choose an idea">${findings.map((x,i) =>
        `<option value="${i}" ${i===current?'selected':''}>${pad(i+1)} · ${e(x.title)}</option>`).join('')}</select>
      <a aria-label="Next idea" href="${ideaUrl(current+1)}">→</a>
      <button class="sy-save" data-sy="save" aria-pressed="${saved.has(f.id)}">${saveLabel(f.id)}</button></div>
      <article class="sy-idea"><span class="sy-kicker">Our reading · ${e(f.topic)} &nbsp; / &nbsp; ${current+1} of ${findings.length}</span>
      <h2>${e(f.title)}</h2><p class="sy-lead">${prose(f.summary)}</p>
      ${f.id==='late-wrist'?`<div class="sy-actions"><a href="#don">Watch the movement study →</a><button ${clickplay('don',46,15)}>▶ The full gesture · 0:46</button></div>`:f.id==='who-has-the-ball'?'<div class="sy-actions"><a href="#sound">Hear the music change hands →</a></div>':''}
      <div class="sy-pair">${f.examples.slice(0,2).map(figure).join('')}</div>
      <div class="sy-counter">${figure(f.counter)}<div><h3>Where this reading gets tricky</h3><p>${prose(f.objection)}</p></div></div>
      <div class="sy-insight"><h3>Try it in your work</h3><p>${prose(f.insight)}</p></div>
      <div class="sy-actions"><button data-sy="save" aria-pressed="${saved.has(f.id)}">${saveLabel(f.id)}</button>
      <a href="#collection">My collection</a><a href="${ideaUrl(current+1)}">Next idea →</a></div></article>`;
  }
  function routeList() {
    return `<h2>Choose a route</h2><p class="sy-lead">Start with a mood. Open a film for the story, the music and a closer look at individual shots.</p>` +
      routes.map((r,n) => `<details class="sy-route" data-route="${pad(n+1)}"><summary><span class="sy-kicker">${pad(n+1)}</span>
      <strong>${e(r.title)}</strong></summary><p>${prose(r.why)}</p><div class="sy-films"></div></details>`).join('');
  }
  function collection() {
    return `<h2>My collection</h2><p class="sy-lead">${saved.size ?
      'Copy your ideas, including the scenes that challenge them and links to the exact moments in each film.' :
      'Find a move you’d like to borrow for a song, a drawing or a story? Choose “Save idea” to keep the scenes together here.'}</p>
      <div class="sy-actions">${saved.size ? '<button data-sy="copy">Copy notes with links</button>' : ''}<a href="#findings">Browse ideas →</a></div>
      <p>${persistent?'Saved in this browser.':'Storage unavailable. Your collection lasts until you reload.'}</p>
      <div class="sy-list">${[...saved].map(id => {
        const f = bySlug.get(id);
        return `<article><div><a href="#idea-${id}">${e(f.title)} →</a><p>${prose(f.insight)}</p></div>
        <button data-sy="remove" data-id="${id}" aria-label="Remove ${e(f.title)}">Remove</button></article>`;
      }).join('')}</div>
      <h3>Take the research with you</h3>
      <p>Keep the guide as a single web page, or take the evidence library with 109 film essays, 526 stills and 14 viewing routes. Video playback needs an internet connection.</p>
      <div class="sy-actions">
        <a href="https://aaronorelup.com/labs/strange-signals/downloads/strange-signals.html" download="Strange Signals.html">Standalone guide ↓ HTML</a>
        <a href="https://aaronorelup.com/labs/strange-signals/downloads/strange-signals-library.zip" download="Strange Signals - Agent Library.zip">Evidence library ↓ ZIP</a>
      </div>
      <p>For an AI assistant, save a compact brief or the full catalog of films, shots and ideas. These two files work offline.</p>
      <div class="sy-actions"><button data-sy="brief">Agent brief ↓ JSON</button>
      <button data-sy="catalog">Full catalog ↓ JSON</button></div>`;
  }
  const render = {
    findings: comparison, routes: routeList, collection,
    overview: () => '<h2>Overview</h2><div class="sy-essay">' +
      essay.map(([h,p]) => `<h3>${e(h)}</h3><p>${prose(p)}</p>${h==='Inside the working files'?`<div class="sy-actions"><a href="#inside-sound">See the Ableton session →</a><a href="#inside-motion">See the Blender project →</a>${ext('https://note.com/stabilityai/n/n19cb6a69f02f','Editing in AviUtl')}${ext('https://plugplus.rittor-music.co.jp/learning/interview/r-906barbapapa/','From FL Studio to Live')}</div>`:h==='Why people come back for the chorus'?`<div class="sy-actions">${ext('https://plugplus.rittor-music.co.jp/learning/interview/r-906barbapapa/','r-906 on Out of Ink')}</div>`:''}`).join('') +
      '</div><div class="sy-actions"><a href="#routes">Choose a route →</a></div>'
  };
  const before = window.goDeep;
  window.goDeep = path => {
    const idea = path.startsWith('idea-') && bySlug.get(path.slice(5));
    const number = /^route-([0-9]{2})$/.exec(path)?.[1];
    const demo = path==='counterpoint' || path==='flask';
    const tab = idea || demo ? 'findings' : number ? 'routes' : path;
    if (!Object.hasOwn(render,tab)) return before?.(path);
    if (idea) current = findings.indexOf(idea);
    root.querySelectorAll('.sy-tabs a').forEach(a => {
      if (a.hash === '#' + tab) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    panel.hidden = false;
    test.hidden = tab !== 'findings';
    view.innerHTML = render[tab]();
    view.setAttribute('aria-label',tabs[tab]);
    view.focus({preventScroll:true});
    if (number && routes[+number-1]) {
      const d=view.querySelector('[data-route="'+number+'"]');
      d.open=true;
      fillRoute(d);
      d.querySelector('summary').focus({preventScroll:true});
      d.scrollIntoView({block:'start',behavior:'instant'});
    } else if (demo) {
      const stage=one('#counterpoint');
      stage.tabIndex=-1;
      stage.focus({preventScroll:true});
      stage.scrollIntoView({block:'start',behavior:'instant'});
    } else root.scrollIntoView();
  };
  function fillRoute(d) {
    const area = d.querySelector('.sy-films');
    if (area.childElementCount) return;
    const r = routes[+d.dataset.route-1];
    area.innerHTML = r.films.filter(i => films.has(i)).map(i => {
      const f = films.get(i);
      return `<a href="#video-${f.id}">${frame(f,Math.floor(list(f.shots).length/2))}<span>${e(title(i))}</span></a>`;
    }).join('');
  }
  function rememberRoute(hash) {
    if(location.hash===hash) return;
    try { history.replaceState(null,'',hash); } catch {}
  }
  view.addEventListener('toggle',event=>{
    const d=event.target;
    if(!d.matches('.sy-route') || !view.contains(d))return;
    if(d.open) fillRoute(d);
    if(!/^#(?:routes|route-[0-9]{2})$/.test(location.hash)) return;
    const hash='#route-'+d.dataset.route;
    if(d.open) rememberRoute(hash);
    else if(location.hash===hash) rememberRoute('#routes');
  },true);
  let departure=null;
  view.addEventListener('click',event=>{
    const link=event.target.closest('.sy-films a');
    if(!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const number=link.closest('.sy-route').dataset.route;
    rememberRoute('#route-'+number);
    departure={number,id:link.hash.slice(7)};
  });
  window.signalRouteFor=id=>{
    const number=departure?.id===id ? departure.number : history.state?.signalRoute;
    departure=null;
    if(!/^[0-9]{2}$/.test(number))return;
    const r=routes[+number-1];
    if(!r?.films.some(i=>films.get(i)?.id===id))return;
    try { history.replaceState({...history.state,signalRoute:number},''); } catch {}
    return {url:'#route-'+number,title:r.title};
  };
  view.addEventListener('change',event => {
    if (event.target.matches('.sy-tools select')) location.hash = ideaUrl(+event.target.value);
  });
  root.addEventListener('click',event => {
    const b = event.target.closest('button[data-sy]');
    if (!b || test.contains(b)) return;
    const action = b.dataset.sy;
    if (action === 'close') {
      panel.hidden = true;
      one('.sy-tabs [aria-current]')?.removeAttribute('aria-current');
      history.replaceState(null,'','#synthesis');
      one('.sy-brand').focus({preventScroll:true});
      root.scrollIntoView();
    } else if (action === 'save') {
      const id = findings[current].id;
      const added = toggle(id);
      count();
      view.querySelectorAll('[data-sy="save"]').forEach(btn => {
        btn.setAttribute('aria-pressed',String(added));
        btn.textContent = saveLabel(id);
      });
      announce(added ? (persistent ? 'Saved to your collection' : 'Saved until you reload') : 'Removed from your collection');
    } else if (action === 'remove') {
      const n = [...view.querySelectorAll('[data-sy="remove"]')].indexOf(b);
      toggle(b.dataset.id);
      count();
      view.innerHTML = collection();
      (view.querySelectorAll('[data-sy="remove"]')[Math.min(n,saved.size-1)] || view.querySelector('a')).focus();
      announce('Removed from your collection');
    } else if (action === 'copy') copyNotes();
    else if (action === 'brief' || action === 'catalog') download(action);
  });
  if (typeof items !== 'undefined') {
    for (const [k,t] of Object.entries(tabs)) items.push([k,'Follow a feeling · '+t,
      k==='routes' ? routes.map(r=>str(r.title)).join(' ') : k==='overview' ? essay.map(([h])=>h).join(' ') : k==='collection' ? 'save copy download JSON brief catalog' : 'findings']);
    routes.forEach((r,n)=>items.push(['route-'+pad(n+1),'Route · '+str(r.title),str(r.why)]));
    for (const f of findings) items.push(['idea-'+f.id,'Idea · '+str(f.title),[f.topic,f.summary,f.insight].map(str).join(' ')]);
  }
  queueMicrotask(() => document.getElementById('indexer')?.addEventListener('click',() => {
    const body = document.querySelector('#pop[open] #dialogbody');
    if (body) body.insertAdjacentHTML('afterbegin','<a class="row" href="#findings"><strong>Follow a feeling</strong><span>Ideas, routes and collection ↓</span></a>');
  }));
};
