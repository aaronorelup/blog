// The player is sandboxed without same-origin access. Use a one-way signal
// to ask the cassette to yield, and a dedicated channel to stop overlapping sound.
window.aoPlayerHandshake=(()=>{
  'use strict';
  const active=()=>document.querySelector('iframe[data-tape-player], #experiments iframe');
  let channel=null;
  function player(host){
    const ports=new MessageChannel(),port=ports.port1;
    parent.postMessage('ao-stage-attached',host,[ports.port2]);
    const players=new Set(),held=new Set();
    const notify=()=>port.postMessage('audible');
    const AC=window.AudioContext||window.webkitAudioContext;
    if(AC){
      const Wrapped=class extends AC {
        constructor(...args){
          super(...args);
          players.add(this);
          const update=()=>{
            if(this.state==='running'){held.delete(this);notify()}
            if(this.state==='closed'){players.delete(this);held.delete(this)}
          };
          this.addEventListener('statechange',update);
          update();
        }
      };
      window.AudioContext=Wrapped;
      if(window.webkitAudioContext)window.webkitAudioContext=Wrapped;
    }
    document.addEventListener('playing',e=>{
      if((e.target instanceof HTMLMediaElement)&&!e.target.muted&&e.target.volume>0)notify();
    },true);
    function stop(){
      for(const ctx of players)if(ctx.state==='running'){held.add(ctx);ctx.suspend().catch(()=>{})}
      for(const m of document.querySelectorAll('audio,video'))if(!m.muted&&!m.paused)m.pause();
    }
    function resume(e){
      if(!e.isTrusted||e.key==='Tab'||e.key==='Escape'||e.metaKey||e.ctrlKey||e.altKey)return;
      for(const ctx of held)if(ctx.state==='suspended')ctx.resume().catch(()=>{});
      held.clear();
    }
    port.onmessage=e=>{if(e.data==='hold')stop()};
    addEventListener('pointerdown',resume,true);
    addEventListener('keydown',resume,true);
    addEventListener('pagehide',stop);
  }
  addEventListener('message',e=>{
    const frame=active();
    if(!frame||e.origin!=='null'||e.source!==frame.contentWindow||e.data!=='ao-stage-attached'||e.ports.length!==1)return;
    channel?.close();
    const p=channel=e.ports[0];
    p.onmessage=event=>{
      if(frame.isConnected&&event.data==='audible')document.dispatchEvent(new Event('ao-tape-pause'));
    };
  });
  document.addEventListener('ao-tape-play',()=>channel?.postMessage('hold'));
  return ()=>'<script>('+String(player)+')('+JSON.stringify(location.origin)+')<\/script>';
})();


(()=>{
'use strict';
const frame=document.querySelector('iframe'),btn=document.querySelector('#expand'),info=document.querySelector('#loading');
const message=document.querySelector('#message'),retry=document.querySelector('#retry'),listen=document.querySelector('#listen');
const config=JSON.parse(document.querySelector('#record').textContent);
const policy="default-src 'none'; script-src 'unsafe-inline'; img-src data: blob:; style-src 'unsafe-inline'; media-src data: blob:; font-src data: blob:; form-action 'none'; base-uri 'none'; frame-src 'none'; connect-src data: blob:; object-src 'none'";
let immersive=false;
function mode(full){
  immersive=full;
  document.body.classList.toggle('immersive',full&&!document.fullscreenElement);
  btn.setAttribute('aria-pressed',String(full));
  btn.setAttribute('aria-label',btn.title=full?'Exit full screen':'Full screen');
  if(!frame.hidden)frame.focus({preventScroll:true});
}
btn.onclick=async()=>{
  if(document.fullscreenElement){await document.exitFullscreen();return}
  if(immersive){mode(false);return}
  if(document.fullscreenEnabled){try{await frame.requestFullscreen();return}catch{}}
  mode(true);
};
document.addEventListener('fullscreenchange',()=>mode(!!document.fullscreenElement));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&immersive&&!document.fullscreenElement)mode(false)});

// Transfer the identical offline master into the sandbox. The only two fetches
// are fixed same-origin assets with a digest from the reviewed compilation.
async function get(url,integrity){
  const response=await fetch(url,{integrity,credentials:'omit',mode:'same-origin'});
  if(!response.ok)throw Error();
  return response;
}
async function master(){
  const res=await get(listen.href,config.integrity);
  const blob=await res.blob();
  return new Promise((resolve,reject)=>{
    const r=new FileReader();r.onerror=reject;r.onload=()=>resolve(r.result.slice(r.result.indexOf(',')+1));r.readAsDataURL(blob);
  });
}
async function show(){
  const [sound,pictures]=await Promise.all([master(),config.extra?get(config.extra.url,config.extra.integrity).then(r=>r.json()):[]]);
  const html=config.html.replace(/\[\[record-data:(\d+)\]\]/g,(_,index)=>index==='0'?sound:pictures[Number(index)-1]);
  const head='<meta http-equiv="Content-Security-Policy" content="'+policy+'"><meta name="referrer" content="no-referrer">'+window.aoPlayerHandshake()+(window.aoCarryOnFrame?.(frame)||'');
  frame.onload=()=>{info.hidden=true;if(document.activeElement===document.body)frame.focus({preventScroll:true})};
  frame.hidden=false;
  await new Promise(resolve=>{
    const ready=()=>{
      if(!frame.isConnected||frame.clientWidth>1&&frame.clientHeight>1)resolve();
      else requestAnimationFrame(ready);
    };
    requestAnimationFrame(ready);
  });
  if(!frame.isConnected)return;
  frame.srcdoc=/<head(?:\s[^>]*)?>/i.test(html)?html.replace(/<head(?:\s[^>]*)?>/i,v=>v+head):html.replace(/^(?:\s*<!doctype[^>]*>)?(?:\s*<html[^>]*>)?/i,v=>v+head);
}
retry.onclick=()=>location.reload();
show().catch(()=>{
  window.aoCarryOn?.fail();
  frame.hidden=true;info.hidden=false;
  message.textContent='We couldn’t open the illustrated track.';retry.hidden=false;
});
})();
