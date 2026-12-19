// Lazily loads the Three.js scene (site.json → scene.src, rendered as data-scene-src), wires the
// hero's pause button, and pauses the scene while it is off screen or the tab is hidden.
// Fullscreen is the scene's own control. The interface and pending requests are tracked in
// plans/3d-scene-interface.md.
//
// Contract: the file is a classic script that defines a global `xiaoxihomeToronto` with
// init(elementId, options) resolving to { pause(), resume(), paused, dispose() }. We call
// xiaoxihomeToronto.init('3d-scene-container', options). If the handle has pause() and resume(), the
// pause button appears and auto-pausing kicks in; older builds without them skip both.
import { initMultiplayer } from './multiplayer-loader.js';

const SCENE_GLOBAL = 'xiaoxihomeToronto';

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`failed to load ${src}`));
    document.head.append(script);
  });
}

export function initScene(elementId) {
  const el = document.getElementById(elementId);
  if (!el?.dataset.sceneSrc) return;

  const src = el.dataset.sceneSrc;
  const url = new URL(location.href);
  const wuhan = url.searchParams.get('region') === 'wuhan';
  const preview = wuhan || url.searchParams.get('scene') === 'preview';
  const explore = el.closest('.hero')?.querySelector('[data-explore-city]');
  const status = explore?.querySelector('.hero__city-status');
  const pauseBtn = document.querySelector('[data-scene-pause]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Two independent reasons to be paused: the visitor asked (pause button), or the page did
  // (scene off screen / tab hidden). The scene runs only when neither applies.
  let controller = null;
  let multiplayer = null; // stops sending while the scene is paused
  let userPaused = false;
  let offscreen = false;
  let running = true;

  const apply = () => {
    if (!controller) return;
    const shouldRun = !userPaused && !offscreen && !document.hidden;
    if (shouldRun === running) return;
    running = shouldRun;
    shouldRun ? controller.resume() : controller.pause();
    multiplayer?.setPaused(!shouldRun);
  };

  const setUserPaused = (paused) => {
    userPaused = paused;
    pauseBtn?.setAttribute('aria-pressed', String(paused));
    pauseBtn?.querySelector('.visually-hidden')?.replaceChildren(paused ? 'Play animation' : 'Pause animation');
    apply();
  };
  pauseBtn?.addEventListener('click', () => setUserPaused(!userPaused));

  new IntersectionObserver(([entry]) => {
    offscreen = !entry.isIntersecting;
    apply();
  }).observe(el);
  document.addEventListener('visibilitychange', apply);

  const load = () =>
    loadScript(src)
      .then(() => {
        const scene = window[SCENE_GLOBAL];
        if (typeof scene?.init !== 'function') throw new Error(`window.${SCENE_GLOBAL}.init is not a function`);
        // site.json → scene.options (JSON), plus the page's own fullscreen hook: where the browser has no
        // element fullscreen (iPhone Safari) the scene fills the window instead, and the page stops scrolling.
        const options = {
          ...(el.dataset.sceneOptions ? JSON.parse(el.dataset.sceneOptions) : {}),
          onFullscreenChange: (fullscreen) => document.documentElement.classList.toggle('scene-fullscreen', fullscreen),
        };
        options.onTogglePreview = () => {
          const next = new URL(location.href);
          if (preview) {
            next.searchParams.delete('scene');
            if (wuhan) next.searchParams.delete('region');
          } else next.searchParams.set('scene', 'preview');
          next.hash = 'explore';
          location.assign(next.href);
        };
        if (preview) {
          if (wuhan) options.initialRegion = 'wuhan';
          options.loadFlight = () => import('../../packages/scene/src/wuhan/flight.js');
          options.loadWuhan = () => import('../../packages/scene/src/wuhan/index.js');
          options.wuhanArt = (portrait) => portrait
            ? new URL('../../art_concept/wuhan/wuhan-loader-mobile-4.webp', import.meta.url).href
            : new URL('../../art_concept/wuhan/wuhan-loader-desktop-4.webp', import.meta.url).href;
        }
        return scene.init(elementId, options);
      })
      .then((ctrl) => {
        // Safari can offer Save Image for a poster even behind the canvas.
        el.querySelector('.hero__loading')?.remove();
        if (explore) {
          status?.remove();
          explore.disabled = false;
          explore.removeAttribute('aria-busy');
          const openExplore = location.hash === '#explore';
          if (openExplore) {
            history.replaceState(history.state, '', location.pathname + location.search);
          }
          if (wuhan || openExplore) explore.click();
        }
        // Multiplayer only if the scene build supports it (handle.onMultiplayerReady); see plans/multiplayer.md.
        multiplayer = initMultiplayer(el, ctrl);
        if (typeof ctrl?.pause !== 'function' || typeof ctrl?.resume !== 'function') return;
        controller = ctrl;
        if (pauseBtn) pauseBtn.hidden = false;
        // Start paused for visitors who prefer reduced motion; they can press play.
        if (reducedMotion) setUserPaused(true);
        else apply(); // in case the visitor scrolled away while it was loading
      })
      .catch((err) => {
        if (status) status.textContent = 'City unavailable';
        explore?.removeAttribute('aria-busy');
        // Keep the static loading picture if the script or WebGL fails.
        if (!el.querySelector('.scene-error')) {
          const notice = document.createElement('p');
          notice.className = 'scene-error';
          notice.setAttribute('role', 'alert');
          notice.textContent = 'The 3D scene could not load here. Try reloading the page.';
          el.append(notice);
        }
        console.warn('[scene]', err);
      });

  // Don't compete with first paint; the page is fully usable without the scene.
  if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 2000 });
  else setTimeout(load, 200);
}
