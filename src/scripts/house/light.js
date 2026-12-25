// The painted lamps are real lamps, and the rooms have depth. One WebGL canvas, shared by every room, draws a painting
// as the parts it was cut into (scripts/music/relief.py), each a sheet bent to the shape of its thing, from the back wall
// to the front of the floor. Then it finds the warm paint, lets it glow with the bass and hangs dust in the light.
// Without WebGL, or when the machine draws too slowly, the still paintings are the page.
//
// 1. The parts, at their places, into a texture of the frame's own size. Where the roof is open to the city, its sky
// thins out to both sides above the parapet; what stands on it doesn't.
const PARTS = [`#version 300 es
in vec2 at,uv; in vec2 near; out vec2 st; out vec3 on; uniform vec2 lean; uniform vec4 hops[4]; uniform float low,ratio;
void main(){ vec2 p=at;
  for(int i=0;i<4;i++){ vec2 d=(at-hops[i].xy)*vec2(1.,1./ratio); float k=hops[i].z; if(k>0.) p.y-=near.y*hops[i].w*exp(-dot(d,d)/(k*k))*low*.02; }
  p+=lean*near.x; st=uv; on=vec3(p,near.y); gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.); }`, `#version 300 es
precision highp float; in vec2 st; in vec3 on; out vec4 o; uniform sampler2D sheet; uniform float fade;
void main(){ o=texture(sheet,st); if(fade>0.&&on.z<.5) o*=max(clamp(min(on.x,1.-on.x)/fade,0.,1.),smoothstep(.735,.765,on.y)); }`];
const FULL = `#version 300 es
out vec2 uv; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); uv=vec2(p.x,1.-p.y); gl_Position=vec4(p*2.-1.,0,1); }`;
// 2. Only the warm bright paint, small, so its mipmaps are the glow around it.
const LAMPS = [FULL, `#version 300 es
precision mediump float; in vec2 uv; out vec4 o; uniform sampler2D scene; uniform vec2 used;
vec3 warm(vec2 p){ vec3 c=texture(scene,p*used).rgb; return c*smoothstep(.16,.52,c.r-c.b)*smoothstep(.45,.95,max(c.r,c.g)); }
void main(){ vec2 d=vec2(.25/512.,.25/256.); o=vec4((warm(uv+d)+warm(uv-d)+warm(uv+vec2(d.x,-d.y))+warm(uv+vec2(-d.x,d.y)))*.25,1.); }`];
// 3. The light.
const LIGHT = [FULL, `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D scene,lamps; uniform vec2 size; uniform vec3 level; uniform float t,on,low;
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){
  float r=size.x/size.y;
  vec4 all=texelFetch(scene,ivec2(gl_FragCoord.x,gl_FragCoord.y-low),0); vec3 c=all.rgb;
  float warm=smoothstep(.16,.52,c.r-c.b)*smoothstep(.45,.95,max(c.r,c.g));
  vec3 g=textureLod(lamps,uv,1.5).rgb*.35+textureLod(lamps,uv,3.).rgb*.5+textureLod(lamps,uv,4.5).rgb*.8+textureLod(lamps,uv,6.).rgb*.7;
  float beat=.18+.82*level.x;
  c*=mix(1.,.94+.13*level.x,on);
  c+=c*warm*(.05+.17*on*beat);
  c+=g*(.10+.34*on*beat)*(1.-c*.85);
  if(on>.01){ float dust=0.;
    for(int i=0;i<3;i++){ float s=16.+float(i)*11.; vec2 w=vec2(uv.x*r,uv.y)*s+vec2(t*(.10+.05*float(i)),t*(.16-.03*float(i))); vec2 cell=floor(w),f=fract(w)-.5;
      float h=hash(cell+float(i)*17.); vec2 off=(vec2(h,fract(h*57.))-.5)*.7; dust+=step(.82,h)*smoothstep(.075,.0,length(f-off))*(.5+.5*sin(t*1.3+h*40.)); }
    c+=vec3(1.,.82,.5)*dust*on*(dot(g,vec3(.5))*1.6+.02)*(.6+level.z); }
  c+=(hash(floor(uv*size))-.5)*.022*all.a;
  o=vec4(c,all.a);
}`];

// The whole painting as one upright sheet: a room nobody has cut into parts yet.
export const FLAT = { parts: [{ name: 'room', rest: [0, 0, 1, 1], at: [0, 0, 1, 1], n: [2, 2], z: [0, 0], near: 'AAAAAA==' }] };
const bytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

// How near a part is at a place on it, 0 to 1 across its box: 0 is the back wall, 1 the front of the floor.
export function nearAt({ n: [nx, ny], z: [lo, hi], near }, x, y) {
  const i = Math.round(Math.max(0, Math.min(1, x)) * (nx - 1)), j = Math.round(Math.max(0, Math.min(1, y)) * (ny - 1));
  return lo + (hi - lo) * bytes(near)[j * nx + i] / 255;
}

// Every part is a grid of points: where each is at rest, where it is on the sheet, how near it is and whether it hops.
// What fills the whole frame goes on a little outside it, mirrored, or the lean would show its edge.
const OUT = .1;
export function mesh({ parts, pivot = 0 }) {
  const points = [], faces = [];
  for (const { rest: [x0, y0, x1, y1], at: [u0, v0, u1, v1], n: [nx, ny], z: [lo, hi], near, hop = 0 } of parts) {
    const from = points.length / 6, z = bytes(near), whole = x0 === 0 && y0 === 0 && x1 === 1 && y1 === 1, rim = whole ? 1 : 0;
    const line = (n) => Array.from({ length: n + 2 * rim }, (_, i) => { const k = Math.max(0, Math.min(n - 1, i - rim)); return [k, k / (n - 1), i < rim ? -OUT : i >= n + rim ? OUT : 0]; });
    const across = line(nx), down = line(ny);
    for (const [j, y, dy] of down) for (const [i, x, dx] of across) {
      points.push(x0 + (x1 - x0) * x + dx, y0 + (y1 - y0) * y + dy, u0 + (u1 - u0) * (x - dx), v0 + (v1 - v0) * (y - dy), lo + (hi - lo) * z[j * nx + i] / 255 - pivot, hop);
    }
    const w = across.length;
    for (let j = 0; j < down.length - 1; j++) for (let i = 0; i < w - 1; i++) {
      const a = from + j * w + i;
      faces.push(a, a + 1, a + w, a + 1, a + w + 1, a + w);
    }
  }
  return { points: new Float32Array(points), faces: new Uint16Array(faces) };
}

export function renderer() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, failIfMajorPerformanceCaveat: true, powerPreference: 'low-power' });
  // Drawing this in software would only heat the machine.
  if (!gl || /swiftshader|llvmpipe|softpipe|basic render/i.test(gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER))) return null;
  const program = (codes) => {
    const p = gl.createProgram();
    codes.forEach((code, i) => {
      const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
      gl.shaderSource(s, code);
      gl.compileShader(s);
      gl.attachShader(p, s);
    });
    ['at', 'uv', 'near'].forEach((name, i) => gl.bindAttribLocation(p, i, name));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const at = {};
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) {
      const { name } = gl.getActiveUniform(p, i);
      at[name.replace('[0]', '')] = gl.getUniformLocation(p, name);
    }
    return { p, at };
  };
  const parts = program(PARTS), glow = program(LAMPS), light = program(LIGHT);
  if (!parts || !glow || !light) return null;
  let lost = false;
  canvas.addEventListener('webglcontextlost', () => { lost = true; });

  function texture(fill, small) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    fill();
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, small);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }
  const blank = (w, h) => () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const target = (tex) => {
    const frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return frame;
  };
  // One room is drawn after the other, so they all share the frame and the lamps.
  const lamps = texture(blank(512, 256), gl.LINEAR_MIPMAP_LINEAR), lampFrame = target(lamps);
  let scene = null, sceneFrame = null, room = [0, 0];
  function make(width, height) {
    if (width <= room[0] && height <= room[1]) return;
    room = [Math.max(width, room[0]), Math.max(height, room[1])];
    gl.deleteTexture(scene);
    gl.deleteFramebuffer(sceneFrame);
    scene = texture(blank(...room), gl.LINEAR);
    sceneFrame = target(scene);
    [canvas.width, canvas.height] = room;
  }
  const bare = gl.createVertexArray();
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  return {
    get lost() { return lost; },
    // One painting: its sheet and the shape of its parts. free() gives them back when the room has scrolled away.
    hang(sheet, relief) {
      const { points, faces } = mesh(relief);
      const tex = texture(() => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet), gl.LINEAR);
      const shape = gl.createVertexArray(), buffers = [gl.createBuffer(), gl.createBuffer()];
      gl.bindVertexArray(shape);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]);
      gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers[1]);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);
      for (const i of [0, 1, 2]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 2, gl.FLOAT, false, 24, i * 8); }
      gl.bindVertexArray(null);
      return { tex, shape, count: faces.length, free() { gl.deleteTexture(tex); gl.deleteVertexArray(shape); buffers.forEach((b) => gl.deleteBuffer(b)); } };
    },
    draw(pen, set, { width, height, lean, level, on, t, hops, fade }) {
      if (lost) return;
      make(width, height);
      gl.activeTexture(gl.TEXTURE0);

      gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFrame);
      gl.viewport(0, 0, width, height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.useProgram(parts.p);
      gl.bindTexture(gl.TEXTURE_2D, set.tex);
      gl.uniform2f(parts.at.lean, lean[0], lean[1]);
      gl.uniform4fv(parts.at.hops, hops);
      gl.uniform1f(parts.at.low, level[0]);
      gl.uniform1f(parts.at.fade, fade);
      gl.uniform1f(parts.at.ratio, width / height);
      gl.bindVertexArray(set.shape);
      gl.drawElements(gl.TRIANGLES, set.count, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(bare);

      gl.bindFramebuffer(gl.FRAMEBUFFER, lampFrame);
      gl.viewport(0, 0, 512, 256);
      gl.useProgram(glow.p);
      gl.bindTexture(gl.TEXTURE_2D, scene);
      gl.uniform2f(glow.at.used, width / room[0], height / room[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, room[1] - height, width, height);
      gl.useProgram(light.p);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, lamps);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform1i(light.at.lamps, 1);
      gl.uniform2f(light.at.size, width, height);
      gl.uniform3f(light.at.level, level[0], level[1], level[2]);
      gl.uniform1f(light.at.t, t);
      gl.uniform1f(light.at.on, on);
      gl.uniform1f(light.at.low, room[1] - height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (pen.canvas.width !== width || pen.canvas.height !== height) {
        pen.canvas.width = width;
        pen.canvas.height = height;
      }
      pen.globalCompositeOperation = 'copy';
      pen.drawImage(canvas, 0, 0, width, height, 0, 0, width, height);
    },
    end() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
