// Tiny event emitter: on() returns an unsubscribe function; a throwing listener is logged, not rethrown,
// so one bad scene callback can't break the connection.
export function createEmitter() {
  const listeners = new Map();
  return {
    on(event, cb) {
      if (typeof cb !== 'function') throw new TypeError('callback must be a function');
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event).add(cb);
      return () => listeners.get(event)?.delete(cb);
    },
    emit(event, ...args) {
      for (const cb of [...(listeners.get(event) ?? [])]) {
        try {
          cb(...args);
        } catch (err) {
          console.error(`[xh-multiplayer] '${event}' listener threw`, err);
        }
      }
    },
    clear() {
      listeners.clear();
    },
  };
}
