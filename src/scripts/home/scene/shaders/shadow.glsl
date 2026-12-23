// The world as the sun sees it, depth only.
layout(location = 0) in vec3 aPos;
uniform mat4 uLight;
uniform vec4 uSet;
void main() { gl_Position = uLight * vec4(aPos * uSet.w + uSet.xyz, 1); }
//@fragment
void main() {}
