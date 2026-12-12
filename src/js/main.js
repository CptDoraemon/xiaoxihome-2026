// Entry point. Each feature lives in its own module and must be safe to run when its markup is absent.
import { initNav } from './nav.js';
import { initHero } from './hero.js';
import { initLightbox } from './lightbox.js';
import { initGalleries } from './gallery.js';
import { initScene } from './scene-loader.js';

initNav();
initHero();
const lightbox = initLightbox();
initGalleries({ lightbox });
initScene('3d-scene-container');
