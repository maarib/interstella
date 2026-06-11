// main.js — Bootstrap and render loop.
// Phase 1: scene pipeline, starfield, one glowing test star, UI shell.
// Physics (Phase 2) and fabric (Phase 3) slot in here.

import * as THREE from 'three';
import { createScene } from './render/scene.js';
import { createStarfield } from './render/starfield.js';
import { BodyRenderer } from './render/bodies.js';
import { TrailRenderer } from './render/trails.js';
import { FabricRenderer } from './render/fabric.js';
import { NBodySimulator, Body } from './physics/nbody.js';
import { getById } from './physics/catalog.js';
import { PRESETS } from './physics/presets.js';
import { initPanel } from './ui/panel.js';
import { initPicker } from './ui/picker.js';
import { hudTick, setBodyCount } from './ui/hud.js';

// ── Scene setup ───────────────────────────────────────────────────────────
const { scene, camera, composer, controls } = createScene();
createStarfield(scene);

// ── Subsystems ────────────────────────────────────────────────────────────
const sim     = new NBodySimulator();
const bodies  = new BodyRenderer(scene);
const trails  = new TrailRenderer(scene);
const fabric  = new FabricRenderer(scene);

// ── Phase 1: single glowing test star ────────────────────────────────────
// Replaced in Phase 2 by the full preset system.
const testStar = new THREE.Mesh(
  new THREE.SphereGeometry(0.42, 64, 48),
  new THREE.MeshStandardMaterial({
    color:             0xfff4e0,
    emissive:          0xffe060,
    emissiveIntensity: 3.0,
    roughness:         1.0,
    metalness:         0.0,
  }),
);
scene.add(testStar);

// ── App state ─────────────────────────────────────────────────────────────
const state = {
  paused:     false,
  timeScale:  1.0,
  fabric:     false,
  trails:     true,
  merge:      false,
  preset:     'solar-system',
};

// ── UI wiring ─────────────────────────────────────────────────────────────
initPanel({
  onPlayPause:    p  => { state.paused = p; },
  onReset:        () => loadPreset(state.preset),
  onTimeScale:    s  => { state.timeScale = s; },
  onFabricToggle: v  => { state.fabric = v; fabric.setEnabled(v); },
  onTrailsToggle: v  => { state.trails = v; trails.setVisible(v); },
  onMergeToggle:  v  => { state.merge  = v; sim.mergeEnabled = v; },
  onPreset:       id => loadPreset(id),
});

initPicker({
  onAdd(catalogEntry) {
    // Phase 2: place body near the scene centre with a small random offset
    const body = new Body({
      catalogEntry,
      position: new THREE.Vector3(
        (Math.random() - 0.5) * 4,
        0,
        (Math.random() - 0.5) * 4,
      ),
      velocity: new THREE.Vector3(0, 0, 0),
    });
    sim.add(body);
    bodies.add(body);
    trails.add(body);
    setBodyCount(sim.bodies.length);
  },
});

// ── Preset loader (Phase 2 will run real physics; Phase 1 just logs) ──────
function loadPreset(id) {
  const preset = PRESETS[id];
  if (!preset) return;
  state.preset = id;

  sim.clear();
  bodies.clear();
  trails.clear();

  const bodyList = preset.build();
  for (const b of bodyList) {
    sim.add(b);
    bodies.add(b);
    trails.add(b);
  }

  if (preset.cameraPosition) {
    controls.target.set(0, 0, 0);
    controls.object.position.copy(preset.cameraPosition);
    controls.update();
  }

  setBodyCount(sim.bodies.length);
}

// ── Render loop ───────────────────────────────────────────────────────────
let lastTime = performance.now();

function loop() {
  requestAnimationFrame(loop);

  const now = performance.now();
  const dt  = Math.min((now - lastTime) / 1000, 0.05); // cap at 50ms
  lastTime  = now;

  // Phase 2: sim.integrate(dt, state.timeScale) goes here
  if (!state.paused) {
    bodies.update(sim.bodies);
    trails.update(sim.bodies);
    fabric.update(sim.bodies);
  }

  controls.update();
  hudTick(dt);
  composer.render();
}

loop();
