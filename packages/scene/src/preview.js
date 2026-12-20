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
      ? new URL('./wuhan/loader-tall.webp', import.meta.url).href
      : new URL('./wuhan/loader-wide.webp', import.meta.url).href,
  });
}
