// nbody.js — Velocity Verlet (leapfrog) N-body integrator.
// Units: G = 1, distance = AU, mass = M☉, time = normalised years.

import * as THREE from 'three';
import { computeRadius } from './catalog.js';

export const G          = 1.0;
export const EPSILON    = 0.02;              // softening length (AU)
const EPSILON_SQ        = EPSILON * EPSILON;
const FIXED_DT          = 0.002;            // substep size (normalised years)
const MAX_STEPS_PER_FRAME = 30;             // hard cap — prevents spiral of death

// Physics mass cap. Bodies with catalog mass above this still look dramatic
// (vizMass drives the fabric wells) but won't numerically destabilise or
// immediately clear-the-canvas when dropped into an existing simulation.
// 100 M☉ ≈ the heaviest confirmed star — stellar BHs keep real mass below this.
const PHYSICS_MASS_CAP  = 100;

let _nextUid = 0;
const _delta = new THREE.Vector3();          // scratch vector — avoids GC in hot loop

// ── Body ────────────────────────────────────────────────────────────────────
export class Body {
  constructor({ catalogEntry, position, velocity }) {
    this.uid     = _nextUid++;
    this.id      = catalogEntry.id;
    this.name    = catalogEntry.name;
    this.type    = catalogEntry.type;
    this.vizMass = catalogEntry.mass;                            // true catalog mass (display + fabric)
    this.mass    = Math.min(catalogEntry.mass, PHYSICS_MASS_CAP); // capped for integrator stability
    this.color             = catalogEntry.color;
    this.emissive          = catalogEntry.emissive ?? 0x000000;
    this.emissiveIntensity = catalogEntry.emissiveIntensity ?? 0;
    this.radius = computeRadius(catalogEntry);

    this.position     = (position instanceof THREE.Vector3)
      ? position.clone() : new THREE.Vector3(...position);
    this.velocity     = (velocity instanceof THREE.Vector3)
      ? velocity.clone() : new THREE.Vector3(...velocity);
    this.acceleration = new THREE.Vector3();
    this.prevAccel    = new THREE.Vector3();

    this.merged = false;
  }
}

// ── Simulator ────────────────────────────────────────────────────────────────
export class NBodySimulator {
  constructor() {
    this.bodies       = [];
    this.time         = 0;        // normalised years elapsed
    this.accumulator  = 0;
    this.mergeEnabled = false;
    this.onMerge      = null;     // callback(removedUids[])
  }

  add(body)   { this.bodies.push(body); return body; }
  remove(uid) { this.bodies = this.bodies.filter(b => b.uid !== uid); }
  clear()     { this.bodies = []; this.time = 0; this.accumulator = 0; }

  // Called every render frame. realDt in seconds, timeScale is the UI multiplier.
  integrate(realDt, timeScale) {
    if (this.bodies.length < 2) return;

    this.accumulator += realDt * timeScale;
    let steps = 0;

    while (this.accumulator >= FIXED_DT) {
      this._verletStep(FIXED_DT);
      this.accumulator -= FIXED_DT;
      if (++steps >= MAX_STEPS_PER_FRAME) {
        this.accumulator = 0; // drop debt — never let it spiral
        break;
      }
    }

    if (this.mergeEnabled) this._applyMerges();
  }

  // ── Velocity Verlet ────────────────────────────────────────────────────────

  _computeAccelerations() {
    const bodies = this.bodies;
    const n      = bodies.length;

    for (const b of bodies) b.acceleration.set(0, 0, 0);

    for (let i = 0; i < n; i++) {
      const bi = bodies[i];
      for (let j = i + 1; j < n; j++) {
        const bj = bodies[j];

        // Softened gravitational acceleration
        // a_i += G * mj * Δr / (|Δr|² + ε²)^(3/2)
        _delta.subVectors(bj.position, bi.position);
        const r2     = _delta.lengthSq() + EPSILON_SQ;
        const inv_r3 = 1.0 / (r2 * Math.sqrt(r2));

        bi.acceleration.addScaledVector(_delta,  G * bj.mass * inv_r3);
        bj.acceleration.addScaledVector(_delta, -G * bi.mass * inv_r3);
      }
    }
  }

  _verletStep(dt) {
    // Step 1 — accelerations at current positions a(t)
    this._computeAccelerations();

    const dt2h = 0.5 * dt * dt;
    for (const b of this.bodies) {
      // x(t+dt) = x(t) + v(t)*dt + ½a(t)*dt²
      b.position.addScaledVector(b.velocity, dt);
      b.position.addScaledVector(b.acceleration, dt2h);
      b.prevAccel.copy(b.acceleration);
    }

    // Step 2 — accelerations at new positions a(t+dt)
    this._computeAccelerations();

    const dth = 0.5 * dt;
    for (const b of this.bodies) {
      // v(t+dt) = v(t) + ½(a(t) + a(t+dt))*dt
      b.velocity.addScaledVector(b.prevAccel,     dth);
      b.velocity.addScaledVector(b.acceleration,  dth);
    }

    this.time += dt;
  }

  // ── Collision merging ──────────────────────────────────────────────────────

  _applyMerges() {
    const bodies = this.bodies;
    const dead   = new Set();

    for (let i = 0; i < bodies.length; i++) {
      if (dead.has(i)) continue;
      const bi = bodies[i];
      for (let j = i + 1; j < bodies.length; j++) {
        if (dead.has(j)) continue;
        const bj = bodies[j];

        if (bi.position.distanceTo(bj.position) >= bi.radius + bj.radius) continue;

        const [keep, lose] = bi.mass >= bj.mass ? [bi, bj] : [bj, bi];
        const mTot = keep.mass + lose.mass;
        const kf = keep.mass / mTot;
        const lf = lose.mass / mTot;

        // Centre of mass position + momentum-conserving velocity
        keep.position.multiplyScalar(kf).addScaledVector(lose.position, lf);
        keep.velocity.multiplyScalar(kf).addScaledVector(lose.velocity, lf);
        keep.mass   = mTot;
        keep.radius = computeRadius({ mass: mTot });

        dead.add(bodies.indexOf(lose));
      }
    }

    if (dead.size > 0) {
      const removedUids = [...dead].map(i => bodies[i].uid);
      this.bodies = bodies.filter((_, i) => !dead.has(i));
      this.onMerge?.(removedUids);
    }
  }
}
