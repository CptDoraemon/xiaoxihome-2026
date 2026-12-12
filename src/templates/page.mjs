// Renders the page's <head> metadata and <body> from src/data/. Injected into index.html by the
// static-content plugin in vite.config.js. Markup must be complete without JS; src/js/ only enhances it.
import { html, raw } from './html.mjs';

// ---------- head ----------

function personJsonLd(site) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    url: `${site.url}/`,
    jobTitle: site.role,
    address: { '@type': 'PostalAddress', addressLocality: site.location.city, addressCountry: site.location.country },
    sameAs: site.links.map((l) => l.href),
  };
  // Escape "<" so the JSON can never close the <script> element.
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

const head = (site) => {
  const canonical = `${site.url}/`;
  const sceneOrigin = site.scene.src && new URL(site.scene.src).origin;
  return html`<title>${site.title}</title>
<meta name="description" content="${site.description}">
<link rel="canonical" href="${canonical}">
<meta name="theme-color" content="${site.themeColor}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.siteName}">
<meta property="og:url" content="${canonical}">
<meta property="og:title" content="${site.title}">
<meta property="og:description" content="${site.description}">
${site.ogImage && html`<meta property="og:image" content="${site.url}${site.ogImage}">`}
<meta name="twitter:card" content="summary_large_image">
${sceneOrigin && html`<link rel="preconnect" href="${sceneOrigin}" crossorigin>`}
<script type="application/ld+json">${raw(personJsonLd(site))}</script>`;
};

// ---------- body ----------

const header = (site) => html`
<header class="site-header">
  <a class="logo" href="#top" aria-label="${site.name}, home">${site.initials}<span class="dot">.</span></a>
  <nav aria-label="Primary">
    <ul>${site.nav.map((item) => html`<li><a href="${item.href}">${item.label}</a></li>`)}</ul>
  </nav>
</header>`;

const hero = (site) => html`
<section class="hero" id="top">
  <div class="hero__text">
    <p class="hero__greeting">Hi, I’m</p>
    <h1 class="hero__name">${site.name}<span class="dot">.</span></h1>
    <p class="hero__role">${site.role}</p>
    <p class="hero__location">${site.location.city}, ${site.location.country}</p>
  </div>
  <!-- Three.js scene mounts here (src/js/scene-loader.js). Decorative, so hidden from assistive tech. -->
  <div id="hero-scene" class="hero__scene" aria-hidden="true" ${site.scene.src && html`data-scene-src="${site.scene.src}"`}></div>
  <p class="hero__scroll">Scroll to explore</p>
</section>`;

const connect = (site) => html`
<section class="connect" id="connect" aria-label="Connect">
  <ul class="connect__list">
    ${site.links.map((link) => html`
    <li>
      <a class="connect__card connect__card--${link.id}" href="${link.href}" target="_blank" rel="noopener me">
        <span class="connect__label">${link.label}</span>
        <span class="connect__sub">${link.sub}</span>
      </a>
    </li>`)}
  </ul>
</section>`;

const gallery = (item) => {
  if (!item.images?.length) return '';
  const [first] = item.images;
  const many = item.images.length > 1;
  return html`
  <div class="gallery" data-gallery>
    <img class="gallery__main" src="${first.src}" alt="${first.alt}" loading="lazy" decoding="async"
      ${first.width && html`width="${first.width}" height="${first.height}"`}>
    ${many && html`
    <ul class="gallery__thumbs">
      ${item.images.map((img, i) => html`
      <li><button type="button" data-index="${i}" data-src="${img.src}" data-alt="${img.alt}"
        aria-label="Show image ${i + 1} of ${item.images.length}" ${i === 0 && html`aria-current="true"`}>
        <img src="${img.thumb ?? img.src}" alt="" loading="lazy" decoding="async">
      </button></li>`)}
    </ul>
    <div class="gallery__nav">
      <span class="gallery__count" data-gallery-count>1 / ${item.images.length}</span>
      <button type="button" data-gallery-prev aria-label="Previous image">‹</button>
      <button type="button" data-gallery-next aria-label="Next image">›</button>
    </div>`}
  </div>`;
};

const experienceItem = (item) => html`
<article class="xp" id="${item.slug}">
  <div class="xp__body">
    <p class="xp__year"><time datetime="${item.year}">${item.year}</time></p>
    <h3 class="xp__title">${item.title}</h3>
    <p class="xp__meta">
      <span>${item.role}</span>
      ${item.org && html`<span>${item.org}</span>`}
      ${item.repo && html`<a href="${item.repo}" target="_blank" rel="noopener">GitHub</a>`}
    </p>
    <p class="xp__summary">${item.summary}</p>
    <ul class="xp__highlights">${item.highlights.map((h) => html`<li>${h}</li>`)}</ul>
    <ul class="tags" aria-label="Technologies">${item.tags.map((t) => html`<li>${t}</li>`)}</ul>
  </div>
  ${gallery(item)}
</article>`;

const experience = (items) => html`
<section class="experience" id="experience" aria-labelledby="experience-title">
  <h2 id="experience-title">Work experience<span class="dot">.</span></h2>
  ${items.map(experienceItem)}
</section>`;

const footer = (site) => html`
<footer class="site-footer">
  <span class="logo">${site.initials}<span class="dot">.</span></span>
  <small>© ${new Date().getFullYear()} ${site.name}</small>
  <a href="#top" aria-label="Back to top">↑</a>
</footer>`;

export function renderPage({ site, experience: items }) {
  const body = html`
${header(site)}
<main>
${hero(site)}
${connect(site)}
${experience(items)}
</main>
${footer(site)}`;
  return { head: String(head(site)), body: String(body) };
}
