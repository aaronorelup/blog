// The four shaders: floor, people, things of the band, door. World units: a dancer is about 78 tall, y goes down.
const head = `precision highp float; precision highp int;
uniform vec4 uCam; uniform vec4 uView; uniform float uT; uniform vec4 uLamp;
// lamps hang over the room and swing; uLamp: how much of them is seen, the bell just now, which stroke of the bell, the swing
float lh(vec2 c){ return fract(sin(dot(c,vec2(12.99,78.23)))*43758.5); }
vec3 lamps(vec2 p){ vec3 sum=vec3(0.); float row=floor(p.y/430.); for(int j=-1;j<2;j++) for(int i=0;i<2;i++){ vec2 id; id.y=row+float(j); float sh=mod(id.y,2.)*.5; id.x=floor(p.x/680.-sh)+float(i); float n=lh(id); vec2 c=vec2((id.x+sh)*680.,(id.y+.5)*430.)+vec2(sin(uLamp.w+n*6.28),cos(uLamp.w*.83+n*9.))*46.; float d=length(p-c)/270.; sum+=exp(-d*d*1.5)*(1.+uLamp.y*step(.52,fract(n+uLamp.z*.618))*.55)*vec3(1.,.96,.86); } return mix(vec3(1.),vec3(.55,.43,.44)+sum*vec3(.60,.68,.64),uLamp.x); }
`;
const world = `
vec4 clip(vec2 w){ vec2 d=w-uCam.xy; float c=cos(uCam.w),s=sin(uCam.w); d=vec2(c*d.x-s*d.y,s*d.x+c*d.y)*uCam.z+uView.xy; return vec4(d.x/uView.z*2.-1.,1.-d.y/uView.w*2.,0.,1.); }
float ease(float x){ x=clamp(x,0.,1.); return x*x*(3.-2.*x); }
float hash(float n){ return fract(sin(n*12.9898)*43758.5453); }`;
export const flat = head + `in vec2 position; void main(){ gl_Position=vec4(position,0.,1.); }`;

// ---------------------------------------------------------------- floor, holes, stage, bar
export const floor = head + `
uniform sampler2D uBoards,uMap; uniform vec4 uMapBox,uRoom,uStage,uBar,uCut; uniform float uOpen[24],uWord[6]; uniform vec2 uGap; uniform float uVoid,uFill,uSnap; out vec4 o;
vec2 back(vec2 px){ vec2 d=(px-uView.xy)/uCam.z; float c=cos(uCam.w),s=sin(uCam.w); return vec2(c*d.x+s*d.y,-s*d.x+c*d.y)+uCam.xy; }
float box(vec2 p,vec4 b){ vec2 c=(b.xy+b.zw)*.5,h=(b.zw-b.xy)*.5,q=abs(p-c)-h; return length(max(q,0.))+min(max(q.x,q.y),0.); }
float dist(vec2 u,float row){ u=clamp(u,.002,.998); return (texture(uMap,vec2(u.x*.5,1.-(row+u.y)/4.)).r*255.-128.)*.8; }
int which(vec2 u,float row){ ivec2 s=textureSize(uMap,0); u=clamp(u,.002,.998); return int(texelFetch(uMap,ivec2((.5+u.x*.5)*float(s.x),s.y-1-int((row+u.y)/4.*float(s.y))),0).r*25.5+.5); }
float holes(vec2 p){ vec2 u=(p-uMapBox.xy)/(uMapBox.zw-uMapBox.xy); float d=dist(u,3.); int i=min(which(u,3.),23); float k=uOpen[i]; float h=d+(1.-k)*70.; if(uCut.x>=0.&&float(i)==uCut.x) h=max(h,dot(p,uCut.yz)-uCut.w);
  if(uVoid>0.){ float far=d>95.||any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))?95.+max(0.,box(p,uMapBox)):d; h=min(h,far-uVoid); } return h; }
vec3 boards(vec2 p){ vec2 q=p/vec2(1240.,827.); q=abs(fract(q*.5)*2.-1.); return texture(uBoards,vec2(q.x,q.y)).rgb; }
void main(){
  vec2 px=vec2(gl_FragCoord.x,uView.w-gl_FragCoord.y),p=back(px); float aa=1.2/uCam.z;
  vec3 c=boards(p); float room=box(p,uRoom);
  vec2 u=(p-uMapBox.xy)/(uMapBox.zw-uMapBox.xy);
  if(uGap.y>0.&&all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)))){ int w=min(which(u,uGap.x),5); float d=dist(u,uGap.x); c=mix(c,vec3(1.,.965,.86),uGap.y*uWord[w]*smoothstep(6.,-8.,d)); }
  float h=holes(p); vec2 q=p+vec2(9.,13.); float h2=holes(q);
  float in1=smoothstep(aa,-aa,h),in2=smoothstep(aa,-aa,h2);
  c=mix(c,c*.78,smoothstep(16.,0.,h)*(1.-in1)*.5);
  vec3 wood=mix(vec3(.36,.2,.13),vec3(.56,.34,.2),step(.5,fract((p.x+p.y*.3)*.05)));
  vec3 deep=mix(vec3(.012,.01,.016),vec3(.10,.22,.86),uFill);
  c=mix(c,mix(wood*(1.-uFill*.5),deep,in2),in1);
  float s=box(p,uStage); vec3 st=vec3(.60,.17,.13)*(.86+.14*step(.045,fract(p.y/46.)))*(.93+.07*boards(p.yx*1.3).g/.7); c=mix(c,c*.6,smoothstep(26.,0.,s)*step(0.,s)*(1.-in1)); c=mix(c,vec3(.93,.72,.36),smoothstep(aa,-aa,s)); c=mix(c,st,smoothstep(aa,-aa,s+9.));
  float b=box(p,uBar); c=mix(c,c*.6,smoothstep(20.,0.,b)*step(0.,b)*(1.-in1)); vec3 bt=mix(vec3(.30,.13,.08),vec3(.38,.18,.10),smoothstep(.2,.8,boards(p*vec2(.5,2.3)).g)); c=mix(c,vec3(.72,.45,.24),smoothstep(aa,-aa,b)); c=mix(c,bt,smoothstep(aa,-aa,b+7.));
  vec3 wall=mix(vec3(.62,.36,.20),vec3(.40,.13,.11)*(.92+.08*sin((p.x+p.y)*.021)),smoothstep(12.-aa,12.+aa,room)); wall=mix(wall,wall*.55,smoothstep(24.,12.,room)*step(12.,room)); wall=mix(wall,vec3(.05,.032,.05),smoothstep(104.-aa,104.+aa,room)); // the top of the wall, then the night
  c=mix(c,c*.7,smoothstep(-22.,0.,room)*(1.-in1)); c=mix(c,wall,smoothstep(-aa,aa,room));
  vec2 e=(px-uView.zw*.5)/uView.w; float l=1.-.30*smoothstep(.35,1.25,length(e)); o=vec4(c*l*mix(vec3(1.),lamps(p),(1.-in1)*(s<0.?.55:1.)),1.); }`;

// ---------------------------------------------------------------- people
const cloth = `
uniform sampler2D uAtlas,uWax; uniform vec2 uAtlasSize;
vec3 wax(vec2 q,float pat,vec3 a,vec3 b,vec3 c){ float calm=pat>15.5?.40:.22; pat=mod(pat,16.); vec2 dx=dFdx(q)*.25,dy=dFdy(q)*.25; vec2 t=vec2(mod(pat,4.),floor(pat/4.)); vec2 at=(t+.03+fract(q)*.94)*.25; float v=textureGrad(uWax,at,dx,dy).r,e=textureGrad(uWax,at+vec2(.0045,.006),max(abs(dx),.0085),max(abs(dy),.0085)).r; vec3 w=mix(mix(a,b,smoothstep(.62,.40,v)),c,smoothstep(.30,.06,abs(e-.5))*.85); return mix(a,w,mix(calm,1.,smoothstep(.95,2.1,uCam.z))); }       // from far away a dress is one colour
vec3 dress(vec4 m,vec3 body,vec3 hat,float tone,float hats){ float l=smoothstep(.45,.93,m.b); vec3 sh=mix(vec3(.50,.44,.56),vec3(1.04),l); float s=m.b; vec3 skin=vec3(s,s*.62,s*.42)*mix(.80,1.45,tone); skin=mix(skin,vec3(.105,.07,.065)+s*vec3(1.5,1.15,1.05),smoothstep(.24,.13,s)); vec3 hair=vec3(.16,.11,.10)*(.55+l*.7);
  return body*sh*m.r+mix(hair,hat*sh,hats)*m.g+skin*max(0.,1.-m.r-m.g); }`;
export const peopleV = head + `
in vec2 position; in vec4 aA,aB,aT,aH,aRect,aFix,aRnd; uniform float uPass,uDrop,uSnap,uMsA,uMsB,uFig,uWa,uWb; uniform vec4 uStep,uTurn,uHer,uBob; uniform vec3 uGA[3],uGB[3]; uniform vec4 uShA,uShB; uniform float uOpen[24]; uniform sampler2D uPal,uKeys; uniform vec4 uLane; uniform vec2 uWave; uniform vec4 uWaveAt;
out vec2 vUv,vQ; flat out vec4 vR; flat out vec3 c0,c1,c2,cH; flat out vec3 vK,vG; flat out vec2 vS;` + world + `
vec2 group(vec2 p,float g,vec3 G[3],vec4 sh){ if(g>.5&&g<2.5){ vec3 q=G[int(g+.5)]; vec2 d=p-q.xy; float c=cos(q.z),s=sin(q.z); return q.xy+vec2(c*d.x-s*d.y,s*d.x+c*d.y); } if(g>2.5) return p+(g<3.5?sh.xy:sh.zw); return p; }
void main(){
  float e=ease((uT-aT.x)/aT.y),sA=aA.w,sB=aB.w,st=mix(sA,sB,e),mem=max(sA,sB); gl_Position=vec4(2.,2.,0.,1.); if((mem>.5)!=(uPass>.5)) return;
  vec2 a=group(aA.xy,aT.z,uGA,uShA),b=group(aB.xy,aT.w,uGB,uShB),go=b-a; float far=length(go),mv=sin(3.14159*e)*smoothstep(24.,110.,far);
  vec2 p=mix(a,b,e)+vec2(-go.y,go.x)*.12*sin(3.14159*e)*(aRnd.x-.5);
  float gr=mix(aT.z,aT.w,step(.5,e)),on=clamp(st,0.,1.); p.y+=on*(gr<.5?-uBob.x+(p.x-uBob.z)*uBob.y:-uBob.w*uBob.x);                 // what stands on springs rocks, wheels and drops don't
  float idle=mix(uWa,uWb,e); int L=int(aH.z+.5); p+=aH.xy*uOpen[min(L,23)]*idle;
  vec2 dh=p-uHer.xy; float lh=max(length(dh),1.); p+=dh/lh*max(0.,uHer.z-lh)*step(st,.4);
  float half_=step(0.,aH.w),stp=mix(uStep.x,uStep.y,half_),r=aRnd.y*6.2832,amp=mix(7.,3.,clamp(st,0.,1.));
  p+=vec2(cos(r),sin(r)*.6)*stp*amp*uFig;
  float d=distance(p,uWaveAt.xy),w=uWave.x*exp(-pow((d-uWaveAt.z*uWave.y)/70.,2.))*exp(-d/uWaveAt.w); p+=(p-uWaveAt.xy)/max(d,1.)*w*22.;
  float lane=(p.x-uLane.x)/(uLane.y-uLane.x),key=0.; if(lane>0.&&lane<1.&&p.y>uLane.z&&p.y<uLane.w) key=texture(uKeys,vec2(lane,.5)).r*smoothstep(uLane.z,uLane.w,p.y+40.);
  float an=mix(0.,mod(aB.z-aA.z+3.14159,6.28318)-3.14159,e)+aA.z; float trav=atan(go.x,-go.y); an+=(mod(trav-an+3.14159,6.28318)-3.14159)*min(1.,mv*1.4);
  an+=stp*.13*(aRnd.z>.5?1.:-1.)+uSnap*.16*(aRnd.w-.5)+sin(uT*1.9+r)*.05;
  vec2 tk=mix(uTurn.xy,uTurn.zw,half_); float who=floor(aRnd.x*991.),tw=ease(tk.y); an+=mix(hash(who+tk.x-1.)-.5,hash(who+tk.x)-.5,tw)*1.5*amp/7.; float flip=aRnd.w<.5?1.:-1.;
  float ms=mix(sA>.5?uMsA:1.,sB>.5?uMsB:1.,e),dk=st<0.?max(0.,1.+st*.62):1.,z=st<0.?max(0.,1.+st*.34):1.; if(st<-1.95) return;
  float k=uFig*ms*z*(1.-.085*uDrop*(.6+aRnd.z*.8)+key*.55+mv*.10);
  vec2 q=(position-.5)*aFix.xy*k; q.x*=flip; q.y-=aFix.y*.10*k; float c=cos(an),s=sin(an); gl_Position=clip(p); if(any(greaterThan(abs(gl_Position.xy)-vec2(110.*uCam.z)/uView.zw*2.,vec2(1.)))){ gl_Position=vec4(2.,2.,0.,1.); return; } gl_Position=clip(p+vec2(c*q.x-s*q.y,s*q.x+c*q.y));
  vUv=aRect.xy+position*aRect.zw; vQ=(position*aFix.xy)/78.*1.15+aRnd.xz*3.; vR=vec4(aRect.xy,aRect.xy+aRect.zw);
  vec2 off=vec2(8.,11.)*(1.-.45*uDrop); vec2 lo=vec2(c*off.x+s*off.y,-s*off.x+c*off.y); lo.x*=sign(flip); vS=lo/(aFix.xy*k)*aRect.zw;
  int later=uT>193.9+aRnd.y*aRnd.w*11.?16:0,pal=int(aFix.z+.5)+later; c0=texelFetch(uPal,ivec2(0,pal),0).rgb; c1=texelFetch(uPal,ivec2(1,pal),0).rgb; c2=texelFetch(uPal,ivec2(2,pal),0).rgb; cH=texelFetch(uPal,ivec2(3,pal),0).rgb;
  vK=vec3(aFix.w+float(later),aRnd.z,dk*(1.+key*.25)*(later>0&&st>.5?1.22:1.)); vG=lamps(p); }`;
export const peopleF = head + cloth + `
uniform float uHats; in vec2 vUv,vQ; flat in vec4 vR; flat in vec3 c0,c1,c2,cH; flat in vec3 vK,vG; flat in vec2 vS; out vec4 o;
void main(){ vec4 m=texture(uAtlas,vUv); vec2 su=vUv-vS; float sh=any(lessThan(su,vR.xy))||any(greaterThan(su,vR.zw))?0.:texture(uAtlas,su).a*.50; float a=m.a,all_=a+sh*(1.-a); if(all_<.012) discard;
  vec3 body=m.r>.02?wax(vQ,vK.x,c0,c1,c2):c0; vec3 c=dress(m,body,cH,vK.y,uHats)*mix(vec3(.10,.12,.30),vec3(1.),vK.z)*min(1.22,.35+.65*vK.z)*clamp(vK.z,1.,1.12)*vG; o=vec4(c*a,all_); }`;
export const hatsV = head + `
in vec2 position; in vec4 aA,aB,aT,aRect,aFix,aRnd; uniform float uFig; uniform vec2 uFall; uniform sampler2D uPal; out vec2 vUv,vQ; flat out vec4 vR; flat out vec3 c0,c1,c2,cH; flat out vec3 vK,vG; flat out vec2 vS;` + world + `
void main(){ vG=vec3(1.); gl_Position=vec4(2.,2.,0.,1.); float u=(uT-aT.x)/aT.y; if(u<=0.) return; bool wild=aRnd.w>1.5; float f=ease((uT-uFall.x-aRnd.x*.35)/uFall.y),e=1.-pow(1.-clamp(u,0.,1.),2.6); if(f>=1.||(wild&&u>=1.)) return;
  vec2 p=mix(aA.xy,aB.xy,e); float up=wild?pow(clamp(u,0.,1.),1.6)*(4.+aRnd.x*9.):sin(3.14159*min(1.,e))*(1.1+aRnd.x*2.4); p=uCam.xy+(p-uCam.xy)*(1.+up*(wild?.5:.10));
  float k=uFig*mix(1.,aT.z,wild?0.:e)*(1.+up); k*=1.-.5*f; p=mix(p,aT.w>.5?aA.xy:p,f); float an=mix(aA.z,aB.z,e)+(1.-e)*aRnd.y*5.+(wild?u*aRnd.y*4.:0.);
  vec2 q=(position-.5)*aFix.xy*k; float c=cos(an),s=sin(an); gl_Position=clip(p+vec2(c*q.x-s*q.y,s*q.x+c*q.y)); vUv=aRect.xy+position*aRect.zw; vQ=position; vR=vec4(aRect.xy,aRect.xy+aRect.zw);
  vec2 off=vec2(9.,12.)*(1.+up); vS=vec2(c*off.x+s*off.y,-s*off.x+c*off.y)/(aFix.xy*k)*aRect.zw; int pal=int(aFix.z+.5); c0=c1=c2=cH=texelFetch(uPal,ivec2(aRnd.z>.5?3:0,pal),0).rgb; vK=vec3(0.,.5,1.-f*.6); }`;

// ---------------------------------------------------------------- the band and all loose things: 0 painted, 1 arm, 2 disc, 3 board, 4 a person in one colour, 5 hand, 6 the little marks a sound makes
export const thingsV = head + `
in vec2 position; in vec4 aP,aQ,aC,aRect; out vec2 vUv,vL; flat out vec4 vR,vC; flat out vec4 vI; flat out vec2 vS; out vec3 vG;` + world + `
void main(){ float ty=aQ.y; vec2 sz=aP.zw,pad=ty==0.||ty==4.?vec2(0.):vec2(14.); vec2 q=(position-.5)*(sz+pad*2.); vL=q; float c=cos(aQ.x),s=sin(aQ.x); vec2 p=aP.xy+vec2(c*q.x-s*q.y,s*q.x+c*q.y); vG=mix(vec3(1.),lamps(ty==0.&&sz.x>300.?p:aP.xy),ty==6.||(aC.z-aC.x>.5&&aP.y<1e5&&aQ.z<0.)?0.:.55); gl_Position=clip(p); vUv=aRect.xy+position*aRect.zw; vR=vec4(aRect.xy,aRect.xy+aRect.zw); vC=aC; vI=vec4(ty,aQ.z,sz);
  vec2 off=vec2(.6,.8)*aQ.w; vS=vec2(c*off.x+s*off.y,-s*off.x+c*off.y); }`;
export const thingsF = head + cloth + `
uniform sampler2D uBand; in vec2 vUv,vL; flat in vec4 vR,vC; flat in vec4 vI; flat in vec2 vS; in vec3 vG; out vec4 o; uniform float uLit;
float rr(vec2 p,vec2 h,float r){ vec2 q=abs(p)-h+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float n2(vec2 p){ return fract(sin(dot(floor(p),vec2(127.1,311.7)))*43758.5); }
void main(){ float ty=vI.x,p1=vI.y; vec2 sz=vI.zw; float aa=fwidth(vL.x)+fwidth(vL.y)+.001;
  if(ty==0.||ty==4.){ vec4 m=ty==0.?texture(uBand,vUv):texture(uAtlas,vUv); vec2 su=vUv-vS/sz*(vR.zw-vR.xy); float sh=any(lessThan(su,vR.xy))||any(greaterThan(su,vR.zw))?0.:(ty==0.?texture(uBand,su).a:texture(uAtlas,su).a)*.42; float a=m.a*vC.a,all_=a+sh*vC.a*(1.-a); if(all_<.012) discard;
    vec3 c=ty==0.?m.rgb*vC.rgb:dress(m,vC.rgb*(p1>0.?wax((vUv-vR.xy)/(vR.zw-vR.xy)*2.4,p1-1.,vec3(1.),vec3(1.,.80,.46),vec3(.88,.46,.26)):vec3(1.)),vC.rgb*1.06,.45,1.); o=vec4(c*uLit*vG*a,all_); return; }
  
  if(ty==1.){ float r0=sz.y*.5/max(1.,p1),r1=r0*p1,L=sz.x-r0-r1; vec2 q=vL; float u=clamp((q.x+sz.x*.5-r0)/L,0.,1.),r=mix(r0,r1,u); float d=length(vec2(q.x-(-sz.x*.5+r0+u*L),q.y))-r; q=vL-vS; float u2=clamp((q.x+sz.x*.5-r0)/L,0.,1.),d2=length(vec2(q.x-(-sz.x*.5+r0+u2*L),q.y))-mix(r0,r1,u2);
    float a=smoothstep(aa*.5,-aa*.5,d+.25*(n2(vL*1.3)-.5))*vC.a,sh=smoothstep(1.5,-1.5,d2)*.42*vC.a,all_=a+sh*(1.-a); if(all_<.012) discard; vec3 c=vC.rgb*mix(1.10,.72,smoothstep(-.55,.9,dot(vL-vec2(vL.x,0.),normalize(vS+1e-4))/max(r,1.)+.18*(n2(vec2(vL.x*.5,vL.y*2.))-.5))); o=vec4(c*uLit*vG*a,all_); return; }
  if(ty==5.){ float sd=sign(p1),op=abs(p1)-1.; vec2 q=vec2(vL.x,vL.y*sd); float d=1e3,d2=1e3; for(int k=0;k<2;k++){ vec2 w=k==0?q:vec2(vL.x-vS.x,(vL.y-vS.y)*sd); float e=length((w-vec2(-3.,0.))/vec2(1.25,1.))-4.6; for(int i=0;i<4;i++){ float f=float(i)-1.5; vec2 a=vec2(0.,f*2.1),b=vec2(mix(2.,8.6-abs(f+.3)*1.1,op),f*mix(2.1,3.3,op)),ab=b-a; float h=clamp(dot(w-a,ab)/dot(ab,ab),0.,1.); e=min(e,length(w-a-ab*h)-1.25); } vec2 a=vec2(-3.,-3.),b=vec2(mix(1.,2.2,op),mix(-5.,-7.4,op)),ab=b-a; float h=clamp(dot(w-a,ab)/dot(ab,ab),0.,1.); e=min(e,length(w-a-ab*h)-1.4); if(k==0) d=e; else d2=e; }
    float a=smoothstep(aa*.5,-aa*.5,d),sh=smoothstep(1.2,-1.2,d2)*.42,all_=a+sh*(1.-a); if(all_<.012) discard; vec3 c=vC.rgb*mix(1.08,.80,smoothstep(-1.4,0.,d)); o=vec4(c*uLit*vG*a,all_); return; }
  if(ty==6.){ vec2 q=vL/sz*2.; float r=length(q),t=atan(q.y,q.x),k; if(p1>.5) k=smoothstep(.98,.94,r)*smoothstep(.70,.80,r)*step(.35,fract(t*2.865+.5*step(.88,r))); else k=smoothstep(1.,.96,r)*smoothstep(.80,.84,r)*smoothstep(.95,.75,abs(t)); float a=k*vC.a; if(a<.01) discard; o=vec4(vC.rgb*a,a); return; }
  float d=ty==2.?length(vL/sz*2.)*min(sz.x,sz.y)*.5-min(sz.x,sz.y)*.5:rr(vL,sz*.5,p1);
  vec2 l2=vL-vS; float d2=ty==2.?length(l2)-min(sz.x,sz.y)*.5:rr(l2,sz*.5,p1);
  float a=smoothstep(aa*.5,-aa*.5,d)*vC.a,sh=smoothstep(1.5,-1.5,d2)*.42*vC.a,all_=a+sh*(1.-a); if(all_<.012) discard; vec3 c=vC.rgb;
  if(ty==2.){ float r=length(vL)/(sz.x*.5); if(p1>.5&&p1<1.5) c=mix(c,vec3(.80,.80,.78),step(.86,r)*step(r,.97)); if(p1>1.5&&p1<2.5) c*=.86+.22*step(.5,fract(r*5.))+.1*step(.8,1.-r); if(p1>2.5){ float t=atan(vL.y,vL.x); if(r>.86+.12*cos(t*15.)) a=0.; c=mix(c*.72,c,step(r,.72)); c=mix(c,vec3(1.,.95,.85),step(.9,r)*.25); all_=a+sh*(1.-a); } }
  o=vec4(c*uLit*vG*a,all_); }`;

// ---------------------------------------------------------------- the door: what is before, the dark, the wedge of light
export const door = head + `
uniform sampler2D uBefore,uAtlas; uniform vec4 uDoor,uWedge,uHatR,uHatP; uniform float uOld,uGlow,uFeet[6],uShade; uniform vec3 uHatC; out vec4 o;
void main(){ vec2 px=vec2(gl_FragCoord.x,uView.w-gl_FragCoord.y); float H=uView.w,x0=uDoor.x,yc=uDoor.y,hl=uDoor.z; vec2 p=px-vec2(x0,yc); float dy=abs(p.y)-hl; float ph=p.y<0.?uWedge.x:uWedge.y,ang=dy>0.?atan(dy,p.x):(p.x>=0.?0.:3.14159); float r=length(vec2(p.x,max(dy,0.)));
  float soft=.012+.05*exp(-uWedge.x*1.5); float lit=uWedge.x>3.1?1.:smoothstep(ph+soft,ph-soft,ang)*uWedge.z;
  vec3 dark=texture(uBefore,vec2(px.x/uView.z,1.-px.y/uView.w)).rgb*uOld;
  float fan=smoothstep(uDoor.w+.10,uDoor.w-.10,ang)*step(0.,p.x),fall=exp(-r/(H*.36)); float line=p.y/(1.+max(p.x,0.)/(hl*2.4)*1.0)/hl; float feet=1.; for(int i=0;i<6;i++) feet*=1.-.8*smoothstep(.13,.07,abs(line-uFeet[i]))*smoothstep(H*.9,0.,r);
  vec3 warm=vec3(1.,.80,.50); vec3 g=warm*uGlow*(fan*fall*feet*.62*(.86+.14*sin(px.y*.21+sin(px.x*.05)*1.2))+.9*smoothstep(3.5,1.,abs(p.x))*step(abs(p.y),hl)+.10*exp(-abs(p.x)/22.)*smoothstep(hl*1.5,hl*.8,abs(p.y)));
  vec3 c=dark+g; float a=1.-lit;
  if(uHatP.w>0.){ float cs=cos(uHatP.w),s=sin(uHatP.w); vec2 d=(px-uHatP.xy)/uHatP.z; d=vec2(cs*d.x+s*d.y,-s*d.x+cs*d.y); vec2 u=d+.5; vec2 u2=u-vec2(.05*cs,-.05*s)*1.; if(all(greaterThan(u2,vec2(0.)))&&all(lessThan(u2,vec2(1.)))) c*=1.-.75*texture(uAtlas,uHatR.xy+u2*uHatR.zw).a; if(all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)))){ vec4 m=texture(uAtlas,uHatR.xy+u*uHatR.zw); float l=smoothstep(.45,.93,m.b); c=mix(c,uHatC*mix(.35,1.05,l)*mix(1.25,.45,smoothstep(-.4,.45,(px.x-uHatP.x)/uHatP.z))*(.35+.65*feet)*(.5+.5*uGlow),m.a); } }
  float edge=uWedge.w*exp(-abs(ang-ph)*max(r,1.)/(H*.05))*step(.001,uWedge.z)*step(uWedge.x,3.1); c+=warm*edge*.5; o=vec4(c*a+warm*edge*.25*lit,a); }`;
