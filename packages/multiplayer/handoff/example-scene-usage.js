// A complete example of the scene side: prompt → join → send state → draw others with name tags →
// idle warning → leave. Plain JS, no imports: copy what you need into the scene.
//
// `world` is your scene's own code; the example only decides when to call it:
//   world.localState()                  → your player's state, e.g. { x, y, z, heading, mode } (JSON, ≤ 512 bytes)
//   world.showPrompt({ online, max, lastName, error, onAccept(name), onDismiss() })
//   world.hidePrompt()
//   world.addAvatar(player)             → create a mesh coloured by player.slot, with player.name above it
//                                         (draw the name with canvas fillText or textContent, never innerHTML)
//   world.setAvatarPose(id, state)      → place it (state is an interpolated copy of what that player sent)
//   world.removeAvatar(id)
//   world.showIdleWarning(seconds) / world.hideIdleWarning()
//   world.onEvent?(player, type, data)  → e.g. play a wave animation
//
// Wiring, in the scene:
//   const mp = attachMultiplayer(world);
//   handle.onMultiplayerReady = mp.onMultiplayerReady;  // the page calls it
//   // in the render loop, once per frame:
//   mp.frame();
//   // a "Leave" button:
//   mp.leave();

function attachMultiplayer(world) {
  const RENDER_DELAY_MS = 100; // render others this far in the past, between two received states
  const BUFFER_MS = 1000; // how much history to keep per player

  let lobby = null;
  let session = null;
  let unsubscribe = [];
  const buffers = new Map(); // player id → [{ time, state }] (oldest first)
  let lastLocalJson = null;
  let idleWarningShown = false;

  function offer(error) {
    if (!lobby || session) return;
    world.showPrompt({
      online: lobby.playersOnline,
      max: lobby.maxPlayers,
      lastName: lobby.lastName,
      error, // e.g. show "That name isn't allowed" under the field
      onAccept: (name) => join(name),
      onDismiss: () => world.hidePrompt(), // stay single player; a join button can call offer() later
    });
  }

  function join(name) {
    lobby
      .join({ name })
      .then((s) => {
        world.hidePrompt();
        start(s);
      })
      .catch((err) => {
        if (err.code === 'invalid-name') offer("That name can't be used. Try another (1–20 characters).");
        else if (err.code === 'full') offer('The room just filled up.');
        // 'offline': onMultiplayerReady(null) follows and hides the prompt.
      });
  }

  function start(s) {
    session = s;
    for (const p of s.players.values()) addRemote(p);
    unsubscribe = [
      s.on('join', addRemote),
      s.on('leave', (p) => {
        buffers.delete(p.id);
        world.removeAvatar(p.id);
      }),
      s.on('state', (p, state, time) => {
        const buf = buffers.get(p.id);
        if (!buf) return;
        buf.push({ time, state });
        while (buf.length > 2 && buf[0].time < time - BUFFER_MS) buf.shift();
      }),
      s.on('event', (p, type, data) => world.onEvent?.(p, type, data)),
      s.on('idle-warning', (secondsLeft) => {
        idleWarningShown = true;
        world.showIdleWarning(secondsLeft);
      }),
      s.on('close', (reason) => {
        for (const id of buffers.keys()) world.removeAvatar(id);
        buffers.clear();
        unsubscribe.forEach((off) => off());
        unsubscribe = [];
        session = null;
        if (idleWarningShown) world.hideIdleWarning();
        idleWarningShown = false;
        // 'idle' and 'kicked': the page offers the lobby again (onMultiplayerReady), which shows the prompt.
        // 'left': the visitor chose to leave; offer() from a "Join" button if you like.
        // 'offline': onMultiplayerReady(null) follows.
        void reason;
      }),
    ];
  }

  function addRemote(p) {
    buffers.set(p.id, []);
    world.addAvatar(p);
  }

  // Linear interpolation between the two states around renderTime. Adapt to your state's shape.
  function interpolate(a, b, k) {
    const lerp = (x, y) => x + (y - x) * k;
    const turn = Math.atan2(Math.sin(b.heading - a.heading), Math.cos(b.heading - a.heading)); // shortest way round
    return { ...b, x: lerp(a.x, b.x), y: lerp(a.y ?? 0, b.y ?? 0), z: lerp(a.z, b.z), heading: a.heading + turn * k };
  }

  function sample(buf, renderTime) {
    if (!buf.length) return null;
    if (renderTime <= buf[0].time) return buf[0].state;
    for (let i = buf.length - 1; i > 0; i--) {
      const a = buf[i - 1];
      const b = buf[i];
      if (a.time <= renderTime) {
        if (renderTime >= b.time) return b.state; // late snapshot: hold the last pose, don't extrapolate
        return interpolate(a.state, b.state, (renderTime - a.time) / (b.time - a.time));
      }
    }
    return buf[buf.length - 1].state;
  }

  return {
    onMultiplayerReady(next) {
      lobby = next;
      if (!lobby) {
        world.hidePrompt();
        return;
      }
      offer();
    },
    frame() {
      if (!session) return;
      const state = world.localState();
      session.setState(state); // cheap: unchanged states aren't sent
      const json = JSON.stringify(state);
      if (json !== lastLocalJson) {
        lastLocalJson = json;
        if (idleWarningShown) {
          idleWarningShown = false;
          world.hideIdleWarning(); // moving counts as activity
        }
      }
      const renderTime = session.serverNow() - RENDER_DELAY_MS;
      for (const [id, buf] of buffers) {
        const pose = sample(buf, renderTime);
        if (pose) world.setAvatarPose(id, pose);
      }
    },
    /** Shows the prompt again, e.g. from a "Join" button after dismissing it or leaving. */
    offer: () => offer(),
    leave: () => session?.leave(),
    get session() {
      return session;
    },
  };
}
