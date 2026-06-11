// fabric.vert.glsl — Space-time fabric vertex shader.
// Displaces grid vertices downward by summed gravitational potential.
// Unused body slots must have uBodyMasses[i] = 0 to contribute nothing.

uniform vec3  uBodyPositions[16];
uniform float uBodyMasses[16];
uniform float uAmplitude;   // 0.0 → 1.0, animated on toggle
uniform float uEpsilon;     // softening (default 0.5 AU)
uniform float uDepthScale;  // overall displacement strength

varying vec2  vUv;
varying float vDepth;       // normalised well depth passed to fragment

void main() {
  vUv     = uv;
  vec3 pos = position;

  // Sum gravitational potential from all bodies.
  // Slots with mass=0 contribute exactly 0 — no branch needed.
  float potential = 0.0;
  for (int i = 0; i < 16; i++) {
    vec3  delta = pos - uBodyPositions[i];
    float dist  = length(delta) + uEpsilon;
    potential  -= uBodyMasses[i] / dist;
  }

  // Displace downward; clamp so the well never punches through the camera.
  float disp = potential * uDepthScale * uAmplitude;
  disp       = max(disp, -12.0);
  pos.y     += disp;

  // Normalised depth for fragment glow (0 = flat, 1 = deepest well).
  vDepth = clamp(-disp / 12.0, 0.0, 1.0);

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
