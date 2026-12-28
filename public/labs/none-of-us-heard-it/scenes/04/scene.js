// 04 Blink Twice. Camera six looks at an empty shopping centre at ten past three in the night. A guard sings to it, and his shadows do everything one, two and three bars later.
// play.js: who does what and when. puppet.js: the shadows. signs.js: the words. mouth.json: his mouth, 50 times a second (make_mouth.py). README.md: how to change it
import { clamp, mix, smooth, glide, BAR, poses, QUIET, HOLD, DARK, VIEW, LAMP, LEAN, GROW, HALL_K, NEAR, walkX } from './play.js';
import { makeShadows } from './puppet.js';
import { makeLetters, FACES } from './signs.js';
export const arrives = 'own';
const W = 2048, H = 1152;                                       // everything is measured on the picture of the hall
const G = {                                                     // where things are on it
  cols: [[308, 625, 885, 1130, 1427, 1680], [306, 630, 885, 1130, 1430, 1685], [293, 648, 926, 1152, 1427, 1675]], rows: [594, 360, 137], floor: 772,
  rolls: [[392, 698, 86, 70], [228, 698, 76, 70], [900, 698, 128, 70], [1446, 690, 84, 70], [1622, 690, 82, 70], [390, 466, 90, 70], [772, 466, 60, 68], [938, 466, 92, 68], [1446, 462, 80, 72], [1618, 462, 84, 72], [226, 244, 88, 70], [390, 244, 72, 70], [940, 242, 92, 70], [1446, 240, 80, 70], [1620, 240, 84, 70]],
  shop: [900, 697, 260, 139], man: { x: 977, y: 1012, tall: 316 }, torch: [764, 978, 36], dummies: [[1070, 1, 47], [1119, -1, 53], [1199, 1, 49]], horn: [1283, 238, 74],
  left: { x: 560, y: 850, size: 745, k: .52, dir: 1, wide: .86 }, right: { x: 1490, y: 850, size: 735, k: .52, dir: -1, wide: .86 }, top: { x: 1075, y: -450, size: 790, k: .52, dir: 1, roll: Math.PI, wide: .86 },
};
// every painted pose, in heights of the guard: x = where he stands in his picture, from its middle; mouth: x from the middle, y from the top, half the width, tilt; eyes: left x y, right x y, half the width
const FACE = {
  shut: { x: -.004, mouth: [-.006, .084, .0205, 0] }, down: { x: -.004 },
  still: { x: -.004, mouth: [-.006, .084, .0205, 0], eyes: [-.028, .049, .013, .0478, .0125] }, point: { x: -.002, mouth: [-.088, .0855, .0205, 0], eyes: [-.109, .0525, -.07, .0515, .0125] }, ear: { x: .05, mouth: [-.045, .116, .0215, .28], eyes: [-.082, .075, -.041, .062, .0125] },
  shrug: { x: -.003, mouth: [-.005, .081, .021, 0], eyes: [-.027, .0525, .012, .0505, .0125] }, wide: { x: -.014, mouth: [-.017, .0868, .0205, 0], eyes: [-.037, .0525, .0015, .0505, .0125] }, bow: { x: -.011, mouth: [-.0433, .1417, .0205, 0], eyes: [-.0685, .0952, -.022, .0921, .014] },
  salute: { x: .027, mouth: [.027, .0868, .0205, 0], eyes: [.004, .055, .042, .0505, .0125] }, 'mouth-a': { x: -.004 }, 'mouth-b': { x: -.004 }, walk: { x: -.095 }, pass: { x: -.165 },
};
const glideTo = (K, t) => { let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; return K[i][1]; };
export default async function scene({ root, kit, size, safe }) {
  const [N, mouth, profile] = await Promise.all([kit.notes(), kit.json('mouth.json'), kit.json('profile.json')]);
  await Promise.all([['Caprasimo', 'caprasimo-regular'], ['Righteous', 'righteous-regular'], ['ArchivoBlack', 'archivoblack-regular'], ['Abril', 'abrilfatface-regular'], ['Oleo', 'oleoscript-bold'], ['Clock', 'sharetechmono-regular']].map(([n, f]) => kit.font(n, f + '.woff2')));
  const { THREE, renderer } = await kit.three(); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.autoClear = false;
  const hall = await kit.texture('hall.webp'); hall.wrapS = THREE.MirroredRepeatWrapping; hall.needsUpdate = true; await kit.breathe(); renderer.initTexture(hall); await kit.breathe(); const before = kit.before(), roll = await kit.texture('shutter-grey.webp');
  const him = N.lines.filter((l) => l.who !== 'tannoy'), her = N.lines.find((l) => l.who === 'tannoy'), poseAt = poses(him), letters = (await kit.breathe(), await makeLetters({ THREE, lines: him, breathe: kit.breathe })); await kit.breathe(); for (const p of letters.pages) { renderer.initTexture(p.texture); await kit.breathe(); }
  const scene = new THREE.Scene(), lens = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10), flat = new THREE.OrthographicCamera(0, 1, 0, 1, -10, 10), undo = [];
  const quad = new THREE.PlaneGeometry(1, 1), v2 = (a = 0, b = 0) => new THREE.Vector2(a, b), v3 = (a = 0, b = 0, c = 0) => new THREE.Vector3(a, b, c), v4 = (a = 0, b = 0, c = 0, d = 0) => new THREE.Vector4(a, b, c, d);
  const shadows = makeShadows({ THREE, renderer, kit, profile, W, H });

  // ---- the hall: one painting, dark blue-green where the torch does not reach, warm where it does, and the shadows cut out of the warm part
  const wall = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false,
    uniforms: { hall: { value: hall }, shad: { value: shadows.texture }, old: { value: before.texture }, roll: { value: roll }, dark: { value: v3() }, move: { value: v3() }, lamp: { value: v4(990, 440, 960, 610) }, lit: { value: 0 }, jolt: { value: v2() }, beam: { value: v4(0, 0, 160, 0) }, rat: { value: v4() }, rattle: { value: 0 },
      night: { value: 1 }, horn: { value: v4(0, 0, 90, 0) }, hornC: { value: v3(1, .3, .12) }, row: { value: v3() }, shop: { value: v4(...G.shop) }, open: { value: v4() }, slats: { value: v3() }, clock: { value: 0 } },
    vertexShader: 'varying vec2 p; void main(){ vec4 q=modelMatrix*vec4(position,1.); p=vec2(q.x,-q.y); gl_Position=projectionMatrix*viewMatrix*q; }',
    fragmentShader: `varying vec2 p; uniform sampler2D hall,shad,old,roll; uniform vec3 dark,move,row,slats; uniform vec4 lamp,beam,rat,shop,open,horn; uniform vec3 hornC; uniform vec2 jolt; uniform float lit,rattle,night,clock;
      vec3 at(vec2 q){ return texture2D(hall,vec2(q.x/${W}.,1.-clamp(q.y,1.,${H - 1}.)/${H}.)).rgb; }
      void main(){ vec2 q=p; vec2 r=abs(q-rat.xy)/rat.zw; float inR=step(max(r.x,r.y),1.); float wave=sin(q.y*.85)*rattle*inR; q.x+=wave*3.; q.y+=wave*1.2;
        vec3 a=at(q); a*=(1.+wave*.4+abs(rattle)*inR*.25)*smoothstep(1200.,1110.,p.y)*smoothstep(-90.,20.,p.y); vec3 glows=vec3(0.);
        // the escalator never stops: its steps climb in eighths
        float es=(p.y-350.); if(es>-34.&&p.x>1700.&&p.x<${W}.){ float lf=1908.+es*.37,rt=1954.+es*.345; float e=smoothstep(lf,lf+4.,p.x)*smoothstep(rt,rt-4.,p.x); float st=fract((p.y+p.x*.12)/19.+clock*3.2); a=mix(a,vec3(.035,.04,.04)+vec3(.30,.31,.27)*smoothstep(.0,.12,st)*smoothstep(.34,.2,st),e*.9); }
        // the first seconds: the picture of the song before lies in one shop, and a shutter comes down over it
        if(slats.x>0.){ vec2 io=abs(p-shop.xy)/(shop.zw*.5); if(max(io.x,io.y)<1.){ vec2 o=(p-open.xy)/open.zw; vec2 uv=vec2(o.x+.5,.5-o.y); uv=1.-abs(1.-mod(uv,2.)); vec3 was=texture2D(old,uv).rgb;
          float edge=open.y-open.w*.5+(open.w*.5+shop.w*.5+shop.y-open.y)*slats.y; float below=step(edge,p.y); vec3 st=texture2D(roll,vec2((p.x-shop.x)/shop.z+.5,clamp((edge-p.y)/shop.w,.002,.998))).rgb; st=pow(st,vec3(1.35))*1.55+.012;
          float shade=smoothstep(0.,open.w*.09,p.y-edge);
          a=mix(a,mix(st,vec3(0.),below),slats.x); glows=was*below*(.2+.8*shade)*slats.x; } }
        float l=dot(a,vec3(.3,.59,.11));
        vec2 e=p-jolt; vec2 d=(e-lamp.xy)/lamp.zw; float dl=length(d*vec2(1.,1.+.10*step(0.,d.y))); float L=smoothstep(1.06,.86,dl)*(.40+.86*exp(-dl*dl*2.6)); vec2 g=(e-vec2(${G.man.x}.,1000.))/vec2(540.,180.); L=max(L,1.05*exp(-dot(g,g)*1.1)); L*=lit;
        vec2 b=(p-beam.xy)/vec2(beam.z,beam.z*.82); float bl=length(b); float B=smoothstep(1.12,.8,bl)*(.55+.6*smoothstep(.75,.15,bl))*beam.w;
        vec2 u=(p-jolt*.6)/vec2(${W}.,${H}.); u.x+=.0022*(step(313.,p.y)*step(p.y,330.)+step(538.,p.y)*step(p.y,558.)); vec3 s=vec3(texture2D(shad,vec2(u.x-move.x,1.-u.y)).r,texture2D(shad,vec2(u.x-move.y,1.-u.y)).g,texture2D(shad,vec2(u.x,1.-u.y-move.z)).b);
        s*=step(abs(u.x-.5),.5)*step(abs(u.y-.5),.5); float fl=smoothstep(${G.floor + 95}.,${G.floor + 45}.,p.y); float S=1.-(1.-s.r*dark.x)*(1.-s.g*dark.y)*(1.-s.b*dark.z); S*=fl;
        vec3 cold=mix(vec3(l),a,.35)*vec3(.050,.112,.128)*night; float far=max(smoothstep(-20.,-380.,p.x),smoothstep(75.,-5.,${W}.-p.x)); cold*=1.-.96*smoothstep(70.,0.,min(p.x+160.,${W}.-p.x));
        vec3 warm=a*vec3(1.42,1.02,.60)*1.12; vec3 c=cold*(1.-.5*S*lit)+warm*(L*(1.-S)+B)*(1.-far);
        c+=a*vec3(1.,.62,.26)*(1.-far)*(row.x*smoothstep(130.,0.,abs(p.y-${G.rows[0]}.-40.))+row.y*smoothstep(120.,0.,abs(p.y-${G.rows[1]}.-40.))+row.z*smoothstep(110.,0.,abs(p.y-${G.rows[2]}.-40.)));
        c+=glows; vec2 hh=(p-horn.xy)/horn.z; c+=hornC*horn.w*(a+.03)*exp(-dot(hh,hh)); c=pow(clamp(c,0.,1.),vec3(.4545)); c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.010; gl_FragColor=vec4(c,1.); }` });
  const back = new THREE.Mesh(quad, wall); back.position.set(W / 2, -H / 2, -5); back.scale.set(W * 4, H * 3, 1); back.renderOrder = 0; back.frustumCulled = false; scene.add(back);

  // ---- soft lights that are added on top: the torch, the light round a sign, the glare
  const spot = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { col: { value: v3(1, .75, .42) }, a: { value: 1 }, hard: { value: 3 } }, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform vec3 col; uniform float a,hard; void main(){ float r=length(u); float g=pow(max(0.,1.-r),hard); gl_FragColor=vec4(col*g*a,1.); }' });
  const glow = (to, order) => { const m = new THREE.Mesh(quad, spot.clone()); m.renderOrder = order; m.frustumCulled = false; to.add(m); undo.push(() => m.material.dispose()); return m; };
  const put = (m, x, y, w, h = w) => { m.position.x = x; m.position.y = -y; m.scale.set(w, h, 1); };
  const torchGlow = glow(scene, 40), torchCore = glow(scene, 41);
  const cone = new THREE.Mesh(quad, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { a: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float a; void main(){ float w=mix(.03,.5,u.x); float y=abs(u.y-.5); float g=smoothstep(w,w*.35,y)*(1.-u.x)*(1.-u.x)*smoothstep(0.,.04,u.x); gl_FragColor=vec4(vec3(1.,.78,.46)*g*a,1.); }' })); cone.renderOrder = 24; cone.frustumCulled = false; scene.add(cone);

  // ---- the letters
  const POOL = 44, letterMat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { map: { value: null }, cut: { value: v4() }, ends: { value: v3(1, 1, 1) }, on: { value: v3() }, col: { value: v3() }, off: { value: 0 }, paint: { value: 0 } },
    vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform sampler2D map; uniform vec4 cut; uniform vec3 ends,on,col; uniform float off,paint; void main(){ vec4 t=texture2D(map,cut.xy+u*cut.zw); float o=u.x<ends.x?on.x:(u.x<ends.y?on.y:on.z); float r=t.r;
      vec3 bright=mix(col*1.08,vec3(1.,.97,.9),clamp(.20+(o-1.)*.9,.12,.8)); vec3 lit=bright*r*min(1.25,o*1.15); float ed=smoothstep(0.,.07,min(u.x,1.-u.x))*smoothstep(0.,.12,min(u.y,1.-u.y)); vec3 halo=col*col*pow(t.g,1.5)*min(1.3,o)*1.15*(1.-r)*ed; vec3 dull=mix(col*.34+.06,vec3(.62,.60,.52),paint)*r*off; float cover=r*max(off*.85,min(1.,o)); vec2 b=(u-.5)*2.; float br=max(0.,1.-dot(b,b)); halo+=col*br*br*.16*min(1.,o)*(1.-r); gl_FragColor=vec4(pow(lit+dull*(1.-min(1.,o)),vec3(.6))+halo,cover); }` });
  const pool = Array.from({ length: POOL }, () => { const m = new THREE.Mesh(quad, letterMat.clone()); m.material.uniforms = THREE.UniformsUtils.clone(letterMat.uniforms); m.renderOrder = 20; m.frustumCulled = false; m.visible = false; scene.add(m); undo.push(() => m.material.dispose()); return m; });

  // ---- the guard
  const people = await kit.sheet('guard').catch(() => null);
  // his mouth is painted shut in every pose. The shader opens it: it cuts the lips apart and pushes the chin down, as far as mouth.json says
  const skin = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false, uniforms: { map: { value: people?.texture ?? null }, warm: { value: 1 }, night: { value: 1 }, per: { value: v2() }, mo: { value: v4() }, open: { value: 0 }, narrow: { value: 1 }, teeth: { value: 0 }, eye: { value: v4() }, eyeW: { value: 0 }, lid: { value: 0 } }, vertexShader: 'varying vec2 u,m; void main(){ u=uv; m=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u,m; uniform sampler2D map; uniform vec2 per; uniform vec4 mo,eye; uniform float warm,night,open,narrow,teeth,eyeW,lid;
      void main(){ vec2 w=u; vec3 inside=vec3(0.); float hole=0.; float c0=cos(mo.w),s0=sin(mo.w); vec2 q=m-mo.xy; q=vec2(q.x*c0+q.y*s0,-q.x*s0+q.y*c0)/mo.z; vec2 n=vec2(q.x/narrow,q.y);
        if(open>.02&&abs(n.x)<1.5&&q.y>-3.2&&q.y<.6){ float hx=sqrt(max(0.,1.-n.x*n.x)); float dn=-open*1.5*hx,up=open*.10*hx+.02; hole=smoothstep(dn-.07,dn+.05,q.y)*smoothstep(up+.05,up-.05,q.y)*step(abs(n.x),1.);
          inside=vec3(.055,.014,.012); inside=mix(inside,vec3(.33,.085,.06),smoothstep(-.1,.25,(dn+.55*open)-q.y)*.8); float tl=min(.24,.10+open*.22); inside=mix(inside,vec3(.36,.29,.19)*(1.-.55*n.x*n.x),teeth*smoothstep(up-tl-.06,up-tl+.02,q.y)*smoothstep(.92,.74,abs(n.x)));
          if(q.y<dn){ float h=-dn; float y=-3.2+(q.y+3.2)*3.2/(3.2-h); float dy=(y-q.y)*mo.z; w+=vec2(-s0*dy,c0*dy)*per; } }
        if(lid>0.){ for(int i=0;i<2;i++){ vec2 e=(m-(i==0?eye.xy:eye.zw))/vec2(eyeW,eyeW*.62); if(dot(e,e)<1.){ float cut=1.-2.*lid; if(e.y>cut||lid>.98) w=u+vec2(0.,eyeW*(.95-.3*e.y))*per; if(abs(e.y-max(cut,-.45))<.16) hole=max(hole,.75); } } }
        vec4 t=texture2D(map,w); t.rgb=mix(t.rgb,inside,hole); if(t.a<.02) discard; float l=dot(t.rgb,vec3(.3,.59,.11)); vec3 c=mix(vec3(l),t.rgb,.45)*vec3(.12,.2,.22)*night+t.rgb*vec3(1.28,1.,.74)*warm; gl_FragColor=vec4(pow(c,vec3(.4545)),t.a); }` });
  const man = people ? people.plane(people.names[0], 1, skin) : new THREE.Mesh(new THREE.PlaneGeometry(.3, 1).translate(0, .5, 0), skin); man.renderOrder = 30; man.frustumCulled = false; scene.add(man);
  // the same man twice as large, for the close-up in the bridge: eyes open, eyes shut, looking at his boots
  const big = await kit.sheet('near').catch(() => null), skin2 = skin.clone(); if (big) skin2.uniforms.map.value = big.texture; const man2 = big ? big.plane('still', 1, skin2) : null; if (man2) { man2.renderOrder = 30; man2.frustumCulled = false; man2.visible = false; scene.add(man2); } undo.push(() => skin2.dispose());

  // ---- three small things: the tannoy horn on its pillar, the torch on the rim, the dummies in a window
  const things = await kit.sheet('things').catch(() => null), thing = (name, tall, order) => { if (!things?.names.includes(name)) return null; const m = skin.clone(); m.uniforms.map.value = things.texture; m.uniforms.open.value = m.uniforms.lid.value = 0; const x = things.plane(name, 1, m); x.renderOrder = order; x.frustumCulled = false; x.scale.setScalar(tall / things.at(name).tall); scene.add(x); undo.push(() => m.dispose()); return x; };
  const horn = thing('horn', G.horn[2], 12), torch = thing('torch-steel', G.torch[2], 32), dummies = G.dummies.map(([x, dir, size]) => { const m = thing('dummy-top', size, 6); if (m) { m.position.set(x, -708, 0); m.scale.x *= dir; } return m; }); if (horn) horn.position.set(G.horn[0], -(G.horn[1] + G.horn[2] / 2), 0);
  const lampsOn = [glow(scene, 13), glow(scene, 13)]; lampsOn.forEach((m, i) => m.material.uniforms.col.value.set(...(i ? [.35, 1, .45] : [1, .30, .12])));

  // ---- on the glass in front of us: clock, eyelids
  const clockCanvas = document.createElement('canvas'); clockCanvas.width = 512; clockCanvas.height = 96; const cc = clockCanvas.getContext('2d'), clockTex = new THREE.CanvasTexture(clockCanvas); clockTex.colorSpace = THREE.NoColorSpace; undo.push(() => clockTex.dispose()); let clockSays = '';
  const clock = new THREE.Mesh(quad, new THREE.MeshBasicMaterial({ map: clockTex, transparent: true, depthTest: false, side: THREE.DoubleSide, opacity: .8 })); clock.renderOrder = 50; clock.frustumCulled = false; lens.add(clock);
  const lids = new THREE.Mesh(quad, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false, uniforms: { shut: { value: 0 }, red: { value: 0 }, asp: { value: 2 }, glare: { value: 0 }, at: { value: v2(.5, .5) } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform float shut,red,asp,glare; uniform vec2 at; void main(){ float x=(u.x-.5)*2.; float bow=1.-x*x*.42; float up=mix(1.5,.40,shut)-(1.-bow)*mix(.1,.32,shut)*.6; float lo=mix(-.5,.40,shut)-(1.-bow)*.05*shut; float y=u.y; float s=.012+.03*(1.-shut);
      float k=max(smoothstep(up-s,up+s,y),1.-smoothstep(lo-s,lo+s,y)); k=mix(k,1.,smoothstep(.97,1.,shut)); float seam=smoothstep(.02,0.,abs(y-(.40-(1.-bow)*.14)))*smoothstep(.9,1.,shut);
      vec2 d=(u-at)*vec2(asp,1.); float near=exp(-dot(d,d)*3.2); vec3 lid=vec3(.0,.0,.0)+red*vec3(.62,.10,.03)*(.12+.88*near)*(1.-.5*seam); float g=glare*(exp(-dot(d,d)*26.)*1.4+exp(-dot(d,d)*2.2)*.42+.10); vec3 c=mix(vec3(1.,.86,.62)*g,lid,k); c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.016*smoothstep(0.,.02,c.r); gl_FragColor=vec4(c,max(k,min(1.,g*.9))); }` })); lids.renderOrder = 60; lids.frustumCulled = false; lens.add(lids); lids.material.blending = THREE.CustomBlending; lids.material.blendSrc = THREE.OneFactor; lids.material.blendDst = THREE.OneMinusSrcAlphaFactor;
  const herWords = her.words.map((w) => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.font = '76px Abril'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(w[2], 256, 88); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; const m = new THREE.Mesh(quad, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, side: THREE.DoubleSide })); m.renderOrder = 70; m.frustumCulled = false; lens.add(m); undo.push(() => { t.dispose(); m.material.dispose(); }); return m; });

  // he blinks: twice on every "twice", now and then in between
  const twice = him.filter((l) => /twice/.test(l.text)).flatMap((l) => [l.words[1][0] + .12, l.words[1][0] + .52]), lidOf = (t) => { let v = 0; for (const b of twice) v = Math.max(v, 1 - Math.abs(t - b - .09) / .11); const k = (t * .29) % 1; return clamp(Math.max(v, k > .96 ? 1 - Math.abs(k - .98) / .02 : 0) * 1.6); };

  // ---- coins in the dry fountain: they jump when he growls
  const R = kit.random(4), coins = Array.from({ length: 22 }, () => { let x, y; do { x = R() * 2 - 1; y = R() * 2 - 1; } while (x * x + y * y > 1 || (Math.abs(x) < .3 && y > -.25)); return { x: 978 + x * 196, y: 1000 + y * 62, r: 5 + R() * 2.5, T: .15 + R() * .11, h: .5 + R() * .8, c: R() }; }), coin = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 14), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false }), coins.length), M4 = new THREE.Matrix4(), CO = new THREE.Color(); coin.renderOrder = 29; coin.frustumCulled = false; scene.add(coin); undo.push(() => coin.geometry.dispose());
  // ---- dust in the light: it drifts, and goes to him when he breathes in
  const DUST = 150, dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(Array.from({ length: DUST }, () => [430 + R() * 1130, 330 + R() * 640, R()]).flat()), 3));
  const dustMat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, pull: { value: 0 }, to: { value: v2() }, z: { value: 1 }, a: { value: 1 } }, vertexShader: 'uniform float t,pull,z; uniform vec2 to; varying float k; void main(){ float r=position.z; vec2 p=position.xy+vec2(sin(t*.21+r*40.)*46.+t*(r-.5)*5.,cos(t*.17+r*70.)*34.-mod(t*(4.+r*7.),30.)); p.x=430.+mod(p.x-430.,1130.); vec2 d=to-p; float near=exp(-dot(d,d)/90000.); p+=d*pull*(.10+.72*near); k=(.25+.75*fract(r*17.))*(.65+.35*sin(t*(1.+r)+r*30.)); gl_PointSize=(1.8+4.2*fract(r*9.))*z; gl_Position=projectionMatrix*viewMatrix*vec4(p.x,-p.y,0.,1.); }', fragmentShader: 'uniform float a; varying float k; void main(){ vec2 d=gl_PointCoord-.5; float g=smoothstep(.5,.0,length(d)); gl_FragColor=vec4(vec3(1.,.82,.55)*g*k*a,1.); }' });
  const dust = new THREE.Points(dg, dustMat); dust.renderOrder = 42; dust.frustumCulled = false; scene.add(dust); undo.push(() => { dg.dispose(); dustMat.dispose(); });
  // ---- the spider, on the glass, much too close: eight painted moments of its walk
  const sp = document.createElement('canvas'); sp.width = 2048; sp.height = 256; const sx = sp.getContext('2d');
  for (let i = 0; i < 8; i++) { sx.save(); sx.beginPath(); sx.rect(i * 256, 0, 256, 256); sx.clip(); sx.translate(i * 256 + 128 - 4000, 128); sx.shadowOffsetX = 4000; sx.shadowBlur = 7; sx.shadowColor = '#000'; sx.strokeStyle = sx.fillStyle = '#000'; sx.lineCap = 'round'; sx.lineJoin = 'round';
    for (const side of [-1, 1]) for (let k = 0; k < 4; k++) { const ph = i / 8 * Math.PI * 2 + (k % 2 ? Math.PI : 0) + (side > 0 ? Math.PI : 0), a = (-62 + k * 40) * Math.PI / 180 + .20 * Math.sin(ph), lift = 1 - .10 * Math.max(0, Math.cos(ph)), l1 = 50, l2 = [66, 54, 54, 70][k], x1 = side * (10 + l1 * Math.cos(a) * .95), y1 = -6 + k * 5 + l1 * Math.sin(a), b = a + (k < 2 ? -.42 : .42); sx.lineWidth = 8; sx.beginPath(); sx.moveTo(side * 8, -6 + k * 5); sx.lineTo(x1, y1); sx.lineWidth = 6.5; sx.lineTo(x1 + side * l2 * lift * Math.cos(b), y1 + l2 * lift * Math.sin(b)); sx.stroke(); }
    sx.beginPath(); sx.ellipse(0, -8, 15, 17, 0, 0, 7); sx.fill(); sx.beginPath(); sx.ellipse(0, 26, 24, 30, 0, 0, 7); sx.fill(); sx.restore(); }
  const spTex = new THREE.CanvasTexture(sp), spider = new THREE.Mesh(quad.clone(), new THREE.MeshBasicMaterial({ map: spTex, transparent: true, depthTest: false, side: THREE.DoubleSide, opacity: .9 })); spTex.colorSpace = THREE.NoColorSpace; spTex.repeat.set(1 / 8, 1); spider.renderOrder = 55; spider.frustumCulled = false; lens.add(spider); undo.push(() => { spTex.dispose(); spider.geometry.dispose(); });

  // ---- what he does at a second
  const Z = (s, i) => { const c = s.charCodeAt(clamp(i, 0, s.length - 1)); return (c > 96 ? c - 87 : c - 48) / 35; };
  const doing = (t) => { const x = clamp(t, 0, 214.7) * mouth.rate, i = Math.floor(x); return { t, open: mix(Z(mouth.open, i), Z(mouth.open, i + 1), x - i), shape: mouth.shape[Math.round(x)] ?? '-', pose: poseAt(t), kick: N.hit('kick', t, .11), hat: N.hit('hats/tick', t, .05), snap: N.hit('snare', t, .10) }; };
  const wob = (part, t, fade, hz) => { const n = N.last(part, t); return n ? n.v * Math.exp(-n.age / fade) * Math.sin(n.age * hz * 2 * Math.PI) : 0; };

  const draw = (f) => {
    const t = f.t, S = f.safe, phone = S.w < 620, s0 = phone ? S.w / 556 : Math.min(S.w / 1960, S.h / 956);
    const down = N.parts.torch[0][0], up = N.parts.torch[1][0], hx = t < down ? walkX(t, .5, 13, 1990, 1000) : t < up ? G.man.x : walkX(t, 200.5, 9, 1000, 1700);
    // ---- the view: the middle of the free part of the window is the middle of what he looks at
    const arrive = t < 20 ? t : .5 + 9 * f.enter, coming = clamp(smooth(3.1, 7.6, arrive)), [vx, vy, vz] = glide(VIEW, Math.max(8.2, t));
    const watch = (t > 57.9 && t < 63.7) || (t > 107.9 && t < 113.8);          // the two close looks at how he drums
    const mid = phone ? (S.h < 420 ? 700 : 545) : 552; let swings = t > 128.6 && t < 131.2, cx = phone ? 1000 + (swings ? (vx - 978) * .3 : t > up ? Math.max(0, hx - 1080) : 0) : vx, cy = mid + (phone ? (t < 40 ? 0 : watch ? vy * .86 : clamp(vy, -10, 40)) : vy); const zz = phone ? (t < 40 ? 1 : watch ? 1 + (vz - 1) * .55 : Math.min(vz, 1.1)) : vz; let z = s0 * zz;
    if (coming < 1) { const z0 = Math.max(size.w / (G.shop[2] * .96), size.h / (G.shop[3] * .96)), k = coming; z = Math.exp(mix(Math.log(z0), Math.log(z), k)); const q = (1 / z - 1 / z0) / (1 / (s0 * zz) - 1 / z0); cx = mix(G.shop[0], cx, clamp(q)); cy = mix(G.shop[1], cy, clamp(q)); }
    const mx = mix(size.w / 2, S.x + S.w / 2, coming), my = mix(size.h / 2, S.y + S.h / 2, coming), sway = [f.pointer[0] * 7 * coming, f.pointer[1] * 5 * coming];
    if (t > 133 && t < 139.6 && !phone) cx = Math.min(cx, hx - 95 + mx / z);      // on the way past the phones he stays in the picture as a whole man
    const x0 = cx - mx / z + sway[0], y0 = cy - my / z + sway[1]; cam.left = x0; cam.right = x0 + size.w / z; cam.top = -y0; cam.bottom = -(y0 + size.h / z); cam.updateProjectionMatrix();

    // ---- the light
    const lying = t >= down && t < up ? 1 : 0, u = wall.uniforms;
    u.lamp.value.set(...glide(LAMP, t)); const jolt = wob('kick', t, .075, 13), clack = t >= down ? Math.exp(-(t - down) / .18) : 0; const going = t >= up ? .8 * (1 - smooth(.3, 4.3, t - up)) : 0; u.lit.value = going + lying * (.86 + .22 * N.hit('kick', t, .09) + .5 * clack + .02 * Math.sin(t * 9.1)); u.jolt.value.set(jolt * 5, -Math.abs(jolt) * 9);
        const swing = Math.sin(t * Math.PI / .625), turn = smooth(205.65, 206.75, t); u.beam.value.set(t < down ? mix(G.shop[0] + 90 - 34 * smooth(.5, 4, arrive) + 14 * swing, Math.max(560, hx - 430) + 50 * swing, smooth(3.6, 5.2, arrive)) : mix(mix(1024, Math.min(1800, hx + 330), smooth(0, 1.6, t - up)) + 40 * swing * (1 - turn), hx + 40, turn), t < down ? 690 - 60 * smooth(3.6, 5.2, arrive) + 24 * Math.sin(t * 1.7) : mix(640, 800, turn), mix(92, 190, smooth(2.6, 5, t < down ? arrive : 9)) + 190 * turn, t < down ? .95 * smooth(.6, 2.2, arrive) : t > up && t < 207.3 ? (.95 - .45 * turn) * smooth(0, 1.8, t - up) : 0);
    u.night.value = 1; u.clock.value = t; const D = glide(DARK, t); u.dark.value.set(...D.map((x) => .99 * (1 - (1 - clamp(x)) ** 2))); const wheel = t > up ? smooth(0, 4.4, t - up) : 0; u.move.value.set(-wheel * .55, -wheel * .85, wheel * .34);
    const sn = N.last('snare', t); if (sn) u.rat.value.set(...G.rolls[(sn.i * 7 + 2) % G.rolls.length]); u.rattle.value = sn ? sn.v * Math.exp(-sn.age / .13) * Math.cos(sn.age * 150) : 0; for (const k of HALL_K) if (t >= k && t < k + .9) { u.rat.value.set(1024, 440, 860, 420); u.rattle.value = 1.5 * Math.exp(-(t - k) / .2) * Math.cos((t - k) * 150); }
    const enough = smooth(151, 152, t) * (1 - smooth(190, 191, t)); u.row.value.set(enough * .30, enough * .26 * (1 - smooth(188, 189, t)), enough * .24 * (1 - smooth(186, 187, t)));
    u.slats.value.set(coming < 1 ? 1 - smooth(.62, .93, coming) : 0, smooth(0, 1, 1) * Math.min(1, [0, 1, 2, 3].reduce((a, i) => a + .27 * smooth(.53 + i * .625, .53 + i * .625 + .34, arrive), 0)), smooth(3.6, 4.2, arrive) * .3);
    if (coming < 1) { const z0 = Math.max(size.w / (G.shop[2] * .96), size.h / (G.shop[3] * .96)); u.open.value.set(G.shop[0], G.shop[1], size.w / z0, size.h / z0); }

    // ---- the three on the walls
    const lean = glide(LEAN, t)[0]; [1, 2, 3].forEach((n, i) => { const q = doing(t - n * BAR); if (t - n * BAR < 10.3) q.pose = { now: 'still', was: 'still', age: 9 }; const at = { ...(i === 0 ? G.left : i === 1 ? G.right : G.top) }; if (phone) { at.x = [815, 1170, 1010][i]; at.size = i < 2 ? 660 : 700; } at.size *= glide(GROW, t)[0]; at.lean = lean * (phone ? .3 : i < 2 ? 1 : .6); shadows.set(i, q, at, D[i] > .01); }); shadows.draw();

    // ---- the words: he sings them on the ground floor, the hall sings them one storey higher
    let n = 0; for (const m of pool) m.visible = false;
    const span = (L) => { const l = L.line, a = l.words[0][0], b = l.words.at(-1)[1], next = letters.all[L.i + 1]?.line.words[0][0] ?? 999; return [a, HOLD[L.i] ?? Math.min(b + 1.15, Math.max(b + .1, next - .3))]; };
    const rowsNow = phone ? letters.all.reduce((r, L) => { if (!L) return r; const [a, e] = span(L); return t > a - .22 && t < e + .16 ? Math.max(r, Math.min(2, Math.ceil(L.chunks.length / 2))) : r; }, 0) : 0;
    const show = (L, storey, back) => {
      const tt = t - back, [a, end] = span(L); if (tt < a - .22 || tt > end + .16) return;
      const go = smooth(a - .16, a - .03, tt) * (1 - smooth(end, end + .15, tt)), quiet = QUIET.has(L.i), power = back === 0 ? 1 : back === BAR ? mix(.5, .85, D[0]) * smooth(12, 14, t) : D[1] > .4 ? .55 : 0; if (power <= 0 || go <= 0) return;
      L.chunks.forEach((c, j) => {
        if (n >= POOL) return; const m = pool[n++], p = c.piece, U = m.material.uniforms; let col = L.col + j, row = L.row + storey; let turn = 1;
        if (phone) { const K = L.chunks.length, two = K > 4, from = two && j > 2 ? 3 : 0, k = j - from, size = two ? (from ? K - 3 : 3) : K, rows = Math.ceil(size / 2), cut = two ? L.chunks[3].words[0][0] : 0; if (storey && (rows > 1 || storey < rowsNow || storey > 1)) { n--; return; } if (two) turn = from ? smooth(cut - .16, cut - .04, tt) : 1 - smooth(cut - .3, cut - .16, tt); if (turn <= 0) { n--; return; } row = rows - 1 - Math.floor(k / 2) + storey; col = size === 1 ? 2.5 : 2 + (k & 1); if (L.i > 33 && L.i < 38) { if (storey) { n--; return; } row = L.i < 36 ? 1 : 0; col = 2 + (L.i & 1); } if (size === 3 && k === 2) col = 2.5; } if (row > 2) { n--; return; }
        const R = G.cols[row], x = col % 1 ? (R[Math.floor(col)] + R[Math.ceil(col)]) / 2 : R[col], y = G.rows[row] - (col > 3 ? 4 : 0), wide = col === 0 ? 300 : row === 2 && (col === 2 || col === 3) ? 200 : 214, sc = Math.min(.76, wide / p.wide); m.visible = true; put(m, x, y - (p.base - .5) * p.h * sc + p.cap * sc / 2, p.w * sc, p.h * sc); m.position.z = 0;
        U.map.value = letters.pages[p.page].texture; U.cut.value.set(p.x / 2048, 1 - (p.y + p.h) / 1020, p.w / 2048, p.h / 1020); U.ends.value.set(p.ends[0], p.ends[1] ?? 2, p.ends[2] ?? 3); U.col.value.set(...FACES[c.face][2]); U.off.value = go * power * turn; U.paint.value = quiet ? 1 : 0;
        const on = [0, 1, 2].map((k) => { const w = c.words[k]; if (!w || quiet) return 0; const g = tt - w[0]; return g < 0 ? 0 : (1 + .5 * Math.exp(-g / .07)) * (g < .05 ? .5 : 1) * go * power * turn; }); U.on.value.set(...on);
      });
    };
    if (t > 151 && t < 192 && !phone) for (const E of letters.rest) { const e = t - E.at, go = smooth(0, .06, e) * (1 - smooth(191 - 2 * E.row, 191.2 - 2 * E.row, t)); if (go <= 0 || n >= POOL || (E.col === 0 && E.row === 2 && (G.cols[2][0] - 125 - x0) * z < 180 && (G.rows[2] - 40 - y0) * z < 96)) continue; const m = pool[n++], p = E.piece, U = m.material.uniforms, sc = Math.min(.72, (E.col ? 214 : 290) / p.wide), o = go * (e < .35 ? .35 + .65 * (Math.sin(e * 90) > 0) : .74); m.visible = true; put(m, G.cols[E.row][E.col], G.rows[E.row] - (E.col > 3 ? 4 : 0) - (p.base - .5) * p.h * sc + p.cap * sc / 2, p.w * sc, p.h * sc); U.map.value = letters.pages[p.page].texture; U.cut.value.set(p.x / 2048, 1 - (p.y + p.h) / 1020, p.w / 2048, p.h / 1020); U.ends.value.set(2, 2, 2); U.col.value.set(...FACES[E.face][2]); U.off.value = 0; U.paint.value = 0; U.on.value.set(o, o, o); }
    for (const L of letters.all) if (L) { show(L, 0, 0); if (!QUIET.has(L.i) && L.i < 39) { show(L, 1, BAR); show(L, 2, 2 * BAR); } }

    // ---- he himself
    const q = doing(t), isNear = !!man2 && !!big.texture.userData.here && t > NEAR[0][0] && t < NEAR.at(-1)[0], walking = t < 8.6 || t > 200.5, step = walking && t < 206 ? Math.abs(Math.sin((t - .5) / .625 * Math.PI)) : 0; man.visible = coming > .02 && !isNear; if (man2) man2.visible = isNear;
    const who = isNear ? big : people, body = isNear ? man2 : man, coat = isNear ? skin2 : skin, UNIT = who?.at('still')?.tall ?? 1, going2 = t < 20 ? (t - .5) / .625 : (t - 200.5) / .625, k2 = ((going2 % 1) + 1) % 1; let F = null, dir = 1;
    if (who) {
      let name = isNear ? glideTo(NEAR, t) : q.pose.now; if (isNear && name === 'still' && lidOf(t) > .5) name = 'shut'; if (name === 'mouth') name = N.count('hats/tick', t) & 1 ? 'mouth-b' : 'mouth-a'; if (name === 'walk') { name = k2 > .2 && k2 < .62 ? 'pass' : 'walk'; dir = t < 20 ? -1 : 1; } if (name === 'put') { name = 'bow'; dir = -1; }
      if (!who.names.includes(name)) name = name === 'mouth-b' ? 'mouth-a' : 'still'; who.show(body, name); F = FACE[name];
      const P = who.at(name), K = coat.uniforms, hU = UNIT, here = who.texture.userData.here; K.per.value.set(P.w / who.texture.userData.w / P.wide, P.h / who.texture.userData.h / P.tall); K.open.value = F.mouth && here ? q.open : 0; K.lid.value = 0;
      if (F.mouth) { const [x, y, w, a] = F.mouth; K.mo.value.set(x * hU, P.tall - y * hU, w * hU, a); K.narrow.value = q.shape === 'u' ? .52 : q.shape === 'o' ? .74 : q.shape === 'a' ? .92 : 1.08; K.teeth.value = q.shape === 'u' || q.shape === 'o' ? .25 : 1; }
      if (F.eyes) { const [a, b, c, d, w] = F.eyes; K.eye.value.set(a * hU, P.tall - b * hU, c * hU, P.tall - d * hU); K.eyeW.value = w * hU; K.lid.value = isNear ? 0 : lidOf(t); }
    }
    const tall = G.man.tall / UNIT * (1 - .02 * q.kick + .012 * q.snap), pop = 1 + (walking ? 0 : .05 * Math.exp(-q.pose.age / .06)), wide = tall * pop * dir, foot = G.man.y - (t < 8.6 ? 10 : 0) - 5 * step;
    body.position.set(hx - (F?.x ?? 0) * UNIT * wide, -foot, 1); body.scale.set(wide, tall / Math.sqrt(pop), 1); coat.uniforms.warm.value = (lying ? .92 + .15 * N.hit('kick', t, .09) : Math.max(.33, u.lit.value * .9)); coat.uniforms.night.value = 1.1;
    // the torch: in his hand while he walks, on the rim while he sings, and at the end he turns it on us
    const held = q.pose.now === 'walk' ? [hx + dir * .452 * G.man.tall, foot - .637 * G.man.tall] : t < 20 || q.pose.now === 'put' ? G.torch : [hx + 44, G.man.y - G.man.tall * .5], hand = lying ? G.torch : held; put(torchGlow, hand[0], hand[1], 330 + 60 * N.hit('kick', t, .09) + 420 * turn); torchGlow.material.uniforms.a.value = (lying ? .7 : .5) * smooth(3.2, 4, arrive); put(torchCore, hand[0], hand[1], 46); torchCore.material.uniforms.a.value = torchGlow.material.uniforms.a.value * 1.6;
    const bx = u.beam.value.x - hand[0], by = u.beam.value.y - hand[1], len = Math.hypot(bx, by); cone.visible = u.beam.value.w > 0; cone.position.set(hand[0] + bx / 2, -(hand[1] + by / 2), 0); cone.rotation.z = -Math.atan2(by, bx); cone.scale.set(len, 380, 1); cone.material.uniforms.a.value = .22 * u.beam.value.w;

    // ---- the tannoy: a red lamp when it is on, a green one for the second note of its chime
    const chime = N.last('tannoy/chime', t), ca = chime ? t - chime.t : 9, on = t > 205.05 && t < 209.19, red = Math.max(on ? .8 + .5 * Math.exp(-(t - 205.05) / .12) : 0, chime?.i === 0 ? Math.exp(-ca / .5) : 0), green = chime?.i === 1 ? Math.exp(-ca / .9) : 0, near = coming < 1 && t < 9;
    u.horn.value.set(near ? G.shop[0] - 92 : G.horn[0], near ? G.shop[1] - 74 : G.horn[1] - 8, near ? 62 : 86, Math.max(red, green) * (near ? 1.5 : 1.7)); u.hornC.value.set(...(green > red ? [.28, 1, .42] : [1, .26, .10])); lampsOn.forEach((m, i) => { const a = i ? green : red; m.visible = a > .01 && !near; put(m, G.horn[0] - 9 + 18 * i, G.horn[1] + 22, 30); m.material.uniforms.a.value = a * 1.3; });
    if (horn) { horn.material.uniforms.warm.value = u.lit.value * .8 + .9 * red; horn.material.uniforms.night.value = .9; } if (torch) { torch.visible = lying > 0; torch.position.set(G.torch[0] - 30, -(G.torch[1] + 31), 1); torch.material.uniforms.warm.value = 1.1; }

    const seen = smooth(75.2, 75.5, t) * (1 - smooth(79.6, 82, t)); for (const m of dummies) if (m) { m.material.uniforms.warm.value = u.lit.value * (.22 + .5 * seen) + .06 * enough; m.material.uniforms.night.value = .55; }

    // ---- coins, dust, spider
    const bn = N.last('bass', t), be = bn ? t - bn.t : 9, hop = bn ? (be < bn.d ? 1 : Math.exp(-(be - bn.d) / .16)) * clamp(be / .03) : 0, kh = N.hit('kick', t, .12); coins.forEach((q, i) => { const y = hop * q.h * 30 * Math.abs(Math.sin(be / q.T * Math.PI)) + kh * q.h * 7, flip = y > 1.5 ? .25 + .75 * Math.abs(Math.sin(be * (11 + 9 * q.c) + i)) : .55; M4.makeScale(q.r, q.r * flip, 1); M4.setPosition(q.x + hop * 5 * Math.sin(be * 9 + i * 2), -(q.y - y), 2); coin.setMatrixAt(i, M4); const g = (.13 + .62 * Math.min(1, u.lit.value) + .5 * (y > 1.5 ? 1 - flip : 0)) * (.7 + .5 * q.c); coin.setColorAt(i, CO.setRGB(g, g * .74, g * .34)); }); coin.instanceMatrix.needsUpdate = true; coin.instanceColor.needsUpdate = true; coin.visible = coming > .3;
    const br = N.last('breath', t), ba = br ? t - br.t : 9, D3 = dustMat.uniforms; D3.t.value = t; D3.pull.value = br ? smooth(0, br.d, ba) * (1 - smooth(br.d, br.d + .9, ba)) : 0; D3.to.value.set(hx, G.man.y - G.man.tall * .9); D3.z.value = z * size.k * (phone ? 1.5 : 1); D3.a.value = (lying ? .8 : .12) * smooth(.4, 1, coming);
    const sa = t - 20.35; spider.visible = sa > 0 && sa < 7.4; if (spider.visible) { const w = Math.min(S.w, S.h) * (phone ? .5 : .38), go = sa * 5.2, fr = Math.floor(go) % 8, along = (Math.floor(go) + smooth(0, .7, go % 1)) / 38; spTex.offset.x = fr / 8; spider.scale.set(w, -w, 1); spider.position.set(S.x + S.w * mix(1.12, -.14, along), S.y + S.h * (.19 + .10 * along + .02 * Math.sin(along * 9)), 0); spider.rotation.z = -Math.PI / 2 - .18 + .12 * Math.sin(along * 7); }

    // ---- the glass
    flat.right = size.w; flat.bottom = size.h; flat.updateProjectionMatrix();
    const sec = 9 * 60 + 28.6 + t, say = `CAMERA 6  03:${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`; if (say !== clockSays) { clockSays = say; cc.clearRect(0, 0, 512, 96); cc.font = '40px Clock'; cc.fillStyle = '#dfe9e2'; cc.textBaseline = 'middle'; cc.fillText(say, 4, 48); clockTex.needsUpdate = true; }
    const cw = phone ? 210 : 330, ch = cw * 96 / 512; clock.position.set(S.x + S.w - cw * .94 / 2 - (phone ? 4 : 18), phone ? S.y + 34 : S.y + S.h - 34, 0); clock.scale.set(cw, -ch, 1); clock.material.opacity = .75 * smooth(6.4, 7.4, arrive);
    const w = her.words, L = lids.material.uniforms, close = (a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t)); L.shut.value = Math.max(close(w[0][0] - .02, w[0][0] + .14, w[0][1] - .1, w[0][1] + .2), close(w[1][0] - .02, w[1][0] + .14, w[1][1] - .05, w[1][1] + .22), smooth(209.12, 209.24, t)); lids.position.set(size.w / 2, size.h / 2, 0); lids.scale.set(size.w, -size.h, 1); L.asp.value = size.w / size.h;
    L.glare.value = smooth(w[0][1] - .1, w[0][1], t) * (1 - smooth(209.5, 210.6, t)); L.red.value = L.glare.value * (.75 + .25 * Math.sin(t * 7)) + .0; L.at.value.set((hand[0] - x0) * z / size.w, 1 - (hand[1] - y0) * z / size.h); lids.visible = L.shut.value > 0 || L.glare.value > 0;
    herWords.forEach((m, i) => { const a = close(w[i][0] + .02, w[i][0] + .12, w[i][1] - .08, w[i][1] + .1), k = phone ? 260 : 460; m.visible = a > 0; m.material.opacity = a * .9; m.position.set(S.x + S.w / 2, S.y + S.h * .62, 1); m.scale.set(k, -k / 4, 1); });

    renderer.setRenderTarget(null); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(scene, cam); renderer.render(lens, flat);
  };
  for (const [to, s, c] of [[shadows.target, shadows.root, shadows.cam], [null, scene, cam], [null, lens, flat]]) { renderer.setRenderTarget(to); await renderer.compileAsync(s, c); }
  while (renderer.info.programs.some((p) => !p.isReady())) await kit.breathe();      // every kind of every shader: one that is not ready stops the scene that is playing
  await kit.warm(renderer, shadows.root, shadows.cam, shadows.target); await kit.warm(renderer, scene, cam); await kit.warm(renderer, lens, flat);
  return { draw, size() {}, end() { shadows.end(); letters.end(); quad.dispose(); for (const f of undo) f(); } };
}
