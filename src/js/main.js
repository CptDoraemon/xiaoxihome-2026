// Entry point. Each feature lives in its own module and must be safe to run when its markup is absent.
import { initNav } from './nav.js';
import { initLightbox } from './lightbox.js';
import { initGalleries } from './gallery.js';
import { initScene } from './scene-loader.js';

initNav();
const lightbox = initLightbox();
initGalleries({ lightbox });
initScene('hero-scene');
