// fabric.js — Space-time fabric mesh with live gravitational deformation.
// A 80×80 AU PlaneGeometry is displaced by the sum of gravitational potentials.
// uAmplitude animates 0→1 on enable and 1→0 on disable over ~600ms.

import * as THREE from 'three';
import vertGLSL from '../shaders/fabric.vert.glsl';
import fragGLSL from '../shaders/fabric.frag.glsl';

const PLANE_SIZE   = 80;          // AU each side
const PLANE_SEGS   = 256;         // vertex subdivisions per axis
const MAX_BODIES   = 16;          // must match shader array length
const TOGGLE_SPEED = 1.0 / 0.6;  // amplitude units per second → 0.6 s full transition

export class FabricRenderer {
  constructor(scene) {
    this.scene      = scene;
    this.enabled    = false;
    this._amplitude = 0;
    this._mesh      = null;
    this._mat       = null;
    this._build();
  }

  _build() {
    // XY plane rotated into the XZ orbital plane.
    const geo = new THREE.PlaneGeometry(PLANE_SIZE, PLANE_SIZE, PLANE_SEGS, PLANE_SEGS);
    geo.rotateX(-Math.PI / 2);

    this._mat = new THREE.ShaderMaterial({
      vertexShader:   vertGLSL,
      fragmentShader: fragGLSL,
      transparent:    true,
      depthWrite:     false,
      side:           THREE.DoubleSide,
      uniforms: {
        // Per-body data — unused slots must have mass 0.
        uBodyPositions: { value: Array.from({ length: MAX_BODIES }, () => new THREE.Vector3()) },
        uBodyMasses:    { value: new Float32Array(MAX_BODIES) },

        // Animation & tuning
        uAmplitude:  { value: 0.0 },
        uEpsilon:    { value: 0.5 },
        uDepthScale: { value: 6.0 },

        // Visual
        uGridScale: { value: 40.0 },
        uGridColor: { value: new THREE.Color(0x1a4a6e) },
        uLineWidth: { value: 0.05 },
      },
    });

    this._mesh = new THREE.Mesh(geo, this._mat);
    this._mesh.renderOrder = -1;
    this._mesh.visible = false;
    this.scene.add(this._mesh);
  }

  // Toggle the fabric. Visibility animates in/out via uAmplitude.
  setEnabled(enabled) {
    this.enabled = enabled;
    if (enabled) this._mesh.visible = true;
  }

  // Call every frame (even when simulation is paused) — handles body upload + toggle animation.
  update(bodies, dt) {
    // Animate amplitude toward target.
    const target = this.enabled ? 1.0 : 0.0;
    const step   = TOGGLE_SPEED * dt;
    if (this._amplitude < target) {
      this._amplitude = Math.min(this._amplitude + step, 1.0);
    } else if (this._amplitude > target) {
      this._amplitude = Math.max(this._amplitude - step, 0.0);
    }

    // Sync mesh visibility with amplitude.
    if (this._amplitude > 0 && !this._mesh.visible) this._mesh.visible = true;
    if (this._amplitude === 0 && !this.enabled)      this._mesh.visible = false;

    this._mat.uniforms.uAmplitude.value = this._amplitude;

    // Skip body upload while fully hidden and not animating in.
    if (this._amplitude === 0 && !this.enabled) return;

    // Sort by visual mass so the most dramatic bodies drive the well depth.
    // vizMass is the true catalog mass (uncapped); mass is the physics mass.
    const sorted = [...bodies]
      .sort((a, b) => (b.vizMass ?? b.mass) - (a.vizMass ?? a.mass))
      .slice(0, MAX_BODIES);
    const count = sorted.length;

    // Auto-scale depth so the dominant body always creates a well of ~1.7 AU.
    // Calibrated at 1 M☉ → depthScale 6 (the original solar-system tuning).
    const maxVizMass = count > 0 ? (sorted[0].vizMass ?? sorted[0].mass) : 1;
    this._mat.uniforms.uDepthScale.value = 6.0 / Math.max(maxVizMass, 1.0);

    const positions = this._mat.uniforms.uBodyPositions.value;
    const masses    = this._mat.uniforms.uBodyMasses.value;

    for (let i = 0; i < MAX_BODIES; i++) {
      if (i < count) {
        positions[i].copy(sorted[i].position);
        masses[i] = sorted[i].vizMass ?? sorted[i].mass;   // true mass for well depth
      } else {
        positions[i].set(0, 0, 0);
        masses[i] = 0;
      }
    }
  }

  dispose() {
    this.scene.remove(this._mesh);
    this._mesh.geometry.dispose();
    this._mat.dispose();
  }
}
