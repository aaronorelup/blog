function session(STEMS,CUES,dur){
for(let startAt=0;startAt<1;){
const S=28000,stopAt=dur,lead=Math.min(startAt,3),skip=lead*S,offset=startAt-lead,N=(stopAt-offset)*S,T=2*Math.PI,L=new Float32Array(N),R=new Float32Array(N),room=new Float32Array(N)
let seed=3176
function noise(){seed=Math.imul(seed,1664525)+1013904223|0;return seed/2147483648}
const sin=Math.sin,pow=Math.pow,exp=Math.exp,Hz=k=>440*pow(2,(k-69)/12),pos=(b,i)=>2*b+i*.125+(i%2?.019:0)+.004*sin((b*16+i)*3.79)
let cur='x'
function mix(i,x,p,s=.2){
 if(i<0||i>=N)return
 let q=STEMS[cur]||(STEMS[cur]=[new Float32Array(N),new Float32Array(N),new Float32Array(N)]);q[0][i]+=x*(1-p);q[1][i]+=x*(1+p);q[2][i]+=x*s
 L[i]+=x*(1-p);R[i]+=x*(1+p);room[i]+=x*s
}
function note(v,t,k,d,a,p=0,slide=0){
 if(t<35.9||t>=59.99)return;cur='n'+v;CUES.push({part:'n'+v,t,p:k,d,v:a,pan:p,slide})
 if(t>=stopAt||t+d+1<offset)return
 seed=(t*829371+k*773)|0;let j=Math.round((t-offset)*S),w=T*Hz(k)/S,h=0,r=[.32,.6,.11,.12,.48,.18,.26][v],o=0,last=0,low=0,e0=.001*sin(t*11+k)
 let end=Math.min(N-j,Math.ceil((d+r)*S))
 for(let i=0;i<end;i++){
 let x=i/S,y=Math.max(0,(x-d)/r),u=1-y,g=u*u,q
 h+=w*(1+e0+(v===2?.018*exp(-x*53):0)+(slide===-12?0:slide)*.05946*exp(-x*16))
 if(v===0){ // felt tine
 q=(sin(h+.62*exp(-x*6)*sin(2.007*h))+.37*sin(1.002*h)+.12*sin(h*4.01)*exp(-x*12))*exp(-x*1.85)*Math.min(1,x*420)
 }else if(v===1){
 q=(sin(h)+.44*sin(h*1.003)+.36*sin(h*3.98)*exp(-x*6)+.13*sin(h*9.1)*exp(-x*19))*exp(-x*2.3)*Math.min(1,x*450)
 }else if(v===2){ // string
 if(slide===-12 && x>d-.62)h-=w*.67*pow(Math.max(0,(x-d+.62)/.62),1.45)
 let z=noise()
 q=(sin(h+.43*exp(-x*9)*sin(h))+.37*sin(2*h)+.17*sin(3*h)+.12*sin(4*h)*exp(-x*7))*exp(-x*1.35)*Math.min(1,x*225)+.055*(z-last)*exp(-x*90)
 last=z
 }else if(v===3){
 q=(sin(h+1.15*sin(2*h))+.42*sin(h*2.006)+.2*sin(4*h))*exp(-x*12)*Math.min(1,x*400)
 }else if(v===4){
 let f=h+.13*sin(33*x+p*10)
 q=(sin(f)+sin(f*1.004)+.38*sin(f*2.007)+.19*sin(f*3.01)+.15*sin(f*5.012))*Math.min(1,x*4.7)*(.8+.14*sin(7*x))
 }else if(v===5){
 let f=h+.085*sin(x*34),b=Math.min(1,x*30)*(.5+.5*exp(-x*7))
 q=(sin(f+.85*b*sin(f))+.35*sin(f*2.003)+.28*sin(3*f)+.13*sin(f*4)+.065*sin(f*6))*b
 }else{
 let f=h+.07*sin(30*x)
 q=(sin(f+.3*sin(f*2))+.22*sin(2*f)+.12*sin(f*3)+.016*noise())*Math.min(1,x*14)*exp(-x*1.35)
 }
 mix(i+j,q*g*a,p,v===2?.025:v===3?.15:.34)
 }
}
function hit(t,type,a,p=0,len=.25){
 if(t<35.9||t>=59.99)return;cur=(type==='f'&&vocalF)?'vf':'h'+type;CUES.push({part:cur,t,d:len,v:a,pan:p})
 if(t>=stopAt||t+len<offset)return
 seed=(t*829371+765)|0;let j=Math.floor((t-offset)*S),prev=0,z=0,f=0
 for(let i=0;i<len*S&&i+j<N;i++){
 let x=i/S,n=noise(),u=n-prev,q
 prev=n;z+=.28*(n-z);f+=.08*(n-f)
 if(type==='k')q=sin(313*x+10*(1-exp(-44*x)))*exp(-13*x)+.21*n*exp(-350*x)
 if(type==='s')q=(.47*sin(x*1160)*exp(-33*x)+(z*1.25+u*.28)*exp(-18*x)+.34*u*exp(-60*Math.abs(x-.017)))
 if(type==='h')q=u*exp(-x*7/len)*.51
 if(type==='r')q=(.45*sin(x*5850)+.45*sin(x*8260)+.18*sin(x*17200)+n*.67)*exp(-111*x)
 if(type==='d')q=((z-f)*.85+f+.11*sin(410*x-50*x*x))*pow(sin(Math.PI*x/len),1.65)
 if(type==='f')q=(u*.16+z)*sin(Math.PI*x/len)*(.55+.45*sin(690*x-1190*x*x))
 mix(i+j,q*a*Math.min(1,(len-x)*200),p,type==='k'?.02:.28)
 }
}
// A glottal pulse train through moving parallel formants
let vocalF=false
function voice(t,start,end,d,vowels,consonant){
 if(t<35.9||t>=59.99)return;cur='vox';CUES.push({part:'vox',t,d,p0:start,p1:end,vowels,consonant:consonant||0})
 const form={oo:[360,860,2340],aw:[540,895,2550],uh:[600,1280,2460],er:[470,1370,1710],ah:[755,1290,2650],ee:[345,2220,2990],n:[260,1110,2190],l:[395,1050,2640],ih:[405,1820,2630]}
 if(t-.15>=stopAt||t+d+1<offset)return
 seed=(t*829371+765)|0;let j=Math.floor((t-offset)*S),ph=0,lp=0,bp=0,hp=0,b0=0,prev=0,st=[0,0,0],st2=st.slice(),coeff=st.slice()
 for(let i=0;i<S*d;i++){
 let x=i/S,y=x/d,m=start+(end-start)*(1-exp(-4*y))+.16*sin(33*x)*Math.min(1,y*3)-.52*exp(-x*24)-.5*y**8
 ph=(ph+Hz(m)*(1+.003*noise())/S)%1
 let n=noise(),src=(ph<.43?sin(T*ph/.43):0)+.033*n,q=0
 for(let l=0;l<3;l++){
 let r=[.992,.987,.983][l]
 if(i%32===0){
 let idx=vowels.findIndex(v=>v[0]>y),[s,c]=vowels[idx-1],[e,k]=vowels[idx],freq=form[c][l]+(form[k][l]-form[c][l])*(y-s)/(e-s)
 coeff[l]=2*r*Math.cos(T*freq/S)
 }
 let f=src*(1-r)+coeff[l]*st[l]-r*r*st2[l]
 q+= (f-st2[l])*[1,.72,.45][l]
 st2[l]=st[l];st[l]=f
 }
 let breath=(n-prev)*.025*exp(-x*14);prev=n
 q=q*Math.min(1,x*17,(d-x)*10)*(.9+.12*sin(7*x))+breath
 lp+=.43*(q-lp);hp+=.049*(lp-hp)
 let val=(lp-hp)*.50
 mix(i+j,val,-.09,.46)
 bp+=.16*(val-bp);b0+=.07*(bp-b0)
 cur='echo1';if(i+j+10500<N)mix(i+j+10500,bp*.29,.69,.52);cur='echo2'
 if(i+j+21000<N)mix(i+j+21000,b0*.17,-.56,.6);cur='vox'
 }
 if(consonant){vocalF=true;hit(t-.15,'f',consonant,0,.21);vocalF=false}
}
function floor(t,k){voice(t,k,k-2,1.13,[[0,'l'],[.09,'l'],[.24,'aw'],[.56,'aw'],[.81,'er'],[1,'er']],.12)}
function nine(t,k){voice(t,k,k+3,1.42,[[0,'n'],[.12,'n'],[.26,'ah'],[.56,'ah'],[.79,'ih'],[.91,'n'],[1,'n']])}
const H={
 E:[39,55,58,62,65],G:[43,53,58,62,69],A:[44,55,58,60,63],B:[46,53,56,60,63],D:[38,54,60,63,69],C:[36,51,58,62,65],F:[41,51,55,56,60],X:[35,51,54,58,61],Y:[42,52,56,58,61],Z:[37,53,56,60,63],M:[39,54,58,61,65],J:[40,54,56,59,63],Q:[45,55,59,61,64],R:[38,54,57,61,64],S:[43,54,57,59,62],U:[42,52,58,61,67],V:[35,50,54,57,61],K:[46,52,56,59,62],W:[41,51,57,60,67]}
const chart=('EG AB EA FG CF BK MX YK AE FD CG FK AE FK EG CA FG BK EG CA FG BK AE CG FK BK __ __ __ _K RS UQ VR SQ XZ YJ FA BK EG CA FG BK AE CG FK BK EG CA FG BK AX YZ FA BK EC FK AB _B EE _B').split(' ')
function keys(b,i,ch,len,amp=1){
 if(ch==='_')return
 let [root,...notes]=H[ch],t=pos(b,i)
 notes.forEach((k,n)=>note(0,t+n*.008,k,len,.043*amp,(n-2)*.15))
 if((b<2||b>=10&&b<14||b>=30&&b<38||b>=46)&&i%8===0)notes.slice(1).forEach((k,n)=>note(4,t,k+(n===0?0:12),len,.012*amp,(n-1)*.61))
}
function hook(b,v,mel,a,alt=false){
 const beats=alt?[0,3,6,10,13,15,18,21,23,26,28]:[0,3,6,9,12,14,16,19,22,26,28]
 beats.forEach((i,l)=>{
 let t=pos(b,i),k=mel[l],len=((beats[l+1]||32)-i)*.11
 note(v,t,k,len,a*(l===5?.65:1),v===5?-.35:.17,v===5?-.44:0)
 if(b===0||b===46||b===54)note(0,t+.013,k-12,len,.048,-.31)
 if(v===1)note(1,t+.375,k,len,.017,-.57)
 })
}
const main=[67,70,74,77,79,77,74,70,72,67,65],blue=[66,70,73,77,78,77,73,70,71,66,65],reply=[72,75,79,82,84,82,79,75,77,74,70]
for(let b=0;b<60;b++){
 seed=78124+b
 let [c,e]=chart[b],t=b*2,full=b>=18&&b<56&&(b<26||b>=30),br=b>=30&&b<38
 if(b<58){
 keys(b,0,c,br?.95:.75)
 keys(b,8,e,b>=14&&b<18?.43:.85)
 if(full||b>=2&&b<=5){keys(b,6,c,.11,.67);keys(b,14,e,.115,.57)}
 if(c!=='_'){
 let r=H[c][0],s=H[e][0]
 note(2,t,r,full?.4:.86,.17,0)
 if(b===53){hit(t+.87,'f',.089,-.22,.19);note(2,t+1,s+12,.96,.24,0,-12)}
 else{
 note(2,t+1,s,full?.37:.88,.162)
 if(full||b>=2&&b<6){
 let next=H[chart[b+1][0]]?.[0]||39
 ;[[3,r+12],[6,r+7],[11,s+12],[14,next+(b%2?1:-2)]].forEach(([i,k])=>{
 if(br&&i!==14||i===3&&b%2===0)return
 note(2,pos(b,i),k,.163,.119,0,i===11?-.7:0)
 })
 if(b%4===3)hit(t+1.63,'f',.047,-.13,.16)
 }
 }
 }
 }
 if(b>=2&&b<=57){
 for(let i of [0,3,7,8,11,14])hit(pos(b,i),'r',(b>=26&&b<30?.11:.052)*(i%8?.68:1),i%2?-.51:.43,.08)
 if(b%2===1||b>=26&&b<=29)hit(t+1.5,'d',b>=26&&b<=29?.21:.095,b%2?.34:-.34,.46)
 }
 if(full||b>=2&&b<14){
 let quiet=br||b<14
 for(let i of (quiet?[0,6,10]:b%2?[0,3,6,10,14]:[0,6,8,11]))hit(pos(b,i),'k',quiet?.146:.239)
 for(let i of [4,12])hit(pos(b,i)+.012,'s',quiet?.079:.14,-.12)
 for(let i=0;i<16;i+=quiet?2:1)if(i!==15||b<18||b>=26)hit(pos(b,i),'h',(i%2?.023:i%4?.062:.039)*(.92+noise()*.14),.45,i===14?.35:.14)
 if(b%4===1||b%4===3)hit(pos(b,10),'s',.039,-.19)
 }
 if(full&&!br){
 for(let i of [2,5,10,13]){
 let ch=i<8?c:e
 H[ch].slice(2).forEach((k,n)=>note(3,pos(b,i)+n*.007,k+12,.086,.03,.55))
 }
 }
 if(b>=18&&b<26){
 for(let i of [0,3,6,9,12]){
 let notes=H[i<8?c:e]
 note(5,pos(b,i),notes[1+(i/3+b)%4],.14,.054,-.54,-.32)
 }
 let k=H[e][3]
 if(b%2===0)note(5,pos(b,15),k+12,.093,.113,-.66)
 else note(3,pos(b,15),k+12,.099,.14,.68)
 }
 if(br){
 let k=H[c][4]
 note(6,t+.15,k+12,1.16,.067,-.22,-1.24)
 note(6,t+1.39,H[e][3]+12,.52,.069,-.32,.6)
 }
}
hook(0,1,main,.105)
hook(2,3,main,.095,true);hook(4,1,reply,.071)
hook(6,6,blue,.108);hook(8,5,[60,63,67,70,72,70,68,63,67,66,60],.083,true)
hook(10,6,main,.093);hook(12,1,[68,72,75,79,80,79,75,72,70,68,67],.064,true)
floor(28.27,65);voice(30.36,62,58,1.69,[[0,'aw'],[.5,'aw'],[.83,'er'],[1,'er']],.11)
hook(16,1,main,.068)
hook(18,1,main,.068);hook(20,3,reply,.083,true)
hook(22,5,main,.092);hook(24,1,reply,.082,true)
for(let i of [0,3,6,9,12,15])note(3,pos(29,i),main[i/3],.083,.045+.009*i,.45)
for(let b of [30,34]){
 voice(2*b+.69,b===30?61:63,b===30?64:66,1.42,[[0,'oo'],[.48,'aw'],[1,'oo']])
 voice(2*b+2.25,b===30?59:61,b===30?57:58,1.34,[[0,'aw'],[.73,'uh'],[1,'oo']])
}
floor(76.18,67);nine(78.32,67)
hook(40,1,main,.073,true)
voice(84.27,67,70,1.35,[[0,'ah'],[.31,'ah'],[.58,'ih'],[1,'er']],.042)
voice(86.13,65,62,1.43,[[0,'ah'],[.4,'ah'],[.6,'ih'],[1,'er']],.05)
hook(44,5,reply,.095,true)
hook(46,1,main,.092);hook(48,5,reply,.095,true)
hook(50,6,blue,.103);hook(52,1,main,.081,true);hook(54,1,main,.086)
floor(112.23,65)
note(1,114.2,70,1,.077,-.15);note(1,114.58,74,1,.06,.15)
hit(115.3,'d',.26,0,1.98)
for(let k of [53,56,60,63,67,74]){note(4,116.1,k,1.48,.029,.2*noise());note(0,116.16,k,1.26,.046,.35*noise())}
hit(117.29,'r',.2,-.19);hit(117.33,'k',.14);hit(117.39,'r',.154,.2)
// staggered chamber reflections
for(let lag of [1207,1567,1879,2113,2437,2731]){
 let buf=new Float32Array(lag),a=lag%4===1?L:R,lp=0
 for(let i=0;i<N;i++){
 let j=i%lag;lp+=.51*(buf[j]-lp);buf[j]=room[i]+lp*.76;a[i]+=lp*.24
 }
}
let env=0
for(let i=0;i<N;i++){
 let amp=Math.max(Math.abs(L[i]),Math.abs(R[i]))
 env=Math.max(amp,env*.99976)
 let g=2.31/(1+Math.max(0,env-.27)*1.61)
 if(i>(117.34-offset)*S)g*=exp(-(i/S+offset-117.34)*3)
 let fade=Math.max(0,Math.min(1,(i-skip)/24,(N-1-i)/24));L[i]=fade*Math.tanh(g*L[i]);R[i]=fade*Math.tanh(g*R[i])
}
globalThis.OUT=[L,R];startAt=stopAt
}
}

const fs=require('fs');const STEMS={},CUES=[];session(STEMS,CUES,120);
for(const k in STEMS){const[l,r,m]=STEMS[k],o=new Float32Array(l.length*3);for(let i=0;i<l.length;i++){o[3*i]=l[i];o[3*i+1]=r[i];o[3*i+2]=m[i]}fs.writeFileSync('orig/mid_'+k+'.f32',Buffer.from(o.buffer))}
fs.writeFileSync('orig/mid_cues.json',JSON.stringify(CUES));console.log(Object.keys(STEMS),CUES.length);