// A single selected key makes simultaneous expanded sidebar groups impossible.
export function activeNavGroup(path, groups) {
  return groups.find(group => group.label && group.items.some(([href]) => path === href || path.startsWith(href + '/')))?.key ?? null;
}
export function restoreNavGroup(saved, active, keys) {
  if (keys.includes(active)) return active;
  const fallback = keys[0] ?? null;
  if (saved?.version === 2) return saved.openGroup === null || keys.includes(saved.openGroup) ? saved.openGroup : fallback;
  if (typeof saved === 'string') return keys.includes(saved) ? saved : fallback;
  // Migrate the old independent booleans; never restore several open groups.
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
    const first = keys.find(key => saved[key] === true);
    if (first) return first;
    if (keys.every(key => saved[key] === false)) return null;
  }
  return fallback;
}
export function toggleNavGroup(current, key, keys) {
  return keys.includes(key) ? (current === key ? null : key) : current;
}
