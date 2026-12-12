// connectMultiplayer: the real client over a WebSocket. Its own module so the page's chunk doesn't
// carry the local lobby and bots.
import { createConnector } from './client.js';

/**
 * @param {{ url: string, onLobby: (lobby: import('../types').Lobby | null) => void }} options
 * @returns {import('../types').MultiplayerConnection}
 */
export function connectMultiplayer({ url, onLobby }) {
  if (typeof url !== 'string' || !/^wss?:\/\//.test(url)) throw new TypeError('connectMultiplayer: url must be a ws:// or wss:// URL');
  if (typeof onLobby !== 'function') throw new TypeError('connectMultiplayer: onLobby(lobby | null) is required');
  return createConnector({ connect: () => new WebSocket(url), onLobby });
}
