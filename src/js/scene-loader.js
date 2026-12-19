// Load exactly one scene engine after first paint. Only the preview module owns
// destination routing and the on-demand scene assets. See plans/3d-scene-interface.md.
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

// Keep the released V2 engine byte-for-byte intact. These two site controls
// were introduced after V2 and can be applied to its existing toolbar and panel.
async function startStandard(el, options) {
  await loadScript(el.dataset.sceneSrc);
  const scene = window[SCENE_GLOBAL];
  if (typeof scene?.init !== 'function') throw new Error(`window.${SCENE_GLOBAL}.init is not a function`);
  const controller = await scene.init(el.id, options);
  const settings = el.querySelector('.isles .corner .settings');
  const lab = el.querySelector('template[data-preview-button]')?.content.firstElementChild?.cloneNode(true);
  if (settings && lab) {
    lab.addEventListener('click', () => options.onTogglePreview());
    settings.before(lab);
  }
  const credit = el.querySelector('.isles .panel a + button');
  if (credit && options.credit) credit.textContent = options.credit;
  return controller;
}

export function initScene(elementId) {
  const el = document.getElementById(elementId);
  if (!el?.dataset.sceneSrc) return;

  const preview = new URLSearchParams(location.search).get('scene') === 'preview';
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

  const start = async () => {
    const options = {
      ...(el.dataset.sceneOptions ? JSON.parse(el.dataset.sceneOptions) : {}),
      onFullscreenChange: (fullscreen) => document.documentElement.classList.toggle('scene-fullscreen', fullscreen),
      onTogglePreview(next = new URL(location.href)) {
        if (preview) next.searchParams.delete('scene');
        else next.searchParams.set('scene', 'preview');
        next.hash = 'explore';
        location.assign(next.href);
      },
    };
    if (!preview) return startStandard(el, options);
    const scene = await import('../../packages/scene/src/preview.js');
    return scene.init(elementId, options);
  };

  const load = () =>
    start()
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
          if (ctrl?.startExploring || openExplore) explore.click();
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
