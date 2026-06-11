// starfield.js — Distant background star point cloud.
// Subtle, must never compete with the simulation bodies.

import * as THREE from 'three';

const STAR_COUNT  = 3500;
const INNER_R     = 900;
const OUTER_R     = 1200;

function makeStarTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25,'rgba(255,255,255,0.8)');
  grad.addColorStop(0.6, 'rgba(255,255,255,0.15)');
  grad.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

// Subtle color tint variation — most stars are white, a few are warm/cool
const STAR_TINTS = [
  0xffffff, 0xffffff, 0xffffff, 0xffffff, // majority white
  0xfff4e0,                                // warm
  0xe0eeff,                                // cool blue-white
  0xffe8d0,                                // warm orange
];

export function createStarfield(scene) {
  const positions  = new Float32Array(STAR_COUNT * 3);
  const colors     = new Float32Array(STAR_COUNT * 3);
  const sizes      = new Float32Array(STAR_COUNT);
  const color      = new THREE.Color();

  for (let i = 0; i < STAR_COUNT; i++) {
    // Uniform random point on sphere surface
    const theta = Math.random() * Math.PI * 2;
    const phi   = Math.acos(2 * Math.random() - 1);
    const r     = INNER_R + Math.random() * (OUTER_R - INNER_R);

    positions[i * 3    ] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    // Random tint + brightness
    const tint = STAR_TINTS[Math.floor(Math.random() * STAR_TINTS.length)];
    const brightness = 0.25 + Math.random() * 0.55;
    color.setHex(tint).multiplyScalar(brightness);
    colors[i * 3    ] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;

    // Most stars are tiny; occasional larger ones for visual interest
    sizes[i] = Math.random() < 0.04 ? 2.5 + Math.random() * 1.5 : 0.8 + Math.random() * 1.2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color',    new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('size',     new THREE.BufferAttribute(sizes, 1));

  const mat = new THREE.PointsMaterial({
    map:              makeStarTexture(),
    vertexColors:     true,
    size:             1.4,
    sizeAttenuation:  true,
    transparent:      true,
    opacity:          0.85,
    blending:         THREE.AdditiveBlending,
    depthWrite:       false,
    fog:              false,
  });

  const stars = new THREE.Points(geo, mat);
  stars.renderOrder = -1; // always behind everything
  scene.add(stars);
  return stars;
}
