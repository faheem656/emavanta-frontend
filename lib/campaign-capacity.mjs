/** Optimistic planning only: excludes provider, worker and UTC-boundary delays. */
export function campaignCapacity({ gapSeconds = 45, dailyCap = 50, startTime = '09:00', endTime = '18:00' } = {}) {
  const minutes = time => String(time).split(':').reduce((sum, value, index) => sum + Number(value) * (index === 0 ? 60 : 1), 0);
  const gap = Math.max(5, Number(gapSeconds) || 45);
  const secondsInWindow = Math.max(0, minutes(endTime) - minutes(startTime)) * 60;
  const cap = Math.max(1, Number(dailyCap) || 50);
  return { perHour: Math.floor(3600 / gap), perDay: Math.min(Math.ceil(secondsInWindow / gap), cap) };
}
