// The singer, from the page's own voice(): same glottal pulse, formants, echoes and chamber, at her native 28 kHz.
// New: several notes in one breath, and brighter f / t / h sounds so the words can be understood.
const fs=require('fs');const S=28000,DUR=122,N=S*DUR,T=2*Math.PI,sin=Math.sin,exp=Math.exp,pow=Math.pow
const st={dry:[new Float32Array(N),new Float32Array(N)],echo1:[new Float32Array(N),new Float32Array(N)],echo2:[new Float32Array(N),new Float32Array(N)],cons:[new Float32Array(N),new Float32Array(N)]}
const rooms={dry:new Float32Array(N),echo:new Float32Array(N)}
let seed=3176;const noise=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return seed/2147483648},Hz=k=>440*pow(2,(k-69)/12)
function mix(b,i,x,p,s,r){if(i<0||i>=N)return;st[b][0][i]+=x*(1-p);st[b][1][i]+=x*(1+p);rooms[r][i]+=x*s}
const form={oo:[360,860,2340],aw:[540,895,2550],uh:[600,1280,2460],er:[470,1370,1710],ah:[755,1290,2650],ee:[345,2220,2990],n:[260,1110,2190],l:[395,1050,2640],ih:[405,1820,2630],ae:[700,1700,2500],i:[330,2150,2850],y:[270,2320,3050]}
const lev={n:.9,l:.8,y:.7},fg={n:[1.7,.13,.07],l:[1.1,.32,.22]},G1=[1,1,1]
// notes [[t,p],...] within the line; vowels [[time,v],...] in seconds; amp [[time,level],...]; opt: pan, g, echo, gdry, f0 floor
function sing(t0,d,notes,vow,o={}){
 seed=(t0*829371+765)|0;const j=Math.floor((t0)*S),g=o.g??1,ed=o.echo??1,pd=o.dry??1,pan=o.pan??-.09,det=o.det??0,vib=o.vib??.16
 let s4a=0,s4b=0,ph=0,lp=0,bp=0,hp=0,b0=0,prev=0,s1=[0,0,0],s2=[0,0,0],co=[0,0,0],m=notes[0][1]+(o.from??0)
 const amp=o.amp||[[0,1],[d,1]];let ai=0,vi=1,ni=0,on=0
 for(let i=0;i<S*d;i++){
  const x=i/S,y=x/d
  while(ni+1<notes.length&&x>=notes[ni+1][0]){ni++;on=x}
  while(ai+2<amp.length&&x>amp[ai+1][0])ai++
  while(vi+1<vow.length&&x>vow[vi][0])vi++
  const gl=o.glide??.045;m+=(notes[ni][1]-m)*(1-exp(-1/(gl*S)))
  const k=m+det+vib*sin(33*x)*Math.min(1,(x-on)*2.2)-.52*exp(-x*24)-.5*y**8
  ph=(ph+Hz(k)*(1+.003*noise())/S)%1
  const n=noise(),src=(ph<.43?sin(T*ph/.43):0)+(o.breath??.033)*n;let q=0;const ga=fg[vow[vi-1][1]]||G1,gb=fg[vow[vi][1]]||G1,gu=Math.max(0,Math.min(1,(x-vow[vi-1][0])/(vow[vi][0]-vow[vi-1][0]||1)))
  for(let l=0;l<3;l++){const r=[.992,.987,.983][l]
   if(i%32===0){const [s,c]=vow[vi-1],[e,kk]=vow[vi],u=Math.max(0,Math.min(1,(x-s)/(e-s||1)));co[l]=2*r*Math.cos(T*(form[c][l]+(form[kk][l]-form[c][l])*u)/S)}
   const f=src*(1-r)+co[l]*s1[l]-r*r*s2[l];q+=(f-s2[l])*[1,.72,.45*(o.f3??1)][l]*(ga[l]+(gb[l]-ga[l])*gu);s2[l]=s1[l];s1[l]=f}
  {const r=.978,w=T*3650/S,f=src*(1-r)+2*r*Math.cos(w)*s4a-r*r*s4b;q+=(f-s4b)*.24;s4b=s4a;s4a=f}
  const br=(n-prev)*.025*exp(-x*14);prev=n
  const lv0=lev[vow[vi-1][1]]??1,lv1=lev[vow[vi][1]]??1,lu=Math.max(0,Math.min(1,(x-vow[vi-1][0])/(vow[vi][0]-vow[vi-1][0]||1)))
  const a=(lv0+(lv1-lv0)*lu)*(amp[ai][1]+(amp[ai+1][1]-amp[ai][1])*Math.max(0,Math.min(1,(x-amp[ai][0])/(amp[ai+1][0]-amp[ai][0]||1))))
  q=q*Math.min(1,x*(o.att??17),(d-x)*10)*(.9+.12*sin(7*x))*a*g+br*g
  lp+=.43*(q-lp);hp+=.049*(lp-hp);const val=(lp-hp)*.5
  if(pd)mix('dry',i+j,val*pd,pan,.46*(o.room??1),'dry')
  bp+=.16*(val-bp);b0+=.07*(bp-b0)
  if(ed){mix('echo1',i+j+10500,bp*.29*ed,.69,.52,'echo');mix('echo2',i+j+21000,b0*.17*ed,-.56,.6,'echo')}
 }
 CUES.push({part:'singer',t:t0,d,notes,vowels:vow,word:o.word||'',dry:pd,g})
}
function cons(t,type,a,len){seed=(t*829371+765)|0;const j=Math.floor(t*S);let z=0,pv=0
 for(let i=0;i<len*S;i++){const x=i/S,n=noise(),u=n-pv;pv=n;z+=.28*(n-z);let q=0
  if(type==='f')q=(u*.42+z*.5)*Math.min(1,x*18,(len-x)*30)
  if(type==='t')q=(u*.9+z*.2)*(exp(-x*380)+.3*exp(-x*48))
  if(type==='h')q=(z*.8+u*.1)*sin(Math.PI*x/len)
  mix('cons',i+j,q*a,-.09,.22,'dry')}
 CUES.push({part:'consonant',t,d:len,v:a,kind:type})}
const CUES=[]
// ---- words -------------------------------------------------------------------------------------------
function floor(t,k,o={}){cons(t-.17,'f',.30*(o.g??1),.18);sing(t,1.25,[[0,k],[.55,k-2]],[[0,'l'],[.11,'l'],[.17,'aw'],[.74,'aw'],[1.02,'er'],[1.25,'er']],{word:'floor',glide:.16,att:30,...o})}
function four(t,k,o={}){cons(t-.15,'f',.30,.18);sing(t,1.5,[[0,k],[.5,k-4]],[[0,'aw'],[.8,'aw'],[1.15,'er'],[1.5,'er']],{word:'four',glide:.2,...o})}
function nine(t,k,o={}){sing(t-.06,1.5,[[0,k],[.5,k+3]],[[0,'n'],[.17,'n'],[.22,'ah'],[.62,'ah'],[.95,'i'],[1.08,'i'],[1.16,'n'],[1.5,'n']],{word:'nine',glide:.18,att:30,...o})}
function higher(t,a,b,o={}){cons(t-.11,'h',.26,.15);sing(t,1.38,[[0,a],[.55,b]],[[0,'ah'],[.26,'ah'],[.46,'i'],[.56,'i'],[.7,'er'],[1.38,'er']],{word:'higher',glide:.1,...o})}
function afteryou(s,n,hold,o={}){const g=o.g??1,cut=o.cut,D=cut?.72:.75+hold
 if((o.dry??1)>0){cons(s+.29,'f',.34*g,.175);cons(s+.475,'t',.50*g,.075)}
 sing(s,D,[[0,n[0]],[.44,n[1]],[.735,n[2]]],[[0,'ae'],[.29,'ae'],[.4,'uh'],[.5,'er'],[.67,'er'],[.735,'y'],[.79,'y'],[.93,'oo'],[D,'oo']],
 {word:cut?'after':'after you',glide:.03,amp:[[0,1],[.27,1],[.31,.0],[.505,0],[.53,1],[.69,.85],[.75,.8],[.86,1.05],[D,.9]],...o})}
lev.l=0.9;cons(1.0-.14,'f',.42,.15);sing(1.0,1.25,[[0,65],[0.55,63]],[[0,'l'],[.12,'l'],[.15,'aw'],[.74,'aw'],[1.02,'er'],[1.25,'er']],{glide:0.16,echo:0,att:60,from:0})
lev.l=0.9;cons(4.0-.14,'f',.42,.15);sing(4.0,1.25,[[0,65],[0.55,63]],[[0,'uh'],[.03,'l'],[.14,'l'],[.17,'aw'],[.74,'aw'],[1.02,'er'],[1.25,'er']],{glide:0.12,echo:0,att:60,from:-4})
lev.n=0.9;sing(7.0,1.5,[[0,64],[0.5,67]],[[0,'n'],[.16,'n'],[.18,'ah'],[.55,'ah'],[.85,'ih'],[.95,'ih'],[1.0,'n'],[1.5,'n']],{glide:0.18,echo:0,att:14,from:0})
lev.n=1.3;sing(10.0,1.5,[[0,64],[0.5,67]],[[0,'n'],[.2,'n'],[.22,'ah'],[.6,'ah'],[.9,'i'],[1.0,'i'],[1.05,'n'],[1.5,'n']],{glide:0.12,echo:0,att:14,from:-7})
lev.l=0.8;cons(13.0-.19,'h',1.1,.21);sing(13.0,1.38,[[0,66],[0.5,69]],[[0,'ah'],[.22,'ah'],[.48,'i'],[.54,'ih'],[.66,'er'],[1.38,'er']],{glide:0.12,echo:0,att:30,from:-5})
lev.l=0.8;cons(16.0-.19,'h',1.1,.21);sing(16.0,1.38,[[0,66],[0.5,69]],[[0,'ah'],[.22,'ah'],[.44,'ih'],[.6,'er'],[1.38,'er']],{glide:0.1,echo:0,att:30,from:0})
// the original chamber (six feedback combs), kept for her alone
function chamber(room){const L=new Float32Array(N),R=new Float32Array(N);for(const lag of [1207,1567,1879,2113,2437,2731]){const buf=new Float32Array(lag),a=lag%4===1?L:R;let lp=0;for(let i=0;i<N;i++){const j=i%lag;lp+=.51*(buf[j]-lp);buf[j]=room[i]+lp*.76;a[i]+=lp*.24}}return[L,R]}
st.room=chamber(rooms.dry);st.echoroom=chamber(rooms.echo)
for(const k in st){const o=new Float32Array(N*2);for(let i=0;i<N;i++){o[2*i]=st[k][0][i];o[2*i+1]=st[k][1][i]}fs.writeFileSync('out/bk_'+k+'.f32',Buffer.from(o.buffer))}
fs.writeFileSync('out/bk_cues.json',JSON.stringify(CUES))
