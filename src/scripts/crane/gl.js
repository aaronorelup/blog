// The one sheet of paper, drawn in WebGL 2 over the page: lit from the top left, thin enough to glow when the light
// is behind it, shadowed by itself, and throwing a soft shadow on the page that sharpens as it comes near. World
// units are CSS px, y up, the page at z 0. stage(canvas) gives { sheet, draw, resize, free }, or null without WebGL 2.
import { CORNERS, corners, uvs } from './pose.js';
import { mat3 } from './math.js';

const LIGHT = (() => { const v = [-0.42, 0.62, 0.86], l = Math.hypot(...v); return v.map((x) => x / l); })();
const LX = (() => { const v = [LIGHT[2], 0, -LIGHT[0]], l = Math.hypot(...v); return v.map((x) => x / l); })();
const LY = [LIGHT[1] * LX[2], LIGHT[2] * LX[0] - LIGHT[0] * LX[2], -LIGHT[1] * LX[0]];
const FAR = 1500, MAP = 1024;
const vec = (v) => `vec3(${v.map((x) => x.toFixed(5)).join(',')})`;

const COMMON = `#version 300 es
precision highp float;
const vec3 L=${vec(LIGHT)},LX=${vec(LX)},LY=${vec(LY)};
uniform vec3 uC;uniform float uS;uniform mat3 uR;uniform vec2 uV;
vec3 toLight(vec3 p){vec3 d=(p-uC)/(uS*1.75);return vec3(dot(d,LX),dot(d,LY),-dot(d,L))*.5+.5;}
vec4 onScreen(vec3 p){float w=(${FAR}.-p.z)/${FAR}.;return vec4((p.x-uV.x*.5)/(uV.x*.5),(p.y+uV.y*.5)/(uV.y*.5),-p.z/2400.*w,w);}
`;
const PAPER_V = `${COMMON}
in vec3 aP,aN;in vec2 aU;uniform float uMap;out vec3 vP,vN;out vec2 vU;
void main(){vP=uC+uR*aP*uS;vN=uR*aN;vU=aU;
 if(uMap>.5){vec3 l=toLight(vP);gl_Position=vec4(l*2.-1.,1.);}else gl_Position=onScreen(vP);}`;
const MAP_F = `#version 300 es
precision mediump float;void main(){}`;
const PAPER_F = `${COMMON}
in vec3 vP,vN;in vec2 vU;out vec4 o;
uniform sampler2D uFront,uBack,uCrease;uniform highp sampler2D uDepth;uniform float uWorn,uShade,uAlpha,uDay;
void main(){
 vec3 n=normalize(vN);bool f=gl_FrontFacing;if(!f)n=-n;
 vec3 c=f?texture(uFront,vU).rgb:texture(uBack,vec2(1.-vU.x,vU.y)).rgb,other=f?texture(uBack,vec2(1.-vU.x,vU.y)).rgb:texture(uFront,vU).rgb;
 vec3 l=toLight(vP+n*uS*.018);float lit=0.;
 for(int i=0;i<9;i++){vec2 q=l.xy+vec2(i%3-1,i/3-1)*1.4/${MAP}.;lit+=texture(uDepth,q).r>l.z-.004?1.:0.;}lit/=9.;
 float d=dot(n,L),key=max(d,0.)*mix(1.,lit,uShade),through=max(-d,0.)*mix(1.,lit*.6+.4,uShade);
 float sky=.5+.5*n.y,day=uDay*uShade,amb=mix(.40,.60,day)+.06*(sky-.5);
 vec3 light=vec3(amb)*mix(vec3(1.),mix(vec3(.93,.96,1.08),vec3(1.,.97,.92),uDay),uShade)+key*mix(.60,.40,day)/L.z*mix(vec3(1.),vec3(1.05,1.,.92),uShade);
 light=min(light,1.+(light-1.)*.3);
 vec3 glow=through*.42*vec3(1.05,.86,.62)*mix(other,vec3(1.),.35);
 vec2 k=texture(uCrease,vU).rg;float ridge=(f?k.g-k.r:k.r-k.g);
 c*=1.+uWorn*(ridge*.10-abs(ridge)*.05);
 o=vec4(c*(light+glow),1.)*uAlpha;}`;
const FLOOR_V = `${COMMON}
in vec2 aQ;out vec3 vP;void main(){vec3 at=uC-L*(uC.z/L.z);vP=vec3(at.xy+aQ*uS*2.6,0.);gl_Position=onScreen(vP);}`;
const FLOOR_F = `${COMMON}
in vec3 vP;out vec4 o;uniform highp sampler2D uDepth;uniform float uInk,uDay;
float r(vec2 p){return fract(52.9829*fract(dot(p,vec2(.06711,.00584))));}
void main(){vec3 l=toLight(vP);float a=r(gl_FragCoord.xy)*6.283,gap=0.,hit=0.;
 for(int i=0;i<12;i++){float t=(float(i)+.5)/12.,g=a+float(i)*2.4;vec2 q=l.xy+vec2(cos(g),sin(g))*sqrt(t)*.10;
  float z=texture(uDepth,q).r;if(z<min(l.z-.002,.9999)&&q==clamp(q,0.,1.)){gap+=l.z-z;hit+=1.;}}
 if(hit<.5)discard;gap/=hit;float w=clamp(gap*.17,.0025,.12),s=0.;
 for(int i=0;i<28;i++){float t=(float(i)+.5)/28.,g=a+float(i)*2.4;vec2 q=l.xy+vec2(cos(g),sin(g))*sqrt(t)*w;
  if(q==clamp(q,0.,1.))s+=texture(uDepth,q).r<min(l.z-.002,.9999)?1.:0.;}
 o=vec4(mix(vec3(.05,.035,.06),vec3(.32,.21,.12),uDay),1.)*(s/28.)*uInk*mix(1.,.66,uDay)*exp(-gap*.55);}`;

export function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
    throw new Error(gl.getProgramInfoLog(p) || gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join('\n'));
  }
  const u = new Map();
  return { p, at: (n) => { if (!u.has(n)) u.set(n, gl.getUniformLocation(p, n)); return u.get(n); }, attr: (n) => gl.getAttribLocation(p, n) };
}

export function texture(gl, source, unit) {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  return t;
}

export function stage(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const paper = program(gl, PAPER_V, PAPER_F), map = program(gl, PAPER_V, MAP_F), floor = program(gl, FLOOR_V, FLOOR_F);
  const pos = new Float32Array(CORNERS * 3), nor = new Float32Array(CORNERS * 3);
  const buffer = (data, use = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); return b; };
  const bp = buffer(pos, gl.DYNAMIC_DRAW), bn = buffer(nor, gl.DYNAMIC_DRAW), bu = buffer(uvs()), bq = buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  const point = (prog, name, b, n) => { const a = prog.attr(name); if (a < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, n, gl.FLOAT, false, 0, 0); };
  const depth = gl.createTexture(), fbo = gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, depth);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, MAP, MAP, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
  let vw = 1, vh = 1;

  const common = (prog, s) => {
    gl.useProgram(prog.p);
    gl.uniform3fv(prog.at('uC'), s.at); gl.uniform1f(prog.at('uS'), s.size); gl.uniform2f(prog.at('uV'), vw, vh);
    gl.uniformMatrix3fv(prog.at('uR'), false, mat3(s.turn)); gl.uniform1i(prog.at('uDepth'), 3);
    gl.uniform1f(prog.at('uDay'), document.documentElement.dataset.mode === 'day' ? 1 : 0);
  };
  return {
    sheet({ front, back, creases }) { [front, back, creases].forEach((c, i) => texture(gl, c, i)); },
    resize(w, h, dpr) { vw = w; vh = h; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); },
    // s: { points, at: [x, y, z], size, turn, worn, shade, ink, alpha }
    draw(s) {
      corners(s.points, pos, nor);
      gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
      gl.bindBuffer(gl.ARRAY_BUFFER, bn); gl.bufferSubData(gl.ARRAY_BUFFER, 0, nor);
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, MAP, MAP); gl.clear(gl.DEPTH_BUFFER_BIT);
      common(map, s); gl.uniform1f(map.at('uMap'), 1); point(map, 'aP', bp, 3);
      gl.drawArrays(gl.TRIANGLES, 0, CORNERS);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (s.ink > 0) {
        gl.disable(gl.DEPTH_TEST);
        common(floor, s); gl.uniform1f(floor.at('uInk'), s.ink); point(floor, 'aQ', bq, 2);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.enable(gl.DEPTH_TEST);
      }
      common(paper, s);
      ['uFront', 'uBack', 'uCrease'].forEach((n, i) => gl.uniform1i(paper.at(n), i));
      gl.uniform1f(paper.at('uMap'), 0); gl.uniform1f(paper.at('uWorn'), s.worn); gl.uniform1f(paper.at('uShade'), s.shade); gl.uniform1f(paper.at('uAlpha'), s.alpha ?? 1);
      point(paper, 'aP', bp, 3); point(paper, 'aN', bn, 3); point(paper, 'aU', bu, 2);
      gl.drawArrays(gl.TRIANGLES, 0, CORNERS);
    },
    lost: () => gl.isContextLost(),
    free() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
