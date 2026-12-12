// Header: background after scrolling, mobile menu toggle, and highlighting the section in view.
export function initNav() {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  // Keep the header out of the way of the 3D scene's own controls: it only appears once the first
  // screen (the hero with the scene) has scrolled completely out of view.
  const hero = document.querySelector('.hero');
  if (hero) {
    new IntersectionObserver(([entry]) => {
      header.classList.toggle('is-past-hero', !entry.isIntersecting);
      if (entry.isIntersecting) {
        // Hidden again: close the mobile menu so it doesn't reappear open later.
        header.classList.remove('is-open');
        header.querySelector('[data-nav-toggle]')?.setAttribute('aria-expanded', 'false');
      }
    }).observe(hero);
  } else {
    header.classList.add('is-past-hero');
  }

  // Scrolled state: watch a sentinel at the very top of the page.
  const sentinel = document.createElement('div');
  sentinel.style.cssText = 'position:absolute;top:0;height:1px;width:1px';
  document.body.prepend(sentinel);
  new IntersectionObserver(([entry]) => header.classList.toggle('is-scrolled', !entry.isIntersecting)).observe(sentinel);

  // Mobile menu.
  const toggle = header.querySelector('[data-nav-toggle]');
  const setOpen = (open) => {
    header.classList.toggle('is-open', open);
    toggle?.setAttribute('aria-expanded', String(open));
  };
  toggle?.addEventListener('click', () => setOpen(!header.classList.contains('is-open')));
  header.querySelectorAll('.site-nav a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-open')) {
      setOpen(false);
      toggle?.focus();
    }
  });

  // Scroll spy: mark the nav link of the section crossing the upper third of the viewport.
  const links = [...header.querySelectorAll('.site-nav a[href^="#"]')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const setCurrent = (id) =>
    links.forEach((a) => (a.getAttribute('href') === `#${id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  const spy = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
    { rootMargin: '-35% 0px -60% 0px' },
  );
  sections.forEach((s) => spy.observe(s));
}
