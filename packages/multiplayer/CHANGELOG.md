# Changelog

Every version in `package.json` needs an entry here (the build checks). Any change to `types.d.ts`
bumps the version: a breaking change bumps the major number.

## 1.0.0 (2026-12-12)

- First version: `Lobby`, `Session` and `Player`, delivered through the scene's
  `onMultiplayerReady(lobby | null)`.
- `createLocalLobby({ bots })`: an in-memory room with named, wandering bots, for building the scene
  without a server.
