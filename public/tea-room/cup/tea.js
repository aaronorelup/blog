// The tea. A small fluid simulation carries the milk, and one last pass bends
// the painted scene through it: ripples, light from above, cream and swirl.
import * as T from 'three'
const vertex='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
const noise=`
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n1(p)*.5+n1(p*2.03+7.1)*.27+n1(p*4.1+1.7)*.15+n1(p*8.3)*.08;}`

export function createTea(renderer,{small,reduced}) {
  const pass=(uniforms,fragmentShader)=>new T.ShaderMaterial({
    uniforms:Object.fromEntries(Object.entries(uniforms).map(([k,value])=>[k,{value}])),
    vertexShader:vertex,fragmentShader:'varying vec2 v;'+fragmentShader,depthTest:false,depthWrite:false})
  const cam=new T.OrthographicCamera(-1,1,1,-1,0,1), quad=new T.Mesh(new T.PlaneGeometry(2,2)), stage=new T.Scene()
  quad.frustumCulled=false
  stage.add(quad)
  const run=(material,target)=>{quad.material=material;renderer.setRenderTarget(target);renderer.render(stage,cam)}
  const target=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:false,...o})
  const pair=(w,h)=>{let a=target(w,h),b=target(w,h);return {get read(){return a},get write(){return b},swap(){[a,b]=[b,a]},size(w,h){a.setSize(w,h);b.setSize(w,h)}}}
  const vel=pair(8,8),dye=pair(8,8),pres=pair(8,8),div=target(8,8),curl=target(8,8)
  const picture=target(8,8,{type:T.UnsignedByteType,depthBuffer:true})
  const px=new T.Vector2(), dpx=new T.Vector2()
  let aspect=1

  const splat=pass({t:null,at:new T.Vector2(),aspect:1,r:.01,add:new T.Vector3()},
    'uniform sampler2D t;uniform vec2 at;uniform float aspect,r;uniform vec3 add;void main(){vec2 d=v-at;d.x*=aspect;gl_FragColor=texture2D(t,v)+vec4(add*exp(-dot(d,d)/r),0.);}')
  const advect=pass({t:null,vel:null,dt:.016,aspect:1,fade:.99},
    'uniform sampler2D t,vel;uniform float dt,aspect,fade;void main(){vec2 u=texture2D(vel,v).xy;gl_FragColor=texture2D(t,v-dt*u*vec2(1./aspect,1.))*fade;}')
  const curls=pass({vel:null,px},
    'uniform sampler2D vel;uniform vec2 px;void main(){float l=texture2D(vel,v-vec2(px.x,0)).y,r=texture2D(vel,v+vec2(px.x,0)).y,b=texture2D(vel,v-vec2(0,px.y)).x,t=texture2D(vel,v+vec2(0,px.y)).x;gl_FragColor=vec4(.5*(r-l-t+b));}')
  const spin=pass({vel:null,curl:null,px,dt:.016,k:9,stir:0,aspect:1,time:0},`
    uniform sampler2D vel,curl;uniform vec2 px;uniform float dt,k,stir,aspect,time;void main(){
      float l=texture2D(curl,v-vec2(px.x,0)).x,r=texture2D(curl,v+vec2(px.x,0)).x,b=texture2D(curl,v-vec2(0,px.y)).x,t=texture2D(curl,v+vec2(0,px.y)).x,c=texture2D(curl,v).x;
      vec2 f=vec2(abs(t)-abs(b),abs(l)-abs(r));f=f/(length(f)+1e-4)*k*c;
      vec2 u=texture2D(vel,v).xy+f*dt;
      vec2 p=(v-vec2(.5,.47))*vec2(aspect,1.);float q=dot(p,p);
      u+=dt*stir*vec2(-p.y,p.x)*3.4*exp(-q*1.6);
      u.y+=dt*.012*sin(v.x*9.+time*.6);
      vec2 e=smoothstep(vec2(0.),px*3.,v)*smoothstep(vec2(0.),px*3.,1.-v);
      gl_FragColor=vec4(clamp(u,-4.,4.)*e.x*e.y,0.,1.);}`)
  const diverge=pass({vel:null,px},
    'uniform sampler2D vel;uniform vec2 px;void main(){gl_FragColor=vec4(.5*(texture2D(vel,v+vec2(px.x,0)).x-texture2D(vel,v-vec2(px.x,0)).x+texture2D(vel,v+vec2(0,px.y)).y-texture2D(vel,v-vec2(0,px.y)).y));}')
  const relax=pass({p:null,d:null,px},
    'uniform sampler2D p,d;uniform vec2 px;void main(){gl_FragColor=vec4(.25*(texture2D(p,v-vec2(px.x,0)).x+texture2D(p,v+vec2(px.x,0)).x+texture2D(p,v-vec2(0,px.y)).x+texture2D(p,v+vec2(0,px.y)).x-texture2D(d,v).x));}')
  const project=pass({p:null,vel:null,px},
    'uniform sampler2D p,vel;uniform vec2 px;void main(){vec2 g=.5*vec2(texture2D(p,v+vec2(px.x,0)).x-texture2D(p,v-vec2(px.x,0)).x,texture2D(p,v+vec2(0,px.y)).x-texture2D(p,v-vec2(0,px.y)).x);gl_FragColor=vec4(texture2D(vel,v).xy-g,0.,1.);}')
  const cool=pass({p:null},'uniform sampler2D p;void main(){gl_FragColor=texture2D(p,v)*.8;}')

  const glass=pass({scene:null,dye:null,vel:null,dpx,time:0,aspect:1,swirl:0,curdle:0,gloom:0,cream:0,black:0,wobble:reduced?.25:1,glow:0,strong:0},noise+`
    uniform sampler2D scene,dye,vel;uniform vec2 dpx;uniform float time,aspect,swirl,curdle,gloom,cream,black,wobble,glow,strong;
    float web(vec2 p){float a=0.;for(int i=0;i<3;i++){float f=float(i);p+=vec2(sin(p.y*1.7+time*.31+f*2.1),cos(p.x*1.5-time*.27+f*1.3))*.55;a+=abs(sin(p.x+f)+sin(p.y-f));}return pow(max(0.,1.-a*.21),5.);}
    float milk(vec2 u){
      float d=texture2D(dye,u).x;
      if(curdle>.01){vec2 q=u*vec2(aspect,1.);float c=n1(q*34.+3.)*.62+n1(q*71.)*.38;d=mix(d,d*smoothstep(.40,.60,c)*1.7,curdle);}
      return d;}
    void main(){
      vec2 u=v, p=(v-vec2(.5,.47))*vec2(aspect,1.);
      float q=length(p), a=swirl*exp(-q*q*2.2);
      p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
      u=p/vec2(aspect,1.)+vec2(.5,.47);
      vec2 flow=texture2D(vel,v).xy;
      vec2 bend=wobble*vec2(sin(v.y*21.+time*1.1)+sin(v.y*9.-time*.7),cos(v.x*17.+time*.9))*.00115;
      u+=bend-flow*.02;
      float d=milk(v), e=milk(v+vec2(0.,dpx.y*2.5))-milk(v-vec2(0.,dpx.y*2.5)), g=milk(v+vec2(dpx.x*2.5,0.))-milk(v-vec2(dpx.x*2.5,0.));
      u+=vec2(g,e)*.012;
      vec3 c=texture2D(scene,1.-abs(1.-mod(u,2.))).rgb;
      // Lamplight comes down through the surface in slow shafts.
      vec2 s=vec2(v.x*aspect+(1.-v.y)*.28,v.y);
      float ray=fbm(vec2(s.x*3.1+time*.05,time*.09))*fbm(vec2(s.x*7.3-time*.07,time*.05+4.));
      ray=smoothstep(.13,.46,ray)*smoothstep(-.1,1.,v.y);
      c+=vec3(1.,.70,.32)*ray*.33*(1.-gloom);
      c+=vec3(1.,.74,.38)*web(vec2(v.x*aspect,v.y)*5.)*.15*(1.-gloom)*(1.-.6*v.y);
      c*=mix(vec3(1.),vec3(.40,.25,.20),gloom);
      c=mix(c,pow(c,vec3(1.25,1.7,2.2))*vec3(.92,.66,.5),strong);
      c+=vec3(1.,.62,.22)*glow*exp(-dot(p*vec2(1.,1.2)+vec2(0.,.18),p*vec2(1.,1.2)+vec2(0.,.18))*34.);
      // Milk: thick in the middle, tea coloured at the edges.
      float m=1.-exp(-max(d,0.)*2.3), lit=clamp(.62-e*2.1+g*.8,0.,1.);
      vec3 pale=mix(vec3(.95,.62,.33),vec3(1.,.945,.83),smoothstep(.05,.6,m));
      pale*=mix(vec3(.80,.57,.42),vec3(1.06,1.03,1.),lit)*mix(1.,.72,gloom);
      c=mix(c,pale,m*.96);
      vec2 w=v-.5;c*=1.-dot(w,w)*(.72+.6*gloom);
      c+=(h1(v*917.+fract(time))-.5)*.022;
      c=mix(c,vec3(1.,.93,.80),cream);
      c=mix(c,vec3(.055,.035,.045),black);
      gl_FragColor=vec4(c,1.);}`)

  const drops=[]
  return {
    look:glass.uniforms,picture,
    stir:0,
    resize(w,h,ratio) {
      aspect=w/h
      const vh=small?96:128, dh=small?256:384
      const vw=Math.round(vh*Math.max(.5,Math.min(aspect,2.4))), dw=Math.round(dh*Math.max(.5,Math.min(aspect,2.4)))
      for (const x of [vel,pres]) x.size(vw,vh)
      div.setSize(vw,vh);curl.setSize(vw,vh);dye.size(dw,dh)
      px.set(1/vw,1/vh);dpx.set(1/dw,1/dh)
      picture.setSize(Math.round(w*ratio),Math.round(h*ratio))
      for (const m of [splat,advect,spin,glass]) m.uniforms.aspect.value=aspect
    },
    // Screen position 0..1 from the bottom left, and a push in screen heights a second.
    push(x,y,dx,dy,milk=0,r=.0012) {drops.push([x,y,dx,dy,milk,r])},
    step(dt,time) {
      dt=Math.min(dt,.033)
      for (const [x,y,dx,dy,milk,r] of drops.splice(0)) {
        const s=splat.uniforms
        s.at.value.set(x,y);s.r.value=r
        s.t.value=vel.read.texture;s.add.value.set(dx,dy,0);run(splat,vel.write);vel.swap()
        if (milk) {s.t.value=dye.read.texture;s.add.value.set(milk,0,0);run(splat,dye.write);dye.swap()}
      }
      curls.uniforms.vel.value=vel.read.texture;run(curls,curl)
      Object.assign(spin.uniforms.vel,{value:vel.read.texture});spin.uniforms.curl.value=curl.texture
      spin.uniforms.dt.value=dt;spin.uniforms.stir.value=this.stir;spin.uniforms.time.value=time;run(spin,vel.write);vel.swap()
      diverge.uniforms.vel.value=vel.read.texture;run(diverge,div)
      cool.uniforms.p.value=pres.read.texture;run(cool,pres.write);pres.swap()
      relax.uniforms.d.value=div.texture
      for (let i=0;i<(small?9:14);i++) {relax.uniforms.p.value=pres.read.texture;run(relax,pres.write);pres.swap()}
      project.uniforms.p.value=pres.read.texture;project.uniforms.vel.value=vel.read.texture;run(project,vel.write);vel.swap()
      const a=advect.uniforms
      a.dt.value=dt;a.vel.value=vel.read.texture
      a.t.value=vel.read.texture;a.fade.value=Math.exp(-dt*(this.stir?.12:.42));run(advect,vel.write);vel.swap()
      a.vel.value=vel.read.texture;a.t.value=dye.read.texture;a.fade.value=Math.exp(-dt*this.thin);run(advect,dye.write);dye.swap()
    },
    thin:.085,
    show(time) {
      const u=glass.uniforms
      u.scene.value=picture.texture;u.dye.value=dye.read.texture;u.vel.value=vel.read.texture;u.time.value=time%600
      run(glass,null)
    },
    clear() {
      for (const t of [vel.read,vel.write,dye.read,dye.write,pres.read,pres.write]) {renderer.setRenderTarget(t);renderer.clear()}
      renderer.setRenderTarget(null)
    }
  }
}
