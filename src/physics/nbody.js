// nbody.js — N-body integrator with Velocity Verlet (leapfrog) integration.
// Units: G = 1, distance = AU, mass = M☉, time = normalized years.
// Phase 1: class stubs only. Full integration implemented in Phase 2.

import * as THREE from 'three';
import { computeRadius } from './catalog.js';

export const G = 1.0;
export const EPSILON = 0.02; // softening parameter (ε²)

let _nextId = 0;

export class Body {
  constructor({ catalogEntry, position, velocity }) {
    this.uid       = _nextId++;
    this.id        = catalogEntry.id;
    this.name      = catalogEntry.name;
    this.type      = catalogEntry.type;
    this.mass      = catalogEntry.mass;
    this.color     = catalogEntry.color;
    this.emissive  = catalogEntry.emissive ?? 0x000000;
    this.emissiveIntensity = catalogEntry.emissiveIntensity ?? 0;
    this.radius    = computeRadius(catalogEntry);

    this.position     = position instanceof THREE.Vector3 ? position.clone() : new THREE.Vector3(...position);
    this.velocity     = velocity instanceof THREE.Vector3 ? velocity.clone() : new THREE.Vector3(...velocity);
    this.acceleration = new THREE.Vector3();
    this.prevAccel    = new THREE.Vector3();

    this.trail = []; // ring-buffer filled by renderer (Phase 6)
    this.merged = false;
  }
}

export class NBodySimulator {
  constructor() {
    this.bodies      = [];
    this.time        = 0;      // normalized years elapsed
    this.accumulator = 0;
    this.fixedDt     = 1 / 365; // ~1 day in normalized years
    this.mergeEnabled = false;
  }

  add(body) { this.bodies.push(body); return body; }
  remove(uid) { this.bodies = this.bodies.filter(b => b.uid !== uid); }
  clear() { this.bodies = []; this.time = 0; this.accumulator = 0; }

  // Called each render frame with real elapsed seconds and a timeScale multiplier.
  // Phase 2 will fill this in with Verlet integration + O(n²) pairwise forces.
  integrate(/* realDt, timeScale */) { }
}
