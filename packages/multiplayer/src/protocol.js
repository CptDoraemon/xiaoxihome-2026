// Limits and timings shared by the real client, the local relay and the bots. The server
// (XiaoxiHome.Api → Realtime/RealtimeOptions.cs) uses the same numbers.
export const MAX_PLAYERS = 4;
export const NAME_MAX = 20;
export const STATE_MAX_BYTES = 512;
export const EVENT_MAX_BYTES = 256;
export const EVENT_TYPE_MAX = 32;
export const STATE_HZ = 15;
export const EVENTS_PER_SECOND = 5;
export const PING_MS = 15_000;
export const IDLE_MS = 5 * 60_000;
export const IDLE_WARNING_S = 30;
export const JOIN_TIMEOUT_MS = 10_000;
export const RECONNECT_MIN_MS = 2_000;
export const RECONNECT_JITTER_MS = 2_000;
export const RECONNECT_MAX_MS = 60_000;
export const NAME_STORAGE_KEY = 'xh-multiplayer:name';

export const byteLength = (s) => new TextEncoder().encode(s).length;
