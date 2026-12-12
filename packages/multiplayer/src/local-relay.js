// An in-memory relay that follows the same room rules as the real one (XiaoxiHome.Api → Realtime/):
// 4 seats, name cleanup and numbering, 15 Hz batched state, rate caps, the "alone" flag, idle
// warning and kick, debounced lobby counts. Clients get WebSocket-like objects with a little
// latency, so the real client code runs unchanged against it.
import { cleanName, uniqueName } from './names.js';
import {
  MAX_PLAYERS,
  STATE_MAX_BYTES,
  EVENT_MAX_BYTES,
  EVENT_TYPE_MAX,
  STATE_HZ,
  EVENTS_PER_SECOND,
  IDLE_MS,
  IDLE_WARNING_S,
  byteLength,
} from './protocol.js';

const MAX_FRAME_BYTES = 1024;
const MAX_STATES_PER_SECOND = 20;
const MAX_WATCHERS = 50;
const LOBBY_DEBOUNCE_MS = 1000;

const randomId = () => Math.random().toString(36).slice(2, 10).padEnd(8, '0');

/** Keeps at most `limit` timestamps in the last second; returns false when over the limit. */
function allow(times, limit, now) {
  while (times.length && now - times[0] >= 1000) times.shift();
  if (times.length >= limit) return false;
  times.push(now);
  return true;
}

export function createRelay({ idleMs = IDLE_MS, latency = 40 } = {}) {
  const conns = new Set();
  let offline = false;
  let lastLobbyOnline = 0;
  let lastLobbyAt = -Infinity;
  const now = () => Date.now();

  const players = () => [...conns].filter((c) => c.player);
  const online = () => players().length;
  const publicPlayer = (p) => ({ id: p.id, slot: p.slot, name: p.name });

  const send = (conn, msg) => {
    if (!conn.open) return;
    const data = JSON.stringify(msg);
    setTimeout(() => {
      if (conn.client.readyState === 1) conn.client.onmessage?.({ data });
    }, latency);
  };

  const drop = (conn) => {
    if (!conn.open) return;
    removePlayer(conn);
    conn.open = false;
    conns.delete(conn);
    setTimeout(() => {
      conn.client.readyState = 3;
      conn.client.onclose?.({ code: 1001 });
    }, latency);
  };

  const setAlone = () => {
    const ps = players();
    for (const c of ps) {
      const alone = ps.length === 1;
      if (c.player.alone !== alone) {
        // Idle time only counts while someone else is in the room.
        if (c.player.alone && !alone) c.player.lastActive = now();
        c.player.alone = alone;
        send(c, { t: 'alone', value: alone });
      }
    }
  };

  function removePlayer(conn, kickReason) {
    const p = conn.player;
    if (!p) return;
    conn.player = null;
    conn.seen.clear();
    if (kickReason) send(conn, { t: 'kick', reason: kickReason });
    for (const c of players()) {
      c.seen.delete(p.id);
      send(c, { t: 'leave', player: publicPlayer(p) });
    }
    setAlone();
  }

  function join(conn, rawName) {
    if (conn.player) return;
    const name = cleanName(rawName);
    if (name === null) return send(conn, { t: 'error', code: 'invalid-name' });
    const others = players();
    if (others.length >= MAX_PLAYERS) return send(conn, { t: 'error', code: 'full' });
    const used = new Set(others.map((c) => c.player.slot));
    const slot = [0, 1, 2, 3].find((s) => !used.has(s));
    conn.player = {
      id: randomId(),
      slot,
      name: uniqueName(name, others.map((c) => c.player.name)),
      state: null,
      version: 0,
      lastActive: now(),
      warned: false,
      alone: null,
      stateTimes: [],
      eventTimes: [],
    };
    send(conn, {
      t: 'joined',
      self: publicPlayer(conn.player),
      players: others.map((c) => publicPlayer(c.player)),
      online: others.length + 1,
    });
    for (const c of others) send(c, { t: 'join', player: publicPlayer(conn.player) });
    setAlone();
  }

  function receive(conn, text) {
    if (!conn.open) return;
    if (typeof text !== 'string' || byteLength(text) > MAX_FRAME_BYTES) return drop(conn);
    let msg;
    try {
      msg = JSON.parse(text);
    } catch {
      return drop(conn);
    }
    const p = conn.player;
    const t = now();
    switch (msg?.t) {
      case 'ping':
        return send(conn, { t: 'pong', time: t, at: msg.at });
      case 'join':
        return join(conn, msg.name);
      case 'leave':
        return removePlayer(conn);
      case 's': {
        if (!p || !allow(p.stateTimes, MAX_STATES_PER_SECOND, t)) return;
        const json = JSON.stringify(msg.d ?? null);
        if (byteLength(json) > STATE_MAX_BYTES || json === p.state) return; // identical: not activity
        p.state = json;
        p.version++;
        p.lastActive = t;
        p.warned = false;
        return;
      }
      case 'e': {
        if (!p || !allow(p.eventTimes, EVENTS_PER_SECOND, t)) return;
        if (typeof msg.type !== 'string' || !msg.type || msg.type.length > EVENT_TYPE_MAX) return;
        const d = msg.d ?? null;
        if (byteLength(JSON.stringify(d)) > EVENT_MAX_BYTES) return;
        p.lastActive = t;
        p.warned = false;
        for (const c of players()) if (c !== conn) send(c, { t: 'e', id: p.id, type: msg.type, d });
        return;
      }
    }
  }

  function tick() {
    const t = now();
    const ps = players();
    // One batch per recipient: the latest state of each other player that changed since it last heard.
    for (const c of ps) {
      const p = {};
      let any = false;
      for (const o of ps) {
        if (o === c || o.player.state === null) continue;
        if ((c.seen.get(o.player.id) ?? 0) >= o.player.version) continue;
        c.seen.set(o.player.id, o.player.version);
        p[o.player.id] = JSON.parse(o.player.state);
        any = true;
      }
      if (any) send(c, { t: 'S', time: t, p });
    }
    if (ps.length >= 2) {
      for (const c of ps) {
        const idle = t - c.player.lastActive;
        if (idle >= idleMs) removePlayer(c, 'idle');
        else if (idle >= idleMs - IDLE_WARNING_S * 1000 && !c.player.warned) {
          c.player.warned = true;
          send(c, { t: 'idle', in: Math.ceil((idleMs - idle) / 1000) });
        }
      }
    }
    const n = online();
    if (n !== lastLobbyOnline && t - lastLobbyAt >= LOBBY_DEBOUNCE_MS) {
      lastLobbyOnline = n;
      lastLobbyAt = t;
      for (const c of conns) send(c, { t: 'lobby', online: n });
    }
  }

  const timer = setInterval(tick, 1000 / STATE_HZ);

  return {
    /** A WebSocket-like client connection. `bot` marks connections that idleWarning() leaves alone. */
    connect({ bot = false } = {}) {
      const client = { readyState: 0, onopen: null, onmessage: null, onclose: null, onerror: null };
      const conn = { client, bot, open: true, player: null, seen: new Map() };
      client.send = (data) => {
        if (client.readyState !== 1) return;
        setTimeout(() => receive(conn, data), latency);
      };
      client.close = () => {
        if (client.readyState >= 2) return;
        client.readyState = 2;
        setTimeout(() => {
          removePlayer(conn);
          conn.open = false;
          conns.delete(conn);
          client.readyState = 3;
          client.onclose?.({ code: 1000 });
        }, latency);
      };
      const watchers = [...conns].filter((c) => !c.player).length;
      if (offline || watchers >= MAX_WATCHERS) {
        conn.open = false;
        setTimeout(() => {
          client.readyState = 3;
          client.onclose?.({ code: 1006 });
        }, latency);
        return client;
      }
      conns.add(conn);
      setTimeout(() => {
        if (!conn.open) return;
        client.readyState = 1;
        client.onopen?.({});
        send(conn, { t: 'hello', online: online(), max: MAX_PLAYERS, time: now() });
      }, latency);
      return client;
    },
    /** Simulates the server going away (true) or coming back (false). Everyone is disconnected. */
    setOffline(value) {
      offline = !!value;
      if (offline) for (const c of [...conns]) drop(c);
    },
    get offline() {
      return offline;
    },
    /** Makes every non-bot player hit the idle warning on the next tick (kick 30 s later). */
    idleWarning() {
      for (const c of players()) {
        if (c.bot) continue;
        c.player.lastActive = Math.min(c.player.lastActive, now() - (idleMs - IDLE_WARNING_S * 1000));
        c.player.warned = false;
      }
    },
    get online() {
      return online();
    },
    dispose() {
      clearInterval(timer);
      for (const c of [...conns]) drop(c);
    },
  };
}
