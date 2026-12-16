import { defineConfig } from 'vite';
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { renderPage } from './src/templates/page.mjs';
import { compileScene } from './packages/scene/build.mjs';
import { readdir } from 'node:fs/promises';

const DATA_DIR = path.resolve('src/data');
const TEMPLATES_DIR = path.resolve('src/templates');
const MULTIPLAYER_DIR = path.resolve('packages/multiplayer');

const readJson = async (name) => JSON.parse(await readFile(path.join(DATA_DIR, name), 'utf8'));
const loadData = async () => ({ site: await readJson('site.json'), experience: await readJson('experience.json') });

// Renders src/data/*.json through src/templates/ into index.html at build time (and on each request
// in dev), so every word of content is in the static HTML for crawlers.
function staticContent() {
  let server;
  let scene;
  return {
    name: 'static-content',
    async buildStart() {
      if (server) return;
      scene = await compileScene();
      this.emitFile({ type: 'asset', fileName: 'scene/' + scene.fileName, source: scene.code });
      // Leave the archived, externally maintained scene in place but never publish it.
      for (const entry of await readdir('public', { recursive: true, withFileTypes: true })) {
        if (!entry.isFile()) continue;
        const file = path.join(entry.parentPath, entry.name);
        const fileName = path.relative('public', file).split(path.sep).join('/');
        if (fileName !== 'scene/toronto-202612135.js') this.emitFile({ type: 'asset', fileName, source: await readFile(file) });
      }
    },

    configureServer(s) {
      server = s;
      s.middlewares.use('/scene/toronto.js', async (_, res, next) => {
        try {
          scene ??= await compileScene();
          res.setHeader('Content-Type', 'text/javascript');
          res.end(scene.code);
        } catch (error) { next(error); }
      });
      // Data and templates aren't part of the client module graph, so reload the page ourselves.
      s.watcher.on('change', (file) => {
        const f = path.resolve(file);
        if (f.startsWith(path.resolve('packages/scene/src'))) {
          scene = null;
          s.ws.send({ type: 'full-reload' });
        }
        if (f.startsWith(DATA_DIR) || f.startsWith(TEMPLATES_DIR)) s.ws.send({ type: 'full-reload' });
      });
    },

    transformIndexHtml: {
      order: 'pre', // run before Vite processes <script>/<link> tags
      async handler(html) {
        // In dev, load templates through Vite so edits are picked up without restarting.
        const render = server
          ? (await server.ssrLoadModule('/src/templates/page.mjs')).renderPage
          : renderPage;
        const data = await loadData();
        if (!server && data.site.scene.src) data.site.scene.src = '/scene/' + scene.fileName;
        const { head, body } = render(data);
        return html.replace('<!--ssg:head-->', head).replace('<!--ssg:body-->', body);
      },
    },

    async generateBundle() {
      const { site } = await loadData();
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site.url}/</loc><lastmod>${today}</lastmod></url>
</urlset>
`,
      });
    },
  };
}

// In dev, regenerates packages/multiplayer/handoff/ when the package sources change (`npm run build`
// does it before the site build). It runs in a child process so each run imports fresh code; a failed
// check is logged and leaves the previous handoff in place.
function multiplayerHandoff() {
  return {
    name: 'multiplayer-handoff',
    apply: 'serve',
    configureServer(s) {
      let timer = 0;
      let running = false;
      let again = false;
      const run = () => {
        if (running) return void (again = true);
        running = true;
        const child = spawn(process.execPath, [path.join(MULTIPLAYER_DIR, 'scripts/build.mjs')], { stdio: ['ignore', 'pipe', 'pipe'] });
        let out = '';
        child.stdout.on('data', (d) => (out += d));
        child.stderr.on('data', (d) => (out += d));
        child.on('close', (code) => {
          s.config.logger[code === 0 ? 'info' : 'error'](out.trim(), { timestamp: true });
          running = false;
          if (again) {
            again = false;
            run();
          }
        });
      };
      s.watcher.add(MULTIPLAYER_DIR);
      s.watcher.on('change', (file) => {
        const f = path.resolve(file);
        if (!f.startsWith(MULTIPLAYER_DIR) || f.startsWith(path.join(MULTIPLAYER_DIR, 'handoff'))) return;
        clearTimeout(timer);
        timer = setTimeout(run, 300);
      });
    },
  };
}

export default defineConfig({
  plugins: [staticContent(), multiplayerHandoff()],
  build: {
    // GitHub Pages serves the committed docs/ folder on main (Settings → Pages → Deploy from branch → /docs).
    outDir: 'docs',
    copyPublicDir: false,
    emptyOutDir: true,
  },
  server: {
    watch: { ignored: ['**/docs/**', '**/mocks/**', '**/packages/multiplayer/handoff/**', '**/.handoff-tmp/**'] },
  },
});
