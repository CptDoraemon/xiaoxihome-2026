// createLocalLobby: an in-memory room with bots, for building and testing the scene with no server.
// The visitor and every bot use the real client code (createConnector) over the local relay, so
// they follow the same rules as production: rates, name cleanup, alone flag, idle warning and kick.
import { createConnector } from './client.js';
import { createRelay } from './local-relay.js';
import { IDLE_MS, MAX_PLAYERS, STATE_HZ } from './protocol.js';

const BOT_NAMES = ['Kensington', 'Leslieville', 'Ossington', 'Riverdale', 'Cabbagetown', 'Parkdale', 'Junction', 'Yorkville'];

const rand = (a, b) => a + Math.random() * (b - a);
const defaultBotState = ({ x, z, heading }) => ({ x: +x.toFixed(2), y: 0, z: +z.toFixed(2), heading: +heading.toFixed(3) });

function createBot(relay, index, opts) {
  const name = BOT_NAMES[index % BOT_NAMES.length] + (index >= BOT_NAMES.length ? ` ${Math.floor(index / BOT_NAMES.length) + 1}` : '');
  const { x: cx, z: cz, radius } = opts.area;
  const pose = { x: cx + rand(-radius, radius) / 2, z: cz + rand(-radius, radius) / 2, heading: rand(0, Math.PI * 2), speed: 0, t: 0, index };
  let target = { x: cx, z: cz };
  let session = null;
  let lobby = null;
  let wantsIn = true;
  let idle = false; // stands still and stops sending until kicked (or the warning wakes it up)
  let joining = false;
  let stepTimer = 0;
  let lifeTimer = 0;
  let eventTimer = 0;

  const pickTarget = () => {
    const a = rand(0, Math.PI * 2);
    const r = Math.sqrt(Math.random()) * radius;
    target = { x: cx + Math.cos(a) * r, z: cz + Math.sin(a) * r };
  };

  const tryJoin = () => {
    if (!wantsIn || session || joining || !lobby) return;
    joining = true;
    lobby
      .join({ name })
      .then((s) => {
        session = s;
        idle = false;
        s.on('idle-warning', () => {
          if (Math.random() < 0.5) idle = false; // sometimes "comes back" in time
        });
        s.on('close', () => {
          session = null;
          clearInterval(stepTimer);
          clearTimeout(eventTimer);
        });
        const dt = 1 / STATE_HZ;
        stepTimer = setInterval(() => {
          if (idle) return;
          const dx = target.x - pose.x;
          const dz = target.z - pose.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 1) pickTarget();
          pose.speed = 4;
          const want = Math.atan2(dx, dz);
          const diff = Math.atan2(Math.sin(want - pose.heading), Math.cos(want - pose.heading));
          pose.heading += Math.max(-2 * dt, Math.min(2 * dt, diff));
          pose.x += Math.sin(pose.heading) * pose.speed * dt;
          pose.z += Math.cos(pose.heading) * pose.speed * dt;
          pose.t += dt;
          s.setState(opts.botState({ ...pose }));
        }, 1000 / STATE_HZ);
        const scheduleEvent = () => {
          if (!opts.botEvents.length) return;
          eventTimer = setTimeout(() => {
            if (!idle) s.emit(opts.botEvents[Math.floor(Math.random() * opts.botEvents.length)]);
            scheduleEvent();
          }, rand(10_000, 30_000));
        };
        scheduleEvent();
      })
      .catch(() => {}) // full or offline: try again when the lobby comes back
      .finally(() => {
        joining = false;
      });
  };

  // Lifecycle: stay for a while, sometimes go idle, leave, come back.
  const live = () => {
    lifeTimer = setTimeout(() => {
      if (!opts.lifecycle) return;
      const roll = Math.random();
      if (session && roll < 0.25) idle = true;
      else if (session && roll < 0.6) {
        wantsIn = false;
        session.leave();
        setTimeout(() => {
          wantsIn = true;
          tryJoin();
        }, rand(15_000, 45_000));
      }
      live();
    }, rand(45_000, 120_000));
  };

  const connector = createConnector({
    connect: () => relay.connect({ bot: true }),
    onLobby: (l) => {
      lobby = l;
      tryJoin();
    },
    rememberName: false,
  });
  pickTarget();
  live();

  return {
    name,
    get joined() {
      return !!session;
    },
    dispose() {
      wantsIn = false;
      clearTimeout(lifeTimer);
      clearTimeout(eventTimer);
      clearInterval(stepTimer);
      session?.leave();
      connector.close();
    },
  };
}

/**
 * Starts an in-memory room with `bots` bots and connects the visitor to it. `onLobby` is called
 * exactly like the page calls the scene's onMultiplayerReady: with a Lobby, or null while offline or full.
 */
export function createLocalLobby({
  bots = 3,
  onLobby,
  idleSeconds = IDLE_MS / 1000,
  latency = 40,
  area = { x: 0, z: 0, radius: 40 },
  botState = defaultBotState,
  botEvents = [],
  lifecycle = true,
} = {}) {
  if (typeof onLobby !== 'function') throw new TypeError('createLocalLobby: onLobby(lobby | null) is required');
  const relay = createRelay({ idleMs: idleSeconds * 1000, latency });
  const opts = { area, botState, botEvents, lifecycle };
  const botList = [];
  let nextBot = 0;
  const addBot = () => {
    const bot = createBot(relay, nextBot++, opts);
    botList.push(bot);
    return bot.name;
  };
  for (let i = 0; i < bots; i++) addBot();
  const visitor = createConnector({ connect: () => relay.connect(), onLobby });

  return {
    /** Adds a bot; it joins when there's a seat. Returns its name. */
    addBot,
    /** Removes the newest bot (it leaves the room). Returns its name, or null. */
    removeBot() {
      const bot = botList.pop();
      bot?.dispose();
      return bot?.name ?? null;
    },
    /** Adds bots until every seat is taken (counting the visitor if joined). */
    fill() {
      const missing = MAX_PLAYERS - relay.online - botList.filter((b) => !b.joined).length;
      for (let i = 0; i < missing; i++) addBot();
    },
    /** Simulates the server going away (true) or coming back (false). */
    setOffline: (value) => relay.setOffline(value),
    /** The visitor gets the idle warning now, and is removed 30 s later unless active. Needs another player in the room. */
    idleWarning: () => relay.idleWarning(),
    /** Like the page: stop sending while the scene is paused. */
    setPaused: (paused) => visitor.setPaused(paused),
    get bots() {
      return botList.map((b) => ({ name: b.name, joined: b.joined }));
    },
    get online() {
      return relay.online;
    },
    dispose() {
      visitor.close();
      for (const b of botList.splice(0)) b.dispose();
      relay.dispose();
    },
  };
}
