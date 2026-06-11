// scene.js — Renderer, camera, OrbitControls, post-processing pipeline.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

// ── Tunable bloom params — surface these for visual iteration ──────────────
export const BLOOM_PARAMS = {
  threshold: 0.18,  // luminance threshold before bloom kicks in
  strength:  1.6,   // overall bloom intensity
  radius:    0.45,  // spread / softness of bloom halo
};

// Tone mapping exposure — adjust overall scene brightness here.
export const EXPOSURE = 1.0;

export function createScene() {
  // ── Renderer ─────────────────────────────────────────────────────────────
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = EXPOSURE;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.body.appendChild(renderer.domElement);

  // ── Scene ─────────────────────────────────────────────────────────────────
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030308);

  // ── Camera ────────────────────────────────────────────────────────────────
  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.01,
    5000,
  );
  camera.position.set(0, 28, 45);
  camera.lookAt(0, 0, 0);

  // ── OrbitControls ────────────────────────────────────────────────────────
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055; // inertial, weighty feel
  controls.minDistance   = 0.5;
  controls.maxDistance   = 800;
  controls.target.set(0, 0, 0);
  controls.update();

  // ── Post-processing: RenderPass → UnrealBloomPass ─────────────────────────
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    BLOOM_PARAMS.strength,
    BLOOM_PARAMS.radius,
    BLOOM_PARAMS.threshold,
  );
  composer.addPass(bloomPass);

  // ── Resize handler ────────────────────────────────────────────────────────
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
  });

  return { scene, camera, renderer, composer, controls, bloomPass };
}
