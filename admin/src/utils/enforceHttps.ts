const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * Redirect HTTP → HTTPS in production (skip local dev hosts).
 * Set VITE_REQUIRE_HTTPS=false only for special staging setups.
 */
export function enforceHttpsInProduction(): void {
  if (!import.meta.env.PROD) return;
  if (import.meta.env.VITE_REQUIRE_HTTPS === 'false') return;
  if (LOCAL_HOSTS.has(window.location.hostname)) return;
  if (window.location.protocol === 'https:') return;

  window.location.replace(window.location.href.replace(/^http:/, 'https:'));
}
