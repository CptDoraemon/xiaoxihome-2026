// xh-multiplayer. The page calls connectMultiplayer() and hands the scene a Lobby (or null) through
// onMultiplayerReady; the scene never imports this package. The interface is in ../types.d.ts.
export { connectMultiplayer } from './connect.js';
export { createLocalLobby } from './local.js';
export { MultiplayerError } from './client.js';
