/** Staff share desks: nobody at the screen for this long ends the session. */
export const IDLE_LIMIT_MS = 15 * 60_000;
/** The last part of the limit, spent asking whether somebody is still there. */
export const IDLE_WARNING_MS = 60_000;

const STORAGE_KEY = 'last-activity';

/** In localStorage, so work in one tab keeps the others signed in. */
export function markActivity(now = Date.now()) {
  localStorage.setItem(STORAGE_KEY, String(now));
}

/** Zero when nothing was ever recorded. */
export function idleFor(now = Date.now()): number {
  const last = Number(localStorage.getItem(STORAGE_KEY));
  return last > 0 ? Math.max(0, now - last) : 0;
}
