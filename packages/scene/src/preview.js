import { init as standard } from './standard.js';

// Opt-in experiments belong here. The default route never imports this module.
export function init(target, options) {
  return standard(target, { ...options, preview: true });
}
