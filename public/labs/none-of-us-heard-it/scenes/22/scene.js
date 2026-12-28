// Fugue for Self-Checkout. You lie on the floor of a supermarket; a Baroque heaven is painted on the ceiling; the bag nobody took goes up into it.
// The eye is at 0,0,0 and looks up (y). A place on the ceiling is an azimuth (round the dome) and an angle from the zenith. README.md says how to change things.
export const arrives = 'own';
const PI = Math.PI, TAU = 2 * PI, D = PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, out = (x) => 1 - (1 - clamp(x)) ** 3;
const VOICES = ['T', 'A', 'S', 'B'], AZ = { T: 0, A: 90 * D, S: 180 * D, B: 270 * D };                     // the four machines stand a quarter apart, in the order in which they enter
const SLAM = 109.09, HOME = 113.16, CHORUS = 152.97, LAST = 156.49, STAR = 157.919, GONE = 160.6;       // drawer shut; "home"; all four at once; last chord; last beep; the bag is through
const GOLD = ['PLEASE', 'TAKE', 'YOVR', 'BAG'], SLIP = ['SOME', 'OF', 'US', 'WOULD', 'LIKE', 'TO', 'GO', 'HOME'];

// where the view turns: [second, azimuth that is at the bottom, tilt towards it, nearness, seconds the turn takes]
const VIEW = [[-9, 0, 17, 1.28, 1], [5.15, 90, 15, 1.16, 1.3], [10.6, 180, 15, 1.16, 1.9], [15.05, 270, 13, 1.08, 1.5],
  [19.7, 256, 55, 2.05, 2.3], [22, 196, 56, 2.15, 6.2], [27.9, 180, 14, 1.12, 1.5], [32.05, 0, 12, 1.06, 1.7],                            // along the queue in the niches; soprano; tenor
  [36.6, -30, 3, .92, 2.4], [39.2, -70, 9, 1.32, 4.5], [44.2, -270, 29, 1.72, 1.9], [50.2, -300, 6, .98, 4],                                 // the bag alone; the alto alone, close
  [56.4, -402, 27, 1.55, 2.6], [60.2, -434, 17, 1.10, 2.4], [69.2, -450, 10, 1.24, 2.6], [73.6, -470, 5, 1, 4],                                 // the manager and the bass; the bag again
  [77.4, -630, 20, 1.3, 1.3], [79.4, -810, 20, 1.3, 1], [81, -900, 20, 1.3, .9], [82.6, -1080, 20, 1.3, 1], [84.8, -1040, 5, .94, 2.6], [88.4, -1000, 8, 1.04, 4], [92.7, -960, 0, .88, 1.2], [94, -900, 2, .95, 7.5], [101.5, -1080, 6, 1.04, 6.8], [108.7, -1080, 13, 1.13, .45],
  [113.1, -1080, 2, .90, .5], [113.55, -1260, 11, 1.08, 1.1], [116.6, -1080, 13, 1.16, 1.2], [120.7, -990, 13, 1.16, 1.2], [124.75, -900, 13, 1.16, 1.2], [128.75, -800, 19, 1.16, 1.3], [133.05, -780, 0, .87, 1.2], [134.4, -690, 1, .92, 6.4],
  [140.9, -810, 13, 1.12, 1.4], [143.6, -900, 8, .97, 3], [148.4, -1080, 1, .9, 2.8], [151.3, -1260, 10, 1.04, 1.9], [157.2, -1260, 0, 1.12, 2.8], [160.2, -1260, 0, .94, 2.6]];
// light: [second, red, green, blue, sun in the middle]
const LIGHT = [[0, .80, .84, .90, .5], [18, .94, .94, .94, .75], [28, 1, .98, .92, .6], [29.5, 1.06, .99, .87, .9], [35, 1.04, .98, .88, .8], [37, .90, .92, .98, .6], [44, .84, .86, .96, .5], [46.5, .60, .66, .88, .35], [57, .56, .60, .82, .3], [59.5, .74, .66, .74, .35], [69, .72, .66, .76, .4], [73, .88, .88, .92, .7], [80, .98, .95, .91, .6], [92, 1, .94, .88, .6], [94, .92, .78, .74, .7], [108, 1.12, .80, .66, 1.3],
  [113.1, 1.12, .80, .66, 1.3], [113.4, 1.01, .98, .94, .6], [152, 1.01, .97, .93, .6], [156.5, 1.14, 1.06, .92, 1.9], [158.6, .92, .88, .95, 1.7], [161, .52, .60, .86, .12], [170, .46, .55, .84, 0]];

const NOISE = `float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
const FIG_V = `uniform vec4 uRect;uniform float uAsp,uBend,uSway,uPhase,uArms,uSquash,uFlip;varying vec2 vUv,vP;
void main(){vec2 p=position.xy;vUv=uRect.xy+vec2((uFlip>0.?-p.x:p.x)+.5,p.y)*uRect.zw;float x=p.x*uAsp,y=p.y,low=max(0.,.55-y);
x+=uSway*low*sin(uPhase+y*8.+p.x*4.);y+=uSway*.4*low*sin(uPhase*1.3+p.x*9.);y+=uArms*max(0.,abs(p.x)-.16)*smoothstep(.4,.7,p.y);
x+=uBend*p.y*p.y;y*=1.+uSquash;x*=1.-uSquash*.7;vP=vec2(x,y);gl_Position=projectionMatrix*modelViewMatrix*vec4(x,y,0.,1.);}`;
const FIG_F = `uniform sampler2D map,crk;uniform float uLive,uFlash,uAlpha,uShade,uSeed,uSpot;uniform vec3 uAmb,uTint;varying vec2 vUv,vP;
void main(){vec4 c=texture2D(map,vUv,uShade>0.?3.:-.4);if(uShade>0.){gl_FragColor=vec4(.13,.07,.12,c.a*uShade);return;}if(c.a<.02)discard;c.rgb*=uTint;
float l=dot(c.rgb,vec3(.3,.59,.11));float k=texture2D(crk,vP*.55+uSeed).r;
vec3 paint=(mix(vec3(l),c.rgb,.42)*.58+vec3(.27,.245,.225))*mix(1.,k,.8);vec3 live=mix(vec3(l),c.rgb,1.22);live=live*1.02+uFlash*live*.32;live=mix(live,live/(.55+.5*live),.35);
gl_FragColor=vec4(mix(paint,live,uLive)*mix(uAmb,vec3(1.08,1.02,.92),uSpot),c.a*uAlpha*mix(.9,1.,uLive));}`;

export default async function scene({ root, kit, size, safe, song, signal }) {
  const N = await kit.notes(), SCORE = await kit.json('score.json'), ANCHOR = await kit.json('anchors.json'), { THREE, renderer } = await kit.three();
  const SHEETS = [await kit.sheet('angels'), await kit.sheet('angels2'), await kit.sheet('small')]; await kit.font('Roman', 'cinzel.woff2'); await kit.font('Slip', 'receipt.woff2');
  const raw = (t) => { t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; }; SHEETS.forEach((s) => raw(s.texture)); const day = raw(await kit.texture('sky.webp')), wallT = raw(await kit.texture('wall.webp')); wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.anisotropy = 4;
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ALIAS = { 'c-viola': 'c-violin', 'c-bass': 'c-cello', 'c-timpani': 'c-drum', 'cloud-c': 'cloud-a' };
  const piece = (n) => { for (const s of SHEETS) for (const k of [n, ALIAS[n], 'si-' + n]) if (s.names.includes(k)) { const q = s.at(k), W = s.texture.image.width, H = s.texture.image.height, [w, h] = [q.x, q.y]; return { s, rect: (r) => { const I = s.texture.image, W = I.width, H = I.height; return r.set(q.x / W, 1 - (q.y + q.h) / H, q.w / W, q.h / H); }, asp: q.w / q.h, name: k }; } return null; };

  const world = new THREE.Scene(), cam = new THREE.Camera(); cam.matrixAutoUpdate = false; world.matrixAutoUpdate = false;
  const amb = V3(1, 1, 1), U = { uAmb: { value: amb } }, rnd = kit.random(22);
  const add = (geo, mat, order) => { const m = new THREE.Mesh(geo, mat); m.matrixAutoUpdate = false; m.frustumCulled = false; m.renderOrder = order; world.add(m); return m; };
  const shader = (vertexShader, fragmentShader, uniforms, more = {}) => new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, ...more });
  const tex = (c, repeat) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const board = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const UVV = `varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;

  // ---- cracks in the plaster: borders between random cells, tiling, light where there is none
  const crk = await (async () => {
    const n = 512, [c, g] = board(n, n), I = g.createImageData(n, n), K = 7, pts = []; for (let i = 0; i < K * K; i++) pts.push([rnd(), rnd(), rnd()]);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x / n * K + .32 * Math.sin(y / n * TAU * 3) + .11 * Math.sin((x + y) / n * TAU * 9) + .06 * Math.sin((2 * x - y) / n * TAU * 17), v = y / n * K + .32 * Math.sin(x / n * TAU * 2) + .1 * Math.cos((x - y) / n * TAU * 11) + .06 * Math.sin((x + 2 * y) / n * TAU * 19), cu = Math.floor(u), cv = Math.floor(v); let a = 9, b = 9, w = 0;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = pts[((cv + j + K * 4) % K) * K + (cu + i + K * 4) % K], d = Math.hypot(cu + i + q[0] - u, cv + j + q[1] - v); if (d < a) { b = a; a = d; w = q[2]; } else if (d < b) b = d; }
      const e = b - a, line = e < .02 + .022 * w ? e / (.02 + .022 * w) : 1, s = 255 * (.34 + .66 * line) * (.93 + .07 * w), o = (y * n + x) * 4; I.data[o] = I.data[o + 1] = I.data[o + 2] = s; I.data[o + 3] = 255; if (x === n - 1 && y % 40 === 39) await kit.breathe();      // in pieces: the scene before this one is playing
    }
    g.putImageData(I, 0, 0); return tex(c, true);
  })();

  // ---- heaven: a flat painted ceiling far up; day, night, sun and rays in one layer
  const skyU = { day: { value: day }, crk: { value: crk }, uAmb: U.uAmb, uSun: { value: 1 }, uNight: { value: 0 }, uTurn: { value: 0 }, uFlow: { value: 0 }, uClock: { value: 0 }, uFreeze: { value: 0 }, uSlam: { value: 0 }, uKick: { value: 0 }, uParty: { value: 0 }, uBeat: { value: 0 } };
  const SKY = 12, SKYR = SKY * Math.tan(50 * D), sky = add(new THREE.PlaneGeometry(2 * SKYR, 2 * SKYR).rotateX(PI / 2).translate(0, SKY, 0), shader(UVV, `uniform sampler2D day,crk;uniform vec3 uAmb;uniform float uSun,uNight,uTurn,uFlow,uClock,uFreeze,uSlam,uKick,uParty,uBeat;varying vec2 vUv;varying vec3 vW;${NOISE}
void main(){vec2 p=vW.xz/${SKYR.toFixed(3)};float r=length(p),a=atan(p.y,p.x);vec2 u=vec2(.5,.405)+p*vec2(.56,.56)+uFlow*.005*vec2(sin(p.y*7.+uClock*.5),cos(p.x*6.+uClock*.43))*smoothstep(.05,.4,r);
vec3 c=texture2D(day,u).rgb;float k=texture2D(crk,p*2.3).r;float l=dot(c,vec3(.3,.59,.11));
c=mix(c,vec3(l)*vec3(.95,.97,.93),uFreeze*.55);c*=mix(1.,k,.22+.55*uFreeze+.25*uSlam);
float ray=.5+.5*sin(a*9.+uTurn*.9+sin(a*4.-uTurn*.5));ray*=.5+.5*sin(a*14.-uTurn*1.3);
c*=uAmb;vec3 su=uSun*vec3(1.,.82,.50)*(.10*exp(-r*r*16.)+ray*.24*smoothstep(.02,.16,r)*exp(-r*2.6)*(1.-uFreeze)*(1.+uKick));c=1.-(1.-min(c,1.))*(1.-min(su,1.));
if(uParty>0.){c*=1.-.38*uParty*smoothstep(.0,.25,r+.1);for(int i=0;i<4;i++){float f=float(i),z=f*1.5708,w=z+3.1416+.85*sin(uBeat*1.5708+f*1.5708);vec2 o=vec2(cos(z),sin(z))*.27,q=p-o,n=vec2(cos(w),sin(w));float al=dot(q,n),ac=abs(q.x*n.y-q.y*n.x),e=smoothstep(.34,.10,ac/max(al,.001))*step(0.,al)*exp(-al*.55)*smoothstep(0.,.08,al);vec3 k=i==0?vec3(.20,1.,.50):i==1?vec3(1.,.72,.12):i==2?vec3(1.,.22,.20):vec3(.25,.50,1.);c=1.-(1.-min(c,1.))*(1.-k*e*uParty*(.78+.22*min(uKick,1.)));}}
vec2 g=p*34.;vec2 id=floor(g);float st=step(.90,h1(id))*smoothstep(.13,.0,length(fract(g)-.5-.3*(vec2(h1(id+3.),h1(id+7.))-.5)))*(.5+.5*h1(id+11.));
vec3 n=mix(vec3(.030,.050,.130),vec3(.10,.13,.27),smoothstep(.15,.75,l))*(.7+.6*r)+st*vec3(.9,.93,1.);
c=mix(c,n,uNight);gl_FragColor=vec4(c,1.);}`, skyU, { transparent: false }), 0);

  // ---- the building: rings turned round the axis. A profile is a list of [radius, height]
  const lathe = (prof, seg = 128) => {
    const pos = [], uv = [], ix = []; let len = 0; const L = prof.map((p, i) => (i ? len += Math.hypot(p[0] - prof[i - 1][0], p[1] - prof[i - 1][1]) : 0));
    prof.forEach((p, i) => { for (let j = 0; j <= seg; j++) { const a = j / seg * TAU; pos.push(p[0] * Math.cos(a), p[1], p[0] * Math.sin(a)); uv.push(j / seg, 1 - L[i] / len); } });
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < seg; j++) { const q = i * (seg + 1) + j; ix.push(q, q + 1, q + seg + 1, q + 1, q + seg + 2, q + seg + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
  };
  const beads = [...Array(12)].map(() => new THREE.Vector3());
  // mouldings, one stretch that repeats: seen from below, lit from the middle of heaven
  const cornice = (() => {
    const w = 256, h = 256, [c, g] = board(w, h), band = (y0, y1, stops) => { const s = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([k, q]) => s.addColorStop(k, q)); g.fillStyle = s; g.fillRect(0, y0, w, y1 - y0 + 1); };
    band(0, 40, [[0, '#fff1cf'], [.3, '#e6c98f'], [1, '#8d6a3c']]); band(40, 92, [[0, '#6d5237'], [.15, '#cdb898'], [1, '#e9dcc2']]); band(92, 130, [[0, '#a97f35'], [.35, '#ffe9a6'], [.6, '#d8a544'], [1, '#7a5322']]); band(130, 206, [[0, '#4c3929'], [.2, '#9d8770'], [1, '#d9c8ab']]); band(206, 256, [[0, '#8b632a'], [.4, '#f7d98a'], [.7, '#c08f3b'], [1, '#5c3d1c']]);
    for (let i = 0; i < 4; i++) { const x = i * 64; g.fillStyle = '#efe2c8'; g.fillRect(x + 10, 138, 40, 50); g.fillStyle = '#5b4632'; g.fillRect(x + 50, 140, 8, 52); g.fillRect(x + 10, 186, 44, 7); }
    for (let i = 0; i < 8; i++) { const x = i * 32 + 16; g.fillStyle = '#fff0bd'; g.beginPath(); g.ellipse(x, 111, 10, 14, 0, 0, TAU); g.fill(); g.fillStyle = '#b07f2e'; g.beginPath(); g.ellipse(x + 3, 115, 7, 10, 0, 0, TAU); g.fill(); }
    return tex(c, true);
  })();
  const stoneU = (map, more) => ({ map: { value: map }, crk: { value: crk }, uAmb: U.uAmb, uNight: skyU.uNight, uFreeze: skyU.uFreeze, ...more });
  const STONE = (rep, dark) => `uniform sampler2D map,crk;uniform vec3 uAmb;uniform float uNight,uFreeze;varying vec2 vUv;varying vec3 vW;void main(){vec3 c=texture2D(map,vUv*vec2(${rep})).rgb;float k=texture2D(crk,vUv*vec2(16.,1.7)).r;c*=mix(1.,k,.25+.4*uFreeze);float l=dot(c,vec3(.33));c=mix(c,vec3(l)*vec3(.95,.97,.93),uFreeze*.5);c*=${dark};c*=uAmb;c=mix(c,c*vec3(.34,.42,.72),uNight);gl_FragColor=vec4(c,1.);}`;
  add(new THREE.CylinderGeometry(9, 9, 7.05, 128, 6, true).translate(0, 7.95 - 7.05 / 2, 0), shader(UVV, STONE('16.,1.65', 'mix(.10,.93,smoothstep(-.2,5.2,vW.y))').replace('vUv*vec2(16.,1.65)', 'vec2(vUv.x*16.,1.-(1.-vUv.y)*1.65)').replace('void main', 'uniform float uParty,uBeat;void main').replace('c*=uAmb;', 'c*=uAmb;if(uParty>0.){float b=floor(uBeat),g=smoothstep(0.,.45,uBeat-b),h=vUv.x-(b+g)*.25;vec4 w=max(vec4(0.),cos(6.2832*(h-vec4(0.,.25,.5,.75))));vec3 k=w.x*vec3(.42,.95,.68)+w.y*vec3(1.05,.80,.36)+w.z*vec3(1.05,.46,.42)+w.w*vec3(.48,.66,1.08);c*=mix(vec3(1.),.25+.85*k,uParty*.72);}'), stoneU(wallT, { uParty: skyU.uParty, uBeat: skyU.uBeat }), { transparent: false }), 3);
  add(lathe([[8.42, 9.0], [8.2, 9.02], [8.18, 9.2], [7.95, 9.24], [7.9, 9.42]]), shader(UVV, STONE('60.,1.', '1.02').replace('void main', 'uniform vec3 uPt[12];void main').replace('gl_FragColor=vec4(c,1.);', 'for(int i=0;i<12;i++){float d=abs(fract(vUv.x-uPt[i].x+.5)-.5)*600.,e=uPt[i].y;c+=e*(exp(-d*d*.35)*vec3(1.,.86,.52)*1.5+exp(-d*.45)*vec3(.55,.34,.10)*.6);}gl_FragColor=vec4(c,1.);'), stoneU(cornice, { uPt: { value: beads } })), 5);

  // ---- the gold inscription: one quarter of the ring, four times round; every machine has PLEASE TAKE YOVR BAG at its feet
  const QW = 2048, QH = 160, cut = []; const [goldC, gg] = board(QW, QH);
  { gg.fillStyle = '#000'; gg.fillRect(0, 0, QW, QH); gg.font = '700 134px Roman'; gg.textBaseline = 'alphabetic'; const sp = 52, ws = GOLD.map((w) => gg.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + 3 * sp, k = Math.min(1, 1830 / tot); let x = (QW - tot * k) / 2; gg.fillStyle = '#fff'; GOLD.forEach((w, i) => { cut.push(x / QW, (x + ws[i] * k) / QW); gg.save(); gg.translate(x, 126); gg.scale(k, 1); gg.fillText(w, 0, 0); gg.restore(); x += (ws[i] + sp) * k; }); gg.save(); gg.translate(QW, 80); gg.rotate(PI / 4); gg.fillRect(-20, -20, 40, 40); gg.restore(); gg.save(); gg.translate(0, 80); gg.rotate(PI / 4); gg.fillRect(-20, -20, 40, 40); gg.restore(); }
  const goldT = tex(goldC, true), lit = VOICES.map(() => new THREE.Vector4()), goldU = { map: { value: goldT }, crk: { value: crk }, uAmb: U.uAmb, uNight: skyU.uNight, uFreeze: skyU.uFreeze, uLit: { value: lit }, uCut: { value: cut } };
  add(lathe([[8.42, 9.0], [9.0, 7.95]]), shader(UVV, `uniform sampler2D map,crk;uniform vec3 uAmb;uniform float uNight,uFreeze;uniform vec4 uLit[4];uniform float uCut[8];varying vec2 vUv;varying vec3 vW;
void main(){float q=(vUv.x+.125)*4.;int i=int(mod(q,4.));float x=fract(q);float m=smoothstep(.35,.6,texture2D(map,vec2(q,vUv.y),-.5).r),e=texture2D(map,vec2(q-.0022,vUv.y+.03)).r;vec4 L=i==0?uLit[0]:i==1?uLit[1]:i==2?uLit[2]:uLit[3];
float on=x<uCut[1]+.01?L.x:x<uCut[3]+.01?L.y:x<uCut[5]+.01?L.z:L.w;if(x<uCut[0]-.012||x>uCut[7]+.012)on=0.;float k=texture2D(crk,vUv*vec2(20.,.8)).r;
vec3 bg=mix(vec3(.10,.13,.27),vec3(.16,.21,.40),vUv.y)*mix(1.,k,.35);float ed=smoothstep(.0,.07,vUv.y)*smoothstep(1.,.93,vUv.y);bg=mix(vec3(.72,.53,.24),bg,ed);bg*=1.-.6*e*(1.-m);
vec3 au=mix(vec3(.62,.43,.17),vec3(1.,.86,.50),smoothstep(.15,.85,vUv.y))*mix(1.,k,.3);float dim=1.-uFreeze*.45;vec3 c=mix(bg,au*.92,m)*uAmb*dim;c=mix(c,c*vec3(.34,.42,.72),uNight);
float hal=texture2D(map,vec2(q,vUv.y),4.2).r;c=mix(c,vec3(1.,.96,.74),m*on);c+=on*(1.-m)*vec3(.95,.62,.18)*(hal*hal*1.5+.04);gl_FragColor=vec4(c,1.);}`, goldU), 6);

  // ---- cut-outs: puppets of paint that come alive. Every one is a bendable sheet with its foot at the origin
  const sheetGeo = new THREE.PlaneGeometry(1, 1, 12, 16).translate(0, .5, 0), quad = new THREE.PlaneGeometry(1, 1);
  const puppet = (name, order, shadow = true) => {
    const p = piece(name), u = () => ({ map: { value: p.s.texture }, crk: { value: crk }, uRect: { value: p.rect(new THREE.Vector4()) }, uAsp: { value: p.asp }, uBend: { value: 0 }, uSway: { value: 0 }, uPhase: { value: 0 }, uArms: { value: 0 }, uSquash: { value: 0 }, uFlip: { value: 0 }, uLive: { value: 0 }, uFlash: { value: 0 }, uAlpha: { value: 1 }, uSpot: { value: 0 }, uShade: { value: 0 }, uSeed: { value: rnd() }, uAmb: U.uAmb, uTint: { value: V3(1, 1, 1) } });
    const a = u(), body = add(sheetGeo, shader(FIG_V, FIG_F, a), order), b = { ...a, uShade: { value: .3 } }, sh = shadow ? add(sheetGeo, shader(FIG_V, FIG_F, b), order - 1) : null;
    return { u: a, b, body, sh, name, asp: p.asp, show(n, flip = 0) { a.uFlip.value = flip; if (n === this.name) return; const q = piece(n); if (!q) return; this.name = n; this.asp = q.asp; a.map.value = q.s.texture; q.rect(a.uRect.value); a.uAsp.value = q.asp; }, order(o) { body.renderOrder = o; if (sh) sh.renderOrder = o - 1; }, see(on) { body.visible = on; if (sh) sh.visible = on; } };
  };
  // matrix of a sheet whose foot is at azimuth az, zenith angle z, distance r, standing towards the zenith and facing the eye; h high; roll in radians
  const right = V3(), upv = V3(), nor = V3(), foot = V3(), tmp = new THREE.Matrix4();
  const place = (M, az, z, r, h, roll = 0, sx = 1, side = 0, rise = 0) => {
    const zc = z - Math.atan(h / 2 / r); az += side / (r * Math.sin(Math.max(.15, z)) + 1e-6); z -= rise / r; const ca = Math.cos(az), sa = Math.sin(az), cz = Math.cos(zc), sz = Math.sin(zc), c = Math.cos(roll), s = Math.sin(roll);
    right.set(-sa, 0, ca); upv.set(-cz * ca, sz, -cz * sa); nor.set(-sz * ca, -cz, -sz * sa); foot.set(Math.sin(z) * ca * r, Math.cos(z) * r, Math.sin(z) * sa * r);
    M.set((right.x * c + upv.x * s) * h * sx, (upv.x * c - right.x * s) * h, nor.x * h, foot.x, (right.y * c + upv.y * s) * h * sx, (upv.y * c - right.y * s) * h, nor.y * h, foot.y, (right.z * c + upv.z * s) * h * sx, (upv.z * c - right.z * s) * h, nor.z * h, foot.z, 0, 0, 0, 1); return M;
  };

  // ---- when a voice sounds, and who has the tune
  const spans = {}, tune = {}; for (const v of VOICES) { const L = []; for (const [t, d] of SCORE.voices[v]) { const q = L.at(-1); if (q && t - q[1] < .85) q[1] = Math.max(q[1], t + d); else L.push([t, t + d]); } spans[v] = L; tune[v] = SCORE.entries.filter((e) => e.v === v || e.t[0] > CHORUS - .1); }
  const env = (L, t, up, down, before = .1) => { let a = 0; for (const [x, y] of L) { if (x - before > t) break; if (t > y + down) continue; a = Math.max(a, ease((t - x + before) / up) * (1 - ease((t - y) / down))); } return a; };
  const entry = (v, t) => { let e = null; for (const q of tune[v]) if (q.t[0] <= t) e = q; else break; return e; };
  const HARP = { T: 'harpsichord_tenor', A: 'harpsichord_alto', S: 'harpsichord_soprano', B: 'harpsichord_bass' }, BOW = { T: 'cello', A: 'viola', S: 'violin', B: 'cello_low' };
  const near = (part, t, f = .2) => N.hit(part, t, f);

  // ---- the four machines: shadow, two wings, body, light of the screen
  const glowMat = (rgb, soft = 6) => shader(UVV, `uniform float uA;varying vec2 vUv;varying vec3 vW;void main(){vec2 p=vUv*2.-1.;float r=dot(p,p);gl_FragColor=vec4(vec3(${rgb})*uA*(exp(-r*${soft.toFixed(1)})-exp(-${soft.toFixed(1)})),1.);}`, { uA: { value: 0 } }, { blending: THREE.AdditiveBlending });
  const SPOT = { screen: 0, scan: 1, mouth: 2, lamp: 3 }, spot = (m, n) => ANCHOR[m.fig.name][SPOT[n]];                                      // anchors.json: where things sit on a machine, as parts of its width and height
  const wingP = piece('wing');
  const M = {}; VOICES.forEach((v, i) => {
    const m = { v, az: AZ[v], fig: puppet(`${v.toLowerCase()}-open`, 40), wings: wingP ? [puppet('wing', 38, false), puppet('wing', 38, false)] : [], glow: add(quad, glowMat('.62,.82,1.', 5), 45), halo: add(quad, glowMat('1.,.86,.55', 5), 44), mat: new THREE.Matrix4(), h: { T: 4.6, A: 4.6, S: 4.4, B: 4.1 }[v] }; M[v] = m;
  });
  const anchor = (m, n) => { const a = spot(m, n), u = m.fig.u, f = u.uFlip.value ? -1 : 1, x0 = (a[0] - .5) * f, y0 = a[1]; let x = x0 * m.fig.asp, y = y0 + u.uArms.value * Math.max(0, Math.abs(x0) - .16) * ease((y0 - .4) / .3); x += u.uBend.value * y0 * y0; y *= 1 + u.uSquash.value; x *= 1 - u.uSquash.value * .7; return V3(x, y, 0).applyMatrix4(m.mat); };
  const bill = (mesh, p, w, h = w) => { nor.copy(p).normalize().negate(); right.set(-camR.x, -camR.y, -camR.z).negate(); upv.copy(nor).cross(right).normalize(); right.copy(upv).cross(nor); mesh.matrix.set(right.x * w, upv.x * h, nor.x, p.x, right.y * w, upv.y * h, nor.y, p.y, right.z * w, upv.z * h, nor.z, p.z, 0, 0, 0, 1); mesh.matrixWorldNeedsUpdate = true; };
  const camR = V3(1, 0, 0), camU = V3(), camF = V3();

  // ---- everybody else: cherubs who play, customers in the niches who wait, the manager on his cloud
  const spanOf = (parts, gap = 1.3) => { const L = []; for (const n of parts.flatMap((p) => N.parts[p] ?? []).sort((x, y) => x[0] - y[0])) { const q = L.at(-1); if (q && n[0] - q[1] < gap) q[1] = Math.max(q[1], n[0] + n[1]); else L.push([n[0], n[0] + Math.max(.12, n[1])]); } return L; };
  const CHERUBS = [['c-drum', ['kick'], 29, 37, 1.75], ['c-keys', ['till_keys', 'reader_clicks'], 61, 37, 1.6], ['c-violin', ['violin'], 45, 23, 1.7], ['c-drawer', ['cash_drawer'], 119, 37.5, 1.75], ['c-viola', ['viola'], 147, 36, 1.7], ['c-cello', ['cello'], 134, 22, 1.8], ['c-timpani', ['timpani'], 211, 37.5, 1.8], ['c-bass', ['double_bass', 'cello_low'], 240, 36, 2.0]]
    .map(([name, parts, az, z, h], i) => ({ name, parts, az: az * D, z: z * D, h, i, L: spanOf(parts), fig: puppet(piece(name) ? name : 'cherub', 34), flip: name in ALIAS ? 1 : 0 })); CHERUBS.forEach((c) => { c.fig.u.uFlip.value = c.flip; });
  const QUEUE = [...Array(16)].map((_, i) => { const j = i % 4, name = 'q-' + 'abcd'[j]; return { name, part: 'pizzicato/' + ['violin', 'viola', 'cello', 'double_bass'][j], az: (11.25 + 22.5 * i) * D, i, fig: puppet(piece(name) ? name : 'cherub', 8, false), L: spanOf(['pizzicato/' + ['violin', 'viola', 'cello', 'double_bass'][j]], 2) }; });
  const boss = { fig: puppet(piece('manager') ? 'manager' : 'b-open', 43), cloud: puppet(piece('cloud-a') ? 'cloud-a' : 'cherub', 38, false), L: spanOf(['organ_pedal', 'bass_guitar'], 1.5), mat: new THREE.Matrix4() };
  const CLOUDS = piece('cloud-a') ? [[14, 41, 2.0, 'a', 0], [38, 43, 2.3, 'b', 1], [58, 42, 1.9, 'c', 0], [104, 43, 2.2, 'a', 1], [128, 42, 2.0, 'c', 1], [152, 43, 2.3, 'b', 0], [194, 42, 2.0, 'c', 0], [217, 43, 2.3, 'a', 0], [246, 42, 2.1, 'b', 1], [286, 43, 2.0, 'c', 1], [340, 42.5, 2.2, 'b', 0]].map(([az, z, h, k, flip], i) => { const q = puppet('cloud-' + k, i % 4 === 1 ? 20 : 4, false); q.u.uFlip.value = flip; return { az: az * D, z: z * D, h, i, fig: q }; }) : [];

  // ---- the receipts: what the machine really wants to say. One long strip with the words, its path is worked out every picture
  const SW = 2048, SH = 112, slipW = []; const [slipC, sg] = board(SW, SH); let slipEnd = 0;
  { sg.fillStyle = '#fff'; sg.fillRect(0, 0, SW, SH); sg.font = '132px Slip'; sg.fillStyle = '#000'; const sp = sg.measureText(' ').width, tot = SLIP.reduce((a, w) => a + sg.measureText(w).width, 0) + 7 * sp, k = Math.min(1.12, (SW - 90) / tot); let x = 45; for (const w of SLIP) { const q = sg.measureText(w).width * k; slipW.push(x / SW, (x + q) / SW); sg.save(); sg.translate(x, 97); sg.scale(k, 1.12); sg.fillText(w, 0, 0); sg.restore(); x += q + sp * k; } slipEnd = x; }
  const slipT = tex(slipC), SEG = 72;
  const strip = (order) => {
    const g = new THREE.BufferGeometry(), n = SEG + 1; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 4), 2)); g.setAttribute('sh', new THREE.BufferAttribute(new Float32Array(n * 2), 1)); const ix = []; for (let i = 0; i < SEG; i++) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); g.setIndex(ix);
    const u = { map: { value: slipT }, uOn: { value: new Float32Array(8) }, uCut: { value: slipW }, uAmb: U.uAmb, uA: { value: 1 }, uLen: { value: 1 } };
    return { g, u, mesh: add(g, shader(`attribute float sh;varying vec2 vUv;varying float vS;void main(){vUv=uv;vS=sh;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, `uniform sampler2D map;uniform float uOn[8],uCut[16],uA;uniform vec3 uAmb;varying vec2 vUv;varying float vS;
void main(){float ink=(vUv.x>0.&&vUv.x<1.)?1.-texture2D(map,vUv,-.6).r:0.;float on=0.;for(int i=0;i<8;i++)if(vUv.x>uCut[i*2]-.006&&vUv.x<uCut[i*2+1]+.006)on=uOn[i];
vec3 p=vec3(.99,.975,.94)*vS;float e=smoothstep(.0,.03,vUv.y)*smoothstep(1.,.97,vUv.y);p*=mix(.72,1.,e);
vec3 c=mix(p,mix(mix(vec3(.70,.68,.69)*vS,vec3(.06,.05,.09),min(on,1.)),vec3(.86,.05,.03),clamp(on-1.,0.,1.)),ink);gl_FragColor=vec4(c*mix(vec3(1.),uAmb,.35),uA);}`, u), order), sh: add(g, shader(`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy+vec2(.02,-.035),position.z,1.);}`, `uniform float uA;varying vec2 vUv;void main(){gl_FragColor=vec4(.1,.05,.1,.28*uA);}`, { uA: u.uA }), order - 1) };
  };
  const slips = {}; VOICES.forEach((v) => { slips[v] = strip(50); });
  // a smooth way through points, asked by length
  const way = (pts) => { const o = [], n = 14; for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } o.push(pts.at(-1).slice()); let s = 0; o.forEach((p, i) => { if (i) s += Math.hypot(p[0] - o[i - 1][0], p[1] - o[i - 1][1]); p[2] = s; }); return o; };
  const at = (W, s, r) => { const L = W.at(-1)[2]; if (s >= L) { const a = W.at(-2), b = W.at(-1), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; r[0] = b[0] + (b[0] - a[0]) / d * (s - L); r[1] = b[1] + (b[1] - a[1]) / d * (s - L); return r; } let i = 0, j = W.length - 1; while (j - i > 1) { const m = (i + j) >> 1; if (W[m][2] <= s) i = m; else j = m; } const k = (s - W[i][2]) / (W[j][2] - W[i][2] || 1); r[0] = mix(W[i][0], W[j][0], k); r[1] = mix(W[i][1], W[j][1], k); return r; };
  const pa = [0, 0], pb = [0, 0];
  // out: how much paper is out, tall: height of the strip, all in heights of the machine. The first word is at the far end
  const layStrip = (S, W, outLen, tall, clock, wave) => {
    const P = S.g.attributes.position, T = S.g.attributes.uv, H = S.g.attributes.sh, full = tall * SW / SH, L = Math.max(.001, outLen);
    for (let i = 0; i <= SEG; i++) {
      const s = L * i / SEG; at(W, s, pa); at(W, s + .012, pb); let dx = pb[0] - pa[0], dy = pb[1] - pa[1]; const q = Math.hypot(dx, dy) || 1; dx /= q; dy /= q; const w = wave * Math.min(1, s * 1.5) * Math.sin(s * 5.2 - clock * 2.6), nx = dy, ny = -dx, g = Math.min(1, .35 + s * 5), k = tall / 2 * g, X = pa[0] + nx * w, Y = pa[1] + ny * w, u = (L - s) / full, f = .93 + .09 * Math.cos(s * 5.2 - clock * 2.6);
      P.setXYZ(2 * i, X + nx * k, Y + ny * k, .02); P.setXYZ(2 * i + 1, X - nx * k, Y - ny * k, .02); T.setXY(2 * i, u, 1); T.setXY(2 * i + 1, u, 0); H.setX(2 * i, f); H.setX(2 * i + 1, f * .97);
    } P.needsUpdate = T.needsUpdate = H.needsUpdate = true;
  };

  // ---- the bag, its light, the red rays of the scanners
  const bagFig = puppet('bag', 48, false), bagGlow = add(quad, glowMat('1.,.88,.62', 3.5), 30), star = add(quad, glowMat('1.,.10,.06', 9), 70), starCore = add(quad, glowMat('1.,.85,.75', 40), 71);
  const rays = {}; VOICES.forEach((v) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1]), 2)); rays[v] = { g, mesh: add(g, shader(UVV, `uniform float uA,uS;varying vec2 vUv;varying vec3 vW;void main(){float q=vUv.y/max(vUv.x,.001),w=q*7.+uS,d=abs(fract(w)-.5)/max(fwidth(w),.0001),l=smoothstep(1.7,.3,d),e=smoothstep(.965,1.,vUv.x);gl_FragColor=vec4(vec3(1.,.07,.04)*uA*(.07+1.1*l+1.2*e)+vec3(.35)*uA*l*l*e,1.);}`, { uA: { value: 0 }, uS: { value: 0 } }, { blending: THREE.AdditiveBlending }), 49) }; });

  // ---- small things that fly: coins and flakes of plaster, thrown by their notes. Nothing is remembered: age gives the place
  const flock = (n, order, frag) => { const m = new THREE.InstancedMesh(quad, shader(`attribute vec3 tone;varying vec2 vUv;varying vec3 vT;void main(){vUv=uv;vT=tone;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`, frag, U), n); m.geometry = quad.clone(); m.geometry.setAttribute('tone', new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3)); m.frustumCulled = false; m.renderOrder = order; m.matrixAutoUpdate = false; world.add(m); return { m, n, k: 0, begin() { this.k = 0; }, put(p, a, b, c, s, x, y, z, sy = s) { if (this.k >= n) return; q4.setFromEuler(eu.set(a, b, c)); tmp.compose(p, q4, sc.set(s, sy, s)); m.setMatrixAt(this.k, tmp); m.geometry.attributes.tone.setXYZ(this.k++, x, y, z); }, end() { m.count = this.k; m.instanceMatrix.needsUpdate = true; m.geometry.attributes.tone.needsUpdate = true; m.visible = this.k > 0; } }; };
  const q4 = new THREE.Quaternion(), q5 = new THREE.Quaternion(), AX = V3(1, 0, 0), eu = new THREE.Euler(), sc = V3(), fly = V3();
  const coins = flock(260, 55, `uniform vec3 uAmb;varying vec2 vUv;varying vec3 vT;void main(){vec2 p=vUv*2.-1.;float r=length(p);if(r>1.)discard;float e=smoothstep(.70,.76,r)-smoothstep(.92,1.,r);vec3 c=mix(vec3(.80,.55,.16),vec3(1.,.88,.45),.5+.5*sin(p.x*2.2+p.y*3.1+vT.y*9.));c=mix(c,vec3(1.,.95,.68),e*.7);c*=.8+.35*vT.x;gl_FragColor=vec4(c,smoothstep(1.,.95,r)*vT.z);}`);
  const flakes = flock(300, 54, `uniform vec3 uAmb;varying vec2 vUv;varying vec3 vT;void main(){vec2 p=vUv*2.-1.;float a=atan(p.y,p.x),r=length(p)*(1.+.22*sin(a*3.+vT.y*20.)+.12*sin(a*7.+vT.y*50.));if(r>.86)discard;vec3 c=mix(vec3(.93,.88,.80),vec3(.62,.72,.86),vT.y*.6)*(.72+.35*vT.x);gl_FragColor=vec4(c*uAmb,vT.z);}`);
  const hash = (a, b = 0, c = 0) => { let x = Math.imul(a * 374761 + b * 668265 + c * 97 + 1013, 1274126177); x = Math.imul(x ^ (x >>> 13), 1103515245); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  const recent = (part, t, back, f) => { const L = N.parts[part]; let i = N.count(part, t) - 1; for (; i >= 0 && t - L[i][0] < back; i--) f(L[i], i, t - L[i][0]); };

  const RUN = [['harpsichord_octave', PI / 4], ...VOICES.map((v) => ['harpsichord_second/' + v, AZ[v]])], ORGAN = spanOf(['organ'], .6);

  // ---- the shop's ceiling: tiles in a metal grid, close to the eye
  const TS = 1.02, TN = 13, TY = 2.7, tiles = [], lampAt = (i, j) => ((i % 4) === 2 && (j % 3) === 1);
  for (let j = 0; j < TN; j++) for (let i = 0; i < TN; i++) { const x = (i - (TN - 1) / 2) * TS, z = (j - (TN - 1) / 2) * TS; tiles.push({ i, j, x, z, a: rnd(), b: rnd(), c: rnd(), lamp: lampAt(i, j) }); }
  const OPEN = [[.16, 1.2, 0], [.1, 2.6, .5], [.1, 2.6, -.5], [4.6, 0, 1.5], [5, 0, 2.5], [10.6, -1.5, 0], [14.2, 0, -1.5]]; for (const q of tiles) q.t = Math.min(...OPEN.map(([t0, x, z]) => { const d = Math.hypot(q.x - x, q.z - z); return t0 + (d < 1.6 ? d * .7 : 1.3 + (d - 1.6) * 3.1); })) + q.b * .4; tiles.sort((a, b) => a.t - b.t);
  const tileT = (() => { const [c, g] = board(512, 512); g.fillStyle = '#d9d8d1'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { const s = rnd() * 2.2 + .5; g.fillStyle = `rgba(70,66,58,${(.10 + rnd() * .35).toFixed(2)})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, s * (1 + rnd() * 1.6), s, rnd() * 3, 0, 7); g.fill(); } for (let i = 0; i < 5; i++) { const x = rnd() * 512, y = rnd() * 512, r = 40 + rnd() * 90, s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, 'rgba(150,130,90,.10)'); s.addColorStop(.85, 'rgba(140,115,70,.16)'); s.addColorStop(1, 'rgba(140,115,70,0)'); g.fillStyle = s; g.fillRect(0, 0, 512, 512); } const s = g.createLinearGradient(0, 0, 512, 512); s.addColorStop(0, 'rgba(255,255,255,.12)'); s.addColorStop(1, 'rgba(0,0,0,.10)'); g.fillStyle = s; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(40,38,34,.5)'; g.lineWidth = 8; g.strokeRect(0, 0, 512, 512); return tex(c); })();
  const old = kit.before(), oldT = old.texture, tileU = { map: { value: tileT }, old: { value: oldT }, uLine: { value: 9 }, uWin: { value: new THREE.Vector2() }, uDim: { value: 1 }, uFlick: { value: 1 } };
  const tileM = new THREE.InstancedMesh(quad, shader(`attribute vec3 tone;varying vec2 vUv;varying vec3 vT;varying float vFace;void main(){vUv=uv;vT=tone;vec4 q=modelViewMatrix*instanceMatrix*vec4(position,1.);vec3 n=normalize((modelViewMatrix*instanceMatrix*vec4(0.,0.,1.,0.)).xyz);vFace=abs(dot(n,normalize(q.xyz)));gl_Position=projectionMatrix*q;}`,
    `uniform sampler2D map,old;uniform vec2 uWin;uniform float uLine,uDim,uFlick;varying vec2 vUv;varying vec3 vT;varying float vFace;void main(){vec2 s=gl_FragCoord.xy/uWin;vec2 w=vUv-.5;w=vT.y<.25?w:vT.y<.5?vec2(-w.y,w.x):vT.y<.75?-w:vec2(w.y,-w.x);vec3 c=texture2D(map,w+.5).rgb*(.62+.38*vFace)*(.80+.18*fract(vT.y*7.3))*uDim;
if(vT.x>.5){vec2 p=abs(vUv-.5);float f=smoothstep(.47,.45,max(p.x,p.y));float tube=exp(-pow((abs(vUv.x-.5)-.2)*9.,2.))*.35;c=mix(vec3(.55),vec3(.90,.97,.95)*(.86+tube)*uFlick,f);}
float k=smoothstep(.02,.30,uLine-s.x);c=mix(texture2D(old,s).rgb*.9,c,k);gl_FragColor=vec4(c,vT.z);}`, tileU), TN * TN); tileM.geometry = quad.clone(); tileM.geometry.setAttribute('tone', new THREE.InstancedBufferAttribute(new Float32Array(TN * TN * 3), 3)); tileM.frustumCulled = false; tileM.renderOrder = 60; tileM.matrixAutoUpdate = false; world.add(tileM);
  const grid = {}; const bars = []; tiles.forEach((q) => { grid[q.i + ',' + q.j] = q; }); for (let i = 0; i <= TN; i++) for (let j = 0; j < TN; j++) for (const d of [0, 1]) { const c = (i - TN / 2) * TS, e = (j - (TN - 1) / 2) * TS, two = d ? [grid[(i - 1) + ',' + j], grid[i + ',' + j]] : [grid[j + ',' + (i - 1)], grid[j + ',' + i]]; bars.push({ x: d ? c : e, z: d ? e : c, d, s: rnd(), w: rnd(), two: two.filter(Boolean) }); }
  const barM = new THREE.InstancedMesh(quad.clone(), shader(`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`, `uniform sampler2D old;uniform vec2 uWin;uniform float uLine,uDim;varying vec2 vUv;void main(){vec2 s=gl_FragCoord.xy/uWin;vec3 c=mix(vec3(.52),vec3(.93,.94,.92),smoothstep(.0,.35,vUv.y)*smoothstep(1.,.65,vUv.y))*uDim;c=mix(texture2D(old,s).rgb*.8,c,smoothstep(.02,.30,uLine-s.x));gl_FragColor=vec4(c,1.);}`, tileU), bars.length); barM.frustumCulled = false; barM.renderOrder = 61; barM.matrixAutoUpdate = false; world.add(barM);
  const hits = [.32, ...VOICES.flatMap((v) => SCORE.voices[v].map((q) => q[0]))].sort((a, b) => a - b); let last = -1, many = 0;   // each falls with a note, never more than three with the same
  tiles.forEach((q) => { let h = hits.findIndex((x) => x >= Math.min(19, q.t)); h = Math.max(h, last); if (h === last) many++; else many = 1; if (many > (h < 6 ? 6 : 4)) { h++; many = 1; } last = h; q.t = hits[h] + .10 * q.a * (h ? 1 : 0); }); tiles[0].t = hits[0];
  const oldQuad = add(new THREE.PlaneGeometry(2, 2), shader(`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`, `uniform sampler2D old;uniform float uLine;varying vec2 vUv;void main(){float d=vUv.x-uLine;float g=exp(-abs(d)*260.)+.35*exp(-abs(d)*24.);vec4 c=vec4(texture2D(old,vUv).rgb,step(0.,d));vec3 r=vec3(1.,.10,.05);gl_FragColor=vec4(mix(c.rgb,r+vec3(.2)*exp(-abs(d)*500.),clamp(g,0.,1.)),max(c.a,clamp(g,0.,1.)));}`, { old: { value: oldT }, uLine: tileU.uLine }), 80);

  // ---- the picture of one second
  const lerpList = (L, t, r) => { let i = 0; while (i < L.length - 2 && L[i + 1][0] <= t) i++; const a = L[i], b = L[i + 1], k = ease((t - a[0]) / (b[0] - a[0])); for (let j = 1; j < a.length; j++) r[j - 1] = mix(a[j], b[j], k); return r; }, li = [1, 1, 1, 1];
  const floor = new THREE.Color(), aim = V3(), bagAt = V3(), v0 = V3(), v1 = V3(), v2 = V3();
  let F = 700, shiftX = 0, tiltNow = 0, slim = 0;                             // slim: 1 in a narrow window (a phone held upright)
  const camera = (f, t, party) => {
    const pan = ease((t - 111.05) / .95) * (1 - ease((t - HOME) / .5)); shiftX = pan * .20 * f.safe.w;
    let y = VIEW[0][1], ti = VIEW[0][2], zo = VIEW[0][3]; for (const k of VIEW) { if (t < k[0]) break; const p = ease((t - k[0]) / k[4]); y = mix(y, k[1], p); ti = mix(ti, k[2], p); zo = mix(zo, k[3], p); }
    const S = f.safe, thump = near('kick', t, .14) * .010 * (party ? 1 : .6); slim = clamp((1 - .82 * S.w / (.72 * S.h)) * 5); ti = mix(ti, Math.min(ti, 44), slim); tiltNow = ti; F = Math.min(.72 * S.h, .80 * S.w) * mix(zo, 1 + (zo - 1) * .4, slim) * (1 + thump); const a = y * D, b = ti * D + f.pointer[1] * .015, w = size.w, h = size.h, cx = S.x + S.w / 2 + shiftX - f.pointer[0] * F * .012, cy = S.y + S.h * .44, n = .1;
    camF.set(Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b)); camU.set(-Math.cos(a) * Math.cos(b), Math.sin(b), -Math.sin(a) * Math.cos(b)); camR.set(-Math.sin(a), 0, Math.cos(a));
    cam.matrix.makeBasis(camR, camU, nor.copy(camF).negate()); cam.matrixWorld.copy(cam.matrix); cam.matrixWorldInverse.copy(cam.matrix).invert();
    cam.projectionMatrix.makePerspective(-cx * n / F, (w - cx) * n / F, cy * n / F, -(h - cy) * n / F, n, 200); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); return a;
  };

  const draw = (f) => {
    const t = clamp(f.t, 0, song.duration), frozen = t >= SLAM && t < HOME, fz = clamp((t - SLAM) / .05) * (1 - clamp((t - HOME + .02) / .06)), clock = t < SLAM ? t : frozen ? SLAM : t - (HOME - SLAM), party = t >= HOME && t < CHORUS - .2, beat = N.beat(t), rise = ease((t - LAST - .1) / 3.3), night = ease((t - 158.4) / 3.2);
    lerpList(LIGHT, t, li); const flick = frozen ? .97 + .03 * Math.sign(Math.sin(t * 19) + Math.sin(t * 13)) : 1; amb.set(li[0], li[1], li[2]); if (fz > 0) amb.lerp(v0.set(.70, .80, .78).multiplyScalar(flick), fz);
    const boom = near('timpani', t, .5) * .10 + near('coins', t, .5) * .10; amb.multiplyScalar(1 + boom + (party ? near('kick', t, .12) * .05 : 0));
    const yaw = camera(f, t, party), strings = Math.max(...Object.values(BOW).map((p) => (N.last(p, t)?.age ?? 9) < (N.last(p, t)?.d ?? 0) + .2 ? 1 : 0));
    skyU.uSun.value = li[3] * (1 - fz * .75); skyU.uNight.value = night; skyU.uTurn.value = clock * .35; skyU.uClock.value = clock; skyU.uFlow.value = 1; skyU.uFreeze.value = fz; skyU.uSlam.value = near('cash_drawer', t, .5) * (frozen ? 1 : 0); skyU.uBeat.value = beat; skyU.uParty.value = party ? ease((t - HOME - .1) / .5) * (1 - ease((t - CHORUS + 1.2) / .9)) : 0; skyU.uKick.value = near('kick', t, .16) + (frozen ? 0 : 1.1 * env(ORGAN, t, .3, 1));

    // the bag: higher with every entry of the tune, pushed away by whoever grabs for it
    let up = 0; for (const e of SCORE.entries) if (t > e.t[0]) up += ease((t - e.t[0]) / 2.6); up /= SCORE.entries.length; const hh = near('carrier_bag', t, .09), snap = near('bag_snap', t, .16), leave = ease((t - LAST) / (GONE - LAST)), pop = ease((t - 157.2) / 3.2);
    let bx = .30 * Math.sin(clock * .53) + .16 * Math.sin(clock * 1.17 + 1), bz = .30 * Math.cos(clock * .47 + .6) + .16 * Math.sin(clock * .93); let bd = mix(4.5, 8.4, up); if (t < 3) bd = mix(2.4, bd, ease(t / 3));
    let grab = {}; for (const v of VOICES) { let g = 0; for (const e of tune[v]) { const x = t - e.t[0]; if (x < 0) break; if (x < 3 && e.t[0] < CHORUS - 1) g += Math.exp(-x * 1.6) * Math.min(1, x * 9) * (e.t[0] > 78 && e.t[0] < SLAM ? 1 : .35); } grab[v] = Math.min(1.2, g); bx -= Math.cos(AZ[v]) * grab[v] * .85 * bd / 6; bz -= Math.sin(AZ[v]) * grab[v] * .85 * bd / 6; }
    bx *= 1 - leave; bz *= 1 - leave; const shift = (1 - leave) * bd * (.05 + .0045 * Math.min(24, tiltNow)); bd = mix(bd, 40, pop ** 2.2); bagAt.set(bx - Math.cos(yaw) * shift, bd, bz - Math.sin(yaw) * shift);
    const bagH = 2.1; { const u = bagFig.u, r = bagAt.length(), wob = party ? Math.sin(beat * PI) * .16 : .1 * Math.sin(clock * .8); nor.copy(bagAt).normalize().negate(); upv.copy(camU).addScaledVector(nor, -camU.dot(nor)).normalize(); right.copy(upv).cross(nor); const c = Math.cos(wob), s = Math.sin(wob), h = bagH * (1 + .10 * snap), w = h * (1 + .22 * snap + .10 * hh);
      const o = bagAt.clone().addScaledVector(upv, -h / 2); bagFig.body.matrix.set((right.x * c + upv.x * s) * w, (upv.x * c - right.x * s) * h, nor.x, o.x, (right.y * c + upv.y * s) * w, (upv.y * c - right.y * s) * h, nor.y, o.y, (right.z * c + upv.z * s) * w, (upv.z * c - right.z * s) * h, nor.z, o.z, 0, 0, 0, 1); bagFig.body.matrixWorldNeedsUpdate = true;
      u.uSway.value = .05 + .30 * hh; u.uPhase.value = clock * 2 + N.count('carrier_bag', t) * 2.1; u.uArms.value = -.35 * hh + .25 * snap; u.uSquash.value = -.10 * hh + .12 * snap; u.uBend.value = .06 * Math.sin(clock * 1.3) + .10 * hh * (N.count('carrier_bag', t) % 2 ? 1 : -1); u.uLive.value = 1 - fz * .85; u.uFlash.value = .10 + .5 * hh + .5 * snap; u.uAlpha.value = 1 - ease((t - GONE + .5) / .5); bagFig.see(t < GONE); bill(bagGlow, bagAt, bagH * (2.4 + .8 * hh)); bagGlow.material.uniforms.uA.value = (.07 + .20 * hh + .15 * leave) * (1 - fz * .6) * (1 - night) * (1 + leave); }

    // second harpsichords and the octave stop: lights that run round the gilded beads, higher notes further on
    { let k = 0; beads.forEach((b) => b.set(0, 0, 0)); if (!frozen) for (const [part, az] of RUN) recent(part, t, .7, (n, i, a) => { if (k < 12 && (t < SLAM || n[0] >= HOME)) beads[k++].set((az + ((n[2] ?? 60) - 66) * 5.2 * D) / TAU, Math.exp(-a / .2) * (.5 + .5 * n[3]), 0); }); }

    // the machines
    for (const v of VOICES) {
      const m = M[v], u = m.fig.u, e = entry(v, t), sings = e && t < e.end + .3, speaker = frozen && v === 'T'; let live = env(spans[v], t, .22, 1.1), lead = e ? ease((t - e.t[0] + .15) / .4) * (1 - ease((t - e.end) / .9)) : 0; if (t > LAST) live = Math.max(live, 1);
      if (frozen) { live = speaker ? ease((t - SLAM - .55) / .25) : 0; lead = live; } else if (t >= HOME && t < CHORUS + 4) live = Math.max(live, .25 + .55 * ease((t - HOME) / .3));
      const hN = N.last(HARP[v], t), harp = frozen ? 0 : near(HARP[v], t, .13), odd = hN ? (hN.i % 2 ? 1 : -1) : 1, bow = frozen ? 0 : near(BOW[v], t, .4), dance = party ? live : 0, b = beat + (v === 'A' || v === 'B' ? .5 : 0), hop = Math.abs(Math.sin(b * PI)) * dance, half = Math.floor(b / 2 + 1e-4) % 2, talk = speaker ? N.now('voice', t).length ? 1 : 0 : 0;
      const low = v.toLowerCase(), pose = dance > .5 ? (Math.floor(b / 2 + 1e-4) % 4 === 3 ? 'open' : 'dance') : live > .45 ? 'open' : 'rest'; m.fig.show(`${low}-${pose}`, pose === 'dance' && half ? 1 : 0);
      const flown = rise * (t > LAST ? 1 : 0), z = mix(40.5 - 1.5 * live, 3, flown) * D, r = mix(mix(10.8, 9.3 - .7 * lead - .5 * dance, live), 24, flown ** 1.6); const h = m.h * (1 - .1 * flown);
      place(m.mat, m.az, z, r, h, .035 * odd * harp * live + dance * .12 * Math.sin(b * PI) + flown * 2.2 * (v === 'A' || v === 'B' ? 1 : -1), 1, .34 * Math.sin(b * PI) * dance, .58 * hop + .55 * grab[v] * live + .25 * talk * .3 + .06 * harp);
      u.uSpot.value = .8 * lead * (frozen ? 1 : 1 - night); u.uLive.value = live; u.uFlash.value = .55 * harp * live + .3 * talk; u.uSquash.value = dance * (.07 * Math.cos(b * TAU) - .02) + .03 * harp * live; u.uBend.value = .05 * odd * harp * live + .02 * Math.sin(clock * .7 + m.az) * live; u.uSway.value = live * (.07 + .16 * bow + .12 * dance); u.uPhase.value = clock * 3.1 + m.az * 2; u.uArms.value = live * (.10 * harp + .35 * grab[v] + .10 * Math.sin(b * PI) * dance); u.uAlpha.value = 1 - ease((t - GONE + 1) / .8);
      m.fig.body.matrix.copy(m.mat); m.fig.body.matrixWorldNeedsUpdate = true; m.fig.b.uShade.value = .30 * live * u.uAlpha.value * (1 - flown); m.fig.see(t < GONE);
      if (m.fig.sh) { place(m.fig.sh.matrix, m.az + .035 * live, z + .03 * live, 10.7, h * 10.7 / r * .99, 0, 1); m.fig.sh.matrixWorldNeedsUpdate = true; } m.fig.order(40 + (lead > .02 ? 4 : 0) + (v === 'T' ? 0 : 1));
      m.wings.forEach((w, i) => { const s = i ? 1 : -1, flap = live * (.18 * Math.sin(clock * 2.2 + m.az) + .5 * harp * odd * .5 + .35 * hop) + flown * .5 * Math.sin(clock * 11), a = V3(s * .07, .60, 0).applyMatrix4(m.mat); const c = Math.cos(.25 + flap * .7), q = h * .50; place(w.body.matrix, m.az, z, r, q, s * (flap * .45 - .06), s * c); const E = w.body.matrix.elements, px = -.47 * w.asp, py = .37; w.body.matrix.setPosition(a.x - E[0] * px - E[4] * py, a.y - E[1] * px - E[5] * py, a.z - E[2] * px - E[6] * py); w.body.matrixWorldNeedsUpdate = true; w.u.uLive.value = live; w.u.uSpot.value = u.uSpot.value * .7; w.u.uAlpha.value = u.uAlpha.value; w.u.uFlash.value = .2 * harp; w.see(t < GONE); w.order(39); });
      const sc_ = anchor(m, 'screen'), la = anchor(m, 'lamp'), px = h * (r / 9); bill(m.glow, sc_, h * .36); m.glow.material.uniforms.uA.value = (live * (.03 + .42 * harp) + .45 * talk) * u.uAlpha.value * (1 - .5 * flown); bill(m.halo, la, h * .24); m.halo.material.uniforms.uA.value = (live * (.28 + .3 * lead) + .05) * u.uAlpha.value;
      // the gold letters at its feet, and the paper out of its mouth
      const L = lit[VOICES.indexOf(v)], w4 = [0, 0, 0, 0]; if (speaker) N.lines[0].words.forEach((w, i) => { w4[i] = clamp((t - w[0]) / .06); }); else if (e && !frozen) { const off = 1 - ease((t - e.end) / 1.2); for (let i = 0; i < 4; i++) if (e.t[i] !== undefined) w4[i] = clamp((t - e.t[i]) / .05) * off * (1 - .35 * clamp((t - e.t[i]) / 1.5)); } L.set(...w4);
      const S = slips[v], on = S.u.uOn.value; let k = 0, fall = 0; on.fill(0);
      if (speaker) { k = out((t - 111.42) / .5); N.lines[1].words.forEach((w, i) => { on[i] = clamp((t - w[0] + .02) / .05) * (1 + clamp((t - w[0]) / .05) * (1 - ease((t - w[1] - .05) / .25))); }); } else if (e && e.t.length > 8 && !(t >= SLAM && e.t[0] < SLAM)) { const x0 = e.t[4] - .34 * (e.slow ? 2 : 1); k = out((t - x0) / .55); fall = Math.max(0, t - e.end - .1); for (let i = 0; i < 8; i++) if (e.t[4 + i] !== undefined) on[i] = clamp((t - e.t[4 + i]) / .05) * (1 + 1 - ease((t - e.t[4 + i] - .2) / .3)); }
      const said = v === 'T' && t >= HOME && t < HOME + 1.6; if (said) { k = 1; fall = t - HOME; on.fill(1); if (t < HOME + .35) on[7] = 2; }
      const show = k > .002 && fall < 1.7; S.mesh.visible = S.sh.visible = show;
      if (show) {
        const big = speaker || said, hp = F * h / (r * Math.cos(28 * D)), tall = big ? Math.min(.25, (f.safe.w * .68 / hp + .15) * SH / SW)  : Math.min(.125, (f.safe.w * (v === 'B' ? .385 - .025 * slim : .43) / hp + .38 + .10 * slim) * SH / SW), full = tall * SW / SH, end = slipEnd / SW * full, a = spot(m, 'mouth'), mx = (a[0] - .5) * m.fig.asp * (u.uFlip.value ? -1 : 1), my = a[1];
        const c = big ? (f.safe.w * .5 - f.safe.w * .20) / hp - tall * .9 : .5, y1 = big ? .27 : .33, e2 = big ? Math.max(.42, Math.min(c, .85)) : .5, lead = tall * .7;     // e2: how far to the right the loop goes
        const W = way([[mx, my], [mx + .02, my - .05], [mx + .15, my - .10], [mx + e2 * .75, my - .08], [mx + e2, my - .10 - lead * .5], [mx + e2 * .98, (my + y1) / 2 - .02], [mx + e2 * .7, y1 - .01], [mx + e2 * .2, y1 + (big ? .02 : -.03)], [mx - .5, y1 - .02], [mx - 1.1, y1 + .035], [mx - 1.8, y1 - .025], [mx - 2.6, y1 + .04], [mx - 3.6, y1 - .02]]);
        const total = end + .30 - .12 * slim * !big + e2 * 1.35, lenOut = k * total;
        layStrip(S, W, lenOut, tall, frozen ? t : clock, big ? .012 : .03); S.u.uA.value = 1 - ease(t > LAST ? (t - LAST - .7) / .8 : said ? (fall - .9) / .7 : (fall - .45) / .45); for (const q of [S.mesh, S.sh]) { q.matrix.copy(m.mat); if (fall > 0) { q.matrix.elements[12] -= m.mat.elements[12] * fall * fall * (said ? .16 : .34); q.matrix.elements[13] -= m.mat.elements[13] * fall * fall * (said ? .16 : .34); q.matrix.elements[14] -= m.mat.elements[14] * fall * fall * (said ? .16 : .34); } q.matrixWorldNeedsUpdate = true; }
        const o = t < 18 ? 64 : big ? 58 : 50; S.mesh.renderOrder = o; S.sh.renderOrder = o - 1;
      }
      // the scanner: a red fan from the machine onto the bag
      const q = N.last('scanner/' + v, t), ra = q ? Math.exp(-q.age / .11) * (q.age < .5 ? 1 : 0) : 0, rm = rays[v]; rm.mesh.visible = ra > .02 && t < STAR - .3; if (rm.mesh.visible) { const s = anchor(m, 'scan'), A = rm.g.attributes.position; v1.copy(s).cross(bagAt).normalize().multiplyScalar(bagH * .62); v2.copy(bagAt).addScaledVector(camU, (hash(q.i, 5) - .5) * bagH * .6); A.setXYZ(0, s.x, s.y, s.z); A.setXYZ(1, v2.x + v1.x, v2.y + v1.y, v2.z + v1.z); A.setXYZ(2, v2.x - v1.x, v2.y - v1.y, v2.z - v1.z); A.needsUpdate = true; rm.mesh.material.uniforms.uA.value = ra * .95; rm.mesh.material.uniforms.uS.value = q.age * 9 + q.i * .37; }
    }

    // the others
    const set = (fig, az, z, r, h, roll, live, hit, side = 0, up = 0) => { const u = fig.u; place(fig.body.matrix, az, z, r, h, roll, 1, side, up); fig.body.matrixWorldNeedsUpdate = true; u.uLive.value = live; u.uFlash.value = .5 * hit * live; if (fig.sh) { fig.sh.visible = live > .03; place(fig.sh.matrix, az + .03 * live, z + .025 * live, 10.7, h * 10.7 / r, roll, 1, side, up); fig.sh.matrixWorldNeedsUpdate = true; fig.b.uShade.value = .28 * live * u.uAlpha.value; } };
    const clap = frozen ? 0 : near('claps', t, .13), flownBy = (d) => t > LAST ? ease((t - LAST - .2 - d) / 2.8) : 0, awake = (L, up, down) => frozen ? 0 : env(L, t, up, down) * (t >= SLAM && t < HOME ? 0 : 1);
    for (const c of CHERUBS) {
      const live = Math.max(awake(c.L, .2, .9), party ? .4 : 0, t > LAST ? 1 : 0), n = c.parts.map((p) => N.last(p, t)).filter(Boolean).sort((a, b) => a.age - b.age)[0], hit = frozen || !n ? 0 : n.v * Math.exp(-n.age / .13), odd = n && n.i % 2 ? 1 : -1, g = flownBy(.1 * c.i), u = c.fig.u;
      set(c.fig, c.az + .02 * Math.sin(clock * .4 + c.i) * (1 - g), mix(c.z, 2.5 * D, g), mix(mix(10.6, 9.4, live), 24, g ** 1.6), c.h * mix(.94, 1.06, live), .05 * Math.sin(clock * .6 + c.i * 2) * live + .13 * odd * hit * live + g * 3 * (c.i % 2 ? 1 : -1), live, hit, 0, (.10 * Math.sin(clock * .9 + c.i) + .22 * hit + .16 * clap) * live);
      u.uSquash.value = -.07 * hit * live; u.uSway.value = .06 * live; u.uPhase.value = clock * 3 + c.i; u.uBend.value = .08 * odd * hit * live; u.uArms.value = .25 * hit * live; u.uAlpha.value = 1 - ease((t - GONE + 1) / .8); c.fig.see(t < GONE); if (c.fig.sh) c.fig.sh.visible = t < GONE && live > .03;
    }
    for (const q of QUEUE) { // stands on the wall, in a niche
      const live = Math.max(awake(q.L, .2, 1.2), t > LAST ? 1 : 0, party ? .25 : 0), n = N.last(q.part, t), hit = frozen || !n ? 0 : n.v * Math.exp(-n.age / .16), g = flownBy(.3 + .08 * q.i), u = q.fig.u, ca = Math.cos(q.az), sa = Math.sin(q.az), h = 2.15, R = mix(8.8, .8, g), seen = Math.abs(Math.atan2(Math.sin(q.az - yaw), Math.cos(q.az - yaw))) < 1.9 && t < GONE, y = mix(4.24, 24, g ** 1.5) + (.16 * hit + .22 * clap + (party ? .10 * Math.abs(Math.sin(beat * PI + q.i)) : 0)) * live;
      q.fig.body.matrix.set(-sa * h, 0, -ca, ca * R, 0, h, 0, y, ca * h, 0, -sa, sa * R, 0, 0, 0, 1); q.fig.body.matrixWorldNeedsUpdate = true; u.uLive.value = live; u.uFlash.value = .5 * hit; u.uBend.value = .05 * (n && n.i % 2 ? 1 : -1) * hit; u.uSquash.value = .05 * hit; u.uAlpha.value = 1 - ease((t - GONE + 1) / .8); q.fig.see(seen);
    }
    { const come = ease((t - 54.6) / 5), here = t > 54.4 && t < GONE, live = Math.max(awake(boss.L, .3, 1), t > LAST ? 1 : 0, party ? .5 : 0), n = N.last(t < HOME ? 'organ_pedal' : 'bass_guitar', t), hit = frozen || !n ? 0 : n.v * Math.exp(-n.age / (t < HOME ? .5 : .16)), odd = n && n.i % 2 ? 1 : -1, g = flownBy(.5), u = boss.fig.u, solo = t > 129.2 && t < 133.4 ? ease((t - 129.2) / .5) * (1 - ease((t - 132.9) / .5)) : 0;
      const az = 317 * D, z = mix(mix(78, 41.5, come), 3, g) * D, r = mix(mix(10.4, 9.2 - .9 * solo, live), 24, g ** 1.6), h = 3.3, b = Math.abs(Math.sin(beat * PI)) * (party ? live : 0); boss.fig.show(t >= HOME && piece('manager-bass') ? 'manager-bass' : boss.fig.name === 'manager-bass' ? 'manager' : boss.fig.name);
      set(boss.fig, az, z, r, h, .05 * odd * hit * live + (party ? .05 * Math.sin(beat * PI) * live : 0) + g * 1.5, live, hit, 0, .75 + .22 * b + .12 * hit); u.uSquash.value = .05 * hit * live; u.uSway.value = .10 * live; u.uPhase.value = clock * 2.2; u.uBend.value = .03 * odd * hit; u.uAlpha.value = 1 - ease((t - GONE + 1) / .8); boss.fig.see(here); if (here && boss.fig.sh) boss.fig.sh.visible = live > .03;
      set(boss.cloud, az, z + .02, r + .1, 2.1 * (1 + .05 * hit), 0, live, .4 * hit); boss.cloud.u.uAlpha.value = u.uAlpha.value; boss.cloud.see(here && !!piece('cloud-a')); }
    for (const c of CLOUDS) { const g = strings * (frozen ? 0 : 1), live = clamp(.35 + .5 * li[3] - fz), u = c.fig.u; set(c.fig, c.az + .03 * Math.sin(clock * .11 + c.i * 1.7), c.z, 10.5, c.h * (1 + .03 * Math.sin(clock * .5 + c.i) + .03 * g), 0, live, 0); u.uSway.value = .03 + .03 * g; u.uPhase.value = clock * .9 + c.i; }

    // coins: a handful from the drawer at every stroke, a shower all round at the crashes. Plaster: at every kick
    coins.begin(); const drawerAt = [119 * D, 31 * D];
    const throwFrom = (az, z, r, age, i, j, sp, s, flockIt, tone) => { const a1 = hash(i, j, 1) * TAU, k1 = hash(i, j, 2), k2 = hash(i, j, 3); const x0 = Math.sin(z) * Math.cos(az) * r, y0 = Math.cos(z) * r, z0 = Math.sin(z) * Math.sin(az) * r; fly.set(x0 + (Math.cos(a1) * sp * (.3 + k1) - x0 * .10) * age, y0 - (.6 + k2) * age - 3.1 * age * age, z0 + (Math.sin(a1) * sp * (.3 + k1) - z0 * .10) * age); if (fly.y < .6) return; flockIt.put(fly, PI / 2 + age * (3 + 9 * k1), age * 7 * (k2 - .5), a1, s * (.7 + .6 * k2), .5 + .5 * Math.sin(age * 14 + a1), k1, Math.min(1, tone * (fly.y - .5) * 1.2)); };
    if (!frozen) { recent('cash_drawer', t, 1.6, (n, i, a) => { if (n[0] === SLAM) return; const c = Math.round(3 + 5 * n[3]); for (let j = 0; j < c; j++) throwFrom(drawerAt[0], drawerAt[1], 9, a, i, j, 2.2, .15, coins, 1); }); recent('coins', t, 1.7, (n, i, a) => { if (t > SLAM && n[0] < SLAM) return; for (let j = 0; j < 70; j++) throwFrom(hash(i, j, 9) * TAU, (39 + 3 * hash(i, j, 8)) * D, 9, a * (.75 + .5 * hash(i, j, 7)), i + 500, j, 1.6, .17, coins, 1); }); } coins.end();
    flakes.begin(); const crumb = (az, z, a, i, j, s) => throwFrom(az, z, 9.5, a, i, j, .8, s, flakes, 1);
    recent('kick', t, 1.7, (n, i, a) => { if (t >= SLAM && n[0] < SLAM) return; for (let j = 0; j < 5; j++) crumb(hash(i, j, 4) * TAU, (14 + 27 * hash(i, j, 6)) * D, a, i + 2000, j, .07 + .08 * n[3] * hash(i, j, 5)); }); recent('timpani', t, 1.7, (n, i, a) => { if (n[1] > 2) return; for (let j = 0; j < 14; j++) crumb(hash(i, j, 4) * TAU, (24 + 17 * hash(i, j, 6)) * D, a, i + 4000, j, .10 + .14 * n[3] * hash(i, j, 5)); });
    recent('receipt_printer', t, 1.7, (n, i, a) => { if (t >= SLAM && n[0] < SLAM) return; for (let j = 0; j < 2; j++) throwFrom(AZ[VOICES[i % 4]], 27 * D, 9, a, i + 7000, j, 1.3, .13, flakes, 1); });
    if (t >= HOME && t < HOME + 1.9) for (let j = 0; j < 130; j++) crumb(hash(9, j, 4) * TAU, (6 + 36 * hash(9, j, 6)) * D, (t - HOME) * (.7 + .5 * hash(9, j, 8)), 9000, j, .14 + .26 * hash(9, j, 5) ** 2); flakes.end();

    // the shop's ceiling
    const come = f.enter < 1 && t > 19.5, line = f.enter < 1 ? f.enter / .13 * 1.35 - .02 : 9; tileU.uLine.value = line; tileU.uWin.value.set(size.px, size.py); oldQuad.visible = f.enter < .13; tileU.uDim.value = 1; tileU.uFlick.value = t < 1.4 ? (Math.sin(t * 15) * Math.sin(t * 6.1) > -.2 ? 1 : .72) : 1;
    // when it arrives in the set: a tile falls with the bass drum. 22.8 is the length of the change in seconds; if it is another one, the drum is only missed by a little
    const CH = 22.8, STEP = 60 / 118, age = N.last('kick', t)?.age ?? 0, gone = (k) => { if (!come) return t - tiles[k].t; const q = .165 + .62 * (k / tiles.length) ** .8, now = f.enter - age / CH; if (now < q) return -1; return age + Math.floor((now - q) * CH / STEP) * STEP + .12 * tiles[k].a - .12; };
    const T_ = tileM.geometry.attributes.tone; let n = 0; const early = come || t < 26;
    if (early) for (let k = 0; k < tiles.length; k++) { const q = tiles[k], a = q.g = gone(k); if (a > 1.1) continue; const g = Math.max(0, a), fall = 2.9 * g * g - .14 * Math.sin(Math.min(1, g * 7) * PI); fly.set(q.x * (1 + g * .35), TY - fall, q.z * (1 + g * .35)); if (fly.y < .35) continue; q4.setFromEuler(eu.set(PI / 2 + (q.b - .5) * 4.4 * g, (q.a - .5) * 1.4 * g, (q.c - .5) * 4.4 * g)); tmp.compose(fly, q4, sc.set(TS, TS, 1)); tileM.setMatrixAt(n, tmp); T_.setXYZ(n++, q.lamp ? 1 : 0, q.a, clamp((fly.y - .35) * 3)); } tileM.count = n; tileM.visible = n > 0; tileM.instanceMatrix.needsUpdate = true; T_.needsUpdate = true;
    n = 0; if (early) for (const q of bars) { let a = 9, b = -9; for (const w of q.two) { a = Math.min(a, w.g); b = Math.max(b, w.g); } a = Math.max(a - .1 - .5 * q.w, b - 1.1 - 1.4 * q.w); if (a > 1.2) continue; const g = Math.max(0, a), y = TY - 2.6 * g * g; if (y < .3) continue; fly.set(q.x * (1 + g * .3), y, q.z * (1 + g * .3)); eu.set(0, (q.d ? PI / 2 : 0) + (q.s - .5) * 3 * g, (q.s - .5) * 2 * g); q4.setFromEuler(eu); q5.setFromAxisAngle(AX, PI / 2); q4.multiply(q5); tmp.compose(fly, q4, sc.set(TS + .07, .075, 1)); barM.setMatrixAt(n++, tmp); } barM.count = n; barM.visible = n > 0; barM.instanceMatrix.needsUpdate = true;

    // the last beep stays as a star
    const st = t >= STAR ? 1 : 0; star.visible = starCore.visible = !!st; if (st) { fly.set(0, 11.5, 0); const a = t - STAR, p = 1 + 1.4 * Math.exp(-a * 3.2); bill(star, fly, 1.5 * p); star.material.uniforms.uA.value = .9 * (.75 + .25 * Math.exp(-a * 2)) * (1 + .10 * Math.sin(a * 2.4)); bill(starCore, fly, 1.1 * p); starCore.material.uniforms.uA.value = 1; }
    renderer.setRenderTarget(null); renderer.setClearColor(floor.setRGB(.085 * amb.x, .075 * amb.y, .062 * amb.z), 1); renderer.render(world, cam);
  };

  await kit.warm(renderer, world, cam);      // before the first picture: otherwise it waits for the shaders and stops the scene that is playing
  draw({ t: 30, enter: 1, inside: 0, exit: 0, safe, pointer: [0, 0], playing: false, rate: 1 }); await kit.warm(renderer, world, cam);
  return { draw, size() {}, end() { world.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); for (const t of [crk, cornice, wallT, goldT, slipT, tileT]) t.dispose(); } };
}
