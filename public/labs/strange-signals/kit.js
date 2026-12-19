window.installKit=()=>{
 const terms=window.glossary,labels=['All',...new Set(terms.map(t=>t[1])),'Saved'],prefix='signals-v1-';
 const load=(key,base)=>{try{return JSON.parse(localStorage.getItem(prefix+key))??base}catch{return base}};
 let saved=new Set(load('saved',[0,14,15,22]).filter(i=>terms[i])),category='All',current=0,storage=true;
 const keep=(k,data)=>{try{localStorage.setItem(prefix+k,JSON.stringify(data))}catch{storage=false}};
 add('kit','Glossary',5,'Name <i>the difference.</i>','Choose a term. Compare two little diagrams, play the related shot, then save the direction to your game brief. These drawings isolate one idea. They don’t reconstruct the artist’s project files.',
 `<div class="flex flow"><div id="cats" class="chips"></div><a class="tiny" id="savedcount" href="#brief"></a></div>
 <div class="termwork"><div><input class="field" id="filterterm" type="search" placeholder="Find a term or feeling" aria-label="Filter the glossary"><div id="terms"></div></div><div id="focuscard"></div></div>
 <details><summary>When the word is too broad</summary><div class="tri"><div><h4>“Surreal”</h4><p>Keep one institution recognizable. Name the impossible rule it treats as routine. A newscaster announcing a tax on memories gives the team a stronger starting point than a surreal city.</p></div><div><h4>“Uncanny”</h4><p>Specify the mismatch. A plastic mascot that breathes like an exhausted runner gives you two concrete variables to try. The uncanny valley is a proposed response to near-human likeness, so it’s a poor blanket term for every strange shape.</p></div><div><h4>“Retro”</h4><p>Name the format and the decade. A dated song-show recording with a title plate, a tungsten bulb grid and a permanent lyric caption calls for different decisions than an old polygonal game with a fixed overhead view.</p></div></div></details>`);
 add('brief','Game brief',3,'Make it <i>yours.</i>','Start with one ordinary ritual. Pick the surprising moment, the part you can afford to keep crude and the thing that has to work perfectly. Your saved terms travel into the brief.',
 `<div class="pair"><div id="inputs"></div><div class="briefbox"><div class="flex"><span class="mono">Direction for a prototype</span><button id="copyplan" class="tiny">Copy brief</button></div><div id="plan"></div><div class="flex flow"><button class="tiny" id="resetplan">Restore example</button><button id="export" class="tiny">Save text ↓</button></div></div></div>
 <div class="sub"><h3>Can you spot the expensive mistake?</h3><p style="margin-top:12px">Three production decisions. Pick one answer in each. No score leaves this device.</p></div><div id="quiz"></div>`);
 const fields=[['The setting','An after-hours municipal swimming pool. A lifeguard checks wristbands.'],['The impossible rule','Every visitor has to return the exact splash they made on arrival.'],['The movement worth polishing','The lifeguard performs an impossibly fluid eight-count routine to weigh a drop of water.'],['The shortcut worth keeping','Use a stiff two-pose shuffle to get between lanes. Change the wall colors on phrase breaks.'],['The promise to the player','The gate light, click, collision and permission to walk through change on the same frame.']];
 let vals=load('values',fields.map(f=>f[1]));
 $('#inputs').innerHTML=fields.map(([name],i)=>`<label><span class="label">${pad(i+1)} &nbsp; ${name}</span><textarea maxlength="520" class="field" rows="2" id="field${i}">${esc(vals[i])}</textarea></label>`).join('')+'<span class="cit" id="storedesc">Four starter terms are selected. Changes stay in this browser. Copy the brief to carry it elsewhere.</span>';
 let prompt='';
 function plan(){
 const cuts=[...saved].map(i=>terms[i]);
 prompt=['Make a playable ten-second test with original characters, music and props.',...vals.filter(v=>v.trim()),...cuts.map(t=>t[0]+' • '+t[7]),'Check the result at game size with sound off. Then listen without looking. Can the player identify the change of state both ways?','Compare a version with rough travel and polished display against one with uniform polish. Keep the version that makes the joke land.'].join('\n\n');
 $('#savedcount').textContent=saved.size+' saved · Open brief ↓';
 $('#plan').innerHTML=prompt.split('\n\n').map(v=>'<p>'+esc(v)+'</p>').join('');
 if(!storage)$('#storedesc').textContent='Storage is unavailable. Copy the brief before closing this page.'
 }
 $$('#inputs textarea').forEach((el,i)=>el.oninput=()=>{vals[i]=el.value;keep('values',vals);plan()});
 $('#copyplan').onclick=()=>copyText(prompt);$('#export').onclick=()=>{const url=URL.createObjectURL(new Blob([prompt],{type:'text/plain'})),a=document.createElement('a');a.href=url;a.download='game-direction.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)};
 let undo;
 $('#resetplan').onclick=()=>{if(undo){[vals,saved]=undo;undo=null;$('#resetplan').textContent='Restore example'}else{undo=[vals.slice(),new Set(saved)];vals=fields.map(f=>f[1]);saved=new Set([0,14,15,22]);$('#resetplan').textContent='Undo restore'}keep('saved',[...saved]);keep('values',vals);vals.forEach((v,i)=>$('#field'+i).value=v);plan();listing();card(current)};
 function listing(){
 const q=$('#filterterm').value.toLowerCase();$('#cats').innerHTML=labels.map(t=>`<button class="chip ${category===t?'on':''}" aria-pressed="${category===t}">${t}</button>`).join('');
 $$('#cats .chip').forEach((el,i)=>el.onclick=()=>{category=labels[i];$('#filterterm').value='';match()});
 let rows=terms.map((t,i)=>[i,t]).filter(([i,t])=>(category==='All'||category===t[1]||category==='Saved'&&saved.has(i))&&t.join(' ').toLowerCase().includes(q));
 $('#terms').innerHTML=rows.map(([i,t])=>`<a href="#term-${t[8]}" class="${current===i?'active':''}"><span>${esc(t[0])}</span><span aria-label="${saved.has(i)?'Saved':'Unsaved'}">${saved.has(i)?'★':'↗'}</span></a>`).join('')||'<p class="cit">Nothing here yet. Choose All to see every term.</p>';
 return rows;
 }
 function match(){const r=listing();if(r.length)card(r[0][0]);else $('#focuscard').innerHTML='<p class="muted">Clear your filter or choose another category.</p>'}
 function card(i,go=false){
 if(!terms[i])return;current=i;const [name,cat,k,n,meaning,yes,no,tip,id]=terms[i];
 $('#focuscard').innerHTML=`<div class="flex"><span class="mono lime">${pad(i+1)} / 24 &nbsp; • &nbsp; ${cat}</span><button id="pin" class="tiny ${saved.has(i)?'on':''}" aria-pressed="${saved.has(i)}">${saved.has(i)?'★ Saved':'☆ Save'}</button></div><h3>${name}</h3><p>${meaning}</p>
 <div class="twos"><div>${window.sketch(id,true)}<span class="label lime">Look for this</span><p>${yes}</p></div><div>${window.sketch(id,false)}<span class="label" style="color:#ff907e">Easy to confuse with it</span><p>${no}</p></div></div>
 <div class="termexample"><div>${cut(k,n,name,Math.max(0,movies[k][4][n]-3),10)}<div class="cit">${movies[k][1]}</div></div><div><span class="label">Try this direction</span><p>${tip}</p><div class="flow" style="margin-top:14px"><a class="tiny" href="#term-${terms[(i+1)%terms.length][8]}">Next term →</a><a href="#brief" class="small">Brief ↓</a></div></div></div>`;
 $('#pin').onclick=()=>{if(saved.has(i))saved.delete(i);else saved.add(i);keep('saved',[...saved]);plan();card(i);toast(saved.has(i)?'Saved to your brief':'Removed from your brief')};
 listing();const target=$('#terms a.active'),list=$('#terms');if(target)list.scrollTop=target.offsetTop-list.clientHeight*.42;
 if(go)$(innerWidth>850?'.termwork':'#focuscard').scrollIntoView()
 }
 $('#filterterm').oninput=match;card(0);plan();
 const deep=window.goDeep;window.goDeep=key=>{if(key.startsWith('term-')){let i=terms.findIndex(t=>t[8]===key.slice(5));if(i!==-1){if(!['All',terms[i][1]].includes(category))category='All';$('#filterterm').value='';card(i,true)}}else deep?.(key)};
 terms.forEach(t=>items.push(['term-'+t[8],t[0],t.join(' ')]));
 const rounds=[
 ['Your shopkeeper’s dance feels weightless. There’s one afternoon left.',['Add cloth simulation','Lock the supporting foot','Double the texture size'],1,'A sliding sole tells the eye there’s no load on it. Check the hips passing over the planted foot before refining sleeves.','plant'],
 ['The joke dies because the old singer blends into the set.',['Give him more wrinkles','Add a second light show','Clear space behind the raised hand'],2,'The gesture needs a readable outline. Move the neon behind the action or switch it off for the accent.','space'],
 ['Players miss who controls the ball when the sound is off.',['Change the silhouette of the possession marker','Add more bass','Give both sides identical flashing trails'],0,'A distinct shape survives muting, color loss and small screens. The arrangement can reinforce it.','hierarchy']];
 const answers={};function quiz(){let i=Object.keys(answers).length;$('#quiz').innerHTML=rounds.map(([q,opts,j,why,term],n)=>`<div class="question"><h4>${pad(n+1)} &nbsp; ${q}</h4><div class="chips">${opts.map((o,x)=>`<button data-r="${n}" data-option="${x}" aria-pressed="${answers[n]===x}" class="chip ${answers[n]===x?'on':''}">${o}</button>`).join('')}</div>${answers[n]===undefined?'':`<p><b class="lime">${answers[n]===j?'Yes.':'Try another pass.'}</b> ${why} &nbsp; <a href="#term-${term}">See the diagram ↗</a></p>`}</div>`).join('')+'<div class="mono lime">'+i+' of 3 tried &nbsp; • &nbsp; '+rounds.filter((r,n)=>answers[n]===r[2]).length+' solved</div>';$$('#quiz [data-r]').forEach(b=>b.onclick=()=>{answers[b.dataset.r]=+b.dataset.option;quiz();$('#quiz [data-r="'+b.dataset.r+'"][data-option="'+b.dataset.option+'"]').focus({preventScroll:true})})}quiz()
};
