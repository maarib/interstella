// orbits.js — Faint circular guide rings showing each body's initial orbital radius.
// Purely visual reference; not updated as the simulation runs.

import * as THREE from 'three';

const SEGMENTS = 160;

function buildRingGeometry(radius) {
  const pts = [];
  for (let i = 0; i <= SEGMENTS; i++) {
    const a = (i / SEGMENTS) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}

export class OrbitsRenderer {
  constructor(scene) {
    this.scene  = scene;
    this._lines = [];
    this.visible = true;
  }

  // Add a ring at the given radius. opacity allows inner/outer distinction.
  addRing(radius, opacity = 0.10) {
    const geo  = buildRingGeometry(radius);
    const mat  = new THREE.LineBasicMaterial({
      color:       0x2a3d50,
      transparent: true,
      opacity,
      depthWrite:  false,
      fog:         false,
    });
    const line = new THREE.Line(geo, mat);
    line.renderOrder = 0;
    this.scene.add(line);
    this._lines.push(line);
    return line;
  }

  clear() {
    for (const l of this._lines) {
      this.scene.remove(l);
      l.geometry.dispose();
      l.material.dispose();
    }
    this._lines = [];
  }

  setVisible(v) {
    this.visible = v;
    for (const l of this._lines) l.visible = v;
  }
}
