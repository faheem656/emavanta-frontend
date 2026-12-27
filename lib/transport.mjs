/** Prevent credentials or workspace data from being sent from public HTTP pages. */
export function assertBrowserTransport(location = globalThis.window?.location) {
  if (!location) return; // Server rendering/tests have no browser transport.
  const local = ['localhost', '127.0.0.1', '[::1]', '::1'].includes(location.hostname);
  if (location.protocol === 'https:' || (location.protocol === 'http:' && local)) return;
  const error = new Error('Open this site using HTTPS before signing in or accessing your workspace.');
  error.code = 'HTTPS_REQUIRED';
  throw error;
}
