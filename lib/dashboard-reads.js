import { getStrict } from './api';
import { createReadCoordinator } from './quiet-refresh.mjs';

// These background/display reads must not each launch three timeout attempts
// plus extra health probes during an outage. Financial/auth/write callers retain
// the existing API client behavior; no mutation goes through this coordinator.
export const dashboardRead = createReadCoordinator({
  read: path => getStrict(path, { retry: false, probe: false }),
  identity: () => {
    try { return window.localStorage.getItem('emavanta_token') || ''; }
    catch { return ''; }
  },
  concurrency: 3
});
