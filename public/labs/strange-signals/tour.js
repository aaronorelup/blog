window.tour=()=>{
 const tracks={
 'Half an hour':[['desk','Verify the team and tools',3],['film-school-letter','Read the letter the host let through',3],['film-ball-call','Follow the announcer',3],['sound','Play the ear test',3],['contrast','Decide where to spend a pass',5],['don','Strip the stage down to white',3],['line-1','Hear the double meaning',2],['lab','Direct the plaza',4],['kit','Compare visual directions',2],['checks','Four umbrella games',2]],
 'The full hour':chapters.filter(([id])=>id!=='archive'&&id!=='sources').map(([id,t,n])=>[id,t,n])
 };
 const key='signal-route-v3';let state=null;try{state=JSON.parse(sessionStorage.getItem(key))}catch{}
 const bar=document.createElement('div');bar.className='guidebar';bar.hidden=true;$('#jump').after(bar);
 function clear(){try{sessionStorage.removeItem(key)}catch{}state=null;bar.hidden=true;document.body.classList.remove('routing')}
 function step(n,move=true){
 const route=tracks[state.name];if(n>=route.length){clear();show('End of the tour','<h3>Reference desk</h3><p class="sub">The style builder keeps your choices in this browser. Return to your prompt or open the film archive.</p><div class="flow"><a class="btn hot" href="#prompt">Your prompt ↑</a><a class="btn" href="#archive">Browse the archive</a></div>');return}
 state.index=n;try{sessionStorage.setItem(key,JSON.stringify(state))}catch{}
 const [id,t,d]=route[n];bar.innerHTML=`<button class="tiny" id="prevstop" aria-label="Previous stop" ${n?'':'disabled'}>←</button><div><span class="mono lime">${pad(n+1)} / ${pad(route.length)} · ${d} min</span><strong>${t}</strong></div><button class="btn hot" id="nextstop">${n+1===route.length?'Finish':'Next →'}</button><button class="tiny" id="exitroute" aria-label="Exit guided tour">×</button>`;bar.hidden=false;document.body.classList.add('routing');
 $('#exitroute').onclick=clear;$('#prevstop').onclick=()=>step(n-1);$('#nextstop').onclick=()=>step(n+1);
 if(move){if(location.hash==='#'+id)land();else location.hash=id}
 }
 function choose(){
  show('Choose a route',`<h3>How much time do you have?</h3><p style="margin:12px 0 20px">The tour moves at your pace. Use Next at the top of the screen or leave the route anytime.</p>${Object.entries(tracks).map(([title,r],i)=>`<button class="row" data-route="${i}"><strong>${title}</strong><span class="mono">${r.reduce((a,s)=>a+s[2],0)} min →</span></button><p class="cit">${i?'All ten chapters through the style builder. Leave some time to try the original instruments.':'Ten stops selected for game design. Take two film examples and play all three experiments.'}</p>`).join('')}<a class="row" href="#desk">Browse in any order ↓</a>`);
  $$('[data-route]').forEach((el,i)=>el.onclick=()=>{closeBox();state={name:Object.keys(tracks)[i],index:0};step(0)})
 }
 $('#begin').onclick=choose;if(state&&tracks[state.name])step(state.index,false)
};
