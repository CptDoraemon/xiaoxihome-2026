// The client side of the wire protocol, shared by the real WebSocket client and the local relay's
// clients (the visitor and the bots). It owns one socket at a time and reconnects with backoff;
// the scene only ever sees the Lobby and Session objects it hands out through onLobby.
import { createEmitter } from './emitter.js';
import { cleanName } from './names.js';
import {
  MAX_PLAYERS,
  STATE_MAX_BYTES,
  EVENT_MAX_BYTES,
  EVENT_TYPE_MAX,
  STATE_HZ,
  EVENTS_PER_SECOND,
  PING_MS,
  JOIN_TIMEOUT_MS,
  RECONNECT_MIN_MS,
  RECONNECT_JITTER_MS,
  RECONNECT_MAX_MS,
  NAME_STORAGE_KEY,
  byteLength,
} from './protocol.js';

const OPEN = 1;

/** Error a join() rejects with; `code` is 'full' | 'offline' | 'invalid-name'. */
export class MultiplayerError extends Error {
  constructor(code, message = code) {
    super(message);
    this.name = 'MultiplayerError';
    this.code = code;
  }
}

function storage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null; // blocked storage (privacy settings) throws on access
  }
}

const warnOnce = (() => {
  const seen = new Set();
  return (key, ...args) => {
    if (seen.has(key)) return;
    seen.add(key);
    console.warn('[xh-multiplayer]', ...args);
  };
})();

const freezePlayer = (p) => Object.freeze({ id: String(p.id), slot: p.slot, name: String(p.name) });

/**
 * Connects to a relay and reports availability.
 * @param {{ connect: () => any, onLobby: (lobby: object | null) => void, rememberName?: boolean }} opts
 *   connect: returns a WebSocket-like object (send, close, readyState, onopen/onmessage/onclose).
 * @returns {{ setPaused(paused: boolean): void, close(): void }}
 */
export function createConnector({ connect, onLobby, rememberName = true }) {
  let socket = null;
  let lobby = null; // the live lobby of the current connection (after hello)
  let reported = null; // what onLobby was last told
  let paused = false;
  let closed = false;
  let backoff = 0;
  let reconnectTimer = 0;
  let pingTimer = 0;

  const report = (force = false) => {
    const available = lobby && !lobby._dead && (lobby._session || lobby.playersOnline < MAX_PLAYERS) ? lobby : null;
    if (available === reported && !force) return;
    reported = available;
    try {
      onLobby(available);
    } catch (err) {
      console.error('[xh-multiplayer] onLobby threw', err);
    }
  };

  const scheduleReconnect = () => {
    if (closed) return;
    // 2–4 s, then doubling up to 60 s, so a server restart doesn't get every client back at once.
    const delay = Math.min(RECONNECT_MAX_MS, (RECONNECT_MIN_MS + Math.random() * RECONNECT_JITTER_MS) * 2 ** backoff);
    backoff++;
    reconnectTimer = setTimeout(open, delay);
  };

  function open() {
    reconnectTimer = 0;
    if (closed) return;
    let ws;
    try {
      ws = connect();
    } catch (err) {
      console.warn('[xh-multiplayer] connect failed', err);
      scheduleReconnect();
      return;
    }
    socket = ws;
    const send = (msg) => {
      if (socket === ws && ws.readyState === OPEN) ws.send(typeof msg === 'string' ? msg : JSON.stringify(msg));
    };
    const conn = { send, paused: () => paused, report, rememberName, clockOffset: 0 };

    ws.onmessage = (ev) => {
      let msg;
      try {
        msg = JSON.parse(ev.data);
      } catch {
        return;
      }
      if (msg.t === 'hello') {
        backoff = 0;
        conn.clockOffset = msg.time - Date.now();
        lobby = createLobby(conn, msg.online);
        send({ t: 'ping', at: Date.now() });
        pingTimer = setInterval(() => send({ t: 'ping', at: Date.now() }), PING_MS);
        report();
        return;
      }
      if (msg.t === 'pong' && typeof msg.at === 'number') {
        // Assume the server stamped `time` halfway through the round trip.
        const now = Date.now();
        conn.clockOffset = msg.time - (msg.at + now) / 2;
        return;
      }
      lobby?._handle(msg);
    };

    ws.onclose = () => {
      if (socket !== ws) return;
      socket = null;
      clearInterval(pingTimer);
      if (lobby) {
        lobby._kill();
        lobby = null;
      }
      report();
      scheduleReconnect();
    };
    ws.onerror = () => {}; // onclose follows
  }

  open();

  return {
    setPaused(value) {
      paused = !!value;
      lobby?._session?._flush();
    },
    close() {
      if (closed) return;
      closed = true;
      clearTimeout(reconnectTimer);
      clearInterval(pingTimer);
      const ws = socket;
      socket = null;
      lobby?._kill();
      lobby = null;
      report();
      try {
        ws?.close();
      } catch {}
    },
  };
}

function createLobby(conn, online) {
  const changes = createEmitter();
  let session = null;
  let joining = null;

  const lobby = {
    maxPlayers: MAX_PLAYERS,
    playersOnline: online,
    get lastName() {
      try {
        return storage()?.getItem(NAME_STORAGE_KEY) || null;
      } catch {
        return null;
      }
    },
    onChange: (cb) => changes.on('change', cb),
    join(profile) {
      if (lobby._dead) return Promise.reject(new MultiplayerError('offline'));
      if (session) return Promise.resolve(session.api);
      if (joining) return joining.promise;
      const name = cleanName(profile?.name);
      if (name === null) return Promise.reject(new MultiplayerError('invalid-name', 'Names are 1–20 characters'));
      if (lobby.playersOnline >= MAX_PLAYERS) return Promise.reject(new MultiplayerError('full'));
      let resolve, reject;
      const promise = new Promise((res, rej) => ((resolve = res), (reject = rej)));
      const timer = setTimeout(() => settle(new MultiplayerError('offline', 'No answer from the server')), JOIN_TIMEOUT_MS);
      const settle = (result) => {
        clearTimeout(timer);
        joining = null;
        result instanceof Error ? reject(result) : resolve(result);
      };
      joining = { promise, settle };
      conn.send({ t: 'join', name });
      return promise;
    },
  };

  const setOnline = (n) => {
    if (typeof n !== 'number' || n === lobby.playersOnline) return;
    lobby.playersOnline = n;
    changes.emit('change', lobby);
    conn.report();
  };

  // Internal hooks (underscore-prefixed, non-enumerable so the scene doesn't see them).
  Object.defineProperties(lobby, {
    _dead: { value: false, writable: true },
    _session: { get: () => session },
    _handle: {
      value(msg) {
        switch (msg.t) {
          case 'lobby':
            setOnline(msg.online);
            return;
          case 'joined':
            if (!joining) return;
            session = createSession(conn, msg, (reason) => {
              session = null;
              if (reason === 'offline') return;
              // We gave up our seat: count ourselves out until the server's next lobby update. After
              // an idle kick (or a server kick) offer the lobby again so the visitor can rejoin.
              lobby.playersOnline = Math.max(0, lobby.playersOnline - 1);
              changes.emit('change', lobby);
              conn.report(reason !== 'left');
            });
            if (conn.rememberName) {
              try {
                storage()?.setItem(NAME_STORAGE_KEY, session.api.self.name);
              } catch {}
            }
            joining.settle(session.api);
            setOnline(msg.online);
            return;
          case 'error':
            if (joining && (msg.code === 'full' || msg.code === 'invalid-name')) joining.settle(new MultiplayerError(msg.code));
            return;
          case 'kick':
            session?._close(msg.reason === 'idle' ? 'idle' : 'kicked');
            return;
          default:
            session?._handle(msg);
        }
      },
    },
    _kill: {
      value() {
        lobby._dead = true;
        joining?.settle(new MultiplayerError('offline'));
        session?._close('offline');
        changes.clear();
      },
    },
  });
  Object.seal(lobby);
  return lobby;
}

function createSession(conn, joined, onEnd) {
  const events = createEmitter();
  const players = new Map();
  for (const p of joined.players ?? []) players.set(String(p.id), freezePlayer(p));
  const self = freezePlayer(joined.self);

  let open = true;
  let alone = players.size === 0;
  let pending = null; // latest state JSON not yet sent
  let lastSent = null;
  let lastSentAt = -Infinity;
  let flushTimer = 0;
  const eventTimes = [];
  const interval = 1000 / STATE_HZ;

  const flush = () => {
    flushTimer = 0;
    if (!open || pending === null || pending === lastSent) return;
    if (alone || conn.paused()) return; // sent once someone joins / the scene resumes
    const wait = lastSentAt + interval - performanceNow();
    if (wait > 0) {
      flushTimer = setTimeout(flush, wait);
      return;
    }
    conn.send(`{"t":"s","d":${pending}}`);
    lastSent = pending;
    lastSentAt = performanceNow();
  };

  const close = (reason) => {
    if (!open) return;
    open = false;
    clearTimeout(flushTimer);
    events.emit('close', reason);
    events.clear();
    onEnd(reason);
  };

  const api = Object.freeze({
    self,
    players,
    setState(state) {
      if (!open) return;
      let json;
      try {
        json = JSON.stringify(state);
      } catch (err) {
        warnOnce('state-json', 'setState: state must be JSON-serialisable', err);
        return;
      }
      if (json === undefined) return;
      if (byteLength(json) > STATE_MAX_BYTES) {
        warnOnce('state-size', `setState: state is over ${STATE_MAX_BYTES} bytes and was dropped`);
        return;
      }
      pending = json;
      if (!flushTimer) flush();
    },
    emit(type, data) {
      if (!open || conn.paused()) return;
      if (typeof type !== 'string' || !type || type.length > EVENT_TYPE_MAX) {
        warnOnce('event-type', `emit: type must be a string of 1–${EVENT_TYPE_MAX} characters`);
        return;
      }
      const json = data === undefined ? 'null' : JSON.stringify(data);
      if (json === undefined || byteLength(json) > EVENT_MAX_BYTES) {
        warnOnce('event-size', `emit: data must be JSON of at most ${EVENT_MAX_BYTES} bytes`);
        return;
      }
      const now = performanceNow();
      while (eventTimes.length && now - eventTimes[0] >= 1000) eventTimes.shift();
      if (eventTimes.length >= EVENTS_PER_SECOND) {
        warnOnce('event-rate', `emit: more than ${EVENTS_PER_SECOND} events a second; extra events are dropped`);
        return;
      }
      eventTimes.push(now);
      conn.send(`{"t":"e","type":${JSON.stringify(type)},"d":${json}}`);
    },
    on: (event, cb) => events.on(event, cb),
    serverNow: () => Date.now() + conn.clockOffset,
    leave() {
      if (!open) return;
      conn.send({ t: 'leave' });
      close('left');
    },
  });

  return {
    api,
    _flush: flush,
    _close: close,
    _handle(msg) {
      if (!open) return;
      switch (msg.t) {
        case 'S':
          for (const [id, d] of Object.entries(msg.p ?? {})) {
            const p = players.get(id);
            if (p) events.emit('state', p, d, msg.time);
          }
          return;
        case 'e': {
          const p = players.get(msg.id);
          if (p) events.emit('event', p, msg.type, msg.d ?? null);
          return;
        }
        case 'join': {
          const p = freezePlayer(msg.player);
          players.set(p.id, p);
          events.emit('join', p);
          return;
        }
        case 'leave': {
          const p = players.get(String(msg.player?.id));
          if (!p) return;
          players.delete(p.id);
          events.emit('leave', p);
          return;
        }
        case 'alone':
          alone = !!msg.value;
          if (!alone) flush();
          return;
        case 'idle':
          events.emit('idle-warning', msg.in);
          return;
      }
    },
  };
}

const performanceNow = () => (globalThis.performance ? performance.now() : Date.now());
