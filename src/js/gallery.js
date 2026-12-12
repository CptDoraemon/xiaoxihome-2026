// Experience galleries: thumbnails and prev/next swap the framed image; expand opens the lightbox.
export function initGalleries({ lightbox } = {}) {
  document.querySelectorAll('[data-gallery]').forEach((el) => setup(el, lightbox));
}

function setup(gallery, lightbox) {
  const images = JSON.parse(gallery.querySelector('[data-gallery-images]')?.textContent || '[]');
  const main = gallery.querySelector('.gallery__image');
  if (!main || !images.length) return;

  const thumbs = [...gallery.querySelectorAll('[data-gallery-thumb]')];
  const indexEl = gallery.querySelector('[data-gallery-index]');
  const title = gallery.dataset.title;
  let current = 0;

  const show = (i) => {
    current = (i + images.length) % images.length;
    const img = images[current];
    main.classList.add('is-loading');
    main.addEventListener('load', () => main.classList.remove('is-loading'), { once: true });
    main.src = img.src;
    main.alt = img.alt;
    main.width = img.width;
    main.height = img.height;
    thumbs.forEach((t, n) => (n === current ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
    if (indexEl) indexEl.textContent = String(current + 1);
  };

  const open = (i = current) => lightbox?.open({ title, images, index: i, onChange: show });

  thumbs.forEach((t) => {
    t.addEventListener('click', () => {
      const i = Number(t.dataset.galleryThumb);
      // The "+N" thumbnail opens the full set rather than just selecting one image.
      const more = [...t.querySelectorAll('.gallery__more')].some((m) => getComputedStyle(m).display !== 'none');
      more ? open(i) : show(i);
    });
  });
  gallery.querySelector('[data-gallery-prev]')?.addEventListener('click', () => show(current - 1));
  gallery.querySelector('[data-gallery-next]')?.addEventListener('click', () => show(current + 1));
  gallery.querySelector('[data-gallery-open]')?.addEventListener('click', () => open());
  main.addEventListener('click', () => open());
  main.style.cursor = lightbox ? 'zoom-in' : '';
}
