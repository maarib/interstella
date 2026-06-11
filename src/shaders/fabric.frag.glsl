// fabric.frag.glsl — Space-time fabric fragment shader.
// Thin grid lines with edge fade and gravitational-well colour shift.

uniform float uAmplitude;
uniform float uGridScale;   // lines per UV unit (cell count across the plane)
uniform vec3  uGridColor;   // base grid line colour
uniform float uLineWidth;   // fraction of each cell covered by a line (default 0.05)

varying vec2  vUv;
varying float vDepth;

void main() {
  // Distance to the nearest grid line in [0, 0.5].
  // abs(fract(x) - 0.5) is 0 at cell centre, 0.5 at cell edge (= grid line).
  vec2  f    = abs(fract(vUv * uGridScale) - 0.5);
  // line = 1 near the cell edges, 0 at cell centre.
  float line = smoothstep(0.5 - uLineWidth, 0.5 - uLineWidth * 0.1, max(f.x, f.y));

  // Fade to transparent near the plane's perimeter.
  vec2  fromCenter = abs(vUv - 0.5) * 2.0;
  float edge       = 1.0 - smoothstep(0.55, 1.0, max(fromCenter.x, fromCenter.y));

  // Deeper wells shift the colour toward warm amber and boost brightness.
  vec3  wellColor      = mix(uGridColor, vec3(0.9, 0.55, 0.2), vDepth * 0.6);
  float wellBrightness = 1.0 + vDepth * 1.4;

  vec3  col   = wellColor * wellBrightness * line * edge;
  float alpha = line * edge * uAmplitude * 0.75;

  gl_FragColor = vec4(col, alpha);
}
