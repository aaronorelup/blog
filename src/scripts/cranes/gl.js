// The string, drawn in WebGL 2: every crane is one instance of the folded sheet (crane/pose.js) on one of 25 threads,
// lit like the sheet at the end of a post, and throwing its shadow on the others and on the wall behind. stage(canvas,
// cranes, papers) gives { resize, draw, free }, or null without WebGL 2. The wall itself is the page's background.
import { program } from '../crane/gl.js';
import { mulq } from '../crane/math.js';
import { CORNERS, beatAt, corners, upright, uvs } from '../crane/pose.js';
import { COUNT } from './string.js';

const WALL = 6.2;
const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const L = unit([-0.5, 0.56, 0.9]), LX = unit([L[2], 0, -L[0]]), LY = [L[1] * LX[2], L[2] * LX[0] - L[0] * LX[2], -L[1] * LX[0]];
const vec = (v) => `vec3(${v.map((x) => x.toFixed(5)).join(',')})`;

const HEAD = `#version 300 es
precision highp float;precision highp sampler2DArray;
const vec3 L=${vec(L)},LX=${vec(LX)},LY=${vec(LY)};
uniform vec4 uT[${COUNT}];uniform float uD[${COUNT}];uniform vec4 uCam,uView;uniform vec3 uBall;uniform float uTime,uNight;
vec3 toLight(vec3 p){vec3 d=(p-vec3(0.,uBall.x,0.))/uBall.y;return vec3(dot(d,LX),dot(d,LY),-dot(d,L))*.5+.5;}
vec4 onScreen(vec3 p){float w=uCam.z-p.z;
 return vec4((p.x-uCam.x)*uCam.w/uView.x+uView.y*w,(p.y-uCam.y)*uCam.w+uView.z*w,(w*(4.*uCam.z+1.)-8.*uCam.z)/(4.*uCam.z-1.),w);}
vec4 put(vec3 p){return uView.w>.5?vec4(toLight(p)*2.-1.,1.):onScreen(p);}
vec3 hang(int i,float y){vec4 t=uT[i];float k=(uBall.z-y)/uBall.z;return vec3(t.x+t.z*k*k,y+uD[i],t.y+t.w*k*k);}
`;
const CRANE_V = `${HEAD}
in vec3 aP0,aP1,aN0,aN1;in vec2 aU;in vec4 aI;in float aPh;uniform float uTurn;uniform ivec2 uPick;uniform vec2 uFlap;
out vec3 vP,vN,vU;out float vLit;
void main(){float g=gl_InstanceID==uPick.x?uFlap.x:gl_InstanceID==uPick.y?uFlap.y:0.;
 float w=.46+.11*sin(uTime*1.3+aPh)*(1.-g)+.5*g*sin(uTime*8.5),a=aI.z+uTurn+.12*sin(uTime*.43+aPh),c=cos(a),s=sin(a);
 vec3 p=mix(aP0,aP1,w),n=mix(aN0,aN1,w);mat3 m=mat3(c,0.,-s,0.,1.,0.,s,0.,c);
 vP=hang(int(aI.x),aI.y)+m*p;vN=m*n;vU=vec3(aU,aI.w);vLit=g;gl_Position=put(vP);}`;
const CRANE_F = `${HEAD}
in vec3 vP,vN,vU;in float vLit;out vec4 o;uniform sampler2DArray uFront,uBack;uniform highp sampler2D uDepth;
void main(){if(uView.w>.5){o=vec4(1.);return;}
 vec3 n=normalize(vN);bool f=gl_FrontFacing;if(!f)n=-n;vec3 ub=vec3(1.-vU.x,vU.yz);
 vec3 a=texture(uFront,vU).rgb,b=texture(uBack,ub).rgb,c=f?a:b,other=f?b:a;
 vec3 l=toLight(vP+n*.05);float lit=0.;
 for(int i=0;i<9;i++){vec2 q=l.xy+vec2(i%3-1,i/3-1)*1.5/float(textureSize(uDepth,0).x);lit+=texture(uDepth,q).r>l.z-.0012?1.:0.;}lit/=9.;
 float d=dot(n,L),key=max(d,0.)*mix(.18,1.,lit),through=max(-d,0.)*mix(.3,1.,lit),sky=.5+.5*n.y;
 vec3 light=mix(vec3(.66,.65,.66),vec3(.46,.43,.46),uNight)*(.75+.35*sky)+key*mix(vec3(.56,.54,.50),vec3(.92,.79,.60),uNight);
 vec3 glow=through*.55*vec3(1.05,.84,.58)*mix(other,vec3(1.),.3);
 float far=clamp((vP.z+4.6)/9.2,0.,1.);
 c=c*(light+glow)*mix(.74,1.,far);c+=vLit*.10*vec3(1.,.8,.5);
 o=vec4(c,1.);}`;
const THREAD_V = `${HEAD}
in vec2 aS;uniform float uLow[${COUNT}],uPx,uMap;out float vA;
void main(){int i=gl_InstanceID;float y=mix(uLow[i]-.42,uBall.z,aS.x);vec3 p=hang(i,y);
 gl_Position=put(p);float px=uView.w>.5?3./uMap:uPx;gl_Position.x+=aS.y*px*gl_Position.w;
 vA=mix(.45,1.,clamp((p.z+4.)/8.,0.,1.));}`;
const THREAD_F = `${HEAD}
in float vA;out vec4 o;
void main(){if(uView.w>.5){o=vec4(1.);return;}float a=vA*mix(.62,.5,uNight);o=vec4(mix(vec3(.45,.33,.22),vec3(.86,.74,.52),uNight)*a,a);}`;
const BEAD_V = `${HEAD}
in vec3 aB;uniform float uPoint,uMap;out float vOwn;
void main(){gl_Position=put(hang(int(aB.x),aB.y));vOwn=aB.z;gl_PointSize=uView.w>.5?.07/uBall.y*uMap:max(3.,uPoint*(aB.z>.5?.17:.13)/gl_Position.w);}`;
const BEAD_F = `${HEAD}
in float vOwn;out vec4 o;
void main(){vec2 q=gl_PointCoord*2.-1.;q.y=-q.y;float r=dot(q,q);if(r>1.)discard;if(uView.w>.5){o=vec4(1.);return;}
 vec3 n=vec3(q,sqrt(1.-r));float d=max(dot(n,L),0.),s=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),24.);
 o=vec4(mix(vec3(.42,.16,.10),vec3(.95,.70,.22),vOwn)*(.35+.8*d)+s*.5,1.);}`;
const WALL_V = `${HEAD}
in vec2 aQ;out vec2 vQ;void main(){vQ=aQ;gl_Position=vec4(aQ,0.,1.);}`;
const WALL_F = `${HEAD}
in vec2 vQ;out vec4 o;uniform sampler2D uShade;uniform float uSoft;
float r(vec2 p){return fract(52.9829*fract(dot(p,vec2(.06711,.00584))));}
void main(){float w=uCam.z+${WALL.toFixed(1)};vec3 p=vec3((vQ.x-uView.y)*w*uView.x/uCam.w+uCam.x,(vQ.y-uView.z)*w/uCam.w+uCam.y,-${WALL.toFixed(1)});
 vec2 l=toLight(p).xy;float a=r(gl_FragCoord.xy)*6.283,s=0.,k=.075/uBall.y;
 for(int i=0;i<10;i++){float t=(float(i)+.5)/10.,g=a+float(i)*2.4;vec2 q=l+vec2(cos(g),sin(g))*sqrt(t)*k;s+=q==clamp(q,0.,1.)?textureLod(uShade,q,uSoft).r:0.;}
 o=vec4(mix(vec3(.23,.14,.08),vec3(.02,.015,.05),uNight),1.)*smoothstep(0.,1.,s/10.)*mix(.30,.62,uNight);}`;

function sheets(gl, papers, side) {
  const all = papers.map((p) => p[side]), S = all[0].width, t = gl.createTexture(), A = gl.TEXTURE_2D_ARRAY;
  gl.bindTexture(A, t);
  gl.texStorage3D(A, Math.floor(Math.log2(S)) + 1, gl.RGBA8, S, S, all.length);
  all.forEach((c, i) => gl.texSubImage3D(A, 0, 0, 0, i, S, S, 1, gl.RGBA, gl.UNSIGNED_BYTE, c));
  gl.generateMipmap(A);
  gl.texParameteri(A, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  if (aniso) gl.texParameterf(A, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
}

// The folded sheet with its wings at `deg`, standing up: head +x, back +y.
function pose(deg) {
  const p = beatAt(deg), u = upright, back = [u[0], -u[1], -u[2], -u[3]], pos = new Float32Array(CORNERS * 3), nor = new Float32Array(CORNERS * 3);
  for (let i = 0; i < p.length; i += 3) p.set(mulq(mulq(u, [0, p[i], p[i + 1], p[i + 2]]), back).slice(1), i);
  corners(p, pos, nor);
  return [pos, nor];
}

// cranes: [{ thread, y, yaw, paper, own }], paper an index into papers ([{ front, back }], canvases of one size);
// lows: where each thread ends; MAP: px a side of what the light sees.
export function stage(canvas, cranes, papers, lows, MAP) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const buffer = (data) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
  const make = (vs, fs, attrs) => {
    const p = program(gl, vs, fs), vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    for (const [name, data, size, each] of attrs) {
      const at = p.attr(name), b = buffer(data);
      if (at < 0) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
      if (each) gl.vertexAttribDivisor(at, 1);
    }
    return { ...p, vao };
  };
  const [p0, n0] = pose(58), [p1, n1] = pose(106), SEG = 24;
  const strip = Float32Array.from({ length: (SEG + 1) * 4 }, (_, i) => (i % 2 ? (i % 4 === 1 ? -1 : 1) : Math.floor(i / 4) / SEG));
  const beads = [...lows.map((low, i) => [i, low - 0.42, 0]), ...cranes.filter((c) => c.own).map((c) => [c.thread, c.y + 0.2, 1])].flat();
  const flock = make(CRANE_V, CRANE_F, [['aP0', p0, 3], ['aP1', p1, 3], ['aN0', n0, 3], ['aN1', n1, 3], ['aU', uvs(), 2],
    ['aI', Float32Array.from(cranes.flatMap((c) => [c.thread, c.y, c.yaw, c.paper])), 4, true], ['aPh', Float32Array.from(cranes, (_, i) => (i * 2.4) % 6.283), 1, true]]);
  const thread = make(THREAD_V, THREAD_F, [['aS', strip, 2]]), bead = make(BEAD_V, BEAD_F, [['aB', Float32Array.from(beads), 3]]);
  const wall = make(WALL_V, WALL_F, [['aQ', Float32Array.from([-1, -1, 1, -1, -1, 1, 1, 1]), 2]]);
  gl.activeTexture(gl.TEXTURE0); sheets(gl, papers, 'front');
  gl.activeTexture(gl.TEXTURE1); sheets(gl, papers, 'back');
  // what the light sees: how far (for the cranes) and a white shape, blurred by its mipmaps (for the wall)
  const depth = gl.createTexture(), shade = gl.createTexture(), fbo = gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, depth); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, MAP, MAP);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, shade); gl.texStorage2D(gl.TEXTURE_2D, 8, gl.R8, MAP, MAP);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, shade, 0);

  const use = (p, s, map) => {
    const { cam, ball } = s;
    gl.useProgram(p.p); gl.bindVertexArray(p.vao);
    gl.uniform4fv(p.at('uT'), s.threads); gl.uniform1fv(p.at('uD'), s.drop);
    gl.uniform4f(p.at('uCam'), cam.x, cam.y, cam.z, cam.f); gl.uniform4f(p.at('uView'), cam.aspect, cam.sx, cam.sy, map ? 1 : 0);
    gl.uniform3f(p.at('uBall'), ball.y, ball.r, ball.top); gl.uniform1f(p.at('uTime'), s.time); gl.uniform1f(p.at('uNight'), s.night);
  };
  const hangAll = (s, map) => {
    use(thread, s, map); gl.uniform1fv(thread.at('uLow'), lows); gl.uniform1f(thread.at('uPx'), s.px / canvas.width); gl.uniform1f(thread.at('uMap'), MAP);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2, COUNT);
    use(bead, s, map); gl.uniform1f(bead.at('uPoint'), s.cam.f * canvas.height * 0.5); gl.uniform1f(bead.at('uMap'), MAP); gl.drawArrays(gl.POINTS, 0, beads.length / 3);
    if (!cranes.length) return;
    use(flock, s, map); gl.uniform1f(flock.at('uTurn'), s.turn); gl.uniform2iv(flock.at('uPick'), s.pick); gl.uniform2fv(flock.at('uFlap'), s.flap);
    gl.uniform1i(flock.at('uFront'), 0); gl.uniform1i(flock.at('uBack'), 1); gl.uniform1i(flock.at('uDepth'), map ? 4 : 2);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, CORNERS, cranes.length);
  };
  return {
    resize(w, h) { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } },
    // s: { threads, drop, cam, ball: { y, r, top }, time, turn, pick, flap, night, px }
    draw(s) {
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, MAP, MAP);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      hangAll(s, true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
      gl.activeTexture(gl.TEXTURE3); gl.generateMipmap(gl.TEXTURE_2D);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.DEPTH_TEST);
      use(wall, s); gl.uniform1i(wall.at('uShade'), 3); gl.uniform1f(wall.at('uSoft'), Math.max(0, Math.log2((0.042 * MAP) / s.ball.r)));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.DEPTH_TEST);
      hangAll(s, false);
    },
    lost: () => gl.isContextLost(),
    free() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
