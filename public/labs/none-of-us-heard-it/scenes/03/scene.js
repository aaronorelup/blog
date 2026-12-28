// Song 03, The Bridge at Half Step. You lie in the river under the old bridge and look up: boards, cracks, and the soles of a whole wedding.
// One metre is one unit. The camera looks along -z, x runs along the bridge, y across it. The underside of the boards lies at z = -D.
export const arrives = 'own';
const D = 2.4, TH = .055, SKY = -D - .62, TAU = Math.PI * 2, CHANGE = 10.2;
//            sole       long  lane place   lane 0: the band, 1: the groom's people (upper), 2: the bride's (lower)
const WHO = [['uncle', .58, 0, 1.75], ['tuba', .64, 0, .75], ['drummer', .54, 0, 2.75], ['horn', .53, 0, 3.75],
  ['groom', .53, 1, 2], ['father', .58, 1, 0], ['sister', .47, 1, 3], ['cousin', .52, 1, 1], ['boy', .36, 1, 4],
  ['mother', .47, 2, 2], ['brother', .58, 2, 3], ['grandma', .44, 2, 4], ['aunt', .50, 2, 0], ['bride', .55, 2, 1]];
const BOY = 8, BRIDE = 13, TUBA = 1;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, x) => a + (b - a) * x, smooth = (a, b, x) => { const q = clamp((x - a) / (b - a)); return q * q * (3 - 2 * q); };
const frac = (x) => x - Math.floor(x), rnd = (a, b = 0) => frac(Math.sin(a * 127.1 + b * 311.7 + 17.3) * 43758.5453);
const upTo = (L, t, get) => { let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; if (get(L[m]) <= t) a = m + 1; else b = m; } return a; };

const GL = {
  noise: `float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}`,
  // light that the water throws up onto the wood: restless lines, or, when the bridge sings long enough, one still and perfect figure (uOrder 1)
  figure: `uniform float uT,uHum,uOrder;uniform vec2 uMid;
float figure(vec2 w){vec2 p=w-uMid;float r=1.-uOrder;p+=r*.085*vec2(sin(w.y*4.7+uT*1.1)+sin(w.x*3.1-uT*.7),cos(w.x*4.3-uT*.9)+sin(w.y*5.9+uT*1.3));
float s=0.;for(int j=0;j<6;j++){float a=float(j)*.5235988;s+=cos(dot(p,vec2(cos(a),sin(a)))*mix(13.,17.,uOrder)+r*uT*(.5+.19*float(j)));}
return s/6.;}
float lines(vec2 w){float f=figure(w);return mix(pow(max(0.,1.-abs(f-.04)*3.4),5.),1./(1.+pow((f-.16)*15.,2.)),uOrder);}`,
  shade: `uniform sampler2D uShade;uniform float uDark;
vec4 shadeAt(vec2 w){return texture2D(uShade,vec2(w.x/8.4+.5,w.y/3.2+.5));}`,
};

export default async function scene({ root, kit, size, safe, song, signal }) {
  const [N, M] = await Promise.all([kit.notes(), kit.json('media/moves.json')]);
  const { THREE, renderer } = await kit.three(); renderer.autoClear = false; renderer.setClearColor(0, 0);
  const plainTexture = async (f) => { const t = await kit.texture(f); t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; };
  const [boards, sky, earth] = await Promise.all(['boards.webp', 'sky.webp', 'earth.webp'].map(plainTexture)); earth.wrapS = earth.wrapT = THREE.MirroredRepeatWrapping;
  boards.wrapS = boards.wrapT = sky.wrapS = sky.wrapT = THREE.MirroredRepeatWrapping;
  const soles = await kit.sheet('soles'), things = await kit.sheet('things'); for (const s of [soles, things]) { s.texture.colorSpace = THREE.NoColorSpace; s.texture.needsUpdate = true; }
  const before = kit.before(); before.texture.colorSpace = THREE.NoColorSpace; before.texture.needsUpdate = true;
  const doc = root.ownerDocument;

  // ---- what the kit's sheets do not hold: dust, splinters, nails, grains, and the names, painted here ----
  const cells = {}, inkCanvas = doc.createElement('canvas'); inkCanvas.width = 1024; inkCanvas.height = 384;
  paintInk(inkCanvas, cells); const ink = new THREE.CanvasTexture(inkCanvas); ink.colorSpace = THREE.NoColorSpace; ink.anisotropy = 4;

  // ---- the graphics side ----
  const U = { uT: { value: 0 }, uHum: { value: 0 }, uOrder: { value: 0 }, uMid: { value: new THREE.Vector2() }, uShade: { value: null }, uDark: { value: 0 }, uSun: { value: new THREE.Vector2(.5, .3) }, uDay: { value: 1 }, uSkyTint: { value: new THREE.Vector3(1, 1, 1) }, uGlow: { value: new THREE.Vector3(1, .9, .58) }, uArr: { value: 1 }, uGold: { value: 0 }, uBank: { value: 9 } };
  const camera = new THREE.PerspectiveCamera(); camera.matrixAutoUpdate = false;
  const world = new THREE.Scene(), shades = new THREE.Scene(), post = new THREE.Scene(), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const OVER = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, transparent: true, depthTest: false, depthWrite: false };
  const quad = (g) => { g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
  const trash = []; const keep = (x) => (trash.push(x), x);

  class Many {                                                      // many flat pictures in one draw call. alpha of the target = how much sky light is left there
    constructor(max, map, order, { lit = 0, into = world, frag } = {}) {
      const g = keep(quad(new THREE.InstancedBufferGeometry())); this.a = {}; this.max = max; this.n = 0;
      for (const k of ['iA', 'iB', 'iC', 'iD']) { const b = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); this.a[k] = b; }
      const m = keep(new THREE.ShaderMaterial({ ...OVER, side: THREE.DoubleSide, uniforms: { ...U, uMap: { value: map } }, defines: lit ? { LIT: 1 } : {},
        vertexShader: `attribute vec4 iA,iB,iC,iD;varying vec2 vUv;varying vec4 vB,vD;varying vec2 vW;varying vec4 vC;varying float vR;
void main(){vec2 p=position.xy*iB.xy;float c=cos(iA.w),s=sin(iA.w);vec3 w=vec3(iA.xy+vec2(c*p.x-s*p.y,s*p.x+c*p.y),iA.z);vUv=iC.xy+(position.xy+.5)*iC.zw;vC=iC;vB=iB;vD=iD;vW=w.xy;vR=iA.w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
        fragmentShader: `uniform sampler2D uMap;varying vec2 vUv;varying vec4 vB,vD,vC;varying vec2 vW;varying float vR;${GL.noise}${GL.figure}${GL.shade}
void main(){${frag ?? `vec4 c=texture2D(uMap,vUv);float a=c.a*vB.w;if(a<.004)discard;vec3 col=c.rgb*vD.rgb;
#ifdef LIT
 vec4 s=shadeAt(vW);float day=(1.-.6*clamp(s.r,0.,1.))*(1.-.7*s.b)*(1.-.85*uDark);vec2 d=vec2(cos(-vR),sin(-vR))*.5;float rim=c.a*(1.-texture2D(uMap,vUv+vec2(d.x*.02*vC.z,.05*vC.w)).a);
 col*=vB.z*(.66+.34*day)*(.80+1.25*lines(vW)*(.40+.8*uHum));col+=vec3(1.,.70,.28)*(rim*.75*day+s.g*.9*c.rgb);
#else
 col*=vB.z;
#endif

#ifdef LIT
 col*=1.-.35*s.b;
#endif
gl_FragColor=vec4(col*a,a*(1.-vD.a));`}}` }));
      this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = order; into.add(this.mesh); this.g = g;
    }
    clear() { this.n = 0; }
    // where it is, how it is turned, how big, uv [u, v, width, height], brightness, alpha, colour, add 1 = light instead of paint
    put(x, y, z, r, w, h, uv, bright = 1, alpha = 1, cr = 1, cg = 1, cb = 1, add = 0) {
      if (this.n >= this.max || alpha <= .003) return; const i = 4 * this.n++, { iA, iB, iC, iD } = this.a;
      iA.array[i] = x; iA.array[i + 1] = y; iA.array[i + 2] = z; iA.array[i + 3] = r; iB.array[i] = w; iB.array[i + 1] = h; iB.array[i + 2] = bright; iB.array[i + 3] = alpha;
      iC.array[i] = uv[0]; iC.array[i + 1] = uv[1]; iC.array[i + 2] = uv[2]; iC.array[i + 3] = uv[3]; iD.array[i] = cr; iD.array[i + 1] = cg; iD.array[i + 2] = cb; iD.array[i + 3] = add;
    }
    done() { this.g.instanceCount = this.n; this.mesh.visible = this.n > 0; for (const k in this.a) { const b = this.a[k]; b.clearUpdateRanges?.(); b.needsUpdate = true; } }
  }
  const on = (sheet, n) => { const q = sheet.at(n), J = sheet.size ??= sheetSize(sheet); return { uv: [q.x / J[0], 1 - (q.y + q.h) / J[1], q.w / J[0], q.h / J[1]], ratio: q.h / q.w }; };
  const sizes = { soles: (await kit.json('media/soles.json')).size, things: (await kit.json('media/things.json')).size }; function sheetSize(s) { return s === soles ? sizes.soles : sizes.things; }
  const SOLE = WHO.map((w) => on(soles, w[0])), T3 = Object.fromEntries(things.names.map((n) => [n, on(things, n)]));

  // the sky, far above
  { const g = keep(new THREE.PlaneGeometry(22, 14)), m = keep(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { ...U, uSky: { value: sky }, uBefore: { value: before.texture }, uCam: { value: camera.position }, uWideSky: U.uWideSky = { value: 1 }, uRes: { value: new THREE.Vector2() } },
      vertexShader: `varying vec2 vW;void main(){vW=position.xy;gl_Position=projectionMatrix*viewMatrix*vec4(position.xy,${SKY.toFixed(3)},1.);}`,
      fragmentShader: `uniform sampler2D uSky,uBefore;uniform float uWideSky;uniform vec2 uSun,uRes;uniform vec3 uCam;uniform float uDay,uArr;uniform vec3 uSkyTint,uGlow;varying vec2 vW;${GL.figure}${GL.shade}
void main(){vec3 c=texture2D(uSky,(vW-uSun)/(vec2(5.1,2.87)*uWideSky)+vec2(.54,.59)).rgb*uSkyTint;float r=length((vW-uSun)*vec2(.8,1.));float sun=exp(-r*r*1.5);
 c*=mix(vec3(.78,.74,.80),vec3(1.),uDay*.6);c=mix(c,c*uGlow*1.25+uGlow*vec3(.30,.19,.04),.55*exp(-r*r*1.5));c=mix(c,uGlow,.55*pow(sun,2.6));
 vec2 p=uCam.xy+(vW-uCam.xy)*${((D + .2) / (D + .62)).toFixed(4)};vec4 s=shadeAt(p);float l=(1.-.74*clamp(s.r,0.,1.))*(1.-.86*s.b)*(1.-.965*uDark);
 c=mix(c*vec3(.20,.13,.12),c,l)*(1.-.62*s.b);vec3 old=texture2D(uBefore,gl_FragCoord.xy/uRes).rgb;
 float open=smoothstep(0.,.35,uArr*2.6-r*.55);vec3 o=mix(old,vec3(1.,.93,.7),smoothstep(0.,.5,open)*step(open,.999)*.8);
 gl_FragColor=vec4(mix(o,c,open),open*l*(.30+.70*sun)*uDay);}` })); const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 0; world.add(q); U.res = m.uniforms.uRes; }

  const far = new Many(12, things.texture, 1, { lit: 1 }), feet = new Many(40, soles.texture, 2, { lit: 1 });
  const names = new Many(10, ink, 3, { frag: `float a=texture2D(uMap,vUv).a;float n=noise(vUv*vec2(150.,60.))*.6+noise(vUv*vec2(400.,150.))*.4;a*=smoothstep(vB.z-.22,vB.z+.10,n*.9+.05)*vB.w;if(a<.01)discard;vec4 s=shadeAt(vW);vec3 col=vD.rgb*(.75+.5*lines(vW)*uHum);gl_FragColor=vec4(col*a,a);` });
  const looks = new Many(4, things.texture, 4);

  // the boards: one box each, seen from below, so its underside and the two sides that stand in the crack
  const PL = layBoards(), plankG = keep(new THREE.InstancedBufferGeometry()), PA = {};
  { const p = [], k = [], ix = []; const face = (v, f) => { const b = p.length / 3; for (const c of v) { p.push(...c); k.push(f); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    face([[-.5, -.5, -1], [-.5, .5, -1], [-.5, .5, 0], [-.5, -.5, 0]], 1); face([[.5, -.5, -1], [.5, .5, -1], [.5, .5, 0], [.5, -.5, 0]], 2); face([[-.5, -.5, 0], [.5, -.5, 0], [.5, .5, 0], [-.5, .5, 0]], 0);
    plankG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); plankG.setAttribute('face', new THREE.BufferAttribute(new Float32Array(k), 1)); plankG.setIndex(ix);
    for (const q of ['iP', 'iQ', 'iR']) { PA[q] = new THREE.InstancedBufferAttribute(new Float32Array(PL.length * 4), 4); PA[q].setUsage(THREE.DynamicDrawUsage); plankG.setAttribute(q, PA[q]); }
    const m = keep(new THREE.ShaderMaterial({ ...OVER, side: THREE.DoubleSide, uniforms: { ...U, uMap: { value: boards } },
      vertexShader: `attribute float face;attribute vec4 iP,iQ,iR;varying vec2 vUv,vW,vIn;varying float vF,vL,vWide;
void main(){vec3 p=position*vec3(iP.w,iQ.x,${TH.toFixed(3)});float c=cos(iQ.y),s=sin(iQ.y);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);c=cos(iQ.w);s=sin(iQ.w);p=vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);c=cos(iQ.z);s=sin(iQ.z);p=vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);
vec3 w=p+iP.xyz;vIn=position.xy+.5;vUv=vec2(iR.x+(face>.5?.5+position.z*.3:position.x+.5)/7.,.5+position.y*iR.y+iR.z);vW=w.xy;vF=face;vL=iR.w;vWide=iP.w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `uniform sampler2D uMap;uniform vec2 uSun;uniform vec3 uGlow;uniform float uDay,uArr;varying vec2 vUv,vW,vIn;varying float vF,vL,vWide;${GL.figure}${GL.shade}
void main(){vec3 c=texture2D(uMap,vUv).rgb;vec4 s=shadeAt(vW);float day=(1.-.70*clamp(s.r,0.,1.))*(1.-.88*s.b)*(1.-.95*uDark)*uDay*mix(.45,1.,uArr);vec3 col;
 if(vF<.5){float e=min(vIn.x,1.-vIn.x)*vWide;float near=exp(-e/.0085),wide=exp(-e/.035);col=c*vec3(.44,.37,.40)*vL;col+=c*lines(vW)*vec3(1.35,1.05,.68)*(.42+1.5*uHum)*mix(1.,1.5,uOrder)*mix(.5,1.,uArr);
  col+=(uGlow*vec3(1.,.62,.28)*near*.55+c*uGlow*vec3(1.3,.83,.60)*wide*.9)*day;col+=c*vec3(3.4,2.0,.55)*s.g;}
 else{float to=clamp(.55+.55*(vF<1.5?1.:-1.)*sign(1.)*(vW.x-uSun.x)*.6,.25,1.);col=c*.35+(c*vec3(2.1,1.5,1.12)+vec3(.42,.255,.12))*uGlow*day*to;}
 col*=1.-.42*s.b;gl_FragColor=vec4(col,1.);}` })); const q = new THREE.Mesh(plankG, m); q.frustumCulled = false; q.renderOrder = 6; world.add(q); }

  let bank;
  // two logs carry the boards
  const logs = [0, 1].map((i) => { const g = keep(new THREE.PlaneGeometry(1, 1, 1, 1)), m = keep(new THREE.ShaderMaterial({ ...OVER, uniforms: { ...U, uMap: { value: boards }, uAt: { value: new THREE.Vector4() } },
      vertexShader: `uniform vec4 uAt;varying vec2 vUv,vW;void main(){vUv=uv;vec3 w=vec3(position.x*12.+uAt.x,position.y*uAt.w+uAt.y+.012*sin(position.x*31.),uAt.z);vW=w.xy;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `uniform sampler2D uMap;varying vec2 vUv,vW;${GL.figure}${GL.shade}
void main(){float y=vUv.y*2.-1.;float n=sqrt(max(0.,1.-y*y));vec3 c=texture2D(uMap,vec2((${i}.+2.+asin(y)*.30+.5)/7.,vW.x*.42+${i}.37)).rgb;vec4 s=shadeAt(vW);float day=(1.-.6*s.r)*(1.-.95*uDark);
 vec3 col=c*(.22+.42*n)+c*lines(vW+vec2(0.,y*.05))*vec3(1.3,1.,.65)*(.35+1.3*uHum)*n+c*vec3(1.6,.9,.4)*pow(1.-n,2.)*day+c*vec3(2.6,1.5,.4)*s.g*n;float a=smoothstep(1.,.965,abs(y));gl_FragColor=vec4(col*a,a);}` }));
    const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 7; world.add(q); return m.uniforms.uAt.value; });

  // the other bank: earth, seen from below its edge. It only comes into the picture when they have crossed
  { const g = keep(new THREE.PlaneGeometry(5, 8)), m = keep(new THREE.ShaderMaterial({ ...OVER, uniforms: { ...U, uMap: { value: earth } },
      vertexShader: `uniform float uBank;varying vec2 vW;void main(){vec3 w=vec3(position.x+uBank+2.3,position.y,${(-D + .03).toFixed(3)});vW=w.xy;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `uniform sampler2D uMap;uniform float uBank;uniform vec3 uGlow;varying vec2 vW;${GL.noise}${GL.figure}${GL.shade}
void main(){float x=vW.x-uBank-.11*noise(vec2(3.,vW.y*4.1))-.035*noise(vec2(8.,vW.y*19.))+.08;float a=smoothstep(0.,.008,x);if(a<.01)discard;vec3 c=texture2D(uMap,vec2(vW.x-uBank,vW.y)*.62+.5).rgb;vec4 s=shadeAt(vW);
 vec3 col=c*vec3(.62,.58,.60)+c*lines(vW)*vec3(1.3,1.05,.7)*(.35+1.3*uHum)+c*uGlow*1.5*exp(-x/.05)+c*vec3(2.6,1.6,.5)*s.g;gl_FragColor=vec4(col*a,a);}` })); const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 7.5; world.add(q); bank = q; }

  const near = new Many(40, things.texture, 8, { lit: 1 }), bits = new Many(620, ink, 9), dim = new Many(24, ink, 0, { into: shades, frag: `float a=texture2D(uMap,vUv).a*vB.w;gl_FragColor=vec4(vD.rgb*a,0.);` });
  Object.assign(dim.mesh.material, { blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor });

  // ---- after the picture: light through the cracks, then the water between your eyes and all of it ----
  const target = (w, h, o = {}) => { const t = keep(new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, ...o })); t.texture.colorSpace = THREE.NoColorSpace; return t; };
  const RT = { all: target(size.px, size.py), low: target(8, 8), ray: target(8, 8), rays: target(8, 8), shade: target(256, 96) }; U.uShade.value = RT.shade.texture;
  const full = (frag, uniforms) => { const m = keep(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { ...U, ...uniforms }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy*2.,0.,1.);}', fragmentShader: 'varying vec2 vUv;' + frag })); const q = new THREE.Mesh(planeG, m); q.frustumCulled = false; q.visible = false; post.add(q); return { q, m, u: m.uniforms }; };
  const planeG = keep(new THREE.PlaneGeometry(1, 1)), sunAt = { value: new THREE.Vector2(.5, .5) };
  const pLow = full('uniform sampler2D uA;uniform vec2 uPx;void main(){vec4 a=texture2D(uA,vUv+uPx*vec2(-1,-1)),b=texture2D(uA,vUv+uPx*vec2(1,-1)),c=texture2D(uA,vUv+uPx*vec2(-1,1)),d=texture2D(uA,vUv+uPx*vec2(1,1));gl_FragColor=(a+b+c+d)*.25;}', { uA: { value: RT.all.texture }, uPx: { value: new THREE.Vector2() } });
  const ray = (from, first) => full(`uniform sampler2D uA;uniform vec2 uSunAt;void main(){vec3 s=vec3(0.);float k=1.,n=0.;for(int i=0;i<7;i++){vec2 q=mix(vUv,uSunAt,float(i)*${first ? '.0145' : '.1015'}*.62)+vec2(uSunAt.y-vUv.y,vUv.x-uSunAt.x)*${first ? '(float(i)-3.)*.006' : '(mod(float(i),2.)*2.-1.)*float(i)*.010'};vec4 c=texture2D(uA,q);s+=${first ? 'c.rgb*c.rgb*c.a' : 'c.rgb'}*k;n+=k;k*=${first ? '.99' : '.80'};}gl_FragColor=vec4(s/n,1.);}`, { uA: { value: from }, uSunAt: sunAt });
  const pRay1 = ray(RT.low.texture, 1), pRay2 = ray(RT.ray.texture, 0);
  const RINGS = 10, rings = Array.from({ length: RINGS }, () => new THREE.Vector4());
  const pEnd = full(`uniform sampler2D uA,uLow,uRays;uniform float uT,uHum,uOrder,uBlur,uFx,uShiver,uDark,uDay,uWide;uniform vec4 uRing[${RINGS}];uniform vec2 uEye;uniform float uLift;
${GL.noise}void main(){vec2 p=vec2((vUv.x-.5)*uWide,vUv.y-.5);vec2 o=.0011*vec2(sin(p.y*15.+uT*1.1)+sin(p.x*9.-uT*.8+p.y*6.),cos(p.x*13.-uT*.9)+sin(p.y*11.+uT*1.4));float glint=0.;
 vec2 d=p-uEye;float r=length(d)+1e-4;vec2 dir=d/r;float sh=sin(r*34.-uT*9.)*cos(uT*11.96);o+=uShiver*(dir*sh*.0075+.0040*vec2(sin(p.y*27.+uT*13.+p.x*5.),sin(p.x*23.-uT*15.)));glint+=uShiver*pow(max(0.,sh),6.)*.10;
 for(int i=0;i<${RINGS};i++){vec4 q=uRing[i];if(q.w<=0.)continue;vec2 e=p-q.xy;float l=length(e)+1e-4,f=l-q.z*.42;float w=exp(-f*f*1500./(1.+q.z*3.))*q.w*exp(-q.z*1.5);o+=e/l*w*.018*cos(f*70.);glint+=w*.34*smoothstep(-.02,.012,f);}
 vec2 uv=vUv+vec2(o.x/uWide,o.y)*uFx;float c=(uShiver*.0010+.0004)*uFx;vec4 g=texture2D(uA,uv);vec3 col=vec3(texture2D(uA,uv+vec2(c,0.)).r,g.g,texture2D(uA,uv-vec2(c,0.)).b);
 col=mix(col,texture2D(uLow,uv).rgb,uBlur);vec3 ry=texture2D(uRays,vUv+vec2(o.x/uWide,o.y)*1.5).rgb;col+=ry*vec3(1.10,.82,.46)*.95*uFx*(1.-col*.82);
 col+=vec3(.95,.93,.75)*glint*uFx;vec2 e=(vUv-vec2(.5,.5+uLift))*vec2(1.86,1.95);float v=length(e*vec2(1.,.92))+.030*sin(atan(e.y,e.x)*7.+uT*.9)+.018*sin(atan(e.y,e.x)*17.-uT*1.7)+uShiver*.05*sin(atan(e.y,e.x)*11.+uT*8.);float edge=smoothstep(.80,1.32,v);
 vec3 deep=mix(col*vec3(.34,.62,.62),vec3(.012,.085,.092),.62)+vec3(.10,.20,.17)*pow(max(0.,sin(v*31.-uT*.8+sin(p.x*5.+uT*.5)*1.3)),9.)*.35;col=mix(col,deep,edge*.96*uFx);
 float grain=noise(vUv*vec2(uWide,1.)*520.)-.5;col*=1.+.05*grain*uFx;col=mix(col,col*col*(3.-2.*col),.32*uFx);gl_FragColor=vec4(col,1.);}`,
    { uA: { value: RT.all.texture }, uLow: { value: RT.low.texture }, uRays: { value: RT.rays.texture }, uBlur: { value: 0 }, uFx: { value: 1 }, uShiver: { value: 0 }, uWide: { value: 2 }, uRing: { value: rings }, uEye: { value: new THREE.Vector2() }, uLift: { value: 0 } });

  // ---- the walk, worked out once for this window: where every foot of all 14 is put down ----
  let V, W;                                                         // V: what the window shows. W: the walk
  const S = Object.fromEntries(N.sections.map(([t, n]) => [n, t])), END = N.length ?? 200.5, FOUR = M.four, FALL = S.FT - 1.25, DOWN = 1.27;
  const stepsOf = M.steps.map((l) => { const o = []; for (let i = 0; i < l.length; i += 3) o.push({ t: l[i] / 1000, v: l[i + 1] / 100, earth: l[i + 2] }); return o; });
  const M40 = (L, t) => { const x = clamp(t * M.rate, 0, L.length - 1.001), i = Math.floor(x); return mix(L[i], L[i + 1], x - i); }, swing = (t) => M40(M.swing, t) / 740, hum = (t) => M40(M.hum, t) / 100;

  function fit() {
    const tall = size.w < size.h * .8, hw = tall ? 1.02 : .575, bar = size.w < 900 ? 240 : size.w < 1900 ? 136 : 172, sh = size.h - bar;
    const s = Math.min(sh / (2 * hw + (tall ? .5 : .24)), size.w / (tall ? 1.75 : 2.3)); V = { tall, hw, s, half: size.w / 2 / s, lane: hw * .53 };
    V.P = Math.max(V.half * 3.1, tall ? 3.6 : 5); V.bank = V.half + .74; U.uBank.value = V.bank; U.uWideSky.value = tall ? 1.55 : 1; V.pitch = Math.min(.78, (2 * V.half - .3) / 5);
    W = walk(V); const lw = Math.ceil(size.px / 4), lh = Math.ceil(size.py / 4); RT.all.setSize(size.px, size.py); for (const k of ['low', 'ray', 'rays']) RT[k].setSize(lw, lh); pLow.u.uPx.value.set(1 / size.px, 1 / size.py); U.res.value.set(size.px, size.py);
  }

  function walk(V) {
    const { P, half } = V, K = (rows) => (t) => { let i = 1; while (i < rows.length - 1 && rows[i][0] < t) i++; const [a, x] = rows[i - 1], [b, y] = rows[i]; return mix(x, y, clamp((t - a) / (b - a))); };
    //                    A1 in, A1   B1   A2   C    A3   B2   K    F
    const speed = [[1.2, .40, .50, .34, .16, .42, .55, .34, .20], [1.2, .46, .55, .38, .28, .48, .6, .30, .62], [1.2, .36, .45, .30, .30, .38, .5, .42, .36]], order = ['A1', 'A1b', 'B1', 'A2', 'C', 'A3', 'B2', 'K', 'F', 'M'], at = (n) => (n === 'A1b' ? S.A1 + 3.4 : S[n]);
    const lanes = [0, 1, 2].map((g) => {
      let x = -half - .5 - 2 * V.P / 5; const rows = [[S.A1, x]]; for (let i = 0; i < speed[g].length; i++) rows.push([at(order[i + 1]), x += speed[g][i] * (at(order[i + 1]) - at(order[i]))]);
      const a = rows[2][1], b = rows.at(-1)[1], goal = Math.max(1, Math.round((b) / P)) * P; for (let i = 3; i < rows.length; i++) rows[i][1] = a + (rows[i][1] - a) * (goal - a) / (b - a);
      const c = goal, w = [.05, .30, [.52, .44, .48][g]], n = Math.max(1, Math.round((.05 * (S.X - S.W) + .3 * (S.FT - S.X) + w[2] * (S.BE - S.FT)) / P)) * P;
      rows.push([S.W, c], [S.X, c + n * .06], [S.FT, c + n * .38], [S.BE - 2, c + n], [S.OB, c + n], [END + 1, c + n]); return K(rows);
    });
    const pitch = K([[0, P / 5], [S.K, P / 5], [S.F + 9, mix(P / 5, V.pitch, .6)], [S.M - 1.5, V.pitch], [S.X, V.pitch], [S.FT, P / 5], [S.FT + 6, P / 5], [S.BE - 2, V.pitch], [END + 1, V.pitch]]);
    return WHO.map(([, long, g, k], w) => {
      const L = stepsOf[w], first = L.findIndex((s) => s.earth), off = first < 0 ? 1e9 : L[first].t, out = [];
      const drift = (t) => .16 * Math.sin(t * .23 + w * 2.1) * (1 - smooth(S.K, S.F + 8, t)) + .55 * (rnd(w, 5) - .5) * 2 * Math.sin(Math.PI * clamp((t - S.FT) / (S.BE - S.FT - 2)));
      const goal = (t) => { let x = lanes[g](t) + (k - 2) * pitch(t) + drift(t); if (w === 0 && t < 30) x = Math.max(x, mix(-half * .62, half * .30, clamp(t / 4.2))); return x; };
      const x0 = goal(S.OB), n0 = Math.max(0, Math.floor((x0 + P / 2) / P)), at0 = x0 - n0 * P, go = off - (V.bank - .10 - at0) / .95;
      let x = goal(0) - .1;
      for (let i = 0; i < L.length; i++) {
        const s = L[i]; if (w === BOY && s.t > S.END - .5) { const n = n0; if (!out.back) { out.back = 1; const p = V.hole2 + n * P; [[1.62, 1.25, 1], [1.30, .92, -1], [.98, .60, 1], [.66, .28, -1]].forEach(([dt, dx, side]) => out.push({ t: S.END - dt, v: 0, earth: 0, x: p + dx, y: .06 + side * .10, r: Math.PI + side * .12, run: 1 })); } out.push({ ...s, x: V.hole2 + n * P - .10 + .02 * (i % 2), y: .06 + (i % 2 ? .075 : -.075) * V.lane / .33, r: Math.PI + (i % 2 ? .12 : -.12), jump: 1 }); continue; }
        const leaving = s.t > go, want = (leaving ? goal(S.OB) + 1.0 * (s.t - go) : goal(s.t)) + .09, m = leaving ? .72 : s.t < 14 ? .64 : .5, dx = clamp(want - x, -.10, m); x += dx;
        const pin = w === BRIDE && ((s.t > S.M - .1 && s.t < S.W + .3) || (s.t > S.BE + 3 && s.t < S.OB - .4)); if (pin) x = V.hole1 + Math.round((x - V.hole1) / P) * P - .05;
        const side = i % 2 ? 1 : -1, sub = V.pitch < .6 ? (k % 2 ? .13 : -.13) : 0, yl = [0, 1, -1][g] * V.lane + sub + (w === BRIDE ? .045 : 0);
        out.push({ ...s, x: x + (pin ? 0 : Math.abs(dx) < .12 ? side * .022 : 0), y: yl + side * (.098 + .014 * rnd(i, w)) + .03 * Math.sin(i * 1.3 + w), r: side * .10 + .16 * (rnd(i, w + 40) - .5) });
      }
      return { L: out, off, n0 };
    });
  }
  // the boards over the whole length, always the same: middle, width, crack, which painted board, how long
  function layBoards() {
    const o = []; let x = -5.2, i = 0; const R = kit.random(33);
    while (x < 5.2) { const w = .118 * (.80 + .42 * R()), gap = .072 + .062 * R(); o.push({ x: x + w / 2, w, u: Math.floor(R() * 7) / 7, v: (R() - .5) * .12, flip: R() < .5 ? -1 : 1, top: .02 + .075 * R(), low: .02 + .075 * R(), r: (R() - .5) * .022, dim: .82 + .34 * R(), roll: 0, i: i++ }); x += w + gap; }
    return o;
  }
  const PX = PL.map((p) => p.x);
  const byX = (x) => { let b = 0; for (let i = 1; i < PL.length; i++) if (Math.abs(PL[i].x - x) < Math.abs(PL[b].x - x)) b = i; return b; };
  function holes() { // the wide place under the bride, where a board has always been missing, and the board that will fall
    PL.forEach((p, i) => (p.x = PX[i]));
    const a = byX(-V.pitch), b = byX(V.tall ? V.pitch : V.pitch * .98); V.gone = a; V.falls = b; V.hole1 = PL[a].x; V.hole2 = PL[b].x; const e = V.tall ? .02 : .035; PL[a - 1].x -= e; PL[a + 1].x += e; PL[a - 2].x -= e * .5; PL[a + 2].x += e * .5;
  }
  const all = []; function flatten() { all.length = 0; W.forEach((p, w) => p.L.forEach((s, i) => { if (!s.earth) all.push({ t: s.t, v: s.v, w, i, x: s.x, y: s.y }); })); all.sort((a, b) => a.t - b.t); }
  const wrap = (w, x, t) => { const n = t > S.OB ? W[w].n0 : Math.max(0, Math.floor((x - (V.fx ?? 0) + V.P / 2) / V.P)); return n * V.P; };
  const walkerX = (w, t) => { const L = W[w].L, i = Math.max(0, upTo(L, t, (s) => s.t) - 1), a = L[i], b = L[i + 1] ?? a, x = mix(a.x, b.x, smooth(a.t, Math.max(a.t + .01, b.t), t)); V.fx = 0; return x - wrap(w, x, t); };
  const rebuild = () => { fit(); holes(); W = walk(V); flatten(); };
  rebuild();

  // the colour of the day: from which second, the sky, the light in the cracks
  const S0 = (n) => S[n], MOOD = [['alone', 0, [.62, .74, .98], [1, .80, .56]], ['A1', 6, [.92, .95, 1.02], [1, .88, .55]], ['B1', 0, [1, 1, 1], [1, .92, .62]], ['C', 1, [1.02, .92, .80], [1, .78, .42]], ['A3', 2, [1, 1, 1], [1, .90, .58]], ['K', 3, [1, 1, 1], [1, .92, .60]], ['M', -1, [1.04, .93, .86], [1, .84, .46]], ['H', 1.5, [.72, .92, 1.0], [1, .90, .66]], ['W', 6, [.80, 1.0, .98], [.98, .95, .68]], ['X', 1, [1.02, .84, .72], [1, .74, .38]], ['FT', -2, [1.05, .64, .52], [1, .58, .28]], ['FT', 3, [.78, .84, .95], [1, .86, .66]], ['BE', 4, [.42, .50, .86], [1, .74, .42]], ['OB', 0, [.50, .60, .95], [1, .80, .50]], ['Z', 3, [.93, .95, 1.03], [1, .86, .54]], ['END', 9, [.90, .92, 1.0], [1, .85, .52]]];
  // the other list of times: which beat brings which board, at the arrival
  const beats = N.beats, dz = new Float32Array(PL.length), tilt = new Float32Array(PL.length), lit = new Float32Array(PL.length), here = new Float32Array(PL.length), fly = new Float32Array(PL.length);
  const rank = (() => { const R = kit.random(7), a = PL.map((_, i) => [R(), i]).sort((p, q) => p[0] - q[0]), r = []; a.forEach(([, i], k) => (r[i] = k / PL.length)); return r; })();
  const pitchOf = (p, a, b) => clamp((p - a) / (b - a));

  function draw(f) {
    const t = f.t, sf = f.safe ?? safe; U.uT.value = t; U.uBank.value = V.bank = V.half + .74 + 1.3 * f.inside * (1 - smooth(S.OB - 1, S.OB + 1.6, t));
    // ---- where you look: closer or further, and at what ----
    const T0 = t - f.enter * CHANGE, coming = f.enter < 1, h = hum(t), sw = swing(t), stomp = FOUR.reduce((a, q) => a + (t >= q ? Math.exp(-(t - q) / .20) : 0), 0);
    const look = (rows) => { let i = 1; while (i < rows.length - 1 && rows[i][0] < t) i++; const [a, x, y, z] = rows[i - 1], [b, X, Y, Z] = rows[i], q = smooth(a, b, t); return [mix(x, X, q), mix(y, Y, q), mix(z, Z, q)]; };
    const k2 = V.tall ? .5 : 1, Z = (z) => 1 + (z - 1) * k2, nestX = V.nestX = Math.min(mix(V.half, Math.min(V.half, sf.w / 2 / V.s), f.inside) - (V.tall ? .17 : .24), Math.max(V.half * .50, V.hole2 + (V.tall ? .30 : .54))), bx = V.hole1, by = -V.lane;
    const tubaWalk = walkerX(TUBA, t), tubaX = clamp(tubaWalk, -V.half * .55, V.half * .55);
    let [fx, fy, zoom] = look([[0, -.35, 0, Z(1.55)], [3.2, -.05, 0, Z(1.40)], [6.2, 0, 0, 1], [S.B1 - .6, 0, 0, 1], [S.B1 + 1.4, -.30, 0, Z(1.22)], [S.A2 - .4, .35, 0, Z(1.22)], [S.A2 + 2.2, nestX * .74, .25, Z(1.55)], [S.C - 1.6, nestX * .66, .24, Z(1.50)], [S.C + .6, 0, -.02, Z(1.32)], [S.A3 - .8, .1, -.02, Z(1.40)], [S.A3 + 1.8, 0, 0, 1], [S.B2 - .5, 0, 0, 1], [S.B2 + 1, -.42, 0, Z(1.30)], [S.K - .4, .42, 0, Z(1.30)], [S.K + 1.8, nestX * .74, .25, Z(1.50)], [S.F - .5, nestX * .66, .24, Z(1.44)], [S.F + 1.2, 0, 0, 1], [S.M - .2, 0, 0, 1], [S.H, 0, 0, Z(1.07)], [S.H + 3.0, bx * .95, by * .62, Z(1.60)], [S.W + .5, bx * .95, by * .62, Z(1.68)], [S.W + 5.2, 0, 0, 1.02], [S.X, 0, 0, 1], [S.X + 10, V.hole2 * .3, 0, Z(1.14)], [S.FT + .6, 0, 0, 1], [S.FT + 9, .15, 0, Z(1.10)], [S.BE, 0, 0, Z(1.05)], [S.BE + 14, bx * .55, by * .30, Z(1.30)], [S.OB - 1, bx * .3, by * .15, Z(1.22)], [S.OB + 1.2, 0, 0, 1.03], [S.Z + .5, V.bank - (V.tall ? .72 : .50) * V.half, 0, 1], [S.Z + 12, V.bank - (V.tall ? .78 : .56) * V.half, 0, Z(1.12)], [S.END - 2.6, V.bank - (V.tall ? .86 : .74) * V.half, .02, Z(1.16)], [S.END + 2.4, V.hole2 * .93, .02, Z(1.70)], [S.END + 5.0, V.hole2 * .93, .02, Z(1.74)], [S.END + 7.8, mix(V.hole2, nestX, V.tall ? .3 : .42), .10, Z(1.36)], [END, mix(V.hole2, nestX, V.tall ? .3 : .42), .10, Z(1.34)]]);
    if (t > S.C && t < S.A3) fx += tubaX * .55 * smooth(S.C, S.C + 1.6, t) * (1 - smooth(S.A3 - 1.4, S.A3, t)); V.fx = fx;
    zoom *= 1 + .035 * stomp;
    const cx = sf.x + sf.w / 2, cy = sf.y + sf.h / 2, sIn = f.inside > .5 && V.tall ? Math.min(V.s, sf.h / (2 * V.hw + .3)) : V.s, F = sIn * D, dist = D / zoom, n = .05, [ox, oy] = [(f.pointer?.[0] ?? 0) * .10, (f.pointer?.[1] ?? 0) * -.06];
    // blows: the four landings and, while it arrives, every board that lands
    let shake = 0; const lastFall = FALL + DOWN; if (t > lastFall && t < lastFall + 1) shake += Math.exp(-(t - lastFall) / .18) * .9;
    shake += stomp * .5;
    let landed = 0;
    // ---- the boards ----
    dz.fill(0); tilt.fill(0); lit.fill(0); here.fill(1); fly.fill(0);
    if (coming) {
      const b0 = upTo(beats, T0 + .25, (x) => x), b1 = upTo(beats, T0 + CHANGE * .72, (x) => x), nb = Math.max(4, b1 - b0 - 2), vis = PL.map((p, i) => i).filter((i) => Math.abs(PL[i].x) < V.half + .15 && i !== V.gone).sort((a, b) => rank[a] - rank[b]), place = new Map(vis.map((i, k) => [i, k / vis.length]));
      for (let i = 0; i < PL.length; i++) { const r = place.get(i) ?? rank[i], bt = beats[b0 + 2 + Math.floor(r * nb)] ?? T0 + 1 + r * 6, a = t - bt; if (a < -.17) here[i] = 0; else if (a < 0) { const q = 1 + a / .17; fly[i] = -1.9 * (1 - q * q); here[i] = 1; } else { dz[i] += .075 * Math.exp(-a / .10) * Math.cos(a * 42); tilt[i] += .10 * Math.exp(-a / .16) * Math.sin(a * 34) * (i % 2 ? 1 : -1); lit[i] += Math.exp(-a / .16); if (a < .5) { shake += Math.exp(-a / .09) * .34; landed = Math.max(landed, Math.exp(-a / .2)); } } }
      V.logs = [beats[b0], beats[b0 + 1]];
    } else V.logs = null;
    const camX = fx + ox + shake * .010 * Math.sin(t * 91), camY = fy + oy + shake * .014 * Math.sin(t * 77 + 1), camZ = D * (1 / zoom - 1);
    camera.position.set(camX, camY, camZ * -1 - 0); camera.position.z = -(D - dist); camera.updateMatrix(); camera.updateMatrixWorld(true);
    camera.projectionMatrix.makePerspective((-cx / F - ox / dist) * n, ((size.w - cx) / F - ox / dist) * n, (cy / F - oy / dist) * n, (-(size.h - cy) / F - oy / dist) * n, n, 40); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    const i0 = upTo(all, t - .7, (s) => s.t), i1 = upTo(all, t, (s) => s.t);
    for (let i = i0; i < i1; i++) { const s = all[i], a = t - s.t, x = s.x - wrap(s.w, s.x, t), k = Math.min(1.3, s.v); for (let j = 0; j < PL.length; j++) { const d = Math.abs(PL[j].x - x); if (d < .24) { const q = k * (1 - d / .30); dz[j] += q * .034 * Math.exp(-a / .11) * Math.cos(a * 36); tilt[j] += (PL[j].x > x ? -1 : 1) * q * .035 * Math.exp(-a / .12); lit[j] += q * .5 * Math.exp(-a / .10); } } }
    // the horns: each note lifts the nails of one board
    const hop = V.hop ??= new Float32Array(PL.length); hop.fill(0);
    { const L = N.parts.horns, a = upTo(L, t - .32, (x) => x[0]), b = upTo(L, t, (x) => x[0]), c = byX(camX), span = Math.min(8, Math.round(V.half / zoom / .23)); for (let i = a; i < b; i++) { const [q, , p, v] = L[i], j = clamp(c + ((p * 7 + 3 * (N.bar(q) % 5)) % (2 * span + 1)) - span, 0, PL.length - 1), g = t - q; hop[j] = Math.max(hop[j], (.45 + .55 * v) * Math.sin(Math.min(1, g / .17) * Math.PI) * (g < .17 ? 1 : 0) + .16 * Math.exp(-g / .1) * (g >= .17 ? 1 : 0)); } }
    const swg = clamp(sw, -1, 1), P4 = PA.iP.array, Q4 = PA.iQ.array, R4 = PA.iR.array; let np = 0;
    const bulge = (x) => Math.cos(clamp(x / (V.half + 1.4), -1, 1) * 1.5);
    const boardZ = (j) => -D + dz[j] + fly[j] + swg * .13 * bulge(PL[j].x);
    for (let j = 0; j < PL.length; j++) {
      if (j === V.gone || !here[j] || PL[j].x > V.bank + .12) continue; const p = PL[j]; let z = boardZ(j), x = p.x, y = (p.top - p.low) / 2, turn = p.r, over = 0, L = 2 * V.hw + p.top + p.low, roll = tilt[j] + swg * .10 * Math.sin(p.x * 2.2);
      if (j === V.falls) { const a = t - FALL; if (t > S.X + 5 && a < 0) { const q = smooth(S.X + 5, FALL, t); roll += .16 * q * Math.sin(t * 12) * (.3 + Math.abs(swg)); turn += .05 * q * Math.sin(t * 7); z += .05 * q; } if (a >= 0) { if (a > DOWN) continue; const q = a / DOWN, e = q * q; z = mix(z, camera.position.z - .34, e); x = mix(x, camera.position.x + .04, e ** .8); y = mix(y, camera.position.y + .02, e); over = .55 * Math.sin(q * 2.6); roll += q * q * .9; turn += q * 1.25; } }
      const i = 4 * np++; P4[i] = x; P4[i + 1] = y; P4[i + 2] = z; P4[i + 3] = p.w; Q4[i] = L; Q4[i + 1] = roll; Q4[i + 2] = turn; Q4[i + 3] = over; R4[i] = p.u; R4[i + 1] = p.flip * .46; R4[i + 2] = p.v * .3; R4[i + 3] = p.dim * (1 + .35 * lit[j]);
    }
    plankG.instanceCount = np; for (const k in PA) PA[k].needsUpdate = true;
    const logUp = (i) => (V.logs ? smooth(V.logs[i] - .15, V.logs[i], t) : 1), beamY = V.hw * .915;
    logs.forEach((q, i) => q.set(0, (i ? -1 : 1) * (beamY + (1 - logUp(i)) * 2.2), -D + .10 + swg * .11, .105));

    // ---- the shoes ----
    feet.clear(); names.clear(); dim.clear(); bits.clear(); far.clear(); near.clear(); looks.clear();
    const up = [], down = [], shown = coming ? smooth(.27, .29, f.enter) : 1, tiptoe = t > S.W && t < C8() ? 1 : 0;
    const worn = upTo(W[BRIDE].L, t, (s) => s.t);
    for (let w = 0; w < 14; w++) {
      const L = W[w].L, i = upTo(L, t, (s) => s.t) - 1; if (t > S.Z + 4 && w !== BOY) continue; if (w === BOY && t > S.END + 1.3) continue; if (w === BOY && t > S.Z + 4 && t < S.END - 1.62) continue;
      const boyBack = w === BOY && t > S.END - .66, here2 = [], body = [0, 0, 0];
      for (const par of [0, 1]) {
        let j = i; if (j >= 0 && (j & 1) !== par) j--; const a = L[j] ?? null, b = L[(a ? j : par) + (a ? 2 : 0)] ?? null; if (!a && !b) continue;
        const s = a ?? { ...b, x: b.x - .5, t: b.t - 1 }; let x = s.x, y = s.y, r = s.r, z = 0;
        if (b) { const span = boyBack ? .62 : Math.min(.34, Math.max(.16, (b.t - s.t) * .62)), q = clamp((t - (b.t - span)) / span); if (q > 0) { const e = q * q * (3 - 2 * q); x = mix(s.x, b.x, e); y = mix(s.y, b.y, e); r = mix(s.r, b.r, e); z = Math.sin(Math.PI * Math.min(1, q * 1.04)) * (boyBack ? .55 : t > FOUR[0] - .4 && t < FOUR[3] ? .30 : clamp(.10 + .20 * Math.abs(b.x - s.x), .10, .20)); if (q > .985) z = 0; } }
        here2.push({ x, y, r, z, par, age: a ? t - s.t : 9, v: s.v }); body[0] += x / 2; body[1] += y / 2; body[2] = Math.max(body[2], z);
      }
      if (!here2.length) continue; if (here2.length === 1) { body[0] *= 2; body[1] *= 2; }
      const off = wrap(w, body[0], t), long = WHO[w][1], X = body[0] - off; if (Math.abs(X) > V.half * 1.9 + .6) continue;
      let ok = 1; if (coming) { const from = .20 + .045 * ((w * 5) % 14); ok = smooth(from, from + .012, f.enter); }
      if (ok > 0) dim.put(X, body[1] + .02, 0, 0, 1.02, .95, cells.soft, 1, ok * (.62 + .25 * stomp) * (w === BOY ? .6 : 1) * (1 - body[2] * .8), 1, 0, 0);
      for (const q of here2) { const press = q.z ? 0 : Math.exp(-q.age / .10) * .05; (q.z ? up : down).push({ w, x: q.x - off, y: q.y, z: -D - TH - .012 - q.z + swg * .13 * bulge(q.x - off), r: q.r, lift: q.z, par: q.par, long: long * (1 + press) * (V.tall ? .94 : 1), ok }); }
    }
    up.sort((a, b) => a.z - b.z);
    const hers = (q) => q.w === BRIDE; for (const q of [...up.filter((q) => !hers(q)), ...down.filter((q) => !hers(q)), ...up.filter(hers), ...down.filter(hers)]) { const c = SOLE[q.w], s = q.par ? 1 : -1, tip = tiptoe && !q.lift ? .97 : 1, br = q.lift ? mix(1.02, .74, clamp(q.lift / .2)) : 1.06; feet.put(q.x, q.y, q.z, q.r, q.long, q.long * c.ratio * tip * -s, s > 0 ? [c.uv[0], c.uv[1], c.uv[2], c.uv[3]] : c.uv, br, q.ok);
      if (q.w === BRIDE) { const cs = Math.cos(q.r), sn = Math.sin(q.r); for (let k = 0; k < 2; k++) { const id = q.par * 2 + k, gone = [118, 210, 296, 9e9][[0, 2, 1, 3][id]], wear = id === 3 ? .02 + .10 * worn / 384 : clamp(1 - (gone - worn) / (id === 1 ? 7 : 95), .02, 1.05), ux = .124 * q.long, uy = ((k ? -.044 : .054) + (q.par ? .012 : -.004)) * q.long; names.put(q.x + cs * ux - sn * uy, q.y + sn * ux + cs * uy, q.z + .001, q.r, q.long * .41, q.long * .41 * .25, cells['name' + id], wear, q.ok * (q.lift ? .75 : 1), .16, .10, .22); } } }

    // ---- tuba: a round shadow that swells with every note, over the man who carries it ----
    { const q = N.last('tuba', t), x = t > S.OB ? 9 : tubaWalk, v = q ? q.v * Math.exp(-Math.max(0, q.age - q.d) / .10) * (.72 + .28 * Math.exp(-q.age / .12)) : 0; const X = Math.abs(x) < V.half * .9 ? x : clamp(x, -V.half * .75, V.half * .75); if (v > .02 && t > S.OB + 5) { const R = .55 + .55 * v; dim.put(V.bank - .02 - .10 * v, .02, 0, 0, R, R, cells.disc, 1, .95 * v, 0, 0, 1); } else if (v > .02 && t < S.OB + 5) { const R = (.52 + .30 * v + .26 * Math.exp(-q.age / .14)) * (1 + .10 * (1 - pitchOf(q.pitch, 30, 55))); dim.put(X, .02, 0, 0, R, R, cells.disc, 1, Math.min(1, 1.15 * v) * shown, 0, 0, 1); } }

    // ---- two trumpets lean over the two edges of the bridge while they play ----
    const bells = [['trumpet-1', 1, -.42, 60, 84], ['trumpet-2', -1, .52, 56, 80]].map(([p, side, at, lo, hi], i) => {
      const q = N.last(p, t), nx = N.next(p, t), out = Math.max(nx ? smooth(.55, .10, nx.wait) : 0, q ? 1 - smooth(.35, .95, q.age - q.d) : 0), hit = q ? q.v * Math.exp(-q.age / .13) : 0, hold = q && q.age < q.d + .04 ? 1 : 0, pt = q ? pitchOf(q.pitch, lo, hi) : .5;
      const over = t > S.OB + 5, x = over ? V.bank + .10 - out * (.42 + .14 * pt) - .04 * hit : (at + .26 * Math.sin(t * .31 + i * 2)) * Math.min(1, V.half / 1.6) + .05 * Math.sin(t * 5.98 + i), y = over ? side * (V.hw + .02) * .52 + .06 * Math.sin(t * .8 + i) : side * (V.hw - .16 + out * (.13 + .09 * pt) + .025 * hit), R = .30 * (1 + .20 * hit + .04 * hold);
      if (out > .01) { far.put(x, y, -D - .20, .35 * Math.sin(t * .8 + i), R, R * T3.bell.ratio, T3.bell.uv, 1.05 + .5 * hit, shown); dim.put(x, y - side * .16, 0, 0, .95 + .5 * hit, .8 + .3 * hit, cells.soft, 1, (.10 * hold + .75 * hit) * shown, 0, 1, 0); bits.put(x - .06, y + .07, -D - .1, t * .6, .34 * hit + .001, .34 * hit + .001, cells.star, 1, hit, 1, .92, .6, 1); }
      return { x, y, hit }; });

    // ---- whistles: the parent swallow crosses the sky ----
    { const L = N.parts.whistle, a = upTo(L, t - 1.5, (x) => x[0]), b = upTo(L, t + .15, (x) => x[0]); if (b > a && t > S.A1 - 1.5 || (b > a && t < S.A1)) { let i = b - 1, s = L[i][0]; while (i > 0 && s - L[i - 1][0] < 1.2) s = L[--i][0]; const g = (t - s) / 2.1, q = i, dir = q % 2 ? 1 : -1; if (g > -.1 && g < 1.1) { const x = dir * mix(-V.half - .5, V.half + .5, g), y = (q % 3 - 1) * V.hw * .95 + .22 * Math.sin(g * 5 + q); far.put(x, y, -D - .55, dir * (.10 + .25 * Math.cos(g * 5 + q)), -dir * .50, .50 * T3.swallow.ratio * (.86 + .22 * Math.sin(t * 30)), T3.swallow.uv, .95, shown); } } }

    // ---- the other bank: grass over its edge, their shadows dancing on it, crumbs at every step ----
    if ((bank.visible = t > S.OB - 1)) {
      const E = V.bank, step = N.hit('earth', t, .09), g = T3.grass; for (let k = 0; k < 22; k++) { const y = (k - 10.5) * .125 + .06 * rnd(k, 1), h = .40 + .24 * rnd(k, 2), wd = h / g.ratio, m = k % 2 ? 1 : -1, sway = .07 * Math.sin(t * 1.3 + k * 1.7) + .05 * Math.sin(t * 2.9 + k) + (t > S.Z - 3 ? .14 * step * m : 0), a = Math.PI / 2 + m * .42 + (rnd(k, 3) - .5) * .5 + sway, lx = m * .46 * wd, ly = -.5 * h, cs = Math.cos(a), sn = Math.sin(a); near.put(E + .17 + .10 * rnd(k, 4) - (lx * cs - ly * sn), y - (lx * sn + ly * cs), -D + .05 + .01 * (k % 3), a, wd * m, h, g.uv, .74 + .40 * rnd(k, 5), 1); }
      // the dance goes on up there: every shoe swings out over the edge and lands on its own step, then the grass has it again
      if (t > S.OB && t < S.END + .5) for (let w = 0; w < 14; w++) { const L = W[w].L, i = upTo(L, t, (q) => q.t) - 1, at = ((w * 5 + 3) % 14 - 6.5) / 6.5 * V.hw * 1.16, long = WHO[w][1], c = SOLE[w]; if (w === BOY && t > S.END - 2) continue;
        for (const par of [0, 1]) { let j = i; if (j >= 0 && (j & 1) !== par) j--; const a = L[j], b = L[Math.max(j, par - 2) + 2], out = Math.max(a?.earth ? Math.exp(-Math.max(0, t - a.t - .05) / .20) : 0, b?.earth && !b.run && !b.jump ? smooth(b.t - .16, b.t, t) : 0); if (out < .02) continue; const m = par ? 1 : -1, reach = out * (.22 + long * (.56 + .40 * rnd(j, w))); feet.put(E + .04 + long * .5 - reach, at + m * .10 + .03 * Math.sin(j * 1.7), -D - TH - .02 - .10 * (1 - out), Math.PI + m * (.10 + .22 * (1 - out)) + (rnd(j, w + 9) - .5) * .3, long, long * c.ratio * m, c.uv, 1.10, 1); } }
      if (t > S.OB + 2) { const L = N.parts.earth; for (let i = upTo(L, t - 1.1, (x) => x[0]); i < L.length && L[i][0] <= t; i++) { const a = t - L[i][0], v = L[i][3], y = (rnd(i, 1) * 2 - 1) * V.hw * 1.1, z = -D + .02 + .30 * a + 1.05 * a * a; if (z < -.4) bits.put(E - .02 - .10 * rnd(i, 2) - a * .12, y, z, i + a * 5, .012 + .016 * rnd(i, 3), .012 + .012 * rnd(i, 4), cells.grain, 1, smooth(1.1, .6, a), .42, .24, .12, 0); if (a < .4) dim.put(E - .05, (i % 7 - 3) * .24, 0, 0, .52, .52, cells.soft, 1, .50 * v * Math.exp(-a / .14) * smooth(0, .03, a), 1, 0, 0); } }
    }

    // ---- the nest under the upper log; the clarinet opens the beaks ----
    { const w = V.tall ? .40 : .38, y = beamY - .155, z = -D + .155 + swg * .11, u = V.logs ? smooth(V.logs[0] + 2, V.logs[0] + 3, t) : 1, L = N.parts.clarinet, q = N.last('clarinet', t), playing = q && q.age < q.d + .5, nx = N.next('clarinet', t);
      near.put(nestX, y, z, 0, w, w * T3.nest.ratio, T3.nest.uv, 1.1, u);
      for (const k of [1, 2, 0, 3]) { const mine = q && Math.floor(pitchOf(q.pitch, 58, 90) * 3.99) === k, open = mine && q.age < Math.max(.09, q.d) ? 1 : 0, eager = playing || (nx && nx.wait < .8) ? 1 : t > S.END + 2 ? smooth(2, 3.5, t - S.END - .3 * k) : 0, up = eager * .022 + open * .030 + (eager * .006 + .004) * Math.sin(t * (playing ? 9 : 1.7) + k * 2), c = open ? T3['chick-open'] : T3['chick-shut'], cw = w * (.40 + .05 * open); near.put(nestX + (k - 1.5) * w * .19, y + w * (.170 - .016 * Math.abs(k - 1.5)) + up, z + .004 + .001 * (k % 3), (1.5 - k) * .10 + .07 * Math.sin(t * 3 + k), cw, cw * c.ratio, c.uv, 1.10 + .25 * open, u); }
      { const F = T3['nest-front']; near.put(nestX, y - w * (T3.nest.ratio - F.ratio) / 2, z, 0, w, w * F.ratio, F.uv, 1.1, u); } }

    // ---- nails ----
    for (let j = 0; j < PL.length; j++) { if (j === V.gone || !here[j] || PL[j].x > V.bank || (V.logs && t < V.logs[1])) continue; if (Math.abs(PL[j].x - camX) > V.half / zoom * 1.9 + .3) continue; for (let k = 0; k < 4; k++) { const p = PL[j], sy = k < 2 ? 1 : -1, sx = k % 2 ? .27 : -.27, fallAt = S.X + 4.2 + k * 1.55, a = t - fallAt; let z = boardZ(j) + .012 + hop[j] * .30, r = .030 * (1 + hop[j] * .25), rot = j, x = p.x + sx * p.w, y = sy * (beamY - .125); if (k < 2 && !coming && Math.abs(x - nestX) < (V.tall ? .19 : .18)) continue;
        if (j === V.falls && a > 0) { if (a > 1.2 || t > FALL) continue; z += 1.5 * a * a; rot += a * 9; x += a * .10 * (k - 1.5); bits.put(x, y, z, rot, .030, .105, cells.nail, .9, 1); continue; }
        bits.put(x, y, z, rot, r, r, cells.head, .8 + 1.5 * hop[j], shown); if (hop[j] > .12) bits.put(x, y, z + .004, .4 + j, .16 * hop[j], .16 * hop[j], cells.star, 1, hop[j] * .95, 1, .84, .5, 1); } }

    // ---- what falls: dust from the heavy stick and from every step, splinters from the switch, wheat from the clapping hands ----
    const grav = (a) => .30 * a + 1.05 * a * a, seen = V.half / zoom * 1.25;
    const gapAt = (q) => { const c = byX(camX + (q * 2 - 1) * seen), p = PL[Math.min(c, PL.length - 2)], n2 = PL[Math.min(c + 1, PL.length - 1)]; return (p.x + p.w / 2 + n2.x - n2.w / 2) / 2; };
    if (!coming || f.enter > .42) {
      let L = N.parts['tapan-heavy']; for (let i = upTo(L, t - 1.7, (x) => x[0]); i < L.length && L[i][0] <= t; i++) { const a = t - L[i][0], v = L[i][3]; for (let k = 0; k < 16; k++) { const x = gapAt(rnd(i, k)), y = (rnd(i, k + 50) * 2 - 1) * V.hw * .92; if (k < 9) { const e = Math.exp(-a / .55) * smooth(0, .05, a) * v; bits.put(x + a * .05, y, -D + .03 + a * .5, rnd(i, k) * 6, .16 + a * .42, .24 + a * .40, cells.puff, 1, e * .50, 1, .80, .50, .55); } const z = -D + .02 + grav(a) * (.8 + .5 * rnd(i, k + 9)); if (z < -.35) { const s = .008 + .014 * rnd(i, k + 70) ** 2; bits.put(x + (rnd(i, k + 20) - .5) * .20 * a, y + (rnd(i, k + 30) - .5) * .2 * a, z, k + a * 3, s, s, cells.grain, 1.1, (1 - smooth(1.1, 1.6, a)) * v, 1, .84, .55, .35); } } }
      L = N.parts['tapan-switch']; for (let i = upTo(L, t - .95, (x) => x[0]); i < L.length && L[i][0] <= t; i++) { const a = t - L[i][0], v = L[i][3], x = gapAt(rnd(i, 3)); for (let k = 0; k < 3; k++) { const y = (rnd(i, 60) * 2 - 1) * V.hw * .8 + (k - 1) * .03, z = -D + .03 + grav(a) * (1.1 + .4 * rnd(i, k + 11)); bits.put(x + (rnd(i, k + 21) - .5) * 1.1 * a, y + (rnd(i, k + 31) - .5) * 1.1 * a, z, rnd(i, k) * 6 + a * (8 + 9 * rnd(i, k + 5)), .062 * (.5 + v), .011, cells.splint, 1.25, smooth(.95, .5, a) * clamp(.35 + v), 1, .86, .5, .1); } }
      for (let i = upTo(all, t - 1.1, (s) => s.t); i < i1; i++) { const s = all[i], a = t - s.t; if (s.v < .3) continue; const x = s.x - wrap(s.w, s.x, t); for (let k = 0; k < 2; k++) { const z = -D + .02 + grav(a) * (.7 + .5 * rnd(i, k)), r = .006 + .010 * rnd(i, k + 3); if (z < -.5) bits.put(x + (rnd(i, k + 4) - .5) * .5, s.y + (rnd(i, k + 5) - .5) * .2, z, i, r, r, cells.grain, 1, smooth(1.1, .5, a) * .9, 1, .82, .5, .3); } }
    }
    for (const q of rings) q.set(0, 0, 0, 0); let nr = 0; const ring = (x, y, a, v) => { if (nr < RINGS && a >= 0 && v > .01) rings[nr++].set(x, y, a, v); }, wide = size.w / size.h;
    { const L = N.parts.hands, hits = []; for (let i = upTo(L, t - 2.6, (x) => x[0]); i < L.length && L[i][0] <= t; i++) { const a = t - L[i][0], dur = 1.05, fl = Math.min(1, a / dur), x = V.bank - .05 - fl * (.35 + 1.5 * rnd(i, 1)), y = (rnd(i, 2) * 2 - 1) * V.hw * (.5 + .6 * fl); if (i % 2 === 0) for (let k = 0; k < 2; k++) { const q = a / dur; if (q < 1) { const z = mix(-D, -.68, q * q * .85 + .15 * q); bits.put(x + k * .03, y + k * .05, z, i + a * 6 + k, .036, .018, cells.wheat, 1.05, smooth(0, .05, a) * smooth(1, .88, q), 1, .9, .6, .05); } } if (i % 2 === 0 && a > dur) hits.push([x, y, a - dur, L[i][3]]); }
      for (const [x, y, a, v] of hits.slice(-6)) ring((x - camX) * D / .42 * sIn / size.h * .28 + (cx - size.w / 2) / size.h, (y - camY) * .9 + (size.h / 2 - cy) / size.h, a, .55 * v); }
    const mid = [(cx - size.w / 2) / size.h, (size.h / 2 - cy) / size.h];
    for (const q of FOUR) if (t >= q && t < q + 2.2) ring(mid[0], mid[1], (t - q) * 1.35, .9);
    if (t > lastFall && t < lastFall + 4) for (let k = 0; k < 3; k++) ring(mid[0] + .12, mid[1], t - lastFall - k * .16, 1.9 - k * .4);
    if (t > S.H + .63 && t < S.H + 4) ring(mid[0], mid[1], (t - S.H - .63) * .9, 1.2);
    if (t > S.END && t < S.END + 4) for (let k = 0; k < 2; k++) ring(mid[0], mid[1], t - S.END - k * .2, 1.1);

    // ---- the boy, who came back to see what is under the bridge ----
    { const a = t - (S.END + 1.35); if (a > 0) { const q = smooth(0, .8, a), l = a - 3.5, c = l > 0 ? T3['boy-laughs'] : T3.boy, s = .46 * (1 + (l > 0 ? .07 * Math.exp(-l * 5) : 0)), ha = l > 0 ? Math.exp(-l * .45) * Math.abs(Math.sin(l * 10.5)) : 0; looks.put(V.hole2 + (1 - q) * .42, .05 + .015 * Math.sin(t * 2.2) + .022 * ha, -D - .16, .10 * Math.sin(t * 1.4) + (1 - q) * .5 + (l > 0 ? .05 * Math.sin(l * 5.25) * Math.exp(-l * .45) : 0), s, s * c.ratio, c.uv, 1.15, 1); dim.put(V.hole2, .03, 0, 0, .7, .7, cells.soft, 1, .35 * q, 1, 0, 0); } }

    for (const m of [feet, names, dim, bits, far, near, looks]) m.done();

    // ---- light and water ----
    const day = smooth(S.OB, S.Z + 5, t), sx = mix(-.55, .85, t / END) * Math.min(1, V.half / 1.9), sy = mix(.10, .22, day);
    U.uSun.value.set(sx, sy); U.uDay.value = mix(.92, 1.04, day) + .05 * bells[0].hit; U.uDark.value = clamp(FOUR.reduce((a, q) => Math.max(a, t >= q ? 1 - smooth(.16, .44, t - q) : 0), 0)) * smooth(-.01, .02, t - FOUR[0]);
    { const rows = MOOD, k = Math.max(1, Math.min(rows.length - 1, rows.findIndex((q) => S0(q[0]) + q[1] > t) < 0 ? rows.length - 1 : rows.findIndex((q) => S0(q[0]) + q[1] > t))), a = rows[k - 1], b = rows[k], q = smooth(S0(a[0]) + a[1], S0(b[0]) + b[1], t); U.uSkyTint.value.set(mix(a[2][0], b[2][0], q), mix(a[2][1], b[2][1], q), mix(a[2][2], b[2][2], q)); U.uGlow.value.set(mix(a[3][0], b[3][0], q), mix(a[3][1], b[3][1], q), mix(a[3][2], b[3][2], q)); }
    const order = t > S.BE ? smooth(S.BE + 2, S.BE + 14, t) * (1 - smooth(S.OB, S.OB + 5, t)) : 0, still = smooth(S.END + .2, S.END + 4.5, t); U.uOrder.value = Math.max(order, still); U.uMid.value.set(mix(0, V.hole2, still), 0);
    U.uHum.value = clamp(h * .95 + still * .55); U.uArr.value = coming ? smooth(.70, .99, f.enter) : 1;
    const E = pEnd.u; E.uFx.value = coming ? smooth(.04, .5, f.enter) : 1; E.uShiver.value = h * (1 - .93 * U.uOrder.value) * (t > S.X ? 1.0 + .9 * smooth(S.X, S.FT, t) * (t < S.FT ? 1 : 0) : 1); E.uBlur.value = clamp((t > S.X && t < S.FT + 1 ? smooth(S.X + 2, S.FT - 1.5, t) * h * .75 : 0) + (t > lastFall - .03 ? .9 * Math.exp(-Math.max(0, t - lastFall) / .5) * (t < lastFall + 3 ? 1 : 0) : 0)) * .92;
    E.uWide.value = wide; E.uLift.value = V.tall ? .10 : .05; E.uEye.value.set(mid[0], mid[1]);
    const v3 = V.v3 ??= new THREE.Vector3(); v3.set(sx, sy, SKY).applyMatrix4(camera.matrixWorldInverse.copy(camera.matrixWorld).invert()).applyMatrix4(camera.projectionMatrix); sunAt.value.set(v3.x * .5 + .5, v3.y * .5 + .5);

    pass(RT.shade, shades, flatShade); pass(RT.all, world, camera);
    for (const [p, to] of [[pLow, RT.low], [pRay1, RT.ray], [pRay2, RT.rays], [pEnd, null]]) { p.q.visible = true; pass(to, post, flat); p.q.visible = false; }
  }
  const flatShade = new THREE.OrthographicCamera(-4.2, 4.2, 1.6, -1.6, -1, 1), C8 = () => N.bars[Math.min(N.bars.length - 1, N.bar(S.W + .01) + 8)];
  function pass(to, scene, cam) { renderer.setRenderTarget(to); if (to === RT.shade) renderer.clear(); renderer.render(scene, cam); }
  // the shaders before the first picture: otherwise it waits for them and stops the scene that is playing
  for (const [to, s, c] of [[RT.shade, shades, flatShade], [RT.all, world, camera], [RT.low, post, flat], [null, post, flat]]) { renderer.setRenderTarget(to); await renderer.compileAsync(s, c); }
  const all3 = [pLow, pRay1, pRay2, pEnd]; draw({ t: 30, enter: 1, inside: 0, safe, pointer: [0, 0] }); all3.forEach((p) => (p.q.visible = true)); await kit.warm(renderer, world, camera, RT.all); await kit.warm(renderer, post, flat, null); all3.forEach((p) => (p.q.visible = false));
  return { draw, size: rebuild, end() { for (const x of trash) x.dispose(); ink.dispose(); } };
}

// ---- the small things, drawn: every cell white where it is thick, its colour comes later (nails, wheat and splinters bring their own) ----
function paintInk(c, cells) {
  const g = c.getContext('2d'), W = c.width, H = c.height, S = 128, cell = (n, x, y, w, h) => { cells[n] = [(x + 1) / W, 1 - (y + h - 1) / H, (w - 2) / W, (h - 2) / H]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x + w / 2, y + h / 2); }, done = () => g.restore();
  const glow = (r, stops) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); for (const [a, s] of stops) q.addColorStop(a, s); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); };
  cell('soft', 0, 0, S, S); glow(62, [[0, 'rgba(255,255,255,1)'], [.35, 'rgba(255,255,255,.80)'], [.7, 'rgba(255,255,255,.24)'], [1, 'rgba(255,255,255,0)']]); done();
  cell('disc', S, 0, S, S); glow(62, [[0, 'rgba(255,255,255,1)'], [.80, 'rgba(255,255,255,1)'], [.93, 'rgba(255,255,255,.25)'], [1, 'rgba(255,255,255,0)']]); done();
  cell('grain', 2 * S, 0, S, S); glow(60, [[0, 'rgba(255,255,255,1)'], [.45, 'rgba(255,255,255,.95)'], [.75, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,0)']]); done();
  cell('puff', 3 * S, 0, S, S); for (let i = 0; i < 26; i++) { const x = (rnd(i, 1) - .5) * 66, y = (rnd(i, 2) - .5) * 66, r = 14 + 20 * rnd(i, 3); g.save(); g.translate(x, y); glow(r, [[0, 'rgba(255,255,255,.17)'], [1, 'rgba(255,255,255,0)']]); g.restore(); } done();
  cell('star', 4 * S, 0, S, S); glow(26, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]); for (let k = 0; k < 4; k++) { g.save(); g.rotate(k * Math.PI / 2); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.moveTo(0, -5); g.quadraticCurveTo(14, 0, 60, 0); g.quadraticCurveTo(14, 0, 0, 5); g.fill(); g.restore(); } done();
  cell('head', 5 * S, 0, S, S); g.fillStyle = '#120a07'; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.fill(); g.fillStyle = '#8a5a3a'; g.beginPath(); g.arc(-2, -2, 48, 0, 7); g.fill(); g.fillStyle = '#c98f56'; g.beginPath(); g.arc(-8, 8, 32, 0, 7); g.fill(); g.fillStyle = '#ffe2a8'; g.beginPath(); g.ellipse(-16, 18, 14, 9, .6, 0, 7); g.fill(); done();
  cell('nail', 6 * S, 0, S / 2, S * 1.75); g.fillStyle = '#120a07'; g.fillRect(-11, -96, 22, 160); g.beginPath(); g.moveTo(-11, 60); g.lineTo(0, 106); g.lineTo(11, 60); g.fill(); g.fillStyle = '#a5764c'; g.fillRect(-6, -92, 12, 152); g.fillStyle = '#e8b878'; g.fillRect(-5, -92, 4, 150); g.fillStyle = '#120a07'; g.beginPath(); g.ellipse(0, -92, 28, 12, 0, 0, 7); g.fill(); g.fillStyle = '#c98f56'; g.beginPath(); g.ellipse(0, -94, 22, 7, 0, 0, 7); g.fill(); done();
  cell('wheat', 7 * S, 0, S, S / 2); { const grain = (k) => { g.beginPath(); g.moveTo(-58 * k, 2); g.bezierCurveTo(-34 * k, -30 * k, 22 * k, -30 * k, 59 * k, -3); g.bezierCurveTo(30 * k, 27 * k, -28 * k, 28 * k, -58 * k, 2); }, c = g.createLinearGradient(0, -24, 0, 24); [[0, '#fff3c0'], [.35, '#f2bf4c'], [.75, '#b87418'], [1, '#6e3d0c']].forEach(([a, q]) => c.addColorStop(a, q)); grain(1); g.fillStyle = '#2a1408'; g.fill(); g.save(); grain(.92); g.clip(); g.fillStyle = c; g.fillRect(-64, -32, 128, 64);
    for (let k = 0; k < 34; k++) { const y = (rnd(k, 71) - .5) * 44, x = (rnd(k, 72) - .5) * 80, l = 16 + 30 * rnd(k, 73); g.strokeStyle = rnd(k, 74) < .5 ? 'rgba(255,236,170,.42)' : 'rgba(96,48,8,.34)'; g.lineWidth = 1.2 + 1.8 * rnd(k, 75); g.beginPath(); g.moveTo(x - l, y * .8); g.quadraticCurveTo(x, y * 1.15, x + l, y * .7); g.stroke(); } g.strokeStyle = 'rgba(60,26,4,.85)'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(-50, 3); g.quadraticCurveTo(0, 7, 50, -2); g.stroke(); g.restore(); } done();
  cell('splint', 7 * S, S / 2, S, S / 4); g.fillStyle = '#ffe0a0'; g.beginPath(); g.moveTo(-62, 1); g.lineTo(-20, -8); g.lineTo(62, -2); g.lineTo(12, 9); g.fill(); done();
  // the names of her unmarried friends, in capitals, as somebody paints them on a sole with a brush
  const A = { M: [[0, 6, .3, 0, 2, 3.4, 3.8, 0, 4, 6]], I: [[1, 0, 1, 6]], R: [[0, 6, 0, 0, 2.6, .1, 3.5, 1.5, 2.6, 3, 0, 3.1], [1.8, 3, 3.8, 6]], A: [[0, 6, 2, 0, 4, 6], [.8, 4, 3.2, 3.9]], Z: [[0, .1, 3.8, 0, .1, 6, 4, 5.9]], O: [[2, 0, .3, 1.4, .1, 4.2, 2, 6, 3.8, 4.4, 3.8, 1.5, 2, 0]], S: [[3.7, 1, 2.2, 0, .4, .9, .8, 2.6, 3, 3.3, 3.6, 4.8, 2, 6, .1, 5.1]], T: [[0, .1, 4, 0], [2, 0, 2.1, 6]], N: [[0, 6, .1, 0, 3.7, 6, 3.9, 0]], V: [[0, 0, 2, 6, 4, 0]], E: [[3.6, 0, .1, .1, 0, 6, 3.8, 5.9], [0, 3, 3, 2.9]] };
  ['MIRA', 'ZORA', 'STANA', 'VESNA'].forEach((n, k) => { const w = 384, h = 96; cell('name' + k, (k % 2) * w, S * 1.75 + 2 + (k > 1 ? 0 : 0) + 0 * h, 0, 0); done(); const x0 = (k % 2) * w, y0 = 190 + Math.floor(k / 2) * (h + 1); cells['name' + k] = [(x0 + 1) / W, 1 - (y0 + h - 1) / H, (w - 2) / W, (h - 2) / H];
    g.save(); g.translate(x0 + 18, y0 + 16); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; const ws = [...n].map((q) => (q === 'I' ? 2 : 4)), sum = ws.reduce((a, b) => a + b, 0) + 1.7 * (n.length - 1), u = (w - 40) / sum, v = 62 / 6; let x = 0;
    [...n].forEach((q, i) => { g.lineWidth = 13 + 2 * rnd(i, k); for (const l of A[q]) { g.beginPath(); for (let j = 0; j < l.length; j += 2) { const X = (x + l[j]) * u + 2 * (rnd(i * 9 + j, k) - .5), Y = l[j + 1] * v + 3 * (rnd(i * 7 + j, k + 3) - .5); j ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); } x += ws[i] + 1.7; }); g.restore(); });
}
