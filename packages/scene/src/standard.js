import { init as start } from './main.js';

// Both channels support direct links. Only loading artwork can be prefetched after Toronto is ready.
export function init(target, options = {}) {
  const region = new URLSearchParams(location.search).get('region');
  return start(target, {
    ...options,
    initialRegion: region,
    loadFlight: () => import('./wuhan/flight.js'),
    loadWuhan: () => import('./wuhan/index.js'),
    wuhanArt: portrait => portrait
      ? new URL('./wuhan/loader-tall.webp', import.meta.url).href
      : new URL('./wuhan/loader-wide.webp', import.meta.url).href,
  });
}
