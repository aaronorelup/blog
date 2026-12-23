// The few WebGL2 calls the scene makes, wrapped once: programs (compiled side by side, asked for only when the driver
// has finished: ready), their uniforms by name, buffers and vertex layouts, the shadow maps.
import FRAME from './shaders/frame.glsl';

export function program(gl, [vert, frag], defines = '') {
  const p = gl.createProgram(), head = `#version 300 es\n${defines}\n${FRAME[0]}\n`;
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, head + src);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  return { p, u: {} };
}

// Resolves once every program has linked, without holding the page up while the driver works; throws the driver's own
// words if one did not.
export async function ready(gl, programs) {
  const ext = gl.getExtension('KHR_parallel_shader_compile'), t0 = performance.now();
  while (ext && performance.now() - t0 < 8000 && !programs.every(({ p }) => gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR))) {
    await new Promise((ok) => { setTimeout(ok, 8); });
  }
  for (const prog of programs) {
    if (!gl.getProgramParameter(prog.p, gl.LINK_STATUS)) {
      throw new Error([...gl.getAttachedShaders(prog.p).map((s) => gl.getShaderInfoLog(s)), gl.getProgramInfoLog(prog.p)].join('\n').trim());
    }
    const n = gl.getProgramParameter(prog.p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(prog.p, i).name;
      prog.u[name.replace('[0]', '')] = gl.getUniformLocation(prog.p, name);
    }
    const block = gl.getUniformBlockIndex(prog.p, 'Frame');
    if (block !== gl.INVALID_INDEX) gl.uniformBlockBinding(prog.p, block, 0);
    gl.useProgram(prog.p);                 // which texture is on which unit never changes
    ['uSunMap', 'uRoomMap', 'uNoise'].forEach((name, unit) => { if (prog.u[name]) gl.uniform1i(prog.u[name], unit); });
  }
}

// A vertex layout over one buffer: attrs as [location, size, type, normalised, offset]; every: 1 for one step an instance.
export function layout(gl, data, stride, attrs, { index, every = 0, usage = gl.STATIC_DRAW } = {}) {
  const vao = gl.createVertexArray(), buffer = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, usage);
  for (const [at, size, type, norm, offset] of attrs) {
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, type, norm, stride, offset);
    if (every) gl.vertexAttribDivisor(at, every);
  }
  if (index) {
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  }
  gl.bindVertexArray(null);
  return { vao, buffer };
}

// 128 by 128 random greys on unit 2, for frame.glsl's noise()
export function noiseMap(gl) {
  const n = 128, data = new Uint8Array(n * n);
  for (let i = 0, seed = 7; i < data.length; i++) { seed = (seed * 16807) % 2147483647; data[i] = seed >> 8; }
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, n, n, 0, gl.RED, gl.UNSIGNED_BYTE, data);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.activeTexture(gl.TEXTURE0);
}

export function shadowMap(gl, size) {
  const tex = gl.createTexture(), fbo = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { tex, fbo, size };
}
