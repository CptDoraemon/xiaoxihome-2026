# XiaoxiHome 2026

Rebuild of Xiaoxi Yu's portfolio, live at https://xiaoxihome.com. It's a one-page site: a hero with a Three.js scene, connect links, and a work-experience timeline. Design references are in `mocks/`.

## Principles
- **Keep dependencies minimal.** Vite is the only dependency. Do not add frameworks, template engines, CSS preprocessors, UI libraries or CDNs without asking first. Use vanilla JS and plain CSS.
- **SEO-first.** All content is rendered into static HTML at build time. Never render content on the client from JSON. JS only adds enhancements, and the page must read correctly with JS disabled.
- **Content lives in data, not markup.** Edit `src/data/*.json` to change copy, links or experience entries. Change templates only when the structure changes.

## Commands
- `npm run dev`: Vite dev server. It re-renders the HTML on every request and fully reloads on data or template edits.
- `npm run build`: production build into `docs/`.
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
src/js/                 client enhancements: nav.js (sticky header, mobile menu, scroll spy), gallery.js,
                        lightbox.js (shared <dialog> viewer), scene-loader.js; main.js is the entry
src/css/                main.css @imports tokens, base, then one file per section (Vite bundles them)
public/                 copied as-is: CNAME, .nojekyll, robots.txt, favicon, fonts/ (DM Sans, DM Mono), images/work/<slug>/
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

## Three.js scene (built outside this project)
- The scene is hosted on a CDN and its URL goes in `site.json` → `scene.src`. While that is `null`, no scene loads.
- **Contract:** the CDN file is a self-contained ES module that exports `init(elementId)`. It renders into `#hero-scene`.
- `src/js/scene-loader.js` imports it after first paint (idle callback) and skips it when the visitor prefers reduced motion. A `preconnect` to the CDN origin is added automatically.
- `init` may return (or resolve to) `{ pause(), resume() }`; the hero's pause button calls them. Fullscreen calls `requestFullscreen()` on `#hero-scene`, so the scene should handle resizing. Visitors who prefer reduced motion get the scene started paused.
- While `scene.src` is `null`, a "Three.js scene placeholder" graphic renders in its place (as in the mock).

## SEO checklist (keep intact)
Lighthouse (mobile): SEO, accessibility and best practices all 100. Keep: `<title>`, meta description, canonical URL, Open Graph and Twitter tags, Person JSON-LD (its `sameAs` comes from `site.links`), `sitemap.xml` (generated), `robots.txt`, `lang` attribute, and a correct heading hierarchy. `ogImage` in `site.json` is still to be added (1200×630).

## Status
- Done: the page matches `mocks/` on desktop and mobile; content and screenshots ported from the old site; galleries with a lightbox; mobile menu; scroll spy; self-hosted fonts.
- To do: set `scene.src` once the scene is on its CDN; add `ogImage` (1200×630); optionally convert JPEG screenshots to WebP/AVIF.
