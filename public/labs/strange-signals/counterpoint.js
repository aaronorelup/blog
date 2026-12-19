/* The Department of Lost Property • original 8-second study. No media requests. */
window.installCounterpoint = function(){
  const root=document.getElementById('counterpoint');
  if(!root || root.dataset.ready)return;
  root.dataset.ready='true';
  root.innerHTML=`
    <div class="cp-head"><div><div class="mono">Original study &nbsp; / &nbsp; 08 SEC</div><h3>The singing flask</h3></div>
    <p>Two municipal clerks must hear the flask sing in both voices before they can transfer it. Watch the first offer. Does a near miss deserve a duet?</p></div>
    <div class="cp-stage"><canvas width="1120" height="480" role="img" aria-label="Two clerks exchange a singing flask across a lost property desk. The clerk on the left feints, tosses it, and both clerks catch it together."></canvas></div>
    <div class="cp-deck">
      <button type="button" class="cp-run">▶ Play</button>
      <button type="button" class="cp-sound" aria-pressed="false">Sound off</button>
      <input type="range" min="0" max="7999" value="0" step="1" aria-label="Position in the eight-second scene">
      <span class="cp-time">0.00 s</span>
    </div>
    <div class="cp-cues" aria-label="Jump to a moment"></div>
    <div class="cp-controls">
      <div><div class="mono">What changes the music?</div>
        <div role="group" aria-label="When the music changes"><button type="button" data-rule="touch" aria-pressed="true">Touch</button><button type="button" data-rule="near" aria-pressed="false">Proximity</button></div>
        <p class="cp-why"></p></div>
      <div><div class="mono">Where does the detail go?</div>
        <div role="group" aria-label="Give more movement to"><button type="button" data-detail="offer" aria-pressed="false">The offer</button><button type="button" data-detail="catch" aria-pressed="true">The catch</button></div>
        <p class="cp-motion"></p></div>
    </div>
    <div class="cp-voices"><span>Left · baritone</span><span>Right · soprano</span><span>Both · duet</span><span>Neither · whistle</span></div>
    <p class="cp-alert" role="status"></p>`;
  const find=s=>root.querySelector(s), canvas=find('canvas'), g=canvas.getContext('2d'), run=find('.cp-run'), snd=find('.cp-sound'), slider=find('input');
  const cues=[[0,'Offer'],[1.16,'Near miss'],[2.94,'Flight'],[3.55,'Catch'],[4.9,'Transfer'],[6.5,'Return']];
  find('.cp-cues').innerHTML=cues.map(([t,name])=>'<button type="button" data-cp="'+t+'">'+name+'</button>').join('');
  let t=0,play=false,audible=false,rule='touch',detail='catch',start=0,raf=0;
  const ink='#142532',paper='#fff2d1',sun='#ffda54',red='#ff6542',teal='#117f85',sage='#aec6b4';
  const {sin,cos,hypot,PI}=Math, TAU=PI*2;
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const u=(x,a,b)=>clamp((x-a)/(b-a));
  const ease=x=>x*x*(3-2*x);
  const smooth=(x,a,b)=>ease(u(x,a,b));
  function keys(x,K,soft=true){
    for(let j=1;j<K.length;j++){
      const [x1,v1]=K[j-1], [x2,v2]=K[j];
      if(x<x2){const q=u(x,x1,x2);return v1+(v2-v1)*(soft?ease(q):q)}
    }
    return K[K.length-1][1];
  }
  const point=(x,y)=>({x,y});
  function pose(t){
    const offer=detail==='offer',weight=detail==='catch';
    const fling=u(t,2.5,3.34),lift=t>2.5&&t<3.34;
    const reach=keys(t,[[0,0],[.46,.32],[1.12,1],[1.32,1],[1.75,0],[2.5,.22],[3.34,.79],[4.4,.47],[5.1,.25],[6.5,.7],[7.6,0]]);
    let x=keys(t,[[0,380],[.3,offer?361:387],[1.1,539],[1.35,539],[1.61,offer?348:384],[1.86,383],[2.3,368],[2.5,424],[3.34,580],[3.63,weight?595:580],[4.08,564],[4.46,565],[5.23,737],[5.84,733],[6.44,541],[6.68,541],[7.7,380]]);
    let y=keys(t,[[0,272],[.32,offer?301:272],[.83,offer?244:269],[1.2,268],[1.35,268],[1.65,offer?245:268],[2,281],[2.29,335],[2.5,257],[3.34,257],[3.5,weight?343:277],[3.74,weight?260:270],[3.94,weight?284:274],[4.2,273],[4.46,273],[5.12,242],[5.42,253],[5.84,253],[6.44,285],[6.68,285],[7.54,272]]);
    // At the release and catch, join the hand paths to the parabola at its own velocity.
    const speed=4*137/.84;
    if(t>=2.29 && t<2.5){
      const a=u(t,2.29,2.5);
      y=335-78*ease(a)+.21*speed*a*a*(1-a);
      x-=.21*(156/.84)*a*a*(1-a);
    }
    if(lift){x=424+156*fling;y=257-4*fling*(1-fling)*137}
    if(t>=3.34 && t<3.5){
      const a=u(t,3.34,3.5);
      y+=(weight?1:.32)*.16*speed*a*(1-a)**2;
      x+=.16*156/.84*a*(1-a)**2;
    }
    const angle=keys(t,[[0,0],[.52,offer?-.24:0],[1.03,offer?.19:0],[1.31,.04],[1.52,offer?.5:.05],[1.78,offer?-.34:-.04],[2.3,-.17],[2.5,0],[3.34,0],[3.54,weight?.38:0],[3.8,weight?-.13:0],[4.1,0],[4.95,.12],[5.3,-.09],[5.82,0],[6.38,-.15],[6.71,0],[7.53,0]])+TAU*fling;
    const gripL=point(x-37*cos(angle)-13*sin(angle),y+13*cos(angle)-37*sin(angle));
    const gripR=point(x+37*cos(angle)-13*sin(angle),y+13*cos(angle)+37*sin(angle));
    const airL=point(keys(t,[[2.5,387],[2.67,434],[2.95,433],[3.34,543]]),keys(t,[[2.5,270],[2.66,210],[2.99,244],[3.34,270]]));
    const airR=point(keys(t,[[0,764],[.76,712],[1.17,652],[1.46,668],[1.97,747],[2.62,719],[3.09,709],[3.34,617]]),keys(t,[[0,326],[.77,307],[1.2,281],[1.57,282],[2.3,325],[3.04,212],[3.34,270]]));
    const looseL=point(keys(t,[[4.35,528],[4.8,449],[5.4,370],[5.86,387],[6.44,504]]),keys(t,[[4.35,286],[4.73,320],[5.42,331],[6.44,298]]));
    const looseR=point(keys(t,[[6.76,578],[7.24,677],[7.87,764]]),keys(t,[[6.76,298],[7.25,276],[7.88,326]]));
    const L=lift?airL:t>4.35&&t<6.44?looseL:gripL;
    const R=t<3.34?airR:t>6.76?looseR:gripR;
    const dl=hypot(L.x-gripL.x,L.y-gripL.y), dr=hypot(R.x-gripR.x,R.y-gripR.y);
    const contact=(L===gripL?1:0)+(R===gripR?2:0);
    const voices=rule==='touch'?contact:((dl<145?1:0)+(dr<145?2:0));
    const push=weight?keys(t,[[0,0],[3.34,0],[3.55,1],[3.79,-.22],[4.19,0]]):0;
    return {x,y,angle,L,R,contact,voices,reach,push};
  }
  function fill(c,stroke=0){g.fillStyle=c;g.fill();if(stroke){g.strokeStyle=ink;g.lineWidth=stroke;g.stroke()}}
  function box(x,y,w,h,c,r=0,stroke=0){g.beginPath();g.roundRect(x,y,w,h,r);fill(c,stroke)}
  function oval(x,y,rx,ry,c,stroke=0){g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);fill(c,stroke)}
  function line(a,b,c,w=3){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
  function polygon(c,p,stroke=0){g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.closePath();fill(c,stroke)}
  function txt(text,x,y,size,c=ink,align='center',family='monospace'){g.fillStyle=c;g.textAlign=align;g.font='bold '+size+'px '+family;g.fillText(text,x,y)}
  function at(x,y,a,fn){g.save();g.translate(x,y);g.rotate(a);fn();g.restore()}
  function office(){
    box(0,0,1120,480,'#e6dec3');
    for(let i=0;i<2;i++) {
      const origin=i?846:-82;
      box(origin,0,356,407,'#648a83');
      for(let j=0;j<12;j++){
        const x=origin+10+j%3*113, y=10+Math.floor(j/3)*94;
        box(x,y,109,89,'#93b2a0');box(x+30,y+20,50,22,'#527972',3);
        box(x+34,y+23,42,15,paper);txt(String(110+i*12+j),x+55,y+35,13);
        line([x+42,y+61],[x+68,y+61],'#416864',8);
      }
    }
    polygon('#ffffff44',[[694,0],[905,0],[534,405],[323,405]]);
    for(let x=283;x<846;x+=36)line([x,334],[x,402],'#b5b199',2);
    box(274,317,572,14,'#b8b69c');box(274,312,572,6,'#74958c');
    box(324,10,144,57,ink,2);
    txt('MUNICIPAL',396,32,16,paper);txt('LOST PROPERTY',396,56,16,sun);
    box(717,20,110,69,'#c8bfa1',2);txt('DESK',772,42,15);txt('04',772,77,41,ink,'center','Arial');
  }
  function clerk(p,left){
    const sign=left?1:-1, hand=left?p.L:p.R;
    const bend=left?p.reach:clamp((760-hand.x)/155);
    const anticipation=detail==='offer'?keys(t,[[0,0],[1.28,0],[1.55,1],[1.89,-.14],[2.3,0]]):0;
    const headY=151+14*bend+26*p.push-(left?anticipation*17:0)+3*sin(TAU*t/2);
    const headX=left?202+66*bend:918-65*bend;
    const tone=left?'#b75c3b':'#ffac73',coat=left?teal:red,shade=left?'#075862':'#bb3f26';
    const shoulder=point(headX+sign*24,headY+98);
    at(headX,headY,0,()=>{
      g.scale(sign,1);
      polygon(shade,[[-99,98],[-57,66],[41,76],[101,260],[-129,260]],4);
      polygon(coat,[[-64,69],[10,65],[56,80],[102,269],[-81,269]]);
      box(-23,16,52,74,tone,2,4);
      polygon(paper,[[-51,64],[16,86],[39,71],[55,121],[17,97],[-7,130]],3);
      at(16,95,-.17+bend*.18+p.push*.33+anticipation*.41,()=>{
        polygon(ink,[[-9,0],[9,0],[6,23],[18,91],[3,112],[-15,91],[-5,23]]);
        line([-10,58],[11,50],sun,5);
      });
      at(-47,144,-.03,()=>{box(-24,-14,57,38,paper,2,3);box(-18,-8,16,24,shade);line([3,-3],[25,-3],ink);line([3,5],[20,5],ink)});
      at(0,0,clamp(Math.atan2(p.y-headY,Math.abs(p.x-headX))*.44,-.29,.26)+.08*p.push,()=>{
        if(!left)oval(-48,-54,42,44,ink);
        box(-62,-74,123,138,tone,left?[45,37,16,31]:[53,56,54,43],4);
        if(left){
          box(-68,-77,119,42,ink,12);box(-72,-54,36,64,ink,12);
          polygon(ink,[[7,-50],[71,-50],[83,-91],[32,-75],[-44,-85],[-62,-43]]);
        }else{
          oval(-25,-35,59,62,ink);oval(25,-55,44,34,ink);
          oval(-58,-10,29,52,ink);
          box(-62,-78,46,8,sun,4);
        }
        oval(-49,9,16,19,tone,3);oval(-49,9,4,6,ink);
        polygon(tone,[[56,-13],[82,10],[57,14]],3);
        const blink=t>(left?1.51:3.48)&&t<(left?1.64:3.61);
        for(const x of [5,47]){
          oval(x,-6,16,blink?2:19,paper,3);
          if(!blink)oval(x+7,-6+clamp((p.y-headY)/22,-6,7),6,10,ink);
          line([x-12,-34],[x+12,-34+(left?4:-6)],ink,6);
        }
        if(left){line([-39,-9],[-12,-9],ink,4);line([21,-9],[31,-9],ink,4);box(2,21,63,14,ink,6)}
        line([27,42],[47,41],ink,4);
      });
    });
    return {hand,shoulder,sign,coat,shade,left};
  }

  function arm(r,p){
    const {left,hand:h,shoulder:s,sign,coat,shade}=r;
    const closed=!!(p.contact&(left?1:2));
    const grip=smooth(t,3.12,3.34);
    const fingerCurl=closed?1:(t>=3&&t<=3.34?grip*.62:0);
    const tilt=closed?Math.atan2(sin(p.angle),cos(p.angle))*sign*.62:clamp((h.y-s.y)/180,-.46,.5);
    const wrist=point(h.x-33*sign*cos(tilt),h.y-33*sin(tilt));
    const dx=wrist.x-s.x,dy=wrist.y-s.y,len=hypot(dx,dy)||1;
    const height=Math.sqrt(Math.max(36,145**2-len*len/4));
    const e=point((wrist.x+s.x)/2-sign*height*dy/len,(wrist.y+s.y)/2+sign*height*dx/len);
    const upper=[s.x,s.y], elbow=[e.x,e.y], lower=[wrist.x,wrist.y];
    line(upper,elbow,ink,68);line(elbow,lower,ink,59);
    line(upper,elbow,shade,61);line(elbow,lower,coat,52);
    line([e.x,e.y-12],[wrist.x,wrist.y-12],left?'#39aaa6':'#ff8665',7);
    at(wrist.x,wrist.y,Math.atan2(wrist.y-e.y,wrist.x-e.x),()=>{
      box(-24,-27,28,54,paper,3,3);oval(-13,14,4,4,ink);
    });
    at(h.x,h.y,0,()=>{
      g.scale(sign,1);g.rotate(tilt);
      oval(-9,1,30,25,paper,3);
      for(let i=0;i<4;i++){
        const y=-17+i*12,stretch=[29,35,31,23][i];
        at(-1,y,(i-1.5)*(.29-.22*fingerCurl)-.18*(1-fingerCurl),()=>{
          box(0,-7,stretch-12*fingerCurl,14,paper,7,2);
        });
      }
    });
    return ()=>{
      at(h.x,h.y,0,()=>{
        g.scale(sign,1);g.rotate(tilt-.7+.55*fingerCurl);
        box(-16,-24,38,18,paper,9,3);
        if(closed){
          for(let j=0;j<3;j++)box(-3,-4+j*11,18-j*2,12,paper,6,2);
        }
      });
    };
  }
  function flask(p){
    at(p.x,p.y,p.angle,()=>{
      box(-23,-65,46,35,'#6eb3aa',6,4);
      box(-26,-75,52,22,ink,5);
      for(let i=-18;i<22;i+=7)line([i,-70],[i,-60],sage,2);
      box(-32,-45,64,99,sun,16,4);box(-30,22,60,24,'#efa235',8);
      box(-30,-10,60,36,paper,2);
      txt('♪',0,17,29,ink,'center','Georgia');
      box(-32,42,64,14,teal,5,4);box(-24,-37,9,21,paper,4);
      line([-33,28],[33,28],ink,3);
    });
    const signal=p.voices===3?sun:p.voices===2?red:p.voices===1?teal:paper;
    for(let j=0;j<2;j++){
      const wave=(t*1.8+j*.5)%1;
      g.save();g.globalAlpha=(1-wave)*.92;
      if(p.voices===0 || p.voices&1)txt('♪',p.x-57-wave*51,Math.max(121,p.y-41-wave*43),32+wave*14,p.voices===3?teal:signal);
      if(p.voices===0 || p.voices&2)txt('♫',p.x+55+wave*47,Math.max(111,p.y-37-wave*56),32+wave*14,p.voices===3?red:signal);
      g.restore();
    }
  }
  function paint(){
    const p=pose(t);
    g.setTransform(canvas.width/1120,0,0,canvas.height/480,0,0);
    g.lineCap='round';g.lineJoin='round';
    office();
    if(t>3.87 && t<6.38){
      const k=keys(t,[[3.87,1.42],[4.01,.88],[4.09,1],[6.19,1],[6.38,.8]]);
      at(573,131,-.17,()=>{
        g.globalAlpha=smooth(t,3.87,3.95)*(1-smooth(t,6.19,6.38));
        g.scale(k,k);
        g.strokeStyle='#a43328';g.lineWidth=4;g.strokeRect(-75,-26,150,52);
        g.lineWidth=1;g.strokeRect(-70,-21,140,42);
        txt('CONFIRMED',0,8,23,'#a43328');
      });
    }
    const left=clerk(p,true),right=clerk(p,false);
    const lthumb=arm(left,p),rthumb=arm(right,p);
    flask(p);lthumb();rthumb();
    box(0,404,1120,76,ink);box(0,404,1120,12,'#b87949');box(0,404,1120,4,paper);
    oval(p.x,405,21+p.y*.15,4,'#623d33');
    for(const [x,label,on,col] of [[203,'L  /  BARITONE',p.voices&1,'#73e2dc'],[917,'R  /  SOPRANO',p.voices&2,'#ff8d6c']]){
      oval(x-115,447,9,9,on?col:'#505b61');
      txt(label,x+10,454,23,on?col:'#98a29f');
    }
    txt(['WHISTLE','BARITONE','SOPRANO','DUET'][p.voices],560,456,29,sun);
    for(let j=0;j<2;j++){
      const sign=j?1:-1;
      for(let i=0;i<9;i++){
        const height=3+Math.abs(sin(5*i-t*16))*(play?10:4);
        line([560+sign*(83+9*i),447-height],[560+sign*(83+9*i),447+height],sun,4);
      }
    }
    slider.value=Math.round(t*1000);
    slider.setAttribute('aria-valuetext',t.toFixed(2)+' seconds');
    slider.style.setProperty('--cp-play',t/8*100+'%');
    find('.cp-time').textContent=t.toFixed(2)+' s';
    const stage=t<.85?0:t<2.5?1:t<3.34?2:t<4.35?3:t<5.91?4:5;
    root.querySelectorAll('[data-cp]').forEach((b,i)=>b.setAttribute('aria-pressed',stage===i));
    root.querySelectorAll('.cp-voices span').forEach((b,i)=>b.classList.toggle('cp-on',i===(p.voices+3)%4));
    if(play && audible)sing(p);
  }
  // Vowel-like voices: a harmonic source into parallel resonant formants.
  // Pitch and amplitude glide continuously, even if a rule changes mid-note.
  let context, master, choir, lastVoice=-1;
  function openAudio(){
    if(context)return;
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)throw new Error('Audio unavailable');
    context=new Audio();
    master=context.createGain();master.gain.value=.95;master.connect(context.destination);
    choir=[
      [1,'sawtooth',[[520,6,.84],[1080,8,.4],[2450,11,.19]],.75],
      [2,'sawtooth',[[810,5,.62],[1710,8,.34],[3150,12,.14]],.57],
      [0,'sine',[],.19]
    ].map(([bit,type,bands,level])=>{
      const source=context.createOscillator(),amp=context.createGain();
      source.type=type; amp.gain.value=0;
      if(!bands.length)source.connect(amp);
      for(const [freq,q,val] of bands){
        const filter=context.createBiquadFilter(),volume=context.createGain();
        filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q;volume.gain.value=val;
        source.connect(filter);filter.connect(volume);volume.connect(amp);
      }
      if(context.createStereoPanner){
        const pan=context.createStereoPanner();pan.pan.value=bit===1?-.34:bit===2?.34:0;
        amp.connect(pan);pan.connect(master);
      }else amp.connect(master);
      source.start();
      return {bit,source,amp,level};
    });
  }
  const melody=[0,0,4,7,9,7,4,2,0,2,7,9,12,9,7,4,2,4,7,9,11,9,7,4,5,4,2,0,-3,-1,2,0];
  function sing(p){
    if(!context || context.state!=='running')return;
    const now=context.currentTime,idx=Math.floor(t*4)%32, note=melody[idx];
    const env=.52+.48*Math.pow(sin(PI*((t*4)%1)),.5);
    for(const v of choir){
      const on=v.bit?!!(p.voices&v.bit):p.voices===0;
      const hz=v.bit===0?854+(257-p.y)*2.75:
        (v.bit===1?123.47:369.99)*Math.pow(2,note/12)*(1+.005*sin(TAU*t*(v.bit===1?5:6)));
      v.source.frequency.setTargetAtTime(hz,now,.022);
      v.amp.gain.setTargetAtTime(on?v.level*env:0,now,p.voices!==lastVoice?.009:.023);
    }
    lastVoice=p.voices;
  }
  function quiet(){
    if(!context)return;
    const now=context.currentTime;
    for(const v of choir)v.amp.gain.setTargetAtTime(0,now,.009);
    lastVoice=-1;
  }
  function setAudio(on){
    audible=on;
    snd.textContent=on?'Sound on':'Sound off';snd.setAttribute('aria-pressed',on);
    if(!on)quiet();
    else {
      const failed=()=>{
        setAudio(false);
        find('.cp-alert').textContent='This browser could not play the voices. The desk lights still show each change.';
      };
      try{openAudio();context.resume().catch(failed)}catch{failed()}
    }
  }
  function step(now){
    if(!play)return;
    if(!root.isConnected||document.hidden){pause();return}
    t=((now-start)/1000+8)%8;
    paint();raf=requestAnimationFrame(step);
  }
  function pause(){
    cancelAnimationFrame(raf);play=false;quiet();
    run.textContent='▶ Play';paint();
  }
  function resume(){
    if(play)return;
    play=true;start=performance.now()-t*1000;run.textContent='Ⅱ Pause';
    if(audible && context?.state==='suspended')setAudio(true);
    raf=requestAnimationFrame(step);
  }
  function update(){
    root.querySelectorAll('[data-rule]').forEach(b=>b.setAttribute('aria-pressed',rule===b.dataset.rule));
    root.querySelectorAll('[data-detail]').forEach(b=>b.setAttribute('aria-pressed',detail===b.dataset.detail));
    find('.cp-why').textContent=rule==='touch'?'A voice joins when a glove touches the flask. The arc in midair belongs to the whistle.':'Each voice enters within reach. A duet announces the handoff even when the second glove stops short.';
    find('.cp-motion').textContent=detail==='offer'?'The wrist tips, the clerk leans and the tie swings after the retreat. The catch barely gives.':'Both elbows give under the falling weight. The flask dips, rebounds and settles. The first offer stays simple.';
    paint();
  }
  run.addEventListener('click',()=>play?pause():resume());
  snd.addEventListener('click',()=>{setAudio(!audible);if(audible)resume()});
  slider.addEventListener('input',()=>{t=+slider.value/1000;start=performance.now()-t*1000;paint()});
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const d=b.dataset;
    if(d.cp!==undefined){t=+d.cp;start=performance.now()-t*1000;paint()}
    if(d.rule){rule=d.rule;update()}
    if(d.detail){detail=d.detail;update()}
  });
  function offscreen(){
    if(play)pause();
    if(audible)setAudio(false);
    if(context?.state==='running')context.suspend().catch(()=>{});
  }
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(([e])=>{if(!e.isIntersecting)offscreen()});
    observer.observe(root);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)offscreen()});
  window.addEventListener('pagehide',offscreen);
  if('ResizeObserver' in window){
    new ResizeObserver(()=>{
      const w=Math.round(clamp(canvas.clientWidth*window.devicePixelRatio,640,2240));
      if(w!==canvas.width){canvas.width=w;canvas.height=Math.round(w*480/1120);paint()}
    }).observe(canvas);
  }
  update();
};

