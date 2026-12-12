// Image gallery for experience entries: thumbnails + prev/next swap the main image.
export function initGalleries(root = document) {
  root.querySelectorAll('[data-gallery]').forEach(setup);
}

function setup(gallery) {
  const main = gallery.querySelector('.gallery__main');
  const thumbs = [...gallery.querySelectorAll('[data-index]')];
  const count = gallery.querySelector('[data-gallery-count]');
  if (!main || thumbs.length < 2) return;

  let current = 0;
  const show = (i) => {
    current = (i + thumbs.length) % thumbs.length;
    const t = thumbs[current];
    main.src = t.dataset.src;
    main.alt = t.dataset.alt;
    thumbs.forEach((b) => b.removeAttribute('aria-current'));
    t.setAttribute('aria-current', 'true');
    if (count) count.textContent = `${current + 1} / ${thumbs.length}`;
  };

  thumbs.forEach((b, i) => b.addEventListener('click', () => show(i)));
  gallery.querySelector('[data-gallery-prev]')?.addEventListener('click', () => show(current - 1));
  gallery.querySelector('[data-gallery-next]')?.addEventListener('click', () => show(current + 1));
}
