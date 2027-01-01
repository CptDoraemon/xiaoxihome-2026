# XiaoxiHome 2026

Rebuild of Xiaoxi Yu's portfolio, live at https://xiaoxihome.com. It's a one-page site: a hero with a Three.js scene, connect links, and a work-experience timeline. Design references are in `mocks/`.

## Principles
- **Keep dependencies minimal.** Vite is the only dependency. Do not add frameworks, template engines, CSS preprocessors, UI libraries or CDNs without asking first. Use vanilla JS and plain CSS.
- **SEO-first.** All content is rendered into static HTML at build time. Never render content on the client from JSON. JS only adds enhancements, and the page must read correctly with JS disabled.
- **Content lives in data, not markup.** Edit `src/data/*.json` to change copy, links or experience entries. Change templates only when the structure changes.

## Global Action · shared engine
- For every future Global Action performance and stress test, use integrated graphics for acceptance. **720p Performance must sustain 60 fps. 720p Balanced must sustain at least 30 fps and should target 60 fps. 1080p High prioritizes image quality.** Investigate regressions even above the floor. These targets do not cap frame rates.
- On this Windows machine run `node packages/scene/check-intel.mjs .handoff-tmp/equinox-three.mjs bots long performance` and repeat without `performance` for Balanced. Use the local Three.js r160 module. Verify the actual WebGL renderer, report settings, frame times and slow runs, and keep discrete GPU runs separate. If integrated graphics cannot be verified, explicitly report the test as unverified. See [the performance test procedure](plans/global-action.md#集显性能测试).
- Put every reusable gameplay, simulation, rendering and UI feature in the shared engine under `packages/scene/src/global/`. When adding a map, first generalize reusable code from existing maps. Avoid copying a gameplay loop, branching on a map ID in the engine, or importing an optional map into a shared module.
- Maps supply data, assets, spawn sites, tuning and genuinely unique events or policies through the interfaces in [the map guide](plans/global-action.md). Register maps in the catalog. Keep the game and optional maps lazy. Preserve other maps' rules and verify the shared change on both Conquest and training.

## Commands
- `npm run dev`: Vite dev server. It re-renders the HTML on every request and fully reloads on data or template edits.
- `npm run build`: production build into `docs/` (regenerates `packages/multiplayer/handoff/` first).
- `npm run build:multiplayer`: only the multiplayer package checks and its handoff folder.
- `npm run preview`: serves the built `docs/` locally.

## Publish flow (no CI)
1. Edit the source.
2. Run `npm run build`.
3. Commit the source **and** `docs/`, then push to `main`.

GitHub Pages serves from `main` → `/docs` (Settings → Pages → Deploy from a branch). `docs/` is generated output: never edit it by hand, and always rebuild before committing.

## Structure
```
index.html              HTML shell; <!--ssg:head--> and <!--ssg:body--> are filled at build time
vite.config.js          static-content plugin: renders templates with data, emits sitemap.xml
src/data/site.json      name, SEO meta, nav, connect links, scene URL
src/data/experience.json  experience timeline, newest first (one object per entry)
src/templates/page.mjs  renderPage({ site, experience }) -> { head, body }
src/templates/html.mjs  html`` tagged template (escapes interpolations), raw() to opt out
src/templates/icons.mjs inline SVG icons: icon(name, class?)
src/js/                 client enhancements: nav.js (header hidden over the hero, mobile menu, scroll spy),
                        hero.js (Explore My City / Back to intro), gallery.js,
                        lightbox.js (shared <dialog> viewer), scene-loader.js, multiplayer-loader.js; main.js is the entry
src/css/                main.css @imports tokens, base, then one file per section (Vite bundles them)
public/                 copied as-is: CNAME, .nojekyll, robots.txt, favicon, fonts/ (DM Sans, DM Mono), images/work/<slug>/
packages/multiplayer/   xh-multiplayer client package (plans/multiplayer.md): src/, types.d.ts (the interface),
                        docs/guide.md, examples/, CHANGELOG.md; handoff/ is generated (never edit by hand)
docs/                   build output (committed, served by GitHub Pages)
mocks/                  design references (not deployed)
```

## Conventions
- **Templates:** always use the `html` tag so values are escaped. Use `raw()` only for trusted strings such as JSON-LD. Conditionals use `cond && html\`...\``, since `false`/`null` render nothing.
- **Experience entry fields:** `slug` (also the anchor id), `year`, `title`, `kind` (`work` → briefcase icon, `personal` → code icon), `role`, `org` (or null), `links[]` (`{ label: "GitHub"|"Demo", href }`), `summary` (optional lead paragraph), `highlights[]`, `tags[]`, `frame` (two gradient colours for the gallery frame), `images[]` (each `{ src, width, height, alt, bleed? }`; `bleed: true` fills the frame with no browser chrome).
- **Images:** put them in `public/images/work/<slug>/` and reference them by absolute URL (`/images/work/<slug>/01-name.webp`). Prefer WebP/AVIF, always write meaningful `alt` text (it is also the lightbox caption), and give width/height to avoid layout shift. The framed view crops to the top of the screenshot; the lightbox shows it whole. Screenshots came from the previous site (xiaoxihome.com, Next.js build).
- **JS modules:** each feature exports an `init*` function and must do nothing if its markup is missing.
- **CSS:** use design tokens from `src/css/tokens.css` and BEM-ish class names (`block__element--modifier`). Fonts are self-hosted woff2 in `public/fonts/`.
- **Accessibility:** use semantic landmarks, a single `h1` (the name), visible focus styles, and respect `prefers-reduced-motion`.

## Toronto and Niagara preview rebuild
- After compaction, also read `plans/scene-checkpoint.md` if present. Check its timestamp, branch and commit against Git. The reviewed handover in `plans/scene-rebuild.md` and current working tree take precedence over stale snapshots.
- For scene rebuild work, read `plans/scene-rebuild.md` first, including the resume note and latest milestone log. Check the current Git status and recent commits before continuing in `packages/scene/`. Keep the original scene as the default and do not publish preview work.
- Keep the handover on disk throughout the task. Follow the checkpoint procedure in `plans/scene-rebuild.md` after each meaningful change or verification batch, before large captures or logs, and before compaction. Aim to have it current by 30% context used, leaving room before the 40% compaction target. When usage is unavailable, rely on these work checkpoints.

## Three.js scene (built outside this project)
- **The interface lives in `plans/3d-scene-interface.md`:** the current contract, the requested additions with their status, and a change log. Update it whenever the scene file or the page's use of it changes.
- The scene script is `public/scene/toronto-202612135.js`, served as-is (not bundled). **Never edit it**: it is maintained separately. If the page needs more control, propose an interface change to the user instead.
- `site.json` → `scene.src` points at it (`/scene/toronto-202612135.js`); `scene.preconnect` lists the CDNs it imports from (three.js on jsDelivr). Set `src` to `null` to show the placeholder instead.
- **Contract:** the CDN file is a classic script (not an ES module) that defines the global `xiaoxihomeToronto`. We call `xiaoxihomeToronto.init('3d-scene-container', options)` (options from `site.json` → `scene.options`, plus `onFullscreenChange`) and it renders into `<div id="3d-scene-container">`. The id starts with a digit, so style it through its `.hero__scene` class (a CSS `#3d…` selector would need escaping).
- `src/js/scene-loader.js` imports it after first paint (idle callback) and skips it when the visitor prefers reduced motion. A `preconnect` to the CDN origin is added automatically.
- `init` resolves to `{ pause(), resume(), paused, dispose() }`. The page auto-pauses the scene when it is off screen or the tab is hidden, and the hero's pause button is a separate manual pause.
- The scene injects its own stylesheet (`.xht { position: relative }`), so our container rule is `.hero .hero__scene` (higher specificity). The scene fills the whole first screen (`.hero` is `height: 100svh`: svh, never dvh, so mobile address-bar changes don't resize the scene), with the text layered above it (`pointer-events: none` except on links and buttons). It also loads the Archivo font from Google Fonts and adds an `<h1>` inside its on-screen controls (HUD). Fullscreen is the scene's own control (requested; see the interface doc). The page header stays hidden while the hero is on screen, so it never covers the scene's controls. Visitors who prefer reduced motion get the scene started paused.
- The scene draws its own loading screen. Its pictures are `public/scene/loader-wide.webp` (1672×941) and `loader-tall.webp` (894×1759), passed via `scene.options.loader` and preloaded in `<head>` by orientation. Don't add a page-side spinner over the container.
- While `scene.src` is `null`, a "Three.js scene placeholder" graphic renders in its place (as in the mock).

## Multiplayer
- Plan, protocol and decisions: `plans/multiplayer.md`. The relay lives in `/c/dev/blog-2025` (`XiaoxiHome.Api` → `RealtimeController`, `Realtime/`).
- `site.json` → `multiplayer.url` (`null` turns it off). The page connects only if the scene's handle has `onMultiplayerReady`; in dev, `?multiplayer=local` uses in-memory bots.
- Any change to `packages/multiplayer/types.d.ts` bumps the package version, adds a `CHANGELOG.md` entry and a line in `plans/3d-scene-interface.md`. The build refuses to regenerate `handoff/` otherwise.

## SEO checklist (keep intact)
Lighthouse (mobile): SEO, accessibility and best practices all 100. Keep: `<title>`, meta description, canonical URL, Open Graph and Twitter tags, Person JSON-LD (its `sameAs` comes from `site.links`), `sitemap.xml` (generated), `robots.txt`, `lang` attribute, and a correct heading hierarchy. `ogImage` in `site.json` is still to be added (1200×630).

## Status
- Done: the page matches `mocks/` on desktop and mobile; content and screenshots ported from the old site; galleries with a lightbox; mobile menu; scroll spy; self-hosted fonts.
- To do: set `scene.src` once the scene is on its CDN; add `ogImage` (1200×630); optionally convert JPEG screenshots to WebP/AVIF.
