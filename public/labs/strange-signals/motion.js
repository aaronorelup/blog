/* The halftime switch. One rig, two motion treatments. */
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
    uniform float gloss, travel;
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
        vec2 p=pos.xz;
        p.x=mod(p.x+travel+8.,16.)-8.;
        float d=length(p);
        vec3 vermilion=vec3(.96,.33,.18),aqua=vec3(.20,.71,.74),cream=vec3(1.,.96,.8);
        float lanes=mod(p.y+1.125,2.25)-1.125;
        float tick=mod(p.x+1.,2.)-1.;
        albedo=mix(vermilion,aqua,1.-smoothstep(2.17,2.2,d));
        float line=max(strip(d-2.16,.041),max(strip(abs(p.y)-1.125,.031),strip(abs(p.y)-3.375,.045)));
        line=max(line,max(strip(p.x,.031),strip(abs(p.x)-6.,.025)));
        if(abs(lanes)>.92)line=max(line,strip(tick,.024));
        albedo=mix(albedo,cream,line);
        albedo*=.976+.05*hash(floor(pos.xz*65.));
      }else if(kind>3.5 && kind<4.5){
        float d=length(tex-.5)*2.;
        frag=vec4(.01,.08,.09,.62*pow(max(0.,1.-d*d),2.));return;
      }else if(kind>5.5 && kind<6.5){
        frag=vec4(albedo,1.);return;
      }else if(kind>9.5){
        vec2 uv=clamp(tex,.018,.982);
        albedo*=texture(labels,vec2(uv.x,(uv.y+floor(kind+.5)-10.)/4.)).rgb;
        if(kind<10.5){
          vec3 seats=textureLod(labels,vec2(uv.x,uv.y/4.),3.6).rgb;
          albedo=mix(albedo,seats,.47)*vec3(.62,.73,.82)+vec3(.014,.044,.088);
        }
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
      c+=alpha*((.055+fres*.64)*env+vec3(.39,.5,.57)*rim+(.095+.48*fres)*pane*alpha);
      if(sh>1.1)c=mix(c, env*(.56+edge*.62)+spec+pane*.31+fres*.48,.78);
      c=mix(c,vec3(.58,.78,.92),smoothstep(2.,18.,-pos.z)*.63);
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
    function shape(){const g={data:[],id:[],count:0,instances:new Float32Array(22*1400)}; list.push(g); return g;}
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
    return { list,disc,pane,shade,ball:low?orb(24,16):orb(36,26),bubble:low?orb(10,8):orb(18,12),box:block(),button:block(.46),trail:orb(9,7) };
  }

  function labels(){
    const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=1024;
    const g=sheet.getContext('2d');
    const cobalt='#0c2160',ivory='#fff7dc',red='#ef4623',lime='#e0ff4a',navy='#112047';
    function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h);}
    function text(str,x,y,size,ink,width){
      g.font='italic 1000 '+size+'px Arial, sans-serif';g.textAlign='center';g.fillStyle=ink;g.fillText(str,x,y,width);
    }
    rect(0,0,1024,256,navy);
    for(let i=0;i<5;i++){
      rect(0,i*50,1024,48,['#405190','#516699','#425482','#687aae','#7a8ec9'][i]);
      rect(0,i*50+41,1024,6,'#172b57');
      for(let j=0;j<34;j++){
        const v=Math.abs(Math.sin(31.78*i+j*321.78)*45369)%1;
        if((j>=15&&j<=18)||v<.22)continue;
        const x=j*30+13+v*6,y=i*50+14+v*11;
        g.fillStyle=['#acc3d4','#c77765','#264378','#4f6395','#b1c3a3','#8ab3ca'][Math.min(5,Math.floor(v*6))];
        g.beginPath();g.ellipse(x,y+22,12,15,0,0,2*pi);g.fill();
        g.fillStyle=v<.45?'#29203a':'#53414c';
        g.beginPath();g.arc(x,y,8,0,2*pi);g.fill();
        g.fillStyle='#edb383';g.beginPath();g.arc(x,y+2,6,0,2*pi);g.fill();
      }
    }
    rect(0,256,1024,256,cobalt);
    text('R E L A Y',503,459,201,ivory,900);
    rect(0,512,1024,256,'#125278');
    for(let k=0;k<7;k++){
      const x=4+k*140;
      g.fillStyle=k===3?ivory:lime;
      g.beginPath();g.moveTo(x,540);g.lineTo(x+91,638);g.lineTo(x,740);g.lineTo(x+78,740);g.lineTo(x+169,638);g.lineTo(x+78,540);g.fill();
    }
    rect(0,768,1024,256,ivory);
    g.save();g.scale(2.39,1);text('07',205,990,265,navy,380);g.restore();
    return sheet;
  }
  const rad=pi/180;
  const sum=(a,b)=>a.map((v,i)=>v+b[i]);
  const scale=(v,s)=>v.map(x=>x*s);
  const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  const loc=(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]);
  function travel(b){return b<4?(b-4)*2:b>20?(b-20)*2:0;}
  const camY=b=>1.931+.39*(smooth(16.54,17,b)-smooth(17.01,17.82,b));
  function spline(t,keys){
    let i=0;
    while(i<keys.length-1&&t>=keys[i+1][0])i++;
    if(i===keys.length-1||t<=keys[0][0])return keys[i].slice(1);
    const a=keys[i],b=keys[i+1],prev=keys[i-1]||a,next=keys[i+2]||b;
    const duration=b[0]-a[0],u=(t-a[0])/duration,h=u*u*(3-2*u);
    return a.slice(1).map((v,k)=>{
      k++;
      const d=b[k]-a[k];
      const p=(a[k]-prev[k])*d>0?(b[k]-prev[k])*duration/(b[0]-prev[0]):0;
      const q=(next[k]-b[k])*d>0?(next[k]-a[k])*duration/(next[0]-a[0]):0;
      return v+d*h+u*(1-u)*((1-u)*p-u*q);
    });
  }
  // Each point specifies the pelvis, then three independent torso rotations in degrees.
  const bodyKeys=[
    [4,0,1.67,0,64,15,0,-10],
    [4.32,.22,1.28,.14,24,21,8,-13],
    [4.77,.07,1.56,0,-7,-7,-11,8],
    [5,-.17,1.64,0,-10,-6,3,-12],
    [5.5,-.42,1.46,.02,-14,2,9,-15],
    [6,-.48,1.39,.09,-8,10,11,-10],
    [6.5,-.16,1.58,.03,6,-6,4,7],
    [7,.23,1.68,-.05,10,-9,-8,14],
    [7.5,.44,1.46,.08,8,0,-11,13],
    [7.84,.44,1.39,.05,4,7,-9,9],
    [8.16,.06,1.54,0,-5,-7,8,-12],
    [8.56,-.32,1.58,-.03,5,6,10,-7],
    [9,.53,1.37,.10,31,12,-15,-11],
    [9.53,.86,1.74,.04,25,-12,-7,-35],
    [9.89,.80,1.62,0,6,-7,-3,-12],
    [10.33,.68,1.52,-.05,-9,8,-6,-15],
    [11,-.42,1.31,.05,-38,18,18,20],
    [11.48,-.91,1.69,0,-16,-13,9,30],
    [11.92,-.79,1.60,0,4,-1,-9,10],
    [12.28,-.44,1.39,-.12,-23,12,6,-28],
    [12.64,-.39,1.50,-.02,-8,5,8,19],
    [13,-.38,1.74,-.02,15,-5,4,28],
    [13.72,-.40,1.81,0,7,2,-1,1],
    [14.31,-.41,1.61,0,-18,0,-4,-20],
    [14.73,.18,1.38,.05,-3,8,-12,9],
    [15,.47,1.46,.04,18,-3,-16,18],
    [15.61,.37,1.58,.02,9,-7,-9,10],
    [16,.05,1.47,0,0,4,0,0],
    [16.30,0,1.20,.09,-12,27,2,-14],
    [16.58,0,1.72,.03,1,-6,0,5],
    [17.08,0,1.76,-.03,9,-12,-7,9],
    [17.58,0,1.777,0,0,1,1,0],
    [17.88,.06,1.19,.12,-11,27,7,-10],
    [18.19,.19,1.41,.08,0,7,-1,0],
    [18.5,.36,1.54,.06,18,-6,-12,20],
    [19.38,.36,1.54,.06,18,-6,-12,20],
    [19.64,.18,1.40,.14,34,14,4,7],
    [20,0,1.69,0,75,18,0,-8]
  ];
  // Intervals with identical ankle positions are actual planted holds.
  const leftSteps=[
    [4,-.44,.2,.16,43,4],[4.4,-.66,.17,.04,-17,0],
    [9,-.66,.17,.04,-17,0],[9.25,-.02,.37,.17,-11,29],
    [9.56,.46,.24,.38,12,14],[9.82,.47,.17,.38,10,0],
    [10.14,.47,.17,.38,10,0],[10.52,-.33,.46,.27,-15,13],
    [10.89,-1.05,.17,.03,-35,0],[11.63,-1.05,.17,.03,-35,0],
    [11.91,-.64,.29,.11,0,24],[12.24,-.39,.17,0,12,0],
    [12.65,-.39,.17,0,12,0],[13.12,-.39,.17,0,14,0],
    [13.95,-.39,.17,0,14,0],[14.41,-.39,.17,0,-12,0],
    [15.46,-.39,.17,0,-12,0],[15.74,-.56,.23,.09,-16,9],
    [16,-.58,.17,0,-18,0],[16.58,-.58,.17,0,-18,0],
    [17.08,-.84,.54,-.29,-25,36],[17.58,-.64,.17,0,-22,0],
    [19.48,-.64,.17,0,-22,0],[19.76,-.53,.51,-.10,32,28],[20,-.37,.36,.21,77,24]
  ];
  const rightSteps=[
    [4,.37,.17,-.14,67,0],[4.38,.63,.17,-.05,16,0],
    [8.28,.63,.17,-.05,16,0],[8.58,.91,.37,.17,31,10],[8.87,1.09,.17,-.05,20,0],
    [10.87,1.09,.17,-.05,20,0],[11.27,.32,.52,.24,11,31],
    [11.54,-.41,.28,.41,-28,18],[11.86,-.36,.17,.26,-12,0],
    [12.2,.29,.17,.03,12,0],[12.55,.29,.17,.03,12,0],
    [12.94,.28,.92,.19,4,42],[13.51,-.05,.98,.18,18,58],
    [14.06,.13,.82,.27,22,31],[14.57,.81,.17,.1,21,0],
    [16.58,.81,.17,.1,21,0],[17.08,.76,.57,-.24,27,36],
    [17.58,.64,.17,.06,19,0],[19.59,.64,.17,.06,19,0],[20,.49,.17,-.18,78,0]
  ];
  // Arm arcs. Each row gives upper-arm elevation, forearm elevation, then depth on each segment.
  const leftArm=[
    [4,-64,8,27,82],[4.32,-95,-38,-50,-16],[4.84,-15,51,0,4],
    [5,3,4,1,0],[5.34,-5,36,4,3],[5.68,30,-28,4,7],[6.04,-22,-9,8,4],
    [6.43,-12,4,0,1],[7,2,0,2,0],[7.7,-4,2,-4,2],
    [8.06,-42,-145,-15,62],[8.54,-72,-173,4,55],[9,7,-24,0,0],
    [9.49,28,88,-14,18],[9.91,32,80,-11,21],[10.36,-34,-137,6,69],
    [11,-51,27,47,83],[11.53,16,-30,0,-6],[11.95,44,104,4,22],
    [12.3,-20,-36,-4,18],[12.78,0,5,0,13],[13.18,19,121,15,33],
    [13.68,20,124,19,35],[14.32,58,83,7,-8],[14.72,-3,-8,1,2],
    [15,-24,-24,-11,3],[15.65,-26,-31,-4,7],[16,-67,-136,34,44],
    [16.3,-69,-78,-43,-51],[16.65,14,4,11,26],[17,66,68,7,0],
    [17.25,68,67,4,-4],[17.65,2,19,-5,10],[17.9,-66,-43,21,46],
    [18.27,-45,-153,2,62],[18.5,-28,-33,-22,-9],[19.38,-28,-33,-22,-9],
    [19.68,-72,-28,16,45],[20,-70,4,29,75]
  ];
  const rightArm=[
    [4,-61,-35,-61,22],[4.32,-35,-93,-23,34],[4.84,-16,-46,6,3],
    [5.1,-7,-2,0,0],[6.1,-1,2,-2,2],[6.5,31,-25,4,11],[6.86,-6,46,6,3],
    [7.23,4,-26,0,0],[7.55,5,6,0,0],[7.81,15,12,-10,8],
    [8.18,42,115,16,24],[8.56,8,111,27,22],[9,-42,-159,10,48],
    [9.53,-17,-26,-16,0],[9.98,-22,-29,-4,6],[10.4,-74,-152,6,47],
    [11,9,-15,0,0],[11.48,29,77,0,21],[11.95,14,25,8,41],
    [12.32,4,8,0,10],[12.75,22,119,3,23],[13.16,13,135,13,34],
    [13.64,14,138,11,33],[14.17,14,55,-3,6],[14.65,27,31,4,-8],
    [15,40,43,3,0],[15.63,49,46,7,0],[16,-69,-131,30,44],
    [16.3,-66,-79,-46,-52],[16.72,6,-5,13,15],[17,50,55,14,7],
    [17.24,57,59,11,3],[17.64,-1,11,3,12],[17.9,-57,-61,20,37],
    [18.17,-23,90,18,26],[18.5,48,50,2,-2],[19.38,48,50,2,-2],
    [19.64,-49,2,-44,23],[20,-62,-51,-42,33]
  ];
  function dancePose(t,fine) {
    const b=fine?t:Math.min(19.5,Math.round(t*2)/2);
    let [x,y,z,angle,bend,side,twist]=spline(b,bodyKeys);
    const turn=2*pi*smooth(12.62,14.47,b);
    const jump=clamp(b-16.58);
    const height=1.95*jump*(1-jump);
    const pulse=(a,w)=>Math.exp(-Math.pow((b-a)/w,2));
    const yaw=angle*rad+turn;
    if(!fine){x*=.34;y=1.59;z=0;side=0;twist=0;bend=0;}
    y+=height;
    const pelvis=frame(x,y,z,yaw);
    const chest=frame(x,y,z,yaw+twist*rad,bend*rad,side*rad);
    const arms=[],legs=[];
    for(const s of [-1,1]){
      let [fx,fy,fz,fa,pitch]=spline(b,s<0?leftSteps:rightSteps);
      if(s===1&&turn!==0&&b<14.47){
        const tx=fx+.39;
        fx=-.39+cos(turn)*tx+sin(turn)*fz;
        fz=-sin(turn)*tx+cos(turn)*fz;
      }
      if(!fine){fx=x+(fx-x)*.71;fy=.17;fz=0;pitch=0;}
      const hip=loc(pelvis,[s*.174,0,0]);
      const ankle=[fx,Math.max(fy,.164*cos(pitch*rad)+.396*sin(pitch*rad))+height,fz];
      const bendDir=loc(frame(0,0,0,yaw),[s*.42,0,1]);
      const knee=elbowPoint(hip,ankle,bendDir,.854,.846);
      legs.push({hip,knee,ankle,foot:frame(...ankle,fa*rad+turn,pitch*rad)});
      const delay=fine?.10:0;
      const track=s<0?leftArm:rightArm;
      let [a,h,c,d]=spline(b,track);
      let w=spline(b-delay,track)[1];
      if(fine){
        const kink=s<0?pulse(5.13,.14)-pulse(5.53,.17):pulse(7.4,.13)-pulse(7.13,.14);
        w+=kink*37;
      }else{
        a=Math.round(a/30)*30;h=a;w=a;c=0;d=0;
      }
      const lift=fine?.125*(s<0?pulse(5.92,.27):pulse(6.31,.27)):0;
      const reach=(a,d,l)=>loc(frame(0,0,0,yaw+twist*rad,bend*rad,side*rad),[s*l*cos(a*rad)*cos(d*rad),l*sin(a*rad)*cos(d*rad),l*sin(d*rad)]);
      const shoulder=loc(chest,[s*.356,.782+lift,0]);
      const elbow=sum(shoulder,reach(a,c,.527));
      const wrist=sum(elbow,reach(h,d,.492));
      const end=sum(wrist,reach(w,d,.226));
      arms.push({shoulder,elbow,wrist,end});
    }
    const spot=fine?2*pi*smooth(13.22,13.84,b)-turn:0;
    const head=mul(chest,frame(0,1.212,0,spot-(angle+twist)*rad*.68,-bend*rad*.42,side*rad*-.44));
    return {pelvis,chest,legs,arms,head,fine,b};
  }
  function elbowPoint(hip,ankle,pole,a,b){
    const diff=vecSub(ankle,hip);
    const axis=unit(diff),span=Math.max(.05,Math.hypot(...diff));
    const along=clamp((a*a-b*b+span*span)/(2*span),.01,span);
    const height=Math.sqrt(Math.max(.0001,a*a-along*along));
    const forward=unit(vecSub(pole,scale(axis,dot(axis,pole))));
    return sum(hip,sum(scale(axis,along),scale(forward,height)));
  }
  function runPose(t,fine){
    const b=fine?t:Math.floor(t*4)/4;
    const cycle=2*pi*b;
    const y=fine?1.704-.109*cos(2*cycle-.75*pi):1.758;
    const yaw=fine?pi/2:1.22;
    const pelvis=frame(0,y,0,yaw);
    const chest=frame(0,y,0,yaw+(fine?.22*sin(cycle+.4):0),fine?.25+.043*sin(cycle*2):.04,fine?.045*sin(cycle):0);
    const legs=[],arms=[];
    for(const s of [-1,1]){
      const q=(b+(s<0?.5:0))%1;
      const hip=loc(pelvis,[s*.167,0,0]);
      let ankle,knee,angle=0;
      if(fine){
        let X=.465-2*q,Y=.17;
        if(q>.39){
          [X,Y,angle]=spline(q,[[.39,-.315,.17,0],[.51,-.77,.49,48],[.64,-.65,.94,66],[.79,.09,.65,28],[.92,.535,.31,-6],[1,.465,.17,0]]);
        }
        ankle=[X,Math.max(Y,.164*cos(angle*rad)+.397*sin(angle*rad)),hip[2]];
        knee=elbowPoint(hip,ankle,[1,0,0],.854,.846);
      }else{
        const kick=.845*cos(2*pi*q);
        knee=loc(pelvis,[s*.167,-.807*cos(kick),.807*sin(kick)]);
        ankle=loc(pelvis,[s*.167,-1.59*cos(kick),1.59*sin(kick)]);
      }
      legs.push({hip,knee,ankle,foot:frame(...ankle,yaw,angle*rad)});
      const shoulder=loc(chest,[s*.36,.78,0]);
      const p=cos(2*pi*q+.16);
      const arm=fine?-.96*p-.32:-.88*p;
      const fore=fine?arm+1.62+.18*sin(cycle):arm;
      const dir=(a,l)=>[l*sin(a),-l*cos(a),-.08*s];
      const elbow=sum(shoulder,dir(arm,.521)),wrist=sum(elbow,dir(fore,.484));
      const end=sum(wrist,dir(fore,.184));
      arms.push({shoulder,elbow,wrist,end});
    }
    const head=mul(chest,frame(0,1.212,0,-.13,fine?-.3:0));
    return {pelvis,chest,legs,arms,head,fine,b};
  }
  // Match the entrance and exit strides in the fully animated treatment.
  // The selective treatment keeps its abrupt cut as part of the joke.
  function bridge(from,to,k){
    function basis(a,b){
      const m=mix(Array.from(a),b,k);
      const x=unit(m.slice(0,3)),z=unit(cross(x,m.slice(4,7))),y=cross(z,x);
      return [...x,0,...y,0,...z,0,...m.slice(12,15),1];
    }
    function reach(o,a,b,d){
      return sum(o,scale(unit(mix(a,b,k)),d));
    }
    const arms=from.arms.map((a,i)=>{
      const b=to.arms[i];
      const shoulder=mix(a.shoulder,b.shoulder,k);
      const elbow=reach(shoulder,vecSub(a.elbow,a.shoulder),vecSub(b.elbow,b.shoulder),.527);
      const wrist=reach(elbow,vecSub(a.wrist,a.elbow),vecSub(b.wrist,b.elbow),.491);
      const end=reach(wrist,vecSub(a.end,a.wrist),vecSub(b.end,b.wrist),.209);
      return {shoulder,elbow,wrist,end};
    });
    const legs=from.legs.map((a,i)=>{
      const b=to.legs[i],foot=basis(a.foot,b.foot);
      const hip=mix(a.hip,b.hip,k),ankle=mix(a.ankle,b.ankle,k);
      const pole=vecSub(mix(a.knee,b.knee,k),hip);
      const knee=elbowPoint(hip,ankle,pole,.854,.846);
      return {hip,knee,ankle,foot};
    });
    return {...to,arms,legs,pelvis:basis(from.pelvis,to.pelvis),chest:basis(from.chest,to.chest),head:basis(from.head,to.head)};
  }
  function sample(t,mode){
    const run=t<4||t>=20;
    const fine=mode===2||(mode===1&&!run);
    if(mode===2&&!run&&(t<4.33||t>19.65)){
      return bridge(runPose(t<5?4:20,true),dancePose(t,true),smooth(4,4.33,t)*(1-smooth(19.65,20,t)));
    }
    return run?runPose(t,fine):dancePose(t,fine);
  }
  function renderScene(batch, cfg, time) {
    const {ball,bubble,box,button,disc,pane,shade} = batch;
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
    const navy=0x111d39,blue=0x103be7,orange=0xff4d19,hot=0xff2546,yellow=0xedff48;
    for(const g of batch.list)g.count=0;
    const stride=travel(time);
    part(I,box,0xf57444,.12,0,-.11,-2,45,.11,44,0,0,0,1);
    // Curved race graphics pass beneath the tracked athlete. Each bay repeats every 16 units.
    for(let i=-5;i<=5;i++){
      const stand=frame(4*i+2-stride,0,-5.73);
      part(stand,box,navy,.1,0,.35,0,2,.36,.23);
      part(stand,box,white,.1,0,.718,0,2,.039,.24);
      part(stand,pane,white,.07,0,.355,.233,1.97,.32,1,0,0,0,i%2===0?11:12);
      part(stand,pane,white,.02,0,1.435,-.189,2,.902,1,0,-.406,0,10);
      part(stand,pane,white,.02,0,2.815,-.789,2,.83,1,0,-.406,0,10);
      part(stand,box,navy,.11,0,2.145,-.346,2,.065,.16);
      part(stand,box,white,.17,0,2.198,-.33,2,.024,.19);
      part(stand,box,navy,.16,0,3.607,-1.15,2,.085,.2);
      part(stand,box,ivory,.06,0,3.731,-1.12,2,.049,.26);
      part(stand,disc,navy,.36,-1.5,4.7,-1.2,.035,1.18,.035);
      const flag=mul(stand,frame(-1.5,5.62,-1.2));
      for(let k=0;k<6;k++){
        part(flag,box,i%2===0?orange:blue,.21,.12+.217*k,.04*sin(k*1.03-time*pi)-.38,.098*cos(k*.87-time*pi),.117,.372,.016,.25*sin(k*.87-time*pi));
      }
      if(i%2===0){
        part(stand,disc,0x667087,.2,0,3.91,-1.44,.09,1.15,.09);
        part(stand,box,navy,.1,0,5.12,-1.44,.675,.39,.09);
        for(let a=0;a<5;a++)for(let j=0;j<3;j++){
          part(stand,box,0xfff6e2,.4,a*.245-.49,j*.219-.219+5.12,-1.335,.096,.088,.019,0,0,0,6);
        }
      }
    }
    for(const z of [3.55,-3.53]){
      for(let i=-8;i<=8;i++){
        const X=2*i-stride;
        part(I,box,ivory,.17,X,.021,z,.953,.022,.07);
        part(I,box,navy,.15,X+.86,.038,z,.084,.025,.067);
      }
    }
    const pose=sample(time,cfg.mode);
    const {pelvis,chest,legs,arms,head,fine,b}=pose;
    function span(a,b,r,paint,shine=.38,bulge=1.03){
      const v=vecSub(b,a);
      const y=unit(v),x=unit(cross(y,Math.abs(y[2])>.97?[1,0,0]:[0,0,1])),z=cross(x,y);
      const m=mix(a,b,.5);
      const len=Math.hypot(...v)*.5;
      if(bulge!==0)obj(I,ball,paint,shine,[...scale(x,r*bulge),0,...scale(y,len+Math.min(r*.38,len*.4)),0,...scale(z,r*bulge),0,...m,1]);
      rod(I,...a,...b,r*.89,paint,shine);
    }
    function sphere(a,r,paint,gloss=.5){part(I,bubble,paint,gloss,...a,r,r,r);}
    const sock=0xf7ede0,grey=0x334367;
    for(const [i,{hip,knee,ankle,foot}] of legs.entries()){
      const s=i*2-1;
      part(I,shade,black,0,ankle[0],.013,ankle[2],.48,.44,1,0,-pi/2);
      sphere(hip,.166,navy);
      span(hip,knee,.144,navy);
      const hem=mix(hip,knee,.52);
      span(hip,hem,.189,blue);
      span(mix(hip,knee,.42),mix(hip,knee,.49),.195,ivory,.3,0);
      sphere(knee,.141,grey);
      span(knee,ankle,.119,navy);
      const shin=mix(knee,ankle,.38);
      span(shin,ankle,.127,sock);
      span(shin,mix(knee,ankle,.45),.139,orange,.2,0);
      span(mix(knee,ankle,.49),mix(knee,ankle,.515),.137,blue,.21,0);
      part(foot,button,navy,.27,0,-.108,.095,.158,.059,.312);
      part(foot,button,white,.47,0,-.056,.095,.162,.045,.305);
      part(foot,button,orange,.6,0,.011,.085,.149,.081,.291);
      part(foot,bubble,orange,.4,0,.05,-.015,.154,.148,.18);
      part(foot,bubble,yellow,.45,0,.004,.301,.128,.074,.082);
      part(foot,button,white,.3,0,.105,.084,.098,.029,.112,0,.25);
      for(let k=0;k<3;k++) part(foot,box,navy,.32,0,.146-.017*k,.057+k*.064,.096,.011,.011);
    }
    part(I,shade,navy,0,pelvis[12],.009,pelvis[14],1.17,.73,1,0,-pi/2);
    part(pelvis,button,blue,.43,0,.025,0,.346,.177,.251);
    part(chest,disc,navy,.4,0,.144,0,.336,.089,.248);
    part(chest,disc,white,.26,0,.173,0,.342,.029,.251);
    part(chest,button,blue,.43,0,.443,0,.323,.313,.225);
    part(chest,button,blue,.39,0,.697,0,.383,.251,.233);
    part(chest,box,white,.2,0,.606,.237,.207,.207,.012);
    part(chest,pane,white,.16,0,.612,.252,.181,.139,1,0,0,0,13);
    part(chest,box,ivory,.2,0,.609,-.238,.21,.2,.012);
    part(chest,pane,white,.15,0,.616,-.253,.18,.138,1,pi,0,0,13);
    for(const [i,{shoulder,elbow,wrist,end}] of arms.entries()){
      const s=i*2-1;
      span(loc(chest,[s*.188,.77,0]),shoulder,.154,blue);
      sphere(shoulder,.181,blue);
      span(shoulder,elbow,.118,navy);
      span(shoulder,mix(shoulder,elbow,.49),.158,blue);
      span(mix(shoulder,elbow,.39),mix(shoulder,elbow,.44),.164,yellow,.21,0);
      sphere(elbow,.119,grey);
      span(elbow,wrist,.114,navy);
      span(mix(elbow,wrist,.62),mix(elbow,wrist,.9),.131,orange);
      span(mix(elbow,wrist,.76),mix(elbow,wrist,.86),.136,ivory,.31,0);
      sphere(wrist,.095,black);
      const palm=mix(wrist,end,.56);
      span(wrist,palm,.112,sock);
      sphere(palm,.116,sock);
      const Y=unit(vecSub(end,wrist)),X=unit(cross(Y,Math.abs(Y[2])>.98?[1,0,0]:[0,0,1]));
      const full=(b>=4&&b<20);
      const locked=full&&i===1&&b>=18.4&&b<19.56;
      for(let k=0;k<4;k++){
        const open=full&&(!locked||k===0);
        const base=sum(palm,scale(X,(k-1.5)*.047));
        const tip=sum(sum(base,scale(Y,open?.178-.023*Math.abs(k-1):.083)),scale(X,(k-1.5)*(open?.019:.002)));
        span(base,tip,.035,sock,.31,0);
        sphere(tip,.032,sock);
      }
      span(sum(palm,scale(X,.075)),sum(sum(palm,scale(X,.141)),scale(Y,.075)),.05,sock);
    }
    // A scarf trails the helmet. Sample earlier key poses to retain the delayed arc while scrubbing.
    part(chest,disc,navy,.41,0,.994,0,.145,.165,.142);
    part(chest,disc,hot,.48,0,.971,0,.249,.071,.233);
    part(chest,disc,orange,.45,0,1.029,0,.231,.024,.235);
    for(const k of [-1,1]){
      let last=loc(chest,[k*.07,.99,-.195]);
      for(let j=1;j<=9;j++){
        const age=.041*j, rewind=(b-age+24)%24;
        const earlier=fine?sample(Math.max(b<4?0:b<20?4:20,b-age),cfg.mode).chest:chest;
        const tail=loc(earlier,[k*(.07+j*.034),.99,-.195-j*(b<4||b>=20?.084:.063)]);
        tail[1]+=(fine?.044*sin(5.52*rewind+k+(b<4?2:0)):0)-Math.pow(j/9,1.74)*(b<4||b>=20?.241:.63);
        const axis=unit(vecSub(tail,last)),side=unit(cross(axis,Math.abs(axis[1])>.97?[0,0,1]:[0,1,0])),front=cross(side,axis);
        obj(I,box,j===8?yellow:hot,.24,[...scale(side,.07),0,...scale(axis,Math.hypot(...vecSub(tail,last))*.58),0,...scale(front,.018),0,...mix(tail,last,.5),1]);
        last=tail;
      }
    }
    part(head,ball,white,.69,0,.10,0,.363,.361,.36);
    part(head,ball,orange,.68,0,.142,-.054,.332,.34,.338);
    part(head,ball,navy,.49,0,.095,.068,.36,.261,.364);
    part(head,button,0x131a37,.89,0,.129,.286,.304,.176,.16);
    part(head,button,0x114c66,.48,0,.194,.445,.215,.014,.006);
    for(const s of [-1,1]){
      part(head,button,yellow,.23,s*.102,.101,.455,.024,.061,.014,0,0,0,6);
      part(head,disc,navy,.41,.351*s,.084,.014,.147,.032,.147,0,0,pi/2);
      part(head,disc,orange,.61,.387*s,.084,.014,.111,.028,.111,0,0,pi/2);
      part(head,disc,ivory,.47,.42*s,.084,.014,.066,.011,.066,0,0,pi/2);
    }
    part(head,button,yellow,.54,0,.44,-.016,.051,.055,.202);
    if(cfg.trace){
      // Trail coordinates are projected onto a plane in front of the
      // athlete to keep individual wrist paths legible through the turn.
      const camera=camY(time),radius=cfg.radius;
      const phaseStart=time<4?0:time<20?4:20;
      for(let j=13;j>=0;j--){
        const past=time-j*.049;
        if(past<phaseStart)continue;
        const point=sample(past,cfg.mode);
        for(let i=0;i<2;i++){
          const [x,y,z]=point.arms[i].wrist,ratio=(radius-2.24)/(radius-z);
          const r=(.044-j*.0023)*ratio;
          part(I,batch.trail,0x162336,.04,x*ratio,camera+(y-camera)*ratio,2.21,r+.011,r+.011,r+.011,0,0,0,6);
          part(I,batch.trail,i?0x93eff0:0xfff4cf,.04,x*ratio,camera+(y-camera)*ratio,2.24,r,r,r,0,0,0,6);
        }
      }
      const prev=sample(Math.max(phaseStart,time-.04),cfg.mode);
      for(let i=0;i<2;i++){
        const foot=legs[i].ankle,prior=prev.legs[i].ankle;
        if(foot[1]>.18)continue;
        const error=Math.hypot(foot[0]-prior[0]+travel(time)-travel(Math.max(phaseStart,time-.04)),foot[2]-prior[2]);
        const color=error<.009?0xe1ff4a:0xff1642;
        const p=frame(foot[0],.022,foot[2]);
        part(p,disc,navy,.05,0,0,.064,.465,.008,.465);
        part(p,disc,color,.08,0,.012,.064,.421,.008,.421,0,0,0,6);
      }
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
      cfg.radius=Math.max(3.15,2.3*canvas.width/canvas.height)*cfg.lens/18;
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
      const f=lens*w*.5, radius=Math.max(3.15,2.30*w/h)*lens;
      const ex=radius*sy,ez=radius*cy,ey=camY(t);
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
            const runX=X+travel(t),u=((runX+24)%16)-8;
            const d=u*u+Z*Z;
            const stripe=Math.abs(d-4.67)<.174||Math.abs(Math.abs(Z)-1.125)<.031||Math.abs(Math.abs(Z)-3.375)<.04||Math.abs(u)<.031||Math.abs(Math.abs(u)-6)<.025;
            const a=d<4.67;
            const sd=-(X*lx+Z*lz)*1.4866,sw=Math.abs((X*lz-Z*lx)*1.4866);
            const shade=sd>-.16&&((sd<1&&sw<.64)||(sd>.65&&sd<2.05&&sw<.79)||(sd>1.55&&sd<3.39&&sw<1))?.66:1;
            const k=shade*(1-.19*Math.max(0,1-(X*X+Z*Z)*.46));
            rgba[s]=(stripe?255:a?54:245)*k;rgba[s+1]=(stripe?249:a?184:88)*k;rgba[s+2]=(stripe?218:a?185:49)*k;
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
      const yaw=cfg.angle*pi/180, r=Math.max(3.15,2.30*aspect)*lens;
      const eye=[r*sin(yaw),camY(time),r*cos(yaw)];
      const projection=[lens,0,0,0,0,lens*aspect,0,0,0,0,-1.002,-1,0,0,-.2002,0];
      const vp=mul(projection,view(eye,[0,camY(time),0]));
      const az=cfg.light*pi/180;
      const key=unit([sin(az),1.1,cos(az)]);
      const shadowVP=mul([.088,0,0,0,0,.088,0,0,0,0,-.0333,0,0,0,-1.,1],view([key[0]*32,2+key[1]*32,key[2]*32-3],[0,2,-3]));
      cfg.radius=r;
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
      for(const g of batch.list)if(g!==batch.shade&&g!==batch.trail)draw(g);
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
      gl.uniform1f(opaque.gloss,.7);gl.uniform1f(opaque.travel,travel(time));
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
  // UI
  const modes=['All crude','Dance only','All polished'];
  const movements=[
    ['Run in','The entrance','Glide','Four poses repeat. Elbows and knees stay locked. Watch the white lines pass underneath the feet.','Push off','Each foot stays put on the track during contact. The knee bends, the pelvis drops and the heel kicks up behind.'],
    ['Wave','Arm wave','Block it in','The arms jump between directions on every half beat. Follow the wrist. Its angle stays locked to the elbow.','Pass the pulse','A wrist lifts, an elbow answers and the shoulders carry the wave to the other hand. Slow it down and follow the delayed joints.'],
    ['Step','Side step','Slide across','The shoes slide sideways together. The performer hits the marks without first shifting weight onto a supporting foot.','Shift the weight','The hips travel over the outside shoe. The free foot pulls in for a tap, then opens out to catch the next step.'],
    ['Turn','Full turn','Snap around','The whole rig turns in chunks. Both feet travel with the pelvis, so the eye has no fixed point to follow.','Find the pivot','One foot anchors the turn. The other knee folds in. The helmet waits, then whips around to face us while the scarf catches up.'],
    ['Jump','Jump and hold','Skip the landing','The torso stays upright. Arms and legs move as blocks and the landing barely registers.','Load, lift, land','A deep bend launches the jump. The legs absorb the landing, then the body snaps into a diagonal and holds while the scarf settles.'],
    ['Run out','The exit','Break the spell','The elbows lock again. The track rolls on. After that precise landing, the same clumsy glide lands like a punchline.','Keep the detail','Even the exit gets a foot plant and a counter-swing. Switch to Dance only during the landing and watch how the joke changes.']
  ];
  const icons={
    play:'<path d="M7 4 20 12 7 20Z" fill="currentColor"/>',
    pause:'<path d="M6 4h4v16H6zm8 0h4v16h-4z" fill="currentColor"/>',
    left:'<path d="M5 4v16M19 4 8 12 19 20Z"/>',
    right:'<path d="M19 4v16M5 4l11 8L5 20Z"/>',
    loop:'<path d="M19 8l3-3-3-3M3 12V9q0-4 4-4h15M5 16l-3 3 3 3M21 12v3q0 4-4 4H2"/>',
    trace:'<path d="M3 16Q6 2 12 12T21 8"/><circle cx="3" cy="16" r="2"/><circle cx="21" cy="8" r="2"/>',
    lane:'<path d="m5 5 7 7-7 7M13 5l7 7-7 7" stroke-width="4"/>'
  };
  const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>';
  const style=`
    :host{display:block;container-type:inline-size;min-width:0;--fg:#f4f1e7;--bg:#101316;--light:#dcff64;--cool:#93eff0;--hot:#ff583f;--muted:#b8bfbd;--rule:#3a4245;--mono:Consolas,"SFMono-Regular","Liberation Mono",monospace}
    *{box-sizing:border-box}
    .desk{font:15px/1.48 "Helvetica Neue",Arial,sans-serif;letter-spacing:normal;color:var(--fg);background:#171c1f;border:1px solid var(--rule);text-align:left}
    .row,.bar,.badges,.modes,.rail,.title,.transport,.transport div,.caption,.speed,.time,.cue,.tag,.action{display:flex;align-items:center}
    .bar,.badges,.transport,.caption{justify-content:space-between}
    button{color:inherit;border:1px solid transparent;border-radius:0;background:none;font:600 13px/1.2 Arial,sans-serif;display:inline-flex;justify-content:center;align-items:center;gap:7px;padding:8px 13px;min-height:37px;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent}
    button:hover{background:#323e41}
    button:focus-visible,input:focus-visible{outline:2px solid var(--light);outline-offset:2px;z-index:2}
    svg{width:17px;height:17px;flex:none}
    .bar,.transport{gap:10px;padding:11px 16px;background:#101517}
    .title{gap:8px;font-size:18px;font-weight:750;letter-spacing:-.04em}
    .title svg{color:var(--hot);width:25px;height:25px}
    .modes{gap:3px}
    .modes button{color:var(--muted)}
    .modes button[aria-pressed=true]{background:var(--light);color:var(--bg)}
    .eyebrow,.tag,.time,.status,.legends{font:12px/1.25 var(--mono);letter-spacing:.065em;text-transform:uppercase}
    .eyebrow{color:var(--muted);margin-right:11px}
    .view{position:relative;aspect-ratio:2.09;background:#305bb5;overflow:hidden}
    canvas{display:block;width:100%;height:100%;cursor:pointer}
    .badges{position:absolute;inset:14px 14px auto;pointer-events:none}
    .tag{color:var(--fg);padding:7px 10px;gap:9px;background:#0d151be8;font-weight:bold}
    .light{display:block;width:8px;height:8px;background:var(--hot);border-radius:50%}
    .tag.fine .light{background:var(--light)}
    .tag.fine{color:var(--light)}
    .meter{display:flex;align-items:flex-end;gap:3px}
    .meter i{display:block;width:9px;height:12px;background:#556269}
    .meter .beat{background:var(--light)}
    .legends{position:absolute;left:14px;bottom:13px;background:#0c141ce8;padding:6px 9px;font-size:11px;pointer-events:none;letter-spacing:.03em;display:flex;gap:10px}
    .legends b{color:var(--light);font-weight:600}
    .legends em{color:#ff8294;font-style:normal}
    .legends span{color:var(--cool)}
    .rail{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:2px;background:#111516}
    .rail button{position:relative;background:#20282b;color:#bec9ca;gap:8px;padding:9px 3px}
    .rail button:after{content:"";position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--hot);opacity:.8}
    .rail button[data-fine=true]:after{background:var(--light)}
    .rail button[aria-current=true]{color:var(--fg);background:#394348}
    .rail button:before{content:"";position:absolute;left:0;bottom:3px;top:0;width:var(--slice,0%);background:#e1f8ff14;pointer-events:none}
    .rail button:hover{background:#354043}
    .rail small{font:11px var(--mono);color:#a6b1b3}
    .transport{padding:8px 13px;gap:6px}
    .transport div{gap:2px}
    .transport button{padding:7px 9px;min-width:34px}
    .transport .run{color:var(--bg);background:var(--light);width:95px}
    .run:hover{background:#efffb7}
    .transport .speed{color:var(--cool);font:700 13px var(--mono);min-width:53px}
    .transport .loop,.transport .trace{margin-left:4px;border:1px solid var(--rule)}
    .transport .trace[aria-pressed=true]{background:var(--cool);color:var(--bg)}
    .time{gap:7px!important;color:var(--muted);white-space:nowrap;letter-spacing:.01em}
    .time b{color:var(--fg);font-weight:600}
    .transport div.scrub{flex:1;gap:13px;margin:0 7px}
    input[type=range]{appearance:none;-webkit-appearance:none;width:100%;min-width:0;padding:0;border:0;background:none;cursor:pointer;height:30px;margin:0}
    input[type=range]::-webkit-slider-runnable-track{height:4px;background:linear-gradient(90deg,var(--cool) var(--done),#48565b var(--done))}
    input[type=range]::-webkit-slider-thumb{appearance:none;width:11px;height:19px;background:var(--fg);border:1px solid var(--bg);border-radius:1px;margin-top:-7px}
    input[type=range]::-moz-range-track{height:3px;background:#455055}
    input[type=range]::-moz-range-progress{height:3px;background:var(--cool)}
    input[type=range]::-moz-range-thumb{width:11px;height:18px;background:var(--fg);border:1px solid var(--bg);border-radius:1px}
    .caption{align-items:flex-start;border-top:1px solid var(--rule);padding:18px 20px;gap:20px;justify-content:flex-start;min-height:108px}
    .status{color:var(--cool);margin-bottom:6px;font-weight:bold}
    .caption strong{font-size:22px;letter-spacing:-.04em;line-height:1.18;display:block}
    .caption .info{width:29%;flex-shrink:0}
    .text{color:#dce2df;max-width:70ch;font-size:16px;line-height:1.48}
    .notice{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#162229;padding:20px}
    [hidden]{display:none!important}
    @container(max-width:800px){
      .label{display:none}
      .bar{padding:10px 11px}
      .view{aspect-ratio:1.77}
      .rail small{display:none}
      .transport .run{width:40px}
      .run span,.trace span{display:none}
      .caption{padding:16px}
      .caption strong{font-size:20px}
      .text{font-size:15px}
    }
    @container(max-width:630px){
      .bar{display:grid;gap:8px;padding:10px;justify-content:stretch}
      .modes{display:grid;grid-template-columns:repeat(3,1fr)}
      .modes button{font-size:12px;min-height:35px;padding:6px}
      .title{font-size:17px}
      .view{aspect-ratio:1.37}
      .badges{inset:8px 8px auto}
      .tag{font-size:10px;padding:5px 7px;gap:6px}
      .meter i{width:5px;height:8px}
      .light{width:6px;height:6px}
      .rail button{font-size:12px;padding:8px 0;min-height:36px}
      .legends{font-size:9px;bottom:6px;left:5px;padding:5px;display:flex;flex-direction:column;gap:3px;line-height:1.2}
      .transport{display:grid;grid-template-columns:auto 1fr;gap:3px;padding:4px 8px 8px}
      .transport div.scrub{grid-column:1/-1;grid-row:1;margin:0 4px}
      .transport .tools{justify-content:flex-end}
      .transport .run{width:38px}
      .transport button{padding:6px;min-width:30px;font-size:12px}
      .transport .speed{min-width:37px;padding:4px}
      .trace span{display:inline}
      .time{font-size:11px}
      .caption{flex-direction:column;padding:13px;gap:7px;min-height:158px}
      .caption .info{width:100%}
      .caption strong{font-size:21px}
      .text{font-size:14px;line-height:1.5}
      .status{font-size:11px}
    }
    @container(max-width:355px){
      .rail button{font-size:10px}
      .modes button{font-size:11px;padding:3px}
      .trace span{display:none}
      .loop svg{display:none}
      .transport button{min-width:27px;padding:4px}
      .tag{font-size:9px}
    }
  `;
  const markup=`
    <style>${style}</style>
    <section class="desk" aria-label="The halftime switch, an animation study">
      <header class="bar">
        <div class="title">${icon('lane')}The halftime switch</div>
        <div class="modes" role="group" aria-label="Where to spend the animation effort">
          <span class="eyebrow label">Detail</span>
          ${modes.map(name=>'<button type="button">'+name+'</button>').join('')}
        </div>
      </header>
      <div class="view">
        <canvas aria-label="A helmeted relay athlete glides into a stadium, dances, then races away. The playback controls are below."></canvas>
        <div class="badges">
          <div class="tag treatment"><i class="light"></i><span></span></div>
          <div class="tag"><span class="count"></span><div class="meter"><i></i><i></i><i></i><i></i></div></div>
        </div>
        <div class="legends" hidden><span>Wrists</span> <b>Plant</b> <em>Slide</em></div>
        <div class="notice" hidden></div>
      </div>
      <div class="rail" role="group" aria-label="Jump to a four-count phrase">
        ${movements.map((m,i)=>'<button type="button" aria-label="Seek to '+m[1]+'"><small>0'+(i+1)+'</small>'+m[0]+'</button>').join('')}
      </div>
      <div class="transport">
        <div>
          <button type="button" class="run"></button>
          <button type="button" class="prev" aria-label="Previous frame" title="Previous frame">${icon('left')}</button>
          <button type="button" class="next" aria-label="Next frame" title="Next frame">${icon('right')}</button>
        </div>
        <div class="scrub">
          <input type="range" aria-label="Scrub the performance" min="0" max="719" step="1">
          <div class="time"><b>00.00</b> / 12s</div>
        </div>
        <div class="tools">
          <button type="button" class="speed" title="Change playback speed"></button>
          <button type="button" class="loop" title="Cycle between the full loop, a four-count phrase and a single play">${icon('loop')}<span></span></button>
          <button type="button" class="trace" title="Trace wrists and mark foot contacts" aria-label="Trace wrists and mark foot contacts">${icon('trace')}<span>Trace</span></button>
        </div>
      </div>
      <div class="caption">
        <div class="info"><div class="status"></div><strong></strong></div>
        <div class="text"></div>
      </div>
    </section>`;
  let memory;
  window.initMotion=function initMotion(host){
    const target=document.createElement('div');
    host.replaceChildren(target);
    const root=target.attachShadow({mode:'open'});
    root.innerHTML=markup;
    const get=q=>root.querySelector(q),all=q=>Array.from(root.querySelectorAll(q));
    const buttons=all('.modes button'),phrases=all('.rail button'),bar=get('input'),run=get('.run'),speeds=[1,.5,.25];
    const badge=get('.treatment'),meter=all('.meter i'),label=get('.treatment span');
    const loop=get('.loop'),speed=get('.speed'),trace=get('.trace');
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
    const cfg={lens:42,light:-42,angle:0,mode:memory?.mode??1,trace:memory?.trace??false};
    let canvas=get('canvas'),renderer;
    let playing=(memory?.playing??true)&&!reduce.matches,offset=memory?.offset??0;
    let speedIndex=memory?.speedIndex??0,repeat=memory?.repeat??0;
    let ended=false,visible=false,lastFrame=-1,lastStage=-1,raf=0,lastTime;
    const current=()=>Math.min(719,Math.max(0,Math.floor(offset)));
    const stage=()=>Math.floor(current()/120);
    const fine=i=>cfg.mode===2||(cfg.mode===1&&i>0&&i<5);
    function flags(){
      run.innerHTML=icon(playing?'pause':'play')+'<span>'+(playing?'Pause':'Play')+'</span>';
      run.setAttribute('aria-label',playing?'Pause performance':'Play performance');
      speed.textContent=['1×','½×','¼×'][speedIndex];
      speed.setAttribute('aria-label','Speed '+['normal','half','quarter'][speedIndex]+'. Change speed');
      loop.querySelector('span').textContent=['Loop all','Loop move','Play once'][repeat];
      loop.setAttribute('aria-label',['Loop all','Loop move','Play once'][repeat]+'. Change repeat setting');
      trace.setAttribute('aria-pressed',cfg.trace);
      get('.legends').hidden=!cfg.trace;
      buttons.forEach((el,i)=>el.setAttribute('aria-pressed',i===cfg.mode));
      phrases.forEach((el,i)=>el.dataset.fine=String(fine(i)));
    }
    function caption(){
      const i=stage(),data=movements[i],detailed=fine(i);
      badge.classList.toggle('fine',detailed);
      label.textContent=detailed?'Polished':(i===0||i===5)?'4 run poses':'Stepped';
      get('.status').textContent='0'+(i+1)+' / '+data[1];
      const flatExit=cfg.mode===0&&i===5;
      get('.caption strong').textContent=flatExit?'Keep gliding':data[detailed?4:2];
      get('.text').textContent=flatExit?'The exit matches the dance. Switch to Dance only and replay the jump to see what the contrast adds.':data[detailed?5:3];
      phrases.forEach((el,k)=>{
        el.setAttribute('aria-current',i===k);
        el.style.setProperty('--slice','0%');
      });
      lastStage=i;
    }
    function tick(){
      const f=current(),i=stage();
      if(lastStage!==i)caption();
      get('.time b').textContent=(f/60).toFixed(2).padStart(5,'0');
      phrases[i].style.setProperty('--slice',(f%120)/1.19+'%');
      bar.value=f;bar.style.setProperty('--done',100*f/719+'%');
      bar.setAttribute('aria-valuetext',(f/60).toFixed(2)+' seconds, '+movements[i][1]);
      const beat=Math.floor(f/30);
      get('.count').textContent='BEAT '+String(beat+1).padStart(2,'0');
      meter.forEach((el,n)=>el.classList.toggle('beat',n<=beat%4));
    }
    function schedule(){
      if(!ended&&!document.hidden&&visible&&!raf&&renderer)raf=requestAnimationFrame(step);
    }
    function redraw(){
      lastFrame=-1;
      schedule();
    }
    function step(now){
      raf=0;
      if(ended||document.hidden||!visible||!renderer)return;
      if(playing&&lastTime!==undefined){
        const start=repeat===1?stage()*120:0,end=repeat===1?start+120:720;
        offset+=Math.min(now-lastTime,150)*.06*speeds[speedIndex];
        if(offset>=end){
          if(repeat===2){playing=false;offset=719;flags();}
          else offset=start+(offset-start)%(end-start);
        }
      }
      lastTime=now;
      if(lastFrame!==current()){
        lastFrame=current();tick();renderer.render(cfg,lastFrame/30);
      }
      if(playing)schedule();
    }
    function toggle(){
      if(!playing&&repeat===2&&current()===719)offset=0;
      playing=!playing;lastTime=undefined;flags();redraw();
    }
    function seek(position,freeze=true){
      offset=(position+720)%720;
      if(freeze)playing=false;
      lastTime=undefined;
      flags();tick();redraw();
    }
    function nudge(d){
      const first=repeat===1?stage()*120:0,span=repeat===1?120:720;
      seek(first+(current()-first+d+span)%span);
    }
    root.addEventListener('keydown',e=>{
      if([' ','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageDown','PageUp'].includes(e.key))e.stopPropagation();
    });
    run.onclick=toggle;
    bar.oninput=()=>seek(Number(bar.value));
    get('.prev').onclick=()=>nudge(-1);get('.next').onclick=()=>nudge(1);
    phrases.forEach((el,i)=>el.onclick=()=>seek(i*120,false));
    buttons.forEach((el,i)=>el.onclick=()=>{cfg.mode=i;flags();caption();redraw();});
    speed.onclick=()=>{speedIndex=(speedIndex+1)%3;flags();};
    loop.onclick=()=>{repeat=(repeat+1)%3;flags();};
    trace.onclick=()=>{cfg.trace=!cfg.trace;flags();redraw();};
    const refresh=()=>{lastTime=undefined;redraw();};
    const stop=()=>{if(reduce.matches&&playing)toggle();};
    const intersection=new IntersectionObserver(entries=>{
      visible=entries[entries.length-1].isIntersecting;refresh();
    });
    const resize=()=>{
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const d=Math.min(2,window.devicePixelRatio||1,(renderer?.software?740:1440)/w);
      if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
        canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
      }
      redraw();
    };
    const viewport=new ResizeObserver(resize);
    function boot(){
      try{renderer=makeRenderer(canvas);}
      catch(err){
        console.warn('The halftime switch',err);
        const next=canvas.cloneNode();
        canvas.replaceWith(next);canvas=next;
        renderer=makeSoftwareRenderer(canvas);
      }
      if(!renderer){
        get('.notice').textContent='The animation needs a browser with canvas graphics enabled.';
        get('.notice').hidden=false;return;
      }
      get('.notice').hidden=true;
      canvas.onclick=toggle;
      resize();refresh();
    }
    boot();flags();tick();
    canvas.addEventListener('webglcontextlost',e=>{
      if(ended)return;
      e.preventDefault();renderer=null;
      get('.notice').textContent='Reconnecting the 3D view…';get('.notice').hidden=false;
    });
    canvas.addEventListener('webglcontextrestored',()=>{if(!ended)boot();});
    document.addEventListener('visibilitychange',refresh);
    reduce.addEventListener('change',stop);
    viewport.observe(canvas);intersection.observe(canvas);
    return function dispose(){
      if(ended)return;
      ended=true;
      memory={mode:cfg.mode,trace:cfg.trace,playing,offset,speedIndex,repeat};
      cancelAnimationFrame(raf);
      viewport.disconnect();intersection.disconnect();
      reduce.removeEventListener('change',stop);
      document.removeEventListener('visibilitychange',refresh);
      renderer?.dispose();target.remove();
    };
  };
})();
