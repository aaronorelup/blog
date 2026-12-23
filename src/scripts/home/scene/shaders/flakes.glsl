// The winter's snow (snow.js places every flake each frame): soft discs turned to the eye.
layout(location = 0) in vec4 aAt;       // where, and its width
out vec2 vUv;
void main() {
  vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  gl_Position = VP * vec4(aAt.xyz + (right.xyz * vUv.x + up.xyz * vUv.y) * aAt.w * .5, 1);
}
//@fragment
in vec2 vUv;
uniform vec3 uTint;
out vec4 color;
void main() { float a = smoothstep(.92, .607, length(vUv)); color = vec4(display(uTint) * a, a); }
