// hud.js — Top-right FPS + body count readout.

const fpsEl   = document.getElementById('fps');
const countEl = document.getElementById('body-count');

const FPS_SAMPLES = 60;
const deltas = new Float32Array(FPS_SAMPLES);
let head = 0, filled = 0;

export function hudTick(dt) {
  deltas[head] = dt;
  head = (head + 1) % FPS_SAMPLES;
  if (filled < FPS_SAMPLES) filled++;

  const avg = deltas.slice(0, filled).reduce((a, b) => a + b, 0) / filled;
  const fps = avg > 0 ? Math.round(1 / avg) : 0;
  fpsEl.textContent = `${fps} fps`;
}

export function setBodyCount(n) {
  countEl.textContent = `${n} bod${n === 1 ? 'y' : 'ies'}`;
}
