// xh-multiplayer: the scene-facing interface. This file is the single source of truth: the handoff
// copies it as xh-multiplayer.d.ts and quotes it in HANDOFF.md, and the build fails if the package's
// exports don't match the functions and classes declared here.
//
// The scene never imports this package and never opens a connection. The page connects, then calls
// the scene's onMultiplayerReady(lobby | null). Everything the scene needs is below.

/** Added to the scene's handle (the object `xiaoxihomeToronto.init()` resolves to). */
export interface SceneHandle {
  /**
   * Called by the page when multiplayer becomes available (a Lobby) or unavailable (null: the
   * server is unreachable, or the room is full and you're not in it). May be called many times.
   * The scene starts single player and stays single player until the visitor accepts the prompt.
   * - lobby: show the join prompt (or a join button), using lobby.playersOnline and lobby.lastName.
   * - null: hide the prompt. If a session was open it has already closed ('offline').
   * - The same lobby again after a session closed with 'idle' or 'kicked': offer to rejoin.
   */
  onMultiplayerReady?(lobby: Lobby | null): void;
}

/** One connection to the room, before joining. */
export interface Lobby {
  /** Seats in the room. */
  readonly maxPlayers: 4;
  /** Players in the room right now (you included once joined). Updated at most once a second. */
  readonly playersOnline: number;
  /** The name this device used last time (localStorage), to pre-fill the name field; null if none. */
  readonly lastName: string | null;
  /** Called when playersOnline changes. Returns an unsubscribe function. */
  onChange(cb: (lobby: Lobby) => void): () => void;
  /**
   * Takes a seat. Call it only after the visitor accepts the prompt: nothing is sent before.
   * The name is cleaned (trimmed, invisible characters removed, spaces collapsed) and must then be
   * 1–20 characters. The server may change it: a name already in the room gets a number ("Sam 2").
   * The final name is session.self.name.
   * Rejects with a MultiplayerError whose code is 'full' | 'offline' | 'invalid-name'
   * ('invalid-name' also covers names on the server's blocklist).
   * Calling join() while already joined resolves to the current session.
   */
  join(profile: { name: string }): Promise<Session>;
}

/** Your seat in the room, from join() until 'close'. */
export interface Session {
  /** You. self.slot is your seat (0–3), for your own colour. */
  readonly self: Player;
  /**
   * Everyone else in the room, by id. Players already there when you joined are in it when join()
   * resolves ('join' fires only for later arrivals). Kept up to date before 'join'/'leave' fire.
   */
  readonly players: ReadonlyMap<string, Player>;
  /**
   * Your latest state: whatever the scene needs (position, heading, mode...). Opaque to the package.
   * Must be JSON, at most 512 bytes once serialised (bigger states are dropped with a warning).
   * Call it every frame if you like: the latest value wins, at most 15 are sent a second, an
   * unchanged state is not re-sent, and nothing is sent while you're alone in the room or the page
   * has paused the scene. Only a changed state counts as activity for the idle timer.
   */
  setState(state: unknown): void;
  /**
   * A one-off event (wave, honk, emote). Use a fixed list of types chosen by the scene, and ignore
   * types you don't know. type: 1–32 characters; data: JSON, at most 256 bytes. At most 5 a second
   * (extras are dropped). Counts as activity.
   */
  emit(type: string, data?: unknown): void;
  /** Another player entered the room. */
  on(event: 'join', cb: (player: Player) => void): () => void;
  /** Another player left the room (or was removed). Remove their avatar. */
  on(event: 'leave', cb: (player: Player) => void): () => void;
  /**
   * A new state from another player, with the server's clock time (ms) when it was sent out.
   * Buffer a few per player and render them about 100 ms behind serverNow(), interpolating.
   * A player who stopped moving sends nothing: keep their last state.
   */
  on(event: 'state', cb: (player: Player, state: unknown, serverTime: number) => void): () => void;
  /** Another player's emit(). data is null when none was given. */
  on(event: 'event', cb: (player: Player, type: string, data: unknown) => void): () => void;
  /**
   * You'll be removed for inactivity in `secondsLeft` seconds (30): show "Still there?". Any changed
   * state or event cancels it (hide the message once the visitor moves). Idle time only counts while
   * someone else is in the room.
   */
  on(event: 'idle-warning', cb: (secondsLeft: number) => void): () => void;
  /**
   * The session ended. Remove every remote avatar and go back to single player.
   * - 'left': you called leave(). The lobby is still valid: join() again to rejoin.
   * - 'idle': removed after 5 minutes of inactivity. The lobby is offered again.
   * - 'kicked': removed by the server. The lobby is offered again.
   * - 'offline': the connection dropped. onMultiplayerReady(null) follows; a new lobby comes when it's back.
   */
  on(event: 'close', cb: (reason: 'left' | 'offline' | 'idle' | 'kicked') => void): () => void;
  /** The server's clock now (ms), for interpolation and for anything that should look the same for everyone. */
  serverNow(): number;
  /** Gives up your seat. 'close' fires with 'left'. */
  leave(): void;
}

export interface Player {
  /** Random per session, never tied to an identity. */
  readonly id: string;
  /** Stable seat for as long as the player stays: map it to a colour. */
  readonly slot: 0 | 1 | 2 | 3;
  /** Shown above the avatar. Plain text from another visitor: render it as text, never as HTML. */
  readonly name: string;
}

/** What join() rejects with. */
export declare class MultiplayerError extends Error {
  readonly name: 'MultiplayerError';
  readonly code: 'full' | 'offline' | 'invalid-name';
}

// ---------------------------------------------------------------------------------------------
// Development: an in-memory room with bots. In the handoff it is the classic script
// xh-multiplayer-local.js, which defines the global `xhMultiplayerLocal`.

export interface BotPose {
  x: number;
  z: number;
  /** Radians; 0 faces +z, increasing towards +x. */
  heading: number;
  /** Units per second. */
  speed: number;
  /** Seconds since the bot joined. */
  t: number;
  /** The bot's number (0, 1, 2...). */
  index: number;
}

export interface LocalLobbyOptions {
  /** How many bots to start with. They join while there's a seat. Default 3 (with you: a full room). */
  bots?: number;
  /** Called exactly like the page calls onMultiplayerReady. Required. */
  onLobby: (lobby: Lobby | null) => void;
  /** Idle timeout in seconds; shorten it to test the warning and kick. Default 300. */
  idleSeconds?: number;
  /** Simulated one-way latency in ms. Default 40. */
  latency?: number;
  /** Where the bots wander. Default { x: 0, z: 0, radius: 40 }. */
  area?: { x: number; z: number; radius: number };
  /** Turns a bot's pose into your scene's state. Default ({ x, z, heading }) => ({ x, y: 0, z, heading }). */
  botState?: (pose: BotPose) => unknown;
  /** Event types the bots emit now and then (every 10–30 s). Default none. */
  botEvents?: string[];
  /** Bots leave, come back and sometimes go idle every minute or two. Default true. */
  lifecycle?: boolean;
}

export interface LocalLobby {
  /** Adds a bot; it joins when there's a seat. Returns its name. */
  addBot(): string;
  /** Removes the newest bot. Returns its name, or null if there are none. */
  removeBot(): string | null;
  /** Adds bots until every seat is taken: your lobby becomes null unless you're in. */
  fill(): void;
  /** Simulates the server going away (true) or coming back (false, then reconnects in 2–4 s). */
  setOffline(offline: boolean): void;
  /** You get the idle warning on the next tick and are removed 30 s later unless active. Needs another player in the room. */
  idleWarning(): void;
  /** What the page does while it pauses the scene: stop sending. */
  setPaused(paused: boolean): void;
  readonly bots: ReadonlyArray<{ name: string; joined: boolean }>;
  readonly online: number;
  dispose(): void;
}

export declare function createLocalLobby(options: LocalLobbyOptions): LocalLobby;

// ---------------------------------------------------------------------------------------------
// Page only (the scene doesn't need this).

export interface MultiplayerConnection {
  /** Stop or resume sending (the page calls it when it pauses or resumes the scene). */
  setPaused(paused: boolean): void;
  /** Disconnects for good; onLobby(null) is called if a lobby was offered. */
  close(): void;
}

/** Opens the WebSocket, reconnecting with backoff, and reports availability through onLobby. */
export declare function connectMultiplayer(options: {
  url: string;
  onLobby: (lobby: Lobby | null) => void;
}): MultiplayerConnection;

declare global {
  /** Defined by the handoff's xh-multiplayer-local.js. */
  const xhMultiplayerLocal: {
    createLocalLobby: typeof createLocalLobby;
    MultiplayerError: typeof MultiplayerError;
  };
}
