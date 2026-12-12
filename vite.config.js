import { defineConfig } from 'vite';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { renderPage } from './src/templates/page.mjs';

const DATA_DIR = path.resolve('src/data');
const TEMPLATES_DIR = path.resolve('src/templates');

const readJson = async (name) => JSON.parse(await readFile(path.join(DATA_DIR, name), 'utf8'));
const loadData = async () => ({ site: await readJson('site.json'), experience: await readJson('experience.json') });

// Renders src/data/*.json through src/templates/ into index.html at build time (and on each request
// in dev), so every word of content is in the static HTML for crawlers.
function staticContent() {
  let server;
  return {
    name: 'static-content',

    configureServer(s) {
      server = s;
      // Data and templates aren't part of the client module graph, so reload the page ourselves.
      s.watcher.on('change', (file) => {
        const f = path.resolve(file);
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
        const { head, body } = render(await loadData());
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

export default defineConfig({
  plugins: [staticContent()],
  build: {
    // GitHub Pages serves the committed docs/ folder on main (Settings → Pages → Deploy from branch → /docs).
    outDir: 'docs',
    emptyOutDir: true,
  },
  server: {
    watch: { ignored: ['**/docs/**', '**/mocks/**'] },
  },
});
