/* Original 96-frame studies. Everything is projected from the requested frame.
   No history or wall-clock state, so a scrub and a playback frame always agree. */
(() => {
  'use strict';
  window.opticNames = {
    shade: ['Cel shading', 'Smooth shading with an ink outline',
      'Follow the lamp across the helmet. The boundary inside the cheek moves in A. B has a bold contour around a continuous gradient.', 35],
    poly: ['Low-poly geometry', 'Low-resolution texture',
      'Follow the outer edge of the spinning signal ball. A changes width as corners pass. In B the arrow has stair steps while the outline stays round.', 48],
    shine: ['Specular highlight', 'Painted highlight',
      'Use the gold meridian as a landmark. A reflection crosses the paint as the lamp moves. The white patch in B turns with the paint.', 46],
    value: ['Value grouping', 'Isoluminant color contrast',
      'Keep watching the dancer as the color drains out. The light and dark masses in A survive. In B red and teal have the same luminance.', 50],
    stage: ['Staging for a single action', 'Centered composition',
      'Both leads are centered. In A the chorus holds while the lead raises a hand. Cover the lead in B and count how many other hands are signaling.', 46],
    perspective: ['Perspective compression', 'Digital zoom',
      'Watch the back row. Both leads grow equally. In A the camera retreats as the lens lengthens. Cropping in B enlarges everyone in the same proportion.', 48],
    angle: ['Dutch angle', 'Body lean',
      'Compare the verticals on the doors. A rolls the whole view. B leans the torso to the same angle on a level stage.', 31],
    ortho: ['Orthographic projection', 'High-angle perspective',
      'Follow one courier down the lane. Both views look down at the same angle. Only B makes the far tiles and the courier smaller with distance.', 48]
  };

  const pi = Math.PI, tau = 2*pi, { sin, cos, sqrt, max, min, abs } = Math;
  const ink='#101724', navy='#182c54', dark='#102044', cream='#fff4d5',
    aqua='#8fefe7', red='#ff5039', yellow='#ffdb61', blue='#3465e6', sky='#6196fd';
  const clamp = t => min(1,max(0,t));
  function ease(x){ const t=clamp(x); return t*t*(3-2*t); }
  const ramp=(t,a,b,c,d)=>ease((t-a)/(b-a))-ease((t-c)/(d-c));
  const mix=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*clamp(t))).join(',')+')';
  const rampColor=(a,b)=>v=>mix(a,b,v);
  function tools(c){
    function rect(x,y,w,h,col){ c.fillStyle=col;c.fillRect(x,y,w,h); }
    function poly(p,col,edge,w=1){
      c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.closePath();
      if(col){c.fillStyle=col;c.fill()}
      if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
    }
    function line(p,col,w=1){
      c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++) c.lineTo(...p[i]);
      c.lineWidth=w;c.strokeStyle=col;c.stroke();
    }
    function oval(x,y,rx,ry,col,edge,w=1,rot=0){
      c.beginPath();c.ellipse(x,y,rx,ry,rot,0,tau);
      if(col){c.fillStyle=col;c.fill()}
      if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
    }
    function grad(x,y,x2,y2,...colors){
      const g=c.createLinearGradient(x,y,x2,y2);
      colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
      return g;
    }
    function local(x,y,s,roll,fn){
      c.save();c.translate(x,y);c.scale(s,s);if(roll)c.rotate(roll);
      fn();c.restore();
    }
    return {c,rect,poly,line,oval,grad,local};
  }

  // Orthographic projection of the part of a hemisphere whose light dot
  // product exceeds k. Each scanline is an arc clipped to the visible half.
  function cap(g,r,a,k,color){
    const l=[],h=[],limit=r*sqrt(1-k*k);
    for(let i=0;i<=54;i++){
      const y=limit*sin(pi*(i/54-.5)), q=sqrt(max(1e-8,r*r-y*y));
      const b=Math.acos(min(1,k*r/q)), lo=max(-pi/2,a-b), hi=min(pi/2,a+b);
      if(hi>=lo){l.push([q*sin(lo),y]);h.push([q*sin(hi),y]);}
    }
    if(l.length>1)g.poly(l.concat(h.reverse()),color);
  }

  function plinth(g,f,lamp){
    const {rect,line,poly,oval,grad}=g;
    rect(0,0,400,232,grad(0,0,0,225,'#0a182d','#254780','#172847'));
    for(let j=0;j<4;j++){
      const x=[17,63,307,353][j];
      rect(x,45,29,138,navy);rect(x+2,46,25,135,'#3567b1');
      for(let k=0;k<8;k++)rect(x+5,k*16+52,19,11,(j+k)%4?'#275192':'#83b2ec');
    }
    rect(0,182,400,50,dark);
    for(let i=-5;i<=5;i++)line([[200+i*33,182],[200+i*68,232]],'#274477',1);
    for(const y of [188,202,224])rect(0,y,400,1,'#274477');
    oval(200,213,100,12,'#090f1e');oval(200,209,88,10,blue);
    oval(200,206,88,10,'#375fa9',aqua,2);oval(200,206,63,6,'#152745');
    line([[17,21],[383,21]],'#577eae',3);
    for(let i=0;i<13;i++)rect(19+30*i,17,2,8,sky);
    if(lamp===null){
      for(let i=0;i<5;i++)rect(174+i*11,17,7,8,i===Math.floor(f/12)%5?yellow:aqua);
      return;
    }
    const x=200+lamp*146;
    poly([[x-13,29],[x+13,29],[302,181],[98,181]],grad(0,28,0,162,'#fffcd13b','#fffcd100'));
    rect(x-15,11,30,19,ink);rect(x-11,14,22,4,red);
    rect(x-11,25,22,7,cream);rect(x-9,32,18,2,yellow);
    for(let i=0;i<3;i++)rect(x-9+i*8,7,3,4,ink);
  }

  const diffuse=rampColor([100,22,58],[255,92,41]);
  const diffuseHot=rampColor([255,92,41],[255,185,89]);
  function enamel(g,f,inked,shine){
    const {c,rect,oval,line,grad,poly,local}=g;
    const t=tau*f/96,L=-cos(t), a=L*1.27, yaw=.38*cos(t+.2),
      y=120+2*sin(t*2), R=77;
    plinth(g,f,L);
    local(200,y,1,0,()=>{
      for(const j of [-1,1]){
        oval(j*75,0,14,26,ink);
        oval(j*76,-3,11,19,yellow);
        oval(j*78,-5,5,11,'#f0972b');
      }
      oval(0,0,R,R,shine?'#511735':'#572052',inked&&!shine?ink:'#192446',inked&&!shine?10:3);
      c.save();c.clip();
      if(!inked&&!shine){
        cap(g,R,a,0,'#bf283b');cap(g,R,a,.42,red);cap(g,R,a,.86,'#ffb453');
      }else{
        const count=42;
        for(let i=0;i<count;i++){
          const v=i/count;
          cap(g,R,a,v,v<.70?diffuse(v/.70):diffuseHot((v-.70)/.30));
        }
      }
      if(shine){
        // Paint is anchored to a meridian. The reflected lamp tracks the
        // normal halfway between the incident direction and the viewer.
        for(const [d,w,col] of [[0,10,'#e9a93c'],[0,5,yellow],[.19,2,cream]]){
          line(Array.from({length:41},(_,i)=>{const q=(i/40-.5)*pi;
            return [R*cos(q)*sin(yaw+d),R*sin(q)];}),col,w);
        }
        const h=inked?yaw:a/2, x=R*.94*sin(h), yy=-27;
        const shinePaint=inked?'#ffffef':cream;
        local(x,yy,1,-h*.5,()=>{
          if(!inked){
            const halo=c.createRadialGradient(0,0,6,0,0,35);
            halo.addColorStop(0,'#fffbb6aa');halo.addColorStop(1,'#fffbe600');
            oval(0,0,35,35,halo);
          }
          oval(0,0,8.2*cos(h),15,shinePaint);
          oval(10,-14,3,5,shinePaint);
        });
      }else{
        // A few panel lines stay fixed while the colored terminator travels.
        line([[-51,-51],[-42,-42],[-43,-27]],'#41133799',3);
        line([[51,-51],[42,-42],[43,-27]],'#41133799',3);
        poly([[-10,-68],[10,-68],[0,-55]],yellow);
      }
      const x=shine?yaw*48:0;
      local(x,22,1,0,()=>{
        oval(0,6,43,25,'#601934');
        oval(0,3,43,25,grad(0,-20,0,25,'#183253','#081421'),ink,2);
        for(const s of [-1,1]){
          const blink=1-.88*ramp(f,77,79,80,82);
          oval(15*s+5*L,2,5,10*blink,aqua);
        }
        rect(-4,17,8,1,'#385274');
      });
      c.restore();
    });
  }

  // The left ball has 8 sides and 6 latitude divisions. The right one
  // samples a tiny painted map on a smooth sphere. Its texture rotates
  // with the material even though the silhouette is invariant.
  const facetColor=rampColor([15,51,99],[126,252,222]);
  function mesh(g,f,texture){
    const {c,oval,line,poly,grad,local}=g;
    const t=tau*f/96,r=80;
    plinth(g,f,null);
    local(200,119+3*sin(t*2),1,0,()=>{
      function point(l,b){return [r*sin(l+t)*cos(b),r*sin(b)];}
      if(!texture){
        const faces=[];
        for(let j=0;j<6;j++)for(let i=0;i<8;i++){
          const a=(i-.5)*tau/8, b=(j-3)*pi/6, w=tau/8,h=pi/6;
          const m=a+t+w*.5, q=b+h*.5;
          const n=cos(m)*cos(q);
          if(n<=1e-7)continue;
          const v=clamp(-.52*sin(m)*cos(q)-.65*sin(q)+.55*n);
          const col=facetColor(.10+.87*v);
          const corners=[point(a,b),point(a+w,b),point(a+w,b+h),point(a,b+h)];
          faces.push([n,corners,col]);
        }
        faces.sort((a,b)=>a[0]-b[0]).forEach(([,p,col])=>poly(p,col,col,.6));
        // The triangle and stem lie on the front face of the rotating mesh.
        for(const m of [t,t+pi]){
          if(cos(m)<=0)continue;
          const glyph=[[-.89,0],[0,-.9],[.89,0],[.34,0],[.34,.85],[-.34,.85],[-.34,0]];
          const pts=glyph.map(([u,v])=>{
            const narrow=1-(1-cos(pi/6))*abs(v);
            return [r*narrow*(sin(m)*cos(pi/8)+u*cos(m)*sin(pi/8)),v*r*.5];
          });
          poly(pts,yellow);
        }
      }else{
        oval(0,0,r,r,'#3ad4c3');
        c.save();c.clip();
        const map=['00100','01110','11111','00100','00100'];
        const cell=pi/16;
        for(let j=0;j<5;j++)for(let i=0;i<5;i++){
          if(map[j][i]!=='1')continue;
          for(const half of [0,pi]){
            let a=(i-2.5)*cell+half;
            // Wrap the glyph to face the viewer, clip texels to the horizon.
            a-=tau*Math.floor((a+t+pi)/tau);
            const left=max(a,-pi/2-t),right=min(a+cell,pi/2-t);
            if(left>=right)continue;
            const b=(j-2.5)*cell;
            const p=[];
            for(let k=0;k<=4;k++)p.push(point(left,b+cell*k/4));
            for(let k=4;k>=0;k--)p.push(point(right,b+cell*k/4));
            poly(p,yellow,yellow,1);
          }
        }
        const sh=c.createRadialGradient(-33,-38,3,-30,-32,116);
        sh.addColorStop(0,'#eaffde66');sh.addColorStop(.4,'#1e76800a');
        sh.addColorStop(.8,'#12286580');sh.addColorStop(1,'#091d52e6');
        oval(0,0,r,r,sh);c.restore();
      }
    });
  }

  // A brass-buttoned station attendant. The feet share a ground plane, and
  // shoulders, elbows and hands articulate independently on the station call.
  function porter(g,x,y,s,t,u=0,coat=blue,mono=null,lean=0,stride=0){
    const {c,poly,oval,line,rect,local}=g;
    const m=(col)=>mono||col;
    local(x,y,s,0,()=>{
      const bounce=2*sin(2*t)+2*abs(stride), lift=4*u-bounce, shift=27*lean;
      for(const i of [-1,1]){
        const ankle=[i*12+stride*6,-7*max(0,i*stride)-5], k=[i*10+shift*.42-i*stride*6,-22+bounce];
        line([[i*6+shift,-41-lift],k,ankle],m(ink),11);
        oval(ankle[0]+i*3,ankle[1],10,5,m(ink));
        line([[ankle[0]-7,ankle[1]+3],[ankle[0]+7,ankle[1]+3]],m(cream),2);
      }
      c.translate(shift,-41-lift);c.rotate(lean);c.translate(0,41);
      for(const i of [-1,1]){
        const active=i===1?u:.24*u;
        const ta=i*(.28+1.2*active)+.36*stride;
        const fa=i*(.03+2.68*active)+.22*stride;
        const shoulder=[i*16,-69],elbow=[i*16+19*sin(ta),-69+19*cos(ta)];
        const wrist=[elbow[0]+21*sin(fa),elbow[1]+21*cos(fa)];
        const hand=[wrist[0]+7*sin(fa),wrist[1]+7*cos(fa)];
        line([shoulder,elbow,wrist],m(ink),13);line([shoulder,elbow,wrist],m(coat),10);
        line([wrist,hand],m(cream),12);oval(...hand,7,7,m(yellow));
        if(u>.4&&i===1)line([hand,[hand[0]+3,hand[1]-10*u]],m(yellow),5);
      }
      poly([[-15,-77],[15,-77],[19,-39],[11,-32],[-10,-32],[-19,-39]],m(coat),m(ink),2);
      poly([[-9,-76],[9,-76],[0,-55]],m(cream));
      poly([[-3,-70],[3,-70],[5,-55],[1,-48],[-4,-55]],m(red));
      rect(-15,-43,30,5,m(ink));rect(-4,-43,8,5,m(yellow));
      local(0,-89,1,.08*sin(t)-.15*u,()=>{
        oval(0,0,20,18,m(cream),m(ink),2);
        for(const i of [-1,1])oval(i*8+u*2,0,2.4,4,m(ink));
        poly([[-5,5],[5,5],[1,12]],m('#ff9b19'));
        poly([[-20,-10],[-24,-22],[-17,-27],[17,-27],[24,-22],[20,-10]],m(ink));
        rect(-21,-15,42,5,m(red));oval(0,-9,23,4,m(ink));
        oval(0,-17,5,5,m(yellow));oval(0,-17,2,2,m(red));
      });
    });
  }

  // Two saturated colors share an 8-bit grayscale value of 141.
  // Fade to luminance in both examples on the same frames.
  function values(g,f,side){
    const {rect,poly,oval,local}=g, t=tau*f/96;
    const gray=ramp(f,21,39,64,83);
    function fade(rgb){
      const v=rgb.map(x=>x/255).map(x=>x<.04045?x/12.92:((x+.055)/1.055)**2.4);
      const y=.2126*v[0]+.7152*v[1]+.0722*v[2];
      const l=Math.round(255*(y<.0031308?12.92*y:1.055*y**(1/2.4)-.055));
      return mix(rgb,[l,l,l],gray);
    }
    const skyCol=fade([21,157,156]), figure=fade(side?[250,82,67]:[255,226,145]);
    const sub=fade([22,49,92]), bottom=fade([10,18,36]), sun=fade([248,162,88]);
    rect(0,0,400,232,skyCol);
    oval(48,39,30,30,sun);
    for(let j=-1;j<=1;j+=2)local(200,0,1,0,()=>{
      g.c.scale(j,1);
      for(let i=0;i<4;i++){
        const x=110+i*24,y=93-34*i+22*(i%2)+4*sin(t+i);
        rect(x,y,28,210,sub);rect(x+8,y-24,2,25,sub);
        for(let k=0;k<5;k++) rect(x+5,y+7+k*12,13,4,skyCol);
      }
      poly([[0,198],[170,120],[210,142],[210,232],[0,232]],sub);
      for(let i=0;i<4;i++)rect(60+40*i,148-9*i,5,72,sub);
    });
    rect(0,179,400,53,sub);rect(0,204,400,28,bottom);
    oval(200,204,74,8,bottom);
    porter(g,200+9*sin(t),201,1.45,t,ramp(f,4,25,61,78),blue,figure,.07*sin(2*t));
    // The swatches let a viewer compare the same colors off the moving figure.
    rect(155,212,90,14,bottom);rect(157,214,43,10,skyCol);rect(200,214,43,10,figure);
  }

  function hall(g){
    const {rect,line,oval,poly,grad}=g;
    rect(-200,-160,800,480,grad(0,0,0,206,'#204ca2','#577ed0','#213053'));
    rect(-200,141,800,200,grad(0,141,0,277,'#aa5743','#673742','#361f35'));
    for(let i=-4;i<=4;i++){
      const x=200+i*105;
      rect(x-50,-30,100,164,'#2f5991');
      rect(x-44,-21,88,149,'#132748');
      rect(x-40,-14,80,138,'#21437c');
      for(let j=0;j<3;j++)rect(x-35+j*25,-5,20,92,grad(0,15,0,83,'#3a76c8','#8ad8e5'));
      rect(x-38,55,76,4,navy);
      rect(x-49,2,98,17,navy);rect(x-32,7,64,5,cream);
      rect(x-29,101,58,3,sky);
      line([[x,142],[200+4*(x-200),300]],'#f89d5f66',2);
    }
    for(let j=0;j<8;j++)rect(-150,142+7*j+2*j*j,700,2,'#f4ae7966');
    rect(-200,132,800,6,'#e78053');rect(-200,138,800,5,ink);
    rect(-200,157,800,3,yellow);
    for(const i of [-1,1]){
      const x=200+i*155;
      poly([[x-21,0],[x+21,0],[x+21,84],[x,70],[x-21,84]],'#df352e');
      oval(x,36,12,12,cream);oval(x,36,6,6,'#df352e');
    }
  }

  function signal(g,f,side,roll){
    const {c,oval}=g,t=tau*f/96,ra=roll?.37*sin(t)*ramp(f,2,17,79,94):0;
    const lift=ramp(f,23,36,54,70);
    c.save();
    if(!side&&roll){c.translate(200,199);c.rotate(ra);c.translate(-200,-199)}
    hall(g);
    if(!roll){
      for(const j of [-2,-1,1,2]){
        const x=200+(side?j*76:Math.sign(j)*(62+abs(j)*54)), feet=169-abs(j)*6;
        const cue=side?ramp(f,20+j*4,33+j*4,56+j*3,70+j*3):ramp(f,2,10,12,20);
        oval(x,feet,31,5,'#271b2b88');
        porter(g,x,feet,.85,t+j*.7,cue,'#365c9a');
      }
    }
    oval(200,199,57,8,'#110e2399');
    porter(g,200,199,1.33,t,lift,red,null,side?ra:0);
    c.restore();
  }
  function distance(g,f,crop){
    const {rect,oval,grad,line,poly}=g,t=tau*f/96,u=(1-cos(t))*.5;
    // Near scale = focal length / subject distance. Match it between the
    // two cameras. One travels from z=1 to z=2.5 as 20mm becomes 85mm.
    const lens=1+3.25*u, z=1+1.5*u, size=lens/z;
    const k=d=>crop?size/(1+d):lens/(z+d);
    const proj=(x,h,d)=>[200+x*k(d),100+(66-h)*k(d)];
    rect(0,0,400,232,grad(0,0,0,168,'#152957','#689bd9'));
    for(let j=-7;j<=7;j++){
      let [x,y]=proj(j*86,0,3),w=85*k(3);
      rect(x-w*.5,-40,w,190,'#31568d');
      rect(x-w*.4,-40,w*.8,150,'#182e56');
      rect(x-w*.35,y-w*1.5,w*.7,w,'#86ded7');
      rect(x-w*.35,y-w*.6,w*.7,3,yellow);
    }
    const far=proj(0,0,3)[1];
    rect(0,far,400,250,grad(0,far,0,230,'#335285','#172945'));
    for(let j=-12;j<=12;j++)line([proj(42*j,0,3),proj(42*j,0,-.5)],'#5277a6',1.25);
    for(let j=-2;j<=12;j++)line([proj(-1050,0,j/4),proj(1050,0,j/4)],'#5277a6',1);
    for(const j of [-2,-1,1,2]){
      const [x,y]=proj(j*114,0,1),s=k(1);
      oval(x,y,35*s,5*s,'#0a152796');
      porter(g,x,y,s,t,.09,blue);
    }
    const [x,y]=proj(0,0,0);
    oval(x,y,38*size,6*size,'#081124aa');
    porter(g,x,y,size,t,.09,red);
    // Equality marks on either side of the foreground feet.
    for(const j of [-1,1])line([[200+j*39,y],[200+j*56,y]],yellow,2.5);
  }

  function lane(g,f,perspective){
    const {c,oval,poly,rect,line,grad,local}=g,t=tau*f/96;
    const pitch=.76, camera=5.2, spacing=42;
    // Both cameras look downward. Orthographic removes the homogeneous
    // divide, leaving the same foreshortening at every depth.
    const scale=(z,h=0)=>perspective?camera/(camera+z*cos(pitch)-h*sin(pitch)):1;
    const p=(x,z,h=0)=>[200+spacing*x*scale(z,h),127-spacing*(sin(pitch)*z+cos(pitch)*h)*scale(z,h)];
    rect(0,0,400,232,grad(0,0,0,232,navy,ink));
    for(let z=7;z>=-4;z--){
      for(let j=-7;j<7;j++){
        const fill=(z+j)%2?'#31579e':'#26447d';
        poly([p(j,z),p(j+1,z),p(j+1,z+1),p(j,z+1)],fill,dark,1.1);
      }
      for(const j of [-1,1]){
        poly([p(1.23*j,z),p(1.34*j,z),p(1.34*j,z+1),p(1.23*j,z+1)],yellow);
        if(z%2===0){
          const a=p(2*j,z),b=p(2*j,z,1.15),w=scale(z)*7;
          oval(...a,1.8*w,.7*w,'#121b48aa');
          line([a,b],navy,w*1.9);line([a,b],red,w*1.35);
          oval(...b,w*1.05,w*.65,yellow);
        }
      }
    }
    for(const z of [2,-2]){
      for(let j=-4;j<4;j++)poly([p(j*.30,z),p((j+1)*.30,z),p((j+1)*.30,z+.27),p(j*.30,z+.27)],j%2?ink:cream);
    }
    const z=.16-2.09*cos(t),[x,y]=p(0,z),s=scale(z);
    oval(x,y,27*s,10*s,'#0a193e9c');
    const high=p(0,z,1.78)[1];
    local(x,y,1,0,()=>{
      c.scale(.58*s,(y-high)/116);
      porter(g,0,0,1,t*4,.25+.16*sin(4*t),red,null,0,sin(6*t));
    });
    oval(x,high+3*s,13*s,5*s,'#303855',ink,.9*s);
  }

  window.drawOptics=(ctx,id,side,f)=>{
    const g=tools(ctx);
    ctx.save();ctx.beginPath();ctx.rect(0,0,400,232);ctx.clip();
    ctx.lineCap='round';ctx.lineJoin='round';
    switch(id){
      case 'shade': enamel(g,f,side,false);break;
      case 'poly': mesh(g,f,side);break;
      case 'shine': enamel(g,f,side,true);break;
      case 'value': values(g,f,side);break;
      case 'stage': signal(g,f,side,false);break;
      case 'angle': signal(g,f,side,true);break;
      case 'perspective': distance(g,f,side);break;
      case 'ortho': lane(g,f,side);break;
    }
    ctx.restore();
  };
})();
