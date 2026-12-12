## How it fits together

Up to 4 visitors can share the Toronto scene. The scene doesn't know how networking works and never
opens a connection:

1. The page starts the scene in single player, as today.
2. Once the scene is ready, the page connects to the relay (`wss://blog.xiaoxihome.com/api/realtime/ws`).
3. When the relay is reachable and the room has a free seat, the page calls
   `handle.onMultiplayerReady(lobby)`. The scene shows its prompt ("2 explorers online. Join?") with a
   name field pre-filled from `lobby.lastName`. **Nothing is sent until the visitor accepts.**
4. On accept, the scene calls `lobby.join({ name })` and gets a `Session`. It calls
   `session.setState(...)` every frame and draws the other players, each with their name above them.
5. If the relay goes away, or the room is full and the visitor isn't in it, the page calls
   `handle.onMultiplayerReady(null)`: hide the prompt, stay fully playable in single player. A lobby
   may come back later: `onMultiplayerReady` can be called any number of times.

`onMultiplayerReady` is optional on the handle: a scene build without it simply stays single player.

## Rules for the scene

- **Names are text from strangers.** Draw them with canvas `fillText` or `textContent`. Never
  `innerHTML`, never as part of a URL or CSS.
- **State:** any JSON up to 512 bytes, e.g. `{ x, y, z, heading, mode }`. Round numbers (2 decimals
  for positions, 3 for angles) to stay small and to let unchanged states be skipped. Call `setState`
  every frame: the package sends at most 15 a second, skips unchanged states and sends nothing while
  you're alone or the page has paused the scene.
- **Interpolate:** keep about a second of states per remote player and render them about **100 ms behind
  `session.serverNow()`**, between the two states around that time. If states stop coming (the player
  stopped, or a packet was late), hold the last pose; don't extrapolate. The example does this.
- **Events** are for one-offs (wave, honk). Pick a fixed list, ignore types you don't know, at most
  5 a second, data up to 256 bytes.
- **Colours:** `player.slot` (0–3) is stable for as long as a player stays: map it to 4 colours. Your own
  slot is `session.self.slot`.
- **Players already in the room** are in `session.players` when `join()` resolves. `'join'` fires only
  for later arrivals.
- **Idle:** after 4:30 without a changed state or an event (while someone else is in the room),
  `'idle-warning'` fires with 30 seconds left. Show "Still there?" and hide it when the visitor moves.
  At 5:00 the session closes with `'idle'` and the page offers the lobby again.
- **Close:** on `'close'`, remove every remote avatar and go back to single player. The reason tells
  you why (`'left'`, `'idle'`, `'kicked'`, `'offline'`); see the types.
- **Shared things** (traffic, the tram, day and night) stay local. If something must look the same for
  everyone, drive it from `session.serverNow()` instead of syncing it.

## Join prompt checklist

- [ ] Shows only after `onMultiplayerReady(lobby)`, and hides on `onMultiplayerReady(null)`.
- [ ] Shows how many explorers are online (`lobby.playersOnline`, updated through `lobby.onChange`).
- [ ] Name field pre-filled with `lobby.lastName`, `maxlength="20"`, with a label.
- [ ] Says: "Other visitors will see your name and where you are."
- [ ] Join and "Not now" buttons; keyboard accessible (Enter joins, Esc dismisses), visible focus.
- [ ] Sends nothing before Join. "Not now" keeps single player; a small "Join" button can bring it back.
- [ ] Shows the `'invalid-name'` and `'full'` errors from `join()`.
- [ ] Uses the final name from `session.self.name` (it may have a number added, e.g. "Sam 2").
- [ ] A "Leave" control while joined (`session.leave()`).
- [ ] "Still there?" on `'idle-warning'`, hidden once the visitor moves.

## Trying it with bots

`xh-multiplayer-local.js` defines `xhMultiplayerLocal.createLocalLobby(options)`: an in-memory room
with named bots that wander, join, leave and go idle. The visitor and the bots run the same client
code as production, so they follow the same rules (rates, name cleanup, alone flag, idle warning).
The server's blocklist of names isn't included.

```js
const local = xhMultiplayerLocal.createLocalLobby({
  bots: 3,
  onLobby: (lobby) => handle.onMultiplayerReady(lobby),
  botState: ({ x, z, heading }) => ({ x, y: 0, z, heading, mode: 'walk' }), // your state shape
  idleSeconds: 60, // shorter, to see the warning and kick sooner
});
local.setOffline(true); // server away: onLobby(null)
local.fill();           // room full: onLobby(null) unless you're in
local.idleWarning();    // you get the idle warning now
```

`test-page.html` does all of this with buttons.
