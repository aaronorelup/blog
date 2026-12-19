window.initDirector=(extrasSaved)=>{
const {core,looks,use,projects,treatments}=signalLanguage,box=$('#director'),ids=Object.keys(looks),memo='signals-director-v2';
let stored;try{stored=JSON.parse(localStorage.getItem(memo))}catch{}
let medium=Object.keys(projects).includes(stored?.medium)?stored.medium:'open';
let projectName=typeof stored?.projectName==='string'?stored.projectName.slice(0,96):'';
let scope=stored?.scope||'both';let key=ids.includes(stored?.key)?stored.key:'ball',side=stored?.side===1?1:0,sel=0,states=stored?.states||{},verbose=stored?.verbose??false;
const film=()=>looks[key], extras=()=>film()[5],rows=()=>side?extras():core, defaults=()=>[...core.map((_,i)=>use[key].includes(i)?1:0),...extras().map(()=>1)],all=()=>[...core,...extras()];
const mode=()=>states[key]||(states[key]=defaults()),index=()=>sel+(side?core.length:0);
const refsFor=code=>code.split(' ').map(pair=>{let [,k,m]=pair.match(/^([a-z]+)(\d+)$/);m=+m;const alias=k==='move'?'ball':k,t=k==='move'?[184,184,184,27,27,27,57,57,57,93,93,93][m]:Math.max(0,movies[k][4][m]-3);return `<button class="filmproof" ${clickplay(alias,t,11)} title="${esc(movies[alias][1])}" aria-label="Play ${esc(movies[alias][1])} at ${clock(t)}"><img loading="lazy" src="${still(k,m)}" alt=""><span>▶ ${clock(t)}</span></button>`}).join('');
const detailFrames={
 ball:['ball0 move5','move6 move7 move8','ball0 move3','move4 move6','move3 ball2','ball1 ball2','move5 move6 move9','move0 move1 move4 move5'],
 don:['don0 don1','don1 don7','don4 don11','don4 don9','don4 don8 don11','don0 don1 don6','don2 don5 don9','don6 don7 don8','don0 don1'],
 school:['school0 school2','school0 school3','school1 school2','school0 school4','school7 school9 school3'],
 points:['points0 points2','points2 points0','points0 points1','points1 points3','points2 points3'],
 ride:['ride1 ride2','ride0 ride3','ride1 ride0','ride2 ride3','ride3 ride4'],
 giant:['giant1 giant2','giant1 giant3','giant0 giant2','giant0 giant2 giant3'],
 hr:['hr1 hr0','hr0 hr2','hr1','hr2 hr3','hr0 hr2 hr3'],
 pal:['pal0 pal2','pal2 pal0','pal1 pal3','pal0 pal1 pal2','pal2 pal3'],
 dream:['dream0 dream3','dream0 dream7','dream1 dream2','dream3 dream10'],
 last:['last0 last1','last1','last2 last3','last0 last2 last5','last3 last4'],
 bird:['bird0 bird2','bird1 bird2','bird0 bird1'],
 teto:['teto0 teto1','teto0 teto3','teto1 teto2','teto0 teto1 teto3']
};
const lean={ball:[0,1,2,6,7,8],don:[0,1,4,5,7]};
const save=()=>{try{localStorage.setItem(memo,JSON.stringify({key,side,states,verbose,scope,medium,projectName}))}catch{}};
const projectTitle=()=>medium==='other'&&projectName.trim()?projectName.trim():projects[medium][1];
const adapt=(i,swap)=>{
 const bank=treatments[projects[medium][3]],shared=i<core.length;
 const version=bank?.[shared?'core':key]?.[shared?i:i-core.length]?.split('|')[+swap];
 if(version)return version;
 if(shared)return core[i][swap?5:3];
 return swap?lookAlternatives[key][i-core.length]:extras()[i-core.length][2]
};
const getBrief=(long=verbose)=>{
const yes=[],no=[],how=[];
all().forEach((p,i)=>{const s=mode()[i];if(!s||(scope==='core'&&i>=core.length)||(scope==='film'&&i<core.length))return;
if(s===1||s===2){
 const swap=s===2,name=p[+swap];
 yes.push(name);if(swap)no.push(p[0]);
 if(long)how.push([name,adapt(i,swap)])
}
if(s===3)no.push(p[0])
});
if(scope==='both')(extrasSaved?.()||[]).forEach(p=>{
 yes.push(p[0]);
 if(long)how.push([p[0],signalLanguage.pinNotes?.[p[8]]?.[projects[medium][3]]||p[7]])
});
if(!yes.length&&!no.length)return '';
const title=projectTitle(),target=title&&long;
return [
 title?title+(long?'\n'+projects[medium][2]:' · reference terms'):'',
 !target&&yes.length?yes.join(', ')+'.':'',
 no.length?'Leave out '+no.join(', ')+'.':'',
 long&&how.length?(target?'':'Production notes\n')+how.map(([term,action])=>'• '+(target?term+' — ':'')+action).join('\n'):''
].filter(Boolean).join('\n\n')
};
const exact=(k)=>core.concat(looks[k][5]).map(p=>p[0]).join(', ')+'.';
function render(){
box.innerHTML=`<div class="label">01 / Pick one visual reference</div><div class="lookrail">${ids.map((k,i)=>`<a class="lookthumb" href="#look-${k}" aria-current="${k===key}"><img loading="lazy" src="${still(k,k==='don'?2:k==='bird'?1:k==='teto'?2:1)}" alt=""><span>${looks[k][0]}</span></a>`).join('')}</div>
<div class="lookhead"><div><span class="mono lime">${movies[key][1]} · ${movies[key][3]}</span><h3>${film()[1]}</h3><p>${film()[2]}</p></div><div class="lookproof"><div class="evidence">${refsFor(film()[4])}</div><p class="small">${film()[3]}</p></div></div>
<div class="flex flow buildtitle"><span class="label">02 / Direct the details</span><div class="flow">${lean[key]?'<button id="trimLook" class="tiny">Tailor to film</button>':''}<button id="clearLook" class="tiny">Clear</button><button id="resetLook" class="tiny">Reset this film</button></div></div>
<div class="directorgrid"><div><div class="looktabs"><button data-bank="0">Recurring <b>10</b></button><button data-bank="1">This film <b>${extras().length}</b></button></div><div id="directlist"></div></div><div id="directcard"></div></div>
<div class="recipe" id="prompt"><div class="flex flow"><div class="label">03 / Your prompt <span id="wordcount"></span></div><div class="chips"><button class="chip" id="shortlook">Terms only</button><button class="chip" id="longlook">With directions</button></div></div>
<div class="flow scope" role="group" aria-label="Project medium"><span class="small">Project</span>${Object.entries(projects).map(([id,[label]])=>`<button class="tiny" data-medium="${id}" aria-pressed="${medium===id}">${label}</button>`).join('')}</div>
<div id="otherproject" hidden><input id="projectname" type="text" class="field" placeholder="Name your project, e.g. a puppet show or a museum installation" aria-label="Your project or medium" maxlength="96" autocomplete="off"></div>
<div class="small looknote" id="mediumhint"></div>
<div class="flow scope" id="scopectrl"><span class="small">Include</span><button class="tiny" data-scope="both">Combined</button><button class="tiny" data-scope="core">Recurring only</button><button class="tiny" data-scope="film">This film only</button></div><div id="recipecontent" tabindex="0"></div><div class="flex flow"><p class="small">${key==='ball'||key==='don'?'The playable study uses all ten shared terms. Tailor to film keeps a tighter selection. Reset restores the study list.':'This preset starts with the recurring choices that fit this example.'} Your changes are saved separately for each film in this browser.</p><div class="flow"><button class="tiny" id="exportlook">Save text ↓</button><button class="btn hot" id="copylook">Copy prompt</button></div></div></div>
<details><summary>How far can you generalize?</summary><p class="small">These are production directions from close viewing. “Deadpan” and “anticlimax” describe a reading. Other phrases combine ordinary craft terms with visible details. Neither the list nor its order comes from the artist. The two test presets deliberately include the entire shared list to stress-test it. “Tailor to film” pares back the shared list for these two films while keeping your swaps. The singer loses the stiff travel, the mismatched location and the abrupt ending. For sports, a clearly legible referee and a cut tied to possession may matter more than an uncanny face. The recruitment slides are a counterexample to the need for any dancing body at all.</p><div class="cit">${ext('https://www.cla.purdue.edu/academic/slc/l/japanese/documents/catj30/yuka_higashino.pdf','Japanese TV text and telop')} ${ext('https://www.audiokinetic.com/download/documents/Wwise_Fundamental_Approach_en.pdf','Vertical and horizontal game music')} ${ext('https://www.animationmentor.com/blog/anticipation-the-12-basic-principles-of-animation/','Anticipation in animation')} ${ext('https://docs.blender.org/manual/en/latest/render/cameras.html','Blender cameras')}</div></details>`;
 const strip=$('.lookrail'),active=$('.lookthumb[aria-current=true]');strip.scrollLeft+=active.getBoundingClientRect().left-strip.getBoundingClientRect().left-18;
 $$('[data-bank]').forEach(b=>b.onclick=()=>{side=+b.dataset.bank;sel=0;update()});
 if($('#trimLook'))$('#trimLook').onclick=()=>{const current=mode();core.forEach((r,i)=>{if(!lean[key].includes(i)&&current[i]===1)current[i]=0});update();toast('Trimmed the shared list. Film details kept.')};
 $('#resetLook').onclick=()=>{states[key]=defaults();update()};$('#clearLook').onclick=()=>{states[key]=all().map(()=>0);update()};
 $$('[data-scope]').forEach(b=>b.onclick=()=>{scope=b.dataset.scope;apply()});
 $('#projectname').value=projectName;
 $('#projectname').oninput=e=>{projectName=e.target.value.slice(0,96);apply()};
 $$('[data-medium]').forEach(b=>b.onclick=()=>{
   medium=b.dataset.medium;apply();
   if(medium==='other')$('#projectname').focus({preventScroll:true});
 });
 $('#shortlook').onclick=()=>{verbose=false;apply()};$('#longlook').onclick=()=>{verbose=true;apply()};
 $('#exportlook').onclick=()=>{const url=URL.createObjectURL(new Blob([getBrief()],{type:'text/plain'})),a=document.createElement('a');a.href=url;a.download='art-direction.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)};
 $('#copylook').onclick=()=>copyText(getBrief());update()
}
function apply(){
 $$('[data-medium]').forEach(b=>b.setAttribute('aria-pressed',medium===b.dataset.medium));
 $('#otherproject').hidden=medium!=='other';
 $('#mediumhint').textContent=medium==='open'?'Choose a project to adapt the same reference. Your choices carry over.':verbose?'Directions follow the project. The original terms stay beside them.':'Select “With directions” for a treatment in your chosen medium.';
 $$('[data-scope]').forEach(b=>b.setAttribute('aria-pressed',scope===b.dataset.scope));const str=getBrief();$('#recipecontent').textContent=str||'Choose a direction or an exclusion above to start a prompt.';$('#copylook').disabled=!str;
 $('#wordcount').textContent=' / '+(str?str.split(/\s+/).length:0)+' words';$('#longlook').classList.toggle('on',verbose);$('#shortlook').classList.toggle('on',!verbose);$('#exportlook').disabled=!str;save()
}
function update(){
 $$('[data-bank]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.bank===side));
 const list=$('#directlist'),state=mode();
 list.innerHTML=rows().map((r,i)=>{let v=state[i+(side?core.length:0)];return `<button class="lookrow" data-dir="${i}" aria-pressed="${sel===i}"><span>${r[0]}</span><b data-tone="${v}">${['·','✓','⇄','−'][v]}</b></button>`}).join('');
 $$('.lookrow').forEach(b=>b.onclick=()=>{sel=+b.dataset.dir;update();if(innerWidth<790)$('#directcard').scrollIntoView()});
 const elem=$('.lookrow[aria-pressed=true]');if(elem)list.scrollTop+=elem.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientHeight*.32;
 const r=rows()[sel],s=state[index()];
 $('#directcard').innerHTML=`<div class="flex flow"><span class="mono lime">${side?film()[0]:'Recurring choice'} / ${pad(sel+1)}</span><div class="flow"><a href="${side?'#detail-'+key+'-'+sel:'#choice-'+sel}" class="tiny" aria-label="Direct link to this phrase">Link ↗</a><button class="tiny" id="singlecopy">Copy phrase</button></div></div>
 <h3>${r[0]}</h3><p>${r[2]}</p><div class="evidence">${refsFor(side?detailFrames[key][sel]:r[4])}</div>
 ${side&&key==='ball'&&sel===6?'<a href="#sound">Switch the two arrangements yourself →</a>':''}
 ${side&&key==='don'&&sel===4?'<a href="#don">Watch the wrist and shoulder sequence →</a>':''}
 ${side&&key==='ball'&&sel===7?'<a href="#contrast">Compare the run and the dance →</a>':''}
 <div class="substitute"><span class="label">Alternative</span><h4>${r[1]}</h4><p>${side?lookAlternatives[key][sel]:r[5]}</p></div>
 ${!side?`<div class="small looknote"><b>Direct it</b> &nbsp; ${r[3]}</div>`:''}
 <div class="modes">${['Skip','Use','Swap','Exclude'].map((word,i)=>`<button data-mode="${i}" aria-pressed="${s===i}">${word}</button>`).join('')}</div>
 <div class="flex flow"><span class="small">${['Silent in the prompt.','Included in your prompt.','Alternative in, original out.','Added to the leave-out list.'][s]}</span><button id="nextdir" class="tiny">Next choice →</button></div>`;
 $('#singlecopy').onclick=()=>copyText(s===3?'Leave out '+r[0]+'.':r[s===2?1:0]);
 $$('[data-mode]').forEach(b=>b.onclick=()=>{state[index()]=+b.dataset.mode;update();$('[data-mode="'+state[index()]+'"]').focus({preventScroll:true})});
 $('#nextdir').onclick=()=>{sel++;if(sel>=rows().length){sel=0;side=1-side}update();if(innerWidth<790)$('#directcard').scrollIntoView()};
 apply()
}
const previous=window.goDeep;
window.goDeep=k=>{const [,f,n]=k.match(/^detail-([a-z]+)-(\d+)$/)||[];
if(ids.includes(f)&&looks[f][5][+n]){key=f;side=1;sel=+n;scope='both';render();$('.directorgrid').scrollIntoView()}
else if(k.startsWith('look-')&&ids.includes(k.slice(5))){key=k.slice(5);scope='both';side=1;sel=0;render();box.scrollIntoView()}else if(/^choice-\d+$/.test(k)&&core[+k.slice(7)]){sel=+k.slice(7);side=0;update();$('.directorgrid').scrollIntoView()}else previous?.(k)};
core.forEach((r,i)=>items.push(['choice-'+i,r[0],r.join(' ')]));ids.forEach(k=>items.push(['look-'+k,'Style · '+movies[k][1],looks[k].flat(2).join(' ')]));
ids.forEach(f=>looks[f][5].forEach((p,i)=>items.push(['detail-'+f+'-'+i,p[0]+' · '+movies[f][1],p.join(' ')])));
render();return {getBrief,exact,apply}
};
