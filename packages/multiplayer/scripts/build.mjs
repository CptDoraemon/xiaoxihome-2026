// Builds the scene developer's handoff folder (packages/multiplayer/handoff/) from the package sources.
// Run by `npm run build:multiplayer`, by `npm run build` before the site, and by the dev server on
// save (in a child process, so every run imports fresh code). Checks first and fails instead of
// writing a stale folder: the version has a changelog entry, the exports match types.d.ts, and the
// example runs against the local lobby without errors.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { build } from 'vite';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'handoff');
const TMP = path.join(ROOT, '.handoff-tmp');
const p = (...parts) => path.join(ROOT, ...parts);
const read = (file) => readFile(p(file), 'utf8').then((s) => s.replace(/\r\n/g, '\n'));

class BuildError extends Error {}
const fail = (msg) => {
  throw new BuildError(msg);
};

async function checkChangelog(version) {
  const changelog = await read('CHANGELOG.md');
  const m = changelog.match(new RegExp(`^## ${version.replace(/\./g, '\\.')}(?: \\((\\d{4}-\\d{2}-\\d{2})\\))?`, 'm'));
  if (!m) fail(`CHANGELOG.md has no "## ${version}" entry (package.json version). Add one before building.`);
  if (!m[1]) fail(`CHANGELOG.md: write the release date as "## ${version} (YYYY-MM-DD)".`);
  return { changelog, date: m[1] };
}

async function checkExports(types) {
  const declared = new Set([...types.matchAll(/^export declare (?:function|class) (\w+)/gm)].map((m) => m[1]));
  const index = await import(pathToFileURL(p('src/index.js')).href);
  const actual = new Set(Object.keys(index));
  const missing = [...declared].filter((n) => !actual.has(n));
  const undeclared = [...actual].filter((n) => !declared.has(n));
  if (missing.length || undeclared.length) {
    fail(
      'src/index.js exports and types.d.ts disagree.' +
        (missing.length ? ` Declared but not exported: ${missing.join(', ')}.` : '') +
        (undeclared.length ? ` Exported but not declared: ${undeclared.join(', ')}.` : ''),
    );
  }
  const globalBlock = types.match(/const xhMultiplayerLocal: \{([\s\S]*?)\};/);
  if (!globalBlock) fail('types.d.ts: the global xhMultiplayerLocal declaration is missing.');
  const globalKeys = [...globalBlock[1].matchAll(/^\s*(\w+):/gm)].map((m) => m[1]).sort();
  const local = Object.keys(await import(pathToFileURL(p('src/local-entry.js')).href)).sort();
  if (globalKeys.join() !== local.join()) {
    fail(`src/local-entry.js exports (${local.join(', ')}) don't match xhMultiplayerLocal in types.d.ts (${globalKeys.join(', ')}).`);
  }
}

async function bundleLocal(dir) {
  await build({
    configFile: false,
    logLevel: 'warn',
    build: {
      outDir: dir,
      emptyOutDir: false,
      minify: false,
      lib: {
        entry: p('src/local-entry.js'),
        name: 'xhMultiplayerLocal',
        formats: ['iife'],
        fileName: () => 'xh-multiplayer-local.js',
      },
    },
  });
  const code = (await readFile(path.join(dir, 'xh-multiplayer-local.js'), 'utf8')).replace(/^(var|const|let) xhMultiplayerLocal =/m, 'var xhMultiplayerLocal =');
  return { code };
}

// Runs the built bundle plus the example in a sandbox for a few seconds, with a fake `world`
// that accepts the prompt, and checks that remote avatars appear and move.
async function checkExample(bundleCode, exampleCode, seconds = 3) {
  const errors = [];
  const consoleProxy = {
    log() {},
    info() {},
    warn: (...a) => errors.push(`console.warn: ${a.join(' ')}`),
    error: (...a) => errors.push(`console.error: ${a.map((x) => (x instanceof Error ? x.stack : x)).join(' ')}`),
  };
  const context = vm.createContext({
    console: consoleProxy,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    performance,
    TextEncoder,
    Intl,
  });
  const onUncaught = (err) => errors.push(`uncaught: ${err?.stack ?? err}`);
  process.on('uncaughtException', onUncaught);
  process.on('unhandledRejection', onUncaught);
  try {
    vm.runInContext(bundleCode, context, { filename: 'xh-multiplayer-local.js' });
    vm.runInContext(exampleCode, context, { filename: 'example-scene-usage.js' });
    const world = {
      avatars: new Map(),
      poses: 0,
      t: 0,
      prompts: 0,
      localState() {
        this.t += 1;
        return { x: +Math.sin(this.t / 30).toFixed(2), y: 0, z: 0, heading: 0 };
      },
      showPrompt({ online, max, onAccept }) {
        this.prompts++;
        if (typeof online !== 'number' || max !== 4) errors.push(`showPrompt got online=${online}, max=${max}`);
        onAccept('Example  Tester​');
      },
      hidePrompt() {},
      addAvatar(player) {
        if (typeof player.name !== 'string' || ![0, 1, 2, 3].includes(player.slot)) errors.push('addAvatar: bad player');
        this.avatars.set(player.id, null);
      },
      setAvatarPose(id, state) {
        if (!this.avatars.has(id)) errors.push('setAvatarPose for an unknown avatar');
        if (!Number.isFinite(state?.x) || !Number.isFinite(state?.z)) errors.push(`setAvatarPose: bad state ${JSON.stringify(state)}`);
        this.avatars.set(id, state);
        this.poses++;
      },
      removeAvatar(id) {
        this.avatars.delete(id);
      },
      showIdleWarning() {},
      hideIdleWarning() {},
    };
    context.world = world;
    const result = await vm.runInContext(
      `(async () => {
        const mp = attachMultiplayer(world);
        const local = xhMultiplayerLocal.createLocalLobby({ bots: 2, latency: 10, lifecycle: false, onLobby: mp.onMultiplayerReady });
        const frames = setInterval(() => mp.frame(), 16);
        await new Promise((r) => setTimeout(r, ${seconds * 1000}));
        const joinedAs = mp.session && mp.session.self.name;
        mp.leave();
        clearInterval(frames);
        local.dispose();
        await new Promise((r) => setTimeout(r, 100));
        return { joinedAs, remaining: world.avatars.size };
      })()`,
      context,
    );
    if (world.prompts < 1) errors.push('the prompt was never shown');
    if (result.joinedAs !== 'Example Tester') errors.push(`expected to join as "Example Tester", got ${JSON.stringify(result.joinedAs)}`);
    if (world.poses < 10) errors.push(`remote avatars barely moved (${world.poses} poses in ${seconds}s)`);
    if (result.remaining !== 0) errors.push(`${result.remaining} avatars left after leave()`);
  } finally {
    process.off('uncaughtException', onUncaught);
    process.off('unhandledRejection', onUncaught);
  }
  if (errors.length) {
    const counts = new Map();
    for (const e of errors) counts.set(e, (counts.get(e) ?? 0) + 1);
    const lines = [...counts].map(([e, n]) => (n > 1 ? `${e} (×${n})` : e));
    fail(`examples/scene-usage.js failed against the local lobby:\n  ${lines.join('\n  ')}`);
  }
}

const banner = (what) => `<!-- Generated by packages/multiplayer/scripts/build.mjs from ${what}. Don't edit by hand. -->\n\n`;

function handoffMd({ version, date, guide, types, example, changelog }) {
  const changes = changelog.replace(/^# Changelog\n+(?:(?!^## )[\s\S])*/m, '');
  return `${banner('docs/guide.md, types.d.ts, examples/scene-usage.js and CHANGELOG.md')}# xh-multiplayer ${version}: scene handoff

Released ${date}. Everything the Toronto scene needs to support multiplayer. The scene never imports
the package: it implements \`onMultiplayerReady\` on its handle and talks to the \`Lobby\` and
\`Session\` objects it receives.

${guide.trim()}

## Interface

From \`xh-multiplayer.d.ts\` (the same file). In plain JS, get editor hints with
\`/** @type {import('./xh-multiplayer').Lobby} */\`.

\`\`\`ts
${types.trim()}
\`\`\`

## Complete example

From \`example-scene-usage.js\` (the same file). The build runs it against the local lobby, so it works
with this version.

\`\`\`js
${example.trim()}
\`\`\`

## Changelog

${changes.trim()}
`;
}

function readmeMd({ version, date }) {
  return `${banner('packages/multiplayer')}# xh-multiplayer handoff · ${version} (${date})

Multiplayer for the Toronto scene: up to 4 visitors in one room. This folder is self-contained; it
links to nothing outside itself.

**Start with \`HANDOFF.md\`:** how it works, the rules, the full interface and an example.

| File | What it's for |
|------|---------------|
| \`HANDOFF.md\` | The full API document: flow, rules, interface, example, changelog |
| \`xh-multiplayer.d.ts\` | Types for editor hints (\`/** @type {import('./xh-multiplayer').Session} */\`) |
| \`xh-multiplayer-local.js\` | Classic script: \`xhMultiplayerLocal.createLocalLobby({ bots: 3, onLobby })\`, an in-memory room with bots |
| \`test-page.html\` | Loads your scene file and the bots, with buttons for "server offline", "room full" and "idle warning" |
| \`example-scene-usage.js\` | Prompt → join → send state → draw others with name tags → idle → leave |
| \`VERSION\` | The package version |

## Try the bots in 1 minute

1. Copy your scene file (e.g. \`toronto-202612135.js\`) into this folder.
2. Serve the folder over http, e.g. \`npx serve .\` or \`python -m http.server 8000\`.
3. Open \`test-page.html?scene=toronto-202612135.js&autoload\` (add \`&idle=60\` for a 1-minute idle timeout).

Your scene needs \`onMultiplayerReady(lobby)\` on the handle that \`init()\` resolves to. Until it has
one, the test page says so and the bots run on their own.
`;
}

export async function buildHandoff() {
  const pkg = JSON.parse(await read('package.json'));
  const version = pkg.version;
  const { changelog, date } = await checkChangelog(version);
  const types = await read('types.d.ts');
  await checkExports(types);

  // Everything is generated and checked in memory first; handoff/ is only touched once all passed.
  await rm(TMP, { recursive: true, force: true });
  let bundle;
  try {
    bundle = await bundleLocal(TMP);
  } finally {
    await rm(TMP, { recursive: true, force: true });
  }
  const example = await read('examples/scene-usage.js');
  await checkExample(bundle.code, example);

  const guide = await read('docs/guide.md');
  const files = {
    'README.md': readmeMd({ version, date }),
    'HANDOFF.md': handoffMd({ version, date, guide, types, example, changelog }),
    'xh-multiplayer.d.ts': types,
    'xh-multiplayer-local.js': bundle.code,
    'test-page.html': await read('scripts/test-page.html'),
    'example-scene-usage.js': example,
    VERSION: `${version}
`,
  };
  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });
  for (const [name, content] of Object.entries(files)) await writeFile(path.join(OUT, name), content);
  return { version };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const started = Date.now();
  buildHandoff()
    .then(({ version }) => {
      console.log(`xh-multiplayer ${version}: handoff/ regenerated in ${((Date.now() - started) / 1000).toFixed(1)}s`);
      process.exit(0);
    })
    .catch((err) => {
      console.error(`xh-multiplayer: handoff NOT regenerated.\n${err instanceof BuildError ? err.message : err.stack}`);
      process.exit(1);
    });
}
