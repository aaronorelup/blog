/* Archive metadata from the collected upload records, keyed by YouTube ID.
   Day / caption file present / short editorial title / trail numbers / search aliases.
   The three blank dates have no local metadata. No guessed dates or preview frames. */
window.installTuner = function installTuner(){
  const trails = ["TV & advertising","Games","Dance","Nyori-kun & friends","School & work","Virtual performers","Sounds into music","Early recordings"];
  const records = {
    "4CdZlSBywFA": ["20261127",1,"Death-Crazed Hard Mode","23","game rhythm tax boss"],
    "JkGyMUwzxQE": ["20261009",1,"Motion in the Mind’s Eye · Kasane Teto","36","vocal synth synthv teto"],
    "UP9tp6BNxoQ": ["20260626",1,"When Clips of an Unfamiliar Anime Find You","","robot fan"],
    "vBxUjQSMjLg": ["20260505",1,"I Went to the Dentist",""],
    "ZazJZORBMBA": ["20260325",0,"Every Letter Starts a Game. I Can’t Read.","2","reading"],
    "mGC0Eh7jjsM": ["20260206",1,"The Moment Before Waking Up",""],
    "2dZrkvhfboA": ["20251227",1,"Colorless and Transparent",""],
    "qQt-dj109Ss": ["20250912",1,"The Missing Controller","23","flower eye roofless dream monster horror nightmare japanese game chant"],
    "Lkjh3-pXaeU": ["20250718",1,"Ignoring the Rule and Hitting the Boss","2","boss robot order"],
    "yZ2OUHn8aSA": ["20250704",1,"A Grade-School Discovery","5"],
    "hiDJJL5AaBQ": ["20250523",0,"Relieved It Was Someone Else",""],
    "aVieyFY5hVw": ["20250426",0,"Hetchiresu · Kasane Teto","6","vocal synth synthv robot"],
    "L4VIAXrGZoQ": ["20250314",1,"A Negative Death Poem","","robot folding fan"],
    "Stqqxvl5e-A": ["20250208",1,"Hozake · Zundamon","6","voice synthesis"],
    "_oQ4wb0NbcQ": ["20241230",1,"The Scene’s Zoo",""],
    "-_8wznY2NoA": ["20241122",0,"Here and There · Kasane Teto","6","vocal synth synthv"],
    "0Gtmjn83VQ0": ["20240907",1,"Speedrunning My Own Bad Ending","2","game bad ending speedrun"],
    "-4nb3Qux5nA": ["20240809",1,"This Is XS",""],
    "V19ztP7Zu7M": ["20240517",0,"A Stereoscopic Battle","2"],
    "JcwkgD5zEeQ": ["20240419",1,"A Sutra, Solo",""],
    "F1Dfyc4vtVY": ["20240315",1,"Road Rage on the News, Thirty Years Ago","1","driving roads broadcast"],
    "Fc6r6itsMWw": ["20240222",0,"Dragon of the Heart",""],
    "4BH9f2skiLM": ["20231231",1,"Nyori-kun 4","45","norio suga nyori kun debisu giga data aliens sovereign"],
    "paTEldcNq48": ["20231013",1,"Hasuro",""],
    "CFtkLxV6UMs": ["20230721",1,"VTuber vs. the Sealed Box","26"],
    "jSVK5mhTV1s": ["20230507",1,"Motor Synthecycle Racing Battle","137","synth bike motorcycle music race road"],
    "1IURx9KYTLs": ["20230310",0,"The Kindergarten Musical","15"],
    "8C3LrMzZOAA": ["20230127",1,"Creators Will Win","","turntable city giant"],
    "7qTl8QryoHY": ["20221222",1,"Palfrom","","anime animation fight drink"],
    "BM6w0vcQedE": ["20221104",1,"Leave It to AI","","artificial intelligence"],
    "YfLhxVFOV2s": ["20220922",1,"A Dubious Celebrity Visits His Old School","15"],
    "m8ErgDgVpZw": ["20220812",1,"Jai Ball","135","jailbal jailball jai ball jaiball hardstyle basketball volleyball sports commentator announcer red blue team runner run dance high school musical masaoka somchai omatsu"],
    "vbZ0WnT66cU": ["20220701",0,"Becky’s Everyday Life",""],
    "mhp6GVWEaFI": ["20220527",0,"Scrapped",""],
    "IafvFpb4H1I": ["20220415",0,"Aztec Girl and the Online Exposé",""],
    "viZv-Ua9hIQ": ["20220304",1,"Jidai no Sakana","13","don singer karaoke old man enka broadcast dance wiggle fried shrimp jidai no sakana"],
    "GjVCYhpkJiA": ["20220128",1,"The Highest Human Rights Moralist","145","press conference mascot three points loyalty politics free rights friend sovereign"],
    "nMr_eYFcj7Y": ["20211231",0,"Swab Swab Swing Alien","5"],
    "_3Qsp3i08B4": ["20211126",0,"Your Body, Which I Will Enjoy",""],
    "tQJPn7ZrHQw": ["20211029",0,"It Broke",""],
    "wmNQCfo8Q4k": ["20210924",1,"Nyori-kun 3 · Unkemen","45","debisu norio suga poop"],
    "WkRJf_TIpgc": ["",0,"Bo",""],
    "PgKgEVUVLok": ["20210721",1,"A Slightly Left-Leaning Educational Show","135","communism communist propaganda censorship surveillance letter child drawing girl cartoon useful idiot stalin big sister"],
    "EvBmFnuG0-Y": ["20210625",0,"Twisted Blind Faith",""],
    "N4nDLMdiXnw": ["20210521",1,"Nyori-kun 2 · Let’s Train","45","debisu norio suga crayfish"],
    "dCmc5FvZh5s": ["20210430",0,"Out of Ink","45","whiteboard marker teacher pen"],
    "gRxAfgOu7lI": ["20210409",1,"Death Game Recruitment Briefing","125","job interview corporation work application"],
    "DMK0QjnDoGc": ["20210319",0,"Full Chance! · City Pop Funk Mix",""],
    "gRiQDRZSM0U": ["20210305",0,"How the World Ends · Rap",""],
    "WwrGOKc4twk": ["20210205",1,"Ideology",""],
    "KuAoD2u6L6g": ["20210108",0,"Strange Dog Walk","4","brush pet"],
    "3_ysMUCTscw": ["20201219",0,"666",""],
    "u2WPBHt7ePM": ["20201120",1,"Nyori-kun 1","45","norio suga debisu courtyard"],
    "iOEiLPw6u4k": ["20201030",0,"Larval Idols","","caterpillar idols"],
    "JrZIBUGZCxg": ["20200930",0,"Mrs. Doriot",""],
    "CN3qaq20ivY": ["20200904",0,"The Sand Animation · AEIOU",""],
    "XCqUBb51bWI": ["20200815",0,"Adventure Log 2","2"],
    "hjMWBRj7PiY": ["20200703",0,"Rainbow Road DS · Noodles & EDM","2"],
    "GJtiZcgFtz4": ["20200619",0,"(ツ)ュ",""],
    "_0-qWg_S41g": ["20200605",0,"Straight Into EDM","7"],
    "i81cBw0jP64": ["20200508",1,"Playing the Singing Lady · New VTuber","6","big sister"],
    "-hwBfmYZRO8": ["20200424",0,"Irresponsible","2","sunday procrastination"],
    "ZvsNuyXhvZ4": ["20200320",0,"Radio Exercise · Electro Swing","137"],
    "h7FQr9wGXPU": ["20200228",0,"With the Boss",""],
    "-il5AZGBRJo": ["20200202",0,"Super Exciting Park",""],
    "JQC_gYF6XJo": ["20191230",0,"Remembering in EDM","7"],
    "c900tHLi7Y0": ["20191130",0,"The Ant, the Grasshopper and the World",""],
    "axbHPUIqPZ8": ["20191103",0,"Robot Paruta · EDM","7"],
    "T87-VPUxLlk": ["20191013",0,"Hiragana in EDM","7"],
    "GOR6L48Mc4w": ["20190907",0,"Brain",""],
    "bDH8wkWImZ8": ["20190818",0,"Singing Lady · Jailbreak","6","singing lady big sister"],
    "FVVZr0pxI8Q": ["20190721",0,"A Fright With a Side of EDM","7"],
    "6cpYOv6m6JQ": ["20190519",0,"The Ending Theme",""],
    "7TDMBVM8gp0": ["20190505",0,"A Thousand Subscribers · Q&A and Pachinko","2"],
    "2wmxCe7ljls": ["20190316",0,"An Interview Turned Into EDM","7"],
    "cQoOUHaXj6g": ["20190310",0,"King of the Mascots",""],
    "YbP--CrAMJQ": ["20190210",0,"Drizzle · Future Bass & Nu Disco",""],
    "6gtRNI6wuLI": ["20190113",0,"Tokyo Tech Wreaks Havoc in Osaka",""],
    "FArTRxTS3Q8": ["20190101",0,"Party New Year","3"],
    "jT93us2qIV8": ["20181208",0,"A Siamang Call in EDM","7","animal monkey"],
    "JQVKkjA0law": ["20181125",0,"Pigeon Song","37","pigeon bird call bench"],
    "9cxV6SHSPDg": ["20181118",0,"Dragon Quest Mind Games","2"],
    "UgYzDDTyJo8": ["20181103",0,"Autumn Sweet Potato Festival",""],
    "7EMqN7iiOns": ["",0,"Singing Lady · A New VTuber Sings","6","big sister"],
    "p_cWHBgn4Oo": ["",0,"A Game Trending in Heaven","2"],
    "OSx6mrYQARo": ["20180916",0,"Dancing Virtual Gorori","36"],
    "u2bDNxqsfzM": ["20180910",0,"The Cheap AI Shoulder Massager","","artificial intelligence massage"],
    "ZDVWmF9evOQ": ["20180902",0,"Red Light, Green Light · Tropical Rhythm","27"],
    "roLBFM9Ar98": ["20180826",0,"A VTuber’s Everyday Life","6"],
    "sHqihhPsU5Y": ["20180817",0,"A VTuber Anime Opening","6"],
    "WufrI6t5yE8": ["20180720",0,"A Song That Might Cheer You Up",""],
    "cfd2PSPOt1k": ["20180408",0,"A Pretty Girl Tries Pooping",""],
    "-XWkR_qrSBo": ["20180401",0,"Big Sister’s Drawing Song","16","singing lady"],
    "R4eRcDdJ8aQ": ["20180307",0,"Name the Channel · 100 Subscribers",""],
    "oIYw5G6MK3A": ["20180302",0,"Fish Rock · Opening Theme","6","ajotto"],
    "PXm39yq1Qtg": ["20180228",0,"Meet Ajotto","6","fish fishman virtual youtuber"],
    "8FEntVWFKf8": ["20180215",0,"The Jagariko Interview","6"],
    "v0C-VEOX1SM": ["20180205",0,"A VTuber Catches a Virus","6"],
    "IJEV7I-kcPU": ["20180121",0,"With a New VTuber","6"],
    "hnEJfjh2IEU": ["20180114",0,"Meet the Singing Lady","6","big sister"],
    "-LaNk-mw6lI": ["20171222",0,"Hotel New Awaji · EDM","178"],
    "zAKMr3SdHoY": ["20171211",0,"A High School Student’s Dance Track","8"],
    "LOXpUTMNZm4": ["20171208",0,"First Post · I Made EDM","8"],
    "A4ktGNvBGgI": ["20171125",0,"When Toshiba Stops Sponsoring Sazae-san","178"],
    "JjMrpddVQPU": ["20171116",0,"A Beginner’s Song Called Poop","8"],
    "gw2mncjUqcM": ["20170508",0,"Dirty Work · Acoustic Cover","8"],
    "TuFSJUI7qCo": ["20161107",0,"Mercy · Fingerstyle Guitar Cover","8"],
    "i0e26bjBIZo": ["20161004",0,"Moai","8"],
    "0p0N4-_j5i0": ["20160913",0,"My First Post","8"]
  };
  const studies = new Set('dream school points ball ride giant hr pal don last bird'.split(' '));
  const asArray = v => Array.isArray(v) ? v : [];
  const asText = v => typeof v === 'string' ? v.trim() : '';
  const norm = value => String(value||'').normalize('NFKC').toLowerCase()
    .replace(/[ァ-ヶ]/g,s=>String.fromCharCode(s.charCodeAt(0)-96))
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC')
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const combine = a => a.flat(Infinity).filter(Boolean).join(' ');
  const source = new Map(asArray(window.folios).filter(v=>v&&v.id).map(v=>[asText(v.id),v]));
  const guideFilms = new Map(Object.entries(movies).map(([k,m])=>[m[0],[k,m]]));
  const rows = catalog.filter(([id])=>/^[\w-]{11}$/.test(id)).map(([id,title,seconds,jp],index)=>{
    const [date='',caption=0,short='',group='',words=''] = records[id]||[];
    const [key,movie] = guideFilms.get(id)||[];
    const specific = source.get(id);
    const f = specific || null;
    const year = [date,String(f?.date||'').replaceAll('-','')].find(d=>/^\d{8}$/.test(d))?.slice(0,4)||'?';
    const titleEN = asText(f?.title)||short||movie?.[1]||title;
    const original = jp||asText(f?.jp)||'';
    const study = studies.has(key) ? key : '';
    const paths = [...group].map(n=>trails[n-1]);
    const summary = asText(f?.hook);
    const full = norm(combine([id,titleEN,short,original,title,movie?.[1],movie?.[2],year,words,paths,summary,
      f?.jp,f?.tags,f?.shots,f?.body]));
    // Accept joined and separated spellings, accents and half-width kana.
    const search = full+' '+full.replaceAll(' ','');
    const plate = asArray(f?.plates).find(x=>typeof x==='string'&&/^[\w-]+$/.test(x));
    const stillKey = movie?.[4].length ? key+'0' : '';
    return {id,year,caption,group,study,summary,search,plate:plate||stillKey,
      title:titleEN,jp:original,time:seconds,number:catalog.length-index,preview:!!date,ready:!!f};
  });
  const total = rows.length;
  const ids = new Set(rows.map(row=>row.id));
  const favoriteKey = 'signal-favorites-v1';
  const readSaved = ()=>{
    try { return new Set(asArray(JSON.parse(localStorage.getItem(favoriteKey))).filter(id=>ids.has(id))) }
    catch { return new Set() }
  };
  let saved = readSaved();
  const signalChange = ()=>window.dispatchEvent(new Event('signal-favorites'));
  window.signalFavorites = {
    has:id=>saved.has(id),
    back:id=>ids.has(id)&&document.getElementById('tape-'+id)?'#tape-'+id:'#archive',
    toggle(id){
      if (!ids.has(id)) return false;
      if(saved.has(id))saved.delete(id);else saved.add(id);
      try { localStorage.setItem(favoriteKey,JSON.stringify([...saved])) }
      catch { if(typeof toast==='function')toast('Saved in this tab only') }
      signalChange();
      return saved.has(id);
    }
  };
  window.addEventListener('storage',e=>{
    if(e.key===favoriteKey||e.key===null){ saved=readSaved();signalChange() }
  });

  const years = [...new Set(rows.map(row=>row.year))].sort();
  const series = rows.filter(row=>row.study).length;
  const countCC = rows.filter(row=>row.caption).length;
  const countPreview = rows.filter(row=>row.preview).length;
  const pageSize = 12;
  const options = ['Newest first','Oldest first','Shortest first','Longest first'];
  const flags = {
    read:['Film pages',row=>row.ready],
    scene:['Scene studies',row=>!!row.study],
    captions:['Caption source',row=>!!row.caption],
    short:['Under 3 min',row=>row.time<180],
    favorite:['★ Saved',row=>saved.has(row.id)]
  };
  const allTime=rows.reduce((a,r)=>a+r.time,0);
  const runtime=t=>t>=3600 ? Math.floor(t/3600)+'h '+Math.floor(t%3600/60)+'m' : t>=60 ? Math.floor(t/60)+'m '+pad(t%60)+'s' : t+'s';
  add('archive','Archive',4,'Tune in <i>again.</i>',
    `${total} videos. ${runtime(allTime)} of music, strange television and short films. Search in English or Japanese, pick a year, or save a few with the star to make your own program.`,
    `<div id="tuner">
      <div class="tu-axes">
        <label><span class="label">Find a film or an idea</span><input class="field" type="search" id="q" autocomplete="off" maxlength="150" placeholder="Try Jai Ball, Nyori, propaganda or 重音テト"></label>
        <label><span class="label">Follow a theme</span><select class="field" id="tu-theme"><option value="">All themes</option>${trails.map((t,n)=>`<option value="${n+1}">${esc(t)}</option>`).join('')}</select></label>
        <label><span class="label">Sort by</span><select class="field" id="sort">${options.map(t=>`<option>${t}</option>`).join('')}</select></label>
      </div>
      <div class="tu-filter" role="group" aria-label="Narrow the selection">${Object.entries(flags).map(([k,[label]])=>`<button class="chip" data-flag="${k}" aria-pressed="false">${label} <span></span></button>`).join('')}</div>
      <div class="tu-dial-head"><button class="tu-all" aria-pressed="true">All years</button><span class="mono">Uploads by year</span></div>
      <div class="tu-dial" role="group" aria-label="Filter by year of upload" style="--year-count:${years.length}">
        ${years.map(y=>`<button data-yr="${esc(y)}" aria-pressed="false"><span></span><b></b><strong>${esc(y==='?'?'Undated':y)}</strong></button>`).join('')}
      </div>
      <div class="tu-record" tabindex="-1">
        <span role="status" aria-live="polite" aria-atomic="true" id="tu-total"></span>
        <button id="tu-reset" class="tiny">Clear filters</button>
      </div>
      <div id="shelf"></div>
      <div id="tu-pager" role="group" aria-label="Results pages"></div>
      <details class="tu-about">
        <summary>How much of the channel is covered?</summary>
        <div class="tu-method"><p>We indexed ${total} uploads and collected timed preview frames for ${countPreview}. We found caption text for ${countCC}. Automatic captions can be unreliable, especially over music. “Caption source” marks a file available to the researchers. It says nothing about the language options in today’s player.</p><p>Other readings draw on the images, words on screen, descriptions, release notes and Japanese commentary. Each film page lists its evidence. ${series} scene studies give selected sequences a second, closer look. Some titles are shortened or translated for this guide. Themes are editorial selections and can overlap.</p></div>
        <div class="cit">Stars stay in this browser. Dates come from the upload records and may vary by a day across time zones. ${ext(refs.channel[1],'Browse the channel')}</div>
      </details>
    </div>`);
  const root=$('#tuner'), q=$('#q'), sort=$('#sort'), theme=$('#tu-theme');
  const shelf=$('#shelf'), totalLine=$('#tu-total'), pages=$('#tu-pager');
  const filterButtons=$$('[data-flag]',root), dial=$$('[data-yr]',root), anyYear=$('.tu-all',root);
  let year='',page=0;
  const limits = new Set();
  const sessionKey='strange-signals-tuner-v1';
  try {
    const old=JSON.parse(sessionStorage.getItem(sessionKey));
    if(old){
      if(typeof old.q==='string')q.value=old.q.slice(0,150);
      if(options.includes(old.sort))sort.value=old.sort;
      if(trails[Number(old.group)-1])theme.value=old.group;
      if(years.includes(old.year))year=old.year;
      if(Number.isInteger(old.page)&&old.page>0)page=old.page;
      asArray(old.filters).filter(k=>Object.hasOwn(flags,k)).forEach(k=>limits.add(k));
    }
  } catch {}
  function card(row){
    const {id,number,study,ready,jp,title,summary,plate}=row;
    const headline=esc(title), video='#video-'+id, scene='#film-'+study;
    const target=ready?video:study?scene:'';
    const mark=String(number).padStart(3,'0');
    const data=window.plates?.[plate];
    const image=plate ? (asText(data).startsWith('data:image/webp;base64,')?data:(window.assetRoot||'')+'stills/'+plate+'.webp')
      : row.preview&&!window.plates?'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg':'';
    const sub = [[row.caption,'Captions collected'],[!row.preview,'Preview unavailable']].filter(a=>a[0]).map(a=>a[1]).join(' · ');
    return `<article class="tu-film" id="tape-${id}">
      <button class="tu-image" ${clickplay(id,0,0)} aria-label="Play ${headline}, ${clock(row.time)}">
        <span class="tu-bars" aria-hidden="true">${mark}</span>
        ${image?`<img src="${esc(image)}" alt="" loading="lazy" decoding="async" width="320" height="180">`:''}
        <span class="tu-length">▶ ${clock(row.time)}</span>
      </button>
      <div class="tu-info">
        <div class="tu-row"><span class="mono">No. ${mark} · ${row.year==='?'?'Undated':esc(row.year)}</span>
          <button class="tu-star" data-star="${id}" aria-label="Save ${headline}" title="Save film" aria-pressed="${saved.has(id)}">★</button></div>
        <h4>${target?`<a href="${target}">${headline}</a>`:`<button ${clickplay(id,0,0)}>${headline}</button>`}</h4>
        ${jp&&jp!==title?`<div class="tu-jp" lang="ja">${esc(jp)}</div>`:''}
      </div>
      ${summary?`<p class="tu-hook">${esc(summary)}</p>`:''}
      <div class="tu-links">
        ${ready?`<a href="${video}">Read film →</a>`:study?'':'<span>Index only</span>'}
        ${study?`<a href="${scene}">Scene study →</a>`:''}
        ${sub?`<small>${sub}</small>`:''}
      </div>
    </article>`;
  }
  function render(){
    const query=q.value.trim();
    const direct=query.match(/(?:[?&]v=|youtu\.be\/|\/shorts\/|#video-)([\w-]{11})(?![\w-])/i)?.[1]||query;
    const tokens=norm(query).split(' ').filter(Boolean);
    const exact=ids.has(direct);
    const textRows=rows.filter(r=>(!theme.value||r.group.includes(theme.value))&&(exact?r.id===direct:tokens.every(t=>r.search.includes(t))));
    const passes=(r,except)=>[...limits].every(k=>k===except||flags[k][1](r));
    const matches=textRows.filter(r=>passes(r));
    const inYear=r=>!year||year===r.year;
    const chosen=matches.filter(inYear);
    const count=chosen.length;
    for(const btn of filterButtons){
      const k=btn.dataset.flag,pred=flags[k][1],active=limits.has(k);
      const n=textRows.filter(r=>inYear(r)&&pred(r)&&passes(r,k)).length;
      btn.setAttribute('aria-pressed',String(active));
      $('span',btn).textContent=n;
      btn.hidden=k==='read'&&!rows.some(r=>r.ready);
    }
    const bins=new Map(years.map(y=>[y,0]));
    matches.forEach(r=>bins.set(r.year,bins.get(r.year)+1));
    const peak=Math.max(1,...bins.values());
    dial.forEach(btn=>{
      const y=btn.dataset.yr,n=bins.get(y);
      btn.setAttribute('aria-pressed',String(y===year));
      btn.setAttribute('aria-label',(y==='?'?'Undated':y)+' · '+n+(n===1?' video':' videos'));
      btn.style.setProperty('--fill',n?Math.round(7+93*n/peak)+'%':'0%');
      btn.classList.toggle('tu-empty',!n);
      $('span',btn).textContent=n;
    });
    anyYear.setAttribute('aria-pressed',String(!year));
    $('#tu-reset').disabled=!limits.size&&!q.value&&!theme.value&&!year&&!sort.selectedIndex;
    const order=sort.selectedIndex;
    if(order===1)chosen.reverse();
    if(order>=2)chosen.sort((a,b)=>(a.time-b.time)*(order===2?1:-1));
    const last=Math.max(0,Math.ceil(count/pageSize)-1);
    page=Math.min(page,last);
    const start=page*pageSize, end=Math.min(start+pageSize,count);
    const time=chosen.reduce((sum,r)=>sum+r.time,0);
    totalLine.textContent=count?`${count===1?'1 film':count+' films'} · ${runtime(time)}${last?' · Showing '+(start+1)+'–'+end:''}`:'No matching films';
    let previous='',html='';
    chosen.slice(start,end).forEach(row=>{
      if(order<2&&previous!==row.year){
        previous=row.year;
        html+=`<h3 class="tu-year">${previous==='?'?'Undated':esc(previous)}</h3>`;
      }
      html+=card(row);
    });
    shelf.innerHTML=html||`<div class="tu-none"><h3>${limits.has('favorite')&&!saved.size?'A program of your own':'Nothing tuned in.'}</h3><p>${limits.has('favorite')&&!saved.size?'Select the star on a film to keep it here for another visit.':'Try a shorter search, another year, or fewer filters.'}</p><button data-show-all class="btn hot">Browse all films</button></div>`;
    pages.innerHTML=!last?'':`<button data-page="${page-1}" aria-label="Previous results page" ${page===0?'disabled':''}>←</button>${Array.from({length:last+1},(_,n)=>
      `<button data-page="${n}" aria-label="Results page ${n+1}" ${n===page?'aria-current="page"':''}>${n+1}</button>`).join('')}<button data-page="${page+1}" aria-label="Next results page" ${page===last?'disabled':''}>→</button>`;
    try { sessionStorage.setItem(sessionKey,JSON.stringify({q:q.value,sort:sort.value,group:theme.value,filters:[...limits],page,year})) }catch{}
  }
  function start(){page=0;render()}
  function focusList(){
    const r=$('.tu-record',root);
    r.focus({preventScroll:true});r.scrollIntoView({block:'start'});
  }
  function reset(){
    q.value='';year='';sort.selectedIndex=0;theme.value='';limits.clear();start();
    q.focus({preventScroll:true});q.scrollIntoView({block:'nearest'});
  }
  q.addEventListener('input',start);
  q.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();focusList()}});
  sort.addEventListener('change',start);theme.addEventListener('change',start);
  $('#tu-reset').onclick=reset;
  anyYear.onclick=()=>{year='';start()};
  dial.forEach(b=>b.onclick=()=>{year=year===b.dataset.yr?'':b.dataset.yr;start()});
  filterButtons.forEach(b=>b.onclick=()=>{
    const k=b.dataset.flag;
    if(limits.has(k))limits.delete(k);else limits.add(k);
    start();
  });
  window.addEventListener('signal-favorites',()=>{
    const star=document.activeElement?.dataset?.star;
    render();
    if(star)($('#tape-'+star+' .tu-star')||$('[data-flag="favorite"]',root)).focus({preventScroll:true});
  });
  root.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const d=btn.dataset;
    if(d.star)window.signalFavorites.toggle(d.star);
    if(d.page!==undefined&&!btn.disabled){page=Math.max(0,Number(d.page));render();focusList()}
    if(d.showAll!==undefined)reset();
  });
  shelf.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.hidden=true},true);
  render();
};
