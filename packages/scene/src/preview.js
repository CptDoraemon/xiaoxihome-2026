import { init as start } from './main.js';

// The page selects the engine. Only this entry interprets destination links.
export function init(target, options) {
  const region = new URLSearchParams(location.search).get('region');
  return start(target, {
    ...options,
    initialRegion: region,
    onTogglePreview() {
      const next = new URL(location.href);
      next.searchParams.delete('region');
      options.onTogglePreview(next);
    },
    loadFlight: () => import('./wuhan/flight.js'),
    loadWuhan: () => import('./wuhan/index.js'),
    wuhanArt: portrait => portrait
      ? new URL('../../../art_concept/wuhan/wuhan-loader-mobile-4.webp', import.meta.url).href
      : new URL('../../../art_concept/wuhan/wuhan-loader-desktop-4.webp', import.meta.url).href,
  });
}
