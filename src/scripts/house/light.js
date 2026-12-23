// The painted lamps are real lamps. One WebGL canvas, shared by every room, finds the warm paint in a picture, lets it
// glow with the bass, makes marked things hop, hangs dust in the light and leans the room by its depth. Without
// WebGL, or when the machine draws too slowly, the still paintings are the page.
const VERT = `#version 300 es
out vec2 uv; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); uv=vec2(p.x,1.-p.y); gl_Position=vec4(p*2.-1.,0,1); }`;
// Only the warm bright paint, small, so its mipmaps are the glow around it.
const LAMPS = `#version 300 es
precision mediump float; in vec2 uv; out vec4 o; uniform sampler2D art;
void main(){ vec3 c=texture(art,vec2(uv.x,1.-uv.y)).rgb; float v=max(c.r,c.g); o=vec4(c*smoothstep(.16,.52,c.r-c.b)*smoothstep(.45,.95,v),1.); }`;
const ROOM = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D art,lamps,deep; uniform vec2 lean,size; uniform vec4 hops[4]; uniform vec3 level; uniform float t,on,hasDeep;
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){
  vec2 p=uv; float r=size.x/size.y;
  for(int i=0;i<4;i++){ vec2 d=(p-hops[i].xy)*vec2(1.,1./r); float k=hops[i].z; if(k>0.) p.y+=hops[i].w*exp(-dot(d,d)/(k*k))*level.x*.02; }
  if(hasDeep>.5){ vec2 q=p; float edge=smoothstep(0.,.05,uv.x)*smoothstep(0.,.05,1.-uv.x)*smoothstep(0.,.08,uv.y)*smoothstep(0.,.08,1.-uv.y);
    for(int i=0;i<3;i++) q=p-lean*edge*(texture(deep,q).r-.5); p=q; }
  vec3 c=texture(art,p).rgb;
  float warm=smoothstep(.16,.52,c.r-c.b)*smoothstep(.45,.95,max(c.r,c.g));
  vec3 g=textureLod(lamps,p,1.5).rgb*.35+textureLod(lamps,p,3.).rgb*.5+textureLod(lamps,p,4.5).rgb*.8+textureLod(lamps,p,6.).rgb*.7;
  float beat=.18+.82*level.x;
  c*=mix(1.,.94+.13*level.x,on);
  c+=c*warm*(.05+.17*on*beat);
  c+=g*(.10+.34*on*beat)*(1.-c*.85);
  if(on>.01){ float dust=0.;
    for(int i=0;i<3;i++){ float s=16.+float(i)*11.; vec2 w=vec2(uv.x*r,uv.y)*s+vec2(t*(.10+.05*float(i)),t*(.16-.03*float(i))); vec2 cell=floor(w),f=fract(w)-.5;
      float h=hash(cell+float(i)*17.); vec2 off=(vec2(h,fract(h*57.))-.5)*.7; dust+=step(.82,h)*smoothstep(.075,.0,length(f-off))*(.5+.5*sin(t*1.3+h*40.)); }
    c+=vec3(1.,.82,.5)*dust*on*(dot(g,vec3(.5))*1.6+.02)*(.6+level.z); }
  c+=(hash(floor(uv*size))-.5)*.022;
  o=vec4(c,1.);
}`;

export function renderer() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, failIfMajorPerformanceCaveat: true, powerPreference: 'low-power' });
  // Drawing this in software would only heat the machine.
  if (!gl || /swiftshader|llvmpipe|softpipe|basic render/i.test(gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER))) return null;
  const program = (frag) => {
    const p = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, code);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const at = {};
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) {
      const { name } = gl.getActiveUniform(p, i);
      at[name.replace('[0]', '')] = gl.getUniformLocation(p, name);
    }
    return { p, at };
  };
  const lamps = program(LAMPS), room = program(ROOM);
  if (!lamps || !room) return null;
  const frame = gl.createFramebuffer();
  gl.bindVertexArray(gl.createVertexArray());
  let lost = false;
  canvas.addEventListener('webglcontextlost', () => { lost = true; });

  function texture(source, mips) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 512, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  return {
    get lost() { return lost; },
    // The textures of one painting. free() gives them back when the room has scrolled away.
    hang(art, deep) {
      const set = { art: texture(art), lamps: texture(null, true), deep: deep && texture(deep) };
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, set.lamps, 0);
      gl.viewport(0, 0, 512, 256);
      gl.useProgram(lamps.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, set.art);
      gl.uniform1i(lamps.at.art, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, set.lamps);
      gl.generateMipmap(gl.TEXTURE_2D);
      set.free = () => { for (const k of ['art', 'lamps', 'deep']) if (set[k]) gl.deleteTexture(set[k]); };
      return set;
    },
    draw(target, set, { width, height, lean, level, on, t, hops }) {
      if (lost) return;
      if (canvas.width < width || canvas.height < height) {
        canvas.width = Math.max(canvas.width, width);
        canvas.height = Math.max(canvas.height, height);
      }
      gl.viewport(0, canvas.height - height, width, height);
      gl.useProgram(room.p);
      const u = room.at;
      [['art', set.art], ['lamps', set.lamps], ['deep', set.deep || set.art]].forEach(([name, tex], i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(u[name], i);
      });
      gl.uniform2f(u.lean, lean[0], lean[1]);
      gl.uniform2f(u.size, width, height);
      gl.uniform4fv(u.hops, hops);
      gl.uniform3f(u.level, level[0], level[1], level[2]);
      gl.uniform1f(u.t, t);
      gl.uniform1f(u.on, on);
      gl.uniform1f(u.hasDeep, set.deep ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (target.canvas.width !== width || target.canvas.height !== height) {
        target.canvas.width = width;
        target.canvas.height = height;
      }
      target.drawImage(canvas, 0, 0, width, height, 0, 0, width, height);
    },
    end() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
