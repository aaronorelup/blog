// The Bottom of the Cup Philharmonic. Nothing here is a recording: every
// note is worked out and played in the browser, so a sleeping player can join
// on the next bar and the whole band can speed up when somebody stirs the tea.
const hz=m=>440*2**((m-69)/12)
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))

// One waltz, 32 bars: A A' B A'. Root, fifth and close voicing for each bar.
const Gm={r:43,f:38,t:[55,58,62]},GmB={r:46,f:43,t:[55,58,62]},Cm={r:48,f:43,t:[55,60,63]},
  D7={r:38,f:45,t:[54,57,60]},G7={r:47,f:43,t:[55,59,65]},A7={r:49,f:45,t:[55,57,64]},GmD={r:38,f:43,t:[55,58,62]},
  Eb={r:39,f:46,t:[55,58,63]},Bb={r:46,f:41,t:[53,58,62]},F7={r:41,f:48,t:[57,60,63]}
const A1=[Gm,GmB,Cm,Cm,D7,D7,Gm,D7], A2=[Gm,G7,Cm,A7,GmD,D7,Gm,Gm], B=[Eb,Eb,Bb,Bb,F7,F7,Bb,D7]
const CHORDS=[...A1,...A2,...B,...A2]
// [beat, length, note] in each bar.
const a1=[[[0,1,74],[1,1,79],[2,1,78]],[[0,2,79],[2,1,74]],[[0,1,75],[1,.5,74],[1.5,.5,72],[2,1,75]],[[0,2.6,79]],
  [[0,1,78],[1,1,81],[2,.5,79],[2.5,.5,78]],[[0,1,75],[1,1,74],[2,1,72]],[[0,1,70],[1,1,74],[2,1,79]],[[0,2,78],[2,1,74]]]
const a2=[[[0,1,74],[1,1,79],[2,1,78]],[[0,2,79],[2,1,77]],[[0,1,75],[1,1,79],[2,1,84]],[[0,1,82],[1,1,81],[2,1,79]],
  [[0,1,82],[1,.5,81],[1.5,.5,79],[2,1,74]],[[0,1,78],[1,1,81],[2,1,78]],[[0,2.7,79]],[[2,1,74]]]
const b=[[[0,2,79],[2,1,82]],[[0,2,87],[2,1,86]],[[0,1,86],[1,.5,84],[1.5,.5,82],[2,1,77]],[[0,2.7,82]],
  [[0,1,84],[1,1,81],[2,1,87]],[[0,1,86],[1,1,84],[2,1,81]],[[0,2,82],[2,1,77]],[[0,1,81],[1,1,78],[2,1,74]]]
const TUNE=[...a1,...a2,...b,...a2]
// The second soprano takes the nearest note of the chord under the tune.
const under=(m,c)=>{const pcs=[c.r,...c.t].map(n=>n%12);let n=m-3;while (!pcs.includes(n%12)) n--;return n}
const GLISS=[50,55,57,58,60,62,63,66,67,69,70,72,74,75,78,79,81,82]
export const PLAYERS=['digby','crab','octopus','cubes','earl','lemon','gaston']
const PAN={digby:-.55,crab:-.3,octopus:.5,cubes:.05,earl:-.12,lemon:.1,gaston:.62,betty:0}
const LEVEL={digby:.78,crab:1.25,octopus:.60,cubes:.74,earl:.235,lemon:.17,gaston:.27,betty:.72}
const WET={digby:.2,crab:.34,octopus:.5,cubes:.62,earl:.8,lemon:.6,gaston:.3,betty:1}
// Nobody down here is a machine. The biscuit is early, the choir is late.
const LOOSE={digby:[-.004,.008],crab:[0,.007],octopus:[.006,.014],cubes:[.014,.018],earl:[.004,.012],gaston:[.008,.012],lemon:[.012,.016]}

export function createBand(ctx) {
  const sr=ctx.sampleRate
  const node=(type,set={},...to)=>{
    const n=ctx['create'+type]()
    for (const [k,v] of Object.entries(set)) if (n[k] instanceof AudioParam) n[k].value=v;else n[k]=v
    for (const d of to) n.connect(d)
    return n
  }
  // A soft limiter keeps seven instruments and a whale under control.
  const round=new Float32Array(1025)
  for (let i=0;i<1025;i++) {const x=i/512-1;round[i]=Math.abs(x)<.7?x:Math.sign(x)*(.7+.27*Math.tanh((Math.abs(x)-.7)/.27))}
  const soft=node('WaveShaper',{curve:round},ctx.destination)
  const limit=node('DynamicsCompressor',{threshold:-13,knee:16,ratio:5,attack:.004,release:.18},soft)
  const master=node('Gain',{gain:.0001},limit)
  const surface=node('BiquadFilter',{type:'lowpass',frequency:900,Q:.4},master)
  // Water never holds still, so neither does the pitch.
  const music=node('Gain',{gain:1},node('Gain',{gain:.62},surface))
  const sway=node('Delay',{delayTime:.011},node('Gain',{gain:.62},surface))
  music.connect(sway)
  const tide=node('Gain',{gain:.0021},sway.delayTime)
  node('Oscillator',{frequency:.43},tide).start()
  node('Oscillator',{frequency:.171},tide).start()
  const fx=node('Gain',{gain:.9},master)
  // The room is a porcelain cup, so it rings a little.
  const hall=ctx.createBuffer(2,Math.floor(sr*2.7),sr)
  for (let c=0;c<2;c++) {
    const d=hall.getChannelData(c)
    let lp=0
    for (let i=0;i<d.length;i++) {
      const t=i/sr
      lp+=(Math.random()*2-1-lp)*(.55*Math.exp(-t*1.5)+.05)
      d[i]=lp*Math.exp(-t*2.5)*Math.min(1,t*90)
    }
  }
  const verb=node('Convolver',{buffer:hall},node('Gain',{gain:.95},surface))
  const verbFx=node('Convolver',{buffer:hall},node('Gain',{gain:.6},master))
  const bus={}
  for (const id of [...PLAYERS,'betty']) {
    const pan=node('StereoPanner',{pan:PAN[id]},music)
    const send=node('Gain',{gain:WET[id]},verb)
    const tone={gaston:['peaking',620,-7],cubes:['highpass',430,0],octopus:['peaking',520,-5],digby:['lowshelf',150,6.5],lemon:['peaking',2600,-6],earl:['highshelf',3200,-4]}[id]
    const shape=tone?node('BiquadFilter',{type:tone[0],frequency:tone[1],gain:tone[2],Q:.8},pan,send):null
    bus[id]=shape?node('Gain',{gain:LEVEL[id]},shape):node('Gain',{gain:LEVEL[id]},pan,send)
  }
  const wave=amps=>ctx.createPeriodicWave(new Float32Array(amps.length+1),new Float32Array([0,...amps]))
  const brass=wave([1,.86,.7,.52,.36,.25,.16,.1,.07,.04])
  const reed=wave([1,.42,.72,.3,.5,.2,.34,.13,.22,.09,.15,.06,.1])
  const noise=ctx.createBuffer(1,sr*2,sr)
  {const d=noise.getChannelData(0);for (let i=0;i<d.length;i++) d[i]=Math.random()*2-1}
  const env=(p,t,...pts)=>{p.setValueAtTime(.0001,t);for (const [at,v] of pts) p.linearRampToValueAtTime(Math.max(.0001,v),t+at)}
  function hiss(t,len,type,f,q,level,to) {
    const g=node('Gain',{},to)
    env(g.gain,t,[.006,level],[len,0])
    const s=node('BufferSource',{buffer:noise,loop:true},node('BiquadFilter',{type,frequency:f,Q:q},g))
    s.start(t,Math.random());s.stop(t+len+.02)
    return g
  }
  // Struck and plucked things are cheaper to work out once per note.
  const cache=new Map()
  function cached(key,seconds,fill) {
    if (!cache.has(key)) {
      const buf=ctx.createBuffer(1,Math.floor(seconds*sr),sr)
      fill(buf.getChannelData(0))
      cache.set(key,buf)
    }
    return cache.get(key)
  }
  function strike(buffer,t,v,to,rate=1) {
    const s=node('BufferSource',{buffer},node('Gain',{gain:v},to))
    s.playbackRate.value=rate
    s.start(t)
  }
  const string=m=>cached('h'+m,2.4,d=>{
    const n=sr/hz(m)-.5, len=Math.floor(n), frac=n-len
    const line=new Float32Array(len+1)
    let lp=0
    for (let i=0;i<line.length;i++) {lp+=((Math.random()*2-1)-lp)*.42;line[i]=lp}
    let i=0,last=0
    const keep=.9965-Math.max(0,m-60)*.00012
    for (let k=0;k<d.length;k++) {
      const a=line[i],c=line[(i+1)%line.length], y=c+(a-c)*frac
      const next=keep*(.5*y+.5*last)
      last=y
      line[i]=next
      i=(i+1)%line.length
      d[k]=y*1.7*Math.min(1,(d.length-k)/900)
    }
  })
  const modes=(key,sec,parts)=>cached(key,sec,d=>{
    for (const [f,amp,decay] of parts) {
      const w=2*Math.PI*f/sr
      for (let k=0;k<d.length;k++) d[k]+=amp*Math.sin(w*k)*Math.exp(-k/sr/decay)
    }
    for (let k=0;k<40;k++) d[k]*=k/40
  })
  const bell=m=>{const f=hz(m);return modes('c'+m,1.6,[[f,.7,.62],[f*2.003,.18,.4],[f*4.02,.16,.16],[f*6.8,.06,.05]])}
  const saucer=k=>modes('s'+k,.5,[[2380*k,.34,.09],[3710*k,.3,.13],[5290*k,.22,.075],[6830*k,.15,.05],[8420*k,.1,.03]])
  const claw=()=>modes('w',.14,[[820,.8,.022],[1370,.45,.014],[2210,.2,.008]])
  const crash=()=>modes('x',1.6,[2380,2911,3710,4377,5290,6133,6830,7911,8420,9617].map((f,i)=>[f,.17-.01*i,.42-.03*i]))

  const play={
    digby(m,t,d,v=1,to=bus.digby) {
      const f=hz(m), g=node('Gain',{},to)
      env(g.gain,t,[.028,v],[.1,v*.72],[Math.max(.12,d-.06),v*.56],[d+.07,0])
      const lp=node('BiquadFilter',{type:'lowpass',Q:1.4},g)
      lp.frequency.setValueAtTime(190,t);lp.frequency.linearRampToValueAtTime(1500,t+.035);lp.frequency.setTargetAtTime(560,t+.05,.09)
      const o=ctx.createOscillator();o.setPeriodicWave(brass);o.connect(lp)
      o.frequency.setValueAtTime(f*.955,t);o.frequency.setTargetAtTime(f,t,.018)
      o.start(t);o.stop(t+d+.1)
      hiss(t,.06,'bandpass',420,1,.24*v,to)
      const sub=node('Oscillator',{type:'sine',frequency:f},node('Gain',{gain:.55},g));sub.start(t);sub.stop(t+d+.1)
    },
    gaston(notes,t,d,v=1,to=bus.gaston) {
      const g=node('Gain',{},to)
      env(g.gain,t,[.03,v],[Math.max(.05,d-.04),v*.85],[d+.05,0])
      const body=node('BiquadFilter',{type:'peaking',frequency:1250,Q:.8,gain:5},node('BiquadFilter',{type:'lowpass',frequency:4200},g))
      for (const m of notes) for (const cents of [-9,8]) {
        const o=node('Oscillator',{},node('Gain',{gain:.3},body))
        o.setPeriodicWave(reed);o.frequency.value=hz(m);o.detune.value=cents
        o.start(t);o.stop(t+d+.08)
      }
      hiss(t,d*.8,'bandpass',900,.6,.025*v,to)
    },
    octopus(m,t,v=1,to=bus.octopus) {strike(string(m),t,v,to)},
    earl(m,t,v=1,to=bus.earl) {strike(bell(m),t,v,to)},
    clink(t,v=1,k=1,to=bus.crab) {strike(saucer(k),t,v,to)},
    claw(t,v=1,to=bus.crab) {strike(claw(),t,v,to)},
    crash(t,v=1,to=bus.crab) {strike(crash(),t,v,to);hiss(t,.35,'highpass',5200,.5,.12*v,to)},
    // A voice is a buzz pushed through a mouth. The sugar cubes have small ones.
    cube(m,t,d,v=1,vowel='oo',to=bus.cubes) {
      const mouth={oo:[[390,1,6],[960,.32,8],[2700,.05,9]],ah:[[930,1,6],[1420,.62,8],[3150,.2,9]],ee:[[380,1,7],[2650,.34,9],[3500,.2,10]]}[vowel]
      const g=node('Gain',{},to)
      env(g.gain,t,[d<.3?.018:.07,v],[Math.max(.04,d-.09),v*.82],[d+.06,0])
      const o=node('Oscillator',{type:'sawtooth'}), f=hz(m)
      o.frequency.setValueAtTime(f*.97,t);o.frequency.setTargetAtTime(f,t,.022)
      const vib=node('Gain',{gain:0},o.detune)
      vib.gain.setValueAtTime(0,t);vib.gain.linearRampToValueAtTime(19,t+Math.min(.5,d))
      const l=node('Oscillator',{frequency:5.4+Math.random()*.7},vib)
      for (const [freq,amp,q] of mouth) o.connect(node('BiquadFilter',{type:'bandpass',frequency:freq,Q:q},node('Gain',{gain:amp*2.1},g)))
      o.connect(node('BiquadFilter',{type:'lowpass',frequency:f*1.3},node('Gain',{gain:.22},g)))
      o.start(t);l.start(t);o.stop(t+d+.1);l.stop(t+d+.1)
    },
    betty(m,m2,t,d,v=1,to=bus.betty) {
      const g=node('Gain',{},to)
      env(g.gain,t,[d*.22,v],[d*.7,v*.8],[d,0])
      const lp=node('BiquadFilter',{type:'lowpass',frequency:640,Q:3},g)
      lp.frequency.setValueAtTime(260,t);lp.frequency.linearRampToValueAtTime(1100,t+d*.5);lp.frequency.linearRampToValueAtTime(300,t+d)
      for (const [mult,amp] of [[1,.6],[1.004,.45],[2,.32],[3.01,.12]]) {
        const o=node('Oscillator',{type:mult>1.5?'triangle':'sawtooth'},node('Gain',{gain:amp},lp))
        o.frequency.setValueAtTime(hz(m)*mult,t)
        o.frequency.linearRampToValueAtTime(hz(m+.4)*mult,t+d*.34)
        o.frequency.exponentialRampToValueAtTime(hz(m2)*mult,t+d*.72)
        o.start(t);o.stop(t+d+.05)
      }
    }
  }
  // The lemon hums. One long voice that slides from note to note.
  const hum=(()=>{
    const g=node('Gain',{gain:.0001},bus.lemon)
    const body=node('BiquadFilter',{type:'peaking',frequency:1150,Q:1.1,gain:7},g)
    const o=node('Oscillator',{type:'triangle',frequency:392},body), o2=node('Oscillator',{type:'sine',frequency:784},node('Gain',{gain:.23},body))
    const o3=node('Oscillator',{type:'sawtooth',frequency:392},node('BiquadFilter',{type:'bandpass',frequency:560,Q:3.4},node('Gain',{gain:1.1},g)),node('BiquadFilter',{type:'bandpass',frequency:1240,Q:6},node('Gain',{gain:.5},g)))
    const vib=node('Gain',{gain:22},o.detune,o2.detune,o3.detune), l=node('Oscillator',{frequency:5.7},vib)
    node('BufferSource',{buffer:noise,loop:true},node('BiquadFilter',{type:'bandpass',frequency:1500,Q:1.2},node('Gain',{gain:.09},g))).start()
    for (const x of [o,o2,o3,l]) x.start()
    return (m,t,d,v=1)=>{
      const f=hz(m)
      for (const [x,n] of [[o,1],[o2,2],[o3,1]]) x.frequency.setTargetAtTime(f*n,t,.032)
      g.gain.setTargetAtTime(v,t,.045);g.gain.setTargetAtTime(v*.55,t+Math.min(.2,d*.4),.2);g.gain.setTargetAtTime(.0001,t+d*.9,.07)
      vib.gain.setTargetAtTime(6,t,.02);vib.gain.setTargetAtTime(28,t+.18,.12)
    }
  })()

  // Underwater, all the time: a low swell and the odd bubble.
  const deep=node('BufferSource',{buffer:noise,loop:true},node('BiquadFilter',{type:'lowpass',frequency:210,Q:.7},node('Gain',{gain:.16},fx)))
  deep.start()
  function bubble(v=.3,f=0,at=ctx.currentTime) {
    f=f||360+Math.random()*900
    const g=node('Gain',{},fx,node('Gain',{gain:.5},verbFx)), o=node('Oscillator',{type:'sine'},g)
    env(g.gain,at,[.008,v],[.1,0])
    o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(f*2.3,at+.1)
    o.start(at);o.stop(at+.13)
  }
  function blup(m,t,v) {
    const f=hz(m), g=node('Gain',{},music,node('Gain',{gain:.5},verb)), o=node('Oscillator',{type:'sine'},g)
    env(g.gain,t,[.012,v],[.05,v*.7],[.13,0])
    o.frequency.setValueAtTime(f*.62,t);o.frequency.exponentialRampToValueAtTime(f,t+.045);o.frequency.exponentialRampToValueAtTime(f*1.28,t+.13)
    o.start(t);o.stop(t+.15)
  }
  const pour=node('Gain',{gain:0},fx)
  node('BufferSource',{buffer:noise,loop:true},node('BiquadFilter',{type:'bandpass',frequency:520,Q:.7},pour)).start()

  const awake=new Set(), joined=new Set()
  let mode='sleep', key=0, lifted=null, spb=60/152, next=0, step=0, running=false, betty=false, box=0, target=60/152
  const beats=[]
  const chordAt=()=>CHORDS[Math.floor(step/6)%32]
  const on=id=>joined.has(id)
  function snore(t) {
    const bar=Math.floor(step/6), who=PLAYERS.filter(id=>!awake.has(id))
    if (step%12 || !who.length) return
    const id=who[(bar/2|0)%who.length], v=.3
    if (id==='digby') play.digby(31,t,1.6,v*1.3)
    else if (id==='gaston') {play.gaston([55,58],t,.7,v*.7);play.gaston([54,57],t+.95,.8,v*.55)}
    else if (id==='cubes') for (let i=0;i<3;i++) play.cube(86+i*2,t+i*.2,.16,v*.55,'ee')
    else if (id==='octopus') [55,62,67,74].forEach((m,i)=>play.octopus(m,t+i*.16,v))
    else if (id==='earl') [86,81].forEach((m,i)=>play.earl(m,t+i*.5,v))
    else if (id==='crab') {play.claw(t,v);play.claw(t+.14,v*.6)}
    else hum(67,t,.9,v*.8)
  }
  const at=(id,t)=>Math.max(ctx.currentTime,t+LOOSE[id][0]+(Math.random()-.5)*LOOSE[id][1]*(mode==='stir'?.5:1))
  function schedule(t) {
    const n=step%192, bar=Math.floor(n/6), s=n%6, half=spb/2
    const c=chordAt(), after=CHORDS[(bar+1)%32], section=Math.floor(bar/8)
    if (s===0) {for (const id of awake) joined.add(id);if (lifted!==null && mode==='play') {key=lifted;lifted=null}}
    const k=key
    if (mode==='sleep') {snore(t);return}
    if (mode==='box') {
      // After the storm: only Earl, very slowly, with one harp string.
      for (const [beat,,m] of TUNE[8+bar%8]) if (Math.floor(beat*2)===s) play.earl(m+12,at('earl',t),.8)
      if (s===0) play.octopus(c.r+12,at('octopus',t),.5)
      if (s===2 || s===4) play.earl(CHORDS[8+bar%8].t[s/2-1]+12,at('earl',t),.3)
      return
    }
    const wild=mode==='stir'
    if (on('digby')) {
      if (s===0) play.digby((bar%2?c.f:c.r)+k,at('digby',t),spb*.8,1)
      if (s===4 && bar%4===3) play.digby(after.r+k-(after.r>c.r?1:-1),at('digby',t),spb*.6,.75)
    }
    if (on('gaston')) {
      if (section===2 && s===0 && !wild) play.gaston(c.t.map(m=>m+k),at('gaston',t),spb*2.8,.62)
      else if (section!==2 || wild) if (s===2 || s===4) play.gaston(c.t.map(m=>m+k+(s===4?0:0)),at('gaston',t),spb*.42,s===2?.95:.75)
      if (bar%8===7) [0,1,2].forEach(i=>{if (s===i*2) play.gaston((c===Gm?[[74,79],[79,82],[82,86]]:[[78,81],[81,84],[84,86]])[i].map(m=>m+k),at('gaston',t),spb*.7,.5)})
    }
    if (on('crab')) {
      if (s===0) play.claw(at('crab',t),.9)
      if (s===2 || s===4) play.clink(at('crab',t),s===2?.46:.36,s===2?1:1.09)
      if (bar%8===7 && s>1) play.claw(t+half/2,.5)
      if (bar%8===0 && s===0) play.crash(t,.55)
      if (wild && s%2) play.clink(at('crab',t),.24,1.2)
    }
    if (on('octopus')) {
      const run=[c.t[0]-12,c.t[1]-12,c.t[2]-12,c.t[0],c.t[1],c.t[2],c.t[0]+12,c.t[1]+12]
      const i=bar%2?[7,6,5,4,3,2][s]:[0,1,2,3,4,5][s]
      play.octopus(run[i]+12+k,at('octopus',t),s?.62:.85)
      if (bar%16===15) [0,.33,.66].forEach((f,j)=>play.octopus(GLISS[s*3+j]+k,at('octopus',t)+f*half,.42))
    }
    if (on('earl')) {
      if (section===1 || section===3) for (const [beat,,m] of TUNE[bar]) {if (Math.floor(beat*2)===s) play.earl(m+12+k,at('earl',t),.75)}
      else if (s%2 || s===4) play.earl(c.t[(s+bar)%3]+24+k,at('earl',t),.42)
    }
    if (on('cubes')) {
      if (section===2) {
        for (const [beat,len,m] of TUNE[bar]) if (Math.floor(beat*2)===s) {play.cube(m+k,at('cubes',t),len*spb*.94,.72,'ah');play.cube(under(m,c)+k,at('cubes',t),len*spb*.94,.46,'ah')}
      } else if (bar%8===7) {if (s%2===0) play.cube((c===Gm?[79,82,86]:[78,81,86])[s/2]+k,at('cubes',t),spb*.32,.8,'ah')}
      else if (s===0) c.t.forEach(m=>play.cube(m+12+k,at('cubes',t),spb*1.1,.34,'oo'))
      else if (s===4) c.t.forEach(m=>play.cube(m+12+k,at('cubes',t),spb*.4,.3,'oo'))
    }
    if (on('lemon')) for (const [beat,len,m] of TUNE[bar]) if (Math.abs(Math.floor(beat*2)-s)<.1) hum(m+k,at('lemon',t)+(beat*2%1)*half,len*spb,1)
    // Bubbles in the rhythm section, on the off beats, more or less in tune.
    if (bar%2 && (s===3||s===5)) blup(c.t[(bar+s)%3]+24+k,at('earl',t),s===3?.30:.2)
    if (bar%4===2 && s===5) {blup(c.t[0]+36+k,t,.16);blup(c.t[2]+36+k,t+half*.5,.14)}
    if (betty && s===0 && bar%2===0) play.betty(c.r+k,CHORDS[(bar+2)%32].r+k,t,spb*5.7,.8)
  }
  function tick() {
    if (!running) return
    const now=ctx.currentTime
    if (next<now-.3) next=now+.05
    while (next<now+.18) {
      if (step%2===0) {beats.push({n:step/2,t:next,d:spb});if (beats.length>12) beats.shift()}
      schedule(next)
      next+=spb/2
      step++
      spb+=(target-spb)*(mode==='stir'?.028:.2)
      if (mode==='stir' && step%48===0 && key<5) key++
    }
  }
  let timer
  return {
    ctx,play,bus,bubble,awake,
    // For the test bench: write the next bars straight onto the clock.
    render(from,bars) {next=from;running=true;for (let i=0;i<bars*6;i++) {schedule(next);next+=spb/2;step++}},
    force(m,ids) {mode=m;for (const id of ids) {awake.add(id);joined.add(id)};surface.frequency.value=15000;master.gain.value=.54},
    start() {
      if (running) return
      running=true;next=ctx.currentTime+.12
      master.gain.setTargetAtTime(.54,ctx.currentTime,.5)
      timer=setInterval(tick,30)
    },
    volume(v) {master.gain.setTargetAtTime(v?.54:.0001,ctx.currentTime,.08)},
    wake(id) {
      const t=ctx.currentTime+.02
      awake.add(id)
      if (mode==='sleep') {mode='play';step=Math.ceil(step/192)*192;next=Math.max(next,t+.55);target=60/152;spb=target}
      surface.frequency.setTargetAtTime([1500,2400,3600,5200,7600,11000,16000][awake.size-1],t,.5)
      this.riff(id)
    },
    riff(id) {
      const t=ctx.currentTime+.02,c=chordAt().t.map(m=>m+key)
      const r={
        digby:()=>[0,1,2].forEach(i=>play.digby([43,46,50][i]+key,t+i*.1,.13,.9)),
        crab:()=>{[0,.09,.16].forEach((d,i)=>play.clink(t+d,.6,1+i*.12));play.crash(t+.26,.5)},
        octopus:()=>[...c,...c.map(m=>m+12),...c.map(m=>m+24)].forEach((m,i)=>play.octopus(m,t+i*.034,.75)),
        cubes:()=>c.forEach((m,i)=>play.cube(m+12,t+i*.07,.5,.75,i%2?'ah':'ee')),
        earl:()=>[...c].reverse().forEach((m,i)=>play.earl(m+24,t+i*.08,.8)),
        lemon:()=>{hum(c[0]+12,t,.16,1);hum(c[2]+19,t+.17,.32,1)},
        gaston:()=>{play.gaston(c.map(m=>m+12),t,.12,1);play.gaston(c.map(m=>m+17),t+.15,.34,1)}
      }[id]
      r?.()
    },
    // A sugar cube goes past.
    plunk(x) {
      const t=ctx.currentTime+.01, scale=[55,58,60,62,65,67,70,72,74,77,79,82,84]
      const m=scale[Math.floor(clamp(x,0,.999)*scale.length)]+key
      play.cube(m+19,t,.24,.34,'ee',fx)
      play.octopus(m+12,t+.2,.6,fx);play.earl(m+24,t+.2,.3,verbFx)
      bubble(.12,0,t+.27)
    },
    pour(speed) {pour.gain.setTargetAtTime(clamp(speed)*.1,ctx.currentTime,.09)},
    betty(v) {
      betty=v
      if (v) {const t=ctx.currentTime+.05;play.betty(38,31,t,3.4,1);play.betty(50,43,t+2.4,3.2,.7)}
    },
    whoosh(d=2.4,v=.5) {
      const t=ctx.currentTime, g=node('Gain',{},fx,verbFx)
      env(g.gain,t,[d*.6,v],[d,0])
      const f=node('BiquadFilter',{type:'bandpass',Q:.9},g)
      f.frequency.setValueAtTime(140,t);f.frequency.exponentialRampToValueAtTime(1500,t+d*.6);f.frequency.exponentialRampToValueAtTime(180,t+d)
      const s=node('BufferSource',{buffer:noise,loop:true},f);s.start(t);s.stop(t+d)
    },
    // Teaspoon against porcelain. Every tea drinker knows this one.
    ting(v=.5) {const t=ctx.currentTime;strike(modes('ting',2.2,[[1870,.6,.7],[3020,.4,.5],[4710,.25,.3],[6900,.1,.14]]),t,v,fx);strike(cache.get('ting'),t,v*.6,verbFx)},
    // Startle the accordion and everybody has to follow him up.
    lift() {lifted=((lifted??key)+1)%7;return lifted},
    rush(on) {if (mode==='play') target=60/(on?248:152)},
    stir() {mode='stir';key=0;lifted=null;target=60/330;step=Math.ceil(step/6)*6},
    settle() {
      mode='box';key=0;target=60/92;spb=target;betty=false
      step=Math.ceil(step/192)*192;next=ctx.currentTime+1.5
      surface.frequency.setTargetAtTime(5200,ctx.currentTime,.3)
      hum(67,ctx.currentTime,.01,.0001)
    },
    encore() {mode='play';key=0;target=60/152;spb=target;betty=true;step=0;next=ctx.currentTime+.3;surface.frequency.setTargetAtTime(16000,ctx.currentTime,.4)},
    mode:()=>mode,
    // Where the music is right now, in beats, for anything that wants to dance.
    beat() {
      const now=ctx.currentTime-(ctx.outputLatency||0)
      let last=beats[0]
      for (const b of beats) if (b.t<=now) last=b
      return last ? last.n+clamp((now-last.t)/last.d,0,1.5) : now*1.2
    },
    bar:()=>Math.floor(step/6)%32,
    stop() {clearInterval(timer);running=false;ctx.close?.()}
  }
}
