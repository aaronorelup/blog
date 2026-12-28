import {ease,span,clamp} from './paint.js'

// The Reader row in score.tsv names the hand carrying the ruby.
const readers='AATSTSSSTBABBTASBTASSATSBBAATSABBBSSSASASASST'
const entries={
 A:[0,32,60,108,128,150.5],
 S:[4,36,40,84,100,133,148.5,164],
 T:[12,44,104,131,146],
 B:[16,56,76,96,134,151.5]
}
const centers={A:66,S:74,T:55,B:45}
export function choreography(N){
  const themes={}
  for(let key of 'SATB') {
    themes[key]=entries[key].map(time=>{
      const part=time===76?'pipes-B':'bow-'+key
      const note=N.next(part,time-.034)
      const stretch=time===76?2:1
      // Two closing dips only when the subject actually finishes.
      const taps=[2.625,3].flatMap(d=>{
        const b=N.next(part,time+d*stretch-.04)
        return b&&b.wait<.15?[b.t]:[]
      })
      return {start:note.t,stretch,taps}
    })
  }
  return t=>players(N,themes,t)
}
function players(N,themes,t){
  let scan=N.last('scanner',t),pipe=N.last('pipes-B',t)
  const extra=N.last('drawer/prop',t), clang=extra?Math.sin(18*extra.age)*Math.exp(-extra.age*2.8):0
  const tray=N.hit('drawer',t,.108),kick=N.hit('drawer-kick',t,.11)
  let agitated=ease(96.156,96.45,t)
  return [...'TASB'].map((key,i)=>{
    const side=i<2?1:-1
    const q=N.last('quill-'+key,t), b=N.last('bow-'+key,t)
    const pitch=q?clamp((q.pitch-centers[key])/10,-1,1)*ease(q.d+.43,q.d,q.age):0
    const flick=q?q.v*Math.exp(-q.age/.115):0
    const string=b?b.v*ease(0,.11,b.age)*ease(b.d+.25,.02,b.age):0
    let solo=0,nod=0
    for(let {start,stretch,taps} of themes[key]) {
      const u=(t-start)/stretch
      if(u<-.36||u>4)continue
      solo+=span(u,-.36,.21,3.05,3.94)
      nod+=span(u,-.07,.55,1.17,1.95)
      for(let d of taps)nod+=span((t-d)/stretch,-.03,.108,.169,.36)
    }
    let gravity=key==='B'&&pipe?pipe.v*ease(0,.15,pipe.age)*ease(pipe.d+.27,.04,pipe.age):0
    const slump=ease(173.56+i*.15,174.54+i*.16,t)
    const bow=(nod*.84+string*.4+gravity*.33)*(1-slump)
    const lean=(solo*.75+string*.65+gravity*.34)*(1-slump)
    const glow=scan&&readers[scan.i]===key?Math.exp(-scan.age/.16):0
    const rot=(i%2?1:-1)*(.13*agitated+.04*tray+.23*clang)+side*(.045*solo-.21*slump)
    return {key,i,side,pitch,flick,string,solo,slump,gravity,bow,lean,glow,rot,kick,tray}
  })
}
