// panel.js — Control panel wiring: playback, toggles, presets, panel collapse.
// Emits events via a simple callback map so main.js stays in charge of state.

export function initPanel({
  onPlayPause,
  onReset,
  onTimeScale,
  onFabricToggle,
  onTrailsToggle,
  onMergeToggle,
  onPreset,
} = {}) {

  // ── Play / Pause ──────────────────────────────────────────────────────────
  const playPauseBtn = document.getElementById('play-pause');
  let paused = false;

  function setPaused(val) {
    paused = val;
    playPauseBtn.textContent = paused ? 'Play' : 'Pause';
  }

  playPauseBtn.addEventListener('click', () => {
    setPaused(!paused);
    onPlayPause?.(paused);
  });

  // ── Reset ────────────────────────────────────────────────────────────────
  document.getElementById('reset-btn').addEventListener('click', () => onReset?.());

  // ── Time scale (log slider: -1 → 3 maps to 0.1× → 1000×) ─────────────────
  const timeSlider = document.getElementById('time-scale');
  const timeValEl  = document.getElementById('time-scale-val');

  function sliderToScale(v) { return Math.pow(10, parseFloat(v)); }

  timeSlider.addEventListener('input', () => {
    const scale = sliderToScale(timeSlider.value);
    timeValEl.textContent = scale < 10
      ? `${scale.toFixed(1)}×`
      : `${Math.round(scale)}×`;
    onTimeScale?.(scale);
  });
  // Init display
  timeValEl.textContent = '1×';

  // ── Toggles ───────────────────────────────────────────────────────────────
  function wireToggle(id, callback) {
    const btn = document.getElementById(id);
    btn.addEventListener('click', () => {
      const next = btn.dataset.active !== 'true';
      btn.dataset.active = String(next);
      callback?.(next);
    });
    return btn;
  }

  wireToggle('fabric-toggle', onFabricToggle);
  wireToggle('trails-toggle', onTrailsToggle);
  wireToggle('merge-toggle',  onMergeToggle);

  // ── Presets ───────────────────────────────────────────────────────────────
  const presetBtns = document.querySelectorAll('.preset-btn');
  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      presetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      onPreset?.(btn.dataset.preset);
    });
  });

  // ── Panel collapse / expand ───────────────────────────────────────────────
  const panel     = document.getElementById('panel');
  const collapseBtn = document.getElementById('panel-collapse');
  let panelOpen = true;

  collapseBtn.addEventListener('click', () => {
    panelOpen = !panelOpen;
    panel.classList.toggle('collapsed', !panelOpen);
    collapseBtn.textContent = panelOpen ? '‹' : '›';
  });

  // ── Keyboard shortcuts ────────────────────────────────────────────────────
  window.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    if (e.code === 'Space') {
      e.preventDefault();
      setPaused(!paused);
      onPlayPause?.(paused);
    }
    if (e.key === 'f' || e.key === 'F') {
      const btn = document.getElementById('fabric-toggle');
      btn.click();
    }
    if (e.key === 'r' || e.key === 'R') {
      onReset?.();
    }
  });

  return { setPaused };
}
