import type { IncidentLevel } from './api/safety';

export type HarmGroup = 'none' | 'light' | 'medium' | 'severe';

/** The four groups circular 43/2018 puts its nine levels in. */
export const harmOf = (level: IncidentLevel): HarmGroup => {
  if ('GHI'.includes(level)) return 'severe';
  if ('EF'.includes(level)) return 'medium';
  return 'BCD'.includes(level) ? 'light' : 'none';
};

const MINUTE_MS = 60_000;

/** How long until something is due, or since it was, in whole minutes. */
export function timeLeft(dueAt: string, now: number) {
  const minutes = Math.floor(Math.abs(Date.parse(dueAt) - now) / MINUTE_MS);
  return { isOver: Date.parse(dueAt) < now, hours: Math.floor(minutes / 60), minutes: minutes % 60, total: minutes };
}
