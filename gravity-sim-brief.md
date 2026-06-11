# Project Brief: Cosmic Gravity Simulator ("Fabric")

## What we're building

A browser-based, real-time N-body gravity simulator at cosmic scales, rendered in WebGL with Three.js. The signature feature is a toggleable space-time fabric — a grid that visibly deforms under the gravitational wells of the bodies, computed on the GPU in real time. The quality bar is an Apple keynote demo: cinematic, smooth, restrained, and polished in every detail. Nothing should feel like a default.

## About me

I'm a Lead Product Designer with 12+ years of experience. I'm comfortable with Figma-level design thinking and am learning JavaScript/React. I have not written GLSL before. When we get to shaders, give me a brief plain-language explanation of what each one does, but don't slow down the build for tutorials — I'll ask when I want depth. I will be very opinionated about visual quality and interaction feel; expect iteration there.

## Tech stack

- **Vite** (vanilla JS template — no React; keep the UI in plain HTML/CSS/JS so nothing fights the render loop)
- **Three.js** (latest), with `OrbitControls`, `EffectComposer`, `RenderPass`, `UnrealBloomPass` from the examples/jsm modules
- **GLSL** shaders in separate files (use vite-plugin-glsl or `?raw` imports so shaders live in their own `.glsl` files, not template strings)
- No physics library — we write the N-body math ourselves
- ES modules, no TypeScript for now

## Project structure (target)

```
/src
  /physics      → nbody.js (simulation core), presets.js (initial conditions)
  /render       → scene.js, bodies.js, trails.js, starfield.js, fabric.js
  /shaders      → fabric.vert.glsl, fabric.frag.glsl, (others as needed)
  /ui           → panel.js, hud.js
  main.js       → bootstrap + render loop
/public         → static assets
index.html
vite.config.js  → must set `base` correctly for GitHub Pages
```

## Physics specification

- **N-body Newtonian gravity** with normalized units: G = 1, distance in AU, mass in solar masses, time in years. Never use real SI constants.
- **Velocity Verlet (leapfrog) integration.** Not Euler — orbits must be stable over thousands of steps.
- **Softening parameter** (ε ≈ 0.01–0.05) in the force denominator: F ∝ m₁m₂ / (r² + ε²), so close encounters don't explode numerically.
- Fixed physics timestep with an accumulator, decoupled from the render frame rate. Expose a **time-scale multiplier** (0.1x–1000x) to the UI.
- Naive O(n²) pairwise force calculation is fine — design for up to ~300 bodies. Structure the code so Barnes-Hut could be swapped in later, but do not build it now.
- Bodies have: mass, position (Vector3), velocity (Vector3), radius (derived from mass, cube-root scaling, with a visual floor so small bodies stay visible), and color.
- Support merging on collision (when two bodies overlap, combine mass and momentum) — but make this toggleable, default off.

## Rendering specification

This is where the Apple-grade feel lives. Non-negotiables:

- `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))` for Retina crispness
- **ACES filmic tone mapping**, appropriate exposure, sRGB output
- **UnrealBloomPass** tuned so massive/luminous bodies glow softly — bloom should feel like light, not a smear. Expose threshold/strength/radius during dev so we can tune together.
- Bodies: sphere geometry with emissive materials for stars; subtle shading for planets. Use **InstancedMesh** if body count exceeds ~50.
- **Orbital trails**: fading polylines per body (ring buffer of recent positions, alpha fading toward the tail). Toggleable.
- **Starfield**: a distant point-cloud sphere with size/brightness variation; very subtle, must never compete with the simulation.
- Background near-black (#030308 territory), never pure black.
- Target 60fps on an Apple Silicon MacBook at all times.

## The space-time fabric (signature feature)

- A large `PlaneGeometry` (high segment count, e.g. 256×256) lying below/through the orbital plane.
- **Vertex shader** receives body positions and masses as uniform arrays (cap at 16 bodies affecting the fabric; pick the most massive). Each vertex is displaced downward by the summed gravitational potential: Σ −mᵢ / (dᵢ + ε), scaled and clamped so deep wells look dramatic but never clip through the camera.
- **Fragment shader**: render as a fine grid (procedural grid lines in the shader, not a wireframe material), with (a) distance fade toward the plane edges so it dissolves into space, and (b) a subtle emissive gradient inside the wells — deeper = faintly brighter/warmer.
- The fabric deforms live every frame as bodies move.
- **Toggle behaviour**: animate a global displacement-amplitude uniform from 0→1 (and grid opacity) over ~600ms with an ease-out curve. Never pop it on/off.

## Camera & interaction

- `OrbitControls` with `enableDamping = true`, tuned damping factor — movement must feel inertial and weighty.
- Zoom limits: can't pass through the fabric floor or fly infinitely away.
- **Double-click a body** → smooth animated focus (camera target eases to the body and tracks it).
- Click-drag on empty space (in a dedicated "add body" mode): click sets position, drag direction/length sets initial velocity vector, with a ghost preview line while dragging.

## UI specification

Minimal, frosted-glass, San Francisco-adjacent system font stack. I will art-direct this heavily; build it cleanly so it's easy to restyle.

- A single floating control panel: play/pause, time-scale slider, fabric toggle, trails toggle, collision-merge toggle, preset selector, body count + FPS readout (small, unobtrusive).
- Presets: **Solar System** (Sun + 8 planets, stable orbits), **Binary Stars** (with a circumbinary planet), **Three-Body Chaos**, **Random Cluster** (~100 bodies).
- Keyboard: space = play/pause, F = fabric toggle, R = reset preset.
- No default browser UI elements visible; custom-styled controls only.

## Build order — work in these phases, commit at the end of each

1. **Scaffold**: Vite project, Three.js scene, tone mapping, bloom pipeline, starfield, OrbitControls with damping. One glowing star on screen. Deploy pipeline can wait, but `git init` + first commit happens here.
2. **Physics core**: nbody.js with Verlet integration, Solar System preset, planets orbiting stably. Verify energy doesn't drift over a long run.
3. **Fabric**: shader plane, live deformation, animated toggle. This is the milestone demo — pause here for visual review with me.
4. **Interaction**: double-click focus, add-body mode with velocity drag.
5. **UI & presets**: control panel, remaining presets, keyboard shortcuts.
6. **Trails + polish pass**: trails, collision merging, performance audit, mobile-safe fallbacks (it should at least render and orbit on a phone, even if degraded).
7. **Deploy**: GitHub Actions workflow building with Vite and publishing to GitHub Pages. Set `base` in vite.config.js to the repo name. Verify the live URL works, including correct asset paths.

## Git & GitHub

- Create the repo with `gh` CLI under my personal account (I'll authenticate when prompted). Public repo.
- Sensible `.gitignore` (node_modules, dist, .DS_Store).
- A real README: what it is, live demo link, a screenshot/GIF placeholder, how to run locally, brief notes on the physics and the fabric shader.
- Conventional, descriptive commit messages; one commit per phase minimum.

## Working agreements

- Run the dev server and keep it running; I'll review in the browser as we go.
- When something is a visual/feel judgment call (bloom strength, damping, fabric depth), surface the tunable values to me instead of deciding silently.
- Flag any place where you're making a tradeoff for performance.
- Don't add features beyond this brief without asking — restraint is part of the quality bar.
