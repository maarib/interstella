// fabric.vert.glsl — Space-time fabric vertex shader (Phase 3).
// Displaces grid vertices downward by summed gravitational potential.

uniform vec3  uBodyPositions[16];
uniform float uBodyMasses[16];
uniform int   uBodyCount;
uniform float uAmplitude;    // 0.0 → 1.0, animated on toggle
uniform float uEpsilon;      // softening (default 0.5)
uniform float uDepthScale;   // overall displacement strength

varying vec2  vUv;
varying float vDepth;        // normalised well depth, passed to fragment

void main() {
  vUv = uv;
  vec3 pos = position;

  float potential = 0.0;
  for (int i = 0; i < 16; i++) {
    if (i >= uBodyCount) break;
    vec3 delta = pos - uBodyPositions[i];
    float dist = length(delta) + uEpsilon;
    potential -= uBodyMasses[i] / dist;
  }

  float disp = potential * uDepthScale * uAmplitude;
  // Clamp so the fabric can't punch through the camera
  disp = max(disp, -12.0);
  pos.y += disp;
  vDepth = clamp(-disp / 12.0, 0.0, 1.0);

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
