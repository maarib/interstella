// fabric.frag.glsl — Space-time fabric fragment shader (Phase 3).
// Renders a procedural grid with edge fade and well-depth glow.

uniform float uAmplitude;
uniform float uGridScale;    // lines per world unit (default ~0.5)
uniform vec3  uGridColor;    // base grid line colour
uniform float uLineWidth;    // fraction of cell that is line (default 0.025)

varying vec2  vUv;
varying float vDepth;

void main() {
  // Procedural grid in UV space
  vec2 grid = abs(fract(vUv * uGridScale) - 0.5);
  float line = 1.0 - smoothstep(0.5 - uLineWidth, 0.5 - uLineWidth * 0.3, max(grid.x, grid.y));

  // Edge fade: dissolve toward the plane's perimeter
  vec2 fromCenter = abs(vUv - 0.5) * 2.0;
  float edge = 1.0 - smoothstep(0.55, 1.0, max(fromCenter.x, fromCenter.y));

  // Well glow: warmer/brighter deeper in the gravitational well
  vec3 wellColor = mix(uGridColor, vec3(0.9, 0.55, 0.2), vDepth * 0.6);
  float wellBrightness = 1.0 + vDepth * 1.4;

  vec3 col = wellColor * wellBrightness * line * edge;
  float alpha = line * edge * uAmplitude * 0.7;

  gl_FragColor = vec4(col, alpha);
}
