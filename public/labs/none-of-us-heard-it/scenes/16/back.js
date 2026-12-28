// What is behind the belt: the aisle, and the woman in it. One quad over the whole window.
// Both exist sharp and three times out of focus (make_layers.py). focus 0 is sharp, 3 is only colour; in between two neighbours are mixed.
import { faceMap, FACE } from './face.js';
export const PLATE = { w: 2048, h: 1152, vu: .492, vv: .612 };                 // where the aisle runs to, in the picture
export const HER = { w: 1152, h: 1440, top: 92, face: [660, 450], hand: [310, 200], pivot: [480, 600], chest: 725 };   // in the box make_layers.py puts her in

const VS = 'void main(){gl_Position=vec4(position.xy,1.,1.);}';
const FS = `
precision highp float;
uniform vec2 win; uniform float k;                 // css pixels, real pixels per css pixel
uniform sampler2D a0,a1,h0,h1,film; uniform float mixL,mixH;
uniform vec2 vp,vpUV,plate; uniform float sA;
uniform vec2 herAt; uniform float herS,herRot,arm,herL,pool; uniform vec2 pivot;
uniform float filmOn; uniform vec3 key; uniform sampler2D face; uniform vec4 faceAt; uniform float bend;
uniform float reach,flash,row,lampL,warm,dusk,t;
vec3 lin(vec3 f){return mix(f/12.92,pow((f+.055)/1.055,vec3(2.4)),step(.04045,f));}
float blue(vec2 u){vec3 f=lin(texture2D(film,u).rgb);return clamp((f.b-max(f.r,f.g))/(key.b-max(key.r,key.g)),0.,1.);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,win.y*k-gl_FragCoord.y)/k, q=p-vp;
  vec2 uv=vpUV+q/(sA*plate); vec2 m=vec2(1.-abs(mod(uv.x,2.)-1.),clamp(uv.y,.002,.998)); m.y=1.-m.y;
  vec3 c0=mix(texture2D(a0,m).rgb,texture2D(a1,m).rgb,mixL), c=c0;
  // how near a place in the aisle is: 0 where it ends, 1 at the edge of the picture. A lamp that goes out takes its piece of aisle with it
  vec2 e=abs(uv-vpUV)/vec2(uv.x<vpUV.x?vpUV.x:1.-vpUV.x,uv.y<vpUV.y?vpUV.y:1.-vpUV.y); e=max(e-vec2(.03),0.); float d=pow(pow(e.x*.98,3.2)+pow(e.y,3.2),1./3.2), z=1./(.12+d);
  float on=smoothstep(reach*.62-.02,reach*1.12+.05,d); float lit=(1.-on)*lampL; float fl=flash*exp(-pow((z-row)/.85,2.));
  c*=max(lit,0.)*(1.+fl*vec3(2.7,1.9,1.7));
  // her own lamp: a pool of light that stays when all others are gone
  vec2 o=(p-herAt-vec2(620.,640.)*herS)/(herS*vec2(640.,900.)); float near=exp(-dot(o,o)*1.35)*smoothstep(1.5,-.2,o.y);
  c+=c0*(pool*near*.85+dusk*vec3(.55,.8,1.));
  // she: sways as a whole, and her arm on its own, bent at the shoulder
  vec2 b=(p-herAt)/herS; vec2 foot=vec2(620.,1560.); float s=sin(herRot),g=cos(herRot); b=mat2(g,-s,s,g)*(b-foot)+foot;
  float up=smoothstep(pivot.y+50.,pivot.y-170.,b.y)*smoothstep(pivot.x+45.,pivot.x-45.,b.x), A=arm*up; s=sin(A); g=cos(A); b=mat2(g,-s,s,g)*(b-pivot)+pivot;
  vec2 hu=b/vec2(1152.,1440.),hv=hu; vec4 w=vec4(0.);
  // the smile goes: which place in the halfway face is this one? (three guesses, each better)
  if(bend>0.&&bend<1.){vec2 i=(b-faceAt.xy)/faceAt.zw; if(i.x>0.&&i.y>0.&&i.x<1.&&i.y<1.){vec2 D=vec2(0.),mm=b; for(int j=0;j<4;j++){D=texture2D(face,(mm-faceAt.xy)/faceAt.zw).xy;mm=mix(mm,b+(bend-.5)*D,j<1?1.:.7);} hu=(mm+.5*D)/vec2(1152.,1440.);hv=(mm-.5*D)/vec2(1152.,1440.);}}
  if(hu.x>0.&&hu.x<1.&&hu.y>0.&&hu.y<1.){hu.y=1.-hu.y;hv.y=1.-hv.y;vec4 w0=texture2D(h0,hu),w1=texture2D(h1,hv);w=vec4(mix(w0.rgb*w0.a,w1.rgb*w1.a,mixH),mix(w0.a,w1.a,mixH));
    if(filmOn>0.){vec2 fu=vec2(b.x/1152.,1.-b.y/1440.),fd=vec2(.9)/vec2(896.,1120.); vec3 f=lin(texture2D(film,fu).rgb);      // a film comes as it is stored; she stands before plain blue. Its colours are coarser than its light, so how much of her is in a place is the mean of four
      float q=(blue(fu+fd)+blue(fu-fd)+blue(fu+vec2(fd.x,-fd.y))+blue(fu+vec2(-fd.x,fd.y)))*.25, e=max(q,clamp((f.b-max(f.r,f.g))/(key.b-max(key.r,key.g)),0.,1.)), a=clamp((1.-q-.42)/.54,0.,1.); f=a*max(f-e*key,0.)/max(1.-e,.35); f.b=min(f.b,max(f.r,f.g)*mix(.94,.4,smoothstep(0.,.12,e))); w=mix(w,vec4(f,a),filmOn);}}
  c=c*(1.-w.a)+w.rgb*herL;
  // the party is warm, the shop is not
  float y=dot(c,vec3(.25,.65,.1)); vec3 party=pow(max(c,0.)*vec3(1.62,1.0,.52),vec3(1.12,1.16,1.12))*1.06+vec3(.085,.010,.012)*y, shop=mix(vec3(y),c,.92)*vec3(.95,1.04,.97); c=mix(shop,party,warm);
  vec2 v=(p-vp)/win; c*=1.-.42*smoothstep(.25,.85,length(v*vec2(.9,1.1)));
  c*=1.+(h12(gl_FragCoord.xy+floor(t*24.)*17.)-.5)*.16; c+=(h12(gl_FragCoord.yx+floor(t*24.)*31.)-.5)*.006;
  gl_FragColor=vec4(max(c,0.),1.);
  #include <colorspace_fragment>
}`;

export async function makeBack(kit, THREE) {
  const L = []; for (const row of [['l-aisle-1.webp', 'l-aisle-1.webp', 'l-aisle-2.webp', 'l-aisle-3.webp'], ['l-her-0.webp', 'l-her-1.webp', 'l-her-2.webp', 'l-her-3.webp']]) { const R = []; for (const n of row) { R.push(await kit.texture(n)); await kit.breathe(); } L.push(R); }      // one at a time: the scene before this one is playing
  L[1].push(await kit.texture('l-gone-0.webp'));                             // the same picture of her, without the smile
  for (const x of L[0]) x.wrapS = THREE.ClampToEdgeWrapping;
  const v = (x = 0, y = 0) => ({ value: new THREE.Vector2(x, y) }), n = (x = 0) => ({ value: x });
  const U = { win: v(), k: n(1), a0: n(L[0][3]), a1: n(L[0][3]), h0: n(L[1][3]), h1: n(L[1][3]), film: n(null), mixL: n(), mixH: n(), vp: v(), vpUV: v(PLATE.vu, PLATE.vv), plate: v(PLATE.w, PLATE.h), sA: n(1), herAt: v(), herS: n(1), herRot: n(), arm: n(), herL: n(1), pool: n(), pivot: v(...HER.pivot), filmOn: n(), face: n(faceMap(THREE)), faceAt: { value: new THREE.Vector4(FACE.x, FACE.y, FACE.w, FACE.h) }, bend: n(), key: { value: new THREE.Vector3(.0091, .0513, .6724) }, reach: n(2), flash: n(), row: n(2), lampL: n(1), warm: n(1), dusk: n(.02), t: n() };
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS, depthTest: false, depthWrite: false, toneMapped: false });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = -100;
  // a sharp picture that is not loaded yet is stood in for by the next softer one
  const here = (row, i) => { while (i < 3 && !row[i].userData.here) i++; return row[i]; };
  const two = (row, f, a, b, x) => { const i = Math.min(2, Math.floor(f)); U[a].value = here(row, i); U[b].value = here(row, i + 1); U[x].value = Math.min(1, f - i); };
  // the sharpness lies on her: the shelves in front of her and behind her stay a little soft
  return { mesh, U, focus(f, gone = 0) { two(L[0], Math.max(f, 1), 'a0', 'a1', 'mixL'); two(L[1], f, 'h0', 'h1', 'mixH');
    if (f <= 0) { U.h1.value = L[1][4].userData.here ? L[1][4] : U.h0.value; U.mixH.value = Math.max(0, Math.min(1, (gone - .3) / .62)); } U.bend.value = f <= 0 && L[1][4].userData.here ? gone : 0; } };
}
