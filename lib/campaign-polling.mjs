export const ACTIVE_REFRESH_MS = 2 * 60 * 1000;
export const IDLE_REFRESH_MS = 5 * 60 * 1000;
export const MAX_REFRESH_MS = 15 * 60 * 1000;
export const campaignRefreshDelay = (status, failures = 0) => Math.min(MAX_REFRESH_MS,
  (['queued', 'running', 'launching', 'scheduled'].includes(status) ? ACTIVE_REFRESH_MS : IDLE_REFRESH_MS)
  * 2 ** Math.min(Math.max(failures, 0), 4));

// Schedule AFTER completion (not setInterval), so slow requests never overlap.
// No immediate tick: initial/manual loads are handled by the page itself.
export function startCampaignPolling({ task, onResult = () => {}, onError = () => {},
  getStatus = () => 'queued', isVisible = () => true, isOnline = () => true,
  schedule = setTimeout, cancel = clearTimeout }) {
  let stopped = false, timer, failures = 0;
  const arm = () => { if (!stopped) timer = schedule(tick, campaignRefreshDelay(getStatus(), failures)); };
  const tick = async () => {
    if (stopped) return;
    if (!isVisible() || !isOnline()) { arm(); return; }
    try {
      const result = await task();
      if (!stopped) { failures = 0; onResult(result); }
    } catch (error) {
      if (!stopped) { failures++; onError(error); }
    } finally { arm(); }
  };
  arm();
  return () => { stopped = true; cancel(timer); };
}
