// Lazily loads the Three.js scene from its CDN URL (site.json → scene.src, rendered as data-scene-src).
// Contract: the CDN file is a self-contained ES module exporting init(elementId).
export function loadScene(elementId) {
  const el = document.getElementById(elementId);
  const src = el?.dataset.sceneSrc;
  if (!src) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const load = () =>
    import(/* @vite-ignore */ src)
      .then((mod) => mod.init(elementId))
      .catch((err) => console.warn('[scene] failed to load', err));

  // Don't compete with first paint; the page is fully usable without the scene.
  if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 2000 });
  else setTimeout(load, 200);
}
