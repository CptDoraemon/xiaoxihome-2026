// Lazily loads the Three.js scene from its CDN URL (site.json → scene.src, rendered as data-scene-src)
// and wires the hero's pause and fullscreen buttons.
//
// Contract: the CDN file is a self-contained ES module exporting init(elementId). init may return
// (or resolve to) an object with optional pause() and resume() methods for the pause button.
export function initScene(elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;

  const pauseBtn = document.querySelector('[data-scene-pause]');
  const fullscreenBtn = document.querySelector('[data-scene-fullscreen]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let controller = null;

  const setPaused = (paused) => {
    pauseBtn?.setAttribute('aria-pressed', String(paused));
    pauseBtn?.querySelector('.visually-hidden')?.replaceChildren(paused ? 'Play animation' : 'Pause animation');
    paused ? controller?.pause?.() : controller?.resume?.();
  };
  pauseBtn?.addEventListener('click', () => setPaused(pauseBtn.getAttribute('aria-pressed') !== 'true'));

  if (fullscreenBtn) {
    if (!el.requestFullscreen) fullscreenBtn.hidden = true;
    fullscreenBtn.addEventListener('click', () => {
      document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.().catch(() => {});
    });
  }

  const src = el.dataset.sceneSrc;
  if (!src) return;

  const load = () =>
    import(/* @vite-ignore */ src)
      .then((mod) => mod.init(elementId))
      .then((ctrl) => {
        controller = ctrl ?? null;
        // Start paused for visitors who prefer reduced motion; they can press play.
        if (reducedMotion) setPaused(true);
      })
      .catch((err) => console.warn('[scene] failed to load', err));

  // Don't compete with first paint; the page is fully usable without the scene.
  if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 2000 });
  else setTimeout(load, 200);
}
