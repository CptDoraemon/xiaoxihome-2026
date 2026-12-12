// Connects the scene to the multiplayer relay (plans/multiplayer.md). The scene never imports the
// package or opens a connection: we lazy-load packages/multiplayer (its own chunk) once the scene
// is ready, and hand the scene a Lobby, or null, through handle.onMultiplayerReady.
//
// Skipped when site.json → multiplayer is null (no data-multiplayer-url) or the scene build has no
// onMultiplayerReady. In dev, `?multiplayer=local` uses the in-memory room with bots instead.

/**
 * @param {HTMLElement} el the scene container (carries data-multiplayer-url)
 * @param {{ onMultiplayerReady?: (lobby: object | null) => void }} handle the scene's handle
 * @returns {{ setPaused(paused: boolean): void }} call it whenever the page pauses or resumes the scene
 */
export function initMultiplayer(el, handle) {
  const url = el.dataset.multiplayerUrl;
  let connection = null;
  let paused = false;
  const api = {
    setPaused(value) {
      paused = value;
      connection?.setPaused(value);
    },
  };
  if (!url || typeof handle?.onMultiplayerReady !== 'function') return api;

  const onLobby = (lobby) => handle.onMultiplayerReady(lobby);
  const local = import.meta.env.DEV && new URLSearchParams(location.search).get('multiplayer') === 'local';

  // import.meta.env.DEV is false in production builds, so the bots never reach the published chunk.
  const start = local
    ? import('../../packages/multiplayer/src/local.js').then((m) => m.createLocalLobby({ bots: 3, onLobby, botEvents: ['wave'] }))
    : import('../../packages/multiplayer/src/connect.js').then((m) => m.connectMultiplayer({ url, onLobby }));
  start
    .then((c) => {
      connection = c;
      connection.setPaused(paused);
    })
    .catch((err) => console.warn('[multiplayer]', err));

  return api;
}
