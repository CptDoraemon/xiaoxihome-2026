// Renders the page's <head> metadata and <body> from src/data/. Injected into index.html by the
// static-content plugin in vite.config.js. Markup must be complete without JS; src/js/ only enhances it.
import { html, raw } from './html.mjs';
import { icon } from './icons.mjs';

// ---------- head ----------

function personJsonLd(site) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    alternateName: site.alternateName,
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
  // Warm up connections the scene will need: its own host (if off-site) and any CDNs it imports from.
  const sceneOrigins = site.scene.src
    ? [...new Set([new URL(site.scene.src, site.url).origin, ...(site.scene.preconnect ?? [])])].filter((o) => o !== new URL(site.url).origin)
    : [];
  // The scene's loading-screen picture (scene.options.loader) is the first thing on screen: fetch it early.
  const sceneLoader = site.scene.src && site.scene.options?.loader;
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
<link rel="preload" href="/fonts/dm-sans-latin-var.woff2" as="font" type="font/woff2" crossorigin>
${sceneOrigins.map((o) => html`<link rel="preconnect" href="${o}" crossorigin>
`)}${sceneLoader && html`<link rel="preload" as="image" href="${sceneLoader.wide}" media="(orientation: landscape)" fetchpriority="high">
<link rel="preload" as="image" href="${sceneLoader.tall}" media="(orientation: portrait)" fetchpriority="high">
`}
<script type="application/ld+json">${raw(personJsonLd(site))}</script>`;
};

// ---------- body ----------

const logo = (site) => html`${site.initials}<span class="dot">.</span>`;

const header = (site) => html`
<header class="site-header" data-header>
  <div class="site-header__inner">
    <a class="logo" href="#top">${logo(site)}<span class="visually-hidden"> ${site.name}, back to top</span></a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" data-nav-toggle>
      <span class="visually-hidden">Menu</span>${icon('menu', 'icon nav-toggle__open')}${icon('close', 'icon nav-toggle__close')}
    </button>
    <nav class="site-nav" id="site-nav" aria-label="Primary">
      <ul>${site.nav.map((item, i) => html`
        <li><a href="${item.href}" ${i === 0 && html`aria-current="true"`}>${item.label}</a></li>`)}
      </ul>
    </nav>
  </div>
</header>`;

const scenePlaceholder = html`
    <div class="scene-placeholder">
      ${icon('cube', 'scene-placeholder__icon')}
      <span>Three.js scene placeholder</span>
    </div>`;

const hero = (site) => html`
<section class="hero" id="top" aria-label="Introduction">
  <!-- Three.js scene fills the whole first screen (src/js/scene-loader.js). The scene is interactive; the placeholder is decorative. -->
  ${site.scene.src
    ? html`<div id="3d-scene-container" class="hero__scene" role="region" aria-label="Interactive 3D model of downtown Toronto" data-scene-src="${site.scene.src}" ${site.scene.options && html`data-scene-options="${JSON.stringify(site.scene.options)}"`} ${site.multiplayer?.url && html`data-multiplayer-url="${site.multiplayer.url}"`}>
    ${site.scene.options?.previewLabels && html`<template data-preview-button>
      <button type="button" class="preview" title="${site.scene.options.previewLabels.enter}" aria-label="${site.scene.options.previewLabels.enter}">${icon('flask', 'preview-icon')}</button>
    </template>`}
    ${site.scene.options?.loader && html`<picture class="hero__loading" inert>
      <source media="(orientation: portrait)" srcset="${site.scene.options.loader.tall}">
      <img src="${site.scene.options.loader.wide}" alt="" draggable="false" fetchpriority="high">
    </picture>`}
  </div>`
    : html`<div id="3d-scene-container" class="hero__scene" aria-hidden="true">${scenePlaceholder}</div>`}
  <div class="hero__inner">
    <div class="hero__text">
      <p class="hero__greeting">Hi, I’m</p>
      <h1 class="hero__name">${site.name}<span class="dot">.</span></h1>
      <p class="hero__role">${site.role}</p>
      <p class="hero__location">${icon('mapPin')}<span>${site.location.city}, ${site.location.country}</span></p>
      <div class="hero__actions">
        ${site.scene.src && html`<button class="button button--primary" type="button" data-explore-city disabled aria-busy="true">
          ${icon('building')}<span>Explore My City</span>
          <span class="hero__city-status">Loading city…</span>
        </button>`}
        <a class="button button--secondary" href="#experience">${icon('arrowDown')}<span>Explore My Work</span></a>
      </div>
    </div>
    ${site.scene.src && html`
    <!-- Shown while exploring the city (src/js/hero.js), to bring the intro back. -->
    <button class="button button--glass hero__back" type="button" data-show-intro hidden>
      ${icon('chevronLeft')}<span class="hero__back-label">Exit</span>
    </button>`}
    <!-- Shown by scene-loader.js only if the scene supports pause(). Fullscreen is the scene's own control. -->
    <div class="hero__controls">
      <button class="icon-button" type="button" data-scene-pause aria-pressed="false" hidden>
        ${icon('pause', 'icon icon--pause')}${icon('play', 'icon icon--play')}<span class="visually-hidden">Pause animation</span>
      </button>
    </div>
  </div>
</section>`;

const connect = (site) => html`
<section class="connect container" id="connect" aria-label="Connect">
  <ul class="connect__list">
    ${site.links.map((link) => html`
    <li>
      <a class="connect__card" href="${link.href}" target="_blank" rel="noopener me">
        <span class="connect__icon connect__icon--${link.id}">${icon(link.icon)}</span>
        <span class="connect__text">
          <span class="connect__label">${link.label}</span>
          <span class="connect__sub">${link.sub}</span>
        </span>
        ${icon('arrowUpRight', 'icon connect__arrow')}
      </a>
    </li>`)}
  </ul>
</section>`;

// Thumbnails: all are in the markup; CSS shows 4 on wide screens and 3 on narrow ones, and the last
// visible thumbnail carries a "+N" badge for the rest (two badges, one per breakpoint).
const thumb = (img, i, all, title) => {
  const n = all.length;
  return html`
      <li class="gallery__thumb">
        <button type="button" data-gallery-thumb="${i}" ${i === 0 && html`aria-current="true"`}>
          <img src="${img.src}" alt="" width="${img.width}" height="${img.height}" loading="lazy" decoding="async">
          <span class="visually-hidden">${title}: show image ${i + 1} of ${n}</span>
          ${i === 2 && n > 3 && html`<span class="gallery__more gallery__more--sm" aria-hidden="true">+${n - 3}</span>`}
          ${i === 3 && n > 4 && html`<span class="gallery__more gallery__more--lg" aria-hidden="true">+${n - 4}</span>`}
        </button>
      </li>`;
};

const gallery = (item) => {
  if (!item.images?.length) return '';
  const [first] = item.images;
  const n = item.images.length;
  const style = item.frame && `--frame-a: ${item.frame[0]}; --frame-b: ${item.frame[1]}`;
  return html`
  <figure class="gallery" data-gallery data-title="${item.title}">
    <div class="gallery__frame${first.bleed ? ' gallery__frame--bleed' : ''}" style="${style}">
      <div class="gallery__window">
        ${!first.bleed && html`<div class="gallery__chrome" aria-hidden="true"><i></i><i></i><i></i><b></b></div>`}
        <img class="gallery__image" src="${first.src}" alt="${first.alt}" width="${first.width}" height="${first.height}" loading="lazy" decoding="async">
      </div>
      <button class="icon-button icon-button--overlay gallery__expand" type="button" data-gallery-open>
        ${icon('expand')}<span class="visually-hidden">View ${item.title} images full size</span>
      </button>
    </div>
    ${n > 1 && html`
    <div class="gallery__bar">
      <ul class="gallery__thumbs">${item.images.map((img, i, all) => thumb(img, i, all, item.title))}
      </ul>
      <div class="gallery__nav">
        <span class="gallery__count" aria-live="polite"><span data-gallery-index>1</span> / ${n}</span>
        <button class="icon-button" type="button" data-gallery-prev>${icon('chevronLeft')}<span class="visually-hidden">Previous image</span></button>
        <button class="icon-button" type="button" data-gallery-next>${icon('chevronRight')}<span class="visually-hidden">Next image</span></button>
      </div>
    </div>`}
    <script type="application/json" data-gallery-images>${raw(JSON.stringify(item.images).replace(/</g, '\\u003c'))}</script>
  </figure>`;
};

const meta = (item) => html`
    <p class="xp__meta">
      ${icon(item.kind === 'work' ? 'briefcase' : 'code')}
      <strong>${item.role}</strong>
      ${item.org && html`<span class="xp__sep" aria-hidden="true">•</span><span>${item.org}</span>`}
      ${item.links.map((link) => html`
      <span class="xp__divider" aria-hidden="true"></span>
      <a class="xp__link" href="${link.href}" target="_blank" rel="noopener">
        ${link.label === 'GitHub' && icon('github')}${link.label}<span class="visually-hidden"> for ${item.title}</span>${icon('arrowUpRight', 'icon icon--sm')}
      </a>`)}
    </p>`;

const experienceItem = (item) => html`
<article class="xp" id="${item.slug}" aria-labelledby="${item.slug}-title">
  <div class="xp__body">
    <p class="xp__year"><time datetime="${item.year}">${item.year}</time></p>
    <h3 class="xp__title" id="${item.slug}-title">${item.title}</h3>
    ${meta(item)}
    ${item.summary && html`<p class="xp__summary">${item.summary}</p>`}
    <ul class="xp__highlights">${item.highlights.map((h) => html`
      <li>${h}</li>`)}
    </ul>
    <ul class="tags" aria-label="Technologies">${item.tags.map((t) => html`<li>${t}</li>`)}</ul>
  </div>
  ${gallery(item)}
</article>`;

const experience = (items) => html`
<section class="experience container" id="experience" aria-labelledby="experience-title">
  <h2 class="section-title" id="experience-title">Work experience<span class="dot">.</span></h2>
  <div class="xp-list">
    ${items.map(experienceItem)}
  </div>
</section>`;

const footer = (site) => html`
<footer class="site-footer">
  <div class="site-footer__pill">
    <span class="logo logo--sm" aria-hidden="true">${logo(site)}</span>
    <small>© ${new Date().getFullYear()} ${site.name}</small>
    <a class="site-footer__top" href="#top">${icon('arrowUp')}<span class="visually-hidden">Back to top</span></a>
  </div>
</footer>`;

// One shared viewer for all galleries, filled in by src/js/lightbox.js.
const lightbox = html`
<dialog class="lightbox" data-lightbox aria-label="Image viewer">
  <div class="lightbox__top">
    <p class="lightbox__title" data-lightbox-title></p>
    <span class="lightbox__count" data-lightbox-count></span>
    <button class="icon-button" type="button" data-lightbox-close>${icon('close')}<span class="visually-hidden">Close</span></button>
  </div>
  <div class="lightbox__stage">
    <img class="lightbox__image" data-lightbox-image alt="">
  </div>
  <p class="lightbox__caption" data-lightbox-caption></p>
  <button class="icon-button lightbox__prev" type="button" data-lightbox-prev>${icon('chevronLeft')}<span class="visually-hidden">Previous image</span></button>
  <button class="icon-button lightbox__next" type="button" data-lightbox-next>${icon('chevronRight')}<span class="visually-hidden">Next image</span></button>
</dialog>`;

export function renderPage({ site, experience: items }) {
  const body = html`
<a class="skip-link" href="#experience">Skip to work experience</a>
${header(site)}
<main>
${hero(site)}
${connect(site)}
${experience(items)}
</main>
${footer(site)}
${lightbox}`;
  return { head: String(head(site)), body: String(body) };
}
