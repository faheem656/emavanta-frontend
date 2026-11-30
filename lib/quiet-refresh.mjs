export const DASHBOARD_REFRESH_MS = 10 * 60 * 1000;

// Manual refresh and timer share one in-flight task. Timers arm only after the
// task settles; hidden/offline ticks never invoke it. Stop ignores late results.
export function createQuietRefresh({ task, onResult = () => {}, onError = () => {},
  isVisible = () => true, isOnline = () => true, interval = DASHBOARD_REFRESH_MS,
  schedule = setTimeout, cancel = clearTimeout }) {
  let stopped = false, timer, pending = null, failures = 0;
  const arm = () => {
    if (!stopped) timer = schedule(tick, Math.min(30 * 60 * 1000, interval * 2 ** Math.min(failures, 2)));
  };
  const tick = () => {
    if (stopped) return;
    if (!isVisible() || !isOnline()) { arm(); return; }
    return refresh();
  };
  function refresh() {
    if (stopped) return Promise.resolve();
    if (pending) return pending;
    cancel(timer);
    pending = Promise.resolve().then(() => stopped ? undefined : task()).then(result => {
      if (!stopped) { failures = 0; onResult(result); }
      return result;
    }, error => { if (!stopped) { failures++; onError(error); } }).finally(() => {
      pending = null; arm();
    });
    return pending;
  }
  return { refresh, stop: () => { stopped = true; cancel(timer); } };
}

// Dedicated read-only dashboard queue: at most three API reads at once, with
// same-session in-flight dedupe. No response cache, mutation handling or jobs.
export function createReadCoordinator({ read, identity = () => '', concurrency = 3 }) {
  let active = 0;
  const queue = [], pending = new Map();
  const drain = () => {
    while (active < concurrency && queue.length) {
      const job = queue.shift(); active++;
      Promise.resolve().then(() => {
        if (job.owner !== identity()) throw Object.assign(new Error('Session changed; reload the page.'), { code: 'SESSION_CHANGED' });
        return read(job.path);
      }).then(job.resolve, job.reject).finally(() => { active--; pending.delete(job.key); drain(); });
    }
  };
  return path => {
    const owner = identity(), key = JSON.stringify([owner, path]);
    if (pending.has(key)) return pending.get(key);
    let resolve, reject;
    const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
    pending.set(key, promise); queue.push({ path, key, owner, resolve, reject }); drain();
    return promise;
  };
}
