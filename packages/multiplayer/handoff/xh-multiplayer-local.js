var xhMultiplayerLocal = (function(exports) {
	Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
	// packages/multiplayer/src/emitter.js
	function createEmitter() {
		const listeners = /* @__PURE__ */ new Map();
		return {
			on(event, cb) {
				if (typeof cb !== "function") throw new TypeError("callback must be a function");
				if (!listeners.has(event)) listeners.set(event, /* @__PURE__ */ new Set());
				listeners.get(event).add(cb);
				return () => listeners.get(event)?.delete(cb);
			},
			emit(event, ...args) {
				for (const cb of [...listeners.get(event) ?? []]) try {
					cb(...args);
				} catch (err) {
					console.error(`[xh-multiplayer] '${event}' listener threw`, err);
				}
			},
			clear() {
				listeners.clear();
			}
		};
	}
	// packages/multiplayer/src/protocol.js
	var PING_MS = 15e3;
	var IDLE_MS = 3e5;
	var JOIN_TIMEOUT_MS = 1e4;
	var RECONNECT_MIN_MS = 2e3;
	var RECONNECT_JITTER_MS = 2e3;
	var RECONNECT_MAX_MS = 6e4;
	var NAME_STORAGE_KEY = "xh-multiplayer:name";
	var byteLength = (s) => new TextEncoder().encode(s).length;
	// packages/multiplayer/src/names.js
	var INVISIBLE = /[\p{Cc}\p{Cf}\p{Co}\p{Cn}\p{Cs}͏ᅟᅠ឴឵᠎⠀ㅤﾠ]/gu;
	var segmenter = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter(void 0, { granularity: "grapheme" }) : null;
	/** Length in user-perceived characters (grapheme clusters), as the server counts it. */
	function nameLength(s) {
		if (segmenter) {
			let n = 0;
			for (const _ of segmenter.segment(s)) n++;
			return n;
		}
		return [...s].length;
	}
	/**
	* The server's name cleanup: NFC, whitespace to single spaces, control and invisible characters
	* removed, trimmed. Returns the cleaned name, or null if it isn't 1–20 characters. (The server also
	* checks a small blocklist; the local relay doesn't.)
	*/
	function cleanName(raw) {
		if (typeof raw !== "string") return null;
		const s = raw.normalize("NFC").replace(/\s+/gu, " ").replace(INVISIBLE, "").replace(/ {2,}/g, " ").trim();
		const len = nameLength(s);
		return len >= 1 && len <= 20 ? s : null;
	}
	/** "Sam" → "Sam 2" when "Sam" is taken (case-insensitive), keeping the result within 20 characters. */
	function uniqueName(name, taken) {
		const lower = new Set([...taken].map((n) => n.toLocaleLowerCase()));
		if (!lower.has(name.toLocaleLowerCase())) return name;
		for (let i = 2;; i++) {
			const suffix = ` ${i}`;
			let base = name;
			while (nameLength(base) + suffix.length > 20) base = [...base].slice(0, -1).join("");
			const candidate = base.trimEnd() + suffix;
			if (!lower.has(candidate.toLocaleLowerCase())) return candidate;
		}
	}
	// packages/multiplayer/src/client.js
	var OPEN = 1;
	/** Error a join() rejects with; `code` is 'full' | 'offline' | 'invalid-name'. */
	var MultiplayerError = class extends Error {
		constructor(code, message = code) {
			super(message);
			this.name = "MultiplayerError";
			this.code = code;
		}
	};
	function storage() {
		try {
			return globalThis.localStorage ?? null;
		} catch {
			return null;
		}
	}
	var warnOnce = (() => {
		const seen = /* @__PURE__ */ new Set();
		return (key, ...args) => {
			if (seen.has(key)) return;
			seen.add(key);
			console.warn("[xh-multiplayer]", ...args);
		};
	})();
	var freezePlayer = (p) => Object.freeze({
		id: String(p.id),
		slot: p.slot,
		name: String(p.name)
	});
	/**
	* Connects to a relay and reports availability.
	* @param {{ connect: () => any, onLobby: (lobby: object | null) => void, rememberName?: boolean }} opts
	*   connect: returns a WebSocket-like object (send, close, readyState, onopen/onmessage/onclose).
	* @returns {{ setPaused(paused: boolean): void, close(): void }}
	*/
	function createConnector({ connect, onLobby, rememberName = true }) {
		let socket = null;
		let lobby = null;
		let reported = null;
		let paused = false;
		let closed = false;
		let backoff = 0;
		let reconnectTimer = 0;
		let pingTimer = 0;
		const report = (force = false) => {
			const available = lobby && !lobby._dead && (lobby._session || lobby.playersOnline < 4) ? lobby : null;
			if (available === reported && !force) return;
			reported = available;
			try {
				onLobby(available);
			} catch (err) {
				console.error("[xh-multiplayer] onLobby threw", err);
			}
		};
		const scheduleReconnect = () => {
			if (closed) return;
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
				console.warn("[xh-multiplayer] connect failed", err);
				scheduleReconnect();
				return;
			}
			socket = ws;
			const send = (msg) => {
				if (socket === ws && ws.readyState === OPEN) ws.send(typeof msg === "string" ? msg : JSON.stringify(msg));
			};
			const conn = {
				send,
				paused: () => paused,
				report,
				rememberName,
				clockOffset: 0
			};
			ws.onmessage = (ev) => {
				let msg;
				try {
					msg = JSON.parse(ev.data);
				} catch {
					return;
				}
				if (msg.t === "hello") {
					backoff = 0;
					conn.clockOffset = msg.time - Date.now();
					lobby = createLobby(conn, msg.online);
					send({
						t: "ping",
						at: Date.now()
					});
					pingTimer = setInterval(() => send({
						t: "ping",
						at: Date.now()
					}), PING_MS);
					report();
					return;
				}
				if (msg.t === "pong" && typeof msg.at === "number") {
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
			ws.onerror = () => {};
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
			}
		};
	}
	function createLobby(conn, online) {
		const changes = createEmitter();
		let session = null;
		let joining = null;
		const lobby = {
			maxPlayers: 4,
			playersOnline: online,
			get lastName() {
				try {
					return storage()?.getItem("xh-multiplayer:name") || null;
				} catch {
					return null;
				}
			},
			onChange: (cb) => changes.on("change", cb),
			join(profile) {
				if (lobby._dead) return Promise.reject(new MultiplayerError("offline"));
				if (session) return Promise.resolve(session.api);
				if (joining) return joining.promise;
				const name = cleanName(profile?.name);
				if (name === null) return Promise.reject(new MultiplayerError("invalid-name", "Names are 1–20 characters"));
				if (lobby.playersOnline >= 4) return Promise.reject(new MultiplayerError("full"));
				let resolve, reject;
				const promise = new Promise((res, rej) => (resolve = res, reject = rej));
				const timer = setTimeout(() => settle(new MultiplayerError("offline", "No answer from the server")), JOIN_TIMEOUT_MS);
				const settle = (result) => {
					clearTimeout(timer);
					joining = null;
					result instanceof Error ? reject(result) : resolve(result);
				};
				joining = {
					promise,
					settle
				};
				conn.send({
					t: "join",
					name
				});
				return promise;
			}
		};
		const setOnline = (n) => {
			if (typeof n !== "number" || n === lobby.playersOnline) return;
			lobby.playersOnline = n;
			changes.emit("change", lobby);
			conn.report();
		};
		Object.defineProperties(lobby, {
			_dead: {
				value: false,
				writable: true
			},
			_session: { get: () => session },
			_handle: { value(msg) {
				switch (msg.t) {
					case "lobby":
						setOnline(msg.online);
						return;
					case "joined":
						if (!joining) return;
						session = createSession(conn, msg, (reason) => {
							session = null;
							if (reason === "offline") return;
							lobby.playersOnline = Math.max(0, lobby.playersOnline - 1);
							changes.emit("change", lobby);
							conn.report(reason !== "left");
						});
						if (conn.rememberName) try {
							storage()?.setItem(NAME_STORAGE_KEY, session.api.self.name);
						} catch {}
						joining.settle(session.api);
						setOnline(msg.online);
						return;
					case "error":
						if (joining && (msg.code === "full" || msg.code === "invalid-name")) joining.settle(new MultiplayerError(msg.code));
						return;
					case "kick":
						session?._close(msg.reason === "idle" ? "idle" : "kicked");
						return;
					default: session?._handle(msg);
				}
			} },
			_kill: { value() {
				lobby._dead = true;
				joining?.settle(new MultiplayerError("offline"));
				session?._close("offline");
				changes.clear();
			} }
		});
		Object.seal(lobby);
		return lobby;
	}
	function createSession(conn, joined, onEnd) {
		const events = createEmitter();
		const players = /* @__PURE__ */ new Map();
		for (const p of joined.players ?? []) players.set(String(p.id), freezePlayer(p));
		const self = freezePlayer(joined.self);
		let open = true;
		let alone = players.size === 0;
		let pending = null;
		let lastSent = null;
		let lastSentAt = -1e400;
		let flushTimer = 0;
		const eventTimes = [];
		const interval = 1e3 / 15;
		const flush = () => {
			flushTimer = 0;
			if (!open || pending === null || pending === lastSent) return;
			if (alone || conn.paused()) return;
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
			events.emit("close", reason);
			events.clear();
			onEnd(reason);
		};
		return {
			api: Object.freeze({
				self,
				players,
				setState(state) {
					if (!open) return;
					let json;
					try {
						json = JSON.stringify(state);
					} catch (err) {
						warnOnce("state-json", "setState: state must be JSON-serialisable", err);
						return;
					}
					if (json === void 0) return;
					if (byteLength(json) > 512) {
						warnOnce("state-size", `setState: state is over 512 bytes and was dropped`);
						return;
					}
					pending = json;
					if (!flushTimer) flush();
				},
				emit(type, data) {
					if (!open || conn.paused()) return;
					if (typeof type !== "string" || !type || type.length > 32) {
						warnOnce("event-type", `emit: type must be a string of 1–32 characters`);
						return;
					}
					const json = data === void 0 ? "null" : JSON.stringify(data);
					if (json === void 0 || byteLength(json) > 256) {
						warnOnce("event-size", `emit: data must be JSON of at most 256 bytes`);
						return;
					}
					const now = performanceNow();
					while (eventTimes.length && now - eventTimes[0] >= 1e3) eventTimes.shift();
					if (eventTimes.length >= 5) {
						warnOnce("event-rate", `emit: more than 5 events a second; extra events are dropped`);
						return;
					}
					eventTimes.push(now);
					conn.send(`{"t":"e","type":${JSON.stringify(type)},"d":${json}}`);
				},
				on: (event, cb) => events.on(event, cb),
				serverNow: () => Date.now() + conn.clockOffset,
				leave() {
					if (!open) return;
					conn.send({ t: "leave" });
					close("left");
				}
			}),
			_flush: flush,
			_close: close,
			_handle(msg) {
				if (!open) return;
				switch (msg.t) {
					case "S":
						for (const [id, d] of Object.entries(msg.p ?? {})) {
							const p = players.get(id);
							if (p) events.emit("state", p, d, msg.time);
						}
						return;
					case "e": {
						const p = players.get(msg.id);
						if (p) events.emit("event", p, msg.type, msg.d ?? null);
						return;
					}
					case "join": {
						const p = freezePlayer(msg.player);
						players.set(p.id, p);
						events.emit("join", p);
						return;
					}
					case "leave": {
						const p = players.get(String(msg.player?.id));
						if (!p) return;
						players.delete(p.id);
						events.emit("leave", p);
						return;
					}
					case "alone":
						alone = !!msg.value;
						if (!alone) flush();
						return;
					case "idle":
						events.emit("idle-warning", msg.in);
						return;
				}
			}
		};
	}
	var performanceNow = () => globalThis.performance ? performance.now() : Date.now();
	// packages/multiplayer/src/local-relay.js
	var MAX_FRAME_BYTES = 1024;
	var MAX_STATES_PER_SECOND = 20;
	var MAX_WATCHERS = 50;
	var LOBBY_DEBOUNCE_MS = 1e3;
	var randomId = () => Math.random().toString(36).slice(2, 10).padEnd(8, "0");
	/** Keeps at most `limit` timestamps in the last second; returns false when over the limit. */
	function allow(times, limit, now) {
		while (times.length && now - times[0] >= 1e3) times.shift();
		if (times.length >= limit) return false;
		times.push(now);
		return true;
	}
	function createRelay({ idleMs = IDLE_MS, latency = 40 } = {}) {
		const conns = /* @__PURE__ */ new Set();
		let offline = false;
		let lastLobbyOnline = 0;
		let lastLobbyAt = -1e400;
		const now = () => Date.now();
		const players = () => [...conns].filter((c) => c.player);
		const online = () => players().length;
		const publicPlayer = (p) => ({
			id: p.id,
			slot: p.slot,
			name: p.name
		});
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
					if (c.player.alone && !alone) c.player.lastActive = now();
					c.player.alone = alone;
					send(c, {
						t: "alone",
						value: alone
					});
				}
			}
		};
		function removePlayer(conn, kickReason) {
			const p = conn.player;
			if (!p) return;
			conn.player = null;
			conn.seen.clear();
			if (kickReason) send(conn, {
				t: "kick",
				reason: kickReason
			});
			for (const c of players()) {
				c.seen.delete(p.id);
				send(c, {
					t: "leave",
					player: publicPlayer(p)
				});
			}
			setAlone();
		}
		function join(conn, rawName) {
			if (conn.player) return;
			const name = cleanName(rawName);
			if (name === null) return send(conn, {
				t: "error",
				code: "invalid-name"
			});
			const others = players();
			if (others.length >= 4) return send(conn, {
				t: "error",
				code: "full"
			});
			const used = new Set(others.map((c) => c.player.slot));
			const slot = [
				0,
				1,
				2,
				3
			].find((s) => !used.has(s));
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
				eventTimes: []
			};
			send(conn, {
				t: "joined",
				self: publicPlayer(conn.player),
				players: others.map((c) => publicPlayer(c.player)),
				online: others.length + 1
			});
			for (const c of others) send(c, {
				t: "join",
				player: publicPlayer(conn.player)
			});
			setAlone();
		}
		function receive(conn, text) {
			if (!conn.open) return;
			if (typeof text !== "string" || byteLength(text) > MAX_FRAME_BYTES) return drop(conn);
			let msg;
			try {
				msg = JSON.parse(text);
			} catch {
				return drop(conn);
			}
			const p = conn.player;
			const t = now();
			switch (msg?.t) {
				case "ping": return send(conn, {
					t: "pong",
					time: t,
					at: msg.at
				});
				case "join": return join(conn, msg.name);
				case "leave": return removePlayer(conn);
				case "s": {
					if (!p || !allow(p.stateTimes, MAX_STATES_PER_SECOND, t)) return;
					const json = JSON.stringify(msg.d ?? null);
					if (byteLength(json) > 512 || json === p.state) return;
					p.state = json;
					p.version++;
					p.lastActive = t;
					p.warned = false;
					return;
				}
				case "e": {
					if (!p || !allow(p.eventTimes, 5, t)) return;
					if (typeof msg.type !== "string" || !msg.type || msg.type.length > 32) return;
					const d = msg.d ?? null;
					if (byteLength(JSON.stringify(d)) > 256) return;
					p.lastActive = t;
					p.warned = false;
					for (const c of players()) if (c !== conn) send(c, {
						t: "e",
						id: p.id,
						type: msg.type,
						d
					});
					return;
				}
			}
		}
		function tick() {
			const t = now();
			const ps = players();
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
				if (any) send(c, {
					t: "S",
					time: t,
					p
				});
			}
			if (ps.length >= 2) for (const c of ps) {
				const idle = t - c.player.lastActive;
				if (idle >= idleMs) removePlayer(c, "idle");
				else if (idle >= idleMs - 3e4 && !c.player.warned) {
					c.player.warned = true;
					send(c, {
						t: "idle",
						in: Math.ceil((idleMs - idle) / 1e3)
					});
				}
			}
			const n = online();
			if (n !== lastLobbyOnline && t - lastLobbyAt >= LOBBY_DEBOUNCE_MS) {
				lastLobbyOnline = n;
				lastLobbyAt = t;
				for (const c of conns) send(c, {
					t: "lobby",
					online: n
				});
			}
		}
		const timer = setInterval(tick, 1e3 / 15);
		return {
			/** A WebSocket-like client connection. `bot` marks connections that idleWarning() leaves alone. */
			connect({ bot = false } = {}) {
				const client = {
					readyState: 0,
					onopen: null,
					onmessage: null,
					onclose: null,
					onerror: null
				};
				const conn = {
					client,
					bot,
					open: true,
					player: null,
					seen: /* @__PURE__ */ new Map()
				};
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
						client.onclose?.({ code: 1e3 });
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
					send(conn, {
						t: "hello",
						online: online(),
						max: 4,
						time: now()
					});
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
					c.player.lastActive = Math.min(c.player.lastActive, now() - (idleMs - 3e4));
					c.player.warned = false;
				}
			},
			get online() {
				return online();
			},
			dispose() {
				clearInterval(timer);
				for (const c of [...conns]) drop(c);
			}
		};
	}
	// packages/multiplayer/src/local.js
	var BOT_NAMES = [
		"Kensington",
		"Leslieville",
		"Ossington",
		"Riverdale",
		"Cabbagetown",
		"Parkdale",
		"Junction",
		"Yorkville"
	];
	var rand = (a, b) => a + Math.random() * (b - a);
	var defaultBotState = ({ x, z, heading }) => ({
		x: +x.toFixed(2),
		y: 0,
		z: +z.toFixed(2),
		heading: +heading.toFixed(3)
	});
	function createBot(relay, index, opts) {
		const name = BOT_NAMES[index % BOT_NAMES.length] + (index >= BOT_NAMES.length ? ` ${Math.floor(index / BOT_NAMES.length) + 1}` : "");
		const { x: cx, z: cz, radius } = opts.area;
		const pose = {
			x: cx + rand(-radius, radius) / 2,
			z: cz + rand(-radius, radius) / 2,
			heading: rand(0, Math.PI * 2),
			speed: 0,
			t: 0,
			index
		};
		let target = {
			x: cx,
			z: cz
		};
		let session = null;
		let lobby = null;
		let wantsIn = true;
		let idle = false;
		let joining = false;
		let stepTimer = 0;
		let lifeTimer = 0;
		let eventTimer = 0;
		const pickTarget = () => {
			const a = rand(0, Math.PI * 2);
			const r = Math.sqrt(Math.random()) * radius;
			target = {
				x: cx + Math.cos(a) * r,
				z: cz + Math.sin(a) * r
			};
		};
		const tryJoin = () => {
			if (!wantsIn || session || joining || !lobby) return;
			joining = true;
			lobby.join({ name }).then((s) => {
				session = s;
				idle = false;
				s.on("idle-warning", () => {
					if (Math.random() < .5) idle = false;
				});
				s.on("close", () => {
					session = null;
					clearInterval(stepTimer);
					clearTimeout(eventTimer);
				});
				const dt = 1 / 15;
				stepTimer = setInterval(() => {
					if (idle) return;
					const dx = target.x - pose.x;
					const dz = target.z - pose.z;
					if (Math.hypot(dx, dz) < 1) pickTarget();
					pose.speed = 4;
					const want = Math.atan2(dx, dz);
					const diff = Math.atan2(Math.sin(want - pose.heading), Math.cos(want - pose.heading));
					pose.heading += Math.max(-2 * dt, Math.min(2 * dt, diff));
					pose.x += Math.sin(pose.heading) * pose.speed * dt;
					pose.z += Math.cos(pose.heading) * pose.speed * dt;
					pose.t += dt;
					s.setState(opts.botState({ ...pose }));
				}, 1e3 / 15);
				const scheduleEvent = () => {
					if (!opts.botEvents.length) return;
					eventTimer = setTimeout(() => {
						if (!idle) s.emit(opts.botEvents[Math.floor(Math.random() * opts.botEvents.length)]);
						scheduleEvent();
					}, rand(1e4, 3e4));
				};
				scheduleEvent();
			}).catch(() => {}).finally(() => {
				joining = false;
			});
		};
		const live = () => {
			lifeTimer = setTimeout(() => {
				if (!opts.lifecycle) return;
				const roll = Math.random();
				if (session && roll < .25) idle = true;
				else if (session && roll < .6) {
					wantsIn = false;
					session.leave();
					setTimeout(() => {
						wantsIn = true;
						tryJoin();
					}, rand(15e3, 45e3));
				}
				live();
			}, rand(45e3, 12e4));
		};
		const connector = createConnector({
			connect: () => relay.connect({ bot: true }),
			onLobby: (l) => {
				lobby = l;
				tryJoin();
			},
			rememberName: false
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
			}
		};
	}
	/**
	* Starts an in-memory room with `bots` bots and connects the visitor to it. `onLobby` is called
	* exactly like the page calls the scene's onMultiplayerReady: with a Lobby, or null while offline or full.
	*/
	function createLocalLobby({ bots = 3, onLobby, idleSeconds = IDLE_MS / 1e3, latency = 40, area = {
		x: 0,
		z: 0,
		radius: 40
	}, botState = defaultBotState, botEvents = [], lifecycle = true } = {}) {
		if (typeof onLobby !== "function") throw new TypeError("createLocalLobby: onLobby(lobby | null) is required");
		const relay = createRelay({
			idleMs: idleSeconds * 1e3,
			latency
		});
		const opts = {
			area,
			botState,
			botEvents,
			lifecycle
		};
		const botList = [];
		let nextBot = 0;
		const addBot = () => {
			const bot = createBot(relay, nextBot++, opts);
			botList.push(bot);
			return bot.name;
		};
		for (let i = 0; i < bots; i++) addBot();
		const visitor = createConnector({
			connect: () => relay.connect(),
			onLobby
		});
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
				const missing = 4 - relay.online - botList.filter((b) => !b.joined).length;
				for (let i = 0; i < missing; i++) addBot();
			},
			/** Simulates the server going away (true) or coming back (false). */
			setOffline: (value) => relay.setOffline(value),
			/** The visitor gets the idle warning now, and is removed 30 s later unless active. Needs another player in the room. */
			idleWarning: () => relay.idleWarning(),
			/** Like the page: stop sending while the scene is paused. */
			setPaused: (paused) => visitor.setPaused(paused),
			get bots() {
				return botList.map((b) => ({
					name: b.name,
					joined: b.joined
				}));
			},
			get online() {
				return relay.online;
			},
			dispose() {
				visitor.close();
				for (const b of botList.splice(0)) b.dispose();
				relay.dispose();
			}
		};
	}
	exports.MultiplayerError = MultiplayerError;
	exports.createLocalLobby = createLocalLobby;
	return exports;
})({});
