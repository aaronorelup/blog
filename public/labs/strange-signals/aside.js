(()=>{
const ad='https://ovo.kyodo.co.jp/news/culture/a-1934132';
let audio;
const signal=async slide=>{
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC){toast('This browser does not have Web Audio.');return}
 audio??=new AC();await audio.resume();
 const t=audio.currentTime+.035,o=audio.createOscillator(),amp=audio.createGain();
 o.type='triangle';o.frequency.setValueAtTime(slide?680:220,t);
 if(slide){o.frequency.exponentialRampToValueAtTime(173,t+.122);o.frequency.exponentialRampToValueAtTime(220,t+.25)}
 amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(.135,t+.012);amp.gain.exponentialRampToValueAtTime(.0001,t+.72);
 o.connect(amp).connect(audio.destination);o.start(t);o.stop(t+.73);
 const mark=$('#pitchmarker');mark.setAttribute('opacity','1');$('#pitchname').textContent=slide?'Pitch dips, then settles on A':'Level pitch · A at 220 Hz';
 const start=performance.now()+35;
 function tick(now){if(!mark.isConnected||mark.dataset.id!==String(start))return;const x=Math.min(1,Math.max(0,(now-start)/720));mark.setAttribute('transform','translate('+(x*339)+' 0)');if(x<1)requestAnimationFrame(tick);else mark.setAttribute('opacity','0')}
 mark.dataset.id=start;requestAnimationFrame(tick)
};
const adjective=`<span lang="ja">気の抜けた</span> <i>ki no nuketa</i> suggests something deflated, a little goofy. <span lang="ja">肩ひじ張らない</span> <i>katahiji haranai</i> means relaxed and unpretentious.`;
window.studioSaying=()=>`<details class="artistaside"><summary>How the creator describes the finish in Japanese</summary><p>Speaking about a moving company’s commercial, Barbapapa wanted to make that loose, unforced CG as beautiful as possible. ${adjective}</p><p>My direction for an animator would be to leave the performer’s jaw a little wooden and spend time on the delayed motion of the wrists. That allocation is my reading of the singing show. The artist was describing a different commission.</p><div class="cit">${ext(ad,'Kyodo / OVO · January 2024')} · <a href="#inside-solo">More in English</a></div></details>`;
window.installAside=i=>{
 const el=$('#fileaddon');
 if(!i){
 el.innerHTML=`<div class="mono lime">Two accounts / one original source</div><h3>What the report adds</h3>
 <div class="pair"><div><h4>A rumor with a timeline</h4><p>Yutura’s December 1 report puts the first puzzling poker message around spring 2023. At a META TAXI event in October 2025, a stranger greeted the creator like an acquaintance. The alleged impersonation was happening in person.</p><p>The reported dispute with a supposed former partner would conveniently explain why that partner couldn’t contact the creator. Barbapapa denies any such falling out. The article condenses the broadcast and the creator’s posts. It supplies chronology, with no second eyewitness interview to verify the story.</p>${cite('report','live')}</div>
 <div><h4>Why show the outtakes?</h4><p>A public upload can be copied. An unused arrangement and an editable door mechanism are different kinds of evidence. Someone who can open a session, isolate a sound and explain a failed experiment can tell us how things were made.</p>
 <p>That’s why I give more weight to the demonstration and the explicit answer about working alone than to the number of voices, accounts or names on a release.</p><div class="flow"><a href="#inside-sound-2716">Hear the leftovers →</a><a href="#inside-motion-3299">Move the door →</a></div></div></div>
 <div class="bylinegrid"><div><b>2016</b><span>First upload, a hobby pursued alone.</span></div><div><b>~2018</b><span>The VTuber boom prompts a turn toward CG.</span></div><div><b>2024</b><span>Teaching procedural animation in Blender.</span></div><div><b>2025</b><span>Talking about an Unreal game in progress.</span></div></div><div class="flow">${cite('cg')}<a href="#inside-motion-4113">The game at 1:08:33 ↗</a></div>
 <h3>Loose can still be beautiful.</h3><p>In January 2024, speaking specifically about a moving company’s commercial, Barbapapa describes trying to make an unforced style of CG as beautiful as possible. Two expressions in that comment are worth keeping.</p>
 <div class="pair phrasepair"><div><b lang="ja">気の抜けた</b><i>ki no nuketa</i><p>Some of the air has gone out of it. In this context I hear an affectionate goofiness. A vacant stare in an impeccably timed close-up would do it.</p></div><div><b lang="ja">肩ひじ張らない</b><i>katahiji haranai</i><p>At ease, without putting on airs. Imagine someone attempting an astonishingly fluid dance without ever changing the expression they wear at the bus stop.</p></div></div>
 <p class="cit">English readings and invented examples. ${ext(ad,'Read the original comment at Kyodo / OVO')} · <a href="#look-don">Apply it to the song show →</a></p>`;return}
 if(i===1){
 el.innerHTML=`<div class="mono lime">Studio conversation / plug+ · 2024</div><h3>The hi-hat that wasn’t there</h3>
 <div class="pair"><div><h4>What r-906 heard</h4><p>The producer tends to pack a drop with hi-hats. Barbapapa uses them so sparingly that when the bright metallic hiss finally arrives, it feels like a lift. The interviewer asks whether that restraint is deliberate.</p></div>
 <div><h4>What Barbapapa remembers</h4><p>The answer is funny. Barbapapa used to be unsure how to use hi-hats and still forgets to put them in. The other producer’s response is to keep doing it.</p></div></div>
 <p>There’s a useful limit on style analysis here. You can hear a real effect even if the person making it never planned it. In a game I’d save a high percussion layer for the first moment the player can move again.</p>${cite('plug')}
 <div class="flow"><a href="#process">How the bass is built →</a><a href="#lyrics">Words, mistakes and meaning →</a></div>
 <div class="handson"><div><div class="mono lime">Ear study / 0.72 seconds</div><h4>Draw a spring into a note</h4><p>The file tour gives us a second way to change how a beat feels. Both buttons play the same triangle wave with the same fade. Only its pitch changes. The lower dip and return make the note feel like it hit something.</p><div class="flow"><button class="tiny" id="playsteady">▶ Level</button><button class="tiny on" id="playbent">▶ Swoop</button></div></div>
 <div><svg viewBox="0 0 400 178" role="img" aria-label="Pitch on a logarithmic scale. A level line at 220 hertz and a curve from 680 to 173 and back to 220 hertz."><g stroke="#394148"><path d="M42 23H381M42 110H381M42 129H381M42 14V144H381"/></g><g fill="#c4c9cb" font-size="11" font-family="monospace"><text x="10" y="27">680</text><text x="10" y="114">220</text><text x="10" y="133">173</text><text x="42" y="165">0 s</text><text x="335" y="165">0.72 s</text></g><path d="M42 110H381" stroke="#90e8f5" stroke-width="4"/><path fill="none" d="M42 23L99 129L160 110H381" stroke="#dcff64" stroke-dasharray="8 3" stroke-width="3"/><path id="pitchmarker" d="M42 13V143" stroke="#ff583f" opacity="0" stroke-width="2"/></svg><span class="mono" id="pitchname" aria-live="polite">Original illustration · pitch in Hz</span></div></div>
 <div class="flow"><a href="#inside-sound-2630">Pitch envelope at 43:50 ↑</a><button class="tiny" ${clickplay('hiDJJL5AaBQ',0,18)}>▶ Finished film · 173</button><a href="#sound">Try the red and blue mix →</a></div>`;
 $('#playsteady').onclick=()=>signal(false);$('#playbent').onclick=()=>signal(true);return}
 el.innerHTML=`<div class="mono lime">Working example / geometry nodes</div><h3>A doorway you can drag</h3>
 <div class="handson"><div><h4>One number does two jobs</h4><p>Slide the door. The thin frame moves with the opening. A different part of the landscape becomes visible every time. Switch to outlines to see the two closed paths that define the wall.</p>
 <label class="mono" for="doorx">Door position <output id="doorpct"></output></label><input type="range" id="doorx" value="39" min="0" max="100"><button class="tiny" id="outline" aria-pressed="false">Show outlines</button></div>
 <div><svg viewBox="0 0 480 305" role="img" aria-label="A rectangular opening in a salmon colored wall reveals a different part of a fixed street as the slider moves."><rect width="480" height="305" fill="#98d7db"/><circle cx="327" cy="91" r="47" fill="#fff197"/><path fill="#32888e" d="M0 180L125 92L311 197L433 119L480 181V305H0Z"/><g fill="#fbf2d9" stroke="#15212c" stroke-width="2"><path d="M0 121h79v130H0zM110 146h93v118h-93zM260 184h62v62h-62zM384 115h96v120h-96z"/></g>
 ${[4,117,267,395].map((left,n)=>Array.from({length:6},(_,j)=>`<rect fill="#23536a" x="${left+18*(j%3)}" y="${[134,156,192,127][n]+Math.floor(j/3)*22}" width="10" height="15"/>`).join('')).join('')}
 <path fill="#39434e" d="M0 224H480V305H0Z"/><path d="M0 236H480" stroke="#f9cf63" stroke-width="5" stroke-dasharray="28 14"/>
 <path id="wallpath" fill-rule="evenodd" fill="#e76043" stroke="#fff1bf" stroke-width="2"/><g id="doorframe" fill="none" stroke="#1e1a23" stroke-width="6"><path d="M-6 261V54H118V261"/><path d="M0 261V60H112V261" stroke="#ffcc8e"/></g></svg><div class="mono">Original 2D model · nested paths</div></div></div>
 <div class="pair"><div><h4>What Blender does</h4><p>In the demonstration, the Fill Curve node fills the area between nested outlines. Change the location of the inner rectangle and the opening has to follow. The study above uses the equivalent even–odd fill rule in a browser.</p><p>The CGWORLD class listing gives another application, tentacles. A flexible chain and a rigid doorway look very different. In both cases it’s worth asking what has to stay connected when a single value changes.</p>${cite('nodes')} <a href="#inside-motion-3299">Watch at 54:59 ↑</a></div>
 <div><h4>What stays fixed in an AI shot?</h4><p>In the 2023 interview Barbapapa describes a Blender camera move that survived a change of visual world. The prompts changed with the camera. Exporting the base movie took ten to fifteen hours, longer than the batch processing. They tried mixing adjacent frames to smooth the transitions.</p><p>Try the same thought experiment with the door. Replace the entire street with a coral reef. If the frame keeps its trajectory and the opening follows it, the cut can read as a single continuous movement.</p>${cite('note')} <a href="#lab">Direct a whole plaza →</a></div></div>`;
 const slider=$('#doorx'),outline=$('#outline'),wall=$('#wallpath');
 slider.oninput=()=>{const x=30+3.08*slider.value;$('#doorpct').textContent=slider.value+'%';wall.setAttribute('d','M10 12H470V261H10Z M'+x+' 60h112v200h-112z');$('#doorframe').setAttribute('transform','translate('+x+' 0)')};
 outline.onclick=()=>{const line=outline.getAttribute('aria-pressed')==='false';wall.setAttribute('fill',line?'none':'#e76043');outline.textContent=line?'Fill the wall':'Show outlines';outline.setAttribute('aria-pressed',line);$('#doorframe').setAttribute('opacity',line?0:1)};
 slider.oninput()
}
})();
