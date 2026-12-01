// Only an explicit, unmodified same-origin dashboard navigation is eligible.
// This never reloads an idle tab, mutation or editor autosave in the background.
export function recoveryTarget({ href, current, origin, button = 0, modified = false, target = '' }) {
  if (!href || button !== 0 || modified || (target && target !== '_self')) return null;
  try {
    const next = new URL(href, origin), before = new URL(current, origin);
    if (next.origin !== origin || !next.pathname.startsWith('/dashboard')) return null;
    if (next.pathname === before.pathname && next.search === before.search) return null;
    return next.pathname + next.search + next.hash;
  } catch { return null; }
}

export function createNavigationRecovery({ getCurrent, isOnline = () => true, navigate,
  schedule = setTimeout, cancel = clearTimeout, delay = 15000 }) {
  let timer, start, destination;
  const clear = () => { cancel(timer); destination = null; };
  return {
    begin: target => {
      clear(); start = getCurrent(); destination = target;
      timer = schedule(() => {
        // If client-side routing progressed, do nothing. Native navigation is
        // a last resort for an old deployment's missing chunks/stalled router.
        if (destination && getCurrent() === start && isOnline()) navigate(destination);
        destination = null;
      }, delay);
    },
    clear
  };
}
