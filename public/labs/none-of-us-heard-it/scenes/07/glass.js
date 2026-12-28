// The glass in front of you: mist, what the fingertip writes in it, and the last touch of the picture (blur behind mist, the wobble of a pudding's eye, the pat).
// ink picture: red = wiped clear, green = extra breath, blue = the red flower. It is drawn on the graphics chip, every piece of a line as one capsule
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };

// ---- letters as strokes in writing order. Sizes: a letter is 100 units
const SPLIT = { 'これ?': ['こ', 'れ?'], 'やわらかいの': [...'やわらかいの'], 'やわらかいのも': [...'やわらかいのも'], 'ちょっと かたいの': ['ちょ', 'っと', 'か', 'た', 'い', 'の'], 'ちょっと かたいのも': ['ちょ', 'っと', 'か', 'た', 'い', 'の', 'も'], 'これ と': ['こ', 'れ', 'と'], 'ピンポン': ['ピン', 'ポン'], 'ピン': ['ピン'], 'ポン': ['ポン'], 'ポン!': ['ポン!'], 'ぷるぷる プリン': ['ぷ', 'る', 'ぷ', 'る', 'プ', 'リ', 'ン'], 'スプーン ふたつ': ['ス', 'プー', 'ン', 'ふ', 'た', 'つ'], 'あたためますか?': ['あ', 'た', 'た', 'め', 'ま', 'す', 'か?'], 'はなまる': [...'はなまる'], 'きみも': [...'きみも'], 'あったかい': ['あ', 'った', 'か', 'い'], 'まる': ['ま', 'る'], 'も!': ['も!'] };
const NARROW = { 'ょ': .74, 'っ': .8, '?': .72, '!': .5, 'ン': .92, 'リ': .85, 'い': .95 };
export function layout(text, starts, end, S, last = .62) {                              // strokes with times: when each begins and ends, in the song's seconds; x in letters from the left
  const syl = SPLIT[text] ?? [text], out = []; let x = 0, k = 0, cut = 0;
  syl.forEach((s, i) => {
    const a = starts[i] ?? starts[starts.length - 1], b = starts[i + 1] ?? Math.max(end, a + .3), chars = [...s], st = []; if (i && text.includes(' ') && k === text.indexOf(' ')) { cut = x; x += .34; }
    for (const ch of chars) { const w = NARROW[ch] ?? 1; for (const p of S[ch] ?? []) { let len = 0; for (let j = 2; j < p.length; j += 2) len += Math.hypot(p[j] - p[j - 2], p[j + 1] - p[j - 1]); st.push({ p, x: x - (1 - w) / 2, len: Math.max(len, 12), sp: cut ? 1 : 0 }); } x += w; k++; }
    const span = Math.min(b - a, i === syl.length - 1 ? last : .62) * .86, sum = st.reduce((q, z) => q + z.len + 26, 0); let t = a; for (const z of st) { z.a = t; t += span * z.len / sum; z.b = t; t += span * 26 / sum; out.push(z); }
  });
  return { strokes: out, wide: x, cut };
}
// a point on a stroke, k from 0 to 1, in letters
export const onStroke = (z, k) => { const n = z.p.length / 2 - 1, q = cl(k) * n, i = Math.min(n - 1, Math.floor(q)), f = q - i; return [z.x + (z.p[2 * i] + (z.p[2 * i + 2] - z.p[2 * i]) * f) / 100, (z.p[2 * i + 1] + (z.p[2 * i + 3] - z.p[2 * i + 1]) * f) / 100]; };

// ---- hanamaru: a teacher's flower. One line: a snail from the inside out, then the petals round it, then a leaf
// inner: how much room stays free in the middle (0 = a full snail)
export const makeFlower = (inner = .06, turns = 2.6, n = 7) => { const P = [], R = .60, a0 = -1.2 + Math.PI * 2 * turns; for (let i = 0; i <= 90; i++) { const k = i / 90, a = -1.2 + k * Math.PI * 2 * turns, r = R * (inner + (1 - inner) * k); P.push([Math.cos(a) * r, Math.sin(a) * r, k * .5]); }
  for (let i = 0; i <= 150; i++) { const k = i / 150, a = a0 + k * Math.PI * 2 * 1.02, s = Math.abs(Math.sin((a - a0) * n / 2)), r = R * 1.12 + .30 * Math.pow(s, .62); P.push([Math.cos(a) * r, Math.sin(a) * r, .5 + k * .5]); } return P; };
export function flower(ink, F, x, y, r, k, wide, al) { let o = null; for (const p of F) if (p[2] <= k) { if (o) ink.seg(x + o[0] * r, y + o[1] * r, x + p[0] * r, y + p[1] * r, wide, 0, 0, al); o = p; } }
export const flowerTip = (F, x, y, r, k) => { let l = F[0]; for (const p of F) if (p[2] <= k) l = p; return [x + l[0] * r, y + l[1] * r]; };

export function makeGlass({ kit, THREE, size, renderer, noise }) {
  // How big the pictures are drawn, as a part of the window's own pixels: what lies behind the glass, and the hand in front of it
  const BEHIND = .7, FRONT = .75, rt = (o) => { const t = new THREE.WebGLRenderTarget(16, 16, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o }); if (o.samples) t.texture.colorSpace = THREE.SRGBColorSpace; return t; };
  const target = rt({ samples: 4 }), hand = rt({ samples: 4 }), blur = rt({ depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), inkT = rt({ depthBuffer: false });
  for (const t of [target, hand]) renderer.properties.get(t).__ignoreDepthValues = true;            // depth is not needed once the picture is there: it is not copied
  const FLAT = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', plane = new THREE.PlaneGeometry(2, 2), cam = new THREE.Camera(), alone = (m, g = plane) => { const s = new THREE.Scene(), q = new THREE.Mesh(g, m); q.frustumCulled = false; s.add(q); return s; };

  // ---- the ink: capsules (a line from a to b, so and so wide) and breaths (soft ellipses); where two meet the stronger one counts
  const MAX = 2600, A = new Float32Array(MAX * 4), B = new Float32Array(MAX * 4), ig = new THREE.InstancedBufferGeometry(); ig.setAttribute('position', plane.attributes.position); ig.setIndex(plane.index); const iA = new THREE.InstancedBufferAttribute(A, 4), iB = new THREE.InstancedBufferAttribute(B, 4); iA.usage = iB.usage = THREE.DynamicDrawUsage; ig.setAttribute('iA', iA); ig.setAttribute('iB', iB); ig.instanceCount = 0;
  const im = new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { uWin: { value: new THREE.Vector2(1, 1) }, uK: { value: 1 } },
    vertexShader: 'attribute vec4 iA,iB; uniform vec2 uWin; varying vec2 p; varying vec4 a,b; void main(){ a=iA; b=iB; if(iB.x<0.){ p=position.xy; vec2 q=iA.xy+p*iA.zw; gl_Position=vec4(q.x/uWin.x*2.-1.,1.-q.y/uWin.y*2.,0.,1.); } else { vec2 d=iA.zw-iA.xy; float l=length(d); d=l>.0001?d/l:vec2(1.,0.); float r=iB.x+2.; p=(position.x>0.?iA.zw:iA.xy)+(d*position.x+vec2(-d.y,d.x)*position.y)*r; gl_Position=vec4(p.x/uWin.x*2.-1.,1.-p.y/uWin.y*2.,0.,1.); } }',
    fragmentShader: 'uniform float uK; varying vec2 p; varying vec4 a,b; void main(){ if(b.x<0.){ float d=length(p); gl_FragColor=vec4(0.,b.z*(d<.62?mix(.95,.86,d/.62):max(0.,.86*(1.-d)/.38)),0.,1.); } else { vec2 q=p-a.xy, e=a.zw-a.xy; float h=clamp(dot(q,e)/max(dot(e,e),1e-6),0.,1.); gl_FragColor=vec4(b.yzw*clamp((b.x-length(q-e*h))*uK+.5,0.,1.),1.); } }' });
  const iS = alone(im, ig); let n = 0, had = true, loose = false;
  const put = (a, b, c, d, w, r, g, l) => { if (n >= MAX) return; const k = n++ * 4; A[k] = a; A[k + 1] = b; A[k + 2] = c; A[k + 3] = d; B[k] = w; B[k + 1] = r; B[k + 2] = g; B[k + 3] = l; };
  const ink = { seg: (x0, y0, x1, y1, wide, r, g = 0, b = 0) => put(x0, y0, x1, y1, wide / 2, r, g, b), breath: (x, y, rx, ry, g) => put(x, y, rx, ry, -1, 0, g, 0) };

  // while one scene changes into another two are drawn at once: then only a corner of the picture behind the glass is used, up to a third fewer points each way, and stretched
  const uUse = { value: 1 };
  // ---- a small soft copy of what lies behind, for the mist: 16 looks for each of its few pixels
  const bm = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: target.texture }, uD: { value: new THREE.Vector2() }, uUse }, vertexShader: FLAT, fragmentShader: 'uniform sampler2D t; uniform vec2 uD; uniform float uUse; varying vec2 v; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++) for(int j=0;j<4;j++) c+=texture2D(t,min(v*uUse+(vec2(float(i),float(j))-1.5)*uD,vec2(uUse)-uD)).rgb; gl_FragColor=vec4(c/16.,1.); }' }), bS = alone(bm); blur.texture.type = THREE.HalfFloatType;

  const U = { tScene: { value: target.texture }, tBlur: { value: blur.texture }, tInk: { value: inkT.texture }, uNoise: { value: noise }, uInkOn: { value: 0 }, uPx: { value: new THREE.Vector2() }, uMist: { value: 0 }, uTint: { value: new THREE.Color('#cfe0de') }, uWob: { value: new THREE.Vector2() }, uPat: { value: 0 }, uFade: { value: 0 }, uSteam: { value: 0 }, uT: { value: 0 }, uAmber: { value: 0 }, uWarm: { value: 0 }, uGreen: { value: 0 }, uCup: { value: 1 }, uUse, uEdge: { value: new THREE.Vector2(1, 1) } };
  // everything that bends slowly is worked out at the corners of a net of 64 x 32 squares, not for every pixel
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: `uniform vec2 uPx,uWob; uniform float uPat,uCup,uUse,uT,uFade; varying vec2 v,q,w; varying float dim;
    void main(){ v=uv; vec2 p=v; float asp=uPx.x/uPx.y, side=abs(v.x*2.-1.);
      // the pat: a soft weight from above, everything under it gives way
      float g=uPat*.17; if(uPat>0.){ p.y=p.y/(1.-g); if(p.y>1.) p.y=1.-(p.y-1.)*.2; p.x=.5+(p.x-.5)*(1.-uPat*.05*sin(v.y*3.14159)); }
      // your own wobble: the picture bulges like jelly
      vec2 c=(p-.5)*vec2(asp,1.); float r2=dot(c,c); p+=vec2(c.x/asp,c.y)*uWob.x*(.5-r2)*.5+vec2(sin(p.y*5.+uWob.y*3.),cos(p.x*4.))*uWob.y*.004;
      // the wall of the cup, only at the far left and right
      float e=smoothstep(.80,1.,side); p.x-=sign(v.x-.5)*e*e*.018*uCup;
      q=p; w=(v*vec2(asp,1.)*3.1+vec2(uT*.012,-uT*.02))/16.;
      dim=(1.-smoothstep(1.-g*2.4-.02,1.,v.y)*uPat*.45)*(1.-.32*smoothstep(.55,1.25,length((v-.5)*vec2(1.5,1.35))))*(1.-uFade); gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `precision highp float; uniform sampler2D tScene,tInk,tBlur,uNoise; uniform vec2 uPx,uEdge; uniform vec3 uTint; uniform float uMist,uSteam,uAmber,uWarm,uGreen,uCup,uInkOn,uUse; varying vec2 v,q,w; varying float dim;
    void main(){ vec2 p=q; float side=abs(v.x*2.-1.);
      vec3 ink=vec3(0.); float ix=0.,iy=0.; if(uInkOn>.5){ ink=texture2D(tInk,v).rgb; if(uInkOn>1.5||ink.g>0.){ vec2 px=2.2/uPx; ix=textureLod(tInk,v+vec2(px.x,0.),0.).r-ink.r; iy=textureLod(tInk,v+vec2(0.,px.y),0.).r-ink.r; } }
      vec3 col=texture2D(tScene,clamp((p+vec2(ix,iy)*.010)*uUse,vec2(0.),uEdge)).rgb;
      if(uMist+uSteam+uInkOn>.001){ float n=texture2D(uNoise,w).r;
        float br=smoothstep(.02,.80,ink.g*1.25-(1.-ink.g)*(1.05-min(n,.68)*1.5)*.75), stm=uSteam*(.55+.6*n)*(1.-ink.r*.92), mist=max(clamp(uMist*(.42+.75*n)+br*(.70+.18*n),0.,1.)*(1.-ink.r),stm);
        if(mist>.004){ vec3 b=col; if(mist>.05){ vec2 o=vec2(.0096*uPx.y/uPx.x,.0096); b=(textureLod(tBlur,p+o,1.5).rgb+textureLod(tBlur,p-o,1.5).rgb)*.5; col=mix(col,b,smoothstep(.05,.35,mist)); } col=mix(col,uTint*(.54+.34*dot(b,vec3(.33))+.12*n)+b*.28,mist*.88); col=mix(col,uTint*1.02,clamp(stm-.30,0.,1.)*1.25); }
        if(uInkOn>.5){ col=mix(col,col*.10+mix(vec3(.004,.030,.030),vec3(.045,.018,.006),uWarm),smoothstep(.50,.95,ink.r));                       // through the wiped lines one looks into the dark
          col+=max(0.,-(ix+iy*1.4))*vec3(.55,.62,.6)*.55; col*=1.-max(0.,ix+iy*1.4)*.30;                    // the little wall of water along a stroke
          col=mix(col,vec3(.80,.045,.03)*(.72+.45*n)+col*.10,ink.b*.93); } }
      if(uAmber+uGreen>.001){ col*=mix(vec3(1.),vec3(1.10,.80,.46),uAmber); col+=vec3(.05,.9,.30)*uGreen*(.10+.55*smoothstep(.55,1.,v.x)*(1.-abs(v.y-.55))); }
      if(side>.88){ float streak=smoothstep(.012,.0,abs(side-.957))*.10+smoothstep(.03,.0,abs(side-.915))*.05; col+=streak*uCup*mix(vec3(.7,1.,.95),vec3(1.,.8,.5),uWarm)*smoothstep(0.,.3,v.y); }
      gl_FragColor=vec4(col*dim,1.);
      #include <colorspace_fragment>
    }` });
  const scene = alone(m, new THREE.PlaneGeometry(2, 2, 64, 32));
  // the hand comes as a picture of its own with smooth edges and lies over the glass, only where it is
  const hm = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { t: { value: hand.texture }, uBox: { value: new THREE.Vector4(0, 0, 1, 1) } }, vertexShader: 'uniform vec4 uBox; varying vec2 v; void main(){ v=mix(uBox.xy,uBox.zw,uv); gl_Position=vec4(v*2.-1.,0.,1.); }', fragmentShader: `uniform sampler2D t; varying vec2 v; void main(){ vec4 h=texture2D(t,v); if(h.a<.004) discard; gl_FragColor=vec4(h.rgb/h.a,1.);
      #include <colorspace_fragment>
      gl_FragColor=vec4(gl_FragColor.rgb*h.a,h.a); }` }), hq = new THREE.Mesh(plane, hm); hq.frustumCulled = false; hq.renderOrder = 1; scene.add(hq);
  const pass = (s, t) => { renderer.setRenderTarget(t); renderer.render(s, cam); };
  return { U, target, hand, scene, cam, ink, passes: [[iS, inkT], [bS, blur], [scene, null]],
    size() { const f = (t, k) => t.setSize(Math.round(size.px * k), Math.round(size.py * k)); f(target, BEHIND); f(hand, FRONT); f(blur, BEHIND / 8); f(inkT, Math.min(1, 1440 / size.px)); bm.uniforms.uD.value.set(2 / target.width, 2 / target.height); U.uPx.value.set(size.px, size.py); im.uniforms.uWin.value.set(size.w, size.h); im.uniforms.uK.value = inkT.width / size.w; had = true; },
    begin(drops) { n = 0; loose = drops; },
    // draws everything behind the glass, then the hand (box: the part of the window it needs, 0 to 1 from the lower left, or null), then the glass itself
    draw(world, wcam, front, fcam, box, use = 1) {
      const uw = Math.round(target.width * use), uh = Math.round(target.height * use); uUse.value = uw / target.width; U.uEdge.value.set((uw - .5) / target.width, (uh - .5) / target.height); target.viewport.set(0, 0, uw, Math.round(target.height * uUse.value)); target.scissor.copy(target.viewport); target.scissorTest = use < 1;
      renderer.setRenderTarget(target); renderer.render(world, wcam); if (U.uMist.value + U.uSteam.value > .001 || n) pass(bS, blur);
      U.uInkOn.value = n ? (loose ? 2 : 1) : 0; if (n || had) { ig.instanceCount = n; for (const a of [iA, iB]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; } pass(iS, inkT); } had = n > 0;
      hq.visible = !!box; if (box) { hm.uniforms.uBox.value.set(...box); const w = hand.width, h = hand.height, x = Math.max(0, Math.floor(box[0] * w) - 2), y = Math.max(0, Math.floor(box[1] * h) - 2); hand.scissorTest = true; hand.scissor.set(x, y, Math.min(w, Math.ceil(box[2] * w) + 2) - x, Math.min(h, Math.ceil(box[3] * h) + 2) - y); renderer.setRenderTarget(hand); renderer.setClearColor(0, 0); renderer.render(front, fcam); renderer.setClearColor(0, 1); }
      pass(scene, null); },
    end() { for (const t of [target, hand, blur, inkT]) t.dispose(); } };
}
