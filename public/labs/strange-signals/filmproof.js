/* Film notes are rendered only for the current route. Buttons use the guide's clip dialog. */
(() => {
  const arr = v => Array.isArray(v) ? v : [];
  const str = v => typeof v==='string' ? v.trim() : '';
  const lines = (...values) => [...new Set(values.flat().map(str).filter(Boolean))];
  const e = v => str(v).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const lookup = i => Number.isInteger(i) && arr(window.folios).find(f=>f?.i===i && /^[\w-]{11}$/.test(str(f.id)) && f.id===str(f.id));
  const title = f => str(f.title)||str(f.jp)||'Untitled film';
  const valid = (f,t) => Number.isSafeInteger(t) && t>=0 && !(f.duration>0 && t>=f.duration);
  const filmURL = (f,t) => 'https://www.youtube.com/watch?v='+f.id+(valid(f,t)?'&t='+t+'s':'');
  const route = (f,t) => '#video-'+f.id+(valid(f,t)?'~t'+t:'');
  const ext = (url,label) => `<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(label)} <span aria-hidden="true">↗</span></a>`;
  const safe = raw => {
    try {
      const url = new URL(str(raw));
      return url.protocol==='https:' && !url.username && !url.password ? url.href : '';
    } catch { return '' }
  };
  function imageURL(key) {
    if (typeof key!=='string' || !/^[\w-]+$/.test(key)) return '';
    const inline = Object.hasOwn(window.plates||{},key) && str(window.plates[key]);
    const src = inline || str(window.assetRoot)+'stills/'+key+'.webp';
    if (/^data:image\/webp;base64,[\w+/=]+$/i.test(src)) return src;
    if (/^[\w+.-]+:|^[\\/]{2}|[\u0000-\u001f]/.test(src)) return safe(src);
    return src;
  }
  function closestFrame(f,t) {
    if (!valid(f,t)) return null;
    let best=null;
    arr(f.shots).forEach((s,j)=>{
      const time=s?.[0];
      if (!Array.isArray(s) || !valid(f,time)) return;
      const key=arr(f.plates)[j], delta=Math.abs(time-t);
      if (!best || delta<best.delta) best={time,key,label:str(s[1]),delta};
    });
    return best;
  }
  function model(f) {
    const v=f.visual||{}, m=f.music||{};
    const devices=arr(v.devices).filter(d=>str(d?.term));
    const cast=arr(v.cast).filter(c=>str(c?.name));
    const art=lines(v.format,v.aesthetic,v.spend).length || devices.length;
    const fan=m.fan && (str(m.fan.text)||str(m.fan.title)||safe(m.fan.url)) ? m.fan : null;
    const seen=new Set([filmURL(f)]);
    const links=[];
    for (const pair of arr(m.links)) {
      if (!Array.isArray(pair)) continue;
      const url=safe(pair[1]);
      if (!url || seen.has(url)) continue;
      seen.add(url);
      links.push([str(pair[0])||new URL(url).hostname,url]);
    }
    const sound=lines(m.sound,m.basis,m.note,m.callback).length || links.length;
    const story=arr(f.body).filter(p=>Array.isArray(p)&&str(p[1]));
    const extras=[art&&'art',cast.length&&'cast',sound&&'sound',fan&&'voices'].filter(Boolean);
    const tabs=story.length && extras.length ? ['story',...extras] : extras;
    const c=f.connection||{}, other=lookup(c.to);
    const frames=arr(f.shots).some((s,j)=>valid(f,s?.[0]) && str(arr(f.plates)[j]));
    return {v,m,devices,cast,fan,links,tabs,c,other:other && other!==f ? other : null,frames};
  }
  function frame(f,t,name) {
    if (!valid(f,t)) return '';
    const s=closestFrame(f,t), src=s&&imageURL(s.key);
    const time=clock(t), alt=e(s?.label||name);
    const cue=clickplay(f.id,t,Math.min(15,f.duration>0?f.duration-t:15));
    return `<button type="button" class="fp-frame" ${cue} aria-label="Play ${e(title(f))} from ${time}. ${e(name)}">
      ${src?`<img width="320" height="180" loading="lazy" src="${e(src)}" alt="${alt}">`:''}
      ${src && s.delta?`<small>Still ${clock(s.time)}</small>`:''}
      <span>▶ ${time}</span></button>`;
  }
  const labels={story:'Story',art:'Art',cast:'Cast',sound:'Sound',voices:'Notes',pair:'Compare'};
  const pict = k => `<i class="fp-icon fp-i-${k}" aria-hidden="true"></i>`;
  window.filmChips = i => {
    const f=lookup(i);
    if (!f) return '';
    const {tabs,other,devices}=model(f);
    const keys=[...tabs,...(other?['pair']:[])];
    if (!keys.length) return '';
    const nav={art:devices.length?'Techniques':'Art notes',voices:'Another perspective'};
    return `<div class="fp-chips">${keys.map(k=>{
      if (k==='story') return `<a class="tiny" href="${route(f)}~p1">Read the story ↓</a>`;
      const label=nav[k]||labels[k];
      return `<button type="button" data-fp-go="${k}" title="${labels[k]}">${k==='voices'?'':pict(k)}${e(label)}</button>`;
    }).join('')}</div>`;
  };
  function artDirection(f,data) {
    const {v,devices}=data;
    const intro=lines(v.format,v.aesthetic);
    return `${devices.length?`<div class="fp-controls">
        <button type="button" data-fp-copy="notes">Copy art notes</button>
        <button type="button" data-fp-copy="prompt">Copy agent prompt</button>
        <button type="button" data-fp-preview aria-expanded="false" aria-controls="fp-preview" title="Preview agent prompt">Preview prompt</button>
      </div><div id="fp-preview" hidden></div><br>`:''}${intro.map(s=>`<div class="fp-lead">${e(s)}</div>`).join('')}
      ${str(v.spend)?`<div class="fp-spend"><b>${devices.length?'Where to spend the effort':'What the sources establish'}</b>${e(v.spend)}</div>`:''}
      ${devices.map(d=>{
        const img=frame(f,d.t,d.term);
        const compare=lines(d.alternative,d.difference).length;
        return `<div class="fp-entry${img?'':' fp-plain'}">
          ${img}
          <div class="fp-note">
            <h3>${e(d.term)}</h3>
            ${lines(d.observation,d.effect).map(s=>`<div>${e(s)}</div>`).join('')}
            ${compare && str(d.difference)?`<details><summary>${str(d.alternative)?'Compare with '+e(d.alternative):'How to tell the difference'}</summary>
              ${str(d.difference)?`<div>${e(d.difference)}</div>`:''}</details>`:compare?`<div class="fp-basis">Compare with ${e(d.alternative)}</div>`:''}
          </div>
        </div>`;
      }).join('')}
      `;
  }
  function castList(f,data) {
    return data.cast.map(c=>{
      const img=frame(f,c.t,c.name);
      return `<div class="fp-entry${img?'':' fp-plain'}">${img}
        <div class="fp-note"><h3>${e(c.name)}</h3><div>${e(c.tell)}</div></div></div>`;
    }).join('');
  }
  function soundtrack(f,data) {
    const {m,links}=data;
    const body=lines(m.note,m.basis,m.callback).filter(s=>s!==str(m.sound));
    const playable=valid(f,m.t);
    return `<div class="fp-track">
      <div class="fp-listen">${playable?`<button type="button" ${clickplay(f.id,m.t,Math.min(15,f.duration>0?f.duration-m.t:15))}>▶ Listen · ${clock(m.t)}</button>`:ext(filmURL(f),'Listen on YouTube')}<span class="wave" aria-hidden="true"></span></div>
      ${str(m.sound)?`<h3>${e(m.sound)}</h3>`:''}
      ${body.map(s=>`<div class="${s===m.basis?'fp-basis':'fp-line'}">${e(s)}</div>`).join('')}
      ${links.length?`<div class="fp-refs">${links.map(([label,u])=>ext(u,label)).join('')}</div>`:''}
    </div>`;
  }
  function perspective(f,{fan}) {
    const url=safe(fan.url);
    return `<div class="fp-fan"><span class="mono">Another perspective</span>
        ${str(fan.title)?`<h3>${e(fan.title)}</h3>`:''}
        <div>${e(fan.text)}</div>
        <div class="fp-refs">${url?ext(url,str(fan.attribution)||'Read the source'):e(fan.attribution)}</div>
      </div>`;
  }
  function storyLinks(f,{tabs,devices,v,m}) {
    const format=str(v.format),sound=str(m.sound);
    const summary=format||sound?`<dl class="fp-glance">
        ${format?`<dt>Format</dt><dd>${e(format)}</dd>`:''}
        ${sound?`<dt class="fp-audio-label">Sound</dt><dd>${e(sound)}</dd>`:''}
      </dl>`:'';
    return `${summary}<div class="fp-refs">
        <a class="tiny" href="${route(f)}~p1">Read on ↓</a>
        ${tabs.includes('sound')?'<button type="button" data-fp-open="sound">What to listen for ↗</button>':''}
        ${devices.length?'<button type="button" data-fp-open="art">Borrow a technique ↗</button>':''}
      </div>`;
  }
  const renderers={story:storyLinks,art:artDirection,cast:castList,sound:soundtrack,voices:perspective};
  window.filmProof = i => {
    const f=lookup(i);
    if (!f) return '';
    const data=model(f), {tabs,frames}=data;
    const limit=frames?'':`<div class="fp-limit"><b>No verified stills</b>${[41,84,85].includes(i)?
      'YouTube limits access by age. These notes draw on the public listing and fan accounts.':'The available sources do not include pictures of this film.'}
      ${ext(filmURL(f),'Original listing')}</div>`;
    if (!tabs.length) return limit;
    return `<div class="fp-proof" role="region" aria-label="Film details">
      ${limit}
      <div class="fp-tabs" role="tablist" aria-label="Explore this film">
        ${tabs.map((k,n)=>`<button id="fp-tab-${k}" role="tab" type="button" data-fp-tab="${k}" aria-controls="fp-panel-${k}" aria-selected="${!n}" tabindex="${n?-1:0}">
          ${labels[k]}</button>`).join('')}
      </div>
      ${tabs.map((k,n)=>`<div id="fp-panel-${k}" class="fp-panel" role="tabpanel" tabindex="0" aria-labelledby="fp-tab-${k}" ${n?'hidden':''}>
        ${renderers[k](f,data)}</div>`).join('')}
    </div>`;
  };
  function pairSide(f,t,left) {
    const shot=closestFrame(f,t);
    const name=title(f), id=route(f,shot?.time);
    const scene=frame(f,t,name);
    return `<div class="fp-side">
      <div class="fp-label mono"><b>${left?'A':'B'}</b> ${left?'This film':'Alongside'}</div>
      ${scene||`<a class="fp-absent" href="${id}">No verified frame · Read the account ↗</a>`}
      <a class="fp-title" href="${id}">${e(name)} <span aria-hidden="true">↗</span></a>
    </div>`;
  }
  window.filmPair = i => {
    const f=lookup(i);
    if (!f) return '';
    const {c,other}=model(f);
    if (!other) return '';
    const kind=str(c.kind)==='Theory'?'A theory':str(c.kind);
    return `<section aria-labelledby="fp-match" class="fp-pair" tabindex="-1">
      <div class="fp-between">
        <div class="mono">Side by side ${kind?' / '+e(kind):''}</div>
        <h2 id="fp-match">${e(c.title)||'Two films in conversation'}</h2>
        <p>${e(c.text)}</p>
      </div>
      <div class="fp-diptych">${pairSide(f,c.here,true)}${pairSide(other,c.there,false)}</div>
    </section>`;
  };
  function notes(f,asPrompt) {
    const {v,devices}=model(f);
    const intro=asPrompt?'Apply the techniques below to an original scene in my project. Keep my cast, setting and tone. Treat the examples as references for how the scene should feel.':title(f)+' · Art direction';
    const style=lines(v.format,v.aesthetic).join('\n');
    const brief=devices.map((d,n)=>{
      const name=(n+1)+'. '+d.term;
      const alt=str(d.alternative);
      const comparison=alt?'Compare with '+alt+(str(d.difference)?' — '+d.difference:''):str(d.difference);
      const timing=valid(f,d.t);
      const reference=timing ? clock(d.t)+' · '+filmURL(f,d.t) : '';
      return lines(name,d.observation,d.effect,comparison,asPrompt?'':reference).join('\n');
    });
    return lines(intro,style,...brief,str(v.spend)&&'Where to spend the effort\n'+v.spend,
      asPrompt?'Describe the key poses, camera position and timing. Identify one moment worth animating in detail and one place a simple loop or hold would work. Explain how each choice supports the intended feeling.':filmURL(f)
    ).join('\n\n');
  }
  window.bindProof = i => {
    const f=lookup(i),host=document.getElementById('filmreader');
    if (!f || !host) return;
    const root=host.querySelector('.fp-proof');
    const tabs=[...host.querySelectorAll('[data-fp-tab]')];
    function activate(tab,focus) {
      tabs.forEach(b=>{
        b.setAttribute('aria-selected',String(b===tab));
        b.tabIndex=b===tab?0:-1;
        const panel=host.querySelector('#'+b.getAttribute('aria-controls'));
        if (panel) panel.hidden=b!==tab;
      });
      if (focus) tab.focus({preventScroll:true});
    }
    const chips=host.querySelector('.fp-chips');
    if (chips) chips.onclick=event=>{
      const key=event.target.closest('[data-fp-go]')?.dataset.fpGo;
      if (!key) return;
      const target=key==='pair'?host.querySelector('.fp-pair'):root;
      if (!target) return;
      const tab=tabs.find(t=>t.dataset.fpTab===key);
      if (tab) activate(tab,true);
      else target.focus({preventScroll:true});
      target.scrollIntoView({block:'start'});
    };
    if (!root) return;
    root.onkeydown=event=>{
      const tab=event.target.closest('[data-fp-tab]');
      if (!tab || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
      const n=tabs.indexOf(tab), count=tabs.length;
      const moves={ArrowLeft:(n+count-1)%count,ArrowRight:(n+1)%count,Home:0,End:count-1};
      if (!Object.hasOwn(moves,event.key)) return;
      event.preventDefault();
      activate(tabs[moves[event.key]],true);
    };
    root.onclick=event=>{
      const button=event.target.closest('button');
      if (!button) return;
      const d=button.dataset;
      if (d.fpTab) activate(button,false);
      if (d.fpOpen) {
        const tab=tabs.find(t=>t.dataset.fpTab===d.fpOpen);
        if (tab) activate(tab,true);
      }
      if (d.fpCopy) copyText(notes(f,d.fpCopy==='prompt'));
      if (d.fpPreview!==undefined) {
        const box=root.querySelector('#fp-preview');
        box.hidden=!box.hidden;
        button.setAttribute('aria-expanded',String(!box.hidden));
        button.textContent=box.hidden?'Preview prompt':'Hide prompt';
        if (!box.hidden) box.textContent=notes(f,true);
      }
    };
  };
})();

