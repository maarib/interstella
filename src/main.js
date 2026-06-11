// main.js — Bootstrap and render loop.

import * as THREE from 'three';
import { createScene }    from './render/scene.js';
import { createStarfield } from './render/starfield.js';
import { BodyRenderer }   from './render/bodies.js';
import { TrailRenderer }  from './render/trails.js';
import { FabricRenderer } from './render/fabric.js';
import { OrbitsRenderer } from './render/orbits.js';
import { NBodySimulator, Body } from './physics/nbody.js';
import { PRESETS }        from './physics/presets.js';
import { initPanel }      from './ui/panel.js';
import { initPicker }     from './ui/picker.js';
import { hudTick, setBodyCount } from './ui/hud.js';

// ── Scene ──────────────────────────────────────────────────────────────────
const { scene, camera, composer, controls } = createScene();
createStarfield(scene);

// ── Lighting ───────────────────────────────────────────────────────────────
// Ambient — enough to see the dark side of planets and distant orbit rings.
const ambientLight = new THREE.AmbientLight(0x0d1422, 2.5);
scene.add(ambientLight);

// Sun point light. Tracks the most emissive body in the simulation.
// decay=2 gives physically-correct inverse-square falloff.
// Tunable: intensity controls how brightly the planets are lit.
const sunLight = new THREE.PointLight(0xfff4e0, 150, 0, 2);
scene.add(sunLight);

// ── Subsystems ─────────────────────────────────────────────────────────────
const sim    = new NBodySimulator();
const bodies = new BodyRenderer(scene);
const trails = new TrailRenderer(scene);
const fabric = new FabricRenderer(scene);
const orbits = new OrbitsRenderer(scene);

// When the integrator merges two bodies, clean up the renderer.
sim.onMerge = (removedUids) => {
  for (const uid of removedUids) {
    bodies.remove(uid);
    trails.remove(uid);
  }
  setBodyCount(sim.bodies.length);
};

// ── App state ──────────────────────────────────────────────────────────────
const state = {
  paused:    false,
  timeScale: 1.0,
  preset:    'solar-system',
};

// ── Preset loader ──────────────────────────────────────────────────────────
function loadPreset(id) {
  const preset = PRESETS[id];
  if (!preset) return;
  state.preset = id;

  sim.clear();
  bodies.clear();
  trails.clear();
  orbits.clear();

  const bodyList = preset.build();
  for (const b of bodyList) {
    sim.add(b);
    bodies.add(b);
    trails.add(b);
  }

  // Orbit guide rings — computed from each body's initial distance to the
  // centre of mass (or the most massive body when no explicit sun exists).
  const anchor = bodyList.reduce((a, b) => (b.mass > a.mass ? b : a), bodyList[0]);
  for (const b of bodyList) {
    if (b === anchor) continue;
    const r = b.position.distanceTo(anchor.position);
    if (r < 0.05) continue;
    // Outer rings are more faint — matches the Starfield aesthetic.
    const opacity = r < 3 ? 0.22 : r < 12 ? 0.16 : 0.10;
    orbits.addRing(r, opacity);
  }

  if (preset.cameraPosition) {
    controls.target.set(0, 0, 0);
    controls.object.position.copy(preset.cameraPosition);
    controls.update();
  }

  setBodyCount(sim.bodies.length);
}

// ── UI wiring ──────────────────────────────────────────────────────────────
initPanel({
  onPlayPause:    p  => { state.paused = p; },
  onReset:        () => loadPreset(state.preset),
  onTimeScale:    s  => { state.timeScale = s; },
  onFabricToggle: v  => { fabric.setEnabled(v); },
  onTrailsToggle: v  => { trails.setVisible(v); },
  onMergeToggle:  v  => { sim.mergeEnabled = v; },
  onPreset:       id => loadPreset(id),
});

initPicker({
  onAdd(catalogEntry) {
    // Place the body on a roughly circular orbit around the existing system's
    // centre of mass so it enters gracefully rather than stopping dead and
    // yanking everything toward it.
    const systemMass = sim.bodies.reduce((s, b) => s + b.mass, 0) || 1;
    const r     = 6 + Math.random() * 6;           // 6–12 AU from origin
    const angle = Math.random() * Math.PI * 2;
    const x     = r * Math.cos(angle);
    const z     = r * Math.sin(angle);
    const v     = Math.sqrt(systemMass / r);        // circular orbit speed
    const b = new Body({
      catalogEntry,
      position: new THREE.Vector3(x, 0, z),
      velocity: new THREE.Vector3(-v * Math.sin(angle), 0, v * Math.cos(angle)),
    });
    sim.add(b);
    bodies.add(b);
    trails.add(b);
    setBodyCount(sim.bodies.length);
  },
});

// ── Boot ───────────────────────────────────────────────────────────────────
loadPreset('solar-system');

// ── Render loop ────────────────────────────────────────────────────────────
let lastTime = performance.now();

function loop() {
  requestAnimationFrame(loop);

  const now = performance.now();
  const dt  = Math.min((now - lastTime) / 1000, 0.05); // cap at 50 ms
  lastTime  = now;

  if (!state.paused) {
    sim.integrate(dt, state.timeScale);
    bodies.update(sim.bodies);
    trails.update(sim.bodies);

    // Keep the sun light on the most emissive (stellar) body.
    const star = sim.bodies.reduce(
      (best, b) => (b.emissiveIntensity > (best?.emissiveIntensity ?? -1) ? b : best),
      null,
    );
    if (star) sunLight.position.copy(star.position);
  }

  // Fabric animates its toggle even while paused, so it runs unconditionally.
  fabric.update(sim.bodies, dt);

  controls.update();
  hudTick(dt);
  composer.render();
}

loop();
