// presets.js — Initial conditions for each preset scenario.
// Uses catalog IDs; positions/velocities are in AU and AU/norm-year (G=1 units).
// Circular orbit speed: v = sqrt(M_central / r)  (G=1, mass in M☉, r in AU)

import * as THREE from 'three';
import { getById } from './catalog.js';
import { Body } from './nbody.js';

// Helper: create a body on a circular orbit around the origin (Sun at 0,0,0)
// angle: azimuthal angle in radians, in the XZ plane
function orbitalBody(id, sma, angle = 0, centralMass = 1.0) {
  const entry = getById(id);
  if (!entry) throw new Error(`Catalog entry not found: ${id}`);

  const v = Math.sqrt(centralMass / sma); // circular orbit speed
  const x = sma * Math.cos(angle);
  const z = sma * Math.sin(angle);
  const vx = -v * Math.sin(angle); // perpendicular in XZ plane
  const vz =  v * Math.cos(angle);

  return new Body({
    catalogEntry: entry,
    position: new THREE.Vector3(x, 0, z),
    velocity: new THREE.Vector3(vx, 0, vz),
  });
}

// Evenly-spread planet angles so they don't all start in a line
const PHI = Math.PI * (3 - Math.sqrt(5)); // golden angle ≈ 2.399 rad
const goldenAngle = i => i * PHI;

export const PRESETS = {

  // ── Solar System ──────────────────────────────────────────────
  'solar-system': {
    name: 'Solar System',
    description: 'Sun + 8 planets in stable circular orbits.',
    cameraPosition: new THREE.Vector3(0, 28, 45),
    build() {
      const sun = new Body({
        catalogEntry: getById('sun'),
        position: new THREE.Vector3(0, 0, 0),
        velocity: new THREE.Vector3(0, 0, 0),
      });

      const planets = [
        ['mercury', 0.387],
        ['venus',   0.723],
        ['earth',   1.000],
        ['mars',    1.524],
        ['jupiter', 5.203],
        ['saturn',  9.537],
        ['uranus',  19.191],
        ['neptune', 30.069],
      ].map(([id, sma], i) => orbitalBody(id, sma, goldenAngle(i)));

      return [sun, ...planets];
    },
  },

  // ── Binary Stars ──────────────────────────────────────────────
  'binary-stars': {
    name: 'Binary Stars',
    description: 'Two equal stars orbiting their common centre of mass, with a circumbinary planet.',
    cameraPosition: new THREE.Vector3(0, 12, 20),
    build() {
      const M = 1.0; // mass of each star
      const separation = 4.0;
      const r = separation / 2;
      const vOrb = Math.sqrt(M / separation); // each star orbits COM

      const starA = new Body({
        catalogEntry: getById('alpha-cen-a'),
        position: new THREE.Vector3(-r, 0, 0),
        velocity: new THREE.Vector3(0, 0, -vOrb),
      });
      const starB = new Body({
        catalogEntry: getById('alpha-cen-b'),
        position: new THREE.Vector3( r, 0, 0),
        velocity: new THREE.Vector3(0, 0,  vOrb),
      });

      // Circumbinary planet well outside the binary (r ≈ 8 AU from COM)
      const planet = orbitalBody('earth', 8.0, 0, 2 * M);

      return [starA, starB, planet];
    },
  },

  // ── Three-Body Chaos ──────────────────────────────────────────
  'three-body': {
    name: 'Three-Body Chaos',
    description: 'Three equal-mass bodies. Sensitive to initial conditions — watch for chaos.',
    cameraPosition: new THREE.Vector3(0, 14, 22),
    build() {
      const r = 3.5;
      const v = 0.52; // tuned for a figure-8-adjacent initial state (not exact figure-8)

      const mk = (x, z, vx, vz) => new Body({
        catalogEntry: getById('sun'),
        position: new THREE.Vector3(x, 0, z),
        velocity: new THREE.Vector3(vx, 0, vz),
      });

      return [
        mk(  r,    0,    0,  v),
        mk(-r/2,  r * Math.sqrt(3)/2, -v * Math.sqrt(3)/2, -v/2),
        mk(-r/2, -r * Math.sqrt(3)/2,  v * Math.sqrt(3)/2, -v/2),
      ];
    },
  },

  // ── Random Cluster ────────────────────────────────────────────
  'cluster': {
    name: 'Random Cluster',
    description: '~100 low-mass bodies in a cold collapse. Watch structure emerge.',
    cameraPosition: new THREE.Vector3(0, 60, 90),
    build() {
      const count = 100;
      const spread = 20;
      const bodies = [];
      const entry = getById('sun');
      for (let i = 0; i < count; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi   = Math.acos(2 * Math.random() - 1);
        const r     = spread * Math.cbrt(Math.random()); // uniform sphere volume
        bodies.push(new Body({
          catalogEntry: { ...entry, mass: 0.05 + Math.random() * 0.5 },
          position: new THREE.Vector3(
            r * Math.sin(phi) * Math.cos(theta),
            r * Math.sin(phi) * Math.sin(theta) * 0.2, // flatten slightly
            r * Math.cos(phi)
          ),
          velocity: new THREE.Vector3(
            (Math.random() - 0.5) * 0.3,
            (Math.random() - 0.5) * 0.05,
            (Math.random() - 0.5) * 0.3,
          ),
        }));
      }
      return bodies;
    },
  },
};

export const PRESET_KEYS = Object.keys(PRESETS);
