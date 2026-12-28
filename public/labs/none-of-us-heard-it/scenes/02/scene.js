// No Rush. A kitchen table from above, through a heat camera. Everything is one number per point, its warmth (0 cold, 1 as hot as the dish was); the colour is put on in the last line.
// A touch spreads and fades by a formula of its age, so every second stands for itself. README.md says how it hangs together.
export const arrives = 'own';

const STEPS = [[0, '#04060c'], [.10, '#0a1024'], [.24, '#1d1436'], [.38, '#4b1238'], [.54, '#9a2430'], [.70, '#d9572a'], [.84, '#f5a55a'], [1, '#fff3dc']];      // colour.py has the same
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const curve = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mix(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K.at(-1)[1]; };

// ---- where every line is written: a place (0 upper, 1 lower), its rows, how large. use: [line of the song, its first word here, 'back' = it comes back by itself, nobody writes]
const BLOCKS = [
  { at: 0, rows: ['You said', "you'd made too much."], use: [[0, 0]] },
  { at: 1, rows: ['You held it', 'in a towel.'], big: 1.25, use: [[1, 0]] },
  { at: 0, rows: ["You said there's no rush", 'on the dish.'], use: [[2, 0], [24, 0, 'back']], guitar: { 2: 163.76, 3: 164.94, 4: 165.27, 5: 167.34, 6: 167.63, 7: 167.97 } },
  { at: 0, rows: ['I told you', 'it was lovely.'], big: 1.2, use: [[3, 0]] },
  { at: 1, rows: ["I couldn't tell you", 'what was in it.'], use: [[4, 0]] },
  { at: 0, rows: ["It's been clean", 'since April.'], big: 1.2, use: [[5, 0]] },
  { at: 1, rows: ["You're scraping off", 'the windshield.'], use: [[6, 0]] },
  { at: 0, rows: ['You look up', 'and I lift it:'], big: 1.2, use: [[7, 0]] },
  { at: 1, rows: ["I'm still hanging on", 'to your dish.'], big: 1.1, use: [[8, 0], [14, 0], [15, 4], [22, 0], [23, 2, 'back']] },
  { at: 0, rows: ['You shake', 'your head.'], big: 1.3, use: [[9, 0]] },
  { at: 1, rows: ['No rush.'], big: 2.3, use: [[10, 0]] },
  { at: 0, rows: ['I hear you', 'on the stairs.'], big: 1.25, use: [[11, 0]] },
  { at: 1, rows: ['I turn', 'the water off.'], big: 1.25, use: [[12, 0]] },
  { at: 0, rows: ["That's", 'your door.'], big: 1.4, use: [[13, 0]] },
  { at: 0, rows: ['If I brought it up', "you'd ask me in."], big: 1.1, use: [[16, 0]] },
  { at: 1, rows: ["You'd ask me."], big: 1.6, use: [[17, 0]] },
  { at: 0, rows: ["I'd tell you", 'it was lovely.'], big: 1.2, use: [[18, 0]] },
  { at: 1, rows: ['It had your name', 'on tape.'], big: 1.15, use: [[19, 0]] },
  { at: 0, rows: ['It came off', 'in the water.'], big: 1.25, use: [[20, 0]] },
  { at: 1, rows: ['I wrote it', 'out again.'], big: 1.3, use: [[21, 0]] },
];
const PITCH = 2.55, THICK = .098;                                  // from row to row and half the width of a finger, both in heights of an x

// ---- the hand that taps: thumb, then four fingers, in hand widths from its middle. The low E's place is the ball of the thumb: cold until the last word
const TIP = { 1: [-.70, .02], 2: [-.44, .12], 3: [-.20, -.16], 4: [.02, -.25], 5: [.23, -.19], 6: [.42, .00] };
const RUN = [85, 98.8];                                            // the running notes are the tap: they fall into the dish

const QUAD = `in vec3 position;uniform vec2 uSize;uniform float uT;`;
const FULL = `precision highp float;in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
const WORDS_V = `precision highp float;${QUAD}
in vec4 ab;in vec4 when;in vec4 word;in vec3 gone;uniform vec4 uAt;uniform vec3 uPen;out vec2 p;flat out vec4 seg;flat out vec4 w;flat out vec2 tt;
// ab: the piece of a stroke. when: touched at its start, at its end, begins to cool, 1 = comes back by itself. word: sung from, to, place, how strong. gone: a new line is written over it, in two places or in one; how thick the finger is
void main(){
  float age=uT-when.x,d=max(0.,uT-when.z),h=uPen.x,over=uPen.z>.5?gone.y:gone.x;vec2 o=word.z<.5?uAt.xy:uAt.zw;
  float held=smoothstep(word.x+.3,word.x+.8,uT)*(1.-smoothstep(word.y-.05,word.y+.7,uT));
  float A=word.w*(.80-.12*(1.-exp(-max(age,0.)/5.))+.2*exp(-max(age,0.)/.45)+.2*held)*exp(-d/2.4)*(1.-smoothstep(over-1.1,over-.1,uT));
  if(when.w>.5)A*=smoothstep(0.,.45,age);
  float s=${THICK}*h*uPen.y*gone.z*sqrt(1.+.06*max(age,0.)+.42*d+(when.w>.5?1.6*exp(-max(age,0.)/.8):0.));
  if(age<0.||A<.012){gl_Position=vec4(2.);p=vec2(0.);seg=vec4(0.);w=vec4(0.);tt=vec2(0.);return;}
  vec2 a=o+ab.xy*h,b=o+ab.zw*h,q=b-a;float l=length(q);q=l>.01?q/l:vec2(1.,0.);vec2 n=vec2(-q.y,q.x);float R=s*5.2;
  p=mix(a,b,position.x*.5+.5)+q*position.x*R+n*position.y*R;seg=vec4(a,b);w=vec4(A,s,0.,0.);tt=when.w>.5?vec2(0.):when.xy;
  gl_Position=vec4(p.x/uSize.x*2.-1.,1.-p.y/uSize.y*2.,0.,1.);}`;
const WORDS_F = `precision highp float;in vec2 p;flat in vec4 seg;flat in vec4 w;flat in vec2 tt;uniform float uT;out vec4 c;
void main(){vec2 q=seg.zw-seg.xy;float k=clamp(dot(p-seg.xy,q)/max(dot(q,q),1e-4),0.,1.);k=min(k,clamp((uT-tt.x)/max(tt.y-tt.x,1e-3),0.,1.));
  vec2 z=p-seg.xy-q*k;float r=dot(z,z)/(w.y*w.y);c=vec4(w.x*max(exp(-r*r*.12-r*.32),.34*exp(-r*.085)),0.,0.,0.);}`;
const TIPS_V = `precision highp float;${QUAD}in vec4 tip;in vec4 kind;uniform vec4 uHand;out vec2 q;flat out vec3 w;
// tip: x, y, second, the string rings for. kind: strength, size, lean, tall
void main(){float age=uT-tip.z,off=max(0.,age-tip.w);float A=kind.x*(.30*exp(-max(age,0.)/.5)+.70*exp(-max(age,0.)/4.5))*exp(-off/1.2);
  if(age<0.||A<.01){gl_Position=vec4(2.);q=vec2(0.);w=vec3(0.);return;}
  float R=kind.y*uHand.z,grow=1.+.10*sqrt(max(age,0.));q=position.xy*2.6;vec2 e=vec2(q.x,q.y*kind.w)*R*grow;float s=sin(kind.z),k=cos(kind.z);e=mat2(k,s,-s,k)*e;
  vec2 p=uHand.xy+tip.xy*uHand.z+e;w=vec3(A,.10+.16*sqrt(max(age,0.)),smoothstep(0.,.05,age));gl_Position=vec4(p.x/uSize.x*2.-1.,1.-p.y/uSize.y*2.,0.,1.);}`;
const TIPS_F = `precision highp float;in vec2 q;flat in vec3 w;out vec4 c;
void main(){float r=length(q),e=1./(1.+exp((r-1.)/w.y));c=vec4(0.,w.x*w.z*(e*(.86+.2*smoothstep(.3,1.,r)+max(0.,.11-.22*(w.y-.10))*sin(19.*length(q*vec2(1.,.80)-vec2(0.,.62))))+.20*exp(-r*r*.9)),0.,0.);}`;

const LOOK = `precision highp float;in vec2 uv;out vec4 c;
uniform vec2 uSize;uniform float uT,uEdge,uDark,uEnter,uDoor,uLeak,uSeed;uniform vec4 uDish;uniform vec4 uA,uB;uniform vec4 uMix;uniform vec4 uRim,uWater;uniform vec4 uDrop[12];uniform int uDrops;uniform vec4 uTape,uInk;uniform vec4 uCold,uLift,uHis,uHer,uHold;uniform float uGlow;uniform vec2 uWay;
uniform sampler2D tHeat,tTable,tA,tB,tH,tPal,tOld;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float un(float a,float b){return 1.-(1.-a)*(1.-b);}
const vec2 PIC=vec2(1536.,864.),MID=vec2(1032.,452.);
float hand(vec2 q,float turn,vec4 h){            // h: how warm, how far it has spread (0 to 2), size, moved down. The picture holds her hands, from above; turned over they are his
  vec2 z=(q-MID-vec2(4.,h.w))/h.z;z.y*=turn;z=(z+MID+vec2(4.,0.))/PIC;vec3 x=textureLod(tH,vec2(z.x,1.-z.y),0.).rgb;return h.x*mix(mix(x.r,x.g,min(h.y,1.)),x.b,max(0.,h.y-1.));}
vec4 pic(sampler2D t,vec2 q,vec4 m){            // m: how much of the picture, warmth everywhere in the thing, moved away, larger
  q=(q-MID)/m.w+MID+uWay*m.z;vec2 z=q/PIC;vec2 b=smoothstep(vec2(0.),vec2(.10,.12),z)*smoothstep(vec2(0.),vec2(.08,.12),1.-z);vec4 x=texture(t,vec2(z.x,1.-z.y));float o=clamp((x.a-.81)/.18,0.,1.);return vec4(1.-(1.-max(0.,x.r-.055)*1.06*m.x)*(1.-m.y*o),o,b.x*b.y,0.);}
void main(){
  vec2 p=vec2(uv.x,1.-uv.y)*uSize,q=(p-uDish.xy)/uDish.z+MID;
  // the table
  float g=texture(tTable,vec2(p.x/uSize.x,1.-(p.y-uEdge)/(uSize.x*.625))*vec2(1.,1.)).r-.5,far=smoothstep(-.6,1.1,length((p-uSize*vec2(.55,.45))/uSize));
  float v=.185+g*.24-.075*far;float lip=p.y-uEdge;float floorv=.055+.02*n1(p*.02)+.012*smoothstep(.96,1.,sin(p.x*.045));
  v=lip<0.?floorv*smoothstep(-60.,-3.,lip):v+.10*exp(-lip*lip/5.)-.03*exp(-lip/26.);
  // what comes over the far edge
  if(uLeak>0.){vec2 lw=p/uSize.y;lw.x+=.55*(n1(lw*2.3+vec2(uT*.05,-uT*.09))-.5);float w=n1(vec2(lw.x*2.6+3.,lw.y*1.1-uT*.12))*.65+n1(vec2(lw.x*6.,lw.y*2.6-uT*.22+9.))*.35,front=uLeak*(1.15+.5*w)*uSize.y*.85;v=un(v,.40*uLeak*smoothstep(front,front*.15-1.,p.y)*(.75+.5*w));}
  if(uDoor>0.){float yy=p.y/uSize.y,dx=p.x/uSize.x-.385+yy*.05,wide=uDoor*(.13+yy*.22),soft=.004+yy*.05;v=un(v,min(1.,uDoor*3.)*smoothstep(-soft,soft,dx)*smoothstep(wide+soft,wide-soft,dx)*(lip<0.?.86:.60*exp(-lip/uSize.y*2.3)));}
  v*=uDark;
  // the dish
  if(uLift.w>0.){vec2 z=q/PIC;float m=clamp((texture(tA,vec2(z.x,1.-z.y)).a-.81)/.18,0.,1.);v=mix(v,uLift.w*(.30+.10*g),m*.85);}
  vec4 a=vec4(0.),b=a;if(uA.x>0.)a=pic(tA,q,uA);if(uMix.x>0.)b=pic(tB,q,uB);float k=uMix.x;if(uMix.y>.5){float f=mix(-.1,1.25,uMix.x)+.07*(n1(q*.012)-.5)+.03*(n1(q*.05)-.5);k=smoothstep(f+.012,f-.012,(q.y-130.)/600.);}
  float hot=mix(a.x*a.z,b.x*b.z,k),solid=mix(a.y*a.z,b.y*b.z,k);
  if(uHold.x>0.){vec2 l=(q-MID-vec2(-300.,uHold.w))*vec2(1.,.8),h=(q-MID-vec2(300.,uHold.w))*vec2(1.,.8);float o=uHold.y;hot=un(hot,uHold.x*solid*(exp(-dot(l,l)/(o*o))+exp(-dot(h,h)/(o*o))));}
  if(uLift.z>0.){hot*=1.-uLift.z;solid*=1.-uLift.z;}
  vec2 in2=(q-MID-uCold.xy)/uCold.zw;float e=pow(pow(abs(in2.x),2.25)+pow(abs(in2.y),2.25),1./2.25),an=atan(in2.y,in2.x);
  if(uGlow>0.)v=un(v,uGlow*exp(-max(0.,e-1.09)*4.2));
  if(uRim.y>0.){float d=mod(uRim.x-an,6.2831853);hot=un(hot,uRim.y*(exp(-d*1.1)*smoothstep(0.,.16,d))*exp(-pow((e-1.04)/.055,2.)));}
  vec2 on=(q-MID)/uA.w+MID+uWay*uA.z;if(uHis.x>0.)hot=un(hot,solid*hand(on,-1.,uHis));if(uHer.x>0.)hot=un(hot,solid*hand(on,1.,uHer));
  if(uWater.x>0.&&e<1.1){float wob=.05*(n1(in2*4.+uT*.4)-.5),m=smoothstep(uWater.y+.03,uWater.y-.03,e+wob)*smoothstep(1.0,.972,e);if(uMix.y>.5)m*=k;m*=smoothstep(.03,.38,uWater.x);float r=0.;
    for(int i=0;i<uDrops;i++){vec4 D=uDrop[i];float d=length((in2-D.xy)*vec2(1.,uCold.w/uCold.z));float x=d-.62*D.z;r+=D.w*(exp(-x*x*260.)-.55*exp(-(x+.085)*(x+.085)*200.))*exp(-D.z*1.25)*smoothstep(0.,.12,D.z)+D.w*1.1*exp(-d*d*90.)*exp(-D.z*3.2);}
    r=r/(1.+.75*abs(r))*(r<0.?.62:1.);
    float base=uWater.x*(.80+.16*n1(in2*3.+vec2(uT*.25,-uT*.17))+.12*uWater.z*n1(in2*7.-vec2(0.,uT*.5)));if(uWater.w>0.){vec2 z=in2*vec2(3.1,2.2)+4.;z+=.7*vec2(n1(z*1.3+2.),n1(z*1.3+8.));float l=n1(z*1.5)*.6+n1(z*3.6+3.)*.28+n1(z*9.)*.12;base=uWater.x*(.62+.52*smoothstep(.18,.78,l)+.05*n1(in2*22.))*(1.-.22*e*e);}hot=mix(hot,clamp(base+r*uWater.z,0.,1.),m);solid=max(solid,m);}
  if(uTape.w>0.){vec2 z=q-MID-uTape.xy;float s=sin(uTape.z),o=cos(uTape.z);z=mat2(o,-s,s,o)*z;z.y+=z.x*z.x*.0011;float m=smoothstep(1.6,-.6,abs(z.x)-104.-2.*n1(vec2(z.y*.5,3.)))*smoothstep(1.4,-.6,abs(z.y)-23.);
    float ink=0.;if(uInk.x>0.){float x=(z.x+82.)/164.;ink=uInk.y*smoothstep(uInk.x+.03,uInk.x-.03,x)*smoothstep(-.02,.03,x)*exp(-pow((z.y-7.5*sin(z.x*.155)-3.*sin(z.x*.33+1.))/(5.2*sqrt(1.+pow(1.16*cos(z.x*.155)+.99*cos(z.x*.33+1.),2.))),2.));}
    hot=mix(hot,un(hot*.55+.24+.03*n1(z*.25)+.10*smoothstep(17.,23.,abs(z.y))+.05*smoothstep(3.,0.,abs(abs(z.x)-99.)),ink),m*uTape.w);solid=max(solid,m*uTape.w);}
  v=mix(un(v,hot),hot,solid);
  // what fingers left behind
  vec4 t=texture(tHeat,uv);v=un(v,min(t.x,1.));v=un(v,min(t.y,1.));
  // the picture before is still warm
  vec3 old=vec3(0.);float ot=0.;
  if(uEnter<1.){if(uEnter<.17)old=texture(tOld,uv).rgb;float l=7.4*smoothstep(.03,.46,uEnter);vec2 o=exp2(l)/vec2(textureSize(tOld,0))*.5;
    vec3 z=(textureLod(tOld,uv+o,l).rgb+textureLod(tOld,uv-o,l).rgb+textureLod(tOld,uv+vec2(o.x,-o.y),l).rgb+textureLod(tOld,uv+vec2(-o.x,o.y),l).rgb)*.25;
    float y=dot(z,vec3(.3,.59,.11));y=smoothstep(.02,1.,y);float cool=exp(-uEnter*3.6)*(1.-smoothstep(.7,1.,uEnter));v=un(v*smoothstep(.10,.42,uEnter),y*cool*.98);ot=1.-smoothstep(0.,.05,uEnter-.10*(1.-dot(old,vec3(.3,.59,.11))));}
  // the camera: a little noise, every column a little different
  vec2 px=floor(gl_FragCoord.xy*.5);v+=(h1(px+uSeed)-.5)*.022+(h1(vec2(px.x,7.))-.5)*.006;
  vec3 col=texture(tPal,vec2(clamp(v,0.,1.)*.996+.002,.5)).rgb;c=vec4(mix(col,old,ot),1.);}`;

export default async function scene({ root, kit, size, safe, signal }) {
  const N = await kit.notes(), LET = await kit.json('letters.json'), { THREE: T, renderer } = await kit.three();
  const raw = async (f) => { const t = await kit.texture(f); t.colorSpace = T.NoColorSpace; t.dispose(); t.needsUpdate = true; return t; };       // warmth is a number, not a colour
  await kit.font('Readout', 'readout.woff2');
  const PICS = {}; for (const f of ['prints', 'wrap', 'bare', 'hands']) PICS[f] = await raw(f + '.webp'); const table = await raw('table.webp'); table.wrapS = T.MirroredRepeatWrapping; table.wrapT = T.MirroredRepeatWrapping;
  const old = kit.before().texture; old.colorSpace = T.NoColorSpace; old.generateMipmaps = true; old.minFilter = T.LinearMipmapLinearFilter; old.needsUpdate = true;

  // ---- colours ----
  const pal = new Uint8Array(1024), rgb = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), P = STEPS.map(([x, s]) => [x, rgb(s)]);
  for (let i = 0; i < 256; i++) { const x = i / 255; let k = 1; while (k < P.length - 1 && x > P[k][0]) k++; const [a, A] = P[k - 1], [b, B] = P[k], u = (x - a) / (b - a); for (let j = 0; j < 3; j++) pal[i * 4 + j] = Math.round(mix(A[j], B[j], u)); pal[i * 4 + 3] = 255; }
  const palette = new T.DataTexture(pal, 256, 1); palette.minFilter = palette.magFilter = T.LinearFilter; palette.needsUpdate = true;

  // ---- handwriting: every stroke cut into short pieces, each with the moment the finger was there ----
  const S = { ab: [], when: [], word: [], gone: [] }, uses = [];
  BLOCKS.forEach((B, bi) => { for (const [line, first, how] of B.use) { const l = N.lines[line]; uses.push({ B, bi, line, first, how, from: l.words[0][0], to: l.words.at(-1)[1], words: l.words }); } if (B.guitar) { const g = Object.entries(B.guitar); uses.push({ B, bi, how: 'guitar', from: +g[0][1], to: 168.6, words: g.map(([, s], i) => [s, +(g[i + 1]?.[1] ?? 168.6)]), first: +g[0][0] }); } });
  uses.sort((a, b) => a.from - b.from);
  uses.forEach((u, i) => { const next = (same) => uses.slice(i + 1).find((x) => (same ? x.B.at === u.B.at : true) && !(x.bi === u.bi && x.from < u.to + 8))?.from ?? 1e6; u.gone = [next(true), next(false)]; });
  for (const u of uses) {
    const r = kit.random(100 + u.bi), k = u.B.big ?? 1; let n = 0;
    u.B.rows.forEach((row, ri) => { let x = 0; const y0 = (k - 1) * 1.86 + ri * PITCH * k;
      for (const w of row.split(' ')) {
        const W = u.words[n - u.first], letters = [...w]; let total = 0; const parts = [];
        for (const ch of letters) {
          const g = LET[ch]; if (!g) throw new Error('no letter ' + ch); const s = 1 + (r() - .5) * .09, lean = .07 + (r() - .5) * .05, dy = (r() - .5) * .09, wx = (r() - .5) * .05, wy = (r() - .5) * .05, ph = r() * 6;
          const at = ([a, b]) => [(x + a * s + lean * b + wx * Math.sin(3 * b + ph)) * k, y0 - (b * s + dy + wy * Math.sin(3 * a + ph)) * k];
          for (const st of g.s) for (let j = 1; j < st.length; j++) { const a = at(st[j - 1]), b = at(st[j]), d = Math.hypot(a[0] - b[0], a[1] - b[1]) + (j === 1 ? .25 * k : 0); parts.push([a, b, total, total + d]); total += d; }
          x += g.w * s + .15 + (r() - .5) * .04;
        }
        if (W) { const take = Math.min(W[1] - W[0], .085 * letters.length + .12, .9), hold = u.how === 'guitar' ? u.to + .5 : u.to + 1.1;
          for (const [a, b, d0, d1] of parts) { S.ab.push(...a, ...b); S.when.push(W[0] + take * d0 / total, W[0] + take * d1 / total, hold, u.how ? 1 : 0); S.word.push(W[0], W[1], u.B.at, u.how === 'guitar' ? .62 : 1); S.gone.push(...u.gone, k ** .7); } }
        n++; x += .50 + (r() - .5) * .06;
      } });
  }
  const strip = (extra, count) => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]); for (const [n, c, a] of extra) g.setAttribute(n, new T.InstancedBufferAttribute(new Float32Array(a), c)); g.instanceCount = count; return g; };
  const U = { uSize: { value: new T.Vector2() }, uT: { value: 0 } };
  const added = (blending, more) => ({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, transparent: true, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: blending, blendSrc: T.OneFactor, blendDst: T.OneFactor, ...more });
  const uAt = { value: new T.Vector4() }, uPen = { value: new T.Vector3() }, uHand = { value: new T.Vector4() };
  const words = new T.Mesh(strip([['ab', 4, S.ab], ['when', 4, S.when], ['word', 4, S.word], ['gone', 3, S.gone]], S.ab.length / 4), new T.RawShaderMaterial({ vertexShader: WORDS_V, fragmentShader: WORDS_F, uniforms: { ...U, uAt, uPen }, ...added(T.MaxEquation) }));

  // ---- fingertips: every note of the guitar in its string's place ----
  const F = { tip: [], kind: [] }, string = (p) => ({ 40: 1, 45: 2, 47: 2, 49: 2, 52: 3, 54: 3, 56: 4, 59: 5, 64: 6 })[p], ALL = [...N.parts['03_guitar/thumb'], ...N.parts['03_guitar/fingers']].sort((a, b) => a[0] - b[0]);
  for (const [t, d, p, v] of ALL) { if (t > RUN[0] && t < RUN[1]) continue; const s = string(p), [x, y] = TIP[s], up = { 47: .05, 49: .10, 54: .05 }[p] ?? 0, thumb = s < 3; F.tip.push(x + up * .5, y - up, t, d); F.kind.push(Math.min(1, .66 + .5 * v) * (s === 1 ? 1.15 : 1), thumb ? (s === 1 ? .125 : .088) : .070, thumb ? -.62 : (x) * .55, thumb ? 1.35 : 1.25); }
  const tips = new T.Mesh(strip([['tip', 4, F.tip], ['kind', 4, F.kind]], F.tip.length / 4), new T.RawShaderMaterial({ vertexShader: TIPS_V, fragmentShader: TIPS_F, uniforms: { ...U, uHand }, ...added(T.AddEquation) }));
  const DROPS = ALL.filter((n) => n[0] > RUN[0] && n[0] < RUN[1]).map(([t, , p, v]) => { const [x, y] = TIP[string(p)]; return { t, x: x * 1.15, y: y * 1.3 + .02, v: .45 + .6 * v }; });
  for (const m of [words, tips]) m.frustumCulled = false; const heat = new T.Scene(); heat.add(words, tips);

  // ---- the picture ----
  const drops = Array.from({ length: 12 }, () => new T.Vector4()), target = new T.WebGLRenderTarget(8, 8, { type: T.HalfFloatType, format: T.RGBAFormat, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  const V4 = (...a) => ({ value: new T.Vector4(...a) }), u = { ...U, uEdge: { value: 0 }, uDark: { value: 1 }, uEnter: { value: 1 }, uDoor: { value: 0 }, uLeak: { value: 0 }, uSeed: { value: 0 }, uDish: V4(), uA: V4(1, 1, 0, 1), uB: V4(1, 1, 0, 1), uMix: V4(), uRim: V4(), uWater: V4(), uDrop: { value: drops }, uDrops: { value: 0 }, uTape: V4(), uInk: V4(), uCold: V4(4, 0, 306, 201), uLift: V4(), uHis: V4(), uHer: V4(), uHold: V4(), uGlow: { value: 0 }, uWay: { value: new T.Vector2(0, 1) },
    tHeat: { value: target.texture }, tTable: { value: table }, tA: { value: PICS.bare }, tB: { value: PICS.bare }, tH: { value: PICS.hands }, tPal: { value: palette }, tOld: { value: old } };
  const cam = new T.Camera(), show = new T.Scene(), tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const all = new T.Mesh(tri, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: FULL, fragmentShader: LOOK, uniforms: u, depthTest: false, depthWrite: false })); all.frustumCulled = false; show.add(all);

  // ---- the camera's number ----
  const says = document.createElement('div'); says.style.cssText = "position:absolute;left:0;top:0;font-family:Readout,monospace;color:#f3e6d2;white-space:pre;will-change:transform;line-height:1"; root.append(says);
  const cross = document.createElement('div'); cross.style.cssText = 'position:absolute;left:0;top:0;width:.55em;height:.55em;background:linear-gradient(#f3e6d2,#f3e6d2) 50% 50%/100% 1.5px no-repeat,linear-gradient(#f3e6d2,#f3e6d2) 50% 50%/1.5px 100% no-repeat;opacity:.8'; root.append(cross);
  const fit = () => { target.setSize(Math.max(2, Math.round(size.px / 2)), Math.max(2, Math.round(size.py / 2))); }; fit();
  const DEG = [[0, 64], [10, 58], [28, 49], [40, 38], [44, 26], [48.7, 19], [62, 19], [74, 21.5], [85, 19.5], [98.8, 44], [106, 33], [120, 23], [132, 19.5], [199.3, 19], [204, 21], [213, 26.2], [222, 30.8], [229, 34.2], [234.3, 36.6], [245, 35.4]];

  function draw(f) {
    const t = f.t, W = size.w, H = size.h, i = f.inside; let sx = f.safe.x, sy = f.safe.y, sw = f.safe.w, sh = f.safe.h;
    if (i > 0 && i < 1) { const side = W < 900 ? 0 : W < 1900 ? 540 : 840, up = W < 900 ? 300 : 0, bar = W < 900 ? 240 : W < 1900 ? 136 : 172; sw = W - side * i; sh = H - bar - up * i; sx = sy = 0; }
    // places
    const tall = W < 900 || sw / sh < 1.05, m = tall ? 22 : sw * .042, edge = tall ? 34 : Math.max(30, H * .055), link = W < 900 ? 66 : 0; let s, cx, cy, h, x0, y0, step, one = 0;
    if (!tall) { s = Math.min(.70 * sh / 522, .43 * sw / 732); cx = sx + sw - m - 366 * s - (sw > 1900 ? sw * .015 : 0); cy = sy + edge + (sh - edge) * .52; x0 = sx + m * 1.25; h = Math.min((cx - 366 * s - x0 - m * .9) / 19.2, (sh - edge) / 14.6); y0 = sy + edge + h * 3.1; step = 6.0 * h; }
    else { one = sh < 420 ? 1 : 0; s = Math.min((one ? .40 : .37) * sh / 522, (sw - 2 * m) / 732 * .95); cx = sx + sw / 2 + (one ? 0 : sw * .02); cy = sy + sh - 262 * s - (one ? 4 : 20); x0 = sx + m; h = Math.min((sw - 2 * m) / 19.4, one ? 21 : 30); y0 = sy + link + (link ? 9 : 0) + 1.9 * h; step = one ? 0 : 5.6 * h; }
    U.uSize.value.set(W, H); U.uT.value = t; uAt.value.set(x0, y0, x0, y0 + step); uPen.value.set(h, tall ? 1.12 : 1, one);
    if (!tall) uHand.value.set(mix(x0, cx - 366 * s, .90), sy + sh - Math.min(118, sh * .125), Math.min(360, sh * .34), 0); else uHand.value.set(sx + sw * (one ? .16 : .74), one ? sy + sh - 50 : cy - 262 * s - 32, one ? 84 : 128, 0);
    u.uDish.value.set(cx, cy, s, 0); u.uEdge.value = edge; u.uWay.value.set(tall ? -1 : 0, tall ? .12 : 1);     // lifted, the dish leaves over the far edge; on a phone the words are there, so it leaves sideways

    // the dish
    const deg = curve(DEG, t), warm = clamp((deg - 19) / 45), lay = (a, b, k, ga = 1, gb = 1, ha = 0, hb = 0, wipe = 0) => { u.tA.value = PICS[a]; u.tB.value = PICS[b]; u.uA.value.set(ga, ha, 0, 1); u.uB.value.set(gb, hb, 0, 1); u.uMix.value.set(k, wipe, 0, 0); };
    u.uLift.value.set(0, 0, 0, 0); u.uHold.value.set(0, 0, 0, 0); let his = 0, hisAge = 0, her = 0, herAge = 0;
    if (t < 29) lay('prints', 'wrap', 1 - Math.exp(-t / 13), mix(1, .74, t / 29), mix(1, .74, t / 29));
    else if (t < 31.8) lay('wrap', 'bare', smooth(29, 31.7, t), .74, .84, 0, .55 * warm, 1);
    else if (t < 62.3 || t > 85) lay('bare', 'bare', 0, .84, 1, .55 * warm);
    else {                                                                    // he lifts it up to her, and has to take it back
      const up = smooth(62.3, 65.2, t) * (1 - smooth(72.9, 74.3, t)); lay('bare', 'bare', 0, up < .999 ? .84 : 0, 1, .55 * warm); u.uA.value.z = up * up * 1050; u.uA.value.w = 1 + .45 * up; u.uLift.value.set(0, 0, 0, up > 0 ? .85 * (1 - smooth(64, 74, t) * .35) : 0);
    }
    if (t > 62.3 && t < 90) { his = .92 * smooth(62.3, 62.8, t) * Math.exp(-Math.max(0, t - 74.3) / 10); hisAge = Math.max(0, t - 74.3); }    // his prints stay until the water has covered them
    if (t > 198) {                                                            // he takes it and does not let go; at the end she takes it too
      his = .95 * smooth(199.28, 199.75, t) * Math.exp(-Math.max(0, t - 234.3) / 7); hisAge = Math.max(0, t - 234.3); her = .95 * smooth(229.05, 229.5, t) * Math.exp(-Math.max(0, t - 234.3) / 7); herAge = hisAge;
      const given = smooth(199.6, 233, t); u.uHold.value.set(.44 * Math.sqrt(given), mix(70, 330, given), 0, 40 * (1 - smooth(229, 233, t)));
    }
    u.uHis.value.set(his, Math.min(2, .45 * Math.sqrt(hisAge)), 1.1, 122); u.uHer.value.set(her, Math.min(2, .45 * Math.sqrt(herAge)), .90, -178);
    // the tap
    const tw = Math.min(t, RUN[1]), flow = smooth(85, 88.6, t), after = Math.max(0, t - RUN[1]), n = DROPS.filter((d) => d.t <= t).length; let k = 0;
    if (t > RUN[0] && after < 2) for (const d of DROPS) if (d.t <= tw && tw - d.t < 2.6 && k < 12) { drops[k].set(d.x, d.y, tw - d.t, d.v); k++; }
    u.uDrops.value = k; u.uWater.value.set(t > RUN[0] ? (.44 + .28 * n / DROPS.length) * Math.exp(-after / 15) * (1 - smooth(110, 129, t)) : 0, flow * 1.1, .55 * (.45 + .55 * smooth(85.3, 87, t)) * Math.exp(-after / .35), 0);
    if (t > 29 && t < 47) u.uWater.value.set(clamp((deg - 21) / 38, 0, .95), 1.1, 0, 1);
    u.uGlow.value = t < 29 ? 0 : .52 * Math.max(t < 47 ? warm * smooth(29, 31.7, t) : 0, t > 85 ? warm * .8 : 0);
    u.uDark.value = 1 - .45 * smooth(98.8, 99.6, t) * (1 - smooth(112, 124, t)) - .30 * smooth(204, 209, t) * (1 - smooth(226, 230, t));
    u.uDoor.value = smooth(105.5, 106.5, t) * (1 - smooth(107.55, 108.5, t)); u.uLeak.value = smooth(133.5, 152, t) * (1 - smooth(155.9, 158.6, t));
    const ring = smooth(134.4, 136.5, t) * (1 - smooth(155.6, 156.6, t)); u.uRim.value.set(((t - 134.47) / 3.4 * 6.2831853) % 6.2831853 - 1.2, .85 * ring, 0, 0);
    const slip = Math.max(0, t - 179.2), on2 = smooth(187.7, 188.3, t), one1 = smooth(170.9, 171.9, t) * (1 - smooth(180.6, 184, t));
    if (t < 186) u.uTape.value.set(slip * slip * 6, 208 + slip * 18, slip * .16 + .03, one1); else u.uTape.value.set(0, 208, -.02, on2); u.uInk.value.set(t > 189.6 ? smooth(189.6, 193.2, t) * 1.05 : 0, .85 * Math.exp(-Math.max(0, t - 193.5) / 6), 0, 0);
    // the camera
    u.uSeed.value = (Math.floor(t * 12) * 17.13) % 911; u.uEnter.value = f.enter;
    const fs = clamp(s * 34, 15, 44), show1 = smooth(.45, .75, f.enter); says.textContent = `${deg.toFixed(1)}°`; says.style.fontSize = fs.toFixed(1) + 'px'; says.style.opacity = (.92 * show1).toFixed(3);
    const nx = tall ? cx + 366 * s - fs * 3.0 : cx + 366 * s - fs * 2.2, ny = tall ? cy - 262 * s - fs * .2 : cy - 262 * s + fs * .1; says.style.transform = `translate(${nx.toFixed(1)}px,${ny.toFixed(1)}px)`; cross.style.fontSize = says.style.fontSize; cross.style.transform = `translate(${(nx - fs * .85).toFixed(1)}px,${(ny + fs * .22).toFixed(1)}px)`; cross.style.opacity = (.7 * show1).toFixed(3);

    renderer.setRenderTarget(target); renderer.setClearColor(0, 0); renderer.clear(); renderer.autoClear = false; renderer.render(heat, cam); renderer.setRenderTarget(null); renderer.render(show, cam);
  }
  await kit.warm(renderer, heat, cam, target); await kit.warm(renderer, show, cam);
  return { draw, size: fit, end() { target.dispose(); palette.dispose(); for (const m of [words, tips, all]) { m.geometry.dispose(); m.material.dispose(); } says.remove(); cross.remove(); } };
}
