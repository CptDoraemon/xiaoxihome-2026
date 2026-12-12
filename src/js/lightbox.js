// Full-size image viewer shared by all galleries, built on <dialog> (focus trap + Esc for free).
export function initLightbox() {
  const dialog = document.querySelector('[data-lightbox]');
  if (!dialog || typeof dialog.showModal !== 'function') return null;

  const $ = (sel) => dialog.querySelector(sel);
  const img = $('[data-lightbox-image]');
  const titleEl = $('[data-lightbox-title]');
  const countEl = $('[data-lightbox-count]');
  const captionEl = $('[data-lightbox-caption]');
  const stage = $('.lightbox__stage');

  let state = { images: [], index: 0, onChange: null };

  const render = () => {
    const { images, index } = state;
    const item = images[index];
    img.src = item.src;
    img.alt = item.alt;
    img.width = item.width;
    img.height = item.height;
    captionEl.textContent = item.alt;
    countEl.textContent = `${index + 1} / ${images.length}`;
    stage.scrollTop = 0;
    state.onChange?.(index);
  };

  const go = (delta) => {
    if (state.images.length < 2) return;
    state.index = (state.index + delta + state.images.length) % state.images.length;
    render();
  };

  $('[data-lightbox-prev]').addEventListener('click', () => go(-1));
  $('[data-lightbox-next]').addEventListener('click', () => go(1));
  $('[data-lightbox-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === 'ArrowRight') go(1);
  });
  // Click on the dimmed area (not the image or controls) closes.
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target === stage) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    img.removeAttribute('src');
  });

  return {
    open({ title, images, index = 0, onChange }) {
      state = { images, index, onChange };
      titleEl.textContent = title;
      dialog.toggleAttribute('data-single', images.length < 2);
      render();
      document.documentElement.style.overflow = 'hidden';
      dialog.showModal();
    },
  };
}
