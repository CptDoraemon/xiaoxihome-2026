// Entry point. Each feature lives in its own module and must be safe to run when its markup is absent.
import { initGalleries } from './gallery.js';
import { loadScene } from './scene-loader.js';

initGalleries();
loadScene('hero-scene');
