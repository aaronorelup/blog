/* The Courtesy Bureau. An original, procedural camera and movement study. */
(() => {
  'use strict';
  const pi = Math.PI, sin = Math.sin, cos = Math.cos;
  const clamp = (x, a=0, b=1) => Math.max(a, Math.min(b,x));
  const smooth = (a,b,t) => { t=clamp((t-a)/(b-a)); return t*t*(3-2*t); };
  const vecSub = (a,b) => a.map((v,i)=>v-b[i]);
  const dot = (x,y) => x.reduce((n,v,i)=>n+v*y[i],0);
  const unit = (x) => {const d=Math.hypot(...x);return x.map(v=>v/d);};
  const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
  function mul(a,b) {
    const m = new Float32Array(16);
    for(let k=0;k<16;k++){
      const r=k%4,c=k-r;
      m[k]=a[r]*b[c]+a[r+4]*b[c+1]+a[r+8]*b[c+2]+a[r+12]*b[c+3];
    }
    return m;
  }
  function frame(x=0,y=0,z=0,yaw=0,pitch=0,roll=0,sx=1,sy=sx,sz=sx) {
    const a=cos(yaw), b=sin(yaw), c=cos(pitch), d=sin(pitch), e=cos(roll), f=sin(roll);
    return [
      sx*(a*e+b*d*f), sx*c*f, sx*(-b*e+a*d*f),0,
      sy*(-a*f+b*d*e),sy*c*e,sy*(b*f+a*d*e),0,
      sz*b*c,sz*-d,sz*a*c,0,x,y,z,1
    ];
  }
  function view(eye,aim){
    const z=unit(vecSub(eye,aim)),x=unit(cross([0,1,0],z)), y=cross(z,x);
    return [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1];
  }
  const vertex = `#version 300 es
    precision highp float;
    layout(location=0) in vec3 xyz;
    layout(location=1) in vec3 dir;
    layout(location=2) in mat4 pose;
    layout(location=6) in vec4 pigment;
    layout(location=7) in vec2 mode;
    uniform mat4 VP;
    out vec3 pos, norm;
    out vec4 color;
    out vec2 tex;
    out float kind, shiny;
    void main(){
      vec4 pt=pose*vec4(xyz,1.);
      gl_Position=VP*pt;
      pos=pt.xyz;
      vec3 size2=vec3(dot(pose[0].xyz,pose[0].xyz),dot(pose[1].xyz,pose[1].xyz),dot(pose[2].xyz,pose[2].xyz));
      norm=normalize(mat3(pose)*(dir/size2));
      color=pigment; kind=mode.x; shiny=mode.y;
      tex=xyz.xy*vec2(.5,-.5)+.5;
    }`;
  const solid = `#version 300 es
    precision highp float;
    precision highp sampler2DShadow;
    in vec3 pos, norm;
    in vec2 tex;
    in vec4 color;
    in float kind, shiny;
    uniform vec3 eye, key;
    uniform float gloss;
    uniform sampler2D labels;
    uniform sampler2DShadow depths;
    uniform mat4 lightVP;
    out vec4 frag;
    float shadow(vec3 pt, float ndl){
      vec3 p=(lightVP*vec4(pt,1.)).xyz*.5+.5;
      if(max(abs(p.x-.5),abs(p.y-.5))>.498)return 1.;
      p.z-=.00022 + .00046*(1.-ndl);
      float l=0.;
      for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){
        l+=texture(depths,p+vec3(float(i)*.00065,float(j)*.00065,0.));
      }
      return l/9.;
    }
    float hash(vec2 x){return fract(sin(dot(x,vec2(127.1,311.7)))*43758.5453);}
    float strip(float v,float w){float d=fwidth(v);return 1.-smoothstep(w-d*.5,w+d*.5,abs(v));}
    vec2 cell(vec2 p,float size,float grout){
      p+=.5*size;
      vec2 q=abs(fract(p/size)-.5);
      vec2 d=fwidth(p/size)*.6;
      vec2 l=smoothstep(.5-grout-d,.5-grout+d,q);
      return vec2(max(l.x,l.y),hash(floor(p/size)));
    }
    void main(){
      vec3 n=normalize(norm), v=normalize(eye-pos), albedo=color.rgb;
      vec3 r=reflect(-v,n);
      float sh=shiny;
      if (kind>.5 && kind<1.5){
        vec2 tile=cell(pos.xz,.59,.011);
        albedo=mix(albedo*(.966+.073*tile.y),vec3(.29,.58,.58),tile.x*.77);
        float stripe=strip(abs(pos.x)-1.91,.042)+strip(abs(pos.x)-2.08,.014);
        float circle=strip(length(pos.xz)-1.67,.039);
        albedo=mix(albedo,vec3(1.,.98,.79),max(circle,stripe));
        albedo*=1.-.36*exp(-1.4*dot(pos.xz,pos.xz));
        albedo*=1.-.25*exp(-8.*dot(vec2(abs(pos.x)-.42,pos.z-.12),vec2(abs(pos.x)-.42,pos.z-.12)));
      }else if (kind>1.5 && kind<2.5){
        vec2 p=vec2(abs(n.x)>.5?pos.z:pos.x,pos.y);
        vec2 tile=cell(p,.24,.018);
        albedo=mix(albedo*(.94+.1*tile.y),vec3(.21,.41,.43),tile.x*.7);
      }else if(kind>2.5 && kind<3.5){
        vec2 p=vec2(abs(n.x)>.5?pos.z:pos.x,pos.y);
        vec2 lines=step(vec2(.4,.35),fract(p*vec2(.9,.66)));
        albedo=mix(albedo,vec3(.22,.41,.56),lines.x*lines.y*.81);
      }else if(kind>3.5 && kind<4.5){
        float d=length(tex-.5)*2.;
        frag=vec4(.01,.08,.09,.62*pow(max(0.,1.-d*d),2.));return;
      }else if(kind>4.5 && kind<5.5){
        float a=atan(tex.x-.5,tex.y-.5);
        albedo*=.9+.085*sin(97.*a)+.1*cos(213.*a)+.04*sin(a*11.);
      }else if(kind>5.5 && kind<6.5){
        frag=vec4(albedo,1.);return;
      }else if(kind>9.5){
        vec2 uv=clamp(tex,.004,.996);
        albedo*=texture(labels,vec2(uv.x,(uv.y+floor(kind+.5)-10.)/4.)).rgb;
      }
      float ndl=max(0.,dot(n,key));
      float vis=shadow(pos+n*.006,ndl);
      float fres=pow(1.-max(0.,dot(n,v)),3.);
      vec3 hemi=mix(vec3(.52,.55,.57),vec3(.73,.84,.99),n.y*.5+.5);
      vec3 sun=vec3(1.,.93,.8);
      vec3 c=albedo*(hemi*.79+sun*(.56*ndl+.055)*vis);
      float alpha=sh<0.?gloss:sh;
      float lobe=max(0.,dot(r,key));
      float spec=pow(lobe,mix(5.,175.,alpha*alpha));
      float edge=smoothstep(-.24,.16,r.y);
      vec3 env=mix(vec3(.29,.54,.50),vec3(.62,.81,1.),edge);
      float pane=1.-smoothstep(.12,.17+(1.-alpha)*.28,abs(r.y-.29));
      pane*=1.-smoothstep(.53,.59+(1.-alpha)*.24,abs(r.x+.47));
      pane*=smoothstep(.05,.1,r.z);
      pane*=mix(1.,.42,step(.95,fract((r.x+.42)*3.)));
      float rim=pow(max(0.,dot(r,normalize(vec3(.88,.4,-.22)))),17.);
      c+=spec*sun*(alpha*.93+.025)*vis;
      if (sh<0.) {
        // Long bright panels overhead. Raising roughness widens their reflections.
        float spread=(1.-alpha)*(1.-alpha);
        float panels=1.-smoothstep(.049,.087+.46*spread,abs(r.y-.40));
        panels*=1.-smoothstep(.45,.49+.32*spread,abs(r.x+.415));
        panels*=smoothstep(.12,.36,r.z);
        panels*=mix(1.,.27,step(.885,fract((r.x-.2)*4.))*alpha);
        c+=vec3(.905,.97,1.)*panels*(.67*alpha*alpha+.034);
        c+=vec3(.22,.42,.53)*alpha*alpha*smoothstep(.89,.98,-r.y);
        c+=vec3(.092,.145,.182)*alpha*alpha*smoothstep(.04,.46,r.y);
        c-=albedo*.12*alpha*alpha*smoothstep(.01,.18,-r.y);
        c+=(.098-.1*alpha)*albedo;
      }
      c+=alpha*((.055+fres*.64)*env+vec3(.39,.5,.57)*rim+(.095+.48*fres)*pane*alpha);
      if(sh>1.1)c=mix(c, env*(.56+edge*.62)+spec+pane*.31+fres*.48,.78);
      c=mix(c,vec3(.65,.86,.94),smoothstep(7.,41.,-pos.z)*.91);
      frag=vec4(c,color.a);
    }`;
  const skyVert = `#version 300 es
    precision highp float;
    out vec2 uv;
    void main(){
      uv=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
      gl_Position=vec4(uv,.99999,1.);
    }`;
  const skyFrag = `#version 300 es
    precision highp float;
    in vec2 uv;
    out vec4 frag;
    uniform vec3 ray, right, up;
    float hash(vec2 p){
      vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
      a+=dot(a,a.yzx+33.33);
      return fract((a.x+a.y)*a.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p),u=fract(p);
      u=u*u*(3.-2.*u);
      return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
    }
    void main(){
      vec3 rd=normalize(ray+uv.x*right+uv.y*up);
      float h=clamp(rd.y,0.,1.);
      vec3 c=mix(vec3(.68,.90,1.),vec3(.025,.39,.92),pow(clamp(h*2.4,0.,1.),.68));
      vec2 p=rd.xz*2.2/(.17+h);
      float f=.55*noise(p)+.24*noise(p*2.2)+.12*noise(p*4.6)+.058*noise(p*9.5)+.029*noise(p*19.5)+.014*noise(p*39.);
      c=mix(c,vec3(.97,.99,1.),smoothstep(.49,.73,f)*smoothstep(.0,.11,h));
      frag=vec4(c,1.);
    }`;
  const shadowFrag=`#version 300 es
    precision highp float;
    void main(){}`;

  function surfaces(low=false) {
    const list=[];
    function shape(){const g={data:[],id:[],count:0,instances:new Float32Array(22*512)}; list.push(g); return g;}
    function grid(g,w,h,vertex){
      const start=g.data.length/6;
      for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
        g.data.push(...vertex(i/w,j/h));
        if(i<w&&j<h){let a=start+j*(w+1)+i,b=a+w+1;g.id.push(a,a+1,b,b,a+1,b+1);}
      }
    }
    function orb(w,h){
      const g=shape();
      grid(g,w,h,(u,v)=>{
        const a=u*pi*2,b=(v-.5)*pi;
        const p=[sin(a)*cos(b),sin(b),cos(a)*cos(b)];
        return [...p,...p];
      });
      return g;
    }
    function block(r=0){
      const g=shape(),res=r?(low?5:9):1;
      function dist(t){return r?(t<.5 ? -1+t*res*r/((res-1)/2) : 1-(1-t)*res*r/((res-1)/2)):2*t-1;}
      for(let k=0;k<3;k++)for(const d of [1,-1]){
        grid(g,res,res,(u,v)=>{
          const p=[0,0,0];p[k]=d;p[(k+1)%3]=dist(u)*d;p[(k+2)%3]=dist(v);
          let core=p.map(x=>clamp(x,r-1,1-r));
          let n=r?unit(vecSub(p,core)):p.map((x,i)=>i===k?x:0);
          return [...core.map((x,i)=>x+n[i]*r),...n];
        });
      }
      return g;
    }
    const disc=shape();
    grid(disc,low?16:32,1,(u,v)=>[sin(2*pi*u),v*2-1,cos(2*pi*u),sin(2*pi*u),0,cos(2*pi*u)]);
    for(const d of [1,-1]) grid(disc,low?16:32,1,(u,v)=>[sin(2*pi*u)*v*d,d,cos(2*pi*u)*v,0,d,0]);
    const pane=shape(),shade=shape();
    for(const g of [pane,shade]) grid(g,1,1,(u,v)=>[u*2-1,v*2-1,0,0,0,1]);
    return { list,disc,pane,shade,ball:low?orb(24,16):orb(36,26),bubble:low?orb(10,8):orb(18,12),box:block(),soft:block(.29),button:block(.46) };
  }

  function labels() {
    const sheet=document.createElement('canvas');
    sheet.width=1024;sheet.height=1024;
    const g=sheet.getContext('2d');
    const ink='#113637',red='#e43118',cream='#fff8dd';
    function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
    function word(str,x,y,size,color,width){
      g.font='900 '+size+'px "Yu Gothic","Hiragino Sans","Noto Sans JP",Arial,sans-serif';
      g.textAlign='center';g.fillStyle=color;g.fillText(str,x,y,width);
    }
    rect(0,0,1024,1024,cream);
    rect(0,0,217,256,red);word('01',109,190,152,cream,180);
    word('あいさつ広場',618,154,128,ink,762);word('G R E E T I N G    P L A Z A',616,224,51,ink,738);
    rect(0,256,1024,256,red);word('あいさつ運動',512,416,151,cream,947);
    word('C O U R T E S Y     B U R E A U',512,486,50,cream,905);
    word('001',512,747,290,ink,972);
    rect(0,768,1024,256,ink);
    word('順番をお待ちください',512,920,102,cream,948);
    word('P L E A S E     W A I T     Y O U R     T U R N',512,996,42,cream,906);
    return sheet;
  }
  function renderScene(batch, cfg, time) {
    const {ball,bubble,box,soft,button,disc,pane,shade} = batch;
    const I=frame(), sc=frame;
    const black=0x13202a, brass=0xf6ae27, ivory=0xfff4d4, red=0xff3b1d, white=0xfff9ed, mint=0x8cecdc, sea=0x117578;
    const chrome=0x86868a;
    function obj(q,g,col,rough,mat,kind=0){
      const m=mul(q,mat), o=g.count++*22;
      g.instances.set(m,o);
      g.instances.set([(col>>16)/255,((col>>8)&255)/255,(col&255)/255,1,g===shade?4:kind,rough],o+16);
    }
    function part(q,g,col,shine,x,y,z,w,h,d,yaw=0,tilt=0,roll=0,kind=0){
      obj(q,g,col,shine,sc(x,y,z,yaw,tilt,roll,w,h,d),kind);
    }
    function rod(q,x1,y1,z1,x2,y2,z2,r,col,shine=.36){
      const a=vecSub([x2,y2,z2],[x1,y1,z1]);
      const y=unit(a),x=unit(cross(y,Math.abs(y[2])>.95?[0,1,0]:[0,0,1])),z=cross(x,y);
      obj(q,disc,col,shine,[...x.map(v=>v*r),0,...y.map(v=>v*Math.hypot(...a)*.5),0,...z.map(v=>v*r),0,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,1]);
    }
    function scene(){
      part(I,box,0x70d9cd,.14,0,-.18,-2,41,.18,44,0,0,0,1);
      part(I,box,mint,.25,0,.62,-10.4,26,.62,.44,0,0,0,2);
      part(I,box,sea,.16,0,1.28,-10.4,26,.065,.50);
      for (let i=-13;i<=13;i++){
        const h=2.4+2.6*cos(i*43+1.6)+1.2*sin(i*83+1.3);
        part(I,box,0xc8e5ec,.1,i*3.1,0,-27+5*sin(i*242),1.19,h+2.77,2,0,0,0,3);
        if(i%2===0)part(I,box,0x9fc4d2,.1,i*3.1,0,-27+5*sin(i*242),.02,h+4.12,.05);
      }
      for (const s of [-1,1]) {
        for(let i=-4;i<11;i++){
          const h=5+2.3*cos(i*2.9+1.82);
          part(I,box,0x93c4ce,.08,s*(23+sin(i*3.8)),0,-2.4*i,1.72,h,1.14,0,0,0,3);
        }
        for(let i=0;i<4;i++){
          const pole=frame(s*(4.7+i*5.7),0,-5.6);
          part(pole,box,mint,.21,0,2.06,0,.39,2.06,.4,0,0,0,2);
          part(pole,box,sea,.19,0,4.13,0,.42,.085,.46);
          part(pole,box,red,.76,0,3.66,0,.425,.14,.46);
          part(pole,disc,ivory,.42,0,5.15,0,.07,1.11,.07);
          part(pole,disc,black,.43,0,6.19,0,.176,.073,.176);
          part(pole,bubble,red,.76,0,6.33,0,.148,.185,.148);
          part(pole,box,ivory,.48,0,4.67,.12,1.68,.505,.136);
          part(pole,box,sea,.22,0,4.67,.26,1.62,.45,.036);
          part(pole,pane,white,.06,0,4.67,.30,1.56,.39,1,0,0,0,s<0?10:11);
          for(let j=0;j<5;j++) part(pole,box,ivory,.24,0,3.09-j*.075,.41,.19,.018,.025);
          if(i===0){
            const last=[0,6.09,.02];
            for(let j=1;j<=14;j++){
              const next=[-s*j*9.4/14,6.09-.85*sin(j*pi/14),.02];
              if(s<0){
                rod(pole,...last,...next,.018,black);
                if(j<14){
                  part(pole,bubble,j%2?brass:ivory,.24,next[0],next[1]-.09,next[2],.072,.09,.072);
                }
              }
              last.splice(0,3,...next);
            }
          }
        }
        const hall=frame(s*9.3,0,-5.1);
        part(hall,box,mint,.13,0,1.61,-2,3.89,1.61,2.17,0,0,0,2);
        part(hall,box,sea,.32,0,3.34,-2,4.15,.13,2.65);
        part(hall,box,ivory,.2,0,3.48,-2,4.15,.068,2.65);
        part(hall,box,sea,.11,0,1.85,.19,3.29,.99,.05);
        for(let i=0;i<8;i++){
          part(hall,box,0x469bb3,.41,-2.8+i*.8,1.85,.25,.365,.92,.04);
        }
        part(hall,box,white,.51,0,.85,.27,3.49,.07,.25);
        for(let i=0;i<7;i++){
          const x=s*(1.26+2.28*i);
          part(I,disc,sea,.6,x,1.72,-9.51,.048,.57,.048);
          part(I,bubble,ivory,.52,x,2.29,-9.51,.16,.16,.16);
          if(i>0)rod(I,x-s*2.28,2.06,-9.51,x,2.06,-9.51,.045,sea);
        }
      }
    }
    function usher(x,z,size,index){
      const phase=(time - (index===0?0:((x+z)/9+.54)*cfg.phase/100)+2)%1;
      const p=phase*2*pi, tick=sin(4*p), lean=sin(p)*.128;
      const dip=smooth(.49,.61,phase)*(1.-smooth(.72,.84,phase));
      const lift=smooth(.04,.18,phase)*(1.-smooth(.32,.44,phase));
      const nod=.038*cos(p*4)+.065*sin(p*2)+dip*.73;
      const power=lift*.94+dip*.64;
      const A=frame(x,0,z,0,0,0,size);
      const main=index===0;
      const plastic=main?red:0xffebc8,trim=main?ivory:red,gasket=main?0xab1c27:sea;
      const sphere=main?ball:bubble;
      const upper=mul(A,frame(.44*lean,1.30+.06*tick-.13*dip,0,.04*sin(p),nod*.54,lean*.49));
      const head=mul(upper,frame(0,1.49,0,.085*cos(p),nod*.45,.56*lean));
      part(A,shade,black,0,0,.008,0,1.42,1.1,1,0,-pi/2);
      // Two planted shoes, soft knees and a fluted black neck.
      for(const s of [-1,1]){
        part(A,shade,black,0,s*.43,.014,.12,.48,.64,1,0,-pi/2);
        const ankle=mul(A,frame(s*.43,0,0,s*.17));
        part(ankle,button,black,.48,0,.097,.096,.262,.086,.424);
        part(ankle,bubble,gasket,.7,0,.203,.118,.265,.167,.42);
        part(ankle,bubble,plastic,-1,0,.246,.023,.251,.198,.301);
        part(ankle,disc,black,.4,0,.39,0,.156,.072,.156);
        const kx=s*.43+.19*lean,ky=.64+.036*tick,kz=.15+.056*tick+.16*dip;
        rod(A,s*.43,.42,0,kx,ky,kz,.124,ivory);
        part(A,bubble,brass,.53,kx,ky,kz,.14,.14,.14);
        rod(A,kx,ky,kz,.33*s+.44*lean,1.18+.06*tick-.12*dip,0,.13,ivory);
      }
      part(upper,soft,gasket,.5,0,-.045,-.025,.73,.413,.469);
      part(upper,soft,plastic,-1,0,0,.013,.74,.422,.493);
      part(upper,button,black,.23,0,.13,.512,.409,.082,.025);
      part(upper,button,brass,.53,0,.192,.543,.373,.012,.014);
      const ticket=mul(upper,frame(0,.12,.555,0,-.14+.066*tick));
      part(ticket,box,white,.03,0,-.209,0,.264,.209,.007);
      part(ticket,pane,white,.01,0,-.145,.011,.219,.071,.5,0,0,0,12);
      for(let t=0;t<13;t++)part(ticket,box,black,.1,-.183+t*.03,-.318,.011,.004+(t%3)*.003,.053,.004);
      part(upper,disc,gasket,.27,0,.55,0,.31,.18,.31);
      for(let i=0;i<4;i++)part(upper,disc,black,.4,0,.46+i*.068,0,.36,.021,.36);
      for(const s of [-1,1]){
        part(upper,bubble,brass,.41,s*.74,.1,0,.176,.176,.176);
        // Brass elbow, ivory forearm and an open four-fingered glove.
        const angle=power*.75+(s===1?.21:.095)*sin(p);
        const ex=s*(1.06+.21*angle),ey=-.24+.82*angle,ez=.02+.04*cos(p*2);
        const wx=ex+s*(.22-.13*angle),wy=ey+.50+.14*angle,wz=ez+.21;
        rod(upper,s*.81,.1,0,ex,ey,ez,.086,ivory);
        part(upper,bubble,gasket,.55,ex,ey,ez,.125,.125,.125);
        rod(upper,ex,ey,ez,wx,wy,wz,.099,ivory);
        const hand=mul(upper,frame(wx,wy,wz,.1*s,-.34-.52*lift,-s*.19+.24*sin(2*p+.1*s)));
        part(hand,disc,brass,.66,0,-.026,0,.16,.068,.16);
        part(hand,bubble,white,.28,0,.163,0,.172,.2,.105);
        for(let k=-1;k<=1;k++){
          part(hand,bubble,white,.28,k*.114,.338-k*k*.028,0,.058,.185,.065,0,.04,-k*.16);
        }
        part(hand,bubble,white,.28,-s*.173,.195,.052,.068,.126,.068,0,-.17,s*.75);
      }
      // Molded housing, side dials, aerial and the optical assembly.
      part(head,soft,gasket,.35,0,0,-.165,.99,.843,.566);
      part(head,soft,plastic,-1,0,0,.07,1.03,.834,.632);
      for(const s of [-1,1]){
        part(head,disc,gasket,.24,s*1.036,.04,0,.321,.045,.321,0,0,pi/2);
        part(head,disc,brass,.56,s*1.109,.04,0,.267,.068,.267,0,0,pi/2);
        part(head,bubble,red,-1,s*1.17,.04,0,.078,.229,.229);
        for(let j=-1;j<=1;j++){
          part(head,button,gasket,.23,s*.795,.15+j*.097,.697,.107,.025,.016);
        }
        part(head,bubble,trim,.52,s*.742,-.443,.699,.105,.062,.025);
      }
      part(head,disc,gasket,.4,0,.841,0,.187,.043,.187);
      part(head,disc,chrome,1.2,0,1.038,0,.043,.163,.043);
      part(head,bubble,brass,.63,0,1.266,0,.155,.155,.155);
      part(head,disc,gasket,.5,0,.081,.694,.677,.047,.677,0,pi/2);
      part(head,disc,brass,.61,0,.081,.742,.627,.035,.627,0,pi/2);
      part(head,disc,black,.4,0,.081,.775,.587,.031,.587,0,pi/2);
      part(head,sphere,white,.53,0,.081,.738,.552,.554,.474);
      const yaw=cfg.angle*pi/180;
      const st=((phase<.21||phase>.76)?1:0);
      const glance=cfg.gaze/100;
      const radius=cfg.lens*.244;
      const aim=[radius*sin(yaw)-head[12],2.14-head[13],radius*cos(yaw)-head[14]];
      const local=[0,4,8].map(i=>dot(aim,head.subarray(i,i+3))/size);
      const px=clamp(Math.atan2(local[0],local[2]),-.68,.68)*glance+(1.-glance)*(.61-1.25*st);
      const py=clamp(-Math.atan2(local[1],Math.hypot(local[0],local[2])),-.54,.54)*glance+(1.-glance)*(.11+.22*sin(p));
      const optic=mul(head,frame(0,.081,.738,px,py));
      part(optic,sphere,0x111d23,.41,0,0,.377,.321,.321,.143);
      part(optic,sphere,0x089799,.71,0,0,.405,.289,.289,.135,0,0,0,5);
      part(optic,sphere,0x0c1012,.64,0,0,.461,.213,.213,.115);
      part(optic,bubble,white,0,-.087,.115,.554,.055,.055,.022,0,0,0,6);
      part(optic,bubble,white,0,.109,-.04,.56,.021,.021,.012,0,0,0,6);
      for(let j=-3;j<=3;j++){
        part(head,button,gasket,.1,.105*j,-.645,.689,.03,.058-.006*Math.abs(j),.028);
      }
    }
    for(const g of batch.list) g.count=0;
    scene();
    usher(0,0,1,0);
    let i=0;
    for(let row=0;row<2;row++)for(let col=0;col<(row?3:2);col++){
      for(const side of [-1,1])usher(side*((row?1.58:2.85)+col*2.57),row?-7.2:-2.92,row?.85:.79,++i);
    }
  }
  // Older devices can use the same poses, optics and meshes without WebGL.
  // This smaller renderer uses a Z-buffer and vertex lighting.
  function makeSoftwareRenderer(canvas) {
    const ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)return null;
    const batch=surfaces(true);
    const atlas=labels().getContext('2d').getImageData(0,0,1024,1024).data;
    let image,zbuf;
    const vtx=new Float32Array(1000*10);
    const fraction=n=>n-Math.floor(n);
    function render(cfg,t) {
      renderScene(batch,cfg,t);
      const w=canvas.width,h=canvas.height;
      if(!image||image.width!==w||image.height!==h){
        image=ctx.createImageData(w,h);
        zbuf=new Float32Array(w*h);
      }
      zbuf.fill(0);
      const rgba=image.data;
      const yaw=cfg.angle*pi/180, sy=sin(yaw), cy=cos(yaw);
      const lens=cfg.lens/18;
      const f=lens*w*.5, radius=Math.max(4.35,2.74*w/h)*lens;
      const ex=radius*sy,ez=radius*cy,ey=2.14;
      const az=cfg.light*pi/180, lx=sin(az)/1.4866, ly=1.1/1.4866, lz=cos(az)/1.4866;
      const high=cfg.rough*.01;
      // Infinite floor and sky avoid clipping at the near plane.
      for(let y=0;y<h;y++){
        const row=(y+.5-h*.5)/f;
        const depth=ey/row;
        const blue=clamp(-row*3);
        for(let x=0;x<w;x++){
          const i=y*w+x,s=i*4;
          rgba[s+3]=255;
          if(row<=0){
            rgba[s]=166-blue*144;rgba[s+1]=226-blue*110;rgba[s+2]=253;
          }else{
            const dx=(x+.5-w*.5)/f;
            const X=ex+depth*(dx*cy-sy),Z=ez-depth*(dx*sy+cy);
            const abs=Math.abs(X);
            const a=depth<44&&(fraction(X/.59+.5)<.026||fraction(Z/.59+.5)<.026);
            const stripe=Math.abs(abs-1.91)<.042||Math.abs(abs-2.08)<.014||Math.abs(X*X+Z*Z-2.789)<.117;
            const d=X*X+Z*Z;
            const sd=-(X*lx+Z*lz)*1.4866,sw=Math.abs((X*lz-Z*lx)*1.4866);
            const shade=sd>-.16&&((sd<1&&sw<.64)||(sd>.65&&sd<2.05&&sw<.79)||(sd>1.55&&sd<3.39&&sw<1))?.66:1;
            const k=(a?.76:1)*shade*(1-.37*Math.max(0,1-d*.46));
            rgba[s]=(stripe?255:115)*k;rgba[s+1]=(stripe?249:226)*k;rgba[s+2]=(stripe?218:220)*k;
            zbuf[i]=1/depth;
          }
        }
      }
      for(const g of batch.list){
        const idx=g.id,D=g.data,M=g.instances;
        for(let o=0;o<g.count*22;o+=22){
          const ox=M[o+12],oy=M[o+13],oz=M[o+14];
          const kind=M[o+20],shine=M[o+21]<0?1-high:M[o+21];
          if(kind===1)continue;
          const cr=M[o+16],cg=M[o+17],cb=M[o+18];
          const sx2=1/(M[o]*M[o]+M[o+1]*M[o+1]+M[o+2]*M[o+2]);
          const sy2=1/(M[o+4]*M[o+4]+M[o+5]*M[o+5]+M[o+6]*M[o+6]);
          const sz2=1/(M[o+8]*M[o+8]+M[o+9]*M[o+9]+M[o+10]*M[o+10]);
          const fog=.70*smooth(7,36,-oz);
          for(let v=0,j=0;v<D.length;v+=6,j+=10){
            const u=D[v],q=D[v+1],s=D[v+2];
            const X=ox+u*M[o]+q*M[o+4]+s*M[o+8];
            const Y=oy+u*M[o+1]+q*M[o+5]+s*M[o+9];
            const Z=oz+u*M[o+2]+q*M[o+6]+s*M[o+10];
            const vx=ex-X,vy=ey-Y,vz=ez-Z;
            const iz=1/(vx*sy+vz*cy);
            vtx[j]=w*.5+(vz*sy-vx*cy)*f*iz;
            vtx[j+1]=h*.5+vy*f*iz;vtx[j+2]=iz;
            const a=D[v+3]*sx2,b=D[v+4]*sy2,c=D[v+5]*sz2;
            let nx=M[o]*a+M[o+4]*b+M[o+8]*c;
            let ny=M[o+1]*a+M[o+5]*b+M[o+9]*c;
            let nz=M[o+2]*a+M[o+6]*b+M[o+10]*c;
            const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz);
            nx*=inv;ny*=inv;nz*=inv;
            const ndl=Math.max(0,nx*lx+ny*ly+nz*lz);
            const invV=1/Math.sqrt(vx*vx+vy*vy+vz*vz);
            const ndv=(nx*vx+ny*vy+nz*vz)*invV;
            const spec=Math.max(0,2*ndl*ndv-(vx*lx+vy*ly+vz*lz)*invV);
            const gleam=shine*(Math.pow(spec,16+shine*23)*.8+.23*Math.pow(1-clamp(ndv),3));
            const light=kind===6?1:.53+.13*ny+.55*ndl;
            vtx[j+3]=((cr*light+gleam)*(1-fog)+fog*.67)*255;
            vtx[j+4]=((cg*light+gleam)*(1-fog)+fog*.81)*255;
            vtx[j+5]=((cb*light+gleam)*(1-fog)+fog*.9)*255;
            vtx[j+6]=kind===2||kind===3?X+Z:u;
            vtx[j+7]=kind===2||kind===3?Y:q;
            vtx[j+8]=ndv;
          }
          for(let n=0;n<idx.length;n+=3){
            const a=idx[n]*10,b=idx[n+1]*10,c=idx[n+2]*10;
            if(vtx[a+8]<0&&vtx[b+8]<0&&vtx[c+8]<0)continue;
            const az=vtx[a+2],bz=vtx[b+2],cz=vtx[c+2];
            if(az<=0||bz<=0||cz<=0)continue;
            const ax=vtx[a],ay=vtx[a+1],bx=vtx[b],by=vtx[b+1],cx=vtx[c],cy=vtx[c+1];
            const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)-.5));
            const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)-.5));
            if(x0>x1||y0>y1)continue;
            const area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
            if(Math.abs(area)<.001)continue;
            const dbx=(cy-ay)/area,dby=(ax-cx)/area,dcx=(ay-by)/area,dcy=(bx-ax)/area;
            for(let y=y0;y<=y1;y++){
              let wb=(x0+.5-ax)*dbx+(y+.5-ay)*dby;
              let wc=(x0+.5-ax)*dcx+(y+.5-ay)*dcy;
              for(let x=x0,i=y*w+x0;x<=x1;x++,i++,wb+=dbx,wc+=dcx){
                const wa=1-wb-wc;
                if(wb<0||wc<0||wa<0)continue;
                const depth=wa*az+wb*bz+wc*cz;
                if(depth<zbuf[i])continue;
                const s=i*4;
                let rr=1,gg=1,bb=1;
                if(kind===2||kind===3||kind===4||kind>=10){
                  const u=(wa*az*vtx[a+6]+wb*bz*vtx[b+6]+wc*cz*vtx[c+6])/depth;
                  const v=(wa*az*vtx[a+7]+wb*bz*vtx[b+7]+wc*cz*vtx[c+7])/depth;
                  if(kind===4){
                    const k=1-.58*Math.max(0,1-u*u-v*v);
                    rgba[s]*=k;rgba[s+1]*=k;rgba[s+2]*=k;
                    continue;
                  }
                  if(kind>=10){
                    const j=(Math.floor(clamp(u*.5+.5,0,.999)*1024)+1024*(Math.floor(clamp(.5-v*.5,0,.999)*256)+(kind-10)*256))*4;
                    rr=atlas[j]/255;gg=atlas[j+1]/255;bb=atlas[j+2]/255;
                  }else if(kind===3 && fraction(u*.9)<.62&&fraction(v*.69)<.62){
                    rr=.56;gg=.68;bb=.74;
                  }else if(kind===2 && (fraction(u/.24)<.045||fraction(v/.24)<.045))rr=gg=bb=.69;
                }
                zbuf[i]=depth;
                rgba[s]=rr*(wa*vtx[a+3]+wb*vtx[b+3]+wc*vtx[c+3]);
                rgba[s+1]=gg*(wa*vtx[a+4]+wb*vtx[b+4]+wc*vtx[c+4]);
                rgba[s+2]=bb*(wa*vtx[a+5]+wb*vtx[b+5]+wc*vtx[c+5]);
              }
            }
          }
        }
      }
      ctx.putImageData(image,0,0);
    }
    return {render,software:true,dispose(){}};
  }

  function makeRenderer(canvas) {
    const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:false});
    if(!gl) return makeSoftwareRenderer(canvas);
    const resources=[];
    function make(type,...args){
      const obj=gl['create'+type](...args);
      resources.push(()=>gl['delete'+type](obj));return obj;
    }
    function program(vs,fs) {
      const id=make('Program');
      for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
        const shader=make('Shader',type);
        gl.shaderSource(shader,src);gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
        gl.attachShader(id,shader);
      }
      gl.linkProgram(id);
      if(!gl.getProgramParameter(id,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(id));
      const uniforms={};
      for(let i=0;i<gl.getProgramParameter(id,gl.ACTIVE_UNIFORMS);i++){
        const name=gl.getActiveUniform(id,i).name;
        uniforms[name]=gl.getUniformLocation(id,name);
      }
      return {id, ...uniforms};
    }
    const opaque=program(vertex,solid);
    const shadows=program(vertex,shadowFrag);
    const sky=program(skyVert,skyFrag);
    const batch=surfaces();
    for(const g of batch.list){
      g.vao=make('VertexArray');gl.bindVertexArray(g.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,make('Buffer'));
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.data),gl.STATIC_DRAW);
      for(let i=0;i<2;i++){
        gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,make('Buffer'));
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(g.id),gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER,g.instanceBuffer=make('Buffer'));
      gl.bufferData(gl.ARRAY_BUFFER,g.instances.byteLength,gl.DYNAMIC_DRAW);
      for(let i=2;i<=7;i++){
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i,i===7?2:4,gl.FLOAT,false,88,(i-2)*16);
        gl.vertexAttribDivisor(i,1);
      }
    }
    gl.bindVertexArray(null);
    const target=make('Framebuffer');
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);
    const depthSize=1536;
    const depth=make('Texture');
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,depth);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,depthSize,depthSize,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
    const param=(key,val)=>gl.texParameteri(gl.TEXTURE_2D,key,val);
    param(gl.TEXTURE_MIN_FILTER,gl.LINEAR);param(gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    param(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);param(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    param(gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);param(gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('Shadow map unavailable');
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,make('Texture'));
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,labels());
    gl.generateMipmap(gl.TEXTURE_2D);
    param(gl.TEXTURE_MAG_FILTER,gl.LINEAR);param(gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    function draw(g){
      gl.bindVertexArray(g.vao);
      gl.drawElementsInstanced(gl.TRIANGLES,g.id.length,gl.UNSIGNED_SHORT,0,g.count);
    }
    function render(cfg,time){
      const aspect=canvas.width/canvas.height;
      const lens=cfg.lens/18;
      const yaw=cfg.angle*pi/180, r=Math.max(4.35,2.74*aspect)*lens;
      const eye=[r*sin(yaw),2.14,r*cos(yaw)];
      const projection=[lens,0,0,0,0,lens*aspect,0,0,0,0,-1.002,-1,0,0,-.2002,0];
      const vp=mul(projection,view(eye,[0,2.14,0]));
      const az=cfg.light*pi/180;
      const key=unit([sin(az),1.1,cos(az)]);
      const shadowVP=mul([.088,0,0,0,0,.088,0,0,0,0,-.0333,0,0,0,-1.,1],view([key[0]*32,2+key[1]*32,key[2]*32-3],[0,2,-3]));
      renderScene(batch,cfg,time);
      for(const g of batch.list){
        if(g.count*22>g.instances.length)throw new Error('Too many shapes');
        gl.bindBuffer(gl.ARRAY_BUFFER,g.instanceBuffer);
        gl.bufferSubData(gl.ARRAY_BUFFER,0,g.instances,0,g.count*22);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,target);
      gl.viewport(0,0,depthSize,depthSize);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(shadows.id);
      gl.uniformMatrix4fv(shadows.VP,false,shadowVP);
      for(const g of batch.list)if(g!==batch.shade)draw(g);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(sky.id);gl.bindVertexArray(null);
      gl.uniform3f(sky.ray,-sin(yaw),0,-cos(yaw));
      gl.uniform3f(sky.right,cos(yaw)/lens,0,-sin(yaw)/lens);
      gl.uniform3f(sky.up,0,1/(lens*aspect),0);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.useProgram(opaque.id);
      gl.uniform3fv(opaque.eye,eye);
      gl.uniform3fv(opaque.key,key);
      gl.uniform1f(opaque.gloss,1-cfg.rough/100);
      gl.uniformMatrix4fv(opaque.lightVP,false,shadowVP);
      gl.uniformMatrix4fv(opaque.VP,false,vp);
      gl.uniform1i(opaque.depths,0);gl.uniform1i(opaque.labels,1);
      for(const g of batch.list)if(g!==batch.shade)draw(g);
      gl.enable(gl.BLEND);gl.depthMask(false);
      draw(batch.shade);gl.depthMask(true);gl.disable(gl.BLEND);
    }
    return { render, dispose(){
      for(const fn of resources.reverse())fn();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    } };
  }
  const presets = [
    ['Broadcast',{lens:28,angle:0,rough:9,light:-49,phase:0,gaze:100}],
    ['Walk past',{lens:21,angle:29,rough:78,light:76,phase:88,gaze:0}],
    ['Inspection',{lens:88,angle:-7,rough:4,light:6,phase:9,gaze:100}]
  ];
  const lessons = {
    lens:['Focal length',18,95,'mm','Wide','Long','Perspective compression',20,85,
      'Watch the two signs. To keep the lead machine framed, a longer lens sends the camera back. The rear row seems to close in. A digital crop would enlarge everything equally.'],
    angle:['Camera orbit',-40,40,'°','Left','Right','Axial symmetry',0,32,
      'At 0°, the signs and rows balance across a central axis. Drag across the scene to see the queue open up behind the leader. A sideways crop changes the margins but leaves these overlaps intact.'],
    light:['Key light',-100,100,'°','Left','Right','Modeling with light',0,96,
      'Follow the shadow of the eye. Frontal light fills the face. Move the key past 90° and a bright edge separates the head from the sky. The camera and exposure stay fixed.'],
    rough:['Roughness',0,100,'%','Glossy','Matte','Specular highlights',2,98,
      'Watch the white streak near the top edge of the red shell. A polished finish gives a sharp reflection. A rough finish spreads that reflection across the curve. The light stays put.'],
    phase:['Phase offset',0,100,'%','In step','Staggered','Choreography',0,85,
      'Every machine has the same four-count greeting. Change when the back rows start and one official salute turns into a crowd of separate gestures. The tempo stays the same.'],
    gaze:['Eye tracking',0,100,'%','Roaming','Locked','Direct address',0,100,
      'Turn the camera, then compare the pupils. Lock their gaze onto the lens and you become the next person in line. The heads still follow their usual choreography.']
  };
  const format=(k,n)=>n+(k==='lens'?' ':'')+lessons[k][3];
  function direction(c) {
    const lens=c.lens<36?'wide-angle':c.lens>60?'telephoto':'normal';
    const angle=c.angle===0?'Center the lens on the aisle with matching rows to left and right.':
      'Orbit '+Math.abs(c.angle)+'° to the '+(c.angle<0?'left':'right')+' of the aisle, aiming at the lead machine.';
    const finish=c.rough<20?'glazed enamel with crisp specular streaks':c.rough>68?'matte plastic with diffuse reflections':'satin plastic with soft highlights';
    const key=c.light===0?'on the centerline':Math.abs(c.light)+'° '+(c.light<0?'left':'right')+' of the aisle';
    const phase=c.phase===0?'Start every figure on the same frame.':'Stagger the rear rows by position with '+c.phase+'% phase spread. Keep the tempo fixed.';
    const gaze=c.gaze===0?'Let each eye glance to either side.':c.gaze===100?'Track the camera with every pupil, even during the bow.':'Blend '+c.gaze+'% camera tracking into the sideways glances.';
    return 'Stage an outdoor public-service announcement in a mint-tiled plaza. Frame a red, one-eyed ticket dispenser against rows of cream attendants, a blue sky and matching signs. '+angle+' Use a '+c.lens+' mm full-frame equivalent '+lens+' lens and dolly until the lead fills about four fifths of the frame height. Place the main light high overhead, '+key+', with cool sky fill. Give the casings '+finish+' (roughness '+(c.rough/100).toFixed(2)+'). Loop a four-count wave and bow at 80 BPM. '+phase+' '+gaze;
  }
  const style=`
    :host{display:block;min-width:0;container-type:inline-size;--f:#f4f3e9;--m:#9daeb3;--line:#354043;--hi:#dcff64;--ink:#101316;--ice:#93eff0;--mono:"SFMono-Regular",Consolas,"Liberation Mono",monospace}
    *{box-sizing:border-box}
    .studio{color:var(--f);background:#151b1d;border:1px solid var(--line);font:15px/1.4 Arial,Helvetica,sans-serif;letter-spacing:normal;text-align:left}
    button,summary,input{font:inherit;color:inherit;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
    button{border:1px solid var(--line);background:none;padding:8px 12px;font-weight:600;min-height:35px;display:inline-flex;gap:7px;align-items:center;justify-content:center;white-space:nowrap;font-size:13px;border-radius:0}
    button:enabled:hover{background:#2d383c;border-color:#687b7c}
    button[aria-pressed=true]{background:var(--ice);border-color:var(--ice);color:var(--ink)}
    button[aria-pressed=true]:hover{background:#a1f8fa!important}
    button:focus-visible,input:focus-visible,summary:focus-visible,textarea:focus-visible{outline:2px solid var(--hi);outline-offset:3px}
    button:disabled{opacity:.5;cursor:default}
    .strip,.tabs,.transport,.top,.foot,.test,.cue,.left,.right,.key,summary{display:flex;align-items:center;gap:8px}
    .top,.foot{padding:12px 16px;justify-content:space-between;flex-wrap:wrap;gap:12px;background:#111618}
    .top{border-bottom:1px solid var(--line)}
    .title{font-size:17px;font-weight:700;letter-spacing:-.035em;gap:10px}
    .title svg{color:#ff583f;width:33px;height:23px}
    .tabs{gap:4px;flex-wrap:wrap}
    .tabs button{color:var(--m);border-color:transparent}
    .tabs button[aria-pressed=true]{color:#111}
    .tabs button:last-child{border-color:var(--line);margin-left:8px;color:var(--f)}
    .body{display:grid;grid-template-columns:minmax(0,1fr) clamp(246px,26%,308px)}
    .rail{display:grid;border-left:1px solid var(--line);grid-template-rows:repeat(6,minmax(77px,1fr))}
    .knob{display:flex;align-items:stretch;justify-content:center;flex-direction:column;padding:12px 19px;position:relative;border-bottom:1px solid var(--line);cursor:pointer;min-width:0}
    .knob:last-child{border:none}
    .knob[data-active=true]{background:#202c2d;box-shadow:inset 3px 0 var(--hi)}
    .knob:hover{background:#1e2729}
    .knob[data-active=true] .key{color:var(--hi)}
    .key,.ends{justify-content:space-between}
    .key{font-size:14px;font-weight:bold}
    .key span:last-child,.counter,.ends,.testhead,.step{font:12px/1.1 var(--mono)}
    .key span:last-child{color:var(--ice);font-size:14px}
    .ends{display:flex;font-size:11px;color:#acbabc}
    input[type=range]{--pos:0%;display:block;width:100%;background:none;margin:0;height:31px;min-width:0;accent-color:var(--hi);appearance:none;-webkit-appearance:none;border:0;padding:0}
    input[type=range]::-webkit-slider-runnable-track{height:3px;background:linear-gradient(90deg,var(--ice) var(--pos),#48565a var(--pos))}
    input[type=range]::-webkit-slider-thumb{appearance:none;width:13px;height:17px;background:var(--f);border-radius:1px;margin-top:-7px;border:1px solid var(--ink)}
    input[type=range]::-moz-range-track{height:3px;background:#48565a}
    input[type=range]::-moz-range-progress{height:3px;background:var(--ice)}
    input[type=range]::-moz-range-thumb{width:12px;height:16px;background:var(--f);border-radius:1px;border:1px solid var(--ink)}
    input[type=range]:focus::-webkit-slider-thumb,.knob[data-active=true] input::-webkit-slider-thumb{background:var(--hi)}
    .view{overflow:hidden;position:relative;aspect-ratio:1.6;background:#8be5f8}
    .view canvas{display:block;width:100%;height:100%;object-fit:contain;touch-action:pan-y;cursor:grab;user-select:none}
    .view canvas:active{cursor:grabbing}
    .orbit{position:absolute;right:10px;bottom:10px;pointer-events:none;display:flex;align-items:center;gap:7px;padding:6px 9px;background:#0c161bdd;color:white;font:11px var(--mono);opacity:.89}
    .orbit svg{width:16px;height:16px}
    .orbit[data-sliding=true]{opacity:1;background:var(--ink);color:var(--hi)}
    .view .message{position:absolute;inset:0;color:var(--f);padding:30px;display:flex;align-items:center;justify-content:center;line-height:1.55;background:var(--ink)}
    .monitor{min-width:0;display:flex;flex-direction:column}
    .transport{padding:9px 15px;border-bottom:1px solid var(--line);gap:13px;background:#0e1214}
    .transport button{border:none;padding:6px}
    .transport button:first-child{min-width:79px;background:var(--hi);color:var(--ink)}
    .transport button:first-child:hover{background:#efffae}
    .transport svg,.tabs svg,.foot svg{width:16px;height:16px;flex:none}
    .counter{color:var(--m);white-space:nowrap}
    .counter b{font:inherit;font-weight:bold;color:var(--f)}
    .test{flex:1;padding:18px 20px;gap:10px;align-items:stretch;flex-direction:column;justify-content:center}
    .testhead{text-transform:uppercase;letter-spacing:.08em;color:var(--hi);font-weight:bold}
    .cue{justify-content:space-between;flex-wrap:wrap}
    .cue button{font:12px var(--mono);padding:7px 10px;min-height:29px;color:var(--ice);border-color:#456467}
    .cue button[aria-pressed=true]{color:var(--ink)}
    .cue button[aria-pressed=false]:hover{color:#fff}
    p{margin:0}
    .reading{color:#d7dcd6;line-height:1.48;max-width:84ch}
    .foot{border-top:1px solid var(--line)}
    .step{color:var(--m);text-transform:uppercase;letter-spacing:.08em;padding-right:5px}
    .left{gap:4px}
    .left button{font-family:var(--mono);min-width:36px}
    .left button:last-child{border-color:transparent;font-family:Arial,sans-serif;color:var(--m)}
    .left button:last-child:hover{color:var(--f)}
    .right button{border:1px solid var(--hi);color:var(--hi)}
    .right button:first-child{color:var(--f);border-color:var(--line)}
    .brief{padding:14px 16px;line-height:1.6;color:#d7e3e0;border-top:1px solid var(--line);background:#111618;user-select:all}
    .feedback{font-size:13px;color:var(--hi);display:none}
    .feedback:not(:empty){display:block}
    [hidden]{display:none!important}
    @container(max-width:890px){
      .body{grid-template-columns:1fr}
      .rail{border-left:0;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:auto}
      .knob,.knob:last-child{border:0;border-right:1px solid var(--line);border-top:1px solid var(--line);padding:11px 15px}
      .knob:nth-child(3n){border-right:0}
      .tabs button{padding:7px}
      .test{padding:15px 17px}
    }
    @container(max-width:660px){
      .top{display:grid;grid-template-columns:1fr;gap:8px;padding:11px 12px}
      .tabs{display:grid;grid-template-columns:repeat(3,auto) 35px;gap:1px}
      .tabs button{font-size:12px;padding:5px}
      .tabs button:last-child{margin:0}
      .tabs button:last-child span{display:none}
      .rail{grid-template-columns:repeat(2,minmax(0,1fr))}
      .knob:nth-child(3n){border-right:1px solid var(--line)}
      .knob:nth-child(even){border-right:0}
      .transport{gap:9px;padding:8px 11px}
      .test{gap:8px;padding:13px}
      .testhead{font-size:11px}
      .reading,.brief{font-size:14px}
      .orbit{right:6px;bottom:6px;padding:4px 6px;font-size:10px;gap:4px}
      .foot{padding:10px 12px;gap:8px}
      .left,.right{width:100%}
      .left button:last-child{margin-left:auto}
      .right button{flex:1}
      .key,.key span:last-child{font-size:13px}
      .knob,.knob:last-child{padding:10px 12px}
      .cue{gap:7px}
      .cue .strip{gap:6px}
    }
    @container(max-width:390px){
      .transport .counter{font-size:10px}
      .transport button:first-child{min-width:38px}
      .transport button:first-child span{display:none}
      .knob,.knob:last-child{padding:10px}
      .key{font-size:12px;gap:4px}
      .key span:last-child{font-size:11px}
      .ends{font-size:10px}
      .right button{font-size:12px;padding:6px}
      .top{padding:9px}
      .tabs button{font-size:11px;padding:4px}
    }
  `;
  const icon = shape => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+shape+'</svg>';
  const playIcon=icon('<path d="M6 4 20 12 6 20Z" fill="currentColor"/>');
  const pauseIcon=icon('<path d="M6 4h4v16H6zm8 0h4v16h-4z" fill="currentColor"/>');
  const copyIcon=icon('<rect x="8" y="8" width="13" height="13" rx="1"/><path d="M15 5V3H3v12h2"/>');
  const resetIcon=icon('<path d="M4 11a8.4 8.4 0 1 1 2 7M4 4v7h7"/>');
  const lensIcon='<svg aria-hidden="true" viewBox="0 0 36 24" fill="currentColor"><path d="M0 12Q18-10 36 12 18 34 0 12Z"/><circle cx="18" cy="12" r="8.5" fill="#121617"/><circle cx="18" cy="12" r="4" fill="currentColor"/><circle cx="15" cy="10" r="1.8" fill="#fff"/></svg>';
  const controls=Object.entries(lessons).map(([k,[label,lo,hi,units,left,right]])=>
    '<label class="knob" data-k="'+k+'"><span class="key"><span>'+label+'</span><span class="val"></span></span><input aria-label="'+label+'" type="range" min="'+lo+'" max="'+hi+'" step="1"><span class="ends"><span>'+left+'</span><span>'+right+'</span></span></label>'
  ).join('');
  const takes=presets.map(([n],i)=>'<button type="button" data-preset="'+i+'">'+n+'</button>').join('');
  const markup=`
    <style>${style}</style>
    <section class="studio" aria-label="The Courtesy Bureau, a 3D art direction lab">
      <div class="top">
        <div class="strip title">${lensIcon}The Courtesy Bureau</div>
        <div class="tabs" role="group" aria-label="Shot presets">${takes}
          <button type="button" class="reset" aria-label="Reset both shots and the playhead" title="Reset both shots and the playhead">${resetIcon}<span>Reset</span></button>
        </div>
      </div>
      <div class="body">
        <div class="monitor">
          <div class="view">
            <canvas aria-label="A red ticket machine and ten ivory attendants wave and bow beneath a string of plaza lights. Change the view with the camera orbit slider."></canvas>
            <div class="orbit" aria-hidden="true">${icon('<path d="M2 12h20M7 7l-5 5 5 5M17 7l5 5-5 5"/>')}<span>Drag to orbit</span></div>
            <div class="message" hidden></div>
          </div>
          <div class="transport">
            <button type="button" class="run"></button>
            <input type="range" class="seek" aria-label="Scrub the four-count greeting" min="0" max="71" step="1">
            <span class="counter"><b>01</b> / 72</span>
          </div>
          <div class="test">
            <div class="cue">
              <span class="testhead"></span>
              <div class="strip" role="group" aria-label="Try two settings">
                <button type="button" class="try"></button>
                <button type="button" class="try"></button>
              </div>
            </div>
            <p class="reading"></p>
          </div>
        </div>
        <div class="rail">${controls}</div>
      </div>
      <div class="foot">
        <div class="left" role="group" aria-label="Two independent shots, same playhead">
          <span class="step">Shot</span>
          <button type="button" class="slot" aria-label="View shot A">A</button>
          <button type="button" class="slot" aria-label="View shot B">B</button>
          <button type="button" class="match"></button>
        </div>
        <span class="feedback" role="status"></span>
        <div class="right">
          <button type="button" class="read" aria-expanded="false" aria-controls="brief">View brief</button>
          <button type="button" class="copy">${copyIcon} Copy brief</button>
        </div>
      </div>
      <p class="brief" id="brief" hidden></p>
    </section>`;
  let recalled=null;
  window.initLab = function initLab(container) {
    const host=document.createElement('div');
    container.replaceChildren(host);
    const root=host.attachShadow({mode:'open'});root.innerHTML=markup;
    const one=sel=>root.querySelector(sel),many=sel=>Array.from(root.querySelectorAll(sel));
    let canvas=one('canvas');
    const readout=one('.counter b'), seek=one('.seek'), run=one('.run'), orbit=one('.orbit');
    const presetButtons=many('[data-preset]'), knobs=many('.knob'), pair=many('.try');
    const feedback=one('.feedback'),copy=one('.copy'),read=one('.read'),brief=one('.brief'),match=one('.match'),slots=many('.slot');
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const names=['A','B'];
    let shot=0,shots=[{...presets[0][1]},{...presets[1][1]}],lesson='lens',t=4;
    let player,loop=0,playing=!reduced.matches,visible=false,ended=false,queued=true,prev,painted=-1,notice;
    if(recalled){
      shot=recalled.shot;shots=recalled.shots.map(x=>({...x}));lesson=recalled.lesson;
      t=recalled.t;playing=recalled.playing&&!reduced.matches;
    }
    const cfg=()=>shots[shot];
    root.addEventListener('keydown',event=>{
      if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','PageUp','PageDown','Home','End',' ','Enter'].includes(event.key))event.stopPropagation();
    });
    const current=()=>Math.floor(t)%72;
    function playback(){
      run.innerHTML=(playing?pauseIcon:playIcon)+'<span>'+(playing?'Freeze':'Play')+'</span>';
      run.setAttribute('aria-label',playing?'Freeze the greeting':'Play the greeting');
    }
    function report(msg){
      clearTimeout(notice);
      feedback.textContent=msg;
      notice=setTimeout(()=>feedback.textContent='',2100);
    }
    function fill(input,n,aria){
      input.value=n;
      input.style.setProperty('--pos',(n-input.min)/(input.max-input.min)*100+'%');
      input.setAttribute('aria-valuetext',aria);
    }
    function plot(){
      const frame=current();
      readout.textContent=String(frame+1).padStart(2,'0');
      fill(seek,frame,'Frame '+(frame+1)+' of 72');
    }
    function invalidate(){
      queued=true;
      if(!loop && !ended && !document.hidden && visible) loop=requestAnimationFrame(pump);
    }
    function pump(now){
      loop=0;
      if(ended || document.hidden || !visible || !player)return;
      if(playing && prev!==undefined)t=(t+Math.min(now-prev,125)*.024)%72;
      prev=now;
      if(canvas.width>1 && (queued||painted!==current())){
        queued=false;
        painted=current();
        plot();player.render(cfg(),painted/72);
      }
      if(playing)loop=requestAnimationFrame(pump);
    }
    function pause(flag){
      playing=!flag;
      prev=undefined;
      playback();
      invalidate();
    }
    function resize(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const d=Math.min(2,window.devicePixelRatio||1,(player?.software?720:1440)/w);
      if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
        canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
      }
      invalidate();
    }
    function lessonFor(k){
      lesson=k;
      const a=lessons[k];
      one('.testhead').textContent=a[6];
      one('.reading').textContent=a[9];
      knobs.forEach(el=>el.dataset.active=String(el.dataset.k===k));
      pair.forEach((b,i)=>{
        b.textContent=format(k,a[i+7]);
        b.setAttribute('aria-label','Set '+a[0].toLowerCase()+' to '+b.textContent);
        b.setAttribute('aria-pressed',cfg()[k]===a[i+7]);
      });
    }
    function update(){
      slots.forEach((b,i)=>b.setAttribute('aria-pressed',i===shot));
      match.textContent='Copy '+names[shot]+' to '+names[1-shot];
      match.title='Match both shots, then change one control to compare';
      knobs.forEach(el=>{
        const k=el.dataset.k,n=cfg()[k];
        const value=format(k,n);
        fill(el.querySelector('input'),n,value);
        el.querySelector('.val').textContent=value;
      });
      presetButtons.forEach((b,i)=>b.setAttribute('aria-pressed',Object.keys(cfg()).every(k=>cfg()[k]===presets[i][1][k])));
      pair.forEach((b,i)=>b.setAttribute('aria-pressed',cfg()[lesson]===lessons[lesson][i+7]));
      brief.textContent=direction(cfg());
      invalidate();
    }
    function reveal(show){
      brief.hidden=!show;
      read.setAttribute('aria-expanded',show);
      read.textContent=show?'Hide brief':'View brief';
    }
    knobs.forEach(el=>{
      const input=el.querySelector('input'),k=el.dataset.k;
      el.addEventListener('pointerdown',()=>lessonFor(k));
      input.addEventListener('focus',()=>lessonFor(k));
      input.addEventListener('input',()=>{
        cfg()[k]=Number(input.value);
        lessonFor(k);update();
      });
    });
    pair.forEach((b,i)=>b.onclick=()=>{cfg()[lesson]=lessons[lesson][7+i];update();});
    slots.forEach((b,i)=>b.onclick=()=>{shot=i;update();});
    match.onclick=()=>{
      shots[1-shot]={...cfg()};
      report('Shots matched');
      update();
    };
    presetButtons.forEach((b,i)=>b.onclick=()=>{shots[shot]={...presets[i][1]};update();});
    one('.reset').onclick=()=>{
      shots=[{...presets[0][1]},{...presets[1][1]}];shot=0;t=4;prev=undefined;
      lessonFor('lens');plot();update();
    };
    run.onclick=()=>pause(playing);
    seek.oninput=()=>{pause(true);t=Number(seek.value);plot();};
    read.onclick=()=>reveal(brief.hidden);
    copy.onclick=async()=>{
      const contents=direction(cfg());
      try { await navigator.clipboard.writeText(contents); if(!ended)report('Brief copied'); }
      catch {
        if(ended)return;
        reveal(true);
        const sel=window.getSelection(),range=document.createRange();
        range.selectNodeContents(brief);sel.removeAllRanges();sel.addRange(range);
        report('Select and copy the brief below');
      }
    };
    const refresh=()=>{prev=undefined;invalidate();};
    const intersection=new IntersectionObserver(entries=>{
      visible=entries[entries.length-1].isIntersecting;
      refresh();
    });
    const viewport=new ResizeObserver(resize);
    function stopMotion(){if(reduced.matches)pause(true);}
    function fail(msg){
      const note=one('.message');note.hidden=false;note.textContent=msg;
      orbit.hidden=true;
      run.disabled=seek.disabled=true;
      player=null;pause(true);
    }
    function boot(){
      try {player=makeRenderer(canvas);} catch(err){
        console.warn('The Courtesy Bureau',err);
        const next=canvas.cloneNode();
        canvas.replaceWith(next);canvas=next;
        player=makeSoftwareRenderer(canvas);
      }
      if(!player){
        fail('This 3D scene needs WebGL 2. You can still explore each control and copy the resulting game brief.');
        return;
      }
      one('.message').hidden=true;
      orbit.hidden=false;
      run.disabled=seek.disabled=false;
      resize();
    }
    playback();plot();lessonFor(lesson);update();boot();
    let drag=null;
    canvas.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||!player)return;
      drag={x:e.clientX,y:e.clientY,angle:cfg().angle};
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove',e=>{
      if(!drag||!e.isPrimary)return;
      const dx=e.clientX-drag.x;
      if(Math.abs(dx)<3&&orbit.dataset.sliding!=='true')return;
      if(lesson!=='angle')lessonFor('angle');
      cfg().angle=clamp(Math.round(drag.angle+dx*104/canvas.clientWidth),-40,40);
      orbit.dataset.sliding='true';
      orbit.querySelector('span').textContent=format('angle',cfg().angle);
      update();
    });
    canvas.addEventListener('lostpointercapture',()=>{
      drag=null;
      orbit.dataset.sliding='false';
      orbit.querySelector('span').textContent='Drag to orbit';
    });
    canvas.addEventListener('webglcontextlost',ev=>{
      if(ended)return;
      ev.preventDefault();fail('The 3D view is reconnecting. Your two shots are saved here.');
    });
    canvas.addEventListener('webglcontextrestored',()=>{if(!ended)boot();});
    intersection.observe(canvas);viewport.observe(canvas);
    document.addEventListener('visibilitychange',refresh);
    reduced.addEventListener('change',stopMotion);
    return function dispose(){
      if(ended)return;
      recalled={shot,shots,lesson,t,playing};
      ended=true;
      document.removeEventListener('visibilitychange',refresh);
      reduced.removeEventListener('change',stopMotion);
      intersection.disconnect();viewport.disconnect();
      cancelAnimationFrame(loop);clearTimeout(notice);player?.dispose();
      host.remove();
    };
  };
})();
