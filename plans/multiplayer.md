# Multiplayer package: plan (settled; milestones 1–2 implemented, 3 wired)

**Status (2026-12-12):**
- Milestone 1 done: `packages/multiplayer/` (xh-multiplayer 1.0.0), `createLocalLobby` with bots, the
  handoff build, request 10 in `plans/3d-scene-interface.md`.
- Milestone 2 written in blog-2025 (`Controllers/RealtimeController.cs`, `Realtime/`, `nginx*.conf`,
  `tests/XiaoxiHome.Api.Tests`), not deployed.
- Milestone 3: the page side is wired (`src/js/multiplayer-loader.js`, `site.json` → `multiplayer`). It does
  nothing until the scene build has `onMultiplayerReady`. In dev, `?multiplayer=local` uses the bots.

**Changes from the plan while implementing:**
- `Session.serverNow()` added: the scene needs the server's clock to render others 100 ms behind it.
- Idle time counts only while someone else is in the room (a player alone isn't sending states, so
  the server can't see their activity; an idle player alone blocks no one).
- The page API is `connectMultiplayer({ url, onLobby })` → `{ setPaused, close }`, and the local one is
  `createLocalLobby({ bots, onLobby, ... })` with simulation controls, so both report availability the same way.
- The handoff README shows the release date from `CHANGELOG.md` instead of the build date, so a
  rebuild with no changes leaves `handoff/` unchanged.
- In development the relay also allows `http://localhost:5173`, connections with no Origin, and 16
  connections per IP.

Goal: let up to 4 visitors share the 3D scene, without the scene knowing how networking works.
The scene always starts single player. When multiplayer becomes available, the page hands the
scene a small "lobby" object; the scene shows its own "Join multiplayer" prompt and uses the
lobby's interface from then on.

## Decisions (2026-12-12)

- **"Host is ready"** means the API is reachable and the room has a free seat.
- **Idle kick:** a player who is inactive for 5 minutes is removed from the room.
- **One public room:** up to 4 players, joined by anyone who accepts the prompt. No invite links.
- **Names:** players join with a name, which shows above their avatar.
- **Endpoint:** on the blog server at `blog.xiaoxihome.com`.
- **Server:** runs inside the existing Api (same container) as a separate controller, isolated
  from the blog APIs.

## Parts and owners

| Part | Where | Owner |
|------|-------|-------|
| Client package `xh-multiplayer` | `packages/multiplayer/` in this repo | this project |
| Wiring (connect the package to the scene) | `src/js/multiplayer-loader.js` in this repo | this project |
| Relay | `RealtimeController` and `Realtime/` services in `/c/dev/blog-2025` → `XiaoxiHome.Api` | this project (deployed with the blog) |
| Join prompt, name input, avatars and name tags | `public/scene/toronto-*.js` | scene maintainer (via `plans/3d-scene-interface.md`) |

The scene never imports the package and never opens a connection. It only receives objects that
match the interface below, so the transport can change later without touching the scene.

## Flow

1. The page loads and starts the scene in single player, as today.
2. After the scene is ready, the page (our code in this repo, `src/js/multiplayer-loader.js`, not
   the scene script) lazy-loads the package and opens a WebSocket to the relay.
3. When the relay says hello and the room has a free seat, the page calls the scene's callback:
   `handle.onMultiplayerReady(lobby)`.
4. The scene shows its prompt ("2 explorers online. Join?") with a name field, pre-filled with the
   last name used on this device (`lobby.lastName`). Nothing is sent until the visitor accepts.
5. On accept, the scene calls `lobby.join({ name })`, gets a `session`, sends its own state about
   15 times a second, and draws the other players, each with their name above them.
6. If the relay goes away or the room fills up, the page calls `handle.onMultiplayerReady(null)`:
   the scene hides the prompt and stays fully playable in single player. A seat freeing up later
   calls it again with a lobby.

## Scene-facing interface

```ts
// Added to the scene's handle (request for the scene maintainer).
interface SceneHandle {
  // Called by the page when multiplayer becomes available (lobby) or unavailable (null).
  // May be called more than once. The scene stays single player until the visitor joins.
  onMultiplayerReady?(lobby: Lobby | null): void;
}

// Provided by the package.
interface Lobby {
  readonly maxPlayers: 4;
  readonly playersOnline: number;
  readonly lastName: string | null;   // name used last time on this device (localStorage), for pre-filling
  onChange(cb: (lobby: Lobby) => void): () => void;   // playersOnline changed; returns unsubscribe
  // Name: 1–20 characters after trimming. The server may adjust it (see Names) and the
  // final name is in session.self.name. Rejects with 'full' | 'offline' | 'invalid-name'.
  join(profile: { name: string }): Promise<Session>;
}

interface Session {
  readonly self: Player;
  readonly players: ReadonlyMap<string, Player>;      // everyone else currently in the room
  // Opaque to the package: whatever the scene needs (position, heading, mode...). JSON, max 512 bytes.
  // Latest-wins; the package sends at most 15 per second and skips unchanged states.
  setState(state: unknown): void;
  // One-off events (wave, honk, emote): a fixed list chosen by the scene. Max 256 bytes, 5 per second.
  emit(type: string, data?: unknown): void;
  on(event: 'join' | 'leave', cb: (p: Player) => void): () => void;
  on(event: 'state', cb: (p: Player, state: unknown, serverTime: number) => void): () => void;
  on(event: 'event', cb: (p: Player, type: string, data: unknown) => void): () => void;
  // 30 s before an idle kick, so the scene can show "Still there?". Any activity cancels it.
  on(event: 'idle-warning', cb: (secondsLeft: number) => void): () => void;
  on(event: 'close', cb: (reason: 'left' | 'offline' | 'idle' | 'kicked') => void): () => void;
  leave(): void;
}

interface Player {
  readonly id: string;           // random per session, never tied to an identity
  readonly slot: 0 | 1 | 2 | 3;  // stable seat: the scene can map it to a colour
  readonly name: string;         // shown above the avatar; plain text, render it as text, never as HTML
}
```

Notes:
- **Interpolation stays in the scene:** the package delivers each state with the server's
  timestamp, and the scene renders remote players about 100 ms behind and interpolates. The
  package doesn't know what the state means, so it can't do this for the scene.
- **Activity:** a player counts as active when their state changes or they send an event.
  Re-sending an identical state doesn't count, so a player parked in a hidden tab gets the warning
  at 4:30 and is removed at 5:00. After an idle kick the page offers the lobby again, so the
  visitor can rejoin.
- **Paused scene:** while the page pauses the scene (off screen, tab hidden), the package stops
  sending. The idle timer handles the rest; there's no separate rule.
- **Bots for development:** the package also exports `createLocalLobby({ bots: 3 })`, an in-memory
  fake with named, wandering bots, so the scene can be built and tested with no server.

## Names

- **Cleaned by the server:** trimmed, Unicode-normalised (NFC), with control and invisible
  characters removed and inner whitespace collapsed. Then 1–20 characters, or `invalid-name`.
- **Unique in the room:** a name already taken gets a number added ("Sam 2").
- **Blocked words:** a small blocklist on the server (`invalid-name` on a match). It's basic and
  won't catch everything, which is acceptable for 4 people at a time.
- **No chat.** Names are the only free text.
- **Display:** the scene draws names as text (canvas or `textContent`), never as HTML.
- **Storage:** the client remembers the last name in `localStorage` for pre-filling. Nothing is
  stored on the server.

## Sync model

- **Each player owns their own avatar (client-authoritative):** a client sends snapshots of its
  own state (position, heading, mode), not inputs. The server relays them and runs no simulation.
  Nothing else in the world is shared: traffic, the tram, day and night run locally on each
  client as today. If something ever needs to look the same for everyone, it can be driven from
  the shared server clock (`serverTime`) rather than synced.
- **Remote players are interpolated:** each client keeps a short buffer per remote player and
  renders them about 100 ms in the past, between the two snapshots around that time. If a
  snapshot is late, it holds the last pose for up to 250 ms, then extrapolates no further. When
  a player stops, their last state stays until it changes.
- **Rates:**
  - Client → server: at most 15 states a second, only when the state changed, and only while
    someone else is in the room (alone, it sends nothing).
  - Server → client: one batched frame per tick at 15 Hz, carrying the latest state of each other
    player who changed since the last tick.
  - Lobby watchers (not joined): only the player count, at most once a second, never states.
  - Events (wave, honk): forwarded immediately, at most 5 a second per player.
  - Ping: every 15 s.

### Avoiding a broadcast storm

The room is small (4 players), so the work is bounded by design:

1. **Server-side coalescing:** the server doesn't forward each state as it arrives. It keeps only
   the latest state per player and flushes once per tick as one frame per recipient. A client
   that sends too fast only overwrites its own slot, so it can't increase anyone's traffic.
2. **Fixed worst case per room:** 4 senders × 15 states a second in; 4 recipients × 15 frames a
   second out (each frame holds up to 3 states). At about 150 bytes per state that's about
   7 KB/s down per player and about 27 KB/s out for the whole server.
3. **Nothing sent when nothing changed:** unchanged states are skipped on the client, and players
   with no change are left out of the batch. Idle or alone players cost nothing.
4. **Lobby fan-out is separate and slow:** up to 50 watchers only get the player count, debounced
   to once a second, and only when it changes.
5. **Hard caps:** frames over 1 KB close the connection; more than 20 states a second (well above
   15) are dropped; events over 5 a second are dropped; each connection's send queue holds 1 state
   batch (newest wins) plus up to 16 events, so a slow client loses old states instead of
   building a backlog.
6. **No reconnect stampede:** after a deploy, every client reconnects with backoff plus random
   jitter (2–4 s, then doubling to 60 s), so they don't all hit the server at the same moment.

## Wire protocol (client ↔ relay)

JSON text frames over one WebSocket, `wss://blog.xiaoxihome.com/api/realtime/ws`.

| Direction | Message | Meaning |
|-----------|---------|---------|
| server → | `{ t: 'hello', online, max: 4, time }` | Relay reachable (not joined yet) |
| server → | `{ t: 'lobby', online }` | Seat count changed |
| → server | `{ t: 'join', name }` | Take a seat |
| server → | `{ t: 'joined', self, players: [...] }` / `{ t: 'error', code: 'full' \| 'invalid-name' }` | |
| → server | `{ t: 's', d }` | My state (latest wins; not forwarded on arrival) |
| server → | `{ t: 'S', time, p: { [id]: d } }` | Tick batch at 15 Hz: latest state of each other player who changed |
| server → | `{ t: 'alone', value }` | Whether this player is the only one in the room (the client stops sending while alone) |
| → server | `{ t: 'e', type, d }` | Event (relayed as `{ t: 'e', id, type, d }`) |
| server → | `{ t: 'join' \| 'leave', player }` | Someone joined or left |
| server → | `{ t: 'idle', in: 30 }` then `{ t: 'kick', reason: 'idle' }` | Idle warning, then removal |
| both | `{ t: 'ping' }` / `{ t: 'pong', time }` | Every 15 s; also syncs clocks (doesn't count as activity) |
| → server | `{ t: 'leave' }` | Give up the seat |

## Relay (inside XiaoxiHome.Api, blog-2025)

- **Code:**
  - `Controllers/RealtimeController.cs`: `[AllowAnonymous]` `GET /api/realtime/ws` accepts the
    WebSocket. `GET /api/realtime/health` returns the room and connection counts.
  - `Realtime/` folder: `RoomService` (singleton, in memory), `RealtimeConnection`, `NameRules`.
  - Registration: one `AddRealtime()` call, plus `app.UseWebSockets()` in `Program.cs`.
  - Uses only ASP.NET Core's built-in WebSocket support: no new NuGet packages, no MongoDB, nothing stored.
- **Isolation from the blog APIs:**
  - All realtime code lives in its own controller and folder, and the existing controllers and
    services are untouched.
  - Hard caps keep it small: 1 room, 4 seats, and at most 50 connections waiting in the lobby
    (pre-join), 3 per IP address. Extra connections are refused.
  - Each connection has a small bounded send queue; a slow client drops old state updates instead
    of growing memory.
  - Origin check: WebSockets aren't covered by CORS, so the controller only accepts the origins
    `https://xiaoxihome.com` and `https://www.xiaoxihome.com` (plus `http://127.0.0.1:5173` in development).
  - Frames over 1 KB close the connection. Beyond the message rates, extra messages are dropped.
  - Errors in the realtime code are caught and logged per connection, and never reach the blog's
    request pipeline.
- **nginx (`nginx.prod.conf`):** add `location /api/realtime/` before `/api`, proxying to the Api
  with the `Upgrade`/`Connection` headers and `proxy_read_timeout 120s`. The existing `/api`
  location doesn't forward WebSocket upgrades.
- **Trade-off accepted:** a blog deploy restarts the Api and drops current players. The client
  reconnects and the scene shows the prompt again.

## Page side (this repo)

- Keeps the no-dependency rule: native `WebSocket` and plain JS. Vite bundles the package into its
  own chunk, loaded with `import()` only after the scene is ready, so first paint and SEO are unaffected.
- `site.json` → `multiplayer: { "url": "wss://blog.xiaoxihome.com/api/realtime/ws" }`; `null` turns it off.
- Skipped when the scene failed to load or the scene's handle has no `onMultiplayerReady` (older scene builds).
- Reconnects with backoff plus random jitter (2–4 s, then doubling up to 60 s) while the page is open. It calls
  `onMultiplayerReady(null)` while offline and the new lobby once it's back.

## Privacy

- No accounts, cookies or server-side storage. Player ids are random per session.
- Names are visible to the other players in the room, and only while you're in it.
- The scene's join prompt says so ("Other visitors will see your name and where you are").

## Handoff folder for the scene developer

`packages/multiplayer/handoff/` is a standalone folder you can zip and send as is. It has no
links or imports outside itself. **It is regenerated on every build**, so it always matches the
latest package code. No new dependencies: a Node script plus Vite, which the project already has.

**When it updates:**
- `npm run build` (the site build) builds the multiplayer package first, which regenerates
  `handoff/`, then builds the site. A published site and its handoff can't drift apart.
- `npm run build:multiplayer` does only the package build and the handoff, without the site.
- `npm run dev` watches `packages/multiplayer/` and regenerates `handoff/` on save, so the
  folder is current while you work too.
- The folder is committed, so `git diff packages/multiplayer/handoff` shows exactly what changed
  since the last handoff you sent.

**Contents** (all generated; never edit by hand):

| File | What it is for |
|------|----------------|
| `README.md` | Start here: what the folder is, version and build date, how to try the bots in 1 minute |
| `HANDOFF.md` | The full API document: flow, rules, the interface with every member's docs (from `types.d.ts`), a complete example, changelog |
| `xh-multiplayer.d.ts` | The types, for editor autocomplete in plain JS (`/** @type {import('./xh-multiplayer').Lobby} */`) |
| `xh-multiplayer-local.js` | A classic script defining the global `xhMultiplayerLocal.createLocalLobby({ bots: 3 })`: named bots wandering, joining, leaving and going idle. Built from the same package code as the real client, so the bots follow the same rules (rates, name cleanup, idle warning) |
| `test-page.html` | Opens next to the developer's scene file: loads it and the bots, calls `onMultiplayerReady`, and has buttons to simulate "server offline", "room full" and "idle warning" |
| `example-scene-usage.js` | A short, complete example: prompt → join → send state → draw others with name tags → idle → leave |
| `VERSION` | The package version, e.g. `1.0.0` |

**Sources** (in `packages/multiplayer/`, the only files you edit):
- `src/`: the package code (real client and local lobby share it).
- `types.d.ts`: the scene-facing interface with a doc comment on every member; the single source of truth.
- `docs/guide.md`: hand-written rules (render names as text, interpolate about 100 ms behind, 512-byte state, idle warning) and a checklist for the join prompt.
- `examples/scene-usage.js`, `package.json` → `version`, `CHANGELOG.md`.

**The build fails instead of writing a stale folder if:**
- the package's exports and `types.d.ts` don't match,
- the example doesn't run against the local lobby for a few seconds without errors,
- the version in `package.json` has no `CHANGELOG.md` entry.

**Releases:** any change to the interface bumps the version (a breaking change bumps the major
number), adds a changelog entry, and gets a line in `plans/3d-scene-interface.md`. Build, then
send the folder.

## Milestones

1. Package with `createLocalLobby` (bots), `types.d.ts` and the build that regenerates `handoff/`, plus the
   `onMultiplayerReady` request added to `plans/3d-scene-interface.md`. The first handoff
   unblocks the scene work.
2. Relay controller in blog-2025, with tests for room caps, name rules and the idle kick; the nginx change.
3. Wire the real lobby into the page; test with 4 browser tabs plus a 5th that is refused;
   deploy the blog, then the page.
